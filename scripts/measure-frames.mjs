// Frame-budget measurement for scrolltrigger-recipes.
// Headless Chrome, 1440x900, CPU throttled 4x via CDP. One scripted scroll pass per run, top to bottom
// at a constant 12 px per animation frame. Records requestAnimationFrame intervals during the pass.
// "Dropped" = an interval over 25 ms, i.e. a missed 60 Hz vsync. 3 runs per recipe, median reported.
// Usage: npm run measure [-- 01-pinned-story 02-clip-reveal ...]  (builds first; serves dist/ itself)
import { existsSync, readdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const CHROME_CANDIDATES = {
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ],
  linux: [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
    '/opt/google/chrome/chrome',
  ],
  win32: [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    ...(process.env.LOCALAPPDATA ? [`${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`] : []),
  ],
};

const findChrome = () => {
  const found = (CHROME_CANDIDATES[process.platform] ?? []).find((path) => existsSync(path));
  return found ?? process.env.CHROME_PATH;
};

const executablePath = findChrome();
if (!executablePath) {
  console.error('Chrome not found. Install Chrome or Chromium, or set CHROME_PATH to its executable.');
  process.exit(1);
}

const RUNS = 3;
const server = await preview({ preview: { port: 5193, strictPort: true } });
const BASE = 'http://localhost:5193';
const RECIPES = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync('recipes', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

const results = {};
for (const slug of RECIPES) {
  const runs = [];
  for (let r = 0; r < RUNS; r++) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
    const cdp = await page.createCDPSession();
    await page.goto(`${BASE}/recipes/${slug}/`, { waitUntil: 'networkidle0' });
    await new Promise((res) => setTimeout(res, 1500)); // let procedural frames (05) finish generating
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const out = await page.evaluate(async () => {
      const gl = document.createElement('canvas').getContext('webgl');
      const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
      window.scrollTo(0, 0);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const max = document.documentElement.scrollHeight - innerHeight;
      const deltas = [];
      let last = performance.now();
      await new Promise((done) => {
        const step = (now) => {
          deltas.push(now - last);
          last = now;
          if (scrollY >= max - 1) return done();
          window.scrollBy(0, 12);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      return { deltas: deltas.slice(1), renderer, height: max };
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await page.close();
    const d = out.deltas;
    runs.push({
      frames: d.length,
      dropped: (100 * d.filter((x) => x > 25).length) / d.length,
      over167: (100 * d.filter((x) => x > 16.7).length) / d.length,
      longest: Math.max(...d),
      p95: [...d].sort((a, b) => a - b)[Math.floor(d.length * 0.95)],
      renderer: out.renderer,
      scroll: out.height,
    });
  }
  results[slug] = {
    runs: runs.length,
    frames: median(runs.map((x) => x.frames)),
    droppedPct: +median(runs.map((x) => x.dropped)).toFixed(1),
    over167Pct: +median(runs.map((x) => x.over167)).toFixed(1),
    p95Ms: +median(runs.map((x) => x.p95)).toFixed(1),
    longestMs: +median(runs.map((x) => x.longest)).toFixed(1),
    renderer: runs[0].renderer,
    scrollPx: runs[0].scroll,
  };
  console.log(slug, JSON.stringify(results[slug]));
}
await browser.close();
await server.close();
