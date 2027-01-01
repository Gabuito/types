import { spawnSync } from "node:child_process";

export interface Outcome {
  // null when the process was killed by a signal or did not get to start.
  exit: number | null;
  stdout: string;
  stderr: string;
  ms: number;
  // Filled in when the process did not end by itself.
  failure?: string;
}

interface Options {
  timeoutMs?: number;
  env?: Record<string, string>;
  cwd?: string;
}

export function run(command: string[], stdin = "", options: Options = {}): Outcome {
  const timeoutMs = options.timeoutMs ?? 120_000;
  const [file, ...args] = command;
  const start = process.hrtime.bigint();
  const child = spawnSync(file!, args, {
    input: stdin,
    env: { ...process.env, ...options.env },
    cwd: options.cwd,
    timeout: timeoutMs,
    killSignal: "SIGKILL",
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const ms = Number(process.hrtime.bigint() - start) / 1e6;
  const outcome: Outcome = {
    exit: child.status,
    stdout: child.stdout ?? "",
    stderr: child.stderr ?? "",
    ms,
  };
  // EPIPE: the program ended without reading all the input, which is allowed.
  const code = (child.error as NodeJS.ErrnoException | undefined)?.code;
  if (code === "ETIMEDOUT") outcome.failure = `passou de ${timeoutMs / 1000} s`;
  else if (child.error && code !== "EPIPE") outcome.failure = `não iniciou: ${child.error.message}`;
  else if (child.signal) outcome.failure = `morto por ${child.signal}`;
  // On Windows, a serious failure appears as an NTSTATUS code, from 0xC0000000 on.
  else if ((child.status ?? 0) >= 0xc0000000) outcome.failure = `falha 0x${child.status!.toString(16)}`;
  // On Wine, a serious failure becomes a common exit code, which could look like the expected one.
  else if (/^wine: /m.test(outcome.stderr)) outcome.failure = outcome.stderr.match(/^wine: .*/m)![0];
  return outcome;
}
