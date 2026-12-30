// Dentro de um wrap, + - e * deixaram de ser conferidos na 0.3.0. Onde uma versão antiga parava com D0002, a de hoje
// segue, e o que um programa sorteado tem depois pode não ter fim: o teste o encerra. compatible.ts só aceita isso assim.

// Se a linha e a coluna, em bytes, como o compilador as diz, estão entre os parênteses de um wrap<...>(...). O texto tem
// um caractere por byte. Uma conta em uma função que o wrap chama não está.
export function isInsideWrap(source: string, line: number, column: number): boolean {
  const lines = source.split("\n");
  const place = lines.slice(0, line - 1).reduce((sum, one) => sum + one.length + 1, 0) + column - 1;
  if (line < 1 || line > lines.length || column < 1 || column > lines[line - 1]!.length) return false;
  const open: string[] = []; // "wrap", outro abre-parêntese ou chave, "${" ou "`"
  const token = /\/\/[^\n]*|\/\*[^]*?\*\/|"(?:\\.|[^"\\\n])*"|\bwrap\s*<\s*\w+\s*>\s*\(|[({[]|[)}\]]|`|[^]/y;
  const piece = /\\[^]|\$\{|`|[^]/y;
  let at = 0;
  while (at < place) {
    const pattern = open.at(-1) === "`" ? piece : token;
    pattern.lastIndex = at;
    const found = pattern.exec(source)![0];
    if (at + found.length > place && found.length > 1) return false; // o lugar está em um texto, comentário ou nome
    if (pattern === piece) {
      if (found === "`") open.pop();
      else if (found === "${") open.push(found);
    } else if (found === "`" || /^[({[]$/.test(found)) open.push(found);
    else if (/^wrap\b.*\($/s.test(found)) open.push("wrap");
    else if (/^[)}\]]$/.test(found)) open.pop();
    at += found.length;
  }
  return open.includes("wrap");
}

export type Ran = { signal: string | null; stdout: string; stderr: string; error?: Error };

// O próprio teste encerrou a versão de hoje, pelo prazo ou pelo limite de saída, depois do lugar em que a antiga parou. O
// que ela escreveu até ali é o mesmo.
export function isPastWrap(source: string, then: Ran, now: Ran): boolean {
  const code = (now.error as NodeJS.ErrnoException | undefined)?.code;
  if (now.signal !== "SIGTERM" || (code !== "ETIMEDOUT" && code !== "ENOBUFS")) return false;
  const place = /^defect D0002 integer_overflow at [^\n]*?:(\d+):(\d+)\n/.exec(then.stderr);
  return then.signal === null && place !== null && isInsideWrap(source, Number(place[1]), Number(place[2])) && now.stdout.startsWith(then.stdout);
}
