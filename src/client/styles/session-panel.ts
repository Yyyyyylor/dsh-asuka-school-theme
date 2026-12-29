const WEBGL_SESSION_PANEL = "aside[data-session-panel='docked'][data-asuka-liquid-surface='webgl']"

export const SESSION_PANEL_STYLES: string = String.raw`
/* The pinned Session panel uses the chat gutter and can become an overlay.
   Its absolute offset, scrollbar gutter and motion lifecycle belong to DSH. */
body[data-asuka-school-theme] aside[data-session-panel] {
  z-index: 3;
  border-radius: var(--asuka-floating-radius);
  background: var(--asuka-glass-sheen), color-mix(in srgb, var(--asuka-settings-glass-fallback) 94%, transparent);
  box-shadow: inset 0 0 0 1px var(--asuka-page-edge), 0 4px 14px var(--asuka-glass-shadow);
}
body[data-asuka-school-theme] aside[data-session-panel='docked'] {
  corner-shape: round;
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
}`
