// The compiler, in a thread of its own, so that the page keeps answering and can stop it.
import { type Ending, FOLDER, type Files, execute } from "./system.ts";

export type Target = "linux-x64" | "windows-x64";
export type Request =
  | { action: "format"; source: string }
  | { action: "check" | "test" | "run"; program: Program }
  | { action: "build"; program: Program; target: Target }
  | { action: "guide"; topic: string };

/** One file, or the files of a project, by path. */
export type Program = string | Map<string, Uint8Array<ArrayBuffer>>;

export interface Answer {
  ok: boolean;
  text: string;
  /** What `build` made. */
  program?: Uint8Array<ArrayBuffer>;
  /** What `format` made. */
  source?: string;
}

const RUN_SECONDS = 10;
const TEST_SECONDS = 10; // each test
const COMPILE_SECONDS = 300; // and all the tests
const MAIN = `${FOLDER}/main.ty`;
const BUILT = "/tmp/program";
const OUTPUT = 200_000;

const why: Record<string, string> = {
  time: "it reached the time limit of this page",
  output: "it wrote more than this page shows",
  memory: "it needs more memory than this page gives",
  stack: "it used the whole stack",
  address: "it used an address outside of its memory",
  instruction: "it used an instruction that this page does not know",
  trap: "it reached an instruction that only exists to stop it",
};

async function fetched(name: string): Promise<Response> {
  const response = await fetch(name);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return response;
}
async function unpacked(name: string): Promise<Uint8Array<ArrayBuffer>> {
  const stream = (await fetched(name)).body!.pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
const ready = Promise.all([
  fetched("emulator.wasm").then(async (response) => WebAssembly.compile(await response.arrayBuffer())),
  unpacked("types.bin"),
]);
ready.catch(() => {}); // each request reports it

function told(ending: Ending): string {
  const text = ending.out + ending.err;
  if (ending.stop === "exit") return text;
  const unknown = ending.missing.length > 0 ? ` It also asked the system for what this page does not have: ${ending.missing.join(", ")}.` : "";
  return `${text}${text === "" || text.endsWith("\n") ? "" : "\n"}Stopped: ${why[ending.stop]}.${unknown}\n`;
}

async function answer(request: Request): Promise<Answer> {
  const [emulator, types] = await ready;
  const files: Files = new Map();
  const source = request.action === "format" ? request.source : request.action === "guide" ? new Map() : request.program;
  if (typeof source === "string") files.set(MAIN, new TextEncoder().encode(source));
  else for (const [path, content] of source) files.set(`${FOLDER}/${path}`, content);
  const main = typeof source === "string" ? ["main.ty"] : []; // a project has it in types.json
  const limits = { ms: COMPILE_SECONDS * 1000, childMs: TEST_SECONDS * 1000, output: OUTPUT };
  const compile = (...args: string[]) => execute(emulator, types, ["types", ...args], files, limits);
  const succeeded = (ending: Ending) => ending.stop === "exit" && ending.exit === 0;

  if (request.action === "guide") {
    const ending = compile("guide", ...request.topic.split(/\s+/).filter(Boolean));
    return { ok: succeeded(ending), text: told(ending) };
  }
  if (request.action === "check") {
    const ending = compile("check", ...main);
    return { ok: succeeded(ending), text: told(ending) || "No errors.\n" };
  }
  if (request.action === "format") {
    const ending = compile("format", "main.ty");
    if (!succeeded(ending)) return { ok: false, text: told(ending) };
    return { ok: true, text: "Formatted.\n", source: new TextDecoder().decode(files.get(MAIN)) };
  }
  if (request.action === "test") {
    const ending = compile("test", ...main, "--jobs", "1");
    const stopped = ending.inside.map((stop) => `A test was stopped here: ${why[stop]}.\n`);
    return { ok: succeeded(ending), text: told(ending) + stopped.join("") };
  }
  const target = request.action === "build" ? request.target : "linux-x64";
  const built = compile("build", ...main, "-o", BUILT, "--target", target);
  const program = files.get(BUILT);
  if (!succeeded(built) || !program) return { ok: false, text: told(built) };
  if (request.action === "build") {
    return { ok: true, text: `Built for ${target}: ${program.length.toLocaleString("en")} bytes.\n`, program };
  }
  const ran = execute(emulator, program, ["program"], new Map(), { ms: RUN_SECONDS * 1000, output: OUTPUT });
  const code = ran.stop === "exit" ? `Exit code ${ran.exit}.\n` : "";
  const text = told(ran);
  // An exit code is an answer of the program, not a failure of the page.
  return { ok: ran.stop === "exit", text: `${text}${text === "" || text.endsWith("\n") ? "" : "\n"}${code}` };
}

// One at a time, in order.
let last: Promise<void> = Promise.resolve();
self.onmessage = ({ data }: MessageEvent<{ id: number; request: Request }>) => {
  last = last.then(async () => {
    const result = await answer(data.request).catch((error): Answer => ({ ok: false, text: `The page failed: ${error}\n` }));
    self.postMessage({ id: data.id, answer: result });
  });
};
