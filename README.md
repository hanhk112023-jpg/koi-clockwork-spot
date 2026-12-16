# Koi & Clockwork — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hanhk112023-jpg/koi-clockwork-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hanhk112023-jpg/koi-clockwork-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A complete spot-the-difference game built for the [make.fun](https://make.fun)
bounty "Make the best spot the difference game". Three original scenes —
**Koi Pond at Dawn**, **The Clockwork Tea Room** and the **Aurora
Greenhouse** — are each painted twice in pure code, side by side as twins,
with **seven differences** hiding between them: a sun that loses its rays,
a clock that jumps an hour, an aurora that shifts from green to violet.

Every find stamps a numbered **gold ring on both pictures** and drops the
big **remaining counter** in the header, beside the draining timer bar,
score and your three **hint bells**. Streaks climb a pentatonic ladder in
pitch and points; a wrong click costs 5 seconds and breaks the streak;
clearing a scene banks a time-and-bell bonus. Scenes tighten as you go
(180s → 170s → 160s), and the differences shrink from a missing cat to a
single dark bulb in a string of lights.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Click a difference in **either** picture. **H** rings a hint bell,
**R** restarts the scene, **M** mutes the synthesized koto plucks,
**1–3** jump between scenes, and the **arrow keys + Enter** play with a
brass cursor mirrored on both twins. `?scene=pond|tearoom|greenhouse|win&found=N`
stages the moments used for the screenshots.

## Layout

- `game/index.html`, `game/style.css` — page shell around one 1280×720 canvas
- `game/src/levels.js` — the three scenes and their seven differences each
- `game/src/scenes.js` — procedural painting of both twins (no image assets)
- `game/src/main.js` — HUD, markers, counter, timer, hints, scoring, input
- `game/src/audio.js` — synthesized WebAudio plucks, no sound files
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. No network requests, no build step, no dependencies.
