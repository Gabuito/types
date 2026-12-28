// O que muda nas respostas desde a última versão publicada, e a parte da norma que manda mudar. Quem compara com ela
// aceita só isto. Quando a referência passa para a versão seguinte, a lista volta a zero.
export const REFERENCE = "0.5.1";

export type Line = { line: number; column: number; code: string; said: string };

export const linesOf = (text: string): Line[] => [...text.matchAll(/^[^\n]*?:(\d+):(\d+): (T\d{4}) ([^\n]*)$/gm)]
  .map(([, line, column, code, said]) => ({ line: Number(line), column: Number(column), code: code!, said: said! }));
const same = (a: Line, b: Line) => a.line === b.line && a.column === b.column && a.code === b.code && a.said === b.said;
export const show = (one: Line) => `${one.line}:${one.column}: ${one.code} ${one.said}`;

// Só o texto muda, com o mesmo código no mesmo lugar.
const texts: [section: string, old: RegExp, now: string][] = [];

// O erro que sai e os que entram no lugar dele. Cada regra devolve os que ela explica, ou null se não é dela.
export const LAST_CASE = "T0506";
const FOREIGN = "12 of Types-3, what exists in TypeScript and not in Types";
const isTaught = (gone: Line, now: Line) =>
  now.said.startsWith(`${gone.said}: `)
  || /: (?:there (?:is no `(?:async|await|do|typeof|finally|as|for\.\.\.in|\*\*|\?\?=|\|\|=|&&=|enum)`|are no (?:regular expressions|rest parameters))|`(?:\+\+|--)` (?:makes no value|goes after)|a function (?:cannot be inside|without a name|of the file is|says the type)|a file has no variables|a constant of the file|a `type` with one object|an interface has no `extends`|a method is a field|a parameter (?:has no default|is not optional)|each error has a type|an array (?:with a size|does not open))/.test(now.said);
type Rule = { name: string; section: string; explains: (gone: Line, came: Line[], all: Line[]) => Line[] | null };
export const rules: Rule[] = [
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
// Um programa para cada diferença, com o nome e a seção dela.
export const examples: [name: string, text: string][] = [
  // ---------------------------------------------------------------- 0.5.2
  ["formas de TypeScript, seção " + FOREIGN, `function f(): void { const n: u32 = 2; const m = n ** 2; }\n${main}`],
  ["o último case, seção 10 of Types-1", `type Color = "red" | "blue";\nfunction f(c: Color): void { switch (c) { case "red": return; case "blue": print(c); } }\n${main}`],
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
