[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Rain-123-png/lighthouse-keepers-study/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Rain-123-png/lighthouse-keepers-study/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

# The Lighthouse Keeper's Study

A stormy-night escape room in a single frame. The relief keeper locked the
study door from the outside, the telephone wire is down, and the great Fresnel
lens turns patiently over a room full of hiding places. Six chained puzzles
and three locks stand between you and the dawn.

Built with Three.js, canvas-generated textures, and fully synthesized
WebAudio sound — no audio files, no network, just static files under `game/`.

## How to play

- **Drag** or use **← → ↑ ↓** to look around the study.
- **Click** objects to inspect and use them. Hovering names what you point at.
- **Inventory:** click an item, then click where to use it. Click two items to
  combine them. Number keys select items too.
- **H** progressive hint (−25 score) · **N** clue notebook · **P / Esc** pause ·
  **M** mute · **R** restart.
- The notebook copies every clue down automatically; the objective line always
  names your next goal. Finish fast with few hints for an S grade.

## The puzzle chain

1. **Under the teapot** — a brass key, kept warm, opens the desk drawer.
2. **The faded page** — the drawer holds a torn logbook page and storm
   matches; lamplight wakes the ink: *“Lamp lit at 11:47. I hid the gear
   where time sleeps.”*
3. **The stopped clock** — set the hands to 11:47 and wind it: a brass gear
   and a padlock key sleep inside. (The crank handle hides in the keeper's boot.)
4. **Wake the lens** — combine gear + crank, fit the assembly to the
   mechanism, and the turning lens projects **2 7 4 9** on the wall.
5. **The iron safe** — the projected code opens it: a heavy iron key and a
   glass fuse.
6. **Power and signals** — fuse the fuse box, then throw the signal levers in
   the chart's order (SEA, LAMP, DANGER) to draw the great bolt.

Then open the padlock and the keyhole, click the door, and step into the dawn.

## Tech

- `game/src/room.js` — the study: lens, storm window, clock, safe, three-lock
  door, bookshelves, and Mackerel the cat, all from primitives.
- `game/src/textures.js` — canvas-painted wood, stone, storm sea, clock face,
  signal chart, portrait, and the projected code.
- `game/src/puzzles.js` — the chain: items, objectives, progressive hints.
- `game/src/inventory.js` — inventory bar with hand-drawn SVG icons, notebook.
- `game/src/audio.js` — synthesized clicks, locks, keypad, thunder, rain.
- `game/src/main.js` — interaction, camera, scoring, and screenshot poses
  (`?pose=cover|keypad|clock|escape`).

## License

MIT — see [LICENSE](LICENSE).
