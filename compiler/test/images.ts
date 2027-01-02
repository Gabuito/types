// Reads the executables that the compiler writes, for both systems, and types.exe itself, and
// checks the format: a complete and truthful header, each part with only the permission it needs,
// no constant in the code, and only the Windows functions that the program calls.
// Usage: node compiler/test/images.ts
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { Pe, checksum, elfSections, elfSegments } from "./image.ts";
import { compiler, root, workFolder } from "./system.ts";

const folder = workFolder("images");
let checks = 0;
let failures = 0;
function expect(name: string, actual: unknown, wanted: unknown) {
  checks++;
  const [a, b] = [JSON.stringify(actual), JSON.stringify(wanted)];
  if (a === b) return;
  failures++;
  console.log(`FALHOU ${name}\n  esperado: ${b?.slice(0, 1500)}\n  obtido:   ${a?.slice(0, 1500)}`);
}

const always = ["AddVectoredExceptionHandler", "ExitProcess", "GetStdHandle", "SetThreadStackGuarantee", "TerminateProcess", "TlsAlloc", "TlsSetValue", "WriteFile"];
// The first memory requested reads the limit of the process group.
const memory = ["QueryInformationJobObject", "VirtualAlloc", "VirtualFree"];
const managed = memory;
const files = ["CloseHandle", "CreateFileW", "GetFileAttributesW", "GetFileInformationByHandle", "GetFileType", "GetFullPathNameW", "MultiByteToWideChar", "ReadFile", "WideCharToMultiByte"];
const args = [...memory, "GetCommandLineW", "WideCharToMultiByte"];
// No function that runs code that did not come from a file, such as VirtualProtect and MapViewOfFile.
const running = [...always, ...memory, "CloseHandle", "CreateFileW", "MultiByteToWideChar", "AssignProcessToJobObject", "CreateJobObjectW", "CreateProcessW", "DeleteFileW", "GetExitCodeProcess",
  "GetTempFileNameW", "GetTempPathW", "InitializeProcThreadAttributeList", "SetInformationJobObject", "UpdateProcThreadAttribute", "WaitForSingleObject"];
const ours = [...running, ...managed, ...args, ...files, "BCryptGenRandom", "FindClose", "FindFirstFileW", "FindNextFileW", "GetFinalPathNameByHandleW",
  // those of replaceText, with which types format and types check --fix write
  "FlushFileBuffers", "GetKernelObjectSecurity", "RemoveDirectoryW", "SetFileInformationByHandle", "SetKernelObjectSecurity",
  // those of types run --watch
  "CreatePipe", "QueryPerformanceCounter", "QueryPerformanceFrequency"];

const sockets = [...always, ...managed, "CloseHandle", "MultiByteToWideChar", "QueryPerformanceCounter", "QueryPerformanceFrequency", "WaitForSingleObject",
  "FreeAddrInfoExW", "GetAddrInfoExCancel", "GetAddrInfoExOverlappedResult", "GetAddrInfoExW", "WSACloseEvent", "WSACreateEvent", "WSASocketW", "WSAStartup", "closesocket", "ioctlsocket", "setsockopt"];
const waiting = [...sockets, "bind", "getsockname", "listen"];

