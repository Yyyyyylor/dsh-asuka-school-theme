# Theme Asuka // 02

[简体中文](README-zh-CN.md)

An unofficial light and dark appearance plugin for DeepSeek Harness Web and Desktop.
Three school-day scenes pair time-based wallpapers with liquid-glass surfaces.

> Not affiliated with DeepSeek, khara, Evangelion, or any original rights holder.

## Preview

![Theme-Asuka running in DeepSeek Harness 0.4.0-alpha.1](docs/images/theme-asuka-preview.png)

## Compatibility

| Theme-Asuka | DSH | Cordis | Node.js for DSH npm CLI |
| --- | --- | --- | --- |
| `3.5.3` | `0.4.1-alpha.1` Web / Desktop | `4.3.1-alpha.1` | `^24.22.3` or `>=26.13.1` |
| `3.5.2`, `3.5.1` (published) | `0.4.0-rc.1` Web / Desktop | `4.3.0` | `^24.22.3` or `>=26.13.1` |
| `3.5.0` (published) | `0.4.0-alpha.1` Web | `4.2.2-alpha.3` | `^24.22.3` or `>=26.13.1` |
| `3.4.1` (published) | `0.3.0-rc.4` | `4.2.1` | `^24.22.3` or `>=26.13.1` |
| `3.4.0` (published) | `0.3.0-rc.2` | `4.2.0` | `^24.22.3` or `>=26.13.1` |
| `3.3.1` | `0.2.2-rc.5` | `4.1.0` | `>=24.9.0` |
| `3.3.0` | `0.2.1-rc.2` | `4.0.5` | No `engines.node` declared by the CLI |

Web targets Ubuntu / WSL2 Ubuntu with Chrome. Desktop uses DSH's bundled Electron
runtime. See the
[compatibility notes](docs/COMPATIBILITY.md) for tested platforms and coverage.

## Install

### Recommended — npm (Web or Desktop)

- **Web UI:** Open **Plugins → Add plugin** and enter `dsh-asuka-school-theme@3.5.3`.
- **Web CLI:** Run on the DSH host:

  ```bash
  dsh plugin --profile web add dsh-asuka-school-theme@3.5.3
  ```

- **Desktop:** Open **Plugins → Add plugin** and enter `dsh-asuka-school-theme@3.5.3`.
  Alternatively, launch Desktop once to initialize its profile, fully quit it,
  then run the **Desktop-provided** `dsh plugin --profile desktop add dsh-asuka-school-theme@3.5.3`
  and reopen Desktop. The npm-installed `dsh` cannot manage the Desktop profile.

Check the [npm package](https://www.npmjs.com/package/dsh-asuka-school-theme)
and pin the matching version: `@3.5.3` for DSH `0.4.1-alpha.1`, `@3.5.2` for `0.4.0-rc.1`,
`@3.5.0` for `0.4.0-alpha.1`, `@3.4.1` for `0.3.0-rc.4`,
`@3.4.0` for `0.3.0-rc.2`,
`@3.3.1` for `0.2.2-rc.5`, or `@3.3.0` for `0.2.1-rc.2`.

### Alternatives

Build from the `0.4.1-alpha.1`-compatible checkout:

```bash
pnpm install --frozen-lockfile
pnpm build
npm pack
```

The resulting `dsh-asuka-school-theme-3.5.3.tgz` can be supplied as an absolute
path to the relevant Plugins UI or profile-specific CLI above. Matching
[GitHub Release archives](https://github.com/Yyyyyylor/dsh-asuka-school-theme/releases)
or fixed source tags (`github:Yyyyyylor/dsh-asuka-school-theme#<tag>`, requires Git)
are also accepted as package specifiers.

## Features and use

- **Scenes:** On the Way to School, Noon Classroom, and Tokyo-3 Night. Automatic
  scheduling follows local time: Early `06:00–11:00`, Noon `11:00–17:00`, Night
  `17:00–06:00`. With a manual wallpaper period, text and glass keep the preset's
  light or dark mode. The theme is **Off** by default and never changes DSH's own
  Light/Dark/System preference. Off stops glass rendering and dock and rightbar
  layout tracking, and leaves the composer's add menu to DSH.
- **Liquid glass:** WebGL 1 adds curved bevel refraction, chromatic dispersion,
  specular rims, pointer rainbow highlights, and up to six overlapping click
  ripples. The active composer uses a live backdrop so scrolling replies and
  code blocks show through. The docked Session/Environment panel uses softer
  refraction and clearer labels at full wallpaper strength; its floating form
  uses the same translucent CSS fill as menus. The Plugins workspace has
  separately refracted heading and content surfaces, with sticky navigation
  and controls on wide and narrow screens. CSS glass covers cards, menus, Settings,
  and the workspace picker. WebGL loss immediately falls back to CSS glass;
  Theme Off restores the native appearance. See the
  [Liquid Glass implementation](docs/LIQUID-GLASS.md).
- **Controls:** Use **Settings → General → Theme-Asuka** for the quick scene
  switch and **Settings → Theme-Asuka** for scheduling, wallpaper opacity and
  blur, decorative details, reduced motion, and reset. Rapid edits replace
  superseded unsent changes. A saving notice appears after three seconds.
- **Conversation:** Rename the session next to its title even with the theme off.
  Enter and Escape stay with the IME during composition. Clicking away cancels
  editing and leaves focus on the new control. Either the plugin
  setting or the system's reduced-motion preference disables nonessential
  animation while retaining static glass.

## Privacy and assets

The current source pins Schemastery `3.21.1-alpha.1` for Host validation. It serves three
bundled wallpapers through DSH and uses no credentials, telemetry, or postinstall
scripts. See the [artwork license](assets/LICENSE.md), [asset notes](docs/ASSETS.md),
and [Store review](STORE-REVIEW.md).

## Development

```bash
pnpm build
pnpm test
pnpm check
pnpm pack:check
```

`pack:check` rejects missing or unexpected package files. After building,
run `pnpm test:e2e` for isolated DSH Web checks on Linux with Chrome.
See the [testing guide](docs/TESTING.md) for visual and WebGL stress runs.

See the [project index](docs/README.md), [repository guide](AGENTS.md), and
[compatibility notes](docs/COMPATIBILITY.md).
