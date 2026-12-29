import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Compare in a blank page so fixture images never enter the DSH page. A small
// tolerance covers timestamps, hover highlights and differences in rasterization.
export async function compare(browser, baseline, current, names) {
  const page = await browser.newPage()
  try {
    for (const name of names) {
      const load = (dir, ext, encoding) => readFile(join(dir, `${name}.${ext}`), encoding)
      const [before, after, ...images] = await Promise.all([
        load(baseline, 'json', 'utf8'), load(current, 'json', 'utf8'),
        load(baseline, 'png', 'base64'), load(current, 'png', 'base64'),
      ])
      assert.deepEqual(JSON.parse(after), JSON.parse(before), `Computed styles changed: ${name}`)
      const fraction = await page.evaluate(async images => {
        const [a, b] = await Promise.all(images.map(async image => {
          const bytes = Uint8Array.from(atob(image), c => c.charCodeAt(0))
          const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
          const { width, height } = bitmap
          const ctx = new OffscreenCanvas(width, height).getContext('2d')
          ctx.drawImage(bitmap, 0, 0)
          bitmap.close()
          return ctx.getImageData(0, 0, width, height)
        }))
        if (a.width !== b.width || a.height !== b.height) throw new Error('Screenshot dimensions changed')
        let changed = 0
        for (let i = 0; i < a.data.length; i += 4) {
          for (let c = 0; c < 3; c++) {
            if (Math.abs(a.data[i + c] - b.data[i + c]) > 15) { changed++; break }
          }
        }
        return changed / (a.width * a.height)
      }, images)
      console.log(`${name}: ${(100 * fraction).toFixed(3)}% changed pixels`)
      assert.ok(fraction <= 0.01, `Visual difference exceeds 1%: ${name}`)
    }
  } finally {
    await page.close()
  }
}
