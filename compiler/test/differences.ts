// O que muda nas respostas desde a última versão publicada, e a parte da norma que manda mudar. Quem compara com ela
// aceita só isto. Quando a referência passa para a versão seguinte, a lista volta a zero.
export const REFERENCE = "0.4.0";

export type Line = { line: number; column: number; code: string; said: string };

export const linesOf = (text: string): Line[] => [...text.matchAll(/^[^\n]*?:(\d+):(\d+): (T\d{4}) ([^\n]*)$/gm)]
  .map(([, line, column, code, said]) => ({ line: Number(line), column: Number(column), code: code!, said: said! }));
const same = (a: Line, b: Line) => a.line === b.line && a.column === b.column && a.code === b.code && a.said === b.said;
export const show = (one: Line) => `${one.line}:${one.column}: ${one.code} ${one.said}`;

// Só o texto muda, com o mesmo código no mesmo lugar.
const texts: [section: string, old: RegExp, now: string][] = [
  ["2, struct", /`interface`, `type` or `test`$/, "`interface`, `struct`, `type` or `test`"],
  ["2, [T; N]", /only arrays that grow, such as `u32\[\]`, a `Map` or a `Set`/, "only arrays that grow, such as `u32[]`, or of fixed size, a `Map` or a `Set`"],
  ["3, two places in the same call", /so no other argument can use it$/, "so no other argument can lend or consume it"],
  ["5, exchanging two places", /found `=`, expected a call$/, "the only assignment to several places exchanges two of them, as in `[a, b] = [b, a];`: write one assignment for each, as in `a = c; b = d;`"],
  ["6, copy", /: `copy` is not declared$/, ": `copy` is not declared: to copy a value with everything in it, write `copy b`, with a name after it in the same line"],
  ["6, copy in a generic", /`Json`, `Error`/, "`Json`, `Copyable`, `Error`"],
];

// Só enquanto a referência é a 0.4.0: `plain` e `withoutRef` tiram do sorteio `f32` e `ref` de número, e `withoutReadonly`, uma
// parte dos objetos `readonly`. Quando a próxima versão publicada virar a referência, as três funções saem, e o teste
// volta a ver esses erros.
//
// `f32` era uma palavra guardada para um tipo, e agora é o tipo (seção 4). No texto, `f64` toma o lugar dela.
export const plain = (text: string) => text.replace(/\bf32\b/g, "f64");

// `ref` antes do nome de um número ou de um `struct` só agora é aceito (seção 3). Dá o texto com espaços no lugar do
// primeiro que a versão publicada recusa, ou null se não há nenhum.
export function withoutRef(before: string, text: string): string | null {
  const one = linesOf(before).find(({ code, said }) => code === "T0302" && /: `ref` before the name is only for objects and for arrays/.test(said));
  if (one === undefined) return null;
  const rows = text.split("\n");
  const row = rows[one.line - 1]!;
  if (row.slice(one.column - 1, one.column + 2) !== "ref") return null;
  rows[one.line - 1] = `${row.slice(0, one.column - 1)}   ${row.slice(one.column + 2)}`;
  return rows.join("\n");
}

// `readonly` antes do nome de uma interface ou união era um erro de sintaxe, que escondia os outros, e agora é um tipo
// (seção 7). Só quando as regras de baixo não explicam a diferença: dá o texto com espaços no lugar do primeiro
// `readonly` que a versão publicada recusa, ou null se não há nenhum.
export function withoutReadonly(before: string, text: string): string | null {
  const one = linesOf(before).find(({ code, said }) => code === "T0102" && /, because only arrays, `Map` and `Set` can be `readonly`$/.test(said));
  if (one === undefined) return null;
  const rows = text.split("\n");
  const row = rows[one.line - 1]!;
  const at = row.slice(0, one.column - 1).lastIndexOf("readonly ");
  if (at < 0) return null;
  rows[one.line - 1] = `${row.slice(0, at)}${" ".repeat(8)}${row.slice(at + 8)}`;
  return rows.join("\n");
}

// O erro que sai e os que entram no lugar dele. Cada regra devolve os que ela explica, ou null se não é dela.
export const LAST_CASE = "T0506";
const FOREIGN = "12 of Types-3, what exists in TypeScript and not in Types";
const isTaught = (gone: Line, now: Line) =>
  now.said.startsWith(`${gone.said}: `)
  || /: (?:there (?:is no `(?:async|await|do|typeof|finally|as|for\.\.\.in|\*\*|\?\?=|\|\|=|&&=|enum)`|are no (?:regular expressions|rest parameters))|`(?:\+\+|--)` (?:makes no value|goes after)|a function (?:cannot be inside|without a name|of the file is|says the type)|a file has no variables|a constant of the file|a `type` with one object|an interface has no `extends`|a method is a field|a parameter (?:has no default|is not optional)|each error has a type|an array (?:with a size|does not open))/.test(now.said);
