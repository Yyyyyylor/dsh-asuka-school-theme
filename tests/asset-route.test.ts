import { createServer, request as httpRequest } from 'node:http'
import { once } from 'node:events'
import type { ReadStream } from 'node:fs'
import { open } from 'node:fs/promises'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'
import { describe, expect, it, vi } from 'vitest'
import { PUBLIC_ASSETS, createAssetHandler } from '../src/index.js'
import { wallpaperAssetUrl } from '../src/shared/wallpapers.js'

vi.mock('node:fs/promises', async importOriginal => {
  const fs = await importOriginal<typeof import('node:fs/promises')>()
  return { ...fs, open: vi.fn(fs.open) }
})

const assetPath = join(process.cwd(), 'assets', 'public', 'asuka-after-class.webp')

describe('public wallpaper route', () => {
  it('publishes a distinct morning, noon, and night asset URL', () => {
    expect(PUBLIC_ASSETS).toHaveLength(3)
    expect(PUBLIC_ASSETS.map(asset => asset.name)).toEqual([
      'asuka-after-class.webp',
      'asuka-noon.webp',
      'asuka-tokyo3-night.webp',
    ])
    expect(wallpaperAssetUrl('morning')).toContain('asuka-after-class.webp')
    expect(wallpaperAssetUrl('noon')).toContain('asuka-noon.webp')
    expect(wallpaperAssetUrl('night')).toContain('asuka-tokyo3-night.webp')
  })

  it('serves only GET and HEAD, with a valid WebP response', async () => {
    const handler = createAssetHandler(assetPath, 'image/webp')
    const server = createServer((request, response) => {
      if (request.url === '/wallpaper') return handler(request, response)
      response.writeHead(404).end()
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const address = server.address()
    if (address === null || typeof address === 'string') throw new Error('server did not bind a TCP port')
    try {
      const get = await requestAsset(address.port, '/wallpaper')
      expect(get.status).toBe(200)
      expect(get.headers['content-type']).toBe('image/webp')
      expect(get.headers['x-content-type-options']).toBe('nosniff')
      expect(get.headers['cache-control']).toBe('public, max-age=31536000, immutable')
      expect(Number(get.headers['content-length'])).toBe(get.body.byteLength)
      expect(get.body.subarray(8, 12).toString()).toBe('WEBP')

      const headHandle = await open(assetPath)
      const createStream = vi.spyOn(headHandle, 'createReadStream')
      vi.mocked(open).mockClear().mockResolvedValueOnce(headHandle)
      const head = await requestAsset(address.port, '/wallpaper', 'HEAD')
      expect(head.status).toBe(200)
      expect(head.body.byteLength).toBe(0)
      expect(head.headers['content-length']).toBe(get.headers['content-length'])
      expect(open).toHaveBeenCalledTimes(1)
      expect(createStream).not.toHaveBeenCalled()
      expect(headHandle.fd).toBe(-1)

      const post = await requestAsset(address.port, '/wallpaper', 'POST')
      expect(post.status).toBe(405)
      expect(post.headers.allow).toBe('GET, HEAD')
      expect(open).toHaveBeenCalledTimes(1)
    } finally {
      server.close()
      await once(server, 'close')
    }
  })

  it('returns 404 when a fixed public asset is absent', async () => {
    const handler = createAssetHandler(join(process.cwd(), 'assets', 'public', 'missing.webp'), 'image/webp')
    const server = createServer(handler)
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const address = server.address()
    if (address === null || typeof address === 'string') throw new Error('server did not bind a TCP port')
    try {
      const response = await requestAsset(address.port, '/')
      expect(response.status).toBe(404)
      expect(response.headers['cache-control']).toBe('no-store')
    } finally {
      server.close()
      await once(server, 'close')
    }
  })

  it.each(['read error', 'client disconnect'])('closes the opened file after a mid-stream %s', async scenario => {
    const handle = await open(assetPath)
    const stream = new PassThrough()
    vi.spyOn(handle, 'createReadStream').mockReturnValue(stream as unknown as ReadStream)
    vi.mocked(open).mockClear().mockResolvedValueOnce(handle)
    const handler = createAssetHandler(assetPath, 'image/webp')
    const handled = Promise.withResolvers<void>()
    let writeHead: ReturnType<typeof vi.spyOn> | undefined
    const server = createServer((request, response) => {
      writeHead = vi.spyOn(response, 'writeHead')
      void handler(request, response).then(handled.resolve, handled.reject)
      stream.write('beginning of file')
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const address = server.address()
    if (address === null || typeof address === 'string') throw new Error('server did not bind a TCP port')
    try {
      const client = httpRequest({ hostname: '127.0.0.1', port: address.port })
      const received = once(client, 'response')
      client.end()
      const [response] = await received
      response.on('error', () => {})
      await once(response, 'data')
      if (scenario === 'read error') stream.destroy(new Error('mock file read failure'))
      else client.destroy()
      await handled.promise
      expect(stream.destroyed).toBe(true)
      expect(handle.fd).toBe(-1)
      expect(open).toHaveBeenCalledTimes(1)
      expect(writeHead).toHaveBeenCalledTimes(1)
    } finally {
      server.closeAllConnections()
      server.close()
      await once(server, 'close')
      await handle.close()
    }
  })
})

function requestAsset(port: number, path: string, method = 'GET'): Promise<{ status: number, headers: Record<string, string | string[] | undefined>, body: Buffer }> {
  return new Promise((resolve, reject) => {
    const request = httpRequest({ hostname: '127.0.0.1', port, path, method }, response => {
      const chunks: Buffer[] = []
      response.on('data', chunk => chunks.push(Buffer.from(chunk)))
      response.on('end', () => resolve({
        status: response.statusCode ?? 0,
        headers: response.headers,
        body: Buffer.concat(chunks),
      }))
    })
    request.once('error', reject)
    request.end()
  })
}
