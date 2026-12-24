#!/usr/bin/env bash
# Testes próprios do compilador. Leva cerca de um minuto e usa quatro processos.
# Uso: compiler/test.sh [primeira semente], para sortear outros programas.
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
start 1-recusas rejected.ts
start 2-programas programs.ts
start 3-aleatorios fuzz.ts --seed "$seed" --count 1000
start 4-corrompidos mutate.ts --seed "$seed" --count 6000
wait
start 4-coletor heap.ts
wait
start 5-sistema host.ts
start 6-programas-wine programs.ts --wine
start 7-aleatorios-wine fuzz.ts --wine --seed $((seed + 1000)) --count 100
start 8-sistema-wine host.ts --wine
wait
start 8-coletor-wine heap.ts --wine
wait
# A semente, que só precisa ser boa o bastante para compilar src/, passa pelos mesmos casos.
start 9-semente-recusas rejected.ts "$PWD/../../build/seed/types0"
start 9-semente-programas programs.ts --seed
wait

failed=0
for log in "$logs"/*.log; do
  name=$(basename "$log" .log)
  echo "$name: $(cat "$log")"
  [ "$(cat "$logs/$name.code")" = 0 ] || failed=1
done
exit $failed
