// Checks the page that build.ts made: each command in the page against the same `types` on Linux, byte by
// byte, and the programs that end in the given time. With 60 seconds, all those that have an end do.
// node web/test.ts [--seconds 1.5]
import { spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { parseArgs } from "node:util";
import { isMainThread, Worker, workerData, parentPort } from "node:worker_threads";
import { gunzipSync } from "node:zlib";
import { type Chosen, LARGEST, type Project, readFolder } from "./folder.ts";
import { type Files, FOLDER, type Stop, execute } from "./system.ts";

const root = join(import.meta.dirname, "..");
const page = join(root, "out", "web", "assets");
const THREADS = 4;
const { values: options } = parseArgs({ options: { seconds: { type: "string", default: "1.5" } } });
const RUN = { ms: Number(options.seconds) * 1000, output: 2 ** 22 };

interface Case {
  name: string;
  folder: string;
  main: string[];
}
const inside = (folder: string, main: string) =>
  readdirSync(join(root, folder)).map((name) => ({ name: `${name}/${main}`, folder: join(root, folder, name), main: [main] }));
const cases: Case[] = [
  ...inside("tests/programs", "main.ty"),
  ...inside("tests/rejected", "bad.ty"),
  ...inside("tests/rejected", "good.ty"),
  ...readdirSync(join(root, "examples")).map((name) => ({ name, folder: join(root, "examples", name), main: [] })),
  { name: "project", folder: join(root, "web", "programs", "project"), main: [] },
  ...["web/programs", "web/site/examples"].flatMap((folder) =>
    readdirSync(join(root, folder)).filter((name) => name.endsWith(".ty")).map((name) => ({ name, folder: join(root, folder), main: [name] }))),
].filter(({ folder, main }) => existsSync(join(folder, main[0] ?? "types.json")));
// The ones that end in another way in the page, because of its limits.
const ends: Record<string, Stop> = { "deep.ty": "stack", "long.ty": "time" };

const withoutTimes = (text: string) => text.replace(/\(\d+ ms\)/g, "");

/** What the page says of a folder with these files: their path and their size, or their content. */
async function checkFolders(): Promise<string[]> {
  const problems: string[] = [];
  const open = (files: Record<string, string | number>) =>
    readFolder(Object.entries(files).map(([path, content]): Chosen => ({
      webkitRelativePath: path,
      size: typeof content === "number" ? content : content.length,
      arrayBuffer: async () => {
        if (typeof content === "number") throw new Error(`${path} was read`);
        return new TextEncoder().encode(content).buffer;
      },
    })));
  const expect = (what: string, found: Project | string, wanted: string) => {
    const text = typeof found === "string" ? found : `${found.name}: ${[...found.files.keys()].join(" ")}`;
    if (!text.includes(wanted)) problems.push(`folder, ${what}: ${JSON.stringify(text)}`);
  };
  const json = '{ "name": "tides" }';
  const others = { "a/node_modules/b/types.json": 9, "a/.git/c.ty": 9, "a/photo.png": 2 ** 30, "a/old.types.json": 9 };
  expect("a project", await open({ "a/types.json": json, "a/src/main.ty": "x", ...others }), "tides: types.json src/main.ty");
  expect("a project inside", await open({ "a/b/types.json": "{", "a/b/main.ty": "x", "a/c.ty": 9 }), "b: types.json main.ty");
  expect("one project of several", await open({ "a/types.json": json, "a/b/types.json": json }), "tides: types.json b/types.json");
  expect("several projects", await open({ "a/c/types.json": json, "a/b/types.json": json }), "Open the folder of one of them:\n\na/b/\na/c/");
  expect("no types.json", await open({ "a/main.ty": "x", ...others }), "There is no types.json in a/ but it has 1 .ty file.");
  expect("nothing of Types", await open({ "a/photo.png": 9 }), "no .ty file either");
  expect("too large", await open({ "a/types.json": json, "a/main.ty": LARGEST }), "a/main.ty: 8.0 MB");
  expect("an empty folder", await open({}), "No folder came");
  return problems;
}

function check(emulator: WebAssembly.Module, types: Buffer, binary: string, item: Case): string[] {
  const problems: string[] = [];
  const folder = mkdtempSync(join(tmpdir(), "types-web-"));
  cpSync(item.folder, folder, { recursive: true });
  const files: Files = new Map();
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    files.set(`${FOLDER}/${relative(folder, path)}`, new Uint8Array(readFileSync(path)));
  }
  const differ = (what: string, a: unknown, b: unknown) => {
    if (a !== b) problems.push(`${item.name}: ${what}: ${JSON.stringify(a)?.slice(0, 200)}, on Linux ${JSON.stringify(b)?.slice(0, 200)}`);
  };
  const commands = [
    ["check", ...item.main],
    ["build", ...item.main, "-o", "a.linux", "--target", "linux-x64"],
    ["build", ...item.main, "-o", "a.exe", "--target", "windows-x64"],
    ["format", ...item.main, "--check"],
    ["test", ...item.main, "--seed", "1", "--jobs", "1"],
  ];
  for (const command of commands) {
    const native = spawnSync(binary, command, { cwd: folder, encoding: "utf8", maxBuffer: 2 ** 26 });
    const ours = execute(emulator, types, ["types", ...command], files, { ms: 60_000, output: 2 ** 26 });
    const what = command[0]!;
    differ(`${what}, end`, `${ours.stop} ${ours.exit}`, `exit ${native.status}`);
    differ(`${what}, output`, withoutTimes(ours.out + ours.err), withoutTimes(native.stdout + native.stderr));
    const made = command[command.indexOf("-o") + 1]!;
    if (what !== "build") continue;
    const real = existsSync(join(folder, made)) ? readFileSync(join(folder, made)) : null;
    const copy = files.get(`${FOLDER}/${made}`) ?? null;
    if (real === null || copy === null ? real !== copy : !real.equals(copy)) problems.push(`${item.name}: ${made} is different`);
  }
  const program = files.get(`${FOLDER}/a.linux`);
  if (program && item.main.length > 0) {
    const text = join(item.folder, item.main[0]!.replace(/\.ty$/, ".txt")); // what an example of the playground reads
    const input = existsSync(text) ? readFileSync(text) : Buffer.alloc(0);
    const ours = execute(emulator, program, ["a.linux"], new Map(), { ...RUN, ...(input.length > 0 && { input }) });
    if (item.name in ends) differ("run", ours.stop, ends[item.name]);
    else if (ours.stop === "time") problems.push(`long ${item.name}`);
    else {
      const native = spawnSync(join(folder, "a.linux"), { cwd: folder, encoding: "utf8", input, maxBuffer: 2 ** 26 });
      differ("run, end", `${ours.stop} ${ours.exit}`, `exit ${native.status}`);
      differ("run, output", ours.out + ours.err, native.stdout + native.stderr);
    }
  }
  rmSync(folder, { recursive: true });
  return problems;
}

