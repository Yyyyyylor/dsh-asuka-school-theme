import { describe, expect, it } from 'vitest'
import {
  ASUKA_REDUCED_MOTION_STYLES,
  ASUKA_STYLES,
  installAsukaStyles,
  syncAsukaReducedMotionStyles,
} from '../src/client/styles.js'
import { applyWallpaper, clearWallpaper } from '../src/client/wallpaper/runtime.js'
import { DEFAULT_ASUKA_SETTINGS } from '../src/shared/settings.js'

const settingsCard = "[role='dialog'][data-shortcut-modal='settings']"
const settingsLayer = `div[role='presentation']:has(> [aria-hidden='true'] + ${settingsCard})`
const settingsDialog = `${settingsLayer} > ${settingsCard}`

describe('wallpaper compositing styles', () => {
  it('keeps the Desktop caption fill visible using the native fullscreen-aware inset', () => {
    expect(ASUKA_STYLES).toMatch(/html\[data-windows-titlebar\] #asuka-school-wallpaper-root \{\s*clip-path: inset\(var\(--dsh-frame-chrome-top, 0px\) 0 0\);\s*\}/)
  })

  it('keeps the pinned gutter continuous during grid motion and clears only painted section fills', () => {
    expect(ASUKA_STYLES).toMatch(/\[data-asuka-liquid-engine='webgl'\] aside\[data-session-panel='docked'\]:not\(\[data-asuka-liquid-surface='webgl'\]\) \{\s+visibility: hidden;\s+backdrop-filter: none;/)
    expect(ASUKA_STYLES).toMatch(/\[data-conversation-content\]\[data-asuka-docked-chat\]\[data-conversation-variant='main'\]\[data-session-panel-reserve\] \{[^}]*--dsh-chat-end-inset-resolved: max/)
    expect(ASUKA_STYLES).not.toContain(':has([data-session-panel-reserve])')
    expect(ASUKA_STYLES).toMatch(/aside\[data-session-panel='docked'\]\[data-asuka-liquid-surface='webgl'\] \{\s+background: transparent;\s+box-shadow: none;/)
    expect(ASUKA_STYLES).toMatch(/\[data-conversation-variant='main'\]\[data-content-phase='active'\] \{\s+--dsh-chat-content-width-resolved: var\(--dsh-chat-user-width, clamp\(680px, 64cqw, 880px\)\)/)
  })

  it('suppresses the flat sheet and sticky bar mask only on painted global pages', () => {
    expect(ASUKA_STYLES).toMatch(/\[data-plugin-body\] > \[data-plugin-bar\]::before \{[^}]*backdrop-filter: blur\(38px\)/)
    expect(ASUKA_STYLES).toContain("[data-global-panel]:has([data-asuka-liquid-surface='webgl']:is([data-plugin-body], [class*='_pageScroll']))::before")
    expect(ASUKA_STYLES).toContain("[data-plugin-body] > [data-plugin-bar][data-asuka-liquid-surface='webgl']::before")
    expect(ASUKA_STYLES).toMatch(/\[class\*="_detailTop"\]:has\(\+ \[data-slot="plugins.tab"\]\) \{\s+padding-block: calc\(16px \+ var\(--dsh-frame-top-clearance, 0px\)\) 16px;/)
    expect(ASUKA_STYLES).toMatch(/\[class\*="_detailTop"\]:has\(\+ \[data-slot="plugins.tab"\]\)\)\[data-asuka-liquid-surface='webgl'\] \{[^}]*z-index: 2;\s*\}/)
    expect(ASUKA_STYLES).toContain('--mine-top-offset: calc(var(--plugin-header-compact-height) + 1px + var(--asuka-floating-gap))')
    expect(ASUKA_STYLES).toContain('clip-path: inset(var(--asuka-page-clip)')
  })
  it('reserves canvas transparency for docked Session glass and keeps global text on dense local fills', () => {
    expect(ASUKA_STYLES).toContain("aside[data-session-panel='docked'][data-asuka-liquid-surface='webgl'] {\n  background: transparent;")
    expect(ASUKA_STYLES).toContain("aside[data-session-panel='docked']:not([data-asuka-liquid-surface='webgl'])")
    expect(ASUKA_STYLES).toMatch(/\[data-global-panel\]::before \{[^}]*blur\(38px\)/)
    for (const color of ['#202D38', '#293B48', '#304452', '#F4F0E9', '#D6E1E8', '#B4C5D0']) {
      expect(ASUKA_STYLES.slice(ASUKA_STYLES.indexOf('/* Solid tags'))).toContain(color)
    }
    expect(ASUKA_STYLES).toContain("[data-market-detail]")
    expect(ASUKA_STYLES).toContain(":has(> input:is([type='search'], [role='searchbox']))")
  })

  it('uses local Session text and semantic icon colors without halos or painted section dividers', () => {
    const panel = 'body[data-asuka-school-theme] aside[data-session-panel]'
    const daylight = "body[data-asuka-school-theme='light'] aside[data-session-panel]"
    const rule = (selector: string) => ASUKA_STYLES.split(`${selector} {`)[1]?.split('}')[0]
    expect(rule(daylight)).toContain('--dsw-alias-label-primary: #111B24;')
    expect(rule(`${panel} [data-section-collapse] > span`)).toContain('font-weight: 650;')
    expect(rule(`${panel} :is([data-activity-time], [data-row-part='detail'])`)).toContain('var(--dsw-alias-label-secondary)')
    const sections = rule(`${panel} > [data-session-panel-section]`)
    expect(sections).toContain('border-top: 0 !important;')
    expect(sections).not.toMatch(/background|shadow|mask|filter|outline/)
    expect(ASUKA_STYLES).not.toContain('--asuka-session-panel-halo')
    for (const [icon, semantic] of [['attention', 'warn'], ['done', 'success'], ['failed', 'error']]) {
      expect(rule(`${daylight} [data-activity-icon='${icon}']`)).toContain(`--dsw-alias-state-${semantic}-primary`)
    }
    expect(rule("body[data-asuka-school-theme] aside[data-session-panel='docked']:not([data-asuka-liquid-surface='webgl'])")).toContain('backdrop-filter: blur(26px);')
    const overlay = rule("body[data-asuka-school-theme] aside[data-session-panel='overlay']")
    expect(overlay).toContain('background-color: var(--asuka-overlay-fill);')
    expect(overlay).toContain('backdrop-filter: blur(22px) saturate(var(--asuka-glass-saturate))')
  })

  it('does not apply decorative button chrome to native Session section controls', () => {
    const details = ASUKA_STYLES.split("body[data-asuka-school-theme][data-asuka-school-details='true'] :is(button, [role='button']):not(:where([data-section-collapse])) {")[1]?.split('}')[0]
    const hover = ASUKA_STYLES.split("body[data-asuka-school-theme][data-asuka-school-details='true'] :is(button, [role='button']):not(:where([data-section-collapse])):not(:disabled):hover {")[1]?.split('}')[0]
    expect(details).toContain('border-radius: 8px;')
    expect(details).toContain('box-shadow: inset 0 1px 0')
    expect(hover).toContain('box-shadow: inset 0 1px 0')
    expect(ASUKA_STYLES).not.toContain("[data-asuka-school-details='true'] :is(button, [role='button']) {")
    expect(ASUKA_STYLES).not.toContain("[data-asuka-school-details='true'] :is(button, [role='button']):not(:disabled):hover {")
  })

  it('slides only dock grid items with layout, preserving first-mount offset and delayed visibility', () => {
    const slide = ASUKA_STYLES.split('/* Keep dock cells')[1].split('/* Paint the divider')[0]
    expect(slide).toContain("prefers-reduced-motion: no-preference")
    expect(slide).toContain("transform: none;")
    expect(slide).toContain("transition: left var(--ds-transition-duration-slow) var(--ds-ease-in-out), visibility 0s")
    expect(slide).toMatch(/@starting-style[^}]*data-sidebar-right-opening[^}]*left: var\(--dsh-sidebar-width\)/)
    expect(slide).not.toContain("[data-dockkit-host='float']")
    const narrowPanel = ASUKA_STYLES.split("[data-asuka-narrow-rightbar='push'] [data-sidebar-right-panel] {")[1]?.split('}')[0]
    expect(narrowPanel).toContain('--dsh-sidebar-right-panel-width:')
    expect(narrowPanel).not.toContain('--dsh-sidebar-width:')
  })
  it('raises global pages and the session aside without clipping native popovers or moving scroll roots', () => {
    for (const selector of ['[data-global-panel]', 'aside[data-session-panel]']) {
      const rule = ASUKA_STYLES.split(`body[data-asuka-school-theme] ${selector} {`)[1]?.split('}')[0]
      expect(rule).toMatch(/z-index: [23];/)
      expect(rule).toContain('border-radius: var(--asuka-floating-radius)')
      expect(rule).not.toMatch(/overflow:|transform:|backdrop-filter:/)
    }
    expect(ASUKA_STYLES).toContain("[data-plugin-panel], [data-testid='task-manager-page']")
    expect(ASUKA_STYLES).toContain('[data-plugin-body] > [data-plugin-bar]::before')
    expect(ASUKA_STYLES).toContain('[data-plugin-package], [data-plugin-item], [data-market-entry]')
    expect(ASUKA_STYLES).toContain("aside[data-session-panel='overlay']")
    expect(ASUKA_STYLES).toContain("[data-plugin-panel] [data-tone='info']")
    expect(ASUKA_STYLES).toContain("[data-asuka-narrow-rightbar='fullscreen']:has([data-sidebar-right-open]) > [data-shell-leading] [data-sidebar-opener] {\n    visibility: hidden;")
  })

  it('scopes translucent card, control and editor aliases to Settings and plugin pages', () => {
    const palette = ASUKA_STYLES.split('/* Settings cards,')[1]?.split('}')[0]
    expect(palette).toContain(settingsCard)
    expect(palette).toContain('[data-global-panel]')
    expect(palette).toContain(`:where(${settingsDialog}),`)
    const page = ASUKA_STYLES.split("body[data-asuka-school-theme] :is([data-global-panel], aside[data-session-panel], [role='dialog'][class*='_installDialog']) {")[1]?.split('}')[0]
    for (const token of ['alias-settings-card-fill', 'specific-input-major']) {
      expect(page).toContain(`--dsw-${token}: var(--asuka-page-card);`)
    }
    for (const token of ['alias-settings-card-fill', 'alias-settings-card-stroke', 'alias-bg-base', 'alias-bg-overlay',
      'alias-button-elevated-fill', 'alias-button-floating-fill', 'specific-input-major']) {
      expect(palette).toContain(`--dsw-${token}: var(--asuka-`)
    }
    expect(palette).not.toMatch(/backdrop-filter:|transform:/)
  })
  it('animates menu labels once per surface without filtering or moving popup ancestors', () => {
    const motion = ASUKA_STYLES.slice(ASUKA_STYLES.indexOf('/* Drive one entrance per MenuSurface mount'), ASUKA_STYLES.indexOf('/* Presented deliverables'))
    const surface = motion.split("body[data-asuka-school-theme] [data-menu-material='translucent'] {")[1]?.split('}')[0]
    expect(surface).toContain('--asuka-menu-progress: 1;')
    expect(surface).toContain('animation: asuka-menu-content-enter 180ms')
    expect(surface).not.toMatch(/opacity:|transform:|translate:|filter:|will-change:/)
    expect(motion).toContain("@property --asuka-menu-progress { syntax: '<number>'; inherits: true; initial-value: 1; }")
    expect(motion).toContain("button > :is(span, svg):not(:has([data-menu-material]))")
    expect(motion).toContain('translate: 0 calc((1 - var(--asuka-menu-progress)) * 4px);')
    expect(motion).not.toContain("[aria-hidden='true']:first-child")
    expect(motion).toContain("@media (prefers-reduced-motion: reduce) {\n  body[data-asuka-school-theme] [data-menu-material='translucent'] { animation: none; }")
    expect(ASUKA_REDUCED_MOTION_STYLES).toContain("[data-asuka-school-reduce-motion='true'] [data-menu-material='translucent'] {\n  animation: none;")
  })

  it('gives light settings readable labels and native options an opaque color pair', () => {
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme='light'] div[role='presentation']")
    expect(ASUKA_STYLES).toContain('--dsw-alias-label-tertiary: #304452;')
    expect(ASUKA_STYLES).toContain('color-scheme: light;')
    expect(ASUKA_STYLES).toContain('color-scheme: dark;')
    expect(ASUKA_STYLES).toContain(`${settingsCard} select option`)
    expect(ASUKA_STYLES).toContain('background-color: var(--asuka-settings-control-bg);')
    expect(ASUKA_STYLES).toContain('--dsw-alias-bg-module-platform: var(--asuka-settings-glass-layer-3);')
  })

  it('keeps the wallpaper visible above the app shell and keeps each crossfading layer self-contained', () => {
    expect(ASUKA_STYLES).toContain('#asuka-school-wallpaper-root {\n  position: fixed;\n  inset: 0;\n  z-index: 1;')
    expect(ASUKA_STYLES).toMatch(/body\[data-asuka-school-theme\]\[data-asuka-school-wallpaper='true'\] \[data-slot='main\.conversation'\] > \[data-phase='hero'\] \{\s*z-index: 2;\s*background: transparent;/)
    expect(ASUKA_STYLES).not.toContain('body > :not(#asuka-school-wallpaper-root)')
    expect(ASUKA_STYLES).toContain('#asuka-school-liquid-canvas {')
    expect(ASUKA_STYLES).toContain('contain: strict;')
    expect(ASUKA_STYLES).not.toContain('#asuka-school-liquid-canvas {\n  filter:')
    expect(ASUKA_STYLES).toContain('var(--asuka-wallpaper-mask-start)')
    expect(ASUKA_STYLES).toContain('opacity 560ms cubic-bezier')
    const root = ASUKA_STYLES.match(/#asuka-school-wallpaper-root \{([^}]+)\}/)?.[1]
    expect(root).not.toMatch(/\bfilter:/)
    expect(ASUKA_STYLES).toContain('filter: var(--asuka-wallpaper-filter, saturate(0.88) contrast(0.98)) blur(var(--asuka-wallpaper-blur, 0px));')
  })

  it('protects the DSH sidebar and transitions surfaces without inherited-token animation', () => {
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme] [data-slot='sidebar'] > *")
    expect(ASUKA_STYLES).toContain('z-index: 2;')
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true'])")
    expect(ASUKA_STYLES).not.toContain('@property --dsw-')
    expect(ASUKA_STYLES).toContain('transition: background-color 520ms')
    expect(ASUKA_STYLES).toContain('will-change: opacity;')
    expect(ASUKA_STYLES).not.toContain('filter 420ms ease')
    expect(ASUKA_STYLES).not.toContain('backdrop-filter 560ms ease-in-out')
    expect(ASUKA_STYLES).not.toContain("body[data-asuka-school-transitioning='true'] :is(")
  })

  it('layers a frosted mask and scene-aware liquid glass only on the settings modal', () => {
    expect(ASUKA_STYLES).toContain('--asuka-settings-glass-surface:')
    expect(ASUKA_STYLES).toContain(`body[data-asuka-school-theme] ${settingsDialog} {`)
    expect(ASUKA_STYLES).not.toContain("[data-asuka-school-theme][data-asuka-school-scene='night']")
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme='light'][data-asuka-school-scene='night'],")
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme='dark']:is([data-asuka-school-scene='morning'], [data-asuka-school-scene='noon'])")
    expect(ASUKA_STYLES).toContain('backdrop-filter: blur(2px) saturate(1.15) brightness(var(--asuka-settings-mask-brightness));')
    expect(ASUKA_STYLES).toContain('--asuka-settings-glass-blur: 48px;')
    expect(ASUKA_STYLES).toContain('backdrop-filter: blur(var(--asuka-settings-glass-blur)) var(--asuka-liquid-filter, blur(0px)) saturate(1.4) brightness(var(--asuka-settings-glass-brightness));')
    const dialogRule = ASUKA_STYLES.split(`body[data-asuka-school-theme] ${settingsDialog} {`)[1]?.split('}')[0]
    expect(dialogRule).toContain('backdrop-filter: none;')
    expect(dialogRule).toContain('background: transparent;')
    expect(dialogRule).not.toContain('var(--asuka-settings-paint-edge)')
    expect(dialogRule).not.toContain('border-box;')
    const rimRule = ASUKA_STYLES.split(`body[data-asuka-school-theme] ${settingsDialog}::after {`)[1]?.split('}')[0]
    expect(rimRule).toContain('var(--asuka-settings-paint-edge)')
    expect(rimRule).toContain('mask-composite: exclude;')
    expect(rimRule).toContain('pointer-events: none;')
    expect(rimRule).toContain('--asuka-settings-paint-edge: var(--asuka-settings-glass-edge);')
    expect(rimRule).toContain('circle 110px at var(--asuka-liquid-light-x)')
    expect(ASUKA_STYLES).toContain("@property --asuka-liquid-light-strength { syntax: '<number>'; inherits: false; initial-value: 0; }")
    expect(ASUKA_STYLES).toContain('--asuka-liquid-light-strength 180ms ease-out')
    expect(ASUKA_STYLES).toContain(`body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] ${settingsDialog}::after { opacity: 0.82; }`)
    expect(ASUKA_STYLES).toContain(`body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'][data-asuka-school-details='false'] ${settingsDialog}::after { opacity: 0.38; }`)
    const paintRule = ASUKA_STYLES.split(`body[data-asuka-school-theme] ${settingsDialog}::before {`)[1]?.split('}')[0]
    expect(paintRule).toContain('--asuka-settings-paint-surface: var(--asuka-settings-glass-surface);')
    expect(paintRule).toContain('linear-gradient(145deg, var(--asuka-settings-paint-surface)')
    const entrance = ASUKA_STYLES.split('@keyframes asuka-settings-panel-enter {')[1]?.split('/*')[0]
    expect(entrance).toContain('translateY(10px) scale(0.98)')
    expect(entrance).not.toContain('opacity:')
    expect(ASUKA_STYLES).toContain(`${settingsDialog} > * {\n  animation: asuka-settings-mask-enter 240ms ease-out both;`)
    expect(ASUKA_STYLES).toContain('linear-gradient(135deg, var(--asuka-settings-paint-edge)')
    expect(ASUKA_STYLES).toContain(`${settingsCard}::before {`)
    expect(ASUKA_STYLES).toContain('--dsw-alias-bg-layer-1: var(--asuka-settings-glass-layer-1);')
    expect(ASUKA_STYLES).toContain('animation: asuka-settings-panel-enter 240ms cubic-bezier(0.16, 1, 0.3, 1) both;')
    expect(ASUKA_STYLES).toContain('@keyframes asuka-settings-panel-enter')
    expect(ASUKA_STYLES).toContain("@property --asuka-settings-paint-surface { syntax: '<color>'; inherits: false; initial-value: transparent; }")
    expect(ASUKA_STYLES).toContain('--asuka-settings-paint-surface 560ms ease-in-out')
    expect(ASUKA_REDUCED_MOTION_STYLES).toContain("body[data-asuka-school-reduce-motion='true'] div[role='presentation']")
    expect(ASUKA_STYLES).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*?animation: none;\s+transition: none;/)
    expect(ASUKA_STYLES).not.toContain("body[data-asuka-school-theme] [role='dialog'] {")
    expect(ASUKA_STYLES).not.toContain('asuka-settings-panel-exit')
  })

  it('paints native modals at final geometry without the Settings entrance or a second blurred mask', () => {
    const selector = "[role='dialog'][aria-modal='true']:not([data-shortcut-modal='settings'])"
    const layer = `div[role='presentation']:has(> [aria-hidden='true'] + ${selector})`
    const scoped = `body[data-asuka-school-theme] ${layer} > `
    const mask = ASUKA_STYLES.split(`${scoped}[aria-hidden='true'] {`)[1]?.split('}')[0]
    const card = ASUKA_STYLES.split(`${scoped}${selector} {`)[1]?.split('}')[0]
    const paint = ASUKA_STYLES.split(`${scoped}${selector}::before {`)[1]?.split('}')[0]
    expect(mask).toContain('backdrop-filter: none')
    expect(card).toContain('animation: none')
    expect(card).not.toMatch(/transform:|opacity:|overflow:/)
    expect(paint).toContain('backdrop-filter: blur(32px)')
    expect(paint).toContain('pointer-events: none')
    expect(ASUKA_STYLES).toContain(`${selector}:has(> [class*='_editorScope'] [class*='_millerRow'])`)
    expect(ASUKA_STYLES).toContain("[class*='_crumbBar']:has(:focus-visible)")
    expect(ASUKA_STYLES).toContain("[class*='_millerRow'] button[aria-current='true']")
  })

  it('shares glass tokens across stable major surfaces and clears the opaque composer seat', () => {
    expect(ASUKA_STYLES).toContain('--asuka-glass-surface-soft:')
    expect(ASUKA_STYLES).toContain('--asuka-composer-glass-surface: color-mix(in srgb, var(--asuka-glass-surface-strong) 72%, transparent);')
    expect(ASUKA_STYLES).toContain("[role='menu']:not([data-menu-material], [data-menu-material] *)")
    expect(ASUKA_STYLES).toContain("[role='listbox']:not([data-menu-material], [data-menu-material] *)")
    const composer = ASUKA_STYLES.split("body[data-asuka-school-theme] [data-composer-card] {")[1]?.split('}')[0]
    expect(composer).toContain('background-color: var(--asuka-composer-glass-surface);')
    expect(composer).toContain('border-radius: calc(var(--dsw-radius-panel) / var(--dsw-corner-radius-scale, 1));')
    expect(composer).toContain('corner-shape: round;')
    expect(ASUKA_STYLES).toMatch(/\[data-composer-card\] \{[^}]*backdrop-filter: none;/)
    expect(ASUKA_STYLES).toMatch(/\[data-composer-card\]::before \{[^}]*pointer-events: none;[^}]*backdrop-filter: blur\(var\(--asuka-glass-blur\)\)/)
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme] [data-phase='active'] [data-composer-seat] {\n  background: transparent;")
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme] [data-slot='sidebar'] > * {")
    expect(ASUKA_STYLES).toContain('--asuka-sidebar-glass-surface:')
    expect(ASUKA_STYLES).toContain('background-color: var(--asuka-floating-surface);')
    expect(ASUKA_STYLES).toContain('--dsw-alias-markdown-code-block: var(--asuka-glass-code-surface);')
    for (const selector of [
      'body[data-asuka-school-theme] {',
      "body[data-asuka-school-theme='light'][data-asuka-school-scene='morning'] {",
      "body[data-asuka-school-theme='dark'] {",
    ]) {
      const block = ASUKA_STYLES.split(selector)[1]?.split('}')[0]
      expect(block).toContain('--asuka-glass-code-surface:')
    }
    expect(ASUKA_STYLES).toContain('--asuka-settings-glass-surface: color-mix(in srgb, var(--asuka-glass-surface-strong) 78%, transparent);')
    expect(ASUKA_STYLES).toContain('.asuka-theme-card { display: grid;')
    expect(ASUKA_STYLES).not.toContain('var(--dsw-alias-bg-base) 36px')
  })

  it('insets occupants and changes tracks only for split normalization and narrow rightbar room', () => {
    const floating = ASUKA_STYLES.slice(ASUKA_STYLES.indexOf('/* DSH 0.2\'s frame'), ASUKA_STYLES.indexOf("body[data-asuka-school-theme] [data-composer-card] button"))
    expect(floating).toContain("[data-sidebar-collapsed] [data-slot='sidebar'] > *")
    expect(floating).toContain('--asuka-floating-rail-gap: 4px;')
    expect(floating).toContain('width: calc(100% - 2 * var(--asuka-floating-inline-gap)) !important;')
    expect(floating).toContain("header:has(> [data-conversation-header-leading])")
    expect(floating).toContain("[data-slot='sidebar'] > *,\n  header:has(> [data-conversation-header-leading]),")
    expect(floating).toContain("[data-slot='conversation.session.header'] > div:has(.asuka-session-title-editor)")
    expect(floating).toContain('min-width: min(100%, 360px);')
    expect(floating).toContain("[data-sidebar-right-panel] [data-dockkit-host='dock'] > [data-dockkit-pane]")
    expect(floating).toContain('border-radius: var(--asuka-floating-radius);')
    expect(floating).toContain('pointer-events: none;')
    expect(floating).toContain("[data-slot='sidebar'] > *:has([role='tooltip']) {\n  z-index: 10;")
    expect(floating).toContain('backdrop-filter: none;')
    expect(floating).toMatch(/\)::before \{[^}]*backdrop-filter: blur\(var\(--asuka-glass-blur\)\)/)
    expect(floating).not.toMatch(/overflow:|transform:(?! none;)|position: fixed/)
    expect(floating).toContain("[data-dockkit-split] > [data-dockkit-divider]::after {\n  top: var(--asuka-floating-radius);\n  bottom: var(--asuka-floating-radius);")
    expect(floating.match(/grid-template-columns\s*:/g)).toHaveLength(4)
    expect(floating).toContain("div[data-asuka-narrow-rightbar]:has(> [data-rightbar-col])")
    expect(floating).toContain('grid-template-columns: var(--asuka-narrow-sidebar-width) minmax(0, 1fr) minmax(0, var(--asuka-narrow-track-width)) !important;')
    expect(floating).toContain('grid-template-columns: minmax(0, 1fr) 0px minmax(0, 0fr) !important;')
    expect(floating).toContain('@media (max-width: 640px)')
    expect(floating).toContain('background-color: var(--asuka-settings-glass-fallback);')
    expect(ASUKA_STYLES).toContain("[data-sidebar-right-panel] [data-sidebar-right-guide-entry] {\n  border-radius: var(--asuka-floating-radius);")
    expect(ASUKA_REDUCED_MOTION_STYLES).toContain("[data-asuka-school-reduce-motion='true']")
  })

  it('arms native track motion before the host animation flag and preserves instant layout paths', () => {
    expect(ASUKA_STYLES).toContain("div:has(> [data-rightbar-col]) {\n  transition: grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out);")
    expect(ASUKA_STYLES).toContain(":is([data-dragging], [data-rightbar-fullscreen], [data-rightbar-instant]) {\n  transition: none;")
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme] div:has(> [data-rightbar-col]) { transition: none !important; }")
    expect(ASUKA_REDUCED_MOTION_STYLES).toMatch(/\[data-asuka-school-reduce-motion='true'\] :is\(\s+div:has\(> \[data-rightbar-col\]\)/)
    expect(ASUKA_REDUCED_MOTION_STYLES).toContain("[data-slot='sidebar'] [data-sidebar-animating],")
  })

  it('shows a fullscreen glyph only for the adapted narrow push button without replacing host artwork', () => {
    const narrow = ASUKA_STYLES.slice(ASUKA_STYLES.indexOf('/* Interpolate the same three tracks'), ASUKA_STYLES.indexOf('@media (max-width: 767px) and (prefers-reduced-motion: reduce)'))
    expect(narrow).toContain("[data-sidebar-right-mode][data-asuka-rightbar-mode='push'] > svg { display: none; }")
    expect(narrow).toContain("[data-sidebar-right-mode][data-asuka-rightbar-mode='push']::before {")
    expect(narrow).toContain('width: 15px;\n    height: 15px;')
    expect(narrow).toContain('background-repeat: no-repeat;')
    expect(narrow).not.toContain("[data-asuka-rightbar-mode='fullscreen'] > svg")
  })

  it('interpolates dock split tracks and fullscreen width without delaying captured pointer resizing', () => {
    const panel = ASUKA_STYLES.match(/\[data-sidebar-right-panel\] \{([^}]+)\}/)?.[1]
    expect(panel).toContain('transition: width var(--ds-transition-duration-slow) var(--ds-ease-in-out);')
    expect(ASUKA_STYLES).toContain("div[data-dockkit-split]:has(> :is([data-dockkit-host='dock'], [data-dockkit-empty])) {\n  transition: grid-template-columns")
    expect(ASUKA_STYLES).toContain("div:not([data-dockkit-split]):has(> :is([data-dockkit-host='dock'], [data-dockkit-empty]))")
    const singlePane = ASUKA_STYLES.match(/div:not\(\[data-dockkit-split\]\)[^{]+\{([^}]+)\}/)?.[1]
    expect(singlePane).not.toContain('transition:')
    expect(ASUKA_STYLES).toContain('grid-template-columns: minmax(0, 1fr) 0px minmax(0, 0fr) !important;')
    expect(ASUKA_STYLES).toContain('div:has([data-dockkit-pointer]) {\n  transition: none !important;')
    expect(ASUKA_STYLES).toContain('[data-dragging] [data-sidebar-right-panel],')
    expect(ASUKA_STYLES).toContain("div[data-asuka-narrow-rightbar='fullscreen']:has(> [data-rightbar-col]):has([data-sidebar-right-open]) {\n    grid-template-columns: 0px minmax(0, 1fr) minmax(0, var(--asuka-narrow-full-width)) !important;")
    expect(ASUKA_STYLES).not.toContain('body[data-asuka-school-theme] [data-sidebar-right-panel] { transition: none; }')
    expect(ASUKA_STYLES).toContain('grid-template-columns: 0px minmax(0, 1fr) minmax(0, 100%) !important;')
    expect(ASUKA_STYLES).toContain("[data-asuka-narrow-rightbar] [data-slot='main.conversation'] > * {\n    min-width: calc(var(--asuka-narrow-full-width) - var(--asuka-narrow-sidebar-width) - var(--asuka-narrow-panel-width));")
    const reduced = ASUKA_REDUCED_MOTION_STYLES.slice(ASUKA_REDUCED_MOTION_STYLES.indexOf("body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] :is("))
    expect(reduced).toContain('[data-sidebar-right-panel],')
    expect(reduced).toContain('[data-sidebar-right-panel] [data-dockkit-surface] > div,')
    expect(reduced).toContain(') { animation: none; transition: none !important; }')
  })

  it('keeps narrow open/close tracks moving through native auto-fullscreen instant flags', () => {
    const narrow = ASUKA_STYLES.slice(ASUKA_STYLES.indexOf('@media (max-width: 767px) {'), ASUKA_STYLES.indexOf('@media (max-width: 767px) and (prefers-reduced-motion: reduce)'))
    expect(narrow).toContain('transition: grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out) !important;')
    expect(narrow).not.toContain('[data-rightbar-instant]')
    expect(narrow).toContain("[data-asuka-narrow-rightbar][data-dragging]")
    expect(narrow).toContain('--dsh-sidebar-right-panel-width: var(--asuka-narrow-panel-width) !important;')
    expect(narrow).toContain("[data-asuka-narrow-rightbar='fullscreen'] [data-sidebar-right-panel] {\n    width: var(--asuka-narrow-full-width) !important;\n    --dsh-sidebar-right-panel-width: var(--asuka-narrow-full-width) !important;")
    expect(ASUKA_REDUCED_MOTION_STYLES).toContain("body[data-asuka-school-theme][data-asuka-school-reduce-motion='true'] div[data-asuka-narrow-rightbar]:has(> [data-rightbar-col])")
    expect(ASUKA_STYLES).toContain(":has([data-sidebar-right-panel='fullscreen'][data-sidebar-right-open]:not([hidden], [hidden] *)) {\n    grid-template-columns: 0px")
  })

  it('suppresses native session panel motion without dropping its animationend', () => {
    expect(ASUKA_REDUCED_MOTION_STYLES).toMatch(
      /:is\(\[data-conversation-scroll\]\[data-session-panel-moving\], \[data-chat-aside\]:has\(\[data-session-panel-probe\]\[data-session-panel-moving\]\)\) \{\s*transition: none !important;/,
    )
    expect(ASUKA_REDUCED_MOTION_STYLES).toMatch(/\[data-session-panel-motion\] \{\s*animation-duration: 0s;/)
    expect(ASUKA_STYLES).not.toContain('[data-session-panel-moving]')
  })

  it('matches normal-motion specificity for OS prefers-reduced-motion overrides', () => {
    const baseReduced = ASUKA_STYLES.slice(ASUKA_STYLES.indexOf('@media (prefers-reduced-motion: reduce) {'), ASUKA_STYLES.indexOf('body[data-asuka-school-theme] {\n  --asuka-glass-surface-soft:'))
    expect(baseReduced).toContain("body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']),")
    expect(baseReduced).toContain("body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) [data-slot='sidebar'] > *,")
    expect(baseReduced).toContain("body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) [data-composer-card]:not([data-asuka-liquid-surface])")
    const settingsReduced = ASUKA_STYLES.slice(ASUKA_STYLES.indexOf('@media (prefers-reduced-motion: reduce) {\n  body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion=\'true\']) div[role=\'presentation\']'), ASUKA_STYLES.indexOf('@supports not ((backdrop-filter: blur(1px))'))
    expect(settingsReduced).toContain(`body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) ${settingsDialog}::before,`)
    expect(settingsReduced).toContain(`body[data-asuka-school-theme]:not([data-asuka-school-reduce-motion='true']) ${settingsDialog}::after {`)
  })

  it('keeps plugin reduced-motion overrides in a gated sheet disabled during normal motion', () => {
    expect(ASUKA_STYLES).not.toContain("body[data-asuka-school-reduce-motion='true']")
    expect(ASUKA_STYLES).not.toContain("body[data-asuka-school-theme][data-asuka-school-reduce-motion='true']")
    const nodes = new Map<string, { id: string, textContent: string, disabled: boolean, remove: () => void }>()
    const head = {
      append: (...els: Array<{ id: string, textContent: string, disabled: boolean, remove: () => void }>) => {
        for (const el of els) nodes.set(el.id, el)
      },
    }
    let attr: string | null = 'false'
    const prevDocument = globalThis.document
    globalThis.document = {
      head,
      body: { getAttribute: () => attr },
      getElementById: (id: string) => nodes.get(id) ?? null,
      createElement: () => {
        const el = { id: '', textContent: '', disabled: false, remove: () => { nodes.delete(el.id) } }
        return el
      },
    } as unknown as Document
    try {
      const dispose = installAsukaStyles()
      const main = nodes.get('dsh-asuka-school-theme-styles')
      const reduced = nodes.get('dsh-asuka-school-theme-reduced-motion-styles')
      expect(main?.textContent).toBe(ASUKA_STYLES)
      expect(reduced?.textContent).toBe(ASUKA_REDUCED_MOTION_STYLES)
      expect(reduced?.disabled).toBe(true)

      syncAsukaReducedMotionStyles(true)
      expect(reduced?.disabled).toBe(false)

      syncAsukaReducedMotionStyles(false)
      expect(reduced?.disabled).toBe(true)

      dispose()
      expect(nodes.size).toBe(0)

      // Honors already-set reduced-motion attribute when styles install after presentation.
      attr = 'true'
      const dispose2 = installAsukaStyles()
      expect(nodes.get('dsh-asuka-school-theme-reduced-motion-styles')?.disabled).toBe(false)

      // Turning theme off while reduceMotion is enabled must keep the reduced-motion sheet active for wallpaper fade-out.
      const bodyAttrs = new Map<string, string>()
      globalThis.document.body = {
        getAttribute: (name: string) => bodyAttrs.get(name) ?? null,
        setAttribute: (name: string, value: string) => { bodyAttrs.set(name, value) },
        removeAttribute: (name: string) => { bodyAttrs.delete(name) },
      } as unknown as HTMLElement
      syncAsukaReducedMotionStyles(false)
      applyWallpaper({ ...DEFAULT_ASUKA_SETTINGS, mode: 'off', reduceMotion: true }, 'noon')
      expect(bodyAttrs.get('data-asuka-school-reduce-motion')).toBe('true')
      expect(nodes.get('dsh-asuka-school-theme-reduced-motion-styles')?.disabled).toBe(false)
      clearWallpaper()
      expect(nodes.get('dsh-asuka-school-theme-reduced-motion-styles')?.disabled).toBe(true)

      dispose2()
    } finally {
      globalThis.document = prevDocument
    }
  })

  it('paints menu shells and file cards without filtering their interactive content ancestors', () => {
    const menuShell = ASUKA_STYLES.match(/\[data-menu-material='translucent'\] \{([^}]+)\}/)?.[1]
    expect(menuShell).toBeDefined()
    expect(menuShell).not.toMatch(/backdrop-filter|overflow|transform/)
    expect(ASUKA_STYLES).toContain("[data-menu-material='translucent'] > [aria-hidden='true']:first-child")
    const fileShell = ASUKA_STYLES.match(/\[data-presented-file\] \{([^}]+)\}/)?.[1]
    expect(fileShell).toContain('background-color: var(--asuka-glass-surface-medium);')
    expect(fileShell).not.toMatch(/backdrop-filter|overflow|transform/)
    expect(ASUKA_STYLES).toContain(":is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] > button {\n  border-radius: 0;")
    expect(ASUKA_STYLES).toContain("[data-size='compact']:has(> button:focus-visible)")
  })

  it('keeps trigger-menu scroll hints separate from the full-size liquid rim', () => {
    expect(ASUKA_STYLES).not.toContain('data-asuka-liquid-glass')
    expect(ASUKA_STYLES).toContain("[data-menu-material='translucent']:not([data-trigger-menu])::after,")
    expect(ASUKA_STYLES).toContain("[data-trigger-menu][data-menu-material='translucent'] > [aria-hidden='true']:first-child::after {")
    const rim = ASUKA_STYLES.split("[data-trigger-menu][data-menu-material='translucent'] > [aria-hidden='true']:first-child::after {")[1]?.split('}')[0]
    expect(rim).toContain('inset: 0;')
    expect(rim).toContain('mask-composite: exclude;')
    expect(rim).toContain('pointer-events: none;')
    expect(ASUKA_STYLES).not.toMatch(/\[data-overflow-below\][^{]*\{/)
  })

  it('uses the final menu material before the asynchronous lens is ready', () => {
    const firstPaint = "body[data-asuka-school-theme] [data-menu-material='translucent']"
    expect(ASUKA_STYLES).toMatch(/\[data-menu-material='translucent'\] \{[^}]*--asuka-liquid-blur: 14px;/)
    const material = ASUKA_STYLES.split(`${firstPaint} > [aria-hidden='true']:first-child {`)[1]?.split('}')[0]
    expect(material).toContain('backdrop-filter: blur(var(--asuka-liquid-blur)) saturate(1.35)')
    expect(ASUKA_STYLES).toContain(`${firstPaint}:not([data-trigger-menu])::after,`)
  })

  it('suppresses only structural pseudo-glass while the wallpaper WebGL marker is active', () => {
    const blocks = ASUKA_STYLES.split("body[data-asuka-school-theme][data-asuka-liquid-engine='webgl'] :is(")
    expect(blocks.length).toBeGreaterThanOrEqual(3)
    const shell = blocks[1]?.split('}')[0]
    const pseudo = blocks[2]?.split('}')[0]
    expect(shell).toContain('[data-composer-card]')
    expect(shell).toContain(")[data-asuka-liquid-surface='webgl'] {")
    expect(shell).toContain('border-color: transparent;')
    expect(shell).toContain('box-shadow: none;')
    expect(pseudo).toContain("[data-phase='hero'] [data-composer-card]")
    expect(pseudo).toContain(")[data-asuka-liquid-surface='webgl']::before {")
    expect(pseudo).toContain('backdrop-filter: none;')
    expect(pseudo).toContain('background: transparent;')
    const activePseudo = ASUKA_STYLES.split("[data-phase='active'] [data-composer-card][data-asuka-liquid-surface='webgl']::before {")[1]?.split('}')[0]
    expect(activePseudo).toContain('background: transparent;')
    expect(activePseudo).toContain('backdrop-filter: blur(10px) saturate(1.42)')
    const composerPaint = ASUKA_STYLES.split("[data-composer-card][data-asuka-liquid-surface='webgl'] > [data-asuka-composer-paint] {")[1]?.split('}')[0]
    expect(composerPaint).toContain('pointer-events: none')
    expect(composerPaint).toContain('inset: -1px')
    expect(composerPaint).toContain('z-index: -1')
  })

  it('keeps material filters on the scrolling message paint while distinguishing prompt, reply and process', () => {
    const chat = ASUKA_STYLES.split('/* Paint inside the moving transcript,')[1].split("body[data-asuka-school-theme] [data-chat-flow-kind='turn-error'] code")[0]
    expect(chat).toContain("[data-chat-flow-kind='question-reply']")
    expect(chat).toContain(":not([class*='_bubbleWidth'], [role='tooltip'])")
    expect(chat).toContain('--asuka-message-tint: var(--asuka-prompt-surface)')
    expect(chat).toContain('--asuka-message-tint: var(--asuka-reading-surface-soft)')
    expect(chat).toMatch(/::before \{[^}]*background-color: var\(--asuka-message-tint, var\(--asuka-reading-surface\)\)[^}]*backdrop-filter: blur\(9px\)[^}]*--asuka-crystal-bevel/)
    expect(chat.match(/backdrop-filter:/g)).toHaveLength(1)
    expect(chat).not.toMatch(/overflow:|transform:|clip-path:|mask-image:/)
  })

  it('paints the sticky code mask and banner with the same scene fill', () => {
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block {")
    expect(ASUKA_STYLES).toContain('overflow: clip;')
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block > :first-child {")
    expect(ASUKA_STYLES).toContain('border-radius: 0;\n  background: var(--asuka-glass-code-banner);')
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block > :first-child > :first-child {")
    expect(ASUKA_STYLES).toContain('border-top-left-radius: 10px;\n  border-top-right-radius: 10px;\n  background: var(--asuka-glass-code-banner);')
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block pre {")
    expect(ASUKA_STYLES).toContain('border-top: 0;\n  border-top-left-radius: 0;\n  border-top-right-radius: 0;')
    expect(ASUKA_STYLES).not.toContain('overflow: hidden;\n  border: 1px solid var(--dsw-alias-border-l2);')
    expect(ASUKA_STYLES).not.toContain('overflow: auto hidden;')
  })

  it('renders each quick scene choice as an independent button', () => {
    expect(ASUKA_STYLES).toContain('.asuka-mode-switch { display: flex; flex-wrap: wrap; gap: 8px; }')
    expect(ASUKA_STYLES).toContain('.asuka-mode-button { min-height: 34px; padding: 0 12px; border: 1px solid var(--asuka-glass-edge-soft); border-radius: 8px;')
    expect(ASUKA_STYLES).toContain("body:not([data-asuka-school-theme]) .asuka-mode-button[aria-pressed='true'] { color: var(--dsw-alias-bg-base); }")
    expect(ASUKA_STYLES).toContain('--asuka-glass-surface-soft: var(--dsw-alias-bg-layer-2);')
  })

  it('anchors the code copy target to the host banner contract', () => {
    expect(ASUKA_STYLES).toContain("body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block [data-code-block-banner='true'] button {")
    expect(ASUKA_STYLES).toContain('min-width: 36px;\n  min-height: 24px;\n  padding: 0 6px;')
    expect(ASUKA_STYLES).not.toContain('.md-code-block > :first-child > :first-child button {')
  })

  it('never moves host buttons across their hover hit boundary', () => {
    const hostButtonRule = ASUKA_STYLES.match(/:is\(button, \[role='button'\]\):not\(:where\(\[data-section-collapse\]\)\):not\(:disabled\):hover \{([^}]*)\}/)?.[1]

    expect(hostButtonRule).toBeDefined()
    expect(hostButtonRule).not.toContain('transform:')
    expect(ASUKA_STYLES).toContain(":is(.asuka-mode-button, .asuka-theme-card, .asuka-reset-button, .asuka-session-title-trigger, .asuka-session-title-action):not(:disabled):hover {")
    expect(ASUKA_STYLES).toContain('transform: translateY(-1px);')
  })

  it('styles every title-edit state through existing DSH theme tokens', () => {
    expect(ASUKA_STYLES).toContain('.asuka-session-title-trigger,')
    expect(ASUKA_STYLES).toContain('background: var(--dsw-alias-interactive-bg-hover);')
    expect(ASUKA_STYLES).toContain('.asuka-session-title-editor[aria-busy=\'true\'] {')
    expect(ASUKA_STYLES).toContain('outline: 2px solid var(--dsw-alias-brand-primary);')
    expect(ASUKA_STYLES).toContain('.asuka-session-title-action:disabled {')
    expect(ASUKA_STYLES).toContain('box-shadow: inset 0 -2px 0 var(--dsw-alias-state-error-primary);')
  })
})
