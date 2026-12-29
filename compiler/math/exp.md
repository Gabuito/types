# `exp`

Read [the shared part](README.md) first. `L = ln 2/128 = 0.00541521…`.

## Before the steps

- `NaN` gives `NaN`, an infinity gives itself or 0.
- `|x| < 2^-54`: `e^x` is less than `2^-54·(1 + 2^-54)` from 1. Above 1, the middle to the next number is at `2^-53`. Below it, at `2^-54`, and `1 - e^-t < t < 2^-54`. The result is 1.
- `x >= 710`: `e^710 > 2^1024`. `x <= -746`: `e^-746 < 2^-1075`, less than half of the smallest number.
- **No result is a tie, nor a multiple of a power of 2.** `x` is rational and not 0, so `e^x` is transcendental (Lindemann).

## First step: `f64`, with `-708 <= x <= 709`

`pow` uses it too, for `e^(x + more)`, with `|more| < 2^-42`. In `exp`, `more` is 0.

1. **The integer.** `sum = fl(fl(x·STEPS) + 3·2^51)`, and `n = sum - 3·2^51`, exact. `|x·STEPS| < 130,929 < 2^17`. The product has an error of `2^-37`, and `STEPS`, which is rounded, one of `2^17·2^-53`: together, less than `2^-35`. The sum gives the nearest integer. So `|x - nL| <= L·(1/2 + 2^-35) < 0.0027077`, and `|n| < 2^17`. The low 52 bits of `sum` are `2^51 + n`: the last seven are `j = n mod 128`, and the next twelve are `k = (n - j)/128`, in two's complement.
2. **`n·STEP_A` is exact.** `STEP_A` is the multiple of `2^-42` nearest to `L`, and has 35 bits. `n` has at most 17.
3. **`a = x - n·STEP_A` is exact.** If `n = 0`, it is `x`. If not, `|x| > L·(1/2 - 2^-35) > 2^-9`, so `x` is a multiple of `2^-61`, and `n·STEP_A` one of `2^-42`. The difference is a multiple of `2^-61`, less than `2^-8`: it fits in 53 bits.
4. **The rest.** `b = fl(fl(n·STEP_B) - more)`. `|STEP_B| < 1.01·10^-13`, so `|b| < 2^-26`, with two errors of `2^-79`. `STEP_A + STEP_B` is less than `2.4·10^-30` from `L`, which times `n` is less than `2^-81`. With `R = x + more - nL`, `a - b` is less than `2^-77.8` from `R`, and `r = fl(a - b)` less than `2^-62 + 2^-77.8`. `|R| < 0.0027078`.
5. **What is added.** `e^(x + more) = 2^k·T·e^R`, with `T = 2^(j/128)`, from 1 to 1.989199. `T = near + rest`, with less than `2^-105` of error, and `|rest| <= 2^-53`. So

   `e^(x + more)/2^k = near + near·a + near·(e^R - 1 - a) + rest·e^R`.

   The code uses `t`, near to `e^R - 1 - a`, and `low = fl(fl(near·a) + fl(fl(near·t) + fl(rest + fl(rest·a))))`.
6. **The error of `t`.** `e^R - 1 - a = (R - a) + R²·q(R)`, with `q(R) = 1/2 + R/6 + R²/24 + R³/120 + R⁴/720 + …`, and `R - a = -b`, less than `2^-77.8` away.
   - What the series leaves out: `|R|^7/5040·1.001 < 2^-71.9`.
   - `r` in place of `R`: the derivative of `R²·q(R)` is less than 0.00272, which times `2^-62` is less than `2^-70.5`.
   - Rounding: `r²·q < 3.68·10^-6 < 2^-18`. Five errors count, each one of `2^-53`, relative: `r2`; the two sums `0.5 + r·(1/6)` and `… + r2·high`; the product by the `r2` outside; and the last difference. Together, less than `5·2^-53·2^-18 < 2^-68.6`. Inside of the parentheses, everything else is multiplied by less than `2^-8`: less than `2^-75`. The constants 1/6, 1/24, 1/120 and 1/720 are rounded: less than `2^-80`.
   - Sum: less than `2^-68.1`.
7. **The error of `low`.**
   - `fl(near·a)`: `1.989199·0.0027079 < 0.0053866 < 2^-7`, so at most `2^-61`.
   - The last sum: `|low| < 0.0054 < 2^-7`, at most `2^-61`.
   - `near·t`: `|near·t| < 2^-17`, rounded with at most `2^-70`, and `1.9892·2^-68.1 < 2^-67.1`.
   - The sum in the parentheses: at most `2^-70`. The two of `rest`: less than `2^-105`.
   - `rest·(e^R - 1 - a)`, left out: less than `2^-53·2^-17.9`.
   - Sum: less than `2·2^-61 + 2^-66.5 < 2.03·2^-61`.
8. **The decision.** `#EXP_ERROR` is `3.25·2^-61`. `|low ± error| < 2^-7`, so rounding it has an error of at most `2^-61`: the exact number is between `near + fl(low - error)` and `near + fl(low + error)`, with `0.22·2^-61` to spare, more than `2^-63.2`. If both round to the same `f64`, the exact number does too.
9. **The exponent.** The result is this `f64` times `2^k`, by adding `k` to its exponent. From -708 to 709, `e^x` is from more than `2^-1022` to less than `2^1023`: normal, so rounding before or after `2^k` is the same.

## Second step: 128 bits

`#fixedOf(x)` is exact: the lowest bit of `x` is worth at least `2^-106`. The exact result is from `2^-45` of a unit below `value` to 8.5 above. The interval given to `#rounded` starts 1 unit below, and has 16. If `value - 1` is less than 1, the step does not know.

## Last step

`|x|/2^18 < 2^-8` is exact: its lowest bit is worth at least `2^-124`, so `E = 0`. `v` has a relative error of less than `2^18·(34·size + 3)·U`. Half of `v`, cut, is less than 1, so its error is less than `2^18·(34·size + 4)·U`. For every `size` up to `2^27`, this is less than `2^64·U`: `lost` is 1.
