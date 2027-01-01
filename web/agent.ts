// The tools that the page offers to an agent in the browser, by WebMCP. It is still a proposal, and its
// names change: all that depends on it is in this file, and without it the page works the same.
// https://developer.chrome.com/docs/ai/webmcp
import type { Answer, Request } from "./worker.ts";

interface Tool {
  name: string;
  description: string;
  inputSchema: object;
  annotations?: { readOnlyHint: boolean };
  execute(input: Record<string, string>, options?: { signal?: AbortSignal }): Promise<object>;
}
interface ModelContext {
  registerTool(tool: Tool): unknown;
}

const source = { type: "string", description: "The whole program, as one file" };
const target = { type: "string", enum: ["linux-x64", "windows-x64"] };

export async function offerTools(ask: (request: Request, signal?: AbortSignal) => Promise<Answer>): Promise<boolean> {
  const context = (document as Document & { modelContext?: ModelContext }).modelContext;
  if (!context) return false;
  const tool = (
    name: string,
    description: string,
    properties: Record<string, object>,
    required: string[],
    request: (input: Record<string, string>) => Request,
  ) =>
    context.registerTool({
      name,
      description,
      inputSchema: { type: "object", properties, required },
      annotations: { readOnlyHint: name !== "types_build" },
      execute: async (input, options) => {
        const answer = await ask(request(input), options?.signal);
        return { content: [{ type: "text", text: answer.source ?? answer.text }], isError: !answer.ok };
      },
    });
  await tool(
    "types_guide",
    "The manual of the Types language. Read it before you write Types: the syntax is that of TypeScript, the rules are not. Without a topic, the whole manual",
    { topic: { type: "string", description: "A section, a module such as std/json, or words to look for" } },
    [],
    (input) => ({ action: "guide", topic: input.topic ?? "" }),
  );
  await tool("types_check", "Checks a Types program and returns its errors, with line and column", { source }, ["source"],
    (input) => ({ action: "check", source: input.source ?? "" }));
  await tool("types_format", "Returns a Types program in the only style of the language", { source }, ["source"],
    (input) => ({ action: "format", source: input.source ?? "" }));
  await tool(
    "types_run",
    "Compiles a Types program and runs it inside the page, for up to 10 seconds, with an empty input, no network and no threads. It is emulated and much slower than the real program: never use it to measure speed",
    { source }, ["source"],
    (input) => ({ action: "run", source: input.source ?? "" }),
  );
  await tool(
    "types_build",
    "Compiles a Types program to an executable and leaves it on the page, for the person to download",
    { source, target }, ["source", "target"],
    (input) => ({ action: "build", source: input.source ?? "", target: input.target === "windows-x64" ? "windows-x64" : "linux-x64" }),
  );
  return true;
}
