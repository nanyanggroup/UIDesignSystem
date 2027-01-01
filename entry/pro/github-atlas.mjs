import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const atlas = fileURLToPath(new URL('../design/atlas/', import.meta.url));
const images = JSON.parse(fs.readFileSync(path.join(atlas, 'github.json'), 'utf8'));
const cache = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache'), 'using-productcraft', 'atlas');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

// Pin the release rather than reading mutable main. No task text or credentials leave the host.
const origin = 'https://raw.githubusercontent.com/nanyanggroup/UIDesignSystem/a6b1673c773f61681c749b5a9c2aec8caa2f5fc6/release/using-productcraft/pro/design/atlas/';

function readValid(file, sha256) {
  try {
    if (!fs.lstatSync(file).isFile()) return;
    const data = fs.readFileSync(file);
    if (digest(data) === sha256) return data;
  } catch { /* Missing or unreadable cache. */ }
}

export async function getImage(name) {
  if (!Object.hasOwn(images, name)) throw new Error(`Unknown atlas image: ${name}`);
  const sha256 = images[name];
  const dest = path.join(atlas, name);
  if (readValid(dest, sha256)) return dest;
  const cached = path.join(cache, sha256 + '.png');
  let data = readValid(cached, sha256);
  if (!data) {
    if (process.env.PRODUCTCRAFT_OFFLINE === '1') throw new Error(`${name} 无可用离线缓存，视觉未验。`);
    const response = await fetch(origin + encodeURIComponent(name), {
      signal: AbortSignal.timeout(15000), redirect: 'error', credentials: 'omit'
    });
    if (!response.ok) throw new Error(`${name}: GitHub HTTP ${response.status}`);
    data = Buffer.from(await response.arrayBuffer());
    if (digest(data) !== sha256) throw new Error(`${name} 校验失败，视觉未验。`);
    const tmp = cached + '.' + randomUUID();
    try {
      fs.mkdirSync(cache, { recursive: true, mode: 0o700 });
      fs.writeFileSync(tmp, data, { flag: 'wx', mode: 0o600 });
      fs.renameSync(tmp, cached);
    } catch {
      fs.rmSync(tmp, { force: true });
      console.error('无法写入图集缓存，本次仅在临时目录使用。');
    }
  }
  const tmp = dest + '.' + randomUUID();
  fs.writeFileSync(tmp, data, { flag: 'wx' });
  fs.renameSync(tmp, dest);
  return dest;
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === '--image') {
  try {
    console.log(await getImage(process.argv[3]));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
