# Portable production workflow

This process uses the user's request and assets plus the plugin. It does not expect Joe's Content checkout, personal fonts, footage or a preexisting MASTER rig.

## 1. Orient and specify

For new creative work, inspect the supplied material and use `comp_room_brief` or the intake in `brief-template`. Resolve open direction with the creator before editing. A request to test Comp Room leaves the treatment open. Skip this exchange for an existing brief, explicit delegation, a revision or a technical conversion.

Read `motion-language` and identify the requested output and tool constraints. For code-only work, inspect source files and use the bundled scripts through delivery. The local library and arsenal work with After Effects closed. Do not probe or launch excluded apps, including during review. Only inspect the AE host/project when working in After Effects. When the project has its own house style (a style guide, brand rules or motion standards of its own), read the motion-studio skill and the brief template first, then the project's own standard; it sets the look, and this foundation still sets the craft. Identify the target project, format, duration, message, evidence, narration, available assets and reference. Infer ordinary choices from the request and label them as chosen defaults in the brief. Keep the user-facing summary short; an ordinary creator should not have to answer an editor-level questionnaire. Ask only for information that changes the result or an asset that is genuinely required. Never close or save over unrelated unsaved work.

For an empty AE project, create the needed compositions and native layers explicitly. Don't call house rig functions assuming JOE, BOARD, CAMERA or GRAIN exists. `motion-jsx` is portable; `house-jsx` and `joeb-motion-jsx` are optional integrations with declared dependencies.

## 2. Establish the visual operation

Use the brief template. Record the primary message, reading order and one concept sentence about the evolving picture. Separate capabilities (what must happen) from style (how it looks), with style explicitly none when no named look is requested. Select document/capability IDs only from the installed library; do not promise a specialist that is not present. State brand, intensity, continuity mechanism, asset/font fallback and observable review targets. Define start/action/resolution for each section, the star, material treatment, typography roles, factual sources, camera purpose, frame timings and hand-off. Read the actual available assets before naming them. The detailed language is the default foundation even when the requested look is completely different from JoeB.

If the user provides a visual reference, measure a relevant short shot using `reference-study`. Transfer its mechanism into an original design. Use references and examples to make decisions, not as decoration in a moodboard.

Plan the edit across beats before choosing individual effects. A new sentence can change the action inside the same shot. Decide where the eye will be when the idea changes and what can start there. For example, a path drawn on a map can keep moving as the map recedes, then become the line of a distance graph. Keep its tip in view and let the first measurement grow from it. A viewer following that tip should understand why the graph is here. When a change of viewpoint makes the idea clearer, cut deliberately.

Choose cut cadence separately from motion intensity. A single held view can carry fast, energetic action. For a continuous take, let elements enter, change roles and leave as their jobs finish. Preserve any supplied framing or matte setup. Mark edits already present in the footage so a request for fewer cuts can be handled without silently retiming the performance.

### Direct a collection

For a haul, lineup or montage, establish whether the viewer should see everything, discover a few standouts or choose a favorite. When that choice is open and changes the cut, include it in the creative conversation. Honor an explicit count. Look at the original clips, group repeated views of the same subject and keep the best readable moment from each candidate. If only an earlier export is available, state that limit.

Select for the sequence. A striking opener, a quiet contrast and a surprising finish can each earn a place. Compare similar candidates side by side and ask what would be lost by trading one for a different subject. Keep a working list of source, time, distinguishing feature and role in the edit. Preserve required inclusions and surface a shortfall instead of padding the count.

When each item needs its own motion, take the action from a visible detail. For example, the pleats in one fabric can unfold into the ribs of an umbrella in the next shot. Let a shared camera move, lighting choice or sound connect the reveals. For dimensional work, check perspective, surface response and where a moving form passes behind or touches the real object. Give the viewer a clean look at the product. Test two adjacent reveals from the middle before committing to the full sequence.

## 3. Test the hard passage and an ordinary beat