if (isMainThread) {
  const began = Date.now();
  const found = await Promise.all(
    Array.from({ length: THREADS }, (_, part) =>
      new Promise<string[]>((done, failed) => {
        const worker = new Worker(new URL(import.meta.url), { workerData: part, argv: process.argv.slice(2) });
        worker.on("message", done);
        worker.on("error", failed);
      }),
    ),
  );
  const all = [...found.flat(), ...(await checkFolders())];
  const long = all.filter((line) => line.startsWith("long "));
  const problems = all.filter((line) => !line.startsWith("long "));
  for (const line of problems) console.log(`FAILED ${line}`);
  console.log(`${cases.length} programs, ${problems.length} differences, ${Math.round((Date.now() - began) / 1000)} s`);
  console.log(`too long to run to the end here: ${long.map((line) => line.slice(5)).join(", ") || "none"}`);
  if (problems.length > 0) process.exitCode = 1;
} else {
  const emulator = await WebAssembly.compile(readFileSync(join(page, "emulator.wasm")));
  const types = gunzipSync(readFileSync(join(page, "types.bin")));
  const folder = mkdtempSync(join(tmpdir(), "types-web-"));
  const binary = join(folder, "types");
  writeFileSync(binary, types);
  chmodSync(binary, 0o755);
  const problems: string[] = [];
  for (const [i, item] of cases.entries()) {
    if (i % THREADS === workerData) problems.push(...check(emulator, types, binary, item));
  }
  rmSync(folder, { recursive: true });
  parentPort!.postMessage(problems);
}
