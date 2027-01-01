# ProductCraft

**只复制 [using-productcraft](release/using-productcraft/) 到目标项目的 `.agents/skills/` 下，重载宿主。** 日常默认用 preview.9，想试 2.0 就说“用 Pro 模式”。已有旧版请先按下方说明迁移，不要覆盖合并。

[版本对比与离线实装](release-history/index.html) · [迁移、校验和回退](release-history/README.md)。下方源码命令仅用于维护旧版 preview.9，不是双版安装步骤。

独立的 AI 产品设计与工程研发系统，暂定名 ProductCraft。保留产品定义、设计探索、组件工程、交互动效、文案和验收六项能力，通过一个入口按当前交付意图读取；普通代码工作另有计划、TDD、调试、审查与完成证据流程。不要求安装 Open Artifacts、superpowers-zh 或旧 baoyu，也不包含它们的编辑器、daemon、插件或自动更新器。

## 一条路径上手

需要 Node.js 22+ 和已有 AI 编码宿主。从本目录运行，目标必须是已存在的项目目录：

```powershell copy Copy Install Command
node scripts/install.mjs --target D:\Projects\YourProduct
```

重载宿主技能后，确认它列出 **using-productcraft**，然后发送：

```text copy Copy First Task
使用 ProductCraft，先读本项目已有决定和代码，继续当前任务；只补未决问题，在真实栈实现并提供测试与未验证边界。
```

安装默认只添加 `.agents/skills/using-productcraft` 一个发现入口，六项能力和工程资源放在 `.ai-design/`。没有后台服务、网络依赖、全局配置修改或业务代码写入。宿主未发现技能时，可以显式让它读 `.agents/skills/using-productcraft/SKILL.md`；文件复制成功不等于已加载或效果通过。

- Claude Code 加 `--host claude`，入口放在 `.claude/skills/`。不替用户修改 CLAUDE.md。
- 先看写入计划加 `--dry-run`；只有空项目需要 `--agents` 添加短规则，已有规则人工合并。
- 六个旧名称仍可显式指向 `.ai-design/skills/<旧名>/SKILL.md`。旧宿主确需六个发现入口时显式用 `--profile legacy`，与默认单入口二选一，不能叠装。
- `--mode link` 是本地作者用的 junction 模式，会跟随源目录变化，不适合作为可移植团队安装或自动升级目标。

安装与激活、旧版迁移、冲突和回退见 [项目接入](templates/project-setup.md)。本次只在临时项目验证安装，没有安装到任何业务项目。

## 入口只读取当前决定需要的资源

| 当前交付意图 | 直接资源 | 完成边界 |
| --- | --- | --- |
| 代码变更、计划、故障与测试 | [独立工程流程](engineering/workflow.md) | 复用批准范围，按规模拆分，记录红绿测试、根因、审查和真实命令结果 |
| 设计规范、令牌与页面继承 | [design-spec 模板](templates/design-spec.md)、[检查器](tools/design-spec.mjs) | 用户/任务/证据与分层决定、语义令牌、精确例外；新页面继承一套规范，规范变更跨页验证 |
| 新任务、流程与业务状态 | [shaping-products](skills/shaping-products/SKILL.md) | 小型任务／状态契约，独立预期与写入边界 |
| 未定视觉方向、参考研究 | [exploring-design-directions](skills/exploring-design-directions/SKILL.md) | 可测规则与有区别的方向；已批稿不重新探索 |
| 已批稿、品牌与真实组件 | [building-interface-systems](skills/building-interface-systems/SKILL.md) | 复用原组件与语义令牌，映射到实际平台 |
| 产品动效、手势和中断 | [crafting-interface-motion](skills/crafting-interface-motion/SKILL.md) | 当前呈现位置接续、最后意图、减弱动效；不是影片制作 |
| 局部文案与去冗余 | [refining-interface-copy](skills/refining-interface-copy/SKILL.md) | 保持已批布局，准确反映结果与恢复动作 |
| UI 修改后的验收 | [verifying-product-interfaces](skills/verifying-product-interfaces/SKILL.md) | 真实控件、持久化读回、非默认状态与已检查画面 |

先查项目事实与当前审批，只读匹配的条件参考，溯源文档不加入每次必读。新产品/新页面先 `shaping-products` 定义用户、任务、成功结果、未验证假设与设计表达，视觉未定再 `exploring-design-directions` 查平台标准/真实案例并做代表场景试验，按 [typography-specimen 模板](templates/typography-specimen.md) 用宿主真实字体渲染排版与品牌样张、审过核对场景后再改页面，随后沉淀 `templates/design-spec.md` 规范；已有规范的产品/页面先读规范、令牌和组件并继承，只在相关决定变化时重开讨论，文案或局部动效修复保持窄路径。消费者首页、密集工作台与 BI 采用不同任务密度，不固化字体、玻璃、插画、渐变或三方案模板。参考入口包括 [场景手册](skills/shaping-products/references/scenario-playbooks.md)、[视觉规则提取](skills/exploring-design-directions/references/taste-extraction.md)、[排版与品牌方法](skills/building-interface-systems/references/typography-and-brand.md)、[动效速查](cheatsheets/motion-patterns.md)、[空间连续性](skills/crafting-interface-motion/references/spatial-continuity.md) 和 [中文文案](skills/refining-interface-copy/references/chinese-microcopy.md)。

