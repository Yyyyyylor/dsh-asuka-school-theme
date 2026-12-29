// Installed by Playwright before DSH starts. Nothing here enters lib/client.js.
export function installProbe() {
  const events = []
  const record = name => events.push([Math.round(performance.now()), name])
  const listeners = new Set()
  const observers = new Set()
  const owned = () => /install(NarrowRightbarLayout|LiquidGlass|DockCloseMotion|CommandMenuToggleGuard)\b/.test(new Error().stack)
  for (const key of ['MutationObserver', 'ResizeObserver']) {
    window[key] = class extends window[key] {
      constructor(callback) {
        super(callback)
        if (owned()) observers.add(this)
      }
      disconnect() { observers.delete(this); super.disconnect() }
    }
  }
  for (const method of ['addEventListener', 'removeEventListener']) {
    const original = EventTarget.prototype[method]
    EventTarget.prototype[method] = function (type, fn, ...args) {
      if (this === document || this === window || this === document.body) {
        if (method === 'removeEventListener') listeners.delete(fn)
        else if (['onPointerMove', 'onClick', 'toggle', 'keydown', 'onVisibility', 'onResize'].includes(fn?.name) && owned()) listeners.add(fn)
      }
      return original.call(this, type, fn, ...args)
    }
  }
  const isGlass = canvas => canvas.id === 'asuka-school-liquid-canvas'
  const getContext = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (kind, options) {
    const context = getContext.call(this, kind, options)
    if (kind === 'webgl' && isGlass(this)) record(context ? 'context' : 'context unavailable')
    return context
  }
  const decode = HTMLImageElement.prototype.decode
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    ...src,
    set(url) {
      if (String(url).includes('/asuka-school/assets/')) {
        this.addEventListener('error', () => record('image error'), { once: true })
      }
      src.set.call(this, url)
    },
  })
  HTMLImageElement.prototype.decode = function () {
    if (!this.src.includes('/asuka-school/assets/')) return decode.call(this)
    record('decode')
    return decode.call(this).then(() => record('decoded'), error => { record('decode rejected'); throw error })
  }
  const gl = window.WebGLRenderingContext?.prototype
  const drawn = new WeakSet()
  for (const name of ['compileShader', 'linkProgram', 'createTexture', 'checkFramebufferStatus', 'drawArrays']) {
    if (!gl) break
    const original = gl[name]
    gl[name] = function (...args) {
      const result = original.apply(this, args)
      if (isGlass(this.canvas) && !drawn.has(this)) {
        record(name === 'checkFramebufferStatus' ? `${name}=${result}` : name)
        if (name === 'drawArrays') drawn.add(this)
      }
      return result
    }
  }
  new MutationObserver(records => {
    for (const { target, attributeName } of records) {
      if (target === document.body) record(`${attributeName}=${target.getAttribute(attributeName)}`)
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-asuka-school-theme', 'data-asuka-liquid-engine'] })
  window.glassProbe = () => ({
    events, listeners: listeners.size, observers: observers.size, hidden: document.hidden,
    canvases: document.querySelectorAll('#asuka-school-liquid-canvas').length,
    theme: document.body?.dataset.asukaSchoolTheme, scene: document.body?.dataset.asukaSchoolScene,
    engine: document.body?.dataset.asukaLiquidEngine,
    images: performance.getEntriesByType('resource').filter(r => r.name.includes('/asuka-school/assets/'))
      .map(r => [new URL(r.name).pathname, Math.round(r.startTime), Math.round(r.responseEnd)]),
  })
}
