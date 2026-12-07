import { describe, expect, it, vi } from 'vitest'
import { createLensMap, glassHighlight, installLiquidGlass } from '../src/client/liquid-glass.js'

function referenceLensMap(width: number, height: number, radius: number) {
  const ratio = Math.min(1, 512 / Math.max(width, height))
  const w = Math.max(2, Math.round(width * ratio))
  const h = Math.max(2, Math.round(height * ratio))
  const r = Math.max(1, Math.min(radius, width / 2, height / 2))
  const rim = Math.min(18, Math.max(6, r * 0.85), Math.min(width, height) / 3)
  const pixels = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = (x + 0.5) * width / w - width / 2
      const py = (y + 0.5) * height / h - height / 2
      const qx = Math.abs(px) - (width / 2 - r)
      const qy = Math.abs(py) - (height / 2 - r)
      const ax = Math.max(qx, 0), ay = Math.max(qy, 0)
      const length = Math.hypot(ax, ay)
      const distance = r - (length + Math.min(Math.max(qx, qy), 0))
      let nx = 0, ny = 0
      if (length > 0) { nx = ax / length; ny = ay / length }
      else if (qx > qy) nx = 1
      else ny = 1
      const t = Math.max(0, Math.min(1, distance / rim))
      const bend = distance >= 0 && distance < rim ? Math.sin(Math.PI * t) * 0.48 : 0
      const offset = (y * w + x) * 4
      pixels[offset] = Math.round(127.5 - Math.sign(px) * nx * bend * 255)
      pixels[offset + 1] = Math.round(127.5 - Math.sign(py) * ny * bend * 255)
      pixels[offset + 2] = 128
      pixels[offset + 3] = 255
    }
  }
  return { width: w, height: h, pixels, scale: rim * 1.65 }
}

function sample(map: ReturnType<typeof createLensMap>, x: number, y: number) {
  const index = (y * map.width + x) * 4
  return [...map.pixels.slice(index, index + 4)]
}

