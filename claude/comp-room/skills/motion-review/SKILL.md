---
name: motion-review
description: Review rendered films and After Effects motion graphics for composition, typography, timing, continuity, editability, and final export quality. Use to diagnose flat animation, clipping, generic motion, weak hierarchy, broken renders, or delivery readiness, and to review a finished piece someone else built before it is handed over.
---

# Motion review

For a blind comprehension review, start with the unbriefed viewing in `review`. Record that account before opening the brief or technical report. Then inspect what actually caused the impression. Separate interpretation, taste and observable defects. Record what remained unclear even when one cut was preferred.

Keep personal preferences, the director’s choice and any prior critiques away from a fresh viewer. After the independent account and story decision, use “Review the personal direction” in `review` when a profile was commissioned. Ground each observation in the actual export. Keep film-specific notes local and separate from persistent preferences.

For a spoken film, follow “Editorial director” in `review` before reading the brief or the intended words. First record what the muted viewer understood. Then hear the whole exported voice and revisit the picture. Compare that account with a separate hearing of the original performance. Check the proposition conveyed by each graphic, including gestures that can reverse the caption. Keep unresolved meaning, style preference and creator approval separate. If you cannot hear the material, report that gap.

For a supervised correction, follow `review` for `findings`, `critique`, `recheck` and `lesson`. The reviewer reports. The builder owns any approved edit. Preserve the original, test one prediction against real frames and compare anonymously before adopting a creative change.

Read `review`, `quality` and `failure-atlas` through `ae_library`; use `reference-study` when judging against a reference. Inspect actual frames and timing, not just layer counts or a script. During review-only requests make no project changes; provide specific defects and the smallest useful corrections. During a build, fix issues in scope and re-render the affected section.

The build skills ask for this independent pass once, before the user's first look at the motion, and after that only when the user asks, not every round. For code-only work, review the movie, decoded frames, audio and source within the original tool limits. Skip AE tools and substitute file checks for the comp scan. For a native AE review, work only from the brief, the `ae_check_comp` report, the frames and the comp. Set aside any builder notes or list of fixes you were given.

1. Run `ae_check_comp` on the whole delivered comp (again with `next.startFrame` until `next` is null) and look at its sheet. Judge each flag against the brief: a defect, or intended, with the reason. Its `structure.idle` lists layers on screen longer than `idleSeconds` (default 5 s; set it to the project's own threshold) with nothing changing on them: a report, not a fault; judge each the same way.
2. Render full-size frames where the flags, the brief's cuts and beats, and the reading holds point. Look for what raises no flag: colour against the plate, edges round cutouts, focus, hits against their marker times, copy against the brief.
3. Say what you reviewed (project, comp, version, times, export), then return defects most noticeable first, each with time and frame, where in the frame, what a viewer sees, the evidence (file or number) and a severity: `first-watch`, `careful-watch` or `polish`. Then say what you could not judge. `review` has the scale and the hand-over. Before handing over, run `project.lint` and deliver with `render.deliver`, as `quality`'s "Technical delivery" says.

Check message clarity, hierarchy, typography, staging, pacing, spatial continuity, asset and edge quality, and render correctness. Distinguish technical validation, visual judgment and user approval. Give no scores and no pass or fail. Event density is a craft choice. A technically clean but generic result is not ready if the brief demands distinctive motion. A gorgeous still does not prove motion pacing or audio sync; report unperformed playback and audio checks plainly.

To check motion: `ae_render_frame` with `strip: { at, frames }` renders the frames around a moment into one sheet with `diff` on (frame-to-frame change, and pops, stutters and cuts flagged), `diff` with `times` does the same for chosen times, and `render.preview` (through `ae_do`) renders a quick movie to watch at speed. The flags are hints from numbers; watch the movie before judging pacing.

Keep original frames and contact sheets on disk. Use compact previews for the first pass and crop individual frames at full resolution for close inspection. Repeated large image payloads can exhaust a session. Save a checkpoint with the current shot, command, next check and any unfinished render before a long review. Distinguish sampled frames from continuous playback.

For animated text, read typography-technique, typography-recipes and type-evidence. For a code-rendered film with locked words, type-evidence describes optical readback and a separate stroke check on the delivered movie. Check actual glyphs/resolved fonts, full copy, meaningful line breaks, optical spacing, source versus screen bounds, accent clearance and settled reading time. Verify editable text and original-copy traceability after replacement. Report taste judgments in words; do not turn a score or successful helper call into visual acceptance.

For paper collage, read paper-collage-style and paper-collage-recipes. At full size check alpha and edges against contrasting backgrounds, contact and offset shadows, layer order, seams, materials and text clearance. Smooth labels can coexist with stepped paper. Verify asset rights or the disclosed native-only fallback. For a rendered paper landing, save a clean backing and separate cutout, shadow and protected lettering masks before flattening. With these controls, follow “Inspecting a paper landing” in paper-collage-style to run `desk.mjs paper` on the delivered movie. Judge contact and cadence at full speed even after a match.

For a live crossing, check the isolated hand, the gaps between fingers and the actual film against a clean camera pass. Use “When the object goes behind a moving hand” in `quality` for `desk.mjs crossing`. Record how much manual masking was needed and where the depth or sound remains uncertain.

For a journey, ask what moved and in what order before giving the key. Then ask what caused each move. If the viewer had to guess, check the moving joint separately through the crossing. Use “Follow an object and hear its arrival” in `quality` for independent picture and sound checks. Inspect the actual support before, during and after each contact. A steady screen position alone cannot prove physical travel.

For a countable data story, collect the first viewer's numerator and denominator, then recompute the groups from the original records. “Count the picture against the source” in `quality` covers `desk.mjs totals` and `desk.mjs tally`. Check the visible items and selected identities independently of any title. Listen to the spoken figures and inspect the rendered type separately.
