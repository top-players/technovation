import { emitHook } from './hooks.js';
import { initIntro } from './intro.js';
import { playSfx } from './sfx.js';
import {
  PLACEHOLDER_THUMB,
  attachTiltEffect,
  buildGameCard,
  clearRecentGames,
  fetchCatalog,
  fetchSiteConfig,
  getFavorites,
  getGameCredits,
  getRecentGames,
  initGlobalUI,
  prefersReducedMotion
} from './ui.js';

function initHeroParticles() {
  const canvas = document.getElementById('hero-canvas');
  const hero = canvas?.closest('.hero');
  if (!canvas || !hero || prefersReducedMotion()) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let active = true;
  let animId = 0;
  let w = 0;
  let h = 0;

  const nodes = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.5 + Math.random() * 2,
    vx: (Math.random() - 0.5) * 0.0005,
    vy: (Math.random() - 0.5) * 0.0005
  }));

  const resize = () => {
    w = canvas.width = hero.clientWidth;
    h = canvas.height = hero.clientHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const observer = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (active && !animId) loop();
  });
  observer.observe(hero);

  function loop() {
    if (!active) {
      animId = 0;
      return;
    }
    ctx.clearRect(0, 0, w, h);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const dotFill = isDark ? 'rgba(94, 234, 212, 0.55)' : 'rgba(79, 70, 229, 0.35)';
    const linePrefix = isDark ? 'rgba(99, 102, 241,' : 'rgba(13, 148, 136,';
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x = (a.x + a.vx + 1) % 1;
      a.y = (a.y + a.vy + 1) % 1;
      const ax = a.x * w;
      const ay = a.y * h;
      ctx.fillStyle = dotFill;
      ctx.beginPath();
      ctx.arc(ax, ay, a.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = ax - b.x * w;
        const dy = ay - b.y * h;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          ctx.strokeStyle = `${linePrefix} ${(1 - dist / 130) * (isDark ? 0.28 : 0.2)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(b.x * w, b.y * h);
          ctx.stroke();
        }
      }
    }
    animId = requestAnimationFrame(loop);
  }
  loop();
}

function initSpotlight(games) {
  const track = document.getElementById('spotlight-track');
  const dotsWrap = document.getElementById('spotlight-dots');
  const prevBtn = document.getElementById('spotlight-prev');
  const nextBtn = document.getElementById('spotlight-next');
  const spotlight = track?.closest('.spotlight');
  const heroCta = document.getElementById('hero-play-cta');

  const featured = games.filter((g) => g.featured);
  const slides = featured.length > 0 ? featured : games.slice(0, 2);
  if (!track || slides.length === 0) return;

  if (heroCta) {
    const firstPlayable = slides.find((g) => g.entry) || slides[0];
    if (firstPlayable) {
      heroCta.href = `game.html?game=${encodeURIComponent(firstPlayable.slug)}`;
      heroCta.textContent = `Play ${firstPlayable.title}`;
    }
  }

  track.innerHTML = '';
  dotsWrap.innerHTML = '';

  slides.forEach((game, idx) => {
    const slide = document.createElement('div');
    slide.className = 'spotlight-slide';

    const media = document.createElement('div');
    media.className = 'spotlight-media';
    const img = document.createElement('img');
    img.src = game.banner || game.thumbnail || PLACEHOLDER_THUMB;
    img.alt = `${game.title} spotlight banner`;
    img.loading = idx === 0 ? 'eager' : 'lazy';
    img.onerror = () => {
      img.src = PLACEHOLDER_THUMB;
    };

    const tag = document.createElement('span');
    tag.className = 'spotlight-tag';
    tag.textContent = game.category ? `Featured · ${game.category}` : 'Featured';
    media.append(img, tag);

    const body = document.createElement('div');
    body.className = 'spotlight-body';

    const textWrap = document.createElement('div');
    const title = document.createElement('h3');
    title.className = 'spotlight-title';
    title.textContent = game.title;
    const meta = document.createElement('p');
    meta.className = 'spotlight-meta';
    const dev = getGameCredits(game).find((c) => c.role.toLowerCase() === 'developer');
    meta.textContent = dev ? `Developed by ${dev.name}` : 'Student Showcase';
    textWrap.append(title, meta);

    const playBtn = document.createElement('a');
    playBtn.className = 'btn btn-primary btn-sm';
    playBtn.href = `game.html?game=${encodeURIComponent(game.slug)}`;
    playBtn.textContent = game.entry ? 'Launch' : 'Preview';

    body.append(textWrap, playBtn);
    slide.append(media, body);
    track.appendChild(slide);

    const dot = document.createElement('button');
    dot.className = 'spotlight-dot';
    dot.type = 'button';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Show ${game.title}`);
    dot.addEventListener('click', () => goTo(idx));
    dotsWrap.appendChild(dot);
  });

  let current = 0;
  let paused = false;

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    Array.from(dotsWrap.children).forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-selected', String(i === current));
    });
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));

  // Swipe support
  let startX = 0;
  spotlight?.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
  });
  spotlight?.addEventListener('pointerup', (e) => {
    const diff = e.clientX - startX;
    if (Math.abs(diff) > 40) {
      goTo(diff < 0 ? current + 1 : current - 1);
    }
  });

  spotlight?.addEventListener('mouseenter', () => {
    paused = true;
  });
  spotlight?.addEventListener('mouseleave', () => {
    paused = false;
  });
  spotlight?.addEventListener('focusin', () => {
    paused = true;
  });
  spotlight?.addEventListener('focusout', () => {
    paused = false;
  });

  goTo(0);
  if (slides.length > 1 && !prefersReducedMotion()) {
    setInterval(() => {
      if (!paused) goTo(current + 1);
    }, 5000);
  }
}

