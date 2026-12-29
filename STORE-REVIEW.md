# DSH Store review / 商店审查说明

## 3.5.3 release / 3.5.3 版本说明

`3.5.3` targets DSH `0.4.1-alpha.1` (all 13 DSH peers and matching development
dependencies), with a Cordis `~4.3.1-alpha.1` peer. The only direct runtime
dependency is `@deepseek-ai/schemastery@3.21.1-alpha.1`. The repository lockfile
resolves `@deepseek-ai/cosmokit@1.11.1-alpha.1` and `@standard-schema/spec@1.1.0`.
Desktop uses the shared Web client. Package contents and files/network capabilities
retain the same scope as `3.5.2`.

`3.5.3` 适配 DSH `0.4.1-alpha.1` Web / Desktop，13 个 DSH peer 和相应开发依赖
精确锁定为该版本。包内文件白名单、只读壁纸路由、设置和会话标题写入边界不变。

## 3.5.2 release / 3.5.2 版本说明

`3.5.2` retains the DSH `0.4.0-rc.1` compatibility target, runtime dependencies,
settings and rename operations, and three same-origin wallpaper routes from
`3.5.1`. The isolated browser fixtures and npm archive checks run only during
development or release. They are excluded from the installed package.

`3.5.2` 沿用 `3.5.1` 的兼容范围、运行依赖和 files/network 能力。主题关闭时
释放玻璃、菜单与布局监听；设置和标题编辑仍通过原有 DSH 服务写入。样式拆分
增加了类型声明及映射文件。发布时逐项校验包内文件；隔离浏览器测试及打包检查
脚本不进入安装包，也不在用户安装时执行。

## Published 3.5.1 release / 3.5.1 版本说明

`3.5.1` 的准入目标为 DSH `0.4.0-rc.1`。13 个 DSH peer
及对应开发依赖均精确固定为 `0.4.0-rc.1`，Cordis peer 为 `~4.3.0`。
唯一直接运行依赖 `@deepseek-ai/schemastery@3.21.0` 声明
`@deepseek-ai/cosmokit@~1.11.0` 与 `@standard-schema/spec@^1.1.0`，
仓库 lockfile 解析为 `1.11.0` 与 `1.1.0`。Desktop 复用 `platform: web` 客户端和
DSH 的 Web Host，由 Electron 转发三条既有同源壁纸路由。包白名单、files/network 能力、
设置及标题写入边界不变；插件不引入 Electron IPC、系统权限或新的外部请求。

## Published 3.5.0 release / 已发布 3.5.0 版本说明

`3.5.0` 目标为 DSH `0.4.0-alpha.1` / Cordis `4.2.2-alpha.3`。
13 个 DSH peer 均精确声明为 `0.4.0-alpha.1`，由宿主按 peer 检查版本。
唯一直接运行依赖是 `@deepseek-ai/schemastery@3.20.2-alpha.3`；
传递声明为 `@deepseek-ai/cosmokit@~1.10.2-alpha.3` 和
`@standard-schema/spec@^1.1.0`，仓库 lockfile 解析为 `1.10.2-alpha.3` / `1.1.0`。
Plugins 工作区玻璃适配使用现有 WebGL、CSS 和 DOM，Host/Client 入口、设置与会话标题写入、
三条同源匿名壁纸路由及发布文件白名单沿用 `3.4.1`。
仓库开发图和生产图的 `pnpm audit` 均未报告已知漏洞；本地工作区和商店审查各自独立。

## Published 3.4.1 release / 3.4.1 版本说明

`3.4.1` 目标为 DSH `0.3.0-rc.4` / Cordis `4.2.1`。
唯一直接运行依赖为 `@deepseek-ai/schemastery@3.20.1`；传递范围为
`@deepseek-ai/cosmokit@~1.10.1` 和 `@standard-schema/spec@^1.1.0`，
lockfile 解析为 `1.10.1` / `1.1.0`。Host/Client 入口、可写设置、同源会话标题编辑、
匿名只读壁纸路由与 files/network 能力沿用已发布 `3.4.0`。发布白名单维持原样；
`docs/`（含 README 预览图）、私有素材和本地 `.tgz` 不会进入安装包。

