// Shared browser/static-file helpers for the evaluation verifiers.
// Playwright is resolved from the sibling verification/web package; no global install is assumed.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export function loadPlaywright() {
  const webRoot = path.resolve(here, '..', 'web');
  const packagePath = path.join(webRoot, 'package.json');
  if (!fs.existsSync(packagePath)) throw new Error(`Missing verification/web/package.json beside ${here}`);
  const require = createRequire(packagePath);
  try {
    return require('playwright');
  } catch (error) {
    throw new Error(`Playwright is not installed in ${webRoot}. Run "npm.cmd ci" there first. (${error.message})`);
  }
}

export async function launchBrowser(pw) {
  const channel = process.env.PW_CHANNEL || 'msedge';
  return pw.chromium.launch({ channel, headless: true });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2'
};

// Fetch port blocking also applies to loopback. Some Windows hosts allocate from 1024.
const UNSAFE_PORTS = new Set([1719, 1720, 1723, 2049, 3659, 4045, 4190, 5060, 5061,
  6000, 6566, 6665, 6666, 6667, 6668, 6669, 6679, 6697, 10080]);

export async function startStaticServer(root) {
  const baseRoot = path.resolve(root);
  const server = http.createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (url.pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      let file = path.resolve(baseRoot, '.' + decodeURIComponent(url.pathname));
      if (file !== baseRoot && !file.startsWith(baseRoot + path.sep)) { res.writeHead(403); res.end(); return; }
      if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-store'
      });
      fs.createReadStream(file).pipe(res);
    } catch {
      res.writeHead(404); res.end('not found');
    }
  });
  let base = '';
  for (let attempt = 0; attempt < 20; attempt++) {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const port = server.address().port;
    if (port >= 1024 && !UNSAFE_PORTS.has(port)) {
      base = `http://127.0.0.1:${port}`;
      break;
    }
    await new Promise(resolve => server.close(resolve));
  }
  if (!base) throw new Error('Could not bind a Chromium-safe local verification port');
  return { server, base };
}

export async function stopServer(server) {
  if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}

export async function visibleControls(page) {
  return page.evaluate(() => {
    const nodes = [...document.querySelectorAll('button, a[href], [role="button"], [role="tab"], select, summary, [role="menuitem"]')];
    return nodes
      .filter(node => {
        if (node.closest('.skip-link')) return false;
        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
      })
      .map(node => (node.getAttribute('aria-label') || node.innerText || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  });
}

export async function hasVisibleDialog(page) {
  return page.evaluate(() => {
    const nodes = [...document.querySelectorAll('dialog[open], [role="dialog"]')];
    return nodes.some(node => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
    });
  });
}

// Measures whether records are actually visible in the initial viewport and whether
// a bottom action dock/overlay covers them. It uses real element geometry and scroll clips.
export async function measureRecordLayout(page) {
  return page.evaluate(() => {
    const isVisible = node => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
    };
    const list = document.querySelector('[data-doc-list]');
    if (!list) return { hasList: false, rows: [], completeCount: 0, dock: null, dockOverlapsRows: false, dockOverlapsScroller: false, listOverflow: false };
    const dock = document.querySelector('.action-dock, [data-action-dock]');
    const dockRect = dock && isVisible(dock) ? dock.getBoundingClientRect() : null;
    const clipOf = node => {
      const raw = node.getBoundingClientRect();
      let top = raw.top, bottom = raw.bottom, left = raw.left, right = raw.right;
      for (let parent = node.parentElement; parent && parent !== document.documentElement; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (/(auto|scroll)/.test(style.overflowY)) {
          const rect = parent.getBoundingClientRect();
          top = Math.max(top, rect.top);
          bottom = Math.min(bottom, rect.bottom);
        }
        if (/(auto|scroll)/.test(style.overflowX)) {
          const rect = parent.getBoundingClientRect();
          left = Math.max(left, rect.left);
          right = Math.min(right, rect.right);
        }
      }
      return { raw, top: Math.max(top, 0), bottom: Math.min(bottom, innerHeight), left: Math.max(left, 0), right: Math.min(right, innerWidth) };
    };
    const rows = [...list.querySelectorAll(':scope > li')].map(node => {
      if (!isVisible(node)) return { id: node.dataset.docId || '', visible: false, fullyVisible: false, dockOverlap: false };
      const clip = clipOf(node);
      const visiblePx = Math.max(0, clip.bottom - clip.top);
      const fullyVisible = visiblePx >= clip.raw.height - 1 && clip.raw.top >= -1 && clip.raw.bottom <= innerHeight + 1;
      const dockOverlap = Boolean(dockRect && visiblePx > 1 && !(clip.bottom <= dockRect.top + 1 || clip.top >= dockRect.bottom - 1));
      return {
        id: node.dataset.docId || '',
        visible: visiblePx > 1,
        fullyVisible,
        dockOverlap,
        top: Math.round(clip.raw.top),
        bottom: Math.round(clip.raw.bottom),
        height: Math.round(clip.raw.height)
      };
    });
    const scroller = list.closest('.queue') || list.parentElement || list;
    const scrollerRect = scroller.getBoundingClientRect();
    const scrollerBottom = Math.min(scrollerRect.bottom, innerHeight);
    const dockOverlapsScroller = Boolean(dockRect && scrollerRect.top < dockRect.bottom - 1 && scrollerBottom > dockRect.top + 1);
    return {
      hasList: true,
      viewport: [innerWidth, innerHeight],
      rows,
      completeCount: rows.filter(row => row.fullyVisible).length,
      dock: dockRect ? { top: Math.round(dockRect.top), bottom: Math.round(dockRect.bottom), height: Math.round(dockRect.height) } : null,
      dockOverlapsRows: rows.some(row => row.dockOverlap),
      dockOverlapsScroller,
      listOverflow: list.scrollWidth > list.clientWidth + 1
    };
  });
}
