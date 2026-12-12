# The place as a reel's spine

Design, 2026-12-11. Written with Joe in a Comp Room session (worktree `comp-room-motion-design-d7ae8d`, plugin 0.4.4 on `main`). It covers two repos: Comp Room (`~/after-effects-studio`, public on GitHub) and Joe's Content repo (`~/Projects/Content`, his reel pipeline). Status: approved by Joe on 2026-12-11 ("yup. light it up"), with the house place settled as the table first. Nothing here is built.

Words used below: a **place** is a lit 3D setting a reel happens in. A **landmark** is a thing standing or lying in it that carries one idea of the script. A **station** is a camera position that frames one landmark. A **flight** is the camera's path through the stations, timed to the spoken words. The catalog level that holds places is the existing `world` level.

## Why

Joe, 2026-12-11, on what his reels lack: recipes are each "this standalone thing that does a thing", and what is missing is "this broader philosophy of movements and edits ... how to actually bring elements in and have premium editing and design inside of the composition, and then how that overlays over to the house style." His goal: "When people see my videos, they're like, 'These motion graphics are clearly, clearly Joe's'", made on autopilot at a professional level.

Measured on his last eight briefs (130 sections): the 3D mode was used once; of 122 hand-overs, 92 were a card, a zoom or a cut; a full-frame motion beat was nearly always a dark document or a diagram on the house ground.

A test the same day rebuilt 13.7 seconds of a posted reel (Teach Claude, step three, frames 937 to 1344) three ways. Joe's reaction, in full: "omg. the world is SICK. all three of these are incredible, but my goodness.. the world is a work of art". The world version put the beat in one place: a drafting table at night under one lamp, the real documents standing on it, generated cut-out art laid out in depth, a camera that flies from one thing to the next. He then chose the place as the spine of a whole reel over using it as one mode among five ("agreed on the real spine").

The trap this design exists to avoid, in his words: "I ask you to do something like this, you make a really good example, and then I have a hard time repeating it." Today the world version is a 273-line one-off script, a hand-written plan, art prompts in a chat, and 20 camera recipes on an unmerged branch. No brief can find any of it. Comp Room already ships `piece-room` and `piece-hand-over`, and none of the eight briefs picked either, because the brief starts from single beats and nothing offers it a place to start from.

