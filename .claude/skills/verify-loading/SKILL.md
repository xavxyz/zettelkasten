---
name: verify-loading
description: Check how the notes site opens (reading GitHub, kept copy, retry, when the page starts to listen) against its TLA+ model and the real docs/app.js and docs/source.js. Use before and after any change to start(), listen(), readNotes() or the script tags, or when the page stays inert or shows a wrong notice.
---

# Verify the loading

## Does my change touch it?

Yes, when it changes `start`, `listen` or `buildBar` in `docs/app.js`, `readNotes` in `docs/source.js`, or a script tag in `docs/index.html`. `Loading.tla` describes them. Everything `start()` does after its `await` is one step, as in the code. `listen()` runs once, before `start()`, and `update()` keeps the filter until the notes are there.

| Rule | Promise, and the harm when it breaks |
| --- | --- |
| `ReaderIsHeard` | The list matches the search field and the button pressed. Otherwise what the reader typed too early is ignored. |
| `PageIsAlive` | Notes on screen react to the reader, even without marked and pele. Otherwise the page is inert, with no message. |
| `BlameIsTrue` | The notice says whether GitHub was silent or answered with an error. Otherwise the reader looks for the wrong cause. |
| `CopyIsSaid` | Notes from the kept copy are announced with their date. Otherwise old notes pass for fresh ones. |
| `ListensOnce` | Handlers are attached once, even after "réessayer". Otherwise each click counts twice. |

`ReaderIsHeard` and `ListensOnce` pull against each other: `listen()` at the end of `start()` is too late, and at its top it runs again at each retry.

## Run

```sh
node .claude/verification/check.mjs verify-loading
```

`--prove` also breaks each rule on purpose, in the model and in copies of `docs/`. Use it after editing `Loading.tla`, `real.mjs` or `verify.mjs`. The first run downloads the pinned tools into `~/.cache/zettelkasten-verify`.

Each rule is checked twice: in the model, and on the real page in jsdom, for every mix of GitHub answer, kept copy, missing CDN, address, early typing, early press, and one retry.

## Read the result

- `ok` on every line: every rule holds.
- `code: X BREAKS`: your change broke the promise. The steps are a repro. Fix the code.
- `model X BREAKS` but the code holds: the model is wrong until you have replayed its steps on the real page.
- `known finding X`: a break recorded in `findings` in `verify.mjs`, reported to Xavier and not fixed yet. There is none today. When a fix makes it hold, the check asks you to take it out of the list.
- `!!! changed since the sync commit`: read the diff against the model before trusting a pass.

Read the model's bug paths, or draw its chart, with `/statechart`. `Loading.view.mjs` holds the labels.

## Change it on purpose

Edit the action that describes the function you changed, and `real.mjs` when a case is new. Run `--prove`. Then move `sync` in `verify.mjs` to the new commit, only once you have checked that the model describes the code at that commit.

## Bounds

GitHub answers, refuses (403) or stays silent, for the listing and the texts alike. Left out: a listing that succeeds with one text that fails, a full localStorage, `?demo=`, and a CDN that fails after the page has started.
