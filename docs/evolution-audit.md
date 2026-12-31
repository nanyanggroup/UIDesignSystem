# 架构升级实施与证据

本轮在 Windows 本地仓库落实渐进引用和三套能力协作边界。外部仓库、业务项目与全局配置只读；没有新线程、子代理、独立模型盲测或发布动作。当前是本地候选修改，未提交、未推送、未安装到业务项目。

## 升级前基线可以恢复

开始 HEAD 为 `586a37b6fb2fc2f17dc51e2088a6c35be984f5cb`，工作区干净。[静态基线](evolution-baseline.json) 保存六个入口的完整原文、行数与所有既有 skills/templates/scripts/tests 文件的 SHA-256。完整源快照为忽略目录 `.amp/in/artifacts/evolution-20261228/before-586a37b.zip`。原有 [35 份原件清单](../archive/originals.sha256.json) 不变。

升级前实际运行：`npm.cmd run check` 无错误（89 文件、106 链接），`npm.cmd test` 为 12/12，锁定依赖后 Web Edge 三项目 15/15，WPF 在本机 Dispatcher 中触发 routed Click 并生成 default/saved PNG 和 result.json。日志在同一证据目录的 `before-*.log`，WPF 输出在 `before-wpf/`，Web 在 `before-web/`。它们是示例运行基线，不是模型读取行为或业务应用验收基线。

## 六入口只扩展当前未决问题需要的知识

六入口保留原来的完整能力与直接参考，新增 Required/Conditional/Work/Provenance 分层；条件与步骤分开，避免把必须执行的检查误读为可选。共同规则只在 [协作边界](../integrations/skill-coexistence.md) 维护，入口条件引用。文案局部修订不重新发现产品，产品动效不吞掉影片，已批准设计通过 [交接记录](../templates/design-handoff.md) 延续。

[版本对照](skill-coexistence-audit.md) 按实际文件、宿主清单、关键原文和反例区分静态风险与实测冲突。[知识生命周期](knowledge-lifecycle.md) 与准入模板规定收录、试验、默认/退役、提交固定、试点与回退。安装模板不再要求每次首任务先走 shaping；新旧全局技能消歧留给实际项目记录，不修改本机配置。

校验补上入口中代码样式共享 Markdown 路径，在源/Agents/Claude 布局下分别解析；Provenance 不作为安装依赖。分发校验要求六个短入口的分层与预算及新资源；安装器写入前先检查源包完整性。普通相对 Markdown 链接仍沿用既有校验，不新增运行时或网络依赖。

## 正反例确实让旧实现失败

新增三组分发回归测试先在旧校验/安装器上运行，3/3 按预期失败：拼错共享代码路径未报错、删除分层未报错、坏引用的源包仍被安装。红灯日志 `red-reference-contract.log`；测试随后验证正确源/安装路径与无外部技能条件可通过，拼错/越界、入口膨胀和源损坏被拒绝且不写目标。

最终复跑直接记录各测试子进程的退出码，避免 PowerShell 将原生 stderr 警告与测试失败混淆。证据根目录为 `.amp/in/artifacts/evolution-20261228/`：

| 检查 | 实际结果 | 证据 |
| --- | --- | --- |
| 分发与引用校验 | exit 0；98 文件、137 链接、27 个代码样式资源引用，无错误 | `final-check.log` |
| Node 分发回归 | exit 0；15/15；包含 Agents/Claude copy、junction、碰撞保护、源损坏拒绝和 35 份原件保全 | `final-test.log` |
| Web Edge 三项目 | exit 0；18/18；desktop、手机宽度仿真、reduced-motion | `final-web.log`、`final-web/` |
| WPF 实际渲染与 routed Click | exit 0；精确核对 Saved 07 和 Saved A07，输出三张 PNG | `final-wpf.log`、`final-wpf/result.json` |
| Web 身份突变 | 将精确相等改为子串匹配，exit 1；被多出的 A07 结果断言拒绝 | `negative-web-identity.log` |
| Web 接续位置突变 | 将当前渲染位置改为上一目标，exit 1；被反向接续位置断言拒绝 | `negative-web-position.log` |
| WPF 身份突变 | 保存时删除 A 前缀，exit 1；被 A07 断言拒绝 | `negative-wpf-identity.log` |

三项突变均在隔离副本执行，未把错误实现留在示例中；汇总为 `mutation-results.json`，临时突变脚本与副本已清理。Web 的 NO_COLOR/FORCE_COLOR 警告原样保留在日志，测试子进程确认为 exit 0，没有屏蔽失败或改写断言。

本轮实际检查了以下最终截图：`final-wpf/prefixed.png` 非空，A07、Saved A07 和按钮完整；`final-web/contracts-exact-identity-d-b157c--reachable-dialog-dismissal-mobile/preview.png` 的 A07、Selected account 和 Close preview 可见，无明显横向溢出，对话框的 Selection preview 是可访问名称而非截图中的可见标题；`final-web/contracts-a-third-tab-take-51c50-ile-the-indicator-is-moving-desktop/third-tab-settled.png` 的 Results 与下划线对齐，Completed results 可见。WPF 生成器仍写 `inspected: false`，以上人工/媒体检查单独记录，不伪装成自动视觉断言。

本轮没有改动示例的视觉样式。Web 位置测试暂停并 seek 浏览器真实动画，再恢复播放，验证的是位置接续、最终意图与减弱动效，不是自然输入节奏、弹簧速度连续或正常速度手感。未检查正常速度录屏，不能据静帧宣称动效体验通过。原件清单及其 35 个保存位置没有 diff，最终保全测试重新校验其哈希。

## 独立会话和真实产品边界仍然保留

[盲评材料](../verification/evaluation/README.md) 提供三个任务、硬性验收、负例控制、20 类触发输入及 [匿名评分表](../verification/evaluation/scorecard.md)，首轮 9 会话仍未运行。文案与首页输入已准备；桌面详情中断的统一真实宿主夹具、批准过的上下文/方向、最终时限和随机映射需在开测前固定。Web tabs 不能冒充该原生详情场景。

本轮实际工具调用可证明读取了当前文件和选定参考；没有可恢复的升级前模型真实读取日志，不能补造。源链接数、可达路径、文件字符与 Token 分开，未报告 Token 节省。baoyu/OA 的 compile、export、daemon、superpowers hook/TDD 工作流本轮未执行；当前上游无 `archive/baoyu-design` 可比路径的缺口见版本对照。

WPF 示例不证明 OS 鼠标/键盘、IME、DPI 切换、原生弹簧速度或业务持久化；Web 是 Edge 与移动视口仿真，不是物理手机。Avalonia、移动设备、消费级首页模型产出与盲评、业务项目集成及打包版本均未验证。
