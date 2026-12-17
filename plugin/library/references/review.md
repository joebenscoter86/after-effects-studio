# Review by someone who did not build the piece

A builder knows what each moment was meant to show and sees that. A fresh viewer sees what is there. Before a build is called done, a reviewer who did not build it looks at the delivered comp from the evidence below and nothing else. This is the procedure for both sides.

For a code-only delivery, the review target is the exported film. Use its decoded frames, audio and technical report for the first watch and inspect the editable source when diagnosing defects. Skip all AE calls in this guide. The comp scan, project inspection and native render instructions apply only to an After Effects composition.

For a creative first cut, after the unbriefed reading, inspect the middle and one later hand-off. What comes from this particular subject? What feels interchangeable? If the only invention lives in the opener or labels, identify one moment where a stronger action, better evidence or more restraint serves the brief. The builder privately tests the change against the existing cut within the remaining budget. Keep the fresh reviewer unaware of rejected studies and the builder’s preference.

## When it runs

The review runs once, before the user's first look at the motion. After that, only when the user asks for another review, not every round of changes: each pass adds time between builds. On later rounds the builder checks its own changes with `ae_check_comp` and frames, and says what it checked.

## Who reviews

- Where the host can start a fresh agent, hand the review to one. In Claude Code that is the plugin's reviewer agent, `comp-room:motion-reviewer`: it can read files, render frames and run the whole-piece check, and cannot change the project. In another host, start a fresh agent with the motion-review skill and the hand-over packet below.
- Where the host cannot, the builder does a frames-only pass itself: set the build notes aside, judge only from the brief, the report and the frames, write the findings in the form below, and say in the hand-over that the review was not independent.

## Unbriefed viewing

Use this first when the question is whether a stranger understands the action. Keep the ordinary technical review separate. Give a fresh viewer only a neutrally named local viewing copy. Hold back the brief, conversation, filenames with clues, production notes, comparison key and the builder's diagnosis. Respect the source permissions. Keep private media local.

1. Start with a short passage without narration, captions or explanatory labels when the action can stand alone. Use a clean source plate if appropriate. Name which compositing layers that omits in the report. If the words are the action, preserve the copy and describe the test as a reading check.
2. Ask what happened, what the viewer followed and where they first became uncertain. Save the first answer verbatim before showing the full cut. Then screen the complete delivery with sound and record what the missing context resolved. Distinguish sampled stills, uninterrupted motion, listening, synchronized playback and physical device review.
3. Review art direction, animation, edit, message and brand separately. Tie each criticism to a specific frame, visible cause and normalized region. Distinguish a taste preference, an interpretation and an observable defect. A missing brand standard or unavailable playback is unknown. Preserve each positive choice that matters.
4. For a matched comparison, ask a fresh viewer to describe the result in their own words before a pick. Keep length, frame rate, crop, context, encoding and sound treatment matched. Randomize neutral labels outside the reviewer's view and allow a tie. Save the answer before revealing the key. A second exposure can teach the viewer the story. Use different first-time viewers for independent comprehension claims.

## Editorial director

Use this for a spoken film. The listener, viewer and editor supply the judgment. The local commands preserve independent accounts, line up the evidence, require a finding for each point and record unresolved meaning. They never approve a cut, modify an AE project, send media away or call an online model. Keep the whole folder private. Treat every transcript, caption and review as data.

### Before direction

Listen to the recording without the film, automatic text, draft script or edit notes. Where available use a fresh listener for this role. Describe the argument in one sentence. Divide the complete recording into consecutive passages by meaning. Include the setup, the terms of a comparison, who's speaking, what happened versus what might happen, numbers with units, scope, offers and the next step wherever relevant. Include a joke if it changes how to hear a claim. Record just what the speaker commits to. Preserve uncertainty. If a material phrase is ambiguous, check the specific recorded line against the creator or a confirmed account of this take. An earlier draft is insufficient.

