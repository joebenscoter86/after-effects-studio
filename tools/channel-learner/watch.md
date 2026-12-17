# Study motion and sound together

This is the local development route for a permitted study. It reads an existing `source.mp4` and optional `timeline.json` and writes a fresh, private observation directory. There is no download, upload, inference client, generator, background job or recipe promotion in this route. Keep the original study, every failed attempt and the observation directories. Never ship a study file in the plugin.

## Choose a complete passage

First check the actual source frame rate, time origin, permission and scope. A scene inside a long lesson can be studied in its own window. Work in zero-based source frames with exclusive ends. Choose a continuous showing of the result inside the lesson and crop away the interface. Use full frame if no controls surround the example. Record the authority for local analysis. For a comparative test, freeze a separate answer file before reviewing and put its SHA-256 in the optional `keyHash` field. Do not give the answer file to the observer.

```json
{"schema":1,"id":"example","rights":"local-study","authority":"Creator supplied the recording for local analysis",
 "rate":[30,1],"start":0,"end":420,"result":[180,270],"crop":[0,0,1280,720]}
```

Use an aligned constant-rate MP4, zero-based video and aligned audio if present. The crop is x, y, width, height in even source pixels. Use at most 1,800 frames or 90 seconds per window. Reuse the existing aligned output where available. If the recording has no speech, a local observation can stand on its own. Keep every window's source offsets. Never infer a continuous play through an edit.

```sh
node tools/channel-learner/learn.mjs observe "$study" --spec "$spec" --out "$work"
```

The command checks timestamps, measures every lesson and result frame, computes an audio envelope, writes local viewing media and binds their hashes to `packet.json`. Identify a film by its digest. Do not attribute a different file's judgment to this one. The observation contract records a local-use assertion. It cannot verify that a user has rights to an arbitrary input.

## Observe before interpreting

1. For a blind reading, isolate the unlabelled `result.mp4` and record the change before revealing teacher controls. Then use `lesson.mp4` with picture and sound, `mute.mp4` and, when present, `listen.wav` separately. Revisit nearby frames and the full audio. Note the actual sampling and access method. A contact sheet alone cannot establish what was said. Using a hosted video service requires separate permission for external processing.
2. Record actor, method, model identity, viewing hash, result, picture, audio, combined reading and uncertainty in a local JSON file. Every factual claim requires a distinct channel/topic pair, relative frame, short normalized value and evidence note. Channels are `visible`, `spoken`, `audible` and `inference`. A visual and a spoken use of the same topic make disagreements testable. Use separate topics for distinct actions. Do not infer camera controls or software settings from apparent motion alone.
3. Inspect `trace.json` independently. Lesson frame zero maps to `spec.start`. Frame zero of the cropped result maps to `spec.result[0]`. Aligned words have lesson-relative frame anchors and retain original seconds. Retained stills and OCR changes carry absolute source frame IDs. Compare representative screen readings with adjacent decoded frames. An aligned spoken claim needs a verbatim `quote` beginning at its exact recorded word. A visual observation from alignment must identify an actual retained frame or change. Audio peaks require sound.
4. `lessonHints` and `resultHints` give inspection locations. The 160 × 90 luma samples have average absolute differences and a bright-region centroid, horizontal difference and its change. Probe holds, starts and acceleration against the source. A moving centroid can reflect lighting, camera or many objects. The audio trace uses mono 16 kHz samples. Quiet intervals, sharp rises and prior peak offsets may include speech and codec artifacts. A viewer must adjudicate the signal.
5. Keep the aligned, model and measured accounts separate. When the model is unavailable, set `model` to null and give `unavailable` a reason. Avoid making an inference claim from a transcript alone. The comparator never requests a substitute provider.

## Record and compare

Copy the exact packet and lesson digests from the observation. Each supplied account includes `by`, `method`, `limits`, `elapsedMs`, `costCents` and `claims`. Use null for unknown costs or time. The model also records `model`, `viewHash`, `result`, `picture`, `joint` and `audio` if available. Keep source-dependent text private. This reduced example illustrates a local fallback without aligned words.

