# 项目索引

本页是 `dsh-asuka-school-theme` 的维护入口。`3.5.3` 面向 DeepSeek Harness `0.4.1-alpha.1` Web / Desktop、Cordis `4.3.1-alpha.1` 与 Schemastery `3.21.1-alpha.1`，包含按需 WebGL 壁纸折射与 DOM 毛玻璃。`3.5.2` 和 `3.5.1` 对应 `0.4.0-rc.1`，`3.5.0` 对应 `0.4.0-alpha.1`，`3.4.1` 对应 `0.3.0-rc.4`，`3.4.0` 对应 `0.3.0-rc.2`，`3.3.1` 对应 `0.2.2-rc.5`，`3.3.0` 对应 `0.2.1-rc.2`。

## 从这里开始

- 使用、安装与功能概览：[English README](../README.md) / [中文 README](../README-zh-CN.md)
- 维护规则与验收要求：[项目级 AGENTS.md](../AGENTS.md)
- 面向用户的版本变化：[CHANGELOG.md](../CHANGELOG.md)
- 许可证与壁纸授权：[LICENSE](../LICENSE)、[assets/LICENSE.md](../assets/LICENSE.md)

## 架构速览

```text
DSH Host
├─ volatile Config + settings.configure({ auto: false })
└─ webServer.register(三条固定 WebP 路由)

DSH Web Client
├─ configForms.get("asuka-school-theme") ──> AsukaThemeController
│                           ├─ 主题 token / 基线恢复
│                           ├─ 自动与手动场景
│                           └─ 双层壁纸运行时
├─ settings.general.item ──> Theme-Asuka 快捷行
├─ settings.section ───────> 完整设置页
└─ conversation.session.header.actions ──> 会话标题编辑
```

Host 入口为 `src/index.ts`，Client 入口为 `src/client/index.ts`。两端共享 `src/shared/` 的设置和壁纸定义；状态同步集中在 `src/client/controller.ts`，不应在 UI 组件中另建平行状态链路。

## 源码导航

| 目标 | 主要文件 | 对应测试 |
| --- | --- | --- |
| Host 设置与资源路由 | `src/index.ts`、`src/settings.ts` | `tests/dsh-contract.test.ts`、`tests/asset-route.test.ts` |
| 设置默认值、时段与校验 | `src/shared/settings.ts` | `tests/settings.test.ts` |
| Client 注册与生命周期 | `src/client/index.ts` | `tests/dsh-contract.test.ts` |
| 宿主 DOM 共用选择器 | `src/client/host-selectors.ts` | `scripts/check-host-dom.mjs`，在隔离 DSH Web 中按[兼容性文档](COMPATIBILITY.md)验证 |
| 输入框加号菜单二次点击兼容 | `src/client/command-menu.ts` | `tests/command-menu.test.ts`，外加真实浏览器交互回归 |
| 关闭分栏动画与尺寸跟踪 | `src/client/dock-motion.ts` | `tests/dock-motion.test.ts`，外加真实 DSH 尺寸与分栏按钮验证 |
| 窄窗口右栏并排布局 | `src/client/rightbar-layout.ts`、`src/client/styles.ts` | `tests/rightbar-layout.test.ts`，外加真实 DSH 开关、全屏和窗口尺寸验证 |
| 场景、主题启停、设置合并与慢保存提示 | `src/client/controller.ts` | `tests/controller.test.ts`、`tests/range-row.test.tsx` |
| 主题 token 和启停恢复 | `src/client/presentation.ts`、`src/client/themes/` | `tests/themes.test.ts`、`tests/styles.test.ts` |
| 壁纸加载、预载与切换 | `src/shared/wallpapers.ts`、`src/client/wallpaper/runtime.ts` | `tests/wallpaper-runtime.test.ts`、`tests/asset-route.test.ts` |
| 快捷行与完整设置页 | `src/client/settings/` | `tests/range-row.test.tsx` |
| 会话标题编辑 | `src/client/session-title/` | `tests/session-title-editor.test.tsx`、`tests/session-title-rename.test.ts` |
| 玻璃表面与宿主 DOM 样式 | `src/client/styles.ts` 负责组合、注入与卸载；`src/client/styles/` 按界面区域维护规则 | `tests/styles.test.ts`、`pnpm test:e2e:visual` |
| 圆角背景折射与高光 | `src/client/liquid-glass.ts`、`src/client/liquid-glass-webgl.ts`、`src/client/liquid-glass-shaders.ts`、`src/client/liquid-glass-surfaces.ts`、`src/client/wallpaper/optics-state.ts` | `tests/liquid-glass.test.ts`、`tests/wallpaper-runtime.test.ts`、`tests/styles.test.ts`，外加真实浏览器视觉回归 |
| 打包与发布结构 | `scripts/build-client.mjs`、`scripts/check-package.mjs`、`scripts/check-pack.mjs`、`tsdown.config.ts` | `pnpm build`、`pnpm check`、`pnpm pack:check` |

