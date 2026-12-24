#!/usr/bin/env node
// Compilador falso: cumpre o contrato ou erra de um jeito escolhido por FAKE_MODE.
import { chmodSync, writeFileSync } from "node:fs";

const mode = process.env["FAKE_MODE"] ?? "correct";
const [command, ...args] = process.argv.slice(2);
const bad = args.some((arg) => arg.endsWith("bad.ty"));
const debug = args.includes("--debug-alloc");

if (command === "--version") {
  console.log(`falso ${mode}`);
} else if (mode === "unsupported") {
  process.exitCode = command === "run" ? 104 : 3;
} else if (mode === "mentions-path") {
  console.error(`não achei ${args.join(" ")}`);
  process.exitCode = 2;
} else if (mode === "crash") {
  process.kill(process.pid, "SIGSEGV");
} else if (mode === "rejects-everything" || (bad && mode !== "accepts-everything")) {
  const line = mode === "wrong-line" ? 1 : 2;
  if (command === "check") console.log(JSON.stringify({ code: "T0413", at: `bad.ty:${line}:1`, error: "double_free" }));
  process.exitCode = command === "run" ? 103 : 1;
  if (mode === "writes-rejected" && command === "build") writeFileSync(args[args.indexOf("-o") + 1]!, "");
} else if (command === "run") {
  console.log(mode === "wrong-runner" ? "4" : "3");
} else if (command === "build") {
  const live = mode === "leak" ? 8 : 0;
  const failLive = mode === "leak-on-error" ? 8 : 0;
  const failExit = mode === "ignores-failure" ? 0 : 3;
  const report = (bytes: number) => (debug ? `echo "alloc live=${bytes} peak=8 count=1" >&2\n` : "");
  const output = args[args.indexOf("-o") + 1]!;
  writeFileSync(
    output,
    `#!/bin/sh
if [ "$TYPES_FAIL_ALLOC" = 1 ]; then
${report(failLive)}exit ${failExit}
fi
echo ${mode === "wrong-output" ? 4 : 3}
${report(live)}`,
  );
  chmodSync(output, 0o755);
}
