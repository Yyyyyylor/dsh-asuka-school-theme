# Theme Asuka // 02

[简体中文](README-zh-CN.md)

An unofficial fan-made Light/Dark appearance plugin for the DeepSeek Harness
Web UI. It pairs restrained school blue, ribbon red, warm paper, and quiet
Tokyo-3 night tones with three right-composed wallpapers that follow the local
time of day.

> Not affiliated with DeepSeek, khara, Evangelion, or any original rights
> holder.

## Preview

![Theme-Asuka running in DeepSeek Harness](docs/images/theme-asuka-preview.png)

## Compatibility

- DSH: `0.2.3-alpha.3` on the current source branch (unreleased); `0.2.2-rc.5` for published `3.3.1`; `0.2.1-rc.2` for published `3.3.0`
- Cordis: `4.2.0-alpha.2` on the current source branch (`4.1.0` for `3.3.1`)
- Node.js: `^24.22.3 || >=26.13.1` to run the DSH `0.2.3-alpha.3` CLI (`>=24.9.0` for `0.2.2-rc.5`)
- Target: Ubuntu / WSL2 Ubuntu with DSH Web and Linux Chrome

The unreleased `0.2.3-alpha.3` work was checked using an isolated Ubuntu DSH Web
profile and Headless Chrome 158. The published `3.3.1` runtime was checked
separately on Windows. See [COMPATIBILITY.md](docs/COMPATIBILITY.md) for the
coverage and limits of each run.

## Install

### GitHub Release for DSH `0.2.2-rc.5`

```bash
dsh plugin --profile web add https://github.com/Yyyyyylor/dsh-asuka-school-theme/releases/download/v3.3.1/dsh-asuka-school-theme-3.3.1.tgz
```

Run the command on the DSH host and restart the Web profile. For a fresh
installation from the Web interface, paste the same tarball URL into
**Plugins → Add plugin**. The package includes prebuilt Host/Client code and
all three public wallpapers.

### npm for DSH `0.2.1-rc.2`

