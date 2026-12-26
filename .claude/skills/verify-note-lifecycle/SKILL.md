---
name: verify-note-lifecycle
description: Check that the notes follow their life cycle (scribouillis, au-reposoir, notes-acceptees) against its TLA+ model, the files and their git history. Use after moving or editing a kept or accepted note, or when changing docs/agents/notes.md or STATES in docs/box.js.
---

# Verify the life of a note

## Does my change touch it?

Yes, when it moves or edits a file in `au-reposoir/` or `notes-acceptees/`, or changes the review steps in `docs/agents/notes.md` or `STATES` in `docs/box.js`. `NoteLifecycle.tla` describes the steps of `docs/agents/notes.md`.

| Rule | Promise, and the harm when it breaks |
| --- | --- |
| `KeptHasResearch` | A kept note has a link to our research. |
| `KeptByXavier` | A note past `scribouillis/` has Xavier's last line. Otherwise the agent decided in Xavier's place. |
| `AcceptedHasRested` | An accepted note has rested for a night. Otherwise nobody came back to it with fresh eyes. |

An accepted note that is revised stays in `notes-acceptees/` and does not rest again: `docs/agents/notes.md` says so, and no rule forbids it.

## Run

```sh
node .claude/verification/check.mjs verify-note-lifecycle
```

`--prove` also breaks each rule on purpose, in the model and in scratch clones. Use it after editing `NoteLifecycle.tla`, `real.mjs` or `verify.mjs`. The first run downloads the pinned tools into `~/.cache/zettelkasten-verify`.

Here "the code" is the committed notes: `real.mjs` reads the files and `git log --follow`. A move that is not committed yet is not seen.

## Read the result

- `ok` on every line: every rule holds.
- `code: X BREAKS`: a note skipped a step. Tell Xavier which one. Never fill in Xavier's line, and never move a note back without asking.
- `known finding X`: a break recorded in `findings` in `verify.mjs`, reported to Xavier and not fixed yet. There is none today. When a fix makes it hold, the check asks you to take it out of the list.
- `!!! changed since the sync commit`: read the diff of `docs/agents/notes.md` against the model before trusting a pass.

Read the model's bug path, or draw its chart, with `/statechart`. `NoteLifecycle.view.mjs` holds the labels.

## Change it on purpose

Edit the action that describes the step you changed. Run `--prove`. Then move `sync` in `verify.mjs` to the new commit, only once you have checked that the model describes `docs/agents/notes.md` at that commit.

## Bounds

One note at a time. A night is a change of commit date. Notes that reached `notes/` before commit 93a555a, when folders became the state, are not checked for rest. The folders were first called `brouillons/`, `en-repos/` and `notes/`: `real.mjs` knows the old name of `notes-acceptees/`, so that the renaming does not count as an acceptance.
