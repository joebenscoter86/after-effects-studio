# Arsenal recipes: Line jobs: what the viewer must get from this line (part 3)

Generated from the recipe drafts; do not edit by hand. Recipes whose primary job is in this group. Find candidates for a beat with ae_arsenal find; read one with ae_arsenal get, or a section here by its heading.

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

## Duplicate, mirror and stagger a button-and-line layout
id: 05-duplicate-and-stagger-layout
revision: 95d4ae6c
job: one-to-many; support: relate-things
status: proven (accepted 2026-11-26)
what it does for a beat: Turn one glowing button with a curved line into a branching diagram (two columns, two rows) and then retime it so each piece starts before the previous one has finished, all riding on one parent null that scrolls the view.
what it looks like: On a black ground, two glowing blue curved lines cross near the top edge and drop into two dark rounded buttons with white words; a short glowing line links each upper button to a lower one. Pieces pop in one after another (scale-in, with motion blur) while the view scrolls upward; the chosen result window is a still of the finished layout, the draw-in is not played cleanly anywhere.
ingredients:
- Shape layers (rounded-rectangle button with gradient fill, curved line drawn with the pen) — built-in
- CC Light Sweep (edge-only light on the button rim) — stock; found by searching the Effects & Presets panel (shown)
- Glow (three stacked copies on each line layer) — stock (shown)
- Null object as parent of every shape/text layer — built-in
- Trim Paths End keyframes on the line layers — built-in (inferred from the "End" row shown)
- Graph editor, easy ease (F9) — built-in
steps:
1. Duplicate the finished button (its shape layer, text and line layers) and move the copy sideways while holding Shift, so it stays level. (said; the Duplicate shortcut is said at 19:57 as Cmd/Ctrl+D)
   - After duplicating, retype the copies' words so each button reads differently (said, 19:52)
   - Result on screen: the copy has lost its glow-like rim (said; the shown cause is CC Light Sweep being tied to a fixed comp position, not to the layer)
2. Fix the rim light on the copy by moving each CC Light Sweep's Center so it sits on the copy's own button (said: the narrator drags the centres of the sweeps over to the copy, then does the same for the bottom ones, 19:33–19:48; the numbers are shown). A Center is a fixed point, so it must be re-placed on every copy; alternatives the narrator names but does not do: link the Center by expression, or precompose and use a duplicator tool (said).
   - Where each Center goes. On the left button is selected and mid-pop at Scale 72.2 %, so it is drawn about 875 px wide (1206 x 0.722) and its handles give top about 738 and bottom about 1103 in the 3840 comp (read on the 3840-wide frame : left button's handles at x 1342/1778, y 710/894; the picture there spans x 920-2838, i.e. 1918 px for the 3840 px comp, so 0.5 frame px per comp px; (1778-1342)/0.5 = 872 comp px wide). The right button is drawn the same size as the left on this frame (same size as the left button's handles on the 3840 frame, about 436 x 184 frame px; about 870 x 365 comp px, scale about 72 %, not its 1206 x 506 layer size; its scale is not shown separately), so its edges are about 738 (top) and 1103 (bottom), like the left one's. Button centres: left about (1281, 920) (null at 1920,-1567 plus layer Position -638.9, 2486.8; handle centres give 1283, 919), right about (2567, 921; frame reading about 2561). Sweep 1 reads Center 1299, 663: 18 px right of the left button's centre column; about 75 px above the top edge (738). Sweeps 2 and 4 read 2564, 612: 3 px from the right button's centre column and about 126 px above its top edge (738). Sweep 3 reads 2573.6, 1215.2: 7 px from that column and about 112 px below its bottom edge (1103). Only the X finding is supported: X = the button's own centre column (within about 1.5 % of the 1206 px width, 18 px at most). The Y values are mid-drag readings that sit 75-126 px (roughly 20-35 % of the drawn button height) outside the edge they light, and no rule for Y is shown; keep each Center near the edge it should light. The mapping of Center values (comp pixels) onto the layer's own space is inferred from the X agreement on three Centers (1299, 2564 and 2573.6) against two buttons, not shown. Width 140 is 11.6 % of the 1206 px button at rest (16 % of the 875 px drawn at 72.2 %). Final numbers are not given. (shown; mapping inferred)
   - Sweep 1: Direction 0; Shape Smooth; Width 140; Sweep Intensity 0; Edge Intensity 25; Edge Thickness 4; Light Reception Add (shown)
   - Sweep 2: Direction 0; Width 140; Sweep Intensity 0; Edge Intensity 7; Edge Thickness 20 (shown)
   - Sweep 4: Direction 180; Edge Intensity 25; Edge Thickness 4 (shown)
   - Sweep 3: Direction 180; Edge Intensity 7; Edge Thickness 20 (shown)
   - Light colour: pale violet on all four (shown).
   - What the sweeps add (render minus effects off), measured on the finished-layout cut, crop 906,302,2014,1132 (button 196 px high, fill 15-18): at columns well away from the link line's foot, the rim peaks at 97 in red (about 80 above the fill) 47 px (10 % of button width) left of the button's centre, and its centre column could not be read because the arc/link line starts there; the top-left button's column 75 px left of centre reads 76, so a builder can check 60-95 levels above the fill near the middle. Toward the ends it is about 37-45 (15-25 above the fill, a quarter to a third of the middle). Vertical fade: the rim is 3 px thick, then falls to within a few levels of the fill about 20-25 px (10-12 % of button height) inside the edge. The same on the bottom edge. The button's own 2 px outline is not this rim.
3. Select the two upper buttons with their words and duplicate again, then drag the copies straight down with Shift to make the lower row. (said) Adjust the copied line shapes with the pen tool so each lower link joins an upper and a lower button; the narrator says to drag the line up to about the right spot holding Shift (said), and that it is a short straight vertical segment is inferred from the result picture.
4. Mirror one of the two curved lines by flipping horizontally (said, 18:53, just before this span): the flipped line's layer carries Scale -100% with Anchor Point 10, 1000 (shown). So the second curve is a flipped copy of the first. (shown). Which of the two curve layers sits on the left or right is not shown.
5. Line up the left and right buttons and lines by eye or against the window top, then check in the viewer that both rows are level. (said)
6. Retime. Select the null's two position keyframes, press F9 for easy ease, then open the graph editor and drag the handles for a bit more ease (said, 21:08). The recipe previously read this as "softer"; the frames show the opposite: the default F9 curve is a hump peaking about 3350 px/s, and after dragging it is a tall narrow spike peaking near the 10000 px/s axis label, i.e. a hard ease: nearly still at both keys, very fast between. (shown; the direction of the change is shown, the "more ease" wording is said)
   - Null Position: starts 1920, 1080 and ends 1920, -1567 (shown readouts) — the null parents the whole diagram, so the picture scrolls upward
   - Key times: about 0.8 s and 1.9 s on the comp ruler, spacing ≈1.1 s (inferred from the key diamonds at x≈578 and 651 against a ruler of 63 px per second)
   - Final graph: spike peaking about 10000 px/s (axis label) over the ≈1.1 s key spacing; average speed ≈3200 px/s (3487 px ÷ 1.1 s, inferred); influence values not readable, inferred high on both keys (shown; the earlier reading is mid-drag and not used)
7. Stagger the pieces by dragging layer bars in the timeline: first the left line and its button, then the right, then the lower pair; the narrator says each needs only a few frames' offset and the narrator says the lower pair of buttons (their words are placeholders) should begin around 3 s (said), which matches the lower-row buttons below (2.8 s and 3.3 s), not the first piece. Bar starts (comp ruler): upper-left button ≈1.0 s, upper-right ≈2.0 s, lower-left ≈2.8 s, lower-right ≈3.3 s (inferred from bar left edges). Words start later than their buttons: ≈2.1, 3.1, 3.9, 4.4 s (inferred, same frame; the narrator then nudges all word layers later again, final offset not given).
8. Fix line timing with Trim Paths. Select each line layer, press U to show keyframes, and place End keyframes so the line finishes just as its button pops (said). Pattern: End key at the start, a first key where the line has partly drawn, a hold, then a later key to 100% (said: "set that to 100 percent"). Ease each in the graph editor. (said)
   - Readings: End 41.3 % on one curve-line layer and 11.4 % on another at comp 2:01 (shown); which is left/right is not shown; End 86.3 % at comp 4:10 (shown). Final key list not given.
