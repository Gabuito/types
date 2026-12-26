function sortByExchange(list: number[]): void {
  for (let i = 1; i < list.length; i++) {
    for (let j = i; j > 0 && list[j - 1]! > list[j]!; j--) {
      [list[j - 1], list[j]] = [list[j]!, list[j - 1]!];
    }
  }
}

const list = [5, -3, 8, 0, 5, 1];
sortByExchange(list);
console.log(list.join(" "));
