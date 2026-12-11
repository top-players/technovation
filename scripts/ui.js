import { isSfxEnabled, playSfx, setSfxEnabled } from './sfx.js';

const FAV_KEY = 'technovation_favorites';
const RECENT_KEY = 'technovation_recent_games';

export function getFavorites() {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(slug) {
  const favs = new Set(getFavorites());
  const added = !favs.has(slug);
  if (added) favs.add(slug);
  else favs.delete(slug);
  localStorage.setItem(FAV_KEY, JSON.stringify([...favs]));
  return added;
}

export function getRecentGames() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function recordRecentGame(slug) {
  if (!slug) return;
  const list = getRecentGames().filter((s) => s !== slug);
  list.unshift(slug);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 4)));
}

export function clearRecentGames() {
  localStorage.removeItem(RECENT_KEY);
}

export const PLACEHOLDER_THUMB =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">' +
      '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#131b35"/><stop offset="100%" stop-color="#090d1b"/>' +
      '</linearGradient></defs>' +
      '<rect width="640" height="360" fill="url(#bg)"/>' +
      '<circle cx="320" cy="155" r="36" fill="none" stroke="#22d3ee" stroke-width="4" opacity="0.7"/>' +
      '<polygon points="310,138 342,155 310,172" fill="#8b5cf6"/>' +
      '<text x="320" y="232" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="22" font-weight="600" text-anchor="middle">Preview Coming Soon</text>' +
      '</svg>'
  );

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const SITE_FALLBACK = {
  platformName: 'TECHNOVATION',
  platformDescription:
    'TECHNOVATION is a curated, static-file web gaming platform built for instant browser play across arcade, racing, and hand-tracking experiences.',
  developer: {
    initials: 'DS',
    avatar: '',
    name: 'Daksh Kumar Saini',
    role: 'Founder & Lead Developer, TECHNOVATION Platform',
    class: 'Class 12th, C-1',
    bio: 'Passionate student developer focused on building fast, accessible web experiences and interactive browser interfaces.',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'Game Development', 'UI/UX'],
    links: { github: '', linkedin: '', email: '' }
  },
  builtWith: ['HTML5', 'CSS3', 'Vanilla JS', 'Canvas'],
  studentNote: 'Student projects built for instant browser play.',
  disclaimer:
    'Super Mario is a trademark of Nintendo. This is an independent student project inspired by its style and is not affiliated with or endorsed by Nintendo.'
};

export async function fetchSiteConfig() {
  if (window.location.protocol === 'file:') {
    return SITE_FALLBACK;
  }
  try {
    const res = await fetch('data/site.json', { cache: 'no-store' });
    if (!res.ok) return SITE_FALLBACK;
    const data = await res.json();
    return {
      ...SITE_FALLBACK,
      ...data,
      developer: {
        ...SITE_FALLBACK.developer,
        ...(data.developer || {}),
        links: {
          ...SITE_FALLBACK.developer.links,
          ...(data.developer?.links || {})
        }
      }
    };
  } catch {
    return SITE_FALLBACK;
  }
}

