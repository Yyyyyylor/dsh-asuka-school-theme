# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.5.3] - 2026-12-30

### Changed

- Support DSH `0.4.1-alpha.1` Web and Desktop with Cordis `4.3.1-alpha.1` and Schemastery `3.21.1-alpha.1`, retaining host-provided React `19.3.1`.

### Fixed

- Use DSH's single-pane and split-pane slide distances in the adapted narrow right sidebar and clear its glass rim when closed.
- Match the CSS glass backing and fallback corners to the WebGL rims while retaining DSH's superellipses on native controls.
- Keep the conversation title clear of Desktop caption controls in narrow layouts and make the Markdown quote rail readable on scene-tinted glass.

## [3.5.2] - 2026-12-29

### Fixed

- Match CSS glass to the WebGL and text palette when a manual wallpaper uses a different light/dark mode.
- Release glass, composer menu, dock and rightbar hooks on Theme Off. Track frame-only resizes across the 768px breakpoint in both directions.
- Coalesce fully superseded unsent settings edits, preserve atomic scene and reset operations, and show a status message after three seconds of pending saves.
- Leave Enter, Escape and form submission to the IME during composition. Keep focus on the destination when a title edit is cancelled by blur. Preserve the draft and error message if saving fails immediately.
- Release partially initialized WebGL shaders and programs when compilation, allocation or linking fails.

### Changed

- Share host selectors across CSS, geometry and interaction code and add a browser check for the DSH DOM contract.
- Verify the npm file list against exact expected paths and publish the same checked tarball.
- Add isolated DSH Web regression and WebGL stress tests. Split the client styles into ordered modules.

## [3.5.1] - 2026-12-27

### Changed

- Target DSH `0.4.0-rc.1` Web and Desktop with Cordis `4.3.0` and Schemastery `3.21.0`, retaining the host-provided React `19.3.1`.

### Fixed

- Follow the conversation body's Session reserve request and the separate 1px dock probe, keeping the transcript and composer inset continuous while the right sidebar opens or closes.
- Honor reduced motion on both the Session scrollport and its aside layer under the updated DSH DOM.
- Keep the wallpaper below the native Linux and Windows caption, including when the window enters or leaves fullscreen.

## [3.5.0] - 2026-12-24

### Changed

- Targeted DSH `0.4.0-alpha.1`, Cordis `4.2.2-alpha.3` and Schemastery `3.20.2-alpha.3`, with React `19.3.1` supplied by DSH Web.
- Verified the clean README preview against the new Web host.

### Fixed

- Restored separate WebGL heading and body paint in the redesigned Plugins workspace, including Installed and contributed tabs. The nested detail pane and compact list scroll under sticky controls without painting over the floating glass gap. CSS frost takes over if WebGL is unavailable.
- Improved Session/Environment readability in all three scenes at full wallpaper strength. Docked glass uses a softer rim; floating glass uses the menu's translucent fill. Removed text/icon halos and static group dividers while improving labels, timestamps and semantic status contrast.
- Restored WebGL after context loss without attempting to delete invalidated GPU resources.

## [3.4.1] - 2026-12-22

### Changed

- Targeted DSH `0.3.0-rc.4`, Cordis `4.2.1` and Schemastery `3.20.1` while retaining the existing Host/Client contracts and React `19.3.1`.
- Put npm first in both READMEs, documented version compatibility, and replaced the preview with a screenshot from DSH `0.3.0-rc.4`.

### Security

- Updated the local development graph to patched Vite `8.2.6` and `semver` `7.8.6`. These overrides do not apply to consumers' DSH installations.

## [3.4.0] - 2026-12-14

### Changed

- Docked Session panels now share the sidebar's WebGL optics and follow the native fade. Overlay panels retain CSS frost.
- Synchronized the right dock slide with grid layout and kept geometry sampling active through delayed transitions.
- Split Plugins and Automation into independently refracted heading and body surfaces, retaining native scrolling and CSS fallback.
- Removed the extra docked Session section fill, eased gutter compression during rightbar motion and aligned wallpaper sampling across the DockKit divider.
- Restored Plugins and Automation tasks above the wallpaper, matched the compact Session panel and Settings controls to the glass palette, and kept native option lists opaque.
- Rightbar fullscreen now preserves the docked tint and clips folded columns. Split panes exclude the inner edge from pointer film and shadow overlap.
- Each WebGL surface now supports six simultaneous interfering click waves with FIFO eviction and independent expiration.
- The active-chat composer combines live CSS `backdrop-filter` (so scrolling code blocks and replies shine through the glass) with a translucent WebGL optical shell (curved bevel speculars, Fresnel tint, pointer rainbow and interfering ripples). Messages, reasoning and tools use scene-tinted crystal CSS glass.
- Scoped the Settings entrance to Settings. The native workspace picker and other shared dialogs open at their final size with one frosted surface.
- Resolved active-chat width from the live grid track during rightbar retraction and measured glass after updating the Session gutter. Sidebar toggles no longer launch ripples as the dock moves away.

