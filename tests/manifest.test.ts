import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'

describe('DSH Store manifest contract', () => {
  it('keeps one package-owned entry, an allowlisted package, and no installation lifecycle', async () => {
    const manifest = JSON.parse(await readFile('package.json', 'utf8'))
    const patch = await readFile('cordis.patch.yml', 'utf8')
    expect(manifest.dsh.bundle.patch).toBe('./cordis.patch.yml')
    expect([...patch.matchAll(/^\s*- id: (\S+)/gm)].map(match => match[1])).toEqual(['asuka-school-theme'])
    expect(patch).toContain("name: 'dsh-asuka-school-theme'")
    expect(patch).not.toMatch(/disabled:|@deepseek-ai\//)
    for (const hook of ['preinstall', 'install', 'postinstall', 'prepare']) expect(manifest.scripts[hook]).toBeUndefined()
    expect([...manifest.files].sort()).toEqual([
      'LICENSE',
      'README-zh-CN.md',
      'README.md',
      'STORE-REVIEW.md',
      'assets/LICENSE.md',
      'assets/public',
      'cordis.patch.yml',
      'lib',
    ])
  })

  it('keeps declared DSH compatibility, peers, and development packages aligned', async () => {
    const manifest = JSON.parse(await readFile('package.json', 'utf8'))
    const exactSemver = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/
    expect(Object.keys(manifest.dependencies)).toEqual(['@deepseek-ai/schemastery'])
    expect(manifest.dependencies['@deepseek-ai/schemastery']).toMatch(exactSemver)
    expect(manifest.optionalDependencies).toBeUndefined()
    const dshReleases = manifest.dsh.compatibility.dshReleases
    const [dshVersion] = Object.keys(dshReleases)
    expect(Object.keys(dshReleases)).toHaveLength(1)
    expect(dshReleases[dshVersion]).toBe('compatible')
    expect(dshVersion).toMatch(exactSemver)
    const cordisDev = manifest.devDependencies['@deepseek-ai/cordis']
    expect(cordisDev).toMatch(exactSemver)
    expect(manifest.peerDependencies['@deepseek-ai/cordis']).toBe(`~${cordisDev}`)
    for (const [name, version] of Object.entries(manifest.peerDependencies)) {
      if (name.startsWith('@deepseek-ai/dsh-')) {
        expect(version).toBe(dshVersion)
        expect(manifest.devDependencies[name]).toBe(dshVersion)
      }
      expect(manifest.peerDependenciesMeta[name].optional).toBe(true)
    }
    for (const name of manifest.dsh.client.inject) {
      expect(manifest.peerDependencies[name]).toBe(dshVersion)
      expect(manifest.devDependencies[name]).toBe(dshVersion)
    }
    expect(manifest.dsh.client.inject).not.toContain('@deepseek-ai/dsh-client-store')
    expect(manifest.dsh.client.inject).not.toContain('@deepseek-ai/dsh-client-ui-react')
  })
})
