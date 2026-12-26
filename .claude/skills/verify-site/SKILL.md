---
name: verify-site
description: Drive the notes site (docs/) in real browsers, as a reader does, and prove with captures what is on screen. Use before and after a change to docs/style.css, to docs/index.html or to anything drawn, or when something overflows, is cropped, is hard to read, or looks like something else. Choose it for layout, colours and pixels. For the order of events choose verify-constellation, verify-loading or verify-panel, which never see the page, and for the note files verify-note-lifecycle.
---

# Verify the site on screen

Three journeys, each at 1440×900, 390×844 and 844×390, in Chromium and in WebKit. On the two phone sizes the pointer is a finger. Run every command from the root of the repo.

| Journey | What the reader does | Data |
| --- | --- | --- |
| 1 | Opens the site, searches, filters: [features/search-and-filter.md](features/search-and-filter.md) | Real notes, read from GitHub |
| 2 | Opens a note from the register, reads its diagram and text, follows links, enlarges, closes: [features/read-a-note.md](features/read-a-note.md) | `?demo=40` |
| 3 | Opens a star of each state and recognises the state: [features/constellation.md](features/constellation.md) | `?demo=40` |

## Launch

```sh
node .claude/skills/verify-site/site.mjs install
```

Once per machine: a pinned Playwright in `~/.cache/zettelkasten-verify/site`, and its browsers in Playwright's own cache (about 700 MB when they are missing). There is no server to start: each journey serves `docs/` on a free port of its own, opens a browser with an empty profile, and stops both. Two runs can go side by side.

## Doctor

```sh
node .claude/skills/verify-site/site.mjs doctor
```

Read-only. Run it first, and whenever a run looks wrong. Every line must say `ok`.

## Drive

```sh
node .claude/skills/verify-site/site.mjs run
node .claude/skills/verify-site/site.mjs run --journey 2 --size portrait,landscape --browser webkit
```

- `--real` gives the real notes to journeys 2 and 3 too.
- `--docs <folder>` drives another copy of `docs/`.
- `--out <folder>` moves the evidence. A folder inside the repo is refused, because the repo is public.

Clicks and taps go to the screen. `window.__sky.screen(id)` only says where a star is.

## Read the result

Each step is measured:

| Measure | Says NON when |
| --- | --- |
| `expected` | the page is not in the state that the step announces. The journey stops there. |
| `overflow` | something sticks out of the screen, or is cropped by a box that does not scroll |
| `contrast` | a text of the page, as painted, has a contrast under 4.5 (WCAG AA) |
| `states-differ`, `legend` | two states are drawn alike, or a star does not look like its legend |
| `chosen-state` | the star of the open note looks more like another state than its own |
| `row-in-sight` | the row that gets the focus when a note closes is out of sight |
| `console` | the browser logged an error |

`KNOWN` marks a break already reported to Xavier, listed in `KNOWN` in `site.mjs`. The same rule broken elsewhere is a `NON`. When a known break no longer shows, the run says so. The exit code is 1 only for a `NON`. A journey marked `KNOWN` ran to its end but does not hold: say "holds, except <the known break>", never "holds".

**The measures are half of the proof: they cannot see everything.** Then, before you clean:

1. Open every `sheet-N.png` of the run, and the `states.png` that journey 3 adds, with the tool that shows you images. A sheet holds the captures before and after each step. For a detail, open `NN-name-before.png` and `NN-name-after.png` at full definition.
2. In `report.md`, replace each `Seen: TO WRITE` with what is on the picture, not what should be there. Write in English. When a second browser shows the same thing, `As in chromium` is enough, once you have looked. Look for what no measure covers: names on the canvas that are missing or sit on something, texts that touch, a diagram cut in a bad place.
3. Report a bug with its capture. Do not fix `docs/` unless you were asked to. What is only a matter of taste is Xavier's decision: show it, do not call it a bug.

## Evidence

`~/.local/state/zettelkasten-verify-site/<date>-<pid>/`, about 90 MB for a full run, printed at the end of the run: `report.md`, and one folder per browser, size and journey. The captures of real notes and Xavier's screen stay out of the repo, its issues and its pull requests unless Xavier says otherwise.

## Cleanup

**The job is not done while its evidence is on the disk.** Look, write what you saw in your answer, then delete each run you made, with the command that the run printed:

```sh
node .claude/skills/verify-site/site.mjs clean <run folder>
```

- Comparing before and after a change: clean both runs after the comparison.
- A bug to show Xavier: first copy the one or two captures that show it to a new folder in `$TMPDIR`, give their paths, and delete them once Xavier has answered.
- `prove` deletes its own captures when it passes. When it fails, it leaves them and prints the command.
- If a run was left behind, the next one deletes it, except the last finished run. So two agents must not leave runs to be read later in the same folder: give each its own `--out`.

The run itself closes its servers, browsers, profiles and copies, even when a journey fails.

## Prove the measures

```sh
node .claude/skills/verify-site/site.mjs prove
```

Breaks three throwaway copies of `docs/`, one defect each (a panel wider than the phone, a text too pale, two states drawn alike), and checks that the right measure finds it there and finds nothing on the real `docs/`. Run it after editing any `.mjs` here.

## Bounds

- WebKit here is Playwright's build on macOS, not Safari. **Not verified: Safari on a real iPhone**, with its notch (`env(safe-area-inset-*)`), its toolbar that changes `dvh`, its keyboard over the page, and its text sizes. Nor Firefox, nor Android.
- `contrast` reads the texts of the page. The names drawn on the canvas are checked by your eye only.
- The page is scrolled by script, and nothing is swiped, pinched or turned. Gestures are in `verify-constellation`.
- What each journey leaves out is under `Not driven` in its feature file.
