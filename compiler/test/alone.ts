// Calls each function that std exports in a program that does nothing else. The compiler only takes into the
// executable the parts of the runtime that the program uses, and a missing one would only show up here: in a
// larger program, something else would bring it in.
// Usage: node compiler/test/alone.ts [--wine] [--work DIR]
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, root, wine, workFolder } from "./system.ts";

// The call, its effects and what the program answers: "" is to end without writing anything.
type Call = [call: string, uses: string, answer?: string];
const misused = "D0008 invalid_argument";
const failed = "D0009 assertion_failed";
const calls: Record<string, Call[]> = {
  "env.environment": [[`environment("NADA")`, "os.env"]],
  "fs.openRead": [[`const f = try openRead("nada"); free(f)`, "fs.read"], [`const f = try openRead("a.txt"); try f.read(0)`, "fs.read", misused], [`const f = try openRead("a.txt"); try f.readLine()`, "fs.read"]],
  "fs.openInside": [[`const f = try openInside(".", "nada"); free(f)`, "fs.read"], [`const f = try openInside(".", "a.txt"); try f.read(0)`, "fs.read", misused]],
  "fs.createFile": [[`try closeFile(try createFile("b.txt"))`, "fs.write"]],
  "fs.createNew": [[`try closeFile(try createNew("a.txt"))`, "fs.write"]],
  "fs.openAppend": [[`try closeFile(try openAppend("b.txt"))`, "fs.write"]],
  "fs.closeFile": [[`const f = try createFile("b.txt"); try f.write("x"); try closeFile(f)`, "fs.write"]],
  "fs.readText": [[`try readText("a.txt")`, "fs.read"]],
  "fs.writeText": [[`try writeText("b.txt", "y")`, "fs.write"]],
  "fs.readFile": [[`const some: own u8[] = try alloc<u8>(2); try readFile("a.txt", ref some)`, "fs.read"]],
  "fs.writeFile": [[`try writeFile("b.txt", "y", false)`, "fs.write"]],
  "fs.replaceText": [[`try replaceText("b.txt", "y")`, "fs.write"]],
  "fs.stat": [[`try stat("a.txt")`, "fs.read"]],
  "fs.readDirectory": [[`try readDirectory(".")`, "fs.read"]],
  "fs.makeDirectory": [[`try makeDirectory("p/q")`, "fs.write"]],
  "fs.remove": [[`try remove("nada")`, "fs.write"]],
  "fs.rename": [[`try rename("nada", "nada2")`, "fs.write"]],
  "http.serve": [[`const l = try listen({ port: 0 }); try serve(l, { connectionLimit: 0 }, () => textResponse(200, ""))`, "net.listen, io.err", misused]],
  "http.simulate": [[`simulate("GET / HTTP/1.1\\r\\n\\r\\n", {}, () => textResponse(200, ""))`, "io.err"]],
  "http.sendRequest": [[`try sendRequest({ url: "http://127.0.0.1:1/" })`, "net.connect"]],
  "http.matchPath": [[`matchPath("/:a", "/b")`, ""], [`matchPath("a", "/b")`, "", misused]],
  "http.queryValues": [[`queryValues("a=b", "a")`, ""]],
  "http.findHeader": [[`findHeader([], "a")`, ""]],
  "http.header": [[`try header("A", "b")`, ""]],
  "http.textResponse": [[`textResponse(200, "a")`, ""]],
  "http.jsonResponse": [[`try jsonResponse<u32>(200, 1)`, ""]],
  "http.fileResponse": [[`try fileResponse(".", "a.txt")`, "fs.read"]],
  "net.connect": [[`const c = try connect({ host: "127.0.0.1", port: 1 }); try c.finish()`, "net.connect"]],
  "net.listen": [[`const l = try listen({ port: 0 })`, "net.listen"], [`const l = try listen({ port: 0, timeout: 0 })`, "net.listen", misused]],
  "json.parseJson": [[`try parseJson<u32>("1")`, ""], [`try parseJson<string>("1")`, ""]],
  "json.parseJsonExact": [[`try parseJsonExact<boolean>("true")`, ""]],
  "json.stringifyJson": [[`try stringifyJson<u32>(1)`, ""]],
  "memory.collectMemory": [[`collectMemory()`, "memory.collect"]],
  "memory.memoryStats": [[`memoryStats()`, "memory.read"]],
  "path.joinPath": [[`joinPath("a", "b")`, ""]],
  "path.parentPath": [[`parentPath("a/b")`, ""]],
  "path.fileName": [[`fileName("a/b")`, ""]],
  "path.extensionOf": [[`extensionOf("a.b")`, ""]],
  "path.normalizePath": [[`normalizePath("a/../b")`, ""]],
  "path.fromSystemPath": [[`fromSystemPath("a")`, ""]],
  "process.run": [[`try run("nada", [], {})`, "process.run"], [`try run("nada", [], { timeout: 0 })`, "process.run", misused]],
  "random.randomU64": [[`randomU64()`, "random.read"]],
  "random.randomBytes": [[`randomBytes(3)`, "random.read"]],
  "random.randomBelow": [[`randomBelow(9)`, "random.read"], [`randomBelow(0)`, "random.read", misused]],
  "random.seededRandom": [[`seededRandom(1)`, ""]],
  "test.assert": [[`assert(true)`, ""], [`assert(false)`, "", failed]],
  "test.fail": [[`fail("x")`, "", failed]],
  "test.assertEqual": [[`assertEqual("a", "a")`, ""], [`assertEqual("a", "b")`, "", failed]],
  "test.testDirectory": [[`try testDirectory()`, "fs.write", misused]],
  "thread.scope": [[`const one = try scope((ref tasks) => { const t = try tasks.spawn(() => u32(1)); return t.join(); })`, "thread.start"], [`scope({ threads: 0 }, (ref tasks) => u32(1))`, "", misused]],
  "thread.region": [[`region<u32[]>(() => [1, 2])`, ""]],
  "thread.isCancelled": [[`isCancelled()`, ""]],
  "thread.cpuCount": [[`cpuCount()`, "thread.read"]],
  "thread.coreGroups": [[`coreGroups()`, "thread.read"]],
  "time.now": [[`now()`, "time.read"]],
  "time.elapsed": [[`elapsed()`, "time.read"]],
  "time.sleep": [[`sleep(1)`, "time.sleep"]],
  "time.formatTime": [[`formatTime(0)`, ""]],
  "time.parseTime": [[`parseTime("x")`, ""]],
};
const errors: Record<string, string> = {
  "http.serve": "NetFailed", "http.sendRequest": "NetFailed\": case \"InvalidResponse", "http.header": "InvalidHeader", "http.jsonResponse": "JsonFailed", "http.fileResponse": "FileFailed", net: "NetFailed", fs: "FileFailed", "fs.readFile": "FileFailed\": case \"OutOfMemory", json: "InvalidJson", "json.stringifyJson": "JsonFailed", process: "ProcessFailed", "thread.scope": "ThreadFailed", test: "FileFailed",
};

