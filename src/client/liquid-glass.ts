import { MAX_RIPPLES_PER_SURFACE } from './liquid-glass-shaders.js'
import { createLiquidGlassWebGL, type GlassPointerState, type GlassRippleState, type LiquidGlassWebGL } from './liquid-glass-webgl.js'
import {
  ACTIVE_COMPOSER,
  PAGE_HEADING,
  PAGE_SCROLL,
  PLUGINS_CONTENT,
  PLUGINS_DETAIL,
  PLUGINS_MOBILE_BAR,
  PLUGINS_SEARCH_HEADER,
  PLUGINS_SUBPAGE,
  PLUGINS_WORKSPACE,
  RIGHTBAR_FRAME,
  RIGHTBAR_PANEL,
} from './host-selectors.js'
import {
  classifyLiquidSurface,
  intersectRects,
  liquidBevel,
  pageGlassRects,
  presentationPalette,
  type RectLike,
  type SurfaceGeometry,
  WEBGL_SURFACE_SELECTOR,
} from './liquid-glass-surfaces.js'
import { readWallpaperVisualState, subscribeWallpaperVisualState, type WallpaperVisualState } from './wallpaper/optics-state.js'

export interface GlassHighlight {
  x: number
  y: number
  strength: number
}

/** Retained as a small public geometry helper for callers that use the rim model. */
export function glassHighlight(width: number, height: number, x: number, y: number): GlassHighlight {
  const px = Math.max(0, Math.min(width, x))
  const py = Math.max(0, Math.min(height, y))
  const distance = Math.min(px, py, width - px, height - py)
  return {
    x: width > 0 ? px / width * 100 : 0,
    y: height > 0 ? py / height * 100 : 0,
    strength: width > 0 && height > 0 ? 0.6 * Math.max(0, 1 - distance / 64) ** 2 : 0,
  }
}

const WAKE_GEOMETRY = 1
const WAKE_POINTER = 2
const WAKE_RIPPLE = 4
const WAKE_CROSSFADE = 8
const WAKE_STATE = 16

function asRect(rect: DOMRect): RectLike {
  return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height }
}

function baseColor(period: WallpaperVisualState['period']): [number, number, number] {
  if (period === 'morning') return [235 / 255, 215 / 255, 196 / 255]
  if (period === 'noon') return [232 / 255, 233 / 255, 228 / 255]
  return [23 / 255, 28 / 255, 36 / 255]
}

const SESSION_PROBE = '[data-session-panel-probe]'
const CONVERSATION_CONTENT = '[data-conversation-content]'
const SESSION_RESERVE = 'data-session-panel-reserve'
const SESSION_MOVING = 'data-session-panel-moving'

const LAYOUT_MUTATION_SELECTOR = [
  RIGHTBAR_FRAME,
  RIGHTBAR_PANEL,
  SESSION_PROBE,
  '[data-dockkit-surface]',
  '[data-dockkit-split]',
  '[data-sidebar-collapsed]',
  '[data-phase]',
  '[data-asuka-narrow-rightbar]',
  PLUGINS_WORKSPACE,
  PLUGINS_DETAIL,
  `${PLUGINS_WORKSPACE} > [data-mobile]`,
  WEBGL_SURFACE_SELECTOR,
].join(',')

export function crossfadeEase(progress: number): number {
  const target = Math.max(0, Math.min(1, progress))
  if (target === 0 || target === 1) return target
  const curve = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3
  let low = 0
  let high = 1
  for (let index = 0; index < 12; index += 1) {
    const middle = (low + high) / 2
    if (curve(middle, 0.22, 0.36) < target) low = middle
    else high = middle
  }
  return curve((low + high) / 2, 1, 1)
}

