// One slide at a time, named by the URL hash. ← → (or a click or swipe) move, N shows the speaker notes, F is full
// screen. Windows of the same browser follow each other's slide, so a second window on ?notes can be the
// presenter's view.
(() => {
  'use strict';
  const root = document.documentElement;
  const slides = [...document.querySelectorAll('.slide')];
  const where = document.querySelector('.where');
  const notes = document.getElementById('notes');
  let cur = -1;

  const fit = () => root.style.setProperty('--k', Math.min(innerWidth / 1600, innerHeight / 900));
  addEventListener('resize', fit);
  fit();

  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('lt-talk') : null;
  let fromChannel = false;
  if (channel)
    channel.onmessage = (e) => {
      const i = slides.findIndex((s) => s.id === e.data);
      if (i < 0) return;
      fromChannel = true;
      go(i);
      fromChannel = false;
    };

  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    if (cur >= 0) slides[cur].classList.remove('on');
    cur = i;
    const s = slides[i];
    s.classList.add('on');
    if (location.hash.slice(1) !== s.id) history.replaceState(null, '', '#' + s.id);
    where.textContent = `${i + 1} / ${slides.length}`;
    const n = s.querySelector('.notes');
    notes.innerHTML = n ? n.innerHTML : '';
    document.title = i ? `${s.dataset.title} · learner theory` : 'What plays land in a neural network??';
    if (channel && !fromChannel) channel.postMessage(s.id);
  }
  const fromHash = () => {
    const i = slides.findIndex((s) => s.id === decodeURIComponent(location.hash.slice(1)));
    go(i >= 0 ? i : 0);
  };

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) go(cur + 1);
    else if (k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey)) go(cur - 1);
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'n' || k === 'N') root.classList.toggle('show-notes');
    else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.();
    else return;
    e.preventDefault();
  });
  // a click anywhere but a link: the left third goes back, the rest forward
  document.addEventListener('click', (e) => {
    if (e.target.closest('a, #notes') || getSelection().toString()) return;
    go(cur + (e.clientX < innerWidth / 3 ? -1 : 1));
  });
  let touch = null;
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    touch = e.touches.length > 1 ? null : { x: t.clientX, y: t.clientY, at: Date.now() };
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!touch) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.x;
    if (Date.now() - touch.at < 800 && Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(t.clientY - touch.y)) go(cur + (dx < 0 ? 1 : -1));
    touch = null;
  }, { passive: true });
  addEventListener('hashchange', fromHash);

  if (new URLSearchParams(location.search).has('notes')) root.classList.add('show-notes');
  fromHash();
})();
