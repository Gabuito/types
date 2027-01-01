// The page Playground: one file, written here or taken from the examples.
import { byId, open, show } from "./compiler.ts";

interface Example {
  source: string;
  input: string;
}
const code = byId<HTMLTextAreaElement>("code");
const input = byId<HTMLTextAreaElement>("input");
const lines = byId("lines");
const example = byId<HTMLSelectElement>("example");
open.program = () => code.value;

function number(): void {
  const count = code.value.split("\n").length;
  lines.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
}
code.addEventListener("input", number);
code.addEventListener("scroll", () => (lines.scrollTop = code.scrollTop));

const examples: Promise<Record<string, Example>> = fetch(new URL("examples.json", import.meta.url)).then((response) => response.json());
async function view(): Promise<void> {
  const name = example.value;
  const chosen = (await examples)[name];
  if (!chosen || example.value !== name) return;
  code.value = chosen.source;
  input.value = chosen.input;
  code.scrollTop = 0;
  number();
  byId("result").textContent = "";
  byId("state").textContent = "Ready";
  delete byId("state").dataset.ok;
}
example.addEventListener("change", () => void view());
// What a browser keeps of the last visit can be of another example.
number();

const on = (id: string, action: () => void) => byId(id).addEventListener("click", action);
const run = () => void show("Running", { action: "run", program: code.value, input: input.value });
on("run", run);
on("check", () => void show("Checking", { action: "check", program: code.value }));
on("test", () => void show("Testing", { action: "test", program: code.value }));
on("format", async () => {
  const before = code.value;
  const answer = await show("Formatting", { action: "format", source: before });
  if (answer.source === undefined || code.value !== before) return;
  code.value = answer.source;
  number();
});
code.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    run();
  }
});
