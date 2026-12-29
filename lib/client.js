window.__ModuleLoader__.load({
  id: "dsh-asuka-school-theme",
  factory(require) {
    const module = { exports: {} };
    const exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/shared/settings.ts
var ASUKA_SETTINGS_NAMESPACE_ID = "asuka-school-theme";
var ASUKA_MODES = ["off", "after-class", "tokyo3-night"];
var WALLPAPER_PERIOD_PREFERENCES = ["auto", "morning", "noon", "night"];
var DEFAULT_ASUKA_SETTINGS = Object.freeze({
  mode: "off",
  wallpaperEnabled: true,
  wallpaperPeriod: "auto",
  wallpaperOpacity: 0.12,
  wallpaperBlurPx: 0,
  decorativeDetails: true,
  reduceMotion: false
});
function isAsukaMode(value) {
  return typeof value === "string" && ASUKA_MODES.includes(value);
}
function isWallpaperPeriodPreference(value) {
  return typeof value === "string" && WALLPAPER_PERIOD_PREFERENCES.includes(value);
}
function wallpaperPeriodAt(now) {
  const hour = now.getHours();
  if (hour >= 6 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "noon";
  return "night";
}
function resolveWallpaperPeriod(preference, now = /* @__PURE__ */ new Date()) {
  return preference === "auto" ? wallpaperPeriodAt(now) : preference;
}
function resolveAsukaPresentationMode(mode, preference, period) {
  if (mode === "off" || preference !== "auto") return mode;
  return period === "night" ? "tokyo3-night" : "after-class";
}
function millisecondsUntilNextWallpaperPeriod(now = /* @__PURE__ */ new Date()) {
  const next = new Date(now);
  for (const hour of [6, 11, 17]) {
    next.setHours(hour, 0, 0, 0);
    if (next.getTime() > now.getTime()) return Math.max(1e3, next.getTime() - now.getTime());
  }
  next.setDate(next.getDate() + 1);
  next.setHours(6, 0, 0, 0);
  return Math.max(1e3, next.getTime() - now.getTime());
}
function clampOpacity(value) {
  return Math.min(1, Math.max(0, Math.round(value * 100) / 100));
}
function clampBlur(value) {
  return Math.min(20, Math.max(0, Math.round(value)));
}

// src/client/styles/foundation.ts
var FOUNDATION_STYLES = String.raw`
/* Animate painted surfaces, not inherited tokens: token interpolation invalidates
   every descendant on every frame, including code and glass backdrop layers. */
body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']),
body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) [data-slot='sidebar'] > *,
body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) [data-slot='sidebar'] > *::before,
body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) [data-composer-card]:not([data-asuka-liquid-surface]) {
  transition: background-color 520ms ease-in-out, border-color 420ms ease;
}
/* These paint colors are local to the Settings surfaces. Unlike inherited
   theme tokens, animating them does not invalidate the entire UI tree. */
@property --asuka-settings-paint-surface { syntax: '<color>'; inherits: false; initial-value: transparent; }
@property --asuka-settings-paint-flare-a { syntax: '<color>'; inherits: false; initial-value: transparent; }
@property --asuka-settings-paint-flare-b { syntax: '<color>'; inherits: false; initial-value: transparent; }
@property --asuka-settings-paint-edge { syntax: '<color>'; inherits: false; initial-value: transparent; }
@property --asuka-settings-paint-edge-soft { syntax: '<color>'; inherits: false; initial-value: transparent; }
@property --asuka-settings-paint-mask { syntax: '<color>'; inherits: false; initial-value: transparent; }
#asuka-school-wallpaper-root {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
  contain: paint;
  opacity: 0;
  transition: opacity 420ms ease;
}
#asuka-school-wallpaper-root[data-enabled='true'] { opacity: var(--asuka-wallpaper-opacity, 0.12); }
/* The Linux/Windows caption is painted by the frame below our viewport
   wallpaper. Keep its native fill visible without changing any drag rects. */
html[data-windows-titlebar] #asuka-school-wallpaper-root {
  clip-path: inset(var(--dsh-frame-chrome-top, 0px) 0 0);
}
#asuka-school-liquid-canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
  contain: strict;
}
.asuka-school-wallpaper-layer {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(90deg, var(--asuka-wallpaper-mask-start) 0%, var(--asuka-wallpaper-mask-middle) 44%, var(--asuka-wallpaper-mask-end) 72%, transparent 100%), var(--asuka-wallpaper-image);
  background-position: center, right center;
  background-size: cover, cover;
  background-repeat: no-repeat;
  opacity: 0;
  will-change: opacity;
  /* Filter each static image before compositing its opacity. Filtering the
     parent flattens both fading layers into a changing full-screen surface. */
  filter: var(--asuka-wallpaper-filter, saturate(0.88) contrast(0.98)) blur(var(--asuka-wallpaper-blur, 0px));
  transition: opacity 560ms cubic-bezier(0.22, 1, 0.36, 1);
}
.asuka-school-wallpaper-layer[data-active='true'] { opacity: 1; }
/* DSH isolates the hero's decorations and controls in their own stacking
   context. Raise that context above the wallpaper and let the image show through. */
body[data-asuka-school-theme][data-asuka-school-wallpaper='true'] [data-slot='main.conversation'] > [data-phase='hero'] {
  z-index: 2;
  background: transparent;
}
@media (prefers-reduced-motion: reduce) {
  #asuka-school-wallpaper-root,
  .asuka-school-wallpaper-layer,
  body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']),
  body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) [data-slot='sidebar'] > *,
  body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) [data-slot='sidebar'] > *::before,
  body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) [data-composer-card]:not([data-asuka-liquid-surface]) {
    transition: none;
  }
  .asuka-school-wallpaper-layer { will-change: auto; }
}`;

// src/client/host-selectors.ts
var RIGHTBAR_COLUMN = "[data-rightbar-col]";
var RIGHTBAR_FRAME = `div:has(> ${RIGHTBAR_COLUMN})`;
var RIGHTBAR_PANEL = "[data-sidebar-right-panel]";
var RIGHTBAR_MODE = "[data-sidebar-right-mode]";
var DOCK_SURFACE = `${RIGHTBAR_PANEL} [data-dockkit-surface]`;
var DOCK_PANE = `${RIGHTBAR_PANEL} [data-dockkit-host='dock'] > [data-dockkit-pane]`;
var DOCK_EMPTY = `${RIGHTBAR_PANEL} [data-dockkit-empty]`;
var COMPOSER_CARD = "[data-composer-card]";
var COMPOSER_ADD = `${COMPOSER_CARD} button[class*='_add'][aria-haspopup='listbox']:not(:disabled)`;
var COMPOSER_EDITOR = "[data-composer-input]";
var COMPOSER_COMMAND = "[data-trigger-menu] :is([role='option'][id^='dsh-slash-option-command-'], [role='status'][data-source='command'])";
var ACTIVE_COMPOSER = `[data-conversation-variant='main'][data-content-phase='active'] [data-composer-seat] ${COMPOSER_CARD}`;
var HERO_COMPOSER = `[data-phase='hero'] ${COMPOSER_CARD}`;
var SIDEBAR = "[data-slot='sidebar'] > *";
var SESSION_DOCK = "aside[data-session-panel='docked']";
var HEADER = "header:has(> [data-conversation-header-leading])";
var SETTINGS_CARD = "[role='dialog'][data-shortcut-modal='settings']";
var SETTINGS_LAYER = `div[role='presentation']:has(> [aria-hidden='true'] + ${SETTINGS_CARD})`;
var SETTINGS = `${SETTINGS_LAYER} > ${SETTINGS_CARD}`;
var PLUGINS_BAR = "[data-plugin-body] > [data-plugin-bar]";
var PLUGINS_SUBPAGE = '[data-plugin-body] > [class*="_tabPage"]';
var CONTRIBUTED_HEADING = `${PLUGINS_SUBPAGE} > [class*="_detailTop"]:has(+ [data-slot="plugins.tab"])`;
var TASK_HEADING = '[data-testid="task-manager-page"] [class*="_pageHeading"]:has(> h1)';
var PAGE_HEADING = [PLUGINS_BAR, CONTRIBUTED_HEADING, TASK_HEADING].join(",");
var PAGE_SCROLL = '[data-plugin-body], [data-testid="task-manager-page"] [class*="_pageScroll"]';
var PLUGINS_WORKSPACE = '[data-plugin-body] > [class*="_myWorkspace"]';
var PLUGINS_DETAIL = `${PLUGINS_WORKSPACE} > [class*="_detailPane"]`;
var PLUGINS_CONTENT = `${PLUGINS_DETAIL} > [class*="_content"]`;
var PLUGINS_SEARCH_HEADER = `${PLUGINS_WORKSPACE} nav[data-mobile] > [class*="_searchHeader"]`;
var PLUGINS_MOBILE_BAR = `${PLUGINS_DETAIL} > [class*="_mobileBar"]`;

// src/client/styles/tokens.ts
var TOKENS_STYLES = String.raw`
body[data-asuka-school-theme] {
  --asuka-glass-surface-soft: rgb(242 247 249 / 0.22);
  --asuka-glass-surface-medium: rgb(233 241 245 / 0.38);
  --asuka-glass-surface-strong: rgb(226 236 242 / 0.56);
  --asuka-composer-glass-surface: color-mix(in srgb, var(--asuka-glass-surface-strong) 72%, transparent);
  --asuka-crystal-tint: 230 242 248;
  --asuka-crystal-brightness: 1.16;
  --asuka-reading-surface: rgb(var(--asuka-crystal-tint) / 0.55);
  --asuka-reading-surface-soft: rgb(var(--asuka-crystal-tint) / 0.44);
  --asuka-prompt-surface: rgb(var(--asuka-crystal-tint) / 0.64);
  --asuka-crystal-bevel: inset 0 1px 1px var(--asuka-glass-highlight),
    inset 1px 0 1px var(--asuka-glass-edge-soft), inset 0 -1px 1px var(--asuka-glass-edge),
    inset -1px 0 1px var(--asuka-glass-edge-soft);
  --asuka-overlay-fill: color-mix(in srgb, var(--asuka-settings-glass-fallback) 72%, transparent);
  --asuka-overlay-control: rgb(var(--asuka-crystal-tint) / 0.22);
  --asuka-overlay-hover: rgb(var(--asuka-crystal-tint) / 0.46);
  --asuka-overlay-active: color-mix(in srgb, var(--dsw-alias-brand-primary) 17%, var(--asuka-overlay-hover));
  --asuka-glass-code-surface: rgb(22 32 43 / 0.86);
  --asuka-glass-code-banner: #AABCC6;
  --asuka-code-banner-label: #24313D;
  --asuka-code-banner-muted: #30404D;
  --asuka-code-banner-edge: rgb(36 49 61 / 0.2);
  --asuka-sidebar-glass-surface: rgb(202 222 233 / 0.32);
  --asuka-glass-highlight: rgb(255 255 255 / 0.62);
  --asuka-glass-edge: rgb(255 255 255 / 0.52);
  --asuka-glass-edge-soft: rgb(187 223 244 / 0.18);
  --asuka-glass-shadow: rgb(7 24 39 / 0.28);
  --asuka-glass-sheen: linear-gradient(145deg, rgb(255 255 255 / 0.18), transparent 38%, rgb(165 222 255 / 0.07) 72%, rgb(255 255 255 / 0.1));
  --asuka-glass-blur: 20px;
  --asuka-glass-saturate: 1.55;
  --asuka-glass-brightness: 1.04;
  --asuka-settings-mask: rgb(31 46 58 / 0.16);
  --asuka-settings-mask-brightness: 0.92;
  --asuka-settings-glass-blur: 48px;
  --asuka-settings-glass-surface: color-mix(in srgb, var(--asuka-glass-surface-strong) 78%, transparent);
  --asuka-settings-glass-layer-1: color-mix(in srgb, var(--asuka-glass-surface-soft) 78%, transparent);
  --asuka-settings-glass-layer-2: color-mix(in srgb, var(--asuka-glass-surface-medium) 78%, transparent);
  --asuka-settings-glass-layer-3: color-mix(in srgb, var(--asuka-glass-surface-strong) 58%, transparent);
  --asuka-settings-glass-highlight: var(--asuka-glass-highlight);
  --asuka-settings-glass-edge: color-mix(in srgb, var(--asuka-glass-edge) 82%, white);
  --asuka-settings-glass-edge-soft: var(--asuka-glass-edge-soft);
  --asuka-settings-glass-flare-a: rgb(165 222 255 / 0.2);
  --asuka-settings-glass-flare-b: rgb(255 171 195 / 0.14);
  --asuka-settings-glass-shadow: rgb(7 24 39 / 0.4);
  --asuka-settings-glass-fallback: rgb(231 238 242 / 0.96);
  --asuka-settings-glass-brightness: 1.06;
}
/* Match presentationPalette: only light mode distinguishes morning from noon. */
body[data-asuka-school-theme='light'][data-asuka-school-scene='morning'] {
  --asuka-crystal-tint: 255 244 233;
  --asuka-glass-surface-soft: rgb(255 244 234 / 0.24);
  --asuka-glass-surface-medium: rgb(252 234 219 / 0.4);
  --asuka-glass-surface-strong: rgb(248 226 208 / 0.58);
  --asuka-glass-code-surface: rgb(34 30 34 / 0.88);
  --asuka-glass-code-banner: #C4AA91;
  --asuka-sidebar-glass-surface: rgb(245 219 198 / 0.34);
  --asuka-glass-edge: rgb(255 248 236 / 0.56);
  --asuka-glass-edge-soft: rgb(255 201 169 / 0.22);
  --asuka-glass-shadow: rgb(69 39 27 / 0.26);
  --asuka-glass-sheen: linear-gradient(145deg, rgb(255 255 255 / 0.2), transparent 38%, rgb(224 99 105 / 0.06) 72%, rgb(255 244 230 / 0.12));
  --asuka-settings-mask: rgb(82 52 35 / 0.12);
  --asuka-settings-mask-brightness: 0.96;
  --asuka-settings-glass-flare-a: rgb(255 247 229 / 0.3);
  --asuka-settings-glass-flare-b: rgb(224 99 105 / 0.14);
  --asuka-settings-glass-fallback: rgb(248 232 218 / 0.96);
}
body[data-asuka-school-theme='dark'] {
  --asuka-crystal-tint: 20 39 61;
  --asuka-crystal-brightness: 0.92;
  --asuka-overlay-control: rgb(200 225 247 / 0.08);
  --asuka-overlay-hover: rgb(200 225 247 / 0.16);
  --asuka-glass-surface-soft: rgb(25 48 69 / 0.24);
  --asuka-glass-surface-medium: rgb(20 42 64 / 0.38);
  --asuka-glass-surface-strong: rgb(18 37 58 / 0.5);
  --asuka-glass-code-surface: rgb(7 18 31 / 0.86);
  --asuka-glass-code-banner: #293846;
  --asuka-code-banner-label: #F5F8FA;
  --asuka-code-banner-muted: #C2CFD8;
  --asuka-code-banner-edge: rgb(215 232 242 / 0.24);
  --asuka-sidebar-glass-surface: rgb(19 42 63 / 0.48);
  --asuka-glass-highlight: rgb(255 255 255 / 0.3);
  --asuka-glass-edge: rgb(224 245 255 / 0.38);
  --asuka-glass-edge-soft: rgb(89 190 255 / 0.18);
  --asuka-glass-shadow: rgb(0 5 16 / 0.56);
  --asuka-glass-sheen: linear-gradient(145deg, rgb(255 255 255 / 0.1), transparent 38%, rgb(69 189 255 / 0.08) 70%, rgb(255 126 177 / 0.07));
  --asuka-glass-brightness: 1;
  --asuka-settings-mask: rgb(2 10 22 / 0.34);
  --asuka-settings-mask-brightness: 0.74;
  --asuka-settings-glass-flare-a: rgb(69 189 255 / 0.24);
  --asuka-settings-glass-flare-b: rgb(255 126 177 / 0.16);
  --asuka-settings-glass-shadow: rgb(0 5 16 / 0.64);
  --asuka-settings-glass-fallback: rgb(24 39 56 / 0.97);
  --asuka-settings-glass-brightness: 1;
}
/* Opposite-brightness wallpapers can overwhelm the normal translucent fill
   at full opacity. Keep the text-bearing surfaces on the palette side. */
body[data-asuka-school-theme='light'][data-asuka-school-scene='night'],
body[data-asuka-school-theme='dark']:is([data-asuka-school-scene='morning'], [data-asuka-school-scene='noon']) {
  --asuka-settings-glass-surface: color-mix(in srgb, var(--asuka-settings-glass-fallback) 92%, transparent);
  --asuka-sidebar-glass-surface: rgb(var(--asuka-crystal-tint) / 0.78);
  --asuka-composer-glass-surface: rgb(var(--asuka-crystal-tint) / 0.8);
  --asuka-reading-surface: rgb(var(--asuka-crystal-tint) / 0.78);
  --asuka-reading-surface-soft: rgb(var(--asuka-crystal-tint) / 0.74);
  --asuka-prompt-surface: rgb(var(--asuka-crystal-tint) / 0.8);
}
/* Settings use immediate, local text colors so a scene change never leaves
   dark-mode labels on the new light glass. Native option popups need an opaque pair. */
body[data-asuka-school-theme='light'] ${SETTINGS} {
  color-scheme: light;
  --dsw-alias-label-primary: #202D38;
  --dsw-alias-label-primary-bluish: #202D38;
  --dsw-alias-label-secondary: #293B48;
  --dsw-alias-label-tertiary: #304452;
  --dsw-alias-label-caption: #304452;
  --dsw-alias-label-dimmed: #3A4D5A;
  --asuka-settings-control-bg: #F1F4F5;
  --asuka-settings-control-text: #202D38;
  color: var(--dsw-alias-label-primary);
}
body[data-asuka-school-theme='dark'] ${SETTINGS} {
  color-scheme: dark;
  --asuka-settings-control-bg: #182738;
  --asuka-settings-control-text: #F4F0E9;
}`;

// src/client/styles/pages.ts
var PAGES_STYLES = String.raw`
/* Plugins and Automation render in the flex mainPanel, not in
   main.conversation. Raise the whole page, including static list children.
   Only the paint layer filters the wallpaper; keep native scroll/portal roots. */
body[data-asuka-school-theme] [data-global-panel] {
  position: relative;
  z-index: 2;
  margin: var(--asuka-floating-gap);
  border-radius: var(--asuka-floating-radius);
  box-shadow: inset 0 0 0 1px var(--asuka-glass-edge), 0 4px 16px var(--asuka-glass-shadow);
}
body[data-asuka-school-theme] :is([data-global-panel], ${PAGE_HEADING}, ${PAGE_SCROLL}),
body[data-asuka-school-theme] [data-global-panel] :is([data-plugin-panel], [data-testid='task-manager-page']) {
  corner-shape: round;
}
body[data-asuka-school-theme] [data-global-panel]::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
  corner-shape: inherit;
  background: var(--asuka-glass-sheen), color-mix(in srgb, var(--asuka-settings-glass-fallback) 80%, transparent);
  backdrop-filter: blur(38px) saturate(1.12);
}
body[data-asuka-school-theme] [data-global-panel] :is([data-plugin-panel], [data-testid='task-manager-page']) {
  border-radius: var(--asuka-floating-radius);
  background: transparent;
}
body[data-asuka-school-theme] [data-plugin-body] {
  border-radius: inherit;
}
/* The sticky workspace bar itself paints the background in DSH. Keep its
   positioning and divider geometry and put CSS frost on its paint layer only. */
body[data-asuka-school-theme] ${PLUGINS_BAR} {
  background: transparent;
  border-bottom-color: var(--asuka-page-edge);
  border-radius: var(--asuka-floating-radius) var(--asuka-floating-radius) 0 0;
}
body[data-asuka-school-theme] ${PLUGINS_BAR}::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
  corner-shape: inherit;
  background: var(--asuka-glass-sheen), var(--asuka-settings-glass-fallback);
  backdrop-filter: blur(38px);
}
body[data-asuka-school-theme] ${CONTRIBUTED_HEADING} {
  padding-block: calc(16px + var(--dsh-frame-top-clearance, 0px)) 16px;
}
body[data-asuka-school-theme] ${TASK_HEADING} {
  padding-block: 16px;
}
body[data-asuka-school-theme] ${PLUGINS_BAR} + * {
  margin-block-start: var(--asuka-floating-gap);
}
body[data-asuka-school-theme] ${PLUGINS_WORKSPACE} {
  --mine-top-offset: calc(var(--plugin-header-compact-height) + 1px + var(--asuka-floating-gap));
}
body[data-asuka-school-theme] :is(${PLUGINS_MOBILE_BAR}, ${PLUGINS_SEARCH_HEADER}) {
  background: var(--asuka-glass-sheen), var(--asuka-settings-glass-fallback);
}
body[data-asuka-school-theme] ${PLUGINS_MOBILE_BAR} {
  border-radius: var(--asuka-floating-radius) var(--asuka-floating-radius) 0 0;
}
/* Pins the ordinary headings to the native scrollport once their glass is
   ready. Their resting box is already sized, so marking them cannot shift it. */
body[data-asuka-liquid-engine='webgl'] [data-global-panel]:has([data-asuka-liquid-surface='webgl']:is([data-plugin-body], [class*='_pageScroll'])) {
  box-shadow: none;
}
body[data-asuka-liquid-engine='webgl'] [data-global-panel]:has([data-asuka-liquid-surface='webgl']:is([data-plugin-body], [class*='_pageScroll']))::before,
body[data-asuka-liquid-engine='webgl'] ${PLUGINS_BAR}[data-asuka-liquid-surface='webgl']::before {
  content: none;
}
body[data-asuka-liquid-engine='webgl'] [data-global-panel] [data-asuka-liquid-surface] {
  border-radius: var(--asuka-floating-radius);
}
body[data-asuka-liquid-engine='webgl'] ${PLUGINS_BAR}[data-asuka-liquid-surface='webgl'] {
  border-bottom-color: transparent;
}
body[data-asuka-liquid-engine='webgl'] :is(${TASK_HEADING}, ${CONTRIBUTED_HEADING})[data-asuka-liquid-surface='webgl'] {
  position: sticky;
  top: 0;
  z-index: 2;
}
body[data-asuka-liquid-engine='webgl'] [data-global-panel] [style*='--asuka-page-clip:'] {
  clip-path: inset(var(--asuka-page-clip) -12px -12px);
}
body[data-asuka-school-theme] [data-plugin-panel] :is(
  [data-plugin-package], [data-plugin-item], [data-market-entry], [data-plugin-row], [data-market-version],
  [data-plugin-detail], [data-plugin-item-detail], [data-plugin-row-detail], [data-plugin-section-detail], [data-market-detail],
  [role='tablist']:not([data-plugin-bar] *), :has(> input:is([type='search'], [role='searchbox']))
):not([data-plugin-scroll-list] *),
body[data-asuka-school-theme] [data-testid='task-manager-page'] :is(
  [data-testid='schedule-recommendations'] > ul > li, [role='group']:has(> [aria-pressed]), :has(> input[type='search'])
) {
  background-color: var(--asuka-page-card);
  box-shadow: inset 0 0 0 1px var(--asuka-page-edge);
  border-radius: var(--dsw-radius-lg);
}
body[data-asuka-school-theme] [data-plugin-panel] :is([data-plugin-detail], [data-plugin-item-detail], [data-plugin-row-detail], [data-plugin-section-detail], [data-market-detail]) {
  box-sizing: border-box;
  padding: 16px clamp(12px, 2vw, 24px);
}
body[data-asuka-school-theme] [data-plugin-panel] :is([data-plugin-package], [data-plugin-item], [data-market-entry]):not([data-plugin-scroll-list] *):is(:hover, :focus-within, [data-plugin-highlight]) {
  background-color: var(--asuka-settings-glass-fallback);
}
body[data-asuka-school-theme] [data-plugin-panel] [data-tone='info'] {
  color: color-mix(in srgb, var(--dsw-alias-label-primary) 78%, var(--dsw-alias-state-business-primary));
}`;

// src/client/styles/session-panel.ts
var WEBGL_SESSION_PANEL = "aside[data-session-panel='docked'][data-asuka-liquid-surface='webgl']";
var SESSION_PANEL_STYLES = String.raw`
/* The pinned Session panel uses the chat gutter and can become an overlay.
   Its absolute offset, scrollbar gutter and motion lifecycle belong to DSH. */
body[data-asuka-school-theme] aside[data-session-panel] {
  z-index: 3;
  border-radius: var(--asuka-floating-radius);
  background: var(--asuka-glass-sheen), color-mix(in srgb, var(--asuka-settings-glass-fallback) 94%, transparent);
  box-shadow: inset 0 0 0 1px var(--asuka-page-edge), 0 4px 14px var(--asuka-glass-shadow);
}
body[data-asuka-school-theme] aside[data-session-panel='docked'] {
  corner-shape: round;
}
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] ${WEBGL_SESSION_PANEL} {
  background: transparent;
  box-shadow: none;
}
/* The host uses a high-specificity nth-child selector for static separators.
   Keep its separate reordering indicator and focus outlines. */
body[data-asuka-school-theme] aside[data-session-panel] > [data-session-panel-section] {
  border-top: 0 !important;
  margin-block-end: 3px;
}
body[data-asuka-school-theme] aside[data-session-panel] [data-section-collapse] > span {
  color: var(--dsw-alias-label-primary);
  font-weight: 650;
}
body[data-asuka-school-theme] aside[data-session-panel] :is([data-activity-time], [data-row-part='detail']) {
  color: var(--dsw-alias-label-secondary);
  font-weight: 500;
}
body[data-asuka-school-theme='light'] aside[data-session-panel] [data-activity-icon='attention'] {
  color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 62%, var(--dsw-alias-label-primary));
}
body[data-asuka-school-theme='light'] aside[data-session-panel] [data-activity-icon='done'] {
  color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 68%, var(--dsw-alias-label-primary));
}
body[data-asuka-school-theme='light'] aside[data-session-panel] [data-activity-icon='failed'] {
  color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 70%, var(--dsw-alias-label-primary));
}
/* The native reserve is binary at the 1px probe threshold. While AppFrame
   moves, spend only the remaining free width rather than dropping ~300px of
   end padding in one frame. Leave the probe, pin and manual exit untouched. */
@supports (opacity: calc(1px / 1px)) {
  body[data-asuka-school-theme] [data-phase='active']:has([data-conversation-variant='main']) {
    container-type: inline-size;
  }
  /* Resolve the adaptive width from the same layout pass as AppFrame.
     Waiting for DSH's width observer lets a narrow card move toward the
     center, then reverse when its max-width catches up to the column. */
  body[data-asuka-school-theme] [data-conversation-variant='main'][data-content-phase='active'] {
    --dsh-chat-content-width-resolved: var(--dsh-chat-user-width, clamp(680px, 64cqw, 880px));
  }
  body[data-asuka-liquid-engine='webgl'] [data-conversation-content][data-asuka-docked-chat][data-conversation-variant='main'][data-session-panel-reserve] {
    --asuka-gutter: calc(100cqw - 2px - var(--dsh-scrollbar-width, 5px) - var(--dsh-chat-content-width-resolved));
    --asuka-free: calc(var(--asuka-gutter) - var(--dsh-composer-side-clearance) - 16px);
    --asuka-travel: max(0px, 100cqw - var(--asuka-pushed-width));
    --asuka-shortfall: max(0px, var(--dsh-chat-end-reserve) - var(--asuka-free));
    --asuka-release: calc(1 - var(--asuka-shortfall) / max(1px, var(--asuka-travel) + var(--asuka-shortfall)));
    --dsh-chat-end-inset-resolved: max(0px, min(var(--asuka-free), max(var(--asuka-travel), var(--asuka-free) * var(--asuka-release)),
      2 * var(--dsh-chat-end-reserve) - var(--asuka-gutter)));
  }
  body[data-asuka-liquid-engine='webgl'] [data-animating]:has(> [data-rightbar-col])
  aside[data-session-panel='docked']:not([data-session-panel-motion]) {
    opacity: clamp(0, (100cqw - var(--dsh-chat-content-width) - var(--dsh-composer-side-clearance) - 16px
      - var(--panel-edge) - var(--panel-clear) - var(--panel-min-width)) / 26px, 1);
  }
}
body[data-asuka-school-theme] aside[data-session-panel='overlay'] {
  background-color: var(--asuka-overlay-fill);
  -webkit-backdrop-filter: blur(22px) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(22px) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
}
body[data-asuka-school-theme] aside[data-session-panel='docked']:not([data-asuka-liquid-surface='webgl']) {
  -webkit-backdrop-filter: blur(26px);
  backdrop-filter: blur(26px);
}
/* React can remount a fitting aside after the renderer's frame. Reserve its
   layout but present text and glass together on the first successful draw. */
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] aside[data-session-panel='docked']:not([data-asuka-liquid-surface='webgl']) {
  visibility: hidden;
  backdrop-filter: none;
}`;

// src/client/styles/settings.ts
var SETTINGS_STYLES = String.raw`
/* Settings cards, provider editors, plugin configuration and installation
   use different aliases. Scope the shared palette to their actual roots. */
body[data-asuka-school-theme] :is(
  :where(${SETTINGS}),
  [data-global-panel],
  [role='dialog'][class*='_installDialog']
) {
  --dsw-alias-settings-card-fill: var(--asuka-glass-surface-medium);
  --dsw-alias-settings-card-stroke: var(--asuka-glass-edge);
  --dsw-alias-bg-base: var(--asuka-glass-surface-strong);
  --dsw-alias-bg-overlay: var(--asuka-settings-glass-fallback);
  --dsw-alias-bg-module-platform: var(--asuka-settings-glass-layer-3);
  --dsw-alias-bg-layer-1: var(--asuka-settings-glass-layer-1);
  --dsw-alias-bg-layer-2: var(--asuka-settings-glass-layer-2);
  --dsw-alias-bg-layer-3: var(--asuka-settings-glass-layer-3);
  --dsw-alias-button-elevated-fill: var(--asuka-glass-surface-medium);
  --dsw-alias-button-floating-fill: var(--asuka-glass-surface-strong);
  --dsw-specific-input-major: var(--asuka-glass-surface-medium);
  --dsw-alias-appearance-selected-fill: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--asuka-glass-surface-strong));
  --dsw-alias-appearance-selected-border: var(--dsw-alias-brand-primary);
  --dsw-alias-state-warn-tertiary: color-mix(in srgb, var(--dsw-alias-state-warn-secondary) 65%, var(--asuka-glass-surface-medium));
  --dsw-alias-label-tertiary: var(--asuka-page-muted, var(--dsw-alias-label-secondary));
}
/* Solid tags use layer-3 as ink, so never give that text a translucent fill. */
body[data-asuka-school-theme] :is([data-agent-preset-id], [data-global-panel]) [data-tone='solid'] {
  color: var(--dsw-alias-label-primary-inverted);
}
body[data-asuka-school-theme='light'] :is([data-global-panel], [role='dialog'][class*='_installDialog']) {
  --dsw-alias-label-primary: #202D38;
  --dsw-alias-label-secondary: #293B48;
  --asuka-page-muted: #304452;
  --asuka-page-card: rgb(255 255 255 / 0.68);
}
body[data-asuka-school-theme='light'] aside[data-session-panel] {
  --dsw-alias-label-primary: #111B24;
  --dsw-alias-label-secondary: #293B48;
  --asuka-page-muted: #304452;
}
body[data-asuka-school-theme='dark'] :is([data-global-panel], aside[data-session-panel], [role='dialog'][class*='_installDialog']) {
  --dsw-alias-label-primary: #F4F0E9;
  --dsw-alias-label-secondary: #D6E1E8;
  --asuka-page-muted: #B4C5D0;
  --asuka-page-card: rgb(34 53 73 / 0.82);
}
body[data-asuka-school-theme] :is([data-global-panel], aside[data-session-panel], [role='dialog'][class*='_installDialog']) {
  --dsw-alias-label-primary-bluish: var(--dsw-alias-label-primary);
  --dsw-alias-label-tertiary: var(--asuka-page-muted);
  --dsw-alias-label-caption: var(--dsw-alias-label-tertiary);
  --dsw-alias-label-dimmed: var(--dsw-alias-label-tertiary);
  --asuka-page-edge: color-mix(in srgb, var(--dsw-alias-label-primary) 17%, transparent);
  --dsw-alias-settings-card-fill: var(--asuka-page-card);
  --dsw-specific-input-major: var(--asuka-page-card);
  color: var(--dsw-alias-label-primary);
}
body[data-asuka-school-theme] ${SETTINGS} select {
  color: var(--asuka-settings-control-text);
  background-color: var(--asuka-glass-surface-medium);
}
body[data-asuka-school-theme] ${SETTINGS} select option {
  color: var(--asuka-settings-control-text);
  background-color: var(--asuka-settings-control-bg);
}
/* The settings host mounts synchronously and unmounts immediately on close, so only entrance motion is safe here. */
body[data-asuka-school-theme] ${SETTINGS_LAYER} > [aria-hidden='true'] {
  --asuka-settings-paint-mask: var(--asuka-settings-mask);
  background: linear-gradient(145deg, var(--asuka-settings-paint-mask), rgb(0 0 0 / 0.06));
  -webkit-backdrop-filter: blur(2px) saturate(1.15) brightness(var(--asuka-settings-mask-brightness));
  backdrop-filter: blur(2px) saturate(1.15) brightness(var(--asuka-settings-mask-brightness));
  animation: asuka-settings-mask-enter 200ms ease-out both;
}
body[data-asuka-school-theme] ${SETTINGS} {
  --dsw-specific-sidebar-nav-item-hover: var(--asuka-settings-glass-layer-2);
  --dsw-specific-sidebar-nav-item-active: var(--asuka-settings-glass-layer-3);
  isolation: isolate;
  border: 1px solid transparent;
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow:
    inset 0 1px 0 var(--asuka-settings-glass-highlight),
    inset 1px 0 0 var(--asuka-settings-glass-edge-soft),
    inset -1px 0 0 rgb(255 255 255 / 0.07),
    inset 0 -1px 0 rgb(3 15 27 / 0.12),
    0 4px 18px rgb(0 10 22 / 0.2),
    0 30px 96px var(--asuka-settings-glass-shadow);
  animation: asuka-settings-panel-enter 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) ${SETTINGS_LAYER} > :is([aria-hidden='true'], ${SETTINGS_CARD}),
body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) ${SETTINGS}::before,
body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) ${SETTINGS}::after {
  transition:
    --asuka-settings-paint-surface 560ms ease-in-out,
    --asuka-settings-paint-flare-a 560ms ease-in-out,
    --asuka-settings-paint-flare-b 560ms ease-in-out,
    --asuka-settings-paint-edge 560ms ease-in-out,
    --asuka-settings-paint-edge-soft 560ms ease-in-out,
    --asuka-settings-paint-mask 560ms ease-in-out,
    --asuka-liquid-light-x 140ms ease-out,
    --asuka-liquid-light-y 140ms ease-out,
    --asuka-liquid-light-strength 180ms ease-out,
    background-color 560ms ease-in-out;
}
body[data-asuka-school-theme] ${SETTINGS}::before {
  --asuka-settings-paint-surface: var(--asuka-settings-glass-surface);
  --asuka-settings-paint-flare-a: var(--asuka-settings-glass-flare-a);
  --asuka-settings-paint-flare-b: var(--asuka-settings-glass-flare-b);
  content: '';
  position: absolute;
  inset: 1px;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  /* Keep the same painted layer before and after asynchronous lens decoding. */
  -webkit-backdrop-filter: blur(var(--asuka-settings-glass-blur)) var(--asuka-liquid-filter, blur(0px)) saturate(1.4) brightness(var(--asuka-settings-glass-brightness));
  backdrop-filter: blur(var(--asuka-settings-glass-blur)) var(--asuka-liquid-filter, blur(0px)) saturate(1.4) brightness(var(--asuka-settings-glass-brightness));
  background:
    linear-gradient(105deg, transparent 18%, rgb(255 255 255 / 0.08) 46%, transparent 70%),
    radial-gradient(70% 18% at 50% 0%, var(--asuka-settings-glass-highlight), transparent 100%),
    radial-gradient(100% 54% at 8% 0%, var(--asuka-settings-paint-flare-a), transparent 58%),
    radial-gradient(90% 72% at 100% 100%, var(--asuka-settings-paint-flare-b), transparent 64%),
    linear-gradient(145deg, var(--asuka-settings-paint-surface), color-mix(in srgb, var(--asuka-settings-paint-surface) 78%, transparent));
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.055);
}
/* A border-box background also paints beneath the entire translucent center.
   Mask the edge gradient to a rim instead of adding a second panel-wide tint. */
body[data-asuka-school-theme] ${SETTINGS}::after {
  --asuka-settings-paint-edge: var(--asuka-settings-glass-edge);
  --asuka-settings-paint-edge-soft: var(--asuka-settings-glass-edge-soft);
  --asuka-settings-paint-flare-b: var(--asuka-settings-glass-flare-b);
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 2px;
  pointer-events: none;
  background:
    radial-gradient(circle 110px at var(--asuka-liquid-light-x) var(--asuka-liquid-light-y), color-mix(in srgb, var(--asuka-settings-glass-highlight) calc(var(--asuka-liquid-light-strength) * 100%), transparent), transparent 100%),
    linear-gradient(135deg, var(--asuka-settings-paint-edge), var(--asuka-settings-paint-edge-soft) 34%, var(--asuka-settings-paint-flare-b) 70%, var(--asuka-settings-paint-edge));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}
/* Match the decoded rim even if Settings' first map is still decoding. */
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] ${SETTINGS}::after { opacity: 0.82; }
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'][data-asuka-school-details='false'] ${SETTINGS}::after { opacity: 0.38; }
@keyframes asuka-settings-mask-enter {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes asuka-settings-panel-enter {
  from { transform: translateY(10px) scale(0.98); }
  to { transform: none; }
}
/* Opacity on the dialog makes it a Backdrop Root and prevents its painted
   child from sampling the page until the fade ends. Fade only its content. */
body[data-asuka-school-theme] ${SETTINGS} > * {
  animation: asuka-settings-mask-enter 240ms ease-out both;
}
@media (prefers-reduced-motion: reduce) {
  body[data-asuka-school-theme] ${SETTINGS} > * { animation: none; }
}
@media (prefers-reduced-motion: reduce) {
  body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) ${SETTINGS_LAYER} > :is([aria-hidden='true'], ${SETTINGS_CARD}),
  body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) ${SETTINGS}::before,
  body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) ${SETTINGS}::after {
    animation: none;
    transition: none;
  }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  body[data-asuka-school-theme] ${SETTINGS} {
    background: var(--asuka-settings-glass-fallback);
  }
}`;

// src/client/styles/menus.ts
var MENUS_STYLES = String.raw`
/* Stable DSH surfaces share one restrained material; strength changes with information density. */
body[data-asuka-school-theme] :is([data-composer-card], [role='menu']:not([data-menu-material], [data-menu-material] *), [role='listbox']:not([data-menu-material], [data-menu-material] *), [role='dialog']:not([aria-modal='true'])) {
  border: 1px solid var(--asuka-glass-edge);
  background-color: var(--asuka-glass-surface-medium);
  background-image: var(--asuka-glass-sheen);
  box-shadow:
    inset 0 1px 0 var(--asuka-glass-highlight),
    inset 0 0 0 1px rgb(255 255 255 / 0.04),
    0 12px 36px var(--asuka-glass-shadow);
}
body[data-asuka-school-theme] :is([role='menu']:not([data-menu-material], [data-menu-material] *), [role='listbox']:not([data-menu-material], [data-menu-material] *), [role='dialog']:not([aria-modal='true'])) {
  --dsw-alias-interactive-bg-hover: var(--asuka-overlay-hover);
  --dsw-alias-interactive-bg-active: var(--asuka-overlay-active);
  background-color: var(--asuka-overlay-fill);
  -webkit-backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
  box-shadow: var(--asuka-crystal-bevel), 0 12px 36px var(--asuka-glass-shadow);
}
/* ModelSelect changes its shell from menu to group in the model pane. Paint
   MenuSurface, never its inner scrolling menu. Keep nested fixed menus free of
   a filtered/clipped ancestor; the native material layer inherits its radius.
   MenuSurface surface/backdrop/rim rules live in liquid-glass-styles.ts. */
/* Drive one entrance per MenuSurface mount, including portaled/nested menus.
   Keep opacity/transform off the shell and content wrappers: either can change
   backdrop sampling or the containing block of a fixed submenu. Only labels
   and icons move; native hit targets, placement and glass paint stay stable.
   DSH removes these menus immediately on close, without an exit lifecycle. */
@property --asuka-menu-progress { syntax: '<number>'; inherits: true; initial-value: 1; }
body[data-asuka-school-theme] [data-menu-material='translucent'] {
  --asuka-menu-progress: 1;
  animation: asuka-menu-content-enter 180ms cubic-bezier(0.16, 1, 0.3, 1);
}
body[data-asuka-school-theme] [data-menu-material='translucent'] button > :is(span, svg):not(:has([data-menu-material])),
body[data-asuka-school-theme] [data-menu-material='translucent'] [data-menu-group-heading] {
  opacity: var(--asuka-menu-progress);
  translate: 0 calc((1 - var(--asuka-menu-progress)) * 4px);
}
@keyframes asuka-menu-content-enter {
  from { --asuka-menu-progress: 0; }
  to { --asuka-menu-progress: 1; }
}
@media (prefers-reduced-motion: reduce) {
  body[data-asuka-school-theme] [data-menu-material='translucent'] { animation: none; }
}
/* Presented deliverables use static neutral fills in DSH. Their native preview
   hit target, portal actions and clipping stay intact; only the paint changes. */
body[data-asuka-school-theme] [data-presented-file] {
  border-color: var(--asuka-glass-edge);
  background-color: var(--asuka-glass-surface-medium);
  background-image: var(--asuka-glass-sheen);
  box-shadow: inset 0 1px 0 var(--asuka-glass-highlight), 0 8px 24px var(--asuka-glass-shadow);
}
body[data-asuka-school-theme] [data-presented-file]::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  -webkit-backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
}
body[data-asuka-school-theme] [data-presented-file]:hover {
  background-color: var(--asuka-glass-surface-strong);
}`;

// src/client/styles/composer.ts
var COMPOSER_STYLES = String.raw`
body[data-asuka-school-theme] [data-composer-card] {
  /* The shader uses circular corners. Keep its CSS backing and fallback on
     the same contour without borrowing the host's superellipse radius scale. */
  border-radius: calc(var(--dsw-radius-panel) / var(--dsw-corner-radius-scale, 1));
  corner-shape: round;
  background-color: var(--asuka-composer-glass-surface);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
/* The add menu extends outside this card. A filter on the card creates a
   backdrop root that excludes the welcome text behind the menu. Blur only the
   card's background so MenuSurface can sample the actual page behind it. */
body[data-asuka-school-theme] [data-composer-card]::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  corner-shape: inherit;
  pointer-events: none;
  -webkit-backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
}
body[data-asuka-school-theme] [data-composer-card] {
  position: relative;
  z-index: 2;
}`;

// src/client/styles/conversation.ts
var USER_BUBBLE = "[data-chat-flow-kind]:is([data-chat-flow-kind='user'], [data-chat-flow-kind='steering'], [data-chat-flow-kind='question-reply']) [class*='_bubble']:not([class*='_bubbleWidth'], [role='tooltip'])";
var CONVERSATION_STYLES = String.raw`
/* The chat flow slot is display: contents in rc.5. Raise the actual message
   boxes above the wallpaper while keeping the native scrollport and handles. */
body[data-asuka-school-theme] [data-chat-flow] > *,
body[data-asuka-school-theme] [data-chat-flow] > [data-slot='conversation.chat.flow'] > [data-chat-flow-key] {
  position: relative;
  z-index: 2;
}
/* DSH paints the quote rail with a separate alias. Pair it with the readable
   secondary ink of the local glass palette rather than the native gray rail. */
body[data-asuka-school-theme] [data-chat-flow] blockquote {
  --dsw-alias-markdown-quote-bar: color-mix(in srgb, var(--dsw-alias-label-secondary) 70%, transparent);
}
/* Paint inside the moving transcript, independently of the viewport renderer.
   A filtered sibling paint layer leaves code and popovers outside its backdrop root. */
body[data-asuka-school-theme] :is(${USER_BUBBLE}, [data-chat-flow-kind]:is(
  [data-chat-flow-kind='assistant-step'],
  [data-chat-flow-kind='tool-call'],
  [data-chat-flow-kind='tool-result'],
  [data-chat-flow-kind='turn-error'],
  [data-chat-flow-kind='turn-max-tokens']
) > [data-slot='conversation.chat.node'] > :not(:empty), [data-chat-flow] :is([data-turn-process], [data-process-activity])) {
  --dsw-alias-label-tertiary: var(--dsw-alias-label-secondary);
  --dsw-alias-label-caption: var(--dsw-alias-label-secondary);
  position: relative;
  z-index: 0;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  border: 1px solid var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme] [data-chat-flow-kind]:is(
  [data-chat-flow-kind='assistant-step'],
  [data-chat-flow-kind='tool-call'],
  [data-chat-flow-kind='tool-result'],
  [data-chat-flow-kind='turn-error'],
  [data-chat-flow-kind='turn-max-tokens']
) > [data-slot='conversation.chat.node'] > :not(:empty) {
  padding: 12px 16px;
  border-radius: 16px;
}
body[data-asuka-school-theme] :is(${USER_BUBBLE}, [data-chat-flow-kind]:is(
  [data-chat-flow-kind='assistant-step'],
  [data-chat-flow-kind='tool-call'],
  [data-chat-flow-kind='tool-result'],
  [data-chat-flow-kind='turn-error'],
  [data-chat-flow-kind='turn-max-tokens']
) > [data-slot='conversation.chat.node'] > :not(:empty), [data-chat-flow] :is([data-turn-process], [data-process-activity]))::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background-color: var(--asuka-message-tint, var(--asuka-reading-surface));
  background-image: var(--asuka-glass-sheen);
  backdrop-filter: blur(9px) saturate(0.87) brightness(var(--asuka-crystal-brightness));
  box-shadow: var(--asuka-crystal-bevel);
}
body[data-asuka-school-theme] ${USER_BUBBLE} {
  --asuka-message-tint: var(--asuka-prompt-surface);
}
body[data-asuka-school-theme] [data-chat-flow] :is([data-turn-process], [data-process-activity]) {
  --asuka-message-tint: var(--asuka-reading-surface-soft);
  padding: 4px 10px;
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
}
body[data-asuka-school-theme] [data-chat-flow-kind]:is(
  [data-chat-group-part='reasoning'], [data-chat-flow-kind='tool-call'], [data-chat-flow-kind='tool-result']
) > [data-slot='conversation.chat.node'] > :not(:empty) {
  --asuka-message-tint: var(--asuka-reading-surface-soft);
}
body[data-asuka-school-theme] [data-chat-flow-kind='turn-error'] code {
  overflow-wrap: anywhere;
  max-width: min(180px, 24vw);
}
/* Generic tool I/O uses the host's code background with ordinary label colors.
   Pair those labels with the scene reading surface in light and dark themes. */
body[data-asuka-school-theme] [data-chat-call-id] [class*='_ioCard'] {
  border-color: var(--asuka-glass-edge-soft);
  background-color: var(--asuka-overlay-control);
}
body[data-asuka-school-theme] [data-composer-card]:focus-within {
  border-color: color-mix(in srgb, var(--asuka-glass-edge) 64%, var(--dsw-alias-brand-primary));
  box-shadow:
    inset 0 1px 0 var(--asuka-glass-highlight),
    inset 0 0 0 1px rgb(255 255 255 / 0.05),
    0 14px 42px var(--asuka-glass-shadow);
}
/* The host's active composer seat normally fades into opaque bg-base, which creates the white rectangle around the card. */
body[data-asuka-school-theme] [data-phase='active'] [data-composer-seat] {
  background: transparent;
}`;

// src/client/styles/frame.ts
var FRAME_STYLES = String.raw`
/* DSH 0.2's frame solves track widths in JS. Inset the occupants instead of
   adding grid gaps/padding, which would disagree with its resize handles.
   The collapsed 56px rail needs a smaller inline inset to retain 36px targets. */
body[data-asuka-school-theme] {
  --asuka-floating-gap: 10px;
  --asuka-floating-rail-gap: 4px;
  --asuka-floating-radius: 16px;
  --asuka-floating-surface: color-mix(in srgb, var(--asuka-sidebar-glass-surface) 55%, var(--dsw-alias-bg-base));
}
/* AppFrame adds data-animating only in a follow-up layout effect. DockKit can
   flush the changed tracks before that commit, so the header snaps while the
   dock slides. Arm the native transition before either track update happens.
   Keep the host's duration/easing and instant fullscreen/drag exceptions. */
body[data-asuka-school-theme] ${RIGHTBAR_FRAME} {
  transition: grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out);
}
body[data-asuka-school-theme] ${RIGHTBAR_FRAME}:is([data-dragging], [data-rightbar-fullscreen], [data-rightbar-instant]) {
  transition: none;
}
@media (prefers-reduced-motion: reduce) {
  body[data-asuka-school-theme] ${RIGHTBAR_FRAME} { transition: none !important; }
}
body[data-asuka-school-theme] div:has(> [data-slot='sidebar']) {
  background: transparent;
  border-right: 0;
}
body[data-asuka-school-theme] [data-slot='sidebar'] > * {
  --asuka-floating-inline-gap: var(--asuka-floating-gap);
  --asuka-floating-shadow: 0 4px 12px -6px color-mix(in srgb, var(--asuka-glass-shadow) 60%, transparent);
  /* The native root has an inline width equal to the unmodified grid track. */
  width: calc(100% - 2 * var(--asuka-floating-inline-gap)) !important;
  height: calc(100% - 2 * var(--asuka-floating-gap));
  margin: var(--asuka-floating-gap) var(--asuka-floating-inline-gap);
  z-index: 2;
}
body[data-asuka-school-theme] [data-sidebar-collapsed] [data-slot='sidebar'] > * {
  --asuka-floating-inline-gap: var(--asuka-floating-rail-gap);
  padding-inline: 5px;
}
/* Non-portaled native tooltips share the sidebar's isolated stacking context.
   Lift it above conversation cards while a tooltip is mounted, below handles
   (11) and the native overlay layer (20). Do not filter or move the content. */
body[data-asuka-school-theme] [data-slot='sidebar'] > *:has([role='tooltip']) {
  z-index: 10;
}
body[data-asuka-school-theme] header:has(> [data-conversation-header-leading]) {
  --asuka-floating-shadow: 0 4px 12px -6px color-mix(in srgb, var(--asuka-glass-shadow) 60%, transparent);
  margin: var(--asuka-floating-gap);
  min-height: 48px;
  padding: 8px 20px;
  z-index: 8;
}
/* An editing cluster has fixed-size actions. Let utilities move to the next
   line when the available center column cannot fit both, including a manually
   expanded left sidebar on a narrow screen. No actions are hidden or clipped. */
body[data-asuka-school-theme] [data-slot='conversation.session.header'] > div:has(.asuka-session-title-editor) {
  flex-wrap: wrap;
  row-gap: 6px;
}
body[data-asuka-school-theme] [data-slot='conversation.session.header'] > div:has(.asuka-session-title-editor) > div:has([data-slot='conversation.session.header.actions']) {
  min-width: min(100%, 360px);
}`;

// src/client/styles/rightbar.ts
var RIGHTBAR_STYLES = String.raw`
/* The panel's inline width, right anchoring and dock slide/fullscreen lifecycle
   remain native. Padding reduces the dock's measured content area, not its track.
   Do not filter/clip the panel: it also owns floating panes and fixed tooltips. */
body[data-asuka-school-theme] ${RIGHTBAR_PANEL} {
  box-sizing: border-box;
  padding: var(--asuka-floating-gap);
  transition: width var(--ds-transition-duration-slow) var(--ds-ease-in-out);
}
/* Keep dock cells on the same layout timeline as AppFrame's grid and our
   canvas. Wide native fullscreen waits for a transform transition; leave that
   path and all floating hosts alone. DSH supplies a cell-relative 100% for a
   single pane and a panel-wide length for a split, including on first mount. */
@media (prefers-reduced-motion: no-preference) {
  body[data-asuka-liquid-engine='webgl'] :is([data-sidebar-right-panel='push'], [data-asuka-narrow-rightbar] [data-sidebar-right-panel])
  :is([data-dockkit-host='dock'], [data-dockkit-empty], [data-dockkit-divider]) {
    position: relative;
    transform: none;
    left: var(--dsh-sidebar-width);
    transition: left var(--ds-transition-duration-slow) var(--ds-ease-in-out), visibility 0s linear var(--ds-transition-duration-slow);
  }
  body[data-asuka-liquid-engine='webgl'] :is([data-sidebar-right-panel='push'], [data-asuka-narrow-rightbar] [data-sidebar-right-panel])[data-sidebar-right-open]
  :is([data-dockkit-host='dock'], [data-dockkit-empty], [data-dockkit-divider]) {
    left: 0;
    transition: left var(--ds-transition-duration-slow) var(--ds-ease-in-out);
  }
  @starting-style {
    body[data-asuka-liquid-engine='webgl'] :is([data-sidebar-right-panel='push'], [data-asuka-narrow-rightbar] [data-sidebar-right-panel])[data-sidebar-right-opening]
    :is([data-dockkit-host='dock'], [data-dockkit-empty], [data-dockkit-divider]) {
      left: var(--dsh-sidebar-width);
    }
  }
}
/* Paint the divider only between the rounded edges. Keep the full-height native
   pointer target and its horizontal hit slop; no pane/tooltip ancestor is clipped. */
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-split] > [data-dockkit-divider]::before,
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-split] > [data-dockkit-divider]::after {
  top: var(--asuka-floating-radius);
  bottom: var(--asuka-floating-radius);
}
/* DockLayout keeps tab hosts mounted and supplies the split fractions inline.
   Give its single-pane state the same three tracks as the split state so the
   browser can interpolate them. The zero-width spare track has no occupant;
   split ratios, tab identity, focus and removal still belong to DockKit. */
body[data-asuka-school-theme] ${DOCK_SURFACE} > div[data-dockkit-split]:has(> :is([data-dockkit-host='dock'], [data-dockkit-empty])) {
  transition: grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out);
}
body[data-asuka-school-theme] ${DOCK_SURFACE} > div:not([data-dockkit-split]):has(> :is([data-dockkit-host='dock'], [data-dockkit-empty])) {
  grid-template-columns: minmax(0, 1fr) 0px minmax(0, 0fr) !important;
}
/* Closing motion is owned by dock-motion.ts: animate the observed surface,
   rather than this grid, so DockKit refreshes room through the final width. */
/* Pointer tracking marks the native divider/tab while captured. Resizing must
   follow the pointer immediately, including the frame's outer width handle. */
body[data-asuka-school-theme] [data-dragging] [data-sidebar-right-panel],
body[data-asuka-school-theme] [data-dragging] ${DOCK_SURFACE} > div,
body[data-asuka-school-theme] ${DOCK_SURFACE} > div:has([data-dockkit-pointer]) {
  transition: none !important;
}
/* Interpolate the same three tracks and right-anchored panel in both modes.
   Fullscreen also folds the native clipped sidebar/center columns to zero,
   so their glass does not show through the fullscreen pane's left rim. */
@media (min-width: 768px) {
  body[data-asuka-school-theme] ${RIGHTBAR_FRAME}:has([data-sidebar-right-open], [data-sidebar-right-panel='fullscreen']:not([hidden], [hidden] *)):not([data-dragging]) {
    transition: grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out);
  }
  body[data-asuka-school-theme] ${RIGHTBAR_FRAME}:has([data-sidebar-right-panel='fullscreen'][data-sidebar-right-open]:not([hidden], [hidden] *)) {
    grid-template-columns: 0px minmax(0, 1fr) minmax(0, 100%) !important;
  }
  body[data-asuka-school-theme] ${RIGHTBAR_FRAME}:has([data-sidebar-right-open]) [data-slot='main.conversation'] > * {
    min-width: 400px;
  }
}
@media (max-width: 767px) {
  body[data-asuka-school-theme] div[data-asuka-narrow-rightbar]:has(> [data-rightbar-col]) {
    grid-template-columns: var(--asuka-narrow-sidebar-width) minmax(0, 1fr) minmax(0, var(--asuka-narrow-track-width)) !important;
    /* Native auto-fullscreen leaves its instant flag during close/reopen.
       Our push/fullscreen tracks must keep pace with the native pane slide. */
    transition: grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out) !important;
  }
  body[data-asuka-school-theme] div[data-asuka-narrow-rightbar='fullscreen']:has(> [data-rightbar-col]):has([data-sidebar-right-open]) {
    grid-template-columns: 0px minmax(0, 1fr) minmax(0, var(--asuka-narrow-full-width)) !important;
  }
  /* The drawer opener lives outside both folded columns, above the Start tab. */
  body[data-asuka-school-theme] [data-asuka-narrow-rightbar='fullscreen']:has([data-sidebar-right-open]) > [data-shell-leading] [data-sidebar-opener] {
    visibility: hidden;
  }
  body[data-asuka-school-theme] [data-asuka-narrow-rightbar='push'] [data-sidebar-right-panel] {
    width: var(--asuka-narrow-panel-width) !important;
    --dsh-sidebar-right-panel-width: var(--asuka-narrow-panel-width) !important;
  }
  body[data-asuka-school-theme] [data-asuka-narrow-rightbar='fullscreen'] [data-sidebar-right-panel] {
    width: var(--asuka-narrow-full-width) !important;
    --dsh-sidebar-right-panel-width: var(--asuka-narrow-full-width) !important;
  }
  /* The existing center column clips its content. Keep a readable content
     width while that column folds, rather than reflowing text into one letter
     per line or changing composer height throughout the fullscreen motion. */
  body[data-asuka-school-theme] [data-asuka-narrow-rightbar] [data-slot='main.conversation'] > * {
    min-width: calc(var(--asuka-narrow-full-width) - var(--asuka-narrow-sidebar-width) - var(--asuka-narrow-panel-width));
  }
  body[data-asuka-school-theme] [data-asuka-narrow-rightbar] [data-slot='sidebar'] > * {
    width: calc(var(--asuka-narrow-sidebar-width) - 2 * var(--asuka-floating-inline-gap)) !important;
  }
  /* The host derives an exit glyph for every narrow viewport. Show an owned
     fullscreen glyph in our push mode without replacing React's SVG nodes. */
  body[data-asuka-school-theme] ${RIGHTBAR_MODE}[data-asuka-rightbar-mode='push'] > svg { display: none; }
  body[data-asuka-school-theme] ${RIGHTBAR_MODE}[data-asuka-rightbar-mode='push']::before {
    content: '';
    width: 15px;
    height: 15px;
    background:
      linear-gradient(currentColor 0 0) left top / 5px 1px,
      linear-gradient(currentColor 0 0) left top / 1px 5px,
      linear-gradient(currentColor 0 0) right top / 5px 1px,
      linear-gradient(currentColor 0 0) right top / 1px 5px,
      linear-gradient(currentColor 0 0) left bottom / 5px 1px,
      linear-gradient(currentColor 0 0) left bottom / 1px 5px,
      linear-gradient(currentColor 0 0) right bottom / 5px 1px,
      linear-gradient(currentColor 0 0) right bottom / 1px 5px;
    background-repeat: no-repeat;
  }
  body[data-asuka-school-theme] [data-asuka-narrow-rightbar='push'] [class*='_heroWorkspaceRow'] {
    flex-wrap: wrap;
  }
  body[data-asuka-school-theme] [data-asuka-narrow-rightbar='push'] [class*='_heroWorkspaceRow'] > button {
    min-width: 0;
    max-width: 100%;
  }
  body[data-asuka-school-theme] div[data-asuka-narrow-rightbar][data-dragging]:has(> [data-rightbar-col]) {
    transition: none !important;
  }
}
@media (max-width: 767px) and (prefers-reduced-motion: reduce) {
  body[data-asuka-school-theme] div[data-asuka-narrow-rightbar]:has(> [data-rightbar-col]) { transition: none !important; }
}
@media (prefers-reduced-motion: reduce) {
  body[data-asuka-school-theme] [data-sidebar-right-panel],
  body[data-asuka-school-theme] ${DOCK_SURFACE} > div {
    transition: none !important;
  }
}`;

// src/client/styles/floating.ts
var FLOATING_SURFACES = [SIDEBAR, HEADER, DOCK_PANE, DOCK_EMPTY].join(",\n  ");
var FLOATING_STYLES = String.raw`
body[data-asuka-school-theme] :is(
  ${FLOATING_SURFACES}
) {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  border: 1px solid var(--asuka-glass-edge);
  border-radius: var(--asuka-floating-radius);
  corner-shape: round;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow:
    inset 0 1px 0 var(--asuka-glass-highlight),
    inset 0 0 0 1px var(--asuka-glass-edge-soft),
    var(--asuka-floating-shadow, 0 8px 24px var(--asuka-glass-shadow));
}
/* Only the painted sibling layer gets a filter. Content keeps viewport-fixed
   popups and its native scroll containers; the glass itself clips to the radius. */
body[data-asuka-school-theme] :is(
  ${FLOATING_SURFACES}
)::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  corner-shape: inherit;
  pointer-events: none;
  background-color: var(--asuka-floating-surface);
  background-image: var(--asuka-glass-sheen);
  -webkit-backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
}
/* WebGL owns painted structural fills, rims and soft shadows. Scope suppression
   to painted surfaces so an unclipped or newly mounted pane retains CSS frost. */
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] :is(
  ${FLOATING_SURFACES},
  [data-composer-card]
)[data-asuka-liquid-surface='webgl'] {
  border-color: transparent;
  box-shadow: none;
}
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] [data-composer-card][data-asuka-liquid-surface='webgl']:focus-within {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);
}
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] :is(
  ${FLOATING_SURFACES},
  ${HERO_COMPOSER}
)[data-asuka-liquid-surface='webgl']::before {
  background: transparent;
  background-image: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
}
/* Active composer sits above live scrolling replies and code blocks: keep GPU
   backdrop-filter on ::before so live transcript content shines through, while
   the local WebGL patch overlays curved bevel speculars, rainbow and ripples. */
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] [data-phase='active'] [data-composer-card][data-asuka-liquid-surface='webgl']::before {
  background: transparent;
  background-image: none;
  -webkit-backdrop-filter: blur(10px) saturate(1.42) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(10px) saturate(1.42) brightness(var(--asuka-glass-brightness));
  box-shadow: none;
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  body[data-asuka-school-theme] :is(
    ${FLOATING_SURFACES}
  )::before { background-color: var(--asuka-settings-glass-fallback); }
}
@media (max-width: 640px) {
  body[data-asuka-school-theme] {
    --asuka-floating-gap: 6px;
    --asuka-floating-radius: 12px;
  }
  body[data-asuka-school-theme] header:has(> [data-conversation-header-leading]) {
    padding-inline: 10px 20px;
    /* DSH subtracts 20px of header padding when it reserves caption controls. */
    padding-inline-start: clamp(10px, var(--dsh-frame-leading-clearance, 0px), 20px);
  }
}
body[data-asuka-school-theme] [data-composer-card] button[class*='_add'] {
  background-color: var(--asuka-glass-surface-strong);
  background-image: var(--asuka-glass-sheen);
  -webkit-backdrop-filter: blur(12px) saturate(1.35);
  backdrop-filter: blur(12px) saturate(1.35);
  box-shadow: inset 0 1px 0 var(--asuka-glass-highlight), inset 0 0 0 1px var(--asuka-glass-edge-soft), 0 2px 8px rgb(20 32 40 / 0.1);
}
/* The host paints this overlay in its solid sidebar color, even when there
   is nothing to scroll. Keep the scrollport and its native overflow intact. */
body[data-asuka-school-theme] [data-slot='sidebar'] [data-sidebar-scrollport] + span[aria-hidden='true'] {
  background: none;
}`;

// src/client/styles/navigation.ts
var NAVIGATION_STYLES = String.raw`
/* Stable semantic details: the palette is applied by presentation.ts, while these make its school motif tangible. */
body[data-asuka-school-theme][data-asuka-school-details='true'] :is(button, [role='button']):not(:where([data-section-collapse])) {
  border-radius: 8px;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.14), 0 1px 0 rgb(20 32 40 / 0.08);
  transition: box-shadow 160ms ease;
}
body[data-asuka-school-theme][data-asuka-school-details='true'] :is(button, [role='button']):not(:where([data-section-collapse])):not(:disabled):hover {
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.2), 0 5px 15px rgb(37 57 69 / 0.14);
}
/* Give the wordmark's frame room without squeezing its SVG or the collapse
   action. Only the expanded logo row borrows space from sidebar padding. */
body[data-asuka-school-theme] [data-slot='sidebar'] [class*='_logoRow']:has(> button[class*='_wide'] [data-slot='sidebar.brand.mark']) {
  margin-inline: -6px;
}
body[data-asuka-school-theme] [data-slot='sidebar'] button[class*='_wide']:has([data-slot='sidebar.brand.mark']) {
  box-sizing: border-box;
  padding: 6px;
}
/* Native text tabs have no top/inline padding. Keep their underline and scene
   colors while giving the shared rounded detail frame a comfortable inset. */
body[data-asuka-school-theme] [data-conversation-tabs] {
  gap: 12px;
  padding-left: 0;
}
body[data-asuka-school-theme] [data-conversation-tabs] > [role='tab'] {
  padding: 6px 12px 10px;
}
body[data-asuka-school-theme] [data-conversation-tabs] > [role='tab']::after {
  left: 12px;
  right: 12px;
}
/* Files is a button; terminal supplies a split-action wrapper with an absolute
   main button. Both outer cards and that hit target use the sidebar radius. */
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide-entry] {
  border-radius: var(--asuka-floating-radius);
}
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide-entry] > button:first-child {
  border-radius: inherit;
}
/* The native shortcut is flex:none and can consume the whole title at split
   widths. Query the guide's own width, including fullscreen and divider drag. */
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide] {
  container: asuka-dock-guide / inline-size;
  width: 100%;
  padding-inline: clamp(10px, 6%, 24px);
}
@container asuka-dock-guide (max-width: 320px) {
  body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide-entry] {
    gap: 10px;
    padding-inline: 12px;
  }
  body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide-entry] > :is([class*='_keys'], [class*='_shortcut']) {
    display: none;
  }
}
/* DockKit's native selected fill uses markdown-tag, which follows official
   appearance independently of scene labels. Keep the color pair local. */
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-tab][aria-selected='true'] {
  color: var(--dsw-alias-label-primary);
  background: var(--asuka-glass-surface-medium);
}
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-tab]:hover {
  background: var(--asuka-glass-surface-strong);
}
/* The full-card preview retains one rounded hit target and an inset focus ring. */
body[data-asuka-school-theme] [data-presented-file] > button:first-child {
  border-radius: inherit;
  box-shadow: none;
}
body[data-asuka-school-theme] [data-presented-file] > button:first-child:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
}
/* The native split action owns one outer frame. Independent button radii and
   detail shadows would draw two overlapping capsules inside that frame. */
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] {
  border-color: var(--asuka-glass-edge-soft);
  border-radius: 8px;
  background: var(--asuka-glass-surface-soft);
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] > button {
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] > button + button {
  border-left-color: var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] > button:not(:disabled):is(:hover, [aria-expanded='true']) {
  background: var(--asuka-glass-surface-medium);
  box-shadow: none;
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] > button:focus-visible {
  outline: none;
  background: var(--asuka-glass-surface-medium);
  box-shadow: none;
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact']:has(> button:focus-visible) {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
/* The sidebar already supplies the glass backdrop. Quiet navigation and icon
   actions need only hover feedback, rather than a second bright tile per row. */
body[data-asuka-school-theme] [data-slot='sidebar'] :is(
  button:not(:has([data-slot='sidebar.brand.mark'])),
  [role='treeitem'][data-row-key]
) {
  box-sizing: border-box;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
}
body[data-asuka-school-theme] [data-slot='sidebar'] :is(
  button:not(:has([data-slot='sidebar.brand.mark'])),
  [role='treeitem'][data-row-key]
):not(:disabled):hover {
  border-color: var(--asuka-glass-edge-soft);
  background: var(--asuka-glass-surface-soft);
  box-shadow: none;
}
body[data-asuka-school-theme] [data-slot='sidebar'] button[class*='_newSession']:not(:has([data-slot='sidebar.brand.mark'])) {
  border-color: color-mix(in srgb, var(--asuka-glass-edge) 56%, transparent);
  background-color: var(--asuka-glass-surface-medium);
  background-image: var(--asuka-glass-sheen);
  box-shadow: inset 0 1px 0 var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme] [data-slot='sidebar'] button[class*='_newSession']:not(:has([data-slot='sidebar.brand.mark'])):not(:disabled):hover {
  border-color: var(--asuka-glass-edge);
  background-color: var(--asuka-glass-surface-strong);
  background-image: var(--asuka-glass-sheen);
  box-shadow: inset 0 1px 0 var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme] [data-slot='sidebar'] [data-row-key^='session:'][aria-selected='true'] {
  border-color: var(--asuka-glass-edge-soft);
  background: var(--asuka-glass-surface-medium);
  box-shadow: none;
}
body[data-asuka-school-theme][data-asuka-school-details='true'] [data-slot='sidebar'] [data-row-key^='session:'][aria-selected='true'] {
  box-shadow: inset 2px 0 0 var(--dsw-specific-sidebar-nav-item-active-accent);
}
/* The workspace picker is native; the Agent preset comes through an additive
   slot. Give their two triggers one material without touching their menus. */
body[data-asuka-school-theme] [class*='_heroWorkspaceRow'] :is(
  button[class*='_workspace'],
  [data-slot='conversation.hero.agentPreset'] button[aria-haspopup='menu']
) {
  box-sizing: border-box;
  min-height: 30px;
  padding: 0 10px;
  border: 1px solid var(--asuka-glass-edge-soft);
  border-radius: 8px;
  color: var(--dsw-alias-label-primary);
  background-color: var(--asuka-glass-surface-medium);
  background-image: var(--asuka-glass-sheen);
  -webkit-backdrop-filter: blur(12px) saturate(1.35);
  backdrop-filter: blur(12px) saturate(1.35);
  box-shadow: inset 0 1px 0 var(--asuka-glass-edge-soft);
  font-size: 13px;
}
body[data-asuka-school-theme] [class*='_heroWorkspaceRow'] :is(
  button[class*='_workspace'],
  [data-slot='conversation.hero.agentPreset'] button[aria-haspopup='menu']
):not(:disabled):is(:hover, [aria-expanded='true']) {
  border-color: var(--asuka-glass-edge);
  background-color: var(--asuka-glass-surface-strong);
  box-shadow: inset 0 1px 0 var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme][data-asuka-school-details='true'] :is(.asuka-mode-button, .asuka-theme-card, .asuka-reset-button, .asuka-session-title-trigger, .asuka-session-title-action) {
  transition: box-shadow 160ms ease, transform 160ms ease;
}
body[data-asuka-school-theme][data-asuka-school-details='true'] :is(.asuka-mode-button, .asuka-theme-card, .asuka-reset-button, .asuka-session-title-trigger, .asuka-session-title-action):not(:disabled):hover {
  transform: translateY(-1px);
}`;

// src/client/styles/code-block.ts
var CODE_BLOCK_STYLES = String.raw`
body[data-asuka-school-theme][data-asuka-school-details='true'] pre {
  border: 1px solid var(--dsw-alias-border-l2);
  border-left: 3px solid var(--dsw-alias-brand-primary);
  border-radius: 10px;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.06), 0 8px 24px rgb(19 30 41 / 0.12);
}
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block {
  --dsw-alias-markdown-code-block: var(--asuka-glass-code-surface);
  --dsw-alias-markdown-code-block-banner: var(--asuka-glass-code-banner);
  --shiki-background: var(--asuka-glass-code-surface);
  --dsw-alias-label-primary: #F5F8FA;
  --dsw-alias-label-secondary: #DDE6EC;
  --dsw-alias-label-tertiary: #C2CFD8;
  --dsw-alias-label-caption: #9FB0BD;
  --dsw-alias-border-l2: rgb(215 232 242 / 0.32);
  overflow: clip;
  position: relative;
  z-index: 2;
  border-radius: 10px;
  background: var(--asuka-glass-sheen);
  -webkit-backdrop-filter: blur(18px) saturate(1.18) brightness(0.94);
  backdrop-filter: blur(18px) saturate(1.18) brightness(0.94);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.08), 0 12px 34px var(--asuka-glass-shadow);
}
/* Pair restrained scene fills with local labels, independently of native
   Light/Dark appearance and the optional decorative code treatment. */
body[data-asuka-school-theme] .md-code-block [data-code-block-banner='true'] {
  --dsw-alias-label-primary: var(--asuka-code-banner-label);
  --dsw-alias-label-secondary: var(--asuka-code-banner-muted);
  --dsw-alias-label-tertiary: var(--asuka-code-banner-muted);
  color: var(--dsw-alias-label-primary);
  background: var(--asuka-glass-code-banner);
  box-shadow: inset 0 -1px 0 var(--asuka-code-banner-edge);
}
/* Keep the sticky mask opaque so scrolling code stays behind the banner.
   Match the banner fill so the mask cannot show through its rounded corners. */
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block > :first-child {
  border-radius: 0;
  background: var(--asuka-glass-code-banner);
}
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block > :first-child > :first-child {
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  background: var(--asuka-glass-code-banner);
}
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block [data-code-block-banner='true'] button {
  min-width: 36px;
  min-height: 24px;
  padding: 0 6px;
}
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block pre {
  border-top: 0;
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  background-color: var(--asuka-glass-code-surface);
  box-shadow: none;
}`;

// src/client/styles/controls.ts
var CONTROL_OVERRIDES = String.raw`
body[data-asuka-school-details='true'] { --asuka-selection-rail: var(--dsw-specific-sidebar-nav-item-active-accent); }
@media (max-width: 640px) {
  .asuka-mode-switch { width: fit-content; }
  .asuka-theme-cards { grid-template-columns: 1fr; }
  .asuka-section-footer { align-items: flex-start; flex-direction: column; }
  .asuka-session-title-input { width: clamp(112px, 34vw, 180px); }
}`;
var CONTROLS_STYLES = String.raw`
.asuka-quick-row, .asuka-section { color: var(--dsw-alias-label-primary); }
body:not([data-asuka-school-theme]) :is(.asuka-quick-row, .asuka-section) {
  --asuka-glass-edge-soft: var(--dsw-alias-border-l1);
  --asuka-glass-surface-soft: var(--dsw-alias-bg-layer-2);
  --asuka-glass-sheen: none;
}
.asuka-quick-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 16px 0;
}
.asuka-quick-copy, .asuka-section-header { display: grid; gap: 5px; }
.asuka-kicker {
  color: var(--dsw-alias-brand-text);
  font-family: Georgia, 'Noto Serif SC', serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
}
.asuka-quick-copy strong { font-size: 15px; }
.asuka-quick-copy p, .asuka-section-header p { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.55; }
.asuka-mode-switch { display: flex; flex-wrap: wrap; gap: 8px; }
.asuka-mode-button, .asuka-theme-card, .asuka-reset-button { font: inherit; cursor: pointer; }
.asuka-mode-button { min-height: 34px; padding: 0 12px; border: 1px solid var(--asuka-glass-edge-soft); border-radius: 8px; color: var(--dsw-alias-label-secondary); background-color: var(--asuka-glass-surface-soft); background-image: var(--asuka-glass-sheen); font-size: 12px; }
.asuka-mode-button[aria-pressed='true'] { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary-invert); background: var(--dsw-alias-brand-primary); }
body:not([data-asuka-school-theme]) .asuka-mode-button[aria-pressed='true'] { color: var(--dsw-alias-bg-base); }
.asuka-mode-button:focus-visible, .asuka-theme-card:focus-visible, .asuka-reset-button:focus-visible, .asuka-section input:focus-visible, .asuka-section select:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.asuka-section { max-width: 760px; padding: 8px 0 32px; }
.asuka-section-header { padding: 18px 20px; border-left: 3px solid var(--dsw-alias-brand-primary); background: linear-gradient(90deg, var(--dsw-alias-bg-layer-2), transparent); }
.asuka-section-header h2 { margin: 0; font-family: Georgia, 'Noto Serif SC', serif; font-size: 26px; letter-spacing: -0.02em; }
.asuka-setting-group { display: grid; gap: 14px; margin: 24px 0 0; padding: 0; border: 0; }
.asuka-setting-group legend { padding: 0; color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 700; }
.asuka-theme-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.asuka-theme-card { display: grid; gap: 10px; padding: 10px; border: 1px solid var(--asuka-glass-edge-soft); border-radius: 10px; color: var(--dsw-alias-label-primary); text-align: left; background-color: var(--asuka-glass-surface-soft); background-image: var(--asuka-glass-sheen); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.1); }
.asuka-theme-card[aria-pressed='true'] { border-color: var(--dsw-alias-brand-primary); box-shadow: inset 3px 0 0 var(--dsw-alias-brand-primary); }
.asuka-theme-card span:last-child { display: grid; gap: 3px; }
.asuka-theme-card b { font-size: 13px; }
.asuka-theme-card small, .asuka-toggle-row small, .asuka-range-row small, .asuka-select-row small { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.4; }
.asuka-theme-swatch { display: block; height: 42px; border-radius: 6px; }
.asuka-theme-swatch-morning { background: linear-gradient(120deg, #F4F0E9 0%, #DCE6E8 52%, #C7474F 100%); }
.asuka-theme-swatch-noon { background: linear-gradient(120deg, #E8EDF0 0%, #9FC2E2 54%, #6D93B8 100%); }
.asuka-theme-swatch-night { background: linear-gradient(120deg, #171C24 0%, #30485D 55%, #D96A36 100%); }
.asuka-theme-swatch-off { background: repeating-linear-gradient(-45deg, var(--dsw-alias-bg-layer-2), var(--dsw-alias-bg-layer-2) 8px, var(--dsw-alias-bg-layer-1) 8px, var(--dsw-alias-bg-layer-1) 16px); }
.asuka-toggle-row, .asuka-range-row, .asuka-select-row { display: grid; gap: 8px; padding: 14px 0; border-top: 1px solid var(--dsw-alias-border-l1); }
.asuka-toggle-row, .asuka-select-row { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
.asuka-toggle-row span, .asuka-range-row span, .asuka-select-row span { display: grid; gap: 3px; }
.asuka-toggle-row input { width: 18px; height: 18px; accent-color: var(--dsw-alias-brand-primary); }
.asuka-range-row input { width: min(100%, 420px); accent-color: var(--dsw-alias-brand-primary); }
.asuka-select-row select { min-height: 34px; max-width: 230px; padding: 0 28px 0 10px; border: 1px solid var(--asuka-glass-edge-soft); border-radius: 6px; color: var(--dsw-alias-label-primary); background-color: var(--asuka-glass-surface-soft); background-image: var(--asuka-glass-sheen); font: inherit; }
.asuka-section-footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 28px; padding-top: 18px; border-top: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
.asuka-section-footer b { color: var(--dsw-alias-label-primary); }
.asuka-reset-button { padding: 8px 10px; border: 1px solid var(--asuka-glass-edge-soft); border-radius: 6px; color: var(--dsw-alias-label-primary); background-color: var(--asuka-glass-surface-soft); background-image: var(--asuka-glass-sheen); white-space: nowrap; }`;

// src/client/styles/session-title.ts
var SESSION_TITLE_STYLES = String.raw`
.asuka-session-title-trigger,
.asuka-session-title-action {
  box-sizing: border-box;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  color: var(--dsw-alias-label-tertiary);
  background: transparent;
  cursor: pointer;
}
.asuka-session-title-trigger:hover,
.asuka-session-title-action:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.asuka-session-title-trigger:active,
.asuka-session-title-action:active:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-active);
}
.asuka-session-title-trigger:focus-visible,
.asuka-session-title-action:focus-visible,
.asuka-session-title-input:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.asuka-session-title-action:disabled {
  color: var(--dsw-alias-label-dimmed);
  cursor: not-allowed;
}
.asuka-session-title-editor {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
  padding: 2px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-1);
}
.asuka-session-title-editor[aria-busy='true'] {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-bg-layer-2);
}
.asuka-session-title-input {
  box-sizing: border-box;
  width: clamp(132px, 24vw, 240px);
  min-width: 0;
  height: 26px;
  padding: 2px 7px;
  border: 0;
  border-radius: 6px;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  font: inherit;
  font-size: 14px;
  line-height: 20px;
}
.asuka-session-title-input:disabled {
  color: var(--dsw-alias-label-dimmed);
}
.asuka-session-title-input[aria-invalid='true'] {
  box-shadow: inset 0 -2px 0 var(--dsw-alias-state-error-primary);
}
.asuka-session-title-confirm:not(:disabled) {
  color: var(--dsw-alias-brand-primary);
}
.asuka-session-title-error {
  position: absolute;
  z-index: 20;
  top: calc(100% + 6px);
  right: 0;
  width: max-content;
  max-width: min(320px, 70vw);
  padding: 7px 9px;
  border: 1px solid var(--dsw-alias-state-error-primary);
  border-radius: 7px;
  color: var(--dsw-alias-state-error-primary);
  background: var(--dsw-alias-bg-overlay);
  box-shadow: 0 4px 14px var(--dsw-alias-bg-mask-2);
  font-size: 12px;
  line-height: 18px;
}
.asuka-session-title-status {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}`;

// src/client/liquid-glass-styles.ts
var ASUKA_LIQUID_STYLES = String.raw`
@property --asuka-liquid-light-x { syntax: '<percentage>'; inherits: false; initial-value: 24%; }
@property --asuka-liquid-light-y { syntax: '<percentage>'; inherits: false; initial-value: 0%; }
@property --asuka-liquid-light-strength { syntax: '<number>'; inherits: false; initial-value: 0; }

body[data-asuka-school-theme] [data-phase='active'] [data-composer-card] {
  background-color: color-mix(in srgb, var(--asuka-composer-glass-surface) 80%, transparent);
}
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] [data-composer-card][data-asuka-liquid-surface='webgl'] {
  background: transparent;
}
/* The local shader patch sits above the chat but below the editor. The
   absolute containing block begins one CSS pixel inside the card's border. */
[data-asuka-composer-paint] {
  display: none;
}
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] [data-composer-card][data-asuka-liquid-surface='webgl'] > [data-asuka-composer-paint] {
  display: block;
  position: absolute;
  inset: -1px;
  width: calc(100% + 2px);
  height: calc(100% + 2px);
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
  corner-shape: inherit;
  box-shadow: 0 8px 20px -8px var(--asuka-glass-shadow);
}
body[data-asuka-school-theme] [data-menu-material='translucent'] {
  --dsw-alias-interactive-bg-hover: var(--asuka-overlay-hover);
  --dsw-alias-interactive-bg-active: var(--asuka-overlay-active);
  --asuka-liquid-blur: 14px;
  border: 1px solid var(--asuka-glass-edge);
  background: transparent;
  box-shadow: inset 0 1px 0 var(--asuka-glass-highlight), 0 12px 36px var(--asuka-glass-shadow);
}
body[data-asuka-school-theme] [data-menu-material='translucent'] > [aria-hidden='true']:first-child {
  background-color: var(--asuka-overlay-fill);
  background-image: var(--asuka-glass-sheen);
  -webkit-backdrop-filter: blur(var(--asuka-liquid-blur)) saturate(1.35) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(var(--asuka-liquid-blur)) saturate(1.35) brightness(var(--asuka-glass-brightness));
  box-shadow:
    inset 0 2px 1px -1px var(--asuka-glass-highlight),
    inset 2px 0 3px -2px var(--asuka-glass-highlight),
    inset -2px -3px 5px -3px var(--asuka-glass-edge-soft),
    inset 0 -1px 1px rgb(0 8 20 / 0.2);
}
body[data-asuka-school-theme] [data-menu-material='translucent']:not([data-trigger-menu])::after,
body[data-asuka-school-theme] [data-trigger-menu][data-menu-material='translucent'] > [aria-hidden='true']:first-child::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 2px;
  pointer-events: none;
  background: linear-gradient(135deg, var(--asuka-glass-highlight), var(--asuka-glass-edge-soft) 28%, transparent 46%, var(--asuka-glass-edge-soft) 70%, var(--asuka-glass-highlight));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  opacity: 0.82;
}
@media (prefers-reduced-motion: reduce) {
  body[data-asuka-school-theme] [data-menu-material='translucent']::after,
  body[data-asuka-school-theme] [data-trigger-menu][data-menu-material='translucent'] > [aria-hidden='true']:first-child::after { transition: none; }
}
`;
var ASUKA_LIQUID_REDUCED_MOTION_STYLES = String.raw`
/* Pointer, ripple and transition sampling are stopped by the renderer scheduler. */
`;

// src/client/styles/reduced-motion.ts
var ASUKA_REDUCED_MOTION_STYLES = String.raw`
body[data-asuka-school-reduce-motion='true'] #asuka-school-wallpaper-root,
body[data-asuka-school-reduce-motion='true'] .asuka-school-wallpaper-layer,
body[data-asuka-school-reduce-motion='true'][data-asuka-school-theme] { transition: none; }
body[data-asuka-school-reduce-motion='true'] .asuka-school-wallpaper-layer { will-change: auto; }
body[data-asuka-school-reduce-motion='true'] ${SETTINGS} > * {
  animation: none;
}
body[data-asuka-school-reduce-motion='true'] ${SETTINGS_LAYER} > :is([aria-hidden='true'], ${SETTINGS_CARD}),
body[data-asuka-school-reduce-motion='true'] ${SETTINGS}::before,
body[data-asuka-school-reduce-motion='true'] ${SETTINGS}::after {
  animation: none;
  transition: none;
}
body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] [data-menu-material='translucent'] {
  animation: none;
}
@media (max-width: 767px) {
  body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] div[data-asuka-narrow-rightbar]:has(> [data-rightbar-col]) {
    transition: none !important;
  }
}
/* The plugin preference also stops native frame/rail/dock layout motion. */
body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] :is(
  ${RIGHTBAR_FRAME},
  [data-animating]:has(> [data-rightbar-col]) > [data-side],
  [data-slot='sidebar'] [data-sidebar-animating],
  [data-slot='sidebar'] [class*='_fading'] > *,
  [data-slot='sidebar'] [class*='_wide'],
  [data-slot='sidebar'] [class*='_railIn'] *,
  [data-sidebar-right-panel],
  ${DOCK_SURFACE} > div,
  [data-sidebar-right-panel] [data-dockkit-host='dock'],
  [data-sidebar-right-panel] [data-dockkit-empty],
  [data-sidebar-right-panel] [data-dockkit-divider]
) { animation: none; transition: none !important; }
body[data-asuka-school-theme][data-asuka-school-reduce-motion='true']
:is([data-conversation-scroll][data-session-panel-moving], [data-chat-aside]:has([data-session-panel-probe][data-session-panel-moving])) {
  transition: none !important;
}
/* The host uses animationend to release the motion marker and unmount on exit. */
body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] [data-session-panel-motion] {
  animation-duration: 0s;
}
${ASUKA_LIQUID_REDUCED_MOTION_STYLES}
`;

// src/client/overlay-glass-styles.ts
var MODAL_CARD = "[role='dialog'][aria-modal='true']:not([data-shortcut-modal='settings'])";
var MODAL_LAYER = `div[role='presentation']:has(> [aria-hidden='true'] + ${MODAL_CARD})`;
var MODAL = `${MODAL_LAYER} > ${MODAL_CARD}`;
var DIRECTORY = `${MODAL}:has(> [class*='_editorScope'] [class*='_millerRow'])`;
var ASUKA_OVERLAY_STYLES = String.raw`
body[data-asuka-school-theme] ${MODAL_LAYER} > [aria-hidden='true'] {
  backdrop-filter: none;
}
body[data-asuka-school-theme] ${MODAL_LAYER} > [aria-hidden='true']::after {
  background: var(--asuka-settings-mask);
  animation: none;
}
body[data-asuka-school-theme='light'] ${MODAL} {
  color-scheme: light;
  --dsw-alias-label-primary: #202D38;
  --dsw-alias-label-primary-bluish: #202D38;
  --dsw-alias-label-secondary: #293B48;
  --dsw-alias-label-tertiary: #304452;
  --dsw-alias-label-caption: #304452;
  --dsw-alias-label-dimmed: #3A4D5A;
}
body[data-asuka-school-theme='dark'] ${MODAL} {
  color-scheme: dark;
  --dsw-alias-label-primary: #F4F0E9;
  --dsw-alias-label-primary-bluish: #F4F0E9;
  --dsw-alias-label-secondary: #D6E1E8;
  --dsw-alias-label-tertiary: #B4C5D0;
  --dsw-alias-label-caption: #B4C5D0;
  --dsw-alias-label-dimmed: #9DB2C0;
}
body[data-asuka-school-theme] ${MODAL} {
  --dsw-alias-bg-base: var(--asuka-overlay-control);
  --dsw-alias-bg-overlay: var(--asuka-settings-glass-fallback);
  --dsw-alias-bg-layer-1: var(--asuka-overlay-control);
  --dsw-alias-bg-layer-2: var(--asuka-overlay-control);
  --dsw-alias-bg-layer-3: var(--asuka-overlay-active);
  --dsw-specific-input-major: var(--asuka-overlay-control);
  --dsw-alias-settings-card-fill: var(--asuka-overlay-control);
  --dsw-alias-interactive-bg-hover: var(--asuka-overlay-hover);
  --dsw-alias-interactive-bg-active: var(--asuka-overlay-active);
  isolation: isolate;
  color: var(--dsw-alias-label-primary);
  border: 1px solid var(--asuka-glass-edge);
  background: transparent;
  box-shadow: var(--asuka-crystal-bevel), 0 20px 64px var(--asuka-settings-glass-shadow);
  animation: none;
}
/* The host mask never blurs first, and the shell never scales/fades.
   The material starts with the final bounds and the same backdrop every frame. */
body[data-asuka-school-theme] ${MODAL}::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background:
    linear-gradient(105deg, transparent 18%, rgb(255 255 255 / 0.09) 46%, transparent 70%),
    radial-gradient(72% 20% at 50% 0%, var(--asuka-glass-highlight), transparent 100%),
    radial-gradient(96% 52% at 8% 0%, var(--asuka-settings-glass-flare-a), transparent 58%),
    radial-gradient(88% 70% at 100% 100%, var(--asuka-settings-glass-flare-b), transparent 64%),
    linear-gradient(145deg, color-mix(in srgb, var(--asuka-glass-surface-strong) 88%, transparent), color-mix(in srgb, var(--asuka-glass-surface-medium) 86%, transparent));
  -webkit-backdrop-filter: blur(32px) saturate(1.32) brightness(var(--asuka-settings-glass-brightness));
  backdrop-filter: blur(32px) saturate(1.32) brightness(var(--asuka-settings-glass-brightness));
  box-shadow: var(--asuka-crystal-bevel);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  body[data-asuka-school-theme] ${MODAL}::before { background: var(--asuka-settings-glass-fallback); }
}
body[data-asuka-school-theme] ${DIRECTORY} [class*='_crumbBar'] {
  min-height: 36px;
  padding-inline: 10px;
  border-radius: var(--dsw-radius-md);
  border-color: var(--asuka-glass-edge-soft);
  background-color: var(--asuka-overlay-control);
  box-shadow: var(--asuka-crystal-bevel);
}
body[data-asuka-school-theme] ${DIRECTORY} [class*='_crumbBar']:has(:focus-visible),
body[data-asuka-school-theme] ${DIRECTORY} [class*='_crumbBar']:has(input:focus) {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 54%, var(--asuka-glass-edge));
  box-shadow: var(--asuka-crystal-bevel), 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
}
body[data-asuka-school-theme] ${DIRECTORY} [class*='_millerRow'] {
  border-radius: var(--dsw-radius-lg);
  background-color: var(--asuka-overlay-control);
  box-shadow: inset 0 0 0 1px var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme] ${DIRECTORY} [class*='_column'] {
  padding-block: 6px;
  padding-inline-start: 6px;
}
body[data-asuka-school-theme] ${DIRECTORY} [class*='_millerRow'] button {
  min-height: 32px;
  padding-inline: 8px;
  border-radius: var(--dsw-radius-sm);
  box-shadow: none;
}
body[data-asuka-school-theme] ${DIRECTORY} [class*='_millerRow'] button:hover {
  background-color: var(--asuka-overlay-hover);
}
body[data-asuka-school-theme] ${DIRECTORY} [class*='_millerRow'] button[aria-current='true'] {
  background-color: var(--asuka-overlay-active);
  box-shadow: var(--asuka-crystal-bevel);
}
body[data-asuka-school-theme] ${MODAL} :is([class*='_footerBar'], [class*='_createActions']) button[class*='_outline'] {
  background-color: var(--asuka-overlay-control);
  border-color: var(--asuka-glass-edge);
}
body[data-asuka-school-theme] ${MODAL} :is([class*='_footerBar'], [class*='_createActions']) button[class*='_outline']:enabled:hover {
  background-color: var(--asuka-overlay-hover);
}
`;

// src/client/styles.ts
var STYLE_ID = "dsh-asuka-school-theme-styles";
var REDUCED_MOTION_STYLE_ID = "dsh-asuka-school-theme-reduced-motion-styles";
var ASUKA_STYLES = [
  FOUNDATION_STYLES,
  TOKENS_STYLES,
  PAGES_STYLES,
  SESSION_PANEL_STYLES,
  SETTINGS_STYLES,
  MENUS_STYLES,
  COMPOSER_STYLES,
  CONVERSATION_STYLES,
  FRAME_STYLES,
  RIGHTBAR_STYLES,
  FLOATING_STYLES,
  NAVIGATION_STYLES,
  CODE_BLOCK_STYLES,
  CONTROLS_STYLES,
  SESSION_TITLE_STYLES,
  CONTROL_OVERRIDES,
  `
${ASUKA_LIQUID_STYLES}
${ASUKA_OVERLAY_STYLES}
`
].join("");
function syncAsukaReducedMotionStyles(enabled) {
  if (typeof document === "undefined" || typeof document.getElementById !== "function") return;
  const style = document.getElementById(REDUCED_MOTION_STYLE_ID);
  if (style !== null && "disabled" in style) {
    style.disabled = !enabled;
  }
}
function installAsukaStyles() {
  if (typeof document === "undefined") return () => void 0;
  const existing = document.getElementById(STYLE_ID);
  if (existing !== null) return () => void 0;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = ASUKA_STYLES;
  const reducedStyle = document.createElement("style");
  reducedStyle.id = REDUCED_MOTION_STYLE_ID;
  reducedStyle.textContent = ASUKA_REDUCED_MOTION_STYLES;
  document.head.append(style, reducedStyle);
  reducedStyle.disabled = document.body?.getAttribute("data-asuka-school-reduce-motion") !== "true";
  return () => {
    reducedStyle.remove();
    style.remove();
  };
}

// src/client/themes/colors.ts
var ASUKA_COLORS = Object.freeze({
  schoolBlue: "#55758C",
  schoolBlueDark: "#30485D",
  ribbonRed: "#C7474F",
  ribbonRedDeep: "#A42F3A",
  hairOrange: "#D96A36",
  hairOrangeAction: "#B8522B",
  hairOrangeHover: "#CC6337",
  hairOrangeDeep: "#8E3C21",
  warmCream: "#F4F0E9",
  warmPaper: "#FCFAF4",
  tokyoSky: "#91B9D2",
  nightNavy: "#171C24",
  panelNavy: "#202934",
  ink: "#24313D",
  cloud: "#DDE6EC",
  success: "#4C8465",
  warning: "#B67825",
  error: "#B93845"
});

// src/client/themes/dark.ts
var asukaDarkTheme = {
  id: "asuka-school-dark",
  colorScheme: "dark",
  tokens: {
    "--asuka-code-block-sticky-mask": ASUKA_COLORS.nightNavy,
    "--dsw-alias-bg-base": ASUKA_COLORS.nightNavy,
    "--dsw-alias-bg-layer-1": ASUKA_COLORS.panelNavy,
    "--dsw-alias-bg-layer-2": "#26323E",
    "--dsw-alias-bg-layer-3": "#2C3946",
    "--dsw-alias-bg-overlay": "#26313C",
    "--dsw-alias-bg-mask-1": "rgba(23, 28, 36, 0.82)",
    "--dsw-alias-bg-mask-2": "rgba(23, 28, 36, 0.66)",
    "--dsw-alias-bg-mask-3": "rgba(23, 28, 36, 0.48)",
    "--dsw-alias-border-l1": "#344452",
    "--dsw-alias-border-l2": "#4A5E6E",
    "--dsw-alias-border-l3": "#617A8D",
    "--dsw-alias-border-l4": ASUKA_COLORS.tokyoSky,
    "--dsw-alias-brand-primary": "#E35A64",
    "--dsw-alias-brand-primary-invert": "#171C24",
    "--dsw-alias-brand-text": "#FF9A8D",
    "--dsw-alias-brand-primary-new-colorprimary-new-color": ASUKA_COLORS.hairOrange,
    "--dsw-alias-label-primary": "#F4F0E9",
    "--dsw-alias-label-primary-bluish": ASUKA_COLORS.hairOrangeHover,
    "--dsw-alias-label-secondary": "#C5D2D8",
    "--dsw-alias-label-tertiary": "#9DADB7",
    "--dsw-alias-label-caption": "#AAB9C0",
    "--dsw-alias-label-dimmed": "#73838D",
    "--dsw-alias-label-primary-inverted": "#171C24",
    "--dsw-alias-button-primary-fill": "#E35A64",
    "--dsw-alias-button-primary-hover": "#F06E73",
    "--dsw-alias-button-primary-dimmed": "#77424C",
    "--dsw-alias-button-info-fill": ASUKA_COLORS.hairOrange,
    "--dsw-alias-button-info-hover": ASUKA_COLORS.hairOrangeHover,
    "--dsw-alias-button-elevated-fill": "#2A3744",
    "--dsw-alias-button-floating-fill": "#2A3744",
    "--dsw-alias-button-floating-hover": "#354656",
    "--dsw-alias-button-ghost-active-fill": "#354A57",
    "--dsw-alias-button-ghost-active-border": ASUKA_COLORS.tokyoSky,
    "--dsw-alias-interactive-bg-hover": "#2D3C48",
    "--dsw-alias-interactive-bg-active": "#3B4E5B",
    "--dsw-alias-interactive-bg-hover-accent": "#51333A",
    "--dsw-alias-state-error-primary": "#F17C82",
    "--dsw-alias-state-error-secondary": "#512E37",
    "--dsw-alias-state-success-primary": "#79B58D",
    "--dsw-alias-state-success-secondary": "#293F35",
    "--dsw-alias-state-success-tertiary": "#202F29",
    "--dsw-alias-state-business-primary": ASUKA_COLORS.hairOrange,
    "--dsw-alias-state-business-tertiary": "#4D2D25",
    "--dsw-alias-state-warn-primary": "#E9AF58",
    "--dsw-alias-state-warn-secondary": "#4C3A20",
    "--dsw-alias-state-warn-tertiary": "#382D1D",
    "--dsw-alias-state-warn-label": "#F2C877",
    "--dsw-alias-markdown-code-block": "#10161D",
    "--dsw-alias-markdown-code-block-banner": "#1B2731",
    "--dsw-alias-markdown-inline-code": "#32323A",
    "--dsw-alias-scrollbar-bg-l1": "#24313C",
    "--dsw-alias-scrollbar-bg-l2": "#344452",
    "--dsw-alias-scrollbar-hover-l1": ASUKA_COLORS.tokyoSky,
    "--dsw-alias-scrollbar-hover-l2": "#B7D7E7",
    "--dsw-specific-sidebar-fill": "#1C2731",
    "--dsw-specific-sidebar-nav-item-active": "#2E4351",
    "--dsw-specific-sidebar-nav-item-active-accent": "#F19863",
    "--dsw-specific-sidebar-nav-item-hover": "#273641",
    "--dsw-specific-bubble": "#25313C",
    "--dsw-specific-bubble-highlight": "#30343C",
    "--dsw-specific-input-major": "#202C36",
    "--dsw-static-deepseek-400": ASUKA_COLORS.hairOrangeHover,
    "--dsw-static-deepseek-450": ASUKA_COLORS.hairOrange,
    "--dsw-static-deepseek-500": ASUKA_COLORS.hairOrangeAction,
    "--dsw-static-deepseek-600": ASUKA_COLORS.hairOrangeDeep,
    "--shiki-background": "#10161D",
    "--shiki-foreground": "#E8EEF1",
    "--shiki-token-comment": "#7893A5",
    "--shiki-token-keyword": "#F09270",
    "--shiki-token-string": "#AED49A",
    "--shiki-token-function": "#F3C778",
    "--shiki-token-constant": "#E2A6C9",
    "--shiki-token-parameter": "#D7E1E5",
    "--shiki-token-punctuation": "#AEBEC7"
  }
};

// src/client/themes/light.ts
var noonTokens = {
  "--asuka-code-block-sticky-mask": "#E8E9E4",
  "--dsw-alias-bg-base": "rgba(232, 233, 228, 0.84)",
  "--dsw-alias-bg-layer-1": "rgba(244, 243, 237, 0.92)",
  "--dsw-alias-bg-layer-2": "rgba(236, 237, 232, 0.9)",
  "--dsw-alias-bg-layer-3": "rgba(224, 225, 218, 0.92)",
  "--dsw-alias-bg-overlay": "rgba(248, 247, 241, 0.94)",
  "--dsw-alias-bg-mask-1": "rgba(224, 228, 224, 0.92)",
  "--dsw-alias-bg-mask-2": "rgba(230, 233, 229, 0.7)",
  "--dsw-alias-bg-mask-3": "rgba(238, 240, 235, 0.36)",
  "--dsw-alias-border-l1": "#D7D1C5",
  "--dsw-alias-border-l2": "#B9C7D0",
  "--dsw-alias-border-l3": "#98ADBA",
  "--dsw-alias-border-l4": ASUKA_COLORS.schoolBlue,
  "--dsw-alias-brand-primary": ASUKA_COLORS.ribbonRed,
  "--dsw-alias-brand-primary-invert": "#FFFFFF",
  "--dsw-alias-brand-text": ASUKA_COLORS.ribbonRedDeep,
  "--dsw-alias-brand-primary-new-colorprimary-new-color": ASUKA_COLORS.hairOrangeAction,
  "--dsw-alias-label-primary": ASUKA_COLORS.ink,
  "--dsw-alias-label-primary-bluish": ASUKA_COLORS.hairOrangeDeep,
  "--dsw-alias-label-secondary": "#354B59",
  "--dsw-alias-label-tertiary": "#465C69",
  "--dsw-alias-label-caption": "#405663",
  "--dsw-alias-label-dimmed": "#536874",
  "--dsw-alias-label-primary-inverted": "#FFFFFF",
  "--dsw-alias-button-primary-fill": ASUKA_COLORS.ribbonRed,
  "--dsw-alias-button-primary-hover": ASUKA_COLORS.ribbonRedDeep,
  "--dsw-alias-button-primary-dimmed": "#D98C91",
  "--dsw-alias-button-info-fill": ASUKA_COLORS.hairOrangeAction,
  "--dsw-alias-button-info-hover": ASUKA_COLORS.hairOrangeHover,
  "--dsw-alias-button-elevated-fill": "#FFFFFF",
  "--dsw-alias-button-floating-fill": "#FFFFFF",
  "--dsw-alias-button-floating-hover": "#F0E8DD",
  "--dsw-alias-button-ghost-active-fill": "#DCE6E8",
  "--dsw-alias-button-ghost-active-border": ASUKA_COLORS.schoolBlue,
  "--dsw-alias-interactive-bg-hover": "#E7EEF0",
  "--dsw-alias-interactive-bg-active": "#D4E0E4",
  "--dsw-alias-interactive-bg-hover-accent": "#F3DEE0",
  "--dsw-alias-state-error-primary": ASUKA_COLORS.error,
  "--dsw-alias-state-error-secondary": "#F6DFE1",
  "--dsw-alias-state-success-primary": ASUKA_COLORS.success,
  "--dsw-alias-state-success-secondary": "#DEEEE3",
  "--dsw-alias-state-success-tertiary": "#F2F8F3",
  "--dsw-alias-state-business-primary": ASUKA_COLORS.hairOrangeAction,
  "--dsw-alias-state-business-tertiary": "#F4D7C8",
  "--dsw-alias-state-warn-primary": ASUKA_COLORS.warning,
  "--dsw-alias-state-warn-secondary": "#F8ECD8",
  "--dsw-alias-state-warn-tertiary": "#FFF8EB",
  "--dsw-alias-state-warn-label": "#754B13",
  "--dsw-alias-markdown-code-block": "#24313D",
  "--dsw-alias-markdown-code-block-banner": "#F3E8DB",
  "--dsw-alias-markdown-inline-code": "#EEE1D1",
  "--dsw-alias-scrollbar-bg-l1": "#E3DFD7",
  "--dsw-alias-scrollbar-bg-l2": "#D4D0C8",
  "--dsw-alias-scrollbar-hover-l1": ASUKA_COLORS.schoolBlue,
  "--dsw-alias-scrollbar-hover-l2": ASUKA_COLORS.schoolBlueDark,
  "--dsw-specific-sidebar-fill": "rgba(220, 228, 228, 0.97)",
  "--dsw-specific-sidebar-nav-item-active": "rgba(200, 216, 223, 0.98)",
  "--dsw-specific-sidebar-nav-item-active-accent": ASUKA_COLORS.hairOrange,
  "--dsw-specific-sidebar-nav-item-hover": "rgba(234, 240, 240, 0.98)",
  "--dsw-specific-bubble": "rgba(255, 253, 248, 0.94)",
  "--dsw-specific-bubble-highlight": "rgba(244, 234, 222, 0.94)",
  "--dsw-specific-input-major": "rgba(255, 253, 248, 0.96)",
  "--dsw-static-deepseek-400": ASUKA_COLORS.hairOrangeHover,
  "--dsw-static-deepseek-450": ASUKA_COLORS.hairOrange,
  "--dsw-static-deepseek-500": ASUKA_COLORS.hairOrangeAction,
  "--dsw-static-deepseek-600": ASUKA_COLORS.hairOrangeDeep,
  "--shiki-background": "#24313D",
  "--shiki-foreground": "#E7EDF0",
  "--shiki-token-comment": "#91B9D2",
  "--shiki-token-keyword": "#F19863",
  "--shiki-token-string": "#B9D8A7",
  "--shiki-token-function": "#F3C988",
  "--shiki-token-constant": "#D9A5C7",
  "--shiki-token-parameter": "#DDE6EC",
  "--shiki-token-punctuation": "#B7C7D0"
};
var asukaNoonTheme = {
  id: "asuka-school-noon",
  colorScheme: "light",
  tokens: noonTokens
};
var asukaMorningTheme = {
  id: "asuka-school-morning",
  colorScheme: "light",
  tokens: {
    ...noonTokens,
    "--asuka-code-block-sticky-mask": "#DBC4B0",
    "--dsw-alias-bg-base": "rgba(235, 215, 196, 0.82)",
    "--dsw-alias-bg-layer-1": "rgba(248, 234, 220, 0.92)",
    "--dsw-alias-bg-layer-2": "rgba(241, 220, 201, 0.9)",
    "--dsw-alias-bg-layer-3": "rgba(229, 199, 176, 0.92)",
    "--dsw-alias-bg-overlay": "rgba(251, 240, 229, 0.94)",
    "--dsw-alias-bg-mask-1": "rgba(104, 59, 36, 0.9)",
    "--dsw-alias-bg-mask-2": "rgba(188, 118, 74, 0.68)",
    "--dsw-alias-bg-mask-3": "rgba(239, 197, 151, 0.34)",
    "--dsw-alias-label-primary-bluish": ASUKA_COLORS.hairOrangeDeep,
    "--dsw-specific-sidebar-fill": "rgba(235, 222, 207, 0.97)",
    "--dsw-specific-sidebar-nav-item-active": "rgba(224, 199, 180, 0.98)",
    "--dsw-specific-sidebar-nav-item-hover": "rgba(246, 232, 218, 0.98)",
    "--dsw-specific-bubble": "rgba(255, 249, 242, 0.94)",
    "--dsw-specific-bubble-highlight": "rgba(246, 226, 208, 0.94)",
    "--dsw-specific-input-major": "rgba(255, 249, 242, 0.96)",
    "--dsw-alias-markdown-code-block": "#3D302C",
    "--dsw-alias-markdown-code-block-banner": "#F0D8C2"
  }
};

// src/client/presentation.ts
var THEME_ATTRIBUTE = "data-asuka-school-theme";
var REDUCED_MOTION_ATTRIBUTE = "data-asuka-school-reduce-motion";
var baseline;
function asukaThemeForMode(mode, period = "noon") {
  if (mode === "after-class") return period === "morning" ? asukaMorningTheme : asukaNoonTheme;
  if (mode === "tokyo3-night") return asukaDarkTheme;
  return void 0;
}
function applyAsukaPresentation(mode, period = "noon", reduceMotion = false) {
  if (typeof document === "undefined" || document.body === null) return;
  const definition = asukaThemeForMode(mode, period);
  if (definition === void 0) {
    clearAsukaPresentation();
    return;
  }
  const body = document.body;
  const root = document.documentElement;
  if (baseline === void 0) {
    baseline = {
      darkTheme: body.hasAttribute("data-ds-dark-theme"),
      colorScheme: readInlineProperty(root, "color-scheme"),
      tokens: /* @__PURE__ */ new Map()
    };
  }
  body.setAttribute(THEME_ATTRIBUTE, definition.colorScheme);
  body.setAttribute(REDUCED_MOTION_ATTRIBUTE, String(reduceMotion));
  syncAsukaReducedMotionStyles(reduceMotion);
  body.toggleAttribute("data-ds-dark-theme", definition.colorScheme === "dark");
  root.style.setProperty("color-scheme", definition.colorScheme, "important");
  const draft = document.createElement("div");
  draft.style.cssText = body.style.cssText;
  let changed = false;
  for (const [name, value] of Object.entries(definition.tokens)) {
    if (!baseline.tokens.has(name)) baseline.tokens.set(name, readInlineProperty(body, name));
    if (body.style.getPropertyValue(name) !== value || body.style.getPropertyPriority(name) !== "important") {
      draft.style.setProperty(name, value, "important");
      changed = true;
    }
  }
  if (changed) body.style.cssText = draft.style.cssText;
}
function clearAsukaPresentation() {
  if (typeof document === "undefined" || document.body === null || baseline === void 0) return;
  const body = document.body;
  const root = document.documentElement;
  body.removeAttribute(THEME_ATTRIBUTE);
  body.removeAttribute(REDUCED_MOTION_ATTRIBUTE);
  syncAsukaReducedMotionStyles(false);
  body.toggleAttribute("data-ds-dark-theme", baseline.darkTheme);
  writeInlineProperty(root, "color-scheme", baseline.colorScheme);
  const draft = document.createElement("div");
  draft.style.cssText = body.style.cssText;
  for (const [name, property] of baseline.tokens) writeInlineProperty(draft, name, property);
  if (body.style.cssText !== draft.style.cssText) body.style.cssText = draft.style.cssText;
  baseline = void 0;
}
function readInlineProperty(element, name) {
  return {
    value: element.style.getPropertyValue(name),
    priority: element.style.getPropertyPriority(name)
  };
}
function writeInlineProperty(element, name, property) {
  if (property.value === "") element.style.removeProperty(name);
  else element.style.setProperty(name, property.value, property.priority);
}

// src/shared/wallpapers.ts
var WALLPAPER_ROUTE_PREFIX = "/asuka-school/assets";
var WALLPAPER_ASSET_VERSION = "2.2.1";
var WALLPAPER_ASSET_NAMES = Object.freeze({
  morning: "asuka-after-class.webp",
  noon: "asuka-noon.webp",
  night: "asuka-tokyo3-night.webp"
});
var WALLPAPER_LAYER_PROFILES = Object.freeze({
  morning: {
    maskStart: "rgba(104, 59, 36, 0.90)",
    maskMiddle: "rgba(188, 118, 74, 0.68)",
    maskEnd: "rgba(239, 197, 151, 0.34)",
    filter: "saturate(0.86) sepia(0.14) brightness(0.9) contrast(0.96)"
  },
  noon: {
    maskStart: "rgba(224, 228, 224, 0.92)",
    maskMiddle: "rgba(230, 233, 229, 0.70)",
    maskEnd: "rgba(238, 240, 235, 0.36)",
    filter: "saturate(0.72) brightness(0.88) contrast(0.96)"
  },
  night: {
    maskStart: "rgba(23, 28, 36, 0.90)",
    maskMiddle: "rgba(23, 28, 36, 0.70)",
    maskEnd: "rgba(23, 28, 36, 0.42)",
    filter: "saturate(0.94) brightness(0.9) contrast(1.02)"
  }
});
function wallpaperLayerProfileForPeriod(period) {
  return WALLPAPER_LAYER_PROFILES[period];
}
function wallpaperAssetUrl(period) {
  return `${WALLPAPER_ROUTE_PREFIX}/${WALLPAPER_ASSET_NAMES[period]}?v=${WALLPAPER_ASSET_VERSION}`;
}
function wallpaperOpacityForPeriod(opacity, _period) {
  return Math.min(1, Math.max(0, Math.round(opacity * 100) / 100));
}

// src/client/wallpaper/optics-state.ts
var state;
var subscribers = /* @__PURE__ */ new Set();
function readWallpaperVisualState() {
  return state;
}
function publishWallpaperVisualState(next) {
  state = next;
  for (const subscriber of subscribers) subscriber(next);
}
function subscribeWallpaperVisualState(subscriber) {
  subscribers.add(subscriber);
  if (state !== void 0) subscriber(state);
  return () => subscribers.delete(subscriber);
}

// src/client/wallpaper/runtime.ts
var ATTRIBUTE_ENABLED = "data-asuka-school-wallpaper";
var ATTRIBUTE_MODE = "data-asuka-school-mode";
var ATTRIBUTE_DETAILS = "data-asuka-school-details";
var ATTRIBUTE_REDUCED_MOTION = "data-asuka-school-reduce-motion";
var ATTRIBUTE_SCENE = "data-asuka-school-scene";
var WALLPAPER_ROOT_ID = "asuka-school-wallpaper-root";
var WALLPAPER_LAYER_CLASS = "asuka-school-wallpaper-layer";
var activeLayerIndex = 0;
var activePeriod;
var pendingPeriod;
var requestToken = 0;
var preloadTimer;
var preloadIdleHandle;
var preloadFallbackTimer;
var preloaded;
var decodedImages = /* @__PURE__ */ new Map();
var wallpaperEnabled = false;
var autoPreloadEnabled = false;
var preloadGeneration = 0;
var scheduledFrames = /* @__PURE__ */ new Set();
var scheduledFrameFallbacks = /* @__PURE__ */ new Set();
var CROSSFADE_DURATION_MS = 560;
var CROSSFADE_SETTLE_MS = 620;
var currentOpacity = 0.12;
var currentBlurPx = 0;
var currentImage;
var previousImage;
var previousPeriod;
var previousProfile;
var transitionStartedAt = 0;
var currentReduceMotion = false;
function publishVisualState(period = activePeriod ?? "morning") {
  publishWallpaperVisualState({
    enabled: wallpaperEnabled && currentImage !== void 0,
    period,
    opacity: currentOpacity,
    blurPx: currentBlurPx,
    profile: wallpaperLayerProfileForPeriod(period),
    currentImage,
    previousImage,
    previousPeriod,
    previousProfile,
    transitionStartedAt,
    transitionDurationMs: currentReduceMotion ? 0 : CROSSFADE_DURATION_MS
  });
}
function applyWallpaper(settings, period) {
  if (typeof document === "undefined" || document.body === null) return;
  const body = document.body;
  const enabled = settings.mode !== "off" && settings.wallpaperEnabled;
  wallpaperEnabled = enabled;
  autoPreloadEnabled = enabled && settings.wallpaperPeriod === "auto";
  currentReduceMotion = settings.reduceMotion;
  body.setAttribute(ATTRIBUTE_ENABLED, enabled ? "true" : "false");
  body.setAttribute(ATTRIBUTE_MODE, settings.mode);
  body.setAttribute(ATTRIBUTE_DETAILS, settings.decorativeDetails ? "true" : "false");
  body.setAttribute(ATTRIBUTE_REDUCED_MOTION, settings.reduceMotion ? "true" : "false");
  syncAsukaReducedMotionStyles(settings.reduceMotion);
  body.setAttribute(ATTRIBUTE_SCENE, period);
  const root = document.getElementById(WALLPAPER_ROOT_ID);
  if (!enabled) {
    requestToken += 1;
    pendingPeriod = void 0;
    cancelScheduledFrames();
    cancelPreload();
    preloaded = void 0;
    if (root !== null) root.dataset.enabled = "false";
    publishVisualState(period);
    return;
  }
  const created = root === null;
  const layers = getWallpaperLayers(root ?? createWallpaperRoot());
  const wallpaperRoot = layers[0].parentElement;
  const wasEnabled = wallpaperRoot.dataset.enabled === "true";
  updateWallpaperAppearance(settings.wallpaperOpacity, settings.wallpaperBlurPx, period);
  if (period === activePeriod) {
    if (pendingPeriod !== void 0) {
      requestToken += 1;
      pendingPeriod = void 0;
    }
    if (!wasEnabled) {
      const token2 = ++requestToken;
      cancelScheduledFrames();
      wallpaperRoot.dataset.enabled = "false";
      scheduleFrame(() => {
        if (token2 !== requestToken || !wallpaperEnabled || !wallpaperRoot.isConnected) return;
        wallpaperRoot.dataset.enabled = "true";
      });
    }
    if (autoPreloadEnabled) scheduleNextPreload(period);
    else cancelPreload();
    return;
  }
  if (period === pendingPeriod) return;
  pendingPeriod = period;
  const token = ++requestToken;
  cancelScheduledFrames();
  cancelPreload();
  const url = wallpaperAssetUrl(period);
  const isCurrent = () => token === requestToken && pendingPeriod === period;
  void ensurePeriodReady(period, url, isCurrent).then((ready) => {
    if (!isCurrent()) return;
    if (!ready) {
      pendingPeriod = void 0;
      return;
    }
    commitWallpaperScene(wallpaperRoot, period, url, created, token);
  });
}
function updateWallpaperAppearance(opacity, blurPx, period) {
  currentOpacity = wallpaperOpacityForPeriod(opacity, period);
  currentBlurPx = blurPx;
  if (typeof document === "undefined") return;
  const root = document.getElementById(WALLPAPER_ROOT_ID);
  if (root === null) {
    publishVisualState(period);
    return;
  }
  root.style.setProperty("--asuka-wallpaper-opacity", String(currentOpacity));
  root.style.setProperty("--asuka-wallpaper-blur", `${blurPx}px`);
  publishVisualState(activePeriod ?? period);
}
function commitWallpaperScene(wallpaperRoot, period, url, created, token) {
  const layers = getWallpaperLayers(wallpaperRoot);
  const nextIndex = activePeriod === void 0 ? activeLayerIndex : 1 - activeLayerIndex;
  const nextLayer = layers[nextIndex];
  const previousLayer = layers[1 - nextIndex];
  const profile = wallpaperLayerProfileForPeriod(period);
  const decoded = decodedImages.get(url)?.image;
  if (decoded === void 0) return;
  nextLayer.style.setProperty("--asuka-wallpaper-image", `url("${url}")`);
  nextLayer.style.setProperty("--asuka-wallpaper-mask-start", profile.maskStart);
  nextLayer.style.setProperty("--asuka-wallpaper-mask-middle", profile.maskMiddle);
  nextLayer.style.setProperty("--asuka-wallpaper-mask-end", profile.maskEnd);
  nextLayer.style.setProperty("--asuka-wallpaper-filter", profile.filter);
  nextLayer.dataset.active = "false";
  if (created) wallpaperRoot.dataset.enabled = "false";
  scheduleFrame(() => {
    if (token !== requestToken || !wallpaperEnabled || !wallpaperRoot.isConnected) return;
    scheduleFrame((timestamp) => {
      if (token !== requestToken || !wallpaperEnabled || !wallpaperRoot.isConnected) return;
      wallpaperRoot.dataset.enabled = "true";
      nextLayer.dataset.active = "true";
      previousLayer.dataset.active = "false";
      previousImage = currentImage && currentImage !== decoded ? currentImage : void 0;
      previousPeriod = previousImage ? activePeriod : void 0;
      previousProfile = previousPeriod ? wallpaperLayerProfileForPeriod(previousPeriod) : void 0;
      currentImage = decoded;
      transitionStartedAt = timestamp;
      activeLayerIndex = nextIndex;
      activePeriod = period;
      pendingPeriod = void 0;
      publishVisualState(period);
      if (autoPreloadEnabled) scheduleNextPreload(period);
    });
  });
}
function clearWallpaper() {
  if (typeof document === "undefined") return;
  requestToken += 1;
  wallpaperEnabled = false;
  autoPreloadEnabled = false;
  pendingPeriod = void 0;
  cancelScheduledFrames();
  cancelPreload();
  preloaded = void 0;
  decodedImages.clear();
  currentImage = void 0;
  previousImage = void 0;
  previousPeriod = void 0;
  previousProfile = void 0;
  transitionStartedAt = 0;
  const body = document.body;
  body.removeAttribute(ATTRIBUTE_ENABLED);
  body.removeAttribute(ATTRIBUTE_MODE);
  body.removeAttribute(ATTRIBUTE_DETAILS);
  body.removeAttribute(ATTRIBUTE_REDUCED_MOTION);
  syncAsukaReducedMotionStyles(false);
  body.removeAttribute(ATTRIBUTE_SCENE);
  document.getElementById(WALLPAPER_ROOT_ID)?.remove();
  activeLayerIndex = 0;
  activePeriod = void 0;
  publishWallpaperVisualState(void 0);
}
function loadAndDecodeImage(url) {
  if (typeof Image === "undefined") return Promise.resolve(true);
  const cached = decodedImages.get(url);
  if (cached !== void 0) return cached.ready;
  const image = new Image();
  const ready = new Promise((resolve) => {
    const finish = (success) => {
      image.onload = null;
      image.onerror = null;
      if (!success && decodedImages.get(url)?.image === image) decodedImages.delete(url);
      resolve(success);
    };
    image.onload = () => {
      if (typeof image.decode !== "function") {
        finish(true);
        return;
      }
      void image.decode().then(() => finish(true), () => finish(true));
    };
    image.onerror = () => finish(false);
  });
  decodedImages.set(url, { image, ready });
  image.src = url;
  return ready;
}
function ensurePeriodReady(period, url, isCurrent) {
  if (preloaded?.period !== period) return loadForScene(url, isCurrent);
  const candidate = preloaded;
  return candidate.ready.then((ready) => ready ? true : loadForScene(url, isCurrent)).finally(() => {
    if (isCurrent() && preloaded === candidate) preloaded = void 0;
  });
}
async function loadForScene(url, isCurrent) {
  if (!isCurrent()) return false;
  if (await loadAndDecodeImage(url)) return true;
  return isCurrent() && loadAndDecodeImage(url);
}
function scheduleNextPreload(period) {
  cancelPreload();
  const generation = preloadGeneration;
  preloadTimer = setTimeout(() => {
    preloadTimer = void 0;
    if (generation !== preloadGeneration || !autoPreloadEnabled || !canPreload()) return;
    const nextPeriod = period === "morning" ? "noon" : period === "noon" ? "night" : "morning";
    const token = requestToken;
    const preload = () => {
      preloadIdleHandle = void 0;
      preloadFallbackTimer = void 0;
      if (generation !== preloadGeneration || !autoPreloadEnabled || token !== requestToken || activePeriod !== period) return;
      preloaded = { period: nextPeriod, ready: loadAndDecodeImage(wallpaperAssetUrl(nextPeriod)) };
    };
    const idle = window.requestIdleCallback;
    if (typeof idle === "function") preloadIdleHandle = idle(preload);
    else preloadFallbackTimer = setTimeout(preload, 0);
  }, CROSSFADE_SETTLE_MS);
}
function cancelPreload() {
  preloadGeneration += 1;
  if (preloadTimer !== void 0) clearTimeout(preloadTimer);
  preloadTimer = void 0;
  if (preloadIdleHandle !== void 0 && typeof window !== "undefined") {
    const cancelIdle = window.cancelIdleCallback;
    if (typeof cancelIdle === "function") cancelIdle(preloadIdleHandle);
  }
  preloadIdleHandle = void 0;
  if (preloadFallbackTimer !== void 0) clearTimeout(preloadFallbackTimer);
  preloadFallbackTimer = void 0;
}
function canPreload() {
  if (document.visibilityState === "hidden") return false;
  if (typeof navigator === "undefined") return true;
  const connection = navigator.connection;
  if (connection?.saveData === true) return false;
  return connection?.effectiveType !== "slow-2g" && connection?.effectiveType !== "2g";
}
function scheduleFrame(callback) {
  if (typeof requestAnimationFrame === "function") {
    const handle2 = requestAnimationFrame((timestamp) => {
      scheduledFrames.delete(handle2);
      callback(timestamp);
    });
    scheduledFrames.add(handle2);
    return;
  }
  const handle = setTimeout(() => {
    scheduledFrameFallbacks.delete(handle);
    callback(typeof performance !== "undefined" ? performance.now() : Date.now());
  }, 0);
  scheduledFrameFallbacks.add(handle);
}
function cancelScheduledFrames() {
  if (typeof cancelAnimationFrame === "function") {
    for (const handle of scheduledFrames) cancelAnimationFrame(handle);
  }
  scheduledFrames.clear();
  for (const handle of scheduledFrameFallbacks) clearTimeout(handle);
  scheduledFrameFallbacks.clear();
}
function createWallpaperRoot() {
  const root = document.createElement("div");
  root.id = WALLPAPER_ROOT_ID;
  root.setAttribute("aria-hidden", "true");
  root.dataset.enabled = "false";
  for (let index = 0; index < 2; index += 1) {
    const layer = document.createElement("div");
    layer.className = WALLPAPER_LAYER_CLASS;
    layer.dataset.active = "false";
    root.append(layer);
  }
  document.body.prepend(root);
  return root;
}
function getWallpaperLayers(root) {
  const layers = Array.from(root.getElementsByClassName(WALLPAPER_LAYER_CLASS));
  if (layers.length !== 2) {
    root.replaceChildren();
    activeLayerIndex = 0;
    activePeriod = void 0;
    for (let index = 0; index < 2; index += 1) {
      const layer = document.createElement("div");
      layer.className = WALLPAPER_LAYER_CLASS;
      layer.dataset.active = "false";
      root.append(layer);
    }
    return getWallpaperLayers(root);
  }
  return [layers[0], layers[1]];
}

// src/client/controller.ts
function createAsukaThemeController(options) {
  const { settings, syncView } = options;
  const fields = Object.keys(DEFAULT_ASUKA_SETTINGS);
  const pending = /* @__PURE__ */ new Map();
  const lastWriteByField = /* @__PURE__ */ new Map();
  const failedFields = /* @__PURE__ */ new Set();
  const previews = {};
  let generation = 0;
  let draining = false;
  let inFlight;
  let slowTimer;
  let savingSlowly = false;
  let stopThemeEffects;
  let sceneTimer;
  let applied;
  let disposed = false;
  const cancelSceneTimer = () => {
    if (sceneTimer !== void 0) clearTimeout(sceneTimer);
    sceneTimer = void 0;
  };
  const syncFromSettings = (reselectWallpaper = false) => {
    if (disposed) return;
    const snapshot = settings.getSnapshot();
    const writable = snapshot.status === "ready" && snapshot.writable;
    const persisted = snapshot.value ?? DEFAULT_ASUKA_SETTINGS;
    let current = persisted;
    if (writable) {
      for (const { patch } of pending.values()) {
        current = patch === null ? persisted : { ...current, ...patch };
      }
    }
    if (!writable || current.mode === "off") {
      delete previews.wallpaperOpacity;
      delete previews.wallpaperBlurPx;
    }
    const now = /* @__PURE__ */ new Date();
    const period = resolveWallpaperPeriod(current.wallpaperPeriod, now);
    syncView({
      status: snapshot.status,
      writable,
      settings: current,
      scene: current.mode === "off" ? "off" : period,
      writeFailed: failedFields.size > 0,
      savingSlowly: writable && savingSlowly
    });
    if (snapshot.status !== "ready" && snapshot.value === void 0) {
      cancelSceneTimer();
      return;
    }
    const presentationMode = resolveAsukaPresentationMode(current.mode, current.wallpaperPeriod, period);
    const previous = applied;
    if (presentationMode === "off") {
      stopThemeEffects?.();
      stopThemeEffects = void 0;
    }
    if (previous === void 0 || previous.presentationMode !== presentationMode || previous.period !== period || previous.settings.reduceMotion !== current.reduceMotion) {
      applyAsukaPresentation(presentationMode, period, current.reduceMotion);
    }
    const wallpaperStructureChanged = previous === void 0 || previous.period !== period || previous.settings.mode !== current.mode || previous.settings.wallpaperEnabled !== current.wallpaperEnabled || previous.settings.wallpaperPeriod !== current.wallpaperPeriod || previous.settings.decorativeDetails !== current.decorativeDetails || previous.settings.reduceMotion !== current.reduceMotion;
    const appearance = { ...current, ...previews };
    if (wallpaperStructureChanged || reselectWallpaper) applyWallpaper(appearance, period);
    else if (previous.settings.wallpaperOpacity !== appearance.wallpaperOpacity || previous.settings.wallpaperBlurPx !== appearance.wallpaperBlurPx) {
      updateWallpaperAppearance(appearance.wallpaperOpacity, appearance.wallpaperBlurPx, period);
    }
    applied = { settings: appearance, period, presentationMode };
    if (presentationMode !== "off") stopThemeEffects ??= options.installThemeEffects?.();
    if (current.mode === "off" || current.wallpaperPeriod !== "auto") cancelSceneTimer();
    else if (sceneTimer === void 0 || previous?.period !== period) {
      cancelSceneTimer();
      sceneTimer = setTimeout(() => {
        sceneTimer = void 0;
        syncFromSettings();
      }, millisecondsUntilNextWallpaperPeriod(now));
    }
  };
  const canWrite = () => {
    const { status, writable } = settings.getSnapshot();
    return status === "ready" && writable;
  };
  const drainWrites = async () => {
    if (draining) return;
    draining = true;
    try {
      while (pending.size > 0) {
        const [id, { keys, send }] = pending.entries().next().value;
        inFlight = id;
        let accepted;
        try {
          accepted = canWrite() && await send();
        } catch {
          accepted = false;
        }
        if (disposed) return;
        inFlight = void 0;
        pending.delete(id);
        if (!pending.size) {
          clearTimeout(slowTimer);
          slowTimer = void 0;
          savingSlowly = false;
        }
        if (!accepted) {
          for (const field of keys) {
            if (lastWriteByField.get(field) === id) failedFields.add(field);
          }
        }
        syncFromSettings();
      }
    } finally {
      draining = false;
    }
  };
  const write = (keys, patch, send, reselectWallpaper = false) => {
    if (disposed) return;
    if (!canWrite()) {
      syncFromSettings();
      return;
    }
    const id = ++generation;
    for (const [older, queued] of pending) {
      if (older !== inFlight && queued.keys.every((field) => keys.includes(field))) pending.delete(older);
    }
    pending.set(id, { keys, patch, send });
    if (slowTimer === void 0) {
      slowTimer = setTimeout(() => {
        savingSlowly = true;
        syncFromSettings();
      }, 3e3);
    }
    for (const field of keys) {
      lastWriteByField.set(field, id);
      failedFields.delete(field);
    }
    syncFromSettings(reselectWallpaper);
    void drainWrites();
  };
  const set = (field, value) => {
    if (disposed) return;
    if (field === "wallpaperOpacity") delete previews.wallpaperOpacity;
    if (field === "wallpaperBlurPx") delete previews.wallpaperBlurPx;
    write([field], { [field]: value }, () => settings.set(field, value));
  };
  const preview = (field, value) => {
    if (disposed) return;
    if (value === void 0) delete previews[field];
    else if (canWrite()) previews[field] = value;
    syncFromSettings();
  };
  const unsubscribe = settings.subscribe(syncFromSettings);
  syncFromSettings();
  return {
    setMode: (mode) => {
      if (isAsukaMode(mode)) set("mode", mode);
    },
    setScene: (period) => {
      const mode = period === "night" ? "tokyo3-night" : "after-class";
      const scene = {
        mode,
        wallpaperEnabled: true,
        wallpaperPeriod: period
      };
      write(["mode", "wallpaperEnabled", "wallpaperPeriod"], scene, () => settings.mutate([
        { op: "set", path: ["mode"], value: mode },
        { op: "set", path: ["wallpaperEnabled"], value: true },
        { op: "set", path: ["wallpaperPeriod"], value: period }
      ]), true);
    },
    setWallpaperEnabled: (value) => set("wallpaperEnabled", Boolean(value)),
    setWallpaperPeriod: (value) => {
      if (isWallpaperPeriodPreference(value)) set("wallpaperPeriod", value);
    },
    setOpacity: (value) => set("wallpaperOpacity", clampOpacity(value)),
    setBlur: (value) => set("wallpaperBlurPx", clampBlur(value)),
    previewOpacity: (value) => preview("wallpaperOpacity", value === void 0 ? void 0 : clampOpacity(value)),
    previewBlur: (value) => preview("wallpaperBlurPx", value === void 0 ? void 0 : clampBlur(value)),
    setDecorativeDetails: (value) => set("decorativeDetails", Boolean(value)),
    setReduceMotion: (value) => set("reduceMotion", Boolean(value)),
    reset: () => {
      write(fields, null, () => settings.mutate(fields.map((field) => ({ op: "unset", path: [field] }))));
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      unsubscribe();
      cancelSceneTimer();
      clearTimeout(slowTimer);
      stopThemeEffects?.();
      stopThemeEffects = void 0;
      pending.clear();
      delete previews.wallpaperOpacity;
      delete previews.wallpaperBlurPx;
      clearAsukaPresentation();
      clearWallpaper();
      applied = void 0;
    }
  };
}

// src/client/locales.ts
var ASUKA_LOCALE_NAMESPACE = "settings.asuka-school";
var asukaLocales = {
  zh: {
    "quick.kicker": "ASUKA // 02",
    "quick.label": "Theme-Asuka",
    "quick.description": "\u9009\u62E9\u65E9\u3001\u4E2D\u3001\u665A\u573A\u666F\uFF0C\u6216\u8BA9 DeepSeek Harness \u4FDD\u6301\u539F\u6709\u5916\u89C2\u3002",
    "mode.off": "\u5173\u95ED",
    "mode.afterClass": "\u4E0A\u5B66\u8DEF\u4E0A",
    "mode.tokyo3Night": "\u4E1C\u4EAC-3 \u591C",
    "scene.morning": "\u4E0A\u5B66\u8DEF\u4E0A",
    "scene.noon": "\u5348\u95F4\u6559\u5BA4",
    "scene.night": "\u4E1C\u4EAC-3 \u591C",
    "scene.morningDetail": "\u6E05\u6668\u8857\u9053 \xB7 \u6821\u670D\u84DD \xB7 \u9886\u7ED3\u7EA2",
    "scene.noonDetail": "\u660E\u4EAE\u6559\u5BA4 \xB7 \u4E2D\u6027\u65E5\u5149 \xB7 \u7A97\u5916\u57CE\u5E02",
    "scene.nightDetail": "\u591C\u84DD \xB7 \u57CE\u5E02\u706F\u5149 \xB7 EVA-02 \u4F59\u70EC",
    "section.title": "Theme-Asuka",
    "section.kicker": "ASUKA // 02",
    "section.heading": "\u65E9\u4E2D\u665A\u7684\u5DE5\u4F5C\u53F0",
    "section.description": "\u4E0A\u5B66\u8DEF\u4E0A\u3001\u5348\u95F4\u6559\u5BA4\u4E0E\u4E1C\u4EAC-3 \u591C\uFF1B\u89C6\u89C9\u4E0A\u9C9C\u660E\uFF0C\u5DE5\u4F5C\u65F6\u4F9D\u65E7\u5B89\u9759\u3002",
    "section.themeLabel": "\u573A\u666F\u9884\u8BBE",
    "section.wallpaperLabel": "\u58C1\u7EB8",
    "section.wallpaperHint": "\u4EC5\u5728\u542F\u7528\u660E\u65E5\u9999\u4E3B\u9898\u65F6\u663E\u793A\uFF0C\u5E76\u59CB\u7EC8\u4FDD\u6301\u5728\u5DE5\u4F5C\u5185\u5BB9\u4E4B\u540E\u3002",
    "section.periodLabel": "\u573A\u666F\u65F6\u6BB5",
    "section.periodHint": "\u81EA\u52A8\u6A21\u5F0F\u6309\u672C\u673A\u65F6\u95F4\u5207\u6362\u914D\u8272\u548C\u58C1\u7EB8\u3002\u624B\u52A8\u9009\u62E9\u58C1\u7EB8\u65F6\u6BB5\u65F6\u6CBF\u7528\u573A\u666F\u9884\u8BBE\u7684\u660E\u6697\u6A21\u5F0F\u3002",
    "section.opacityLabel": "\u58C1\u7EB8\u900F\u660E\u5EA6",
    "section.opacityValue": "{value}%",
    "section.blurLabel": "\u58C1\u7EB8\u6A21\u7CCA",
    "section.blurValue": "{value}px",
    "section.decorativeLabel": "\u88C5\u9970\u7EC6\u8282",
    "section.decorativeHint": "\u663E\u793A\u6A59\u8272\u9009\u4E2D\u8F68\u3001\u4E3B\u9898\u4E13\u5C5E\u8BBE\u7F6E\u9875\u7EC6\u8282\u548C\u66F4\u9C9C\u660E\u7684\u73BB\u7483\u8FB9\u7F18\u9AD8\u5149\u3002",
    "section.motionLabel": "\u51CF\u5C11\u52A8\u6001\u6548\u679C",
    "section.motionHint": "\u5173\u95ED\u58C1\u7EB8\u6DE1\u5165\u3001\u4E3B\u9898\u8FC7\u6E21\u3001\u83DC\u5355\u52A8\u753B\u548C\u8DDF\u968F\u6307\u9488\u7684\u73BB\u7483\u9AD8\u5149\u3002",
    "section.assetsLabel": "\u516C\u5F00\u58C1\u7EB8\u8D44\u4EA7",
    "section.assetsValue": "3 \u5F20\u539F\u521B\u751F\u6210 WebP\uFF08\u65E9 / \u5348 / \u665A\uFF0C\u968F\u63D2\u4EF6\u53D1\u5E03\uFF09",
    "section.interface": "\u754C\u9762",
    "section.afterClassDetail": "\u6E05\u6668\u8857\u9053 \xB7 \u6821\u670D\u84DD \xB7 \u9886\u7ED3\u7EA2",
    "section.tokyo3NightDetail": "\u591C\u84DD \xB7 \u57CE\u5E02\u706F\u5149 \xB7 EVA-02 \u4F59\u70EC",
    "section.offDetail": "\u6062\u590D\u5F53\u524D DSH \u5916\u89C2",
    "section.reset": "\u91CD\u7F6E\u660E\u65E5\u9999\u8BBE\u7F6E",
    "section.loading": "\u6B63\u5728\u8BFB\u53D6 DSH \u8BBE\u7F6E\u2026",
    "section.unavailable": "\u5F53\u524D DSH \u5B9E\u4F8B\u672A\u63D0\u4F9B Theme-Asuka \u8BBE\u7F6E\u3002",
    "section.readOnly": "\u5F53\u524D DSH \u8BBE\u7F6E\u4E3A\u53EA\u8BFB\u3002",
    "section.writeFailed": "\u6709\u8BBE\u7F6E\u672A\u80FD\u4FDD\u5B58\uFF0C\u5DF2\u6062\u590D DSH \u5F53\u524D\u503C\u3002\u8BF7\u91CD\u8BD5\u3002",
    "section.savingSlowly": "\u6B63\u5728\u7B49\u5F85 DSH \u4FDD\u5B58\u8BBE\u7F6E\uFF0C\u8BF7\u7A0D\u5019\u2026",
    "timing.auto": "\u81EA\u52A8\uFF08\u6309\u672C\u673A\u65F6\u95F4\uFF09",
    "timing.morning": "\u65E9 \xB7 06:00\u201311:00",
    "timing.noon": "\u5348 \xB7 11:00\u201317:00",
    "timing.night": "\u665A \xB7 17:00\u2013\u6B21\u65E5 06:00",
    "sessionTitle.edit": "\u7F16\u8F91\u4F1A\u8BDD\u6807\u9898",
    "sessionTitle.field": "\u4F1A\u8BDD\u6807\u9898",
    "sessionTitle.confirm": "\u786E\u8BA4\u4FEE\u6539",
    "sessionTitle.cancel": "\u53D6\u6D88\u4FEE\u6539",
    "sessionTitle.saving": "\u6B63\u5728\u4FDD\u5B58\u4F1A\u8BDD\u6807\u9898",
    "sessionTitle.error": "\u65E0\u6CD5\u4FEE\u6539\u4F1A\u8BDD\u6807\u9898\uFF0C\u8BF7\u91CD\u8BD5\u3002"
  },
  en: {
    "quick.kicker": "ASUKA // 02",
    "quick.label": "Theme-Asuka",
    "quick.description": "Pick a morning, noon, or night scene, or leave DeepSeek Harness exactly as it is.",
    "mode.off": "Off",
    "mode.afterClass": "On the Way to School",
    "mode.tokyo3Night": "Tokyo-3 Night",
    "scene.morning": "On the Way to School",
    "scene.noon": "Noon Classroom",
    "scene.night": "Tokyo-3 Night",
    "scene.morningDetail": "Morning street \xB7 school blue \xB7 ribbon red",
    "scene.noonDetail": "Bright classroom \xB7 neutral daylight \xB7 city window",
    "scene.nightDetail": "Night navy \xB7 city light \xB7 EVA-02 ember",
    "section.title": "Theme-Asuka",
    "section.kicker": "ASUKA // 02",
    "section.heading": "A desk through the day",
    "section.description": "Morning commute, noon classroom, and Tokyo-3 night: lively to look at, quiet to work in.",
    "section.themeLabel": "Scene presets",
    "section.wallpaperLabel": "Wallpaper",
    "section.wallpaperHint": "Only appears while an Asuka theme is active and always stays behind your work.",
    "section.periodLabel": "Scene timing",
    "section.periodHint": "Auto changes the palette and wallpaper with local time. A manual wallpaper period keeps the preset\u2019s light or dark mode.",
    "section.opacityLabel": "Wallpaper opacity",
    "section.opacityValue": "{value}%",
    "section.blurLabel": "Wallpaper blur",
    "section.blurValue": "{value}px",
    "section.decorativeLabel": "Decorative details",
    "section.decorativeHint": "Show the orange selection rail, Asuka-specific settings details and stronger glass rim highlights.",
    "section.motionLabel": "Reduce motion",
    "section.motionHint": "Disable wallpaper fades, theme transitions, menu animations and pointer-following glass highlights.",
    "section.assetsLabel": "Public wallpaper assets",
    "section.assetsValue": "3 original generated WebPs for morning, noon, and night, shipped with the plugin",
    "section.interface": "Interface",
    "section.afterClassDetail": "Morning street \xB7 school blue \xB7 ribbon red",
    "section.tokyo3NightDetail": "Night navy \xB7 city light \xB7 EVA-02 ember",
    "section.offDetail": "Return to the current DSH appearance",
    "section.reset": "Reset Asuka settings",
    "section.loading": "Reading DSH settings\u2026",
    "section.unavailable": "This DSH instance does not provide Theme-Asuka settings.",
    "section.readOnly": "DSH settings are currently read-only.",
    "section.writeFailed": "Some changes could not be saved. DSH values were restored. Try again.",
    "section.savingSlowly": "Waiting for DSH to save your changes\u2026",
    "timing.auto": "Auto (local time)",
    "timing.morning": "Morning \xB7 06:00\u201311:00",
    "timing.noon": "Noon \xB7 11:00\u201317:00",
    "timing.night": "Night \xB7 17:00\u201306:00",
    "sessionTitle.edit": "Edit session title",
    "sessionTitle.field": "Session title",
    "sessionTitle.confirm": "Save title",
    "sessionTitle.cancel": "Cancel title edit",
    "sessionTitle.saving": "Saving session title",
    "sessionTitle.error": "The session title could not be changed. Try again."
  }
};

// src/client/settings/settings-store.ts
var import_dsh_client_store = require("@deepseek-ai/dsh-client-store");
var import_react = require("react");
function availabilityMessage({ status, writable }) {
  if (status === "loading") return "section.loading";
  if (status === "unavailable") return "section.unavailable";
  if (!writable) return "section.readOnly";
  return void 0;
}
function createAsukaSettingsStore() {
  const store = (0, import_dsh_client_store.createSnapshotStore)({
    status: "loading",
    writable: false,
    settings: { ...DEFAULT_ASUKA_SETTINGS },
    scene: "off",
    writeFailed: false,
    savingSlowly: false
  });
  return {
    sync(next) {
      const current = store.getSnapshot();
      if ((0, import_dsh_client_store.shallowEqual)(current.settings, next.settings)) next = { ...next, settings: current.settings };
      if (!(0, import_dsh_client_store.shallowEqual)(current, next)) store.set(next);
    },
    useAsukaSettings: () => (0, import_react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot)
  };
}

// src/client/settings/AsukaQuickRow.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var SCENES = ["off", "morning", "noon", "night"];
function AsukaQuickRow({ t, useAsukaSettings, setMode, setScene }) {
  const view = useAsukaSettings();
  const availability = availabilityMessage(view);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "asuka-quick-row", "aria-label": t("quick.label"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "asuka-quick-copy", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "asuka-kicker", children: t("quick.kicker") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: t("quick.label") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t(availability ?? "quick.description") }),
      view.savingSlowly && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "status", children: t("section.savingSlowly") }),
      view.writeFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "alert", children: t("section.writeFailed") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "asuka-mode-switch", role: "group", "aria-label": t("quick.label"), children: SCENES.map((scene) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        className: "asuka-mode-button",
        type: "button",
        "aria-pressed": view.scene === scene,
        disabled: !view.writable,
        onClick: () => scene === "off" ? setMode("off") : setScene(scene),
        children: scene === "off" ? t("mode.off") : t(`scene.${scene}`)
      },
      scene
    )) })
  ] });
}

