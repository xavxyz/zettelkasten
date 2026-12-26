# Notes

How an agent drafts a note, and how Xavier reviews it.

## Where things live

The folder marks the state of a note:

- `scribouillis/`: the agent's drafts, not kept yet.
- `au-reposoir/`: notes Xavier kept by finishing the last line, resting for a night.
- `notes-acceptees/`: accepted notes. Xavier came back after the night and nothing bothered.

Research stays on its own `research/<name>` branch.

## Form of a note

Write it in French, one file per note, with the idea as the title:

```markdown
# <the idea, as a sentence>

**Départ** : <Xavier's sentence in quotes, or Xavier's recorded decision, with its link>

**La source dit** : <quote or summary> *(<author, link, how it was read>)*

**L'agent en déduit** : <the agent's interpretation>

**Lien** : *<other note>*, parce que <reason>

**Recherche**, rapprochée par l'agent :
- Appuie : [<passage>](<commit permalink to the lines>), parce que <reason, naming who says it>
- Nuance : [<passage>](<commit permalink to the lines>), parce que <reason, naming who says it>

**Xavier** : je la garde parce que…
```

## Drafting principles

Read them before drafting, and check the note against them before showing it.

- **Start from Xavier.** When there is no sentence from Xavier yet, however rough, and no recorded decision. Ask for one, and don't draft. Then look for what supports it and what contradicts it. Suggest subjects only when Xavier asks.
- **One idea per note.** When the title needs an "and". Split it into two notes.
- **The title states the idea.** When the title only names a topic. Make it a sentence one can agree with or dispute.
- **Develop the idea.** When a note only states its idea. Explain it, with an example or a limit, in up to 5 minutes of reading.
- **Quote the person, not the summary.** When a source reports someone else. Find their own words, or write "rapporté par".
- **Separate the voices.** When a note mixes a source and a deduction. Say what the source says, then what the agent deduces.
- **Hear the tone.** When a source is funny or ironic. Don't turn it into a claim.
- **Say why the link exists.** When linking two notes. Give the reason in one sentence, or drop the link.
- **Subtract before you add.** When revising a note. Look first for what can go.
- **Delegate the weight, keep the judgment.** When the note is ready for review. Leave Xavier's line empty: the agent never fills it in.

## Review

- Show one draft at a time, when Xavier asks. Keep no count and send no reminder.
- A note needs at least one link to our research before Xavier can keep it.
- Xavier keeps it, corrects it in a sentence, rewords it or throws it away. Throwing one away unread is fine.
- When Xavier has finished the last line of a draft, move it to `au-reposoir/`. Xavier may have done it from a phone, so check `scribouillis/` for finished last lines when the box is opened.
- After a night, when Xavier opens the box again, first show the notes in `au-reposoir/` kept before that night. If nothing bothers Xavier, move the note to `notes-acceptees/`: it is accepted.
- An accepted note that is revised stays in `notes-acceptees/`: it does not rest again.
- Each time a note changes folder, without asking: commit the move on `main`, run `verify-note-lifecycle`, and push if every rule holds. If one breaks, don't push: tell Xavier.

## Lever

When a project needs a note, open an issue in that project's repo, linking the note. Project details stay there, and the public note never names a private repo.

```markdown
**Question du projet** : <what the project has to decide>

**Notes** : <links to the notes used>

**Xavier** : <Xavier's own words on the use>

**Piste de l'agent** : <a proposal>

**Après l'essai** : à remplir
```

If the trial corrects the idea, revise the note.
