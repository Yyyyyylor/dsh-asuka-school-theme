import { FOUNDATION_STYLES } from './styles/foundation.js'
import { TOKENS_STYLES } from './styles/tokens.js'
import { PAGES_STYLES } from './styles/pages.js'
import { SESSION_PANEL_STYLES } from './styles/session-panel.js'
import { SETTINGS_STYLES } from './styles/settings.js'
import { MENUS_STYLES } from './styles/menus.js'
import { COMPOSER_STYLES } from './styles/composer.js'
import { CONVERSATION_STYLES } from './styles/conversation.js'
import { FRAME_STYLES } from './styles/frame.js'
import { RIGHTBAR_STYLES } from './styles/rightbar.js'
import { FLOATING_STYLES } from './styles/floating.js'
import { NAVIGATION_STYLES } from './styles/navigation.js'
import { CODE_BLOCK_STYLES } from './styles/code-block.js'
import { CONTROLS_STYLES, CONTROL_OVERRIDES } from './styles/controls.js'
import { SESSION_TITLE_STYLES } from './styles/session-title.js'
import { ASUKA_REDUCED_MOTION_STYLES } from './styles/reduced-motion.js'
import { ASUKA_LIQUID_STYLES } from './liquid-glass-styles.js'
import { ASUKA_OVERLAY_STYLES } from './overlay-glass-styles.js'

const STYLE_ID = 'dsh-asuka-school-theme-styles'
const REDUCED_MOTION_STYLE_ID = 'dsh-asuka-school-theme-reduced-motion-styles'

// Preserve cascade order. Each fragment starts with a newline; the two
// standalone glass stylesheets retain their original separators.
export const ASUKA_STYLES = [
  FOUNDATION_STYLES,
  TOKENS_STYLES,
  PAGES_STYLES,
  SESSION_PANEL_STYLES,
  SETTINGS_STYLES,
  MENUS_STYLES,
  COMPOSER_STYLES,
  CONVERSATION_STYLES,
  FRAME_STYLES,
  RIGHTBAR_STYLES,
  FLOATING_STYLES,
  NAVIGATION_STYLES,
  CODE_BLOCK_STYLES,
  CONTROLS_STYLES,
  SESSION_TITLE_STYLES,
  CONTROL_OVERRIDES,
  `\n${ASUKA_LIQUID_STYLES}\n${ASUKA_OVERLAY_STYLES}\n`,
].join('')

/* Enabled only while the plugin reduced-motion preference is active so these
   broad layout/animation overrides skip selector matching in normal motion. */
export { ASUKA_REDUCED_MOTION_STYLES }

export function syncAsukaReducedMotionStyles(enabled: boolean): void {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return
  const style = document.getElementById(REDUCED_MOTION_STYLE_ID)
  if (style !== null && 'disabled' in style) {
    (style as HTMLStyleElement).disabled = !enabled
  }
}

export function installAsukaStyles(): () => void {
  if (typeof document === 'undefined') return () => undefined
  const existing = document.getElementById(STYLE_ID)
  if (existing !== null) return () => undefined

  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = ASUKA_STYLES

  const reducedStyle = document.createElement('style')
  reducedStyle.id = REDUCED_MOTION_STYLE_ID
  reducedStyle.textContent = ASUKA_REDUCED_MOTION_STYLES
  document.head.append(style, reducedStyle)
  reducedStyle.disabled = document.body?.getAttribute('data-asuka-school-reduce-motion') !== 'true'
  return () => {
    reducedStyle.remove()
    style.remove()
  }
}
