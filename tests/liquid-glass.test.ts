import { beforeEach, describe, expect, it, vi } from 'vitest'
import { crossfadeEase, glassHighlight, installLiquidGlass } from '../src/client/liquid-glass.js'
import { BLUR_FRAGMENT_SHADER, GLASS_FRAGMENT_SHADER, MAX_RIPPLES_PER_SURFACE, WALLPAPER_FRAGMENT_SHADER } from '../src/client/liquid-glass-shaders.js'
import {
  ACTIVE_COMPOSER,
  CONTRIBUTED_HEADING,
  PLUGINS_BAR,
  PLUGINS_DETAIL,
  PLUGINS_MOBILE_BAR,
  PLUGINS_SEARCH_HEADER,
  PLUGINS_SUBPAGE,
  PLUGINS_WORKSPACE,
} from '../src/client/host-selectors.js'
import {
  classifyLiquidSurface,
  coverTransform,
  intersectRects,
  liquidBevel,
  pageGlassRects,
  parseMaskStop,
  presentationPalette,
  sceneTint,
  surfaceOptics,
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
    if (selector === '[hidden]' || selector === PLUGINS_DETAIL || selector.startsWith('div:has') || selector.startsWith('[data-dockkit-')) return null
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
  querySelector(_selector: string): FakeElement | null { return null }
  getBoundingClientRect(): DOMRect { return { left: 30, top: 40, right: 330, bottom: 440, width: 300, height: 400 } as DOMRect }
}

function pageRow(kind: string, top: number, height: number) {
  const row = Object.assign(new FakeElement(kind), {
    style: { getPropertyValue: () => '', setProperty: vi.fn(), removeProperty: vi.fn() },
  })
  const rect = row.getBoundingClientRect()
  row.getBoundingClientRect = () => ({ ...rect, top, height, bottom: top + height } as DOMRect)
  return row
}