const main = (uses: string, body: string) => `export function main(): void uses ${uses} { ${body} }\n`;
const caught = (body: string, ...errors: string[]) => `try { ${body} } catch (e) { switch (e.kind) { ${errors.map((e) => `case "${e}": break;`).join(" ")} } }`;
const phrase = "frase que o programa escreve";
// Name, program, functions that it imports and options.
const programs: [string, string, string[], ...string[]][] = [
  ["escrever", main("io.out", `print("${phrase}");`), always],
  ["defeito", `export function main(): void { f(0); }\nfunction f(a: u64): void { const b: u64 = 1 / a; }`, always],
  ["contar memória", main("io.out", `print("${phrase}");`), [...always, "GetEnvironmentVariableW"], "--debug-alloc"],
  ["memória manual", main("io.out", caught(`const a: own u8[] = try alloc<u8>(9); print(a.length); print("${phrase}");`, "OutOfMemory")), [...always, ...memory]],
  ["entrada", main("io.in, io.out", caught("const a: own u8[] = try alloc<u8>(9); print(try readInput(ref a));", "OutOfMemory", "ReadFailed", "InputTooLong")),
    [...always, ...memory, "ReadFile"]],
  ["argumentos", main("io.out, os.args", caught("const a: own u8[] = try alloc<u8>(9); print(readArguments(ref a));", "OutOfMemory")), [...always, ...args]],
  ["ler arquivo", `import { readFile } from "std/fs"; ${main("fs.read, io.out", caught(`const a: own u8[] = try alloc<u8>(9); print(try readFile("x", ref a));`, "OutOfMemory", "FileFailed"))}`, [...always, ...managed, ...files]],
  ["gerenciado", main("io.out", `const a: string[] = ["${phrase}"]; a.push("b"); print(a[0]);`), [...always, ...managed]],
  ["linhas da entrada", main("io.in, io.out", caught(`print((try readLine()) ?? "${phrase}");`, "ReadFailed")), [...always, ...managed, "ReadFile"]],
  ["coletar memória", `import { collectMemory } from "std/memory"; ${main("memory.collect", "collectMemory();")}`, [...always, ...managed]],
  ["ler o uso da memória", `import { memoryStats } from "std/memory"; ${main("memory.read, io.out", "print(memoryStats().processBytes);")}`, [...always, ...managed, "CloseHandle", "K32GetProcessMemoryInfo", "QueryPerformanceCounter", "QueryPerformanceFrequency"]],
  ["funções como valores", main("io.out", "const f = (x: u32): u32 => x + 1; print(f(1));"), [...always, ...managed]],
  ["números com vírgula", main("io.out", "print(`${1.5 + f64(1)}`);"), [...always, ...managed]],
  ["Map", main("io.out", "const a = new Map<string, u32>(); a.set(\"x\", 7); print(a.get(\"x\") ?? 0);"), [...always, ...managed, "BCryptGenRandom"]],
  ["Map sem uso", main("io.out", "const a = new Map<string, u32>(); print(a.size);"), [...always, ...managed]],
  ["hora", `import { now } from "std/time"; ${main("io.out, time.read", "print(now());")}`, [...always, ...managed, "CloseHandle", "GetSystemTimePreciseAsFileTime"]],
  ["módulo de std sem uso", `import { sleep } from "std/time"; import { run } from "std/process"; ${main("io.out", `print("${phrase}");`)}`, always],
  ["criar pasta", `import { makeDirectory } from "std/fs"; ${main("fs.write", caught('try makeDirectory("a");', "FileFailed"))}`,
    [...always, ...managed, "CloseHandle", "CreateDirectoryW", "CreateFileW", "GetFileInformationByHandle", "GetFileType", "GetFullPathNameW", "MultiByteToWideChar",
      "WideCharToMultiByte"]],
  ["trocar um arquivo", `import { replaceText } from "std/fs"; ${main("fs.write", caught('try replaceText("a", "b");', "FileFailed"))}`,
    [...always, ...managed, "BCryptGenRandom", "CloseHandle", "CreateFileW", "DeleteFileW", "FlushFileBuffers", "GetFileAttributesW", "GetFileInformationByHandle",
      "GetFileType", "GetFinalPathNameByHandleW", "GetFullPathNameW", "GetKernelObjectSecurity", "MultiByteToWideChar", "RemoveDirectoryW",
      "SetFileInformationByHandle", "SetKernelObjectSecurity", "WideCharToMultiByte"]],
  ["erros com e sem campos", `class A extends Error { readonly n: u32; }
class B extends Error { }
function f(n: u32): void throws A | B { if (n === 1) { throw new A({ n }); } throw new B(); }
export function main(): void uses io.out { try { try f(1); } catch (e) { switch (e.kind) { case "A": print(e.n); break; case "B": print("${phrase}"); break; } } }`,
    [...always, ...managed]],
  ["esperar conexão", `import { listen } from "std/net"; ${main("net.listen", caught("const l = try listen({ port: 0 });", "NetFailed"))}`, waiting],
  ["conectar", `import { connect } from "std/net"; ${main("net.connect", caught('const c = try connect({ host: "a", port: 1 });', "NetFailed"))}`, [...sockets, "WSAPoll", "connect", "getsockopt"]],
  // containDefects is a value that the program reads as it runs, so what contains defects is always there: VirtualProtect puts
  // the guard of the stack back, and Sleep is the wait for a lock of the runtime. What
  // collects after a defect measures how long that takes
  ["simular HTTP", `import { simulate, textResponse } from "std/http"; ${main("io.out, io.err", 'print(simulate("", {}, () => textResponse(200, "")));')}`, [...always, ...managed, "CloseHandle", "QueryPerformanceCounter", "QueryPerformanceFrequency", "Sleep", "VirtualProtect"]],
  ["servir HTTP", `import { serve, textResponse } from "std/http"; import { listen } from "std/net"; ${main("net.listen, io.err", caught('const l = try listen({ port: 0 }); try serve(l, {}, () => textResponse(200, ""));', "NetFailed"))}`, [...waiting, "BCryptGenRandom", "GetSystemTimePreciseAsFileTime", "SetConsoleCtrlHandler", "Sleep", "VirtualProtect", "WSAPoll", "accept", "recv", "send", "shutdown"]],
  ["executar programa", main("process.run", caught("const a: own u8[] = try alloc<u8>(9); try runProgram(a);", "OutOfMemory", "RunFailed")), running],
];

