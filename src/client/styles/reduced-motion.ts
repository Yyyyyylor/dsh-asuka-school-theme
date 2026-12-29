import { DOCK_SURFACE, RIGHTBAR_FRAME, SETTINGS, SETTINGS_CARD, SETTINGS_LAYER } from '../host-selectors.js'
import { ASUKA_LIQUID_REDUCED_MOTION_STYLES } from '../liquid-glass-styles.js'

export const ASUKA_REDUCED_MOTION_STYLES: string = String.raw`
body[data-asuka-school-reduce-motion='true'] #asuka-school-wallpaper-root,
body[data-asuka-school-reduce-motion='true'] .asuka-school-wallpaper-layer,
body[data-asuka-school-reduce-motion='true'][data-asuka-school-theme] { transition: none; }
body[data-asuka-school-reduce-motion='true'] .asuka-school-wallpaper-layer { will-change: auto; }
body[data-asuka-school-reduce-motion='true'] ${SETTINGS} > * {
  animation: none;
}
body[data-asuka-school-reduce-motion='true'] ${SETTINGS_LAYER} > :is([aria-hidden='true'], ${SETTINGS_CARD}),
body[data-asuka-school-reduce-motion='true'] ${SETTINGS}::before,
body[data-asuka-school-reduce-motion='true'] ${SETTINGS}::after {
  animation: none;
  transition: none;
}
body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] [data-menu-material='translucent'] {
  animation: none;
}
@media (max-width: 767px) {
  body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] div[data-asuka-narrow-rightbar]:has(> [data-rightbar-col]) {
    transition: none !important;
  }
}
/* The plugin preference also stops native frame/rail/dock layout motion. */
body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] :is(
  ${RIGHTBAR_FRAME},
  [data-animating]:has(> [data-rightbar-col]) > [data-side],
  [data-slot='sidebar'] [data-sidebar-animating],
  [data-slot='sidebar'] [class*='_fading'] > *,
  [data-slot='sidebar'] [class*='_wide'],
  [data-slot='sidebar'] [class*='_railIn'] *,
  [data-sidebar-right-panel],
  ${DOCK_SURFACE} > div,
  [data-sidebar-right-panel] [data-dockkit-host='dock'],
  [data-sidebar-right-panel] [data-dockkit-empty],
  [data-sidebar-right-panel] [data-dockkit-divider]
) { animation: none; transition: none !important; }
body[data-asuka-school-theme][data-asuka-school-reduce-motion='true']
:is([data-conversation-scroll][data-session-panel-moving], [data-chat-aside]:has([data-session-panel-probe][data-session-panel-moving])) {
  transition: none !important;
}
/* The host uses animationend to release the motion marker and unmount on exit. */
body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] [data-session-panel-motion] {
  animation-duration: 0s;
}
${ASUKA_LIQUID_REDUCED_MOTION_STYLES}
`
