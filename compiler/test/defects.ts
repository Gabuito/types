// A million answers that end by a defect, in a server with four threads: none of them stops it, and the memory after them is
// at most 10% above that after the first 10,000, and 1% above that after half of them. That takes two minutes: test.sh
// asks for 200,000, which come before the peak, so of them only the 10% counts.
// Usage: node compiler/test/defects.ts [--count N]
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { connect } from "node:net";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, workFolder } from "./system.ts";

const count = process.argv.includes("--count") ? Number(process.argv[process.argv.indexOf("--count") + 1]) : 1_000_000;
const folder = workFolder("defects");
const program = join(folder, `contain${exe}`);
const built = run([compiler, "build", join(import.meta.dirname, "contain.ty"), "-o", program]);
if (built.exit !== 0) throw new Error(built.stderr);

const child = spawn(program, ["servers"], { cwd: folder, stdio: ["ignore", "pipe", "pipe"] });
let out = "";
const seen: Record<string, number> = { D0001: 0, D0007: 0, D0012: 0 };
child.stdout.on("data", (text) => (out += text));
let rest = "";
child.stderr.setEncoding("latin1").on("data", (text) => {
  const lines = (rest + text).split("\n");
  rest = lines.pop()!;
  for (const line of lines) {
    const kind = /^defect (D\d+)/.exec(line)?.[1];
    if (kind !== undefined) seen[kind] = (seen[kind] ?? 0) + 1;
  }
});
const ended = new Promise<number | null>((done) => child.on("close", done));
while (out.split("\n").length < 5) await new Promise((done) => setTimeout(done, 20));
const ports = [...out.matchAll(/port (\d+)/g)].map((one) => Number(one[1]));

function ask(port: number, path: string): Promise<string> {
  return new Promise((done) => {
    let text = "";
    const socket = connect(port, "127.0.0.1", () => socket.write(`GET ${path} HTTP/1.1\r\nHost: a\r\nConnection: close\r\n\r\n`));
    socket.on("data", (data) => (text += data)).on("error", () => {}).on("close", () => done(text));
  });
}
const now = async () => Number((await ask(ports[0]!, "/now")).split("\r\n\r\n")[1]);
const answers: Record<string, number> = {};
let asked = 0;
async function until(last: number): Promise<void> {
  await Promise.all(Array.from({ length: 64 }, async () => {
    while (asked < last) {
      const n = asked++;
      const text = (await ask(ports[n % 4]!, n % 20 === 0 ? "/deep" : n % 5 === 0 ? "/lock" : "/index")).slice(9, 12);
      answers[text] = (answers[text] ?? 0) + 1;
    }
  }));
}
await until(Math.min(10_000, count / 2));
const first = await now();
const start = Date.now();
await until(Math.max(10_000, count / 2));
const half = await now();
await until(count);
const last = await now();
for (const port of ports) await ask(port, "/stop");
const exit = await ended;
const stays = count < 1_000_000 || last <= half * 1.01; // it does not leak: the peak of each thread, which has more or less connections in the middle when it collects, comes before that
const good = exit === 0 && out.endsWith("stopped\n") && answers["500"] === count && Object.keys(answers).length === 1 && last <= first * 1.1 && stays;
console.log(`${good ? "ok" : "FAILED"}: exit ${exit}, answers ${JSON.stringify(answers)}, defects ${JSON.stringify(seen)}, memory ${first}, ${half} after half and ${last} at the end (${((last / first - 1) * 100).toFixed(1)}% and ${((last / half - 1) * 100).toFixed(1)}%), ${Math.round((Date.now() - start) / 1000)} s`);
if (good) rmSync(folder, { recursive: true, force: true });
process.exit(good ? 0 : 1);
