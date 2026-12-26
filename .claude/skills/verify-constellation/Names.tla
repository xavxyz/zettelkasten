-------------------------------- MODULE Names -------------------------------
(* Which names are written, and whether the picture is up to date:
   redraw(), draw() and placeLabels() in docs/sky.js. *)
CONSTANT Break
VARIABLES
  sized,                               \* width is not 0
  chosen, searching, hovered, crowded, \* crowded: more than LABELS_AT_REST stars on screen
  pending,                             \* frame
  drawn                                \* what the last draw() read
now == [chosen |-> chosen, searching |-> searching, hovered |-> hovered, crowded |-> crowded]
Nothing == [nothing |-> TRUE]
vars == <<sized, chosen, searching, hovered, crowded, pending, drawn>>

Init == /\ sized = FALSE /\ chosen = FALSE /\ searching = FALSE /\ hovered = FALSE
        /\ crowded \in BOOLEAN /\ pending = FALSE /\ drawn = Nothing
Redraw == pending' = (pending \/ sized)

\* resize(): setting canvas.width wipes the picture
Resize == /\ sized' = TRUE /\ drawn' = Nothing
          /\ pending' = (Break # "resize-without-redraw" \/ pending)
          /\ UNCHANGED <<chosen, searching, hovered, crowded>>
\* show(): hovered is forgotten when the note changes
Show(c, s) == /\ <<c, s>> # <<chosen, searching>>
              /\ chosen' = c /\ searching' = s
              /\ hovered' = (hovered /\ c = chosen)
              /\ Redraw /\ UNCHANGED <<sized, crowded, drawn>>
\* hover(), on pointermove and pointerleave
Hover(h) == /\ sized /\ h # hovered /\ hovered' = h
            /\ IF Break = "hover-without-redraw" THEN UNCHANGED pending ELSE Redraw
            /\ UNCHANGED <<sized, chosen, searching, crowded, drawn>>
\* moved(): zooming changes how many stars are on screen
Move == /\ sized /\ crowded' = ~crowded /\ Redraw
        /\ UNCHANGED <<sized, chosen, searching, hovered, drawn>>
Draw == /\ pending /\ pending' = FALSE /\ drawn' = now
        /\ UNCHANGED <<sized, chosen, searching, hovered, crowded>>

Next == \/ Resize \/ (\E c, s \in BOOLEAN : Show(c, s)) \/ (\E h \in BOOLEAN : Hover(h)) \/ Move \/ Draw
Spec == Init /\ [][Next]_vars

\* The picture shows the current names, or a new picture is on its way.
PictureIsCurrent == sized => (pending \/ drawn = now)
=============================================================================