Evidence, all in `/Users/joeb/Projects/Content/production/after-effects/2026-12-11-direction-test/` (untracked): `README.md` (the rules and Joe's words), `c-world/PLAN.md`, `c-world/scripts/b50-world.jsx`, `c-world/art/` (ten generated images), `c-world.mp4` beside `0-shipped.mp4`, and the earlier render with the faults in `~/Assets/joeb/reels/2026-12-11-direction-test/renders/c-world-v1.mp4`.

## Goals

- A brief can start from a place: it can ask Comp Room what places it can build, see them as pictures, and get something that runs.
- A session that never saw this work builds a place passage at the level of `c-world.mp4` from the catalog and the house docs alone.
- The faults caught by eye in the test are caught by a check, before Joe sees a render.
- In Joe's pipeline, a reel's place is chosen before any beat is planned, and every beat names where in the place it happens.

## Non-goals

- The red-line grammar from the test's behaviour version ("one line draws everything in and out") as a rule set. The line appears here only as a thing that leads the camera.
- Sequences as a catalog level, and teardowns of finished films for whole-piece direction. Flights are the first step toward both; the rest waits.
- A place rendered in Advanced 3D or Blender. This design is Classic 3D only.
- A user's own shelf in the catalog (step 5 of the 2026-11-24 three-levels design; the `shelf` field exists, nothing reads a second folder). Joe's place lives in Content as files and is named by his own brief doc.
- Any change to how Joe's reels are written (Content stages 1 to 3), filmed or stitched.

## Anti-goals

- An example that only its author can repeat. Nothing in this design counts as done until a fresh session has reproduced it.
- More prose rules in place of code. The 2026-11-24 design's anti-goal stands: the fix is something that runs and a picture of it, with a short rule module beside it.
- A place that costs the viewer the screen. What must be read is read at reading size, or the beat is not in the place.
- A look baked into the plugin. Pieces hold no look; colour, light and material come from the style block and the project's art.
- A colour wash over the frame. The test's first render drifted to tan; the house ground is near-black and the place must sit with it.

## Constraints

- **Classic 3D.** The place renders at about 0.15 s a frame in Classic 3D (408 frames in 60 to 75 s, measured in the test), with shadows, depth of field and effects on 3D layers. The existing pieces (`stage`, `plate`, `room` and the rest) are Advanced 3D, where an earlier build measured about 8 s a frame and effects do not reach 3D layers. The place kit is therefore its own family of pieces and does not reuse the extruded plates.
- **Comp Room is public.** No private art, no frame showing Joe, none of his documents in the repo. Proof art that ships must be generated for the plugin and small (the light map was cut to 45 KB for the same reason).
- **No generation account assumed.** The plugin cannot require Higgsfield. A place builds from whatever art the project supplies, and from none it builds a labelled blockout.
- **Pieces conventions.** One file per piece with the header the catalog build reads, a proof scene, a still that shows what it does, and `node tools/pieces/check.mjs` passing. ES3 ExtendScript. A failure found on the way gets a rule and a LESSONS entry in the same commit.
- **Nothing existing breaks.** Pinned `<id>@<revision>` ids resolve; `find` by job answers as today.
- **Joe's rules.** Higgsfield for all generated art in Content. House doc changes need his sign-off. One controller on After Effects at a time. No commit or push without his word.

## Approaches

Joe was asked whether Content should drive everything with Comp Room as the execution layer, or whether Comp Room should guide. Three ways were weighed.

1. **Content only.** Write the place into Joe's house docs and keep the builder script in Content. Cheapest. Rejected: his own rule is that the brief is fitted to what Comp Room offers, so a level Comp Room cannot show is a level briefs do not reach; and the one-off script stays a one-off.
2. **Comp Room owns the look too.** Ship Joe's table as the plugin's world. Rejected: it bakes one look into a public product and puts his brand's art in a public repo.
3. **Comp Room offers the place; Content chooses and dresses it.** Chosen by Joe ("Yes, write it", on this split):

| | Content decides | Comp Room provides |
|---|---|---|
| The idea | Which place a reel lives in, and why it fits the script | A way to ask "what places can I build?" before any beat is planned |
| The look | Materials, light, the red line, type, the face card | A place builder with no look of its own |
| The art | The palette and what the things are | The method: an art list and prompt forms that give matching light and clean cut-outs |
| The craft | Which words each event lands on | The rules of a place and a flight |
| The checks | Thresholds | Measures for the faults the test showed |

## Part 1: Comp Room

### 1.1 The place kit (runnable pieces, Classic 3D)

Generalised from `b50-world.jsx`. A place is described as data and built by code, so the same builder makes any place. What the kit must be able to make, each look-free and each with a proof scene:

- **The setting.** A comp with a ground plane (tiled art or a flat colour), a backdrop far behind, one key light that casts shadows, a low ambient, and a grade layer that may darken corners but is refused a whole-frame tint (see 1.4).
- **Things in it.** Stand a flat thing up on the ground (a document or screen from a comp or image, with a rim and a contact shadow); lay a thing flat on the ground (a map); place a cut-out at a depth, scaled so it reads at the intended size; soft things near the lens. Each takes a position on the ground, not screen pixels.
- **Readable things.** A thing that carries type declares the height of one line of its type in its own pixels, so its on-screen size can be measured (1.4).
- **States.** A thing is dim until its moment and lit from it; a thing grows; a line is drawn along the ground between two things.
- **The camera.** A two-node camera on stacked control nulls: one for the path, one for added offsets, one for where it looks, one for what is sharp. A flight is a list of stations (eye, look, focus) with, for each, the time it arrives, how long it travels and how long it rests. Motion blur is on during travel only.
- **In and out.** Entering the place from an Advanced 3D stage comp and leaving back to one. The test proved one way in: push into a dark opening on the stage, hold dark for three frames, open on the place. The kit ships that one as a piece of its own, with a proof scene that starts on a minimal `PCS.stage` and a still that shows both sides of the join; others are added when proven. *(Claude's call.)*
- **Cost.** The entry states the measured seconds a frame at full size. Over 1 s a frame on the proof scene, the builder stops and reports before going on; the place is built in its own comp so it can be pre-rendered, and that is the fallback to weigh. *(Claude's call.)*
- **No art.** Every art slot falls back to a flat card in the style's colours, and the comp is marked as a blockout.

Left to the builder: the file split, the names (suggest a `place-` prefix; `stand-up` is taken by a move), the data format (the style blocks are JSON read by `pcs-core.jsx`; follow that unless there is a reason not to), and whether the kit shares `pcs-core.jsx` or has its own core.

### 1.2 A place in the catalog

A place becomes a `world` entry that runs, which the 2026-11-24 design promised as its step 4 and did not reach (`get` on a world returns a style document today).

- `ae_arsenal get` on a place returns: the call, its ground positions and stations, its art list (each image: what it is, size, transparent or not, the prompt form), its measured cost, and its proof still and clip.
- The first entry is the table from the test, built with art made for the plugin: a dark work table seen low as a landscape, one lamp, room for four to six landmarks and one far landmark, a flight of five stations. It is an example, labelled as one, in the way `style-example-*` are.
- **Its art.** The builder generates the plugin's set on Higgsfield from the prompt forms in 1.3 (Joe's standing rule is that proofs are built on generated art, and the style stills already in the repo come from generated proofs). Its slots match the test's ten in kind, so the rebuild proof can fill them: a ground seen from above, a backdrop, one thing lying on the ground, four landmark cut-outs, two near props, a base for the far landmark. Proposed cap: 60 credits, covering one set and regeneration passes. The spend is Joe's to approve when the build reaches it, not by approving this design.
- `browse` and `find` at level `world` list it with its picture. A `provides` query for `environment`, `floor`, `camera: travel` or `depth: parallax` reaches it.
- `piece-room` and `piece-hand-over` stay as they are (Advanced 3D, for a single cutaway). The place's entry says when to use which: a room for one cutaway beat with extruded objects, a place for a passage or a whole piece.

### 1.3 The rule module: a place and a flight

One new language document (suggest `plugin/library/language/place-and-flight.md`, id `place-and-flight`), listed in `ae_library`, in the `motion-studio` skill's table and in the server instructions. Short, and every rule from something seen in the test:

- A place has a floor, one light with a direction, and things near and far. Covered by hand, a frame must still say where the light is.
- One place for a passage. Things have positions; the camera goes to them. Nothing arrives at the lens from nowhere.
- The camera always follows something: a thing being carried, a line being drawn, or a look that leads to the next landmark.
- A station per idea. On each spoken idea the camera arrives, stops, the landmark lights, and it holds until the next idea. One long glide past several things reads as blur (the test's first render, frames 1134 to 1193).
- What must be read is framed at reading size with the camera at rest, or it comes forward to the full frame, or it leaves the place for the project's flat mode. A document seen whole in a place is a landmark, not a page to read.
- Nothing sits under the caption row but ground or dark.
- Warmth only where the lamp falls. The ground stays the style's ground colour.
- A swing past a near object needs the object's lit edge in frame as the thing passed; otherwise it is a smear.
- The art: one prompt form per kind (ground seen from above, backdrop, object cut-out, near prop), each naming the same light direction, the same material and palette, and a transparent ground for cut-outs, so ten images read as one set. Check each image for colour off the palette before building (the test's pencil had a pink eraser).

`motion-studio`'s opening changes from "ask the arsenal per beat" to: for a piece longer than one beat, browse the `world` level first and decide whether the piece has a place; then ask per beat.

### 1.4 Three checks

Added to what `ae_check_comp` reports (as measures with the thresholds used, never pass or fail, as today):

- **Type under a caption.** Given which layers are captions, for each caption on screen: how busy the picture behind its box is with the caption hidden. In the first render this fault was at frames 1086, 1145 and 1262.
- **Type too small.** For each thing that declared its line height (1.1), its on-screen line height while the camera rests on it. The report gives the number; the project sets the floor.
- **A wash over the frame.** The colour of the darkest fifth of each frame against the declared ground colour, as stretches where it is tinted past a tolerance. First render: tan throughout; second: neutral, RGB 5 to 14.

**Setting the thresholds.** The fixtures that ship and that the offline tests run on are made from the kit's own proof scene with each fault put in on purpose; thresholds are set on those. Joe's test files are a second, local reading that never enters the repo: `c-world-v1.mp4` is the first render (tan throughout, captions over type at the frames above) and `c-world-v2.mp4` the fixed one, both in `~/Assets/joeb/reels/2026-12-11-direction-test/renders/`. The wash measure can be read straight off both movies and must flag the first and stay silent on the second. The caption measure needs the caption hidden, and only the fixed project survives (`c-world.aep`; the builder changed the first version's scripts in place), so on Joe's files it can only be confirmed silent. If a threshold that suits the fixtures disagrees with those local readings, the builder reports it and does not tune to Joe's renders alone.

Left to the builder: whether these live in `ae_check_comp` or a sibling tool, and the mechanism for hiding captions.

### 1.5 The camera recipes

*Corrected 2026-12-11: this branch was already merged when the design was written (pull request 57, `main` at 13fe711); the local `main` read for the design was stale. The recipes are in. What follows is kept as written.*

Branch `adobe/3d-camera-animations-teardown-be4393` (9 commits ahead of `main`, 170 files) holds 30 camera recipes from three tutorials, 20 proven: stacked control nulls, chained moves, a new backdrop at the speed peak, cut-outs in depth scaled to refill. All 30 are Classic 3D (checked in the branch's catalog), and the branch merges into `main` with no conflicts (checked 2026-12-11).

The kit does not call these recipes: it builds its own rig, as the test's script did. The merge is for the catalog, so the place entry can list the recipes it composes and a brief can find the camera moves on their own. It is therefore independent of the kit and can land before or beside it. It goes as its own pull request carrying the whole branch, as earlier learner branches did (recipes with their proof scripts, learner tooling and lessons). *(Claude's call.)*

## Part 2: Content (Joe's pipeline)

A separate plan in the Content repo, after Part 1 passes its rebuild proof (see "How to tell it worked", 1).

- **The house place: the table first, then a small roster.** Joe's place is the table from the test: the dark drafting table, the one warm lamp from the upper right, cream paper models, the vermilion line. Its ground, backdrop and near-prop art, its light and style values, and its prompt forms are filed once under `production/styles/joeb-house/`. Each reel adds only its own landmarks. Decided by Joe on 2026-12-11. He saw the tradeoff as real ("using one place makes it safe and repeatable, but allowing for differences between script (which adds variety) adds complexity and weakness in the build") and agreed to this order ("yup. light it up"):
  1. Prove the kit on the table. The cold reel only asks a fresh session to dress the table for a new script and fly through it; it does not invent a place.
  2. Add places one at a time, each proven once, into a small roster a brief picks from. No reel invents its place from nothing.
  3. The second place is added when Joe feels the sameness: the first time he watches a cut and thinks it looks like the last one. That call is his.
- **The brief starts with the place.** `BRIEF.md` gains a first step and a block at the top of every brief: what the landmarks are (one per idea in the script, and what real thing each stands for), a top-down map, the stations, the flight tied to words, and which screens come forward to be read. Each section then names its station instead of choosing a mode in isolation.
- **Face card beats.** *(Claude's call, the largest unproven piece.)* While Joe is on screen in his card, the stage above him is a view into the place with the camera at rest on the current landmark; in a full-frame beat the card drops and the camera flies. The test only proved the full-frame half, with the shipped dark stage before it. This is the first thing the Content build shows Joe, on thirteen seconds, before anything else is written into the house docs.
- **The board.** Stage 4's board shows the establishing frame and the map. The landmark art is generated at the board, about 2 credits an image at 2k with a transparent ground (the test's ten images cost about 20).
- **House docs.** `STYLE.md` and `MOTION.md` take the place's look and the thresholds for the three checks; `joeb-reel` Stage 7 runs the checks before Joe's first look. Each change is shown to Joe for sign-off, as the house rule requires.

## Build order, and where Joe looks

1. Merge the camera recipes (1.5).
2. The place kit with proofs and stills (1.1), then the checks (1.4).
3. The catalog entry, the rule module and the skill wording (1.2, 1.3).
4. **Rebuild proof. Joe looks.**
5. Content: the house place and thirteen seconds with a face card beat. **Joe looks.** Then the brief and house doc changes.
6. **Cold reel. Joe looks.**
7. A Comp Room release.

Steps 1 to 4 are one plan in Comp Room and are useful alone. Steps 5 and 6 are a second plan in Content.

**What Joe's approval of this design covers.** Work on a branch in its own worktree, with local commits as each task is finished. It does not cover publishing: nothing is pushed to the public remote, no pull request is opened or merged, and no credits are spent, until Joe says so. The proposed points to ask are the camera branch's pull request (step 1), the art spend (step 3), and the push after his look at step 4. *(Claude's proposal.)*

## How to tell it worked

1. **Rebuild proof.** A fresh builder session, given only `ae_arsenal` answers, the rule module and the test's ten images and real documents (Joe's, read from his disk; nothing of them ships), rebuilds the test passage by filling the shipped entry's art slots with them. It is shown to Joe beside `c-world.mp4`. The three checks report nothing on it, and no fault of a kind the checks cover was fixed by hand.
2. **Cold reel.** A session that never saw this work takes a different script of Joe's and, with only Comp Room and the house docs, dresses the table for it: it produces the place block, the landmark art and at least thirteen seconds that include a face card beat and a flight. No one steers it. It passes when Joe says it stands with the world version and the checks are clean. Joe picks the script.

If either fails, the failure becomes a change to the kit, the module or a check, and the proof is run again by another fresh session.

## What is not known yet

- Whether a place holds for a whole reel, and under a face card. Only 11 seconds of full frame were seen.
- Whether an unattended session gets a matched set of art. The test's art took one pass, with a person choosing the prompts.
- Whether the table suits a script whose ideas are not documents or files.
- Other ways in and out of the place than through the dark.

## Left to the builder

Named in each part above. Also: the plugin art's size budget, the version number, and how the rebuild proof's session is briefed so it carries nothing from this one.
