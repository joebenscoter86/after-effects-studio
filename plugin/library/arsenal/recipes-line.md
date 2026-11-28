# Arsenal recipes: Line jobs: what the viewer must get from this line

Generated from the recipe drafts; do not edit by hand. Recipes whose primary job is in this group. Find candidates for a beat with ae_arsenal find; read one with ae_arsenal get, or a section here by its heading.

## Hand-traced script word that draws itself and glows
id: 04-echo-stroke-text-reveal
revision: e51aa5c0
job: reveal-headline; support: light-the-hero, add-impact
status: proven (accepted 2026-11-25)
what it does for a beat: A designer reaches for this when a short word (a greeting, a title) should look written by a glowing line on a dark ground.
what it looks like: A thin single-line script word, centred on black, is drawn stroke by stroke. Strokes have a pale, near-white hot core inside a gold halo; no brighter head or visible trail is seen in the played frames. A wide soft halo of the stroke's colour surrounds the word. The lines then un-draw in the same order, so for a moment the whole word is visible. The author shows gold first and later swaps to violet and mint green.

ingredients:
- Type tool plus a script-style font — built-in; font name and weight not shown (said that a different font is picked; script look is inferred from the result)
- Pen tool, shape layer with several separate stroke-only paths — built-in
- Trim Paths on the shape layer — built-in; Add menu of the shape layer's Contents (said)
- Echo — stock; effect on the shape layer (said; Effect Controls shown)
- Deep Glow — paid (third-party plug-in); shown in Effect Controls
- A bezier-curve preset panel (curve-preset panel) for key easing — extension (third-party); shown