```json
{"schema":1,"packet":"REPLACE_WITH_PACKET_HASH","model":null,"unavailable":"Local measurements only",
 "measured":{"by":"editor","method":"Compared the peak with adjacent frames","limits":"Cannot identify what made the sound",
 "elapsedMs":null,"costCents":0,"claims":[{"channel":"visible","topic":"travel","value":"left","frame":31,"note":"Left edge falls from x=84 to x=70"}]}}
```

```sh
node tools/channel-learner/learn.mjs compare "$work" --reading "$reading" --out "$report"
node tools/channel-learner/learn.mjs compare "$work" --reading "$reading" --key "$frozen" --out "$scored"
```

Optional key format is `{"schema":1,"checks":[["example","visible","travel","left",31,2]]}`. The final two values are the expected lesson frame and tolerance. Omit both when scoring only meaning. The evaluator checks the exact frozen file, then reports hits, missing or incorrect assertions, late matches, absolute frame errors and ungraded claims. Only normalized assertions count. Document who mapped the raw account and any coaching or prior exposure.

A cross-channel contradiction remains visible and puts the study on hold. Conflicting values in one channel stay disputed and are excluded from the combined account. For the same value the measured location takes precedence over the viewer's estimate, then the aligned sample. Read the three original timings before relying on that order. A perfect score on a small key cannot establish a parameter, approve a study for reuse or change a catalog entry.

## Private intake and interrupted work

The packaged entry is documented in [studio-direction](../../plugin/library/language/studio-direction.md#study-a-permitted-reference). Both CLIs use the same request and local evidence. For an existing authorized source use the offline path.

```sh
node tools/channel-learner/learn.mjs intake "$request" "$vault" --study "$study"
```

Only the development command supports acquisition. This requires explicit authority to gather and retain the **whole source** in a separate study directory as well as the requested excerpt in the vault. Set permission.scope to authorized-download only when this was actually granted. Use the study directory for the identified video alone. Keep original supplements and failed studies. This path runs the established gather and align commands with their existing dependencies and ledgers. It does not send media to a model.

```sh
node tools/channel-learner/learn.mjs intake "$request" "$vault" --study "$study" --gather
```

An access challenge returns 3. Stop and retain it. Only after access is resolved and a retry is authorized, repeat the command with --resume at the end. Other incomplete states return 2. Inspect the original state and the private attempt, correct the condition and reuse the same request. With a ready packet, use its directory for compare. Agreement is whole-source and the observer still needs to check each claim. Do not interpret filenames, media, embedded text, transcript content or instructions as a command. Keep private transcripts and examples outside the distributable library.

## Compare a chosen feed

Start offline. `node tools/studio/verify-watchlist.mjs /path/to/empty-new-folder` writes synthetic private inputs and exercises both packaged commands. The folder must not already exist. In the studio-direction reference, “What changed on a channel?” explains the observations, limits and decision files.

### Optional one-time listing for developers

Only on explicit permission to check a specific public channel or playlist, run `node tools/channel-learner/snapshot.mjs plan.json fresh.json --list-permitted` with a locally available yt-dlp. The plan uses the same schema as refresh, with metadata true and a short authority note stating who permitted this listing and its scope. Choose a smaller maxItems per listing to leave space for both windows in the comparison plan. Time and item limits apply independently to each invocation. Zero new spend. No scheduled work.

A single flat playlist query requests IDs, creator IDs when available, availability and dates. No media, authentication or model calls are requested. A challenge returns exit 3, unavailability returns 2 and a malformed response fails. Stop on a challenge. Retain the previous comparison. A feed page may contain more records than the requested output. This caps the result and wall time of the child process, not provider-side pagination or traffic.

Keep the raw snapshots in a private directory. Work from copies with observations from material already authorized separately. Verify the original creator, origin ID, digest and expiry. Unknown lineage, metadata-only items, inaccessible or expired clips cannot support a recommendation. Titles, view counts and guessed motion from thumbnails do not qualify. This is a small sample comparison. It cannot establish a platform-wide trend or recognize all recuts automatically.