## 专项文档

| 文档 | 用途 | 何时阅读或更新 |
| --- | --- | --- |
| [COMPATIBILITY.md](COMPATIBILITY.md) | DSH Web / Desktop 接口核对、分级实测和历史验证 | DSH/Cordis 升级、注入图或宿主接口变化时 |
| [TESTING.md](TESTING.md) | 发布白名单、隔离浏览器回归、WebGL 压测和截图对照 | 调整构建清单、宿主交互、渲染或样式时 |
| [STORE-REVIEW.md](../STORE-REVIEW.md) | 商店身份、依赖、files/network 能力与失败边界 | manifest、能力、依赖或商店审查变化时 |
| [#1195 3.3.0 复检材料](reviews/store-1195-20261022/README.md) | 当前运行依赖树、制品完整性和能力说明；等待 Store 独立裁定 | 当前固定源复检时 |
| [#1195 供应链审核](reviews/store-1195-20261017/SUPPLY-CHAIN-REVIEW.md) / [能力审核](reviews/store-1195-20261017/CAPABILITY-REVIEW.md) | 已发布 3.2.2 固定提交的两项审核证据、实际解析差异和未获商城批准的边界 | 维护者正式审阅登记或后续固定源复核时 |
| [ARCHITECTURE-AUDIT.md](ARCHITECTURE-AUDIT.md) | Host/Client 数据流、生命周期、外观隔离和资源安全 | 改入口、控制器、slot、主题投影或路由时 |
| [theme-token-map.md](theme-token-map.md) | DSH/Shiki token 覆盖范围 | 改主题颜色、按钮、sidebar、composer 或代码块时 |
| [LIQUID-GLASS.md](LIQUID-GLASS.md) | WebGL + DOM 混合折射、调度、生命周期和验证边界 | 改透镜、滤镜、材质或浏览器回退时 |
| [ASSETS.md](ASSETS.md) | 三张公开壁纸的构图、预算与目录规则 | 替换、重编码或新增壁纸时 |
| [ASSET-CANDIDATES.md](ASSET-CANDIDATES.md) | 壁纸来源与再分发决策 | 评估任何新图像素材时 |
| [RESEARCH.md](RESEARCH.md) | 初始 DSH 0.1.1-rc.2 调研历史及当前审计入口 | 追溯旧设计决策时；当前接口以兼容性文档为准 |

## 构建与验证

在仓库根目录执行：

```powershell
pnpm install
pnpm build
pnpm test
pnpm check
pnpm pack:check
git diff --check
```

- `pnpm build` 生成受版本控制且会进入发布包的 `lib/`；只修改 `src/` 而不刷新发布产物，会导致源码与安装包不一致。
- `pnpm test` 覆盖设置、控制器、壁纸竞态、样式契约、会话标题和真实 Cordis/DSH 声明的自动化回归。
- `pnpm check` 执行 TypeScript、资源、对比度和包结构检查。
- `pnpm pack:check` 对照独立白名单检查 npm 打包清单。新增或删除源码模块时同步维护其声明文件和映射清单。
- `pnpm test:e2e` 使用当前构建的本地包，在隔离 DSH Web 中执行 Chrome 交互测试。按[测试指南](TESTING.md)准备环境。
- `pnpm audit` 检查完整开发依赖图，`pnpm audit --prod` 检查插件生产依赖；这两项均不代表外部 DSH CLI 安装的宿主依赖已核验。

涉及视觉或交互的改动还应在真实 DSH Web 中验证。重点覆盖早/午/晚、浅/深、Settings、sidebar、composer、菜单、代码块 sticky/滚动、窄窗口和 `reduceMotion`。0.2.0-rc.2 已在隔离的 Windows DSH Web 中复测场景切换、100% 壁纸下的侧栏，以及关闭态设置行。用户于 2026-10-01 确认当时 `3.2.2` 状态在 WSL Ubuntu 的状态测试与真实模型流式回复均正常；具体证据与各轮验证边界见 [COMPATIBILITY.md](COMPATIBILITY.md)。

## 发布内容边界

`package.json#files` 仅允许发布预构建 `lib/`、`assets/public/`、资源许可、Cordis patch、双语 README、商店审查说明和 LICENSE。`assets/private/`、本地 `.tgz`、`/tgz/`、测试与其余内部文档不会进入安装包。

首推从 npm 安装与 DSH 版本匹配的插件，可通过 Web 插件安装页面或 CLI 固定版本。具体步骤见双语 README。