// src/client/settings/AsukaSection.tsx
var import_react2 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
function AsukaSection({
  t,
  useAsukaSettings,
  setMode,
  setScene,
  setWallpaperEnabled,
  setWallpaperPeriod,
  setOpacity,
  setBlur,
  previewOpacity,
  previewBlur,
  setDecorativeDetails,
  setReduceMotion,
  reset
}) {
  const view = useAsukaSettings();
  const { settings, scene: selectedScene } = view;
  const disabled = !view.writable;
  const wallpaperControlsDisabled = disabled || selectedScene === "off";
  const availability = availabilityMessage(view);
  const percentage = Math.round(settings.wallpaperOpacity * 100);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "asuka-section", "aria-labelledby": "asuka-school-title", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { className: "asuka-section-header", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "asuka-kicker", children: t("section.kicker") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { id: "asuka-school-title", children: t("section.heading") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: t("section.description") }),
      availability && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "status", children: t(availability) }),
      view.savingSlowly && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "status", children: t("section.savingSlowly") }),
      view.writeFailed && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "alert", children: t("section.writeFailed") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("fieldset", { className: "asuka-setting-group", disabled, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("legend", { children: t("section.themeLabel") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "asuka-theme-cards", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SceneCard, { scene: "morning", selected: selectedScene === "morning", onSelect: setScene, title: t("scene.morning"), detail: t("scene.morningDetail") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SceneCard, { scene: "noon", selected: selectedScene === "noon", onSelect: setScene, title: t("scene.noon"), detail: t("scene.noonDetail") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SceneCard, { scene: "night", selected: selectedScene === "night", onSelect: setScene, title: t("scene.night"), detail: t("scene.nightDetail") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ThemeCard, { mode: "off", selected: selectedScene === "off", onSelect: setMode, title: t("mode.off"), detail: t("section.offDetail") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("fieldset", { className: "asuka-setting-group", disabled: wallpaperControlsDisabled, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("legend", { children: t("section.wallpaperLabel") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ToggleRow, { label: t("section.wallpaperLabel"), hint: t("section.wallpaperHint"), checked: settings.wallpaperEnabled, onChange: setWallpaperEnabled }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        TimingRow,
        {
          label: t("section.periodLabel"),
          hint: t("section.periodHint"),
          value: settings.wallpaperPeriod,
          onChange: setWallpaperPeriod,
          options: { auto: t("timing.auto"), morning: t("timing.morning"), noon: t("timing.noon"), night: t("timing.night") }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RangeRow, { label: t("section.opacityLabel"), value: percentage, min: 0, max: 100, suffix: "%", disabled: wallpaperControlsDisabled, onPreview: (value) => previewOpacity(value === void 0 ? void 0 : value / 100), onCommit: (value) => setOpacity(value / 100) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RangeRow, { label: t("section.blurLabel"), value: settings.wallpaperBlurPx, min: 0, max: 20, suffix: "px", disabled: wallpaperControlsDisabled, onPreview: previewBlur, onCommit: setBlur })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("fieldset", { className: "asuka-setting-group", disabled, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("legend", { children: t("section.interface") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ToggleRow, { label: t("section.decorativeLabel"), hint: t("section.decorativeHint"), checked: settings.decorativeDetails, onChange: setDecorativeDetails }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ToggleRow, { label: t("section.motionLabel"), hint: t("section.motionHint"), checked: settings.reduceMotion, onChange: setReduceMotion })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("footer", { className: "asuka-section-footer", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: t("section.assetsLabel") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("br", {}),
        t("section.assetsValue")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "asuka-reset-button", type: "button", disabled, onClick: reset, children: t("section.reset") })
    ] })
  ] });
}
function TimingRow({ label, hint, value, onChange, options }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "asuka-select-row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: hint })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { value, onChange: (event) => onChange(event.currentTarget.value), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "auto", children: options.auto }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "morning", children: options.morning }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "noon", children: options.noon }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "night", children: options.night })
    ] })
  ] });
}
function SceneCard({ scene, selected, onSelect, title, detail }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "asuka-theme-card", "aria-pressed": selected, onClick: () => onSelect(scene), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `asuka-theme-swatch asuka-theme-swatch-${scene}`, "aria-hidden": "true" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: title }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: detail })
    ] })
  ] });
}
function ThemeCard({ mode, selected, onSelect, title, detail }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "asuka-theme-card", "aria-pressed": selected, onClick: () => onSelect(mode), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `asuka-theme-swatch asuka-theme-swatch-${mode}`, "aria-hidden": "true" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: title }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: detail })
    ] })
  ] });
}
function ToggleRow({ label, hint, checked, onChange }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "asuka-toggle-row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: hint })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked, onChange: (event) => onChange(event.currentTarget.checked) })
  ] });
}
function RangeRow({ label, value, min, max, suffix, disabled = false, onPreview, onCommit }) {
  const [draft, setDraft] = (0, import_react2.useState)();
  const frameRef = (0, import_react2.useRef)(void 0);
  const commitTimerRef = (0, import_react2.useRef)(void 0);
  const latestRef = (0, import_react2.useRef)(void 0);
  const previewRef = (0, import_react2.useRef)(onPreview);
  const cancelScheduled = () => {
    if (frameRef.current !== void 0) cancelAnimationFrame(frameRef.current);
    if (commitTimerRef.current !== void 0) clearTimeout(commitTimerRef.current);
    frameRef.current = void 0;
    commitTimerRef.current = void 0;
  };
  (0, import_react2.useLayoutEffect)(() => {
    previewRef.current = onPreview;
  }, [onPreview]);
  (0, import_react2.useLayoutEffect)(() => {
    if (disabled) setDraft(void 0);
    return () => {
      cancelScheduled();
      if (latestRef.current === void 0) return;
      latestRef.current = void 0;
      previewRef.current(void 0);
    };
  }, [disabled]);
  const flushCommit = () => {
    cancelScheduled();
    const next = latestRef.current;
    if (disabled || next === void 0) return;
    latestRef.current = void 0;
    setDraft(void 0);
    onCommit(next);
  };
  const handleChange = (event) => {
    if (disabled) return;
    const next = Number(event.currentTarget.value);
    latestRef.current = next;
    setDraft(next);
    cancelScheduled();
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = void 0;
      previewRef.current(next);
    });
    commitTimerRef.current = setTimeout(flushCommit, 140);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "asuka-range-row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { children: [
        draft ?? value,
        suffix
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "range", min, max, value: draft ?? value, disabled, onChange: handleChange, onPointerUp: flushCommit, onKeyUp: flushCommit, onBlur: flushCommit })
  ] });
}

