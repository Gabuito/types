// Os testes do compilador que também rodam no Windows, fora do host da sessão.

// Os que compare.ts roda na pasta montada por kit.ts.
export const compilerTests = [["programs"], ["host", "--partial"], ["fuzz", "--seed", "1", "--count", "300"],
  ["fuzz-managed", "--seed", "1", "--count", "300"], ["numbers"], ["collector"],
  ["images"], ["methods"], ["collections", "--thousands", "100"], ["fuzz-passing", "--seed", "1", "--count", "300"],
  ["docs"], ["unused", "--seed", "1", "--count", "300"],
  ["library"], ["modules"], ["passages"], ["split", "--seed", "1", "--count", "300"]];

// Os grupos da passada no GitHub, um por máquina; "comparison" é compare.ts.
export const groups: Record<string, string[][]> = {
  comparison: [],
  compiler: compilerTests,
  system: [["std"], ["std", "--collect"], ["process"], ["net", "--collect"], ["http", "--collect"],
    ["json", "--collect", "--seed", "1", "--count", "1000"], ["overflow", "--seed", "1"], ["memory"],
    ["watch", "--seed", "1", "--count", "250", "--probe", "out/windows/watch.exe"],
    ["watch", "--collect", "--only", "sorteio", "--seed", "101", "--count", "60"], ["costs"], ["audit"],
    ["threads", "--cases"], ["locks", "--real", "--seconds", "20"], ["areas", "--seed", "71", "--count", "1000", "--every", "50"], ["outside"]],
  generated: [["called", "--seed", "1", "--count", "300"], ["loops", "--seed", "1", "--count", "40"],
    ["places", "--seed", "1", "--count", "200"], ["bounds"], ["visit", "--seed", "1", "--count", "6000"],
    ...["exp", "log", "sin", "cos", "pow"].map((name) => ["math", "--only", name, "--seed", "1", "--count", "10000"]),
    ["structs", "--collect", "--seed", "1", "--count", "600", "--layouts", "1"]],
  tasks: [["threads"], ["threads", "--cases", "--collect"], ["scope"], ["areas", "--seed", "71", "--count", "2000", "--every", "50"]],
  stack: [["walk", "--walker", "out/windows/walk.exe"]],
};