function animateCounters(games) {
  const uniqueCategories = new Set(games.map((g) => g.category).filter(Boolean));
  const uniqueCreators = new Set(
    games
      .flatMap((g) => getGameCredits(g))
      .filter((c) => c.role.toLowerCase() === 'developer')
      .map((c) => c.name)
  );

  const targets = {
    games: games.length,
    playable: games.filter((g) => Boolean(g.entry)).length,
    categories: uniqueCategories.size,
    creators: uniqueCreators.size
  };

  document.querySelectorAll('[data-counter]').forEach((el) => {
    const key = el.getAttribute('data-counter');
    const target = targets[key] ?? 0;
    if (prefersReducedMotion()) {
      el.textContent = String(target);
      return;
    }
    const start = performance.now();
    const duration = 750;
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      el.textContent = String(Math.round(target * progress));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

const SOCIAL_ICONS = {
  github: {
    label: 'GitHub',
    svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5A12 12 0 0 0 8.2 23.9c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z"/></svg>'
  },
  linkedin: {
    label: 'LinkedIn',
    svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm7 0h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4.1 0 4.8 2.7 4.8 6.2V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21h-4V9z"/></svg>'
  },
  email: {
    label: 'Email',
    svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5zm2 0v.5l8 5.3 8-5.3V5H4zm16 2.9-7.4 4.9a1 1 0 0 1-1.2 0L4 7.9V19h16V7.9z"/></svg>'
  }
};

function renderAboutSection(site, games) {
  const descEl = document.getElementById('about-platform-desc');
  const devWrap = document.getElementById('developer-credit-card');
  const creditsGrid = document.getElementById('credits-cards-grid');
  const builtStrip = document.getElementById('built-with-strip');
  const studentNoteEl = document.getElementById('about-student-note');
  const disclaimerEl = document.getElementById('about-disclaimer');
  const footerCopyEl = document.getElementById('footer-copy');

  const dev = site.developer || {};
  if (descEl && site.platformDescription) {
    descEl.textContent = site.platformDescription;
  }
  if (studentNoteEl && site.studentNote) {
    studentNoteEl.textContent = site.studentNote;
  }
  if (disclaimerEl && site.disclaimer) {
    disclaimerEl.textContent = site.disclaimer;
  }
  if (footerCopyEl && dev.name) {
    const clsSuffix = dev.class ? ` (${dev.class})` : '';
    footerCopyEl.innerHTML = `&copy; 2026 ${site.platformName || 'TECHNOVATION'} &middot; Platform by ${dev.name}${clsSuffix}`;
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending');
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  if (devWrap) {
    const card = document.createElement('article');
    card.className = 'dev-card';

    const inner = document.createElement('div');
    inner.className = 'dev-card-inner';

    const ring = document.createElement('div');
    ring.className = 'dev-avatar-ring';
    const avatar = document.createElement('div');
    avatar.className = 'dev-avatar';
    if (dev.avatar) {
      const img = document.createElement('img');
      img.src = dev.avatar;
      img.alt = `${dev.name || 'Developer'} portrait`;
      img.loading = 'lazy';
      avatar.appendChild(img);
    } else {
      avatar.textContent = dev.initials || 'DS';
      avatar.setAttribute('aria-hidden', 'true');
    }
    ring.appendChild(avatar);

    const info = document.createElement('div');
    const headerRow = document.createElement('div');
    headerRow.className = 'dev-header-row';
    const nameEl = document.createElement('h3');
    nameEl.className = 'dev-name';
    nameEl.textContent = dev.name || 'Daksh Kumar Saini';
    headerRow.appendChild(nameEl);

    if (dev.class) {
      const clsBadge = document.createElement('span');
      clsBadge.className = 'dev-class-badge';
      clsBadge.textContent = dev.class;
      headerRow.appendChild(clsBadge);
    }

    const roleEl = document.createElement('p');
    roleEl.className = 'dev-role';
    roleEl.textContent = dev.role || 'Founder & Lead Developer, TECHNOVATION Platform';

    const bioEl = document.createElement('p');
    bioEl.className = 'dev-bio';
    bioEl.textContent = dev.bio || '';

    info.append(headerRow, roleEl, bioEl);

    if (Array.isArray(dev.skills) && dev.skills.length > 0) {
      const skillsEl = document.createElement('div');
      skillsEl.className = 'dev-skills';
      for (const skill of dev.skills) {
        const chip = document.createElement('span');
        chip.className = 'skill-chip';
        chip.textContent = skill;
        skillsEl.appendChild(chip);
      }
      info.appendChild(skillsEl);
    }

    const links = dev.links || {};
    const validLinks = Object.entries(links).filter(([, url]) => Boolean(url && url.trim()));
    if (validLinks.length > 0) {
      const linksEl = document.createElement('div');
      linksEl.className = 'dev-links';
      for (const [key, url] of validLinks) {
        const meta = SOCIAL_ICONS[key];
        if (!meta) continue;
        const a = document.createElement('a');
        a.className = 'social-btn';
        a.href = key === 'email' && !url.startsWith('mailto:') ? `mailto:${url}` : url;
        if (key !== 'email') {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        a.innerHTML = `${meta.svg}<span>${meta.label}</span>`;
        linksEl.appendChild(a);
      }
      info.appendChild(linksEl);
    }

    inner.append(ring, info);
    card.appendChild(inner);
    attachTiltEffect(card);
    devWrap.innerHTML = '';
    devWrap.appendChild(card);

    if (prefersReducedMotion()) {
      devWrap.classList.remove('reveal-pending');
    } else {
      revealObserver.observe(devWrap);
    }
  }

  if (creditsGrid) {
    creditsGrid.innerHTML = '';
    games.forEach((game, idx) => {
      const credits = getGameCredits(game);
      const devCredit = credits.find((c) => c.role.toLowerCase() === 'developer');
      const clsCredit = credits.find((c) => c.role.toLowerCase() === 'class');

      const card = document.createElement('article');
      card.className = prefersReducedMotion() ? 'credit-card' : 'credit-card reveal-pending';
      if (!prefersReducedMotion()) {
        card.style.transitionDelay = `${Math.min(idx * 70, 280)}ms`;
        revealObserver.observe(card);
      }

      const role = document.createElement('p');
      role.className = 'credit-role';
      role.textContent = game.title;

      const name = document.createElement('h4');
      name.className = 'credit-name';
      name.textContent = devCredit ? devCredit.name : 'Creator Pending';

      const detail = document.createElement('p');
      detail.className = 'credit-detail';
      if (devCredit) {
        detail.textContent = clsCredit
          ? `Developer · ${clsCredit.name}`
          : 'Game Developer';
      } else {
        detail.textContent = 'Student contributor info pending';
      }

      card.append(role, name, detail);
      creditsGrid.appendChild(card);
    });
  }

  if (builtStrip) {
    const items = Array.isArray(site.builtWith) && site.builtWith.length > 0
      ? site.builtWith
      : ['HTML5', 'CSS3', 'Vanilla JS', 'Canvas'];
    builtStrip.innerHTML = '';
    const label = document.createElement('span');
    label.className = 'built-with-label';
    label.textContent = 'Built With:';
    const text = document.createElement('span');
    text.textContent = items.join(' · ');
    builtStrip.append(label, text);
  }
}

function initRecentlyPlayed(games) {
  const section = document.getElementById('recent-section');
  const grid = document.getElementById('recent-grid');
  const clearBtn = document.getElementById('clear-recent-btn');
  if (!section || !grid) return;

  const renderRecent = () => {
    const slugs = getRecentGames();
    const recentGames = slugs
      .map((slug) => games.find((g) => g.slug === slug))
      .filter(Boolean);

    if (recentGames.length === 0) {
      section.classList.add('hidden');
      grid.innerHTML = '';
      return;
    }

    section.classList.remove('hidden');
    grid.innerHTML = '';
    for (const game of recentGames) {
      grid.appendChild(buildGameCard(game));
    }
  };

  clearBtn?.addEventListener('click', () => {
    clearRecentGames();
    playSfx('click');
    renderRecent();
  });

  renderRecent();
}

function initCatalog(games) {
  const grid = document.getElementById('games-grid');
  const searchInput = document.getElementById('search-input');
  const chipsWrap = document.getElementById('filter-chips');
  const sortSelect = document.getElementById('sort-select');
  const countLabel = document.getElementById('results-count');

  const categories = ['All', 'Favorites', ...new Set(games.map((g) => g.category).filter(Boolean))];
  let activeCategory = 'All';
  let query = '';
  let sortBy = 'featured';

  chipsWrap.innerHTML = '';
  for (const cat of categories) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip${cat === 'All' ? ' active' : ''}`;
    btn.textContent = cat;
    btn.setAttribute('aria-pressed', String(cat === 'All'));
    btn.addEventListener('click', () => {
      activeCategory = cat;
      playSfx('click');
      Array.from(chipsWrap.children).forEach((c) => {
        const isCurrent = c.textContent === cat;
        c.classList.toggle('active', isCurrent);
        c.setAttribute('aria-pressed', String(isCurrent));
      });
      render();
    });
    chipsWrap.appendChild(btn);
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending');
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  function render() {
    const normalized = query.trim().toLowerCase();
    const favs = activeCategory === 'Favorites' ? new Set(getFavorites()) : null;
    let list = games.filter((g) => {
      const matchesCat =
        activeCategory === 'All' ||
        (activeCategory === 'Favorites' ? favs.has(g.slug) : g.category === activeCategory);
      if (!matchesCat) return false;
      if (!normalized) return true;
      const haystack = [
        g.title,
        g.description,
        g.category,
        ...(g.tags || []),
        ...getGameCredits(g).map((c) => c.name)
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });

    if (sortBy === 'title') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'newest') {
      list = [...list].sort((a, b) => (b.addedOn || '').localeCompare(a.addedOn || ''));
    } else {
      list = [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }

    countLabel.textContent = `${list.length} ${list.length === 1 ? 'game' : 'games'}`;
    grid.innerHTML = '';

    if (list.length === 0) {
      grid.innerHTML = '<p class="credit-detail">No games match your current search or filter.</p>';
      return;
    }

    list.forEach((game, idx) => {
      const useReveal = !prefersReducedMotion();
      const card = buildGameCard(game, {
        reveal: useReveal,
        onFavoriteChange: () => {
          if (activeCategory === 'Favorites') render();
        }
      });
      if (useReveal) {
        card.style.transitionDelay = `${Math.min(idx * 60, 240)}ms`;
        revealObserver.observe(card);
      }
      grid.appendChild(card);
    });
  }

  searchInput?.addEventListener('input', (e) => {
    query = e.target.value;
    render();
  });

  sortSelect?.addEventListener('change', (e) => {
    sortBy = e.target.value;
    render();
  });

  render();
}

async function initHeroBackground() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || prefersReducedMotion()) return;
  try {
    const { initHero3D } = await import('./hero3d.js');
    const hero3d = initHero3D(canvas, { prefersReducedMotion: prefersReducedMotion() });
    if (hero3d) {
      window.addEventListener('pagehide', () => hero3d.dispose(), { once: true });
      return;
    }
  } catch {
    // Fall back to lightweight 2D canvas particles if Three.js/WebGL is unavailable
  }
  initHeroParticles();
}

async function initHomePage() {
  initGlobalUI();
  initIntro();
  initHeroBackground();
  emitHook('platform:ready', { page: 'home' });

  const grid = document.getElementById('games-grid');
  const countLabel = document.getElementById('results-count');

  try {
    const [games, site] = await Promise.all([fetchCatalog(), fetchSiteConfig()]);
    emitHook('catalog:loaded', { count: games.length });
    initSpotlight(games);
    animateCounters(games);
    initRecentlyPlayed(games);
    initCatalog(games);
    renderAboutSection(site, games);
  } catch (err) {
    const site = await fetchSiteConfig();
    renderAboutSection(site, []);
    if (countLabel) countLabel.textContent = 'Error';
    if (grid) {
      grid.innerHTML = `<div class="panel" role="alert"><strong>Could not load catalog:</strong> ${err.message}</div>`;
    }
  }
}

document.addEventListener('DOMContentLoaded', initHomePage);
