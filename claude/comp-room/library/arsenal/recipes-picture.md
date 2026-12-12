# Arsenal recipes: Picture jobs: how the picture has to read, whatever the line says

Generated from the recipe drafts; do not edit by hand. Recipes whose primary job is in this group. Find candidates for a beat with ae_arsenal find; read one with ae_arsenal get, or a section here by its heading.

## Concentric gradient discs from a Repeater with eased scale and rotation
id: 02-repeater-hypnotic-background
revision: 004bb5ad
job: fill-the-backdrop; support: keep-it-alive, reveal-headline
status: proven (accepted 2026-11-25)
what it does for a beat: A calm, minimal animated backdrop for a title or explainer; it sits behind text that pops in with an overshoot bounce.
what it looks like: A pale-lilac field filled edge to edge with soft concentric rings. Each ring is a white-to-purple left-to-right gradient disc, larger than the one inside it, so the whole thing reads as a tunnel that slowly swells and twists.

ingredients:
- Ellipse path on a shape layer — built-in; ellipse tool from the toolbar's shape group (said, 3:31)
- Gradient Fill (linear) — built-in; fill type switched from solid in the layer's Properties panel (said; panel shown)
- Repeater — built-in; Contents > Add > Repeater (said)
- Graph editor easing — built-in; F9 then drag handles (said)
- Hue/Saturation effect — stock; used for recolouring (said, 5:30; panel shown)

steps:
1. Draw one circle in the centre of the comp, holding Shift for a true circle (said). Behind it is a near-white light grey ground (about F2F2F2, shown; whether it is the comp background colour or a layer is not shown, inferred a plain background). Size 410 x 410, stroke none, centred at comp middle (position 960,540) (shown for 410 and 960,540; the comp is 1920x1080 inferred from those values)
   - Anchor/shape position recentred (said "recenter"). Before: layer Anchor Point -85,-17 and Shape Transform Position -85,-17, Shape Transform Anchor 0,0 (shown). After: layer Anchor Point 0,0 and Shape Transform Position 0,0, layer Position 960,540 (shown). The zeroing itself is not narrated and no click is seen; the final state is what matters: ellipse at 0,0 inside the repeater's 0,0 anchor, so the rings are concentric.
2. Change the fill from solid to Linear Gradient (said; shown)
   - Gradient: left stop white, right stop hex C49FFF (RGB 196,159,255); the hex is typed with the editor open (shown). Gradient runs left to right across the disc (shown). Motion blur: not seen on (switch not visible); treat as off.
3. Soften the gradient's middle by editing the gradient's path handles: double-click the line of the gradient on the shape, then drag one end dot toward the left (said), and the other end dot the same way from its own side (said "the same thing with the other side"; its direction is inferred, outward toward the right) so the blend is smoother (result shown; precise handle positions not given)
4. Contents > Add > Repeater (said). 
   - Copies: 3 default, set to 10 (said; shown)
   - Offset: 0 (shown)
   - Composite: Below (shown : default, never changed)
5. Open Transform: Repeater (the repeater's own transform, not the layer's) (said). It first shows Position 72,0 (shown : copies fan out right); set Position to 0,0 so the copies stack in place (said; shown area)
6. At time 0 add keyframes on Scale and Rotation of the repeater transform (100%, 0°) (said; shown)
7. Move forward in time (the second key sits at about 10 s 21 frames in the demonstration: comp time 0;00;10;21 shown), raise Scale to 143.3% and Rotation to about 34.3° (scale shown; rotation 0x+34.3° read in the full-size crop (timeline reads 34.39) graph panel). The values were dragged to taste ("something like that").
8. Select all keys, F9 (Easy Ease), open the graph editor, fit graphs and drag the end handle left, then the other handle left (said; graph with steep start decaying to zero by the last key shown). The curves are speed graphs: very fast early, long slow tail.
9. Squeeze the two keys closer together for a quicker look (said "squeeze in these keyframes"). Later frames show the second key at about 2.9 s (: key marks at about 0 and 3 s).
10. Add text on top with the bounce pop-in from technique 01 (said; shows the word over the rings).
11. Optional recolour: Hue/Saturation effect, play with Master Hue (said). The panel starts at 0°; the author passes through about 162° (timeline, 5:) and lands on Master Hue 0x+91.0°, which turns the lilac rings pink (shown).

layout: Comp picture in the full-size frame is x 984–2902, y 270–1350 (measured), i.e. 1918x1080, scale ~1920x1080.
- Base disc: diameter 21.4% of picture width / 37.8% of height (measured; matches 410 of 1920). Centred.
- Ring radii (viewer time 0;00;01;29 on the long keys), measured along the vertical and horizontal lines through the centre as shares of picture width: 0.107 (base disc), 0.136, 0.172, 0.216, 0.274, 0.346, then an outer edge near 0.43. So 6 to 7 rings are legible; each is about 1.26 times the one inside it. The factor per ring is the repeater scale at that moment (compounding per copy). It reaches 1.43 only when scale lands on 143.3%; on the later squeezed keys (1;25, scale 141.1%, rotation 32.6°) the ratio is about 1.41. The "143%" and these 1.26 describe the same picture at two moments of the swell, not two sizes.
- Start of the move (viewer 0;00;00;15): a single disc about 55% of the picture width across (largest copy radius about 0.275), with the ten copies bunched inside it, so the light-grey ground shows all round; scale per copy at that moment is about 1.11 (inferred from 0.275/0.107 over nine steps). By 1;15 the rings fill the picture.
- Gradient and twist: each ring is the same white-to-purple gradient, but rotation compounds per copy, so the base disc is purple at its right while the outer rings are purple at left and bottom and nearly white at upper right. Colours measured (display gamut caveat): bottom-left corner C8A4FF, just right of the base disc CFB5FE, upper-right corner FBFBFD.
- Rings overlap with hard edges and no shadow; each larger ring sits behind the smaller ones (Composite Below) (shown).
- Ground: near-white light grey, covered by the rings once they swell.
- Every copy carries the effect; one layer, no shadows.
- Motion: animated. Viewer time reads 0;15, 1;15, 1;29, 3;18 across while the timeline stays at 0, so it is a running preview. Fast start, long tail: per-ring ratio is about 1.11 at viewer 0;15, 1.26 at 1;29 and about 1.42 at the end value, so about 26 % of the scale change has happened by 0;15 and about 60 % by 1;29. Twist direction: clockwise on screen with positive rotation; the purple side runs from right (base disc) to lower right, bottom and left (outer rings) (shown). The work area runs from 0 to about 13 s (end marker about 13.1 s on the ruler). Speed from keys: scale 100%→143.3% and rotation 0→34.3° over the key gap (about 10.7 s on the first keys, about 3 s once squeezed); loop length in redraws was not counted.
- Recoloured variant (after step 11): same rings, pink (Master Hue 91°), lighter toward the upper right.

timing and easing: Two keys on repeater Scale and Rotation; start at 0 s, end about 10.7 s in the first demo and later about 3 s after squeezing. Easy ease with the first-key handle pulled so the speed is high at the start and falls to zero at the last key; tooltip at first handle read speed 0 %/s influence 2.31% (shown; read with the cursor on the handle, probably mid-drag). The very steep start implies the first key's outgoing handle was pulled to a very small influence (inferred); which handle "end handle" means in step 8 is not stated. Speed values not otherwise given.
variations: Squeeze the keys for faster movement; slow for hypnotic feel; recolour via Hue/Saturation Master Hue; pair with the bounce text.
pitfalls: Use the Repeater's own Transform, not the layer's Transform (said). Click directly on the gradient line when editing it or it may not work (said).
build notes: Shape layer > Ellipse 1 (Size 410,410) with Gradient Fill (Type: Linear), start point left, end point right, stops white and #C49FFF. Add Repeater: Copies 10, Offset 0, Composite Below; Transform: Repeater 1: Position 0,0, Scale 143.3%, Rotation ~34°, keyframed with ease. Gradient handle smoothing (step 3) is done by hand; in script, add a mid-point stop or adjust the gradient midpoint. Anchor Point of repeater is 0,0 so scaling is about the disc centre.
unknowns: Exact gradient midpoint position after smoothing; exact handle influence values of the ease; loop length of the preview in redraws; real-time speed of the playback; text-free result window; comp size not displayed in the frames I viewed; motion blur switch not seen (treated as off).

## Frosted glass bar refracting a smeared gradient star
id: 05-glass-bar-refraction
revision: 31249974
job: fill-the-backdrop; support: add-depth, reveal-headline
status: proven (accepted 2026-11-25)
what it does for a beat: A premium title or UI backdrop: a pill-shaped pane of frosted glass sits over a soft, flowing colour field and bends what lies behind it. Reach for it when text needs a rich, calm, frosted-glass ground.
what it looks like: On black, a streaky, blurred ribbon of blue, amber, red and pink flows horizontally. A rounded pill with a thin bright rim sits across it; inside the pill the colours are brighter, blurrier and shifted sideways, so it reads as refracting glass. A mirrored smear spills below the pill.
ingredients:
- Shape layer with Polystar (star) and linear gradient fill — built-in; star tool in the toolbar (said, 11:07)
- Expression on Rotation — built-in (said)
- Fast Box Blur — stock; Effects & Presets (said)
- Wave Warp — stock (said)
- Turbulent Displace — stock (said; added at the end only)
- Rounded Rectangle shape layer, duplicated; Size property linked by pick whip — built-in (said)
- Layer Styles > Inner Glow — built-in (said; menu shown region as right-click, layer styles)
- Adjustment Layer switch — built-in (said)
- Exposure — stock (said)
- Displacement Map — stock (said; screen)
- Optional: a text-reveal preset from a paid pack for a white script word on top (said; the preset is not shown in detail)
steps:
1. Comp on black (shown : black viewer). Draw a star with the star tool near the centre (said; its Shape Transform position reads -7,10, shown).
   - Type: Star (shown); Points: 8 (shown)
   - Inner Radius 186.8, Outer Radius 128.3 (shown). Stroke: none, Fill on. (shown)
2. Change Fill from Solid to Linear Gradient and open the gradient editor; make four colour stops. (said; shown)
   - Stop at 0 %: 55A4FF blue (shown)
   - Stop at 30.5 %: FFC655 amber (shown)
   - Stop at 64.7 %: FF5555 red (shown; the author nudged the position, said)
   - Stop at 100 %: FF9090 pink (shown)
   - Gradient runs left to right across the star (shown). Author advises light colours (said).
3. Name the layer BG. Alt-click the Rotation stopwatch and type a time multiple for constant spin. (said)
   - Rotation expression: time*20 (said)
4. Add Fast Box Blur to BG. (said)
   - Blur Radius: 15 (said; shown)
5. Add Wave Warp to BG. (said)
   - Wave Type: Uncircle (said 12:29; shown)
   - Wave Height 200, Wave Width 200 (said; shown)
   - Direction 0° so the smear is horizontal (said; shown)
   - Wave Speed 0 (said; shown)
6. Draw a rounded rectangle at the centre; Fill solid black; name it Bar. (said)
   - Size seen: 369 × 130 at that point; Roundness 158 (shown, timeline 13:00 frames; value read from the changed list)
   Layer order top to bottom: Edge (1), Bar (2), BG (3) (shown layer panel). The author also recentres the star layer and the Bar layer after drawing them (position/anchor edits; values not read). (shown/inferred)
7. Duplicate Bar and name the copy Edge. Link the two Size properties with the pick whip, Edge's Size following Bar's (direction inferred from the expression); unlock proportions to change only X. (said)
8. Animate the Size X: stopwatch on, squeeze narrow then widen later; select both keys, F9, and in the graph editor make a peak on the left of the curve (said; "fast-out" is not said). 
   - Size at comp time 0: 321 × 130 (shown, key diamond on Size, pill measures 321 px). The later key value is unknown; the result pill measures ≈498 px at preview time 2;13, but the pill may still be growing there, so that is not known to be the end value. The values 56 and 501 seen in the timeline were passed while dragging, not keys. Exact key times: unknown.
9. On Edge: Layer Styles > Inner Glow. (said)
   - Blend Mode Screen, Opacity 75 %, Technique Softer, Source Edge, Choke 0 %, Range 50 % (shown)
   - Colour: swatch is pale yellow with Size 5.0 (shown); the author later says white (said, 14:11); set white.
   - Size: raised from 5 to 34.0 (final panel value 34.0, timeline note; said "bump up")
10. Collapse the Inner Glow property group in Effect Controls (said "close it down" at 14:18; Size stays 34.0, so the glow is not shrunk), then turn Edge's eye off (order: inferred). Turn Bar into an adjustment layer with its switch. (said)
11. On Bar add Fast Box Blur, then Exposure, then Displacement Map. (said)
   - Fast Box Blur Radius: 9.1 (shown; narrator says about nine)
   - Exposure: 0.50 (shown)
12. Displacement Map settings. (said)
   - Displacement Map Layer: the Edge layer, source "Effects & Masks" (said; shown "Effect"). Trap: the layer list defaults to Bar (shown), so pick Edge explicitly.
   - Use for Horizontal: Red (shown); Use for Vertical: Green (shown)
   - Max Horizontal Displacement: 68 (shown; said "around 70")
   - Max Vertical Displacement: 46.0 (shown, landed; said 45; reads 40.0 mid-change)
   - Displacement Map Behavior: Center Map; Expand Output on; Wrap off (shown)
