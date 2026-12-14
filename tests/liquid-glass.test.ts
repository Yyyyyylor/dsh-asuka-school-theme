import { beforeEach, describe, expect, it, vi } from 'vitest'
import { crossfadeEase, glassHighlight, installLiquidGlass } from '../src/client/liquid-glass.js'
import { BLUR_FRAGMENT_SHADER, GLASS_FRAGMENT_SHADER, MAX_RIPPLES_PER_SURFACE, WALLPAPER_FRAGMENT_SHADER } from '../src/client/liquid-glass-shaders.js'
import {
  ACTIVE_COMPOSER,
  classifyLiquidSurface,
  coverTransform,
  intersectRects,
  liquidBevel,
  pageGlassRects,
  parseMaskStop,
  presentationPalette,
  sceneTint,
} from '../src/client/liquid-glass-surfaces.js'
import { publishWallpaperVisualState } from '../src/client/wallpaper/optics-state.js'

const render = vi.hoisted(() => vi.fn())
const destroy = vi.hoisted(() => vi.fn())
const rebuild = vi.hoisted(() => vi.fn())
const createCount = vi.hoisted(() => ({ value: 0, failInit: false }))
const callbacks = vi.hoisted(() => ({ lost: undefined as (() => void) | undefined, restored: undefined as (() => void) | undefined }))

vi.mock('../src/client/liquid-glass-webgl.js', () => ({
  createLiquidGlassWebGL: (_root: Document, lost: () => void, restored: () => void) => {
    createCount.value += 1
    if (createCount.failInit) return undefined
    callbacks.lost = lost
    callbacks.restored = restored
    return { canvas: {}, lost: false, ready: true, render, rebuildWallpaper: rebuild, destroy }
  },
}))

class FakeElement {
  readonly dataset: Record<string, string> = {}
  readonly attributes = new Map<string, string>()
  readonly listeners = new Map<string, EventListener[]>()
  isConnected = true
  constructor(readonly kind: string) {}
  matches(selector: string): boolean {
    if (this.kind === 'sidebar') return selector.includes("[data-slot='sidebar'] > *")
    if (this.kind === 'header') return selector.includes('header:has(> [data-conversation-header-leading])')
    if (this.kind === 'session') return selector.includes(`aside[data-session-panel='${this.getAttribute('data-session-panel')}']`)
    if (this.kind === 'rightbar') return selector.includes("[data-dockkit-host='dock'] > [data-dockkit-pane]")
    if (this.kind === 'active') return selector.includes(ACTIVE_COMPOSER)
    return this.kind === 'hero' && selector.includes("[data-phase='hero'] [data-composer-card]")
  }
  closest(selector: string): FakeElement | null {
    if (selector === '[hidden]' || selector.startsWith('div:has') || selector.startsWith('[data-dockkit-')) return null
    return this
  }
  getAttribute(name: string): string | null { return this.attributes.get(name) ?? null }
  setAttribute(name: string, value: string): void { this.attributes.set(name, value) }
  removeAttribute(name: string): void { this.attributes.delete(name) }
  hasAttribute(name: string): boolean { return this.attributes.has(name) }
  addEventListener(name: string, listener: EventListener): void { this.listeners.set(name, [...(this.listeners.get(name) ?? []), listener]) }
  removeEventListener(name: string, listener: EventListener): void { this.listeners.set(name, (this.listeners.get(name) ?? []).filter(item => item !== listener)) }
  dispatch(name: string, event: object): void { for (const listener of this.listeners.get(name) ?? []) listener(event as Event) }
  contains(): boolean { return true }
  getBoundingClientRect(): DOMRect { return { left: 30, top: 40, right: 330, bottom: 440, width: 300, height: 400 } as DOMRect }
}

