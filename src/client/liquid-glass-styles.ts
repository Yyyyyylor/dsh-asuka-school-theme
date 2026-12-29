/** CSS-only glass materials. Structural surfaces switch back to this treatment
 * whenever the wallpaper-refraction renderer is unavailable or disabled. */
export const ASUKA_LIQUID_STYLES = String.raw`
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
`

export const ASUKA_LIQUID_REDUCED_MOTION_STYLES = String.raw`
/* Pointer, ripple and transition sampling are stopped by the renderer scheduler. */
`