- Replaced the per-pane WebGPU PNG-snapshot + SVG `feDisplacementMap` pipeline with a hybrid **WebGL 1 wallpaper-refraction + DOM frosted glass** architecture:
  - Structural wallpaper-backed surfaces (left sidebar, conversation header, docked/fullscreen rightbar panes, and new-session hero composer) render on a single demand-driven viewport WebGL 1 canvas with circular convex bevels (`IOR 1.49`), true RGB chromatic dispersion, dual-side rim specular strips, inner caustics, Fresnel tinting, click capillary ripples, and pointer-following iridescent rainbow rims. `decorativeDetails: false` and reduced-motion preferences keep static WebGL refraction while attenuating/disabling ornament and motion; missing WebGL, `webglcontextlost`, disabled wallpaper, and Theme Off fall back immediately to CSS frosted glass or restore the native DSH appearance.
  - Translucent menus, Settings and scrolling chat, tool and code cards retain CSS glass. The active composer combines live CSS `backdrop-filter` with a translucent WebGL optical shell patch inside the sticky card so scrolling replies and code blocks shine through.
  - Removed `src/client/liquid-glass-gpu.ts` and development-only `@webgpu/types`.
- Adapted to DSH `0.3.0-rc.2`, Cordis `4.2.0` and Schemastery `3.20.0` (DSH CLI requires Node.js `^24.22.3 || >=26.13.1`). React `19.3.1` remains external and is supplied by DSH Web's immediate React provider.
- Explicitly marked the three fixed allowlist read-only WebP wallpaper routes as `auth: 'anonymous'` for `dsh-host-webserver@0.2.3-alpha.3`'s default-required route authorization policy.
- Aligned `@deepseek-ai/dsh-client-ui-slots` type imports and locale augmentation with the upstream `/client` subpath.
- Adjusted `.asuka-quick-row` layout for `0.2.3-alpha.3`'s grouped General Settings card (removed redundant `border-top` and stacked copy above the scene buttons to prevent narrow-column wrapping).
- Synchronized narrow right-sidebar push/fullscreen overrides with `SidebarRight`'s `--dsh-sidebar-right-panel-width` custom property, and added `[data-slot='sidebar'] [data-sidebar-animating]` to the plugin's reduced-motion suppression rules.
- Aligned the component-test React runtime and renderer with the Web host's `19.3.1`, and aligned the renderer's React type dependency with the workspace's React 19 types.

### Fixed

- Improved daytime readability of docked WebGL Session panel labels, activity counts, timestamps, and icons with deeper ink and scene-matched halos. The panel and its collapsible sections remain transparent.
- Honor plugin reduced motion for the Session panel and its chat layout transitions while preserving the panel's native exit cleanup.
- Honor read-only ConfigForms, report refused or failed writes in both settings views, and reconcile the affected controls and wallpaper previews without overwriting newer edits.
- Submit queued writes one at a time so a later transport failure cannot roll back an earlier Host-confirmed setting.
- Keep automatic palettes and both scene selectors on the same clock even with wallpaper disabled. Opening the other settings view no longer overwrites an in-flight scene.
- Use one file handle per wallpaper response and close it on HEAD, failure, and disconnect; canceled wallpaper requests cannot start a late image retry.
- Retry failed wallpaper loads when the user clicks the already-selected scene, without restarting an in-progress load.

### Security

- Updated the local development/test graph to patched Vitest/mocker `4.1.12`, Vite `8.2.4`, `source-map-js` `1.2.2`, `compression` `1.8.2`, `fast-uri` `3.1.9`, and `ws` `8.23.0`. This does not override dependencies in consumers' DSH installations.

### Performance

