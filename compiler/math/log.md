# `log`

Read [the shared part](README.md) first.

## Before the steps

- `log(±0)` is `-Infinity`; infinity gives itself; a negative number and `NaN` give `NaN`.
- `log(1)` is 0, and the first step gives it: every term is 0. For any other `x`, rational and positive, `ln x` is transcendental (Lindemann): **it is not a tie, nor a multiple of a power of 2.** And `|ln x| > 2^-54`, so no result is subnormal.

## `#partsOf`

`x = z·2^k`, with `z` from 0.6875 to 1.375. A subnormal `x` is first multiplied by `2^52`, exact. `i` is the exponent and the first bits of `z`: 128 parts of equal size inside of each power of 2. `c = CLOSE[i]` is `p/128` if `z < 1` and `p/256` if not, with at most 8 bits, near to `1/z`. In the parts on the two sides of 1, `c = 1`.

**`r = z·c - 1` is exact.** `high` has the first 26 bits of `z`, so `high·c` has at most 34, and `high·c - 1` is exact: a multiple of `2^-34` less than 1. `z - high` has at most 27 bits, and its product by `c` at most 35. `z` is a multiple of `2^-53` and `c` of `2^-7`, or `2^-52` and `2^-8`: `r` is a multiple of `2^-60`, and `|r| < 2^-7`: 53 bits.

From the tables (a script finds these limits): `|r| <= 0.0055848` if `c` is not 1. If it is, `-2^-8 <= r < 2^-7`.

`ln x = k·ln 2 - ln c + ln(1 + r)`. `LN2_A` and `CLOSE_LOG[i]` are multiples of `2^-42`, and `LN2_B` and `CLOSE_REST[i]` have the rest. `s = k·LN2_A + CLOSE_LOG[i]` is exact: `LN2_A` has 42 bits, `k` at most 11, and `|s| < 2^10`. It is 0 only if `k = 0` and `c = 1`. If not, `|s| >= 0.00778`, and `|s| >= 0.69` if `c = 1`: always more than `|r|`. And `|s + r| > 0.0039`.

## First step: `f64`

`near = fl(s + r)`. Since `s` is 0 or larger than `r`, `s - near + r` is exact, and is what `near` lost. The rest is

- `B = k·LN2_B + CLOSE_REST[i]`: less than `2^-33.9`, with less than `2^-86` of error, and less than `2^-91` from the exact one;
- `q`, near to `ln(1 + r) - r = r²·(-1/2 + r/3 - r²/4 + …)`.

**With `s` other than 0.** Everything in units of `2^-69`. There are two cases: `c` is not 1, and `r² < 1.022·2^-15`; or `c = 1`, and `r² < 2^-14` with `r > 0`, or `r² <= 2^-16`. In all of them `|q| < 2^-15`, because with `r > 0` it is less than `r²/2`.

| Error | `c` is not 1 | `c = 1`, `r > 0` |
| --- | --- | --- |
| `r2`, times `W = 1/2 - r·c3` | 1.01 | 1 |
| `W`: its difference is rounded with `2^-54`, or `2^-55` if `W < 1/2`; `r·c3`, with `2^-62`; and `c3`, with less than `3·2^-55`, counts `r` times. All times `r²` | 1.05 | 1.06 |
| the product by `r2` | 1 | 1 |
| `q + B` | 1 | 1 |
| the last sum, of less than `2^-15` | 1 | 1 |
| what the series leaves out, `r^10/10` and less | 0.01 | 0.06 |
| Sum | 5.1 | 5.2 |

`#LOG_ERROR` is 9. Rounding `low ± error` has at most 1 more: 6.2 of 9.

**With `s = 0`.** Then `near = r`, `B = 0`, and `low = q`. Relative to `r²`, in units of `2^-54`: `r2`, 1.01; `W`, 1.06; the product, 1.01; the series, `r^8/10`, 0.03. The sum is 3.2, and rounding `low ± error` has 1.01 more. `#LOG_ERROR_NEAR` is 4.25. `r² >= 2^-106`, so nothing here is subnormal.

## `#lineOf`: the logarithm in two numbers

The next steps, and `pow`, start from `near + low`. `high` has the first 26 bits of `r`, `rest = r - high`, and

`ln(1 + r) = r - high²/2 - rest·(r + high)/2 + r³·c3(r)`,

where `c3 = 1/3 - r/4 + …` goes up to `r^10/10`. `b = high²/2` is exact, with 52 bits. `a = fl(s + r)` and `c = fl(a - b)`, and what each one loses is exact, because `|a| > b`. At the end, `near = fl(c + tail)`, and `low` is exactly what it loses: `|c| > |tail|`.

