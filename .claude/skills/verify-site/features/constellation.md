# The constellation

The same notes as stars. The drawing of a star tells the state of its note: full disc, ring with a core, or ring.

## Sub-features

- `constellation` shows every note, and the legend.
- `star-<state>` opens a note from its star, which must still tell its state.
- `close-<state>` gives the whole box back.

## How to get to it (user POV)

- Choose `Constellation` in the bar. Click or tap a star, or its name.

## Driving it with site.mjs

Preconditions:

- A star of each state in sight. `?demo=40` has them. With `--real` it depends on the notes.

- **All steps.** Run `node .claude/skills/verify-site/site.mjs run --journey 3`. Every size and browser has 7 steps, and says `KNOWN chosen-state` until issue #47 is fixed, then `ok`.
- **Proof.** `states.png` sets side by side, enlarged 6 times, the legend, a star of each state at rest, and the same stars once open.

## Gotchas

- `KNOWN chosen-state` is issue #47: the star of an open note is filled with grey, so a ring reads as a disc. Judge it on `states.png` and at actual size: for `au reposoir` the core still shows once enlarged.
- A star is compared by its shape, not its darkness: far stars are paler on purpose.
- When there is no room, `sky.js` leaves a name out, even the name of the open star (issue #51). No measure sees it: look.
- With a note open on a phone, the legend is hidden on purpose.
- Not driven: turning, sliding, zooming, `recentrer`, hover, a click on a name.