- Eliminated per-pane Chromium SVG `feDisplacementMap` composition on the rightbar, sidebar, header, and hero composer by moving their optical refraction onto one scissored, demand-driven WebGL 1 viewport canvas with zero idle `requestAnimationFrame` work when stationary, and GPU multi-pass separable wallpaper blur rebuilt only on image/blur/viewport changes.
- Moved plugin-level `data-asuka-school-reduce-motion='true'` CSS rules into a dedicated `<style>` element disabled during normal motion and toggled synchronously with the preference, eliminating inactive reduced-motion selector matching during right-sidebar transitions while keeping OS `prefers-reduced-motion` and exact cascade order intact.
- Reduced redundant layout reads in `src/client/rightbar-layout.ts` (one width read per frame per sync) and `src/client/dock-motion.ts` (read parent width only when the parent resizes; sample panes only in split mode).

## [3.3.1] - 2026-11-22

### Distribution

- Published prebuilt Host/Client code and all three public wallpapers as a GitHub Release tarball with a SHA-256 checksum.

### Changed

- Adapted to DSH `0.2.2-rc.5`, Cordis `4.1.0` and Schemastery `3.19.0`. The workspace picker now uses the host's native toggle, and the composer add-menu guard honors the host's IME marker.
- Limited dock split measurements to outer layout changes, coalesced pointer layout reads to one per frame, and reused settled glass maps across scene and reduced-motion changes when their optical inputs match.
- Kept the new-session header and composer above the wallpaper with DSH's isolated hero layout.

### Fixed

- Removed the solid-fill fade at the bottom of the translucent left sidebar, shared one border across the file sidebar's Open With buttons, and kept the chat rows and header labels above their decorative layers.
- Let SVG fit the decoded refraction map to each surface as the right sidebar slides, avoiding filter size writes during the transition.
- Kept the message-card separation inside the card border and matched the sticky code mask to the banner fill, removing clipped shadows below the header and light corners on code blocks.

### Documentation

- Documented the GitHub Release installation for DSH `0.2.2-rc.5` and the npm installation for the older DSH baseline.

## [3.3.0] - 2026-10-22

### Distribution

- Published `3.3.0` to npm on 2026-10-24 with prebuilt Host/Client code and all three public wallpapers; added version-pinned npm installation instructions to both READMEs.

### Changed

- Adapted to DSH `0.2.1-rc.2`, Cordis `4.0.5` and Schemastery `3.18.5`; retained the existing Host/Client APIs, settings IDs and additive slots.
- Added WebGPU/WGSL lens-map rendering with refraction, Fresnel/specular light and a restrained caustic rim. SVG backdrop composition samples the live page, without copying the wallpaper or capturing DOM pixels into JavaScript. Geometry-driven snapshots, bounded DPR, device-loss fallback and lifecycle cleanup preserve the previous SVG/frosted paths; no perpetual GPU frame loop or new preference is added.
- Added a 180ms fade and subtle rise for native menu labels/icons and group headings, including the add, workspace, preset, permission, model and Settings dropdown menus. Glass layers and hit targets stay fixed; both reduced-motion preferences disable the entrance. DSH still unmounts menus immediately on close, so no exit animation is added.
- Added Chromium background refraction to composer, sidebar, header, dock panes, native translucent menus and Settings. Size-aware rounded lens maps bend the rim while keeping the center flat; compact controls use restrained color dispersion and pointer-following edge light. Reply and code materials retain their existing readable treatment.
- Retained frosted glass on unsupported engines, during resizing and when lens images cannot decode. Lens resources and pointer/observer work are owned by the plugin lifecycle; Off removes them, and both reduced-motion preferences stop moving highlights. This is a Web approximation, not Apple native Liquid Glass.

### Fixed

