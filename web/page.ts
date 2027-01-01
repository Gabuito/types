import { offerTools } from "./agent.ts";
import type { Answer, Request } from "./worker.ts";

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

const doing = { check: "Checking", format: "Formatting", build: "Building", run: "Running", guide: "Opening the guide" };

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
    file.download = request.target === "windows-x64" ? "program.exe" : "program";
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
on("run", () => void show({ action: "run", source: code.value }, ""));
on("check", () => void show({ action: "check", source: code.value }, ""));
on("format", async () => {
  const before = code.value;
  const answer = await show({ action: "format", source: before }, "");
  if (answer.source === undefined || code.value !== before) return;
  code.value = answer.source;
  number();
});
on("linux", () => void show({ action: "build", source: code.value, target: "linux-x64" }, ""));
on("windows", () => void show({ action: "build", source: code.value, target: "windows-x64" }, ""));
on("stop", () => stopAll("Stopped.\n"));
byId("guide").addEventListener("submit", (event) => {
  event.preventDefault();
  void show({ action: "guide", topic: byId<HTMLInputElement>("topic").value }, "");
});

start();
if (await offerTools((request, signal) => show(request, "For your agent: ", signal))) byId("agent").hidden = false;
