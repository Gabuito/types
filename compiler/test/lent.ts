// The same call, to a common function, to the same generic function and to it stored as one that receives more: what is lent with `ref` is checked in the
// same way, and the accepted program does the same. Each program draws what is passed (variable, parameter, element,
// field, what a stored function uses), the type, the other arguments, the body of the function and the place of the call.
//   1. All are accepted, or all are refused, with the same first error, at the same line and column.
//   2. When accepted, all give the same output, also with `--debug-alloc`.
// The name of the function and its types stand alone at the end of a line, so that the columns are the same.
// Usage: node compiler/test/lent.ts [--seed N] [--count N] [--compiler FILE]
import { spawn } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compiler as built, reportsOf, workFolder } from "./system.ts";

const { values: options } = parseArgs({
  options: { seed: { type: "string", default: "1" }, count: { type: "string", default: "3000" }, compiler: { type: "string", default: built }, work: { type: "string" } },
});
const compiler = resolve(options.compiler);
const count = Number(options.count);
if (!Number.isInteger(count) || count < 1) throw new Error(`--count precisa ser um inteiro maior que zero: ${options.count}`);
const folder = workFolder("lent");
let state = Number(options.seed) * 104_729;
const below = (n: number) => {
  // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};
const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;

// What the function changes, what it does with it and what can be written in its place. N is the type of the numbers.
type Form = "common" | "written" | "deduced" | "kept";
type Lent = { type: string; change: string; places: string[] };
const lent: Lent[] = [
  {
    type: "N",
    change: "x += N(2);",
    places: ["a", "a", "c", "p", "r", "e", "o.n", "l[0]", "look[0]", "s.a", "s.b", "fixed.a", "rs.b", "q.a", "o.s.a", "ls[0].a", "w[1]", "rw[2]", "o.w[0]", "lw[0][1]", "kept", "keptS.a", "some", "other8", "own1[0]", "N(3)", "a + N(1)", "o.in.n"],
  },
  { type: "P", change: "x.a += x.b;", places: ["s", "s", "fixed", "q", "rs", "o.s", "ls[0]", "two[1]", "keptS", "someS", "o.in.s", "made()", "a"] },
  { type: "[N; 3]", change: "x[1] += x[0];", places: ["w", "w", "rw", "o.w", "lw[0]", "grid[1]", "keptW", "o.in.w", "l"] },
  { type: "boolean", change: "x = !x;", places: ["yes", "yes", "o.yes", "flags[0]", "always", "a"] },
  { type: "N[]", change: "x.push(N(4));", places: ["l", "l", "look", "o.l", "o.in.l", "lists[0]", "keptL", "w"] },
  { type: "O", change: "x.n += N(3);", places: ["o", "o", "objects[0]", "keptO", "s"] },
];
// The type that only the generic one receives as T, and a value of it from which it is inferred.
const others: [type: string, value: string][] = [["u8", "u8(1)"], ["f64", "half"], ["string", '"a"'], ["P", "one"], ["N[]", "l2"], ["O", "o2"], ["boolean", "true"]];

function draw(): { text: (generic: Form) => string } {
  const number = pick(["u32", "u32", "u8", "i64", "f64", "f32", "usize"]);
  const first = pick(lent);
  const second = below(3) === 0 ? pick(lent) : null;
  const grows = below(3) === 0; // the function changes the array and the object by another path
  const shares = below(4) === 0; // and reads the array that it may have lent
  const [type, value] = pick(others);
  const inList = below(4) === 0;
  const throws = below(4) === 0;
  const answers = below(4) === 0;
  const place = pick(first.places);
  const params = [`ref x: ${first.type}`];
  const given = [`${below(12) === 0 ? "" : "ref "}${place}`];
  if (second) {
    params.push(`ref y: ${second.type}`);
    given.push(`ref ${below(4) === 0 && second === first ? place : pick(second.places)}`);
  }
  if (grows) {
    params.push("ref box: O");
    given.push("ref o");
  }
  if (shares) {
    params.push("all: readonly N[]");
    given.push("l");
  }
  params.push(`other: ${inList ? "TYPE[]" : "TYPE"}`);
  given.push(inList ? "many" : value);
  if (below(4) === 0) { // what tells the type can come before
    params.unshift(params.pop()!);
    given.unshift(given.pop()!);
  }
  const body = [
    ...(grows ? ["for (let i: u32 = 0; i < 40; i++) {", "  box.l.push(N(9));", "}", "box.n += N(1);"] : []),
    ...(shares ? ["if (all.length > 100000) {", "  return RESULT;", "}"] : []),
    first.change,
    ...(second ? [second.change.replaceAll("x", "y")] : []),
    ...(throws ? ["if (LIMIT) {", "  throw new Fail();", "}"] : []),
    ...(answers ? ["return N(7);"] : []),
  ];
  const mark = throws ? "try " : "";
  const call = (name: string, more: string) => [`${answers ? "sum += " : ""}${mark}${name}(`, ...given.map((one, i) => `  ${one},${i === given.length - 1 ? more : ""}`), ");"];
  const around = below(5);
  const wrap = (lines: string[]) => {
    const inside = lines.map((line) => `  ${line}`);
    if (around === 1) return ["for (let turn: u32 = 0; turn < 3; turn++) {", ...inside, "}"];
    if (around === 2) return ["if (l.length > 0) {", ...inside, "}"];
    if (around === 3) return [`const later = (): void${throws ? " throws Fail" : ""} => {`, ...inside, "};", `${mark}later();`];
    return lines;
  };
  const isHostGeneric = below(6) === 0;
  const early = below(2) === 0; // the stored function comes before or after the call
  const uses = ["const use = (): void => {", "  kept += N(1);", "  keptS.a += N(1);", "  keptW[0] += N(1);", "  keptL.push(N(1));", "  keptO.n += N(1);", "};", "use();"];
  const result = answers ? "N" : "void";
  const text = (generic: Form) => {
    const isCommon = generic === "common" || generic === "kept";
    const name = generic === "written" ? `act<${type}>` : "act";
    return `struct P { a: N; b: N; }
interface In { n: N; s: P; w: [N; 3]; l: N[]; }
interface O { n: N; s: P; w: [N; 3]; l: N[]; yes: boolean; in: In; }
class Fail extends Error {}
function made(): P { return { a: N(1), b: N(2) }; }
function maybe(list: readonly N[]): N | null { return list.length > 0 ? list[0] : null; }
function maybeS(list: readonly P[]): P | null { return list.length > 0 ? list[0] : null; }
function newO(): O {
  return { n: N(1), s: made(), w: [N(1), N(2), N(3)], l: [N(5)], yes: true, in: { n: N(1), s: made(), w: [N(1), N(2), N(3)], l: [N(5)] } };
}
function ${generic === "kept" ? "base" : "act"}${isCommon ? "" : "<T>"}(
${params.map((one) => `  ${one.replace("TYPE", isCommon ? type : "T")},`).join("\n")}
): ${result}${throws ? " throws Fail" : ""} {
${body.map((line) => `  ${line}`).join("\n").replace("RESULT", answers ? "N(0)" : "").replace("return ;", "return;").replace("LIMIT", first.type === "N" ? "x > N(4)" : first.type === "P" ? "x.a > N(4)" : first.type === "boolean" ? "x" : first.type === "O" ? "x.n > N(4)" : "x[0] > N(4)")}
}
function host${isHostGeneric ? "<H>" : ""}(p: N, q: P, look: readonly N[], ref r: N, ref rs: P, ref rw: [N; 3]${isHostGeneric ? ", h: H" : ""}): N throws Fail | OutOfMemory uses io.out {
  let sum: N = N(0);${generic === "kept" ? ` const act: (${params.map((one) => one.replace("TYPE", type)).join(", ")}, more: u8) => ${result}${throws ? " throws Fail" : ""} = base;` : ""}
  let a: N = N(1);
  const c: N = N(1);
  let s: P = made();
  const fixed: P = made();
  let w: [N; 3] = [N(1), N(2), N(3)];
  let two: [P; 2] = [made(), made()];
  let grid: [[N; 3]; 2] = [[N(1), N(2), N(3)], [N(4), N(5), N(6)]];
  let yes: boolean = true;
  const always: boolean = true;
  let other8: i16 = 1;
  const o = newO();
  const o2 = newO();
  const half: f64 = 0.5;
  const one = made();
  const l: N[] = [N(1), N(2)];
  const l2: N[] = [N(1)];
  const ls: P[] = [made()];
  const lw: [N; 3][] = [[N(1), N(2), N(3)]];
  let some = maybe(l);
  let someS = maybeS(ls);
  const flags: boolean[] = [true];
  const lists: N[][] = [[N(1)]];
  const objects: O[] = [newO()];
  let kept: N = N(1);
  let keptS: P = made();
  let keptW: [N; 3] = [N(1), N(2), N(3)];
  const keptL: N[] = [N(1)];
  const keptO = newO();
${inList ? `  const many: ${type}[] = [${value}];\n` : ""}  const own1 = try alloc<N>(2);
  own1[0] = N(1);
  own1[1] = N(1);
${early ? uses.map((line) => `  ${line}`).join("\n") : ""}
  if (some !== null && someS !== null) {
    for (const e of l2) {
${wrap(call(name, generic === "kept" ? " 1," : "")).map((line) => `      ${line}`).join("\n")}
    }
  }
${early ? "" : uses.map((line) => `  ${line}`).join("\n")}
  print(\`\${sum} \${a} \${c} \${s.a} \${s.b} \${fixed.a} \${w[0]} \${w[1]} \${w[2]} \${two[1].a} \${grid[1][1]} \${yes} \${other8}\`);
  print(\`\${o.n} \${o.s.a} \${o.w[1]} \${o.l.length} \${o.yes} \${o.in.n} \${o.in.l.length} \${l.length} \${l[0]} \${ls[0].a} \${lw[0][1]} \${flags[0]}\`);
  print(\`\${lists[0].length} \${objects[0].n} \${kept} \${keptS.a} \${keptW[1]} \${keptL.length} \${keptO.n} \${own1[0]} \${p} \${q.a} \${look[0]}\`);
  free(own1);
  return sum;
}
export function main(): void uses io.out {
  let r: N = N(1);
  let rs: P = made();
  let rw: [N; 3] = [N(1), N(2), N(3)];
  try {
    const sum = try host(N(1), rs, [N(1)], ref r, ref rs, ref rw${isHostGeneric ? ", true" : ""});
    print(sum);
  } catch (e) {
    switch (e.kind) {
      case "Fail":
        print("fail");
        break;
      case "OutOfMemory":
        print("memory");
    }
  }
  print(\`\${r} \${rs.a} \${rs.b} \${rw[0]} \${rw[1]} \${rw[2]}\`);
}
`.replace(/\bN\b/g, number);
  };
  return { text };
}

type Outcome = { exit: number | string; stdout: string; stderr: string };
const start = (command: string[]) => new Promise<Outcome>((done) => {
  const child = spawn(command[0]!, command.slice(1), { cwd: folder, timeout: 60_000, stdio: ["ignore", "pipe", "pipe"] });
  const parts: [string, string] = ["", ""];
  child.stdout.on("data", (part) => (parts[0] += part));
  child.stderr.on("data", (part) => (parts[1] += part));
  child.on("close", (code, signal) => done({ exit: code ?? signal ?? "?", stdout: parts[0], stderr: parts[1] }));
});
const counts = { aceitos: 0, recusados: 0 };
const codes = new Map<string, number>();
let failures = 0;
async function test(number: number, text: ReturnType<typeof draw>["text"], worker: number): Promise<void> {
  const answers: string[] = [];
  for (const kind of ["common", "written", "deduced", "kept"] as const) {
    const file = join(folder, `${kind}-${worker}.ty`);
    writeFileSync(file, text(kind));
    const checked = await start([compiler, "check", file, "--json"]);
    const report = reportsOf(checked.stdout)[0];
    if (checked.exit === 0) {
      const program = join(folder, `${kind}-${worker}`);
      const made = await start([compiler, "build", file, "-o", program]);
      const ran = made.exit === 0 ? await start([program]) : made;
      const watched = await start([compiler, "run", file, "--debug-alloc"]);
      if (ran.exit !== 0 || watched.exit !== 0) { // all killed by a signal, or by the timeout, are not all equal
        failures++;
        console.log(`FALHOU ${options.seed}-${number}, ${kind}: saídas ${ran.exit} e ${watched.exit} ${ran.stderr}${watched.stderr}`);
      }
      answers.push(JSON.stringify([ran, watched.exit, watched.stdout]).replaceAll(file, "file"));
    } else {
      answers.push(report ? `${report.code} ${report.at.slice(file.length)} ${report.message}` : JSON.stringify(checked));
      if (kind === "common" && report) codes.set(report.code, (codes.get(report.code) ?? 0) + 1);
    }
    if (kind === "common") counts[checked.exit === 0 ? "aceitos" : "recusados"]++;
  }
  // The message for the stored one does not say the name of the function.
  const code = (one: string) => one.match(/^T\d{4} \S+/)?.[0] ?? one;
  if (answers[1] === answers[0] && answers[2] === answers[0] && code(answers[3]!) === code(answers[0]!)) return;
  failures++;
  if (failures <= 8) console.log(`FALHOU ${options.seed}-${number}:\n  comum:    ${answers[0]}\n  escrita:  ${answers[1]}\n  deduzida: ${answers[2]}\n  guardada: ${answers[3]}\n${failures === 1 ? text(code(answers[3]!) === code(answers[0]!) ? "written" : "kept") : ""}`);
}
const drawn = Array.from({ length: count }, () => draw().text);
let next = 0;
await Promise.all([0, 1, 2, 3].map(async (worker) => {
  while (next < drawn.length) {
    const number = next++;
    await test(number, drawn[number]!, worker);
  }
}));
if (counts.aceitos < drawn.length / 10 || counts.recusados < drawn.length / 10) {
  failures++;
  console.log("FALHOU poucos aceitos ou poucos recusados");
}
rmSync(folder, { recursive: true, force: true });
console.log(`${drawn.length} chamadas, cada uma em quatro formas, ${failures} falhas: ${JSON.stringify(counts)}, primeiros erros: ${JSON.stringify(Object.fromEntries([...codes].sort()))}`);
process.exit(failures === 0 ? 0 : 1);
