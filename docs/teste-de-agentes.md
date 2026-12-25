# Teste de agentes

Este teste decide se Types cumpre o objetivo: ser uma linguagem em que agentes de IA criam programas melhor do que em TypeScript, Rust e C. As regras foram escritas em 24 de dezembro de 2026, antes de existir qualquer resultado.

## Compromissos

1. As medidas, os limites, a contagem e as 100 tarefas abaixo não mudam depois que este documento entra na `main`. Há três exceções, todas antes do congelamento: tornar uma regra mais difícil para Types; trocar tarefas pela [regra de dificuldade](#regra-de-dificuldade), que não olha para os resultados de Types; e retirar uma vantagem que Types já teve, nunca uma desvantagem, com cada caso registrado em [Trocas feitas](#trocas-feitas).
2. Uma tarefa nunca é trocada porque Types não tem um recurso. Se falta o recurso, a linguagem precisa ganhá-lo.
3. Tudo é publicado, inclusive se Types perder: enunciados, testes, conversas, soluções, tokens e custos.
4. Quem escreve o `types guide`, a biblioteca ou o compilador não usa as tarefas como exemplo, teste ou medida. O guia não cita nenhuma delas. A revisão de cada pull request confere que nenhum programa novo repete uma tarefa.
5. A lista de temas é pública, então favorecer um tema na linguagem é possível. Por isso os enunciados completos e os testes ocultos só são abertos no fim, e os dados de entrada não aparecem em lugar nenhum antes disso.

## Congelamento

Antes do congelamento, pelo menos uma pessoa sem ligação com o projeto revisa os enunciados, os testes ocultos e os projetos da categoria J, e o parecer é publicado no fim. Quem faz a linguagem não pode ser o único a escrever a prova dela.

Antes da primeira execução, um commit registra:

- o SHA-256 de um arquivo com os enunciados completos, os testes ocultos, as soluções de referência e o programa que conduz o teste;
- a versão de Types, o texto do guia e as versões de Node, TypeScript, Rust e `clang`, que são as estáveis mais recentes naquele dia;
- o identificador exato dos três modelos;
- as sementes que sorteiam a ordem das execuções e o cálculo da incerteza, e o programa que faz esse cálculo.

O arquivo fica fora do repositório até o fim e é publicado com os resultados. Qualquer pessoa pode conferir o hash.

O enunciado fixa toda a saída, inclusive a ordem entre threads. O que ele deixasse livre poderia mudar entre duas execuções iguais, o que conta como defeito.

Uma tarefa só é congelada se tiver uma solução de referência nas quatro linguagens que passe em todos os testes ocultos. O enunciado é o mesmo para todas, não cita linguagem nem recurso de linguagem, e define cada formato e cada caso de erro que os testes cobram.

## Modelos e linguagens

- **Modelos:** três, um da Anthropic, um da OpenAI e um do Google. De cada uma, o modelo mais capaz disponível ao público pela API no dia do congelamento, segundo a própria documentação, com o esforço de raciocínio padrão.
- **Linguagens:** Types, TypeScript no Node, Rust e C, só com a biblioteca padrão de cada uma. Em C, isso inclui POSIX. Nada é baixado.
- **Compilação:** Types com as opções padrão de `types build`; Node com `tsc --strict` sem erros; Rust com `cargo build --release`; C com `clang -std=c17 -D_POSIX_C_SOURCE=200809L -O2 -Wall -ffp-contract=off -pthread`, com `-lm` depois dos arquivos. O TypeScript recebe `@types/node`, sem o qual `tsc` não conhece o Node.

## Uma tentativa

Cada combinação de tarefa, linguagem e modelo tem **três tentativas independentes**: 100 × 4 × 3 × 3 = 3.600. Uma tentativa não vê as outras.

| Item | Regra |
| --- | --- |
| Ferramentas | Uma só: executar um comando em um contêiner Linux x64 sem internet, com o compilador da linguagem já instalado |
| Texto inicial | O mesmo para as quatro linguagens, trocando o nome da linguagem e a ficha |
| Ficha da linguagem | Pasta, versões, comandos de compilar, executar e testar. Até 300 tokens |
| Documentação | Types recebe o `types guide`, de até 8 mil tokens, no texto inicial. As outras não recebem manual, porque os modelos já as conhecem. Em todas, a ajuda e os arquivos instalados com o compilador podem ser consultados |
| Testes visíveis | Três exemplos de entrada e saída, no enunciado |
| Limite | 60 comandos, 60 minutos ou 150 mil tokens gerados, o que vier primeiro. Cada comando tem até 2 minutos e devolve até 16 KB |
| Fim | O agente diz que terminou, ou um limite é atingido. Vale o que está na pasta |
| Ajuda humana | Nenhuma |

Se a API ou o contêiner falhar por motivo alheio ao agente, a tentativa é descartada e repetida, e o descarte é publicado. Uma resposta errada, uma recusa do modelo ou um limite atingido nunca é repetido.

## Medidas

### 1. Tarefas resolvidas

Uma tentativa **resolve** a tarefa se a solução compila do zero com o comando oficial e passa em **todos** os testes ocultos, que são pelo menos 20 por tarefa. Cada teste compara saída, código de saída e arquivos gerados. O limite é de 1 GiB de memória e de 10 segundos, ou 10 vezes o tempo da referência em C, se for maior. Não há acerto parcial nem avaliação por opinião.

O resultado de uma linguagem é a porcentagem das suas 900 tentativas que resolveram.

Types e Node trazem HTTP e JSON na biblioteca padrão; Rust e C, não. Por isso o relatório publica o mesmo resultado, com o mesmo cálculo de incerteza, sem as tarefas que pedem HTTP ou JSON: 12, 13, 18, 19, 83, 85, 86, 88, 89 e 90. Se Types vence com elas e não vence sem elas, o anúncio precisa dizer isso na mesma frase.

### 2. Tokens por solução

Cada token conta uma vez, quando entra na conversa: texto inicial, guia, respostas dos comandos e tudo o que o modelo gera, inclusive raciocínio. A contagem é a informada por cada fabricante.

A cada passo, a conversa inteira é reenviada, e o fabricante informa o total de entrada. Somar esses totais contaria o mesmo token muitas vezes. Por isso:

- **Entrada:** o texto inicial, com ficha e guia, e cada resposta de comando, medidos uma vez pelo contador de tokens do fabricante.
- **Geração:** a soma dos tokens de saída informados em cada passo, com o raciocínio.

Exemplo: texto inicial de 9.000 tokens, com o guia; no primeiro passo, 500 gerados e uma resposta de 200; no segundo, 300 gerados e o fim. A tentativa conta 9.000 + 500 + 200 + 300 = 10.000.

Para cada modelo e linguagem, somam-se os tokens das 300 tentativas, inclusive as que falharam, e divide-se pelo número de tentativas que resolveram. A medida é a média geométrica, entre os três modelos, da razão entre Types e TypeScript. Se Types não resolver nenhuma tarefa com um modelo, a condição não é cumprida. Se só o TypeScript não resolver nenhuma, a razão daquele modelo vale 1,00, sem ajudar Types.

O custo em dinheiro é publicado, mas não decide.

### 3. Defeitos de memória e concorrência

Toda solução em Types que resolveu a tarefa é executada de novo:

- com os testes ocultos e mil entradas sorteadas a partir deles;
- com coleta a cada alocação e com falha em cada `alloc`;
- 100 vezes nas tarefas de concorrência e rede, com trocas de thread sorteadas.

Conta como defeito: término por sinal, memória corrompida, memória `own` viva no fim, saída que muda entre execuções iguais e corrida de dados. Um defeito dentro de `raw` escrito pelo agente é publicado, mas contado à parte. O estouro de pilha que termina por sinal conta, mesmo sem corromper a memória. Um código 101 não é defeito de memória; se ocorrer em um teste oculto, a tentativa já não resolveu.

Para comparação, C passa por ASan, UBSan e TSan e Rust pelos mesmos sorteios. Isso é publicado e não decide.

### 4. Tempo de execução

Entram as tarefas em que a referência em C leva pelo menos 100 ms no maior teste. Os testes ocultos incluem um desses em pelo menos 30 tarefas. Em cada tarefa, toma-se a mediana do tempo das soluções corretas em Types e em C, com 10 rodadas cada, na mesma máquina. A medida é a média geométrica da razão entre Types e C. Uma tarefa sem solução correta em uma das duas fica fora, e a lista é publicada. Com menos de 20 tarefas restantes, a medida conta como não atingida.

## Vitória

Types vence se **todas** as condições forem verdadeiras:

| Medida | Condição |
| --- | --- |
| Tarefas resolvidas | Maior que a de TypeScript, a de Rust e a de C, no total, cada uma com diferença acima da incerteza. Além disso, maior que a das três em pelo menos dois dos três modelos |
| Tokens por solução | Razão contra TypeScript de no máximo 1,00 |
| Defeitos de memória e concorrência | Zero fora de `raw` |
| Tempo de execução | Razão contra C de no máximo 1,20 |

Os valores são comparados sem arredondar. Falhar em uma condição é não vencer. Não existe vitória parcial, por categoria ou por modelo.

### Incerteza do acerto

O cálculo é feito três vezes, uma para cada linguagem comparada:

1. Para cada tarefa, a diferença é a porcentagem de acerto de Types menos a da outra linguagem, com as nove tentativas de cada uma, três por modelo.
2. O resultado é a média das diferenças das tarefas.
3. As tarefas são sorteadas com reposição 100 mil vezes, em quantidade igual à original, e a média é refeita a cada vez. Cada tarefa leva junto todas as suas tentativas.
4. O intervalo de 95% vai do percentil 2,5 ao 97,5 dessas médias.

| Resultado contra uma linguagem | Quando |
| --- | --- |
| Melhor | O intervalo inteiro está acima de zero |
| Pior | O intervalo inteiro está abaixo de zero |
| Empate | O intervalo contém zero |

A condição de acerto exige “melhor” contra as três. Como todas são exigidas ao mesmo tempo, o intervalo não precisa de correção por serem três comparações. A derrota também não tem correção: basta ser “pior” que uma das três. Isso torna uma derrota por acaso um pouco mais provável, e a regra fica assim porque o rigor é contra Types.

O relatório usa uma destas palavras, e nenhuma outra:

- **Vitória:** as quatro condições foram cumpridas.
- **Derrota:** Types foi pior que alguma linguagem no acerto, ou falhou em tokens, defeitos ou tempo.
- **Empate:** nos demais casos. Empate não cumpre o objetivo.

Em uma simulação com 60% de acerto nas outras três e variação entre tarefas suposta por nós, uma vantagem real de 5 pontos venceria as três em cerca de 22% das vezes; de 8 pontos, em 73%; de 10 pontos, em 93%. O teste, portanto, só reconhece uma vantagem clara. Com menos tentativas por tarefa, a mesma simulação reconhece menos:

| Tentativas por combinação | Vantagem real de 5 pontos | 8 pontos | 10 pontos | 12 pontos | 15 pontos |
| --- | --- | --- | --- | --- | --- |
| Três | 24% | 69% | 93% | 99% | 100% |
| Duas | 14% | 57% | 83% | 96% | 100% |
| Uma | 7% | 37% | 58% | 76% | 95% |

Os valores são a chance de vencer as três no acerto, em mil simulações por célula. Por isso diferem um pouco dos da frase anterior.

## Se Types não vencer

A linguagem pode mudar, e um novo teste pode ser feito, com estas condições:

- outras 100 tarefas, com a mesma divisão por categoria, publicadas em lista antes de serem usadas, com novo piloto e novo congelamento;
- as mesmas regras e limites;
- todas as rodadas anteriores continuam publicadas, e qualquer anúncio diz quantas houve.

## Problemas em uma tarefa

Depois do congelamento, uma tarefa só é anulada se um teste oculto contradiz o enunciado. Ela sai para as quatro linguagens, com o motivo publicado, e a decisão é tomada lendo só o enunciado e o teste, sem olhar que linguagens falharam. Com mais de cinco anuladas, a rodada inteira é anulada.

## Custo

O teste e o piloto usam APIs pagas, e cada orçamento precisa ser aprovado antes. A [estimativa](plano.md#cost-of-the-test-with-agents) está no plano, e o piloto mede o custo real por tentativa. Se o valor não couber, o número de tentativas cai de três para duas ou uma, para todas as linguagens e antes do congelamento. Tarefas, linguagens e modelos não são reduzidos.

## Piloto

No [Types-3](plano.md#types-3-projects-and-tools), a partir do ponto que o plano indica, 20 tarefas são feitas nas quatro linguagens, com uma tentativa por combinação e as mesmas regras: 240 tentativas. São duas de cada categoria de A a D e três de cada uma de E, F, G e J, sem threads nem rede.

As tarefas do piloto não estão entre as 100 e nunca entram no teste final. Elas têm a mesma dificuldade esperada: em cada categoria, a mediana de linhas da solução de referência em TypeScript fica a até 20% da mediana na lista final.

O piloto serve para aplicar a regra de dificuldade, achar defeitos no programa que conduz o teste, medir o custo e mostrar onde os agentes erram em Types. Seus números são publicados, mas nunca contam como prova.

### Segundo piloto

O primeiro piloto não tem threads nem rede. Por isso, depois do [Types-5](plano.md#types-5-concurrency-and-network), um segundo cobre só as categorias H e I: cinco tarefas de cada uma, nas quatro linguagens, com uma tentativa por combinação, 120 no total. As regras são as mesmas do primeiro.

### Regra de dificuldade

Se as outras linguagens acertam quase tudo, o teste não separa nada. A regra abaixo é aplicada por um programa que lê só os resultados de TypeScript, Rust e C. Os de Types ficam fechados até a decisão estar em um commit.

1. Se **qualquer uma das três** resolver **80% ou mais** das suas tentativas no piloto, a lista está fácil demais e a troca é obrigatória.
2. Trocam-se metade das tarefas das categorias que aquele piloto cobre, 40 no primeiro e 10 no segundo: em cada categoria, as cinco com a menor solução de referência em TypeScript, em linhas.
3. Cada substituta é da mesma categoria, e sua referência em TypeScript tem pelo menos o dobro das linhas da tarefa que sai. A nova lista é publicada.
4. Um novo piloto, com o mesmo número de tarefas, inéditas e no novo nível, repete a verificação. O ciclo se repete até as três ficarem abaixo de 80%.
5. Se **as três** ficarem abaixo de 20%, a lista está difícil demais. A troca é a mesma ao contrário: saem as cinco maiores de cada categoria e entram outras com no máximo metade das linhas.

Entre 20% e 80%, nada muda. Os resultados de Types nunca são motivo para trocar, manter ou reescrever uma tarefa. Cada piloto é publicado, inclusive os que levaram a uma troca.

## As 100 tarefas

A lista abaixo fixa o que cada programa faz, e só muda pela [regra de dificuldade](#regra-de-dificuldade). A outra mudança possível está em [Trocas feitas](#trocas-feitas). O enunciado completo acrescenta formatos, casos de erro e exemplos, sem mudar o tema. Salvo indicação, o programa lê a entrada padrão e escreve na saída padrão.

### A. Texto

1. Agrupar nomes escritos de formas diferentes, com acentos, abreviações e trocas de letras, por regras de semelhança definidas.
2. Juntar duas versões de um texto a partir do original comum, marcando os conflitos.
3. Mostrar a diferença entre dois textos, linha a linha, no formato unificado.
4. Converter um texto com indentação em uma árvore numerada, com referências entre seções e aviso das que não existem.
5. Converter um subconjunto de Markdown em HTML.
6. Preencher modelos de texto com variáveis, condições e repetições.
7. Alinhar uma tabela com colunas de larguras diferentes e caracteres UTF-8.
8. Validar UTF-8 e apontar a posição do primeiro byte inválido.
9. Sugerir correções de palavras por distância de edição, a partir de um dicionário.
10. Extrair e normalizar endereços web de um texto.

### B. Dados e formatos

11. Converter dados entre o formato binário MessagePack e um texto definido, com erros que indicam a posição.
12. Converter CSV com aspas e quebras de linha em JSON.
13. Consultar um JSON por um caminho com índices, filtros e curingas.
14. Ler um arquivo de configuração no formato TOML, em um subconjunto definido.
15. Ler XML, em um subconjunto definido, e listar os elementos com seus caminhos.
16. Juntar dois arquivos CSV por uma coluna, como em um banco de dados.
17. Reconstruir o estado de contas a partir de um diário de eventos fora de ordem, com correções e estornos.
18. Validar JSON contra um esquema simples e listar todas as violações.
19. Aplicar uma lista de alterações a um documento JSON e desfazê-las.
20. Resumir um registro de acessos de servidor por hora, rota e código.

### C. Algoritmos e estruturas

21. Emparelhar dois grupos pelo menor custo total e mostrar os pares.
22. Ordem de execução de tarefas com dependências, apontando os ciclos.
23. Cache com descarte do item menos usado e validade por tempo.
24. Texto longo guardado em pedaços, com inserção, remoção e leitura por posição, em um milhão de operações.
25. Resolver Sudoku, dizendo se há zero, uma ou várias soluções.
26. Alocar reuniões em salas, com o menor número de salas.
27. Busca de vários padrões ao mesmo tempo em um texto grande.
28. Fluxo máximo em uma rede, com o corte correspondente.
29. Consultas de soma e atualização em intervalos, com um milhão de operações.
30. Pontos mais próximos e envoltória convexa em um plano.

### D. Números

31. Calculadora de inteiros de tamanho arbitrário, com divisão e potência modular.
32. Resolver sistemas lineares e indicar os que não têm solução única.
33. Simular um circuito com resistores, capacitores e fontes, passo a passo, com resultado exato bit a bit.
34. Calcular parcelas e juros de um empréstimo em centavos, com arredondamento definido.
35. Transformada rápida de Fourier e multiplicação de polinômios.
36. Fatorar inteiros de 64 bits.
37. Converter valores entre unidades, com expressões como `km/h`.
38. Regressão linear com várias variáveis e medida de erro.
39. Datas: diferença, soma de meses, dia da semana e semana do ano.
40. Avaliar expressões com frações exatas.

### E. Interpretadores e compiladores

41. Motor de regras lógicas, com fatos, cláusulas e variáveis, que lista as respostas em ordem definida.
42. Interpretador de uma linguagem com objetos, protótipos e tratamento de erros.
43. Máquina de pilha com chamadas, a partir de código em texto.
44. Montador e simulador de uma CPU de 16 instruções.
45. Verificador de tipos de uma linguagem com funções e registros.
46. Tradutor de uma linguagem com `while` para a máquina de pilha da tarefa 43.
47. Consultas SQL sobre CSV: `SELECT`, `WHERE`, `JOIN`, `GROUP BY` e `ORDER BY`.
48. Formatador de uma linguagem pequena, que preserva os comentários.
49. Deduzir os tipos de uma linguagem funcional pequena, sem anotações, e mostrar o mais geral de cada função.
50. Planilha com fórmulas, referências entre células e detecção de ciclos.

### F. Arquivos e linha de comando

51. Procurar texto em uma árvore de pastas, com filtros por nome.
52. Encontrar arquivos repetidos pelo conteúdo.
53. Sincronizar duas pastas, com modo que só mostra o que faria.
54. Empacotar e extrair arquivos no formato `tar`.
55. Lista de tarefas em linha de comando, com arquivo que nunca fica pela metade.
56. Executor de tarefas parecido com o `make`, que refaz só o necessário.
57. Renomear arquivos em lote por um padrão, sem perder nenhum em conflitos.
58. Medir o uso de disco por pasta e mostrar as maiores.
59. Guardar versões de arquivos por hash do conteúdo, com registro e restauração.
60. Ordenar um arquivo de 200 MB usando no máximo 64 MiB de memória.

### G. Bytes e baixo nível

61. Descompactar arquivos `gzip`.
62. Compactar e descompactar com códigos de Huffman, em um formato definido.
63. Calcular SHA-256 de arquivos grandes.
64. Ler um arquivo ELF e listar seções e símbolos.
65. Ler PNG sem entrelaçamento e gravar em PPM.
66. Reduzir e girar imagens PPM.
67. Emular o processador CHIP-8 e imprimir a tela ao fim de N instruções.
68. Alocador de memória simulado, com fusão de blocos livres e relatório de fragmentação.
69. Codificar e decodificar Base64, Base32 e hexadecimal em fluxo.
70. Banco de chave e valor em um arquivo binário, que se recupera de uma gravação interrompida.

### H. Concorrência

71. Indexar muitos arquivos com várias threads e responder a consultas com várias palavras.
72. Fila limitada entre produtores e consumidores, sem perder nem repetir itens.
73. Simular a difusão de calor em uma grade com várias threads, com resultado idêntico ao de uma só.
74. Transferências simultâneas entre contas, com o total conservado.
75. Executar tarefas com dependências em um número fixo de threads.
76. Gerar uma imagem do conjunto de Mandelbrot em paralelo.
77. Contar os triângulos de um grafo com milhões de arestas, com várias threads.
78. Pipeline de três fases, com cancelamento quando uma falha.
79. Cache compartilhado em que cada chave é calculada uma única vez.
80. Simular um elevador com pedidos simultâneos e registro em ordem definida.

### I. Serviços em rede local

Os testes ocultos são clientes e servidores em `127.0.0.1`.

81. Repasse de conexões pelo protocolo SOCKS5, com lista de destinos permitidos e limite de tempo.
82. Quadro de avisos por WebSocket, com reconexão que não perde nem repete mensagens.
83. Encurtador de endereços com dados que sobrevivem ao reinício.
84. Sala de conversa por TCP, com nomes e mensagens privadas.
85. Repasse de pedidos HTTP a vários servidores, com desvio dos que falham.
86. Limite de pedidos por cliente, com janela deslizante.
87. Servidor de chave e valor com um subconjunto do protocolo do Redis.
88. Coletor de páginas que segue links até uma profundidade, com limite de conexões.
89. Fila de trabalhos por HTTP, com novas tentativas e prazo de entrega.
90. Servidor de métricas que recebe, agrega e expõe valores em texto.

### J. Manutenção de um projeto existente

O agente recebe um projeto com vários arquivos, equivalente nas quatro linguagens, com 800 a 1.500 linhas em TypeScript. Os testes ocultos cobrem a mudança e o comportamento que já existia.

91. Corrigir um cálculo errado em um sistema de estoque, a partir de um relato de usuário.
92. Acrescentar desconto progressivo a um carrinho de compras.
93. Achar e corrigir uma lentidão em um indexador de texto.
94. Trocar o formato de gravação de uma agenda, lendo também os arquivos antigos.
95. Acrescentar um operador e uma função a um interpretador.
96. Fazer um importador continuar após linhas inválidas e relatar todas.
97. Acrescentar desfazer e refazer a um editor de texto em linha de comando.
98. Corrigir um erro que só aparece quando duas operações se sobrepõem.
99. Separar um módulo que mistura leitura, regra e saída, mantendo a interface pública definida.
100. Acrescentar permissões por usuário a um gerenciador de documentos.

## Trocas feitas

Estas mudanças usam a terceira exceção do primeiro compromisso: retirar uma vantagem que Types já teve. Só valem antes do congelamento. A substituta é da mesma categoria, com dificuldade igual ou maior, não tem programa em Types e não aparece nas especificações nem no plano. A dificuldade é conferida na criação dos enunciados: a referência em TypeScript da substituta tem pelo menos tantas linhas quanto a da tarefa que saiu.

**24 de dezembro de 2026, no commit que acrescentou esta seção.** O quarto compromisso proíbe usar as tarefas como exemplo, teste ou medida, e nós já havíamos feito isso.

| Tarefa | Antes | Agora | Onde já aparecia |
| --- | --- | --- | --- |
| 1 | Contar palavras e listar as mais frequentes, com desempate alfabético. | Agrupar nomes escritos de formas diferentes, com acentos, abreviações e trocas de letras, por regras de semelhança definidas. | `tests/programs/word-count` |
| 2 | Quebrar parágrafos em uma largura, justificando as linhas. | Juntar duas versões de um texto a partir do original comum, marcando os conflitos. | `tests/programs/text-columns` |
| 4 | Procurar com expressões regulares simples: `.`, `*`, `+`, `?`, classes, âncoras e grupos. | Converter um texto com indentação em uma árvore numerada, com referências entre seções e aviso das que não existem. | `tests/programs/grep` |
| 11 | Ler JSON e imprimi-lo em forma canônica, com erros que indicam a posição. | Converter dados entre o formato binário MessagePack e um texto definido, com erros que indicam a posição. | `tests/programs/json-reader` |
| 17 | Agrupar registros e calcular soma, média, mediana e percentis. | Reconstruir o estado de contas a partir de um diário de eventos fora de ordem, com correções e estornos. | Critério do Types-2 até este registro |
| 21 | Menor caminho em um grafo com pesos, com o trajeto. | Emparelhar dois grupos pelo menor custo total e mostrar os pares. | Critério do Types-2 até este registro |
| 24 | Árvore balanceada com inserção, remoção e consulta por intervalo. | Texto longo guardado em pedaços, com inserção, remoção e leitura por posição, em um milhão de operações. | `tests/programs/search-tree` |
| 33 | Simulação de corpos com gravidade, com resultado exato bit a bit. | Simular um circuito com resistores, capacitores e fontes, passo a passo, com resultado exato bit a bit. | `tests/programs/bodies` |
| 41 | Calculadora com variáveis, funções e precedência. | Motor de regras lógicas, com fatos, cláusulas e variáveis, que lista as respostas em ordem definida. | `tests/programs/calculator` e o exemplo do Types-2 |
| 42 | Interpretador de um Lisp pequeno, com funções que capturam variáveis. | Interpretador de uma linguagem com objetos, protótipos e tratamento de erros. | Critério do Types-2 até este registro |
| 49 | Simplificar expressões algébricas e calcular derivadas. | Deduzir os tipos de uma linguagem funcional pequena, sem anotações, e mostrar o mais geral de cada função. | Critério do Types-2 até este registro |
| 71 | Contar palavras de muitos arquivos com várias threads. | Indexar muitos arquivos com várias threads e responder a consultas com várias palavras. | `tests/programs/word-count` |
| 73 | Multiplicar matrizes grandes com várias threads. | Simular a difusão de calor em uma grade com várias threads, com resultado idêntico ao de uma só. | `tests/programs/matmul` |
| 77 | Ordenar 20 milhões de inteiros em paralelo. | Contar os triângulos de um grafo com milhões de arestas, com várias threads. | `tests/programs/merge-sort` |
| 81 | Servidor HTTP de arquivos, com intervalos de bytes e proteção contra caminhos externos. | Repasse de conexões pelo protocolo SOCKS5, com lista de destinos permitidos e limite de tempo. | Carga “Arquivo” do marco HTTP |
| 82 | API de tarefas em HTTP e JSON, com validação e paginação. | Quadro de avisos por WebSocket, com reconexão que não perde nem repete mensagens. | Cargas “JSON” e “Validação” do marco HTTP |

**Na mesma data, comando do C.** Era `clang -std=c17 -O2 -Wall`, que esconde as funções POSIX prometidas e não liga as bibliotecas de matemática e de threads. As opções novas só ajudam o C.
