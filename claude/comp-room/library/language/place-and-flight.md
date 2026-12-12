# A place and a flight through it

A place is one lit 3D setting a passage happens in: a ground, a backdrop far behind, one lamp, and things standing and lying on the ground. A landmark is a thing the camera goes to. A station is where the camera stands to see one: an eye, a look and a focus. A flight is the camera's way through the stations, landing and resting on each. The kit builds all of it in Classic 3D as runnable pieces. Every rule below comes from a render that showed it.

## Decide first

- For a piece longer than one beat, run `ae_arsenal` `action: "browse"` with `level: "world"` before you plan beat by beat, and decide whether the piece, or a passage of it, has a place. Then ask the arsenal per beat for what happens inside the place.
- A place suits a passage the camera travels: several ideas, each one a landmark, arriving at one thing. For a single cutaway beat with extruded objects, use `piece-room`.
- `piece-place-table` is the worked example (`ae_arsenal get`). It has seven stations, a map lying on a table, four landmarks on the map's path and a plinth at the end for the thing the passage arrives at. Start from it or from its data, then put the passage's own pages and screens in it.
- The pieces are `piece-place` (the setting), `piece-place-things` (things that stand, lie, or are cut-outs), `piece-place-states` (dim then lit, in and out, grow, a line drawn along the ground), `piece-place-flight` (the camera) and `piece-place-enter` (the way in from a stage). `ae_arsenal get` on each gives its call.

## The place

- A place has a floor, one light with a direction, and things near and far. Cover any frame with your hand and it must still say where the light is: one lamp casts the shadows the whole set agrees on, and the near things sit soft at the frame's edges.
- One place for a passage. Things have positions on the ground, `[x, z]` (the ground is `y = 0`, up is negative `y`, `z` grows away from the lens), and the camera goes to them. Nothing arrives at the lens from nowhere. A thing that appears does so where it stands (`PCS.placeShow`) or grows from its foot (`PCS.placeGrow`).
- Warmth only where the lamp falls; the ground stays the style's ground colour. Each art layer keeps only a share of its own colour (`keep`), and the vignette darkens only the corners. No tint or colour effect goes over the whole frame. In the first test of a place, a tan wash covered every frame; after the fix, the darkest fifth of each frame read neutral, RGB 5 to 14.
- A thing waits dim until its moment and lights on it (`PCS.placeDim`: 0.35 of its brightness until `lit`, with an optional warm pool on the ground under it). That way the landmark being talked about is the one in the light.

## The flight

- A station per idea. On each spoken idea the camera arrives, stops and the landmark lights, and the camera holds until the next idea. One long glide past several things reads as blur: in the first test, frames 1134 to 1193 glided past the landmarks and none of them read.
- The camera always follows something: a thing being carried, a line being drawn (`PCS.placeLine` returns `head(t)`, the drawn end at any time), or a look that leads to the next landmark.
- A swing past a near object needs that object's lit edge in frame as it passes, or the pass is a smear. Give the leg a `via` key that keeps the edge in view.
- A leg lands with a long ease (60 out, 85 in) and rests with a slow creep (default `[0, -4, 30]`). Motion blur shows the travel. Time `arrive` to the idea's first word, and let the rest run until the next idea.

## Reading in a place

- What must be read is framed at reading size with the camera at rest, or it comes forward to fill the frame, or the piece leaves the place for the project's flat mode. A document seen whole in a place is a landmark, not a page to read.
- A page that is read gives the height of one of its lines in source pixels (`lineHeight` on `PCS.placeStand`, written `lineh=` in its comment) and is named as its station's `reads`, so the check can measure it at that rest. Leaning it back more than 12 degrees gives a warning.
- Nothing sits under the caption row but ground or dark. Frame a read page high, as the table's `far` station does, so its lines stay clear of the captions.

## Into and out of a place

- The way in is a push from the stage into something dark that fills the frame, a hold on the dark, and then the place opens. The push takes 0.55 s and the dark holds 0.1 s (three frames at 30 fps). The place opens already moving, or the cut out of the dark lands on a still frame: its first leg leaves at 0, and `into` 0.2 to 0.3 s opens the place partway through that leg.
- Leaving is a plain cut on a held frame. Other ways in and out are added once they are proven.

## The art

Use one prompt form per kind of image. Every form ends with the same look clause, word for word, and the forms for things the lamp lights add the same light clause, so that every image of the place reads as one set (the ground is lit flat so it tiles, and the backdrop carries its own beam). A project fills in the words in square brackets.

- The look: "Palette strictly [ground colour], neutral greys and [material colour]; no other colour anywhere. Matte surfaces, [fine paper grain]. Photographic, quiet, no text, no labels, no people."
- The light: "One [warm-white] lamp from the [upper right, behind the subject]: lit edges on the [right], shade falling toward the [lower left]."