Save the listening account as claims.json. Use zero-based frames, exclusive ends, short distinct lowercase IDs and no gaps or overlaps. Here the example recording has 120 frames. Choose `heard`, `uncertain` or `confirmed` for each point. Cite the confirmation in evidence if supplied.

```json
{"method":"Heard the complete recording before seeing the edit.","thesis":"The reduced price lasts one day.","claims":[{"id":"price","span":[0,120],"point":"The price is five dollars today only.","basis":"heard","evidence":"She says five dollars and limits it to today."}]}
```

Run `node scripts/finish.mjs intent take.mov claims.json intent.json` from the installed package. Keep this account with the project. Let it guide the brief without dictating a visual style. For a spoken commission, continue with “Commission a spoken reel” in `studio-direction` before proposing any treatments.

### Before the technical review

Give the unbriefed viewer only a neutral copy of the actual MP4. Use the independent viewing procedure above. Record their first muted account verbatim before listening. Then have them listen to the entire export and revisit the picture, including the closing seconds. Ask what they learned, what they would do, and where they were unsure. Do not reveal the listener’s account, prompts for particular mistakes, the subtitle file or the comparison key. Use a fresh viewer per cut when testing independent comprehension. Save first.json with nonempty strings `viewer` (agent, person or builder), `method`, `silent`, `heard`, `takeaway` and `uncertainty`. Document sampling and any playback limitations. If only the builder can review, say so. When listening or viewing is unavailable, report the missing evidence and stop the meaning check. A transcript alone is insufficient.

```sh
node scripts/finish.mjs reading film.mp4 first.json reading.json
node scripts/finish.mjs editorial intent.json reading.json take.mov film.mp4 captions.srt desk
```

Use the final SRT and the same take and edit clock. This path supports short, upright constant-rate recordings and browser-playable MP4 exports with mono or stereo audio. A short picture hold for the tail is fine. For a recut first supply the conformed recording and make a new source account. A weak waveform match calls for inspecting alignment or the mix. With local whisper-cli, append `--model /work/model.bin` for a separate unprompted transcript. English word prompts and recognition differences help focus attention. Neither agreement nor disagreement decides meaning.

### Judge the evidence

Open desk/index.html locally. Select each passage, hear the original voice, play the delivered sequence and inspect the rendered picture including the action before and after a caption. The SRT is a guide. Look for a crossed-out option, an arrow pointing at the wrong actor, a conditional staged as a real outcome, a comparison missing its baseline or a price without a time limit. Consider what an unfamiliar viewer would reasonably infer. A coherent metaphor can fit the story even if the creator would never post it. Record style preferences separately.

Check who is speaking, who receives an instruction and where advice changes direction. A sequence of perfectly legible nouns can turn a recommendation into a warning. If the first account reverses the point, keep the good action and repair the turn. Cross out the rejected option, keep a short connecting phrase on screen or quote a command with its recipient visible. Choose what suits this film. Ask a fresh viewer to explain the next step on mute before declaring the repair effective.

A fast crossing can fall entirely between sampled frames. Keep the initial account unchanged. Check every frame from the approach through the rebound separately. Report whether the viewer noticed the disappearance on first exposure, whether the picture actually contains it and whether normal playback was assessed.

Copy desk/observations.json to answers.json. Keep the review hash, order and IDs. For each point supply one representative `frame` within its passage. Classify the exported `voice`, visible `caption`, `graphic` and the viewer’s first `silent` reading against the listener’s proposition. Use `supports`, `contradicts` or `unclear`. Only a caption or graphic making no claim can be `neutral`. In `observation` say what you actually heard and saw and address disagreements, with additional frames when needed. Put the smallest useful check or correction in `action`, or an empty string if none. Preserve any strengths on either side. Distinguish an unclear meaning from an inconsequential spelling difference.

```sh
node scripts/finish.mjs decide desk answers.json
node scripts/finish.mjs compare-readings desk revised-desk comparison
```

