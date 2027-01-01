# Test with agents

This test decides whether Types meets its goal: to be a language in which AI agents create programs better than in TypeScript, Rust and C. The rules were written on December 24, 2026, before any result existed.

They were written in Portuguese and translated into English on January 1, 2027, without changing any rule, number or task. The [original](https://github.com/Gabuito/types/blob/d3a288150a4f2dd020128ae0accb86ca3c840c67/docs/teste-de-agentes.md) stays in the history.

## Commitments

1. The measures, the limits, the counting and the 100 tasks below do not change after this document enters `main`. There are three exceptions, all before the freeze: making a rule harder for Types; replacing tasks by the [difficulty rule](#difficulty-rule), which does not look at the results of Types; and removing an advantage that Types already had, never a disadvantage, with each case recorded in [Replacements made](#replacements-made).
2. A task is never replaced because Types lacks a feature. If the feature is missing, the language has to gain it.
3. Everything is published, even if Types loses: statements, tests, conversations, solutions, tokens and costs.
4. Whoever writes the `types guide`, the library or the compiler does not use the tasks as an example, test or measure. The guide does not cite any of them. The review of each pull request checks that no new program repeats a task.
5. The list of themes is public, so favoring a theme in the language is possible. For that reason the complete statements and the hidden tests are only opened at the end, and the input data does not appear anywhere before that.

## Freeze

Before the freeze, at least one person with no connection to the project reviews the statements, the hidden tests and the projects of category J, and the opinion is published at the end. Those who make the language cannot be the only ones to write its exam.

Before the first run, a commit records:

- the SHA-256 of a file with the complete statements, the hidden tests, the reference solutions and the program that conducts the test;
- the version of Types, the text of the guide and the versions of Node, TypeScript, Rust and `clang`, which are the most recent stable ones on that day;
- the exact identifier of the three models;
- the seeds that draw the order of the runs and the calculation of the uncertainty, and the program that does that calculation.

The file stays outside the repository until the end and is published with the results. Anyone can check the hash.

The statement fixes the whole output, including the order between threads. Whatever it left open could change between two equal runs, which counts as a defect.

A task is only frozen if it has a reference solution in the four languages that passes all the hidden tests. The statement is the same for all, does not cite a language or a language feature, and defines each format and each error case that the tests demand.

## Models and languages

- **Models:** three, one from Anthropic, one from OpenAI and one from Google. From each one, the most capable model available to the public through the API on the day of the freeze, according to its own documentation, with the default reasoning effort.
- **Languages:** Types, TypeScript on Node, Rust and C, only with the standard library of each one. In C, that includes POSIX. Nothing is downloaded.
- **Compilation:** Types with the default options of `types build`; Node with `tsc --strict` without errors; Rust with `cargo build --release`; C with `clang -std=c17 -D_POSIX_C_SOURCE=200809L -O2 -Wall -ffp-contract=off -pthread`, with `-lm` after the files. TypeScript receives `@types/node`, without which `tsc` does not know Node.

## An attempt

Each combination of task, language and model has **three independent attempts**: 100 × 4 × 3 × 3 = 3,600. An attempt does not see the others.

| Item | Rule |
| --- | --- |
| Tools | Only one: to run a command in a Linux x64 container without internet, with the compiler of the language already installed |
| Initial text | The same for the four languages, changing the name of the language and the sheet |
| Sheet of the language | Folder, versions, commands to compile, run and test. Up to 300 tokens |
| Documentation | Types receives the `types guide`, of up to 8 thousand tokens, in the initial text. The others do not receive a manual, because the models already know them. In all of them, the help and the files installed with the compiler can be consulted |
| Visible tests | Three examples of input and output, in the statement |
| Limit | 60 commands, 60 minutes or 150 thousand generated tokens, whichever comes first. Each command has up to 2 minutes and returns up to 16 KB |
| End | The agent says that it has finished, or a limit is reached. What is in the folder is what counts |
| Human help | None |

If the API or the container fails for a reason unrelated to the agent, the attempt is discarded and repeated, and the discard is published. A wrong answer, a refusal of the model or a limit reached is never repeated.

## Measures

### 1. Tasks solved

An attempt **solves** the task if the solution compiles from scratch with the official command and passes **all** the hidden tests, which are at least 20 per task. Each test compares output, exit code and generated files. The limit is 1 GiB of memory and 10 seconds, or 10 times the time of the reference in C, if that is longer. There is no partial success and no evaluation by opinion.

The result of a language is the percentage of its 900 attempts that solved.

Types and Node bring HTTP and JSON in the standard library; Rust and C do not. For that reason the report publishes the same result, with the same calculation of uncertainty, without the tasks that ask for HTTP or JSON: 12, 13, 18, 19, 83, 85, 86, 88, 89 and 90. If Types wins with them and does not win without them, the announcement has to say so in the same sentence.

### 2. Tokens per solution

Each token counts once, when it enters the conversation: initial text, guide, responses of the commands and everything that the model generates, including reasoning. The count is the one reported by each maker.

At each step, the whole conversation is sent again, and the maker reports the total of the input. Adding up those totals would count the same token many times. Therefore:

- **Input:** the initial text, with sheet and guide, and each command response, measured once by the token counter of the maker.
- **Generation:** the sum of the output tokens reported at each step, with the reasoning.

Example: initial text of 9,000 tokens, with the guide; in the first step, 500 generated and a response of 200; in the second, 300 generated and the end. The attempt counts 9,000 + 500 + 200 + 300 = 10,000.

For each model and language, the tokens of the 300 attempts are added up, including those that failed, and divided by the number of attempts that solved. The measure is the geometric mean, between the three models, of the ratio between Types and TypeScript. If Types does not solve any task with a model, the condition is not met. If only TypeScript does not solve any, the ratio of that model is 1.00, without helping Types.

The cost in money is published, but does not decide.

### 3. Memory and concurrency defects

Every solution in Types that solved the task is run again:

- with the hidden tests and a thousand inputs drawn from them;
- with a collection at each allocation and with a failure at each `alloc`;
- 100 times in the tasks of concurrency and network, with thread switches drawn at random.

What counts as a defect: end by a signal, corrupted memory, `own` memory alive at the end, output that changes between equal runs, and a data race. A defect inside `raw` written by the agent is published, but counted apart. A stack overflow that ends by a signal counts, even without corrupting memory. A code 101 is not a memory defect; if it occurs in a hidden test, the attempt already did not solve.

For comparison, C goes through ASan, UBSan and TSan, and Rust through the same random draws. That is published and does not decide.

### 4. Run time

The tasks that enter are those in which the reference in C takes at least 100 ms in the largest test. The hidden tests include one of those in at least 30 tasks. In each task, the median of the time of the correct solutions in Types and in C is taken, with 10 rounds each, on the same machine. The measure is the geometric mean of the ratio between Types and C. A task without a correct solution in one of the two stays out, and the list is published. With fewer than 20 remaining tasks, the measure counts as not reached.

## Victory

Types wins if **all** the conditions are true:

| Measure | Condition |
| --- | --- |
| Tasks solved | Higher than that of TypeScript, that of Rust and that of C, in the total, each one with a difference above the uncertainty. In addition, higher than that of the three in at least two of the three models |
| Tokens per solution | Ratio against TypeScript of at most 1.00 |
| Memory and concurrency defects | Zero outside `raw` |
| Run time | Ratio against C of at most 1.20 |

The values are compared without rounding. Failing one condition is not winning. There is no partial victory, by category or by model.

### Uncertainty of the success

The calculation is done three times, once for each language compared:

1. For each task, the difference is the percentage of success of Types minus that of the other language, with the nine attempts of each one, three per model.
2. The result is the mean of the differences of the tasks.
3. The tasks are drawn with replacement 100 thousand times, in a number equal to the original, and the mean is redone each time. Each task takes along all its attempts.
4. The 95% interval goes from the 2.5 to the 97.5 percentile of those means.

| Result against a language | When |
| --- | --- |
| Better | The whole interval is above zero |
| Worse | The whole interval is below zero |
| Tie | The interval contains zero |

The condition of success demands “better” against the three. Since all are demanded at the same time, the interval does not need a correction for being three comparisons. The defeat has no correction either: it is enough to be “worse” than one of the three. That makes a defeat by chance a little more likely, and the rule stays that way because the rigor is against Types.

The report uses one of these words, and no other:

- **Victory:** the four conditions were met.
- **Defeat:** Types was worse than some language in success, or failed in tokens, defects or time.
- **Tie:** in the other cases. A tie does not meet the goal.

In a simulation with 60% of success in the other three and a variation between tasks supposed by us, a real advantage of 5 points would beat the three about 22% of the time; of 8 points, 73%; of 10 points, 93%. The test, therefore, only recognizes a clear advantage. With fewer attempts per task, the same simulation recognizes less:

| Attempts per combination | Real advantage of 5 points | 8 points | 10 points | 12 points | 15 points |
| --- | --- | --- | --- | --- | --- |
| Three | 24% | 69% | 93% | 99% | 100% |
| Two | 14% | 57% | 83% | 96% | 100% |
| One | 7% | 37% | 58% | 76% | 95% |

The values are the chance of beating the three in success, in a thousand simulations per cell. For that reason they differ a little from those of the previous sentence.

## If Types does not win

The language can change, and a new test can be done, with these conditions:

- another 100 tasks, with the same division by category, published in a list before being used, with a new pilot and a new freeze;
- the same rules and limits;
- all the previous rounds stay published, and any announcement says how many there were.

## Problems in a task

After the freeze, a task is only annulled if a hidden test contradicts the statement. It leaves for the four languages, with the reason published, and the decision is made by reading only the statement and the test, without looking at which languages failed. With more than five annulled, the whole round is annulled.

## Cost

The test and the pilot use paid APIs, and each budget has to be approved before. The [estimate](plano.md#cost-of-the-test-with-agents) is in the plan, and the pilot measures the real cost per attempt. If the amount does not fit, the number of attempts falls from three to two or one, for all the languages and before the freeze. Tasks, languages and models are not reduced.

## Pilot

In [Types-3](plano.md#types-3-projects-and-tools), from the point that the plan indicates, 20 tasks are done in the four languages, with one attempt per combination and the same rules: 240 attempts. They are two of each category from A to D and three of each one of E, F, G and J, without threads or network.

The tasks of the pilot are not among the 100 and never enter the final test. They have the same expected difficulty: in each category, the median of lines of the reference solution in TypeScript is within 20% of the median in the final list.

The pilot serves to apply the difficulty rule, to find defects in the program that conducts the test, to measure the cost and to show where the agents make mistakes in Types. Its numbers are published, but never count as proof.

### Second pilot

The first pilot has no threads and no network. For that reason, after [Types-5](plano.md#types-5-concurrency-and-network), a second one covers only categories H and I: five tasks of each one, in the four languages, with one attempt per combination, 120 in total. The rules are the same as those of the first.

### Difficulty rule

If the other languages get almost everything right, the test does not separate anything. The rule below is applied by a program that reads only the results of TypeScript, Rust and C. Those of Types stay closed until the decision is in a commit.

1. If **any of the three** solves **80% or more** of its attempts in the pilot, the list is too easy and the replacement is mandatory.
2. Half of the tasks of the categories that that pilot covers are replaced, 40 in the first and 10 in the second: in each category, the five with the smallest reference solution in TypeScript, in lines.
3. Each replacement is from the same category, and its reference in TypeScript has at least twice the lines of the task that leaves. The new list is published.
4. A new pilot, with the same number of tasks, never used before and at the new level, repeats the check. The cycle repeats until the three are below 80%.
5. If **the three** are below 20%, the list is too hard. The replacement is the same in reverse: the five largest of each category leave, and others with at most half of the lines enter.

Between 20% and 80%, nothing changes. The results of Types are never a reason to replace, keep or rewrite a task. Each pilot is published, including those that led to a replacement.

## The 100 tasks

The list below fixes what each program does, and only changes by the [difficulty rule](#difficulty-rule). The other possible change is in [Replacements made](#replacements-made). The complete statement adds formats, error cases and examples, without changing the theme. Unless indicated, the program reads the standard input and writes to the standard output.

### A. Text

1. Group names written in different ways, with accents, abbreviations and swapped letters, by defined rules of similarity.
2. Merge two versions of a text from the common original, marking the conflicts.
3. Show the difference between two texts, line by line, in the unified format.
4. Convert a text with indentation into a numbered tree, with references between sections and a warning of those that do not exist.
5. Convert a subset of Markdown into HTML.
6. Fill text templates with variables, conditions and repetitions.
7. Align a table with columns of different widths and UTF-8 characters.
8. Validate UTF-8 and point out the position of the first invalid byte.
9. Suggest corrections of words by edit distance, from a dictionary.
10. Extract and normalize web addresses from a text.

### B. Data and formats

11. Convert data between the binary format MessagePack and a defined text, with errors that indicate the position.
12. Convert CSV with quotes and line breaks into JSON.
13. Query a JSON by a path with indexes, filters and wildcards.
14. Read a configuration file in the TOML format, in a defined subset.
15. Read XML, in a defined subset, and list the elements with their paths.
16. Join two CSV files by a column, as in a database.
17. Rebuild the state of accounts from a journal of events out of order, with corrections and reversals.
18. Validate JSON against a simple schema and list all the violations.
19. Apply a list of changes to a JSON document and undo them.
20. Summarize a server access log by hour, route and code.

### C. Algorithms and structures

21. Match two groups by the lowest total cost and show the pairs.
22. Execution order of tasks with dependencies, pointing out the cycles.
23. Cache with eviction of the least used item and expiry by time.
24. Long text kept in pieces, with insertion, removal and reading by position, in one million operations.
25. Solve Sudoku, saying whether there are zero, one or several solutions.
26. Assign meetings to rooms, with the smallest number of rooms.
27. Search for several patterns at the same time in a large text.
28. Maximum flow in a network, with the corresponding cut.
29. Queries of sum and update on intervals, with one million operations.
30. Closest points and convex hull in a plane.

### D. Numbers

31. Calculator of integers of arbitrary size, with division and modular power.
32. Solve linear systems and indicate those that do not have a single solution.
33. Simulate a circuit with resistors, capacitors and sources, step by step, with a result exact bit by bit.
34. Calculate installments and interest of a loan in cents, with defined rounding.
35. Fast Fourier transform and multiplication of polynomials.
36. Factor 64-bit integers.
37. Convert values between units, with expressions such as `km/h`.
38. Linear regression with several variables and a measure of error.
39. Dates: difference, addition of months, day of the week and week of the year.
40. Evaluate expressions with exact fractions.

### E. Interpreters and compilers

41. Engine of logic rules, with facts, clauses and variables, that lists the answers in a defined order.
42. Interpreter of a language with objects, prototypes and error handling.
43. Stack machine with calls, from code in text.
44. Assembler and simulator of a CPU with 16 instructions.
45. Type checker of a language with functions and records.
46. Translator of a language with `while` to the stack machine of task 43.
47. SQL queries over CSV: `SELECT`, `WHERE`, `JOIN`, `GROUP BY` and `ORDER BY`.
48. Formatter of a small language, that preserves the comments.
49. Deduce the types of a small functional language, without annotations, and show the most general one of each function.
50. Spreadsheet with formulas, references between cells and detection of cycles.

### F. Files and command line

51. Search for text in a tree of folders, with filters by name.
52. Find repeated files by content.
53. Synchronize two folders, with a mode that only shows what it would do.
54. Pack and extract files in the `tar` format.
55. To-do list on the command line, with a file that is never left half-written.
56. Task runner similar to `make`, that redoes only what is needed.
57. Rename files in bulk by a pattern, without losing any in conflicts.
58. Measure the disk use by folder and show the largest ones.
59. Keep versions of files by hash of the content, with a record and restoration.
60. Sort a file of 200 MB using at most 64 MiB of memory.

### G. Bytes and low level

61. Decompress `gzip` files.
62. Compress and decompress with Huffman codes, in a defined format.
63. Calculate SHA-256 of large files.
64. Read an ELF file and list sections and symbols.
65. Read PNG without interlacing and write it in PPM.
66. Reduce and rotate PPM images.
67. Emulate the CHIP-8 processor and print the screen at the end of N instructions.
68. Simulated memory allocator, with merging of free blocks and a fragmentation report.
69. Encode and decode Base64, Base32 and hexadecimal as a stream.
70. Key and value store in a binary file, that recovers from an interrupted write.

### H. Concurrency

71. Index many files with several threads and answer queries with several words.
72. Bounded queue between producers and consumers, without losing or repeating items.
73. Simulate the diffusion of heat in a grid with several threads, with a result identical to that of a single one.
74. Simultaneous transfers between accounts, with the total conserved.
75. Run tasks with dependencies on a fixed number of threads.
76. Generate an image of the Mandelbrot set in parallel.
77. Count the triangles of a graph with millions of edges, with several threads.
78. Pipeline of three phases, with cancellation when one fails.
79. Shared cache in which each key is calculated only once.
80. Simulate an elevator with simultaneous requests and a record in a defined order.

### I. Services on the local network

The hidden tests are clients and servers on `127.0.0.1`.

81. Relay of connections by the SOCKS5 protocol, with a list of allowed destinations and a time limit.
82. Bulletin board over WebSocket, with reconnection that does not lose or repeat messages.
83. Address shortener with data that survives the restart.
84. Chat room over TCP, with names and private messages.
85. Relay of HTTP requests to several servers, steering away from those that fail.
86. Limit of requests per client, with a sliding window.
87. Key and value server with a subset of the Redis protocol.
88. Page collector that follows links up to a depth, with a limit of connections.
89. Job queue over HTTP, with retries and a delivery deadline.
90. Metrics server that receives, aggregates and exposes values in text.

### J. Maintenance of an existing project

The agent receives a project with several files, equivalent in the four languages, with 800 to 1,500 lines in TypeScript. The hidden tests cover the change and the behavior that already existed.

91. Fix a wrong calculation in a stock system, from a report of a user.
92. Add a progressive discount to a shopping cart.
93. Find and fix a slowness in a text indexer.
94. Change the storage format of an address book, also reading the old files.
95. Add an operator and a function to an interpreter.
96. Make an importer continue after invalid lines and report all of them.
97. Add undo and redo to a command-line text editor.
98. Fix an error that only appears when two operations overlap.
99. Separate a module that mixes reading, rule and output, keeping the defined public interface.
100. Add permissions per user to a document manager.

## Replacements made

These changes use the third exception of the first commitment: removing an advantage that Types already had. They only count before the freeze. The replacement is from the same category, with equal or greater difficulty, has no program in Types and does not appear in the specifications or in the plan. The difficulty is checked when the statements are created: the reference in TypeScript of the replacement has at least as many lines as that of the task that left.

**December 24, 2026, in the commit that added this section.** The fourth commitment forbids using the tasks as an example, test or measure, and we had already done that.

| Task | Before | Now | Where it already appeared |
| --- | --- | --- | --- |
| 1 | Count words and list the most frequent ones, with ties broken alphabetically. | Group names written in different ways, with accents, abbreviations and swapped letters, by defined rules of similarity. | `tests/programs/word-count` |
| 2 | Break paragraphs at a width, justifying the lines. | Merge two versions of a text from the common original, marking the conflicts. | `tests/programs/text-columns` |
| 4 | Search with simple regular expressions: `.`, `*`, `+`, `?`, classes, anchors and groups. | Convert a text with indentation into a numbered tree, with references between sections and a warning of those that do not exist. | `tests/programs/grep` |
| 11 | Read JSON and print it in canonical form, with errors that indicate the position. | Convert data between the binary format MessagePack and a defined text, with errors that indicate the position. | `tests/programs/json-reader` |
| 17 | Group records and calculate sum, mean, median and percentiles. | Rebuild the state of accounts from a journal of events out of order, with corrections and reversals. | Criterion of Types-2 until this record |
| 21 | Shortest path in a graph with weights, with the route. | Match two groups by the lowest total cost and show the pairs. | Criterion of Types-2 until this record |
| 24 | Balanced tree with insertion, removal and query by interval. | Long text kept in pieces, with insertion, removal and reading by position, in one million operations. | `tests/programs/search-tree` |
| 33 | Simulation of bodies with gravity, with a result exact bit by bit. | Simulate a circuit with resistors, capacitors and sources, step by step, with a result exact bit by bit. | `tests/programs/bodies` |
| 41 | Calculator with variables, functions and precedence. | Engine of logic rules, with facts, clauses and variables, that lists the answers in a defined order. | `tests/programs/calculator` and the example of Types-2 |
| 42 | Interpreter of a small Lisp, with functions that capture variables. | Interpreter of a language with objects, prototypes and error handling. | Criterion of Types-2 until this record |
| 49 | Simplify algebraic expressions and calculate derivatives. | Deduce the types of a small functional language, without annotations, and show the most general one of each function. | Criterion of Types-2 until this record |
| 71 | Count words of many files with several threads. | Index many files with several threads and answer queries with several words. | `tests/programs/word-count` |
| 73 | Multiply large matrices with several threads. | Simulate the diffusion of heat in a grid with several threads, with a result identical to that of a single one. | `tests/programs/matmul` |
| 77 | Sort 20 million integers in parallel. | Count the triangles of a graph with millions of edges, with several threads. | `tests/programs/merge-sort` |
| 81 | HTTP server of files, with byte ranges and protection against outside paths. | Relay of connections by the SOCKS5 protocol, with a list of allowed destinations and a time limit. | “File” load of the HTTP milestone |
| 82 | Task API in HTTP and JSON, with validation and pagination. | Bulletin board over WebSocket, with reconnection that does not lose or repeat messages. | “JSON” and “Validation” loads of the HTTP milestone |

**On the same date, command of C.** It was `clang -std=c17 -O2 -Wall`, which hides the promised POSIX functions and does not link the math and thread libraries. The new options only help C.
