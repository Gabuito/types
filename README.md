# Types

Uma linguagem com a sintaxe do TypeScript que vira um programa nativo, sem máquina virtual nem nada para instalar junto. É feita para agentes de IA e pessoas escreverem o mesmo código: o compilador diz, antes de rodar, que erros cada função pode lançar e que recursos do sistema ela usa.

A versão atual é a [0.3.0](docs/versoes/0.3.0.md), para Linux e Windows x64. **Ainda é uma versão inicial:** até a 1.0, uma versão nova pode quebrar compatibilidade, e as notas de cada uma dizem o que trocar.

`idade.ty`:

```ts
class BadAge extends Error {
  readonly text: string;
}

function parseAge(text: string): u8 throws BadAge {
  const age = parse<u8>(text);
  if (age === null) throw new BadAge({ text });
  return age;
}

export function main(): 0 | 1 uses io.out {
  try {
    print(try parseAge("42"));
    print(try parseAge("300"));
    return 0;
  } catch (e) {
    switch (e.kind) {
      case "BadAge":
        print(`idade inválida: ${e.text}`);
        return 1;
    }
  }
}
```

```console
$ types run idade.ty
42
idade inválida: 300
```

Sem o `try`, sem o `case` ou sem o `uses io.out`, o programa não compila, e a mensagem diz o que falta.

## Instalar