9. Each button layer has its own pop-in: a Scale keyframe pair (stopwatch lit; Scale 72.2 % read mid-pop, so it scales up from smaller; start value, end value and key times not given); the line End keys are timed to it. Slow the first button's own pop-in a little and move its end keyframe later; the line's first key is dragged out so it arrives with the word. (said)
layout: (all measured on the finished-layout frame cut from the source video, crop 906,302,2014,1132 of the 3840-wide frame, nothing selected; picture spans x 453–1460, y 151–717 in the 1920 frame)
- Upper buttons ≈ 22.8 % of picture width by 16.7 % of height (measured). Lower buttons ≈ 21.4 % wide by 16.7 % high there, i.e. a little narrower, still settling from the scale pop-in; the earlier cut read lower-left equal to upper-left (≈ 22.6 %) and the selected lower-right ≈ 3 % larger; treat all four as ≈ 22 % × 16.7 % at rest (measured).
- Corner radius: the shape panel shows Size 1206.2 × 506.2 with Roundness 147 (shown), about 0.29 of the layer's height; on the picture the corners look rounder than a fifth of the button height, so aim for a radius ≈ 25–29 % of button height (the two figures agree with the panel; my earlier "a fifth" was a by-eye read).
- Columns centred ≈ 16.4 % of width left of centre and 16.9 % right of centre (measured). Row centres at ≈ 42.5 % (upper) and ≈ 68.5 % (lower) of picture height from the top; row pitch ≈ 26 % (measured, earlier 35 %/61 % figures were wrong).
- Links: one bright blue vertical line between each upper and lower button, ≈ 9 % of height long (gap between an upper button's bottom edge and the lower button's top edge, measured 8.7–9.3 %), ≈ 8 px wide in the 2014-px crop (≈ 0.4 % of width) (measured); the curve-line layer is stroked at 10 px in its panel (shown), the others 4 px, links' panel width not shown.
- Upper lines: two arcs that start at the upper buttons' top edges at their column centres, leave vertically and bow inward as one smooth curve (see Arc bow) and cross near the top edge, at picture centre (measured). Their shared glow lies across the crossing.
- Look: lines a mid navy-blue, not a bright or cyan blue: core measured RGB ≈ 74,96,178 on the link lines (rows 620 and 640 of the result crop, 2014-px crop) and ≈ 62,80,160 on the arcs, with a halo that stays blue (measured; a recording on a wide-gamut screen can overstate saturation, so aim by lightness: core about 0.35 of white's level in red/green, 0.7 in blue); the halo across a link reaches ≈ 6–8 % of a button's width each side (re-measured, see Link halo); buttons near-black translucent navy with thin lighter rim and a soft pale light fading inward from both the top and the bottom edge, the bottom one a little stronger (CC Light Sweep edge light from the 0° and 180° sweep pairs); white sans-serif words ≈ 4.2 % of height; ground pure black, no gradient or grain. All four buttons carry the same styling. Lines carry Glow x3 with every setting read: Glow Based On Color Channels, Threshold 60 %, Radius 50 / 100 / 150, Intensity 0.2 / 1.0 / 0.2, Composite Original Behind, Glow Operation Add, Glow Colors Original Colors, Color Looping Triangle A>B>A, Color Loops 1, Color Phase 0 (all shown). The line itself is a Gradient Stroke (Stroke Width 10, Opacity 100 %, Composite Below Previous in Same Group, Linear, shown) whose five stops are muted slate blues, not a saturated blue: one stop reads hex 607398 (H 220, S 37 %, B 60 %, shown mid-edit); an earlier, brighter stop 326CDF (shown) was made lighter and 'less harsh' afterwards, so final stop values are not shown (inferred from the measured core below). WHAT KEEPS THE HALO LOW (inferred): Glow Based On Color Channels with Threshold 60 % passes only a channel above 153/255. The line's rendered core is R 72, G 94, B 175, so only blue clears the threshold, and by just 22 levels; red and green get no glow at all, which is why the halo is pure blue. Building the line brighter or more saturated (the failed build's core was B 198, R 38) lifts blue far over the threshold and the halo triples. Aim the stroke so the rendered core is about 72,94,175 (a muted blue, blue about 0.69 of full), keep Threshold at 60 %, and do not lower it. Those radii are in the tutorial comp's pixels, where the button layer is 1206 px wide (shown): as shares of the button's width they are ≈ 4.1 % / 8.3 % / 12.4 % (inferred arithmetic); scale them with the button in any other size (a 400 px-wide button gets about 16 / 33 / 50). Their reach is lower than the radius suggests, since the result's visible halo is ≈ 6–8 % of button width.
- Arc height and run-off: each upper line starts at its button's top edge and rises to the crossing ≈ 340 px in the 1132-px-high crop, about 1.7 button heights (button height ≈ 192 px; measured) or ≈ 30 % of picture height. The crossing sits at the horizontal centre and ≈ 4 % of picture height below the top edge (crossing near y 45 of 1132). The lines do not stop there: they carry on past the crossing, diverging, and leave through the top of the frame (measured, same frame). The arcs' stroke looks about as thick as the links (≈ 7 px core in the 2014-px crop, ≈ 1.6 % of button width, measured on the proof review's reading); the 10 px panel value on the curve layer is the layer's own stroke width (shown).
- Arc bow (measured on the cut, crop 2014x1132, button top edge at y 385, button width ≈ 456 px, button height ≈ 192 px, left arc leaves its button at x≈675, crossing at x≈1013, y≈45, so the rise is ≈ 340 px): each arc is ONE smooth curve, leaving the button exactly vertical and bending more and more all the way up, with no knee and no straight stretch. Inward run (toward the centre line) as a share of the total run to the crossing (≈ 338 px, about 0.74 of a button width), against the share of the rise climbed: 10 % up → 0.02, 25 % → 0.06, 40 % → 0.12, 54 % → 0.23, 69 % → 0.40, 84 % → 0.65, 91 % → 0.83, 100 % → 1.0 (measured). Check against the earlier reading 12, 28, 53, 92 px at 55, 102, 149, 196 px up: the figures agree. It crosses its mirror copy at about 68° from vertical (about 22° above horizontal; measured over the last 25 px below the crossing), and carries on past the crossing at about that angle and leaves the top of the frame. A build that rises, kinks and runs straight at ~47° gives a big X and is wrong: use a curve whose handle at the button end points straight up and is long (about a third of the rise), and whose handle at the far end points up-and-inward at about 22° above horizontal; handles inferred from the measured points, the screen shows no handle read at rest.
- Framing against the button grid (measured): the crossing sits ≈ 1.77 button heights (≈ 340 px of a 192 px button) above the upper buttons' top edge, and the frame's top edge sits just above it, ≈ 0.23 button height (≈ 4 % of the 16:9 picture height) above the crossing. In a frame of another shape keep this: place the top edge at that height so only a short glowing stub of the crossed lines shows above the crossing, never a long run of crossed lines. Button grid: column centres ≈ ±0.74 button width from the frame centre line (±337 px of 456 px), so the two columns are ≈ 1.48 button widths apart centre to centre.
- Link line re-measured on the tutorial's finished-layout cut (upper-left link, row 630 of the crop, button width 458 px): core RGB 74,96,178 at the centre (72,89,169 / 77,95,175 on either side), half-max width about 7 px = 1.5 % of button width; blue-channel halo (red, green 0) 32-41 at 2.2 %, 20 at 3.9 %, 13 at 5.7 %, 6 at 7.5 % and 1-2 at 10 % of button width out (measured; agrees with the proof reference's 72,94,175 / 1.8 % / 31, 25, 12, 8, 1). These are the targets for the line colour plus the three Glows above; the Glow radii were set for the 1206 px button, so scale them by button width / 1206.
- Buttons' edge light (measured on the tutorial's own cut, crop 906,302,2014,1132, upper-left button, height ≈ 196 px, top edge y≈384, bottom edge y≈580; re-read and confirmed in this round): a thin pale grey-violet rim about 3 px thick (≈ 1.5 % of button height) with an 8-11 px fade-in beyond it, not a wide wash. The rim is NOT one brightness along the edge: it is brightest near x≈640 and fades both ways, where the sweeps' centres sit. Top edge peak by crop column: x480 32 (32,32,35), x520 42, x560 46, x600 76 (76,75,93), x640 107 (107,104,133), x800 47 (47,46,63): a range of about 32-107, roughly 3x. Column x600 in detail, top: 10,9,20 at y384, 28,27,39 at 385, 67,66,83 at 386, 76,75,93 at 387 (peak), 47,46,63 at 388; bottom: 51,48,69 at 576, 76,74,95 at 577 (peak), 63,62,76 at 578, 11,11,15 at 580; the bottom edge follows the top by column (33, 37, 45, 76, 103, 47). Aim for a peak of about 76 at the button's own centre-left column, rising to ≈ 105 a little right of it and falling to ≈ 35-45 toward the far ends. Inside, the fill is 16,16,22 (15-18 / 15-22 across sampled columns; 18,17,28 on the right-hand button) and lifts about +6 levels toward each edge (y560 reads 17-20), slightly more at the bottom. The earlier figures of 55-58 peak and the idea of a recompressed copy were wrong: 76 is what the tutorial itself shows. The rim is the edge light of the 0/180 degree CC Light Sweep pairs in step 2 (thin Edge Thickness 4 / Intensity 25 for the rim, wide thickness 20 / intensity 7 for the faint fade; inferred mapping); the buttons are the same buttons technique 04 styles, so copy its light settings; those sweeps must be re-centred on every copy (step 2, with each Center against its own button) or the copy shows only its 2 px outline. See the rim measures in step 2: rim peaks about 80-95 above the fill near the button's middle and about a quarter to a third of that toward the ends, fading in 10-12 % of the button's height. Rim colour is pale violet-grey, so use a pale light colour, not white.
- Link halo against the button (measured on the link at row y 630, button width ≈ 456 px): core ≈ 8 px wide = 1.7 % of button width, core colour ≈ 72,89,169; blue channel of the halo (red and green stay 0) ≈ 32, 20, 8 and 2 (of 255) at 2.2 %, 3.9 %, 5.7 % and 7.5 % of the button width out from the line's centre; i.e. the visible halo is ≈ 6–8 % of button width each side, the check value for a builder's own glow.
- In the timeline the lower-right button is, onwards, shrunk to a tiny object (before the author rebuilds it); the full four-button picture is therefore only seen for a short window around.
timing and easing: null position two keys ≈0.8 s and 1.9 s, easy-ease then handles dragged to a narrow spike (≈10000 px/s peak, average ≈3200 px/s, a harder ease); pieces start staggered 0.3–1.0 s apart; line End keys eased; speeds beyond that not given.
variations: the narrator says the light sweep can be linked by expression or the layers precomposed with a duplicator; alignment can be done with a ruler/guide or by eye or against the window top (said).
pitfalls: duplicated layers lose the rim light because CC Light Sweep Center is a fixed position (said); timing looks bad until eased (said); lines must finish in step with the button animation (said).
build notes: Duplicate layers, set Parent to the null (null position animated with a 2-key Position). On line layers add Trim Paths > End keyframes and Glow x3 (Glow Radius 50/100/150). On the button layers add CC Light Sweep x4 (match names not certain). Flipping by Scale -100 % with anchor at the line's base. Easing and graph-editor curves are manual. 
unknowns: Final trim-path key values and times; scale pop-in start/end values and key times; final per-copy CC Light Sweep centres; which curve layer is left or right; final layer start times after the text nudge; influence values of the null ease; the draw-in is never played cleanly on screen, so the result line is a still of the finished layout, not of the animation.