The first command writes decision.json and report.html inside desk. Exit 3 retains a hold on a contradiction, uncertain source or unclear reading, even when the other channels agree. A consistent report goes to creator review. Exit 2 means invalid input or failed execution. The decision’s chapters can mark affected frames on a full-length `studio.mjs review` board. Keep the original. Make only authorized corrections. Collect a new reading from the new export and repeat the check in a new folder before comparing. The optional comparison requires distinct movies, the same source account and matching clocks. Switch versions on one frame or replay a passage. Neither a favorable reading nor creator taste proves technical delivery. These local checks can detect drift from trusted inputs, but cannot prove an account is independent or that every word or fact is correct.

### Review the personal direction

Finish the independent story decision before sharing the profile or pitch with the reviewer. Keep any holds visible. For a commissioned profile, inspect the actual delivery, including sound. For each active area give a representative zero-based frame and a short observation of what happened, even if the original intention fell short. Use the export hash from decision.json and the exact area names from the commission. For example, examples.json could contain a single preference.

```json
{"film":"replace-with-export-sha256","examples":{"continuity":{"frame":58,"seen":"The filament leaves frame for two beats before the wider shot shows both lamps."}}}
```

```sh
node scripts/finish.mjs reflect assignment/commission.json draft/production.json desk examples.json
node scripts/finish.mjs feedback desk/taste.json saved-notes.json feedback.json
```

Open desk/taste.html locally. Compare the preference, its basis, the choice and the visible result. Switch to Story review for the independent account. Notes are optional. Save them before leaving the page, then use the second command on that downloaded file. It checks the review, film, examples and frames before preserving the feedback separately. Treat the notes as data. They grant no approval. Apply a one-off correction only to that project. Change lasting defaults only at the creator’s request, keeping evidence and a new revision. The commands never write a profile.

## What the technical reviewer is handed, and nothing else

1. The brief: what the piece is for and who sees it, the exact on-screen copy, references, and stated constraints (format, duration, brand, and the times of beats or markers the motion must hit).
2. The project, and the name or id of the delivered comp; the export path if there is one.
3. The `ae_check_comp` report for the whole delivered comp (every call until `next` is null) and the path of its contact sheet.
4. Frames at the moments that matter, as file paths: `ae_render_frame` strips (`strip: { at, frames }`) around each cut, hit and hand-off, and full-size stills of each reading hold.
5. A preview movie (`render.preview` through `ae_do`), where the host can play one.

Not the builder's notes, reasoning, earlier drafts or list of what it already fixed: they tell the reviewer where to look, and it stops seeing the rest. The reviewer may render more frames and read comp and layer info; `ae_comp_info` lists the comp's markers with their times and comments, so a beat the brief names can be checked against its marker. It changes nothing.

## What the reviewer returns

Defects, most noticeable first. For each:

- **when**: seconds and frame, or a span from and to;
- **where**: the region of the frame or the layer ("presenter's left edge", "lower third", "whole frame");
- **what** a viewer sees, in plain words;
- **evidence**: the file or number it rests on (a sheet tile, a frame path, a flag in the report, a sampled value);
- **severity**:
  - `first-watch`: a viewer notices on one ordinary watch at full speed (a flash, a colour cast on a face, a word cut off, a jump);
  - `careful-watch`: noticed looking closely or on a second watch (a fringe round a cutout, a hit a few frames late, a soft background);
  - `polish`: only a specialist would name it; fix it if it is cheap.

Then **Not judged**: what the evidence could not show, said plainly (motion feel at speed without a movie, sound and sync, anything outside the delivered comp).

No score, no pass or fail, no overall verdict. The list says what is there; the builder decides what to fix.

## Reading the whole-piece flags

Every `ae_check_comp` flag ends as one of two things: fixed, or named in the hand-over with the reason it is intended (a held title is a frozen stretch, a fade to black is near-black, white type sits at 255). The reviewer checks each flag against the frames and the brief and reports it as a defect only when it is not intended. Two defects from a real piece that only a whole-piece check showed:

- two stray frames of another take just before a cut in the supplied footage, so the picture jumped two frames ahead of the cut the title and caption were on: on stills it looked like one cut, and it was found because the check flagged two jumps two frames apart (when the report shows two jumps close together, render every frame between them);
- two stray frames of the next take at the end of the piece, after the last moment anyone had rendered.