- Kept right-sidebar open/close motion synchronized through the host's automatic-fullscreen instant flag. Fullscreen panels retain their width while sliding out, and wide fullscreen reopening follows the visible panel state without a delayed frame jump; glass, content styling and fullscreen-toggle behavior remain unchanged.
- Smoothed right-sidebar fullscreen entry and exit with synchronized frame/panel widths. Fullscreen folds the underlying navigation and main columns away, removing the doubled left glass rim; conversation content retains a readable width during the fold to avoid vertical text and composer-height jumps. Reduced-motion and pointer resizing remain immediate.
- Synchronized the narrow right-sidebar fullscreen button's glyph, tooltip and accessible label with its actual layout. Its effective keyboard shortcut now uses the same local toggle, so exiting fullscreen restores the shared main/sidebar width instead of collapsing the sidebar; native wide-window behavior and modal/input guards remain intact.
- Stabilized large/small menu backgrounds from their first paint: supported menus now keep their existing 5px blur, saturation, depth and rim while their local lens decodes. New surfaces are discovered before paint instead of after a 100ms delay; native motion, refraction, pointer highlights and resize debouncing remain intact.
- Separated the add menu's full-height glass rim from its native bottom scroll fade, removing the bright internal stripe. Repeated add-button activation now closes the visible command menu through the editor's existing Escape handling, preserving drafts, selection and outside dismissal.
- Kept header/composer glass attached through sidebar width transitions and atomically replaced decoded lens maps, eliminating the switch to a different blur/tint during room resizing. Pointer reflections now respond softly near the rim and fade out at their last location.
- Restored the Settings glass center by painting the translucent tint once on its blurred background layer and masking the edge gradient to the rim, instead of stacking a border-box gradient across the entire panel.
- Stabilized the Settings entrance material before and after lens decoding, keeping its blur on one background layer. Content still fades in, while entrance scaling no longer changes lens raster dimensions or triggers an unnecessary fallback.
- Kept the right sidebar beside the main content on narrow windows while the theme is active, rather than covering it automatically. Opening reserves room and closing restores it; manual fullscreen and reduced motion remain available.
- Increased Settings background blur to 48px while retaining the translucent scene tint, original modal mask, rounded rim highlights and refraction. Background details soften without making the glass opaque or blurring settings controls.

### Review evidence

- Updated DSH Store #1195 materials for the 3.3.0 runtime graph and capability boundaries, including registry artifact integrity, file inventories and the remaining Schemastery callback/provenance review limits. Author evidence does not imply Store approval.

## [3.2.2] - 2026-10-01

### Changed

- Added native-timed width transitions for right-sidebar fullscreen, splitting and closing a split. Closing expands the surviving pane through the observed dock surface so native room measurement stays current. Pointer resizing and both reduced-motion preferences remain immediate.
- Updated both README previews with the supplied current-state screenshot. After the preset transition optimization, the user reconfirmed normal state testing and real model streaming in WSL Ubuntu for the final 3.2.2 state.

### Fixed

- Reduced preset-switching work by committing palette variables in one body style update, retaining the three decoded wallpaper resources and filtering each image before its opacity crossfade, rather than blurring the changing two-layer parent. Preserved baseline restoration, unrelated inline styles, image-load fallback, stale-request guards and reduced-motion behavior.
- Kept right-sidebar guide titles visible at narrow split widths by hiding visual shortcut hints through a local container query; paired selected dock-tab fills with scene labels across native Light/Dark appearance changes.
- Gave the expanded DeepSeek HARNESS wordmark and Chat/Trajectory tabs comfortable internal padding while preserving the full logo, collapse action and active underline.
- Coordinated code banners with the morning warm sand, noon mist blue-gray and night deep blue-gray palettes, using matching dark/light labels and an inset divider even when decorative details are disabled. Contrast checks read the actual banner and label colors from the stylesheet.
- Moved composer blur to its background layer so the add menu can blur the welcome text and controls behind it, restoring readable frosted glass without filtering or clipping the menu shell.
- Restored the composer's add-menu rounded glass by leaving its internal scrolling list transparent; made the workspace picker close on its second trigger click; inset split-divider paint from both rounded ends while preserving its native drag target.
- Armed the native grid transition before right-sidebar toggles so the conversation header resizes continuously with the dock slide; retained native timing, drag/fullscreen exceptions and both reduced-motion guards.
- Applied scene glass to presented file cards and removed overlapping decorative frames from their split actions, preserving preview, menus and keyboard focus feedback.
- Painted the model selector's shared MenuSurface instead of its inner scrolling menu, restoring rounded glass in the model pane without filtering or clipping nested fixed menus.

## [3.2.1] - 2026-09-30

### Changed

- Unified the left sidebar, conversation header and docked right panes as floating rounded glass panels with wallpaper-visible outer insets and gaps. The header shares the sidebar's restrained shadow. Retained native grid tracks, resize handles, dock/fullscreen behavior and popup positioning by filtering only background pseudo-elements.
- Allowed header utilities to wrap during title editing in narrow center columns, keeping confirmation and cancellation reachable. The plugin's reduced-motion preference now also stops native frame, sidebar and right-dock transitions.

### Fixed

- Softened the left sidebar's shadow in the wallpaper gap and removed overlapping rounded highlights inside the header's split open-in-app button, retaining hover, menu-open and keyboard-focus feedback.
- Kept Settings controls readable when the native appearance changes independently of the scene; raised sidebar tooltips above conversation cards and matched both right-side guide entries to the floating sidebar radius.

## [3.2.0] - 2026-09-30

### Changed

