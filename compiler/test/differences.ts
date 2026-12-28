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

// Um programa para cada diferença, com o nome e a seção dela.
export const examples: [name: string, text: string][] = [];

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
