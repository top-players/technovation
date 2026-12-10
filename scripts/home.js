const PLACEHOLDER_THUMB =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#1e293b"/><text x="320" y="188" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="24" text-anchor="middle">No Thumbnail</text></svg>'
  );

async function loadGames() {
  const grid = document.getElementById('games-grid');
  try {
    const response = await fetch('data/games.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to load games list.');
    const games = await response.json();

    if (!Array.isArray(games) || games.length === 0) {
      grid.innerHTML = '<p class="status-message">No games available yet.</p>';
      return;
    }

    grid.innerHTML = '';
    for (const game of games) {
      const card = document.createElement('article');
      card.className = 'game-card';
      card.setAttribute('role', 'listitem');

      const img = document.createElement('img');
      img.className = 'game-thumb';
      img.src = game.thumbnail || PLACEHOLDER_THUMB;
      img.alt = `${game.title} thumbnail`;
      img.loading = 'lazy';
      img.onerror = () => {
        img.src = PLACEHOLDER_THUMB;
      };

      const body = document.createElement('div');
      body.className = 'game-card-body';

      const title = document.createElement('h3');
      title.className = 'game-card-title';
      title.textContent = game.title;

      const credit = document.createElement('p');
      credit.className = 'game-card-credit';
      credit.textContent = `Developed by ${game.developer}, ${game.class}`;

      const desc = document.createElement('p');
      desc.className = 'game-card-desc';
      desc.textContent = game.description;

      const playLink = document.createElement('a');
      playLink.className = 'btn btn-primary';
      playLink.href = `game.html?game=${encodeURIComponent(game.slug)}`;
      playLink.textContent = 'Play';

      body.append(title, credit, desc, playLink);
      card.append(img, body);
      grid.appendChild(card);
    }

    const aboutCredits = document.getElementById('about-credits');
    if (aboutCredits) {
      aboutCredits.innerHTML = '';
      for (const game of games) {
        const li = document.createElement('li');
        li.textContent = `${game.title}: Developed by ${game.developer}, ${game.class}`;
        aboutCredits.appendChild(li);
      }
    }
  } catch (err) {
    grid.innerHTML = `<p class="status-message" role="alert">Could not load games: ${err.message}</p>`;
  }
}

function initIntroOverlay() {
  const overlay = document.getElementById('intro-overlay');
  const skipBtn = document.getElementById('skip-intro-btn');
  if (!overlay) return;

  if (sessionStorage.getItem('technovation_intro_seen') === '1') {
    return;
  }

  overlay.classList.remove('hidden');

  const dismiss = () => {
    sessionStorage.setItem('technovation_intro_seen', '1');
    overlay.classList.add('intro-fade-out');
    setTimeout(() => overlay.classList.add('hidden'), 400);
  };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const autoTimer = setTimeout(dismiss, prefersReduced ? 1000 : 2500);

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      clearTimeout(autoTimer);
      dismiss();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initIntroOverlay();
  loadGames();
});
