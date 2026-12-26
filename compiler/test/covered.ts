// Um programa que declara algo com o nome de uma função predefinida, ou com raw, own, ref, throws ou uses,
// só é aceito desde a 0.3.1. Para o comparar com um compilador mais antigo, o nome é trocado por um
// comum, do mesmo tamanho, onde é o do programa: as linhas e colunas não mudam, e a resposta tem de ser a mesma.
export const FUNCTIONS = ["alloc", "wrap", "free", "print", "write", "readInput", "readInputPart", "bitsOf", "readArguments", "writeOutput", "writeError", "runProgram", "sendOutput"];
export const PLACED = ["raw", "own", "ref", "throws", "uses"];

type Token = { text: string; at: number };
const skipped = /\/\/.*|\/\*[^]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?/y;
const symbols = /[A-Za-z_]\w*|\d[\w.]*|=>|\?\.|\.\.\.|[^\s\w]/y;
// Sem textos nem comentários. O que há em ${ } de um modelo entra, e as chaves dele contam como as outras.
function tokensOf(text: string): Token[] {
  const list: Token[] = [];
  const templates: number[] = []; // quantas chaves estão abertas em cada ${ }
  let isText = false;
  for (let at = 0; at < text.length; ) {
    if (isText) {
      if (text[at] === "\\") at += 2;
      else if (text[at] === "`") { isText = false; at++; }
      else if (text.startsWith("${", at)) { templates.push(0); list.push({ text: "${", at }); isText = false; at += 2; }
      else at++;
      continue;
    }
    if (text[at] === "`") { isText = true; at++; continue; }
    if (templates.length > 0 && text[at] === "}" && templates.at(-1) === 0) { templates.pop(); list.push({ text: "}", at }); isText = true; at++; continue; }
    if (templates.length > 0 && "{}".includes(text[at]!)) templates[templates.length - 1]! += text[at] === "{" ? 1 : -1;
    skipped.lastIndex = symbols.lastIndex = at;
    const comment = skipped.exec(text)?.[0];
    if (comment) { at += comment.length; continue; }
    const one = symbols.exec(text)?.[0];
    if (one) list.push({ text: one, at });
    at += one?.length ?? 1;
  }
  return list;
}

export const commonOf = (word: string) => `${word.slice(0, -1)}Q`;