| Kind | Image | Prompt, then the clauses |
|---|---|---|
| Ground, seen from above | opaque, square, tileable | "Seen from directly above, filling the frame edge to edge: [the surface]. Flat, even light, no objects, no shadows, no vignette, seamless tileable texture." The look. |
| Backdrop | opaque, the comp's shape | "[A dark room; one soft lamp beam falls from the upper right onto a far wall.] Mostly near-black, empty, no furniture, nothing in the lower third but dark." The look. |
| A lying thing, seen from above | opaque | "Seen from directly above, filling the frame: [a relief map with raised flat plateaus along one path from the bottom edge to the top edge]." The light, the look. |
| Object cut-out | transparent ground, square | "[The object], made of [the material] with clean edges, seen from eye level and slightly above, whole object in frame with margin. Isolated on a transparent background: no ground, no cast shadow, no backdrop." The light, the look. |
| Near prop | transparent ground | "[A small object], seen close from a low angle, whole object in frame with margin. Isolated on a transparent background: no ground, no cast shadow." The light, the look. |

Before building, open every image at full size. Make again any image with a colour off the palette (the first test's pencil had a pink eraser), a baked-in shadow that fights the lamp, a ragged or haloed cut-out edge, or text.

## Writing a place's data

- A place as data is `places/<name>.json` beside the pieces, built with `PCS.placeBuild(PCS.readPlace('<name>'), o)`. Use the table's file as the model. It has `setting` (the options of `PCS.place`: ground, backdrop, lamp, ambient, vignette), `slots` and `stations`.
- A slot has `id`, `kind` (ground, backdrop, lie, prop, near or base), `file`, `at` [x, z], `width` for a lying thing, and `height` and `foot` for a cut-out. It can also carry `lit`, the share of its art's brightness it shows (default 1), and `keep`, the share of its own colour it keeps (the rest goes toward the style's ground; the ground's and backdrop's `keep` go in `setting`).
- A station has `eye`, `look` and `focus`. Set `focus` and `reads` to a layer in code, once the page they name exists.
- A slot with no art is a flat card in the style's colours, and the comp is named `<name> (blockout)`. Block out the flight on cards before the art exists.

## What the builds taught

- Every layer you add to a place goes under its lights. In Classic 3D a light reaches only the layers below it, so seat each one with `pl.seat(layer)`, or it is unlit and casts no shadow (lesson 84).
- A solid with a feathered mask needs a margin wider than the feather on every side, or the fade is cut hard at the solid's edge (lesson 85).
- The way in pushes into an opening that takes no light (in the ground's colour, Accepts Lights off). That opening renders as the dark exactly; a lit dark plate renders lighter, and the cut steps (lesson 86).
- A cut-out's foot is where its art ends, not where its image ends. Give `foot`, the last opaque row, or the thing floats by its transparent margin (lesson 87).
- A near thing held sharp at a rest keeps its focus exactly. The focus floor (half the distance to the look) applies only while the camera travels, so a point flown past never blurs the whole frame (lesson 89).
- A caption is on only while its words are spoken, so a check samples it at the moment it matters: two frames in, at its middle, and two frames before it goes (lesson 90).

## Checking a place

Run `ae_check_comp` on the delivered comp with these arguments:

- `ground`: the style's ground colour as `[r, g, b]`, each 0 to 255. A style stores it as 0 to 1, so multiply by 255 (0.063, 0.063, 0.071 is `[16, 16, 18]`).
- `captions: { layers: [...] }`: the names of the caption layers.
- `maxFrames`: enough frames to cover the range when the cast matters, because each call judges the cast on its own frames.

It reports measures against thresholds, never a pass or a fail:

- A shadow band. A frame whose darkest fifth leans from the ground by more than `tintAbove` 12 is part of a tinted stretch.
- A colour cast. Each frame's chroma over luma above its shadows is measured, and when the median over the checked range is over `castAbove` 22 the check gives one note. This catches a wash that leaves the shadows alone. A place whose own materials are strongly coloured reads higher and should raise `castAbove`.
- Type under a caption. A finding needs three things: a readable thing under the caption's box (a text layer, a `lineh=` page, or a comp's text layers, covering more than `overlapAbove` 0.1 of the box), its lines not under `lineHeightBelow` (a thing with smaller lines is listed in `tooSmall`, not as a finding), and a picture there, with the captions off, busier than `busyAbove` 7. A busy box with nothing readable under it is listed as texture. Text baked into an image is not seen as type, so give the card layer a `lineh=` comment to have it checked. A readable thing behind a nearer opaque layer still counts.
- Type too small. At each rest that reads a page, a line shorter on screen than `lineHeightBelow` is reported. That is 26 px at 1080 wide, scaled by the comp's width (46 at 1920). The table's page at `far` measures 43.3.
