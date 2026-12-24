# Types-3: projetos e ferramentas

Types-3 acrescenta ao [Types-2](types-2.md) o que falta para escrever um programa de verdade: vários arquivos, testes, JSON, arquivos, processos, rede e um servidor HTTP de uma thread. Acrescenta também as ferramentas com que um agente lê e altera um projeto. Este documento é normativo e só diz o que muda. O que ele não menciona continua como em Types-2, [Types-1](types-1.md) e [Types-0](types-0.md).

- Todo programa Types-2 válido é um programa Types-3 válido, com o mesmo resultado. As mudanças que os testes antigos percebem estão em [Compatibilidade](#16-compatibilidade). Nenhuma palavra nova é reservada.
- O que não está em nenhum dos quatro documentos é recusado, nunca aceito com outro significado.
- **Os exemplos ainda não foram compilados**, porque não há compilador de Types-3. A implementação compila todos eles como testes, e este aviso sai quando passarem.

## 1. Exemplo

`types.json`:

```json
{ "name": "orders", "version": "0.1.0", "main": "src/main.ty", "effects": ["net.listen"] }
```

`src/orders.ty`:

```ts
import { parseJson } from "std/json";
import { assertEqual } from "std/test";

export interface Item {
  readonly name: string;
  readonly price: u32;
  readonly amount: u32;
}

export interface Order {
  readonly customer: string;
  readonly items: Item[];
}

export class EmptyOrder extends Error {
  readonly customer: string;
}

export function totalOf(order: Order): u32 throws EmptyOrder | Overflow {
  if (order.items.length === 0) throw new EmptyOrder({ customer: order.customer });
  let sum: u32 = 0;
  for (const item of order.items) {
    sum = try checked(sum + item.price * item.amount);
  }
  return sum;
}

test("soma os itens", () => {
  const text = `{"customer":"Ana","items":[{"name":"pão","price":700,"amount":2}]}`;
  assertEqual(try totalOf(try parseJson<Order>(text)), 1400);
});
```

`src/main.ty`:

```ts
import { jsonResponse, Request, Response, serve, textResponse } from "std/http";
import { parseJson } from "std/json";
import { listen } from "std/net";
import { Order, totalOf } from "./orders.ty";

interface Receipt {
  readonly customer: string;
  readonly total: u32;
}

function answer(request: Request): Response {
  if (request.path !== "/orders") return textResponse(404, "caminho desconhecido");
  if (request.method !== "POST") return textResponse(405, "use POST");
  try {
    const order = try parseJson<Order>(request.body);
    const receipt: Receipt = { customer: order.customer, total: try totalOf(order) };
    return try jsonResponse(200, receipt);
  } catch (e) {
    switch (e.kind) {
      case "InvalidJson":
        return textResponse(400, `${e.path}: ${e.reason}`);
      case "EmptyOrder":
        return textResponse(422, `pedido vazio de ${e.customer}`);
      case "Overflow":
        return textResponse(422, "total grande demais");
      case "JsonFailed":
        return textResponse(500, "resposta que não cabe em JSON");
    }
  }
}

export function main(): 0 | 2 uses net.listen {
  try {
    serve(try listen({ port: 8080 }), {}, answer);
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "NetFailed":
        return 2;
    }
  }
}
```

`types test` executa o teste, e `types run` inicia o servidor. Um `POST /orders` com o texto do teste recebe `{"customer":"Ana","total":1400}`.

## 2. Gramática

Substitui ou acrescenta estas regras. As não listadas são as de Types-2.

```ebnf
module       = { import } { reExport | declaration | testDecl } ;
import       = "import" [ "type" ] "{" [ name { "," name } [ "," ] ] "}" "from" STRING ";" ;
reExport     = "export" "{" name { "," name } [ "," ] "}" "from" STRING ";" ;
name         = IDENT [ "as" IDENT ] ;
declaration  = errorDecl | constDecl | interface | typeDecl | function | rawFunction ;
errorDecl    = [ "export" ] "class" IDENT "extends" "Error" "{" { "readonly" IDENT ":" type ";" } "}" ;
constDecl    = [ "export" ] "const" IDENT ":" type "=" constValue ";" ;
constValue   = [ "-" ] literal | "[" [ constValue { "," constValue } [ "," ] ] "]" ;
testDecl     = "test" "(" STRING "," "(" ")" "=>" block ")" [ uses ] ";" ;

type         = (* as de Types-2 *) | ( "own" | "ref" ) IDENT ;      (* IDENT é um recurso: seção 6 *)
```

- `import`, `from`, `as` e `test` não são reservadas. Só têm significado próprio no nível do arquivo, nas posições acima.
- `import` vem antes de qualquer declaração; senão, `T0102`.
- `import * as x`, `import x from`, `export default`, `export *`, `import()` e `require` não existem. São `T0102`, e a mensagem mostra a forma aceita.

### Constantes globais

Uma constante global pode ser uma tabela: `const DAYS: readonly u8[] = [31, 28, 31];`.

- O tipo é um escalar, `string`, um tipo de literais ou um `readonly T[]` de um destes, em qualquer profundidade: `readonly (readonly u8[])[]`. Um vetor sem `readonly` é `T0302`, porque seria um estado global que muda.
- O conteúdo fica em memória que nunca muda, e o coletor não a percorre. Nada é executado para criá-la.

## 3. Módulos

Cada arquivo é um **módulo**, com nomes próprios. Só o que tem `export` pode ser importado.

| Caminho | Significado |
| --- | --- |
| `"./b.ty"`, `"../lib/c.ty"` | Um arquivo, a partir da pasta de quem importa. Sempre com `/` e com a extensão |
| `"std/json"` | Um módulo da biblioteca padrão, da mesma versão do compilador |
| Outro | `T0204`. Pacotes chegam no Types-9 |

- O caminho precisa ter as mesmas letras maiúsculas e minúsculas que o nome no disco, também no Windows; senão, `T0204`, com um `fix`. Assim, um projeto que compila em um sistema compila no outro.
- Dois caminhos que levam ao mesmo arquivo, inclusive por um atalho do sistema, são o mesmo módulo.
- Em um projeto com `types.json`, um módulo não pode ficar fora da pasta dele: `T0204`.
- Um nome que o módulo não tem, ou que não tem `export`, é `T0205`. No segundo caso, `related` aponta a declaração, e o `fix` acrescenta `export` no outro arquivo.
- Um nome importado conta como declarado no arquivo: repetido, ou igual a um nome predefinido de Types-0, é `T0202`. `as` dá outro nome. Um nome predefinido de Types-1 pode ser importado, e prevalece.
- Com `import type`, todo nome precisa ser um tipo ou erro; senão, `T0302`. Fora isso, é igual a `import`.
- `export { a } from "./b.ty"` exporta de novo e não cria o nome neste arquivo.
- **Ciclos** são aceitos. Importar não executa nada, então não há ordem de execução nem valor ainda não criado.
- `main` só tem significado especial no arquivo principal. Nos outros, é uma função comum que não pode ser importada: `T0205`.
- Um `export` pode citar um tipo que não é exportado. Quem importa usa o valor, mas não consegue escrever o nome do tipo.
- Um arquivo importado é verificado por inteiro, mesmo que só um nome seja usado.

### Identidade

Um tipo ou erro é identificado pelo módulo em que foi declarado e pelo nome. Importar com `as`, ou por meio de um `export … from`, não cria outro. Duas interfaces `User` de arquivos diferentes são tipos diferentes, e a mensagem de um erro entre elas mostra os dois arquivos.

`e.kind` é o nome da declaração, não o de `as`. Por isso dois erros diferentes com o mesmo nome não podem chegar juntos ao mesmo lugar:

- Se a lista de erros de uma função ou de um bloco `try` teria dois erros diferentes com o mesmo nome, é `T0511`, na chamada que traz o segundo, com `related` nas duas declarações. A saída é tratar um deles antes, em uma função que lança outro.
- Isso vale também para listas deduzidas e para as que chegam por `E extends Error`. O compilador nunca junta os dois em um só `case`.
- Um erro sem campos com o nome de um predefinido de Types-1, como `Overflow`, continua sendo o mesmo erro em todos os módulos.

### O que atravessa um módulo

Nada se perde ao passar de um arquivo a outro. Um programa dividido em módulos tem os mesmos tipos, erros, efeitos, defeitos e recusas que teria em um arquivo só.

| | Regra |
| --- | --- |
| Erros | Uma função exportada declara os que lança, como já era exigido. Quem importa vê o que foi declarado, e o `try` é obrigatório do mesmo jeito. Os campos chegam ao `catch` mesmo sem importar a `class`. Para escrever o nome em `throws`, é preciso importá-la |
| Efeitos | A mesma regra, com `uses`. Um efeito é uma palavra do idioma e não é importado |
| Função como valor | Leva no tipo os erros e efeitos **declarados** pela função importada. Se um módulo exporta `F`, com `type F = () => void throws A`, `A` vale para quem importa `F`, mesmo sem importar `A` |
| Genéricos | O corpo é verificado no módulo de origem, com os nomes de lá. `E extends Error` e `F extends Effect` recebem as listas de quem chama, seja qual for o módulo |
| Só de leitura | A falta de `ref` em um parâmetro vale igual. A conta de [níveis](types-1.md#quem-pode-alterar-um-parâmetro) já era feita dentro de cada função, então não depende do arquivo. As três saídas conhecidas são as mesmas |
| `own` | Passar um `own` a uma função importada o consome, como a qualquer outra |
| Defeitos | A posição diz o arquivo: `src/orders.ty:23:40` |

`types signatures` mostra as funções de todos os módulos do programa, exceto os de `std`. Os arquivos vêm na ordem em que são importados pela primeira vez, a começar pelo principal.

### Caminhos nas mensagens

Em um projeto, os caminhos são os da pasta de `types.json`, com `/` nos dois sistemas. Sem projeto, o arquivo principal aparece como foi escrito no comando, e os outros, a partir da pasta dele. O caminho completo da máquina nunca entra no binário.

## 4. `types.json`

| Campo | Obrigatório | Significado |
| --- | --- | --- |
| `name` | Sim | Letras minúsculas, dígitos e `-`, até 64, começando por letra |
| `version` | Sim | `X.Y.Z`, como no SemVer |
| `main` | Sim | Arquivo principal, a partir da pasta de `types.json` |
| `effects` | Sim | Efeitos que o programa pode ter. `[]` é um programa sem nenhum |
| `compatibleSince` | Não | A versão mais antiga com que esta é compatível |

- Campo desconhecido, repetido ou de outro tipo, ou texto que não é JSON, é `T0801`, na posição em `types.json`. Ele não aceita comentários.
- **Efeitos:** se `main` declara um efeito que não está em `effects`, é `T0602`, no nome do efeito em `uses`, com `related` em `types.json`. Como `main` precisa declarar tudo o que o programa alcança, nada escapa dessa conferência. Um efeito a mais em `effects` não é erro. Os testes não entram na conta, porque não fazem parte do programa.
- `check`, `build`, `run`, `signatures`, `test`, `query` e `edit` sem arquivo usam o `types.json` da pasta atual. Se não houver, é erro de uso.
- Com um arquivo no comando, `types.json` é ignorado, e tudo funciona como em Types-2.
- `types check` sem arquivo confere também todo `.ty` da pasta e das internas, mesmo o que ninguém importa. Só o arquivo principal precisa de `main`. Pastas cujo nome começa com `.` e `node_modules` são ignoradas.

## 5. `types test`

```
types test [arquivo.ty ...] [--only TEXTO] [--seed N] [--timeout MS] [--json]
```

`test("nome", () => { ... })` declara um teste, em qualquer módulo. Ele vê os nomes do arquivo, inclusive os que não são exportados.

- `check` confere os testes. `build` e `run` conferem e não os incluem no binário.
- Dois testes com o mesmo nome no mesmo arquivo são `T0202`.
- **Erros:** o corpo pode lançar qualquer erro, com o `try` de sempre. Um erro que sai dele é uma falha, e o relatório mostra o nome e os campos.
- **Efeitos:** o que o teste alcança precisa ser declarado depois do parêntese, como em `test("lê", () => { ... }) uses fs.read;`. Senão, `T0601`, com um `fix`. `io.out` e `io.err` não precisam, porque a saída é capturada e só aparece se o teste falhar.
- **Isolamento:** cada teste roda em outro processo, sem entrada, na pasta de `types.json` ou na atual. Uma falha não impede os demais.
- **Ordem:** sorteada, com a semente impressa. `--seed` a repete. O relatório sai sempre na ordem dos arquivos.
- **Tempo:** cada teste tem 60 segundos, ou o de `--timeout`. Passar disso é falha.
- **Código de saída:** 0 se todos passam, 1 se algum falha, se há erro de compilação ou se nenhum teste foi encontrado, 2 em erro de uso e 3 como em `check`.

Com `--json`, há um objeto por teste e um no fim:

```json
{"test":"soma os itens","at":"src/orders.ty:28:1","result":"passed","ms":2}
{"passed":1,"failed":0,"seed":81273}
```

`result` é `passed`, `failed` ou `timed_out`. Uma falha traz `reason`, com o defeito ou o erro, `failedAt`, com a posição, e `output`.

`std/test` tem:

| Função | Significado |
| --- | --- |
| `assert(ok: boolean): void` | Se `ok` é falso, defeito `D0009` |
| `assertEqual<T extends Json>(actual: T, expected: T): void` | Compara o **conteúdo**, em qualquer profundidade, e não se são o mesmo objeto. `NaN` é igual a `NaN`. Se diferem, `D0009`, com o caminho da primeira diferença e os dois valores |
| `assertThrows<E extends Error, F extends Effect>(kind: string, action: () => void throws E uses F): void uses F` | Se `action` não lança, ou lança um erro com outro nome, `D0009`. `kind` é um texto literal com o nome de um erro de `E`; senão, `T0505` |

As três podem ser usadas fora de testes. Nelas, a posição do defeito é a da chamada.

## 6. Recursos

Um arquivo aberto ou uma conexão precisa ser fechado, e o coletor não tem hora para isso. Por isso esses valores são de **dono único**, com as regras de `own` que já existem: o compilador os fecha em todo caminho, e usar um deles depois de fechado não compila.

```ts
import { closeFile, createFile, FileFailed, FileWriter, openRead } from "std/fs";

function numberLines(from: string, to: string): u32 throws FileFailed uses fs.read, fs.write {
  const input = try openRead(from);
  const output = try createFile(to);
  let count: u32 = 0;
  while (true) {
    const line = try input.readLine();
    if (line === null) break;
    count++;
    try writeNumbered(ref output, count, line);
  }
  try closeFile(output);
  return count;
}

function writeNumbered(output: ref FileWriter, count: u32, line: string): void throws FileFailed uses fs.write {
  try output.write(`${count}: ${line}\n`);
}
```

| Recurso | Vem de | Métodos |
| --- | --- | --- |
| `FileReader` | `openRead` | `read(limit)`, `readLine()` |
| `FileWriter` | `createFile`, `openAppend` | `write(text)`, `flush()` |
| `Connection` | `connect`, `listener.accept()` | `read(limit)`, `write(text)`, `finish()`, `peer()` |
| `Listener` | `listen` | `accept()`, `port()` |

- Só existem os quatro tipos acima. `own Nome` e `ref Nome` com outro tipo são `T0302`, e um recurso sem `own` nem `ref`, também. `ref readonly` não é aceito, porque ler muda a posição.
- Valem todas as regras de `own` e `ref` de Types-0: só em `const` e parâmetros, consumido uma vez, sem `| null`, sem ser campo, elemento ou argumento de tipo, com a marca `ref` na chamada. Os códigos são os mesmos, de `T0411` a `T0419`. Um literal de função não pode capturá-lo: `T0419`.
- Os métodos são chamados em uma variável `own` ou em um parâmetro `ref`. O objeto alterado está escrito antes do ponto, então não há marca.
- `free(x)` fecha na hora. Sem `free`, o compilador fecha no fim do bloco, também quando um erro sobe.
- **Um arquivo escrito não some em silêncio.** O que `write` recebe é acumulado, e a gravação pode falhar só no fim. Por isso, se um `own FileWriter` seria fechado sozinho em um caminho que não lança, é `T0420`, na instrução que sai do bloco ou no `}`. O programa escolhe: `try closeFile(x)`, que grava tudo e lança se falhar, ou `free(x)`, que descarta o que ainda não foi gravado. Quando um erro sobe, o arquivo é fechado sem gravar o resto, e o erro já avisa que ele está incompleto.
- Um defeito encerra o processo, e o sistema fecha tudo.

## 7. Biblioteca padrão

`std` é escrita em Types, sobre funções internas do runtime que o programa não pode chamar. Um binário só leva o que usa.

Regras de toda função de `std`:

- **Erros e efeitos** são os escritos aqui. Um recurso novo da biblioteca nunca acrescenta um erro a uma função que já existe.
- **Só de leitura:** nenhuma altera um argumento sem `ref`, guarda um objeto recebido depois de voltar ou devolve parte dele. As exceções estão escritas na própria função. Assim, a saída "outra função" do Types-1 não passa por `std`.
- **Funções recebidas** são chamadas só durante a chamada, na mesma thread, e os erros e efeitos delas aparecem em `E` e `F`. Nenhum erro é apanhado e escondido.
- **Uso errado pelo programador**, como um modelo de caminho inválido, é o defeito `D0008`. O que depende de dados de fora é sempre um erro declarado.
- Tempos são em milissegundos, `u32`. Zero não significa "sem limite": é `D0008`.

Efeitos novos: `time.read`, `time.sleep`, `random`, `os.env`, `net.connect` e `net.listen`.

### `std/fs`

```ts
export class FileFailed extends Error {
  readonly path: string;
  readonly reason: FileReason;
}

export type FileReason = "notFound" | "denied" | "exists" | "notFile" | "notDirectory" | "notEmpty" | "full" | "invalidPath" | "outside" | "other";
```

| Função | Efeito | Significado |
| --- | --- | --- |
| `readText`, `writeText` | | As predefinidas de Types-1, sem mudança |
| `openRead(path: string): own FileReader` | `fs.read` | Abre um arquivo comum |
| `createFile(path: string): own FileWriter` | `fs.write` | Cria, ou esvazia o que existe |
| `openAppend(path: string): own FileWriter` | `fs.write` | Cria, ou escreve depois do fim |
| `closeFile(file: own FileWriter): void` | `fs.write` | Grava o que falta e fecha |
| `stat(path: string): FileInfo \| null` | `fs.read` | `null` se não existe. `FileInfo` tem `type`, que é `"file"`, `"directory"` ou `"other"`, `size: u64` e `modified: i64`, em milissegundos desde 1970 |
| `readDirectory(path: string): string[]` | `fs.read` | Só os nomes, sem `.` e `..`, em ordem de bytes, igual nos dois sistemas |
| `makeDirectory(path: string): void` | `fs.write` | Cria também as pastas acima. Se já é uma pasta, não faz nada |
| `remove(path: string): void` | `fs.write` | Um arquivo, um atalho ou uma pasta vazia. Nunca segue um atalho |
| `rename(from: string, to: string): void` | `fs.write` | Se `to` é um arquivo, ele é trocado de uma vez: quem lê vê o antigo ou o novo inteiro |

- Todas, exceto `readText` e `writeText`, lançam `FileFailed`. `reader.read(limit)` devolve até `limit` bytes, e `""` só no fim; `limit` zero é `D0008`. `reader.readLine()` segue `readLine`.
- `reader.read` e `reader.readLine` têm `uses fs.read`; `writer.write` e `writer.flush`, `uses fs.write`.
- Nos dois sistemas, `/` separa pastas. Um byte zero no caminho é `invalidPath`.
- Um motivo do sistema que não está na lista é `other`. A lista não cresce, para que um `switch` exaustivo continue válido.

### `std/path`

Funções puras sobre texto, com `/`, iguais nos dois sistemas: `joinPath(a: string, b: string)`, `parentPath(p)`, `fileName(p)`, `extensionOf(p)` e `normalizePath(p)`, todas `string`. `joinPath` com `b` que começa com `/` devolve `b`. `normalizePath` resolve `.` e `..` só no texto e não conhece atalhos, então não serve para decidir se um caminho está dentro de uma pasta.

### `std/time`, `std/random` e `std/env`

| Função | Efeito | Significado |
| --- | --- | --- |
| `now(): i64` | `time.read` | Milissegundos desde 1970, em UTC |
| `elapsed(): u64` | `time.read` | Nanossegundos de um relógio que nunca volta. Só a diferença tem significado |
| `sleep(ms: u32): void` | `time.sleep` | Espera pelo menos `ms`. Aqui, zero é aceito |
| `formatTime(ms: i64): string` | | `2026-12-24T09:30:00.000Z` |
| `parseTime(text: string): i64 \| null` | | O formato acima, com ou sem milissegundos, com `Z` ou deslocamento |
| `randomU64(): u64`, `randomBytes(n: usize): string` | `random` | Do gerador seguro do sistema. Servem para segredos |
| `randomBelow(limit: u64): u64` | `random` | De 0 até antes de `limit`, todos com a mesma chance. Zero é `D0008` |
| `seededRandom(seed: u64): () => u64` | | A sequência do SplitMix64, igual em todo sistema e versão. **Não serve para segredos** |
| `environment(name: string): string \| null` | `os.env` | Uma variável de ambiente |

### `std/process`

```ts
export function run(program: string, args: readonly string[], options: RunOptions): RunResult
  throws RunFailed | RunTimedOut | OutputTooLong uses process.run;
```

- `RunOptions` tem campos opcionais: `input: string`, `directory: string`, `timeout: u32` (60.000) e `outputLimit: usize` (16 MiB, para cada saída).
- `RunResult` tem `code: u32 | null`, `output: string` e `errors: string`. `code` é `null` se o processo terminou por um sinal.
- Nenhum shell é usado: cada elemento de `args` chega ao programa como um argumento, com qualquer conteúdo. No Windows, os argumentos são escritos para `CommandLineToArgvW`, e arquivos `.bat` e `.cmd` são `RunFailed`, porque o `cmd.exe` os interpretaria de outro modo.
- As duas saídas são lidas ao mesmo tempo que a entrada é enviada, então nenhuma trava a outra. Se o tempo acaba ou uma saída passa do limite, o processo e os que ele criou são encerrados antes de o erro subir.

## 8. `std/json`

```ts
export function parseJson<T extends Json>(text: string): T throws InvalidJson;
export function parseJsonExact<T extends Json>(text: string): T throws InvalidJson;
export function stringifyJson<T extends Json>(value: T): string throws JsonFailed;

export class InvalidJson extends Error {
  readonly path: string;     // "$.items[2].price"
  readonly offset: usize;    // byte do texto
  readonly reason: string;   // "expected a number, found a string"
}

export class JsonFailed extends Error {
  readonly path: string;
  readonly reason: string;
}
```

### O limite `Json`

`Json` é um limite predefinido, como `Key`. Um tipo o cumpre se tem uma forma em JSON:

| Tipo | Em JSON |
| --- | --- |
| Inteiros | Número só com `-` opcional e dígitos, que cabe no tipo. `1.0`, `1e3` e um valor grande demais são `InvalidJson`. Todos os 64 bits são preservados |
| `f64` | Número, arredondado como em `parse<f64>` |
| `boolean`, `string` | O mesmo |
| Tipo de literais | Texto da lista |
| Interface | Objeto, com os nomes dos campos |
| União | Objeto, com a marca em qualquer posição. O valor da marca escolhe o caso |
| `T[]`, `readonly T[]` | Vetor |
| `Map<string, V>` | Objeto |
| `T \| null` | `T` ou `null` |

- Todos os campos, elementos e casos também precisam cumpri-lo. `Set`, funções, recursos e `Map` com outra chave não cumprem: `T0319`, e a mensagem diz o caminho do campo.
- `Json` aceita também um argumento com `| null`, como `parseJson<u32 | null>`. Por isso, no corpo de uma função genérica, valem as restrições de `Nullable`, e nenhuma operação além das deste documento é permitida.
- Uma interface de outro módulo pode ser lida e escrita, exportada ou não.

### Leitura

- O texto inteiro precisa ser um valor JSON da RFC 8259, em UTF-8 válido e sem BOM. Um `\u` que forma metade de um par é recusado, porque não há como guardá-lo em UTF-8.
- **Campo ausente** é `InvalidJson`, exceto se for opcional (`note?: T`), que vira `null`. Um campo `T | null` sem `?` precisa estar no texto.
- **Campo desconhecido** é ignorado por `parseJson` e recusado por `parseJsonExact`.
- **Campo repetido** em uma interface ou união é recusado. Em um `Map`, vale o último, como no JavaScript.
- Um número que passa do maior `f64` finito é recusado.
- Mais de 1.000 níveis é recusado, sem usar pilha proporcional ao texto.
- O valor criado é novo: tem níveis "sem limite" e nada dele aponta para outro objeto do programa.
- `InvalidJson` traz o primeiro problema, na ordem do texto. Um campo ausente é acusado no `}` do objeto.

### Escrita

- Sem espaços, com os campos na ordem da declaração. Um campo opcional que vale `null` é omitido; um `T | null`, escrito como `null`. Um `Map` segue a ordem da coleção.
- Um `f64` é escrito como em `${}`. `NaN`, infinito, um `string` que não é UTF-8 e mais de 1.000 níveis, o que inclui um ciclo, são `JsonFailed`. O JavaScript escreveria `null` ou trocaria os bytes sem avisar.
- Para todo valor escrito, `parseJson` devolve um valor com o mesmo conteúdo. Só `-0` volta como `0`.

### JSON sem tipo conhecido

```ts
export type JsonValue =
  | { readonly kind: "null" }
  | { readonly kind: "boolean"; readonly value: boolean }
  | { readonly kind: "number"; readonly value: f64; readonly text: string }
  | { readonly kind: "string"; readonly value: string }
  | { readonly kind: "array"; readonly items: JsonValue[] }
  | { readonly kind: "object"; readonly fields: Map<string, JsonValue> };
```

`JsonValue` cumpre `Json` com uma forma própria: `parseJson<JsonValue>` aceita qualquer JSON, e `stringifyJson` o escreve de volta. Também pode ser o tipo de um campo. `text` guarda o número como foi escrito, para não perder dígitos, e é ele que `stringifyJson` usa; se não for um número JSON, `JsonFailed`.

## 9. `std/net`

```ts
export class NetFailed extends Error {
  readonly address: string;
  readonly reason: NetReason;
}

export type NetReason = "nameNotFound" | "refused" | "unreachable" | "addressInUse" | "denied" | "timedOut" | "closed" | "other";
```

| Função ou método | Efeito | Significado |
| --- | --- | --- |
| `connect(options: ConnectOptions): own Connection` | `net.connect` | `ConnectOptions` tem `host: string`, `port: u16` e `timeout?: u32` (30.000), que vale para a conexão e depois para cada espera |
| `listen(options: ListenOptions): own Listener` | `net.listen` | `ListenOptions` tem `port: u16`, `host?: string` (`"127.0.0.1"`) e `timeout?: u32` (30.000), para as conexões aceitas. A porta 0 pede uma livre. Para atender outras máquinas, é preciso escrever `host: "0.0.0.0"` ou `"::"` |
| `listener.accept(): own Connection` | `net.listen` | Espera uma conexão, sem limite de tempo |
| `listener.port(): u16` | | A porta em uso |
| `connection.read(limit: usize): string` | | Espera chegar algo e devolve até `limit` bytes. `""` só quando o outro lado terminou de enviar |
| `connection.write(text: string): void` | | Só volta quando o sistema aceitou tudo |
| `connection.finish(): void` | | Avisa que não enviará mais nada. Ainda é possível ler |
| `connection.peer(): string` | | Endereço e porta do outro lado |

- Todas, exceto `port` e `peer`, lançam `NetFailed`. `read`, `write` e `finish` não têm efeito próprio: só quem tem uma conexão os chama, e obtê-la já exigiu um. Quem recebe uma `ref Connection` mostra isso no tipo.
- Um nome é procurado no arquivo de nomes do sistema e depois nos servidores DNS configurados nele. São tentados todos os endereços encontrados, dentro do mesmo prazo.
- O programa não termina por `SIGPIPE`: escrever em uma conexão fechada é `closed`.
- Não há TLS nesta etapa. Ele vem no Types-7.

## 10. `std/http`

### Tipos

```ts
export type Method = "GET" | "HEAD" | "POST" | "PUT" | "PATCH" | "DELETE" | "OPTIONS";

export interface Header {
  readonly name: string;
  readonly value: string;
}

export interface Request {
  readonly method: Method;
  readonly path: string;                // como veio, sem a consulta: "/users/a%20b"
  readonly query: string;               // sem o "?"
  readonly headers: readonly Header[];  // na ordem em que vieram, com o nome em minúsculas
  readonly body: string;
  readonly peer: string;
}

export interface Response {
  readonly status: u16;
  readonly headers: readonly Header[];
  readonly body: string;
}

export interface ServerControl {
  readonly stop: () => void;
}
```

### A função de resposta

```ts
export function serve<F extends Effect>(
  listener: own Listener,
  options: ServeOptions,
  answer: (request: Request, server: ServerControl) => Response uses F
): void uses net.listen, F;
```

- `answer` recebe a requisição inteira, já conferida, e devolve a resposta. Uma função só com `request` também serve, pela regra de menos parâmetros do Types-2.
- **Erros:** `answer` não lança. Cada erro precisa virar uma resposta, no `catch` do programa. Uma função que lança é `T0302`, e a mensagem diz quais erros faltam tratar. Assim, nenhum vira um 500 sem que alguém tenha decidido isso.
- **Efeitos:** os de `answer` chegam a quem chama `serve`, por `F`, e portanto a `main` e a `types.json`.
- **Só de leitura:** `request` não pode ser alterada. Ela nunca é reaproveitada pelo servidor, então o programa pode guardá-la. A resposta é copiada para o envio antes de outra chamada de `answer`, então o programa pode devolver o mesmo objeto várias vezes.
- **Defeitos** encerram o processo, como em todo programa. O Types-5 resolve isso, como diz o [plano](plano.md#types-5-concorrência-e-rede).
- `server.stop()` faz o servidor parar de aceitar conexões e terminar as respostas em andamento, por até `stopTimeout`. Depois, `serve` volta. Ctrl+C e o pedido de término do sistema fazem o mesmo enquanto `serve` roda; um segundo pedido encerra na hora.

O servidor cuida de muitas conexões ao mesmo tempo, mas chama uma `answer` por vez. Uma que demora atrasa as outras.

### Preparada para o Types-5

A forma acima é a final. No Types-5, `serve` passa a aceitar também uma função `async`, com os mesmos parâmetros, opções e tipos:

```ts
// Types-3 e depois
function answer(request: Request): Response uses fs.read { ... }

// Types-5: a mesma função, que pode esperar sem ocupar a thread
async function answer(request: Request): Promise<Response> uses fs.read, net.connect { ... }
```

Quatro decisões desta etapa evitam que ela mude depois:

- `request` traz o corpo completo e nunca é reaproveitada. Uma resposta que ainda espera não a vê mudar.
- A resposta é um valor devolvido, não um objeto em que se escreve. Não há resposta pela metade nem enviada duas vezes.
- `serve` continua em uma thread. Com várias, a função de resposta só pode capturar o que pode atravessar threads. Exigir isso de `serve` recusaria programas válidos. Por isso o Types-5 usa outra função, `serveThreads`, com os mesmos parâmetros mais a quantidade e os núcleos. Uma função de resposta que não captura nada, como a do exemplo, serve nas três formas sem mudar uma letra.
- Campos novos em `ServeOptions` e `Response` são sempre opcionais. É assim que o envio de uma resposta em partes pode chegar.

### Rotas

Não há uma tabela de rotas. Ela guardaria funções com efeitos diferentes em um só vetor, e o tipo teria de somá-los ou escondê-los. As rotas são código comum, em que cada efeito aparece:

```ts
function answer(request: Request): Response uses fs.read {
  const user = matchPath("/users/:id", request.path);
  if (user !== null) return showUser(user[0]);
  const file = matchPath("/files/*", request.path);
  if (file !== null) return sendFile(file[0]);
  return textResponse(404, "caminho desconhecido");
}
```

| Função | Significado |
| --- | --- |
| `matchPath(pattern: string, path: string): string[] \| null` | `:nome` é um segmento não vazio, e `*`, só no fim, é o resto, talvez vazio. Devolve os valores na ordem, já decodificados. A separação por `/` vem antes da decodificação, então `%2F` nunca cria um segmento. Um modelo sem `/` no início ou com `*` no meio é `D0008` |
| `findHeader(headers: readonly Header[], name: string): string \| null` | O primeiro com aquele nome, sem diferenciar maiúsculas |
| `queryValues(query: string, name: string): string[]` | Todos os valores, decodificados, com `+` como espaço |
| `textResponse(status: u16, text: string): Response` | `text/plain; charset=utf-8` |
| `jsonResponse<T extends Json>(status: u16, value: T): Response throws JsonFailed` | `application/json` |
| `fileResponse(root: string, path: string): Response throws FileFailed uses fs.read` | Um arquivo dentro de `root`, com o tipo dado pela extensão. Se o caminho, depois de resolver `..` e atalhos, sai de `root`, é `outside`. A conferência e a abertura são uma só operação, então um atalho trocado no meio não engana |

### Limites

`ServeOptions` só tem campos opcionais. Todo limite vem ligado, e zero é `D0008`:

| Campo | Padrão | Ao passar |
| --- | --- | --- |
| `targetLimit: usize` | 8 KiB | 414 |
| `headerLimit: usize` | 16 KiB, com até 100 campos | 431 |
| `bodyLimit: usize` | 1 MiB | 413 |
| `memoryLimit: usize` | 256 MiB, somando os corpos em espera | 503 |
| `connectionLimit: u32` | 10.000 | Novas conexões esperam |
| `headerTimeout: u32` | 10.000 | 408, e a conexão fecha |
| `bodyTimeout: u32` | 30.000 | 408, e a conexão fecha |
| `idleTimeout: u32` | 30.000 | A conexão fecha |
| `writeTimeout: u32` | 30.000 sem que o cliente leia nada | A conexão fecha |
| `stopTimeout: u32` | 10.000 | As conexões que restam fecham |

Estas respostas são do servidor, com corpo fixo, e não passam por `answer`.

### Leitura das requisições

HTTP/1.1 e HTTP/1.0, pelas RFCs 9110 e 9112. Onde elas deixam escolher, vale o mais estrito:

- Uma requisição malformada recebe 400, e a conexão fecha. Ela nunca chega a `answer`.
- São malformadas: `LF` sem `CR`, `CR` solto, `NUL`, linha dobrada, espaço antes de `:`, nome ou método com caractere inválido, `Host` ausente em HTTP/1.1 ou repetido, `%` sem dois dígitos hexadecimais e `%00` no alvo.
- **Tamanho do corpo:** `Content-Length` com `Transfer-Encoding`, `Content-Length` repetido, mesmo igual, com sinal, com lista ou que não cabe em `u64`, e `Transfer-Encoding` que não seja exatamente `chunked` são malformados. Também o são em HTTP/1.0, no caso de `Transfer-Encoding`.
- Extensões de bloco são ignoradas e contam em `headerLimit`. Campos depois do último bloco são lidos com as mesmas regras e descartados.
- Um método fora da lista é 501, e outra versão do protocolo, 505. O alvo pode ser um caminho, `*` em `OPTIONS` ou um endereço completo, do qual ficam o caminho e a consulta.
- Requisições enviadas em sequência são respondidas na mesma ordem, uma por vez.
- `Expect: 100-continue` recebe o 100 só depois que os cabeçalhos passam em tudo; se o tamanho declarado excede o limite, recebe logo o 413.

### Envio das respostas

- O servidor acrescenta `Date`, `Content-Length` e `Connection`. O relógio usado em `Date` e nos prazos faz parte de `net.listen`.
- A uma requisição `HEAD`, o corpo não é enviado, mas `Content-Length` diz o tamanho dele. Também não há corpo em 204 e 304.
- Uma resposta que não pode ser escrita com segurança nunca é enviada: `status` fora de 200 a 599, nome ou valor de cabeçalho com caractere inválido, como um `LF` vindo de um dado de fora, ou um cabeçalho que é do servidor, como `Content-Length` e `Transfer-Encoding`. O cliente recebe 500, e a saída de erro, uma linha com o motivo e o caminho pedido, sem os valores.

### Cliente

```ts
export function sendRequest(options: ClientOptions): Response throws NetFailed | InvalidResponse uses net.connect;
```

- `ClientOptions` tem `url: string` e, opcionais, `method: Method` (`"GET"`), `headers: readonly Header[]`, `body: string`, `timeout: u32` (30.000, para a troca inteira) e `bodyLimit: usize` (16 MiB).
- `InvalidResponse` tem `url` e `reason`: endereço inválido ou `https`, resposta malformada, acima do limite ou cabeçalho recusado. Um tempo esgotado é `NetFailed`, com `timedOut`.
- Usa uma conexão por chamada. Não segue redirecionamentos: a resposta 3xx é devolvida, e o programa decide.
- O nome `fetch` fica livre para a versão `async` do Types-5.

## 11. Estouro de pilha

O estouro de pilha passa a ser o defeito `D0007`, com código 101:

```
defect D0007 stack_overflow at tree.ty:14:10
```

- A posição é a do nome da função que não coube na pilha. Em uma recursão entre várias, pode ser qualquer uma delas.
- Vale no Linux, no Windows, em `run` e em toda thread. Como em qualquer defeito, a saída acumulada é enviada.
- O runtime só reconhece o acesso à página de guarda da própria pilha. Outro acesso inválido seria um erro do compilador ou do runtime. Ele continua terminando por sinal, para não ser confundido com um defeito do programa.

## 12. Mensagens de erro

O compilador passa a relatar todos os erros **independentes**, até 100:

- Um erro não causa outro. Uma expressão com erro tem tipo desconhecido, e nada que dependa dela é acusado. Um programa com um só engano recebe um só erro.
- Depois de um erro de sintaxe, a leitura recomeça na próxima declaração do arquivo.
- A ordem é a dos arquivos, como em `signatures`, e depois a da posição. O erro que o Types-2 acusaria está sempre entre eles, com o mesmo código e a mesma posição.
- Se há mais de 100, a última linha diz quantos ficaram de fora. O código de saída não muda.

Uma única correção possível vem em `fix`, no formato de Types-0. O arquivo está em `at` e pode não ser o do erro. A regra é a mesma para todos: aplicá-la elimina aquele erro e não troca o significado de nada que já compilava. A que muda uma assinatura, como a de `T0203`, `T0502` e `T0601`, pode levar o compilador a pedir um ajuste em quem chama, que é outro erro, com a sua própria correção. Além dos que já existem:

| Código | Correção |
| --- | --- |
| `T0102` | O `;` que falta |
| `T0201`, `T0311`, `T0205` | O nome, se só um dos possíveis difere dele por uma letra ou pela ordem de duas |
| `T0201` | O `import`, se nenhum nome é parecido e um só módulo de `std` exporta aquele |
| `T0204` | A extensão, ou as maiúsculas |
| `T0205` | O `export` que falta |
| `T0302` | A conversão entre inteiros, se todo valor cabe, como `u64(x)` com `x: u32` |
| `T0310` | Nenhuma. `!` só trocaria o erro por um defeito |
| `T0501`, `T0503` | Pôr ou tirar `try` |
| `T0502`, `T0601` | Acrescentar à declaração |
| `T0509` | Tirar o `default`, se ele está vazio |

`types check --fix` aplica todas as que não se sobrepõem e confere de novo, até não haver mais. Só grava se o número de erros caiu, e termina com o código de `check`.

## 13. `guide`, `format`, `pack` e `view`

- **`types guide`** imprime o manual da versão, com no máximo 8 mil tokens em `o200k_base`. `types guide std/fs` imprime as assinaturas daquele módulo, com uma linha sobre cada uma. Os dois são gerados dos arquivos do repositório, e todo exemplo deles é compilado e executado na validação.
- **`types format [arquivo.ty ...] [--check]`** reescreve no único estilo, sem opções: dois espaços por nível, `LF`, até 100 colunas, um elemento por linha quando a lista não cabe, com vírgula no fim, e no máximo uma linha em branco seguida. Só mudam espaços, quebras de linha e a vírgula final. `--check` não grava, e sai com 1 se algo mudaria. Um arquivo com erro de sintaxe não é tocado.
- **`types pack`** e **`types view`** escrevem na saída padrão a forma sem formatação e a formatada. Comentários e linhas em branco são mantidos. Para todo arquivo válido, `view` de `pack` é igual a `format`, e as três formas geram binários iguais, a não ser pelas posições dos defeitos.

## 14. `types query` e `types edit`

São os últimos itens da etapa. Servem para ler e alterar uma função sem abrir o arquivo inteiro.

```
types query NOME [arquivo.ty] [--json]
types edit  NOME --expect HASH [arquivo.ty] [--json] < texto
types edit  --batch [arquivo.ty] [--json] < mudanças
```

`NOME` é uma função, tipo, erro, constante ou teste, no projeto da pasta atual ou no programa do arquivo dado. Se há mais de um, a resposta lista `src/a.ty#load` e `src/b.ty#load`, com o código 2, e qualquer um deles serve como nome. `std` pode ser consultada, mas não alterada.

### `query`

```
src/orders.ty:19:1 #9f2c61d04be8a7f3
export function totalOf(order: Order): u32 throws EmptyOrder | Overflow
called by: answer (src/main.ty:16:69), test "soma os itens" (src/orders.ty:30:19)
calls: none
---
export function totalOf(order: Order): u32 throws EmptyOrder | Overflow {
...
```

- A assinatura é a de `signatures`, com os erros e efeitos deduzidos. Um uso como valor aparece em `called by` como `(value)`, porque quem o recebe pode chamá-la.
- O texto vem como está no arquivo, com os comentários logo acima da declaração. O **hash** são os primeiros 16 dígitos hexadecimais do SHA-256 desses bytes.
- Um projeto com erros também pode ser consultado. O que não pôde ser deduzido aparece como `unknown`, nunca é omitido.

### `edit`

O texto novo vem da entrada padrão e substitui a declaração inteira, com os comentários acima dela. Ele pode ter mais de uma declaração, e linhas de `import` no início, que são juntadas às do arquivo. Um texto vazio apaga a declaração.

1. Se o hash não é o atual, nada é gravado, e a resposta traz a versão atual, como em `query`.
2. O projeto inteiro é conferido com a mudança. Se aparece um erro que antes não existia, nada é gravado, e os erros são mostrados. Os que já existiam não impedem a mudança.
3. O arquivo é gravado de uma vez, com um temporário e `rename`. Fora da declaração e dos `import`, nenhum byte muda. Se outro programa alterou o arquivo nesse meio tempo, nada é gravado.
4. A resposta traz o hash novo e a assinatura, e avisa se os erros ou efeitos mudaram.

Mudar uma assinatura costuma exigir mudar quem a chama. `--batch` recebe um objeto JSON por linha, com `name`, `expect` e `text`, e confere todas as mudanças juntas: ou todas valem, ou nenhuma. Os arquivos são trocados um a um no fim, então uma queda de energia nesse instante pode deixar só parte deles trocada. O código de saída é 0 se gravou, 1 se recusou e 2 em erro de uso.

## 15. Códigos

| Código | Nome | Quando |
| --- | --- | --- |
| `T0204` | `module_not_found` | Caminho que não existe, sem extensão, com outras maiúsculas ou fora do projeto |
| `T0205` | `not_exported` | Nome que o módulo não tem ou não exporta |
| `T0420` | `unclosed_file` | Um `FileWriter` que seria fechado sem conferir a gravação |
| `T0511` | `ambiguous_error` | Dois erros diferentes com o mesmo nome na mesma lista |
| `T0602` | `effect_not_allowed` | Efeito de `main` ausente de `types.json` |
| `T0801` | `invalid_manifest` | `types.json` inválido |

| Defeito | Nome |
| --- | --- |
| `D0007` | `stack_overflow` |
| `D0008` | `invalid_argument` |
| `D0009` | `assertion_failed` |

- As posições são: em `T0204`, o texto do caminho; em `T0205`, o nome dentro das chaves; em `T0420`, a instrução ou o `}` por onde se sai, com `related` na declaração; em `T0511`, a chamada, ou o nome em `throws`; em `T0602`, o efeito em `uses`. Em `D0008` e `D0009`, a chamada no código do programa, nunca uma linha de `std`.
- Um defeito dentro de uma função passada a `std` tem a posição de sempre, no código do programa.

### Exemplos recusados

| Trecho | Código |
| --- | --- |
| `import { a } from "./b";` | `T0204` |
| `import { a } from "left-pad";` | `T0204` |
| `import { hidden } from "./b.ty";`, sem `export` | `T0205` |
| `import { a } from "./b.ty"; import { a } from "./c.ty";` | `T0202` |
| `import * as b from "./b.ty";` | `T0102` |
| `const TABLE: u8[] = [1, 2];`, no nível do arquivo | `T0302` |
| `load();`, com `load` importada que lança | `T0501` |
| `paths.map(load);`, com a mesma `load` | `T0501` |
| Uma função exportada que chama `load` com `try` e não declara o erro | `T0502` |
| Um `try` com duas chamadas que lançam `NotFound` de módulos diferentes | `T0511` |
| `rename(ref user, "Eva")`, com `rename(user: User, name: string)` importada | `T0418` |
| `const f = try openRead("a"); const g = () => { print(try f.read(1)); };` | `T0419` |
| `const f = try openRead("a"); free(f); print(try f.read(1));` | `T0412` |
| `function g(): void throws FileFailed uses fs.write { const f = try createFile("a"); try f.write("x"); }` | `T0420` |
| `const list: FileReader[] = [];` | `T0302` |
| `try parseJson<Handler>(text)`, com uma função entre os campos | `T0319` |
| `try parseJson<Map<u32, string>>(text)` | `T0319` |
| `serve(listener, {}, answer)`, com `answer` que lança | `T0302` |
| `function answer(request: Request): Response { request.headers.push(h); ... }` | `T0203` |
| `test("a", () => { print(try readText("a")); });` | `T0601` |

## 16. Compatibilidade

Estas são todas as mudanças que um programa ou teste de Types-2 percebe. Se a implementação achar outra, ela entra nesta lista, com o acordo do coordenador, **antes** de o teste ser mudado.

1. **Texto de mensagem:** as duas recusas de "instrução solta no arquivo" mantêm código e posição. A lista do que é esperado passa a incluir `import` e `test`.
2. **Estouro de pilha:** termina com 101 e uma linha na saída de erro. Antes, terminava por sinal, e o código não era definido.
3. **Mais de um erro:** `check`, `build` e `run` podem escrever mais linhas em um programa com mais de um erro. O que era acusado antes continua na lista, mas pode não ser o primeiro.

Nenhum programa aceito passa a ser recusado. Em especial, `import`, `from`, `as`, `test`, `Json` e os nomes de `std` continuam livres como nomes do programa. O teste fixo com os programas aceitos pela 0.1.0 continua valendo, e a versão que fechar o Types-2 entra nele.

## 17. Fora de Types-3

`struct`, `raw` com ponteiros, threads, `async`, TLS, HTTP/2, UDP, envio de resposta em partes, classes, métodos em interfaces, pacotes, consulta por linha de um editor, `finally` e `unknown`. `finally` faz pouca falta: o que precisa ser desfeito é um `own`, que o compilador fecha.

## 18. Pronto quando

Estas metas foram fixadas antes da implementação e, a partir daí, só podem ficar mais exigentes.

Tudo no Linux e no Windows (Wine), com a validação do repositório:

1. **Compatibilidade:** todos os testes anteriores passam, com as mudanças da seção 16 e nenhuma outra, e o compilador continua compilando a si mesmo com bytes idênticos.
2. **Cobertura:** cada linha das tabelas de funções, métodos, limites e códigos, e cada linha dos exemplos recusados, tem ao menos um teste que a aceita ou recusa, com a posição. Todos os exemplos deste documento são compilados como testes.
3. **Nada se perde entre funções e módulos:** duas verificações, a cada validação.
   - **Divisão sorteada:** programas com várias funções, dos testes e do sorteio, são divididos ao acaso em até oito módulos, também com ciclos, `as` e reexportação. Pelo menos mil divisões dão a mesma saída, as mesmas assinaturas e os mesmos defeitos que o arquivo único. Pelo menos mil programas errados, os mesmos erros.
   - **Tabela completa:** cada forma de passar por uma função (chamada, função como valor, literal, campo com função, genérica com `E` e `F`, reexportação, método de vetor, cada função de `std` que recebe outra, teste e `serve`) é cruzada com um erro sem campos, um com campos, um efeito e um parâmetro só de leitura, no mesmo módulo e em outro. Cada combinação tem um teste aceito e um em que esquecer de tratar é recusado.
4. **Recursos:** em cada programa de teste com recursos, cada operação do sistema é forçada a falhar, uma por vez, e o processo termina sem nenhum arquivo ou conexão aberto a mais e sem falha de gravação perdida. Um programa que abre um milhão de arquivos, um por volta, sem `free`, nunca tem mais de um aberto.
5. **JSON:** `parseJson<JsonValue>` concorda com o Node em todos os arquivos `y_` e `n_` da [JSONTestSuite](https://github.com/nst/JSONTestSuite), e os `i_` seguem a seção 8. Em um milhão de valores sorteados, escrever e ler devolve o mesmo conteúdo, e o Node lê o mesmo, exceto inteiros acima de 2^53, que ele arredonda. No Linux, ler e escrever três arquivos de 10 MB, com tipo conhecido, leva até 2 vezes o tempo do Node.
6. **HTTP:** o servidor passa em todos os [testes de segurança](marco-http.md#segurança) do marco, com a duração de uma hora no lugar de 24. Um conjunto de requisições dá as mesmas respostas inteiro, byte a byte e cortado em pontos sorteados. A velocidade é medida e publicada como intermediária.
7. **Correções:** em 100 programas com um engano cada, escritos antes da medição, há exatamente um erro. Quando há correção, `check --fix` deixa o programa compilando e passando nos testes, em todos os casos. Há correção em pelo menos 60.
8. **Estouro de pilha:** recursão direta, entre funções, com quadros grandes, dentro de um literal, do `sort` e durante uma coleta dá `D0007` em todos os casos, sem término por sinal.
9. **Sorteio:** módulos, recursos, constantes globais e JSON entram no gerador, com pelo menos mil programas por validação e nenhum resultado diferente do esperado.
10. **O compilador é um projeto:** com módulos e `types.json`, e `build.sh` não junta mais arquivos. O tempo para compilar a si mesmo não passa de 1,2 vez o anterior.
11. **Formatação:** `format` aplicado duas vezes dá o mesmo que uma, e as regras da seção 13 valem em todos os arquivos do repositório e do sorteio.
12. **`query` e `edit`:** em 20 mudanças em um projeto próprio, fora das tarefas do teste de agentes e escritas em um commit antes da medição, os tokens lidos para achar e alterar a função são no máximo metade dos que se leem com `grep` e a leitura só do trecho. O número contra a leitura do arquivo inteiro também é publicado. Se a meta não for atingida, os dois comandos saem desta etapa e voltam para o Types-6. Em mil mudanças sorteadas, inclusive com o processo encerrado no meio, um arquivo nunca fica pela metade.
13. **Piloto:** o [piloto de agentes](teste-de-agentes.md#piloto) roda do começo ao fim, se o gasto tiver sido aprovado. Sem aprovação, a etapa termina sem ele, que fica pendente até antes do teste.

### Ordem

Cada parte é um PR que passa sozinho em toda a validação:

1. Módulos, `types.json`, constantes globais e a divisão sorteada, que confere tudo o que vem depois.
2. Todos os erros, correções, estouro de pilha e `types test`.
3. Recursos, arquivos, caminhos, tempo, acaso, ambiente e processos.
4. JSON.
5. Rede e HTTP.
6. O compilador como projeto, compilado pela versão que tem os itens acima.
7. `format`, `pack`, `view` e `guide`.
8. `query` e `edit`, e depois o piloto.