function makeHarness(kind = 'sidebar') {
  const body = new FakeElement('body')
  body.setAttribute('data-asuka-school-theme', 'light')
  body.dataset.asukaSchoolDetails = 'true'
  const element = new FakeElement(kind)
  const documentListeners = new Map<string, EventListener[]>()
  const viewListeners = new Map<string, EventListener[]>()
  let nextFrame = 1
  const frames = new Map<number, FrameRequestCallback>()
  const mediaListeners: EventListener[] = []
  class Observer { constructor(readonly callback: (...args: never[]) => void) {} observe() {} disconnect() {} }
  const observe = vi.fn()
  const unobserve = vi.fn()
  let resized: ResizeObserverCallback
  class Resize extends Observer {
    constructor(callback: ResizeObserverCallback) {
      super(callback)
      resized = callback
    }
    observe = observe
    unobserve = unobserve
  }
  const resize = (target: FakeElement) => resized([{ target }] as unknown as ResizeObserverEntry[], {} as ResizeObserver)
  let notify: (records: MutationRecord[]) => void
  const observeMutations = vi.fn()
  class Mutation {
    constructor(callback: (records: MutationRecord[]) => void) { notify = callback }
    observe = observeMutations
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
    getComputedStyle: () => ({ borderTopLeftRadius: '16px', transitionDuration: '0.56s', visibility: 'visible' }),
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
  return { body, element, root, frames, documentListeners, viewListeners, mediaListeners, flush, mutate, resize, observe, unobserve, observeMutations }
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
    expect(liquidBevel(300, 298, 'session-panel')).toBe(24)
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
    const rest = pageGlassRects(scroll, 80, 10)
    expect(rest.heading).toEqual({ ...scroll, height: 80, bottom: 90 })
    expect(rest.body).toEqual({ ...scroll, top: 100, height: 790 })
    expect(pageGlassRects(scroll, 64, 10).body.top).toBe(84)
    expect(pageGlassRects({ ...scroll, bottom: 60, height: 50 }, 80, 10).body.height).toBe(0)
  })

  it('uses one tint for normal and fullscreen panes at every scene opacity', () => {
    for (const period of ['morning', 'noon', 'night'] as const) {
      for (const opacity of [0, 0.5, 1]) {
        expect(Reflect.apply(sceneTint, null, [period, opacity, true])).toEqual(sceneTint(period, opacity))
      }
    }
  })

  it('protects mixed-mode text surfaces without changing glass when the wallpaper is invisible', () => {
    for (const [palette, image] of [['noon', 'night'], ['night', 'morning'], ['night', 'noon']] as const) {
      for (const kind of ['sidebar', 'hero-composer', 'active-composer', 'rightbar', 'session-panel', 'page-body'] as const) {
        expect(surfaceOptics(kind, palette, 0, true, image)).toEqual(surfaceOptics(kind, palette, 0, true))
        const alpha = surfaceOptics(kind, palette, 1, true, image).tint[3]
        expect(alpha).toBeGreaterThanOrEqual(0.76)
        expect(alpha).toBeLessThanOrEqual(0.86)
      }
    }
  })

  it('softens only Session reflections and increases tint with wallpaper strength', () => {
    for (const period of ['morning', 'noon', 'night'] as const) {
      for (const opacity of [0, 0.5, 1]) {
        for (const decorative of [true, false]) {
          const sidebar = surfaceOptics('sidebar', period, opacity, decorative)
          const session = surfaceOptics('session-panel', period, opacity, decorative)
          expect(sidebar.tint).toEqual(sceneTint(period, opacity))
          expect(surfaceOptics('hero-composer', period, opacity, decorative)).toEqual(sidebar)
          expect(surfaceOptics('rightbar', period, opacity, decorative)).toEqual(sidebar)
          expect(session.spec).toBeCloseTo(sidebar.spec * 0.32)
          expect(session.film).toBeCloseTo(sidebar.film * 0.45)
          expect(session.tint.slice(0, 3)).toEqual(sidebar.tint.slice(0, 3))
          expect(session.tint[3]).toBeCloseTo(sidebar.tint[3] + 0.24 * opacity)
          expect(surfaceOptics('page-body', period, opacity, decorative).tint[3]).toBeCloseTo(sidebar.tint[3] + 0.25 * opacity)
        }
      }
    }
  })

  it('retains bounded pointer reflection geometry', () => {
    expect(glassHighlight(400, 200, 200, 100).strength).toBe(0)
    expect(glassHighlight(400, 200, 4, 100).strength).toBeCloseTo(0.527)
  })

  it.each(['fragment', 'program', 'link'])('releases all partial allocations on a second %s failure', async failure => {
    const { createLiquidGlassWebGL } = await vi.importActual<typeof import('../src/client/liquid-glass-webgl.js')>('../src/client/liquid-glass-webgl.js')
    const gl = {
      createBuffer: vi.fn(() => ({})), bindBuffer: vi.fn(), bufferData: vi.fn(), deleteBuffer: vi.fn(),
      createShader: vi.fn(() => ({})), shaderSource: vi.fn(), compileShader: vi.fn(), deleteShader: vi.fn(),
      getShaderParameter: () => failure !== 'fragment' || gl.createShader.mock.calls.length !== 4, getShaderInfoLog: () => 'compile',
      createProgram: vi.fn(() => failure === 'program' && gl.createProgram.mock.calls.length === 2 ? null : {}),
      attachShader: vi.fn(), linkProgram: vi.fn(), deleteProgram: vi.fn(), getProgramInfoLog: () => 'link',
      getProgramParameter: () => failure !== 'link' || gl.createProgram.mock.calls.length !== 2,
      getAttribLocation: () => 0, getUniformLocation: () => null, isContextLost: () => false,
    }
    const root = {
      defaultView: {}, body: { prepend: vi.fn() },
      createElement: () => ({ style: {}, setAttribute: vi.fn(), getContext: () => gl }),
    }
    expect(createLiquidGlassWebGL(root as unknown as Document, vi.fn(), vi.fn())).toBeUndefined()
    expect(root.body.prepend).not.toHaveBeenCalled()
    expect(gl.deleteBuffer).toHaveBeenCalledOnce()
    expect(gl.deleteShader).toHaveBeenCalledTimes(4)
    expect(gl.deleteProgram).toHaveBeenCalledTimes(failure === 'link' ? 2 : 1)
    for (const { value } of gl.createProgram.mock.results) {
      if (value) expect(gl.deleteProgram.mock.calls.some(([handle]) => handle === value)).toBe(true)
    }
  })

  it('deletes only live WebGL handles when retiring a renderer after context restoration', async () => {
    const { createLiquidGlassWebGL } = await vi.importActual<typeof import('../src/client/liquid-glass-webgl.js')>('../src/client/liquid-glass-webgl.js')
    const gl = {
      createBuffer: () => ({}), bindBuffer: vi.fn(), bufferData: vi.fn(), deleteBuffer: vi.fn(),
      createShader: () => ({}), shaderSource: vi.fn(), compileShader: vi.fn(), getShaderParameter: () => true, deleteShader: vi.fn(),
      createProgram: () => ({}), attachShader: vi.fn(), linkProgram: vi.fn(), getProgramParameter: () => true, deleteProgram: vi.fn(),
      getAttribLocation: () => 0, getUniformLocation: () => null, isContextLost: () => false,
    }
    const canvas = () => Object.assign(new EventTarget(), {
      style: {}, setAttribute: vi.fn(), getContext: () => gl, remove: vi.fn(),
    })
    const liveCanvas = canvas()
    const lostCanvas = canvas()
    const createElement = vi.fn().mockReturnValueOnce(liveCanvas).mockReturnValueOnce(lostCanvas)
    const root = { defaultView: {}, body: { prepend: vi.fn() }, getElementById: () => null, createElement } as unknown as Document

    createLiquidGlassWebGL(root, vi.fn(), vi.fn())!.destroy()
    expect(gl.deleteBuffer).toHaveBeenCalledTimes(1)
    expect(gl.deleteProgram).toHaveBeenCalledTimes(3)
    expect(liveCanvas.remove).toHaveBeenCalledOnce()
    gl.deleteBuffer.mockClear()
    gl.deleteProgram.mockClear()

    const onLost = vi.fn()
    const onRestored = vi.fn(() => retired.destroy())
    const retired = createLiquidGlassWebGL(root, onLost, onRestored)!
    const loss = new Event('webglcontextlost', { cancelable: true })
    lostCanvas.dispatchEvent(loss)
    expect(loss.defaultPrevented).toBe(true)
    expect(onLost).toHaveBeenCalledOnce()
    lostCanvas.dispatchEvent(new Event('webglcontextrestored'))
    expect(onRestored).toHaveBeenCalledOnce()
    expect(gl.deleteBuffer).not.toHaveBeenCalled()
    expect(gl.deleteProgram).not.toHaveBeenCalled()
    expect(lostCanvas.remove).toHaveBeenCalledOnce()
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
    const row = pageRow('form', 40, 300)
    const item = Object.assign(new FakeElement('slot item'), { children: [row] })
    item.matches = selector => selector.includes('[data-slot-item]')
    const slot = Object.assign(new FakeElement('slot'), { children: [item] })
    slot.matches = selector => selector.includes('[data-slot]')
    const wrapper = new FakeElement('tab page')
    wrapper.matches = selector => selector === PLUGINS_SUBPAGE
    const crumb = Object.assign(new FakeElement('crumb'), { nextElementSibling: null as FakeElement | null })
    crumb.matches = selector => crumb.nextElementSibling !== null && selector.includes(CONTRIBUTED_HEADING)
    crumb.getBoundingClientRect = () => ({ left: 50, top: 40, height: 46, width: 260, right: 310, bottom: 86 } as DOMRect)
    const scroll = Object.assign(new FakeElement('scroll'), { querySelector: () => crumb.nextElementSibling ? crumb : null })
    scroll.matches = selector => selector.startsWith('[data-plugin-body],')
    scroll.closest = crumb.closest = selector => scroll.matches(selector) ? scroll : null
    vi.spyOn(h.root, 'querySelectorAll').mockReturnValue([scroll, crumb] as unknown as NodeListOf<Element>)
    vi.spyOn(h.root.defaultView!, 'getComputedStyle').mockImplementation(element => ({
      display: [slot, item].includes(element as unknown as typeof slot) ? 'contents' : 'block',
      getPropertyValue: () => '10px',
    } as CSSStyleDeclaration))
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(crumb.hasAttribute('data-asuka-liquid-surface')).toBe(false)
    crumb.nextElementSibling = slot
    h.mutate({ type: 'childList', target: wrapper, addedNodes: [slot] })
    h.flush()
    expect(render.mock.lastCall![0].surfaces).toMatchObject([
      { kind: 'page-body', rect: { top: 96 } },
      { kind: 'page-heading', rect: { top: 40, width: 300 } },
    ])
    expect(row.style.setProperty).toHaveBeenCalledWith('--asuka-page-clip', '56px')
    crumb.nextElementSibling = null
    h.mutate({ type: 'childList', target: wrapper, addedNodes: [], removedNodes: [slot] })
    h.flush()
    expect(crumb.hasAttribute('data-asuka-liquid-surface')).toBe(false)
    expect(row.style.removeProperty).toHaveBeenCalledWith('--asuka-page-clip')
    crumb.nextElementSibling = slot
    h.mutate({ type: 'childList', target: wrapper, addedNodes: [slot] })
    h.flush()
    publishWallpaperVisualState(undefined)
    expect(row.style.removeProperty).toHaveBeenCalledTimes(2)
    dispose()
  })

  it('paints the outer Installed bar and clips scrolled content without clipping the workspace or pinned controls', () => {
    visualState()
    const h = makeHarness()
    const detail = pageRow('detail', -20, 600)
    const list = pageRow('list', 50, 600)
    const search = pageRow('pinned search', 103, 60)
    const back = pageRow('pinned back row', 103, 48)
    let compact = false
    let viewingDetail = true
    const workspace = Object.assign(pageRow('workspace', -50, 700), {
      querySelector: (selector: string) => {
        if (selector.startsWith(PLUGINS_MOBILE_BAR)) return compact && viewingDetail ? back : null
        if (selector.startsWith(PLUGINS_SEARCH_HEADER)) return compact && !viewingDetail ? search : null
        if (selector.startsWith(PLUGINS_DETAIL)) return viewingDetail ? detail : null
        return list
      },
    })
    workspace.matches = selector => selector === PLUGINS_WORKSPACE
    const bar = Object.assign(pageRow('workspace bar', 40, 52.5), { nextElementSibling: workspace })
    bar.matches = selector => selector.includes(PLUGINS_BAR)
    const scroll = Object.assign(new FakeElement('scroll'), { querySelector: () => bar })
    scroll.matches = selector => selector.startsWith('[data-plugin-body],')
    scroll.closest = bar.closest = selector => scroll.matches(selector) ? scroll : null
    vi.spyOn(h.root, 'querySelectorAll').mockReturnValue([scroll, bar] as unknown as NodeListOf<Element>)
    vi.spyOn(h.root.defaultView!, 'getComputedStyle').mockReturnValue({
      getPropertyValue: () => '10px',
    } as unknown as CSSStyleDeclaration)
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(render.mock.lastCall![0].surfaces).toMatchObject([
      { kind: 'page-body', rect: { top: 102.5, width: 300 } },
      { kind: 'page-heading', element: bar, rect: { top: 40, height: 52.5, width: 300 } },
    ])
    expect(detail.style.setProperty).toHaveBeenLastCalledWith('--asuka-page-clip', '122.5px')
    expect(workspace.style.setProperty).not.toHaveBeenCalled()
    expect(list.style.setProperty).not.toHaveBeenCalled()

    const scrollPage = () => {
      h.documentListeners.get('scroll')![0]({ target: scroll } as unknown as Event)
      h.flush()
    }
    compact = true
    scrollPage()
    expect(detail.style.setProperty).toHaveBeenLastCalledWith('--asuka-page-clip', '171px')
    expect(back.style.setProperty).not.toHaveBeenCalled()
    viewingDetail = false
    scrollPage()
    expect(detail.style.removeProperty).toHaveBeenCalledWith('--asuka-page-clip')
    expect(list.style.setProperty).toHaveBeenLastCalledWith('--asuka-page-clip', '113px')
    expect(search.style.setProperty).not.toHaveBeenCalled()
    callbacks.lost?.()
    expect(list.style.removeProperty).toHaveBeenCalledWith('--asuka-page-clip')
    expect(bar.hasAttribute('data-asuka-liquid-surface')).toBe(false)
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
    expect(render.mock.lastCall![0].surfaces[0]).toMatchObject({ kind: 'session-panel', bevel: 24, opacity: 0.4, clip: { top: 80 } })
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

  it('keeps the Session inset through grid motion and the 1px probe handoff', () => {
    visualState()
    const h = makeHarness()
    const aside = new FakeElement('session')
    const chat = pageRow('chat', 40, 400)
    const probe = new FakeElement('probe')
    const scroll = new FakeElement('scroll')
    const frame = Object.assign(new FakeElement('frame'), {
      getAnimations: vi.fn<() => { transitionProperty: string }[]>(),
    })
    let width = 1
    probe.getBoundingClientRect = () => ({ width } as DOMRect)
    chat.setAttribute('data-session-panel-reserve', '')
    chat.matches = selector => selector === '[data-conversation-content]'
    scroll.matches = selector => selector === '[data-conversation-scroll]'
    chat.querySelector = selector => selector === '[data-session-panel-probe]' ? probe : null
    chat.closest = selector => selector.startsWith('[data-rightbar-collapsed]')
      && frame.hasAttribute('data-rightbar-collapsed') && !frame.hasAttribute('data-animating') ? frame : null
    aside.closest = selector => selector === '[data-conversation-content]' ? chat : null
    aside.setAttribute('data-session-panel', 'docked')
    vi.spyOn(h.root, 'querySelectorAll').mockImplementation(() => (aside.isConnected ? [aside] : []) as unknown as NodeListOf<Element>)
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(h.observe).toHaveBeenCalledWith(probe)
    expect(h.observeMutations).toHaveBeenCalledWith(h.body, expect.objectContaining({
      attributeFilter: expect.arrayContaining(['data-session-panel-reserve', 'data-session-panel-moving', 'data-rightbar-collapsed']),
    }))
    expect(chat.hasAttribute('data-asuka-docked-chat')).toBe(true)

    aside.isConnected = false
    width = 0
    h.resize(probe)
    h.flush()
    expect(chat.hasAttribute('data-asuka-docked-chat')).toBe(true)
    frame.setAttribute('data-rightbar-collapsed', '')
    frame.getAnimations.mockReturnValue([{ transitionProperty: 'grid-template-columns' }])
    h.resize(probe)
    h.flush()
    expect(chat.hasAttribute('data-asuka-docked-chat')).toBe(true)

    frame.getAnimations.mockReturnValue([])
    width = 1
    h.resize(probe)
    h.flush()
    expect(chat.hasAttribute('data-asuka-docked-chat')).toBe(true)
    width = 0.98
    h.resize(probe)
    h.flush()
    expect(chat.hasAttribute('data-asuka-docked-chat')).toBe(false)
    expect(h.unobserve).toHaveBeenCalledWith(probe)

    aside.isConnected = true
    h.mutate({ type: 'attributes', target: chat, attributeName: 'data-session-panel-reserve' })
    h.flush()
    expect(chat.hasAttribute('data-asuka-docked-chat')).toBe(true)
    chat.removeAttribute('data-session-panel-reserve')
    h.mutate({ type: 'attributes', target: chat, attributeName: 'data-session-panel-reserve' })
    h.flush()
    expect(chat.hasAttribute('data-asuka-docked-chat')).toBe(false)

    for (let i = 0; i < 5; i++) h.flush()
    expect(h.frames.size).toBe(0)
    h.mutate({ type: 'attributes', target: scroll, attributeName: 'data-session-panel-moving' })
    expect(h.frames.size).toBe(1)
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

  it('stops drawing a closing pane when native visibility hides it inside panel padding', () => {
    visualState()
    const h = makeHarness('rightbar')
    const style = vi.spyOn(h.root.defaultView!, 'getComputedStyle')
    const dispose = installLiquidGlass(h.root)
    h.flush()
    expect(h.element.getAttribute('data-asuka-liquid-surface')).toBe('webgl')
    const dockCell = Object.assign(new FakeElement('dock cell'), { getAnimations: () => [] })
    h.body.dispatch('transitionrun', { target: dockCell, propertyName: 'left' })
    h.flush()
    expect(render.mock.lastCall![0].surfaces).toHaveLength(1)
    style.mockReturnValue({ visibility: 'hidden' } as CSSStyleDeclaration)
    h.body.dispatch('transitionend', { target: dockCell, propertyName: 'left' })
    h.flush()
    expect(render.mock.lastCall![0].surfaces).toHaveLength(0)
    expect(h.element.hasAttribute('data-asuka-liquid-surface')).toBe(false)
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