可运行的 [拾页设计规范示例](verification/design-system/README.md) 演示 [排版与品牌样张](verification/design-system/typography-specimen.html) 以及资料库/核对两页共享同一份 `design-spec.json` 生成的 `tokens.css` 与 `app.css`：主题侧栏带入对应资料范围、同表面对齐的资料行、首屏记录可见且底栏不遮挡、警告保留与安全重试、模拟说明在产品框架外，以及正常速度录制脚本 `record-demo.mjs`。`tools/design-spec.mjs` 只从规范生成共享 CSS，并在检查时拒绝过期 CSS、缺少页面引用、原始样式值与未命中例外；`verify-typography.mjs` 用 Edge CDP 读取真实用于字形的字体并核验字阶、字重、标记/字标/标题比例与名称/元数据分层。静态扫描、令牌数量和行数都不代表审美、品牌契合或真实用户理解。

## 只读盘点能运行，但不冒充组件编译器

内置 [源码盘点工具](engineering/source-inventory.md) 支持显式列出的 JSON／逐行 CSS 令牌和组件来源清单，不执行源码、不改源项目。它产生来源哈希、未解析项和增量差异，遇到本地产物编辑、链接或越界路径时拒绝更新。它不能解析任意 TS／XAML 表达式、证明组件导出可用或代替真实渲染。

原生构建、控件和预览优先。只有需要专用可编辑画布、报告或影片时才使用可用的 OA；记录作品维护者，继续使用其真实组件与绑定，不再开平行访谈。[共存边界](integrations/skill-coexistence.md) 说明三套同时参与时的阶段所有权，[交接模板](templates/design-handoff.md) 保存选定版本、已答问题和审批对象。上游方法和执行运行时是两类能力，不把复制手册当成功能安装。

## 本地验证与证据

```powershell copy Copy Verification Commands
npm.cmd run check
npm.cmd test
node tools/design-spec.mjs check --spec verification/design-system/design-spec.json --root verification/design-system
node verification/evaluation/verify-typography.mjs --root verification/design-system --page review.html --out .amp/in/artifacts/type-review-01
node verification/evaluation/verify-product.mjs --root verification/design-system --page browse.html --out .amp/in/artifacts/browse-verify-01
node verification/evaluation/verify-batch.mjs --root verification/design-system --page review.html --out .amp/in/artifacts/batch-verify-01
node verification/design-system/record-demo.mjs --out .amp/in/artifacts/demo-verify-01
npm.cmd --prefix verification/web ci
npm.cmd --prefix verification/web test
dotnet run --project verification/desktop/wpf/Harness.csproj -- .amp/in/artifacts/wpf-new-run
```

WPF 输出目录必须全新，需要 Windows、.NET 8 WindowsDesktop 与交互桌面。Web 默认使用已安装 Edge。平台依赖不随 ProductCraft 安装；[验证适配器](verification/README.md) 是示例，不是业务项目已验收。评估验证器区分方向探索与产品交付，并附缺陷副本回归。自动断言、实际查看截图、正常速度动效、设备性能和模型效果分别记录。

维护文档：[设计规范升级与验证](docs/design-spec-upgrade.md)、[设计规范产品级修订](docs/design-spec-revision.md)、[排版、品牌与渲染核验](docs/typography-brand-revision.md)、[ProductCraft 实施记录](docs/productcraft-implementation.md)、[版本对照](docs/skill-coexistence-audit.md)、[上轮升级证据](docs/evolution-audit.md)、[知识准入与淘汰](docs/knowledge-lifecycle.md)、[匿名盲评材料](verification/evaluation/README.md)。[找件专项试验](docs/lookup-trial.md)使用独立题面，不涉及旧封存评测。

源码目录仍为 `D:\Projects\UIDesignSystem`。`entry/` 是单入口，`skills/` 保留六项独立能力，`engineering/` 和 `tools/` 提供工程规程与盘点工具，`templates/` 存交接和执行记录，`verification/` 存可运行示例，`docs/` 存维护证据。`archive/`、`design/`、历史研究与 35 份原件不进入默认安装，也不作为运行时政策全文加载。

这是未发布的私有候选 `1.1.0-preview.9`（上一候选 `1.1.0-preview.8`）。日常按[路由指南](engineering/routing.md)选择当前步骤。复核来源、失败案例和未验证项见[判断覆盖清单](docs/design-coverage.md)。没有复制上游整套提示词或声称取得新的许可；可选 Animate UI 的 MIT plus Commons Clause 也不等于纯 MIT。对外分发前仍需核对来源许可和实际安装闭包。
