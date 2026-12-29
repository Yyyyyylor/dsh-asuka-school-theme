import { mkdir, mkdtemp } from 'node:fs/promises'
import { withHost } from './fixtures/host.mjs'
import { withPage } from './fixtures/browser.mjs'
import { fallback, glass } from './glass.mjs'
import { visual } from './visual.mjs'

const mode = process.argv[2] ?? 'all'
if (!['all', 'glass', 'visual'].includes(mode)) throw new Error('Expected glass, visual or no argument')
await mkdir('/tmp/opencode/screenshots', { recursive: true })
const dir = await mkdtemp('/tmp/opencode/screenshots/asuka-')
console.log(`Artifacts: ${dir}`)
await withHost(async host => {
  if (mode !== 'glass') {
    await withPage(host, dir, 'visual', (page, errors) => visual(page, host.workspace, dir, errors))
  }
  if (mode !== 'visual') {
    // Test the fallback on a fresh browser before the uncached reload loop.
    await withPage(host, dir, 'fallback', fallback, true)
    await withPage(host, dir, 'glass', page => glass(page, dir, mode === 'glass'))
  }
})
