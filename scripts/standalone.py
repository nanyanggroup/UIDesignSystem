"""Build one movable skill from the two verified standalone editions."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
NAME = 'using-productcraft'
SOURCE = ROOT / 'release-history/ProductCraft-duo.zip'
PIN = 'aa520db8c539f73037cb1d6af6de661af377f163f0ea231735507c62d453a931'


def build(output):
    if sha256(SOURCE.read_bytes()).hexdigest() != PIN:
        raise ValueError('Unexpected source archive')
    files = {'SKILL.md': (ROOT / 'entry/unified.md.in').read_bytes(),
             'manage.mjs': (ROOT / 'scripts/standalone-install.mjs').read_bytes()}
    versions = {}
    with ZipFile(SOURCE) as old:
        for mode, entry in [('core', NAME), ('pro', NAME + '-pro')]:
            manifest = json.loads(old.read(entry + '/package-manifest.json'))
            versions[mode] = manifest['version']
            summaries = []
            for path, digest in manifest['files'].items():
                data = old.read(entry + '/' + path)
                if sha256(data).hexdigest() != digest:
                    raise ValueError(path)
                if path == 'manage.mjs':
                    continue
                if path == 'tools/route.mjs':
                    data = (ROOT / path).read_bytes().replace(b'/SKILL.md', b'/guide.md')
                    if mode == 'pro':
                        hook = b'export function routeTask('
                        if data.count(hook) != 1:
                            raise ValueError('Review the Pro routing extension')
                        data = data.replace(hook, b'''import { routeForm } from './route-form.mjs';
export function routeTask(task, options) {
  const plan = baseRoute(task, options);
  return routeForm(plan, RouteError);
}
function baseRoute(''')
                if path == 'engineering/routing.md':
                    data = (ROOT / path).read_bytes().replace(b'.ai-design/', b'')
                if path in ('cheatsheets/performance.md', 'skills/building-interface-systems/references/platform-craft.md'):
                    data = (ROOT / path).read_bytes()
                if path == 'tools/look.mjs':
                    data = (ROOT / 'entry/pro/look.mjs').read_bytes()
                if mode == 'pro' and path == 'engineering/routing.json':
                    config = json.loads(data)
                    config['allowed']['deliverable'].append('commercial-form')
                    config['deliverables']['commercial-form'] = dict(
                        kind='visual', label='商业单据与双语套打', includeShaping=False, includeBuilding=False,
                        domainReferences=['design/commercial-form.md', 'tools/check-form.mjs'],
                        gate='先锁字段、绑定、纸型和签批区，再按核对顺序安排表头与明细。',
                        acceptance='逐页反查对象、金额或数量，记录误配、漏行与签批断页。')
                    config['atlas'] = dict(charter='design/atlas/charter.md', lookup='tools/look.mjs',
                                           mark='design/atlas/mark.html', authorize='design/atlas/action.html',
                                           verify='verification/evaluation/verify-action.mjs')
                    data = (json.dumps(config, ensure_ascii=False, indent=2) + '\n').encode()
                if mode == 'pro' and path == 'skills/exploring-design-directions/guide.md':
                    data = data.replace(b'At exploration use', b'Only at product UI exploration use')
                if path == 'SKILL.md':
                    path = 'guide.md'
                    text = data.decode()
                    text = text[text.index('# ProductCraft: route'):]
                    text = text.replace('New product, new page, redesign or unresolved visual language:',
                                        'Only for product routes that include exploration, at the listed stages:')
                    text = text.replace('新产品或核心改版，先说清谁在比什么、哪些能分别撤销。',
                                        '仅在产品界面的探索阶段执行以下检索和试用。先区分只读、个人标记与授权操作，不能从逐件查看推断允许写入。')
                    text = text.replace('涉及逐项操作，在创建首稿文件前亲自运行',
                                        '涉及写入且样例与实际权限相符时，在隔离环境中创建首稿前亲自运行')
                    text = text.replace('漏检时个人记号用', '仍限产品探索：漏检时个人记号用')
                    text = text.replace('再读 `design/atlas/charter.md`。小修只回归受影响状态。',
                                        '按 `design/atlas/charter.md` 核对证据。校样、验收与小修不重开探索。')
                    resources = (ROOT / 'entry/resources.md.in').read_text(encoding='utf-8').rstrip()
                    if mode == 'pro':
                        resources += '\n- 追查设计样本、适用条件和反例时读 `design/atlas/ledger.md`。'
                    text = text.replace('## Provenance', resources + '\n\n## Provenance')
                    data = text.replace('以宿主加载的本文件所在目录', '以本指南所在目录').encode()
                if path == 'templates/project-setup.md':
                    text = data.decode().split('## 旧双目录安装参考')[0].rstrip() + '\n'
                    text = text.replace(entry, NAME).replace('This folder contains', 'The outer using-productcraft folder contains')
                    data = text.replace('从独立的解压源运行', '在外层 using-productcraft 解压源运行').encode()
                if path == 'verification/design-system/design-spec.json':
                    spec = json.loads(data)
                    for decision in spec['decisions']:
                        for evidence in decision['evidence']:
                            if evidence['ref'].startswith(('.amp/in/', 'case-studies/')):
                                summaries.append(f"- {decision['id']}（{Path(evidence['ref']).name}）：{evidence['note']}")
                                evidence['kind'] = 'historical-summary'
                                evidence['ref'] = 'verification/design-system/README.md'
                                evidence['note'] += '（历史记录摘要，原件未随包分发）'
                    data = (json.dumps(spec, ensure_ascii=False, indent=2) + '\n').encode()
                if path.startswith('verification/') and path.endswith('/README.md'):
                    text = data.decode().replace('`.amp/in/artifacts/productcraft-20261228/candidate-before.zip`',
                                                 '历史候选包（未分发，缺少原件时不能复跑该对照）')
                    data = text.replace('.amp/in/artifacts/', 'evidence/').encode()
                files[mode + '/' + path] = data
            files[mode + '/verification/design-system/README.md'] += (
                '\n## 历史记录摘要\n\n以下文件名仅标识来源，原件不随包分发。请在目标环境重新实测。\n\n'
                + '\n'.join(summaries) + '\n').encode()
    for path in ['design/commercial-form.md', 'tools/route-form.mjs', 'tools/check-form.mjs']:
        files['pro/' + path] = (ROOT / 'entry/pro' / Path(path).name).read_bytes()
    for path in ['pro/guide.md', 'pro/engineering/routing.md']:
        title, body = files[path].split(b'\n', 1)
        files[path] = title + ('\n\n付款、凭证、商业发票、物流和 ERP 双语印刷表单用 '
                               '`--deliverable commercial-form --platform print`，先读资源根的 '
                               '`design/commercial-form.md`，无 Node 也按该文执行。仅核对打印输出时跳过产品交互和海报要求。'
                               '海报、财报、网页表格和纯错字不走此分支。\n').encode() + body
    manifest = dict(version='unified.5-rc.1', modes=versions, source=PIN,
                    files={k: sha256(v).hexdigest() for k, v in sorted(files.items())})
    files['package-manifest.json'] = (json.dumps(manifest, indent=2) + '\n').encode()
    folder = output / 'release' / NAME
    archive = output / 'release-history' / (NAME + '.zip')
    if folder.parent.exists() or archive.exists():
        raise FileExistsError('Choose a fresh output directory')
    archive.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=archive.parent) as temp:
        staged = Path(temp) / NAME
        for name, data in sorted(files.items()):
            target = staged / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
        subprocess.run(['node', ROOT / 'scripts/validate.mjs', staged, '--portable'], check=True)
        with ZipFile(archive, 'x') as bundle:
            for name, data in sorted(files.items()):
                info = ZipInfo(NAME + '/' + name)
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                bundle.writestr(info, data, compress_type=ZIP_DEFLATED)
        folder.parent.mkdir()
        staged.rename(folder)
    print(len(files), 'files', versions, sha256(archive.read_bytes()).hexdigest())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    build(parser.parse_args().output)
