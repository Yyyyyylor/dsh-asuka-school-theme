import assert from 'node:assert/strict'
import { checkHostDom } from '../../scripts/check-host-dom.mjs'
import { ACTIVE_COMPOSER } from '../../src/client/host-selectors.ts'
import { button } from './fixtures/browser.mjs'

export async function conversation(page, capture) {
  const composer = page.locator('[data-composer-input][contenteditable=true]').first()
  await composer.click()
  await page.keyboard.insertText('Render the local example.')
  await button(page, 'Send message').click()
  const block = page.locator('.md-code-block').first()
  await block.waitFor()
  await page.getByText('End of fixture.', { exact: true }).first().waitFor()
  await checkHostDom(page, 'conversation')
  const code = page.locator('code').filter({ hasText: /^localValue$/ }).first()
  await code.waitFor()
  const markdown = await code.evaluate((el, composerSelector) => {
    const quote = el.closest('[data-chat-flow]').querySelector('blockquote')
    const composer = document.querySelector(composerSelector)
    const shape = node => getComputedStyle(node).getPropertyValue('corner-shape')
    return {
      inlineFill: getComputedStyle(el).backgroundColor,
      quoteRail: getComputedStyle(quote, '::before').backgroundColor,
      composerRadius: getComputedStyle(composer).borderTopLeftRadius,
      shapes: CSS.supports('corner-shape: superellipse(1.5)') ? [shape(composer), shape(el)] : null,
    }
  }, ACTIVE_COMPOSER)
  assert.notEqual(markdown.inlineFill, 'rgba(0, 0, 0, 0)')
  assert.notEqual(markdown.quoteRail, 'rgba(0, 0, 0, 0)')
  assert.equal(markdown.composerRadius, '20px')
  if (markdown.shapes) {
    assert.match(markdown.shapes[0], /^(round|superellipse\(1\))$/)
    assert.equal(markdown.shapes[1], 'superellipse(1.5)')
  }
  const trigger = page.locator('.asuka-session-title-trigger').first()
  const editor = page.locator('.asuka-session-title-input')
  await trigger.click()
  await editor.fill('IME draft')
  await editor.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    for (const key of ['Escape', 'Enter']) el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, isComposing: true }))
    el.form.requestSubmit()
    el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
  })
  assert.equal(await editor.inputValue(), 'IME draft')
  await editor.press('Escape')
  await page.waitForFunction(() => document.activeElement.matches('.asuka-session-title-trigger'))
  await trigger.click()
  await composer.click()
  await editor.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.activeElement.matches('[data-composer-input]'))
  await trigger.click()
  await editor.fill('Local test title')
  await editor.press('Enter')
  await editor.waitFor({ state: 'hidden' })
  await page.getByText('Local test title', { exact: true }).first().waitFor()
  await block.scrollIntoViewIfNeeded()
  const banner = block.locator('[data-code-block-banner=true]')
  const controls = banner.locator('button')
  await controls.nth(1).waitFor()
  if (await block.locator('pre').evaluate(el => getComputedStyle(el).whiteSpace !== 'pre')) {
    await controls.first().click()
  }
  const delta = await block.evaluate(el => {
    const scroller = [...el.querySelectorAll('*')].find(item => item.scrollWidth > item.clientWidth + 20
      && ['auto', 'scroll'].includes(getComputedStyle(item).overflowX))
    if (!scroller) throw new Error(`Missing independent code scrollport: ${getComputedStyle(el.querySelector('pre')).whiteSpace}`)
    const header = el.querySelector('[data-code-block-banner=true]')
    const left = header.getBoundingClientRect().left
    scroller.scrollLeft = 60
    return [scroller.scrollLeft, header.getBoundingClientRect().left - left, getComputedStyle(el).overflow]
  })
  assert.ok(delta[0] > 0)
  assert.deepEqual(delta.slice(1), [0, 'clip'])
  await capture('code')
  await page.locator('[data-sidebar-right-expand]:visible').first().click()
  await page.locator('[data-sidebar-right-open]').first().waitFor()
  await page.locator('[data-sidebar-right-mode]:visible').first().waitFor()
  await checkHostDom(page, 'rightbar')
  for (const width of [735, 1100, 735]) {
    await page.setViewportSize({ width, height: 800 })
    await page.waitForFunction(narrow => !!document.querySelector('[data-asuka-narrow-rightbar]') === narrow, width < 768)
    if (width < 768) {
      const toggle = page.locator('[data-sidebar-right-mode]:visible').first()
      await toggle.click()
      await page.locator('[data-asuka-narrow-rightbar=fullscreen]').first().waitFor()
      await toggle.click()
      await page.locator('[data-asuka-narrow-rightbar=push]').first().waitFor()
    }
  }
  await capture('narrow')
  await page.setViewportSize({ width: 1250, height: 800 })
  await page.locator('[data-asuka-narrow-rightbar]').waitFor({ state: 'detached' })
  await button(page, 'Collapse right sidebar').click()
  await page.locator('[data-sidebar-right-open]').waitFor({ state: 'detached' })
  await page.locator('[data-sidebar-right-panel] [data-dockkit-pane][data-asuka-liquid-surface=webgl]')
    .waitFor({ state: 'detached' })
  await page.context().setOffline(true)
  try {
    await trigger.click()
    await editor.fill('Offline title draft')
    await button(page, 'Save title').click()
    await page.locator('.asuka-session-title-error').waitFor()
    assert.equal(await editor.inputValue(), 'Offline title draft')
  } finally {
    await page.context().setOffline(false)
  }
}
