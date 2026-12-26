# Corrections

Rules that came out of Xavier correcting an agent, each with what enforces it.

| Rule | Enforced by |
| --- | --- |
| A contradiction between sources, or with Xavier's choice, is the agent's interpretation: label it. | Nothing automatic: `research` skill, step 2, then Xavier's review |
| Check a source's tone before using it as a claim: a joke or irony is not a position to compare with others. | Nothing automatic: Xavier's review |
| Develop a note's idea, up to 5 minutes of reading: do not compress it to keep it short. | Nothing automatic: `docs/agents/notes.md`, "Develop the idea", then Xavier's review |
| Link a note to our research before Xavier keeps it. | `KeptHasResearch` in `verify-note-lifecycle`, run by the Stop hook before it pushes |
| Start a note from Xavier's sentence or recorded decision, and suggest subjects only when Xavier asks. | Nothing automatic: `docs/agents/notes.md`, "Start from Xavier", then Xavier's review |
| Commit, check and push a note each time it changes folder, without asking. | `.claude/hooks/settle-notes.mjs`, a Stop hook, tested by `node --test .claude/hooks/settle-notes.test.mjs` |

## Recording a correction

Add one row: the rule, stated as what to do, and what enforces it. Name the check, skill step or review that catches a miss; when no check exists, start with "Nothing automatic".
