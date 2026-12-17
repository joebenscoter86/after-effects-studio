# The space between two actions

D2 studies the timing of the [completed local proof](../../quality/reports/2026-11-26-channel-learner-composed/report.md) identified by `01-red-x-then-wipe-then-tick` in [proof-videos.json](../../product/arsenal-drafts/proof-videos.json). Use this reference only for a local timing study. Use its pinned build, keep media and raw reports private, and draw new art for the trial.

## Repeat locally

Use Node 24+, ffmpeg and ffprobe. Set MOVIE to the approved build and PRIVATE_RUN to a fresh directory under an existing private folder. The approved SHA-256 is `f2b15769cb06a0f5a7dec4fbc431ddfcbf2d38d00f464133563dcb5f99fcaf0b`. The command refuses a different hash or an existing destination. It calls the shipped video operations in Node without opening After Effects.

```sh
node --test 'tools/film-study/tests/*.test.mjs'
node tools/film-study/study.mjs "$MOVIE" --out "$PRIVATE_RUN"
```

The small summary is `observations.json`. The raw files include local paths. Coordinates are source pixels from the top left. Frames start at zero and spans exclude the end frame.

## Observations on the pinned render

| Evidence in the private run | What it shows |
|---|---|
| `shots.json` and stream probe | 1080 × 1920, 180 frames at 30 fps, six seconds. One detected shot and zero swaps. No audio stream, so no sound relationship to measure. |
| `census.json` | Over 12–96% of picture height, 35 of 59 intervals of 0.1 s read calm and 24 read local. No whole-stage travel or cuts detected. The small final stroke falls below this coarse test. |
| `anchor/track.json` | The shared left part of the bottom label, box [260,1740,380,100], matches all 180 frames. Median normalized correlation is 0.998. The matched center spans 449.96–450.02 horizontally and 1790.10–1790.12 vertically. That is consistent with a fixed label. It cannot establish that every part of the picture is fixed. |
| `observations.json` → `edge` | A narrow separator crosses left to right in [55,130). Its peak column is 0 at 55, 553 at 90 and 1078 at 129. Frame 130 is the first clear frame. |
| `response/track.json` → `inkFrames` | The inner box [460,1530,160,120] of the circular badge has no white stroke in [120,134). It has 411 white pixels at 134 and 3,667 from 143 through 179. The clear interval [130,134) is four frames, about 133 ms. |

The edge test compares each pixel in rows [960,1152) with both settled ends. A column must differ from both by more than 12 luma levels in at least half its rows. Follow the strongest column only when the group is contiguous, at most three pixels wide and advances throughout the crossing. A cut, repeated step, jump over one tenth of the width or missing sample invalidates the trace. This test depends on this separator and a stable background.

The stroke test requires at least eight pixels with all RGB channels at 220 or above. The `video.moves` output in `moves.json` and `beat-sheet.md` also fits a change in template opacity beginning at 133. The final shape matched only 43 of 60 sampled frames. A changing shape can change that score. Use the white-pixel onset for the visible event. No underlying opacity key or causal editing intent is established. A preliminary narrow label box at 192 working pixels also gave a weak, spurious jump to a different object. The wider box at 288 working pixels registered at the expected location throughout.

## D3 trial

**Hypothesis.** Let the first movement clear before the response begins. Viewers may then notice the second action as a distinct result. One observed interval cannot establish a general rule.

The command writes `a.json` and `b.json`, two original timing plans for an illustrator. Both show a lighthouse coming back into service. They are director's notes, outside the queue scene schema. Use the same locked camera, silent four-second phone frame and original geometry for both. The moving storm cover has exposed the lens before either light cue and leaves the frame at 60. The same 24-frame pulse begins at 56 in A and 64 in B. The only changed field is `pulse.at`. Check the exported frames at 55–56, 59–60, 63–64 and both pulse tails. Reject an off-by-one, missing cue or other picture difference outside [56,88).

Predict more unprompted reports of both the cover lifting and the beacon lighting in B. Randomly assign the first silent viewing, balance which cut goes first and ask “What happened?” before showing the other cut. Save each answer and its order privately. Ask for preference separately, keeping the versions anonymous. A tie, missing viewers or a model-only review leaves the prediction open. The trial has no viewer result yet.
