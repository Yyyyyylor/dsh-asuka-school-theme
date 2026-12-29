import assert from 'node:assert/strict'
import { appendFile } from 'node:fs/promises'
import { join } from 'node:path'
import { off, ready, settings, state, wallpaper } from './fixtures/browser.mjs'

async function loseAndRestore(page) {
  await page.evaluate(() => {
    const canvas = document.getElementById('asuka-school-liquid-canvas')
    window.loss = canvas.getContext('webgl').getExtension('WEBGL_lose_context')
    window.loss.loseContext()
  })
  await page.waitForFunction(() => !document.body.dataset.asukaLiquidEngine
    && !document.querySelector('[data-asuka-liquid-surface]'))
  await page.evaluate(() => window.loss.restoreContext())
  await ready(page)
  assert.equal((await state(page)).canvases, 1)
}

export async function glass(page, dir, stress) {
  if (stress) {
    await page.setViewportSize({ width: 900, height: 600 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
  }
  const cards = page.locator('.asuka-theme-card')
  const select = index => cards.nth(index).evaluate(el => el.click())
  await settings(page)
  const mutation = '**/api/settings/mutate'
  const saved = page.waitForResponse(r => r.url().endsWith('/api/settings/mutate')
    && r.request().postData()?.includes('asuka-school-theme') && r.ok())
  await cards.nth(1).click()
  await saved
  await ready(page)
  await wallpaper(page, 'noon')
  const baseline = await state(page)
  assert.equal(baseline.listeners, 6)
  assert.ok(baseline.observers > 0)
  // Separate renderer churn from the Host's configuration reloads. Hold
  // the first write during stress; let the real controller coalesce the rest.
  const gate = Promise.withResolvers()
  let held = false
  if (stress) await page.route(mutation, async route => {
    held = true
    await gate.promise
    await route.continue()
  }, { times: 1 })
  try {
    await exercise(page, select, baseline, stress)
    if (stress) assert.ok(held, 'Expected a pending settings write during stress')
    await appendFile(join(dir, 'cycles.json'), JSON.stringify(await state(page)))
  } finally {
    gate.resolve()
  }
  if (!stress) return

  // The next distinct write follows the final coalesced scene in the queue.
  const persisted = page.waitForResponse(r => r.url().endsWith('/api/settings/mutate')
    && r.request().postData()?.includes('reduceMotion') && r.ok())
  await page.locator('.asuka-section input[type=checkbox]').last().check()
  await persisted
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  for (let i = 0; i < 30; i++) {
    await page.reload()
    await ready(page)
    await wallpaper(page, 'morning')
    const sample = await state(page)
    assert.equal(sample.canvases, 1)
    await appendFile(join(dir, 'startup.jsonl'), `${JSON.stringify(sample)}\n`)
  }
  console.log('Uncached page loads: 30')
}

async function exercise(page, select, baseline, stress) {
  for (let i = 0; i < (stress ? 50 : 2); i++) {
    await select(3)
    await off(page)
    const disabled = await state(page)
    assert.deepEqual([disabled.listeners, disabled.observers], [0, 0])
    await select(1)
    await ready(page)
    const active = await state(page)
    assert.deepEqual([active.listeners, active.observers, active.canvases], [6, baseline.observers, 1])
  }
  console.log('Theme cycles:', stress ? 50 : 2)
  for (let i = 0; i < (stress ? 10 : 1); i++) await loseAndRestore(page)
  console.log('Context recoveries:', stress ? 10 : 1)

  // A hidden tab should defer a lost renderer's first draw until visibility returns.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await select(3)
  await off(page)
  await select(1)
  await page.locator('#asuka-school-liquid-canvas').waitFor({ state: 'attached' })
  assert.equal((await state(page)).engine, undefined)
  await page.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await ready(page)
  const count = stress ? 100 : 10
  for (let i = 0; i < count; i++) await select(i % 3)
  await wallpaper(page, 'morning')
  await ready(page)
  assert.equal((await state(page)).scene, 'morning')
  console.log('Rapid scene changes:', count)
}

export async function fallback(page) {
  await settings(page)
  await page.locator('.asuka-theme-card').first().click()
  await wallpaper(page, 'morning')
  await page.waitForFunction(() => window.glassProbe().events.some(([, name]) => name === 'context unavailable'))
  const info = await state(page)
  assert.equal(info.canvases, 0)
  assert.equal(info.engine, undefined)
  assert.notEqual(await page.locator('[data-slot=sidebar] > *').first().evaluate(el => getComputedStyle(el, '::before').backdropFilter), 'none')
}
