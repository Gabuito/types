# Five small programs of Types-4

They are for item 17 of [Types-4](../../docs/types-4.md#18-ready-when): written before the implementation, each one in Types and in TypeScript, to compare the number of tokens of the two, counted with `o200k_base`. Together, the five in Types may have at most 1.1 times the tokens of those in TypeScript.

- The two of each pair do the same and write what is in `expected.txt`.
- Each one is written as someone who knows the language well would write it for others to read, with the formatting of `types format` or of Prettier 3, without comments and without tricks to make it shorter.
- Those in TypeScript are reviewed, before the first count, by someone who does not work on the compiler. After it, a program only changes to correct an error or to make the one in TypeScript shorter.
- **Review of the ones in TypeScript, on 26 December 2026,** before any count. Whoever did it wrote none of them. Every change that it proposed is here, and all of them make TypeScript shorter, or let `folder` go on after a file that does not exist, as the one in Types does. It also proposed three changes to the ones in Types: `splice` instead of a loop and `(ref db) =>` without the type in `transaction`, and `TooLarge` without a field in `folder`.
- **What ties that reviewer to them:** `transaction` in Types is almost the same as an earlier text of theirs, and they took part in the rules of `openInside`, which `folder` uses.
- `tsconfig.json` has only `strict`, with nothing that asks for more text than most projects do. To run the ones in TypeScript: `node --experimental-transform-types main.ts`.
- `folder` runs beside its folder `notes` and its file `secret.txt`.
- Until each part of the stage is in the compiler, the ones in Types that use it are refused.
