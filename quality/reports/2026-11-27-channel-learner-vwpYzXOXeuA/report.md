# Channel learner: vwpYzXOXeuA (Editing Empire, Animate Screenshots Like A Pro in After Effects)

This is explainer cookbook piece 15 (`product/explainer-cookbook-plan.md`), picked by Joe on 2026-11-26 for show-real-screen. The plan was paused after piece 10, and Joe resumed it on 2026-11-27 ("run the screenshot tutorial now"). The run started on 2026-11-27 and ended on 2026-11-28. It ran on branch `adobe/piece-15-screenshots-12eca7`, started from `public/main` at ba2aa2f.

The study data is git-ignored, under `quality/renders/channel-study/vwpYzXOXeuA/`, which links to `~/Assets/comp-room-studies/channel-study/`. It holds the video, frames, timeline, recipes, checks, art, proofs and renders. Credits are in `product/arsenal-drafts/CREDITS.md`.

## Gather and align

- **The video.** 8 min 34 s at 60 fps, 412,670 views, in eight chapters:
  1. Separating screenshot elements.
  2. Animating UI elements.
  3. Counting numbers.
  4. Camera movement and depth.
  5. A tilt and depth effect.
  6. Page turn and matte transitions.
  7. Zoom effects.
  8. An introduction.
- **Words and frames.** The words come from whisper, which agrees 97.0 % with YouTube's automatic captions. The timeline has 123 sentences and 689 kept frames.
- **First stop.** Align stopped on the first run because the OCR binary had not been built in this worktree. Running `tools/channel-learner/ocr/build.sh` and then align again fixed it. LESSONS already covers this, so it gets no new lesson.
- **`extras.md`.** The author's counter is a preset from a file-sharing link in the description. It was not downloaded (Joe's instruction). The video has no pinned comment and no comment from the channel (checked with `yt-dlp --write-comments`). So `extras.md` tells writers to write the count as our own Slider Control expression and say that the author used a preset. It also says:
  - the Flow plugin (paid, eases only) is not needed;
  - the channel members' template and the brush-matte download are not code;
  - a builder has to make the brush matte itself.

## Techniques and their spans

The listing found nine techniques. The lead widened three spans; the first list is kept as `techniques-first.json`.

- **01** now starts at 0:14.8, where the author shows the Instagram profile page the video starts from.
- **03** now starts at 2:21.9, to take in the counter preset's setup.
- **06** now runs to 6:38, to take in the keyed aperture and the template aside.

The first technique run went one job at a time; the lead stopped it and restarted it with `--jobs 3`. The partial 01 recipe is kept in `scratch/lead/`.

## Recipes

All nine were written and none is held.

| # | Technique | Passed check | Catalog |
|---|---|---|---|
| 01 | Cut a flat page screenshot into one layer per element with masks | round 3 | new; build aid (no job) |
| 02 | Staggered slide-up pop-in of the separated pieces with an overshoot ease | round 7 | variant of Tf0EiCGOEYs #05; show-real-screen (add-impact) |
| 03 | Retyped number that counts up over a covered figure, with Deep Glow | round 5 | variant of SKU3QdqKLOs #01; land-number (show-real-screen) |
| 04 | Cover a line with a patch and type matched text over it (Typewriter) | round 3 | new; show-real-screen (reveal-headline) |
| 05 | Camera flyover over flat layers with animated depth of field | round 12 | variant of 7pgDb6NKEXM #11 (first matched to ZqRE3ho8iP4 #09, itself a variant: lesson 72); show-real-screen (move-camera, add-depth) |
| 06 | Tilted screenshot with tiled edges (CC RepeTile) and a focus pull | round 11 | variant of 7pgDb6NKEXM #11; show-real-screen (add-depth, move-camera) |
| 07 | Screenshot revealed over talking footage by a brush-stroke luma matte | round 7 | new; show-real-screen (hand-over) |
| 08 | Page-turn reveal of a flat screenshot over footage (CC Page Turn) | round 3 | new; hand-over (show-real-screen) |
| 09 | Optics Compensation warp-zoom reveal | round 3 | new; show-real-screen (hand-over, add-impact) |

