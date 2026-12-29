export const FOUNDATION_STYLES: string = String.raw`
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
}`
