import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export interface Wine {
  // Command up to just before the environment variables of the program.
  prefix: string[];
  loader: string;
}

export function startWine(): Wine {
  const folder = ["/usr/lib/wine", "/usr/lib/x86_64-linux-gnu/wine"].find((path) => existsSync(join(path, "wine64")));
  if (!folder) throw new Error("falta o Wine; rode tools/setup-host.sh");
  const loader = join(folder, "wine64");
  const server = join(folder, "wineserver64");
  const home = mkdtempSync(join(tmpdir(), "types-wine-"));

  // Wine 9 aborts with the environment of some cloud sessions, so it receives a clean one.
  const variables = [`HOME=${home}`, "PATH=/usr/bin:/bin", `WINEPREFIX=${join(home, "prefix")}`, "WINEDEBUG=-all"];
  const prefix = ["/usr/bin/env", "-i", ...variables];
  const call = (...command: string[]) =>
    spawnSync(prefix[0]!, [...prefix.slice(1), ...command], { stdio: "ignore", timeout: 120_000 });

  process.on("exit", () => {
    call(server, "-k");
    call(server, "-w");
    rmSync(home, { recursive: true, force: true });
  });

  // Creates the Wine directory. The server does not start by itself before it exists.
  call(loader, "wineboot", "--init");
  call(server, "-w");
  // The server stays on until the end; starting it for each program would distort the times.
  // "stdio: ignore" prevents it from inheriting and holding the output of a tested program.
  call(server, "-p");
  const probe = call(loader, "cmd", "/c", "exit 7");
  if (probe.status !== 7) throw new Error(`o Wine não funciona neste host (código ${probe.status})`);
  return { prefix, loader };
}
