import { createGlassGPU, type GlassGPU } from './liquid-glass-gpu.js'

const SVG_NS = 'http://www.w3.org/2000/svg'
const SURFACES = [
  '[data-composer-card]',
  "[data-slot='sidebar'] > *",
  'header:has(> [data-conversation-header-leading])',
  "[data-sidebar-right-panel] [data-dockkit-host='dock'] > [data-dockkit-pane]",
  '[data-sidebar-right-panel] [data-dockkit-empty]',
  "[data-menu-material='translucent']",
  "div[role='presentation']:has(> [aria-hidden='true'] + [role='dialog'][aria-modal='true']) > [role='dialog'][aria-modal='true']",
].join(',')

/** A rounded-rectangle lens: neutral center, smooth inward sampling at its rim.
 * R/G encode signed displacement; no noise, copied wallpaper or animated map. */
export function createLensMap(width: number, height: number, radius: number): {
  width: number, height: number, pixels: Uint8ClampedArray, scale: number
} {
  const ratio = Math.min(1, 512 / Math.max(width, height))
  const w = Math.max(2, Math.round(width * ratio))
  const h = Math.max(2, Math.round(height * ratio))
  const r = Math.max(1, Math.min(radius, width / 2, height / 2))
  const rim = Math.min(18, Math.max(6, r * 0.85), Math.min(width, height) / 3)
  const pixels = new Uint8ClampedArray(w * h * 4)
  // Fill neutral [128, 128, 128, 255] once, then evaluate only the rim band.
  pixels[0] = 128
  pixels[1] = 128
  pixels[2] = 128
  pixels[3] = 255
  new Uint32Array(pixels.buffer, pixels.byteOffset, w * h).fill(new Uint32Array(pixels.buffer, pixels.byteOffset, 1)[0]!)
  const halfW = width / 2
  const halfH = height / 2
  const innerX = halfW - r
  const innerY = halfH - r
  // Any pixel strictly inside halfW - max(r, rim) and halfH - max(r, rim) has
  // qx <= 0, qy <= 0 and distance >= rim, so its displacement is guaranteed 0.
  const margin = Math.max(r, rim)
  const skipXStart = halfW > margin ? Math.ceil((margin / width) * w) + 1 : w
  const skipXEnd = halfW > margin ? Math.floor(((width - margin) / width) * w) - 1 : -1
  const skipYStart = halfH > margin ? Math.ceil((margin / height) * h) + 1 : h
  const skipYEnd = halfH > margin ? Math.floor(((height - margin) / height) * h) - 1 : -1
  const hasInterior = skipXStart <= skipXEnd && skipYStart <= skipYEnd
  const paintRow = (y: number, xStart: number, xEnd: number, py: number, qy: number, ay: number) => {
    for (let x = xStart; x < xEnd; x++) {
      const px = (x + 0.5) * width / w - halfW
      const qx = Math.abs(px) - innerX
      const ax = Math.max(qx, 0)
      const length = Math.hypot(ax, ay)
      const distance = r - (length + Math.min(Math.max(qx, qy), 0))
      if (distance < 0 || distance >= rim) continue
      let nx = 0, ny = 0
      if (length > 0) { nx = ax / length; ny = ay / length }
      else if (qx > qy) nx = 1
      else ny = 1
      // A curved shoulder, peaking just inside the edge and fading to a flat
      // center. Keep outside pixels neutral to avoid colored clipping fringes.
      const t = Math.max(0, Math.min(1, distance / rim))
      const bend = Math.sin(Math.PI * t) * 0.48
      const offset = (y * w + x) * 4
      pixels[offset] = Math.round(127.5 - Math.sign(px) * nx * bend * 255)
      pixels[offset + 1] = Math.round(127.5 - Math.sign(py) * ny * bend * 255)
    }
  }
  for (let y = 0; y < h; y++) {
    const py = (y + 0.5) * height / h - halfH
    const qy = Math.abs(py) - innerY
    const ay = Math.max(qy, 0)
    if (hasInterior && y >= skipYStart && y <= skipYEnd) {
      paintRow(y, 0, skipXStart, py, qy, ay)
      paintRow(y, skipXEnd + 1, w, py, qy, ay)
    } else {
      paintRow(y, 0, w, py, qy, ay)
    }
  }
  return { width: w, height: h, pixels, scale: rim * 1.65 }
}

