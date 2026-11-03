/* auth.js: login and register forms, the celebration, and panel tilt.
   Used on every non-home page, so everything here is optional. */
(() => {
  'use strict';

  const reduce = World.reduce;
  const $ = s => document.querySelector(s);

  World.init({ mood: document.documentElement.dataset.mood, smooth: false });
  World.setProgress(.42, true);

  /* ---------- 3D panel tilt ---------- */
  const tilt = $('.panel.tilt');
  if (tilt && !reduce && !World.mobile) {
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      tilt.style.setProperty('--ry', ((e.clientX / innerWidth - .5) * 7).toFixed(2) + 'deg');
      tilt.style.setProperty('--rx', ((.5 - e.clientY / innerHeight) * 6).toFixed(2) + 'deg');
    });
  }

  /* ---------- form handling ---------- */
  const form = $('#auth-form');
  const alertBox = $('#alert'), alertCode = $('#alert-code'), alertMsg = $('#alert-msg');
  let celebrating = document.body.classList.contains('is-celebrating');

  function showError({ type, message, code, field }) {
    alertCode.textContent = (type === 'system' ? 'System error' : 'Input error') + (code ? ' ' + code : '');
    alertMsg.textContent = message || 'Something went wrong.';
    alertBox.hidden = false;
    form.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
    const bad = field && form.elements[field];
    if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); }
    World.setMood('serious');            // errors make the street grey and quiet
  }

  if (form) {
    // typing again calms the street down
    form.addEventListener('input', e => {
      if (celebrating) return;
      e.target.removeAttribute('aria-invalid');
      if (World.mood === 'serious') { alertBox.hidden = true; World.setMood('neutral'); }
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      alertBox.hidden = true;
      const btn = form.querySelector('button[type="submit"]');

      for (const el of form.elements) {
        if (el.name && el.type !== 'hidden' && el.required && !String(el.value).trim()) {
          return showError({ type: 'input', code: 422, field: el.name, message: 'Fill in every field.' });
        }
      }
      if (form.dataset.kind === 'register' && form.elements.password.value !== form.elements.confirm.value) {
        return showError({ type: 'input', code: 422, field: 'confirm', message: 'The two passwords do not match.' });
      }

      btn.disabled = true;
      try {
        const res = await fetch(form.action, {
          method: 'POST', body: new FormData(form),
          headers: { 'X-Requested-With': 'fetch', Accept: 'application/json' },
        });
        let data = null;
        try { data = await res.json(); } catch (_) { /* not JSON */ }

        if (res.ok && data && data.ok) {
          if (form.dataset.kind === 'register') celebrate(data.username);
          else location.href = data.next || 'index.php';
        } else if (data && data.message) {
          showError(data);
        } else {
          showError({ type: 'system', code: res.status, message: 'The server sent an unexpected reply.' });
        }
      } catch (_) {
        showError({ type: 'system', message: 'Could not reach the server. Check your connection.' });
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ---------- celebration after a successful sign-up ---------- */
  let score = 0, started = false;
  const field = $('#lantern-field');

  function launchLantern(text) {
    if (!field || reduce) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lantern'; b.setAttribute('aria-label', 'Pop lantern');
    b.style.left = (6 + Math.random() * 84) + 'vw';
    b.style.setProperty('--t', (9 + Math.random() * 5) + 's');
    b.style.setProperty('--sway', (Math.random() < .5 ? -1 : 1) * (14 + Math.random() * 26) + 'px');
    b.innerHTML = '<span class="body"></span><span class="lw"></span>';
    b.querySelector('.lw').textContent = text || '';
    b.addEventListener('click', e => {
      e.stopPropagation();
      const r = b.getBoundingClientRect();
      World.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 60 });
      b.classList.add('pop');
      $('#score').textContent = ++score;
      setTimeout(() => b.remove(), 260);
    });
    b.addEventListener('animationend', () => b.remove());
    field.appendChild(b);
  }

  function celebrate(name) {
    if (started) return;
    started = true; celebrating = true;
    document.body.classList.add('is-celebrating');
    const fp = $('#form-panel'), cp = $('#celebrate');
    if (fp) fp.hidden = true;
    if (cp) cp.hidden = false;
    if (name && $('#celebrate-name')) $('#celebrate-name').textContent = name;

    World.setMood('joy');
    World.preload('joy', 6);
    if (!reduce) {
      World.play({ fps: 12 });                       // the street walks forward on its own
      [200, 700, 1300, 2000, 2900].forEach(t => setTimeout(() =>
        World.burst(innerWidth * (.15 + Math.random() * .7), innerHeight * (.15 + Math.random() * .4), { n: 80 }), t));
      launchLantern('Welcome!');
      setInterval(() => launchLantern(''), 1700);
      addEventListener('pointerdown', e => {
        if (e.target.closest('button, a, input')) return;
        World.burst(e.clientX, e.clientY, { n: 70 });
      });
    }
    const wish = $('#wish-form');
    if (wish) wish.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#wish');
      launchLantern(input.value.trim().slice(0, 40) || 'A wish');
      input.value = '';
    });
  }

  if (celebrating) celebrate();
})();