steps:
1. Make a comp of 1920×1080 with a black ground (shown : layer position 960,540; the viewer at 100 % spans 960 of the 1920 small-frame px, i.e. 1920 full-frame px; picture pure black). Black ground itself is inferred, not said.
2. Type a short word with the Type tool and choose a flowing script font (said only that a different font is picked; "flowing script" and the weight are inferred from the result picture). The word here is a two-letter greeting. Centre it (inferred from the later result).
3. Select the Pen tool and draw over the letters as separate open paths, one path per pen stroke (said). Click for a corner point, click-and-drag for a curve point (said). Before the first path, turn Fill off and Stroke on (said; toolbar shown). Stroke colour white, width 2.9 px (shown toolbar "2.9 px", white swatch in Shape 1's Stroke).
   - Each path must be started as a new shape inside the same layer: deselect the path (or click the layer) before the next first point (said, "within the same layer… start another shape"). Result: five shapes in one layer (shown).
   - Paths run in natural writing order; the author mentions they will be re-ordered next.
4. Delete the text layer's text but keep the shape layer (said; the text is gone).
5. With the shape layer open, Add > Trim Paths (said that trim paths is added; menu not on screen, so the path "Add > Trim Paths" is inferred). One Trim Paths 1 sits below the five shapes (shown).
6. Keyframe End (said): the narrator says to set a key somewhere later and change the first value to zero. Result: End 0 % at the first key (shown, reads 0.0 %) and 100 % at the playhead after the second key (shown). The reveal therefore runs 0 → 100 %.
7. Set Trim Multiple Shapes to Individually (said; shown), so the five strokes draw one after the other and not all at once.
8. Re-order the five shapes in the stack so the strokes draw in writing order. The author's final stack is Shape 1 at the top … Shape 5 at the bottom (shown); before it was Shape 5 at the top (shown). Narrated reason: the reveal was running from the wrong end. The top shape draws first: Shape 1 (the first path drawn) is on top, and the played loop (cut from source every 0.25 s) shows the first letter's curl, then its body, then the i last; on un-draw the first letter goes first and the i is last.
9. Key Start too (said): 0 % at the beginning, 100 % at the end. Move both Start keys later than the End keys by about 0.34 s (said "drag them forward"; spacing measured from keys: Start keys at 0.34 s and 1.69 s, End keys at 0 s and 1.35 s). While the Start and End keys were still lined up the layer showed nothing (said).
10. Ease the keys with a bezier curve with handle values 0.33, 0, 0, 1 (preset picked, shown, readout; the narrator only says to apply a graph and that this one looks smooth). That it went onto all four keys is inferred: no frame shows which keys were selected or the Apply press. A 0.76, 0, 0.24, 1 curve is highlighted in the panel before any Trim Paths exists; whether it was ever tried on these keys is not shown. The values 85.9 % and 97.0 % at about 48 % / 73 % through the spans match this curve, so it is on at least the keys that showed them (inferred).
11. Pick the stroke colour: select all five shapes with Shift (said), change the stroke colour; the author starts at gold (typed value not shown; the swatch reads about 253,195,74 in the recording, a saturated mid-tone from a screen recording that may be over-saturated from a wide-gamut display, so not a target).
12. Add Echo to the shape layer (said; shown):
   - Echo Time: −0.013 s (shown; the sign's meaning as trailing is inferred; it is under one frame of 0.033 s) — the author's earlier trials (−0.033, 0.333, 1.033) are passed-through values.
   - Number Of Echoes: 10 (said; shown)
   - Starting Intensity: 0.15 (shown; it was 1.00, then 1.08 on the way, the author says "decrease it so it's more subtle"; said)
   - Decay: 1.00 (shown; untouched)
   - Echo Operator: Maximum (said; shown)
13. Add Deep Glow on top of Echo (said; shown, order Echo then Deep Glow in Effect Controls):
   - Radius: 500 first (shown); later raised to 857 (shown, readout 857.00).
   - Exposure: 1.00 first (shown); later 1.10 (shown).
   - Blend Mode (Style): Screen first (shown); then "Add" (shown). The narrator says to play with the blend mode; the final list shows Add.
   - Other settings left at default (shown : Source Opacity 100 %, Unmult on, View Final Render).
14. The author floats sliding the key set later so the full word shows longer, then drops it ("this is perfect"); the keys do not move (show the same positions). Not a step.
15. Optional restyle at the end (said): other colours — violet typed as hex C34CFF (R195 G76 B255) (shown dialog), then a mint green (typed value not shown; recording swatch ≈ 74,252,171, wide-gamut caution as above, not a target). The stroke width was dragged to 11 px and 5.4 px as tests (shown, s645) and ended back at 2.9 px (shown source frame, panel reads 2.9).

layout: Comp 1920×1080 (inferred from layer position 960,540, shown). Measured (viewer at 158.2 %, 1 comp px ≈ 0.79 px of the 1920-wide frame): the word's selection box is about 233 px wide and 152 px high (12 % of picture width × 14 % of height; measured); centred in the picture (box centre within 1 % of picture centre; measured). Stroke width 2.9 px (shown). The word is built of five open paths in one layer, one per pen stroke; the crossbar of the first letter and the i are separate strokes (measured: the i is drawn last and is the last to vanish).
  Each stroke carries the effect: all five are in one layer, so Echo and Deep Glow act on the group as one.
  Glow: a soft round halo of the stroke colour, centred on the word, visible out to about 190–240 px from the word's centre (about 18–22 % of picture height; measured with Radius 500 and Exposure 1.00); at Radius 857 / Exposure 1.10 it is wider and brighter. The ground outside it is flat black. No shadows, no grain.
  Stroke core: the line itself reads pale yellow-white with a darker gold glow around it. The stroke colour is the typed gold; the light core is inferred to come from Deep Glow adding light over the thin gold line (Exposure 1.00, Screen), not from a different stroke colour.
  Brightness: strokes read even in brightness in frames; no bright head, no visible trail (echo spacing is under a frame). Echo settings are as shown; their visible effect is slight.
  Motion: the top shape draws first: the first letter's curl, then its body, then the i; strokes overlap somewhat in time (part of the i while the first letter's legs still draw), so it is not strictly one after another. On un-draw the first letter goes first and the i is last (whole word, first letter partly gone, only the i left). The Start trim follows 0.34 s behind the End trim, so a line of constant length travels, then the word is all there for a short moment. Speed per second is not given.
  The finished example on screen is the author's own build, the same layer; later colour swaps are in the same layer. Gold with Radius 500 is the version in the result window; the Radius 857, Exposure 1.10, Add version is seen only with selection handles. The word in the result window is the author's own build.

timing and easing: Four keys. End: 0 s (0 %) → about 1.35 s (100 %). Start: about 0.34 s (0 %) → about 1.69 s (100 %). Times measured from the key marker positions, start-to-end spans equal (1.35 s ≈ 40 frames at 29.97 fps). The curve with handles 0.33, 0, 0, 1 is shown; all four keys carrying it is inferred: a fast start and a long soft landing. The author mentions but does not do a later move of the keys.
variations: Another colour, stroke width, blend mode (said), glow radius/exposure (said), (timing was floated, not done). The author calls out the order of strokes as something to get right.
pitfalls: Strokes that start in the same shape will trim together; start each path as a new shape (said). If Trim Multiple Shapes stays on Simultaneously all strokes draw at once, and with Individually the stack order decides who draws first (said). If Start and End keys line up, nothing shows (said).
build notes: Create a shape layer; add five Path groups (Shape 1–5), each with a Stroke (white, 2.9) and no fill; add Trim Paths to the layer's Contents (Trim Paths sits below the groups) and set Trim Multiple Shapes to Individually (property "Trim Multiple Shapes" = 2). Keyframe Trim Paths 1 "Start" and "End". Apply Echo (property names: Echo Time (seconds), Number Of Echoes, Starting Intensity, Decay, Echo Operator) then Deep Glow (Radius, Exposure, Style > Blend Mode). Paths must be hand-drawn; scripted, build them from the traced point lists (not given). The Flow easing is set by hand; use a temporal ease for the 0.33, 0, 0, 1 curve (see easing).
unknowns: Font name; the exact path points; typed gold stroke value; timing figures between the keys beyond measured marker positions; whether Trim Paths direction was 100→0 or 0→100 for the Start keys (only the reading from the preview was used); the exact keys' frames after the later "move forward" step; the stroke colour of the white pre-colour paths in the result window is gold (not white).

## Solid logo fading in over a glowing outline, with a hot highlight and a small scale-down
id: 05-fill-reveal-with-composite-and-highlight
revision: 4dcda4ff
job: introduce-tool; support: add-impact, light-the-hero
status: proven (accepted 2026-11-26)
what it does for a beat: When a thin glowing outline logo should land as a finished, solid, clean logo: the outline's glow dies away, a flare flashes over the top of the shape, the solid fill fades in and the whole logo settles slightly smaller.
what it looks like: On black, coloured and white outline fragments grow and bloom into a soft haze. A hot white flare flashes over the top of the shape and the grey, half-faded solid logo shows through it. Then the haze and outlines vanish and a plain white logo holds, about three quarters of its starting size, with no glow around it.

ingredients:
- CC Composite — stock; Effect > Channel > CC Composite (shown : found by searching "cc com" in Effects & Presets, it sits in the Channel folder). The narrator's word was "CC composite"; the screen agrees.
- CC Light Sweep (three copies, from earlier techniques: 01 and 02 edge outline, 04 sweep width) — stock; used here for keys on Width, Edge Intensity and Sweep Intensity (shown).
- Glow (four copies from 03-stacked-glow-on-outline) — stock; only present, nothing is changed on them here.
- Fill (top of the stack, from 01-edge-only-outline-from-logo) — stock; present, not changed (shown).
- Scale on the layer's Transform — built-in.
- Keyframes — built-in.

Starting state (shown): one logo layer, white solid logo as source, effect stack top to bottom Fill, CC Light Sweep, CC Light Sweep 2, CC Light Sweep 3, Glow, Glow 2, Glow 3, Glow 4. Comp 1920 × 1080 at 30 fps (the time display reads "30.00 fps"), 50 % viewer, black ground. The outline and glow play as the earlier techniques made them. Keys already on the sweeps (shown, playhead 6:16): Direction on each sweep has keys at 0 and 5:02 only. Width on sweeps 2 and 3 has two keys, at 0 and about 1:17 (value 79.0). Width on sweep 1 has four keys: 0, about 1:17, 5:02 and a fourth near 5:26, and its value reads 240.0 there (the fourth key is the 240 one). The effects result shows only the glowing outline, no solid fill.

steps:
1. Search "cc com" in Effects & Presets and drag CC Composite onto the logo layer. It lands at the bottom of the stack under Glow 4. (said "drag it on to this"; stack position shown)
   - Composite Original: In front (shown; left as it came, inferred default)
   - RGB Only: ticked (shown; inferred left at default)
   - Opacity: 100 % at first (shown). Result right after: the solid white logo sits on top of the outline glow, so the fill now covers the outline.
2. Opacity stopwatch on, so there are two keys: 0 % early and 100 % later. First placed with the playhead at 5:02 for the 0 % key and at 6:06 for the 100 % key. (said for "keyframe for opacity", "set to 0", "set to 100"; key positions shown : keys at 5:02 and 6:06, value 100 % at 6:06 read)
   - Opacity key 1: 0 % (said "0"; shown reads 0.0 % before the first key)
   - Opacity key 2: 100 % (said "100"; shown reads 100.0 % at 6:22 with the key selected)
3. Later the author slides both opacity keys later so the fill comes up a little after the glow starts, ("come up little later" said). The final keys: 0 % at about 5:18 (inferred from the key's place between the 5:02 and 5:20 keys on the ruler; 5:18 is my reading, ± 1 frame) and 100 % at 6:22 (shown : playhead at 6:22, key selected). (said, shown vs)
4. Remove the leftover glow: bring the sweeps' Width to 0 by the time the fill is there (the link from sweeps to glow is inferred). Both CC Light Sweep 2 and 3: Width key 79 at 5:02 and a new key Width 0 at 6:06 (said: widths of all the sweeps go to 0; shown reads 0.0 on sweeps 2 and 3 with key at 6:06; 79 at 5:02 shown reads 79.0 on both)
   - CC Light Sweep (first one): Width keys 79 at 5:02 (shown), 240 at 5:20 (shown) and 0 at 6:22 (shown reads 0.0). The 240 key is not new: it is the fourth key sweep 1 already had (near 5:26), which was moved to 5:20 (shown: has it near 5:20, no key yet at 6:06). Only the 0 key was added, first at 6:06 and then slid to 6:22.
   - Why it matters: the sweeps' Width goes to 0 so their outline contribution is gone once the fill is up (inferred; the narrator only says the background glow is not wanted and sets the widths to 0).
5. Brighten the first sweep's edge as the logo arrives: stopwatch on Edge Intensity of CC Light Sweep, 90 at 5:02 and a higher value at 5:20. (said "add a keyframe for the intensity... increase it up something like that, it's completely up to you")
   - Edge Intensity key at 5:02: 90.0 (shown)
   - Edge Intensity key at 5:20: 217.0 read while it was being dragged; 215.0 holds after the key. Use 215 (shown).
6. Add the hot highlight spot with Sweep Intensity on the first CC Light Sweep. The author first shows it by dragging the value (up to 16, and 21 read on a later pass; a bright rim and spot appear on the logo, "don't overdo it"), then sets it back to 0 and keys it. (said; the on-screen text of that stretch reads 16.00 and, once, 21.0, but no frame was checked for them, so treat both as unverified)
   - Sweep Intensity stopwatch on at 5:02 with 0.0 (shown reads 0.0 at 5:02)
   - Sweep Intensity key at 5:26: 18.0 (shown reads 18.0 at 5:26, field landed, not mid-drag). Said: "increase it a little bit... maybe not this much".
   - Sweep Intensity key at 6:22: 0.0 (said "set this back to 0"; shown reads 0.0 at 6:22)
   - Result with these keys: a white flare over the top of the shape, peaking around 5:20–5:26 (Sweep Intensity key 18.0 shown at 5:26; played picture).
   - What makes the flare a blob and not a brighter rim (inferred from the stack order and the frames): CC Light Sweep 1 is above the four Glows in the stack (shown), so the Glows act on its output. Sweep 1 at the flare moment reads Center 960.0, 540.0, Shape Sharp, Light Reception Add, Light Color white, Edge Thickness 4.00, Direction held at 2x+24.0° after its 5:02 key (shown, 6:22), Width 240 (key at 5:20, shown), Edge Intensity 215 (shown). The panels in the preview frames are frozen at comp time 0:00:00:00 and read Direction 0x+14.0°, Width 0.0, Sweep Intensity 0.0, Edge Intensity 90.0, Opacity 0.0 %, so they are not a source for these values; they show only Center 960.0, 540.0, Shape Sharp, Edge Thickness 4.00, Light Color white, Light Reception Add. The Sweep Intensity light is a wide bright band across the top of the logo; Glow (Threshold 24 %, Intensity 1.3, Radius 50, 165, 480, 1000, from 03-stacked-glow-on-outline) blooms every pixel above its threshold, so the band becomes a soft white blob with a long falloff. Raising Sweep Intensity without the Glows below it gives only the lit band (the viewer, 49/255 on the body, is the outline stage; is the bloomed stage).
   - What keeps the flare to one spot (shown, comp time 5:26, flare moment, effect panel read directly): CC Light Sweep 1 reads Center 960.0, 540.0 (the layer's centre, never moved, no key), Direction 2x+24.0° (held from its 5:02 key; the 0-second key is the same sweep from the earlier technique), Shape Sharp, Width 193.5 (falling from the 240 key at 5:20 towards 0 at 6:22, so about 195 by straight-line reckoning), Sweep Intensity 18.0, Edge Intensity 215.0, Edge Thickness 4.00, Light Reception Add, Light Color white. So at the flare the lit band is only about 193.5 px wide in a 1920 × 1080 comp. The effect runs before the layer's Scale, where the logo is about 560 px tall (280 px in the 960 × 540 picture, doubled), so the band is about a third (35 %) of the logo's height and lies tilted 24° from the sweep's start axis, through the logo's centre. The light shows as one blob over the upper part of the mark (centre of the blob about 11 % of picture height above the picture centre), with no second band lower down. A build that lights both ends has too wide a band or the wrong angle: keep Width near 35 % of the logo's height at the flare key (not 240 held for the whole clip, since it is already falling) and keep Direction at 24° (not 0° or 90°); check the viewer at 5:20–5:26 shows one spot over the top. The other two sweeps read Width 23.2 at that moment and Direction 2x+0.0° and add nothing to the flare. (inferred that Direction/Width/Center are what confine it; values shown)
   - The soft haze (measured on kept preview frames; right of the logo, 135–216 px out from the logo's edge in the 960 × 540 picture, i.e. 0.25–0.4 of the short side): luminance about 0.9, up to 9 and 8 on the side an arc is lit, 2.8 and 16 (flare), then 0 once the outline is gone (on). The haze is the four Glows (Threshold 24 %, Intensity 1.3, Radius 50, 165, 480, 1000) acting on whatever is lit above their threshold: the more outline is lit and the brighter (Width up to 240 and Edge Intensity up to 215 across 5:02–5:20, then the Sweep Intensity band), the wider and stronger the haze; with a thin 4 px outline, bright long arcs give a stronger bloom than short ones (inferred; the lead's ring test: 50 % at 20 px, 31 % at 40 px, 19 % at 80 px out). The author does not change the Glows here (shown against : no Glow keys). The haze is therefore not a step; a build that gets 0 beside the logo needs lit outline arcs (Width and Edge Intensity keys as given) and the Glow threshold at 03's value, not raised. (measured; the reason is inferred)
   - Check before keying the flare: scrub to about 4:07 (played): the four Glows already bloom the thin outline into a soft haze with the sweeps' Width keys in place. If that haze is missing, fix the Glows first; the flare is the same bloom acting on a much brighter, wider sweep band.
7. Final scale-down on the layer: select the layer, press S to reveal Scale (the narrator says "press U" to show the keys, which is how the stopwatch rows were shown), stopwatch on. (said "add a scale... in the beginning leave it" and "lower it down a little bit, not much"; the S shortcut is inferred)
   - Scale key at 0 s: 100, 100 % (shown)
   - Scale key at 5:02: 75.7, 75.7 % (shown reads 75.7; shows 88.2 while still being dragged, not used)
8. Preview (RAM preview) from the start to check the move: outline fragments, bloom, flare, fill fades in, haze and outline fall away, logo ends clean and smaller. (shown)

layout:
- Picture: the comp is 1920 × 1080; the viewer shows the picture at 960 × 540 px in the 1920-wide frame at x 720–1680, y 116–656 (measured on the layer's orange corner handles, : 719–1679 and 117–656). Percentages below are of that picture; for a 9:16 build keep the logo against the frame's short side (the 16:9 height here).
- Logo at 100 % scale: about 227 px wide and 280 px tall in the 960 × 540 picture, so 23.6 % of the picture width and 51.9 % of its height (measured). Centred, its centre at the picture centre (comp anchor and sweep centre are 960, 540, shown).
- Logo at the end (scale 75.7 %): 170 px wide and 209 px tall in the picture, so 17.7 % of the width and 38.7 % of the height (measured : bright pixels x 1113–1283, y 281–490 in the 1920 frame; the picture's own x 720–1680, y 116–656). Centre at 1198, 385.5 against the picture centre 1200, 386, so the scale holds about the centre. Ratio 170/227 = 0.75, 209/280 = 0.75, which agrees with 75.7 %.
- Ground: true black. The corners of the picture read 0.8/255 on every kept preview frame and the picture's minimum is 0 (measured), so the ground under the glow is black, with no tint. Far from the logo (corners) nothing is lit even at the flare.
- End state: plain white logo, black ground (measured corners 0), no halo, no outline, no shadow. Brightness mean over the picture 11.3/255 of which the logo is nearly all.
- Peak flare (measured, picture px 960 × 540 from x 720, y 116): the brightest blob (≥ 250/255) spans x 417–559 and y 162–314, so about 14.8 % of the picture width and 28 % of its height, centred about 2 % right of the picture centre and 11 % above it, which is over the top of the shape near the stem. Above 200/255 it spans 407–572 × 152–319. Halo along the row through the centre, going to the right: 100 px 162, 200 px 52, 300 px 15, 400 px 2, 470 px 0 (luminance 0–255). It is soft and neutral white; with the flare the picture mean is 32.5/255 against 11 at the end.
- The logo body at the flare reads 129/255 and 156/255 (measured on a 50 × 80 px patch of the lower body, 1160–1240 × 420–470 of the frame; 49/255 just before, 224, 245). This grey is mostly the sweep's lit band and the Glows' bloom on the logo, not the CC Composite fill: at that moment Opacity is only 0–25 % (0 % key at 5:18, 100 % at 6:22, so the fill's share is about 0–25 % across 5:18–5:26 with linear keys; the viewer readout is 5:17 and the red playhead sits near 5:20–5:21, where linear Opacity is only about 0–6 %; the viewer lags the panels), which can add at most about 60/255. A build should reach about 130–155/255 on the body at the flare, with the fill's own contribution small, and be solid white (about 245) by 6:17–6:22. Peak area ≥ 250/255 was 5404 px and 5139 (about 1.0 % of the picture) and falls to 2005, 337, 66, 6 px (kept frames are about 10 source-video frames apart; that is recording spacing, not a speed — the keys give the speed): the blob has gone by the time the fill is at about 80 %.
- Coloured fragments: before the flare, the fragments of outline are white, pink-purple and orange, caused by the sweep colours and angles from 02-multi-colour-edge-lines-converging, not set here. They run along the logo's own edges, a different arc each (the right-hand crescent last). Colours are a wide-gamut recording, take as hue only.
- The picture's top-left to bottom-right: ground has a slightly lighter patch near the logo from the Glow radius 1000 haze (see 03-stacked-glow-on-outline, radii 50, 165, 480, 1000 on a 1920 × 1080 comp with a logo about 52 % of the picture height).
- Which objects carry the effect: one layer. Every sweep, glow and the composite act on that one logo. No second layer.
- The finished example at the very start of the video (0:00–0:28, e.g.) is a different, pre-made project: a white wordmark with a swoosh, the same kind of build: pink, orange and white outline blooms, a white-hot swell, a solid white logo with a fading halo and then plain white on black. In that picture the logo is about 29.6 % of the picture width (x 675–1244 of 1920) and 27.4 % of its height (y 392–688 of 1080) at the end. It is a different shape and a different size, with a longer reveal than the build; do not read its size as this tutorial's scale value. It is a reference for the beat, not for the values.
- The tutorial also plays the saved stack on the same silhouette logo at 0:57–1:05 (motion, settles): the same look as the preview here, in a different panel layout.

timing and easing: (comp 30 fps; times written seconds:frames as the comp's time display shows them)
- Opacity check (shown): at 5:26 the panel reads 23.5 %, which a straight line from 0 % at 5:18 (frame 168) to 100 % at 6:22 (frame 202) gives exactly (8/34), so the 5:18 key is confirmed.
- Opacity: 0 % at 5:18 (key read on the ruler at x 1090, 168 frames by the ruler's 1.84 px per frame between the 5:02 and 6:22 keys; ± 1 frame), 100 % at 6:22 (34 frames, 1.1 s). Across the flare (5:18–5:26) the fade is therefore about 0–25 % up if linear (inferred); it is about 0–6 %. The first positions, 5:02 and 6:06, were slid later (shown vs).
- CC Light Sweep Width: 79 at 5:02, 240 at 5:20, 0 at 6:22 (shown).
- CC Light Sweep 2 and 3 Width: 79 at 5:02, 0 at 6:06 (shown).
- CC Light Sweep Edge Intensity: 90 at 5:02, 215 at 5:20, held after (shown).
- CC Light Sweep Sweep Intensity: 0 at 5:02, 18 at 5:26, 0 at 6:22 (shown).
- Scale: 100 % at 0, 75.7 % at 5:02, held afterwards (shown). This means the logo drifts slowly smaller over the first 5 s, so the final size is reached just as the outline and flare begin. The preview shows it hold at its end size from 6:22 on.
- All key icons for these properties are plain diamonds in the timeline, so linear is inferred; no ease is said or shown for them. The Direction keys on the three sweeps (earlier technique) carry eases; not touched here.
- The preview runs from the comp start; the time display stays frozen at 0:00:00:00 while it plays. The viewer picture changes between the kept frames, so it plays. Speed: take it from the keys above, not the recording (the playback is about real time, since the clean logo arrives about 6.7 s after the black first frame, matching 6:22, but this is inferred).

variations: The author says the values are "up to you" for the opacity and intensity keys, and that the second opacity key may be moved later for a delayed fill. The author also says Sweep Intensity "don't overdo it". The first demonstration showed a bright rim from Sweep Intensity at ~16–21; the author kept 18 as the key peak. (said)
pitfalls: The sweep Width must be 0 by the end or the outline glow stays behind the solid logo (said, in other words: zero width removes the glow). Don't push Sweep Intensity too far (said).
build notes:
- Effect properties as After Effects shows them: CC Composite has Opacity, Composite Original (In front / Behind) and RGB Only. CC Light Sweep has Center, Direction, Shape, Width, Sweep Intensity, Edge Intensity, Edge Thickness, Light Color, Light Reception. (match names not given; look up)
- Add CC Composite last in the stack (below the glows). Set the keys in the table above, by script: Opacity at 5:18 = 0 and 6:22 = 100; sweep 1 Width at 5:02 = 79, 5:20 = 240, 6:22 = 0; sweeps 2 and 3 Width 79 at 5:02, 0 at 6:06; Edge Intensity 90 at 5:02, 215 at 5:20; Sweep Intensity 0, 18, 0 at 5:02, 5:26, 6:22; Scale 100 at 0, 75.7 at 5:02. Frame numbers in a 30 fps comp: 5:02 = frame 152, 5:18 = 168, 5:20 = 170, 5:26 = 176, 6:06 = 186, 6:22 = 202.
- Hand work: nothing special; the author slid keys with the mouse. Pixel-valued effects are scaled for a 1920 × 1080 comp with a logo about 52 % of the picture's height; scale Glow radii with the logo size in other comps.
unknowns: Whether Composite Original and RGB Only were left at their defaults or changed (only the values are shown). Whether the logo's Fill colour was white or pure white at the end (the end logo reads 255). The first two earlier keys on the sweeps (0 s and about 1:17) come from earlier techniques. The Scale key's ease. How long the preview takes in real time on the author's machine (the 7 s of recording matches the comp's 6:22 but is not measured against the display). Clean still of the end state: (same crop 720,116,960,540, no handles or mouse, holds at least); the frames carry orange layer handles and must not be used.

## Swap the logo or text inside a finished glow-reveal setup
id: 06-swap-logo-or-text-procedurally
revision: 220eebe5
job: introduce-tool; support: light-the-hero
status: proven (accepted 2026-11-26)
what it does for a beat: When a glowing outline-and-flash logo reveal is already built on a pre-composed logo, this reuses it for another mark or a word. Replace the artwork inside the pre-comp and the whole animation carries over unchanged.
what it looks like: A white mark (first a swoosh-and-lettering logo, then the word HELLO in a heavy geometric sans) is traced by a thin pink/orange/white glowing outline, floods briefly to a soft white bloom, and settles as a crisp white shape on black, centred.
ingredients:
- Pre-composed logo layer in the main comp, already carrying the reveal stack: Fill, three CC Light Sweep, four Glow, CC Composite — stock; Effect menu (stack shown). Built in earlier recipes of this video (ids in layout); not rebuilt here.
- Fill — stock; Effect > Generate > Fill (found in Effects & Presets under Generate)
- New artwork: a dark logo image on transparency (3840×2160 px file), or a Text layer — built-in
steps:
1. In the main comp, open the pre-comp that holds the logo (its tab sits beside the main comp's tab). Starting state: one layer, the old logo, with a Fill effect (white swatch, opacity 100 %) and its eye box already blank, so the viewer is black. (shown; the old layer is therefore hidden, not deleted, and the author does not touch its eye in this technique)
2. Drag the new logo image (dark artwork on transparency, 3840×2160 px, shown in the Project panel) from the Project panel into the pre-comp, above the old layer. (said "drag it over here"; shown, new layer 1)
3. Scale the new layer down. (said "scale this down")
   - Scale: 100 % at first (shown, only hairline edges visible), 21.1 % while dragging (shown), landed at 21.0 % linked (shown).
   - The image is 3840 px wide in a 1920 px comp, so 21 % puts the mark at about 804 comp px wide, about 41 % of the pre-comp's picture width (measured : 397 of 960 px). The size is the author's choice (inferred); this is the figure to aim at in the pre-comp. The main comp then shows it smaller, see layout.
4. Add Fill to the new layer: search "fil" in Effects & Presets, apply Fill from the Generate group (said "apply fill effect"; search and result shown; applying by double-click or drag is inferred). The dark image is invisible on black until this is done (shown).
   - Color: white, FFFFFF (shown, colour dialog open; viewer shows the mark solid white). The author spends the longest here, see longest on.
   - Fill Mask None, Opacity 100 % (shown).
5. Go to the start of the main comp and play a preview (said "press play"; that it is a RAM preview is inferred from the comp's time display staying at 0:00:00:00 while the viewer's readout advances). Every move of the reveal now runs on the new shape. (shown)
6. For text instead, in the same pre-comp (shown):
   - Text tool active, a new text layer reading HELLO (typed text shown; the typing itself is not on a kept frame), layer 1, above the image layer (shown).
   - Character panel: Montserrat, Black, 185 px, leading 131 px, tracking 0, white fill (shown, HELLO layer selected). An earlier read of 100 px was a different selection.
   - Centre it: Align panel, Align Layers to: Composition, click the vertical-centre button (shown, cursor on it); horizontal centring is inferred, since the word sits centred (measured).
   - The image layer (layer 2) keeps Scale 21.0 % and an empty eye box, and so does the old logo (layer 3) (shown). Whether the image layer's eye was switched off by the author is not shown on a kept frame.
   - Play the main comp again (shown).
layout: Viewer picture = 960×540 px at x 719, y 116 in the 1920×1080 frame (the whole 16:9 comp, calibrated on the picture's borders). Two views exist and differ in size.
- Pre-comp viewer (where the author works): mark 397 of 960 px = 41 % of the width; HELLO 323 of 960 px = 33.6 % of the width (cap height about 65 viewer px, about 130 comp px at 185 px type). Measured.
- Main comp (the result): mark 300 × about 155–160 px of 960 × 540 = 31 % of the width, 29 % of the height; HELLO 243 × 51 px = 25.3 % of the width, 9.4 % of the height (cap height). Both centred within 0.5 % of the picture centre. Measured. The ratio main ÷ pre-comp is about 0.75 both times (0.31/0.41, 0.253/0.336). It comes from the pre-comp layer's own scale-down key, 100 % to 75.7 % over 5 s 02 (recipe 05-fill-reveal-with-composite-and-highlight, step 7; held from then on). So to reach the result sizes either size the artwork in the pre-comp at the pre-comp figures and keep that key, or size it at the main-comp figures and leave the key out. Do not do both.
- 9:16 build: HELLO about 25 % of the frame width at rest, mark about 31 % of the frame width at rest (main-comp view). In 16:9 the HELLO is 45 % of the picture height wide.
- Reveal stack on the pre-comp layer in the main comp (shown): Fill, three CC Light Sweep, four Glow, CC Composite. Figures needed here, from earlier recipes: Glow 1–4 each Threshold 24 %, Intensity 1.3, radii 50 / 165 / 480 / 1000 (03-stacked-glow-on-outline); CC Light Sweep Width keys 0 → 79 → 240 and direction keys over 5 s 02 (02-multi-colour-edge-lines-converging, 04-animated-light-sweep-width-reveal); CC Composite fade of the solid, Edge Intensity 90 → 215, Sweep Intensity 0 → 18 → 0 (05-fill-reveal-with-composite-and-highlight). Without that stack the new artwork is only a white shape.
- Look at the result: thin pink / orange / white outline slivers glow round the shape, swell to a soft white bloom about twice the mark's height peaking at about comp 5:24 (viewer readout), then settle by about 6:16 to a crisp flat white shape on black, no shadow, no outline at rest. A faint pink haze shows only while glowing. Direction of the first outline contact is not confirmed: played frames at comp 2:21 and 2:29 show the swoosh's left tip lit while only the right half of the lettering is lit, and the sweep seems to loop inside the preview.
- Which object carries the effect: the whole pre-comp layer, so the mark and the word get the same stack, one object each.
timing and easing: Comp is 30 fps; the timeline display stays at 0:00:00:00 during the preview, so times here are the viewer's own readout. Logo preview : readout 2:29, 3:27, 4:18, 5:24 (white bloom peak), 6:16 (settled), 7:29. Word preview : 0:09, 1:15, 2:17, 3:21, 5:19, 6:21. The reveal settles at about 6 s comp time for both. Keys and eases were built earlier (see recipes above); none is changed here. The recording's playback speed is not known.
variations: Any logo image works (said "whatever logo you have"); text works too (said). Nothing else given.
pitfalls: At 100 % the image is far too large and shows only hairline edges (shown). A dark image on black is invisible until Fill is applied (shown). The narrator names no other warnings.
build notes: In the pre-comp, add the new footage layer, set Scale, add Fill (ADBE Fill) Color white. For text: `comp.layers.addText("HELLO")`, font Montserrat Black, size 185 px, white fill, then centre it in the comp (anchor and position, or Align). Leave the old layer where it is, with its eye off. Keep the main comp's reveal stack and its 100 → 75.7 % scale key as is; compare on the main-comp view.
unknowns: Colour of the main comp layer's own first Fill (not part of this technique, left unchanged; see recipe 02); text tracking beyond 0 as shown; how the text was typed; whether the image layer's eye was switched off by the author; the preview's real playback speed; the menu path to Fill (taken from the search result).

Report: second result window (word reveal) start=619.7 end=626.2 animated crop=719,116,960,540 frame=: the reveal plays is the settled clean frame (end layout only).

## Counter driven by one slider on a control null
id: 01-value-driven-counter
revision: bec7b246
job: land-number
status: proven (accepted 2026-11-21)
what it does for a beat: A stat that counts up (or down) to a figure, so a number lands with weight. The same slider later drives a ring (02-ring-fills-to-value) and bars (03-bars-grow-to-values), so one keyframed value moves the number and its graphic together.
what it looks like: A large heavy white number on a flat near-black ground counts from 0% to 83% in whole steps, sitting left of centre beside a heading and a short paragraph.
ingredients:
- Null Object — built-in; Layer > New > Null Object (inferred: the menu is not on screen)
- Slider Control — built-in; Effect > Expression Controls > Slider Control (said "expression controls"; menu not on screen, path inferred)
- Text layer with an expression on Source Text — built-in
steps:
1. Make a text layer and type any placeholder word; it will be replaced by the number (said; shown, a white placeholder word left of centre)
   - Paragraph: left-aligned (shown by the picture: the number's left edge holds at 22.4–22.6 % of the width for "2%", "14%" and "83%", cuts at 92.2, and it grows to the right as digits are added)
   - Font: Montserrat, Black style, 111 px, white (shown, Character panel; inferred to be the text layer's settings since the panel keeps the last text style; the measured digit height agrees, see layout)
2. Add a null object and apply a Slider Control to it (said; shown : null layer with "Slider Control", Slider 0.00)
3. Rename the Slider Control effect to a short value name with a number; we call it `Value 1` (said; shown with the video's own name being typed)
4. On the text layer, Alt-click the Source Text stopwatch to add an expression (said "alt click"), then drag the expression pick whip onto the null's Slider (said "pick whip"; the word "parent" in the narration means this pick-whip link, not layer parenting)
   - Resulting expression: `thisComp.layer("<null name>").effect("Value 1")("Slider")` (shown, with the video's own layer and effect names)
5. Keyframe the Slider from a start figure to the end figure (said)
   - Slider at 0:00: 0 (shown, time 0:00:00:00, Slider 0.00, key at 0:00)
   - Slider at 3:00: 83 (shown, time 0:00:03:00, Slider 83.00)
   - Interpolation: linear (shown : diamond key icons; confirmed by value: 64.56 at 2:08, which is exactly 83 × 56/72)
6. Wrap the expression in `Math.round( …)` so the text shows whole numbers instead of a long decimal (said; before: shows the long decimal; after: shown)
   - Expression: `Math.round(thisComp.layer("<null name>").effect("Value 1")("Slider"))` (shown)
7. Optional prefix: put a quoted symbol and `+` at the start of the expression (said; shown with `"$" + Math.round(…)`)
8. Optional suffix: add `+` and a quoted symbol at the end (said; shown with `Math.round(…) + "%"`). The finished counter uses the suffix only: `Math.round(thisComp.layer("<null name>").effect("Value 1")("Slider")) + "%"` (shown; the prefix is gone, result frame shows "83%" with no "$")
layout: Comp 1920×1080 (shown: in the same project's bar comp a layer at Position 499.9,671.0, sits at 26.1 % and 62.1 % of the picture; the 83.6 % viewer picture measures 2567×1444 screen px, a 1.6 display scale). Measured on the result frame (picture crop 531,193,2567,1444): the text is left-aligned with its left edge fixed at about 22.4 % of the picture width at every value; the finished "83%" spans 22.6–35.0 % (centre about 28.8 %), "2%" spans 22.4–31.2 % and 46.2–53.7 % of the height (digit height 7.5 % of the picture height, centred on the middle line) — measured. Digits pure white; ground flat RGB about 26,26,32 corner to corner, no vignette or grain (measured). The condensed all-caps heading (about 49.9–67.7 % of the width, 39.4–47.4 % of the height, pale blue-white) and the three-line paragraph below it are already in the example comp before the tip starts and are not built here; in the preview they type on during the count. They are dressing from the finished example only. Motion: only the value changes; the left edge stays put and the figure extends rightward as digits are added; no move or scale.
timing and easing: Slider keys 0 at 0:00 and 83 at 3:00, linear (shown). Comp time base 23.976 fps (shown, timecode sub-label). Do not time the count against the recording: the preview plays near real time but not exactly.
variations: Count down instead of up by keying a high start and a low end (said). Prefix or suffix symbol of choice (said; "$" and "%" shown).
pitfalls: Without rounding the source text shows the slider's full decimal, e.g. 49.5694444… (said; shown).
build notes: Null: `comp.layers.addNull()`. Effect: match name `ADBE Slider Control`, its value property `ADBE Slider Control-0001` (displayed "Slider"); set the effect's `name` to `Value 1`. Text: `layer.property("ADBE Text Properties").property("ADBE Text Document").expression = 'Math.round(thisComp.layer("Controls").effect("Value 1")("Slider")) + "%"'` (use the null's actual name). Keys with `setValueAtTime(0,0)` and `setValueAtTime(3.003,83)` (3:00 at 23.976 fps), linear interpolation. Nothing here needs the interface.
unknowns: The text layer's anchor and position in pixels (left edge at about 431 px of 1920 from the measured share); comp duration; colour of the ground as typed (only rendered colour measured); whether the heading's type-on is keyframes or a preset.

## Slider-driven minutes:seconds countdown timer
id: 01-slider-driven-countdown-timer-expression
revision: aac50b01
job: show-time; support: land-number
status: proven (accepted 2026-11-26)
variant of: 01-value-driven-counter
differs: Shared: a Slider Control keyed between two values, and a text layer's Source Text expression that reads the slider through `Math.round(...)` so the text shows whole numbers (parent steps 2 to 6), with linear keys (the parent shows them linear, here linear is inferred), Montserrat Black on white, and a count that changes only the digits. Differences: here the Slider Control sits on the text layer itself and the expression reads `effect("Slider Control")("Slider")`; in the parent it sits on a separate null object, is renamed `Value 1` and is linked by pick-whip (parent steps 2 to 4). Here the expression splits the rounded value into minutes and seconds with an `addZero` helper and joins them as `MM:SS`; in the parent it adds only a `"%"` suffix (or a `"$"` prefix) to the number (parent steps 7 and 8). Here the keys run 60 at the first frame to 0 at the last frame of a, 30 fps comp, a countdown that reads as a clock; in the parent they run 0 at 0:00 to 83 at 3:00 on a 23.976 fps time base, counting up (the parent lists counting down only as a variation). Here the project's Expressions Engine is switched to Legacy ExtendScript to clear an expression error (step 6); the parent has no such step. Here the text is 200 px and centred in the comp with the Align panel; in the parent it is 111 px and left-aligned, its left edge fixed at about 22.4 % of the width.
what it does for a beat: Put a live countdown clock (MM:SS) on screen when a scene needs a timer, a deadline or a ticking tension beat. Only one number is keyed, so the length is changed by editing two key values.
what it looks like: A heavy, wide, rounded white sans-serif "MM:SS" sits dead centre on a black frame and ticks down once a second from 01:00 to 00:00, always with two digits each side of the colon.

ingredients:
- Text layer (Type tool) — built-in; Type tool in the toolbar (shown)
- Slider Control — stock; Effects & Presets, searched "slider", sits under Expression Controls (shown)
- Source Text expression — built-in; Text > Source Text, alt/option-click the stopwatch (said); expression text from the pinned comment
- Align panel — built-in; Align Layers to: Composition (shown)
- Project Settings > Expressions > Expressions Engine — built-in; File > Project Settings (shown)

steps:
1. Start from an empty comp, 1920x1080, 30 fps, 1 minute long (one minute said; 30 fps shown in the time display; height 1080 px read from the on-screen text of the composition-settings dialog in the timeline, the dialog frame itself not viewed by me; width 1920 inferred from the 16:9 picture). Black background (shown).
2. Choose the Type tool, click in the viewer, type a single character "0", then click away to commit the layer (said; result shown : white bold "0").
   - Fill: white (shown)
   - Font: Montserrat, style Black (shown, Character panel)
   - Size 200 px, leading 160 px, tracking: Metrics / 0, scale 100 % / 100 %, baseline shift 0 px (shown)
   - Fill: white (also the swatch in the Character panel)
3. Add Slider Control to that layer: search "slider" in Effects & Presets and apply it (said; shown). Slider starts at 0.00 (shown).
4. Open the layer's Text group, alt/option-click the stopwatch beside Source Text to open an expression (said; stopwatch shown "Expression: Source Text").
5. Paste the author's expression (said (pinned comment); text on screen):
   ```
   slider = Math.round(effect("Slider Control")("Slider"))  
       
   sec = slider%60 
   min = Math.floor(slider/60) 

   function addZero(n){ if (n<10) return "0" + n else return n } 

   addZero(min) + ":" + addZero(sec)
   ```
   - What it does (inferred from the code): slider is rounded to whole seconds, minutes = whole, seconds = remainder, each padded to two digits, joined by a colon.
6. A warning bar "This project contains an expression error" appears after the paste (shown). Fix: File > Project Settings (shown; the narrator names the dialog), Expressions tab, set Expressions Engine from JavaScript to Legacy ExtendScript, click OK (dropdown open with both entries shown; the choice is said, the landing is not on a frame I cited). After it the text reads 00:00 (shown).
   - Expressions Engine: Legacy ExtendScript (said)
7. Centre the text: select the layer and in Align set Align Layers to Composition (said "align into the middle"; panel shown). The text is already horizontally centred (block 843–1183, centre 1013 against comp centre 1012); only the vertical move is evidenced (block centre y 383 → 402, the comp's centre). Which button was clicked is not seen; the vertical-centre button is inferred.
8. Check the comp is long enough for the countdown (said). Here the comp is (said; the ruler runs 0 to 1:00).
9. Go to time 0, create a keyframe on Slider (said) and type 60 (said: values are in seconds, 60 = one minute, 120 = two). The stopwatch icon is visible but the click itself is not seen (inferred). Press U to reveal the keyframes (said). Key shown at the start (diamond at left edge of the timeline).
   - Slider at 0:00: 60.00 (shown)
10. Move to the last frame of the comp (0:00:59:29 shown) and set Slider to 0 (said); a second key appears at the right end (shown). The linear / default interpolation is not changed (inferred; no ease is touched).
   - Slider at end: 0.00 (said; value 0.00 shown in the timeline "New values")
11. Play: the clock counts 01:00 down to 00:00 (said). Frames showing it playing: (00:59), (00:57), (00:55).

layout: 
- Text block width about 30% of the picture width (measured : 434 of 1439 px), digit height about 13.6% of the picture height (110 of 811 px); at 1920x1080 that is roughly 580 px wide and 147 px tall digits (inferred from those shares); this ties to the 200 px Montserrat Black setting, whose digits are about 0.7 em. Centred both ways, block centre at 50% / 50% (measured). Digits are tabular enough that the block width is the same at 00:57 and 00:59 within a pixel or two (vs).
- Colon is the same weight as the digits and sits slightly closer to the right pair; characters are tightly spaced (the digits nearly touch) (shown).
- Flat white (255) on flat black, no shadow, glow, grain or background shading (shown).
- The result is the author's own build: the same layer as built in the steps, not a separate finished file. The Align step moved the block upward-to-centre (it sits near y 47% before step 7, and at 50% after).
- Motion: only the digits change; nothing slides or fades. Value drops one whole second each comp second (slider 60 over 59:29 → about 1 per second). Linear key interpolation is inferred.

timing and easing: Two keys on Slider: 60 at the first frame, 0 at the last frame of a comp at 30 fps. No easing given. One displayed second per comp second (inferred from the two keys and the rounding).
variations: Slider values are in seconds, so another length is just a different start value (said: 120 = two minutes); keep the comp at least as long as the countdown (said).
pitfalls: If the expression errors, switch the Expressions Engine to Legacy ExtendScript (said); the code's one-line `if ... else` without a semicolon is the likely cause (inferred, see extras). Make the comp long enough for the countdown (said).
build notes: Create a text layer ("0"), add ADBE Slider Control (effect name "Slider Control", property "Slider"), set sourceText.expression to the pasted code (quote it exactly). Set project expressions engine to Legacy ExtendScript by hand (File > Project Settings > Expressions; scripting: app.project.expressionEngine = "extendscript" is inferred, check on build). Keyframe the Slider: setValueAtTime(0, 60) and setValueAtTime(compDuration - 1/30, 0) (inferred end key frame). Centre with the Align panel (Composition), which works from the layer bounds. On screen the anchor sits at the bottom-centre of the text, about the baseline (: anchor y 424 under digits spanning 343–424); nothing on screen sets a position value, so do not assume the anchor is at the text's middle. Text: Montserrat Black 200 px, leading 160 px, tracking 0.
unknowns: exact comp dimensions beyond the 1080 px height and 30 fps read in the timeline's Changed list (width 1920 inferred from the 16:9 picture); which Align button was clicked (only the vertical move is evidenced); whether keys were linear (default assumed); the preview ran slower than real time (about 70 comp frames across 5.2 s of recording), so no speed is taken from the video; how the end key was reached beyond the timecode 0:00:59:29 shown.

## Retyped number that counts up over a covered screenshot figure
id: 03-counting-number-over-covered-text
revision: 9b01a755
job: land-number; support: show-real-screen
status: proven (accepted 2026-11-28)
variant of: 01-value-driven-counter
differs: Shared: a slider keyed from 0 up to a figure drives the figure shown in a text layer, with Slider Control and Source Text as in the parent's steps 2 to 6 (parent keys 0 at 0:00 to 83 at 3:00, shown); this recipe's Source Text expression `Math.round(effect("Slider Control")("Slider"))` is our own and inferred, the same rounding the parent wraps in step 6. Differences: here the Slider Control sits on the number text layer itself (Effect Controls shown), where in the parent it sits on a separate null that the text layer's expression reaches with a pick whip (parent steps 2 and 4); here the slider ends at 660 (inferred) over 186 frames at 60 fps (3:06), where the parent ends at 83 over 3:00 at 23.976 fps (parent timing line); here the number is centred (shown), where the parent's is left-aligned and grows rightward (parent step 1); here the unit "M" is a separate duplicated text layer placed 29 px right of the number, where the parent adds its "%" inside the expression (parent step 8); here thousands commas are added by our inferred replace() call, and the parent has no comma step; here the figure is typed over a cover rectangle that hides the screenshot's old figure and Deep Glow 2 is added to the number and the "M", where the parent's number sits on a flat ground with no cover and no glow (parent what it looks like). The parent also has the slider reused for a ring and bars (parent line), which this recipe does not do.
what it does for a beat: Use it when a screenshot of a profile or dashboard has a figure (followers, views, sales) that should tick up from zero while the rest of the screenshot stays put.
what it looks like: On a near-black social-profile screenshot, the original follower figure is gone. A new white figure in the same font and size counts up, sits next to a separate "M" and the word "followers", and gives off a faint soft haze.

ingredients:
- Shape layer with Rectangle tool — built-in; rectangle tool in the toolbar (shown)
- Text layer, Roboto Regular — built-in; Character panel, font search "robo" (shown)
- Slider Control — built-in; Effect Controls on the number layer (shown)
- Counter preset from a downloaded pack, in Effects & Presets under a folder of simple counter presets — paid/third-party; the video shows its Slider Control appearing but never its code (shown). Our stand-in is an expression (see unknowns and build notes).
- Deep Glow 2 — paid; Effect menu / Effects & Presets (shown)

steps:
1. Cover the old figure: draw a rectangle shape layer over it and fill it with the same near-black as the screenshot's background so it reads as part of the picture (said; shape drawn shown). Exact fill value is not shown; see unknowns.
   - The old figure must be fully covered, including the area the new text will sit on (inferred).
2. Type the new number with the Text tool, put it where the old one was and match its look (said; shown).
   - Font: Roboto, style Regular (shown; the narrator says Roboto)
   - Size: 36 px (shown)
   - Scale: 72 % both axes (shown)
   - Position: 907, 143.5 after nudging against guides (shown; guides said, not seen in the frame)
   - The text is typed as one layer reading "660M" (layer name and viewer line, shown; per the round-1 check). It is split later in step 5. The viewer is zoomed to 200 % and 400 % during this step (shown).
   - Paragraph alignment: centred (shown : centre button lit). This is why the number grows both ways while counting (inferred from the frames: the digits stay centred on the same x).
3. Font match: the narrator says to switch to Roboto, if unsure which font the screenshot uses, to look it up on a font-identifier site; guides are then added (said). The author clicks the cover layer's eye in this stretch (shown, cursor on it); that it is a compare-against-neighbours check is inferred.
4. Add the counter. In Effects & Presets the author opens a counter-preset folder and applies one he calls the basic counter; the list has "1. Basic Commas" highlighted, so which entry went on is not certain (said; shown). The effect that appears in Effect Controls is a Slider Control with value 0.00 (shown). The preset's text-changing code is never shown.
5. Duplicate the "660M" text layer (said; menu path inferred). In the duplicate, delete the digits so it reads only "M"; in the original, delete the "M" so it reads only the digits (shown : layers "M" over "660"; the deletions themselves are inferred from the names). The "M" layer sits at about x 906.8 (timeline value at 3:35.4, shown in the timeline's Changed line); the number layer starts at the same place.
6. Key the slider. Reveal the Slider keyframes on the number layer: first key at comp time 0:00 holds 0.00 (shown); second key is at 0:03:06 (186 frames, 3.1 s at 60 fps) (shown, playhead on the key). The preset had 100 as its end value (shown Effect Controls 100.00); the author types 66… into the end key's field (shown "66" being typed; the final typed digits are not caught). The counter ends on 660: the layer reads 660 and the slider is 594.39 at 2:46 and heading there (shown). (inferred end value 660)
   - Slider at 0:00: 0.00 (shown)
   - Slider at 3:06: 660 (inferred)
   - After the split, the number layer is moved right: Position 906.8 -> 922.8, 143.5 (shown, Properties "660", comp time 2:46).
   - The "M" layer is then moved right from 906.8 to 951.8, 143.5 (shown, Properties "M", Position 951.8 / 143.5, Roboto Regular 36 px, scale 72 %). This opens the gap between the number and the "M": the two centres end 29 comp px apart (922.8 vs 951.8), matching the viewer gap. The number layer stays at 922.8 (shown).
7. Add Deep Glow 2 to the layers and lower it from its defaults so it does not blind (said). Defaults on first apply: Radius 1000, Exposure 1.00 (shown in the timeline's New values line at 3:47.4; the panel shows Radius 50.00, Exposure 0.00 mid-edit).
   - Glow Mode: Exponential (shown)
   - Blend Mode: Screen (shown)
   - Radius: 173 (shown, Effect Controls on the "M" layer)
   - Exposure: 0.03 (shown)
   - Source Opacity: 100 % (shown)
   - Effect is present on both the "M" layer and the number layer (fx badge on both, shown). Values on the number layer's own copy are not read; presumably the same (inferred).
8. Play a preview: the figure runs from 0 up through 204 at comp time 1:04 (frame 64) and 451 at comp 2:06 (frame 126) (shown; the viewer clock reads 1:02 and lags the timeline's 1:04).

layout: All measured (viewer at 200 %; 1 viewer pixel = ½ comp pixel; the picture here is a cropped part of the comp, not the whole).
- Digits of "451": cap height 37 px in the 200 % viewer, about 18.5 comp px (measured), the same as the neighbouring "3,912" digits (470–507 viewer px). The comp size is not shown, so no share of the comp is given; the number is matched to the screenshot (project panel reads 1572 x 928, shown), so build the cap height as the screenshot's own digit height (about 2 % of the screenshot's height if it sits at 100 %, inferred).
- "451" is 74 px wide; "451 M" together is 133 px wide, about 64 % of the width of the word "followers" next to it (207 px) (measured).
- Gap between the number and the "M" about 31 px; between "M" and "followers" about 29 px (measured). With a single-digit value "0" the gap to "M" widens (the number is centred, not right-aligned; shown versus).
- Colour: new figure bright white; "posts" and "followers" are the screenshot's own greyer text (shown).
- Glow: a soft white haze around the number and "M", plainly visible, not faint (measured, crop 520,380,840,210, grey level 0-255 of the dark ground in a column band over the digits "451", viewer 200 %, cap height 37 viewer px = about 18.5 comp px). The ground is 0 away from the glyphs; the lift is about 39/255 at 10 px (0.27 cap heights) above the digit tops, about 22/255 at 33 px (0.9 cap heights), about 8-9/255 at 2 cap heights below the baseline, and about 8/255 at 2.4 cap heights above (measured, matches the proof review's 39/20/8). Below the baseline it reads about 40 at the baseline, 32 at 0.3 cap heights, 19 at 0.9, 9 at 2 (measured). Aim for the ground lifted by about 35-40/255 at a quarter of a cap height from the glyphs, about 20/255 at one cap height, under 10/255 by 2-2.5 cap heights. It was set at Radius 173 with Exposure 0.03 for text at 72 % scale of 36 px; scale the radius with the text size. It lights the word "followers" a little, but not the other lines.
- Everything else (avatar, buttons, name, bio) is the screenshot and does not change in this technique. In the Follow button is shrunk and it is full size: it is animating in this window, from a separate earlier animation in the video, not this technique. The result crop below leaves it out.
- Cover shape: near-black, same as the screenshot ground; no visible edge or shadow.
- The result shows the build the author just made (same text, same layers), not a separate finished file.

timing and easing: Two keys on the slider, 0:00 and 3:06 (186 frames). Played values, the target a build must hit: 0 at frame 0, 204 at frame 64, 451 at frame 126, 594.39 at frame 166 (shown). As shares of the 660 end value that is 30.9 %, 68.3 % and 90.1 %, against time shares of 34.4 %, 67.7 % and 89.2 %: almost linear, only a little late at the start. Units a frame: 3.2, 4.0, 3.6 over the three segments; average 3.55. Easing handles are not shown; inferred fit: first key leaves at speed 0 with influence about 15 %, last key arrives at about 0.75 x the average speed (about 2.7 units a frame) with influence about 30 %; this computes to 200, 450 and 599 at frames 64, 126, 166 (our own calculation, not shown). Do not use 33 % at zero speed on both keys: that read 27.5 %, 75.4 % and 96.7 % in a build. Preview speed was about real time (measured), but a recording preview can differ, so the target is the comp-time readings above.

variations: The author says other presets in the pack cover commas, dollars, decimals and percentage growth, so the same set-up gives those displays (said; folder names shown). A unit symbol goes on a duplicated text layer.

pitfalls: Match the font, size and position to the old figure, or the cover shows (said). Lower Deep Glow from its defaults (said). The cover must be the ground's colour so it does not show as a shape (said).


build notes: No preset is available; the narrator's counter is replaced by our own expression. On the number text layer add Effect > Expression Controls > Slider Control, key its Slider 0 at 0 s and 660 at 3.1 s (186 frames at 60 fps), and put on Source Text: `Math.round(effect("Slider Control")("Slider")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")` (our own, inferred; the preset's code is not shown). Set the number layer's paragraph to centred. Duplicate for "M"; number layer Position 922.8, 143.5, M layer Position 951.8, 143.5 (both shown). Add Deep Glow 2 (Glow Mode Exponential, Blend Screen, Radius 173, Exposure 0.03) to both layers. Layer order from the top: "M", number, cover shape, screenshots (shown). Ease: first key Out speed 0 influence 15 %, last key In speed about 2.7 units/frame influence 30 % (inferred), then check 204 / 451 / 594 at frames 64 / 126 / 166. Hand-only: applying the paid plugin and picking its start values.

unknowns:
- The preset's code and exactly which entry was applied.
- The cover's fill value (typed in the colour dialog; not shown).
- The final typed digits of the end key (the field shows "66" being typed; 660 is read from the layer name).
- Deep Glow values on the number layer (only the "M" layer's panel is read; shows the number layer's copy mid-edit at 50 / 0.00).
- Exact order of the two nudges (number to 922.8 at about 2:46 in the timeline; M to 951.8 at 3:52.3); end positions are read on their own layers.
- The finished 660 state: the preview stops near 451 before the editor zooms out (shown), so the end of the count is not seen.

## Ring that fills to the counter's value
id: 02-ring-fills-to-value
revision: 05485478
job: land-number; support: show-proof, keep-it-alive
status: proven (accepted 2026-11-21)
what it does for a beat: A percentage stat shown as a donut that draws on to the same figure the number counts to, so the graphic and the number can never disagree. Builds on 01-value-driven-counter: it reuses that recipe's null and slider.
what it looks like: A thick yellow arc grows clockwise from twelve o'clock over a dim full ring until it covers 83 % of the circle, with the white counter centred in the ring's hole; with the optional wiggle the arc and the number keep drifting a few percent after they land.
ingredients:
- Everything from 01-value-driven-counter (null with a Slider Control renamed `Value 1`, keyed 0 → 83, and the counter text) — built-in
- Shape layer drawn with the Ellipse tool — built-in
- Trim Paths — built-in; shape layer Contents > Add > Trim Paths (said "add trim paths"; the Add menu is not seen landing, path inferred)
- wiggle() expression on the slider (optional) — built-in
steps:
1. Start from the 01 set-up: null with the value slider and the rounded counter text with a "%" suffix (said "the slider control that we created in our first technique"; shown : the null's slider and the text's `Math.round(…) + "%"` expression)
2. Draw a circle with the Ellipse tool on a new shape layer (said "any shape"; shown, Ellipse tool active, layer contents "Ellipse 1")
3. Turn the fill off, turn the stroke on, and make the stroke thick (said)
   - Fill: none (shown, toolbar Fill swatch struck through)
   - Stroke width: 100 px (shown, toolbar "100 px"; the narrator passes through other numbers while dragging, 100 is where it lands)
   - Line cap: left at the default Butt Cap (inferred: at 0 % the arc shows as a thin straight sliver, not a round dot)
4. Colour this ring a little lighter than the ground; it is the dim track (said "brighter or darker color than our background")
   - Stroke colour: #2A2733 (R42 G39 B51) (shown, Stroke Color dialog with Preview on; the ring in the viewer already shows the dim colour)
5. Nudge the counter about 19 px left so the landed "83%" centres in the ring, at the same height (not said; the move is not shown being made; measured: its left edge sits at 21.6 % of the width against 22.6 % in 01, and the landed "83%" centre is 27.8 % against the ring centre 28.0 %, where in 01 it was 28.8 %; shows the number in the ring's hole)
6. Duplicate the ring layer and give the copy the main colour (said)
   - Stroke colour of the copy: #FFC200 (R255 G194 B0) (shown, Stroke Color dialog; the copy is the upper layer)
   - Stacking: yellow copy on top, dim track under it, then the null and the counter text (shown)
7. Open the yellow copy's contents and add Trim Paths (said; shown, "Trim Paths 1" inside "Ellipse 1" with Start 0.0 %, End 100.0 %, Offset 0x+0.0°)
8. Alt-click the Trim Paths End stopwatch and pick-whip it to the 01 slider (said "parent it to the slider control"; the screen shows an expression link, not parenting)
   - End expression: `thisComp.layer("<null name>").effect("Value 1")("Slider")` (shown, with the video's own names; End reads 69.2 % while the slider reads 69.17)
   - Start 0 %, Offset 0° left as they are (shown); the arc grows clockwise from twelve o'clock (shown, result frame)
9. Optional: Alt-click the slider's own stopwatch and add a wiggle so the value keeps drifting after it lands (said; the narration's "all good stopwatch" is Alt-click)
   - Slider expression: `wiggle(2,5)` (shown; two wiggles a second, up to 5 units either way); the keyframes stay under it (shown, key icons at 0:00 and 3:00 with the expression)
layout: Measured on the result frame (picture crop 681,170,2240,1260): ring centre 28.0 % across, 49.9 % down; outer diameter 57.0 % of the picture height; band thickness 9.1 % of the picture height (= 100 px in a 1080-high comp, matching the stroke) — measured. So the ellipse path's own diameter is about 47.9 % of the height (about 515 px in the 1920×1080 comp). Counter digits 7.5 % of the picture height, same size and height as in 01, about 19 px further left (see step 5) — measured. The counter is left-aligned (see 01): only the landed "83%" looks centred in the ring (27.8 % across); every value starts at the same left edge, 21.6 % of the width ("69%" spans 21.6–34.2 %), so small values such as "1%" and "2%" sit left of the ring's centre during the count. Rendered colours: ground RGB 26,26,32; track 39,38,49 (agrees with typed #2A2733); arc 255,186,0 against the typed #FFC200 (a saturated colour from a screen recording; use the typed value). Both rings are the same size and position; the arc covers the track exactly where drawn. No shadows, glows, gradients or grain. The arc's tail stays at twelve o'clock; its head travels clockwise and stops at 83 % (about ten o'clock). The heading and paragraph to the right are the example comp's pre-existing dressing (see 01). With the wiggle on the landed value reads 80–86 % and the arc's head moves with it.
timing and easing: Slider keys at 0:00 and 3:00, end value 83 (shown landed as "83%"). By this point both keys are Easy Ease (hourglass icons, shown crop), not the linear keys of 01; the change is not shown being made. Influence 100 % in and out, speed 0, on both keys (inferred from values: that curve gives 69.12 at 1:16 and 70.86 at 1:17, the panels read 69.17, and 70.89, it gives 6.7 at 1:02 and 13.9 at 1:08, which fits the preview; default 33 % Easy Ease would give 48 at 1:16). Look: the count creeps for about a second, jumps from about 14 to 64 within about 6 comp frames mid-way, then settles slowly into 83. Wiggle: frequency 2 per second, amplitude 5 (shown).
variations: Any shape drawn with the shape tools can be used, not only a circle (said). Track colour can be lighter or darker than the ground (said). The wiggle is optional (said).
pitfalls: none given. (Inferred: the wiggle acts from frame 0, not only after the count lands, so near 0 % the number can briefly read negative and the arc's End clamps at 0.)
build notes: Shape layer: `comp.layers.addShape()`; Contents > `ADBE Vector Group` > `ADBE Vectors Group` > `ADBE Vector Shape - Ellipse` (Size [515,515], inferred), `ADBE Vector Graphic - Stroke` (Color, Stroke Width 100, Line Cap 1 = Butt), no fill. Duplicate the layer, set the copy's stroke to [1,0.761,0]; add `ADBE Vector Filter - Trim` to the copy's group and set `ADBE Vector Trim End` expression to the slider reference. AE's ellipse path starts at the top and runs clockwise, which gives the twelve-o'clock start with Offset 0. Ease both slider keys with `setTemporalEaseAtKey(k,[new KeyframeEase(0,100)],[new KeyframeEase(0,100)])` (100 % influence; a default Easy Ease is visibly softer). Wiggle: set the slider property's `expression = "wiggle(2,5)"`. Nothing needs the interface.
unknowns: Ellipse size as typed (only measured share); whether the 100 % influence was typed or came from a preset (only the curve is settled).

## Round-capped bars that grow to their own values
id: 03-bars-grow-to-values
revision: 19e03b63
job: compare; support: show-proof
status: proven (accepted 2026-11-21)
what it does for a beat: A comparison beat: several figures rise side by side, each to its own value, so the viewer reads which is biggest. Builds on 01-value-driven-counter (a null whose sliders hold the values) and 02-ring-fills-to-value (dim track under a coloured copy, Trim Paths End linked to a slider).
what it looks like: Thick yellow pill-ended bars rise from a common baseline inside dim full-height tracks of the same width, on a near-black ground with a percent scale at left, month labels below and a value above each bar. The build makes two bars (54 % and 64 %); the finished example plays twelve.
ingredients:
- Null with Slider Controls, one per bar, set up as in 01-value-driven-counter — built-in
- Shape layers drawn with the Pen tool — built-in
- Stroke Line Cap: Round Cap — built-in
- Trim Paths — built-in
steps:
1. In the chart comp, have a null with a Slider Control renamed `Value 1`, keyed from 0 to the first bar's figure, as in 01 (said "the value you've created"; shown : a null in this comp with "Value1", Slider 54.00 at 3:00, key at 0:00; the bar starts as a dot at 0, build preview)
   - Value 1: 0 at 0:00 → 54 at 3:00 (end value shown; start value inferred from the bar starting at 0 in the preview)
2. With the Pen tool, draw one straight vertical line from the baseline up to the top of the scale (said "a long, straight line"; shown, the line spans the 0 % row to the 100 % row, here already yellow). Draw it bottom first: Trim Paths End grows from the path's first point, and the bar grows upward (shown; the click order itself is inferred)
3. Set the stroke (said "round cap"; values shown)
   - Stroke Width: 35 (shown, landed; toolbar "35 px" also)
   - Line Cap: Round Cap (shown with the menu open on Round Cap; landed result shown as rounded ends)
   - Fill: none (shown, toolbar Fill struck through)
   - This first line is the dim track; colour about RGB 44,40,55 (#2C2837) (read from the Color swatch; near-grey, so little gamut error; agrees with the rendered 44,42,54)
4. Duplicate the line and give the copy the bar colour (said)
   - Stroke colour of the copy: #FFC600 (R255 G198 B0) (shown, Stroke Color dialog)
   - The copy sits above the track (inferred: Duplicate places it above, and the yellow covers the track)
5. Add Trim Paths to the yellow copy and link its End to the slider by Alt-clicking End's stopwatch and pick-whipping to `Value 1` (said "like before"; shown, pick whip dragged onto the null's Slider) — the same link as 02
   - End expression: `thisComp.layer("<null name>").effect("Value 1")("Slider")` (shown, with the video's own names, on the duplicated bar before it is re-pointed)
6. Duplicate the slider effect on the null (it keeps its keys) and change the copy's end key to the second figure (said)
   - Value 2: 64 at 3:00 (shown, Effect Controls "Value2" Slider 64.00 at 0:00:03:00; Value 1 read 54.19 earlier, and 54.00 here, so 54 is the end value)
7. Duplicate both lines (track and yellow), move the pair right to the next column, and re-point the copy's End expression at `Value 2` (said; shown : moved pair at Position 499.9,671.0, Anchor Point -573.7,131.0, i.e. about 112 px right of the first pair at about 388 px; shows the pick whip being dragged to Value2's Slider, both bars still at 54 % there)
8. Repeat for more bars, one slider per bar (said "continue to create more bar lines")
layout: Comp 1920×1080 (shown: Position 499.9,671.0 sits at 26.1 % and 62.1 % of the picture). Build (measured, picture crop 788,247,2567,1444, where both bars still read 54 % because the second link is mid-drag): bar centres at 20.2 % and 26.1 % of the picture width (spacing 5.9 % of the width); bar thickness 3.1–3.2 % of the picture height (= 35 px in a 1080-high comp); each track runs from 37.5 % to 86.7 % of the height including its round caps, so the path is about 46 % of the height long (about 497 px of 1080); yellow from 58.7 % to 86.7 % for 54 % — measured. Rendered colours: ground RGB 17,17,20 (flat); track 44,42,54; bar 255,190,0 against the typed #FFC600 (saturated colour from a screen recording; use the typed value). The scale labels (0–100 % at left), month labels under each column, the value labels above each column and the condensed heading with a two-line subtitle are already in the comp (shown) and are not built in this tip. Finished example (a different, pre-made comp, measured on the cut, viewer at 100 % showing the middle of the comp): twelve bars, first centre about 20 % and last about 82 % across, spacing about 5.6 % of the width; bars thinner, about 2.7 % of the picture height; tracks about 37 % to 85.5 % of the height; bar colour renders RGB 255,171,0, deeper than the build's; a fine animated grain over everything; values 54, 64, 47, 81, 73, 67, 59, 55, 74, 93, 82, 72 %. In the finished example the tracks also draw on from the bottom, the bars rise with a left-to-right stagger and the value labels count up with them; none of that is built in this tip. No shadows or glows in either.
timing and easing: Keys at 0:00 and 3:00 on each slider (shown); the key at 0:00 is Easy Ease (hourglass icon); the 3:00 key is hidden under the playhead. Bars in the build share one key timing because the second slider is a duplicate of the first. Finished example (read from the viewer's time display, which redraws only every few frames, so approximate): the first bar appears at about 0:00:00:23 and the last at about 0:00:01:05, so all twelve start within about 6 comp frames, left to right (roughly half a frame apart); each settles about 18–24 frames after it starts; all hold from about 0:00:02:10.
variations: Any number of bars, each with its own slider value (said).
pitfalls: none given.
build notes: Per bar, two shape layers (or two groups) each with `ADBE Vector Shape - Group` holding a two-point vertical path, bottom vertex first; `ADBE Vector Graphic - Stroke` with Stroke Width 35 and Line Cap 2 (Round). Top copy colour [1,0.776,0]; add `ADBE Vector Filter - Trim` and set `ADBE Vector Trim End` expression to `thisComp.layer("Controls").effect("Value N")("Slider")`. On the null, one `ADBE Slider Control` per bar named `Value N`, keys 0 → figure, eased. Space columns 5.6–5.9 % of the comp width apart. All of it can be scripted.
unknowns: The Easy Ease influence in this comp; the start value of the sliders (0 inferred); how the finished example's stagger, track draw-on and counting labels are made (only their timing is read).

## Icon that fills up to a value
id: 04-icon-fills-to-value
revision: b09ebf07
job: land-number; support: make-concrete
status: proven (accepted 2026-11-21)
what it does for a beat: Turns a flat icon into a gauge: a bright copy of the icon rises from the bottom over a dim copy and stops at a figure, so a stat reads as "how full". Reach for it beside a counter when a percentage needs a picture.
what it looks like: A dim slate-blue rocket icon on a near-black ground; a golden-yellow copy of the same icon fills it from the bottom edge upward with a hard horizontal edge, stopping at about 86 % of the icon's height, next to a large white figure with a small caption (the figure finishes counting before the fill starts to rise).
ingredients:
- Fill — built-in; Effect > Generate > Fill (the Effect menu with Generate highlighted is shown; the submenu item itself is inferred)
- Shape layer drawn with the Pen tool, Stroke only — built-in
- Trim Paths — built-in; shape layer Contents > Add > Trim Paths (shown)
- Slider Control on a Null Object (effect renamed "Value1") — built-in; Effect > Expression Controls > Slider Control (inferred; the menu item is visible in the Effect menu)
- Track Matte column (layer-picker style, AE 2023+) — built-in (shown)
steps:
1. Start from the value rig of 01-value-driven-counter: a Null Object carrying a Slider Control whose effect is named "Value1". In this comp a fresh Null Object with that slider sits at the top of the stack (shown; the narrator only says to link "like we've been doing"). (shown)
   - Slider keyframes: 0.00 at 0:00, a second key at 3:00 (positions measured on the timeline ruler) (shown)
   - Both keys Easy Ease (hourglass key icons) (shown)
   - Slider mid-move at 0:00:01:18: 72.33 (shown)
   - Second key's value: not readable; see unknowns
2. Bring in the icon as a flat single-colour graphic (here a vector shape layer; the narrator says a PNG or illustration works too). (said; shape layer shown)
3. Apply Fill to the icon and set a dim, desaturated colour — the bottom copy that stays visible as the "empty" part. (said; shown)
   - Color: a dark slate blue, swatch reads about RGB 39 54 65 (#273641) (shown, sampled from the swatch)
   - Opacity: 100 % (shown)
4. Duplicate the icon (Edit > Duplicate, Ctrl+D inferred) and on the copy, which sits above, set the Fill colour to the bright accent colour. (said; shown)
   - Color: #FFCD10 (H 48°, S 94 %, B 100 %; R 255 G 205 B 16) (shown)
5. Use the Pen tool (with no layer selected, inferred) to draw a straight two-point vertical path through the middle of the icon, a little longer than the icon is tall, then set a very thick stroke so the square of stroke covers the whole icon. (said; shown)
   - Stroke Width: 464 px (shown)
   - Fill: none (Fill swatch shows the red slash) (shown)
   - Stroke colour: yellow (it is only a matte, so the colour does not matter) (shown)
   - Path length about 375 comp px, from about 16 px above the icon's top to about 14 px below its bottom; stroke square about 464 x 375 px (measured: the 464 px stroke gives the scale, a punched-in shot about 1.245x larger than, mapped into the result frame through the figure's size and position; check: End 72.33 then predicts 74.8 % fill, and measures 74.5 %)
   - Path direction: the reveal grows from the bottom, so the path's first point must be the bottom one; if it grows from the top, reverse the path direction (inferred from the result)
6. Add Trim Paths to the shape layer. (said; shown)
   - Start: 0.0 %, End: 100.0 %, Offset: 0x+0.0°, Trim Multiple Shapes: Simultaneously (shown)
7. Add an expression to End (Alt-click its stopwatch, inferred) and pick-whip it to the null's Value1 Slider so End equals the slider value. (said; pick-whip being dragged shown — the finished expression is not shown)
   - Expression: thisComp.layer("Null Object").effect("Value1")("Slider") (inferred)
8. On the bright copy, set Track Matte to the stroke shape layer (alpha matte). The matte layer's eye switches off on its own. (said; shown)
   - Layer order top to bottom: Null Object, stroke shape layer (matte, hidden), bright icon copy, dim icon, counter rig layers from 01, background (shown)
   - Matte type alpha (filled-circle mode icon), invert off (empty invert box) (shown, full-size crop)
9. Play: the bright copy climbs from the bottom as the slider rises, and stops at the slider's final value. (said; shown in and again as the preview loops)
layout: Measured on the result frame at the viewer's 100 % zoom (the comp is larger than the viewer, so its edges are not in the picture; sizes are given in comp pixels with the 464 px stroke as the scale). Icon (a rocket pointing up-right) about 344 x 344 comp px (measured: 552 x 550 rec px at about 1.60 rec px per comp px), centred vertically on the figure-and-caption block to its right (inferred from the frame). Bright fill's top edge sits at 86 % of the icon's height from its bottom (measured; holds), a perfectly horizontal hard edge, no feather. The dim part above reads RGB 39 54 66 and the bright part RGB 255 197 5 in the recording (measured; the typed bright value is #FFCD10 and the dim swatch reads #273641 — recording on a wide-gamut screen can shift the yellow). Ground RGB 20 18 25 (measured), a flat solid with no shading or grain. The icon's porthole is a hole showing the ground. Next to the icon: a large heavy white figure over a lighter caption, both from 01-value-driven-counter; in the result playback the figure counts up first and finishes (126k; then 650k, 704k, 752k, 793k, 825k, 861k between; 863k) while the fill has only just started (about 2 %); they do not run together, and whether the same slider drives both is not shown. No shadows, glows or overlaps besides the bright copy over the dim one.
timing and easing: Slider keyed 0 at 0:00 to its final value at 3:00, both keys Easy Ease (shown). Comp frame rate 23.976 fps (shown). In playback the fill rises from near empty to its final level and holds; the preview readouts lag and cannot give a reliable curve.
variations: Works with any flat graphic — PNG, illustration, or a photo (said). The fill colour of either copy can be anything (shown: red tried first, then slate blue).
pitfalls: none given
build notes: All scriptable. Fill match name ADBE Fill (property "Color"); Slider Control ADBE Slider Control renamed "Value1"; on the matte shape layer: ADBE Root Vectors Group > ADBE Vector Group > ADBE Vectors Group with an ADBE Vector Shape - Group (two vertices, bottom first), ADBE Vector Graphic - Stroke (Stroke Width 464) and ADBE Vector Filter - Trim with End's expression set to the slider. Duplicate with layer.duplicate(); set the matte with brightCopy.setTrackMatte(strokeLayer, TrackMatteType.ALPHA) (AE 2023+) or by placing the stroke layer directly above and setting trackMatteType. Size the path to the icon's height plus about 4 % margin at each end (16 px over a 344 px icon); fill share of the icon = (End x 375 - 14) / 344. To match the result, aim the final slider key at End about 83 (gives 86 %); the typed value in the video is unknown.
unknowns: The second slider key's typed value: not readable on any frame; build to the measured 86 % fill (End about 83). The 72.33 readout at 1:18 does not fit a default Easy Ease from 0 to about 83 at 3:00 (that would read about 52), so the readout or the key times may differ from what the ruler suggests; do not derive the final value from it. The exact expression text; the comp's size; whether the counter figure is driven by the same slider; the dim Fill colour's typed value (only its swatch is visible). The rise plays and again (preview loop); the result window above is the held end state (fill 86 %, checked at 269.1, 269.2).

## Map regions that fade up one by one
id: 05-map-regions-fade-up
revision: 59a59810
job: point-at-detail; support: establish-place, list-items
status: proven (accepted 2026-11-21)
what it does for a beat: Marks places on a map: chosen regions light up in colour over a grey base map, each with a numbered list entry, so a viewer reads "these places" in order. Use it for coverage, rankings or "where" beats.
what it looks like: A pale grey map of a continent on an off-white ground, with a numbered list down the left third. Six regions, each a different saturated colour (amber, orange, coral red, navy, sky blue, light cyan) with its name in white, fade up one after another over the grey map, each together with its matching numbered entry.
ingredients:
- A vector map with each region as its own shape — outside After Effects (stock vector art in the tutorial)
- Adobe Illustrator, Layers panel — outside After Effects; used to split regions into their own top-level layers (shown)
- Opacity keyframes — built-in
steps:
1. Get a vector map of the area. (said)
2. In Illustrator, move each region you want to animate out of the map's group into its own top-level layer; the rest of the map stays together on one base layer. (said; shown — new top-level layers above the base map layer, whose sublayers are the individual countries)
3. Save as an Illustrator file. (said; the File menu's Save is named on screen near, not checked)
4. Import into After Effects as a composition so each Illustrator layer becomes its own layer. (said; the import dialog is not shown, so the exact import type is inferred: "Composition – Retain Layer Sizes" or "Composition")
   - Resulting comp: 1920 x 1080, 23.976 fps, 0:00:10:00 (shown)
   - Layers top to bottom, all imported Illustrator layers: Layer 8 (the numbered list art, inferred from the picture), Ukraine, Finland, Spain, Italy, Germany, United Kingdom, Europe map (shown)
   - Region layers carry region names (renaming is not shown or said; inferred)
5. Select the region layers, open Opacity (T, inferred) and key a fade from 0 % to full. All selected layers get the same keys at the same times. (said; shown)
   - Opacity: 0 % at 0:00 (shown)
   - Second key at about 0:00:01:01 (measured from key position on the ruler) (shown)
   - Second key value: 100 % (inferred; Opacity read 100 % before keying)
   - The base map and the list layer are not faded (shown : list and grey map stay visible at 0 %)
6. The finished example (a separate, pre-made comp, not the build) staggers the regions: each region and its numbered entry appear in turn, by staggered layer in-points with a short fade. (shown)
   - In-points of five layers in the finished example: about 0.50, 1.05, 1.50, 2.00 and 2.69 s; one more is present from 0:00 (measured from the layer bars)
   - Order of appearance: amber region and 01 first, then orange (02), coral (03), navy (04), sky blue (05), light cyan (06) (shown)
   - The last region is half faded at 0:00:03:01 and full at 0:00:03:07, so each fade lasts roughly 0.3–0.6 s (measured from readouts; inferred)
layout: Measured on the result frame, comp 1920 x 1080 (picture edges found at the viewer's comp border). Ground off-white RGB 251 251 251, flat (measured). Base map light grey RGB 210–221 (regions differ slightly), with small dark grey country labels; it spans about 35–98 % of the width and 2–97 % of the height (measured). Numbered list in the left third: six rows, circles about 4.5 % of the width (8 % of the height) across, centred about 10 % from the left, rows about 15.7 % of the height apart starting at about 11 % from the top (measured); each row a coloured title and two grey lines of placeholder text, circle and title in the region's colour. Region colours in the recording: amber RGB 255 175 7, orange 255 125 0, coral 236 88 83, navy 0 75 127, sky blue 42 166 228, light cyan 90 197 218 (measured; saturated colours may read stronger than the render on a wide-gamut recording). Each coloured region carries its name in white caps; the grey regions' names are dark. Example sizes: the amber region spans roughly 71–87 % of the width and 48–66 % of the height; the orange one 38–52 % and 70–90 % (inferred from the frame). No shadows, strokes or depth; the coloured regions simply cover their grey counterparts. The finished example's stack is a Noise adjustment layer with effects on top, a separate Names layer, six region layers (Layer 2–7), a graphics precomp and the map art (shown); the ground in the result crop is flat 251 (no visible grain), so the noise adds nothing a builder needs. In the build the list (top Illustrator layer) does not fade; in the finished example each list row fades with its region, which means the list is split per row there.
timing and easing: Build: all regions fade 0 → 100 % over about 1 s from 0:00, linear keys (shown; ease not shown). Finished example: staggered in-points about 0.5 s apart, short fades (see step 6).
variations: Each region's layer can be animated "any way" — the opacity fade is the simplest (said).
pitfalls: none given
build notes: The After Effects part is only an opacity fade per layer and fully scriptable: layer.opacity.setValueAtTime(t, 0) / setValueAtTime(t + 0.5, 100), offset per region (or set layer.inPoint). The region separation is an Illustrator step a script cannot follow, and we do not need it: our route is generated map art delivered as separate, pre-aligned region layers — one full-frame PNG with alpha per highlighted region (the region in its colour, no label), with all region names on their own always-visible labels layer above the regions — in the finished example the white names sit on a separate Names layer and show before their regions fade in (: GERMANY and ITALY white over grey). Below the regions goes one base map with every region grey, and the numbered list comes as one layer per row so each row can fade with its region. Import each as footage, stack at the comp centre, and key the fades. If shape layers are wanted instead, an SVG/AI per region can be imported and converted with Layer > Create > Create Shapes from Vector Layer (a menu command; check how it can be called by script before relying on it).
unknowns: The exact import type; the second opacity key's value and easing in the build; how the finished example fades each region (in-point plus opacity, or keys only) and the per-region times beyond the five measured in-points; which layer holds which region in the finished example; how the list is split there. The build's own fade is never played on screen; the result shows the finished example.

## Before/after reveal with a sliding rectangle matte and thin edge line
id: 01-before-after-sliding-matte-wipe
revision: 138bf9d4
job: before-after; support: compare
status: proven (accepted 2026-11-26)
what it does for a beat: Show the same subject before and after one change. The "after" picture sits over the "before" picture and is uncovered by a straight vertical edge that sweeps across and then back.
what it looks like: A square picture of a dark glossy robot (the "after") is uncovered from the left by a vertical edge, over a shaded white wire-mesh render of the same robot on black (the "before"). A hairline in a pale amber (measured on the finished clip) runs along the moving edge. The edge sweeps left to right, then right to left. In the clip only the forward start is soft; the forward leg ends off the right side and the return leg is cut while still fast. The soft ends belong to the build's Easy Ease keys, not to the clip.

ingredients:
- Two stills of the same subject, one per state — built-in (imported footage); the author used a black-background robot render and a wireframe-style render of it.
- Shape layer with a Rectangle (Rectangle tool) — built-in
- Position keyframes with Easy Ease — built-in; Animation > Keyframe Assistant > Easy Ease (shown, F9 overlay)
- Edit > Duplicate (shown menu)
- Track Matte, Alpha Matte on the "after" layer — built-in; layer's TrkMat dropdown (shown)

steps:
1. Make a square composition, 1080 × 1080 px, square pixels, 30 fps, 12 s long, black background. (shown)
2. Bring both stills into the comp: "after" above "before", both filling the 1080 square. (shown; the way they were added is inferred)
3. Draw a rectangle with the Rectangle tool: a shape layer with "Rectangle 1" whose selection handles sit a little outside the comp edge. (shown for the layer, for the box)
   - Size: about 1160 px square, centred, so it is about 7 % wider and taller than the comp (inferred from the handle box against the comp edge; not typed on screen)
   - Position: 540, 540 (shown; this is the layer's Transform Position, opened with the on-screen "Press P", not the Rectangle Path's Position; the path stays centred on the layer anchor, inferred)
4. Give the rectangle a thin stroke and no fill, and rename the layer "Line" (the rename was in place, before the keys). (stroke row shown)
   - Fill: none (red slash) (shown)
   - Stroke colour: the toolbar swatch is WHITE (shown, also)
   - Stroke width: 1 px (shown)
   - The finished clip's hairline is pale amber, about 160,150,115 at about 1.5 px (measured, anti-aliased); no frame shows the white stroke being changed to amber, see unknowns.
5. Key the layer's Position, x only (y stays 540). (shown)
   - 0:00: x = −581, y 540 — the rectangle's right edge then sits just outside the comp's left side (shown for the −581 value; a context menu reads −582.0, 540.0 for the same key, so the true value is −581 or −582)
   - 3:00: x = 540, y 540 — the rectangle covers the comp (inferred; the 3:00 key is not yet present, where a 485.7 readout is only a value passed while setting up, not evidence)
   - 6:00: x = −581 again, so it goes back (the third key is seen as a hump pair in the graph, shown; three diamonds at 0:00, 3:00 and 6:00 and −581.0, 540.0 at 6:00 shown)
6. Select all three keys and apply Easy Ease (F9). (shown : menu path Keyframe Assistant > Easy Ease with an on-screen "Press F9"). Open the Graph Editor, speed view: two humps, zero speed at each key, top of the hump near the 500 px/sec grid mark (shown).
7. Duplicate the layer (Edit > Duplicate, shown menu). Rename the copy "Fill". (shown)
   - On "Fill": fill = solid colour, stroke = none (shown Fill Options dialog with Solid Color; Stroke Options dialog with "None" tile)
   - Fill colour: orange, rendered 254, 152, 0 on screen (shown; saturated, may be inflated by the recording's wide-gamut display); the typed value is not readable
8. Put "Line" above "Fill" in the stack by dragging, so the stack is: Line, Fill, after, before. (shown drag, final order). Both stills already carry padlocks (a starting state, not a step); only the "before" still is locked, and the "after" still is unlocked while its TrkMat menu is open.
9. On the "after" layer open the TrkMat column and pick Alpha Matte "Fill". (shown menu)
   - The orange of "Fill" vanishes and the "after" picture shows only where the rectangle is. (shown tile)
10. Play. The edge of the rectangle, with its stroke, crosses the picture and returns. (shown)

layout: All figures are on the 1080 px square picture of the finished clip (full frame 1920 × 1080; the picture is the full-height square at x 420–1500, measured: left edge pixel at x 420, ground at 242,136,8 outside it).
- Picture: 1080 × 1080 px, centred, 56.25 % of the frame width and 100 % of its height. (measured)
- Moving edge, measured on the full-size frames from the picture's left edge: edge at 1073 px = 60.5 % of the picture width; edge near 97 % (the hairline at the far right); (return leg) edge at 1252 px = 77 %. After state is always to the LEFT of the edge, before state to the right. (measured)
- Edge hairline: about 1–2 px wide on a 1080 px picture (0.1–0.2 %), a pale muted amber. Measured over clean black at full frame (anti-aliased): about 160–165, 150–155, 115–120 (col 1466–1467 and col 1252–1253, each about 1.5 px; col 1073–1075 at row 200 a 1–2 px line rising to 246,253,215). Brighter readings (230,225,160 or 255,193,68) come from rows crossing the bright mesh or the robot's own rings and are not the line. No glow or soft shadow around it.
- At rest at the start the hairline sits about 4.3 % in from the picture's left (x 466, full height, measured, about 46 px on a 1080 picture). The build as written does NOT give this: its 0:00 key puts the rectangle's right edge at about x −1, outside the picture, so no line shows at rest. To get it, start x would be about 46 px further right (≈ −535). Likewise the 3:00 key (right edge at 1120) hides the line; the example shows it at 96.9 % at 2.03 s. The example's own keys are not shown and differ from the build's; a builder wanting visible lines at both ends must pick keys so the right edge lands inside the picture (inferred).
- The finished clip's surround is not part of the build: a diagonal gradient behind the square picture, orange (242,136,8) at the left to a yellower orange at the right and top. The build is square and black; this gradient comes from the finished example only (also).
- The "after" picture is a near-black glossy render with amber rings; the "before" is a pale grey wire-mesh render of the same pose, aligned pixel for pixel; the edge cuts both without any change in position or scale of the picture.
- Matte rectangle: about 1160 px square (inferred); stroke on its right edge is the line; at the 3 s key the left and bottom/top stroke edges fall outside the comp so only the right edge is seen.
- Finished clip's motion, cut every 0.1 s from (crop 420,0,1080,1080), edge as share of picture width: 4.6 % (0.0 s), 6.5, 9, 12, 16 (0.4 s), 20, 26, 33, 42, 51, 60.5 (1.0 s), 68 (1.1 s), about 75 (1.2 s), 96.9 (2.03 s), off the picture by 2.5 s. So the forward leg is already moving at 0.0 s, starts softly (about 2 % per 0.1 s) and runs to about 2.4 s, peaking near 9 % per 0.1 s around 0.8–1.0 s; it ends off the right side with no soft stop. Return leg: about 75 % at 4.0 s, 77 %, 41 % at 4.5 s, 33 % at 4.6 s, about 26 % at 4.7 s, none at 4.8 s (about 7 % per 0.1 s, cut while still fast). Direction: forward left to right, return right to left, after state left of the edge. Soft ends are the build's Easy Ease (graph), not the clip. Clip seconds are the video's, not real-time speed. The build's keys, 0/3/6 s with no hold, give no such hold; whether the example uses a hold, other keys or a faster playback is not shown.

timing and easing: Keys at 0:00, 3:00, 6:00 (shown), 3 s per leg. Easy Ease on all keys (shown). Speed graph: two humps, zero speed at each key, peak near the 500 px/sec grid mark (shown); for a 1121 px move in 3 s the average is about 374 px/s, so the peak of about 500–560 px/s fits the default 33 % influence (inferred).

variations: none given (no narration).

pitfalls: none given (no narration). Observed: the "Line" has to be above "Fill" and neither can sit under the "after" layer, or the matte would not read; the matte layer itself turns invisible once it is used as a matte (shown tile).


build notes: Comp 1080×1080, 30 fps, 12 s. Add the two stills. Add shape layer "Line": Contents > Rectangle 1 > Rectangle Path > Size ≈ [1160,1160]; Stroke 1 with Fill 1 removed (or disabled); Transform > Position keys at 0 s [−581,540], 3 s [540,540], 6 s [−581,540]; set keys to Easy Ease via KeyframeEase(0,33.33) at each key (in/out), inferred from the default F9 behaviour. Duplicate the layer, name "Fill", enable Fill 1 (orange about 1.0, 0.596, 0 — screen-read, saturation may be inflated; the fill is only a matte so its colour does not show) and remove or disable Stroke 1. Order: Line, Fill, after, before. Set the "after" layer's trackMatteType = TrackMatteType.ALPHA, with the matte layer directly above it (Fill) — in recent AE versions use setTrackMatte(fillLayer, TrackMatteType.ALPHA). The thin hairline's width is the stroke width on the Line layer (shown 1 px, white; set it amber about 160,150,115 to match the clip, or keep white as drawn; for the rest-position line, start at x ≈ −535). The gradient surround is added separately if the 16:9 look is wanted.

unknowns: Typed rectangle size; how the white stroke became amber, or whether the example used another colour; the fill's typed colour; whether the stroke has rounded or square caps; the exact key value at 3:00 (540 assumed) and 6:00 (−581 assumed); how the stills were put in the comp and the exact reason for the lock icons; the opacity and mode changes the on-screen text shows around 0:54 and 1:10 (read as housekeeping, not seen to matter); the finished clip's own key times and hold (they differ from the build's 0/3/6 s); playback speed of the example; the shutter, since no motion blur is visible or switched on.

## A pill button built in its own comp
id: 01-pill-button-in-own-comp
revision: 33b5d2bd
job: call-to-action; support: show-real-screen
status: proven (accepted 2026-11-21)
what it does for a beat: The call-to-action button for an end card or app demo: a flat, fully rounded pill with a centred caps label, kept in its own comp so the scene can place, scale, slide and "press" it as one layer.
what it looks like: A saturated blue pill, about four times as wide as it is tall, with half-round ends and a short two-word all-caps label in heavy white sans set with very wide letter spacing, centred in the pill. Flat: no stroke, no gradient, no shadow at this stage. The comp around it is white and leaves a wide margin on every side.
ingredients:
- Composition (Composition > New Composition; Composition Settings dialog) — built-in
- Rectangle Tool shape layer (Rectangle Path, Fill, Stroke) — built-in
- Horizontal Type Tool text layer with the Character and Paragraph panels — built-in
- Font Montserrat ExtraBold — free (Google Fonts); any heavy geometric sans stands in
steps:
1. The scene this button goes into is a square comp (shown : Project panel lists it).
   - Width × Height: 1080 × 1080 px (shown)
   - Frame Rate: 60 fps; Duration 0:00:20:30 (shown)
2. Make a new comp for the button (shown : Composition Settings dialog open over the empty scene).
   - Width: 800 px, Height: 800 px (shown crop: Height being typed as 800 with Width already 800 px; the 800 × 800 comp is listed)
   - Pixel Aspect Ratio: Square Pixels; Frame Rate: 60; Duration: 0:00:20:30; Resolution: Third (shown)
   - Background Color: White (shown). The comp's background colour does not render when the comp is nested; it only makes the white page visible while working (inferred).
3. With the Rectangle Tool, drag a rounded box roughly across the middle of the comp (shown : a rounded rectangle path with handles, Contents > Rectangle 1 > Rectangle Path 1).
   - Size at that point: 631.8, 165.9 (shown)
   - Roundness: 451.0 (shown). This is far more than half the box's height, so After Effects clamps it and the ends become full semicircles (inferred; the pill has half-round ends).
   - Rectangle Path Position: 0,0; Transform: Rectangle 1 Position 0,0, Scale 100 %, Rotation 0 (shown)
4. Turn the stroke off and the fill on (shown : Fill 1 has its eye on, Stroke 1's eye is off; toolbar Fill is a solid swatch and Stroke shows the red "none" slash; it was the reverse, a 10 px white stroke and no fill).
5. Set the fill colour in the Shape Fill Color dialog (shown : dialog open at 000000; the hue is then dragged into blue).
   - Fill Color: #0036FF (R 0, G 54, B 255; H 227°, S 100 %, B 100 %) (shown; OK pressed with the same values, scratch frame cut from the source video)
6. Type the rectangle's size exactly (shown).
   - Size: 700.0, 170.0 (shown)
7. With the Type tool, click and type a two-word all-caps label; centre the paragraph (shown : Paragraph panel with Center text selected; the first, oversized letters spill past the pill).
   - Font: Montserrat, style ExtraBold (shown crop)
   - Size: 60 px; Leading 0 px (shown crop and the cut; it does not change a single-line label); Fill colour white, no stroke (shown crop)
   - Vertical and horizontal scale 100 % (shown)
   - Tracking: 157 (shown mid-drag at 84; settled at 157 on, crops cut from the source video; the timeline's "157" reading of the tracking field is the same)
8. Move the label into the middle of the pill (shown : text Position 394.3, 424.0; then : 399.1, 421.0 with the Align panel open, "Align Layers to: Composition"). Whether the author used the Align buttons or nudged by hand is not visible (inferred: aligned to the comp's centre, since the measured label centre sits on the pill centre within a pixel).
9. Resize the comp around the button in Composition Settings (height down from 800, width up from 800), leaving a margin (shown : Height scrubbed to 531 with Width 800; the cut from shows 1034 × 531; final size).
   - Final comp size: 1040 × 530 px (shown crop of the Project panel)
   - Every layer kept its place relative to the comp's centre: the label's Position went from 399.1, 421.0 to 399.1, 286.5 (−134.5, half of 800 − 531) and then to 519.1, 286.0 (shown). So the comp was resized about its centre, After Effects' default anchor (inferred).
   - The margin left is 170 px each side and 180 px above and below the pill (inferred from the figures). The next tip's soft shadow reaches about 140 px below the pill and fits inside this margin (see layout).
layout: Measured on the result frame (comp 1040 × 530 shown at 72.4 %, calibrated on the comp's white edges, 634–1386 × 120–503 on screen). Pill: 700 × 170 comp px (measured 498–507 screen px wide), so 67.3 % of the comp's width and 32.1 % of its height, centred both ways (measured). Placed at 100 % in a 1080 square scene it is 64.8 % of the picture's width and 15.7 % of its height (inferred from the figures; recipe 03 measures exactly that). Ends: full semicircles. Label: cap height 44 comp px, 25.9 % of the pill's height (measured; consistent with 60 px Montserrat); width about 505 comp px, 72 % of the pill's width (measured, 828–1193 on screen); centred on the pill within 1 px horizontally and vertically (measured). Letter gaps are wide: tracking 157 adds 0.157 em, about 9.4 px at 60 px, to every letter gap (inferred from the setting); the gap between the two words reads about one letter wide (measured by eye). Colour as rendered in the recording: pill about (52, 42, 252), label white about (253, 253, 253). The typed value is #0036FF; the recording reads more violet, the wide-gamut display shift described in the lessons, so build with #0036FF. No stroke, no shadow, no gradient on anything at this stage.
timing and easing: none given (nothing animates in this tip).
variations: none given.
pitfalls: none given. Seen on screen: the first comp is far too big, so the button is resized after the label is set (step 9), and the label's position shifts with each resize because After Effects keeps layers centred.
build notes: Comp: app.project.items.addComp(name, 1040, 530, 1, 20.5, 60) (white bgColor only for viewing). Shape layer: comp.layers.addShape(); Contents add "ADBE Vector Group" > "ADBE Vector Shape - Rect" with "ADBE Vector Rect Size" [700,170] and "ADBE Vector Rect Roundness" 451 (any value of 85 or more gives full round ends); add "ADBE Vector Graphic - Fill" with "ADBE Vector Fill Color" [0, 54/255, 1]; no stroke group. Layer at the comp's centre [520, 265]. Text: comp.layers.addText("…"), TextDocument font "Montserrat-ExtraBold" (PostScript name; check app.fonts or substitute a heavy geometric sans and match cap height 44 px), fontSize 60, fillColor [1,1,1], applyFill true, applyStroke false, tracking 157, justification ParagraphJustification.CENTER_JUSTIFY; then centre the layer on the pill by its sourceRectAtTime bounds (the author's Position was 519.1, 286.0 with the anchor at the baseline). Building straight at 1040 × 530 skips steps 2 and 9 and gives the same picture.
unknowns: The shape layer's own Transform (layer Position, Anchor Point) is never opened; the pill is measured centred. Whether the label was centred with the Align panel or dragged. The reason for a 1040 × 530 comp rather than one cropped tight to the pill is not stated (the margin is inferred to be room for the shadow of recipe 02). Whether the hue was typed or dragged to #0036FF (it was dragged through 0048FF first).

## Headline, button and web address stacked on a white square
id: 03-end-card-stack
revision: 33ec8bcf
job: call-to-action; support: reveal-headline
status: proven (accepted 2026-11-21)
what it does for a beat: The closing card of a social ad or product promo: one line of headline, one button and a quiet web address, on a clean white square, centred on one vertical axis and ready to be animated in.
what it looks like: A white 1:1 frame. Near the top, a short three-word headline in sentence case, medium-heavy blue sans. In the middle, a blue pill button with a white spaced-out caps label and a soft blue haze beneath it. Near the bottom, a small, widely spaced web address in pale blue (the same blue at 40 %). Everything is centred left to right; the web address sits well below the button, so the stack is not evenly spaced.
ingredients:
- Rectangle Tool shape layer as the background — built-in
- The button comp of recipes 01 and 02, nested (figures repeated below so this recipe stands alone)
- Horizontal Type Tool text layers, Character panel, Align panel — built-in
- Font Montserrat (ExtraBold and SemiBold) — free (Google Fonts)
steps:
1. The scene comp: 1080 × 1080 px, 60 fps, duration 0:00:20:30, white background colour (shown in the Project panel; white background set in its dialog, timeline "Background Color: Light Gray → White" at 0:28).
2. Draw a rectangle in the scene comp and make it fill the frame (shown : a rectangle drawn; : Size being typed; : it fills the comp).
   - Rectangle Path Size: 1080.0, 1080.0 (shown)
   - Rectangle Path Position 0, 0; Roundness 0.0 (shown)
   - Transform: Rectangle 1 Position typed back to 0, 0 (shown being edited; centred)
   - The group also carries a white 10 px Stroke 1 set to "Below Previous in Same Group" (shown); it sits on the frame's edge and changes nothing visible.
3. Rename the layer as the background (shown) and set its fill to white with the toolbar's Fill swatch (shown : Shape Fill Color dialog at 0036FF; : FFFFFF being typed; : the square is white).
   - Fill Color: #FFFFFF (shown)
   - Why a white shape over a white comp background: the comp's background colour does not render when the comp is nested or rendered with alpha, the shape does (inferred).
4. Drag the button comp from the Project panel into the scene, above the background (shown : the button sits in the middle of the square; at 100 % zoom).
   - Button comp (recipes 01 and 02, shown there): 1040 × 530 px; a 700 × 170 pill with full half-round ends, Fill #0036FF, no stroke, centred; label Montserrat ExtraBold 60 px, white, tracking 157, centred; the pill carries Drop Shadow #0036FF, Opacity 50 %, Direction 180°, Distance 48, Softness 248; the label carries Drop Shadow black 40 %, 180°, 4, 0 and a second Drop Shadow #FFFFFF 24 %, 0°, 9, 52.
   - Layer Position and Scale are never opened; it lands at the comp's centre, and the measured pill is 700 px wide and centred, so Scale 100 % and Position 540, 540 (inferred, measured).
5. Add the web address: Type tool, click in the lower part of the frame and type a placeholder address (shown cursor, text).
   - Fill colour: #0036FF (shown : Text Color dialog, H 227°, R 0, G 54, B 255)
   - Font: Montserrat ExtraBold (shown)
   - Size: 40 px (shown; it started at 60 px, and was typed to 40)
   - Tracking: 160 (shown; it started at 157 and passed 80, and was typed)
   - Vertical scale 100 %, horizontal scale 99 % (shown; set by hand, where the scrub cursor is on that field)
   - Paragraph centred (inferred: carried over from the button label, shown centred; the measured address centre is on the comp's centre)
   - Position: 541.2, 959.6 (shown on the duplicate made from it before it was moved, cut from the source video; the text reader's 844.6 is a misreading)
   - Opacity: 40 % (shown; passed through 20 %)
   - Horizontal centring with the Align panel, "Align Layers to: Composition", is open (the click itself is not seen; inferred).
6. Duplicate the address layer to start the headline (shown : a second copy above; Edit > Duplicate inferred), move it to the top (shown : Position 541.2, 122.2), retype it as a three-word headline and rename it (shown).
7. Style the headline (shown : font style menu; : Bold, 98 px; : final).
   - Font: Montserrat SemiBold (shown; tried Bold)
   - Size: 98 px (shown; scrubbed to 98)
   - Tracking: 20 (shown; it was 40)
   - Fill colour: #0036FF, kept from the copy (shown swatch)
   - Opacity: 100 % (shown; it had inherited 40 %)
8. Set the headline's height by trial (shown: Position 541.2, 243.2 and 245.2 in the 5:44 window, 215.2 at 5:51, 195.7 at 5:59), ending at:
   - Position: 541.2, 255.7 (shown)
layout: Measured on the result frame (the whole 1080 square at 33.3 %, calibrated on the white frame's own edges, 830–1189 × 132–491 on screen; comp px = 3 × screen px, so figures are ± 3 px). All three elements are centred left to right on x ≈ 540 (measured). Headline: glyphs from y 180 to 255 (16.7 % to 23.6 % of the height; baseline 255.7), letters about 75 px tall from ascender to baseline (about 7 % of the height), the line about 660 px wide (210–870, 61 % of the width). Button pill: x 192–888, y 456–624, so 700 × 170 (64.8 % of the width, 15.7 % of the height), centred at 540, 540 (measured). Pill label: caps about 44 px tall (4.1 % of the height), about 505 px wide, centred in the pill. Pill shadow: straight down, the page reads about (158, 169, 249) just under the pill against (253, 253, 253), (201, 207, 253) about 55 px under, (224, 229, 254) about 80 px under, and is gone about 126 px under (y ≈ 750, measured), blue-tinted (red and green drop, blue stays), with a faint halo on the sides. Web address: glyphs from y about 924 to 960 (85.6 % to 88.9 %; baseline 959.6), tall lowercase letters (b, t) about 30 px from top to baseline (2.8 %; the address is all lower case), line about 330 px wide (375–705, 30.6 % of the width), pale blue: the typed blue at 40 % over white gives about (153, 175, 255) (inferred from the settings; the 33 % view smears the thin letters so it cannot be read reliably). Spacing: headline baseline to pill top 200 px (18.5 % of the height); pill bottom to address cap top about 300 px (27.8 %); the address sits 120 px from the bottom edge and the headline top 180 px from the top edge (measured). Background: flat white (253, 253, 253 in the recording), no gradient, vignette or grain. Stacking, top to bottom in the timeline: headline, address, button comp, background (shown). The blue reads about (52, 42, 252) in the recording against the typed #0036FF; the wide-gamut shift in the lessons applies, so build with #0036FF. The pill shows a one-pixel darker rim in the recording at 33 % and 50 %; no stroke is on (recipe 01), so it is taken as the viewer's scaling, not a build trait (inferred).
timing and easing: none given (the card is still; the next tips animate it).
variations: none given. Seen on screen: the headline tried Bold and tracking 40 before SemiBold and 20, and several heights between y 195.7 and 255.7.
pitfalls: none given.
build notes: Background: comp.layers.addShape() with "ADBE Vector Shape - Rect" Size [1080,1080] and "ADBE Vector Graphic - Fill" [1,1,1] (or a 1080 × 1080 white solid; the picture is the same). Button: comp.layers.add(buttonComp) at [540,540], scale 100. Text layers: TextDocument font "Montserrat-ExtraBold" / "Montserrat-SemiBold" (check app.fonts; substitute and match the measured heights if missing), fontSize 40 / 98, tracking 160 / 20, fillColor [0, 54/255, 1], justification CENTER_JUSTIFY, horizontalScale 0.99 on the address (it carries to the headline copy too); layer Positions [541.2, 959.6] and [541.2, 255.7] with the anchor at the baseline as the Type tool makes it; address Opacity 40, headline 100. Check against the measured glyph boxes with sourceRectAtTime, since a substitute font shifts them.
unknowns: The button layer's Position and Scale are never opened (measured centred at 100 %). The Align-panel clicks are not seen. The headline's horizontal scale is shown at 99 % but may be an unintended carry-over. The address's exact rendered colour cannot be read at 33 % zoom. Why the headline was settled at 255.7 (the stack is not evenly spaced) is not given.

## Tap cursor built from two translucent discs
id: 04-tap-cursor-with-rings
revision: f0079c1a
job: point-at-detail; support: show-real-screen, call-to-action
status: proven (accepted 2026-11-21)
what it does for a beat: A stand-in for a finger or touch point in a UI demo. It is a soft, translucent touch marker that reads on a white screen without hiding the button under it.
what it looks like: A small round touch marker. It is a see-through darkening ring around a paler see-through disc. It sits over the lower-left edge of a blue pill button on a white end card, which also carries a blue headline at the top and a pale blue web address at the bottom.
ingredients:
- Shape layer, Ellipse tool — built-in; toolbar Ellipse tool
- Shape Fill (and Stroke, which ends with no visible effect) — built-in; layer Contents > Ellipse 1 > Fill 1 / Stroke 1
- Shape Fill Color dialog — built-in; opened from the toolbar Fill swatch
- Precomposition: own 200x200 comp nested into the main comp — built-in
steps:
1. Make a new comp for the cursor (shown)
   - Width x Height: 200 x 200 (shown)
   - Frame rate: 60 fps (shown)
   - Duration: 0:00:20:30 (shown)
   - Background Color: White at first (shown)
2. Change the comp background to black as a working aid so white shapes show. It does not render into the main comp (shown →)
3. Draw an ellipse shape layer with the Ellipse tool and type its size (shown)
   - Ellipse Path 1 > Size: 200,200 (shown)
   - Stroke 1 at first: white, width 10, Opacity 100 %, Composite Below Previous in Same Group, Butt Cap, Miter Join (shown). This stroke does not show in the finished cursor; see step 12.
   - Fill 1 > Color: white, Opacity 100 % (shown)
   - Fill 1 > Composite: Below Previous in Same Group; Fill Rule: Non-Zero Winding (shown)
4. Centre the ellipse in the 200x200 comp: the ellipse group's Transform Position goes to 0,0 (centred circle shown)
5. Duplicate the layer and rename both, an inner disc on top and an outer disc below (two layers shown; the duplicate command itself is inferred)
6. Give the inner layer a black fill through the toolbar Fill swatch (shown, cut from into)
7. Shrink the inner disc
   - Inner Ellipse Path 1 > Size: trials 147 and 152 (shown), settled on 142,142 (shown, cut from into)
8. Set both layers' Opacity to 20 % (shown)
9. Drag the cursor comp into the main 1080x1080 comp as the top layer. On the white card it is almost invisible (shown)
10. Recolour for a white background (shown; cut from into)
   - Outer layer Fill 1 > Color: #000000, typed into the Shape Fill Color dialog (shown)
   - Inner layer Fill 1 > Color: #FFFFFF (shown)
11. Tune the layer opacities until it reads on white (shown; cut from into)
   - Outer layer Opacity: 40 % → 30 % → final 25 % (shown)
   - Inner layer Opacity: final 40 % (shown)
12. Strokes: turn them off on both ellipses (inferred from the result). The finished cursor has no visible stroke. The ring is a flat 0.75 × ground right up to the inner disc's edge at 71 comp px. A white 10 px stroke on the 40 % inner layer would draw a light rim at radius 71–76, and none is there (measured). The inner disc also shows no halo on black.
layout: measured (cut from into), with the cursor layer at 100 % scale. Cursor: outer disc diameter about 198–200 comp px, about 18 % of the picture width (measured). Inner disc radius about 71 comp px, about 0.70 of the outer diameter (measured). The ring band between them is about 29 comp px, about 2.7 % of the width (measured). The centre sits at about comp (298, 640), about 28 % across and 59 % down (measured). That puts it half over the button's lower-left edge and half over the button's blue shadow, stacked above both. The tones follow the opacities exactly when read against the ground underneath (measured against the same region before the cursor existed). The ring is 25 % black over the ground: ring = 0.75 × ground (measured 0.71–0.76 all round; 249 gives 190, 69 gives 49). The inner disc is 40 % white over the 25 % black: disc = 0.45 × ground + 102 (measured: 202 gives 192, 178 gives 183, the blue button at 69 gives about 128). On plain white (250) that is a ring of about 188 and a disc of about 215. Both are neutral, with no tint, and the cursor casts no shadow of its own. Scene (all from technique 03, figures measured there; also visible in this result crop). The card is a flat white 1080 square, about 253 in the recording. The headline is a three-word sentence-case line in #0036FF, Montserrat SemiBold 98 px, tracking 20, centred. Its baseline is at y 255.7, glyphs y 180–255, about 61–62 % of the width wide, its centre about 20 % down. The button pill is 700 × 170 (65 % × 16 %), #0036FF, centred at (540, 540), with a white all-caps label. The pill carries Drop Shadow #0036FF, Opacity 50 %, Direction 180°, Distance 48, Softness 248 (technique 02). That makes a blue haze straight below the pill, gone about 126 px under; the cursor's lower half sits in it. The web address is a lower-case placeholder in #0036FF at layer Opacity 40 % (pale blue), Montserrat ExtraBold 40 px, tracking 160, centred. Its baseline is at y 959.6, about 31 % of the width wide, about 87 % down. Stacking, top to bottom: cursor, headline, address, button, background.
timing and easing: none given (the cursor is static in this section)
variations: none given. Shown only as trial and error: black or white fills, a range of inner sizes (147, 152, 142) and of opacities (20, 25, 30, 40 %)
pitfalls: none given in words. Shown: white discs at 20 % vanish on a white screen, so the fills are swapped (black outer, white inner) and the opacities raised; this has its own chapter at 7:30. Judge the tones against the ground under the cursor (the button and its shadow), not against open white.
build notes: Make a 200x200 comp with two shape layers, each holding one ellipse group ("ADBE Vector Group" > "ADBE Vector Shape - Ellipse" Size, "ADBE Vector Graphic - Fill"). Outer layer: Size [200,200], Fill [0,0,0], layer Opacity 25. Inner layer, above it: Size [142,142], Fill [1,1,1], layer Opacity 40. Leave out "ADBE Vector Graphic - Stroke", or set it to enabled = false. Shapes are centred at group Position [0,0]. The black comp background is only a viewing aid. Nest the comp in the main comp with layers.add(comp) as the top layer, at about (298, 640) for this still. Check the result against ring = 0.75 × ground and disc = 0.45 × ground + 102. Everything here can be done by script.
unknowns: How the strokes were removed is not shown; their absence is inferred from the picture. How the layer was duplicated (menu or shortcut) is not shown. The very first drawn size is read only from the window's text, not from a cited frame, so it is left out.

## Card elements slide in from the left, one after another
id: 05-staggered-slide-in
revision: 3e9d01cb
job: call-to-action; support: list-items
status: proven (accepted 2026-11-21)
what it does for a beat: Builds an end card or call-to-action screen in a quick, readable cascade: each element arrives from off the left edge and lands in place a few frames after the one above it, so the eye reads headline, then button, then address.
what it looks like: On a plain white square, a blue headline, a blue pill button and a small pale-blue web address each whip in from the left with motion blur, decelerate hard and settle centred; the headline lands first, the button 5 frames later, the address 10 frames after the headline.
ingredients:
- Position keyframes on three layers (two text layers and one precomp layer) — built-in
- Keyframe easing, influence 65 % out of the first key and 65 % into the second — built-in (Animation > Keyframe Velocity); in the video it is set with a third-party easing panel (two linked influence sliders), price not shown
- Drop Shadow on the pill and two on its label — built-in; Effect > Perspective > Drop Shadow
- Font Montserrat (ExtraBold, SemiBold) — free (Google Fonts)
- Motion blur (layer switch and the timeline's Enable Motion Blur button) — built-in
steps:
0. Park the tap cursor out of the picture first: at the chapter's start it sits on the button (Position 300, 642; shown); the author moves it to 1208, 980, below and right of the comp, with no keys (shown). It stays there through the entrance (technique 06 keys it later).
1. Start from the finished still layout in a 1080 x 1080, 60 fps comp on a white background: headline, button (its own precomp) and web address, all centred horizontally. (shown)
   - Headline Position: 541.2, 255.7 (shown)
   - Button Position: 540, 540 (shown)
   - Web address Position: 541.2, 959.6 (shown)
   - Web address Opacity: 40 % (shown)
2. With all three layers selected, set Position keys at their resting values and place those resting keys at frame 30 (0:00:00:30); there is a second key at frame 0. (shown)
3. Go to frame 0 and drag the X value of the three selected layers together to the left until each sits fully off the left edge. All three move by the same amount, 1063 px (98.4 % of the comp width); Y is untouched. (shown; the drag passes through values such as -401.8)
   - Headline start Position: -521.8, 255.7 (shown)
   - Web address start Position: -521.8, 959.6 (shown)
   - Button start Position: -523, 540 (shown)
4. Select all six keys and ease them: influence 65 % on the outgoing side of the first key and 65 % on the incoming side of the second, speed 0 at both. The panel's sliders read 65 and 65 (shown) and the keys turn to hourglass icons (shown). That speed is 0 is inferred, and confirmed: the shown readouts at frames 2, 5 and 27 (-520.2, -510.9, 217.2 for the headline; -322.5 and -86.7 for the address and button at frame 27) are exactly what a 0-speed, 65 % / 65 % curve over 47 frames gives. Built-in route: Animation > Keyframe Velocity, Incoming and Outgoing Influence 65 %, Speed 0 (inferred).
5. Drag the three resting keys later, from frame 30 to frame 47, so each move lasts 47 frames (0.78 s). (shown moving; landed and measured at 47 on the zoomed ruler)
6. Stagger the layers by sliding whole layer bars along the timeline (keys travel with them): the button layer starts 5 frames later, the web address layer 10 frames later; the headline stays at frame 0. (shown button at 5 f, address bar starting at 10 f, final)
   - Headline keys: frame 0 → 47 (measured)
   - Button keys: frame 5 → 52 (measured)
   - Web address keys: frame 10 → 57 (measured)
7. Motion blur is on for the three layers and for the comp (switch on in each layer row and the timeline's motion-blur button lit). It was already on before this chapter. (shown)
layout: Artwork (figures from recipes 01, 02 and 03, re-read here on their frames so this recipe stands alone): background a full-frame white shape (#FFFFFF, 1080 x 1080). Button: a precomp 1040 x 530 holding a 700 x 170 pill (Rectangle Path, Roundness 451, so full half-round ends), Fill #0036FF as typed in its dialog, no stroke, centred; placed at 540, 540, Scale 100 %. The pill carries Drop Shadow: Shadow Color #0036FF, Opacity 50 %, Direction 180° (straight down), Distance 48, Softness 248, Shadow Only off (shown). Label inside the pill: two words in caps, Montserrat ExtraBold 60 px, white, tracking 157, centred (shown); it carries Drop Shadow black, Opacity 40 %, Direction 180°, Distance 4, Softness 0, and Drop Shadow 2 #FFFFFF, Opacity 24 %, Direction 0° (up), Distance 9, Softness 52 (shown). Headline: three words in sentence case, Montserrat SemiBold 98 px, tracking 20, horizontal scale 99 %, Fill #0036FF, Opacity 100 %, centred paragraph (shown); it is a lighter weight than the ExtraBold label. Web address: Montserrat ExtraBold 40 px, tracking 160, horizontal scale 99 %, Fill #0036FF, layer Opacity 40 %, centred (shown). All text anchors sit on the baseline (Type tool default). Measured on the result frame (picture 360 x 360 px in the recording = the 1080 comp). Background plain near-white (253, 253, 253) (measured). Headline: one line of blue Montserrat SemiBold (lighter than the ExtraBold label), letters spanning y 16.7–23.6 % of the picture height (cap-to-baseline about 7 % of the height), x 18.9–80.8 % (62 % of the width), centred (measured). Button: blue pill, body y 42.5–57.8 % (15 % of the height) and x 17.8–81.9 % (64 % of the width), centred, white spaced capitals inside (measured). Build its fill as #0036FF; the recording shows about (56, 52, 255), more violet, the wide-gamut shift of the lessons. Under the pill the Drop Shadow below makes a blue haze: on the (253, 253, 253) page it reads about (158, 169, 254) just under the pill's lower edge, about (216, 219, 253) 25 px (comp 75 px) under, and fades out (about 240) by roughly 10 % of the picture height below the edge; red and green drop while blue stays near 252, so it reads as blue, not grey; a faint tint (about 245) reaches about 1 % of the height above the pill and the haze spreads a little past the pill's ends (measured; recipe 02 measures the same in the button comp). Web address: small spaced pale-blue lowercase text at 40 % opacity, y 85.8–89.4 %, 30 % of the width, centred (measured). Motion: every element travels horizontally from left to right only, starting fully outside the left edge (rest X minus 1063 px, 98.4 % of the width). Speed from the keys (the recording's preview ran at about real time: the comp's time display reads 0:00 and 57 frames, but take speed from the keys anyway): each move averages 22.6 px per comp frame (126 % of the width per second) and peaks at about 2.9 times that, about 6 % of the width per frame, near the middle of its move; at 25 % of its duration an element has covered only 7 % of the distance and at 75 % it has covered 93 %, so it whips through the middle and eases hard into place. The headline is settled at frame 47, the button at 52, the address at 57; after that all three hold still. Order on screen is top to bottom: headline, button, address (shown in the preview, cut frames). Motion blur strength (measured on the source preview, every recording frame a fresh comp frame there: the pill's edge advances about 21 px of the 360 px view per frame at peak, matching the keys' 62–65 comp px per frame, and no frame repeats): on the button's entrance (pill top row, view y 162, cut frames) the leading right edge's 10–90 % ramp reads 31–32 view px at 20–21 px of travel per frame, and the full ramp from 0.02 to 0.98 of the pill's darkness is about 40 px; a settled edge reads 5–6 px. The measured smear is a linear ramp, so a moving edge smears over about 1.8–1.9 frames of its travel (the 10–90 % ramp alone spans about 1.5 frames); at peak speed that is about 120 comp px of full ramp, about 95 comp px from 10 to 90 %, against a still edge's 12–18 comp px. Mid-flight no letter is readable: the headline and label become streaks (cut frame for the exit, for the entrance). This is about four times After Effects' default 180° blur (half a frame). Shutter: the comp's motion-blur settings (Composition Settings > Advanced, Shutter Angle and Phase) are never shown; a shutter angle of about 650–720° would give a 1.8–2 frame smear (inferred; 720° is After Effects' maximum), so start at 680° and compare the leading edge's ramp at peak speed with the figures above. Samples per frame are not shown; the ramp reads smooth.
timing and easing: 60 fps. Each element: two Position keys 47 frames apart, X only, offset -1063 px at the first key. Starts at frames 0, 5 and 10 (headline, button, address); landings at 47, 52 and 57. Influence 65 % out of the first key and 65 % into the second, speed 0 at both (65/65 shown; speed 0 inferred and matched to the readouts).
variations: none given (no narration). The author first tried a 30-frame move and then lengthened it to 47 frames (shown).
pitfalls: none given.
build notes: Motion blur: `comp.shutterAngle = 680` (range 0–720) and check the smear against layout; the default 180° gives about a quarter of the measured smear. Artwork: Drop Shadow is "ADBE Drop Shadow"; by script its Opacity is on a 0–255 scale (50 % = 127.5, 40 % = 102, 24 % = 61.2; read it back); Shadow Color [0, 54/255, 1] for the pill; the label's second instance is "Drop Shadow 2". Fonts by PostScript name "Montserrat-ExtraBold" and "Montserrat-SemiBold" (check app.fonts; substitute and match the measured glyph boxes if missing). Script: for each layer, `layer.property("ADBE Transform Group").property("ADBE Position")`; `setValueAtTime(0, [restX-1063, y])` and `setValueAtTime(47/60, [restX, y])`; then shift the button layer's `startTime` by 5/60 s and the address layer's by 10/60 s (moving the layer moves its keys, which is how the video does it), or add the offsets to the key times instead. Easing: `setTemporalEaseAtKey(k, [new KeyframeEase(0, 65)], [new KeyframeEase(0, 65)])` on both keys (Position is spatial, so one KeyframeEase per side) and `setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER)`. Motion blur: `layer.motionBlur = true` for the three layers and `comp.motionBlur = true`; the shutter angle is not shown; see the first line of these notes. Check by reading Position at frame 27: headline X should be 217.2.
unknowns: Whether the panel applies speed exactly 0 (the readouts match it to 0.1 px, so this is near certain). Motion blur shutter angle, phase and samples (never shown; the angle is inferred from the measured smear, see layout). Whether the first keys were made at frame 0 and copied or the rest keys moved from 0 to 30 (the frames show the result, not the gesture). The opening clip (0:00–0:12) shows the same comp presented on a rounded white card over a soft blue backdrop; that framing is the finished presentation, not part of this build, and its timing was not measured.

## Offset the logo and text groups a few frames behind the card
id: 04-staggered-element-offsets
revision: ff96ebf7
job: reveal-headline; support: add-impact
status: proven (accepted 2026-11-26)
variant of: 05-staggered-slide-in
differs: Shared: the stagger is made by sliding whole layer bars later in the timeline so each layer's keys travel with it, the first element staying at frame 0 (the parent's step 6: "sliding whole layer bars along the timeline (keys travel with them)", headline at frame 0; its build notes shift each layer's `startTime`). Differences: here the parts are groups, each a null plus its child layers (logo with its null, three text layers with theirs), and the card's own layers stay at 0; in the parent step 1 lists three layers (headline, button precomp, web address) and no nulls. Here the offsets are about 2 f (logo) and about 4 f (text) at 30 fps; in the parent they are 5 f (button) and 10 f (address) at 60 fps (its step 6). Here every group does a drop and settle with a bounce expression (recipe 03) and the order is card, logo, text; in the parent each layer does a left-to-right slide of two Position keys 47 frames apart with 65 % influence easing (its steps 2 to 4), with no expression listed among its ingredients. Here the offsets were read off the timeline ruler (the narrator said two to three frames); the parent's 5 and 10 are measured on the zoomed ruler (its step 6).
merge: confirmed (carried from checks/04-before-proof.md; the variant of and differs lines are unchanged)
what it does for a beat: Reach for it when several parts of one card all get the same drop-and-settle move and read as a single stiff block. Sliding the start of each part a couple of frames later makes the parts land one after another.
what it looks like: A pill-shaped grey card with a round logo at its left, a title and a subtitle line, and a small grey "NOW" label at the top right. Played, the card drops from high and small, overshoots to about 109 % of its settled width and settles; the logo follows from the card's upper-left corner a moment later, and the text arrives last, from well above the card, so the group builds in sequence.
ingredients:
- Parent nulls already carrying keys and the bounce expression (see recipes 02-null-hierarchy-for-grouped-motion and 03-expression-bounce-drop-in) — built-in
- Layer start-time shift in the timeline — built-in
steps:
1. Select the logo layer together with its own null, then drag them later in the timeline by two to three frames, so their keys start after the card's. (said; the bars after the move start about 2 f in on the ruler, shown : bar edge x=740 against 0 f at x=709 and 5 f at x=786, 15.8 px a frame)
   - Logo and logo null start: about 2 f after the card (shown, measured from the ruler)
2. Select the three text layers (title, subtitle, "NOW" label) with their text null and shift them the same way, a little further than the logo. (said "do the same for all the text layers")
   - Text layers and text null start: about 4 f after the card (shown : bar edge x=771 is 3.9 f). The narrator said two to three frames; the screen shows about 2 and about 4 for the two groups, so the screen decides.
3. Leave at frame 0 the master null at the top of the stack (all the group nulls are parented to it), the card's own null, and the card's layers: the stroke, the pill layer that carries the effect and the adjustment switch, and the depth layer. (shown and the timeline: their bars start at the ruler's 0)
4. Make sure every null in the groups (and the card's null) carries the author's bounce expression on both Position and Scale, so the drop settles with a wobble; it reads each layer's own keys, so it moves with the layer when the bar is slid. Pasted earlier in the video (narration, recipe 03), not in this stretch. (said (description) for the text; said for where it goes, and per extras.md)
   - Expression text, word for word (said (description)):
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
5. Scrub the first frames and check the order: card, then logo, then text. (shown, viewer and timeline both at 3 f: card and logo in, text not yet; inferred that this is the intended read)
6. Preview the first second or so; the arrival is played as a looping preview (shown : the viewer's own time readout runs while the timeline's readout holds at 0). (shown)
layout: All figures measured on the 960×540 picture crop (crop origin 555,131 in the 1920×1080 frame; the picture is 1920×1080 comp px, so double them for comp px). Settled card (comp 13 f): width 667 px = 69.5 % of the picture width, height about 157 px = 29 % of the picture height (about 0.235 of its width), centred horizontally, centre at about 49 % of the height (266 px from the top). Logo disc: 94 px across = 0.60 of the card's height (0.14 of its width), centre 81 px (0.12 of the card width) in from the card's left edge and level with the card's centre. Title and subtitle left-aligned to the right of the disc, title about 26 px above the card's centre; "NOW" label small, grey, at the card's top right. Card light grey with a thin lighter stroke and a soft inner shade; ground near white. Not a different file: the finished example is the build the author made.
  Played arrival (redraws read from the video): the viewer redraws about once per comp frame on average (comp 1 f, readout 13 f), a loop restart at 0 f, then a hold of about 0.6 s on the start pose before the drop plays. Comp frames are skipped now and then (the scrub at 3 f shows a card at 81 % width, which no played redraw shows), so the frame labels below are good to about ±1.
  - Start pose (0 f, no logo, no text): card 405 px wide = 61 % of its settled width, centre at 145 px from the top = 27 % of the picture height, 121 px (about 240 comp px) above the settled centre. Selection boxes of the nulls show here only (a small one at the card's centre, a larger one about 100 px below it).
  - Card width then: 71 % (1 f), 91 % (about 2–3 f), 101 %, 108–109 % (peak, about 4–6 f; centre 28 px below its settled height), 104 % (about 8 f), 98 % (about 11–12 f), 100 % (about 13–14 f). Centre height follows: 27 % of the picture height at 0 f to 31 % at the peak, 48 % at the dip, 49 % settled.
  - Logo: first seen about 1 redraw after the card starts to drop, at the card's upper-left corner. Measured on the 3 f scrub (picture crop 960×540; card there is 540 px wide = 81 % of settled, top edge y 144, bottom 270, centre y 207): disc centre y 150, x 267 (57 px in from the card's left edge at x 210), 78 px across (about 80 % of its final 94 px). So against the card's CURRENT centre it sits 57 px higher and about 6 px below the card's top edge; against its SETTLED spot (centre y 266) it is about 116 px higher. This is one scrub frame, not a played redraw. It reaches the card's level about 4 redraws later and then rides with the card.
  - Text: first seen about 2 redraws after the logo, title about 136 px above the card's centre (about 110 px above its settled place), sliding down into place over about 6 redraws, level with its settled place at about 8 f; it fades or appears whole (opacity not read).
  - The logo's path is its own, not the card's: it starts at the card's top left, not on the card's centre line.
timing and easing: offsets of about 2 f (logo) and 4 f (text) after the card, at 30 fps. Eases of the underlying keys: none given. The overshoot of the card (about 109 % of settled width) comes from the bounce expression of recipe 03, not from this step.
variations: none given
pitfalls: none given
build notes: Per group, set the layer's startTime on the null and on its child layers to the card's start plus 2/30 s (logo) and 4/30 s (text). Moving the layer moves its keys, so the bounce expression (which uses its own keys) shifts with it. Do it on every layer of the group, not on the null alone, or the children's own fades will still start at 0. The start poses (card at 61 % scale, 240 comp px high; logo and text higher still) come from the earlier recipes' keys; check against the measurements above. By hand: dragging in the timeline.
unknowns: Exact comp frame of each redraw (played preview skips frames, labels ±1); the logo's and text's own start values and whether the text has an opacity key; any easing on the keys; the exact frame count of the work area (about 38 f read off the ruler). The played window holds the crop (card, logo and text all inside it, no mouse arrow, no dialog); nulls' selection boxes show only in the first two redraws, so start the compared window. is the clean settled still (comp 13 f); no kept frame is a clean mid-move frame, cut one from.

## Staggered slide-up pop-in of separated photo layers with an overshoot ease
id: 02-staggered-position-pop-in
revision: e6663af9
job: show-real-screen; support: add-impact
status: proven (accepted 2026-11-28)
variant of: 05-staggered-slide-in
differs: Shared: each element does one move made of two Position keys with a custom ease, and the elements are staggered by offsetting those keys in time with the first element at frame 0, at 60 fps (here inferred from the ruler in step 3; the parent's steps 2 and 6; its step 1 puts its comp at 60 fps). Differences: here the move is vertical, a tile rising from Y 1283 to 540 with X held at 960 (steps 2 and 5); the parent's is horizontal only, from X minus 1063 px to rest with Y untouched (its step 3). Here the played ease is an ease-out with overshoot, so each tile decelerates from the moment it shows, passes home, peaks about 64 comp px above it and settles slowly (step 4 and timing and easing; the plugin's in-out back curve shown on screen does not match the played tracks); the parent's is 65 % influence out and 65 % in with speed 0, an ease-in-out with no overshoot: slow start, fast middle, hard settle, so it starts slowly where these tiles are fastest at their first visible frame (its step 4 and layout). Here the keys are 40 frames apart, read off a ruler (step 3; the narrator said 10 to 20); the parent's are 47 frames apart (its step 5). Here the offsets are about 21 and 40 frames, reached by copying the first tile's keys to the other two layers after splitting Position into X and Y, then sliding each pasted pair later (steps 5 and 6); the parent offsets are 5 and 10 frames made by sliding whole layer bars, its keys travelling with them (its step 6); the parent sets its Position keys on all three layers selected together (its step 2), while here the keys are made on one tile, then copied and pasted onto the others after Separate Dimensions (steps 5 and 6). Here motion blur is treated as off, an inference with no switch on screen (layout); the parent has it on for the three layers and the comp (its step 7). Here the comp is 1920 x 1080 and the elements are three photo tiles cut from a page screenshot, with an avatar that also drops in from above, its keys not on screen (step 7); the parent's comp is 1080 x 1080 and holds a headline, a button precomp and a web address.
what it does for a beat: Bring several pieces cut out of a flat page screenshot onto the frame one after another, so a static page feels built live. Use it when separated layers need a quick, bouncy entrance with almost no setup.
what it looks like: Three photo tiles in a row under a profile header slide up from below the frame one after another, each overshooting its final spot slightly and settling back. The round avatar drops in from above at the same moment as the first tile; the name, buttons and bio sit on a black page from the start.
ingredients:
- Position property with two keyframes per layer — built-in; Transform (shown)
- Separate Dimensions on Position — built-in; right-click Position (inferred; the panel shows X Position and Y Position rows, no menu on screen)
- Keyframe easing panel / easing plugin with a "back" ease — paid (the author names a paid easing plugin, said; its panel is shown). Not required: set the same curve by hand on the keys.
- Copy and paste of keyframes between layers — built-in (said that they copy and paste; shortcut not shown, inferred)
steps:
1. Start from the separated layers (technique 01): a profile avatar, header text, three photo tiles in a row, all on black. Select the left photo tile. (shown; layer scale 122.1 %, anchor 786,464 shown)
2. Open its Position and set a keyframe at time 0 with the tile pushed below the frame bottom. (said that it is dragged toward the bottom of the layer; shown)
   - Position at time 0: 960, 1303 (shown). Later panels read 960, 1283 (shown), so the start value was changed by 20 px between the two frames with no word said; the final 1283 is the value on all three tiles (shown).
   - Comp is 1920×1080; 1283 puts the tile's centre 743 px below the centre line.
3. Add the end keyframe 40 frames later at the tile's home position. (shown for the key spacing: keys at x 820 and 1009 on a ruler where 80 frames = 377 px, so about 40 frames at 60 fps; the narrator says 10 to 20 frames, so the screen wins)
   - Position at the end key: 960, 540 (shown for the other tiles' home value; same for this one, inferred. That frame is mid-edit for the keys, fine for the 960, 540 value).
4. Ease both keys with an overshoot ease. The plugin panel shows the in-out "back" tile highlighted with the curve 0.68, -0.55, 0.27, 1.55 (shown; the narrator only says Easy Ease or a plugin's variations), but the played tiles do not follow that curve: they decelerate from the first frame they show (no dip, no slow start), cross home, peak and settle slowly (shown in cuts of at 134.37, 134.53, 134.70,: middle tile top below home, at home, 32 viewer px above, home again). The curve to build is therefore an ease-out with overshoot, fitted to the played tracks (inferred).
   - Curve to build: cubic-bezier about 0.2, 1.5, 0.85, 1 (inferred, fitted: crosses home at 40 % of the move's time, peaks at 64 % about 8 % of the travel above home, lands at 100 %). The panel's 0.68, -0.55, 0.27, 1.55 is what the screen shows, not what plays (shown).
   - Meaning: no dip; the tile shoots up fast, slows steadily, passes home, tops out and eases back over about 24 frames. Targets and sizes: timing and easing, layout.
5. Split Position into X Position and Y Position so the keys sit on two rows. (shown; narrator: separated the dimensions so they can be copied to the other two photos)
   - X Position stays 960 on both keys (shown); Y Position 1283 → 540.
6. Copy those keys and paste them on the other two photo layers, then slide each pasted pair later in the timeline. (said that they are pasted on the remaining two photos; offsets shown, where the keys have settled; is earlier, with the third pair still mid-drag)
   - Left tile keys: frame 0 and 40 (shown, key x 820 and 1009 on a ruler of 4.71 px per frame, checked on the 0f and 00:30f ticks)
   - Middle tile keys: about 21 frames after the first, x 919 and 1108 (shown; 99 px ÷ 4.71)
   - Right tile keys: about 40 frames after the first, x 1009 and 1198 (shown; 189 px ÷ 4.71), so the right pair starts exactly where the left pair ends.
   - Each tile moves for 40 frames (189 px ÷ 4.71); the whole sequence ends at about frame 80 (1.33 s).
   - Gaps are about 21 then 19 frames, hand-dragged.
7. The avatar also enters in the played window: it is absent at the first cut (nothing at the top of the viewer) and has dropped from above to its home spot (upper left of the page), i.e. while the left tile is rising and before the middle tile shows. (shown in cuts from at 134.0, 134.25, the checker's cut sheet agrees.) The layer panel reads Position 415.6, -1365, Rotation -100°, Anchor 340.3, 132.4, Scale 122.1 % for the avatar layer, which is its start state above the frame (shown). The keys, their spacing and the end rotation are not on screen; a plain drop from -1365 to the home spot with the rotation turning from -100° to 0° is an inferred stand-in. This entrance is not taught in this stretch (the narrator only says other layers will be animated too, said 2:11).
   - Home spot, measured on the played frames: centre about 23 % across and 12 % down the page (measured).
8. Play the comp to check it: preview from the start and let it loop (inferred: the viewer's time display runs from 0:00 up past 1:22 and then returns to 0:00 of the recording, the loop restart). Frames before that are the played window. (shown in cuts from at 134.1; display reads 0:01, 0:15, 0:29, 0:29, 0:42, 0:42, 0:56, 1:09, 1:22 at 0.15 s steps)
   - The display repeats values on neighbouring cuts (29, 29 and 42, 42), so the viewer redraws late; use the tile tracks in layout, not the display, for timing.
layout: Comp 1920×1080 (measured on the 33.3 % viewer: picture x 758–1398, 640 wide).
- Final row, measured (crop 758,233,640,360): three tiles with spans 55–225, 228–400, 402–575 of 640 px, so each about 27 % of the comp width; centres at about 22 %, 49 % and 76 % of the width; the row runs from about 8.6 % to 90 % of the width (measured). A hairline dark gap sits between the left and middle tiles, so they are nearly touching; no shadows. Tile top at 38.9 % of the comp height (140 of 360), running down past the bottom edge (cut by the comp's edge).
- At the 50 % viewer : tile top at 39 % of comp height, tile width 257 of 960 px = 26.8 % of the width (measured).
- Overshoot, measured by tracking each tile's top edge on every recorded frame of the played window (viewer at 50 %, so 1 viewer px = 2 comp px): the middle tile peaks 32 viewer px = 64 comp px (5.9 % of comp height) above its home line, the right tile peaks the same 64 comp px; both are back at home about 0.27 s after the peak. shows the right tile 31 viewer px (62 comp px) above home on its way down. Aim for a peak of about 64 px above home with centre home 540 (measured). The left tile's column is dark image and its top could not be tracked reliably; it is taken to be like the others (inferred).
- Track of tile tops (viewer px, home = 210, off-view = below 393): middle first shows (378), then 324, 282, 250, 227, 209 (home crossing about 134.53), peak 178 at 134.70, 193 at 134.87, 210 at 134.97. Right: first shows at 134.70 (349), 301, 265, 238, 218, 203, 192 (134.90), 185, 180, 178 (peak, 135.00), 182 (135.10), 196 (135.20), 210 at 135.27 (steps of 2 recorded frames, the first value at each time).
- Avatar: round photo, diameter about 125 of 540 px = 23 % of the comp height (13 % of width), upper left, centre at about 23 % across and 12 % down (measured). It drops in from above during (step 7). The ring and selection handles around it are editor overlays.
- Header text: name, a Follow button and a Message button to the right of the avatar, a three-line bio under them; a row of three small icons sits above the tiles, one over each tile column. Everything on solid black, no shading, no glow, no grain.
- Travel: 743 px = 69 % of the comp height, straight up, no sideways motion (X stays 960).
- Order of arrival: left tile, then middle, then right (shows the left two in place and the right one's icon alone; shows all three).
- Stacking: tiles are separate layers, no overlap at rest.
- Motion blur: none seen. At peak speed the middle tile's top edge goes from black to full tile brightness within 1–2 screen px (0, 52, 56 down a column) while it moves about 21–27 viewer px (about 42–54 comp px, 3.9–5 % of comp height) per recorded frame, so the smear past the edge is under 5 % of one frame's travel. Treat motion blur as off (inferred; no switch on screen).
- Speed: from the 40-frame key spacing (about 0.67 s at 60 fps); the recording's seconds are not used as comp time. Peak rise is about 50 comp px per recorded frame, near the middle of the back ease's fast segment.
timing and easing: Each tile: two keys 40 frames apart (60 fps, 0.67 s), Y from 1283 to 540. Ease on screen: in-out back 0.68, -0.55, 0.27, 1.55 (shown), which does not match the played tracks. Ease to build (inferred from the tracks): ease-out with overshoot, cubic-bezier about 0.2, 1.5, 0.85, 1. As KeyframeEase on a 743 px move over 40 frames (average 18.6 px/frame = 1114 px/s): out key influence 20 %, speed about 7.5 × average = 8300 px/s upward; in key influence 15 %, speed 0. A pure two-key ease cannot give the overshoot at 8 % of travel in AE, so use a third key or the expression route (build notes) if the speed/influence pair falls short. Played targets, tracked on the tutorial's tiles (middle tile, recording times from the track in layout; same for left and right within 1 frame): each tile decelerates from its first visible frame (steps of 55, 42, 31, 24, 17, 13 viewer px per 2 recorded frames, i.e. 110, 84, 62, 48, 34, 26 comp px); it crosses home about 16 frames into a 40-frame move (40 %), peaks about 10 frames later at about 26 frames (65 %), 64 comp px (8.6 % of the 743 travel) above home, is home again at frame 40, so it stays above home for 24–26 frames (left 24.5 and 10.5 frames crossing-to-peak, middle 26 and 10, right 25 and 11; those counts are from the proof review's per-frame tracking of the same window, checked here against the cuts: at home, 32 viewer px above, home). The settle after the peak is slower than the rise: about 16 frames down against about 10 up to the peak. Start offsets 0, about 21 and about 40 frames (shown). Whole sequence ends about frame 80 (1.33 s). Played check: the tiles first appear about 0.32 s and 0.66 s of recording after the left tile starts, which fits 21 and 40 frames if the recording runs near real time (inferred; the comp display, which stalls on repeated values, cannot confirm it). Each tile is on screen and settled in about 0.6–0.65 s of recording. Overshoot sizes are in layout.
variations: The author says that with all the properties available, much more is possible than Position alone (said). That scale, rotation and opacity could be used is inferred. Other easing shapes were tried in the plugin's grid (quad, cubic, quart, quint, expo, circ, back; shown).
pitfalls: The narrator warns viewers not to be confused about where the keyframes came from, then explains that splitting the dimensions is what makes copying to the other two tiles work. (said)
build notes: For each of three photo layers: set Position keyframes (time t, 1283 → time t+40 frames, 540, X 960). Offsets t = 0, 21, 40 frames at 60 fps. Apply a temporal ease on both keys: in After Effects use KeyframeEase with influence and speed set to give a back curve; a plain two-key ease cannot overshoot, so either add a third key at the peak (Y 476, i.e. 540 minus 64, at about frame t+26) with ease-out in and out around it, or drive Y with an expression evaluating cubic-bezier 0.2, 1.5, 0.85, 1 over the 40 frames. Check the render against the crossing (frame 16), peak (frame 26, 64 px above home) and landing (frame 40). Separate Dimensions is by hand (Position right-click) or use Position as one property in a script; the result is the same. The paid easing plugin step is by hand and not needed.
- Played window: of (the loop restarts, when the viewer goes blank). The crop (picture's left edge at x 641, top at y 292, width cut at the viewer panel's edge, bottom cut by the viewer panel, so the lower part of the tiles is not shown) holds across the whole window: checked on cuts at 134.0, 134.1, 134.7, and. Viewer at 50 %. The comp picture is 960 px wide on screen, left edge about x 647; the right tile's right edge (x about 1506) is inside the crop.
- Order: at 134.0 the page has only header and icons; the left tile and the avatar rise, the middle tile shows, the right; all three at home.
- Clean frames: (kept; right tile still 62 comp px above home; no mouse arrow, handles or dialog in the crop; the black notch at the right tile's top is its own column icon drawn above it). A settled clean still: cut from with the same crop (all tiles home, no arrow, no overlays). Earlier still is the same layout at rest but carries selection handles, so it is a second reference only.
- The viewer lags the panels by a few frames, so the picture is the redrawn one (the tile positions across cuts are continuous with the track above).
unknowns:
- Why the first key's Y went from 1303 to 1283 (no word said).
- Whether the 21- and 40-frame offsets were meant; they are read from key positions at one zoom, and agree with the played tile starts if the recording runs near real time.
- The avatar's own keys (spacing, ease, home rotation); only the start state (position 415.6, -1365, rotation -100°) is on screen.
- The finished example for this video (clip) is a different, pre-made project: a blurred tilted page seen up close; it does not show this slide-up and is not the build.
- Exact layer names and menu path for copy/paste and Separate Dimensions (no menu on screen).

## Cursor glides in and taps the button
id: 06-cursor-travels-and-taps-button
revision: 2a41799f
job: call-to-action; support: point-at-detail, show-real-screen
status: proven (accepted 2026-11-21)
what it does for a beat: Shows a tap on a UI element. A touch marker slides in from off screen and stops on a button, and the button dips in scale and springs back, so the viewer reads "pressed".
what it looks like: A translucent grey touch marker flies in from below left, off screen, to rest on a blue pill button in the centre of a white end card, between a blue headline at the top and a pale blue web address at the bottom. The button then shrinks briefly to about 85 % and returns to full size; its lettering smears with motion blur as it does.
ingredients:
- Position keyframes on the cursor layer — built-in; layer Transform > Position
- Scale keyframes on the button layer — built-in; layer Transform > Scale
- Motion Blur layer switches and the comp's Motion Blur button — built-in; timeline Switches column and timeline top bar (already on when this section starts)
- A cursor comp: two translucent discs (technique 04; summarised in layout) — built-in
- A pill button in its own comp (technique 01) with a soft shadow (technique 02) — built-in
steps:
1. Set the cursor layer's Scale to a static 80 % and leave it unkeyed (shown)
   - Scale: 80,80 % (shown)
2. At 0:00:01:29 (frame 89) set the cursor Position off screen, below left (value typed, shown with the stopwatch still off). Then key it (keys shown)
   - Position: -106,1180 (shown)
3. At 0:00:02:07 (frame 127) key the cursor Position on the button (shown)
   - Position: 694,590 (shown)
   - Both keys linear: two diamonds at about frames 88 and 128 on the ruler (shown)
4. No further cursor keys in this section. The cursor holds on the button after frame 127 (shown)
5. Key the button layer's Scale to dip and return
   - First set at frames 153 / 163 / 173, 10 frames apart, still reading 100 % (shown)
   - Retimed to 153 / 159 / 165, 6 frames apart, the middle value being dragged at 95 (shown)
   - Frame 153: Scale 100 % (shown)
   - Frame 159: Scale 85 %, passing 95 and 90, landing at 85 (shown; 85,0,85,0 % on the key at 0:00:02:39, cut from the source video)
   - Frame 165: Scale 100 % (shown)
   - Linear keys, diamonds (shown)
layout: Measured (cut from into) and the clean frames. Cursor: two neutral translucent discs at 80 % layer scale, so about 160 comp px across, about 15 % of the picture width (inferred from technique 04's 198–200 px at 100 %). The outer disc is black at 25 % layer opacity, so the ring = 0.75 × the ground. The inner disc, about 0.70 of the diameter, is white at 40 %, so it = 0.45 × ground + 102. On plain white that is about 188 and 215 (technique 04, measured there). The cursor rests at comp (694, 590), right of centre and just below the middle, over the button's right half, stacked above everything (shown). Button: at rest about 64–65 % of the picture width and 15–16 % of its height, centred at (540, 540). It is a #0036FF pill (700 × 170) with a white all-caps label, Montserrat ExtraBold 60 px, tracking 157 (technique 01). It carries Drop Shadow #0036FF, Opacity 50 %, Direction 180°, Distance 48, Softness 248 (technique 02), a blue haze straight below, gone about 126 px under. At the deepest press its width is about 0.86 of its rest width (measured: 199 against 231 px in a 360 px view). The press smears the label's lettering with motion blur, from the switches already on. Scene (technique 03, figures measured there; visible in this result crop). The card is a flat white 1080 square, about 253 in the recording. The headline is a three-word sentence-case line in #0036FF, Montserrat SemiBold 98 px, tracking 20, centred. Its baseline is at y 255.7, about 61–62 % of the width wide, centred about 20 % down. The web address is a lower-case placeholder in #0036FF at layer Opacity 40 %, Montserrat ExtraBold 40 px, tracking 160, centred. Its baseline is at y 959.6, about 31 % of the width wide, about 87 % down. Stacking, top to bottom: cursor, headline, address, button, background (shown). Motion, from the key spacing, not a played result: the cursor travels from below left, off screen, up-right to the button. That is about 994 comp px in 38 frames (0.63 s), about 1.45 picture widths per second, constant speed, in a straight line.
timing and easing: cursor Position keys at frame 89 (-106,1180) and frame 127 (694,590), 38 frames, linear. Button Scale keys at 153 (100 %), 159 (85 %) and 165 (100 %), 12 frames in all, linear. The press starts 26 frames after the cursor lands. At 60 fps.
variations: none given. Shown only: the press spacing was first 10 frames (153/163/173), then tightened to 6 frames.
pitfalls: none given
build notes: cursorLayer.transform.scale.setValue([80,80]). cursorLayer.transform.position.setValueAtTime(89/60,[-106,1180]) and setValueAtTime(127/60,[694,590]). Then buttonLayer.transform.scale.setValueAtTime at 153/60, 159/60 and 165/60 with [100,100], [85,85] and [100,100]. Keys stay linear (KeyframeInterpolationType.LINEAR). Set layer.motionBlur = true on every layer and comp.motionBlur = true; both are lit, before this section starts. Everything here can be done by script.
unknowns: The cursor "shrink" in the technique list is not shown. Scale is a static 80 %, never keyed. The result window comes from technique 07's later preview. During the press both builds hold the cursor at (694,590), so the picture is the same. This section's own straight, linear travel is never played clean; its span shows the press only with layer handles on screen, so the travel figures come from key spacing. Motion blur shutter settings are not shown. The scale anchor is not shown, though the dip looks centred.

## Curved, eased cursor route in and out
id: 07-curved-cursor-route
revision: 79ba15a2
job: call-to-action; support: point-at-detail, show-real-screen
status: proven (accepted 2026-11-21)
what it does for a beat: Makes a touch marker move like a hand, not a robot. It arcs in, pauses on the button for the tap, then arcs out and off screen, with eased starts and stops.
what it looks like: A translucent grey touch marker streaks in from the bottom-left corner of a white end card as a long grey smear, on a shallow curve that bows slightly up and left. It settles on a centred blue pill button and holds while the button dips. Then it sweeps right and curls up and out through the right edge, blurred while it moves fast. A blue headline sits at the top and a pale blue web address at the bottom throughout.
ingredients:
- Position keyframes on the cursor layer — built-in; layer Transform > Position
- Convert Vertex Tool on the motion path — built-in; toolbar Pen tool group
- Easy Ease — built-in; Animation > Keyframe Assistant > Easy Ease (how it was applied is not seen)
- Motion Blur layer switches and the comp's Motion Blur button — built-in; timeline Switches column; shutter angle in Composition Settings > Advanced (the value is not shown, inferred 360–540°)
- A cursor comp: two translucent discs at 80 % scale (techniques 04 and 06; summarised in layout) — built-in
steps:
1. Start from technique 06's route: cursor keys at frame 89 (-106,1180) and frame 127 (694,590), linear and straight (shown)
2. First attempt: add an exit key at 0:00:03:10 (frame 190) and drag it off to the right, then pull a handle with the Convert Vertex Tool (shown)
   - Position at 3:10: dragged through 1262 → 1742,190 → 1662,190 (shown)
3. Rebuild instead: retype the 3:10 key to the button position, so frames 127 to 190 are a hold (shown)
   - Position at frame 190: 694,590 (shown)
4. Add an exit key at 0:00:04:11 (frame 251), drag it right and then up (shown)
   - Position: 1504,590 → 1474,590 → 1474,80 (shown)
5. Drag that key earlier, to 0:00:03:53 (frame 233) (shown; display reads 3:53 at 1474,80)
6. With the Convert Vertex Tool, pull the end key's (frame 233, at 1474,80) incoming handle down and left, back toward the button (shown)
   - End key in-tangent about −222, +399 comp px, about 456 px long (measured during the drag, : from viewer (991,99) to (917,232) at 33.3 %)
7. Pan the viewer up, still at 33.3 % zoom, to reach the off-screen start key (shown)
8. Pull the start key's (frame 89) outgoing handle straight up (shown)
   - Mid-drag reading: about +39, −564 comp px, from viewer (489,318) to (502,130) at 33.3 % (shown). The played route does not follow a handle that long; see layout. The value it ends at is not shown. A fit to the tracked played path gives about (136, −296) when key 2's in-tangent is (−87, 50) (inferred).
9. Marquee-select all four cursor Position keys and apply Easy Ease (selection shown; hourglass keys at about frames 90, 128, 190 and 234 on the ruler; the command itself is inferred)
10. Leave the button's Scale keys (153 / 159 / 165, 100 / 85 / 100 %) linear (shown)
11. Preview with motion blur on, at Third resolution (shown)
layout: Measured on the path frame and the preview frames (the three preview frames cut from into). Cursor: two neutral translucent discs at 80 % layer scale, about 160 comp px across, about 15 % of the picture width (inferred from technique 04). The outer disc is black at 25 %, giving a ring of 0.75 × the ground. The inner disc, about 0.70 of the diameter, is white at 40 %, giving 0.45 × ground + 102. On plain white that is about 188 and 215 (technique 04, measured). The cursor stacks above everything. Button: a #0036FF pill, 700 × 170 (about 65 % × 16 %), centred at (540, 540), with a white all-caps label, Montserrat ExtraBold 60 px, tracking 157 (technique 01). It carries Drop Shadow #0036FF, Opacity 50 %, Direction 180°, Distance 48, Softness 248 (technique 02), a blue haze straight below, gone about 126 px under. During the press the label's lettering smears with motion blur. Scene (technique 03, figures measured there; visible in this result crop throughout). The card is a flat white 1080 square, about 253 in the recording. The headline is a three-word sentence-case line in #0036FF, Montserrat SemiBold 98 px, tracking 20, centred. Its baseline is at y 255.7, about 61–62 % of the width wide, centred about 20 % down. The web address is a lower-case placeholder in #0036FF at layer Opacity 40 %, Montserrat ExtraBold 40 px, tracking 160, centred. Its baseline is at y 959.6, about 31 % of the width wide, about 87 % down. Played path, entry (measured: cursor centroids tracked on as the disc's outline, the largest blob where any RGB channel differs from the empty card by more than 12, holes filled. This catches the part over the blue button, where the inner disc lightens rather than darkens; crop 836,141,360,360, comp px = 3.01 × crop px). The entry is a shallow curve, not a deep S. It comes in through the left edge about 94–96 % down (comp y about 1020–1040). Points, comp px, as targets: (76, 961); (230, 843) at 762.07; (291, 804) at 762.10; (408, 736) at 762.12; (456, 713) at 762.15; (497, 691) at 762.17; (565, 655) at 762.18; (589, 645) at 762.22; (610, 633) at 762.23; (645, 617) at 762.27; (666, 606) at 762.30. An earlier lightness-only track read the last three of the first eight 17–34 px low; it lost the disc over the button. These corrected points agree with the checker's (499, 689), (565, 652) and (588, 641). It settles at (694, 590). The near-edge points read slightly inward because part of the disc is off screen. It bows up and left of the straight start-to-button chord by at most about 72 comp px, about 7 % of the picture, near x 70–290. The bow is 52 at x 408, 36 at x 497, 18 at x 589 and 4 at x 666. The cursor arrives heading up-right, about 28–30° above horizontal (measured from (645, 617) to (666, 606)), not level. This agrees with the proof review, which found 78 px, about 95 % down, and the same points within a few px. It disagrees with my earlier reading of the drawn path (a bow of about 17 %, crossing about 82 % down). Use the played points: the drawn path is seen at 33.3 % and its final handles are never read clean. Played path, exit (the proof build matched the reference here): from the button it runs right, almost level, for about a quarter of the picture, then turns steeply up-right to (1474, 80). It crosses the right edge about 40–42 % down. Motion blur (measured on the same tracked frames): the moving cursor is a capsule-shaped smear. Across the motion it is 161–169 comp px wide, the disc itself at 80 %. Along the motion it is 268 px at the fastest frames, so about 100–105 px longer than the disc. It is still 220–240 px (60–80 px of smear) as it slows. At its fastest the cursor travels about 70–100 comp px per frame: 205 px over the three display frames from 762.07 to 762.12, and about 98 px per frame just before. The preview drops some frames, so this is ± a frame. The smear is therefore about 1–1.4 frames of travel; at peak speed the ring is no longer visible inside it. Motion (measured from): the cursor is in the picture, a heavy motion-blur smear while fast, slowing into the button. It holds while the button dips (762.85–763.05). Then it accelerates right and up: comp x 694 → 730 → 852 → 950 → 1051, and is gone. The preview is at Third resolution, so the result looks softer than a full render.
timing and easing: cursor Position keys at frames 89 (-106,1180), 127 (694,590), 190 (694,590) and 233 (1474,80), all Easy Ease. Entry 38 frames, hold 63 frames, exit 43 frames over a chord of about 930 comp px. Button Scale keys at 153 / 159 / 165, linear. At 60 fps.
variations: none given. Shown only: the exit key first at 3:10 then rebuilt at 4:11 and moved to 3:53, and the exit end first to the right (y 590) then up (y 80).
pitfalls: none given in words. Shown: pulling a handle on an exit key with no hold before it bent the arrival too, so the route was rebuilt with a hold key (step 3).
build notes: pos.setValueAtTime for frames 89, 127, 190 and 233 (divide by 60). Curve the path with spatial tangents, pos.setSpatialTangentsAtKey(k, inTangent, outTangent). Key 1 (frame 89): out-tangent about [136,-296]. Key 2 (frame 127): in-tangent about [-87,50], about 100 px pointing back down-left so the entry arrives up-right at about 30°. Both are inferred from a fit to the eleven corrected points: RMS error 1.3 px, bow 73 px, left-edge crossing y 1031. A level [-100,0] in-tangent cannot fit them: its best fit misses by 6 px RMS and bends wrongly. Do not use the mid-drag [39,-564] or the earlier [-51,-89]. Pairs along the same family also fit within about 2.5 px, for example [-54,25] with [74,-249]. Key 3 (frame 190): out-tangent about [100,0] (inferred). The proof runner found 250 too long for both and 100 close. Key 4 (frame 233): in-tangent about [-222,399] (measured mid-drag), so the exit leg curls up into the end; the proof build's exit matched with it. Judge the result by the path, not the handle values: render the entry and check it passes within about 15 px of (230,843), (408,736), (497,691) and (589,645), crosses x 0 at y about 1020–1040 and bows no more than about 75 px from its chord. Use setSpatialContinuousAtKey(false) on keys 2 and 3 so the hold does not overshoot. Motion blur: comp.shutterAngle about 360–540 (inferred from a smear of 1–1.4 frames of travel; the 180° default gives half a frame, about a third of the reference smear, which the proof build showed). comp.shutterPhase about −180 to −270 (inferred, centred). Check that the cursor at its fastest smears about 100 px past its 160 px disc. Easy Ease is setTemporalEaseAtKey with new KeyframeEase(0, 33.33) in and out on all four keys (Easy Ease's defaults). Set layer.motionBlur = true on all layers and comp.motionBlur = true. Everything here can be scripted. Pulling handles with the Convert Vertex Tool is the interface way.
unknowns: The final start handle is not shown. The mid-drag reading (39, −564) does not match the played path, so the handle was probably released shorter or changed later. The played points are the target, and the handle is inferred from them. The hold keys' tangents are never shown; about 100 px is inferred from the proof. The end key's in-tangent is a mid-drag reading. Why the drawn path read deeper than the played one is not resolved. How Easy Ease was applied (menu or F9) is not seen, nor whether its influence differs from the default 33.33 %. Shutter angle and phase are not shown; 360–540° is inferred from the smear. The preview drops frames, so per-frame speeds are ± one frame.

## Two travelling lines turned into an X by duplicating and rotating
id: 02-duplicate-rotate-lines-into-cross
revision: 09c4e2c9
job: flag-a-problem; support: add-impact
status: proven (accepted 2026-11-26)
what it does for a beat: A designer reaches for this when one animated stroke (see recipe 01-trim-paths-travelling-round-cap-line) should become a symbol or accent such as a cross, a close mark or a plus-style hit, by reusing the same animation on turned copies.
what it looks like: Two thin dark-teal round-ended strokes on a plain bright teal ground cross at the middle of the picture to form an X. Both strokes draw from their left ends towards their right ends almost together (the "\" arm's head runs slightly ahead of the "/" arm's, see layout), the X is complete for a few frames, then both tails leave left to right until nothing is left. The pattern repeats on a 2-second loop.

ingredients:
- Shape layer with a round-capped stroke and Trim Paths (Start/End keyed) — built-in; made in recipe 01-trim-paths-travelling-round-cap-line (shown : one layer "Shape Layer 1" with the horizontal path)
- Duplicate layer — built-in; Ctrl/Cmd+D (said "control D"; no menu on screen, so the shortcut for Mac is inferred)
- Rotation property (R shortcut) — built-in (said "press R"; shown rotation fields)
- Anchor point and Position — built-in (said; values not shown)
- Title/action safe guides — built-in; used only as a visual aid for centring (shown; the guides are not part of the result)

steps:
1. Start from the finished single travelling line of recipe 01 (one horizontal stroke with Trim Paths keys) (shown, layer list holds one shape layer). The line has not been rotated yet and sits a little off the middle (shown, path centre slightly below the picture's middle).
2. Duplicate the shape layer (said "control D") (shown : the layer list now holds two layers, top one selected; duplicate is the upper layer). Both layers keep the same stroke and the same Trim Paths keys (shown, two layers with identical key rows).
3. The author says the move tool is selected (said; the arrow is highlighted in the toolbar, shown), clicks one of the layers (said) and moves its anchor point (said, "select the anchor point"; the reason for the move and the values are not given; a pivot at the line's middle is only my reading, inferred) (shown : the two lines sit at different heights while still horizontal after this step). Which layer moved, and by how much, is not given (see unknowns).
4. Select both layers and press R to show Rotation (said) (shown : Rotation 0x +0,0° on both layers, the top one in edit).
   - Upper layer (the duplicate): Rotation +45° (said "45 degrees"; shown : 0x +45,0°)
   - Lower layer (the original): Rotation −45° (said "negative 45 degrees"; shown : 0x −45,0°)
   - Result of the signs on screen: the +45° layer runs from upper left down to lower right ("\"), the −45° layer from lower left up to upper right ("/") (shown, X made from the two).
5. Turn on the title/action safe guides to judge the middle (shown : guide rectangles in the viewer; the narrator mentions "title action safe", said) and move each layer's Position to the middle of the picture, naming the two layers one after the other (said, at about 3:05; wording not reproduced here) (shown, guides off: the X crosses at the picture's middle; still has the X off-centre). Position values are not shown (unknown).
6. Switch the guides off; nothing else changes (shown, the first frame without the guide rectangles; still has them). Play it: both strokes run left to right at once and the author calls the animation finished (said; shown : the full X through the picture centre; only shows two small tail fragments, so it is not evidence of the crossing).
7. To make it quicker, the author says to take the keyframes, "the last keyframes" (said), and pull them (dragging towards the start is inferred; only "quicker" is said). Which keys were selected is not clear: comparing the rulers, End's second key and both Start keys moved earlier while End's first key stayed at 0 (consistent with selecting all keys on both layers and dragging towards the start, the first stopping at 0; inferred). Final key positions on the layers' time ruler (shown, read as frames at 8.2 px per frame from the zero line): End keys at 0 and about 18 f; Start keys at about 15 f and about 31 f, identical on both layers. Before this the keys sat at End 0 → about 29 f and Start about 26 → about 48 f (shown on the same ruler; these are the recipe-01 keys). The shortened keys are what the intro clip plays (inferred, matches the played frames).

layout: (measured on the finished intro clip, full-frame without the interface, 1920 × 1080, at 2.6 s; a frame cut from the source, `)
- Cross size at its fullest (just before the tails have moved far): about 530 px wide × 520 px tall including the round caps, i.e. about 27.6 % of the picture width and 48 % of the picture height (the short side). Each arm is about 740 px long along its diagonal including round caps (path vertices about ±362 px plus the caps; "750 px" elsewhere is the same length within measurement error). (measured)
- Over the whole loop the extreme extent seen is x 696–1255, y 283–828, about 559 × 545 px (29 % of the width, 50 % of the height) (measured; the heads and tails are not complete at the same moment, so the biggest single frame is the 530 px one above).
- Cross centre: about x 975, y 556 on a 960,540 frame centre, i.e. about 0.8 % of the width right and 1.5 % of the height below the middle (measured). So centred to within about 1 to 1.5 %.
- Arm angle: both arms 45° off the horizontal (said; shown), crossing at right angles.
- Stroke: about 16–17 px thick measured across a diagonal arm (the horizontal cut through an arm reads 24 px, × 0.707 ≈ 17 px), matching the 16.4 px stroke of recipe 01 (measured). Ends fully round.
- Ground: plain bright teal, RGB about 0,192,183, no shading, no grain, no shadow, no glow (measured; the clip starts from near-black and the ground comes up to teal within the first second, the intro only).
- Line colour as rendered: about RGB 2,118,112, a darker, slightly desaturated teal (measured; screen-recording colour, use as a target only). The stroke colour typed in the stroke dialog in the intro is not shown; in the tutorial's own build the strokes are an olive/mustard on black (shown), so the intro is a restyled finished version: teal ground and dark teal stroke instead of olive on black. Both strokes carry the same colour.
- The two arms are drawn nearly together but not exactly: on the played intro the "\" head leads the "/" head in every drawing frame (measured on consecutive source frames from 2.30 s: head advance in x at 240 px crop scale 20, 32, 56, 150 for "\" against 15, 22, 32, 90 for "/"; at the fast frame "/" is about 50 % drawn against 80 %, and reaches full length one frame later; on frames from 2.2 s the leading head sat at x 871 while the other sat at 823, a gap of about 50 px, up to 60–80 px at peak speed, about half to one video frame). The tails leave with the same small offset ("/" fragment further right than "\" at 2.8 s and 2.9 s). The tutorial's keys on both layers are identical (shown), so the offset is not produced by any step shown; cause unknown (inferred: a one-frame offset on one layer in the intro, or a different pass of the finished clip). A build with identical keys will draw both arms exactly together, which differs from the clip by under one frame. No shadow, no overlap shading at the crossing (the crossing shows the same flat colour, about 4,123,122 at the middle).
- Motion blur (measured on the intro clip, one arm, column profile of the head): head x per video frame 721, 728, 740, 759, 793, 859, 971, 1135, 1183 (up to about 164 px a frame in x on that series, and about 250 px in x on the leading arm's fastest step in a second series; about 230–350 px a frame along the arm at peak). The head's soft edge is 4–8 columns wide at rest (the round cap's own edge) and 23 columns at the fastest-growing frame: about 15–17 px of extra smear at the 110 px step in x (that step is not the peak). Re-measured at the peak step (frames cut from 2.2 s; the leading arm's head jumps from x about 871 to about 1127, about 250 px in x in one frame, the two arms together span a larger step), the head's 10–90 % ramp is about 24 px, about 18–20 px beyond the cap's own 6 px edge: about 0.08 of that frame's travel. That implies a shutter of about 30° or less (smear ≈ speed × angle ÷ 360; inferred), far below the default 180° (which would smear about 125 px at that peak speed). The earlier 110 px reading gave at most 50°; the peak reading is the one to use. So the intro reads as no motion blur or a very short shutter; the softness is mostly the ease and compression (inferred). A build should leave motion blur off.
- Direction: head and tail both travel in each arm's own left-to-right direction, so the "\" arm is revealed from its upper-left end and the "/" arm from its lower-left end; both heads reach the right-hand ends (upper-right for "/", lower-right for "\") last. The left ends are the first to disappear. (measured from the extents' left edge x = 696 holding while the right edge grows 733 → 1255, then the left edge rising 696 → 1255 afterwards.)
- Speed: at the end of the first half the arms grow slowly at first (head pixel count 364 → 3943 over the first 8 frames), then fast (about 4000 → 17800 in one frame), then slow again as the heads arrive; the tails do the same in mirror. Steeply eased moves (inferred, influence about 90–95 %, see timing and easing). Fastest one-frame step about 266–270 px in x against an average of about 31 px a frame (555 px over 18 frames), about 8.7 times the average (assumes one video frame = one comp frame, inferred).

timing and easing: Tutorial keys after the shortening (shown, read from the ruler, ±1 f): End 0 % at 0 f → 100 % at about 18 f; Start 0 % at about 15 f → 100 % at about 31 f (values 0 → 100 from recipe 01; hourglass key icons, so Easy Ease, shown). Both layers carry the same keys in the tutorial's panel (shown); the played intro nevertheless shows the "\" arm slightly ahead of the "/" arm (see layout; cause unknown). The played intro (30 frames visible out of a 60-frame loop, 2.0 s): first pixels at frame 7 after a 1.9 s start (2.10 s in the clip), arms at their fullest about frame 22 (2.6 s), last pixels gone at frame 36 (3.07 s), blank until the next loop starts at 4.07 s. That is about 15 frames of head draw and about 15 further frames of tail clearing, matching the shown keys when the keys begin at frame 7 (inferred; the clip's playback speed is assumed to be real time because loops are exactly 60 video frames). Played ease target (re-measured twice on every source frame 2.0–3.4 s, rightmost x of the line pixels over both arms, arms spanning x 698 → 1253 = 555 px; crop 630,235,700×640; one series quoted): head x per frame 732, 735, 736, 740, 746, 754, 766, 792, 853, 1119, 1161, 1186, 1186 (one frame repeats), 1211, 1229, 1240, 1247, 1252. The series starts at the first pixels (732). Steps between frames: 3, 1, 4, 6, 8, 12, 26, 61 px (0.5, 0.2, 0.7, 1.1, 1.4, 2.2, 4.7, 11 % of the run), i.e. 8 slow frames before the big one, the 8th stepping 61 px (the step that tells a 90 % ease from a 95 % one); then one step of 266 px (about 48 % of the run; (1119−698)/555 = 76 % drawn after it), then a settle, steps exactly as the series has them: 42, 25, 0, 25, 18, 11, 7, 5 px (7.6, 4.5, 0, 4.5, 3.2, 2.0, 1.3, 0.9 % of the run; 133 px in all, 1119 → 1252). The 0 is a repeated frame (a duplicate in the recording), and the 25 px step after it may be two frames of about 12 px; the settle is slower than the 95 % row's 12, 6, 3 %, so the match is approximate. About 96 % (1229, 95.7 %) five frames after the big step, counting the repeated frame as a frame; dropping the repeat, 1229 comes four distinct frames after the big step. The pre-step steps match the 95 % row (…1 2 3 6 12 then 48) well. The head reaches about 90 % (x about 1197) about 13 frames after its first pixels (1197 is first passed by the 13th step, 1211, counting the repeated frame). The tail is the mirror: left edge 768 → 828 → 1076 (one step of 248 px, about 45 % of the run), then slower steps of 51, 24, 18, 14, 8 px. The per-frame steps above are the target; the influence below only approximates them.
Peak step: the measured one-frame step is about 266–270 px, i.e. about 8.7 × the average step (555 px ÷ 18 f ≈ 31 px a frame). (The curve's peak slope is a different figure and is lower; do not mix them.)
Ease to aim for (inferred): speed 0 on all four keys of each layer, with a very high influence, about 90–95 % on both sides (the out side of the first key and the in side of the second key), raised from Easy Ease's 33.3 %. Reason (computed for After Effects' two-key ease sampled once a frame, share of the move per frame): 17 frames at 90 % gives 0 1 1 2 2 4 6 14 40 14 6 4 2 2 1 1 0; at 95 % gives 0 0 1 1 2 3 6 12 48 12 6 3 2 1 1 0 0; 15 frames at 95 % gives 0 1 1 2 3 6 12 51 12 6 3 2 1 1 0. Influence 80–85 % gives only about 22–33 % in the biggest frame (85 % at 17 frames: 33 %), too soft for the played 48 %. An even frame count (18 f at 95 %) splits the fast stretch over two frames (31 + 31 %). So a single step of 40–55 % happens only when the curve's middle falls between two frames, that is with an odd number of frames between the keys (or keys off the frame grid). The keys read from the ruler are 18 f (±1 f), so the true spacing may be 17 f or 15 f; the build should use an odd count (try 17 f) and compare its per-frame steps with the figures above. The influence value is not shown on screen (inferred); the match to the measured step depends on where the frames fall.
variations: Take the later keyframes and pull them closer to make the cross quicker (said, "if you want it quicker"). The author also says the lines can then be put to use elsewhere (said, "putting those lines to use"; no further examples).
pitfalls: none given.
build notes: Take the recipe-01 layer, duplicate it, set Rotation to +45 on one and −45 on the other, and give both the same Position at the middle of the comp (the anchor move is not specified in the video; if the path's own centre is at the layer's origin this is automatic: path vertices (−362,0) and (362,0) with the layer's Position at the picture centre, about +15 px, +15 px for the exact look). Keep the two Trim Paths with identical keys: End 0 % at 0 f → 100 % at 18 f, Start 0 % at 15 f → 100 % at 31 f, a steep S-ease on every key, not the default Easy Ease: speed 0, influence about 90–95 % in and out (inferred; see timing and easing: use an odd key spacing such as 17 f so one frame carries 40–55 % of the move; the default 33 % glides evenly and misses the snap). Stroke width 16.4 px, Round Cap. For the intro look use a ground solid about RGB 0,192,183 and a stroke of about 2,118,112 (targets only). For a 9:16 build, keep the arm length in proportion to the short side: each arm about 70 % of the frame height in a 16:9 comp (750 px of 1080), and the stroke about 1.5 % of the height.
unknowns: how the anchor point was moved (tool, values) and by how much; the Position values of both layers; the shutter angle (measured smear says short or off); the intro's stroke colour value and ground colour values as typed; the exact ease influences and key spacing (about 90–95 % and an odd spacing are inferred from the played steps, not shown); the intro's comp size and whether the clip is played at real time; where the intro's ground fade-in (black → teal over the first second) comes from; whether the first loop's start is at comp time 0.

## Round dots from a shape stroke
id: 01-dotted-stroke
revision: 228e87a2
job: point-at-detail; support: show-time, keep-it-alive
status: proven (accepted 2026-11-14)
what it does for a beat: Turns any stroked line or outline into an evenly spaced row or ring of round dots with no extra layers, for loaders, orbit rings, borders and decorative circles around a title.
what it looks like: A thin white ring of about thirty small round dots circles a short white word on a near-black background, and the ring slowly turns.
ingredients:
- Shape layer with a stroked path (here an ellipse) — built-in; Ellipse tool, stroke on, fill off
- Stroke > Dashes — built-in; the plus button beside "Dashes" inside the stroke
steps:
1. Draw an ellipse with the Ellipse tool on a new shape layer: white stroke, no fill. (shown)
   - Stroke Width: 18 (shown)
   - Fill: off. The toolbar fill swatch is crossed out (shown), and the group still holds a "Fill 1" with its eye switched off (shown). A scripted build must remove or disable that fill so it does not show.
   - Color: white (shown)
2. Open Contents > Ellipse 1 > Stroke 1 and click the plus button beside Dashes twice. (said; shown, after both clicks) The first click adds only Dash and Offset (shown); the second adds Gap (shown).
   - Dash: 10.0 and Gap: 10.0 after the clicks (shown); these are just what appeared, not chosen values
   - Offset: 0.0 (shown)
3. Set Line Cap to Round Cap. (said; shown, the menu open; set)
4. Set Dash to 0. With a round cap, a dash of zero length draws as a dot as wide as the stroke. (said; shown)
   - Dash: 0.0 (said; shown)
5. Raise Gap until the dots are as far apart as you want. (said; shown)
   - Gap: 67.0 in the example, with an 18 px stroke (shown). With the ring at the layout's size a proof build got only 25 dots from Gap 67 and needed about 60.5, the path's length divided by 28, for the layout's 28 dots; work the gap out from your own ring (inferred: found in a proof build, not said or shown)
6. A finishing touch, not part of the spoken trick: the finished ring turns on layer Rotation keyframes, one at 0 s and another around 3 s. (shown only; the end value is not shown)
   - Rotation at first key: 0x+0.0° (shown)
layout: dot ring: 28 dots, outer diameter 0.29 of the comp's width and 0.52 of its height (a true circle), centre at 0.50 across, 0.51 down; each dot about 0.009 of the width across; dot centres about 0.033 of the width apart along the ring; word inside: about 0.085 of the width wide, cap height about 0.048 of the height, centred at 0.50, 0.50 (all measured on a still of the result, shares of the whole comp: the viewer shows the full 16:9 picture at 43.2%)
timing and easing: The finished example turns through layer Rotation keyframes: 0° at 0:00 and a second key at about 3 s (the timeline marker sits near 03:06f in a 23.976 fps comp, shown). The end angle and ease are not given.
variations: The narrator says it works on any line or stroke, straight or a shape outline (said). The gap sets the spacing (said).
pitfalls: none given
build notes: By script: on the stroke group ("ADBE Vector Graphic - Stroke") set "ADBE Vector Stroke Width" to 18 and "ADBE Vector Stroke Line Cap" to 2 (Round Cap). Under "ADBE Vector Stroke Dashes" add "ADBE Vector Stroke Dash 1" (value 0) and "ADBE Vector Stroke Gap 1" (value 67); an "ADBE Vector Stroke Offset" is optional. Check these match names on the build machine before relying on them. The ellipse comes from "ADBE Vector Shape - Ellipse"; leave the fill out or switch it off. To animate, keyframe the layer's "ADBE Rotate Z". The dot count is the path length divided by the gap, so pick a gap that divides the circumference evenly or the dots will bunch where the path closes. That last point is inferred, not shown.
unknowns: The ellipse size. The ring fills roughly a fifth of the comp's width in the viewer, but no size is given. The second Rotation keyframe's value and its ease. The text and background treatment around the ring, which a separate glow layer makes and the tip does not cover. Whether an even dot count was chosen on purpose.

## Arc with a dot at each end
id: 02-line-with-end-dots
revision: 1571ddbc
job: relate-things; support: point-at-detail
status: proven (accepted 2026-11-14)
what it does for a beat: A thin line or arc with a round dot at each end, built inside one shape layer, for orbit segments, connector lines, data callouts and ring loaders.
what it looks like: Three thin white arcs, each with a small round white dot at both ends, sit evenly around a short white word on near-black. Together they nearly close a circle and they move in the finished piece.
ingredients:
- Shape layer holding the dotted ellipse from technique 01 (Dash 0, round cap) — built-in
- A second ellipse group with a plain, undashed stroke in the same shape layer — built-in; Add > Ellipse, or a copy of the group
- Trim Paths — built-in; Add > Trim Paths
- Null object as a parent for several copies — built-in
steps:
1. Start from a shape layer whose ellipse has a dotted stroke, as in technique 01. (inferred; the narration gives no values for the dot group; the values below are shown)
   - Stroke Width: 18.0 (shown)
   - Line Cap: Round Cap (shown)
   - Dash: 0.0 (shown)
2. In the same shape layer, add a second ellipse group with a solid stroke, so there is a thin line on the same path. It sits above the dotted group: "Ellipse 2" above "Ellipse 1". (said; shown)
   - Stroke Width: 3.0 (shown; the timeline shows it changed from 18)
   - Line Cap: Round Cap (shown)
   - Dashes: none, so the line is solid (shown, viewer)
   - Composite: Below Previous in Same Group (shown)
3. Add Trim Paths inside the solid line's group, from the Add menu, and shorten the line to an arc. (said; shown, menu open)
   - Start: 77.0% (shown; dragged up from 70%)
   - End: 100.0% (shown)
   - Offset: 0x+0.0° (shown)
   - Trim Multiple Shapes: Simultaneously (shown)
4. On the dotted group's stroke, drag Gap up until only two dots are left, one at each end of the arc. (said; shown) Why it works: dots fall at the start of the path and then every Gap pixels along it, so a long enough gap leaves one dot at the path start, where the trimmed arc ends, and one more where the arc begins. (inferred; fits it, with one dot at 12 o'clock and one at about 9 o'clock)
   - Gap: 1136.3 (shown, cropped from the full frame in; the screen reader caught 164.3 mid-drag)
5. The finished design repeats this on three layers, parented to one null, laid out around the centre. (shown, layer list; viewer; how they were offset is not shown)
layout: arcs: three arcs of one circle, diameter about 0.27 of the comp's width and 0.47 of its height, centre at 0.50 across, 0.50 down; each arc spans about 82° with gaps of about 32°, 44° and 38° between them, in that order going counter-clockwise from the 32° gap at the top (which lies between about 77° and 110° from the right); line about 0.002 of the width thick; end dots about 0.010 of the width across, roughly four to five times the line width; word in the middle about 0.086 of the width wide, centred at 0.50, 0.50 (all measured on a still of the result, shares of the whole comp: the viewer shows the full 16:9 picture at 43.2%)
timing and easing: none given. The finished arcs move in the result, but no keyframes are shown.
variations: The narrator says it lets you make your own line shapes quickly. The same set-up should work on any custom path, not only ellipses (said).
pitfalls: none given
build notes: By script: in one shape layer, make two groups on the same ellipse ("ADBE Vector Shape - Ellipse" with the same size). Group A, the dots: "ADBE Vector Graphic - Stroke" with width 18, Line Cap 2 (Round), and under "ADBE Vector Stroke Dashes" a "ADBE Vector Stroke Dash 1" of 0 and a "ADBE Vector Stroke Gap 1". Group B, the line: stroke width 3, Line Cap 2, no dashes, plus "ADBE Vector Filter - Trim" inside the group with "ADBE Vector Trim Start" 77 and "ADBE Vector Trim End" 100. Work out the gap rather than eyeballing it (inferred). The second dot must land where the trimmed arc begins, so Gap = (Start% / 100) × the ellipse's circumference: for a circle of diameter d, Gap ≈ 0.77 × π × d. Work it out from the real ellipse size in your build. Do not copy 1136.3: that value implies a circle about 470 px across, but the circle in the viewer measures roughly 400 comp px (63.3% zoom), so the layer may be scaled or the path may differ. Treat the diameter as unknown. Check the path direction too: an After Effects ellipse starts at the top and runs clockwise, so 77–100% is the arc from just above 9 o'clock to 12 o'clock (inferred, consistent). Check the match names on the build machine.
unknowns: The ellipse size (the inferred 470 px does not match the roughly 400 px measured on screen). How the second group was made (a new ellipse or a copy with the dashes removed). How the three arc layers are rotated or offset around the null, and what animates them in the result. The arc colours and glow, if any. The dash settings on the dot group beyond Dash and Gap.

## Text carousel from rotated copies around one pivot
id: 04-carousel-by-rotation
revision: 3a03f5d0
job: list-items; support: reveal-headline
status: proven (accepted 2026-11-14)
what it does for a beat: Builds a wheel of repeated words (or any layer) curving around an off-screen pivot. Use it for list reveals, title wheels and "rolodex" type moments without expressions or plugins.
what it looks like: A stack of short bold phrases in pale mint on a near-black background, fanned out along an arc that bulges to the right of frame. Each phrase is a copy of one text layer turned a few degrees further than the one above it, so the words follow the curve of a large ring whose centre sits far to the left of the words.
ingredients:
- Text layer (or any 2D layer) — built-in
- Pan Behind (Anchor Point) tool — built-in; toolbar (shown, tool highlighted)
- Duplicate layer (Edit > Duplicate, Ctrl/Cmd+D) — built-in (duplicating is said; the command used is inferred)
- Ctrl+Alt (Windows) / Cmd+Option (macOS) drag on a property value with several layers selected — built-in; spreads the change across the selected layers in layer order (said)
steps:
1. Start with one text layer, e.g. a two-word phrase set in a bold sans, light mint on a dark background (shown).
   - Font: a bold geometric sans; the Character panel shows Plus Jakarta Sans Bold (shown)
   - Rotation: 0x+0.0° (shown)
2. Move the layer's anchor point to the spot that should be the centre of the wheel — here well to the left of the words, at about the same height (said; shown — anchor crosshair sits roughly a third of the frame width left of the text). With the Pan Behind tool the text stays in place while the anchor moves (inferred from the tool shown and text not moving).
3. Duplicate the layer as many times as you want items in the wheel (said). In the example there are 55 copies, numbered up to 55 in their names (shown).
4. Show Rotation on every copy and select all the copies (shown, every layer has Rotation twirled open; pressing R with all layers selected is inferred, the keystroke is not shown).
5. Hold Ctrl+Alt (Cmd+Option) and drag the Rotation value of the top selected layer. The top layer stays at 0° and each layer below gets a further equal step, so the copies fan out around the anchor (said; shown).
   - Rotation step while dragging: about −7.8° (shown), then −6.3° (shown); it settles at −6.5° per layer (shown : 0, −6.5, −13.1, −19.6, −26.1, −32.7, −39.2, −45.8, −52.3, −58.8)
   - Direction: negative values, so each lower layer is turned further counter-clockwise (shown)
6. Adjust the drag until the gap between neighbouring copies looks even; the top copy stays at 0°, so 55 copies make 54 steps, and at about 6.53° the ring spans roughly 353°, close to a full turn (inferred).
layout: word wheel: words stacked on the right half, their left ends from about 0.50 to 0.57 of the comp's width, bowing furthest right at the middle word, which is level (centred 0.50 down); the left ends follow an arc of radius about 0.48 of the width (0.85 of the height) whose hub sits inside the comp at about 0.09 across, 0.50 down (fitted from the row spacing, which grows from about 0.11 of the height at 0.63 across to about 0.145 at 0.80 across with the 6.5° step); about ten words show at once, about 0.10 of the height apart at their left ends, tilting more the further they sit from the middle (about 20° at the top and bottom edges); middle word about 0.32 of the width wide, cap height about 0.066 of the height; title block on the left from 0.04 to 0.49 of the width, centred 0.49 down (all measured on a still of the result, shares of the whole comp: the viewer shows the full 16:9 picture at 43.2%)
timing and easing: none given for the build. The finished example rotates the wheel so words scroll past (shown, words move between frames); the copies there are parented to a null (shown, Parent column), but how that null is animated is not shown.
variations: The same Ctrl+Alt (Cmd+Option) drag also offsets layers in time (said; see recipe 05). In the finished example each copy carries a different word and a small index number (shown), not the same phrase.
pitfalls: none given
build notes: By script: set `layer.transform.anchorPoint` to the pivot in layer space (and compensate `position` so the text does not move), duplicate with `layer.duplicate()` N−1 times, then for the i-th layer from the top set `transform.rotation` = −i × step (step ≈ 6.5°, or 360 / N for a closed ring). The Ctrl/Cmd+Alt proportional drag itself is an interface gesture and cannot be scripted; the loop reproduces its result. To spin the carousel, parent all copies to a null placed at the pivot and keyframe the null's Rotation (inferred from the parenting shown).
unknowns: exact pivot coordinates and comp size; font size; text colour value; how the finished carousel is animated (null rotation keyframes, speed, easing); whether the comp in the build is 1920×1080 (the comp runs at 60 fps, shown).

## Graphics riding a spinning real object
id: 03-graphics-orbit-a-real-object
revision: aa669c47
job: list-items; support: keep-it-alive, make-concrete
status: proven (accepted 2026-11-16)
variant of: 04-carousel-by-rotation
differs: the same mechanism as the parent: copies of one layer, each turned a fixed step further about an anchor point moved onto a shared pivot, with the ring spun by parenting it to a rotating parent. Pivot: here the centre of a photographed round object, below the frame (about 1.21 of the picture height down); in the parent an empty point inside the frame, left of the words. Copies: here twelve at 30 degrees, each a whole card (photo in a matte plus caption) gathered under its own master layer, duplicated and turned +30 degrees one at a time; in the parent 55 copies of one text layer at -6.5 degrees, spread in one drag across all selected copies. Both make about a full turn; the step is a design choice (card width against word height). Spin: here every master is parented to the object, which turns by a time expression (time * -20); in the parent the copies are parented to a null whose animation is not shown (rotation keys inferred).
what it does for a beat: Lets a real photographed object drive the motion: a cut-out wheel (or any round object) spins, and a ring of graphic cards fanned around its centre turns with it like a carousel. Use it for a "meet the team" or product-range beat that should feel physical rather than a plain slider.
what it looks like: On a very pale blue-white background, the top half of a cut-out bicycle wheel rises from the bottom edge. Portrait photo cards with white caption tabs stand around it like spokes, each tilted so its bottom points at the hub, and the whole fan turns slowly anticlockwise with the wheel.
ingredients:
- A cut-out photo of a round object (a bicycle wheel PNG with transparency) — your own footage
- Expression on Rotation — built-in
- Shape layers, text layers and a photo layer for one card — built-in
- Parenting (pick whip / Parent & Link column) — built-in
- Pan Behind (Anchor Point) tool — built-in
- Duplicate — built-in; Edit > Duplicate (inferred, the command is not shown)
steps:
1. Comp 1920 x 1080, 23.976 fps, 15 s, with a flat pale background layer. (shown, project panel)
   - Background: very pale cyan-white, about RGB 236–239, 238–250, 242–251 (measured on a frame cut from source)
2. Place the wheel photo so that only its upper half shows: its hub sits below the bottom of the frame, centred left to right. (shown)
   - Anchor Point on the hub: 3157.7, 2236.2 in the photo's own pixels (shown; this value belongs to that image, so put the anchor on your own object's centre)
   - Position: 974.0, 1316.5; Scale: 37.0 % (shown)
3. Spin the wheel with an expression on Rotation: Alt/Option-click the stopwatch and type `time*-20`. (said; expression shown)
   - This turns it 20° per second, anticlockwise on screen (negative). (inferred from the expression and shown on the result: the valve stem moves about 28° in 1.45 s, top moving left, see layout)
4. Build one card upright, centred above the wheel: a portrait photo on top and a white caption tab below it holding two lines of dark text (a bold name and a lighter role) with a short rule above them. Make the white tab the master and parent every other part of the card to it. (said "parent everything to one master graphic"; shown, all parts parented to the tab)
   - Card parts as shown: the photo, a hidden shape used as its matte (eye off), two text layers, a short line shape, one more shape, and the white tab as master (shown)
5. With the master selected, take the Pan Behind (Anchor Point) tool and drag the master's anchor point down onto the wheel's hub. (said "move the anchor point ... to the center of the rotation"; tool highlighted and anchor at the card centre in a frame cut from source; anchor dragged below the frame onto the hub, cut from source)
6. Select the whole card (master and its children) and duplicate it; the copy's children follow the new master. Give the new master Rotation +30°. (said "duplicate my work and offset the rotation"; shown : copy rotated 0x+30.0°, swung clockwise to the right of the first card)
7. Repeat until the cards go all the way round: 12 masters at 0°, 30°, 60° … 330°. (said "revolve around the entire wheel"; lists masters up to the twelfth; the intermediate angles are inferred from 12 x 30° = 360°)
8. Select all twelve masters and parent them to the wheel layer, so they turn at exactly its speed. (said; Parent & Link column shows the wheel for every master)
layout: Measured on a frame cut from source (picture 1560 x 876 px in the full frame, x 826–2386, y 324–1200). Shares are of the picture height H unless marked W.
- Wheel: hub at 0.51 W across and 1.21 H down (below the frame; the shown Position 974, 1316.5 gives 0.507 W, 1.219 H). Outer tyre radius about 0.62 H, so about the top 0.41 H of the wheel shows above the bottom edge. Tyre black, rim silver, thin spokes, one dark valve stem on the rim (measured with a circle fit to the tyre's top edge).
- Cards: about 0.30–0.34 H wide and about 0.40 H tall. The photo takes the top 70 % of the card, with one rounded corner (top right, from its matte); the white tab takes the bottom 30 %. Behind each card a faint paler panel shows, offset up and to the left, and it cuts across the photo's top-left corner. It is roughly the card's size, offset about 0.02–0.03 H, and reads as white at roughly half opacity (estimated by eye). It most likely comes from the card's extra shape layer, the one stacked above the short line (inferred). Card centres sit about 0.89 H from the hub, and the inner (tab) edge about 0.68 H from it, which leaves a gap of about 0.06 H above the tyre (0.10 H in the static frame). Measured.
- 12 cards at 30° spacing. Each is rotated so its bottom faces the hub, like spokes. Five show at once along the upper arc, plus at some angles a sixth cut off at a lower corner (from a sliver to about half a card); the outer ones are cut off by the left and right edges (measured: counted on frames cut at 123.10,: 6, 5 and 6 pieces, the sixth always a corner piece).
- No shadows, no overlap between cards, flat background. In the build every card holds the same photo and caption.
- Motion: the wheel and cards turn together anticlockwise on screen (the valve stem and the cards move left across the top between). 20° per second gives a card speed of about 0.31 H per second at the card centres. Nothing else moves.
- The opening clip of this chapter is a different, pre-made comp: five or more cards, each with a different person and name, on the same kind of wheel. There the cards are parented through a null rather than to the wheel, and the soft drop shadows come from technique 05. It also turns anticlockwise.
timing and easing: Constant speed from the expression (−20° per second, linear); no keyframes.
variations: Any set of graphics can ride any real object that turns; the motion of the object motivates the graphics. (said)
pitfalls: none given
build notes: Wheel: set `rotation.expression = "time*-20"`, anchor point on the hub (for a centred PNG, `[w/2, h/2]` of the source if the wheel is centred in it), position [974, 1316.5] in a 1920 x 1080 comp, scaled so that the tyre radius is about 0.62 x 1080 ≈ 670 px. Card: make the white tab a shape layer and parent the other parts to it. Set the tab's anchor so that it lands on the hub (anchor = hub's comp position converted into the tab's layer space; with an unrotated, unscaled tab at position P and anchor A, set anchor = A + (hub − P) and position = hub). Duplicate the group 11 times by script (`layer.duplicate()` for the master and each child, then re-parent each child copy to its new master) and set the masters' rotation to 30·i. Parent the masters to the wheel last: setting `.parent` by script keeps their look at the current time, so do it at time 0, where the expression gives 0°, to keep the layer values clean.
unknowns: The card's own sizes in pixels, its fonts, the photo matte's corner radius, the pale backing panel's size and opacity (read here only from the picture). The rotation values of copies 3–12 (inferred 60°…330°). Whether the master's tab or the photo is centred on the radius. What the adjustment-style layer at the top of the stack does, and what effects the wheel layer and the background carry (fx switches on; no shadow or grade is visible in the result). The mouse pointer is inside the picture throughout the result window, so no fully clean frame exists; it sits just left of the top card's caption tab.

## Chained copies of a swinging card, placed with a helper null
id: 04-duplicate-cards-round-the-pivot
revision: fafb7596
job: list-items; support: keep-it-alive
status: unproven
variant of: 04-carousel-by-rotation
differs: the same mechanism as the parent: copies of one layer, each turned one fixed step further about a single shared pivot, so they fan out round a wheel (parent steps 2–5, the source video.md L168–L173), with the copies of the finished wheel parented to a null (L176; that the wheel is spun by keying that null is inferred, L180). What is copied: here a whole card set (matte shape, photo, headline, tags, boxes, logo: eight layers), each copy's children still parented to its own copied matte (step 1); in the parent one text layer, 55 copies (L169). Pivot: here the anchor of the null the card hangs on, inherited from 02 (ingredients); in the parent each copy's own anchor point, moved to a spot well to the left of the words at about the same height, the text staying put (the Pan Behind tool is inferred there) (L168); the hub sits at about 0.09 across, 0.50 down, inside the title block's 0.04–0.49 (layout, L175). Step: here 34°, one swing step, set by duplicating the pivot null, deleting its keys and expression, rotating that static copy to +34°, parenting the copied matte to it and then re-parenting the matte to the looping null, which folds the step into the matte's own rotation (+57° on its first key) (steps 2–6); in the parent −6.5° per layer, spread over all the selected copies in one Ctrl+Alt (Cmd+Option) drag on Rotation (L171–L172). Count: here six cards, a count inferred from the layer numbering (step 8); 55 in the parent (L169). Motion: here every copy rides the main null's looping step rotation from 02, and the copy's Scale and Rotation keys from 03 are slid later so its tilt-and-shrink fires as it reaches the top: one full cycle (24 f) for the first copy, shown, and k × 24 f for copy k in the build notes, the other copies' offsets not shown (steps 7–8, build notes); in the parent the finished wheel turns, words scrolling past, and its copies are parented to a null, but how the wheel is animated is not shown (L176, L183; that the null carries the turn is inferred, L180), and nothing is offset in time. Media: here each copy's photo is replaced by dragging an image from the Project panel onto its media layer, then rescaled (31–36 %) to fill the card (steps 9–10); in the parent the finished example gives each copy a different word and a small index number (L177).
what it does for a beat: Turns one looping swing card into a carousel of several cards that follow each other round the same pivot, one swing step apart, so a new card always arrives as the previous one leaves. Reach for it for product, photo or profile carousels where each beat shows the next item.
what it looks like: A cream background with one upright rounded photo card (a woman in a cap over a red text panel with a two-word headline and two pill tags) held in the centre, while smaller copies lean in from the lower right and fall away to the lower left on the same arc; after the media swap the copies carry different photos.
ingredients:
- The swinging card from 01-rounded-shape-matte-media-card, 02-pivot-null-swing-loop and 03-tilt-and-shrink-on-swing (matte card with its media, text and graphics parented to it; matte parented to a pivot null whose Rotation is keyed 0 f +34°, 17 f 0°, 24 f 0° with loopOut("offset"); matte Scale/Rotation keyed 0, 17, 24, 41 f)
- Duplicate (Edit > Duplicate) — built-in; menu path or shortcut not shown (inferred)
- A second null object used only as a placement helper — built-in
- Parent & Link column — built-in (shown)
- Replace layer source by dragging an image from the Project panel onto a selected layer — built-in; modifier key not shown (inferred)
steps:
1. Select every layer of the card (matte, media, logo, headline, tags and boxes) and duplicate them, so a second card set exists whose children are parented to the copied matte (said "duplicate all four elements"; shown : copies named with a "2", children parented to the copied matte, copied matte still parented to the main null)
   - The narration says four elements; the screen shows eight card layers duplicated (logo, two tag texts, two boxes, headline, image, matte). Screen wins.
   - The copied set lands directly above its source set in the layer stack (shown in a, Matte-2's set at layers 3–10 above Matte-1's set at 11–18); each later copy goes above the one before, so Matte-6's set ends up at the top (shown). This order decides the overlaps: a later card is drawn in front of an earlier one (see `layout`). Keep it when building
2. Duplicate the main pivot null once (said; shown : a second null at the top of the stack, still carrying the rotation keys)
3. On the duplicated null, delete the Rotation expression and keyframes so it is static (said; shown : stopwatch off, Rotation 0x-0.0°)
4. Parent the copied matte to the duplicated null (said; shown : copied matte's parent reads the second null)
5. Rotate the duplicated null by the same angle as one swing step of the main null, so the copy moves one step round the arc (said "the same amount" as the initial rotation; shown)
   - Rotation: 0x+34.0° (shown; the drag passes +35° and settles at +34°)
   - With Null 1 at 0° the copy now leans in from the lower right while the original stands upright (shown)
6. Re-parent the copied matte to the main (looping) null (said; shown : copied matte's parent reads the first null). The helper null is left in the comp, unparented and unused (shown)
   - After re-parenting, the copied matte's first Rotation key reads 0x+57.0° (shown) — the original +23° lean from 03 plus the helper's +34° folded in by the parenting (inferred sum)
7. Slide all of the copied matte's Scale and Rotation keyframes later in time so its tilt-and-shrink fires when the copy reaches the top, one cycle after the original (said "offset" the keys; the narration says position and rotation, the screen shows Scale and Rotation being dragged — screen wins; shows the keys while the drag is still going, tooltip visible; landed positions shown in a)
   - Offset: about 24 f (one full cycle of the null) — first key moved from 0 f to 1:00 (24 f at 23.976 fps); keys now at about 24, 41, 48 and 65 f (measured on the ruler in the cut; is mid-drag)
8. Repeat steps 1–7 to add more cards until the arc is filled (said "continue the process"; shown : mattes numbered 4, 5 and 6 in the visible part of the stack, each parented to the main null, children of each parented to their own matte; also lists a matte numbered 3; six cards in all inferred from the numbering, no frame lists all six at once)
   - Per-copy helper rotations and key offsets for cards 3–6 are not shown
9. To change a card's photo, select its media layer in the timeline and drag a new image from the Project panel onto it so the layer keeps its parent and matte (said; shown : media layer selected while an image is dragged from the Project panel; : the media layers now show different image files with the same parents)
10. Resize and reposition the new image to fill the card (said; shown)
   - Scale on the swapped images: 31.0%, 35.0%, 36.0% (shown; each value depends on the source image size)
layout: background the flat cream solid of 01 (RGB about 247,244,237); cards flat with no shadow, as in 01. At the result frame two cards show: the first card (the original) nearly upright in the centre, about 29% of the picture width and 67% of the picture height, top edge about 17% and bottom edge about 85% down (measured on a still of the result; it is still finishing its rise, upright), and the first copy at the lower right, its centre about 78% across and 78% down, at 68% scale and leaning about +57° (position measured; scale and lean from 03 and step 6; its left edge rises at about 33° from horizontal, which agrees). The left slot is empty at that moment because no card comes before the first one; it fills from the second step on: the cards are still mid-step (the first copy tilted and rising towards the centre, the original still travelling to the lower left, a third card entering at the lower right), and they have settled: the original at the lower left, partly cut by the bottom edge, the first copy upright in the centre, the third card at the lower right (cuts at 213.3,:, each cropped 626,289,1308,736). Stacking: each later card is drawn in front of the one before it, so the incoming card at the right covers the centre card's lower-right corner, and the outgoing card at the left sits behind the centre card, whose lower-left corner covers its upper-right corner (shown in those cuts; it follows from the layer order in step 1). Each card carries its own photo after the media swap (steps 9–10): the centre card a woman in a green cap, the incoming one a man in a dark jacket, the next a woman in a beige cap. Motion: right to left; the cards hold through the null's 7-frame key hold (comp frames 17–24 of each 24-frame cycle), which reads as about 12–15 still comp frames because of the long eases either side, then all step together one slot to the left, each card's centre moving about 27% of the picture width, almost all of it in about 5 comp frames, about frames 29–33 of the second cycle (in the recording, where the preview runs at about real time), peaking at about 1.5 picture widths per second (as measured for 02); a card grows to full size and stands upright as it reaches the centre and shrinks and leans outward as it leaves (03)
timing and easing: 23.976 fps; main null keys 0 f +34°, 17 f 0°, 24 f 0° with loopOut("offset") (from 02); each copy's matte Scale/Rotation keys shifted later by one 24-frame cycle per step (shown for the first copy only); eases as set in 02 and 03
variations: swap in any picture or video per card (said); "continue the process" for as many cards as wanted (said)
pitfalls: none given
build notes: by script — duplicate the card layers with layer.duplicate() (re-point each child's parent to the new matte; AE does this when the matte and its children are duplicated together). Easiest equivalent of the helper-null trick: for copy k, set its matte parent to the main null and add k×34° to every Rotation keyframe value of the copied matte (ADBE Rotate Z), then shift every Scale and Rotation key by k×24 frames (k×24/23.976 s) — read each key's time/value, removeKey, setValueAtTime at the new time, re-apply ease. Or reproduce literally: addNull(), set its anchor/position equal to the main null's, Rotation = k×34, matte.parent = helper, then matte.parent = mainNull (AE folds the helper rotation into the matte's transform). Media swap: mediaLayer.replaceSource(newFootageItem, false), then set Scale to fit. Note that keys shifted later leave the copy at its first-key state before 24 f; the video does not show a loopIn or pre-roll.
unknowns: how cards 3–6 were placed (helper rotations of 68°, 102°… or −34° are not shown) and their key offsets; whether the helper null is deleted later; the modifier key used for the media swap (Alt/Option-drag inferred); position values of the swapped images; total card count in the final comp beyond the six mattes listed; comp length. The result window is just after the span end (the playback, before the template advert) because no clean in-span frame shows the finished carousel; frame is a cut from the source video, not a kept frame.

## Soft word-by-word rise-and-fade text reveal
id: 18-smooth-text-reveal
revision: 8c8e30dd
job: reveal-headline
status: proven (accepted 2026-11-14)
what it does for a beat: Use for a headline or tagline that should arrive gently, words sliding up and fading in one after another with a smooth overlap, with no per-word keyframes.
what it looks like: A two-line bold sans headline in near-black on an off-white background; words rise a short distance and fade from grey to solid left to right, each overlapping the next (: the first three words solid, the fourth still pale and low). The fan of photo cards above, the underline under one word and the small button below are separate layers with their own animations (shown, separate layers parented to a null), not part of this technique.
ingredients:
- Text animator with Position and Opacity — built-in; text layer > Animate > Position, then Animator 1 > Add > Property > Opacity (said; shown)
- Range Selector Advanced options — built-in (shown)
steps:
1. On a text layer add a Position animator (said; shown, Animator 1 with Position)
2. Add Opacity to the same animator via its Add menu (said; shown, cursor on Add)
3. Push the animator's Position down and set its Opacity to 0% (said)
   - Position: 0.0,115.0 at first (shown), later changed to 0.0,75.0 (shown; not said)
   - Opacity: 0% (said; shown)
4. Open Range Selector 1 > Advanced and set:
   - Based On: Words (shown; not said)
   - Units: Percentage, Mode: Add, Amount: 100% (shown, left at default)
   - Shape: Ramp Up (said; shown)
   - Ease High: -50% (said "like -50"; shown)
   - Ease Low: 100% (said; shown)
   - Randomize Order: Off (shown)
   - Start 0%, End 100% left at default (shown)
5. Keyframe Range Selector Offset from -100% to 100% (said)
   - Offset: -100% at 0:00:01:05 comp time, the layer's in point (shown)
   - Offset: 100% at 0:00:03:06 (shown)
6. Play: the words rise and fade in left to right (shown mid-reveal, finished)
   - The text layer is parented to a null (shown : parent column reads "3. Null 1"); through the reveal the whole block holds still about 11.7 % of the comp's height above its final place (first word's ink top at about 43.4 % down, against 55.2 % when finished), then drops into place in about 0.4 s as the last two words arrive, slow at first, fast, then slowing into the stop; it does not drift while the earlier words reveal (measured on, in the result crop). The parent null most likely carries this move (inferred; its keyframes are not shown)
layout: crop is the whole comp at 43.5 % (comp edges at the crop edges, measured on a still of the result); finished headline: centred on 50 % across; line 1 spans 19.9-80.1 % across (60 % of the comp's width), ink 55.2-61.9 % down; line 2 spans 32.3-68.1 % across (36 %), ink 66.3-73.1 % down; line to line 11.1 % of the comp's height (measured on a still of the result); mid-reveal: a settled word's ink is about 7 % of the comp's height tall and the word still entering sits about 3.5 % of the comp's height lower and mid grey, about half the 75 px push (measured); the whole block holds about 11.7 % of the comp's height above its final place until the last two words arrive, then drops in about 0.4 s (measured on) (all shares of the whole comp)
timing and easing: Two Offset keyframes, -100% at comp frame 29 (0:00:01:05) and 100% at frame 78 (0:00:03:06) in a 23.976 fps comp, about 49 frames / 2.0 s (shown). Both keyframes are linear diamonds (shown, cropped); the softness comes from Ramp Up plus Ease High/Low, not from keyframe easing (inferred). The block's separate drop runs from about 383.2 in the source, over the last two words (measured).
variations: none given
pitfalls: none given
build notes: Text layer > Text > Animators: addProperty("ADBE Text Animator"); in its Properties add "ADBE Text Position 3D" (0,75) and "ADBE Text Opacity" (0). Range selector "ADBE Text Selector": Advanced > "Based On" = Words (3; menu order Characters 1, Characters Excluding Spaces 2, Words 3, Lines 4; from memory, verify in After Effects), "Shape" = Ramp Up (2; from memory, verify in After Effects), "Ease High" -50, "Ease Low" 100; keyframe "Offset" -100 → 100 with linear interpolation. All settable by script.
unknowns: whether Position 115 or 75 was the intended final value (75 is what the end state shows); font size and font (two different fonts appear in the character panel across frames); whether the author also changed anything on the layer's own transform; the parent null's keyframes and easing (not shown; the hold about 11.7 % high and the drop of about 0.4 s are measured, see step 6).

## Letters tumble in from just in front of the lens, one after another
id: 05-per-character-3d-fly-in-ramp-up
revision: 95094a0c
job: reveal-headline; support: add-impact
status: unproven
variant of: 18-smooth-text-reveal
differs: the same mechanism as the parent: one text animator carrying a Position offset and a second property, its Range Selector 1 Offset keyed from −100 % to 100 %, with Advanced > Shape Ramp Up and Ease Low 100 %, and Units Percentage, Mode Add, Amount 100 %, Start 0 % and End 100 % left as they are (parent steps 1–5, the source video.md L685–L700). Second property: here Rotation with Enable Per-character 3D on, X 0°, Y 76°, Z 79° (steps 1–2); in the parent Opacity 0 % (L689). Position: here 0,0,−530, then 0,−35,−530, a negative Z that starts each letter between the word and the camera and lifts it clear of the floor (steps 3, 8); in the parent 0,115, then 0,75, a drop below the line (L688). Based On: here Characters (step 5); Words in the parent (L691). Ease High: here 0 %, left at its default (step 6); −50 % in the parent (L694). Order: here Randomize Order On, Seed 0, as an option (step 9); Off in the parent (L696). Keys: here 0:00:00:00 to 0:00:04:01, the second key dragged later from about 2.84 s, both made Easy Ease (steps 4, 7, 10); in the parent 0:00:01:05 to 0:00:03:06 (L699–L700), linear diamonds (timing, L704). Scene: here extruded, textured 3D letters in a lit Advanced 3D scene, each dragging its own shadow across the floor as it flies (ingredients); in the parent a flat two-line headline on off-white (L680), its layer parented to a null, and the whole block drops into place, most likely on that null (inferred in the parent, L702; the null's keyframes and easing are unknown, L711).
what it does for a beat: A smooth, weighty title entrance for extruded 3D type: each letter starts turned and in front of the lens, then swings into place in a rolling wave, so the word assembles itself without any hard pop.
what it looks like: The frame starts as plain sky; tumbling, rust-textured letters arrive one at a time, each first seen large and close to the lens and spun on two axes, and each shrinks back into its place on the floor with its shadow under it. With random order on, the letters arrive out of sequence: the fourth and fifth letters come in through the right edge, the second drops in from above, the third swings in over the right half, and the first comes in last through the left edge.
ingredients:
- Text animator with per-character 3D (Animate > Enable Per-character 3D) — built-in; shown
- Animator properties Rotation (X, Y, Z Rotation) and Position — built-in; Animate menu shown, Add property menu shown
- Range Selector 1 with its Advanced group (Shape, Ease High, Ease Low, Randomize Order) — built-in
- The lit scene the animation plays in, already built before this span (top to bottom: a point light, a parallel light, an environment light, the text, a floor solid, a backdrop solid) — built-in. Its figures, so this recipe stands alone:
  - Comp 1920x1080, 23.976 fps, Advanced 3D renderer (the renderer, extrusion, bevel and rust-and-pale-blue texture material come from 01); seen through the default active camera in this span, through 06's camera in the result
  - Text: one word of five capitals, Character panel Poppins Black, 100 px, Tracking 17 with the text layer selected (shown). The tracking was 0 at the end of 04 (where two letters touch) and is changed off screen between the two spans: set it to 17 so the letters stand with small gaps and do not collide as they tumble (shown; the word is about 2–3% of the picture wider here than in 04 under the same default camera, 76% against 74% of the width: measured). Layer transform: Anchor Point 151.4,-35.7,0.0, Position 960,540,0, Scale 472% (shown)
  - Backdrop (02): a 2D comp-size solid, pale sky blue RGB about 181,231,252 (#B5E7FC), at the bottom of the stack
  - Floor (02): a duplicate of the backdrop made 3D, X Rotation 90°, Position 960,721,0, Scale 627%, Material Options > Accepts Shadows: Only, so it keeps the backdrop colour and shows only shadows; before the first letter arrives the frame is flat sky with no visible floor (measured:, grey 221 everywhere)
  - Environment light (02): Intensity 187%, Casts Shadows On, Shadow Darkness 100%, X Rotation -25°, Y Rotation keyed linearly 235° at 0:00:00:00 → 195° at 0:00:04:23; this backlight casts every letter's shadow toward the camera, so each flying letter drags its own soft shadow across the floor
  - Parallel rim light (03): Position 2920,-100,2663.3, Point of Interest 960,540,0, Casts Shadows Off, Intensity 216%
  - Point fill light (04): Position 456,530,-666.7, Intensity 100%, Falloff Smooth, Radius 589, Falloff Distance 373, Casts Shadows Off; it brightens the first letter's face by about two-fifths
  - the three lights keep the values they had at the end of 04 (no change to them is shown between the spans: inferred)
steps:
1. Twirl open the text layer, from Animate, choose Enable Per-character 3D (said "enable per character 3D"; shown menu open, ticked)
   - Note: the same Animate menu in this version also lists Front, Bevel, Side and Back submenus (greyed here) beside the usual properties (shown)
2. From Animate add Rotation; with per-character 3D on it brings X Rotation, Y Rotation and Z Rotation (said "add like a rotation value"; shown hovering Rotation, animator with three rotations)
   - X Rotation: 0x+0.0° (shown)
   - Y Rotation: 0x+76.0° (shown)
   - Z Rotation: 0x+79.0° (shown)
3. Add Position to the same animator (said "add in a position"; shown property menu, Position row in Animator 1; the exact click path Add > Property > Position is inferred)
   - Position: 0.0,0.0,-530.0 — a negative Z so the letters start between the word and the camera (said "come past the camera"; shown). In scene-free terms: the animator's position is in the text layer's own space, so the layer's Scale of 472% makes -530 about -2500 comp px; with the default camera 2666.7 px from the word, each letter starts about 165 px in front of the lens, about 94% of the way from the word to the camera (inferred from the values; it is why each letter is first seen huge and cut by a frame edge)
4. Open Range Selector 1 and keyframe Offset from -100% to 100% (said; shown)
   - Offset at 0:00:00:00: -100% (shown)
   - Offset second keyframe: 100%, first set at 0:00:02:20 (shown; position on the ruler matches ~2.84 s)
   - Start 0%, End 100% left at defaults (shown)
5. Under Advanced, set Shape to Ramp Up (said "set the shape to ramp up"; shown dropdown open, landed)
   - Units: Percentage, Based On: Characters, Mode: Add, Amount: 100% (all defaults; shown)
6. Set Ease Low to 100% (said; shown)
   - Ease High: 0% (left at default; shown)
7. Make both Offset keyframes Easy Ease (said "feel free", F9 is said; shown, keyframes changed from diamonds to hourglass easy-ease icons)
8. Lift the animator's Y so the letters do not cut into the floor while they travel (said; shown)
   - Animator Position: 0.0,-35.0,-530.0 (shown; X passes through 8.0 while being scrubbed, then returns to 0.0). In scene-free terms -35 is about 165 comp px up at Scale 472% (inferred)
9. Optional: under Advanced turn Randomize Order on so letters arrive out of order (said "optional"; shown)
   - Randomize Order: On, Random Seed: 0 (shown)
10. Drag the 100% Offset keyframe later, from about 2.84 s to 0:00:04:01, to slow the whole wave down (not said; shown key at ~2.84 s, key selected at 0:00:04:01 with Offset 100%)
11. The work area end is moved along the way (about 4.3 s, about 3.4 s, about 4.1 s); it only limits the preview and does not change the result (shown)
layout: all shares are of the result crop 730,350,1510,845, which lies within 8–17 px of the viewer picture's edges (viewer x 724–2257, y 344–1206), so they are near-true comp shares through 06's camera. Comp time = real time − in this playback (measured from the red playback line in the timeline, 178 px per ruler second: 0.53 s at 334.55, 1.15 s at 335.2, 2.02 s at 336.0, 3.03 s at 337.0, so it plays at real speed). The red preview-time line is the time display that moves across the window; the timecode field stays parked at 0:00:04:23 through this playback and at 0:00:04:01 through 05's own playback (read on frames), so the parked timecode does not make the result a still.
  - named frame (comp about 1.15 s; cut from the source video), letters mid-flight: the second letter nearly in place, slightly tilted, at about 28–49% of the width and 22–69% of the height; the third letter huge, tilted and soft, swinging across about 52–89% of the width from near the top edge (2%) to 73% of the height, in front of the fourth letter; the fifth letter landed at about 79–96%; the first letter not yet in; the floor shadows under the landed letters, plus a large soft shadow at the bottom centre from the third letter (grey about 85 against the sky's 221 at 90–98% of the height) (measured by eye on the crop and by grey level, ±2%)
  - settled word, frame (comp about 2.8 s): word spans about 11%–92% of the width, centred; letter tops at about 33% and bases at about 67% of the height, so the capitals are about a third of the picture height; letters at rest at about 11–28%, 28–44%, 44–64%, 64–78% and 78–92% of the width (measured). In this technique's own framing (default camera, no push, crop 640,262,1366,764, arrow in frame) the settled word spans about 13%–89% with tops at about 33% (measured), so 06's push makes it a little larger
  - floor shadow: the word's own shadow from the environment backlight (02), toward the camera, full width. Top edge about 69% of the height under the word and 72% at the frame edges; darkest at 75–78%, about 0.35–0.5 of the sky level (grey 78–107 against 221), lightening to about 0.7 (grey 150–160) at the bottom edge (measured on columns at 3%, 50% and 97%)
  - background: flat pale sky blue RGB 181,231,252 (grey 221), no gradient (measured)
  - motion, letter by letter (Random Seed 0, same order in 05's own playback and in 06's; comp times from 06's playback; letters named by their place in the word, 1 = leftmost) (measured on frames cut every 0.1 s):
    - 4th letter first: seen at about 0.6 s entering through the right edge in the upper half, turned about 45°, moving left and down; upright by about 0.8 s at about 80–90% of the width, then creeps left into its place (64–78%) by about 1.5 s
    - 5th letter: enters through the right edge at letter height at about 0.9 s, slides left into place (78–92%) by about 1.2 s
    - 2nd letter: seen at about 1.0 s huge, through the top edge over the upper middle (about 15–65% of the width), dropping down and to the left as it shrinks; near its place by 1.2 s, settled by about 1.4 s
    - 3rd letter: seen at about 1.1 s huge over the right half (about 55–100%), swings left as it shrinks, lands at 44–64% by about 1.5 s
    - 1st letter last: enters through the left edge at about 1.3 s huge, lands at 11–28% by about 1.7 s
    - speed: each letter takes about 0.3–0.5 s from first sight to near rest; crossing the frame edge it moves at roughly the picture's width per second (the 4th letter covers about 20% of the width in 0.2 s), then slows to a crawl over its last 0.2–0.3 s; starts come about 0.1–0.3 s apart; the word is down by about 2.0 s except the first letter, which creeps the last 1% of the height until about 2.5 s (its top at 31.4% at 2.0 s, 32.3% at 2.25 s, 32.7% at 2.5 s and after: measured); nothing visible moves after that except 06's camera push (word width 82.6% at 1.7 s, 80.8% at 2.0 s, 81.5% at 3.1 s: measured)
    - every letter is seen nearest the camera first and lands upright; no letter is seen behind the word
timing and easing: comp is 23.976 fps (shown). Range Selector Offset: -100% at 0:00:00:00 → 100% at 0:00:04:01 (final; first set at 0:00:02:20), both keyframes Easy Ease (shown). The animator's own Position and Rotation values are static; only Offset is keyframed. Shape Ramp Up with Ease High 0% / Ease Low 100% gives each letter a soft landing. On screen the visible motion runs from about 0.6 s to about 2.0 s of comp time, plus the first letter's last 1% creep to about 2.5 s; the second half of the 4.04 s Offset ramp moves almost nothing that can be seen (measured; that this comes from Ease Low 100% and Easy Ease is inferred). A build whose letters are all down by about 2–2.5 s is right.
variations: the narrator says there are many ways to animate type and this is one; Randomize Order is optional (said); easy-easing the keyframes is optional (said); raise Y only if letters clip the floor (said)
pitfalls: without Ramp Up the animation does not behave correctly (said, paraphrased); letters can dip into the floor during the move unless the animator Y is raised (said)
build notes: textLayer.threeDLayer = true and textLayer.threeDPerChar = true. Animators: textLayer.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); in its "ADBE Text Animator Properties" add Position (ADBE Text Position 3D) [0,-35,-530], X Rotation (ADBE Text Rotation X) 0, Y Rotation (ADBE Text Rotation Y) 76, Z Rotation (ADBE Text Rotation) 79. Range Selector 1: Offset (ADBE Text Percent Offset) keys at 0 s = - (0:00:04:01 at 23.976) = 100, then setTemporalEaseAtKey with KeyframeEase(0, 33.33) on both and KeyframeInterpolationType.BEZIER. Advanced: Shape = Ramp Up (ADBE Text Range Shape), Ease High (ADBE Text Levels Max Ease) 0, Ease Low (ADBE Text Levels Min Ease) 100, Randomize Order (ADBE Text Randomize Order) 1, Random Seed 0. Confirm match names and the Shape enum index in the installed After Effects 27 before relying on them. Set the text's Tracking to 17 (TextDocument.tracking = 17). The text layer's own transform in the tutorial: Anchor Point 151.4,-35.7,0.0, Position 960,540,0, Scale 472% (shown); if the text is built at another scale, keep the scene-free start (about 165 px in front of the lens, about 165 px up) rather than the -530/-35 values. Build the lit scene listed under ingredients first. Another font or seed gives another order: compare the build letter by letter with the order in `layout` only when Seed 0 and a five-letter word are used. The animation itself is all scriptable.
unknowns: no clean result exists for this technique alone: its own playback has the mouse arrow inside the viewer in every frame once the letters appear. The result named above is 06's playback of the same entrance (frame, cut from the source video; the settled frame is saved beside it); in it the depth-of-field blur on near letters and the slight camera push come from 06, not from this technique — in 05's own playback the near letters are sharp (shown). This technique gives the letters' paths, rotations, order and timing. Comp duration and work area length beyond ~4 s are not given; Random Seed is left at 0 and no other seed is tried; whether Easy Ease came from F9 or a menu is not seen

## Caption that fades in dim, fills to full word by word, sharpens from a blur and keeps growing
id: 13-text-fill-in-blur-and-scale-finish
revision: e5af270d
job: reveal-headline; support: keep-it-alive
status: proven (accepted 2026-11-26)
variant of: 18-smooth-text-reveal
differs: the same mechanism as the parent: a text animator holding an Opacity property, its Range Selector 1 Advanced > Based On set to Words, and a keyed sweep of the selector so the words arrive one after another (steps 2, 4, 5; parent steps 2-5, the source video.md L686-L699). Units Percentage, Mode Add and Amount 100 % are the same defaults here (step 5) and in the parent (L692). Animator contents: here Opacity alone, about 10-15 % so the words show as a faint ghost, the final value unread (step 2, unknowns); in the parent Position (0,115 then 0,75) plus Opacity 0 % so the words start hidden and below the line (L688-L689). Which selector property is keyed: here Start 0 % to 100 %, over about 0.7 s, 12:00 to 12:19 (step 4); in the parent Offset -100 % to 100 % over about 2.0 s, with Start 0 % and End 100 % left at default (L697-L700). Selector shape: here Shape Square with Smoothness 100 % (step 5); in the parent Shape Ramp Up, Ease High -50 %, Ease Low 100 % (L693-L695). Extra layers of finish here, none in the parent's section: the whole layer's Opacity keyed 0 to 100 % (step 3), Gaussian Blur Blurriness 25 to 0 landing at about 12:00 (step 6), a new null with Scale 100 to 205 % parented above the earlier null so the block swells (steps 8-9), then the text layer's own Scale cut from 7.1 to 4.5 % and Leading opened to 132 (step 10), and Easy Ease on the keys (step 11); the parent's keys are linear diamonds, its softness coming from the ramp rather than key easing, which the parent itself marks inferred (L704 timing). Scene: here three centred white lines inside a glowing ring on black (layout); in the parent a two-line near-black headline on off-white, its layer parented to a null that the parent infers carries a drop into place, with the null's keyframes unknown (L702, L711).
what it does for a beat: Closing caption for a hero graphic. The words are readable only as a faint ghost at first, then light up one word at a time while the block sharpens and slowly swells, so the shot never stops moving.
what it looks like: Three centred lines of white sans text sit inside a glowing blue-to-cyan ring (the ring is the finished example's orb, drawn as several echoed outlines on black). The text starts as a dim, soft ghost, fills to solid white word by word, and the block then keeps creeping larger.

ingredients:
- Text layer, centred, white fill, three lines — built-in; paragraph text (said: "add a paragraph", fill to white said)
- Text animator with an Opacity property and a Range Selector — built-in; Animate arrow on the text layer, shown
- Gaussian Blur — stock; effect named on screen in the Effect Controls (shown)
- Null object (a new one) with Scale keys, the earlier null parented to it — built-in; Layer > New > Null Object (menu named by the narrator, not on screen)
- Text layer's own Scale, already cut to 7.1 % before this technique starts and then to 4.5 % — built-in; Properties panel (shown)
- Easy Ease on keys — built-in; selected keys, F9 (said)

steps:
1. Put the three-line text in the middle of the comp, fill white, centre-aligned. The text sits inside the ring. (said: add paragraph, centre, white; position inferred)
2. Add a text animator with Opacity, set its value to about 10–15 % so the words are barely visible. Wording is "10, maybe even 15"; the field is seen being typed as 10 (said; shown)
   - Animator Opacity: 10 % typed (shown); the narrator then suggests 15 % and the final value is not read (unknowns)
3. Fade the whole layer in: key the layer's Opacity from 0 % to 100 % over a short span (said; 0 % key shown, 100 % shown)
   - The author says the text is hard to read at this point on purpose, because of the animator's low opacity. (said)
4. In the animator's Range Selector, key Start from 0 % to 100 % to fill the text in. Start 0 % → 100 %; 100 % at comp time 0:00:12:19 (shown), Start 0 % at 12:00 (shown timeline). (said; shown)
5. Under the Range Selector's Advanced group set Based On to Words, so the fill reaches one word at a time. (said; shown : Based On Words, Units Percentage, Mode Add, Amount 100 %, Shape Square, Smoothness 100 %)
6. Add Gaussian Blur to the text layer and key Blurriness 25 → 0, finishing at about 12:00, just as the Start key begins to move (not at 12:19). Blur 25 shown typed (shown crop), 0.0 landed (shown, comp time 12:00, Start still 0 %). Start key of the blur at about 11:15 (inferred from key positions). Blur Dimensions reads "Horizontal and Ve…" (truncated on screen; Horizontal and Vertical is inferred), Repeat Edge Pixels on (shown). (said; shown)
7. Link the text to the orb's shape layer or null so it moves with the ring. (said: either will do; the text layer's Parent column reads a shape layer, and no frame ties the text to either null, so how the text follows the later scale-up is not shown)
8. Create a new null and parent the earlier null (the one already scaled to about 416 %) to it. (said; shown : the new null sits above the earlier one, whose parent reads the new null; earlier null's Scale reads 416 %)
9. On the new null key Scale from 100 % to 205 %, so growth continues after the fill. 100 % key at about 10:22 and 205 % at 12:23 (inferred from key positions; shown for 100 %), 205 % shown Properties panel. Narrator: press S, set a key, drag the value. (said; shown)
10. Make the text smaller and open the line spacing, on the text layer. (said: "a bit smaller", "more spacing")
   - Text layer Scale: 7.1 % (shown, Properties panel crop) → 4.5 % (shown). Position moves with it: -106.5, -95.5 → -105.5, -104.6 (shown).
   - Font size stays 77.5 px (shown): the smaller text is the layer Scale, not the font size.
   - Leading: Auto, then a typed 77 (probably mid-typing), 132 landed. (shown)
   - This cut shrinks the text block to about 0.63 of its width (25.9 % → 16.5 % of picture width, measured vs) while the ring stays the same size: 4.5/7.1 = 0.63, so it matches.
11. Select the keys and Easy Ease them (F9). (said: F9; menu not on screen, so the Easy Ease name is inferred)

layout: (all measured, the final held frame; comp picture 959 × 540 px in the 1920-wide small frame, i.e. 778,338 to 2696,1416 in the full frame, calibrated on the black comp rectangle's own edges; the viewer is at 66.7 % through, so those frames compare directly.)
- Ring: 44 % of the picture width (420/959) and 75 % of its height (404/540), centred at about 47 % across and 50 % down; irregular rounded outline (wider at the lower left), a glowing gradient stroke, deep blue at the lower left through to cyan at the upper right; four or five offset echo copies give the thick, layered edge. The ring is the finished example's orb from earlier in the video (not built here; the Echo effect with Number of Echoes 4 is visible on that layer). The ring is already this size, so the null scale-up is already in effect there; it is about 21 % of the picture width at a null scale of 100 % (44 % ÷ 2.05; consistent with about 262 px's 85.7 % viewer and 310 px's 100 % viewer, same zoom-corrected).
- Text block: 16.5 % of the picture width (158/959), three lines ("By giving you a / starting point / instantly"), line pitch 7.2 % of the picture height (39/540), block centre about 49 % across and 51 % down. White, regular weight. Before the text-layer Scale cut the block was 25.9 % wide with line pitch about 8.7 % of the height (leading Auto): the text swells less than the ring, growing only about 1.3 times while the ring grows about 2.06 times.
- Background pure black. No shadow, no extra glow on the text.
- At the faint stage the text is a grey ghost at about 10–15 % brightness, the ring has its full glow, and the viewer is at a different zoom than the end frames, so ring sizes are not compared between those frames.
- The editor frames (etc.) carry guide rectangles and red selection handles; those are not part of the effect and are not used for the result line.

- FINISHED PIECE (clean render at the start of the video, 28.4–30.85 s, measured on frames, full frame is the picture, ground near-black grey, not pure black): ring 43–44 % of the picture width and 75 % of its height, centre about 46.5 % across and 50 % down; four or five offset echo outlines, deep blue/violet at the bottom to bright cyan at the upper right, soft outer edge. Text block 16.4 % of the width, three lines, line pitch about 7 % of the height, centre about 49 % across and 51 % down, white with the last words just reaching full white. Window: at 28.4 s a soft blue-green blob about 19 % of the width at upper left; at about 28.9 s it is a dark glassy outline with a ghost of the text; at about 29.3 s a thin echoed ring, smaller (about 27 % wide), with the first words visible; at 29.7 s the ring is about 37 % wide; the first two lines are filled and 'instantly' is still dim; all three lines are filled and the ring is full size. After that the ring's echoes keep drifting slowly in shape while its size and the text stay about the same until the (frame difference between is small but not zero). Which traits the steps make: the word-by-word fill, the blur-to-sharp, the text's size relative to the ring. Growth in proportion (measured on frames cut at 29.3 s, 1920-wide: first line 190 px → 312 px wide, i.e. 9.9 % → 16.3 % of the width, x1.64; ring 520 px → 845 px wide, x1.62): in the finished piece text and ring grow together by the same factor over about 1.2 s. The steps here do NOT give this: the build's text grows only about 1.3x against the ring's 2.06x, and no frame shows what ties the text to the scaling null (step 7). To match the finished piece, the text must scale with the ring (e.g. parent the text to the scaling null chain, or key its Scale by the same factor); this is inferred from the measurement, not shown. Also, the first line is still a little greyer than the second line, so the fill is not quite complete there. Not made by these steps: the blob-to-ring opening, the echoed ring and its gradient (from the earlier orb tips); the piece is pre-made and may have extra layers; the framing differs from the editor frames, where the ring sits left of centre inside a larger viewer.
timing and easing: Layer Opacity 0 → 100 % over about 11:07 to 12:01 (keys read, where Opacity shows 94 % at 12:00). Blur 25 → 0 finishes at 12:00. Start 0 % at 12:00 → 100 % at 12:19 (shown), about 0.7 s. Null scale 100 → 205 % over about 10:22–12:23 (inferred). Keys are Easy Eased (F9) last. Key positions are read from timeline pixels, approximate.

variations: Based On can be characters or lines instead of words (inferred from the property being a menu; not said). Pop-up animation is mentioned as an option ("we can do a lot") but not built. Parenting to the shape layer or the null — "whatever you prefer". The author says it looks more luxurious with the text a bit smaller and more spaced.

pitfalls: None given beyond the remark that the dim text is unreadable at first and that is intended.


build notes: Text layer: add Animator > Opacity, set Opacity to about 10–15; Range Selector 1: Start keyframes 0 → 100 %, Advanced > Based On = Words. Layer Opacity keys 0 → 100. Effect > Blur & Sharpen > Gaussian Blur: Blurriness keys 25 → 0. Layer > New > Null Object (x1); set the earlier null's parent to it; Scale keys 100 → 205 on the new null. Text layer Transform Scale 7.1 → 4.5 % (position about -105.5, -104.6); Character panel Leading Auto → 132. Easy Ease selected keys (F9). Timing of keys has to be set by hand to the numbers above.

unknowns:
- Final value of the animator's Opacity (10 versus 15).
- Exact key times (read from timeline pixel positions only).
- How the text layer got its 7.1 % scale at the start (already set before this technique).
- Whether the finished piece's text is parented to the scaling null or scaled by its own keys (measured: it grows x1.64 with the ring's x1.62, but the link is not shown).
- What links the text layer to the later null chain (its Parent column reads a shape layer).
- The finished piece's own key timings and the shown piece's exact values are not on screen; its timings above are read from the clip, not from the build.
- Whether the viewer's last frame shows the growth ended (205 % key sits at 12:23, the time the display holds).
