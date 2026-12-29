// DSH 0.4.1-alpha.1 Web / Desktop. Keep structural and CSS-module dependencies
// shared by host interaction, geometry sampling and CSS in one place.
export const RIGHTBAR_COLUMN = '[data-rightbar-col]'
export const RIGHTBAR_FRAME = `div:has(> ${RIGHTBAR_COLUMN})`
export const RIGHTBAR_PANEL = '[data-sidebar-right-panel]'
export const RIGHTBAR_MODE = '[data-sidebar-right-mode]'
export const DOCK_SURFACE = `${RIGHTBAR_PANEL} [data-dockkit-surface]`
export const DOCK_PANE = `${RIGHTBAR_PANEL} [data-dockkit-host='dock'] > [data-dockkit-pane]`
export const DOCK_EMPTY = `${RIGHTBAR_PANEL} [data-dockkit-empty]`

export const COMPOSER_CARD = '[data-composer-card]'
export const COMPOSER_ADD = `${COMPOSER_CARD} button[class*='_add'][aria-haspopup='listbox']:not(:disabled)`
export const COMPOSER_EDITOR = '[data-composer-input]'
export const COMPOSER_COMMAND = "[data-trigger-menu] :is([role='option'][id^='dsh-slash-option-command-'], [role='status'][data-source='command'])"
export const ACTIVE_COMPOSER = `[data-conversation-variant='main'][data-content-phase='active'] [data-composer-seat] ${COMPOSER_CARD}`
export const HERO_COMPOSER = `[data-phase='hero'] ${COMPOSER_CARD}`
export const SIDEBAR = "[data-slot='sidebar'] > *"
export const SESSION_DOCK = "aside[data-session-panel='docked']"
export const HEADER = 'header:has(> [data-conversation-header-leading])'
export const SETTINGS_CARD = "[role='dialog'][data-shortcut-modal='settings']"
export const SETTINGS_LAYER = `div[role='presentation']:has(> [aria-hidden='true'] + ${SETTINGS_CARD})`
export const SETTINGS = `${SETTINGS_LAYER} > ${SETTINGS_CARD}`

// Contributed subpages replace the sticky bar with a back row before the slot.
export const PLUGINS_BAR = '[data-plugin-body] > [data-plugin-bar]'
export const PLUGINS_SUBPAGE = '[data-plugin-body] > [class*="_tabPage"]'
export const CONTRIBUTED_HEADING = `${PLUGINS_SUBPAGE} > [class*="_detailTop"]:has(+ [data-slot="plugins.tab"])`
export const TASK_HEADING = '[data-testid="task-manager-page"] [class*="_pageHeading"]:has(> h1)'
export const PAGE_HEADING = [PLUGINS_BAR, CONTRIBUTED_HEADING, TASK_HEADING].join(',')
export const PAGE_SCROLL = '[data-plugin-body], [data-testid="task-manager-page"] [class*="_pageScroll"]'
export const PLUGINS_WORKSPACE = '[data-plugin-body] > [class*="_myWorkspace"]'
export const PLUGINS_DETAIL = `${PLUGINS_WORKSPACE} > [class*="_detailPane"]`
export const PLUGINS_CONTENT = `${PLUGINS_DETAIL} > [class*="_content"]`
export const PLUGINS_SEARCH_HEADER = `${PLUGINS_WORKSPACE} nav[data-mobile] > [class*="_searchHeader"]`
export const PLUGINS_MOBILE_BAR = `${PLUGINS_DETAIL} > [class*="_mobileBar"]`
