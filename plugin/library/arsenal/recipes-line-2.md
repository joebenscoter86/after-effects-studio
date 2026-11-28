# Arsenal recipes: Line jobs: what the viewer must get from this line (part 2)

Generated from the recipe drafts; do not edit by hand. Recipes whose primary job is in this group. Find candidates for a beat with ae_arsenal find; read one with ae_arsenal get, or a section here by its heading.

## Text that runs round a drawn path
id: 19-text-on-a-path
revision: d8d51815
job: reveal-headline; support: keep-it-alive
status: proven (accepted 2026-11-14)
what it does for a beat: Wrap a repeated line of type round a circle (or any shape you draw) and slide it along the path, so a badge or seal of words circles a central title.
what it looks like: A short all-caps phrase repeated three times sits in a ring round a bold two-line title, white on near-black; the ring of words travels round the circle as the first margin animates.
ingredients:
- Text layer — built-in
- Mask on the text layer, drawn with the Ellipse (shape) tool or the Pen tool — built-in
- Text > Path Options (Path, Reverse Path, Perpendicular To Path, Force Alignment, First Margin, Last Margin) — built-in; in the text layer's Text group in the timeline
steps:
1. Make a single-line text layer holding the phrase repeated until it is long enough to fill the circle (shown)
   - Font: a heavy geometric sans, Black weight (shown; family name not used here)
   - Size: 35 px, later raised to 48.7 px (shown); a heavy sans at 48.7 px has capitals about 34 px tall, which is the 3.2 % of the height measured in the layout only if the comp is 1080 high (inferred)
   - Tracking: 125 (shown)
   - Fill: white character colour (shown); the layer also carries a Fill effect set to white (shown, Effect Controls)
2. With the text layer selected, draw a closed circular mask on it with the Ellipse tool; the Pen tool works for a custom shape (said; ellipse tool active shown, circle mask shown)
3. Open Text > Path Options and set Path to the mask (said; shown). The type now wraps the circle, letters perpendicular to the path (Perpendicular To Path On, shown; that On is the default is inferred)
4. Set the mask's mode to None so it no longer cuts the layer (shown : Mask 1 mode None)
5. Resize the text so the phrase fills the circle without overlapping (said; size raised to 48.7 px, shown). In the result the three repeats stop short of filling it and leave the gaps given in the layout (measured on a still of the result)
6. Turn Reverse Path On if the type sits inside or reads the wrong way round (said; Reverse Path On shown; after it the letters stand on the outside of the ring reading clockwise)
7. Animate First Margin to make the type travel round the path (said; shown)
   - First Margin keyframe 1: 0.0 at 0:00:00:00 (shown)
   - First Margin keyframe 2: 512.0 at 0:00:03:01 (shown; comp is 23.976 fps)
   - Force Alignment: Off, Last Margin: 0.0 (shown)
