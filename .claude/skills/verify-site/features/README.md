# What the reader can do on the notes site

The maintained map of what `verify-site` drives. Read the file of the feature before you judge its captures.

## Baseline preconditions

- `site.mjs doctor` says `ok` on every line.
- The site is served from the `docs/` you mean to check: the report names the folder and the commit.

## Driving conventions

- Every journey starts on `#/registre`, in an empty profile, so with no kept copy of the notes.
- Handles, in order of preference: role and name (`toutes`, `chercher`), `data-action`, `data-note`, then ids.
- A step waits until nothing moves any more. Never add a fixed wait.

## Proof and skip reporting

- A step is proved by its two captures, its measures and what you saw.
- A path under `Not driven` is not verified by another path. Say so in your report.

## Features

- [Search and filter](search-and-filter.md): journey 1.
- [Read a note](read-a-note.md): journey 2.
- [The constellation](constellation.md): journey 3.
