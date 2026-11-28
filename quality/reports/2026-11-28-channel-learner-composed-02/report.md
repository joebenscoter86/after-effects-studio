# Channel learner: composed 02 (show-real-screen, piece 15's moves in one shot)

A composed recipe after piece 15 (`product/explainer-cookbook-plan.md`). There's no tutorial behind it: it chains seven recipes piece 15 had proven into one beat on one real app screen. Joe's note on piece 15 asked for it: "solo each one of these moves isn't all that impressive, but it gives you a framework to do some incredibly creative stuff if you tie them all together". Run on 2026-11-28 on branch `adobe/piece-15-composed-screen`, started from `public/main` at 4500d5b. It follows piece 10's method (`quality/reports/2026-11-26-channel-learner-composed/report.md`).

The study data is git-ignored under `quality/renders/channel-study/composed/`, which links to `~/Assets/comp-room-studies/channel-study/composed/`. That folder holds:
- the recipe and its seven parts as the build read them (`recipes/`);
- the art (`proof/shared-art/`);
- the proof project and all three builds' renders (`proof/02/`);
- both reviews and their briefs;
- the phone files (`proof/phone/`).

## The recipe

- **02, "Real screen in one shot: brushed in, typed, popped in, flown over as a figure counts, peeled away".** Main job show-real-screen; it supports land-number, move-camera and hand-over. It composes seven of piece 15's recipes, in the order they play:
  - 07: the brush reveal over the dimmed presenter;
  - 04: the typed prompt;
  - 01 and 02: the masked pieces and their staggered pop-ins;
  - 05: the camera flyover with depth of field;
  - 03: the counted figure with its glow;
  - 08: the page turn back to the presenter.
- **What it adds.** The chain and its hand-offs:
  - **Moving parts.** Everything that moves with the page (the prompt's patch and text, the figure's cover and counter) lives in one "screen" precomp. Each masked piece is a copy of it, so it carries its own moving parts.
  - **Square-on camera.** The camera starts square-on (Zoom 4700 at z −4700). Each piece at depth d is scaled by (4700 + d) / 4700, so the page looks flat through the reveal, the typing and the pop-ins. Then the camera moves to recipe 05's slanted end view.
  - **Ramped with the move.** The depth of field, a Levels ground-to-black, the vignette and the motion blur all start or ramp with the camera.
  - **The count.** It runs during the move and lands 0.6 s before the camera stops.
  - **The return.** The dim comes off again after the page turn, so the presenter returns at full brightness.
  - **The presenter.** A time remap jumps the clip once, at 5.0 s, under the whole screen.
- **No check round.** No video to check it against: the proof and its two reviews are the test, as for composed 01.

## Proof (9:16, a real screen)

- **Art.** `claude-tailor-answer.png` from the Content repo's reels, copied into the study, the same screen as piece 15's 02 and 05. It is a dark AI chat, 2736 × 1578: a pasted job posting with a three-line prompt, and an answer whose third bullet reads "You run a 40-person team". The presenter clip is piece 15's (Higgsfield magi_2, 5.2 s), copied from its study. No new credits.
- **Blind build.** The runner's author run wrote the script from the recipe, its parts as the plugin ships them and the lead notes, without After Effects ($0.62). The recipe then had neither the prompt's words nor the brush's values, so the author guessed both. The lead added both to the recipe's layout line, and the builder ran it ($0.94). It fixed six script errors:
  - Start's match name;
  - the camera's Point of Interest;
  - one ease per direction on spatial properties;
  - the motion blur checkbox's name;
  - CC Page Turn's Controls value;
  - the words.
  It kept its own brush.
