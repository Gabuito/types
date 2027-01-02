// The compiler's tests that also run on Windows, outside the session host.

// Those that compare.ts runs in the directory built by kit.ts.
export const compilerTests = [["programs"], ["host", "--partial"], ["fuzz", "--seed", "1", "--count", "300"],
  ["fuzz-managed", "--seed", "1", "--count", "300"], ["numbers"], ["collector"],
  ["images"], ["methods"], ["collections", "--thousands", "100"], ["fuzz-passing", "--seed", "1", "--count", "300"],
  ["docs"], ["unused", "--seed", "1", "--count", "300"],
  ["library"], ["modules"], ["passages"], ["split", "--seed", "1", "--count", "300"]];

// The groups of the GitHub run, one per machine; "comparison" is compare.ts.
export const groups: Record<string, string[][]> = {
  comparison: [],
  compiler: compilerTests,
  system: [["std"], ["std", "--collect"], ["process"], ["net", "--collect"], ["http", "--collect"], ["http", "--async", "--count", "1500"],
    ["json", "--collect", "--seed", "1", "--count", "1000"], ["overflow", "--seed", "1"], ["memory"],
    ["watch", "--seed", "1", "--count", "250", "--probe", "out/windows/watch.exe"],
    ["watch", "--collect", "--only", "sorteio", "--seed", "101", "--count", "60"], ["costs"], ["audit"], ["outside"], ["hash", "--probe", "out/windows/hash.exe"]],
  generated: [["called", "--seed", "1", "--count", "300"], ["loops", "--seed", "1", "--count", "40"],
    ["places", "--seed", "1", "--count", "200"], ["bounds"], ["visit", "--seed", "1", "--count", "6000"],
    ...["exp", "log", "sin", "cos", "pow"].map((name) => ["math", "--only", name, "--seed", "1", "--count", "10000"]),
    ["structs", "--collect", "--seed", "1", "--count", "600", "--layouts", "1"]],
  tasks: [["threads"], ["threads", "--cases", "--collect"], ["scope"], ["async", "--count", "300"], ["turns", "--count", "3000"], ["cancel", "--count", "1000"], ["contain"], ["areas", "--seed", "71", "--count", "2000", "--every", "50"],
    ["locks", "--real", "--seconds", "20"]],
  stack: [["walk", "--walker", "out/windows/walk.exe"]],
};
