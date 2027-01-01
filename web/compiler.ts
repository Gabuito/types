// What every page uses of the compiler: its thread, which only starts when it is needed, and the program
// that is open on the page.
import type { Answer, Program, Request, Target } from "./worker.ts";

/** Given by the pages that have a program: the folder of Compile, or the editor of Playground. */
export const open: { program: (() => Program | null) | null; name: string } = { program: null, name: "program" };

let worker: Worker | null = null;
let lastId = 0;
const waiting = new Map<number, (answer: Answer) => void>();

function start(): Worker {
  const made = new Worker(new URL("worker.js", import.meta.url), { type: "module" });
  made.onmessage = ({ data }: MessageEvent<{ id: number; answer: Answer }>) => {
    waiting.get(data.id)?.(data.answer);
    waiting.delete(data.id);
  };
  made.onerror = () => stop("The page could not start the compiler.\n");
  return made;
}

/** A program that is running answers nothing, so its thread ends, and the next request starts another. */
export function stop(text = "Stopped.\n"): void {
  worker?.terminate();
  worker = null;
  const stopped = [...waiting.values()];
  waiting.clear();
  for (const answer of stopped) answer({ ok: false, text });
}

export async function ask(request: Request, signal?: AbortSignal): Promise<Answer> {
  const abort = () => stop();
  signal?.addEventListener("abort", abort);
  const answer = await new Promise<Answer>((done) => {
    waiting.set(++lastId, done);
    worker ??= start();
    worker.postMessage({ id: lastId, request });
  });
  signal?.removeEventListener("abort", abort);
  return answer;
}

/** Makes the link lead to what `build` made, in place of what it led to. */
export function offer(link: HTMLAnchorElement, answer: Answer, target: Target, name = open.name): void {
  if (link.href) URL.revokeObjectURL(link.href);
  link.removeAttribute("href");
  link.hidden = !answer.program;
  if (!answer.program) return;
  link.href = URL.createObjectURL(new Blob([answer.program], { type: "application/octet-stream" }));
  link.download = `${name}${target === "windows-x64" ? ".exe" : ""}`;
  link.textContent = `Download ${link.download}`;
}

export const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** The result of what the person asked, with the state above it and the button that stops it. */
export async function show(doing: string, request: Request): Promise<Answer> {
  const [state, result, button] = [byId("state"), byId("result"), byId<HTMLButtonElement>("stop")];
  state.textContent = `${doing}…`;
  delete state.dataset.ok;
  result.setAttribute("aria-busy", "true");
  button.disabled = false;
  button.onclick = () => stop();
  const answer = await ask(request);
  button.disabled = true;
  result.removeAttribute("aria-busy");
  result.textContent = answer.text;
  result.scrollTop = 0;
  state.textContent = answer.ok ? "Done" : "Not done";
  state.dataset.ok = String(answer.ok);
  return answer;
}
