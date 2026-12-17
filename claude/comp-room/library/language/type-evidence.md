# Typography, narration and real evidence

## Separate the reading jobs

The section title tells the viewer what the idea is. Captions convey speech. Evidence shows the specific result. The hero performs the explanation. Give each a distinct area and priority; do not force all four into the same small zone. A one-second line may read better held as a phrase than as several animated words.

The pipeline's successful title treatment combined a structural line and expressive line, held across the section. That relationship is reusable; the exact fonts, palette and coordinates are optional. Pick installed fonts and render them at output size. Measure actual bounds with sourceRectAtTime and account for baseline, tracking and italic overhang.

## Fit the message before selecting an effect

Define one primary phrase and its reading order. Contrast size, weight, face or placement deliberately; a second font is useful when it gives a second role, not simply to meet a decorative quota. If the brief explicitly requires a pairing, verify two intended resolved faces are actually present in the final visible text.

Check font availability and the resolved PostScript face after setting text. A display family name may resolve to a substitute or a different variable instance. Test the actual strings and glyphs. An approved installed fallback requires remeasurement; it is not a drop-in geometry assumption. Never silently install or bundle a font.

Measure sourceRectAtTime at the relevant time, including left/top offsets and italic overhang, then map bounds through layer/parent/camera transforms. Source bounds are not screen bounds. Keep a chosen minimum readable size; if copy will not fit, reflow, increase its area, split the reading task or allow more time. Do not truncate exact copy or shrink it indefinitely. Review at intended viewing size, not only zoomed in.

Give rules, tape and accents clearance from the full animated glyph envelope. A rule can miss the shop name but still cross another headline. Check all text at the intermediate and held poses. Phrase-replacement copies need one aligned hand-off, without a duplicate visible underneath.

## Text animation

Use a text animator, mask or controlled reveal so the phrase builds internally. Related lines can stagger by two frames; the VO study used a three-frame opacity reveal and six-frame slide for phrase lines. If the headline carries visual energy, subtitles can remain plain hard cuts. Do not make “premium” mean every text layer scales, rotates, glows and highlights simultaneously.

For a large word, decide its line break and relationship to the hero before shrinking it. A text fit that works in the static composition can fail on a camera push. Test the widest actual string, symbols, punctuation and font instance. If a glyph is absent, use a suitable font or native drawn symbol rather than silently dropping it.

## Land on the word

Time from the locked audio/transcript, including word onsets. Visual anticipation begins before the spoken noun so the arrival lands on it. Don't move the source cut to make an animation easier unless editing that cut is in scope. Leave intentional pauses; don't fill silence with unrelated animation. Clear subtitles across longer silence unless the phrase intentionally holds.

Inspect transition words near section boundaries. Floating-point timestamps and inclusive boundary rules can put the first word into the previous section. Quantize visual cuts to frames and document whether spans use `[start,end)`. A half-second timing error in the back half of a long transcript is material; verify against actual audio or per-take timing rather than trusting a single transcription pass.

## Check animated type on the exported film

On a Mac with Swift, Apple Vision, ffmpeg and ffprobe, run `node scripts/desk.mjs readback plan.json film.mp4 transcript.json new.json`. The check decodes every frame of the declared reading holds at the chosen viewing width. It sends the pixels to local English text recognition with language correction off. The reader never receives the expected words. Use a new private output path. Reports contain visible text. This route needs an upright square-pixel MOV or MP4 with one picture and one 48 kHz sound stream.

Start from an independently checked transcript. Keep final punctuation attached to words, with one space between words. Use the delivery clock and zero-based frames. For example, a transcript with a single spoken line could contain

```json
{"fps":30,"frames":60,"lines":[{"line":"One more.","words":[{"text":"One","frame":2},{"text":"more.","frame":9}]}]}
```

Use a plan like this, replacing the two placeholders with lowercase SHA-256 digests of the actual files.

```json
{
  "schema":1,"id":"opening","basis":"Phone reading hold after both arrivals",
  "reference":"SHA256_OF_TRANSCRIPT_BYTES","export":"SHA256_OF_MOVIE_BYTES",
  "width":1080,"height":1920,"frames":60,"rate":[30,1],
  "reviewWidth":360,"safe":[0.05,0.08,0.90,0.84],"minHeight":12,
  "minHold":24,"tolerance":2,"letterCase":"exact",
  "phrases":[{"span":[14,53],"cues":[2,10]}]
}
```