// src/client/session-title/SessionTitleEditor.tsx
var import_react3 = require("react");
var import_jsx_runtime3 = require("react/jsx-runtime");
function SessionTitleEditor({ sessionId, useSessions, renameTitle, t }) {
  const currentTitle = useSessions((state2) => state2.byId[sessionId]?.displayTitle ?? sessionId);
  const [editing, setEditing] = (0, import_react3.useState)(false);
  const [draft, setDraft] = (0, import_react3.useState)("");
  const [saving, setSaving] = (0, import_react3.useState)(false);
  const [error, setError] = (0, import_react3.useState)(null);
  const triggerRef = (0, import_react3.useRef)(null);
  const inputRef = (0, import_react3.useRef)(null);
  const composingRef = (0, import_react3.useRef)(false);
  const savingRef = (0, import_react3.useRef)(false);
  const mountedRef = (0, import_react3.useRef)(true);
  const focusTimerRef = (0, import_react3.useRef)(void 0);
  const trimmedDraft = draft.trim();
  (0, import_react3.useEffect)(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (focusTimerRef.current !== void 0) clearTimeout(focusTimerRef.current);
    };
  }, []);
  (0, import_react3.useEffect)(() => {
    if (!editing) return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [editing]);
  const restoreTriggerFocus = (0, import_react3.useCallback)(() => {
    if (focusTimerRef.current !== void 0) clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(() => {
      focusTimerRef.current = void 0;
      triggerRef.current?.focus();
    }, 0);
  }, []);
  const openEditor = () => {
    if (focusTimerRef.current !== void 0) clearTimeout(focusTimerRef.current);
    composingRef.current = false;
    setDraft(currentTitle);
    setError(null);
    setEditing(true);
  };
  const closeEditor = (0, import_react3.useCallback)((restoreFocus) => {
    if (savingRef.current) return;
    composingRef.current = false;
    setEditing(false);
    setError(null);
    if (restoreFocus) restoreTriggerFocus();
  }, [restoreTriggerFocus]);
  const confirmRename = (0, import_react3.useCallback)(async () => {
    const title = draft.trim();
    if (composingRef.current || savingRef.current || title === "") return;
    savingRef.current = true;
    setSaving(true);
    setError(null);
    try {
      await renameTitle(title);
      if (!mountedRef.current) return;
      setEditing(false);
      restoreTriggerFocus();
    } catch (reason) {
      if (!mountedRef.current) return;
      const message = reason instanceof Error ? reason.message.trim() : String(reason).trim();
      setError(message || t("sessionTitle.error"));
      focusTimerRef.current = setTimeout(() => {
        focusTimerRef.current = void 0;
        inputRef.current?.focus();
      }, 0);
    } finally {
      savingRef.current = false;
      if (mountedRef.current) setSaving(false);
    }
  }, [draft, renameTitle, restoreTriggerFocus, t]);
  const handleKeyDown = (event) => {
    if (composingRef.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeEditor(true);
      return;
    }
    if (event.key !== "Enter") return;
    event.preventDefault();
    void confirmRename();
  };
  const handleBlur = (event) => {
    if (saving || event.currentTarget.contains(event.relatedTarget)) return;
    closeEditor(false);
  };
  if (!editing) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "button",
      {
        ref: triggerRef,
        className: "asuka-session-title-trigger",
        type: "button",
        "aria-label": t("sessionTitle.edit"),
        title: t("sessionTitle.edit"),
        onClick: openEditor,
        children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(EditIcon, {})
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "form",
    {
      className: "asuka-session-title-editor",
      "aria-label": t("sessionTitle.edit"),
      "aria-busy": saving,
      onSubmit: (event) => {
        event.preventDefault();
        void confirmRename();
      },
      onBlur: handleBlur,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "input",
          {
            ref: inputRef,
            className: "asuka-session-title-input",
            value: draft,
            "aria-label": t("sessionTitle.field"),
            "aria-invalid": error !== null || void 0,
            "aria-describedby": error === null ? void 0 : "asuka-session-title-error",
            autoFocus: true,
            disabled: saving,
            onFocus: (event) => event.currentTarget.select(),
            onChange: (event) => {
              setDraft(event.currentTarget.value);
              setError(null);
            },
            onCompositionStart: () => {
              composingRef.current = true;
            },
            onCompositionEnd: () => {
              composingRef.current = false;
            },
            onKeyDown: handleKeyDown
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "button",
          {
            className: "asuka-session-title-action asuka-session-title-confirm",
            type: "submit",
            "aria-label": saving ? t("sessionTitle.saving") : t("sessionTitle.confirm"),
            title: saving ? t("sessionTitle.saving") : t("sessionTitle.confirm"),
            disabled: saving || trimmedDraft === "",
            children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(CheckIcon, {})
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "button",
          {
            className: "asuka-session-title-action",
            type: "button",
            "aria-label": t("sessionTitle.cancel"),
            title: t("sessionTitle.cancel"),
            disabled: saving,
            onClick: () => closeEditor(true),
            children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(CloseIcon, {})
          }
        ),
        error !== null && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { id: "asuka-session-title-error", className: "asuka-session-title-error", role: "alert", children: error }),
        saving && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "asuka-session-title-status", role: "status", children: t("sessionTitle.saving") })
      ]
    }
  );
}
function EditIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { viewBox: "0 0 16 16", width: "16", height: "16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { fill: "currentColor", d: "m11.7 1.8 2.5 2.5-8.4 8.4-3.2.7.7-3.2 8.4-8.4Zm-7.3 8.9-.2 1.1 1.1-.2 7.2-7.3-.8-.8-7.3 7.2Z" }) });
}
function CheckIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { viewBox: "0 0 16 16", width: "16", height: "16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { fill: "currentColor", d: "m6.6 11.8-3.7-3.7 1-1 2.7 2.7 5.6-5.6 1 1-6.6 6.6Z" }) });
}
function CloseIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { viewBox: "0 0 16 16", width: "16", height: "16", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { fill: "currentColor", d: "m4 3 4 4 4-4 1 1-4 4 4 4-1 1-4-4-4 4-1-1 4-4-4-4 1-1Z" }) });
}

