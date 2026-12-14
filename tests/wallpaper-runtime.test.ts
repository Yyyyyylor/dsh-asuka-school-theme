import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAsukaThemeController } from '../src/client/controller.js'
import { applyWallpaper, clearWallpaper } from '../src/client/wallpaper/runtime.js'
import { readWallpaperVisualState, subscribeWallpaperVisualState } from '../src/client/wallpaper/optics-state.js'
import type { AsukaThemeSettings, WallpaperPeriod } from '../src/shared/settings.js'

vi.mock('../src/client/presentation.js', () => ({
  applyAsukaPresentation: vi.fn(),
  clearAsukaPresentation: vi.fn(),
}))

class FakeStyle {
  readonly values = new Map<string, string>()
  setProperty(name: string, value: string) { this.values.set(name, value) }
  getPropertyValue(name: string) { return this.values.get(name) ?? '' }
}

class FakeElement {
  id = ''
  className = ''
  dataset: Record<string, string> = {}
  style = new FakeStyle()
  parentElement: FakeElement | null = null
  children: FakeElement[] = []
  attributes = new Map<string, string>()
  get isConnected(): boolean { return this === fakeDocument.body || this.parentElement?.isConnected === true }
  append(child: FakeElement) { child.parentElement = this; this.children.push(child) }
  prepend(child: FakeElement) { child.parentElement = this; this.children.unshift(child) }
  setAttribute(name: string, value: string) { this.attributes.set(name, value) }
  removeAttribute(name: string) { this.attributes.delete(name) }
  replaceChildren() { for (const child of this.children) child.parentElement = null; this.children = [] }
  remove() {
    if (this.parentElement === null) return
    this.parentElement.children = this.parentElement.children.filter(child => child !== this)
    this.parentElement = null
  }
  getElementsByClassName(className: string): FakeElement[] {
    return this.children.flatMap(child => [
      ...(child.className.split(/\s+/).includes(className) ? [child] : []),
      ...child.getElementsByClassName(className),
    ])
  }
}

let fakeDocument: { body: FakeElement, visibilityState: string, createElement: () => FakeElement, getElementById: (id: string) => FakeElement | null }
let imageInstances: FakeImage[]
let rafCallbacks: Map<number, FrameRequestCallback>
let nextRaf: number
let idleCallback: (() => void) | undefined

class FakeImage {
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  src = ''
  decode = vi.fn<() => Promise<void>>(() => Promise.resolve())
  constructor() { imageInstances.push(this) }
}

const settings = (wallpaperPeriod: AsukaThemeSettings['wallpaperPeriod'] = 'auto'): AsukaThemeSettings => ({
  mode: 'after-class',
  wallpaperEnabled: true,
  wallpaperPeriod,
  wallpaperOpacity: 0.2,
  wallpaperBlurPx: 0,
  decorativeDetails: true,
  reduceMotion: false,
})

function findById(root: FakeElement, id: string): FakeElement | null {
  if (root.id === id) return root
  for (const child of root.children) {
    const match = findById(child, id)
    if (match !== null) return match
  }
  return null
}

function drainFrames(): void {
  while (rafCallbacks.size > 0) {
    const batch = [...rafCallbacks.values()]
    rafCallbacks.clear()
    for (const callback of batch) callback(0)
  }
}

async function settle(): Promise<void> {
  for (let index = 0; index < 8; index += 1) await Promise.resolve()
}

function activeImage(): string {
  const root = fakeDocument.getElementById('asuka-school-wallpaper-root')!
  const active = root.children.find(layer => layer.dataset.active === 'true')
  return active?.style.getPropertyValue('--asuka-wallpaper-image') ?? ''
}

