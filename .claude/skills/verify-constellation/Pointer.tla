------------------------------- MODULE Pointer ------------------------------
(* Fingers and mouse on the constellation: the "gestures" part of docs/sky.js. *)
EXTENDS Integers, FiniteSets
CONSTANT Break
Fingers == 1..2

VARIABLES
  down,      \* the keys of pointers
  dragged,   \* gesture.dragged
  pan,       \* gesture.pan: the gesture slides the view instead of turning it
  hovered,   \* hovered is a star
  hand,      \* canvas.style.cursor = "pointer"
  \* Not in the code.
  moved,     \* since the first finger, one has moved or a second one came
  mouseOn,   \* what the last mouse move went over: "", "star", "empty"
  opened     \* what the last release did: "", "tap", "wrong"
vars == <<down, dragged, pan, hovered, hand, moved, mouseOn, opened>>

Init == /\ down = {} /\ dragged = FALSE /\ pan = FALSE /\ hovered = FALSE
        /\ hand = FALSE /\ moved = FALSE /\ mouseOn = "" /\ opened = ""

\* pointerdown
Press(f, p) ==
  /\ f \notin down /\ down' = down \cup {f}
  /\ IF down = {} THEN dragged' = FALSE /\ pan' = p /\ moved' = FALSE
     ELSE /\ dragged' = (dragged \/ Break # "second-finger-ignored")
          /\ pan' = pan /\ p = pan /\ moved' = TRUE
  /\ opened' = "" /\ UNCHANGED <<hovered, hand, mouseOn>>
\* pointermove past the threshold, or any move with two fingers
Drag == /\ down # {} /\ dragged' = TRUE /\ moved' = TRUE
        /\ UNCHANGED <<down, pan, hovered, hand, mouseOn, opened>>
\* pointermove of a mouse with no button down
Hover(over) ==
  /\ down = {} /\ mouseOn' = (IF over THEN "star" ELSE "empty")
  /\ IF over # hovered THEN hovered' = over /\ hand' = over ELSE UNCHANGED <<hovered, hand>>
  /\ opened' = "" /\ UNCHANGED <<down, dragged, pan, moved>>
\* pointerleave
Leave == /\ down = {} /\ hovered' = FALSE /\ mouseOn' = "" /\ opened' = ""
         /\ hand' = (hand /\ Break = "cursor-left")
         /\ UNCHANGED <<down, dragged, pan, moved>>
\* release(), on pointerup. Opening a star calls show(), which calls hover(null).
Release(f, onStar) ==
  /\ f \in down /\ down' = down \ {f}
  /\ LET opens == Cardinality(down) = 1 /\ ~dragged /\ onStar IN
     /\ opened' = IF opens THEN (IF moved THEN "wrong" ELSE "tap") ELSE ""
     /\ hovered' = (hovered /\ ~opens)
     /\ hand' = (hand /\ (~opens \/ Break = "cursor-left"))
     /\ mouseOn' = IF opens THEN "" ELSE mouseOn
  /\ UNCHANGED <<dragged, pan, moved>>
\* release(), on pointercancel
Cancel(f) == /\ f \in down /\ down' = down \ {f} /\ opened' = ""
             /\ UNCHANGED <<dragged, pan, hovered, hand, moved, mouseOn>>

Next == \/ (\E f \in Fingers, p \in BOOLEAN : Press(f, p)) \/ Drag
        \/ (\E over \in BOOLEAN : Hover(over)) \/ Leave
        \/ (\E f \in Fingers, s \in BOOLEAN : Release(f, s))
        \/ (\E f \in Fingers : Cancel(f))
Spec == Init /\ [][Next]_vars

\* Turning, sliding or pinching the view never opens a note.
MovingNeverOpens == opened # "wrong"
\* The hand cursor is not shown over an empty place.
NoHandOverNothing == mouseOn = "empty" => ~hand
=============================================================================
