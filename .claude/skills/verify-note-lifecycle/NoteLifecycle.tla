---------------------------- MODULE NoteLifecycle ---------------------------
(* The life of one note, as docs/agents/notes.md describes it. The folder is
   the official state (STATES in docs/box.js). *)
CONSTANT Break
VARIABLES
  folder,     \* "none", "brouillons", "en-repos", "notes", "thrown"
  research,   \* the note has a link to our research
  lastLine,   \* Xavier has finished the last line
  night       \* a night has passed since
vars == <<folder, research, lastLine, night>>

Init == folder = "none" /\ research = FALSE /\ lastLine = FALSE /\ night = FALSE

AgentDrafts == /\ folder = "none" /\ folder' = "brouillons" /\ research' \in BOOLEAN
               /\ UNCHANGED <<lastLine, night>>
AgentLinksResearch == /\ folder = "brouillons" /\ ~research /\ research' = TRUE
                      /\ UNCHANGED <<folder, lastLine, night>>
XavierThrowsAway == /\ folder = "brouillons" /\ ~lastLine /\ folder' = "thrown"
                    /\ UNCHANGED <<research, lastLine, night>>
\* Perhaps from a phone, so the file stays where it is.
XavierKeeps == /\ folder = "brouillons" /\ ~lastLine /\ lastLine' = TRUE
               /\ UNCHANGED <<folder, research, night>>
AgentMovesToRest == /\ folder = "brouillons" /\ (lastLine \/ Break = "no-last-line")
                    /\ (research \/ Break = "no-research-check")
                    /\ folder' = "en-repos" /\ UNCHANGED <<research, lastLine, night>>
NightPasses == /\ lastLine /\ ~night /\ night' = TRUE
               /\ UNCHANGED <<folder, research, lastLine>>
NothingBothers == /\ folder = "en-repos" /\ (night \/ Break = "no-night")
                  /\ folder' = "notes"
                  /\ UNCHANGED <<research, lastLine, night>>
\* "A finished note that is revised stays in `notes/`: it does not rest again."
Revised == folder = "notes" /\ UNCHANGED vars
Over == folder = "thrown" /\ UNCHANGED vars

Next == \/ AgentDrafts \/ AgentLinksResearch \/ XavierThrowsAway \/ XavierKeeps
        \/ AgentMovesToRest \/ NightPasses \/ NothingBothers \/ Revised \/ Over
Spec == Init /\ [][Next]_vars

\* A kept note has a link to our research.
KeptHasResearch == folder \in {"en-repos", "notes"} => research
\* A note past brouillons/ has Xavier's last line.
KeptByXavier == folder \in {"en-repos", "notes"} => lastLine
\* A finished note has rested for a night.
FinishedHasRested == folder = "notes" => night
=============================================================================
