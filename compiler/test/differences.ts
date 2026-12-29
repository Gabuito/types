// O que muda nas respostas desde a última versão publicada, e a parte da norma que manda mudar. Quem compara com ela
// aceita só isto. Quando a referência passa para a versão seguinte, a lista volta a zero.
export const REFERENCE = "0.5.3";

export type Line = { line: number; column: number; code: string; said: string };

export const linesOf = (text: string): Line[] => [...text.matchAll(/^[^\n]*?:(\d+):(\d+): (T\d{4}) ([^\n]*)$/gm)]
  .map(([, line, column, code, said]) => ({ line: Number(line), column: Number(column), code: code!, said: said! }));
const same = (a: Line, b: Line) => a.line === b.line && a.column === b.column && a.code === b.code && a.said === b.said;
export const show = (one: Line) => `${one.line}:${one.column}: ${one.code} ${one.said}`;

// Só o texto muda, com o mesmo código no mesmo lugar.
const texts: [section: string, old: RegExp, now: string][] = [];

// O erro que sai e os que entram no lugar dele. Cada regra devolve os que ela explica, ou null se não é dela.
type Rule = { name: string; section: string; explains: (gone: Line, came: Line[], all: Line[]) => Line[] | null };
export const rules: Rule[] = [];

// O erro que entra sem que outro saia: um programa que a norma manda recusar agora. A mensagem é a inteira, e o que está
// escrito antes do lugar dela precisa ter a forma que a norma lista.
type Arrival = { name: string; section: string; code: string; said: RegExp; before: RegExp };
const V060 = "19 of Types-4, what 0.6.0 stops accepting";
export const arrivals: Arrival[] = [
  {
    // O `break` do `default` de um `switch` dentro de um laço ou de outro `switch` escondia que todo caminho atribui (issue 111).
    name: "ref que só responde", section: V060, code: "T0302",
    said: /^type_mismatch: every path assigns `(\w+)` before reading it, so it is only an answer: return the value, or a `struct` with all of them$/,
    before: /\bfunction\b[^\n]*\bref $/,
  },
  {
    // Um valor que não se empresta, em `ref x: T` ou `ref x: T | null` com `T extends {}` (issue 124).
    name: "ref de um valor a um parâmetro de tipo", section: V060, code: "T0302",
    said: /^type_mismatch: a `[^`]+` cannot be lent to a type parameter: take the `ref` away from the parameter and from the call, and return the new value if it changes$/,
    before: /\bref $/,
  },
];
// O laço ou o `switch` por fora de um `default` com `break`, que a issue 111 pede.
const isNested = (text: string) => /\b(?:while|for|switch) \([^\n]*\{[^\n]*\bswitch \([^\n]*\bdefault:[^\n]*\bbreak;/.test(text.replaceAll("\n", " "));

// Um programa para cada diferença, com o nome e a seção dela.
export const examples: [name: string, text: string][] = [
  [`ref que só responde, seção ${V060}`, "function f(k: u32, ref n: u32): void { while (true) { switch (k) { case 1: break; default: break; } n = 8; return; } }\nexport function main(): void { }\n"],
  [`ref de um valor a um parâmetro de tipo, seção ${V060}`, "function same<T extends {}>(ref x: T): boolean { return true; }\nfunction f(): void { let n: i8 = 1; same(ref n); }\nexport function main(): void { }\n"],
];

export type Compared = { failures: string[]; used: string[] };
// Compara as duas respostas inteiras ao programa `text`.
export function compare(before: string, now: string, text: string): Compared {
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
  came = came.filter((one) => {
    const written = (text.split("\n")[one.line - 1] ?? "").slice(0, one.column - 1);
    const known = arrivals.find((other) => other.code === one.code && other.said.test(one.said) && other.before.test(written) && (other !== arrivals[0] || isNested(text)));
    if (known !== undefined) used.push(`${known.name}, seção ${known.section}`);
    return known === undefined;
  });
  return { failures: [...gone.map((one) => `- ${show(one)}`), ...came.map((one) => `+ ${show(one)}`)], used };
}
