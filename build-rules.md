# Build rules for Mark's word-games site

Read this before you write any code. It applies to every AI helper (Claude, Gemini or any other) and to every chat. If anything here disagrees with what you would normally do, follow this file.

## 1. The golden rule: keep what is there

- The site works and is live. Your job is to change it, not to replace it.
- Never rewrite a game, a file or a feature from scratch. Change only the lines the task needs.
- If code was written by another AI (Gemini or Claude) in a style you would not choose, keep it. Different style is not a bug.
- Only fix something that is actually broken, and say what was broken and how you know.
- If you truly think a rewrite is needed, stop and ask Mark first. Explain why in two or three sentences. Do not start it until he says yes.
- Never start a finished game again (for example Mr Wobble in Boss battle is live: build on it, don't redo it).

## 2. Read first

1. `CODEMAP.md` in the repo: what every file does.
2. This file.
3. Only the files the task touches. Don't read or reformat the rest.

## 3. Where things are

- Live site: https://mg-games-7q2x.mark-jp-gunter.workers.dev/ (Cloudflare, sign-in lock)
- Repo: markjpgunter-boop/mg-games-7q2x. A push to main redeploys in about 2 minutes.
- `index.html` = the screens' HTML, the list of `css/` files, the `BUILD` line and the list of `js/` files, loaded in a fixed order.
- `js/core/` shared code, `js/games/` one file per game, `js/lib/` libraries.
- Pictures: `pics/<game>/` as files. Never base64 inside the code.
- Recorded sounds and music: `sounds/<game>/`. Recorded voices: `voices/` (`voices/lines.json`, `voices/words/index.json`).
- Useful shared helpers: `makeGameAudio`, `makeParticles` (`js/core/game-fx.js`), `canvasPics(table)` (`js/core/hamsters.js`), `Sfx.play(name)` (`js/core/sound-speech.js`).

## 4. Adding a new game

- New file `js/games/<name>.js`, listed before `js/core/art.js`.
- Its CSS after `presentation-magic.css`.
- Its id in `HUB_GROUPS` (`js/core/hub.js`), its picture in `pics/game-art/` and in `GAME_ART` (`js/core/art.js`).
- Any new picture table goes in the `PreloadPics` list in `js/core/boot.js`.
- Scripts share one global scope and run in order: code that runs while a file loads must not use names from later files.
- Options: keep the first view to four or fewer; extra ones get `more: true`.

## 5. Look and feel (Mark's design rules)

- Fonts: Lilita One for titles and buttons, Andika for game words and body text (`--font-title`, `--font-ui`, `--font-word`).
- One corner radius `--r` (12px), hard press shadow `--press`.
- No emoji labels, short verb buttons, no soft shadows, glow or gradients.
- Round intros: a picture and a short label ("Zoom time!"), never instruction sentences read aloud.
- No harsh sounds (nothing like a gunshot). Keep a recorded sound's peak × gain under about 0.5.
- British English in every word on screen.

## 6. Pictures, sounds and voices

- All pictures come from Gemini. No emojis. 800 × 800 px, JPEG quality 80.
- For more pictures of a character that already exists, use the old Gemini chat where it was drawn so it stays the same.
- Sounds, music and voices come from ElevenLabs. Voices always at speed 1.0, never slowed down.
- A changed spoken line must be recorded again and added to `voices/lines.json`.

## 7. Publishing

1. Edit the files.
2. Run `python3 tools/bump_build.py` (new BUILD in index.html, every `?v=` and version.json). Without it the iPad isn't offered the update.
3. Commit, push to main.
4. Check `version.json` on the live site shows the new build.
- A change to a word pack only: bump that pack's `version` in packs.json instead, and edit only that pack's line.

## 8. Testing

- After each small change: one quick check of that game only.
- Before publishing: one full play-through of the changed game with Playwright (notes in the to-do list's "Testing locally" section).
- Don't re-test games you didn't touch.

## 9. How to work (to save limits)

- One game per chat. Start a new chat for the next game.
- Small jobs: one feature or one fix per request.
- Gemini is best for: pictures, one small function, wording, ideas. Hand back code as a small change to an existing file, not a new version of the file.
- Claude is best for: fitting changes into the existing code, publishing, testing.
- When you finish, write a short note at the end of the chat: what changed, which files, the new BUILD number. Add it to the to-do list's Done section.

## 10. Before you hand work back

- Did I keep the existing code and change only what the task needed?
- Did I follow the file layout and design rules above?
- Did I bump the BUILD and test the changed game?
- Did I list every file I changed?
