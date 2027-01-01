"""Build the text-only Amp edition from a verified standalone release (requires Pillow)."""
import argparse
import base64
import hashlib
import io
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'release/using-productcraft'


def verify(target):
    with TemporaryDirectory() as temp:
        for mode in ('core', 'pro'):
            result = subprocess.check_output(['node', target / 'prepare.mjs', mode],
                                             env={**os.environ, 'TMPDIR': temp, 'TMP': temp, 'TEMP': temp})
            root = Path(result.decode().strip())
            expected = SOURCE / mode
            paths = {p.relative_to(expected) for p in expected.rglob('*') if p.is_file()}
            if paths != {p.relative_to(root) for p in root.rglob('*') if p.is_file()}:
                raise ValueError(f'Incomplete {mode} extraction')
            for path in paths:
                if path.suffix == '.png':
                    with Image.open(expected / path) as a, Image.open(root / path) as b:
                        if (a.size, a.mode, a.tobytes()) != (b.size, b.mode, b.tobytes()):
                            raise ValueError(path)
                elif (root / path).read_bytes() != (expected / path).read_bytes():
                    raise ValueError(path)
            if mode == 'pro':
                for cue, study in [('同名', 'A'), ('编号', 'B'), ('位置', 'C'), ('外形', 'D')]:
                    data = subprocess.check_output(['node', root / 'tools/look.mjs', cue + '逐件只读'])
                    if json.loads(data)['proof']['id'] != study:
                        raise ValueError(cue)
            print(mode, len(paths), 'resources verified')


def build(output):
    files = {}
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
                # Recompress pixels, never quantize or resize. Keep the smaller PNG.
                image = Image.open(io.BytesIO(data))
                buf = io.BytesIO()
                image.save(buf, format='PNG', optimize=True)
                if len(buf.getvalue()) < len(data) and not image.info:
                    data = buf.getvalue()
                files[name + '.txt'] = base64.b64encode(data) + b'\n'
            elif name.startswith((mode + '/verification/web/', mode + '/verification/desktop/wpf/',
                                  mode + '/verification/design-system/')) and not name.endswith('.md'):
                fixtures[name.split('/', 1)[1]] = data.decode('utf8')
            else:
                files[name] = data
        files[mode + '/fixtures.json'] = json.dumps(fixtures, ensure_ascii=False).encode()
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
    (verify if args.verify else build)(args.output)
