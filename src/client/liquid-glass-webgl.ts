import { BLUR_FRAGMENT_SHADER, GLASS_FRAGMENT_SHADER, MAX_RIPPLES_PER_SURFACE, QUAD_VERTEX_SHADER, WALLPAPER_FRAGMENT_SHADER } from './liquid-glass-shaders.js'
import type { SurfaceGeometry } from './liquid-glass-surfaces.js'
import { coverTransform, parseMaskStop, surfaceOptics } from './liquid-glass-surfaces.js'
import type { WallpaperVisualState } from './wallpaper/optics-state.js'

interface ProgramBundle {
  program: WebGLProgram
  position: number
  uniforms: Record<string, WebGLUniformLocation | null>
}

interface TextureFrame {
  image?: HTMLImageElement
  opticsKey: string
  blurPx: number
  width: number
  height: number
  source?: WebGLTexture
  processed?: WebGLTexture
  scratch?: WebGLTexture
  framebuffer?: WebGLFramebuffer
  scratchFramebuffer?: WebGLFramebuffer
}

export interface GlassPointerState {
  x: number
  y: number
  active: boolean
  element?: HTMLElement
}

export interface GlassRippleState {
  x: number
  y: number
  startedAt: number
}

export interface GlassRenderOptions {
  surfaces: readonly SurfaceGeometry[]
  wallpaper: WallpaperVisualState
  palette: WallpaperVisualState['period']
  now: number
  crossfade: number
  pointer?: GlassPointerState
  ripples: ReadonlyMap<HTMLElement, readonly GlassRippleState[]>
  decorativeDetails: boolean
  baseColor: [number, number, number]
}

export interface LiquidGlassWebGL {
  readonly canvas: HTMLCanvasElement
  readonly lost: boolean
  readonly ready: boolean
  render(options: GlassRenderOptions): void
  rebuildWallpaper(state: WallpaperVisualState): void
  destroy(loseContext?: boolean): void
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)
  if (shader === null) throw new Error('Unable to allocate liquid-glass shader')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? 'Unknown shader compilation failure'
    gl.deleteShader(shader)
    throw new Error(message)
  }
  return shader
}

function createProgram(gl: WebGLRenderingContext, fragment: string, uniforms: readonly string[]): ProgramBundle {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, QUAD_VERTEX_SHADER)
  let pixel: WebGLShader | undefined
  let program: WebGLProgram | null = null
  try {
    pixel = compileShader(gl, gl.FRAGMENT_SHADER, fragment)
    program = gl.createProgram()
    if (program === null) throw new Error('Unable to allocate liquid-glass program')
    gl.attachShader(program, vertex)
    gl.attachShader(program, pixel)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? 'Unknown liquid-glass program link failure')
    }
    const linked = program
    return {
      program,
      position: gl.getAttribLocation(program, 'aPosition'),
      uniforms: Object.fromEntries(uniforms.map(name => [name, gl.getUniformLocation(linked, name)])),
    }
  } catch (error) {
    if (program) gl.deleteProgram(program)
    throw error
  } finally {
    gl.deleteShader(vertex)
    if (pixel) gl.deleteShader(pixel)
  }
}

function allocateTexture(gl: WebGLRenderingContext, width: number, height: number): WebGLTexture {
  const texture = gl.createTexture()
  if (texture === null) throw new Error('Unable to allocate liquid-glass texture')
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  return texture
}

function attachFramebuffer(gl: WebGLRenderingContext, texture: WebGLTexture): WebGLFramebuffer {
  const framebuffer = gl.createFramebuffer()
  if (framebuffer === null) throw new Error('Unable to allocate liquid-glass framebuffer')
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(framebuffer)
    throw new Error('Liquid-glass framebuffer is incomplete')
  }
  return framebuffer
}

function deleteFrame(gl: WebGLRenderingContext, frame: TextureFrame): void {
  if (frame.source) gl.deleteTexture(frame.source)
  if (frame.processed) gl.deleteTexture(frame.processed)
  if (frame.scratch) gl.deleteTexture(frame.scratch)
  if (frame.framebuffer) gl.deleteFramebuffer(frame.framebuffer)
  if (frame.scratchFramebuffer) gl.deleteFramebuffer(frame.scratchFramebuffer)
  frame.source = undefined
  frame.processed = undefined
  frame.scratch = undefined
  frame.framebuffer = undefined
  frame.scratchFramebuffer = undefined
}

