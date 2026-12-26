---
name: verify-constellation
description: Check the constellation of the notes site (camera, gestures, hover, names) against its TLA+ models and the real docs/sky.js. Use before and after any change to docs/sky.js, or when a view jumps, a note opens by itself, or a name is missing.
---

# Verify the constellation

## Does my change touch it?

Yes, when it changes `createSky()` in `docs/sky.js`. `layout()` and the drawing itself are not covered.

| Model | Code it describes | Promise, and the harm when it breaks |
| --- | --- | --- |
| `Camera.tla` | `slideTo`, `aim`, `reset`, `resize`, `moved`, `show`, the slide in `draw` | Closing a note gives the view back as it was, unless the reader zoomed meanwhile (comment in `show`), even after a quick reopening or "recentrer". Otherwise the reader is lost in the box. |
| `Pointer.tla` | `hover`, `pointerdown`, `pointermove`, `release`, `pointerleave` | Turning, sliding or pinching never opens a note, and the hand cursor means "a star is here". |
| `Names.tla` | `redraw`, `draw`, `placeLabels` | The picture shows the current state, or a new one is on its way. Otherwise a name is missing until the next move. |

## Run

```sh
node .claude/verification/check.mjs verify-constellation
```

`--prove` also breaks each rule on purpose, in the models and in copies of `docs/`. Use it after editing a model, `real.mjs` or `verify.mjs`. The first run downloads the pinned tools into `~/.cache/zettelkasten-verify`.

Each rule is checked twice: in the model, for every order of events, and on the real `docs/sky.js`, for every sequence of 5 events (4 for the names, 3 for `UntouchedIsCentred`) on a fake canvas.

## Read the result

- `ok` on every line: every rule holds.
- `code: X BREAKS`: your change broke the promise. The steps are a repro. Fix the code.
- `model X BREAKS` but the code holds: the model is wrong until you have replayed its steps on the real page.
- `known finding X`: a break recorded in `findings` in `verify.mjs`, reported to Xavier and not fixed yet. There is none today. When a fix makes it hold, the check asks you to take it out of the list.
- `!!! changed since the sync commit`: read the diff against the model before trusting a pass.

Read a model's bug path, or draw its chart, with `/statechart`. `Camera.chart.cfg` is a smaller scope for the chart: one note, no zoom, no resize. `Camera.view.mjs` holds its labels.

## Change it on purpose

Edit the action that describes the function you changed, keep one step of the code as one step of the model, and update `real.mjs` when an event is new. Run `--prove`. Then move `sync` in `verify.mjs` to the new commit, only once you have checked that the models describe the code at that commit.

## Bounds

Two notes, one dimension for the position, two zoom levels, two fingers. Left out: the turn of the box (`show` gives back the position, not the orientation), reduced motion, which only skips the slide, and where names are placed.
