# CHAMELEON QUADRAPOLE

A browser-based 2D physics puzzle adventure. Guide a charged ion through winding jungle tubes, switch four colour fields, read the changing ebb and flood currents, and avoid the watchful predators on the way to each level's exit.

## Objective and progression

Complete each route before its timer expires. The ion is steered along the tube with the keyboard or mouse; colour nodes help it cross field gates and consume energy while active. Releasing a node lets its energy recharge. Collisions and timeouts cost a life. Scores reward route progress, safe delivery, and lives remaining.

The five levels unlock in order. Completed levels, unlocked levels, and best scores are saved in the current browser profile using `localStorage`.

| Level | Name | Difficulty | Challenge |
| --- | --- | --- | --- |
| 1 | Jungle Awakening | Easy | A clear, open trail, slower currents, and relaxed predator rhythms. |
| 2 | Tidal Challenge | Medium | Match colour fields at gates while planning around faster tide changes. |
| 3 | Predator Forest | Medium to Hard | A longer winding route with active predators and moving thorn pods. |
| 4 | Chromatic Maze | Hard | A complex route with four colour gates, active eyes, faster prisms, and dead ends. |
| 5 | Quadrupole Master | Very Hard | A twisting route with four tide-and-colour gates, hunters, and moving wardens. |

## Controls

| Input | Action |
| --- | --- |
| `W` / `D` or `↑` / `→` | Advance along the tube |
| `A` / `S` or `←` / `↓` | Reverse along the tube |
| Click a point on the tube | Guide the ion to that route position |
| Click a colour node or press `1`–`4` | Toggle the red, blue, green, or purple field |
| `H` | Show an optional level-specific hint |
| `Space` | Pause or resume |
| `R` | Restart the expedition; retry after a failure |

The HUD pause button and the on-screen controls are also available by mouse or touch. Use **Settings** for master, music, and effects volume, mute toggles, and reduced motion. Audio starts only after browser interaction.

## Run in VS Code

1. Open this project folder in VS Code.
2. Open `index.html` in a browser. For predictable progress saving, serve the folder from a local HTTP origin using the **Live Server** VS Code extension and select **Go Live**.
3. Play in the browser tab. No package installation, build step, backend, or project runtime dependency is required.

Progress and audio preferences stay in that browser's local storage. Clearing the browser's site data resets them. Browser support is required for Canvas 2D, Web Audio, `localStorage`, and the HTML dialog element.

## Technologies

- HTML5 for the page, controls, dialogs, and Canvas.
- CSS3 for the responsive chromatic-jungle interface and transitions.
- Vanilla JavaScript for game state, physics, levels, progression, and input.
- HTML5 Canvas for the game scene and effects.
- Web Audio API for original synthesized music, ambience, and effects.

No external game engine, framework, audio library, or asset download is used.

## Project structure

```text
.
├── index.html   # Game interface and dialogs
├── style.css    # Responsive layout and visual styling
├── game.js      # Game systems, rendering, audio, and progression
├── README.md    # Setup, controls, and project overview
└── .gitignore   # Local editor, operating-system, and temporary files
```

## Suggested GitHub repository description

> A five-level 2D physics puzzle adventure through a chromatic jungle, built with HTML, CSS, vanilla JavaScript, Canvas, and Web Audio.
