# 主题-明日香 // 02

[English](README.md)

面向 DeepSeek Harness Web 与 Desktop 的非官方浅色／深色主题插件。
早、午、晚三款校园场景将随时间切换的壁纸与液态玻璃效果相结合。

> 本项目是非官方同人作品，与 DeepSeek、khara、Evangelion 及相关权利方不存在关联。

## 预览

![Theme-Asuka 在 DeepSeek Harness 0.4.0-alpha.1 中运行](docs/images/theme-asuka-preview.png)

## 兼容性

| Theme-Asuka | DSH | Cordis | npm 版 DSH CLI 的 Node.js 要求 |
| --- | --- | --- | --- |
| `3.5.3` | `0.4.1-alpha.1` Web / Desktop | `4.3.1-alpha.1` | `^24.22.3` 或 `>=26.13.1` |
| `3.5.2`、`3.5.1`（已发布） | `0.4.0-rc.1` Web / Desktop | `4.3.0` | `^24.22.3` 或 `>=26.13.1` |
| `3.5.0`（已发布） | `0.4.0-alpha.1` Web | `4.2.2-alpha.3` | `^24.22.3` 或 `>=26.13.1` |
| `3.4.1`（已发布） | `0.3.0-rc.4` | `4.2.1` | `^24.22.3` 或 `>=26.13.1` |
| `3.4.0`（已发布） | `0.3.0-rc.2` | `4.2.0` | `^24.22.3` 或 `>=26.13.1` |
| `3.3.1` | `0.2.2-rc.5` | `4.1.0` | `>=24.9.0` |
| `3.3.0` | `0.2.1-rc.2` | `4.0.5` | CLI 未声明 `engines.node` |

Web 的目标平台为 Ubuntu / WSL2 Ubuntu，使用 Chrome；Desktop 使用 DSH 自带的 Electron。
实测平台与覆盖范围见[兼容性说明](docs/COMPATIBILITY.md)。

## 安装

### 首推 — npm（Web 或 Desktop）

- **Web 界面：** 打开 **插件 → 添加插件**，输入 `dsh-asuka-school-theme@3.5.3`。
- **Web CLI：** 在 DSH 主机上运行：

  ```bash
  dsh plugin --profile web add dsh-asuka-school-theme@3.5.3
  ```

- **Desktop：** 打开 **插件 → 添加插件**，输入 `dsh-asuka-school-theme@3.5.3`。也可先启动
  Desktop 初始化 profile，完全退出应用后，用 **Desktop 自带的**命令运行
  `dsh plugin --profile desktop add dsh-asuka-school-theme@3.5.3`，然后重新打开 Desktop。
  npm 版 `dsh` 无法管理 Desktop profile。

可在 [npm 包页面](https://www.npmjs.com/package/dsh-asuka-school-theme)查看版本。
请固定匹配版本：DSH `0.4.1-alpha.1` 用 `@3.5.3`，`0.4.0-rc.1` 用 `@3.5.2`，`0.4.0-alpha.1` 用 `@3.5.0`，`0.3.0-rc.4` 用 `@3.4.1`，
`0.3.0-rc.2` 用 `@3.4.0`，
`0.2.2-rc.5` 用 `@3.3.1`，`0.2.1-rc.2` 用 `@3.3.0`。

### 备选方式

在适配 `0.4.1-alpha.1` 的源码目录中运行：

```bash
pnpm install --frozen-lockfile
pnpm build
npm pack
```

生成的 `dsh-asuka-school-theme-3.5.3.tgz` 可使用绝对路径，传给上述对应的插件界面或 profile CLI。
也可使用匹配的 [GitHub Release 归档](https://github.com/Yyyyyylor/dsh-asuka-school-theme/releases)
或固定源码标签（`github:Yyyyyylor/dsh-asuka-school-theme#<tag>`，主机需要 Git）。

## 功能与使用

- **场景：** 上学路上、午间教室、东京-3 夜。自动时段按本机时间切换：
  早 `06:00–11:00`、午 `11:00–17:00`、晚 `17:00–06:00`。
  手动指定壁纸时段时，文字和玻璃沿用场景预设的明暗模式。
  主题默认**关闭**，不会更改 DSH 自身的浅色／深色／跟随系统偏好。
  关闭后停止玻璃渲染、分栏和右栏布局跟踪，输入框加号菜单交还 DSH 处理。
- **液态玻璃：** WebGL 1 呈现圆弧边缘折射、色散、高光、随指针移动的虹彩
  和最多六道叠加的点击涟漪。会话输入框实时模糊背景，滚动的回复与代码块仍可透出。
  在满强度壁纸下，停靠的 Session／Environment 面板保留柔和折射和清晰文字，
  浮层沿用菜单的通透 CSS 玻璃底色。插件工作区的标题栏与内容区独立折射，
  宽屏导航与窄屏控件随滚动保持可用。卡片、菜单、设置和工作区选择器采用 CSS 毛玻璃。
  WebGL 上下文丢失时立即回退至 CSS 毛玻璃；关闭主题则恢复原生外观。
  详见[液态玻璃实现](docs/LIQUID-GLASS.md)。
- **设置：** 在 **设置 → 通用 → Theme-Asuka** 快速切换场景；
  在 **设置 → Theme-Asuka** 管理时段、壁纸透明度和模糊、装饰细节、
  减少动态效果与重置。连续修改时会合并被覆盖的待保存设置，等待 3 秒后显示保存提示。
- **会话与无障碍：** 关闭主题后仍可在会话标题旁直接改名。输入法组词时可用回车或
  Escape 操作候选词；点击其他控件取消编辑时，焦点留在目标控件。开启插件或系统的减少动态效果偏好
  均可关闭非必要动画，并保留静态玻璃效果。

## 隐私与资源

当前源码使用 Schemastery `3.21.1-alpha.1` 验证宿主配置，通过 DSH 提供三张内置壁纸，
不使用凭据、遥测或 postinstall 脚本。
详见[壁纸授权](assets/LICENSE.md)、[资源说明](docs/ASSETS.md)及[商店审查说明](STORE-REVIEW.md)。

## 开发与验证

```bash
pnpm build
pnpm test
pnpm check
pnpm pack:check
```

`pack:check` 会拦截缺失或多余的包内文件。构建后可在安装了 Chrome 的 Linux
上运行 `pnpm test:e2e`，通过隔离的 DSH Web 验证交互。视觉回归和 WebGL
压力测试见[测试指南](docs/TESTING.md)。

参见[项目索引](docs/README.md)、[仓库协作指南](AGENTS.md)和
[兼容性说明](docs/COMPATIBILITY.md)。