`pnpm audit` 与 `pnpm audit --prod` 均未返回已知漏洞。开发图中的 Vite `8.2.6`
与 `semver` `7.8.6` override 不影响用户的 DSH 安装；这些审计也不替代商店或独立供应链审查。

## Published 3.4.0 release / 已发布 3.4.0 版本说明

`3.4.0` 目标为 DSH `0.3.0-rc.2` / Cordis `4.2.0`。唯一直接运行依赖为
`@deepseek-ai/schemastery@3.20.0`，传递声明为 `@deepseek-ai/cosmokit@~1.10.0`
和 `@standard-schema/spec@^1.1.0`，lockfile 解析为 `1.10.0` / `1.1.0`。
`dsh-host-webserver@0.3.0-rc.2` 仍默认要求路由鉴权，三条固定 allowlist
只读壁纸路由显式声明 `auth: 'anonymous'`（与宿主静态资源路由一致），仍仅允许 GET/HEAD 并返回
WebP MIME、`immutable` 缓存与 `nosniff`，不读取或暴露任何用户数据。路由从同一文件句柄检查并读取
资源；HEAD、客户端断连及读取失败均关闭句柄。Host entry、Client factory、设置写入范围与权限边界均
沿用先前版本；客户端在表单只读时不会提交。客户端光学改为在单个插件自有 WebGL 1 canvas 中按需合成
公开壁纸与结构玻璃面（左栏、顶栏、右栏与 Hero 输入框），不请求屏幕捕获权限、不读取实时 DOM 像素，
并已移除开发依赖 `@webgpu/types` 与旧 WebGPU/SVG 贴图链路；WebGL 不可用、context lost、壁纸关闭
或主题关闭时立即回退 DOM/CSS 毛玻璃，卸载时销毁全部 GL 资源与观察器，无新增运行依赖或外部请求。

2026-12-14 本仓库 `pnpm audit`（包括开发依赖）与 `pnpm audit --prod` 均未返回已知公告。
DSH 的 `compression` / `ws` 分别解析到 `1.8.2` / `8.23.0`，已移除旧版指向这两项的 override。
打包不包含工作区 override 或 DSH 测试包；外部 DSH 安装的依赖版本由其宿主决定，
仓库审计不证明其他 DSH 安装的依赖状态，也不替代独立供应链审查。

## 3.3.1 release / 3.3.1 版本说明

`3.3.1` 的目标是 DSH `0.2.2-rc.5` / Cordis `4.1.0`。唯一直接运行依赖为
`@deepseek-ai/schemastery@3.19.0`，传递声明为 `@deepseek-ai/cosmokit@~1.9.0`
和 `@standard-schema/spec@^1.1.0`，lockfile 解析为 `1.9.0` / `1.1.0`。
下方的 Store #1195 制品与签名记录对应已发布的 `3.3.0`。Host entry、Client factory、
同源资源路由与文件/网络权限均沿用该版本。

## Published 3.3.0 disclosure / 已发布版本说明

2026-10-22，插件 `3.3.0`，目标 DSH `0.2.1-rc.2` / Cordis `4.0.5`。
Canonical repository 为 `https://github.com/Yyyyyylor/dsh-asuka-school-theme`；
Host entry `asuka-school-theme` 和 Client factory `dsh-asuka-school-theme` 不变。
无 preinstall/install/postinstall/prepare；Release 包含预构建 Host/Client 和三张公开 WebP。

