import assert from 'node:assert/strict'
import { button, off, ready, wallpaper } from './fixtures/browser.mjs'

export async function saves(page, dialog) {
  const cards = dialog.locator('.asuka-theme-card')
  const slow = 'Waiting for DSH to save your changes…'
  const gate = Promise.withResolvers()
  const mutation = '**/api/settings/mutate'
  let writes = 0
  const intercept = async route => {
    if (!route.request().postData()?.includes('asuka-school-theme')) return route.continue()
    writes++
    if (writes === 1) await gate.promise
    if (writes === 2) return route.abort()
    await route.continue()
  }
  await page.route(mutation, intercept)
  try {
    await cards.nth(1).click()
    await dialog.getByText(slow).waitFor()
    await button(dialog, 'General').click()
    await dialog.locator('.asuka-quick-row').getByText(slow).waitFor()
    gate.resolve()
    await dialog.getByText(slow).waitFor({ state: 'hidden' })
    await button(dialog, 'Theme-Asuka').click()
    await wallpaper(page, 'noon')
    await ready(page)
    await cards.nth(2).click()
    await dialog.locator('.asuka-section [role=alert]').waitFor()
    await page.locator('body[data-asuka-school-scene=noon]').waitFor()
    assert.equal(writes, 2)
  } finally {
    gate.resolve()
    await page.unroute(mutation, intercept)
  }
  await dialog.locator('.asuka-reset-button').click()
  await off(page)
  await dialog.locator('.asuka-section [role=alert]').waitFor({ state: 'hidden' })
  assert.equal(await dialog.locator('select').first().inputValue(), 'auto')
}

export async function appearance(page, dialog) {
  const ranges = dialog.locator('input[type=range]')
  const value = (property, expected) => page.waitForFunction(([name, value]) =>
    document.getElementById('asuka-school-wallpaper-root')?.style.getPropertyValue(name) === value,
  [property, expected])
  await ranges.first().press('End')
  await value('--asuka-wallpaper-opacity', '1')
  await ranges.last().press('End')
  await value('--asuka-wallpaper-blur', '20px')
  await ranges.last().press('Home')
  await value('--asuka-wallpaper-blur', '0px')
  const motion = dialog.locator('.asuka-section input[type=checkbox]').last()
  const stopped = () => dialog.evaluate(el => [getComputedStyle(el).animationName, getComputedStyle(el, '::before').transitionDuration])
  await motion.check()
  await page.locator('body[data-asuka-school-reduce-motion=true]').waitFor()
  assert.deepEqual(await stopped(), ['none', '0s'])
  await motion.uncheck()
  await page.locator('body[data-asuka-school-reduce-motion=false]').waitFor()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.deepEqual(await stopped(), ['none', '0s'])
  await page.emulateMedia({ reducedMotion: 'no-preference' })
}
