# Recipes composed from proven recipes (2 recipes, 2 proven)

Not learned from a video. Each recipe here chains recipes the cookbook has already proven into one beat, and names them on its `composes:` line by their catalog ids. Read those recipes for how each part is built; this file adds only what the chain needs: the order, the timing and the hand-offs between the parts, and what each part looks like inside the chain. `status: proven` means the chain was built in After Effects from this text and the named recipes, reviewed against the job's definition and the parts' own proven looks, and accepted by Joe; `status: unproven` means it has not been.

| # | Recipe | Job | Status |
|---|---|---|---|
| 01 | Fail, then fix: a red X on the wrong state, a wipe to the fixed one, a tick on the result | fail-then-fix | proven |
| 02 | Real screen in one shot: brushed in, typed, popped in, flown over as a figure counts, peeled away | show-real-screen | proven |

## Fail, then fix: a red X on the wrong state, a wipe to the fixed one, a tick on the result
id: 01-red-x-then-wipe-then-tick
status: proven (accepted by Joe 2026-11-26: built in After Effects on generated artwork from this text and the recipes it names, reviewed against the job and the parts' proven looks, rebuilt once for the labels, and the phone MP4 sent; he said "Accept")
composes: 02-duplicate-rotate-lines-into-cross, 01-before-after-sliding-matte-wipe, piece-tick
what it does for a beat: Show something going wrong and then the fix making it right, as one beat: the wrong state is struck with a red X, a straight edge wipes the fixed state on over it and takes the X away, and a tick draws on the result.
what it looks like: One subject fills the frame in its wrong state (a garbled render, a failed upload, a broken layout). A red X draws across the thing that is wrong in about half a second, snapping through the middle of its stroke as the cross recipe does, and stays. A beat later a vertical edge with a thin pale hairline sweeps from the left side to the right; left of it is the same subject fixed, on the same pixels, and the X goes with the wrong picture as the edge passes it. A small label in each state names the one thing that changed, and the edge swaps it with its picture. Once the edge has left the frame, a white tick draws on a green disc that arrived with the fixed picture, and the fixed state holds.

ingredients:
- The cross: recipe 02-duplicate-rotate-lines-into-cross, which turns the travelling line of recipe 01-trim-paths-travelling-round-cap-line into an X. Read both with ae_arsenal get.
- The wipe: recipe 01-before-after-sliding-matte-wipe (a rectangle keyed on x, duplicated as the track matte of the upper picture, with a stroke copy riding its edge). Only its forward leg is used.
- The tick: piece-tick (PCS.tick, loaded with pcs-core.jsx; ae_arsenal get piece-tick gives the call).
- Two pictures of the same subject, wrong and fixed, registered pixel for pixel, each filling the frame. Make the fixed one first and the wrong one as an edit of it, so only the wrong part differs.
- Type for the two labels (one line each).

steps:
1. Make the comp at the frame the beat plays in (1080 × 1920 at 9:16), 30 fps, 6 s.
2. Make a precomp "wrong", the comp's size: the wrong picture full frame at 100 %, its label, and the X. Build the X inside this precomp as recipe 02 does (two copies of the round-capped Trim Paths line, Rotation +45 and −45, the same Position), centred on the thing that is wrong. The X lives in the wrong state's precomp so that the wipe takes it away with the picture it marks.
3. Make a precomp "fixed", the comp's size: the fixed picture full frame at 100 %, its label, and a green disc for the tick (an ellipse shape, no stroke). The disc arrives with the fixed picture as the edge uncovers it.
4. In the main comp, build recipe 01's stack over the two precomps, bottom to top: "wrong", "fixed" (Track Matte: Alpha Matte "Fill"), "Fill", "Line". Size both rectangles about 7 % larger than the comp each way (1160 × 2060 for 1080 × 1920), Position y at the comp's centre.
5. Key the X (inside "wrong"): both arms carry the same keys. Trim Paths End 0 → 100 over 17 frames, from 0.4 s; speed 0 and influence 92 % on both keys. Leave Start at 0 with no keys: in this chain the X stays drawn until the wipe takes it, instead of clearing as recipe 02's X does.
6. Key the wipe (Position x of "Fill" and "Line", the same keys on both) from 1.8 s: the forward leg only, then no more keys, so the fixed state stays. See timing and easing for the keys.
7. Put PCS.tick on the disc in the main comp, above "Line" (or inside "fixed", over the disc), starting 0.1 s after the edge has left the frame.
8. Leave the fixed state still to the end of the comp.

layout: Figures are for a 1080 × 1920 frame; scale them with the frame's width.
- Pictures: full frame, centred, unmoved, both at 100 %; check the registration by overlaying them at half opacity before building.
- X: the arms' paths at ±372 px from the centre, so the X is about 545 px across with its caps (about half the frame's width), stroke 16.4 px with round caps, red about #D7263D. These are the flag-a-problem proof's figures for recipe 02 at 9:16. Centre it on the thing that is wrong; it may sit off the frame's middle.
- Edge: the matte rectangle's right edge is the edge (Position x + 580 for a 1160 px rectangle). The hairline is recipe 01's: pale muted amber about 160, 150, 115, 1.5 px, no glow.
- Labels: one short line each (the setting, the step or the version that changed), on a dark pill about 70 % opaque, white type with a cap height about 1.6 % of the frame's height. Write them so they share every word but the one that changed ("TEXT MODE · OFF", "TEXT MODE · ON"). Left-justify both texts at one x and give both pills one width, the longer label's, at one place in their precomps, so the shared words sit on the same pixels and the edge changes only the last word. Centred labels of different lengths do not line up: in the first proof the shorter one sat 16 px further right, and its letters jumped as the edge crossed them.
- Disc and tick: a green disc about 190 px across (about 18 % of the width), clear of the thing the fix is about (beside the label works); PCS.tick with size about 150 and a white colour, centred on the disc.

