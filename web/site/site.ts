// Every page of the site, except for the code of the compiler in the browser. The documents come from the
// repository and from the published `types`, so that the site never says something else.
import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { type Heading, type Rendered, escape, highlight, inline, render } from "./markdown.ts";
import type { Part } from "../docs.ts";
import { releases, stages } from "./history.ts";

const here = import.meta.dirname;
const root = join(here, "..", "..");
const SITE = "https://gabuito.github.io/types/";
const SOURCE = "https://github.com/Gabuito/types";
/** Turns WebMCP on in Chrome for this site, while it is an origin trial. It is public, and ends on 25 May 2027. */
const WEBMCP = "AhKkh/MA9rlVg4y26VQpLnVokoj5TEmkvPiHAmdwf295aWkIJpGDNvt/ADEGtNF5vUu+Gamu3gk4cfic0YkG2QUAAABReyJvcmlnaW4iOiJodHRwczovL2dhYnVpdG8uZ2l0aHViLmlvOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE4MTEyMDMyMDB9";

/** The examples of the playground, in order: the name of the file and the title. */
const EXAMPLES = {
  errors: "Errors that nobody forgets",
  numbers: "Numbers that do not overflow in silence",
  words: "Counting words, with Map",
  shapes: "Unions, and a switch with every case",
  json: "JSON with a type",
  tests: "Tests",
  memory: "Memory with an owner",
};

interface Document {
  /** The address, after docs/. */
  path: string;
  title: string;
  about: string;
  /** The file in the repository. Without it, the text came from the command that `from` says. */
  file?: string;
  from?: string;
  text: string;
  note?: string;
  /** The sections that stay only in the repository. */
  left?: Set<string>;
}
interface Page {
  path: string; // "" or "docs/manual/"
  title: string;
  about: string;
  body: string;
  /** In the list of sections, or null if it has none. */
  top: string | null;
  ids?: Set<string>;
  scripts?: string[];
}

/** What `types` answers with these arguments and files. */
export type Types = (args: string[], files?: Record<string, string>) => { exit: number | null; text: string };

const read = (path: string) => readFileSync(join(root, path), "utf8").replaceAll("\r\n", "\n");

