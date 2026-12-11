import { emitHook } from './hooks.js';
import { playSfx } from './sfx.js';
import {
  buildGameCard,
  fetchCatalog,
  fetchSiteConfig,
  getGameCredits,
  initGlobalUI,
  recordRecentGame
} from './ui.js';

function renderControlsGuide(game) {
  const guide = document.getElementById('controls-guide');
  if (!guide) return;

  const controls =
    Array.isArray(game.controls) && game.controls.length > 0
      ? game.controls
      : [
          { key: 'Arrow Keys / WASD', action: 'Move / Navigate' },
          { key: 'Space / Enter', action: 'Primary Action' },
          { key: 'Mouse / Touch', action: 'Interact' }
        ];

  guide.innerHTML = '';
  for (const item of controls) {
    const li = document.createElement('li');
    const actionSpan = document.createElement('span');
    actionSpan.textContent = item.action;
    const keySpan = document.createElement('kbd');
    keySpan.className = 'keycap';
    keySpan.textContent = item.key;
    li.append(actionSpan, keySpan);
    guide.appendChild(li);
  }
}

function renderCredits(game) {
  const list = document.getElementById('credits-list');
  const disclaimerEl = document.getElementById('game-disclaimer');
  if (!list) return;

  const credits = getGameCredits(game);
  list.innerHTML = '';

  const appendPair = (term, val) => {
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.textContent = val;
    list.append(dt, dd);
  };

  appendPair('Title', game.title);
  if (credits.length > 0) {
    for (const c of credits) {
      appendPair(c.role, c.role.toLowerCase() === 'developer' ? `Developed by ${c.name}` : c.name);
    }
  } else {
    appendPair('Developer', 'Pending');
  }
  if (game.addedOn) {
    appendPair('Added', game.addedOn);
  }

  const disclaimerText =
    game.disclaimer ||
    (game.inspiredBy === 'Super Mario'
      ? 'Super Mario is a trademark of Nintendo. This is an independent student project inspired by its style and is not affiliated with or endorsed by Nintendo.'
      : null);

  if (disclaimerEl && disclaimerText) {
    disclaimerEl.textContent = disclaimerText;
    disclaimerEl.classList.remove('hidden');
  }
}

function renderRecommended(games, currentSlug) {
  const grid = document.getElementById('recommended-grid');
  if (!grid) return;

  const others = games.filter((g) => g.slug !== currentSlug).slice(0, 3);
  grid.innerHTML = '';
  for (const game of others) {
    grid.appendChild(buildGameCard(game));
  }
}

