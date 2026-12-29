import { SETTINGS, SETTINGS_CARD, SETTINGS_LAYER } from '../host-selectors.js'

export const SETTINGS_STYLES: string = String.raw`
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
}`