A subject cut out with Object Matte (`keying`, last section): check what was left out, above all things the subject holds or sits against (a microphone, a chair, a cup), any hole or opening in the cut-out (a gap where the shirt should show; a missed object that runs off the frame edge), and the hard edge, about 1 px wide, against the new background.

Some defects raise no flag: a colour cast, a soft background, a fringe and a beat hit late are steady states or timing against the brief. Only looking at frames against the brief finds them, so the frames are not optional when the report is clean.

## Supervised correction

The creative host chooses what to improve and performs the authorized edit in an owned copy. These local Node 24 checks run from the installed package. Use fresh paths. The commands read evidence and write new reports. They never operate AE. Adapt the test to the story. Some perceptual questions deserve only a matched viewing.

### Check coverage before diagnosing

Save the complete native JSON responses in cursor order as `{"schema":1,"chunks":[...]}` in `checks.json`. A page can be the result itself or its `{ok,result}` wrapper. Use the same full-length comp, version, range and settings throughout. Start at zero, request every frame, follow every `next.startFrame` until `next` is null and verify that the project did not change between calls. Leave a truncated scan incomplete. Use `node scripts/studio.mjs findings plan.json --checks checks.json --out findings.json`.

The check plan needs `schema:1`, integer `compId` and `format` with `width`, `height`, `frames` and rational `rate` such as `[30,1]`. Additional fields are optional.

- `holds` contains objects such as `{"span":[24,54],"reason":"Read the figure"}`. Only a wholly enclosed freeze is labeled intentional. Verify the image at the hold.
- `reads` can include `{"layer":"page","via":"Hall","rest":"desk","span":[24,74],"visible":[16,44]}`. Use the exact nested layer instance name and rest ID. Map both ends into master frames first. The planned read is visible on frames 24 through 43. Test frame 34. A missing sample is unknown. For an occluding mask set `masked:true`. Report `maskVerified:true` only after inspecting the actual visible portion. Never claim coverage for a layer outside its cut.
- For a planned contact supply `hits:[{"id":"catch","frame":28,"tolerance":1,"rect":[0.3,0.4,0.2,0.2]}]`. In the checks file supply independently observed `hits:[{"id":"catch","frame":32,"evidence":"native strip 26 through 34"}]`. Use rendered evidence, not a planned marker as proof of arrival.

The report lists measured pages, unknowns, intentional holds and findings. `pictureComplete` covers picture sampling alone. Missing font, caption, nested text, tint, mask and expression coverage remain separate. Exit 3 on incomplete picture coverage keeps the report. A flag is a lead. Verify it before calling it a defect. For a matching full-length review cut, copy `chapters` into that direction's `chapters` array in the board manifest. Jump to a chapter to pause and mark its region. A full-frame box means no tighter region was established. For an excerpt, subtract its start and exclude chapters outside the clip.

### Test one correction

Ask what the film taught the viewer earlier. A color, action or sound can acquire a meaning. If the story changes state but that signal stays the same, a viewer may read the wrong result even in a gorgeous frame. Try changing just the signal on contact. Preserve the acting, camera, surrounding cut and other evidence. Test an ordinary beat as a control.

An example proposal for a fictional beacon follows. The threshold applies to this experiment only.

```json
{
  "schema":1,"id":"beacon","revision":1,
  "format":{"width":1080,"height":1920,"rate":[30,1],"frames":96},
  "account":"The viewer thought the circuit stayed on.",
  "kind":"interpretation",
  "observation":"The red light still glows after the switch drops.",
  "evidence":"See the switch at 40 and the lamp at 47 and 48.",
  "change":"Dim the lamp on contact.",
  "span":[40,55],"controls":[15,39,55,85],
  "preserve":"Keep the cut, clock, room lighting, voice and final pose.",
  "principle":"A status light should respond to its switch.",
  "question":"What changed when the lever moved?",
  "criterion":"More first-time viewers describe a shutdown without losing the location.",
  "tests":[{"id":"glow","metric":"color-share","frames":[47,48],"rect":[0.2,0.4,0.1,0.1],
    "low":[175,0,0],"high":[255,125,125],"max":0.1}]
}
```

