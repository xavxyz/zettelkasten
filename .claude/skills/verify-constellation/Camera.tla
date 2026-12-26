------------------------------- MODULE Camera -------------------------------
(* The camera of the constellation: createSky() in docs/sky.js.
   One dimension stands for camera.x and camera.y. Framed is the whole box in
   the middle, Aim(n) is note n in the middle. *)
EXTENDS Integers
CONSTANTS
  Break,   \* "none", or a fault that a rule must catch
  Notes,   \* notes that can be opened, among 1..2
  PanFrom, \* the positions from which the reader slides the view
  ZoomAndResize   \* FALSE only for the chart, to keep it small
Framed == 0
Everywhere == -10..9
Aim(n) == IF n = 1 THEN 8 ELSE -8
None == [none |-> TRUE]

VARIABLES
  pos, zoom,   \* camera.x/y, camera.zoom (1 or 2)
  touched,     \* touched
  fit,         \* scale was set for the whole page, or "beside" the panel, where the box is smaller
  before,      \* beforePanel
  easing,      \* easing: [to, half]
  chosen,      \* chosen, 0 for null
  \* What the reader is owed. Not in the code.
  owed,        \* the view to give back on closing
  owedFrom,    \* "rest", "slide" or "reset": how that view was fixed
  gave         \* "lost" when the last closing did not give it back, "" otherwise
vars == <<pos, zoom, touched, fit, before, easing, chosen, owed, owedFrom, gave>>

Init == /\ fit = "whole" /\ pos = Framed /\ zoom = 1 /\ touched = FALSE /\ before = None
        /\ easing = None /\ chosen = 0
        /\ owed = None /\ owedFrom = "rest" /\ gave = ""

Middle(c) == IF c = 0 THEN Framed ELSE Aim(c)
Settled == IF easing = None THEN pos ELSE easing.to
SlideTo(x) == easing' = [to |-> x, half |-> FALSE] /\ UNCHANGED pos

\* draw(): the slide goes on, then ends.
SlideHalf == /\ easing # None /\ ~easing.half
             /\ pos' = (pos + easing.to) \div 2
             /\ easing' = [easing EXCEPT !.half = TRUE]
             /\ UNCHANGED <<fit, zoom, touched, before, chosen, owed, owedFrom, gave>>
SlideEnd == /\ easing # None
            /\ pos' = easing.to /\ easing' = None
            /\ UNCHANGED <<fit, zoom, touched, before, chosen, owed, owedFrom, gave>>

\* moved(), after a drag or a pinch. PanFrom keeps the model finite.
Pan == /\ pos \in PanFrom /\ pos' = pos + 1
       /\ touched' = TRUE /\ easing' = None /\ gave' = ""
       /\ UNCHANGED <<fit, zoom, before, chosen, owed, owedFrom>>
\* moved(), after the wheel or a pinch.
Zoom == /\ ZoomAndResize /\ zoom' = 3 - zoom
        /\ touched' = TRUE /\ easing' = None /\ gave' = ""
        /\ UNCHANGED <<fit, pos, before, chosen, owed, owedFrom>>

\* reset(): the button "recentrer", or a resize when the reader never moved the camera.
Reset(smooth) ==
  /\ zoom' = 1 /\ touched' = FALSE /\ gave' = ""
  /\ before' = IF chosen = 0 \/ Break = "recentre-forgets" THEN None ELSE [pos |-> Framed, zoom |-> 1, framed |-> TRUE]
  /\ fit' = IF chosen = 0 THEN "whole" ELSE "beside"
  /\ owed' = IF chosen = 0 THEN None ELSE [pos |-> Framed, zoom |-> 1]
  /\ owedFrom' = IF chosen = 0 THEN "rest" ELSE "reset"
  /\ IF smooth THEN SlideTo(Middle(chosen)) ELSE pos' = Middle(chosen) /\ easing' = None
  /\ UNCHANGED chosen
Recentre == Reset(TRUE)
Resize == ZoomAndResize /\
          IF ~touched THEN Reset(FALSE)
          ELSE /\ IF chosen # 0 THEN pos' = Aim(chosen) /\ easing' = None ELSE UNCHANGED <<pos, easing>>
               /\ owed' = None /\ gave' = ""   \* the old position means nothing at the new size
               /\ UNCHANGED <<fit, zoom, touched, before, chosen, owedFrom>>

\* show() with a note
Open(n) ==
  /\ chosen # n
  /\ chosen' = n /\ gave' = ""
  /\ IF chosen = 0 \/ Break = "save-on-switch"
     THEN before' = [pos |-> IF Break = "save-mid-slide" THEN pos ELSE Settled, zoom |-> zoom, framed |-> FALSE] ELSE UNCHANGED before
  /\ IF chosen = 0
     THEN /\ owed' = [pos |-> Settled, zoom |-> zoom]
          /\ owedFrom' = IF easing = None THEN "rest" ELSE "slide"
     ELSE UNCHANGED <<owed, owedFrom>>
  /\ IF Break = "open-without-aim" THEN UNCHANGED <<pos, easing>> ELSE SlideTo(Aim(n))
  /\ UNCHANGED <<fit, zoom, touched>>

\* show() without a note
Close ==
  /\ chosen # 0 /\ chosen' = 0
  /\ fit' = IF before # None /\ before.zoom = zoom /\ before.framed /\ Break # "fit-kept" THEN "whole" ELSE fit
  /\ IF ~touched THEN SlideTo(Framed)
     ELSE IF before # None /\ before.zoom = zoom THEN SlideTo(before.pos)
     ELSE UNCHANGED <<pos, easing>>
  /\ LET target == IF easing' = None THEN pos' ELSE easing'.to IN
     gave' = IF owed # None /\ owed.zoom = zoom /\ (target # owed.pos \/ (owedFrom = "reset" /\ fit' = "beside")) THEN "lost" ELSE ""
  /\ owed' = None /\ owedFrom' = IF gave' = "lost" THEN owedFrom ELSE "rest"
  /\ UNCHANGED <<zoom, touched, before>>

Next == \/ SlideHalf \/ SlideEnd \/ Pan \/ Zoom \/ Recentre \/ Resize
        \/ (\E n \in Notes : Open(n)) \/ Close
Spec == Init /\ [][Next]_vars

(* Closing gives the view back as it was, unless the reader zoomed somewhere
   else meanwhile (comment in show()). One rule per way to fix that view. *)
ViewGivenBack               == ~(gave = "lost" /\ owedFrom = "rest")
ViewGivenBackAfterQuickOpen == ~(gave = "lost" /\ owedFrom = "slide")
ViewGivenBackAfterRecentre  == ~(gave = "lost" /\ owedFrom = "reset")
\* While the reader has not moved the camera, the box or the open note is in the middle.
UntouchedIsCentred == (~touched /\ easing = None) => (pos = Middle(chosen) /\ (chosen = 0 => fit = "whole"))
=============================================================================
