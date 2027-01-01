// The roadmap and the timeline, as Markdown.

/** What each published version brought. A new version is added here, and build.ts asks for it. */
const RELEASES: [version: string, day: string, title: string, text: string][] = [
  ["0.7.0", "2026-12-31", "Functions replaced while the program runs", "`types run --watch` changes a function of a program that is running, and keeps its state. `types build --costs` shows what each line costs, and `types audit` lists the dangerous code."],
  ["0.6.0", "2026-12-29", "The optimizer", "Faster programs: on average, the ones of our measurements went from 2.03x to 1.72x the time of `clang -O2`. `Math` gives the same bits on every computer, and a defect says which functions were being called."],
  ["0.5.3", "2026-12-29", "Two corrections of `ref`, one of security", "A `ref` could point to memory that was no longer there, and corrupt the one of the program. [Security advisory](https://github.com/Gabuito/types/security/advisories/GHSA-9hh4-9qcv-xfv3)."],
  ["0.5.2", "2026-12-28", "Messages that teach", "For 59 common forms of TypeScript that Types refuses, the message says what to write in their place."],
  ["0.5.1", "2026-12-28", "A correction", "A `break` in the `default` of a `switch` could stop the compiler."],
  ["0.5.0", "2026-12-27", "`struct`, `copy` and `readonly`", "Values that are copied and live without the collector, and objects that cannot change. It also corrects a security flaw of `run` on Linux. [Security advisory](https://github.com/Gabuito/types/security/advisories/GHSA-jmmp-hchv-r8r2)."],
  ["0.4.1", "2026-12-27", "A correction of `run`", "On Linux, a program that creates processes without stopping could hold `run`, of `std/process`, beyond its time limit."],
  ["0.4.0", "2026-12-26", "Files that stay inside of a folder", "`openInside` opens a file without leaving a folder, not even through a symbolic link. `types query` and `types edit` left the language: they were made to save the tokens of an agent, and did not reach their goal."],
  ["0.3.1", "2026-12-26", "A correction of security", "On Linux, `fileResponse` could send a file from outside of its folder. [Security advisory](https://github.com/Gabuito/types/security/advisories/GHSA-7fwg-9j6h-hcqh)."],
  ["0.3.0", "2026-12-25", "Projects", "Modules, tests, JSON, files, processes, network and an HTTP server. The compiler shows all the errors at once, and the language keeps one way for each action."],
  ["0.2.1", "2026-12-25", "A correction", "`types run` on Windows."],
  ["0.2.0", "2026-12-25", "Data and abstraction", "Unions, functions as values, generics, `Map` and `Set`."],
  ["0.1.0", "2026-12-24", "The first version", "The core of the language, text, arrays and the collector, with a compiler that already compiled itself."],
];

/** Where each stage of the plan is. The ones that are not here are planned. */
const READY: Record<string, string> = {
  "Types-1": "Released in 0.1.0.",
  "Types-2": "Released in 0.2.0.",
  "Types-3": "Released in 0.3.0.",
  "Types-4": "Released from 0.4.0 to 0.7.0. The work on speed goes on: programs are at 1.54x the time of `clang -O2`, on average, and the goal is 1.2x.",
  "Types-5": "In progress. Its rules are written, and its first parts are in the repository, but not in a released version.",
};

/** The stages that have a document of their own, and not a section in the plan. */
const NAMES: Record<string, string> = {
  "Types-1": "text and data",
  "Types-2": "data and abstraction",
  "Types-3": "projects and tools",
  "Types-4": "values and performance",
  "Types-5": "threads, waiting and network",
};

const date = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function releases(version: string): string {
  if (RELEASES[0]![0] !== version) throw new Error(`web/site/history.ts does not have version ${version}`);
  const parts = RELEASES.map(([name, day, title, text]) =>
    `## ${name}: ${title}\n\n${date(day)}. ${text} [Notes and files](https://github.com/Gabuito/types/releases/tag/v${name}).\n`);
  return `# Timeline

Every published version, from the newest one. The dates are in UTC. What comes next is in the [roadmap](/docs/plano.md).

${parts.join("\n")}
## The first lines

23 December 2026. The first commit: a seed written in Assembly, which compiles the first compiler written in Types.
`;
}

export function stages(plan: string, version: string): string {
  const table = plan.split("## Stages\n")[1]!.split("\n## ")[0]!;
  const unlinked = (cell: string) => cell.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replaceAll("**", "").trim();
  const rows = table.split("\n").filter((line) => line.startsWith("| ")).map((line) => line.slice(1, -1).split("|").map(unlinked))
    .filter(([name]) => /^Types-/.test(name!)) as [string, string, string][];
  if (rows.length < 9) throw new Error("docs/plano.md: the table of the stages changed");
  const titled = (name: string) => NAMES[name] ?? new RegExp(`^## ${name}: (.*)`, "m").exec(plan)?.[1];
  const parts = rows.map(([name, brings, when]) =>
    `## ${[name, titled(name)].filter(Boolean).join(": ")}\n\n${brings}.\n\n- **Where it is:** ${READY[name] ?? "Planned."}\n- **It is ready when:** ${when.replace(", and the pilot with agents runs", "").replace(", an HTTP server", " and an HTTP server")}.\n`);
  return `# Roadmap

Types grows in stages. Each one has its rules written before the code, and a criterion that says when it is ready. The latest version is ${version}. **A planned stage has no date**, and can change before it starts.

The first stage, Types-0, was the core: numbers, functions, control flow, errors and memory with an owner. It is released.

${parts.join("\n")}
The [whole plan](https://github.com/Gabuito/types/blob/main/docs/plano.md) has the decisions of each stage and what was left out. What is already published is in the timeline.
`;
}