const version = (JSON.parse(readFileSync(join(root, "version.json"), "utf8")) as { version: string }).version;
const [major, minor, patch] = version.split(".").map(Number) as [number, number, number];
// Strings that the runtime has in every program, and that are not code.
const texts = ["TYPES_FAIL_ALLOC", " index_out_of_bounds", "the system gave no random numbers", phrase];
// The numbers of the first errors, each followed by zero, in programs with catch.
const numbers = Buffer.from([1, 2, 3, 4].flatMap((n) => [n, 0, 0, 0, 0, 0, 0, 0]));
const sorted = (list: Iterable<string>) => [...new Set(list)].sort();

function checkPe(name: string, bytes: Buffer, imports: string[], hasVersion = false) {
  const say = (what: string, actual: unknown, wanted: unknown) => expect(`${name}, Windows: ${what}`, actual, wanted);
  const pe = new Pe(bytes);
  const word = (at: number) => bytes.readUInt16LE(at);
  say("cabeçalho de DOS", [bytes.toString("latin1", 0, 2), (word(4) - 1) * 512 + word(2), word(8) * 16, word(0x18), pe.header], ["MZ", 128, 64, 64, 128]);
  say("programa de DOS", bytes.toString("latin1", 0x4e, 0x79), "This program cannot be run in DOS mode.\r\r\n$");
  say("assinatura", bytes.toString("latin1", pe.header, pe.header + 4), "PE\0\0");
  say("processador, tamanho e tipo", [word(pe.header + 4), word(pe.header + 20), word(pe.header + 22), word(pe.header + 24)], [0x8664, 240, 0x22, 0x20b]);
  say("sem data", bytes.readUInt32LE(pe.header + 8), 0);
  say("versão do ligador", [bytes[pe.header + 26], bytes[pe.header + 27]], [major % 100, minor]);

  const wanted: [string, string, number][] = [[".idata", "r", 0x40], [".data", "rw", 0x80], [".text", "rx", 0x20], [".rdata", "r", 0x40], [".pdata", "r", 0x40], [".xdata", "r", 0x40], [".reloc", "r", 0x2000040]];
  if (hasVersion) wanted.push([".rsrc", "r", 0x40]);
  say("seções, permissões e o que contêm", pe.sections.map((s) => [s.name, s.access, s.flags & 0xfffffff]), wanted);
  say("nada fora de uso depois dos cabeçalhos", bytes.subarray(pe.header + 264 + pe.sections.length * 40, 0x400).every((byte) => byte === 0), true);
  let address = 0x1000;
  let offset = 0x400;
  for (const s of pe.sections) { // with no gap between them, no overlap and nothing left over
    say(`lugar de ${s.name}`, [s.address, s.offset, s.stored % 512, s.stored === 0 || (s.stored >= s.size && s.stored - s.size < 512)], [address, s.stored ? offset : 0, 0, true]);
    address = Math.ceil((s.address + s.size) / 4096) * 4096;
    offset += s.stored;
  }
  // After the sections, the symbols and their names: see walk.ts.
  const symbols = offset + bytes.readUInt32LE(pe.header + 16) * 18;
  say("símbolos depois das seções", bytes.readUInt32LE(pe.header + 12), offset);
  say("tamanho do arquivo", bytes.length, Math.ceil((symbols + bytes.readUInt32LE(symbols)) / 2) * 2);
  const sum = (kind: number, size: "stored" | "size") => pe.sections.filter((s) => s.flags & kind).reduce((total, s) => total + s[size], 0);
  say("tamanhos no cabeçalho", [4, 8, 12, 56, 60].map((at) => pe.option(at)), [sum(0x20, "stored"), sum(0x40, "stored"), sum(0x80, "size"), address, 0x400]);
  say("soma", pe.option(64), checksum(bytes));
  say("começo no código", [pe.sectionAt(pe.option(16)).name, pe.option(20)], [".text", pe.sections[2]!.address]);
  say("dados não executáveis, em qualquer endereço de 64 bits, no console", pe.option(68) >>> 0, 0x81600003);
  say("tabelas", Array.from({ length: 16 }, (_, i) => i).filter((i) => pe.directory(i)[0] !== 0), hasVersion ? [1, 2, 3, 5, 12] : [1, 3, 5, 12]);

  const found = pe.imports();
  const names = [...found.values()].map((value) => value.split(" ")[1]!);
  say("funções importadas", names.toSorted(), sorted(imports));
  say("bibliotecas", sorted([...found.values()].map((value) => value.split(" ")[0]!)), ["kernel32.dll", ...(imports.includes("BCryptGenRandom") ? ["bcrypt.dll"] : []), ...(imports.includes("SetKernelObjectSecurity") ? ["advapi32.dll"] : []), ...(imports.includes("WSAStartup") ? ["ws2_32.dll"] : [])].toSorted());
  const [iat, iatSize] = pe.directory(12);
  say("endereços onde o cabeçalho diz, sem escrita", [[...found.keys()].every((at) => at >= iat && at < iat + iatSize), pe.sectionAt(iat).access], [true, "r"]);
  // Each call through .idata reaches a function, and each function is called. std reads the address (48 8b 05) and hands it to
  // whoever makes the call.
  const text = pe.sections[2]!;
  const code = bytes.subarray(text.offset, text.offset + text.size);
  const called: string[] = [];
  for (const [form, whole] of [["\xff\x15", false], ["\x48\x8b\x05", true]] as const) {
    for (let at = code.indexOf(form, 0, "latin1"); at >= 0; at = code.indexOf(form, at + 1, "latin1")) {
      const next = at + form.length + 4;
      if (next > code.length) break;
      const target = text.address + next + code.readInt32LE(next - 4);
      // In the second form, the runtime also reads its own constants, which come after the address table.
      if (target >= 0x1000 && target < 0x2000 && (!whole || found.has(target))) called.push(found.get(target)?.split(" ")[1] ?? `0x${target.toString(16)}`);
    }
  }
  say("funções chamadas", sorted(called), sorted(imports));
  say("constantes no código", [...texts, numbers].filter((value) => code.includes(value)), []);
}

