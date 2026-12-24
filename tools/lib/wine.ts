import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export interface Wine {
  // Comando até antes das variáveis de ambiente do programa.
  prefix: string[];
  loader: string;
}

export function startWine(): Wine {
  const folder = ["/usr/lib/wine", "/usr/lib/x86_64-linux-gnu/wine"].find((path) => existsSync(join(path, "wine64")));
  if (!folder) throw new Error("falta o Wine; rode tools/setup-host.sh");
  const loader = join(folder, "wine64");
  const server = join(folder, "wineserver64");
  const home = mkdtempSync(join(tmpdir(), "types-wine-"));

  // O Wine 9 aborta com o ambiente de algumas sessões na nuvem, então recebe um limpo.
  const variables = [`HOME=${home}`, "PATH=/usr/bin:/bin", `WINEPREFIX=${join(home, "prefix")}`, "WINEDEBUG=-all"];
  const prefix = ["/usr/bin/env", "-i", ...variables];
  const call = (...command: string[]) =>
    spawnSync(prefix[0]!, [...prefix.slice(1), ...command], { stdio: "ignore", timeout: 120_000 });

  process.on("exit", () => {
    call(server, "-k");
    call(server, "-w");
    rmSync(home, { recursive: true, force: true });
  });

  // Cria a pasta do Wine. O servidor não inicia sozinho antes de ela existir.
  call(loader, "wineboot", "--init");
  call(server, "-w");
  // O servidor fica ligado até o fim; iniciá-lo a cada programa distorceria os tempos.
  // "stdio: ignore" evita que ele herde e segure a saída de um programa testado.
  call(server, "-p");
  const probe = call(loader, "cmd", "/c", "exit 7");
  if (probe.status !== 7) throw new Error(`o Wine não funciona neste host (código ${probe.status})`);
  return { prefix, loader };
}
