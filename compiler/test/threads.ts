// Threads: none of the known races of races.txt compiles (types-5.md, section 14, criterion 3), and each case of
// threads.txt is refused at the marked place or writes what is expected, with and without optimizing, leaving no memory.
// Usage: node compiler/test/threads.ts [--only NUMBER] [--races | --cases] [--show] [--collect] [--wine]
import { spawn } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compiler, exe, wine, workFolder } from "./system.ts";

const option = (name: string) => process.argv.indexOf(name);
const collects = option("--collect") >= 0; // a collection at each allocation
const only = option("--only") < 0 ? 0 : Number(process.argv[option("--only") + 1]);
const names = ["Atomic", "Channel", "ChannelClosed", "Mutex", "CoreGroup", "InvalidCores", "PermissionDenied", "Priority", "ScopeOptions", "Shared", "Task", "TaskStats", "Tasks", "ThreadFailed", "TimedOut", "coreGroups", "isCancelled", "cpuCount", "region", "scope"];
const errors = ["ChannelClosed", "ThreadFailed", "OutOfMemory", "FileFailed", "TimedOut", "InvalidCores", "PermissionDenied", "Bad", "Low", "NetFailed"];
const helpers = `function numbers(count: usize): i64[] { return new Array<i64>(count).fill(1); }
function places(count: usize): usize[] { return new Array<usize>(count).fill(1); }
function table(count: usize): i64[][] {
  const all: i64[][] = [];
  for (let i: usize = 0; i < count; i++) { all.push([1, 2]); }
  return all;
}
const parts: readonly usize[] = [0, 500];`;
// After the first, the same program can have other errors, but not of syntax nor of names.
const rules = ["T0203", "T0302", "T0311", "T0319", "T0322", "T0323", "T0324", "T0325", "T0411", "T0419", "T0501", "T0512", "T0513", "T0514", "T0515"];

