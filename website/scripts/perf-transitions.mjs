#!/usr/bin/env node
/**
 * Low-end device page-transition performance & smoothness test.
 *
 * Serves the built static site (website/public/) on an ephemeral localhost port,
 * drives headless Chromium over raw CDP (zero npm dependencies, Node 18+), applies
 * CPU throttling (default 4x — mid/low-end mobile profile; pass --cpu-throttle=6
 * for ultra-low-end checks), and verifies across desktop + mobile viewports that:
 *   1. Every cross-section and docs-chapter switch runs via the soft router (no reload).
 *   2. Active OUT/IN animation frames stay smooth (no dropped-frame hitches, full IN
 *      frame coverage starting from opacity ~0).
 *   3. Main-thread swap stalls & long tasks stay within strict low-end budgets.
 *   4. Hardware-independent invariants hold (no layout thrashing, slim /compare/ HTML,
 *      no wasted prerender speculation rules, interactive hydration, reduced-motion,
 *      and full no-JS rendering).
 *
 * Usage:
 *   node website/scripts/perf-transitions.mjs [--cpu-throttle=4] [--public-dir=website/public]
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    cpuThrottle: 4,
    publicDir: path.join(WEBSITE_DIR, 'public'),
    json: false,
  };
  for (const arg of argv) {
    if (arg.startsWith('--cpu-throttle=')) {
      opts.cpuThrottle = Number(arg.split('=')[1]);
    } else if (arg.startsWith('--public-dir=')) {
      opts.publicDir = path.resolve(arg.split('=')[1]);
    } else if (arg === '--json') {
      opts.json = true;
    }
  }
  if (!Number.isFinite(opts.cpuThrottle) || opts.cpuThrottle < 1) {
    throw new Error(`Invalid --cpu-throttle value: ${opts.cpuThrottle}`);
  }
  return opts;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_BIN,
    'chromium',
    'chromium-browser',
    'google-chrome',
    'google-chrome-stable',
  ].filter(Boolean);

  for (const bin of candidates) {
    if (bin.includes('/') && fs.existsSync(bin)) return bin;
    try {
      const resolved = execFileSync('which', [bin], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      if (resolved) return resolved;
    } catch {}
  }
  throw new Error('Could not find Chromium/Chrome binary. Set CHROME_BIN or install chromium/google-chrome.');
}

function startStaticServer(publicDir) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(path.join(publicDir, 'index.html'))) {
      reject(new Error(`Built site not found at ${publicDir}. Run ./website/build.sh first.`));
      return;
    }
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(publicDir, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!filePath.startsWith(publicDir) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

// Chrome's debugging pipe uses NUL-delimited JSON on file descriptors 3 and 4.
// Request our own tab so readiness means we have a working page session.
class CDPClient {
  constructor(proc) {
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.input = proc.stdio[3];
    const output = proc.stdio[4];
    let buffer = '';
    output.setEncoding('utf8');
    output.on('data', (chunk) => {
      const messages = (buffer + chunk).split('\0');
      buffer = messages.pop();
      for (const message of messages) {
        const msg = JSON.parse(message);
        if (this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message));
          else resolve(msg.result);
        } else if (msg.sessionId === this.sessionId) {
          for (const cb of this.listeners.get(msg.method) || []) cb(msg.params);
        }
      }
    });
    this.input.on('error', (err) => this.fail(err));
    output.on('error', (err) => this.fail(err));
    output.on('end', () => this.fail(new Error('Chrome closed the debugging pipe')));
    proc.once('error', (err) => this.fail(err));
  }

  fail(err) {
    this.error ??= err;
    for (const request of this.pending.values()) request.reject(this.error);
    this.pending.clear();
  }

  async connect() {
    const { targetId } = await this.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await this.send('Target.attachToTarget', { targetId, flatten: true });
    this.sessionId = sessionId;
  }

  on(method, cb) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(cb);
  }

  send(method, params = {}) {
    if (this.error) return Promise.reject(this.error);
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.input.write(JSON.stringify({ id, method, params, sessionId: this.sessionId }) + '\0');
    });
  }
}

async function launchChrome(chromeBin) {
  // Chromium creates a Unix domain socket inside userDataDir (Linux sun_path limit is 108 bytes).
  // Prefer /tmp when TMPDIR is deeply nested (e.g., inside `nix develop`).
  const tmpBase = os.tmpdir().length > 40 && fs.existsSync('/tmp') ? '/tmp' : os.tmpdir();
  const userDataDir = fs.mkdtempSync(path.join(tmpBase, 'dither-perf-'));
  const proc = spawn(chromeBin, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu-sandbox',
    '--disable-dev-shm-usage',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--remote-debugging-pipe',
    '--no-startup-window',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1280,800',
  ], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'], env: { ...process.env, TMPDIR: tmpBase } });

  const cdp = new CDPClient(proc);
  const closed = new Promise((resolve) => proc.once('close', resolve));
  let stderr = '';
  proc.stderr.setEncoding('utf8').on('data', (chunk) => { stderr = (stderr + chunk).slice(-4096); });

  async function close() {
    proc.kill('SIGTERM');
    const kill = setTimeout(() => proc.kill('SIGKILL'), 3000);
    await closed;
    clearTimeout(kill);
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  const timer = setTimeout(() => cdp.fail(new Error('Timed out attaching to Chrome')), 15000);
  try {
    await cdp.connect();
    return { cdp, close };
  } catch (err) {
    await close();
    throw new Error(`${err.message}:\n${stderr}`, { cause: err });
  } finally {
    clearTimeout(timer);
  }
}

async function evalJs(cdp, expression) {
  const res = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.exceptionDetails) {
    const msg = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'JS evaluation error';
    throw new Error(msg);
  }
  return res.result.value;
}

async function navigateAndLoad(cdp, url) {
  const loaded = new Promise((resolve) => {
    const onLoad = () => resolve();
    cdp.on('Page.loadEventFired', onLoad);
  });
  await cdp.send('Page.navigate', { url });
  await Promise.race([loaded, new Promise((_, rej) => setTimeout(() => rej(new Error(`Timeout loading ${url}`)), 10000))]);
}

async function getPerfMetrics(cdp) {
  const { metrics } = await cdp.send('Performance.getMetrics');
  return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
}

// Wait for router idle warmup (stylesheets & prefetches) without arbitrary long sleeps.
async function waitForWarmup(cdp) {
  await evalJs(cdp, `new Promise((resolve) => {
    const start = performance.now();
    function check() {
      const links = Array.from(document.head.querySelectorAll('link[rel="stylesheet"][data-page-css]'));
      const hrefs = new Set(links.map((l) => l.getAttribute('href')));
      const loaded = hrefs.has('/css/home.css') && hrefs.has('/css/docs.css') && hrefs.has('/css/compare.css')
        && links.every((l) => !!l.sheet);
      if (loaded || performance.now() - start > 3000) return resolve(loaded);
      setTimeout(check, 40);
    }
    check();
  })`);
}

async function installHarness(cdp) {
  await evalJs(cdp, `(() => {
    window.__perfSentinel = true;
    window.__waitTransitionDone = function(expectedPrefix, timeoutMs) {
      return new Promise((resolve, reject) => {
        const t0 = performance.now();
        let sawPath = false;
        let idleSince = null;
        function poll() {
          const cl = document.documentElement.classList;
          const busy = cl.contains('sr-animating') || cl.contains('sr-in') || cl.contains('sr-in-ch') || cl.contains('sr-out') || cl.contains('sr-out-ch');
          if (!sawPath && location.pathname.startsWith(expectedPrefix)) sawPath = true;
          if (sawPath && !busy) {
            if (!idleSince) idleSince = performance.now();
            if (performance.now() - idleSince >= 80) return resolve(location.pathname);
          } else {
            idleSince = null;
          }
          if (performance.now() - t0 > (timeoutMs || 6000)) {
            return reject(new Error('Timeout waiting for ' + expectedPrefix + ' (at ' + location.pathname + ')'));
          }
          requestAnimationFrame(poll);
        }
        requestAnimationFrame(poll);
      });
    };

    window.__measureNav = function(selector, expectedPrefix, expectReduced) {
      return new Promise((resolve, reject) => {
        const el = document.querySelector(selector);
        if (!el) return reject(new Error('Missing selector: ' + selector));
        const frames = [];
        const longTasks = [];
        let po = null;
        try {
          po = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              longTasks.push({ start: Math.round(entry.startTime - t0), duration: Math.round(entry.duration) });
            }
          });
          po.observe({ type: 'longtask', buffered: false });
        } catch {}

        const t0 = performance.now();
        let lastT = t0;
        let sawPathAt = null;
        let settledAt = null;
        let inFrameCount = 0;
        let outFrameCount = 0;
        let firstInOpacity = null;
        let running = true;

        function tick(now) {
          if (!running) return;
          const dt = now - lastT;
          lastT = now;
          const cl = document.documentElement.classList;
          const phase = (cl.contains('sr-out') || cl.contains('sr-out-ch')) ? 'out'
            : (cl.contains('sr-in') || cl.contains('sr-in-ch')) ? 'in-prep'
            : cl.contains('sr-animating') ? 'in'
            : 'idle';

          if (!sawPathAt && location.pathname.startsWith(expectedPrefix)) {
            sawPathAt = now - t0;
          }
          if (phase === 'out') outFrameCount++;
          if (sawPathAt && phase === 'in') {
            inFrameCount++;
            if (firstInOpacity === null) {
              const target = document.querySelector('#doc-main, .page-main');
              if (target) firstInOpacity = parseFloat(getComputedStyle(target).opacity);
            }
          }
          frames.push({ t: Math.round(now - t0), dt: Math.round(dt), phase });

          if (sawPathAt && phase === 'idle') {
            if (!settledAt) settledAt = now;
            if (now - settledAt >= 120) {
              running = false;
              if (po) po.disconnect();
              const allDts = frames.map((f) => f.dt);
              const animDts = frames.filter((f) => f.phase === 'out' || f.phase === 'in').map((f) => f.dt);
              const swapDts = frames.filter((f) => f.phase === 'in-prep').map((f) => f.dt);
              resolve({
                pathname: location.pathname,
                sentinelIntact: window.__perfSentinel === true,
                totalMs: Math.round(settledAt - t0),
                pathChangeMs: Math.round(sawPathAt),
                outFrameCount,
                inFrameCount,
                firstInOpacity: firstInOpacity !== null ? Number(firstInOpacity.toFixed(2)) : null,
                maxGapMs: allDts.length ? Math.max(...allDts) : 0,
                maxAnimGapMs: animDts.length ? Math.max(...animDts) : 0,
                maxSwapGapMs: swapDts.length ? Math.max(...swapDts) : 0,
                maxLongTaskMs: longTasks.length ? Math.max(...longTasks.map((x) => x.duration)) : 0,
                longTasks,
                reducedClean: expectReduced ? (outFrameCount === 0 && inFrameCount === 0) : true,
              });
              return;
            }
          }
          if (now - t0 > 8000) {
            running = false;
            if (po) po.disconnect();
            reject(new Error('Transition timeout for ' + selector + ' -> ' + expectedPrefix + ' (stuck at ' + location.pathname + ')'));
            return;
          }
          requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        el.click();
      });
    };
  })()`);
}

function checkStaticInvariants(publicDir, failures) {
  const compareHtmlPath = path.join(publicDir, 'compare', 'index.html');
  const compareJsonPath = path.join(publicDir, 'compare', 'index.json');
  const homeHtmlPath = path.join(publicDir, 'index.html');

  const compareSize = fs.statSync(compareHtmlPath).size;
  const maxCompareHtmlBytes = 320 * 1024;
  if (compareSize > maxCompareHtmlBytes) {
    failures.push(`compare/index.html is ${Math.round(compareSize / 1024)} KB (budget <= ${maxCompareHtmlBytes / 1024} KB)`);
  }
  if (!fs.existsSync(compareJsonPath)) {
    failures.push('compare/index.json missing from build output');
  }
  const homeHtml = fs.readFileSync(homeHtmlPath, 'utf8');
  if (/"prerender"\s*:/.test(homeHtml)) {
    failures.push('Speculation Rules still contains "prerender", which wastes CPU/RAM when the soft router handles clicks');
  }
  return { compareHtmlKb: Math.round(compareSize / 1024) };
}

async function runViewportSuite(chromeBin, baseUrl, { name, viewport, cpuThrottle }, failures) {
  const chrome = await launchChrome(chromeBin);
  const consoleErrors = [];
  const pageErrors = [];
  const results = [];

  try {
    const { cdp } = chrome;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Performance.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', viewport);

    cdp.on('Runtime.exceptionThrown', (params) => {
      pageErrors.push(params.exceptionDetails?.text || 'uncaught exception');
    });
    cdp.on('Runtime.consoleAPICalled', (params) => {
      if (params.type === 'error') {
        consoleErrors.push(params.args.map((a) => a.value || a.description || '').join(' '));
      }
    });

    await navigateAndLoad(cdp, baseUrl + '/');
    await waitForWarmup(cdp);
    await installHarness(cdp);

    // One unthrottled warmup pass to resolve OS fontconfig caches so subsequent
    // CPU-throttled measurements reflect real transition cost rather than first-run font I/O.
    const warmupSteps = [
      ['nav.top a[data-nav-item="docs"]', '/docs/'],
      ['nav.top a[data-nav-item="compare"]', '/compare/'],
      ['nav.top a.brand', '/'],
    ];
    for (const [sel, prefix] of warmupSteps) {
      await evalJs(cdp, `(() => { document.querySelector(${JSON.stringify(sel)}).click(); return window.__waitTransitionDone(${JSON.stringify(prefix)}); })()`);
    }

    // Apply low-end CPU throttling
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuThrottle });

    // Scale wall-clock budgets smoothly if caller requests heavier throttling (e.g. 6x)
    const throttleScale = Math.max(1, cpuThrottle / 4);
    const transitions = [
      { label: 'Home -> Docs',       sel: 'nav.top a[data-nav-item="docs"]',    prefix: '/docs/',    heavy: false },
      { label: 'Docs -> Next Ch',    sel: 'a[data-nav-next]',                   prefix: '/docs/',    heavy: false },
      { label: 'Docs -> Compare',    sel: 'nav.top a[data-nav-item="compare"]', prefix: '/compare/', heavy: true  },
      { label: 'Compare -> Versus',  sel: 'a.vs-link',                          prefix: '/compare/', heavy: false },
      { label: 'Versus -> Compare',  sel: '.crumb a[href="/compare/"]',         prefix: '/compare/', heavy: true  },
      { label: 'Compare -> Home',    sel: 'nav.top a.brand',                    prefix: '/',         heavy: false },
      { label: 'Home -> Compare',    sel: 'nav.top a[data-nav-item="compare"]', prefix: '/compare/', heavy: true  },
      { label: 'Compare -> Docs',    sel: 'nav.top a[data-nav-item="docs"]',    prefix: '/docs/',    heavy: false },
    ];

    for (const step of transitions) {
      // Wait for any post-animation deferred chunks to settle before starting next measurement
      await evalJs(cdp, `new Promise((r) => setTimeout(r, 220))`);

      const m0 = await getPerfMetrics(cdp);
      const r = await evalJs(
        cdp,
        `window.__measureNav(${JSON.stringify(step.sel)}, ${JSON.stringify(step.prefix)}, false)`
      );
      const m1 = await getPerfMetrics(cdp);

      const layoutCount = Math.round((m1.LayoutCount || 0) - (m0.LayoutCount || 0));
      const layoutMs = Math.round(((m1.LayoutDuration || 0) - (m0.LayoutDuration || 0)) * 1000);
      const styleMs = Math.round(((m1.RecalcStyleDuration || 0) - (m0.RecalcStyleDuration || 0)) * 1000);
      const scriptMs = Math.round(((m1.ScriptDuration || 0) - (m0.ScriptDuration || 0)) * 1000);

      const maxAnimBudget = Math.round(70 * throttleScale);
      const maxSwapBudget = Math.round((step.heavy ? 260 : 160) * throttleScale);
      const maxLongTaskBudget = Math.round((step.heavy ? 240 : 140) * throttleScale);
      // Heavy /compare/ transitions also append deferred off-screen matrix rows in 6 tiny 5-row rAF chunks after IN finishes.
      const maxLayoutCount = step.heavy ? 14 : 10;

      const stepFails = [];
      if (!r.sentinelIntact) stepFails.push('full page reload detected (soft router bypassed)');
      if (r.maxAnimGapMs > maxAnimBudget) stepFails.push(`active animation hitch ${r.maxAnimGapMs}ms > ${maxAnimBudget}ms`);
      if (r.maxSwapGapMs > maxSwapBudget) stepFails.push(`swap stall ${r.maxSwapGapMs}ms > ${maxSwapBudget}ms`);
      if (r.maxLongTaskMs > maxLongTaskBudget) stepFails.push(`long task ${r.maxLongTaskMs}ms > ${maxLongTaskBudget}ms`);
      if (r.inFrameCount < 12) stepFails.push(`IN animation only rendered ${r.inFrameCount} frames (expected >= 12)`);
      if (r.firstInOpacity !== null && r.firstInOpacity > 0.25) {
        stepFails.push(`IN animation started mid-fade at opacity ${r.firstInOpacity} (expected <= 0.25)`);
      }
      if (layoutCount > maxLayoutCount) stepFails.push(`layout thrashing (${layoutCount} layouts > ${maxLayoutCount})`);

      for (const f of stepFails) failures.push(`[${name}] ${step.label}: ${f}`);

      results.push({
        suite: name,
        label: step.label,
        maxAnimGapMs: r.maxAnimGapMs,
        maxSwapGapMs: r.maxSwapGapMs,
        maxGapMs: r.maxGapMs,
        maxLongTaskMs: r.maxLongTaskMs,
        inFrameCount: r.inFrameCount,
        firstInOpacity: r.firstInOpacity,
        layoutCount,
        layoutMs,
        styleMs,
        scriptMs,
        ok: stepFails.length === 0,
      });
    }

    // Verify /compare/ interactive hydration after soft navigation (sort, toggle, score-tip, all rows)
    if (!viewport.mobile) {
      // Simulate an open tab with the previous, unversioned project list cached.
      await evalJs(cdp, `(async () => {
        const previous = await window.DitherCompare.prefetch('/compare/index.json');
        previous.projects = previous.projects.filter(p => p.slug !== 'goblins');
      })()`);
      await evalJs(cdp, `(() => { document.querySelector('nav.top a[data-nav-item="compare"]').click(); return window.__waitTransitionDone('/compare/'); })()`);
      const compareCheck = await evalJs(cdp, `new Promise((resolve, reject) => {
        const t0 = performance.now();
        const toggle = '#matrix-table [data-toggle="goblins"]';
        const count = parseInt(document.querySelector('#matrix-table th.name .id').textContent, 10);
        function waitRows() {
          const rows = document.querySelectorAll('#matrix-table [data-toggle]').length;
          if (rows === count && document.querySelector(toggle)) {
            document.querySelector(toggle).click();
            return waitSelected();
          }
          if (performance.now() - t0 > 3000) return reject(new Error('Deferred rows did not finish hydrating: ' + rows));
          requestAnimationFrame(waitRows);
        }
        function waitSelected() {
          const btn = document.querySelector(toggle);
          if (!btn || document.querySelectorAll('#matrix-table [data-toggle]').length !== count) {
            return reject(new Error('Selecting Goblins dropped a project from the matrix'));
          }
          if (btn.getAttribute('aria-pressed') === 'true' && document.querySelector('#compare-cards [data-remove="goblins"]')) {
            return testControls(count);
          }
          if (performance.now() - t0 > 3000) return reject(new Error('Goblins selection did not update the card'));
          requestAnimationFrame(waitSelected);
        }
        function testControls(initialRows) {
          const sortBtn = document.querySelector('#matrix-table th[data-tip-header="D1"] [data-sort="D1"]');
          if (!sortBtn) return reject(new Error('Missing D1 sort button'));
          sortBtn.click();
          const t1 = performance.now();
          function waitSorted() {
            const status = document.getElementById('sort-status')?.textContent || '';
            if (status.includes('D1')) {
              const cell = document.querySelector('#matrix-table td[data-tip-row]');
              cell.click();
              const tipOpen = document.getElementById('score-tip')?.classList.contains('show');
              return resolve({ initialRows, status: status.trim(), tipOpen });
            }
            if (performance.now() - t1 > 3000) return reject(new Error('Sort did not update status: ' + status));
            setTimeout(waitSorted, 30);
          }
          waitSorted();
        }
        waitRows();
      })`);
      if (!compareCheck.tipOpen) failures.push(`[${name}] Compare score-tip did not open on cell click`);

      // Verify prefers-reduced-motion: reduce skips animation delays cleanly
      await cdp.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      });
      const reducedRes = await evalJs(
        cdp,
        `window.__measureNav('nav.top a.brand', '/', true)`
      );
      if (!reducedRes.sentinelIntact || !reducedRes.reducedClean) {
        failures.push(`[${name}] prefers-reduced-motion did not swap cleanly (out=${reducedRes.outFrameCount}, in=${reducedRes.inFrameCount})`);
      }
      await cdp.send('Emulation.setEmulatedMedia', { features: [] });
    }

    if (consoleErrors.length) failures.push(`[${name}] Console errors: ${consoleErrors.join('; ')}`);
    if (pageErrors.length) failures.push(`[${name}] Uncaught page errors: ${pageErrors.join('; ')}`);
  } finally {
    await chrome.close();
  }

  return results;
}

async function runNoJsCheck(chromeBin, baseUrl, failures) {
  const chrome = await launchChrome(chromeBin);
  try {
    const { cdp } = chrome;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setScriptExecutionDisabled', { value: true });
    await navigateAndLoad(cdp, baseUrl + '/compare/');
    const check = await evalJs(cdp, `({
      rows: document.querySelectorAll('#matrix-table tbody tr').length,
      radarPolys: document.querySelectorAll('#radar polygon').length,
      cards: document.querySelectorAll('#compare-cards article.card').length,
      titledCells: document.querySelectorAll('#matrix-table td[title]').length,
    })`);
    if (check.rows < 40) failures.push(`[no-JS] /compare/ only rendered ${check.rows} rows`);
    if (check.radarPolys < 6) failures.push(`[no-JS] /compare/ radar SVG missing polygons (${check.radarPolys})`);
    if (check.cards < 2) failures.push(`[no-JS] /compare/ default cards missing (${check.cards})`);
    if (check.titledCells < 200) failures.push(`[no-JS] /compare/ native grading title tooltips missing (${check.titledCells})`);
    return check;
  } finally {
    await chrome.close();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const chromeBin = findChromeBinary();
  const { server, baseUrl } = await startStaticServer(opts.publicDir);
  const failures = [];

  try {
    const staticInfo = checkStaticInvariants(opts.publicDir, failures);

    const desktopResults = await runViewportSuite(chromeBin, baseUrl, {
      name: `Desktop 1280x800 (${opts.cpuThrottle}x CPU)`,
      viewport: { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false },
      cpuThrottle: opts.cpuThrottle,
    }, failures);

    const mobileResults = await runViewportSuite(chromeBin, baseUrl, {
      name: `Mobile 390x844 (${opts.cpuThrottle}x CPU)`,
      viewport: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
      cpuThrottle: opts.cpuThrottle,
    }, failures);

    const noJs = await runNoJsCheck(chromeBin, baseUrl, failures);
    const allResults = [...desktopResults, ...mobileResults];

    if (opts.json) {
      console.log(JSON.stringify({ staticInfo, noJs, results: allResults, failures }, null, 2));
    } else {
      console.log(`Static budgets: compare/index.html = ${staticInfo.compareHtmlKb} KB (<= 320 KB), no-JS rows=${noJs.rows}, cards=${noJs.cards}`);
      for (const suite of [`Desktop 1280x800 (${opts.cpuThrottle}x CPU)`, `Mobile 390x844 (${opts.cpuThrottle}x CPU)`]) {
        console.log(`\n=== ${suite} ===`);
        for (const r of allResults.filter((x) => x.suite === suite)) {
          const mark = r.ok ? 'PASS' : 'FAIL';
          console.log(
            `  [${mark}] ${r.label.padEnd(18)} | animGap=${String(r.maxAnimGapMs).padStart(3)}ms | swapGap=${String(r.maxSwapGapMs).padStart(3)}ms | longTask=${String(r.maxLongTaskMs).padStart(3)}ms | inFrames=${String(r.inFrameCount).padStart(2)} (op0=${r.firstInOpacity}) | lay=${String(r.layoutCount).padStart(2)}(${r.layoutMs}ms) sty=${r.styleMs}ms js=${r.scriptMs}ms`
          );
        }
      }
      if (failures.length) {
        console.error(`\nFAILED (${failures.length}):`);
        for (const f of failures) console.error('  - ' + f);
      } else {
        console.log(`\nALL ${allResults.length} TRANSITIONS + HYDRATION + REDUCED-MOTION + NO-JS CHECKS PASSED.`);
      }
    }

    if (failures.length) process.exitCode = 1;
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
