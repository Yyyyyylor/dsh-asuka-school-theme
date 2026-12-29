# 打包与浏览器回归

在仓库根目录使用 `package.json` 声明的 pnpm，先运行 `pnpm build`，再运行
`pnpm test`、`pnpm check` 和 `pnpm pack:check`。浏览器套件单独运行，直接使用
当前 `lib/`，因此改动源码后要重新构建。

## 发布清单

`tests/manifest.test.ts` 检查 `package.json` 的声明；
[`scripts/check-pack.mjs`](../scripts/check-pack.mjs) 逐项检查 npm 实际选中的文件。
默认使用 `npm pack --dry-run --json --ignore-scripts`。入口、文档、资源和声明文件
均须存在且非空；额外文件、重复路径、超出 1.5 MB 的壁纸都会导致命令失败。

添加、移除或改名源码模块时同步维护脚本中的 `modules`，每项对应 `.d.ts` 和
`.d.ts.map`。遇到旧文件先确认来源，再单独清理。不要从现有 `lib/` 自动生成白名单。
`pnpm check` 还会核验 WebP 容器、资源大小与 Client 打包边界。

```bash
pnpm pack:check --destination "$(mktemp -d)/package"
```

`--destination` 的父目录要存在，目标目录必须是新目录。此模式生成真实 `.tgz`，
检查这次 `npm pack --json` 返回的文件清单，并核对磁盘文件的 SHA-512 与 npm
报告的完整性值。发布工作流使用同一个包。命令失败时目录内的文件不可发布。

## 隔离 DSH Web

Linux 上使用 Node.js `^24.22.3 || >=26.13.1`、pnpm `11.19.0` 和本机 Chrome。
默认浏览器路径为 `/usr/bin/google-chrome`，也可以设置 `CHROME_BIN`。

```bash
pnpm test:e2e:visual
pnpm test:e2e:glass
pnpm test:e2e
```

每次运行在 `/tmp/opencode/` 创建独立目录，打包并验证插件，用独立的 `DSH_HOME`
安装到 Web profile。默认通过 pnpm 在临时目录安装 `@deepseek-ai/dsh@0.4.1-alpha.1`
和 `playwright-core@1.66.1`。可将 `ASUKA_E2E_TOOLS` 指向已安装这两个精确版本的
目录（包含 `node_modules`），版本不一致会报错。工具和插件依赖解析可能需要访问
npm。测试通过回环地址启动宿主与固定回复服务，使用临时工作区和测试密钥。
浏览器启动前，先对三张壁纸和未知路径执行 12 项 GET、HEAD、POST 检查，
验证状态码、响应体长度、MIME、`nosniff` 和缓存策略。结束后关闭浏览器、宿主和
模拟服务，清理本次临时目录。

- `test:e2e:visual` 验证五个宿主视图、设置的延迟/失败/重置、损坏壁纸重试与回退、
  透明度和模糊、两种减少动画偏好、六种明暗与壁纸组合、加号菜单、标题编辑、
  行内代码与引用样式、代码块水平滚动和窄窗右栏。组合输入使用浏览器合成事件，
  断网使用 Playwright 模拟。
- `test:e2e:glass` 先用禁用 WebGL 的独立 Chrome 验证 CSS 回退。随后用
  SwiftShader 在减少动画模式下连续启停 50 次、用 `WEBGL_lose_context`
  丢失和恢复上下文 10 次、模拟页面隐藏和恢复、快速选择 100 次场景。
  每批压测暂缓一次设置请求，用控制器的即时预览和队列合并减少宿主配置写入，
  批次结束即释放请求。确认后续写入成功后，在同一浏览器内禁用网络缓存，重载页面
  30 次并检查首帧和最终壁纸。
- `test:e2e` 运行完整视觉交互和缩短的玻璃测试（2 次启停、1 次恢复、10 次切换），
  使用真实设置写入，适合日常回归。长循环和 30 次重载仅在专项压测执行。

## 结果判读

终端输出本次 `/tmp/opencode/screenshots/asuka-*/` 路径。`*-trace.json` 保存受监控的
监听器和观察器计数、壁纸请求和解码、上下文创建、着色器编译、链接、纹理、
帧缓冲和首次绘制时间点，以及浏览器报错。玻璃压测另存 `startup.jsonl`，每行是一次
页面重载，`cycles.json` 记录重载前的启停与切换过程。`events` 中的时间为当前
文档启动后的毫秒数，`log` 中的请求使用 Unix 毫秒时间戳。首个 `drawArrays` 可能是离屏绘制，
判断首次展示还需检查引擎和表面标记。探针只由测试加载。

调整样式前后，分别构建并运行视觉回归。保持相同的 Chrome、字体、窗口尺寸和
缩放。将 `ASUKA_E2E_BASELINE` 设为第一次的截图目录，再执行 `pnpm test:e2e:visual`
可以自动对照九组 JSON 和 PNG。计算样式和图片尺寸须一致；任一 RGB 通道相差
超过 15 的像素占比超过 1% 时检查失败。该容差用于同一环境下的回归筛查。
不传基线时仅检查交互和关键状态并生成对照文件。重点检查混搭场景的标签、
代码块语言栏及复制按钮、输入框、窄窗分栏和右栏边缘。时间戳、光标和动态高光
可能造成像素差异。失败时查看 `*-failure.png` 和对应跟踪文件。
Headless Chrome 使用 SwiftShader，无法验证 Desktop 前台合成性能或实体输入法。

## 隔离 DSH Desktop

使用构建并核对过的归档与匹配版本的官方 Desktop。分别隔离 `HOME`、XDG
配置/缓存/数据/运行目录、`TMPDIR`、`DSH_HOME`、`DSH_DESKTOP_USER_DATA_DIR`
和 Electron `--user-data-dir`。先启动一次并完全退出，再使用 Desktop 自带的
`dsh plugin --profile desktop add` 安装该归档。重启后从 `dsh-app://app/`
检查三条壁纸路由、Settings、Session 和 Theme Off。保留 `webSecurity`。
Linux 可使用 Xvfb/Openbox 检查窗口拖拽、标题栏按钮、侧栏与窗口缩放；这不替代
macOS/Windows 原生窗口或物理 GPU 实测。
