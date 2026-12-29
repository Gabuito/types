# The bounds of `Math.exp`, `log`, `sin`, `cos` and `pow`

The code is in [`lib/math.ty`](../lib/math.ty), and its numbers in [`lib/tables.ty`](../lib/tables.ty), which [`tables.ts`](tables.ts) writes with integers only. These files prove that each step only answers when its answer is the number nearest to the exact result:

- this one: what the functions share;
- [`exp.md`](exp.md), [`log.md`](log.md), [`turn.md`](turn.md) (`sin` and `cos`) and [`pow.md`](pow.md).

Someone who changes the code or a constant changes the proof too, and runs `node compiler/test/math-bounds.ts`, which measures the real error of each step against the bound written here.

## Notation

`fl(v)` is the `f64` nearest to `v`, ties to even: the only thing that `+`, `-` and `*` do here. For `2^e <= |v| < 2^(e+1)`, `|fl(v) - v| <= 2^(e-53)`. "Exact" says that `fl(v) = v`. `⌊v⌋` is rounding down.

In the second step, a *unit* is `2^-128` in a number of type `#Fixed`, and `2^-127` in a `#Wide` that is from 1 to 2, whose first bit is the top one of `high`. In the last one, `U = 2^(-64·size)`.

## `#nearestBits` and `#rounded`

`#nearestBits(high, low, more, k, single)` rounds `V·2^k`, where `V = (high:low)·2^-127` is from 1 to 2, or, with `more`, any number strictly between it and the next one of 128 bits. The type has 53 bits and the smallest exponent -1022, or 24 bits and -126.

- `drop` is how many bits of `high` leave: 11 (or 40), and one more for each power of 2 below the smallest normal number. With `drop > 64`, `V·2^k` is less than half of the smallest subnormal, and the result is 0. With `drop = 64`, only `high` can be more than half.
- `rest` is compared with a half. In a tie of `high`, `low` and `more` decide if it is really a tie, which goes to the even one.
- In `f64`, adding `kept` to the exponent makes the carry from `2^53` go to the next power of 2, and, from the largest number, to infinity. In `f32`, `kept·2^(k+drop-63)` is an exact `f64`. If it is `2^128`, converting it to `f32` gives infinity, which is what a number from the last middle up rounds to.

Rounding does not change the order. So, if an exact number, not a tie, is in an interval whose two ends round to the same number, it rounds to it too. `#rounded(high, low, error, k)` does this for the interval from `high:low` to `error` units more. It rounds each end as if there were something more after it, so the exact number may be anywhere strictly between the two ends. If the sum passes 2 (`top` is 0), that end is a little more than `2^(k+1)`, and rounds as the smallest number after it.

**`f32`.** Each function computes the `f64` nearest to the exact result, `R`. A number between two neighbours of `f64` is on the same side of every middle of two `f32` as they are, because these middles are numbers of `f64`. So `f32(R)` is right unless `R` is itself one of these middles. `#isBetween` finds them: 29 bits leave a normal number, and up to 53 a subnormal one. Then the last step runs again, and rounds once, to `f32`.

## `#times`

`#times(ah, al, b)` is the two high words of the product of two numbers of 128 bits. It adds `ah·bh`, `⌊ah·bl/2^64⌋` and `⌊al·bh/2^64⌋`, and leaves `al·bl` out. Three parts are lost, each one less than 1 unit: the result is from 0 to 3 units less than the exact one. The sum of the low words has a carry of 0, 1 or 2, and both comparisons count it.

## `#power128(y, down)`: `e^y`, or `e^-y`

`y` is any `#Fixed` less than 746.001. `L = ln 2/128`, and `S` is `L` cut in 192 bits, so `0 <= L - S < 2^-192`.

