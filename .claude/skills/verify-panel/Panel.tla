-------------------------------- MODULE Panel -------------------------------
(* The address, the panel of a note and what it holds: update(), openPanel(),
   unfold(), drawFlow() and listen() in docs/app.js. *)
EXTENDS Integers
CONSTANTS Break, Notes
VARIABLES
  view, note,        \* state.view, state.note (0 for null)
  linksView,         \* the view that the links in the panel lead to
  list,              \* #autres: [dir, of], or Shut
  big, label,        \* the class "grand", and what the button says
  asked,             \* the size the reader last asked for. Not in the code.
  wide, drawnWide,   \* the width of #flux, drawnWidth
  rowHidden,         \* the filter hides the row of the open note
  focus              \* "page", "panel", "search", "row", "register", "sky", "nowhere"
vars == <<view, note, linksView, list, big, label, asked, wide, drawnWide, rowHidden, focus>>
Shut == [dir |-> "", of |-> 0]

Init == /\ view = "registre" /\ note = 0 /\ linksView = "registre" /\ list = Shut
        /\ big = FALSE /\ label = FALSE /\ asked = FALSE /\ wide \in BOOLEAN /\ drawnWide = wide
        /\ rowHidden = FALSE /\ focus = "page"

\* update() with another note: openPanel() rebuilds the panel. A note opens from a visible row, a star or a link.
Open(n) == /\ n # note /\ note' = n /\ linksView' = view
           /\ list' = (IF Break = "list-survives" THEN list ELSE Shut)
           /\ drawnWide' = wide /\ focus' = "panel" /\ rowHidden' = FALSE
           /\ UNCHANGED <<view, big, label, asked, wide>>
\* update() without a note, by "fermer", Escape or the back button.
\* leavePanel(): the row takes the focus, or the register when the filter hides the row.
Close == /\ note # 0 /\ note' = 0
         /\ focus' = (IF view = "constellation" THEN "sky"
                      ELSE IF ~rowHidden THEN "row"
                      ELSE IF focus = "search" THEN focus
                      ELSE IF Break = "row-only" THEN "nowhere" ELSE "register")
         /\ rowHidden' = FALSE /\ big' = (big /\ Break # "close-shrinks") /\ label' = big'
         /\ UNCHANGED <<view, linksView, list, asked, wide, drawnWide>>
SwitchView == /\ view' = (IF view = "registre" THEN "constellation" ELSE "registre")
              /\ linksView' = (IF note # 0 /\ Break # "links-not-updated" THEN view' ELSE linksView)
              /\ UNCHANGED <<note, list, big, label, asked, wide, drawnWide, rowHidden, focus>>
\* unfold(): only a hub has the box "et n autres"
Unfold(d) == /\ note # 0 /\ list' = [dir |-> d, of |-> note] /\ focus' = "panel"
             /\ UNCHANGED <<view, note, linksView, big, label, asked, wide, drawnWide, rowHidden>>
\* The button "agrandir". The class is on <html>, outside `state`.
Enlarge == /\ note # 0 /\ big' = ~big /\ asked' = big' /\ label' = (IF Break = "label-stuck" THEN label ELSE big') /\ focus' = "panel"
           /\ UNCHANGED <<view, note, linksView, list, wide, drawnWide, rowHidden>>
\* The ResizeObserver redraws only while a note is open.
Rotate == /\ wide' = ~wide
          /\ drawnWide' = (IF note # 0 /\ Break # "no-observer" THEN wide' ELSE drawnWide)
          /\ UNCHANGED <<view, note, linksView, list, big, label, asked, rowHidden, focus>>
Filter == /\ note # 0 /\ rowHidden' = ~rowHidden /\ focus' = "search"
          /\ UNCHANGED <<view, note, linksView, list, big, label, asked, wide, drawnWide>>
BackToPanel == /\ note # 0 /\ focus' = "panel"
               /\ UNCHANGED <<view, note, linksView, list, big, label, asked, wide, drawnWide, rowHidden>>

Next == \/ (\E n \in Notes : Open(n)) \/ Close \/ SwitchView \/ (\E d \in {"depuis", "vers"} : Unfold(d))
        \/ Enlarge \/ Rotate \/ Filter \/ BackToPanel
Spec == Init /\ [][Next]_vars

\* The unfolded list is the one of the open note.
ListIsOfThisNote == (note # 0 /\ list # Shut) => list.of = note
\* A link in the panel keeps the reader in the current view.
LinksKeepTheView == note # 0 => linksView = view
\* The diagram is drawn for the current width.
DiagramFits == note # 0 => drawnWide = wide
\* The button "agrandir"/"réduire" says what it will do.
ButtonIsTrue == label = big
\* The size of the panel is the one the reader asked for, from one note to the next.
SizeIsKept == big = asked
\* Closing a note leaves the keyboard focus on something visible.
FocusIsKept == focus # "nowhere"
=============================================================================