function checkElf(name: string, bytes: Buffer) {
  const say = (what: string, actual: unknown, wanted: unknown) => expect(`${name}, Linux: ${what}`, actual, wanted);
  const segments = elfSegments(bytes);
  const loaded = segments.filter((s) => s.kind === 1);
  say("permissões", loaded.map((s) => s.access), ["r", "rw", "rx", "r"]);
  say("pilha não executável", segments.filter((s) => s.kind === 0x6474e551).map((s) => s.access), ["rw"]);
  let end = 0;
  for (const s of loaded) {
    say(`lugar de ${s.name}`, [s.address % 4096, s.offset % 4096, s.address >= end, s.stored === 0 || s.stored === s.size, s.offset + s.stored <= bytes.length], [0, 0, true, true, true]);
    end = s.address + s.size;
  }
  const sections = elfSections(bytes);
  say("seções", sections.map((s) => s.name), ["", ".runtime", ".bss", ".text", ".rodata", ".eh_frame", ".symtab", ".strtab", ".shstrtab"]);
  say("as que o sistema põe na memória", sections.slice(1, 5).map((s) => [s.address, s.kind === 8 ? 0 : s.offset, s.size]), loaded.map((s) => [s.address, s.stored ? s.offset : 0, s.size]));
  const code = loaded[2]!;
  // The system puts whole pages of the file in the memory: nothing else may be in those of the code, where it would be executable.
  // And nothing is over anything else, nor over the headers.
  const lists = sections.length * 64;
  const places = [[0, 344], [Number(bytes.readBigUInt64LE(40)), lists], ...sections.filter((s) => s.size > 0 && s.kind !== 8).map((s) => [s.offset, s.size])].toSorted((a, b) => a[0]! - b[0]!) as [number, number][];
  say("nada sobre outra coisa", places.filter(([at], i) => i > 0 && at < places[i - 1]![0] + places[i - 1]![1]), []);
  const last = Math.ceil((code.offset + code.stored) / 4096) * 4096;
  say("tudo dentro do arquivo", places.filter(([at, size]) => at + size > bytes.length), []);
  say("só o código nas páginas do código", places.filter(([at, size]) => at < last && at + size > code.offset).map(([at]) => at), [code.offset]);
  const start = Number(bytes.readBigUInt64LE(24));
  say("começo no código", start >= code.address && start < code.address + code.size, true);
  say("constantes no código", [...texts, numbers].filter((value) => bytes.subarray(code.offset, code.offset + code.stored).includes(value)), []);
}

