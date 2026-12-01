# Promethia Play

Kids' home-learning games for Promethia (Grades 5–6). Installable, works offline, 3D (three.js), and has no build step.

- **Live:** https://soulcloude00.github.io/promethia-play/
- **Home:** a blocky voxel island your own avatar walks around (D-pad, tap-to-walk or WASD), with Promo floating along as a friend who hints with questions
- **Profile:** build a blocky avatar (skin, hair, outfit, extras), dress Promo, see level, streak, skills, badges and saved stories
- **Drag and drop:** Story Spark mountain, Word Quest, Feelings Detective and Market Day pieces can be dragged with a finger or tapped
- **Games:** Story Spark, Voice Gym, Word Quest, Feelings Detective, Market Day, Focus Lanterns
- **Loop:** Learn → Play → Practice, with XP, levels, streak + freeze, daily quests, a wardrobe and badges
- **Healthy limit:** parent-set daily time (default 30 min), wind-down at 5 min, lock screen, grown-up password (hashed, with lockout), bedtime lock
- **Privacy:** no accounts, no PII, local storage only, no ads/chat/trackers, mic is a live loudness meter only (nothing recorded)

All content is original sample content. Names in stories are fictional. No real schools or statistics.

## Run locally
`python3 -m http.server 8811` then open http://localhost:8811/ (add `?test=1` for test hooks).

## Tests
`python3 tests/test_app.py http://localhost:8811/` runs Playwright (Chrome) at 390×844, 360×740 and a 1280×800 desktop check (`DSF=1` lowers memory use).

## Credits
three.js r160 (MIT) is vendored in `js/`. Nunito font (OFL) is vendored in `fonts/`. Narration was pre-generated with Edge TTS (en-IN-NeerjaNeural) into `audio/`, with the Web Speech API as a fallback.