For this DSH version, enter `dsh-asuka-school-theme@3.3.0` in **Plugins →
Add plugin**, or use the CLI. [npm package](https://www.npmjs.com/package/dsh-asuka-school-theme)

```bash
dsh plugin --profile web add dsh-asuka-school-theme@3.3.0
```

### From a local checkout

In the repository root, run:

```bash
pnpm install
pnpm build
npm pack
dsh plugin --profile web add ./dsh-asuka-school-theme-3.3.1.tgz
```

The package filename should match the `.tgz` emitted by `npm pack`.

### GitHub source tag (alternative)

Install from the fixed `v3.3.1` source tag:

```bash
dsh plugin --profile web add github:Yyyyyylor/dsh-asuka-school-theme#v3.3.1
```

This requires Git to be available on the host. Pin the tag instead of using
`main` so updates remain predictable.

## Use

The plugin uses WebGPU to render rounded lens refraction maps,
Fresnel/specular light and a restrained caustic rim. SVG backdrop filters then
sample the live page behind each surface, including DOM text; no wallpaper
copy, screen recording or DOM rasterization library is used. The GPU canvas
contains optical data, not the page image. Maps update on geometry changes,
not in a continuous frame loop. Missing WebGPU, device loss or initialization
failure retains the existing SVG optics; unsupported backdrop engines retain
frosted glass. WebGPU requires a secure context (HTTPS or localhost).

Rounded background refraction applies to the composer,
sidebar, header, menus and Settings on Chromium, with a curved highlight rim
and subtle dispersion on compact controls. Settings uses a stronger 48px
background blur while keeping its translucent tint and rim highlights.
Other engines retain frosted glass.
On narrow windows, the right sidebar shares the available width with the main
content instead of automatically covering it; its fullscreen button remains available.
Its button glyph, tooltip and keyboard shortcut follow the displayed layout;
exiting fullscreen returns to the shared width while keeping the sidebar open.
Fullscreen entry and exit animate the sidebar and main area together, with one
glass rim and stable conversation content during the transition.
Pointer highlights respond softly near the rim and fade when the pointer leaves.
Both reduced-motion preferences stop pointer-following highlights. This is a
Web effect inspired by Liquid Glass; it does not use Apple's native material.
See [the implementation and verification limits](docs/LIQUID-GLASS.md).

- Open **Settings → General → Theme-Asuka** for the quick Off / On the Way to
  School / Noon Classroom / Tokyo-3 Night scene switch.
- Open **Settings → Theme-Asuka** for scene timing, wallpaper opacity and blur,
  decorative details, reduced motion, and reset. In the default automatic
  setting, Early is 06:00–11:00, Noon is 11:00–17:00, and Night is 17:00–06:00;
  both settings views and the palette follow the clock even with wallpaper
  disabled. When enabled, the wallpaper crossfades at each boundary.
  Click the selected scene again to retry its wallpaper if the image did not load.
- In the unreleased DSH `0.2.3-alpha.3` build, both settings views disable
  editing when DSH marks the form read-only. If saving fails, they report the
  failure and restore the affected values and wallpaper previews from DSH.
- New-session and active-conversation composer cards share the same lighter,
  scene-aware liquid-glass surface, keeping more of the wallpaper visible.
- Assistant replies, reasoning, tool calls/output and errors share the message
  glass material and remain readable above 100% wallpaper opacity.
- Presented file cards and model submenus use matching rounded glass; file
  actions retain one shared frame and their native preview/menu behavior.
- The composer's add menu keeps its rounded frosted glass and blurs content behind
  it; clicking either the add button or workspace selector again closes its menu.
  The add menu retains its bottom scroll hint separately from the glass rim. Split dividers stop
  inside the rounded edges.
- Menu backgrounds keep the same blur, tint and rim during opening, retaining
  refraction and pointer highlights without a delayed material switch.
  Menu labels and icons fade in with a subtle 4px rise over 180ms; plugin/system
  reduced motion disables this entrance. Menus still close immediately because
  DSH does not retain them for an exit animation.
- The left sidebar, conversation header and docked right panes float above the
  wallpaper with matching rounded glass surfaces and visible gaps. The icon rail,
  pane resizing and narrow-window fullscreen behavior remain native; title-edit
  actions wrap when the center column runs out of room.
- Splitting the right sidebar smoothly expands a second pane; closing a split
  smoothly expands the surviving pane. Desktop fullscreen entry and exit smoothly
  change its width. Dragging remains immediate, and plugin/system reduced-motion
  preferences disable transitions.
- Narrow guide panes hide shortcut hints to keep entry names visible and restore
  them when widened. Selected dock tabs pair their fill and labels with the scene.
  Code banners use distinct scene fills and a fine divider to separate the title,
  code body and transcript.
- Use the edit action beside a conversation title to rename the current
  session without leaving the conversation view.

The default mode is **Off**. This plugin leaves the official Light, Dark, and
System appearance unchanged; it only adds the selected wallpaper scene.

Wallpaper images are decoded before the existing crossfade starts, and likely
next scenes are preloaded while the browser is idle. Range-control previews are
frame-coalesced, so opacity and blur adjustments remain responsive without
reapplying unrelated theme tokens. Previously decoded preset images are reused
until plugin disposal; blur is applied to each wallpaper layer before its opacity
crossfade, avoiding a filtered parent that flattens both changing layers.
Palette variables are prepared off-document and applied in one style update.

## Privacy and assets

No credentials, telemetry, image upload, or browser `localStorage` preference
store is used. Scalar preferences are stored in DSH's plugin-owned Host
entry's live Config form (`asuka-school-theme`). DSH migrates the old settings
document into the profile; the entry ID and preference fields are unchanged.
The three bundled WebPs are generated project assets; see
[assets/LICENSE.md](assets/LICENSE.md) and [docs/ASSETS.md](docs/ASSETS.md).

Do not package private artwork from `assets/private/`.

The Host reads only the three package-owned images and serves fixed GET/HEAD
routes on the existing DSH Web server. The browser uses same-origin DSH
transport for images, settings and explicit session-title edits. No third-party
service, data upload, telemetry, credentials or subprocess is used. The runtime
dependency is pinned Schemastery `3.20.0-alpha.2`; DSH/Cordis are host-provided optional
peers, not additional runtime installations. There are no installation lifecycle
scripts. See [Store review](STORE-REVIEW.md) for dependency, permission and
failure boundaries. Independent supply-chain review and Store automatic
rechecking remain pending; declarations do not guarantee approval.

## Development

Maintainers should start with the [project index](docs/README.md) and the
[repository-specific agent guide](AGENTS.md).

```bash
pnpm build
pnpm test
pnpm check
npm pack --dry-run
```

The package publishes prebuilt `lib/index.js` and `lib/client.js`; end users do
not need a postinstall build. See [docs/RESEARCH.md](docs/RESEARCH.md) for the
historical implementation notes and [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md)
for remaining live integration checks.
