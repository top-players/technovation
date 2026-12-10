async function initGamePage() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('game');

  const titleEl = document.getElementById('game-title');
  const descEl = document.getElementById('game-description');
  const frame = document.getElementById('game-frame');
  const stage = document.getElementById('game-stage');
  const loadingEl = document.getElementById('game-loading');
  const errorEl = document.getElementById('game-error');
  const errorMsgEl = document.getElementById('game-error-msg');
  const fullscreenBtn = document.getElementById('fullscreen-btn');

  function showError(message) {
    loadingEl.classList.add('hidden');
    errorMsgEl.textContent = message;
    errorEl.classList.remove('hidden');
  }

  if (!slug) {
    titleEl.textContent = 'Game Not Found';
    showError('No game was specified in the URL.');
    return;
  }

  try {
    const response = await fetch('data/games.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to load game catalog.');
    const games = await response.json();
    const game = games.find((g) => g.slug === slug);

    if (!game) {
      titleEl.textContent = 'Game Not Found';
      showError(`No game found for "${slug}".`);
      return;
    }

    document.title = `${game.title} — TECHNOVATION`;
    titleEl.textContent = game.title;
    descEl.textContent = game.description;

    const creditsList = document.getElementById('credits-list');
    if (creditsList) {
      creditsList.innerHTML = `
        <dt>Title</dt><dd>${game.title}</dd>
        <dt>Developer</dt><dd>Developed by ${game.developer}</dd>
        <dt>Class</dt><dd>${game.class}</dd>
      `;
    }

    const disclaimerEl = document.getElementById('game-disclaimer');
    if (disclaimerEl && game.inspiredBy) {
      disclaimerEl.classList.remove('hidden');
    }

    if (!game.entry) {
      showError('This game link has not been added yet.');
      return;
    }

    if (game.width && game.height) {
      frame.width = game.width;
      frame.height = game.height;
      stage.style.aspectRatio = `${game.width} / ${game.height}`;
    }

    const loadTimeout = setTimeout(() => {
      showError('The game took too long to load. Please try refreshing.');
    }, 15000);

    frame.addEventListener('load', () => {
      clearTimeout(loadTimeout);
      loadingEl.classList.add('hidden');
      fullscreenBtn.disabled = false;
      frame.focus();
    });

    frame.addEventListener('error', () => {
      clearTimeout(loadTimeout);
      showError('Failed to load the game frame.');
    });

    frame.src = game.entry;

    fullscreenBtn.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement) {
          await stage.requestFullscreen();
          fullscreenBtn.textContent = 'Exit Fullscreen';
        } else {
          await document.exitFullscreen();
          fullscreenBtn.textContent = 'Fullscreen';
        }
      } catch (err) {
        console.error('Fullscreen error:', err);
      }
    });

    document.addEventListener('fullscreenchange', () => {
      fullscreenBtn.textContent = document.fullscreenElement ? 'Exit Fullscreen' : 'Fullscreen';
    });
  } catch (err) {
    titleEl.textContent = 'Error';
    showError(err.message);
  }
}

document.addEventListener('DOMContentLoaded', initGamePage);
