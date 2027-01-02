// Makes a project with the std/http server itself over a fake network, which cuts the reads and the sends wherever
// the random draw says, also with the read buffer full: http-net.ty and http-cut.ty. On a real network, the
// sender does not choose the cuts.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const here = import.meta.dirname;
const CHANGES = [
  ["takeConnection, TO_READ", "takeConnection, draw, TO_READ", 1],
  ["receive(c.socket, addressOfText(h.scratch), u64(h.scratch.length - 1))", "receive(ref h.poller, h.scratch)", 2],
  ["send(c.socket, addressOfText(c.head) + u64(c.sent), u64(first - c.sent), total > first)", "send(ref h.poller, c.head, c.sent)", 1],
  ["send(c.socket, addressOfText(c.body) + u64(c.sent - first), u64(total - c.sent), false)", "send(ref h.poller, c.body, c.sent - first)", 1],
] as const;

// Compile the directory with --internal. The main program imports "./http.ty".
export function cutProject(folder: string, main: string, target: string): void {
  mkdirSync(folder, { recursive: true });
  let text = readFileSync(join(here, "../std/http.ty"), "utf8");
  for (const [from, to, times] of CHANGES) {
    const parts = text.split(from);
    if (parts.length !== times + 1) throw new Error(`std/http.ty mudou: ${from}`);
    text = parts.join(to);
  }
  // Only std can import std/internal, and only what is exported appears in what is exported.
  const end = target === "windows-x64" ? "windows" : "linux";
  const moved = (source: string) => source.replace(/"std\/internal\/(\w+)"/g, (_, name) => `"./${name === "system" || name === "stop" ? `${name}-${end}` : name === "waits" || name === "loop" ? `${name}-alone` : name}.ty"`);
  const opened = text.replace(/^(interface|type) /gm, "export $1 ");
  writeFileSync(join(folder, "http.ty"), moved(opened + readFileSync(join(here, "http-cut.ty"), "utf8")));
  writeFileSync(join(folder, "net.ty"), moved(readFileSync(join(here, "http-net.ty"), "utf8")));
  for (const name of ["address", "answers", "bytes", "inside", "contains", "waits-alone", "loop-alone", `system-${end}`, `stop-${end}`]) writeFileSync(join(folder, `${name}.ty`), moved(readFileSync(join(here, "../std/internal", `${name}.ty`), "utf8")));
  copyFileSync(main, join(folder, "main.ty"));
}