type Rule = { name: string; section: string; explains: (gone: Line, came: Line[], all: Line[]) => Line[] | null };
const T0504 = "8, undoing and letting the error go on";
export const rules: Rule[] = [
  {
    // O `catch` de um erro que só quem chama conhece não precisa mais começar por `switch (e.kind)`. O que ele tem no
    // lugar disso é lido como em qualquer outro.
    name: "o catch que não olha o erro", section: T0504,
    explains: (gone, came) => {
      if (gone.code !== "T0201" || !/: found `\w+`, but the name in this `catch` is `\w+`$/.test(gone.said)) return null;
      const found = came.filter((one) => one.line === gone.line && one.column >= gone.column);
      return found.length > 0 ? found.slice(0, 1) : null;
    },
  },
  {
    name: "o catch que desfaz, em uma função genérica", section: T0504,
    explains: (gone, came) => {
      const heading = /^(\S+: `\w+` can throw errors that only the caller knows, so )it cannot be inside a `try` block$/.exec(gone.said)?.[1];
      if (gone.code !== "T0504" || heading === undefined) return null;
      const found = came.filter((one) => one.code === "T0504" && one.line === gone.line && one.column === gone.column && one.said.startsWith(`${heading}the \`catch\` `));
      return found.length > 0 ? found.slice(0, 1) : null;
    },
  },
  {
    // O valor é conferido antes de se saber que o parâmetro não pode recebê-lo: é o erro dele que aparece.
    name: "o erro do valor em p = valor", section: "3, `ref` to a scalar or a `struct`",
    explains: (gone, came) => {
      if (gone.code !== "T0203" || !/ is lent with `ref`: /.test(gone.said)) return null;
      const found = came.filter((one) => one.line === gone.line && one.column > gone.column);
      return found.length > 0 ? found.slice(0, 1) : null;
    },
  },
  {
    // Um defeito da versão publicada: em `m.values()`, repetia sem lugar o erro do tipo de `m`, que fica no lugar certo.
    name: "um erro repetido na linha 0", section: "Types-0, line and column start at 1",
    explains: (gone, _, all) => gone.line === 0 && all.some((one) => one.code === gone.code && one.said === gone.said) ? [] : null,
  },
  {
    // `ref p: T` de um tipo que tem outro erro pode ser de um `struct`, em que `p = ...` é certo.
    name: "p = ... em um ref de tipo que não se conhece", section: "3, `ref` to a scalar or a `struct`",
    explains: (gone, _, all) => gone.code === "T0203" && / is lent with `ref`: /.test(gone.said) && all.some((one) => ["T0102", "T0201", "T0314"].includes(one.code)) ? [] : null,
  },
  {
    // `[` começa um tipo: o erro passa para o que há de errado depois dele.
    name: "[ que começa um tipo", section: "2, `[T; N]`",
    explains: (gone, came) => {
      if (gone.code !== "T0102" || !/: found `\[`, expected a type(?: of number or `boolean`)?$/.test(gone.said)) return null;
      const found = came.filter((one) => one.line === gone.line && one.column > gone.column);
      return found.length > 0 ? found.slice(0, 1) : null;
    },
  },
  {
    // `readonly` também vem antes do nome de uma interface ou união. Antes do que nunca muda, o erro passa a ser do tipo.
    name: "readonly antes de outro tipo", section: "7, `readonly` objects",
    explains: (gone, came) => {
      if (gone.code !== "T0102" || !/, because (?:only arrays, `Map` and `Set` can|a function cannot) be `readonly`$/.test(gone.said)) return null;
      const found = came.filter((one) => one.line === gone.line
        && ((one.code === "T0302" && one.column < gone.column && /: `readonly` (?:is only for|cannot come before) |, so it cannot be `readonly`: |: `readonly` needs a | cannot come before `own` or `ref`: /.test(one.said)) || (one.code === "T0102" && one.column === gone.column)));
      return found.length > 0 ? found.slice(0, 1) : null;
    },
  },
  // ---------------------------------------------------------------- 0.5.2
  {
    // Uma forma de TypeScript que a Types não tem é recusada no mesmo lugar, ou na palavra que a começa, e agora a mensagem diz
    // o que escrever. As mensagens são as de foreign.ty.
    name: "formas de TypeScript", section: FOREIGN,
    explains: (gone, came) => {
      if (!["T0102", "T0201", "T0311"].includes(gone.code)) return null;
      const found = came.filter((one) => one.code === gone.code && one.line === gone.line && one.column <= gone.column && isTaught(gone, one));
      return found.length > 0 ? found.slice(0, 1) : null;
    },
  },
  {
    // O último `case` pode só terminar: não há seguinte.
    name: "o último case", section: "10 of Types-1",
    // O fim dele agora é uma saída do `switch`: sem `return` depois, a função chega ao fim, e o que vem depois é
    // conferido com o que valia ali, como um vetor já liberado ou uma variável que pode ser null.
    explains: (gone, came) => gone.code !== LAST_CASE ? null
      : came.filter((one) => one.code === "T0306" ? one.line <= gone.line
        : ["T0310", "T0412"].includes(one.code) && (one.line > gone.line || (one.line === gone.line && one.column > gone.column))),
  },
];

