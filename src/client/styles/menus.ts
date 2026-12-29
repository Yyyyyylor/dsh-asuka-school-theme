export const MENUS_STYLES: string = String.raw`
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
}`