- Updated exact DSH peer/development versions, compatibility metadata and the lockfile for DSH `0.2.0-rc.2` / Cordis `4.0.4`.
- Rechecked the installed Host/Client contracts for volatile Config, ConfigForms, slots, asset routes, session rename and the lazy-CJS loader; their used interfaces remain compatible.

### Fixed

- Kept assistant replies, reasoning, tool calls/results, process summaries and error information above high-opacity wallpaper; unified their glass tint, frosted backdrop, highlights and borders with user messages and the composer. Reply/tool/error backdrop filters stay on background pseudo-elements, without filtering or clipping the transcript scrollport or sticky code ancestors.
- Unified the workspace and Agent preset selectors above the composer. Softened sidebar controls with transparent navigation/icon actions, subtle hover feedback, and restrained glass emphasis for the new-session action and selected session; retained the composer add button's glass material and removed the opaque scroll fade strip above sidebar Settings.
- Kept the DSH 0.2 sidebar above the wallpaper at 100% opacity by styling its actual sidebar slot, including its glass surface.
- Removed full-screen filter and scale interpolation from wallpaper crossfades and backdrop-filter interpolation from Settings, while retaining opacity fades and reduced-motion behavior.
- Restored readable selected and unselected scene buttons in General Settings when the theme is off, in both DSH light and dark appearance.

## [3.1.0] - 2026-09-27

### Changed

- Adapted to DSH 0.1.7-rc.2 / Cordis 4.0.4: exposed the existing settings schema as volatile Config and switched to the shared ConfigForms service, retaining the persisted entry ID for DSH's legacy migration.
- Submitted scene selection and reset as atomic mutations, restoring accepted settings when the Host refuses a scene without letting stale refusals override newer selections.
- Pinned Schemastery to 3.18.4 and aligned DSH peers/development packages and the lockfile with the audited runtime; visual design and existing interactions are retained.

### Fixed

- Kept the latest optimistic scene selected while rapid A/B/A Host acknowledgements settle, then resumed normal Host updates after the exact request completed.
- Excluded fixed-position tooltips from message-bubble glass selectors and transitioned Settings glass colors locally, preserving reduced-motion behavior without invalidating the full UI tree.

### Documentation and tests

- Added canonical repository/homepage/bugs metadata, exact DSH release compatibility and a packaged bilingual dependency/permission/failure disclosure for DSH Store #1195. Independent supply-chain and Store fixed-Commit review remain pending.
- Added volatile Config, manifest, atomic settings and transition regression coverage and updated compatibility, architecture and maintenance documentation.

## [3.0.1] - 2026-09-20

### Fixed

- Kept native DSH composer and message-action buttons stationary on hover so the send/model controls no longer jitter and message copy remains clickable without duplicate-looking hover feedback.
- Anchored code-banner copy sizing to DSH's `data-code-block-banner` contract instead of a positional child chain.

### Documentation

- Renamed the user-facing project title to `Theme Asuka` / `主题-明日香` and recorded the completed Ubuntu/WSL2 DSH Web validation.

## [3.0.0] - 2026-09-12

### Fixed

- Replaced per-frame inherited palette interpolation with surface color transitions, retaining wallpaper crossfade/zoom and settings entrance motion while reducing scene-switch style invalidation.
- Gave morning/noon settings local high-contrast labels and explicit native select/option foregrounds and backgrounds for both light and dark scenes.

### Changed

- Adapted to DSH 0.1.5-rc.2 / Cordis 4.0.2: replaced the retired client-runtime barrel with the owning store, settings, renderer, and session APIs, and registered the Host namespace directly.
- Updated dependency pins and client graph edges while retaining all existing scene, wallpaper, glass, settings, and title-editing behavior.

### Tests and documentation

- Added real Cordis/DSH settings and route lifecycle tests, published store-engine coverage, and a built client factory import check.
- Recorded the settings shell’s immediate unmount and focus-restoration paths; entrance animation remains, with no unsupported exit animation.
- Verified an isolated Windows DSH Web Host and all three asset responses; the project baseline is also verified in a real Ubuntu/WSL2 DSH Web environment.

## [2.2.1] - 2026-09-01

### Changed

- Renamed the General Settings quick row to `Theme-Asuka` in both Chinese and English.
- Bumped the wallpaper asset revision so installed clients refresh the release assets.

### Documentation

- Replaced the README preview with the current midnight Theme-Asuka interface.
- Updated English and Chinese installation commands for v2.2.1.

## [2.2.0] - 2026-08-29

