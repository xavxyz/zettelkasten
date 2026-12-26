---------------------------- MODULE NoteLifecycle ---------------------------
(* The life of one note, as docs/agents/notes.md describes it. The folder is
   the official state (STATES in docs/box.js). *)
CONSTANT Break
VARIABLES
  folder,     \* "none", "scribouillis", "au-reposoir", "notes-acceptees", "thrown"
  research,   \* the note has a link to our research
  lastLine,   \* Xavier has finished the last line
  night       \* a night has passed since
vars == <<folder, research, lastLine, night>>

Init == folder = "none" /\ research = FALSE /\ lastLine = FALSE /\ night = FALSE

AgentDrafts == /\ folder = "none" /\ folder' = "scribouillis" /\ research' \in BOOLEAN
               /\ UNCHANGED <<lastLine, night>>
AgentLinksResearch == /\ folder = "scribouillis" /\ ~research /\ research' = TRUE
                      /\ UNCHANGED <<folder, lastLine, night>>
XavierThrowsAway == /\ folder = "scribouillis" /\ ~lastLine /\ folder' = "thrown"
                    /\ UNCHANGED <<research, lastLine, night>>
\* Perhaps from a phone, so the file stays where it is.
XavierKeeps == /\ folder = "scribouillis" /\ ~lastLine /\ lastLine' = TRUE
               /\ UNCHANGED <<folder, research, night>>
AgentMovesToRest == /\ folder = "scribouillis" /\ (lastLine \/ Break = "no-last-line")
                    /\ (research \/ Break = "no-research-check")
                    /\ folder' = "au-reposoir" /\ UNCHANGED <<research, lastLine, night>>
NightPasses == /\ lastLine /\ ~night /\ night' = TRUE
               /\ UNCHANGED <<folder, research, lastLine>>
NothingBothers == /\ folder = "au-reposoir" /\ (night \/ Break = "no-night")
                  /\ folder' = "notes-acceptees"
                  /\ UNCHANGED <<research, lastLine, night>>
\* "An accepted note that is revised stays in `notes-acceptees/`: it does not rest again."
Revised == folder = "notes-acceptees" /\ UNCHANGED vars
Over == folder = "thrown" /\ UNCHANGED vars

Next == \/ AgentDrafts \/ AgentLinksResearch \/ XavierThrowsAway \/ XavierKeeps
        \/ AgentMovesToRest \/ NightPasses \/ NothingBothers \/ Revised \/ Over
Spec == Init /\ [][Next]_vars

\* A kept note has a link to our research.
KeptHasResearch == folder \in {"au-reposoir", "notes-acceptees"} => research
\* A note past scribouillis/ has Xavier's last line.
KeptByXavier == folder \in {"au-reposoir", "notes-acceptees"} => lastLine
\* An accepted note has rested for a night.
AcceptedHasRested == folder = "notes-acceptees" => night
=============================================================================
