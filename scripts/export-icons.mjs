// Export the extension icons from their SVG sources with headless Chrome.
// Usage: node scripts/export-icons.mjs
// 16 and 32 px use hand-tuned sources; 48 and 128 px scale the master icon.svg.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const assets = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function withChrome(work) {
  const profile = mkdtempSync(join(tmpdir(), 'icons-'));
  const chrome = spawn(CHROME, [`--user-data-dir=${profile}`, '--headless=new', '--remote-debugging-pipe',
    '--no-first-run', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const [out, inp] = [chrome.stdio[3], chrome.stdio[4]];
  let nextId = 1;
  let buffer = '';
  const pending = new Map();
  inp.on('data', chunk => {
    buffer += chunk;
    for (let end; (end = buffer.indexOf('\0')) >= 0; buffer = buffer.slice(end + 1)) {
      const message = JSON.parse(buffer.slice(0, end));
      const waiter = pending.get(message.id);
      if (!waiter) continue;
      pending.delete(message.id);
      message.error ? waiter.reject(new Error(message.error.message)) : waiter.resolve(message.result);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    out.write(`${JSON.stringify({ id, method, params, ...(sessionId && { sessionId }) })}\0`);
  });

  // Render an HTML document at width×height CSS px (scale = device pixel ratio) and return PNG bytes.
  async function render(html, width, height, { scale = 1, transparent = true } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false }, sessionId);
    if (transparent) await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }, sessionId);
    await send('Page.enable', {}, sessionId);
    const { frameTree } = await send('Page.getFrameTree', {}, sessionId);
    await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html }, sessionId);
    await sleep(150);
    const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width, height, scale: 1 } }, sessionId);
    await send('Target.closeTarget', { targetId });
    return Buffer.from(data, 'base64');
  }

  try {
    return await work(render);
  } finally {
    chrome.kill();
    await sleep(300);
    rmSync(profile, { recursive: true, force: true });
  }
}

export const svgPage = (svg, size) =>
  `<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`;

export const SOURCES = { 16: 'icon-16.svg', 32: 'icon-32.svg', 48: 'icon.svg', 128: 'icon.svg' };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await withChrome(async render => {
    for (const [size, source] of Object.entries(SOURCES)) {
      const svg = readFileSync(join(assets, source), 'utf8');
      writeFileSync(join(assets, `icon-${size}.png`), await render(svgPage(svg, size), Number(size), Number(size)));
      console.log(`assets/icon-${size}.png  ← ${source}`);
    }
  });
}
