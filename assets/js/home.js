/* home.js: scroll-driven story, catalog, search, card effects */
(() => {
  'use strict';

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = World.reduce;

  const story    = document.getElementById('story');
  const chapters = [...document.querySelectorAll('.chapter')];
  const hint     = document.getElementById('hint');
  const progress = document.getElementById('progress');
  const loader   = document.getElementById('loader');
  const loaderBar= document.getElementById('loaderBar');

  /* ---------- loader, then start the world ---------- */
  const first = World.mobile ? 20 : 30;
  const onProg = e => { loaderBar.style.width = Math.min(100, (e.detail * 100) / (first / (World.mobile ? 120 : 240))) + '%'; };
  document.addEventListener('world:progress', onProg);

  World.init({ mood: document.documentElement.dataset.mood, frames: 'neutral', awaitN: first }).then(() => {
    document.removeEventListener('world:progress', onProg);
    loaderBar.style.width = '100%';
    loader.classList.add('done');
    // warm the other moods in the background so they switch instantly
    setTimeout(() => World.preload('serious'), 1200);
    setTimeout(() => World.preload('joy'), 2400);
  });
  setTimeout(() => loader.classList.add('done'), 6000);   // never trap the visitor behind the loader

  /* ---------- scroll story ---------- */
  function storyProgress() {
    const r = story.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight));
  }
  function update() {
    const p = storyProgress();
    World.setProgress(p);

    const fade = .045;
    for (const el of chapters) {
      const a = parseFloat(el.dataset.in), b = parseFloat(el.dataset.out);
      const o = clamp(Math.min((p - a) / fade, (b - p) / fade));
      el.style.opacity = o;
      el.style.transform = `translate3d(0,${(1 - o) * 28 * (p < (a + b) / 2 ? 1 : -1)}px,0)`;
      el.classList.toggle('on', o > .5);
    }
    hint.style.opacity = p < .03 ? 1 : 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  /* ---------- catalog: filters and search ---------- */
  const cards  = [...document.querySelectorAll('.card')];
  const shelves= [...document.querySelectorAll('.shelf')];
  const chips  = [...document.querySelectorAll('.chip')];
  const input  = document.getElementById('search-input');
  const sugg   = document.getElementById('suggestions');
  const empty  = document.getElementById('empty');
  let filter = 'all';

  function applyFilters() {
    const q = input.value.trim().toLowerCase();
    let any = false;
    for (const s of shelves) {
      const catOk = filter === 'all' || s.dataset.category === filter;
      let shown = 0;
      for (const c of s.querySelectorAll('.card')) {
        const ok = catOk && (!q || c.dataset.name.includes(q));
        c.hidden = !ok;
        if (ok) shown++;
      }
      s.hidden = shown === 0;
      if (shown) any = true;
    }
    empty.hidden = any;
  }
  chips.forEach(ch => ch.addEventListener('click', () => {
    filter = ch.dataset.filter;
    chips.forEach(c => c.classList.toggle('is-active', c === ch));
    applyFilters();
  }));

  function showSuggestions() {
    const q = input.value.trim().toLowerCase();
    sugg.innerHTML = '';
    if (!q) { sugg.hidden = true; return; }
    const hits = cards.filter(c => c.dataset.name.includes(q)).slice(0, 6);
    hits.forEach(c => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = c.dataset.title;
      b.addEventListener('click', () => { input.value = c.dataset.title; sugg.hidden = true; applyFilters(); });
      li.appendChild(b); sugg.appendChild(li);
    });
    sugg.hidden = hits.length === 0;
  }
  input.addEventListener('input', () => { showSuggestions(); applyFilters(); });
  input.addEventListener('keydown', e => { if (e.key === 'Escape') sugg.hidden = true; });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) sugg.hidden = true; });

  /* ---------- cards: 3D tilt and the click effect ---------- */
  cards.forEach(card => {
    const poster = card.querySelector('.poster');
    if (!reduce) {
      card.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.classList.add('live');
        card.style.transform = `rotateX(${(0.5 - y) * 16}deg) rotateY(${(x - 0.5) * 16}deg) translateZ(14px)`;
        poster.style.setProperty('--gx', x * 100 + '%');
        poster.style.setProperty('--gy', y * 100 + '%');
        poster.style.setProperty('--go', 1);
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('live');
        card.style.transform = '';
        poster.style.setProperty('--go', 0);
      });
    }
    card.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;   // let "open in new tab" work
      e.preventDefault();
      if (reduce) { location.href = card.href; return; }
      Effects.play(card, card.href);
    });
  });

  /* ---------- continue watching ---------- */
  const cont = document.getElementById('continue');
  if (cont && cont.dataset.user === '1') {
    fetch('get_progress.php', { headers: { Accept: 'application/json' } })
      .then(r => r.json())
      .then(d => {
        if (d.status !== 'success') return;
        cont.innerHTML = '';
        const t = document.createElement('div');
        t.innerHTML = '<strong></strong><br><span style="color:var(--muted)"></span>';
        t.querySelector('strong').textContent = 'Continue watching';
        t.querySelector('span').textContent = `${d.anime_name}, episode ${d.episode_number}`;
        const a = document.createElement('a');
        a.className = 'btn primary small';
        a.href = `watch.php?anime=${encodeURIComponent(d.slug)}&episode=${d.episode_number}`;
        a.textContent = 'Resume';
        cont.append(t, a);
        cont.hidden = false;
      })
      .catch(() => { /* progress is optional; the page works without it */ });
  }
})();
