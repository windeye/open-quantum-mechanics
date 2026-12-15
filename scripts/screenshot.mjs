import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium } from 'playwright-core';

const url = process.argv[2] ?? 'http://127.0.0.1:4321/';
const out = process.argv[3] ?? '.screenshots/desktop.png';
const width = Number(process.argv[4] ?? 1440);
const height = Number(process.argv[5] ?? 1200);
const fullPage = process.argv.includes('--full');

mkdirSync(dirname(out), { recursive: true });

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: [
    '--no-sandbox',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
  ],
});

const page = await browser.newPage({
  viewport: { width, height },
  deviceScaleFactor: 1,
});

page.on('console', (message) => {
  console.log(`[console:${message.type()}] ${message.text()}`);
});
page.on('pageerror', (error) => {
  console.log(`[pageerror] ${error.message}`);
});

await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(4500);

const diagnostics = await page.evaluate(() => {
  const canvas = document.querySelector('.stage-canvas canvas');
  const labels = [...document.querySelectorAll('.bloch-axis-label')].map(
    (element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return {
        text: element.textContent,
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        visibility: style.visibility,
        opacity: style.opacity,
        color: style.color,
        zIndex: style.zIndex,
      };
    },
  );

  let renderer = null;
  if (canvas) {
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (gl) {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      renderer = info
        ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER);
    }
  }

  const stageCanvas = document.querySelector('.stage-canvas');
  return {
    canvas: canvas
      ? {
          width: canvas.width,
          height: canvas.height,
          renderer,
          style: canvas.getAttribute('style'),
        }
      : null,
    labels,
    stageCanvasRect: stageCanvas?.getBoundingClientRect().toJSON(),
    viewport: { width: window.innerWidth, height: window.innerHeight },
    documentWidth: document.documentElement.scrollWidth,
  };
});

console.log(JSON.stringify(diagnostics, null, 2));
await page.screenshot({ path: out, fullPage });
await browser.close();