const folder = workFolder("alone");
let checks = 0;
let failures = 0;
const fail = (title: string, detail: string) => {
  failures++;
  console.log(`FALHOU ${title}\n${detail}`);
};
const left = new Set(Object.keys(calls));
for (const file of readdirSync(join(root, "compiler/std")).filter((name) => name.endsWith(".ty")).sort()) {
  const module = file.slice(0, -3);
  const source = readFileSync(join(root, "compiler/std", file), "utf8");
  for (const [, name] of source.matchAll(/^export function (\w+)/gm)) {
    const title = `${module}.${name}`;
    if (!left.delete(title)) {
      fail(title, "não tem um caso aqui");
      continue;
    }
    for (const [call, uses, answer = ""] of calls[title]!) {
      checks++;
      const names = [...source.matchAll(/^export function (\w+)/gm)].map((m) => m[1]!).filter((one) => new RegExp(`\\b${one}[<(]`).test(call));
      const others = call.includes("listen(") && module === "http" ? 'import { listen } from "std/net";' : "";
      const body = call.includes("try ") ? `try { ${call}; } catch (e) { switch (e.kind) { case "${errors[title] ?? errors[module]}": break; } }` : `${call};`;
      writeFileSync(join(folder, "main.ty"), `${others}\nimport { ${names.join(", ")} } from "std/${module}"; export function main(): void${uses && ` uses ${uses}`} { ${body} }\n`);
      writeFileSync(join(folder, "a.txt"), "a\n");
      const command = [compiler, "run", "main.ty"];
      const one = run(wine ? [...wine.prefix, wine.loader, ...command] : command, "", { cwd: folder });
      const isRight = answer === "" ? one.exit === 0 && one.stderr === "" : one.exit === 101 && one.stderr.startsWith(`defect ${answer} at main.ty:2:`);
      if (!isRight || one.stdout !== "" || one.failure !== undefined) fail(`${title}: ${call}`, `${one.exit} ${one.failure ?? ""} ${one.stdout}${one.stderr}`);
    }
  }
}
for (const title of left) fail(title, "não existe em std");
rmSync(folder, { recursive: true, force: true });
console.log(`${checks} programas, ${failures} falhas`);
process.exit(failures ? 1 : 0);