When the look is yours to choose, delay locking the template, assets and layout. Render the same difficult moment two ways. Change what physically occupies the frame, where the eye travels and how the next idea arrives. If both versions leave the same presenter under the same row of symbols and swap one illustration, you have explored one direction. A supplied house style stays fixed. Explore staging and choreography inside it.

Review each short study alone before seeing its rival. At the intended viewing size, can you point to a frame worth holding, a movement that makes the idea clearer, and a consequence that carries into the next beat? In a quiet film the decisive move might be a precise cut to a reaction. For a tutorial, protect the real operation and result. A legible label over a placeholder drawing still needs design work. If both rely on a caption to explain generic symbols, change how the subject itself tells the story before scaling up.

For a new look, compose start/action/payoff poses and build a small representative section in the chosen medium. Include the difficult hand-off and a normal proof/explanation beat. This checks whether the visual system sustains more than one impressive moment. When the user asks for iterative direction, show this section for feedback. When authorized to complete autonomously, self-review and continue; don't insert an unrequested approval stop.

### Challenge the first idea

Do this privately on new creative work and substantial creative recuts. Preserve the approved idea, real product, speech and facts. Exclude simple conversions, locked execution and narrow notes. Stay within the authorized time, assets and tools. Use the existing representative test as the first study.

1. Pick the middle beat most likely to need a rescue. Name a real cue in the footage or story, what the viewer should notice and what must stay legible. Build the best passage you would ship, through its hand-off.
2. Give it a rival you could honestly choose. Before rendering, say what each does and why each could win. Change how the eye gets to the payoff. One might follow an object through a cut while the other lets a held reaction change the meaning of the next shot. Ask whether either move could be pasted unchanged onto unrelated footage. If so, find a more specific cause. A plain control, a reskin or toggling a graphic alone is insufficient. In restrained work two precise edits of performance, timing or omission can compete without adding a single effect.
3. Render both on the same passage. Compare at viewing size and speed, with sound where relevant. Check what a viewer can follow, what gets obscured and what survives the hand-off. Argue for the losing choice and name the cost of the winner. Let the quieter idea win on merit. If neither works or both do the same thing, change the action and try once more within budget. Preserve attempts. If limited to timed poses or an unresolved choice, say so. Never send an internal contest back to the creator.
4. Carry the principle into a different beat in a way that fits that moment. Check both places in the actual export, including sound and the frames through each hand-off. For matched studies use the two commands below. If the format, duration or brief precludes a check, keep the real observations with the project and disclose the gap. Never invent a second beat. Report a concrete improvement or limitation briefly.

For two upright local MP4 studies of equal dimensions, constant whole frame rate (12–60 fps), length up to eight seconds and optional audio, use a new output folder. In `shot.json` set `at` to the zero-based contact or cut frame with frames on both sides. Set `focus` to the normalized left, top, right and bottom edges around the subject or destination, excluding unrelated labels.

```json
{"question":"Does the movement carry the eye into the result?","at":30,"focus":[0.2,0.3,0.8,0.75]}
```

```sh
node scripts/desk.mjs challenge first.mp4 alternative.mp4 shot.json new-folder
```

Open `comparison.png`. The top row is the first study, the lower row the alternative. `comparison.json` records sample frames, hashes and changed pixel counts inside and outside the box per frame. The preview uses at most 256 pixels on its long side and a difference of 18 in any RGB channel. An outside-only change warrants a closer look when the subject should respond. Compression, grading or camera movement can change pixels too. Judge contact, legibility, continuity and sound from the actual clips. A pixel change establishes no creative preference.

If neither study earns a place, stop before building the full movie. Save the concrete weaknesses and the premise to change in `reasons.json`. Run the command below on the comparison folder. This preserves both studies, records no winner and prevents a subsequent decision in that folder. Use a fresh comparison folder for a new attempt. Respect the budget and retry limit above.

```json
{"first":"The moving crop hides the control.","alternative":"The symbol covers the result.","rethink":"Keep the actual change in view and let it lead into the next shot."}
```