// Only a types run --watch program imports them all, without the second list, and then the names have to end before the other constants of the runtime.
{
  const names = /"(ExitProcess [^"]+) "/.exec(readFileSync(join(root, "compiler/src/image.ty"), "utf8"))![1]!.split(" ");
  const libraries = ["kernel32.dll", "bcrypt.dll", "advapi32.dll", "ws2_32.dll", "api-ms-win-core-synch-l1-2-0.dll", "kernel32.dll"];
  let end = 0x90 + (names.length + libraries.length) * 8;
  for (const name of names) end = Math.ceil(end / 2) * 2 + 2 + name.length + 1;
  for (const name of libraries) end += name.length + 1;
  expect("todas as funções do Windows cabem", end <= 0xc00, true);
}

for (const [name, source, imports, ...options] of programs) {
  const file = join(folder, "programa.ty");
  writeFileSync(file, source);
  for (const target of ["windows-x64", "linux-x64"]) {
    const output = join(folder, target);
    const built = run([compiler, "build", file, "-o", output, "--target", target, ...options]);
    expect(`${name}, ${target}: compilar`, [built.exit, built.stderr], [0, ""]);
    if (built.exit !== 0) continue;
    if (target === "windows-x64") checkPe(name, readFileSync(output), imports);
    else checkElf(name, readFileSync(output));
  }
}

// A constant goes only once into the executable, however many places use it, and the same
// compilation always gives the same bytes.
const mark = "uma constante que aparece em muitos lugares";
const uses = 60;
const sizeWith = (count: number, target: string) => {
  const file = join(folder, "constante.ty");
  writeFileSync(file, `const TEXT: string = "${mark}${"-".repeat(2000)}";
const LIST: readonly string[] = ["${mark} em um vetor"];
function at(i: usize): u32 { ${Array.from({ length: count }, (_, i) => `if (i === ${i}) { return u32(TEXT[i + ${i}]) + u32(LIST[0].length); }`).join(" ")} return 0; }
${main("io.out", "let sum: u32 = 0; for (let i: usize = 0; i < 90; i++) { sum += at(i); } print(sum);")}`);
  const build = () => {
    const output = join(folder, "constante");
    const built = run([compiler, "build", file, "-o", output, "--target", target]);
    expect(`constante, ${target}: compilar`, [built.exit, built.stderr], [0, ""]);
    return readFileSync(output);
  };
  const bytes = build();
  expect(`constante usada ${count} vezes, ${target}: cópias dos dois textos`, bytes.toString("latin1").split(mark).length - 1, 2);
  expect(`constante usada ${count} vezes, ${target}: os mesmos bytes de novo`, build().equals(bytes), true);
  return bytes.length;
};
for (const target of ["windows-x64", "linux-x64"]) {
  // What grows is only the code of each use, some 215 bytes, and not one more copy of the 2,000 of the text.
  const growth = (sizeWith(uses, target) - sizeWith(1, target)) / (uses - 1);
  expect(`constante, ${target}: até 400 bytes por uso, e não ${growth}`, growth < 400, true);
}

// What a program takes, in bytes: about 3% above what it did when this was written (issue 153). Who makes one larger says why.
for (const [name, linux, windows] of [["fibonacci", 12_800, 14_100], ["merge-sort", 31_900, 34_000]] as const) {
  for (const [target, most] of [["linux-x64", linux], ["windows-x64", windows]] as const) {
    const output = join(folder, `tamanho-${name}`);
    const built = run([compiler, "build", join(root, "tests/programs", name, "main.ty"), "-o", output, "--target", target]);
    expect(`${name}, ${target}: compilar`, [built.exit, built.stderr], [0, ""]);
    const size = readFileSync(output).length;
    expect(`${name}, ${target}: até ${most} bytes, e não ${size}`, size <= most, true);
  }
}