function makeHarness() {
  const body = new FakeElement('body')
  body.setAttribute('data-asuka-school-theme', 'light')
  body.dataset.asukaSchoolDetails = 'true'
  const element = new FakeElement('sidebar')
  const documentListeners = new Map<string, EventListener[]>()
  const viewListeners = new Map<string, EventListener[]>()
  let nextFrame = 1
  const frames = new Map<number, FrameRequestCallback>()
  const mediaListeners: EventListener[] = []
  class Observer { constructor(readonly callback: (...args: never[]) => void) {} observe() {} disconnect() {} }
  const unobserve = vi.fn()
  let resized: ResizeObserverCallback
  class Resize extends Observer {
    constructor(callback: ResizeObserverCallback) {
      super(callback)
      resized = callback
    }
    unobserve = unobserve
  }
  const resize = (target: FakeElement) => resized([{ target }] as unknown as ResizeObserverEntry[], {} as ResizeObserver)
  let notify: (records: MutationRecord[]) => void
  class Mutation {
    constructor(callback: (records: MutationRecord[]) => void) { notify = callback }
    observe() {}
    disconnect() {}
  }
  const mutate = (record: object) => notify([record as MutationRecord])
  const view = {
    Element: FakeElement,
    HTMLElement: FakeElement,
    ResizeObserver: Resize,
    MutationObserver: Mutation,
    innerWidth: 1000,
    innerHeight: 800,
    devicePixelRatio: 1,
    performance: { now: () => 0 },
    getComputedStyle: () => ({ borderTopLeftRadius: '16px', transitionDuration: '0.56s' }),
    matchMedia: () => ({ matches: false, addEventListener: (_name: string, listener: EventListener) => mediaListeners.push(listener), removeEventListener: () => {} }),
    requestAnimationFrame: (callback: FrameRequestCallback) => { const id = nextFrame++; frames.set(id, callback); return id },
    cancelAnimationFrame: (id: number) => { frames.delete(id) },
    setTimeout: () => 1,
    clearTimeout: () => {},
    addEventListener: (name: string, listener: EventListener) => viewListeners.set(name, [...(viewListeners.get(name) ?? []), listener]),
    removeEventListener: (name: string, listener: EventListener) => viewListeners.set(name, (viewListeners.get(name) ?? []).filter(item => item !== listener)),
  }
  const root = {
    defaultView: view,
    body,
    hidden: false,
    querySelectorAll: () => element.isConnected ? [element] : [],
    querySelector: () => null,
    addEventListener: (name: string, listener: EventListener) => documentListeners.set(name, [...(documentListeners.get(name) ?? []), listener]),
    removeEventListener: (name: string, listener: EventListener) => documentListeners.set(name, (documentListeners.get(name) ?? []).filter(item => item !== listener)),
  } as unknown as Document & { hidden: boolean }
  const flush = (time = 1) => {
    const batch = [...frames.values()]
    frames.clear()
    for (const callback of batch) callback(time)
  }
  return { body, element, root, frames, documentListeners, viewListeners, mediaListeners, flush, mutate, resize, unobserve }
}

function visualState(overrides: Partial<Parameters<typeof publishWallpaperVisualState>[0]> = {}) {
  const image = { naturalWidth: 1600, naturalHeight: 900 } as HTMLImageElement
  publishWallpaperVisualState({
    enabled: true,
    period: 'morning',
    opacity: 0.5,
    blurPx: 0,
    profile: { maskStart: 'rgba(104, 59, 36, 0.90)', maskMiddle: 'rgba(188, 118, 74, 0.68)', maskEnd: 'rgba(239, 197, 151, 0.34)', filter: 'saturate(0.86) sepia(0.14) brightness(0.9) contrast(0.96)' },
    currentImage: image,
    transitionStartedAt: 0,
    transitionDurationMs: 560,
    ...overrides,
  })
}

