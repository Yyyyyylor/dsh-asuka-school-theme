import { ASUKA_LIQUID_REDUCED_MOTION_STYLES, ASUKA_LIQUID_STYLES } from './liquid-glass-styles.js'
import { CONTRIBUTED_HEADING, PLUGINS_BAR, PLUGINS_MOBILE_BAR, PLUGINS_SEARCH_HEADER, PLUGINS_WORKSPACE, TASK_HEADING } from './liquid-glass-surfaces.js'
import { ASUKA_OVERLAY_STYLES } from './overlay-glass-styles.js'

const STYLE_ID = 'dsh-asuka-school-theme-styles'
const REDUCED_MOTION_STYLE_ID = 'dsh-asuka-school-theme-reduced-motion-styles'
const SETTINGS_CARD = "[role='dialog'][data-shortcut-modal='settings']"
const SETTINGS_LAYER = `div[role='presentation']:has(> [aria-hidden='true'] + ${SETTINGS_CARD})`
const SETTINGS = `${SETTINGS_LAYER} > ${SETTINGS_CARD}`
const WEBGL_SESSION_PANEL = "aside[data-session-panel='docked'][data-asuka-liquid-surface='webgl']"
const USER_BUBBLE = "[data-chat-flow-kind]:is([data-chat-flow-kind='user'], [data-chat-flow-kind='steering'], [data-chat-flow-kind='question-reply']) [class*='_bubble']:not([class*='_bubbleWidth'], [role='tooltip'])"

export const ASUKA_STYLES = String.raw`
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
}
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
body[data-asuka-school-theme][data-asuka-school-scene='morning'] {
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
body[data-asuka-school-theme][data-asuka-school-scene='night'] {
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
}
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
body[data-asuka-school-theme] [data-global-panel]::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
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
}
/* The pinned Session panel uses the chat gutter and can become an overlay.
   Its absolute offset, scrollbar gutter and motion lifecycle belong to DSH. */
body[data-asuka-school-theme] aside[data-session-panel] {
  z-index: 3;
  border-radius: var(--asuka-floating-radius);
  background: var(--asuka-glass-sheen), color-mix(in srgb, var(--asuka-settings-glass-fallback) 94%, transparent);
  box-shadow: inset 0 0 0 1px var(--asuka-page-edge), 0 4px 14px var(--asuka-glass-shadow);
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
}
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
}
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
}
body[data-asuka-school-theme] [data-composer-card] {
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
  pointer-events: none;
  -webkit-backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
}
body[data-asuka-school-theme] [data-composer-card] {
  position: relative;
  z-index: 2;
}
/* The chat flow slot is display: contents in rc.5. Raise the actual message
   boxes above the wallpaper while keeping the native scrollport and handles. */
body[data-asuka-school-theme] [data-chat-flow] > *,
body[data-asuka-school-theme] [data-chat-flow] > [data-slot='conversation.chat.flow'] > [data-chat-flow-key] {
  position: relative;
  z-index: 2;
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
}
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
body[data-asuka-school-theme] div:has(> [data-rightbar-col]) {
  transition: grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out);
}
body[data-asuka-school-theme] div:has(> [data-rightbar-col]):is([data-dragging], [data-rightbar-fullscreen], [data-rightbar-instant]) {
  transition: none;
}
@media (prefers-reduced-motion: reduce) {
  body[data-asuka-school-theme] div:has(> [data-rightbar-col]) { transition: none !important; }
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
}
/* The panel's inline width, right anchoring and dock slide/fullscreen lifecycle
   remain native. Padding reduces the dock's measured content area, not its track.
   Do not filter/clip the panel: it also owns floating panes and fixed tooltips. */
body[data-asuka-school-theme] [data-sidebar-right-panel] {
  box-sizing: border-box;
  padding: var(--asuka-floating-gap);
  transition: width var(--ds-transition-duration-slow) var(--ds-ease-in-out);
}
/* Keep dock cells on the same layout timeline as AppFrame's grid and our
   canvas. Wide native fullscreen waits for a transform transition; leave that
   path and all floating hosts alone. A new dock cell needs a starting style. */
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
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-surface] > div[data-dockkit-split]:has(> :is([data-dockkit-host='dock'], [data-dockkit-empty])) {
  transition: grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out);
}
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-surface] > div:not([data-dockkit-split]):has(> :is([data-dockkit-host='dock'], [data-dockkit-empty])) {
  grid-template-columns: minmax(0, 1fr) 0px minmax(0, 0fr) !important;
}
/* Closing motion is owned by dock-motion.ts: animate the observed surface,
   rather than this grid, so DockKit refreshes room through the final width. */
/* Pointer tracking marks the native divider/tab while captured. Resizing must
   follow the pointer immediately, including the frame's outer width handle. */
body[data-asuka-school-theme] [data-dragging] [data-sidebar-right-panel],
body[data-asuka-school-theme] [data-dragging] [data-sidebar-right-panel] [data-dockkit-surface] > div,
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-surface] > div:has([data-dockkit-pointer]) {
  transition: none !important;
}
/* Interpolate the same three tracks and right-anchored panel in both modes.
   Fullscreen also folds the native clipped sidebar/center columns to zero,
   so their glass does not show through the fullscreen pane's left rim. */
@media (min-width: 768px) {
  body[data-asuka-school-theme] div:has(> [data-rightbar-col]):has([data-sidebar-right-open], [data-sidebar-right-panel='fullscreen']:not([hidden], [hidden] *)):not([data-dragging]) {
    transition: grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out);
  }
  body[data-asuka-school-theme] div:has(> [data-rightbar-col]):has([data-sidebar-right-panel='fullscreen'][data-sidebar-right-open]:not([hidden], [hidden] *)) {
    grid-template-columns: 0px minmax(0, 1fr) minmax(0, 100%) !important;
  }
  body[data-asuka-school-theme] div:has(> [data-rightbar-col]):has([data-sidebar-right-open]) [data-slot='main.conversation'] > * {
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
    --dsh-sidebar-width: var(--asuka-narrow-panel-width) !important;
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
  body[data-asuka-school-theme] [data-sidebar-right-mode][data-asuka-rightbar-mode='push'] > svg { display: none; }
  body[data-asuka-school-theme] [data-sidebar-right-mode][data-asuka-rightbar-mode='push']::before {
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
  body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-surface] > div {
    transition: none !important;
  }
}
body[data-asuka-school-theme] :is(
  [data-slot='sidebar'] > *,
  header:has(> [data-conversation-header-leading]),
  [data-sidebar-right-panel] [data-dockkit-host='dock'] > [data-dockkit-pane],
  [data-sidebar-right-panel] [data-dockkit-empty]
) {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  border: 1px solid var(--asuka-glass-edge);
  border-radius: var(--asuka-floating-radius);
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
  [data-slot='sidebar'] > *,
  header:has(> [data-conversation-header-leading]),
  [data-sidebar-right-panel] [data-dockkit-host='dock'] > [data-dockkit-pane],
  [data-sidebar-right-panel] [data-dockkit-empty]
)::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background-color: var(--asuka-floating-surface);
  background-image: var(--asuka-glass-sheen);
  -webkit-backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
}
/* WebGL owns painted structural fills, rims and soft shadows. Scope suppression
   to painted surfaces so an unclipped or newly mounted pane retains CSS frost. */
body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] :is(
  [data-slot='sidebar'] > *,
  header:has(> [data-conversation-header-leading]),
  [data-sidebar-right-panel] [data-dockkit-host='dock'] > [data-dockkit-pane],
  [data-sidebar-right-panel] [data-dockkit-empty],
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
  [data-slot='sidebar'] > *,
  header:has(> [data-conversation-header-leading]),
  [data-sidebar-right-panel] [data-dockkit-host='dock'] > [data-dockkit-pane],
  [data-sidebar-right-panel] [data-dockkit-empty],
  [data-phase='hero'] [data-composer-card]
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
    [data-slot='sidebar'] > *,
    header:has(> [data-conversation-header-leading]),
    [data-sidebar-right-panel] [data-dockkit-host='dock'] > [data-dockkit-pane],
    [data-sidebar-right-panel] [data-dockkit-empty]
  )::before { background-color: var(--asuka-settings-glass-fallback); }
}
@media (max-width: 640px) {
  body[data-asuka-school-theme] {
    --asuka-floating-gap: 6px;
    --asuka-floating-radius: 12px;
  }
  body[data-asuka-school-theme] header:has(> [data-conversation-header-leading]) {
    padding-inline: 10px 20px;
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
}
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
}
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
}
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
.asuka-reset-button { padding: 8px 10px; border: 1px solid var(--asuka-glass-edge-soft); border-radius: 6px; color: var(--dsw-alias-label-primary); background-color: var(--asuka-glass-surface-soft); background-image: var(--asuka-glass-sheen); white-space: nowrap; }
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
}
body[data-asuka-school-details='true'] { --asuka-selection-rail: var(--dsw-specific-sidebar-nav-item-active-accent); }
@media (max-width: 640px) {
  .asuka-mode-switch { width: fit-content; }
  .asuka-theme-cards { grid-template-columns: 1fr; }
  .asuka-section-footer { align-items: flex-start; flex-direction: column; }
  .asuka-session-title-input { width: clamp(112px, 34vw, 180px); }
}
${ASUKA_LIQUID_STYLES}
${ASUKA_OVERLAY_STYLES}
`

