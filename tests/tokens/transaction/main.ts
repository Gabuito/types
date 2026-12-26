interface Order {
  item: string;
  count: number;
}

interface Db {
  readonly orders: Order[];
}

class OutOfStock extends Error {
  readonly item: string;

  constructor(item: string) {
    super(item);
    this.item = item;
  }
}

function transaction<T>(db: Db, work: (db: Db) => T): T {
  const before = db.orders.length;
  try {
    return work(db);
  } catch (e) {
    db.orders.length = before;
    throw e;
  }
}

function order(db: Db, item: string, count: number): void {
  if (count > 10) {
    throw new OutOfStock(item);
  }
  db.orders.push({ item, count });
}

function orderAll(db: Db, items: string[], count: number): number {
  return transaction(db, (db) => {
    for (const item of items) {
      order(db, item, item === "lamp" ? count * 4 : count);
    }
    return db.orders.length;
  });
}

const db: Db = { orders: [] };
for (const items of [
  ["pen", "lamp"],
  ["cup", "lamp", "pen"],
]) {
  for (const count of [2, 3]) {
    try {
      console.log(orderAll(db, items, count));
    } catch (e) {
      if (!(e instanceof OutOfStock)) {
        throw e;
      }
      console.log(`no ${e.item}: ${db.orders.length}`);
    }
  }
}