function documents(version: string, types: Types): { group: string; items: Document[] }[] {
  const ask = (...args: string[]) => {
    const { exit, text } = types(["guide", ...args]);
    if (exit !== 0) throw new Error(`types guide ${args.join(" ")}: ${text}`);
    return text;
  };
  const manual = ask();
  const modules = readdirSync(join(root, "compiler", "std")).filter((name) => name.endsWith(".ty"))
    .map((name) => `std/${name.slice(0, -3)}`).filter((name) => types(["guide", name]).exit === 0);
  const library = modules.map((name): Document => {
    const [title, about, ...rest] = ask(name).trim().split("\n\n");
    return {
      path: name, title: title!.slice(2), about: about!.replaceAll("\n", " "), from: `types guide ${name}`,
      text: `${title}\n\n${about}\n\n\`\`\`ts\n${rest.join("\n\n")}\n\`\`\`\n`,
    };
  });
  const rules = (n: number, title: string, about: string, note?: string): Document => {
    // What only matters to who builds the compiler stays in the repository: the criteria of the stage.
    const whole = read(`docs/types-${n}.md`);
    const text = whole.replace(/^## \d+\. Ready when\n[^]*?(?=^## |(?![^]))/m, "").replace(/^- A summary in Portuguese is in .*\n/m, "");
    const ids = render(text, String).ids;
    const left = new Set([...render(whole, String).ids].filter((id) => !ids.has(id)));
    return { path: `types-${n}`, title: `Types-${n}: ${title}`, about, file: `docs/types-${n}.md`, text, left, ...(note && { note }) };
  };
  const agents = readFileSync(join(here, "agents.md"), "utf8");
  return [
    { group: "Learn", items: [
      { path: "getting-started", title: "Getting started", about: "From the first program to a project with tests and an HTTP server.", file: "docs/getting-started.md", text: read("docs/getting-started.md") },
      { path: "manual", title: "Manual", about: "The whole language in one short text. It is what an agent reads before it writes Types.", from: "types guide", text: manual },
      { path: "mcp-server", title: "Example: an MCP server", about: "A whole project, which lets an agent read the notes of one folder.", file: "examples/mcp-notes/README.md", text: read("examples/mcp-notes/README.md") },
      { path: "agents", title: "For AI agents", about: "How an agent reads this site and compiles a project with nothing but its address.", file: "web/site/agents.md", text: agents },
    ] },
    { group: "Library", items: library },
    { group: "Exact rules", items: [
      rules(0, "the core", "Numbers, functions, control flow, errors and memory with an owner."),
      rules(1, "text and data", "Text, arrays that grow, objects, null and the collector."),
      rules(2, "data and abstraction", "Unions, functions as values, generics, Map, Set and errors with fields."),
      rules(3, "projects and tools", "Modules, tests, JSON, files, processes, network and the HTTP server."),
      rules(4, "values and performance", "struct, copy, readonly objects, the optimizer and functions replaced in a running program.",
        `Not all of this text is in version ${version}. The list "What is in the compiler", below, says which parts are ready.`),
      rules(5, "threads, waiting and network", "The rules for threads, async and a server with many threads.",
        `**This is a plan.** Version ${version} has no threads and no \`async\`. The list "What is in the compiler", below, is about the next version.`),
    ] },
    { group: "Inside", items: [
      { path: "compiler", title: "The compiler", about: "How it is built from a seed in Assembly, its parts, its optimizer and its tests.", file: "compiler/README.md", text: read("compiler/README.md") },
    ] },
  ];
}

const home = (page: string) => "../".repeat(page.split("/").length - 1);

function layout(page: Page, version: string): string {
  const up = page.path === "404.html" ? "/types/" : home(page.path);
  const sections = [["docs/", "Docs"], ["playground/", "Playground"], ["paper/", "Paper"], ["roadmap/", "Roadmap"], ["timeline/", "Timeline"]];
  const links = sections.map(([path, name]) => `<a href="${up}${path}"${page.top === path ? ' aria-current="page"' : ""}>${name}</a>`).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="origin-trial" content="${WEBMCP}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; connect-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<title>${escape(page.path === "" ? "Types: a language that compiles to native programs" : `Types: ${page.title.replace(/^Types: /, "")}`)}</title>
<meta name="description" content="${escape(page.about)}">
<meta property="og:title" content="${escape(page.title)}">
<meta property="og:description" content="${escape(page.about)}">
<meta property="og:image" content="${SITE}assets/share.png">
<meta property="og:image:alt" content="The logo of Types: a silicon wafer on a blue square with the letters TY">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}assets/icon.svg">
<link rel="stylesheet" href="${up}assets/style.css">
<link rel="alternate" type="text/plain" title="For agents" href="${up}llms.txt">
<script type="module" src="${up}assets/page.js"></script>
${(page.scripts ?? []).map((name) => `<script type="module" src="${up}assets/${name}.js"></script>\n`).join("")}</head>
<body>
<a class="band" href="${up}compile/"><b>Compile in your browser</b> <span>Open a project folder, test it and download the program. Nothing to install.</span></a>
<header class="wide top">
<a class="name" href="${up === "" ? "./" : up}"><img src="${up}assets/icon.svg" width="32" height="32" alt="">Types<small>${version}</small></a>
${links}
<a href="${SOURCE}">GitHub</a>
</header>
<main>
${page.body}
</main>
<footer class="foot"><div class="wide">
<p>Types ${version} is an early version: until 1.0, a new one can break compatibility.</p>
<p><a href="${SOURCE}/releases/latest">Download</a> · <a href="${SOURCE}/issues">Issues</a> · <a href="${SOURCE}/security">Security</a> · <a href="${SOURCE}/blob/main/LICENSE">Apache 2.0 with the LLVM exception</a> · <a href="${up}llms.txt">llms.txt</a></p>
</div></footer>
<div id="agent" role="status" hidden><p id="agent-text"></p><a class="button" id="agent-file" hidden></a><button class="button plain" id="agent-close">Close</button></div>
</body>
</html>
`;
}

const list = (headings: Heading[]) =>
  headings.filter(({ level }) => level === 2 || level === 3).map(({ level, id, title }) => `<a class="l${level}" href="#${escape(id)}">${escape(title)}</a>`).join("\n");

/** A program in which the words that the page is about are marked. */
const marked = (code: string, words: string[]) =>
  words.reduce((html, word) => html.replace(highlight(word, "ts"), (found) => `<mark>${found}</mark>`), highlight(code, "ts"));

export function makeSite(out: string, version: string, types: Types): void {
  const groups = documents(version, types);
  const all = groups.flatMap(({ items }) => items);
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), text);
  };
  const pages: Page[] = [];
  const search: Part[] = [];
  const links: { page: string; target: string }[] = [];

  /** Where a link of a document goes: a page of the site, if the site has it, or the repository. */
  const resolve = (target: string, file: string): string => {
    if (target.startsWith(SITE) && !/\.\w+(#|$)/.test(target)) return target;
    const local = target.replace(/^https:\/\/github\.com\/Gabuito\/types\/blob\/(?:main|v[\d.]+(?=\/compiler\/guide\.md))\//, "/");
    if (/^[a-z]+:/.test(local)) return target;
    if (local.startsWith("#")) {
      const left = all.find((item) => item.file === file)?.left?.has(local.slice(1));
      return left ? `${SOURCE}/blob/main/${file}${local}` : local;
    }
    const [name, anchor] = local.split("#") as [string, string?];
    const path = name.startsWith("/") ? name.slice(1) : posix.normalize(posix.join(posix.dirname(file), name));
    const item = all.find((item) => item.file === path);
    const found = path === "compiler/guide.md" ? "manual" : item?.left?.has(anchor!) ? undefined : item?.path;
    const hash = anchor === undefined ? "" : `#${anchor}`;
    if (found) return `${SITE}docs/${found}/${hash}`;
    if (path === "docs/plano.md") return `${SITE}roadmap/`;
    if (path.startsWith("..")) return `${SOURCE}/${path.replace(/^(\.\.\/)+(tree\/)?/, "tree/")}${hash}`;
    return `${SOURCE}/${/\.\w+$|LICENSE$/.test(path) ? "blob" : "tree"}/main/${path}${hash}`;
  };
  const linker = (page: string, file: string) => (target: string) => {
    const full = resolve(target, file);
    if (full.startsWith("#")) links.push({ page, target: `${page}${full}` });
    if (!full.startsWith(SITE)) return full;
    links.push({ page, target: full.slice(SITE.length) });
    return home(page) + full.slice(SITE.length);
  };
  const index = (url: string, page: string, source: string, { headings }: Rendered) => {
    // In parts, one for each heading, so that a search leads to the right place.
    let at = -1;
    let fenced = false;
    const parts: Part[] = [{ url, page, title: page, level: 1, text: "" }];
    for (const line of source.split("\n")) {
      if (line.startsWith("```")) fenced = !fenced;
      if (!fenced && /^#{1,6} /.test(line)) {
        const heading = headings[++at]!;
        if (heading.level > 1) parts.push({ url: `${url}#${heading.id}`, page, title: heading.title, level: heading.level, text: "" });
        continue;
      }
      parts.at(-1)!.text += `${line}\n`;
    }
    search.push(...parts.map((part) => ({ ...part, text: part.text.trim() })));
  };
  /** The text for who reads without a browser, in which every link is whole. */
  const plainText = (source: string, file: string) =>
    source.replace(/(\]\()([^()\s]+)(\))/g, (_, a: string, target: string, b: string) => {
      const full = resolve(target, file);
      return a + full.replace(/^(https:\/\/gabuito\.github\.io\/types\/(?:docs\/(?!#|$)[^#]+|paper|roadmap|timeline))\/(#|$)/, "$1.md$2") + b;
    });

  const nav = (current: string, up: string) => {
    const body = groups.map(({ group, items }) =>
      `<h2>${group}</h2>\n${items.map((item) => `<a href="${up}docs/${item.path}/"${item.path === current ? ' aria-current="page"' : ""}>${escape(item.title)}</a>`).join("\n")}`).join("\n");
    return `<nav aria-label="Documentation">
<div class="search"><input type="search" id="search" placeholder="Search the docs" aria-label="Search the docs" autocomplete="off"><div class="found" id="found" hidden></div></div>
<div class="groups">${body}</div>
<details class="pages"><summary>All pages</summary>${body}</details>
</nav>`;
  };
  const article = (up: string, current: string, main: string, headings: Heading[]) =>
    `<div class="wide doc">\n${nav(current, up)}\n<article>\n${main}\n</article>\n<aside aria-label="On this page">${headings.length > 2 ? `<h2>On this page</h2>\n${list(headings)}` : ""}</aside>\n</div>`;

  for (const item of all) {
    const path = `docs/${item.path}/`;
    const rendered = render(item.text, linker(path, item.file ?? "compiler/guide.md"));
    const source = item.file
      ? `This page is made from <a href="${SOURCE}/blob/main/${item.file}">${item.file}</a>.`
      : `This is what <code>${item.from}</code> prints, in version ${version}.`;
    const note = item.note ? `<div class="note"><p>${inline(item.note, String)}</p></div>` : "";
    const body = rendered.html.replace("</h1>", `</h1>\n${note}`);
    pages.push({
      path, title: item.title, about: item.about, top: "docs/", ids: rendered.ids,
      body: article(home(path), item.path, `${body}\n<p class="source">${source} <a href="${home(path)}docs/${item.path}.md">As plain text</a>.</p>`, rendered.headings),
    });
    index(path, item.title, item.text, rendered);
    write(`docs/${item.path}.md`, plainText(item.text, item.file ?? "compiler/guide.md"));
  }
  const cards = groups.map(({ group, items }) =>
    `<h2>${group}</h2>\n<ul>${items.map((item) => `<li><a href="${item.path}/">${escape(item.title)}</a>. ${inline(item.about, String)}</li>`).join("\n")}</ul>`).join("\n");
  pages.push({
    path: "docs/", title: "Documentation", about: "Everything that is written about the Types language.", top: "docs/",
    body: article("../", "", `<h1>Documentation</h1>\n<p>Start with <a href="getting-started/">Getting started</a>. The <a href="manual/">manual</a> has the whole language in one short text.</p>\n${cards}`, []),
  });

  // ---------------------------------------------------------------- the pages that are not documents

  const age = read("web/site/examples/errors.ty");
  const cuts: [string, string, string][] = [
    ["Without the <code>try</code>", 'try parseAge("300")', 'parseAge("300")'],
    ["Without the <code>case</code>", /      case "BadAge":[^]*?return 1;\n/.exec(age)![0], ""],
    ["Without the <code>uses</code>", " uses io.out", ""],
  ];
  const refusals = cuts.map(([title, from, to]) => {
    const { exit, text } = types(["check", "age.ty"], { "age.ty": age.replace(from, to) });
    if (exit === 0 || !age.includes(from)) throw new Error(`${title}: it was not refused`);
    return `<div><h3>${title}</h3><p>${escape(text.trim().split("\n")[0]!)}</p></div>`;
  }).join("\n");
  const fill = (html: string, up: string) => html.replaceAll("ROOT", up).replaceAll("VERSION", version);
  pages.push({
    path: "", title: "Types", top: null,
    about: "A language with the syntax of TypeScript that compiles to a native program. Errors and effects are in the signature of each function, and the compiler checks them.",
    body: fill(read("web/site/home.html"), "").replace("AGE", () => `<pre tabindex="0"><code>${marked(age.trim(), ['try parseAge("300")', 'case "BadAge"', "uses io.out"])}</code></pre>`)
      .replace("REFUSALS", () => refusals),
  });

  const written = (path: string, title: string, about: string, file: string, source: string, extra = (html: string) => html) => {
    const rendered = render(source, linker(path, file));
    const body = `<article>\n${extra(rendered.html)}\n</article>`;
    pages.push({ path, title, about, top: path, ids: rendered.ids, body: `<div class="wide doc ${path.slice(0, -1)}"><nav aria-label="On this page"><div class="groups"><h2>On this page</h2>\n${list(rendered.headings.filter(({ level }) => level === 2))}</div></nav>${body}</div>` });
    index(path, title, source, rendered);
    write(`${path.slice(0, -1)}.md`, plainText(source, file));
  };
  written("paper/", "Paper", "The problem that Types tries to solve, the choices, the measurements and what is still missing.", "web/site/paper.md", read("web/site/paper.md").replaceAll("VERSION", version));
  written("roadmap/", "Roadmap", "What each stage of Types brings, and which ones are ready.", "web/site/roadmap.md", stages(read("docs/plano.md"), version));
  written("timeline/", "Timeline", "Each published version of Types, with its date.", "web/site/timeline.md", releases(version));

  const files = (folder: string, end: RegExp) =>
    Object.fromEntries(readdirSync(join(root, folder), { recursive: true, encoding: "utf8" }).sort().filter((name) => end.test(name))
      .map((name) => [name.replaceAll("\\", "/"), read(join(folder, name))]));
  const programs = files("web/site/examples", /./);
  write("assets/example.json", JSON.stringify(files("examples/mcp-notes", /^types\.json$|\.ty$/)));
  write("assets/examples.json", JSON.stringify(Object.fromEntries(Object.keys(EXAMPLES).map((name) =>
    [name, { source: programs[`${name}.ty`], input: programs[`${name}.txt`] ?? "" }]))));
  const choices = Object.entries(EXAMPLES).map(([name, title]) => `<option value="${name}">${title}</option>`).join("");

  for (const [path, title, about] of [
    ["compile/", "Compile in your browser", "Open the folder of a project, check it, test it and download the program, without sending the files to anyone."],
    ["playground/", "Playground", "Write a program in Types and run it in this page."],
  ] as const) {
    const name = path.slice(0, -1);
    pages.push({ path, title, about, top: path, body: fill(read(`web/site/${name}.html`), "../").replace("EXAMPLES", choices).replace("SOURCE", () => escape(age)), scripts: [name] });
  }
  pages.push({ path: "404.html", title: "This page does not exist", about: "", top: null, body: `<div class="wide"><section><h1>This page does not exist</h1><p>Go to the <a href="/types/">start</a> or to the <a href="/types/docs/">documentation</a>.</p></section></div>` });

  // ---------------------------------------------------------------- check and write

  const broken: string[] = [];
  for (const { page, target } of links) {
    const [path, anchor] = target.split("#") as [string, string?];
    const found = pages.find((other) => other.path === path);
    if (!found) broken.push(`${page}: there is no page ${path}`);
    else if (anchor !== undefined && !found.ids?.has(decodeURIComponent(anchor))) broken.push(`${page}: there is no section ${target}`);
  }
  if (broken.length > 0) throw new Error(`links that lead nowhere:\n${broken.join("\n")}`);
  for (const page of pages) write(page.path.endsWith(".html") ? page.path : `${page.path}index.html`, layout(page, version));
  write("assets/search.json", JSON.stringify(search));
  const line = (path: string, title: string, about: string) => `- [${title}](${SITE}${path}): ${about}`;
  const about = readFileSync(join(here, "llms.md"), "utf8").replaceAll("VERSION", version);
  write("llms.txt", `${about}\n${groups.map(({ group, items }) => `## ${group}\n\n${items.map((item) => line(`docs/${item.path}.md`, item.title, item.about)).join("\n")}\n`).join("\n")}
## Optional

${line("paper.md", "Paper", "the problem, the choices, the measurements and the limits")}
${line("roadmap.md", "Roadmap", "the stages, and which ones are ready")}
${line("timeline.md", "Timeline", "the published versions")}
`);
  const whole = all.filter(({ from }) => from).map((item) => plainText(item.text, "compiler/guide.md"));
  write("llms-full.txt", `${about}\n${whole.join("\n")}`);
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(({ path }) => path !== "404.html").map(({ path }) => `<url><loc>${SITE}${path}</loc></url>`).join("\n")}\n</urlset>\n`);
  cpSync(join(here, "fonts"), join(out, "assets", "fonts"), { recursive: true });
  for (const name of ["style.css", "icon.svg", "logo.svg", "share.png"]) copyFileSync(join(here, name), join(out, "assets", name));
}
