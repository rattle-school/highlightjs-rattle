# `max`, with a promise

A Rattle function states what it returns. The text in the braces is AnTT.

```rattle
#![total]

fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

`specs/Lib.antt` says what `larger` means.

```antt
from Prim.Native.Nat use ℕ
from native.Bool use ltb
from std.Bool use cond

abbrev pub larger : ℕ → ℕ → ℕ
larger x y = cond (ltb x y) y x
```

Colors only show how the text reads. They don't check a proof.
