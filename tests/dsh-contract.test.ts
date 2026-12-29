import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import { get } from 'node:http'
import { Context, resolveConfig } from '@deepseek-ai/cordis'
import { SettingsForms } from '@deepseek-ai/dsh-settings'
import WebServer from '@deepseek-ai/dsh-host-webserver'
import * as clientStore from '@deepseek-ai/dsh-client-store'
import * as React from 'react'
import * as jsxRuntime from 'react/jsx-runtime'
import { describe, expect, it } from 'vitest'
import * as plugin from '../src/index.js'
import { DEFAULT_ASUKA_SETTINGS } from '../src/shared/settings.js'

/** Only the page-policy sink is isolated; persistence is covered by the Host smoke. */
function pagePolicySink(ctx: Context, policies: Set<object>) {
  ctx.provide('settings', { configure: (policy: object) => {
    policies.add(policy)
    return () => { policies.delete(policy) }
  } })
}

// node:http accepts OS-assigned ports that Fetch reserves for other protocols.
function readAsset(url: string): Promise<{ status: number | undefined, type: string | undefined, bytes: number }> {
  return new Promise((resolve, reject) => {
    get(url, response => {
      let bytes = 0
      response.on('data', (chunk: Buffer) => { bytes += chunk.length })
      response.on('error', reject)
      response.on('end', () => resolve({ status: response.statusCode, type: response.headers['content-type'], bytes }))
    }).on('error', reject)
  })
}

describe('DSH 0.4.1-alpha.1 contracts', () => {
  it('keeps the compatibility declaration and the host-provided package versions aligned', async () => {
    const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
    const target = '0.4.1-alpha.1'
    const dshPeers = Object.entries(manifest.peerDependencies).filter(([name]) => name.startsWith('@deepseek-ai/dsh-'))
    expect(manifest.dsh.compatibility.dshReleases).toEqual({ [target]: 'compatible' })
    expect(manifest.engines).not.toHaveProperty('dsh')
    expect(dshPeers).toHaveLength(13)
    for (const [name, version] of dshPeers) {
      expect(version, name).toBe(target)
      expect(manifest.devDependencies[name], name).toBe(target)
      expect(manifest.peerDependenciesMeta[name].optional, name).toBe(true)
    }
    expect(manifest.peerDependencies['@deepseek-ai/cordis']).toBe('~4.3.1-alpha.1')
    expect(manifest.devDependencies['@deepseek-ai/cordis']).toBe('4.3.1-alpha.1')
    expect(manifest.dependencies['@deepseek-ai/schemastery']).toBe('3.21.1-alpha.1')
    expect(manifest.devDependencies.react).toBe('19.3.1')
    expect(manifest.devDependencies['@types/react']).toBe('~19.3.1')
  })

  it('exports a fully live Config with defaults and validates the actual Cordis schema contract', () => {
    expect(typeof SettingsForms.prototype.configure).toBe('function')
    expect(plugin.Config.meta.volatile).toBe(true)
    expect(resolveConfig(plugin, {}).get()).toEqual(DEFAULT_ASUKA_SETTINGS)
    expect(resolveConfig(plugin, { wallpaperPeriod: 'night', wallpaperOpacity: 1 }).get()).toMatchObject({ wallpaperPeriod: 'night', wallpaperOpacity: 1 })
    expect(() => resolveConfig(plugin, { wallpaperOpacity: 2 })).toThrow()
  })

  it('registers the custom page policy and real WebServer routes with owned disposers', async () => {
    const ctx = new Context()
    const policies = new Set<object>()
    pagePolicySink(ctx, policies)
    const server = ctx.plugin(WebServer, { host: '127.0.0.1', port: 0 })
    let theme: ReturnType<Context['plugin']> | undefined
    try {
      await server.await()
      theme = ctx.plugin(plugin)
      await theme.await()
      expect(theme.isReady).toBe(true)
      expect(policies).toEqual(new Set([{ auto: false }]))
      const url = `http://127.0.0.1:${ctx.webServer.port}/asuka-school/assets/asuka-noon.webp`
      const response = await readAsset(url)
      expect(response.status).toBe(200)
      expect(response.type).toBe('image/webp')
      expect(response.bytes).toBeGreaterThan(1024)
      await theme.restart()
      expect(theme.isReady).toBe(true)
      expect(policies.size).toBe(1)
      expect(await readAsset(url)).toEqual(response)
      await theme.dispose()
      expect(theme.isReady).toBe(false)
      expect(policies.size).toBe(0)
      expect((await readAsset(url)).status).toBe(404)
      theme = ctx.plugin(plugin)
      await theme.await()
      expect(theme.isReady).toBe(true)
      expect(policies.size).toBe(1)
      expect(await readAsset(url)).toEqual(response)
    } finally {
      await theme?.dispose()
      await server.dispose()
    }
  })

  it('materializes the built lazy-CJS bundle using host-provided modules', async () => {
    // DSH seeds dsh-client-store in the Web frontend; the immediate
    // dsh-client-ui-react entry supplies both React imports via `provides`.
    const hostModules: Record<string, unknown> = { react: React, 'react/jsx-runtime': jsxRuntime, '@deepseek-ai/dsh-client-store': clientStore }
    let loaded: { id: string, factory: (require: (id: string) => unknown) => { apply: unknown } } | undefined
    runInNewContext(await readFile('lib/client.js', 'utf8'), { window: { __ModuleLoader__: { load: (entry: typeof loaded) => { loaded = entry } } } })
    expect(loaded?.id).toBe('dsh-asuka-school-theme')
    const client = loaded!.factory(id => {
      if (!(id in hostModules)) throw new Error(`Unexpected platform import: ${id}`)
      return hostModules[id]
    })
    expect(client.apply).toBeTypeOf('function')
  })
})
