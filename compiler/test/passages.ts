// Each form of passing through a function, crossed with an error without fields, one with fields, an effect and a
// read-only parameter, with everything in one file and with the function in another. The program that handles
// what passes is accepted and gives the same output in both; the one that forgets is refused, for the same reason.
// Usage: node compiler/test/passages.ts [--wine]
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, wine, workFolder } from "./system.ts";

const folder = workFolder("passages");
const launch = (args: string[], cwd: string) => run([...(wine ? [...wine.prefix, wine.loader] : []), compiler, ...args], "", { cwd, timeoutMs: 60_000 });

// What passes: what the other module declares and, in the function that uses it, the mark, the parameter and the form
// of calling it. In act, `ref` only exists for the last one.
type Load = { declares: string; mark: string; tried: string; output: (form: string) => string; act: string; imports: string[]; type: string; ref: string };
const loads: Record<string, Load> = {
  "erro sem campos": {
    act: "export class Bad extends Error { }\nexport function act(x: Item): u32 throws Bad { if (x.n > 5) { throw new Bad(); } return x.n; }",
    imports: ["Bad"], declares: " throws Bad", mark: "E", tried: "try ", type: "", ref: "", output: () => "2\nBad\n",
  },
  "erro com campos": {
    act: "export class Bad extends Error { readonly was: u32; }\nexport function act(x: Item): u32 throws Bad { if (x.n > 5) { throw new Bad({ was: x.n }); } return x.n; }",
    imports: ["Bad"], declares: " throws Bad", mark: "E", tried: "try ", type: "", ref: "", output: () => "2\nBad 9\n",
  },
  "efeito": {
    act: 'export function act(x: Item): u32 uses io.out { print("act"); return x.n; }',
    imports: [], declares: " uses io.out", mark: "F", tried: "", type: "", ref: "", output: () => "act\n2\nact\n9\n",
  },
  "só de leitura": {
    act: "export function act(ref x: Item): u32 { x.n += 1; return x.n; }",
    imports: [], declares: "", mark: "", tried: "", type: "", ref: "ref ", output: () => "3\n10\n",
  },
};
// The body of use(x: Item): u32, and what else it needs.
const forms: Record<string, (load: Load) => { body: string; top?: string; library?: string; imports?: string[]; again?: boolean }> = {
  "chamada": ({ tried, ref }) => ({ body: `return ${tried}act(${ref}x);` }),
  "função como valor": ({ tried, ref }) => ({ body: `const f = act; return ${tried}f(${ref}x);` }),
  "literal": ({ tried, ref }) => ({ body: `const f = (${ref}y: Item) => ${tried}act(${ref}y); return ${tried}f(${ref}x);` }),
  "campo com função": ({ tried, ref, declares }) => ({
    top: `interface Box { f: (${ref}x: Item) => u32${declares}; }`,
    body: `const box: Box = { f: act }; return ${tried}box.f(${ref}x);`,
  }),
  "genérica": ({ tried, ref }) => ({
    library: `export function apply<E extends Error, F extends Effect>(f: (${ref}x: Item) => u32 throws E uses F, ${ref}x: Item): u32 throws E uses F { return try f(${ref}x); }`,
    imports: ["apply"], body: `return ${tried}apply(act, ${ref}x);`,
  }),
  "reexportação": ({ tried, ref }) => ({ again: true, body: `return ${tried}act(${ref}x);` }),
  "método de vetor": ({ tried, ref }) => ({ body: ref ? `const list = [x]; const all = list.map((y) => { const z = list[0]; return act(ref z); }); return all[0];` : `const all = ${tried}[x].map(act); return all[0];` }),
};
const item = "export interface Item { n: u32; }";