timing and easing: 30 fps, comp 6 s. Times are from the start of the beat.
- 0.0–0.4 s: the wrong state alone, so it is seen before it is marked.
- 0.4 s: the X draws (End 0 → 100 over 17 frames, 92 % influence), complete at about 0.97 s. Recipe 02's snap: the middle frame carries about half the stroke.
- 0.97–1.8 s: the X held whole, about 0.8 s, long enough to read the state as wrong.
- 1.8 s: the wipe's forward leg, as the before-after proof fitted it to the tutorial's finished clip, with a soft start added so no hairline shows before the wipe. Keys on Position x (time after 1.8 s, x, speed in px/s, influence 33.33 % in and out): 0.0 s −581 (speed 0, the edge just off the left side); 0.3 s −529 (250); 0.7 s −411.5 (500); 1.1 s −126.4 (856); 1.3 s 73 (864); 1.5 s 219 (580); 1.9 s 392 (310); 2.3 s 468 (125); 2.8 s 530 (0). The edge passes the X's middle at about 1.2 s into the leg (3.0 s) and leaves the frame at about 2.55 s into the leg (about 4.35 s).
- 4.45 s: the tick draws, 0.3 s.
- 4.75–6.0 s: the fixed state holds with its tick, at least 1 s.

pitfalls:
- An X that clears on its own (recipe 02's Start keys) before the wipe reads as the mistake going away by itself; keep it drawn and let the wipe take it.
- An X in the main comp above the stack stays on the fixed picture after the wipe. It has to be inside the wrong state's precomp.
- A wipe that returns (recipe 01's hold-and-back) undoes the fix; stop after the forward leg.
- Pictures that are not registered make the edge cut two different subjects, and the change no longer reads as one change.
- A tick that starts while the edge is still on the frame competes with the wipe; wait until it has left.

build notes: All by script, no dialogs. Build recipe 02's X as its own steps say (a horizontal path from (−372, 0) to (372, 0), round-cap stroke, Trim Paths; duplicate; Rotation ±45), inside the "wrong" precomp, and set the temporal ease with KeyframeEase(0, 92) on both End keys. Build recipe 01's two rectangles in the main comp and set the track matte with layer.setTrackMatte(fillLayer, TrackMatteType.ALPHA) on "fixed". Set the wipe's keys with setValueAtTime and setTemporalEaseAtKey(k, [new KeyframeEase(speed, 33.33)], [new KeyframeEase(speed, 33.33)]). For the tick, $.evalFile pcs-core.jsx, PCS.need('tick'), then PCS.tick(comp, { size: 150, color: [1, 1, 1], t: 4.45, dur: 0.3 }) and set its Position to the disc's centre.

## Real screen in one shot: brushed in, typed, popped in, flown over as a figure counts, peeled away
id: 02-screen-brushed-typed-popped-flown-peeled
status: proven (accepted by Joe 2026-11-28: built in After Effects on a real app screen and a presenter clip from this text and the recipes it names, reviewed twice against the job and the parts' proven looks, rebuilt for the glow, the typing, the brush edge and the still page, and the phone MP4 sent; he said "Accept")
composes: 07-brush-matte-screenshot-reveal, 04-typewriter-text-replace, 01-mask-out-ui-pieces-into-layers, 02-staggered-position-pop-in, 05-camera-flyover-with-depth-of-field, 03-counting-number-over-covered-text, 08-page-turn-reveal
what it does for a beat: Show a real app screen doing its job in one continuous shot between two moments of the presenter: the screen is brushed in over the presenter, the user's prompt types itself, the answer arrives block by block, the camera drifts over the result with depth of field while the figure that matters counts up, and the screen peels away like a sheet to hand back to the presenter.
what it looks like: A presenter talks to camera; the picture dims, and a ragged white brush mass sweeps from left to right, leaning like "/", uncovering a dark AI chat app at phone size: the header, the user's message bubble with its pasted chip but no words yet, and the Reply box. The prompt types itself into the bubble in a second and a half. Then the answer's blocks rise from below the frame one after another, each overshooting its place a little and settling: the docs card, the opening paragraph, the "Where you match" block, the "Gaps" heading. The page then comes loose: the camera eases from square-on to a low angle at the right, the blocks separate in depth, the near bubble and the far blocks go soft while the block with the figure stays sharp, the ground falls to black and the corners darken. While it moves, the figure in that block ("40" in "a 40-person team") counts up from 0 with a soft glow and lands before the camera stops. After a short hold the page's bottom-right corner lifts and the sheet peels away to the upper left, showing its mirrored back, and the presenter is under it; the dim comes off and the presenter carries on.

ingredients:
- The reveal: recipe 07-brush-matte-screenshot-reveal (a black solid dims the presenter, a white-on-black brush precomp drawn on with Trim Paths is the screen's Luma track matte). Read it with ae_arsenal get; its proof's brush matte (fourteen strokes) is the one to build.
- The typed prompt: recipe 04-typewriter-text-replace (a patch in the ground's colour over the line, matched text over it, an Opacity animator with a Range Selector Start keyed 0 → 100).
- The pieces: recipe 01-mask-out-ui-pieces-into-layers (one copy of the screen per block, one mask each).
- The pop-ins: recipe 02-staggered-position-pop-in (Y keys 0.667 s apart with an ease-out that overshoots about 8 % of the travel, staggered).
- The camera: recipe 05-camera-flyover-with-depth-of-field (pieces made 3D at different depths, a two-node camera keyed from one view to a slanted one, Depth of Field with Focus Distance and Aperture keyed, CC Vignette and CC Force Motion Blur on adjustment layers).
- The count: recipe 03-counting-number-over-covered-text (a cover patch over the screen's own figure, a retyped number driven by a Slider Control through a Source Text expression, Deep Glow 2 on it).
- The hand-over: recipe 08-page-turn-reveal (CC Page Turn on the screen layer, Fold Position keyed from the bottom-right corner to far off the upper left, over the dimmed presenter).
- One real app screen with a message, an answer in several blocks and a figure in the answer: the proof used a dark AI-assistant chat screen (2736 × 1578: a pasted job posting with a three-line prompt, an answer comparing it with the user's resume, "You run a 40-person team" in its third bullet).
- One presenter clip, talking to camera, 9:16 (any length; see the presenter's time below).
- Fonts that stand in for the screen's own: a sans for the prompt (Inter Regular stood in for the app's sans) and a serif for the figure (Newsreader Regular stood in for the app's answer serif; it was closer than Charter on the figure's digits).

steps:
1. Make the comp at the frame the beat plays in (1080 × 1920 at 9:16), 30 fps, 12.0 s.
2. Make a precomp "screen", the comp's size, that holds everything that belongs to the page itself, so every piece cut from it carries its own moving parts:
   - the screen, scaled so it fills the frame's height (1920 / 1578 = 121.67 %) and slid sideways so the chat column fills the width (anchor at screen pixel 1004, 789 placed at 540, 960). Its body text is then about 35 px tall and every line of the column is whole inside the frame.
   - recipe 04 on the prompt: a patch in the bubble's own fill over the prompt's three lines (the pasted chip above them stays), and the prompt retyped over it in the sans stand-in, matched to the screen's lines (same three line breaks, same left edge, same width and line pitch), with the Typewriter animator (Opacity 0 %, Range Selector Start keyed, Smoothness 0 %, so each character appears whole, see timing). The patch is on from the start: the bubble is never seen with its old words.
   - recipe 03 on the figure: a cover in the chat ground's colour over the screen's "40", and the retyped number over it in the serif stand-in, matched to the screen's digits, centred, with Slider Control, the Source Text expression and Deep Glow 2 as recipe 03 builds them. It reads 0 until its first key.
3. Make a precomp "shot", the comp's size:
   - at the bottom a 2D solid, comp-sized, in the chat ground's colour (#191919 on the proof's screen): nested, a precomp has no background, and without it the presenter shows between the blocks during the reveal.
   - recipe 01's pieces: one copy of "screen" per block, each with one Add mask round its block, all 3D (the list and the boxes are in layout).
   - one two-node camera, Zoom 4700 (recipe 05's lens carried to this frame, as its proof did), placed square-on: Position 540, 960, −4700, Point of Interest 540, 960, 0. At that distance a layer at z 0 renders exactly as it would in 2D.
   - three adjustment layers above the pieces, bottom to top: "to black" (Levels, Input Black keyed, see timing), "vignette" (CC Vignette, Amount 100, Angle of View 45, Center 540, 960, Pin Highlights 0; its layer Opacity keyed) and "motion blur" (CC Force Motion Blur, 8 samples, Override Shutter Settings on, Shutter Angle 180, Shutter Phase 0; its layer starts when the camera starts).
4. Give each piece its depth as recipe 05's proof did, and hide the depth from the square-on camera: a piece at depth d sits at Position 540, 960, d with Scale 100 × (4700 + d) / 4700 %. From the start camera every piece then lies on its own pixels of the flat page (check it: the shot once every piece is home and before the camera moves, against the "screen" precomp alone at the same time, differs by no more than a pixel's anti-aliasing).
5. Key the pop-ins (recipe 02) on the four answer pieces, Y Position only: each starts with the piece's top just below the frame and lands at home 0.667 s later, eased by recipe 02's overshoot (the cubic-bezier 0.2, 1.5, 0.85, 1 of its build notes, by expression, as its proof did); for a piece at depth d, multiply both Y offsets from 960 by (4700 + d) / 4700 so it travels the same on screen. The header, the bubble, the disclaimer and the Reply box do not move.
6. Key the camera (recipe 05) from square-on to recipe 05's proof's end view: Position 540, 960, −4700 → 2260, 1974, −4490 and Point of Interest 540, 960, 0 → 540, 1300, 0, both with speed 0 and 40 % influence on both keys. The end view is about 21° to the right of and 8° below the Point of Interest, at about 4855 px: the angles recipe 05 measures. Turn Depth of Field on, Blur Level 100 %, Iris Shape Fast Rectangle; key Aperture 0 → 815 and Focus Distance 4700 → about 4880 (the end camera's distance to the figure along its line of sight), so the figure stays on the focus plane through the move (re-key at the middle if it drifts off).
7. Key the count (recipe 03) on the Slider: 0 → 40, over 3.1 s, eased as recipe 03 says (first key leaves at speed 0 with about 15 % influence; the last arrives at about 0.75 × the average rate, 9.7 a second, with about 30 % influence).
8. In the main comp, build recipe 07's stack and recipe 08's effect on the same layers, bottom to top: the presenter, the black solid "dim", "shot" (Track Matte: Luma Matte from the layer above, then CC Page Turn), and the brush matte precomp (its eye off).
9. Key the dim (recipe 07) in, then out again after the page turn (timing). Build the brush matte as recipe 07's proof did; once the strokes cover the frame the matte must be white over the whole frame and stay so, or the page turn is cut by what the brush left dark. The blur and the displacement leave a faint dark rim (the strokes alone read 0.96 at their darkest, never 1), so a white solid on top of the matte fades in over 0.1 s from the strokes' last visible change and stays.
10. Key CC Page Turn's Fold Position (recipe 08) as its proof did.
11. Give the presenter a time remap that never runs past the clip's end and jumps only while the screen covers the whole frame (timing).

layout: Figures are for a 1080 × 1920 frame and the proof's screen; scale them with the frame's width.
- The screen: 121.67 %, the chat column (screen x 576–1432) across the frame (frame x 19–1061); the Doc panel and the sidebar are out of frame. Screen pixels (x, y) land at frame ((x − 1004) × 1.2167 + 540, (y − 789) × 1.2167 + 960).
- Pieces, as boxes in screen pixels (left, top, right, bottom), each with its depth d in the "shot" comp (recipe 05's proof's depths; the header and the disclaimer are added and sit with the nearest blocks):
  - header (the chat's title bar): 580, 0, 1428, 95; d 0; still.
  - bubble (the pasted chip and the prompt): 722, 132, 1413, 445; d −700 (nearest); still.
  - docs card (the "used docs" line and its card): 596, 488, 1411, 645; d 0; rises first.
  - opening paragraph: 600, 672, 1411, 765; d 0; rises second.
  - match block ("How you compare" to the end of the "People" bullet, with the figure): 600, 776, 1411, 1180; d 0; rises third.
  - gaps ("Gaps" heading and the faded bullet under it): 600, 1192, 1411, 1345; d 600; rises fourth.
  - disclaimer (the one-line notice above the Reply box): 770, 1352, 1240, 1394; d 900; still.
  - Reply box with the model bar under it: 596, 1404, 1411, 1568; d 900 (farthest); still.
- The prompt (recipe 04): on the screen its three lines start at x 761 and run to x 1336, 1268 and 918, cap tops at y 299, 341 and 383 (a 42 px pitch), in white about 240/255 on the bubble's fill #252525. The patch: 752, 290, 1400, 422, in #252525. Type the screen's own words, not new ones: the bubble is the same message, typed live. On the proof's screen they are "compare this to what you know about me" / "and write a resume for this exact job" / "description" (86 characters with the two line breaks). Set the stand-in so its first line is as wide as the screen's (575 screen px) and its pitch is 42 screen px, and break the lines where the screen does.
- The figure (recipe 03): "40" spans screen x 923–958, its digits y 1060–1081 (22 screen px tall, about 27 px in the frame), white about 239/255 on the chat ground #191919. The cover: 918, 1054, 963, 1087, in #191919, so it hides the digits and not "a" before them or the hyphen after (x 961). The counter: centred at the digits' middle (screen 940.5, 1070.5), its digit height matched to 22 screen px. Deep Glow 2 set to recipe 03's measured haze, read at the end view where the figure is seen: the ground lifted about 35–40/255 a quarter of a cap height from the digits, about 20/255 one cap height away, under 10/255 by two to two and a half. Two digits carry less glyph than recipe 03's proof's "6,000", so its Radius 260 and Exposure 0.03, scaled to this digit height (Radius about 230), lifted the ground only 22–25/255 a quarter cap away; Radius 330 and Exposure 0.065 lifted it 42.5/255 a quarter cap away, 21–24/255 at one cap and 9–10/255 at two (the proof's values).
- The camera's end view (recipe 05's proof): the bubble near and soft at the upper left, the docs card, the opening and the match block sharp across the middle, rising to the right by about 3–5° as recipe 05 measures, the gaps heading and the far blocks soft below, the corners dark. The figure sits in the sharp band; keep it whole in frame.
- Brush matte (recipe 07's proof, white on black, comp-sized): fourteen open paths, stroke i (0 to 13) centred at x = −1240 + 200 i on the frame's bottom edge, each running from (x − 211, 2500) up to (x + 466, 640) and on to (x + 953, −200): a lean of about 20° from vertical below y 640 and 30° above it. White strokes 340 px wide with round caps, each drawn on with Trim Paths End 0 → 100 % in 0.2 s, stroke i starting 0.12 × i s after the brush starts. Roughen Edges on each stroke (Border 60, Edge Sharpness 1.5, Scale 120, Complexity 3, Evolution turning at 200° a second); over them an adjustment layer with Turbulent Displace (Amount 70, Size 140, Evolution turning at 150° a second) and Gaussian Blur 40 with Repeat Edge Pixels on, for the soft, frayed front recipe 07 measures (about 30–35 px from page to presenter): with these strokes Blur 30 gave a 23–24 px edge at 35 % of the height, Blur 40 gave 30–31 px there and 35–40 px at 80 %, where the front leans more.
- Page turn (recipe 08's proof): Controls Bottom Right Corner, Fold Direction −60°, Fold Radius 50, Light Direction −60°, Render Front & Back Page, Back Page the shot layer itself, Back Opacity 85, Paper Color a pale grey-cream (about 0.93, 0.91, 0.86).

timing and easing: 30 fps, comp 12.0 s. Times are from the start of the beat.
- 0.0–0.4 s: the presenter alone.
- 0.4 s: the dim, the black solid's Opacity 0 → 70 % over 0.6 s, linear (recipe 07).
- 0.8 s: the brush (recipe 07's proof's matte, its strokes from 0.8 s: the last starts at 2.36 s and ends at 2.56 s). The strokes' last visible change is at 2.167 s (the strokes after it land off the right edge), and the white solid fades in from there, 2.167–2.267 s. Measure that moment on your build (the last frame the reveal changes the picture) and time the solid and everything after it from it.
- 2.2 s: the prompt types, one frame after the brush's last visible change, so its first character shows at 2.233 s and the finished page is never still for more than 0.1 s: Range Selector Start 0 → 100 % over 1.6 s, linear (recipe 04's proof: 86 characters in 1.6 s), done at 3.8 s. Each character appears whole, as in recipe 04's proof, with the selector's Smoothness at 0 %; at its default 100 % each one fades in over a frame (44 % and 24 % on two frames of the first proof, which had set Ease High instead).
- 3.9 s: the pop-ins (recipe 02), each piece 0.667 s, starting at 3.9 s (docs card), 4.25 s (opening), 4.567 s (match block) and 4.883 s (gaps): recipe 02's 0, 21, 40 and 59 frames at 60 fps. Each crosses its home at about 40 % of its move and peaks about 8 % of its travel above home at about 65 %. The last lands at 5.55 s.
- 5.6 s: the camera move, 4.0 s, to 9.6 s (speed 0, 40 % influence at both ends). On the same two times: Aperture 0 → 815; Levels Input Black 0 → 0.098 (the chat ground 25/255 goes to black, as recipe 05's proof's ground); the vignette layer's Opacity 0 → 100 %. The motion blur layer starts at 5.6 s.
- 5.9 s: the count, 0 → 40 over 3.1 s, to 9.0 s (recipe 03's ease), so it lands while the camera is still easing in.
- 9.6–10.0 s: the end view holds, the count landed.
- 10.0 s: the page turn, Fold Position (1080, 1920) → (−2800, −700) over 1.0 s, the last key's incoming ease at speed 100 with 1 % influence and the first key's outgoing ease at speed 0 with 33 % (recipe 08's proof). The page is gone by about 10.9 s.
- 10.9 s: the dim comes off, Opacity 70 → 0 % over 0.6 s, linear: the mirror of recipe 07's dim, so the presenter comes back as the sheet leaves.
- 11.5–12.0 s: the presenter alone.
- The presenter: clip time = comp time until the screen covers the frame; from then on it is offset so the clip's later seconds play under the page turn and after it (for the proof's 5.2 s clip: comp time up to 5.0 s, then comp time − 7.4 s, so 10.0 s shows the clip's 2.6 s and 12.0 s its 4.6 s). The jump at 5.0 s is hidden under the whole screen.

pitfalls:
- A camera that is not square-on at the start, or pieces at depth without the (4700 + d) / 4700 scale, shifts the blocks before the move: the page no longer looks like the screen while the brush, the prompt and the pop-ins play.
- Aperture above 0 during the flat part blurs the bubble and the far blocks before the camera moves.
- CC Force Motion Blur on from the start smears the pop-ins (recipe 02's tiles show no smear); start its layer with the camera.
- The vignette or the black ground at full strength from the start darkens the screen's edges and changes its ground before the move; ramp both with the move.
- A cover or a typed line in the "shot" comp instead of inside "screen" stays behind when its piece moves or rises.
- A brush matte that is not white everywhere after the reveal cuts the page and its turned-back sheet.
- The count running past the camera's stop leaves the figure changing on a still frame; land it while the camera is still moving.
- A presenter clip shorter than the beat freezes or loops where it shows; jump only under the whole screen.

build notes: All by script, no dialogs. Build "screen" first, then "shot" from copies of it, then the main comp. Masks on the pieces as recipe 01 builds them (layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), a four-vertex Shape, MaskMode.ADD); with the screen precomp's layer at its default anchor and position in "shot", the mask vertices are the frame's pixels. The pop-in Y uses recipe 02's proof's expression on two linear keys after Position's dimensions are separated. The camera's options are under "ADBE Camera Options Group" ("ADBE Camera Zoom", "ADBE Camera Depth of Field", "ADBE Camera Focus Distance", "ADBE Camera Aperture", "ADBE Camera Blur Level", "ADBE Iris Shape"). Deep Glow 2's match name is PEDG2. The Range Selector's Smoothness is "ADBE Text Selector Smoothness" under "ADBE Text Range Advanced"; "ADBE Text Levels Max Ease" is Ease High. The track matte: shotLayer.setTrackMatte(matteLayer, TrackMatteType.LUMA) with the matte layer directly above, its eye off. CC Page Turn on the same "shot" layer, its Back Page the shot layer's own index. The presenter's time remap by expression on Time Remap.
