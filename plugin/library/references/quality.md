# A render is the evidence

## Model choice and review effort

For visually demanding builds, suggest the most capable model available in your host. A lower-cost model can still build editable drafts; treat its render as a draft until the delivered frames pass visual review. Do not switch models without the user's choice, and never treat model choice as creative acceptance.

## Design and motion review

Inspect full-frame captures at the beginning, build, peak overlap, hold and hand-off. Use contact sheets for temporal continuity and full-resolution stills for type and edges. Check the exported file, not only AE's viewer. Look for:

- A clear visual message with hierarchy and enough reading time.
- No unintended clipping, collisions, blank frames, stale scenes or offscreen essential information.
- Consistent light, shadows, material, palette, edge quality and perspective.
- Motions with a cause and a destination; appropriately weighted easing; clean parenting and anchor behavior.
- Readable type and correct glyphs at phone size; no font fallback or template copy left behind.
- Exact user-supplied numbers, product facts and UI text. Label illustrative data.
- Proper alpha/key edges, no green spill, wrong blend mode or double shadows.
- Seam continuity, source-media completeness and no obsolete asset paths.

## Whole-piece check

A few stills show the moments you chose; a viewer sees every frame. Before handing over a piece, and after any change late in the build, run `ae_check_comp` on the delivered comp. It renders every frame of the work area at quarter size, measures each one and lists what stands out: a one-frame flash or pop, a cut or jump, a repeated frame, a stretch where nothing moves (half a second or more by default), near-black or near-white frames, highlights clipped to 255 with the box they sit in, a colour cast over the shadows (given the style's `ground` colour: the darkest fifth of the frame leaning from it by more than `tintAbove`, 12 by default, is a tinted stretch; and over the whole range, the median of each frame's colour above its shadows past `castAbove`, 22 by default, is one note: a wash that leaves the shadows alone; each call judges its own frames, so give a `maxFrames` that covers the range when the cast matters. A place whose own materials are strongly coloured should raise `castAbove`), a burned-in caption over readable type (given the caption layers as `captions`: the picture in each caption's box, captured with the captions switched off, busier than `busyAbove`, 7 by default, the mean luma step between neighbouring pixels, with a readable thing under it: a text layer, a page with `lineh=`, or a comp's text layers, covering more than `overlapAbove`, 0.1 by default, of the caption's box and big enough to read; busy fine texture with nothing readable under it is listed as `texture`, text baked into an image is not seen as type, and a readable thing hidden behind a nearer opaque layer still counts as under the caption), type too small to read where the camera rests on a page (at each rest of a place's flight that reads a page, one line of it shorter on screen than `lineHeightBelow`, 26 px at a 1080-wide comp and scaled with the comp's width by default, in `structure.reading`), text that leaves the frame (or a safe area) while visible, missing fonts and footage, and expressions in error. One contact sheet shows the flagged moments.

Read every flag as a fact to judge, not a verdict: a held title is a frozen stretch, a fade to black is a near-black stretch, pure white type sits at 255 by design. Look at the sheet, then render the moments that matter at full size with `ae_render_frame` (`frames: [...]`) before changing anything. A long comp takes more than one call: repeat it with the `next.startFrame` it returns until `next` is null; the structure findings come with the last call. `every: 2` halves the time but can miss a one-frame flash; use it for a first pass, not the final one. A clean result means none of these measures found anything, not that the piece is good: keep the design and motion review above.

Contact sheets cannot prove playback rhythm, sound balance or lip sync. Play the export at speed for those checks. If this interface cannot play audiovisual content, report that limitation separately from inspected frames.

## Technical delivery

Save the intended version and include linked assets. Preserve editable type, shapes, masks and keyframes. Render a review encode and the requested master codec. Verify duration, resolution, frame rate, streams and file size with ffprobe when available. Decode the full video with ffmpeg using `-v error -i <file> -f null -`; an exit-zero decode detects corruption, not visual polish. Compare hashes when copying a verified master to another destination.

Use `scripts/verify-export.mjs <file>` for metadata plus a full decode. It exits nonzero on failure and explicitly requires ffmpeg and ffprobe. Check the requested spec against its report.

**Deliver with a preset and check the file.** `ae_do { operation: "render.deliver", args: { comp, preset, outputPath } }` renders the whole comp through one temporary queue item, brings the written file back and compares it with the comp: size, frame rate, duration within half a frame, and the sound. Presets:

| Preset | Template | Falls back to |
|---|---|---|
| `vertical-reel` | H.264 - Match Render Settings - 15 Mbps | another H.264 template, then High Quality (ProRes 422, a larger file), and says so |
| `master-alpha` | High Quality with Alpha (ProRes 4444) | Lossless with Alpha, then another movie template whose name says alpha; refuses when there is none |
| `master` | High Quality (ProRes 422) | Lossless, then H.264 |

High Quality, High Quality with Alpha and the three H.264 templates are what Adobe documents for a stock install. Lossless and Lossless with Alpha were on the Mac this was built on but are not named stock anywhere found. A template can be deleted, so the result says which one was used and why.

**The sound.** Twice a take's sound read as silence in After Effects and nothing warned. When the comp has sound on, a file with no sound track, or one whose sound reads as silence, is flagged. The level comes from ffmpeg when it is installed (mean and max dB). Without it, the file's sound is read through After Effects' Convert Audio to Keyframes.

Measured live (After Effects 27.0, 2026-11-12, a 2-second 1080 × 1920 comp with a beat track):
- the reel and the alpha master each matched the comp, sound at a mean of −26.5 dB, about 2 s each;
- the same comp with its sound from the four-channel take was flagged silent, at max −84.3 dB through ffmpeg and amplitude 0.002 through After Effects alone (a beat track reads 21.2).

## Colour-managed and 32 bpc projects

Measured live on 2026-11-12, After Effects 27.0. The same scene was built from sRGB image files in two projects: one at 8 bpc with no working space, and one at 32 bpc with the working space "ACEScg ACES Working Space AMPAS S-2014-004" under After Effects' own colour engine. The scene had a grey, a skin patch, a noisy patch, white and black, a red half at 50%, and a feathered subject with a green fringe.

Under that engine the captures are working-space values at a tenth of their scale. The conversion to the viewer's picture was wrong:
- an 8-bit grey of 128 read 67;
- `look` put the neutral at L* 28 for 54;
- un-matting gave the working-space red, not red;
- spill turned its verdict;
- the reference report found a cast of 8.8 steps between two identical scenes.

None of it warned. So those readings now refuse in plain words (`colorRefused`, `picture.reason`), and the alpha-based readings go on. The tolerance for "the same" is one 8-bit step; the alpha readings matched exactly.

| Tool | 32 bpc ACEScg, After Effects' engine |
|---|---|
| `ae_render_frame` `sample` | output stage refused; the raw `capture` stage is given, labelled |
| `look` | refused |
| `edge` | widths, coverage, holes, specks: the same (difference 0); spill refused |
| `screen`, `histogram`, `analyze`, `diff` | refused |
| `channels: "rgba"`, `over` (un-matting) | refused; the file written is the raw capture |
| `ae_check_comp` (whole-piece check) | picture checks refused; structure checks run |
| `reference.report` on a comp, movie or footage item | refused before rendering; a PNG still or a folder of frames still works (read without After Effects) |
| `subject.check_file` | the same: holes, openings, specks, seen-through and opaque share all read alike (opaque 0.283 to 0.308, largest step 0.0067, in both) |
| Picture evals (seat, review, over, keying, grade, finish) | refuse outside 8 bpc with no working space, as before |

Not checked:
- **OCIO:** no working space could be set by script under OCIO (every name read back "None"), so the OCIO path is left as it was and is unverified.
- **16 bpc with a working space.**

`colorManaged: "off"` still gives the raw working-space values on request. For colour readings, measure in a copy of the project set to no working space.

A script that changes a project's bit depth or colour engine also changes After Effects' default for new projects: put them back.

## Handoff

**Lint the project before handing it over.** `ae_do { operation: "project.lint" }` is read only and asks whether another person could open the project and work in it. It finds:
- default layer and comp names;
- footage, solids and precomps at the project's top level (top-level comps nothing uses are deliverables and stay);
- unused footage, solids included;
- missing footage, and missing fonts (After Effects 24+);
- expressions in error, on every property;
- layers switched off with no role (not a track matte, a guide or sound only).

Layers the cut-out path keeps switched off for a re-click, and video layers used for their sound alone (picture off, sound on), are listed under `kept`; a layer with its picture and its sound both off is a finding. Pass `ignore` for anything else kept on purpose. Measured live on a scratch project with one of each problem planted beside a track matte, a sound-only layer and solids in their folder: it named the nine planted problems and nothing else, in 250 ms. On the round-two head-to-head project (82 items) it found 30 unused footage items, mostly solids left by deleted nulls, and 19 items at the top level.

Report what changed, the project and render paths, evidence reviewed, and any missing checks. Keep technical pass, craft judgment and user approval distinct. Record accepted new recipes in the project with exact timings and reference frames. Never claim publication, audience performance or approval from a clean export alone.

## Count the picture against the source

For an exact comparison, keep the raw measurement per record, the stable ID, group and rule. Define units and show who qualifies at equality. Derive the numerator, denominator, labels and membership from the same version of the table. Change a boundary value in a copy. Check which object, label, spoken phrase and sound cue must change. Restore the commission data before delivery.

Use the local desk from the package folder. Save each result to a new file.

```sh
node scripts/desk.mjs totals rule.json units.csv expected.json
node scripts/desk.mjs tally plan.json units.csv delivery.mp4 empty.mov observed.json
```

The first command calculates membership and totals before production. Use a UTF-8 CSV with a header, simple unquoted cells, unique IDs and exact integer measurements. Choose a smaller unit to preserve precision. There is a limit of 256 rows and 1 MB. Use letters A–Z, digits, underscores, periods or hyphens for headers, IDs and group names. Lowercase is allowed. The rule names three different columns. Use `gte`, `gt`, `lte` or `lt` for at least, more than, at most or less than.

```csv
serial,bin,grams
J1,L,149
J2,L,150
K1,R,200
```

```json
{"id":"serial","group":"bin","value":"grams","op":"gte","threshold":150}
```

The second command checks a hold where the audience can see the whole population. Export a second pass of the same frames with all countable objects and their effects removed. Keep the camera, type, lighting, background texture and timing identical. Use a lossless RGB24 PNG-in-MOV file with no sound, starting at zero and covering only the declared span. Use the original film clock for the delivery. Supply its full length, rate, upright square-pixel picture and 48 kHz mono or stereo sound. A span includes the start and excludes the end. Each pass can cover up to 600 frames and 600 megapixels.

```json
{
  "schema":1,"width":640,"height":360,"frames":180,"rate":[30,1],"span":[120,180],
  "source":"SHA-256 of exact CSV bytes","export":"SHA-256 of delivery","backing":"SHA-256 of empty pass",
  "rule":{"id":"serial","group":"bin","value":"grams","op":"gte","threshold":150},
  "zones":[{"group":"L","box":[0,0,320,360]},{"group":"R","box":[320,0,320,360]}],
  "detector":{"difference":45,"minArea":200,"maxArea":3000,
    "ink":[[175,90,0],[255,205,100]],"maxBlank":10,"minInk":80},
  "anchors":[{"id":"J1","x":80,"y":180,"radius":20},{"id":"J2","x":230,"y":180,"radius":20},{"id":"K1","x":460,"y":180,"radius":20}]
}
```

Calibrate color and area on a separate frame where you know the answer. Use a damaged control too. Choose a difference that separates distinct objects from reflections and compression noise. The detector keeps pixels whose largest absolute RGB channel change meets that threshold. Optional `body` on the detector restricts those pixels to an inclusive RGB band in the same format as `ink`. It finds all four-connected regions before reading the expected counts. Small regions below minArea are ignored. An oversized region or a region touching the picture boundary prompts review. Each kept region with at least minInk pixels inside the selected color band is active, at most maxBlank is inactive, and anything in between is uncertain. Bounds are in pixels from the top left as x, y, width, height. Centers determine group membership in disjoint zones. For a steady composition, supply independent center anchors for every ID so a swap within one group is detectable. Omit anchors for counts alone.

Exit 2 means review the marked frames. A match only covers this measurement. A reflection can stand in for a missing object, a halo can merge neighbors and a shared mistake in the input table can survive all checks. Inspect the actual silhouettes. For moving or overlapping objects use smaller holds or a separate review. Read the displayed numerals, listen to the full phrasing, and record an unprompted viewer account before asking for the counts.

## Follow an object and hear its arrival

For an uninterrupted move, keep a world-space path, the projected center on each frame, and the support touching the hero before, during and after each transfer. Save each distinctive sound as its own timed stem before mixing. Get a viewer’s unaided reading of the object and the sequence before showing them any overlay. Then run the following two independent checks on the finished movie.

### Follow the visible mark

```sh
node scripts/desk.mjs follow track.json delivery.mp4 observed.json
```

Use a unique body color with a second accent if possible. Choose the smallest visible instance and the darkest lighting in a study. Confirm the detector can see it and that it rejects a look-alike or a missing accent. Freeze the settings before judging the final. This example covers an orange prop with a cream stripe.

```json
{
  "schema":1, "width":960, "height":540, "rate":[30,1], "frames":180,
  "export":"<SHA-256 of delivery>", "span":[12,162],
  "body":[[150,55,0],[255,170,78]], "dominant":[0,42],
  "cell":10, "minPixels":320, "maxPixels":18000,
  "accent":{"color":[[188,182,150],[255,255,255]],"minPixels":24},
  "maxTravel":50, "maxRatio":1.65
}
```

Colors are inclusive RGB ranges. The optional dominant channel (red 0, green 1, blue 2) must exceed both others by the stated amount. The entire picture is searched. Neighboring occupied square cells, including diagonals, join into one region. A small gap can split a striped prop. Large cells can merge two objects. Set the cell side between 2 and 64 pixels. Bounds align to cell edges. A region reaching an outer cell needs an edge inspection. Area counts actual body pixels. The optional accent counts separate color pixels inside the cell bounds, so inspect the background too.

Check every visible frame from the start through the frame before the end. The first frame is zero. Set maxTravel in pixels per frame and maxRatio as the largest permitted adjacent area ratio in either direction. To compare with a renderer, optionally add `guide`, one `[centerX,centerY,radius]` in pixels per requested frame from the top left. The guide never directs the search. Missing and duplicate regions break the trace. Use separate spans for an intentional disappearance and review reentry yourself. Inspect shadows, bearing surfaces and relative velocity at each handoff. A centered camera can hide a world-space jump.

### Can the viewer see what caused the move?

A viewer can repeat the entire route and still miss what did the work. Save their first account. After they describe the journey, ask what pulled, caught or released the object and where they had to guess. Preserve both answers. A readable route and a readable cause are separate findings.

If the same detail disappears for several viewers, review the interval from the camera. Trace a line from the lens to the moving joint and check where it enters an opaque part. Compare that prediction to the decoded picture, including the frames just before and after cover. When a joint has its own distinctive finish, give it a separate `follow` plan spanning the entire action. Keep the original check on the carried object. These measurements can locate a loss of visibility. Only a new reading can tell you whether the movement makes sense.

Try changing the path of the driver while keeping the path of the load. A crank pin can travel through either half of a circle and keep exactly the same horizontal displacement. A slotted follower takes up the vertical difference. Check clearances through the full turn. Keep the camera and soundtrack fixed for this comparison, render another version and give a fresh viewer the unmarked film. Record which connection they understood and which is still hidden. Leave a previously judged cut intact.

### When the object goes behind a moving hand

A whole-person matte cannot separate a hand from the same person's shirt. Preserve the camera. Inspect the gaps between fingers and the blurred leading edge. Derive an isolated holdout from a tracked region, a local key or a separate segmentation. Keep the actual hand pixels. Record every guided region, reference frame and manual repair. Make a second pass of the same shot with only the object removed. Keep the camera, grade, lettering, background and lighting aligned.

```sh
node scripts/desk.mjs crossing plan.json film.mp4 backing.mov masks.mov report.json
```

Use two silent RGB24 PNG-in-MOV controls starting at zero, exactly as long as the specified half-open span. The backing is the clean shot. Pack the masks into one RGB image per frame. Red is the solid object before cover, green the isolated occluding hand, blue the solid object actually visible. Use full-range coverage from 0 to 255. Include soft edges. Exclude additive glows. The blue channel should come from the composite pass, before any glow or tone mapping. The two controls and compressed film each need their own SHA-256. Example at 30 fps with a 30-frame check covering movie frames 50–79 inclusive.

```json
{
  "schema":1, "width":1080, "height":1920, "rate":[30,1], "frames":450,
  "export":"<film hash>", "backing":"<backing hash>", "masks":"<mask hash>",
  "span":[50,80], "clear":[51,54], "hidden":[59,62],
  "switchAt":66, "front":[67,72], "contact":[70,340,1020,12],
  "minPixels":700, "maxTravel":84
}
```

All plan frames refer to the full movie. Choose a short continuous action with the subject present throughout. Use up to 600 frames and 600 megapixels of controls per check. Mark a clear approach, full cover and a foreground overlap. `switchAt` is the first frame in front. Make the turn where the silhouettes separate or use a physically justified reveal. `contact` specifies one frame, the x and y of the expected touch from top left, and a small search radius in pixels. Anchor it to an edge of the hand. Set the minimum number of half-opaque object pixels and the maximum frame-to-frame travel of their center from a study. A large step or change in size may be deliberate. Inspect it.

For a soft object landing in the middle of a palm, add `"compression":{"axis":"y","before":68,"after":76,"minimum":0.25}` and mark the deepest compression as contact. This replaces the hand-edge test with a requirement that at least half the contact circle contains both solids. The half-opaque silhouette must shrink by the chosen fraction along that axis relative to both the earlier and rebound frames. Put all three frames in front. Check the rebound by eye too. A zoom, rotation or a cropped object could change the measured extent. Keep the edge test for a rigid fingertip tap.

The check measures the coverage expected from the two silhouettes and compares the actual delivery with the backing under the object. It looks for visible contrast in front and show-through where both solids overlap behind. A pass requires at least 98% cover in the hidden interval and at least 10% overlap in front. Review flags at full resolution. Transparent objects, reflections, shadows, low contrast and heavy motion blur can confound these measurements. A point near two edges does not establish force or timing. Inspect the eye line, deformation, contact shadow, rebound and the exact frame on either side. Use `locate` on the strike separately. Keep the muted first reading free of hints about when to look.

### Locate the sound in the mix

```sh
node scripts/desk.mjs locate impacts.json delivery.mp4 latch.wav bell.wav heard.json
```

Use one regular PCM WAV per cue in plan order, with the same duration, 48 kHz clock and channel count as the movie. Give the exact isolated performance. A differently pitched, stretched or replaced recording needs a new reference.

```json
{
  "schema":1, "width":960, "height":540, "rate":[30,1], "frames":180,
  "export":"<SHA-256 of delivery>", "minimum":0.35, "margin":0.06, "tolerance":480,
  "cues":[
    {"id":"latch","source":"<SHA-256 of latch.wav>","span":[19,31],"hit":20,"at":110},
    {"id":"bell","source":"<SHA-256 of bell.wav>","span":[109,126],"hit":110,"at":20}
  ]
}
```

Here the two sounds should have exchanged places in a revision. Each span selects 50 ms to two seconds of distinctive waveform in the isolated track, starting at the first frame and excluding the end. The reference contact is hit. The independently observed contact in the new picture is at. The search covers the entire printed mix on each channel. It compares waveforms at 6 kHz and refines the strongest candidate at 48 kHz. Minimum is the required full-rate normalized correlation. Margin is the separation between the best coarse match and the strongest alternative at least 50 ms away. Tolerance is in samples per channel, at most 2400. Positive delta means late. A weak or ambiguous hit gets no timing verdict. Listen for repeats, room, pitch changes and sounds that mask each other. Inspect the contact frame and its neighbors before moving any cue.

Both tools accept local MOV or MP4 on the declared clock with mono or stereo audio. Use upright square pixels. Limit the delivery to 2400 megapixels in total. Follow allows 180 seconds, locate one minute and eight cues. A flagged report exits 2. A bad input fails without a verdict. Keep both the first measurement and the reason for each disposition.

If dialogue masks a short attack, preserve that result. For a second diagnostic choose the complete audible event from the isolated recording, including the decay, before searching either mix. Keep the same clock, thresholds and full search. If the isolated recording is too long or two candidates still tie, leave the timing unresolved. Do not choose a channel or search range because it agrees with the expected frame.

### Check fine colored detail after delivery conversion

Saturated fibers and type can change when a 4:2:2 master becomes a 4:2:0 export. Keep the direct comparison and inspect the flagged crops. To separate sampling from codec damage, make a second lossless control by applying the declared delivery sampling to the master alone. Preserve the matrix, range, timing and PCM. Verify that its decoded planes and sound hash identically to that conversion. Compare the delivery to that control with the original tolerances. Record both results. A match at the delivery resolution says nothing about whether the loss of color detail is acceptable.