1. **`n` and the rest.** Going up, the rest is `⌊y - nS⌋`, and going down it is `⌊nS - y⌋`, always in units of `2^-128`: the third word of `nS` borrows one unit, or is only left out. The loop accepts a rest from 0 to `⌊S⌋`.
   - *It stops.* Going up: if `n` is too small, the rest is more than `⌊S⌋`, so `y - nS > S`, and with `n + 1` the rest is still not negative: from there on it only goes down. If the rest is negative, with `n - 1` it is less than `S`, so it is at most `⌊S⌋`, or still negative: from there on it only goes up. The two directions never mix. Going down is the same with the signs changed.
   - *It is short.* `guess` has an error of less than `2^-35`, so the first `n` is at most one away from the end.
   - `n <= 137,762 < 2^18`, so the products of `n` do not overflow, and `n·(L - S) < 2^-174`.
   - So the computed `r` is less than `1 + 2^-46` units below the exact one, `R`, and at most `2^-46` of a unit above it. And `r <= S < 0.00541522 < 2^-7.5`.
2. **The series.** `h` starts in 1/12!, and each turn does `h = ⌊1/i!⌋ + times(r, h)`. The error of a turn is less than `1 + 3 + 2^-7.5·(the one before) < 4.03` units. Then `times(r, times(r, h))` has less than `3 + 2^-7.5·(3 + 2^-7.5·4.03) < 3.02`, and adding `r` has none. What the series leaves out is less than `r^13/13!·1.001 < 2^-130`: 0.3 of a unit. The error of `r` counts at most `e^r < 1.006` times: 1.01. In all, `h` is from 0 to 4.4 units below `e^R - 1`, or up to `2^-45` above it.
3. **The table.** With `T = 2^(j/128)` cut in 127 bits, `value = T + times(T, h)`, now in units of `2^-127`. The product has an error of 3, that of `h` counts `T/2 < 1` times, 4.4, and that of `T` counts `e^R`, 1.006.

**So the exact result is from `2^-45` of a unit below `value` to 8.5 units above it, times `2^(k-127)`.** The exact `T·e^r`, with the computed `r <= S < L`, is less than `2^(127/128)·2^(1/128) = 2`, and everything after `r` is rounded down, so `value` never reaches 2.

## The numbers of the last step

They have `size` words of fraction and one more. A product is exact, and then cut: 1 `U`. `#bigDivide` divides by less than `2^32`, cut: 1 `U`. Adding and doubling have no error of their own, and halving is cut: 1 `U`. `size` starts at 8, and doubles. It never passes `2^27`: `#nextSize` ends the program with 105, although the memory ends before.

**`#bigPower(y, s, down)`** gives `v·2^k`, with `v` from 1 to 2, near to `e^(±y·2^s)`, for `y < 2^-8`. Let `E` be the error of `y`.

1. Each term is the one before times `y`, cut, divided by `i`, cut. Its error is less than `2 + 2^-8·(the one before) + E·(the term before)`, so less than 2.01 `U`, plus that of `E`, whose sum over the terms is at most `1.004·E`. A term is less than `2^(-8i)`, so there are at most `8·size` of them, `i <= 8·size + 1 < 2^32`, and what is left out is less than 3.1 `U`. The sum has less than `(16.1·size + 4)·U + 1.004·E < 17·size·U + 1.004·E`.
2. If the sum is less than 1, it is doubled, with its error.
3. The number is now from 1 to 2, so its relative error is at most that error. A square doubles the relative error, and is cut: 1 `U`. Halving it when it passes 2 cuts it again: 1 `U`. After `s` squares, it is less than `2^s·((34·size + 2)·U + 2.01·E)·(1 + 2^-100)`.

So **the relative error of `v` is less than `2^s·((34·size + 3)·U + 2.02·E)`, to either side.** Here `s` is always 18, and `746/2^18 < 2^-8`.

**`#bigNearest(a, lost, k)`** rounds `a·2^(k+1)`, with `a` from 1/2 to 1 and an error of less than `2^(64·lost)·U`. Let `M` be the words of `a` from the one in `lost` up to the third from the top, as one integer. The code goes on only if `M` is not 0 and not the largest one.

- Then adding or taking away less than one unit of `M` changes `M` by at most 1, and never carries to the two top words, nor borrows from them. So the exact number is between `high:low` and the next one.
- It is not `high:low` itself, because it is not a multiple of `2^-128`: each file says why. So `#nearestBits` with `more` is right.
- *It ends.* If `M` were 0, or the largest one, for every `size`, the exact number would be as near as one wants to a multiple of `2^-128`, so it would be one.

