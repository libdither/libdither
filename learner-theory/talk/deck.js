// The deck: one slide at a time, the URL hash names it, arrows and swipes move, O lists every slide,
// N shows speaker notes, T starts a timer against the slides' budgets. Also the page-wide bits: the
// city/brain reading of dotted words, light and dark, and the predict-then-reveal polls.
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

  // ------------------------------------------------------------------ the reading
  function applyReading(mode) {
    root.dataset.reading = mode;
    for (const el of $$('.r')) {
      const c = el.dataset.c;
      const n = el.dataset.n;
      if (mode === 'city') el.textContent = c;
      else if (mode === 'net') el.textContent = n;
      else if (c === n) el.textContent = c;
      else el.innerHTML = `${esc(c)} <span class="sep">⇄</span> ${esc(n)}`;
    }
    for (const b of $$('[data-reading]', $('.bar'))) b.setAttribute('aria-pressed', String(b.dataset.reading === mode));
    store.set('reading', mode);
    window.dispatchEvent(new Event('talk:reading'));
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

  // ------------------------------------------------------------------ theme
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

  // ------------------------------------------------------------------ moving between slides
  function on(id, fns) {
    handlers.set(id, fns);
    if (slides[cur] && slides[cur].id === id && fns.enter) fns.enter();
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
    $('[data-where]').innerHTML = `<b>${i + 1} / ${slides.length}</b> · ${esc(s.dataset.title || '')}`;
    $('[data-progress]').style.width = `${(100 * (i + 1)) / slides.length}%`;
    document.title = `${s.dataset.title} · Learner theory`;
    for (const b of $$('[data-overview] button')) b.classList.toggle('cur', Number(b.dataset.i) === i);
    const h = handlers.get(s.id);
    if (h && h.enter) h.enter();
    window.dispatchEvent(new CustomEvent('talk:slide', { detail: { id: s.id, index: i } }));
    tickTimer();
  }
  const next = () => go(cur + 1);
  const prev = () => go(cur - 1);
  function fromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const i = slides.findIndex((s) => s.id === id);
    go(i >= 0 ? i : 0);
  }

  // ------------------------------------------------------------------ overview
  function buildOverview() {
    const ol = $('[data-overview] ol');
    ol.innerHTML = slides
      .map((s, i) => {
        const kick = $('.kicker', s);
        return `<li><button data-i="${i}"><span class="n">${i + 1}</span><span class="tt">${esc(s.dataset.title)}</span><span class="dt">${kick ? esc(kick.textContent) : ''}</span></button></li>`;
      })
      .join('');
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

  // ------------------------------------------------------------------ notes and timer
  function toggleNotes(force) {
    const onNow = force == null ? !root.classList.contains('show-notes') : force;
    root.classList.toggle('show-notes', onNow);
    $('[data-tool="notes"]').setAttribute('aria-pressed', String(onNow));
    store.set('notes', onNow);
  }
  let timerStart = null;
  let timerId = null;
  const budgetTo = (i) => slides.slice(0, i + 1).reduce((s, el) => s + Number(el.dataset.time || 60), 0);
  const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  function tickTimer() {
    const el = $('[data-timer]');
    if (timerStart == null) return;
    const t = (Date.now() - timerStart) / 1000;
    const budget = budgetTo(cur);
    el.textContent = `${mmss(t)} · slide budget to ${mmss(budget)} of ${mmss(budgetTo(slides.length - 1))}`;
    el.classList.toggle('behind', t > budget + 15);
  }
  function toggleTimer() {
    const el = $('[data-timer]');
    const btn = $('[data-tool="timer"]');
    if (timerStart == null) {
      timerStart = Date.now();
      el.classList.add('on');
      btn.setAttribute('aria-pressed', 'true');
      timerId = setInterval(tickTimer, 1000);
      tickTimer();
    } else {
      timerStart = null;
      clearInterval(timerId);
      el.classList.remove('on');
      btn.setAttribute('aria-pressed', 'false');
    }
  }

  // ------------------------------------------------------------------ polls: predict, then reveal
  function setupPolls() {
    for (const poll of $$('.poll')) {
      const id = poll.dataset.poll;
      const answer = Number(poll.dataset.answer);
      const buttons = $$('.choices button', poll);
      const show = (pick) => {
        buttons.forEach((b, i) => {
          b.classList.toggle('picked', i === pick);
          b.classList.toggle('right', i === answer);
        });
        poll.classList.add('done');
      };
      buttons.forEach((b, i) =>
        b.addEventListener('click', () => {
          store.set('poll:' + id, i);
          show(i);
        }),
      );
      const saved = store.get('poll:' + id, null);
      if (saved != null) show(saved);
    }
  }

  // ------------------------------------------------------------------ input
  const typing = (t) => t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]');
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (typing(e.target)) return;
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
      const skip = e.target.closest('canvas, input, svg, .scroll-x, .tl-wrap, button, a');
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

  // ------------------------------------------------------------------ start
  function start() {
    buildOverview();
    setupPolls();
    for (const b of $$('[data-reading]', $('.bar'))) b.addEventListener('click', () => applyReading(b.dataset.reading));
    $('[data-tool="overview"]').addEventListener('click', () => toggleOverview());
    $('[data-tool="notes"]').addEventListener('click', () => toggleNotes());
    $('[data-tool="timer"]').addEventListener('click', toggleTimer);
    $('[data-tool="theme"]').addEventListener('click', () => setTheme(effectiveDark() ? 'light' : 'dark'));
    $('[data-nav="prev"]').addEventListener('click', prev);
    $('[data-nav="next"]').addEventListener('click', next);
    const theme = store.get('theme', null);
    if (theme) setTheme(theme);
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => window.dispatchEvent(new Event('talk:theme')));
    applyReading(store.get('reading', 'both'));
    if (store.get('notes', false)) toggleNotes(true);
    if (new URLSearchParams(location.search).has('notes')) toggleNotes(true);
    fromHash();
  }

  return { on, go, next, prev, store, start, applyReading, get current() { return slides[cur]; }, get slides() { return slides; } };
})();
