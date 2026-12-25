import { spawnSync } from "node:child_process";

export interface Outcome {
  // null quando o processo foi morto por um sinal ou não chegou a iniciar.
  exit: number | null;
  stdout: string;
  stderr: string;
  ms: number;
  // Preenchido quando o processo não terminou sozinho.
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
  // EPIPE: o programa terminou sem ler toda a entrada, o que é permitido.
  const code = (child.error as NodeJS.ErrnoException | undefined)?.code;
  if (code === "ETIMEDOUT") outcome.failure = `passou de ${timeoutMs / 1000} s`;
  else if (child.error && code !== "EPIPE") outcome.failure = `não iniciou: ${child.error.message}`;
  else if (child.signal) outcome.failure = `morto por ${child.signal}`;
  // No Windows, uma falha grave aparece como código NTSTATUS, a partir de 0xC0000000.
  else if ((child.status ?? 0) >= 0xc0000000) outcome.failure = `falha 0x${child.status!.toString(16)}`;
  // No Wine, uma falha grave vira um código comum, que poderia parecer o esperado.
  else if (/^wine: /m.test(outcome.stderr)) outcome.failure = outcome.stderr.match(/^wine: .*/m)![0];
  return outcome;
}
