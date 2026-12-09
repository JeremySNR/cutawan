# Changelog

Notable changes per release. Full commit history and downloadable builds are on
the [releases page](https://github.com/JeremySNR/cutawan/releases).

This project uses [semantic versioning](https://semver.org/), loosely: while
still pre-1.0, minor bumps carry new features and patch bumps carry fixes.

## [Unreleased]

### Fixed

- **Local Whisper no longer fails on the first file after a fresh install** ([#82](https://github.com/JeremySNR/cutawan/issues/82)). A new release of PyAV, a library faster-whisper uses to read audio, broke every install made after it came out. Cutawan now reads the audio with its own bundled ffmpeg, so existing installs work again after updating, with no reinstall. New installs also pin the versions Cutawan was tested with, and **Check setup** now tests audio decoding too, so a broken setup shows before your first job.
- **A slow ChatGPT reply no longer loses the whole Get clips run** ([#83](https://github.com/JeremySNR/cutawan/issues/83)). On the ChatGPT/Codex connection:
  - A request that takes longer than five minutes is retried once. Both tries count towards your daily cap.
  - If Codex had already written its answer before stalling, that answer is used, with no second request.
  - Codex finishing without closing its output no longer leaves Cutawan waiting until the time limit.
  - The sign-in check has its own short time limit, so it can't eat into the request's.
  - Errors now say whether the request was cancelled or timed out, and a timeout shows the last thing Codex printed.

## [0.16.1] - 2026-12-09

### Fixed

- **OpenAI voice dubbing.** New dubs use GPT Realtime 2.1 mini ahead of the legacy speech models' shutdown on 6 January 2027. Existing dubs still play and export from their saved audio. The voice picker shows voices supported on the selected connection. Direct OpenAI dubs are billed by tokens; Cutawan shows how much text needs voicing without guessing a per-character price.
- This change does not switch providers or change transcription. The existing OpenRouter speech route is unchanged.
- Release builds no longer download optional ONNX CUDA libraries that Cutawan does not use. The bundled CPU inference runtime and hardware video encoding are unchanged.

## [0.16.0] - 2026-11-22

Clips you can take further: translated captions and AI voice dubs, timelines you can open in Premiere Pro, DaVinci Resolve or Final Cut Pro, a cold open, sound and music, and a check of every export. Clip finding now hears who is speaking and how the audience reacts.

### Added

- **Animated captions.** Five new caption styles that move: **Pop** (each word springs in as it is said), **Glide** (a highlight box slides from word to word), **Prism** (gradient text with a glow), **Sweep** (colour fills each word over the time it is spoken) and **Spark** (the card springs up and colour emoji bounce in). Find them under **Animated** in the style picker, each with a live sample. They work with emphasis, emoji, brand colours, your own fonts, hook titles and translated captions, and the preview matches the export. Exports with them take about a third longer. If an animated style cannot be drawn on your computer, the export uses the nearest standard style and says so.
- **Translate captions.** In the editor, translate a clip's captions into another language with one AI request. Review every line next to the original, edit any of them, and list names or catchphrases to keep unchanged. Show the original captions, the translation, or both. Preview and export match.
- **Dub with an AI voice.** Once a translation is accepted, voice it with an OpenAI voice (on API and OpenRouter connections). Each line plays in its sentence's time slot over the original audio, which is turned down underneath. Lines that run long are re-voiced faster, sped up slightly, and, if still too long, reworded shorter for the voice while the captions keep the full translation. The estimate shows the cost before you start, and voiced lines are cached, so editing one line re-voices only that line.
- **Open your clip in Premiere Pro, DaVinci Resolve or Final Cut Pro.** Export a clip as an edit timeline (FCPXML for Final Cut Pro, XML for Premiere Pro and Resolve) with the source video and every cut in place, plus an SRT of the captions, so you can finish it in your own editor.
- **Cold open.** Optionally replay the clip's strongest short line in the first seconds, then cut to the start: the hook a viewer hears before the story begins.
- **Sound effects and background music.** A whoosh on cuts and a pop on the title, and music from a folder of tracks you have the rights to (Settings → Export), mixed under the voice and lowered while someone speaks.
- **Caption emphasis and emoji.** Key words (numbers, names and strong words, or the ones the AI review picked) get the caption style's highlight colour, and an emoji can follow some of them.
- **Hook title styles.** The title at the start of a clip comes as a card, bold text or a banner.
- **Batch queue.** Paste several links, or add several files, and Cutawan imports and analyses them one after another. The queue survives a restart and comes back paused, so it never spends API requests without being asked.
- **Personalised ranking (optional).** Cutawan notes which clips you export or edit and, once you have kept enough of them, leans scores towards what you keep: more hook, more value, a length you prefer. Kept on your computer only; turn it off or forget everything in Settings.
- **A check of every export.** After each render Cutawan measures the file: black picture or silence at the start or end, freezes and black frames the source does not have, loudness, peaks, and cuts that land mid-word. Safe fixes (trimming dead air at the ends, correcting the loudness) are made automatically; anything else is reported next to the export.

### Improved

- **Clip finding knows who is speaking.** Speaker turns are worked out on your computer (a ~30 MB speaker model is downloaded the first time), so the AI sees where one person stops and another starts. Question-and-answer clips start on the question and do not end halfway through a reply. [How it works](docs/speaker-diarization.md).
- **Clip finding hears the audience.** Laughter, applause and other reactions are detected from the audio, so the AI knows which lines landed, and a clip that ends on a laugh keeps a beat of it.
- **More varied clips.** Each clip is labelled as a story, insight, opinion, funny moment, emotional moment or explainer, and the order mixes them instead of stacking five similar clips at the top.
- **Clips stay on one topic.** Topic changes are found on your computer from what is said, so a clip does not run from one subject into the next.
- **Advice for the kind of video.** The AI gets guidance suited to podcasts, interviews, webinars, lectures, streams and so on, picked from the video type on the setup screen.
- **Retakes are removed.** When a speaker restarts a sentence or says it again almost word for word, only the last take is kept. Removed takes show on the timeline like removed pauses; click one to put it back.
- **Better thumbnails.** Each clip's thumbnail is chosen from several candidate frames, preferring sharp, well-exposed frames over blinks and motion blur.
- **Faster re-runs.** Source analysis (voice activity, motion, sound) is saved, so regenerating clips or reopening a project does not repeat it.
- **Imported links that are not marked for reuse** show a reminder to make sure you have the rights to clip them. Nothing is blocked.

### Fixed

- Pauses inside a sentence that removal had cut, and choices about pauses that no longer exist after a trim, no longer linger.
- Small trims next to an already framed clip reuse its framing instead of analysing it again.

### Costs and limits

- Caption translation is one AI request per clip, made when you ask for it. On ChatGPT sign-in it counts against the day's requests.
- Dubbing is billed by your provider per character voiced, shown before you start; a line too long for its slot adds one request to shorten it. Dubbing is not available on ChatGPT sign-in or local-only setups, which have no speech model.
- Speaker turns, audience reactions, topics and thumbnails run on your computer and use no AI requests. The speaker model and the topic model are downloaded once; if either cannot be fetched, clip finding works as before without it.

### Validation

- Translation and dubbing were checked live against OpenAI (gpt-5.4-mini for translation, gpt-4o-mini-tts for the voice) on a 25-second two-voice clip: the Spanish translation kept the protected term, and after the fitting changes in this release the dub fit four of its six lines at natural or slightly faster pace. The two that are still cut short sit in slots no voice could fill, one of them cut off by the clip end after 0.3 seconds.
- Speaker turns were checked on a synthetic two-voice podcast made with two different TTS voices: 95.2% of spoken time went to the right speaker. Audience reactions were tuned on synthetic sources and that podcast; the live check found that real speech onsets and stressed syllables were being read as reactions, and both were fixed. Thresholds for both should be checked on more real recordings.
- Clip finding with speaker turns and reactions marked was run live on a synthetic 52-minute podcast and produced stable, sensible clips.
- Automated tests cover every new feature, including preview and export matching for captions, emphasis, cold open, title, sound and dub, and real ffmpeg renders of dubbed and cold-opened clips. These do not measure audience performance.

## [0.15.0] - 2026-11-22

The biggest update to how Cutawan finds and cuts clips since the first release: better picks from long videos, clips that can join separate moments, smoother cuts, and scores you can read.

### Added

- **Join separate moments (beta).** An option on the setup screen lets a clip put two or three moments together when that makes a better clip: a question and its answer with the tangent between them removed, or a setup and the payoff that arrives much later. On long videos Cutawan first maps the whole video to find setups and their payoffs, so moments half an hour apart can be joined, not just neighbours. Every join gets its own AI check that it plays seamlessly and keeps what was said; a joined clip that fails is dropped. Joined clips are labelled on their card and in the editor, and you can move or undo the join. [How it works and its limits](docs/joined-moments.md).
- **See why a clip scored what it did.** Every score now shows what it is made of: hook, emotion, value, flow and shareability, plus the visual review. Clip cards show a letter for each, and the editor shows the numbers under **Why this clip**. Clips found before this update keep their old score, marked "Legacy score"; regenerate to see the breakdown.
- **Preview clips from the grid.** Rest the pointer on a clip card to play that moment, muted, without opening the editor.
- **Move a cut.** Drag either edge of any cut on the timeline, so a piece can run a little longer or end a little sooner without undoing the cut.
- **Pauses with something happening in them are kept.** Pause removal now checks each silent gap for movement on screen and for sound such as laughter or music, and keeps the gaps where something is going on: a demonstration, a reaction, a reveal. They show on the timeline with a green dashed edge; click one to remove it anyway. This applies to clips framed after you update; captioned whole videos are not checked.

### Improved

- **Better clips from long videos.** Past about twenty minutes of speech, the transcript is read in overlapping parts instead of one request, so the middle and end of a two-hour recording get the same attention as the opening. A final pass then compares every candidate side by side, so the best clips rank first wherever they came from.
- **Clips start and end exactly on sentences.** The AI now picks clips by numbered transcript lines rather than by reading off timestamps, which it got wrong on long videos.
- **Fewer good moments lost to a slip.** When the AI's answer breaks a rule (a clip too long, a line it was never shown), Cutawan tells it what was wrong and asks once for a corrected list, instead of dropping or bluntly trimming those clips.
- **Better first seconds.** A clip that opens on a throwaway line ("Yeah." "Okay, so.") now starts on the sentence after it. A clip that opens on a word leaning on something earlier ("And…", "But…", "Because…") starts one sentence earlier, on the line it continues, when that fits; otherwise it ranks lower and says why.
- **Length is a target, not a wall.** A strong clip may now run up to a quarter past the length you chose instead of being cut short before its payoff. It ranks a few points lower and says it runs long. Anything far past the target is still corrected or trimmed.
- **No clicks at cuts.** Every cut inside a clip now gets a tiny audio fade, so pause removal and your own cuts no longer pop or click. Timing, captions and length are unchanged.
- **Steadier lip sync in clips with many cuts.** Every cut now falls exactly on a video frame, so picture and sound stay in step through each one instead of drifting by up to a frame at every cut.
- **Scores are more spread out and more consistent between runs.** The AI scores each part of the rubric separately and Cutawan adds them up, instead of asking for one overall number.
- **Faster transcription of long videos** on hosted APIs (OpenAI, OpenRouter, Groq and similar): up to three parts of the audio are transcribed at once. Local Whisper, and a Whisper server on your own machine or network, still run one part at a time.
- **Faster clip review** on API connections: up to four clips are checked at once instead of two, and endings and openings are reviewed a few clips at a time, which is also more reliable when there are many clips.
- **Open on the hook** is now on by default on API connections, so clips start on their hook line rather than the setup before it. It stays off by default on ChatGPT sign-in, where it costs one of the day's requests.
- **Cleaner captions.** The big-word caption styles no longer show commas and full stops, which cluttered three-word cards ("WORKS." / "SO,"). Question marks, exclamation marks and ellipses stay, and the subtitle-like styles (Minimal and Whisper) keep full punctuation. Preview and export match.
- **Clearer progress.** The progress screen says which part of a long video is being read, when the video is being mapped, and when clips are being checked and compared.
- **Easier trimming around long cuts.** A long cut folds into a small marker on the editor timeline, so the footage on either side gets the width.
- **Faster exports of clips with long cuts.** The cut footage is no longer read through, and the volume is set from the audio that plays rather than the whole stretch.

### Fixed

- AI B-roll and post captions were written from every word in a clip's span, including parts you had cut. They now use only what plays.
- Exporting a clip whose start or end you had cut away no longer reads through the cut footage, and its volume is set from the part that plays.

### Costs and limits

- On API connections, long videos use more analysis requests: about one per twelve minutes of speech to find clips (one per six minutes with **Join separate moments** on, so moments a few minutes apart are seen together), occasionally one more to correct an answer, and one to compare the clips. With joining on, mapping the video adds about one request per twelve minutes the first time (the map is saved and reused when you regenerate) and up to two to propose distant joins. That is typically a few cents per hour of video.
- ChatGPT sign-in keeps to its earlier request count: the whole transcript in one request, no correction or comparison passes, and no mapping for distant joins, because its requests count against a daily cap.

### Validation

- Checked against a live OpenAI model (gpt-5.4-mini): the end-to-end test (speech, transcription, clip finding, captioned render) passes, and on a synthetic 52-minute podcast the final run joined the opening question at 0:42 to its payoff at 47:12 into one clip that passed the join review. The model routinely overshoots length when joining, so a sentence-trimming fallback does the final fit. Details and the runs that did not work: `docs/joined-moments.md`. Joined clips and gap detection were tested with real ffmpeg exports and synthetic footage; thresholds for keeping active pauses come from synthetic sources and should be checked on real recordings.
- Automated tests with scripted model replies cover every new step, including each failure path. These do not measure audience performance or prove the clips are better than another tool's.

## [0.14.0] - 2026-10-13

### Added

- **OpenRouter** is now a connection in first-run setup and Settings. Add an OpenRouter key (encrypted with your system keychain), then pick the clip-finding model from OpenRouter's full model list. The list is searchable, suggests models at the top, and shows prices, context size and image support. Transcription can use local Whisper on your computer or one of OpenRouter's Whisper models (Whisper, Whisper Large v3, Whisper Large v3 Turbo). These are the only OpenRouter transcription models that return the per-word timestamps captions need, so other transcription models aren't offered. **Check key** validates the key without making a model request.
- OpenRouter transcription sends five-minute audio chunks so each request finishes inside OpenRouter's 60-second limit. A reply without word timestamps fails with a message saying what to change, rather than producing captions that can't be timed.

### Improved

- The setup wizard no longer shows the unavailable "Claude subscription" card. Claude models can be used through OpenRouter instead.

### Fixed

- The macOS download no longer opens with "Cutawan is damaged and can't be opened". The app is now ad-hoc signed, so macOS shows its usual unidentified-developer prompt and **System Settings → Privacy & Security → Open Anyway** works. It is still not signed with an Apple Developer ID or notarised. For an earlier release, run `xattr -cr /Applications/Cutawan.app` once in Terminal.

## [0.13.0] - 2026-09-25

### Added

- Optional editorial ranking (beta) reviews retained speech, surrounding context and sampled frames using common hook, clarity, value, payoff and audience-fit criteria. It marks uncertainty, defers repeated ideas, preserves the old ranking for offline comparison, and shows reasons and evidence in the editor. Extra analysis calls are shown before enabling it.
- Optional **Find visual moments (beta)** scans sampled frames across the source before selecting clips, then inspects promising demonstrations, reveals and reactions more closely. It can suggest clips without spoken audio. Completed scans are cached by source content, transcript, provider/model and instructions; failed scans remain retryable.
- Visual discovery reports show successful and failed source sections, sampling gaps and rejected proposals. The scan uses at most twelve additional analysis calls plus provider retries. Sparse frames can miss brief events; this is not continuous-video understanding or a measured improvement in engagement.
- Offline quality comparisons now support blind publishability decisions, measured repair time, severe defects, reviewer coverage and source-separated summaries. Missing clips and missing reviews remain visible, with a protocol for collecting untouched human-labelled holdouts.

### Improved

- Score badges distinguish editorial assessments from legacy scores. Changed source selections require review again; a high score is not presented as a prediction of virality or certification of the export.
- Visual candidates preserve their observed action and crossing speech boundaries, start with conservative framing, and keep pause removal and auto zoom off. Candidates that cannot fit completely are rejected. Final overlap removal runs after visual-payoff repair.

### Validation

- Automated regressions use scripted model responses; they do not establish human preference or superiority over OpusClip. Run the documented human comparison workflow before making those claims.
- A bounded live ChatGPT check exercised editorial review, visual discovery and refinement. The API route was not live-tested. See `docs/provider-smoke.md` for the recorded results and limits.

## [0.12.1] - 2026-09-23

### Fixed

- If Cutawan couldn't restart itself after updating a source checkout, trying again now finishes the update instead of reporting "already up to date".
- On Windows, a Python or other command launcher (such as one from conda) is no longer mistaken for a broken Codex install.
- AI connections that don't support strict JSON output (some local and OpenAI-compatible models) are now told exactly what shape to reply in, and a malformed reply is retried instead of failing.
- A size-limited export that still ends up over the limit now says so plainly.

## [0.12.0] - 2026-09-23

### Added

- Edit clips on the timeline: split at the playhead (S or ⌘K), click a piece and press Delete to cut it, and click a cut to put it back. Pauses that were removed automatically now show on the timeline; click one to keep it.
- Cut words straight from the transcript: drag across them and press Delete or "Cut selection". Cut words are struck through.
- Undo and redo for clip edits (⌘Z / ⇧⌘Z), plus Premiere-style keys: Space or K to play and pause, J and L to step a second, arrow keys to step a frame, and I and O to set the in and out points.
- Split screen for conversations: when two people trade quick turns in the same shot, both are shown, one above the other. Turn it off per clip in the editor.
- The trim bar shows how long the clip actually plays after pauses and cuts.
- "What's new" after each update, and any time from Settings → Updates. When an update is available, you can read what's in it before downloading.

### Improved

- Clips appear as soon as they're found. Framing for the top clips finishes in the background, marked "Framing…" on each card.
- Following the speaker is about 40% faster, and close-ups where a face fills the frame are now recognised.
- Steadier framing: the crop stays still while the speaker stays near the centre and only moves when they really move, keeping faces centred more reliably.
- Pause removal only cuts where there's actual silence, so it no longer clips the ends of words, laughter or the other person's reactions. Filler words such as "um" are still removed.
- Much faster exports on Apple Silicon Macs, which now use the built-in hardware encoder at the same quality. Split-screen and layout exports are faster on every computer.
- Faster local transcription on Apple Silicon Macs. Re-run local Whisper setup in Settings to turn it on.

### Fixed

- Exported videos could be very slightly squashed horizontally in some players.
- Auto zoom stuttered in the editor preview (exports were not affected).

### Validation

- Measurements, failed trials and remaining limits: `docs/speed-and-framing-validation.md`.

## [0.11.4] - 2026-09-21

### Fixed

- Repair rejected screen/presenter source bounds instead of immediately preserving a letterbox. Supply specific geometric feedback and cap source proposals at two per shot; keep existing quality thresholds.
- Ask for a single contiguous presenter panel rather than combining disconnected webcam overlays.
- Add per-clip **Retry automatic layout** for failed automatic results. Preserve manual corrections, join retries before export, and protect successful retries against stale saves and concurrent trim changes.

### Validation and limits

- Repaired and inspected the reported comparison-slide case. The two-webcam email demo still fails content selection; it is explicitly unresolved. See `docs/rejected-layout-repair.md` for all seven requests, failed trials, timings and remaining work.

## [0.11.3] - 2026-09-21

### Improved

- Detect large screen transitions before composing individual shots, avoiding a failed whole-clip layout attempt first.
- Scan content crop edges locally between ordinary review samples. Reused crops request fresh bounds on an alert; fresh proposals add suspect moments to rendered review so incidental editing guides do not force an unnecessary full-frame fallback.
- Use rejected temporal review frames in one bounded region proposal. Keep decoding, image counts, cancellation and scan duration bounded.

### Validation

- 515 tests plus type checking, lint and build. Tested local scan timing and a targeted repair on the original T3.GG recording. Documented the initial false alarm, revised result, timings and remaining limitations in `docs/temporal-layout-validation.md`. Moving panels, faster events and arbitrary-video quality remain unfinished.

## [0.11.2] - 2026-09-21

### Improved

- Let independent layout reviews overlap without occupying local decoding/inference slots while waiting for cloud responses. Bound analysis requests across API and ChatGPT providers separately from local processing.
- Reuse checked screen compositions from the same source as proposals for recurring layouts. Every candidate requires fresh rendered verification; rejected candidates fall back to ordinary analysis.
- Veto reused crops when sampled local pixels indicate a feature cut at the content boundary. Label comparison panels explicitly to reduce confusion between source references and the actual output.

### Validation

- Tested recurring and changing graph content plus three rearranged presenter-corner variants from the original T3.GG footage. A moving-title failure found by inspection drove the edge guard. Measurements, failed trials and remaining limitations are recorded in `docs/layout-reuse-validation.md`; arbitrary-video quality is not established.

## [0.11.1] - 2026-09-21

### Fixed

- Allow up to two independent ChatGPT analysis requests at once on machines with at least 8 GiB RAM; keep daily-budget reservations serialized, ledger writes atomic, and identical requests deduplicated.
- Screen recordings now choose content and presenter regions during the existing visual review and skip dense active-speaker inference. Camera and mixed footage retain speaker tracking. Proposed panels still require rendered verification.
- Changing screen layouts use a low-resolution local scene-change pass and per-section narration. Brief app/dialog transitions stay intact instead of triggering repeated AI requests and flickering crops.
- Enlarge the content area in presenter layouts, with containment margins around automatically proposed content. Avoid treating unrelated application sidebars as essential content.
- Save each completed clip layout immediately. A later cancellation or failed request keeps those results, and later pipeline saves preserve concurrent framing and manual-region edits.
- Automatically revisit older generated letterbox results when opened or exported, without replacing accepted compositions, custom crops or manual source corrections. Preserve the upgrade when an ordinary edit saves during analysis.

### Validation

- Exercised the automatic path on the original T3.GG recording, including a graph, calculator, posts and a graph-to-dashboard change. Recorded timings and remaining limits in `docs/layout-first-validation.md`; these are bounded examples, not a guarantee for arbitrary footage or every machine.

## [0.11.0] - 2026-09-20

### Added

- Compose a separate presenter inset and screen content into a 9:16 clip, regardless of the inset's source corner. Choose content-first, stacked or content-only layouts, or enter source regions manually without an AI connection.
- Review automatic compositions using actual rendered sample frames, with one alternate layout attempt. Reject invalid regions, excessive presenter enlargement and insufficient content enlargement; uncertain results keep the full scene and show a review notice.
- Keep preview and export on the same crop geometry and one video/audio clock. Reserve space for captions and hide hook titles that would cover the presenter.

### Improved

- Bound concurrent face-analysis, composition and export jobs across projects according to available memory and CPU capacity. Limit FFmpeg threads and prioritize queued exports.
- Spill large face-crop collections to temporary files while retaining the speaker model's temporal context. Stop decoders and clean up temporary crops on cancellation or consumer failure.
- Validate export dimensions, duration, audio presence and complete decoding before replacing an existing output file, including downscaled size-limited encodes.
- Evaluate small insets using native-resolution crops, including 4K sources. Region edits at the trim end retain the other shots.
- Preserve manual source-region corrections when background analysis finishes. If a longer trim exceeds their coverage, keep the full scene and show a review notice instead of reverting to a portrait crop. Refresh paused composition previews when decoded frames arrive.

### Validation and limitations

- 484 automated tests, type checking, lint and production build pass locally. Real FFmpeg tests cover all four inset corners, timed layout switching, single audio output and failed-export preservation. Native Electron checks cover paused preview, manual creation, layout changes, saved corrections, playback, seeking and resizing.
- AI decisions are mocked in automated tests; sampled model review does not certify every frame or editorial quality. Moving/resizing insets, broad category benchmarks and audience-retention improvements remain unproven. Existing completed clips are not automatically reanalysed.
- See [implementation status and remaining work](docs/adaptive-clipping-status.md). The broader adaptive-clipping roadmap remains in progress.

## [0.10.3] - 2026-09-20

### Fixed

- Isolate native face and speaker inference in a child process, and process speaker-model inputs in bounded batches to reduce Mac memory spikes and keep native inference failures from closing the editor.
- Bundle an Apple Silicon native ffprobe and fix audio channel-layout negotiation during Mac exports.
- Prevent update restarts while saves, imports, analysis or exports are active, and show installation failures with a retryable action.

### Improved

- Check for updates on launch and every six hours, with retries after failed checks or reconnection. The toolbar opens Updates directly and shows download progress and readiness.
- Download and SHA-256 verify the correct Mac installer inside the app, with cancel, retry, cached-download recovery and an Open installer action. Mac releases remain unsigned: quit Cutawan and replace the app in Applications to finish; saved projects and settings remain separate.
- Keep update download state in the main process so closing and reopening the window does not lose progress. Windows/Linux installation requires an explicit restart.
- Build and verify all platform installers and update manifests before publishing a release. Verify uploaded installer checksums before making the draft public.

### Validation and requirements

- Unit tests, type checking, lint, packaged Mac inference/export checks and update UI checks passed locally. A real GitHub Mac installer download passed size and checksum verification.
- A full 86-second speaker-analysis segment completed in the isolated worker with a measured peak of approximately 272 MB.
- Mac builds target Apple Silicon and are not Developer ID signed or notarized. Windows/Linux installer replacement still requires an actual old-to-new upgrade test; library lifecycle tests do not replace that validation.

## [0.10.2] - 2026-09-19

### Fixed

- Detect the Codex CLI in the standalone install location on macOS/Linux even when the desktop app does not inherit the terminal's `PATH`; show an actionable path hint if it still cannot be launched.
- Preserve the first-run setup choice across refreshes and check saved local Whisper files so an existing installation is shown as ready instead of appearing to need another download.

## [0.10.1] - 2026-09-19

### Fixed

- Give the first-run wizard a fully opaque backdrop and a solid, bordered panel so setup options remain readable over the app, including on macOS with window vibrancy enabled.

## [0.10.0] - 2026-09-19

### Added

- A first-run setup wizard for ChatGPT sign-in through Codex, an OpenAI-compatible API, or local-only full-video captions. Existing installations keep their settings and skip onboarding.
- In-app local Whisper setup: after Python 3.10+ is installed, Cutawan creates a private environment, installs faster-whisper, and downloads a Small or Large v3 model on request. Setup can be cancelled, retried, and checked without making an AI request.
- Optional local Whisper transcription alongside API-based clip analysis, so API users can keep speech recognition on their computer.

### Changed

- Full-video captions can now be transcribed and exported without an API key when local Whisper is configured. AI clip finding still requires ChatGPT/Codex or an API connection.
- Onboarding explains that Claude subscriptions are not connected to third-party apps through a personal login; Cutawan does not route automated requests against Claude subscription limits.

### Validation and requirements

- 440 tests, typecheck, lint, and the production build passed during release preparation. Project saves now replace JSON atomically, so background readers cannot encounter a half-written file.
- Local Whisper setup requires a separately installed Python 3.10+ and a model download from Hugging Face. The ChatGPT route additionally requires an installed Codex CLI signed in with ChatGPT. The model download itself was not exercised in the test environment.

## [0.9.0] - 2026-09-19

### Improved

- Preserve speech endings and visual demonstration payoffs, and recover omitted speech at long-video transcription joins.
- Improve small-face detection and speaker framing, with conservative layouts when tracking evidence is weak.
- Add shot-specific framing and enlarged screen-detail layouts with consistent preview/export timing.
- Reject incomplete or incoherent clip candidates based on retained content.
- Fix composition analysis for still frames and rotated video.

### Added

- Optional **ChatGPT subscription via Codex (beta)** for analysis, with local Whisper transcription. Requires an installed, signed-in Codex CLI, Python with faster-whisper, and a downloaded speech model; see [setup instructions](https://github.com/JeremySNR/cutawan/blob/main/docs/chatgpt-subscription.md).
- Luna with low reasoning as the subscription default, cached analysis, configurable daily request limits, and no automatic paid-API fallback.

### Validation and known limitations

- 430 tests and CI checks pass. The resumed public-corpus run produced 23 exports; packaged Windows export and copied-project compatibility checks passed.
- Existing projects remain usable. Saved transcripts and completed framing are not automatically regenerated.
- Some slides remain too small, moving speakers can reach crop edges, repeated selections and caption errors remain possible. Review clips before publishing. This release does not claim OpusClip parity.

## [0.8.0] - 2026-09-06

### Changed

- **Clip boundaries are chosen on sentences.** The model now reads the
  transcript as one sentence per line (derived from word punctuation, with
  unpunctuated rambles split at their longest pauses) instead of Whisper's
  segments, which break mid-sentence, and is told to start and end every clip
  on a line. The ending and opening reviews work on the same sentences. When
  a start still lands inside a sentence, the clip opens that sentence rather
  than skipping to the next; an end inside a sentence completes it.
- **Tightened clips keep their tails.** Removing pauses used to trim the room
  after the last word down to 0.3 s, so the export's 0.4 s fade ducked the
  final syllable. Tightening now keeps 0.7 s after the last word and 0.3 s
  before the first.
- **Long videos come back in minutes, not an hour.** Speaker-framing analysis
  (face tracking plus active speaker detection at 25 fps) is the slowest
  per-clip stage by a wide margin. The pipeline now runs it only for the top
  tier of clips (the eight highest-scoring, extended to twelve for scores of
  80 or more) and leaves the rest pending. A pending clip is analysed the
  moment it is opened in the editor, or before it is exported, and the
  editor says so while it waits. The analysis uses the clip's current trim,
  so a clip extended before opening is tracked end to end.
- **Captions lay out by width, not word count.** Groups are broken into lines
  from a per-style character budget derived from the font's measured glyph
  widths and the output aspect ratio, capped at two lines. The same layout
  feeds the preview and the ASS export (which now carries explicit line
  breaks with libass wrapping off), so a caption can no longer wrap
  differently in the file than it did in the editor.
- **Captions hold briefly after a sentence.** A finished group stays up for
  up to 1.5 s, cut short by the next group, instead of leaving an empty frame
  on every pause.
- **Loudness normalisation is two-pass.** Exports measure the clip first and
  apply one linear gain instead of the single-pass gain rider, which pumped
  audibly on speech: through loudnorm's linear mode when the peaks allow it
  (with the range target raised to the measured range, which that mode
  requires), otherwise a plain gain into a true-peak limiter. Falls back to
  single-pass only when the source cannot be measured.

### Fixed

- **The "fit under N MB" field could not be cleared or retyped.** It was bound
  straight to the saved setting, so an empty field snapped back and every
  keystroke rewrote the settings file. It now edits a draft and commits on
  blur or Enter.
- **Exported captions sat higher than the preview.** The ASS style was
  bottom-aligned on the anchor line while the preview centred its block
  there, so two-line captions rendered about half a block too high. Events
  are now positioned middle-centre on the anchor.
- **Whisper hallucinations reached captions and the clip picker.** Segments
  Whisper itself flags as silence (high no-speech probability with
  low-confidence text) or as looped output (high compression ratio) are now
  dropped at stitch time, along with their words, and never primed into the
  next chunk.
- **Words with zero or negative duration never lit up in karaoke captions.**
  Word timings are now made monotonic and given a minimum on-screen duration
  when the transcript is stitched.

### Added

- **`scripts/eval-clips.ts`.** Measures clip boundaries on saved projects
  (mid-sentence opens and closes, clipped or dead-air tails, length spread),
  and with `--rerun` compares them against fresh detection on the same
  transcript, so prompt changes can be checked instead of guessed.

- **"Fit under N MB" export.** A size cap in Settings and the editor export
  panel, so clips land under Discord, email or WhatsApp limits. The encoder
  already knew how; this is the missing control, plus the achieved file size
  (and a note when the planner had to downscale) after export.
- **OpenAI-compatible API endpoints.** Settings now takes a chat base URL
  (Azure, OpenRouter, Groq, LM Studio, Ollama) and an optional separate
  transcription URL, so a local Whisper server can sit next to a hosted LLM.
  Structured-output calls fall back from `json_schema` to `json_object` (and
  then a plain JSON completion) when the provider does not support OpenAI's
  strict schema mode. `OPENAI_BASE_URL` still overrides Settings when set.
- **winget publishing path.** A manifest generator (`scripts/print-winget-manifest.mjs`)
  and a Release workflow job that updates
  [microsoft/winget-pkgs](https://github.com/microsoft/winget-pkgs) once the
  first listing exists. See [docs/winget.md](docs/winget.md).

### Removed

- **The WorkVivo posting integration.** It was specific to one organisation's
  internal comms platform and depended on an undocumented endpoint set, which
  made it an odd fit for a general-purpose tool. Everything it did that was not
  WorkVivo-specific stayed: the size-targeted two-pass encode
  (`src/shared/uploadBudget.ts`) is still here and still tested, and brand voice
  now steers the TikTok/Reels/Shorts post captions rather than only the internal
  ones.

### Changed

- Brand voice settings (name, tone, style, things to avoid) now feed the AI post
  caption writer. Previously they only affected the internal posting captions,
  so the setting appeared to do nothing for most users.

## [0.7.0] - 2026-09-02

### Added

- **"Caption the whole video" mode.** A second way to work alongside AI clip
  finding: give it a 16:9 video and it comes back as one vertical, captioned
  edit you can trim, restyle and export, with optional speaker tracking and
  auto zoom. Both modes work on the same project and share the transcript, so
  switching between them never pays for transcription twice.
- **Full-quality WorkVivo uploads.** Clips now upload through the presigned
  flow rather than inline through the Customer API, which rejected anything
  beyond a few megabytes. Needs a one-off browser sign-in in Settings; the API
  remains the fallback.
- **Custom caption fonts.** Upload any TTF or OTF. Families are matched on the
  name embedded in the file rather than the filename, so previews and exports
  agree.
- **Size-targeted rendering.** When an upload has a hard byte cap, the bitrate
  is planned up front and the clip is encoded once to hit it, instead of
  rendering at a quality target and re-compressing afterwards.

### Fixed

- **Burned-in captions rendered at roughly 58% of their intended size.** CSS
  `font-size` sets the em square, but libass sizes text against the font's OS/2
  window ascent plus descent. Em sizes were being passed straight through as
  ASS `Fontsize`. This was the gap between the live preview and the exported
  file.
- Very long edits could build zoom filter graphs large enough to choke ffmpeg.
  Zoom events are now capped per clip.

## [0.6.18] - 2026-08-03

### Fixed

- Black screen after updating from a source checkout, and the app now reports a
  failed relaunch instead of disappearing silently.
- Source updates no longer rebuild when the pull brought nothing.
- `media://` no longer serves `settings.json` or session cookies to the
  renderer.
- Concurrent project saves could lose edits. Writes are now serialised.
- Every OpenAI request has a per-attempt timeout, so a hung connection no
  longer stalls the pipeline indefinitely.

## [0.6.17] - 2026-07-23

### Fixed

- B-roll image search froze the app on restricted networks (#44).

## [0.6.16] - 2026-07-07

### Added

- **Video type selector.** Tell Cutawan what kind of footage it is and it
  steers 9:16 layout and face tracking accordingly.
- Screencasts are detected and letterboxed for 9:16 rather than cropped into
  unreadable text.

### Fixed

- Face tracking now bails out early when it finds no usable faces, instead of
  producing a bad crop.
- Several active-speaker content classification fixes.

## [0.6.15] - 2026-07-07

### Added

- WorkVivo posting, with brand-voiced AI captions and a settings page.

### Fixed

- WorkVivo caption posting and space pagination.
- Empty captions are now respected rather than replaced.

## Earlier releases

0.6.14 and earlier predate this changelog. See the
[releases page](https://github.com/JeremySNR/cutawan/releases) for the
history.