13. Optional finish: tweak the star (e.g. Outer Radius ≈94, Inner ≈153) and add Turbulent Displace on BG (Displacement Turbulent, Amount 50, Size 100, Complexity 1) so the smear is less perfect. (shown panel; said)
14. Optional: white script text on top with a blur-up preset from a paid pack. (said)
layout: (Share measures are of the crop at the result frame, not the comp, because the viewer is at 225 % and clipped; measured.); where the colour sits against the pill: the lit colour mass is centred on the pill's height (its centroid about 50 % down the result crop, the pill's centre about 49 %), with colour both above and below the pill, and the row through the pill's centre lit across the pill's right two-thirds while its left third stays dark (measured on the result frame; this placement is what the star's position under the bar must give, inferred: the video does not show the star being placed for this frame)
- Pill: ~54 % of crop width, ~26 % of crop height, ends fully round, centred slightly left of crop centre (measured).
- Rim: thin bright edge, widest and brightest on the lower-left curve, thin amber/white; top edge a faint blue-white hairline (measured).
- Inside the pill: the left third is black (inferred: displaced image shifted away), colours brighter (exposure 0.5) and more blurred than outside.
- Outside colours: a fan of blue/amber above, pink/red mirrored below the pill's lower edge; in the 2045-wide crop a hard lower streak at the pill's bottom height (y≈685 of 1100) runs x≈170–1840 against pill x≈455–1575, about 14 % of crop width beyond each end; a hard upper streak at y≈237, well above the pill top (y≈405), runs x≈410–1700; a faint blue/amber smear sits above it (y≈120–235) (measured). Streaks inferred to come from Wave Warp on BG, not from the bar.
- Black background, no grain.
- Bar is a single pane; Edge is hidden and only drives displacement. The rim seen is inferred to come from the displacement of Edge's inner glow acting on Bar's backdrop (Edge hidden).
- Finished example vs build: the finished clip at 16:00 shows the same pill with a white script word, a smaller star and turbulent displace; the hand-built state at 14:55 has the star at 128.3/186.8 and no turbulence.
timing and easing: Bar Size has keys narrow-to-wide, but key times are not shown (layer collapsed) and not said; the preview time display moving 0;00;01;19 → 0;00;02;13 is only where the preview had reached, not a key time. Graph editor: a peak on the left; influence not shown. Star spins at 20°/s from the expression. Wave Speed 0 so no wave motion.
variations: Change the star's points, radii and colours for different looks (said). Inner Glow size on Edge controls how much distortion appears at the rim (said). Move the star under the bar to get other effects (said).
pitfalls: Pick light gradient colours (said). Inferred (not an author warning): keep Edge in the comp with its eye off, because the Displacement Map reads it. The author wishes it had been 4K (said).
build notes: Shape Layer > Polystar; Gradient Fill with 4 stops; Rotation expression "time*20"; Fast Box Blur (ADBE Box Blur2); Wave Warp; Exposure; Displacement Map; Turbulent Displace. Edge→Bar link: Size on Edge with expression thisComp.layer("Bar").content("Rectangle 1").content("Rectangle Path 1").size. The adjustment-layer switch and graph editor ease are done by hand. Layer Styles inner glow can be added by hand.
unknowns: the exact Roundness/Size of the final pill; the displacement map layer's precise source at 14:49 (said Edge, effects and masks); the text preset's name and settings; the Bar-layer comp size; the true comp-share sizes of elements (viewer zoomed and clipped); easing influence values; a clean result frame is but cursor-free only at the crop shown; the star's exact start rotation.

## Frosted-glass pill built from three stacked shape layers
id: 01-frosted-glass-pill-from-adjustment-shape
revision: 0a854efa
job: add-depth; support: finish-the-look
status: proven (accepted 2026-11-26)
variant of: 05-glass-bar-refraction
differs: Shared: a rounded-rectangle shape layer switched into an adjustment layer (parent step 10) with Fast Box Blur on it (parent step 11), over a stack of same-size pill copies, so the pill blurs what lies behind it. Here the pill is 1350 x 315 with Roundness 110; in the parent the Bar is 369 x 130 with Roundness 158 (parent step 6, comp size not given). Here Fast Box Blur Blur Radius is 30 with defaults and is the only effect; in the parent the Bar blurs at 9.1 and adds Exposure 0.50 and a Displacement Map (parent steps 11-12), and this recipe has no Exposure or Displacement Map. Here the two copies stay visible and plain: "Depth" is a black pill at 5 % opacity and "Stroke" is a 4 px CCCCCC outline with no fill; in the parent the one copy, Edge, carries an Inner Glow of Size 34.0, has its eye turned off, and only feeds the Displacement Map (parent steps 9-10 and 12). Here the ground is the comp's own flat near-white Background Color so the blur is not visible; in the parent the ground is black with a spinning, blurred, Wave Warped gradient star (parent steps 1-5). Here nothing is animated (still); the parent keys Bar Size X narrow to wide (parent step 8, key times unknown). Here a Null is added at the end for parenting; the parent's section has no null. In both the rim is inferred, not shown as a cause: here the blurred edge of the 5 % Depth pill, in the parent the displaced Inner Glow of Edge (parent layout).
what it does for a beat: Reach for it when a card, banner or notification has to sit in front of a busy picture and look like frosted glass: it blurs whatever is behind it and gets a faint tint and a thin light outline. It is the base card that later techniques animate.
what it looks like: A wide bar with rounded corners (radius about a third of its height, short straight side between them), a pale grey body slightly darker than the near-white ground, a thin light-grey outline, and a soft lighter rim just inside the outline. The ground behind it is flat, so the blur itself cannot be seen in this example; only its edge effect shows.

ingredients:
- Comp Background Color (Composition Settings) — built-in; shown
- Rectangle tool / Rectangle Path (Size, Roundness) — built-in; shown
- Shape layer Fill and Stroke — built-in; shown
- Adjustment Layer switch on a shape layer — built-in; shown (icon lit on the layer row)
- Fast Box Blur — stock; found by typing "box" in the Effects & Presets search (shown; the narrator's word is "fastbox blur", the screen reads Fast Box Blur)
- Null object — built-in (made at the end of the segment, shown)

steps:
1. Make a 1920 x 1080 comp at 30 fps, 5 s (shown in Composition Settings; 5 s also). Set the comp's own Background Color in Composition Settings (no ground layer is made): the dialog reads 000000 black before (shown), then FFFFFF is typed/picked (shown, cursor still on the picker, so not proven final), and the settings swatch returns labelled "White" (shown). The narrator asks for solid white or a very subtle grey (said). The rendered ground measures 250/250/250 (measured); the swatch looks slightly off-white, so the final typed value is unknown.
2. Draw a rectangle with the Rectangle tool in the comp; it starts with a black fill and a purple-blue 11 px stroke (shown).
   - Rectangle Path > Size: 1350 x 315 (shown). The narrator says "350" and the first typed value is 290 (shown); the screen's final value is 315, so the screen wins.
   - Rectangle Path > Roundness: 110 (said; shown). Smaller than half the height (157.5), so the ends are not half-circles: each corner is rounded and a straight vertical side runs between the two corners (shown, measured: straight run about 110 comp px = 35 % of the outline's height, corner radius about 102 comp px = 0.33 of the height; on paper 110 would leave 95 px straight, the measure is within reading error). Scale Roundness with the card: Roundness = about 0.35 x the card's height (110 on 315).
3. Rename the shape layer to "Notification", centre it in the comp with the Align panel (Align Layers to: Composition) (said; Align panel shown). (inferred: centred both ways, as its centre sits on the picture's centre.)
4. Move the anchor point to the shape's centre with Ctrl+Alt+Home (said; shortcut itself not on screen).
5. Set Stroke to 0 px on the layer (said; shown toolbar "0 px").
6. Duplicate the layer twice. Rename the lower duplicate "Depth" and the upper one "Stroke" (said; names shown). Final order top to bottom: Stroke, Notification, Depth (shown).
7. On "Stroke": remove the fill, give it a visible stroke colour and 4 px width (said; "4 px" shown). At this point the colour is only a first visible one (a dialog reading 5C5C5C while being dragged, not final); the brighten to CCCCCC comes later, after the blur (step 11). Stroke on "Notification" and "Depth" stays 0 px.
   - Stroke colour at this step: first visible colour, e.g. 5C5C5C (shown while dragged; not final)
   - Stroke width: 4 px (said; shown)
8. Select "Notification" and switch it into an adjustment layer (said; lit icon shown). It now filters whatever is below it (said); that it only filters inside the shape's outline is inferred.
9. Select "Depth" and set Opacity to 5 % (said; shown, row "Opacity 5 %"). Its fill stays black, so it reads as a very light grey tint.
10. Apply Fast Box Blur to "Notification" (shown).
    - Blur Radius: 30 (said; shown)
    - Iterations: 3 (shown, default)
    - Blur Dimensions: Horizontal and Vertical (shown, default)
    - Repeat Edge Pixels: off (shown, default). (Inferred, not said or shown as a cause: the soft rim in layout is most likely the blur of the 5 % Depth pill's edge reaching the lighter ground inside the adjustment area.)
11. Last stroke change: on "Stroke" set the colour to CCCCCC (shown, dialog at 0.8/0.8/0.8, cursor on OK; narrated at 2:21). Then add a Null above the stack to later drive the shape layers (said; null shown). Parenting is the next technique.

layout: Picture means the 1920 x 1080 comp. Pill path is 1350 x 315 (steps); the 4 px outline is centred on that path, so its outer edge sits about 2 px outside it, about 1354 x 319 on paper, measured 1352 x 316 (within error at half scale). Outer edge as measured (of the outline measured 1352 x 316 px at comp scale from 676 x 158 on the frame's 960 x 540 picture), so about 70.4 % of the picture width and 29.3 % of its height, centred (centre at 960, 540). Corners are rounded, not full half-circles: corner radius about 102 px measured (0.33 of the pill's height, 7.5 % of its width; Roundness 110 gives 110, 0.35), with a straight vertical side about 110 px (35 % of the height, measured 55 px on the 960-wide frame picture, outline 157 px tall) at each end. A builder at another card size sets Roundness = 0.35 x card height (110 x 0.72 = 79 at a 970 px-wide, 226 px-tall card). Outline about 4 px (0.3 % of the pill's width), colour CCCCCC typed, rendering about 202/255 at its darkest because it is anti-aliased and thin (measured). Body: the ground is 250 and the pill's flat centre measures 236, i.e. a 5 % black layer over the ground (250 x 0.95 = 237.5 on paper; measured 236). Soft rim: inside the outline the body is lighter, from about 242 at the edge down to 236 over about 20 frame px to reach 237 (about 40 comp px, roughly 12 % of the pill's height; 244 to 237 over about 18 px at the top), and 236 only after about 44 frame px on all four sides, equal at the ends and top and bottom (measured). Inferred: the rim is the blurred edge of the 5 % Depth pill, reaching the lighter ground inside the adjustment area (the 250 outside to 236 centre gradient). The blur is not visible as a blur of a picture since the ground is flat. No drop shadow, no glow, no grain. The ground is the comp background colour, flat 250 grey across the whole frame. Objects carrying the effect: one pill (three layers stacked at the same size and position). The null and any text or logo come later; the result frame has none of them.
timing and easing: none given (a still).
variations: The narrator says the ground can be white or a very light grey and that the outline colour can be anything visible that you then brighten. Values after that are described as adjustable but no ranges given.
pitfalls: none given.
build notes: Layer names Notification, Depth, Stroke are labels used here, not required. Shape layer with Contents > Rectangle 1 > Rectangle Path 1 (Size, Roundness), Fill 1, Stroke 1. Duplicate with Ctrl+D. Adjustment Layer is the layer switch in the layer's switch column (layer.adjustmentLayer = true by script). Effect: "Fast Box Blur" with Blur Radius, Iterations, Blur Dimensions, Repeat Edge Pixels (match name likely ADBE Box Blur2, not confirmed). Ctrl+Alt+Home is "Pan Behind"; the Align panel and anchor moves are by hand. Fill removal on Stroke layer: delete the Fill 1 group.
unknowns: Comp background colour's final typed value (the shown picture is 250/250/250). Whether Depth's fill was left black (it appears so, shown default black fill, not re-confirmed). Why the example uses Fast Box Blur 30 over a flat ground; a busy backdrop is not shown in this technique. Exact corner position values for the centring align (only the result is shown).

## Window-light shadow map over a flat layout
id: 01-shadow-map-overlay
revision: 73f75aaa
job: add-depth; support: finish-the-look, establish-place
status: proven (accepted 2026-11-16)
what it does for a beat: Makes a flat title card or layout look as if it sits in a room with sunlight falling through a window: long soft diagonal shadows with light bands between them. Reach for it when a clean graphic looks too digital and needs contrast and a sense of place without any 3D.
what it looks like: A pale grid-paper background with a black brush-lettered title and small logos. Two broad grey shadow strips run diagonally from upper left to lower right, a large shadow fills the upper-right corner, and the white bands of "sunlight" between them are crossed by short grey bars, like window frames. The shadow darkens everything it covers, title included, and its edges are soft.
ingredients:
- Solid layer — built-in; Layer > New > Solid (the dialog is shown; the menu is not)
- Pen tool masks — built-in
- Multiply blend mode — built-in; layer Mode column
- Fill — stock; Effect > Generate > Fill (the Effects & Presets search shows it under Generate, cut from source)
- Mask Feather — built-in
steps:
1. Start from a finished flat composition, 1920 x 1080 at 23.976 fps, holding the artwork (here one precomp of the title on a pale grid background, plus a separate adjustment-style layer above it). (shown for the size; for 23.976 fps)
2. Make a new solid the size of the comp. (said; Solid Settings dialog shown)
   - Width: 1920 px, Height: 1080 px, Square Pixels (shown, crop)
   - Colour: a mid grey (shown; the Fill effect in step 7 decides the final colour, so this value does not matter)
3. With the solid selected, take the Pen tool and draw a long, narrow four-point mask that runs diagonally down to the right and gets wider the further it goes from its start; let both ends run well outside the comp. (said; pen tool active, mask shown)
4. Draw a second strip of the same kind parallel to the first, leaving a band of open space between them; that open band becomes the sunlight. (shown)
5. Draw two small, thin parallelogram masks across the open band between the strips, roughly at right angles to the strips, so the light band is broken into window panes. (said "smaller rectangle ... in the middle to simulate a window"; shown, blue masks)
6. Draw a fifth, large mask that covers the upper-right corner of the comp above the upper strip. (shown; not mentioned in the narration)
   - All five masks: mode Add, Inverted off (shown, crop of the mask list)
   - Mask order as built: strip, window bar, strip, window bar, corner shape (shown)
7. Put the solid above the artwork and set its blend mode to Multiply. (said; Mode menu open with Multiply highlighted; landed as Multiply)
   - In the build the solid sits second, under the adjustment-style layer and above the artwork (shown); in the pre-made version at 20 s it is the top layer (shown). What the layer above does is not shown, so whether the order matters is unknown (inferred).
8. Add Fill to the solid and use its Color to set how dark the shadow is: any grey between white (no shadow) and black. (said; Fill controls shown)
   - Fill Mask: None; All Masks: off; Invert: off; Horizontal and Vertical Feather 0.0; Opacity 100.0% (shown)
   - Color: the narrator drags the picker while talking; the dialog shows #737373 and #636363 (cut from source), but neither is the value that lands. After OK the swatch reads about RGB 164 grey, #A4A4A4 (shown, measured from the swatch pixels). By, with nothing said, it reads about RGB 139, #8B8B8B (shown, swatch pixels). That darker value stays to the end of the chapter and is the one in the result, so use 139 (inferred: it is the last value on screen). It also matches the darkness of the pre-made version at 20 s (measured, see layout).
9. Feather every mask a little to soften the shadow edges. (said; select all masks and press F for Mask Feather, shown)
   - Mask Feather: 42.0, 42.0 pixels on all five masks (shown; 40 was still being dragged)
layout: The result is the build (the same masks as) with Fill 139, played back; a settled Linear Wipe from technique 02 sits on the layer and clears nothing visible there. Geometry was measured (picture 1714 x 960 px, clean, Fill 164) and darkness on the result frames. The pre-made version at 20 s (picture 1446 x 812) is a different file, given only as a reference below; these steps do not reproduce its geometry. Directions are given on the picture, with y going down.
- Shadow darkness (measured): lit paper about 249 grey. Shadow 136–137 in the result at Fill 139 (0.55 of the lit level, measured across a 5 x 5 grid of samples) and 160 at Fill 164 (0.64). Multiply with a grey Fill gives shadow = paper x Fill/255. The pre-made version measures the same 0.55. The shadow also darkens the black title and logos where it crosses them; they stay black.
- Coverage (measured): shadow covers about 57–60% of the picture and light about 35–41%.
- Strip angle (measured): the strip edges run down to the right at about 25–33° below horizontal in the build and about 45° in the pre-made reference (an edge-direction histogram of each frame). The window bars run roughly at right angles to the strips.
- Bands in the build, (measured along the picture edges, as shares of width W or height H): along the left edge, light 0–0.24 H, shadow 0.24–0.46 H, light 0.46–1.0 H. Along the right edge, shadow 0–0.65 H (the corner shape and upper strip), light 0.65–0.81 H, shadow 0.81–1.0 H. Along the top edge, light 0–0.08 W, shadow 0.08–0.24 W, light 0.24–0.38 W, shadow 0.38–1.0 W. Along the bottom edge, light 0–0.42 W, shadow 0.42–0.71 W, light 0.71–0.81 W, shadow 0.81–1.0 W. The large lower-left area is lit, the upper-right corner is in shadow, and two lit bands cross the middle diagonally.
- Window bars: two short shadow bars cross the lit band just above and around the title's left half and middle, each about 0.03 H thick and about 0.15–0.2 H long (estimated). The pre-made reference has three or four such bars, which break its light bands into separate panes.
- Edge softness (measured, 10–90 % of the step across the edge): about 4 % of the picture height in the build (vertical crossings of about 44 px at a 33° edge give about 37 px perpendicular, 3.9 % of H), from the 42 px feather in a 1080 comp; about 2.2 % in the pre-made reference, which is sharper. Pre-made reference, as a whole: same darkness as the result, strips at about 45°, three or four bars and sharper edges (smaller feather). Its band positions along the edges are: left edge, light 0–0.16 H, shadow 0.16–0.44 H, light 0.44–1.0 H; right edge, shadow 0–0.75 H, light 0.75–1.0 H; top edge, light 0–0.11 W, shadow 0.11–0.36 W, light 0.36–0.53 W, shadow 0.53–1.0 W; bottom edge, light 0–0.29 W, shadow 0.29–0.45 W, light 0.45–0.68 W, shadow 0.68–0.86 W, light 0.86–1.0 W. To aim at it, steepen the strips to 45°, add a bar across each light band and lower the feather to about 25 px (inferred from the softness).
- Background: pale paper with a fine grey grid and slight grain. That belongs to the artwork, not the shadow.
- The opening 10.6–17 s shows the same idea on other finished layouts (a dark title on a beige ground), with light patches at a similar diagonal.
timing and easing: none given (static). Technique 02 animates it.
variations: Any arrangement of masks works, so the window shape is free; the darkness is set with the Fill colour, anywhere between white and black. (said)
pitfalls: none given
build notes: By script, add a solid (`comp.layers.addSolid([0.5,0.5,0.5], name, 1920, 1080, 1)`), then add masks with `layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom")` and set "ADBE Mask Shape" to a Shape with four vertices, closed. Make each strip about 0.10–0.20 H wide at its start and wider at its far end, with both ends outside the comp. Set `maskMode = MaskMode.ADD` and Mask Feather ("ADBE Mask Feather") to [42,42]. Use `layer.blendingMode = BlendingMode.MULTIPLY`. Fill's match name is "ADBE Fill"; set its Color to [0.545,0.545,0.545] (139 grey), as in the result. To match the result, check the shadow-to-paper ratio (about 0.55) rather than the colour number, because paper that is not white changes it.
unknowns: The exact mask vertex positions, read here only from pictures. Why the Fill changes from 164 to 139 off-narration. The pre-made version has more window bars, a steeper angle and sharper edges than the build; its own mask and feather values are not shown. During 20.2–21.5 s the pre-made shadow pattern changes while the comp time stays at 0:00:04:09; what is being changed is not shown or said. The mouse pointer is inside the picture throughout the result window (it sits on the title), so no fully clean frame exists for the build; is clean but falls during a pan, so it holds no window. The reference crop leaves out the bottom 12 % of the picture, because the pointer passes through there.

## Soft diagonal wipe-on for a shadow map
id: 02-shadow-map-wipe-on
revision: 81a89eb7
job: add-depth; support: reveal-headline
status: proven (accepted 2026-11-16)
what it does for a beat: Brings window-light shadows into a shot as if the sun had just come out: the shadow sweeps across the layout along the strips over about a second instead of popping on. Use it on the opening beat of a title card that carries a shadow map.
what it looks like: On a pale grid-paper title card, grey diagonal shadow strips and window bars spread in from the upper left with a very soft leading edge and fill the frame towards the lower right within about two-thirds of a second, while the title fades in. They end at full strength over almost the whole frame.
ingredients:
- The shadow map from 01-shadow-map-overlay — a solid with five pen masks, Multiply, Fill, Mask Feather 42 (see the figures below)
- Linear Wipe — stock; Effect > Transition > Linear Wipe (inferred; the menu is not shown, the effect appears in Effect Controls). The speech recognition hears "linear white"; the screen shows Linear Wipe, and the screen wins.
steps:
1. Build the shadow map first (01-shadow-map-overlay), so this recipe stands alone (shown):
   - comp 1920 x 1080, 23.976 fps, pale grid-paper artwork with a black title
   - a comp-size solid above the artwork, blend mode Multiply
   - masks, all Add with Mask Feather 42 px: two long strips running down to the right at about 25–33° below horizontal and widening along their length, two short window bars crossing the light band between them, and one large shape covering the upper-right corner
   - Fill effect on the solid with Color about RGB 139 grey (#8B8B8B; swatch measured) and Opacity 100%, which makes the shadow about 0.55 of the paper's brightness (measured on the result, see layout)
2. Add Linear Wipe to the same solid, below Fill in the effect stack. (said; shown)
   - Defaults on adding: Transition Completion 0%, Wipe Angle 0x+90.0°, Feather 0.0 (shown)
3. Turn Wipe Angle until the wipe edge lines up with your design. The author matches it to the window bars, so the edge runs roughly at right angles to the strips. (said: match the angle to the design; the angle lands at −49°)
   - Wipe Angle: 0x−49.0° (shown)
   - To check the angle he scrubs Transition Completion to 44% with Feather 0 and to 52% after Feather is raised to 139.0 : the lower-right part of the shadow is cleared and the upper-left part stays, along a straight edge that rises to the right at about 50° from horizontal (shown)
4. Raise the wipe's Feather so the leading edge is very soft. (said "don't forget about the feather")
   - Feather: 139.0 (shown)
5. Keyframe Transition Completion so the shadow wipes on. (said "keyframe the completion")
   - First keyframe at 0:00:00:00: 100% (shadow fully hidden) (shown, timeline value at the current time)
   - Second keyframe about 1 s later (0:00:01:00 on the time ruler), shown with the hourglass Easy Ease icon (shown; keyframe icons in a crop of a frame cut from source)
   - Value at the second keyframe: about 0% (inferred from the picture). The settled frames show full shadow (136 grey) right into the top-right corner (median of x 2560–2620, y 375–440 in full-size pixels) and into the lower-right corner (136 grey, measured on a frame). At 15% with this angle the lower-right corner would be clear or fading, because the lower right is the last part this wipe uncovers (at 44% the lower right is already clear and the upper left still shadowed). Effect Controls reads 15% during the playback, but that reading comes straight after a jump cut: the author is still scrubbing Completion (0%, 4%); the Completion stopwatch is already blue (shown in a crop), but the layer is collapsed, so the keyframes are not in view and nothing ties the 15% to the key. The first key is a plain linear diamond.
layout: Measured on frames cut from the playback, picture about 1730 x 973 px in the full frame:
- Final state (comp time after 1 s): shadow at 130–138 grey on paper at about 249 grey, the same 0.55 ratio everywhere I sampled, including the top-right corner. The wipe has cleared nothing visible: it reads as the full shadow map (measured over a 5 x 5 grid of samples on the frame), which is why the second key is taken as about 0%.
- Strips run down to the right at about 25–33° (from 01). The wipe edge, measured at 44% without feather, rises to the right at about 50°, so it crosses the strips at roughly 80°. The edge therefore travels along the strips' length.
- Motion, in comp time (viewer timecode read in crops): at 0:00:00:05 the upper-left part of the frame (about 40 % of the final shadow) already carries shadow and the lower right fades out over a very wide soft edge. At 0:00:00:11 shadow reaches past the title. At 0:00:00:17 it is almost complete. At 0:00:01:05 it holds still. The reveal travels from the upper-left corner towards the lower-right corner: the edge rises to the right at about 47–50° and moves about 43° below horizontal, at about 2.4 picture heights per second while it crosses the frame (measured on the arrival time of every pixel, proof review 02; arrival order checked on frames cut at 77.50, 77.60,: upper left first, lower right and right edge last). Most of the change happens in the first 0.5 s, with the end eased.
- Arrival target (measured): share of the final shadow present, in time from the first frame of the looped preview (no shadow): about half by 0.15–0.25 s, 90 % by 0.35–0.5 s, complete by 0.55–0.7 s. Two ways of finding comp time give the ranges (the loop's first frame, and the viewer timecode, which steps in real time); my own pass over frames cut every 1/60 s gave 55 % at 0.15 s, 89–92 % at 0.33–0.38 s, 98 % at 0.53 s, 100 % at 0.68 s.
- At the same time the title fades in letter by letter (at 0:00:00:05 the last letter is still missing). That animation is part of the artwork, not of this technique.
- The shadow-map geometry (bands, bars, edge softness about 4 % of the picture height) is as given in 01-shadow-map-overlay.
timing and easing: Transition Completion 100% at 0 s to about 0% at about 1 s; the second key is Easy Ease and the first is linear (shown keyframe icons). The ease's influence values are not shown. These keys and the measured arrival (layout) do not agree: the second key sits at 1.0 s on the ruler (crop of a frame: key at the 01s tick), yet the shadow is complete by about 0.6 s; a build with exactly these keys, Feather 139 and −49° reached half at 0.44 s and complete at 0.85 s, about 0.25 s late (proof 02). Aim for the measured arrival; the shown keys alone do not reach it, and what closes the gap (a stronger ease, an earlier key) is not shown.
variations: The wipe angle should follow whatever shadow design you drew. (said)
pitfalls: Remember the wipe's Feather, or the shadow arrives behind a hard straight edge (said; shows the hard edge at Feather 0).
build notes: `layer.property("ADBE Effect Parade").addProperty("ADBE Linear Wipe")`, then set "Transition Completion" (percent, 0–100), "Wipe Angle" (degrees, −49) and "Feather" (139) by display name. Keyframes: `setValueAtTime(0,100)` and `setValueAtTime(1.0,0)`; then on key 2 set an ease, for example `setTemporalEaseAtKey(2,[new KeyframeEase(0,33.33)],[new KeyframeEase(0,33.33)])`, and leave key 1 linear. Check the direction in a render: at 50% the shadow should remain in the upper left and be gone from the lower right (as at 44%). If yours is reversed, flip the angle by 180° (to 131°). At the end the lower-right and top-right corners must be fully in shadow; if they are not, lower the second key. Then check the arrival target in layout (half by 0.15–0.25 s, 90 % by 0.35–0.5 s, complete by 0.55–0.7 s); with the shown keys a build arrives about 0.25 s late. The review's untested suggestion is to move the second key from 1.0 s to about 0.7 s, or keep it and start the first key at about 85 %; measure the share of shadow after either.
unknowns: The value at the second keyframe: about 0% read from the picture; Effect Controls shows 15% after a jump cut, and the key itself is never shown. Its exact time is also unknown (about 1 s, read from the ruler). The ease influence. Whether the fill grey changed from about 164 to about 139 on purpose: it changes off-narration between and. The mouse pointer is inside the picture throughout the result window, so no fully clean frame exists; has it just below the title.

## Seat a cut-out object with a soft, doubled drop shadow
id: 05-soft-doubled-drop-shadow
revision: a967c4ef
job: add-depth; support: light-the-hero
status: proven (accepted 2026-11-16)
what it does for a beat: When a photographed object cut out of its background (a product, a prop, a wheel) is dropped into a flat graphic scene and looks pasted on, a very soft, barely offset drop shadow gives it a dark halo that grounds it. Stack a second, even softer copy when the first is too faint.
what it looks like: A cut-out bicycle wheel, rim and tyre seen from the side with its hub below the frame, sits on a pale blue-grey background under an arc of portrait cards. After the effect a smoky grey halo hugs the black tyre on every side, darkest right at the rubber and fading out over a few percent of the picture, slightly heavier to the lower right.
ingredients:
- Drop Shadow — stock; Effect > Perspective > Drop Shadow (applied by typing its name in the Effects & Presets search, shown; the menu path is inferred)
- a second Drop Shadow on the same layer (a duplicate of the first) — stock
- a cut-out photo with real transparency (a PNG of the wheel) — built-in footage
steps:
1. Select the cut-out object's layer (the wheel) and apply Drop Shadow (said; shown : "Dr" typed in the Effects & Presets search with the wheel layer selected; the effect is on the layer below an existing Curves effect)
   - Shadow Color: black (shown; default)
   - Opacity: 50 % (shown; default, not changed)
   - Direction: 0x+135.0° (shown; default, not changed)
2. Raise Distance well above the default (said: increase the distance; shown)
   - Distance: 37.0 (shown; the screen reader also caught 44.0 during the scrub, so it was dragged past and back)
3. Raise Softness massively (said)
   - Softness: 262.0 (shown)
4. For extra darkness, duplicate the Drop Shadow so the layer carries two (said; shown : "Drop Shadow 2" below the first, with the same Distance 37.0 and Softness 262.0 as the copy was made; the duplicate command itself is inferred, Ctrl/Cmd+D on the selected effect)
5. On the copy, push Softness to a very large value (said: max it out; shown)
   - Drop Shadow 2 Softness: 1051.0 (shown)
   - Drop Shadow 2 Opacity 50 %, Direction 135°, Distance 37.0, black: unchanged from the first (shown)
layout: Measured on the result frame (cut from source, crop 896,354,1694,953), in shares of the picture. The wheel: tyre outer diameter about 70 % of the picture width, from a circle fitted to the outer edge (the visible chord at the bottom edge is about 66 %), centred (centre about 50.5 % across), tyre top at about 59 % of the picture height, hub below the bottom edge so only the upper part of the wheel shows (measured). The wheel layer is scaled to 37 % in a 1920 x 1080 comp (shown, technique 03), so the effect's values are in the wheel image's own pixels: 37 px distance is about 14 comp pixels, Softness 262 about 97 and 1051 about 390 comp pixels (inferred: effects render before the layer's scale). The shadow, measured as the background's brightness next to the tyre divided by the open background's (243 of 255): on the right side 0.60 at 0.4 % of the picture width from the rubber, 0.69 at 1 %, 0.79 at 1.8 %, 0.88 at 3 %, 0.91 at 4 %, 0.96 at 6 %, gone by about 8 % (measured). On the left side it is lighter: 0.74, 0.80, 0.84, 0.89, 0.93, 0.95 at the same distances (measured). Directly above the tyre: 0.74 at 0.5 % of the height, 0.85 at 3 %, 0.92 at 6 % (measured). So it reads as an all-round halo with a slight lower-right bias, not as a cast shadow. Only the wheel carries the shadow: the cards above it have none (the background just under the centre card measures the same as open background before the effect) (measured). The background is not flat: very slightly lighter at top centre (about 247) than at the corners (about 238), presumably from an adjustment layer at the top of the comp (the wheel layer sits under it; the layer above the wheel carries effects), which this tip does not build (inferred). The wheel layer also already carries a Curves effect above the Drop Shadows (shown; values not shown; not part of this tip). The cards, their orbit and the wheel's spin come from technique 03. The finished example that plays (a separate finished comp with different portraits, a rendered clip layer is switched on at the top of that comp, so the picture may be a pre-rendered clip rather than its live layers) measures the same halo on the tyre's right side (0.60, 0.70, 0.79, 0.88, 0.93, 0.97 at the same distances), so the build and the finished example agree.
timing and easing: none given (the shadow is static; nothing is keyframed)
variations: Use one shadow for a subtle seat; add the second, maxed-out copy only when more darkness is needed (said).
pitfalls: The author keeps it subtle: large distance only in the sense of moving off the default, and softness pushed far (said). Distance looked large in the panel but in the comp it is small because the layer is scaled down (inferred from the shown scale). On a spinning layer the shadow's offset turns with the layer, because the effect renders in the layer's own space; at this softness the turning should not be visible, but check it over a few seconds of the spin, not on one frame (inferred).
build notes: Effect "Drop Shadow" (match name "ADBE Drop Shadow"); properties Shadow Color, Opacity, Direction, Distance, Softness, Shadow Only, as After Effects shows them. Add it twice to the wheel layer; set the first to Distance 37, Softness 262 and the second to Distance 37, Softness 1051, both Opacity 50 % and Direction 135°. By script, Drop Shadow's Opacity runs 0–255, not 0–100: 50 % is `setValue(127.5)` (a fresh Drop Shadow reads 127.5; setting 50 gives about 19.6 %; found in proof build 05, whose first render came out far too light). These values assume a layer image scaled to 37 % in a 1920 x 1080 comp; on a layer at 100 % scale, aim for the measured halo instead (about 14 px offset, darkness 0.6 of the background at the edge, fading out by about 6–8 % of the picture width), which is roughly Distance 14, Softness 100 and 390 (inferred). Check the halo against the layout figures after placing the art. Set Softness by value; whether the slider reaches 1051 or it was scrubbed past the slider range is not shown.
unknowns: Values of the Curves effect already on the wheel; whether the cards in the finished example carry any shadow of their own (none measures in the build); the menu path for Drop Shadow (it was found by search); how the duplicate was made.

## A soft coloured lift under a button, and an inset label
id: 02-button-soft-lift-shadow
revision: 14b43551
job: add-depth; support: call-to-action
status: proven (accepted 2026-11-21)
variant of: 05-soft-doubled-drop-shadow
differs: the same mechanism as the parent: one Drop Shadow effect on the object's own layer, Opacity left at the default 50 %, Distance raised off the default and Softness pushed into the hundreds, so a wide soft haze follows the layer's outline and seats it on a flat ground (parent steps 1–3, the source video.md L198–L205). Colour: here #0036FF, the pill's own blue sampled with the dialog's eyedropper; in the parent black, the default (L199). Direction: here 180°, straight down; in the parent 135°, the default, left unchanged (L201). Distance and Softness: here 48 and 248 on a shape layer at 100 % in its own 1040 × 530 comp; in the parent 37 and 262 on a photo layer scaled to 37 %, which the parent infers is about 14 and 97 comp pixels (L203, L205, L210). Result: here a blue haze mostly below the pill, gone about 150 px under it, with a faint tint some 25 px above; in the parent an all-round grey halo with a slight lower-right bias, gone by about 8 % of the picture width from the tyre (L210). Second copy: here the pill carries one shadow only; in the parent a duplicated Drop Shadow 2 with Softness 1051 is added for extra darkness, and the parent calls it optional (L206–L209, L212). Extra step here: two small Drop Shadows on the label (black 40 %, 180°, 4, 0; white 24 %, 0°, 9, 52) for a pressed-in look; in the parent only the one object carries a shadow, the cards above it have none (L210). Object: here a flat vector pill button on a white page; in the parent a cut-out photographed wheel on a pale blue-grey ground (L191–L192).
what it does for a beat: Lifts a flat UI button off a white page so it reads as a pressable object, with a long, very soft glow-like shadow in the button's own colour straight underneath, and gives the label a slight pressed-in feel with two tiny shadows.
what it looks like: A blue pill button on white with a wide, soft blue haze spreading mostly downward (strongest just under the pill, gone about one pill-height below it), and a faint halo on the sides and top. The white caps label has a hairline dark edge under each letter and a barely visible soft light haze above it.
ingredients:
- Drop Shadow — built-in; Effect > Perspective > Drop Shadow (shown : found by typing "drop" in Effects & Presets, under Perspective)
- The pill button of recipe 01 (figures repeated below so this recipe stands alone)
- Font Montserrat ExtraBold — free (Google Fonts)
steps:
1. Start from the button comp (figures from recipe 01, all shown there; seen again here): comp 1040 × 530 px, 60 fps, white background colour (does not render when nested). Shape layer: Rectangle Path Size 700 × 170, Roundness 451 (full half-round ends), Fill #0036FF, stroke off, centred in the comp. Text layer above it: a two-word all-caps label, Montserrat ExtraBold 60 px, white fill, tracking 157, centred paragraph, centred on the pill (Position 519.1, 286.0, shown).
2. Apply Drop Shadow to the shape layer (shown : Drop Shadow dragged from the Effects & Presets panel; shows Effect Controls for the shape layer with Drop Shadow).
3. Set the shape's shadow colour to the button's own blue by sampling the pill's fill with the dialog's eyedropper (shown : Shadow Color dialog opened at 000000; : the eyedropper over the pill, tooltip "Eyedropper", dialog reading #0036FF).
   - Shadow Color: #0036FF (R 0, G 54, B 255) (shown)
4. Point the shadow straight down and make it long and very soft (shown, values settled; show Distance passing through 59 and Softness through 242 while dragging).
   - Opacity: 50 % (shown; the effect's default, left unchanged)
   - Direction: 0x +180.0° (straight down) (shown; changed from the default 135° in the 2:46 window)
   - Distance: 48.0 (shown)
   - Softness: 248.0 (shown)
   - Shadow Only: off (shown)
5. Apply Drop Shadow to the text layer too (shown : Effect Controls for the label with Drop Shadow, black swatch).
   - Shadow Color: black (shown swatch; the hex is never opened; black is the effect's default)
   - Direction: 0x +180.0° (shown; passed through 188° while dragging)
   - Distance: 4.0 (shown; it was 5.0)
   - Softness: 0.0 (shown)
   - Opacity: 40 % (shown; it stayed at the default 50 % until 3:44, typed)
6. Apply Drop Shadow to the label a second time; After Effects names it "Drop Shadow 2" and it starts at the effect's defaults: black, Opacity 50 %, Direction 135°, Distance 5.0, Softness 0.0, while the first one reads 180° and 4.0 (shown in cuts from at 198.2). Turn it into a soft light from above.
   - Direction: 0x +0.0° (straight up) (shown; dragged from 135° through −2°)
   - Shadow Color: #FFFFFF (shown : dialog reads H 0, S 0 %, B 100 %, R/G/B 255, FFFFFF)
   - Distance: 9.0 (shown; passed through 5 and 14)
   - Softness: 52.0 (shown; passed through 36)
   - Opacity: 24 % (shown; passed through 19, 3 and 15 while dragging)
   - Shadow Only: off (shown)
7. Final settings, all on screen together: (label: black 40 %, 180°, 4, 0; white 24 %, 0°, 9, 52) and (pill: #0036FF 50 %, 180°, 48, 248).
layout: Measured on the result frame (the button comp at 50 %, calibrated on the comp's white edges, 750–1269 × 179–443 on screen; comp px = 2 × screen px). Pill 700 × 170 at the comp's centre (67.3 % × 32.1 % of the comp), as in recipe 01; label cap height 44 px, centred. The pill's shadow (traced to the pill: it starts at the pill's edge, follows its outline and is the pill's own blue): straight below the pill it reads about (161, 168, 251) on a (253, 253, 253) page 2 px under the pill's bottom edge, (200, 205, 250) about 50 px under, (236, 240, 251) about 100 px under, (250, 252, 254) about 140 px under, and is gone by about 150 px, so it fades out over roughly 0.85 of the pill's height (measured). Only red and green drop; blue stays near 252, so it reads as a blue haze, not a grey shadow. To the sides it spreads about 60–80 px past the pill's ends (measured at the pill's centre line, x 870 to about 945), and above the pill a faint tint (about 245 on 253) reaches some 25 px (measured). Strongest under the centre, fading evenly to the sides. In the 1080 square scene the same figures hold in pixels (recipe 03 measures R ≈ 158 just under the pill, gone about 126 px under). The comp's 180 px margin below the pill is just enough; a tighter comp would cut the shadow off at the comp's edge (inferred). Label shadows (traced to the letters): a hard dark edge 4 px under each letter, black at 40 %, which shows as a thin darker line along the bottoms of the letters against the blue; and a white, 52-softness haze 9 px above the letters at 24 %, which faintly lightens the blue just above and around the letter tops (seen at 200 % with the white shadow at 50 %; at 24 % it is subtle, measured by eye). Recording colours: pill about (52, 42, 252) against the typed #0036FF; the wide-gamut shift in the lessons applies, so aim for the typed value and compare darkness by the red/green drop.
timing and easing: none given (nothing animates).
variations: none given. Seen on screen: the white second shadow was tried at 50 %, 19 %, 3 % and 15 % before 24 %, and the black one went from 50 % to 40 %.
pitfalls: none given.
build notes: Effect match name "ADBE Drop Shadow"; properties as After Effects shows them: Shadow Color, Opacity, Direction, Distance, Softness, Shadow Only. By script Opacity is on a 0–255 scale (lesson 17): 50 % = 127.5, 40 % = 102, 24 % = 61.2; read it back. Direction in degrees (180 = down, 0 = up). Two instances on the text layer: addProperty("ADBE Drop Shadow") twice; the second is named "Drop Shadow 2". Shadow Color is RGB 0–1: [0, 54/255, 1] for the pill, [0,0,0] and [1,1,1] for the label. The effects act on the layer's own alpha, so the pill's shadow follows the half-round ends.
unknowns: The black label shadow's hex is never opened. The look of the white label shadow at its final 24 % is only seen at 50 % viewer zoom.

## Tuck graphics behind a person with an automatic object matte
id: 06-graphics-behind-subject-object-matte
revision: 9703a0dd
job: add-depth; support: reveal-headline
status: proven (accepted 2026-11-16)
what it does for a beat: For talking-head or presenter footage on a plain wall: cards, titles and text sit between the person and the wall, so the person stands in front of the graphics. Reach for it when overlays would otherwise cover the face or body.
what it looks like: A smiling young man in a checked shirt against a flat teal studio wall. Rounded promo cards (a navy one, a white one, a peach one) and two blocks of bold text fill the frame around him; where they meet his body they pass behind his shoulders and arms, and the wall behind them is still the original footage.
ingredients:
- Object Matte tool — built-in in recent After Effects releases (the narrator calls it new; toolbar button, shown; the tool applies an effect named Object Matte to the layer)
- Layer panel (double-click the footage layer) — built-in
- a duplicate of the footage layer as a background plate — built-in
steps:
1. Put the graphics (cards, text, title precomps) in the comp under the footage layer, with the footage layer on top (shown : footage on top, eleven graphic layers below it (layers 2 to 12: six text layers, three shape layers and two title precomps); said: place graphics behind the subject)
2. Double-click the footage layer to open it in the Layer panel (said; shown : Layer panel open)
3. Pick the Object Matte tool in the toolbar (said: grab the new tool; shown : the tool's button is highlighted)
4. Hover over the person: the area the tool will take shows as a magenta overlay; click to select the subject (said: select your subject; shown hover overlay, a magenta outline round him after the click). The panel's View switches to Object Matte (shown)
   - The effect arrives with: Version 4.0, Fine-tune Object Matte on, Feather 5.0, Contrast 80.0 %, Shift Edge 0.0 %, Reduce Chatter 0 %, Render Refine Edge on, Refine Edge Matte Smooth 0, Feather 0, Contrast 0 %, Shift Edge 0 %, Chatter Reduction Off, Reduce Chatter 50 % (shown)
   - The matte span covers 0:00:00:00 to 0:00:07:11 (7:12 long) (shown)
5. Move the playhead forward and let the matte propagate through the span; a green bar reports progress (said; shown : propagating 58 of 131)
6. Tune the matte so the edge sits inside the body (shown, read on the duplicate made in step 8, which copies the original's effect; the moment of setting them is not shown; not said)
   - Contrast: 86.6 % (shown)
   - Shift Edge: -69.0 % (shown)
   - Reduce Chatter: 100 % (shown)
7. Back in the comp, the cut-out person now sits over the graphics, on black, because nothing is under them (shown)
8. Duplicate the footage layer and move the copy to the bottom of the stack as the background plate (said: use the original footage as a background plate; shown : the copy is the bottom layer; the duplicate command is inferred, Ctrl/Cmd+D)
9. Delete the Object Matte effect from the bottom copy so it shows the full original frame (shown : the effect selected on the copy; : the copy's Effect Controls are empty and the teal wall is back; not said)
layout: Measured on the result frame (cut from source, crop 872,306,1576,886, which leaves out about 1 % at each edge to avoid selection handles), as shares of the crop. The person is centred: shirt from about 28 % to 69 % of the width, head about 42–57 % across with its top at about 4 % from the top, body cut by the bottom edge (measured). Navy card: 12–37 % across, 9–37 % down. White card: 12–37 % across, 40–68 % down. Peach card: 60–85 % across, 9–37 % down. A three-line text block lower left, 6–30 % across, 73–93 % down; a two-line bold headline lower right, 67–97 % across, 72–91 % down (measured). Stacking that makes the look: the person's shoulder on the viewer's left covers the right edge of the white card, his arm on the viewer's left cuts the lower-left text mid-word, and his side on the viewer's right covers the first letter of the headline (measured). The matte edge is clean at full size: no teal fringe or halo along the shirt and arms (measured on a crop at full size). No shadows anywhere: the cards cast none on the wall and the person casts none on the cards (measured). The wall is the untouched plate: teal with a hot spot behind the person, brightest just to the viewer's right of the head, about 60–70 % across near the top (about RGB 147,206,211), a little darker at the viewer's right edge (about 130–138,194–199,200–206), darker again at the viewer's left edge (about 104,166,169) and darkest at bottom-left (about 76,133,136) (measured). The blue highlight box on the headline's first word, the dashed box, small cursor graphic and sticker in the lower-left block belong to the graphics' own design, not to the matte. The graphics' own designs, colours and type animation are not part of this tip; they come with the comp. The clip that plays is a separate finished montage with a different person and the same graphics; this build is not that clip.
timing and easing: none given for the matte. The graphics carry their own in/out animation (the cards and text build on as the playhead moves), not built here.
variations: Any graphic can go behind the subject (said). The tool selects by object, not by colour, so the wall need not be a keying colour (inferred; the narrator's remark about a clip not shot as a green screen belongs to the next clip, technique 07).
pitfalls: After the matte is made, the area around the person is empty; without a plate under the graphics the comp shows black (shown). A duplicate of the matted layer brings the matte with it, so the copy shows black until its Object Matte is deleted (shown). Propagation only happens as the playhead moves through the span (said).
build notes: The Object Matte tool and its click-to-select cannot be driven by script; the tracking (propagation) is interactive in the Layer panel. By script you can only add the comp stack (graphics between the matted footage and a plain duplicate at the bottom) and set the effect's values once it exists: Feather 5, Contrast 86.6 %, Shift Edge -69 %, Reduce Chatter 100 % (names as the Effect Controls show them; match names not known). A scriptable substitute when the tool is unavailable: Roto Brush (also interactive) or a keyer if the wall is a flat colour.
unknowns: When and how the matte values in step 6 were set; whether the subject selection needed extra clicks to add or remove areas; the graphics' own animation; the comp's background colour (black shows where nothing renders).

## Soft lens blur at the frame sides plus fine grain
id: 09-edge-lens-blur-and-noise-finish
revision: 8b06ca07
job: finish-the-look; support: add-depth
status: proven (accepted 2026-11-16)
what it does for a beat: A last pass that makes a clean, drawn graphic look as if it was shot through a lens: the left and right sides go slightly soft while the centre stays crisp, and a little grain breaks up the flat digital fills. Use it on any finished graphic or title plate, especially pale ones where the cleanliness gives away that they are drawn.
what it looks like: The white-disc title plate from 08: the centre, where the title sits, stays sharp; the disc edges near the left and right sides of the frame are visibly softer; the whole picture carries a faint fine grain.
ingredients:
- Adjustment layer — built-in; Layer > New > Adjustment Layer, Ctrl+Alt+Y (named "adjustment layer" in speech; menu with the shortcut shown)
- Camera Lens Blur — built-in (said "camera lens blur"; shown)
- Ellipse mask in Subtract mode with feather — built-in (said "masking tools … subtract"; shown)
- Noise — built-in (said "noise effect"; shown)

The scene it finishes (from 08, so this recipe stands alone): a 1920 x 1080, 23.976 fps comp on a pale cool-white background ramping left to right from about RGB 233,239,242 to 240,251,252. Eight or more concentric white discs grow from the centre, each a pair of layers: a top copy with a Gradient Overlay (#F1F6F8 to #D7E0E4, angle 40°) and a Bevel and Emboss (Inner Bevel, Smooth, Depth 100 %, Size 5, angle 120°, altitude 30°, highlight and shadow both Screen, white, 100 %), and below it a black copy with CC Radial Fast Blur (Amount 95, Center entered as -13.6,569.2 in the layer's unscaled space, about 974 units left of the disc centre) and Gaussian Blur 72.6, at about 20 % opacity, which throws a long soft shadow off each disc's right edge. Each disc scales linearly from 0 % at 0 s to about 265 % at about 5 s, and each pair starts about 0.6–0.8 s after the one below it. A ready-made black title sits on top. Recipe 08 has the full steps and measurements.

steps:
1. Add a new adjustment layer at the top of the stack, above the title. (said; menu shown; position above the title shown)
2. On it: Effect > Blur & Sharpen > Camera Lens Blur, found by typing in the Effects & Presets search. (said; search shown; effect shown; the category path is inferred)
   - Blur Radius: 5.0 (shown, the value was handled with the mouse but ended where it started; not said)
   - Iris Properties: Shape Hexagon, Roundness 0 %, Aspect Ratio 1.0, Rotation 0°, Diffraction Fringe 100.0 (shown)
   - Blur Map Layer: None (shown)
   - Highlight: Gain 0, Threshold 204, Saturation 0 (shown)
   - Edge Behavior: Repeat Edge Pixels on; Use Linear Working Space on (shown)
   - Before the mask, the whole picture is softened, title included. (shown)
3. With the adjustment layer selected, draw an ellipse mask with the ellipse tool: a circle centred on the frame, its diameter about the full frame height, touching top and bottom. (said "use one of the masking tools"; shown; size measured there: about 0.56 of the width by 1.0 of the height of the picture, i.e. a circle about 1080 px across in this comp)
   - Mask mode first Add, which blurs only inside the circle (shown).
4. Set the mask mode to Subtract, so the centre is cut out of the blur and only the sides outside the circle go soft. (said; menu shown, set to Subtract shown)
   - Mask Feather: 135.0, 135.0 px, about 0.125 of the frame height, spread half inside and half outside the path, so the soft and sharp zones blend. (not said; shown)
5. Add a second adjustment layer above the first and apply Effect > Noise & Grain > Noise. (said "noise effect"; second adjustment layer shown; Noise found by search, shown; category path inferred)
   - Amount of Noise: 8.0 % (shown; not said)
   - Noise Type: switch Use Color Noise off; it is on when the effect is applied (shown on) and off. Not said.
   - Clipping: Clip Result Values on (shown)
6. (Finished example only, not narrated) The title layer carries Invert (Channel RGB, Blend With Original 0 %) and Drop Shadow (Shadow Color black, Opacity 19 %, Direction 135°, Distance 43.0, Softness 338.0, Shadow Only off). These belong to the ready-made title, which turns its white lettering black on the pale plate with a very soft shadow. (shown, the opacity was lowered to 19 % around without a word)
7. (Finished example only, not narrated) By the end the stack has eleven disc pairs instead of eight, and the title's start is moved later (layer starting about 3.3 s, its IN marker about 6 s). (shown)

layout: Measured on the result frame (comp time about 3:08, picture crop 682,203,1284,722). The discs are those of 08: concentric on the frame centre, the visible edges right of the title at about 0.60 and 0.76 of the picture height from the centre (measured), neighbouring edges about 0.17 H apart, each disc's long soft shadow streaking right, the right side greyer than the left. The blur: the mask circle has a diameter of about 1.0 H centred on the frame (measured), so the sharp zone is the central circle where the title sits, since After Effects spreads a mask's feather half inside and half outside the path, the blur starts to rise inside the circle at about 0.44 H from the centre and reaches full strength at about 0.56 H (the 135 px feather, about 0.125 H wide), so only the left and right sides are fully soft. The effect is gentle: across the ring edges at the far left and right fifths of the frame the sharpest one-pixel step falls from about 17–27 grey levels before to about 8–10 after, while edges in the centre are untouched (measured, rough, on compressed video). The grain: not measurable on the recording; flat 16 x 16 patches on ring faces read a standard deviation of about 0.4–0.7 grey levels both before and after the noise (measured), because compression and the viewer's downscale erase it. The target is the shown setting at comp resolution: Noise 8 %, monochrome, clipped, which at 1920 x 1080 should give a clearly visible fine grain, far stronger than the recording shows (inferred; not measurable here). The title is the finished example's own graphic, black, centred, the main word about 0.27 H tall, with a soft shadow down and to the right (from its Drop Shadow at 135°). Motion: nothing in this recipe moves; the discs keep growing as in 08, and in this shot the title's letters and sub-line type on (from the title graphic, not this recipe).
timing and easing: none given; both adjustment layers run the full length of the comp (shown).
variations: The blur is optional and how you mask it is up to you (said). Noise makes "perfect" graphics less perfect (said); its amount is not discussed.
pitfalls: none given
build notes: Match names: "ADBE Camera Lens Blur", "ADBE Noise". Add the mask with layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), set its "ADBE Mask Shape" to an ellipse (four-vertex shape with tangents) of diameter equal to the comp height centred on the comp, maskMode = MaskMode.SUBTRACT, "ADBE Mask Feather" = [135,135] (or about 0.125 x comp height in another comp size). Blur Radius 5 is for a 1920 x 1080 comp; scale it with the comp width. Noise: Amount of Noise 8, Use Color Noise off, Clip Result Values on.
unknowns: Whether the Blur Radius was ever left at a value other than 5.0 (the drag ends at 5.0); whether the noise layer has a mask (it does not appear to, but its mask group is never opened); the Camera Lens Blur's Iris Rotation, Blur Focal Distance and other values not changed are at their defaults as far as the frames show; why the stack grows from eight to eleven pairs (not shown being done); the title graphic's own animation. The result window is short (about 0.2 s): the recording pans and the mouse arrow enters the picture, and the title is still typing on in this window.

## Flat UI graphic on a glossy extruded plate
id: 10-2d-graphics-on-extruded-3d-plate
revision: 349107c8
job: add-depth; support: light-the-hero, show-real-screen
status: proven (accepted 2026-11-16)
what it does for a beat: Turns a flat 2D card or UI panel into a solid, glossy object floating over a pale floor with a real cast shadow, while the graphic on its face keeps its exact flat colours. Reach for it when a 2D layout needs to read as a physical product shot without leaving After Effects.
what it looks like: A black rounded-rectangle panel with three light-grey pill buttons (icon plus label) and a small header row floats over a near-white, faintly cool background. The panel is tipped back slightly; its lower part catches a warm silvery reflection, a thin dark rim shows its thickness, and a soft dark shadow lies on the floor beneath it with a clear gap between panel and shadow.
ingredients:
- Advanced 3D renderer — built-in; the renderer menu at the bottom right of the Composition viewer (shown)
- Shape layer with Geometry Options (Extrusion Depth) and Material Options — built-in
- Pre-compose — built-in; Layer > Pre-compose dialog (shown)
- Environment light — built-in; Layer > New > Light, Light Type Environment (shown; the menu entry with its shortcut is on screen during)
- Plane mesh layer used as a shadow catcher — built-in (layer's Mesh Options read Plane, shown); how it was created is not shown
- The UI artwork itself came from a third-party template plugin; any flat vector card works (inferred)
steps:
1. Build the flat graphic in a 1920 x 1080 comp: one shape layer that is the background plate (a black rounded rectangle), above it, all the elements that sit on it (pills, icons, text). (said; plate and elements shown; comp size inferred from the camera in recipe 11: Zoom 2666.7 px = 39.6° horizontal, which fits a 1920-wide comp; frame rate 23.976 shown in the timecode readout)
2. Select every element except the plate and pre-compose them into one precomp. (said; shown)
   - Option: Move all attributes into the new composition (shown)
   - Adjust composition duration to the time span of the selected layers: ticked (shown)
   - Open New Composition: unticked (shown)
3. Turn on the 3D switch for both the plate and the graphics precomp, and set the comp's renderer to Advanced 3D. (said; Advanced 3D ticked in the renderer menu, shown)
4. On the plate, open Geometry Options and give it a little thickness. (said; shown)
   - Extrusion Depth: 26.0 (shown)
   - Bevel Style: None; Bevel Depth 2.0; Hole Bevel Depth 100.0% (left at defaults; shown)
5. On the plate, open Material Options. (said; shown)
   - Casts Shadows: On (said; shown)
   - Accepts Shadows: On; Accepts Lights: On (shown)
   - Ambient 100%, Diffuse 50%, Specular Intensity 50% (left as they were; shown)
   - Specular Shininess: 100% (raised from 5%) (said "max out"; shown)
   - Metal: 78% (lowered from 100%) (said "lower a touch"; shown)
6. Parent the graphics precomp to the plate. (said; Parent column reads the plate, shown)
7. Set the graphics precomp's Position Z to exactly -1, keeping its X and Y as they are (they read 1920.0,1080.0 after parenting), so its face sits just in front of the plate's front face and moves with it. (said; Position 1920.0,1080.0,-1.0 shown; Z was 20 before, per the timeline)
8. On the graphics precomp, set Material Options > Accepts Lights to Off so its colours stay flat and unshaded. (said; Accepts Lights Off and Accepts Shadows On shown in a crop)
9. Add a light: Layer > New > Light. (said "environment light"; dialog shown)
   - Light Type: Environment (said; shown)
   - Intensity: 100% at creation (shown)
   - Casts Shadows: ticked (said; shown)
   - Shadow Darkness: 100% at creation (shown); Shadow Diffusion is greyed out for this light type (shown)
   - Source: Default, i.e. no environment image (shown in the light's Light Options)
10. Rotate the plate so it is seen at an angle (not narrated as a step; done on screen while the material and light are set). Just after the result the plate reads X Rotation -29°, Z Rotation +2° (shown in a crop cut from the source video). Y Rotation is being dragged then and passes +7° and -6° (shown, and a) before reaching -45°; in the result the plate's left and right edges stand at nearly the same height, so Y is close to 0 (measured). Earlier passing values (X -29°, Y -33° to -37°, Z -17°) are not the result; aim for the layout shares.
11. Create a large plane mesh for the floor. (said; layer with Mesh Options Plane shown)
12. Rotate the plane 90° on X so it lies flat, then move it down below the plate. (said "rotate by 90" and "lower it"; X Rotation 90° shown, sign hidden under the cursor; Position 1096.0,616.0,0.0 → 1096.0,952.0,0.0 shown)
13. Set the plane's Accepts Shadows to Only, so only the shadow shows and the plane itself is invisible. (said; Compositing Options > Accepts Shadows: Only shown)
14. Scale the plane up until its far edge leaves the picture. (said; Scale 543% shown, then 888% shown)
15. Rotate the environment light and adjust its Intensity and Shadow Darkness until the shadow sits under the plate. (said; values at the result shown in crops cut from the source video)
   - X Rotation: +92° (shown)
   - Y Rotation: +200° (shown)
   - Intensity: 136% (tried 195% and 216% on the way; shown, and in the crops)
   - Shadow Darkness: 66% (from 100%; shown, it is still being dragged, reading 68%, and lands on 66%)
layout: Measured on the result frame (picture 1770 x 995 px, full-frame origin 928,297). Plate face: about 41% of the picture width (x 0.29–0.70) and 74% of its height (top edge y 0.09–0.12, bottom edge y 0.82–0.83), centred a little left of middle; the top edge is narrower than the bottom, so the top leans away from the camera, and the panel rolls slightly clockwise (measured). Pills: three, each about 32% of the picture width (x 0.33–0.66) and 12–14% of its height, centred at y about 0.28, 0.44 and 0.62 (measured); their fill reads flat neutral grey RGB 228,228,228 everywhere because Accepts Lights is off (measured). Header row (back arrow, label, time) sits across the top tenth of the plate (measured). Plate shading: pure black (RGB about 20) over the top two-thirds, grading through grey-brown to a warm silver highlight of about RGB 239,230,218 at the lower-left corner; this reflection comes from Metal 78% and Shininess 100% under the default environment light (measured; its source inferred). A thin darker rim about 1% of the picture height runs along the bottom edge; that is the 26-unit extrusion seen from above (measured). Shadow: one soft, wide band on the floor directly below the plate, from y about 0.84 to 0.93, as wide as the plate (x about 0.30–0.71), soft on the left and right ends, firmer along its lower edge, and separated from the plate's bottom edge by a visible gap, so the plate floats (measured). It is cast by the plate (the graphics precomp casts too but sits on the plate face). Its darkest value is about RGB 88 against a floor of about 237, i.e. 0.37 of the floor level; Shadow Darkness 66% predicts about 0.34, so the shown setting fits (measured). Background: near white with a faint cool tint, RGB about 233,239,242 on the left and 240,251,252 on the right, so slightly lighter towards the right; it comes from the comp's background solid, which carries an effect not opened on screen (measured; effect unknown). No floor edge or horizon is visible: the plane is invisible except for its shadow (measured). Nothing moves in the result.
timing and easing: none given; the result is a still pose (the example's elements carry their own template animation, not part of this technique)
variations: Rotate the plate freely once the graphics are parented and sit at Z -1 (said). Move the light's rotation and intensity to place the shadow, and change Shadow Darkness to taste (said). Any design or animation can be built on the plate afterwards (said).
pitfalls: The plane shows a hard edge until it is scaled up well past the frame (said). Shadows only appear on a layer that accepts shadows, so the floor plane is needed to see one (said). The graphics layer must have Accepts Lights off or its flat colours get shaded (said). While the Advanced 3D viewer refines, the shadow and reflections look grainy (seen); judge the look after it settles (inferred).
build notes: Set the comp's renderer to Advanced 3D: `comp.renderer = "ADBE Calder"`. "ADBE Advanced 3d" is Classic 3D, not Advanced 3D: under it Geometry Options are hidden and setting Extrusion Depth throws "property ... is hidden" (found in proof build 10 on After Effects 27.0, where comp.renderers lists "ADBE Advanced 3d", "ADBE Calder" and "ADBE Ernst", the last being Cinema 4D). Extrusion needs "ADBE Calder"; read comp.renderer back to check it took. Extrusion lives on the shape layer under Geometry Options > Extrusion Depth; Material Options holds Casts Shadows, Accepts Shadows, Accepts Lights, Specular Shininess and Metal. Accepts Shadows has three states (Off, On, Only); "Only" is what the floor plane needs. Parenting and Position Z = -1 are plain transform settings. The environment light and the plane mesh may not be creatable by older scripting APIs; if a script cannot make them, create them by hand (Layer > New > Light, type Environment; a plane mesh layer) and then set their values by script. No environment image is loaded (Source: Default), so the reflection comes from the default lighting. Sheen target, measured on the result: the face stays dark and the sheen is warm and bright only at the lower-left corner: just inside the corner about RGB 236,226,212 (the red channel touches 254 in spots, no pixel is white in all three channels), about 190 a third of the way along the bottom, about 145 at the middle of the bottom, about 79,75,69 at the lower-right corner; along the left margin it stays below 80 down to about 58 % of the plate height and passes 100 only in the bottom third. (The proof review of this recipe (proof 10), measuring a little further in, gives 191,186,180 at the lower-left and 81,77,72 at the lower-right, with no clipping.) A build with the shown Metal, Shininess and light rotation came out much whiter, with a band across the full width that clipped (proof 10). The review puts that down to the plate's size and distance from the camera and its view angle; what sets the sheen is not shown. The tutorial's plate Scale reads 78 % when its Scale row is first opened, just after the result and before it is dragged down to 66 % for recipe 11 (shown, crop of a frame). That it is the value at the result is inferred: between the plate's rotation and the light's rotation change (light X 92 / Y 200, X +7 / Y 0) and there is a jump cut between, so not every change is seen, but the plate's height on screen is about the same on both sides of the cut. The light change comes after the result, so the sheen target here is under X 92 / Y 200; recipe 11's frames are lit by X +7 / Y 0 and their sheen is not this target. The view is the comp's default camera ("Active Camera (Default)" in the viewer; no camera layer), so the camera distance is the default for a 1920-wide comp (Zoom 2666.7). With the face 41 % of the picture wide at 78 % and Z about 0 (the plate reads Z 0.0), the plate is about 1000 px wide and about 1170 px tall before scaling (inferred from the layout shares). Note that proof build 10 already used a 1000 x 1160 plate at 79 % and Z 0 under the default camera, so size and distance alone may not close the gap; the reference also rolls about 3° clockwise against the build's 1.6–1.9° (review), and its Y Rotation at the result is not shown. Tune the scene, not Metal, Shininess or the light, until the render measures as above. Working values from proof build 10 (a build's, not the tutorial's; under the default camera, a 1000 x 1160 plate, Metal 78 %, Shininess 100 %, light X 92 / Y 200, Intensity 136 %, Darkness 66 %): plate Scale 78 %, Rotation X −28.8°, Y −5°, Z 0° gave lower-left 214,207,199 and lower-right 76,74,71 with no band and a 3.2° clockwise roll. The sheen is very sensitive to the X tilt: 0.7° (X −29.5 to −28.8, Z 0.5 to 0 in the same step) moved the lower-left corner from 133 to 214, and Y 0 at X −29 gave the clipped full-width band. Floor: the tutorial's plane reads Scale 888 % (shown, not reopened before the result) at Y 952 (shown); in the build 888 % left the floor's far edge in view as a hard line at y 0.82, Scale 3000 % removed it (proof 11 also needed 3000 %), and floor Y 975 then gave the shadow band with a small gap under the plate (Y 955 closed the gap) (proof 10). Scale the floor until no edge shows in the render.
unknowns: The plate's exact Y Rotation at the result (near 0 by the picture; read -6° to +7° mid-drag). The plate's size in pixels and its X/Y position. The sign of the plane's 90° X rotation. How the plane mesh layer was created (menu not shown). The background solid's effect (likely a gradient, not opened). Whether the graphics precomp's Casts Shadows was changed (it read On before the change and was not shown after). The light's position is irrelevant for an environment light; its rotation values between were passing values.

## Soft one-way blurred dark shapes with a bright stroke fringe on a pale ground
id: 01-blurred-stroked-shapes-on-light-ground
revision: e199954e
job: fill-the-backdrop; support: finish-the-look
status: proven (accepted 2026-11-19)
what it does for a beat: Turns two flat, crude shapes into a soft, lens-like backdrop in under a minute. Reach for it when a title or scene needs an organic, out-of-focus base layer rather than hard vector art.
what it looks like: Two huge near-black navy circles, one pushing in from above the frame and one from below, leave an hourglass of pale ice-blue light between them. Their edges are smeared vertically into wide soft gradients, and a saturated blue stroke on the circles shows as a soft blue band, about 80 comp px tall at half height, where dark meets light.
ingredients:
- Shape layers drawn with the Ellipse tool — built-in; toolbar Ellipse tool (shown)
- Solid layer for the background — built-in; Layer > New > Solid (inferred; the Solid Settings dialog is shown)
- Gaussian Blur — stock; found by typing in the Effects & Presets panel, where it sits under Blur & Sharpen (shown)
- Shape stroke — built-in; set from the toolbar Stroke swatch and width with both shape layers selected (shown)
steps:
1. With the Ellipse tool, draw a very large circle whose lower edge dips into the top of the frame; zoom the viewer well out (about 12–15 %) so it can extend far past the edges (drawing said; the zoom is shown only)
   - Fill: a very dark blue, close to black (said "darkest blue"; the sampled fill reads about RGB 2, 11, 23 — inferred from pixels)
   - Stroke: none at this stage (shown, toolbar Stroke swatch crossed out)
2. Draw a second, equally large circle whose upper edge rises into the bottom of the frame, so the two leave a curved hourglass gap in the middle (said; shown, where both circles have landed; the second one is still being dragged out)
   - Size and place of both circles: no numbers are given; measured each is about 3520 px across on the 1920 x 1080 comp, the upper one centred near (943, -1298) and the lower one near (944, 2351) (see `layout`)
3. Add a solid that fills the comp, set its colour to a very pale blue and put it at the bottom of the stack (said; shown)
   - Color: R 228, G 244, B 255 (#E4F4FF) (shown)
   - Size: 1920 x 1080, same as comp (shown)
4. Apply Gaussian Blur to the lower circle (said; shown)
   - Blurriness: 103.6 (said "around 100"; shown)
   - Blur Dimensions: Vertical (shown; the menu is opened from the default Horizontal and Vertical and Vertical is picked). The narrator suggests trying both one-way options; only Vertical is shown being chosen (said / shown)
   - Repeat Edge Pixels: off — the author calls this the most important part (said; shown)
5. Give the upper circle the same Gaussian Blur with the same three settings (shown; how it was copied is not shown — copy and paste of the effect is inferred)
6. Select both circle layers and give them a bright blue stroke from the toolbar (said "light colour"; shown)
   - Stroke Width: 9 px (shown; it passes through 10 px while being dragged)
   - Stroke Color: R 0, G 130, B 255 (#0082FF) (shown in the Shape Stroke Color dialog, frame 3630, as OK is pressed; the landed blue swatch is shown). The narrator says a light colour; the screen shows a saturated mid blue, and the screen wins. A paler blue (about #5598D8) is tried just before (shown).
layout: each circle is about 1.83 times the picture width across (about 3520 comp px, 3.26 times the height), so both overhang the left and right edges by a long way (measured: circles fitted to the hard edges, after both have landed and before any blur, fit error under 1 px; circles fitted to the half-brightness contour of the result frame give the same, 3470–3530 px). Upper circle centred at about (943, -1298) comp px: 49 % across, 1.20 picture heights above the top edge, its lowest point at 463 px (42.9 % of the height). Lower circle centred at about (944, 2351): 49 % across, 1.18 heights below the bottom edge, its highest point at 590 px (54.6 %) (measured). An earlier figure of 1.5 times the width was read, where the second circle is still being dragged out; it is wrong. The pale gap at half brightness, the same before and after the blur: 43–55 % of the height at the centre, 42–56 % at 40 % across, 37–61 % at 25 %, 27–71 % at 10 %, 18–80 % at the left edge (measured and on the result; the gap is mirrored left to right). On the result: the dark masses read about RGB 2–4, 10–11, 23 and the gap about 226–228, 242, 255 (the E4F4FF solid after compression); the dark-to-pale edge rises from 10 % to 90 % over about 86–89 comp px (8 % of the height) at each point measured from 1 % to 40 % across, which is what Blurriness 103.6 gives; the stroke's blue fringe, measured as the full width at half height of the blue in excess of a plain navy-to-pale mix, is about 78–82 comp px on each edge (72–75 full-size px at 20 % and 50 % across on the result crop, 0.917 full-size px per comp px) (measured); this width does not depend on the recording's colour. On the tutorial's no-stroke stage, at the same columns, there is no such band: blue minus red peaks at only 26–46 and no pixel exceeds 60 (measured), so the fringe comes from the blurred stroke, not from the blur alone. Hue warning (lesson 24): the recording shows mid-tone blues more saturated than the render, so the fringe's recorded strength (blue minus red up to about 88–91, rows over 60 about 66–71 full-size px) is inflated; a correct render reads about 70 there and passes the 60 level on fewer rows. Compare hue only after putting the render through the same transform (Display-P3 values read as sRGB), and judge the fringe by its width at half height. The top and bottom frame edges stay fully dark (no fade), as a vertical blur on oversized shapes with Repeat Edge Pixels off gives (measured)
timing and easing: none given (nothing is animated in this part; the motion comes in technique 02)
variations: any shapes can stand in for the circles (said); either one-way blur direction can be used, swapping between Horizontal and Vertical for a different distortion (said)
pitfalls: leaving Repeat Edge Pixels on is the thing to avoid — it is stressed as the key setting (said); no other warnings given
build notes: Shape layers: comp.layers.addShape(), add "ADBE Vector Group" > "ADBE Vector Shape - Ellipse" (Size about [3520, 3520] on a 1920 x 1080 comp, measured — no value is given in the video; place the upper circle's centre at about [943, -1298] and the lower's at about [944, 2351] in comp space, by the ellipse Position or the layer Position), "ADBE Vector Graphic - Fill" (Color) and "ADBE Vector Graphic - Stroke" (Color, Stroke Width). Background: comp.layers.addSolid([228/255,244/255,1], name, 1920, 1080, 1) moved to the bottom. Effect: layer.Effects.addProperty("ADBE Gaussian Blur 2"); properties "Blurriness" = 103.6, "Blur Dimensions" = 3 (1 Horizontal and Vertical, 2 Horizontal, 3 Vertical), "Repeat Edge Pixels" = 0. All of this can be done by script; nothing here needs the interface. Comp: The composition reads 1920 x 1080 at 60 fps (solid "100% of comp" at 1920 x 1080, shown; 60.00 fps under the timecode, shown). Comparison crop: the frame is cut from the source video. Both circle layers stay selected to the end of this part, so their anchor and path handles sit at the centre of the picture; the crop is the left 47 % of the picture, which holds the blurred edges, stroke fringe and pale gap without handles or the mouse. The whole viewer picture at that moment spans about x 800–2572, y 381–1374.
unknowns: the exact fill colour of the dark circles (only sampled from pixels); the circles' size and position as typed values (only measured); how the blur was copied to the second circle; the stroke's line join and other stroke options. (The blur is a layer effect, so it always acts on the stroke too; the order of stroke and fill inside the shape does not change that.)

## Wiggled glow, darkest radial blur and fine grain finish for bright scenes
id: 02-glow-radial-blur-noise-finish-stack
revision: fcca23a3
job: finish-the-look; support: keep-it-alive
status: proven (accepted 2026-11-19)
what it does for a beat: A three-adjustment-layer finish that makes any soft, light-backed composition bloom and gain film grit, with wiggle expressions on the glow radius and blur amount as its only source of movement. Use it over a blurred or abstract backdrop (in the tutorial, the blurred shapes of technique 01, whose figures are repeated in step 1) when the frame feels static and digital.
what it looks like: The pale gap between two dark soft forms blooms into a near-white, faintly cyan glow whose edges turn a wider, more electric blue; near the left and right frame edges the dark masses are smeared a little further into the gap by the radial blur; a very fine monochrome grain sits over everything. The glow radius and blur amount are wiggled by expression, but the comp is never played in this part, so the motion is not seen (see `timing and easing`).
ingredients:
- Adjustment layers (three) — built-in; Layer > New > Adjustment Layer, Ctrl+Alt+Y on Windows (menu shown)
- Glow — stock (Stylize category; applied from the Effects & Presets search, inferred)
- CC Radial Fast Blur — stock (Blur & Sharpen category, inferred)
- Noise — stock; Noise & Grain > Noise in the Effects & Presets panel (shown)
- wiggle() expressions — built-in; Alt-click the property's stopwatch (said)
steps:
1. Start from a composition with a bright, pale background and soft dark shapes over it: the result of 01 (shown). To stand alone, 01's base in figures (all from recipe 01, shown or measured there):
   - Comp 1920 x 1080, 60 fps; a comp-sized solid at bottom, #E4F4FF
   - Two circles about 3520 px across (1.83 times the comp width), fill near-black navy (about RGB 2, 11, 23), centred at about (943, -1298) and (944, 2351), so the pale gap between them runs 43–55 % of the height at the centre, 37–61 % at 25 % across, 27–71 % at 10 % and 18–80 % at the left edge
   - On each circle: Gaussian Blur, Blurriness 103.6, Blur Dimensions Vertical, Repeat Edge Pixels off; stroke 9 px, #0082FF
   - 01's result, to compare against: dark-to-pale edge 10–90 % over about 86–89 comp px; blue fringe about 78–82 comp px on each edge, as the full width at half height of the blue in excess of a navy-to-pale mix (the colour-free measure; see 01)
2. Add an adjustment layer on top of the stack (said; shown for the menu, for the layer)
3. Apply Glow to it and push the threshold to the top and the radius very high, because the background is bright (said; shown)
   - Glow Based On: Color Channels (shown)
   - Glow Threshold: 100.0 % (said "max out"; shown). By script this control may read 0 to 255 rather than percent (LESSONS 17): set it, read it back, and use 255 if 100 reads back as about 39 %
   - Glow Radius: 331 (said "highly increase"; shown)
   - Glow Intensity: 0.3 (said "lower the intensity"; shown)
   - Composite Original: Behind; Glow Operation: Add; Glow Colors: Original Colors; Color Looping: Triangle A>B>A; Color Loops: 1.0 (left at defaults; shown)
   - Glow Dimensions: reads "Horizontal..." truncated; taken to be the default Horizontal and Vertical (inferred)
4. Alt-click the Glow Radius stopwatch and enter a wiggle expression (said; shown)
   - Glow Radius expression: wiggle(2,100) (shown)
5. Duplicate the Glow effect on the same adjustment layer, so a second Glow with the same settings and the same radius expression sits under the first (said "duplicate the effect"; shown, where the copy reads Threshold 100.0 %, Intensity 0.3 and an expression-driven radius)
   - At (comp time 0:00:04:28) the first Glow's radius reads 289.0 and the second's 319.5. This is the same wiggle drawing different random values in each copy, not a changed setting: leave both expressions as they are (shown)
6. Add a second, separate adjustment layer above the first (said; shown)
7. Apply CC Radial Fast Blur to it (said; settings shown, where the pointer is on the effect's on/off switch; the author switches it off and on around, and it is on again and in the result)
   - Center: 960.0, 540.0, the comp centre (default; shown)
   - Amount: 95.0 (said "around 95"; shown)
   - Zoom: Darkest, chosen because the background is bright (said; shown; the menu reads Standard, Brightest, Darkest in that order, shown open; Standard leaves a grey radial haze over the dark masses there)
8. Alt-click the Amount stopwatch and add a wiggle (said; shown, read from a crop of the timeline panel)
   - Amount expression: wiggle(2,10) (shown)
9. Optional: add a third adjustment layer on top and apply Noise for grit (said "if you want"; shown)
   - Amount of Noise: 9.0 % (shown)
   - Use Color Noise: off, unticked from its default of on (shown; still on, off)
   - Clip Result Values: on (shown)
layout: base picture as in step 1 (from 01). The adjustment layers are full-frame, comp-sized — the noise layer's handles sit on the picture's corners and edge midpoints and the glow layer's (measured); the radial-blur layer's size is never shown and is taken to be the same (inferred); the CC Radial Fast Blur centre is at the comp centre, 50 % / 50 % of the picture (measured from Center 960, 540 on a 1920 x 1080 comp). Measured on the result (picture x 759–2418, y 368–1301 full size), against 01's result at the same places:
   - Gap at half brightness: 19–78 % of the height at the left edge, 26–71 % at 10 % across, 36–62 % at 25 %, 41–57 % at 40 % (01: 18–80, 27–71, 37–61, 42–56): the gap widens slightly in the middle and narrows slightly at the frame edges (measured)
   - Dark masses stay about RGB 2–3, 11–12, 23–24; in the gap's core red is unchanged at about 223–226 (95 % of core pixels read 226 or less), green rises from about 242 to 251–252 and blue stays at about 252–254, so it reads near-white with a faint cyan cast (measured)
   - Edge softness, 10–90 % rise: about 126 comp px at the left edge, 116 at 10 % across, 104 at 25 %, 89 at 40 % (01: 86–89 everywhere): the softening grows towards the frame edges (measured)
   - Blue fringe: blue exceeds red by up to about 130–158 levels (01: about 90), and the band where it exceeds 60 levels is about 105–135 comp px tall on each edge (01: about 66–71 on the same measure) (measured). Hue warning (lesson 24): these are recorded colours, and the recording shows mid-tone blues more saturated than the render; read through the Display-P3-as-sRGB transform a correct build matches them (a build reading 124 here gives the recorded 155). Compare hue only after that transform; prefer widths
   - The radial blur alone, measured with it switched on and off at the same view, Noise not yet added: at the left edge it narrows the gap from 18–80 % to 19.5–78 % and softens the edge from 95 to 123 comp px; at 25 % and 40 % across it changes neither by more than half a percent or 5 px. So its pull is only visible towards the frame edges, growing with distance from the centre (measured)
   - The rest of the change from 01 (core lift, wider blue band, softer edges in the middle) is the two Glows (inferred from the on/off pair above)
   - Grain from Noise 9 % is barely measurable in the recording (a fraction of a level of fine deviation); it is a texture, not a visible tone change (measured)
timing and easing: no keyframes; all motion would come from wiggle expressions — wiggle(2,100) on both Glow Radius values and wiggle(2,10) on the radial blur Amount (shown). The comp is never played in this part: the playhead is parked at 0:00:00:00 for and the result, and around, and the author only scrubs it back and forth (comp frames 232, 477, 149, 589, 165 within two seconds of video, then 232, 350, 151, 250, then 317, 474), never at playing speed, so the readouts there (radius 289.0 and 319.5 at 0:00:04:28) are values passed through, not keys. What the settings imply: a new random target twice a second, so each swell or fall takes about half a second, not a slow breathing; the Glow Radius swings up to about 100 either side of 331 (roughly 230–430, about plus or minus 30 %), independently in each Glow copy; the radial blur Amount swings up to about 10 either side of 95 (about plus or minus 11 %).
variations: on a bright background the glow wants maximum threshold and the radial blur wants Darkest (said); by implication a dark background would use other settings, but none are given here; the Noise layer is optional (said)
pitfalls: too much glow intensity overpowers the image, so keep it low (said); none other given
build notes: Each adjustment layer: comp.layers.addSolid([1,1,1], name, comp.width, comp.height, 1) then layer.adjustmentLayer = true, added so it sits above the scene. Glow: Effects.addProperty("ADBE Glo2"); set "Glow Threshold" (100 %), "Glow Radius" (331), "Glow Intensity" (0.3); for the threshold's scale by script see step 3. Then glowRadius.expression = "wiggle(2,100)"; the duplicate is easiest as effect.duplicate() or a second addProperty with the same values and expression. CC Radial Fast Blur: matchName "CC Radial Fast Blur"; "Center" [960,540], "Amount" 95 with expression "wiggle(2,10)", "Zoom" menu = Darkest (index 3: the open menu shows Standard, Brightest, Darkest in that order). Noise: "ADBE Noise"; "Amount of Noise" 9, "Use Color Noise" 0, "Clip Result Values" 1. Layer order from bottom: scene, glow layer, radial-blur layer, noise layer (shown). Comparison crop: frame cut from the source video; the noise adjustment layer is selected, so its handles sit on the picture's edges and centre — the crop is a left-side inset (about 43 % of the width) that avoids them; the whole viewer picture spans about x 759–2418, y 368–1301 at that time. The settings wiggle, so a build at another comp time will differ a little; compare the overall level, gap shares and edge colour, not exact pixels. The mouse arrow flickers into the crop at 125.1, so the clean stretch is only about frames 7507–7514, checked frame by frame.
unknowns: whether the second Glow differs in any value (only threshold, intensity and an expression-driven radius are readable); how the Glow effect was found (likely the Effects & Presets search); whether anything was changed on the Glow Colors or Color A/B (they read Original Colors, white and black); blending modes of the adjustment layers (none changed on screen); noise defaults beyond those three values

## Soft pockets of light from heavily blurred edge shapes
id: 03-blurred-light-shapes-at-frame-edges
revision: dd5607c1
job: fill-the-backdrop; support: light-the-hero, keep-it-alive
status: proven (accepted 2026-11-19)
what it does for a beat: Adds soft patches of lighter tone around the edges of an otherwise finished frame (with a wiggle on one blur for movement), so the dark areas are not flat and the eye is pulled toward the centre. A quick pass to make a background feel lit and alive.
what it looks like: Inside the dark navy masses at the top and bottom of the frame, faint blue shafts and glows appear: one hazy patch spread both sideways and downwards at the top centre, and two alike vertical light columns with fairly crisp sides rising from the bottom edge and fading upwards. The base is the finished hourglass of 01 and 02 (two blurred dark circles with a glowing pale gap). One blur carries a wiggle, but the comp is never played in this part, so no motion is seen.
ingredients:
- Shape layers drawn with the Ellipse tool — built-in (shown)
- Gaussian Blur — stock; Blur & Sharpen (shown)
- wiggle() expression — built-in (said; shown)
steps:
0. Start from the finished look of 01 and 02 (shown). To stand alone, its figures (from recipes 01 and 02, shown or measured there):
   - Comp 1920 x 1080, 60 fps; comp-sized solid #E4F4FF at the bottom
   - Two circles about 3520 px across, fill about RGB 2, 11, 23, centred at about (943, -1298) and (944, 2351); each with Gaussian Blur 103.6, Vertical, Repeat Edge Pixels off, and a 9 px #0082FF stroke
   - Above them three comp-sized adjustment layers, bottom to top: Glow (Color Channels, Threshold 100 %, Radius 331 with wiggle(2,100), Intensity 0.3) plus a duplicate of it; CC Radial Fast Blur (Center 960, 540, Amount 95 with wiggle(2,10), Zoom Darkest); Noise (9 %, colour noise off, Clip Result Values on)
   - That base measures on this result frame : pale gap at half brightness 20–77 % of the height at the left edge, 27–70 % at 10 % across, 36–62 % at 25 %, 42–56 % at 40 %, 43–55 % at the centre; dark masses about RGB 3, 12, 24; gap core about 215–226, 238–252, 250–253; blue fringe band (blue over red by 60+ levels) about 100–145 comp px tall on each edge (measured)
1. Draw circles in a lighter blue than the dark shapes and place them so they are cut by the frame edges: one at the top centre and two along the bottom (said "around the sides"; shown)
   - Fill: not the same on all three. The two bottom circles read #345FA0 (recorded), the top circle a clearly lighter #7AACFD (recorded) (measured, unblurred, top circle not selected). The recording shows mid-tone blues more saturated than the render (lesson 24): read back as Display-P3 shown as sRGB, the true fills are about #3E5E9B for the bottom circles and about #85ABF7 for the top one (inferred transform, untested in After Effects). Use the true values. The values are never shown on screen. An earlier single fill of #355EA0 for all three was the bottom circles' colour only; it makes the top patch too dim
   - Sizes and positions before the blur (measured against the comp's own edges, full-size box 739–2361 across): all three are circles about 350 comp px across (18 % of the width). The bottom two sit centred on the bottom edge, so only their upper halves show (about 180 px tall): bottom-left centred at about x 528 (27.5 % across), bottom-right at about x 1300 (67.7 %). That is the drawing state (still so). By the bottom-left circle sits lower: its bounding-box handles put its top at about y 1016 comp and its width at about 354 px, so its centre is about y 1190, some 110–115 px below the bottom edge (measured). The move itself is not seen; it happens off screen. The result needs both bottom circles at that depth (see `build notes`). The top circle is centred on the top edge at about x 938 (48.9 %), its lower half showing down to about 180 px. Only the top circle is then scaled (step 4: 75 %, then 70 %), so it ends about 245 px across (13 % of the width) while the bottom two stay about 350 px
   - Stroke: none (shown, toolbar Stroke swatch crossed out; a Stroke Options dialog is used on the way)
2. Keep these new layers above the finishing adjustment layers from technique 02, so the glow, radial blur and noise do not act on them (shown in the layer stack; not said). The result confirms it: the light columns keep fairly crisp sides with no radial smear or glow bloom (seen on the cut)
3. Give the circles Gaussian Blur with a very high blurriness, one-way on the bottom (said "vertical or horizontal"; shown)
   - Bottom-left circle (its handles sit at about 18–37 % across): Blurriness 599.6, Blur Dimensions Vertical, Repeat Edge Pixels off (shown). The value appears first at 103.6, the dark shapes' value, before being raised, so the blur was probably copied from them (inferred)
   - Top circle: Blurriness 555.6, a fixed value shown in blue, not expression-driven (shown); Blur Dimensions: Horizontal and Vertical. The panel shows only a truncated "Horizontal...", but the picture settles it: the top patch is about as soft downwards as sideways, fading smoothly over 20 % of the height with no step, where a Horizontal-only blur would leave a crisp lower edge about 12 % of the height below the top (the lower half of the scaled circle) (measured on the cut); Repeat Edge Pixels off (shown)
   - Bottom-right circle: its settings are never shown (it has an effect, fx switch), but the picture answers them: its column is the same width as the left one (about 16 % across at half level), with sides as crisp (10–90 % over about 95 comp px, no sideways blur) and the same fall-off upwards, so give it the same Gaussian Blur, Blurriness about 600, Vertical, Repeat Edge Pixels off (measured on the cut). Whether it also carries the wiggle cannot be seen
4. Scale the top circle down (not said; shown)
   - Scale: 70.0, 70.0 % (shown); it was already at 75 % before (shown, 75.0, 75.0 %), so it ends at 70 % of its drawn size, about 13 % of the picture width across before blurring
5. Alt-click the Blurriness stopwatch and add a wiggle so the light pockets move (said; shown; the result is never played, see `timing and easing`)
   - Blurriness expression: wiggle(2,100) (shown, on the bottom-left circle, being typed; the top circle's 555.6 shows in blue, so it has no expression)
6. In the finished state the three light circles are parented to the lower dark shape from technique 01 (shown; done off camera and not explained)
layout: the base hourglass, its glow and grain fill about three quarters of the picture; its figures are in step 0. Each light circle is about 18 % of the picture width across before blurring (measured, about 132 px of a 714 px picture); the top circle is centred at about 48 % across with its centre on the top edge, then scaled to 70 % (about 13 % of the width; measured/shown); the bottom circles are centred at about 28 % and 68 % across with their centres on the bottom edge while being drawn, each cut in half (measured), and about 110 px below it in the finished state (measured for the left one; see step 1 and `build notes`). Measured on the result, the cut (picture x 744–2386, y 156–1076 full size): the bottom columns are centred at about 27.4 % and 67.8 % across and run about 19–36 % and 60–76 % across at half level, both about 16 % wide near the bottom edge and keeping that width upwards; each side rises 10–90 % over about 92–95 comp px at the bottom edge; brightness above the dark mass (about 12–13 levels) falls from about 66 at the bottom edge to about 56, 45, 35 and 30 at 5, 10, 15 and 20 % of the height up, alike in both columns; at the bottom edge each column reads about RGB 40, 60, 98, roughly 60–75 % of the circle's fill per channel; a 350 px circle with a vertical blur of about 600 gives this profile only when centred about 110 px below the edge (proof 03, fourth run; centred on the edge it reads about 69 / 67 / 61 / 53 / 42 at 2 / 5 / 10 / 15 / 20 % up, against the tutorial's 55 / 50 / 41 / 32 / 28); the top patch peaks at about RGB 39, 55, 86 on the top edge, is centred at about 49 % across and runs 38–59 % across at half level (about 21 % of the width) and fades downwards from about 58 to 43 levels over the top 15 % of the height (measured)
timing and easing: no keyframes; the only motion would come from wiggle(2,100) on the bottom-left circle's Blurriness (shown), plus the wiggles already on the 02 layers. The comp is never played in this part: the playhead stays parked at 0:00:04:48 from about 129.5 and jumps to 0:00:05:00 for the result, where it stays. What the settings imply: a new random target twice a second (each change taking about half a second), with the blurriness swinging up to about 100 either side of its value of about 600, about plus or minus 17 %; so the left column's reach and brightness would change by roughly a sixth, quickly rather than slowly, while the top patch and (probably) the right column hold still
variations: Vertical or Horizontal can be chosen per shape (said); placement and number of shapes are free (inferred from "around the sides")
pitfalls: none given
build notes: Three shape layers with "ADBE Vector Shape - Ellipse" and "ADBE Vector Graphic - Fill" (no stroke), moved above the adjustment layers (layer.moveToBeginning() or moveBefore). Effects.addProperty("ADBE Gaussian Blur 2"): bottom-left circle "Blurriness" 599.6 with blurriness.expression = "wiggle(2,100)", "Blur Dimensions" 3 (Vertical); bottom-right circle "Blurriness" about 600, "Blur Dimensions" 3 (Vertical), from the picture (its expression unknown; leave it off unless the left one's motion is wanted on both); top circle "Blurriness" 555.6, no expression, "Blur Dimensions" 1 (Horizontal and Vertical, measured); "Repeat Edge Pixels" 0 on all three. The base (01 and 02) is built first, as in step 0. Top circle transform "Scale" [70,70]. Bottom circles' depth: the drawing frame shows them centred on the bottom edge (y 1080), but the result needs them about 110 px lower, centres at about y 1190 (x 528 and 1300), with the shown blur and fill. Proof 03's fourth run made only that change and the columns came to 57 / 52 / 42 / 33 / 24 at 2 / 5 / 10 / 15 / 20 % up, against the tutorial's 55 / 50 / 41 / 32 / 28; a disc-under-blur model predicted the same depth. shows the left circle already there (box top at about y 1016), so the circles were moved, off screen. Build them at y 1190. Parenting: layer.parent = the lower dark shape. Everything is scriptable. Comparison crop: frame cut from the source video. At this moment the recording's UI is zoomed and the viewer picture spans about x 744–2386, y 156–1076; the crop is slightly inset to stay clear of panel edges. It is the only clean stretch: a circle is selected and shows handles, and title text appears over the picture (the playhead stays at 0:00:05:00). The look is still: the comp is not played.
unknowns: the light circles' fill colour (only sampled); when and how the bottom circles were moved down about 110 px from where they were drawn (off screen; the left one's new place is measured, the right one's comes from the picture and the proof); the bottom-right circle's exact Blurriness (about 600 from the picture) and whether it carries the wiggle; why the circles are parented to the dark shape; whether their opacity or blending mode was changed (nothing seen)

## Liquid merge of outlined circles with blur and choke
id: 04-blur-and-choke-gooey-morph
revision: d5884a3c
job: fill-the-backdrop; support: keep-it-alive, one-to-many
status: proven (accepted 2026-11-19)
what it does for a beat: Makes separate shapes fuse like drops of liquid when one drifts into another, so a plain layout of circles becomes an organic, slow-breathing background or a morph between two forms.
what it looks like: Near-black navy masses on a pale cyan-white ground, each lit from inside its edge by a broad blue gradient that is brightest right at the boundary; where two circles touch they bulge into each other with a smooth neck instead of overlapping. After the finish the outer boundary stays crisp on near-vertical edges and turns soft on near-horizontal ones (vertical-only blur); grain is not visible at the viewer's scale.
ingredients:
- Shape layers (Ellipse with fill and stroke) — built-in
- Adjustment layer — built-in
- Gaussian Blur — stock; Effects > Blur & Sharpen (menu path inferred; the search is not shown)
- Simple Choker — stock; Effects & Presets > Matte > Simple Choker (shown)
- Pre-compose — built-in; Layer > Pre-compose (dialog shown; menu path inferred)
- One Glow adjustment layer carrying two Glow effects, and one Noise adjustment layer, carried over from the finishing stack taught earlier in the video — stock
- 4-Color Gradient — stock; present on the shape layers in the finished example but switched off (shown)
steps:
1. In a comp with no background layer (the comp colour shows black in the viewer; there is no black solid, only the adjustment layer and six shape layers, shown; a solid here would hide the pale ground under the pre-comp later), draw several circles of very different sizes (one large pair, a few medium, one small), each its own shape layer with a near-black navy fill and a bright-blue stroke. (said: shapes that already carry a stroke; shown)
   - Fill: about #020B17, near-black navy (shown, toolbar swatch; hex sampled)
   - Stroke colour: about #0080FF (shown, Stroke 1 Color swatch; hex sampled)
   - Stroke width: 9 px (shown)
   - Stroke Composite: Below Previous in Same Group (shown)
   - Number of shape layers: six (shown)
2. Add an adjustment layer above all shapes and apply Gaussian Blur at exactly 100. (said; shown)
   - Blurriness: 100.0 (said "exactly 100"; shown)
   - Blur Dimensions: menu reads "Horizontal…" truncated; most likely Horizontal and Vertical (shown; full wording inferred)
   - Repeat Edge Pixels: on (shown)
3. On the same adjustment layer, below the blur, add Simple Choker and raise Choke Matte until the blur halo is gone and the shapes have hard, smooth edges again. (said; shown)
   - View: Final Output (shown)
   - Choke Matte: 14.20 (shown)
4. Move one shape toward another; where they meet, the edges flow together. On screen the author drags a medium circle from the top left rightwards and slightly down into the very large top-right circle; the smallest circle stays put. (said; shown start, merged)
   - Position is keyframed in the finished example: motion paths are visible on several layers (shown). The author's own keys and timing for the demo are not shown (inferred).
5. Animate the stroke away while two shapes fully merge, so the rim fades out during the join. (said; shown)
   - Stroke Width: 9.0 → 0.0 (shown at 9.0 with the playhead before the keys; 0.0 landed)
   - Keys at about 3.1 s and 4.0 s comp time on one shape layer (shown, keys read off the ruler; playhead 3:58 on the second key)
6. Select every layer (shapes and the blur/choke adjustment layer) and pre-compose them, moving all attributes into the new comp. (said; shown)
7. In the parent comp put a pale background solid at the bottom. (said: white background at the bottom; shown)
   - Colour: the narrator says white and the layer's swatch is near white; as rendered under the Glow and Noise it measures #E1FBF9, a very pale cyan-white, at five places on the result crop (measured on the frame). Before the Glow layer is pasted in (: pre-comp over the pale solid, nothing else) the ground reads #E2F2FC (recorded), the same as recipe 01's solid #E4F4FF (shown there, blue at 255); after the Glow it reads #E1FDFD, so the Glow raises its green. Use #E4F4FF, not the finished #E1FBF9 (inferred from the two frames). This matters for the edge light below: with Glow Threshold at 100 % only a channel at full value glows, and #E4F4FF's blue is at 255 while #E1FBF9's is not; a build on #E1FBF9 got no glow at all (inferred, untested)
8. Apply the shape blur from the first technique to the pre-comp layer. (said; shown)
   - Gaussian Blur Blurriness: 103.6 to start (shown), then lowered (said) to about 55–60, last reading 57.9 (shown)
   - Blur Dimensions: Vertical (shown)
   - Repeat Edge Pixels: off (shown)
   - Pre-comp layer Scale: 107% (shown), later 109% (shown); likely to push the soft, un-repeated edges off frame (inferred)
9. Apply the finishing stack from earlier: copy the Glow adjustment layer (one layer holding two Glow effects, Glow and Glow 2, shown) and the Noise adjustment layer from the first technique's comp and paste them above the pre-comp (the earlier comp is opened to fetch them, shown). Visible values in this span: (said; shown)
   - Glow: Glow Based On Color Channels, Threshold 100.0%, Radius driven by an expression (value shown in red, 367.2 at that moment), Intensity 0.3, Composite Behind, Operation Add (shown)
   - Noise: Amount of Noise 9.0%, Use Color Noise off, Clip Result Values on (shown). Its grain cannot be seen on the result at the viewer's scale (luminance spread 0.2 to 0.5 levels inside flat areas, measured), so do not raise it to make grain appear; the value is untested against the picture.
   - Layer order top to bottom: Noise adjustment, Glow adjustment, pre-comp, pale background (shown). The earlier radial-blur adjustment layer is not copied here (shown : only the two adjustment layers are present).
   - In the played preview two title layers also sit at the top of the stack, above Noise (shown, layers 1 and 2); they fade in about 0.8 s into each playback. They are the example's poster text, not part of this technique: leave them out.
layout: measured on the result frame, as shares of the cropped viewer picture (which is the whole comp): a large dark mass fills the left side, its right edge running from about 25% across at the top to about 50% across at the bottom, with a rounded bump (a merged circle) at its top-left reaching down to about 25% of the height (measured). A second large dark mass fills the upper right, its left edge at about 52% across at the top curving down to about 60% across at 50% height, and it necks down at about 80% across, 75% height, into a smaller lobe at the bottom right starting about 76% across (measured). The pale ground shows as a diagonal channel about 20–25% of the picture width wide, running from top centre to bottom right (measured). Edge light: not a thin rim but a broad blue gradient inside each mass. Across the left mass's near-vertical edge (crop row 750) it rises from navy #020B22 at about 37% across to blue #0361A2 at about 51%, i.e. over about 14% of the width, with the brightest 3–4% next to the edge, then jumps to the pale ground within about 20 px (1.3% of the width) (measured). What makes it, from the frames: with the pre-comp over the pale solid and no Glow yet, the inside of the edge stays flat navy (#000B21) up to the last ~40 px of the crop, where it turns #001E38 and then pale: a narrow rim. With the Glow layer added the same edge ramps #001937, #002043, #002C53, #004B7A over the last ~160 px into the pale (measured, row 880). So the broad blue light is the Glow layer (two Glows, Threshold 100 %, Radius about 260–367 wiggled, Intensity 0.3, Composite Behind, step 9) acting on a ground whose blue channel is at 255 (see step 7), not the stroke under Blur 100 and choke, which gives only a narrow rim (the proof build's narrow teal rim at about half the width, with the Glow inert on a #E1FBF9 ground, fits this) (inferred, untested). Hue warning (lesson 24): the colours here are recorded, and the recording shows mid-tone blues more saturated than the render; the rim's true colour at 1% in from the edge is about #255991 rather than the recorded #0A639A. Judge the light by its width (about 14% of the width from navy to the brightest blue on row 750) and lightness, and compare hue only after the Display-P3-as-sRGB transform. Edge softness: near-vertical boundaries stay sharp (about 6–20 px); near-horizontal boundaries are soft: 10 to 90 % from the navy level to the ground level, over the whole profile, takes about 81–88 crop px (about 100–110 comp px, 9–10% of the height) at crop column 1100 (71% across) (measured; the proof review got 88 the same way). An earlier figure of 55 px measured 10–90 % only within ±60 px of the edge, which cuts the slow tails off, and is withdrawn. This is the pre-comp's Vertical-only blur (step 8). Mass interiors are flat navy about #020B22. Circles (measured by fitting circles to the mass edges in the playback, crop 701,343 1546x868 taken as the whole comp, 1.242 comp px per crop px; repeated at comp 0, 1, 2, 3 and 4 s): six circles, matching the six shape layers. (1) A large circle about 1520 comp px across (79% of the width), centred at about (1735, 30), top right, its lower-left arc forming the right mass; it holds still (drifts about 14 px right over 4 s). (2) A large circle about 1520 px across, centred at about (220, 1060), bottom left, forming the left mass; still. (3) A medium circle about 485 px across (25% of the width) along the top: centre about (320, 101) at 1 s and (546, 111) at 2 s, moving right at about 226 px a second (11.8% of the width per comp second), nearly level 9–12% down, and fusing into circle 1 at about 2.65 s. (4) A medium circle about 485 px across at the bottom right: centre (1640, 1071) at 1 s, (1549, 1039) at 2 s, (1459, 1004) at 3 s, (1365, 968) at 4 s, moving left and slightly up at about 92 px a second left and 34 up (4.8% of the width per comp second); it forms the necked lobe at the bottom right. (5) A third medium circle about 490 px across on the left: centre about (253, 428) at 3 s and (256, 235) at 4 s, rising along the left edge at about 190 px a second; earlier it is hidden inside circle 2 (its path before 3 s could not be fitted). (6) A small circle about 180–230 px across (9.5–12% of the width), centred about (803, 648) at 0 s, crossing into circle 1's left edge by about 0.65 s (the merge (a) above). Overlaps: the medium circles sit at the large circles' edges as bumps, never wholly inside one while their stroke shows (a circle wholly inside shows its stroke as a ring). The static layout the author drew before animating (stroked circles before any blur, fitted on the comp's own edges, box 770–2460 full-size px) has the same kinds: two large circles about 1850 px across centred at (250, 1288) and (1871, -110), two medium about 502 px at (287, 88) and (1821, 1096), and a small one about 182 px at (1054, 607); the large circles' size differs from the playback fit (1850 against 1520), so either they were resized before animating or one of the two scales is off (not settled). Positions are approximate (within about 20 px); the fits use the blurred-and-choked edges.
Motion (measured on the played preview, one full playback that loops; all times and speeds below are in comp seconds). Playback rate, from the viewer's time display (crop 2080,1235,260x60 full size; its last digit is cut off by the panel): 0:00:00:2x, 0:00:01:1x, 0:00:02:1x, 0:00:03:0x, 0:00:03:5x, i.e. about 2.67 comp seconds in 2.7 recorded seconds, so the preview runs at about 1.0x real time; it loops from about 4.1 s back to 0:00 between (shown; crops in). Comp time ≈ recorded time − within this playback. (a) The key merge: from about 0 to 0.65 s comp time a small circle about 6–8% of the width wide crosses the pale gap at 45–50% down from the left mass's edge (about 42% across) into the right mass (about 55% across), stretching necks to both sides, and is absorbed as a bump in the right mass's left edge by about 0.4–0.65 s; about 17% of the width per comp second, left to right. (b) A dark circle about 23% of the width wide enters at the top left (top 0–25% of the height) from the left edge and travels right at about 12% of the width per comp second (its right edge 25% → 46% across between about 0.65 and 2.4 s) until it fuses with the large upper-right mass at about 2.65 s; the left mass's edge at 30% height follows it, 22% → 46% across over about 0–2.65 s. (c) Bottom right: the lower lobe's right edge at 90% height draws left, 81% → 59% across over the 0–4.1 s playback (about 5% of the width per comp second), while another dark mass enters from the right edge there (98% → 85%, about 4% per comp second); at 70% height the edge goes 77% → 67%. (d) The large upper-right mass's left edge at 15–30% height holds still at 52–54% across the whole time. The picture never holds still during playback (measured frame to frame).
timing and easing: Stroke Width 9 → 0 over roughly 3.1–4.0 s on one layer; easing not readable. Position animation in the finished example exists (motion paths) but its keys, durations and eases are not shown; the movements and speeds it gives are measured in `layout` (Motion). The played preview runs at about 1.0x and loops from about 4.1 s comp time back to 0 (time display, see `layout`).
variations: Lower the pre-comp's blur amount to taste (said). The morph can be animated in any way (said).
pitfalls: The blur must be exactly 100 before the choker is tuned (said; the choke value 14.2 pairs with it, inferred).
build notes: Shapes: ADBE Vector Group with ADBE Vector Shape - Ellipse, ADBE Vector Graphic - Fill, ADBE Vector Graphic - Stroke (Stroke Width 9, Composite "Below Previous in Same Group"). Adjustment layer: comp.layers.addSolid(...) with adjustmentLayer = true. Effects: "ADBE Gaussian Blur 2" (Blurriness, Blur Dimensions, Repeat Edge Pixels), "ADBE Simple Choker" (View, Choke Matte). Order matters: blur first, choker second, on the same adjustment layer. Stroke fade: keyframe the shape's Stroke Width. Pre-compose: comp.layers.precompose([indices], name, true). Pre-comp: "ADBE Gaussian Blur 2" Vertical, Repeat Edge Pixels off, Scale 107–109. Finish: two "ADBE Glo2" on one adjustment layer (first: Threshold 100, Intensity 0.3, Radius with a wiggle-type expression; second from technique 02) and "ADBE Noise" (Amount 9) on adjustment layers. 4-Color Gradient ("ADBE 4ColorGradient") sits disabled on the finished shapes and can be skipped. All of this can be scripted; dragging the shapes into each other is just Position keyframes.
unknowns: Comp size (likely 1920x1080) and background colour value; exact Blur Dimensions setting of the adjustment-layer blur (menu text truncated); exact circle sizes and key positions (fitted values in `layout`; the large circles' size is not settled between 1520 and 1850 px); position keyframe values and easing in the finished example (the movement they produce is measured in `layout`; exact key values and whether the preview ran at real time are not known); whether other layers also have stroke-width keys; final pre-comp blur value (dragging stopped near 57.9); the glow radius expression text and the second Glow's settings (from technique 02); why the shapes carry a disabled 4-Color Gradient.

## Turning a crude gradient disc into a grainy glowing orb
id: 06-gradient-shapes-blur-noise-glow-posterize
revision: 3fd59519
job: light-the-hero; support: finish-the-look
status: unproven
what it does for a beat: Rescues a deliberately plain graphic (two gradient circles) into a soft, filmic hero object for a title card or an event poster background, using only blur, heavy grain, a huge glow and posterize.
what it looks like: On a near-black ground, a blurred white ring whose top edge is brightest, holding a smaller disc that fades from dark at the top to bright white at the bottom; a wide soft halo around it and coarse monochrome grain over the whole frame.
ingredients:
- Ellipse shape layers with a Gradient Fill — built-in
- Parenting — built-in
- Gaussian Blur — stock
- Noise — stock; Effects & Presets > Noise & Grain > Noise (shown)
- Glow — stock
- Posterize — stock
- CC Radial Fast Blur — stock (Blur & Sharpen); found by search in Effects & Presets
- Adjustment layers — built-in
steps:
1. On a black background, draw a large circle as a shape layer with a linear black-to-white gradient fill and no stroke. (said: black to white gradient; shown)
   - Gradient Fill Type: Linear (shown)
   - Start Point: 0.0, -283.6; End Point: 0.4, 112.6 (shown). These give a hard light-to-dark edge across the middle (shown) and are the values before a jump cut.
   - At a jump cut around the gradient is changed off screen: from then on both discs fade softly across their whole height, the outer circle white at the top to black at the bottom, the inner disc the reverse (shown). The new Start/End Point or colour-stop values are not shown; spread the ramp across the full disc (inferred).
   - Colour stops cannot be set by script (the Gradient Fill's Colors are edited only in the Edit Gradient dialog). The default ramp of a new Gradient Fill runs white at the Start Point to black at the End Point (inferred from After Effects defaults; read it back on the first render). That is exactly the ramp the result needs: put the Start Point at the circle's top edge and the End Point at its bottom edge (for an ellipse of size D centred in its group, about (0, −D/2) and (0, +D/2)), and the 180° copy then runs black at the top to white at the bottom by itself. If the default does not read white to black, substitute: a white-to-black Gradient Ramp effect (Ramp Shape Linear, Start Color white at the top edge, End Color black at the bottom edge) on a comp-sized solid, matted to the ellipse with the shape layer as its Alpha track matte; for the inner disc, a second solid with the colours swapped matted to the copy (inferred, untested).
   - Circle size: not shown. At, the first frame after the jump cut, the outer circle measures about 358 px across in frames-small, where the whole comp is about 780 px wide at the viewer's 46.2 % zoom (the result crop's 1560 full-size px halved), so about 46% of the comp width (about 885 px of 1920); it is round and centred about 50% across and 55% down (measured). At, before the cut, it measured about 285 px, about 36% of the width: the circle was also made about 1.26x larger off screen at the cut (measured). The blurred ring in the result measures about 51% across because the blur widens its visible edge (see `layout`).
   - Stroke 1: switched off (shown)
2. Duplicate the circle, turn the copy 180 degrees and scale it down, so the smaller disc's gradient runs the opposite way inside the ring. (said; shown)
   - Rotation: 180° (said; the inverted gradient is visible, the value itself is not shown)
   - Scale: 80% (shown), but this is not the final value: after the jump the inner disc measures about 0.71 of the outer circle's diameter (about 256 px against 358 px, i.e. inner about 33% of the comp width; against about 230 px to 285 px, a ratio of 0.81 and inner about 29–30% of the width), and the result measures about 0.65–0.7 through the blur. So the copy's Scale was lowered off screen to about 70–72%, or its ellipse made smaller (measured; which one is not shown). Build at about 71% to match the ring's thickness in the result (inferred).
   - Parent the copy to the original circle (not spoken; it appears across the same jump cut, shown)
3. Blur the shapes with Gaussian Blur. (said; shown)
   - Blurriness: 79.3 on the outer circle (shown)
   - Blur Dimensions: menu reads "Horizontal…" truncated; most likely Horizontal and Vertical (shown; full wording inferred)
   - Repeat Edge Pixels: off (shown)
   - The inner copy also carries an effect (fx switch, shown); its value is not shown (inferred to be the same blur)
4. Add an adjustment layer over both shapes and apply Noise, turned up hard. (said; shown)
   - Amount of Noise: 24.0% (shown; 19% first)
   - Use Color Noise: off; Clip Result Values: on (shown)
5. On the same adjustment layer add Glow with a very large radius. (said; shown)
   - Glow Threshold: 60.0%; Glow Intensity: 1.0 (shown; the effect defaults, left alone, inferred)
   - Glow Radius: 163 first (shown), then 832.0 (shown)
   - What the finish does to brightness in the tutorial (measured on the viewer at each stage, frames aligned to the result crop, 9 px box blur, centre column unless named): blurred discs alone : ring top peak 231, inner disc top (32–36% down) about 0, disc middle (55% down) 90, disc at 78% down 218, ground at 23% across on the 55% row 9. With Noise and Glow at Radius 163 : ring 253, disc top 10, middle 123, 78% down 253, 5% of the picture at 250 or above (blown out). With Radius 832 : ring 251, disc top 32, middle 122, 78% down 247, ground at 23% across 21, corners 11, only 0.08% of pixels at 250 or above. Posterize and deleting the white Fill change these by a few levels at most. So at the shown values (Threshold 60 %, Radius 832, Intensity 1.0, Composite Behind, with Noise 24 above it on the same layer) the finish lifts the orb's dark and middle parts by about 20–35 levels and the ring top by about 20, without flattening it. The proof build (2026-11-19) at the same values lifted the orb 60 to 70 levels and clipped the ring top flat at 255: something differs from the tutorial, not yet found (the build reads Threshold 60 % as 153 by script). Treat the measured results as the targets (see `layout`), and when a build overshoots, render the stages (shapes only; with Noise and Glow; with the radial blur) and compare each with the figures here.
   - Composite Origin Behind, Glow Operation Add, Glow Colors Original Colors, Color Looping Triangle, Glow Dimensions "Horizontal…" (shown)
6. On the same adjustment layer add Posterize. (said; shown)
   - Level: 21 (shown). No banding can be seen in the result at the viewer's scale: the disc's luminance histogram is continuous apart from regular every-7th-level gaps that come from the video's range conversion, not from Posterize (measured). Do not tune Level to make bands appear. The proof build at Level 21 shows two crisp-edged rings in the dark halo (levels 13 and 25) that the tutorial does not; they come with the build's brighter, wider halo, so fix the brightness first and keep Level 21.
7. Dark-background option: keep the background dark rather than bright. In this build the background is a black solid carrying a white Fill effect that is switched off (shown) and then deleted (shown). The bright version is not shown in this span. (said; shown)
8. Add a second adjustment layer with CC Radial Fast Blur at a low value. (said; shown) It is created on top (Adjustment Layer 18 above 17), but in the result it sits below the Noise/Glow/Posterize layer: top to bottom Adjustment Layer 17, Adjustment Layer 18, shapes, BG (shown, cut from the source video). The move is not spoken or seen. The order matters: with the radial blur underneath, the grain stays crisp (corner luminance spread about 7.8 levels, measured) instead of being smeared outward. Put the radial blur layer below the Noise layer.
   - Center: 960.0, 540.0 (shown)
   - Amount: 50.0, which is the effect's starting value; the narrator asks for a low value but no change from 50 is seen (shown)
   - Zoom: changed from the default Standard (shown) to Brightest (shown)
9. Optional: switch on the blurred side-light shapes from the earlier light-contrast technique for extra edge light (reuse of the frame-edge shapes; values from that technique). (said: side lighting; shown, one side shape with Gaussian Blur 308.7)
layout: measured on the result frame, as shares of the cropped viewer picture (the whole comp; crop 1560 x 876 for a 1920 x 1080 comp): both circles share one centre at about 50% across and 55% down (measured). The outer ring is round, about 800 px of the crop across, i.e. about 51% of the width and 91% of the height (top edge at about 9% down, sides at about 27% and 73% across at 34% down) (measured); its lower half fades to black and is invisible against the ground, so the lit part ends about 85% down and the orb only looks wider than tall. The bright band of the ring is thickest at the top, about 11% of the height (measured). The inner disc is round, about 520 px across, i.e. about 33% of the width and 59% of the height (25% to 84% down), dark at the top and brightest at the bottom (about 78% down) (measured); inner-to-outer diameter about 0.65–0.7 (see step 2). Unblurred sizes just after the jump cut, against the 780 px comp width in frames-small: outer about 46% of the comp width, inner about 33% (measured); the blur widens the ring's visible outer edge to the 51% above, while the inner disc's lit part stays at about 33%. Halo: along the row through the centre the black ground (about 12 in the corners) starts to brighten from about 18% across, reaching 26 at 23% before the ring's edge at about 26%, so the glow reaches about 8–10% of the width beyond the ring; below the orb the ground stays at about 23 against 12 in the corners (measured). Grain: coarse monochrome, corner luminance spread about 7.8 levels (measured). Side lights: in the result window the frame edges measure about 11 on both sides against 16–22 when the side-light shapes are on (measured; the author toggles them on and off several times), so the side lights are off in the result; Shape Layers 4 and 5 show off, and Shape Layer 3's switch is under the mouse showing the dim hover eye of an off switch (shown; reading of the hover state inferred). Brightness targets for the finished orb (result crop, 9 px box blur, measured): ring top peaks at about 252 (16% down on the centre column) with grain still visible in it, not a flat 255; inner disc top (32–36% down, centre column) about 34; inner disc middle (55% down) about 122; inner disc at 78% down about 249; ground at 23% across on the 55% row about 25; below the orb (90% down) about 29; corners about 11; only about 0.3% of the picture at 250 or above. Adding the radial blur on top of the Noise layer lifts these to 46 at the disc top, 38 at 23% across and 26 in the corners, with 1.5% at 250 or above; with it underneath, as in the result, they return to the figures above (measured). Ring thickness: the part of the ring above 150 runs 10.8% to 21.9% down the centre column, about 11% of the height or 6.2% of the width; on the 34% row each side is about 6.2% of the width (29.4–35.6% and 64.5–70.6% across) (measured). This band, half the difference of the unblurred diameters, fits the measured outer circle of about 46% of the width and inner disc of about 33% ((46 − 33) / 2 ≈ 6.5% of the width). The proof build used a 960 px circle and a 66% copy to make the blurred ring 51% wide, and got a band about 1.5 times thicker (about 10.5% of the width on the 34% row): keep the circle near 885 px and the copy near 71% and accept that the blurred ring's outer edge sits slightly inside 51%, or else scale the copy so the band stays about 6.2% of the width.
timing and easing: none given; the build is a still image.
variations: Keep the ground dark rather than light (said). Rework the same ideas on any basic object (said). A glass-refraction pass is mentioned but taught elsewhere, not in this video.
pitfalls: none given
build notes: Shapes: ADBE Vector Group with ADBE Vector Shape - Ellipse and ADBE Vector Graphic - G-Fill (Type Linear, Start Point, End Point; gradient colours need the Colors property set via a gradient-stops value, which is awkward by script and easy by hand in Edit Gradient). Duplicate with layer.duplicate(), set Rotation 180, Scale about 71 (80 is the value before the jump cut; see step 2), parent to the original. Gradient colour stops ("ADBE Vector Grad Colors") cannot be set by ExtendScript: rely on the default white-to-black ramp with Start Point at the top edge and End Point at the bottom edge, or the Gradient Ramp plus track matte substitute in step 1. "ADBE Gaussian Blur 2" (Blurriness about 79, Repeat Edge Pixels off). Adjustment layer 1 in this order: "ADBE Noise" (Amount of Noise 24, Use Color Noise off), "ADBE Glo2" (Glow Radius 832, Threshold 60, Intensity 1), "ADBE Posterize" (Level 21). Adjustment layer 2 below it in the final stack (created on top, then below the Noise layer in the result; see step 8): "CC Radial Fast Blur" (Center 960,540, Amount 50 or lower, Zoom Brightest). Background: black solid; the white "ADBE Fill" is the bright-background switch.
unknowns: The final gradient's Start Point, End Point and colour stops after the off-screen change; comp size (Center 960,540 suggests 1920x1080); the circle's Size value and the copy's final Scale (both measured, not shown; see steps 1–2 and layout); exact gradient colours (white to black is what the picture shows); the inner copy's blur value; the exact Blur Dimensions of the shape blur; whether the radial blur Amount was lowered below 50; what the bright-background version looks like with this stack; the finished example shown at the start of the span contains extra layers (displacement, a separate blur layer, titles) whose settings are not taught here.

## Colour grade, edge-only spin blur and colour fringing on stacked adjustment layers
id: 08-grade-and-vignette-adjustment-layers
revision: 39343c92
job: finish-the-look; support: add-depth
status: proven (accepted 2026-12-11)
what it does for a beat: Finishing pass for a finished 3D scene: one adjustment layer grades the whole picture, a second one smears and colour-splits only the outer edges so the middle stays crisp. Reach for it when a layered scene looks flat and "cut out".
what it looks like: A bright meadow, sky and white statue go from neutral to a cooler, slightly richer picture (blue shadows, a touch more contrast). The corners and side edges then show a strong rotational smear of the grass and leaves (streaks about 40–80 px long at the lower and upper corners on the 1720 px-wide result crop, 4–8 % of its 967 px height; grass and leaves stay recognisable), and the lower robe and base of the statue, which reach the bottom edge, are blurred too; thin red/blue edges show on leaves and rainbow bands on the robe's lower folds. The statue's upper body, the big title and the middle of the picture stay sharp.

ingredients:
- Adjustment layer, new twice (one named for the grade, one for the effects), the grade on top — built-in; right-click in the timeline > New > Adjustment Layer (said "right click, new adjustment layer"; layer order Color above Effects shown)
- Lumetri Color — stock; applied to the grade layer (said; effect name shown)
- Radial Blur — stock; found by typing in the effects search (search box shown with the name; the category is inferred)
- Ellipse mask on the effects layer, inverted — built-in (said "ellipse tool… double click", "invert"; Inverted box ticked shown)
- RGB-split (chromatic aberration) plugin, a free third-party one (said "free, you just need to look it up"; its name is in the Effect Controls panel, not repeated here). The narrator also names the stock VR Chromatic Aberrations as an alternative (said); it is not used on screen.

steps:
1. With the finished 3D comp open, make a new adjustment layer, name it for the grade ("Color") (said; the layer is first named "Effects", then renamed "Color" at about 11:44 (said), shown). Menu path is inferred from the words (inferred).
2. Apply Lumetri Color to it (said; shown).
   - Color Wheels section: only the Shadows wheel is touched; its puck is dragged a short way from the centre towards blue/cyan, about 22 % of the wheel radius, pointing mostly straight down and a little right (shown; measured on the wheel crop: puck offset about 8 px right and 19 px down on a wheel of about 78 px radius). Midtones and Highlights wheels stay centred (shown). Said: "shadows towards the blues" (said).
   - Curves > RGB Curves, white (master) curve: a gentle S, two added points: one on the lower quarter pulled slightly below the diagonal (about x 24 %, y 23 %) and one on the upper quarter pulled slightly above it (about x 74 %, y 77 %) (shown, where the points have landed, read off the curve graph; values approximate). Narrator stresses it is slight (said "nothing over the top").
   - No other Lumetri section is touched (said "not gonna apply anything else"; Basic Correction, Creative, HSL Secondary and Vignette collapsed).
3. Make a second adjustment layer, name it "Effects", and put it below the grade layer (said "place them below the color"; order shown).
4. Apply Radial Blur to the effects layer (said; shown).
   - Type: Spin (shown)
   - Center: 960, 540 (the comp centre; shown)
   - Antialiasing (Best Quality): Low (shown)
   - Random Seed: 0 (shown)
   - Amount: first 10.0, the stock default on application (shown; the timeline's "100" is the reader losing the decimal point), judged too strong (said), then 4.0 (said "take it down to four"; shown), then finally 2.0 (said "down to two"; shown)
5. Draw a mask on the effects layer: with the layer selected, double-click the Ellipse tool, which makes an ellipse that fills the comp (said "double click"; the full-comp ellipse outline is visible, touching all four picture edges). (shown)
6. Invert the mask so the effect hits only the sides and corners (said; Inverted ticked shown). Mode is Add (shown).
7. Soften the mask with Mask Feather and try Mask Expansion (said "double click M", which opens the mask's properties, then play with the expansion; the F key is not said or shown, so the shortcut is inferred).
   - Mask Feather: 185 × 185 px at the mid point of the work (shown); final 248 × 248 px (shown) — narrator says "a little bit of feather" was added (said)
   - Mask Expansion: 5 px while being tried (shown), left at 0 px (shown; said "the expansion is fine, leave it")
   - Mask Opacity: 100 % (shown)
8. Apply the chromatic aberration to the same effects layer to the same layer; "after Radial Blur" (below it in the stack) is inferred, the narrator says only to apply it "here as well, to the sides" (said); the order is shown, so it is limited by the same inverted mask (shown: both effects in one Effect Controls panel and the one mask, that the mask limits both is inferred from how masks on a layer work). RGB-split plugin settings:
   - Channels: Red & Blue (shown)
   - Hue Shift: 0 (shown)
   - Transform > Position: 27.80 was on screen while dragging (shown) and 0.50 was also read; their order is not given by the frames. The narrator speaks of three, maybe five (said; no frame shows 3). It settles at 5.00 (shown).
   - Rotation 0, Scale 100 %, Anchor Mode Absolute Point, Anchor 960, 540 (shown)
   - Repeat Edge Pixels: on (shown); Preserve Original Alpha and Unmult off; Mix With Original 0 % (shown)
9. Check the result: the centre stays sharp, edges are smeared and fringed (said / shown).

layout:
- Comp 1920 × 1080 at 100 % in the viewer; the picture is 1920 × 1080 px in the 3840 × 2160 frame at x 1020, y 270 (measured, mask handles touch the same edges). The result crop below (x 1220, y 300, 1720 × 967) is a 16:9 sub-area of it that leaves out the viewer label; it spans x 200–1920 and y 30–997 of the picture (cut away: the left 200 px, the top 30 px and the bottom 83 px; the right edge is kept).
- Mask ellipse: fills the whole picture, i.e. width 100 % and height 100 % of the picture (measured : curve touches all four edges), centred. In a 9:16 build draw it so it touches the four frame edges too (it takes the frame's shape).
- Mask Feather 248 px was set on a 1920 × 1080 comp: about 12.9 % of the picture width, 23 % of its height. It spreads on both sides of the mask line; the effect fades in from the ellipse line roughly 124 px inward out to the full smear about 124 px outward (inferred from how feather works). In a tall frame scale it against the frame's short side (248/1080 = 23 %).
- Radial Blur Spin 2.0 is a 2° rotation smear about the centre. Measured on the result crop (lower-left and upper-left 500 px cuts, at 1:1): corner streaks are about 40–80 px long (up to about 90 px in the very corner), i.e. 4–8 % of the crop's 967 px height (about 4–9 % of the 1080 px picture height), shorter towards the mid-sides. Grass blades and leaf clumps stay recognisable; the corners are not dissolved. This agrees with a 2° spin (about 35 px at 1000 px from centre, more at the corners' ~1100 px radius plus the feather's blend), so keep Amount 2.0; do NOT raise it (a build at Amount 4 gave 15–20 % streaks and dissolved the corners). The streaks fan around the centre, nothing readable in the middle.
- Which objects carry it: the effect layers are adjustment layers over everything below, so every layer (sky, hills, figure, tree branches, title and icon row) goes through the grade; the blur and the fringes strike only the outer ring, so the tree branches in both top corners and the grass at the lower left and right are smeared. The title, icons and the statue's upper body in the middle are crisp. The statue's lower robe and base (about the bottom 200 px of the picture, x about 860–1060 of a crop starting at 1020) lie under the inverted mask, so they are smeared and fringed too.
- Colour-fringes: at Position 5 the fringes are thin and distinct, not broad washes. On leaves near the corners they are red on one side and blue on the other, about 3–5 px wide (about 0.3–0.5 % of the 967 px crop height; measured on an 8× zoom of the upper-left leaves). On the statue's lower robe and base, bands of red, blue and green run along the folds and left edge, about 5–8 px wide each (about 0.5–0.8 % of the crop height; measured on a 5× zoom). A build should show hairline coloured edges, never a smeared colour glow. At Position 27.8 they are wider.
- Grade look: shadows lean blue, overall slightly higher contrast, greens deeper (compare before and after). Colours in a recording on a wide-gamut screen may look more saturated than the render; use as a visual target only.
- Objects over the grade: the icon row and the title sit above the middle of the picture. The viewer's small "Active Camera" label sits in the picture's top-left corner (about 190 × 24 px) and is outside the result crop. Very faint 1 px cyan layer-bound lines remain on the statue's torso and robe in every frame that I cut (the layer stays selected); they cannot be cropped away without losing the statue and are not part of the picture.
- Result has more than this technique's three effects: the result frame also shows the scene's own camera position (statue smaller, branches large) at comp time 3;00; it is the same 3D scene seen from a later point of its camera move. The camera move belongs to earlier techniques.
- Depth of field and blur-by-box layer come after this technique (13:10 on) and are not in the result frame.

timing and easing: none given (stills, no keys). Time on screen: grade 11:11–11:44, radial blur and mask 11:44–12:40, chromatic aberration 12:40–13:09 about 29 s.
variations: Narrator allows the stock VR Chromatic Aberrations in place of the free plugin (said); the mask expansion can be played with (said); a chromatic aberration Position of 3 or 5 was both tried (said).
pitfalls: Radial Blur's first strength (10, the default) is too strong (said "a little bit too strong"); keep the amount very small (2). Stack the effects layer below the grade layer (said). Narrator also says not to overdo the S curve (said).
build notes: Layer > New > Adjustment Layer twice (comp.layers.addSolid with adjustmentLayer = true by script); rename "Color" and "Effects"; Color on top. Lumetri Color effect (match name "ADBE Lumetri"; I am fairly sure): Shadows tint wheel and RGB Curves cannot be set by simple script values, set by hand or with a saved preset. Radial Blur ("ADBE Radial Blur"): Amount 2 (keep it; corner streaks should reach only about 40–80 px on a 1080 px-high picture), Type Spin, Center [960,540]. Mask: layer.property("Masks").addProperty("Mask"), shape an ellipse the size of the comp, mask.inverted = true, Mask Feather [248,248] (scale with the frame size). The RGB-split plugin is third-party; it needs to be installed; Position 5, Channels Red & Blue. If it is missing, an equivalent is a pair of shifted R and B channels. Mask on the layer limits both effects.
unknowns: Exact Shadows wheel values (only the puck position is seen); exact curve point coordinates; the RGB-split plugin's source and version; whether the final Radial Blur and chromatic aberration are tested on a 9:16 frame; render-check of the "Active Camera" label; the mask shape beyond the full-comp ellipse (its handles were not moved).

## Switch motion blur on across the whole 3D scene, then play the finished camera loop
id: 10-motion-blur-and-final-result
revision: d166ecc9
job: finish-the-look; support: move-camera
status: proven (accepted 2026-12-11)
what it does for a beat: Last step on a camera-move scene that already has depth, a blur band and a grade. It gives moving layers a soft streak, so the camera move reads smooth instead of stepping.
what it looks like: A white statue holding a keyboard stands in a green meadow under a bright sky. A white two-line headline sits behind it; a row of white tool icons appears in front only once the camera has pulled out. Blurred branches frame the top corners. The loop starts close on the statue (head at the top edge, no icons), holds to about comp 1;10, then pulls out to a wide view that stays almost still (it drifts between 3;06 and 3;26: headline about 0.7 % of the width right and 1 % of the height down, icons about 1.4 % right); at the loop point it cuts back to close. The grass and branches show heavy diagonal streaks while the statue edge, icons and headline stay crisp; the streaks have the same length and lean in every wide frame (3;04, 2;28, 3;06, 3;26) and are already there on a held frame, so they are not proof of motion blur.

ingredients:
- Motion Blur layer switch — built-in; the third switch column of the timeline (the column is headed "Motion Blur" once the cursor is over it)
- Enable Motion Blur comp switch — built-in; the round-arrows button in the timeline header. It is already lit in every frame of this stretch, so it was switched on earlier; the click is not in this stretch
- The scene from the earlier tips (3D layers, camera on a parented null pair, blur adjustment layer, grade and vignette layers) — see recipes 02, 04, 08 and 09 of this video

steps:
1. Start from the finished scene with the comp's motion blur button already on and every layer's own Motion Blur switch empty. (shown : the switch column is blank for layers 11–19; header button lit)
2. Click the Motion Blur switch of the top 3D layer (the last icon) and then drag down the column, so each layer below turns it on. (said "turn it on on all the layers that have 3D on"; the first click is seen with the cursor on the switch; the drag itself is inferred from the whole column being on)
   - Layers carrying the switch: the twelve icon layers, both tree layers, the statue layer, the blur adjustment layer, the meadow layer, the headline text layer, the sky layer and the two camera-control nulls (shown and a crop of its layer rows). The camera has no such switch. The two grade/effect adjustment layers at the very top show no motion-blur icon (shown), so they were not switched (inferred from the blank column).
3. Play the preview (RAM/standard preview over the work area) and watch the loop. (shown : the Preview panel's stop button is showing; viewer time display runs through the work area)
   - Work area: 0;00;00 to about 0;00;04;13, about 134 frames at 29.97 fps (shown, the blue markers on the time ruler). The comp itself is longer (ruler runs past 10 s).

layout: (sizes measured, a clean frame of the played loop, picture = 1920×1080 grabbed at 1020,272 of the full 3840×2160 frame; calibrated on the picture's own edges)
- Headline: "MOTION" cap height about 7 % of picture height, about 23 % of width wide (x 23–46 %); second line about 15 % of height tall and about 52 % of width wide (x 24–76 %), its bottom edge at about 51 % down, sitting on the horizon. measured
- Statue (wide hold): about 16 % of width (x 43–59 %) and cut off by the bottom edge, so at least 72 % of height; head top at 28 % down; centred at about 49 % across. measured
- Statue (close hold): about 25 % of width and head at the very top edge, so the camera is about 1.55 times closer than at the wide hold. measured
- Icon row: x 24–79 % of width (about 55 %), icon height about 7 % of picture height, centre at 66 % down, in front of the statue, but only visible from the icon layers' in point at about comp 1;10 (timeline bars of the twelve icon layers and the outer camera null start at x 692 where 01:00f is at x 647 and 02:00f at x 785, shown; none of the icons is in the close frames, and all are in the wide frames). measured
- Branches: top-left mass x 0–36 %, y 0–44 %; top-right mass x 59–100 %, y 0–47 %; both heavily out of focus, with sharper leaf edges only at their lower tips. measured
- Horizon at about 51 % down; meadow fills the lower half; a dark vignette sits at the corners and a green-blue grade covers all (grade, vignette and the blur band come from recipes 08 and 09 of this video; the depth-of-field softness on the branches and the grass comes from recipe 09 step 1).
- Blur band (from recipe 09): the headline's lower half and the horizon are soft, the statue and icons crisp. It is visible; the Fast Box Blur radius 5.5 and mask feather 214.1 px for this 1920 px picture are those panel values (shown).
- Streaks, who makes them: the steep grass streaks are already present on the held, unswitched frame (comp 1;00, before any layer Motion Blur switch) at a similar lean and length as, so most of what looks like smear comes from the meadow and branches themselves (depth-of-field work, recipe 09 step 1, or baked blur), not from the switches. Crops of the lower-left grass (same 900×500 crop of the full frame) show the same streak length and lean in all four; (2;28) and (3;26) are not smeared more than (3;04). Streak length is 100–150 px on a 1920 px picture (about 5–8 % of its width); it is carried by the meadow layer and the two branch masses, while the statue, the icons and the headline stay crisp in all of them. Angles (structure tensor, off horizontal, y down; measured): lower-left grass about 70° "\", lower-right grass about 107° "/", top-left branches about 96°, top-right branches about 56°. These are a look target for the finished frame (made by recipe 09's blur), NOT a motion-blur target.
- Motion blur's own share, estimated: the pull-out shrinks the statue from about 25 % to about 16 % of width (about 480 px to about 307 px on a 1920 px picture, a change of about 173 px) over at most 46 frames (1;10 to 2;26), so the statue's width changes by under 4 px a frame. A point at the statue's edge (about 8 % of the width, 150 px, from the zoom centre) moves about 1–2 px a frame, so at the default 180° the move adds only 1–2 px of smear at its edges, which is below what the frames show. A smear of 100–150 px would need a shutter many times past 720°, so the streaks cannot be the switches' work (inferred). The only place the switches' work could show is the pull-out; the loop's frames in that stretch were not kept (sampled about every 2 s of comp time).
- The wide view after the pull-out is not perfectly still: at 3;26 compared with 3;04 and 2;28, which match each other, the headline sits about 0.7 % of the width further right ("MOTION" left edge x 455 / 456 / 469 on the 1920 px picture) and about 1 % of the height lower, and the icons sit about 1.4 % of the width further right (arrow left edge 465 / 468 / 492); the statue head's drop is not cleanly measured (about 1–2 % of the height). So a slow drift or a small second move happens after 3;06 (measured on the three frames; what drives it is not shown).
- Move speed: which outer-null move plays is not settled. Recipe 04 gives two versions (z 938 → 156 over about 106 frames, and z 938 → −44 over about 73 frames); the played loop's displays (close to 1;02, wide by 2;20) fit a pull-out of at most about 1.5 s after the key at about 1;10, shorter than either listed key spacing, so the speed is only bounded: under 4 px a frame of statue-width growth (inferred above).
- Statue has a faint rainbow fringe on its edges and the playback looks posterised in the clouds: both are the recording's, the fringe is the grade from recipe 08.
- This is the author's own full scene (not a separate pre-made file): the layer list matches the one built across the video.

timing and easing: the move that plays is the camera move from recipe 04; nothing new is keyed in this step. Direction, from the viewer's time display read on full-size frames: 0;28 close; 2;26 wide; 0;16 close; 3;04 wide; 0;20 close; 2;20 wide; 1;02 close; 3;06 wide. So each loop is: close from comp 0 to about 1;02, still close until the outer null's key at about 1;10 (z 938 held), then one pull-out to a wide view (statue from about 25 % to about 16 % of width) reached by about 2;20 and then nearly held, with a small drift by 3;26 (headline about 0.7 % of the width right and 1 % of the height down, icons about 1.4 % right), to the work-area end at 4;13, then a jump cut back to close at the loop point. It is not a push-in. The icons are absent until about 1;10 and present after. (display 4;13) is the work-area end before play began, not the loop start. The recording's seconds are not a speed (preview speed varies); take timing from recipe 04's keys.

variations: The narrator says the scene is good as it stands and that, for more, the icons could get movement and the headline an animation (said). Nothing else.

pitfalls: none given.


build notes: Per layer: layer.motionBlur = true for every layer from the icons to the camera-control nulls (not the camera, and not the two top adjustment layers); comp.motionBlur = true. By hand: the same two clicks. The shutter is the comp's Advanced tab (Shutter Angle / Phase) and is not shown, so keep the default 180°. Set the icon layers' in point to about 1;10 (as in the timeline) and make the camera loop close, hold, pull out, as in the timing paragraph. The meadow and branch streaks must come from the blur work of recipe 09, not from the shutter.

unknowns:
- Shutter Angle, Shutter Phase and Samples Per Frame of the comp: not on screen (any angle quoted above is inferred).
- Motion blur's own smear length: not isolated on any kept frame; estimated at 1–2 px at the statue edge during the pull-out (see layout).
- Which of recipe 04's two pull-out versions plays, and its exact end time (sampled only about every 2 s of comp time); what causes the small drift seen at 3;26.
- Whether the two top adjustment layers have the switch: the column is blank, so no, but their rows were not examined close up.
- Why the grass already streaks (held, switches off): the source is not shown; taken as the meadow's own blur.
- The clip's last seconds (on) show the same loop, then end; no outro graphic was examined.

## Round-capped line that draws on and then wipes off (Trim Paths)
id: 01-trim-paths-travelling-round-cap-line
revision: c770918c
job: add-impact
status: proven (accepted 2026-11-26)
what it does for a beat: A designer reaches for this when a plain stroke should grow along its path and then have its tail chase the head off the far end, as a quick graphic accent or as the building block for a larger line design.
what it looks like: One short, horizontal, flat-ended-then-rounded olive/mustard stroke on black, centred in the comp. It grows from its left end to the right, and before it has finished growing its tail starts to leave from the left, so a capsule-shaped piece appears to travel left to right and vanish at the right end. Both moves are eased.

ingredients:
- Shape layer with Pen tool path, no fill, one stroke — built-in; Pen tool (shown), Fill/Stroke swatches in the toolbar (shown)
- Stroke Line Cap = Round Cap — built-in; Contents > Shape > Stroke 1 (shown)
- Trim Paths — built-in; layer "Add" menu > Trim Paths (said; the menu itself is not on screen in a kept frame, so the path is inferred)
- Keyframe Assistant > Easy Ease (F9) — built-in (shown, menu open with Easy Ease F9)
- Graph Editor speed graph — built-in (shown)

steps:
1. New composition 1920 × 1080, 30 fps, 3 seconds long (shown : panel reads "1920 x 1080 (1,00) … 0:00:03:00, 30,00 fps"; "three seconds" said). Background left as the default black (shown).
2. Select the Pen tool and click a start point, hold Shift and click an end point so the segment is exactly horizontal (said). Result: an open two-point straight path on a new shape layer (shown, path handles at both ends).
   - Placement: path runs about 38 % of the comp width, slightly below the comp's centre (measured, see layout) (shown)
3. Turn the Fill off (choose "no fill") and keep only a Stroke (said). Pick a stroke colour (said); the colour value is not shown. (frame shows Fill with the red slash, Stroke swatch dark olive). Note: the Contents list still shows a "Fill 1 Normal" row under the shape, so the author's file keeps a Fill group with its switch off (inferred); the built state to aim for is: nothing but the stroke is painted. Either remove Fill or leave it disabled.
4. Switch to the Selection tool and zoom in (said). In the layer, open Contents > Shape > Stroke and set Line Cap to Round Cap (said; shown "Round Cap", "Line Join Miter Join").
   - Stroke Width: 16.4 px (shown; no sentence sets it: it is already at that value when the Line Cap step starts, so it came from the Pen tool's stroke width in the toolbar, shown as "16,4 px" beside the Stroke swatch (inferred))
   - Opacity: 100 % (shown)
   - Miter Limit: 4.0 (shown, left at default)
   - Line Cap: Round Cap (shown)
5. On the shape layer use Add > Trim Paths (said). It appears as "Trim Paths 1" in Contents, below Shape 1, with Start, End, Offset, Trim Multiple Shapes = Simultaneously (shown).
6. At time 0 turn on keyframes for both Start and End (said "keyframe … start with zero zero"). Start = 0 %, End = 0 % (shown : both stopwatches on, both diamonds at 0 f, values 0,0 %). The line is invisible at this point (shown).
7. Move to a later time and set End to 100 % (said "somewhere forward … 100 % on the end"). Key at 1:08 (38 frames) (shown : time 0:00:01:08, End 100,0 %, new key under the playhead; the line is fully drawn). The author's first key time, 38 f, is later changed in step 10.
8. Add two more Start keys. First, at the End key's time (38 f) a Start key of 0 % (shown: Start shows diamonds at 0 f, 38 f and 59 f; the cue is "select another keyframe from the zero" (said); the 0 % value is inferred because Start must still be 0 % there for the line to be fully drawn). Then Add a Start key of 100 % a little after (said: later, at 100 %). The key lands at about 59 f (x≈1431 on a ruler where 30 f is x≈1190 and 0 f is x≈943: (1431−943)/8.23 ≈ 59 f) (inferred from the position of the diamond; value 100 % not directly visible in a kept frame at that key, but shown as Start 100,0 % at 1:29 = frame 59).
9. Make the two moves overlap: the tail must begin to leave while the head is still arriving (said, paraphrased). The author drags the Start 38 f key earlier and the End key earlier (shown : the Start key sits a little before the End key at about 35 f). Final end key times are set after the next steps. End key moved from 38 f to about 29 f (shown : End key diamond at x≈1182 on the same scale ≈ 29 f). During the move End read 97,4 %, then 92,1 %, 94,7 % while dragging (shown in the timeline text, values passed through, not keys).
10. Delete the Start key at 0 f (said: "we can delete this first keyframe"). What remains is the 0 % Start key that was made at 38 f in step 8 and dragged earlier (about 26 f, x≈1159 and in the viewer frames), so Start travels 0 → 100 % from about 26 f to about 48 f (the later key was dragged to x≈1340 ≈ 48 f) (inferred from key positions; values at the keys follow from the stated 0 → 100 %). The shown final key set is: End keys at 0 f and ≈29 f; Start keys at ≈26 f and ≈48 f.
11. Select all keys and apply Easy Ease from Animation > Keyframe Assistant (said; the menu is open showing "Easy Ease F9"); the F9 shortcut is also said. All key icons then show the hourglass (shown).
12. Open the Graph Editor with the keys selected and reshape the curves by dragging key handles (said, in general terms: open the editor and shape the curves by hand; the shape wanted is not described in words, so the target shape is only what plays, see layout). A handle tooltip reads Speed 0,00 %/sec, Influence 77,24 % (shown) on one handle while the keys were still at their earlier positions (Start's later key still at about 59 f); it is a value passed through on one handle, not a setting for all keys. The speed graph at that moment shows a tall peak per property; those peaks belong to that earlier state and are not the final speed. The author says the whole animation gets quicker (said: "will make the entire animation quicker", "a lot quicker"; the tail's rise is steeper than the head's, see layout). While dragging, End read 11,4 %, 5,5 %, 4,3 % at the playhead (values passed through, not keys).
13. Preview (said). The author says that if it is too slow the keys can be taken and placed earlier, including the last key (said). The finished timing and the preview window shows the keys at the earlier positions given in "timing and easing" (shown).

layout: (all measured, viewer at 50 %, picture 969 px wide in the frame; calibrate on the picture's own borders x 656–1625, y 137–683)
- Picture: 969 × 546 on screen = the full 1920 × 1080 comp (scale ≈ 0.505).
- Line (fully drawn, caps included): x 959–1333, so 374 px ≈ 38.6 % of the comp width ≈ 740 px of 1920, which is about 69 % of the comp's 1080 short side; path length between cap centres ≈ 725 px. (measured, and again 960–1333 in the preview frame)
- Stroke thickness: 16.4 px (shown) ≈ 1.5 % of the comp height (1080), 0.9 % of the width. The ends are fully round (radius = half the stroke width ≈ 8 px).
- Horizontal centre: line centre x≈1146 against picture centre 1140.5, i.e. +0.6 % of the width. Vertical: line centre y≈419 against picture centre 410, i.e. about 1.6 % of the height below centre. (measured). So centred to within 1–2 %.
- Colour of the rendered line: about RGB 123,110,52 and 119,111,59 (measured), a dark olive/mustard on black. It is a saturated mid-tone from a screen recording that may be on a wide-gamut display, so it can read more saturated than the render is: take it as a rough target only, and aim for a muted olive about 45 % as bright as white at its brightest channel. The value typed in the stroke colour dialog is not on screen; only a small swatch in the toolbar and the Stroke colour row.
- Background: plain black, no shading, no grain, no shadow, no glow. Only one object. (shown all frames)
- Single shape layer, single path, single Trim Paths; the line is not duplicated here (the cross made by copies belongs to recipe 02).
- Direction of the motion: the head (End) moves left → right and the tail (Start) follows left → right, so the line is first revealed from its left end and is last visible at its right end. Check: shows a short piece at the far left (x 959–987) while End = 5,5 %, and shows a left-anchored piece growing at 21,1 %. (shown)
- Capsule length when both are moving: at a moment with Start 0 % and End 92,1 % key values the visible piece is ≈ 92 % of the line; with Start moving the piece shortens to a capsule and then the tail catches the head at the right end. (inferred)
- Played motion of the finished keys (measured on the preview of, one video frame = one viewer redraw; the viewer's own time readout, a text box under the picture, reads 3, 10, 21, 27, 27, 33, 41, 47 at 157.0, 157.2, 157.5, 157.73, 157.77, 158.0, 158.2, so about 1.07 comp frames per redraw: take it as one comp frame per redraw; the timeline's own time display stays at 0:00:00:00 throughout). Line spans, as share of the full 739 px line, measured on the screen extents 960–1333 of the viewer:
  - Head (right end) at comp frame 3: about 6 %; 10 f: about 31 %; 21 f: about 94 %; 27 f: about 100 % (reached 1332 of 1333). Head moves only slowly in the first frames, is fastest around frames 8–14 (largest step 46 screen px = 91 comp px = 12 % of the line per frame), then eases out into the end.
  - Tail (left end) stays at the left end until about 26 f, then at 33 f: about 34 %; at about 34 f: about 73 %; 41 f: about 94 %; 47 f: about 98 % of the way, gone by about 48 f. The tail's fastest step is 146 screen px = about 290 comp px = 39 % of the line in one frame (around 34 f), about three times the head's fastest step.
  - So a capsule shows: it grows from the left end to full length by about 27 f, the tail leaves about 3 frames before the head arrives, the line is a shrinking piece moving right and ends as a dot at the right end at about 48 f. Nothing else moves; the picture is empty before about 1 f and after about 48 f.
- Pre-move take: the first preview (keys still at End 0 f / 38 f and Start 35 f / 59 f) has the same shape stretched: head full at about 38 f, tail starts at once and leaves by about 59 f. The final recording above is the one to match.

timing and easing: Comp 3 s at 30 fps. Final key set (read and the timeline in the viewer frame; ±1 f; Start keys at x≈1159 and 1340, End key at x≈1182 on the 8.23 px/f ruler): End 0 % at 0 f → 100 % at ≈ 29 f; Start 0 % at ≈ 26 f → 100 % at ≈ 48 f. Earlier in the recording the keys sat at End 38 f and Start 35 f / 59 f (shown) before being placed earlier. So the whole motion lasts ≈ 1.6 s and the tail starts ≈ 3 frames before the head arrives (inferred). All keys Easy Ease (shown, hourglass key icons); in the Graph Editor the author drags handles, and one tooltip read speed 0,00 %/sec, influence 77,24 % on one handle at an earlier key state (shown); the other handles are not given. Aim at the played points in layout, not at that one tooltip.
variations: Move the keys closer or earlier to make it faster (said). Move the Start key earlier or later to change how much of the line is visible at once (said; the author's words are that it "starts to go together").
pitfalls: none given. (The author notes only that the Start key should come before the End finishes, otherwise the line fully draws then fully clears.)
build notes: Create a 1920×1080, 30 fps, 3 s comp with black background. Add a shape layer; ADBE Vector Shape - Group path with vertices (-362,0) and (362,0) relative to the layer (path length ≈ 725 px; the layer's position at about comp centre, nudge ≈ 17 px below to match). Add a Stroke (ADBE Vector Graphic - Stroke): Color ≈ olive/mustard, Stroke Width 16.4, Line Cap = Round Cap (value 2), Line Join Miter, Miter Limit 4. Remove the Fill (or disable it). Add Trim Paths (ADBE Vector Filter - Trim): set Start and End keyframes as in timing above, then set all keys to Easy Ease via KeyframeEase (speed 0, influence 33.33 default for Easy Ease), then tune the influences with setTemporalEaseAtKey so the played points in layout are met (head about 31 % at 10 f and 94 % at 21 f; tail about 34 % at 33 f and 94 % at 41 f). The 77 % tooltip is one handle at an earlier state; do not apply it to every key. Each play-check is by hand: preview and compare.
unknowns: the exact stroke colour value typed in the dialog; the path's exact vertex coordinates; every ease handle's speed and influence (only the played positions above, and one tooltip at an earlier state); the Start 0 % key's value at 38 f (inferred); whether motion blur is on (no switch read, no smear measured); the viewer shows the picture only while the preview runs, the recording's preview speed is not real-time-proven (about 1 comp frame per redraw by the viewer's readout).

## Fade both ends of an open stroke with Taper
id: 03-tapered-stroke
revision: c61c2fb0
job: fill-the-backdrop; support: add-impact
status: proven (accepted 2026-11-14)
what it does for a beat: Makes an open stroke thin to nothing at both ends, so a light streak, horizon arc or swoosh fades out softly instead of stopping in a hard square end.
what it looks like: A glowing blue-white arc, like a planet's rim, curves over a centred multi-line headline on a dark navy background. It is brightest and thickest at the top and thins to nothing at both ends.
ingredients:
- Shape layer with an open stroked path (here a trimmed ellipse) — built-in
- Stroke > Taper — built-in; inside the stroke group
- Gaussian Blur, CC Radial Fast Blur and Glow on the same layer — stock; already applied with their settings, then switched on one at a time on screen
steps:
1. Start from a shape layer with an open stroke: here an ellipse shortened with Trim Paths to an arc, white, butt cap. (shown)
   - Stroke Width: 16.0 (shown)
   - Color: white (shown)
   - Line Cap: Butt Cap (shown)
   - Trim Paths 1: present inside the shape's contents (shown); its values are not shown
2. Build up the look by switching on the stroke layer's own effects in order. The effects are already applied with the settings below; on screen their eyes are turned on one at a time, and nothing is said about it. (shown)
   - Start: all three effects off and the headline not visible; the viewer shows a plain thin white arc on black (shown)
   - Then Gaussian Blur and CC Radial Fast Blur on: the arc becomes a soft, rayed streak (shown)
   - Then Glow on, with the headline visible again: the streak glows blue-white behind the headline (shown)
   - Gaussian Blur > Blurriness: 9.9; Repeat Edge Pixels: on (shown)
   - CC Radial Fast Blur > Center: 962.4, 692.4; Amount: 62.0; Zoom: Brightest (shown)
   - Glow > Glow Based On: Color Channels; Glow Threshold: 60.0%; Glow Radius: 90.0; Glow Intensity: 1.0; Composite Original: Behind; Glow Operation: Add; Glow Colors: Original Colors; Color Looping: Triangle A>B>A; Color Loops: 1.0; Color Phase: 0x+0.0° (shown)
3. Open Contents > Ellipse 1 > Stroke 1 > Taper. (said; shown)
   - Length Units: Percent (shown)
4. Raise Start Length and End Length so the stroke thins from its middle out to each end. (said; shown, being dragged; set)
   - Start Length: 100.0% (shown)
   - End Length: 100.0% (shown)
   - Start Width: 0.0% (shown; left at default)
   - End Width: 0.0% (shown; left at default)
   - Start Ease: 0.0% (shown; left at default)
layout: arc: a glowing arc across the top half, visible from about 0.18 to 0.84 of the comp's width (0.66 wide); its crest sits at 0.51 across, 0.19 down, and its two faded ends at about 0.46–0.49 down, level with the headline's second line; its core is thickest at the crest (about 0.03 of the height with glow) and narrows to a hairline and dim at both ends; it reads as part of a circle of radius roughly 0.37–0.45 of the width centred below the crest (rough fit); headline block: about 0.40 of the width wide, centred at 0.50, from 0.39 to 0.75 down (all measured on a still of the result, shares of the whole comp: the viewer shows the full 16:9 picture at 43.2%)
timing and easing: none given
variations: none given
pitfalls: The narrator ties it to open stroked lines (said). On a closed path there are no ends to taper, which is why the example's ellipse is trimmed open first (inferred).
build notes: By script: in the stroke ("ADBE Vector Graphic - Stroke"), the taper group is "ADBE Vector Stroke Taper". Set "ADBE Vector Taper Length Units" to Percent (value 1; 2 is Pixels, and with Pixels the percent lengths are hidden and cannot be set: inferred: found in a proof build, not said or shown), then "ADBE Vector Taper Start Length" and "ADBE Vector Taper End Length" to 100. Start Width and End Width stay at 0. Taper needs After Effects 2020 (17.0) or later. The arc comes from "ADBE Vector Filter - Trim" on an ellipse. The blue colour is not explained: the Glow uses Original Colors, so something else tints it, perhaps an effects layer higher in the stack. Check the match names on the build machine.
unknowns: The Trim Paths start and end, and the ellipse size, which set the arc's length. The End Ease value, which is off screen. Where the blue tint comes from. The Gaussian Blur's Blur Dimensions setting, cut off as "Horizontal and…", probably Horizontal and Vertical. Whether the arc animates later in the piece; it holds still in the result window.

## Slide a background endlessly with mirrored tiling
id: 09-endless-background-tile
revision: dff1920a
job: fill-the-backdrop; support: keep-it-alive, establish-place
status: proven (accepted 2026-11-14)
what it does for a beat: For a background that has to keep moving longer than the artwork is wide, such as the view out of a moving vehicle's window; the image is repeated and slid along without visible seams.
what it looks like: An illustrated landscape (hills, trees, sky) seen through a train window behind a seated character. With the effect animating, the landscape scrolls sideways past the window and keeps going, the repeated copies flipped at the joins so there is no hard edge.
ingredients:
- Motion Tile — stock; found by typing in the Effects & Presets search (shown)
steps:
1. Select the background artwork layer (here a vector landscape layer that already has a Curves effect) and apply Motion Tile (said; search shown, effect in Effect Controls)
   - Tile Center: 960.0, 540.0 (default, shown)
   - Tile Width: 100.0 (shown)
   - Tile Height: 100.0 (shown)
   - Output Width: 100.0 (shown)
   - Output Height: 100.0 (shown)
   - Phase: 0x +0.0° (shown)
   - Horizontal Phase Shift: off (shown)
2. Tick Mirror Edges (said; unticked, ticked)
   - Mirror Edges: on (said, shown)
3. Animate Tile Center (said), changing only X (shown). As demonstrated on screen: the stopwatch is switched on with 960.0, 540.0 at 0:00:03:20 (shown), then X is dragged at 0:00:03:21 (3720.0; 3920.0, cut from source). This keyframed version is never played back in the video.
4. The finished example that plays is set up differently: Tile Center has its stopwatch off (no keyframes) and its value shown in red, (shown, playhead reading 0:00:04:00); After Effects shows a value in red when an expression drives it, so the finished slide comes from an expression (inferred)
   - Tile Center: -6006.0, 540.0 as displayed (shown). The screen wins here over the timeline's "6006.0": the value is negative.
   - The expression itself is never shown (see unknowns)
5. Play back: the landscape slides sideways through the window continuously (shown against)
layout: main window opening the landscape slides through: about 4–90% across, top edge at about 15% down, bottom edge at about 90% down (the part left of the post behind her starts lower, at about 30% down) (measured, shares of the whole comp: viewer at 43.9%, picture edges inside the viewer and matching the crop to within a few pixels); character in front of it: about 15–52% across (measured, shares of the whole comp: viewer at 43.9%, picture edges inside the viewer and matching the crop to within a few pixels); second narrow window strip: about 97–100% across (measured, shares of the whole comp: viewer at 43.9%, picture edges inside the viewer and matching the crop to within a few pixels); landscape inside the window: mountain peaks about 25–30% down, tree line from about 35% down to the window's bottom; the mirrored joins do not show in this still (measured, shares of the whole comp: viewer at 43.9%, picture edges inside the viewer and matching the crop to within a few pixels)
timing and easing: Only X of Tile Center changes; Y stays 540 (shown). Keyframed demonstration: 960 at 3:20, X being dragged to about 3720–3920 at 3:21 (shown), never played. Final playback: expression-driven; the expression is not given, but in the result clip the landscape slides right to left by about 65 px of the result crop, about 80 comp px, per comp frame (measured on). That fits a steady slide from 960 at 0 s to the −6006 seen at 4 s, about 1740 px a second (inferred). Easing none given.
variations: none given
pitfalls: none given
build notes: Effect "Motion Tile" (match name ADBE Tile). Properties as shown: Tile Center, Tile Width, Tile Height, Output Width, Output Height, Mirror Edges, Phase, Horizontal Phase Shift. Script: add the effect and set Mirror Edges to 1. The result shown is driven by an expression on Tile Center whose text is not shown; a linear time-based X offset such as [960 - time*k, 540] is our guess (inferred). The keyframed route the author demonstrates (Tile Center X from 960 to a far value) should also work but is not seen playing (inferred). Default Tile Center 960, 540 implies a 1920x1080 comp (inferred). The comp has a camera (Active Camera shown) but the tile is a 2D effect.
unknowns: the Tile Center expression that drives the finished playback (only its red displayed value, -6006.0, 540.0, is seen); the second keyframe of the demonstration (its time and final X are not legible); the exact speed of the slide (direction and rough speed are measured, see timing); whether Output Width was raised (all sizes stay at 100 in the frames seen); a jump shows Mirror Edges unticked and Tile Center at 960, 540 at 0:00, so the edit order is unclear.

## Soft embossed finish for white shapes on a pale background
id: 11-white-on-light-finish
revision: 0f345098
job: add-depth; support: finish-the-look
status: proven (accepted 2026-11-14)
what it does for a beat: When a pure white shape or title vanishes into a light background, two layer styles give it a faint cool shading and a bright rim. On their own they only tint the shape; it reads as a raised, soft-plastic object once a long soft shadow lies under it and the shapes around it get the same treatment, so the pieces look stacked.
what it looks like: Five pale discs stacked on a near-white, faintly cyan page: a large one in the middle carrying a small dark two-line title, and four smaller ones tucked partly behind it, slightly out of focus. Every disc has the same gentle diagonal grey-blue shading (lightest lower left, darkest upper right) and throws a long, soft grey shadow to the left and downward, darkest right at its own edge, so the left half of the page is full of overlapping shadow and the right third is clean; the big disc's shadow lies across the discs behind it. The bright rim shows only where that dark shadow sits behind it. The full scene, seen before the demonstration, has five more small sharp discs in front of the big one, each shading its face.
ingredients:
- Gradient Overlay layer style — built-in; right-click the layer > Layer Styles > Gradient Overlay (shown; the same submenu also sits under the Layer menu, inferred)
- Bevel and Emboss layer style — built-in; right-click the layer > Layer Styles > Bevel and Emboss (shown)
- A long soft shadow layer under each disc — stock effects; the next tip's method, recipe 12 (layer shown; method inferred)
- An adjustment layer that softens the discs behind the main one — built-in layer, stock blur (layer shown; effect inferred)
- A page with a faint left-to-right gradient — stock (measured on the source; how it is made is not shown)
steps:
1. Select the white shape layer and add a Gradient Overlay layer style (said; menu shown, style in the timeline shown)
   - Blend Mode: Normal (shown)
   - Opacity: 100 % (shown)
   - Gradient Smoothness: 100.0 % (shown)
   - Angle: 0x +40.0° (shown; not said)
   - Style: Linear; Reverse: Off; Align with Layer: On; Scale: 100.0 %; Offset: 0.0, 0.0 (shown)
2. Click Edit Gradient and pick two light-to-mid grey-blue colours (said "light to medium grey bluish"; values shown in the Gradient Editor)
   - Stop at 0 %: #F1F5F7 (H 200°, S 2 %, B 97 %) (shown)
   - Stop at 99.8 %: #DAE1E7 (H 210°, S 5 %, B 91 %) after trying #E0E5E9 and #DDE3E9 (shown, earlier values)
3. Add a Bevel and Emboss layer style to the same layer (said; menu shown)
   - Style: Inner Bevel (shown)
   - Technique: Smooth (shown)
   - Depth: 100.0 % (shown)
   - Direction: Up (shown)
   - Size: 5.0 (shown)
   - Soften: 0.0 (shown)
   - Use Global Light: Off; Angle: 0x +120.0°; Altitude: 0x +30.0° (shown)
   - Highlight Mode: Screen; Highlight Color: white (shown)
   - Highlight Opacity: 100 % (said "both opacities to 100 %"; shown)
   - Shadow Mode: Screen (said; shown)
   - Shadow Color: white (said; shown)
   - Shadow Opacity: 100 % (said; shown — still 75 % before it was changed)
4. Give every other disc in the scene the same two styles; the finish is not on the main disc alone (inferred from the picture: the layers of the other discs are never opened, but each disc's face carries the same diagonal shading and a front disc shows the bright rim)
   - Shading on the other discs: about 231 at the upper right to about 238 at the lower left of each face, grey level, half way out from the centre; the main disc reads 224 to 240 edge to edge (shown, measured for the five front discs and for the top and lower-right back discs)
   - Rim on a front disc: about 242 against a face of 229 (shown, measured); on the four back discs the rim is smeared away by their blur (shown)
5. Put a shadow layer directly under every disc and parent it to that disc: in the layer stack each disc is followed by its own shadow layer, which carries effects and has the disc as its parent (shown, layer list with hidden layers revealed: seven disc-and-shadow pairs are in view, and the layer numbers of the rest, seen, leave one gap under each remaining disc; ten discs in all)
   - How the shadow layers are made is not opened in this scene. Their naming, position under the object and parenting are the same as in the next tip's finished example, which uses a black copy without layer styles, smeared with CC Radial Fast Blur at a high amount and softened with Gaussian Blur (inferred; see recipe 12 for that method)
   - Target for each shadow: no shadow at all on the disc's upper-right side; full strength right at the disc's edge on the left and lower side, about 55 to 65 grey levels below the clean page there (page about 238 to 243, shadow about 172 to 185, a neutral grey near #B0B7B8, as if black at roughly a quarter strength); no hard outer edge anywhere (shown, measured; per-disc figures in layout)
   - No separate tight contact shadow: just outside the main disc's edge the grey is flat (172 for at least 6 px at the left) and then lightens steadily; the long shadow itself is densest at the edge (shown, measured)
6. Stack the scene in this order, bottom to top: page; the four back discs, each above its own shadow; an adjustment layer that softens everything beneath it; the main disc's shadow; the main disc; five smaller front discs, each above its own shadow (switched off while the result plays); an adjustment layer carrying effects; the two title text layers; a nested comp with small credit lines (shown with hidden layers revealed; the picture shows the front discs switched on, with the hidden layers folded away in its list)
   - Because the main disc's shadow sits above the back discs and the softening layer, it falls across those discs and stays as sharp as it was made: the left back disc reads 222 to 226 on its far side and 174 to 183 beside the main disc (shown, measured)
   - Back discs slightly out of focus: their edges change over about 0.3 to 0.5% of the picture width (4 to 7 px in 1336), the main disc's over about 0.15 to 0.2% (2 to 2.5 px), so the back discs are two to three times as soft (shown, measured on the edges that face clean page; that the adjustment layer's effect is a blur is inferred from this and from its position, the effect is never opened)
7. Give the page a slow left-to-right gradient, not a flat colour (shown, measured on the source, where the comp is at its first frame and the page is almost empty)
   - Left edge about #E8EFF2 (238), centre about #EBF5F6 (243), right edge about #EFFAFB (247); the bottom about 2 to 4 levels darker than the top; no vignette at the corners, no grain (a flat patch of page has no pixel noise) (shown, measured on the source)
layout: all figures measured on the result picture (crop as in result; shares of the picture's width W and height H; grey levels are the mean of R, G, B; angles counted anticlockwise from the picture's right: 0° right, 90° up, 180° left, 270° down). Main disc: diameter 37.5% W (about 67% H), centre 50% across, 50.5% down (measured); shading along the 40° diagonal across the disc itself, about #ECF2F3 just inside the lower-left edge, #E3E9EC at the centre, #DAE1E6 just inside the upper-right edge, 15 to 16 levels end to end, so the dark end lands on the upper-right edge at the #DAE1E7 stop, while the light end stops 3 to 5 levels short of the #F1F5F7 stop (measured; why the light stop does not reach the edge is not shown); rim about 0.2% W wide (2 to 3 px in a picture 1336 px wide), 248 to 254 on the lower-left half against a face of 239 and a shadow of 172 behind it, and level with the page (245 against 243) on the upper right, where the face is 224 (measured). Main disc's shadow: covers the arc from about 80° round through the left to about 300°, nothing from 340° through 0° to 60°; long axis toward about 210° (left and about 30° down); at the edge 38 to 56 levels below the clean page on the upper left (100° to 160°) and 59 to 70 on the left and lower left (180° to 260°); on the short upper-left side it halves 12% of the disc's diameter out (about 5% W) and is gone half a diameter out (19% W); along the long axis it is still at full depth a quarter of a diameter out, halves about half a diameter out (19% W) and is about 14 levels at three quarters of a diameter (28% W); the left frame edge at the bottom corner is still about 8 levels down (measured; along the long axis the back discs' shadows add to it). Back discs, all partly under the main one (centres and diameters from circle fits to the visible edge, measured): top disc centre 57% across, 9% down, diameter about 10.5% W, shadow to the left, about 180°, about 40 levels at the edge, 31 to 36 half a radius out, about 20 at one and a half radii (a few of those levels are the main disc's upper-left shadow); left disc centre 25% across, 50% down, diameter about 16.5% W, shadow mostly downward, about 250°, 55 to 65 levels at the edge, about 45 half a radius out, about 30 one radius out; lower-left disc centre 36.5% across, 85% down, diameter about 21% W, shadow to the left, about 180° to 200°, 62 to 64 at the edge, 45 half a radius out, 30 one radius out (10.5% W), 19 at one and a half radii; lower-right disc centre 64.5% across, 81% down, diameter about 18% W, shadow down and left, about 240°, 45 to 50 at the edge from 240° to 260°, about 32 at 280°, 12 at 300°, 5 or 6 at 320° and 330°, clean from 340° through 0° to 60° (below 240° it merges with the main disc's shadow and the bottom line of text, so its direction is read from the 240° to 330° side only). The directions differ from disc to disc, as they do in the next tip's example; every one falls to the left or downward, none to the right or upward. Where two shadows overlap they add up, to about 85 levels below the page between the two lower discs (measured). Clean page: nothing darker than the page gradient right of about 75% across (measured). Title on the main disc: first line about 39–61% across, letters about 4% H tall, at about 47% down; second line about 42–58% across, about 2.5% H tall, at about 52% down (measured). Front discs of the full scene (comp at its first frame, discs still moving in, so positions are not final): five discs of about 16%, 9%, 9%, 5% and 5% W across, sharp-edged, sitting over the main disc's rim; each darkens the main disc's face to its left by about 20 to 50 levels (measured)
timing and easing: none given (static finish; the comp's own build-on animation plays at the end but is not part of the technique)
variations: none given beyond "any white graphic". The author's own scene exists in two states: the full one with ten discs and the one the result plays, with the five front discs switched off; either is a fair target (shown)
pitfalls: none given by the author. From a proof build (inferred: found in a proof build, not said or shown): the two styles alone on one disc, with plain white discs and no shadows around it, come out as a tinted disc with a thin rim among flat circles; the stacked, raised look needs steps 4 to 7. The rim cannot be seen against the page (245 against 243), only against a shadow, so a disc with no shadow behind its lower-left edge shows no rim however the bevel is set. A white disc with no styles on the pale page is lighter than the page; the reference discs are darker than the page at the upper right (224 against 243) and that edge is drawn by the face, not by the rim
build notes: Result window: the viewer is still zooming and moving within the crop, and the comp loops to an empty background (shown, source cuts). The mouse cursor sits over the picture throughout the window (no cursor-free frame exists); mask it when comparing. Do not mask the shadows or the other discs: they are most of the look, and a build is to be judged on the whole picture, shadows included. Layer styles cannot be added with addProperty; select the layer and run app.executeCommand(app.findMenuCommandId("Gradient Overlay")) and app.executeCommand(app.findMenuCommandId("Bevel and Emboss")). Properties then sit under "Layer Styles" > "Gradient Overlay" ("Blend Mode", "Opacity", "Colors", "Gradient Smoothness", "Angle", "Style", "Reverse", "Align with Layer", "Scale", "Offset") and "Layer Styles" > "Bevel and Emboss" ("Style", "Technique", "Depth", "Direction", "Size", "Soften", "Use Global Light", "Angle", "Altitude", "Highlight Mode", "Highlight Color", "Highlight Opacity", "Shadow Mode", "Shadow Color", "Shadow Opacity"). The gradient "Colors" value cannot be set by script; set the two stops by hand in the Gradient Editor, or apply a saved style/preset that already holds them. If a Gradient Ramp effect stands in for the overlay, run it across the disc's own diameter along 40° and give its two points as plain comp pixels on a shape layer; a ramp spanning the layer's bounding box, or points passed through fromComp(), gave shading only half as deep in a proof build (inferred: found in a proof build, not said or shown). In the example the layer is a shape layer (shown). Scene around the styles (inferred, not run): build the page as a solid with a Gradient Ramp from about #E8EFF2 at the left edge to about #EFFAFB at the right. Make every disc a white shape layer (Fill swatch white, no stroke, shown with the main disc selected; under a 100 % Normal Gradient Overlay the fill colour does not show) and give each the two styles. For each disc: layer.duplicate(), moveAfter the disc, set parent to the disc, remove the copy's layer styles, then "ADBE Fill" black, "CC Radial Fast Blur" (Amount about 95, Center placed on the side of the disc away from where the shadow should fall: up and to the right of the disc for a shadow down and to the left; a centre close to or inside the disc fans the shadow wide, as here, where it wraps more than half way round the disc), "ADBE Gaussian Blur 2" (about 25); none of these values is shown for this scene, they are the next tip's. Then set the shadow layer's opacity so that the page just outside the disc's lower-left edge reads 55 to 65 levels below the clean page (about a quarter black) and check the reach against the layout figures. Put an adjustment layer with a small Gaussian Blur above the back discs and their shadows and below the main disc's shadow; raise it until the back discs' edges are about two and a half times as wide as the main disc's. Check a render by sampling: just outside the main disc at 200° about 175, at 30° the clean page about 243. Proof build of the rescoped recipe (inferred: found in a proof build, built without the video and accepted on review; none of these values is said or shown for this scene). Values that reached the look in a 1920 x 1080 comp: on every shadow copy CC Radial Fast Blur Amount 95 to 97 with its Center about 2 disc radii from the disc's centre on the side away from the shadow (3 radii for the lower-right disc), then Gaussian Blur about 25 with Repeat Edge Pixels on, and the shadow layer's opacity 16 to 27 % (main 27, top 24, lower right 24, lower left 18, left 16); Gaussian Blur about 11 on the softening adjustment layer; Gradient Ramp in place of Gradient Overlay on every disc, run along 40° across each disc's own diameter. Amount is steep, not proportional: at 50 to 80 there is almost no streak, and from 93 to 97 to 99 the distance at which the shadow is at half strength goes from about 100 to 190 to past 300 px; 98 roughly doubles the length that 95 gives, and moving the Center farther away lengthens it too, so set the length with both and check it against the layout figures. A radial-blur shadow is a cone whose two sides are straight lines touching the disc; after the Gaussian Blur they can still show as a faint band edge (8 to 12 levels on the main disc's upper side in the proof build), while the tutorial's shadow has no hard outer edge anywhere (the page above the main shadow darkens smoothly, a level or two per 10 px, with no step); the build was accepted with it, but a wider Gaussian Blur or a second, softer copy is worth a try if the edge shows (untried). The cone also always darkens the edge well past 90° either side of its direction, so a shadow cannot stop sharply on the disc's edge: on the lower-right disc the reference fades over 280° to 320° rather than stopping, and the build reached it with the shadow aimed at 230° and the Center 3 radii out (11 levels at 320° against the reference's 5 or 6). The per-disc shadow figures in the layout are read on the finished picture, where shadows overlap, so they cannot all be met by tuning each shadow on its own. The disc's own shadow is what can be read where no other lies: the main disc's edge all round and its whole upper-left side (100° to 160°) out to where it fades; the top disc's edge and the first half radius to its left; the lower-right disc's edge from 240° to 330°. Elsewhere the main disc's shadow is part of the reading: it covers the whole left and lower-left back discs (their far sides read about 220 and 205 to 218 against a face of about 235), so those two discs' own shadows are lighter than the layout figures (the lower-left disc's own edge is nearer 45 to 50 than 65), and the left disc's one-radius figure lies on the main shadow's long axis. Set the main disc's shadow first, add the others, and judge the overlaps by the totals. Face colour to aim for at the lower-left edge: the measured #ECF2F3, not the #F1F5F7 stop; the picture's light end stops short of the stop (layout), and a ramp starting at #F1F5F7 came out 3 to 5 levels too light there in the proof build, which also left the rim only 2 to 4 levels above the face instead of 9 to 15. With Gradient Ramp standing in, start it at about #ECF2F3 and end it at #DAE1E7 (inferred from the measurement, not run). Back-disc softness: the back discs' edges are two to three times as wide as the main disc's (step 6); Blur 11 gave 3 to 4 times in the proof build, on the soft side, so somewhat less than 11 should be closer (untried).
unknowns: the settings of the shadow layers in this scene (effects, blur centres, opacity, blend mode: the layers are never opened; only their place under each disc, their parent and their effects switch are shown); which effects the other disc layers carry (they show an effects switch that the main disc lacks, and their layer styles are never twirled open, so that they hold the same two styles is read from the picture only); what is on the two adjustment layers (the lower one softens the back discs, amount not shown; the top one's effects are not shown and leave no visible grain or vignette); how the page gradient is made (the page layer has an effects switch, never opened); which named back layer is which disc, and the order of the four back discs among themselves (they do not overlap one another in the result); final resting positions of the five front discs (only seen moving in at the comp's first frame); the gradient angle reason (40° shown, not explained); the main disc's look with no styles (never shown)

## Stacked white discs that grow out of the centre with long soft shadows
id: 08-raised-white-shapes-with-long-shadows
revision: 2c7f4a98
job: fill-the-backdrop; support: add-depth, reveal-headline
status: proven (accepted 2026-11-16)
variant of: 11-white-on-light-finish
differs: the same finish as the parent (Gradient Overlay, Normal, Linear, 40 degrees, Align with Layer; Bevel and Emboss Size 5, angle 120, altitude 30, highlight and shadow both white in Screen at 100 %; a black, blurred copy under each white shape as its shadow, on a pale cyan left-to-right page), applied to a different scene and in motion. Scene: about eight concentric discs grow from nothing out of the centre, one pair (styled top, shadow copy below) after another, staggered in time, instead of the parent's still stack; each shadow copy is its own layer and grows with its disc. Shadow: here its settings are shown (CC Radial Fast Blur Amount 95, centre about 2.3 disc radii out to the left, Gaussian Blur 72.6, opacity about 21 %); the parent's video never opens its shadow layers, and its figures (Gaussian about 25, opacity 16 to 27 %, centre about 2 radii out) come from another recipe and its proof build. The shadows fall to the right of each disc and pile up so the right third of the frame goes grey, where the parent's fall left and down. Gradient stops: #F1F6F8 to #D7E0E4 here, #F1F5F7 to #DAE1E7 in the parent.
what it does for a beat: A title or opener background that makes a near-white frame look premium and tactile: white discs swell out from the centre one after another, each one raised off the one below with a pale rim and a long, soft shadow to one side. Reach for it when a clean white brand look needs depth and slow motion behind type.
what it looks like: A pale cool-white frame filled with concentric white discs, about eight, the smallest in the middle; on the right half each inner disc reads a little lighter than the one beneath, while on the left all faces are nearly the same white. Every disc has a thin bright rim and casts a soft grey shadow that streaks off its right-hand edge onto the disc below, so the right half of the picture reads darker than the left. In the finished example a black hand-lettered title sits over the centre (that title is a ready-made graphic, not part of the technique).
ingredients:
- Shape layer with an Ellipse — built-in; ellipse tool (shown : Ellipse 1 inside Shape Layer 1, ellipse tool active)
- Layer Styles > Gradient Overlay — built-in; right-click layer > Layer Styles > Gradient Overlay (said; context menu shown)
- Layer Styles > Bevel and Emboss — built-in; same menu (said; shown area)
- CC Radial Fast Blur — stock (ships with After Effects); found by typing its name into the Effects & Presets search box (search shown, effect shown applied)
- Gaussian Blur — built-in (said; shown)
- A solid background layer — built-in (shown, named generically here as "the background")

steps:
1. Work in a 1920 x 1080 comp at 23.976 fps, about 10 s long, over a pale cool-white background solid. (comp rate shown; 1920 x 1080 inferred from the default position 960,540 shown and the radial blur centre values; length inferred from the timeline ruler, shown)
   - Background: a horizontal ramp from about RGB 233,239,242 at the left to 240,251,252 at the right (measured). The solid carries an effect the video never opens (fx switch shown); a left-to-right gradient ramp such as Gradient Ramp or 4-Color Gradient gives this (inferred).
2. Draw a circle with the ellipse tool, centred in the comp. (said: "create any shape"; shown)
   - Position 960,540, Anchor Point 0,0 (inferred: the on-screen reader logged these values near, and the circle sits centred in the frame there)
   - Size: at 100 % scale its diameter is about 0.84 of the comp height (about 900 px). (measured on, : 384 of 834 viewer pixels wide at 97.9 %)
   - Fill white, no stroke (shown : toolbar Fill swatch white, Stroke swatch crossed out)
3. Animate Scale from 0 % at 0 s up past full frame, so the disc grows from a point until it covers the whole picture. (said; shown: Scale 0.0,0.0 % with a keyframe at 0 s)
   - Second keyframe: ends at about 5.0 s in the final layout (shown : keyframes at 0 s and about 5 s); it was first set near 3 s and dragged later (shown).
   - End value: not shown. The disc reads 97.9 % at 1:20 (1.83 s) with the end key at 5 s (shown), which with linear interpolation means about 265–270 %; 191.5 % at 2:23 with the key at about 4.1 s (shown) gives the same figure. So the end scale is about 265 %, a diameter about 2.2 times the frame height, past the frame corners. (inferred)
   - Interpolation: linear keyframe icons; the two readings above are consistent with a constant rate. (inferred)
4. Duplicate the shape layer. Call the upper copy "top" and the lower one "bottom". Both keep the same scale keyframes. (said "duplicate"; names shown; Ctrl+D shortcut inferred)
5. On top: Layer Styles > Gradient Overlay. (said; shown)
   - Colors > Edit Gradient: stop at 0 % #F1F6F8 (a very light grey-blue) (said as "very light grayish blue"; shown); stop at 100 % #D7E0E4 (a slightly darker blue-grey) (said; shown)
   - Angle: 40° (said "adjust the angle, not necessary"; value shown, tried 22° first)
   - Blend Mode Normal, Opacity 100 %, Gradient Smoothness 100 %, Style Linear, Reverse Off, Align with Layer On, Scale 100 %, Offset 0,0 (shown; left at defaults)
6. On top: Layer Styles > Bevel and Emboss, then turn both its light and its dark side white. (said; shown)
   - Style Inner Bevel, Technique Smooth, Depth 100 %, Direction Up, Size 5.0, Soften 0.0 (shown)
   - Use Global Light Off, Angle 120°, Altitude 30° (shown)
   - Highlight Mode Screen, Highlight Color white, Highlight Opacity 100 % (said "both opacities to 100 %"; shown)
   - Shadow Mode Screen (said), Shadow Color white (said), Shadow Opacity 100 % (said; shown)
   - Result: a thin bright rim all round the disc, no dark bevel edge. (inferred from the settings; visible on the result)
7. Hide top (eye off) while working on bottom. (not said; shown)
8. Make bottom black: with bottom selected, click the toolbar Fill swatch and set #000000. (said "make it black"; Shape Fill Color dialog at 000000 with bottom selected, shown)
9. On bottom: Effect > CC Radial Fast Blur. (said; shown)
   - Amount: 95.0 (said "like 95"; shown; it opened at 87 before being set)
   - Center: -13.6,569.2, entered as given in the layer's own unscaled space: about 974 units left of and 29 below the disc centre (default 960,540). It scales with the layer, so it sits near the comp's left edge only at about 98 % scale (inferred) and moves further left as the disc grows; the black disc streaks out to the right. (said: move the point to make a long drop shadow; shown, passed 17.8,569.2 on the way)
   - Zoom: Standard (shown)
10. On bottom: add Gaussian Blur after the radial blur and raise it. (said; shown)
    - Blurriness: 43.3 first (shown), then 72.6 (shown). Use 72.6.
    - Blur Dimensions Horizontal and Vertical; Repeat Edge Pixels on (shown)
11. Lower bottom's Opacity until the shadow sits softly on the background. (said; shown, : 21 %; the value was dragged through 46 % and the timeline also read 16 % and 20 % on the way)
    - Opacity: about 20 % (shown; final value between 20 and 21 %)
12. Turn top back on. Order: top directly above bottom. (top eye on shown, order shown)
13. Select the pair (top and bottom), duplicate it, and stack each new pair above the previous one. Repeat until there are eight pairs. (said "duplicate this circle a lot of times"; shown, : eight pairs, highest number on top)
14. Offset each new pair later in time than the one below it, like a staircase, so the newest (top) disc starts last and so is the smallest. (said; shown)
    - Offset: about 0.6 to 0.8 s per pair, dragged by hand and uneven; the eighth pair starts at about 4.8 s. Measured starts: about 0, 0.66, 1.37, 2.12–2.16, 2.86–2.93, 3.45–3.54, 4.04–4.15, 4.67–4.79 s (two readings of the same timeline; the last pair starts nearer 4.7 s). (shown / measured timeline)
15. (Finished example only) Turn on the title layer and move it to the top of the stack. (not said; shown : title layer 1, eye on; it sat hidden at the bottom during the build)

layout: Measured on the frame without the title (comp time 3:15, picture crop 661,243,1296,729) and on the result frame (comp time 4:07). Discs are concentric on the frame centre. At 3:15 the visible disc radii are about 0.04, 0.17, 0.34, 0.51, 0.67 and 0.82 of the picture height (measured), and the outer discs run past the frame; at 4:07 they are about 0.19, 0.32, 0.49, 0.66 and 0.82 H (measured). Neighbouring edges are about 0.15 to 0.17 H apart (measured), slightly closer towards the outside. Each newer disc lies on top of the older, larger one. The light: each disc has a thin bright white rim (the white bevel, step 6) and a face that is very slightly darker toward the upper right and lightest toward the lower left, about 229–231 grey at the top against 238–240 at the bottom-left away from shadows (measured; the 40° gradient overlay, step 5). Each upper disc's top and bottom edges also carry a short shadow, about 204–214 just outside against 229–238, fading within about 0.04 H (measured); it comes from the same radial-blurred black copy and needs no extra step. The shadows: each disc's own black, radial-blurred copy streaks outward to the right from the disc's right edge onto the disc below. On the horizontal centre line the surface just past a disc's right edge reads about 168–189 (0–255 grey), against 205–235 on the lit faces and about 238 on the open background (measured). So a shadow darkens what it falls on by roughly 20–28 % at its darkest, and it fades out over about one ring spacing (about 0.15 H) (measured). The left edges show no shadow. Because the shadows pile up, the right third of the frame is visibly greyer (about 190–215) than the left third (about 235–240) (measured). The background is not flat: it runs left to right from about RGB 233,239,242 to about 240,251,252, lighter and slightly more cyan on the right (measured), most likely a gradient effect on the solid (inferred; the effect is never opened). In the result it is almost all covered by discs, so it shows mainly in the first second. Motion: every disc grows from the centre at a constant rate, its radius increasing by about 0.22–0.23 H per second (0.42 H at 100 % times 265 % over 5 s gives 0.22; measured 0.23 H/s on one disc between), and a new one appears every 0.6–0.8 s; nothing else moves. The black hand-lettered title (about 0.27 H tall caps, centred) with a small grey subline and a row of badges is a ready-made graphic from the finished example, not made by any step here; in a later shot it carries an Invert and a soft Drop Shadow (see 09).
timing and easing: Scale 0 % at 0 s to about 265 % at about 5.0 s, linear (inferred from two readings). Pairs staggered about 0.6–0.8 s apart (measured). Comp at 23.976 fps. No eases shown.
variations: Any shape and any animation can be used (said). The gradient angle is optional (said).
pitfalls: none given
build notes: Layer styles cannot be added through scripting properties directly; apply them by menu command (Layer > Layer Styles > Gradient Overlay / Bevel and Emboss) through app.executeCommand on the selected layer, then set the values under the layer's "Layer Styles" group. The effect match names "CC Radial Fast Blur" and "ADBE Gaussian Blur 2" are the usual ones. CC Radial Fast Blur's Center: enter the value as given, -13.6,569.2. It is in the layer's own unscaled space (its default 960,540 is the disc centre), i.e. about 974 units left of and 29 below the disc centre, and it scales with the layer; it lands on comp x ≈ 17.8 only at about 98 % scale (shown). Do not solve for a layer value that hits a fixed comp point at another scale: that puts the centre too near the disc and shortens the streaks. An earlier rebuild of a similar look in this library found Amount steep: about 95 to 97 gives a long streak, 80 gives almost none. Duplicate the top/bottom pair with layer.duplicate() and offset startTime (or the keyframes) by about 16 frames per pair.
unknowns: The end value of the scale keyframe (about 265 % is inferred, not shown); whether either scale keyframe is eased; the background solid's effect and exact colour; the ellipse's exact pixel size (measured only); the final opacity of the bottom copies, between 20 and 21 %; whether every bottom copy carries Blurriness 72.6 (the original and the second copy do). The result window is only a moment long because the recording pans before; (crop 661,243,1296,729) shows the same discs without the title, but it is a passing zoom too.

## Long soft shadow from a radially blurred black copy
id: 12-long-soft-shadow
revision: 5b8fb6a4
job: add-depth; support: finish-the-look
status: proven (accepted 2026-11-14)
what it does for a beat: Gives flat shapes or letters a long, fading directional shadow, as if lit by a low sun, which reads especially well on bright, pale backgrounds.
what it looks like: Pale grey-blue bars and blocks around a large two-word title on a near-white dotted background each cast a long soft grey shadow streaking diagonally down and to the right, dense at the object and fading out; the title's letters lie flat and throw no shadow.
ingredients:
- Duplicate of the layer — built-in; duplicating is said, the menu path (Edit > Duplicate) is inferred
- Fill — stock; Effect > Generate > Fill (shown; menu path inferred)
- CC Radial Fast Blur — stock (Cycore); found by typing "cc ra" in Effects & Presets (shown)
- Gaussian Blur — stock (shown)
steps:
1. Duplicate the layer; the copy that sits underneath becomes the shadow (said). In the finished example each existing shadow layer sits below its object and is parented to it (shown, Parent column); the copy the author makes on screen keeps the original's parent, a null that drives the scene (shown), so parenting the shadow to its object is a reading of the finished example, not a step shown
2. Make sure the shadow copy has no layer styles (said)
3. Turn the copy solid black, either by colouring the layer black or with the Fill effect (said; Fill applied, shown)
   - Fill > Color: black (shown; "black" said)
   - Fill > Opacity: 100.0 %; Fill Mask: None; Invert: off; feathers 0.0 (shown)
4. Apply CC Radial Fast Blur to the copy (said; screen confirms the name, shown)
   - Amount: 95.0 (said "nearly 100"; shown)
   - Zoom: Standard (shown)
5. Move the blur's centre point to aim the shadow: the streak runs away from the centre, so a centre placed up and to the left throws the shadow down and to the right (narrator calls it the anchor point; the screen shows the effect's Center being dragged in the viewer — the screen wins; direction reading inferred)
   - Center: 224.7, 366.6 then 137.7, 375.0 (shown)
6. For extra blending, add Gaussian Blur to the copy (said "gauge and blur" — speech recognition; screen shows Gaussian Blur)
   - Blurriness: 25.6 (shown, cropped)
   - Blur Dimensions: Horizontal and Vertical (shown, label truncated)
   - Repeat Edge Pixels: on (shown)
layout: shadow direction differs from object to object, because each shadow comes from its own radial blur and points away from that object's blur centre: top-left block (about 12–17% across, 10–21% down) nearly level, about 7–12° below horizontal, reaching about 28% across at about 16–17% down; tall right bar (87–91% across, 21–42% down) about 36–40°, running off the right edge; small lower block (about 32–35% across, 78–83% down) about 40°; the title's letters throw no shadow (the page under the lower word's middle letters is not darkened; the streaks at about 55–65° under its first and last letters and beside it start at the pale bars standing at the word's two ends and at a third pale bar inside the word); left bar (4–18% across, 60–66% down) almost straight down, about 71°, fading out at about 88–92% down (measured, shares of the whole comp: viewer at 43.5%, picture edges inside the viewer and matching the crop; angles in picture pixels, from the centre line of each shadow's darkening); shadow length from the object's edge: down to half strength at about 6 to 9% of the width, about a tenth left at 17 to 20% (measured, shares of the whole comp: viewer at 43.5%, picture edges inside the viewer and matching the crop; angles in picture pixels, from the centre line of each shadow's darkening); shadow width: about the object's own width at the object, densest there (measured, shares of the whole comp: viewer at 43.5%, picture edges inside the viewer and matching the crop; angles in picture pixels, from the centre line of each shadow's darkening); title: lower word about 27–72% across, 37–66% down; upper word about 40–62% across, 20–40% down (measured, shares of the whole comp: viewer at 43.5%, picture edges inside the viewer and matching the crop; angles in picture pixels, from the centre line of each shadow's darkening)
timing and easing: none given (static shadow; because the shadow is parented to its object it follows it, inferred)
variations: colour the copy black either by the layer's own colour or by the Fill effect (said)
pitfalls: the shadow copy must not keep the original's layer styles (said)
build notes: Result window: the comp plays its build-on with a slow camera drift, and every object has its finished shadow from about 228.0; the author stops and solos one bar (shown, source cuts). Later frames such as show one bar mid-rebuild without a finished shadow, plus selection handles and the camera label. The cursor sits over the word; mask it when comparing. The author also solos the bar and deletes its old shadow before duplicating (shown, around), and switches the original off after duplicating (still on, off); that is housekeeping, not part of the technique. layer.duplicate(), then move the copy below the original (moveAfter). Leaving it with the original's parent (as on screen) or parenting it to the original (as in the finished example) both keep it in step (inferred). Remove layer styles from the copy (Layer > Layer Styles > Remove All, via app.executeCommand(app.findMenuCommandId("Remove All")) with the copy selected). Effects: "ADBE Fill" ("Color" black, "Opacity" 100 %), "CC Radial Fast Blur" ("Center" point, "Amount" 95, "Zoom" Standard), "ADBE Gaussian Blur 2" ("Blurriness" 25.6, "Repeat Edge Pixels" on). Center is in layer space, so pick it relative to the shape (on comp-sized, unscaled shape and text layers a proof build found Center read as comp pixels, and a fromComp() conversion put every centre near the comp's top-left corner; a centre several object-widths away kept each shadow a near-parallel band where a close one fanned it out; shadow layer opacity of about 70 % matched the tutorial's darkness at the object: inferred: found in a proof build, not said or shown); the shadow may run past the layer's edge — the copy in the example is a shape layer, which is not clipped, but other layer types may need room (inferred).
unknowns: the shadow layer's opacity or blend mode (not shown; shadows read as mid grey, so it may be lowered); the order of the layers when the original is switched off during editing (the original is hidden); exact Center values for the other objects in the scene; the background and object colours

## Long soft shadow from a blacked-out copy and a radial blur
id: 03-radial-blur-long-shadow
revision: 7b76003e
job: add-depth; support: finish-the-look
status: proven (accepted 2026-11-25)
variant of: 12-long-soft-shadow
differs: the same mechanism as the parent: a duplicate of the layer kept below the original, made solid black with Fill (parent step 3, Fill Color black, Opacity 100 %), then CC Radial Fast Blur with Zoom Standard (parent step 4), its Center dragged so the streaks run away from it (parent step 5, which gives the downward-right direction as inferred from the screen; here the same reading is inferred too). Differences: here the scene is one rounded 16:9 picture card on a near-white ground with a single shadow, where the parent has several pale bars and blocks around a title, each with its own shadow and its own Center (parent layout line); here Amount ends at 85 (shown), where the parent uses 95 (parent step 4); here Center is 438,159 (shown), where the parent shows 224.7,366.6 then 137.7,375.0 (parent step 5); here the layer Opacity is set to 35 % (said, T key, step 8), where the parent's section never shows the shadow layer's opacity or blend mode (parent unknowns line), and the roughly 70 % the parent mentions came from a proof build, not its video (parent build notes), so no difference is claimed against it; here there is no Gaussian Blur, where the parent adds Gaussian Blur 25.6 as a further step (parent step 6).
what it does for a beat: Reach for it when a card, thumbnail or panel on a plain light ground needs to lift off the page with a long, soft, directional shadow, as a stronger and softer alternative to the stock drop shadow.
what it looks like: A rounded 16:9 picture card on a near-white ground. A pale grey shadow streams from its lower and right edges, fading out with distance and aimed away from a point up and to the left of the card; the card's edges themselves stay sharp.
ingredients:
- Duplicate of the artwork layer, renamed "Shadow" and kept below the original — built-in (duplicate step inferred; the rename is said)
- Fill — stock; effect applied to the shadow layer (said; panel shown)
- CC Radial Fast Blur — stock; the effects search box shows it (shown)
- Layer Opacity — built-in (said, T key)
steps:
1. Duplicate the artwork layer so two copies stand one above the other over a white background layer (said; layer stack shown). Shortcut/menu inferred.
2. Rename the lower copy "Shadow" (said; shown).
3. Switch the top copy's eye off while working so only the shadow layer is visible (said; shown, top layer's eye off).
4. Apply Fill to the Shadow layer (said). It turns the card solid red at first (shown).
   - Color: black (said; shown, card solid black)
   - Opacity of Fill: 100% (shown)
5. Apply CC Radial Fast Blur to the Shadow layer, below Fill in the effect stack (said; shown with the stack Fill then CC Radial Fast Blur).
   - Amount: raised until the black card smears out into a large grey halo; 93.3 (shown), 91.3 when the centre is moved (shown)
6. Drag the blur's Center (Center 438,159 already settled) to choose which way the shadow falls (said). The shadow streams away from the Center point (inferred and the final frame).
   - Center: 865,540 mid-drag (shown, still being dragged, not final); 438,159 as settled (shown)
   - Zoom: Standard (shown)
7. Switch the top artwork copy back on so the card sits over the blur (said; shown).
8. Lower the Shadow layer's Opacity (said, T key).
   - Opacity: 35% (said; shown in the timeline)
9. Reduce the blur Amount a little for a shorter drop (said "85 should do").
   - Amount: 85 (said; shown, landed, panel reads 85.0 with Center 438.0,159.0 unchanged). Passed through while dragging: 89.1, 82.4 (not final).
layout: All measured cropped to the picture (comp 1920x1080; crop = viewer picture at 405,219 size 2976x1674 in the full frame, edges inexact by a few px).
- Card: about 32% of picture width and 32% of picture height (16:9 itself, ~415x230 on a 1280x720 view of the picture), centred (measured). Corners rounded, radius about 1–1.25% of picture width (measured: about 24 px at the top row, zero by about 30 px down, on the 2976-wide crop).
- Ground: near-white solid layer below everything, flat (measured).
- Shadow (reach figures are at the final Amount 85; at Amount 91.3, the reach is longer, about 21% right of picture width, approximate as the tail is faint, and about 28% down of picture height): only the one blacked-out copy casts it; the upper card sits unblurred at full size on top (shown). The copy is the same size and position as the card (shown). Shadow extends right of the card's right edge by about 7.5% of picture width to the 2% grey level (10.8% to near white) and below the card's bottom edge by about 16.5% of picture height, widest at the lower right and also lapping the lower left; hardly any shadow shows above the card (measured).
- Darkness: sampled (white = 0%): just under the card's bottom edge the grey is about 30% (pixel 179 at 16 px below, of 255), 24% (194) at 36 px, 15% (217) at 76 px, 5% (242) at 176 px, 2% (250) at 276 px; right of the card it is 187 at the edge, 217 about 70 px out, 252 about 320 px out (all on the 2976-wide crop; ground about 253). Nothing above or left of the card. 35% opacity of a black layer that has already been blurred fits this (inferred).
- Direction: the streaks run radially away from the blur Center, which at 438,159 lies up and left of the card, so the shadow falls down and to the right (shown; the same direction with Center at 865,540 is a looser halo around the card).
- The card has no drop shadow of its own and no other layer casts shadows; the artwork's own bevel and glow come from the artwork itself.
- This final card is the thumbnail artwork (letters, rounded blue card); the shadow is independent of what's on it, only the silhouette matters.
timing and easing: none given. All stills; no keyframes.
variations: Move the blur Center to choose the drop direction; change Amount for how far it falls; lower Opacity for subtlety (said). A paid plugin does the same with a gradient fill and light direction, applied in one step (said in passing; its settings are another technique).
pitfalls: none given. Seen on screen: with the top copy off, the bare blur looks like light rays (author remarks on this); the shadow reads right only with the card on top.
build notes: Duplicate layer, rename "Shadow", place under the original. Effects: Fill (Color black) then CC Radial Fast Blur (Center, Amount; Zoom Standard). Set the layer's Opacity to 35. Center is in comp pixels (1920x1080), about 438,159. Amount 85 (shown); Center stays 438,159 (shown, also). Effect order matters: Fill above blur so the blur acts on black. Everything is scriptable; the on-screen Center position is by hand only for taste.
unknowns: The Fill colour's typed value is black by eye (swatch), exact values not read. The duplicate's menu path/shortcut is unseen.

## Fine dot-grid background from a ball-grid effect
id: 13-dot-grid-texture
revision: 4222655e
job: fill-the-backdrop; support: finish-the-look
status: proven (accepted 2026-11-14)
what it does for a beat: A quick, quiet design texture for a plain or pale background, so an empty backdrop reads as designed rather than blank without pulling focus from the type or graphics in front.
what it looks like: A pale grey-blue background covered by an even grid of tiny grey dots, sitting behind 3D-looking letters and simple outline shapes; the dots are only noticeable when you look closely.
ingredients:
- CC Ball Action — stock (Cycore effects that ship with After Effects); effect name shown in the Effect Controls
- Solid layer, black — built-in (said "black solid layer"); menu path not said or shown, Layer > New > Solid (inferred); Solid Settings dialog shown
- Effect found by typing "CC" in the Effects & Presets search (shown)
steps:
1. Create a black solid (said) the size of the composition (shown) and place it directly above the background layer, below all the graphics (shown : solid is layer 30, background layer 31)
   - Width x Height: 1920 x 1080 px, 100.0 % of comp, so the comp is 1920 x 1080 (shown)
   - Color: black, R0 G0 B0 (shown)
2. Apply CC Ball Action to the black solid (said; shown)
   - Defaults seen before changing: Grid Spacing 5, Ball Size 100.0, Coloring Medium, Shading -75.0, Scatter 0.0, Displace 0.0, Twist Angle 0x+0.0°, Rotation 0x+0.0° (shown)
3. Set the grid spacing and ball size small (said)
   - Grid Spacing: 3 (said "three"; shown, cropped full-size frame read by eye)
   - Ball Size: 7.0 (said "seven"; shown typed, settled 7.0)
   - Coloring: Medium, Shading: -75.0 left at default (shown)
4. Leave the rest at default; the black areas between balls become empty, so only the dots sit over the pale background (inferred from viewer : the solid no longer hides the background)
layout: crop is a zoomed-in part of the comp: the viewer reads 180.2 % and no comp edge is inside it; scaled from a 1920-wide comp measuring 1506 px at 43.5 % and corrected for this frame's recording scale (menu bar Edit to Window 887 px here against 842 px, factor 1.053), the crop shows about 24 % of the comp's width and 25 % of its height (measured); dot grid: square, pitch 27.5 crop px across and down, about 58 columns by 33 rows across the crop, so 1.7 % of the crop's width, which is about 0.42 % of the comp's width or roughly 8 comp px (measured); dot core: about 4 crop px, 0.25 % of the crop's width, roughly 1 comp px across (measured); dots cover the whole picture evenly, behind the shapes as well as in the open areas (measured, shares of the result crop, which shows about 24 % of the comp's width)
timing and easing: none given (static texture)
variations: the author says "somewhere around those values" — spacing near 3 and ball size near 7 are a starting point, not exact (said)
pitfalls: none given
build notes: Script: comp.layers.addSolid([0,0,0], "dots", comp.width, comp.height, 1); layer.property("ADBE Effect Parade").addProperty("CC Ball Action"); set effect("CC Ball Action")("Grid Spacing")=3 and ("Ball Size")=7; move the layer to just above the background. Check the dots' tone against the background after a render; the tutorial's dots render mid grey, not black, on a pale background; a proof build got the same mid grey from the effect's own default shading (Coloring Medium, Shading -75) with the layer at 100 % opacity and Normal mode, so nothing else is needed (inferred: found in a proof build, not said or shown). The author zooms the viewer to 180.2 % (magnification menu, value) to show the dots; at 100 % they are barely visible, so compare a build at similar zoom or on a crop (inferred). Nothing here needs the interface.
unknowns: Why the dots read mid grey rather than black (layer opacity and blend mode are not shown; no Opacity or mode change is seen); whether the solid is 3D (no 3D switch is visible on it).

## Real cast shadows on an invisible 3D floor
id: 14-3d-floor-shadows
revision: b210d945
job: add-depth; support: light-the-hero
status: proven (accepted 2026-11-14)
what it does for a beat: Grounds flat 3D layers in a scene by giving them soft, believable shadows on the ground, without letting the light change the colour of the graphics themselves.
what it looks like: A pale UI-style scene (a rounded panel of icon buttons, a weather card, small stock tickers, a big bold title) gains a soft grey shadow that spreads across the floor beneath the objects, darkest just under them (about 78 to 88 % down) and lightening toward the bottom edge; the graphics keep their original flat colours.
ingredients:
- Solid layer as the floor — built-in (said "create a solid layer"); menu path Layer > New > Solid (inferred, not shown)
- 3D layer switch — built-in (said)
- Point Light — built-in (said "create a point light"); menu path Layer > New > Light (inferred, not shown); Light Options type "Point" shown
- Material Options (Casts Shadows, Accepts Shadows, Accepts Lights) — built-in (said; shown)
steps:
1. Make a solid layer, turn on its 3D switch (said)
   - Width x Height: 1920 x 1080 px, 100.0 % of comp (shown)
   - Color: white, FFFFFF (shown)
2. Lay the solid flat as a floor (said)
   - X Rotation: 0x+90.0° (said "90 degrees"; shown)
3. Move the floor under the 3D graphics and scale it up a lot (said)
   - Position: 960.0,840.0,0.0 (shown; earlier step value 960.0,968.0,0.0 seen at 4:36)
   - Scale: 233.0,233.0,233.0% (shown)
   - Anchor Point: 960.0,540.0,0.0 left at default (shown)
4. Move the floor down the layer stack so it sits directly below the 3D graphic layers (shown: layer 1, layer 14 just under the 3D precomps 10-13). In this comp only those layers and the floor have the 3D switch on; the title, noise and other layers above are 2D (shown). With the Classic 3D renderer a 2D layer between 3D layers splits them into separate groups that cannot shadow each other, so the floor must sit next to the 3D graphics in the stack (inferred; not said)
5. Add a point light and place it so shadows fall where wanted; here it sits up, to the left and behind the graphics: positive Z points away from the default camera, so Z 2483.3 puts it behind them, and the shadows fall forward and down toward the camera (said "anywhere ... like behind your graphics"; position shown; shadow direction shown)
   - Position: -440.0,460.0,2483.3 (shown crop; the on-screen reader dropped the minus once)
6. Set the floor's Material Options so it shows only the shadows falling on it (said)
   - Accepts Shadows: Only (said; shown)
   - Casts Shadows: Off (shown)
7. In the light's options, soften and lighten the shadow and use a smooth falloff (said)
   - Casts Shadows: On (shown)
   - Shadow Darkness: 45% (said "decrease"; shown)
   - Proof-build note: on a white floor that takes only shadows, 45% gave a shadow core at 0.55 of the open-floor level, where the tutorial's picture shows about 0.22 (47 against 215, see layout); about 78% matched it. Something not on screen adds to the darkness in the example (inferred: found in a proof build, not said or shown; 45% stays the value on screen)
   - Shadow Diffusion: 205.0 pixels (said "decrease ... diffusion"; shown — the screen shows it scrubbed up from about 100 to 205, so the narrator's word "decrease" fits darkness, not diffusion)
   - Falloff: Smooth (said; shown)
   - Radius: 3530.0 (said "mess with the falloff settings"; shown)
   - Falloff Distance: 500.0 left at default (shown)
   - Intensity: 100%, Color: white (shown)
8. Set each 3D graphic layer to ignore the light so its colours stay as designed, while still casting shadows (said)
   - Accepts Lights: Off (said; shown)
   - Casts Shadows: On, Accepts Shadows: On (shown); shown switched on two of the 3D precomps
layout: crop is the whole comp at 43.5 % (a 1920-wide comp at 43.5 % measures 1506 px; corrected for this frame's recording scale, menu bar Edit to Window 795 px here against 842 px there, it is about 1422 px, and the crop is 1420 x 796; measured); button panel: 17-51 % across, 12-78 % down; weather card: 53-85 % across, 51-76 % down; bold title word: 54-86 % across, 24-45 % down, with the script word above it reaching about 11 % down and 57-90 % across (measured); shadow on the floor: starts at the objects' bottom edge at about 78 % down, darkest from 78 % to about 88 % down (grey level about 47 against about 215 for open floor), lightening to about 180-190 at the bottom edge, and spans from about 20 % across to the right edge, with nothing at the far left (measured, compared where the same area is an even pale grey) (all shares of the whole comp)
timing and easing: none given (static set-up; the graphics have their own animations)
variations: the light can be placed anywhere; behind the graphics is suggested (said). Shadow and falloff values are to taste ("you might want", "mess with") (said).
pitfalls: Without turning off Accepts Lights on the graphics, the point light will shade and tint them (said, as the reason for the last step).
build notes: Script: floor = comp.layers.addSolid([1,1,1],"floor",1920,1080,1); floor.threeDLayer=true; transform X Rotation 90, Position [960,840,0], Scale [233,233,233]; floor.moveAfter(<lowest 3D graphic layer>) so no 2D layer sits between it and the 3D graphics; floor.property("ADBE Material Options Group")("ADBE Accepts Shadows").setValue(2) (2 = Only), ("ADBE Casts Shadows").setValue(0). light = comp.layers.addLight("Point Light 1",[960,540]); light.lightType=LightType.POINT; Position [-440,460,2483.3]; Light Options: "Casts Shadows" 1, "Shadow Darkness" 45, "Shadow Diffusion" 205, "Falloff" 2 (Smooth), "Radius" 3530, "Falloff Distance" 500. For each 3D graphic: Material Options "Accepts Lights" 0, "Casts Shadows" 1. The scene uses the Classic 3D renderer (Geometry Options greyed, "Change Renderer..." shown); shadows need the graphics to be 3D layers or collapsed 3D precomps. Dropdown index values should be checked in the target After Effects version.
unknowns: The comp's camera (default active camera shown, no custom camera given); how the graphics were made 3D (they are already 3D before the tip); the exact Classic 3D grouping reason for the stack move is not said.

## Backlit environment light over a shadow-only floor
id: 02-backlit-environment-light-with-shadow-floor
revision: 813da270
job: add-depth; support: light-the-hero
status: unproven
variant of: 14-3d-floor-shadows
differs: the same mechanism as the parent: a comp-size solid made 3D, laid flat with X Rotation 90°, moved under the subject and scaled up, its Material Options > Accepts Shadows set to Only so only the shadows that fall on it show, with a shadow-casting light behind the subject so the shadows fall towards the camera (parent steps 1–3, 5, 6, the source video.md L544–L558; the light behind, L554). Light: here an Environment light (Source Default) turned into a backlight, X Rotation −25° and Y Rotation 223°, Intensity raised from 100 to 187 %, Casts Shadows On, Shadow Darkness 100 % (steps 1, 6–7); in the parent a Point light at Position −440,460,2483.3 with Shadow Darkness 45 %, Shadow Diffusion 205 px, Falloff Smooth, Radius 3530 and Intensity 100 % (L554–L567). Floor: here a duplicate of the pale sky-blue backdrop solid (#B5E7FC), so the floor and the 2D backdrop kept at the bottom match (steps 2–3); in the parent a separate white solid, FFFFFF (L546). Floor placing: here Position 960,721,0 and Scale 627 % (step 4); in the parent 960,840,0 and 233 % (L550–L551). Floor's Casts Shadows: here left On (step 5); Off in the parent (L558). The subject: here the extruded text takes the light, so its backlit front faces go dark and the intensity is raised for it (step 7); in the parent each graphic's Accepts Lights is turned Off so its colours stay flat (L568–L569). Motion: here the light's Y Rotation is keyed 235° at 0:00:00:00 to 195° at 0:00:04:23, linear, so the shadow fan swings (step 8); the parent's set-up is static (L572). Renderer: here the Advanced 3D renderer, which the extruded text of 01 needs; the parent's scene uses the Classic 3D renderer (build notes, L576).
what it does for a beat: The quick way to make a textured 3D title look photographed rather than flat: one environment light turned round behind the text so long soft shadows fall toward the viewer onto an invisible floor, with a slow light swing for movement.
what it looks like: The rusty pale-blue bevelled word stands on a seamless pale sky-blue background; dark, soft-edged shadows stretch from the base of each letter toward the camera and to one side, the front faces are a darker blue-grey (lit from behind), and as the light turns the shadow fan swings from leaning left to leaning right.
ingredients:
- Environment light — built-in; new light layer, Light Type: Environment (shown). Menu path Layer > New > Light... is inferred.
- Solid layer, comp size, pale sky blue — built-in (shown). Menu path Layer > New > Solid... is inferred.
- Duplicate of that solid made 3D as a floor, with Material Options > Accepts Shadows: Only — built-in (shown)
- Builds on 01 (Advanced 3D renderer, extruded textured text). The word ends up at about 74% of the comp's width, up from 01's size of about 52–55%. It keeps 01's size inside this technique and grows across an edit, after the backdrop is made and before the floor. At the cut the viewer zoom changes from 63.3% to 44.7% while the word stays the same size on screen (measured; how the change was made is not shown)
steps:
1. Add a light and in Light Settings set Light Type to Environment (said; shown menu open on Environment, the layer "Environment Light 1" in the timeline)
   - Source: Default (no image) (shown)
   - Starting values: X Rotation 0x+0.0°, Y Rotation 0x+0.0°, Intensity 100%, Casts Shadows On, Shadow Darkness 100% (shown)
2. Add a comp-size solid behind the text in a colour that suits the texture, and keep it 2D as the backdrop (said; shown)
   - Size: 1920 x 1080 px (shown)
   - Colour: pale sky blue, about RGB 181,231,252 (#B5E7FC) sampled from the swatch (shown; value read by pixel sample)
   - Stack: bottom of the layer stack, 3D switch off (shown)
3. Duplicate the solid, switch the copy to 3D (said; shown — copy sits above the backdrop with its cube switch on)
4. Lay the copy flat and drop it under the letters, then scale it up (said; values shown)
   - X Rotation: 0x+90.0° (shown)
   - Position: 960.0, 721.0, 0.0 (shown)
   - Scale: 627.0, 627.0, 627.0% (shown)
5. On the floor copy open Material Options and set Accepts Shadows to Only, so the floor stays the backdrop colour and only the shadows show (said; shown)
   - Casts Shadows: On, Accepts Lights: On (shown, left unchanged)
   - Floor material defaults seen: Ambient 100%, Diffuse 50%, Specular Intensity 50%, Specular Shininess 5%, Metal 100% (shown); Shadow Color black (shown)
   - The floor's eye is switched off and back on around (shown eye off, eye on) — a before/after check, not needed for the result (inferred)
6. Rotate the environment light so the shadows come toward the camera, making it a backlight (said; values shown)
   - X Rotation: scrubbed from 0x+0.0° to 0x-25.0° (shown at 0°, pointer scrubbing the value, at -25°)
   - Y Rotation: 0x+223.0° (shown)
7. Raise the light's intensity because the backlit front is dark (said; value shown)
   - Intensity: 100% → 187% (shown at 100%, at 187%)
   - Casts Shadows: On; Shadow Darkness: 100% (shown)
8. Animate the light's Y Rotation slowly for movement (said; keyframes shown)
   - Keyframe at 0:00:00:00: Y Rotation 0x+235.0° (shown — the first key now reads 235°, changed after step 6)
   - Keyframe at 0:00:04:23: Y Rotation 0x+195.0° (shown — key selected at 0:00:04:23)
timing and easing: Two Y Rotation keys, 235° at 0 s to 195° at 0:00:04:23 (119 frames, about 5 s at 23.976 fps), about 8° per second. About linear: the keys are plain diamonds (shown); the value 219.5° at 0:00:01:21 (shown) is within half a degree of the 219.9° a straight line gives, so at most a very slight ease (measured). The preview in the recording plays unevenly and the viewer lags its timecode (0:00:00:06, 0:00:03:04, past the end), so judge the motion in comp time, not recording time.
variations: Backdrop colour chosen to match the texture or anything else (said). The floor's size and height are set by eye (inferred).
pitfalls: Leaving Accepts Shadows On instead of Only lets the floor take light and shade and no longer match the flat backdrop (said in substance).
layout: picture = the comp viewer, whole 16:9 comp visible (picture box x 690–2160, y 330–1156 in the full frame). The word spans about 13% to 87% of the picture width (centred) and about 33% to 66% of the picture height; its base sits at about 66%, which is also where the floor meets the backdrop (measured).
Backdrop: flat (181,231,252) everywhere above the floor; the 2D solid is untouched by the light (measured). Front faces: darker blue-grey, about (80,108,122), against 01's pale blue under default light (measured). The inner side faces show (the S's right side, the E's left side) under the default perspective camera with 01's extrusion. One shadow per letter, cast by the letters onto the floor; the shadows meet the letter bases.
Shadow darkness and fall-off, at comp time 0:00:00:00 (Y 235°), as a share of the backdrop's level: 0.12 to 0.16 just under the bases (68 % of the picture height), about 0.4 at 72 %, about 0.5 at 76 %, about 0.6 at 80 %, about 0.72 at 84 %, about 0.8 at 90 % and about 0.87 at the bottom edge: soft, darkest at the letters and fading steadily toward the viewer. This fits Shadow Darkness 100 % (measured).
Shadow direction and sweep (measured on frames where the viewer had settled; cut at 164.0): at 0:00:00:00 (Y 235°, picture held) the shadows fall toward the camera and to the LEFT: just under the bases (68 % of the picture height) the floor is dark from the picture's left edge to about 85 % of its width, and the floor under and right of the E stays at the backdrop level (0.99). At 0:00:02:21 (Y about 212°, held) they fall almost straight toward the camera, dark from about 6 % to 95 % of the width, both outer corners part-shaded (0.85 left, 0.78 right). At the last key, 0:00:04:23 (Y 195°, picture held and while the key was set) they fall toward the camera and to the RIGHT: dark from about 13 % of the width to the right edge, the floor left of the S lit (0.97), the right corner at 0.31. So as Y Rotation falls from 235° to 195°, the shadow fan swings from lower left to lower right, crossing straight-on at about 212°, over the whole 5 s (measured)
build notes: comp.layers.addSolid([0.71,0.906,0.988], name, 1920, 1080, 1) for the backdrop; duplicate(), threeDLayer = true, Transform > X Rotation 90, Position [960,721,0], Scale [627,627,627]. Material Options > Accepts Shadows takes Off/On/Only (Only is the third state, value 2 — inferred). Light: comp.layers.addLight(name, [960,540]) then lightType = LightType.ENVIRONMENT (needs a recent After Effects; inferred); Transform > X Rotation -25, Y Rotation keyed 235 → 195 over 0–4.96 s with linear keys; Light Options > Intensity 187. Requires the comp renderer to be Advanced 3D (from 01).
unknowns: Light Settings dialog values other than type (hidden behind the open menu); floor Y position was dragged by eye (721 is where it landed); whether the floor Position's 721 vs 719 seen mid-drag matters.

## Tie a 3D scene together with depth fog over the precomp
id: 17-depth-fog
revision: 443696ce
job: add-depth; support: finish-the-look
status: proven (accepted 2026-11-14)
what it does for a beat: Use when separately made 3D layers look pasted together; a coloured depth fog over the finished scene lifts the darks and sinks the distance into one atmosphere.
what it looks like: A dark blue-teal night forest with tree trunks receding behind a small character in an orange cloak holding a flame; with the fog on, the background trunks and blacks lift into a soft teal haze and the scene reads as one space (compare off on).
ingredients:
- Fog 3D — stock (3D Channel category); Effects & Presets search "Fog", listed under 3D Channel (shown)
- precomp of the 3D scene — built-in; Layer > Pre-compose (said)
steps:
1. Precompose the 3D scene so it becomes one layer in an outer comp (said; shown, the scene is one precomp layer)
2. Apply Fog 3D to that precomp layer (to show the defaults the author deletes it and applies it fresh,: has no effect on the layer, shows the defaults), found by typing "Fog" in Effects & Presets (said; shown; the narrator's "on top of the composition" is shown as the effect sitting on the precomp layer itself)
3. Set the fog colour to a dark blue-teal matched to the scene (shown; value inferred from the swatch, sampled between about RGB 9,37,55 and 15,39,55 in different frames, so treat it as approximate)
4. Adjust the depth range and density by eye until it looks right (said: "mess with the settings"); the values used:
   - Fog Start Depth: 51.00 (shown; default 0.00 shown)
   - Fog End Depth: -23.00 (shown; default 0.00 shown)
   - Fog Opacity: 100.00 (shown)
   - Scattering Density: 24.00 (shown; default 50.00 shown)
   - Foggy Background: on (shown)
   - Gradient Layer: None, Source (inferred from truncated menu text "N..." and "So...")
   - Layer Contribution: 100.00 (shown; default 0.00 shown)
   - Proof-build note: the two depth values do not carry to another scene. There Fog 3D read depth as the distance from the precomp's camera in that scene's own units (pixels), and with 51 and -23 none of the 3D layers was fogged; a start just behind the hero (2700 with the figure 2667 from the camera) and an end far enough back that the last trunks are still only veiled is what the tutorial's picture asks for. Read your own scene's distances and tune from them (inferred: found in a proof build, not said or shown; 51.00 and -23.00 stay the values on screen)
5. Toggle the effect off and on to judge it (shown off, on; the author flicks the fx switch repeatedly from about 353)
layout: crop is the whole comp at 43.5 % (the selected precomp's corner and edge handles sit on the crop edges, measured on a still of the result); character: 39-57 % across, 34-83 % down, centred near 49 % across; tree trunks fill the upper 60 % of the picture, foliage the bottom 40 %; fog effect: the upper 60 % gets about a tenth brighter (mean level about 24 to 26.5 on 0-255); across a row at 15 % down the darkest trunks lift and the lightest gaps dim (5th to 95th percentile 5-41 becomes 13-35), and every trunk, near or far, keeps about 0.42 to 0.56 of its depth below the gap beside it, so none disappears; the bottom 20 % changes little (measured on a still of the result against fog off, and trunk by trunk on the aligned pair, shares of the whole comp)
timing and easing: none given (static settings)
variations: none given beyond tuning the settings to taste (said)
pitfalls: none given
build notes: Effect display name "Fog 3D" (match name ADBE FOG_3D, properties ADBE FOG_3D-0001 to -0008; the earlier guess ADBE FOG3D does not exist: inferred: found in a proof build, not said or shown), properties "Fog Color", "Fog Start Depth", "Fog End Depth", "Fog Opacity", "Scattering Density", "Foggy Background", "Gradient Layer", "Layer Contribution". Apply to the precomp layer (layer.property("ADBE Effect Parade").addProperty("ADBE FOG_3D")). The comp in the example runs at 23.976 fps with Quarter resolution in the viewer. Fog 3D is a 3D Channel effect that reads depth from the layer; whether it gets real depth from a precomp of After Effects 3D layers depends on the version and renderer, so check that the fog actually varies with depth before relying on it (inferred, not covered by the video). In a proof build with a precomp of 3D layers and its own camera it did read real depth, and 2D layers inside the precomp read as depth 0 (inferred: found in a proof build, not said or shown).
unknowns: exact Fog Color value (only sampled from the video); how the precomp's depth reaches the effect; the units of Start/End depth relative to the scene; the effects on a separate adjustment-style layer above the scene are not part of this tip.