// O texto com o nome trocado no alcance de cada declaração dele. Se não se acha nenhuma e um compilador antigo diz
// que há uma, é trocado em todo lugar.
export function uncovered(text: string, word: string, isDeclared: boolean): string {
  const tokens = tokensOf(text);
  const opener: number[] = []; // o parêntese, colchete ou chave em que cada um está, ou -1
  const closing = new Map<number, number>();
  const open: number[] = [];
  tokens.forEach((token, i) => {
    if (")]}".includes(token.text)) closing.set(open.pop() ?? -1, i);
    opener.push(open.at(-1) ?? -1);
    if (["(", "[", "{", "${"].includes(token.text)) open.push(i);
  });
  const said = (i: number) => tokens[i]?.text ?? "";
  const end = (i: number) => closing.get(i) ?? tokens.length - 1;
  // Até onde vai o que vem depois do parêntese que abre aqui: um corpo entre chaves, ou uma expressão ou instrução.
  const bodyEnd = (from: number) => {
    let start = end(from) + 1;
    if (said(start) === ":") { // o tipo do retorno, que pode ter vírgulas
      const isNamed = said(from - 2) === "function" || said(from - 1) === ">";
      while (start < tokens.length && said(start) !== "{" && (isNamed || said(start) !== "=>")) start = "([".includes(said(start)) ? end(start) + 1 : start + 1;
    }
    for (let i = start; i < tokens.length; i++) {
      if (said(i) === "{" && !(said(i - 1) === ":" || said(i - 1) === "|")) return end(i);
      if (["(", "[", "${"].includes(said(i))) i = end(i);
      else if (";,)]}".includes(said(i))) return i;
    }
    return tokens.length - 1;
  };
  // O fim da declaração que começa aqui: o valor dela ainda não vê o nome.
  const declarationEnd = (from: number) => {
    for (let i = from; i < tokens.length; i++) {
      if (["(", "[", "{", "${"].includes(said(i))) i = end(i);
      else if (";)]}".includes(said(i))) return i;
    }
    return tokens.length - 1;
  };
  const isName = (i: number) => {
    const [before, after] = [said(i - 1), said(i + 1)];
    if (before === "." || before === "?.") return false;
    if (!PLACED.includes(word)) return true;
    // Uma dessas palavras antes de outro nome vale o que a linguagem lhe dá, menos em `const own of` e `own as`.
    return !(/^[A-Za-z_]/.test(after) && !["of", "as", "in"].includes(after)) && !(word === "raw" && after === "{");
  };
  const ranges: [number, number][] = [];
  tokens.forEach((token, i) => {
    if (token.text !== word || !isName(i)) return;
    let [before, after, at] = [said(i - 1), said(i + 1), opener[i]!];
    if (before === "function") return void ranges.push([0, tokens.length]);
    // const [i, print], const { print } e const { a: print }
    let first = i;
    while (at >= 0 && "[{".includes(said(at)) && !["const", "let"].includes(said(first - 1)) && ["const", "let"].includes(said(at - 1))) [first, at] = [at, opener[at]!];
    const isLocal = ["const", "let"].includes(said(first - 1)) && !(first !== i && said(first) === "{" && after === ":");
    if (isLocal && at >= 0 && said(at) === "(") return void ranges.push([i, i], [declarationEnd(i), bodyEnd(at)]); // for (const print of all)
    if (isLocal) return void ranges.push([i, i], at < 0 ? [0, tokens.length] : [declarationEnd(first === i ? i : end(first)), end(at)]);
    if (at < 0 || said(at) !== "(") {
      if (after === "=>") ranges.push([i, bodyEnd(i)]);
      return;
    }
    const isParameter = after === ":" && ["(", ",", "ref"].includes(before) || said(at - 1) === "catch" || said(end(at) + 1) === "=>" && ["(", ","].includes(before) && [")", ","].includes(after);
    if (isParameter) ranges.push([i, bodyEnd(at)]);
  });
  if (ranges.length === 0 && !isDeclared) return text;
  let result = text;
  for (let i = tokens.length - 1; i >= 0; i--) {
    if (said(i) !== word || !isName(i) || (ranges.length > 0 && !ranges.some(([from, to]) => i >= from && i <= to))) continue;
    const inside = opener[i]!;
    const isKey = inside >= 0 && said(inside) === "{" && ["{", ",", ";", "readonly"].includes(said(i - 1));
    if (isKey && [":", "?"].includes(said(i + 1))) continue; // o nome de um campo
    const isShort = isKey && [",", "}"].includes(said(i + 1));
    const { at } = tokens[i]!;
    result = result.slice(0, at) + (isShort ? `${word}: ` : "") + commonOf(word) + result.slice(at + word.length);
  }
  return result;
}

// As dessas palavras e as funções predefinidas que o texto parece declarar, e não só usar.
export function declaredWords(text: string): string[] {
  const tokens = tokensOf(text);
  return [...PLACED, ...FUNCTIONS].filter((word) => tokens.some((token, i) => {
    if (token.text !== word) return false;
    const [before, after] = [tokens[i - 1]?.text ?? "", tokens[i + 1]?.text ?? ""];
    if (/^[A-Za-z_]/.test(after) && !["of", "in"].includes(after)) return false;
    return ["const", "let", "function"].includes(before) || (["(", ",", "ref", "[", "{"].includes(before) && ["=>", ":", ")", ",", "]", "}"].includes(after)) || after === "=>";
  }));
}

// O texto com um nome que ele declara trocado por um destes. below dá um número sorteado menor que o que recebe.
export function covering(text: string, words: string[], below: (n: number) => number): string {
  const names = [...text.matchAll(/\b(?:function|const|let) (\w+)|[(,] ?(?:ref )?(\w+): /g)].map((one) => one[1] ?? one[2]!).filter((one) => one !== "main");
  if (names.length === 0) return text;
  const name = names[below(names.length)]!;
  const word = words[below(words.length)]!;
  return text.replace(new RegExp(`(?<![\\w.])${name}\\b`, "g"), word);
}