- **The counter.** 03's count is a Slider Control keyed from 0 to the figure, driving Source Text through our own expression that rounds and adds thousands separators. The recipe says the author applied a downloaded preset whose code the video never shows.
- **Matching.** Fresh agents matched each recipe against the catalog. Their tags were merged into `product/arsenal-drafts/tags.json` and `levels.json`. Four recipes are variants, and every merge was confirmed.
  - 02's merge was refused twice: once on how its keys reached the layers, once on its wording of the parent's ease.
  - 05's was refused on Blur Level and on whether the Point of Interest was keyed.
  - 06's was refused on a claim about a null.
  - Fix rounds settled each of these. Lesson 43 keeps the camera variants (05, 06) findable for show-real-screen.
- **Fix rounds after the proofs.** Proof reviews that found a recipe short went back to writers through lead checks (`checks/<n>.md`, verdict fail). The passed check was kept beside each one as `checks/<n>-before-proof*.md`. 02, 03, 05, 06 and 07 went back once after their first reviews. 05, 06 and 07 went back again after their second, and 05 and 06 a third time (lessons 68–71).

## Proofs (9:16, real Claude screens)

**The lead notes.** Joe's requirements reached the art, script and build runs through `proof/lead-notes.md`:

- **Real Claude screens.** Every proof is built on a real Claude screen. The 18 screens were copied from the Content repo's reels (`reels/*/screens/`, recreated in HTML with invented chats) into the study folder, and no tracked file points there. The raw signed-in references in `~/Assets/joeb/screens/refs/` were not used. "Joe · Max" stays in the sidebar.
- **Which screen each proof uses:**

  | Proof | Screen |
  |---|---|
  | 01, 02, 05 | the tailored-resume answer |
  | 03 | a Claude Doc with the figure 6,000 |
  | 04 | the composer with its prompt |
  | 06 | the résumé Doc |
  | 07 | the make-a-skill chat, over the presenter |
  | 08 | a Doc, over the presenter |
  | 09 | the connector-building home screen |

- **The presenter.** One clip for 07 and 08, made on Higgsfield: a still from gpt_image_2_6 (job c334e10d, one of three candidates), then a 5 s clip from magi_2 at 12.5 credits.
- **The brush matte** for 07 is built in After Effects from strokes with Trim Paths, Roughen Edges and Turbulent Displace. The author's was a downloaded footage file.

**The lead's test in After Effects.** On a scratch comp, deleted afterwards: Deep Glow 2 adds by its display name and by its match name `PEDG2` (lesson 66).

**Builds and reviews:**

| # | Builds | Last review | Notes |
|---|---|---|---|
| 01 | 1 | matches | one masked piece alone on transparency; a still technique |
| 02 | 2 | matches | the first build dipped before rising; the rebuild measured crossing at frame 16, peak at 26 and landing at 40, overshoot 8.0 % (the recipe's 8.6 %) |
| 03 | 2 | matches | the first build used Glow, not Deep Glow 2 (lesson 66), and cut the Doc's lines at the left edge (lesson 67); the rebuild measured the haze 38.8/255 at 0.23 cap against 35–40 |
| 04 | 2 | matches | matched on the first build, with the composer's words about 10 px high; rebuilt for the phone (lesson 67): about 25 px, the most the composer's line allows inside the frame |
| 05 | 4 | matches | first: the blur too weak; second: the end view face-on (lesson 69); third: the lens too wide for the tall frame (lesson 70); fourth: the lines' slope spans 2.25° (the tutorial's about 2.5°), the margin leans 1.1° against the tutorial's 2–3°, which the review called invisible |
| 06 | 4 | matches | first: no crisp band; second: the band a third of the reference's (lesson 68); third: the falloff reversed (lesson 71); fourth: focus on the near side, only the far top soft. Lines run off the tilted page's left edge, as the tutorial's run off its edges |
| 07 | 3 | matches | first: the reveal ran bottom to top; second: the front leaned 8.5°, following a review's unmeasured row test (lesson 68); third: lean, softness and dim in range |
| 08 | 2 | matches | the fold leaned 12–20° too flat; the rebuild measured 55.7° against 52–60° |
| 09 | 1 | matches | |

**Phone files.** `proof/phone/shots-01.mp4` to `shots-09.mp4` are 1080 × 1920 at 30 fps, 4–5.5 s each. 01 is a before → build crossfade, since its technique is a still. Earlier builds' files are kept under their build labels (`shots-05-second.mp4`, `shots-06-second.mp4`, `shots-07-third.mp4`). All nine went to Joe on 2026-11-27, and the rebuilt 05, 06 and 07 on 2026-11-28, once all nine matched.

**Scripts.** The build scripts are in `tools/channel-learner/proofs/vwpYzXOXeuA`. Earlier copies are kept under labels, and no script contains a home-folder path.

## Joe's acceptance

