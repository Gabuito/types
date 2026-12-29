# `sin` and `cos`

Read [the shared part](README.md) first. `#turn(x, quarters)` is the sine of `x` plus 0 or 1 quarters of a turn, so both functions are the same code.

## Before the steps

- `NaN` and the infinities give `NaN`.
- `|x| < 2^-27`: `x - sin x < x³/6 < 2^-56.5·|x|`, and the nearest neighbour of `x` has its middle at `2^-54·|x|` or more: the result is `x`, also `±0` and the subnormals. `1 - cos x < 2^-55`, less than the `2^-54` of the middle below 1: the result is 1.
- For any other `x`, rational, `sin x` and `cos x` are transcendental (Lindemann): **no result is a tie, nor a multiple of a power of 2.**

## First step: `f64`, with `|x| < 2^18`

A *part* is `π/128`. `PART_A` has 27 bits, `PART_B` 28, and `PART_C` is the rest: `2^-65.5`. The three together are less than `2^-120` from `π/128`.

1. **The integer.** `n` is the nearest one to `fl(x·PARTS)`, with less than `2^-28` of error: `|n| < 2^23.4`, and `|x - n·π/128| <= (π/128)·(1/2 + 2^-28) < 0.012272 = 2^-6.348`.
2. **`a = x - n·PART_A` is exact.** The product has at most 51 bits. If `n` is not 0, `|x| > 2^-6.4` is a multiple of `2^-59`, the product is one of `2^-32`, and the difference is less than `2^-6.3`: 53 bits. `b = n·PART_B` is exact too, with 52.
3. **Two differences.** `g = fl(a - b)` and `r = fl(g - c)`, with `c = fl(n·PART_C)`. What each one loses is computed exactly (the sums of Knuth), and `t` is the sum of the two. Each is at most `2^-53·|r|·(1 + 2^-30)`, and at most `2^-60`. So `x - n·π/128 = r + t`, with less than `2^-95` of error: that of `c`, `2^-96`, that of `n` times the three parts, `2^-96.6`, and that of the sum `t`. And `|r| < 0.012273`.
4. **The angle.** `s` is `n` plus 64 for each quarter. Its bit 7 is half a turn, which changes the sign. Its bit 6 is a quarter, which exchanges the sine of the table with the cosine: `p` is `SINE[i]` and `±q` is `SINE[64 - i]`, the cosine, in two parts, of 27 bits and the rest, `2^-28.25`. Then

   `sin = p·cos(r + t) + q·sin(r + t)`.

   `q·high`, with 26 bits of `r`, is exact, and so is what `near = fl(p + q·high)` loses: `p` is 0, or at least `sin(π/128) > 0.0245`, more than `|r|`.
5. **`cosine`, near to `cos(r + t) - 1`.** `r² < 2^-12.69`. In units of `2^-67`: `r2`, times 1/2, 1; the difference inside, `2^-55·r²`, 0.62; the product by `r2`, less than `2^-13`, 1; the last difference, 1. The series leaves out `r^10/10! < 2^-85`, and `t²` and `r³t` are less than `2^-80`. Sum: 3.63.
6. **`sine`, near to `sin(r + t) - r`.** It is `r³` times nearly `-1/6`, plus `t`. In units of `2^-53·|r|³`: four roundings, of `r2`, `r·r2`, the product and `s3`, 0.69; `r^9/9!`, 0.09; the sum with `t`, 0.17 and `2^-105·|r|`; and `t·r²/2`, which is left out, 1. Sum: less than 2: `2^-71`.

**With `i` other than 0.** In units of `2^-67`. Every sum after `near` is less than `2^-13`, so it is rounded with at most 1.

| Error | |
| --- | --- |
| `cosine`, times `p <= 1` | 3.63 |
| `sine`, times `q <= 1` | 0.07 |
| `p·cosine` | 1 |
| `q·sine`, `q·(r - high)`, and the products by `SINE_TAIL` | less than 0.02 |
| five sums: `q·sine + p·cosine`, with `SINE_REST`, with `SINE_TAIL`, with `q·(r - high)`, and with what `near` lost | 5 |
| `SINE_REST·cosine`, left out | 0.62 |
| Sum | 10.4 |

Rounding `low ± error` has 1 more: 11.4. `#TURN_ERROR` is 11.6.

**With `i = 0`.** Then `p = 0`, `q = ±1`, both exact, and `low = ±fl((r - high) + sine)`. The result may be near to 0, so the bound is relative to `r`. In units of `2^-53·|r|³`: `sine` has less than 1.95; the sum, and rounding `low ± error`, 0.17 each for the part of `r³/6`. Together, 2.3: `#TURN_ERROR_CUBE` is 2.5. For the parts of `r - high < 2^-25·|r|` and `t`, those two have less than `2^-77·|r|`: `#TURN_ERROR_LINE` is `2^-75`. The error of `r + t`, `2^-95`, is inside of `#TURN_ERROR_REST`, `2^-88`.

