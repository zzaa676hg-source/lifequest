# LifeQuest ⛏️

A gamified productivity website with a blocky voxel look. You turn tasks into **quests**, complete them to earn **XP**, level up, unlock **achievements**, and dress up your own **3D blocky character** with gear you unlock along the way.

Web Programming (1501341) project, University of Sharjah, Fall 2026–2027
Team: Ammar Alyammahi (U21200656), Mohammed Safwan (U22105989)

## Pages (7)
| Page | File | What it does |
|---|---|---|
| Dashboard | `index.html` | 3D character, level and XP bar, quick stats, 3 daily quests, active quests, latest badges |
| My Quests | `quests.html` | Add quests (validated form), search, filter, sort, complete, delete with undo |
| Wardrobe | `character.html` | Customise skin, eyes, hair, clothes, armor, headwear, capes and held items. Locked items show what unlocks them |
| Achievements | `achievements.html` | 17 badges with progress bars and rewards |
| Progress | `progress.html` | Canvas XP chart, category and difficulty breakdown, reward road (levels 1–20), activity table |
| Settings | `settings.html` | Player name, world themes (unlockable), sound/music/animation toggles, export/import save, reset |
| Guide | `guide.html` | How to play, XP tables, demo video, soundtrack, FAQ, team |

## Game rules
- XP per quest: Wooden/Easy 10 · Stone/Medium 25 · Iron/Hard 50 · Diamond/Epic 100. Daily quests give +10 bonus XP.
- XP needed for the next level = `40 + 30 × level`
- Items unlock at certain levels or from achievements (for example, the crown comes from "Crowned" at level 10)
- Everything is saved in `localStorage` (key `lifequest.save.v1`), so there is no server or login

## Technologies used
- **HTML5:** semantic layout, forms, fieldsets, tables, `<audio>`, `<video>`, `<canvas>`, `<figure>`, `<details>`
- **CSS3:** custom properties, 4 themes, grid and flexbox, media queries, 3D transforms (`preserve-3d`), keyframe animations, transitions, gradients, pseudo-elements, `:has()`, reduced-motion support
- **JavaScript:** DOM building, event handling, form validation, localStorage, Canvas 2D (character textures and chart), FileReader/Blob (import/export), IntersectionObserver, Web Animations API

## Multimedia
Every texture, the logo, the sound effects, the soundtrack and the demo video were made for this project. They are in `assets/`.

## Run / deploy
Open `index.html` in a browser, or run a local server (`python -m http.server`).
To publish on GitHub Pages: push this folder to a repository, then go to Settings → Pages → Deploy from branch → `main` / root.

## Presentation tip
Settings → Presentation tools has **+100 XP** and **+500 XP** buttons. Use them to show level-ups and unlocks live.

*Fan-made voxel style. Not affiliated with any game studio.*