## Typed-on note text that deletes and retypes, with word-by-word fade and a hold-key camera push
id: 09-typewriter-rewrite-text-effect
revision: 10edb078
job: make-concrete; support: reveal-headline, keep-it-alive
status: proven (accepted 2026-11-26)
what it does for a beat: Reach for it when a fake notes or chat window needs its text to appear as if someone is writing it, changing their mind and retyping, and then the shot needs a little extra life so the held text is not static.
what it looks like: Inside a pale rounded card with a heading, two short lines of dark sans-serif regular-weight text (a title line and one short sentence) are typed out letter by letter with a thin vertical bar cursor at the end. The typing runs forward, backs up almost to nothing, then runs forward again. The words also fade up one at a time on top of this; later the view pushes in and drifts using the card's parent null.

ingredients:
- Animation preset "Blinking Cursor Typewriter Console" — stock (ships in Effects & Presets, folder Text > Animate In; the search box reads "type") (shown)
- Text layer converted to paragraph text — built-in (said; menu path inferred)
- Text animator Opacity with a Range Selector (Advanced > Based On: Words) — built-in (shown)
- Hold keyframes (right-click > Toggle Hold Keyframe) — built-in (said; menu inferred)
- Easy Ease (F9) and Graph Editor — built-in (said)
- Null layer driving Position and Scale (the card's parent chain ends at a null) — built-in (said, shown)

steps:
1. Make the dummy copy: a title line, on the next line, a short sentence. The narrator generated filler text. The narrator first says to make the video-script title bold (about 35:56), and later says the bottom text needs to be regular (about 37:29). Both lines end up regular weight (shown, character panel on Regular, both lines regular). Both lines look bold in the early preview, which is only the building state. (said / shown)
   - The text must be a paragraph (box) text, left aligned, not a point-text layer (said)
   - Font: SF Pro; weight Bold while building, Regular in the finished picture (shown)
   - Size: 77.5 px at layer scale 46.3 % is a layer value (shown); the text sits under a parent chain (a shape layer at 72 %, and nulls above), so it is not an on-screen size. Aim for capitals about 1.9 % and ascenders (b, l) about 2.2 % of the picture height (measured at full size, picture 1080 px high: capitals about 20 px, ascenders about 24 px).
2. Cut the sentence short: the author selects the tail "how important hooks are" and removes it, so the line reads "This video will be about" and the layer's name shortens the same way (and every later frame). The typed result has that short sentence only. (shown)
3. Apply the preset to the text layer with the layer selected. (shown : effect stack on the layer holds Animation, Cursor On/Off, Cursor Shape, Cursor Blink Speed)
   - Animation (slider): drives how much text is typed, 0 to 100 (shown)
   - Cursor On/Off: checked (shown)
   - Cursor Shape: Vertical Bar (shown)
   - Cursor Blink Speed: 4.00 (shown)
4. Open the layer's keyframes (U) and parent the layer to the card's shape layer (the layer the other card elements follow). (said)
5. Retime the slider keys so typing starts after the card has appeared; the narrator only says to move the end of the typing to "around here" on the timeline and gives no duration. (said, no numbers)
   - The preset's own slider keys sit at about 7.2 s and 8.4 s on the 25 fps timeline at first (shown, keys at 1436 and 1598 px; 128 px per second, 07s tick at 1414); first key value not read, last key 100; the author moves them (said)
6. Make the typing go back and forth: add more slider keys so the value runs up to 100, falls back to a low value, then climbs to 100 again. (said "go back and forth a few times"; key values inferred from the preview)
   - In the slider reads 64.00 with a key selected and the playhead past the last slider key: a held value in the middle of an edit, not a value on a run up. Typed text reads "This video will be about|" and "This video|" in alternating preview frames (shown). Backing up reaches an empty line in one preview frame (crop, where the heading is gone too, so the typewriter covers both lines) — inferred it goes back almost to zero. Values of the middle keys are not given.
7. With the text layer selected: Animate > Opacity (Add Animator). (said)
   - Opacity of that animator: 50 % (said). Not read on screen, so left under unknowns.
   - Range Selector 1 > Advanced > Based On: Words (said; shown, dropdown open, then Words)
   - Range Selector Mode Add, Amount 100 %, Shape Square, Smoothness 100 %, Ease High 0 %, Ease Low 0 % (shown — defaults)
8. Animate Range Selector Start: key at 0 % early on the layer (said "set a keyframe for start"), then a later key a bit further on so the words fade in one by one (said "go a bit further and then fade it in"). The later value is not said or shown. Start shown as 0 % at about 7:05 with a second key about 0.64 s later (shown, keys at 980 and 1021 px, 64 px per second).
   - Only this animator is shown. A slider reading 53.12 shows briefly while dragging, a pass-through value (timeline note)
9. Tidy and ease the keys: select them, press F9, open the Graph Editor and pull the handles for a stronger ease. (said)
10. Trim the layer so the blinking cursor is not visible before the typing starts: put the playhead where typing begins and press Alt+[ (said "alt left bracket"). (said; layer's start moved to about 7:05, shown where its bar starts at about x 980)
11. Move the text block a bit better into place (the narrator aligns it and moves it a bit further down, about 37:41–37:48) before keying the push; amounts not given. (said) Then give the held scene movement. Select the top-level null and key Position and Scale on it. The stack is: the card's shape layers parent to "Null 1" (layer 23); Null 1 is itself parented to "Null 2" (layer 22, Parent: None, shown). Null 2 is the root and the keyed one; Null 1 is its child and carries no keys. (said; shown)
   - First key, at the playhead's time of about 10:05 comp time: Scale 300 %, Position 1920, 770 (shown; layer Opacity 0 % on this null)
   - One frame later: Scale 472 %, Position 2487.6, 1195.2 (shown at 10:06)
   - A later key a little further on: Position 2379.6, 1195.2 – a small drift of about 108 px left (shown at 11:04; only Position is keyed there, Scale 472 % is a held value); "not too much" (said)
   - The author deletes and redoes the push keys at about 38:36–38:44; the recipe shows the redone state and the source range ends.
   - Make the first keys hold keys (said); the move is a cut to the close framing, then the drift
12. Drag the keys left, so the push starts where the text movement ends (said). The keys' final times are not given. (shows the first key dragged to ~9.5 s while time display reads 11:04.)

layout: All measured on small frames where the picture is 960 x 540 (picture x 301–1261, y 141–681).
- Card : 65 % of picture width, 81 % of its height, left edge 17 % in from left, top 9 % down; large corner radius (about 5 % of width) measured.
- Heading "Notes": left edge 21.9 % across, baseline at about 24 % down (22 % is its centre); cap height about 4.5 % of picture height. Measured.
- Typed block: left edge 21.9 % (same as heading), first line centre 31 % down, second line centre 35.5 % down, line spacing 4.4 % of picture height; capitals about 1.9 % and ascenders about 2.2 % of height. The finished regular-weight sentence "This video will be about" runs small-frame x 510–698 of the picture's 301–1261, about 19.5 % of picture width (measured); the bold building state is wider, x 510–718, about 21.7 %. Box wide enough not to wrap. Measured.
- Title text in dark near-black, body in dark grey (regular); cursor: thin vertical bar, dark core 2 px wide on the 3840 frame (about 4 px at half darkness once blurred by the recording) of the same colour directly after the last letter (shown crop/ crop). Cursor extent (measured on full-size, picture 1080 px high, cursor in its on phase): about 34 px tall = 3.1 % of picture height, from about 2 px above the ascender top (y 653) to about 8 px below the baseline (y 677), so it is about 1.4 x the ascender height (24 px) and about 1.7 x the capital height (20 px); overhang under the baseline about 8 px (0.4 of capital height). Taller than the letters, set directly against the last letter. It is Cursor Shape Vertical Bar, shown; the preset sets the height, no size control appears in the effect stack. In the cursor is in its off phase, so that frame shows none.
- Colours: card white on a light grey ground, three traffic-light dots top left (red, yellow, green), 1.5 % of picture width each. Result of the card is not produced by this tip; it is the card from earlier tips (the neighbouring recipes in this video).
- Word fade: during the preview, individual letters/words render lighter grey and fade up (crops show half-faded "Scr" next to solid "Video"). The heading "Notes" also looks half-faded in those crops; its animator is not shown, so how it fades is unknown.
- Final push : comp view is 472 % null scale, the card fills about 1.3 x the picture width; text sentence width 30.7 % of picture width in that framing. At 300 % scale the card is 65 % wide, similar to the first framing.
- Motion: typing speed is not measurable from the recording (preview speed varies). The drift is 108 px left (comp units) over the keys' span.

timing and easing: Typing: slider keys retimed by hand; Easy Ease (F9) then more easing in the Graph Editor on the Range Selector keys, handle values not shown. Hold keys on the first null keys, then free keys for the drift. Keys' exact seconds not shown; only the preset's original two slider keys (about 7.2 s and 8.4 s) are readable.
variations: Cursor Shape can be changed from Vertical Bar in the effect (menu seen in the effect stack); blink speed is a slider. Opacity animator can be Characters rather than Words (the dropdown also offers Characters, Characters Excluding Spaces, Lines; shown).
pitfalls: The text must be paragraph text, not point text, and the typing text layer must be cut off with Alt+[ so no cursor shows before it starts (said). First keys of the camera push must be hold keys or it looks odd (said).
build notes: Add the preset by selecting the text layer and double-clicking it in Effects & Presets (Animation Presets > Text > Animate In). Effect names appear as "Animation", "Cursor On/Off", "Cursor Shape", "Cursor Blink Speed" (preset-created expression controls, so they cannot be added by name from the Effects menu). Text animator: Text > Animator > Opacity; Range Selector Advanced > Based On = Words; key Start 0 to 100 %. Null: add a null, link the card's parent chain to it, key Position and Scale with setInterpolationTypeAtKey(HOLD) for the first keys. Cursor preset must be applied by hand or the preset file loaded with applyPreset.
unknowns: Opacity animator's own value on the final result (said 50 %, not read on screen); slider key values apart from the last (100); the later Range Selector Start value; the heading's own animation; how far the text block was moved; the null's second key times; the preset's file name beyond what Effects & Presets shows; ease handle values; font colours; the final picture after the push is a different framing from the first and plays no typing on screen in this stretch. The result crop shows both lines bold (building state, before the switch to Regular); the finished weight is regular.

## Second notification arrives and the first one is pushed back
id: 05-stacked-second-notification-with-push-back
revision: 626d0c64
job: list-items; support: add-depth, add-impact
status: proven (accepted 2026-11-26)
what it does for a beat: Use it when a second card lands on top of a card already on screen and the first should react: sink, shrink and settle with a small springy wobble instead of just being covered.
what it looks like: A wide frosted pill card sits centred on a near-white ground. A copy drops in from above and lands on top at the same spot with a soft bounce, while the original slides down behind it, a little smaller, its lower part peeking out under the new card. The new card's glass blurs what lies behind it.

ingredients:
- Finished notification build (a group of shape, text and logo layers, all parented to a chain of null layers ending in one top "main" null) — built earlier in the video, not part of this technique
- Duplicate layers (select all, duplicate, move copies to top of the stack, slide them later in time) — built-in; shortcut Ctrl+D said; menu path inferred (Edit > Duplicate)
- Position and Scale keyframes on the first notification's main null — built-in
- Bounce expression on both Position and Scale — stock; text supplied in the video description; used unchanged (said (description))

steps:
1. Select every layer of the finished notification and duplicate them (said, including the Ctrl+D shortcut; the Edit > Duplicate menu path is inferred, no menu is on screen).
2. Move the duplicated set to the very top of the layer stack (said). Layer list shows the copies ("… 2" names) above the originals (shown).
3. Slide the duplicated layers later in time by 15 to 20 frames (said). Their bars start at about frame 15 on the ruler (shown, bars start under the playhead at 0:00:00:15; measured from the ruler, ≈ frame 15).
   - Result: the copy repeats the original's entrance, including its bounce, from that moment (inferred from the finished clip; frames 15919–15922 were cut from the source video, not kept frames). The copy's entrance is the one built in 03-expression-bounce-drop-in and 04-staggered-element-offsets: start 150 px above rest and at 60 % scale, 4 frames to rest, bounce expression amp 0.04, freq 1.8, decay 3; logo parts start 2 frames and text parts 4 frames after the card, so the copy's parts arrive one after another (at 15919 the logo is in while the card's text is still missing).
4. Select the first notification's main null (the null at the top of its parent chain, with no parent itself — shown, parent column "None") and add Position and Scale keyframes (said). First keys are set where the playhead stands, at time 15, with Position 960,540 and Scale 100,100 (shown).
5. Paste the bounce expression onto both Position and Scale of that null (said). The values go red, which marks an expression (shown). Expression used is the one from the description, with amp 0.04, freq 1.8, decay 3, time_max 3 (said (description)). Full text, word for word (said (description)):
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
6. Move the first key (and its Scale partner) from frame 15 back to about frame 13, two frames before the copy starts (said); the diamonds then sit at about 13 (inferred from diamond x position against the ruler). The 15 in step 4 is only where the keys were first made.
7. Go about five frames on and lower both values slightly (said). The second key's time reads frame 19 on the time display (shown), so the span is about 6 frames from key one by measure; the narrator's "five" is rounded.
   - Position (second key): Y first read 617, then 636, 652 along the way (617 and 636 read from the timeline panel text; 652 shown) and finished at 960, 676 (shown — panel reads 960.0,676.0).
   - Scale (second key): 86 % passed through (shown), 90 % at the end (shown — 90.0,90.0 %).
8. Preview. The original now sinks 136 px and shrinks to 90 % over about 6 frames as the copy arrives, then wobbles, while the copy carries its own bounce (seen in the finished clip, frames 15918–15930 cut from the source video).

layout: (all measured on the finished clip frames and a 9-frame sheet 15890–15970; the clip fills the whole 1920×1080 picture and the card sizes match the editor view at 100 % scale, so one is the other)
- Front (new) card: about 70 % of picture width (≈1350 px), about 29 % of picture height (≈315 px), a fully rounded pill; centred at x 50 %, y 50 % of the picture. measured
- Back (first) card: about 90 % of the front card in each direction (≈1215 × 283 px), centred about 12.5 % of picture height (≈135 px) below the front card's centre, i.e. at y ≈ 62.4 %. This matches the typed key (540 → 676, scale 90 %). measured
- Overlap: front card hides the back card's upper part; about 10.8 % of picture height (≈117 px) of the back card shows below the front card. The back card's logo and text peek out under the front edge: its second line of text is sharp there, its logo only partly visible. measured
- The front card's glass blurs whatever sits behind it: the back card's logo shows through as a soft teal blob inside the front card's lower-left, and its text as dark smudges. measured. The blur is the card build of 01-frosted-glass-pill-from-adjustment-shape, which the copy's cards carry: the front card is an adjustment-layer pill with Fast Box Blur, Blur Radius 30, 3 iterations (said and shown in recipe 01), set for a card 1350 × 315 px (radius ≈ 2.2 % of the card width, 9.5 % of its height), with a 4 px CCCCCC outline and a 5 % black 'depth' pill under it, which gives the faint shading rim. Recipe 01's figures apply here; this clip's ground reads 247.
- Both cards have a thin pale outline and very light shading; ground is near white, slightly grey (about 247 in the clip; the editor's own white picture is brighter). The shadow under each card is faint. measured by eye only.
- Which objects carry it: only the first notification's top null is keyed; every layer of the first card follows it through parenting, so card, text and logo move and scale together (shown, parent column). The copy's layers carry the original's bounce unchanged.
- Motion blur: the arriving copy and the sinking original are both streaked vertically in the clip (frames 15919–15922 cut from the source video). At 15921 the arriving card's small text is stretched to about 2 line heights (≈ 25–30 px of smear on glyphs ≈ 35 px tall, at 1920 wide) and card edges are doubled; the smear is vertical only. measured. Cause: not said or shown (no motion-blur switch is on screen in this technique). A smear along the direction of travel that fades as the cards settle is what the comp Motion Blur gives, not the glass box blur, so layer Motion Blur switches (plus the comp switch) are the likely cause: inferred. Card travel between clip frames 15920 and 15921 is ≈ 55 px; with smear ≈ 25–30 px the implied shutter is about 180–200° (smear ≈ speed × angle ÷ 360), matching the default 180°; inferred, as clip frame spacing against comp frames is unknown. Gone by 15930.
- Direction: the copy enters from above (a faint card sits above centre at its start, shown, at y ≈ 275 of the editor's picture, i.e. ≈ 27 % of height from the top) and ends at the centre; the first card moves straight down, no sideways drift. At the new card is a blurred smear above the older one, so it arrives with a blur. (the copy's own entrance is built earlier in the video; only its look at arrival is given here).
- Motion size: first card moves 136 px down and loses 10 % scale. Bounce size from the expression: peak speed on Position over the 6 frames is ≈ 23 px per frame (680 px/s), so the first overshoot is ≈ 0.04 × 680 ≈ 27 px, decaying with e^(−3t) at 1.8 cycles per second; on Scale the initial wobble is ≈ 0.04 × 50 %/s ≈ 2 percentage points. (inferred from the pasted expression and the keys; not measured on the clip.)
- Overshoot read in the clip: the front card measured 68 % wide (settling) and 70.4 % (rest). measured. Source frames also read ≈ 75 % at 15924 and ≈ 71 % at 15930, so the front card overshoots to about 75 % before shrinking back to 70.4 %; it does not only settle from below.
- Result is the pre-made finished clip at the end, not the build just watched: it zooms to full screen and the build's panels are gone; the keys in the build (676, 90 %) match the clip's measured offset and size, so they appear the same.

timing and easing: Copy starts at about frame 15 (shown). First key about frame 13 (inferred), second key frame 19 (shown). Keys look like plain diamonds (linear) in the panel (shown), no easing change is mentioned or shown; the springy feel comes from the expression: amp 0.04, freq 1.8, decay 3, time_max 3 (said (description)). In the clip the copy's blur-in and the sink play over roughly the same half second at preview speed (not timed; preview speed unknown).
variations: The narrator says the timing and values can be refined further (said).
pitfalls: none given, apart from the need to start the first card's keys a couple of frames before the copy starts so the reaction is not late (said).
build notes: In a script: duplicate all layers, set the duplicates' startTime +15 frames (0.5 s at 30 fps), put them above the originals. On the main null: setValueAtTime(13/30, [960,540]) and (19/30, [960,676]) for Position; Scale [100,100] and [90,90] at the same times; then set both properties' expression to the full text quoted in step 5, verbatim (including the easeOut factor). Turn on the comp's Motion Blur switch and the layers' switches (inferred, shutter about 180–200°). Keep the expression's `velocityAtTime(key(n).time - thisComp.frameDuration/10)` — it reads the move into the key. Keys are plain linear (inferred from diamond shape). Scale keys on a null need the link-dimensions switch on (the chain icon shows linked). If the cards are built differently from the original, 676 px is 12.5 % of a 1080 high comp: scale it to the card height (136 ≈ 0.43 × card height 315).
  - Played window source seconds 530.3–531.2 (frames 15910–15935): full-screen picture, no overlay, the new card arrives and the first one sinks. Still reference: 531.3–532.5 (frames 15940–15975) holds the same layout; use (clean, no arrow or handles). The kept frame is blank, so the clip fades or cuts at ≈ 532.7. The comp's time display is not visible in the clip, so frames per redraw are not counted.
unknowns: Exact first key time (13 is read from a diamond's position). Whether the narrator's "five frames" or the display's 19 is intended. Key interpolation type (looks linear). Whether Motion Blur switches are on (inferred only) and the exact shutter. Shadow darkness. Preview speed of the clip. The copy's entrance start position beyond a rough 27 % of height.

## Cover a line of text with a patch and type matched text over it
id: 04-typewriter-text-replace
revision: 10408fa4
job: show-real-screen; support: reveal-headline
status: proven (accepted 2026-11-28)
what it does for a beat: Swap a line of text inside a screenshot for your own wording. Hide the old line with a patch and type a new line over it, set to match, which then types on.
what it looks like: A dark profile-page screenshot with a name, a bio line and a link line in white. The bio line is replaced by new text of the same font look, size and position, so the patch is invisible. The new text is set to type on with a preset.

ingredients:
- Rectangle tool shape layer (dark fill, no stroke) — built-in; Rectangle tool in the toolbar (shown)
- Text layer, Roboto Regular — built-in; Type tool (shown)
- Typewriter text animation preset — stock; Effects & Presets > Animation Presets > Text, highlighted in the list (shown)

steps:
1. Frame the line to be hidden: zoom the viewer to 200% around the original text so the line is large (shown, zoom box reads 200%). (shown)
2. Draw a rectangle with the Rectangle tool, fill black or near the ground colour, stroke off, over the old line. It is a new layer, "Shape Layer 2". (shown)
   - Rectangle spans the full old line: wider than the text by about 12 comp px on the left and about 33 comp px on the right, so roughly centred but sitting about 10 comp px right of the text's centre (handles at screen x 553–1427 against text 578–1360 at 200%) and about 27 comp px tall, roughly 1.7 times the new text's cap height of 16 px (handles at screen y 548–602 at 200%). (measured)
   - Layer Position 960, 540; Scale 100%; Opacity 100% (shown)
   - The patch sits above the screenshot layers and below the new text (shown, shape is layer 2, text is layer 1). (shown)
3. Pick the Type tool, click empty space and type the replacement sentence; this creates a point text layer (shown). The words typed are the author's example; use any text of similar length. (said, shown)
   - Font Roboto, Regular; size 36 px (shown). Fill white (shown).
   - Layer starts at Position 715, 283.5; Scale 100% (shown). It is far too large against the original and sits low.
4. Match the new text to the old: scale it down and move it over the covered line; the narrator says to align scale and position. (said)
   - Scale: 63%, 63% (shown); Position 950, 248.5 (shown). The author drags these values; 67% appears on screen while dragging and 63% is where it lands (67% shown on screen only, not said).
   - Character panel then reads 35.5 px with 100% vertical and horizontal scale (shown, which shows the panel, not the layer's Scale). That is 0.5 px off the 36 px typed; the nudge itself is not on screen, so a font-size edit is inferred. Layer Scale 63% is shown only; its state afterwards is not shown. Effective type size is about 35.5 × 0.63 ≈ 22 px in a 1080 px comp (inferred, fits the measured cap height). Result: the new line starts at the same left edge as the old line and runs to the same right edge, and its baseline lines up with the old one (shown).
   - The author switches the patch's eye off to compare: the cursor is on the Shape Layer 2 eye and old and new text show doubled in the viewer (shown). The patch's final state is not shown; the viewer shows only the new line, so it is on again or was never needed to hide the old (inferred). Keep the patch on.
5. Apply the Typewriter preset to the text layer: with the text layer selected, double-click "Typewriter" in Effects & Presets, under Animation Presets > Text. (shown, Typewriter highlighted in the list; has the cursor over it unhighlighted; the click itself and the menu path above it are inferred)
   - The preset adds a Range Selector with a "Start" key at 0% at time 0 (shown area; Start 0% shown in s257.3 crop) and a later key set to 100% (inferred from the tooltip reading "100%" when the second key is dragged, shown in).
   - The author drags the second key to set the typing length. The tooltip read 0:00:02:?0 while the key was still being dragged (frame digit hidden), so that figure is passed through, not landed. On the ruler the diamond sits at x ≈ 1066 where 0 s is x 820 and 2:00f is ≈1117, about 1.6 s (inferred). Where it lands is not shown. (shown, mid-drag)
6. Park the playhead at 0:00:01:10 and read the half-typed line: "…Youtube" typed, the last word missing, about 26 of 35 characters, which fits a key near 1.6 s (inferred). This is a parked frame; the time display reads 0:00:01:10 and the picture holds, so the typing is never played. (shown s257.7–s258.0)
7. A glow effect from another technique appears on the text layer (its name is in the effects panel). It belongs to another technique and is not part of this recipe's result. (shown)

layout: (all measured, the finished static state; the viewer is at 200%, so sizes in comp pixels are half the screen pixels)
- The picture is x 491–1447, y 222–770 (viewer panel, cropped by the panel; it is not the whole 1920 × 1080 comp, only the part of it under the zoom).
- Replacement line: its left edge sits level with the name above it and the link line below it (all start at screen x ≈ 578); width about 782 screen px = 391 comp px, about 20% of the comp width (1920). Capitals about 16 comp px tall (screen 32 px at 200%), 1.5% of the 1080 px height (measured). The line is about 391 comp px long, 36% of the 1080 px short side as well as 20% of the 1920 width (measured). Width of the line is about 24 capital heights. Vertical gap to the name line above is about 58 screen px (29 comp px) and to the link line below about 62 screen px.
- Patch rectangle: wider than the text by about 12 comp px on the left and about 33 comp px on the right, about 46 comp px in all (screen x 553–1427 against text 578–1360 at 200%), height about 27 comp px (2.5% of comp height; about 1.7 times the text's capital height, text box fills the patch with a margin of about 5 comp px above and below). Ends: about 12 comp px past the left end of the text and about 33 comp px past the right end (about 46 comp px in all, roughly 3 capital heights). It carries no stroke, no shadow and no feather; its only job is to match the ground. It is not visible in the result.
- Ground: near-black with a faint soft light glow behind the follower numbers above (a glow already in the screenshot scene, not made here). The patch must match the ground at that spot; at this spot the ground is flat near-black.
- The finished example carries the typed text in plain white Roboto with no shadow or glow added here. The cover patch and the typed text are each one object; only the bio line is replaced (the name and link lines stay as the screenshot has them).
- The numbers above ("0 M followers") and the surrounding scene, including a counter that is changed in another technique, are not part of this one.

timing and easing: Start 0% key at time 0 and a second key at 100%; its time is not landed on screen (mid-drag tooltip 0:00:02:?0; ruler position about 1.6 s, inferred). At comp time 0:00:01:10 (1.17 s) about 26 of 35 characters show (shown), about 74% of the way, so the typing runs roughly 22 characters a second if the key is at 1.6 s (inferred). Easing: none given. The preset's own range animator sets the text's Opacity to 0% for unselected characters (inferred, standard for the preset; not shown).
variations: The preset is chosen from a list of text presets visible (Slide Up By Word, Smooth Move In, Spin In By Word, Straight In By Word, Twirl On Each Line, Wipe In To Center and others); the author takes Typewriter. Keys are adjusted for timing.
pitfalls: The new text starts at the wrong size and place; it must be matched on both scale and position or the swap is visible. The first scale and position steps are made by dragging with the pick tool, so values pass through (e.g. 67%) before they land at 63%.
build notes: Script: add a shape layer with a Rectangle path and a Fill (match the ground colour) at the old line's box; add a text layer (Roboto Regular, 36 px, white) at Position 950, 248.5 and Scale 63%; adjust the font size to 35.5 if needed; apply the Typewriter animation preset by hand in Effects & Presets, because presets can be applied from a script with layer.applyPreset(File) only when the .ffx file path is known. Alternatively build it with Animator > Opacity and a Range Selector Start keyed 0% to 100% over about 2 s (Advanced > Shape Square, Based On Characters), with the Opacity animator at 0%. The preset's own expression or keys are not shown.
unknowns: Patch fill colour (not given in a dialog, shown as near-black in the toolbar swatch, about 0,0,0); whether the patch's eye ended on or off; whether layer Scale stayed 63%; the landed time of the second key; the exact frame of the second Start key; the preset's own parameters (Opacity, Advanced settings); the typing speed in the finished example; whether the text layer gets motion blur; whether a layer order change was made. The typing itself is never played (time holds at 0:00:01:10), so only the parked half-typed frame exists; is a static state before the preset lands (the mouse is dragging the preset), and s255.5 shows the same area empty after the preset lands because the viewer is at time 0 with Start at 0%.

## Screenshot revealed over talking footage by a brush-stroke luma matte
id: 07-brush-matte-screenshot-reveal
revision: e6cda61a
job: show-real-screen; support: hand-over
status: proven (accepted 2026-11-28)
what it does for a beat: Bring a screenshot (a web page, a channel page) over a presenter clip with a hand-painted wipe instead of a plain fade; a dim-down first builds expectation.
what it looks like: The presenter clip darkens slightly, then a rough white brush stroke grows from the left across the frame and the screenshot appears inside it, the footage staying visible on the not-yet-covered side. Edges of the reveal are ragged and brush-textured, not straight.

ingredients:
- Solid layer (black, comp-sized) with Opacity keys — built-in; layer menu (menu path inferred)
- Screenshot image layer — built-in; imported PNG
- Brush/ink matte clip: a pre-made footage file of a white brush stroke growing on black — paid/downloaded asset (the author imports it; not built in the video). Shown in frames : 3840x2160, 60 fps, 1:36 long (shown, Effect Controls header).
- Track Matte (Luma Matte) — built-in; the Track Matte column's switch in the timeline

steps:
1. Put the presenter clip at the bottom of the comp (shown; comp frame rate 25, layer 2 under the solid).
2. Add a black solid over it (said) and key its Opacity (said).
   - Keys: a first key at 0% at the start and a second key at 70% 15 comp frames (0.6 s at 25 fps) later (70% shown at 3:12:31:08; 0% at the first key shown at 3:12:30:18). A 58% reading passes by on screen (shown in the timeline's changes) and a 0% later (shown); both are values read while dragging or setting keys, so the end value is the 70% shown. The two keys sit in a straight line: reads 47% at 31:03, which is exactly a linear 0→70 over 15 frames, so no ease (inferred from that check). The reason given for the dim-down: it builds anticipation (said).
   - Dimmed look: shows the solid at its default full opacity (the viewer is solid black, before any key); shows the presenter visible but darkened at the 70% key (shown).
3. Bring the brush-matte footage and the screenshot into the project (the narrator says to import the ink or brush mattes; importing the screenshot is inferred, its file is in the Project panel); place the screenshot above the black solid and the matte clip directly above the screenshot (shown : stack matte clip, screenshot, black solid, presenter clip).
4. Turn on the Track Matte column (said: if the columns are not visible; the shortcut F4 is said clearly; shown with the Track Matte and Mode columns visible).
5. On the screenshot layer, set Track Matte to the layer above (the brush clip) (shown : the screenshot's matte cell names the layer above; the pickwhip drag is said).
6. The first try does not work (said): the matte is on Alpha Matte (tooltip "Alpha Matte selected" shown). With the matte layer opaque, an alpha matte shows the whole screenshot (shown : screenshot fully visible), so no reveal happens. Click the matte-type button to switch to Luma Matte (said, shown : tooltip "Luma Matte selected"). The matte layer's eye is switched off (shown : eye empty on layer 1).
7. Result rule (said): luma matte shows the screenshot only where the matte clip is white; white pixels are the ones that appear first as the stroke grows.

layout: (measured on frames; picture sizes calibrated on the comp edges, picture at 960 px wide in the 1920 frame)
- Comp picture in the viewer: x 560–1520 (960 px wide, 50% zoom), top y 222; the viewer panel cuts the bottom at y 665, so only the top 443 px (of 540) is visible; this is a 16:9 comp and the picture is the full 16:9 frame. measured
- Screenshot fills the comp: it covers the full picture width, its top edge at the picture's top, content is a web page with a header, tab row, two thumbnail rows. measured
- Matte clip as it plays (seen in its own footage panel, = matte time 0:21, = 0:45, = 0:15 in that panel): a white brush mass starting at lower-left and growing up and rightwards, looks like one large overlapping mass of diagonal brush strokes leaning right (about three strokes, an eyeball count, where the top edge shows three rounded tops; angle about 60° from horizontal, eyeball). At 0:15 it spans about 17% to 33% of the matte panel's width (panel 1920 px, matte frame fills it), 0:21 about 14%–42%, 0:45 about 14%–55% and reaches the top and bottom; end mass reaches about 79% of the width (estimated from a 640 px thumbnail; marked measured, low accuracy).
- Comp size: not given in a dialog; the viewer picture is 16:9 and the comp is inferred to be 1920x1080 (the matte clip is 3840x2160, exactly 2x). The matte clip is 3840x2160, so at 100% scale it is twice the comp in each direction and the comp sees only its central half (about 25–75% of the matte's width and height). That alone explains why the page covers the whole picture at the end although the matte's own mass reaches only about 79% of its width. Most likely the matte sits at 100% scale, centred (inferred); a different scale is possible but no Scale value is shown, and enlarging it would only make the reveal slower and smaller. The matte-panel percentages above are shares of the matte's own frame, not of the comp view.
- Reveal in the comp, played by scrubbing, direction left to right (agrees with the matte panel frames and with the comp frames in order → →):
  -: first instant, only a thin strip of page at the far left of the picture. measured
  -: page covers about 0–73% of the picture width (right edge ragged, at about x 700 of 960 in the crop), a blurry hand shape of the presenter at lower right in the remaining dark area, a lamp shape at about 78–92% of the width. measured
  -: page covers the whole picture, with only faint presenter ghosting at the extreme right edge. measured
  -: back to the presenter alone (the author scrubbed back); not the effect.
- Shape of the reveal front in the comp (what a builder's matte must give; read with brightness raised, crop 560,222,960x443, and on the matte panel). Eye measures on those frames, so "about":
  - Direction of travel: left to right the whole way; the left edge is covered first, the right edge last. : only a ragged strip about 0–10% of the picture width is page. : front at about 72% of the width at mid height. : page covers everything. measured
  - Angle (re-measured round 5, cropped to the picture 560,222,960x443, by the row method: the x where the dark page background falls to half its level on rows 30 px apart): front at x 775 / 755 / 745 / 725 / 695 / 685 of 960 on rows y 10 / 40 / 70 / 100 / 130 / 160, then 685 / 685 / 675 / 655 / 655 on rows y 310 / 340 / 370 / 400 / 430 (rows between are cut by text and thumbnails). As shares of the width: 0.81 at the top, 0.71 at y 160 (30 % of the 540 px picture height), 0.68 at the lowest visible rows (y 430, 80 % of the height; the picture's bottom 97 px is cut off by the panel). Leaning like "/" (top further right). measured. The lean is not one straight line: the upper third leans about 30° from vertical (90 px across 150 px), the lower two thirds only about 6°, and the whole edge from top to bottom averages about 16° (120 px across 420 px), which agrees with the eye reading of about 18°. The matte panel read about 20° (210 over 570). Aim for about 16–20° over the whole height, steeper at the top. The first frame of the earlier proof reference read about 31° by rows at 50–90 % of the height on another instant of the sweep; the front's lean changes as it travels, so 31° is the steepest reading, not the typical one. The lean is an angle and a tall frame keeps the angle: in a 1080 x 1920 frame, 20° puts a row at 35 % of the height about 0.29 of the width ahead of a row at 80 % (tan 20° x 0.45 x 1920 / 1080 = 0.29), so do not shrink the lean as the frame gets taller. A row test of about 8° is too small.
  - Softness of the front (measured on the same frame and rows): the page does not end on a hard edge; it fades into the dimmed presenter. Between full page level and the presenter level the fall takes about 20–40 px of the 960 px picture (10 to 90 % on rows y 10, 100, 130, 160, 310, 400, 430: 10, 10, 30, 20, 30, 30, 20 px; on the brighter rows near y 120 and 360, about 40 px), typically about 30 px: about 3 % of the picture width, about 5.6 % of its full 540 px height (range 3.7–7.4 % for 20–40 px). The fall is smoother on the lower rows, where the page is brighter. Text on the page is cut more sharply (the text row at y 262-280 falls within about 10 px), because a word ends there, so that row gives a lower bound only. A builder should feather the matte front by about 30 px on a 960 px picture (about 3 % of the width; in a tall 1080-wide frame about 35 px, inferred), not a hard edge and not a 30-60 px smoke. measured
  - Bites and fray: the lobes and notches are read from the matte panel only, not from the comp frame, where shows no clear notch along the visible height (the row positions above wander only 10-20 px between neighbouring rows). The matte edge has about three lobes with notches between them, each notch about 4-8% of the picture width deep (matte panel notches about 40-60 px of 1920, scaled by two because the 3840 px matte shows about half its frame in the comp, inferred), lobes about 15-30% of the picture height long along the edge. This is an eye measure on the matte panel (low accuracy); the fray there is fine, the comp front is the soft band given above.
  - Not a rise from the bottom: no part of the front is within 60° of horizontal, so do not build strokes that grow upward.
  - The uncovered side still shows the dimmed presenter (blurred hand, lamp at about 78–92% of the width).
  - Fit to the comp: one wide pre-made clip, a thick diagonal brush mass of about three overlapping strokes (eye count, as above) leaning 20–25° from vertical, white sweeping from the lower left of its frame up and to the right, played once at about 100% scale, centred (inferred), so the comp sees only its central part. The video does not lay separate strokes side by side or fit the matte to any other shape. For a 9:16 comp that fit is not shown; inferred suggestion only: keep the same lean and lobe sizes against the frame height, sweep from the left edge past the right edge so the last frames cover the full width.
- Black solid: lies under the screenshot so it only darkens the presenter clip; the presenter clip at the end of the fade is visibly dimmer, about 70% black. shown
- The reveal is seen only through scrubbing in the video (the time display reads 31:03, 31:21 and 32:05; is back at 30:18), no clean real-time playback of the comp reveal is shown.

timing and easing: Black solid fade: two Opacity keys 0% to 70%, spacing about 15 comp frames at 25 fps (shown timeline: keys about 1/3 of the way between 23f and 03f... inferred). Matte clip plays from the comp's start (time 3:12:30:18); matte clip length 96 frames at 60 fps = 1.6 s (shown). Ease: none given; the dim-down keys read as linear (inferred from the 47% reading 10 frames after the first key, see step 2). The reveal's speed comes from the matte clip's own 96-frame 60 fps play (1.6 s); the scrub in the recording shows no real-time speed, so none is claimed.
variations: Author says there are infinite ways to reveal the screenshot and this is one of the better ones; a Page Turn variant follows in the video (not this recipe). Any brush or ink matte clip works; white reveals first.
pitfalls: Wrong matte type (Alpha instead of Luma) shows the whole screenshot at once (shown); the matte's eye must be off; luma matte only reveals the white pixels (said).
build notes: AE script: addSolid black comp-sized, property("Opacity") setValueAtTime(0,0), setValueAtTime(0.6,70); screenshot layer.trackMatteType = TrackMatteType.LUMA (older versions: setTrackMatte(matteLayer, TrackMatteType.LUMA)); matte layer must be directly above; set matteLayer.enabled=false. The brush matte footage is an external asset; to build one, animate a white wide soft-edged paint stroke (Paint/Write-on, or a mask with a Roughen Edges look) on black, 96 frames, left to right, about three overlapping diagonals (eye count).
unknowns: how the matte is fitted to a tall frame (not shown); lobe and fray sizes are eye measures; the matte clip's creator and exact path; exact Opacity key times; the screenshot's and matte layers' Scale in the comp; whether the matte clip was time-offset; end-state of the reveal (presenter side still showing); the matte layer's Scale/position (100% centred is the likely case, not shown); the comp's exact pixel size (inferred 1920x1080); the exact comp-time display during the move (scrubbed, so not real-time).

## Optics Compensation warp-zoom reveal
id: 09-optics-compensation-zoom-reveal
revision: 0671a060
job: show-real-screen; support: hand-over, add-impact
status: proven (accepted 2026-11-28)
what it does for a beat: Reveals a flat screenshot (or any flat layer) by pulling it out of a streaking tunnel of warped pixels into its normal flat look. Use it for a fast "message arrives" moment.
what it looks like: At a very wide field of view the picture is gone or turned into radial light streaks fanning out from the centre. As the value falls the streaks pull in and the page appears bowed like a curved wall, then flattens to the plain full-frame screenshot.

ingredients:
- Optics Compensation — stock; applied from the Effects & Presets search (typed "op", result "Optics Compensation" highlighted, shown). Its menu path is not shown (Distort category inferred).
- Keyframes on Field Of View — built-in; stopwatch on the property (shown).

steps:
1. Select the screenshot layer, which sits above a dark solid and a background clip in the comp. Search "op" in Effects & Presets and apply Optics Compensation to it. (shown; the layer stack is shown)
   - Starting Field Of View: 0.0 (shown)
2. Tick Reverse Lens Distortion. It was unticked (cursor on the box) and ticked. (shown)
   - Reverse Lens Distortion: on (shown)
   - The narrator says two buttons are pressed; this is the first, and Optimal Pixels is the second (see step 2b). (said 8:05.1)
   - FOV Orientation: Horizontal (shown); View Center: 960.0, 540.0 (shown); Resize: Off (shown)
2b. Tick Optimal Pixels (the box under View Center). Unticked (empty, cursor on it, Resize row still live); ticked (tick showing, cursor on it) and still ticked. (shown)
   - Optimal Pixels: on (shown)
3. Raise Field Of View to look at what it does: a reading of 72.0 gives the page as a curved wall (said that something interesting starts to happen; value 72.0 shown, picture shown). The drag passes through 138.0 (streaks, shown) first and 72.0 (curved wall, shown) after it, so the author scrubs up and down with no fixed order; these are values passed through, not keys.
4. Set the first key at the maximum: put the playhead at 3:12:31:08 (comp at 25 fps), set Field Of View 180.0 and turn the stopwatch on. The value reads 180.0 (cursor still on the stopwatch, not yet blue); the stopwatch first reads blue. (shown)
   - Field Of View: 180.0 (shown). The viewer is then a flat grey fill with only the centre marker (shown). Measured colour about R61 G59 B55 on the recording.
5. Move the playhead to 3:12:32:07, 24 comp frames (0.96 s) later (31:08 to 32:08 is 25 frames; the ruler agrees). That is into the layer's range; the comp's timecode starts at 3:12 because of a footage-derived start. FOV still reads 180.0 there. (shown)
6. Drag the value down at that time to make the second key. The readout goes through 167.4, 162.2, 156.0, 144.6, then 16.1 and 10.1 (shown in frames, for 16.1) and lands on 0.0. (shown)
   - Field Of View: 0.0 at 3:12:32:07 (shown)
   - The second key itself is not on screen: the timeline row shows a dot at the first key and the playhead bar covers the second. Two keys are inferred from the 180 → 0 change with the stopwatch on.
7. Result: a played comp preview of the 24 frames is never shown. The author only scrubs the number, back and forth, between 180 and about 0 in a stretch of about 2.5 s of recording. (shown)

layout:
- Picture at FOV 0 is the plain screenshot filling the comp edge to edge (measured, : 100% of comp width and height; the comp's visible frame in that frame is 772 × 434 px in the 1920-wide frame).
- Whole comp is 16:9; the main object is the full frame, so there is no size beyond that. At 9:16 the layer would be fitted to the frame and the effect is resolution-independent (FOV is an angle in degrees).
- FOV 72.0 : page reads as a concave curved wall. The left side column is cut off and bowed, the top and bottom edges curve in toward the centre, and the visible page is about 1.6× larger than at FOV 0 (inferred from the sidebar and thumbnails, estimated). Black shows above and below the curve.
- FOV 138.0 : the page is stretched into a few long streaks, one broad pale band running from the left edge into a vanishing point at the right of centre, with dark above. Coloured fringes of blue and red appear in the streaks (frame at about 140-150: red, navy and teal bands fan out from the centre).
- Colour source: every streak colour (yellow, blue, magenta at 138, grey left and navy, red, teal right near 162) is the screenshot's own pixels stretched by the lens; nothing else adds colour.
- FOV about 162–167 (readouts 167.4 and 162.2 legible in frames; has the digits under the cursor): radial streaks about the centre, symmetrical left and right, tapering to a point at the centre marker, with pale grey streaks on the left and dark coloured ones on the right; thin white lines converge at the bottom centre.
- FOV 180.0: no picture, just flat grey with the centre marker.
- Background: behind the warped layer sit the dark solid at 70% opacity over the footage layer; they show wherever the screenshot has no pixels. This is the black behind the streaks at 138, inferred, the flat grey at 180 (measured about R61 G59 B55 on the recording), since the solid is only 70% opaque over footage. A dark solid at 70% opacity and a footage layer sit underneath in the stack (shown). Black Solid 1 already carries a live stopwatch on Opacity with two keys (comp start and 3:12:31:08, shown); those keys were made before this technique and are not part of the effect; its Opacity reads 70% at the playhead, and the screenshot layer's own Opacity is 100%. They are not visible at 0 FOV because the screenshot covers them.
- Overlays in the viewer during the scrub: selection handles at the layer's corners and edge midpoints (at the full-frame edge), the centre marker at the middle, and the layer's other frames. No mouse arrow is in the viewer crop.

timing and easing: Keys 24 comp frames apart (0.96 s at 25 fps): 180 at 3:12:31:08, 0 at 3:12:32:07 (inferred from the readouts, the second key is hidden). No ease is shown, so default linear keys are assumed. The scrub speed in the recording is not the animation's speed.

variations: The narrator says there are many ways to reveal the message and to be creative with it. No further specifics are given.

pitfalls: none given


build notes:
- Add the "Optics Compensation" effect (match name ADBE Optics Compensation, fairly sure) to the layer. Set Reverse Lens Distortion on; keep FOV Orientation Horizontal; View Center at the layer's centre.
- Set keys on Field Of View: 180 at the start, 0 about 24 frames later at 25 fps (0.96 s). Convert to the comp's frame rate.
- Note the effect clamps near FOV 180 to an empty picture; to get the "tunnel" look, play with the values 100–170 in a few frames, since the streak look only lasts for a short span of the move.
- Use an exact, non-collapsed layer with its edges at the comp edge so the picture shows the flat state at FOV 0.

animated window: start=497.7 end=500.4 animated crop=670,240,740,408 frame= (value being dragged; layer handles and the centre marker are inside the crop; the animated look is a drag of the value, not a played preview)
unknowns:
- The second keyframe's time position as a reading (hidden by the playhead).
- Easing and the speed of the intended animation. A preview of the animation is not played.
- Exactly what the flat grey at 180 is made of (solid over footage is inferred).
- The exact FOV values in the tunnel phase except the readouts listed.