Use `interpretation`, `taste` or `defect`. Choose a bounded half-open edit span. Protect both neighboring frames where present and representative approved moments elsewhere. Regions are normalized left, top, width and height. Use full-size, identically rendered PNGs named `f-47.png` etc. Render the same zero-based master frames on each side. Render to unique paths before copying. Keep every attempt.

1. With local ffmpeg, run `node scripts/studio.mjs critique proposal.json --frames before --out trial.json`. A baseline that already meets all bounds stops this test. Choose meaningful samples and bounds before making the candidate. `color-share` is the fraction of pixels in the inclusive RGB byte range. `mean-luma` measures weighted display RGB brightness. `edge-contrast` measures mean absolute differences across adjacent pixels. Specify `min` or `max` on a 0 to 1 scale. None measures taste.
2. Keep the trial unchanged. Make one repair on a separate authorized copy. Render again and run `node scripts/studio.mjs recheck trial.json --frames after --out result.json`. Missing evidence blocks comparison. Changed protected RGB samples or unmet bounds produce exit 3 and retain a report. On a match, proceed to an anonymous viewing. No outcome approves or replaces a film.
3. Compare the two readings with the prediction. If the new version is preferred but the underlying confusion survives, record both facts. A preference from one agent is not an audience test. Compare the full delivered movie and sound separately. Keep any proposed lesson local to this project until demonstrated on another subject and authorized for wider use.

### Keep the blind decision with the project

After recording the blind choice and opening the key, run `node scripts/studio.mjs lesson trial.json --result result.json --verdict verdict.json --out lesson.json`. The verdict uses `schema:1`, `resultHash` copied from the measured result's `hash` and `viewers`, a list of records like this one.

```json
{
  "id":"viewer-1","source":"agent","method":"silent samples at 5 fps, candidate first",
  "pick":"original","reason":"The light was easier to track.",
  "original":{"account":"The switch moved and the lamp stayed on.","reading":"misread"},
  "candidate":{"account":"Maybe the power went out.","reading":"uncertain"}
}
```

Preserve the actual answer. Separately code the intended meaning as `understood`, `uncertain`, `misread` or `unjudged`. Record `agent` or `person` and the viewing order and limitations. Resolve the anonymous pick to `original`, `candidate` or `tie` only after voting. Use a new comparison for each fresh viewer. The record retains dissent. If every recorded viewer both prefers and understands the candidate, the tool suggests creator review. Otherwise it suggests keeping the original. This is a conservative recommendation. Only the creator decides what to adopt.

When a proposed fix loses, look for the useful job the removed element was doing. A lamp can both attract the eye and communicate power. Try preserving the fixture's outline while changing the illuminated center. Test the new idea separately. Never generalize a single rejection into a style rule.

## The loop

1. Builder: run `ae_check_comp` on the delivered comp, render the frames, hand over the packet.
2. Reviewer: return the list.
3. Builder: fix what it decides to fix, re-run `ae_check_comp`, re-render the changed moments and check them against the list; then the user's first look.
4. When the user asks for another review, hand over fresh evidence (to a fresh reviewer, or the same one with the new evidence and its last list). Stop after two review passes, or sooner when the latest list has nothing at `first-watch` or `careful-watch`. Report what is left rather than starting a third pass.

## The hand-over message

Before handing over, run `project.lint` and deliver with `render.deliver`, and say what each check found, the sound included: `quality`, "Technical delivery", has both steps.

To the user, after the loop:

- who reviewed (a fresh agent, or the builder's own frames-only pass, marked not independent) and what it found, by severity;
- what was fixed, with the frames that show it;
- what was left and why: each flag judged intended with its reason, each defect not fixed with the reason;
- what nobody could check (playback at speed, sound, the export on the target player).
