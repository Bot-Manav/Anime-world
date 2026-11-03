/* world.js: the living background shared by every page.
   - draws video frames to #world (scroll-scrubbed on the home page)
   - three moods: neutral, joy, serious (crossfade between frame sets)
   - particles on #world-fx (embers, confetti, ash, plus click bursts)
   - any script error or failed request flips the world to "serious" */
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 768px)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const BASE = 'assets/frames/';

  const SETS = {
    neutral: { dir: mobile ? 'home-m' : 'home',       count: mobile ? 120 : 240 },
    joy:     { dir: mobile ? 'joy-m' : 'joy',         count: mobile ? 60 : 120 },
    serious: { dir: mobile ? 'serious-m' : 'serious', count: mobile ? 60 : 120 },
  };
  for (const [name, s] of Object.entries(SETS)) {
    Object.assign(s, { name, imgs: new Array(s.count), loaded: 0, still: null, p: null, waiters: [] });
  }

  let canvas, ctx, fxc, fxx;
  let W = 0, H = 0, dpr = 1, FW = 0, FH = 0;
  let mood = 'neutral', prevMood = null, mix = 1, mixStart = 0, mixDur = 800;
  let prog = 0, target = 0, smooth = true, auto = null;
  let tickCount = 0, lastSig = '', last = 0;
  let px = 0, py = 0, tx = 0, ty = 0;

  /* ---------- loading ---------- */
  const loadImg = url => new Promise(res => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = url;
  });
  const frameUrl = (s, i) => `${BASE}${s.dir}/f_${String(i + 1).padStart(4, '0')}.webp`;

  function loadStill(name) {
    return loadImg(`${BASE}still-${name}.webp`).then(im => { SETS[name].still = im; tickCount++; return im; });
  }

  // Starts the background download once, resolves when `awaitN` frames are in.
  function loadFrames(name, awaitN = 0) {
    const s = SETS[name];
    if (!s.p) {
      // every 4th frame first, so scrubbing works before everything has arrived
      const queue = [...Array(s.count).keys()].sort((a, b) => (a % 4) - (b % 4) || a - b);
      const worker = async () => {
        while (queue.length) {
          const i = queue.shift();
          const im = await loadImg(frameUrl(s, i));
          if (im) s.imgs[i] = im;
          s.loaded++; tickCount++;
          s.waiters = s.waiters.filter(w => (s.loaded >= w.n ? (w.res(), false) : true));
          if (name === 'neutral') document.dispatchEvent(new CustomEvent('world:progress', { detail: s.loaded / s.count }));
        }
      };
      s.p = Promise.all(Array.from({ length: 6 }, worker));
    }
    if (s.loaded >= awaitN) return Promise.resolve();
    return new Promise(res => s.waiters.push({ n: awaitN, res }));
  }

  function nearest(s, i) {
    if (s.imgs[i]) return s.imgs[i];
    for (let d = 1; d < s.count; d++) {
      if (s.imgs[i - d]) return s.imgs[i - d];
      if (s.imgs[i + d]) return s.imgs[i + d];
    }
    return s.still;
  }

  /* ---------- drawing ---------- */
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = canvas.width = Math.round(innerWidth * dpr);
    H = canvas.height = Math.round(innerHeight * dpr);
    FW = fxc.width = Math.round(innerWidth * dpr);
    FH = fxc.height = Math.round(innerHeight * dpr);
    lastSig = '';
  }
  const idxOf = s => Math.round(prog * (s.count - 1));
  function cover(img, alpha) {
    if (!img) return;
    const k = Math.max(W / img.width, H / img.height);
    const w = img.width * k, h = img.height * k;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }
  function render() {
    const cur = SETS[mood];
    const sig = [mood, idxOf(cur), prevMood && mix < 1 ? prevMood + idxOf(SETS[prevMood]) + mix.toFixed(2) : '', W, H, tickCount].join('|');
    if (sig === lastSig) return;
    lastSig = sig;
    if (prevMood && mix < 1) cover(nearest(SETS[prevMood], idxOf(SETS[prevMood])), 1);
    cover(nearest(cur, idxOf(cur)), prevMood && mix < 1 ? mix : 1);
    ctx.globalAlpha = 1;
  }

  /* ---------- particles ---------- */
  const P = [];
  const CONFETTI = ['#d9382c', '#e0a41b', '#f3e8d4', '#b3202a', '#9a6a2a', '#ffcf5a'];
  const WANT = { neutral: 22, joy: 80, serious: 34 };
  const rnd = (a, b) => a + Math.random() * (b - a);

  function spawn(kind) {
    const p = { kind, amb: true, a: 0, life: 1 };
    if (kind === 'neutral') {            // embers rise
      Object.assign(p, { x: rnd(0, FW), y: FH + 10, vx: rnd(-10, 10), vy: -rnd(18, 50) * dpr, r: rnd(1, 2.6) * dpr, c: Math.random() < .5 ? '#e0a41b' : '#d9602a', t: rnd(0, 6) });
    } else if (kind === 'joy') {         // confetti falls
      Object.assign(p, { x: rnd(0, FW), y: -12, vx: 0, vy: rnd(50, 120) * dpr, w: rnd(6, 11) * dpr, h: rnd(3, 6) * dpr, rot: rnd(0, 6.28), vr: rnd(-4, 4), c: CONFETTI[(Math.random() * CONFETTI.length) | 0], t: rnd(0, 6) });
    } else {                             // ash drifts
      Object.assign(p, { x: rnd(0, FW), y: -8, vx: rnd(-6, 6), vy: rnd(14, 34) * dpr, r: rnd(.8, 2.2) * dpr, c: '#b4aa9b', t: rnd(0, 6) });
    }
    P.push(p);
  }

  function burst(x, y, opts = {}) {      // x, y in CSS pixels
    if (reduce) return;
    const n = opts.n || 70;
    for (let i = 0; i < n; i++) {
      const ang = rnd(0, 6.283), sp = rnd(160, 520) * dpr;
      const spark = Math.random() < .35;
      P.push({ kind: 'burst', amb: false, x: x * dpr, y: y * dpr, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 120 * dpr, a: 0,
        life: rnd(1.1, 2.1), spark, r: rnd(1.2, 2.6) * dpr, w: rnd(6, 11) * dpr, h: rnd(3, 6) * dpr, rot: rnd(0, 6.28), vr: rnd(-9, 9),
        c: spark ? '#ffd36a' : CONFETTI[(Math.random() * CONFETTI.length) | 0] });
    }
  }

  function fxStep(dt, now) {
    fxx.clearRect(0, 0, FW, FH);
    if (reduce) return;
    let have = 0;
    for (const p of P) if (p.amb && p.kind === mood) have++;
    if (have < WANT[mood] && Math.random() < .6) spawn(mood);

    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.t = (p.t || 0) + dt;
      if (p.kind === 'burst') {
        p.vy += 700 * dpr * dt; p.vx *= .985; p.life -= dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        p.a = clamp(p.life, 0, 1);
        if (p.life <= 0 || p.y > FH + 20) { P.splice(i, 1); continue; }
      } else {
        const stale = p.kind !== mood;
        p.a = clamp(p.a + dt * (stale ? -1.6 : 1.2), 0, 1);
        if (stale && p.a <= 0) { P.splice(i, 1); continue; }
        if (p.kind === 'neutral') { p.x += (p.vx + Math.sin(p.t * 1.4) * 14) * dt; p.y += p.vy * dt; }
        else if (p.kind === 'joy') { p.x += Math.sin(p.t * 2 + p.rot) * 36 * dpr * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
        else { p.x += (p.vx + Math.sin(p.t * .8) * 10) * dt; p.y += p.vy * dt; }
        if (p.y < -20 || p.y > FH + 20) { P.splice(i, 1); continue; }
      }
      fxx.globalAlpha = p.a * (p.kind === 'serious' ? .55 : .9);
      fxx.fillStyle = p.c;
      if (p.w) {
        fxx.setTransform(Math.cos(p.rot), Math.sin(p.rot), -Math.sin(p.rot), Math.cos(p.rot), p.x, p.y);
        fxx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        fxx.setTransform(1, 0, 0, 1, 0, 0);
      } else {
        fxx.beginPath(); fxx.arc(p.x, p.y, p.r, 0, 6.283); fxx.fill();
      }
    }
    fxx.globalAlpha = 1;
  }

  /* ---------- main loop ---------- */
  function tick(t) {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    if (mix < 1) {
      mix = clamp((t - mixStart) / mixDur);
      if (mix >= 1) prevMood = null;
      tickCount++;
    }
    if (auto && SETS[mood].loaded > 0) {
      const s = SETS[mood];
      prog += auto.dir * dt * auto.fps / s.count;
      if (prog >= 1) { prog = 1; auto.dir = -1; }
      if (prog <= 0) { prog = 0; auto.dir = 1; }
      target = prog;
    } else if (smooth && !reduce) {
      prog += (target - prog) * .14;
      if (Math.abs(target - prog) < .0002) prog = target;
    } else {
      prog = target;
    }
    px += (tx - px) * .06; py += (ty - py) * .06;
    canvas.style.setProperty('--px', px.toFixed(1) + 'px');
    canvas.style.setProperty('--py', py.toFixed(1) + 'px');
    render();
    fxStep(dt, t);
    requestAnimationFrame(tick);
  }

  /* ---------- public API ---------- */
  function setMood(m) {
    if (!SETS[m] || m === mood) return;
    prevMood = mood; mood = m;
    mix = 0; mixStart = performance.now();
    mixDur = reduce ? 1 : (m === 'serious' ? 320 : m === 'joy' ? 900 : 1100);
    document.documentElement.dataset.mood = m;
    if (!SETS[m].still) loadStill(m);
    if (m !== 'neutral') loadFrames(m, 0);
    document.dispatchEvent(new CustomEvent('world:mood', { detail: { mood: m } }));
  }

  let toastTimer = 0;
  function toast(msg) {
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'alert'); document.body.appendChild(el); }
    el.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), 6000);
  }

  // Something went wrong (system or input). The street goes grey and quiet.
  function error(message) {
    setMood('serious');
    if (message) toast(message);
  }

  function init(opts = {}) {
    canvas = document.getElementById('world');
    fxc = document.getElementById('world-fx');
    ctx = canvas.getContext('2d');
    fxx = fxc.getContext('2d');
    mood = opts.mood || document.documentElement.dataset.mood || 'neutral';
    document.documentElement.dataset.mood = mood;
    smooth = opts.smooth !== false;
    resize();
    addEventListener('resize', resize);

    if (!mobile && !reduce) {
      addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        tx = -(e.clientX / innerWidth - .5) * 22;
        ty = -(e.clientY / innerHeight - .5) * 14;
      });
    }

    loadStill(mood);
    ['neutral', 'joy', 'serious'].filter(n => n !== mood).forEach(n => setTimeout(() => loadStill(n), 400));
    document.querySelectorAll('[data-set-mood]').forEach(b => b.addEventListener('click', () => setMood(b.dataset.setMood)));
    requestAnimationFrame(tick);

    return opts.frames ? loadFrames(opts.frames, opts.awaitN || 0) : Promise.resolve();
  }

  window.World = {
    init, setMood, error, toast, burst,
    get mood() { return mood; },
    get reduce() { return reduce; },
    get mobile() { return mobile; },
    setProgress(p, instant) { target = clamp(p); if (instant) prog = target; },
    play(opts = {}) { auto = { fps: opts.fps || 12, dir: 1 }; },
    stop() { auto = null; },
    preload(name, n = 0) { return loadFrames(name, n); },
  };

  /* ---------- global safety net: any failure turns the world serious ---------- */
  let lastErr = 0;
  function systemFailure(msg) {
    const now = Date.now();
    if (now - lastErr < 4000) return;
    lastErr = now;
    window.World.error(msg || 'Something broke on this page. Reload and try again.');
  }
  addEventListener('error', e => {
    if (/ResizeObserver/.test(e.message || '')) return;
    if (e.target && e.target !== window) return;          // image or script load errors are handled where they happen
    systemFailure('Script error. Reload the page and try again.');
  });
  addEventListener('unhandledrejection', () => systemFailure('A request failed. Check your connection and try again.'));
})();
