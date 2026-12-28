/* watch.js: season picker, episode player, progress saving */
(() => {
  'use strict';

  const info    = window.WATCH || {};
  const select  = document.getElementById('season-select');
  const lists   = [...document.querySelectorAll('.episodes')];
  const player  = document.getElementById('player');
  const video   = document.getElementById('player-video');
  const close   = document.getElementById('player-close');

  select.addEventListener('change', () => {
    lists.forEach(l => { l.hidden = l.dataset.season !== select.value; });
  });

  function saveProgress(episode) {
    const csrf = info.csrf || '';
    fetch('save_progress.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-Requested-With': 'fetch',
        'X-CSRF-Token': csrf,
        Accept: 'application/json',
      },
      body: `anime_name=${encodeURIComponent(info.title)}&episode_number=${encodeURIComponent(episode)}&csrf=${encodeURIComponent(csrf)}`,
    })
      .then(r => r.json())
      .then(d => { if (d.status !== 'success') World.error('Your progress could not be saved.'); })
      .catch(() => World.error('Your progress could not be saved.'));
  }

  function open(btn) {
    document.querySelectorAll('.episode').forEach(b => {
      b.classList.remove('is-now');
      b.querySelector('.now')?.remove();
    });
    btn.classList.add('is-now');
    const tag = document.createElement('span');
    tag.className = 'now'; tag.textContent = 'Now watching';
    btn.appendChild(tag);

    video.src = btn.dataset.src;
    player.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    video.play().catch(() => { /* the controls are visible; the visitor can press play */ });
    saveProgress(btn.dataset.episode);
    close.focus();
  }

  function shut() {
    video.pause();
    video.removeAttribute('src');
    video.load();
    player.hidden = true;
    document.documentElement.style.overflow = '';
  }

  document.querySelectorAll('.episode').forEach(b => b.addEventListener('click', () => open(b)));
  close.addEventListener('click', shut);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !player.hidden) shut(); });
  video.addEventListener('error', () => { if (video.getAttribute('src')) World.error('This video could not be loaded.'); });
})();
