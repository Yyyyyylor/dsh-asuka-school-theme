import type { ThemeDefinition } from '@deepseek-ai/dsh-client-ui-theme/client'
import type { AsukaMode, WallpaperPeriod } from '../shared/settings.js'
import { syncAsukaReducedMotionStyles } from './styles.js'
import { asukaDarkTheme, asukaMorningTheme, asukaNoonTheme } from './themes/index.js'

const THEME_ATTRIBUTE = 'data-asuka-school-theme'
const REDUCED_MOTION_ATTRIBUTE = 'data-asuka-school-reduce-motion'

interface InlineProperty {
  value: string
  priority: string
}

interface BaselineAppearance {
  darkTheme: boolean
  colorScheme: InlineProperty
  tokens: Map<string, InlineProperty>
}

let baseline: BaselineAppearance | undefined

/** Resolve the complete token palette that is presented directly by this plugin. */
export function asukaThemeForMode(mode: AsukaMode, period: WallpaperPeriod = 'noon'): ThemeDefinition | undefined {
  if (mode === 'after-class') return period === 'morning' ? asukaMorningTheme : asukaNoonTheme
  if (mode === 'tokyo3-night') return asukaDarkTheme
  return undefined
}

/**
 * Present the selected palette as plugin-owned inline variables.
 *
 * ThemeRuntime is a registry/event service in the current DSH client build;
 * it does not itself project third-party theme definitions into the document.
 * Keeping this small presenter here makes the intended button/sidebar/code
 * tokens deterministic and lets `off` restore the exact previous appearance.
 */
export function applyAsukaPresentation(mode: AsukaMode, period: WallpaperPeriod = 'noon', reduceMotion = false): void {
  if (typeof document === 'undefined' || document.body === null) return
  const definition = asukaThemeForMode(mode, period)
  if (definition === undefined) {
    clearAsukaPresentation()
    return
  }

  const body = document.body
  const root = document.documentElement
  if (baseline === undefined) {
    baseline = {
      darkTheme: body.hasAttribute('data-ds-dark-theme'),
      colorScheme: readInlineProperty(root, 'color-scheme'),
      tokens: new Map(),
    }
  }

  body.setAttribute(THEME_ATTRIBUTE, definition.colorScheme)
  body.setAttribute(REDUCED_MOTION_ATTRIBUTE, String(reduceMotion))
  syncAsukaReducedMotionStyles(reduceMotion)
  body.toggleAttribute('data-ds-dark-theme', definition.colorScheme === 'dark')
  root.style.setProperty('color-scheme', definition.colorScheme, 'important')

  // Stage changes off-document and commit one style mutation. A palette can
  // change dozens of inherited tokens; notifying live observers per token is
  // unnecessary and exposes intermediate palettes to those observers.
  const draft = document.createElement('div')
  draft.style.cssText = body.style.cssText
  let changed = false
  for (const [name, value] of Object.entries(definition.tokens)) {
    if (!baseline.tokens.has(name)) baseline.tokens.set(name, readInlineProperty(body, name))
    if (body.style.getPropertyValue(name) !== value || body.style.getPropertyPriority(name) !== 'important') {
      draft.style.setProperty(name, value, 'important')
      changed = true
    }
  }
  if (changed) body.style.cssText = draft.style.cssText
}

/** Restore only values and attributes that this plugin captured before activation. */
export function clearAsukaPresentation(): void {
  if (typeof document === 'undefined' || document.body === null || baseline === undefined) return
  const body = document.body
  const root = document.documentElement

  body.removeAttribute(THEME_ATTRIBUTE)
  body.removeAttribute(REDUCED_MOTION_ATTRIBUTE)
  syncAsukaReducedMotionStyles(false)
  body.toggleAttribute('data-ds-dark-theme', baseline.darkTheme)
  writeInlineProperty(root, 'color-scheme', baseline.colorScheme)
  const draft = document.createElement('div')
  draft.style.cssText = body.style.cssText
  for (const [name, property] of baseline.tokens) writeInlineProperty(draft, name, property)
  if (body.style.cssText !== draft.style.cssText) body.style.cssText = draft.style.cssText
  baseline = undefined
}

function readInlineProperty(element: HTMLElement, name: string): InlineProperty {
  return {
    value: element.style.getPropertyValue(name),
    priority: element.style.getPropertyPriority(name),
  }
}

function writeInlineProperty(element: HTMLElement, name: string, property: InlineProperty): void {
  if (property.value === '') element.style.removeProperty(name)
  else element.style.setProperty(name, property.value, property.priority)
}