// src/client/session-title/rename.ts
async function renameSessionTitle(sessions, sessionId, title) {
  const session = sessions.binding(sessionId)?.session;
  if (session === void 0) throw new Error(`unknown session "${sessionId}"`);
  const result = await session.rename(title);
  if (!result.ok) throw new Error(result.error.message);
}

// src/client/command-menu.ts
function installCommandMenuToggleGuard(root = document) {
  const onClick = (event) => {
    if (event.button !== 0 || !(event.target instanceof Element)) return;
    const trigger = event.target.closest(COMPOSER_ADD);
    const card = trigger?.closest(COMPOSER_CARD);
    if (!card?.querySelector(COMPOSER_COMMAND)) return;
    const editor = card.querySelector(COMPOSER_EDITOR);
    if (!editor || editor.hasAttribute("data-composer-composing")) return;
    const escape = new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true });
    editor.dispatchEvent(escape);
    if (!escape.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
  };
  root.addEventListener("click", onClick, { capture: true });
  return () => root.removeEventListener("click", onClick, { capture: true });
}

// src/client/dock-motion.ts
var RIGHTBAR = `${RIGHTBAR_COLUMN}, ${RIGHTBAR_PANEL}`;
var HOST = "[data-dockkit-host]";
var PANES = ":scope > [data-dockkit-host='dock']:not([hidden]) > [data-dockkit-pane]";
function installDockCloseMotion(root = document) {
  const view = root.defaultView;
  if (!view || !view.ResizeObserver || !view.MutationObserver) return () => {
  };
  const surfaces = /* @__PURE__ */ new Map();
  const reduced = view.matchMedia("(prefers-reduced-motion: reduce)");
  let disposed = false;
  const cancel = (state2) => {
    state2.animation?.cancel();
    state2.animation = void 0;
  };
  const cancelAll = () => surfaces.forEach(cancel);
  const sample = (state2) => {
    state2.bounds.clear();
    if (!state2.split) return;
    const left = state2.element.getBoundingClientRect().left;
    for (const pane of state2.panes) {
      if (!pane.isConnected || pane.closest("[hidden]")) continue;
      const rect = pane.getBoundingClientRect();
      state2.bounds.set(pane.dataset.dockkitContent, { width: rect.width, left: rect.left - left });
    }
  };
  const resize = new view.ResizeObserver((entries) => {
    for (const state2 of surfaces.values()) {
      let parentResized = false;
      let surfaceOrPaneResized = false;
      for (const entry of entries) {
        if (entry.target === state2.parent) parentResized = true;
        else if (entry.target === state2.element || state2.panes.has(entry.target)) surfaceOrPaneResized = true;
      }
      if (!parentResized && !surfaceOrPaneResized) continue;
      if (parentResized) {
        const parentWidth = state2.parent.getBoundingClientRect().width;
        if (Math.abs(parentWidth - state2.parentWidth) > 0.5) cancel(state2);
        state2.parentWidth = parentWidth;
      }
      if (state2.split) sample(state2);
    }
  });
  const canAnimate = (state2) => root.body.hasAttribute("data-asuka-school-theme") && root.body.dataset.asukaSchoolReduceMotion !== "true" && !reduced.matches && state2.element.closest("[data-sidebar-right-open]") !== null && root.querySelector("[data-dragging], [data-dockkit-pointer]") === null && state2.element.querySelector("[data-dockkit-host='float']:not([hidden])") === null;
  const sync = (state2) => {
    const grid = state2.element.firstElementChild;
    const split = grid?.hasAttribute("data-dockkit-split") === true;
    if (state2.split && !split) {
      const survivor = grid?.querySelector(PANES);
      const from = survivor && state2.bounds.get(survivor.dataset.dockkitContent);
      cancel(state2);
      const width = state2.element.getBoundingClientRect().width;
      if (from && from.width > 0 && width - from.width > 0.5 && canAnimate(state2) && state2.element.animate) {
        const style = view.getComputedStyle(state2.element);
        const time = style.getPropertyValue("--ds-transition-duration-slow").trim();
        const duration = Number.parseFloat(time) * (time.endsWith("ms") ? 1 : 1e3) || 300;
        const animation = state2.element.animate([
          { width: `${from.width}px`, marginLeft: `${Math.max(0, Math.min(from.left, width - from.width))}px`, flexGrow: 0, flexShrink: 0 },
          { width: `${width}px`, marginLeft: "0px", flexGrow: 0, flexShrink: 0 }
        ], { duration, easing: style.getPropertyValue("--ds-ease-in-out").trim() || "ease-in-out" });
        state2.animation = animation;
        const settled = () => {
          if (disposed || state2.animation !== animation) return;
          state2.animation = void 0;
          sample(state2);
        };
        void animation.finished.then(settled, settled);
      }
    } else if (split !== state2.split) {
      cancel(state2);
    }
    state2.split = split;
    const panes = new Set(split ? grid?.querySelectorAll(PANES) : void 0);
    for (const pane of state2.panes) if (!panes.has(pane)) resize.unobserve(pane);
    for (const pane of panes) if (!state2.panes.has(pane)) resize.observe(pane);
    state2.panes = panes;
    if (!state2.animation) sample(state2);
  };
  const attach = (element) => {
    if (surfaces.has(element)) return;
    const state2 = {
      element,
      parent: element.parentElement,
      split: element.firstElementChild?.hasAttribute("data-dockkit-split") === true,
      panes: /* @__PURE__ */ new Set(),
      bounds: /* @__PURE__ */ new Map(),
      parentWidth: element.parentElement.getBoundingClientRect().width
    };
    surfaces.set(element, state2);
    resize.observe(element);
    resize.observe(state2.parent);
    sync(state2);
  };
  const mutations = new view.MutationObserver((records) => {
    const touched = /* @__PURE__ */ new Set();
    for (const record of records) {
      if (record.type === "attributes" && record.target === root.body) cancelAll();
      if (record.attributeName === "data-dragging" || record.attributeName === "data-dockkit-pointer") cancelAll();
      const target = record.target;
      if (!(target instanceof view.HTMLElement)) continue;
      const surface = target.closest(DOCK_SURFACE);
      if (surface) {
        const grid = surface.firstElementChild;
        if (target === surface || target === grid || target.parentElement === grid && target.matches(HOST)) touched.add(surface);
        continue;
      }
      for (const node of record.addedNodes) {
        if (!(node instanceof view.HTMLElement)) continue;
        if (node.matches(DOCK_SURFACE)) attach(node);
        else if (node.firstElementChild && (target.closest(RIGHTBAR) || node.matches(RIGHTBAR) || node.querySelector(RIGHTBAR))) {
          node.querySelectorAll(DOCK_SURFACE).forEach(attach);
        }
      }
    }
    for (const [element, state2] of surfaces) {
      if (!element.isConnected) {
        cancel(state2);
        resize.unobserve(element);
        resize.unobserve(state2.parent);
        state2.panes.forEach((pane) => resize.unobserve(pane));
        surfaces.delete(element);
      } else if (touched.has(element)) sync(state2);
    }
  });
  root.querySelectorAll(DOCK_SURFACE).forEach(attach);
  mutations.observe(root.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-dockkit-split", "hidden", "data-dockkit-pointer", "data-dragging", "data-asuka-school-theme", "data-asuka-school-reduce-motion"]
  });
  reduced.addEventListener("change", cancelAll);
  return () => {
    disposed = true;
    mutations.disconnect();
    resize.disconnect();
    reduced.removeEventListener("change", cancelAll);
    cancelAll();
    surfaces.clear();
  };
}

