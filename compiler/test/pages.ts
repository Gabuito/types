// Segue README.md e docs/getting-started.md como quem os lê: grava cada arquivo que a página mostra e roda
// cada comando dos blocos `console`, na ordem, que precisa escrever o que ela diz. Um bloco `ts` ou `json`
// sem o nome do arquivo na linha de cima é uma falha. Confere também os endereços e seções dos links entre documentos.
// Uso: node compiler/test/pages.ts [--wine]
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { run } from "../../tools/lib/process.ts";
import { compiler, exe, root, wine, workFolder } from "./system.ts";

const read = (path: string) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
let checks = 0;
let failures = 0;
const expect = (ok: boolean, title: string, detail = "") => {
  checks++;
  if (ok) return;
  failures++;
  console.log(`FALHOU ${title}${detail && `\n${detail}`}`);
};

// `types test` sorteia a ordem dos testes, e os tempos mudam.
const steady = (output: string) => output.replaceAll(/\b\d+ ms\b/g, "N ms").replace(/seed \d+/, "seed N").split("\n").sort().join("\n");

for (const page of ["README.md", "docs/getting-started.md"]) {
  const text = read(join(root, page));
  const top = workFolder("pages");
  let folder = top;
  let commands = 0;
  const start = (command: string[], cwd: string) => run([...(wine ? [...wine.prefix, wine.loader] : []), ...command], "", { cwd, timeoutMs: 60_000 });
  for (const block of text.matchAll(/(?:^`([^`\n]+)`:\n\n)?^```(\w*)\n([^]*?)^```$/gm)) {
    const [, path, language, code] = block;
    const title = `${page}:${text.slice(0, block.index).split("\n").length}`;
    if (language === "ts" || language === "json") {
      expect(path !== undefined, `${title}: falta o nome do arquivo`);
      if (path === undefined) continue;
      // No estilo de `types format`, antes que um comando da página mude o arquivo.
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), code!);
      if (language !== "ts") continue;
      const styled = start([compiler, "format", "--check", path], top);
      expect(styled.exit === 0, `${title}: ${path} fora do estilo de types format`);
    }
    if (language !== "console") continue;
    for (const step of code!.split(/^\$ /m).slice(1)) {
      const [command, ...rest] = step.split("\n");
      const [program, ...args] = command!.split(" ");
      commands++;
      if (program === "cd") {
        folder = join(folder, args[0]!);
        continue;
      }
      // Quem lê usa .exe no Windows, como a página diz.
      const given = args.map((arg, i) => (args[i - 1] === "-o" ? arg + exe : arg));
      const file = program === "types" ? compiler : resolve(folder, program! + exe);
      const done = start([file, ...given], folder);
      const said = `${done.stdout}${done.stderr}`.replaceAll("\r\n", "\n");
      const same = args[0] === "test" ? steady(said) === steady(rest.join("\n")) : said === rest.join("\n");
      expect(same, `${title}: ${command}`, `código ${done.exit ?? done.failure}, obtido:\n${said}`);
    }
  }
  expect(commands > 0, `${page}: nenhum comando`);
  rmSync(top, { recursive: true, force: true });

  // O nome de uma seção no GitHub: minúsculas, sem pontuação e com hífens.
  const sections = (file: string) => [...read(file).replaceAll(/^```[^]*?^```$/gm, "").matchAll(/^#+ (.*)$/gm)]
    .map((m) => m[1]!.toLowerCase().replaceAll(/[^\p{L}\p{N} _-]/gu, "").replaceAll(" ", "-"));
  for (const [, link] of text.replaceAll(/^```[^]*?^```$/gm, "").matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^https?:/.test(link!) || link!.startsWith("../../")) continue; // ../../ é uma página do GitHub, não um arquivo
    const [path, section] = link!.split("#");
    const target = path === "" ? join(root, page) : resolve(root, dirname(page), path!);
    expect(existsSync(target) && (section === undefined || sections(target).includes(section)), `${page}: o link ${link}`);
  }
}
console.log(`${checks} verificações, ${failures} falhas`);
process.exit(failures === 0 ? 0 : 1);
