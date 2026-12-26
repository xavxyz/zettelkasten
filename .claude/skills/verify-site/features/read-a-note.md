# Read a note

A note opens beside the register, or below it on a phone held upright, with its state, its diagram and its text.

## Sub-features

- `open` shows the note and highlights its row.
- `diagram` draws the notes that lead to it, the notes it leads to, and its research.
- `text` is the note itself.
- `follow-diagram` and `follow-text` go to a linked note.
- `enlarge` gives the note the whole screen, on a phone held upright only.
- `close` gives the register back.

## How to get to it (user POV)

- Choose a row of the register. Then choose a box of the diagram, a title after `Lien`, `agrandir`, or `fermer`.

## Driving it with site.mjs

Preconditions:

- A note with links both ways: `?demo=40` has some. With `--real`, the journey fails if there is none.

- **All steps.** Run `node .claude/skills/verify-site/site.mjs run --journey 2`. Every size and browser has 7 steps, and says `ok`, except landscape: `KNOWN row-in-sight`.
- **Proof.** At each move the title, the state and the address are those of the note chosen. The diagram has one box per link that the row announces.

## Gotchas

- On a phone the diagram is wider than the panel and scrolls sideways inside `#flux`: a box cut at its edge is not an overflow.
- `KNOWN row-in-sight` is issue #50: at 844×390, closing a note that is far down the register leaves its row out of sight. The rows are shorter once the register is wide, and the scroll does not follow.
- `enlarge` in desktop and landscape only checks that there is no button, so its two captures are the same. So are those of `diagram` when the diagram already fits.
- Not driven: Escape, the box `et n autres`, `réduire`, a link to GitHub, the browser's back button, a row chosen while a note is open.
