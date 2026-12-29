import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Keep this list independent of both package.json#files and the contents of
// lib/. A stale declaration from a removed module must fail the check too.
const modules = [
  'index', 'settings', 'shared/settings', 'shared/wallpapers',
  ...[
    'command-menu', 'controller', 'dock-motion', 'host-selectors', 'index',
    'liquid-glass', 'liquid-glass-shaders', 'liquid-glass-styles', 'liquid-glass-surfaces',
    'liquid-glass-webgl', 'locales', 'overlay-glass-styles', 'presentation', 'rightbar-layout',
    'session-title/SessionTitleEditor', 'session-title/rename',
    'settings/AsukaQuickRow', 'settings/AsukaSection', 'settings/settings-store', 'styles',
    'styles/code-block', 'styles/composer', 'styles/controls', 'styles/conversation',
    'styles/floating', 'styles/foundation', 'styles/frame', 'styles/menus', 'styles/navigation',
    'styles/pages', 'styles/reduced-motion', 'styles/rightbar', 'styles/session-panel',
    'styles/session-title', 'styles/settings', 'styles/tokens',
    'themes/colors', 'themes/dark', 'themes/index', 'themes/light',
    'wallpaper/optics-state', 'wallpaper/runtime',
  ].map(name => `client/${name}`),
]

export const packageFiles = [
  'package.json', 'LICENSE', 'README.md', 'README-zh-CN.md', 'STORE-REVIEW.md',
  'cordis.patch.yml', 'assets/LICENSE.md', 'lib/index.js', 'lib/client.js',
  'assets/public/asuka-after-class.webp', 'assets/public/asuka-noon.webp',
  'assets/public/asuka-tokyo3-night.webp',
  ...modules.flatMap(name => [`lib/${name}.d.ts`, `lib/${name}.d.ts.map`]),
]

export function checkFiles(files) {
  const missing = new Set(packageFiles)
  const errors = []
  for (const { path, size } of files) {
    if (!missing.delete(path)) errors.push(`unexpected or duplicate: ${path}`)
    if (!Number.isSafeInteger(size) || size <= 0) errors.push(`empty or invalid size: ${path}`)
    if (path.endsWith('.webp') && size > 1_500_000) errors.push(`oversized wallpaper: ${path}`)
  }
  for (const path of missing) errors.push(`missing: ${path}`)
  if (errors.length) throw new Error(`Invalid npm package:\n${errors.join('\n')}`)
}

// npm reports the files and integrity of the archive it actually wrote.
// Use a fresh directory for each release so no old archive can be selected.
export async function checkPack(destination) {
  const manifest = JSON.parse(await readFile('package.json', 'utf8'))
  if (destination) await mkdir(destination)
  const args = ['pack', '--ignore-scripts', '--json']
  if (!destination) args.push('--dry-run')
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  // Keep user-supplied paths out of the Windows command shell.
  const results = JSON.parse(execFileSync(npm, args, {
    encoding: 'utf8', shell: process.platform === 'win32',
    env: { ...process.env, npm_config_pack_destination: resolve(destination || '.') },
  }))
  const [result] = results
  if (results.length !== 1 || result.name !== 'dsh-asuka-school-theme' || result.version !== manifest.version
    || result.filename !== `dsh-asuka-school-theme-${manifest.version}.tgz`) throw new Error('Unexpected npm package identity')
  checkFiles(result.files)
  const archive = destination && join(destination, result.filename)
  if (archive) {
    const digest = createHash('sha512').update(await readFile(archive)).digest('base64')
    if (`sha512-${digest}` !== result.integrity) throw new Error('npm archive integrity mismatch')
  }
  console.log(`${result.filename}: ${result.files.length} files checked, ${result.size} bytes${archive ? ', integrity verified' : ' (dry run)'}`)
  return archive
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args.length && (args.length !== 2 || args[0] !== '--destination' || !args[1])) {
    throw new Error('Usage: node scripts/check-pack.mjs [--destination NEW_DIRECTORY]')
  }
  await checkPack(args[1])
}
