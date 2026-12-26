import type { WallpaperPeriod } from '../shared/settings.js'

// The outer workspace bar owns the sticky box, including its divider. A
// contributed subpage replaces it with a back row immediately before its slot.
export const PLUGINS_BAR = '[data-plugin-body] > [data-plugin-bar]'
export const PLUGINS_SUBPAGE = '[data-plugin-body] > [class*="_tabPage"]'
export const CONTRIBUTED_HEADING = `${PLUGINS_SUBPAGE} > [class*="_detailTop"]:has(+ [data-slot="plugins.tab"])`
export const TASK_HEADING = '[data-testid="task-manager-page"] [class*="_pageHeading"]:has(> h1)'
export const PAGE_HEADING = [PLUGINS_BAR, CONTRIBUTED_HEADING, TASK_HEADING].join(',')
export const PAGE_SCROLL = '[data-plugin-body], [data-testid="task-manager-page"] [class*="_pageScroll"]'
export const PLUGINS_WORKSPACE = '[data-plugin-body] > [class*="_myWorkspace"]'
export const PLUGINS_DETAIL = `${PLUGINS_WORKSPACE} > [class*="_detailPane"]`
export const PLUGINS_SEARCH_HEADER = `${PLUGINS_WORKSPACE} nav[data-mobile] > [class*="_searchHeader"]`
export const PLUGINS_MOBILE_BAR = `${PLUGINS_DETAIL} > [class*="_mobileBar"]`
export const ACTIVE_COMPOSER = "[data-conversation-variant='main'][data-content-phase='active'] [data-composer-seat] [data-composer-card]"

export const WEBGL_SURFACE_SELECTOR = [
  PAGE_HEADING,
  PAGE_SCROLL,
  "[data-slot='sidebar'] > *",
  "aside[data-session-panel='docked']",
  'header:has(> [data-conversation-header-leading])',
  "[data-sidebar-right-panel] [data-dockkit-host='dock'] > [data-dockkit-pane]",
  '[data-sidebar-right-panel] [data-dockkit-empty]',
  "[data-phase='hero'] [data-composer-card]",
  ACTIVE_COMPOSER,
].join(',')

export const CSS_GLASS_SURFACE_SELECTOR = [
  "aside[data-session-panel='overlay']",
  "[data-menu-material='translucent']",
  '.md-code-block',
  '[data-presented-file]',
  '[data-chat-flow-kind]',
  '[role=menu]',
  '[role=listbox]',
  '[role=dialog]',
].join(',')

export type LiquidSurfaceKind = 'sidebar' | 'session-panel' | 'header' | 'rightbar' | 'hero-composer' | 'active-composer' | 'page-heading' | 'page-body'

export interface RectLike {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

export interface SurfaceGeometry {
  element: HTMLElement
  kind: LiquidSurfaceKind
  rect: RectLike
  clip: RectLike
  radius: number
  bevel: number
  opacity?: number
  /** Side facing DockKit's zero-width split track; zero for unsplit surfaces. */
  innerEdge: -1 | 0 | 1
}

export function classifyLiquidSurface(element: Element): LiquidSurfaceKind | undefined {
  if (element.matches(PAGE_HEADING)) return 'page-heading'
  if (element.matches(PAGE_SCROLL)) return 'page-body'
  if (element.matches("[data-slot='sidebar'] > *")) return 'sidebar'
  if (element.matches("aside[data-session-panel='docked']")) return 'session-panel'
  if (element.matches('header:has(> [data-conversation-header-leading])')) return 'header'
  if (element.matches("[data-sidebar-right-panel] [data-dockkit-host='dock'] > [data-dockkit-pane], [data-sidebar-right-panel] [data-dockkit-empty]")) return 'rightbar'
  if (element.matches("[data-phase='hero'] [data-composer-card]")) return 'hero-composer'
  if (element.matches(ACTIVE_COMPOSER)) return 'active-composer'
}

export function liquidBevel(width: number, height: number, kind: LiquidSurfaceKind): number {
  const short = Math.max(0, Math.min(width, height))
  if (kind === 'session-panel') return Math.min(24, short / 3)
  const cap = kind === 'sidebar' || kind === 'rightbar' || kind === 'page-body' ? 32 : 26
  return Math.min(short * 0.69, cap, short / 3)
}

export function pageGlassRects(scroll: RectLike, headingHeight: number, gap: number) {
  const bottom = Math.min(scroll.bottom, scroll.top + headingHeight)
  const top = Math.min(scroll.bottom, bottom + gap)
  return {
    heading: { ...scroll, bottom, height: bottom - scroll.top },
    body: { ...scroll, top, height: scroll.bottom - top },
  }
}

export function intersectRects(...rects: RectLike[]): RectLike {
  if (rects.length === 0) return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }
  const left = Math.max(...rects.map(rect => rect.left))
  const top = Math.max(...rects.map(rect => rect.top))
  const right = Math.min(...rects.map(rect => rect.right))
  const bottom = Math.min(...rects.map(rect => rect.bottom))
  return { left, top, right, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top) }
}

export function coverTransform(imageWidth: number, imageHeight: number, viewportWidth: number, viewportHeight: number) {
  if (imageWidth <= 0 || imageHeight <= 0 || viewportWidth <= 0 || viewportHeight <= 0) {
    return { scale: 1, width: 0, height: 0, offsetX: 0, offsetY: 0 }
  }
  const scale = Math.max(viewportWidth / imageWidth, viewportHeight / imageHeight)
  const width = imageWidth * scale
  const height = imageHeight * scale
  // background-position: right center
  return { scale, width, height, offsetX: viewportWidth - width, offsetY: (viewportHeight - height) / 2 }
}

export function presentationPalette(themeAttr: string | null, sceneAttr: string | null): WallpaperPeriod {
  if (themeAttr === 'dark') return 'night'
  return sceneAttr === 'morning' ? 'morning' : 'noon'
}

export function sceneTint(period: WallpaperPeriod, opacity: number): [number, number, number, number] {
  const o = Math.max(0, Math.min(1, opacity))
  const extra = o * 0.12
  if (period === 'morning') return [1, 0.93, 0.86, Math.min(0.52, 0.22 + extra)]
  if (period === 'noon') return [0.91, 0.95, 0.97, Math.min(0.54, 0.24 + extra)]
  return [0.045, 0.09, 0.15, Math.min(0.68, 0.34 + extra)]
}

export function surfaceOptics(kind: LiquidSurfaceKind, period: WallpaperPeriod, opacity: number, decorativeDetails: boolean) {
  const tint = sceneTint(period, opacity)
  const wallpaper = Math.max(0, Math.min(1, opacity))
  const spec = decorativeDetails ? 1 : 0.45
  const film = decorativeDetails ? 1 : 0.35
  if (kind === 'session-panel') {
    // Tight lettering sits near the bevel. Soften the rim and mix more scene
    // tint into the existing draw for contrast without a DOM backing layer.
    tint[3] += 0.24 * wallpaper
    return { tint, spec: spec * 0.32, film: film * 0.45 }
  }
  if (kind === 'page-body' || kind === 'page-heading') tint[3] += 0.25 * wallpaper
  return { tint, spec, film }
}

export function parseMaskStop(color: string): [number, number, number, number] {
  const match = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/)
  if (!match) return [0, 0, 0, 0]
  return [Number(match[1]) / 255, Number(match[2]) / 255, Number(match[3]) / 255, Number(match[4] ?? 1)]
}