async function initGamePage() {
  initGlobalUI();
  emitHook('platform:ready', { page: 'game' });

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('game');

  const titleEl = document.getElementById('game-title');
  const catPill = document.getElementById('game-category-pill');
  const descEl = document.getElementById('game-description');
  const tagsEl = document.getElementById('game-tags');
  const frame = document.getElementById('game-frame');
  const stage = document.getElementById('game-stage');
  const loadingEl = document.getElementById('game-loading');
  const errorEl = document.getElementById('game-error');
  const errorTitleEl = document.getElementById('game-error-title');
  const errorMsgEl = document.getElementById('game-error-msg');
  const retryBtn = document.getElementById('retry-btn');
  const restartBtn = document.getElementById('restart-btn');
  const muteBtn = document.getElementById('mute-btn');
  const muteHint = document.getElementById('mute-hint');
  const theaterBtn = document.getElementById('theater-btn');
  const fullscreenBtn = document.getElementById('fullscreen-btn');

  function showError(title, message, canRetry = false) {
    loadingEl.classList.add('hidden');
    errorTitleEl.textContent = title;
    errorMsgEl.textContent = message;
    retryBtn.classList.toggle('hidden', !canRetry);
    errorEl.classList.remove('hidden');
  }

  if (!slug) {
    titleEl.textContent = '404 — Game Not Found';
    showError('No Game Selected', 'No game identifier was provided in the URL.', false);
    return;
  }

  try {
    const [games, site] = await Promise.all([fetchCatalog(), fetchSiteConfig()]);
    const footerCopyEl = document.getElementById('footer-copy');
    if (footerCopyEl && site.developer?.name) {
      const clsSuffix = site.developer.class ? ` (${site.developer.class})` : '';
      footerCopyEl.innerHTML = `&copy; 2026 ${site.platformName || 'TECHNOVATION'} &middot; Platform by ${site.developer.name}${clsSuffix}`;
    }
    const game = games.find((g) => g.slug === slug);

    if (!game) {
      titleEl.textContent = '404 — Game Not Found';
      showError('Game Not Found', `We could not find a game matching "${slug}".`, false);
      renderRecommended(games, '');
      return;
    }

    document.title = `${game.title} — TECHNOVATION`;
    titleEl.textContent = game.title;
    descEl.textContent = game.description || '';

    if (game.category) {
      catPill.textContent = game.category;
      catPill.classList.remove('hidden');
    }

    if (Array.isArray(game.tags) && tagsEl) {
      tagsEl.innerHTML = '';
      for (const tag of game.tags) {
        const span = document.createElement('span');
        span.className = 'tag-pill';
        span.textContent = tag;
        tagsEl.appendChild(span);
      }
    }

    if (game.width && game.height) {
      frame.width = game.width;
      frame.height = game.height;
      stage.style.aspectRatio = `${game.width} / ${game.height}`;
    }

    renderControlsGuide(game);
    renderCredits(game);
    renderRecommended(games, game.slug);

    if (!game.entry) {
      showError('Coming Soon', `${game.title} has not been linked to a playable build yet.`, false);
      return;
    }

    let loadTimeout = 0;

    const loadFrame = () => {
      clearTimeout(loadTimeout);
      errorEl.classList.add('hidden');
      loadingEl.classList.remove('hidden');
      restartBtn.disabled = true;
      muteBtn.disabled = true;
      fullscreenBtn.disabled = true;

      loadTimeout = setTimeout(() => {
        emitHook('game:error', { slug: game.slug, reason: 'timeout' });
        showError('Loading Timed Out', 'The game took too long to respond. Check your connection and retry.', true);
      }, 15000);

      frame.src = game.entry;
    };

    frame.addEventListener('load', () => {
      clearTimeout(loadTimeout);
      loadingEl.classList.add('hidden');
      restartBtn.disabled = false;
      muteBtn.disabled = false;
      fullscreenBtn.disabled = false;
      recordRecentGame(game.slug);
      playSfx('launch');
      frame.focus();
      emitHook('game:launch', { slug: game.slug, title: game.title });
    });

    frame.addEventListener('error', () => {
      clearTimeout(loadTimeout);
      emitHook('game:error', { slug: game.slug, reason: 'iframe_error' });
      showError('Load Failed', 'Unable to load the game frame.', true);
    });

    stage.addEventListener('click', () => {
      frame.focus();
    });

    retryBtn.addEventListener('click', loadFrame);
    restartBtn.addEventListener('click', loadFrame);

    let muted = false;
    muteBtn.addEventListener('click', () => {
      muted = !muted;
      muteBtn.setAttribute('aria-pressed', String(muted));
      muteBtn.textContent = muted ? 'Unmute' : 'Mute';
      try {
        frame.contentWindow?.postMessage({ type: 'technovation:mute', muted }, '*');
        // Mute any same-origin audio/video elements if accessible
        const doc = frame.contentDocument;
        if (doc) {
          doc.querySelectorAll('audio, video').forEach((media) => {
            media.muted = muted;
          });
        } else if (muteHint) {
          muteHint.textContent = 'Note: External cross-origin games control audio inside their own window.';
          muteHint.classList.remove('hidden');
        }
      } catch {
        if (muteHint) {
          muteHint.textContent = 'Note: External cross-origin games control audio inside their own window.';
          muteHint.classList.remove('hidden');
        }
      }
      frame.focus();
    });

    theaterBtn.addEventListener('click', () => {
      const active = document.body.classList.toggle('theater-mode');
      theaterBtn.setAttribute('aria-pressed', String(active));
      theaterBtn.textContent = active ? 'Exit Theater' : 'Theater Mode';
      frame.focus();
    });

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
      frame.focus();
    });

    document.addEventListener('fullscreenchange', () => {
      fullscreenBtn.textContent = document.fullscreenElement ? 'Exit Fullscreen' : 'Fullscreen';
    });

    loadFrame();
  } catch (err) {
    titleEl.textContent = 'Catalog Error';
    showError('Could Not Load Catalog', err.message, true);
  }
}

document.addEventListener('DOMContentLoaded', initGamePage);