export async function fetchCatalog() {
  if (window.location.protocol === 'file:') {
    throw new Error('Opened via file://. Start a local HTTP server (e.g., python -m http.server 8080).');
  }
  const res = await fetch('data/games.json', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch catalog (HTTP ${res.status}).`);
  }
  const data = await res.json();
  if (!Array.isArray(data)) {
    throw new Error('Invalid games.json format: expected an array.');
  }
  return data;
}

/**
 * Normalizes credits from either the new `credits` array or legacy `developer`/`class` fields.
 */
export function getGameCredits(game) {
  if (Array.isArray(game.credits) && game.credits.length > 0) {
    return game.credits.filter((c) => c && c.name);
  }
  const list = [];
  if (game.developer) list.push({ role: 'Developer', name: game.developer });
  if (game.class) list.push({ role: 'Class', name: game.class });
  return list;
}

export function formatCreditLine(game) {
  const credits = getGameCredits(game);
  const dev = credits.find((c) => c.role.toLowerCase() === 'developer') || credits[0];
  const cls = credits.find((c) => c.role.toLowerCase() === 'class');
  if (!dev) return 'Developer info pending';
  return cls ? `Developed by ${dev.name}, ${cls.name}` : `Developed by ${dev.name}`;
}

export function initThemeToggle() {
  const THEME_KEY = 'technovation_theme';
  const btn = document.getElementById('theme-toggle');
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const labels = { light: 'Light', dark: 'Dark', auto: 'Auto' };

  const applyTheme = (mode) => {
    const resolved = mode === 'auto' ? (mediaQuery.matches ? 'dark' : 'light') : mode;
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-mode', mode);
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'dark' ? '#070913' : '#f7f8fc');
    }
    if (btn) {
      btn.textContent = mode === 'auto' ? `Auto (${resolved === 'dark' ? 'Dark' : 'Light'})` : labels[mode];
      btn.setAttribute('aria-label', `Theme: ${mode}. Click to switch theme.`);
      btn.setAttribute('title', `Theme mode: ${mode} (click to cycle Light / Dark / Auto)`);
    }
  };

  let currentMode = localStorage.getItem(THEME_KEY) || 'dark';
  if (!['light', 'dark', 'auto'].includes(currentMode)) currentMode = 'dark';
  applyTheme(currentMode);

  mediaQuery.addEventListener('change', () => {
    if (currentMode === 'auto') applyTheme('auto');
  });

  if (btn) {
    const order = ['light', 'dark', 'auto'];
    btn.addEventListener('click', () => {
      currentMode = order[(order.indexOf(currentMode) + 1) % order.length];
      localStorage.setItem(THEME_KEY, currentMode);
      applyTheme(currentMode);
    });
  }
}

export function initSfxToggle() {
  const btn = document.getElementById('sfx-toggle');
  if (!btn) return;
  const sync = () => {
    const on = isSfxEnabled();
    btn.textContent = on ? 'SFX: On' : 'SFX: Off';
    btn.setAttribute('aria-pressed', String(on));
  };
  sync();
  btn.addEventListener('click', () => {
    const next = !isSfxEnabled();
    setSfxEnabled(next);
    sync();
    if (next) playSfx('favorite');
  });
}

export function initGlobalUI() {
  initThemeToggle();
  initSfxToggle();

  // Smooth page enter transition
  requestAnimationFrame(() => {
    document.body.classList.remove('page-entering');
  });

  // Scroll progress, sticky header blur, and subtle Apple-style hero parallax
  const progressBar = document.getElementById('scroll-progress-bar');
  const header = document.getElementById('site-header');
  const heroCopy = document.querySelector('.hero-copy');
  const heroCanvas = document.getElementById('hero-canvas');
  const reduceMotion = prefersReducedMotion();
  let ticking = false;

  const updateScroll = () => {
    ticking = false;
    const scrollTop = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', scrollTop > 16);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (!reduceMotion && scrollTop < 520) {
      if (heroCopy) heroCopy.style.transform = `translate3d(0, ${(scrollTop * 0.08).toFixed(1)}px, 0)`;
      if (heroCanvas) heroCanvas.style.transform = `translate3d(0, ${(scrollTop * 0.14).toFixed(1)}px, 0)`;
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    },
    { passive: true }
  );
  updateScroll();

  // Smooth page exit transitions for same-origin page links
  if (!prefersReducedMotion()) {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('http') ||
        link.target === '_blank' ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey
      ) {
        return;
      }
      e.preventDefault();
      document.body.classList.add('page-leaving');
      setTimeout(() => {
        window.location.href = href;
      }, 180);
    });
  }
}

/**
 * Attaches GPU-friendly 3D tilt hover effect on fine-pointer devices.
 */
export function attachTiltEffect(card) {
  if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
}

export function buildGameCard(game, { reveal = false, onFavoriteChange = null } = {}) {
  const card = document.createElement('article');
  card.className = reveal ? 'game-card reveal-pending' : 'game-card';
  card.setAttribute('role', 'listitem');
  if (game.accentColor) {
    card.style.setProperty('--card-accent', game.accentColor);
  }

  const gameUrl = `game.html?game=${encodeURIComponent(game.slug)}`;

  const thumbWrap = document.createElement('div');
  thumbWrap.className = 'game-thumb-wrap';

  const img = document.createElement('img');
  img.className = 'game-thumb';
  img.src = game.thumbnail || PLACEHOLDER_THUMB;
  img.alt = `${game.title} thumbnail`;
  img.loading = 'lazy';
  img.onerror = () => {
    img.src = PLACEHOLDER_THUMB;
  };

  const favBtn = document.createElement('button');
  const isFav = getFavorites().includes(game.slug);
  favBtn.type = 'button';
  favBtn.className = `game-fav-btn${isFav ? ' active' : ''}`;
  favBtn.setAttribute('aria-pressed', String(isFav));
  favBtn.setAttribute('aria-label', `${isFav ? 'Remove' : 'Add'} ${game.title} to favorites`);
  favBtn.title = isFav ? 'Remove from favorites' : 'Add to favorites';
  favBtn.textContent = isFav ? '♥' : '♡';
  favBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleFavorite(game.slug);
    favBtn.classList.toggle('active', added);
    favBtn.setAttribute('aria-pressed', String(added));
    favBtn.setAttribute('aria-label', `${added ? 'Remove' : 'Add'} ${game.title} to favorites`);
    favBtn.title = added ? 'Remove from favorites' : 'Add to favorites';
    favBtn.textContent = added ? '♥' : '♡';
    playSfx('favorite');
    if (onFavoriteChange) onFavoriteChange(game.slug, added);
  });

  const statusPill = document.createElement('span');
  const isPlayable = Boolean(game.entry);
  statusPill.className = `game-status-pill${isPlayable ? ' playable' : ''}`;
  statusPill.textContent = isPlayable ? 'Playable' : 'Coming Soon';

  const overlay = document.createElement('div');
  overlay.className = 'game-play-overlay';
  const overlayBtn = document.createElement('a');
  overlayBtn.className = 'btn btn-primary btn-sm';
  overlayBtn.href = gameUrl;
  overlayBtn.textContent = isPlayable ? 'Play Now' : 'View Details';
  overlayBtn.setAttribute('aria-label', `${isPlayable ? 'Play' : 'View'} ${game.title}`);
  overlayBtn.addEventListener('click', () => playSfx('launch'));
  overlay.appendChild(overlayBtn);

  thumbWrap.append(img, favBtn, statusPill, overlay);

  const body = document.createElement('div');
  body.className = 'game-card-body';

  const topRow = document.createElement('div');
  topRow.className = 'game-card-top';

  const title = document.createElement('h3');
  title.className = 'game-card-title';
  title.textContent = game.title;
  topRow.appendChild(title);

  if (game.category) {
    const cat = document.createElement('span');
    cat.className = 'game-category-badge';
    cat.textContent = game.category;
    topRow.appendChild(cat);
  }

  const credit = document.createElement('p');
  credit.className = 'game-card-credit';
  credit.textContent = formatCreditLine(game);

  const desc = document.createElement('p');
  desc.className = 'game-card-desc';
  desc.textContent = game.description || 'No description available.';

  body.append(topRow, credit, desc);

  if (Array.isArray(game.tags) && game.tags.length > 0) {
    const tagsEl = document.createElement('div');
    tagsEl.className = 'game-tags';
    for (const tag of game.tags.slice(0, 3)) {
      const span = document.createElement('span');
      span.className = 'tag-pill';
      span.textContent = tag;
      tagsEl.appendChild(span);
    }
    body.appendChild(tagsEl);
  }

  const actions = document.createElement('div');
  actions.className = 'game-card-actions';
  const playLink = document.createElement('a');
  playLink.className = 'btn btn-primary btn-sm';
  playLink.style.width = '100%';
  playLink.href = gameUrl;
  playLink.textContent = isPlayable ? 'Play Now' : 'Coming Soon';
  playLink.addEventListener('click', () => playSfx('launch'));
  actions.appendChild(playLink);

  body.appendChild(actions);
  card.append(thumbWrap, body);
  attachTiltEffect(card);

  return card;
}
