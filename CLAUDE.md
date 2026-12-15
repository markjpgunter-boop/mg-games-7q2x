# Word Game site (mg-games-7q2x)

Read `CODEMAP.md` and `build-rules.md` first. Then:

- Keep the existing code. Change only what the task needs. Never rewrite a file or a game from scratch.
- Gemini writes new code as find/replace patches. Apply them exactly. If a FIND doesn't match, fit it in with the smallest edit and say so. Don't redesign or "improve" the code.
- Read only the files the task names, plus `CODEMAP.md`. Don't scan the rest of the repo.
- Pictures: Mark makes them himself (800 × 800 px, JPEG q80, in `pics/<game>/`). Don't generate, fetch, cut out or resize pictures unless he asks.
- Test: one quick Playwright check of the changed game only. Screenshots only if something looks wrong.
- Publish: `python3 tools/bump_build.py`, commit, push to main, and report the new build in one or two lines.
- A big job (a new game or a rewrite): stop and tell Mark in two sentences, so Gemini can write it first.
- Short replies: what changed, which files, the build. At the end of each job, add one line to the Done section of the to-do list.
