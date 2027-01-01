// The page Compile: a folder goes in, and an executable comes out.
import { byId, offer, open, show, stop } from "./compiler.ts";
import { type Chosen, type Project, dropped, readFolder } from "./folder.ts";
import type { Target } from "./worker.ts";

const input = byId<HTMLInputElement>("folder");
const drop = byId("drop");
const file = byId<HTMLAnchorElement>("file");
let project: Project | null = null;
open.program = () => project?.files ?? null;

function use(found: Project | string): void {
  stop();
  byId("problem").hidden = typeof found !== "string";
  if (typeof found === "string") {
    byId("problem").textContent = found;
    return;
  }
  project = found;
  open.name = found.name;
  const paths = [...found.files.keys()].sort();
  const size = [...found.files.values()].reduce((sum, content) => sum + content.length, 0);
  byId("name").textContent = found.name;
  byId("size").textContent = `${paths.length} ${paths.length === 1 ? "file" : "files"}, ${Math.ceil(size / 1024).toLocaleString("en")} KB, in the memory of this page`;
  byId("files").replaceChildren(...paths.map((path) => Object.assign(document.createElement("li"), { textContent: path })));
  drop.hidden = true;
  byId("project").hidden = false;
  file.hidden = true;
  byId("state").textContent = "Ready";
  delete byId("state").dataset.ok;
  byId("result").textContent = "Check lists the errors. Build makes the program.\nAfter you change a file, open the folder again.\n";
}
async function take(chosen: Promise<Chosen[]>): Promise<void> {
  use(await chosen.then(readFolder).catch((error) => `The browser could not read the folder: ${error}\n`));
}
const on = (id: string, action: () => void) => byId(id).addEventListener("click", action);

on("open", () => input.click());
on("again", () => input.click());
input.addEventListener("change", () => {
  const chosen = [...(input.files ?? [])];
  input.value = ""; // so that the same folder can be opened again
  void take(Promise.resolve(chosen));
});
on("close", () => {
  stop();
  project = null;
  byId("project").hidden = true;
  drop.hidden = false;
});
on("example", async () => {
  const files: Record<string, string> = await (await fetch(new URL("example.json", import.meta.url))).json();
  use({ name: "mcp-notes", files: new Map(Object.entries(files).map(([path, text]) => [path, new TextEncoder().encode(text)])) });
});
// Not every browser of a phone can choose a folder.
if (!("webkitdirectory" in input)) {
  byId<HTMLButtonElement>("open").disabled = true;
  byId("no-folder").hidden = false;
}
document.addEventListener("dragover", (event) => {
  event.preventDefault();
  drop.dataset.over = "true";
});
document.addEventListener("dragleave", (event) => {
  if (!event.relatedTarget) delete drop.dataset.over;
});
document.addEventListener("drop", (event) => {
  event.preventDefault();
  delete drop.dataset.over;
  if (event.dataTransfer) void take(dropped(event.dataTransfer));
});

const act = (action: "check" | "test", doing: string) => () => {
  file.hidden = true;
  void show(doing, { action, program: project!.files });
};
on("check", act("check", "Checking"));
on("test", act("test", "Testing"));
const build = (target: Target, system: string) => async () => {
  file.hidden = true;
  const built = project;
  const answer = await show(`Building for ${system}`, { action: "build", program: built!.files, target });
  if (project === built) offer(file, answer, target);
};
on("linux", build("linux-x64", "Linux"));
on("windows", build("windows-x64", "Windows"));
