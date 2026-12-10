import { prefersReducedMotion } from './ui.js';

const INTRO_KEY = 'technovation_intro_seen';

function startIntroParticles(canvas) {
  if (!canvas || prefersReducedMotion()) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let animId = 0;
  let width = 0;
  let height = 0;
  const particles = Array.from({ length: 36 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 1.8,
    vx: (Math.random() - 0.5) * 0.0008,
    vy: (Math.random() - 0.5) * 0.0008
  }));

  const resize = () => {
    width = canvas.width = canvas.clientWidth;
    height = canvas.height = canvas.clientHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const render = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
    for (const p of particles) {
      p.x = (p.x + p.vx + 1) % 1;
      p.y = (p.y + p.vy + 1) % 1;
      ctx.beginPath();
      ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    animId = requestAnimationFrame(render);
  };
  animId = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', resize);
  };
}

export function initIntro() {
  const overlay = document.getElementById('intro-overlay');
  const skipBtn = document.getElementById('skip-intro-btn');
  const replayBtn = document.getElementById('replay-intro-btn');
  const canvas = document.getElementById('intro-canvas');
  if (!overlay) return;

  let stopParticles = () => {};
  let autoTimer = 0;

  const dismiss = () => {
    clearTimeout(autoTimer);
    sessionStorage.setItem(INTRO_KEY, '1');
    overlay.classList.add('intro-fade-out');
    setTimeout(() => {
      overlay.classList.add('hidden');
      overlay.classList.remove('intro-fade-out');
      stopParticles();
    }, 380);
  };

  const play = () => {
    // Restart progress bar animation cleanly
    const bar = overlay.querySelector('.intro-progress-bar');
    if (bar) {
      bar.style.animation = 'none';
      void bar.offsetWidth;
      bar.style.animation = '';
    }
    overlay.classList.remove('hidden', 'intro-fade-out');
    stopParticles();
    stopParticles = startIntroParticles(canvas);
    skipBtn?.focus();
    clearTimeout(autoTimer);
    autoTimer = setTimeout(dismiss, prefersReducedMotion() ? 900 : 2900);
  };

  if (skipBtn) {
    skipBtn.addEventListener('click', dismiss);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
      dismiss();
    }
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      sessionStorage.removeItem(INTRO_KEY);
      play();
    });
  }

  if (sessionStorage.getItem(INTRO_KEY) !== '1') {
    play();
  }
}
