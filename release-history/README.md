# ProductCraft 快速入门

**只安装一个 [using-productcraft](../release/using-productcraft/) 文件夹**，也可以[下载同一份 ZIP](using-productcraft.zip) 后解压。把完整文件夹放在[宿主技能目录](HOSTS.md)，例如 `.agents/skills/using-productcraft/SKILL.md`。不要单独安装 `core` 或 `pro`。

重载后只应看到 `using-productcraft`。普通任务走默认模式；说“用 ProductCraft Pro 设计这个页面”走试用模式；说“默认版和 Pro 各做一稿”才分别执行。模式选择由模型理解请求，不是宿主开关。两个模式各用自己的工具和指南，安装和回退以整包为单位。

## 从旧版迁移

1. 检查项目、本机全局和 Amp 个人仓库。备份旧目录及同级 `.using-productcraft*.state.json` 到技能搜索路径之外。有本地改动先核对，不要把新旧目录覆盖合并。
2. 旧独立 Pro 用原包的 `manage.mjs uninstall` 撤回；手工安装的移出技能目录。旧项目若有 `.ai-design`，先按下文旧工具核对和撤回。手动复制的默认版也要移出，再复制新包。不要把备份留在技能目录内。
3. 使用过管理器的默认版，可在新包的外部解压目录用 Node.js 22+ 执行 `node manage.mjs upgrade <技能父目录>`。新装用 `install`，校验用 `check`，退回上一版用 `rollback`，卸载用 `uninstall`，恢复用 `restore`，均指定同一父目录。回退后用对应旧包复查。状态文件保存备份，勿提交或共享。

Amp 提示「6 Skills Need a Valid Location」时，查旧安装下的 `.ai-design/skills/*/SKILL.md`。新版内部指南叫 `guide.md`。本地复制不会更新云端。

本地安装（包括 Codex 和 Claude Code）保留全部原图，离线可用。Amp 托管版只分发文本。默认版和展开 Pro 时都不取图；Pro 命中图例后匿名读取 GitHub 固定提交的对应图片，按 SHA-256 校验，缓存在 `~/.cache/using-productcraft/atlas`（设置了 `XDG_CACHE_HOME` 时以它代替 `~/.cache`）。设置 `PRODUCTCRAFT_OFFLINE=1` 只用缓存。没有可用图片时仍可核对文字和交互，不能声称看过原图。没有 Node 时只能读取文字指南。

维护者运行 `python scripts/amp-skill.py <新输出目录>` 构建轻量包，只替换托管仓库的 `using-productcraft`。不要把本地发行目录直接推到托管仓库。图集更新时先发布原图，再将 `entry/pro/github-atlas.mjs` 的下载地址固定到对应提交。发布前核对[整个仓库的容量](https://ampcode.com/docs/customize/skills#hosted-repository-limits)。用 `python scripts/amp-skill.py --verify <技能目录>` 在空缓存中联网逐张比对原件，重载后对宿主实际下发目录重复验证。

维护者可从仓库根执行 `python scripts/standalone.py <新输出目录>`，用已锁定摘要的历史双包构建单入口目录和 ZIP。构建前需要 Python 3.10+ 和 Node.js 22+。打包前和 `npm run check` 都检查入口、私有地址、跨模式引用、链接、工具和证据路径。`npm test` 另测安装、迁移、回退和路由。公开网站不做在线可用性保证。

## 两版怎么选

**想探索视觉质感和交互细节，值得单独试用 2.0。维护现有项目或设计高风险操作，先用 preview.9 作基线。** 例如，挑纸时要看清纤维和压纹，选错还能撤销；放行工件时，必须同时看清位置、测量值、限值和授权对象。后者需要领域人员复核，两个版本都不能替代安全验收。

两版都有产品定义、设计探索、组件工程、交互动效、文案和验收六项能力。2.0 的主要变化在于**动手画第一稿之前，先找出相似的操作并实际试一遍**。

| 对比项 | preview.9 默认版 | 2.0 试用版 |
| --- | --- | --- |
| 怎么找参考 | 按任务阶段和风险读取指南与示例 | 还可用 [look.mjs](../release/using-productcraft/pro/tools/look.mjs) 按辨认线索、操作后果和输入方式检索，随包有 27 个[图集文件](../release/using-productcraft/pro/design/atlas/) |
| 怎么验证交互 | 检查连续输入、焦点、反馈和撤销 | 增加四种比对实装和暗房示例；可分别试[个人标记](../release/using-productcraft/pro/design/atlas/mark.html)的同点连按与[独立授权](../release/using-productcraft/pro/design/atlas/action.html)的取消、确认。宿主不支持回执时，注明缺证 |
| 怎么判断哪些设计能复用 | 用项目规范区分标准、偏好与假设 | 增加[设计宪章](../release/using-productcraft/pro/design/atlas/charter.md)和[双向索引](../release/using-productcraft/pro/design/atlas/ledger.md)，可从案例查适用条件，也能从规则反查原作与反例 |
| 独立包 Web 自动化回归 | 46/46 通过 | 64/64 通过，增加连续触摸、键盘顺序和写入结果等检查 |

### 为什么 2.0 还不是默认版

最后一轮盲测用同一模型分别在无技能包、preview.9、2.0 三种条件下完成两道题，每组每题三次。下表是**匿名专业图评通过数**，与自动化测试分开计算。

| 任务 | 无技能包 | preview.9 | 2.0 | 影响判断的细节 |
| --- | ---: | ---: | ---: | --- |
| 桌面选纸 | 1/3 | 0/3 | 2/3 | 2.0 两轮独胜，纸张质感可辨，收藏、撤销与计数一致。另一轮纹理重复，切换时接近白屏 |
| 工业载盘 | 2/3 | 3/3 | 1/3 | 2.0 一轮中断缺卷，另一轮用绿色显示超限差值，展开核对区还挤动了规则区 |

2.0 只有桌面题达到预设门槛。18 次任务产出 17 份实装，缺卷仍计入分母；另有工具调用超限等偏差。评审依据是匿名截图和录像抽帧，没有真人试用或真机验证。两道题不足以证明某版在所有项目中更好。详见[盲测标准、逐组结果与执行偏差](RESULTS.md)。

## 以下仅供旧双目录包与开发源码维护

本目录只供本机项目使用。`1.1.0-preview.9` 是保留的回退版本。`2.0.0-candidate.8.1` 是最后一轮实测包内的版本号，沿用构建时的标识。第九轮修订指实验顺序，不改包内版本。每个目录中的 `manifest.json` 列出 ZIP 和每个文件的 SHA-256。

## 从检出目录复验源码

根目录保留 preview.9。[候选源码](2.0.0-candidate.8.1/source/)包含与候选安装包逐字节对应的 124 个资源，以及安装器、校验器、测试和包定义。两版共享的原件、文档与历史案例只存一份。从仓库根目录运行以下命令，在新目录中组合源码，不覆盖现用版。使用与发布包对应的提交。

```powershell
$work = Join-Path $env:TEMP ('ProductCraft-source-' + [guid]::NewGuid())
New-Item -ItemType Directory $work
git archive -o "$work/base.tar" HEAD archive design docs case-studies prompts prototypes
tar -xf "$work/base.tar" -C $work
Remove-Item "$work/base.tar"
Copy-Item release-history/2.0.0-candidate.8.1/source/* $work -Recurse -Force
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
