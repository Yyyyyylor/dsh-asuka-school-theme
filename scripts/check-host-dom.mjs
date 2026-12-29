import assert from 'node:assert/strict'
import * as host from '../src/client/host-selectors.ts'

// Call with a Playwright page after opening the corresponding real DSH view.
// The caller owns navigation, the isolated profile and the browser dependency.
const views = {
  hero: ['HERO_COMPOSER', 'COMPOSER_EDITOR', 'COMPOSER_ADD', 'SIDEBAR'],
  conversation: ['HEADER', 'ACTIVE_COMPOSER', 'COMPOSER_EDITOR', 'COMPOSER_ADD'],
  settings: ['SETTINGS'],
  rightbar: ['RIGHTBAR_FRAME', 'RIGHTBAR_PANEL', 'RIGHTBAR_MODE', 'DOCK_SURFACE'],
  plugins: ['PLUGINS_BAR', 'PAGE_SCROLL'],
}

export async function checkHostDom(page, view) {
  assert.ok(Object.hasOwn(views, view), `Unknown DSH view: ${view}`)
  const missing = await page.evaluate(({ selectors, names }) => names.filter(name =>
    ![...document.querySelectorAll(selectors[name])].some(node =>
      !node.closest('[hidden]') && node.getClientRects().length > 0
    )
  ), { selectors: { ...host }, names: views[view] })
  assert.deepEqual(missing, [], `Missing DSH ${view} elements: ${missing.join(', ')}`)
}
