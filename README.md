# ArcadeHub

A lightweight, static-file web gaming platform built with plain HTML, CSS, and JavaScript.

## Folder Structure

```text
.
├── index.html          # Home page (game grid + about section)
├── game.html           # Game player page (iframe + fullscreen + loading/error states)
├── data/
│   └── games.json      # Game catalog metadata
├── styles/
│   └── main.css        # Responsive styles and accessible focus states
├── scripts/
│   ├── home.js         # Renders game cards from data/games.json
│   └── game.js         # Loads selected game, handles fullscreen & errors
└── games/
    ├── neon-snake/     # HTML5 Canvas game + thumbnail.svg
    ├── brick-breaker/  # HTML5 Canvas game + thumbnail.svg
    └── space-dodger/   # HTML5 Canvas game + thumbnail.svg
```

## Running Locally

Because `fetch('data/games.json')` requires HTTP(S), serve the folder with any static file server:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Adding a New Game

1. Place the game's files in a new folder under `games/<your-game-slug>/` (e.g. `games/my-game/index.html`).
2. Add an entry to `data/games.json`:

```json
{
  "title": "My Game",
  "slug": "my-game",
  "description": "Short description of your game.",
  "thumbnail": "games/my-game/thumbnail.svg",
  "entry": "games/my-game/index.html",
  "width": 800,
  "height": 600
}
```

## Deploying

Deploy the entire directory to any static hosting provider (GitHub Pages, Netlify, Vercel, Cloudflare Pages, or an S3/Nginx bucket).

> **Note for Unity WebGL / Godot 4 exports:** If you add a game that uses `SharedArrayBuffer` or threads, your hosting provider must send:
> - `Cross-Origin-Opener-Policy: same-origin`
> - `Cross-Origin-Embedder-Policy: require-corp`
