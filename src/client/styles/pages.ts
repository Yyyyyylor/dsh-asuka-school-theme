import { CONTRIBUTED_HEADING, PAGE_HEADING, PAGE_SCROLL, PLUGINS_BAR, PLUGINS_MOBILE_BAR, PLUGINS_SEARCH_HEADER, PLUGINS_WORKSPACE, TASK_HEADING } from '../host-selectors.js'

export const PAGES_STYLES: string = String.raw`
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
}`