O compilador é um arquivo só. Baixe o do seu sistema na [página da versão mais recente](https://github.com/Gabuito/types/releases/latest), confira a soma em `SHA256SUMS` e ponha-o em uma pasta do `PATH`, com o nome `types`.

No Linux e no WSL:

```sh
version=0.3.0   # a que está na página
curl -LO "https://github.com/Gabuito/types/releases/download/v$version/types-$version-linux-x64"
curl -LO "https://github.com/Gabuito/types/releases/download/v$version/SHA256SUMS"
sha256sum --ignore-missing -c SHA256SUMS
mkdir -p ~/.local/bin
install -m 755 "types-$version-linux-x64" ~/.local/bin/types
```

No Windows, o arquivo termina em `-windows-x64.exe`. Ele não tem assinatura digital, então o sistema pode avisar ao abrir. Antes de usá-lo, leia [o que se sabe do Windows](#windows).

O próximo passo é [Começar com a Types](docs/comecar.md): do primeiro programa a um projeto com testes e um servidor HTTP.

## Comandos

| Comando | O que faz |
| --- | --- |
| `types check programa.ty` | Mostra todos os erros de uma vez. Com `--fix`, aplica as correções seguras |
| `types run programa.ty` | Compila e executa |
| `types build programa.ty -o programa` | Gera o executável. Com `--target windows-x64` ou `linux-x64`, também o do outro sistema |
| `types test` | Executa os testes escritos ao lado do código |
| `types format` | Deixa o código no único estilo |
| `types signatures programa.ty` | Mostra os erros e efeitos de cada função |
| `types guide` | Imprime o manual da linguagem. `types guide std/fs` mostra um módulo da biblioteca |

`types query` e `types edit`, que mostram e trocam uma declaração pelo nome, ainda existem na 0.3.0 e vão sair na 0.4.0. Não conte com eles.

Sem um arquivo, `check`, `run`, `build`, `test` e os outros usam o projeto da pasta, descrito em `types.json`.

## Para um agente de IA

`types guide` é o [manual](compiler/guide.md) escrito para um agente ler antes de programar: curto, em inglês e com cada exemplo testado. Ele vem dentro do compilador, então é sempre o da versão instalada. Com `--json`, as respostas de `check`, `build`, `test` e `signatures` saem em um formato para máquina, e um erro traz a correção quando há uma só.

## O que já existe e o que falta

| Já funciona na 0.3.0 | Ainda é [plano](docs/plano.md) |
| --- | --- |
| Tipos fortes, sem conversão automática nem `any` | `unknown` na fronteira do programa e `any` só ao vivo |
| Erros e efeitos declarados e conferidos | Provas de que o código cumpre um contrato |
| Objetos, vetores, `Map`, `Set`, uniões, genéricos e funções como valores | `struct`, `f32` e `simd` |
| Coletor de lixo, com memória, arquivos e conexões de dono único (`own`) onde você quiser controle | Ponteiros em `raw` e uso de bibliotecas em C |
| Módulos, testes, JSON, arquivos, processos, rede e HTTP | Várias threads, `async`, TLS e pacotes |
| Um servidor HTTP/1.1 de uma thread | O servidor com várias threads, do [marco HTTP](docs/marco-http.md) |
| Linux e Windows x64 | Kernels e drivers sem sistema operacional, GPU |

Os limites conhecidos estão nas [notas da 0.3.0](docs/versoes/0.3.0.md#limites-conhecidos), e o que está em aberto, nas [issues](https://github.com/Gabuito/types/issues).

## Desempenho

Em 21 programas de comparação, no Linux, a 0.3.0 levou em média 0,47 do tempo do Node 22 e 1,14 vez o do C sem otimização (`clang -O0`). **Contra o C otimizado (`clang -O2`), ela perde:** 2,2 vezes o tempo em média, e 5,1 vezes no pior programa. São médias geométricas de 30 rodadas em uma máquina na nuvem, no [registro do commit da versão](https://github.com/Gabuito/types/blob/historico/commits/f2d55df55cb5f65be9e3463b8fe17988441b0254/README.md). As medidas de cada commit da `main` estão em [Resultados e desempenho](../../tree/historico).

## Windows

- **A 0.3.0 não foi testada em um computador real com Windows.** Ela passou nas 79 verificações no Wine e em uma máquina virtual com Windows. Nesta, dois testes do compilador passaram do prazo e só deram certo repetidos sozinhos, como diz a [página da versão](https://github.com/Gabuito/types/releases/tag/v0.3.0).
- **Telas azuis sem causa provada.** Um computador real, com uma versão de testes do Windows 11, teve três enquanto rodava `types run` cerca de 190 vezes seguidas, com a 0.2.0 e versões de desenvolvimento. [O que se sabe](docs/versoes/0.3.0.md#o-que-ainda-não-se-sabe).

## Documentação

| Para | Leia |
| --- | --- |
| Aprender | [Começar com a Types](docs/comecar.md) e o [manual](compiler/guide.md) |
| Passar de uma versão a outra | As notas da [0.3.0](docs/versoes/0.3.0.md), [0.2.1](docs/versoes/0.2.1.md), [0.2.0](docs/versoes/0.2.0.md) e [0.1.0](docs/versoes/0.1.0.md) |
| Conferir uma regra exata | [Types-0](docs/types-0.md), [Types-1](docs/types-1.md), [Types-2](docs/types-2.md) e [Types-3](docs/types-3.md): cada um acrescenta ao anterior, e os quatro juntos são a linguagem de hoje |
| Ver para onde a linguagem vai | A [especificação](docs/especificacao.md) da linguagem completa e o [plano](docs/plano.md) em etapas |
| Saber como ela será julgada | O [teste de agentes](docs/teste-de-agentes.md) contra TypeScript, Rust e C, e o [marco do servidor HTTP](docs/marco-http.md), com as [medidas até aqui](http/README.md) |
| Trabalhar no compilador | [Como é construído e testado](compiler/README.md), e o [contrato](docs/contrato.md) de pastas, validação e versões |

O compilador é escrito na própria Types e compila a si mesmo. Para refazê-lo a partir do código, com os mesmos bytes, veja [como é construído](compiler/README.md#como-é-construído).

## Licença e segurança

[Apache 2.0 com a exceção do LLVM](LICENSE) (`Apache-2.0 WITH LLVM-exception`). Um programa feito em Types não precisa levar a licença da Types junto. Copyright 2026 The Types Authors. Há partes de terceiros, com os [créditos](THIRD-PARTY.md).

Para avisar de uma falha de segurança em particular, veja [SECURITY.md](SECURITY.md).