type Case = { number: number; name: string; code: string; program: string; at: string; output: string };
// === CODE name, or === ok name; the declarations, a line *** and the body of main. In the accepted ones, --- and the output.
function casesOf(file: string): Case[] {
  return readFileSync(join(import.meta.dirname, file), "utf8").split(/^=== /m).slice(1).map((text, at) => {
    const [head, ...rest] = text.split("\n");
    const [code, name] = [head!.slice(0, head!.indexOf(" ")), head!.slice(head!.indexOf(" ") + 1)];
    const [before, after] = rest.filter((line) => !line.startsWith("# ")).join("\n").split(/^\*\*\*$/m) as [string, string];
    const [body, output] = after.split(/^---$/m) as [string, string?];
    const declared = before.trim().split("\n");
    const isImport = (line: string) => line.startsWith("import ");
    const all = before + body;
    const used = names.filter((name) => name === "ThreadFailed" || new RegExp(`\\b${name}\\b`).test(all));
    const files = all.includes("std/fs");
    // what main can throw
    const thrown = errors.filter((name) =>
      name === "ThreadFailed" || (name === "OutOfMemory" && all.includes("alloc<")) || (name === "FileFailed" && files) || body.includes(`#${name}`));
    const effects = ["io.out", "thread.start", ...(all.includes("runProgram(") ? ["process.run"] : []), ...(all.includes("simulate(") ? ["io.err"] : []), ...(files ? ["fs.write"] : []), ...(all.includes("fs.read") ? ["fs.read"] : []), ...(all.includes("memoryStats(") ? ["memory.read"] : []), ...(all.includes("collectMemory(") ? ["memory.collect"] : []), ...(all.includes("listen(") ? ["net.listen"] : []), ...(all.includes("sleep(") ? ["time.sleep"] : []), ...(/cpuCount|coreGroups/.test(all) ? ["thread.read"] : [])].join(", ");
    const marked = `${declared.filter(isImport).join("\n")}
import { ${used.join(", ")} } from "std/thread";
${helpers}
${declared.filter((line) => !isImport(line)).join("\n")}
function run(): void throws ${thrown.join(" | ")} uses ${effects} {
${body.trim().replace(/#[A-Z]\w+/g, "")}
}
export function main(): void uses ${effects} {
  try { try run(); } catch (e) { switch (e.kind) { ${thrown.map((name) => `case "${name}": print("${name}"); break;`).join(" ")} } }
}
`;
    const lines = marked.slice(0, Math.max(0, marked.indexOf("§"))).split("\n");
    return { number: at + 1, name, code, program: marked.replace("§", ""), at: `${lines.length}:${lines.at(-1)!.length + 1}`, output: (output ?? "").trim() };
  });
}
const run = (file: string, given: string[]) => new Promise<{ exit: number | null; stdout: string; stderr: string }>((done) => {
  const [first, ...others] = [...(wine ? [...wine.prefix, wine.loader] : []), file, ...given];
  const child = spawn(first!, others, { timeout: 120_000, cwd: folder, env: collects && file !== compiler ? { ...process.env, TYPES_GC_STRESS: "1" } : process.env });
  let [stdout, stderr] = ["", ""];
  child.stdout.on("data", (text) => (stdout += text));
  child.stderr.on("data", (text) => (stderr += text));
  child.on("close", (exit) => done({ exit, stdout: stdout.replaceAll("\r", ""), stderr: stderr.replaceAll("\r", "") }));
});
const folder = workFolder("threads");
let failures = 0;
const fail = (item: Case, what: string) => {
  failures++;
  console.log(`FALHOU: ${item.number}, ${item.name}: ${what}`);
};
async function check(item: Case, file: string): Promise<void> {
  writeFileSync(`${file}.ty`, item.program);
  if (item.code !== "ok" && !item.code.startsWith("D")) {
    const result = await run(compiler, ["check", `${file}.ty`]);
    const lines = result.stderr.split("\n").filter(Boolean).map((line) => line.replace(/^.*?\.ty:/, ""));
    const expected = `${item.at}: ${item.code}`;
    if (result.exit === 0 || !lines[0]!.startsWith(expected) || !lines.every((line) => [...rules, item.code].includes(line.split(": ")[1]!.slice(0, 5)))) {
      fail(item, `esperado ${expected}, veio ${result.exit === 0 ? "aceito" : lines.slice(0, 3).join(" | ")}`);
    }
    return;
  }
  for (const flags of [[], ["--debug-alloc"]]) {
    const made = `${file}${flags.length}${exe}`;
    const built = await run(compiler, ["build", ...flags, `${file}.ty`, "-o", made]);
    if (built.exit !== 0) return fail(item, built.stderr.split("\n").slice(0, 3).join(" | "));
    const { exit, stdout, stderr } = await run(made, []);
    if (item.code !== "ok") {
      if (exit !== 101 || !stderr.includes(`defect ${item.code} `)) fail(item, `esperado ${item.code}, veio ${exit} ${stdout}${stderr}`);
      continue;
    }
    if (exit !== 0 || stdout.trim() !== item.output) fail(item, `${flags.join(" ")} saiu com ${exit}: ${stdout.trim()} ${stderr.trim()}`);
    else if (flags.length > 0 && !stderr.includes("live=0 ")) fail(item, `deixou memória: ${stderr.trim()}`);
  }
}
const races = process.argv.includes("--cases") ? [] : casesOf("races.txt");
const cases = process.argv.includes("--races") ? [] : casesOf("threads.txt");
const waiting = [...races.map((item) => ({ item, file: join(folder, `race${item.number}`) })), ...cases.map((item) => ({ item, file: join(folder, `case${item.number}`) }))]
  .filter(({ item }) => (only === 0 || item.number === only) && !(collects && /um milhão|muito tempo/.test(item.name)));
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let one = waiting.shift(); one; one = waiting.shift()) await check(one.item, one.file);
}));
if (failures === 0 && !process.argv.includes("--show")) rmSync(folder, { recursive: true, force: true });
console.log(`${races.length} corridas e ${cases.length} casos, ${failures} fora do esperado`);
process.exit(failures === 0 && (races.length === 100 || process.argv.includes("--cases")) ? 0 : 1);