**With `s` other than 0**, in units of `2^-77`, where `r³·c3 < 1.33·2^-23`:

| Error | |
| --- | --- |
| `r2`, times `r·c3` | 1.33 |
| `r·r2`, times `c3` | 1.33 |
| the product by `c3` | 2 |
| `c3`: the constant 1/3 has `0.67·2^-55`, its two sums `2^-55` each, and the rest less than `2^-66`; all times `r³` | 5.4 |
| the last sum, of less than `2^-22` | 2 |
| what the series leaves out, `r^11/11` | 0.1 |
| `B`, the sum of what was lost, and `rest·(r + high)/2`, which is less than `2^-39` | less than 0.01 |
| Sum | 12.2, which is 1.53 of `2^-74` |

**With `s = 0`**, relative to `2^-53·|r|³`: `r2`, `r·r2` and the product by `c3`, 0.335 each; `c3`, 0.67; the last sum, 0.335 for the part of `r³·c3`; the series, 0.02. The sum is 2.04. The other parts are smaller than this in another way:

- `r` is a multiple of `2^-53`, so `r + high` is exact. Its product by `rest` has at most `2n - 25` bits, where `n` are those of `r`: it is exact if `|r| < 2^-14`. If not, its error is less than `2^-9` of the unit.
- The sum of what `c` lost with this product, and the part of the last sum that comes from them, have less than `2·2^-53·(2^-53·|r| + 2^-25·r²)`. With `|r| >= 2^-14`, it is less than `2^-9` of the unit. With a smaller `r` it can be more than `|r|³` allows, so `pow` counts it apart: it is less than `2^-90·|r|`.

In both cases, the error is less than `2^-72`, and the sign of `near` is that of `ln x`.

## `#log128`: 128 bits

Let `y` be `|near + low|`, cut in units of `2^-128`, and `P` the value of `#power128` for `e^-y`, if the logarithm is positive, or `e^y`. Then `x·e^∓y = 1 + d`, and `ln x = ±y + ln(1 + d)`. `|d| < 2^-71`, so `d²/2` is less than `2^-14` of a unit.

`x = m·2^(p-52)` and `P·2^(k-127)`, with `m` and `P` from 1 to 2 as fractions, give `1 + d = m·P·2^(p+k-179)`, and `p + k` is 0 or -1. `m·P` is an integer, and its low 128 bits, with sign, are `d` in units of `2^-179` or `2^-180`: the first 1 is above them. Shifted by 51 or 52, they are `⌊d⌋`, in units. `P` is less than 8.5 units of `2^-127` below the exact one, which here are 17: the exact `d` is from `⌊d⌋ - 2^-13` to `⌊d⌋ + 18.1`.

- Positive: `|ln x| = y + d`, from `y + ⌊d⌋ - 2^-13` to `y + ⌊d⌋ + 18.1`. The code takes 1 away.
- Negative: `|ln x| = y - d`, from `y - ⌊d⌋ - 18.1` to `y - ⌊d⌋ + 2^-13`. The code takes 19 away.

`d²/2`, always taken from `ln(1 + d)`, adds less than `2^-14` to the lower side of the first and to the upper side of the second.

**In both, the exact one is from 0 to 20 units more than the result.** Cutting `y` has no error: `d` is that of the `y` that was used. If `d` is negative, its words carry one unit to `whole`, or borrow it, and `full` takes this back.

## Second step

With an integer part of `up` bits, the number goes down by `up`: it loses less than 1 unit, and 20 becomes at most `⌊20/2^up⌋ + 1`. The code uses 2 more. Without it, the number is doubled up to its first bit, and the 20 with it: `|ln x| > 2^-54`, so at most 54 times, and the error fits in 64 bits.

## Last step

`#bigLog` improves `y` with `y + d - d²/2`, where `d = x·e^-y - 1`, computed by `#bigPower`. If `y` has an error of `e`, the new one has less than `e³`. It starts with less than `2^-72`, and the loop goes on until `3^turns >= size`: `72·size` bits, more than the `64·size` that there are.

In the last turn, cutting `|y|/2^18` gives `E = 1 U`, so `v` has a relative error of less than `2^18·(34·size + 6)·U`. Its product by the fraction of `x` is near to 1, or to 2 and then halved, and keeps this relative error: `d` has less than `2^18·(35·size + 7)·U`. `d²/2` has less than 3 `U`. So `y` has less than **`2^18·(36·size + 7)·U`**, which is less than `2^63·U` for every `size` up to `2^27`, and `#bigTop` decides.
