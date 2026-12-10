# TECHNOVATION

A sleek, static-file browser gaming platform built with semantic HTML, CSS design tokens, and vanilla ES Modules — zero build step required.

**Founder & Lead Developer:** Daksh Kumar Saini (Class 12th, C-1)

## Folder Structure

```text
.
├── index.html                        # Home page: unified intro, navbar (Games + Intro), hero, spotlight carousel, search/filter grid, About & Developer Credits, footer
├── game.html                         # Immersive theater player: controls bar, controls guide, credits & recommended games
├── README.md                         # Setup, customization & deployment guide
├── data/
│   ├── games.json                    # Game catalog metadata (required + optional fields)
│   └── site.json                     # Platform description, developer credit card, skills, links & disclaimer
├── styles/
│   └── main.css                      # Design tokens, glassmorphism, animations, responsive breakpoints & reduced motion
├── scripts/
│   ├── hooks.js                      # Documented extension hooks (accounts, ads, leaderboard, analytics)
│   ├── ui.js                         # Shared UI helpers, site/catalog fetchers, scroll progress, page transitions, card builder & 3D tilt
│   ├── intro.js                      # Unified once-per-session intro overlay with Skip & Replay support
│   ├── home.js                       # Hero particles, spotlight carousel, live search/filter/sort & About/Developer Credits renderer
│   └── game.js                       # Game loader, theater/fullscreen/restart/mute controls & 404/retry handling
└── games/
    ├── super-mario/
    │   └── thumbnail.svg             # Super Mario-inspired platformer thumbnail
    ├── highway-runner/
    │   └── thumbnail.svg             # Highway Runner thumbnail
    ├── handcam-table-tennis/         # Reserved folder for Handcam Table Tennis assets
    └── handcam-devil-surviour/       # Reserved folder for Handcam Devil Surviour assets
```

## Running Locally

Because `fetch('data/games.json')`, `fetch('data/site.json')`, and ES Modules require HTTP(S) (opening via `file://` triggers a warning banner), serve the folder with any static HTTP server:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Adding a New Game

1. Place local game files (if self-hosted) inside `games/<your-game-slug>/index.html` and add a `thumbnail.svg` (or `.png`/`.webp`).
2. Add an entry to `data/games.json`:

```json
{
  "title": "My New Game",
  "slug": "my-new-game",
  "description": "Short description of the gameplay.",
  "thumbnail": "games/my-new-game/thumbnail.svg",
  "entry": "games/my-new-game/index.html",
  "width": 800,
  "height": 600,
  "category": "Arcade",
  "tags": ["Action", "Keyboard"],
  "featured": false,
  "accentColor": "#22d3ee",
  "addedOn": "2026-12-10",
  "controls": [
    { "key": "Arrow Keys", "action": "Move" },
    { "key": "Space", "action": "Action" }
  ],
  "credits": [
    { "role": "Developer", "name": "Student Name" },
    { "role": "Class", "name": "Class X-A" }
  ],
  "disclaimer": null
}
```

All fields after `height` are optional; the UI renders cleanly if any optional field is omitted.

## Editing Platform & Developer Credits (`data/site.json`)

Edit `data/site.json` to update the About section without touching HTML:
- `platformDescription`: Two-line summary shown at the top of `#about`.
- `developer`: `initials`, optional `avatar` image path, `name`, `role`, `class`, `bio`, `skills` array, and `links` (`github`, `linkedin`, `email` — empty links are hidden automatically).
- `builtWith`, `studentNote`, and `disclaimer`: Rendered at the bottom of `#about`.

## Extension Hooks

Future integrations plug into `scripts/hooks.js` (`window.TechnovationHooks`) and dedicated DOM slots (`data-hook="accounts"`, `"ads"`, `"leaderboard"`, `"analytics"`).

## Deploying

Deploy the root directory directly to **GitHub Pages**, **Netlify**, **Vercel**, or **Cloudflare Pages** with no build command.

> **Note for Unity WebGL / Godot 4 threaded builds:** Configure your hosting provider to return:
> - `Cross-Origin-Opener-Policy: same-origin`
> - `Cross-Origin-Embedder-Policy: require-corp`
