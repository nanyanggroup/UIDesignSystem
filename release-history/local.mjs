// Local only. Never overwrite an unrecognised file or an edited install.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import os from 'node:os';

const [action, folder, project] = process.argv.slice(2);
assert(['install', 'withdraw', 'check'].includes(action) && folder && project, 'node local.mjs install|withdraw|check version-folder existing-project');
const target = fs.realpathSync(project);
assert(fs.statSync(target).isDirectory() && target !== path.parse(target).root);
const { archive, sha256, files } = JSON.parse(fs.readFileSync(path.join(folder, 'manifest.json')));
const hash = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const zip = path.resolve(folder, archive);
assert.equal(hash(zip), sha256, 'ZIP 校验失败');
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-local-'));
try {
  execFileSync('tar.exe', ['-xf', zip, '-C', stage]);
  const paths = Object.keys(files).sort();
  assert.deepEqual(fs.readdirSync(stage,{recursive:true}).filter(f=>fs.lstatSync(path.join(stage,f)).isFile()).sort(), paths);
  const roots = ['.agents/skills/using-productcraft', '.ai-design'];
  for (const name of paths) {
    assert(roots.some(r=>name.replaceAll('\\','/').startsWith(r+'/')));
    assert.equal(hash(path.join(stage,name)),files[name]);
  }
  const exists = p => fs.lstatSync(p,{throwIfNoEntry:false});
  for (const r of ['.agents', '.agents/skills', ...roots]) {
    const entry = exists(path.join(target,r));
    assert(!entry || entry.isDirectory() && !entry.isSymbolicLink(),`不处理链接或同名文件：${r}`);
  }
  if (action === 'install') {
    for (const r of roots) assert(!exists(path.join(target,r)),`已有 ${r}，请先核对并撤回旧版`);
    for (const r of fs.readdirSync(path.join(stage,'.ai-design/skills'))) assert(!exists(path.join(target,'.agents/skills',r)),`已有独立技能 ${r}`);
  } else {
    const actual = [];
    for (const r of roots) for (const item of fs.readdirSync(path.join(target,r),{recursive:true})) {
      const name = path.join(r,item), file = path.join(target,name), stat = fs.lstatSync(file);
      assert(!stat.isSymbolicLink(),name);
      if (stat.isDirectory()) continue;
      assert.equal(hash(file),files[name],`发现改动：${name}`);
      actual.push(name);
    }
    assert.deepEqual(actual.sort(), paths, '安装不完整');
  }
  if (action !== 'check') {
    const temp = fs.mkdtempSync(path.join(target,'.productcraft-local-'));
    const moved = [];
    try {
      if (action === 'install') fs.cpSync(stage,temp,{recursive:true});
      for (const r of roots) {
        const [from,to] = action === 'install' ? [temp,target] : [target,temp];
        const src = path.join(from,r), dest = path.join(to,r);
        fs.mkdirSync(path.dirname(dest),{recursive:true});
        fs.renameSync(src,dest); moved.push([src,dest]);
      }
    } catch (e) {
      for (const [src,dest] of moved.reverse()) fs.renameSync(dest,src);
      throw e;
    }
    if (action === 'withdraw') console.log('原文件保留在',temp);
    else fs.rmSync(temp,{recursive:true,force:true});
  }
  console.log(action, paths.length, sha256);
} finally { fs.rmSync(stage,{recursive:true,force:true}); }
