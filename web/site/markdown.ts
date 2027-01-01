// The part of Markdown that the documents of this repository use, as HTML. What it does not know stays as text.

export const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export interface Heading {
  level: number;
  id: string;
  title: string;
}
export interface Rendered {
  html: string;
  headings: Heading[];
  /** Everything that a link can point to. */
  ids: Set<string>;
}

/** The address of a heading, as GitHub makes it. */
const slug = (title: string) =>
  title.toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, "").trim().replaceAll(" ", "-");
const plain = (text: string) => text.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").replace(/\\(.)/g, "$1");

const WORDS =
  /\b(?:import|from|export|function|const|let|return|if|else|for|of|while|switch|case|default|break|continue|try|catch|throw|new|class|extends|interface|type|readonly|private|is|null|true|false|async|await|own|ref|struct|throws|uses|raw|copy|test)\b/;
const TYPES = /\b(?:string|boolean|void|never|unknown|any|usize|[iu](?:8|16|32|64)|f(?:32|64)|[A-Z]\w*)\b/;
const TOKEN = new RegExp(
  [/(\/\/[^\n]*|\/\*[^]*?\*\/)/, /("(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\\n])*')/, new RegExp(`(${WORDS.source})`), new RegExp(`(${TYPES.source})`), /(\b\d[\w.]*)/]
    .map((part) => part.source).join("|"),
  "g",
);
export function highlight(code: string, language: string): string {
  if (language === "console") {
    return code.split("\n").map((line) => (line.startsWith("$ ") ? `<b>${escape(line)}</b>` : escape(line))).join("\n");
  }
  if (!["ts", "json"].includes(language)) return escape(code);
  let html = "";
  let at = 0;
  for (const match of code.matchAll(TOKEN)) {
    const kind = ["c", "s", "k", "t", "n"][match.slice(1).findIndex((part) => part !== undefined)];
    html += `${escape(code.slice(at, match.index))}<i class="${kind}">${escape(match[0])}</i>`;
    at = match.index + match[0].length;
  }
  return html + escape(code.slice(at));
}

export function inline(text: string, link: (target: string) => string): string {
  const kept: string[] = [];
  const keep = (html: string) => `\0${kept.push(html) - 1}\0`;
  const html = escape(
    text
      .replace(/(`+)(.+?)\1(?!`)/g, (_, _ticks, code: string) => keep(`<code>${escape(code.replace(/^ (.*) $/, "$1"))}</code>`))
      .replace(/\\([\\`*_{}[\]()#+.!|<>-])/g, (_, c: string) => keep(escape(c)))
      .replace(/<a id="([^"]+)"><\/a>/g, (_, id: string) => keep(`<a id="${escape(id)}"></a>`))
      .replace(/<(https?:[^>\s]+)>/g, (_, url: string) => keep(`<a href="${escape(url)}">${escape(url)}</a>`)),
  )
    .replace(/!?\[((?:[^[\]]|\[[^\]]*\])*)\]\(([^()\s]*(?:\([^()]*\)[^()\s]*)*)\)/g, (_, label: string, target: string) => `${keep(`<a href="${escape(link(target))}">`)}${label}</a>`)
    .replace(/(^|[\s(])(https?:\/\/[^\s)<]+[^\s)<.,;:])/g, (_, before: string, url: string) => `${before}<a href="${url}">${url}</a>`)
    .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "<strong>$1</strong>")
    .replace(/(?<![\w*])\*(?=\S)([^*]+?)(?<=\S)\*(?![\w*])/g, "<em>$1</em>");
  let result = html;
  while (/\0\d+\0/.test(result)) result = result.replace(/\0(\d+)\0/g, (_, i: string) => kept[Number(i)]!);
  return result;
}

const ITEM = /^(\s*)([-*]|\d+\.) +(.*)$/;
const cells = (row: string) => {
  // A bar inside of code is written \|, also in the code.
  const parts = row.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "").split(/(?<!\\)\|/);
  return parts.map((cell) => cell.trim().replaceAll("\\|", "|"));
};

export function render(source: string, link: (target: string) => string): Rendered {
  const headings: Heading[] = [];
  const used = new Map<string, number>();
  const text = (part: string) => inline(part, link);

  function blocks(lines: string[]): string {
    const out: string[] = [];
    let paragraph: string[] = [];
    const end = () => {
      if (paragraph.length > 0) out.push(`<p>${text(paragraph.join("\n")).replace(/\\\n/g, "<br>")}</p>`);
      paragraph = [];
    };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]!;
      const fence = /^(\s*)```(\w*)/.exec(line);
      const heading = /^(#{1,6}) +(.*?)\s*$/.exec(line);
      const item = ITEM.exec(line);
      if (fence) {
        end();
        const code: string[] = [];
        while (++i < lines.length && !/^\s*```\s*$/.test(lines[i]!)) code.push(lines[i]!.slice(Math.min(fence[1]!.length, lines[i]!.search(/\S|$/))));
        out.push(`<pre tabindex="0"><code>${highlight(code.join("\n"), fence[2]!)}</code></pre>`);
      } else if (heading) {
        end();
        const title = plain(heading[2]!);
        const base = slug(title);
        const count = used.get(base) ?? 0;
        used.set(base, count + 1);
        const id = count === 0 ? base : `${base}-${count}`;
        const level = heading[1]!.length;
        headings.push({ level, id, title });
        out.push(`<h${level} id="${escape(id)}"><a href="#${escape(id)}">${text(heading[2]!)}</a></h${level}>`);
      } else if (line.trim() === "") end();
      else if (/^<a id="[^"]+"><\/a>\s*$/.test(line)) {
        end();
        out.push(text(line.trim()));
      } else if (/^\s*\|/.test(line) && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1] ?? "")) {
        end();
        const ends = cells(lines[i + 1]!).map((cell) => (cell.endsWith(":") ? ' class="end"' : ""));
        const row = (source: string, tag: string) => `<tr>${cells(source).map((cell, k) => `<${tag}${ends[k] ?? ""}>${text(cell)}</${tag}>`).join("")}</tr>`;
        const head = row(line, "th");
        const body: string[] = [];
        for (i += 2; i < lines.length && /^\s*\|/.test(lines[i]!); i++) body.push(row(lines[i]!, "td"));
        i--;
        out.push(`<div class="scroll" tabindex="0"><table><thead>${/<th[^>]*>[^<]/.test(head) || head.includes("<code>") ? head : ""}</thead><tbody>${body.join("")}</tbody></table></div>`);
      } else if (item) {
        end();
        const ordered = /\d/.test(item[2]!);
        const first = ordered ? Number.parseInt(item[2]!, 10) : 1;
        const indent = item[1]!.length;
        const items: string[][] = [];
        for (; i < lines.length; i++) {
          const next = ITEM.exec(lines[i]!);
          const space = lines[i]!.search(/\S/);
          if (next && next[1]!.length === indent && /\d/.test(next[2]!) === ordered) items.push([next[3]!]);
          else if (space > indent) items.at(-1)!.push(lines[i]!.slice(Math.min(space, indent + 2 + (ordered ? 1 : 0))));
          else if (space < 0 && (lines[i + 1] ?? "").search(/\S/) >= indent && (ITEM.exec(lines[i + 1]!)?.[1]!.length === indent || lines[i + 1]!.search(/\S/) > indent)) items.at(-1)!.push("");
          else break;
        }
        i--;
        const inner = items.map((part) => blocks(part).replace(/^<p>([^]*?)<\/p>/, "$1"));
        out.push(ordered ? `<ol${first === 1 ? "" : ` start="${first}"`}>${inner.map((part) => `<li>${part}</li>`).join("")}</ol>` : `<ul>${inner.map((part) => `<li>${part}</li>`).join("")}</ul>`);
      } else if (line.startsWith(">")) {
        end();
        const quote: string[] = [];
        for (; i < lines.length && lines[i]!.startsWith(">"); i++) quote.push(lines[i]!.replace(/^> ?/, ""));
        i--;
        out.push(`<blockquote>${blocks(quote)}</blockquote>`);
      } else paragraph.push(line.trim());
    }
    end();
    return out.join("\n");
  }
  const html = blocks(source.replaceAll("\r\n", "\n").split("\n"));
  return { html, headings, ids: new Set([...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]!)) };
}