describe('WebGL surface geometry and shader contracts', () => {
  it('classifies only structural wallpaper surfaces', () => {
    expect(classifyLiquidSurface(new FakeElement('sidebar') as unknown as Element)).toBe('sidebar')
    expect(classifyLiquidSurface(new FakeElement('header') as unknown as Element)).toBe('header')
    expect(classifyLiquidSurface(new FakeElement('rightbar') as unknown as Element)).toBe('rightbar')
    expect(classifyLiquidSurface(new FakeElement('hero') as unknown as Element)).toBe('hero-composer')
    expect(classifyLiquidSurface(new FakeElement('active') as unknown as Element)).toBe('active-composer')
    expect(classifyLiquidSurface(new FakeElement('chat-message') as unknown as Element)).toBeUndefined()
    expect(liquidBevel(600, 100, 'active-composer')).toBe(liquidBevel(600, 100, 'hero-composer'))
    expect(classifyLiquidSurface({ matches: () => false } as unknown as Element)).toBeUndefined()
  })

  it('bounds circular bevels, computes right-aligned cover geometry, and clips viewport rectangles', () => {
    expect(liquidBevel(600, 48, 'header')).toBeCloseTo(16)
    expect(liquidBevel(80, 800, 'rightbar')).toBeCloseTo(80 / 3)
    expect(coverTransform(1600, 900, 1000, 800)).toEqual({ scale: 0.8888888888888888, width: 1422.2222222222222, height: 800, offsetX: -422.2222222222222, offsetY: 0 })
    expect(intersectRects(
      { left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100 },
      { left: 80, top: -10, right: 140, bottom: 60, width: 60, height: 70 },
    )).toEqual({ left: 80, top: 0, right: 100, bottom: 60, width: 20, height: 60 })
    expect(intersectRects()).toEqual({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 })
  })

  it('parses profile masks, adapts tint, and eases the 560ms crossfade', () => {
    expect(parseMaskStop('rgba(104, 59, 36, 0.9)')).toEqual([104 / 255, 59 / 255, 36 / 255, 0.9])
    expect(sceneTint('night', 1)[3]).toBeGreaterThan(sceneTint('night', 0)[3])
    expect(sceneTint('morning', 0.5)[3]).toBeGreaterThan(0.22)
    expect(crossfadeEase(0)).toBe(0)
    expect(crossfadeEase(1)).toBe(1)
    expect(crossfadeEase(0.5)).toBeGreaterThan(0.8)
    expect(crossfadeEase(0.5)).toBeLessThan(1)
  })

  it('keeps wallpaper blur separable and implements SDF refraction, RGB dispersion, ripple, Fresnel and film without negative-base pow', () => {
    expect(WALLPAPER_FRAGMENT_SHADER).toContain('uMaskStart')
    expect(WALLPAPER_FRAGMENT_SHADER).toContain('sepiaColor')
    expect(BLUR_FRAGMENT_SHADER).toContain('uDirection')
    for (const term of ['float shape(', 'refract(', 'rgbOffset', 'fresnel', 'caustic', 'spectrum', 'uDetailFilmScale']) {
      expect(GLASS_FRAGMENT_SHADER).toContain(term)
    }
    expect(GLASS_FRAGMENT_SHADER).not.toContain('pow((depth')
    expect(presentationPalette('light', 'night')).toBe('noon')
    expect(presentationPalette('light', 'morning')).toBe('morning')
    expect(presentationPalette('dark', 'noon')).toBe('night')
  })

  it('sums signed waves before soft limiting and excludes the internal split bevel from film', () => {
    expect(MAX_RIPPLES_PER_SURFACE).toBe(6)
    expect(GLASS_FRAGMENT_SHADER).toContain('uniform vec4 uRipples[6]')
    expect(GLASS_FRAGMENT_SHADER).toContain('for (int i = 0; i < 6; i++)')
    expect(GLASS_FRAGMENT_SHADER).toMatch(/rippleBend \+= dir \* pulse \* ripple.w;[\s\S]*rippleLight \+= pulse;[\s\S]*bend \+= rippleBend \* inversesqrt/)
    expect(GLASS_FRAGMENT_SHADER).toContain('rippleLight * inversesqrt')
    expect(GLASS_FRAGMENT_SHADER).toContain('halfSize.x - local.x * uInnerEdge')
  })

  it('joins the split UVs without suppressing vertical bevel displacement', () => {
    expect(GLASS_FRAGMENT_SHADER).toContain('bend.x *= outer')
    expect(GLASS_FRAGMENT_SHADER).toContain('local * vec2(outer, 1.0)')
    expect(GLASS_FRAGMENT_SHADER).toContain('uInnerEdge == 0.0 ? 1.0')
  })

  it('supports a translucent premultiplied live-backdrop optical shell for the active composer', () => {
    expect(GLASS_FRAGMENT_SHADER).toContain('uniform float uLiveBackdrop;')
    expect(GLASS_FRAGMENT_SHADER).toContain('if (uLiveBackdrop > 0.5)')
    expect(GLASS_FRAGMENT_SHADER).toContain('vec4 liveGlass = vec4(clamp(premul, 0.0, outAlpha), outAlpha);')
  })

  it('uses the sticky heading paint height but the full scrollport width for each page surface', () => {
    const scroll = { left: 290, top: 10, right: 1430, bottom: 890, width: 1140, height: 880 }
    const heading = { ...scroll, left: 380, width: 960, height: 80, bottom: 90 }
    const rest = pageGlassRects(scroll, heading, 10)
    expect(rest.heading).toEqual({ ...scroll, height: 80, bottom: 90 })
    expect(rest.body).toEqual({ ...scroll, top: 100, height: 790 })
    expect(pageGlassRects(scroll, { ...heading, height: 64 }, 10).body.top).toBe(84)
    expect(pageGlassRects({ ...scroll, bottom: 60, height: 50 }, heading, 10).body.height).toBe(0)
  })

  it('expands the external More heading without reserving a second header inside the scrollport', () => {
    const scroll = { left: 290, top: 80, right: 1430, bottom: 890, width: 1140, height: 810 }
    const heading = { left: 380, top: 10, right: 1340, bottom: 70, width: 960, height: 60 }
    const page = pageGlassRects(scroll, heading, 10, true)
    expect(page.heading).toEqual({ ...heading, left: 290, right: 1430, width: 1140 })
    expect(page.body).toEqual(scroll)
  })

  it('uses one tint for normal and fullscreen panes at every scene opacity', () => {
    for (const period of ['morning', 'noon', 'night'] as const) {
      for (const opacity of [0, 0.5, 1]) {
        expect(Reflect.apply(sceneTint, null, [period, opacity, true])).toEqual(sceneTint(period, opacity))
      }
    }
  })

  it('retains bounded pointer reflection geometry', () => {
    expect(glassHighlight(400, 200, 200, 100).strength).toBe(0)
    expect(glassHighlight(400, 200, 4, 100).strength).toBeCloseTo(0.527)
  })
})