直接运行依赖是 `@deepseek-ai/schemastery@3.18.5`；传递声明为
`@deepseek-ai/cosmokit@~1.8.6` 和 `@standard-schema/spec@^1.1.0`，当前 lockfile
与隔离 npm 解析均选择 `1.8.6` / `1.1.0`。DSH/Cordis peers 由宿主提供，
`@webgpu/types@0.1.74` 仅用于开发类型检查。Client 保持 React 与 DeepSeek 包 external。
传递范围仍可能被安装器重新解析，精确版本和 lockfile 不等于独立供应链批准。

针对 [DSH Store #1195](https://github.com/AI-Scarlett/DSH-Store/issues/1195) 的
[3.3.0 复检材料](docs/reviews/store-1195-20261022/README.md) 提供实际依赖树、
三个 tarball 和 40 个归档文件摘要、5 个已验证的 npm 注册表签名、官方固定源的逐文件比较，
以及当前文件/同源资源路由能力记录。Schemastery 的字符串 callback 代码求值仍需维护者裁定；
未独立重建或完成 provenance 证书/透明日志验证，不签发虚假全静态供应链通过记录。

files 仅用于只读包内三张固定 allowlist 壁纸；network 仅通过 DSH WebServer 注册三条 exact
同源 GET/HEAD 路由，其他方法 405，带 WebP MIME、immutable cache、nosniff。
插件不另开监听端口，暴露范围继承 DSH 服务器配置。设置写入通过 ConfigForms，当前会话标题
仅在用户确认后经 Session API 修改；不连接第三方服务、不上传数据/遥测、不读取凭据或启动子进程。
这些是真实能力，不能声明为 none；持久状态写入的汇总权限保守为 high。

WebGPU 在浏览器中生成几何光学贴图，SVG backdrop 在合成器中采样背景；不请求屏幕捕获权限，
不读取页面像素到 JavaScript 或上传图像。PNG 数据 URL 只含几何/光学数值，按尺寸更新，
停用时释放 device/buffer。初始化/设备失效保留 CPU/SVG 回退，不支持 backdrop 的引擎保留毛玻璃。
没有新增 Host 路由或外部请求。

作者材料、结构预检、自动测试、真实 DSH 运行与商城专项批准是分别核验的事项。
本版本材料供维护者对 `v3.3.0` 的最终固定 Commit 复检；Store block 可能继续保留。
维护者 2026-10-15 指出的剩余门禁没有因本地检查自动消失。

## Historical 3.2.2 disclosure / 历史版本披露

2026-10-17 针对已发布固定提交 `5173509ca8249141f6a64e2449d2b46bf813f8d1` 的
[供应链审核](docs/reviews/store-1195-20261017/SUPPLY-CHAIN-REVIEW.md) 和
[能力审核](docs/reviews/store-1195-20261017/CAPABILITY-REVIEW.md) 保留原适用范围。
以下 2026-10-01 说明不表示当前依赖仍为 3.18.4，也不能自动批准 3.3.0。

Author disclosure for plugin `3.2.2` (DSH `0.2.0-rc.2`),
2026-10-01. This is a bounded source/dependency review, not an independent
supply-chain certification or marketplace approval.

本说明对应 [DSH Store #1195](https://github.com/AI-Scarlett/DSH-Store/issues/1195)。
它说明当前实现与审查边界，不代表商店已获批，也不替代依赖的独立供应链审查。

## Identity, package and lifecycle / 身份、发布内容和生命周期

- Canonical repository: [Yyyyyylor/dsh-asuka-school-theme](https://github.com/Yyyyyylor/dsh-asuka-school-theme).
- Package: `dsh-asuka-school-theme`; Host entry ID: `asuka-school-theme`.
  `dsh.bundle.patch` points to the exported, package-relative `./cordis.patch.yml`.
  The patch only inserts this entry; it never disables or replaces official entries.
- Client factory ID: `dsh-asuka-school-theme`; target: DSH Web. Settings slots
  are additive; header-action ID: `asuka-session-title-editor`.
- No `preinstall`, `install`, `postinstall` or `prepare` scripts. `lib/` is
  prebuilt and committed, including Host JS, lazy-CJS Client JS and declarations.
- `files` includes only `lib/`, the three `assets/public/*.webp`, artwork notice,
  Bundle Patch, bilingual READMEs, this disclosure and MIT `LICENSE`.
  Private assets, tests, build scripts, lockfile, historical tarballs and the
  other internal documents are excluded from the installation package.
- MIT covers source; [artwork notice](assets/LICENSE.md) separately records
  generated image provenance and the fan-work/character-rights boundary.
- Styles, locale registrations, page policy, slots, subscriptions, timers and
  asset routes are removed through Cordis effects or owned disposers.

包的身份、入口、许可和安装期脚本均可静态核对；安装不依赖执行构建。
安装包不会包含私有素材。客户端不替换宿主组件，卸载会恢复捕获的原外观。

## Dependency review / 依赖审查

| Kind / 类型 | Exact scope / 实际范围 | Purpose and review boundary / 用途与审查边界 |
| --- | --- | --- |
| Runtime dependency / 运行依赖 | `@deepseek-ai/schemastery` **3.18.4** | Host Config validation. Exact pin replaces the previous caret range. Its published manifest is MIT and has no install lifecycle scripts. / 验证 Host 配置；锁定实际核对的版本。 |
| Runtime transitive / 传递运行依赖 | `@deepseek-ai/cosmokit` **1.8.5**, `@standard-schema/spec` **1.1.0**, resolved by `pnpm-lock.yaml` with integrity hashes | Schemastery's declared utility/schema dependencies; published manifests are MIT, without lifecycle scripts. Cosmokit has no dependencies; standard-schema is a type contract. / 工具与 schema 协议，具体解析值与完整性记录可复核。 |
| Host/Client peers / 宿主依赖 | Cordis `~4.0.4`; DSH peers **0.2.0-rc.2** | Host settings/WebServer; Client renderer, session controller/UI, conversation, locale, settings/general, theme; platform-seeded store/slots and session types. Optional peer metadata avoids installing a second official component graph. These services are still required on the Web runtime paths that use them. / 由 DSH 提供；optional peer 不表示缺少必要服务时仍可启用。 |
| Development only / 仅开发 | DSH/Cordis type and test packages, React/test renderer, Zustand/Immer, TypeScript, esbuild, tsdown, Vitest and type declarations | Build and automated checks only. These are not plugin runtime dependencies; React and all `@deepseek-ai/*` remain external in Client JS. / 不在客户端打包第二份 React，不把 Host schema 打进 Client。 |

The direct runtime dependency's published JS and manifests were inspected for
its schema-validation role; the resolved graph and lockfile integrity values
are available for separate review. This does not verify publisher accounts,
registry compromise, every future transitive resolution, or every toolchain
package. npm/Git installers may resolve transitive ranges anew: retaining the
lockfile in the source repository is evidence, not a promise that all installers
will honor it. There are no `optionalDependencies`.

运行依赖与开发工具分开记录。精确锁定直接运行依赖并保留 lockfile，不能消除第三方
包发布、传递依赖范围及安装器解析方式的供应链风险；DSH Store 的单独审查仍待完成。

## Capabilities and failure bounds / 权限、用途和失败边界

| Signal / 信号 | Source and purpose / 来源与用途 | Bound and failure / 边界与失败表现 |
| --- | --- | --- |
| Files: package read / 包内文件读取 | `src/index.ts` / built `lib/index.js`: `access`, `stat`, `createReadStream` read three WebPs | Filenames come only from the fixed allowlist, relative to the plugin package. Requests never become file paths. Missing/non-file/inaccessible assets return 404 before streaming; a later I/O failure can interrupt the response. No arbitrary file reads or writes by the asset handler. / 只读三张包内壁纸，路径不可由请求控制。 |
| Network: DSH HTTP routes / DSH HTTP 路由 | `ctx.webServer.register`: three exact `/asuka-school/assets/*.webp` routes; browser `Image.src`/preload uses those same-origin paths | GET/HEAD only; other methods return 405, allowlisted paths only, WebP MIME, immutable cache, `nosniff`. The plugin opens no listener itself: exposure inherits the DSH server's bind address, including LAN exposure if the operator configures it. These public images contain no user data. / 不另开端口，不连接第三方图片服务。 |
| DSH settings / DSH 设置写入 | Host volatile Config; `ctx.configForms.get('asuka-school-theme')` reads and edits seven scalar preferences | DSH owns profile patch persistence, revision fencing, validation and rollback. The ID and fields are retained; DSH migrates old `settings.yaml` sections to this entry and keeps `.imported` as its migration record. Refused scene writes restore accepted values; missing settings retain the existing loading/unavailable UI. / 不直接编辑其他配置或用户文件。 |
| Session title / 会话标题写入 | Only the explicit edit action calls `ctx.sessions.binding(id)?.session.rename(title)` | Current session only, user-supplied title; DSH owns persistence/transport. Missing binding and RemoteResult refusal become the existing localized editor error; pending, IME, keyboard and focus semantics are retained. / 不读取或上传消息正文，不操作其他会话。 |
| Browser appearance / 浏览器外观 | Plugin-owned styles, theme token projection and wallpaper layers | Off/unload restores the captured DSH baseline. Failed wallpaper decode retains the previous layer (or the base appearance if none succeeded); stale loads and preload cancellation remain. No `localStorage` preference store. / 不改写官方 Light/Dark/System 偏好。 |

The plugin uses DSH's existing browser-to-Host transport for settings and title
edits. It connects to **no third-party service**, sends **no uploads or
telemetry**, reads **no credentials**, and spawns **no commands or subprocesses**.
Downloading the plugin/dependencies at installation is separate from plugin
runtime traffic. Image generation was a development-time activity; no image
generation API or key is used at runtime.

插件不连接第三方服务、不上传数据、不收集遥测、不读取凭据、不启动命令或子进程。
files/network 信号是真实能力，不能声明为 none。考虑到 DSH 设置和会话标题会改变
持久状态，商店权限汇总宜保守评估为 high；这是作者的审查建议，不是已写入商店的状态。
本项目没有发明 `dsh.permissions` 等未经支持的 manifest 字段。

## Evidence and next gate / 证据与下一步

- Current interface evidence and test boundaries: [COMPATIBILITY.md](docs/COMPATIBILITY.md).
- Review contract: [DSH Store registry guide](https://github.com/AI-Scarlett/DSH-Store/blob/main/registry/README.md).
- Previous v3.1.0 read-only preflight: [build-dsh-plugin](https://github.com/AI-Scarlett/build-dsh-plugin),
  inspected at commit `16393774a52bf93c02ebd461d1fee426a3b3ac83`.
  One `audit-marketplace-entry.mjs` run returned `direct` /
  `READY_FOR_CATALOG_ENTRY`, without structural errors, blockers or warnings.
  No catalog entry/registry was supplied; this does not run the Store's bounded
  runtime source scanner or independent dependency/security approval. It has not
  been rerun for this 0.2.0-rc.2 release baseline.
- Local checks do not prove the default branch's fixed Commit, Store source
  review, dependency supply-chain approval, Registry CI, or public listing.
  This historical source-review task did not modify the Store catalog or real user profile.
- Once these changes reach the canonical default branch, Store automation can
  inspect the new fixed Commit. Capability/dependency gates may still require
  `user-reviewed` or retain `blocked`. Declarations alone cannot promise approval.

源码、自动测试、隔离 Host 和商店复检分别验收。该历史记录编制时只在本地提交；其后已发布的提交以 Git 历史和 issue 链接为准。
该记录本身没有完整安装、卸载或精确回滚的多版本验收证据。
