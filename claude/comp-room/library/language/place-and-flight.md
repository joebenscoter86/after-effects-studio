# A place and a flight through it

A place is one lit 3D setting a passage happens in: a ground, a backdrop far behind, one lamp, and things standing and lying on the ground. A landmark is a thing the camera goes to. A station is where the camera stands to see one: an eye, a look and a focus. A flight is the camera's way through the stations, landing and resting on each. The kit builds all of it in Classic 3D as runnable pieces. Every rule below comes from a render that showed it.

## Decide first

- For a piece longer than one beat, run `ae_arsenal` `action: "browse"` with `level: "world"` before you plan beat by beat, and decide whether the piece, or a passage of it, has a place. Then ask the arsenal per beat for what happens inside the place.
- A place suits a passage the camera travels: several ideas, each one a landmark, arriving at one thing. For a single cutaway beat with extruded objects, use `piece-room`.
- `piece-place-table` is the worked example (`ae_arsenal get`). It has seven stations, a map lying on a table, four landmarks on the map's path and a plinth at the end for the thing the passage arrives at. Start from it or from its data, then put the passage's own pages and screens in it.
- The pieces are `piece-place` (the setting), `piece-place-things` (things that stand, lie, or are cut-outs), `piece-place-states` (dim then lit, in and out, grow or rise, one line of a page lit, a line drawn along the ground), `piece-place-flight` (the camera) and `piece-place-enter` (the way in from a stage). `ae_arsenal get` on each gives its call.

## The place

- A place has a floor, one light with a direction, and things near and far. Cover any frame with your hand and it must still say where the light is: one lamp casts the shadows the whole set agrees on, and the near things sit soft at the frame's edges.
- One place for a passage. Things have positions on the ground, `[x, z]` (the ground is `y = 0`, up is negative `y`, `z` grows away from the lens), and the camera goes to them. Nothing arrives at the lens from nowhere. A thing that appears does so where it stands (`PCS.placeShow`) or grows from its foot (`PCS.placeGrow`).
- Warmth only where the lamp falls; the ground stays the style's ground colour. Each art layer keeps only a share of its own colour (`keep`), and the vignette darkens only the corners. No tint or colour effect goes over the whole frame. In the first test of a place, a tan wash covered every frame; after the fix, the darkest fifth of each frame read neutral, RGB 5 to 14.
- A thing waits dim until its moment and lights on it (`PCS.placeDim`: 0.35 of its brightness until `lit`, with an optional warm pool on the ground under it), so the landmark being talked about is the one in the light. A thing that lights more than once takes windows, `lit: [[t0, t1], ...]`. One held dim while another lights takes `lit: false`: dim for the whole comp, with no keys; a later call lights it from there.

## States

- A second call of a state on the same thing adds to what is there, and it must start after the keys already set or it throws, changing nothing. Before this rule each call wiped the last, and a build keyed every dim-again by hand.
- A time given to a state is where its change starts. With `land: true` (`placeDim`, `placeShow`, `placeGrow`) it is where the change is complete, the fade leading up to it: a thing lit on a word is lit on the word. Without it a 0.2 s fade lands 0.2 s late; a build started its fades early by hand to make up for it.
- `PCS.placeGrow` reveals a thing from its foot, its last rows first: a bar or a stack that grows. `as: 'rise'` brings a thing up out of the ground, its top first: a page or a sign that arrives.
- The one line being talked about: `PCS.placeRows(page, { rows: [y0, y1], t })` keeps that band of a standing or lying page lit and dims the rest to 0.35. Rows are the art's own pixels. A later call moves the band; `until` brings the whole page back. It multiplies with `placeDim` (on a page held at 0.35 the rest falls to about 0.12) and covers the page's whole rectangle, so it is for a rectangular page. In its proof the lit rows render unchanged (237.1 of 255 before and after) and the rest at 0.35 (83).

## The flight

