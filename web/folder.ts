// Reads the project of a folder that the person opened. The browser gives a list of files, and their
// content is only read here, into the memory of the page.

export interface Project {
  name: string;
  /** The content by path, from the folder of types.json. */
  files: Map<string, Uint8Array<ArrayBuffer>>;
}
/** What is used of a File. Its path begins with the name of the folder. */
export type Chosen = Pick<File, "webkitRelativePath" | "size" | "arrayBuffer">;

/** The compiler takes about a minute here with 2.5 MB, which are a hundred thousand lines. */
export const LARGEST = 8 * 2 ** 20;

/** The project, or a text that says what is wrong with the folder. */
export async function readFolder(chosen: Chosen[]): Promise<Project | string> {
  if (chosen.length === 0) return "This folder is empty, or the browser did not give its files.\n";
  const wanted = chosen.filter(({ webkitRelativePath: path }) => {
    const parts = path.split("/").slice(1);
    return !parts.some((part) => part.startsWith(".") || part === "node_modules") && /(^|\/)types\.json$|\.ty$/.test(parts.join("/"));
  });
  const manifests = wanted.map((file) => file.webkitRelativePath).filter((path) => path.endsWith("/types.json"));
  const folders = manifests.map((path) => path.slice(0, -"types.json".length)).sort((a, b) => a.length - b.length);
  const top = `${chosen[0]!.webkitRelativePath.split("/")[0]}/`;
  const folder = folders.find((name) => name === top) ?? folders[0];
  if (folder === undefined) {
    const found = wanted.length === 0 ? "and no .ty file either" : `but it has ${wanted.length} .ty ${wanted.length === 1 ? "file" : "files"}`;
    return `There is no types.json in ${top} ${found}.

A project has a types.json in its folder, such as this one. "main" is the file with the function main, and
"effects" lists what it can do:

{ "name": "my-project", "version": "0.1.0", "main": "src/main.ty", "effects": ["io.out"] }

Create it and open the folder again. The guide has more, in "Projects and tests".
`;
  }
  if (folder !== top && folders.length > 1) {
    return `There are ${folders.length} projects in ${top}. Open the folder of one of them:\n\n${folders.sort().join("\n")}\n`;
  }
  const mine = wanted.filter((file) => file.webkitRelativePath.startsWith(folder));
  const size = mine.reduce((sum, file) => sum + file.size, 0);
  if (size > LARGEST) {
    const inMB = (bytes: number) => (bytes / 2 ** 20).toFixed(1);
    const largest = mine.sort((a, b) => b.size - a.size).slice(0, 3);
    return `The .ty files of ${folder} have ${inMB(size)} MB, and this page takes up to ${inMB(LARGEST)} MB. Use the installed compiler for this project.

The largest ones:
${largest.map((file) => `${file.webkitRelativePath}: ${inMB(file.size)} MB`).join("\n")}
`;
  }
  const files: Project["files"] = new Map();
  for (const file of mine) files.set(file.webkitRelativePath.slice(folder.length), new Uint8Array(await file.arrayBuffer()));
  return { name: nameOf(files.get("types.json")!) ?? folder.split("/").at(-2)!, files };
}

// An invalid types.json is for the compiler to explain.
function nameOf(manifest: Uint8Array): string | null {
  try {
    const { name } = JSON.parse(new TextDecoder().decode(manifest));
    return typeof name === "string" && /^[\w.-]+$/.test(name) ? name : null;
  } catch {
    return null;
  }
}
