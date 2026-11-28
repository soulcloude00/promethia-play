# Promethia Play

Kids' home-learning games for Promethia (Grades 5–6). Installable, works offline, 3D (three.js), and has no build step.

- **Live:** https://soulcloude00.github.io/promethia-play/
- **Games:** Story Spark, Voice Gym, Word Quest, Feelings Detective, Market Day, Focus Lanterns
- **Loop:** Learn → Play → Practice, with XP, levels, streak + freeze, daily quests, a wardrobe and badges
- **Healthy limit:** parent-set daily time (default 30 min), wind-down at 5 min, lock screen, parent math gate, bedtime lock
- **Privacy:** no accounts, no PII, local storage only, no ads/chat/trackers, mic is a live loudness meter only (nothing recorded)

All content is original sample content. Names in stories are fictional. No real schools or statistics.

## Run locally
`python3 -m http.server 8811` then open http://localhost:8811/ (add `?test=1` for test hooks).

## Tests
`python3 tests/test_app.py http://localhost:8811/` runs Playwright (Chrome) at 390×844 and 360×740.

## Credits
three.js r160 (MIT) is vendored in `js/`. Nunito font (OFL) is vendored in `fonts/`. Narration was pre-generated with Edge TTS (en-IN-NeerjaNeural) into `audio/`, with the Web Speech API as a fallback.
