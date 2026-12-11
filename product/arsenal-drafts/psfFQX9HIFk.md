# Techniques from one video (10 recipes, all unproven)

Written by the channel learner from the video's narration and screen together, then checked against the video by a second reader. Every recipe here passed that check; none is in the plugin. `status: proven` means it was built in After Effects from the recipe alone, compared with the tutorial's own result, and accepted by Joe (0 of 10); `status: unproven` means it has not been.

Each step is marked `said` (narrated), `shown` (on screen; `fNNNNNN` is a frame in the local study folder, frame number divided by the video's frame rate is seconds) or `inferred` (our reading). The `source` and frame references are for checking and stay out of the plugin. Credits: `CREDITS.md`.

| # | Technique | Jobs | Check passed in round | Status |
|---|---|---|---|---|
| 01 | Bridge with two slowly converging trains, packed into one pre-comp | layout and repetition; workflow | 3 | unproven |
| 02 | Two-node 35 mm camera with a null controller and all layers 3D | camera and 3D; workflow | 3 | unproven |
| 03 | Real depth from flat cut-outs: push layers back in Z, scale them up to refill the frame | camera and 3D; depth and finish; layout and repetition | 5 | unproven |
| 04 | Gentle wind sway on a palm: CC Bend It with two keys and a ping-pong loop | energy and impact; depth and finish; layout and repetition | 5 | unproven |
| 05 | Extra 3D props between layers, then a sideways camera-rig move that loops | camera and 3D; layout and repetition; depth and finish | 3 | unproven |
| 06 | Handheld camera shake from a wiggle on the camera's point of interest | camera and 3D; energy and impact | 2 | unproven |
| 07 | Faked depth of field: masked blur on the backdrop plus a blur value per layer | depth and finish; camera and 3D | 3 | unproven |
| 08 | Sun rays from a duplicated layer with a brightest-mode radial blur, masked to the sun | glow and colour; depth and finish | 3 | unproven |
| 09 | Choppy jittering grain overlay in front of a 3D scene | texture; depth and finish; energy and impact | 4 | unproven |
| 10 | 3D title tag in the scene plus a Lumetri adjustment-layer grade | type; glow and colour; camera and 3D | 3 | unproven |

## Bridge with two slowly converging trains, packed into one pre-comp
id: 01-precomp-looping-moving-layers
status: unproven
source: psfFQX9HIFk 54–136 s
jobs: layout and repetition; workflow
what it does for a beat: Build a small self-contained animated prop (a structure carrying two moving vehicles) so it can later sit in a 3D scene as a single layer. Reach for it when a scene element needs its own subtle internal motion that stays independent of camera moves.
what it looks like: A wide, flat elevated bridge in warm pink-orange tones with nine stout pillars; two blue-and-silver train cars sit on its deck side by side with a small gap. Over the first ~2.7 s of the comp the cars drift a few dozen pixels towards each other (in this stretch the drift is only keyed; it plays later in the finished scene, see layout). The group ends as one layer on a black ground.

ingredients:
- New composition, 1920×1080, 29.97 fps, 10 s — built-in; Composition Settings dialog (shown f001764)
- Three imported flat artworks: one bridge, two train cars (transparent PNGs, no background) — built-in; dragged from the Project panel to the timeline (said)
- Position keyframes (all keys at once via the shortcut) — built-in
- Easy Ease keyframe assistant — built-in; key F9 (said)
- Pre-compose — built-in; right-click on the selected layers, Pre-compose (shown f003979)

steps:
1. Set up the composition: width 1920 px, height 1080 px, square pixels, frame rate 29.97 (narrator says "30"; the dialog shows 29.97 drop frame, screen wins), duration 10 s (0;00;10;00), black background. (said for 1920, 10 s and "30"; shown f001764 for 1080, 29.97, black)
   - Width/Height: 1920 × 1080 (shown f001764)
   - Frame Rate: 29.97 (shown f001764)
   - Duration: 0;00;10;00 (shown f001764)
   - Background Color: black (shown f001764)
2. Drop the three artworks on the timeline. Stack order top to bottom: bridge, train A, train B. The bridge sits on top, so its rails and deck edge overlap the lower part of both train cars. (said for the drop; shown f002423 for the order)
3. Scale both train layers down to the same size. (said; value shown f002622)
   - Scale (both trains, uniform): 44.6 % (shown f002656, first train layer selected, Scale 44.6/44.6; f002622 shows the same value with a digit still changing, so f002656 is the landed frame; f002995 shows both trains selected with the same 44.6; the bridge is still 100 % at f002423)
4. Place the trains on the bridge deck: one left, the other right. (said)
   - Train A position at f002622: x 562, y 314 (shown f002622, while the scale digit is still changing; timeline text says 568, screen wins). In that frame the two cars overlap on the left of the bridge.
   - Train A nudged by hand about 19 px left, landing at x 543, y 314 (shown f002656; the move itself is not narrated). Both cars are then apart on the deck (f002800).
   - Train B position: not read on screen at this stage (see unknowns); at the keyframing step it is x 1394 (f002995).
5. Select all three layers and, holding Shift as the narrator says, drag them down together so the bridge sits lower in the frame. Shift locks the move to one axis, which is why only y changes (Shift said; axis lock inferred; amounts shown in f002995 and f003773)
   - Net move: +73 px in y, x unchanged (314 + 73 = 387; x stays 543 for A). Trains then read y = 387 (shown f002995); the bridge reads y = 613 (shown f003773, up from 540, inferred start since the layer began at the comp centre 960,540, seen f002423)
6. Select both train layers and create a Position keyframe on each at time 0 with Alt+Shift+P. (said)
   - Train A at 0: 543.0, 387.0 (shown f002995)
   - Train B at 0: 1394.0, 387.0 (shown f002995)
7. Move the time indicator to about 2 s 22 f (frame 82, 2.74 s) and nudge each train a little along x, the two towards each other. The narrator says "one left, the other right" without which; the screen shows them converging. (said for the move; shown f003356 for the time and Train B's value)
   - Train B at 2;22: 1359.8, 387.0 (shown f003356), i.e. 34 px left
   - Train A at 2;22: about 574 (inferred: the panel read 572.0 at 2;09 in f003627; Easy Ease at 33 % is about 93 % through its move by frame 69 of 82, so the end is near 543 + 31), i.e. about +31 px. Order on screen: Train B was moved first; at f003356 Train A's row still shows only its time-0 key and 543.0 at 2;22, so A was moved after B (shown f003356).
   - The second key diamonds on both layers sit at the same time (shown f003627, key at the same x on both rows)
8. Select all keyframes and press F9 to apply Easy Ease. (said; hourglass-shaped key icons shown f003627)
9. Scale the bridge layer up slightly. (said; value shown f003773)
   - Bridge Scale: 109.5 % uniform (shown f003773)
   - Bridge Position: 960, 613 (shown f003773)
10. Select all three layers, right-click → Pre-compose, name it with a short descriptive name for the bridge-and-trains group, keep "Move all attributes into the new composition" and "Adjust composition duration to the time span of the selected layers" ticked, leave "Open New Composition" unticked, OK. (menu shown f003979; dialog options shown f004029; name visible only as the breadcrumb in f004216; the keys inside stay, the three layers become one layer)
11. The comp now holds one layer (the pre-comp) on black. (shown f004216)

layout: All figures measured on the 1920×1080 viewer picture cut from f004216 (crop at full size 874,266,1920,1080 is 1:1 with comp pixels, so crop px = comp px). The frame is at comp time 2;19, with both train keys already near their end; it is a still.
- Bridge, measured: spans x 57–1865 = 1808 px = 94 % of the picture width, y 287 (top of the train roofs; the bridge deck rail starts at y ≈ 430) to 833 (pillar feet) = 546 px = 50.6 % of the picture height. Centred horizontally within about 1 px offset, vertically centred about 560 px (52 %) because of the +73 px drop. The whole group is therefore sized by the picture width, not the height (about 1.67 × the 1080 px short side wide); in a tall frame scale it to about 94 % of the short side's width.
- Deck, as shares of the bridge's own height (546 px, roof line y 287 to pillar feet y 833): top rail at y ≈ 430 = 26 % down from the top, deck slab bottom ≈ 565 = 51 % down, so the pillars fill the lower 49 % (picture-height equivalents 40 % and 52 %, valid in 16:9 only), nine pillars below, shaft centres measured at row y=700 on the result crop at x = 153.5, 368, 580, 793.5, 1008, 1224, 1436, 1621, 1778: the first seven are evenly spaced (about 213 px = 11.8 % of the bridge width) and the last two sit closer (gaps 185 and 157 px = 10.2 % and 8.7 % of the bridge width); each pillar shaft about 52–53 px wide (2.9 % of the bridge width) and capped with a flared head and a wider base.
- Train A, measured: x 211–935 = 724 px = 37.7 % of the width = 40 % of the bridge width. Train B x 998–1721 = 723 px = 37.7 %. Gap between them about 63 px (3.5 % of the bridge width). Roofs top at y ≈ 295–300, about 1.5–2 % of the bridge height below the bridge's top (27 % of the 16:9 picture height); the lower third of each car (wheels, undercarriage) is hidden behind the bridge's rails and deck, which is the result of the bridge being the top layer.
- Both cars are the same size (same 44.6 % scale) and the same y.
- Ground: pure black, no shadows, no glow, no grain, no other layers. Lighting is painted into the artwork (warm orange light on the right of pillars, pink-purple shade on the left).
- Artwork size (inferred): every Properties panel shows anchor point 836 / 470.5, the centre of a 1672 × 941 canvas, so the artworks look like 1672 × 941 canvases: cars at 44.6 % are about 746 px wide canvases, the bridge at 109.5 % about 1831 px.
- Motion keyed here: each car moves about 31–34 px along x over 82 frames (1.7 % of the width), with ease at both ends; average 0.4 px per frame, the fastest frame about 0.6 px at Easy Ease's 33 % influence (inferred). Convergent, not parallel.
- Played window (finished scene, not this build): f025445–f025625 (849.0–855.0 s of the video; the narrator says at 14:05 the whole scene is on the loop and goes back and forth). The comp time display reads 0;00;00;21 at f025445 and 0;00;03;16 at f025625, so the preview runs and the trains sit inside it. This is the full composition with a 3D camera, a colour grade, a title, other layers and the loop-back expression added later (another technique), so the trains' drift there is not isolated and can't be compared on its own. Within 54–136 s no frame plays the keys.

timing and easing: Keys at 0 and at frame 82 (2;22) on both trains, Position only. F9 Easy Ease on all keys (influence 33.3 %, speed 0, default). The loop-back expression is NOT part of this step (it is added later in the video, in another technique, not here).
variations: The narrator says to keep the movement subtle and to move the trains a little; the amount (about 33 px) is the author's pick of "subtle". The narrator says to adjust the scale and place things "somewhere here" (1:18–1:23); that these are free to vary is inferred.
pitfalls: The narrator says only that the reason for pre-composing is coming up (1:11); that it lets the group be handled as one layer in 3D later is my reading (inferred). Nothing else warned.
longest on: Timed from the frame numbers: the keyframing block (1:36–2:01, about 25 s, f002919–f003627) is the longest only because it includes about 6 s on the F9 ease; the keying and dragging alone is about 19 s, a little less than the scale-and-place work (1:14–1:36, about 22 s), so by hands-on time scale-and-place is slightly longer. The narrator stresses keeping the move "subtle" (1:45). Pre-composing takes about 15 s.
build notes: In a script: create a 1920×1080, 29.97 fps, 10 s comp with a black background; add three footage layers (transparent PNGs) in the order bridge / train A / train B; set Scale to [44.6,44.6] on trains and [109.5,109.5] on the bridge; offset all three Position y by +73; set Train A x to 543 (y 314) before the shared +73 y offset; set Position keys at 0 and 82/29.97 s, then set keyframe interpolation to Easy Ease (KeyframeEase(0,33.333) in and out); finally `comp.layers.precompose([indices], name, true)` (move all attributes). The artwork is not given, so use any wide bridge and two train cars cut-outs of similar proportions: bridge about 94 % of the comp width, each train about 40 % of the bridge width.
result (played, finished scene with extras named in layout): start=849.0 end=855.0 animated crop=876,268,1916,1072 frame=f025445 (crop read from the 960-wide frame, approximate; a mouse arrow sits in the viewer's lower area at f025625 and its camera handles show; a promotional text overlay is outside the picture)
result: start=138.9 end=140.7 still crop=874,266,1920,1080 frame=f004216 (the pre-comp as built; comp time 0;00;02;19 holds)
before: f002423
unknowns: The artwork itself and its native size; train B's x before the group was dragged down (never read); train A's second-key x (about 574, inferred); the exact key time was read only for the train B key (2;22); the name typed in the pre-comp dialog beyond its first letter (the finished breadcrumb shows a name for the bridge-and-trains group); whether the keys are ever played alone (they are not; only inside the finished scene at 849–855 s). The result's viewer holds from f004163 to f004216 (diff against the clean frame ≤ 9 grey levels, from encoding), 138.9–140.7 s; in this stretch the pre-comp plays no motion on screen.

## Two-node 35 mm camera with a null controller and all layers 3D
id: 02-camera-with-null-controller
status: unproven
source: psfFQX9HIFk 136–200 s
jobs: camera and 3D; workflow
what it does for a beat: Start of any layered 3D scene: a real camera plus a single invisible control layer, so later camera moves are keyed on one layer instead of on the camera, and every flat layer can be pushed back in depth.
what it looks like: Nothing visibly changes in the viewer. A flat scene (a back-turned man and a parked motorbike in front of a train bridge at a pink dusk, over a sky/water backdrop) looks identical before and after; the change is in the layer stack: five layers, the three artwork layers with 3D cubes, the bottom two teal and named as the camera pair.
ingredients:
- Camera layer, Two-Node, 35mm preset — built-in; right-click in the timeline > New > Camera (said; menu not on screen, so the exact path is inferred)
- Null Object — built-in; right-click > New > Null Object (said "new, no object"; layer shown as "Null 10" at f005322)
- Layer label colours — built-in
- 3D Layer switch and the Switches/Modes column toggle — built-in
steps:
1. Build a small scene first: three layers in a 1920×1080 comp (backdrop at the bottom, a bridge-and-trains precomp above it, a cut-out person on top). (said: comp 1920 by 1080 at 56.8 s, frame rate 30 and duration 10 seconds at 59.2 s; the three layers shown f004892)
2. Right-click in the empty timeline, New > Camera. (said)
3. In Camera Settings choose Type: Two-Node Camera. (said; shown f004892)
   - Preset: 35mm (said; shown f004892)
   - Focal Length 35 mm, Film Size 36 mm, Angle of View 54.43°, Zoom 658.52 mm in a comp measured as 677.33 mm wide (shown f004892; these follow from the preset)
   - Enable Depth of Field: off (said "disable it if on"; checkbox unticked at f004892)
   - Units millimeters, Measure Film Size Horizontally (shown f004892, left at their defaults, not mentioned)
   - Name left as "Camera 1" (shown f004892)
   - Click OK (said)
4. Drag the camera layer to the bottom of the stack. (said "keep camera on the bottom"; result shown f005322, camera is layer 5)
5. Right-click > New > Null Object. It lands as layer 4 directly above the camera. (said; shown f005322, layer "Null 10", opacity 0 % in the Properties panel, position 960, 540)
6. Rename the null to a controller name, e.g. "cam control 1". (said "rename it"; name shown f005644)
7. Select the null and the camera together and give them one label colour (teal) so they read as the move controllers. (said; teal shown f005644)
8. Switch the timeline columns from Modes to Switches (Toggle Switches / Modes at the panel's bottom). (said; shown f005871 — the Parent column now sits next to switches)
9. Turn on the 3D Layer switch for the three artwork layers and the null. The camera layer has no 3D switch of its own. (said "enable 3D for everything" at 3:09.2; at f005871 cube icons show on rows 1–3 only, rows 4 (null) and 5 (camera) carry a different small three-arrow axis icon in a dotted box, not a cube, so the null's 3D state is not shown and is inferred from the speech. The click or select-all-and-toggle is not shown in a kept frame: inferred)
10. Viewer set to "Active Camera", 1 View, Classic 3D renderer. (shown f005871; inferred as defaults, no step shown)
layout: Result frame f005871 (comp picture 1920×1080 in the crop below, 16:9; short side is the 1080 height). All figures measured on that crop.
- Scene is unchanged by this tip: 3D layers still sit at z 0 and the camera sees them at their original size.
- Backdrop layer spans about 92 % of the picture width (x 73–1847 of 1920) and about 82 % of its height (y 97–983 of 1080), black outside it; the person layer runs past the top and bottom of the picture (cropped by the frame).
- Person: about 19 % of the picture width (x 575–935) and fills the full picture height; motorbike beside him about 21 % wide (x 925–1340), from about 40 % (mirror tops, y about 430) to 100 % of the height. Both are layer content of the example, not made by this tip.
- Bridge precomp: deck and railings run about x 60–1865 (about 94 % of width), deck line at about 47 % of height; the two trains sit on it, together spanning x 215–1715 (78 % of width).
- No shadows, glow, grain or blur are in the result. A small dotted square over the motorbike (x 960–1060, y 540–640 in the crop) is the null's own outline: the null is a layer, 100 px square (its 3D state is inferred from the speech, not shown: its icon at f005871 is the axis symbol, not a cube), at position 960, 540 (shown f005322, handles at that spot f005644). It is the only trace of the null in the picture and sits inside the result crop; it is a layer outline, not artwork.
- Camera perspective: 54.43° horizontal angle of view; camera zoom 35/36 × comp width, about 1867 px in a 1920-wide comp (inferred from the dialog's 658.52 mm on a 677.33 mm comp; 1920 px at 72 dpi). In a 1080-wide tall frame keep the 35 mm preset's ratio to comp width (zoom ≈ 0.97 × the width), not the horizontal angle by default; no depth yet means no visible perspective.
- Layers carry no parent: every Parent column shows "None" at f005871. The topic of this technique says the camera is driven by the null, but the camera is not parented to the null within this 64-second stretch of the video (checked columns at f005322, f005644, f005871, f006126). Parenting (camera or both > null) is therefore not shown; see unknowns.
timing and easing: none given (no keyframes in this stretch; comp time display holds at 0;00;02;19).
variations: none given
pitfalls: Depth of Field should be off in the dialog if it is on (said). Layers need their 3D switch on or the camera will not move them (said, "enable 3D for everything"; the camera itself has no cube).
longest on: Camera Settings dialog (about f004821 → f005025 = 6.8 s) and the null/camera arrangement and colouring (f005082 → f005644 = 18.7 s, the longest part), then the 3D toggle (f005670 → f005885 = 7.2 s).
build notes: comp.layers.addCamera("Camera 1",[960,540]) then set cameraOption type via camera "Camera Options": Zoom 1866.67 px (35 mm preset; focal length 35, film size 36, enable DoF off). comp.layers.addNull() then move below/above: camera at the bottom index, null directly above it; set name; set label (teal/aqua; label index not shown, pick the palette's aqua by name) on both; set threeDLayer = true on the three artwork layers and the null (the camera has no 3D switch; the null's switch is inferred). Switch/Modes column toggle is a UI-only convenience. Null opacity shows 0 % by default.
result: start=195.9 end=200.0 still crop=874,266,1920,1080 frame=f005871 (note: the crop still contains the null's dotted outline at x 960–1060, y 540–640 over the motorbike's tail light, so it is not artwork alone)
before: f004892 (camera dialog over the flat three-layer scene; viewer picture identical)
unknowns: Whether and how the camera is linked to the null (parent step not shown within 136–200 s). Whether the 3D toggle was applied by select-all or one at a time. The exact label index used for teal. Pixel sizes of the example layers beyond what is measured above. Position/scale of the camera and null (defaults assumed; the null's Position 960, 540 shown f005322).

## Real depth from flat cut-outs: push layers back in Z, scale them up to refill the frame
id: 03-layered-depth-by-z-distance-and-scale
status: unproven
variant of: 03-z-depth-push-and-rescale (il_OcNyqDOE #3)
differs: Shared with the parent: every layer's 3D Layer switch on, Position Z pushed up on the far layers, then Scale raised so each refills the frame, with the main subject left at Z 0 (parent steps 1-3 and 5). Here the backdrop goes to Z 3102 at Scale 372 % and the bridge precomp to Z 571 (later 943.x) at 152.6 % then 167.4 %, and a road plane at Z 87 and 131 %; in the parent the sky goes to Z 7940 at 312 %, the city to Z 4730 at 275 %, the pine to Z 1200 at 114 % and the bare trees to Z 1770 (parent steps 2, 3 and 6). Here nothing is pulled toward the viewer, so no layer takes a negative Z; in the parent the branches sit at Z -1810, the grass at -830 and the stone wall at -600 (parent steps 4). Here the figure is scaled down to 47.9 % and dragged to Position Y 803; in the parent the figures and ledge keep their flat X/Y at Z 0 (parent step 5). Here the stack is only five layers (figure, road, bridge, backdrop, controller null) plus a camera, the camera is a two-node camera parented to the controller null, and the author checks the stack in Custom View 1; the parent has 13 layers, no camera layer (the viewer reads Active Camera (Default), parent ingredients) and no side view. Here the author says to overshoot the scale on purpose because movement is added later (the direction of that movement is not given in this span); the parent says only to scale the pushed layer back up until it fills the frame (parent pitfalls). Here the recipe ends with the controller's Position Z dragged by hand, scrubbed not keyed, to show the layers separating; the parent ends on a static layout and says nothing moves (parent layout and timing and easing).
source: psfFQX9HIFk 200–370 s
jobs: camera and 3D; depth and finish; layout and repetition
what it does for a beat: Turn a flat stack of cut-out layers (backdrop, mid-ground structure, foreground figure, ground) into a scene with true parallax once a camera moves, by separating the layers along Z instead of faking it with scale alone.
what it looks like: A figure with a parked motorbike stands on a road in front of a concrete barrier; behind him a train bridge with two blue-and-silver train cars, and far behind that a pink-orange sunset sky and city skyline. At Z = 0 for the camera it looks like a normal flat composite; the depth only shows when the camera or its controller is moved along Z (the backdrop and bridge then slide at very different rates from the figure).
ingredients:
- 3D layers (every layer's 3D switch on) — built-in
- Two-node camera parented to the controller null from the previous technique (see 02-camera-with-null-controller) — built-in
- Custom View 1 in the viewer's 3D-view popup (a side view that does not change the comp) — built-in
- Position Z and Scale on each layer — built-in
steps:
0. Start state: five layers in a 1920×1080 comp, top to bottom: cut-out figure with bike, bridge-and-trains precomp, backdrop, controller null, camera; all Z = 0 and every Parent "None". (shown f006126) The author turned the 3D switch on for every layer, the null included, before this stretch (said at about 3:09, i.e. before this recipe's span); a builder must do that first.
1. Shrink the figure and lower him. the figure layer (a cut-out person with a parked motorbike): Scale 47.9 %, uniform (said "scale him down", value shown f006451). He is also dragged down in Y: Position went 960, 540 → 960, 650 (shown f006451), then 692 (shown f010161) and finally 960, 803, 0 (shown f010270). Z stays 0 (shown f006451). Anchor Point 414, 656, 0 (shown f006451). The figure never moves in Z; he is the reference plane.
2. Switch the viewer's view from Active Camera to Custom View 1 to see the stack from the side. (said; popup text shown f007183, f008679). The author says this changes nothing in the comp. (said)
3. Push the backdrop far back. Select the backdrop, press P and move it in Z (said "blue arrow or P"). Result Position 960, 540, 3102 (shown f007576, readout in the timeline). The Anchor Point of this layer is 887, 443 (shown f007183) with X/Y position left at 960, 540; this keeps it centred. (Z value shown; method said)
4. Return to Active Camera. The backdrop is now small (said "too small"; shown f007183 on the custom view side and the viewer at f007576, where only the bridge and figure remain over black). Scale it up uniformly: Scale 372 %, 372 %, 372 % (shown f007836). Overshoot on purpose so it still fills the frame once movement is added later (said "go overboard" because movement is added later; the direction of that movement is not said or shown here; the narrator says to check it still fills).
5. Same two moves for the bridge precomp: press P and push in Z, then scale up. Z 571 and Scale 152.6 % (shown f008394 Properties panel and timeline: Position 960, 540, 571; Scale 152.6 uniform). Anchor 960, 540, 0 (shown f008394). Compare the viewer: the bridge deck now reaches past the left and right edges of the picture (f008394).
6. Check it in Custom View 1 (said): three layers, bridge close to the figure, backdrop far away. (shown f008679: the backdrop plane is far to one side of the bridge and the figure, seen from the side.)
7. Parent the camera to the controller null. In the Parent column, Camera 1 reads "5. cam cont…" (the controller null is layer 5 once the road is added; shown f010777 and f010628; first seen as "4. cam cont…" at f008967, before the road was added). (said, the author connects the camera to the controller; method not shown: inferred to be the parent pick-whip or dropdown; the layer number changes from 4 to 5 once the road is added). The author scrubs the controller's Position Z to test (said "if I change z we're gonna notice"; null Position readout 960, 540, 0 at f008967, shown).
8. Add the ground. Drop the road image directly below the figure in the stack (said), turn it 3D (said), press P in the custom view and push it back in Z "a bit", not too far because the figure stands on it (said). Result Position 960, 540, 87 (shown f009999); Anchor 836, 470.5, 0 (shown f009999). Then scale: Scale 131 % uniform (shown f010034). Road artwork is 1672×941 px (shown project panel f010963), so 131 % covers 2190 px, wider than the comp.
9. Re-balance the figure after the ground is in: Position Y 540 → 650 → 692 → 741 → 803 (the last one shown f010270; 741 shown as a timeline readout row 692 → 741 in the sentence starting about f010197; 692 shown f010161). The figure's feet sit near the bottom edge of the picture in the result.
10. Push the bridge further back for more depth (said: the author pushes "these two" layers a little further away; which second layer is meant is not said or shown, the backdrop is only my guess, inferred). Only the bridge's change is shown: Z goes from 571 to 943.x (shown f010628 / f010777, last digit clipped), and its Scale goes up to 167.4, 167.4, 167.4 % (shown f010777, layer panel, comp time 0;00;01;02). Before this push the bridge Scale read 152.3 %, not the 152.6 % of step 5: the author nudged it between f008394 and f008967 (152.3 shown f008967, f009999, f010034, f010270). The backdrop was not seen to change: its Scale stays 372.0 (shown f010034, f010628) and no new backdrop Z appears on any kept frame, so it is either unmoved at 3102 or moved by a value never shown (see unknowns). Said afterwards: "scale up the road slightly"; the final road value is not on a kept frame.
11. Return to Active Camera and drag the controller's Z to see the parallax (said "see what happens if we move the camera, the depth is looking nice"). Position Z reads 211 at f011089 in both readouts (shown f011089, scrub value, comp time holds at 0;00;01;02, so it is not a key).
layout: Result frame f010963 (measured; gizmo drawn over it) and the clean twin f011139 (same picture, nothing selected, no mouse arrow), crop 874,266,1920,1080 = the viewer picture only, 16:9, short side = 1080. Both frames give the same picture (checked by eye and by difference between f011139 and f011157/f011166/f011196, mean difference under 0.02 of 255). All shares measured on that crop.
- Layer stack at the result, top to bottom (shown f010628, f010777): figure, road, bridge, backdrop, controller null, camera. The camera is parented to the controller null.
- Figure with bike: stands at x 41–59 % of the picture width (bike included; the body alone 41–50 %), spans from about 47 % of the picture height to the bottom edge, so its height is about 53 % of the 1080 short side, with the feet cut by the frame bottom (measured).
- Bridge: two train cars, left car x 5.5–47 % and right car x 54–95 % of the width; each car about 20 % of the height tall (y 24–44 %); the bridge deck top edge at y about 46 % with the arches opening from about 50 % down to about 72 %, where the barrier starts; a metal rail from the bridge layer runs across the arch openings (y about 59–72 %, a railing with three horizontal bars and posts about every 8 % of the width), so the sky and skyline are seen through it; the bridge runs past both side edges (measured). The bridge layer is the one ahead of the backdrop and behind the road.
- Ground: a concrete barrier across the full width from y 72 % to 85 % of the height, then dark road from 85 % to the bottom (measured). The road is in front of the bridge and behind the figure; no shadow of the figure on the road is visible and no shadow from the barrier (measured/seen).
- Backdrop: pink-and-orange sunset sky filling the top (clouds at the upper left, a plane and its trail at the upper right) with a city skyline and sun glow at y 53–72 % showing through the bridge arches (skyline tower tops about 54 %, the brightest glow about 55–62 %; measured on f011139). It fills the whole picture, edge to edge, with no black border.
- Camera/perspective: default two-node 35 mm camera, Zoom about 1867 px in a 1920 px-wide comp (from the previous technique, inferred). With layers at Z 0, 87, 571 (to 943), 3102 the scale each needs to look unscaled is (1867 + Z) ÷ 1867, i.e. about 105 % (road at 87), 131 % (bridge at 571), 151 % (bridge at 943), 266 % (backdrop). The author's values are above those: road 131 % (125 % of need), bridge 152.6 % at 571 (117 % of need; later nudged to 152.3 %) and 167.4 % at 943 (111 %), backdrop 372 % (140 % of need). So the final scales are overboard by roughly 10–40 %, the margin the narrator asks for before moving the camera (inferred). To keep it in a tall 9:16 comp, keep the same ratio of Z to the camera Zoom (Z ÷ Zoom) and use the same scale-to-need factors rather than the pixel values.
- Relationship to depth: the Z values are what makes the parallax; the scales only undo the shrinking. The figure is at Z 0 while the backdrop is at about 1.7 × the camera's distance behind him (3102 ÷ 1867). In a 1920×1080 comp those are the values to keep; in a smaller comp scale Z with the comp width (Z ÷ comp width: road 0.045, bridge 0.30–0.49, backdrop 1.62).
- No blur, grain, shadow, glow or colour grade is part of the picture; the result is the plain parallax set-up. A small gizmo (the controller null's axis arrows and box, at x 950–1160, y 340–645 of the crop) overlays the picture in f010963 and in the scrub frames: that is the selected null, not part of the look. The clean still f011139 has nothing selected and no gizmo (only a very faint thin dotted box near x 50–55 %, y 50–59 % of the crop, a leftover selection outline, not part of the look).
- Motion (scrub window f010999–f011089, 367.0–370.0 s of the video, same crop 874,266,1920,1080, gizmo drawn over it, mouse arrow absent): the author drags the controller's Position Z by hand and the viewer shows the camera coming forward. Z readouts, two on screen at once and they differ because they redraw at different moments (values passed through, both lag the viewer): the timeline's Position row reads 563.0 at f010999, 476.0 at f011029, 1158.0 at f011059, 211.0 at f011089; the Properties panel's Position row reads 546, 421, 115x (last digit clipped by the panel edge) and 211 at the same four frames (cropped at 8x, checked); Position X and Y stay 960, 540. Across the window the figure grows most: his shoulder width goes from about 14 % of the picture width at f010999 to about 25 % at f011059 (about 1.8 times; the widest part of the torso with the arms, measured again on half-size crops of both frames: about 13–14 % and about 24–25 %; a narrower reading of the same shoulders gives 14 % to 22–23 %, about 1.6 times, so take the ratio as 1.6–1.8), his head top stays near 41–46 % of the picture height while his body fills the lower half and is cropped at the waist; the train cars grow and the left car slides off the left edge; the backdrop skyline changes least. The nearer the layer, the faster it grows: that is the parallax (measured on third-size crops, about ±3 %). Scrubbed, not keyed: the time display stays at 0;00;01;02 (frame 32) across f010999–f011089 (shown f011089), so it is not a played loop. Positive Z on the null brought the picture closer (inferred from the pictures against the readouts' lag). After the test the controller is back at its start and comp time is 0;00;00;00 (shown f011139).
timing and easing: none given (the stretch has no keyframes). The time display reads 0;00;02;19 for the backdrop and early bridge work (shown f006451, f007576), 0;00;01;02 from f008967 on, through the road, re-balance, bridge push and controller test (shown f009999, f010777, f011089), and 0;00;00;00 once the test is over (shown f011139).
variations: Scene needs experimenting: the author says depth positions are found by trial ("you'll experiment with that a lot", said), and that the road must not go too far because the figure stands on it (said).
pitfalls: Pushed layers look tiny from the camera, so each must be scaled back up until it fills the view again (said). Overshoot the scale on purpose because movement is added later (said). Do not change the stack order when pushing, the figure stays in front (inferred from the final stack).
longest on: The backdrop push and its scale-up (f006987→f007869, about 29 s) and the road (f009016→f009862, about 28 s); then re-balancing positions (f009862→f010499, about 21 s). The figure's initial scale about 11 s, bridge about 18 s, camera link about 10 s.
build notes: For each layer set threeDLayer = true, then Position (set [x, y, z]) and Scale ([s, s, s]). Camera parent: camera.parent = controllerNull. The custom view is a viewer setting (3D View popup > Custom View 1) and cannot be scripted; skip it. Stack order, top to bottom: figure, road, bridge, backdrop, null, camera. Values (comp 1920×1080): figure scale 47.9 %, position 960, 803, 0; road position 960, 540, 87 scale ~131 %+; bridge position 960, 540, ~943 (last digit unread) scale 167.4 %; backdrop position 960, 540, 3102, scale 372 % (anchor 887, 443). Check each layer fills the frame at Active Camera.
result: start=371.7 end=373.6 still crop=874,266,1920,1080 frame=f011139 (clean: nothing selected, no gizmo, no mouse arrow; holds f011139–f011196, checked by difference; f010963 at 365.7 s is the same picture with the gizmo on it)
result (played): start=367.0 end=370.0 animated crop=874,266,1920,1080 frame=f011029 (gizmo over the picture; a scrubbed Z move, not keyed; timeline readouts 563, 476, 1158, 211 and Properties-panel readouts 546, 421, 115x (clipped), 211 at f010999, f011029, f011059, f011089)
before: f006126 (flat three-layer scene before the depth work, all layers at Z 0); also f006461 (figure scaled down)
unknowns: Road's final scale after the "slightly bigger" step; the last digit of the bridge's Z (943.x); whether the backdrop's Z moved from 3102 in step 10 (no value shown); the range of Z the controller test covers beyond the four readouts, and the pictures between them; the way the camera was parented (not on a kept frame); whether the backdrop's anchor 887, 443 was deliberate (shown, never mentioned).

## Gentle wind sway on a palm: CC Bend It with two keys and a ping-pong loop
id: 04-wind-sway-bend-ping-pong-loop
status: unproven
variant of: 05-looping-wind-sway-rotation (il_OcNyqDOE #05)
differs: Shared: a two-key ping-pong loop, where the parent keys one property at 0:00 and a second key about a second later and adds `loopOut("pingpong")` to it (parent steps 3 to 5; the same expression as here), so the sway runs for any length from two keys. Differences: here the keyed property is the Bend of CC Bend It, with Start held low on the trunk and End dragged up to the crown, so the trunk stays planted and only the crown leans; in the parent it is Z Rotation of a whole branch layer turning round its anchor, and the parent's anchor point is not shown (its unknowns). Here the keys are -2.0 at frame 0 and 0.5 at about frame 49 (inferred), eased with Easy Ease (hourglass icons shown); in the parent the keys are 123.0 degrees and 134.0 degrees at 0:00 and frame 23, and its step 6 measures them as linear, so its turnarounds are hard. Here the lean is about 1 degree (about 14 comp px at the crown); the parent swings 11 degrees. Here the half-cycle is about 49 frames at 29.97 fps (about 98 frames out and back); the parent's period is 46 frames at 23.976 fps (its timing line). Here the palm is a flat layer in a scene with 3D picture layers; the parent's step 1 describes a 3D layer rotating on Z Rotation. Here the author also says the loop can be pasted onto the Position of two trains; the parent's variations line names only trees as another use.
source: psfFQX9HIFk 370–445 s
jobs: energy and impact; depth and finish; layout and repetition
what it does for a beat: Reach for it when a tall still cut-out (tree, flag pole, antenna) in a layered scene should look pushed by a light breeze, and the sway has to run for any length without piling up keys.
what it looks like: A tall palm on its own: the trunk stays planted and the crown leans a touch one way, eases back, and repeats smoothly. The movement is small, about a degree of lean, not a whip.

ingredients:
- CC Bend It — stock; Effect > Distort > CC Bend It (inferred; the effect name is shown on screen in f011623 and f011919, the menu is not)
- Easy Ease on the keys — built-in (said: the keys get eased; the easy-ease key icons are shown f012831; the menu or shortcut is not shown, F9 is inferred, though the narrator does use F9 for easing later in the video)
- loopOut expression, ping-pong mode — built-in (said, shown f013086)

steps:
1. Put the palm cut-out in the comp, in the stack directly below the road layer and above the pre-composed group of moving layers (the bridge with trains), so it stands between them (said: the palm goes in between the bridge and the road; stack order shown f011623: road 2, palm 3, pre-composed group 4). The palm is a flat layer here (its 3D switch is off while the other picture layers are 3D, in a comp seen through an active camera; shown f011623). Palm is at Position 960,540, Scale 100 %, anchor 343,540 (shown f011795), i.e. a layer about 686 × 1080 in a 1920 × 1080 comp (inferred from the anchor).
   - Solo the palm (click its Solo dot) so it is seen alone against black; the other layers' eyes stay on, they only grey out because of the solo (shown f011795; the narrator does not mention it, so the click is inferred as a step; before the solo all eyes are on, f011447).
2. Add CC Bend It to the palm (said "cc bend it"; the name on screen matches, f011623).
   - Starting values: Bend 0.0, Start 343.0,810.0, End 343.0,270.0 (shown f011623; the same in f011718 and f011765)
3. Leave Start at the trunk, 343,810 (said "leave that one"; shown f011919). Drag End up the trunk, to the crown and the top of the layer (said "slightly higher").
   - End: 374.0,13.0 (shown f011919, f012113)
   - Start was kept at 343.0,810.0 (shown f011919), about three quarters of the way down the layer.
4. Test the Bend slider by hand to find a small amount; the narrator warns against going far (said). The tested numbers are not read.
5. Key Bend at the start of the comp (frame 0) at -2.0 (said "negative two", shown f012300: the stopwatch is on and Bend reads -2.0, one key at frame 0).
   - Bend: -2.0 at 0;00 (shown f012300)
6. Move the playhead to about 1.6 s, frame 49 (inferred) and set a second key a little above zero (the narrator gives no length, only "this time" while pointing at the ruler; the 1.6 s (frame 49) is read from the key marker).
   - Second key about 1.6 s on, at about frame 49 (inferred, not said; read from the key marker's position in f013190, 787 px on a ruler where 10 frames are 57 px from the layer start at 507 px; ±2 frames)
   - Bend: 0.5 (shown f012661: the playhead is far past the last key and Bend holds at 0.5 with two key marks in the timeline)
   - The narrator says "bump it up" for the second value; the 0.5 is the number on screen, so the narrator's sentence is no extra information.
7. Select both keys and ease them (said: the keys get eased; the two Bend keys are drawn as Easy Ease hourglass icons, shown f012831, f013190, against round icons before, f012300). Menu or F9 not shown: F9 inferred (the narrator names F9 for easing at 1:55.3 and 8:54.4, but not for this step).
8. Alt-click the Bend stopwatch to open the expression field, and replace the default text with the loop expression. Pick it from the expression menu (said: type "loop", pick the entry, choose the quotation-mark item, then choose ping pong). On screen before: `effect("CC Bend It")(1)` (shown f012831).
   ```
   loopOut('pingpong')
   ```
   shown f013086 (typed; again readable in f013190 and f013302)
9. Click away, and play: the crown now swings out and back forever from just two keys (said; seen in f013190 where the viewer plays while the comp ruler playhead stays put).
10. Copy the expression and paste it onto Position of both trains in the bridge pre-composition, so they also move back and forth (said, 7:25.1). Whether those layers already carry keys is not said and not read (unknown); the paste itself is not in the frames I read.

layout: Measured on the result frame f013151 (picture 1920 × 1080 comp, palm alone on black):
- Palm height about 93 % of the picture height (top at about 3 %, trunk foot at about 97 %), horizontally centred: trunk foot at about 49 % of the width, crown centre at about 51 %. In a 9:16 frame this is a tall element: keep it at about 93 % of the frame height, not a share of width. (measured)
- Crown about 140 of 640 px across in my 640-wide crop, i.e. about 22 % of the width, about 39 % of the height; trunk about 4 % of the height wide at mid-height and about 7 % at the foot. (measured, rough)
- Sway: the crown's left and right edges move about 14 comp px (about 1.3 % of the picture height, about 0.7 % of the width), measured between the -2.0 and 0.5 states (f012300 against f012661, crown edges 815→822 px and 1025→1033 px in 1920-wide frames of a picture that is 960 px across). That is a lean change of about 1°. The trunk's lower half and the foot do not move. (measured; angle inferred)
- The lean is toward screen right at Bend 0.5 and toward left at -2.0 (crown moves right as Bend rises; measured on the same pair).
- Nothing else on the result frame: no shadow, glow, grain or background shading in this shot; the palm sits on pure black because the palm is soloed. In the finished scene (f011447, an earlier frame, before the effect is added) the palm stands between a bridge with trains behind it and a road in front, a sunset sky behind; this recipe does not make those.
- Which objects: one layer (the palm) carries the bend. The loop is then copied onto the Position of both trains, so they also shuttle (said); no values given.

timing and easing: Two keys on Bend: -2.0 at frame 0 and 0.5 at about frame 49 (a half-cycle about 1.6 s at 29.97 fps); Easy Ease on both (said "ease"; hourglass icons shown f012831; F9 inferred). Ping-pong then gives a full out-and-back of about 98 frames (3.3 s). The work area runs from frame 0 to about 6;17 (about 197 frames; blue end marker, inferred from the ruler in f012300, f012661, f013190); no other timing given. Speed measured in comp frames, not video time: peak speed of an Easy Ease at influence 33 % is about 1.5 × the average of (2.5 Bend units / 49 frames).

variations: The author says the same loop can be pasted into other properties, here the Position of two trains, so that they travel back and forth with no further keys. Amount depends on how far the Bend is keyed.

pitfalls: Do not push Bend far: the narrator wants slight movement, not a big fold. Both anchor points of CC Bend It matter: one stays low, the other is dragged higher.

longest on: setting the bend: the End point and first bend tests (6:20–6:41, about 21 s) plus keying and testing the amount (6:41–7:03, about 22 s), about 43 s together, the author's emphasis. Typing the loop expression and picking ping-pong takes about 17 s (to about 7:20); the copying to other layers only starts in the last sentence, from about 7:20 to the end at 7:25.

build notes: Layer.property("Effects").addProperty("CC Bend It") (display name "CC Bend It"; I am not sure of the match name). Set Start [343,810] and End [374,13] in layer pixels, i.e. scale them to the layer you use (Start about 75 % down the layer, End about 1 % from its top, 5 % of its width to the right of centre line). Bend: setValueAtTime(0,-2) and setValueAtTime(49/fps,0.5); setTemporalEaseAtKey with KeyframeEase(0,33.33) on both keys (inferred). Bend.expression = "loopOut('pingpong')". For a taller or smaller object, scale Start and End with the layer and keep the same bend values; the bend is an angle-like amount, not pixels, so it does not scale with size, but the crown shift in pixels does (about 1.3 % of the object's height).

result: start=438.2 end=438.9 animated crop=874,266,1920,1080 frame=f013151
(crop is the viewer picture in the 3840 × 2160 frame; clean from 438.2 to 438.9: f013151 and a cut at 438.5 checked, no handles or arrow; 437.8 still has selection handles. A second clean stretch is 441.5–443.0 s. The viewer's picture is the palm alone on black. Evidence that it plays: the comp ruler playhead and Bend (-2.0) are frozen in f013190 and f013216, but the viewer's own time readout changes across f013125, f013151, f013190, f013216, f013233 (4;27, 0;15, 1;25, 4;09, 4;29) and the crown's edge shifts between them. The played window rests on that readout and the moving crown; redraws were not counted, so speed per comp frame is not measured.)
before: f011795 (palm alone, bend not yet added: straight trunk, Bend 0.0 with the effect added shows the same in f012113)
unknowns: the bend values the narrator tests by hand; exact frame of the second key (read as about 49); the ease's influence and the shutter-free speed; the menu path for CC Bend It and for Easy Ease; the palm's file; whether the trains' Position already has keys, and what the pasted expression does to them; the speed per comp frame of the played preview; the palm's later 3D scene placement (belongs to the next steps of the video, not given here).

## Extra 3D props between layers, then a sideways camera-rig move that loops
id: 05-add-depth-props-and-camera-parallax-move
status: unproven
source: psfFQX9HIFk 445–567 s
jobs: camera and 3D; layout and repetition; depth and finish
what it does for a beat: Turn a flat stack of cut-out layers (sky, bridge with trains, road, a person) into a shallow 3D diorama by adding more cut-outs at different depths and sliding a camera rig sideways, so near things shift more than far things. The motion is set up to run back and forth without a seam.
what it looks like: A sunset scene: pink sky, a bridge with two trains, a waist-height wall and road in front, a standing figure with a motorcycle. A palm stands to the left, between the road and bridge; a car sits big and cut off at the lower right. When the rig slides sideways the car, figure and palm shift against the trains and sky by different amounts, and the slide goes back and forth without a seam (played, f016953–f017073).

ingredients:
- 3D layer switch on each prop — built-in; Layer 3D switch in the timeline (shown f014595: props carry the 3D box, Position has three values)
- Null/solid used as the camera rig (named "cam control 1" on screen; called "rig" below) with the camera parented to it — built-in; already in the comp before this stretch (shown f013350: Camera 1 parent column reads the rig layer)
- Position keyframes on the rig — built-in
- loopOut expression — built-in; alt-click the stopwatch (said); expression text shown f013350. It goes on the bridge trains' Position and on the rig's Position (shown f016626), not on the figure or the car (their rows show only Scale, f016863)
- CC Bend It on the palm, with Bend keyed — stock; already applied before this stretch (shown f013350)
- Scale on layers inside the pre-comp — built-in

steps:
1. Start state: comp with 3D layers top to bottom: person, road, palm (with CC Bend It), a pre-comp holding bridge + two trains, background, the rig layer, camera parented to the rig (shown f013350). The Bend on the palm already loops back and forth by an expression on its property, `loopOut('pingpong')` (shown f013350).
   ```
   loopOut('pingpong')
   ```
   Mark: shown f013350 (text), said (the narrator picks the "pingpong" option).
2. Copy that expression and add it to the Position of both train layers inside the bridge pre-comp so the trains also slide to and fro (said; pre-comp shown f013510). Each train has two Position keys, at frame 0 and at 2 s 22 f (frame 82). Values: first train 561.4,387.0 then 574.1,387.0; second train 1373.8,387.0 then 1359.8,387.0 (shown f013510, f015694). Red values mean an expression is on. The expression line open on the second train at f013510 reads `transform.position`: that is the default text a fresh alt-click puts in the box before the paste lands (the rig shows the same state at f016592, then `loopOut('pingpong')` at f016613), so it is not a separate step (inferred).
3. Back in the main comp, select the palm layer. With 3D still off, drag it lower in the picture: Position goes from 280, 540 (shown f013753) to a Y near 669 (said "we can actually put it lower"; 669 is the timeline reader's figure, not cropped). Then turn its 3D switch on, press P and push it away on Z so it sits beyond the road but short of the bridge (said), then scale it up (said). Mid-push it reads 267, 657, 458 (shown f014054). After the car is placed the author looks through a custom 3D view and pulls the palm a little closer (said, 8:10–8:21). Final values cropped at f016440: Position 126.?, 680.?, 525.? and Scale 130.?% on each axis; the digits after the first three of X and Y, after "525." and after "130." are cut off on screen, so the final Z is about 525 and Scale about 130 % (an earlier reading "525.8" was an unproven guess at a cut-off digit).
   - Palm Position: x≈126, y≈680, z≈525 (shown f016440, trailing digits cut off)
   - Palm Scale: about 130 % (shown f016440, trailing digit cut off)
4. Place a new cut-out (a car) over everything: 3D on, P, move it toward the camera on Z, and sit it low at the right, partly out of frame (said). Final values at the end of the stretch: Position about 145?, 735?, Z −100; Scale 117.8 % (shown f016863, X and Y digits cut off). Before the last scale-up it read Position 960, 540, 0 at 100 % (shown f014595). Moving it on Z first and scaling later is said; the in-between Z values are not shown.
5. The palm pull-back is part of step 3 (said at 8:10–8:21); the Z given there is its final value.
6. In the main comp, select the rig layer, press P and set a Position keyframe at time 0 (said). It reads 960, 540, 0 (shown f015318).
7. Open the bridge pre-comp, press U on the trains to reveal their keys, and read where their last key is: 2 s 22 f (frame 82 at 29.97 fps) (shown f015694, f013510 for the keys; said "the last keyframes are over here").
8. Back in the main comp, park the time at that same frame (82) and set a second rig Position key (said, shown f016095 timeline mark at the key near 2 s 22 f). Its value reads 960.0, 540.0, 0.0 (shown f016176). Moving the time to frame 82 and adding the key is said; the key's value being the same as the start is measured at f016176.
9. Go back to time 0 and move the first key's X sideways to about 1000 (said "1000 on the x"; the timeline's Position row reads 1004.1, 540.0, 0.0 at f016095, cropped at full size; the Properties panel at that frame cuts the value off after "1004"). Y and Z stay at 540 and 0. The shift is 44 px of the 1920 px comp width; the camera's zoom is not given.
10. Select both rig keys and press F9 to apply Easy Ease (said "f9 ... smooth it out"; F9 is the Easy Ease shortcut, inferred menu equivalent Animation > Keyframe Assistant > Easy Ease).
11. Copy the pingpong expression from the palm's Bend property and paste it into the rig's own Position: alt-click the rig Position stopwatch (the box opens with the default text `transform.position`, f016592), then paste over it (said: borrow the expression from the bend, alt-click the stopwatch for position, paste). The rig row then reads `loopOut('pingpong')`, text landed (shown f016626), and its Position value turns red. This makes the slide run forward over frames 0–82 and back again with no extra keys. It comes after the Easy Ease step. The figure and the car get no expression: their rows show only Scale (shown f016863).
    ```
    loopOut('pingpong')
    ```
    Text: shown f016626.
12. Scale the figure up slightly to 52.7 % and the car up to 117.8 %, and lower the car a little (said "bump up the scale ... place it a bit lower"; values shown f016863: figure Scale 52.7, car Scale 117.8). This comes after the rig loop is pasted; the author then plays the preview (said "okay let's see now", f016953–f017073) and says everything now runs on the loop.
    - Figure Scale: 52.7,52.7,52.7 % (shown f016863)
    - Car Scale: 117.8,117.8,117.8 % (shown f016863)

layout: The comp is 1920 × 1080 and the viewer shows it at 100 % in the recording, so the picture is 1920 × 1080 px in the full-size frame at x 874–2794, y 266–1346 (measured on f016863 and the played frames). Sizes are against the picture and against the object itself.
- Each train: length about 41 % of the picture width, height about 0.23 of its own length (about 17 % of the picture height); gap between the two trains about 7.6 % of the width at rest (left train's right end at x 870, right train's left end at 1016 of the picture's 1920 px, measured f016953), closing to about 5.5 % (about 106 px) at the far end of the pass (measured f017011). The gap closes because the trains carry their own Position keys (first 561.4 → 574.1, second 1373.8 → 1359.8, step 2) on top of the rig's slide: the left train moves about +35 px and the right about −5 px between those frames. Bridge deck top at about 37 % of the picture height.
- Figure: head at about 42–45 % of the picture height from the top, runs out of the bottom edge, visible height about 55–58 % of the picture height; stands left of centre at about 43 % of the width. Scale 52.7 %. The motorcycle is right of the figure at x 51–59 % of the width, from about 62 % of the height down to the bottom.
- Palm: crown about 20 % of the picture width across (about half a train's length), top at about 13–17 % of the picture height (it moves with the Bend), trunk base at the wall; overlaps the left train's left end. Scale about 130 % at Z about 525: pushing it back shrank it as the scale grew it, so it reads about as big as an unpushed palm.
- Car: roof line at the right edge at about 65 % of the picture height (y about 700 of 1080, measured f016953 and f017011); visible from about 70 % of the width to the right edge (about 31 % of the width), bottom cut by the picture edge. Nearest object (Z −100, Scale 117.8 %), soft in the source image (later blur is another technique). Taillights at x about 1496 of the picture's 1920 px at rest.
- Depth order front to back: car (Z −100), figure and road at Z 0, palm at Z about 525 (between road and bridge by its Z), bridge with trains, sky. Car, figure, palm, road and the bridge group are separate layers and each shifts by its own amount. No shadows between layers; the figure and bridge carry their own painted shading. The sky is a flat painted layer; no grain or vignette here.
- Direction: as the rig X falls from 1004 (frame 0) toward 960 (frame 82) the whole scene slides to the right in the picture, and the two trains also drift towards each other by their own keys (car taillights from 1496 to 1558 px, measured on the played frames), and back to the left on the return. The figure and the car show a little more of one side at the far end of the pass (compare f016953 and f017011); which edge is nearer the camera is not measured.
- Parallax, measured on the played pass (f017009 against f016953, picture 1920 px wide, best-matching shift of each region): car about 61 px (3.2 % of the width), motorcycle and wall about 25–28 px (1.3–1.5 %), figure about 19–25 px (about 1.0–1.3 %), bridge deck about 19 px (1.0 %), sky about 13 px (0.7 %). The palm crown read 49 px and its trunk 26 px, but the Bend moves the palm, so its own shift is not isolated (1.4–2.6 %, unreliable). The nearer the layer, the bigger the shift. The car's 61 px is larger than the rig's 44 px sweep, and the camera zoom is not given; aim at the ratios (car about 2.4 × the road's shift, sky about half the road's) rather than the pixels (measured).
- Played window: the outbound pass runs f016965–f017009 (44 video frames, the viewer redrawing on each). Car taillight x per video frame: 1496.3 held until f016961, then 1497.3 (f016965), 1503.7 (f016973), 1513.4 (f016981), 1523.9 (f016989), 1538.9 (f016997), 1553.0 (f017005), 1557.8 (f017009, peak). Speed rises, peaks mid-pass at about 2 px per video frame and eases to the end (peak about 1.5 × the average of 1.4 px per frame, as an Easy Ease would give) (measured). After the peak the viewer jumps back to 1544 (f017013), holds 1539 for f017017–f017033 (the preview stalled), eases back to 1496 by f017073 and starts out again at f017077. The comp's time display reads 0;00 (f016953), 0;29 (f016989), 3;29 (f017011), 4;06 (f017019): the preview's speed against the comp clock is uneven, so take speed from the key spacing (82 frames, about 2.74 s per pass at 29.97 fps), not from the recording.

timing and easing: Rig Position keys at frame 0 (X 1004.1) and frame 82 (2 s 22 f at 29.97 fps; X 960), Y 540 and Z 0 on both. Easy Ease with F9 on both keys (said). `loopOut('pingpong')` on the rig Position (shown f016626) makes it forward over 82 frames and back over 82, with no more keys. The bridge trains carry the same two key times and the same loop (shown f013510, f015694). The palm's Bend has keys at frame 0 and about frame 49 with the same loop (shown f013350, f016486, rough). The move plays in the preview at f016953–f017073 (see layout); the played car track fits an Easy Ease.

variations: The author says the sideways distance is a taste matter and settled on about 1000 on X after trying values (said); and that other rig moves are possible. Not stated in this stretch beyond that.

pitfalls: none given in this stretch (the author warns nothing). One thing visible: the second key on the rig must land on the same frame as the pre-comp's last key, otherwise the layers will not turn at the same moment (said "exact time").

longest on: timed from sentence times: the rig work (first key, matching the trains' last key frame, trying X, F9, pasting the loop) runs 8:21.7–9:09.4, about 48 s of narration, about 35 s of it on the rig itself; the palm took 7:36–7:59.8 (about 24 s), the car with the palm pull-back 7:59.8–8:21.7 (about 22 s). The rig keys and loop are the longest part.

build notes: Layers: Position and Scale per layer; for 3D set `threeDLayer = true` and set Position with three values. Rig: a null or solid with Position keyed at 0 and at frame 82; set `setTemporalEaseAtKey` both keys with an easy ease (influence 33.3, speed 0) — inferred from F9. Expression (on the rig Position and each train's Position; the Bend too): `property("Position").expression = "loopOut('pingpong')"`; none on the figure or car. Camera parenting: `camera.parent = rig`. Trains live in a nested comp whose layers carry their own Position keys. Keep the rig shift at about 2.3 % of the comp width; for a 1080-wide frame use about 25 px, for a 2160-wide frame about 50 px. The Z values are in comp pixels for a 1920 × 1080 comp with the default camera; palm Z of 525 is about 27 % of the comp width. Perspective of the camera (zoom) is not given here.

result: start=565.9 end=567.5 animated crop=874,266,1920,1080 frame=f017011
before: f013753 (palm still a flat layer at 280, 540, no car yet); the played pass starts at f016953 (rig at rest)
unknowns: Camera zoom and camera layer values; Z of the figure and road; the palm's exact X, Y and Z digits and Scale's last digit (cut off on screen); the car's exact X and Y digits; the trains' key values beyond those read; whether 1004.1 is the final first-key value (last seen f016095); why the car's played shift (61 px) exceeds the 44 px rig sweep; the preview's speed against the comp clock. Clean frames: f016953 and f017011 are kept frames in the window; f017009 (peak) was cut from source.mp4 and its crop has no arrow, handles or labels. f016863 is not clean (selection handles on the car).

## Handheld camera shake from a wiggle on the camera's point of interest
id: 06-handheld-camera-wiggle
status: unproven
source: psfFQX9HIFk 567–588 s
jobs: camera and 3D; energy and impact
what it does for a beat: Reach for it when a layered 3D scene already has a camera move and still feels too clean, and you want a faint hand-held sway with no keyframes to manage.
what it looks like: A layered illustrated street scene (palm tree, figure, motorbike, car, elevated railway, sunset sky) keeps its looping parallax drift, now with a slow, small sway of the whole frame. The movement is so slight that it reads as realism, not as a shake.
ingredients:
- Camera layer (two-node, in a 3D comp, parented to a null that carries the main move) — built-in; Layer > New > Camera (inferred; the camera already exists from earlier techniques)
- Point of Interest property of the camera, with an expression — built-in; opened by twirling the camera layer to Transform (said; shown f017348)
- wiggle() expression — built-in
steps:
1. Select the camera layer and twirl it open to Transform; the Point of Interest value reads 0,0,0 with Position 0,0,-1866.7 (said "open it up, go over to transform"; shown f017348 for the values).
2. Alt-click (Option-click on Mac) the stopwatch of Point of Interest to open the expression field (said "click the stopwatch"; the narration breaks off at "I'm gonna all" and resumes at "click the stopwatch", so the Alt modifier is effectively said, cut by the sentence break; the field is shown open without a key being set at f017348, where the field holds the default text `transform.pointOfInterest`).
3. Replace the default text with the wiggle call and click away to commit (said; shown f017552).
   - Expression, as read on screen at f017552:
   ```
   wiggle(0.5,8)
   ```
   - Frequency: 0.5 per second (said; shown f017552)
   - Amplitude: 8 (said; shown f017552). The unit is the Point of Interest's own units (pixels in comp space), inferred.
4. Play the preview to judge the sway (shown f017649, preview running; stop button shown f017697; the author does not say how long they watched).
   - The Point of Interest value is read-out red as 1.5, -1.8, -5.0 at comp time 0 once the expression runs (shown f017552). It is a different value on each frame, because it wiggles around 0,0,0.
layout: The comp is 1920×1080 and the viewer shows it at 100 %, so the picture in the full-size frame is 1920×1080 px at x=874, y=266 (measured). The camera's Zoom is 1866.7 px (shown f017348), which gives a horizontal angle of view of about 54° for the 1920 px width (computed, inferred). The shake is a rotation of the aim: 8 px of point-of-interest offset at that zoom is about 0.25° (computed from the shown values, inferred). At the depth of the camera's focus plane that is a shift of roughly 8 px, about 0.4 % of the width or 0.7 % of the height, at the peak of a swing (inferred, not measured on the picture: it cannot be separated from the scene's own loop motion). The offset is applied on all three axes of the point of interest (x, y and z), because wiggle() on a three-value property wiggles every component (inferred; the shown readout 1.5, -1.8, -5.0 has all three nonzero). At 0.5 Hz one swing takes about 2 s, so the sway is slow and floaty, not a jitter. The shake is a pure rotation of the camera (its Position stays fixed, only the Point of Interest moves), so every depth shifts by the same screen amount, about 8 px at the peak (1866.7 × tan 0.25°, computed): there is no extra parallax from the shake, and near layers do not move more than the sky (computed). Any parallax in the result comes from the scene's own loop move. Layers visible on the result frame: a palm layer with an effect applied (an fx switch on its row, shown f017348; the effect is not named in this stretch), a man, a motorbike, a car, a road, a two-train bridge and a sunset background. All of these come from the earlier techniques of the video (a parented null controlling the camera, layers spread in z and looping; see recipes 02, 03, 04 and 05). This recipe adds only the shake. The finished picture has no extra grade, blur or grain yet; the author turns to blur masks straight afterwards.
timing and easing: Loops with the scene for the whole comp length (about 10 s on the time ruler, shown f017348); the expression is on from frame 0 with no keys, no ease. Frequency 0.5 Hz, amplitude 8. Comp time runs 0;00;07;21 (f017649) → 0;00;08;05 (f017661) → 0;00;09;11 (f017697) while the preview plays (shown), 50 comp frames over 48 video frames, so the preview plays at about real speed. After the loop restarts (f017715, 0;00;01;11) the display stays frozen at 0;00;01;11 from about 591 s to 597 s (cut at 591.5, 593, 595, 596.9 s) while the picture keeps changing, so the display proves play only for 589–591 s; the later part is a viewer that plays without the display updating. No redraw count was made.
variations: The author calls the result a subtle camera shake and says it makes the picture more realistic (said); he does not tie this to the numbers. Raising frequency or amplitude would make it harder; this is inferred, not stated.
pitfalls: none given. Right after the shake the author says he skips depth of field to keep control of how blurry each asset is (said); not a warning about the shake.
longest on: Timed from the timeline and frame numbers: typing and explaining the expression, 577.5 s to f017612 (587.7 s), about 10.2 s (longest); opening the camera and its transform values, 567.6–577.5 s, 9.9 s; the preview, about 588.7–598 s, about 9.3 s, spoken over with the move to blurs. The three are within a second of each other, so the typing step is only marginally the longest.
build notes: Script: `cam.property("Transform").property("Point of Interest").expression = "wiggle(0.5,8)";` on the existing camera layer. The expression only works with a camera layer that has a Point of Interest (a two-node camera). If the camera is parented to a null that carries the move, leave the parenting as is. Check the shake with a RAM preview, not a still: the time readout can freeze while the viewer plays.
result: start=589.0 end=590.8 animated crop=874,266,1920,1080 frame=f017661 (played window, with the mouse arrow inside the crop at about x=1150,y=930 of the crop in every frame of it, including f017661 and f017697; comp display moving 0;00;07;21→0;00;09;11). Clean still beside it: source.mp4 at 591.2 s with the same crop, no arrow, only a faint thin outline box near the figure's shoulder (scratch/06/clean591.png); display frozen from here, but the picture is still playing. The arrow reappears at the lower right by 596.9 s, so do not use the window to 597 s.
before: f017348
unknowns: The camera's own start state before the null (no key values for the null's loop move are given in this stretch); the amplitude of the shake measured on the picture (not separable from the loop move); whether the author gave the camera any extra setting beyond the one expression; the preview's exact length. The mouse arrow sits inside the crop at f017649, f017661, f017697 (about x=1150,y=930 of the crop), f017910 and f017919; it is absent at 591.2, 594 s. The shake's size and direction on the picture are not measured; the only target is the computed 8 px peak shift.

## Faked depth of field: masked blur on the backdrop plus a blur value per layer
id: 07-masked-depth-blur-per-layer
status: unproven
source: psfFQX9HIFk 588–665 s (finished state holds to about 671.7 s, before the author duplicates the bridge layer)
jobs: depth and finish; camera and 3D
what it does for a beat: Reach for it when a layered 3D scene looks too crisp and flat and you want depth of field without the camera's own depth-of-field switch. Every layer gets its own softness by distance, so you decide what stays sharp.
what it looks like: A sunset city scene stacked in layers. The sky and the trains above stay crisp; the far backdrop goes soft from about the bridge's mid-height downward, with a gradual edge. The nearest car in the corner is a heavy smear, the road is lightly soft, and the palm is clearly out of focus. The bridge and the standing figure stay sharp.

ingredients:
- Adjustment layer — built-in; layer is added in the timeline (menu path not on screen, inferred: Layer > New > Adjustment Layer)
- Fast Box Blur — stock; effect named on screen in Effect Controls (f018522)
- Rectangle mask with Mask Feather — built-in; rectangle tool and F key (said), Mask Feather row visible f019021

steps:
1. Decide not to switch on the camera's depth-of-field; blur each layer by hand for full control. (said)
2. Make a new adjustment layer and rename it for what it will do (a blur mask). (said; name field being typed f018277). It sits directly above the backdrop layer and below the bridge layer, so it only softens the backdrop (shown f018522, timeline order: car, figure, road, palm, bridge, adjustment, backdrop, camera null, camera). (shown f018522)
3. Add Fast Box Blur to the adjustment layer. (said; effect shown f018522)
   - Blur Radius: 4.0 (said; shown f018522)
   - Iterations: 3 (shown f018522, default left)
   - Blur Dimensions: Horizontal and Vertical (shown f018522)
   - Repeat Edge Pixels: on (shown f018522)
   Everything under the layer, sky included, goes soft at this point (said).
4. With the adjustment layer selected, draw a rectangle mask with the rectangle tool. Its top edge sits about half way down the picture, at the underside of the bridge deck, where the piers begin. Its left, right and bottom edges are outside the picture. The author said they zoomed the viewer out a bit before drawing it (said at 10:22; the viewer reads 100 % in f018522 and f019021, so no zoom change is visible). (said; tool shown f018880; mask extent shown f019021)
   - Mask mode: Add, not inverted (shown f018880)
5. Press F to open Mask Feather and raise it. (said; shown f019021)
   - Mask Feather: 48, 48 px (shown f019021)
   Result: the blur fades in behind the bridge; the sky stays sharp. (said)
6. Select the nearest object (a car in the lower right corner) and add Fast Box Blur. (said)
   - Blur Radius: 5 (said "five"; shown f019426 reading 5.0)
7. Select the road layer, add the same effect, and lower it. The author pasted the effect first (radius 5.0 shown f019531), then typed the final value. (shown f019531; value said)
   - Blur Radius: 1.7 (said)
8. Select the bridge-and-trains layer and add the same effect with a very small value so it stays sharp. (said)
   - Blur Radius: 0.5 (said; shown f019995)
9. Select the palm layer and add the same effect. (said; shown f019930, where the pasted 5.0 is still on screen)
   - Blur Radius: 2 (said "up to two"; the 2 is never on screen in the panel; the picture at f020041 shows the palm clearly out of focus; the palm layer's Scale reads about 130 % in the Properties panel (f019930), the bridge layer's about 168 % (f020041), so on-screen blur is a bit wider than the typed values)
10. The standing figure gets no blur (no effect icon on its layer, shown f019995); the motorbike has no layer of its own, so it goes with the figure (inferred). (shown f019995)
Order done on screen: adjustment layer and its blur, then the mask, then car, road, bridge, palm, one to ten seconds each.

layout: Comp 1920×1080 (picture 1920 wide in the result crop). Measured on f020041 (comp time 0;00;00;00) and f019021 (comp time 0;00;01;11, so the picture sits a few px differently there because of the camera wiggle).
- Mask top edge about 50 % of the picture height down (measured f019021: 402 of 133–673 small-frame px, at the underside of the bridge deck). Mask runs wider than the picture on both sides and past the bottom. Feather 48 px = 4.4 % of the picture height, so the soft transition is roughly from 48 % to 52 % down the picture, at its widest.
- Backdrop blur 4 at comp 1080 high: the far skyline and distant railing under the bridge read as clearly out of focus, tall buildings turned to pastel blocks; the sky above is untouched. (measured by eye)
- Car: 5 px blur (the car is cropped by the right edge); its tail lights become a soft red smear, plate unreadable. Road: 1.7 only a slight softness at its far edge. Bridge 0.5 and trains: sharp. Palm: blur 2 typed (inferred, never on screen); in f020041 fronds and trunk are smeared, about as soft as the lower backdrop (by eye, not measured as a ramp width).
- Overlays in the result crop (f020041, f020100): the bridge layer's transform gizmo at about 47 % across and 50 % down, and a mouse arrow near 61 % across, 57 % down (f020041). Neither frame is clean; the picture drifts a few px between frames.
- Not part of this technique: from about 672 s the author duplicates the bridge layer (a 10th layer with its own Fast Box Blur) to brighten the sunset; f020244 shows that, so it is not the result here.
- Pre-existing on the palm layer: CC Bend It (Bend -2.0, stopwatch on so it may be animated, Start 343,810, End 374,13; shown f019930). It was in the file before this technique (fx icon on the palm in f018522) and gives the palm's curved trunk and fronds. Its source is the example file or an earlier part of the video; a build must apply it too or the palm will differ.
- Sharp: sky, trains, bridge, figure, bike (the bike has no layer of its own in the panel, so it follows the figure layer, which has no effect: inferred). Soft: lower backdrop, car, slightly the road, and the palm clearly.
- Shown setting vs result: values above are in pixels for a 1920×1080 comp with layers scaled in 3D (palm about 1.30, bridge about 1.68); scale amounts to your layer sizes.
- Camera wiggle (inferred from technique 06) is still running in the frames, so the picture shifts a few pixels between captures; that is not part of this technique.
- Traits that need no step: the sunset gradients and the figure's rim light come from the artwork.

timing and easing: none given. Nothing is keyed; all effects static.

variations: Author says to pick any blur by how far each layer sits; a higher value for nearer objects, but a detail like the bridge can be kept sharp on purpose. (said)

pitfalls: none given.

longest on: Making and setting up the blur on the adjustment layer: about 9:59–10:22 (~23 s) and drawing and feathering its mask 10:22–10:35 (~13 s), so the whole mask setup is the longest block at about 36 s of 77. The per-layer values took about 10 s each.

build notes: Script: add an adjustment layer (addSolid with adjustmentLayer = true) below the bridge layer; add "Fast Box Blur" (match name ADBE Box Blur2, inferred) with Blur Radius 4, Iterations 3, Blur Dimensions "Horizontal and Vertical", Repeat Edge Pixels on. Add a rectangle mask via layer.Masks.addProperty("Mask"), set its path to a rectangle whose top edge is at 50 % height and extends past the sides and bottom; set maskFeather [48,48]. Per-layer Fast Box Blur radii: car 5, road 1.7, bridge 0.5, palm 2. The palm also keeps its CC Bend It (see layout). The 3D layers in this scene are blurred by the effect alone, and an adjustment layer in a 3D comp acts on layers below it in the stack order, as on screen.

result: start=668.7 end=671.7 still crop=874,266,1920,1080 frame=f020041 (also f020100; both have the gizmo and a mouse arrow in the crop; 9 layers in the panel, checked at f020131)
before: f017932
unknowns: Exact mask vertices; the adjustment layer's menu path; the palm's panel reading of 2 (never on screen); layer scales/positions used to tie blur to distance; the example's own layer sizes; whether the result is the same build as the finished project (it appears to be the build itself).

## Sun rays from a duplicated layer with a brightest-mode radial blur, masked to the sun
id: 08-sun-rays-radial-blur-duplicate
status: unproven
source: psfFQX9HIFk 665–717 s
jobs: glow and colour; depth and finish
what it does for a beat: Reach for it when a flat sunset picture has a visible sun or bright gap and you want light streaking out of it, without a separate light-ray plug-in.
what it looks like: A pink-and-orange dusk scene (two trains on a bridge, a figure and a motorbike in front). Soft streaks fan out from the low sun behind the bridge; after masking they stay in a patch around the sun, and the bridge arches glow brighter there.

ingredients:
- Duplicate Layer — built-in; inferred (the narrator says "duplicate", Ctrl+D; no menu on screen)
- CC Radial Fast Blur — stock; shown f020540 (Effect Controls name; Zoom menu lists Standard / Brightest / Darkest)
- Fast Box Blur — stock; shown f020296 (already on the layer, copied by the duplicate; later removed)
- Ellipse Tool + Mask Feather — built-in; shown f021428

steps:
1. Select the layer that holds the bridge and trains (a cut-out with transparent sky; it already carries a Fast Box Blur, Blur Radius 0.5, Iterations 3) and duplicate it. The upper original keeps its own Fast Box Blur for good (its fx switch stays on in f021549). (said "duplicate it by Ctrl D"; shown f020296)
2. Rename the lower copy with a "+ Radial" suffix, the upper stays the plain layer. (said; shown f020296 rename box, f020400 new name). Which copy gets the effect: the lower one (said, shown f020540 effect controls on the "+ Radial" layer, which sits under the original).
3. Add CC Radial Fast Blur to the lower copy. (said; shown f020540)
   - Amount: starts 50.0 (shown f020540)
   - Zoom: Brightest (said; menu open on it f020540, set value shown f021129)
4. Raise Amount until clear rays show. (said)
   - Amount: 82.3 (shown f021129)
5. Move the effect Center onto the sun, the bright gap between bridge pillars right of the figure. (said)
   - Center: first drag read 1224.4, 595.3 (shown, timeline text); settled 1219.1, 584.6 (shown f021129)
   - In a 1920×1080 comp that is 63.5 % across, 54 % down (inferred: comp size taken from the 960,540 default Center).
6. Delete the Fast Box Blur from the lower copy; only CC Radial Fast Blur is left. (said; shown f021129 effect panel with one effect)
7. Rays now cover the whole picture, so draw an ellipse mask on the lower copy around the sun with the Ellipse tool. (said "ellipse tool"; shown f021428)
   - Mask mode: Add, not inverted (shown f021428)
8. Open Mask Feather (F) and feather the mask so the patch fades out. (said "hit F, feather it out"; property shown f021428 at 0.0 pixels, not yet changed there)
   - Mask Feather: 199.0, 199.0 pixels (shown f021537 and f021507; f021455 read 104.0 mid-drag, not final). These are the layer's own pixels, set on a layer at Scale about 168 % (Properties panel reads 168.x on the Y and Z fields, X field partly cut off; shown f020296) and Position 960, 540, 943 (Z read at f020296). On screen the feather is 199 × the layer's on-screen factor: 199 comp px (18 % of the 1080 height) if the camera's depth shrink cancels the 168 %, up to about 334 comp px (31 %) if the 168 % applies alone. Which holds is not shown (see unknowns). Either way the patch fades out over a band about as wide as, or wider than, the ellipse's own height (420 × 300 comp px on screen, see layout).

layout:
- Picture in the viewer at f021549 (full-size frame): x 874–2794, y 266–1346, i.e. 1920×1080 (measured, cross-checked on the 960×540 comp centre at f021129: picture 437–1397 by 133–673 in the 1920-wide frame).
- Sun / effect centre: 63.5 % of picture width, 54 % of height (measured from Center 1219.1, 584.6).
- Mask ellipse (f021428, drawn): about 22 % of picture width by 28 % of picture height, centred about 61 % across, 54 % down (measured, small-frame handles x 917–1127, y 350–500). In the 960-wide picture of the small frame that is 210 × 150 px; in comp pixels on screen (1920 × 1080) it is 420 wide by 300 tall (measured), wider than tall (about 1.4:1). Units from here on: comp px on screen unless marked "layer px".
- 3D state: the bridge layers (original and copy) are 3D layers (cube switch on, f021537; Position Z 943, f020296) in a comp with an active camera. The duplicate carries the 3D switch, Z and Scale. A builder using flat 2D layers gets a different mask and blur scale: either make the layers 3D under a camera with Scale about 168 % at Z 943, or aim at the on-screen sizes above.
- Layer 7 below the copy (a solid named for a box-blur mask, with a matte/blend switch, f021537) belongs to the scene, is untouched here and is not part of this technique.
- Unmasked effect (f021285 vs f020540 before): streaks run out in all directions; upward they reach the cloud band about 25–30 % of picture height above the sun, sideways along the bridge deck; the pillar bases below get strong vertical-ish glow. Streaks are lighter than their source (Brightest mode keeps the brightest sample, so they only add light, never darken).
- Why the rays show although the original sits above the copy (layers 5 and 6, both full frame, both visible in f021285 and f021549): the bridge-and-trains layer is a cut-out with transparent sky and the sky is a separate layer further down the stack (inferred from the layer list and the sky showing through the arches). Brightest-mode blur spreads light into the copy's transparent areas, and the original covers only its own opaque pixels, so streaks show over sky and through the arch gaps. No blend mode or opacity change is shown on either layer; both layers' switch columns look the same in f021285. Keep the copy directly below the original, above the sky layer.
- Masked result (f021549): streaks above the train are gone or very faint; what stays is a warm orange-yellow brightening of the arches and pillars next to the sun, fading with distance. Which object carries it: only the lower duplicate; the upper original is untouched and covers it except where the mask lets the copy show — see unknowns for whether the original is still on top there. The same copy ordering (original above, effect copy below) is shown f021129.
- The comp has its own camera (an active camera driven by a control layer); at f021507 a preview was running (comp time 0;00;02;08) and the picture had shifted. That camera motion is not part of this technique; at the result frames comp time is back at 0;00;00;00.
- Rest of the picture unchanged: palm blurred slightly in the foreground, car out of focus at right, no grain added within this technique.
- Colour from a screen recording: ignore exact saturation of the pinks and oranges.

timing and easing: none given. The effect itself is a still: with the comp time display at 0;00;00;00 (read at f021285, f021537, f021549) the picture is the same. Between those, a preview played (f021507 reads 0;00;02;08), so the display did not hold the whole way; the result window below starts after it returned to 0.
variations: Zoom menu also offers Standard and Darkest (shown f020540); the narrator used Brightest only. Center can be moved to wherever the light source is.
pitfalls: The rays spread across the whole layer, which is why the mask is needed (said). Place the Center exactly at the sun or the streaks point from the wrong spot (said).
longest on: the longest single job is dragging the Center onto the sun, about 11.3 s (11:28.8–11:40.1), stressed as the key placement. Before it, duplicating, adding CC Radial Fast Blur and raising Amount took about 12.7 s together (11:16.1–11:28.8), but that is three actions. Mask drawing and feather about 11 s at the end. Timings from the timeline sentence times.
build notes: Duplicate layer (Layer.duplicate()), rename, `layer.property("Effects").addProperty("CC Radial Fast Blur")` (match name ADBE CC Radial Fast Blur — fairly sure); set Center, Amount, Zoom (menu index 2 = Brightest, 1-based: Standard 1, Brightest 2, Darkest 3 — inferred from the menu order). Remove Fast Box Blur from the copy. Add mask via `layer.property("Masks").addProperty("Mask")`, shape an ellipse by script with a Shape, set Mask Feather to 199,199 layer px for a 3D layer at Scale about 168 %, Z 943 under a camera; for flat 2D layers aim at 200–330 comp px on a 1920×1080 comp. Keep the copy below the original in the stack. Amount and Center are in comp pixels for a 1920×1080 comp (layer scaled to 168 % in the example), so they scale with comp size; Amount is a percentage-style value.
result: start=719.0 end=720.0 still crop=874,266,1920,1080 frame=f021549 (f021576 holds the same picture; both are 0;00;00;00). The crop is not fully clean: a thin pale rectangle outline (a layer or guide box, about x 965–1068, y 538–640 inside the crop, next to the pillar left of the sun) sits in it in every frame I checked. Second reference, the same picture before masking with strong rays: f021285, same crop (the layer's transform gizmo, arrows and handles sit inside the picture near the sun, at about x 905–1000, y 305–410 in the small frame, so use it for the strength of the rays, not as a clean crop).
before: f020296 (plain duplicate, no rays) and f021285 (rays unmasked, mask tool selected)
unknowns:
- The mask's exact vertices (only the drawn ellipse, read from handles).
- Blend mode and opacity of the two copies are not shown beyond equal-looking switch columns; the sky-cut-out reading in `layout` is inferred.
- The effect's other settings beyond Amount, Center, Zoom (none exist).
- Mask opacity and expansion (default assumed).
- The result window start is approximate (f021549 is the first kept frame after the preview); no mouse arrow is in the crop, but the thin outline is.
- Whether the camera's depth shrink cancels the 168 % (net factor near 1) or not, so the feather's on-screen width is only bracketed at 199–334 comp px. Scale X is partly cut off in f020296; only Y and Z read 168.x.
- The Center and Amount values are for the example's layer scaled 168 %; nothing shows how they would change for another art.

## Choppy jittering grain overlay in front of a 3D scene
id: 09-jittering-grain-texture-overlay
status: unproven
source: psfFQX9HIFk 717–795 s
jobs: texture; depth and finish; energy and impact
what it does for a beat: Finishing layer for a layered 3D scene: a grainy still texture laid over everything so the picture looks printed or filmic, and made to shiver in steps so it feels alive.
what it looks like: A fine halftone/grunge grain sits very faintly over a sunset street scene (pink sky, trains on a bridge, a man and a motorbike). With the layer jumping around a few times a second, the grain crawls choppily. The scene beneath keeps its own motion from the earlier techniques (palm sway, camera parallax, changing blur), which this technique does not add.

ingredients:
- A grunge/grain texture still image (the author took a free one from a texture website; 4240 x 2626 px, shown f021595 / project panel f022185) — free download, imported into the project
- Blend mode Overlay — built-in; Mode column of the timeline (shown f022185)
- 3D layer switch + Position expression — built-in
- Expression functions posterizeTime and wiggle — built-in
- A 3D camera already in the comp, with the scene's layers 3D (from earlier techniques); the texture must sit nearer the camera than every other layer

steps:
1. Import the texture and drop it into the comp at the very top of the layer stack, above all scene layers. (said; the stack with it at top shown f022025)
2. Set the layer's blend mode to Overlay. (shown f022185: Mode column reads Overlay; the narrator also says overlay. The timeline text reader's "Soft Light" is a misread of an intermediate dropdown, the screen settles on Overlay.)
   - Mode: Overlay (shown f022185)
3. Press T and set Opacity to 30 %. (said; shown f022185, Properties panel Opacity 30%)
   - Opacity: 30% (shown f022185)
   - For comparison, at 100 % Overlay the grain is heavy and the halftone dots are plain across the whole picture (shown f022025).
4. Switch the layer to 3D (3D Layer switch in the switches column). (said; the layer's properties gain Z, Orientation and X/Y/Z Rotation by f022243, shown f022602)
5. Move the layer toward the camera in Z until it is in front of everything, including the blurred car in the foreground. The author checked this in a Custom View with the layer beside the car, and found the car was not carrying the grain until the texture was moved in front of it. (said; the Custom View route is inferred as a custom 3D view from the narration, the view picker reading is not clearly readable)
   - Position: 960, 540, 0 before moving (shown f022602)
   - Position Z: about -1130 at the first frame once placed (shown f023351: 960.0, 540.0, -1129.6)
6. Return the viewer from the custom 3D view to the active camera view (said: "let's go back"; the view menu itself is not on screen, so the menu route is inferred), then scale the layer down, because an expression that moves it widely is about to be added (said). That the scaled layer still covers the frame is inferred from the grain being visible out to all four corners of the picture in f023653 (measured), not stated.
   - Scale: 27.1 % on X, Y and Z (shown f023593 crop of Properties panel; the X field is half hidden but Y and Z read 27.1)
   - Layer size at 27.1 % is about 1149 x 712 px (4240 x 2626 x 0.271; arithmetic). Its apparent size through the camera is not readable (its edges are never visible); that it is larger on screen than that because it is near the camera is inferred. Whether it covers the frame edge to edge at the far wiggle extent is not checkable (see unknowns).
7. Select Position, Alt-click its stopwatch, and type a two-line expression. (said; shown f023593)
   ```
   posterizeTime(8)
   wiggle(10,100)
   ```
   (shown f023593 — the first line was typed as posterizeTime(8), the second as wiggle(10,100); both lines readable in that frame)
   - posterizeTime(8): the expression is evaluated 8 times a second, so the layer holds a place for about 3.7 comp frames at 29.97 fps (inferred from the function's meaning). (shown f023593)
   - wiggle(10,100): 10 wiggles a second, amplitude 100 in position units (pixels), applied to all three axes of a 3D position (shown f023593; the axis behaviour is inferred from wiggle on a 3D property).
8. Play it. The texture jumps choppily in position while the picture beneath stays steady. The author calls it a nice detail and moves on. (said)
   - Measured wiggle on the shown frames: the timeline's current-time field reads 0;00;00;00 in f023593 with Position 965.6, 575.9, -1158.8 (the viewer's separate preview time field there reads 0;00;01;01 and the Position row does not update during the preview, so this value belongs to comp time 0;00;00;00); 934.1, 525.8, -1190.6 at timeline time 0;00;00;28 (f023801), i.e. around 960, 540, -1130 give or take about 60 px on X/Y and about 60 on Z. (shown)

layout: 
- Picture (viewer, comp shown at 100 %) sits in the full 3840 x 2160 frame at x 874, y 266, w 1920, h 1080 (measured from the frame's picture borders).
- Grain coverage: the halftone dots are visible in all four corners of the picture in f023653 (measured on 300 x 200 corner crops at full size, dot pitch about 8 px of the 3840 frame, i.e. about 4 px of the 1920-wide picture), so the layer covers the whole picture, 100 % of both its width and its height, with the wiggle running. The layer's own edges are never seen, so its apparent size beyond that is not measurable; it is bigger on screen than the picture (inferred).
- The texture is one layer covering the whole picture (it is over everything, so it affects every object including the foreground car, measured: grain is visible over the blurred car in f023351 at 225 % zoom).
- At 30 % Overlay the grain is subtle: visible only as a fine dot/halftone texture on the sky and walls when the frame is enlarged (f023351), nearly invisible at full view (f023801). Whole-picture contrast and colour are unchanged to the eye.
- Wiggle amplitude 100 against a 1920-wide comp is about 5 % of the width, but the layer is at Z about -1130 and 27.1 % scale, so the on-screen jump is smaller than the unit suggests (inferred).
- Nothing else is added by this technique: no shadow, no glow, no colour change. The scene beneath moves on its own in the played window (palm sways, trains and camera view shift between f023593, f023653 and f023742; blur on the car, sun rays, parallax) from other techniques in the video; these steps do not produce it.

timing and easing: No keyframes. The motion is purely the expression: it updates 8 times a second (about 3.7 frames per update at 29.97 fps), the layer bar spans the whole 10 s comp. Played evidence: the viewer's preview time field reads 0;00;01;01 (f023593), 0;00;02;03 (f023623), 0;00;03;03 (f023653), 0;00;03;29 (f023686) and restarts at 0;00;00;28 (f023801), so the clip plays forward through the window rather than being scrubbed. Playback speed against real time is not measured.

variations: none given. (The author then repeats a similar placing for a title: a 3D text layer placed in front of the bridge. That is a different step and not covered here.)

pitfalls: The author notes the texture must be in front of every layer in Z, otherwise some layers (the car) are not covered by the grain. (said)

longest on: Placing the layer in 3D space in front of the car (about 12:20–12:42, roughly 20 s, f022193–f022839), then scaling and typing the expression (about 12:42–13:05, roughly 20 s, f022839–f023522). Times from frame numbers at 29.97 fps.

build notes:
- Layer > New > ... not needed: import the file (File > Import) and add it to the comp as the top layer.
- layer.blendingMode = BlendingMode.OVERLAY; Transform > Opacity 30.
- layer.threeDLayer = true; Position = [960, 540, -1130] (value depends on the scene's camera; pick a Z that puts it ahead of every other layer); Scale = [27.1, 27.1, 27.1] for this camera (scale depends on the camera's zoom and the layer's depth — in another comp choose a scale that covers the frame).
- Position expression, set with property.expression = "posterizeTime(8)\nwiggle(10,100)".
- Z in the scene may need the 3D layer to be in front of the camera's focal plane so depth of field is not applied (not shown).

result: start=787.2 end=789.8 animated crop=874,266,1920,1080 frame=f023653
(Window 787.2–789.8 s holds the played evidence: viewer preview time reads 0;00;01;01 at f023593 (787.2 s), 0;00;02;03 at f023623 (788.2 s), 0;00;03;03 at f023653 (789.2 s). Overlays inside the window: a mouse arrow in the picture at about x 2080, y 675 of the full 3840 x 2160 frame at f023593 (arrow tip about 2080, 672, measured on a full-size crop), and an arrow on the man's arm at f023623; f023653 (789.2 s) is clean: no cursor, no gizmo. Frames cut from source.mp4 at 789.8 s are clean; the green/red/blue transform gizmo over the man is absent at 789.8 s and present at 789.9 s, so it enters between 789.8 and 789.9 s and the window ends at 789.8 s. f023686 (790.3 s) is after that and carries the gizmo. For a still with no overlay, use f023653 or a 789.8 s cut.)
before: f022025 (texture at 100 % overlay, before opacity drop) — a plain before is f021634
unknowns:
- The texture file's name is not used (generic); its exact look at 100 % beyond the shown frames is not measured.
- The exact Z at which the car is covered: only the Z at the shown frames is given, the author did not state it.
- What the camera is doing in the final frames: the camera and controller come from earlier techniques; whether the layer is parented to anything is not shown (parent column shows None, shown f023351).
- Whether the layer covers the frame edge to edge at the far wiggle extents; the layer's edges are not visible in the viewer.
- Comp length and render settings beyond "layer bar spans the full comp".
- Real playback speed of the preview against real time (not measured).

## 3D title tag in the scene plus a Lumetri adjustment-layer grade
id: 10-3d-title-tag-and-lumetri-grade
status: unproven
source: psfFQX9HIFk 795–869 s
jobs: type; glow and colour; camera and 3D
what it does for a beat: Finishing a layered 3D camera scene: drop a title into the depth of the scene so the camera move carries it, then unify everything with one grade on top.
what it looks like: A bold white all-caps title floats in the pink sky above two trains, sitting in the scene and swinging sideways by about 1.5 % of the picture width with the camera move, against the trains' own swing. The whole picture is a little brighter, more contrasty, with cooler bluish darks, and a fine grain on top. It loops back and forth.

ingredients:
- Type tool, text layer — built-in; Layer > New > Text or the T tool (shown f023903: T tool active)
- 3D layer switch — built-in; timeline switch column (shown f024197 cube icon on the text layer)
- Adjustment layer — built-in; inferred menu Layer > New > Adjustment Layer (name typed is said; menu not on screen)
- Lumetri Color — stock; effect added from the Effects search on the adjustment layer (shown f024731 search list; effect panel f025308)

steps:
1. With the scene already built (3D layers, a camera parented to a null, grain layer on top), select the Type tool and click in the viewer, type a short all-caps title (said; a three-word game-style title in the example). (shown f023903 tool, f024197 text layer exists)
   - Font: a heavy display face, Extra Bold style (shown f024197 character panel)
   - Size: 71 px (shown f024197; comp is 1920×1080). This is the setting before the layer was scaled up in 3D (step 4); the target is the final on-screen cap height of about 45 px of 1080 (see layout), not the 71 px figure
   - Fill: white, no stroke (shown f024197)
   - Alignment: centred paragraph (shown f024197)
2. Turn the text layer into a 3D layer (said). Switch is the cube column in the timeline. (shown f024197)
   - Anchor/Position/Scale/Orientation: at that moment Position 131?, 240, 0 and Scale 100 (partly clipped, so approximate) (shown f024197); Orientation and Rotations 0 (shown f024197)
3. Place the text in depth right in front of the bridge, checking it in a side custom view (viewer label Custom View 1 at f024225, f024295), then switching the 3D view menu back to Active Camera (Camera 1) before the title adjustment ends (label reads Active Camera at f024428; the switch falls between f024295 and f024428, unspoken). Depth by measurement: the title moves the same way as the palm and the standing figure and opposite to the trains in the played camera move, by less than the figure, so it sits nearer the camera than the trains, about at the palm's depth (see layout). (said "in front of the bridge"; custom view shown f024197). The text layer sits above the grain layer and below the adjustment layer in the stack. (shown f024482, f024731)
4. Scale it up, move it a bit higher and slightly to the left of where it first landed (said). Settled values read from the Properties panel at f024428 (clipped fields, so partly approximate): Scale 119, 119, 119 % (shown f024428), Position about 152?, 100, 533 (X digits after the first three clipped; Z 533 also at f024335 with Y 240 and Scale 100, so Z was set first, then the layer scaled up and moved higher), Anchor about 72.4, -24.9, 0 (shown f024197, f024428). Final look: shown f025595. Aim for the on-screen size in `layout`.
5. Make a new adjustment layer at the top of the stack and name it for the grade (said; menu inferred). It covers the whole comp (anchor 960,540, position 960,540, scale 100, shown f024731).
6. Add Lumetri Color to it (said; effect search shown f024731).
7. Basic Correction > Light:
   - Exposure: 0.5 (said; shown f025308). Contrast, Highlights, Shadows, Whites, Blacks all 0.0 (shown f025308). Temperature, Tint 0, Saturation 100 (shown f025308).
8. Curves > RGB Curves, white (master) curve: pull a gentle S: one point on the lower part dragged slightly below the diagonal, one on the upper part pushed slightly above it. (said "a slight S curve"; shown f025081)
   - Lower point near x 21 %, y 17 % of the graph; upper point near x 75 %, y 79 % (measured f025081 on the graph box; the pen was still on the lower point, so its landed position is not seen; inferred values)
   - Red, green, blue channel curves untouched (inferred; only white was selected)
9. Color Wheels: shadows wheel pushed a little toward the blues (said "shadows towards the blues"). Midtones and highlights wheels stay at the centre. (shown f025445 vs f025308: the shadow wheel's marker sits right and down of centre; f025445 and f025595 are the landed state, f025308 is mid-drag with guide lines still drawn)
   - Offset: wheel spans x 141–297, y 1136–1293 in the full-size frame (centre 218.5, 1214.5, radius 78.5); marker cross centred at about (226, 1224), so 7.5 px right and 9.5 px down, about 12 px or 15 % of the radius, toward blue (measured f025445 and f025595; inferred)
   - Shadows wheel's brightness slider and the other two sliders look at default (inferred)
10. The view is already on Active Camera by now (done at the end of the title work, step 3; label Active Camera at f024428 through f025308). Close the panel and play: the camera move loops back and forth (said). (shown f025400–f025625)

layout: (all measured on f025595, picture at 874,266 size 1920×1080 in the full frame)
- Title: spans 26.6 % of the picture width (≈47 % of the picture height); centre at 68.8 % across, 18.3 % down (measured). Cap height about 4.2 % of the picture height (white pixels span y 175–219, 45 px of 1080, measured f025595). Sits above the right-hand train, in sky, clear of the train roofs. Reads as flat, slightly soft, no shadow or glow, no outline.
- Title motion (measured on settled playback frames f025400, f025445, f025475, f025505, f025535, f025565, f025595, f025625, crop 874,266,1920x1080): the title's left edge sits at x = 1065, 1072, 1087, 1092, 1079, 1063, 1068, 1086 (re-measured: white pixels, same values). Swing about 29 px of 1920 = 1.5 % of the picture width (6 % of the title's own 505 px width); cap top moves 173–180, about 7 px (0.6 % of height). It does not hold still: do not pin it.
- Direction: the title moves opposite to the trains (right train's left edge; confirmed by a second check; in the same pair f025445→f025505 the figure moves +28 px and the palm +16 px, so the title, +20 px, goes with the palm and figure and by less than the figure): at f025505 the title is 20 px right of f025445 while the right train's left edge went 18 px left (1042 → 1024); at f025565 the title is 9 px left of f025445 and the train edge 6 px left. The text layer is a 3D layer placed in depth in front of the bridge (nearer the camera than the trains), so its parallax differs from theirs. Its depth is read from that parallax: nearer than the trains, about the palm's depth; no Z distance is said beyond the Z 533 in step 4.
- Whole-picture camera move (measured by cross-correlating played frames f025400, f025445, f025475, f025505, f025535, f025565, f025595, f025625, in 1920×1080 terms): horizontal span palm about 24 px (1.3 % of width), standing figure about 38 px (2 %), right train about 18 px (0.9 %); vertical shift at most about 8 px of 1080 (under 1 %) for all three. It is the move of techniques 2 and 5.
- Grade look (measured by eye from f024482 before vs f025595 after): overall lighter, with a stronger split between lights and darks, darks (road, car, bridge underside) lean blue/purple instead of brown. Sky stays saturated pink and magenta. Fine halftone-like grain visible across the picture comes from the grain overlay layer made in the previous technique (09), not from the grade; it is slightly more visible after the exposure raise.
- Traits made by other techniques in this video, present in the result: a camera move with parallax (techniques 2, 5), blurred foreground car and bridge (7), sun-ray glow (8), grain (9). The recipe adds only the title and the grade.
- Colour note: the pinks and blues are from a screen recording, treat as relative.

timing and easing: none given for the title (a static 3D layer). The loop is the earlier camera move, played back and forth (said). Comp time readout in the result window, read on the frames: f025400 0;00;04;26, f025445 0;00;00;21, f025475 0;00;01;19, f025535 0;00;03;27, f025595 0;00;06;01, f025625 0;00;03;16 (re-read, confirmed). It goes up and down, not one way. Low turnaround seen near 0;00;00;21 (f025445 or just before), high turnaround at or beyond 0;00;06;01 (f025595); the exact turnaround times and the period are not read (the display during preview may lag the viewer). Comp is about 10 s.
variations: a different title; the author says other camera-control moves give many different movements/loops (said). Exposure and curve strengths are taste.
pitfalls: none given.
longest on: Time on each part, from frame numbers: text work (f023851 to at least f024548, scaling and moving still going on at f024428) ≈ 23 s, the Lumetri work (f024627–f025308) ≈ 22.6 s, of which the Curves and Color Wheels together ≈ 10 s. The two are about equal in time; the spoken remark stresses the grade.
build notes: Add a text layer (TextDocument: font size 71, fill white, centred, heavy face), set threeDLayer = true, put Z a little in front of the bridge layer in the camera's view. Adjustment layer: add effect "Lumetri Color" (ADBE Lumetri); set Basic Correction > Exposure 0.5; add RGB curve points by hand (the curve graph cannot be scripted easily; use Curves effect as a fallback and match the S); shadows wheel tint is by hand in the panel (or use a Color Balance/Tint approximation). Make sure the adjustment layer is above the text layer, and 3D layers are below it.
result: start=847.5 end=855.0 animated crop=874,266,1920,1080 frame=f025595
before: f024482 (title placed, Active Camera already on, no grade; picture at the same crop). The "Black Friday" lower-third overlay in f025445 sits outside the viewer picture.
unknowns: the title's final X position digits (clipped, about 152) and whether Y/scale moved after f024428; the exact Lumetri curve points; the font's full name was shown but is a brand asset (not given here); the adjustment layer's name; whether any later layers (e.g. vignette) were used (none seen); the loop's exact period and speed (readout samples above only). The crop 874,266,1920,1080 was checked at f025400 and f025625 and in between (title tracked in it); the picture holds.
