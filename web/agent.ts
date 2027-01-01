// The tools that every page offers to an agent: by WebMCP, where the browser has it, and as window.types for
// the ones that run a script. WebMCP is still a proposal, and its names change: all that depends on it is in
// this file, and without it the pages work the same. https://developer.chrome.com/docs/ai/webmcp
import { ask, byId, offer, open } from "./compiler.ts";
import { read, search, site } from "./docs.ts";
import type { Answer, Program, Request } from "./worker.ts";

interface Input {
  source?: string;
  files?: Record<string, string>;
  input?: string;
  target?: string;
  query?: string;
  page?: string;
}
interface Result {
  ok: boolean;
  text: string;
  download?: string;
}
interface Tool {
  name: string;
  description: string;
  inputSchema: object;
  execute(input: Input, signal?: AbortSignal): Promise<Result>;
}

const program = {
  source: { type: "string", description: "A program of a single file" },
  files: {
    type: "object",
    additionalProperties: { type: "string" },
    description: "A project: the content of each file by its path, with the types.json. Without source and files, the folder or the program that is open on the page",
  },
};
const refused = (text: string): Result => ({ ok: false, text: `${text}\n` });

function programOf({ source, files }: Input): Program | null {
  if (source !== undefined) return source;
  if (files) return new Map(Object.entries(files).map(([path, text]) => [path.replace(/^\.?\//, ""), new TextEncoder().encode(text)]));
  return open.program?.() ?? null;
}

/** Tells the person what an agent is doing, at the bottom of the page, and leaves what it built there. */
async function told(what: string, request: Request, signal?: AbortSignal): Promise<Answer> {
  const text = byId("agent-text");
  byId("agent").hidden = false;
  byId("agent-file").hidden = true;
  text.textContent = `Your agent: ${what}…`;
  const answer = await ask(request, signal);
  text.textContent = `Your agent: ${what}. ${answer.ok ? "Done." : "Not done."}`;
  return answer;
}

const compile = (name: string, description: string, doing: string, more: object, request: (program: Program, input: Input) => Request): Tool => ({
  name,
  description,
  inputSchema: { type: "object", properties: { ...program, ...more } },
  execute: async (input, signal) => {
    const chosen = programOf(input);
    if (chosen === null) return refused("There is no program: give source or files");
    const wanted = request(chosen, input);
    const answer = await told(doing, wanted, signal);
    if (wanted.action !== "build" || !answer.program) return { ok: answer.ok, text: answer.text };
    const link = byId<HTMLAnchorElement>("agent-file");
    offer(link, answer, wanted.target, input.source === undefined && !input.files ? open.name : "program");
    return { ok: true, text: answer.text, download: link.href };
  },
});

const tools: Tool[] = [
  {
    name: "types_docs_search",
    description: "Looks for words in the documentation of the Types language, and gives the address of each part that has all of them",
    inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
    execute: async ({ query = "" }) => {
      const found = (await search(query)).slice(0, 10);
      if (found.length === 0) return refused("No part of the documentation has all these words");
      return { ok: true, text: found.map(({ part, around }) => `${part.url}  ${part.page === part.title ? part.page : `${part.page}: ${part.title}`}\n  ${around}\n`).join("") };
    },
  },
  {
    name: "types_docs_read",
    description: "Gives a page of the documentation, or one section of it. Read docs/manual/ before you write Types: the syntax is that of TypeScript, the rules are not",
    inputSchema: {
      type: "object",
      properties: { page: { type: "string", description: "As in docs/manual/, docs/manual/#errors or docs/std/json/" } },
      required: ["page"],
    },
    execute: async ({ page = "" }) => {
      const text = await read(page);
      return text === null ? refused(`There is no such page. The list is in ${site}llms.txt`) : { ok: true, text };
    },
  },
  compile("types_check", "Checks a Types program and lists its errors, with line and column", "checking", {},
    (program) => ({ action: "check", program })),
  compile("types_test", "Runs the tests of a Types program, which are its `test` blocks, and lists the ones that failed", "testing", {},
    (program) => ({ action: "test", program })),
  {
    name: "types_format",
    description: "Gives a Types file back in the only style of the language",
    inputSchema: { type: "object", properties: { source: program.source }, required: ["source"] },
    execute: async ({ source = "" }, signal) => {
      const answer = await told("formatting", { action: "format", source }, signal);
      return { ok: answer.ok, text: answer.source ?? answer.text };
    },
  },
  compile(
    "types_run",
    "Compiles a Types program and runs it inside of the page, for up to 10 seconds, with no network and no threads. It is emulated: never use it to measure speed",
    "running",
    { input: { type: "string", description: "What the program reads from its input" } },
    (program, { input }) => ({ action: "run", program, ...(input !== undefined && { input }) }),
  ),
  compile("types_build", "Compiles a Types program to an executable, and leaves a link on the page for the person to download it", "building",
    { target: { type: "string", enum: ["linux-x64", "windows-x64"], description: "linux-x64 if it is left out" } },
    (program, { target }) => ({ action: "build", program, target: target === "windows-x64" ? "windows-x64" : "linux-x64" })),
];

export function offerTools(): void {
  const call = async (name: string, input: Input = {}): Promise<Result> =>
    tools.find((tool) => tool.name === name)?.execute(input) ?? refused(`There is no tool ${name}`);
  Object.assign(window, { types: { tools: tools.map(({ execute: _, ...tool }) => tool), call } });

  interface ModelContext {
    registerTool(tool: object): unknown;
  }
  const context = (document as Document & { modelContext?: ModelContext }).modelContext;
  for (const { execute, ...tool } of context ? tools : []) {
    context!.registerTool({
      ...tool,
      annotations: { readOnlyHint: tool.name !== "types_build" },
      execute: async (input: Input, options?: { signal?: AbortSignal }) => {
        const { ok, text, download } = await execute(input, options?.signal);
        return { content: [{ type: "text", text: download ? `${text}${download}\n` : text }], isError: !ok };
      },
    });
  }
}
