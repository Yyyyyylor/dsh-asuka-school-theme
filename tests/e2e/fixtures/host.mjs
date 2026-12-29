import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { checkPack } from '../../../scripts/check-pack.mjs'
import { localModel } from './model.mjs'

const versions = { '@deepseek-ai/dsh': '0.4.1-alpha.1', 'playwright-core': '1.66.1' }

async function tools(root) {
  const dir = process.env.ASUKA_E2E_TOOLS ? resolve(process.env.ASUKA_E2E_TOOLS) : join(root, 'tools')
  if (!process.env.ASUKA_E2E_TOOLS) {
    await mkdir(dir)
    await writeFile(join(dir, 'package.json'), JSON.stringify({ private: true, dependencies: versions }))
    execFileSync('pnpm', ['install', '--ignore-scripts'], { cwd: dir, stdio: 'inherit', timeout: 180_000 })
  }
  const modules = join(dir, 'node_modules')
  for (const [name, version] of Object.entries(versions)) {
    assert.equal(JSON.parse(await readFile(join(modules, name, 'package.json'), 'utf8')).version, version, name)
  }
  return {
    cli: join(modules, '@deepseek-ai/dsh/lib/bin.js'),
    chromium: (await import(pathToFileURL(join(modules, 'playwright-core/index.mjs')))).chromium,
  }
}

function webUrl(child) {
  return new Promise((resolve, reject) => {
    let output = ''
    const timeout = setTimeout(() => reject(new Error('DSH Web startup timed out')), 30_000)
    const inspect = chunk => {
      output = (output + chunk).slice(-8192)
      const url = output.match(/http:\/\/127\.0\.0\.1:\d+\/\?token=\S+(?=\s)/)?.[0]
      if (url) { clearTimeout(timeout); resolve(url) }
    }
    child.stdout.on('data', inspect)
    child.stderr.on('data', inspect)
    child.once('error', reject)
    child.once('exit', code => {
      clearTimeout(timeout)
      reject(new Error(`DSH Web exited (${code}): ${output.replace(/token=\S+/g, 'token=…')}`))
    })
  })
}

async function checkAssets(url) {
  for (const file of ['asuka-after-class', 'asuka-noon', 'asuka-tokyo3-night', 'unknown']) {
    const asset = new URL(`/asuka-school/assets/${file}.webp`, url)
    for (const method of ['GET', 'HEAD', 'POST']) {
      const res = await fetch(asset, { method, signal: AbortSignal.timeout(10_000) })
      assert.equal(res.status, method === 'POST' ? 405 : file === 'unknown' ? 404 : 200, `${method} ${file}`)
      const bytes = (await res.arrayBuffer()).byteLength
      if (!res.ok) continue
      assert.equal(res.headers.get('content-type'), 'image/webp')
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
      assert.match(res.headers.get('cache-control'), /immutable/)
      const size = Number(res.headers.get('content-length'))
      assert.ok(size > 0)
      assert.equal(bytes, method === 'HEAD' ? 0 : size)
    }
  }
  console.log('PASS Host: 12 asset requests')
}

export async function withHost(run) {
  const base = '/tmp/opencode'
  await mkdir(base, { recursive: true })
  const root = await mkdtemp(join(base, 'asuka-e2e-'))
  const workspace = join(root, 'workspace')
  const model = localModel()
  let child
  const stop = () => { child?.kill('SIGTERM') }
  try {
    const archive = await checkPack(join(root, 'package'))
    const { cli, chromium } = await tools(root)
    await mkdir(workspace)
    model.listen(0, '127.0.0.1')
    await once(model, 'listening')
    const env = {
      ...process.env, DSH_HOME: join(root, 'home'), DEEPSEEK_API_KEY: 'local-fixture',
      DEEPSEEK_BASE_URL: `http://127.0.0.1:${model.address().port}`,
    }
    execFileSync(process.execPath, [cli, 'plugin', '--profile', 'web', 'add', archive],
      { env, cwd: workspace, timeout: 90_000, stdio: 'inherit' })
    child = spawn(process.execPath, [cli, 'web', '--host', '127.0.0.1', '--port', '0', '--no-open'],
      { env, cwd: workspace, stdio: ['ignore', 'pipe', 'pipe'] })
    process.once('exit', stop)
    const url = await webUrl(child)
    await checkAssets(url)
    await run({ chromium, workspace, url })
  } finally {
    if (child?.pid && child.exitCode === null && !child.signalCode) {
      const done = once(child, 'exit')
      stop()
      const timeout = setTimeout(() => child.kill('SIGKILL'), 5000)
      await done.finally(() => clearTimeout(timeout))
    }
    process.off('exit', stop)
    model.close()
    model.closeAllConnections()
    await rm(root, { recursive: true, force: true })
  }
}