```sh
node scripts/desk.mjs reject new-folder reasons.json
```

After choosing, save `choice.json` with both actions, the best case for each, the decisive tradeoff and two observations from **different** beats in the exported viewing copy. Use zero-based export frames in time order, with room for a frame on either side. Use your own observations in place of these example values.

```json
{"first":{"cue":"door swings","action":"follow the edge into the next room","advantage":"keeps direction clear"},"alternative":{"cue":"breath before the door opens","action":"hold the face until room tone changes","advantage":"gives the hesitation time to register"},"winner":"alternative","tradeoff":"We lose the continuous move but the hesitation explains the reversal.","passage":{"at":74,"seen":"Room tone changes before her expression releases."},"later":{"at":190,"seen":"The bell carries over the silent return look."}}
```

```sh
node scripts/desk.mjs decision new-folder export.mp4 choice.json proof-folder
```

Open `proof-folder/export.png` and check the frames against the notes. The rows show the original passage and the later beat. The receipt ties these observations to a specific comparison and film. Only a viewer can judge the claims. Use a new folder for each revision.

## 4. Build in coherent sections

Create versioned scripts with scene ownership prefixes. Preserve approved layers/assets and rebuild only the intended sections. Parent at rest, set coordinate spaces, create actual background layers, and inspect text bounds. For AE work, fetch schemas from the native operation catalog; legacy cloud bridge limitations are not the native API contract.

Record what actually changed and compare the live project to that expectation. Script failures and timeouts mean the visual state is uncertain. Inspect before retrying. Do not render a stale pre-build project and mistake it for the new version.

## 5. Review and correct

Watch a run of connected beats at normal speed, once without narration when possible. Follow what the viewer was looking at. If that point disappears, splits into competing targets or changes meaning for an instant, inspect the frames on either side and through the transition. Repair the handoff before adding another effect. A cut count helps locate changes. It cannot tell you whether attention carried through them. Judge the requested rhythm separately from the quality of the animation.

Apply `failure-atlas` and `quality`. Inspect the render across start, action, maximum overlap, hold and transition. Use a contact sheet for temporal coverage and full-size frames for edges/type. Review denser frame strips around fast hand-offs. Use a playable clip for speed, sound, camera rhythm and VO sync. If playback is unavailable, explicitly leave those checks open.

Inspect the exported movie at the same timestamps as the reviewed source frames; a stale sheet or a late change can disagree with delivery. Recheck claimed fixes in pixels rather than repeating the build report. Name the weak part and fix its cause. If the idea is wrong, revise the brief. If a rendered middle pose fails, fix the trajectory/stack, not only the endpoint. Technical pass is not taste approval. Don't claim a user has approved something because automated checks passed.

For a collection, count distinct subjects in the export, check the labels and inspect every promised treatment. Imagine moving each effect to another shot. When individual motion was requested and the effect fits equally well anywhere, find a stronger connection to the actual feature. Keep recurring transitions where they help the sequence. If the viewer is choosing, make that clear while the options are visible and give them a way to remember their pick.

## 6. Deliver editability and a verified file

Save intentionally, gather referenced assets and export the requested format. For a film made in code, include the editable source and rebuild instructions. For AE, retain native editable type/shapes/keyframes. Use an existing suitable render template or discover actual installed options. For a review or delivery movie, choose a codec/container the recipient's player can open; a complete software decode alone does not establish native playback compatibility. Check the actual exported file in the target player or native media framework, then verify metadata and complete decode. If a separate alpha or archival master needs another codec, deliver a tested playback copy without replacing the master. Check the delivered copy matches the verified export when copying elsewhere. Report remaining dependencies and unperformed checks.

## 7. Preserve reusable discoveries

In the project, record the accepted operation, exact timings/curves, assets, implementation pitfalls and evidence. Distinguish proven user preference from a hypothesis. A fix becomes a reusable recipe when it works across builds or the user explicitly adopts it. Don't silently mutate global memory or the installed plugin during ordinary production.