interface Lens {
  filter: SVGFilterElement
  size: string
  ready: boolean
  property: string
  priority: string
  attribute: string | null
  renderer: string | null
}

interface DecodedMap {
  href: string
  scale: number
}

const MAX_MAP_CACHE = 24

/** Local reflection fades with distance from the rim; the center stays quiet. */
export function glassHighlight(width: number, height: number, x: number, y: number) {
  const px = Math.max(0, Math.min(width, x)), py = Math.max(0, Math.min(height, y))
  const distance = Math.min(px, py, width - px, height - py)
  return { x: width > 0 ? px / width * 100 : 0, y: height > 0 ? py / height * 100 : 0,
    strength: width > 0 && height > 0 ? 0.6 * Math.max(0, 1 - distance / 64) ** 2 : 0 }
}

/** Chromium's same-document SVG backdrop path is an enhancement. Other engines,
 * missing canvas/observers and map failures retain the existing frosted glass.
 * This is Web refraction of the page, not an OS/native Liquid Glass material. */
export function installLiquidGlass(root: Document = document): () => void {
  const view = root.defaultView
  if (!view || !view.ResizeObserver || !view.MutationObserver
    || !/\b(?:Chrome|Chromium|Edg)\//.test(view.navigator.userAgent)
    || !view.CSS?.supports('backdrop-filter', 'url("#asuka-lens-probe")')) return () => {}
  const canvas = root.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  const engineAttribute = root.body.getAttribute('data-asuka-liquid-engine')
  root.body.setAttribute('data-asuka-liquid-engine', 'true')
  const svg = root.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.cssText = 'position:absolute;pointer-events:none;overflow:hidden'
  const defs = root.createElementNS(SVG_NS, 'defs')
  svg.append(defs)
  root.body.append(svg)
  const lenses = new Map<HTMLElement, Lens>()
  const mapCache = new Map<string, DecodedMap>()
  const inFlightMaps = new Map<string, Promise<DecodedMap | undefined>>()
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)')
  let sequence = 0, timer = 0, frame = 0, disposed = false
  let gpu: GlassGPU | undefined
  let gpuState: 'idle' | 'pending' | 'ready' | 'fallback' = 'idle'
  let gpuEpoch = 0
  let cacheEpoch = 0
  let light: HTMLElement | undefined
  let pointer: { element: HTMLElement, x: number, y: number } | undefined
  const active = () => root.body.hasAttribute('data-asuka-school-theme')
  const motion = () => active() && !reduced.matches && root.body.dataset.asukaSchoolReduceMotion !== 'true'
  const invalidate = () => { for (const lens of lenses.values()) lens.size = '' }
  const clearGPUMaps = () => {
    for (const key of mapCache.keys()) if (key.startsWith('gpu:')) mapCache.delete(key)
    for (const key of inFlightMaps.keys()) if (key.startsWith('gpu:')) inFlightMaps.delete(key)
  }
  const clearAllMaps = () => {
    cacheEpoch++
    mapCache.clear()
    inFlightMaps.clear()
  }
  const touchMap = (key: string, value: DecodedMap) => {
    mapCache.delete(key)
    mapCache.set(key, value)
    if (mapCache.size > MAX_MAP_CACHE) {
      const oldest = mapCache.keys().next().value
      if (oldest !== undefined) mapCache.delete(oldest)
    }
  }
  const stopGPU = () => {
    gpuEpoch++
    clearGPUMaps()
    gpu?.dispose()
    gpu = undefined
    gpuState = 'idle'
  }
  const failGPU = () => {
    stopGPU()
    gpuState = 'fallback'
    invalidate()
    if (!disposed) sync()
  }
  const startGPU = () => {
    if (gpuState !== 'idle' || root.hidden) return
    gpuState = 'pending'
    const epoch = gpuEpoch
    void createGlassGPU(root, () => { if (epoch === gpuEpoch) failGPU() }).then(renderer => {
      if (disposed || !active() || epoch !== gpuEpoch) { renderer?.dispose(); return }
      gpu = renderer
      gpuState = renderer ? 'ready' : 'fallback'
      if (renderer) { invalidate(); sync() }
    })
  }
  const clearLight = () => {
    // Keep the last location while the reflection fades, rather than flying
    // back to the default corner. Coordinates are removed on release/reset.
    light?.style.removeProperty('--asuka-liquid-pointer-strength')
    light = undefined
    pointer = undefined
    if (frame) view.cancelAnimationFrame(frame)
    frame = 0
  }
  const resetLight = () => {
    clearLight()
    for (const element of lenses.keys()) {
      element.style.removeProperty('--asuka-liquid-pointer-x')
      element.style.removeProperty('--asuka-liquid-pointer-y')
      element.style.removeProperty('--asuka-liquid-pointer-strength')
    }
  }
  const release = (element: HTMLElement, lens: Lens) => {
    resize.unobserve(element)
    lens.filter.remove()
    if (lens.attribute === null) element.removeAttribute('data-asuka-liquid-glass')
    else element.setAttribute('data-asuka-liquid-glass', lens.attribute)
    if (lens.renderer === null) element.removeAttribute('data-asuka-liquid-renderer')
    else element.setAttribute('data-asuka-liquid-renderer', lens.renderer)
    if (lens.property) element.style.setProperty('--asuka-liquid-filter', lens.property, lens.priority)
    else element.style.removeProperty('--asuka-liquid-filter')
    if (light === element) clearLight()
    element.style.removeProperty('--asuka-liquid-pointer-x')
    element.style.removeProperty('--asuka-liquid-pointer-y')
    element.style.removeProperty('--asuka-liquid-pointer-strength')
    lenses.delete(element)
  }
  const primitive = (name: string, attributes: Record<string, string>) => {
    const node = root.createElementNS(SVG_NS, name)
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value)
    return node
  }
  const loadDecodedMap = (
    cacheKey: string,
    width: number,
    height: number,
    radius: number,
    dpr: number,
    renderer: GlassGPU | undefined,
    epoch: number,
  ): Promise<DecodedMap | undefined> => {
    const existing = inFlightMaps.get(cacheKey)
    if (existing) return existing
    const cacheGen = cacheEpoch
    const task = (async (): Promise<DecodedMap | undefined> => {
      let href: string, scale: number
      if (renderer) {
        const map = await renderer.render(width, height, radius, dpr)
        href = map.href
        scale = map.scale
      } else {
        const map = createLensMap(width, height, radius)
        canvas.width = map.width
        canvas.height = map.height
        const data = context.createImageData(map.width, map.height)
        data.data.set(map.pixels)
        context.putImageData(data, 0, 0)
        href = canvas.toDataURL()
        scale = map.scale
      }
      // Verify that this document can actually decode the data image (including
      // its CSP) before caching or enabling an SVG filter that depends on it.
      const image = new view.Image()
      image.src = href
      try {
        await image.decode()
      } catch {
        return undefined
      }
      const decoded: DecodedMap = { href, scale }
      if (cacheGen === cacheEpoch && !disposed && !root.hidden && active() && (!renderer || epoch === gpuEpoch)) {
        touchMap(cacheKey, decoded)
      }
      return decoded
    })()
    inFlightMaps.set(cacheKey, task)
    const cleanup = () => {
      if (inFlightMaps.get(cacheKey) === task) inFlightMaps.delete(cacheKey)
    }
    task.then(cleanup, cleanup)
    return task
  }
  const update = async (element: HTMLElement, lens: Lens) => {
    // Layout dimensions stay stable through Settings/menu entrance transforms.
    const width = element.offsetWidth, height = element.offsetHeight
    if (width < 2 || height < 2 || element.closest('[hidden]')) {
      element.removeAttribute('data-asuka-liquid-glass')
      return
    }
    const radius = Number.parseFloat(view.getComputedStyle(element).borderTopLeftRadius) || 16
    const epoch = gpuEpoch
    const renderer = gpu
    const dpr = view.devicePixelRatio || 1
    const strength = renderer ? (root.body.dataset.asukaSchoolDetails === 'false' ? '0.04' : '0.14') : ''
    const size = `${width}:${height}:${radius}:${dpr}:${epoch}:${strength}`
    if (lens.size === size) {
      if (lens.ready && !element.hasAttribute('data-asuka-liquid-glass')) element.setAttribute('data-asuka-liquid-glass', 'true')
      return
    }
    lens.size = size
    const cacheKey = renderer ? `gpu:${epoch}:${width}:${height}:${radius}:${dpr}` : `cpu:${width}:${height}:${radius}`
    // Keep the previous decoded map/material visible while its replacement
    // is prepared. Only initial activation needs the frosted fallback.
    try {
      const cached = mapCache.get(cacheKey)
      let decoded: DecodedMap | undefined
      if (cached) {
        touchMap(cacheKey, cached)
        decoded = cached
      } else {
        decoded = await loadDecodedMap(cacheKey, width, height, radius, dpr, renderer, epoch)
      }
      if (!decoded || disposed || root.hidden || !active() || epoch !== gpuEpoch || lenses.get(element) !== lens || lens.size !== size) return
      const { href, scale } = decoded
      // feImage defaults to the filter region. The browser stretches the
      // decoded map during room motion without per-frame SVG attribute writes.
      const parts: SVGElement[] = [primitive('feImage', { href, preserveAspectRatio: 'none', result: 'lens' })]
      const displace = (result: string, scale: number) => primitive('feDisplacementMap', {
        in: 'SourceGraphic', in2: 'lens', scale: String(scale), xChannelSelector: 'R', yChannelSelector: 'G', result,
      })
      parts.push(displace('refracted', scale))
      // Restrained optical dispersion only on compact controls. Large reading
      // and navigation panes use a single displacement pass.
      if (width * height < 220_000 && element.matches('[data-composer-card], [data-menu-material], header')) {
        parts.push(
          primitive('feColorMatrix', { in: 'refracted', type: 'matrix', values: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', result: 'green' }),
          displace('red-offset', scale + 0.8),
          primitive('feColorMatrix', { in: 'red-offset', type: 'matrix', values: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', result: 'red' }),
          displace('blue-offset', scale - 0.8),
          primitive('feColorMatrix', { in: 'blue-offset', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', result: 'blue' }),
          primitive('feComposite', { in: 'green', in2: 'red', operator: 'arithmetic', k2: '1', k3: '1', result: 'red-green' }),
          primitive('feComposite', { in: 'red-green', in2: 'blue', operator: 'arithmetic', k2: '1', k3: '1' }),
        )
      }
      if (renderer) {
        // B stores GPU Fresnel/specular/caustic light; R/G still displace the
        // browser's actual backdrop. No page pixels are read into JavaScript.
        parts[parts.length - 1]!.setAttribute('result', 'optical-background')
        parts.push(primitive('feColorMatrix', { in: 'lens', type: 'matrix',
          values: `0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 ${strength} 0 0`, result: 'optical-light' }),
        primitive('feBlend', { in: 'optical-light', in2: 'optical-background', mode: 'screen' }))
      }
      lens.filter.replaceChildren(...parts)
      lens.ready = true
      element.style.setProperty('--asuka-liquid-filter', `url("#${lens.filter.id}")`)
      element.setAttribute('data-asuka-liquid-glass', 'true')
      element.setAttribute('data-asuka-liquid-renderer', renderer ? 'webgpu' : 'svg')
    } catch {
      if (root.hidden) { lens.size = ''; return }
      if (renderer && !disposed && epoch === gpuEpoch) failGPU()
      // A failed replacement retains the last decoded map. Initial failures
      // retain the frosted material without exposing an incomplete SVG filter.
    }
  }
  const sync = (geometry = true) => {
    if (geometry) {
      if (timer) view.clearTimeout(timer)
      timer = 0
    }
    if (disposed) return
    if (!active()) {
      clearAllMaps()
      if (gpuState !== 'idle') stopGPU()
    } else startGPU()
    if (root.hidden) return
    if (!motion()) resetLight()
    const found = active() ? new Set(root.querySelectorAll<HTMLElement>(SURFACES)) : new Set<HTMLElement>()
    for (const [element, lens] of lenses) if (!found.has(element)) release(element, lens)
    for (const element of found) {
      let lens = lenses.get(element)
      if (!lens) {
        if (lenses.size >= 12) continue
        const filter = root.createElementNS(SVG_NS, 'filter')
        filter.id = `asuka-liquid-lens-${++sequence}`
        filter.setAttribute('filterUnits', 'objectBoundingBox')
        filter.setAttribute('primitiveUnits', 'userSpaceOnUse')
        filter.setAttribute('x', '0')
        filter.setAttribute('y', '0')
        filter.setAttribute('width', '1')
        filter.setAttribute('height', '1')
        filter.setAttribute('color-interpolation-filters', 'sRGB')
        defs.append(filter)
        lens = { filter, size: '', ready: false, property: element.style.getPropertyValue('--asuka-liquid-filter'),
          priority: element.style.getPropertyPriority('--asuka-liquid-filter'), attribute: element.getAttribute('data-asuka-liquid-glass'),
          renderer: element.getAttribute('data-asuka-liquid-renderer') }
        lenses.set(element, lens)
        resize.observe(element)
      }
      if (geometry || !lens.ready) void update(element, lens)
    }
  }
  const schedule = () => {
    if (timer) view.clearTimeout(timer)
    timer = view.setTimeout(sync, 100)
  }
  const resize = new view.ResizeObserver(schedule)
  const tree = new view.MutationObserver(records => {
    // Ignore streamed text and our own SVG primitives. Discover only structural
    // surface additions/removals, rather than rescanning the page per token.
    const changed = [...lenses.keys()].some(element => !element.isConnected)
      || records.some(record => [...record.addedNodes].some(node => node instanceof view.HTMLElement
        && (node.matches(SURFACES) || node.querySelector(SURFACES))))
    // MutationObserver runs before paint: new popups must not spend 100ms in
    // a different material. Existing resizing maps keep their own debounce.
    if (changed) sync(false)
  })
  tree.observe(root.body, { childList: true, subtree: true })
  const appearance = new view.MutationObserver(() => {
    if (!active()) {
      clearAllMaps()
      for (const [element, lens] of lenses) release(element, lens)
    }
    if (!active() && gpuState !== 'idle') stopGPU()
    // Scene and motion markers do not change the optical raster. Recheck the
    // dimensions, radius and detail strength without discarding a valid map.
    if (!motion()) resetLight()
    schedule()
  })
  appearance.observe(root.body, { attributes: true, attributeFilter: ['data-asuka-school-theme', 'data-asuka-school-scene', 'data-asuka-school-reduce-motion', 'data-asuka-school-details'] })
  const visibility = () => {
    if (root.hidden) { resetLight(); if (timer) view.clearTimeout(timer); timer = 0 }
    else { invalidate(); sync() }
  }
  root.addEventListener('visibilitychange', visibility)
  view.addEventListener('resize', schedule)
  const move = (event: PointerEvent) => {
    if (!motion() || event.pointerType === 'touch') { clearLight(); return }
    const element = event.target instanceof view.Element ? event.target.closest<HTMLElement>(SURFACES) : null
    if (!element || !lenses.has(element)) { clearLight(); return }
    if (light !== element) { clearLight(); light = element }
    pointer = { element, x: event.clientX, y: event.clientY }
    if (frame) return
    frame = view.requestAnimationFrame(() => {
      frame = 0
      if (!pointer || !motion()) return
      const { element, x, y } = pointer
      const rect = element.getBoundingClientRect()
      const highlight = glassHighlight(rect.width, rect.height, x - rect.left, y - rect.top)
      element.style.setProperty('--asuka-liquid-pointer-x', `${highlight.x.toFixed(1)}%`)
      element.style.setProperty('--asuka-liquid-pointer-y', `${highlight.y.toFixed(1)}%`)
      element.style.setProperty('--asuka-liquid-pointer-strength', highlight.strength.toFixed(3))
    })
  }
  root.addEventListener('pointermove', move, { passive: true })
  root.addEventListener('pointerleave', clearLight)
  reduced.addEventListener('change', resetLight)
  sync()
  return () => {
    disposed = true
    clearAllMaps()
    stopGPU()
    if (timer) view.clearTimeout(timer)
    resetLight()
    tree.disconnect()
    appearance.disconnect()
    resize.disconnect()
    for (const [element, lens] of lenses) release(element, lens)
    svg.remove()
    if (engineAttribute === null) root.body.removeAttribute('data-asuka-liquid-engine')
    else root.body.setAttribute('data-asuka-liquid-engine', engineAttribute)
    root.removeEventListener('pointermove', move)
    root.removeEventListener('pointerleave', clearLight)
    reduced.removeEventListener('change', resetLight)
    root.removeEventListener('visibilitychange', visibility)
    view.removeEventListener('resize', schedule)
  }
}
