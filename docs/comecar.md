# Começar com a Types

Para quem já programou em TypeScript, ou em algo parecido, e quer escrever o primeiro programa. Vale para a versão 0.3.0; para instalar, veja o [README](../README.md#instalar). Tudo o que aparece aqui foi compilado e executado, e o que vem depois de `$` é o comando.

## O primeiro programa

`ola.ty`:

```ts
export function main(): void uses io.out {
  const names = ["Ana", "Rui"];
  for (const name of names) {
    print(`olá, ${name}`);
  }
}
```

```console
$ types run ola.ty
olá, Ana
olá, Rui
```

`main` é onde o programa começa. `uses io.out` diz que ela escreve na saída: uma função exportada declara tudo o que faz fora do programa.

`types build` gera o executável, que não precisa de mais nada para rodar:

```console
$ types build ola.ty -o ola
$ ./ola
olá, Ana
olá, Rui
```

No Windows, use `-o ola.exe`. Com `--target windows-x64` ou `--target linux-x64`, um sistema gera o programa do outro.

## Os números têm tamanho

Não existe `number`. Há `u8`, `u16`, `u32`, `u64` e `usize`, sem sinal, `i8`, `i16`, `i32` e `i64`, com sinal, e `f64`. Nada é convertido sozinho.

`total.ty`:

```ts
export function main(): void uses io.out {
  const count: u32 = 7;
  const total: u64 = count;
  print(total * 2);
}
```

```console
$ types check total.ty
total.ty:3:22: T0302 type_mismatch: found `u32`, expected `u64`
$ types check total.ty --fix
$ types run total.ty
14
```

`check` sem resposta quer dizer que não há erros. `--fix` trocou `count` por `u64(count)`. Ele só aplica uma correção quando ela não muda o resultado do programa; nas outras, o compilador sugere e você decide.

Uma conta que estoura, uma divisão por zero ou um índice fora do vetor param o programa com a posição e o código de saída 101. Isso é um **defeito**, um engano de quem programou, e nenhum `catch` o esconde.

## `null` é a única ausência

Não existe `undefined`. Uma busca que pode não achar devolve `T | null`, e o compilador só deixa usar o valor depois que você trata o `null`.

`contar.ty`:

```ts
export function main(): void uses io.out {
  const counts = new Map<string, u32>();
  for (const word of "sol mar sol".split(" ")) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  for (const [word, count] of counts) {
    print(`${word}: ${count}`);
  }
}
```

```console
$ types run contar.ty
sol: 2
mar: 1
```

## Os erros aparecem na assinatura

Uma função exportada diz em `throws` o que pode lançar. Quem a chama escreve `try`, e o `catch` trata cada erro pelo nome.

`linhas.ty`:

```ts
import { readText } from "std/fs";

function countLines(path: string): usize {
  const text = try readText(path);
  return text.trim().split("\n").length;
}

export function main(): 0 | 1 uses io.out, fs.read {
  try {
    print(try countLines("ola.ty"));
    print(try countLines("nada.ty"));
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "FileFailed":
        print(`${e.path}: ${e.reason}`);
        return 1;
    }
  }
}
```

```console
$ types run linhas.ty
6
nada.ty: notFound
$ types signatures linhas.ty
linhas.ty:3:1: function countLines(path: string): usize throws FileFailed uses fs.read // FileFailed from std/fs
linhas.ty:8:1: export function main(): 0 | 1 uses fs.read, io.out
```

`countLines` não é exportada, então pode deixar os erros e efeitos de fora, e o compilador os deduz. `types signatures` mostra o que ele deduziu.

Se um `case` faltar, o programa não compila. Por isso um erro novo em uma função aparece em todos os lugares que precisam tratá-lo.

## Quem altera o quê

Uma função só altera um argumento marcado com `ref`, na declaração e na chamada. Sem a marca, o compilador recusa a alteração.

`conta.ty`:

```ts
interface Account {
  readonly owner: string;
  balance: u32;
}

function deposit(ref account: Account, amount: u32): void {
  account.balance += amount;
}

export function main(): void uses io.out {
  const account: Account = { owner: "Ana", balance: 10 };
  deposit(ref account, 5);
  print(account.balance);
}
```

```console
$ types run conta.ty
15
```

Ainda há [quatro caminhos raros](https://github.com/Gabuito/types/issues/61) que escapam dessa conferência.

Textos, vetores e objetos são recolhidos sozinhos quando ninguém mais os usa. Arquivos, conexões e blocos de `alloc` têm um dono só (`own`): o compilador recusa o uso depois de fechar e fecha o que você só leu ou esqueceu. Um arquivo em que você escreve pede `closeFile`, porque a última gravação pode falhar. O [manual](../compiler/guide.md#memory) mostra como.

## Um projeto com testes

Um projeto é uma pasta com `types.json`, que diz onde está `main` e lista os efeitos que o programa pode ter. Se o código passar a fazer algo fora da lista, como abrir uma conexão, ele não compila até alguém a aumentar.

`loja/types.json`:

```json
{ "name": "loja", "version": "0.1.0", "main": "src/main.ty", "effects": ["io.err", "net.listen"] }
```

`loja/src/orders.ty`:

```ts
import { assertEqual } from "std/test";

export interface Item {
  readonly name: string;
  readonly price: u32;
  readonly amount: u32;
}

export class EmptyOrder extends Error {}

export function totalOf(items: readonly Item[]): u32 throws EmptyOrder | Overflow {
  if (items.length === 0) throw new EmptyOrder();
  let total: u32 = 0;
  for (const item of items) {
    total = try checked(total + item.price * item.amount);
  }
  return total;
}

test("soma os itens", () => {
  const items: Item[] = [
    { name: "pão", price: 700, amount: 2 },
    { name: "chá", price: 350, amount: 1 },
  ];
  assertEqual(try totalOf(items), 1750);
});
```

`checked` transforma um estouro da conta no erro `Overflow`. Use-o com números que vêm de fora, para que um pedido estranho não pare o programa.

`loja/src/main.ty`:

```ts
import { jsonResponse, Request, Response, serve, simulate, textResponse } from "std/http";
import { parseJson } from "std/json";
import { listen } from "std/net";
import { assert } from "std/test";
import { Item, totalOf } from "./orders.ty";

interface Receipt {
  readonly total: u32;
}

function answer(request: Request): Response {
  if (request.path !== "/orders") return textResponse(404, "caminho desconhecido");
  if (request.method !== "POST") return textResponse(405, "use POST");
  try {
    const receipt: Receipt = { total: try totalOf(try parseJson<Item[]>(request.body)) };
    return try jsonResponse(200, receipt);
  } catch (e) {
    switch (e.kind) {
      case "InvalidJson":
        return textResponse(400, `${e.path}: ${e.reason}`);
      case "EmptyOrder":
        return textResponse(422, "pedido vazio");
      case "Overflow":
        return textResponse(422, "total grande demais");
      case "JsonFailed":
        return textResponse(500, "resposta que não cabe em JSON");
    }
  }
}

export function main(): 0 | 1 uses io.err, net.listen {
  try {
    try serve(try listen({ port: 8080 }), {}, answer);
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "NetFailed":
        writeError(`${e.address}: ${e.reason}\n`);
        return 1;
    }
  }
}

test("responde o total", () => {
  const body = `[{"name":"pão","price":700,"amount":2}]`;
  const said = simulate(
    `POST /orders HTTP/1.1\r\nHost: x\r\nContent-Length: ${body.length}\r\n\r\n${body}`,
    {},
    answer,
  );
  assert(said.endsWith(`{"total":1400}`));
});
```

`simulate` entrega uma requisição a `answer` sem usar a rede, o que serve para testar. Dentro da pasta, `types test` roda os dois testes, cada um em um processo próprio e em ordem sorteada:

```console
$ cd loja
$ types test
passed src/main.ty:44:1 responde o total (3 ms)
passed src/orders.ty:20:1 soma os itens (2 ms)
2 passed, 0 failed, seed 543268971
```

E `types run` inicia o servidor, que atende só este computador até você apertar Ctrl+C:

```sh
types run
curl -d '[{"name":"pão","price":700,"amount":2}]' http://127.0.0.1:8080/orders   # em outro terminal
```

A resposta é `{"total":1400}`. O servidor da 0.3.0 atende uma requisição por vez, em uma thread só, e não tem TLS.

## O que muda para quem vem do TypeScript

| Em TypeScript | Em Types |
| --- | --- |
| `number` | `u32`, `usize`, `i64`, `f64`... |
| `undefined`, `any`, `as` | Não existem. Uma ausência é `null` |
| `a.forEach(f)` | `for (const x of a)`, ou `for (const [i, x] of a.entries())` |
| `a.indexOf(x) === -1` | `a.indexOf(x) === null` |
| `n.toString()` | `` `${n}` `` |
| `Number(text)` | `parse<f64>(text)`, que dá `null` se o texto não é um número |
| `class` com métodos | `interface` e funções. `class` só declara erros |
| `try { f(); } catch { }` | `try { try f(); } catch (e) { switch (e.kind) { ... } }` |
| `console.log(x)` | `print(x)` |
| `text.length` em unidades de UTF-16 | `text.length` em bytes de UTF-8: `"pão".length` é 4 |
| `package.json` e o npm | `types.json` e `std`. Pacotes ainda não existem |

## Depois daqui

- O [manual](../compiler/guide.md), em inglês, passa por toda a linguagem em um texto só. `types guide` o imprime, e `types guide std/http` mostra um módulo da biblioteca.
- As [notas da 0.3.0](versoes/0.3.0.md#limites-conhecidos) dizem os limites desta versão.
- As regras exatas estão em [Types-0](types-0.md), [Types-1](types-1.md), [Types-2](types-2.md) e [Types-3](types-3.md).
