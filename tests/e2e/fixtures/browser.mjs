import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { installProbe } from './probe.mjs'

export const button = (root, name) => root.getByRole('button', { name, exact: true }).first()
export const state = page => page.evaluate(() => window.glassProbe())
export const ready = page => page.locator('body[data-asuka-liquid-engine=webgl] [data-asuka-liquid-surface=webgl]').first().waitFor({ state: 'attached' })
export const off = page => page.waitForFunction(() => !document.body.dataset.asukaSchoolTheme
  && !document.querySelector('#asuka-school-liquid-canvas, [data-asuka-liquid-surface], [data-asuka-composer-paint]'))

export async function settings(page) {
  await button(page, 'Account menu').click()
  await page.getByText('Settings', { exact: true }).last().click()
  const dialog = page.locator('[data-shortcut-modal=settings]')
  await button(dialog, 'Theme-Asuka').click()
  await dialog.locator('.asuka-theme-card:enabled').first().waitFor()
  return dialog
}

export async function selectWorkspace(page, path) {
  if (await page.getByRole('treeitem', { name: /workspace/i }).first().isVisible()) return
  await button(page, 'Add workspace').click()
  const dialog = page.getByRole('dialog', { name: 'Select folder' })
  await button(dialog, 'Edit path').click()
  await dialog.locator('input').fill(path)
  await dialog.locator('input').press('Enter')
  await button(dialog, 'workspace').waitFor()
  await button(dialog, 'Open').click()
  await dialog.waitFor({ state: 'hidden' })
  await page.locator('[data-composer-card] button[aria-haspopup=listbox]:enabled').first().waitFor()
}

export async function withPage(host, dir, name, run, disableGL = false) {
  const browser = await host.chromium.launch({
    executablePath: process.env.CHROME_BIN || '/usr/bin/google-chrome',
    args: disableGL ? ['--disable-webgl'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1250, height: 800 } })
    page.setDefaultTimeout(15_000)
    const errors = []
    const log = []
    const clean = value => value.replace(/token=[^\s&]+/g, 'token=…').replace(/\/plugins\/\?\?[^\s]+?&rev=/g, '/plugins/…?rev=')
    page.on('pageerror', error => errors.push(clean(error.message)))
    page.on('console', msg => {
      if (msg.type() === 'warning') log.push(clean(msg.text()))
      if (msg.type() === 'error') errors.push(clean(msg.text()))
    })
    page.on('request', req => {
      const { pathname } = new URL(req.url())
      if (req.method() === 'POST' || pathname.includes('/asuka-school/assets/')) log.push([Date.now(), req.method(), pathname])
    })
    page.on('response', response => {
      if (response.status() >= 400) log.push([Date.now(), response.status(), new URL(response.url()).pathname])
    })
    await page.addInitScript(installProbe)
    let afterClose
    try {
      await page.goto(host.url)
      const bootError = page.getByText('Failed to load plugins', { exact: true })
      await page.locator('[data-composer-card]').or(bootError).first().waitFor()
      if (await bootError.isVisible()) throw new Error(`DSH boot failed: ${(await page.locator('body').innerText()).slice(0, 500)}`)
      for (const [title, action] of [['Preview Notice', 'Continue'], ['Get started', 'Close']]) {
        const dialog = page.getByRole('dialog', { name: title })
        if (await dialog.waitFor({ timeout: 1500 }).then(() => true, () => false)) await button(dialog, action).click()
      }
      await page.waitForFunction(() => document.body.hasAttribute('data-asuka-school-mode'))
      afterClose = await run(page, errors)
      assert.equal(errors.length, 0, errors.slice(0, 3).map(message => message.split('\n')[0]).join('\n'))
    } catch (error) {
      await page.screenshot({ path: join(dir, `${name}-failure.png`), timeout: 4000 }).catch(() => {})
      throw new Error(clean(error.stack ?? String(error)))
    } finally {
      const probe = await state(page).catch(() => null)
      await writeFile(join(dir, `${name}-trace.json`), JSON.stringify({ probe, log, errors }, null, 2))
    }
    await page.close()
    await afterClose?.(browser)
    console.log(`PASS ${name}`)
  } finally {
    await browser.close()
  }
}

export async function wallpaper(page, scene) {
  const file = { morning: 'asuka-after-class', noon: 'asuka-noon', night: 'asuka-tokyo3-night' }[scene]
  await page.waitForFunction(file => document.querySelector('#asuka-school-wallpaper-root[data-enabled=true] [data-active=true]')
    ?.style.getPropertyValue('--asuka-wallpaper-image').includes(file), file)
}
