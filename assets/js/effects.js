/* effects.js: what happens when a poster is clicked.
   Series with a video play it full screen with live layers on top (shake, flash, spray...).
   Series without one get the same live layer over a 3D poster reveal.
   Afterwards the visitor lands on the watch page. */
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // When (in video seconds) each live layer fires for the four videos we have.
  const CUES = {
    'attack-on-titan': [{ t: 0.8, fx: 'shake', d: 6200, amp: 1.1 }],
    'dragon-ball':     [{ t: 3.8, fx: 'flash', d: 900, color: '#cfe8ff' }, { t: 3.8, fx: 'shake', d: 2600, amp: 1.5 }],
    'one-piece':       [{ t: 5.6, fx: 'spray', d: 2600, color: '#ffffff' }],
    'death-note':      [{ t: 3.0, fx: 'vignette', d: 3000, color: '#a0141c' }],
  };
  const FALLBACK_MS = 2800;

  /* ---------- live layers ---------- */
  function anim(ms, draw, done) {
    const t0 = performance.now();
    (function loop(now) {
      const k = clamp((now - t0) / ms);
      draw(k);
      if (k < 1) requestAnimationFrame(loop); else if (done) done();
    })(t0);
  }

  function makeLive(stage) {
    const c = document.createElement('canvas');
    c.className = 'fx-live';
    c.width = innerWidth; c.height = innerHeight;
    stage.appendChild(c);
    return c;
  }

  function runLive(stage, shakeTarget, fx, color, d, amp = 1) {
    const live = stage._live || (stage._live = makeLive(stage));
    const g = live.getContext('2d');
    const w = live.width, h = live.height;

    switch (fx) {
      case 'shake': {
        shakeTarget.style.setProperty('--amp', amp);
        shakeTarget.classList.add('fx-shake');
        if (navigator.vibrate) navigator.vibrate([60, 40, 60, 40, 90]);
        setTimeout(() => shakeTarget.classList.remove('fx-shake'), d);
        break;
      }
      case 'flash': {
        const f = document.createElement('div'); f.className = 'fx-flash'; f.style.background = color; stage.appendChild(f);
        f.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 0 }], { duration: d, easing: 'ease-out' }).onfinish = () => f.remove();
        runLive(stage, shakeTarget, 'shake', color, Math.min(d * 2, 1400), 1.2);
        break;
      }
      case 'slash': {
        const x0 = w * .1, y0 = h * .85, x1 = w * .9, y1 = h * .15;
        anim(d, k => {
          g.clearRect(0, 0, w, h);
          const e = Math.min(1, k * 3), fade = 1 - clamp((k - .35) / .65);
          g.globalAlpha = fade; g.lineCap = 'round';
          for (const [lw, col] of [[26, color], [9, '#ffffff']]) {
            g.strokeStyle = col; g.lineWidth = lw * (1 - k * .5); g.shadowColor = color; g.shadowBlur = 40;
            g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e); g.stroke();
          }
          g.shadowBlur = 0; g.globalAlpha = 1;
        }, () => g.clearRect(0, 0, w, h));
        break;
      }
      case 'glitch': {
        anim(d, k => {
          g.clearRect(0, 0, w, h);
          if (Math.random() < .75) for (let i = 0; i < 9; i++) {
            const y = rnd(0, h), bh = rnd(6, 60), off = rnd(-60, 60);
            g.fillStyle = Math.random() < .5 ? color : '#00e5ff'; g.globalAlpha = rnd(.15, .5) * (1 - k);
            g.fillRect(off, y, w, bh);
          }
          g.globalAlpha = 1;
        }, () => g.clearRect(0, 0, w, h));
        runLive(stage, shakeTarget, 'shake', color, 500, .5);
        break;
      }
      case 'rings': {
        anim(d, k => {
          g.clearRect(0, 0, w, h);
          for (let i = 0; i < 4; i++) {
            const kk = clamp(k * 1.4 - i * .16); if (kk <= 0 || kk >= 1) continue;
            g.strokeStyle = color; g.lineWidth = 6 * (1 - kk) + 1; g.globalAlpha = 1 - kk;
            g.beginPath(); g.arc(w / 2, h / 2, kk * Math.hypot(w, h) * .55, 0, 6.283); g.stroke();
          }
          g.globalAlpha = 1;
        }, () => g.clearRect(0, 0, w, h));
        break;
      }
      case 'spray': {
        const drops = Array.from({ length: 90 }, () => ({ x: rnd(0, w), y: rnd(-h * .3, h * .5), v: rnd(.1, .6), r: rnd(2, 9), l: rnd(14, 60) }));
        anim(d, k => {
          g.clearRect(0, 0, w, h);
          g.globalAlpha = (1 - k) * .85; g.fillStyle = color; g.strokeStyle = color;
          for (const p of drops) {
            const y = p.y + p.v * k * h;
            g.beginPath(); g.arc(p.x, y, p.r, 0, 6.283); g.fill();
            g.lineWidth = p.r * .5; g.beginPath(); g.moveTo(p.x, y - p.l * k); g.lineTo(p.x, y); g.stroke();
          }
          g.globalAlpha = 1;
        }, () => g.clearRect(0, 0, w, h));
        break;
      }
      case 'vignette': {
        const v = document.createElement('div'); v.className = 'fx-vig';
        v.style.background = `radial-gradient(ellipse at center, transparent 35%, ${color} 140%)`;
        stage.appendChild(v);
        v.animate([{ opacity: 0 }, { opacity: .95, offset: .15 }, { opacity: .35, offset: .3 }, { opacity: 1, offset: .45 }, { opacity: .5 }],
          { duration: d, easing: 'ease-in-out', fill: 'forwards' });
        break;
      }
      case 'petals': {
        const ps = Array.from({ length: 70 }, () => ({ x: rnd(0, w), y: rnd(h * .3, h * 1.1), v: rnd(.2, .6), s: rnd(3, 8), r: rnd(0, 6), sw: rnd(10, 40) }));
        anim(d, k => {
          g.clearRect(0, 0, w, h); g.fillStyle = color; g.globalAlpha = (1 - k) * .9;
          for (const p of ps) {
            const x = p.x + Math.sin(k * 8 + p.r) * p.sw, y = p.y - p.v * k * h;
            g.save(); g.translate(x, y); g.rotate(p.r + k * 5); g.beginPath(); g.ellipse(0, 0, p.s, p.s * .5, 0, 0, 6.283); g.fill(); g.restore();
          }
          g.globalAlpha = 1;
        }, () => g.clearRect(0, 0, w, h));
        break;
      }
      case 'scan': {
        anim(d, k => {
          g.clearRect(0, 0, w, h);
          const y = k * h;
          g.fillStyle = color; g.globalAlpha = .9; g.shadowColor = color; g.shadowBlur = 30; g.fillRect(0, y - 2, w, 4); g.shadowBlur = 0;
          g.globalAlpha = .08; for (let yy = 0; yy < y; yy += 6) g.fillRect(0, yy, w, 1);
          g.globalAlpha = 1;
        }, () => g.clearRect(0, 0, w, h));
        break;
      }
      case 'invert': {
        const v = document.createElement('div'); v.className = 'fx-inv'; stage.appendChild(v);
        v.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: d }).onfinish = () => v.remove();
        break;
      }
      case 'warp': {
        shakeTarget.classList.add('fx-warp');
        setTimeout(() => shakeTarget.classList.remove('fx-warp'), 1700);
        break;
      }
    }
  }

  /* ---------- the overlay ---------- */
  function play(card, href) {
    const slug = card.dataset.slug, title = card.dataset.title;
    const fx = card.dataset.fx, color = card.dataset.color || '#ffffff';
    const hasVideo = card.dataset.video === '1';

    const ov = document.createElement('div');
    ov.className = 'fx-overlay';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', `${title} intro`);
    ov.style.setProperty('--fxc', color);
    ov.innerHTML = '<div class="fx-stage"></div>';
    const stage = ov.firstChild;

    const t = document.createElement('div');
    t.className = 'fx-title';
    t.innerHTML = `<strong></strong><span></span>`;
    t.firstChild.textContent = title;
    t.lastChild.textContent = card.querySelector('.meta p')?.textContent || '';

    const skip = document.createElement('button');
    skip.type = 'button'; skip.className = 'btn ghost small fx-skip'; skip.textContent = 'Skip';

    ov.append(stage, t, skip);
    document.body.appendChild(ov);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => ov.classList.add('in'));
    skip.focus();

    let finished = false, timers = [];
    const go = () => {
      if (finished) return; finished = true;
      timers.forEach(clearTimeout);
      ov.classList.remove('in');
      setTimeout(() => { location.href = href; }, 300);
    };
    skip.addEventListener('click', go);
    addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { removeEventListener('keydown', esc); go(); } });

    const startFallback = () => {
      stage.insertAdjacentHTML('afterbegin', '<div class="fx-poster"><img alt=""></div>');
      stage.querySelector('img').src = card.querySelector('img')?.src || '';
      timers.push(setTimeout(() => runLive(stage, stage, fx, color, 1600, 1), 450));
      timers.push(setTimeout(go, FALLBACK_MS));
    };

    if (hasVideo) {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.poster = `assets/fx/${slug}.webp`;
      v.src = `assets/fx/${slug}.mp4`;
      stage.appendChild(v);
      const cues = (CUES[slug] || []).map(c => ({ ...c, fired: false }));
      v.addEventListener('timeupdate', () => {
        for (const c of cues) if (!c.fired && v.currentTime >= c.t) { c.fired = true; runLive(stage, stage, c.fx, c.color || color, c.d, c.amp || 1); }
      });
      v.addEventListener('ended', () => timers.push(setTimeout(go, 250)));
      v.addEventListener('error', () => { v.remove(); startFallback(); });
      v.play().catch(() => { v.remove(); startFallback(); });
    } else {
      startFallback();
    }
  }

  window.Effects = { play };
})();
