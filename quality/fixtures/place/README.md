# Place fixtures

Frames of the place kit's example table (`plugin/library/pieces/proof/place-table.jsx`), built in After Effects 2027 on 2026-12-12 in an untitled scratch project (working space None, 8 bpc), for `plugin/runtime/tests/check-place-fixtures.test.ts`. They are the plugin's own example art.

Each build is one `eval.run` (rollback off):

    $.evalFile(File('<repo>/plugin/library/pieces/pcs-core.jsx'));
    $.evalFile(File('<repo>/plugin/library/pieces/proof/place-table.jsx'));
    return PCS_PROOF('house'[, fault]);

and each was checked with this worktree's `ae_check_comp` (`node tools/pieces/call.mjs ae_check_comp @args.json`) on the comp `CR PIECE PROOF place-table house` with

    { "ground": [16, 16, 18], "captions": { "layers": ["caption"] } }

and the default thresholds (whole work area, every frame, downsample 4; the comp ran 0 to 6 s when these were captured, and runs 0 to 8 s now).

Every frame is frame 111 (3.7 s), the middle of the rest at `far`, where the camera reads the page. Since 2026-12-12 the proof's legs to `far` and `wide` take 2.6 and 2.0 s (at 1.4 and 1.2 s they streaked the clock tower), so the same rest now runs from 4.6 s to 5.2 s and its middle is frame 147 (4.9 s). The proof's page is now stood with `PCS.placeStand(pl, { on: base })`, its foot at the plinth's surface row 80, 4 in front of its face; when these frames were captured it was set by hand 6 above the plinth's top edge and 20 behind its face, about 47 units higher (the place's world units, pixels at 1080 wide). The `far` station's look has moved too, from [0, -560, 5050] to [0, -510, 5050], so the page stays clear of the caption row. The frames here are the old build's, with the earlier page and framing: a rebuild by the recipe shows the page lower on the plinth and the view tilted down a little (its lines 44 px high on screen at `far`, its foot 49 px above the caption row). Each was captured the way the check captures: the comp's resolution set to quarter for the capture and put back, `saveFrameToPng`, the check's colour conversion and `readPicture` to 270 x 480 (the runtime's `aeFrameSource`, `colorConversion` and `readPicture`, from `plugin/runtime/dist`), written as 8-bit sRGB PNG.

| File | Build | What it shows | Measured |
|---|---|---|---|
| `ok.png` | `PCS_PROOF('house')` | the page on the plinth, its lines clear of the caption row | tint 5.83; busy in the caption's box 4.3 |
| `tint.png` | `PCS_PROOF('house', 'tint')` | the same, under a sepia Tint adjustment layer | tint 30.09 |
| `caption.png` | `PCS_PROOF('house', 'caption')` | the camera lifted so the page's lines lie under the caption "what it learns", the caption showing | busy 35.57 |
| `caption-hidden.png` | the same build | the same frame captured with the caption layer (index 1) switched off, as the caption measure captures it | busy 11.76 |
| `small.png` | `PCS_PROOF('house', 'small')` | the far station's eye pulled back 3.2 times along its view: the page's lines small | one line 13.3 px on screen (from the report; not a pixel measure) |

Tint is `shadowTint` against the ground [16, 16, 18]; busy is `busyness` in the caption's box as the live caption report gave it (x 348.9, y 1164, 382.2 x 52 at 1080 x 1920, scaled by a quarter). The numbers of the full checks are in the test's header comment and in `tools/channel-learner/LESSONS.md` lesson 88.
