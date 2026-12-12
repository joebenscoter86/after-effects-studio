# Channel learner: three 3D camera tutorials (Bart_VFX)

Run 2026-12-10 to 11 on branch `adobe/3d-camera-animations-teardown-be4393`, at Joe's request ("three videos on this one, all of them on the same subject"). Study data is git-ignored under `quality/renders/channel-study/<id>/`, which links to `~/Assets/comp-room-studies/channel-study/`.

| Video | Title | Length |
|---|---|---|
| psfFQX9HIFk | Master 3D Camera Under 15 Minutes | 14:29 |
| sebd9Y_g3g4 | Master 3D Editing Under 20 Minutes | 18:49 |
| I5_TTAhPrxI | How to actually make eye-catching 3D Scenes | 14:58 |

## Gather and align

All three gathered with no bot check. Words from whisper; none has chapters, and none sends viewers to a comment for code (the descriptions link only the asset folders and the author's paid pack), so no `extras.md`. In each, the opening minute is a pitch and a promotion; the first technique's span was widened back to "first things first … comp settings" (lesson 50), and in I5_TTAhPrxI a 48 s gap (scale compensation, then the first line of the text technique) was joined to 02 and 03.

## Recipes

30 written, 30 passing their checks; none held. Held recipes were revived where the round-3 check named one to three measured points (video 2: 2; video 1: 5; video 3: 6, two of which needed one more round). I5_TTAhPrxI #10 was revived on the condition that it account for two smeared played frames; its fix measured them.

Matching ran one video at a time, so each saw the one before: psfFQX9HIFk first (the most variants hang on it), then sebd9Y_g3g4, then I5_TTAhPrxI. The merge catalog was built from a scratch copy of the drafts without the not-yet-tagged videos, because `catalog.mjs build` refuses untagged drafts.

- **psfFQX9HIFk:** 8 new entries, 2 variants (03 of il_OcNyqDOE #03 deep-Z push; 04 of il_OcNyqDOE #05 ping-pong sway).
- **sebd9Y_g3g4:** 5 new, 5 variants (01 of psfFQX9HIFk #02; 02 of il_OcNyqDOE #03; 06 and 09 of psfFQX9HIFk #10; 10 of psfFQX9HIFk #05).
- **I5_TTAhPrxI:** 4 new, 6 variants (02 of il_OcNyqDOE #03; 03 of psfFQX9HIFk #10; 04 of sebd9Y_g3g4 #04; 05 of psfFQX9HIFk #05; 07 of psfFQX9HIFk #06; 09 of psfFQX9HIFk #07).

Every merge was confirmed by a checker; four were refused first (a difference the parent shares, a parent figure misread, an invented "sideways") and fixed. New groups: handheld camera wiggle, per-layer depth blur, radial-blur rays, staged layer fade, proportional spread, layer motion blur switch. I5_TTAhPrxI #06 (a row of icons spread by one proportional drag) is a new main recipe for `one-to-many`, which had one.

## Proofs (9:16, generated art)

| Video | Matches | Partly | Cannot be judged |
|---|---|---|---|
| psfFQX9HIFk | 01, 03–10 (09 and 10 on a rebuild) | none | 02 (setup only, nothing on screen) |
| sebd9Y_g3g4 | 02, 03, 04 (02 and 04 after the fix round) | 05, 06, 08, 09, 10 | 01 (setup only), 07 (puppet pins) |
| I5_TTAhPrxI | 02, 03, 04, 06, 07, 08, 09, 10 (04, 08 and 09 after the fix round) | 01, 05 | none |

- psfFQX9HIFk 09's first build scaled its grain to dots 2.7 times too coarse (the build's miss; rebuilt to 3.9 px against the reference's 3.9). 10's recipe never said what the scene's "grain layer" was; a lead check and a fix round named it as technique 09's texture with its measured pitch and strength, and the rebuild matched.
- sebd9Y_g3g4: five "partly" share one cause. The author sets the control null by dragging in the viewer, and the camera's Zoom and most layer depths are never on screen, so the recipes gave key times and left the amounts unknown; the builds guessed and moved 2 to 10 times too little (lesson 79). 08 and 09 are build misses (a feather off the rim line and a shake twice the size; a grade stood in by Temperature where Color Balance on the shadows works, as psfFQX9HIFk 10 showed).
- sebd9Y_g3g4 07 cannot be built by script: puppet pins added by script do not bind to the mesh (lesson 80). The recipe stays written and unproven.
- I5_TTAhPrxI's builds were given a lead note from lesson 79 before they ran. Their "partly" verdicts are of other kinds: a pull-back read as a flat zoom (01), a move 1.45 times too long (04), a near tree brighter than the far one (05), an edge swirl too strong (08), and depth of field that the recipe turns off (09).

### Fix round (Joe approved about $30, 2026-12-11)

- Eleven lead checks sent the reviews' measured figures back to the writers (sebd9Y_g3g4 02, 04, 05, 06, 08, 10; I5_TTAhPrxI 01, 04, 05, 08, 09), and sebd9Y_g3g4 09 got a lead note (Color Balance on the shadows, not Temperature). All passed changed-lines checks, merges still confirmed, after one to six rounds.
- I5_TTAhPrxI 09: the writer checked the tutorial's frames and found Depth of Field really is off in the result; the soft branches and grass come from the layers' own blur. The rebuild, set to that, matches.
- sebd9Y_g3g4 02 (parallax growth 1.51× / 1.20× against 1.5× / 1.23×) and 04 (the lift's whip through the cut) now match.
- Still partly, each closer: sebd9Y_g3g4 05 (the new scene sits frozen behind the dissolve), 06 (camera move about two thirds of the tutorial's; the earlier targets were measured mid-move), 08 (feather band about 40 % as wide), 09 (the Color Balance stand-in tints whites pink), 10 (no downward sink, move over too soon). I5_TTAhPrxI 01 (in 9:16 the hero hides the icons and headline), 04 (opening ease symmetric), 05 (whole-tree art where the tutorial shows a canopy from below), 08 (channel split three times too wide). I5_TTAhPrxI 01, 04 and 05's recipes were fixed and checked again (tall-frame layout, head path, canopy shape) and 08 got a lead note with the tutorial's offsets. On a third build (Joe approved about $8 more; $6.09) 04 and 08 match; 01 (left foliage a sparse sprig, both clumps over the headline) and 05 (canopy edges feathered where the tutorial's leaves cut cleanly) stay partly, both on the art.
- The headless runs stopped once mid-round when their login expired; Joe signed in again and the round carried on.
- Re-assembling found eight recipes the `layout` stage had changed after their checks, so last night's committed drafts lacked those layout lines; a changed-lines check found three wrong figures in them (lesson 81, now a rule). Fixed, checked, drafts and catalog rebuilt.

After Effects was used under Joe's no-dialog rule for the night: no file was opened or closed. Each video's project was made with `project.new` over a saved, clean project and saved as that study's `proofs.aep`; the house lock `/tmp/joeb-ae.lock` was held for the whole build stretch and released after. No dialog appeared. In the fix round, with Joe back, AE moved between the two studies with `project.open` on saved, clean projects (no prompt), under the lock, and both projects were left saved.

## Cost

Claude Code's count from each study's `runs.jsonl`: psfFQX9HIFk $34.75, sebd9Y_g3g4 $38.14, I5_TTAhPrxI $37.01, of $40 each. The 30 match agents ran in this session and are not in those figures. Higgsfield credits for 30 art runs are not counted here. The fix round added $32.16 by the same count, layout re-checks included (sebd9Y_g3g4 to $52.44, I5_TTAhPrxI to $54.87), and the third builds $6.09 more (I5_TTAhPrxI to $60.96).

## Accepted

Joe accepted all 20 matching proofs on 2026-12-11 ("accept all 20, ship them"). Their status lines say so, their stills are in `proof-stills.json`, and the arsenal (175 recipes, 191 stills) and the Claude package are rebuilt. Release tests 125/125, channel-learner tests 260/260. Video 2's drafts had the same unchecked layout-stage edits as lesson 81 (five recipes); they were checked (one fix round on 01) before assembly.

## Proof videos pinned (lesson 82)

Joe asked that the actual renders land in the proof section, and that where the Comp Room Shelf gets its videos be locked down. The shelf had been guessing at run time: a recipe file of the same name in some study, then `proof/<nn>/build.mov` (always the latest build), else a `proof/mobile` phone render by file-name pattern, else a slug search of build notes. Now `tools/channel-learner/proof-videos.mjs` pins each accepted render (path and sha256) in `product/arsenal-drafts/proof-videos.json` and copies it to `~/Assets/comp-room-studies/proofs/<id>.mp4` with an `index.json`; the shelf reads only that index (artifact version 1797016200-f289). All 149 proven recipes are pinned: 133 renders (477 MB of copies, 82 with the tutorial's reference) and 16 proven as stills. The ten renders outside their proof folders (eight phone renders, two with no still entry) were named by hand from what the shelf had shown. Against the installed 0.4.4 catalog the shelf plays 118, two fewer than before: both were unproven builds. The 20 accepted here show once the next release is installed.

## Left to do

- sebd9Y_g3g4 05, 06, 08, 09, 10 and I5_TTAhPrxI 01, 05 stay unproven ("partly"): one more round each when wanted, about $2 apiece; I5_TTAhPrxI 01 and 05 need new art. sebd9Y_g3g4 09 may stay partly while Lumetri's wheels cannot be set by script.