const itself = readFileSync(join(root, "build/windows-x64/types.exe"));
checkPe("types.exe", itself, ours, true);
checkElf("types", readFileSync(join(root, "build/linux-x64/types")));
// Truthful name and version, and a manifest that asks for no special permission.
function readVersion(bytes: Buffer): { kinds: number[]; info: Buffer; manifest: string; shown: Record<string, string> } {
  const pe = new Pe(bytes);
  const [resources, size] = pe.directory(2);
  const start = pe.at(resources);
  const found = new Map<number, Buffer>();
  for (let i = 0; i < bytes.readUInt16LE(start + 14); i++) {
    let place = start + 16 + i * 8;
    const kind = bytes.readUInt32LE(place);
    for (let level = 0; level < 2; level++) place = start + (bytes.readUInt32LE(place + 4) & 0x7fffffff) + 16;
    const leaf = start + bytes.readUInt32LE(place + 4);
    const data = pe.at(bytes.readUInt32LE(leaf));
    found.set(kind, bytes.subarray(data, data + bytes.readUInt32LE(leaf + 4)));
  }
  const section = pe.sections.at(-1)!;
  expect("recursos na última seção", [section.name, resources, size], [".rsrc", section.address, section.size]);
  const info = found.get(16)!;
  const shown: Record<string, string> = {};
  for (const key of ["FileDescription", "FileVersion", "OriginalFilename", "ProductName", "ProductVersion"]) {
    let at = info.indexOf(Buffer.from(`${key}\0`, "utf16le"));
    if (at < 0) continue;
    at = Math.ceil((at + key.length * 2 + 2) / 4) * 4;
    shown[key] = info.toString("utf16le", at).split("\0")[0]!;
  }
  return { kinds: [...found.keys()], info, manifest: found.get(24)?.toString("latin1") ?? "", shown };
}
const numbersOf = (info: Buffer) => [info.readUInt16LE(0), info.readUInt32LE(40), ...[50, 48, 54].map((at) => info.readUInt16LE(at))];
const ofTypes = readVersion(itself);
expect("types.exe: recursos", ofTypes.kinds, [16, 24]);
expect("types.exe: informações de versão", ofTypes.shown, { FileDescription: "Compilador da linguagem Types", FileVersion: version, OriginalFilename: "types.exe", ProductName: "Types", ProductVersion: version });
expect("types.exe: versão em números", numbersOf(ofTypes.info), [ofTypes.info.length, 0xfeef04bd, major, minor, patch]);
expect("types.exe: manifesto", /requestedExecutionLevel level="(\w+)" uiAccess="(\w+)"/.exec(ofTypes.manifest)?.slice(1), ["asInvoker", "false"]);

// A project has the name and the version of types.json. The programs above, without a project, have none of this.
for (const [name, number, words] of [["a", "1.2.3", [1, 2, 3]], [`servidor-${"x".repeat(55)}`, "10.20.65536", [10, 20, 0]]] as const) {
  writeFileSync(join(folder, "types.json"), JSON.stringify({ name, version: number, main: "programa.ty", effects: ["io.out"] }));
  writeFileSync(join(folder, "programa.ty"), main("io.out", `print("${phrase}");`));
  const outputs = [0, 1].map((i) => {
    const output = join(folder, `projeto-${i}`);
    const built = run([compiler, "build", "-o", output, "--target", "windows-x64"], "", { cwd: folder });
    expect(`projeto ${name}: compilar`, [built.exit, built.stderr], [0, ""]);
    return readFileSync(output);
  });
  expect(`projeto ${name}: os mesmos bytes`, outputs[0]!.equals(outputs[1]!), true);
  checkPe(`projeto ${name}`, outputs[0]!, always, true);
  const { kinds, info, shown } = readVersion(outputs[0]!);
  expect(`projeto ${name}: recursos`, [kinds, shown, numbersOf(info)], [[16], { FileDescription: name, FileVersion: number, ProductName: name, ProductVersion: number }, [info.length, 0xfeef04bd, ...words]]);
}

rmSync(folder, { recursive: true });
console.log(`${checks} verificações do formato dos executáveis, ${failures} falhas`);
process.exit(failures ? 1 : 0);
