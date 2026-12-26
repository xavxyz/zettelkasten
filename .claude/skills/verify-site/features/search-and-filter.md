# Search and filter

The register lists the notes that are on `main` on GitHub. The reader narrows it by a word of the title, or by state.

## Sub-features

- `open` shows every note, with its state and its number of links.
- `search` keeps the titles that hold what is typed, without regard to accents or capitals.
- `search-nothing` says that no note matches.
- `filter` and `filter-all` keep one state, then all of them.

## How to get to it (user POV)

- Open the site, or choose `Registre`. Type in `chercher`. Press a state in the bar.

## Driving it with site.mjs

Preconditions:

- GitHub answers, and still lets this address read listings: `doctor` says how many.

- **All steps.** Run `node .claude/skills/verify-site/site.mjs run --journey 1`. Every size and browser says `ok` with 5 steps.
- **Proof.** The number of rows equals the number of notes in GitHub's own answer, which the run reads beside the page. The word searched is taken from a real title and typed without its accents.

## Gotchas

- GitHub allows 60 listings an hour per address, shared with every other tool that is not signed in. A full run takes 6. Past that, the page says `GitHub répond par une erreur (403)`.
- The local `docs/` shows the notes of `main`, not those of your branch.
- Not driven: search and filter together, search in the constellation, search with a note open, a kept copy, GitHub silent (the last two are in `verify-loading`).