function filterParameters(period: WallpaperVisualState['period']): [number, number, number, number] {
  if (period === 'morning') return [0.86, 0.9, 0.96, 0.14]
  if (period === 'noon') return [0.72, 0.88, 0.96, 0]
  return [0.94, 0.9, 1.02, 0]
}

function wallpaperOpticsKey(state: WallpaperVisualState, width: number, height: number, dpr: number): string {
  const profile = state.profile
  return [state.period, profile.maskStart, profile.maskMiddle, profile.maskEnd, profile.filter, state.blurPx, width, height, dpr].join(':')
}

export function createLiquidGlassWebGL(root: Document, onContextLost: () => void, onContextRestored: () => void): LiquidGlassWebGL | undefined {
  const view = root.defaultView
  if (!view || !root.body) return
  const canvas = root.createElement('canvas')
  canvas.id = 'asuka-school-liquid-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;contain:strict;'
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
  })
  if (gl === null) return

  const quad = gl.createBuffer()
  if (quad === null) return
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)

  let wallpaperProgram: ProgramBundle | undefined
  let blurProgram: ProgramBundle | undefined
  let glassProgram: ProgramBundle
  try {
    wallpaperProgram = createProgram(gl, WALLPAPER_FRAGMENT_SHADER, [
      'uImage', 'uViewport', 'uImageSize', 'uCover', 'uMaskStart', 'uMaskMiddle', 'uMaskEnd', 'uFilter',
    ])
    blurProgram = createProgram(gl, BLUR_FRAGMENT_SHADER, ['uTexture', 'uTexel', 'uDirection', 'uSpread'])
    glassProgram = createProgram(gl, GLASS_FRAGMENT_SHADER, [
      'uCurrent', 'uPrevious', 'uViewport', 'uRect', 'uRadius', 'uBevel', 'uTint', 'uBaseColor', 'uWallpaperOpacity', 'uSurfaceOpacity',
      'uLiveBackdrop', 'uCrossfade', 'uLight', 'uLightActive', 'uRipples[0]', 'uInnerEdge', 'uDetailSpecScale', 'uDetailFilmScale',
    ])
  } catch {
    if (blurProgram) gl.deleteProgram(blurProgram.program)
    if (wallpaperProgram) gl.deleteProgram(wallpaperProgram.program)
    gl.deleteBuffer(quad)
    return
  }

  // Mount canvas only after WebGL buffer and shaders succeed so failures never
  // mutate document.body or re-trigger the structural MutationObserver.
  const wallpaperRoot = root.getElementById('asuka-school-wallpaper-root')
  if (wallpaperRoot?.parentElement) wallpaperRoot.insertAdjacentElement('afterend', canvas)
  else root.body.prepend(canvas)

  let current: TextureFrame = { blurPx: -1, width: 0, height: 0, opticsKey: '' }
  let previous: TextureFrame = { blurPx: -1, width: 0, height: 0, opticsKey: '' }
  let lost = false
  let destroyed = false
  let lastState: WallpaperVisualState | undefined
  let composerHost: HTMLElement | undefined
  let composerPaint: CanvasRenderingContext2D | undefined

  const clearComposer = () => {
    composerPaint?.canvas.remove()
    composerPaint = undefined
    composerHost = undefined
  }

  const presentComposer = (surface: SurfaceGeometry, width: number, height: number) => {
    if (surface.element !== composerHost) {
      clearComposer()
      const layer = root.createElement('canvas')
      layer.setAttribute('data-asuka-composer-paint', '')
      layer.setAttribute('aria-hidden', 'true')
      composerPaint = layer.getContext('2d') ?? undefined
      if (!composerPaint) throw new Error('Unable to present active composer glass')
      composerHost = surface.element
      composerHost.prepend(layer)
    }
    const paint = composerPaint!
    const layer = paint.canvas
    const { left, top, width: cssWidth, height: cssHeight } = surface.rect
    // Match the drawing buffer's actual X/Y scale after device-pixel rounding.
    const scaleX = width / view.innerWidth
    const scaleY = height / view.innerHeight
    const targetWidth = Math.ceil(cssWidth * scaleX)
    const targetHeight = Math.ceil(cssHeight * scaleY)
    if (layer.width !== targetWidth) layer.width = targetWidth
    if (layer.height !== targetHeight) layer.height = targetHeight
    paint.globalCompositeOperation = 'copy'
    paint.drawImage(canvas, left * scaleX, top * scaleY, cssWidth * scaleX, cssHeight * scaleY, 0, 0, targetWidth, targetHeight)
  }

  const useProgram = (bundle: ProgramBundle) => {
    gl.useProgram(bundle.program)
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.enableVertexAttribArray(bundle.position)
    gl.vertexAttribPointer(bundle.position, 2, gl.FLOAT, false, 0, 0)
  }

  const resizeCanvas = () => {
    const dpr = Math.min(view.devicePixelRatio || 1, 1.5)
    const width = Math.max(1, Math.round(view.innerWidth * dpr))
    const height = Math.max(1, Math.round(view.innerHeight * dpr))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      current.blurPx = -1
      previous.blurPx = -1
    }
    return { width, height, dpr }
  }

  const uploadSource = (frame: TextureFrame, image: HTMLImageElement) => {
    if (frame.source) gl.deleteTexture(frame.source)
    frame.source = gl.createTexture() ?? undefined
    if (!frame.source) throw new Error('Unable to allocate wallpaper source texture')
    gl.bindTexture(gl.TEXTURE_2D, frame.source)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    // Keep row 0 at uv.y = 0 so top-down viewport coordinates sample right-side-up.
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    frame.image = image
  }

  const ensureTargets = (frame: TextureFrame, width: number, height: number) => {
    if (frame.width === width && frame.height === height && frame.processed && frame.scratch && frame.framebuffer && frame.scratchFramebuffer) return
    if (frame.processed) gl.deleteTexture(frame.processed)
    if (frame.scratch) gl.deleteTexture(frame.scratch)
    if (frame.framebuffer) gl.deleteFramebuffer(frame.framebuffer)
    if (frame.scratchFramebuffer) gl.deleteFramebuffer(frame.scratchFramebuffer)
    frame.processed = allocateTexture(gl, width, height)
    frame.scratch = allocateTexture(gl, width, height)
    frame.framebuffer = attachFramebuffer(gl, frame.processed)
    frame.scratchFramebuffer = attachFramebuffer(gl, frame.scratch)
    frame.width = width
    frame.height = height
    frame.blurPx = -1
  }

  const preprocess = (frame: TextureFrame, image: HTMLImageElement | undefined, state: WallpaperVisualState) => {
    if (!image) return
    const { width, height, dpr } = resizeCanvas()
    ensureTargets(frame, width, height)
    const imageChanged = frame.image !== image
    if (imageChanged) uploadSource(frame, image)
    const opticsKey = wallpaperOpticsKey(state, width, height, dpr)
    if (!imageChanged && frame.opticsKey === opticsKey) return

    useProgram(wallpaperProgram)
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame.framebuffer!)
    gl.viewport(0, 0, width, height)
    gl.disable(gl.SCISSOR_TEST)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, frame.source!)
    gl.uniform1i(wallpaperProgram.uniforms.uImage, 0)
    gl.uniform2f(wallpaperProgram.uniforms.uViewport, view.innerWidth, view.innerHeight)
    gl.uniform2f(wallpaperProgram.uniforms.uImageSize, image.naturalWidth || image.width, image.naturalHeight || image.height)
    const cover = coverTransform(image.naturalWidth || image.width, image.naturalHeight || image.height, view.innerWidth, view.innerHeight)
    gl.uniform4f(wallpaperProgram.uniforms.uCover, cover.offsetX, cover.offsetY, cover.width, cover.height)
    const start = parseMaskStop(state.profile.maskStart)
    const middle = parseMaskStop(state.profile.maskMiddle)
    const end = parseMaskStop(state.profile.maskEnd)
    gl.uniform4fv(wallpaperProgram.uniforms.uMaskStart, start)
    gl.uniform4fv(wallpaperProgram.uniforms.uMaskMiddle, middle)
    gl.uniform4fv(wallpaperProgram.uniforms.uMaskEnd, end)
    gl.uniform4fv(wallpaperProgram.uniforms.uFilter, filterParameters(state.period))
    gl.drawArrays(gl.TRIANGLES, 0, 6)

    if (state.blurPx > 0) {
      useProgram(blurProgram)
      gl.uniform1i(blurProgram.uniforms.uTexture, 0)
      gl.uniform2f(blurProgram.uniforms.uTexel, 1 / width, 1 / height)
      const scaledBlur = state.blurPx * dpr
      const passes = scaledBlur <= 6 ? 1 : scaledBlur <= 14 ? 2 : 3
      for (let pass = 0; pass < passes; pass += 1) {
        const spread = Math.max(0.6, (scaledBlur / (passes * 2.2)) * (1 + pass * 0.45))
        gl.uniform1f(blurProgram.uniforms.uSpread, spread)
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame.scratchFramebuffer!)
        gl.bindTexture(gl.TEXTURE_2D, frame.processed!)
        gl.uniform2f(blurProgram.uniforms.uDirection, 1, 0)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame.framebuffer!)
        gl.bindTexture(gl.TEXTURE_2D, frame.scratch!)
        gl.uniform2f(blurProgram.uniforms.uDirection, 0, 1)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
      }
    }
    frame.blurPx = state.blurPx
    frame.opticsKey = opticsKey
  }

  const rebuildWallpaper = (state: WallpaperVisualState) => {
    if (destroyed || lost || !state.enabled) return
    lastState = state
    preprocess(current, state.currentImage, state)
    preprocess(previous, state.previousImage ?? state.currentImage, {
      ...state,
      period: state.previousPeriod ?? state.period,
      profile: state.previousProfile ?? state.profile,
    })
  }

  const fallbackTexture = () => current.processed ?? previous.processed

  const waveData = new Float32Array(MAX_RIPPLES_PER_SURFACE * 4)
  const render = (options: GlassRenderOptions) => {
    if (destroyed || lost || !options.wallpaper.enabled || !options.wallpaper.currentImage) return
    lastState = options.wallpaper
    rebuildWallpaper(options.wallpaper)
    const primary = fallbackTexture()
    if (!primary) return
    const secondary = previous.processed ?? primary
    const { width, height } = resizeCanvas()
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, width, height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.enable(gl.SCISSOR_TEST)
    useProgram(glassProgram)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, primary)
    gl.uniform1i(glassProgram.uniforms.uCurrent, 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, secondary)
    gl.uniform1i(glassProgram.uniforms.uPrevious, 1)
    gl.uniform2f(glassProgram.uniforms.uViewport, view.innerWidth, view.innerHeight)
    gl.uniform3fv(glassProgram.uniforms.uBaseColor, options.baseColor)
    gl.uniform1f(glassProgram.uniforms.uWallpaperOpacity, options.wallpaper.opacity)
    gl.uniform1f(glassProgram.uniforms.uCrossfade, options.crossfade)
    gl.uniform2f(glassProgram.uniforms.uLight, options.pointer?.x ?? 0, options.pointer?.y ?? 0)

    const shadowPad = 20
    const scaleX = width / view.innerWidth
    const scaleY = height / view.innerHeight
    const drawSurface = (surface: SurfaceGeometry) => {
      const scissorLeft = Math.max(surface.clip.left, surface.rect.left - (surface.innerEdge === -1 ? 0 : shadowPad))
      const scissorTop = Math.max(surface.clip.top, surface.rect.top - shadowPad)
      const scissorRight = Math.min(surface.clip.right, surface.rect.right + (surface.innerEdge === 1 ? 0 : shadowPad))
      const scissorBottom = Math.min(surface.clip.bottom, surface.rect.bottom + shadowPad)
      if (scissorRight <= scissorLeft || scissorBottom <= scissorTop) return
      // Round both sides of the shared boundary to the same device pixel.
      const scissorX = Math.round(scissorLeft * scaleX)
      const scissorY = Math.round(height - scissorBottom * scaleY)
      const scissorW = Math.round(scissorRight * scaleX) - scissorX
      const scissorH = Math.round(height - scissorTop * scaleY) - scissorY
      gl.scissor(scissorX, scissorY, scissorW, scissorH)
      const lightHere = Boolean(options.pointer?.active && (!options.pointer.element || options.pointer.element === surface.element))
      gl.uniform1f(glassProgram.uniforms.uLightActive, lightHere ? 1 : 0)
      gl.uniform4f(glassProgram.uniforms.uRect, surface.rect.left, surface.rect.top, surface.rect.width, surface.rect.height)
      gl.uniform1f(glassProgram.uniforms.uRadius, surface.radius)
      gl.uniform1f(glassProgram.uniforms.uBevel, surface.bevel)
      gl.uniform1f(glassProgram.uniforms.uInnerEdge, surface.innerEdge)
      gl.uniform1f(glassProgram.uniforms.uSurfaceOpacity, surface.opacity ?? 1)
      gl.uniform1f(glassProgram.uniforms.uLiveBackdrop, surface.kind === 'active-composer' ? 1 : 0)
      const optics = surfaceOptics(surface.kind, options.palette, options.wallpaper.opacity, options.decorativeDetails, options.wallpaper.period)
      gl.uniform1f(glassProgram.uniforms.uDetailSpecScale, optics.spec)
      gl.uniform1f(glassProgram.uniforms.uDetailFilmScale, optics.film)
      gl.uniform4fv(glassProgram.uniforms.uTint, optics.tint)
      const waves = options.ripples.get(surface.element)
      for (let i = 0; i < MAX_RIPPLES_PER_SURFACE; i++) {
        const wave = waves?.[i]
        const offset = i * 4
        waveData[offset + 2] = wave ? Math.max(0, (options.now - wave.startedAt) / 1000) : -1
        if (!wave) continue
        waveData[offset] = wave.x
        waveData[offset + 1] = wave.y
        waveData[offset + 3] = options.decorativeDetails ? 6 : 3.5
      }
      gl.uniform4fv(glassProgram.uniforms['uRipples[0]'], waveData)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    // The sticky composer is visually in front of the scrolling transcript.
    // Use the same shader and textures, but present its patch in the card's
    // own layer, where the refracted wallpaper can actually occlude chat text.
    const composer = options.surfaces.find(surface => surface.kind === 'active-composer')
    if (composer) {
      drawSurface(composer)
      presentComposer(composer, width, height)
      gl.disable(gl.SCISSOR_TEST)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.SCISSOR_TEST)
    } else {
      clearComposer()
    }
    for (const surface of options.surfaces) {
      if (surface !== composer) drawSurface(surface)
    }
    gl.disable(gl.SCISSOR_TEST)
  }

  const handleLost = (event: Event) => {
    event.preventDefault()
    lost = true
    clearComposer()
    onContextLost()
  }
  const handleRestored = () => onContextRestored()
  canvas.addEventListener('webglcontextlost', handleLost)
  canvas.addEventListener('webglcontextrestored', handleRestored)

  const destroy = (loseContext = false) => {
    if (destroyed) return
    destroyed = true
    clearComposer()
    canvas.removeEventListener('webglcontextlost', handleLost)
    canvas.removeEventListener('webglcontextrestored', handleRestored)
    // Loss already invalidated these handles. A restored context is a new
    // generation and must never receive deletes for the retired renderer.
    if (!lost && !gl.isContextLost()) {
      deleteFrame(gl, current)
      deleteFrame(gl, previous)
      gl.deleteBuffer(quad)
      gl.deleteProgram(wallpaperProgram.program)
      gl.deleteProgram(blurProgram.program)
      gl.deleteProgram(glassProgram.program)
      if (loseContext) gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
    canvas.remove()
  }

  return {
    canvas,
    get lost() { return lost },
    get ready() { return !destroyed && !lost && current.processed !== undefined },
    render,
    rebuildWallpaper,
    destroy,
  }
}