export function installLiquidGlass(root: Document = document): () => void {
  const view = root.defaultView
  if (!view || !root.body || !view.ResizeObserver || !view.MutationObserver) return () => {}
  const reduced = view.matchMedia?.('(prefers-reduced-motion: reduce)')
  const canAnimate = () => !root.hidden && !reduced?.matches && root.body.dataset.asukaSchoolReduceMotion !== 'true'
  let renderer: LiquidGlassWebGL | undefined
  const structural = new Map<HTMLElement, string | null>()
  const ripples = new Map<HTMLElement, GlassRippleState[]>()
  let wallpaper = readWallpaperVisualState()
  let pointer: (GlassPointerState & { element?: HTMLElement }) | undefined
  let wakeReasons = 0
  let frame = 0
  let disposed = false
  let webglActive = false
  let webglFailed = false
  let geometrySettledFrames = 0
  let geometryTracking = false
  let lastCrossfade = -1
  const originalEngineAttribute = root.body.getAttribute('data-asuka-liquid-engine')
  // Folded candidates can disappear before joining the painted surface set.
  let radiusCache = new WeakMap<Element, number>()
  let previousGeometry = ''
  const moving = new Set<Element>()
  let reservedChat: HTMLElement | null = null
  let reservedProbe: HTMLElement | null = null
  let activeComposer: SurfaceGeometry | undefined
  const pageClips = new Set<HTMLElement>()

  function syncChatReserve(chat: HTMLElement | null, probe: HTMLElement | null = null, targetWidth = 0) {
    if (probe !== reservedProbe) {
      if (reservedProbe) resizeObserver.unobserve(reservedProbe)
      if (probe) resizeObserver.observe(probe)
      reservedProbe = probe
    }
    if (chat !== reservedChat) {
      reservedChat?.removeAttribute('data-asuka-docked-chat')
      reservedChat?.style.removeProperty('--asuka-pushed-width')
      reservedChat = chat
      chat?.setAttribute('data-asuka-docked-chat', '')
    }
    const width = `${targetWidth}px`
    if (chat && chat.style.getPropertyValue('--asuka-pushed-width') !== width) {
      chat.style.setProperty('--asuka-pushed-width', width)
    }
  }

  // DSH keeps its sticky header inside the scrollport. Clip only the rows
  // passing behind it, leaving the gap clear without an opaque sticky mask.
  const syncPageClips = (heading?: HTMLElement, top = 0) => {
    const clips = new Map<HTMLElement, number>()
    const measure = (row: Element | null, clipTop: number) => {
      if (!(row instanceof view.HTMLElement) || row.closest('[hidden]')) return
      // The contributed slot uses display: contents, so clip its boxes rather
      // than the zero-sized slot itself.
      if (row.matches('[data-slot], [data-slot-item]') && view.getComputedStyle(row).display === 'contents') {
        for (const child of row.children) measure(child, clipTop)
        return
      }
      const offset = clipTop - row.getBoundingClientRect().top
      if (offset > 0) clips.set(row, offset)
    }
    for (let row = heading?.nextElementSibling; row; row = row.nextElementSibling) {
      if (row.matches(PLUGINS_WORKSPACE)) {
        // Clipping the grid would clip its sticky rail too. Clip the detail
        // content and, on mobile, the list below their own pinned controls.
        const mobileBar = row.querySelector(`${PLUGINS_MOBILE_BAR}:not([hidden] *)`)
        const search = row.querySelector(`${PLUGINS_SEARCH_HEADER}:not([hidden] *)`)
        measure(row.querySelector(PLUGINS_CONTENT), Math.max(top, mobileBar?.getBoundingClientRect().bottom ?? top))
        if (search) measure(row.querySelector('[data-plugin-scroll-list]'), Math.max(top, search.getBoundingClientRect().bottom))
      } else {
        measure(row, top)
      }
    }
    for (const row of pageClips) {
      if (!clips.has(row)) row.style.removeProperty('--asuka-page-clip')
    }
    pageClips.clear()
    for (const [row, offset] of clips) {
      const value = `${offset}px`
      if (row.style.getPropertyValue('--asuka-page-clip') !== value) row.style.setProperty('--asuka-page-clip', value)
      pageClips.add(row)
    }
  }

  const restoreSurfaceMarkers = () => {
    syncChatReserve(null)
    syncPageClips()
    for (const [element, originalValue] of structural) {
      resizeObserver.unobserve(element)
      if (originalValue === null) element.removeAttribute('data-asuka-liquid-surface')
      else element.setAttribute('data-asuka-liquid-surface', originalValue)
    }
    structural.clear()
  }

  const clearFrame = () => {
    if (frame) view.cancelAnimationFrame(frame)
    frame = 0
  }

  function disableWebGL(preserveRenderer = false, markFailed = false): void {
    webglActive = false
    if (markFailed) webglFailed = true
    root.body.removeAttribute('data-asuka-liquid-engine')
    restoreSurfaceMarkers()
    clearFrame()
    moving.clear()
    wakeReasons = 0
    geometryTracking = false
    geometrySettledFrames = 0
    previousGeometry = ''
    activeComposer = undefined
    radiusCache = new WeakMap()
    pointer = undefined
    ripples.clear()
    if (!preserveRenderer && renderer) {
      renderer.destroy(false)
      renderer = undefined
    }
  }

  function enableWebGL(): void {
    if (disposed) return
    if (!wallpaper?.enabled || !wallpaper.currentImage || !root.body.hasAttribute('data-asuka-school-theme')) {
      webglFailed = false
      disableWebGL()
      return
    }
    if (webglFailed) return
    if (!renderer) {
      renderer = createLiquidGlassWebGL(root, () => disableWebGL(true), () => {
        renderer?.destroy(false)
        renderer = undefined
        webglFailed = false
        enableWebGL()
        schedule(WAKE_STATE | WAKE_GEOMETRY)
      })
      if (!renderer) {
        webglFailed = true
        return
      }
    }
    if (renderer.lost) return
    webglActive = true
  }

  const surfaceElements = (): HTMLElement[] => {
    if (!root.body.hasAttribute('data-asuka-school-theme')) return []
    let elements: NodeListOf<HTMLElement>
    try { elements = root.querySelectorAll<HTMLElement>(WEBGL_SURFACE_SELECTOR) } catch { return [] }
    return [...elements].filter(element => classifyLiquidSurface(element) !== undefined && !element.closest('[hidden]'))
  }

  const schedule = (reason: number): void => {
    if (disposed || root.hidden) return
    wakeReasons |= reason
    if (frame) return
    frame = view.requestAnimationFrame(runFrame)
  }

  const readGeometry = (elements: readonly HTMLElement[]): SurfaceGeometry[] => {
    const viewport: RectLike = { left: 0, top: 0, right: view.innerWidth, bottom: view.innerHeight, width: view.innerWidth, height: view.innerHeight }
    const panelRects = new Map<HTMLElement, RectLike>()
    const result: SurfaceGeometry[] = []
    for (const element of elements) {
      const kind = classifyLiquidSurface(element)
      if (!kind) continue
      let rect = asRect(element.getBoundingClientRect())
      if (kind === 'page-heading' || kind === 'page-body') {
        const scroll = element.closest(PAGE_SCROLL)
        const heading = scroll?.querySelector(PAGE_HEADING)
        if (!scroll || !heading) continue
        const height = (kind === 'page-heading' ? rect : heading.getBoundingClientRect()).height
        if (!height) continue
        const gap = parseFloat(view.getComputedStyle(scroll).getPropertyValue('--asuka-floating-gap')) || 10
        const page = pageGlassRects(asRect(scroll.getBoundingClientRect()), height, gap)
        rect = kind === 'page-heading' ? page.heading : page.body
      }
      let clip = viewport
      let opacity = 1
      let innerEdge: SurfaceGeometry['innerEdge'] = 0
      if (kind === 'rightbar') {
        // A single cell can stop inside the panel's padding. Native visibility
        // hides it at the end of the slide, but the canvas is outside the panel.
        if (view.getComputedStyle(element).visibility !== 'visible') continue
        // TabLayout preserves DOM order when panes swap. Use the actual grid
        // placement, not first/last-child, to find the side facing track 2.
        const cell = element.closest<HTMLElement>('[data-dockkit-split] > :is([data-dockkit-host="dock"], [data-dockkit-empty])')
        const column = cell?.style.gridColumnStart
        innerEdge = column === '1' ? 1 : column === '3' ? -1 : 0
        const panel = element.closest<HTMLElement>(RIGHTBAR_PANEL)
        if (panel) {
          let panelRect = panelRects.get(panel)
          if (!panelRect) {
            panelRect = asRect(panel.getBoundingClientRect())
            panelRects.set(panel, panelRect)
          }
          clip = intersectRects(viewport, panelRect)
        }
      } else {
        // The canvas is outside AppFrame. Mirror the native column clip even
        // when min-width keeps a folded header or composer hundreds of px wide.
        const column = element.closest(kind === 'sidebar'
          ? "div:has(> [data-slot='sidebar'])"
          : "div:has(> div > [data-slot='main'])")
        if (column) clip = intersectRects(viewport, column.getBoundingClientRect())
        if (kind === 'session-panel') {
          const scroll = element.closest('[data-conversation-scroll]')
          if (scroll) clip = intersectRects(clip, scroll.getBoundingClientRect())
          // Include the gutter fade, which has no native motion attribute.
          opacity = Number(view.getComputedStyle(element).opacity)
        }
      }
      let radius = radiusCache.get(element)
      if (radius === undefined) {
        radius = Number.parseFloat(view.getComputedStyle(element).borderTopLeftRadius) || 16
        radiusCache.set(element, radius)
      }
      result.push({ element, kind, rect, clip, radius, opacity, bevel: liquidBevel(rect.width, rect.height, kind), innerEdge })
    }
    return result
  }

  function runFrame(timestamp: number): void {
    frame = 0
    if (disposed || root.hidden) return
    wakeReasons = 0
    if (!wallpaper?.enabled || !wallpaper.currentImage || !webglActive) return

    const elements = surfaceElements()
    const aside = elements.find(element => element.matches("aside[data-session-panel='docked']"))
    const chat = aside?.closest<HTMLElement>(CONVERSATION_CONTENT) ?? null
    // Remember whether the uncompressed column could dock. A probe resize
    // unmounts the aside immediately, well before the grid finishes sliding.
    const requested = chat ?? reservedChat
    const probe = requested?.querySelector<HTMLElement>(SESSION_PROBE) ?? null
    const collapsed = requested?.closest('[data-rightbar-collapsed]:not([data-animating])')
    // The reserve attribute reports the preference; only the probe's actual
    // 1px width reports room. The final grid frame can precede React's commit.
    const released = !requested?.isConnected || !requested.hasAttribute(SESSION_RESERVE) || !probe
      || (!chat && collapsed
      && !collapsed.getAnimations().some(animation =>
        'transitionProperty' in animation && animation.transitionProperty === 'grid-template-columns')
      && probe.getBoundingClientRect().width < 1)
    const pinned = released ? null : requested
    const panel = pinned?.closest(RIGHTBAR_FRAME)
      ?.querySelector("[data-sidebar-right-panel='push']:not([hidden] *)")
    // On wide displays a closed gutter can still leave room beside the
    // composer. Finish releasing that reserve at the actual pushed width.
    const targetWidth = pinned && panel
      ? Math.max(0, root.documentElement.clientWidth - pinned.getBoundingClientRect().left - panel.getBoundingClientRect().width)
      : 0
    syncChatReserve(pinned, pinned ? probe : null, targetWidth)

    // The reserve can move both the sticky card and the Session aside.
    // Measure after applying it so the shader and DOM submit the same geometry.
    const geometries = readGeometry(elements)
    const painted = geometries.filter(surface =>
      surface.clip.width > 0 && surface.clip.height > 0 && surface.rect.width >= 2 && surface.rect.height >= 2,
    )
    activeComposer = painted.find(surface => surface.kind === 'active-composer')
    syncPageClips(painted.find(surface => surface.kind === 'page-heading')?.element,
      painted.find(surface => surface.kind === 'page-body')?.rect.top)
    const geometryKey = geometries.map(surface => `${surface.kind}:${surface.rect.left.toFixed(2)},${surface.rect.top.toFixed(2)},${surface.rect.width.toFixed(2)},${surface.rect.height.toFixed(2)}`).join('|')
    const paintedElements = new Set(painted.map(surface => surface.element))
    for (const [element, originalValue] of structural) {
      if (paintedElements.has(element)) continue
      resizeObserver.unobserve(element)
      if (originalValue === null) element.removeAttribute('data-asuka-liquid-surface')
      else element.setAttribute('data-asuka-liquid-surface', originalValue)
      structural.delete(element)
      radiusCache.delete(element)
      ripples.delete(element)
      if (pointer?.element === element) pointer = undefined
    }

    const reduceMotion = !canAnimate()
    if (reduceMotion) {
      ripples.clear()
    } else {
      for (const [element, waves] of ripples) {
        while (waves.length) {
          const age = Math.max(0, (timestamp - waves[0].startedAt) / 1000)
          if (!(age > 1.4 || Math.exp(-age * 2) < 0.03)) break
          waves.shift()
        }
        if (!waves.length) ripples.delete(element)
      }
    }
    const elapsed = timestamp - wallpaper.transitionStartedAt
    const rawCrossfade = reduceMotion || wallpaper.transitionDurationMs === 0 || wallpaper.previousImage === undefined
      ? 1
      : Math.max(0, Math.min(1, elapsed / wallpaper.transitionDurationMs))
    const crossfade = crossfadeEase(rawCrossfade)
    if (crossfade !== lastCrossfade) lastCrossfade = crossfade
    const detail = root.body.dataset.asukaSchoolDetails !== 'false'
    const palette = presentationPalette(
      root.body.getAttribute('data-asuka-school-theme'),
      root.body.getAttribute('data-asuka-school-scene'),
    )
    try {
      renderer?.render({
        surfaces: painted,
        wallpaper,
        palette,
        now: timestamp,
        crossfade,
        pointer: reduceMotion ? undefined : pointer,
        ripples: reduceMotion ? new Map() : ripples,
        decorativeDetails: detail,
        baseColor: baseColor(palette),
      })
    } catch {
      disableWebGL(false, true)
      return
    }
    if (renderer?.ready) {
      for (const element of paintedElements) {
        if (!structural.has(element)) {
          structural.set(element, element.getAttribute('data-asuka-liquid-surface'))
          resizeObserver.observe(element)
        }
        if (element.getAttribute('data-asuka-liquid-surface') !== 'webgl') element.setAttribute('data-asuka-liquid-surface', 'webgl')
      }
      if (root.body.getAttribute('data-asuka-liquid-engine') !== 'webgl') root.body.setAttribute('data-asuka-liquid-engine', 'webgl')
    }

    // Write/draw is complete. Only keep a frame alive for an explicitly active effect.
    let nextWake = 0
    const crossfading = !reduceMotion && wallpaper.previousImage !== undefined && crossfade < 1
    if (crossfading) nextWake |= WAKE_CROSSFADE
    if (!reduceMotion && ripples.size > 0) nextWake |= WAKE_RIPPLE
    if (geometryTracking) {
      geometrySettledFrames = geometryKey === previousGeometry ? geometrySettledFrames + 1 : 0
      previousGeometry = geometryKey
      // A delayed slide or an opacity-only tail can have identical rectangles.
      // Check native tracks rather than guessing a duration from the first CSS
      // transition (which may belong to a different property or child).
      if (geometrySettledFrames >= 2) {
        for (const target of moving) {
          if (reduceMotion || !target.isConnected || !target.getAnimations().some(animation =>
            animation.playState === 'running' && ('transitionProperty' in animation
              ? LAYOUT_TRANSITION_PROPERTIES.has(String(animation.transitionProperty))
              : target.hasAttribute('data-session-panel-motion')),
          )) moving.delete(target)
        }
      }
      if (geometrySettledFrames >= 2 && !moving.size) geometryTracking = false
      else nextWake |= WAKE_GEOMETRY
    }
    if (nextWake !== 0) schedule(nextWake)
  }

  const pointerSurface = (event: PointerEvent) => {
    // These controls change the glass geometry rather than pressing its
    // surface. A wave on the retract button follows the outgoing pane.
    if (!(event.target instanceof view.Element)
      || event.target.closest('[data-dockkit-divider], [data-sidebar-right-toggle], [data-sidebar-right-expand], [data-sidebar-toggle], [data-session-panel-toggle]')) return
    const target = event.target.closest<HTMLElement>(WEBGL_SURFACE_SELECTOR)
    return target && structural.has(target) ? target : undefined
  }
  const onPointerMove = (event: PointerEvent) => {
    if (!canAnimate() || event.pointerType === 'touch') return
    const target = pointerSurface(event)
    if (!target) return onPointerLeave()
    pointer = { x: event.clientX, y: event.clientY, active: true, element: target }
    schedule(WAKE_POINTER)
  }
  const onPointerLeave = () => {
    if (!pointer?.active) return
    pointer = { ...pointer, active: false }
    schedule(WAKE_POINTER)
  }
  const onPointerDown = (event: PointerEvent) => {
    if (!canAnimate() || event.pointerType === 'touch') return
    const target = pointerSurface(event)
    if (!target) return onPointerLeave()
    const waves = ripples.get(target) ?? []
    if (waves.length >= MAX_RIPPLES_PER_SURFACE) waves.shift()
    waves.push({ x: event.clientX, y: event.clientY, startedAt: view.performance.now() })
    ripples.set(target, waves)
    schedule(WAKE_RIPPLE)
  }
  const onVisibility = () => {
    if (root.hidden) {
      clearFrame()
      wakeReasons = 0
      pointer = undefined
      ripples.clear()
      return
    }
    schedule(WAKE_STATE | WAKE_GEOMETRY)
  }
  const onResize = () => { geometryTracking = true; geometrySettledFrames = 0; radiusCache = new WeakMap(); schedule(WAKE_GEOMETRY) }
  const onSurfaceResize = (entries: ResizeObserverEntry[]) => {
    if (activeComposer && !root.hidden && entries.some(entry => entry.target === activeComposer?.element)) {
      const { rect, element } = activeComposer
      const next = element.getBoundingClientRect()
      // Draft expansion can finish layout after this frame's rAF. Present
      // before paint so the old bevel never stretches to fill the new card.
      if (next.width !== rect.width || next.height !== rect.height) {
        clearFrame()
        runFrame(view.performance.now())
        return
      }
    }
    onResize()
  }
  const LAYOUT_TRANSITION_PROPERTIES = new Set([
    'grid-template-columns',
    'width',
    'left',
    'right',
    'transform',
    'translate',
    'margin',
    'margin-right',
    'margin-inline-end',
    'padding',
    'padding-right',
    'padding-inline-end',
  ])
  const onTransitionRun = (event: TransitionEvent | AnimationEvent) => {
    if (!webglActive || !(event.target instanceof view.Element) || !canAnimate()) return
    if ('propertyName' in event ? !LAYOUT_TRANSITION_PROPERTIES.has(event.propertyName) : !event.target.matches("aside[data-session-panel='docked']")) return
    moving.add(event.target)
    geometryTracking = true
    geometrySettledFrames = 0
    previousGeometry = ''
    schedule(WAKE_GEOMETRY)
  }
  const onTransitionEnd = (event: TransitionEvent | AnimationEvent) => {
    if (!webglActive || !moving.has(event.target as Element)) return
    schedule(WAKE_GEOMETRY)
  }
  const onReducedMotion = () => { pointer = undefined; ripples.clear(); schedule(WAKE_STATE) }
  const onPageScroll = (event: Event) => {
    if (webglActive && event.target instanceof view.Element && event.target.matches(PAGE_SCROLL)) schedule(WAKE_GEOMETRY)
  }
  const onMutation = (records: MutationRecord[]) => {
    let layoutChanged = !!reservedProbe && !reservedProbe.isConnected
    let clearRadii = false
    let bodyChanged = false
    let reduceMotionChanged = false
    // Detached nodes lose the ancestors required by the surface selectors.
    for (const element of structural.keys()) {
      if (!element.isConnected) {
        layoutChanged = true
        break
      }
    }
    for (const record of records) {
      if (record.type === 'childList') {
        // Inserting/removing the slot can change whether the preceding row is
        // a heading without adding/removing the row itself.
        const touched = (record.target instanceof view.Element
          && (record.target.matches(PLUGINS_SUBPAGE) || record.target.closest(PLUGINS_DETAIL) !== null))
          || [...record.addedNodes].some(node => node instanceof view.Element
            && (node.matches(WEBGL_SURFACE_SELECTOR) || node.querySelector(WEBGL_SURFACE_SELECTOR) !== null))
        if (touched) layoutChanged = true
        continue
      }
      if (record.target === root.body) {
        bodyChanged = true
        if (record.attributeName === 'data-asuka-school-reduce-motion') reduceMotionChanged = true
        if (record.attributeName?.startsWith('data-asuka-school')) clearRadii = true
        continue
      }
      if (!(record.target instanceof view.Element)) continue
      let relevant = structural.has(record.target as HTMLElement)
        || (record.attributeName === 'data-content-phase' && record.target.matches('[data-conversation-variant="main"]'))
        || (record.attributeName === SESSION_RESERVE && record.target.matches(CONVERSATION_CONTENT))
        || (record.attributeName === SESSION_MOVING && record.target.matches('[data-conversation-scroll]'))
      if (!relevant) {
        try { relevant = record.target.matches(LAYOUT_MUTATION_SELECTOR) } catch { relevant = false }
      }
      if (relevant) {
        layoutChanged = true
        if (record.attributeName === 'style') clearRadii = true
      }
    }
    if (clearRadii) radiusCache = new WeakMap()
    if (!root.body.hasAttribute('data-asuka-school-theme')) {
      webglFailed = false
      disableWebGL()
      return
    }
    if (wallpaper?.enabled && wallpaper.currentImage && !webglActive && !webglFailed) enableWebGL()
    if (!webglActive) return
    if (reduceMotionChanged && root.body.dataset.asukaSchoolReduceMotion === 'true') onReducedMotion()
    if (layoutChanged) {
      geometryTracking = canAnimate()
      geometrySettledFrames = 0
      schedule(WAKE_GEOMETRY)
    } else if (bodyChanged) {
      schedule(WAKE_STATE)
    }
  }
  const resizeObserver = new view.ResizeObserver(onSurfaceResize)
  resizeObserver.observe(root.body)
  const tree = new view.MutationObserver(onMutation)
  tree.observe(root.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      'style',
      'hidden',
      'data-phase',
      'data-content-phase',
      'data-asuka-school-theme',
      'data-asuka-school-scene',
      'data-asuka-school-details',
      'data-asuka-school-reduce-motion',
      'data-sidebar-right-open',
      'data-sidebar-right-opening',
      'data-rightbar-collapsed',
      'data-session-panel',
      SESSION_RESERVE,
      'data-session-panel-motion',
      SESSION_MOVING,
      'data-sidebar-right-panel',
      'data-sidebar-animating',
      'data-animating',
      'data-dragging',
      'data-dockkit-split',
      'data-asuka-narrow-rightbar',
      'data-mobile',
      'data-compact',
    ],
  })
  const unsubscribe = subscribeWallpaperVisualState(next => {
    wallpaper = next
    if (!next?.enabled || !next.currentImage) {
      webglFailed = false
      disableWebGL()
    } else {
      enableWebGL()
      if (webglActive) schedule(WAKE_STATE | WAKE_GEOMETRY | WAKE_CROSSFADE)
    }
  })

  root.addEventListener('pointermove', onPointerMove, { passive: true, capture: true })
  root.addEventListener('pointercancel', onPointerLeave, true)
  root.addEventListener('pointerleave', onPointerLeave)
  root.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true })
  root.body.addEventListener('transitionrun', onTransitionRun, true)
  root.body.addEventListener('transitionend', onTransitionEnd, true)
  root.body.addEventListener('transitioncancel', onTransitionEnd, true)
  root.body.addEventListener('animationstart', onTransitionRun, true)
  root.body.addEventListener('animationend', onTransitionEnd, true)
  root.body.addEventListener('animationcancel', onTransitionEnd, true)
  root.addEventListener('visibilitychange', onVisibility)
  root.addEventListener('scroll', onPageScroll, true)
  view.addEventListener('resize', onResize)
  reduced?.addEventListener('change', onReducedMotion)
  enableWebGL()
  schedule(WAKE_STATE | WAKE_GEOMETRY)

  return () => {
    if (disposed) return
    disposed = true
    clearFrame()
    wakeReasons = 0
    unsubscribe()
    resizeObserver.disconnect()
    tree.disconnect()
    root.removeEventListener('pointermove', onPointerMove, true)
    root.removeEventListener('pointercancel', onPointerLeave, true)
    root.removeEventListener('pointerleave', onPointerLeave)
    root.removeEventListener('pointerdown', onPointerDown, true)
    root.body.removeEventListener('transitionrun', onTransitionRun, true)
    root.body.removeEventListener('transitionend', onTransitionEnd, true)
    root.body.removeEventListener('transitioncancel', onTransitionEnd, true)
    root.body.removeEventListener('animationstart', onTransitionRun, true)
    root.body.removeEventListener('animationend', onTransitionEnd, true)
    root.body.removeEventListener('animationcancel', onTransitionEnd, true)
    root.removeEventListener('visibilitychange', onVisibility)
    root.removeEventListener('scroll', onPageScroll, true)
    view.removeEventListener('resize', onResize)
    reduced?.removeEventListener('change', onReducedMotion)
    moving.clear()
    restoreSurfaceMarkers()
    ripples.clear()
    renderer?.destroy(true)
    renderer = undefined
    if (originalEngineAttribute === null) root.body.removeAttribute('data-asuka-liquid-engine')
    else root.body.setAttribute('data-asuka-liquid-engine', originalEngineAttribute)
  }
}