8. A separate bold two-line title layer sits in the centre of the ring; it is example content, not part of the technique (hidden, visible: shown)
layout: ring of type: outer diameter about 43% of the comp's width and 76% of its height, i.e. a circle about 0.76 of the comp height across (measured on a still of the result, shares of the whole comp: the viewer is at 43.5% zoom with the comp's edges at the panel's edges, and the result crop covers about 97% of the comp's width, missing a sliver at the right); ring centre at about 50% across, 50% down (measured, same frame, shares of the whole comp); ring letters about 3.2% of the comp's height tall (about 0.042 of the ring's diameter), three repeats of the phrase with gaps of about 12 to 15.5 degrees between them, four to five times the word-spaces of about 3 degrees (measured, same frame, shares of the whole comp); centre title block about 25% of the comp's width by 24% of its height, centred at about 51% across, 51% down, tilted about 10 to 13 degrees anticlockwise (measured, same frame, shares of the whole comp)
timing and easing: First Margin 0 to 512 over about 3 s (0:00:00:00 to 0:00:03:01 at 23.976 fps); no ease given (keyframes look linear, inferred from the diamond icons).
variations: Path can be any mask drawn with the shape tools or the Pen tool (said).
pitfalls: none given (inferred: leaving the mask on Add hides everything outside the circle, which is why it is set to None).
build notes: Script: add a text layer; layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom") with an elliptical Shape (four vertices with tangents), maskMode = MaskMode.NONE. Then layer.property("ADBE Text Properties").property("ADBE Text Path Options"): "ADBE Text Path" = mask index (1), "ADBE Text Reverse Path" = 1, "ADBE Text Perpendicular To Path" = 1, "ADBE Text Force Align Path" = 0, "ADBE Text First Margin" setValueAtTime(0, 0) and setValueAtTime(3.04, 512). Tracking and size via TextDocument (tracking 125, fontSize 48.7). Everything is scriptable.
unknowns: exact phrase length/number of repeats needed; circle diameter not given (measured: the ring is about 0.77 of the comp's height across, about 830 comp px, about 360 px on screen at 43.5%; on); keyframe easing; comp size; whether the mask is inside the text layer or a separate path layer (shown inside, Masks > Mask 1).

## Spinning ring of standing 3D letters, stackable
id: 09-rotating-3d-text-ring-loop
revision: a5ed1d79
job: reveal-headline; support: keep-it-alive, fill-the-backdrop
status: unproven
variant of: 19-text-on-a-path
differs: the same mechanism as the parent: a circular mask drawn with the Ellipse tool on the text layer itself, Text > Path Options > Path set to that mask so the letters follow the circle with Perpendicular To Path On, Force Alignment Off and Last Margin 0, the mask no longer cutting the layer, and the word repeated until it runs all the way round (parent steps 1–4, the source video.md L725–L732, L738). Reverse Path: here Off (step 2); On in the parent (L734). First Margin: here 0, not animated (step 2); in the parent keyed 0 to 512 over 0:00:00:00 to 0:00:03:01, which is what moves the type (L735–L737). Standing ring: here the text is 3D in the Advanced 3D renderer, a per-character 3D animator sets X Rotation +90° so each letter stands up off the path, the layer's own X Rotation −90° lays the circle flat, and the layer drops to Position 960,778,165 near the floor (steps 4–6); the parent's ring stays flat to the camera round a title (L719, L739). Filling the ring: here the mask is enlarged with Free Transform (Ctrl+T) and more copies of the word are typed in (step 8); in the parent the text size is raised from 35 to 48.7 px (L727, L733). Spin: here the anchor is centred on the ring and the layer's Z Rotation runs on time*−30 (steps 10–11); in the parent the type travels along the path through First Margin (L735). Stacking: here a duplicate raised to 960,418,165 runs time*30, so two rings turn opposite ways (steps 12–13); one ring in the parent. Camera: here the camera's parent null is pulled back to Z −1335.7 (step 9); the parent has no camera step. Type: here extruded, textured Poppins Black at layer Scale 472 % (ingredients); in the parent a heavy geometric sans, Black weight, white fill (L726, L729).
what it does for a beat: A seamless looping title or bumper: a word repeated around a circle stands up like a carousel and turns forever, and stacked copies make a tower of rings; good for intros, loops and background type.
what it looks like: Chunky extruded letters with rusted blue-grey painted-metal faces and plain, untextured cream metal sides stand upright around a flat circle and spin on the spot over a pale blue backdrop with a dark floor; two rings are stacked one above the other and turn in opposite directions, and a shallow depth of field blurs the far side.
ingredients:
- Starts from the lit advanced-3D title as technique 07 leaves it, in a fresh copy of that comp with the word repeated. So this recipe stands alone, the scene it needs (figures from those recipes, each shown in its own span):
  - Text (01, 05, 07): Poppins Black 100 px, layer Scale 472 %, 3D layer, comp renderer Advanced 3D, comp 1920x1080 at 23.976 fps; Geometry Options Extrusion Depth 20, Bevel Style Convex, Bevel Depth 2, Hole Bevel Depth 100 %; a rusty blue-grey painted-metal Substance material (.sbsar) on Front, Bevel and Back, texture Scale 17 %, Uniform Tiling on, Randomize Offset on. From 07: Material Assignment Side set back to Default (plain sides), fill colour #FFDCAD, Material Options > Specular Shininess 100 %. In this span the Character fill swatch is pale yellow (shown) and the sides are plain cream metal with no rust (seen on the result frame); the Side override and the shininess are not shown again here (inferred from 07 and the picture). Starting from 01 alone gives rusty sides and will not match.
  - Backdrop and floor (02): a 2D comp-size solid #B5E7FC at the bottom of the stack; a duplicate switched to 3D, X Rotation 90°, Position 960,721,0, Scale 627 %, Material Options > Accepts Shadows: Only (both layers are in this comp's timeline, shown in a).
  - Environment light (02): X Rotation −25°, Y Rotation keyed 235° at 0 s to 195° at 0:00:04:23, Intensity 187 %, Casts Shadows On, Shadow Darkness 100 %; it backlights the rings and casts their shadows towards the camera. Whether this copy of the comp still carries the keys is not shown (08's static 120.5° was set later, in the other comp).
  - Parallel light (03, 04): Position 2920,−100,2663.3, Point of Interest 960,540,0, Intensity 216 %, Casts Shadows Off. Point light (04): Position 456,530,−666.7, Intensity 100 %, Falloff Smooth, Radius 589, Falloff Distance 373, Casts Shadows Off.
  - Camera (06), as seen in this comp at the end: 50 mm two-node camera parented to a 3D null, Zoom 2666.7 px, Depth of Field On, Focus Distance 2962.7 px, Aperture 96.3 px, Focus Area Width 0, Near, Far Blur Level 100,100 % (shown). These differ from 06's Focus Distance 2343.7 and Aperture 30.3; when they were changed is not shown. This deep focus and wide aperture are what blur the far side of the rings.
- Ellipse Tool mask on the text layer — built-in; toolbar shape tools > Ellipse Tool (shown)
- Text Path Options > Path — built-in (shown)
- Text animator with per-character 3D Rotation — built-in; Animate > Rotation with Enable Per-character 3D ticked (shown)
- Composition viewer 2 Views layout with a Top view, Draft 3D — built-in (shown)
- Expression on Z Rotation — built-in (shown)
- Null object (the camera's parent from 06) — built-in (shown)
steps:
1. With the text layer selected, pick the Ellipse Tool and draw a circular mask on it (said; tool menu shown; mask circle in viewer). It is drawn in the default Add mode (shown).
   - Mask 1 mode: Add when drawn (shown); it reads None once it is picked as the text path in step 2, with no click seen, so the switch looks automatic (shown; automatic switch inferred)
2. Under Text > Path Options set Path to Mask 1; the letters now follow the circle (said; shown).
   - Path: Mask 1; Reverse Path Off; Perpendicular To Path On; Force Alignment Off; First Margin 0.0; Last Margin 0.0 (shown)
3. Delete the earlier text animators (the letter entrance from 05) so the ring is static before it spins (said; animator selected for deletion).
4. Click Animate > Rotation (Enable Per-character 3D is ticked) to make a new animator, and set its X Rotation to exactly +90° so each letter turns upright relative to the path (said; menu shown; value shown).
   - Animator X Rotation: 0x+90.0°; Y Rotation 0x+0.0°; Z Rotation 0x+0.0° (shown)
5. In the layer's own Transform set X Rotation to -90°, which lays the circle flat so the letters stand around a horizontal ring (said; shown).
   - Layer X Rotation: 0x-90.0° (shown)
   - Layer Scale is 472.0,472.0,472.0% from the earlier build (shown)
6. Move the layer down so the ring sits near the floor (said "lower this down"; shown).
   - Position: 960.0,778.0,165.0 (shown; crop)
7. Check the ring from above: switch the viewer to 2 Views, set the second view to Top, with Draft 3D on and the viewer extended (said; menu shown; Top view shown).
8. Close the gaps in the ring: select the mask and press Ctrl+T (shortcut said; that it is Free Transform Points is inferred) to enlarge it past the letters' extent, and type more copies of the word into the text so the letters run all the way round (said; the word appears twice and three times).
9. Pull the camera back by moving the null that the camera is parented to (said "use a null object to zoom out"; shown).
   - Null Position: 960.0,540.0,-1335.7 (shown)
10. Centre the text layer's anchor point on the ring before animating; the author opens Layer > Transform for this (stressed; menu shown; the exact submenu item is not seen, inferred: Center Anchor Point in Layer Content).
11. Alt-click the stopwatch of the layer's Z Rotation and enter a time expression with a negative multiplier so the ring spins (said; shown).
   - Z Rotation expression: time*-30 (shown)
12. Duplicate the text layer and move the copy up to stack a second ring; more copies can be added the same way (said; shown, copy is layer 6, original layer 7 keeps its expression).
   - Copy Position: 960.0,418.0,165.0 (shown)
13. Edit the copy's Z Rotation expression to a positive multiplier so the two rings turn in opposite directions (not said; edit in progress, landed: layer 6, the copy, reads time*30 while layer 7, the original, still reads time*-30).
   - Copy Z Rotation expression: time*30 (shown)
   - On screen the lower ring (original, time*-30) carries its near letters from left to right and the upper ring (copy, time*30) carries its near letters from right to left (measured on the result, below).
layout: (all measured on the result frame, a; the viewer picture there spans x 768–2164, y 303–1088 at full size, the whole comp) the two-ring stack is centred horizontally; its nearest letters span about 9% to 91% of the picture width, so the ring's front-on diameter is about 82% of the picture width (measured); upper ring's front letters run from about 17% to 47% of the picture height and the lower ring's from about 45% to 76%, so each band of letters is about 30% of the picture height and the two bands just touch (measured); the floor horizon sits at about 72% of the picture height (measured). In comp units the copy starts at Y 768, where the original was when duplicated (shown in a), passes 468 and 398 and lands at Y 418 (shown), so the rings are about 350 px apart (measured from those two values). Background: flat pale sky blue #B5E7FC (181,231,252) above the floor (measured). Floor in front of the rings: darkest just under the lower ring's near letters at about 76% of the height, about 26,33,35, then lightening slowly to about 45,56,61 at 79%, 53,68,74 at 88% and 63,82,89 at the bottom edge, so the whole floor reads dark, about a quarter to a third of the sky's brightness (measured; from 02's backlight and shadow-only floor with the two rings' shadows overlapping). Sides of the letters: plain cream metal, brightest where the backlight catches the edges (seen; from 07's settings). Depth of field: the near letters of both rings are sharp; letters turning round the far side and the ends of the rings are soft (seen; from the camera values under ingredients). Motion: between cuts 0.1 s apart from 478.4 the upper ring's near letters shift left by about 30 to 47 px and the lower ring's shift right by about 26 to 42 px at full size, about 0.23 to 0.26 of the picture width per second each way (measured by matching horizontal strips through each ring's near letters); this agrees with 30° a second on a ring about 82% of the width across (about 0.21 of the width per second at the front). Nothing else moves: the camera and floor hold still during the result.
timing and easing: Linear, endless spin from the expressions: time*-30 on the original (−30° per second on Z, so one turn every 12 s) (shown) and time*30 on the copy (shown), same speed, opposite directions; rate inferred from the expressions and matching the measured motion. No keyframes.
variations: Two, three or four stacked copies (said). Lower the ring as needed (said).
pitfalls: Centre the anchor point on the ring before adding the spin, or it goes badly (said, stressed); what goes wrong is not said: presumably the ring orbits or wobbles around an off-centre pivot instead of turning in place (inferred).
build notes: By script: textLayer.mask.addProperty("ADBE Mask Atom") with a circular shape, then set maskMode MaskMode.NONE explicitly (in the interface it flips from Add to None by itself when used as the path); Text > Path Options > Path = mask index 1 ("ADBE Text Path Options" > "ADBE Text Path"). Animator: add "ADBE Text Animator" with "ADBE Text Rotate X" = 90 (requires per-character 3D: textLayer.threeDPerChar = true). Layer: transform.xRotation = -90, position [960,778,165]. Expression on transform.zRotation: "time*-30" on the original; after layer.duplicate(), set the copy's to "time*30" and its position to [960,418,165]. Camera Options as seen at the end: Depth of Field 1, Focus Distance 2962.7, Aperture 96.3 (ADBE Camera Focus Distance, ADBE Camera Aperture). Anchor: compute sourceRectAtTime centre or use app.executeCommand for Center Anchor Point in Layer Content. Viewer layout (2 Views, Top, Draft 3D) is interface only. Mask scaling with Ctrl+T is by hand, or scale the mask vertices by script. Duplicate with layer.duplicate().
unknowns: The ellipse mask's size and position and how far it was enlarged; the exact repeated text; the original ring's final Y after the copy was made (it was 778 and 768 when duplicated; whether the original moved again after the copy is not shown); the anchor-point command used; whether the earlier camera push from 06 still runs in this comp; when and how the camera's Focus Distance and Aperture were changed to the values under ingredients (only their end state is shown); whether the environment light's Y Rotation keys from 02 are still on in this comp.

## Paper texture through a title matte, with roughened edges
id: 21-texture-through-a-matte
revision: c33c4c28
job: reveal-headline; support: finish-the-look
status: proven (accepted 2026-11-14)
what it does for a beat: Make a title look printed or stamped into a worn paper texture instead of floating on top of it: the texture itself forms the letters, brightened, and the letter edges are broken up.
what it looks like: A tall condensed all-caps word in grey, made of the same creased, scratched dark paper as the background, with ragged, eroded edges; small white labels sit around it.
ingredients:
- A texture layer (dark creased paper footage or still) and a duplicate of it — built-in; Edit > Duplicate
- A title layer filled black (Fill effect, colour black) — built-in (shown)
- Track Matte column, Alpha matte — built-in (menu shown; alpha matte set shown, crop)
- Curves — stock; Effect > Color Correction > Curves (shown)
- Roughen Edges — stock; Effect > Stylize > Roughen Edges (shown)
steps:
1. Start with the texture as the bottom layer and a black title above it (said; shown, title reads black on the paper)
2. Duplicate the texture layer and move the copy directly under the title (said; shown : two texture layers, copy at layer 6 under the title at 5)
3. Set the copy's Track Matte to the black title layer, Alpha matte, not inverted (said; menu shown, alpha icon shown). The title layer's own visibility is off once the matte is set (shown; its eye is still on)
4. Add Curves to the matted texture copy and lift it so the title reads lighter than the background (said; shown)
   - Channel: RGB (shown)
   - Curve: white point dragged far left, roughly input 33 of 255 to output 255, a steep straight line (read by eye from the opening preview of the finished state, inferred; during the build the drag is still in progress at about input 100). The white point only has meaning against the texture's own levels: in a proof build a paper peaking near 77 of 255 clipped the title to white at this setting and one peaking near 29 read grey, so set the lift by the result, letters about six times the paper's level as in the tutorial (median about 87 to 90 against 15, measured), and not by the number (inferred: the dependence was found in a proof build)
5. On the title layer (the matte), add Roughen Edges (said; title layer selected and Roughen Edges found under Stylize; effect on the title layer shown)
   - Edge Type: Roughen (shown; that it is the default is inferred)
   - Border: scrubbed through 26.10 (shown) and 20.00 (shown), ending at 19.00 (shown); a starting value of 8.00 comes from the text reader, not checked on a frame
   - Edge Sharpness: 1.00 (shown) → 10.00 (shown)
   - Fractal Influence: 1.00 (shown)
   - Scale: 100.0 (shown) → 10.0 (said "lower the scale"; shown)
   - Stretch Width or Height: 0.00; Offset (Turbulence): 0.0, 0.0; Complexity: 2 (shown)
   - Evolution: 1x +161.4° (shown)
6. The title layer also carries a Displacement Map that pushes the letters with the texture (shown; not narrated)
   - Displacement Map Layer: the bottom texture layer, Effects & Masks (shown)
   - Use For Horizontal: Red, Max Horizontal Displacement: 0.0 (shown)
   - Use For Vertical: Green, Max Vertical Displacement: 46.0 (shown)
   - Displacement Map Behavior: Center Map; Wrap Pixels Around: off; Expand Output: on (shown)
layout: title word: about 54% of the comp's width wide (left edge at 23%, right at 77%) and 42% of its height tall (top at 26%, bottom at 68%), centred at about 50% across, 47% down (measured, shares of the whole comp: the viewer is at 41.4% zoom and the result crop takes in the whole comp); letter strokes about 2.2 to 2.4% of the comp's width thick; roughened edge breaks up the outline by about 0.5% of the comp's width (measured, same frame); small label line under the title at about 77% down, about 15% of the width wide; top label line centred at about 12% down; bottom-left label block at about 4% in, 85 to 94% down (measured, same frame, shares of the whole comp)
timing and easing: none given for the technique (the title has an "IN" layer marker, shown, so it likely animates on; not covered).
variations: Works for "anything", a title or a graphic, as long as the matte layer is black (said).
pitfalls: Once matted, the texture copy matches the background, so the title nearly vanishes (shown, title faint; inferred cause: it is the same texture); Curves is what brings the title back (said). Lowering Roughen Edges Scale is what blends the edge into the grunge (said).
build notes: Script: tex2 = tex.duplicate(); tex2.moveAfter(title) (must sit directly below the matte); in AE 2023+ tex2.setTrackMatte(title, TrackMatteType.ALPHA), older: tex2.trackMatteType = TrackMatteType.ALPHA with title directly above; title.enabled = false. Curves ("ADBE CurvesCustom") curve points are not scriptable: set by hand, or substitute Levels ("ADBE Easy Levels2") with Input White about 33/255 (inferred equivalent). Title: Fill ("ADBE Fill", Color black), Displacement Map ("ADBE Displacement Map"), Roughen Edges ("ADBE Roughen Edges") with "Border" 19, "Edge Sharpness" 10, "Scale" 10, "Complexity" 2, "Evolution" 161.4 + 360 deg. With Max Vertical Displacement 46 the Displacement Map moved the whole title about 40 px down in a proof build whose stand-in texture had a green channel far from mid grey, so check the title's place after adding it (inferred: found in a proof build, not said or shown).
unknowns: the texture source; title font, size and colour beyond black; exact curve points; whether the Displacement Map is meant as part of this technique; the title's in-animation.

## Frame video in a custom shape with a track matte
id: 25-custom-media-frame
revision: 8c6d3c5f
job: show-real-screen; support: reveal-headline
status: proven (accepted 2026-11-14)
what it does for a beat: When a photo or clip should sit in a designed window rather than a plain rectangle (for example, a cut-out that leaves room for a headline), draw any shape and use it as the clip's matte.
what it looks like: On a white slide, a dark building photo fills a wide frame whose lower middle is notched out, so a white panel with a large black headline sits inside the notch; the image reads as a custom-shaped placeholder.
ingredients:
- Shape layer drawn with the Rectangle tool (or the Pen tool) — built-in
- Track Matte column (Alpha Matte) on the media layer — built-in
steps:
1. Draw the frame shape with the Pen tool or shape tools (said); here, three rectangles inside one shape layer (shown)
   - Rectangle 1: a wide bar across the top (shown)
   - Rectangles 2 and 3: two blocks hanging down at the left and right, leaving a gap in the middle for the text (shown)
   - Rectangle 3 Size: 595.0, 1285.0 (shown)
   - Rectangle 3 Roundness: 20.0 (shown)
   - Rectangle 3 Position: 1374.5, 261.5 (shown)
   - Comp: 3840 x 2160 (measured: a 3840 comp at the 20% zoom readout is about 1378 px on screen and the result crop is 1376 px)
   - Fill: grey; Stroke Width 3.0 with the stroke switched off (shown)
   - The clip layer's visibility (eye) is off while the shape is drawn, so the grey shape is seen over the slide (shown)
2. Drag the video or image layer from below the shape (layer 3) to directly above it (layer 1, shape on layer 2; shown)
3. Turn the clip layer's eye back on; a hidden layer renders nothing even with a matte (shown cursor on the eye column, eye on; the reason is inferred)
4. Set the clip's Track Matte to the shape layer, alpha matte (said "matte your video or images to it"; shown, Track Matte "2. Shape L…" with the alpha icon)
5. The shape layer's visibility turns off and the clip shows only inside the shape (shown)
layout: whole frame: about 87% of the comp's width (6.3% to 93.4% across) by 59% of its height (33% to 92% down) (measured, shares of the whole comp: the viewer is at 20% zoom and the result crop takes in the whole comp; the comp is 3840 x 2160: the viewer reads 20% and the crop is 1376 px wide against about 1378 px for a 3840 comp at that zoom, measured); top bar about 29% of the comp's height deep across the full frame width; left and right blocks each about 15.4% of the comp's width wide, running the full frame height; the notch between them about 56% of the width wide and 30% of the height deep, centred at 50% across (measured, same frame, shares of the whole comp); corner rounding about 0.4% of the comp's width (measured, same frame); the headline in the notch about 52% of the width wide, capitals about 12% of the height tall, centred at 50% across (measured, same frame, shares of the whole comp)
timing and easing: none given
variations: Any shape made with the pen or shape tools works (said)
pitfalls: none given
build notes: Add a shape layer with three `ADBE Vector Shape - Rect` groups (Size, Position, Roundness) and a Fill; put the footage layer above it with `footage.enabled = true` (a hidden footage layer renders nothing), then call `footage.setTrackMatte(shapeLayer, TrackMatteType.ALPHA)` (AE 23+; older: move footage directly above and set `trackMatteType`). All scriptable. The Rectangle Position values on screen are in the shape layer's own space with the layer left at the comp centre; read that way in a 3840 x 2160 comp, Rectangle 3 lands on the layout's right block (inferred: found in a proof build, not said or shown).
unknowns: Sizes and positions of Rectangles 1 and 2; the fill colour value. A later shot shows the same layout with clearly rounded corners on every edge, but the step that rounded them is not shown (Roundness reads 20 throughout).

## Rounded-rectangle matte card that carries its media and labels
id: 01-rounded-shape-matte-media-card
revision: 6305ccdf
job: show-real-screen; support: list-items
status: unproven
variant of: 25-custom-media-frame
differs: the same mechanism as the parent: a shape layer drawn with the Rectangle tool sits directly under the photo or clip, the media's Track Matte is set to that shape as an alpha matte, and the shape's own visibility goes off so the media shows only inside it (parent steps 1, 2, 4 and 5, the source video.md L919, L928, L930, L931). Shape: here one upright rectangle, Rectangle Path Size 556 × 712, Roundness 54, centred in the frame (steps 1–3); in the parent three rectangles in one shape layer, a top bar and two hanging blocks that leave a notch for a headline, Rectangle 3 at Size 595 × 1285 and Roundness 20 (L919–L923). Order: here the photo is dropped in directly above the shape (step 4); in the parent the clip starts below the shape, is dragged above it and has its eye turned back on, since a hidden layer renders nothing (L928–L929). Parenting: here the photo (Scale 70 %) and every overlay (a two-line headline, two pill tags with a word in each, a logo) are parented to the shape, so one layer moves and scales the whole card, and the overlays carry no matte so they sit on top of it (steps 6, 8, 9); the parent has no parenting step (its steps, L919–L931). Comp: here about 1920 × 1080 at 23.976 fps (step 1); the parent's comp is 3840 × 2160 (L925).
what it does for a beat: Turns any photo or clip into a tidy rounded card whose size and position are driven by one shape layer, so the card can later be swung, scaled or duplicated as a unit. Reach for it as the base piece of any card carousel or media stack.
what it looks like: A portrait photo of a model, cropped into a rounded upright card in the middle of a plain cream frame, with a bold two-line white headline, two small outlined pill tags laid over the lower part of the card, and a small white logo mark in the card's top-left corner.
ingredients:
- Shape layer from the Rectangle Tool — built-in; toolbar shape-tool flyout (Rectangle Tool shown)
- Track Matte (alpha matte from the shape layer) — built-in; Track Matte column of the timeline (shown)
- Parenting (Parent & Link) — built-in; Parent & Link column (shown)
steps:
1. Pick the Rectangle Tool from the shape-tool flyout and drag out an upright rectangle in the composition (said; tool menu shown)
   - Composition: about 1920x1080, 23.976 fps (fps shown; size inferred from the rectangle filling 29% x 66% of the picture at 556x712)
   - Rectangle Path Size: 556.0,712.0 (shown)
   - Rectangle Path Position: 0.0,0.0 (shown)
   - Fill: black, Stroke off (shown; the fill colour does not matter because the layer is only used as a matte — inferred)
2. Centre the shape layer in the frame (said, stressed as exact; the Align panel is set to "Composition", but no click on an align button is seen — how it was centred is inferred)
   - Shape layer Position: no settled readout is ever on screen. The only readouts come during the drag-away-and-back test (step 9), while the value is being scrubbed: Y stays 538.0 and X passes 868 to 1448 (cuts from); these are values passed through, not the layer's set position. The recording then cuts (X reading 768, card left of centre) to a state where the card is centred again. Measured on the result frame, the card's centre sits at 0.501 x 0.501 of the picture, so aim for the comp centre, 960,540 (measured; the 538 seen while dragging is within reading error)
3. Open Contents > Rectangle 1 > Rectangle Path 1 and raise Roundness to round the corners (said)
   - Roundness: 54.0 (shown; dragged up through 20 and 41 first)
4. Drop the photo or video into the comp directly above the shape layer (said; shown, photo layer at index 1 above the shape layer)
5. On the photo layer set Track Matte to the shape layer, using the alpha matte (said "track matte"; matte chosen shown; alpha rather than luma is inferred from the matte icon)
   - The shape layer's own visibility goes off when it becomes the matte (shown, eye column empty on the shape layer)
6. Scale the photo inside the card until it frames well (said "control the sizing")
   - Photo Scale: 70.0,70.0% (shown)
7. Rename the shape layer so it is easy to find, for example "matte" (shown; not said)
8. Parent the photo layer to the shape layer so moving or scaling the shape moves the photo with it (said; shown, photo layer Parent = the matte layer)
9. Add the overlay elements on top — a two-line headline text layer, two pill-shaped outline boxes with a one-word text tag in each, a small logo image — and parent every one of them to the shape layer too (said; shown, all six overlay layers parented to the matte layer)
   - Optional test: after parenting the photo, the matte's Position is dragged away and back to show the photo following it (shown); it is put back, so it does not change the result
   - The overlay layers have no track matte (Track Matte = No Matte, shown), so they sit on top of the card rather than being cut by it
   - The overlays are switched on one at a time while the layers are set up (shown); this is housekeeping, not part of the look
layout: background a flat, full-frame cream solid, RGB about 247,244,237, the same value in all four corners and mid-edges of the result crop, with no vignette, gradient or grain (measured on a still of the result; the layer is present); card width about 29% of the picture width and height about 66% of the picture height, centred both ways (measured on the result frame: 491 x 634 px in the 1688 x 948 crop, centre 0.501 x 0.501); the card is flat, with no drop shadow, edge glow or stroke: the two rows just below its bottom edge are a lighter anti-aliased fringe, and from the third row down the pixels are within 4 levels of the background, exact from the seventh (measured at the card's centre column and near its left corner); corner radius: Roundness 54 shown, which in After Effects is the radius in comp pixels (about 10% of the 556 px card width); measured on the result crop the corner fits a circle of about 45 crop px on the 491 px card, about 51 comp px or 9% of the card width, the same on the top-left, top-right and bottom-left corners (measured; within reading error of 54); headline sits in the lower third of the card, left-aligned with a margin of about 7% of the card width, letter height about 6% of the picture height; pill tags under the headline, each about 4% of the picture height tall; logo mark in the card's top-left corner, about 7% of the card width in from the left edge and about 5% of the card height down, roughly 11% of the card width wide (measured on the result frame, also visible)
timing and easing: none given (this part is static set-up)
variations: any media works — photos or video (said); any shape can be drawn (said "any shape that you want")
pitfalls: the shape must be exactly centred in the frame (said, stressed); the media and all text and graphics must be parented to the matte shape so one layer moves everything (said, stressed as "most importantly")
build notes: by script — layers.addShape(); add "ADBE Vector Group" with "ADBE Vector Shape - Rect" (Size [556,712], Roundness 54) and "ADBE Vector Graphic - Fill"; set layer Position to the comp centre; import the media, move it above the shape, then mediaLayer.setTrackMatte(shapeLayer, TrackMatteType.ALPHA) (AE 2023+; older versions: put the shape directly above and set trackMatteType = TrackMatteType.ALPHA); mediaLayer.parent = shapeLayer and the same for each text, box and logo layer; media Transform > Scale [70,70]. Nothing here needs the interface.
unknowns: exact composition size (inferred 1920x1080); how the layer was centred (align button or position typed) and its settled Position value; fonts, sizes and colours of the headline and tags; size and roundness of the pill boxes; the logo artwork; whether the photo is a still or a clip in the finished build (a still is used here)

## Card that swings round a pivot below the frame, one step at a time, forever
id: 02-pivot-null-swing-loop
revision: faf0d084
job: list-items; support: keep-it-alive
status: proven (accepted 2026-11-19)
what it does for a beat: Gives a card (or later a row of cards) a carousel step: it swings in from one side on a big arc, settles upright, pauses, then swings out the other side, and the step repeats endlessly from only three keyframes. Use it for product or photo carousels, list reveals, or any "next item" rhythm.
what it looks like: The rounded photo card from 01-rounded-shape-matte-media-card arrives from the lower right tilted about 34 degrees, rocks up into the centre on a wide arc and holds upright; the next step carries it on the same arc to the mirror of where it started, lower left and tilted about −34°, where it holds again with its lower-left corner about 6% of the picture height below the frame's bottom edge, the card cut by that edge along about 8% of the picture width; only the step after that (−68°) takes it mostly out of frame, one corner still showing at the lower left. Each cycle adds another −34°, so a single card never comes back.
ingredients:
- The matte card from 01-rounded-shape-matte-media-card (shape matte with media and overlays parented to it)
- Pan Behind (Anchor Point) Tool — built-in; toolbar (said)
- Null Object — built-in; Layer > New > Null Object, Ctrl+Alt+Shift+Y (menu shown)
- loopOut("offset") expression on Rotation — built-in (said; shown)
- Easy Ease (F9) and the Graph Editor speed graph — built-in (said)
steps:
1. Build the card as in 01-rounded-shape-matte-media-card (inferred link; said "builds on")
2. With the Pan Behind tool, drag the matte layer's anchor point down to the bottom edge of the card, centred (said; result shown, Anchor Point 3.8,359.8 on a 712 px tall rectangle, so the anchor sits on its bottom edge)
3. Make a null object (said; New > Null Object menu shown)
4. Parent the matte layer to the null (said; shown, matte layer Parent = the null)
5. With the Pan Behind tool, drag the null's anchor point straight down below the composition to where the swing should pivot (said; shown, the null's anchor sits centred horizontally below the frame)
   - Pivot: centred, about 0.36 picture heights below the bottom edge of the frame, i.e. about 0.53 picture heights below the card's bottom edge (measured)
6. Test the arc by scrubbing the null's Rotation value back and forth and watching the card travel round the pivot (shown, scrub cursor on the Rotation value; the timeline also records about −81° during this stretch; not said; the value is then put back to 0)
7. On the null's Rotation, set a keyframe of 0 degrees around frame 20 (said "around 20 ish frames"; shown, key at about 20 f, 0x+0.0°)
8. Go to frame 0 and rotate the null so the card sits off to one side (said; shown)
   - Rotation at 0 f: 0x+34.0° (shown; card to the right)
9. Add a third keyframe a few frames after the 0-degree one, with the same value, to make a short hold (said; shown, a third key about 3 f later)
   - Final key times after retiming: 0 f (+34°), 17 f (0°), 24 f (0°) at 23.976 fps (shown, measured on the timeline ruler; the move from 20 f to 17 f is not seen being done)
10. Alt-click the Rotation stopwatch and type the offset loop (said; the auto-complete list of continue / cycle / offset / pingpong shown)
   - Expression: loopOut("offset") (shown)
   - Each cycle now adds another −34° step and its own 7-frame hold, so the card goes right (+34°) → centre (0°, hold) → lower left (−34°, hold) → mostly out (−68°) (inferred from how offset looping works; confirmed in the playback, cut every 0.05 s from 133.5, upright hold, swing, left hold, next step, then a still corner at the lower left)
11. Select the first two keyframes and apply Easy Ease with F9 (said; hourglass Easy Ease icons on keys 1 and 2, third key left linear, shown)
12. In the Graph Editor (speed graph), pull the ease handles out to make a strong, symmetric ease in and out (said "smooth out the animation however you need"; final shape shown and unchanged, just before the playback)
   - Key 1 outgoing handle: Speed 0.00 °/s, Influence about 77% (shown, a tooltip reading 76.71% read while the handle is still being dragged, so a value passed through; the settled graph has the same shape, so about 77% stands as approximate)
   - Key 2 incoming handle: about the same length, so about 77% too (inferred from the matching handle length)
   - Resulting speed graph: peak about −199 °/s at about frame 8.5 of the 17-frame swing, symmetric, near-zero speed for the first and last few frames (shown, read off the graph's degree scale)
   - On the way the author drags an earlier, lopsided shape (peak about −116 °/s near frame 5, mid-drag); that is not the final shape
layout: card upright and centred at the hold, card about 29% of picture width and 66% of picture height (measured, unchanged from 01); the card keeps this size through the whole swing, with no shrink or lean of its own (that is 03) (measured: its pixel area is 18.9% of the picture upright and 18.5% at the left hold); at the left hold (−34°) the card's centre sits about 23% across and 64% down, its lower-left corner about 6% of the picture height below the frame's bottom edge, so the bottom edge cuts the card along about 8% of the picture width, from about 19% to 27% across (measured on the last picture row of a full, the corner depth from the geometry: centre 64% down, −34° tilt puts the lower-left corner about 450 comp px below the centre); after the next step (−68°) only about a third of the card shows, low in the bottom-left corner (measured); motion is right to left: each step carries the card's centre about 27% of the picture width, almost all of it in about 5 comp frames mid-swing, peaking at about 1.5 picture widths per second (from about 7.8° per comp frame on a pivot about 0.48 picture widths below the card centre; measured); at frame 0 the card centre sits about 77% across and 62% down the picture, tilted +34° (measured); pivot centred about 0.36 picture heights below the frame's bottom edge (measured)
timing and easing: 23.976 fps; null Rotation keys 0 f = +34°, 17 f = 0°, 24 f = 0° (24-frame cycle: 17 f swing, 7 f hold); Easy Ease on the first two keys, then both handles pulled to about 77% influence for a symmetric ease with a peak of about 199 °/s mid-swing; loopOut("offset") repeats the step forever
variations: none given beyond "however you need" for the graph shape (said)
pitfalls: parenting the card to a null that is itself moved creates layers of parenting ("null-ception", said); without a loop expression the keyframes only play one swing (said); without easing the step looks mechanical (said: ease is highly suggested)
build notes: by script — matte.property("ADBE Transform Group").property("ADBE Anchor Point") set to [0, rectHeight/2] and Position compensated so the card does not jump (the Pan Behind tool does this compensation by hand); var n = comp.layers.addNull(); move the null's anchor/position so its position lies at [compW/2, compH*1.36]; matte.parent = n; n Rotation setValueAtTime(0,34), (17/23.976,0), (24/23.976,0); expression 'loopOut("offset")'; KeyframeEase on keys 1–2: key 1 outgoing new KeyframeEase(0, 76.71) and key 2 incoming new KeyframeEase(0, about 77) (key 1 value shown; key 2 inferred from its matching handle); key 2 outgoing and key 3 can stay linear. Nothing needs the interface.
unknowns: how the keys moved from about 20 f / 23 f to 17 f / 24 f (somewhere in, not checked); the exact influence of key 2's incoming handle; the null's exact position values; the composition length; whether anything else in the comp is animated

## Card shrinks and leans outward at the ends of its swing
id: 03-tilt-and-shrink-on-swing
revision: 27af439d
job: list-items; support: point-at-detail
status: proven (accepted 2026-11-19)
what it does for a beat: Adds a size-and-lean change on top of the pivot swing so the card is small and tipped outward while it is off to the side and full size and upright when it reaches the top. This is what makes a swinging carousel feel like it is "resizing" and gives the centred item its emphasis.
what it looks like: The rounded photo card enters from the lower right at about two-thirds size and leaning hard outward, grows to full size as it rises upright into the centre, holds, then shrinks and leans outward again as it falls away to the lower left.
ingredients:
- The swinging card from 02-pivot-null-swing-loop (matte card parented to a pivot null with a looping rotation)
- Scale and Rotation keyframes on the matte shape layer — built-in (said)
- Easy Ease (F9) and the Graph Editor — built-in (shown)
steps:
1. Start from the finished 02-pivot-null-swing-loop set-up: null keys 0 f +34°, 17 f 0°, 24 f 0° with loopOut("offset") (inferred link; null keys still visible)
2. Select the matte shape layer (the card) and open Scale and Rotation; its anchor is already on the card's bottom edge (shown, Anchor Point 3.8,359.8)
   - Housekeeping: the photo, text, box and logo layers are hidden from the timeline with the shy switch, leaving only the null, the matte and the background listed (shown); this does not change the picture
3. At frame 17, where the null reaches 0°, set keyframes for Scale and Rotation at full size and upright (said "hold the sizing rotation at the top"; shown)
   - Scale: 100.0,100.0% (shown)
   - Rotation: 0x+0.0° (shown)
4. At frame 0, where the card sits to the right, set Scale and Rotation so the card is smaller and leans further outward (said "slightly tilt and scale down"; shown and again)
   - Scale: 68.0,68.0% (shown)
   - Rotation: 0x+23.0° (shown; added on top of the null's +34°, so the card leans about 57° in all — inferred sum)
5. At frame 24, where the null's hold ends, add a matching full-size, upright key so the card holds at the top (shown, a third key added with 100% and 0°; the author says to hold the size and rotation at the top)
6. At frame 41, where the null's next step has carried the card to the left (24 f + 17 f), set the shrink and lean again in the other direction (said: repeat the shrink and tilt when the card reaches the other side)
   - Scale: 68.0,68.0% (shown)
   - Rotation: 0x−22.0° (shown; the key first reads 68% and +23° — that it was copied and pasted from frame 0 is inferred, no copy or paste is seen — then it is changed to −22, so the card leans about −56° in all with the null at −34° — inferred sum)
   - Key times measured on the timeline ruler: 0 f, 17 f, 24 f, 41 f (shown)
7. Smooth the Scale and Rotation keys (said "smooth out those keyframes if you want")
   - Easy Ease on all four keys of both properties: hourglass icons on every key (shown in a; all four keys selected)
   - Then in the Graph Editor the handles are pulled long: a tooltip on the first key's outgoing handle reads Speed 0.00 °/s, Influence 86.23% (shown in a, read while the handle is still being dragged, so a value passed through, not a settled key: the same handle is still short, and the graph is closed; take it as about 86%)
   - Resulting speed graphs for Scale (red) and Rotation (cyan): near zero speed around every key, with one narrow, tall spike inside each change: at about frame 7.5 of the 0–17 f stretch and about frame 32 of the 24–41 f stretch (Rotation peaks roughly −500 °/s and beyond the graph's lower edge; shown, key positions measured on the graph), so each change is slow at both ends and very quick in the middle; the other handles' influences are not readable and are taken as the same (inferred)
layout: at the centre hold the card is 29% of picture width and 66% of picture height, upright, centred (measured, from 01); at the side extremes the card is about 20% of picture width (68% of full size), its centre about 77% across and 77% down the picture on the right and about 23% across and 76% down on the left, leaning about 57° outward, so it partly drops below the frame's bottom edge (measured on editor frames with handles); Scale and Rotation act about the anchor on the card's bottom edge (from 02), so the card shrinks down towards its bottom edge and tips about it: that is why the shrunk side card sits low, partly below the frame, rather than floating at mid-height (inferred from the anchor, matches the frames); after 41 f a single card holds at 68% and −22° (about −56° in all) at the lower left until the null's next step carries it out of frame (inferred from the keys; no key after 41 f is shown); in the reference result (see `result`) the centre card is visibly smaller and leaning and full size and upright, 29.4% of the picture wide (still tilting slightly) and 67% tall (measured on a still of the result to), while the incoming copy at the lower right shows the frame-0 state: 68% size, leaning about +57°, centre about 78% across and 78% down; the left side is empty at that moment because no card precedes the first one; the incoming card is drawn in front of the centre card (its corner covers the centre card's red lower-right corner); the background is the flat cream of 01
timing and easing: 23.976 fps; matte keys at 0 f (68%, +23°), 17 f (100%, 0°), 24 f (100%, 0°), 41 f (68%, −22°), timed to the null's 0 f / 17 f / 24 f / 41 f positions; Easy Ease on all keys, then strong eases with long handles (first key outgoing influence about 86%, read mid-drag; the others assumed similar, inferred)
variations: the smoothing is optional (said "if you want")
pitfalls: none given
build notes: by script — on the matte layer: Scale setValueAtTime at 0, 17, 24, 41 frames (÷23.976) with [68,68], [100,100], [100,100], [68,68]; Rotation ("ADBE Rotate Z") with 23, 0, 0, −22; apply KeyframeEase(0, 86) in and out on every key to match the first-key handle read mid-drag (the other keys' values inferred). The null's Rotation loops with loopOut("offset"), but the video does not show any loop on the matte's Scale and Rotation, so as built here they play once (0–41 f); a single card that leaves the frame after 41 f does not need more, and in a multi-card chain each copy carries its own keys (see the next step of the video, not part of this recipe).
unknowns: the influence of every handle (the first key's outgoing 86.23% was read mid-drag); whether the matte's keys are looped by an expression; why the left-side lean (−22°) differs from the right-side lean (+23°) by one degree; a clean playback of the single-card effect (only the chained build of 04 is played clean)

## Cards growing along a drawn path into a stacked trail
id: 06-path-trail-scale-rotate-in
revision: a7127f71
job: list-items; support: reveal-headline, one-to-many
status: proven (accepted 2026-11-19)
what it does for a beat: A stream of photo cards is born as specks, grows and straightens as it sweeps along a looping path, and brakes to a stop in a fanned stack. Use it for a gallery reveal, a "many stories" opener, or a build-up behind a title.
what it looks like: On a pale grey background, flat square-cornered photo cards (portraits, fashion, interiors) appear as specks near the lower left of centre, tilted counter-clockwise, grow fast — already about half size by the time they reach the left bend and nearly full size across the top — and straighten as they sweep up the left side and across the top, and brake into a stack at the lower right. The first card to arrive stays full size in front; each later card arrives behind it, so the cards still braking show as strips fanned above and behind the front card, arcing round a centred dark green two-line title.
ingredients:
- Shape-layer matte with an image matted and parented to it, as in 01-rounded-shape-matte-media-card and 05-mask-path-to-position-loop — built-in (shown)
- A solid for the background — built-in (shown, bottom layer)
- Pen tool drawing a mask on the matte layer — built-in (said; shown)
- Mask Path copied and pasted into Position, as in 05 — built-in (said)
- Scale and Rotation keyframes with Easy Ease on the last keys, the ease on Scale and Rotation pulled out to about 100 % influence so the cards grow early (the eases are said and shown; the strong ease is measured on the build's playback, not shown as a setting) — built-in
- A two-line text title and a top grain/adjustment layer — built-in (shown in the finished example and in the build comp, not demonstrated)
steps:
1. Make a background solid at the bottom of the comp, pale neutral grey (not said; shown, a solid at the bottom of the stack)
   - Colour on the result: about RGB 228,228,228 (measured on the result crop; the solid's own value is not shown)
2. Start from one matte card with an image matted and parented to it, centred, the image scaled to cover the card (shown; the card is landscape, about 26 % of the picture width and 35 % of its height at full size, measured; the image scale is not shown here, 05 shows the same set-up at Scale 20 %)
   - Matte Anchor Point: 11.9,7.3 (shown)
3. With the matte layer selected, draw a custom open path with the Pen tool, dragging out Bézier handles (said; shown, mask being drawn as a curve)
4. Copy the mask path and paste it into the matte's Position, as in 05 (said "as before"; shown : Position keyed and the card moved to the path's first point)
   - First key Position: 755.9,919.3 (shown)
   - No loop expression this time (said)
5. Drag the last Position keyframe out to set the travel time (not said; shown, last key selected and placed at 6 s)
   - Keys at about 0, 1.4, 3.4, 4.8 and 6.0 s (shown; measured on the ruler). The middle three are roving keys (small dots, shown), so After Effects re-times them as the eases change: they sit elsewhere in later frames, and their times follow from the path and eases rather than being set
6. Key Scale and Rotation at both ends of the move: tiny and tilted at the start, full size and level at the end (said "start small and tilted"; start values shown)
   - Scale at 0 s: 0.0,0.0% (shown; values were tried while dragging — 49%, 35%, 41% — before landing)
   - Rotation at 0 s: on the result about −25° (counter-clockwise), not the +19° shown in the panel. The panel reads 0x+19.0° (and +0.8° at 5:04), and the single card played before duplication leans clockwise to match (: top edge falling to the right). But every young card on the result leans the other way: the smallest card near the path start has its top edge rising to the right at about 20°, the next two at about 10–18°, and the build comp's own playback shows the same counter-clockwise lean on its leading card: about 21° at 0.5 s, 9° at 1.5 s, 4° at 2.5 s. With the Rotation curve of step 7 (the same as Scale's) those three readings fit a start of about −25° (−19.5°, −8°, −3.8° predicted); −20° would give −15.6°, −6.4°, −3°. Use about −25° (measured); the change from +19° is not shown
   - Scale at 6 s: 100% and Rotation at 6 s: 0° (inferred: the keys at 6 s were set at the layer's default values, shown with Scale 100.0,100.0% and Rotation 0x+0.0° before the start values were changed; at 5:04 the card reads 96.0% and +0.8° on the way to them, shown; the landed front card on the result is level)
7. Ease the last keys so the card brakes to a soft stop (said "smooth out our final two keyframes"; shown : the 6 s keys of Position, Scale and Rotation all carry Easy Ease icons; the 0 s keys stay linear)
   - Position: plain Easy Ease (33 % influence) is right — the build's leading card sits where that curve puts it (path fraction 0.33 at 1.5 s against 0.32 predicted, 0.55 at 2.5 s against 0.54; measured against the path traced)
   - Scale and Rotation: the result needs a much earlier growth than plain Easy Ease gives. Measured on the build comp's own playback after the span (viewer time display read in each frame; the leading card, which starts at 0 s): Scale about 21 % at 0.5 s, 66 % at 1.5 s, 85 % at 2.5 s. Plain Easy Ease on the 6 s key with a linear 0 s key gives 10 %, 32 %, 54 % at those times — and that is what the single card played before duplication does (about 75 % at 3.3 s and 92 % at 4.5 s, as plain Easy Ease predicts: 69 % and 89 %), so the change was made off screen between, the same stretch in which the Rotation start changed sign. What the frames settle: Position timing is unchanged; the Scale end value and time are unchanged (100 % reached only at the stop: the cards still braking above the front card are 96–99 % wide); moving the 100 % Scale key earlier does not fit (a 3 s end key with Easy Ease gives about 95 % at 2.5 s against 85 % measured); a 6 s Scale key whose incoming Easy Ease influence is about 100 % (speed 0, 0 s key linear) fits all three readings within 2 points (22 %, 68 %, 85 % predicted). No expression is shown on Scale, but one cannot be ruled out. Use 100 % incoming influence on the 6 s Scale and Rotation keys (inferred from the measurements)
   - Growth target, card size as a share of full size against the share of the path travelled (the speck at the start is 0, the front card's stop is 1): 0.05 → about 8 %; 0.10 → 20–22 %; 0.15 → 38–45 %; 0.20 → 50–55 %; 0.30 → 65 %; 0.40 → 75 %; 0.50 → 83 %; 0.60 → 88 %; 0.70 → 92 %; 0.80 → 96 %; 1 → 100 % (curve from the fitted keys; checked on the finished example, where the young cards measure about 17–22 % at 0.10, 42–48 % at about 0.16, 54–61 % at 0.21 and about 85 % of full height along the crest at 0.55–0.70, measured on the cards themselves and by the proof review). Landmarks on this path: the left bend (about 15 % across, 47 % down) is at about 0.28 of the path, the crest (59 % across, 18 % down) at about 0.66
8. Duplicate the matte and image pair many times, swap the photo on each copy, and stagger them in time (said "duplicate, replace and offset"; shown : copied pairs whose layer bars start about 0.36 s later; replacement not done on screen in the build — every copy still uses the same photo)
   - Offset method shown: whole layers slid later in the timeline (layer in-points move), not key-dragging as in 05 (shown)
   - Stacking: keep the earlier-starting pairs above the later ones — in both the build comp and the finished example the pair that starts at 0 s is at the top of the layer stack and each pair below it starts later (shown; finished example's timeline). A plain duplicate lands above its original, so after duplicating move the copy below (or slide the original later instead); the result depends on this (step not said)
   - Stagger in the finished build comp: about 0.25–0.4 s between successive pairs, roughly sixteen to eighteen pairs, each with a different image (shown; measured from the bar starts against the ruler); the finished example's bars start about 0.3 s apart too (measured on its timeline), and its photos repeat after a while
9. Add the title in the middle and a grain/adjustment layer on top (not demonstrated; both are in the finished example and in the build comp, : two text layers and an adjustment layer at the top)
layout: All shares measured on the result crop, which is about the whole 1920×1080 picture (1551 × 875 px; about 0.81 crop px per comp px). Path in a 1920×1080 comp (measured from the drawn path, converted to comp pixels): starts at 755.9,919.3 (39 % across, 85 % down), bends left to about 15 % across and 47 % down, crests at about 59 % across and 18 % down, runs down the right side at about 85 % across and 51 % down, ends about 82 % across and 70 % down; the path is about 2,650 comp px long (about 1.4 picture widths; traced from the motion path drawn, the end segment hidden by the card estimated). Front card (the first to arrive, landed, level, full size): about 71–99 % across and 52–88 % down, about 27 % of the width and 36 % of the height (about 525 × 390 comp px). Stack: the cards still braking show as horizontal strips stacked upward from the front card's top edge, each a strip higher and further behind, reaching up to the top of the picture; along the top and left side the growing cards overlap their neighbours, each older card (further along the path) lying on top of the younger card behind it; the whole trail fans from about 7 % to 99 % across and 0 % to 88 % down. Young cards: the newest is a speck at about 38 % across, 85 % down (the path start); the next three, at about 27 %, 20 % and 15 % across (0.10, 0.16 and 0.21 of the path), are about 17–22 %, 42–48 % and 54–61 % of full width, so the trail is already a thick ribbon of overlapping cards by the left bend and the cards across the top are 85–92 % of full size (growth target in step 7); the youngest lean counter-clockwise about 20° (top edge rising to the right) and straighten as they grow. Background: flat pale grey about RGB 228,228,228, no visible shading (measured). Title: dark green (about RGB 7,33,27), centred at about 51 % across and 50 % down; a large capitalised word about 31 % of the picture wide with capitals about 11 % high, over a small, widely letter-spaced lowercase line about 22 % wide whose centre sits about 59 % down; the cards on the left and right pass close to it but do not cover it at the result moment. Motion: clockwise round the loop (up the left side, across the top, down the right into the stack); each card covers the whole path in 6 s, an average of about 22 % of the picture width per second, faster in the middle and braking over its last second or so (from the key spacing, the path length and the Easy Ease end keys; cross-checked on the result, where the playback runs at about real time — viewer time display 3:43 and 6:44 — and a card crossing the top right covers about 22 % of the width in one second). New cards keep being born at the start every 0.25–0.4 s while the front card holds still.
timing and easing: Position, Scale and Rotation keys 0 s → 6 s (23.976 fps comp); 0 s keys linear, 6 s keys Easy Ease — 33 % influence on Position, about 100 % incoming influence on Scale and Rotation (measured growth, step 7), so a card reaches about 22 % of full size at 0.5 s, 50 % at 1 s, 68 % at 1.5 s, 85 % at 2.5 s and 96 % at 4 s; middle Position keys roving; copies staggered by about 0.25–0.4 s each (about 0.3 s in the finished example), earlier pairs on top; no loop
variations: duplicate, replace and offset as many times as wanted (said)
pitfalls: none given
build notes: by script — background solid at the bottom, about RGB 228,228,228. Shape-layer matte with Rectangle (about 525 × 390 px at full size), image layer matted and parented as in 05, image scaled to cover. Position keys: setValueAtTime at 0 and 6.0 s with the middle three points roving (or at about 1.4, 3.4, 4.8 s before setting them roving) on the five path points above (comp pixels) with spatial tangents to round the curve (setSpatialTangentsAtKey), roving on keys 2–4 (setRovingAtKey); pasting a mask path into Position is interface-only, so either do that by hand or approximate the curve with tangents. Scale ("ADBE Scale") [0,0] at 0 s and [100,100] at 6 s; Rotation ("ADBE Rotate Z") −25 at 0 s and 0 at 6 s (negative is counter-clockwise in After Effects; the panel's +19 gives the opposite lean to the result); on the 6 s keys apply incoming KeyframeEase(0, 33) (Easy Ease) for Position and KeyframeEase(0, 100) for Scale and Rotation (Scale takes one ease object per dimension: [e,e] or [e,e,e]); leave the 0 s keys linear. Check a render of the leading card against the measured growth: about 22 % of full width at 0.5 s, 68 % at 1.5 s, 85 % at 2.5 s, and the target by path position in step 7. Copies: duplicate both layers, replaceSource the image, shift both layers' startTime by k × about 0.3 s, and order the stack so the pair with startTime 0 is on top and each later pair sits below the one before (moveAfter), matte directly above its image. Title: two text layers centred, dark green about RGB 7,33,27, sizes as in layout.
unknowns: the exact pen path vertices and handles (read from the screen, not from values); the middle keys' times (roving, so they shift with the eases); the end Scale and Rotation values (100 % / 0° inferred); the start Rotation actually used for the result (about −25° measured; the panel showed +19° and the change is not shown); how the early growth of Scale and Rotation was made (the change happens off screen between; 100 % incoming influence on the 6 s keys reproduces it, an expression is not ruled out); how each copy's image was replaced (not shown in the build); the exact stagger per copy and the final count; the title's font and the grain layer's settings. The result is the author's pre-made finished example shown at the start of the span in a separate 60 fps comp (shown) that also holds the title and a noise layer not built here; its path, card size, lean and stacking match the build comp's own playback after the span, which has the same title. The mouse arrow wanders across the viewer during the finished example's playback, so the clean window is only about 0.15 s (the arrow); the slow zoom of the recording moves the picture by a few pixels, and the crop above is inside the picture at both ends.

## Fail, then fix: a red X on the wrong state, a wipe to the fixed one, a tick on the result
id: 01-red-x-then-wipe-then-tick
revision: da4cc538
job: fail-then-fix; support: flag-a-problem, before-after
status: proven (accepted 2026-11-26)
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

## Bevelled 3D text wrapped in a tiled material
id: 01-bevelled-3d-text-material-texture
revision: 593535c4
job: reveal-headline; support: add-depth
status: proven (accepted 2026-11-19)
what it does for a beat: Turns a flat title into a solid, physical object with rounded edges and a real surface (metal, stone, paint) in a few clicks; the base for any lit 3D title shot.
what it looks like: A single short word in heavy sans-serif capitals, extruded with soft rounded front edges, every face covered in a pale-blue painted metal with rust patches; the texture is shifted per letter so no two letters show the same patch, with big rust patches up to about two strokes across, some letters far rustier than others, and rust running round the letter edges.
ingredients:
- Text layer with the 3D Layer switch on — built-in
- Advanced 3D renderer — built-in; viewer's renderer dropdown (Classic 3D / Advanced 3D / Cinema 4D) (shown)
- Geometry Options (Bevel Style, Bevel Depth, Hole Bevel Depth, Extrusion Depth) — built-in; layer > Geometry Options in the timeline (shown)
- Material Assignment > Add Override (new in After Effects 27 — the version number appears only in the video's title, so inferred) — built-in; layer's Material Assignment group in the timeline, and the Properties panel's Material Assignment section (shown)
- A Substance material (.sbsar), here a rusty painted-metal one — stock; free materials from Adobe Substance 3D Community Assets, reachable from the Material section's panel menu "Get Substance Community Assets..." (shown)
steps:
1. Start from an ordinary white text layer: a single word, heavy sans caps (said; shown)
   - Font: Poppins Black, 100 px, white fill (shown)
   - Size on screen does not match 100 px: the word measures about 51 % of the comp's width and its capitals about 22 % of the comp's height (measured, see layout). 100 px capitals in this font would be about 70 px, 6.5 % of 1080, so the word is about 3.4 times larger than the Character panel's 100 px gives. The panel reads 100 px with the layer selected and Transform stays collapsed in every frame, so the cause (a layer scale of about 340 %, or another size) is not shown. Build to the measured size, not to 100 px (measured)
   - Comp: 1920x1080 (shown, the solid dialog later uses comp size), 23.976 fps (shown timeline)
2. Switch on the layer's 3D Layer switch (said; shown — cube icon on, transform gizmo with Z axis in the viewer)
3. Make sure the comp renderer is Advanced 3D (said; shown — Advanced 3D ticked in the viewer's renderer menu)
4. Extrude the text: open Geometry Options and drag Extrusion Depth up from 0 (said "extrude"; shown drag starting at 0)
   - Extrusion Depth: 20.0 (shown)
5. Set Bevel Style to Convex to round the edges (said; shown)
   - Bevel Style: Convex (shown)
   - Bevel Depth: 2.0 (shown; already 2.0 before any change, so left at its default)
   - Hole Bevel Depth: 100.0% (shown; already 100.0%, left at its default)
6. In the layer's Material Assignment group click Add Override and choose All; this adds Front, Bevel, Side and Back slots, each at Default (said; shown)
7. First route, per face: in the timeline, set the Front dropdown under Material Assignment to the rusty-metal .sbsar; only the front faces take the texture (shown — Front set to the material, Bevel/Side/Back at Default, textured fronts in the viewer); that the bevels and sides stay white cannot be seen there, as the straight-on view hides them (inferred from the Default slots)
8. Put Front back to Default (shown — all four slots Default again)
9. Open the Properties panel with the text layer selected; it replaces the right-hand panel's tab (shown "Properties: STYLE" tab; menu path Window > Properties is inferred)
10. In the Properties panel's Material Assignment section, with Front/Bevel/Side/Back listed together, pick the material from the single Material dropdown so every face gets it at once (said; shown dropdown at Default, set to the rusty-metal .sbsar, "Used 12 times")
   - Material: a rusty painted-metal .sbsar (shown)
   - Resolution: 1024 (shown; not touched — inferred)
11. Scale the texture down; the author says this makes it look richer in detail (said; value shown). The frames do not show the feature size shrinking steadily with Scale: at 100 % fine rust bands and small blue lumps, the same layout on every letter; at 48 % almost uniform pale blue with small specks; at 17 % with Randomize Offset large pale-blue areas with rust patches up to about two strokes across. Aim for the look in layout, not the number (measured)
   - Scale: 17%, 17% (linked) (shown)
   - Uniform Tiling: on (shown; already on — inferred)
12. Tick Randomize Offset so each letter samples a different part of the texture (said; shown, timeline row reads Randomize Offset On)
   - Randomize Offset Seed: 0 (shown)
   - Texture Offset: 0%, 0%; Rotation: 0x+0° (shown, untouched)
timing and easing: none given (the technique is static)
variations: Any material from the Substance 3D Community Assets library can be dropped in (said, browsed on screen). Each face slot (Front/Bevel/Side/Back) can take its own material from its timeline dropdown: the front-only version is shown (textured fronts, plain white bevels and sides) before the author reverts it and textures all faces from the Properties panel.
pitfalls: none given
layout: measured against the comp frame, only on frames where the recording's editor has not zoomed the interface (both at 44.7 %, show the word at 48 % and 58 % of the comp, so zoomed frames are not used). The comp's size on screen comes, where the pale backdrop fills the comp at 44.7 % viewer zoom: 1470 x 826 px in the full frame. At (44.8 %, same interface scale as) the word measures 744 x 181 px: about 51 % of the comp's width, capitals about 22 % of its height (measured). At the result frame (viewer 63.3 %) the word is 1128 x 288 px; the interface there is itself enlarged about 1.06 times (Character panel rows 332 px apart against 314), so the comp is about 2200 x 1240 px on screen and the word again about 51 % by 23 % (measured; the extra height is the bevel and extrusion). This is the target size; 100 px type does not give it (step 1). Centred on the comp both ways, assuming the viewer is centred on the comp (inferred).
Everything else in the picture: a plain black background (the comp's own, no layer; measured). Seen straight on through the default camera, no camera layer (viewer label "Active Camera (Default)", shown; inferred that no camera exists). No light layer exists yet, so the shading is After Effects' default lighting (inferred): each letter's rounded rim is lit at its upper left and darker at its lower right, and the sides barely show. The texture on all five letters, every face: pale blue covers about 60 % of the letter area (measured: 59 % of letter pixels are bluish), the rest rust in brown, orange and grey-blue, a different region on each letter (measured). The rust comes in big patches: the largest about two letter strokes across, about 15 % of the word's width, the next ones about 11.5, 11.5 and 10 %, down to about 7 % (proof review's measurement). The letters differ strongly in how much rust they carry: paint per letter from left to right about 67, 83, 56, 47 and 43 % (measured; the review gives 68, 83, 58, 51, 44 %), so the first two letters are mostly paint and the last three about half rust. Rust also runs round the letters' edges, giving each a dark worn outline: only about 41 % of the outer 7 to 10 px band of the letters is paint, against about 65 % inside (measured, outer 8 px band at the result frame's scale; the review gives 41 %)
build notes: comp.renderer = "ADBE Calder" (Advanced 3D; found by the proof build. "ADBE Advanced 3d" is Classic 3D in After Effects 27 and hides Geometry Options); textLayer.threeDLayer = true. Geometry Options live under the text layer as "Geometry Options" (Bevel Style dropdown: None/Angular/Concave/Convex; Bevel Depth; Hole Bevel Depth; Extrusion Depth) and can probably be set by script by display name (inferred). Material Assignment > Add Override and assigning an .sbsar material are new in After Effects 27. Assigning the material (Material Assignment > Add Override > All, then the Material dropdown) and fetching a Substance material cannot be done by script (found by the proof build): they are hand steps in the interface. That hand step was not available in the owner's After Effects: on 2026-11-19, with the 3D text layer selected, the owner found no Material section in the Properties panel (only Layer Transform, Text, Paragraph and Text Animation), so the Substance material could not be applied to 3D text there; the proof build uses a scripted stand-in instead (a tile on the faces). Whether the texture properties (Uniform Tiling, Randomize Offset, Scale) can be set by script once the material is assigned is not known; they appear under Material Assignment > Front in the timeline (shown). The .sbsar must first be imported into the project.
unknowns: Why the owner's After Effects showed no Material section in the Properties panel for 3D text (2026-11-19) when the tutorial's does : a different version or a setup difference, not known. Why the word is about 3.4 times the size 100 px gives (layer scale, a different font size, or something else; not shown). The import of the .sbsar files is not shown — seven materials are already in the project's Material dropdown; the material's own parameters (only Resolution 1024 and Random Seed 0 seen); the lighting in the viewer at this stage (no light layer yet, so After Effects' default lighting — inferred). The result window is short: the view is still shifting and a panel border sits in the crop, and the screen shows a browser.

## Warm-sided metal title: textured faces, plain tinted sides
id: 07-gold-face-plain-sides-look
revision: c21c2d9c
job: reveal-headline; support: light-the-hero
status: unproven
what it does for a beat: A fast restyle of an already-built textured 3D title when you want a warmer, more polished metal read without rebuilding the material: keep the texture only where it matters and let the extruded sides catch light as a tinted metal.
what it looks like: Chunky extruded capital letters on a pale sky-blue background with a dark, soft floor shadow falling towards the camera; the front, bevel and back keep a rusted blue-grey painted-metal texture while the sides become smooth, bright, almost white metal (only a faint warmth is left once the shininess is raised), flashing brightest where the backlight hits the edges.
ingredients:
- Builds on the scene of 01 to 06; this span only changes the existing text layer. So this recipe stands alone, the scene it needs is (figures from those recipes, all shown in their own spans):
  - Text (01, 05): one word, Poppins Black 100 px, layer Scale 472 %, 3D layer, comp renderer Advanced 3D, comp 1920x1080 at 23.976 fps; Geometry Options Extrusion Depth 20, Bevel Style Convex, Bevel Depth 2, Hole Bevel Depth 100 %; Material Assignment > Add Override > All, every face set to one rusty blue-grey painted-metal Substance material (.sbsar), texture Scale 17 %, Uniform Tiling on, Randomize Offset on (seed 0). Any rusted painted-metal material of the same kind will do.
  - Backdrop and floor (02): a 2D comp-size solid #B5E7FC at the bottom of the stack; a duplicate of it switched to 3D, X Rotation 90°, Position 960,721,0, Scale 627 %, Material Options > Accepts Shadows: Only.
  - Environment light (02): X Rotation −25°, Y Rotation keyed 235° at 0 s to 195° at 0:00:04:23 (linear), Intensity 187 %, Casts Shadows On, Shadow Darkness 100 %. This backlight gives the shadow towards the camera and the bright side edges.
  - Parallel light (03, 04): Position 2920,−100,2663.3, Point of Interest 960,540,0, Intensity 216 % (03 sets 407 %, 04 lowers it to 216 %), Casts Shadows Off.
  - Point light (04): Position 456,530,−666.7, Intensity 100 %, Falloff Smooth, Radius 589, Falloff Distance 373, Casts Shadows Off.
  - Letter entrance (05) and camera (06): a 50 mm two-node camera with Depth of Field On, Aperture 30.3, Focus Distance 2343.7, parented to a 3D null whose Z Position goes 0 to 231 over 0 to 0:00:04:23. The result below is at comp time 0:00:04:10, with the letters landed (shown in the timecode of the).
- Advanced 3D text layer, Material Assignment override (Front / Bevel / Side / Back dropdowns) — built-in, After Effects 27; text layer > Material Assignment (shown)
- Material Options > Specular Shininess — built-in; text layer > Material Options (shown)
- Character panel fill colour (Text Color dialog) — built-in (shown)
steps:
1. Start from the finished textured title of technique 01: in the text layer's Material Assignment group the Front, Bevel, Side and Back faces each use the rusted-metal material (shown).
2. Remove the texture from the extruded sides only: set the Side dropdown under Material Assignment back to Default; Front, Bevel and Back keep the material (said; shown).
   - Side: Default (shown)
3. Change the base colour of the text to a pale yellow so the now-untextured sides read as warm metal; the Text Color dialog is open from the Character panel fill swatch (said "yellowish"; shown; how the dialog was opened is inferred from the Character panel swatch changing).
   - Text Color: H 34°, S 32 %, B 100 %, #FFDCAD (shown, dialog still open; applied colour visible in the Character fill swatch)
4. Open Material Options on the text layer and raise Specular Shininess to 100% (said; shown). It read 5% just before the change (shown in a) and was dragged up through 11% and 98% to land at 100%. The viewer does not redraw ("Interactive Render Quality" label) and settles; only then do the sides lose most of their cream tint and turn almost white (measured: bright side pixels about 245,245,224, before the redraw, against about 246,244,241).
   - Specular Shininess: 100% (shown)
   - Other Material Options left as they were: Casts Shadows On, Accepts Shadows On, Accepts Lights On, Ambient 100%, Diffuse 50%, Specular Intensity 50%, Metal 100% (shown)
5. Carry-over: the pale yellow fill and Specular Shininess 100% are not changed again in technique 08 and give that look's rims their warm glint (inferred: no further change seen; fill swatch still pale yellow).
6. Not a step: around the author switches the Parallel Light 1 eye off and it is on again; this is a quick comparison, not part of the look (inferred).
layout: (all measured on the result frame; the viewer picture there spans x 689–2143, y 154–972 at full size, the whole comp seen through 06's camera) word centred horizontally, spanning about 10% to 92% of the picture width (about 82% wide) (measured); cap tops at about 32% and letter bottoms/floor contact at about 67% of the picture height, so letters are about 35% of the picture height (measured). Background flat pale sky blue #B5E7FC (181,231,252) above the floor line (measured; from 02's backdrop). Floor shadow (from 02's environment backlight on the shadow-only floor): falls from the letter bases towards the camera, soft, no hard edge; darkest just under the letters at about 69% of the height, about 33,44,47 (about 0.19 of the sky's brightness), then lightening steadily: about 75,96,105 at 72%, 86,110,119 at 80% and 129,164,179 at the bottom edge (about 0.7 of the sky) (measured). Sides: smooth, untextured, near-white metal, about 246,244,241 at their brightest, brightest on the edges the backlight catches (the right side of the S and the left sides of the L and E) (measured; from steps 2 to 4 with 02's backlight). Front faces: the blue-grey rusted paint of 01, shifted per letter, with the S and T showing the most rust (from 01). No grain or vignette.
timing and easing: none given (no keyframes are set in this span; the existing camera push and letter animation from 05–06 are untouched).
variations: The narrator offers this as one example of how quickly the style can be changed; the colour is described loosely as "yellowish" (said).
pitfalls: none given by the author. On screen, raising Specular Shininess to 100 % makes the sides whiter and less yellow, not more golden, although the narration presents it as the step that gives the gold (shown:). The cream tint comes from the #FFDCAD fill and is strongest while shininess is still 5 %. Judge the result on the near-white sides of the result frame, not on the narration (inferred from the measurements). The viewer redraws about 0.5 to 1 s after a value lands, so a frame taken right after a change shows the old state.
build notes: By script, on the text layer: the Material Assignment group and its Side override are new in After Effects 27 (names exactly as shown: "Material Assignment", "Front", "Bevel", "Side", "Back"; set Side to "Default"); scripting access to these overrides may not exist yet, so plan to do step 2 by hand in the Timeline if the property cannot be found. Fill colour: set via the TextDocument fillColor [1, 0.863, 0.678]. Specular Shininess sits under "Material Options" as the timeline shows it and can be set to 100 by script; find it by its display name, as its match name is not known (walk the group by script to read it).
unknowns: Whether the text colour was changed through the Character panel swatch or another route (only the dialog is seen); the light and floor settings are not shown again in this span, so the figures under ingredients are those last shown in 02 to 06 (the timeline lists the same layers: null, camera, point, parallel and environment lights, the text).

## Hollow chrome outline title: faces hidden, bevels and walls remain
id: 08-outline-only-3d-title
revision: fdb05df9
job: reveal-headline; support: light-the-hero
status: unproven
what it does for a beat: A cut-out, stroke-like 3D title for a sleek or dark mood: the letter faces vanish and only the rounded bevels and the extrusion walls remain, so the word reads as a hollow metal outline standing on a floor.
what it looks like: The same chunky extruded word, now with see-through front and back faces. Each letter is outlined twice by a thin, bright, rounded metal tube (the convex bevel at the front edge and again at the back edge), with the darker, grainy side walls showing between the two tubes inside the hollow letters. First shown on the pale blue background, then on a near-black background where the tubes glint pale silver-gold, with only a thin dark contact line under the letters.
ingredients:
- Continues directly from technique 07's state, itself a variant of 01 (bevelled advanced-3D text with Material Assignment overrides) lit as in 02–04: the text fill is still pale yellow #FFDCAD (Character swatch shown) and Material Options > Specular Shininess is still 100% (set in 07, not changed here: inferred). These two settings give the rims their warm glint; starting from 01's white fill and low shininess will not match.
- So this recipe stands alone, the scene it needs (figures from those recipes, each shown in its own span):
  - Text (01, 05): one word, Poppins Black 100 px, layer Scale 472 %, 3D layer, comp renderer Advanced 3D, comp 1920x1080 at 23.976 fps. Geometry Options: Extrusion Depth 20, Bevel Style Convex, Bevel Depth 2, Hole Bevel Depth 100 % (01). The bevel is what makes the bright tubes: Front and Back Opacity hide only the flat front and back faces, not the bevel, so without a convex bevel the result is flat ribbon walls. Extrusion Depth sets how much grainy wall shows between the two tubes.
  - Floor (02): a 3D comp-size solid, X Rotation 90°, Position 960,721,0, Scale 627 %, Material Options > Accepts Shadows: Only, so only shadows show on it; the 2D backdrop solid below it is replaced or covered by the dark solid of step 5.
  - Parallel light (03, 04): Position 2920,−100,2663.3, Point of Interest 960,540,0, Intensity 216 % (03 sets 407 %, 04 lowers it to 216 %), Casts Shadows Off.
  - Point light (04): Position 456,530,−666.7, Intensity 100 %, Falloff Smooth, Radius 589, Falloff Distance 373, Casts Shadows Off.
  - Environment light (02, retuned in steps 6 and 7 here): X Rotation −25°, Intensity 187 %, Casts Shadows On, Shadow Darkness 100 %.
  - Letter entrance (05) and camera (06): a 50 mm two-node camera with Depth of Field On, Aperture 30.3, Focus Distance 2343.7, parented to a 3D null whose Z Position goes 0 to 231 over 0 to 0:00:04:23. The result is at comp time 0:00:04:10, letters landed (shown in the). The entrance animator from 05 stays on the layer: when the author plays the comp from 0 s right after the still, the outlined letters tumble in as in 05 (shown).
- The lights, floor and camera are not changed in this span apart from steps 6 and 7; the timeline lists null, camera, point, parallel and environment lights, the text, the floor and the dark solid (shown in a).
- Advanced 3D text layer, Material Assignment overrides — built-in, After Effects 27 (shown)
- Text animator properties Front Opacity and Back Opacity — built-in, After Effects 27; Animate > Front > Color > Opacity (shown), then the animator's Add > Property > Back > Color > Opacity (shown)
- Solid layer for the background — built-in (Solid Settings dialog shown)
- Environment Light (Light Options: Environment) — built-in (shown)
steps:
1. Remove every texture from the title: under the text layer's Material Assignment set Front, Bevel, Side and Back all to Default (said; partly done with Bevel, Side and Back on Default; all four Default).
   - Front / Bevel / Side / Back: Default (shown)
2. On the text layer click Animate and choose Front > Color > Opacity; this adds a new animator, Animator 2 (shown), beside the existing Animator 1 (inferred: the letter entrance from 05) holding Front Opacity (said; menu shown; Front Opacity 100% in Animator 2 shown).
3. In that same animator use Add > Property > Back > Color > Opacity to add Back Opacity (said; menu shown).
4. Set both to 0% so the flat front and back faces disappear; the convex bevels at both edges and the side walls are still drawn (said; shown; the bevels' survival measured on the result). The animator's Range Selector 1 is left at its defaults (inferred: it is not opened).
   - Front Opacity: 0% (shown)
   - Back Opacity: 0% (shown)
5. Darken the background: a Solid Settings / Solid Color dialog is used to make a dark grey solid, and the bottom layer is a solid named as a second background; the panel already reads Effect Controls for that solid and the dialog is Solid Settings with "Affect all layers that use this solid", so the solid existed before its colour was set (said "change your background colour"; shown; the bottom layer reads as a new dark solid). The colour first tried is #0E0E0E (shown, dialog open; crop) and then #282828 (shown, dialog still open; crop).
   - Solid colour: #282828 (shown, dialog open). The background in the result frame measures RGB 23,23,23 (#171717) everywhere, inside the letters too, matching neither dialog value, so the final colour is not settled; aim for #171717 (measured on the).
6. On Environment Light 1, click the stopwatch of Y Rotation off, which deletes the keyframes it carried from technique 02; the value stays at 0x+198.5° and the light becomes static (not said; shown in cuts: the keyframe navigator and a keyframe are present, they are gone and the stopwatch is plain).
7. Retune the now-static light so the rims catch light from a better angle: drag Y Rotation from 0x+198.5° down to 0x+120.5° (said "adjust your environment lights rotation"; shown).
   - X Rotation: 0x-25.0° (shown, unchanged)
   - Y Rotation: 0x+120.5°, no keyframes (shown)
   - Intensity: 187% (shown; it was scrubbed down to 142% and 101% and left back at 187%)
   - Casts Shadows: On; Shadow Darkness: 100% (shown)
8. Not a step: the author briefly opens another comp holding a different textured word before returning; nothing there is changed (inferred).
layout: (measured on the result frame, a. There the viewer panel spans x 661–2102, y 360–1120 at full size and the comp, at the same 44.7 % zoom as in 07, runs slightly past the panel, so its edges are not visible.) The word measures x 812–1979, y 574–866 at full size, about 1167 x 292 px (measured). It is the same word at the same comp time and camera as 07's result, where it spans about 10% to 92% of the comp width and its caps run from about 32% to 67% of the comp height (measured on 07's); use those shares. Background flat #171717 (23,23,23), inside the hollow letters too (measured). Outline: on each letter a bright rounded tube at the front edge and another at the back edge, about 5 px wide at full size (about 1.7 % of the letter height) where seen edge-on, brightest pixels about 208,203,191 (pale warm silver) with highlights near white (measured; zoom); between the tubes the side walls show as darker, grainy bands, about 89,85,75 on average (measured), visible inside the counters and on the inner walls of the L and E. Floor: a thin near-black contact line right under the letter bases (about 3 to 6 at y 868), then a faint shadow that rises from about 17 back to the background's 23 within about 25 px below the bases (measured); no long shadow is visible on the dark background. Light: the brightest glints sit on the S's right-hand curve and on the inner walls of the L and E (seen on the result crop), from the environment light at Y 120.5° plus 03's parallel light and 04's point light.
timing and easing: none given. No keyframes on Front/Back Opacity, and the environment light's Y Rotation keyframes from 02 are deleted in step 6, so the light is static in this look (shown).
variations: The background colour and the environment light's rotation should be set to suit your own build (said).
pitfalls: none given
build notes: By script: Material Assignment overrides are new in After Effects 27 and may not be exposed to scripting; set them to Default by hand if needed. The animator: add a Text Animator to the text layer ("ADBE Text Animators") and, if the AE 27 per-face colour properties are scriptable, add the properties shown as "Front Opacity" and "Back Opacity" and set both to 0; otherwise add them by hand via Animate > Front > Color > Opacity and Add > Property > Back > Color > Opacity. Background: comp.layers.addSolid([0.157,0.157,0.157], ...) placed at the bottom. Light: on Environment Light 1 remove all Y Rotation keyframes (while numKeys > 0 removeKey(1)), then set Y Rotation = 120.5 as a static value; Intensity 187. Keep the text fill [1, 0.863, 0.678] and Specular Shininess 100 from 07. Keep 01's Geometry Options (Bevel Style Convex, Bevel Depth 2, Hole Bevel Depth 100, Extrusion Depth 20): the bright tubes are the bevel. The dialog shows #282828 ([0.157,0.157,0.157]) but the result measures #171717; to match the picture use [0.09,0.09,0.09].
unknowns: Whether the dark background is a new solid or the old one recoloured (the layer name changes, so a new solid is likely); which colour was kept (#0E0E0E and #282828 are seen in the dialog, the picture measures #171717); the Range Selector settings of the new animator.

## Two-colour phase bar that draws on segment after segment
id: 01-segmented-progress-bar-draws-in-order
revision: aa3d7518
job: step-through-process; support: show-time
status: proven (accepted 2026-11-21)
what it does for a beat: A process or timeline beat ("first this phase, then that one"): one straight bar split into coloured phases that fill left to right, the second phase starting just as the first slows down, with step pictures lined up underneath.
what it looks like: On a black frame, a thick horizontal bar across the middle 62 % of the width, about seven tenths lime green and the rest pale sky blue, split by a hairline gap. A short white bold label sits above the start of each segment and six cut-out step pictures sit in a row under the bar. The green fills from the left in one second, and the blue continues from the gap.
ingredients:
- Shape layer drawn with the Pen tool (an open two-point path with a stroke, no fill) — built-in
- Trim Paths (shape layer Contents > Add > Trim Paths; menu path inferred, "Trim Paths 1" under the layer's Contents shown) — built-in
- Text layers (Satoshi Black, a free font) — built-in text; font shown
- Six cut-out PNG step pictures (art, not technique)
- Flow (keyframe-easing extension) — paid; only used to apply an S-curve ease, given below as numbers
steps:
1. Comp: 1920 x 1080, black background. The narrator says 24 fps; the project panel shows 23.976 for every comp, so build at 23.976 (the screen wins). The project is 16 bpc. (said 1920 x 1080; shown for 23.976 and 16 bpc, also; black background shown; background colour setting inferred)
2. With the Pen tool, no fill and a stroke, click two points with Shift held to make a straight horizontal line, then centre the layer in the comp. (said; shown)
   - Fill: none (shown)
   - Stroke width: 54 px while drawing (shown), later 60 px (shown, Properties panel "Stroke Width 60"). Use 60.
   - Stroke colour: #BFF06C (shown, the colour dialog opened on the duplicate before it was recoloured, H 82 S 55 B 94)
   - Layer Position 960, 540; Anchor Point 9.1, 0.8 (shown)
   - Path ends at about x 365 and x 1556 in comp pixels (1191 px long, butt caps), centred on y 540 (measured on the result frame; endpoint positions not shown as numbers)
3. Add Trim Paths to the line. Set the first segment: Start 0 %, End 70 %. (said "trim paths"; values: Start 0 shown, End 70 % shown)
4. Duplicate the layer. On the copy's Trim Paths set Start 71 %, End 100 %, so a 1 % gap separates the two segments. (duplicate said; Start 71.0 % shown; End 100 % shown)
   - The author tried 20/25, 22/74, 80/81 and 68/69 before landing on 70/71 (shown). The gap is always 1–5 % of the whole line, so spacing stays even because it is a share of one path. (said)
5. Recolour the copy pale blue. (said "bluish"; shown as the dialog moves through teal values)
   - Typed value: not legible; the dialog's last visible value is #60BFAD and the video then cuts. The rendered bar measures RGB 143, 211, 224 (#8FD3E0) on the result frame; use that as the target. (measured; typed value unknown)
6. Add two labels above the segments: Satoshi, Black weight, 40.9 px, tracking −95, fill #F3F3F3, left aligned, anchor at 0,0. (font said as "otoshi", screen reads Satoshi: shown; fill F3F3F3 shown; left alignment said)
   - Label 1 position 366.6, 493 (shown); label 2 position 1212.1, 493 (shown) — each starts a few pixels right of its segment's left end, baseline 15 px above the bar.
7. Import six cut-out PNG step pictures, scale each so they look the same size (their sources differ in size), and line them up in a row under the bar, numbered left to right; the last two sit under the blue segment. (said; shown)
   - Scales used: 26, 14, 7, 7, 8, 7 % for pictures 1–6 (shown); these depend only on the source images' sizes, so aim for the sizes in `layout`, not the percentages.
   - The 70/71 split was chosen after the pictures were placed, so the gap falls between picture 4 and picture 5. (said; shown)
8. Animate the first segment: keyframe Trim Paths End 0 % at frame 0 and 70 % at frame 24 (1 s). (said "about one second"; keys shown crop)
9. Animate the second segment: keyframe its End 71 % (equal to its Start, so nothing shows) to 100 %, over 24 frames. (71 said and shown at time 0; 100 % shown)
10. Ease all four keys with an S-curve: cubic-bezier 0.88, 0.14, 0.12, 0.86 (a saved curve in Flow). (ease said by its preset name; the numbers shown)
    - In After Effects terms (converted, inferred): every key Influence 88 %; speed at each key = 0.159 x the average speed of the move. First segment: speed 11.1 %/s at both keys; second segment: 4.6 %/s.
11. Slide the second segment's two keys earlier so it starts as the first is slowing: first segment 0–24 f, second segment 20–44 f. (said "as soon as it starts to slow"; frames read from key positions, ±1 frame)
layout: Measured on the settled result frame (comp 1920 x 1080, calibrated on the picture's own borders: 1804 x 1015 px in the recording = 1920 x 1080). measured: the bar runs from x 365 to x 1556 (19.0 % to 81.0 % of the width, 62 % of the width long), centred on y 540 (50 %), thickness 61 px (5.7 % of the height). Green segment 365–1199.5 (70 % of the bar); gap 10.6 px; blue 1210–1556. Labels: baseline y 494 (45.7 % of the height), cap-plus-ascender height 31–33 px (about 3 % of the height), the longer word 180 px wide (9.4 % of the width); bottom of the labels 15 px above the bar's top edge. Step pictures: six in a row, centres at 22.9, 33.1, 43.7, 55.9, 67.4 and 78.0 % of the width, centred about y 675–684 (62.5–63.3 % of the height); heights 103–144 px (9.6–13.3 % of the height), widths 85–160 px; their tops 32–60 px below the bar's bottom edge; the row starts 15 px inside the bar's left end and ends 16 px inside its right end. Background pure black (0, 0, 0), no grain, no vignette, no shadows except a soft dark shadow baked into one picture's PNG (a packaging cut-out). Colours: green renders 188, 237, 101; blue renders 143, 211, 224; labels near white. The labels' slide-up comes from recipe 02 (they rise 61 px from behind their segment, inverted track matte, keys 10–22 f and 32–44 f, ease cubic-bezier 0.04, 0.47, 0.53, 0.93). The pictures' pop comes from recipe 03 (scale 0 to full over 12 frames, same S-curve as here, a bounce expression with about 2.5 % overshoot, starting at 22 f and every 10 frames after). For this recipe alone, the labels and pictures simply sit at their final positions. Motion: both segments fill from their left end towards the right. The green's leading edge (with picture lag, ±1 frame) is at x 370 at frame 1, 547 at frame 10, 947 at frame 13 (70 % of its run; frame 12, the half-way point, is a dropped recording frame), 1164 at frame 20 (95 %); the blue appears at frame 20 and reaches the bar's right end by about frame 43.
timing and easing: Segment 1 Trim End 0→70 % at 0–24 f; segment 2 Trim End 71→100 % at 20–44 f (24 f each, 4 frames overlap). Ease cubic-bezier(0.88, 0.14, 0.12, 0.86) on all keys: a strong S, the middle about 7 times the average speed. Measured play: about real time (the step pictures start 10 recording frames apart for keys 10 comp frames apart). Motion blur off: the motion-blur switch column is empty for every layer (shown).
variations: One long segment is fine; any number of segments by duplicating and setting Start/End percentages with a small gap; labels may sit above the bar or inside it. (said)
pitfalls: Key the second segment's End from its own Start value (71), not from 0, or it draws in behind the first segment. (said)
build notes: Shape layer contents: "ADBE Vector Group" > "ADBE Vector Shape - Group" (path with two vertices), "ADBE Vector Graphic - Stroke" (Stroke Width 60, Line Cap butt), then "ADBE Vector Filter - Trim" at the layer's Contents level (Start "ADBE Vector Trim Start", End "ADBE Vector Trim End"). Ease by script: `prop.setTemporalEaseAtKey(k, [new KeyframeEase(speed, 88)], [new KeyframeEase(speed, 88)])` with the speeds in step 10. Text: font PostScript name for Satoshi Black is likely "Satoshi-Black" (inferred); tracking −95, fontSize 40.9, justification LEFT_JUSTIFY. The pictures are any six cut-out PNGs of a process; scale each to the measured heights.
unknowns: The blue's typed colour value (only its render is measured). The comp's background colour setting and duration (the ruler runs to about 15 s; preview stops at 4:00, work area inferred). The exact path vertex coordinates (only their rendered ends are measured).

## Labels that rise out of their own bar segment
id: 02-labels-rise-from-behind-the-bar
revision: 2d62f2fa
job: step-through-process; support: reveal-headline
status: proven (accepted 2026-11-21)
what it does for a beat: Names each phase of a progress bar as that phase fills: the word slides up out of the bar as if it was tucked behind it, timed to its segment.
what it looks like: Above a thick two-colour bar on black, a white bold word pops up out of the green segment's top edge and settles just above it; about a second later a second word rises out of the blue segment the same way. Nothing of either word shows inside the bar.
ingredients:
- Text layers — built-in
- Track matte, Alpha Inverted, set to the bar segment's shape layer (the Track Matte column's pick whip / menu, invert switch) — built-in; shown
- Flow (keyframe-easing extension) — paid; only used to apply an ease, given below as numbers
- The segmented bar from recipe 01 (figures below so this stands alone)
steps:
1. Start from the phase bar (recipe 01): 1920 x 1080 comp at 23.976 fps, black. One straight 60 px stroke from x 365 to x 1556 at y 540, duplicated: copy A Trim Paths Start 0 / End 70 % in #BFF06C, End keyed 0→70 % over frames 0–24; copy B Start 71 / End 100 % in a pale blue rendering #8FD3E0, End keyed 71→100 % over frames 20–44; all keys eased cubic-bezier 0.88, 0.14, 0.12, 0.86 (After Effects: Influence 88 %, speed 0.159 x the average speed). (from recipe 01, where each value is cited)
2. Labels (recipe 01): Satoshi Black 40.9 px, tracking −95, fill #F3F3F3, left aligned, anchor 0,0. Label A over copy A at final position 366.6, 493; label B over copy B at 1212.1, 493. (shown)
3. On each label key Position: final value at a later key, and 12 frames earlier the same x with y 554, i.e. 61 px lower, which puts the whole word inside the bar. (12 frames said; 554 shown at time 0; 493 shown)
   - The author first keyed 2:12 → 3:00 (shown), then moved the keys during staggering (step 6).
4. Ease both keys of each label with cubic-bezier 0.04, 0.47, 0.53, 0.93 (a saved "fast in" curve in Flow: very fast start, long slow settle). (said as "fast end" preset, the screen shows "Fast In" and the numbers: shown)
   - In After Effects terms (converted, inferred): outgoing key Influence 4 %, speed 11.75 x the average (about 1430 px/s for a 61 px move in 12 frames); incoming key Influence 47 %, speed 0.149 x the average (about 18 px/s).
5. Set each label's track matte to its own segment layer (label A → copy A, label B → copy B) and switch the matte to inverted, so the word is hidden wherever the bar is drawn. Turn the segment layers' visibility back on, since assigning a matte hides them. (said; matte assignment by pick whip shown; both labels on "Alpha Inverted" with the invert switch lit shown)
6. Trim each label's in-point to its first key, then slide the labels in time so each rises as its segment fills: label A keys at frames 10–22 (in-point 10), label B keys at 32–44 (in-point 32). (trim said; frames read from key positions and layer bars, ±1 frame)
layout: Measured on the settled result frame (comp 1920 x 1080 calibrated on the picture's borders, 1804 x 1015 px in the recording). measured: bar from x 365 to 1556 (19–81 % of the width) at y 509–570 (thickness 5.7 % of the height); label baselines at y 494 (45.7 % of the height), 15 px above the bar's top edge; cap-plus-ascender height about 31–33 px (3 % of the height); label A 180 px wide starting at x 369, label B 177 px wide starting at x 1213 (each about 4 px right of its segment's left end). The rise (61 px, 5.6 % of the height) equals the bar's thickness, so at the first key the word's top (y about 523) is inside the bar and the word is fully masked. The rest of the picture (six cut-out step pictures in a row below the bar, centres at 22.9–78.0 % of the width, about 63 % of the height, 9.6–13.3 % of the height tall) belongs to recipes 01 and 03; it does not affect this effect. Background pure black. Motion, measured on played frames (comp frame = recording frame − 12855, ±1): label A starts to show at frame 11, one frame after its first key, as a sliver along the bar's top edge (top y 504) as soon as its top clears the bar; its top is at y 490 at frame 13, then 484 at 14, 476 at 16, 469 at 18, 465 at 20, 462 at 22 and holds; it is cut off along the bar's top edge (y about 506) while rising. Label B first shows at frame 34 (top 496) and settles at 463 by frame 43. Both rise straight up, no horizontal drift, no fade. Over the green's fill, label A appears when the green front is near x 950 (half its run) and label B when the blue front is past the word.
timing and easing: Label A Position y 554→493 at frames 10–22; label B the same at frames 32–44 (12 frames each, 22 frames apart). Ease cubic-bezier(0.04, 0.47, 0.53, 0.93): about 55 % of the rise in the first 3 frames, the rest settling. The bar segments draw at 0–24 f and 20–44 f. Motion blur off: the switch column is empty on both labels and both bar layers (shown).
variations: Instead of a matte, the labels can sit underneath the bar layers in the stack so the bar covers them. (said)
pitfalls: Without the invert the word shows only inside the bar, the reverse of what is wanted. (said)
build notes: `textLayer.setTrackMatte(segmentLayer, TrackMatteType.ALPHA_INVERTED)` (After Effects 2023 and later; it leaves the matte layer visible, which is what is wanted). In older versions place the label directly under a duplicate of the segment and set trackMatteType = ALPHA_INVERTED. Position is spatial: one KeyframeEase per key side, e.g. out `[new KeyframeEase(1430, 4)]` on the first key, in `[new KeyframeEase(18, 47)]` on the second; set the layer's inPoint to the first key time. Since the matte is the trimmed stroke, the mask grows with the fill: a word over a part of its segment not yet drawn would show early, so time each label after its segment's front has passed the word.
unknowns: Whether After Effects' own ease would be re-tuned by Flow for a spatial property (the conversion in step 4 is inferred).

## Step pictures that pop in one after another with a small bounce
id: 03-step-icons-pop-with-bounce-in-sequence
revision: 326c36ad
job: step-through-process; support: list-items
status: proven (accepted 2026-11-21)
what it does for a beat: Brings in a row of step pictures under a timeline one by one, each growing from nothing with a slight overshoot and settle, so the eye walks the process left to right.
what it looks like: Under a lime-and-blue phase bar on black, six cut-out pictures of a process appear left to right, each growing from a point at its centre to full size in half a second, swelling a few percent past full size and settling back.
ingredients:
- Scale keyframes on each picture layer — built-in
- An "inertial bounce" expression on Scale (a widely shared expression; only its first two lines are on screen) — built-in expressions
- Flow (keyframe-easing extension) — paid; only used to apply the ease, given below as numbers
- Motion Tools (free extension), Sequence with offset — only used to stagger; given below as frame offsets
- Six cut-out PNG step pictures (art, not technique)
steps:
1. Start from the phase-bar layout (recipe 01): 1920 x 1080 comp at 23.976 fps (narrator says 24; screen shows 23.976), black. A 60 px stroke from x 365 to 1556 at y 540, split by Trim Paths into a lime segment (#BFF06C, 0–70 %) and a pale blue one (renders #8FD3E0, 71–100 %), drawing on at frames 0–24 and 20–44. Two white labels rise above the segments (recipe 02, frames 10–22 and 32–44). (from recipes 01 and 02, where each value is cited)
2. Place six cut-out pictures in a row under the bar, each scaled so they look alike in size, anchor at the picture's centre (default). (said in recipe 01's span; scales 26, 14, 7, 7, 8, 7 % shown; centre anchor inferred from the measured growth staying centred)
3. Select all six, key Scale at their full size, and 12 frames earlier key Scale 0 %. (said "12 frame animation"; 0 % shown; full values shown)
4. Ease all Scale keys with cubic-bezier 0.88, 0.14, 0.12, 0.86 (the same S-curve as the bar). (said by its preset name; numbers shown)
   - In After Effects terms (converted, inferred): Influence 88 % on both keys, speed 0.159 x the average speed, i.e. 0.159 x (full scale ÷ 0.5 s). For a picture at 26 %: 8.3 %/s; at 7 %: 2.2 %/s.
5. Alt/Option-click Scale's stopwatch on one picture and paste the bounce expression; then right-click Scale > Copy Expression Only and paste it onto the other five. (said; the expression's first lines shown; that all six bounce is shown by the played frames, see layout)
   - Shown lines: `amp = .1;` and `freq = 2.0;` (shown)
   - The rest is not on screen. The standard form of this expression, consistent with the measured bounce (inferred, decay 2.0 inferred from the measured overshoot ratio):
     ```
     amp = .1;
     freq = 2.0;
     decay = 2.0;
     n = 0;
     if (numKeys > 0){ n = nearestKey(time).index; if (key(n).time > time){ n--; } }
     if (n == 0){ t = 0; } else { t = time - key(n).time; }
     if (n > 0 && t < 1){
       v = velocityAtTime(key(n).time - thisComp.frameDuration/10);
       value + v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t);
     } else { value; }
     ```
6. Stagger the six so the leftmost starts first and each next one 10 frames later (Motion Tools: offset 10, step 1, Sequence with the top layer first), then slide the whole group earlier. (offset 10 said and shown; still shows 1 with the cursor in the field; order said)
   - Resulting keys: picture 1 frames 22–34, picture 2 32–44, picture 3 42–54, picture 4 52–64, picture 5 62–74, picture 6 72–84. (read from key positions, ±1 frame)
layout: Measured on the settled result frame (comp 1920 x 1080 calibrated on the picture's borders, 1804 x 1015 px in the recording). measured: six pictures with centres at x 440, 635, 838, 1074, 1294, 1497 (22.9, 33.1, 43.7, 55.9, 67.4, 78.0 % of the width), centred about y 673–684 (62.5–63.3 % of the height); heights 131, 103, 144, 139, 129, 134 px (9.6–13.3 % of the height), widths 119, 104, 93, 160, 128, 85 px; their tops 32–60 px below the bar's bottom edge (y 570). The row spans x 380–1540, just inside the bar's ends (365–1556); the last two sit under the blue segment. The bar (thickness 5.7 % of the height, 62 % of the width, centred) and the two labels (baselines at 45.7 % of the height, about 3 % of the height tall) come from recipes 01 and 02. Background pure black; the only shadow is one baked into a packaging cut-out's PNG. Motion, measured on played frames (comp frame = recording frame − 12855, ±1; the preview plays at about real time, the pictures starting 10 recording frames apart): each picture grows about its own centre (picture 3's centre holds within 3 px at x 835–838, y 674–676). Growth for picture 1: 3 % of its height at 2 frames in, 20 % at 5, 49 % at 6, 77 % at 7, 87 % at 8, 92 % at 9, 98 % at 11, 100 % at 12. Bounce: peak overshoot about +2.5 % of the final size (picture 3: 148 against 144 px; picture 4: 164 against 160 px wide; picture 6: 137 against 134 px tall) 1–3 frames after the last key; an undershoot of about −1.5 % around 7 frames after; a second swell of about +1 % around 12–14 frames after; settled within about 16 frames. The period (about 12 frames, 0.5 s) matches freq 2. The overshoot is proportional to the speed at the last key: with this ease that speed is only 0.159 of the average, which is why the bounce is small; a different ease changes it (predicted from the expression with decay 2: +2.5 %, −1.5 %, +0.9 % at 3, 9 and 15 frames, matching the measurement).
timing and easing: Scale 0 → full over 12 frames per picture, pictures 10 frames apart, first at frame 22 (as the lime segment finishes at 24), last settled by about frame 100. Ease cubic-bezier(0.88, 0.14, 0.12, 0.86) plus the bounce expression (amp 0.1, freq 2, decay 2 inferred). Motion blur off: the switch column is empty for all six picture layers (shown).
variations: none given
pitfalls: Sequence direction matters: the layer order sets which picture comes first, so put the first step on top. (said)
build notes: Scale keys by script: `scale.setValueAtTime(t0, [0,0,0]); scale.setValueAtTime(t0 + 12*fd, [s,s,100])` (2D layers still take three values); ease with `scale.setTemporalEaseAtKey(k, [e,e,e], [e,e,e])` where `e = new KeyframeEase(0.159*s/0.5005, 88)` (one ease per dimension). Set `scale.expression` to the text in step 5. Stagger by adding 10 frames × index to each layer's key times (Motion Tools not needed). The pictures are any six cut-out PNGs of a process, scaled to the measured heights.
unknowns: The expression's lines after `freq = 2.0;` (form and decay 2.0 inferred from the measured overshoot). The pictures' exact positions as typed values (only measured).

## Overshoot bounce on a word's drop-in, with a second word staggered behind it
id: 01-bounce-keyframes-word-stagger
revision: d073f30e
job: reveal-headline; support: add-impact
status: proven (accepted 2026-11-25)
variant of: 03-step-icons-pop-with-bounce-in-sequence
differs: Shared: both put an inertial-bounce expression on an animated property of several layers whose keys are eased, so each layer overshoots and settles after its last key, and both bring the layers in one after another by offsetting their keys in time; the parent says the size of the overshoot follows the speed at the last key, which here step 6 sets with the raised handle. Differences: here the expression is on Position and the words drop in from above; in the parent it is on Scale and the pictures grow from 0 % (shown). Here the expression text is the author's pinned comment, with amp 0.06, freq 1.8, decay 5 and a guard for the first key; in the parent only the first two lines are on screen (amp = .1, freq = 2.0) and the parent infers the rest, including decay 2.0. Here the ease is F9 Easy Ease followed by lifting the incoming handle in the Graph Editor to about 1,350 px/s (about 0.3 x the average speed, inferred), with the move over 3 to 4 frames; in the parent the ease is the cubic-bezier 0.88, 0.14, 0.12, 0.86 set by a paid easing extension (the parent converts it, inferred, to influence 88 % with arrival speed 0.159 x average) over 12 frames. Here the stagger is one frame between the pair, done by dragging copied keys, with a first word that also exits through the bottom with three further keys; in the parent six pictures start 10 frames apart (sequenced with an offset helper, shown) and none exits. Here Motion Blur is switched on (said; the switch itself is not shown); in the parent it is off (the switch column is empty, shown). Here the items are point-text words in one style; in the parent they are six cut-out PNG pictures of a process.
what it does for a beat: Reach for it when a title or intro line needs words that snap in quickly, spring slightly past their rest spot, and swap out for the next word without a gap. It is a cheap way to get a lively, smooth text intro with only a few keys.
what it looks like: Bold dark-grey sans-serif words on a pale grey, flat ground. A word drops fast from near the top of the frame to the middle, wobbles once or twice and settles; later it falls out through the bottom while the next word is already dropping in. With two words the second follows the first by one frame, so the pair reads as one smooth line. Motion blur smears the letters vertically while they move.

ingredients:
- Type tool, one point-text layer per word — built-in
- Expression on Position (overshoot that reads the arriving speed of the key before it) — built-in expression; the author supplies it in a pinned comment (full text under build notes)
- Keyframe Position + Easy Ease (F9) + Graph Editor speed graph — built-in; F9 is said, Graph Editor is shown
- Motion Blur layer switch (and comp switch) — built-in; named by the narrator, the switch itself is not shown
- Layer duplication, U (show keyed properties), in-point trim — built-in; said, no menu shown
- A bezier-curve helper panel is open in every frame (a curve box reading 0.33, 0.00, 0.00, 1.00, a smooth-looking curve preset highlighted) — paid third-party; whether it was used on these keys is not said or shown (see unknowns)

steps:
1. Start from a pale grey 1920×1080 comp (its creation is not shown; inferred from the picture), with the Type tool, click and type one word in a bold sans-serif at about 103 px, dark grey fill, no stroke (said: type tool, word; shown : 103.2 px, Bold, Fill on, Stroke off; fill and ground colours inferred from pixels).
   - Comp size: 1920×1080 (inferred: the centred position reads 960,540)
   - Ground colour: about 242 on all three channels (measured)
2. Re-centre the text layer so its anchor sits in the middle of the word, and the layer sits at frame centre (said "recenter the layer"; shown anchor −0.6, −36.3, which is the middle of the glyph block; the command used is inferred, for example Align or Pan Behind).
   - Position at rest: 960, 540 (shown)
3. Paste the bounce expression onto Position: press P, Alt-click the Position stopwatch, paste (said). Expression text: see build notes (said, pinned comment). The layer's position field turns red once an expression is on (shown).
4. Set up the entrance with two keys (said). First key at the layer's start, where Position y is moved well above rest; second key a few frames later at rest. Order as spoken (said, 0:47.9-0:55.9): set the first key at the start, move forward 3 or 4 frames, then change Y at the start. The first key is made at frame 0 at rest, 960,540 (shown : one key at 0f, playhead 0;00;00;00). Which frame the second (540) key was created at is not visible; that it ends up as a rest key at frame 3 or 4 is inferred.
   - Second key: 3 to 4 frames after the first (said "three or four"; shown playhead on the second key at 0;03, graph label 03f)
   - Second key value: 960, 540 (shown as the reference value)
   - First key value: dragged from 540 up to 375, then 97 (shown). Later frames read 102 (shown), so the author nudged it; either lands the word a little under the top edge (inferred: about 9–10 % of picture height from the top).
5. Select both keys and press F9 (Easy Ease) (said). Open the Graph Editor and fit the graph (said). The speed graph then shows a bell that falls to zero at the second key (shown). The bounce is dead at that point, because the expression takes its swing size from the speed the word has on arrival (said that it stops working, frames in motion; the cause is inferred from the expression).
6. In the Graph Editor, select the second key and drag its incoming handle left to lengthen it, then drag it upward so the speed at the second key is above zero (said both moves). On the way the handle passes a high setting, about 4,650 px/s (shown), a stronger bounce with a softer landing, as the author says of any raised handle (said); that this setting is too high is inferred from the later, lower reading, not stated.
   - Final speed at the arrival key: about 1,350 px/s (shown : handle y≈913 where the axis reads 1000 at y≈923 and 2000 at y≈893), about 0.3 × the average speed over the move (average about 4,380 px/s, 438 px in 3 frames; inferred from those two numbers).
   - Incoming influence at key 2: about 50 % of the 3-frame segment (measured; inferred)
   - Outgoing influence at key 1: about 16 % (measured : 21 px of 131; inferred)
7. Judge by eye how high to lift the handle: higher gives a stronger bounce but a softer landing impact (said). The author settles on a low point, "the sweet spot", at about 1,350 px/s (said at 1:41; shown after the graph is closed). Close the Graph Editor.
8. Trim the layer start by one frame (said "trim it by one frame"; direction shown : the first word's bar starts about 1 frame after its first key, bar edge x≈71 against key x≈48 at 25 px per frame, so the in-point moved later and the frame-0 key sits before the bar; the next word's bar likewise starts a frame after its first key; in the 1920-wide frame the gap is about 10 px, about 1 frame). Switch on Motion Blur (said only as "turn on the motion blur"; the layer switch and the comp switch are inferred, neither is shown).
9. Add the exit. With the playhead where the bounce has settled, set a Position key at rest (said); go forward and lift the word slightly (said "a little bit, not a lot"); go forward again and drag it down off the bottom (said; shown y 764 mid-drag, final readings 1290.4 and 1272.8; these two figures are values read at different playhead times, not one setting). Select the three keys and press F9 (said).
   - Key times on the first word's layer, read from the timeline (25.4 px per frame at full size): about 0, 3, 25, 30, 34 f (measured ruler: 0f at x 47, 25f at 681, 30f at 808, 35f at 935, 25.4 px per frame at full size)
   - Lift: a small lift, height not given. 535.4 is read by the text reader (a blurred transition frame, unreadable on screen) and 543.3 at 2:09.6, so neither is shown; see unknowns.
10. Play and adjust the three exit keys by eye (said "play around with the key frames").
11. First duplicate (the left word): duplicate the first word's layer, press U to reveal the keys, delete the three exit keys on the copy, and slide the copy's entrance keys so it starts as the first word falls out (said; final offsets in step 13). Change the copy's text to a different word (said "swap it with something different"; shows the copy with an auto-numbered name). Put the playhead on one of its keys, select both of its keys and drag them left in X, so the rest X goes 960 -> 726 -> 688 (said "select both of them and drag it to the left", 2:41.0; 726 shown in the 2:41.0 readout, 688 in the 2:44.3 readout).
12. Second duplicate (the right word): duplicate that left-hand copy (said, 2:44.3), press U (said), select its entrance keys and drag them to the right in X (said "this time ... to the right"). Replace its word with a third word (said, 2:51.2). Its rest X reads 1073 at 2:53.2, then 1085.9 after adjusting (shown). Result: three layers, the first word (keeps the exit, falls out through the bottom, rest X 960), the left word (rest X 688) and the right word (rest X 1085.9). The Position expression stays on all three (shown).
   - Rest X for the left word: 688; for the right word: 1085.9 (shown properties panel and layer rows)
   - What those two numbers achieve, for other words: the pair reads as one centred title line, one ordinary word space apart. On the result frame the left word's ink spans about 581–795 px and the right word's about 832–1343 px of the 1920-wide comp, a gap of about 37 px (about 0.36 of the 103 px type size) with the line's centre at about 962 px, the frame's centre (measured on the result frame; the rule is our reading, inferred). With other words, place them by that rule (ink gap about 0.36 of the type size, line centred), not by 688 and 1085.9.
   - All rest at y 540 (inferred; shown text centred vertically)
13. Offset the right word's keys one frame later than the left word's (said "to the right by one frame"; measured : the left word has keys at 32 and 35 f, the right word at 33 and 36 f; ruler 25.4 px per frame).
14. Preview (said). The result frame shows the word pair at rest with a neat dark line (shown).

layout:
- Comp is 1920×1080 (inferred from the layer centre at 960,540). At the picture runs from x 930 to 2850 and y 270 to 1350 of the full-size frame (measured; edges of the pale comp against the dark panel).
- Rest line of the pair: about 39.9 % of the picture width wide (measured, 383 of 960 px in the small frame), centred at about 50 % across and 50.4 % down (measured). Letter height: capital T about 6.9 % of the picture height (measured; matches 103 px type at 1080).
- Text colour: near black with a slight grey cast, about 34 on each channel (read by eye, not sampled; inferred). Ground: flat, no vignette or grain visible (measured: sampled 242, 242, 242 at one spot).
- Every word in the example is styled alike: same face, same size, same colour. The example has three word layers: a first word that falls through the bottom, then a pair side by side (shown). In the example the bounce layers are all the same layer type, with one Position expression each.
- Bounce size from the expression's numbers (inferred): swing at the arrival key = arrival speed × 0.06, so with about 1,350 px/s about 80 px; the first swing peaks about 0.14 s after the key at about half that, about 40 px (about 4 % of picture height) below rest, then back above it; one wobble lasts about 0.56 s (about 17 frames) and the size has fallen to a few percent by then. Check against the picture: (comp time 1;06) the pair sits 30 px below rest (position field 570.1 against 540), and a sheet shows offsets of about 40–50 comp px. A 4,650 px/s build would overshoot about 3.5 times too far.
- Direction: the first word comes from above and drops to the middle; it falls down out of the bottom on exit (shown with the start key above rest, with exit values above 1080). The overshoot goes below rest first (inferred from the sign of the speed).
- Motion blur: seen only while moving; the letters are smeared vertically, glyph edges run about 20–26 px beyond a letter's own top and bottom in comp pixels (measured). The entrance's speed curve peaks above about 5,000 px/s (about 167 px per frame) mid-move, but the speed is not known, so no shutter angle can be derived from it; start at the default 180° and compare (inferred). The peak speed, not the arrival speed, sets the smear.
- The result frame is one still at rest, so smear and bounce are not visible in it; the preview loop around it is described under result.

timing and easing: Entrance: two keys 3–4 frames apart (said), easy ease with the incoming handle at the second key raised so arrival speed is above zero, final about 1,350 px/s (said; shown). Exit: from the settled position, hold, then a small lift, then a drop through the bottom, three keys with easy ease (said F9); the five-key layout on the first word's layer is about 0, 3, 25, 30, 34 frames (measured). The pair's keys sit at 32 and 35 f (first) and 33 and 36 f (second). Two-word stagger: one frame (said, measured). Bounce numbers from the expression: amplitude 0.06, 1.8 cycles a second, decay 5 (said pinned comment; screen shows the expression is on Position).

variations: The sweet spot of the handle height is a taste call: higher gives a stronger bounce but softer impact (said). The same set-up works on objects and characters, not only words (said). Two or more words can be offset by a frame (said).

pitfalls: With a plain easy ease, the bounce stops, because the speed at the end of the move is zero (said, shown where the graph falls to zero at the second key). Trim the layer start by one frame so motion blur is already on at the first visible frame (said).


build notes: In After Effects, add a Position expression to each text layer (Alt-click the stopwatch). The pinned expression, copied word for word from the author's pinned comment (the description holds only an advert link):

```
n = 0;
if (numKeys > 0) {
  n = nearestKey(time).index;
  if (key(n).time > time) { n--; }
}
t = (n == 0) ? 0 : time - key(n).time;
if (n > 0) {
  v = velocityAtTime(key(n).time - thisComp.frameDuration / 10);
  amp = 0.06; freq = 1.8; decay = 5;
  value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t);
} else { value; }
```

(said, pinned comment). By script: `layer.property("Position").setValueAtTime(...)`, then `setTemporalEaseAtKey(k, [new KeyframeEase(speed, influence)], [new KeyframeEase(speed, influence)])`; Easy Ease is influence 33.33 with speed 0, and the raised handle is a non-zero speed on the incoming ease of the second key (units are px/s; use about 1,350 with influence about 50 as a start, inferred). Set `layer.motionBlur = true` and `comp.motionBlur = true`. Duplicate with `layer.duplicate()`, delete keys with `removeKey`. Position expressions need the keys to exist; with only one key the expression returns plain value. The curve-helper panel is a third-party panel and cannot be scripted from here. In-point trim: `layer.inPoint = layer.inPoint + comp.frameDuration` (inferred direction).

unknowns:
- Whether the bezier helper panel's smooth-looking curve (0.33, 0.00, 0.00, 1.00) was applied to these keys: it is highlighted on screen from the first frames but the narrator names only F9 (Easy Ease) and handle dragging.
- Text and ground colour values as typed in the app (only read from pixels).
- Font size is shown as 103.2 px; the name of the typeface is a paid-font name shown in the Character panel (not copied here).
- The exact final handle influence (read from the graph only; the speed of about 1,350 px/s is read).
- The final y value of the exit key (1272.8 and 1290.4 appear at different playhead times) and the exact lift height (535.4 and 543.3 are text-reader readings only; shows 960.0,540.0 on the 25f key).
- Whether the comp's Motion Blur switch and the shutter angle were set (not shown); the shutter, speed and smear cannot be tied together from one frame.
- Whether the played preview at the result window is the final pair or the first word alone: the preview time display held at 1;21 while the picture changed, and the viewer shows both. Only the crop's position, which held from 186.0 on four cuts, is measured.

## Overshoot-bounce pop-in for an icon, with a letter-by-letter text rise
id: 02-bounce-expression-pop-in
revision: fb747e70
job: add-impact
status: proven (accepted 2026-11-26)
variant of: 03-step-icons-pop-with-bounce-in-sequence
differs: Shared: both put an inertial-bounce expression on Scale, over Scale keys that grow the layer from 0 %, so it overshoots and rings after its last key; both stagger their layers in time (the parent six pictures, here the letters of one word). Differences: here the expression's amp is 0.04 and freq 1.8 (shown), decay 3 and time_max 3 come from the pinned comment (said); in the parent amp = .1 and freq = 2.0 are shown and it infers the rest, including decay 2.0. Here the expression arrives by a click on a Bounce button of the author's script panel (shown), after the narrator speaks of pasting; in the parent it is pasted, then copied to the other five layers (said). Here one icon takes the bounce, keyed 0 to 42 % over about 4 frames (frame 11 to 15, shown) with no ease named; in the parent six pictures take it, 0 to full size over 12 frames with the cubic-bezier 0.88, 0.14, 0.12, 0.86 ease. Here the layers are parented to a button shape layer that flies in; the parent's pictures sit under a phase bar and are not parented. Here a text animator (Position 0,50 and Opacity 0 % with an Expression Selector based on Characters, shown) makes the letters of "Upload" rise one after another, which the parent does not have; the parent staggers whole layers 10 frames apart with an offset helper (shown), here no layers are offset. Here Motion Blur is switched on (said at 7:12.8; switches visible), with some scale animations left without it on purpose; in the parent it is off (switch column empty, shown). Here the bounce serves a button's icon and label; the parent's serves a row of process pictures.
what it does for a beat: Reach for it when a button, icon or label should land with a springy settle instead of a flat scale-up, and when its words should rise in one letter after another.
what it looks like: A red rounded button (already tilted and flying in) carries a small white upload arrow and the word "Upload". The arrow pops from nothing to its size and wobbles once or twice before settling; the letters rise about 50 px from below, faded, one after the other from left to right.
ingredients:
- Scale keyframes on the icon layer — built-in
- Bounce expression on Scale (amp 0.04, freq 1.8, decay 3, max 3 s; the screen shows amp and freq, decay and the rest come from the pinned comment) — said (pinned comment); the Scale stopwatch is Alt-clicked (said) to open the expression box, and the text then arrives by a click on a one-click bounce button in the author's own script panel (shown), not by pasting
- Text animator (Animate > Position + Opacity) with an Expression Selector (Based On: Characters) — built-in; Animate arrow in the text layer's Text group (said)
- Expression for the selector's Amount — said (pinned comment, a text-bounce expression); the screen shows it being created by a one-click script-panel preset (shown), see unknowns for which one ran
- Motion Blur switch on the layers and the comp switch — built-in
steps:
1. Start with the button shape layer already animated in, with the icon layer and the text layer both parented to it (shown : both have "3. Shape Layer 1" as parent). (shown)
2. Select the icon layer, press S for Scale and set a keyframe (said). Value at the key: 42 % (shown). The key sits at frame 11 at first.
3. Drag the key out later, then add a first key at frame 11 with Scale 0 % so the icon grows from nothing to 42 %. (said "drag this out"; keys at frame 11 and about 15, 0,0,0 % at frame 11, shown; spacing ≈21 px in a 125 px/s view). WHICH TIMING TO BUILD: the played take (step 5), which is the result, grows the icon in about 2 comp frames, so build keys at frame 11 (0 %) and frame 13 (42 %), linear, no ease named. The 4-frame spacing read on the timeline is the editing state before the author's final drag; a 4-frame build gave a slower spring than the take (second proof review). (inferred from the played take; the final key frames are not shown)
   - Scale at first key: 0 % (shown)
   - Scale at second key: 42 % (shown)
   - Key spacing to build: 2 frames (inferred, from the take). Check: with the expression's amp 0.04 the overshoot depends on the last key's speed, so a 2-frame key (525 %/s) would by the usual inertial-bounce formula peak at about 1.3× the resting size about 3 frames after the last key, while the take peaks at 1.19× (icon/button 15.9 % over 13.4 %, source). A 3-frame key gives about 1.22×, which is the nearer to the measured 1.19×, so if the first build rings more than the take, use 3 frames. If the build rings visibly more than 1.2×, use 3 frames, not 4; all of these figures are inferred.
4. Alt-click the Scale stopwatch to open its expression box (shown, where the option-key badge is on screen). The box holds the default text "transform.scale" at that point (shown). The narrator talks of pasting the expression (said), but what then happens on screen is a click on the Bounce button of a script panel (said "click on the bounce button"; button highlighted), after which the box holds the bounce expression's first lines. (shown)
   - amp: 0.04 (shown)
   - freq: 1.8 (shown)
   - decay: 3, time_max: 3 (said (pinned comment); lower lines not on screen)
5. Preview (RAM preview, motion blur on): the button flies up into place while the letters rise one by one. The preview plays in (cut from the source, none kept; see result). Icon width over button width on cuts at each 0.04 s (measured; the viewer repeats some pictures twice, so about 4 of every 5 video frames are new): the icon is a faint small smudge about 5 % of the button's width (about 0.4 of its final size) beside a lone "U"; it is full size, 13.8 %; 14.9 %; 15.7 %; peak 15.9 % (1.19× the rest value, 4 viewer redraws after the smudge); 14.7 %. RE-MEASURED in round 9 on every source frame (white icon pixels over the button's red width on the same frame, 0.04 s steps): 14.1 % at 440.98, 15.2 % at 441.02, 16.0 % at 441.06–441.10 (peak, 1.18× the later 13.6 % rest), 15.0 % at 441.18, 14.3 % at 441.26, 13.6 % at 441.30, 13.2 % at 441.34, 12.9–13.0 % at 441.38–441.46, 13.3 % at 441.50, 13.6 % at 441.54 and unchanged to the clip's end. So the icon comes down from the peak over about 6–7 comp frames to rest level, with at most a very shallow undershoot: 12.9 % against 13.6 % is 5 % by the ratio but only 3 % in absolute width (70 against 72 px, one-pixel steps, while the button itself still shrinks 542→531 px); a separate count by a lead check gave about 1 % at most. Read it as a dip of 1–5 %, back at rest; the earlier 'dip about 5 %' was the top of that range. The clip ends 4 frames after rest, so a later smaller wobble cannot be ruled out. (shown, cut from source)
6. Open the text layer, then its Text group; click Animate and choose Position, then add Opacity to the same animator. (said)
   - Position: 0, 50 (shown; narrator says "50 or something"; a value of 35 passes and 46, both while dragging, so they are not the final value)
   - Opacity: 0 % (shown)
7. Add an Expression Selector to the animator (Add > Selector > Expression; menu path inferred), which appears below the Range Selector. Based On: Characters (shown). Its Amount carries an expression whose default text scales the selector value by letter index over letter count (shown). (shown)
8. The author then clicks a text-bounce button in the script panel, a one-click preset that builds an animator holding an Expression Selector with Position 0,50 and Opacity 0 % (shown). This is the version the result uses. A neighbouring button does the same by word (shown). (shown)
9. The animator starts at the text layer's own in-point, so trim the layer's in-point to the moment the text should start (Alt+[ at the playhead). (said; the key press is said, not on screen)
   - Text layer in-point: at frame 11 in the earlier frames (bar starts at x≈1115 on a 0 s = 1060, 1 s = 1185 scale, shown). The "a bit sooner" edit at 7:09.8 (said) moves it to about frame 6: the bar in the clean result frame starts at small-frame x≈545 on a 0 s = 530, 1 s = 593 scale, i.e. 0.24 s (inferred). The result frame shows this trimmed version, after the technique's own end, once the layer gizmo is gone.
10. Turn on the Motion Blur switches on the layers and the comp's Motion Blur button. (said at 7:12.8; switches visible)
   - The narrator says some scale animations are left without blur on purpose. Which layers kept it is not shown.
   - Smear: not measurable. No kept frame shows a layer in motion with blur on (is a black comp frame 0 just before a preview). Peak speed from the keys: the icon's Scale runs 0 → 42 % in 2 frames (inferred, step 3), i.e. about 21 % of the layer's full size per frame (525 %/s of Scale) before the expression. Shutter angle: unknown; start at the default 180° and compare against the finished clip (inferred).
layout: Measured on the clean result frame (comp time 0:00:01:03, button at rest, text fully in, no selection; picture = full-frame x 1188–2626, y 480–1288, i.e. 1438×808, calibrated on the picture's own black edges): button x 1642–2170 and y 778–991 in the full frame, so 36.7 % of picture width (528 px) and 26.3 % of picture height, centred horizontally and vertically (centre within 1 px of the picture's; the earlier gives the same 37 % and 26 %); it is tilted in depth so its size changes during the move. Shares of the button (measured, button 527 px wide and 213 px tall, x 1643–2170, y 778–991): icon 74 px wide and 75 px tall (x 1738–1811, y 843–917), i.e. 14.0 % of the button's width and 35 % of its height; word "Upload" 219 px wide (x 1857–2075) and 69 px tall from the top of the l to the foot of the p (y 854–922; capital U 52 px), i.e. 41.6 % of the button's width and 32 % of its height. So the icon is about 1.09 times the word's full ink height (1.44 times its capital height), and the word is a bit under three times the icon's width. Left margin (button edge to icon) 95 px = 18 % and right margin (word to button edge) 95 px = 18 %, gap icon to word 46 px = 8.7 %; the pair is centred in the button. Icon about 5.1 % of picture width (73 px of 1438; about 80 px by the 42 % scale reading, which is the 42 % scale of the 512 px artwork on a 3840 px comp — the two figures agree), left of the text, vertically centred, white. Word "Upload" about 15.2 % of picture width (218 px, x 1857–2075; icon x 1738–1811, gap 46 px), white, regular sans, starts about 3 icon-widths from the button's left edge (same size and position). Only the icon bounces by expression; only the letters take the text animator; the button's own move belongs to the earlier button technique (not in this recipe: Position and X Rotation keys on the shape layer, about 1 s apart; at frame 0 position z −3580, X rotation −77°, at frame 11 position z −765, X rotation −16.4°, at frame 14 z −428, −9.2° — shown). Letters start 50 px below their place and faded, rise one after another from left to right (the "Up" is in while "pl" lags:). Black background, no shadow, no glow. The red button shows a faint darker band on the right: a gradient from the button technique, not this one.
timing and easing: Played take (about real time: the comp time display climbs 1 → 7 → 13 → 19 → 23 over about 0.9 s of video, inferred; 19–21 distinct redraws): the red button's top edge enters the picture from below (red y 1214–1258), then it moves up and shrinks to its place: bounds x 1396–2410, y 1012–1258; 1524–2286, 882–1136; 1600–2214, 812–1048; 1624–2186, 792–1016; 1642–2170, 780–992, then still (button width 1014 → 614 → 562 → 528 px, about 0.8 s, motion-blurred and tilted, the top edge narrower early on). Letters appear left to right as the button arrives: only the U in view, "Up", "Upl" with a fading o, "Uplo" with a fading a, "Uploa" with a fading d, all six in (the word's right end reaches x 2076–2078 then); each letter rises and fades in roughly 3–4 redraws after the one before (inferred from these cuts). The result frame shows the text layer trimmed to start at about frame 6 (bar start, inferred); the stagger below was measured earlier, on the in-point 11 version, so read it relative to the layer start (comp frame 14, "Up" in, "pl" lagging). Icon Scale 0 → 42 %: the played take (the result) reaches full size from a smudge in 1–2 frames, so build keys 2 frames apart, frame 11 → 13 (inferred); the earlier timeline read of frame 11 → 15 is the superseded 4-frame spacing; then the expression's decaying sine: 1.8 cycles per second, amplitude 4 % of the speed at the key, decaying with exp(−3t) over up to 3 s. The letter stagger is a few frames per letter (inferred where two letters are in and the rest are not at comp frame 14; exact spacing not read). Rise duration per letter: 0.12 s in the pasted comment expression, not confirmed on screen.
variations: Letters can be done by word instead of by character (a second preset button sits beside the per-character one, shown). Moving the position value changes how far they rise; the author says about 50. Making the whole thing sooner is mentioned at 7:09 but not shown in values.
pitfalls: The text animator starts at the layer's start, not at the playhead, so trim the layer. Motion blur is not applied to everything on purpose.
build notes: Icon: layer.property("Scale").setValueAtTime(11/25,[0,0,0]); setValueAtTime(13/25,[42,42,42]) (2-frame keys, inferred; use 14/25 for the 3-frame fallback; the 15/25 spacing of the editing state is superseded); layer.property("Scale").expression = the comment's bounce text. Text: Text group "Animator" > Properties Position and Opacity; add selector "Expression" (Text Animator selector; set Based On Characters through its dropdown, which scripts may not reach by name). Opacity animator value 0 (note an animator opacity of 0 here means the letter is hidden at selector 100 %). Anything that must be pasted as the selector's Amount is set via the property's expression. Layer parenting and motion blur switches (layer.motionBlur = true, comp.motionBlur = true) are scriptable.
unknowns: whether the Scale keys are linear or eased and whether there is a third key (the key icons in the timeline are too small to tell, and the expression's lower lines are never on screen as the take plays), so the softer settle is given as a measured target, not as settings; The expression the per-character script-panel preset runs (the comment's version delays by word, so with one word all letters would move together, yet the screen shows letters in turn); the selector's final Amount text; the exact stagger per letter; the exact key frames of the played take (2 frames is inferred; 3 is the fallback if the overshoot is too large); the amplitude the take shows (1.19×) is lower than the formula gives for 2-frame keys (about 1.3×), reason not shown; how many layers carry motion blur and the shutter angle (smear not measured: no kept frame shows the button or icon in motion with blur). The result window lies after the technique's stated end : every kept frame before it carries a layer gizmo over the word; the first clean ones are (comp frame 23, still settling, button edge differs slightly) and. Window check: the time display reads 0:00:01:03 (frame 28) and the crop differs by at most 22 grey levels (compression noise), so it is a still. is clean in the crop: no cursor (it sits below, at about 1762,1294 full size), no gizmo, no dialog. The earlier recipe judged the move 'never played': it is played in the source (checked: red bounds change over about 20 redraws), and that window is the animated result. What it does not show: a large icon overshoot (it is small, step 5); the growth from a smudge is shown (cut from the source video; no kept frame there).

## Two-key drop-in that settles with an expression bounce
id: 03-expression-bounce-drop-in
revision: f26631a0
job: add-impact; support: introduce-tool
status: proven (accepted 2026-11-26)
variant of: 03-step-icons-pop-with-bounce-in-sequence
differs: Shared: both Alt-click a stopwatch, paste an inertial-bounce expression (it reads the speed at the last key through nearestKey and velocityAtTime and adds a decaying sine, so the property overshoots and rings after its last key) and put it on Scale over two Scale keys, and both reach the other layers by copying the same expression (the parent step 5 copies it to the other five pictures; here step 8 repeats it on every remaining null). Differences: here the full expression is on screen only in part but its text is copied word for word from the description (amp .04, freq 1.8, decay 3, time_max 3, with a 3 s window); in the parent amp = .1 and freq = 2.0 are shown and the rest, including decay 2.0 and a 1 s window (t < 1), is inferred by that recipe. Here the expression sits on Position as well as Scale; in the parent it is on Scale only (step 5). Here Position drops 150 comp px over 4 frames at 30 fps (the start key at 0.0, -150.0 shown) and Scale runs 60 to 100 % (100 % inferred, the parent has 0 to full size); in the parent Scale grows 0 to full over 12 frames at 23.976 fps with the cubic-bezier 0.88, 0.14, 0.12, 0.86 ease, while here the keys are plain diamonds with no ease named. Here the keyed layers are nulls of a parent hierarchy (card, text group, logo), so the whole notification bounces as one; the parent keys the six picture layers directly and its steps name no parenting. Here nothing is staggered (no offset between nulls is given); the parent offsets each picture 10 frames after the last (step 6). Here the wobble is only computed from the expression and never played (the played stretch is the keys-only drop); the parent's bounce was measured on played frames (its layout lists overshoot about +2.5 % and settling within about 16 frames). Here the beat is a notification card with a logo and a title dropping in; the parent's is a row of process pictures under a phase bar.
merge: confirmed (carried from checks/03-before-proof.md; the variant of and differs lines are unchanged)
what it does for a beat: Reach for it when a card or group should drop into place and wobble a little before it rests, without hand-keying the overshoot. Two plain keys give the move; one pasted expression adds the settle on Position and on Scale.
what it looks like: A rounded card, at full size, starts above its final spot and drops straight down over four frames; with the expression on it then passes its rest, swings back above it and settles (played, see result). The small start (60 %) is the later Scale key, not part of the played drop. The same treatment sits on every parent null (card, text group, logo), so the whole notification bounces as one. (The plain two-key drop is the earlier, expression-free preview; the wobble plays, see result.)
ingredients:
- Null layers already parented as a hierarchy (see recipe 02-null-hierarchy-for-grouped-motion) — built-in
- Position and Scale keyframes — built-in
- Bounce expression on Position and on Scale (overshoot from the last key's velocity: amp 0.04, freq 1.8, decay 3, time_max 3) — pasted text from the video's description; the screen shows its first lines, `amp = .04;` and the closing brace
steps:
1. Copy the bounce expression from the description before starting (said; the description text is the source, said (description)).
2. Select the null that drives the card (the one the card's shape layers are parented to) and open Position. At the first frame set a key. (said; the Position stopwatch and the key at frame 0 are shown)
3. Move forward four frames and set the second key there (said: four frames). The key sits about 4 frames after the start (shown, diamond at the 4 f tick). The narration gives no value for it; leaving the null at its own value gives rest.
   - Position at the later key: 0.0, 0.0 (shown as the null's value before any key; inferred that this is what the key holds)
4. Back at frame 0, set the start Position above the rest point. (said "slightly above"; value shown)
   - Position at frame 0: 0.0, -150.0 (shown; -150 being typed)
5. Alt-click the Position stopwatch to open the expression field and paste the expression. (said; the tooltip "Alt-click: add or remove expression" is shown; the pasted result is shown as "Expression: Position")
   The expression text, word for word (said (description); the screen shows only its first line `amp = .04;` and the closing brace):
   ```
   amp = .04;
   freq = 1.8;
   decay = 3;
   n = 0;
   time_max = 3;


   if (numKeys > 0) {
       n = nearestKey(time).index;
       if (key(n).time > time) {
           n--;
       }
   }


   if (n == 0) {
       t = 0;
   } else {
       t = time - key(n).time;
   }


   if (n > 0 && t < time_max) {
       v = velocityAtTime(key(n).time - thisComp.frameDuration / 10);
       
       // Ease Out Factor (starts at 1, gradually reduces to 0)
       easeFactor = easeOut(t, 0, time_max, 1, 0);
       
       value + v * amp * Math.sin(freq * t * 2 * Math.PI) / Math.exp(decay * t) * easeFactor;
   } else {
       value;
   }
   ```
6. Go to the start and open Scale. Key at frame 0, then four frames on, repeat the same process as Position. (said)
   - Scale at frame 0 on the card null: 60.0, 60.0 % (shown)
   - Scale at the 4 f key: not typed on screen for this null; full size (100 %) inferred
7. Alt-click the Scale stopwatch and paste the same expression. (said; "Expression: Scale" row shown)
8. Repeat position+scale keys and both expressions on every remaining null (text null, logo null). (said)
   - Logo null: start key at frame 0 is Position 0.0, -241.0 and Scale 84.0, 84.0 % (shown : comp time reads 0:00:00:00, key diamonds at frame 0 and 4 f, and the viewer shows the logo about 120 px (viewer) / 240 comp px higher and smaller, about 78 px wide against 95 px at rest). At 84 % the logo also sits about 41 px (viewer) to the right of its rest spot; no step gives that, so it comes from the null's anchor/position and is not explained on screen.
   - Text null: Scale at frame 0 being typed to 80 with 100 beside it (shown); position not read
   - The outer null (the parent of the three nulls, top row of the stack) is never keyed in this window; the narration says "remaining null layers" and the screen does not settle whether it gets keys or the expression.
layout: Comp 1920x1080 (the study video is 1920x1080); the viewer picture is 960x540 px in the full frame at x 555, y 131 (measured), so comp px = 2 × viewer px. Card at rest: 676 of 960 px wide (70 % of the picture width), 158 of 540 px tall (29 % of the height), centred dead on the picture (measured : picture y 131–671, centre 401; card y 322–480, centre 401; x 697–1373, centre 1035 = picture centre). Corner radius at the ends about 55 px of the 159 px card height (about a third of the height, measured), so it is a rounded rectangle, not a full half-height pill. In the played result window the card is the same width at its high start pose as at rest (676 of 960 px, measured): the played drop is position only, the card falling about 74 px of the 540 px picture (150 comp px) from the start pose. The 406 px wide pose (60 %, 42 % of the picture width) belongs, after the Scale keys, and is never played; it is not part of the result crop. Content on the card at rest (measured crop): a teal round logo with a dark mark, about 95 px wide of 960 (10 % of the width, 17.6 % of the picture height), its centre about 23.5 % across and half way down; a bold title line starting about 32 % across and a grey subtitle line below it; a small grey "NOW" label at the top right, ending about 82 % across. The card look (pale grey body slightly darker than the near-white ground, thin light-grey outline, soft lighter rim just inside the outline, no visible blur because the ground is flat) comes from recipe 01-frosted-glass-pill-from-adjustment-shape; the shape's end rounding in this frame is about a third of the height as stated above. The logo, title, subtitle and NOW label come from the example's own artwork and text layers; the build here must supply them (a teal disc about 17.6 % of the picture height with a dark mark, black bold title about 5 % of the height, grey subtitle) to look like the frame. Only the card null is keyed when the drop plays : the logo and text sit at rest while the card drops, so the card passes behind them. Move size: Position starts 150 comp px above rest and falls over 4 frames. Played bounce (measured on the loop, card top edge at picture column x=700 of 960, rest = y 192 of 540): the card starts at top y 116 (high pose, 76 px = 150 comp px above rest), falls 116 → 153 → 172 → 191 → 198 in about 4 viewer frames (about 19 px per viewer frame), peaks at y 205 about 2 viewer frames after the fourth (13 px of the 540 picture, 26 comp px, 8.2 % of the 158 px card height, past rest), swings back to y 185 (7 px = 4.4 % of card height above rest) about 8 frames later, passes y 188–191 on the way down, creeps to y 193 (+1 px) near frame 43 and holds at 192 from about 27 viewer frames after the last key. Ring period about 16 viewer frames (0.53 s at 30 fps, matches 1.8 Hz), each swing roughly half the one before. In the played bounce only the card moves, at constant size (width 676 of 960 px and height 157–159 of 540 px in every frame checked, measured at 315.10, 315.25, 315.40): the logo and the text stand still at their rest places while the card falls past and rings behind them (the logo's rows are the same in every frame; in the first frame the card sits high and the logo and title hang below its bottom edge). Only the card null's Position keys and expression are on at that moment (steps 2–5); the Scale keys and the logo and text nulls' keys (steps 6–8) are added later, so the card's Scale ring and the logo and text drops are not played in this span. Recipe 04 measures them in its own window; that is outside this recipe's span and not re-checked here. The loop then restarts: the card is back at y 116 by about 4 viewer frames, handles and small red boxes appear on it again from the restart (50–65 viewer frames into the cut, on), so the clean part of each loop is. Computed check (from the expression; the expression's velocity is per second): last-key velocity = 150 px in 4 frames = 1125 px/s; amplitude = 1125 × 0.04 = 45 px; first peak where tan(2π·1.8·t) = 2π·1.8/3, t ≈ 0.116 s, height ≈ 45 × 0.967 × 0.706 ≈ 30 px beyond rest (about 15 px in the 960 picture), then alternating with ring period 1/1.8 = 0.56 s, each half cycle about 0.43 of the one before, gone by about 2 s (time_max 3 s). Scale: 60→100 % in 4 frames = 300 %/s, amplitude 12 %, first peak about 8 % beyond the end value (inferred, if the end is 100 %). Overshoot direction: the first swing passes rest in the direction of travel (down), inferred from the expression. Both properties then sit still. The computed figures above predicted a 15 px peak in the 540 picture against 13 px played, so the played bounce is the target. Earlier stretches show only the keys-only drop, before the expression was pasted.
timing and easing: Keys 4 frames apart at 30 fps, first at comp start (said four frames; shown). Easing of the keys: shown as plain diamonds (default key type), no ease set on screen. Bounce timing comes from the expression values above (frequency 1.8 Hz, decay 3, window 3 s).
variations: none given
pitfalls: none given
build notes: Per null: transform.position.setValueAtTime(0, [x, y-150]) and setValueAtTime(4/30, [x, y]); scale 60 → 100 (card). Then `prop.expression = "<pasted expression>"` on both Position and Scale. Expression is the block quoted under step 5, pasted unchanged: amp .04, freq 1.8, decay 3, time_max 3, uses nearestKey, velocityAtTime(key.time - frameDuration/10), easeOut(t,0,time_max,1,0). Keys are best set via script; expression text via script too. No interface-only step.
unknowns: End scale value of the card null (100 % inferred); the text null's position start value; key ease type (plain diamonds, no ease shown); whether the outer null gets the expression; why the logo shifts right at 84 % scale. The bounce is not an unknown: it plays in the viewer (see result and layout). Not given: a redraw count of the preview against the work area (the timeline's time display stays at 0:00:00:00 while the preview plays, only the viewer's own readout moves, in jumps: 01, 07, 13, 20, 24, then 00 at the loop restart), so one viewer frame is taken as about one comp frame, good to roughly 20 %; the scale wobble is not measured separately. The viewer's fast-forward icon is an editing overlay, not part of the comp.

## Small swept-head arrow that draws itself between steps
id: 04-curved-arrow-draws-between-steps
revision: 71fe9a82
job: step-through-process; support: relate-things
status: proven (accepted 2026-11-21)
what it does for a beat: Ties a row of step images into a process: a tiny arrow draws itself between each pair just as the next step appears, so the eye is led left to right one step at a time.
what it looks like: On a black ground, a row of six cut-out photos sits under a two-colour phase bar; between each pair a small thin white arrow (a straight shaft and a two-barb head whose barbs curl outward) draws on, shaft first, then the head flicks out from the tip. Five identical arrows appear one after another as the images pop in.
ingredients:
- Shape layers drawn with the Pen tool (stroke only, no fill) — built-in
- Trim Paths (shape layer Add > Trim Paths) — built-in
- A keyframe-easing panel extension used to apply a saved cubic curve — paid (any way of setting the same bezier ease works; see timing)
- Pre-compose and Duplicate — built-in
steps:
1. With no layer selected (inferred for the shaft; said only for the head), pick the Pen tool and set fill to none and a white stroke (shown; white swatch, matching the white labels — said). Zoom the viewer to 400 % to draw (said "four"; shown reads 400%).
   - Stroke width: 5 px first (said; shows 5 being typed into the toolbar field), then lowered to 3 px (said; shown toolbar "3 px")
2. Draw the shaft: click once at the left, Shift-click to the right to make a straight horizontal line, in the gap between the first two images (said; shown). This makes its own shape layer.
   - Shaft length: about 40 px in a 1920×1080 comp (measured on the result, 45 screen px at 1.127 px per comp px; 2.1 % of the picture width)
3. Deselect, and draw the head as two more separate shape layers, one upper barb and one lower barb, each a two-point path that starts at the shaft's right end (the tip) and is bent by dragging a handle so it curls (said: a bent arrow; shown, second barb being drawn with handles out). The arrow is then three shape layers (shown layer list).
   - Barb shape on the result: each leaves the tip at about 45° back from the shaft and curls outward so its free end points nearly straight up (upper) or down (lower); each spans about 13 px back and 13 px out from the tip; the whole head is about 26 px tall (measured)
   - Stroke on every part: white, 3 px, butt cap, miter join, fill none (shown, Properties panel of a barb layer)
4. On the shaft layer add Trim Paths and key Start from 100 % to 0 % over 12 frames (said; shown Start 100 % at 0:00:04:00 with nothing drawn; the full shaft at 0:00:04:12). Because the shaft was drawn left to right, this grows the shaft from the tip backwards towards the tail (shown on the played result, the line starts as a dot at the tip end and lengthens leftward).
   - Ease both keys with the cubic curve 0.88, 0.14, 0.12, 0.86 (shown : the easing panel's curve readout; applied as "add the saved curve" — said). In After Effects terms (inferred, converted from the curve): influence 88 % on both keys, and speed at each key 0.14 ÷ 0.88 ≈ 0.16 times the average rate, not zero — for the shaft's 100 % in 12 frames that is about 32 %/s at each key. A sharp ease-in-out that still creeps at the ends; most of the move happens in the middle third
5. On each barb layer add Trim Paths and key End from 0 % to 100 %, starting about one frame after the shaft starts and lasting about 13 frames; ease with the same curve (said: key End, move forward, add the same curve; shown two End keys on a barb, End reads 100 % after them; the 0 % start value is inferred from the played frames, where each barb grows from the tip outward). The narration and the picture disagree here: the words read as End being keyed down to zero a little later, and the head's first click as being at a barb's free end; the played frames show each barb growing out from the tip, so the picture wins — key End 0 → 100 on a path whose first vertex is the tip. Copy the Trim Paths from the first barb to the second so both open together (said).
   - Final key times inside the arrow's own timeline (measured on the timeline, ±1 frame): shaft Start 100→0 at frames 35→47; both barbs End 0→100 at frames 36→49
   - The author first keyed the head about 6 frames after the shaft start, then dragged it earlier "to be snappier" and then slid all keys to just before the second image's pop (said; shown versus)
6. Select the three arrow layers and pre-compose them into one arrow comp (said; shown : the project holds a new arrow comp and the three shape layers are gone from the main comp).
7. Duplicate the arrow precomp four times (five in all), move each copy right with Shift + arrow keys to sit in the next gap, and slide each copy later in time so it draws as the image it points to pops in (said; shown : five arrow precomp layers, staggered in-points).
   - In-point offsets of the five copies, left to right (measured's timeline at 7.0 px per frame, ±1 frame): 0, 8, 17, 29, 39 frames
   - So the arrows draw at about frames 35, 43, 52, 64 and 74 of the main comp (inferred from the offsets plus step 5's keys), each starting within a few frames of the pop of the image to its right (shown on the played result)
layout: Measured on the clean result frame (crop below; comp calibrated on the black picture's own edges: 2164×1216 screen px for 1920×1080, 1.127 px per comp px). Five arrows, all the same size: length about 40 px (2.1 % of the width), head about 26 px tall (2.4 % of the height), stroke about 3.5 px rendered (3 px set), plain white (renders about 215 grey at its thin core, no glow, no shadow). All sit on one horizontal line at 63 % of the picture height (comp y about 682), the line of the image centres. Arrow centres at 28.2 %, 38.6 %, 49.0 %, 61.9 % and 73.0 % of the width — each centred in the gap between two neighbouring images, so the spacing is uneven (200, 199, 249, 213 px) because the images are unevenly spaced. Each image is roughly 100 px across (about 5 % of the width); arrows leave a clear margin of roughly 25–40 px to each image. Background flat black; nothing else in the comp affects the arrows. The phase bar, its labels and the images' pop are made outside this recipe; only the arrows are this recipe's. What the result shows of them (measured on the same crop): the bar runs from 47.4 % to 52.8 % of the height (about 5.5 % thick, centred at 50 %, so its centre is 13 % of the height above the arrows' row), lime (renders about 187, 236, 101) from 19.1 % to 62.5 % of the width and pale blue (renders about 144, 211, 223) from 63.1 % to 81.0 %, with a thin black gap between (colour warning: these two are recording colours, and a wide-gamut screen recording shows mid-tone greens and blues more saturated than the render; the lime's typed value, #BFF06C according to the check of the bar's own recipe, not shown in this window, comes through almost unchanged, while the pale blue's typed value was never shown, so treat its reading as approximate and match lightness rather than hue). Above it sit two one-word white labels in a bold sans, each left-aligned with its segment's left edge, about 3.0 % of the height tall (cap top to baseline) with their tops at 42.8 %.
  Motion: each arrow draws left-to-right in reading order of the row, but each arrow itself grows from its tip backwards (shaft) and then its head opens from the tip outward (barbs); the shaft takes 12 frames and the head 13, overlapping almost entirely, with a sharp ease so each part creeps at both ends (about a sixth of its average speed) and snaps through the middle. No motion blur.
timing and easing: Shaft Trim Start 100→0 % over 12 frames; barb Trim End 0→100 % over 13 frames starting 1 frame after the shaft; cubic ease 0.88, 0.14, 0.12, 0.86 on all keys (inferred conversion: 88 % influence each side, speed ≈ 0.16 × the average rate — about 32 %/s for the shaft, 29 %/s for the barbs). Copies offset 0, 8, 17, 29, 39 frames. Comp 23.976 fps on screen (the narrator calls it 24).
variations: The shaft can be drawn to grow either way (the author picks one, said); the head can be straight barbs (click with Shift for straight) instead of curled ones (said). Copies can be placed wherever a new element appears (said).
pitfalls: Draw the head with nothing selected so each barb is its own path/layer (said). Keep the stroke thin (3 px) so the arrow does not look heavy (said).
build notes: Three shape layers each with one Path, one Stroke ("ADBE Vector Graphic - Stroke", width 3, colour white, Line Cap Butt, Line Join Miter) and one Trim Paths ("ADBE Vector Filter - Trim"); shaft path vertices (−20, 0) → (20, 0); barbs from (20, 0) with a curved handle to about (7, −13) and (7, 13) (inferred from the measured shape). Set ease (inferred conversion of the shown curve) with KeyframeEase(speed, 88) on both sides of each key, speed = 0.159 × 100 % ÷ the move's duration in seconds: about 31.8 for the shaft (12 frames) and 29.3 for the barbs (13 frames). KeyframeEase(0, 88) would give a harder ease than the one shown. Pre-compose the three layers at comp size, duplicate the precomp and set each copy's startTime to 0, 8, 17, 29, 39 frames and its position to the gap centres. In a later step of this video the background turns pale (06) and the arrows, still white, disappear there — change their stroke to the label colour if you use a pale ground.
unknowns: The barbs' exact vertex and handle positions (only their drawn result is measured); the arrow precomp's size and duration (it keeps the comp's 23.976 fps, shown in the project panel); the exact first value of the barbs' End key (0 % inferred from the played draw); the exact image-pop frames each copy was aligned to (aligned by eye).

## Bar chart of thick strokes that grow up in a ladder, with value labels sliding in beside them
id: 07-stroked-bars-grow-in-stagger-with-value-labels
revision: 4731c114
job: compare; support: show-proof, list-items
status: proven (accepted 2026-11-21)
what it does for a beat: A quick "how big is each one" moment: four bars rise one after another from a shared baseline, left to right, tallest first, while each value label slides in from the left. Use it when a narrated figure needs a chart that builds as the voice lists the numbers.
what it looks like: On a black frame, four warm-yellow vertical bars of equal width stand on a thin yellow baseline in the middle of the picture, falling in height from left to right. Right-aligned white labels in a bold geometric sans ("$500 M"-style figures) sit in a column to the left of the bars, each label's baseline level with the top of its own bar.
ingredients:
- Shape layers with a single open path, Stroke and Trim Paths — built-in; Add > Trim Paths in the shape layer's contents (shown, Trim Paths 1 under the layer's Contents)
- Text layers (point text, right-aligned) — built-in
- An easing extension that applies cubic curves to selected keys (the panel shows preset curves and an APPLY button) — paid; only a convenience, the curves are given below as numbers (shown)
- A free layer-sequencing extension (offsets selected layers by N frames) — free; only a convenience, the resulting offsets are given below (shown, SEQUENCE with offset 10)
- Build aid only: the layout was drawn in a vector illustration program and sent to After Effects with a paid transfer plugin, then split into one shape layer per path with the free sequencing extension (said; illustration shown, the extension panel with EXTRACT and SEQUENCE shown). A script can draw the layout directly from the figures below.
steps:
1. Make a 1920 x 1080 comp, black background, 23.976 fps. (size said at 11.5 s, in the intro, for all the video's comps; frame rate shown time display "(23.976 fps)", though the narrator says 24; background shown : no background layer in the stack, picture black)
2. Draw the baseline: one horizontal open path, its own shape layer, centred horizontally. (said "straight line", shown)
   - Length: 607 px, from x 657 to x 1264, at y 735 (measured; see layout)
   - Stroke width: about 3 px (measured, Full-resolution viewer; the width was never shown, the narrator only says it was thickened a little)
   - Stroke colour: the same yellow as the bars (shown; inferred that all shapes were recoloured together, said "change the stroke")
3. Draw four bars, each as its own shape layer holding one vertical open path drawn from the bottom up (start point on the baseline, end point at the bar's top), so that Trim Paths End grows the bar upwards. (said: click, hold shift and go up; growth direction shown in the result)
   - Stroke Width: 60 (shown, Properties panel "Stroke Width 60" and toolbar "Stroke 60 px"; measured 58.6 px wide, which agrees within the viewer's blur)
   - Line Cap: Butt Cap; Line Join: Miter Join (shown, first icon of each row highlighted)
   - Fill: None (said "remove the fill"; shown Fill Color "None")
   - Stroke Color: a warm yellow; swatch reads about RGB 243,190,6 (shown, swatch sampled), renders about RGB 247,187,3 (measured). This is a saturated colour read off a screen recording and may be inflated (see build notes).
   - Bar centres x 724, 881, 1039, 1196.5 (pitch 157.5 px); tops y 319.5, 462, 560, 708; bottoms on the baseline at y 735 (measured; the fourth bar's layer Position reads 1195.5,721, shown, which agrees with the measured centre)
   - Stack order: baseline at the bottom of the stack, then the tallest (leftmost) bar, up to the shortest (rightmost) bar at the top of the shape layers (shown : Group 1 to Group 5 from top to bottom; inferred, where Group 1 is the selected shortest bar, and from the order of growth in the result)
4. Add four point-text layers, right-aligned, white-ish, a bold geometric sans, reading the four values from largest to smallest. (text and font said: "500 million", "350", "100", "5M" and the Satoshi typeface; right alignment said and shown; colour said "whitish")
   - Final Position (anchor at the right end of the text baseline): (628.1, 329.3), (628.1, 462.0), (629.0, 558.0), (628.1, 707.0) for the largest to the smallest (shown for the first three at 0:00:03:00; the fourth's y 707.0 shown, its final x inferred to be 628.1 like the others, since its first-key x is 515.1 like theirs)
   - Size: capital height (the "M") about 19 px, measured 18–19.6 px; the "$" is taller, about 23 px, because it reaches above the capitals and below the baseline (measured). Font size not shown; about 27 px inferred from the M
   - Fill colour: renders about RGB 247,247,247 at its brightest (measured); the value typed is not shown
   - Text layers sit above all shape layers (shown)
5. Animate each bar: add Trim Paths to the bar's contents and key End from 0 % to 100 % over 18 frames. (End keyed and moved forward a little, then set to 0 at the start: said; keys shown; 18 frames measured from the key spacing, 161 px at 8.92 px a frame; an earlier reading gave 17.5, so 18 is the nearest whole frame)
   - Start: 0 %, Offset: 0 (shown)
   - Ease on both End keys: cubic-bezier (0.88, 0.14, 0.12, 0.86), a strong symmetric ease in and out (curve and numbers shown with APPLY pressed, preset selected; keys shown as eased)
6. Stagger the bars 10 frames apart, tallest (leftmost) first: each bar layer starts at its first key. (said "sequence them, 10 frames", in the reverse of the stack order because the first bar is lowest in the stack; result shown)
   - Tallest bar: layer in and End keys at frames 7 → 25 (shown)
   - Second: 17 → 35; third: 27 → 45; shortest: 37 → 55 (shown)
7. Animate each label: Position keyed so it enters 113 px left of its final place and slides right into place over 12 frames; the layer starts at its first key, so the label appears on that frame already moving. (slide in from the side, 12 frames back, move it left, trim the layers at the start: said; positions shown (628.1) and (515.1 at the first key); in-points shown)
   - Ease on both Position keys: cubic-bezier (0.04, 0.47, 0.53, 0.93), fast start that settles slowly (said "fast in"; preset name and numbers shown)
   - Only x changes; y stays at the values above (shown against)
   - No track matte on the labels (shown, "No Matte"): each label simply pops on at the left and slides
8. Stagger the labels 10 frames apart, largest value first, so each starts on the same frame as its bar. (said "sequence them by 10", reverse order because the largest is at the top of the stack, "move it to the very beginning"; result shown)
   - "$500"-style label: in and keys 7 → 19; second 17 → 29; third 27 → 39; smallest 37 → 49 (shown)
9. The baseline's own draw-on from the centre is recipe 08 (keys 0 → 12 frames; the line is fully drawn by frame 12 and stays). Its figures are in layout so this recipe stands alone. (shown)
layout: Measured (comp at 0:00:02:12, viewer redrawn, comp edges at x 1189–2991, y 194–1207 of the full-size frame, 0.939 screen px per comp px) and checked. All figures in comp pixels of 1920 x 1080. Baseline: x 657–1264 (607 px, 31.6 % of the width, centred, 960.5), y 735 (68.1 % down), about 3 px thick, yellow. Bars: 60 px wide (3.1 % of the width), centres at x 724, 881, 1039, 1196.5 (37.7 %, 45.9 %, 54.1 %, 62.3 % of the width), equal 157.5 px pitch (97.5 px gap between bars); heights above the baseline 415.5, 273, 175, 27 px (38.5 %, 25.3 %, 16.2 %, 2.5 % of the picture height; 1 : 0.66 : 0.42 : 0.065 — exaggerated, not to the figures' scale, the smallest bar was shortened on purpose, said). The baseline overhangs the outer bar edges by 37 px on both sides. Labels: right edges at x 625 (32.6 % of the width), 69 px left of the first bar's left edge and 32 px left of the baseline's start; baselines at y 329, 462, 558, 707, each level with the top of its own bar within 2 px except the tallest (label 10 px below its bar's top); capital "M" about 19 px tall (1.75 % of the height), the "$" about 23 px. Whole chart block: x 532–1264, y 309–737, slightly right of centre because the labels hang off the left. Nothing else in the frame: no shadows, no glow, no background shading, no grain; flat colour on pure black. No motion blur: the switches show none set, and a bar's top edge stays sharp mid-growth. Motion: bars grow straight up from the baseline, bottom fixed; the tallest grows 415 px in 18 frames (about 98 px a frame in the two middle frames, 4.2 times the average 23 px a frame, from the 0.88 ease; the played heights on consecutive recorded frames from about run about 4, 8, 15, 24, 35, 51, 72, 109, 207, 305, 342, 363, 378, 390, 399, 406, 411, 416 px). Labels move only rightwards, 113 px in 12 frames, most of it in the first few frames; a little past half way a label is about 20 px short of its place (measured, the 09 playback, where the first bar is at about 17 % of its height and the label about 7 frames into its 12). Order in the picture: left to right, tallest first, one bar every 10 frames; whole build done at frame 55 (2.3 s).
timing and easing: Baseline 0–12 f (recipe 08). Bars: End 0 → 100 % over 18 f, in at 7, 17, 27, 37 f, ease cubic-bezier(0.88, 0.14, 0.12, 0.86) on both keys. Labels: Position x −113 px → final over 12 f, in at 7, 17, 27, 37 f, ease cubic-bezier(0.04, 0.47, 0.53, 0.93). In After Effects terms (inferred conversion, not shown): bars outgoing and incoming influence 88 %, speed 16 % of the average (about 21 %/s on End); labels outgoing influence 4 % at about 11.75 times the average speed (about 2650 px/s), incoming influence 47 % at about 0.15 times the average (about 34 px/s). Why the first bar starts at 7 f, not 0, is not said.
variations: The labels can slide up from below instead of in from the side (said). The layout can be drawn directly in After Effects (said: the illustration program is only easier for lining up).
pitfalls: Shapes arrive from the transfer with a black fill and so are invisible on the black comp until the fill is removed (said). The sequencing order has to be reversed because the first bar and the largest label sit at opposite ends of the stack (said twice). Trim Paths only grows the bar upwards if the path was drawn from the bottom up (inferred from the drawing step).
build notes: Script it as five shape layers, each with ADBE Root Vectors Group > a group holding one path (ADBE Vector Shape - Group), ADBE Vector Graphic - Stroke (Stroke Width 60, Line Cap Butt = 1, colour) and ADBE Vector Filter - Trim (End keyed). Draw each bar path with vertices [[x, 735], [x, top]] in that order so End grows upwards. Set the layer in-point (inPoint/startTime) to the first key's time and stack them so the tallest bar is lowest among the bars. Text: point text, ParagraphJustification.RIGHT_JUSTIFY, a bold geometric sans (Satoshi Bold is free; any similar one will do), size about 27 to reach a 19 px capital height (check the "M", not the "$"); layer anchor left at 0,0 so Position is the right end of the baseline. Keys at frame n are at n / 23.976 s. Apply the eases with setTemporalEaseAtKey using the influences and speeds in timing (for Position use a one-dimensional KeyframeEase per key, since it is spatial). The yellow was read from a screen recording: pure-ish yellows come through nearly unchanged, but if it looks too orange or too green in the render, aim for RGB about 243,190,6. No motion blur.
unknowns: The baseline's stroke width (about 3 px measured, never shown). The labels' font size, weight and fill value (only their rendered look is measured). The comp's length. Why the stagger begins at frame 7. Whether the fourth label's final x is 628.1 (its first-key x 515.1 is shown; final inferred). The exact keyframe frame of the bars' second key was read as 17.5 and 18 from two timelines; 18 is used. In the result crop the comp's top 90 px are off the recording (the comp's top edge is at y −101 of the frame; the crop holds comp rows 90–1080, all of the chart), and the viewer is at Half resolution, so thin lines read softer than they render.

## Chart baseline that draws outward from its middle
id: 08-baseline-draws-out-from-centre
revision: 24d327a4
job: show-proof; support: compare
status: proven (accepted 2026-11-21)
what it does for a beat: Opens a chart (or any divider) with a line that grows out to both ends at once from its centre, a calm, balanced first move before the data arrives.
what it looks like: On a black frame a thin warm-yellow horizontal line appears as a short dash in the middle of the picture and stretches evenly left and right to its full length in half a second, slow at first, fast in the middle, settling at the ends. In the tutorial it is the baseline of a four-bar chart, and the first bar starts rising from it before it has finished.
ingredients:
- Shape layer with one open horizontal path and a Stroke — built-in
- Trim Paths — built-in; Add > Trim Paths in the shape layer's contents (said "adding a trim paths"; shown, Trim Paths 1 under the layer's Contents)
- An easing extension that applies cubic curves to selected keys — paid; only a convenience, the curve is given below as numbers (shown)
steps:
1. Make a 1920 x 1080 comp, black background, 23.976 fps. (size said; frame rate shown "(23.976 fps)"; background shown)
2. Draw the baseline as one shape layer holding one horizontal open path, centred on the comp's width. (said "straight line", "center it up"; shown)
   - From x 657 to x 1264 at y 735 (607 px long) (measured, see layout)
   - Stroke Width: about 3 px (measured, not shown in any panel)
   - Stroke Color: warm yellow, swatch about RGB 243,190,6, the same as the chart's bars (bars' swatch shown; that the baseline shares it is inferred from the matching rendered colour; saturated colour from a screen recording, may be inflated)
   - Line Cap: not shown; Butt is inferred (the line's ends look square)
   - The layer sits at the bottom of the chart's stack and starts at frame 0 (shown, layer 9 of 9, bar from 0)
3. Add Trim Paths to the line's contents rather than pasting the bars' Trim Paths, because it animates differently. (said)
   - Start: 50 %, End: 50 % at frame 0, both keyed (said "set both to 50"; shown at 0:00:00:00, Start 50.0 %, End 50.0 %, keys on both)
   - Trim Multiple Shapes: Simultaneously (shown, default)
4. About 12 frames later, set Start to 0 % and End to 100 %. (said "about 12 frames", and that start goes to zero and end to 100; second keys shown at exactly 12 frames, 107 px at 8.92 px a frame; values shown at 0:00:00:12, Start 0.0 %, End 100.0 %, both pairs of keys eased; the line reaches both full ends by frame 12)
5. Select all four keys and apply a strong ease in and out. (said, as an easing preset; the speech names it "60 speed", the screen shows the same preset as the bars, cubic-bezier (0.88, 0.14, 0.12, 0.86), selected in the curve panel; the screen wins)
layout: Measured (comp at 0:00:02:12, comp edges at x 1189–2991 of the full-size frame, 0.939 screen px per comp px) and on the played frames (comp edges x 1424–3588, 1.127 screen px per comp px). In comp pixels: line from x 657 to 1264 (607 px, 31.6 % of the width), centre x 960.5, at y 735 (68.1 % down the picture), about 3 px thick (a 1–3 px band of the frame, Half-resolution viewer; about 3 px on the Full-resolution). Colour rendered about RGB 247,187,3 at the line's core (the core is partly blurred by the Half-resolution viewer, so it reads darker than the bars). Growth, read on consecutive played frames (the viewer redraws every frame here; one frame repeats): total length 8, 22, 43, 43, 129, 303, 476, 533, 563, 584, 597, 608 px; both ends always equidistant from x 960 (e.g. 949–972, then 809–1112 and 722–1199, then 657–1264). Half length at about frame 6 of 12; peak speed about 175 px a frame in total (about 87 px a frame for each end), against an average of 50. Nothing else: no glow, shadow or motion blur (the moving ends stay crisp). The rest of the chart (four 60 px bars and right-aligned labels, recipe 07) starts at frame 7, so the first bar has begun rising at the left before the line is complete; on the result frame (comp frame 12) the tallest bar is already a 60 x 35 px yellow block standing on the line's left part (centre x 724, about 8 % of its final height; its End reads 8.7 %), and the largest label is in the picture about three quarters of the way through its slide, its right edge near x 594 against a final 625 (Position x 596.4 against 628.1). To compare a build of the line alone, compare the line and ignore those two, or build them as in recipe 07.
timing and easing: Start 50 → 0 % and End 50 → 100 %, both keyed at 0 and 12 frames (0.5 s at 23.976 fps), ease cubic-bezier(0.88, 0.14, 0.12, 0.86) on all four keys. In After Effects terms (inferred conversion, not shown): outgoing and incoming influence 88 %, speed 16 % of the average, about 16 %/s on each property.
variations: none given
pitfalls: The line's Trim Paths is set up on its own rather than pasted from the bars, because it animates differently (said). Pasted, it would draw from one end like the bars (inferred).
build notes: Shape layer: ADBE Root Vectors Group > group > ADBE Vector Shape - Group with vertices [[657, 735], [1264, 735]] in comp space (or centred on the layer), ADBE Vector Graphic - Stroke (width 3, Butt cap), and ADBE Vector Filter - Trim with Start (property 1) and End (property 2) keyed at 0 and 12/23.976 s. Apply KeyframeEase(16, 88) on both sides of each End key and KeyframeEase(-16, 88) on the Start keys, since Start falls (speed 16 %/s, influence 88; the sign is inferred from how After Effects stores speed). Do not use speed 0: KeyframeEase(0, 88) is a different, steeper curve, cubic-bezier(0.88, 0, 0.12, 1), and the played lengths match only the 16 %/s one. Direction of the path does not matter: start and end move symmetrically.
unknowns: The line's stroke width and cap (about 3 px and square ends, measured). In the result crop the comp's top 90 px are off the recording (comp top at y −101 of the frame); the line is well inside the crop.

## Pie chart from one fat stroke, with the share pushed out
id: 10-pie-slice-from-a-stroked-ring
revision: e2f0e818
job: show-proof; support: land-number, compare
status: proven (accepted 2026-11-21)
what it does for a beat: A single-statistic beat ("X % of all ..."): a pie sweeps round from twelve o'clock, then the highlighted share slides out from the centre so the number has a piece to point at.
what it looks like: On a black frame, a solid disc about a quarter of the frame height across, centred. It is lilac, apart from an 18 % wedge in warm yellow that starts at twelve o'clock and runs clockwise. Both parts sweep on clockwise together in one second with a strong S-curve ease. Then the yellow wedge slides about 36 px up and to the right along its own centre line, leaving an even black gap about 20 px wide along both of its straight edges. Flat colour, no outline, no shadow, no gradient.
ingredients:
- Shape layer with an Ellipse path, Stroke only, no visible Fill — built-in (ellipse tool; fill removed said, Fill switched off shown)
- Trim Paths — built-in (shape layer Contents > Add > Trim Paths; menu path inferred)
- A keyframe-easing extension — paid; used only to apply one S-curve ease, given below as numbers
steps:
1. Comp: 1920 x 1080 at 23.976 fps, black background. (1920 x 1080 said; 23.976 shown in the project panel; black shown)
2. Draw an ellipse shape layer centred in the comp. Keep only a Stroke: the Fill is switched off with its eye (shown, "Fill 1" still in Contents) or deleted (said); either gives the same picture.
3. Make the stroke so fat that it closes the hole: the stroke is wider than the ellipse. (said "make it a pie"; values shown)
   - Stroke Width: 131 px (shown and toolbar; the author scrubbed 182 → 156 → 131)
   - Ellipse Size: 127.9, 127.9 (shown; tried 208.9 and 140.9 on the way)
   - Because the width (131) is larger than the diameter (127.9), the inner edge passes the centre and the ring renders as a solid disc 127.9 + 131 ≈ 259 px across. (inferred from the values; matches the measured 256–259 px)
   - Line cap: butt (inferred from the square wedge edges)
4. Add Trim Paths to this layer. (said "trim pass"; shown)
5. Duplicate the layer. Name the top copy "slice" and the lower one "base". (said; layer order shown)
6. Colour the slice yellow and the base lilac. (said; dialog values shown)
   - Slice stroke: #FCCE02 (shown : the dialog is open on the base layer, showing the colour both copies still share before the base is recoloured, so the slice keeps it). Renders about RGB 247, 202, 3.
   - Base stroke: #DA87EF (shown, dialog open; kept). Earlier the author tried #02B6FC (blue) and #F602FC (magenta). It renders about RGB 207–214, 113–134, 231–235.
   - P3 caution: both colours are saturated. The recording was probably captured in a wide-gamut space, so the measured render values are lower than the typed hex. Type the hex values, then compare against the measured values in an sRGB render. (inferred)
7. Set the base's Trim Paths to Start 18 %, End 100 %, Offset 0°, Trim Multiple Shapes "Simultaneously". (shown)
8. Set the slice's Trim Paths to Start 0 %, End 18 %. (said; shown keys)
   - The two layers now meet at twelve o'clock and at 18 % (64.8° clockwise). Trim runs clockwise from twelve o'clock on an ellipse drawn with the tool. (shown in the played result)
9. Key the sweep-on over 1 s (0 f to 24 f). (shown in the timeline)
   - Base Start: 0 % at 0 f, then 18 % at 24 f
   - Base End: 0 % at 0 f, then 100 % at 24 f
   - Slice End: 0 % at 0 f, then 18 % at 24 f (Start stays 0)
10. Ease every key with the S-curve cubic-bezier 0.88, 0.14, 0.12, 0.86. This is a saved curve in the easing extension. (preset selected on screen, shown; speech recognition reads it as "60 speed"; numbers shown)
    - In After Effects terms: Influence 88 % in and out on every key. Speed at each key is 0.159 × the move's average speed. For Base End that is 0.159 × 100 %/1 s ≈ 15.9 %/s; for Base Start and Slice End it is 0.159 × 18 %/1 s ≈ 2.9 %/s. (inferred conversion)
11. Push the slice out. The slice's Anchor Point stays at the layer centre, so Position moves the wedge without changing its shape. (anchor said "centred")
    - Position: 960, 540 → 980, 510. That is +20 in x and −30 in y: 36 px along a line 34° clockwise from straight up, which is the wedge's own centre line (18 % / 2 = 32.4°). (shown, readout 980.0, 510.0; direction computed)
    - Key times: about 28 f → 44 f (1:04 → 1:20), a 16-frame move that starts just after the sweep lands. (inferred from key positions on the timeline ruler, ±1 f; the keys were first set at 1:17–2:09, then dragged earlier)
    - Same S-curve ease on both keys (shown, the extension panel showing the preset). In After Effects terms, Influence 88 % and speed 0.159 × (36 px / 16 f ≈ 54 px/s) ≈ 8.6 px/s at each key. (inferred conversion)
layout: Measured (viewer at 62.7 %, comp edges at full x 1188–2991: 0.939 full recording px per comp px) and (viewer at 100 %: about 1.81 full px per comp px). measured: the disc is centred on 960, 540 and is about 256–259 px across: 24 % of the frame height and 13.4 % of the width. The wedge covers 18 % of the turn, from twelve o'clock clockwise to about 64.8°. After the push, the wedge's tip sits about 20 px right of and 30 px above the centre. The black gap along each straight edge is 19–20 comp px wide, and the gap along the circle edge is the same 36 px offset. The base is an 82 % sector with its notch exactly where the wedge came from. Background pure black, no grain, no outline, no shadow, no glow. In the full video's own finished version of this chart (a different file, shown in the intro at about 11.5–12.1 s), the same shape is pale green with a dark value label. At it is pale blue with a soft glow, laid over the presenter's shot.
timing and easing: Sweep 0–24 f; slice push about 28–44 f; S-curve (0.88, 0.14, 0.12, 0.86) on all keys. This is a strong slow-in/slow-out with the middle about 6–7 × the average speed. Motion blur: not seen switched on, and no smear is visible on the wedge during the push.
variations: The share is just the Trim Paths split value (18 here). Any percentage works by setting the base's Start and the slice's End to the same number. The colours were tried in blue and magenta before lilac. (shown)
pitfalls: If the stroke is thinner than the ellipse is wide, the result is a donut, not a pie. Keep Stroke Width ≥ Ellipse Size. (inferred from the values tried) The push must follow the wedge's centre line, or the gaps on the two straight edges come out uneven. (inferred)
build notes: Shape layer: "ADBE Root Vectors Group" > "ADBE Vector Group" > "ADBE Vector Shape - Ellipse" (Size 127.9, 127.9) and "ADBE Vector Graphic - Stroke" (Stroke Width 131, colour as above). Delete any Fill. Add "ADBE Vector Filter - Trim" ("ADBE Vector Trim Start", "ADBE Vector Trim End"). Ease by script: `setTemporalEaseAtKey(k, [new KeyframeEase(s, 88)], [new KeyframeEase(s, 88)])` with s from step 10/11. Position is two-dimensional, so it takes one ease per key. Duplicating the shape layer keeps the trim; then set the values per layer.
unknowns: The stroke's line cap and line join settings (not opened). The exact push key times are read from ruler pixels (±1 f), not from a readout. Whether the comp background is set to black or is empty (renders black either way). Motion-blur switches not legible. The comp's duration.

## Value label that rises in one word at a time
id: 11-label-rises-word-by-word
revision: 6464b2db
job: land-number; support: reveal-headline
status: proven (accepted 2026-11-21)
what it does for a beat: Puts a short stat sentence next to a chart's highlighted piece ("18% of all ..."). The words pop up one after another two frames apart, so the line reads as it lands.
what it looks like: On a black frame, a single line of white heavy sans-serif lower-case words (the number first, with its percent sign) to the upper right of a pie chart's pushed-out wedge. Each word appears 49 px below its place with no fade and shoots up fast, then settles gently. The five words start 2 frames apart, left to right, so the line ripples up like a short wave. An optional posterised-time finish is then added; its choppy stop-motion feel is the setting's expected effect, not seen played here.
ingredients:
- Text layer, font Satoshi Black (a free font) — built-in text
- DecomposeText (a script that splits a text layer into one layer per word) — free third-party script (said "free", 23:05.8)
- Motion Tools 2 (free script panel), its Sequence layers feature — free third-party script (said "a free plugin", 23:27.6); version 2.1.2 shown
- A keyframe-easing extension — paid; used only to apply an ease, given below as numbers
- Adjustment layers with Posterize Time and Transform — stock (Effect > Time > Posterize Time; Effect > Distort > Transform)
- The pie from recipe 10 (a lilac disc 259 px across centred at 960, 540, with an 18 % yellow wedge pushed 36 px out towards about one o'clock). Only needed so the label has something to sit beside.
steps:
1. Comp: 1920 x 1080 at 23.976 fps, black, with the pie described under ingredients. (1920 x 1080 said; 23.976 shown in the project panel)
2. Type the label as one text layer: white fill, no stroke, Satoshi Black, tracking 0, left aligned. (font and fill shown; alignment inferred from the layout)
   - Size: 36.3 px, leading 30.4 px, Scale 100 % (shown, Properties panel). The 73 px seen is the value before it was set down. The rendered cap height measures about 26 comp px. (measured)
   - Place it so its left edge is level with the pushed wedge's right-most corner and its cap top is level with the wedge's top: the text starts at comp x ≈ 1093, cap top y ≈ 375, baseline y ≈ 401 (Position 1090, 402, shown). (measured)
3. Run DecomposeText on the layer with "Decompose into: Words" and "Original position using expressions" turned on. Then delete the original text layer. (settings shown; delete said)
   - Result: five text layers, one per word, stacked in reading order top to bottom ("18%", "of", "all", "coffee", "beans"). Each has the same Position (1090, 402) and keeps its word where it sat in the line. (shown)
   - For a script: make one text layer per word. Give each the same font settings and the same Position (the line's start point). Pad each layer's text with the preceding words' width, or set each layer's Position x to that word's original left edge. The script used here does the former with expressions, keeping one shared Position value. (exact expression not shown; how it offsets each word is inferred)
4. On every word layer, key Position from 1090, 451 to 1090, 402: 49 px up (4.5 % of the frame height) over 16 frames. (shown and keys crops)
   - First key: 1:16 (40 f), value 1090, 451 (shown)
   - Second key: 2:08 (56 f), value 1090, 402 (shown; the key position is read from the ruler, ±1 f)
5. Ease both keys with the curve cubic-bezier 0.04, 0.47, 0.53, 0.93 (the extension's "Fast In" preset). (preset name said; numbers shown)
   - In After Effects terms: out key Influence 4 % with speed 11.75 × average; in key Influence 47 % with speed 0.149 × average. Average = 49 px / 16 f ≈ 73.4 px/s, so out speed ≈ 863 px/s and in speed ≈ 10.9 px/s. (inferred conversion)
   - The result is an almost instant launch that spends most of the move gliding in to rest.
6. Trim every word layer's in-point to its first key, so a word does not exist before it starts to rise. There is no opacity key. (said; in-points shown)
7. Stagger the words 2 frames apart in reading order. (Motion Tools Sequence with offset 2, step 1, descending ladder, shown)
   - In-points and first keys: "18%" 40 f, "of" 42 f, "all" 44 f, "coffee" 46 f, "beans" 48 f. Each word's two keys keep their 16-frame spacing. (measured on the timeline)
   - So the last word lands at 64 f (2:16).
8. Optional finish: paste two adjustment layers on top of the comp, above the word layers (shown). One has Posterize Time at 12 fps (shown in the comp it was copied from). The other has a Transform effect with Scale 101 % (shown there) and a Position expression `posterizeTime(6); wiggle(222,3)` for a whole-frame jitter of about ±3 px every 4 frames (`posterizeTime(6)` and `wiggle(222` shown there; the closing `,3)` inferred).
layout: Measured (viewer at 62.7 %, comp edges at full x 1188–2991: 0.939 full recording px per comp px). measured: the line runs from comp x 1093 to 1493: 400 px, 20.8 % of the width, starting 57 % across. Cap top at y 375, baseline y 400–402 (about 37 % down). Cap height about 26 px (2.4 % of the height). The line sits above and right of the pie: its left end is level with the pushed wedge's right-most corner (about x 1097), and its cap top is level with the wedge's top (about y 380); the baseline is about 22 px lower. Word spaces are ordinary spaces at tracking 0. Pure white on pure black; no shadow, no outline, no glow. Each word rises from 49 px below and does not fade in. Motion blur: not on (no smear on the rising words in the played pass).
timing and easing: Per word 16 f rise, curve 0.04, 0.47, 0.53, 0.93, start times 2 f apart (40, 42, 44, 46, 48 f). The whole line is up by 64 f (about 2.7 s into the comp, 1 s after the slice push ends). With Posterize Time 12 over the comp, the rise moves in 2-frame steps. (inferred from the setting; the comp was not replayed after the paste)
variations: Split by characters or lines instead of words (DecomposeText offers these; not shown chosen). Change the stagger offset in Motion Tools for a slower ripple. (inferred)
pitfalls: Delete the original text layer after decomposing, or the full line sits on top of the animated words. (said) Trim the in-points; otherwise each word sits visibly 49 px low before its rise. (said, in effect)
build notes: Text by script: `layer.property("Source Text")` with TextDocument fontSize 36.3, leading 30.4, font "Satoshi-Black" (PostScript name inferred), fillColor [1,1,1], applyStroke false, tracking 0, justification LEFT_JUSTIFY. For a scripted build, skip DecomposeText. Create one text layer per word, set its x from the measured word positions or from the sourceRectAtTime() widths of the line's preceding text, and key Position y +49 → 0. Ease: `setTemporalEaseAtKey(1, [inEase], [new KeyframeEase(863, 4)])` on key 1 and `setTemporalEaseAtKey(2, [new KeyframeEase(10.9, 47)], [outEase])` on key 2. With separated dimensions, apply these to Y Position; otherwise to Position. In-points: `layer.inPoint = key1Time`. Posterize Time match name "ADBE Posterize Time"; Transform "ADBE Geometry2".
unknowns: How DecomposeText's position expression offsets each word (not shown). The second key time per word is read from the ruler (±1 f). Whether the Posterize/jitter layers change the label's feel: the comp is not played after they are pasted.

## Photo pyramid that dips, then splits into tiers to reveal labels
id: 12-pyramid-tiers-spread-to-reveal-labels
revision: 8f0a59ee
job: make-concrete; support: add-impact
status: proven (accepted 2026-11-21)
what it does for a beat: A hierarchy or "levels" beat. A real-looking pyramid sits whole, gathers itself, then pulls apart into three tiers, and a label appears in each opening gap.
what it looks like: A black-and-white, punchy-contrast photo of a stone pyramid, centred on black. It first squeezes in slightly: the top tier dips down and the base lifts up for half a second. Then the top shoots up and the base drops down in a sudden burst that eases out to rest, while the middle tier stays put. The cut faces show a flat dark grey band under each upper tier, so the slices read as solid blocks. Two small white bold lower-case labels ("level 2" and "level 1") sit in the black gaps, hidden behind the tiers until the gaps open.
ingredients:
- Art (build aid, not the technique): one pyramid photo cut into three tier images on transparent backgrounds. All three are the same canvas size and stay registered when stacked. Each upper tier carries a painted flat dark band along its bottom edge as its cut interior face. When closed, the tier below covers that band; when the tiers part, it shows. (said; the cutting was done in an image editor)
- Three image layers (here smart-object layers from a layered file) — built-in import
- Graph Editor, speed graph — built-in
- A keyframe-easing extension — paid; used only for a starting ease, given below as numbers
- An inertial-bounce expression on Position — built-in expressions; copied from the same video's earlier step-picture comp, where its first two lines are on screen
- Text layers — built-in
- Adjustment layer with Hue/Saturation and Levels — stock (Effect > Color Correction > Hue/Saturation; Effect > Color Correction > Levels)
steps:
1. Comp: 1920 x 1080 at 23.976 fps, black, 16 bpc (Levels shows a 0–32768 range). (1920 x 1080 said; 23.976 shown in the project panel; 16 bpc inferred from the Levels range shown)
2. Import the three tier images and stack them all at Position 960, 540 so they form the whole pyramid. (paste said; positions shown in)
   - Layer order top to bottom: base, middle, top (shown). Each lower tier covers the dark band of the tier above it.
   - Closed pyramid spans comp x 351–1571 and y 239–840: 63.5 % of the width, 55.6 % of the height, centred. (measured)
3. Key the top and base tiers' Position at 0 f, at about 13 f and at 1:11 (35 f). The middle tier gets no keys. (shown; 13 f read from the ruler, ±1 f)
   - Base: 960, 540 → 960, 521 (anticipation, 19 px up) → 960, 761 (221 px below rest)
   - Top: 960, 540 → 960, 555 (anticipation, 15 px down) → 960, 315 (225 px above rest)
   - The base tier also has a fourth Position key at 2:02 (50 f), added and kept to the end (shown). Its value reads 960, 762.2, which includes the bounce, so it holds the base where it already rests; it can be ignored.
   - The small opposite move first is the anticipation (said); the big move is the spread.
4. Ease all keys with cubic-bezier 0.88, 0.14, 0.12, 0.86 (the extension's saved S-curve). (preset said; numbers shown)
   - In After Effects terms, Influence 88 % in and out, with speed at each key 0.159 × that segment's average speed. (inferred conversion)
5. Open the speed graph and reshape the anticipation segment so it is gentle and the spread is the burst. (said; shown)
   - The 0 f key's outgoing handle is dragged down to Speed 0.00 px/s, Influence 24.57 % (shown, tooltip, the 41.61 px/s readings at 29.48 % and 43.24 % are mid-drag, and the settled graph starts at zero speed)
   - Speed at the 13 f key: roughly 35–40 px/s (read off the graph)
   - Final speed graph (shown): a small hump of about 150 px/s at about 2 f, falling to about 40 px/s at 13 f. Then the spread spikes to a sharp peak of about 1850 px/s at 24 f (1:00) and falls to about 30 px/s at 35 f. (peak values read off the graph, ±10 %)
   - Before the edit, the anticipation hump peaked near 500 px/s (shown); the edit cut it to about a third.
6. Add an inertial-bounce expression to the three tiers' Position. It is copied with Copy Expression Only from the step pictures' Scale in the earlier comp, and pasted onto the tiers. (said 28:38.9–28:51.1; Copy Expression Only shown; values turned red, shown)
   - Its first lines, `amp = .1;` and `freq = 2.0;`, are shown in that earlier comp. The rest is not on screen; the standard form below, with decay 2.0, is inferred there from a measured overshoot:
     ```
     amp = .1;
     freq = 2.0;
     decay = 2.0;
     n = 0;
     if (numKeys > 0){ n = nearestKey(time).index; if (key(n).time > time){ n--; } }
     if (n == 0){ t = 0; } else { t = time - key(n).time; }
     if (n > 0 && t < 1){
       v = velocityAtTime(key(n).time - thisComp.frameDuration/10);
       value + v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t);
     } else { value; }
     ```
   - Measured effect: small but visible. At 1:12 the base reads 960, 763.0 against its 761 key and the top 960, 313.1 against 315, about 2 px past the key (shown).
7. Add the labels as white, bold, lower-case, centred text layers. In the stack, put them below the tier layers so the tiers hide them until the gaps open. Then trim both labels' in-points to about 17 f (said 29:16.8; label bars starting at about 0:17 shown), so neither can peek past the pyramid's narrow top during the 0–13 f squeeze (reason inferred).
   - "level 2" centred in the upper gap: comp y 312–342, x 904–1014 (measured)
   - "level 1" centred in the lower gap: comp y 744–774, x 909–1010 (measured)
   - The ascender height is about 30 px, so the size is about 40 px (inferred). The font is a heavy geometric sans (inferred from shape; not named here).
8. Add an adjustment layer on top with Hue/Saturation and Levels. (shown)
   - Hue/Saturation: Master Saturation −100, Master Lightness 0 (shown)
   - Levels (16 bpc): Input Black 3469.6, Input White 25186.4, Gamma 1.00, Output Black 0, Output White 32768 (shown). In 8-bit terms, Input Black 27 and Input White 196 (computed).
9. Precompose the tiers and labels for later reuse. (said; the precomp layer is seen; the labels are inside it, since they scale with the tiers when the precomp is enlarged)
layout: Measured on the settled spread at 1:12 (cut from the source, viewer at 50 %). measured: top tier y 13–258, x 753–1210. Middle tier y 399–663, x 513–1401. Base y 821–1064, x 351–1568. The black gaps are about 141 px (top to middle) and 158 px (middle to base). The labels sit in the vertical centre of those gaps; the top tier nearly touches the frame top (13 px) and the base nearly touches the bottom (16 px). The dark interior band renders flat grey level 44/255 after the grade. In colour it was a dark olive, painted as a flat fill. The photo renders full black-and-white with crushed blacks and bright highlights (from Levels). Background pure black, apart from faint dotted stray edge pixels in the black beside the tiers. These come from the art's cut edges, and the Levels push makes them show. No shadow between tiers, no blur, no grain beyond the photo's own texture. Motion blur: not seen switched on; the burst frames show no smear (only stepped positions).
timing and easing: Anticipation 0–13 f (≤19 px). The spread is 13–35 f with peak speed about 1850 px/s at 24 f, then settles by 35 f (1:11). Middle tier still. The burst is the point: the top and base each cover about 240 px in under a second, most of it in the 6 frames around 24 f.
variations: The same idea works with any layered photo object: buildings, cakes or stacks. More tiers give more labels. A finished version in the same video (a different file) sits on a white grid with tilted grey tiers. (shown)
pitfalls: If the labels sit above the tiers in the stack, they show over the closed pyramid. Keep them below. (said) Without the painted interior band, the parted tiers look like thin paper cut-outs. (inferred from the build aid's purpose)
build notes: Position keys by script, then `setTemporalEaseAtKey` per key. To match the shown speed graph: key 1 (0 f) gets out speed 0 px/s with Influence 24.57 % (shown). Key 2 (13 f) gets in/out speed ≈ 35–40 px/s (read off the graph). Key 3 (35 f) gets incoming speed ≈ 30 px/s and Influence ≈ 88 % or higher, so the peak lands near 24 f. Set `position.expression` on all three tiers to the text in step 6. Effects: "ADBE HUE SATURATION" (Master Saturation −100); "ADBE Easy Levels2" (in a 16 bpc project, Input Black 3469.6/32768 = 0.1059, Input White 25186.4/32768 = 0.7686 as normalised values). Labels: text layers moved below the tier layers with `moveAfter`.
unknowns: The bounce expression's lines after `freq = 2.0;` (decay 2.0 inferred). The label font and exact size. The anticipation key time (about 13 f, from the ruler). The speed values other than the one tooltip (read off the graph).  Whether the grade adjustment layer went inside the precomp.

## Pinned instant photos swaying on a grey map
id: 14-pinned-photos-swaying-on-a-map
revision: 8c3d0093
job: point-at-detail; support: keep-it-alive, establish-place
status: proven (accepted 2026-11-21)
what it does for a beat: Marks a few places on a map with small pinned instant photos that hang and sway a little, so a travel or "where it happened" beat feels hand-made and alive while the camera holds or moves over it.
what it looks like: An old printed two-page world map, turned grey and lifted in contrast, with three small instant-photo prints (white frame, thick bottom border, soft shadow) each held by a red pushpin at its top centre. Each print slowly rocks a few degrees around its pin; the pins do not move.
ingredients:
- Hue/Saturation — stock; Effect > Color Correction > Hue/Saturation (inferred menu)
- Levels — stock; Effect > Color Correction > Levels (inferred menu)
- Adjustment layer — built-in; Layer > New > Adjustment Layer (inferred menu)
- Pre-compose — built-in; Shift+Cmd+C, "leave all attributes" option (said)
- Pan Behind (anchor point) tool — built-in; Y key (said)
- Null object — built-in; Layer > New > Null Object. The author used a free null-making extension (said); its nulls show as shape-type layers with an fx switch (shown). A plain null does the same job (inferred)
- wiggle() expression on Rotation — built-in; Alt-click Rotation's stopwatch (said, shown)
- Art: a large scan of an old printed world map, an empty instant-photo frame PNG with a soft drop shadow baked in, a red pushpin PNG with its own shadow baked in, and one photo per place (generated landscape pictures: mountains, a green valley, a sunny jungle)
steps:
1. Import the map scan and the art. The scan is very large. (said, shown)
   - Map scan size: 9786 x 6309 px (shown; the narrator says a rounder figure, the panel wins)
   - Project bit depth: 16 bpc (shown)
2. Pre-compose the map layer, keeping all attributes, into a map precomp. Everything below is built inside that precomp. (said; shortcut said)
   - Precomp length: 0:00:15:00 at 23.976 fps (shown)
   - The outer comp the precomp sits in is 1920 x 1080 at 23.976 fps (said; size also inferred from the camera dialog in recipe 16)
3. Add an adjustment layer directly above the map and give it Hue/Saturation to remove the colour. (shown)
   - Channel Control: Master; Master Saturation: −100; all else default (shown)
4. Add Levels to the same adjustment layer, below Hue/Saturation, to deepen the ink and brighten the paper. (shown)
   - Channel: RGB (shown)
   - Input Black: 2056.0 (16 bpc scale) ≈ 16 on an 8-bit scale (shown; 8-bit figure inferred)
   - Input White: 28784.4 (16 bpc scale) ≈ 224 on an 8-bit scale (shown; 8-bit figure inferred)
   - Gamma: 1.00; Output Black: 0.0; Output White: 32768.0 (shown)
   - Clip To Output Black / White: "Off for 32 bpc Color" (defaults, shown)
5. Above the adjustment layer, place one photo, the instant-photo frame on top of it, and the pushpin on top of both. The photo sits inside the frame's window. (said, shown)
   - Frame layer Scale: 479% (shown; depends on the frame PNG's own size)
   - Photo scaled to fill the frame's window, about 88% of the frame's width and the top ~75% of its height (inferred from the result frame)
6. Rotate the pushpin slightly so its baked shadow falls naturally, scale it up a little, and centre it on the frame's top edge using the grid and proportional grid. (said)
7. Duplicate photo + frame + pin once per place and swap in each place's photo. Colour-label each set (the author uses one label colour per place). (said, shown)
8. Pre-compose each photo + frame pair (not the pin) into its own precomp named for the place. (said, shown)
9. With the Pan Behind tool, drag each photo precomp's anchor point up to the pin's point, so it will swing from the pin. (said, shown mid-drag)
10. Select the pin and its photo precomp, create a null, and parent both to it. One null per place. (said; only the North-America set is done — one null, with that pin and print parented to it, the other sets still "None" with their eyes off; all three nulls exist, each parenting its own pin and print, the nulls themselves unparented, shown)
11. Scale each null down and move it onto its place: one on North America, one on western Europe (France), one on Asia. (said; P and S shortcuts said)
12. On the first photo precomp, Alt-click the Rotation stopwatch and type a wiggle. (said, shown)
   - First try: wiggle(1,10) (shown)
   - Final: wiggle(.5,10), i.e. half a sway per second, up to about 10° either side (shown)
13. Copy the expression and paste it onto the other two photo precomps' Rotation. (said, shown : each photo precomp has Rotation with an expression; one reads wiggle(.5,10))
   - Readouts at the same moment differ per print, because each layer's wiggle has its own random seed: −3.7°, +0.2°, −2.3° (shown)
layout: Measured on the 20% viewer (picture region in the full-size frame: x 850–3340, y 190–1210). The result view is a crop of the map at the editor's zoom, not the whole page: the map runs past all four edges, showing only its middle band (from the northern empire lettering down to the southern-ocean lettering), about 64–65% of the map's width, centred on the centre gutter, which runs vertically through the middle; the page edges, the far-north ocean and the bottom cartouche are outside it (measured; width share inferred from the viewer scale). To match it, frame that band, not the whole page. Each print is small: the western-Europe print about 4.4–4.6%, the Asia print about 4.2–4.4% and the North-America print about 3.5% of the crop's width (measured); North America's print is the smallest; cross-checked against the 51 px border stroke of recipe 15, a print is about 250–330 map px wide, about 3% of the 9786 px map width (measured, ±20%). Print height ≈ 1.18 × its width (measured). The photo fills the top ~75% of the print's height and ~88% of its width, leaving a thick white bottom border (measured). The pushpin is about 11% of the print's width, centred on the print's top edge and overlapping it (measured). Each print carries a soft, fairly even shadow halo all round, a little heavier below, and each pin a small shadow of its own, both baked into the PNGs (shown), not made by a step. Grey map tones on the rendered viewer: paper about 230, ink about 48 of 255, median 203 (measured); the old paper's blotches and fold shading come from the scan itself. The adjustment layer sits below the prints, so the photos and the red pins stay in full colour over the grey map (shown, layer order). Stack inside the map precomp, top to bottom: per place [null → pin → photo precomp], then the highlight and border shape layers of recipe 15 (Multiply), then the adjustment layer, then the map (shown). Motion: each print rocks about its pin; speed comes from the expression, wiggle(.5,10): about half a random change a second, up to ±10° either side (shown). The recorded preview cannot time it: the comp time display stays frozen at 0:00:00:21 through it (shown 049918–050063). The pins and the map do not move.
timing and easing: No keys. Rotation is driven by wiggle(.5,10): about 0.5 random changes per second, amplitude up to ±10° (shown). Readouts: −4.4° at 0:00:03:16 with wiggle(1,10) (shown); +8.4° at 0:00:05:14 with wiggle(.5,10) (shown). The preview's start is not readable; the display holds at 0:00:00:21 while it plays (shown 049918–050063).
variations: The author first used a sway of one per second and slowed it to half (shown). A plain null replaces the extension's null (inferred). A tape PNG was tried as the holder and deleted in favour of the pin (said).
pitfalls: Put the anchor point at the pin before adding the wiggle, or the print spins around its own centre instead of hanging (said, inferred). Keep the pin outside the photo precomp so it does not rotate (shown). Put the prints above the grey adjustment layer, or they turn grey too (shown).
build notes: Hue/Saturation is "ADBE HUE SATURATION" ("Master Saturation"); Levels is "ADBE Easy Levels2" (Input Black, Input White, Gamma, Output Black, Output White; values by script are on a 0–1 scale: Input Black ≈ 0.0627, Input White ≈ 0.8784). Set the anchor point by script to the pin's point in layer space and offset Position by the same amount so nothing jumps. Parent with layer.parent = null layer. Rotation expression: wiggle(.5,10). In 8 bpc the Levels values are the 8-bit figures above. Everything is scriptable.
unknowns: The exact anchor-point values and each null's position and scale. The photo precomps' own size and duration. The pin's rotation and scale values. The photos' scale inside the frame. Whether the result clip is the live comp or an earlier save (the time display holds at 0:00:08:11 through the window, so it is a still view of the build).

## Ink-blend place highlights and a self-drawing border on a grey map
id: 15-map-highlights-and-border-trace
revision: 7eb6b455
job: point-at-detail; support: establish-place
status: proven (accepted 2026-11-21)
what it does for a beat: Points at a region on an old map with soft coloured blobs that look printed into the paper, and draws a country's outline on cue, for "here is where it happened" beats in a travel or history piece.
what it looks like: On a grey, contrasty old world map, translucent cyan ovals sit over three places like watercolour washes (the map's lines show through them), and a thick mustard-yellow line traces around the United States, drawing itself from the top middle round the outline; in the result it is about 98% drawn, with a short undrawn piece left at the top middle. Where the cyan and the yellow overlap the paint reads green.
ingredients:
- Ellipse shape layer with fill — built-in; Ellipse tool on the toolbar (inferred)
- Pen-drawn shape layer with stroke — built-in; Pen tool (said)
- Multiply blend mode — built-in; layer Mode column (shown)
- Trim Paths — built-in; shape layer Contents > Add > Trim Paths (said; menu inferred)
- Hue/Saturation and Levels on an adjustment layer for the grey map — stock (shared set-up, below)
- A keyframe-easing extension's curve preset (an extension; the same curve can be typed as a cubic bezier or set by influence, below)
steps:
1. Shared set-up, as in recipe 14: inside a map precomp (scan 9786 x 6309 px, 16 bpc project, 23.976 fps, 15 s), an adjustment layer above the map with Hue/Saturation Master Saturation −100 and Levels Input Black 2056.0 / Input White 28784.4 on the 16 bpc scale (≈16 / 224 on 8-bit), Gamma 1.00, Output 0.0–32768.0. (shown)
2. Draw an ellipse over the first place (western Europe, around Paris). Remove its stroke and give it a fill. (said, shown)
   - Fill Color: swatch about RGB 31, 201, 248 (#1FC9F8) (shown, sampled from the swatch). Wide-gamut warning: this is a saturated mid-tone sampled from the recording, so the swatch reading itself may be inflated by the display gamut; treat it as approximate (inferred).
   - Scale: 189% (shown; depends on the drawn ellipse's size)
   - Mode: Multiply (shown)
3. Place the ellipse layer just above the grey adjustment layer and below the pushpins and photos. Being above the adjustment layer keeps it in colour. (said; layer order shown — words and screen agree)
4. Duplicate it, scale the copy up and move it over the south of North America (around New Orleans); duplicate again for Asia. All three stay in Multiply. (said, shown)
5. Solo the map and draw a closed-looking outline round the mainland United States with the Pen, on a new shape layer. (said, shown)
   - Fill: None (shown)
   - Stroke Width: 51 px (scrubbed down from about 101, shown)
   - Stroke Color: swatch about RGB 231, 193, 79 (#E7C14F) (changed from blue; shown). Wide-gamut warning: this is a saturated mid-tone sampled from the recording, so the swatch reading itself may be inflated by the display gamut; treat it as approximate (inferred).
   - Mode: Multiply (shown)
6. Place the border layer just above the adjustment layer, below the three ellipses. (shown)
7. Add Trim Paths to the border's contents, keyframe End, and set the first key to 0%. (said, shown)
   - End: 0% at about 0:00:00:13, 100% at about 0:00:01:21 — about 32 frames, 1.33 s (shown; read from key positions on the ruler, ±1 frame)
   - Start: 0%; Offset: 0° (defaults, inferred)
   - The keys first sat at about 0:00:00:21 and 0:00:01:14 and were moved earlier before the result (shown then)
8. Apply the extension's slow-in, slow-out curve to both End keys. (said, shown)
   - Curve values: 0.88, 0.14, 0.12, 0.86 (a cubic bezier) (shown)
   - Check: the readout of 97.9% at 0:00:01:18 matches this bezier (98.1% predicted), so the curve is applied (measured)
9. Preview. (shown 053290–053339; the preview's comp range is not readable — the time display holds at 0:00:00:21 while it plays and reads 0:00:01:18 only after it stops, shown)
10. The comp is never played past 0:00:01:18 here: End reads 97.9% and the author fits the view and leaves the precomp (shown). Running End on to 100% closes the outline (inferred, where the untrimmed stroke is continuous across the start point).
layout: Measured on the result frame (viewer picture region in the full-size frame: x 1004–3840, y 146–1378). The border's bounding box spans x 15.5–75.4% and y 15–90% of that picture (measured). The North-America oval's centre is at about (49.6%, 68.7%) of the picture, its diameter about 14.8% of the picture width (measured), about 0.75 × the width of the nearby photo print (the print is about 19.7% of the picture width). The stroke is about 15% of that print's width; the 51 px stroke measures about 92–100 full-size px thick on the result frame, i.e. ≈1.8–1.95 full-size px per comp px (measured). In scene-free terms: the stroke is about 1/20 of the outline's width, and an oval is roughly the size of a large region (a few states, or half of France and its neighbours). Colour as rendered: cyan over paper ≈ RGB 3, 158–183, 188–221; yellow over paper ≈ RGB 209, 173, 35; cyan over yellow reads green; the map's black ink shows through both because of Multiply (measured). Wide-gamut warning: these saturated mid-tones render darker and more saturated than the swatch (the cyan's red of about 3, where swatch × paper would give about 28, points to display-gamut inflation of both the swatch and the render), and a different working colour space will shift them, so treat both as approximate. The pins and photo prints (recipe 14) sit above all shapes and stay in full colour (shown). Stack inside the map precomp, top to bottom: per place [null → pin → photo precomp], ellipses 1–3 (Multiply), border (Multiply), adjustment layer, map (shown). Draw direction (measured on preview frames): the line starts at the top middle of the US near the Great Lakes, runs west along the northern border, down the west coast, east along the Gulf, up the east coast and back west along the top; in the result a short gap remains at the top centre: that is the last 2.1% of the path, not yet drawn at End 97.9% (shown; before Trim Paths, the stroke is continuous there). In the finished tour (recipe 16) the trim keys are moved so the outline draws as the camera arrives over North America (said; montage frames 58792–58816 show it a short piece and then nearly closed).
timing and easing: Trim Paths End 0% → 100% over about 1.33 s (32 frames) with a strong slow-in, slow-out: cubic bezier (0.88, 0.14, 0.12, 0.86) (shown). As an After Effects ease (inferred conversion): influence 88% on both keys, speed at each end about 0.16 × the average, peak in the middle about 7 × the average. The ovals do not animate.
variations: The stroke was tried at about 101 px and reduced (shown). The stroke was blue first and changed to yellow (shown). The ovals are one ellipse duplicated and rescaled per place (said).
pitfalls: Leave the shapes above the grey adjustment layer or they turn grey (shown). Use Multiply, not Normal, so the map's lines show through (shown).
build notes: Shape layer contents: "ADBE Vector Shape - Ellipse", "ADBE Vector Graphic - Fill" (Color 0.122, 0.788, 0.973), "ADBE Vector Graphic - Stroke" (Color 0.906, 0.757, 0.310, Stroke Width 51), "ADBE Vector Filter - Trim" (Start, End, Offset). layer.blendingMode = BlendingMode.MULTIPLY. The border path's vertices are hand-drawn round the scan's own coastline; by script, trace it from the map (or sample points along the scan's US border) — the shape follows the artwork. Ease by script: on a 0→100% End move over 1.33 s the average speed is about 75 %/s; KeyframeEase(12, 88) as the first key's out-ease and the last key's in-ease reproduces the curve (handles 0.88, 0.14 and 0.12, 0.86). KeyframeEase(0, 88) would give zero speed at the ends, i.e. (0.88, 0, 0.12, 1), a close but stronger approximation. Layer order: moveAfter/moveBefore relative to the adjustment layer.
unknowns: Each ellipse's drawn size and position in map pixels (only Scale 189% for the first is shown). The exact path vertices. Whether the ellipse had any feather (none visible). The other ovals' scale values. The exact key times (read ±1 frame). The extension's preset name and whether the curve is its default.

## Glossy red pill button that swings up from below in 3D
id: 01-gradient-pill-button-3d-entrance
revision: 9bd8db71
job: call-to-action; support: add-impact, add-depth
status: proven (accepted 2026-11-26)
what it does for a beat: A hook moment where a call-to-action button should arrive as a big event rather than just fade or pop. The button comes up from below, near the camera and tipped back, and settles flat in the middle.
what it looks like: A wide red rounded-rectangle button (corner radius about a quarter of its height, not a capsule) with a soft left-to-right gradient and a slightly lighter thin edge, white "Upload" label and a white upload icon on a black ground. It rises from the bottom edge, large and tilted, and eases down into a flat, centred button.
ingredients:
- Rounded Rectangle tool with a Linear Gradient fill and a Solid Color stroke — built-in; shape layer (shown)
- Text tool — built-in; white text (said)
- Tint effect on the icon PNG — stock; Effects & Presets, searched "tint" (shown)
- Classic 3D layer switch, parenting (pick-whip / Parent column) — built-in (shown)
- X Rotation and Position keyframes with Easy Ease (F9) — built-in (said)
- Graph editor, speed graph — built-in (shown)
steps:
1. Draw a rounded rectangle on a new shape layer with the Rounded Rectangle tool (said; it was already a 3840×2160, 25 fps comp, shown)
   - The tool bar's "14 px" is the stroke-width field (reads 1,4 px, shown); the tool bar has no corner-radius field, so no radius is set here.
2. Set Fill to Linear Gradient and open the gradient editor (said; editor shown). Make two stops, both red: the first a brighter red, the second a bit darker (said; "same hue" is not said). Typed values not visible. (said)
   - Rendered colours sampled on the finished fill: left end about RGB 221–224,11–12,12, right end about 189–192,13–15,13 (measured, rendered, not the stop values). Warning: a saturated red measured on a screen recording can be inflated by a wide-gamut display, so aim for "bright red to slightly darker red", not these exact numbers.
3. Set Stroke to a lighter red than the fill (said). Stroke colour swatch is red (shown).
   - Stroke Width: 1.4 px at first (shown), then raised to 4 px (said "maybe four"; 4 shown)
4. Drag out a wide rounded rectangle, then raise Roundness a lot (said).
   - Roundness: 147 (shown; has the field mid-edit and unreadable)
   - Size: 1734.5 × 566.2 while drawn (shown). It is narrowed later, after the label and icon exist (see step 9).
5. Switch to the Selection tool (V) and drag the gradient handles so the gradient is soft: start point just inside the left edge and a little above centre, end point past the right edge and a little below centre, a faint downward slope (said; the end handle's place is shown, but the start handle is mid-drag there with the mouse on it, so its exact spot is inferred)
6. The faint glowing edge comes from the 4 px stroke of step 3 (said); check the button plays well first (said).
7. Add a text layer "Upload", fully white, sized moderate (said; no size given). Place it right of the icon (shown).
8. Import the upload icon PNG, add Tint (Map Black To white via Swap Colors, Amount to Tint 100 %) so it is white (said "swap colors"; values shown)
   - Scale: 42 % (shown)
9. After the text and icon exist, unlink the shape's Size proportions and narrow it from 1734.5 to 1406.5 wide, height 566.2 (said "unlink"; values shown). Then centre the shape with the Align tool (said/inferred, no menu on screen) so Position reads 1920, 1080 (shown), and move the label and icon by eye to sit centred as a pair (said "eyeballing"). Order matters only for the by-eye placement.
10. Turn on the 3D switch for the shape, text and icon layers (said "make it all 3D"), keep the classic 3D renderer (said, shown "Classic 3D"). Parent the text and icon to the shape layer (said, shown Parent column).
11. Press P and R on the shape; only X Rotation is used (said). Set a keyframe on Position and X Rotation at time 0 and a second pair about a second later (said "one to one and a half seconds"; second key sits at about 1 s 03 f, inferred from the playhead on it).
12. At the second key (the end): Position 1920, 1080, 0 and X Rotation 0° (shown).
13. At time 0 (the start): drag the layer toward the camera by the third Position value, holding Shift (said), and down; then rotate on X (said).
   - Position: 1920, 1489, −3580 (shown)
   - X Rotation: −77° (shown; −78 passed while dragging, −77 settled). The author wants it not completely flat (said)
14. The ease that makes the result is the third-party plugin ease-out the author names (said, 5:19.9; the plugin's name is not clear and no panel is on screen): a strong ease-out, fast at the start and slow at the end, with little ease-in (inferred from the played result: button width about 2.0×, 1.36×, 1.0× of final at three successive redraws). Do this with the plugin, by hand, as in step 15. The author's other option, Easy Ease on all four keys (right-click → Keyframe Assistant → Easy Ease, or F9; said, menu not on screen so path inferred), is shown only as an option and never played; a symmetric F9 ease does not give the result's fast-start, slow-end shape. The speed graph is a dragged-handle state (tooltip "X Rotation 32,20 °/sec" and the pointer on the last key's handle), not a finished ease.
15. By hand, same result: in the graph editor, speed graph (not value graph), drag the last key's handle to the left (said; graph shown, mid-drag) so the speed is tall and narrow just after the first key and tails off long before the end.
layout: Picture is 3840×2160. Finished flat button: 1406.5 × 566.2 px = 36.6 % × 26.2 % of the picture, centred (measured,: box 264 of 719 px wide, 106 of 405 high; matches the typed Size). Label and icon sit centred as a pair, icon at the left; icon is 42 % scale; label "Upload" (ascender to descender) about 30 % of the button height, capital U about 25 %, icon about 34 %, gap between icon and label about 47 px of a 1438 px-wide crop, i.e. 3.3 % of the picture width (all measured on, button 214 px high in that crop). Corners are a rounded rectangle, not a capsule: Roundness 147 is a 147 px radius on a 566 px high shape, about 26 % of the height (half the height, 283 px, would be a capsule); on the result tile the radius measures about 60 of 213 px high, about 28 % (measured). Ground is plain black; no shadow, no glow. Gradient runs along the long axis, brighter red left, darker right, faint downward slope; stroke is a lighter red 4 px, reads as a thin bright rim. Motion (result frames 331.7, 332.0, of source, centre of the picture crop): the button first shows only its top rim at the bottom edge, then is about a third (37 %, measured) wider than its final width, about twice final width with its lower edge wider than its upper edge (so the bottom edge is nearer the camera, measured from the trapezoid), centre about 62 % down the picture, then rises and shrinks to centred. Speed graph shape: peak soon after the first key, then a long slow tail into the last key (ease-out); not symmetric. All three layers move together via parenting. Other traits from the screen: the picture beyond the button is empty black the whole time; the later bounce on icon and text belongs to recipe 02 and is not part of this entrance (the entrance shows icon and label already present).
timing and easing: Two key times, 0 and about 1 s 03 f (28 frames, inferred) on Position and X Rotation only. The result's ease is a strong ease-out (plugin, said 5:19.9; or the hand-dragged last handle, step 15); F9 Easy Ease is the author's other, unplayed option. The graph is mid-drag, so exact influence is not readable. In the recording the viewer redraws about 14 times between (settled) against a 28-comp-frame move, so the preview skipped about half the frames; the result shows the move's path and settle, not every frame. Do not take timing from video seconds.
variations: Could be a pop instead; the author prefers the fly-in because this is the hook (said). Colours can be changed later (said); tint lets the icon colour change later (said).
pitfalls: Use the speed graph, not the value graph, to see the ease (said). Do not make it completely flat at the start (said). Rotation on X only (said).
build notes: Shape layer → Add Rectangle, Rounded Rectangle path Size 1406.5×566.2 and Roundness 147; Fill → Gradient Fill type Linear with start/end points set; Stroke width 4. Layer Transform Position and X Rotation need 3D enabled (threeD = true) on shape, text and icon layers; parent the text and icon to the shape. Keyframe Position [1920,1489,-3580] → [1920,1080,0] and X Rotation -77 → 0 over about 28 frames; set ease with KeyframeEase: high influence (inferred, about 80–90 %) on the last key's in and low on the first key's out and the last key's out; values inferred. Tint effect: Map Black To white. Gradient handle placement (start handle exact spot unknown) and selecting the graph editor mode are by hand. Default comp camera (no camera layer) is used.
unknowns: Gradient stop colours as typed (only rendered colours are known); stroke colour as typed; exact text font and size; the second key time exactly; ease influence/speed values; whether a camera layer or other default view change was used (the active camera is the default); icon source art. The crop is for source video seconds 331.7–332.3 with (full frames at that moment aren't among the kept frames); no kept frame is clean, so cut the result frame from.

## Glowing blue gradient line that draws on from a button
id: 03-glowing-gradient-stroke-line-draw
revision: 7854bb63
job: relate-things
status: proven (accepted 2026-11-26)
what it does for a beat: Reach for it when a button or card needs a connector that grows out of it towards the next idea, with a neon look that stays soft rather than harsh. The curve is drawn with the pen tool, coloured with a multi-stop gradient stroke, lit with stacked built-in Glows and revealed with Trim Paths.
what it looks like: On a black ground, a thin blue S-shaped line leaves the bottom centre of a red rounded button and runs down and to the left. Its core is pale periwinkle, darkest mid-bend and lighter at both ends, with a soft blue halo.
ingredients:
- Pen tool, shape layer with a path — built-in; Pen tool in the toolbar (said)
- Gradient Stroke (linear) — built-in; stroke swatch in the toolbar opens Stroke Options with a Linear Gradient choice (shown)
- Gradient Editor, multiple stops — built-in; "Edit Gradient…" under the stroke's Colors (shown)
- Glow, three copies — stock; Effect > Stylize > Glow, found by searching "glow" in Effects & Presets (shown, panel lists it under Stylize)
- Trim Paths — built-in; the narrator says to go into the shape and add it; the Add menu is not said or shown (menu inferred); its End row shown
- Easy Ease and motion blur — built-in (said)
steps:
0. Precondition: the comp already holds a finished red rounded button with an icon and a label above where the line will go (layer stack: icon, label, button shape, then the line's layer); the button's build is not part of this technique (shown).
1. Select the Pen tool and set the Fill to none (said). Draw on a layer-less comp so a new shape layer is made (inferred).
2. Open the stroke options and change the stroke type to Linear Gradient, then OK (said; dialog with Linear Gradient shown).
3. Open Edit Gradient and choose blues for the stops (said; editor shown).
   - The editor opens on a two-stop pale lavender-grey gradient (shown). The narrator then says they delete some of the clutter in the stroke; what is removed is not shown (said; unknown).
   - End stop colour: #1B49A6, a deep, not-too-bright blue; location 100 % (shown)
   - The narrator warns against very bright blue or red because it looks cheap (said)
4. Draw the line: click a first point (its place at the button's bottom is inferred from the finished line; the narrator does not say where), drag out handles for a smooth curve, add further points with click-and-drag; Alt-drag on a point with the Pen to pull a fresh curve handle out of it; Shift-click to finish with a straight leg (said; tools not on screen for the hotkeys, so the key names are inferred in part). Curves are tidied afterwards with the Selection tool by dragging points and handles (said).
5. Centre the shape layer on the comp: use the Layer's anchor/position so its centre sits at the comp centre; the author snaps to the title/action safe guides to check (said).
   - Layer Anchor Point: 10, 1000 (shown)
   - Layer Position: 1930, 2080 (shown)
6. Make the gradient visible and aim it along the line: select the gradient handles in the viewer with the Selection tool, or type the Start/End Point values; reverse if the colours run the wrong way (said).
   - Start Point: 0, 0 (shown)
   - End Point: 33.9, 2499.2 (shown)
   - Stroke Width: 25 px while editing (shown), later 10 px (shown)
7. Add more colour stops so the line varies in brightness along its length: add a few points, select each and darken some, lighten others (said). Two stop values on screen:
   - Stop at 74.2 %: #314F89 (shown); read before the start stop is lightened in step 14
   - Stop at 21 %: #335AA7 (shown, at 12:42, after step 14; the editor's state then, the stop is not being edited)
   - Five stops in the final editor, the two ends plus three inner ones (shown). Positions on the bar (0 % at its left end, 21 % at 62 of 299 small-frame px, so the bar is 100 %): 0 %, 21 % (location field shown), about 49 % (third stop, measured from the bar: 147 of 299 px), 74.2 % and 100 % (shown).
   - Third stop at about 49 %: a brighter, more saturated blue than the 21 % stop, bar pixel about (47,98,214), roughly #2F62D6 (measured; screen-recording value, wide-gamut caveat; its hex is not shown in a field, so this is a target, not a typed value).
8. Add Glow from Effects & Presets, dragged onto the shape layer (said).
   - Glow Radius: 50 (shown)
   - Glow Threshold: 60 % (shown)
   - Composite Original: Behind; Glow Operation: Add; Glow Colors: Original Colors (shown)
   - Glow Intensity: 0.2 (shown)
9. Duplicate the Glow twice to fake a deep glow (said duplicate; effect names Glow 2 and Glow 3 shown).
   - Glow 2: Radius 100, Intensity 1.0 (shown crop). The narrator speaks of 0.2 for all three; the screen shows 1.0 on Glow 2, so the screen wins.
   - Glow 3: Radius 150, Intensity 0.2 (shown)
   - Before intensities are lowered the glow is far too strong (said)
10. Cut the stroke width to 10 px for a thin line (said; value shown).
11. Put this line layer beneath the button layers so the stroke starts hidden behind the button (said; stack has the line's layer fourth, below the icon, label and button shape).
12. Animate: open the line's contents, add Trim Paths, set a key on End, drag to a different time and set End to 0 so the line grows from nothing (said). End row with a key at the current time and 77 % mid-edit shown; its final values are not on a clean frame.
13. Select both keys and apply Easy Ease; also switch on motion blur for the layer (said).
14. Lighten the first stop (location 0 %) because the line plus glow still reads harsh (said; the narrator also speaks of the other blues, whose values are not shown).
   - Start stop colour: about #88A4DD, HSB 220/38/86 (shown, hex field read last before the editor closes; reads 8CACED and 86A2DB while still dragged); the swatch above it still shows the older, darker colour.
layout: SHAPE IN FRAME-FREE TERMS (measured on full-size, line centre tracked every 35 px down from just under the button; button is 704 px wide in that frame): the visible part of the curve runs 0.42 button widths sideways (298 px, to the left) over 0.55 button widths down (385 px), and is clipped by the picture's bottom edge, so the path goes on beyond it. Direction from vertical: first third about 16° (leaning left), middle third about 55° (measured over y 875–980: 186 px across per 140 down, and 105 across per 70 down), last part about 11° from vertical, so it starts and ends near-vertical with a steep diagonal middle; it is one smooth S-like swoosh with no kink. Tracked centre points (x,y in full-frame px, button bottom centre at about x 2034): (2034,770) (2029,805) (2014,840) (1992,875) (1955,910) (1908,945) (1850,980) (1806,1015) (1750,1085) (1738,1120) (1736,1155). Build it as a share of the button's width, not of the frame, so it holds in a tall frame too. BRIGHTNESS ALONG THE LINE (measured core pixels, screen-recording values, wide-gamut caveat): about (116,131,210) at the line's first visible pixels (y 770) and (107,122,201) 30–40 px lower (y 800–810), (95,105,167) and (91,101,172) at 22–30 % of the visible length (the darkest stretch, mid-bend), back up to (98,111,185) at 42 % and (93,107,200) at 66 %, and (95,117,216)/(84,115,223) near the bottom; so light, darker through the first third of the bend, light again lower down. The dip is moderate (blue channel about 200 to 170, 15 % lower). WHERE THE STOPS FALL: the gradient axis is Start 0,0 to End 33.9,2499.2 (about 2500 px long, shown), and the layer sits so that layer y = comp y minus 1080 (anchor 10,1000, position 1930,2080, shown; scale 100 % and the same values are inferred). The picture's bottom edge (comp y 2160) is layer y 1080; the line leaves the button at about frame y 770 (scale 0.5), about 770-790 comp px above the bottom, layer y about 290-310 (gradient about 12 %). The visible line runs frame y 770 to 1155 (385 frame px) and covers about 12 %-43 % of the gradient; its first part is the button's hidden stretch. Stops: 0 % (lightened) lies above the visible line, hidden; the 21 % stop (#335AA7, layer y about 525, frame y about 878) sits about 28 % down the visible line, the darkest stretch; the third stop at about 49 % (about (47,98,214), brighter saturated blue, layer y about 1225) lies just past the picture's bottom edge (43 %), so the light return near the bottom comes from blending the 21 % stop toward it; the 74.2 % (#314F89) and 100 % (#1B49A6) stops lie off-picture. Aim for a core of about (98,118,221) at the bottom edge. The '% of visible length' figures run from 0 % at frame y 770 (button bottom) to 100 % at the picture's bottom edge (about frame y 1155). Measured (viewer at 66.7 %, picture 959 px wide in the small frame, top cut off by the panel so heights are taken against 16:9). Button is centred, about 37 % of picture width by 26 % of height, centred in the picture. The line leaves the button bottom at x ≈ 50 % of width, about 63 % of the height down, and runs to the bottom edge (100 %) at x ≈ 34 % of width: it moves about 16 % of the width to the left over about 37 % of the height. Shape: starts vertical, bends left through a diagonal middle and ends near-vertical, an S/swoosh. The result frame reads comp time 0:00:01:10, between the two Trim Paths keys (about 45 % End by the linear estimate), yet the line still runs off the bottom because the path is about 2500 px long; do not take it as End 100 %. The line is clipped by the picture's bottom edge, so it continues beyond the comp. Scale note: the viewer picture is only about 1918 px wide inside the 3840 frame, so shares divide by 1918, not 3840. Core line 5–6 px of the full frame, about 0.29 % of picture width (blue >150, measured), matching the 10 px stroke on a 3840 comp (0.26 %). Halo: blue >30 spans about 40 px in total, about 2.1 % of picture width, roughly 3.5 core widths each side (measured); that reach comes from the three stacked Glows (50/100/150). Colour along the line (screen-recording values, wide-gamut caveat; measured core pixels): at y 770 about (116,131,210), darkest mid-bend about (97,107,161), near the bottom about (98,118,221). So the core reads pale periwinkle, light at the button, deepest mid-bend, light again at the bottom, not deep blue; the Glow whitens the core. These are rendered targets, not the stop values typed in the editor. The line is behind the button and only shows below it. Background is flat black; a faint set of grey guide lines and a mouse arrow near the button are editor overlays, not part of the picture. Colours are screen-recording values and mid-tone blues may read more saturated than the render (wide-gamut warning). The example is the author's own build and is the same as the steps; no finished project is shown.
timing and easing: Trim Paths End keyed at 1 s 3 frames of comp time, with a second key about 0.6 s later (estimated from the key spacing). Keys: first key at 1:03 and second about 15 frames later (about 0.59 s, 127 px per second on the timeline), at about 1:18 (shown). End 13.3 % at 1:05 (shown). The values 0 % and 100 % are inferred, not read: 2 frames of 15 is 13.3 %, which fits a linear 0 to 100 before Easy Ease (shows the first key). The visible part grows from the button downward and left (shown). Easy Ease said. Motion blur was switched on (said) but the grow-on is never played in this stretch, so no smear or shutter can be measured; it stays at the default unless a build wants a longer one (unknown).
variations: The narrator says a paid glow plugin can replace the three Glows, but advises the built-in so anyone can follow; colour and stop count are free; four lines could sit side by side or stacked (said).
pitfalls: Very bright blue or red looks cheap, and the glow makes it worse, so keep colours subdued (said). Stacked glows are far too strong until the intensity is lowered (said). Keep the line beneath the shape so its start is not visible (said).
build notes: Brightness along the stroke comes from the gradient stops (light, darker, light); gradient stops cannot be written through the Colors property by script (inferred; not said in the video), so make the gradient once by hand and either save it as an animation preset (.ffx) and apply it with applyPreset (inferred), or build the layer by hand. Without the editor a flat stroke of about (100,112,190) would be the fallback and loses the dip (inferred). Shape layer: Contents > Shape 1 > Path 1 plus Gradient Stroke 1 (Type Linear, Start Point, End Point, Colors, Stroke Width), Trim Paths 1 (Start, End, Offset). Effects: add "Glow" three times (Glow Threshold, Glow Radius, Glow Intensity, Composite Original, Glow Operation, Glow Colors). To reproduce the dip, type the stops listed in step 7 by hand at the positions in layout. The curve can be set by script as a Path with vertices and tangents. Layer order and motion blur switch are scriptable.
unknowns: the hex typed for the third stop (only its bar colour is read) and the initial stop colours; what is deleted in the gradient editor; the grow-on is not played here, so its motion blur smear is unmeasured; comp size; the exact point positions of the path; motion blur shutter and smear.