describe('wallpaper runtime', () => {
  beforeEach(() => {
    imageInstances = []
    rafCallbacks = new Map()
    nextRaf = 1
    idleCallback = undefined
    const body = new FakeElement()
    fakeDocument = {
      body,
      visibilityState: 'visible',
      createElement: () => new FakeElement(),
      getElementById: id => findById(body, id),
    }
    vi.stubGlobal('document', fakeDocument)
    vi.stubGlobal('window', {
      requestIdleCallback: (callback: () => void) => { idleCallback = callback; return 1 },
      cancelIdleCallback: () => { idleCallback = undefined },
    })
    vi.stubGlobal('navigator', { connection: { saveData: false, effectiveType: '4g' } })
    vi.stubGlobal('Image', FakeImage)
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      const handle = nextRaf++
      rafCallbacks.set(handle, callback)
      return handle
    })
    vi.stubGlobal('cancelAnimationFrame', (handle: number) => { rafCallbacks.delete(handle) })
    clearWallpaper()
  })

  afterEach(() => {
    clearWallpaper()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('commits after onload even when decode rejects', async () => {
    applyWallpaper(settings('morning'), 'morning')
    expect(imageInstances).toHaveLength(1)
    imageInstances[0].decode.mockRejectedValueOnce(new Error('decoder cache race'))
    imageInstances[0].onload?.()
    await settle()
    drainFrames()

    expect(activeImage()).toContain('asuka-after-class.webp')
  })

  it('publishes the committed decoded image and visual parameters without another decode', async () => {
    applyWallpaper(settings('noon'), 'noon')
    const decoded = imageInstances[0]
    decoded.onload?.()
    await settle()
    drainFrames()

    const state = readWallpaperVisualState()
    expect(state).toMatchObject({ enabled: true, period: 'noon', opacity: 0.2, blurPx: 0, transitionDurationMs: 560 })
    expect(state?.currentImage).toBe(decoded)
    expect(state?.profile.maskStart).toContain('224, 228, 224')
    const subscriber = vi.fn()
    const unsubscribe = subscribeWallpaperVisualState(subscriber)
    expect(subscriber).toHaveBeenCalledWith(state)
    unsubscribe()
    expect(imageInstances).toHaveLength(1)
  })

  it('starts the glass crossfade on the layer commit frame even when the document clock lags', async () => {
    applyWallpaper(settings('morning'), 'morning')
    imageInstances[0].onload?.()
    await settle()
    drainFrames()

    vi.stubGlobal('performance', { now: () => 4500 })
    applyWallpaper(settings('noon'), 'noon')
    imageInstances[1].onload?.()
    await settle()
    for (const time of [984, 1000]) {
      const callbacks = [...rafCallbacks.values()]
      rafCallbacks.clear()
      for (const callback of callbacks) callback(time)
    }
    expect(readWallpaperVisualState()).toMatchObject({
      previousPeriod: 'morning', period: 'noon', transitionStartedAt: 1000, transitionDurationMs: 560,
    })
  })

  it('ignores a stale image completion during a rapid scene switch', async () => {
    applyWallpaper(settings('morning'), 'morning')
    const morning = imageInstances[0]
    applyWallpaper(settings('noon'), 'noon')
    const noon = imageInstances[1]

    morning.onerror?.()
    await settle()
    drainFrames()
    expect(imageInstances).toHaveLength(2)
    expect(activeImage()).toBe('')

    noon.onload?.()
    await settle()
    drainFrames()
    expect(activeImage()).toContain('asuka-noon.webp')
  })

  it('does not let a late re-enable frame revive wallpaper after disable', async () => {
    applyWallpaper(settings('morning'), 'morning')
    imageInstances[0].onload?.()
    await settle()
    drainFrames()

    applyWallpaper({ ...settings('morning'), mode: 'off' }, 'morning')
    applyWallpaper(settings('morning'), 'morning')
    expect(rafCallbacks.size).toBe(1)

    applyWallpaper({ ...settings('morning'), mode: 'off' }, 'morning')
    drainFrames()

    const root = fakeDocument.getElementById('asuka-school-wallpaper-root')!
    expect(root.dataset.enabled).toBe('false')
    expect(root.children.some(layer => layer.dataset.active === 'true')).toBe(true)
  })

  it('reuses decoded images when revisiting a preset without another decode', async () => {
    applyWallpaper(settings('morning'), 'morning')
    imageInstances[0].onload?.()
    await settle()
    drainFrames()

    applyWallpaper(settings('noon'), 'noon')
    imageInstances[1].onload?.()
    await settle()
    drainFrames()

    applyWallpaper(settings('morning'), 'morning')
    await settle()
    drainFrames()
    expect(imageInstances).toHaveLength(2)
    expect(imageInstances[0].decode).toHaveBeenCalledTimes(1)
    expect(activeImage()).toContain('asuka-after-class.webp')
  })

  it('shares an in-flight decode across A/B/A clicks and ignores B completion', async () => {
    applyWallpaper(settings('morning'), 'morning')
    const morning = imageInstances[0]
    applyWallpaper(settings('noon'), 'noon')
    const noon = imageInstances[1]
    applyWallpaper(settings('morning'), 'morning')
    expect(imageInstances).toHaveLength(2)

    morning.onload?.()
    await settle()
    drainFrames()
    expect(activeImage()).toContain('asuka-after-class.webp')
    noon.onload?.()
    await settle()
    drainFrames()
    expect(activeImage()).toContain('asuka-after-class.webp')
  })

  it('releases the image cache on disposal without letting old I/O retry or evict the new request', async () => {
    applyWallpaper(settings('morning'), 'morning')
    const oldImage = imageInstances[0]
    clearWallpaper()
    expect(fakeDocument.getElementById('asuka-school-wallpaper-root')).toBeNull()

    applyWallpaper(settings('morning'), 'morning')
    const currentImage = imageInstances[1]
    oldImage.onerror?.()
    await settle()
    drainFrames()
    expect(imageInstances).toHaveLength(2)
    expect(activeImage()).toBe('')

    applyWallpaper(settings('noon'), 'noon')
    applyWallpaper(settings('morning'), 'morning')
    expect(imageInstances).toHaveLength(3)
    currentImage.onload?.()
    await settle()
    drainFrames()
    expect(activeImage()).toContain('asuka-after-class.webp')
  })

  it('does not recreate a failed image after disable or disposal', async () => {
    applyWallpaper(settings('morning'), 'morning')
    applyWallpaper({ ...settings('morning'), wallpaperEnabled: false }, 'morning')
    imageInstances[0].onerror?.()
    await settle()
    expect(imageInstances).toHaveLength(1)

    applyWallpaper(settings('morning'), 'morning')
    clearWallpaper()
    imageInstances[1].onerror?.()
    await settle()
    expect(imageInstances).toHaveLength(2)
    expect(fakeDocument.getElementById('asuka-school-wallpaper-root')).toBeNull()
  })

  it('reloads formally after a failed preload instead of reusing false', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    applyWallpaper(settings('auto'), 'morning')
    imageInstances[0].onload?.()
    await settle()
    drainFrames()

    expect(activeImage()).toContain('asuka-after-class.webp')
    expect(vi.getTimerCount()).toBe(1)
    vi.runOnlyPendingTimers()
    expect(idleCallback).toBeTypeOf('function')
    idleCallback?.()
    expect(imageInstances).toHaveLength(2)
    const failedPreload = imageInstances[1]
    expect(failedPreload.src).toContain('asuka-noon.webp')
    failedPreload.onerror?.()
    await settle()

    applyWallpaper(settings('auto'), 'noon')
    await settle()
    expect(imageInstances).toHaveLength(3)
    expect(imageInstances[2].src).toContain('asuka-noon.webp')
    imageInstances[2].onload?.()
    await settle()
    drainFrames()

    expect(activeImage()).toContain('asuka-noon.webp')
  })

  it('keeps the old layer after two load failures and retries the same selected scene on click', async () => {
    let value = settings('morning')
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, writable: true, revision: 1 }),
      subscribe: () => () => {},
      mutate: async () => { value = settings('noon'); return true },
    }
    const syncView = vi.fn()
    const controller = createAsukaThemeController({ settings: scope as never, syncView })
    imageInstances[0].onload?.()
    await settle()
    drainFrames()

    const root = fakeDocument.getElementById('asuka-school-wallpaper-root')!
    expect(root.dataset.enabled).toBe('true')
    expect(activeImage()).toContain('asuka-after-class.webp')

    controller.setScene('noon')
    controller.setScene('noon')
    expect(imageInstances).toHaveLength(2)
    imageInstances[1].onerror?.()
    await settle()
    expect(imageInstances).toHaveLength(3)
    imageInstances[2].onerror?.()
    await settle()
    drainFrames()

    expect(root.dataset.enabled).toBe('true')
    expect(activeImage()).toContain('asuka-after-class.webp')
    expect(root.children.some(layer => layer.dataset.active === 'true'
      && layer.style.getPropertyValue('--asuka-wallpaper-image').includes('asuka-noon.webp'))).toBe(false)

    expect(syncView).toHaveBeenLastCalledWith(expect.objectContaining({ scene: 'noon' }))
    controller.setScene('noon')
    expect(imageInstances).toHaveLength(4)
    expect(imageInstances[3].src).toContain('asuka-noon.webp')
    imageInstances[3].onload?.()
    await settle()
    drainFrames()
    expect(activeImage()).toContain('asuka-noon.webp')
    controller.dispose()
  })

  it('keeps a first-load root disabled when both image attempts fail', async () => {
    applyWallpaper(settings('morning'), 'morning')
    imageInstances[0].onerror?.()
    await settle()
    imageInstances[1].onerror?.()
    await settle()
    drainFrames()

    const root = fakeDocument.getElementById('asuka-school-wallpaper-root')!
    expect(root.dataset.enabled).toBe('false')
    expect(root.children.some(layer => layer.dataset.active === 'true')).toBe(false)
  })

  it('uses the latest fixed policy when the same scene is still pending', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    applyWallpaper(settings('auto'), 'morning')
    applyWallpaper(settings('morning'), 'morning')
    imageInstances[0].onload?.()
    await settle()
    drainFrames()

    await vi.advanceTimersByTimeAsync(1000)
    expect(imageInstances).toHaveLength(1)
    expect(idleCallback).toBeUndefined()
  })

  it('invalidates a queued idle preload when fixed mode cannot cancel it', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    vi.stubGlobal('window', {
      requestIdleCallback: (callback: () => void) => { idleCallback = callback; return 1 },
    })
    applyWallpaper(settings('auto'), 'morning')
    imageInstances[0].onload?.()
    await settle()
    drainFrames()
    await vi.advanceTimersByTimeAsync(620)
    expect(idleCallback).toBeTypeOf('function')

    applyWallpaper(settings('morning'), 'morning')
    idleCallback?.()
    await settle()

    expect(imageInstances).toHaveLength(1)
  })

  it('does not preload when a fixed period is selected', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const fixed: WallpaperPeriod = 'morning'
    applyWallpaper(settings(fixed), fixed)
    imageInstances[0].onload?.()
    await settle()
    drainFrames()
    await vi.advanceTimersByTimeAsync(1000)
    expect(imageInstances).toHaveLength(1)
  })
})