- A station per idea, when the ideas are further apart than the leg between their stations needs (the flight's warnings name that time). On each idea the camera arrives, stops and the landmark lights, and the camera holds until the next. One long glide past several things reads as blur: in the first test, frames 1134 to 1193 glided past the landmarks and none of them read.
- Ideas closer together than that share one station that holds them all, and each lights on its word with a landed fade (a build's four came 14, 8 and 8 frames apart). Each stands at least 0.08 of the frame's height there. That build's station, from eye `[-60, -1350, 1250]` to `[-60, 380, 3550]`, gave its four landmarks 0.080 to 0.134 of the height (their own art, top to foot; 0.082 to 0.138 as the whole layer), and each read when it lit, the nearest plainest. That view should have been held higher: its nearest landmark lay under the caption row (`underRow` 0.14). In an earlier build one high view held four at about 0.05, and none read.
- A station waits for nothing. A rest whose thing has not arrived yet is an empty frame: a build rested about 30 frames on an empty spot before its page rose. The thing arrives with the camera or before it.
- Before the flight is written, run `PCS.placeFraming(pl, stations, things, { row, t })` for every station, with `row` the caption row and `t` the time of the rest. Each box is what shows at `t` (a page part way through rising is framed to the ground line, and `shown` gives the share of it that shows). The thing an idea is about stands at least a sixth of the frame's height at its own station: the example's landmark stations give their landmarks 0.17 to 0.31 of it (measured as the cut-out's whole layer, its transparent margin included), and its `wide` view gives them 0.05 to 0.09. A read page has `underRow` 0, and so does every other thing in frame at a rest, the base and the near props included: in one build a soft stack of cards sat under three caption rows for two seconds. A thing whose foot stands behind and below another's top is framed whole: read its box with that in mind.
- A leg too fast to read warns, naming the leg and the time it needs. `PCS.placeFlight` measures, in each frame, how far the view turns plus how far the eye moves in distances to the look, as a share of the frame's height (each leg's `picture`). Over 0.3 it warns. A leg of 0.63 s to a plinth measured 0.38 and rendered as a smear; flown at the times the warnings named, the build's leg up from low (1.4 s) measures 0.21 and its leg to the plinth (1.3 s) 0.19. Give the leg that time by leaving earlier, or cut to the station. A `via` swings the path and does not slow it. When a hop sets the pace, the warning says so.
- A leg that passes close to a thing warns too. Give `PCS.placeFlight` the place's `things` (and the pages you added): for each thing that stands, it measures how far its points move on screen in a frame, as a share of the frame's height, kept up for three frames while half of it or more is in frame (each leg's `thing` and `crossing`). Over 0.07 it streaks: rendered, a cut-out moving 0.061 of the height a frame read and one moving 0.073 was a smear. A leg of 40 frames flown low over two cut-outs measures 0.087 and streaks them through the bottom of the frame; at the 2.4 s the warning names it measures 0.06. The example's own legs to `far` and `wide`, at 1.4 and 1.2 s, measured 0.085 and 0.071 on the clock tower and rendered as smears; at 2.6 and 2.0 s, with `far` framed as it is now, they measure 0.057 and 0.066. Raise the path over the thing, pass further from it, or give the leg the time. `fast: true` on a leg keeps a whip that is meant to smear and silences both warnings.
- A swing past a near object needs that object's lit edge in frame as it passes, or the pass is a smear: give the leg a `via` that keeps the edge in view. The crossing warning does not measure near props, so this one is yours to watch.
- The camera always follows something: a thing being carried, a line being drawn (`PCS.placeLine` returns `head(t)`, the drawn end at any time), or a look that leads to the next landmark.
- A leg lands with a long ease (60 out, 85 in) and rests with a slow creep (default `[0, -4, 30]`). Motion blur shows the travel. Time `arrive` to the idea's first word, and let the rest run until the next idea.

## Reading in a place

- What must be read is framed at reading size with the camera at rest, or it comes forward to fill the frame, or the piece leaves the place for the project's flat mode. A document seen whole in a place is a landmark, not a page to read.
- What is read is big enough to read, or it is not shown as a page. A line cropped and stood up as its own card, at 15 px lines, read as a dark card that lights. The line being talked about is read at its page's station with `placeRows`, or the camera goes to it.
- A page that is read gives the height of one of its lines in source pixels (`lineHeight` on `PCS.placeStand`, written `lineh=` in its comment) and is named as its station's `reads`, so the check can measure it at that rest. Leaning it back more than 12 degrees gives a warning.
- Captions cross nothing cream. Frame each station so the caption row lies over ground or dark, with `placeFraming`'s `row` for every thing in frame. Frame a read page high, as the table's `far` station does: its page's foot stands 49 px above the caption row.

## Dressing a place with other art

- A place as data is `places/<name>.json` beside the pieces, built with `PCS.placeBuild(PCS.readPlace('<name>'), o)`; `ae_arsenal get` on a shipped place prints its data. It has `setting` (the options of `PCS.place`), `slots` and `stations`. A slot has `id`, `kind` (ground, backdrop, lie, prop, near or base), `file`, `at`, `width` for a lying thing, and `height`, `foot` and `top` for a cut-out, with `lit` (the share of its art's brightness it shows, default 1) and `keep` (the share of its own colour it keeps, the rest going toward the style's ground; the ground's and backdrop's go in `setting`). A station has `eye`, `look` and `focus`; set `focus` and `reads` in code once the page exists. A slot with no art is a flat card and the comp is named `<name> (blockout)`: block out the flight on cards first.
- Pass the new art as `slots: { <slot id>: { file, foot, top, height } }`, measured on each image: `foot` the last row and `top` the first whose alpha is above 127. `art` alone on a cut-out keeps the shipped image's rows and warns. A cut-out's foot is where its art ends; given its image's bottom, it floats by its transparent margin.
- Positions on a new map: give `at: { on: 'map', px: [x, y] }`, a pixel of the map's own image (`dx`, `dz` move it from there), and a station's `eye` or `look` as `{ on, px, y }` (`y` its height, `dx` and `dz` too). Lying slots are built first, so the point is the map's own; after the build `PCS.placeOn(pl, map, px)` gives it. A build worked out the map's pixel-to-ground formula by hand.
- A thing on the base: give the base's slot `surface`, the image row a thing stands at, measured on the art: the middle row of the top face (the example's plinth: its top face runs from row 11 to row 150, so 80), and stand it with `PCS.placeStand(pl, { on: base })`. Its foot is on that row, 4 in front of the base's face (`behind: true` for 4 behind), with no contact shadow. A build found its page's height by trial across five values and the first floated.
- The backdrop's `scale` is the width it covers, as a percent of 1080 px, whatever the art's pixel size: other art covers the same width. Change the setting for a build with `setting: { backdrop: { z: 7200 } }`, laid over the data's key by key, never by editing what `readPlace` returned.

## Into and out of a place

- The way in is a push from the stage into something dark that fills the frame, a hold on the dark, and then the place opens. The push takes 0.55 s and the dark holds 0.1 s (three frames at 30 fps). The place opens already moving: its first leg leaves at 0, and `into` 0.2 to 0.3 s opens the place partway through that leg.
- When the stage is already a layer of a longer comp, give `PCS.placeEnter` `parent` and `stageLayer`. It keys the push on the stage's own time and lays the dark and the place just above the stage. `PCS.placeOpening` makes the dark it pushes into: the ground's colour, taking no light, its `t` the stage comp's time. An opening that takes light renders lighter than the dark, and the cut steps.
- `ae_check_comp` reports the dark hold as stutters and the place opening as a cut. They are the way in; a report says so and leaves them. Leaving is a plain cut on a held frame.

## What the builds taught

- Every layer added to a place goes under its lights: in Classic 3D a light reaches only the layers below it, so seat each with `pl.seat(layer)`, or it is unlit and casts no shadow.
- A solid with a feathered mask needs a margin wider than the feather on every side, or the fade is cut hard at its edge.
- A near thing held sharp at a rest keeps its focus exactly; the focus floor applies only while the camera travels.

## The art

Use one prompt form per kind of image. Every form ends with the same look clause, word for word, and the forms for things the lamp lights add the same light clause (the ground is lit flat so it tiles; the backdrop carries its own beam). A project fills in the words in square brackets.

- The look: "Palette strictly [ground colour], neutral greys and [material colour]; no other colour anywhere. Matte surfaces, [fine paper grain]. Photographic, quiet, no text, no labels, no people."
- The light: "One [warm-white] lamp from the [upper right, behind the subject]: lit edges on the [right], shade falling toward the [lower left]."

| Kind | Image | Prompt, then the clauses |
|---|---|---|
| Ground, seen from above | opaque, square, tileable | "Seen from directly above, filling the frame edge to edge: [the surface]. Flat, even light, no objects, no shadows, no vignette, seamless tileable texture." The look. |
| Backdrop | opaque, the comp's shape | "[A dark room; one soft lamp beam falls from the upper right onto a far wall.] Mostly near-black, empty, no furniture, nothing in the lower third but dark." The look. |
| A lying thing, seen from above | opaque | "Seen from directly above, filling the frame: [a relief map with raised flat plateaus along one path from the bottom edge to the top edge]." The light, the look. |
| Object cut-out | transparent ground, square | "[The object], made of [the material] with clean edges, seen from eye level and slightly above, whole object in frame with margin. Isolated on a transparent background: no ground, no cast shadow, no backdrop." The light, the look. |
| Near prop | transparent ground | "[A small object], seen close from a low angle, whole object in frame with margin. Isolated on a transparent background: no ground, no cast shadow." The light, the look. |

Before building, open every image at full size. Make again any image with a colour off the palette, a baked-in shadow that fights the lamp, a ragged or haloed cut-out edge, or text.

## Checking a place

Run `ae_check_comp` on the delivered comp with `ground` (the style's ground colour as `[r, g, b]`, 0 to 255: a style's 0.063, 0.063, 0.071 is `[16, 16, 18]`), `captions: { layers: [...] }`, `maxFrames` enough to cover the range, and `from` and `to` for a passage inside a longer comp. The caption, reading and structure measures come with the call that reaches the range's end: when `maxFrames` splits the range, call again with `startFrame` until it does. It reports measures against thresholds, never a pass or a fail:

- A shadow band: a frame whose darkest fifth leans from the ground by more than `tintAbove` 12. A colour cast: the median over the range of each frame's chroma over luma above its shadows, past `castAbove` 22 (a place of strongly coloured materials should raise it).
- Type under a caption: a readable thing under the caption's box (a text layer, a `lineh=` page, or a comp's text layers, covering more than `overlapAbove` 0.1 of it), its lines not under `lineHeightBelow`, and a picture there, with the captions off, busier than `busyAbove` 7. A box is what shows of the thing then: rows not yet risen are not under the caption. A thing with smaller lines is listed in `tooSmall`, with the frame of its smallest sample. A busy box with nothing readable under it is listed as texture. A readable thing behind a nearer opaque layer still counts. Text baked into an image is not seen as type; give its card a `lineh=` comment.
- Type too small: at each rest that reads a page, in the frame that holds the rest's middle, a line shorter on screen than `lineHeightBelow` (26 px at 1080 wide, 46 at 1920). Both measures read a page's line the same way, round the middle of what shows of it at the frame's sampled time, so in a frame both read they give one figure: a build's check once read the same rising page at 30.9 px and 23.1 px. The table's page at `far` measures 44.
