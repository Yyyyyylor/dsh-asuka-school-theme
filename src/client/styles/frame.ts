import { RIGHTBAR_FRAME } from '../host-selectors.js'

export const FRAME_STYLES: string = String.raw`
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
}`
