# 一手规范与适用边界

先按目标平台选资料。区分标准条款、组件惯例和产品案例；它们的约束力不同。

## 连续交互按问题查

- [Apple WWDC18 · Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/)：输入能否连续改向、手势结束时如何利用动量。不要让人等待一段表演结束才能反悔。
- [Apple WWDC23 · Animate with springs](https://developer.apple.com/videos/play/wwdc2023/10158/)：位置与速度是两个连续性问题；弹簧不一定要弹过头。
- [Apple WWDC24 · Enhance your UI animations and transitions](https://developer.apple.com/videos/play/wwdc2024/10145/)：从用户点中的对象放大进入详情，保留可追踪的来源；不代表所有页面都应缩放。
- [Android Compose 共享元素](https://developer.android.com/develop/ui/compose/animation/shared-elements)：相同内容保持同一元素，外框相同而内容变化时分开处理边界和内容。
- [W3C WCAG 2.2 · 拖动操作](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)：除规定例外，另给不需要拖动的单指针路径，只有键盘捷径不够。

## 视觉设计按问题查

- 构图失衡：[NN/g 视觉设计五原则](https://www.nngroup.com/articles/principles-visual-design/) 与 [Apple 布局](https://developer.apple.com/design/human-interface-guidelines/layout)。用比例、层级、平衡、对比和分组解释视线走向。非对称也能平衡，不能据此规定所有产品的分栏比例。
- 配色：[Apple 色彩](https://developer.apple.com/design/human-interface-guidelines/color) 强调语义和环境；[Radix 色阶用途](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) 展示从背景、边界到文字的分工；[CSS Color 4](https://www.w3.org/TR/css-color-4/#ok-lab) 定义 OKLCH 等颜色表示。色阶编号属于具体色板，不能直接当成对比度保证。
- 字体与语言：[Apple 排版](https://developer.apple.com/design/human-interface-guidelines/typography)、[Carbon 字体体系](https://www.carbondesignsystem.com/building-blocks/foundations/typography/overview) 区分任务密度与展示需求；[W3C 中文排版需求](https://www.w3.org/TR/clreq/) 讨论中西混排、标点和行首行尾禁则，注意地区差异；[MDN 数字字形](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric) 解释字体特性。文中的字号、行高和间距例子是试排起点。
- 材质：[Apple 材质](https://developer.apple.com/design/human-interface-guidelines/materials)、[Windows Mica](https://learn.microsoft.com/en-us/windows/apps/design/style/mica) 与 [Acrylic](https://learn.microsoft.com/en-us/windows/apps/design/style/acrylic) 分别说明内容与控制层、常驻背景和临时表面的取舍。名称相似不代表相同的合成方式和降级行为。
- 图标：[Apple 界面图标](https://developer.apple.com/design/human-interface-guidelines/icons) 说明简化、字重与光学对齐；[Carbon 图标](https://www.carbondesignsystem.com/building-blocks/foundations/icons/guidelines) 给出实际画板与文字搭配，其尺寸按 IBM Plex 调校，中文需另看实机。

## 平台与设计系统

- [Apple HIG · Motion](https://developer.apple.com/design/human-interface-guidelines/motion)：动效方向与操作关系一致，高频反馈短而明确；不要只靠动画传达信息。没有规定一套跨产品毫秒数。
- [Microsoft · Progress controls](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/progress-controls)：能否测量进度、是否允许继续操作是两个判断。Windows 进度环与进度条的约定不要机械套给其他平台。
- [Google · Material 3 自适应列表与详情](https://developer.android.com/develop/ui/compose/layouts/adaptive/list-detail)：宽度决定并排还是单窗格，当前选择影响显示内容。适用于列表与详情，不要求每个首页都做双栏。
- [IBM Carbon · Data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) 和 [Empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states)：选择后明确批量操作范围；空状态随原因换下一步。无需照搬工具栏位置。
- [GOV.UK · Error summary](https://design-system.service.gov.uk/components/error-summary/)：提交失败后，错误摘要与字段之间应能直接定位。别在用户每次打字时移动焦点。
- [Linear · 界面重设计复盘](https://linear.app/now/how-we-redesigned-the-linear-ui)：先做高压力页面试验，减少导航噪音，用明暗关系验证层次。这是产品实践案例，不是通用风格要求。

## 标准与实现参考

- WCAG 2.2：[文字对比](https://www.w3.org/TR/WCAG22/#contrast-minimum)、[非文字对比](https://www.w3.org/TR/WCAG22/#non-text-contrast)、[目标尺寸](https://www.w3.org/TR/WCAG22/#target-size-minimum)、[焦点遮挡](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum)、[状态消息](https://www.w3.org/TR/WCAG22/#status-messages)。判定时核对条款等级、场景和豁免。
- WCAG 2.2：[暂停、停止、隐藏](https://www.w3.org/TR/WCAG22/#pause-stop-hide) 与 [交互动画](https://www.w3.org/TR/WCAG22/#animation-from-interactions) 分别处理自动动态内容与用户触发的动画。
- WAI-ARIA APG：[模态对话框](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)、[交互网格](https://www.w3.org/WAI/ARIA/apg/patterns/grid/)。这些是网页组件实现参考，原生应用应保留平台语义。

## 交互动效实验室的依据

- [Apple WWDC25 · Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/)：弧面聚光、环境色、触点内发光和明暗适配。优先用于浮在内容上的导航和操作层。实验室用网页近似这些视觉线索，不等同于系统材质。
- MDN：[背景滤镜](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter) 解释透底条件和采样范围；[线性渐变](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/gradient/linear-gradient) 给出插值空间语法。两者都不保证文字对比。
- [Craig Reynolds · Boids](https://www.red3d.com/cwr/boids/) 解释邻域内的分离、对齐、凝聚；[Motion · stagger](https://motion.dev/docs/stagger) 介绍错峰的起点和分布。实验室用原生脚本演示，不依赖该库。
- [MDN · 帧回调](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) 解释如何用时间戳适配刷新率；[WCAG 2.2 · 闪烁限制](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) 关注亮度变化、红闪和面积，不能拿每秒发出的对象数代替闪烁判定。