Give one disjoint reading interval per complete phrase, including the first frame and excluding the end. Include a visible action frame for each word, in transcript order. The check compares these supplied cue marks against the supplied speech marks with the stated tolerance in frames. It does not infer either mark. Hear the actual mix and inspect the gesture. The safe rectangle uses left, top, width and height as fractions of the frame. Minimum recognized line height uses pixels at the review width. Use `fold` only when changing case is allowed. Spaces and line breaks collapse to a single space. Punctuation matters.

Allow time for the whole thought. The review floor is the longer of minHold and 0.22 seconds per word rounded up. The latter is a starting heuristic. Raise the minimum for unfamiliar names or dense typography. Limit one run to 64 phrases, 600 reviewed frames and 360 megapixels after scaling.

Exit 2 calls for review. Check the exact reported frames at the intended size and full resolution. Look at the longest uninterrupted clear run, lost punctuation, small or low-confidence readings and margins. Inspect the source outlines, overlap and every transition separately. A machine can guess a missing glyph or miss a perfectly legible decorative word. This check assumes a single reading order from top to bottom, then left to right within a row. Multiple columns, unrelated lettering, extreme type and stylized punctuation can confuse it. A match only covers the promised holds. It cannot establish comprehension, emotional timing or creator approval.

### Check the visible strokes of expressive type

Vision can miss an isolated capital or group separate letters. Its approximate boxes sometimes extend beyond the actual ink. Preserve these findings. Review the affected frames. For a separate measurement, render a control from the complete approved words and the intended camera. Use a solid white type layer on black, without glow or background. Keep the full movie clock, include a silent 48 kHz track, and use the exact review dimensions. For 1080 × 1920 with reviewWidth 360, the control is 360 × 640. Check its spelling, punctuation and alignment separately. A matte copied from the delivery can conceal the very error being tested.

Use the readback plan and add `control` with the control movie's SHA-256 digest and `polarity` set to `light` for light letters or `dark` for dark letters in the delivered film. Run `node scripts/desk.mjs strokes plan.json export.mp4 transcript.json type.mov new.json`. This path uses Node and FFmpeg on local files. It works without Vision. Keep each run under 64 megapixels of selected holds.

The desk checks the safe area in the type pass, then compares each connected shape against the nearby background in the export. A punctuation mark can fail even if the rest of a word is clear. The initial thresholds flag a mean difference under 48 gray levels or fewer than 80% of stroke samples at least 44 levels from the surroundings. Inspect the reported box in review pixels. Small fragments, too few tall shapes, a light sweep, motion away from the control, touching letters or a textured background can all need review. The check does not identify letters, check unmarked regions or replace a timed read. Keep the optical and stroke reports separate.

## Real UI must be readable

Crop to the controls or text being discussed before fitting a full desktop into a phone-sized card. The source pipeline used roughly 22px UI text in a 1080px-wide composition as a readability check; assess final delivery scale rather than treating that as a universal minimum. Preserve the recording's aspect ratio and avoid cover-cropping through words. Measure positions on a grid at a known scale; don't infer full-res coordinates from an unlabeled half-size contact sheet.

## Preserve the meaning of evidence

Distinguish source recording, exact reconstructed text, editorial illustration and hypothetical data. Label reconstruction where needed. A draft is not sent-message evidence. A prompt is not an AI response. A generated moving screen may redraw numbers between frames; exact data and proof should remain native or captured.

For a transfer between real interfaces, carry the real selection as the star and keep enough source context to identify it. Remove the destination duplicate until the carried object lands, match the landing geometry, then complete the compositing hand-over without a pop. See `worked-scenes`.

## Caption and audio finish

View at delivery size, both with sound and muted. The image should make the main idea legible without relying on tiny subtitles; audio review checks phrase sync and pacing. SFX mark selected causes or landings, not every property change. Music supports speech and emotion. Choose mix targets and licensing appropriate to the delivery; JoeB's historical loudness and arpeggio preferences are not imposed on every user.
