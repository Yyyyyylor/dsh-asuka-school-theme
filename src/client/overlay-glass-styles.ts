const MODAL_CARD = "[role='dialog'][aria-modal='true']:not([data-shortcut-modal='settings'])"
const MODAL_LAYER = `div[role='presentation']:has(> [aria-hidden='true'] + ${MODAL_CARD})`
const MODAL = `${MODAL_LAYER} > ${MODAL_CARD}`
const DIRECTORY = `${MODAL}:has(> [class*='_editorScope'] [class*='_millerRow'])`

/** Native Modal is also used for nested pickers, confirmation and provider
 * forms. Keep its layer, clipping, sizing and focus handling host-owned. */
export const ASUKA_OVERLAY_STYLES = String.raw`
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
`
