// Inside a wrap, + - and * stopped being checked in 0.3.0. Where an old version stopped with D0002, today's goes on,
// and what a random program has after that may have no end: the test ends it. compatible.ts only accepts this in that case.

// Whether the line and the column, in bytes, as the compiler says them, are between the parentheses of a wrap<...>(...). The
// text has one character per byte. Arithmetic in a function that the wrap calls is not.
export function isInsideWrap(source: string, line: number, column: number): boolean {
  const lines = source.split("\n");
  const place = lines.slice(0, line - 1).reduce((sum, one) => sum + one.length + 1, 0) + column - 1;
  if (line < 1 || line > lines.length || column < 1 || column > lines[line - 1]!.length) return false;
  const open: string[] = []; // "wrap", another opening parenthesis or brace, "${" or "`"
  const token = /\/\/[^\n]*|\/\*[^]*?\*\/|"(?:\\.|[^"\\\n])*"|\bwrap\s*<\s*\w+\s*>\s*\(|[({[]|[)}\]]|`|[^]/y;
  const piece = /\\[^]|\$\{|`|[^]/y;
  let at = 0;
  while (at < place) {
    const pattern = open.at(-1) === "`" ? piece : token;
    pattern.lastIndex = at;
    const found = pattern.exec(source)![0];
    if (at + found.length > place && found.length > 1) return false; // the place is in a string, comment or name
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

// The test itself ended today's version, by the timeout or by the output limit, after the place where the old one stopped.
// What it wrote up to there is the same.
export function isPastWrap(source: string, then: Ran, now: Ran): boolean {
  const code = (now.error as NodeJS.ErrnoException | undefined)?.code;
  if (now.signal !== "SIGTERM" || (code !== "ETIMEDOUT" && code !== "ENOBUFS")) return false;
  const place = /^defect D0002 integer_overflow at [^\n]*?:(\d+):(\d+)\n/.exec(then.stderr);
  return then.signal === null && place !== null && isInsideWrap(source, Number(place[1]), Number(place[2])) && now.stdout.startsWith(then.stdout);
}
