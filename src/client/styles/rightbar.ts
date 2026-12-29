import { DOCK_SURFACE, RIGHTBAR_FRAME, RIGHTBAR_MODE, RIGHTBAR_PANEL } from '../host-selectors.js'

export const RIGHTBAR_STYLES: string = String.raw`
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
}`
