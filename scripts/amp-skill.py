"""Build the text-only Amp edition. Download GitHub images only on demand."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'release/using-productcraft'


def hosted_lookup(data):
    hook = b'  if (files.every('
    if data.count(hook) != 1:
        raise ValueError('Review the Pro image lookup hook')
    return data.replace(hook, b'''  try {
    const { getImage } = await import('./github-atlas.mjs');
    for (const image of [proof.image, proof.detail, proof.other]) await getImage(path.basename(image));
  } catch (error) {
    result.imageError = error.message;
  }
  if (!result.imageError && files.every(''')


def verify(target, online=False):
    with TemporaryDirectory() as temp:
        env = {**os.environ, 'TMPDIR': temp, 'TMP': temp, 'TEMP': temp, 'XDG_CACHE_HOME': temp,
               'PRODUCTCRAFT_OFFLINE': '0' if online else '1'}
        for mode in ('core', 'pro'):
            result = subprocess.check_output(['node', target / 'prepare.mjs', mode], env=env)
            root = Path(result.decode().strip())
            expected = SOURCE / mode
            paths = {p.relative_to(expected) for p in expected.rglob('*') if p.is_file()}
            images = {p for p in paths if p.suffix == '.png'}
            extras = {Path('tools/github-atlas.mjs'), Path('design/atlas/github.json')} if mode == 'pro' else set()
            if (paths - images) | extras != {p.relative_to(root) for p in root.rglob('*') if p.is_file()}:
                raise ValueError(f'Incomplete {mode} extraction')
            for path in paths - images:
                data = (expected / path).read_bytes()
                if mode == 'pro' and path == Path('tools/look.mjs'):
                    data = hosted_lookup(data)
                if mode == 'pro' and path == Path('guide.md'):
                    data = data.replace('这是本地文本检索。'.encode(), '文本匹配在本地完成，命中后按需获取参考图。'.encode())
                if (root / path).read_bytes() != data:
                    raise ValueError(path)
            if mode == 'pro':
                lookup = ['node', root / 'tools/look.mjs']
                offline = {**env, 'PRODUCTCRAFT_OFFLINE': '1'}
                miss = subprocess.run([*lookup, '编号逐件只读'], env=offline, capture_output=True)
                if miss.returncode != 2 or not json.loads(miss.stdout).get('imageError'):
                    raise ValueError('Missing image was not reported')
                index = json.loads((root / 'design/atlas/github.json').read_bytes())
                if set(index) != {p.name for p in images}:
                    raise ValueError('Incomplete image index')
                if not online:
                    cache = Path(temp) / 'using-productcraft/atlas'
                    cache.mkdir(parents=True)
                    for image in images:
                        (cache / (index[image.name] + '.png')).write_bytes((expected / image).read_bytes())
                for cue, study in [('同名', 'A'), ('编号', 'B'), ('位置', 'C'), ('外形', 'D')]:
                    data = subprocess.check_output([*lookup, cue + '逐件只读'], env=env)
                    if json.loads(data)['proof']['id'] != study:
                        raise ValueError(cue)
                    if study == 'A' and {p.name for p in root.rglob('*.png')} != {'A.png', 'A-live.png', 'sheet06.png'}:
                        raise ValueError('Unexpected eager downloads')
                for image in sorted(images):
                    if not (root / image).exists():
                        subprocess.check_output(['node', root / 'tools/github-atlas.mjs', '--image', image.name], env=env)
                    if (root / image).read_bytes() != (expected / image).read_bytes():
                        raise ValueError(image)
                (root / 'design/atlas/B.png').unlink()
                subprocess.check_output([*lookup, '编号逐件只读'], env=offline)
                (root / 'design/atlas/B.png').write_bytes(b'corrupt')
                (Path(temp) / 'using-productcraft/atlas' / (index['B.png'] + '.png')).write_bytes(b'corrupt')
                failed = subprocess.run([*lookup, '编号逐件收藏'], env=offline, capture_output=True, check=True)
                if json.loads(failed.stdout)['status'] != 'component-only':
                    raise ValueError('Corrupt image accepted')
            print(mode, len(paths), 'resources verified')


def build(output):
    files = {}
    images = {}
    manifest = json.loads((SOURCE / 'package-manifest.json').read_bytes())
    for mode in ('core', 'pro'):
        fixtures = {}
        for name, digest in manifest['files'].items():
            if not name.startswith(mode + '/'):
                continue
            data = (SOURCE / name).read_bytes()
            if hashlib.sha256(data).hexdigest() != digest:
                raise ValueError(name)
            if name.endswith('.png'):
                images[Path(name).name] = digest
            elif name == 'pro/tools/look.mjs':
                files[name] = hosted_lookup(data)
            elif name == 'pro/guide.md':
                files[name] = data.replace('这是本地文本检索。'.encode(), '文本匹配在本地完成，命中后按需获取参考图。'.encode())
            elif name.startswith((mode + '/verification/web/', mode + '/verification/desktop/wpf/',
                                  mode + '/verification/design-system/')) and not name.endswith('.md'):
                fixtures[name.split('/', 1)[1]] = data.decode('utf8')
            else:
                files[name] = data
        files[mode + '/fixtures.json'] = json.dumps(fixtures, ensure_ascii=False).encode()
    files['pro/design/atlas/github.json'] = json.dumps(images, indent=2).encode()
    files['pro/tools/github-atlas.mjs'] = (ROOT / 'entry/pro/github-atlas.mjs').read_bytes()
    files['prepare.mjs'] = (ROOT / 'entry/prepare.mjs').read_bytes()
    entry = (SOURCE / 'SKILL.md').read_text(encoding='utf8').split('从宿主提供的本技能安装目录')[0]
    files['SKILL.md'] = (entry + (ROOT / 'entry/amp.md.in').read_text(encoding='utf8')).encode()
    files['checksums.json'] = json.dumps({k: hashlib.sha256(v).hexdigest() for k, v in files.items()}).encode()
    if len(files) > 200 or max(map(len, files.values())) > 10 * 1024**2 or sum(map(len, files.values())) > 25 * 1024**2:
        raise ValueError('Amp skill limit exceeded')
    target = output / SOURCE.name
    target.mkdir(parents=True)
    for name, data in files.items():
        data.decode('utf8')
        dest = target / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
    verify(target)
    print(manifest['version'], len(files), 'text files, bytes:', sum(map(len, files.values())))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--verify', action='store_true', help='Check an existing Amp skill directory instead')
    args = parser.parse_args()
    if args.verify:
        verify(args.output, online=True)
    else:
        build(args.output)
