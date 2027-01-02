# Types-4: values and performance

Types-4 adds to [Types-3](types-3.md) data stored by value (`struct`), an independent copy (`copy`), a way to exchange two places, a `catch` that undoes and lets the error go on, defects that show who called, functions replaced in a running program, and an optimizer. This document sets the rules and only says what changes. What it does not mention stays as in Types-3, [Types-2](types-2.md), [Types-1](types-1.md) and [Types-0](types-0.md).

- A summary in Portuguese is in [resumo-types-4.md](resumo-types-4.md).
- **What is in the compiler:** [version 0.4.0](#14-version-040), [`struct`](#2-struct), [`ref` to a scalar or a `struct`](#3-ref-to-a-scalar-or-a-struct) and [reading beside it](#two-places-in-the-same-call), `fill`, `set`, [`f32`](#4-f32), [the exchange](#5-exchanging-two-places), [`copy`](#6-copy), [`readonly` objects](#7-readonly-objects), [the `catch` that undoes](#8-undoing-and-letting-the-error-go-on), [a defect that shows who called](#9-a-defect-shows-who-called), [the executable](#10-the-executable), [replacing functions](#11-replacing-functions-in-a-running-program), [`--costs` and `audit`](#12-types-build---costs-and-types-audit), [the optimizer](#13-the-optimizer), without the speed that it asks for, and [version 0.6.0](#19-version-060). The text, the goals and the criteria come first. An example marked as accepted becomes a test when its part is implemented.
- What is in none of the five documents is refused, never accepted with another meaning.
- A valid Types-3 program is a valid Types-4 program with the same result, except for what [version 0.4.0](#14-version-040) and [version 0.6.0](#19-version-060) change and [section 16](#16-compatibility) lists. Every program that is no longer accepted is refused with a message, or stops with a defect of its own, and never changes its meaning silently.

## 1. Example

```ts
struct Body {
  x: f64;
  speed: f64;
  readonly mass: f64;
}

function advance(ref bodies: Body[], step: f64): void {
  for (let i: usize = 0; i < bodies.length; i++) {
    bodies[i].x += bodies[i].speed * step;
  }
}

function momentum(bodies: Body[]): f64 {
  let total: f64 = 0;
  for (const body of bodies) {
    total += body.speed * body.mass;
  }
  return total;
}

export function main(): void uses io.out {
  const bodies: Body[] = [
    { x: 0, speed: 1, mass: 2 },
    { x: 10, speed: -1, mass: 4 },
  ];
  const before = copy bodies;
  advance(ref bodies, 0.5);
  [bodies[0], bodies[1]] = [bodies[1], bodies[0]];
  print(`${before[0].x} ${bodies[0].x} ${bodies[1].x} ${momentum(bodies)}`);
}
```

The output is `0 9.5 0.5 -2`.

## 2. `struct`

A `struct` is data stored by value, inside the array, object or variable that holds it. `=` copies it, as it copies a number.

```ts
struct Point {
  x: f32;
  y: f32;
}

struct Transform {
  position: Point;
  matrix: [f32; 16];
  visible: boolean;
}
```

- **Declaration:** at the top of a file, with `export` if other modules use it. It has at least one field, and a field can be `readonly`. `struct` is not a reserved word: it only has this meaning at the start of a declaration and before a name.
- **What a field can be:** a number, `boolean`, another `struct` or `[T; N]`. Anything else is `T0302`: a text, an array, an interface, a union, a function, `own`, or a type with `| null`. `x?:` is refused for the same reason. A `struct` that contains itself is `T0318`.
- **It is identified by its name,** like an interface. It has no type parameters.
- **A literal** is written as that of an interface, `{ x: 1, y: 2 }`, with every field. `{ ...p, x: 3 }` gives a value with another `x`. `{ ...p }` with nothing after it is `T0302`, because `=` already copies. `const { x, y } = p;` works.
- **Where it can be:** a variable, a parameter, a result, a field of an interface or of an error, an element of any array, and a value of a `Map`. `Point | null` exists in the places where `u32 | null` does, so `points.pop()` works.
- **It has no identity.** `===` between two is `T0302`: compare the fields. It is not a key of `Map` or `Set`, not a case of a union, and has no form in JSON.
- **In a generic,** it meets no limit but `Nullable` and [`Copyable`](#copy-in-a-generic).
- **Size:** at most 65,536 bytes. Above that, `T0302`, with the size.
- **Layout:** that of C on the same system. The fields are in the written order, each aligned to its size, or to that of its largest part, and the total is a multiple of the largest alignment. `boolean` takes one byte.

### Changing a copy by mistake

```ts
const body = bodies[i];
body.x += dx;            // T0203: `body` is a copy: write `bodies[i].x += dx`
```

- A field of a `struct` can only be changed through a **place**: a `let` variable, a `ref` parameter, a field or an element, as in `bodies[i].x`, `ship.position.x` and `t.matrix[3]`.
- In a `const`, in the variable of a `for...of` and in a parameter without `ref`, it is `T0203`, also deeper, as in `body.pos[0] = 1`, and when passing it with `ref`, as in `move(ref body)`. If the value came from a place, the message shows a form that compiles: `bodies[i].x += dx`; for the call, `move(ref bodies[i])` if that place [can be passed](#3-ref-to-a-scalar-or-a-struct) and, if not, `let body = bodies[i];`, the call, and `bodies[i] = body;`.
- In the result of a call, as in `at(i).x = 1` and `points.pop()!.x = 1`, it is `T0203`. A `Map` gives a copy: change it and call `set`.
- **`!` gives a value, not a place:** with `at: Point | null`, `box.at!.x = 5` is `T0203`, also with `ref`, and the message shows `const at = box.at!;` and `box.at = { ...at, x: 5 };`. After a test, as in `if (p !== null) { p.x = 5; }`, with `let p: Point | null`, `p` is a place.
- **A `readonly` field, a `readonly T[]` and a `ref readonly T[]` protect everything stored by value inside them.** With `ro: readonly Body[]`, `ro[0].x = 5`, `ro[0].pos.fill(0)` and `[ro[0].x, ro[1].x] = [ro[1].x, ro[0].x]` are `T0203`, and the same goes for `a: ref readonly Body[]`, also for `bump(ref a[0].x)`. With `struct Ship { readonly pos: Point; }`, `s.pos.x = 5`, `s.pos = p` and `bump(ref s.pos.x)` are `T0203`, because `pos` is that memory. It counts in every part of the way since the last managed object or array, in assignments, `ref`, `fill`, `set` and exchanges. If `pos` were an `interface`, `s.pos.x = 5` would be accepted, as today, because `pos` would still be the same object. So would `ro[0].x = 5`, if `Body` were an `interface`: to protect the objects too, there is [`readonly Body`](#7-readonly-objects).
- With `let`, it is accepted, because `let` asks for a working copy. There the mistake is still possible.
- To change an element of an array inside an interface that the function received, the interface needs `ref`, as today. A `struct` read from a parameter without `ref` is a copy, so it has no [levels](types-1.md#who-can-change-a-parameter).

- **A new value is complete before it is stored.** `p = { x: p.y, y: p.x };` and `a[i] = { ...a[i], x: a[i].y };` read the old fields, as with an interface.

### A parameter without `ref` is a value

The function sees a copy made when the argument is evaluated, always. The compiler passes the address instead only when nothing can tell the difference. So the result never depends on the size of the `struct`, and `add(ref p, p)` receives the old value of `p` in its second parameter.

### `[T; N]`

- `[f64; 3]` holds exactly three `f64`, by value. `T` is a number, `boolean`, a `struct` or another `[T; N]`. `N` is an integer literal or a global constant, from 1 up. It follows every rule of `struct` above, and is the same type wherever `T` and `N` are the same.
- It is made with `[a, b, c]`, where the type is known, with exactly `N` elements, or with `new Array<f64>(16).fill(0)`, where the type is known and the size is the same constant. Neither allocates. Another number of elements is `T0302`.
- `a[i]` follows the rules of an array, with `D0001`. `a.length` is `N`. `for...of` works, and gives copies.
- Its methods are `fill` and `set`, [below](#fill-and-set). To grow, sort or search, use `T[]`.

### A place is found last

```ts
const rows: [f64; 4][] = [[1, 2, 3, 4]];
function grow(): f64 { rows.push([0, 0, 0, 0]); return 9; }
rows[0].fill(grow());    // changes the row that is in `rows[0]` after the push
```

A `push` can move the elements of a managed array. So **a place inside a managed array or object is found, and its indexes are checked, only after everything else in the statement or call was evaluated:**

- The array or object that the place is in, and each index, are evaluated in the written order, as in `a[i] = v` of [Types-1](types-1.md#6-arrays). If `grow` puts another array in `rows`, the one changed is the one that `rows` was at the start. What waits for the end is where the element is, and the check of each index, from left to right. If the array became too short, it is `D0001`, and nothing was written.
- It goes for `bodies[0].x = grow()`, `rows[0][next()] = 1`, and `a.fill(v)` and `a.set(source, ...)`, where both `a` and `source` are found at the end, and the elements of `source` are read then.
- In `bodies[0].x += grow()`, the field is read before `grow` is called, and the place is found again, and checked again, to write.
- **To read, it is the same:** in `f(rows[0][next()])`, the place ends in the last index, so `next` is called, then the element is found. If `next` changed `rows[0][1]` or put another row in `rows[0]`, the new value is read. With `rows: f64[][]`, where each row is an object, nothing changes from 0.3: `rows[0]` is that object before `next` is called, and it is the one read or changed, even if it is no longer in `rows`. A row that is a value has no life outside of `rows`, so this is the only case in which the two types differ here, besides a row that was taken away, which gives `D0001`.

  ```ts
  function next(): usize { rows[0] = [50, 51]; return 1; }
  print(rows[0][next()]);
  ```

  | `rows`, which starts as `[[1, 2]]` | Output | Why |
  | --- | --- | --- |
  | `u32[][]` | `2` | The old row is an object. It was found before `next` was called, and still exists |
  | `[u32; 2][]` | `51` | The row is a part of `rows`, and what is there now is the new one |

- **A value read is a copy made when it is read:** in `f(bodies[0], grow())`, `f` receives the body of before the push.
- **`for...of` over a `[T; N]` goes through a copy** made at the start, so changing the original in the loop does not change what it gives. Over a `T[]`, it is as in Types-1. The compiler leaves out the copy when nothing in the loop can change the original.
- An `own` array that the place goes through cannot be consumed by the rest of the statement: `a[0] = eat(a)` is `T0411`, as today.

### Changing an `interface` to a `struct`

Most of what no longer works is refused, with a message: `===`, a field with text, an array or `null`, JSON, a `const` or the variable of a `for...of` that is changed, `box.at!.x = 5`, and `ref` to an element of a managed array. These lines are still accepted, and can give another result:

| Line | With an `interface` | With a `struct` |
| --- | --- | --- |
| `let a = b; a.x = 1;` | Also changes `b` | Only changes `a` |
| `const a = b; b.x = 1;` | `a.x` is `1` | `a.x` is the old one |
| `list.push(p); p.x = 1;` | Also changes the element | The element keeps the old one |
| `rows[0].x = next();`, where `next` does `rows[0] = other` | Changes the old object, which is no longer in `rows` | Changes [what is in `rows[0]` now](#a-place-is-found-last) |
| The same line, where `next` takes the element away | Changes the old object | `D0001` |

### Similar forms

| Similar | Decision | Reason |
| --- | --- | --- |
| `struct` and `interface` | Both stay. `interface` is the common one | `=` shares an `interface` and copies a `struct`. A type with text, arrays or `null` can only be an `interface` |
| `[T; N]`, `T[]` and `own T[]` | All stay | One lives inside a `struct`, one grows, and one is freed by hand |
| `struct` with and without the layout of C | One `struct` | Two orders of fields would be two types with the same text. Who wants less space orders the fields |

## 3. `ref` to a scalar or a `struct`

```ts
function bump(ref count: u32): void {
  count += 1;
}
```

- `ref name: T` now also accepts a number, `boolean`, a `struct` and `[T; N]`. The parameter is the place itself, so `count = 5` changes the variable of who called. With an object or a managed array, `name = other` is [refused](#assigning-to-a-ref-parameter), so the same line never means two things. [Changing an `interface` to a `struct`](#changing-an-interface-to-a-struct) keeps the declaration of the parameter.
- `own T[]`, `ref T[]` and `ref readonly T[]` accept a `struct` and `f32` as elements.
- **What can be passed:** a `let` variable, a `ref` parameter, a field of one of them if no part of the way is `readonly`, and an element of an `own T[]`, `ref T[]` or `[T; N]` that can be changed. A `const`, the variable of a `for...of` and a parameter without `ref` are `T0203`: write `let changed = b;` and pass that. The call has the mark: `bump(ref counts[i])`.
- **Never an element of a managed array or a field of a managed object:** `T0302`. A `push` would move the array and leave the parameter pointing to old memory. Write `a[0] = next(a[0]);`.
- **Never a variable that a function literal uses:** `T0419`. So a parameter of these has no other name while the function runs. It can be lent on, but not captured.
- **`| null`:** `ref x: u32 | null` and `ref p: Point | null` are `T0302`: return the value. A variable declared as a number or `boolean` with `| null` is `T0302` even where a test already said that it is not `null`, for every type of number: write `let changed = x;`, pass `ref changed`, and then `x = changed;`. A variable `p: Point | null` can be passed to `ref p: Point` where a test already said that it is not `null`, and still is not after the call, because only a `Point` can be stored there.
- It can be in the type of a function, as in `(ref body: Body) => void`. With a type parameter, as in `ref x: T`, what can be passed is what can be passed today: a `struct` or a scalar is `T0302`.
- **Only to answer is not allowed.** In a declared function, if every path to the end writes the whole value before reading any part of it, the parameter is `T0302`: return the value. A path in which a loop may not run, or an `if` without `else` may not write, is a path that does not write, so the function is accepted. Only an assignment to the name writes the whole value: `m.fill(0)`, or one field after the other, does not count, so these are accepted. A function literal is not checked, because its type can come from outside: when a function that receives another asks for this form, write `each(ref bodies, (ref body: Body): void => { body = START; });`. Two answers are a `struct`.

### Two places in the same call

This is a rule about memory. It is for what is lent: an `own` value, or a place passed as above. **While a place is lent with `ref`, no other argument of the call can lend with `ref` or `ref readonly`, or consume, a place that is the same, contains it or is inside it.** It is `T0415`. The same goes for a `ref` or a consumption inside an argument evaluated later. What is lent with `ref readonly` can be lent again in the same way, and nothing else.

Two places are apart only if they start at different variables or if, on the way from the same variable, they take two different fields. An index never separates them.

| Call | Answer |
| --- | --- |
| `f(ref p.x, ref p.y)`; `f(ref a[i].x, ref a[i].y)`; `f(ref a[i].x, ref a[j].y)`; `f(ref x, ref y)` | Accepted |
| `f(ref x, ref x)`; `f(ref p, ref p.x)`; `f(ref a[0], ref a)`; `f(ref a[i], ref a[j])`; `f(ref a[i].x, ref a[j].x)` | `T0415` |
| `f(ref a[0], a)`, with a second parameter `own u32[]`; `f(ref a[0], eat(a))` | `T0415`: the first would point to memory already freed |
| `f(eat(a), ref a[0])` | `T0411`, as today |
| `f(ref box, ref box.inner)`, with objects of an `interface` | Accepted, as today: the collector keeps both |

**Reading is always accepted.** `fill(ref line, line.length)` was `T0415` from Types-0 on, although the number is copied before the call. So `f(ref line, line[0])`, `f(ref p, p)` and `resize(ref t, size(t))` are accepted: the inner call only reads, and ends before the outer one starts. The arguments are still evaluated from left to right, so what is read is what was there before the call. What is read this way is a scalar, a `struct`, a text or something managed, so no address of the lent memory is left.

### `fill` and `set`

For `own T[]`, `ref T[]` and `[T; N]`:

| Method | Meaning |
| --- | --- |
| `a.fill(v)` | Every element becomes `v` |
| `a.set(source, at?, start?, end?)` | Copies the elements of `source` from `start` up to before `end` to `a`, from `at` on. The defaults are 0, 0 and the length of `source` |

- They return nothing. In a managed array or object, [the places are found last](#a-place-is-found-last). If `start > end`, or if a part does not fit in `source` or in `a`, it is `D0001`, and nothing was written.
- **For the rule of [two places](#two-places-in-the-same-call), they count as a call that lends:** `a` as if passed with `ref` and `source`, with `ref readonly`, before the other arguments. So `a.fill(eat(a))`, `b.set(a, eat(a))` and, with a variable `m: [u32; 3]`, `m.fill(next(ref m))` are `T0415`. But `a` and `source` can be the same memory.
- **For everything else, `a.fill(v)` follows the rules of `a[i] = v`,** and not those of `ref`: `a` can be inside a managed array or object, and can be a variable that a function literal uses, without `T0419`. What cannot be changed by `a[i] = v` cannot be by `fill` and `set` either, with the same code.
- `source` is an `own T[]`, `ref T[]`, `ref readonly T[]`, `[T; N]` or managed array with the same `T`; with `u8`, also a `string`.
- **The result is as if `source` had been read before anything was written,** also when the two are the same memory, as in `a.set(a, 1, 0, n - 1)` and in `rows[i].set(rows[j], 1)` with `i === j`. So `a.set(a, ...)` is accepted, and there is no `copyWithin`.

| Similar | Decision | Reason |
| --- | --- | --- |
| `ref name: T` and `name: ref T` | Both stay, and never for the same type. The first is for everything that `=` copies or shares: objects, `T[]`, numbers and `struct`. The second is only for what is `own`: arrays and resources | The only other way to write the second would be `ref a: own u8[]`. But `own` in a parameter means that the function keeps the value and has to free it, and this one gives it back. And `a: ref u8[]` exists since Types-0, so changing it would refuse programs only to write the same in another way. With the wrong form, `T0302` shows the right one |
| `fill` of `T[]`, which returns the array, and this one, which returns nothing | Both stay | `new Array<T>(n).fill(0)` is how an array is made. A lent array cannot be returned |
| `set` and `copyWithin` of TypeScript | Only `set` | `a.set(a, at, start, end)` does the same |
| `ref count: u32` and returning a value | Returning is the common one. `ref` changes what already exists | The function that only answers is refused |

## 4. `f32`

- `f32` is a number of 32 bits of IEEE 754. `f32` becomes a reserved word, like the other types of numbers.
- Each operation is rounded to `f32`. Nothing is computed with more precision and rounded later, and nothing converts by itself: `f32 + f64` is `T0302`.
- `f32(x)` rounds to the nearest, ties to even. A finite `f64` beyond the largest `f32` becomes an infinity, and is not a defect. `f64(x)` of an `f32` is exact. To an integer, the rules are those of `f64`.
- It has everything that `f64` has: the operators, `Math`, `toFixed`, `sort`, the limits it meets, and JSON. As text, it has the fewest digits that give the same `f32` when read back. `parse<f32>` and JSON round once, from the text. `bitsOf` of an `f32` is a `u32`.
- A literal takes the type `f32` from its place, rounded once from the text. `print(1.5)` is still `T0304`.

## 5. Exchanging two places

```ts
[a[i], a[j]] = [a[j], a[i]];
```

- It is the only destructuring in an assignment: two places of the same type on the left, and the same two, written the same way, crossed on the right. Any other is `T0102`, and the message shows the two assignments. There is no `swap` function. A comma after the second place is accepted.
- **It counts as two assignments,** one to each place, for every rule: `const`, `readonly`, a parameter without `ref`, levels, loops, `try` and function literals. What was known of both about `null` and unions is forgotten: after `[x, y] = [y, x]`, an `x` that had been tested can be `null`.
- **Only the order is different.** The two places are found once, from left to right, and their indexes are checked, before anything is written. If an index is out of bounds, the defect is that of its `[` on the left, and both places are untouched. Nothing is allocated.
- **A place cannot depend on the other.** TypeScript finds the second place after the first one changed. So that both languages give the same result, it is `T0321` if a place contains a call (a conversion, such as `usize(k)`, is not one), or if finding it reads something that writing the other can change. This is decided by the type, because two names can be the same object:
  - the same variable;
  - a field with the same name in the same `interface` or `struct`. In a generic `interface`, the declaration counts, not its arguments. A field of a union is that field in each of its cases. A field of a type parameter with a limit is the field with that name in every `interface`;
  - an element of an array, `T[]`, `own T[]`, `ref T[]` or `[T; N]`, with the same type of element. A type parameter counts as equal to any type, also inside another type.

  Finding a place reads each part that it goes through: `cells[c.pos.i]` reads `c`, `c.pos` and `c.pos.i`. So `[c, cells[c.pos.i]]` is refused, because writing `c` changes what is inside it, and `[cells[0], others[box.cell.i]]` is accepted: a `struct` inside `box` is never the same memory as an element of `cells`.
- **`readonly` does not separate two types,** at any depth: `readonly usize[]` and `usize[]`, or `readonly (readonly Box)[]` and `Box[]`, can be the same array.
- An `own` variable cannot be exchanged, because it is a `const`.
- If the `;` is missing in the line above, `let x = y` followed by `[a, b] = [b, a];` reads as `y[a, b]`. It is refused, and the message suggests the `;`.

| Line | Answer |
| --- | --- |
| `[a[i], a[j]]`, also when `i === j`; `[n.left, n.right]`; `[grid[y][i], grid[y][j]]`; `[h.items[0], h.items[h.count - 1]]`; `[x, y]` | Accepted |
| `[a[0], a[r[0]]]`, with `r: readonly usize[]`; `[x.i, a[u.i]]`, with `x: A` and `u: A \| B`; `[b.i, a[t.i]]`, with `t: T` and `T extends { i: usize }` | `T0321` |
| `[i, a[i]]`; `[p.next, p.next.next]`; `[p.next, q.next.next]`; `[a[0], b[b[0]]]`; `[h.i, a[k.i]]` | `T0321` |
| `[a[idx[i]], a[idx[j]]]`, with `a` and `idx` of the same type | `T0321`, because they can be the same array. The message shows `const at = idx[i];` before it |

| Similar | Decision | Reason |
| --- | --- | --- |
| The exchange, and a variable in the middle | Both stay | The first is the common form. The variable is for when a place depends on the other |

## 6. `copy`

```ts
const a = b;                 // the same object: changing a.age changes b.age
const c = { ...b, age: 3 };  // a new object, but c.tags and b.tags are the same array
const d = copy b;            // nothing in common with b
```

- **How it is written:** `copy` only has this meaning before a name, on the same line, as in `copy b`, `copy b.items` and `copy load(x)`. It is not reserved. `copy(b)` calls a function `copy` of the program and, if there is none, is `T0201`, with `copy b` in the message.
- **Precedence:** it binds less than `.`, `[i]`, `()` and `!`, and more than the operators with two sides. `copy a!` copies `a!`, and `copy a ?? b` is `(copy a) ?? b`. For `a ?? b`, use a `const` before.
- **Type of the result:** that of `b`, where a `readonly` at the outer level is taken away, because nobody else has the copy: `readonly T[]` gives `T[]`, and [`readonly Box`](#7-readonly-objects) gives `Box`. A field keeps its declared type. `null` gives `null`.
- **It keeps the links.** If two fields lead to the same object, in the copy they lead to the same new object, and a cycle stays a cycle. This is only true inside one `copy`: `{ items: copy s.items, selected: copy s.selected }` loses the link, and `copy s` keeps it. An object that something outside the copy also points to becomes another one in it.
- **It copies everything but text,** which never changes, and functions, which are refused. `readonly` parts are copied too, because another name can still change them. `Map` and `Set` keep the order. The result has no limit of [levels](types-1.md#who-can-change-a-parameter).
- **`T0203` can suggest `copy`, but never fixes with it:** the change would no longer reach the original.
- **Refused, with `T0322`** and the path of the field: a function, `own` values and resources. A scalar, a `string`, a `struct` and `[T; N]` are refused too, because `=` is enough.
- **Size:** it uses no stack in proportion to the data. If memory ends, the code is 105, as in any allocation.

### `copy` in a generic

`copy item` needs `T extends Copyable`. It accepts everything that can be copied, and also scalars, `string` and `struct`, so that `clone<T>` works for all of them. An interface with a function in it does not meet it: `T0319`, with the path. As a parameter has one limit, `T extends { id: u32 }` does not allow `copy item`.

### What it costs

- `copy` can take more than it seems: if each item points to its order, `copy order.items[0]` copies the whole order. [`types build --costs`](#12-types-build---costs-and-types-audit) lists the types that each `copy` reaches.
- For small objects without links, a function written by hand was 1.6 to 2.9 times faster in the prototype.

| Similar | Decision | Reason |
| --- | --- | --- |
| `copy b`, `{ ...b }` and a function by hand | All stay. `...` to change something, `copy` for the duplicate | When objects point to each other, the short function with `...` compiles and leaves the old links. The right one, with 40,000 objects, took 284 ms, and `copy`, 2.2 ms |
| `copy a` and `[...a]`, for an array of numbers | Both stay, with the same result there. `a.slice(0)` left in 0.3.0 | Refusing one only when the elements are simple would make a line change when their type does |

## 7. `readonly` objects

A parameter without `ref` protects the object only inside that function. Its result, or an array filled by another function, can still change it ([issue 61](https://github.com/Gabuito/types/issues/61)). `readonly Box` is a type, so it goes along:

```ts
function first(boxes: readonly (readonly Box)[]): readonly Box {
  return boxes[0];
}
```

- `readonly` comes before the name of an interface or of a union of objects. **It goes to the bottom:** through that name, neither the object nor anything that it reaches can be changed. TypeScript only protects the first level, and the message of `T0203` says so.
- Reading through it gives:

| Declared type of the field, element or value | Read as |
| --- | --- |
| A scalar, `string`, `struct`, `[T; N]`, a type of literals or a function | The same |
| `Item`, an interface or union | `readonly Item` |
| `T[]` or `readonly T[]` | `readonly U[]`, with `U` what `T` is read as |
| `Map<K, V>` and `Set<K>`, also `readonly` | `readonly Map<K, U>` and `readonly Set<K>` |
| `T \| null` | `U \| null` |

- A `Box` can be used where `readonly Box` is expected, never the opposite. The same goes for each type of the table and what it is read as, so a `Box[]` can be used as `readonly (readonly Box)[]`, but not as `(readonly Box)[]`, through which someone could store a protected box in it.
- A case of a union cannot be `readonly`, also by another name, as in `type Fixed = readonly Circle;`: it is `T0314`, and `readonly Shape` protects all the cases.
- `readonly Box | null` is `(readonly Box) | null`. `readonly Box[]` is still a `readonly` array of boxes that can change: to protect them, write `readonly (readonly Box)[]`.
- Tests of `null` and of the cases of a union keep the `readonly`. `===` compares a `readonly Box` with a `Box`.
- It can be an argument of type: `id<readonly Box>`. It meets a limit only if each field of the limit is `readonly` and accepts what the table gives: `{ readonly size: u32 }` and `{ readonly inner: readonly Item }`, but not `{ readonly inner: Item }`, through which the function could change the `Item`. A common `Box` meets `{ readonly inner: readonly Item }` too, because an `Item` can be used as `readonly Item`: a `readonly` field of a limit accepts every type that can be used as its own, and one that is not `readonly` still asks for the same type. So one generic function serves both.
- **What is made from it takes the types of the table.** In `{ ...r, size: 1 }`, `const { inner } = r;` and `[...list]`, each part copied from a `readonly` value has the type it is read as. So `{ ...r, size: 1 }` is a `Box` only if every field that was not replaced can be used in a `Box`, and otherwise a `readonly Box`. `{ ...r, inner: copy r.inner }` and `copy r` are always a `Box`.
- `ref x: readonly Box` is `T0302`, as with `readonly T[]`. So is `readonly` before a scalar, a `string`, a `struct`, a `[T; N]`, a function, `own` or a type parameter. In every declaration with type parameters, of a function, an interface or a union, `readonly Pair<T>` needs a `T` with the limit `Key`, `Ordered` or `Numeric`, whose values cannot be changed; with another `T`, it is `T0302`, because reading a field would have no type to give.
- A parameter without `ref` does not become `readonly` by itself: `adults(people: Person[]): Person[]` returns elements of what it received, and is still right.
- **What stays open:** the same object can be changed through another name, as in `sneak(ana, ref ana)`. And calling a function stored in a field can change what that function captured. Between threads, `Shared` protects, in Types-5.

| Similar | Decision | Reason |
| --- | --- | --- |
| `f(box: Box)` and `f(box: readonly Box)` | Both stay. The first is the common one. The second is for a function that returns or stores what it received, when nobody should change it from there, and to receive a value that is already `readonly` | Neither changes the object inside the function. Only the second goes on protecting after it |

## 8. Undoing and letting the error go on

A generic function that calls another with `throws E` could not have it inside a `try` (`T0504`), because the `catch` cannot list the errors. It is now accepted if the `catch` does not look at the error:

```ts
function transaction<T, E extends Error, F extends Effect>(ref db: Db, work: (ref db: Db) => T throws E uses F): T throws E uses F {
  const before = db.rows.length;
  try {
    return try work(ref db);
  } catch (e) {
    while (db.rows.length > before) { db.rows.pop(); }
    throw e;
  }
}
```

- If the `try` can throw an `E`, the `catch` has no `switch (e.kind)`. `e` can only appear in `throw e;`, and every path of the `catch` ends in one. So no unknown error is swallowed. Otherwise it is `T0504`.
- If no error of the `try` is an `E`, the rules do not change: the `switch` is required.
- What the `catch` calls and can throw needs its own `try`, handled there: only one error goes up.
- `throw e;` throws the same error, with its fields, and counts as every error that the `try` can throw.
- A defect does not go through `catch`.

## 9. A defect shows who called

```ts
function c(a: u32[], i: usize): u32 { return a[i]; }
function b(a: u32[]): u32 { return c(a, 5); }
export function main(): void uses io.out { print(b([1])); }
```

```
defect D0001 index_out_of_bounds at trace.ty:1:47
  index 5, length 1
  called by b at trace.ty:2:36
  called by main at trace.ty:3:50
```

- **The first line does not change.** After it, there is the line of the index, only in `D0001`, and then a line for each call that had not returned, from the last to the first, with the function where the call is written and the position of the name called.
- **The index and the length** are those of the check that failed. The line is there in every `D0001` of an `a[i]` written in the program, to read, to write, to lend with `ref` or to exchange, with `a` a `T[]`, `own T[]`, `ref T[]`, `[T; N]` or `string`.
  - Both are written in decimal, whole, also the largest `u64`. An index is never negative, because its type has no sign: `a[i]` with `i: i32` is `T0302`. In a `string`, the length is in bytes.
  - If the array changed its size in the middle of the statement, the length is the one it had when [the place was found](#a-place-is-found-last).
  - `set` has no such line, because it can fail for more than one reason, with up to five numbers. Neither has an index written inside `std`, which the program does not see. `slice` and `splice` cut their limits and never cause `D0001`, and `fill` has no limits.
  - The other defects, such as `D0004` and `D0005`, have no line of values.
  - If the index is inside the limits, no instruction is added for this line.
- A function literal is `a function in b`. A test is `test "name"`. A function of another module has only its name, because the position already shows the file.
- Calls written inside `std` are not listed. A function of the program that `std` called, such as the one given to `sort`, is followed by the line of the program that called `std`.
- **The lines are always true,** also for a function that the optimizer expanded. The optimizer never turns a call into a jump that takes its line away. If the optimizer checks a whole loop before it starts, the defect still happens in its own turn, with the index and the length of that turn.
- **At most 32 lines of calls:** with more calls, the first 24, a line `  ... 1000 more calls`, and the last 7. The number is exact.
- The same lines follow `memory exhausted`, of code 105. For `D0007`, they come from the reserved stack.
- `types test --json` puts them in `calls`, a list of `{ "function", "at" }`, in the same order. With more than 32 lines, `omitted` is how many calls are missing after the first 24. A `D0001` with the line of the index also has `index` and `length`, two numbers, beside `reason`, which does not change. Without the line, the two fields are not there.
- A program pays for it in the size of its file, with a table. No instruction is added to a call.

## 10. The executable

- **Symbols, on both systems:** each function has its name and address in the file, and on Linux its size, in the form that the debuggers of the system read: `.symtab` and `.eh_frame` in ELF; in PE, the COFF table, `.pdata` and `.xdata`. In PE the size is not there, because it would be about 6% of a small program: a function ends before the next one, and between them there may be `int3`, also in the place of parts of the runtime that the program does not have. The last one goes until the end of `.text`. There is no PDB file.
- **Windows places the program at a random address** (ASLR, with 64 bits of address and relocations).
- **Name and version:** in a project, Windows shows the `name` and `version` of `types.json`. Without a project, the file has none.
- The same program and the same options still give the same bytes.

## 11. Replacing functions in a running program

```
types run [file.ty] --watch
```

Each time a file of the program is saved, the whole program is checked again:

| What changed | What happens |
| --- | --- |
| Nothing but the bodies of functions and the values of global constants | The functions that changed are replaced, all at once |
| A new function, or one that nobody calls any more | The same |
| There is an error | It is shown, and the program goes on as it was |
| A signature, with the errors and effects found by the compiler; a type, also through a constant that is the `N` of a `[T; N]`; what a function literal captures; a file that joins or leaves the program | Nothing is replaced. The message names what changed and says to start again |

- **All at once:** each call runs one text from start to end. A call that had started ends with the old one, and every call of a declared function that starts after the change, also the ones it makes, runs the new one. The only exception is an [instance of a generic function](#instances) that the new text does not use. So during one change, an old `f` can call a new `h`. Waiting for a moment in which no changed function is running could wait forever.
- A `while (true)` in `main` never ends its call. If a function that is running changed, the message says so: its new code is only used in the next call. It looks at the calls as the change starts, and only at declared functions: a function literal, or one in Assembly, that is running is not said.
- **It does not wait for the program,** which can be reading the input or in a loop without calls: the new code is loaded beside it.
- A function of the program stored by its name, as in `const f = load;`, follows the new code.
- After a file is saved, the command waits 20 ms without another being saved. If two files are saved with more time than that between them, and the program is right with only the first, there are two changes.
- A changed constant counts as a change in each function that uses it. A function literal created before the change keeps the old code, also in the calls made after it, because it goes with what it captured. The next time the line that creates it runs, it is the new one.
- Each change writes one line to the error output: `replaced 2 functions in 41 ms: load, parse`.
- The state of the program does not change. The position of a defect is that of the text the code came from.
- **Where the code is:** the program itself loads the new code, in its own process. The compiler never writes into the memory of the program. What can be executed can never be written at the same time: not at that address, not by a second view of the same memory, and not through the file it came from. On Linux, the code comes from a sealed memory file; on Windows, from a file that only this user can open, and that nobody can open to write while it is in use. The old code stays loaded until the end.
- **Time:** [criterion 14](#18-ready-when) is met in the project in which it was measured, with a median of 33 ms, but that project has no generic functions. Changing a generic function or a constant checks the whole program: 0.4 to 0.5 s in 100,000 lines.
- **`types build`, and `types run` without `--watch`,** have neither the code that loads functions nor the stubs that calls go through. The rest of the runtime is the same in both, so that there is only one version of it: the part that says who called and finds a stack overflow also knows how to look in replaced code, about 50 bytes that only run when the program stops with a defect.
- **What the lines say:** a new function comes after the ones replaced, as in `replaced 1 function in 38 ms: load; added: clean`. A save that changes no function says `no function changed`. A new type or error, which nothing before the change uses, does not stop the change, unless it had left the program and came back with another shape. A module of `std` that the program did not use is a file that joins it, and one that it no longer imports is a file that leaves.
- <a id="instances"></a>An instance of a generic function that the new text does not use stays as it was, and gets the new code in the change that uses it again. Until then, a call that had started with an old text can still call it.
- **What a literal captures** is compared for the literals that a function already had. New ones do not stop a change, and neither does taking some of them out.
- **The program and all its changes have 1 GB of addresses on Linux and 512 MB on Windows,** and room for twice the functions that it started with and 65,536 more. When either ends, nothing is replaced, and the message says to start again.

## 12. `types build --costs` and `types audit`

- **`types build --costs [file.ty] [--json]`** builds nothing. It writes one line for each cost that is left after the optimizer, in the order of the file:

```
src/world.ty:12:9 allocates 48 bytes: World
src/world.ty:14:17 copies 96 bytes: Transform
src/world.ty:20:16 copy reaches: World, Unit, Item
src/world.ty:23:20 checks an index
src/world.ty:23:27 checks an overflow
src/world.ty:31:1 frees: line
```

  A copy of a `struct` is listed above 64 bytes. An allocation whose size is not known says `allocates an array`, or what it is.

  The other forms, and what a line means:

  - `allocates a text`, `allocates a Map`, `allocates a Set`, and `allocates when the array is full`, for `push` and what comes after `...`. A number that may be `null` and does not fit in 63 bits says `allocates 16 bytes: u64`, a function that keeps variables, `allocates 24 bytes: a function`, and each variable that it keeps and that changes, `allocates 16 bytes: a variable that a function keeps`.
  - `fill`, `set`, `pop` and a `for...of` that copies each element have the line of the copy, with the size of one element, however many there are. What comes after `...` and `slice` only have the allocation.
  - What happens inside the library is not listed line by line. A call to a function of the library or of `std` that can allocate says `allocates in split`, at the place of the call.
  - `may hold the thread`, in an `async` function, is the call of a value whose type does not have `Promise`, so nothing says whether it waits. Where such a value goes to a type with `Promise`, it is also marked ([Types-5](types-5.md#in-the-type-of-a-function)).
  - The checks are of `an index`, `an overflow`, `a division`, `a conversion`, `a shift` and `a null`. One that the optimizer took out of a loop says `checks an index before the loop`: it is made once, and not in each turn.
  - `frees: line` is at the `}`, `return`, `break` or `continue` where the variable ends, or at the `free(line)`. What an error frees on its way out is not listed.
  - A line says what the code at that place can do, not how many times. A function that is never called is not in the program, so it has no lines, and one that becomes part of others is listed where it is written.
  - It is an error of use with `-o`, and accepts `--target`. In JSON, each line is `{"at":"src/world.ty:12:9","cost":"allocates 48 bytes: World"}`.

- **`types audit [file.ty] [--json]`** lists each function with `raw`, of the program and of the modules of `std` that it uses, with the comment written above it, or `no reason`, and the number of lines of Assembly of the runtime:

```
src/hash.ty:12:1 rotate: The compiler has no rotation of 32 bits.
std/fs:107:5 readText: The longer text has room for what was read and for these.
the runtime has 5639 lines of Assembly
```

  Each `raw x64` function and each `raw { }` block has its line, with the comment that is right above it, or above the `export`. The modules of `std` are those of the system where the command runs. The lines of Assembly are those that are not only a comment, for both systems. In JSON, each line is `{"function":"readText","at":"std/fs:107:5","reason":"..."}`, with `null` if there is no reason, and the last one is `{"runtimeLines":5639}`.

- **`raw` with pointers, only in `std`:** `ptr<T>` and the effect `memory.raw` exist only in the files of `std`, where each use needs a comment with the reason. In a program they are refused until Types-6: `T0302`, with that reason.
  - `raw { ... }` is a statement. What reaches memory without checks is refused outside of it: `T0302`. A function that has one declares `uses memory.raw`: `T0601`. The functions that call it do not inherit the effect, because `std` answers for its own blocks, so no program sees it. `types audit` shows them.
  - `ptr<T>(address)`, where `T` is an integer type, makes a pointer from a `u64`, and `u64(p)` gives the address back. Inside `raw { }`, `p.read()` and `p.write(x)` reach what is there, and `p.add(n)` moves by `n` values, with the check for overflow.

## 13. The optimizer

- **It never changes a result, a defect, its position, the calls it shows, or the order of the effects.** Operations with `f32` and `f64` are not reordered or fused.
- It can remove an allocation, a check that never fails, or work whose result is not used, so the amount of memory and of stack used is not fixed. A program near a limit can pass it, or stop before it, in another version.
- A check can leave a loop only if the defect is still the first thing to go wrong, at the same point of the output.
- There is one level, for `run` and `build`, with no option. `types run --watch` never expands a function of the program, because a replaced one would go on in who called it. The results are the same.
- `readText` no longer reads to an array and copies it to the managed memory.

## 14. Version 0.4.0

This section is complete by itself, and is the first part of the stage. Version 0.4.0 has what is here and nothing else of this document, and can be published when its [criteria](#040-is-ready-when) are met. Every change of the stage that refuses an accepted program is in it, listed in `breaking`, and `compatibleSince` becomes `0.4.0`. The exceptions, decided later, are in [version 0.6.0](#19-version-060).

### What leaves or is refused

| Accepted by 0.3 | In 0.4.0 |
| --- | --- |
| [`types query` and `types edit`](types-3.md#14-types-query-and-types-edit) | They leave, because they did not meet their [goal of tokens](types-3.md#how-the-stage-closes). `types signatures` and `types check` stay. Who still writes one of them gets one line in the error output, and the code 2 of a wrong command: `` types: `types query` left in 0.4.0: use `types signatures` and read the file ``, or `` types: `types edit` left in 0.4.0: change the file and run `types check` `` |
| A name `f32` | `T0102`, at the name: `` `f32` will be a type: choose another name ``. The type itself comes later in the stage. As a field, it is accepted, like `f64`. `struct`, `copy` and `Copyable` are not reserved |
| A generic call in which only the order of the cases of a union gave the type, as in `Full<u32> \| Some<i32> \| Empty` with a value that can only be `Empty` | `T0317`: write the type |
| A function called `parse`, `checked`, `Map`, `Set` or `compare` that calls itself in every path before it can leave | `T0202`, by the [rule](types-3.md#predefined-names) that 0.3.1 has for the other predefined names. Such a program compiled, and only ended by overflowing the stack or by another defect: `breaking` says that it is refused |
| `name = other;`, where `name` is a parameter with `ref` before it | `T0203`, at the name. [Below](#assigning-to-a-ref-parameter) |

#### Assigning to a `ref` parameter

```ts
interface Point { x: u32; }

function reset(ref p: Point): void {
  p = { x: 0 };          // T0203
}
```

- Until 0.3, this only changed which object the name `p` means inside `reset`, and who called kept the old one. It is almost always a mistake. With a [`struct`](#3-ref-to-a-scalar-or-a-struct), the same line will change the variable of who called, so changing an `interface` to a `struct` would change the result without any warning.
- It is refused in every `ref name: T` of 0.4.0: an object, a union, `T | null`, `T[]`, `Map`, `Set` and a type parameter with a limit. The same goes for a function literal inside the function that assigns to it, and for a parameter of a function literal. Changing what the object has, as in `p.x = 0`, `list.push(x)` and `list[0] = x`, does not change.
- The message is `` `p` is lent with `ref`: `p = ...` would not reach who called. Change its fields, or use another name: `let current = p;` ``. For an array, `Map` or `Set`, it says "change its elements". It has no fix, because only who wrote it knows which of the two was meant.
- To walk through a list, `let at: Node | null = start;` is the way out. What the new name reaches can still be changed and lent with `ref`, as in 0.3.
- A parameter without `ref` can still be assigned: it is a name of the function, and nothing suggests otherwise.
- None of the about 1,600 `ref` parameters with a body in the compiler, in `std`, in the packages, in the tests and in the examples does this.

### Answers that change

All are of `fileResponse`, which now calls `openInside`:

| Path asked for | Until 0.3 | From 0.4.0 on |
| --- | --- | --- |
| `link/../a.txt` and `missing/../a.txt`, on Linux | The neighbor of the place where `link` leads; `notFound` | `a.txt`, as on Windows |
| `a.txt/`, `a.txt/.`, `missing/` and `missing/..`, on both systems | `notDirectory`, `notFound` or another reason of the system | `notFile` |
| `note.txt.` and `NUL`, on Windows | `note.txt`; `notFile`, after opening it | `invalidPath` |
| A link to something outside that is not a regular file, or that cannot be opened, on Windows | `notFile` or `denied` | `outside`, as on Linux |
| Any, when the folder does not exist or is not one | The `path` of the error is the one asked for | It is that of the folder |

- `fileResponse` takes every `/` from the start of the path, because it comes from a URL: `//a.txt` is still `a.txt`.
- The `path` of its errors is still the one asked for, as in `/missing.txt`, except when the error is of the folder.

### `openInside`, in `std/fs`

When a path comes from outside of the program, from a request or an agent, `readText(joinPath(folder, path))` also reads what is outside of the folder, through a `..` or a link. There is one right form, and `fileResponse` uses it too:

```ts
function openInside(folder: string, path: string): own FileReader throws FileFailed uses fs.read;
```

```ts
function readNote(folder: string, name: string, limit: usize): string throws FileFailed | TooLarge uses fs.read {
  const input = try openInside(folder, name);
  const parts: string[] = [];
  let left = limit + 1;
  while (left > 0) {
    const part = try input.read(left);
    if (part === "") {
      return parts.join("");
    }
    parts.push(part);
    left -= part.length;
  }
  throw new TooLarge({ name });
}
```

**The limit is checked by reading,** as above. `limit + 1` is the defect `D0002` with the largest `usize`: the limit is chosen by the program, not by who sends the name. Asking `stat` first is not enough: the file can grow, and some say that they have 0 bytes and give more than 1 MiB, such as `/proc/kallsyms`, on Linux.

**Nothing touches the disk before it.** A `stat(joinPath(folder, path))` before `openInside` already tells if something exists outside of the folder. A program that receives only names, and not paths, first checks that the name is in `readDirectory(folder)`.

**What it guarantees:** the file is a regular file that was inside `folder` when it was checked. The place is checked before the type and the permission: what exists outside is `outside`, whatever it is, except in one case on Linux, `other`, described below. What was checked is what was opened, even if someone replaces a folder by a link in between. Nothing outside of the folder, and nothing that is not a regular file, is opened for reading. A pipe or a device is `notFile`, without waiting for it. On Wine, this last guarantee is weaker, because it answers about the name of the file, and not about the file that was opened: if someone makes a replacement during the call and undoes it before the question, a file from outside can be returned.

**First, only by the text,** without touching the disk and in this order:

| `path` | Reason |
| --- | --- |
| Has a zero byte. The same goes for `folder`, which also cannot be `""` | `invalidPath` |
| Starts with `/`, as in `/etc/x` and `//server/folder` | `outside` |
| On Windows, has `\` or `:`, as in `C:/x`, `C:x` and `a.txt:x` | `outside` |
| Leaves the folder after `.` and `..` are resolved, as in `../x` and `a/../../x` | `outside` |
| Is the folder itself, as in `""`, `.` and `a/..`, or ends in `/`, `/.` or `/..` | `notFile` |
| On Windows, one of the parts left after `.` and `..` are resolved ends in a dot or a space, or is a reserved name: `CON`, `PRN`, `AUX`, `NUL`, `CONIN$`, `CONOUT$`, and `COM` and `LPT` with one digit, also `¹`, `²` and `³`. Also in other capitals, with an extension, counted from the first dot, as in `NUL.txt` and `NUL.a.txt`, and with spaces before that dot, as in `NUL .txt` | `invalidPath` |

- **The first three lines look at the text as received, and the others, at what is left after `.` and `..` are resolved.** So, on Windows, `NUL/../a.txt` is `a.txt`, and `C:/../a.txt` is `outside`. An ending in `/`, `/.` or `/..` is seen in the text as received.
- **`..` is resolved in the text,** as in `normalizePath`, on both systems. So the file opened is the one that the program sees when it looks at the text: `link/../a.txt` is `a.txt`, and not the neighbor of the place where `link` leads, which is what `openRead` opens on Linux.
- **On Linux, `\` and `:` are common letters of a name,** and `10:30.md` is a file like any other. On Windows, one separates folders and the other chooses a disk or a stream. Refusing them on both systems would hide files that exist.
- **The names refused on Windows** are those that the system replaces: `note.txt.` would open `note.txt`, and `CON`, the console. The list is fixed, and does not depend on the version of Windows. `COM0` and `LPT0` are in it so that there is one rule, although the system does not reserve them.

**Then, on the disk:**

- If `folder` is replaced in between, the result is a file inside the one that was found first, or an error. It can be a link, because the program chooses it. If it does not exist, `notFound`; if it is not a folder, `notDirectory`.
- **The `path` of the error** is the text of `folder` when the problem is in it: `""`, a zero byte, `notFound`, `notDirectory`, or a folder that the system does not allow to open. In all other cases, it is the text of `path`, as received.
- Links and, on Windows, junctions are followed. If they end inside the folder, they are accepted, even if they pass outside; if not, `outside`.
- A folder is `notFile`. What does not exist is `notFound`, and what the system does not allow, `denied`. Links in a circle are `other`.
- Two cases depend on the system: a file in the middle of the path, as in `a.txt/b`, is `notDirectory` on Linux and can be `notFound` on Windows; a name that is too long is `invalidPath` on Linux and can be `notFound` on Windows.
- The place of the folder is asked for before and after that of the file. If it changed, the reason is `other`.
- "Inside" compares the places that the system gives for the two, already without links, and by whole folders: `notes-2` is not inside `notes`. On Linux, `/proc` answers this; without it, the reason is always `other`. On Windows, it is also `other` in a volume without a letter, which has no such place.
- On Linux, the place that `/proc` gives is only a name, and the same name can lead to another file, as under another root or below a mounted disk. So the file is reached again from the folder that was opened, by the folders in that name and without following links, and it has to be the same file. If it is not, everything is done again, because someone can have replaced the file in the middle, and after a few times the reason is `other`, even if the file is outside. If the system does not allow one of these folders, it is `denied`. `fileResponse` does this since 0.3.1.

**What it does not guarantee**

- **A name hides nothing.** The same file can have other names: a link and, on Windows, other capitals or the short name, such as `SECRET~1.TXT`. A program that refuses `secret.txt` by the text can still give it away. What is secret stays out of the folder.
- A second name of the same file (hard link) and, on Linux, a disk mounted inside the folder count as inside: the system does not tell them apart. A file hidden below the disk is not inside: it cannot be reached from the folder.
- Who can rename `folder` itself, and rename it back between the two questions about its place, can make a file from outside look like one from inside. This requires permission in the folder above it.
- The reason can reveal if something exists on the other side of a link, with `notFound`, `outside` or `other`, but nothing else about it. For who is on the other side of the network, always answer the same, such as 404.
- On Windows, following a link that leads to a network folder, a pipe or a device already contacts it, before the check. Only who can create links in the folder can do that, not who gives the path.

| Similar | Decision | Reason |
| --- | --- | --- |
| `openInside(folder, path)` and `openRead(joinPath(folder, path))` | Both stay. `openRead` is for a path chosen by the program | Only the first checks links. An option in `openRead` would be easy to forget |
| `openInside` and a function that returns the text | Only the first | Who reads what came from outside needs to limit the size, and of the same file that was checked |
| The loop of `readNote` and a function that reads up to a limit | Only the loop, for now | A limit as a parameter would force a choice between cutting and throwing. If the loop repeats in many programs, this is decided again |
| `openInside` and a function that only says if it is inside | Only the first | The answer can be old when the file is opened |

### 0.4.0 is ready when

- All tests of 0.3.1 pass, except `edit.ts` and the parts of others that call `types query` and `types edit`, which leave with them, and the cases listed above, which receive the new answer.
- Each line of the two tables above has a test. `f32` as the name of a variable, function, type, error and parameter is refused, with the message. As a field, it is accepted. `name = other;` is refused for each kind of type listed, in a declared function, in a function literal and from inside one, and the same functions with `let current = name;` compile and give the result that 0.3.1 gave.
- `types help` and `types guide` do not mention what left, and each of the two commands gives its line and the code 2.
- **Texts:** each line of the table of `openInside` has a case for each example, on both systems, with the reason and the `path` of the error. Those that Linux does not refuse open there the file with that name. In one case, the part that `..` removes is a link to another folder, and in another, a reserved name.
- **Links** to files and to folders, relative and whole, that end inside, end outside, leave and come back, lead to nothing, and go in a circle. A link to a device, a folder and a forbidden file, all outside, gives `outside`. On Windows, also junctions, short names and other capitals.
- **On Linux,** with a disk and a file mounted inside the folder, what is reached by it is opened. A link that leads, by `/proc`, to a file that has the same name under another root or in another process's mounts, and is not that file, gives `other`. A file replaced by `rename` all the time during 200,000 calls is always opened.
- **Not a file:** a pipe with nobody at the other end and a device give `notFile` without waiting. On Linux, a test sees in the calls to the system that neither they nor what is outside were opened for reading.
- **Exchanges in the middle:** the test can stop `openInside` between finding the file and opening it again, and between the questions about the places. With that stop, each exchange is made for certain: the file, a folder in the path and `folder` itself, each by a link that leads outside.
- **Exchanges by chance:** a process keeps replacing a folder by a link that leads outside, and another replaces the file, while a third calls `openInside` one million times. The results are counted and published: at least 1,000 opened, 1,000 `outside`, and 1,000 in which the exchange fell between finding and opening again. From outside, this last case looks like an earlier exchange, so it is counted in the copy with the stops, which knows when each one happened. What is outside is never returned or read, and no file stays open. This is required on Linux and on the virtual machine, with zero in each. If the virtual machine returns one, the guarantee is decided again before the version is published. On Wine, the number is only published. In the exchanges with a stop, nothing from outside is returned on any of the three.
- `fileResponse` gives the answers of 0.3, except in the cases of its table.
- **Windows** is Wine and the virtual machine of the project, and the result says which. What Wine does not do, such as short names and junctions, only counts as met after it passes on the virtual machine. The program with the stops runs on both.

## 15. Codes

| Code | Name | When |
| --- | --- | --- |
| `T0321` | `dependent_places` | An exchange in which finding a place reads what the other can change |
| `T0322` | `not_copyable` | `copy` of something that cannot, or need not, be copied |

| Defect | Name | When |
| --- | --- | --- |
| `D0010` | `array_grew` | A method that visits an array reaches the length it had at the start, or `sort(f)` ends, and the array is longer. From [version 0.6.0](#visiting-an-array-that-changes) on |

The new case of `T0203`, assigning to a `ref` parameter, is of [version 0.4.0](#assigning-to-a-ref-parameter).

The positions are: in `T0321`, the place, on the left, that depends on the other; in `T0322`, the `copy`; in the `T0203` of a copy of a `struct`, the variable; in the `T0302` of a `ref` that only answers, the name of the parameter; in `T0415`, the second of the two places.

`T0321` has a suggestion, that puts the index in a `const` before. `T0302` in `name: ref T` with a scalar or a `struct`, and in `ref name: own T[]`, has a fix.

### Refused examples

`Body` is the `struct` of section 1, `Box` is `interface Box { size: u32; inner: Item; }`, and `Item`, `interface Item { count: u32; }`.

| Line | Code |
| --- | --- |
| `struct A { next: A; }` | `T0318` |
| `struct A { name: string; }` | `T0302` |
| `a === b`, with `a` and `b` of type `Body` | `T0302` |
| `const body = bodies[i]; body.x += dx;` | `T0203` |
| `for (const body of bodies) { body.x = 0; }` | `T0203` |
| `function stop(body: Body): void { body.speed = 0; }` | `T0203` |
| `const p: [f64; 3] = [1, 2];` | `T0302` |
| `function zero(ref n: u32): void { n = 0; }` | `T0302` |
| `function bump(n: ref u32): void { n += 1; }` | `T0302` |
| `bump(ref counts[0]);`, with `counts: u32[]` | `T0302` |
| `bump(count);`, with `let count: u32 = 0;` | `T0417` |
| `f(ref a[0], a);`, with `a: own u32[]` consumed by the second parameter | `T0415` |
| `f(ref x, ref x);`, with `let x: u32 = 0;` | `T0415` |
| `f(ref p, ref p.x);`, with `let p: Point = { x: 0, y: 0 };` | `T0415` |
| `const x: f64 = f32(1);` | `T0302` |
| `m.fill(next(ref m));`, with `let m: [u32; 3]` | `T0415` |
| `b.set(a, eat(a));`, with `a: own u32[]` | `T0415` |
| `bump(ref s.pos.x);`, with `struct Ship { readonly pos: Point; }` and `let s: Ship` | `T0203` |
| `ro[0].x = 5;`, with `ro: readonly Body[]` | `T0203` |
| `points[0]!.x = 5;`, with `points: (Point \| null)[]` | `T0203` |
| `function clear(ref n: u32 \| null): void { n = null; }` | `T0302` |
| `interface View<T> { pair: readonly Pair<T>; }` | `T0302` |
| `[i, a[i]] = [a[i], i];` | `T0321` |
| `[a, b, c] = [c, a, b];` | `T0102` |
| `copy handler`, with a function among the fields | `T0322` |
| `copy total`, with `total: u32` | `T0322` |
| `function id<T>(x: T): T { return copy x; }` | `T0322` |
| `function grow(box: readonly Box): void { box.inner.count++; }` | `T0203` |
| `const b: Box = r;`, with `r: readonly Box` | `T0302` |
| `leak(r)`, with `function leak<T extends { readonly inner: Item }>(x: T): Item` and `r: readonly Box` | `T0319` |
| `const b: Box = { ...r, size: 1 };`, with `r: readonly Box` | `T0302` |
| `[a[0], a[r[0]]] = [a[r[0]], a[0]];`, with `r: readonly usize[]` | `T0321` |
| `const list: (readonly Box)[] = boxes;`, with `boxes: Box[]` | `T0302` |
| `catch (e) { return null; }`, when the `try` can throw an `E` | `T0504` |
| `function reset(ref box: Box): void { box = { size: 0, inner: { count: 0 } }; }` | `T0203` |
| `ptr<u8>`, in a program | `T0302` |

## 16. Compatibility

Everything that leaves or is refused is in [version 0.4.0](#14-version-040) and in [version 0.6.0](#19-version-060). The other versions only accept more. One answer changes in them, in the part of the order that brings it: in the error output, a defect has the same first line, and then those of who called, and in a `D0001`, before them, that of the index.

The tests that expected `T0415` in `fill(ref line, line.length)`, and `T0504` or `T0102` in a `catch` that only undoes, become accepted, with the result checked. None is deleted. The tests that compare the whole error output of a defect receive the new lines. A message that lists what can be written in a place also names the new forms, such as `struct` at the start of a declaration, with the same code and position. The tests that compare that list receive the new word. When `f32` becomes a type, using it as another name is still `T0102`, with the messages and positions that `f64` has. The tests that expected `T0302` in a `ref` to a number and in an `own` array of a `struct` become accepted. `readonly` before a scalar or a function is still refused, now with `T0302` at the `readonly`, and not `T0102` after it. The tests that expected that receive the new code and position.

## 17. Not in Types-4

Methods and type parameters in a `struct`, `struct` in JSON and as a key, `null` inside a `struct`, `ptr<T>` in a program, `own` in a field, `simd`, threads, a PDB file, replacing a function whose signature changed, and options of optimization.

Two costs of the managed memory have their own [issue](https://github.com/Gabuito/types/issues/63), and are decided after a measurement: `text +=` in a loop, and collections that visit all live objects.

## 18. Ready when

These goals were set before the implementation, and from then on can only become stricter. Everything on Linux and on Windows (Wine), with the validation of the repository. What only one of them can do says so.

1. **Compatibility:** all previous tests pass, with the changes of sections 14 and 16 and no other, and the compiler compiles itself with identical bytes.
2. **Coverage:** each rule, each line of the tables and each refused example has a test that accepts or refuses it, with the position. The examples of this document are compiled in each validation.
3. **Speed.** In the collection below, the geometric mean of the time is at most **1.2 times** that of `clang -O2`, and no program takes more than 3 times. This has to be true twice: for the 20 programs that exist today, and for all 24. If the stage cannot get there, using LLVM for the final executables is decided by the coordinator of the project, with its cost: two generators, and a part outside of the rebuild from the seed.
   - **The 20 of today** are the programs of `tests/programs` with `"benchmark": true` in commit `b5c6c5b`, without `exit-zero`, which only measures how a process starts. They do not change, and neither do their references in C, except to correct an error or to make the reference faster.
   - **The four new ones** use this stage: `bodies-struct`, `matmul-f32`, `particles` (an array of 100,000 `struct` with `f32`) and `binary-heap` (a priority queue of `struct`, with exchanges). They are written, with their references, in a commit before the first optimization. Someone who does not work on the optimizer reviews the references in C before the first measurement.
   - The measure is that of `node tools/compare.ts`, on an idle machine, with the processor written down. Fibonacci stays at most equal to `clang -O0` on a real Windows and on WSL, when a run there is possible.
4. **The optimizer changes nothing:** one million random programs give the same output, the same defect, the same position and the same calls, with and without it. At least 100,000 of them have a defect. Each optimization happens in at least 10,000 of them, and each kind of check removed, in at least 1,000: the compiler writes what it did, and the test counts it. The million is of programs compared. One that ends in `D0007` or 105 without the optimizer is not compared, and the number of these is published. One that ends so only with the optimizer is a failure, unless it was near a limit written down before the test: it used, without the optimizer, more than 90% of the stack or of the memory it was given. Each validation draws at least 1,000 more.
5. **Time to compile:** the compiler compiles itself in at most 1.5 times the time of 0.3.1, on the same machine.
6. **`struct`:** the layout of 1,000 random types is that of `clang`, on both systems, with the size, the alignment and the place of each field. In 100,000 random programs, some with an array that grows, shrinks or is replaced in the middle of the statement, passing the address instead of a copy never changes the result: the same program, with every copy made, is the reference.
7. **`f32`:** each operation, conversion, and reading and writing as text, in one million random values by their bits, gives what `clang` gives with `float`.
8. **Exchange:** in at least 200,000 random exchanges, with arrays, also `[T; N]` and `ref T[]`, nodes, fields and `struct`, that can have two names, each accepted one gives the result of the same line in JavaScript, where a `struct` is copied by hand when it is read. At least 10,000 of them have each of these: a `readonly` array, a `readonly` array of `readonly` objects, a union, and a type parameter with a limit. Without the rule for one of them, the test finds a difference. No test that already exists is refused.
9. **`copy`:** in 100,000 random graphs, with cycles, links, and collections forced in the middle, the copy has the same form, no object in common with the old one, and the old one does not change. Copying a linked list of 3 million objects does not overflow the stack. `copy` of a tree of one million nodes takes at most 2 times a function written by hand.
10. **Memory:** the model of `own` covers reading beside a `ref`, two places in the same call, `ref` to a scalar and to a `struct`, and the `catch` that undoes. With at least 100,000 random programs, no accepted one uses memory after it was freed, frees it twice or leaks, and the compiler and the model accept the same ones. Each rule broken on purpose in the model is noticed. `set` gives the result of copying `source` first, in 100,000 random cases, at least half of them with the two parts overlapping. In 100,000 random statements that write or go through a place in a managed array, while a function called in it makes the array grow, shrink or change its elements, the result is that of [finding the place last](#a-place-is-found-last), with the memory left behind by a `push` filled with another value.
11. **`readonly` objects:** in 100,000 random programs without a second name of the object and without a function in a field, an object that was only given as `readonly` never changes. Each line of the table of section 7, `...`, destructuring, `copy`, and a generic with a limit appear in at least 5,000 accepted programs in which the value that came through that form is then changed, where its type allows, or its object is changed by who owns it. The programs refused for trying are counted apart. Each rule broken on purpose is noticed.
12. **Who called:** in 10,000 random programs with a defect, also in recursion, function literals, `sort` and expanded functions, the lines are those of a stack kept by the test itself. No instruction is added to a call: the instructions of each call in a fixed set of programs, from the first argument to the use of the result, are compared with those of the version of the compiler from before this part, whose commit is written down first. They are the same, except the addresses. The same programs with and without the table have the same instructions. In at least 1,000 of the programs with a `D0001`, for each kind of `a`, the index and the length are those that the test computed by itself. They cover an index of each type, `length` itself, the largest `u64`, an empty array, and an array that changes its size in the middle of the statement. The whole error output is the same with and without the optimizer, also when the check was moved out of a loop, and the instructions of the path in which the index is right are the same with and without this line.
13. **Executables:** `gdb` on Linux shows the names of the functions of a stopped program and who called them. On Windows, `RtlVirtualUnwind` walks the stack from inside any function to `main`. On Windows, the file has the marks of a random address with 64 bits and the relocations, and ten copies of it with different names, on a real or virtual Windows, all work and use at least two addresses.
14. **Replacing functions:** in a project of 100,000 lines, saving a file with one changed function puts it to use in at most 100 ms, with the wait included, in the median of 100 changes, on Linux. In 1,000 random changes of several functions, during calls, each function writes the version of its text: each call has only one version from start to end, and every call of a declared function that starts after the first one with the new version has the new one, whichever the function. A function literal created before keeps the old one. It also works with the program waiting for input and in a loop without calls. On both systems, the test looks at every view of the memory with the code, and tries to write through each one and through the file.
15. **`readText`:** reading a file of 100 MB uses at most 1.1 times its size of memory, on Linux.
16. **Version 0.4.0** has its own [criteria](#040-is-ready-when), and so does [version 0.6.0](#060-is-ready-when).
17. **Tokens,** counted with `o200k_base`:
    - `types guide` covers this stage and still has at most 8,000 tokens.
    - Five small programs, each with its version in TypeScript, are written in a commit before the implementation: moving an array of points, a sort by exchange, a state that can be undone, a transaction, and reading a file inside a folder. The five in Types have, together, at most 1.1 times the tokens of those in TypeScript. If one of them has more than 1.3 times, the reason is published.
    - The number for the whole collection of item 3 is published with each version. For the 23 programs of today it is 1.30, as the ratio of the totals.
    - The 1.1 is the goal of this stage only. It does not replace that of the final [test with agents](teste-de-agentes.md), which stays 1.00 with the guide counted.
    - Who reviews the five in TypeScript is not who works on the compiler, and does it before the first count.

**If a goal is not met,** it is not changed, and the stage is not ready. Only the coordinator of the project can end the stage without it, and this document then says which one, the number and the reason, before the version is published.

### Order

Each part is a pull request that passes the whole validation alone:

1. [Version 0.4.0](#14-version-040): what leaves, the name `f32`, assigning to a `ref` parameter, the order of the cases of a union, the calls to itself and `openInside`.
2. Reading beside a `ref`, the exchange, and the `catch` that undoes. The five programs of item 17 are written before it.
3. `f32`, `struct`, `[T; N]`, `ref` to them, `fill` and `set`. They come before the optimizer because the form of the data in the memory decides a large part of the time: in three programs written in C with the arrays and the checks of Types, `clang -O2` itself took from 1.09 to 2.5 times the reference.
4. The new programs of item 3, and then the optimizer, with who called and the symbols, which need the same description of the stack. How arrays are allocated and grow is part of it.
5. `copy`.
6. `readonly` objects.
7. `raw` with pointers in `std`, `--costs`, `audit`, ASLR, name and version, and `readText`.
8. Replacing functions.
9. [Version 0.6.0](#19-version-060): `Math` and visiting an array that changes. It comes after the optimizer.

If the stage becomes too long, `copy` is the first to go to Types-5, without changing its design.

## 19. Version 0.6.0

This section says what version 0.6.0 adds to `Math`, and what it stops accepting. All of it is in the compiler. `compatibleSince` becomes `0.6.0`, and each line of [what it stops accepting](#what-060-stops-accepting) is in `breaking`.

### `Math`

| Form | Result |
| --- | --- |
| `Math.exp(x)` | *e* raised to `x` |
| `Math.log(x)` | The natural logarithm of `x` |
| `Math.pow(x, y)` | `x` raised to `y` |
| `Math.sin(x)`, `Math.cos(x)` | The sine and the cosine of `x`, in radians |
| `Math.PI` | The `f64` nearest to π, `3.141592653589793` |

```ts
function softmax(ref scores: f32[]): void {
  let total: f32 = 0;
  for (let i: usize = 0; i < scores.length; i++) {
    scores[i] = Math.exp(scores[i]);
    total += scores[i];
  }
  for (let i: usize = 0; i < scores.length; i++) {
    scores[i] /= total;
  }
}
```

- The functions take `f64` or `f32`, and the result has the type of the argument. The two arguments of `pow` have the same type. An integer is `T0302`. A literal takes its type as in `Math.sqrt` and, in `pow`, as in `Math.min`. They have no effect, throw nothing, and no argument causes a defect.
- `Math.PI` is always `f64`. `f32(Math.PI)` is the `f32` nearest to π. Assigning to it is `T0203`.
- **The result is correctly rounded:** it is the number of the type nearest to the exact result, ties to even, rounded once. A result beyond the largest number becomes an infinity, and a very small one is rounded among the subnormals, or to zero, as in the operations of IEEE 754. In `f32`, rounding the correct `f64` a second time can give another number, and is not enough.
- So there is only one right answer. It is the same on Linux and on Windows, with any processor, with and without the optimizer, computed by the compiler or by the program, and in every later version.
- JavaScript does not fix the precision of these functions, so the last digits can be different from those of Node. The special values are those of JavaScript. When two lines serve, the first one wins:

| Call | Result |
| --- | --- |
| `pow(x, 0)` and `pow(x, -0)`, with any `x`, also `NaN` | `1` |
| Any function with `NaN` | `NaN`. In `pow(1, NaN)`, IEEE 754 gives `1` |
| `exp(0)`, `exp(Infinity)`, `exp(-Infinity)` | `1`, `Infinity`, `0` |
| `log(1)`, `log(0)` and `log(-0)`, `log(Infinity)` | `0`, `-Infinity`, `Infinity` |
| `log(x)`, with `x < 0` | `NaN` |
| `sin(0)`, `sin(-0)` | `0`, `-0` |
| `cos(0)` and `cos(-0)` | `1` |
| `sin` and `cos` of an infinity | `NaN` |
| `pow(x, Infinity)` and `pow(x, -Infinity)`, with `x` equal to `1` or `-1` | `NaN`. IEEE 754 gives `1` |
| `pow(x, Infinity)`, with `x` strictly between `-1` and `1`; beyond them | `0`; `Infinity` |
| `pow(x, -Infinity)`, with `x` strictly between `-1` and `1`; beyond them | `Infinity`; `0` |
| `pow(x, y)`, with a finite `x < 0` and a finite `y` that is not an integer | `NaN` |
| `pow(x, y)`, with `x` equal to `0`, `-0` or an infinity | `0` or `Infinity`, by the sign of `y`. Negative only if `x` is negative, also `-0`, and `y` is an odd integer |

- A `NaN` that comes out of one of these functions always has the same bits: `0xfff8000000000000` in `f64` and `0xffc00000` in `f32`, those of `0.0 / 0.0`.
- **Where the code comes from:** it is our own, written in Types from the published algorithms, as the reading of `f64` is, so that [no compiled program requires a notice](../THIRD-PARTY.md#in-the-programs-that-you-compile). The tables of numbers are made by a script of the repository, and the validation compares them with what it makes. Code of another project, such as CORE-MATH, is not adapted: its license, MIT, asks for a notice.
- **How the rounding is decided:** each function computes the result with a bound of its error, written and proved beside the code, and returns only when every number inside of the bound rounds to the same one. If they do not, the next step computes again with more precision. It never returns a guess.
- **Ties come first.** More precision never decides an exact result that falls halfway between two numbers, so it is found before the steps. In `exp`, `log`, `sin` and `cos` there is none. `pow` has many, also among the subnormals: `pow(2, -1075)` is halfway between zero and the smallest `f64`, and gives `0`. A result that is itself a number of the type, such as that of `pow(3, 2)`, can be found before too, but only to save time.
- **The last step** either has a proof that it always decides, or doubles its precision until it does. Up to 4,096 bits, its numbers are on the stack. Beyond that they need memory, and if there is none the program ends with 105, as in any other lack of memory. No argument that gets there is known.
- The code does not use a multiplication fused with an addition, or any instruction that only some processors have, unless the bits are the same without it.

**Similar forms**

| New | What does something similar | Decision |
| --- | --- | --- |
| `Math.pow(x, y)` | `x ** y`; `x * x` | `**` stays out, and is `T0102`. `x * x` stays: it is multiplication, also on integers |
| `Math.exp(x)` | `Math.pow(Math.E, x)` | `Math.E` stays out: it is rounded, so raising it to `x` is less exact than `exp`. `Math.exp(1.0)` gives the same number |
| `Math.log(x)` | `Math.log2`, `Math.log10` | They stay out until a program needs them. `Math.log(x) / Math.log(10)` rounds three times: with `1000`, it gives `2.9999999999999996` |
| `Math.pow(x, 0.5)` | `Math.sqrt(x)` | Both stay, because `pow` takes any `y`. For a square root, `sqrt` is the way, and the guide says so. They differ only in `-0` and `-Infinity` |
| `Math.PI` | `3.141592653589793` | Both stay: a literal cannot be refused. The guide only shows `Math.PI` |
| `Math.sin(x)`, `Math.cos(x)` | `tan`, `atan2`, `tanh` and the others | They stay out until a program needs them |

A name that `Math` does not have is still `T0311`, and the message now lists what it has: `` `Math` has no function `tan`: it has `abs`, `ceil`, `cos`, `exp`, `floor`, `log`, `max`, `min`, `pow`, `sin`, `sqrt` and `trunc` ``. For a field, such as `Math.E`, it says that it only has `PI`.

### Visiting an array that changes

This is about `map`, `filter`, `find`, `findIndex`, `some`, `every` and `reduce`, when `f` changes the size of the array being visited. Until 0.5, the elements that `f` adds are also visited. In JavaScript they are not, so a `filter` can return 1,000 elements here and 3 there, without a warning.

- **In 0.6.0, the visit does not go past the length that the array had at the start.** If it gets there and the array is longer, it stops the program with the defect `D0010`:

```ts
const more = list.filter((n) => {
  if (n < 3) { list.push(n + 10); }   // `list` grows during the visit
  return n > 1;
});                                   // D0010, at `filter`
```

- The first line in the error output has the reason at the end, after the position, which is that of the name of the method:

```
defect D0010 array_grew at main.ty:1:19: `filter` visits only the elements that were there when it started: add the others after it, or use `for...of`
```

- `types test` shows the reason after the name, as in `D0009`: `` D0010 array_grew: `filter` visits only ... ``.
- **The start is when the method starts,** after its arguments are evaluated. In `list.filter(make(list))`, what `make` adds is already there, and is visited.
- **This is exactly where the two rules part.** A program that does not reach the defect has the result it had in 0.5, and the one of JavaScript, except for what is said below about an array that shrinks. So these are not a defect: `f` adds elements and `some` or `find` stops before the end; or `f` adds elements, and the array is no longer than at the start when the visit gets there.
- **If the array shrinks, the visit ends at the first index that no longer exists.** The index goes up by one before each call and is compared with the current size, as before. No element is visited twice because of its index, but taking one from the front, as in `shift`, makes the next one be skipped, as in JavaScript. An element changed before its turn is visited with the new value.
- When it ends early, `map` and `filter` return what they have so far, `reduce` returns the total so far, `some` returns `false`, `every` returns `true`, and `find` and `findIndex` return `null`. Two answers differ from JavaScript, because an array of Types has no holes: there, `map` returns an array of the first length, with holes at the end, and `find` and `findIndex` still call `f`, with `undefined`.
- **`sort(f)` stops with `D0010` if the array is longer at the end than at the start.** It sorts a copy, and until 0.5 it then replaced the whole content, so what `f` had added was lost without a warning. JavaScript keeps it after the sorted elements. The check is after the last call of `f`, before anything is written, and the reason is `` `sort` would lose the elements added while it sorted: add them after it ``. If the array is not longer, the result is that of JavaScript, also when `f` removed or changed elements: the sorted elements of the start. If `f` throws, there is no defect, as in [Types-2](types-2.md#9-arrays).
- `for...of`, also with `entries()`, does not change: it visits what is added, here and in JavaScript. It is the way to go through an array that grows, such as a list of pending work.
- **A later version 0.x takes the defect away,** and the visit then ends at the length of the start, and `sort` keeps what was added after the sorted elements, as in JavaScript. Then no result of 0.6.0 changes: what stopped starts to work. That version is listed in this document before a test changes.
- The compiler does not refuse this case, because the array can have another name inside `f`.

### What 0.6.0 stops accepting

| Accepted by 0.5 | In 0.6.0 |
| --- | --- |
| A method of the list above that visits elements added by `f` | Compiles, and stops with `D0010`. Use `for...of`, or add the elements after the visit |
| `sort(f)`, when `f` adds elements to the array, and it is longer at the end | Compiles, and stops with `D0010`. Add the elements after it |
| A `ref` to a number or a `struct` that only answers, in a function in which a `default` inside of a loop or of another `switch` has a `break` | `T0302`, by the [rule](#3-ref-to-a-scalar-or-a-struct) that refuses the others. 0.5 accepted it by a [defect of the compiler](https://github.com/Gabuito/types/issues/111). The message is that of the others, and says to return the value instead |
| A number, a `boolean`, a `string` or a function lent to a `ref` parameter of type `T` or `T \| null`, with `T extends {}` | `T0302`, at the argument, by the [same rule](#3-ref-to-a-scalar-or-a-struct). 0.5 accepted it by a [defect of the compiler](https://github.com/Gabuito/types/issues/124). Take the `ref` away from the parameter and from the call, and return the new value if it changes. Inside a generic, a place whose type is `T` is not checked again for each type argument. An object or an array can still be lent |

A search of the text found two programs of the tests that visit elements that `f` adds, both in `compiler/test/programs-2.txt`: the `filter` of `ns` and the test of the element added during the method. The first starts to use `for...of`, with the same output. The second is divided: the part that adds expects `D0010`, and the part that takes away stays. The random programs with managed arrays use the new rule as reference. The two tests of `compiler/test/rejected-1.txt` that expect `T0311` in `Math.PI` and in `Math.sin` become accepted, with the result checked, and `Math.E` and `Math.tan` take their places, with the new message. If the implementation finds another test, it is brought here before the test changes.

### 0.6.0 is ready when

1. **`f32`:** `exp`, `log`, `sin` and `cos` give the right bits for **all** the 2^32 values. `pow` gives them for the hard pairs of item 3 and for 100 million random **useful** ones: those with a finite result that is neither zero nor one. In at least 10 million of them, `x` is negative and `y` is an integer. To get them, `x` is drawn by its bits, and then `y` in the interval that keeps the result finite and not zero. One million more pairs are drawn only by their bits.
2. **`f64`:** `exp`, `log`, `sin` and `cos` give the right bits for 10 million random arguments each, drawn by their bits, and for as many drawn where the result is useful: `exp` from -746 to 710, `log` from 0.5 to 2, and `sin` and `cos` from -1,000 to 1,000. `pow` gives them for 10 million useful pairs, drawn as in item 1, at least one million of them with a negative `x`, and for one million drawn only by their bits.
3. **Hard cases:** the published ones, in which the exact result is nearest to the middle of two numbers, with their source; arguments of `sin` and `cos` near the multiples of π/2, also very large ones; the limits of overflow, of the subnormals and of zero; and, in `pow`, every kind of exact result and of tie, also among the subnormals. If a list comes from another project, its origin and license enter [THIRD-PARTY.md](../THIRD-PARTY.md) first. It stays in the tests, and never in a compiled program. For `pow` in `f64`, the published lists do not cover every `y`. The one of CORE-MATH, `pow.wc`, is run whole once for each change of the code or tables of `pow`, and stays out of the repository. Each validation runs the pairs that our test builds: every kind of exact result and of tie.
4. **The reference** is a calculation with more precision, by a program that shares no code or table with ours, such as MPFR. It is used only in the tests, and is not distributed. For most of the values, a faster one can be used when its own bound of error decides the result; the others go to the slow one.
5. **The same bits:** a fixed list of one million arguments of each function has the same digest on Linux and on Windows, with and without the optimizer, and when the compiler computes the constants.
6. **The bound of each step is true.** On all the arguments of item 3 and on one million random ones of each function, useful as in items 1 and 2:
   - The real error of each step, measured against the reference, is never larger than the bound that is written. The largest ratio between the two is published.
   - Each step after the first is also run as if it were the first, going on to the next when it does not decide, and gives the right bits. The test counts how many times each step decided.
   - With a step made to answer without looking at its bound, the test finds a wrong result.
   - The proof of each bound, and the proof that the last step decides or goes on, are reviewed by someone who did not write them, before the code enters `main`.
7. **Each line of the table of special values,** in `f64` and `f32`, has a test, with the bits.
8. **What it costs:** the time of each function, in `f64` and `f32`, is measured against the C library of the system and published. There is no goal. A program that uses none of the functions has none of their code or tables.
9. **Visiting:** in one million random programs, in which `f` adds, removes and changes elements, each of the seven methods gives the result of the rule above, and the visited elements and indexes are those of JavaScript, without the calls of `find` and `findIndex` with an index that no longer exists. In one million more, `sort(f)` gives the result of JavaScript or, if and only if the array is longer at the end, `D0010`. Of each million, at least 50,000 end in `D0010`. In every one of the visits that do, 0.5 visits an element that JavaScript does not. No other program changes its result.
10. **Compatibility:** all previous tests pass, with the changes listed above and no other, and the compiler compiles itself with identical bytes.

Items 1 and 2 take hours, so they run once for each change of the code or tables of a function, and what they gave is written down with the commit. Each validation runs items 3, 5 and 7, and at least 100,000 random arguments of each function and type: nine of every ten useful, as in items 1 and 2, and the others drawn only by their bits.
