import { DOCK_EMPTY, DOCK_PANE, HEADER, HERO_COMPOSER, SIDEBAR } from '../host-selectors.js'
const FLOATING_SURFACES = [SIDEBAR, HEADER, DOCK_PANE, DOCK_EMPTY].join(',\n  ')

export const FLOATING_STYLES: string = String.raw`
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
}`
