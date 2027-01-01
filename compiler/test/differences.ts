// What changes in the answers since the last published version, and the part of the specification that orders it. Whoever
// compares with that version accepts only this. When the reference moves to the next version, the list goes back to empty.
export const REFERENCE = "0.6.0";

export type Line = { line: number; column: number; code: string; said: string };

export const linesOf = (text: string): Line[] => [...text.matchAll(/^[^\n]*?:(\d+):(\d+): (T\d{4}) ([^\n]*)$/gm)]
  .map(([, line, column, code, said]) => ({ line: Number(line), column: Number(column), code: code!, said: said! }));
const same = (a: Line, b: Line) => a.line === b.line && a.column === b.column && a.code === b.code && a.said === b.said;
export const show = (one: Line) => `${one.line}:${one.column}: ${one.code} ${one.said}`;

// Only the text changes, with the same code in the same place.
// `isNow` receives the two texts, the program and where the error is in it, and only accepts the exact replacement.
const MESSAGES = "12 de Types-3, mensagens";
const later = /^(unknown_name: `(\w+)` is not declared): it is only declared on line (\d+), so declare it before this$/;
const texts: [name: string, isNow: (old: string, now: string, text: string, at: number) => boolean][] = [
  // The text without --json no longer escapes quotes or backslashes.
  ["barras a mais", (old, now) => now === old.replace(/\\(["\\])/g, "$1")],
  // A `catch` without `switch` shows the form, with the name of the error that is in it.
  ["catch sem switch", (old, now, text, at) => {
    const name = /\bcatch\s*\(\s*(\w+)\s*\)\s*\{\s*$/.exec(text.slice(0, at))?.[1];
    return old.endsWith(", expected `switch`") && now === `${old}: a \`catch\` chooses by the kind of the error, as in \`switch (${name}.kind) { case "Name": ... }\``;
  }],
  // A name that is only declared later: the cited line comes after the use and declares it.
  ["nome declarado depois", (old, now, text, at) => {
    const [, start, name, line] = later.exec(now) ?? [];
    const lines = text.split("\n");
    const after = lines.map((row, i) => (i + 1 === Number(line) ? row.slice(Math.max(0, at - lines.slice(0, i).join("\n").length - (i > 0 ? 1 : 0))) : "")).join("");
    return old === start && Number(line) >= text.slice(0, at).split("\n").length && new RegExp(`\\b(?:const|let)\\s+${name}\\b`).test(after);
  }],
  // Errors separated by commas in the `throws` of a declaration, up to the `{` or the `uses`.
  ["vírgula em throws", (old, now, text, at) => old === "syntax_error: found `,`, expected `{`" && now === "syntax_error: found `,`, expected `|`: a list of errors is written `throws A | B`"
    && /\bthrows\s[\w$|\s]*$/.test(text.slice(0, at)) && /^(?:\s*[,|]\s*[\w$]+)+\s*(?:\{|uses\b)/.test(text.slice(at))],
];

// The error that leaves and those that take its place. Each rule returns the ones it explains, or null if it is not its case.
// `near` says whether another error is in the same statement.
type Rule = { name: string; section: string; explains: (gone: Line, came: Line[], near: (one: Line) => boolean) => Line[] | null };
// Only what the published version already refused, in the same place: now it says that it is from `std`, until Types-6.
const POINTERS = "12 de Types-4, `raw` com ponteiros";
const pointers: Record<string, string> = {
  "T0201 unknown_name: `ptr` is not declared": "ptr",
  "T0201 unknown_name: there is no effect `memory.raw`": "memory",
  "T0102 syntax_error: `raw` comes before `x64 function`": "raw",
};
export const rules: Rule[] = [
  {
    name: "ponteiros só na std", section: POINTERS,
    explains: (gone, came) => {
      const word = pointers[`${gone.code} ${gone.said}`];
      const now = came.find((one) => one.line === gone.line && one.column === gone.column && one.code === "T0302"
        && one.said === `type_mismatch: \`${word}\`: pointers and \`raw { }\` exist only in \`std\` until Types-6, because nothing checks what they reach`);
      return now === undefined ? null : [now];
    },
  },
];

// One program for each difference, with its name and its section.
export const examples: [name: string, text: string][] = [
  [`barras a mais, seção ${MESSAGES}`, "export function main(): void uses io.out { print(1 \\ 2); }\n"],
  [`catch sem switch, seção ${MESSAGES}`, "export function main(): void { try { } catch (e) { return; } }\n"],
  [`nome declarado depois, seção ${MESSAGES}`, "export function main(): void {\n  const x: i32 = later;\n  const later: i32 = 3;\n}\n"],
  [`vírgula em throws, seção ${MESSAGES}`, "class A extends Error {}\nclass B extends Error {}\nfunction f(): void throws A, B { }\nexport function main(): void { }\n"],
  [`vírgula em throws, seção ${MESSAGES}`, "class B extends Error {}\nfunction f(): void throws Aa, B { }\nexport function main(): void { }\n"], // the other errors of the header stay
  [`vírgula em throws, sem o T0505, seção ${MESSAGES}`, "class A extends Error {}\nclass B extends Error {}\nfunction f(): void throws A, B { }\n"
    + "export function main(): void { try { try f(); } catch (e) { switch (e.kind) { case \"A\": break; case \"B\": break; } } }\n"],
  [`ponteiros só na std, seção ${POINTERS}`, "export function main(): void { const p = ptr<u8>(1); }\n"],
  [`ponteiros só na std, seção ${POINTERS}`, "function f(): void uses memory.raw { }\nexport function main(): void { }\n"],
  [`ponteiros só na std, seção ${POINTERS}`, "export function main(): void { raw { } }\n"],
];

export type Compared = { failures: string[]; used: string[] };
// Compares the two whole answers to the program `text`.
export function compare(before: string, now: string, text: string): Compared {
  const [old, all] = [linesOf(before), linesOf(now)];
  let gone = old.filter((one) => !all.some((other) => same(one, other)));
  let came = all.filter((one) => !old.some((other) => same(one, other)));
  const used: string[] = [];
  const at = (one: Line) => text.split("\n").slice(0, one.line - 1).reduce((sum, row) => sum + row.length + 1, one.column - 1);
  for (const [name, isNow] of texts) {
    gone = gone.filter((one) => {
      const other = came.find((two) => two.line === one.line && two.column === one.column && two.code === one.code && isNow(one.said, two.said, text, at(one)));
      if (other === undefined) return true;
      came = came.filter((two) => two !== other);
      used.push(`${name}, seção ${MESSAGES}`);
      return false;
    });
  }
  // The names after the comma of a `throws`, which is told once: a `case` of one of them no longer says that nothing throws it.
  if (used.includes(`vírgula em throws, seção ${MESSAGES}`)) {
    const unread = [...text.matchAll(/\bthrows\s[\w$|\s]*?[\w$]\s*((?:[,|]\s*[\w$]+\s*)+)(?=\{|uses\b)/g)].flatMap(([, list]) => list!.match(/[\w$]+/g)!);
    gone = gone.filter((one) => {
      const name = one.code === "T0505" ? /^catch_unreachable: nothing in this `try` throws `([\w$]+)`$/.exec(one.said)?.[1] : undefined;
      if (name === undefined || !unread.includes(name)) return true;
      used.push(`vírgula em throws, sem o T0505, seção ${MESSAGES}`);
      return false;
    });
  }
  const isNear = (one: Line, other: Line) => !/[;{}]/.test(text.slice(Math.min(at(one), at(other)), Math.max(at(one), at(other))));
  gone = gone.filter((one) => {
    for (const rule of rules) {
      const found = rule.explains(one, came, (other) => isNear(one, other));
      if (found !== null) {
        came = came.filter((two) => !found.includes(two));
        used.push(`${rule.name}, seção ${rule.section}`);
        used.push(...found.map((two) => `${rule.name}, no lugar dele ${two.code}`));
        return false;
      }
    }
    return true;
  });
  return { failures: [...gone.map((one) => `- ${show(one)}`), ...came.map((one) => `+ ${show(one)}`)], used };
}
