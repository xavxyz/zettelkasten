------------------------------- MODULE Loading ------------------------------
(* Opening the page: start() in docs/app.js and readNotes() in docs/source.js.
   Everything start() does after its await is one step, as in the code. *)
EXTENDS Integers
CONSTANT Break
VARIABLES
  phase,       \* "reading", "ready", "failed", "dead" (update() threw half-way)
  copy,        \* the browser keeps a copy of the notes (zk:liste)
  libs,        \* marked and pele came from the CDN
  onNote,      \* the address opens a note
  source,      \* "", "github" or "copy"
  answer,      \* GitHub: "", "fine", "refuses" (403, 404), "silent"
  notice,      \* #avis: "reading", "", "copy" (with its date), "failed"
  blames,      \* what #avis says of GitHub: "", "refuses" ("répond par une erreur"), "silent" ("ne répond pas")
  listeners,   \* how many times listen() ran
  typed, applied,    \* the search field, state.filter.q
  pressed, filtered  \* the last state button pressed, state.filter.state
vars == <<phase, copy, libs, onNote, source, answer, notice, blames, listeners, typed, applied, pressed, filtered>>

Listens == listeners > 0
\* What the notice says of GitHub: `reason` in docs/source.js
Reason(how) == IF Break = "one-reason" THEN "silent" ELSE how
Init == /\ phase = "reading" /\ copy \in BOOLEAN /\ libs \in BOOLEAN /\ onNote \in BOOLEAN
        /\ source = "" /\ answer = "" /\ notice = "reading" /\ blames = ""
        /\ listeners = (IF Break = "listen-last" THEN 0 ELSE 1)
        /\ typed = FALSE /\ applied = FALSE /\ pressed = FALSE /\ filtered = FALSE

\* The rest of start(), once the notes are there. Without marked, openPanel() shows the note as it is written.
Finish(from, says) ==
  /\ source' = from /\ notice' = says
  /\ listeners' = listeners + (IF Break = "listen-last" THEN 1 ELSE 0)
  /\ phase' = (IF onNote /\ ~libs /\ Break = "marked-required" THEN "dead" ELSE "ready")
GitHubFine == /\ phase = "reading" /\ answer' = "fine" /\ copy' = TRUE /\ blames' = ""
              /\ Finish("github", "") /\ UNCHANGED <<libs, onNote, typed, applied, pressed, filtered>>
GitHubFails(how) ==
  /\ phase = "reading" /\ answer' = how /\ blames' = Reason(how)
  /\ IF copy THEN Finish("copy", IF Break = "copy-not-said" THEN "" ELSE "copy")
     ELSE phase' = "failed" /\ notice' = "failed" /\ UNCHANGED <<source, listeners>>
  /\ UNCHANGED <<copy, libs, onNote, typed, applied, pressed, filtered>>
GitHubRefuses == GitHubFails("refuses")
GitHubSilent == GitHubFails("silent")
\* The button "réessayer" calls start() again.
Retry == /\ phase = "failed" /\ phase' = "reading" /\ notice' = "reading" /\ blames' = "" /\ answer' = ""
         /\ listeners' = listeners + (IF Break = "listen-in-start" THEN 1 ELSE 0)
         /\ UNCHANGED <<copy, libs, onNote, source, typed, applied, pressed, filtered>>
\* The bar is on screen from the start. listen() runs before start(), and update() keeps the filter while reading.
Type == /\ typed' = ~typed /\ applied' = (IF Listens THEN typed' ELSE applied)
        /\ UNCHANGED <<phase, copy, libs, onNote, source, answer, notice, blames, listeners, pressed, filtered>>
PressState == /\ pressed' = ~pressed /\ filtered' = (IF Listens THEN pressed' ELSE filtered)
              /\ UNCHANGED <<phase, copy, libs, onNote, source, answer, notice, blames, listeners, typed, applied>>

Next == GitHubFine \/ GitHubRefuses \/ GitHubSilent \/ Retry \/ Type \/ PressState
Spec == Init /\ [][Next]_vars

\* Once the notes are shown, the list matches the search field and the button pressed.
ReaderIsHeard == phase = "ready" => (typed = applied /\ pressed = filtered)
\* When the notes are shown, the page reacts to the reader.
PageIsAlive == phase # "dead"
\* The notice says what GitHub did: silent, or an error.
BlameIsTrue == notice \in {"copy", "failed"} => blames = answer
\* Notes read from the kept copy are announced as such, fresh notes are not.
CopyIsSaid == phase \in {"ready", "dead"} => (source = "copy" <=> notice = "copy")
\* Handlers are attached once, even after "réessayer".
ListensOnce == listeners <= 1
=============================================================================