// src/client/liquid-glass-shaders.ts
var MAX_RIPPLES_PER_SURFACE = 6;
var QUAD_VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;
var WALLPAPER_FRAGMENT_SHADER = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uViewport;
uniform vec2 uImageSize;
uniform vec4 uCover;
uniform vec4 uMaskStart;
uniform vec4 uMaskMiddle;
uniform vec4 uMaskEnd;
uniform vec4 uFilter;

vec3 applyFilter(vec3 color) {
  float saturation = uFilter.x;
  float brightness = uFilter.y;
  float contrast = uFilter.z;
  float sepia = uFilter.w;
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(vec3(luma), color, saturation);
  vec3 sepiaColor = vec3(
    dot(color, vec3(0.393, 0.769, 0.189)),
    dot(color, vec3(0.349, 0.686, 0.168)),
    dot(color, vec3(0.272, 0.534, 0.131))
  );
  color = mix(color, sepiaColor, sepia);
  color *= brightness;
  color = (color - 0.5) * contrast + 0.5;
  return clamp(color, 0.0, 1.0);
}

void main() {
  vec2 pixel = vec2(vUv.x * uViewport.x, (1.0 - vUv.y) * uViewport.y);
  vec2 uv = (pixel - uCover.xy) / max(uCover.zw, vec2(1.0));
  uv = clamp(uv, vec2(0.002), vec2(0.998));
  vec3 color = texture2D(uImage, uv).rgb;
  float x = clamp(pixel.x / max(uViewport.x, 1.0), 0.0, 1.0);
  vec4 mask = x < 0.44 ? mix(uMaskStart, uMaskMiddle, x / 0.44)
    : x < 0.72 ? mix(uMaskMiddle, uMaskEnd, (x - 0.44) / 0.28)
    : mix(uMaskEnd, vec4(0.0), (x - 0.72) / 0.28);
  color = mix(color, mask.rgb, mask.a);
  color = applyFilter(color);
  gl_FragColor = vec4(color, 1.0);
}`;
var BLUR_FRAGMENT_SHADER = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform vec2 uTexel;
uniform vec2 uDirection;
uniform float uSpread;
void main() {
  vec2 stepv = uTexel * uDirection * uSpread;
  vec4 color = texture2D(uTexture, vUv) * 0.204164;
  color += texture2D(uTexture, clamp(vUv + stepv * 1.407333, 0.001, 0.999)) * 0.304005;
  color += texture2D(uTexture, clamp(vUv - stepv * 1.407333, 0.001, 0.999)) * 0.304005;
  color += texture2D(uTexture, clamp(vUv + stepv * 3.294215, 0.001, 0.999)) * 0.093913;
  color += texture2D(uTexture, clamp(vUv - stepv * 3.294215, 0.001, 0.999)) * 0.093913;
  gl_FragColor = color;
}`;
var GLASS_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uCurrent;
uniform sampler2D uPrevious;
uniform vec2 uViewport;
uniform vec4 uRect;
uniform float uRadius;
uniform float uBevel;
uniform vec4 uTint;
uniform vec3 uBaseColor;
uniform float uWallpaperOpacity;
uniform float uCrossfade;
uniform vec2 uLight;
uniform float uLightActive;
uniform vec4 uRipples[${MAX_RIPPLES_PER_SURFACE}];
uniform float uInnerEdge;
uniform float uSurfaceOpacity;
uniform float uLiveBackdrop;
uniform float uDetailSpecScale;
uniform float uDetailFilmScale;

