---
name: verify-panel
description: Check navigation and the note panel of the notes site (address, neighbours, diagram, enlarge, focus) against its TLA+ model and the real docs/app.js. Use before and after any change to update(), openPanel(), unfold(), drawFlow() or the click handlers.
---

# Verify the panel

## Does my change touch it?

Yes, when it changes `readAddress`, `update`, `openPanel`, `unfold`, `drawFlow` or `listen` in `docs/app.js`, or the panel in `docs/index.html`. `Panel.tla` describes them.

| Rule | Promise, and the harm when it breaks |
| --- | --- |
| `ListIsOfThisNote` | The unfolded list belongs to the open note. Otherwise the reader follows the links of another note. |
| `LinksKeepTheView` | A link in the panel keeps the current view. Otherwise the reader is thrown from the constellation to the register. |
| `DiagramFits` | The diagram is drawn for the current width. Otherwise it overflows after the phone turns. |
| `ButtonIsTrue` | "agrandir"/"réduire" says what it will do. |
| `SizeIsKept` | The panel keeps the size the reader asked for, from one note to the next (Xavier, 26 December 2026). |
| `FocusIsKept` | Closing a note leaves the keyboard focus on something visible. Otherwise a keyboard reader starts again from the top. |

## Run

```sh
node .claude/verification/check.mjs verify-panel
```

`--prove` also breaks each rule on purpose, in the model and in copies of `docs/`. Use it after editing `Panel.tla`, `real.mjs` or `verify.mjs`. The first run downloads the pinned tools into `~/.cache/zettelkasten-verify`.

Each rule is checked twice: in the model, for every order of events, and on the real page in jsdom, for every sequence of 4 events, split over 8 processes.

## Read the result

- `ok` on every line: every rule holds.
- `code: X BREAKS`: your change broke the promise. The steps are a repro. Fix the code.
- `model X BREAKS` but the code holds: the model is wrong until you have replayed its steps on the real page.
- `known finding X`: a break recorded in `findings` in `verify.mjs`, reported to Xavier and not fixed yet. There is none today. When a fix makes it hold, the check asks you to take it out of the list.
- `!!! changed since the sync commit`: read the diff against the model before trusting a pass.

Read the model's bug path, or draw its chart, with `/statechart`. `Panel.chart.cfg` is a smaller scope for the chart, with one note. `Panel.view.mjs` holds the labels.

## Change it on purpose

Edit the action that describes the function you changed, and `real.mjs` when an event is new. Run `--prove`. Then move `sync` in `verify.mjs` to the new commit, only once you have checked that the model describes the code at that commit.

## Bounds

Two notes with ten neighbours each, two widths. jsdom has no layout, so the width is given by the bench and nothing checks what CSS shows. Left out: the text of the note, and marked or pele missing (see `verify-loading`).