A result that is not decided goes on, so an `x` very near to a multiple of `π/2` does too.

## Second step: 128 bits

`|x| = m·2^e`. `a` is `e/64` rounded down, and `b` the rest, so `x·2/π = m·2^b·2^(64a)·0.W0 W1 W2…`, where `W` are the words of `2/π`. The words before `a - 1` only give multiples of `2^64`, which are whole turns. Those after `a + 4` give less than `2^(53 + 63 - 320) = 2^-204`. So six words are enough. `words[5]` is the integer part, of which only two bits matter, and the next three are the fraction, less than `1 + 2^-12` units of `2^-192` below the exact one.

1. **The nearest quarter.** If the fraction is 1/2 or more, it becomes 1 minus itself, and the angle is counted back. This is exact if the last word is not 0. If it is 0, or the first one is, the step does not know.
2. **Two words.** The fraction goes up by `z` bits, `1 <= z <= 63`, up to its first bit, and only two words stay: `Q`, from 1/2 to 1. The exact one is from 0.5 below to 1.5 above, in units of `2^-128`.
3. **The angle** is `h·2^(-127-z)`, with `h = times(π/2, Q)`, from 0.785 to 1.571. In units of `2^-127`: the product has 3, `π/2`, cut, 1, and `Q` counts 0.79 times. The exact `h` is from 0.4 below to 5.2 above.
4. **The square**, `u`, in units of `2^-128`: `times(h, h)`, down by `2z - 2` bits. It is less than 0.617. The error is largest with `z = 1`: that of `h`, `2·0.785·5.2 = 8.2`; that of the product, 3; and that of cutting, 1. The exact `u` is from 0.7 below to 12.3 above.
5. **The series**: `v` starts in 1/32! or 1/31!, and each turn does `v = ⌊1/i!⌋ - times(u, v)`. If the exact `v` before is from `A` below to `B` above, the new one is from `3 + 0.617·B + 12.3·v` below to `1 + 0.617·A + 0.7·v` above, with the `v` before. While this `v` is at most 1/120, it never passes 6 below and 4.7 above. In the last one of the cosine, where it is 1/24, 6.4 below and 4.7 above. What the series leaves out is less than `2^-128`.
6. **The result**, in units of `2^-127`, where the last `v` is `w = times(u, v)`:
   - cosine, `1 - w/2`: the exact `w` is from 4.4 below to 12.1 above, so the exact result is from 6.6 below, with the cut of the half, to 2.2 above;
   - sine, `h - times(h, w)`: the exact `w` is from 3.8 below to 8 above, so the exact result is from `0.4 + 0.785·8 + 3 = 9.7` below to `5.2 + 0.785·3.8 = 8.2` above.

   In both, less than 16. The interval given to `#rounded` starts 16 below, and has 32, or twice that after doubling a result of less than 1. The result is at least 0.7, so one doubling is enough.
7. **The sign** changes with half a turn, and, in the sine, if the angle was counted back. `cos(-x) = cos(x)`, and the sine of a negative `x` changes at the end.

## Last step

First everything is `2^1088` times smaller, so that 17 of the words of fraction hold the integer part of `x`: `all = size + 17`, and `U' = 2^(-64·all) = 2^-1088·U`.

1. **`π/2 = 8·arctan(1/5) - 2·arctan(1/239)`** (Machin). Each term has less than 2 `U'` of error, and there are less than `18·all`, because each one is 25 times smaller than the one before, or 57,121: less than `36·all·U'`. The `k` that divides is less than `28·all`, which is below `2^32` for every `size` up to `2^27`, but not with `2^28`: this is the limit of `size`.
2. **`n`** is the integer part of `m·2^e` times the 1,344 bits of `2/π` that there are, with less than `2^-320` of error. No `f64` is that near to a multiple of `π/2`, except 0: the code would see it as a negative angle, and not decide.
3. **The angle** `x - n·π/2`, from 0 to `π/2`: `x` is exact, and `n·2^-1088 < 2^-64` times the error of `π/2` is less than 1 `U'`. With the cut of the product, less than 2 `U'`. The words above the fraction of `size` words must be 0, and what is left is the angle, with less than 2 `U`.
4. **The series** of the sine or the cosine, of an angle of less than 1.5708. Its square has less than 8 `U` of error. A term is the one before times the square, cut, and divided by `k` and by `k + 1`, cut twice: its error is less than 6 `U` in the first one and 4 `U` in the others. There are less than `8·size`, so the sum has less than `(32·size + 8)·U`, much less than `2^63·U`. `k` stays below `2^32` for every `size` up to `2^27`.
5. `#bigTop` decides, and `size` doubles if it does not. The result is not 0, so it always ends.
