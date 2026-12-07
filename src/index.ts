import { constants } from 'node:fs'
import { open, type FileHandle } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'
import type { ServerResponse } from 'node:http'
import {
  AsukaThemeSettingsSchema,
} from './settings.js'
import { WALLPAPER_ASSET_NAMES, WALLPAPER_ROUTE_PREFIX } from './shared/wallpapers.js'

export const name = 'dsh-asuka-school-theme'
export const inject = ['settings', 'webServer']
// DSH projects volatile Config fields into the entry's live form.
export const Config = AsukaThemeSettingsSchema.volatile()

export const ASSET_ROUTE_PREFIX = WALLPAPER_ROUTE_PREFIX
const ASSET_CACHE_CONTROL = 'public, max-age=31536000, immutable'

export const PUBLIC_ASSETS = Object.freeze([
  { name: WALLPAPER_ASSET_NAMES.morning, contentType: 'image/webp' },
  { name: WALLPAPER_ASSET_NAMES.noon, contentType: 'image/webp' },
  { name: WALLPAPER_ASSET_NAMES.night, contentType: 'image/webp' },
] as const)

/** Expose the custom settings page and immutable, fixed-name image routes. */
export function apply(ctx: Context): void {
  ctx.effect(() => ctx.settings.configure({ auto: false }), 'asuka-school-theme: custom settings')

  for (const asset of PUBLIC_ASSETS) {
    const filePath = fileURLToPath(new URL(`../assets/public/${asset.name}`, import.meta.url))
    ctx.effect(() => ctx.webServer.register({
      kind: 'exact',
      path: `${ASSET_ROUTE_PREFIX}/${asset.name}`,
      auth: 'anonymous',
      handler: createAssetHandler(filePath, asset.contentType),
    }), `asuka-school-theme: asset ${asset.name}`)
  }
}

/**
 * Build a read-only HTTP handler for one package-owned asset. The request path
 * never reaches filesystem resolution, so traversal is impossible by design.
 */
export function createAssetHandler(filePath: string, contentType: string) {
  return async (request: { method?: string }, response: ServerResponse): Promise<void> => {
    if (response.destroyed || response.writableEnded) return
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' })
      response.end()
      return
    }

    let asset: FileHandle | undefined
    try {
      // Open once; validate and stream the same object. Nonblocking open avoids
      // waiting on an unexpected non-regular file before we can reject it.
      asset = await open(filePath, constants.O_RDONLY | constants.O_NONBLOCK)
      if (response.destroyed || response.writableEnded) return
      const metadata = await asset.stat()
      if (response.destroyed || response.writableEnded) return
      if (!metadata.isFile()) {
        respondNotFound(response)
        return
      }

      response.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': metadata.size,
        'Cache-Control': ASSET_CACHE_CONTROL,
        'X-Content-Type-Options': 'nosniff',
      })
      if (request.method === 'HEAD' || metadata.size === 0) {
        response.end()
        return
      }
      await pipeline(asset.createReadStream({ end: metadata.size - 1 }), response)
    } catch {
      if (response.destroyed || response.writableEnded) return
      // Once headers are committed there is no second HTTP response. Pipeline
      // closes the stream on error or disconnect; terminate any partial body.
      if (response.headersSent) response.destroy()
      else respondNotFound(response)
    } finally {
      // Also covers HEAD, invalid metadata and disconnects while opening.
      await asset?.close().catch(() => undefined)
    }
  }
}

function respondNotFound(response: ServerResponse): void {
  response.writeHead(404, { 'Cache-Control': 'no-store' })
  response.end()
}
