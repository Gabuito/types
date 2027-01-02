#!/usr/bin/env bash
# The compiler's own tests. They take about twenty-five minutes and use four processes.
# Usage: compiler/test.sh [first seed], to draw other programs.
set -uo pipefail
cd "$(dirname "$0")/test"
seed=${1:-1}
logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT

start() {
  local name=$1
  shift
  { node "$@"; echo $? >"$logs/$name.code"; } >"$logs/$name.log" 2>&1 &
}
report() {
  local log name failed=0
  for log in "$logs"/$1.log; do
    name=$(basename "$log" .log)
    echo "$name: $(cat "$log")"
    [ "$(cat "$logs/$name.code")" = 0 ] || failed=1
  done
  return $failed
}
# First, the random tests that find the most new defects, with the seed of the commit and two others. They take
# some eight minutes. If one fails, the rest does not even start.
for other in "$seed" "$((seed + 1009))" "$((seed + 2018))"; do
  for name in repairs errors mutate split own modules format; do
    start "0-$name-$other" "$name.ts" --seed "$other"
  done
  wait
  report "0-*-$other" || exit 1
done
start 1-recusas rejected.ts
start 2-programas programs.ts
start 3-structs structs.ts --seed "$seed" --count 6000 --layouts 200
start 3-aleatorios fuzz.ts --seed "$seed" --count 1000
start 3-nomes names.ts --seed "$seed"
start 4-corrompidos mutate.ts --seed "$seed" --count 9000
wait
start 4-coletor heap.ts
wait
start 4-coletor-esforco collector.ts
start 4-crescimento growth.ts
start 4-crescimento-codigo growth.ts --build
start 4-emprestados lent.ts --seed "$seed" --count 6000
start 4-cortados cut.ts --seed "$seed"
start 4-numeros numbers.ts --seed "$seed" --count 300
start 4-f32 floats.ts --seed "$seed" --count 1000
start 4-copy graphs.ts --seed "$seed" --count 20000
start 4-troca exchanges.ts --seed "$seed" --count 5000
start 4-readonly readonly.ts --seed "$seed" --count 20000
start 4-readonly-estragado readonly.ts --seed "$seed" --count 1200 --rule todas
start 4-desfaz undo.ts --seed "$seed" --count 1500
start 4-quem-chamou called.ts --seed "$seed" --count 5000
start 4-quem-chamou-mais called.ts --seed "$((seed + 100))" --count 5000
start 4-quem-chamou-estragado called.ts --broken --count 300
start 4-gerenciados fuzz-managed.ts --seed "$seed" --count 1500
start 4-passagem fuzz-passing.ts --seed "$seed" --count 1500
wait
# Alone, as it gives run 75 ms after its time limit: with thirty tests beside it, the system alone can take twice that.
start 5-processos process.ts
wait
# Alone, as it gives 6 MB of JSON three seconds: alone it takes a tenth of that, and with thirty tests beside it, all of it.
start 5-json json.ts --seed "$seed"
wait
start 5-sistema host.ts
start 5-colecoes collections.ts --seed "$seed"
start 5-colecoes-coleta collections.ts --seed "$((seed + 100))" --thousands 200 --collect
start 5-hash hash.ts
start 5-std std.ts
start 5-rede net.ts
start 5-http http.ts
start 5-presas inside.ts
start 5-montagens mounts.ts
start 5-memoria memory.ts
start 5-tarefas threads.ts
start 5-tarefas-coleta threads.ts --cases --collect
start 5-esperas waiting.ts
start 5-async async.ts --seed "$seed" --count 3000
start 5-turnos turns.ts --seed "$seed" --count 20000
start 5-turnos-coleta turns.ts --collect --seed "$((seed + 100))" --count 1000
start 5-travas locks.ts --seed "$seed"
start 5-conter contain.ts
start 5-cancelar cancel.ts --seed "$seed"
start 5-cancelar-coleta cancel.ts --collect --seed "$((seed + 100))" --count 1000
start 5-opcoes scope.ts
start 5-testes tests.ts
start 5-sozinhas alone.ts
start 5-custos costs.ts
start 5-auditoria audit.ts
start 5-de-fora outside.ts
start 5-biblioteca library.ts
start 5-exemplos docs.ts
start 5-paginas pages.ts
start 5-projetos examples.ts
start 5-manual guide.ts
start 5-gramaticas grammars.ts --seed "$seed"
start 5-formato images.ts
wait
start 5-depuradores walk.ts --seed "$seed"
wait
start 5-std-coleta std.ts --collect
start 5-http-coleta http.ts --collect
start 5-rede-coleta net.ts --collect
start 5-json-coleta json.ts --collect --seed "$seed" --count 3000
start 5-structs-coleta structs.ts --collect --seed "$((seed + 100))" --count 4000 --layouts 5
wait
start 5-genericos generics.ts
wait
start 5-areas areas.ts --seed "$seed" --count 20000 --every 50
wait
start 5-colisoes collisions.ts
wait
start 5-compatibilidade-0.1.0 compatible.ts --old 0.1.0 --seed "$seed"
start 5-compatibilidade-0.2.1 compatible.ts --old 0.2.1 --seed "$seed"
start 5-compatibilidade-0.3.0 compatible.ts --old 0.3.0 --seed "$seed"
start 5-compatibilidade-0.3.1 compatible.ts --old 0.3.1 --seed "$seed"
start 5-compatibilidade-0.4.0 compatible.ts --old 0.4.0 --seed "$seed"
start 5-compatibilidade-0.5.0 compatible.ts --old 0.5.0 --seed "$seed"
start 5-compatibilidade-0.5.1 compatible.ts --old 0.5.1 --seed "$seed"
start 5-compatibilidade-0.5.2 compatible.ts --old 0.5.2 --seed "$seed"
start 5-compatibilidade-0.5.3 compatible.ts --old 0.5.3 --seed "$seed"
start 5-compatibilidade-0.6.0 compatible.ts --old 0.6.0 --seed "$seed"
start 5-compatibilidade-0.7.0 compatible.ts --old 0.7.0 --seed "$seed"
start 5-wrap wrap.ts --seed "$seed"
start 5-otimizado optimized.ts --seed "$seed" --count 3000
start 5-otimizador optimized.ts --plain --seed "$((seed + 5000))" --count 3000
start 5-lacos loops.ts --seed "$seed" --count 300
start 5-lugares places.ts --seed "$seed" --count 1500
start 5-indices bounds.ts
start 5-visita visit.ts --seed "$seed"
start 5-limites limits.ts
wait
for name in exp log sin cos pow; do start "5-math-$name" math.ts --only "$name" --seed "$seed"; done
wait
start 5-metodos methods.ts
start 5-sem-uso unused.ts --seed "$seed"
wait
start 5-passagens passages.ts
start 5-pilha overflow.ts --seed "$seed"
wait
start 5-posse-estragada own.ts --broken
wait
start 5-enganos mistakes.ts
start 5-correcoes fix.ts
start 5-marca mark.ts
start 5-formas forms.ts
start 5-palavras words.ts
wait
start 5-trocas watch.ts --seed "$seed" --speed
wait
start 5-defeitos defects.ts --count 200000
wait
start 5-trocas-coleta watch.ts --only sorteio --collect --seed "$((seed + 100))" --count 250
wait
start 6-programas-wine programs.ts --wine
start 7-aleatorios-wine fuzz.ts --wine --seed $((seed + 1000)) --count 100
start 7-structs-wine structs.ts --wine --seed "$((seed + 1000))" --count 400 --layouts 80
start 8-sistema-wine host.ts --wine
wait
start 8-processos-wine process.ts --wine
wait
# Only these two together: one sends half a request 100 ms before its time limit, and the other uses most of its 110 s
# with twenty-five tests beside it.
start 8-conter-wine contain.ts --wine
start 8-http-wine http.ts --wine --count 3000
wait
start 8-coletor-wine heap.ts --wine
start 8-hash-wine hash.ts --wine
start 8-std-wine std.ts --wine
start 8-memoria-wine memory.ts --wine
start 8-tarefas-wine threads.ts --cases --wine
start 8-async-wine async.ts --seed "$((seed + 100))" --count 300 --wine
start 8-turnos-wine turns.ts --seed "$((seed + 200))" --count 1500 --wine
start 8-travas-wine locks.ts --real --seed "$seed" --wine
start 8-cancelar-wine cancel.ts --wine --seed "$seed" --count 300
start 8-areas-wine areas.ts --seed "$seed" --count 1000 --every 50 --wine
start 8-rede-wine net.ts --wine
start 8-presas-wine inside.ts --wine --count 3000
start 8-testes-wine tests.ts --wine
start 8-estilo-wine format.ts --wine --seed "$seed" --every 5 --count 60
start 8-marca-wine mark.ts --wine
start 8-sozinhas-wine alone.ts --wine
start 8-custos-wine costs.ts --wine
start 8-auditoria-wine audit.ts --wine
start 8-de-fora-wine outside.ts --wine
start 8-biblioteca-wine library.ts --wine
start 8-exemplos-wine docs.ts --wine
start 8-paginas-wine pages.ts --wine
start 8-projetos-wine examples.ts --wine
start 8-manual-wine guide.ts --wine
start 8-gramaticas-wine grammars.ts --wine --seed "$((seed + 1000))"
wait
start 8-trocas-wine watch.ts --wine --seed "$((seed + 1000))" --count 300
wait
start 8-colisoes-wine collisions.ts --wine
wait
for name in exp log sin cos pow; do start "8-math-$name-wine" math.ts --wine --only "$name" --seed "$((seed + 1000))" --count 10000; done
wait
start 8-metodos-wine methods.ts --wine
start 8-sem-uso-wine unused.ts --wine --seed "$((seed + 1000))" --count 100
wait
start 8-wrap-wine wrap.ts --wine --seed "$((seed + 1000))" --count 10000
start 8-numeros-wine numbers.ts --wine --seed "$((seed + 1000))" --count 100
start 8-f32-wine floats.ts --wine --seed "$((seed + 1000))" --count 100
start 8-copy-wine graphs.ts --wine --seed "$((seed + 1000))" --count 2000
start 8-troca-wine exchanges.ts --wine --seed "$((seed + 1000))" --count 1000
start 8-readonly-wine readonly.ts --wine --seed "$((seed + 1000))" --count 1200
start 8-desfaz-wine undo.ts --wine --seed "$((seed + 1000))" --count 150
start 8-quem-chamou-wine called.ts --wine --seed "$((seed + 1000))" --count 300
start 8-gerenciados-wine fuzz-managed.ts --wine --seed "$((seed + 1000))" --count 100
start 8-passagem-wine fuzz-passing.ts --wine --seed "$((seed + 1000))" --count 100
start 8-colecoes-wine collections.ts --wine --seed "$((seed + 1000))" --thousands 20
start 8-colecoes-coleta-wine collections.ts --wine --seed "$((seed + 1100))" --thousands 20 --collect
wait
start 8-posse-wine own.ts --wine --seed "$((seed + 1000))" --count 3000
start 8-enganos-wine mistakes.ts --wine
start 8-correcoes-wine fix.ts --wine
# The seed compiler, which only has to be good enough to start the chain of versions, goes through the same cases.
start 8-modulos-wine modules.ts --wine --seed "$((seed + 1000))"
start 8-passagens-wine passages.ts --wine
start 8-pilha-wine overflow.ts --wine --seed "$((seed + 1000))"
wait
start 8-divisao-wine split.ts --wine --seed "$((seed + 1000))" --count 100
wait
start 9-semente-recusas rejected.ts "$PWD/../../build/seed/types0"
start 9-semente-programas programs.ts --seed
wait

report "[1-9]-*"