let count = 0;
let failures = 0;
function check(title: string, files: Record<string, string>, accepts: string | RegExp, command = typeof accepts === "string" ? "run" : "check"): void {
  const at = join(folder, String(count++));
  mkdirSync(at);
  for (const [name, text] of Object.entries(files)) writeFileSync(join(at, name), text);
  const result = launch([command, "main.ty"], at);
  const right = command === "test" ? (typeof accepts === "string" ? result.exit === 0 : result.exit === 1 && accepts.test(result.stdout)) : typeof accepts === "string" ? result.exit === 0 && result.stdout === accepts : result.exit === 1 && accepts.test(result.stderr);
  if (right) return;
  failures++;
  console.log(`FALHOU ${title}\n  esperado: ${typeof accepts === "string" ? JSON.stringify(accepts) : accepts}\n  obtido:   ${result.exit ?? result.failure} ${JSON.stringify(result.stdout)} ${result.stderr}\n${Object.entries(files).map(([name, text]) => `//// ${name}\n${text}`).join("\n")}`);
}

for (const [what, load] of Object.entries(loads)) {
  const { act, imports, declares, tried, ref } = load;
  for (const [name, form] of Object.entries(forms)) {
    const { body, top = "", library = "", imports: more = [], again = false } = form(load);
    const caught = what === "erro com campos" ? '`${e.kind} ${e.was}`' : "e.kind";
    const main = (n: number) => tried ? `  try { print(try use({ n: ${n} })); } catch (e) { switch (e.kind) { case "Bad": print(${caught}); break; } }`
      : ref ? `  const x${n}: Item = { n: ${n} }; print(use(ref x${n}));` : `  print(use({ n: ${n} }));`;
    // declared: what use declares; kept: the body, with or without try; own: whether the parameter of use can be changed
    const user = (declared: string, kept: string, own: string) =>
      `${top}\nexport function use(${own}x: Item): u32${declared} { ${kept} }\nexport function main(): void uses io.out {\n${own === ref ? `${main(2)}\n${main(9)}` : "  print(use({ n: 2 }));"}\n}\n`;
    const place = (text: string) => ({
      "em um arquivo": { "main.ty": `${item}\n${act}\n${library}\n${text}` },
      "em outro módulo": {
        "main.ty": `import { act, Item${[...imports, ...more].map((one) => `, ${one}`).join("")} } from "./${again ? "again" : "lib"}.ty";\n${text}`,
        ...(again ? { "again.ty": `export { act, Item${imports.map((one) => `, ${one}`).join("")} } from "./lib.ty";\n` } : {}),
        "lib.ty": `${item}\n${act}\n${library}\n`,
      },
    });
    for (const [where, files] of Object.entries(place(user(declares, body, ref)))) check(`${what}, ${name}, ${where}`, files, load.output(name));
    const forgotten: [string, string, RegExp][] = [];
    if (declares) forgotten.push(["sem declarar", user("", body, ref), tried ? /T0502/ : /T0601/]);
    if (tried) forgotten.push(["sem try", user(declares, body.replace(/try (?!.*try )/, ""), ref), /T0501/]);
    if (ref) forgotten.push(["sem ref", user("", body, ""), /T0203/]);
    if (name === "campo com função" && declares) forgotten.push(["sem o tipo do campo", user(declares, body, ref).replace(`u32${declares};`, "u32;"), /T0302/]);
    for (const [how, text, expected] of forgotten) for (const [where, files] of Object.entries(place(text))) check(`${what}, ${name}, ${where}, ${how}`, files, expected);
  }
}
// The answer of serve and of simulate, which also goes through the network: its effect is that of whoever calls it.
for (const [what, call] of Object.entries({
  simulate: 'print(simulate("", {}, act).length);',
  serve: 'try { const l = try listen({ port: 0 }); try serve(l, {}, act); } catch (e) { switch (e.kind) { case "NetFailed": break; } }',
})) {
  const module = `import { Request, Response, textResponse } from "std/http";\nexport function act(request: Request): Response uses time.read { return textResponse(200, \`\${now()}\${request.path}\`); }\n`.replace("import", `import { now } from "std/time";\nimport`);
  const main = (uses: string) => `export function main(): void uses io.out, io.err, net.listen${uses} { ${call} }\n`;
  const names = `import { listen, NetFailed } from "std/net";\nimport { serve, simulate } from "std/http";\n`;
  for (const [how, uses, expected] of [["declarado", ", time.read", ""], ["sem declarar", "", /T0601/]] as const) {
    const command = "check"; // serve would not return
    check(`resposta de ${what}, em um arquivo, ${how}`, { "main.ty": names + module + main(uses) }, expected, command);
    check(`resposta de ${what}, em outro módulo, ${how}`, { "main.ty": `${names}import { act } from "./lib.ty";\n${main(uses)}`, "lib.ty": module }, expected, command);
  }
}
// The body of a test. What it writes does not have to be declared, so the effect here is another.
for (const [what, load] of Object.entries(loads)) {
  const { imports, tried, ref } = load;
  const act = load.act.replace("uses io.out", "uses fs.read").replace('print("act"); ', "");
  const uses = act.includes("fs.read") ? " uses fs.read" : "";
  const got = ref ? 'const x: Item = { n: 2 }; assertEqual(act(ref x), u32(3)); assertEqual(x.n, u32(3));' : `assertEqual(${tried}act({ n: 2 }), u32(2));`;
  const fields = what === "erro com campos" ? " assertEqual(e.was, u32(9));" : "";
  const caught = tried ? ` try { ${tried}act({ n: 9 }); fail("aceitou"); } catch (e) { switch (e.kind) { case "Bad":${fields} break; } }` : "";
  const test = (body: string, end = uses) => `test("a", () => { ${body} })${end};\n`;
  const wrong: [string, string, RegExp, string?][] = [];
  if (tried) wrong.push(["sem try", test(got.replace("try ", "")), /T0501/], ["que sai do teste", test("print(try act({ n: 9 }));"), what === "erro com campos" ? /Bad \{ was: 9 \} at main\.ty/ : /Bad at main\.ty/, "test"]);
  if (uses) wrong.push(["sem declarar", test(got, ""), /T0601/]);
  if (ref) wrong.push(["sem ref", `function f(x: Item): void { act(ref x); }\n${test(got)}`, /T0203/]);
  const place = (text: string) => ({
    "em um arquivo": { "main.ty": `import { assertEqual, fail } from "std/test";\n${item}\n${act}\n${text}export function main(): void {}\n` },
    "em outro módulo": {
      "main.ty": `import { assertEqual, fail } from "std/test";\nimport { act, Item${imports.map((one) => `, ${one}`).join("")} } from "./lib.ty";\n${text}export function main(): void {}\n`,
      "lib.ty": `${item}\n${act}\n`,
    },
  });
  for (const [where, files] of Object.entries(place(test(got + caught)))) check(`${what}, teste, ${where}`, files, "", "test");
  for (const [how, text, expected, command] of wrong) for (const [where, files] of Object.entries(place(text))) check(`${what}, teste, ${where}, ${how}`, files, expected, command);
}
rmSync(folder, { recursive: true });
console.log(`${count} programas, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