**`#bigTop(a, lost error)`** receives an `a` with less than `2^63·U` of error. It is halved until its integer part is 0, each time with 1 `U` more and half of the error before, and then its first bit is the top one. If instead it is less than 1/2, it is doubled `j` times, and the error with it: less than `2^(64 + j)·U`. The code counts one word more in `lost` at the first doubling, and at each 64 after it, so `64·lost >= 64 + j`. If the words end first, the step does not know, and `size` doubles.

## What was measured

On 29 December 2026, with this code and these tables. The bits and the errors take hours, so they run once for each change of the code or the tables, and not in each validation.

**The bits**, against `compiler/test/math-reference.ts`, with no wrong result:

| | `f32` | `f64` |
| --- | --- | --- |
| `exp`, `log`, `sin`, `cos` | all the 2^32 arguments, each function | 10 million drawn by their bits and 10 million useful ones, each function |
| `pow` | 150 million useful pairs, a third of them with a negative `x`, and 1 million drawn by their bits | 15 million useful pairs, a third of them with a negative `x`, and 1 million drawn by their bits |

**The published list of hard pairs of `pow`,** [`pow.wc`](https://gitlab.inria.fr/core-math/core-math/-/blob/master/src/binary64/pow/pow.wc) of CORE-MATH, stays out of the repository. All its 1,003,663 pairs give the right bits: in the normal order, starting in the second step, and only with the last one. 13,973 of them are too hard for 128 bits, and the last step decides them. The error of the first step is at most 0.60 of its bound, and in the second the exact result is from 0.048 to 0.93 of its interval. Without the bound of the first step, 71,798 results are wrong. The file is that of 29 December 2026, with SHA-256 `74fd2b124210611d21021706c4ff983cfe60dd264ae3be8bbfbf14fde5fa5084`, and runs with `math.ts --file` and `math-bounds.ts --file`.

The 2^32 arguments were compared with the C library in `f64`, whose error is less than `10^-15` of the result, and MPFR decided those that this error leaves open. The rest runs with `math.ts --draw`.

**The error of each step**, divided by its bound (`math-bounds.ts --count 250000 --slow 250000`, with the seeds 901 to 905). More than one million useful arguments of each function went through each step, one step at a time:

| | First step, the largest | Second step: where the exact result is in its interval | Decided by the first, the second and the last |
| --- | ---: | ---: | ---: |
| `exp` | 0.61 | 0.062 to 0.47 | 1,085,706, 44,110 and 0 |
| `log` | 0.59 | 0.002 to 0.94 | 1,186,445, 1,568 and 0 |
| `sin` | 0.58 | 0.38 to 0.59 | 1,127,126, 67,631 and 0 |
| `cos` | 0.53 | 0.38 to 0.59 | 1,127,252, 67,555 and 0 |
| `pow` | 0.62 | 0.049 to 0.95 | 1,191,878, 43,311 and 10 |

- The interval of the second step is from 0 to 1, and it is one-sided: the exact result only has to be inside.
- The error of the last step is less than a millionth of its bound, which is counted in whole words.
- These counts have the hard cases, five times, so many more than usual reach the second step. **Without the bound of the first step,** each run finds from 4 to 231 wrong results in some 300,000 arguments. Without that of the second, it finds none there, but 6,963 in the published list of `pow`, above.

**The time** of a call, with useful arguments (`math-speed.ts`), against the C library of the system, glibc 2.39, on an Intel Xeon of 2.6 GHz:

| | `f64` | C | | `f32` | C | |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `exp` | 16.7 ns | 7.1 ns | 2.4 times | 17.7 ns | 2.3 ns | 7.7 times |
| `log` | 13.2 ns | 3.7 ns | 3.6 times | 17.4 ns | 2.1 ns | 8.3 times |
| `sin` | 22.4 ns | 11.0 ns | 2.0 times | 27.6 ns | 5.1 ns | 5.4 times |
| `cos` | 22.2 ns | 10.9 ns | 2.0 times | 25.8 ns | 5.1 ns | 5.0 times |
| `pow` | 76.6 ns | 19.5 ns | 3.9 times | 73.2 ns | 7.4 ns | 9.9 times |

The C library does not promise the nearest number. In `f32` our functions calculate in `f64` first, which costs the same and gives most of the difference.