describe('rounded background lens', () => {
  it('limits pointer reflection to the nearby rim and keeps a large center quiet', () => {
    expect(glassHighlight(400, 200, 200, 100)).toEqual({ x: 50, y: 50, strength: 0 })
    const edge = glassHighlight(400, 200, 4, 100)
    const shoulder = glassHighlight(400, 200, 32, 100)
    expect(edge.strength).toBeGreaterThan(shoulder.strength)
    expect(edge.strength).toBeLessThanOrEqual(0.6)
    expect(glassHighlight(400, 200, -20, 300)).toEqual({ x: 0, y: 100, strength: 0.6 })
    expect(glassHighlight(0, 0, 0, 0)).toEqual({ x: 0, y: 0, strength: 0 })
  })
  it('keeps the center neutral and bends opposite edges inward without disturbing the tangent', () => {
    const map = createLensMap(200, 100, 16)
    expect(sample(map, 100, 50)).toEqual([128, 128, 128, 255])
    const left = sample(map, 7, 50), right = sample(map, 192, 50)
    const top = sample(map, 100, 7), bottom = sample(map, 100, 92)
    expect(left[0]).toBeGreaterThan(200)
    expect(right[0]).toBeLessThan(55)
    expect(left[1]).toBe(128)
    expect(top[1]).toBeGreaterThan(200)
    expect(bottom[1]).toBeLessThan(55)
    expect(top[0]).toBe(128)
    // The shoulder returns smoothly to an undisturbed reading center.
    expect(sample(map, 30, 50)).toEqual([128, 128, 128, 255])
  })

  it('follows the corner normal and leaves pixels outside the rounded lens neutral', () => {
    const map = createLensMap(200, 100, 16)
    const corner = sample(map, 8, 8)
    expect(corner[0]).toBeGreaterThan(128)
    expect(corner[1]).toBeGreaterThan(128)
    expect(corner[0]).toBe(corner[1])
    expect(sample(map, 0, 0)).toEqual([128, 128, 128, 255])
  })

  it('bounds raster memory on large panes while retaining a narrow rail and physical displacement scale', () => {
    const large = createLensMap(3840, 2160, 16)
    expect(large.width).toBe(512)
    expect(large.height).toBe(288)
    expect(large.pixels.length).toBeLessThanOrEqual(512 * 512 * 4)
    expect(large.scale).toBeCloseTo(createLensMap(200, 100, 16).scale)
    const rail = createLensMap(48, 800, 16)
    expect(rail.width).toBeGreaterThan(2)
    expect(sample(rail, Math.floor(rail.width / 2), 256).slice(0, 2)).toEqual([128, 128])
  })

  it('matches the full-grid reference byte-for-byte across panel, rail, corner and pill geometries', () => {
    const cases: Array<[number, number, number]> = [
      [2, 2, 1],
      [16, 16, 8],
      [48, 800, 16],
      [200, 100, 16],
      [200, 100, 32],
      [200, 100, 50],
      [340, 800, 16],
      [628, 880, 16],
      [760, 48, 16],
      [760, 120, 24],
      [1024, 52, 16],
      [1440, 900, 20],
      [3840, 2160, 16],
      [113, 77, 29],
    ]
    for (const [width, height, radius] of cases) {
      const actual = createLensMap(width, height, radius)
      const expected = referenceLensMap(width, height, radius)
      expect(actual.width).toBe(expected.width)
      expect(actual.height).toBe(expected.height)
      expect(actual.scale).toBe(expected.scale)
      expect(Buffer.compare(Buffer.from(actual.pixels), Buffer.from(expected.pixels))).toBe(0)
    }
  })

  it('reuses exact decoded maps across A/B/A resizes and deduplicates concurrent identical surfaces', async () => {
    let resizeCallback: (() => void) | undefined
    let appearanceCallback: (() => void) | undefined
    const createNode = (tag: string) => {
      const attrs = new Map<string, string>()
      const props = new Map<string, { value: string, priority: string }>()
      const children: unknown[] = []
      const node = {
        tagName: tag,
        id: '',
        isConnected: true,
        offsetWidth: 600,
        offsetHeight: 52,
        dataset: {} as Record<string, string>,
        style: {
          cssText: '',
          setProperty(name: string, value: string, priority = '') { props.set(name, { value, priority }) },
          getPropertyValue(name: string) { return props.get(name)?.value ?? '' },
          getPropertyPriority(name: string) { return props.get(name)?.priority ?? '' },
          removeProperty(name: string) { props.delete(name) },
        },
        setAttribute(name: string, value: string) { attrs.set(name, value) },
        getAttribute(name: string) { return attrs.get(name) ?? null },
        hasAttribute(name: string) { return attrs.has(name) },
        removeAttribute(name: string) { attrs.delete(name) },
        append(...items: unknown[]) { children.push(...items) },
        replaceChildren(...items: unknown[]) { children.splice(0, children.length, ...items) },
        remove() {},
        closest() { return null },
        matches() { return false },
        children,
      }
      return node
    }

    const body = createNode('body')
    body.setAttribute('data-asuka-school-theme', 'light')
    const header = createNode('header')
    const paneA = createNode('div')
    const paneB = createNode('div')
    header.offsetWidth = 720
    header.offsetHeight = 48
    paneA.offsetWidth = 300
    paneA.offsetHeight = 600
    paneB.offsetWidth = 300
    paneB.offsetHeight = 600
    const surfaces = [header, paneA, paneB]

    let dataUrlSeq = 0
    const toDataURL = vi.fn(() => `data:image/png;base64,map-${++dataUrlSeq}`)
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({
        createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: vi.fn(),
      }),
      toDataURL,
    }
    const decode = vi.fn(async () => {})
    class FakeImage {
      src = ''
      decode = decode
    }
    let scheduled: (() => void) | undefined
    const view = {
      navigator: { userAgent: 'Chrome/140.0.0.0' },
      CSS: { supports: () => true },
      devicePixelRatio: 1,
      Image: FakeImage,
      Element: class {},
      HTMLElement: class {},
      ResizeObserver: class {
        constructor(cb: () => void) { resizeCallback = cb }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
      MutationObserver: class {
        constructor(cb: () => void) { appearanceCallback = cb }
        observe() {}
        disconnect() {}
      },
      matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
      getComputedStyle: () => ({ borderTopLeftRadius: '16px' }),
      setTimeout: (fn: () => void) => { scheduled = fn; return 1 },
      clearTimeout: () => { scheduled = undefined },
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => {},
      addEventListener() {},
      removeEventListener() {},
    }
    const root = {
      defaultView: view,
      body,
      hidden: false,
      createElement: (tag: string) => tag === 'canvas' ? canvas : createNode(tag),
      createElementNS: (_ns: string, tag: string) => createNode(tag),
      querySelectorAll: () => surfaces,
      addEventListener() {},
      removeEventListener() {},
    } as unknown as Document

    const dispose = installLiquidGlass(root)
    await Promise.resolve()
    await Promise.resolve()
    // Initial sync: header (720x48) + paneA & paneB (shared 300x600) => 2 PNG encodes, 2 decodes, 3 independent filters.
    expect(toDataURL).toHaveBeenCalledTimes(2)
    expect(decode).toHaveBeenCalledTimes(2)
    expect(paneA.style.getPropertyValue('--asuka-liquid-filter')).not.toBe(paneB.style.getPropertyValue('--asuka-liquid-filter'))
    expect(header.getAttribute('data-asuka-liquid-glass')).toBe('true')

    // Resize header A -> B (720 -> 500): 1 new PNG encode & decode.
    header.offsetWidth = 500
    resizeCallback?.()
    scheduled?.()
    await Promise.resolve()
    await Promise.resolve()
    expect(toDataURL).toHaveBeenCalledTimes(3)
    expect(decode).toHaveBeenCalledTimes(3)

    // Resize header B -> A (500 -> 720): exact cache hit => 0 new encodes or decodes.
    header.offsetWidth = 720
    resizeCallback?.()
    scheduled?.()
    await Promise.resolve()
    await Promise.resolve()
    expect(toDataURL).toHaveBeenCalledTimes(3)
    expect(decode).toHaveBeenCalledTimes(3)
    expect(header.getAttribute('data-asuka-liquid-glass')).toBe('true')

    // Turning theme off clears cached maps; turning back on regenerates.
    body.removeAttribute('data-asuka-school-theme')
    appearanceCallback?.()
    body.setAttribute('data-asuka-school-theme', 'light')
    appearanceCallback?.()
    scheduled?.()
    await Promise.resolve()
    await Promise.resolve()
    expect(toDataURL).toHaveBeenCalledTimes(5)

    // A deferred decode from before Off -> On must not repopulate the cache.
    let resolveDeferred!: () => void
    decode.mockImplementationOnce(() => new Promise<void>(resolve => { resolveDeferred = resolve }))
    header.offsetWidth = 640
    resizeCallback?.()
    scheduled?.()
    expect(toDataURL).toHaveBeenCalledTimes(6)
    body.removeAttribute('data-asuka-school-theme')
    appearanceCallback?.()
    body.setAttribute('data-asuka-school-theme', 'light')
    appearanceCallback?.()
    resolveDeferred()
    await Promise.resolve()
    await Promise.resolve()
    // Re-enabling after Off must compute fresh maps (640x48 + 300x600 => +2), not reuse the stale deferred 640x48 decode.
    scheduled?.()
    await Promise.resolve()
    await Promise.resolve()
    expect(toDataURL).toHaveBeenCalledTimes(8)

    dispose()
  })

  it('does not touch a document without the required backdrop engine', () => {
    expect(installLiquidGlass({ defaultView: null } as Document)).toBeTypeOf('function')
    const root = { defaultView: { ResizeObserver: class {}, MutationObserver: class {}, navigator: { userAgent: 'Firefox/140' } } }
    expect(() => installLiquidGlass(root as unknown as Document)()).not.toThrow()
  })
})
