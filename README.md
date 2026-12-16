# ☀ SUNLIT ATLAS — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/IqbalRebel21/musecloe-spotdiff-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/IqbalRebel21/musecloe-spotdiff-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A bright, postcard-collecting spot-the-difference atlas. Two big sunny
pictures fill the screen side by side — **ORIGINAL** vs **CHANGED** — with
thick golden rings marking every difference you find and a giant counter
of how many remain. Every object sits in its proper zone (fish and boats
in the sea, lanterns on their cords, owls on perches, everything else
standing on the ground with its shadow), and differences are always
visible: no flipping symmetric objects, no floating shifts, pinstripes
that keep the object's identity. Clear a scene and the finished pair
stays on screen beside its collected postcard.

## What's inside (all counts computed from the data tables)

- **18 worlds** — Coral Beach, Sakura Town, Alpine Snow, Balloon Valley,
  Cloud Kingdom and 13 more, each with its own palette, layered backdrop
  (waves, peaks, skyline, forest, dunes, arches, clouds) and a hero landmark
  standing on a golden plinth
- **324 procedural scenes** (18 worlds × 18 seeded layouts, identical in
  every browser) with layered far/mid/foreground backdrops, textured
  ground, winding paths and sun-glitter seas
- **121 object families** — trees, boats, balloons, animals, lanterns,
  castles… drawn by parametric canvas art with volume shading, firm
  outlines and contact shadows, big and readable at thumbnail size
- **14 modes** — Classic, Timed Rush, Zen, Hardcore, Mirror (right picture
  flipped), Lantern (search by lamplight), Tiny Hunt, Giant, Patterns,
  Daily Seed, Marathon, Kids Big, Expert 12, Postcard Tour
- **8 difference kinds** — recolour, vanish, appear, grow, flip, stripes,
  shift, party hat
- Hints with a pulsing ring, streak scoring, hearts for mistakes, star
  ratings, persistent postcard stamps and best score (localStorage),
  WebAudio chimes, full keyboard play (arrows + Enter, H/N/M/Q/W)

## Play

Open `game/index.html` in a desktop browser — no network, no build step.
Or serve it: `node serve.ts` then visit http://localhost:8080.

Click a difference in either picture. Find them all before your mistakes
(or the clock) run out.

## Layout

- `game/index.html` + `game/src/` — the game (`data.js` tables,
  `art.js` parametric drawing, `scenes.js` generator, `audio.js` bleeps,
  `main.js` engine/UI)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output dir and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — 4 real renders (`?shot=1..4` curated states)

MIT licensed — see `LICENSE`.
