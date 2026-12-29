# `pow`

Read [the shared part](README.md), [`exp`](exp.md) and [`log`](log.md) first: `x^y = ±e^(y·ln|x|)`.

## Before the steps

The table of special values of [the norm](../../docs/types-4.md#19-version-060) comes first, in its order. `isWhole` and `isOdd` look at the bits of `y`: `after` is how many of them come after the point. From `2^53` up, every `y` is even. What is left is a finite `x`, not 0 and with `|x|` other than 1, a finite `y` other than 0, and, if `x` is negative, an integer `y`, which gives the sign.

`near + low` is `ln|x|` (see `#lineOf`), and `head = fl(y·near)`, which is less than `2^-51`, relative, from `y·ln|x|`, or subnormal, and then the result is 1.

- `head >= 710`: more than `2^1024`. `head <= -746`: less than `2^-1075`. Both hold after an error of `2^-41`.
- `|head| < 2^-60`: the result is 1, in both types.

## First step: `f64`, with `-708 <= head <= 709`

It is the first step of `exp`, of `head + more`, with `more` near to `y·(near + low) - head`.

1. **`exact`, near to `y·near - head`.** `y` and `near` are divided into 26 bits and 27. The first three products are exact. `yHigh·nearHigh - head` is exact, because each is less than twice the other. In units of the last place of the product, `2^-104` relative to the powers of 2 of `y` and `near`, the next sum has at most 54 bits after the zeros that it shares: it may lose half of one, less than `2^-78·|head|`. The one after it is exact, and the last product and the last sum lose less than `2^-100·|head|`. Together, less than `2^-68`.
2. **`more = fl(exact + fl(y·low))`** is less than `2^-42.7`, and these two operations lose less than `2^-95`.
3. **The logarithm** has the error of `#lineOf`, times `|y|`: `1.53·2^-74`, or, with `s = 0`, `2.04·2^-53·|r|³` and `2^-90·|r|`. The second part, times `|y| < 710.1/|near|`, is less than `2^-80`.
4. **In the result**, an error of `η` in the exponent is one of at most `1.9892·1.0028·η < 1.995·η` in `near + low` of `exp`. The bound given to it is `#EXP_ERROR` plus `2·|y|` times `#LINE_ERROR`, `1.75·2^-74`, or `#LINE_ERROR_NEAR·|r|³`, `2.25·2^-53`.
   - The logarithm fits, with more than 0.25% to spare in this second part, which also pays for rounding the bound itself and, when it is so large that `low ± error` passes `2^-7`, for rounding that.
   - The other errors, less than `2·2^-68 + 2^-78`, fit in the `2^-63.2` that `exp` has to spare.

`y` is less than `2^63` here, because `|near| >= 2^-53`, the logarithm of the neighbour of 1, and `746·2^53 < 2^62.6`. It is more than `2^-71`: nothing is subnormal, or infinite.

If the exact result is a number, both ends round to it, or the step does not know. If it is a tie, it is strictly between the ends, so they round to different numbers.

## `#powExact`

More precision does not decide a tie, nor a number that ends inside of 128 bits: see `#bigNearest`. So these come before the other steps.

`|x| = m·2^e` and `|y| = n·2^f`, with `m` and `n` odd. If `|x|^|y|` is rational, with `f < 0`, `|x|` is the square of a rational `-f` times, because `n` is odd. `m·2^e` is a square only if `e` is even and `m` is a square, and the root of `m < 2^53`, correctly rounded, is exact if it is one. The loop ends, because with `m = 1`, `e` is not 0, and it stops being even.

- `m = 1`: the result is a power of 2, and its exponent is less than 1,077, because `|head| < 746`, and `2^-41` more changes nothing.
- `m >= 3` and `y < 0`: `1/m^…` is not a fraction with a power of 2 below, so it is not a multiple of a power of 2.
- `m >= 3`, `y` an integer: `m^y` is odd. If it fits in 128 bits, `#nearestBits` rounds it, and ties go to the even one. `3^81 > 2^128`, so 80 products are enough. If it does not fit, it is not a multiple of `2^-128` in the scale of the result, and the steps decide.
- **If `|x|^|y|` is not rational**, it is not a tie, nor a multiple of a power of 2.

## Second step: 128 bits

1. `#log128` gives `V`, and the exact logarithm is from 0 to 20 units above it. `V·ym` is exact, in four words. With `y = ym·2^ye`, it goes up or down by `ye`. Going down it is cut: less than 1 unit. So the exact exponent is from 0 to `slack` units above `v`, where `slack` is `20·ym·2^ye`, rounded down, plus 2, if `ye < 0`. `v < 746 + 2^-41`, so no word overflows. `ye > -128`, because a smaller `y` gives 1 above. If `slack` is `2^60` or more, or `ye > 6`, the step does not know.
2. `#power128(v)` gives `P`, in units of `2^-127`. One unit in the exponent is half of one here, and `P < 2`, so `slack` counts at most `slack·(1 + 2^-68)`:
   - going up, the exact result is from `P - 2^-45` to `P + 8.6 + slack`, and the interval starts at `P - 1`;
   - going down, from `P - slack - 0.1` to `P + 8.6`, and it starts at `P - slack - 1`.

   In both, the interval has `slack + 16`. If its start is less than 1, it is doubled, and its size too.

## Last step

1. `|ln|x||` has less than `2^18·(36·size + 7)·U` of error (see `log`). Divided by `2^18`, less than `(36·size + 8)·U`. Times the fraction of `y`, from 1 to 2, less than `(72·size + 17)·U`. `|y| < 2^63`, so doubling it, up to 62 times, gives less than `2^62·(72·size + 17)·U`. Halving has less than 2 `U` in all. This is `E`.
2. The exponent, `|y·ln|x||/2^18`, is less than `(746 + 2^-41)/2^18 < 2^-8`.
3. So the relative error of `v` is less than `2^18·((34·size + 3)·U + 2.02·E)`, which for `size` up to `2^27` is less than `2^116·U`. `lost` is 3 words, `2^192·U`, and 3 are left between them and the top two in the smallest `size`.
4. It ends, because the result is not a multiple of `2^-128`: `#powExact` took those that are.
