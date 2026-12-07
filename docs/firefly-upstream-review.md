# Firefly 上游集成建议 · 2026-12-07

**建议逐项移植，不整仓合并。** 第一批选归档时区和平板目录两个已进主线的小修复；构建性能单独试验文章页只调用一次 `render(entry)`。新功能优先考虑适合技术教程的富代码标签；项目展示页留到有实际内容时再接。

**第一轮保留：** 归档按站点时区显示日期，浮动目录适配平板和矮横屏，Markdown 支持富代码标签，代码块样式随 Markdown 页面加载。第一轮试用时首页 CSS 从 157,459 B 减至 152,387 B（逐文件 gzip 从 25,612 B 降至 24,488 B）；这些是当时的资源大小，不是后续版本的测速结果。

**第二轮保留：** pnpm 12.23.0、本地启动脚本、锁文件及 CI 配套改动；未引入项目展示页。按只移植已合并补丁的口径，不保留开放 PR 中的单次文章渲染（CuteLeaf/Firefly#747）或搜索加载器重构（CuteLeaf/Firefly#742），继续使用本站原有的搜索实现。

**主线补丁复核（同一下文 master 快照）：** 已补上 [平板空侧栏回退](https://github.com/CuteLeaf/Firefly/commit/7a80bcf010db6ea46d7138772d0220acf4d184aa)、[行内代码的连续空格](https://github.com/CuteLeaf/Firefly/commit/994c0b8da0cb63f7a6190b4da88ecb08446575c4)、[移动导航的视口、遮罩及关闭动画](https://github.com/CuteLeaf/Firefly/commit/a58e5d7adaad67a93509d5bf7753f5fc157191a9)、[图片网格在 MDX 容器中的识别](https://github.com/CuteLeaf/Firefly/commit/38bffc0648a74943a12bf0b4a3789ed43aa000ac)、[代码标签栏间距](https://github.com/CuteLeaf/Firefly/commit/5731d52a082fdeed8e3a380c7fc336fb28f563a5)以及[生产构建刷新内容缓存](https://github.com/CuteLeaf/Firefly/commit/dcd4e5df51a4d361477068d496bba1396187eb81)。公开元数据同步了 [CuteLeaf/Firefly#700](https://github.com/CuteLeaf/Firefly/pull/700) 的站点日期字段；主线日历本身仍按浏览器时区绘制。Swup 换页后延迟绑定灯箱、按需加载图片及图表资源已有对应实现，不重复移植。

## 比较范围

本站[页脚](../src/components/layout/Footer.astro)指向上游 [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly)。本站从 [09-12 的独立根提交](https://github.com/MikeYan01/mikeyan01.github.io/commit/ef735a8e308d34865b5ff14d65c5188e805b9bcd)导入，不适合用“落后几个提交”判断差异。

对比本地检出 [`af00de2`](https://github.com/MikeYan01/mikeyan01.github.io/commit/af00de2f750d21cc27e1a39f46d823ac5ee44091) 和上游 `master` [`5de25c4`](https://github.com/CuteLeaf/Firefly/commit/5de25c40cf3778451107dd2508e869536dac27ad)。[2026-08-07 至 12-07 的主线记录](https://api.github.com/repos/CuteLeaf/Firefly/commits?sha=5de25c40cf3778451107dd2508e869536dac27ad&since=2026-08-07T00:00:00Z&until=2026-12-07T07:27:48Z&per_page=100)共 208 个提交，最新是 11-26。核查时上游没有 [tag](https://api.github.com/repos/CuteLeaf/Firefly/tags) 或 [release](https://api.github.com/repos/CuteLeaf/Firefly/releases)；本地 6.16.8、上游 6.17.0 是包内版本。本站远端还有依赖更新 [#65](https://github.com/MikeYan01/mikeyan01.github.io/pull/65/files)，集成时应从最新本站主线出发，不要用上游清单覆盖它。

## 移植前的主线差异与取舍

| 项目 | 本站差异 | 建议 |
|---|---|---|
| **归档按站点时区分年、显示月日** · 10-31，[CuteLeaf/Firefly#700](https://github.com/CuteLeaf/Firefly/pull/700) | 本站配置 `Asia/Shanghai`，但[日期工具](../src/utils/date-utils.ts)取 UTC 日期，[归档面板](../src/components/controls/ArchivePanel.astro)按构建机时区分年，跨年凌晨可能显示错年。 | **先做。** 移植[归档实现](https://github.com/CuteLeaf/Firefly/blob/af8e98fd6a622441b19239bf2f5ea6416af309c2/src/components/controls/ArchivePanel.astro#L17-L39)，不改 Markdown 发布日期。用 UTC 构建验证 `2026-01-01T01:00:00+08:00` 仍归入 2026-01-01。这不是日历组件的时区修复。 |
| **平板长文目录可滚到底** · 09-15，[上游提交](https://github.com/CuteLeaf/Firefly/commit/ca61cd93cd1bb4f5adea9885a127f0fae89113f0) | 本站[浮动目录](../src/components/controls/FloatingTOC.astro)在平板上面板限高 `20rem`，滚动区却按 `24rem − 1.5rem` 算，长目录末项可能被裁掉。 | **先做。** 只移植共用的高度规则，不改桌面网格。在横屏平板上滚至最后一项并点击，确认正文跳到对应标题。 |
| **富代码标签** · 11-25，[CuteLeaf/Firefly#721](https://github.com/CuteLeaf/Firefly/pull/721) | 上游支持标签内混排说明与代码、多包管理器命令、键盘切换和跨导航记忆。本站仍用 `rehype-code-group` 0.3.1 和[手写事件代理](../src/components/features/CodeGroupManager.astro)；现有 23 篇文章没有使用 `code-group` 标记。 | **新功能首选，按内容需求接入。** 用一篇真实教程验证插件顺序、中文说明、键盘操作和 Swup 往返；参考[上游浏览器用例](https://github.com/CuteLeaf/Firefly/blob/5de25c40cf3778451107dd2508e869536dac27ad/src/components/features/CodeGroupManager.spec.ts#L80-L152)。不把新增客户端功能算成提速。 |
| **项目展示页** · 09-07，[上游提交](https://github.com/CuteLeaf/Firefly/commit/083603e4cbbb456198797ce36d5a10e8c3b21066) | 上游有[项目卡片、搜索、状态筛选](https://github.com/CuteLeaf/Firefly/blob/5de25c40cf3778451107dd2508e869536dac27ad/src/pages/projects/index.astro#L17-L72)；本站[内容集合](../src/content.config.ts)只有 `posts`、`spec`。这是本站最初导入时没带的功能，不是 11 月才新增。 | **按需。** 若要展示 NBA Simulator 等项目，单独移植集合、路由、卡片和中文文案；不带示例数据或无关模块。 |

## 移植前的性能与搜索评估

- **先测构建，不预报收益。** 11-29 的 [CuteLeaf/Firefly#747](https://github.com/CuteLeaf/Firefly/pull/747) **尚未合并**。本站[文章详情路由](../src/pages/posts/%5B...slug%5D.astro)确实两次调用 `render(entry)`。可单独试验[一次取回正文、目录和插件元数据](https://github.com/CuteLeaf/Firefly/blob/4b9a8d4ce4430b50480483a6396dc4d7fb1d6e0b/src/pages/posts/%5B...slug%5D.astro#L65-L76)，不连带修改字体或 LQIP。少一次调用不等于总构建时间减半。
- **首屏 CSS 先看覆盖率。** 09-16 上游[按页拆样式](https://github.com/CuteLeaf/Firefly/commit/6d82554bfe1cb3d4b43adb0969dad1d43ac6dee3)主要针对横幅和可选页面。本站[全局入口](../src/styles/main.css)已经没有横幅样式，但[主布局](../src/layouts/MainGridLayout.astro)仍全站引入代码样式。有明显未用字节，再试按 Markdown 页面加载；验证从首页经 Swup 首次进入文章不闪烁、触屏复制正常。
- **搜索候选是可靠性修复，不是首页提速。** 11-29 的 [CuteLeaf/Firefly#742](https://github.com/CuteLeaf/Firefly/pull/742) **尚未合并**。本站[搜索页](../src/pages/search.astro)单独请求索引并向 `window` 发事件，而[高级搜索](../src/components/pages/AdvancedSearch.svelte)在 `document` 等就绪。评估复用导航栏加载器，覆盖直达 `/search/?q=算法`、站内跳转、索引缺失三条路径。当前首页不搜索就不会请求 Pagefind。
- **跳过已覆盖和刻意移除的部分。** 本站已有[中文 OG 字体本地读取](../src/pages/og/%5B...slug%5D.ts)和 [Swup 换页后延一帧绑定灯箱](../src/components/features/FancyboxManager.astro)。Mermaid 是本站[明确删除](https://github.com/MikeYan01/mikeyan01.github.io/commit/e471b18b8880288d066716fde158edb771fd1272)的功能，不随新版恢复。pnpm 12 迁移也应与功能补丁分开，保留本站[依赖覆盖和补丁](../pnpm-workspace.yaml)。

## 怎么判断集成有效

集成前生产基线包含此次桌面加宽，使用冻结锁文件。Chromium 视口 2554×1260，冷浏览器上下文访问首页，不交互，等至 `networkidle`；同源 URL 去重。JS **33 个文件，253,313 B 原始 / 93,039 B 逐文件 gzip**；HTML **155,963 / 30,147 B**；CSS **2 个文件，157,459 / 25,612 B**；4 个 `astro-island`，交互前 0 个 Pagefind 请求。gzip 为理论值，不是网络实际传输量。

1. 日期、目录、构建实验各做独立补丁。跑 `pnpm check`、`pnpm type-check`、`pnpm test:security` 和完整 `pnpm build`，不要用不含 Pagefind 的裸 `astro build`。
2. 构建实验在同机、同锁文件、同文章集下，冷、热构建分别至少跑 3 次取中位数；比对文章正文、目录、字数、订阅和搜索结果。
3. 首屏实验用同口径复测首页，再测手机、平板和 Swup 往返；记录实际传输字节、LCP 和长任务。没有可重复差异，就不算作性能改善。