float shape(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 sampleBg(vec2 p) {
  vec2 uv = vec2(clamp(p.x / max(uViewport.x, 1.0), 0.002, 0.998), clamp(1.0 - p.y / max(uViewport.y, 1.0), 0.002, 0.998));
  vec3 previous = texture2D(uPrevious, uv).rgb;
  vec3 current = texture2D(uCurrent, uv).rgb;
  vec3 wallpaper = mix(previous, current, uCrossfade);
  return mix(uBaseColor, wallpaper, uWallpaperOpacity);
}

void main() {
  vec2 viewportP = vec2(vUv.x * uViewport.x, (1.0 - vUv.y) * uViewport.y);
  vec2 center = uRect.xy + uRect.zw * 0.5;
  vec2 local = viewportP - center;
  vec2 halfSize = max(vec2(1.0), uRect.zw * 0.5);
  float r = min(uRadius, min(halfSize.x, halfSize.y));
  float d = shape(local, halfSize, r);
  if (d > 20.0) discard;

  float shadow = exp(-max(shape(local - vec2(0.0, 6.0), halfSize, r), 0.0) / 9.0) * 0.22;
  vec4 shadowLayer = vec4(0.0, 0.0, 0.0, shadow);
  float edge = 1.0 - smoothstep(-0.65, 0.65, d);
  if (edge <= 0.001) {
    gl_FragColor = shadowLayer * uSurfaceOpacity;
    return;
  }

  vec2 grad = vec2(
    shape(local + vec2(0.5, 0.0), halfSize, r) - shape(local - vec2(0.5, 0.0), halfSize, r),
    shape(local + vec2(0.0, 0.5), halfSize, r) - shape(local - vec2(0.0, 0.5), halfSize, r)
  );
  float gradLen = length(grad);
  vec2 n = gradLen > 0.0001 ? grad / gradLen : vec2(0.0, -1.0);

  float depth = max(-d, 0.0);
  float bevel = max(uBevel, 1.0);
  float t = clamp(depth / bevel, 0.0, 1.0);
  // Circular bevel cross-section: flat reading center with a grazing convex rim.
  float slope = 1.0 - t;
  float nz = sqrt(max(0.0, 1.0 - slope * slope));
  vec3 normal = normalize(vec3(n * slope, nz + 0.001));
  vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / 1.49);
  vec2 bend = ray.xy / max(0.2, -ray.z) * (bevel * (0.8 + nz * 0.8));

  vec2 rippleBend = vec2(0.0);
  float rippleLight = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES_PER_SURFACE}; i++) {
    vec4 ripple = uRipples[i];
    if (ripple.z < 0.0) continue;
    vec2 wave = viewportP - ripple.xy;
    float waveDist = length(wave);
    float phase = (waveDist - ripple.z * 245.0) * 0.115;
    float pulse = exp(-phase * phase * 0.16 - ripple.z * 2.0) * sin(phase);
    vec2 dir = wave / max(1.0, waveDist);
    rippleBend += dir * pulse * ripple.w;
    rippleLight += pulse;
  }
  // Limit only the signed sum, preserving cancellation and direction.
  bend += rippleBend * inversesqrt(1.0 + dot(rippleBend, rippleBend) / 100.0);

  // At a shared zero-width track the two outward normals point in opposite
  // directions. Converge to the same wallpaper UV instead of skipping a strip
  // of the image twice (especially visible on the Morning portrait).
  float outer = uInnerEdge == 0.0 ? 1.0 :
    smoothstep(0.0, bevel * 1.5, halfSize.x - local.x * uInnerEdge);
  bend.x *= outer;

  float fresnel = 0.035 + 0.70 * pow(1.0 - nz, 2.4);
  float key = dot(n, normalize(vec2(-0.48, -0.88)));
  float stripArg = (depth - 1.25) / 1.1;
  float strip = exp(-(stripArg * stripArg));
  float causticArg = (depth - bevel * 0.26) / max(bevel * 0.16, 0.001);
  float caustic = exp(-(causticArg * causticArg));
  float spec = (strip * (0.19 + 0.75 * pow(abs(key), 3.0)) + caustic * 0.18 * max(-key, 0.0)) * uDetailSpecScale;
  float sheen = 0.08 * pow(max(dot(normal, normalize(vec3(-0.5, -0.85, 0.45))), 0.0), 14.0) * uDetailSpecScale;
  float rippleWave = rippleLight * inversesqrt(1.0 + rippleLight * rippleLight * 0.25);

  // Pointer-following iridescent thin-film reflection along the rim.
  vec2 toLight = uLight - viewportP;
  float lightDist = length(toLight);
  vec2 lightDir = lightDist > 0.001 ? toLight / lightDist : vec2(0.0, -1.0);
  float film = uLightActive * pow(max(dot(n, lightDir), 0.0), 4.0) * exp(-depth / 7.0);
  if (uInnerEdge != 0.0) film *= smoothstep(bevel, bevel * 1.5, halfSize.x - local.x * uInnerEdge);
  vec3 spectrum = 0.50 + 0.50 * cos(vec3(0.0, 2.1, 4.2) + depth * 0.55 + dot(n, lightDir) * 3.2);

  if (uLiveBackdrop > 0.5) {
    // Live-DOM glass mode (active composer): keep the interior translucent so
    // native CSS backdrop-filter reveals scrolling code blocks and replies
    // underneath, while painting the curved bevel rim, tint, specular strips,
    // pointer rainbow and interfering ripples in premultiplied RGBA.
    float tintAlpha = clamp(uTint.a + 0.08 + fresnel * (0.24 + 0.12 * key), 0.0, 0.80);
    vec3 premul = uTint.rgb * tintAlpha;
    vec3 specLight = vec3(0.98, 0.98, 1.0) * (spec + sheen);
    vec3 edgeDisp = vec3(1.0, 0.96, 0.92) * max(bend.x, 0.0) + vec3(0.92, 0.97, 1.0) * max(-bend.x, 0.0);
    specLight += edgeDisp * (0.008 * (1.0 - t) * uDetailSpecScale);
    float rippleCrest = max(rippleWave, 0.0) * 0.18 * uDetailSpecScale;
    float rippleTrough = max(-rippleWave, 0.0) * 0.10 * uDetailSpecScale;
    premul += specLight + vec3(0.98, 0.99, 1.0) * rippleCrest;
    float outAlpha = clamp(tintAlpha + (spec + sheen) * 0.85 + rippleCrest * 0.8 + rippleTrough * 0.45, 0.0, 1.0);
    float filmAlpha = clamp(film * 0.62 * uDetailFilmScale, 0.0, 0.78);
    premul = mix(premul, spectrum * max(outAlpha, filmAlpha), filmAlpha * 0.55) + film * spectrum * (0.34 * uDetailFilmScale);
    outAlpha = clamp(max(outAlpha, filmAlpha) + film * 0.22 * uDetailFilmScale, 0.0, 1.0);
    vec4 liveGlass = vec4(clamp(premul, 0.0, outAlpha), outAlpha);
    gl_FragColor = mix(shadowLayer, liveGlass, edge) * uSurfaceOpacity;
    return;
  }

  vec2 samplePos = viewportP + bend - local * vec2(outer, 1.0) * 0.025;
  vec2 rgbOffset = bend * 0.043;
  vec3 glass = vec3(
    sampleBg(samplePos + rgbOffset).r,
    sampleBg(samplePos).g,
    sampleBg(samplePos - rgbOffset).b
  );
  glass = mix(glass, uTint.rgb, clamp(uTint.a + fresnel * (0.14 + 0.10 * key), 0.0, 0.86));
  glass += vec3(0.98, 0.98, 1.0) * spec;
  glass += sheen;
  glass += rippleWave * 0.07 * uDetailSpecScale;
  glass = mix(glass, spectrum, clamp(film * 0.42 * uDetailFilmScale, 0.0, 0.55));
  glass += film * spectrum * (0.34 * uDetailFilmScale);

  vec4 glassLayer = vec4(clamp(glass, 0.0, 1.0), 1.0);
  gl_FragColor = mix(shadowLayer, glassLayer, edge) * uSurfaceOpacity;
}`;

// src/client/liquid-glass-surfaces.ts
var WEBGL_SURFACE_SELECTOR = [
  PAGE_HEADING,
  PAGE_SCROLL,
  SIDEBAR,
  SESSION_DOCK,
  HEADER,
  DOCK_PANE,
  DOCK_EMPTY,
  HERO_COMPOSER,
  ACTIVE_COMPOSER
].join(",");
var CSS_GLASS_SURFACE_SELECTOR = [
  "aside[data-session-panel='overlay']",
  "[data-menu-material='translucent']",
  ".md-code-block",
  "[data-presented-file]",
  "[data-chat-flow-kind]",
  "[role=menu]",
  "[role=listbox]",
  "[role=dialog]"
].join(",");
function classifyLiquidSurface(element) {
  if (element.matches(PAGE_HEADING)) return "page-heading";
  if (element.matches(PAGE_SCROLL)) return "page-body";
  if (element.matches(SIDEBAR)) return "sidebar";
  if (element.matches(SESSION_DOCK)) return "session-panel";
  if (element.matches(HEADER)) return "header";
  if (element.matches(`${DOCK_PANE}, ${DOCK_EMPTY}`)) return "rightbar";
  if (element.matches(HERO_COMPOSER)) return "hero-composer";
  if (element.matches(ACTIVE_COMPOSER)) return "active-composer";
}
function liquidBevel(width, height, kind) {
  const short = Math.max(0, Math.min(width, height));
  if (kind === "session-panel") return Math.min(24, short / 3);
  const cap = kind === "sidebar" || kind === "rightbar" || kind === "page-body" ? 32 : 26;
  return Math.min(short * 0.69, cap, short / 3);
}
function pageGlassRects(scroll, headingHeight, gap) {
  const bottom = Math.min(scroll.bottom, scroll.top + headingHeight);
  const top = Math.min(scroll.bottom, bottom + gap);
  return {
    heading: { ...scroll, bottom, height: bottom - scroll.top },
    body: { ...scroll, top, height: scroll.bottom - top }
  };
}
function intersectRects(...rects) {
  if (rects.length === 0) return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  const left = Math.max(...rects.map((rect) => rect.left));
  const top = Math.max(...rects.map((rect) => rect.top));
  const right = Math.min(...rects.map((rect) => rect.right));
  const bottom = Math.min(...rects.map((rect) => rect.bottom));
  return { left, top, right, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}
function coverTransform(imageWidth, imageHeight, viewportWidth, viewportHeight) {
  if (imageWidth <= 0 || imageHeight <= 0 || viewportWidth <= 0 || viewportHeight <= 0) {
    return { scale: 1, width: 0, height: 0, offsetX: 0, offsetY: 0 };
  }
  const scale = Math.max(viewportWidth / imageWidth, viewportHeight / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return { scale, width, height, offsetX: viewportWidth - width, offsetY: (viewportHeight - height) / 2 };
}
function presentationPalette(themeAttr, sceneAttr) {
  if (themeAttr === "dark") return "night";
  return sceneAttr === "morning" ? "morning" : "noon";
}
function sceneTint(period, opacity) {
  const o = Math.max(0, Math.min(1, opacity));
  const extra = o * 0.12;
  if (period === "morning") return [1, 0.93, 0.86, Math.min(0.52, 0.22 + extra)];
  if (period === "noon") return [0.91, 0.95, 0.97, Math.min(0.54, 0.24 + extra)];
  return [0.045, 0.09, 0.15, Math.min(0.68, 0.34 + extra)];
}
function surfaceOptics(kind, period, opacity, decorativeDetails, imagePeriod = period) {
  const tint = sceneTint(period, opacity);
  const wallpaper = Math.max(0, Math.min(1, opacity));
  const spec = decorativeDetails ? 1 : 0.45;
  const film = decorativeDetails ? 1 : 0.35;
  if (period === "night" !== (imagePeriod === "night")) {
    tint[3] += (0.76 - tint[3]) * wallpaper;
  }
  if (kind === "session-panel") {
    tint[3] = Math.min(0.86, tint[3] + 0.24 * wallpaper);
    return { tint, spec: spec * 0.32, film: film * 0.45 };
  }
  if (kind === "page-body" || kind === "page-heading") tint[3] = Math.min(0.86, tint[3] + 0.25 * wallpaper);
  return { tint, spec, film };
}
function parseMaskStop(color) {
  const match = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/);
  if (!match) return [0, 0, 0, 0];
  return [Number(match[1]) / 255, Number(match[2]) / 255, Number(match[3]) / 255, Number(match[4] ?? 1)];
}

// src/client/liquid-glass-webgl.ts
function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (shader === null) throw new Error("Unable to allocate liquid-glass shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Unknown shader compilation failure";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}
function createProgram(gl, fragment, uniforms) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, QUAD_VERTEX_SHADER);
  let pixel;
  let program = null;
  try {
    pixel = compileShader(gl, gl.FRAGMENT_SHADER, fragment);
    program = gl.createProgram();
    if (program === null) throw new Error("Unable to allocate liquid-glass program");
    gl.attachShader(program, vertex);
    gl.attachShader(program, pixel);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "Unknown liquid-glass program link failure");
    }
    const linked = program;
    return {
      program,
      position: gl.getAttribLocation(program, "aPosition"),
      uniforms: Object.fromEntries(uniforms.map((name) => [name, gl.getUniformLocation(linked, name)]))
    };
  } catch (error) {
    if (program) gl.deleteProgram(program);
    throw error;
  } finally {
    gl.deleteShader(vertex);
    if (pixel) gl.deleteShader(pixel);
  }
}
function allocateTexture(gl, width, height) {
  const texture = gl.createTexture();
  if (texture === null) throw new Error("Unable to allocate liquid-glass texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  return texture;
}
function attachFramebuffer(gl, texture) {
  const framebuffer = gl.createFramebuffer();
  if (framebuffer === null) throw new Error("Unable to allocate liquid-glass framebuffer");
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(framebuffer);
    throw new Error("Liquid-glass framebuffer is incomplete");
  }
  return framebuffer;
}
function deleteFrame(gl, frame) {
  if (frame.source) gl.deleteTexture(frame.source);
  if (frame.processed) gl.deleteTexture(frame.processed);
  if (frame.scratch) gl.deleteTexture(frame.scratch);
  if (frame.framebuffer) gl.deleteFramebuffer(frame.framebuffer);
  if (frame.scratchFramebuffer) gl.deleteFramebuffer(frame.scratchFramebuffer);
  frame.source = void 0;
  frame.processed = void 0;
  frame.scratch = void 0;
  frame.framebuffer = void 0;
  frame.scratchFramebuffer = void 0;
}
function filterParameters(period) {
  if (period === "morning") return [0.86, 0.9, 0.96, 0.14];
  if (period === "noon") return [0.72, 0.88, 0.96, 0];
  return [0.94, 0.9, 1.02, 0];
}
function wallpaperOpticsKey(state2, width, height, dpr) {
  const profile = state2.profile;
  return [state2.period, profile.maskStart, profile.maskMiddle, profile.maskEnd, profile.filter, state2.blurPx, width, height, dpr].join(":");
}
function createLiquidGlassWebGL(root, onContextLost, onContextRestored) {
  const view = root.defaultView;
  if (!view || !root.body) return;
  const canvas = root.createElement("canvas");
  canvas.id = "asuka-school-liquid-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;contain:strict;";
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false
  });
  if (gl === null) return;
  const quad = gl.createBuffer();
  if (quad === null) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  let wallpaperProgram;
  let blurProgram;
  let glassProgram;
  try {
    wallpaperProgram = createProgram(gl, WALLPAPER_FRAGMENT_SHADER, [
      "uImage",
      "uViewport",
      "uImageSize",
      "uCover",
      "uMaskStart",
      "uMaskMiddle",
      "uMaskEnd",
      "uFilter"
    ]);
    blurProgram = createProgram(gl, BLUR_FRAGMENT_SHADER, ["uTexture", "uTexel", "uDirection", "uSpread"]);
    glassProgram = createProgram(gl, GLASS_FRAGMENT_SHADER, [
      "uCurrent",
      "uPrevious",
      "uViewport",
      "uRect",
      "uRadius",
      "uBevel",
      "uTint",
      "uBaseColor",
      "uWallpaperOpacity",
      "uSurfaceOpacity",
      "uLiveBackdrop",
      "uCrossfade",
      "uLight",
      "uLightActive",
      "uRipples[0]",
      "uInnerEdge",
      "uDetailSpecScale",
      "uDetailFilmScale"
    ]);
  } catch {
    if (blurProgram) gl.deleteProgram(blurProgram.program);
    if (wallpaperProgram) gl.deleteProgram(wallpaperProgram.program);
    gl.deleteBuffer(quad);
    return;
  }
  const wallpaperRoot = root.getElementById("asuka-school-wallpaper-root");
  if (wallpaperRoot?.parentElement) wallpaperRoot.insertAdjacentElement("afterend", canvas);
  else root.body.prepend(canvas);
  let current = { blurPx: -1, width: 0, height: 0, opticsKey: "" };
  let previous = { blurPx: -1, width: 0, height: 0, opticsKey: "" };
  let lost = false;
  let destroyed = false;
  let lastState;
  let composerHost;
  let composerPaint;
  const clearComposer = () => {
    composerPaint?.canvas.remove();
    composerPaint = void 0;
    composerHost = void 0;
  };
  const presentComposer = (surface, width, height) => {
    if (surface.element !== composerHost) {
      clearComposer();
      const layer2 = root.createElement("canvas");
      layer2.setAttribute("data-asuka-composer-paint", "");
      layer2.setAttribute("aria-hidden", "true");
      composerPaint = layer2.getContext("2d") ?? void 0;
      if (!composerPaint) throw new Error("Unable to present active composer glass");
      composerHost = surface.element;
      composerHost.prepend(layer2);
    }
    const paint = composerPaint;
    const layer = paint.canvas;
    const { left, top, width: cssWidth, height: cssHeight } = surface.rect;
    const scaleX = width / view.innerWidth;
    const scaleY = height / view.innerHeight;
    const targetWidth = Math.ceil(cssWidth * scaleX);
    const targetHeight = Math.ceil(cssHeight * scaleY);
    if (layer.width !== targetWidth) layer.width = targetWidth;
    if (layer.height !== targetHeight) layer.height = targetHeight;
    paint.globalCompositeOperation = "copy";
    paint.drawImage(canvas, left * scaleX, top * scaleY, cssWidth * scaleX, cssHeight * scaleY, 0, 0, targetWidth, targetHeight);
  };
  const useProgram = (bundle) => {
    gl.useProgram(bundle.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(bundle.position);
    gl.vertexAttribPointer(bundle.position, 2, gl.FLOAT, false, 0, 0);
  };
  const resizeCanvas = () => {
    const dpr = Math.min(view.devicePixelRatio || 1, 1.5);
    const width = Math.max(1, Math.round(view.innerWidth * dpr));
    const height = Math.max(1, Math.round(view.innerHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      current.blurPx = -1;
      previous.blurPx = -1;
    }
    return { width, height, dpr };
  };
  const uploadSource = (frame, image) => {
    if (frame.source) gl.deleteTexture(frame.source);
    frame.source = gl.createTexture() ?? void 0;
    if (!frame.source) throw new Error("Unable to allocate wallpaper source texture");
    gl.bindTexture(gl.TEXTURE_2D, frame.source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    frame.image = image;
  };
  const ensureTargets = (frame, width, height) => {
    if (frame.width === width && frame.height === height && frame.processed && frame.scratch && frame.framebuffer && frame.scratchFramebuffer) return;
    if (frame.processed) gl.deleteTexture(frame.processed);
    if (frame.scratch) gl.deleteTexture(frame.scratch);
    if (frame.framebuffer) gl.deleteFramebuffer(frame.framebuffer);
    if (frame.scratchFramebuffer) gl.deleteFramebuffer(frame.scratchFramebuffer);
    frame.processed = allocateTexture(gl, width, height);
    frame.scratch = allocateTexture(gl, width, height);
    frame.framebuffer = attachFramebuffer(gl, frame.processed);
    frame.scratchFramebuffer = attachFramebuffer(gl, frame.scratch);
    frame.width = width;
    frame.height = height;
    frame.blurPx = -1;
  };
  const preprocess = (frame, image, state2) => {
    if (!image) return;
    const { width, height, dpr } = resizeCanvas();
    ensureTargets(frame, width, height);
    const imageChanged = frame.image !== image;
    if (imageChanged) uploadSource(frame, image);
    const opticsKey = wallpaperOpticsKey(state2, width, height, dpr);
    if (!imageChanged && frame.opticsKey === opticsKey) return;
    useProgram(wallpaperProgram);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame.framebuffer);
    gl.viewport(0, 0, width, height);
    gl.disable(gl.SCISSOR_TEST);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, frame.source);
    gl.uniform1i(wallpaperProgram.uniforms.uImage, 0);
    gl.uniform2f(wallpaperProgram.uniforms.uViewport, view.innerWidth, view.innerHeight);
    gl.uniform2f(wallpaperProgram.uniforms.uImageSize, image.naturalWidth || image.width, image.naturalHeight || image.height);
    const cover = coverTransform(image.naturalWidth || image.width, image.naturalHeight || image.height, view.innerWidth, view.innerHeight);
    gl.uniform4f(wallpaperProgram.uniforms.uCover, cover.offsetX, cover.offsetY, cover.width, cover.height);
    const start = parseMaskStop(state2.profile.maskStart);
    const middle = parseMaskStop(state2.profile.maskMiddle);
    const end = parseMaskStop(state2.profile.maskEnd);
    gl.uniform4fv(wallpaperProgram.uniforms.uMaskStart, start);
    gl.uniform4fv(wallpaperProgram.uniforms.uMaskMiddle, middle);
    gl.uniform4fv(wallpaperProgram.uniforms.uMaskEnd, end);
    gl.uniform4fv(wallpaperProgram.uniforms.uFilter, filterParameters(state2.period));
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (state2.blurPx > 0) {
      useProgram(blurProgram);
      gl.uniform1i(blurProgram.uniforms.uTexture, 0);
      gl.uniform2f(blurProgram.uniforms.uTexel, 1 / width, 1 / height);
      const scaledBlur = state2.blurPx * dpr;
      const passes = scaledBlur <= 6 ? 1 : scaledBlur <= 14 ? 2 : 3;
      for (let pass = 0; pass < passes; pass += 1) {
        const spread = Math.max(0.6, scaledBlur / (passes * 2.2) * (1 + pass * 0.45));
        gl.uniform1f(blurProgram.uniforms.uSpread, spread);
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame.scratchFramebuffer);
        gl.bindTexture(gl.TEXTURE_2D, frame.processed);
        gl.uniform2f(blurProgram.uniforms.uDirection, 1, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame.framebuffer);
        gl.bindTexture(gl.TEXTURE_2D, frame.scratch);
        gl.uniform2f(blurProgram.uniforms.uDirection, 0, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
    frame.blurPx = state2.blurPx;
    frame.opticsKey = opticsKey;
  };
  const rebuildWallpaper = (state2) => {
    if (destroyed || lost || !state2.enabled) return;
    lastState = state2;
    preprocess(current, state2.currentImage, state2);
    preprocess(previous, state2.previousImage ?? state2.currentImage, {
      ...state2,
      period: state2.previousPeriod ?? state2.period,
      profile: state2.previousProfile ?? state2.profile
    });
  };
  const fallbackTexture = () => current.processed ?? previous.processed;
  const waveData = new Float32Array(MAX_RIPPLES_PER_SURFACE * 4);
  const render = (options) => {
    if (destroyed || lost || !options.wallpaper.enabled || !options.wallpaper.currentImage) return;
    lastState = options.wallpaper;
    rebuildWallpaper(options.wallpaper);
    const primary = fallbackTexture();
    if (!primary) return;
    const secondary = previous.processed ?? primary;
    const { width, height } = resizeCanvas();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);
    useProgram(glassProgram);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, primary);
    gl.uniform1i(glassProgram.uniforms.uCurrent, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, secondary);
    gl.uniform1i(glassProgram.uniforms.uPrevious, 1);
    gl.uniform2f(glassProgram.uniforms.uViewport, view.innerWidth, view.innerHeight);
    gl.uniform3fv(glassProgram.uniforms.uBaseColor, options.baseColor);
    gl.uniform1f(glassProgram.uniforms.uWallpaperOpacity, options.wallpaper.opacity);
    gl.uniform1f(glassProgram.uniforms.uCrossfade, options.crossfade);
    gl.uniform2f(glassProgram.uniforms.uLight, options.pointer?.x ?? 0, options.pointer?.y ?? 0);
    const shadowPad = 20;
    const scaleX = width / view.innerWidth;
    const scaleY = height / view.innerHeight;
    const drawSurface = (surface) => {
      const scissorLeft = Math.max(surface.clip.left, surface.rect.left - (surface.innerEdge === -1 ? 0 : shadowPad));
      const scissorTop = Math.max(surface.clip.top, surface.rect.top - shadowPad);
      const scissorRight = Math.min(surface.clip.right, surface.rect.right + (surface.innerEdge === 1 ? 0 : shadowPad));
      const scissorBottom = Math.min(surface.clip.bottom, surface.rect.bottom + shadowPad);
      if (scissorRight <= scissorLeft || scissorBottom <= scissorTop) return;
      const scissorX = Math.round(scissorLeft * scaleX);
      const scissorY = Math.round(height - scissorBottom * scaleY);
      const scissorW = Math.round(scissorRight * scaleX) - scissorX;
      const scissorH = Math.round(height - scissorTop * scaleY) - scissorY;
      gl.scissor(scissorX, scissorY, scissorW, scissorH);
      const lightHere = Boolean(options.pointer?.active && (!options.pointer.element || options.pointer.element === surface.element));
      gl.uniform1f(glassProgram.uniforms.uLightActive, lightHere ? 1 : 0);
      gl.uniform4f(glassProgram.uniforms.uRect, surface.rect.left, surface.rect.top, surface.rect.width, surface.rect.height);
      gl.uniform1f(glassProgram.uniforms.uRadius, surface.radius);
      gl.uniform1f(glassProgram.uniforms.uBevel, surface.bevel);
      gl.uniform1f(glassProgram.uniforms.uInnerEdge, surface.innerEdge);
      gl.uniform1f(glassProgram.uniforms.uSurfaceOpacity, surface.opacity ?? 1);
      gl.uniform1f(glassProgram.uniforms.uLiveBackdrop, surface.kind === "active-composer" ? 1 : 0);
      const optics = surfaceOptics(surface.kind, options.palette, options.wallpaper.opacity, options.decorativeDetails, options.wallpaper.period);
      gl.uniform1f(glassProgram.uniforms.uDetailSpecScale, optics.spec);
      gl.uniform1f(glassProgram.uniforms.uDetailFilmScale, optics.film);
      gl.uniform4fv(glassProgram.uniforms.uTint, optics.tint);
      const waves = options.ripples.get(surface.element);
      for (let i = 0; i < MAX_RIPPLES_PER_SURFACE; i++) {
        const wave = waves?.[i];
        const offset = i * 4;
        waveData[offset + 2] = wave ? Math.max(0, (options.now - wave.startedAt) / 1e3) : -1;
        if (!wave) continue;
        waveData[offset] = wave.x;
        waveData[offset + 1] = wave.y;
        waveData[offset + 3] = options.decorativeDetails ? 6 : 3.5;
      }
      gl.uniform4fv(glassProgram.uniforms["uRipples[0]"], waveData);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const composer = options.surfaces.find((surface) => surface.kind === "active-composer");
    if (composer) {
      drawSurface(composer);
      presentComposer(composer, width, height);
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
    } else {
      clearComposer();
    }
    for (const surface of options.surfaces) {
      if (surface !== composer) drawSurface(surface);
    }
    gl.disable(gl.SCISSOR_TEST);
  };
  const handleLost = (event) => {
    event.preventDefault();
    lost = true;
    clearComposer();
    onContextLost();
  };
  const handleRestored = () => onContextRestored();
  canvas.addEventListener("webglcontextlost", handleLost);
  canvas.addEventListener("webglcontextrestored", handleRestored);
  const destroy = (loseContext = false) => {
    if (destroyed) return;
    destroyed = true;
    clearComposer();
    canvas.removeEventListener("webglcontextlost", handleLost);
    canvas.removeEventListener("webglcontextrestored", handleRestored);
    if (!lost && !gl.isContextLost()) {
      deleteFrame(gl, current);
      deleteFrame(gl, previous);
      gl.deleteBuffer(quad);
      gl.deleteProgram(wallpaperProgram.program);
      gl.deleteProgram(blurProgram.program);
      gl.deleteProgram(glassProgram.program);
      if (loseContext) gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    canvas.remove();
  };
  return {
    canvas,
    get lost() {
      return lost;
    },
    get ready() {
      return !destroyed && !lost && current.processed !== void 0;
    },
    render,
    rebuildWallpaper,
    destroy
  };
}

// src/client/liquid-glass.ts
var WAKE_GEOMETRY = 1;
var WAKE_POINTER = 2;
var WAKE_RIPPLE = 4;
var WAKE_CROSSFADE = 8;
var WAKE_STATE = 16;
function asRect(rect) {
  return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
}
function baseColor(period) {
  if (period === "morning") return [235 / 255, 215 / 255, 196 / 255];
  if (period === "noon") return [232 / 255, 233 / 255, 228 / 255];
  return [23 / 255, 28 / 255, 36 / 255];
}
var SESSION_PROBE = "[data-session-panel-probe]";
var CONVERSATION_CONTENT = "[data-conversation-content]";
var SESSION_RESERVE = "data-session-panel-reserve";
var SESSION_MOVING = "data-session-panel-moving";
var LAYOUT_MUTATION_SELECTOR = [
  RIGHTBAR_FRAME,
  RIGHTBAR_PANEL,
  SESSION_PROBE,
  "[data-dockkit-surface]",
  "[data-dockkit-split]",
  "[data-sidebar-collapsed]",
  "[data-phase]",
  "[data-asuka-narrow-rightbar]",
  PLUGINS_WORKSPACE,
  PLUGINS_DETAIL,
  `${PLUGINS_WORKSPACE} > [data-mobile]`,
  WEBGL_SURFACE_SELECTOR
].join(",");
function crossfadeEase(progress) {
  const target = Math.max(0, Math.min(1, progress));
  if (target === 0 || target === 1) return target;
  const curve = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  let low = 0;
  let high = 1;
  for (let index = 0; index < 12; index += 1) {
    const middle = (low + high) / 2;
    if (curve(middle, 0.22, 0.36) < target) low = middle;
    else high = middle;
  }
  return curve((low + high) / 2, 1, 1);
}
function installLiquidGlass(root = document) {
  const view = root.defaultView;
  if (!view || !root.body || !view.ResizeObserver || !view.MutationObserver) return () => {
  };
  const reduced = view.matchMedia?.("(prefers-reduced-motion: reduce)");
  const canAnimate = () => !root.hidden && !reduced?.matches && root.body.dataset.asukaSchoolReduceMotion !== "true";
  let renderer;
  const structural = /* @__PURE__ */ new Map();
  const ripples = /* @__PURE__ */ new Map();
  let wallpaper = readWallpaperVisualState();
  let pointer;
  let wakeReasons = 0;
  let frame = 0;
  let disposed = false;
  let webglActive = false;
  let webglFailed = false;
  let geometrySettledFrames = 0;
  let geometryTracking = false;
  let lastCrossfade = -1;
  const originalEngineAttribute = root.body.getAttribute("data-asuka-liquid-engine");
  let radiusCache = /* @__PURE__ */ new WeakMap();
  let previousGeometry = "";
  const moving = /* @__PURE__ */ new Set();
  let reservedChat = null;
  let reservedProbe = null;
  let activeComposer;
  const pageClips = /* @__PURE__ */ new Set();
  function syncChatReserve(chat, probe = null, targetWidth = 0) {
    if (probe !== reservedProbe) {
      if (reservedProbe) resizeObserver.unobserve(reservedProbe);
      if (probe) resizeObserver.observe(probe);
      reservedProbe = probe;
    }
    if (chat !== reservedChat) {
      reservedChat?.removeAttribute("data-asuka-docked-chat");
      reservedChat?.style.removeProperty("--asuka-pushed-width");
      reservedChat = chat;
      chat?.setAttribute("data-asuka-docked-chat", "");
    }
    const width = `${targetWidth}px`;
    if (chat && chat.style.getPropertyValue("--asuka-pushed-width") !== width) {
      chat.style.setProperty("--asuka-pushed-width", width);
    }
  }
  const syncPageClips = (heading, top = 0) => {
    const clips = /* @__PURE__ */ new Map();
    const measure = (row, clipTop) => {
      if (!(row instanceof view.HTMLElement) || row.closest("[hidden]")) return;
      if (row.matches("[data-slot], [data-slot-item]") && view.getComputedStyle(row).display === "contents") {
        for (const child of row.children) measure(child, clipTop);
        return;
      }
      const offset = clipTop - row.getBoundingClientRect().top;
      if (offset > 0) clips.set(row, offset);
    };
    for (let row = heading?.nextElementSibling; row; row = row.nextElementSibling) {
      if (row.matches(PLUGINS_WORKSPACE)) {
        const mobileBar = row.querySelector(`${PLUGINS_MOBILE_BAR}:not([hidden] *)`);
        const search = row.querySelector(`${PLUGINS_SEARCH_HEADER}:not([hidden] *)`);
        measure(row.querySelector(PLUGINS_CONTENT), Math.max(top, mobileBar?.getBoundingClientRect().bottom ?? top));
        if (search) measure(row.querySelector("[data-plugin-scroll-list]"), Math.max(top, search.getBoundingClientRect().bottom));
      } else {
        measure(row, top);
      }
    }
    for (const row of pageClips) {
      if (!clips.has(row)) row.style.removeProperty("--asuka-page-clip");
    }
    pageClips.clear();
    for (const [row, offset] of clips) {
      const value = `${offset}px`;
      if (row.style.getPropertyValue("--asuka-page-clip") !== value) row.style.setProperty("--asuka-page-clip", value);
      pageClips.add(row);
    }
  };
  const restoreSurfaceMarkers = () => {
    syncChatReserve(null);
    syncPageClips();
    for (const [element, originalValue] of structural) {
      resizeObserver.unobserve(element);
      if (originalValue === null) element.removeAttribute("data-asuka-liquid-surface");
      else element.setAttribute("data-asuka-liquid-surface", originalValue);
    }
    structural.clear();
  };
  const clearFrame = () => {
    if (frame) view.cancelAnimationFrame(frame);
    frame = 0;
  };
  function disableWebGL(preserveRenderer = false, markFailed = false) {
    webglActive = false;
    if (markFailed) webglFailed = true;
    root.body.removeAttribute("data-asuka-liquid-engine");
    restoreSurfaceMarkers();
    clearFrame();
    moving.clear();
    wakeReasons = 0;
    geometryTracking = false;
    geometrySettledFrames = 0;
    previousGeometry = "";
    activeComposer = void 0;
    radiusCache = /* @__PURE__ */ new WeakMap();
    pointer = void 0;
    ripples.clear();
    if (!preserveRenderer && renderer) {
      renderer.destroy(false);
      renderer = void 0;
    }
  }
  function enableWebGL() {
    if (disposed) return;
    if (!wallpaper?.enabled || !wallpaper.currentImage || !root.body.hasAttribute("data-asuka-school-theme")) {
      webglFailed = false;
      disableWebGL();
      return;
    }
    if (webglFailed) return;
    if (!renderer) {
      renderer = createLiquidGlassWebGL(root, () => disableWebGL(true), () => {
        renderer?.destroy(false);
        renderer = void 0;
        webglFailed = false;
        enableWebGL();
        schedule(WAKE_STATE | WAKE_GEOMETRY);
      });
      if (!renderer) {
        webglFailed = true;
        return;
      }
    }
    if (renderer.lost) return;
    webglActive = true;
  }
  const surfaceElements = () => {
    if (!root.body.hasAttribute("data-asuka-school-theme")) return [];
    let elements;
    try {
      elements = root.querySelectorAll(WEBGL_SURFACE_SELECTOR);
    } catch {
      return [];
    }
    return [...elements].filter((element) => classifyLiquidSurface(element) !== void 0 && !element.closest("[hidden]"));
  };
  const schedule = (reason) => {
    if (disposed || root.hidden) return;
    wakeReasons |= reason;
    if (frame) return;
    frame = view.requestAnimationFrame(runFrame);
  };
  const readGeometry = (elements) => {
    const viewport = { left: 0, top: 0, right: view.innerWidth, bottom: view.innerHeight, width: view.innerWidth, height: view.innerHeight };
    const panelRects = /* @__PURE__ */ new Map();
    const result = [];
    for (const element of elements) {
      const kind = classifyLiquidSurface(element);
      if (!kind) continue;
      let rect = asRect(element.getBoundingClientRect());
      if (kind === "page-heading" || kind === "page-body") {
        const scroll = element.closest(PAGE_SCROLL);
        const heading = scroll?.querySelector(PAGE_HEADING);
        if (!scroll || !heading) continue;
        const height = (kind === "page-heading" ? rect : heading.getBoundingClientRect()).height;
        if (!height) continue;
        const gap = parseFloat(view.getComputedStyle(scroll).getPropertyValue("--asuka-floating-gap")) || 10;
        const page = pageGlassRects(asRect(scroll.getBoundingClientRect()), height, gap);
        rect = kind === "page-heading" ? page.heading : page.body;
      }
      let clip = viewport;
      let opacity = 1;
      let innerEdge = 0;
      if (kind === "rightbar") {
        if (view.getComputedStyle(element).visibility !== "visible") continue;
        const cell = element.closest('[data-dockkit-split] > :is([data-dockkit-host="dock"], [data-dockkit-empty])');
        const column = cell?.style.gridColumnStart;
        innerEdge = column === "1" ? 1 : column === "3" ? -1 : 0;
        const panel = element.closest(RIGHTBAR_PANEL);
        if (panel) {
          let panelRect = panelRects.get(panel);
          if (!panelRect) {
            panelRect = asRect(panel.getBoundingClientRect());
            panelRects.set(panel, panelRect);
          }
          clip = intersectRects(viewport, panelRect);
        }
      } else {
        const column = element.closest(kind === "sidebar" ? "div:has(> [data-slot='sidebar'])" : "div:has(> div > [data-slot='main'])");
        if (column) clip = intersectRects(viewport, column.getBoundingClientRect());
        if (kind === "session-panel") {
          const scroll = element.closest("[data-conversation-scroll]");
          if (scroll) clip = intersectRects(clip, scroll.getBoundingClientRect());
          opacity = Number(view.getComputedStyle(element).opacity);
        }
      }
      let radius = radiusCache.get(element);
      if (radius === void 0) {
        radius = Number.parseFloat(view.getComputedStyle(element).borderTopLeftRadius) || 16;
        radiusCache.set(element, radius);
      }
      result.push({ element, kind, rect, clip, radius, opacity, bevel: liquidBevel(rect.width, rect.height, kind), innerEdge });
    }
    return result;
  };
  function runFrame(timestamp) {
    frame = 0;
    if (disposed || root.hidden) return;
    wakeReasons = 0;
    if (!wallpaper?.enabled || !wallpaper.currentImage || !webglActive) return;
    const elements = surfaceElements();
    const aside = elements.find((element) => element.matches("aside[data-session-panel='docked']"));
    const chat = aside?.closest(CONVERSATION_CONTENT) ?? null;
    const requested = chat ?? reservedChat;
    const probe = requested?.querySelector(SESSION_PROBE) ?? null;
    const collapsed = requested?.closest("[data-rightbar-collapsed]:not([data-animating])");
    const released = !requested?.isConnected || !requested.hasAttribute(SESSION_RESERVE) || !probe || !chat && collapsed && !collapsed.getAnimations().some((animation) => "transitionProperty" in animation && animation.transitionProperty === "grid-template-columns") && probe.getBoundingClientRect().width < 1;
    const pinned = released ? null : requested;
    const panel = pinned?.closest(RIGHTBAR_FRAME)?.querySelector("[data-sidebar-right-panel='push']:not([hidden] *)");
    const targetWidth = pinned && panel ? Math.max(0, root.documentElement.clientWidth - pinned.getBoundingClientRect().left - panel.getBoundingClientRect().width) : 0;
    syncChatReserve(pinned, pinned ? probe : null, targetWidth);
    const geometries = readGeometry(elements);
    const painted = geometries.filter(
      (surface) => surface.clip.width > 0 && surface.clip.height > 0 && surface.rect.width >= 2 && surface.rect.height >= 2
    );
    activeComposer = painted.find((surface) => surface.kind === "active-composer");
    syncPageClips(
      painted.find((surface) => surface.kind === "page-heading")?.element,
      painted.find((surface) => surface.kind === "page-body")?.rect.top
    );
    const geometryKey = geometries.map((surface) => `${surface.kind}:${surface.rect.left.toFixed(2)},${surface.rect.top.toFixed(2)},${surface.rect.width.toFixed(2)},${surface.rect.height.toFixed(2)}`).join("|");
    const paintedElements = new Set(painted.map((surface) => surface.element));
    for (const [element, originalValue] of structural) {
      if (paintedElements.has(element)) continue;
      resizeObserver.unobserve(element);
      if (originalValue === null) element.removeAttribute("data-asuka-liquid-surface");
      else element.setAttribute("data-asuka-liquid-surface", originalValue);
      structural.delete(element);
      radiusCache.delete(element);
      ripples.delete(element);
      if (pointer?.element === element) pointer = void 0;
    }
    const reduceMotion = !canAnimate();
    if (reduceMotion) {
      ripples.clear();
    } else {
      for (const [element, waves] of ripples) {
        while (waves.length) {
          const age = Math.max(0, (timestamp - waves[0].startedAt) / 1e3);
          if (!(age > 1.4 || Math.exp(-age * 2) < 0.03)) break;
          waves.shift();
        }
        if (!waves.length) ripples.delete(element);
      }
    }
    const elapsed = timestamp - wallpaper.transitionStartedAt;
    const rawCrossfade = reduceMotion || wallpaper.transitionDurationMs === 0 || wallpaper.previousImage === void 0 ? 1 : Math.max(0, Math.min(1, elapsed / wallpaper.transitionDurationMs));
    const crossfade = crossfadeEase(rawCrossfade);
    if (crossfade !== lastCrossfade) lastCrossfade = crossfade;
    const detail = root.body.dataset.asukaSchoolDetails !== "false";
    const palette = presentationPalette(
      root.body.getAttribute("data-asuka-school-theme"),
      root.body.getAttribute("data-asuka-school-scene")
    );
    try {
      renderer?.render({
        surfaces: painted,
        wallpaper,
        palette,
        now: timestamp,
        crossfade,
        pointer: reduceMotion ? void 0 : pointer,
        ripples: reduceMotion ? /* @__PURE__ */ new Map() : ripples,
        decorativeDetails: detail,
        baseColor: baseColor(palette)
      });
    } catch {
      disableWebGL(false, true);
      return;
    }
    if (renderer?.ready) {
      for (const element of paintedElements) {
        if (!structural.has(element)) {
          structural.set(element, element.getAttribute("data-asuka-liquid-surface"));
          resizeObserver.observe(element);
        }
        if (element.getAttribute("data-asuka-liquid-surface") !== "webgl") element.setAttribute("data-asuka-liquid-surface", "webgl");
      }
      if (root.body.getAttribute("data-asuka-liquid-engine") !== "webgl") root.body.setAttribute("data-asuka-liquid-engine", "webgl");
    }
    let nextWake = 0;
    const crossfading = !reduceMotion && wallpaper.previousImage !== void 0 && crossfade < 1;
    if (crossfading) nextWake |= WAKE_CROSSFADE;
    if (!reduceMotion && ripples.size > 0) nextWake |= WAKE_RIPPLE;
    if (geometryTracking) {
      geometrySettledFrames = geometryKey === previousGeometry ? geometrySettledFrames + 1 : 0;
      previousGeometry = geometryKey;
      if (geometrySettledFrames >= 2) {
        for (const target of moving) {
          if (reduceMotion || !target.isConnected || !target.getAnimations().some(
            (animation) => animation.playState === "running" && ("transitionProperty" in animation ? LAYOUT_TRANSITION_PROPERTIES.has(String(animation.transitionProperty)) : target.hasAttribute("data-session-panel-motion"))
          )) moving.delete(target);
        }
      }
      if (geometrySettledFrames >= 2 && !moving.size) geometryTracking = false;
      else nextWake |= WAKE_GEOMETRY;
    }
    if (nextWake !== 0) schedule(nextWake);
  }
  const pointerSurface = (event) => {
    if (!(event.target instanceof view.Element) || event.target.closest("[data-dockkit-divider], [data-sidebar-right-toggle], [data-sidebar-right-expand], [data-sidebar-toggle], [data-session-panel-toggle]")) return;
    const target = event.target.closest(WEBGL_SURFACE_SELECTOR);
    return target && structural.has(target) ? target : void 0;
  };
  const onPointerMove = (event) => {
    if (!canAnimate() || event.pointerType === "touch") return;
    const target = pointerSurface(event);
    if (!target) return onPointerLeave();
    pointer = { x: event.clientX, y: event.clientY, active: true, element: target };
    schedule(WAKE_POINTER);
  };
  const onPointerLeave = () => {
    if (!pointer?.active) return;
    pointer = { ...pointer, active: false };
    schedule(WAKE_POINTER);
  };
  const onPointerDown = (event) => {
    if (!canAnimate() || event.pointerType === "touch") return;
    const target = pointerSurface(event);
    if (!target) return onPointerLeave();
    const waves = ripples.get(target) ?? [];
    if (waves.length >= MAX_RIPPLES_PER_SURFACE) waves.shift();
    waves.push({ x: event.clientX, y: event.clientY, startedAt: view.performance.now() });
    ripples.set(target, waves);
    schedule(WAKE_RIPPLE);
  };
  const onVisibility = () => {
    if (root.hidden) {
      clearFrame();
      wakeReasons = 0;
      pointer = void 0;
      ripples.clear();
      return;
    }
    schedule(WAKE_STATE | WAKE_GEOMETRY);
  };
  const onResize = () => {
    geometryTracking = true;
    geometrySettledFrames = 0;
    radiusCache = /* @__PURE__ */ new WeakMap();
    schedule(WAKE_GEOMETRY);
  };
  const onSurfaceResize = (entries) => {
    if (activeComposer && !root.hidden && entries.some((entry) => entry.target === activeComposer?.element)) {
      const { rect, element } = activeComposer;
      const next = element.getBoundingClientRect();
      if (next.width !== rect.width || next.height !== rect.height) {
        clearFrame();
        runFrame(view.performance.now());
        return;
      }
    }
    onResize();
  };
  const LAYOUT_TRANSITION_PROPERTIES = /* @__PURE__ */ new Set([
    "grid-template-columns",
    "width",
    "left",
    "right",
    "transform",
    "translate",
    "margin",
    "margin-right",
    "margin-inline-end",
    "padding",
    "padding-right",
    "padding-inline-end"
  ]);
  const onTransitionRun = (event) => {
    if (!webglActive || !(event.target instanceof view.Element) || !canAnimate()) return;
    if ("propertyName" in event ? !LAYOUT_TRANSITION_PROPERTIES.has(event.propertyName) : !event.target.matches("aside[data-session-panel='docked']")) return;
    moving.add(event.target);
    geometryTracking = true;
    geometrySettledFrames = 0;
    previousGeometry = "";
    schedule(WAKE_GEOMETRY);
  };
  const onTransitionEnd = (event) => {
    if (!webglActive || !moving.has(event.target)) return;
    schedule(WAKE_GEOMETRY);
  };
  const onReducedMotion = () => {
    pointer = void 0;
    ripples.clear();
    schedule(WAKE_STATE);
  };
  const onPageScroll = (event) => {
    if (webglActive && event.target instanceof view.Element && event.target.matches(PAGE_SCROLL)) schedule(WAKE_GEOMETRY);
  };
  const onMutation = (records) => {
    let layoutChanged = !!reservedProbe && !reservedProbe.isConnected;
    let clearRadii = false;
    let bodyChanged = false;
    let reduceMotionChanged = false;
    for (const element of structural.keys()) {
      if (!element.isConnected) {
        layoutChanged = true;
        break;
      }
    }
    for (const record of records) {
      if (record.type === "childList") {
        const touched = record.target instanceof view.Element && (record.target.matches(PLUGINS_SUBPAGE) || record.target.closest(PLUGINS_DETAIL) !== null) || [...record.addedNodes].some((node) => node instanceof view.Element && (node.matches(WEBGL_SURFACE_SELECTOR) || node.querySelector(WEBGL_SURFACE_SELECTOR) !== null));
        if (touched) layoutChanged = true;
        continue;
      }
      if (record.target === root.body) {
        bodyChanged = true;
        if (record.attributeName === "data-asuka-school-reduce-motion") reduceMotionChanged = true;
        if (record.attributeName?.startsWith("data-asuka-school")) clearRadii = true;
        continue;
      }
      if (!(record.target instanceof view.Element)) continue;
      let relevant = structural.has(record.target) || record.attributeName === "data-content-phase" && record.target.matches('[data-conversation-variant="main"]') || record.attributeName === SESSION_RESERVE && record.target.matches(CONVERSATION_CONTENT) || record.attributeName === SESSION_MOVING && record.target.matches("[data-conversation-scroll]");
      if (!relevant) {
        try {
          relevant = record.target.matches(LAYOUT_MUTATION_SELECTOR);
        } catch {
          relevant = false;
        }
      }
      if (relevant) {
        layoutChanged = true;
        if (record.attributeName === "style") clearRadii = true;
      }
    }
    if (clearRadii) radiusCache = /* @__PURE__ */ new WeakMap();
    if (!root.body.hasAttribute("data-asuka-school-theme")) {
      webglFailed = false;
      disableWebGL();
      return;
    }
    if (wallpaper?.enabled && wallpaper.currentImage && !webglActive && !webglFailed) enableWebGL();
    if (!webglActive) return;
    if (reduceMotionChanged && root.body.dataset.asukaSchoolReduceMotion === "true") onReducedMotion();
    if (layoutChanged) {
      geometryTracking = canAnimate();
      geometrySettledFrames = 0;
      schedule(WAKE_GEOMETRY);
    } else if (bodyChanged) {
      schedule(WAKE_STATE);
    }
  };
  const resizeObserver = new view.ResizeObserver(onSurfaceResize);
  resizeObserver.observe(root.body);
  const tree = new view.MutationObserver(onMutation);
  tree.observe(root.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      "style",
      "hidden",
      "data-phase",
      "data-content-phase",
      "data-asuka-school-theme",
      "data-asuka-school-scene",
      "data-asuka-school-details",
      "data-asuka-school-reduce-motion",
      "data-sidebar-right-open",
      "data-sidebar-right-opening",
      "data-rightbar-collapsed",
      "data-session-panel",
      SESSION_RESERVE,
      "data-session-panel-motion",
      SESSION_MOVING,
      "data-sidebar-right-panel",
      "data-sidebar-animating",
      "data-animating",
      "data-dragging",
      "data-dockkit-split",
      "data-asuka-narrow-rightbar",
      "data-mobile",
      "data-compact"
    ]
  });
  const unsubscribe = subscribeWallpaperVisualState((next) => {
    wallpaper = next;
    if (!next?.enabled || !next.currentImage) {
      webglFailed = false;
      disableWebGL();
    } else {
      enableWebGL();
      if (webglActive) schedule(WAKE_STATE | WAKE_GEOMETRY | WAKE_CROSSFADE);
    }
  });
  root.addEventListener("pointermove", onPointerMove, { passive: true, capture: true });
  root.addEventListener("pointercancel", onPointerLeave, true);
  root.addEventListener("pointerleave", onPointerLeave);
  root.addEventListener("pointerdown", onPointerDown, { passive: true, capture: true });
  root.body.addEventListener("transitionrun", onTransitionRun, true);
  root.body.addEventListener("transitionend", onTransitionEnd, true);
  root.body.addEventListener("transitioncancel", onTransitionEnd, true);
  root.body.addEventListener("animationstart", onTransitionRun, true);
  root.body.addEventListener("animationend", onTransitionEnd, true);
  root.body.addEventListener("animationcancel", onTransitionEnd, true);
  root.addEventListener("visibilitychange", onVisibility);
  root.addEventListener("scroll", onPageScroll, true);
  view.addEventListener("resize", onResize);
  reduced?.addEventListener("change", onReducedMotion);
  enableWebGL();
  schedule(WAKE_STATE | WAKE_GEOMETRY);
  return () => {
    if (disposed) return;
    disposed = true;
    clearFrame();
    wakeReasons = 0;
    unsubscribe();
    resizeObserver.disconnect();
    tree.disconnect();
    root.removeEventListener("pointermove", onPointerMove, true);
    root.removeEventListener("pointercancel", onPointerLeave, true);
    root.removeEventListener("pointerleave", onPointerLeave);
    root.removeEventListener("pointerdown", onPointerDown, true);
    root.body.removeEventListener("transitionrun", onTransitionRun, true);
    root.body.removeEventListener("transitionend", onTransitionEnd, true);
    root.body.removeEventListener("transitioncancel", onTransitionEnd, true);
    root.body.removeEventListener("animationstart", onTransitionRun, true);
    root.body.removeEventListener("animationend", onTransitionEnd, true);
    root.body.removeEventListener("animationcancel", onTransitionEnd, true);
    root.removeEventListener("visibilitychange", onVisibility);
    root.removeEventListener("scroll", onPageScroll, true);
    view.removeEventListener("resize", onResize);
    reduced?.removeEventListener("change", onReducedMotion);
    moving.clear();
    restoreSurfaceMarkers();
    ripples.clear();
    renderer?.destroy(true);
    renderer = void 0;
    if (originalEngineAttribute === null) root.body.removeAttribute("data-asuka-liquid-engine");
    else root.body.setAttribute("data-asuka-liquid-engine", originalEngineAttribute);
  };
}

// src/client/rightbar-layout.ts
var TRACKED = `${RIGHTBAR_COLUMN}, ${RIGHTBAR_PANEL}, ${RIGHTBAR_MODE}, [role="tooltip"]`;
var MARKER = "data-asuka-narrow-rightbar";
var BUTTON_MARKER = "data-asuka-rightbar-mode";
var WIDTHS = ["--asuka-narrow-sidebar-width", "--asuka-narrow-panel-width", "--asuka-narrow-track-width", "--asuka-narrow-full-width"];
function narrowRightbarWidths(width, sidebar) {
  const left = Math.max(0, Math.min(width, sidebar));
  return { left, right: Math.min(340, Math.max(0, width - left) * 0.45) };
}
function matchesRightbarShortcut(event, shortcut) {
  if (event.isComposing || event.keyCode === 229 || event.getModifierState("AltGraph")) return false;
  return shortcut.split(/\s+/).some((binding) => {
    const parts = binding.split("+");
    const key = parts.pop()?.toLowerCase();
    const modifiers = new Set(parts.map((part) => part.toLowerCase()));
    if (!key || [...modifiers].some((part) => !["control", "alt", "shift", "meta"].includes(part))) return false;
    const code = event.code.replace(/^(Key|Digit)/, "").toLowerCase();
    return (key === code || key === event.key.toLowerCase() && !event.code.startsWith("Numpad")) && event.ctrlKey === modifiers.has("control") && event.altKey === modifiers.has("alt") && event.shiftKey === modifiers.has("shift") && event.metaKey === modifiers.has("meta");
  });
}
function installNarrowRightbarLayout(root = document) {
  const view = root.defaultView;
  if (!view?.MutationObserver || !view.ResizeObserver) return () => {
  };
  const states = /* @__PURE__ */ new Map();
  const observed = /* @__PURE__ */ new Set();
  let pending = 0;
  let disposed = false;
  let composing = false;
  const restoreTooltip = (state2) => {
    const tip = state2.tooltip;
    if (!tip) return;
    if (tip.text.data === tip.appliedLabel) tip.text.data = tip.label;
    if (tip.element.getAttribute("aria-label") === tip.appliedAria) {
      if (tip.aria === null) tip.element.removeAttribute("aria-label");
      else tip.element.setAttribute("aria-label", tip.aria);
    }
    state2.tooltip = void 0;
  };
  const restoreLabel = (state2) => {
    restoreTooltip(state2);
    if (state2.button) {
      if (state2.button.getAttribute("aria-label") === state2.appliedLabel) {
        if (state2.label === null) state2.button.removeAttribute("aria-label");
        else state2.button.setAttribute("aria-label", state2.label);
      }
      if (state2.buttonMarker == null) state2.button.removeAttribute(BUTTON_MARKER);
      else state2.button.setAttribute(BUTTON_MARKER, state2.buttonMarker);
      state2.button = void 0;
      state2.appliedLabel = void 0;
    }
  };
  const restore = (frame, state2) => {
    restoreLabel(state2);
    if (state2.marker === null) frame.removeAttribute(MARKER);
    else frame.setAttribute(MARKER, state2.marker);
    WIDTHS.forEach((name, index) => {
      const saved = state2.styles[index];
      if (saved.value) frame.style.setProperty(name, saved.value, saved.priority);
      else frame.style.removeProperty(name);
    });
    states.delete(frame);
  };
  const sync = () => {
    pending = 0;
    if (disposed) return;
    const active = root.body.hasAttribute("data-asuka-school-theme");
    const frames = new Set(active ? root.querySelectorAll(RIGHTBAR_FRAME) : []);
    for (const frame of observed) {
      if (!frames.has(frame)) {
        resize.unobserve(frame);
        observed.delete(frame);
      }
    }
    const widths = /* @__PURE__ */ new Map();
    for (const frame of frames) {
      if (!observed.has(frame)) {
        observed.add(frame);
        resize.observe(frame);
      }
      widths.set(frame, frame.getBoundingClientRect().width);
    }
    for (const [frame, state2] of states) {
      const width = widths.get(frame);
      if (width === void 0 || width <= 0 || width >= 768) restore(frame, state2);
    }
    if (!active) return;
    for (const frame of frames) {
      const width = widths.get(frame) ?? 0;
      if (width >= 768 || width <= 0) continue;
      const panel = frame.querySelector(`${RIGHTBAR_PANEL}:not([hidden], [hidden] *)`);
      if (!panel) {
        const state3 = states.get(frame);
        if (state3) restore(frame, state3);
        continue;
      }
      let state2 = states.get(frame);
      if (!state2) {
        state2 = { marker: frame.getAttribute(MARKER), styles: WIDTHS.map((name) => ({
          value: frame.style.getPropertyValue(name),
          priority: frame.style.getPropertyPriority(name)
        })), fullscreen: false, label: null };
        states.set(frame, state2);
      }
      if (state2.panel !== panel) {
        restoreLabel(state2);
        state2.panel = panel;
        state2.fullscreen = false;
      }
      const sidebar = Number.parseFloat(frame.style.gridTemplateColumns) || 0;
      const sizes = narrowRightbarWidths(width, sidebar);
      const values = [`${sizes.left}px`, `${sizes.right}px`, panel.hasAttribute("data-sidebar-right-open") ? `${sizes.right}px` : "0px", `${width}px`];
      WIDTHS.forEach((name, index) => {
        if (frame.style.getPropertyValue(name) !== values[index]) frame.style.setProperty(name, values[index]);
      });
      const fullscreen = state2.fullscreen;
      const mode = fullscreen ? "fullscreen" : "push";
      if (frame.getAttribute(MARKER) !== mode) frame.setAttribute(MARKER, mode);
      const button = panel.querySelector(RIGHTBAR_MODE);
      if (button !== state2.button) {
        restoreLabel(state2);
        state2.button = button ?? void 0;
        state2.label = button?.getAttribute("aria-label") ?? null;
        state2.buttonMarker = button?.getAttribute(BUTTON_MARKER) ?? null;
      }
      if (button) {
        const nativeLabel = button.getAttribute("aria-label");
        if (nativeLabel !== state2.appliedLabel) state2.label = nativeLabel;
        const chinese = /[\u4e00-\u9fff]/.test(state2.label ?? "");
        const label = fullscreen ? chinese ? "\u9000\u51FA\u5168\u5C4F" : "Exit fullscreen" : chinese ? "\u5168\u5C4F" : "Fullscreen";
        if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label);
        state2.appliedLabel = label;
        button.setAttribute(BUTTON_MARKER, mode);
        const tip = button.nextElementSibling;
        const text = tip?.matches('[role="tooltip"]') ? tip.firstElementChild?.firstChild : null;
        if (state2.tooltip?.element !== tip || state2.tooltip?.text !== text) restoreTooltip(state2);
        if (tip instanceof view.HTMLElement && text instanceof view.Text) {
          const saved = state2.tooltip ??= {
            element: tip,
            text,
            label: text.data,
            aria: tip.getAttribute("aria-label"),
            appliedLabel: text.data,
            appliedAria: tip.getAttribute("aria-label")
          };
          if (text.data !== saved.appliedLabel) saved.label = text.data;
          if (tip.getAttribute("aria-label") !== saved.appliedAria) saved.aria = tip.getAttribute("aria-label");
          const aria = saved.aria?.startsWith(saved.label) ? label + saved.aria.slice(saved.label.length) : saved.aria;
          if (text.data !== label) text.data = label;
          if (aria !== null && tip.getAttribute("aria-label") !== aria) tip.setAttribute("aria-label", aria);
          saved.appliedLabel = label;
          saved.appliedAria = aria;
        }
      }
    }
  };
  const schedule = () => {
    if (!disposed && !pending) pending = view.requestAnimationFrame(sync);
  };
  const toggleFullscreen = (state2) => {
    if (pending) view.cancelAnimationFrame(pending);
    state2.fullscreen = !state2.fullscreen;
    sync();
  };
  const resize = new view.ResizeObserver(schedule);
  const mutations = new view.MutationObserver((records) => {
    if (records.some((record) => record.type === "characterData" ? record.target.parentElement?.closest('[role="tooltip"]') != null : record.type === "childList" ? [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof view.HTMLElement && (node.matches(TRACKED) || node.querySelector(TRACKED))) : record.target === root.body || record.target instanceof view.HTMLElement && (record.target.matches(TRACKED) || observed.has(record.target) || record.attributeName === "hidden" || record.attributeName === "data-rightbar-col"))) schedule();
  });
  mutations.observe(root.body, {
    childList: true,
    subtree: true,
    attributes: true,
    characterData: true,
    attributeFilter: ["style", "hidden", "aria-label", "data-rightbar-col", "data-sidebar-right-open", "data-sidebar-right-panel", "data-asuka-school-theme"]
  });
  const toggle = (event) => {
    if (!(event.target instanceof view.Element)) return;
    const button = event.target.closest(RIGHTBAR_MODE);
    const frame = button?.closest(RIGHTBAR_FRAME);
    const state2 = frame && states.get(frame);
    if (!frame || !state2 || !root.body.hasAttribute("data-asuka-school-theme") || frame.getBoundingClientRect().width >= 768) return;
    event.preventDefault();
    event.stopPropagation();
    toggleFullscreen(state2);
  };
  const keydown = (event) => {
    if (event.defaultPrevented || composing || !(event.target instanceof view.Element) || root.querySelector('[role="dialog"][aria-modal="true"], [role="menu"]')) return;
    const panel = event.target.closest(RIGHTBAR_PANEL);
    const frame = panel?.closest(RIGHTBAR_FRAME);
    const state2 = frame && states.get(frame);
    const button = state2?.button;
    if (!frame || !panel?.hasAttribute("data-sidebar-right-open") || !state2 || !button || event.target.closest('[data-dockkit-host="dock"]') === null || event.target.closest("[hidden], [inert]") || button.hasAttribute("disabled") || !root.body.hasAttribute("data-asuka-school-theme") || frame.getBoundingClientRect().width >= 768 || !matchesRightbarShortcut(event, button.getAttribute("aria-keyshortcuts") ?? "")) return;
    event.preventDefault();
    if (!event.repeat) toggleFullscreen(state2);
  };
  const compositionStart = () => {
    composing = true;
  };
  const compositionEnd = () => {
    composing = false;
  };
  root.addEventListener("click", toggle, true);
  root.addEventListener("keydown", keydown);
  root.addEventListener("compositionstart", compositionStart, true);
  root.addEventListener("compositionend", compositionEnd, true);
  view.addEventListener("blur", compositionEnd);
  sync();
  return () => {
    disposed = true;
    if (pending) view.cancelAnimationFrame(pending);
    mutations.disconnect();
    resize.disconnect();
    observed.clear();
    root.removeEventListener("click", toggle, true);
    root.removeEventListener("keydown", keydown);
    root.removeEventListener("compositionstart", compositionStart, true);
    root.removeEventListener("compositionend", compositionEnd, true);
    view.removeEventListener("blur", compositionEnd);
    for (const [frame, state2] of states) restore(frame, state2);
  };
}

// src/client/index.ts
var inject = ["slots", "locale", "sessions", "configForms"];
function installThemeEffects() {
  const disposers = [];
  const dispose = () => {
    while (disposers.length) disposers.pop()();
  };
  try {
    for (const install of [installLiquidGlass, installCommandMenuToggleGuard, installDockCloseMotion, installNarrowRightbarLayout]) {
      disposers.push(install());
    }
  } catch (error) {
    dispose();
    throw error;
  }
  return dispose;
}
function apply(ctx) {
  ctx.effect(() => installAsukaStyles(), "asuka-school-theme: owned styles");
  ctx.effect(() => ctx.locale.register(ASUKA_LOCALE_NAMESPACE, asukaLocales), "asuka-school-theme: locales");
  const scope = ctx.configForms.get(ASUKA_SETTINGS_NAMESPACE_ID);
  const store = createAsukaSettingsStore();
  const controller = createAsukaThemeController({ settings: scope, syncView: store.sync, installThemeEffects });
  ctx.effect(() => () => controller.dispose(), "asuka-school-theme: controller");
  const settingsProps = { ...controller, useAsukaSettings: store.useAsukaSettings };
  ctx.slots.inject("settings.general.item", () => ctx.slots.register({
    name: "settings.general.item",
    id: "asuka-school-theme",
    order: 40,
    locale: ASUKA_LOCALE_NAMESPACE,
    inject: () => settingsProps
  }, AsukaQuickRow));
  const sectionLabel = ctx.locale.bind(ASUKA_LOCALE_NAMESPACE);
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: "asuka-school-theme",
    order: 40,
    label: () => sectionLabel("section.title"),
    locale: ASUKA_LOCALE_NAMESPACE,
    inject: () => settingsProps
  }, AsukaSection));
  ctx.slots.inject("conversation.session.header.actions", () => ctx.slots.register({
    name: "conversation.session.header.actions",
    id: "asuka-session-title-editor",
    order: 20,
    locale: ASUKA_LOCALE_NAMESPACE,
    inject: (sessionId) => ({
      renameTitle: (title) => renameSessionTitle(ctx.sessions, sessionId, title)
    })
  }, SessionTitleEditor));
}

    return module.exports;
  },
});
