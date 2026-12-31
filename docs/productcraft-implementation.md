# ProductCraft 本地实施记录

> 后续设计规范升级（版本 `1.1.0-preview.2`）见 [设计规范升级与验证](design-spec-upgrade.md)；本页保留上一轮 `1.1.0-preview.1` 的事实与证据，不覆盖历史结果。

ProductCraft 在上轮未提交候选上增加单入口、独立工程流程和可执行只读盘点。物理目录未改名，未修改外部仓库、业务项目或全局配置；本轮没有新线程、子代理、安装外部技能或真实多会话盲测。当前仍是未提交、未推送、未安装到业务项目的本地候选。

## 两层基线保留原有工作

原始基线 `586a37b6fb2fc2f17dc51e2088a6c35be984f5cb`、35 份原件哈希与升级前行为日志继续保留，见 [上轮记录](evolution-audit.md)。本轮在编辑前再次保存包含所有当时未提交文件的 `candidate-before.zip`，位于 `.amp/in/artifacts/productcraft-20261228/`，SHA-256 为 `38544565f63977ade6231a636154798f56a40eb74cd61c6d25f2253384128b58`。`before-status.txt` 保存开始状态，`before-test.log` 记录旧候选 15/15。首次压缩因 PowerShell 缺少 FileSystem 程序集失败；加载正确程序集后重新生成并确认哈希，没有把失败压缩算作基线。

## 一个入口保留六种能力

默认安装只暴露 `using-productcraft`；六项旧能力保持在 `.ai-design/skills/` 可按路径读取。`--profile legacy` 是独占替代配置，不与新入口并装。`--upgrade` 依赖自有清单；无清单旧版使用 `--upgrade-from` 对照保留的旧源。升级核对目录哈希、拒绝本地改动与不明旧入口，保留回退副本，不删除其他技能。链接安装只用于作者，不做自动升级。

[工程流程](../engineering/workflow.md) 按规模复用决定，覆盖计划拆分、红绿 TDD、根因调查、执行记录、审查和完成证据。不要求外部编排器，也不把方法文档称为强制执行引擎。OA 的品牌、局部修改、真实组件和原型交接方法写入现有归属文件，作品维护者写进同一交接，不产生第二套设计权威。版本差异与固定上游链接见 [源码对照](skill-coexistence-audit.md)。

## 盘点是来源与差异工具，不是万能同步器

`tools/source-inventory.mjs` 只读指定 JSON／逐行 CSS 令牌和显式组件来源清单；记录来源、哈希、未解析别名、增删改，保护本地输出编辑与目录边界。它不执行源码、不改生产 token、不解析任意 TS／XAML、不生成组件库或证明导出能运行。实际支持与退出码见 [协议](../engineering/source-inventory.md)。

## 验证按证据层分开

证据根目录为 `.amp/in/artifacts/productcraft-20261228/`。`red-install.log` 在改安装器前记录旧默认暴露六入口，与单入口断言不符。源码盘点和批次用例在实现后做突变验证，不把这部分称为完整的先红后绿 TDD。自审发现无效 JSON 冲突样例会被解析器兜底，已改成有效 JSON 本地编辑；移除哈希保护后测试确实失败。

| 检查 | 已执行结果 | 证据文件 |
| --- | --- | --- |
| 分发、引用、语法与 35 份原件 | exit 0；109 文件、139 链接、41 个共享资源引用，无错误 | `final-check.log` |
| Node 安装／盘点／批次／保全回归 | exit 0；22/22，无跳过 | `final-test.log` |
| 实际旧候选安装 → 冲突拒绝 → dry-run → 升级 | 安装／dry-run／升级 exit 0，冲突 exit 1；冲突与 dry-run 均未改目标内容 | `old-real-*.log` |
| 旧候选升级后的文档化回退 | 恢复 48 个文件并逐文件 SHA-256 对比一致，保留产品哨兵文件 | `mutation-and-upgrade-results.json` |
| Web Edge 三项目 | exit 0；18/18，含 30%／70% 反向、第三目标与动态 reduced-motion | `web-run-01.log`、`web-run-01/` |
| WPF 真实控件树与渲染 | exit 0；选定稿尺寸／边距／顺序／动作映射及 Saved 07／Saved A07 | `wpf-run-01.log`、`wpf-run-01/result.json` |
| 本地盘点保护突变 | 去掉哈希比较后，合法 JSON 编辑被覆盖，期望 exit 2 实际 0；测试以 exit 1 拒绝 | `negative-local-inventory.log` |
| 令牌删除突变 | 将 removed 改为空列表，被两个应删除 token 的断言拒绝，exit 1 | `negative-token-removal.log` |
| 批次成功项重放突变 | 移除成功跳过，使已成功 07 触发注入失败，被安全重试断言拒绝，exit 1 | `negative-batch-replay.log` |
| 桌面交接突变 | 窗口宽度 720 改为 680，被选定稿契约拒绝，exit 1 | `negative-desktop-handoff.log` |
| Web 反向突变 | 当前呈现位置改成上一目标，30% 反向的独立位置断言拒绝，exit 1 | `negative-web-reversal.log` |

负例均在临时副本执行，错误实现和临时项目已清理。安装测试覆盖 Agents／Claude、默认单入口／legacy、外部缺席／目录共存、junction 与路径逃逸拒绝、无清单旧版迁移、本地编辑阻断、备份及引用。共存测试使用外部目录哨兵，只证明不覆盖其文件；没有在本宿主自动加载三套技能进行模型行为测试。Node 的逐文件比较不等于宿主已发现或加载技能。

可复现候选源码另存同目录 `productcraft-candidate.zip`，校验文件 `productcraft-candidate.sha256` 与执行结果一起保留。它包含本轮及上轮未提交源文件，不包含依赖、构建物、截图或私有执行目录；临时突变助手在完成后删除。工作区仍未提交，不能把该 ZIP 当成已发布包。

本轮已通过媒体查看检查 WPF `prefixed.png`：A07、Save selection、Saved A07 完整，无明显裁切；Web desktop `third-tab-settled.png`：Results 选中、指示线在第三列、Completed results 可见。没有修改示例视觉样式，也没有把截图自动标记为人工通过。Web 的 NO_COLOR／FORCE_COLOR 警告保留，子进程确认为 exit 0。中文排版 Python 检查器未能运行：本机 python／python3 仅有 WindowsApps 占位入口，`python --version` 为 9009；未为此安装或修改全局工具。

## 保留未验证边界

桌面交接夹具和运行示例不代表用户真实批准的业务产品；记录中的 approval 仅是测试输入。浏览器真实动画的 seek 检查位置接续，不证明弹簧速度、正常节奏手感或原生详情过渡；WPF routed Click 不证明 OS 鼠标／IME／DPI。OA 运行时、上游执行脚本、实际组件 bundle、打包产品、业务集成和物理设备性能未验证。

[盲评材料](../verification/evaluation/README.md) 保留匿名评分和四条件设计；未运行模型会话，不报告胜率、触发准确率、Token 节约或「全面替代」结论。