Joe accepted all nine on 2026-11-28 ("Accept all 9"). Each recipe's status line now records that, and each check notes that only that line changed.

Joe's comment on the set: "solo each one of these moves isn't all that impressive, but it gives you a framework to do some incredibly creative stuff if you tie them all together". A composed sequence that chains them, like piece 10's fail-then-fix, is proposed as its own piece.

**Proof stills.** Seven come from `build.png`; 01 is a build aid and ships no still. 02's is its build at 0.9 s, with the pieces mid-rise. 09's is at 0.8 s, mid-warp. Both are saved as `still.png` in their proof folders.

## After acceptance

- **05's merge.** `arsenal.mjs` refused 05's merge as a variant of a variant (lesson 72). A fresh match agent re-pointed its merge lines at 7pgDb6NKEXM #11, and a check confirmed them (round 12).
- **06's text.** The shipped-file guard refused 06's recipe for naming the tutorial's channel, read off the screen in a measured line (lesson 73). A lead check and a fix round replaced it with a generic description (round 11).
- **The catalog's size.** The catalog came to 264,029 bytes, over the 262,144-byte package file limit (lesson 74). `catalog.json` is now written one compact entry per line: 216,990 bytes.
- **Rebuilt.** The cookbook (`arsenal.mjs`: 8 new stills), the runtime bundle and the Claude package.
- **Suites.**
  - `node --test tools/channel-learner/tests/*.test.mjs`: 253/253.
  - `node --test release/tests/*.test.mjs`: 125/125.
  - `npm run test:offline` in `plugin/runtime`: 1706 passed, 117 skipped.

## What it filled

Proven main recipes per job in the shipped catalog, before and after:

| Job | Before | After | Recipes |
|---|---|---|---|
| show-real-screen | 2 | 8 | 02, 04, 05, 06, 07, 09 |
| land-number | 5 | 6 | 03 |
| hand-over | 9 | 10 | 08 |

The proven recipes went from 172 to 181. count-things is still the only job with no main recipe.

## Lessons

Nine new lessons, each with its rule change and a test:

- **66. A guessed effect name sent the build to a stand-in (03).** `prove-author.md`: never branch to a stand-in on a test of a guessed name. `prove-run.md`: look an effect up in `app.effects` before calling it missing.
- **67. Real screens framed too small or cut at the frame edge (03, 04, 07, 08).** `art.md` rule 2 and `prove-run.md`: body text at least about 30 px tall in the frame, and no line cut by the frame edge.
- **68. A review's unmeasured bounds sent two rebuilds the wrong way (06, 07).** `prove-review.md`: every target in `to fix` is a figure measured on the reference.
- **69. Keeping words in frame flattened a camera's angle (05).** `prove-run.md`: keep the recipe's camera angles; scale distances and move the pieces instead.
- **70. A lens carried as an angle across the width fanned the perspective (05).** `prove-author.md`, `prove-run.md` and `distil.md`: a camera's Zoom is a length, scaled with the objects it frames.
- **71. A fix left an older line saying the opposite (06).** `run-stage.mjs`: a fix changes every line that states a figure it changes. A changed-lines check also reads the unchanged lines that state the same thing. Its first use caught three such disagreements in 05 and 06 before they reached a build.
- **72. A variant of a variant was refused only after acceptance (05).** `merge.md`: the parent is always a root entry. `video-lead.md`: build the catalog into a scratch file right after matching.
- **73. A fix round wrote the channel's name into a recipe (06).** `assemble.mjs` refuses a recipe that names its video's channel (test in `tests/assemble.test.mjs`).
- **74. The catalog outgrew the package file limit.** `arsenal.mjs` writes `catalog.json` one compact entry per line (test in `tests/arsenal.test.mjs`).

## Cost

Joe set a $40 budget and lifted it on 2026-11-27, at $38.52 spent ("budgets no issue here. keep going until it's done").

| Stage | Runs | Cost |
|---|---|---|
| techniques | 1 | $0.07 |
| distil | 49 | $8.77 |
| check | 54 (29 failed checks) | $9.22 |
| art | 9 | $2.53 |
| prove-author | 9 | $2.00 |
| prove-run | 21 | $16.11 |
| prove-review | 21 (11 "partly") | $9.13 |
| **total** | | **$47.83** |

On top of that: about 13.25 Higgsfield credits (three presenter stills at about 0.25 each and the magi_2 clip at 12.5; the art runs generated nothing), one match agent for 05's merge lines, and the lead's own session.
