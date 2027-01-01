import { offerTools } from "./agent.ts";
import { type Project, readFolder } from "./folder.ts";
import type { Answer, Program, Request } from "./worker.ts";

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const code = byId<HTMLTextAreaElement>("code");
const lines = byId("lines");
const result = byId("result");
const state = byId("state");
const file = byId<HTMLAnchorElement>("file");
const stop = byId<HTMLButtonElement>("stop");

// ---------------------------------------------------------------- the compiler

let worker: Worker;
let lastId = 0;
const waiting = new Map<number, (answer: Answer) => void>();

function start(): void {
  worker = new Worker("worker.js", { type: "module" });
  worker.onmessage = ({ data }: MessageEvent<{ id: number; answer: Answer }>) => {
    waiting.get(data.id)?.(data.answer);
    waiting.delete(data.id);
    stop.disabled = waiting.size === 0;
  };
  worker.onerror = () => stopAll("The page could not start the compiler.\n");
}

// A program that is running answers nothing, so its thread ends and another one starts.
function stopAll(text: string): void {
  worker.terminate();
  const stopped = [...waiting.values()];
  waiting.clear();
  stop.disabled = true;
  start();
  for (const answer of stopped) answer({ ok: false, text });
}

function ask(request: Request): Promise<Answer> {
  return new Promise((done) => {
    waiting.set(++lastId, done);
    stop.disabled = false;
    worker.postMessage({ id: lastId, request });
  });
}

// ---------------------------------------------------------------- what the person sees

const doing = { check: "Checking", test: "Testing", format: "Formatting", build: "Building", run: "Running", guide: "Opening the guide" };

/** The folder that is open, in place of the program of the editor. */
let project: Project | null = null;
const program = (): Program => project?.files ?? code.value;

async function show(request: Request, who: string, signal?: AbortSignal): Promise<Answer> {
  state.textContent = `${who}${doing[request.action]}…`;
  result.setAttribute("aria-busy", "true");
  const abort = () => stopAll("Stopped.\n");
  signal?.addEventListener("abort", abort);
  const answer = await ask(request);
  signal?.removeEventListener("abort", abort);
  result.removeAttribute("aria-busy");
  result.textContent = answer.text;
  result.scrollTop = 0;
  state.textContent = `${who}${answer.ok ? "Done" : "Not done"}`;
  state.dataset.ok = String(answer.ok);
  if (file.href) URL.revokeObjectURL(file.href);
  file.hidden = !answer.program;
  if (answer.program && request.action === "build") {
    file.href = URL.createObjectURL(new Blob([answer.program], { type: "application/octet-stream" }));
    file.download = `${project?.name ?? "program"}${request.target === "windows-x64" ? ".exe" : ""}`;
    file.textContent = `Download ${file.download}`;
  }
  return answer;
}

function number(): void {
  const count = code.value.split("\n").length;
  lines.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
}
code.addEventListener("input", number);
code.addEventListener("scroll", () => (lines.scrollTop = code.scrollTop));
number();

const on = (id: string, action: () => void) => byId(id).addEventListener("click", action);
on("run", () => void show({ action: "run", program: program() }, ""));
on("check", () => void show({ action: "check", program: program() }, ""));
on("test", () => void show({ action: "test", program: program() }, ""));
on("format", async () => {
  const before = code.value;
  const answer = await show({ action: "format", source: before }, "");
  if (answer.source === undefined || code.value !== before) return;
  code.value = answer.source;
  number();
});
on("linux", () => void show({ action: "build", program: program(), target: "linux-x64" }, ""));
on("windows", () => void show({ action: "build", program: program(), target: "windows-x64" }, ""));
on("stop", () => stopAll("Stopped.\n"));
byId("guide").addEventListener("submit", (event) => {
  event.preventDefault();
  void show({ action: "guide", topic: byId<HTMLInputElement>("topic").value }, "");
});

// ---------------------------------------------------------------- a folder

const folder = byId<HTMLInputElement>("folder");
const names = byId<HTMLSelectElement>("names");
let own = ""; // the program of the editor, while a folder is open

function view(): void {
  const content = project?.files.get(names.value);
  code.value = content ? new TextDecoder().decode(content) : own;
  code.readOnly = project !== null;
  code.setAttribute("aria-label", project ? names.value : "main.ty");
  code.scrollTop = 0;
  byId("close").hidden = names.hidden = project === null;
  byId<HTMLButtonElement>("format").disabled = project !== null;
  number();
}
names.addEventListener("change", view);
function say(ok: boolean, title: string, text: string): void {
  state.textContent = title;
  state.dataset.ok = String(ok);
  result.textContent = text;
  file.hidden = true;
}

// Not every browser of a phone can choose a folder.
byId("open").hidden = !("webkitdirectory" in folder);
on("open", () => folder.click());
on("close", () => {
  project = null;
  view();
  say(true, "Ready", "The folder is closed, and this page forgot its files.\n");
});
folder.addEventListener("change", async () => {
  const chosen = [...(folder.files ?? [])];
  const found = await readFolder(chosen).catch((error) => `The browser could not read the folder: ${error}\n`);
  folder.value = ""; // so that the same folder can be opened again
  if (typeof found === "string") return say(false, "Not opened", found);
  if (!project) own = code.value;
  project = found;
  const paths = [...found.files.keys()].sort();
  names.replaceChildren(...paths.map((path) => new Option(path)));
  view();
  const count = `${paths.length} ${paths.length === 1 ? "file" : "files"}`;
  say(true, `Opened ${found.name}`, `${count} read into the memory of this page. Nothing was sent.\nAfter you change a file, open the folder again.\n`);
});

start();
if (await offerTools(program, (request, signal) => show(request, "For your agent: ", signal))) byId("agent").hidden = false;