- **First review: partly.** An independent reviewer (the plugin's motion-reviewer agent, given the brief, the comp, the render and the parts, not the notes or the script) found the job read at a glance and five parts matching:
  - 01+02: the overshoot 8.0 % at 64–66 %;
  - 05: 20.96° right and 7.98° below, lines 4.97°→2.75°, soft text 28–31 %;
  - 08: the page turn;
  - the flat page: `02 shot` against `02 screen` differ by 0.36/255 before the camera moves.

  It asked for four fixes:
  1. the glow, 22–25/255 a quarter cap from the digits against recipe 03's proof's 35–40;
  2. each typed character fading in over a frame (44 %, 24 %);
  3. the finished page still for 0.67 s before typing;
  4. the brush front's edge at 23–24 px against 30–35.
- **Rebuild ($1.18).** The builder:
  - applied the recipe's brush and raised its Gaussian Blur from 30 to 40;
  - measured when the strokes cover the frame (2.2 s, at 0.96; a white solid fades in to 2.3 s);
  - started typing at 2.4 s and moved every later time 0.3 s earlier with one offset (the comp is now 12.2 s);
  - raised Deep Glow 2 to Radius 330, Exposure 0.065.

  For the typing it snapped Start to whole characters, as the lead had first written into the recipe.
- **Third run (lead).** Read back on the built layer, the selector's Smoothness was still 100 %. The script had set Ease High (lesson 75), and recipe 04's proof, with Smoothness 0 %, types whole characters. The lead set Smoothness, dropped the snap and re-rendered. Across 32 frames of typing, none of 9,274 typed pixels changes after it first appears. The new render differs from the rebuild only on the typing's frames.
- **Second review: partly.** The same agent, on the changed lines only (brief `proof/02/review-brief-2.md`):
  - Fixed:
    - the glow: 37.8 and 36.5/255 a quarter cap away, 16.9–18.1 at one cap, 8.0 at two;
    - the typing: every new character jumps from 37 to 240/255 on its first frame, and no character changes on two frames;
    - the brush edge: 29.6–36.9 px, lean 9.8–10.2°, inside the first review's 6–13.5°.
  - Still matching:
    - the flat page;
    - the pop-in overshoot, 7.95 % at 66 %;
    - the count, which lands 0.63 s before the camera stops;
    - the page turn and the presenter's return;
    - the matte, white across the presenter's jump.
  - One polish item: the page sat still 0.267 s between the brush's last visible change (2.167 s) and the first character, against the recipe's 0.1 s.
  - Its other notes, judged intended:
    - seven stutter flags, the 25 fps presenter in a 30 fps comp;
    - the planned hold.
  - Deep Glow 2's controls read "Unlicensed". The rendered movie shows no watermark at 7.5 s or 10.0 s.
- **Fourth run (lead).** Only the script's two timing defaults changed: the white solid fades in from the brush's last visible change (2.167 s), and the typing key moved to 2.2 s, so every later time is 0.2 s earlier and the comp is 12.0 s. The first character shows at 2.24 s, so the page is still for one frame (0.067 s). `build.mov` frame n equals the third build's frame n + 6 from the typing to the end view's hold. The matte reads 1 over the whole frame at 2.3, 5.0, 10.0, 10.5, 11.0 and 11.9 s. The lead measured this run; the two reviews were independent.
- **Measured on the final build** (target against measured):

| Fix | Target | Measured |
|---|---|---|
| glow, a quarter cap | 35–40/255 | 36.5–37.8 (second review) |
| glow, one cap | about 20/255 | 16.9–18.1 |
| glow, two caps | under 10/255 | 8.0 |
| typing | whole characters | whole (0 of 9,274 typed pixels change twice) |
| still page | no more than 0.1 s | 0.067 s (last brush change 2.167 s, first character 2.24 s) |
| brush edge, 35 % row | 30–35 px | 29.6–33.3 (second review) |
| brush edge, 80 % row | 30–35 px | 29.4–36.9 |

- **Phone file.** `proof/phone/screen-one-shot-02.mp4`, 1080 × 1920 at 30 fps, 12.0 s, H.264 (the fourth build).
- **Still.** The 9.8 s end view (`proof/02/still.png`): the page slanted at the right with the bubble near and soft, the match block sharp and "40" glowing in it, the gaps and the Reply box soft below.
- **Script.** `tools/channel-learner/proofs/composed/02-screen-brushed-typed-popped-flown-peeled.jsx`, with the first build's kept as `-first.jsx`. No home-folder paths.

## Lessons

- **75.** A guessed match name set Ease High for Smoothness, and the lead's first fix treated the symptom. Rules in `prove-author.md`, `prove-run.md` and `video-lead.md` step 7.
- **76.** The builder kept its guessed brush after the recipe gave the real one. Rule in `prove-run.md` step 1: correct every assumed value the recipe now gives, not only sizes.
- **77.** A glow carried by its settings came out at half its haze. Rule in `prove-run.md`: set it to the part's measured haze.
- Tests for all three are in `tests/run-stage.test.mjs`.
- **Caught by existing checks (no new rule).**
  - The recipe first named the app on its proof screen. The learner suite's shipped-text guard refused it before any commit, and the recipe now says "a dark AI chat app".
  - The motion-reviewer agent has no tool to write files, so the lead saved each review from its reply. The second brief asked for the review lines first in the reply.

## Catalog

- After acceptance the arsenal holds 145 recipes and 171 stills, and no still is missing.
- show-real-screen has 9 proven main recipes: 2 before piece 15, 8 after it, and composed 02.
- **Where `find` ranks it.** The dev mirror's `find show-real-screen` (`catalog.mjs`, no pieces) ranks it 6th of the 8 main recipes. Five recipes that each appeared in more tutorials come first. The default limit of 5 leaves it out of a plain job find, so a brief sees it only with a larger limit or a narrower ask. Recipes taught more often rank first within a tier, and a composed recipe is taught by no tutorial. The follow-up (lesson 78, the same day) has a composed recipe count as taught as often as its most-taught part: `find show-real-screen` now ranks composed 02 2nd, behind the picture-face piece.
- The recipe files split differently: two of tYRvoI04pJk's entries moved from `recipes-line-2.md` to `recipes-line-3.md`. Nothing in them changed.

## Cost

$2.74 of the $40 budget, as the runner counts it: prove-author $0.62, prove-run $0.94 and $1.18. Not in that figure:
- the lead's third run (one script fix and a render);
- the two reviewer agents, which ran inside the lead session (about 382,000 tokens for the first, 436,000 for the second).

No Higgsfield credits: the art and the presenter came from piece 15's study.

## Acceptance

Joe accepted the proof on 2026-11-28 ("Accept") after the phone file was sent to him. Then:
- the recipe's status line and the file's table changed;
- the still went into `product/arsenal-drafts/proof-stills.json`;
- the arsenal, the plugin bundle and the Claude package were rebuilt.

The three suites pass: learner 256 of 256, release 125 of 125, runtime 1,706 passed and 117 skipped.

## After Effects

When this run began, After Effects had piece 15's project (`vwpYzXOXeuA/proof/proofs.aep`) open and saved. The lead opened `composed/proof/proofs.aep` (piece 10's), and 02's comps were added beside 01's. The lead then removed 73 unused solids left by the earlier runs (only names of this build's layers) and saved. The project stays open.