### Added

- Added a reduced-motion-aware entrance transition and a scene-tinted liquid-glass surface over a frosted wallpaper mask for the host settings dialog.
- Extended the same scene-aware glass material to the sidebar, composer, user bubbles, settings controls, menus, lightweight dialogs, and code blocks.
- Added an accessible inline session-title editor with localized save, cancel, loading, and error states.

### Fixed

- Removed the host's opaque active-composer fade that appeared as a white rectangle around the bottom input card.
- Improved code-title and control contrast across all three scene presets while retaining a translucent dark-glass code surface.
- Restored the page-background mask behind sticky code banners so their rounded top corners no longer expose the dark code surface.
- Reused the Phase-1 solid theme-base surface for the square sticky wrapper while keeping the painted banner's 10px top radii.
- Increased light-scene secondary, tertiary, caption, and dimmed text contrast across the sidebar and conversation view.

### Changed

- Increased settings-dialog transparency and brightened the sidebar glass without changing the remaining surface presets.
- Reduced the sidebar's milky overlay and rebalanced its blur toward stronger wallpaper color and neutral brightness.
- Reduced the shared composer surface opacity in both new-session and active-conversation views while preserving blur, borders, and text contrast.

### Documentation

- Updated the English and Chinese installation commands and feature summaries for v2.2.0.

## [2.1.0] - 2026-08-28

### Fixed

- Preserved the code-block title's sticky behavior at the viewport boundary while masking scrolling code behind its rounded top corners.
- Removed translucent square artifacts around the rounded title corners with scene-appropriate solid backing colors.

### Changed

- Slightly enlarged the code-block copy button for a more comfortable click target.

### Tests

- Added regression coverage for sticky-title masking, rounded title surfaces, copy-button sizing, and theme mask tokens.

## [2.0.1] - 2026-08-27

### Fixed

- Clipped layered code-block backgrounds at the outer wrapper, made the sticky banner backing opaque, and removed the inner surface's conflicting top corners without disabling sticky positioning or horizontal scrolling.

## [2.0.0] - 2026-08-27

### Changed

- Applied theme tokens only when theme-affecting settings change, while wallpaper opacity and blur now update independently.
- Coalesced range-control previews into animation frames and debounced persisted writes without changing the existing visual transitions.
- Decoded wallpapers before crossfading, preloaded likely next scenes during idle time, and added stale-request cancellation plus safe fallback behavior for failed image loads.

### Tests

- Added regression coverage for differential controller updates, range-control scheduling, wallpaper decoding, preloading, race handling, and fallback behavior.

## [1.0.1] - 2026-08-27

### Fixed

- Made the four quick scene controls independent buttons instead of one enclosed segmented control.
- Made the public wallpaper-route test independent of Fetch's forbidden-port list.

### Documentation

- Added a Theme-Asuka runtime preview to both English and Chinese READMEs.
- Updated installation and settings navigation references for v1.0.1 and `Theme-Asuka`.

## [1.0.0] - 2026-08-27

### Added

- Established the first stable release with three time-of-day scenes: morning commute, noon classroom, and Tokyo-3 night.

### Changed

- Renamed the settings entry to `Theme-Asuka`.
- Reworked scene changes to interpolate theme tokens at the document root for smoother, lower-overhead transitions.
- Standardized primary information and business accents on Asuka hair-orange tones while preserving semantic success colors.

### Fixed

- Kept the color preset synchronized with automatic wallpaper timing after restarting DSH.
- Improved daytime code-block title readability and preserved sidebar visibility at full wallpaper opacity.

[3.5.3]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.5.2...v3.5.3
[3.5.2]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.5.1...v3.5.2
[3.5.1]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.5.0...v3.5.1
[3.5.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.4.1...v3.5.0
[3.4.1]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.4.0...v3.4.1
[3.4.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.3.1...v3.4.0
[3.3.1]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.3.0...v3.3.1
[3.3.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.2.2...v3.3.0
[3.2.2]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.2.1...v3.2.2
[3.2.1]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.2.0...v3.2.1
[3.2.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.1.0...v3.2.0
[3.1.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.0.1...v3.1.0
[3.0.1]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v3.0.0...v3.0.1
[3.0.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v2.2.1...v3.0.0
[2.2.1]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v2.2.0...v2.2.1
[2.2.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v2.0.1...v2.1.0
[2.0.1]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v1.0.1...v2.0.0
[1.0.1]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/Yyyyyylor/dsh-asuka-school-theme/releases/tag/v1.0.0