describe('demand-driven WebGL scheduler', () => {
  beforeEach(() => {
    render.mockClear()
    destroy.mockClear()
    rebuild.mockClear()
    createCount.value = 0
    createCount.failInit = false
    callbacks.lost = undefined
    callbacks.restored = undefined
  })

  it('coalesces state wakes and stops at idle', () => {
    visualState()
    const harness = makeHarness()
    const dispose = installLiquidGlass(harness.root)
    expect(harness.frames.size).toBe(1)
    harness.flush(1)
    expect(render).toHaveBeenCalledTimes(1)
    expect(harness.frames.size).toBe(0)
    expect(harness.body.getAttribute('data-asuka-liquid-engine')).toBe('webgl')
    expect(harness.element.getAttribute('data-asuka-liquid-surface')).toBe('webgl')
    dispose()
    expect(destroy).toHaveBeenCalledWith(true)
    expect(harness.element.getAttribute('data-asuka-liquid-surface')).toBeNull()
    expect(harness.body.getAttribute('data-asuka-liquid-engine')).toBeNull()
  })

  it('presents active composer height changes in the resize delivery without scheduling another frame', () => {
    visualState()
    const h = makeHarness()
    const composer = new FakeElement('active')
    vi.spyOn(h.root, 'querySelectorAll').mockReturnValue([composer] as unknown as NodeListOf<Element>)
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(composer.getAttribute('data-asuka-liquid-surface')).toBe('webgl')
    expect(render.mock.lastCall![0].surfaces[0]).toMatchObject({ kind: 'active-composer', rect: { height: 400 } })
    const previous = composer.getBoundingClientRect()
    composer.getBoundingClientRect = () => ({ ...previous, top: 16, height: 424 } as DOMRect)
    h.resize(composer)
    expect(render.mock.lastCall![0].surfaces[0]).toMatchObject({ kind: 'active-composer', rect: { top: 16, height: 424 } })
    expect(h.frames.size).toBe(0)
    callbacks.lost?.()
    expect(composer.hasAttribute('data-asuka-liquid-surface')).toBe(false)
    dispose()
  })

  it('invalidates the weak radius cache for a previously unpainted candidate on resize', () => {
    visualState()
    const h = makeHarness()
    const rect = h.element.getBoundingClientRect()
    vi.spyOn(h.element, 'getBoundingClientRect').mockReturnValueOnce({ ...rect, width: 0, right: rect.left } as DOMRect)
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(h.element.hasAttribute('data-asuka-liquid-surface')).toBe(false)
    vi.spyOn(h.root.defaultView!, 'getComputedStyle').mockReturnValue({ borderTopLeftRadius: '12px' } as CSSStyleDeclaration)
    h.viewListeners.get('resize')![0](new Event('resize'))
    h.flush()
    expect(render.mock.lastCall![0].surfaces[0].radius).toBe(12)
    dispose()
  })

  it('clips a contributed page below its sticky crumb through a display:contents slot and restores on Off', () => {
    visualState()
    const h = makeHarness()
    const row = Object.assign(new FakeElement('form'), {
      style: { setProperty: vi.fn(), removeProperty: vi.fn() },
    })
    const slot = Object.assign(new FakeElement('slot'), { children: [row] })
    slot.matches = selector => selector.includes('[data-slot]')
    const crumb = Object.assign(new FakeElement('crumb'), { nextElementSibling: slot })
    crumb.matches = selector => selector.includes('[data-window-drag]:has(+ [data-slot="plugins.tab"])')
    crumb.getBoundingClientRect = () => ({ left: 50, top: 40, height: 46, width: 260, right: 310, bottom: 86 } as DOMRect)
    const scroll = Object.assign(new FakeElement('scroll'), { querySelector: () => crumb })
    scroll.matches = selector => selector.startsWith('[data-plugin-body],')
    scroll.closest = crumb.closest = selector => scroll.matches(selector) ? scroll : null
    vi.spyOn(h.root, 'querySelectorAll').mockReturnValue([scroll, crumb] as unknown as NodeListOf<Element>)
    vi.spyOn(h.root.defaultView!, 'getComputedStyle').mockImplementation(element => ({
      display: element === (slot as unknown as Element) ? 'contents' : 'block',
      getPropertyValue: () => '10px',
    } as CSSStyleDeclaration))
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(render.mock.lastCall![0].surfaces).toMatchObject([
      { kind: 'page-body', rect: { top: 96 } },
      { kind: 'page-heading', rect: { top: 40, width: 300 } },
    ])
    expect(row.style.setProperty).toHaveBeenCalledWith('--asuka-page-clip', '56px')
    publishWallpaperVisualState(undefined)
    expect(row.style.removeProperty).toHaveBeenCalledWith('--asuka-page-clip')
    dispose()
  })

  it('repaints and releases a detached surface that no longer matches its ancestor selector', () => {
    visualState()
    const h = makeHarness()
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(h.element.getAttribute('data-asuka-liquid-surface')).toBe('webgl')
    expect(h.frames.size).toBe(0)
    h.element.isConnected = false
    h.element.matches = () => false
    h.mutate({ type: 'childList', target: h.body, addedNodes: [], removedNodes: [h.element] })
    expect(h.frames.size).toBe(1)
    h.flush()
    expect(render.mock.lastCall![0].surfaces).toEqual([])
    expect(h.unobserve).toHaveBeenCalledWith(h.element)
    expect(h.element.hasAttribute('data-asuka-liquid-surface')).toBe(false)
    dispose()
  })

  it('redraws on entering reduced motion but stays idle for unrelated streamed content', () => {
    visualState()
    const h = makeHarness()
    const dispose = installLiquidGlass(h.root)
    h.flush()
    h.body.dataset.asukaSchoolReduceMotion = 'true'
    h.mutate({ type: 'attributes', target: h.body, attributeName: 'data-asuka-school-reduce-motion' })
    expect(h.frames.size).toBe(1)
    h.flush()
    const chat = new FakeElement('chat')
    chat.matches = () => false
    h.mutate({ type: 'childList', target: chat, addedNodes: [{ nodeType: 3 }], removedNodes: [] })
    h.mutate({ type: 'attributes', target: chat, attributeName: 'style' })
    expect(h.frames.size).toBe(0)
    dispose()
  })

  it('keeps one ripple alive only within its decay window, then returns to zero frames', () => {
    visualState()
    const harness = makeHarness()
    const dispose = installLiquidGlass(harness.root)
    harness.flush(1)
    // Dispatch through the root listener with the structural target and coordinates.
    const listener = harness.documentListeners.get('pointerdown')?.[0]
    listener?.({ target: harness.element, pointerType: 'mouse', clientX: 42, clientY: 75 } as unknown as Event)
    expect(harness.frames.size).toBe(1)
    harness.flush(100)
    expect(harness.frames.size).toBe(1)
    harness.flush(1600)
    expect(harness.frames.size).toBe(0)
    dispose()
  })

  it('evicts FIFO per surface, expires waves independently and stops after the final wave', () => {
    visualState()
    const h = makeHarness()
    const second = new FakeElement('header')
    Object.assign(h.root, { querySelectorAll: () => [h.element, second] })
    const dispose = installLiquidGlass(h.root)
    h.flush()
    const down = h.documentListeners.get('pointerdown')![0]
    const click = (target: FakeElement, x: number) => down({ target, clientX: x, clientY: 64 } as unknown as Event)
    click(second, 55)
    for (let i = 0; i < 7; i++) {
      Object.assign(h.root.defaultView!.performance, { now: () => i * 100 })
      click(h.element, i)
    }
    h.flush(700)
    const waves = render.mock.lastCall![0].ripples
    expect(waves.get(h.element).map((w: { x: number }) => w.x)).toEqual([1, 2, 3, 4, 5, 6])
    expect(waves.get(second)).toHaveLength(1)
    h.flush(1500)
    expect(waves.has(second)).toBe(false)
    expect(waves.get(h.element)).toHaveLength(6)
    h.flush(1501)
    expect(waves.get(h.element)).toHaveLength(5)
    h.flush(2001)
    expect(waves.size).toBe(0)
    expect(h.frames.size).toBe(0)
    dispose()
  })

  it('clears pointer film on divider capture and does not start a wave there', () => {
    visualState()
    const h = makeHarness()
    const dispose = installLiquidGlass(h.root)
    h.flush()
    const divider = new FakeElement('divider')
    divider.closest = selector => selector === '[data-dockkit-divider]' ? divider : h.element
    const fire = (name: string, target: FakeElement) =>
      h.documentListeners.get(name)![0]({ target, clientX: 90, clientY: 90 } as unknown as Event)
    for (const event of ['pointermove', 'pointerdown']) {
      fire('pointermove', h.element)
      h.flush()
      expect(render.mock.lastCall![0].pointer.active).toBe(true)
      fire(event, divider)
      h.flush()
      expect(render.mock.lastCall![0].pointer.active).toBe(false)
      expect(h.frames.size).toBe(0)
    }
    dispose()
  })

  it('suspends while hidden, resumes for one frame, and restores CSS fallback on context loss', () => {
    visualState()
    const harness = makeHarness()
    const dispose = installLiquidGlass(harness.root)
    harness.flush(1)
    harness.root.hidden = true
    harness.documentListeners.get('visibilitychange')?.[0]?.(new Event('visibilitychange'))
    expect(harness.frames.size).toBe(0)
    harness.root.hidden = false
    harness.documentListeners.get('visibilitychange')?.[0]?.(new Event('visibilitychange'))
    expect(harness.frames.size).toBe(1)
    callbacks.lost?.()
    expect(harness.body.getAttribute('data-asuka-liquid-engine')).toBeNull()
    expect(harness.element.getAttribute('data-asuka-liquid-surface')).toBeNull()
    callbacks.restored?.()
    harness.flush(2)
    expect(harness.body.getAttribute('data-asuka-liquid-engine')).toBe('webgl')
    dispose()
  })

  it('turns off pointer and ripple effects in reduced motion and destroys textures on Off', () => {
    visualState()
    const harness = makeHarness()
    const dispose = installLiquidGlass(harness.root)
    harness.flush(1)
    harness.body.dataset.asukaSchoolReduceMotion = 'true'
    harness.mediaListeners[0]?.(new Event('change'))
    harness.flush(2)
    expect(render.mock.lastCall?.[0].pointer).toBeUndefined()
    expect(render.mock.lastCall?.[0].ripples.size).toBe(0)
    publishWallpaperVisualState(undefined)
    expect(harness.body.getAttribute('data-asuka-liquid-engine')).toBeNull()
    expect(destroy).toHaveBeenCalledWith(false)
    dispose()
  })

  it('does not retry WebGL initialization on unrelated mutations after failure until a fresh enable cycle', () => {
    createCount.failInit = true
    visualState()
    const harness = makeHarness()
    const dispose = installLiquidGlass(harness.root)
    expect(createCount.value).toBe(1)
    expect(harness.body.getAttribute('data-asuka-liquid-engine')).toBeNull()
    // Re-publishing state while still enabled must not spin retries.
    visualState({ opacity: 0.8 })
    expect(createCount.value).toBe(1)
    // Turning wallpaper off and back on resets the failure latch for a fresh cycle.
    createCount.failInit = false
    publishWallpaperVisualState(undefined)
    visualState()
    expect(createCount.value).toBe(2)
    dispose()
  })

  it('uses the active presentation palette instead of an independent wallpaper period for glass base and tint', () => {
    // Light Noon theme paired with manual Night wallpaper at 0% opacity must keep a light glass base/palette.
    visualState({ period: 'night', opacity: 0 })
    const harness = makeHarness()
    harness.body.setAttribute('data-asuka-school-theme', 'light')
    harness.body.setAttribute('data-asuka-school-scene', 'night')
    const dispose = installLiquidGlass(harness.root)
    harness.flush(1)
    expect(render.mock.lastCall?.[0].palette).toBe('noon')
    expect(render.mock.lastCall?.[0].baseColor[0]).toBeGreaterThan(0.8)
    dispose()
  })

  it('clips the docked Session fade to its scrollport and releases the same node on overlay', () => {
    visualState()
    const h = makeHarness()
    const aside = new FakeElement('session')
    const scroll = new FakeElement('scroll')
    scroll.getBoundingClientRect = () => ({ left: 0, top: 80, right: 900, bottom: 760, width: 900, height: 680 } as DOMRect)
    aside.closest = selector => selector === '[data-conversation-scroll]' ? scroll : null
    aside.setAttribute('data-session-panel', 'docked')
    aside.setAttribute('data-session-panel-motion', 'enter')
    vi.spyOn(h.root, 'querySelectorAll').mockReturnValue([aside] as unknown as NodeListOf<Element>)
    vi.spyOn(h.root.defaultView!, 'getComputedStyle').mockReturnValue({ opacity: '0.4' } as CSSStyleDeclaration)
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(render.mock.lastCall![0].surfaces[0]).toMatchObject({ kind: 'session-panel', bevel: 32, opacity: 0.4, clip: { top: 80 } })
    aside.removeAttribute('data-session-panel-motion')
    vi.mocked(h.root.defaultView!.getComputedStyle).mockReturnValue({ opacity: '0.15' } as CSSStyleDeclaration)
    h.mutate({ type: 'attributes', target: aside, attributeName: 'data-session-panel-motion' })
    h.flush()
    expect(render.mock.lastCall![0].surfaces[0].opacity).toBe(0.15)
    aside.setAttribute('data-session-panel', 'overlay')
    h.mutate({ type: 'attributes', target: aside, attributeName: 'data-session-panel' })
    h.flush()
    expect(render.mock.lastCall![0].surfaces).toEqual([])
    expect(aside.hasAttribute('data-asuka-liquid-surface')).toBe(false)
    dispose()
  })

  it('keeps sampling a delayed dock slide through identical frames, then sleeps', () => {
    visualState()
    const h = makeHarness()
    const cell = Object.assign(new FakeElement('rightbar'), { getAnimations: vi.fn(() => [{ transitionProperty: 'left', playState: 'running' }]) })
    const dispose = installLiquidGlass(h.root)
    h.body.dispatch('transitionrun', { target: cell, propertyName: 'left' })
    for (let i = 0; i < 5; i++) h.flush(i)
    expect(h.frames.size).toBe(1)
    cell.getAnimations.mockReturnValue([])
    h.body.dispatch('transitionend', { target: cell, propertyName: 'left' })
    h.flush(100)
    expect(h.frames.size).toBe(0)
    dispose()
  })

  it('clips each rightbar pane against its own ancestor panel rather than a hidden sibling panel', () => {
    visualState()
    const harness = makeHarness()
    const visiblePanel = new FakeElement('rightbar-panel')
    visiblePanel.getBoundingClientRect = () => ({ left: 600, top: 0, right: 1000, bottom: 800, width: 400, height: 800 } as DOMRect)
    const pane = new FakeElement('rightbar')
    pane.getBoundingClientRect = () => ({ left: 610, top: 10, right: 990, bottom: 790, width: 380, height: 780 } as DOMRect)
    pane.closest = (selector: string) => selector === '[data-sidebar-right-panel]' ? visiblePanel : null
    // Even if document.querySelector would return a hidden 0x0 panel, the pane must use its own visible ancestor.
    ;(harness.root as unknown as { querySelector: () => FakeElement }).querySelector = () => {
      const hidden = new FakeElement('rightbar-panel')
      hidden.getBoundingClientRect = () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 } as DOMRect)
      return hidden
    }
    ;(harness.root as unknown as { querySelectorAll: () => FakeElement[] }).querySelectorAll = () => [pane]
    const dispose = installLiquidGlass(harness.root)
    harness.flush(1)
    const surfaces = render.mock.lastCall?.[0].surfaces
    expect(surfaces).toHaveLength(1)
    expect(surfaces[0].clip.width).toBe(400)
    expect(pane.getAttribute('data-asuka-liquid-surface')).toBe('webgl')
    dispose()
  })

  it('clips folded columns and uses grid placement rather than DOM order for split edges', () => {
    visualState()
    const h = makeHarness()
    const folded = new FakeElement('column')
    folded.getBoundingClientRect = () => ({ left: 0, right: 0, top: 0, bottom: 800, width: 0, height: 800 } as DOMRect)
    h.element.closest = selector => selector.startsWith('div:has') ? folded : null
    const pane = (gridColumnStart: string) => {
      const element = new FakeElement('rightbar')
      const host = Object.assign(new FakeElement('cell'), { style: { gridColumnStart } })
      element.closest = selector => selector.startsWith('[data-dockkit-split]') ? host : null
      return element
    }
    const elements = [h.element, pane('3'), pane('1')]
    Object.assign(h.root, { querySelectorAll: () => elements })
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(render.mock.lastCall![0].surfaces.map((s: { innerEdge: number }) => s.innerEdge)).toEqual([-1, 1])
    expect(h.element.hasAttribute('data-asuka-liquid-surface')).toBe(false)
    dispose()
  })

  it('ignores layout toggle buttons for pointer ripples so opening/closing panes does not launch outgoing waves', () => {
    visualState()
    const h = makeHarness()
    const dispose = installLiquidGlass(h.root)
    h.flush(1)
    const down = h.documentListeners.get('pointerdown')![0]
    for (const attr of ['data-sidebar-right-toggle', 'data-sidebar-right-expand', 'data-sidebar-toggle', 'data-session-panel-toggle']) {
      const btn = new FakeElement('button')
      btn.closest = selector => selector.includes(`[${attr}]`) ? btn : h.element
      down({ target: btn, clientX: 50, clientY: 20, pointerType: 'mouse' } as unknown as Event)
    }
    expect(h.frames.size).toBe(0)
    dispose()
  })
})
