// The deck: one slide at a time, named by the URL hash. Arrows or a swipe move; O lists every slide; N shows
// the speaker notes, T a timer against the slides' time budgets. Open a second window with ?notes on another
// screen: windows of the same browser follow each other's slide.
var Deck = (() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const slides = $$('.slide');
  const handlers = new Map();
  let cur = -1;
  const store = {
    get: (k, d) => {
      try {
        const v = localStorage.getItem('lt-talk:' + k);
        return v == null ? d : JSON.parse(v);
      } catch {
        return d;
      }
    },
    set: (k, v) => {
      try {
        localStorage.setItem('lt-talk:' + k, JSON.stringify(v));
      } catch {
        /* private mode */
      }
    },
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

  // words that read as a city or as a brain (only the play-dough toy has them)
  function applyReading(mode) {
    root.dataset.reading = mode;
    for (const el of $$('.r')) el.textContent = mode === 'net' ? el.dataset.n : el.dataset.c;
    window.dispatchEvent(new Event('talk:reading'));
  }

  function effectiveDark() {
    if (root.dataset.theme) return root.dataset.theme === 'dark';
    return matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function setTheme(t) {
    if (t) root.dataset.theme = t;
    else delete root.dataset.theme;
    store.set('theme', t || null);
    window.dispatchEvent(new Event('talk:theme'));
  }

  // other windows of this browser (a notes window, say) follow the slide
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

  function on(id, fns) {
    handlers.set(id, fns);
  }
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    const prev = slides[cur];
    if (prev) {
      prev.classList.remove('on');
      const h = handlers.get(prev.id);
      if (h && h.leave) h.leave();
    }
    cur = i;
    const s = slides[i];
    s.classList.add('on');
    if (location.hash.slice(1) !== s.id) history.replaceState(null, '', '#' + s.id);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => window.scrollTo(0, 0));
    $('[data-where]').textContent = `${i + 1} / ${slides.length}`;
    $('[data-progress]').style.width = `${(100 * (i + 1)) / slides.length}%`;
    document.title = i ? `${s.dataset.title} · Learner theory` : 'Learner theory';
    for (const b of $$('[data-overview] button')) b.classList.toggle('cur', Number(b.dataset.i) === i);
    const h = handlers.get(s.id);
    if (h && h.enter) h.enter();
    window.dispatchEvent(new CustomEvent('talk:slide', { detail: { id: s.id, index: i } }));
    if (channel && !fromChannel) channel.postMessage(s.id);
    tickTimer();
  }
  const next = () => go(cur + 1);
  const prev = () => go(cur - 1);
  function fromHash() {
    const i = slides.findIndex((s) => s.id === decodeURIComponent(location.hash.slice(1)));
    go(i >= 0 ? i : 0);
  }

  function buildOverview() {
    const ol = $('[data-overview] ol');
    ol.innerHTML = slides.map((s, i) => `<li><button data-i="${i}"><span class="n">${i + 1}</span> ${esc(s.dataset.title)}</button></li>`).join('');
    ol.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      toggleOverview(false);
      go(Number(b.dataset.i));
    });
  }
  function toggleOverview(force) {
    const el = $('[data-overview]');
    const onNow = force == null ? !el.classList.contains('on') : force;
    el.classList.toggle('on', onNow);
    $('[data-tool="overview"]').setAttribute('aria-pressed', String(onNow));
  }
  const toggleNotes = (force) => root.classList.toggle('show-notes', force == null ? !root.classList.contains('show-notes') : force);

  let timerStart = null;
  let timerId = null;
  const budgetTo = (i) => slides.slice(0, i + 1).reduce((s, el) => s + Number(el.dataset.time || 60), 0);
  const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  function tickTimer() {
    if (timerStart == null) return;
    const el = $('[data-timer]');
    const t = (Date.now() - timerStart) / 1000;
    el.textContent = `${mmss(t)} / ${mmss(budgetTo(cur))}`;
    el.classList.toggle('behind', t > budgetTo(cur) + 15);
  }
  function toggleTimer() {
    const el = $('[data-timer]');
    if (timerStart == null) {
      timerStart = Date.now();
      el.classList.add('on');
      timerId = setInterval(tickTimer, 1000);
      tickTimer();
    } else {
      timerStart = null;
      clearInterval(timerId);
      el.classList.remove('on');
    }
  }

  const typing = (t) => t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]');
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown') {
      next();
      e.preventDefault();
    } else if (k === 'ArrowLeft' || k === 'PageUp') {
      prev();
      e.preventDefault();
    } else if (k === ' ' && e.target === document.body) {
      e.shiftKey ? prev() : next();
      e.preventDefault();
    } else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'o' || k === 'O') toggleOverview();
    else if (k === 'n' || k === 'N') toggleNotes();
    else if (k === 't' || k === 'T') toggleTimer();
    else if (k === 'f' || k === 'F') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.();
    } else if (k === 'Escape') toggleOverview(false);
  });
  let touch = null;
  document.addEventListener(
    'touchstart',
    (e) => {
      const t = e.touches[0];
      const skip = e.target.closest('canvas, input, svg, .tl-wrap, button, a');
      touch = skip || e.touches.length > 1 ? null : { x: t.clientX, y: t.clientY, at: Date.now() };
    },
    { passive: true },
  );
  document.addEventListener(
    'touchend',
    (e) => {
      if (!touch) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touch.x;
      const dy = t.clientY - touch.y;
      if (Date.now() - touch.at < 800 && Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) dx < 0 ? next() : prev();
      touch = null;
    },
    { passive: true },
  );
  window.addEventListener('hashchange', fromHash);

  function start() {
    buildOverview();
    $('[data-tool="overview"]').addEventListener('click', () => toggleOverview());
    $('[data-tool="theme"]').addEventListener('click', () => setTheme(effectiveDark() ? 'light' : 'dark'));
    $('[data-nav="prev"]').addEventListener('click', prev);
    $('[data-nav="next"]').addEventListener('click', next);
    const theme = store.get('theme', null);
    if (theme) setTheme(theme);
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => window.dispatchEvent(new Event('talk:theme')));
    applyReading('city');
    if (new URLSearchParams(location.search).has('notes')) toggleNotes(true);
    fromHash();
  }

  return { on, go, next, prev, store, start, applyReading, get current() { return slides[cur]; }, get slides() { return slides; } };
})();
