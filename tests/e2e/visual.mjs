import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { checkHostDom } from '../../scripts/check-host-dom.mjs'
import { button, ready, selectWorkspace, settings, wallpaper } from './fixtures/browser.mjs'
import { appearance, saves } from './settings.mjs'
import { conversation } from './conversation.mjs'
import { compare } from './compare.mjs'

export async function visual(page, workspace, dir, errors) {
  const captures = []
  const capture = async name => {
    // Finish finite CSS transitions and the renderer's wallpaper crossfade.
    await page.waitForTimeout(800)
    const styles = await page.evaluate(() => {
      const results = {}
      for (const selector of ['[data-slot=sidebar] > *', '[data-composer-card]', '[data-shortcut-modal=settings]',
        '[data-sidebar-right-panel]', '.md-code-block', '[data-code-block-banner=true]']) {
        const el = document.querySelector(selector)
        if (!el) continue
        const s = getComputedStyle(el)
        results[selector] = [s.color, s.backgroundColor, s.borderRadius, s.backdropFilter, s.position, s.width, s.height, s.zIndex]
      }
      return results
    })
    await writeFile(join(dir, `${name}.json`), JSON.stringify(styles, null, 2))
    await page.screenshot({ path: join(dir, `${name}.png`), caret: 'hide' })
    captures.push(name)
  }
  await selectWorkspace(page, workspace)
  await checkHostDom(page, 'hero')
  const dialog = await settings(page)
  await checkHostDom(page, 'settings')
  await saves(page, dialog)
  const cards = dialog.locator('.asuka-theme-card')
  await cards.nth(1).click()
  await wallpaper(page, 'noon')
  await ready(page)
  await appearance(page, dialog)

  // A broken image must leave the last decoded layer in place after both attempts.
  const broken = '**/asuka-school/assets/asuka-after-class.webp*'
  const writeGate = Promise.withResolvers()
  const mutation = '**/api/settings/mutate'
  const holdWrite = async route => {
    if (route.request().postData()?.includes('asuka-school-theme')) await writeGate.promise
    await route.continue()
  }
  let attempts = 0
  const sendBroken = route => {
    attempts++
    return route.fulfill({ contentType: 'image/webp', body: 'invalid' })
  }
  // A real write may refresh the client. Check recovery on the same wallpaper
  // layers while the first save is in flight, then let both writes complete.
  await page.route(mutation, holdWrite)
  await page.route(broken, sendBroken)
  try {
    await cards.first().click()
    await page.waitForFunction(() => window.glassProbe().events.filter(([, event]) => event === 'image error').length >= 2)
    await wallpaper(page, 'noon')
    await page.unroute(broken, sendBroken)
    await cards.first().click()
    await wallpaper(page, 'morning')
  } finally {
    writeGate.resolve()
    await page.unroute(broken, sendBroken)
    await page.unroute(mutation, holdWrite)
  }
  assert.equal(attempts, 2)

  for (const [mode, index] of [['light', 1], ['dark', 2]]) {
    await cards.nth(index).click()
    for (const period of ['morning', 'noon', 'night']) {
      await dialog.locator('.asuka-select-row select').selectOption(period)
      await wallpaper(page, period)
      await ready(page)
      await page.locator(`body[data-asuka-school-theme=${mode}][data-asuka-school-scene=${period}]`).waitFor()
      const tint = await dialog.evaluate(el => getComputedStyle(el).getPropertyValue('--asuka-crystal-tint').trim())
      assert.equal(tint, mode === 'dark' ? '20 39 61' : period === 'morning' ? '255 244 233' : '230 242 248')
      await capture(`${mode}-${period}`)
    }
  }
  await cards.first().click()
  await wallpaper(page, 'morning')
  await button(dialog, 'Close').click()
  await capture('hero')
  const add = button(page, 'Add files or run commands')
  await add.click()
  await page.locator('[data-trigger-menu]:visible').first().waitFor()
  await add.click()
  await page.locator('[data-trigger-menu]:visible').first().waitFor({ state: 'hidden' })
  await button(page, 'Plugins').click()
  await page.locator('[data-plugin-bar]').first().waitFor()
  await checkHostDom(page, 'plugins')
  await button(page, 'New session').click()
  await conversation(page, capture)
  // Chrome reports these two deliberately interrupted POSTs in the console.
  for (const reason of ['ERR_FAILED', 'ERR_INTERNET_DISCONNECTED']) {
    const index = errors.findIndex(msg => msg.startsWith(`Failed to load resource: net::${reason}`))
    if (index >= 0) errors.splice(index, 1)
  }
  const baseline = process.env.ASUKA_E2E_BASELINE
  if (baseline) return browser => compare(browser, baseline, dir, captures)
}
