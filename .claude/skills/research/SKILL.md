---
name: research
description: Research a question against primary sources into one living note. Use when the user wants a question researched, or an existing research note extended, checked or corrected.
---

Give a **background agent** with a fresh context window the question, the path and branch of the existing note if there is one, and this job:

1. Investigate **primary sources** (official docs, source code, specs, first-party APIs). Trace every claim to the source that owns it, or list it as unverified.
2. Write one Markdown file per question where the repo keeps such notes, citing each claim's source. Label each interpretation as the agent's, for the user to decide; applying a source to the user's project is one, and so is saying that sources contradict each other or the user. Before writing that they do, reread the whole passage around each quote.
3. Keep it a **living note**: what is known today, as if written in one sitting. A follow-up revises it in place, on its branch: each finding goes in the section it bears on, corrected claims are replaced, and the summary and limits match the body.
4. If the question comes from an issue, answer in a single comment that summarises the note and links to it. A follow-up edits that comment to agree with the note.
5. Report where the note is and what a follow-up corrected, confirmed or added.
