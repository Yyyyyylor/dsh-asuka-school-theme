import { describe, expect, it } from 'vitest'
import { checkFiles, packageFiles } from '../scripts/check-pack.mjs'

const valid = packageFiles.map((path: string) => ({ path, size: 42 }))

describe('npm archive contents', () => {
  it('accepts the complete package in any order', () => {
    expect(() => checkFiles([...valid].reverse())).not.toThrow()
  })

  it.each([
    'assets/private/source.png', 'assets/public/extra.webp', 'lib/debug.js',
    'lib/client/removed.d.ts', 'lib/client/index.d.ts.map.bak', 'lib/.env',
    'lib/../README.md', 'build.log', 'old.tgz', 'README.md',
  ])('rejects extra and duplicate paths: %s', path => {
    expect(() => checkFiles([...valid, { path, size: 1 }])).toThrow(`unexpected or duplicate: ${path}`)
  })

  it.each(['assets/public/asuka-noon.webp', 'lib/client.js', 'lib/index.js', 'lib/index.d.ts.map'])(
    'requires %s', path => {
      expect(() => checkFiles(valid.filter(file => file.path !== path))).toThrow(`missing: ${path}`)
    })

  it.each([0, 1_500_001])('rejects invalid wallpaper size %i', size => {
    expect(() => checkFiles(valid.map(file => file.path.endsWith('.webp') ? { ...file, size } : file))).toThrow('asuka-noon.webp')
  })
})
