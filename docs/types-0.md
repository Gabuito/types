# Types-0

Types-0 é o subconjunto da linguagem que o primeiro compilador entende. Este documento é normativo para o POC: onde ele e [`especificacao.md`](especificacao.md) divergirem, vale este.

Todo programa Types-0 é um programa Types. O que não aparece aqui não existe em Types-0 e deve ser recusado, nunca aceito com outro significado.

> **A partir da 0.3.0,** algumas formas deste documento saem da linguagem, como `number`, `forEach`, `slice(0)` e `readText` sem `import`. A lista e a forma que fica estão em [Types-3](types-3.md#formas-que-saem), que prevalece.

## 1. Texto do programa

- Um programa é um único arquivo `.ty` em UTF-8, sem BOM. Fora de strings e comentários, só ASCII.
- Espaços, tabulações e quebras de linha (`LF` ou `CRLF`) apenas separam símbolos. Ponto e vírgula é obrigatório; não há inserção automática.
- Comentários: `// até o fim da linha` e `/* bloco */`, sem aninhamento.
- Identificadores: `[A-Za-z_$][A-Za-z0-9_$]*`.
- Inteiros: `42`, `1_000`, `0xFF`. Ponto flutuante: `1.5`, `2e10`, `1.5e-3`.
- Strings: aspas duplas, com os escapes `\n`, `\r`, `\t`, `\0`, `\\`, `\"` e `\xNN`.

## 2. Tipos

| Tipo | Descrição |
| --- | --- |
| `i8`, `i16`, `i32`, `i64` | Inteiros com sinal, em complemento de dois |
| `u8`, `u16`, `u32`, `u64`, `usize` | Inteiros sem sinal. `usize` tem 64 bits e é distinto de `u64` |
| `f64` | IEEE 754 de 64 bits. `number` é outro nome do mesmo tipo |
| `boolean` | `true` ou `false` |
| `string` | Sequência imutável de bytes UTF-8. Só nasce de literais |
| `own T[]` | Vetor no heap, com dono único. `T` é numérico ou `boolean` |
| `ref T[]` | Empréstimo exclusivo, para ler e escrever. Só em parâmetros |
| `ref readonly T[]` | Empréstimo compartilhado, só para ler. Só em parâmetros |
| `void` | Só como retorno |

- Não há conversão implícita entre tipos. Os dois lados de um operador têm o mesmo tipo.
- Um literal numérico assume o tipo exigido pelo contexto. Se não couber nele, ou se não houver contexto, é erro de compilação.
  - Em uma conversão como `u64(5)`, o contexto é o tipo de destino. Em um índice e no argumento de `alloc`, é `usize`. Em um operador, é o tipo do outro lado.
  - `print(5)` e `wrap<u8>(300)` não têm contexto: `T0304`.
  - Um literal inteiro pode assumir `f64`. Um literal com ponto ou expoente só pode ser `f64`; em outro contexto, `T0302`.
- `const` e `let` podem omitir o tipo quando o valor inicial o determina.
- `any` é recusado com `T0301`.
- Uma `string` aceita `s.length`, do tipo `usize`, e `s[i]`, do tipo `u8` e só para ler.
- Uma `string` pode ser passada onde se espera `ref readonly u8[]`.

### Conversões

`u64(x)`, `i32(x)`, `f64(x)` e as demais recebem qualquer valor numérico.

- **Inteiro para inteiro:** se o valor não couber, defeito `D0004`.
- **`f64` para inteiro:** trunca em direção a zero. `NaN`, infinito ou valor fora do intervalo causam `D0004`.
- **Inteiro para `f64`:** arredonda para o mais próximo, com empate para o par.
- **`wrap<T>(x)`:** entre inteiros, mantém só os bits baixos e nunca falha.

## 3. Gramática

`{ x }` é zero ou mais, `[ x ]` é opcional, `|` separa alternativas.

```ebnf
program     = { errorDecl | constDecl | function | rawFunction } ;
errorDecl   = "class" IDENT "extends" "Error" "{" "}" ;
constDecl   = "const" IDENT ":" type "=" [ "-" ] literal ";" ;
function    = [ "export" ] "function" IDENT "(" [ params ] ")" ":" returnType
              [ throws ] [ uses ] block ;
params      = param { "," param } ;
param       = IDENT ":" type ;
returnType  = "void" | type | INT { "|" INT } ;
throws      = "throws" IDENT { "|" IDENT } ;
uses        = "uses" effect { "," effect } ;
effect      = IDENT { "." IDENT } ;
type        = scalar | "string" | "own" scalar "[" "]"
            | "ref" [ "readonly" ] scalar "[" "]" ;
scalar      = "i8" | "i16" | "i32" | "i64" | "u8" | "u16" | "u32" | "u64" | "usize" | "f64" | "number" | "boolean" ;

block       = "{" { statement } "}" ;
statement   = block | localDecl ";" | simple ";" | if | while | for
            | "break" ";" | "continue" ";" | "return" [ expr ] ";"
            | "throw" "new" IDENT "(" ")" ";" | tryCatch ;
localDecl   = ( "const" | "let" ) IDENT [ ":" type ] "=" expr ;
simple      = place assignOp expr | place ( "++" | "--" ) | call | "try" call ;
place       = IDENT [ "[" expr "]" ] ;
assignOp    = "=" | "+=" | "-=" | "*=" | "/=" | "%=" | "&=" | "|=" | "^=" | "<<=" | ">>=" ;
if          = "if" "(" expr ")" block [ "else" ( if | block ) ] ;
while       = "while" "(" expr ")" block ;
for         = "for" "(" [ localDecl | simple ] ";" [ expr ] ";" [ simple ] ")" block ;
tryCatch    = "try" block "catch" "(" IDENT ")" "{" switchKind "}" ;
switchKind  = "switch" "(" IDENT "." "kind" ")" "{" { case } "}" ;
case        = "case" STRING ":" { "case" STRING ":" } { statement } ;

expr        = or [ "?" expr ":" expr ] ;
or          = and { "||" and } ;
and         = bitOr { "&&" bitOr } ;
bitOr       = bitXor { "|" bitXor } ;
bitXor      = bitAnd { "^" bitAnd } ;
bitAnd      = equality { "&" equality } ;
equality    = relation { ( "===" | "!==" ) relation } ;
relation    = shift { ( "<" | "<=" | ">" | ">=" ) shift } ;
shift       = sum { ( "<<" | ">>" ) sum } ;
sum         = product { ( "+" | "-" ) product } ;
product     = unary { ( "*" | "/" | "%" ) unary } ;
unary       = ( "-" | "!" | "~" ) unary | "try" call | postfix ;
postfix     = primary [ "[" expr "]" | "." "length" ] ;
primary     = literal | IDENT | call | "(" expr ")" ;
call        = ( IDENT | scalar ) [ "<" scalar ">" ] "(" [ arg { "," arg } ] ")" ;
arg         = "ref" IDENT | expr ;
literal     = INT | FLOAT | STRING | "true" | "false" ;

rawFunction = [ "export" ] "raw" "x64" "function" IDENT "(" [ rawParam { "," rawParam } ] ")"
              ":" scalar "in" REG [ uses ] "{" { rawLine } "}" ;
rawParam    = IDENT ":" scalar "in" REG ;
rawLine     = IDENT ":" | OPCODE [ operand { "," operand } ] ;   (* uma por linha *)
operand     = REG | INT | IDENT ;
```

A precedência é a do TypeScript. Assim, `x & 1 === 1` compara antes de aplicar `&`, o que é erro de tipo; escreva `(x & 1) === 1`.

## 4. Significado

### Avaliação

- Operandos e argumentos são avaliados da esquerda para a direita. `&&`, `||` e `?:` só avaliam o necessário.
- `+`, `-`, `*` e o `-` unário em inteiros causam `D0002` quando o resultado não cabe no tipo. Isso vale também para `++`, `--` e atribuições compostas.
- `/` e `%` em inteiros truncam em direção a zero. Divisor zero causa `D0003`. O menor inteiro dividido por `-1`, com `/` ou `%`, causa `D0002`.
- `<<` descarta os bits que saem. `>>` repete o sinal nos tipos com sinal e insere zeros nos demais. O deslocamento é um inteiro do mesmo tipo do valor; se for negativo ou maior ou igual à largura do tipo, `D0005`.
- Em `f64`, `+`, `-`, `*` e `/` seguem o IEEE 754 e nunca causam defeito. `%` não existe para `f64`. O compilador não reordena nem funde operações.
- `===` e `!==` valem para números e `boolean`, não para `string` nem vetores. Os dois lados têm o mesmo tipo, e nada é convertido para comparar. `==` e `!=` não existem.
- `class Nome extends Error {}` é a única forma de `class` e de `extends`. Não há herança: um erro não é subtipo de outro nem de `Error`, que não é um tipo utilizável, e o `catch` compara só o nome exato.
- O `-` unário não existe para tipos sem sinal.

### Nomes e fluxo

- Funções, erros e constantes globais são visíveis em todo o arquivo, em qualquer ordem.
- As palavras da gramática, os tipos e as funções predefinidas não podem ser redeclarados. As exceções são `length`, `kind` e `x64`: só têm significado próprio depois de um ponto, em `e.kind` e depois de `raw`, e podem ser usadas como nomes. Instruções e registradores também só têm significado em funções `raw x64`. `<` depois de `alloc` ou `wrap` predefinidos sempre abre o tipo; a partir da 0.3.1, se o nome é do programa, `<` compara, ou abre o tipo de uma chamada genérica, como em qualquer outro nome.
- Um `-` logo antes de um literal faz parte dele. Assim, `-128` é um `i8` válido.
- Um nome não pode ser declarado duas vezes no mesmo bloco. Um bloco interno pode reusar um nome externo.
- Todo caminho de uma função que não é `void` termina em `return` ou `throw`. Um `while (true)` ou um `for` sem condição, sem `break` que saia dele, conta como caminho que não continua.
- Um índice pode ter qualquer tipo inteiro sem sinal. Fora de `0 <= i < length`, `D0001`. `length` é `usize`.

### Memória

- `alloc<T>(n)` devolve um `own T[]` com `n` elementos zerados e lança `OutOfMemory`. `n` tem qualquer tipo inteiro sem sinal. Um tamanho total que não caiba em 64 bits também é `OutOfMemory`. `alloc<T>(0)` é válido.
- Uma variável `own` só pode ser `const`. Um parâmetro `own` segue as mesmas regras de uma variável declarada no início da função.
- Ela é **consumida** por `free(x)`, por `return x` ou ao ser passada a um parâmetro `own`. Usá-la depois é erro de compilação.
- Um valor `own` recém-criado por uma chamada só pode iniciar uma `const`, ser devolvido por `return` ou ser passado a um parâmetro `own`. Ignorá-lo, passá-lo a um `ref` ou usá-lo em `?:` é `T0302`. Também são `T0302` um `own` em `let` e `const b = a` com `a` do tipo `own`.
- Em uma chamada, um argumento `own` conta como consumido a partir da sua posição: em `f(a, a.length)`, o segundo uso é `T0411`. Se um argumento seguinte lançar, o compilador libera os `own` já avaliados.
- Passá-la a um parâmetro `ref` a empresta durante a chamada. Na mesma chamada, um vetor emprestado por `ref` não pode aparecer em outro argumento. Por `ref readonly`, os outros argumentos podem lê-lo, como em `a.length` ou `a[0]`, e emprestá-lo por `ref readonly`, mas não consumi-lo nem emprestá-lo por `ref`. A violação é `T0415`.
- **Marca de mutação:** um argumento passado a um parâmetro `ref T[]` leva `ref` também na chamada, como em `try readInput(ref line)`. Depois da marca vem só o nome de uma variável ou parâmetro. Vale para toda função, inclusive as predefinidas, e também ao emprestar adiante um parâmetro `ref`. Um argumento sem marca nunca é alterado pela chamada. Assim, `ref readonly`, `own` e escalares não a levam. Falta de marca é `T0417`; marca onde não cabe, `T0418`.
- Um parâmetro `ref` pode ser emprestado adiante, mas não consumido, devolvido nem guardado. Um `ref readonly` só pode ser emprestado como `ref readonly`.
- Ao sair do escopo por qualquer caminho (`return`, `break`, `continue`, `throw` ou erro propagado), o compilador libera toda variável `own` ainda não consumida, na ordem inversa da declaração.
- Se um ramo de um `if` consome uma variável e o outro não, ela conta como consumida depois da junção, e o compilador a libera no fim do ramo que não a consumiu. Um `if` sem `else` tem um `else` vazio. Ramos que saem da função ou do laço não participam da junção. A mesma regra vale entre os `case` de um `catch` e o bloco `try`.
- Uma variável `own` declarada fora de um laço ou de um bloco `try` não pode ser consumida dentro dele, exceto por um `return x`.

### Erros

- `class Nome extends Error {}` declara um erro. Em Types-0 ele não tem campos nem mensagem. `OutOfMemory`, `ReadFailed`, `InputTooLong`, `WriteFailed` e `RunFailed` são predefinidos.
- O compilador deduz os erros de cada função. Uma função `export` que lança precisa declará-los em `throws`; nas outras a declaração é opcional. Se houver declaração, todo erro que pode sair precisa estar nela.
- A declaração é o contrato: quem chama precisa tratar todos os erros declarados, mesmo que o corpo lance menos. O que foi deduzido só vale para funções sem declaração.
- Toda chamada que pode lançar exige `try` antes dela, inclusive dentro de um bloco `try`. `try` antes de uma chamada que não lança é erro.
- O `switch` do `catch` cobre exatamente os erros que o bloco pode lançar: faltar ou sobrar um é erro, e não há `default`.
- Um `case` com instruções não continua no seguinte. Todo `case` assim, inclusive o último, precisa terminar em `return`, `throw`, `break` ou `continue`. `break` sai do `switch`.

### Efeitos

- As funções predefinidas têm os efeitos das tabelas abaixo; uma função `raw x64` tem os que declara.
- `uses` segue a regra de `throws`: é deduzido, obrigatório em funções `export` e precisa cobrir tudo o que a função chama. Quando declarado, é ele que vale para quem chama.
- Efeitos conhecidos: `io.in`, `io.out`, `io.err`, `os.args`, `fs.read`, `fs.write`, `process.run` e `cpu.sse42`. Um programa que usa `cpu.sse42` verifica a CPU ao iniciar; se ela não tiver o recurso, termina com o código 102.

### Funções predefinidas

| Função | Efeito | Significado |
| --- | --- | --- |
| `alloc<T>(n)` | | Ver Memória |
| `free(x)` | | Libera e consome um `own` |
| `print(x)` | `io.out` | Escreve `x` e um `LF`, também no Windows. `x` é inteiro em decimal, `boolean` ou `string` |
| `write(x)` | `io.out` | O mesmo, sem o `LF` |
| `readInput(into: ref u8[]): usize` | `io.in` | Lê **toda** a entrada que resta, sem conversão, e devolve quantos bytes leu. Lança `ReadFailed`, e `InputTooLong` se ela não couber no vetor |
| `readInputPart(into: ref u8[]): usize` | `io.in` | Lê até encher o vetor **ou** a entrada acabar, e devolve quantos bytes leu. Só um resultado menor que `into.length` indica o fim. Lança `ReadFailed` |
| `sendOutput(data: ref readonly u8[]): void` | `io.out` | Envia o que estava acumulado e depois `data`. Só retorna quando tudo foi aceito pelo sistema. Lança `WriteFailed` |
| `bitsOf(x: f64): u64` | | Os 64 bits de `x`. É a forma de comparar resultados `f64` entre linguagens |

Não há impressão de `f64` em Types-0. A saída pode ser acumulada na memória, mas é enviada antes de o processo terminar, inclusive em um defeito.

**Entrada cortada.** Um programa que lê só o começo da entrada e segue adiante dá um resultado errado sem aviso. Por isso `readInput` nunca devolve uma entrada incompleta: se sobrar um byte, lança `InputTooLong`, e o `try` e o `catch` obrigam a decidir o que fazer. Nesse caso o vetor contém o começo da entrada, e a próxima leitura continua do primeiro byte que não coube. Quem quer ler em partes usa `readInputPart`, em um laço que só termina quando ela devolve menos que o tamanho do vetor. As duas esperam a entrada acabar ou o vetor encher; nenhuma para no fim de uma linha.

### Falha ao gravar a saída

`print`, `write` e `writeOutput` não lançam erro, mas uma saída perdida nunca parece sucesso:

- Se a saída não puder ser gravada, o processo termina com o código **106**, sem executar `catch`, e escreve `output failed` na saída de erro. Isso ocorre quando a falha é percebida: em uma dessas chamadas ou ao enviar o que restou, no fim. Vale também se `main` já devolveu outro código.
- Se quem lia a saída fechou o pipe, como em `programa | head -1`, o código também é 106, mas nada é escrito na saída de erro, porque parar de ler costuma ser intencional. No Linux o programa não é encerrado por `SIGPIPE`.
- Uma gravação parcial ou interrompida por um sinal continua de onde parou e não é falha. Uma saída fechada antes de o programa começar só é falha se houver algo a escrever.
- Um defeito mantém o código 101, mesmo que a saída também falhe.
- `runProgram` envia o que estava acumulado antes de iniciar o outro programa. Se isso falhar, o código é 106 e o programa não é iniciado.

Quem quer tratar a falha usa `try sendOutput(data)`. Se ela lançar, o que não foi enviado é descartado, e a falha conta como tratada: o código de saída é o de `main`, a menos que outra gravação falhe depois. Com um texto vazio, `sendOutput` só envia o que estava acumulado.

Uma falha ao escrever na saída de erro é ignorada, porque não há onde avisar.

### Argumentos, arquivos e processos

Existem para que um compilador de Types possa ser escrito em Types-0.

| Função | Efeito | Significado |
| --- | --- | --- |
| `readArguments(into: ref u8[]): usize` | `os.args` | Copia os argumentos, sem o nome do programa, cada um seguido de um byte zero. Devolve o tamanho total e copia só o que couber |
| `readFile(path: ref readonly u8[], into: ref u8[]): usize` | `fs.read` | Lê um arquivo desde o início. Devolve o tamanho total e copia só o que couber. Lança `ReadFailed`, inclusive se não for um arquivo comum |
| `writeFile(path: ref readonly u8[], data: ref readonly u8[], executable: boolean): void` | `fs.write` | Cria ou substitui um arquivo. `executable` dá permissão de execução no Linux, a quem pode ler, e não tem efeito no Windows. Lança `WriteFailed`, e então o conteúdo do arquivo é indefinido |
| `writeOutput(data: ref readonly u8[]): void` | `io.out` | Escreve os bytes na saída, na ordem de `print` e `write` |
| `writeError(data: ref readonly u8[]): void` | `io.err` | Escreve os bytes na saída de erro, sem acumular |
| `runProgram(image: ref readonly u8[]): void` | `process.run` | Executa um programa, dado pelo conteúdo do arquivo executável. Lança `RunFailed` se ele não puder ser iniciado |

- Para saber o tamanho antes de ler, passe um vetor de tamanho zero: `readFile(path, none)`.
- Um caminho é UTF-8. Se for vazio, tiver um byte zero ou for longo demais para o sistema, a função lança `ReadFailed` ou `WriteFailed`.
- No Windows, os argumentos são separados pelas regras de `CommandLineToArgvW` e convertidos para UTF-8. UTF-16 inválido vira U+FFFD.
- `runProgram` executa em outro processo, nunca dentro do atual: os bytes não têm acesso à memória do programa. O programa executado não recebe argumentos e herda a entrada, as saídas e o ambiente. Em caso de sucesso a função não retorna: o processo atual termina com o código de saída dele. O que já foi escrito na saída é enviado antes.

## 5. Programa principal e códigos de saída

Todo programa tem `export function main()`, sem parâmetros e sem `throws`. O retorno é `void`, que sai com 0, ou uma união de inteiros literais entre 0 e 99, como `0 | 2`. Nesse caso, cada `return` traz um dos literais. Se `main` declara `uses process.run`, os literais 103 e 104 também são aceitos, para que ela possa ser um `types0 run`.

| Código | Quem usa |
| --- | --- |
| 0 a 99 | O programa |
| 101 | Defeito em execução |
| 102 | CPU sem um recurso exigido |
| 103 | `types0 run` com programa que não compila |
| 104 | `types0 run` com recurso não implementado ou limite interno excedido |
| 106 | Saída que não pôde ser gravada |

### Defeitos

Um defeito encerra o processo com o código 101, sem executar `catch`, e escreve uma linha na saída de erro:

```
defect D0001 index_out_of_bounds at primes.ty:12:5
```

| Código | Nome |
| --- | --- |
| `D0001` | `index_out_of_bounds` |
| `D0002` | `integer_overflow` |
| `D0003` | `division_by_zero` |
| `D0004` | `conversion_out_of_range` |
| `D0005` | `shift_out_of_range` |

A posição é a do operador, do `[` ou do nome da conversão. O compilador pode recusar um defeito que ocorreria sempre, mas não é obrigado.

O estouro de pilha encerra o processo pela página de guarda do sistema. Desde Types-3, ele é o defeito [`D0007`](types-3.md#11-estouro-de-pilha). Isso nunca parece sucesso, mas o código de saída não é definido, e a memória nunca é corrompida; por isso, uma função com quadro maior que uma página precisa tocar cada página ao entrar.

## 6. Funções `raw x64`

```ts
raw x64 function crc32cStep(crc: u32 in eax, byte: u8 in dl): u32 in eax
  uses cpu.sse42 {
  crc32 eax, dl
}
```

- Instruções aceitas: `mov`, `add`, `sub`, `and`, `or`, `xor`, `cmp` entre registradores ou com imediato de 32 bits; `shl` e `shr` com imediato; `crc32` com destino `r32` e origem `r8` ou `r32`, ou destino `r64` e origem `r8` ou `r64`; `jmp`, `je`, `jne`, `jb`, `jae` para um rótulo da mesma função.
- Não há acesso à memória, pilha nem chamadas. Em Types-0, portanto, `raw x64` não quebra as garantias de memória.
- Registradores permitidos: `rax`, `rcx`, `rdx`, `r8` a `r11` e suas partes de 32 e 8 bits baixos. São voláteis tanto no Linux quanto no Windows.
- Os bits acima da largura do tipo de um parâmetro são indefinidos na entrada. O retorno é lido só na largura do tipo.
- O fim do corpo devolve o controle; não se escreve `ret`.

## 7. Comando `types0`

```
types0 check arquivo.ty [--json]
types0 build arquivo.ty -o saida [--target linux-x64 | windows-x64] [--debug-alloc] [--json]
types0 run   arquivo.ty [--debug-alloc]
types0 signatures arquivo.ty [--json]
```

- `check` e `build` saem com 0 em sucesso, 1 se o programa tem erro, 2 em erro de uso ou de arquivo e 3 se o programa usa um recurso de Types-0 que o compilador não implementa ou passa de um limite interno dele. `run` sai com o código do programa, ou com 103 ou 104.
- `signatures` sai com os códigos de `check`. Ver [Assinaturas completas](#assinaturas-completas).
- Um programa válido nunca é recusado com 1. Um compilador completo implementa todos os recursos, então só usa 3 e 104 para limites internos, que precisam estar documentados.
- Sem `--target`, vale o sistema em que o compilador roda. O compilador de um sistema gera binários para os dois.
- O mesmo programa e as mesmas opções geram sempre o mesmo binário, byte a byte.

### Mensagens de erro

O compilador pode parar no primeiro erro. As mensagens vão para a saída de erro, como `primes.ty:12:3: T0412 use_after_free: composite`. Com `--json`, vai para a saída padrão um objeto por linha:

```json
{"code":"T0412","at":"primes.ty:12:3","error":"use_after_free","message":"composite"}
```

Linha e coluna começam em 1, e a coluna conta bytes. `code`, `at` e `error` são estáveis e podem ser testados. O texto de `message` pode mudar, mas não o que ele informa. Ele é uma frase curta, em inglês, que diz **qual** nome ou tipo causou o erro e **por que** ele é recusado. Só o nome não basta:

| Código | Precisa informar | Exemplo |
| --- | --- | --- |
| `T0102` | O que foi encontrado e o que era esperado | ``found `}`, expected `;` `` |
| `T0203` | Se o nome é `const`, `ref readonly`, texto ou constante global | `` `text` is `ref readonly`, so it can only be read `` |
| `T0302` | O tipo encontrado e o esperado | ``found `u32`, expected `usize` `` |
| `T0303` | O valor, o tipo e os limites dele | ``300 does not fit in `u8` (0 to 255)`` |
| `T0305` | Quantos argumentos vieram e quantos são precisos | `` `copy` takes 3 arguments, found 2 `` |
| `T0411` a `T0413` | O nome e a linha em que foi consumido | `` `line` was freed on line 11 `` |
| `T0501`, `T0502`, `T0504`, `T0505` | A função, se houver, e os erros | `` `readInput` can throw `InputTooLong`, `ReadFailed` `` |
| `T0601` | A função e o efeito | `` `print` uses `io.out`, which `show` does not declare `` |

Os demais seguem a mesma regra. Quando outra posição ajuda a entender o erro, o objeto traz `related`, com `at` e `message`. Ela é obrigatória em `T0202`, `T0203` e `T0414`, com a declaração do nome, exceto se ele for predefinido, e em `T0411`, `T0412` e `T0413`, com o lugar em que o valor foi consumido:

```json
{"code":"T0203","at":"calc.ty:14:5","error":"assign_to_const","message":"`text` is `ref readonly`, so it can only be read","related":{"at":"calc.ty:9:21","message":"`text` is declared here"}}
```

Quando há uma única correção possível, o objeto traz também `fix`: em `at`, apague `remove` bytes e escreva `insert`. Aplicá-la elimina aquele erro. Em Types-0, só `T0417` e `T0418` a trazem:

```json
{"code":"T0417","at":"sum.ty:9:17","error":"missing_ref","message":"`readInput` may change `line`, so the call must say `ref`","fix":{"at":"sum.ty:9:17","remove":0,"insert":"ref "}}
```

| Código | Nome | Quando |
| --- | --- | --- |
| `T0101` | `invalid_token` | Símbolo, número ou string malformado |
| `T0102` | `syntax_error` | O texto não segue a gramática |
| `T0201` | `unknown_name` | Nome não declarado |
| `T0202` | `duplicate_name` | Nome repetido no mesmo bloco |
| `T0203` | `assign_to_const` | Escrita em `const` ou em `ref readonly` |
| `T0301` | `any_not_allowed` | Uso de `any` |
| `T0302` | `type_mismatch` | Tipos incompatíveis, ou operador inexistente para o tipo |
| `T0303` | `literal_out_of_range` | Literal não cabe no tipo |
| `T0304` | `literal_without_type` | Literal sem contexto que defina o tipo |
| `T0305` | `wrong_arguments` | Número de argumentos errado |
| `T0306` | `missing_return` | Um caminho termina sem `return` |
| `T0307` | `invalid_main` | `main` ausente ou com assinatura inválida |
| `T0308` | `invalid_jump` | `break` ou `continue` fora de lugar |
| `T0411` | `use_after_move` | Uso após passar ou devolver um `own` |
| `T0412` | `use_after_free` | Uso após `free` |
| `T0413` | `double_free` | `free` de um valor já liberado |
| `T0414` | `inconsistent_ownership` | Consumo, dentro de laço ou `try`, de variável declarada fora |
| `T0415` | `borrow_conflict` | O mesmo vetor em um `ref` e em outro argumento |
| `T0416` | `ref_escapes` | `ref` consumido ou devolvido |
| `T0417` | `missing_ref` | Argumento de um parâmetro `ref` sem a marca |
| `T0418` | `unneeded_ref` | Marca em argumento de um parâmetro que não é `ref` |
| `T0501` | `missing_try` | Chamada que lança sem `try` |
| `T0502` | `undeclared_error` | Erro ausente de `throws` |
| `T0503` | `unneeded_try` | `try` em chamada que não lança |
| `T0504` | `catch_not_exhaustive` | Falta um erro no `switch` |
| `T0505` | `catch_unreachable` | `case` de erro que não pode ocorrer |
| `T0506` | `case_fallthrough` | `case` com instruções que continua no seguinte |
| `T0601` | `undeclared_effect` | Efeito ausente de `uses` |
| `T0701` | `invalid_raw` | Instrução, operando ou registrador não aceito |

A posição é a do uso que causou o erro:

- Em `T0413`, é a do segundo `free`.
- Em `T0417`, é o início do argumento. Em `T0418`, é a palavra `ref`, e `remove` a cobre até o nome. Se o argumento de `T0417` está entre parênteses, `remove` cobre o argumento inteiro, e `insert` é `ref` e o nome.
- Em `T0302` por contexto, é o início da expressão. Por operador com lados de tipos diferentes, é o operador.

Outros casos:

- Um literal fora do permitido no retorno de `main` é `T0307`, na posição dele. Um efeito que não existe é `T0201`.
- Declarar um nome igual a uma palavra da gramática é `T0102`. Igual a uma função ou a um erro predefinido, é `T0202`. A partir da 0.3.1, [o nome do programa prevalece](types-3.md#nomes-predefinidos), e cinco palavras da gramática [podem ser nomes](types-3.md#palavras-que-só-valem-no-seu-lugar).
- Um literal que não cabe em nenhum tipo é `T0303`.
- Um retorno como `0 | 2` fora de `main` é `T0302`.

### Assinaturas completas

Uma função interna não precisa declarar erros e efeitos, então o texto dela não conta tudo o que ela pode fazer. `types0 signatures` mostra a assinatura inteira de cada função, com o que foi deduzido, na ordem do arquivo e na saída padrão:

```
calc.ty:31:1: function factor(text: ref readonly u8[], size: usize, at: ref usize[]): i64 throws DivisionByZero | InvalidNumber
calc.ty:80:1: export function main(): 0 | 1 uses io.in, io.out
```

- Cada linha depois da posição é uma assinatura válida em Types. Copiá-la para o código não muda o programa.
- Erros e efeitos aparecem em ordem alfabética. Se a função os declara, aparece o que foi declarado, porque é isso que vale para quem chama.
- Funções predefinidas não aparecem. As `raw x64` aparecem com os registradores.
- Se o programa tem erro, a saída é a de `check`, e nenhuma assinatura é escrita.

Com `--json`, há um objeto por linha. `deduced` lista o que não está escrito no código:

```json
{"function":"factor","at":"calc.ty:31:1","signature":"function factor(text: ref readonly u8[], size: usize, at: ref usize[]): i64 throws DivisionByZero | InvalidNumber","throws":["DivisionByZero","InvalidNumber"],"uses":[],"deduced":["throws"]}
```

### Alocação em teste

Um programa gerado com `--debug-alloc` tem dois comportamentos a mais:

- Se a variável de ambiente `TYPES_FAIL_ALLOC` for `N`, a enésima chamada a `alloc`, contada a partir de 1, lança `OutOfMemory`.
- Ao terminar sem defeito, escreve na saída de erro `alloc live=<bytes> peak=<bytes> count=<chamadas>`. Um programa correto termina com `live=0`. Os bytes são `n` vezes o tamanho de `T`, sem cabeçalho nem arredondamento, para serem iguais nos dois sistemas. Um programa que termina por `runProgram` não escreve essa linha.

## 8. Fora de Types-0

Coletor de lixo, `struct`, classes, interfaces, genéricos, uniões, `null`, `unknown`, funções como valores, módulos, `switch` comum, `async`, `ref` a escalares, `raw` com ponteiros, `throws never`, `checked`, contratos e FFI com C.

## 9. Mudanças

Uma dúvida ou contradição neste texto é um defeito dele. A correção entra no mesmo pull request que muda o compilador ou os testes, ou antes. Códigos de erro e de saída já publicados não mudam de significado.

| Data | Mudança | O que fazer |
| --- | --- | --- |
| 2026-12-24 | A marca `ref` passa a ser obrigatória na chamada | Aplicar o `fix` de cada `T0417`. Vale a partir do pull request que migra o compilador e os testes. A semente, que só compila o compilador, aceita a marca e não a confere |
| 2026-12-24 | Comando `signatures` | Nada |
| 2026-12-24 | `readInput` lê a entrada inteira e lança `InputTooLong`. O comportamento anterior passa a ser `readInputPart` | Tratar o erro novo, ou trocar o nome onde a leitura é em partes |
| 2026-12-24 | Falha ao gravar a saída termina com 106, em vez de ser ignorada | Usar `sendOutput` onde ela deve ser tratada |
| 2026-12-24 | `message` informa o motivo, e há o campo `related` | Nada |

Uma mudança desta tabela vale a partir do pull request que a implementa. Os da entrada, da saída e das mensagens vêm depois do que migra a marca `ref`.