/* Enabled only while the plugin reduced-motion preference is active so these
   broad layout/animation overrides skip selector matching in normal motion. */
export const ASUKA_REDUCED_MOTION_STYLES = String.raw`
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
  div:has(> [data-rightbar-col]),
  [data-animating]:has(> [data-rightbar-col]) > [data-side],
  [data-slot='sidebar'] [data-sidebar-animating],
  [data-slot='sidebar'] [class*='_fading'] > *,
  [data-slot='sidebar'] [class*='_wide'],
  [data-slot='sidebar'] [class*='_railIn'] *,
  [data-sidebar-right-panel],
  [data-sidebar-right-panel] [data-dockkit-surface] > div,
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
`

export function syncAsukaReducedMotionStyles(enabled: boolean): void {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return
  const style = document.getElementById(REDUCED_MOTION_STYLE_ID)
  if (style !== null && 'disabled' in style) {
    (style as HTMLStyleElement).disabled = !enabled
  }
}

export function installAsukaStyles(): () => void {
  if (typeof document === 'undefined') return () => undefined
  const existing = document.getElementById(STYLE_ID)
  if (existing !== null) return () => undefined

  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = ASUKA_STYLES

  const reducedStyle = document.createElement('style')
  reducedStyle.id = REDUCED_MOTION_STYLE_ID
  reducedStyle.textContent = ASUKA_REDUCED_MOTION_STYLES
  document.head.append(style, reducedStyle)
  reducedStyle.disabled = document.body?.getAttribute('data-asuka-school-reduce-motion') !== 'true'
  return () => {
    reducedStyle.remove()
    style.remove()
  }
}