const main = "export function main(): void { }\n";
export const examples: [name: string, text: string][] = [
  ["o catch que não olha o erro, seção " + T0504, `function f<E extends Error>(g: () => void throws E): void {\n  try { try g(); } catch (e) { switch (a.kind) { } }\n}\n${main}`],
  ["o catch que desfaz, em uma função genérica, seção " + T0504, `function f<E extends Error>(g: () => void throws E): void {\n  try { try g(); } catch (e) { switch (e.kind) { } }\n}\n${main}`],
  ["o erro do valor em p = valor, seção 3, `ref` to a scalar or a `struct`", `interface Point { x: u32; }\nfunction f(ref p: Point): void { p = { y: 1 }; }\n${main}`],
  ["p = ... em um ref de tipo que não se conhece, seção 3, `ref` to a scalar or a `struct`", `function f(ref p: Piont): void { p = { x: 0 }; }\n${main}`],
  ["[ que começa um tipo, seção 2, `[T; N]`", `function f(names: string[]): void { const g: [x: string) => void = print; }\n${main}`],
  ["readonly antes de outro tipo, seção 7, `readonly` objects", `function f(a: readonly u8): void { }\n${main}`],
  ["texto, seção 2, struct", `banana f(): void { }\n${main}`],
  ["texto, seção 2, [T; N]", `function f(): void { const n: u32 = 1; for (const x of n) { } }\n${main}`],
  ["texto, seção 3, two places in the same call", `function g(a: ref u8[], b: ref u8[]): void { a[0] = 1; b[0] = 1; }\nfunction f(a: ref u8[]): void { g(ref a, ref a); }\n${main}`],
  ["texto, seção 5, exchanging two places", `function f(ref a: u32[]): void { [0] = 1; }\n${main}`],
  ["um erro repetido na linha 0, seção Types-0, line and column start at 1", `interface P { a: u8; }\nfunction f(m: Map<P, u8>): void { const all = m.values(); }\n${main}`],
  ["texto, seção 6, copy", `function f(a: u32): void { copy(a); }\n${main}`],
  ["texto, seção 6, copy in a generic", `function f<T extends Nada>(a: T): void { }\n${main}`],
  // ---------------------------------------------------------------- 0.5.2
  ["formas de TypeScript, seção " + FOREIGN, `function f(): void { const n: u32 = 2; const m = n ** 2; }\n${main}`],
  ["o último case, seção 10 of Types-1", `type Color = "red" | "blue";\nfunction f(c: Color): void { switch (c) { case "red": return; case "blue": print(c); } }\n${main}`],
];

// Dois programas achados pelo sorteio, que só `withoutReadonly` compara: o erro de sintaxe da 0.4.0 escondia o do tipo de
// `u`, e no outro fazia aparecer um T0318 falso. Saem com ela.
export const hidden: string[] = [
  `interface Item { id: u64; }
type Box<T extends { id: u64 }> =
  | { readonly kind: "alpha"; readonly x: T; readonly s: string }
  | { readonly kind: "beta"; readonly x: T; readonly n: u64 };
function make(id: u64): readonly Box<Item> { return { kind: "beta", x: { id }, n: 42 }; }
export function main(): void {
  const u: Box<Item> = make(3);
  if (u.kind === "alpha") { }
}
`,
  `type Result<T> =  readonly kind: "ok"; readonly value: T } | { readonly kind: "none"; readonly why: string };
function valueOr<T>(r: Result<T>, other: T): T { return r.kind === "ok" ? r.value : other; }
export function main(): void uses io.out {
  const a: u32 = 5;
  print(valueOr({ kind: "ok", value: a }, 7));
  print(valueOr({ kind: "none", main: "x" }, a));
}
`,
];

export type Compared = { failures: string[]; used: string[] };
// Compara as duas respostas inteiras.
export function compare(before: string, now: string): Compared {
  const [old, all] = [linesOf(before), linesOf(now)];
  let gone = old.filter((one) => !all.some((other) => same(one, other)));
  let came = all.filter((one) => !old.some((other) => same(one, other)));
  const used: string[] = [];
  for (const [section, pattern, instead] of texts) {
    gone = gone.filter((one) => {
      if (!pattern.test(one.said)) return true;
      const other = came.find((two) => same(two, { ...one, said: one.said.replace(pattern, instead) }));
      if (other === undefined) return true;
      came = came.filter((two) => two !== other);
      used.push(`texto, seção ${section}`);
      return false;
    });
  }
  gone = gone.filter((one) => {
    for (const rule of rules) {
      const found = rule.explains(one, came, all);
      if (found !== null) {
        came = came.filter((two) => !found.includes(two));
        used.push(`${rule.name}, seção ${rule.section}`);
        return false;
      }
    }
    return true;
  });
  return { failures: [...gone.map((one) => `- ${show(one)}`), ...came.map((one) => `+ ${show(one)}`)], used };
}
