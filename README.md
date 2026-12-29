# Spoken English Practice Studio

A complete spoken-English practice app for Bangladeshi learners: graded lessons with dialogues, Bangla-meaning flashcards with spaced review, a grammar quiz with explanations, a shadowing timer, streaks and progress export — all offline.

**Live demo:** https://alrafinayan.github.io/spoken-english-practice-studio/

## Features
- 6 graded lessons (Beginner → Advanced) with key phrases and read-aloud dialogues: introductions, shopping, directions, interviews, office calls, presenting
- Search + level filter for lessons, mark-complete tracking
- Vocabulary flashcards with Bangla meanings, examples and Leitner spaced-review boxes
- 10-question grammar/usage quiz with per-question explanations and saved best score
- Shadowing timer (1/2/5 min) with a speaking checklist
- Practice streak, dashboard stats, and JSON export/import of all progress

## How to run
Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

No build step and no dependencies. Data is saved in `localStorage`, so it
works offline and nothing leaves your browser. Use the export/import buttons
to back up or move your data as JSON/CSV where provided.

## Tests
Core logic lives in `logic.js` and is covered by automated tests:

```bash
node --test tests/logic.test.js
```

## Project structure
- `index.html` — page structure and views
- `styles.css` — responsive UI
- `logic.js` — pure, testable core logic (also used by the browser)
- `app.js` — UI wiring, storage, import/export
- `tests/logic.test.js` — Node test suite

## License
MIT — see [LICENSE](LICENSE).
