# ProductCraft 本地发行说明

本目录只供本机项目使用。`1.1.0-preview.9` 是保留的回退版本。`2.0.0-candidate.8.1` 是最后一轮实测包内的版本号，沿用构建时的标识。第九轮修订指实验顺序，不改包内版本。每个目录中的 `manifest.json` 列出 ZIP 和每个文件的 SHA-256。

## 从检出目录复验源码

根目录保留 preview.9。[候选源码](2.0.0-candidate.8.1/source/)包含与候选安装包逐字节对应的 124 个资源，以及安装器、校验器、测试和包定义。两版共享的原件、文档与历史案例只存一份。从仓库根目录运行以下命令，在新目录中组合源码，不覆盖现用版。使用与发布包对应的提交。

```powershell
$work = Join-Path $env:TEMP ('ProductCraft-source-' + [guid]::NewGuid())
New-Item -ItemType Directory $work
git archive -o "$work/base.tar" HEAD archive design docs case-studies prompts prototypes
tar -xf "$work/base.tar" -C $work
Remove-Item "$work/base.tar"
Copy-Item releases/2.0.0-candidate.8.1/source/* $work -Recurse -Force
Push-Location $work
node scripts/validate.mjs
npm.cmd test
Pop-Location
```

[验收摘要](RESULTS.md)随仓库提供。原卷、分组、录像、日志与私人评审只在原机的 `.amp/in/` 中保存，不属于 Git 检出或安装包。历史资料中的知识库链接需要原有权限。

## 先在独立项目试用

Windows 需要 Node.js 22 以上版本和系统的 `tar.exe`。在本目录打开 PowerShell。以下命令新建一个空项目，不改全局配置。目录已存在时，请换一个空目录。

```powershell
$project = Join-Path $env:TEMP ('ProductCraft-' + [guid]::NewGuid())
New-Item -ItemType Directory $project
node .\local.mjs install .\2.0.0-candidate.8.1 $project
node .\local.mjs check .\2.0.0-candidate.8.1 $project
```

看到 `check 125` 和候选包校验值后，在编码宿主打开 `$project`，重新加载项目技能，确认只有一个 `using-productcraft` 入口。已有六个旧入口或同名目录时安装会停止。不要覆盖其他项目的文件。

在试用项目中提出具体任务，例如：“我在两个库位间查同名备件，先让我看清编号，再逐件记录复查。请说明最容易选错的情况，做一份能撤销的样例。”看它是否按任务选取资料，能否实际运行样例并核对结果。小修只核受影响的控件和状态。

```powershell
Push-Location $project
node .ai-design/tools/look.mjs 编号 逐件收藏可撤销 键盘
node .ai-design/tools/look.mjs 位置 逐件放行 触摸
Pop-Location
```

分别打开输出中 `component.run` 指向的 HTML。前者同点连按应保留一次记录，另点撤销；后者发起后取消不写入，再核对并确认。只有宿主提供适配的 `preview.cjs` 时，才能用 `component.preview` 和 `component.receipt` 检查首稿前实操。普通安装不自带本轮考场，也不能把读源码当作实操。

## 撤回并恢复 preview.9

关闭试用项目。先运行 `check`。发现新增文件、改动或链接时，脚本会停止。请把改动单独保留并人工核对，不要强行清空目录。只有检查通过才继续下一步。

```powershell
node .\local.mjs check .\2.0.0-candidate.8.1 $project
node .\local.mjs withdraw .\2.0.0-candidate.8.1 $project
node .\local.mjs install .\1.1.0-preview.9 $project
node .\local.mjs check .\1.1.0-preview.9 $project
```

只卸载时停在 `withdraw`。脚本把 `.agents/skills/using-productcraft` 和 `.ai-design` 移至目标内单独的 `.productcraft-local-*` 目录，不删除原文件。回退后应显示 `check 96`，重新加载项目技能。此流程仅处理这里的完整单入口复制版，不处理全局、链接、旧多入口或其他工具维护的安装。

## 设计依据和演进

候选的 `.ai-design/design/atlas/charter.md` 是设计宪章，`ledger.md` 双向索引连接原件、案例、决策和反例，`sources.json` 记载 25 条外部来源及使用边界。打开示例无需联网，外部原作需另行访问。概念图和本地校样用于比较，不代表获批的跨项目视觉规范。资料仅供本地复核，不授予第三方素材再分发权。

从代表任务和容易误操作的状态出发，区分已有标准、个人偏好和待验证假设。通过 `.ai-design/templates/knowledge-change.md` 记录来源、适用范围、反例、试用对象、撤回条件和复验版本。专业图评、真实用户任务和工程验收分别留证。新规则先试用，失败时保留旧包和退稿，不能用同一组题反复刷分。任何功能变更均需新版本和独立验收。

## 与 preview.9 的差异

候选把辨认线索、操作后果和输入方式接入组件检索，增加四种比对实装、暗房、个人标记及独立授权示例。验收覆盖连续触摸、键盘顺序、焦点和状态回读。检索命中不保证设计适用；本地同步存储也不代表远端写入、真实设备或多人并发通过验证。
