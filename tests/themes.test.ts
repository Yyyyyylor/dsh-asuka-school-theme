import { describe, expect, it } from 'vitest'
import { asukaThemeForMode } from '../src/client/presentation.js'
import { presentationPalette } from '../src/client/liquid-glass-surfaces.js'
import { ASUKA_STYLES } from '../src/client/styles.js'
import { asukaDarkTheme } from '../src/client/themes/dark.js'
import { asukaLightTheme, asukaMorningTheme, asukaNoonTheme } from '../src/client/themes/light.js'

function parseRgb(color: string): [number, number, number] {
  if (color.startsWith('#')) {
    const [r, g, b] = color.slice(1).match(/.{2}/g)!.map(pair => Number.parseInt(pair, 16))
    return [r, g, b]
  }
  const match = color.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)$/)
  if (match === null) throw new Error(`Unsupported color format: ${color}`)
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function relativeLuminance(color: string): number {
  const [r, g, b] = parseRgb(color).map(value => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrastRatio(foreground: string, background: string): number {
  const [light, dark] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

describe('Asuka theme definitions', () => {
  it.each([
    ['after-class', 'morning', 'morning'], ['after-class', 'noon', 'noon'], ['after-class', 'night', 'noon'],
    ['tokyo3-night', 'morning', 'night'], ['tokyo3-night', 'noon', 'night'], ['tokyo3-night', 'night', 'night'],
  ] as const)('keeps the %s palette readable with %s wallpaper', (mode, period, expected) => {
    const theme = asukaThemeForMode(mode, period)!
    expect(presentationPalette(theme.colorScheme, period)).toBe(expected)
    const selector = {
      morning: "body[data-asuka-school-theme='light'][data-asuka-school-scene='morning']",
      noon: 'body[data-asuka-school-theme]',
      night: "body[data-asuka-school-theme='dark']",
    }[expected]
    const block = ASUKA_STYLES.split(`${selector} {`)[1].split('}')[0]
    const match = block.match(/--asuka-settings-glass-fallback: rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/)!
    const alpha = Number(match[4])
    const label = theme.colorScheme === 'dark' ? theme.tokens['--dsw-alias-label-primary']
      : ASUKA_STYLES.match(/body\[data-asuka-school-theme='light'\][^{]*data-shortcut-modal='settings'[^{]*\{[^}]*--dsw-alias-label-primary: (#[\dA-F]+);/)![1]
    for (const backdrop of [0, 255]) {
      const rgb = match.slice(1, 4).map(v => Math.round(Number(v) * alpha + backdrop * (1 - alpha)))
      expect(contrastRatio(label, `rgb(${rgb.join(',')})`)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('registers three scene palettes with semantic coverage', () => {
    expect(asukaLightTheme).toBe(asukaNoonTheme)
    expect(asukaMorningTheme).toMatchObject({ id: 'asuka-school-morning', colorScheme: 'light' })
    expect(asukaNoonTheme).toMatchObject({ id: 'asuka-school-noon', colorScheme: 'light' })
    expect(asukaDarkTheme).toMatchObject({ id: 'asuka-school-dark', colorScheme: 'dark' })

    for (const theme of [asukaMorningTheme, asukaNoonTheme, asukaDarkTheme]) {
      expect(theme.tokens['--dsw-alias-bg-base']).toMatch(/^#|^rgba/)
      expect(theme.tokens['--dsw-alias-button-primary-fill']).toMatch(/^#/)
      expect(theme.tokens['--dsw-specific-sidebar-fill']).toMatch(/^#|^rgba/)
      expect(theme.tokens['--dsw-alias-markdown-code-block']).toMatch(/^#/)
      expect(theme.tokens['--shiki-background']).toMatch(/^#/)
      expect(theme.tokens['--dsw-alias-button-info-fill']).toMatch(/^#/)
      expect(theme.tokens['--dsw-static-deepseek-500']).toMatch(/^#/)
    }

    expect(asukaMorningTheme.tokens['--dsw-alias-markdown-code-block-banner']).not.toBe(asukaMorningTheme.tokens['--dsw-alias-markdown-code-block'])
    expect(asukaNoonTheme.tokens['--dsw-alias-markdown-code-block-banner']).not.toBe(asukaNoonTheme.tokens['--dsw-alias-markdown-code-block'])
    expect(asukaMorningTheme.tokens['--dsw-alias-bg-base']).not.toBe(asukaNoonTheme.tokens['--dsw-alias-bg-base'])
  })

  it('keeps light-scene navigation and conversation copy visibly darker than muted chrome', () => {
    for (const theme of [asukaMorningTheme, asukaNoonTheme]) {
      const baseSurface = theme.tokens['--dsw-alias-bg-base']
      const elevatedSurface = theme.tokens['--dsw-alias-bg-layer-1']
      const chromeLuminance = relativeLuminance(theme.tokens['--dsw-alias-border-l3'])
      for (const token of [
        '--dsw-alias-label-secondary',
        '--dsw-alias-label-tertiary',
        '--dsw-alias-label-caption',
      ] as const) {
        const value = theme.tokens[token]
        expect(value).toMatch(/^#[\dA-Fa-f]{6}$/)
        expect(relativeLuminance(value)).toBeLessThan(chromeLuminance)
        expect(contrastRatio(value, baseSurface)).toBeGreaterThanOrEqual(4.5)
      }
      const dimmed = theme.tokens['--dsw-alias-label-dimmed']
      expect(dimmed).toMatch(/^#[\dA-Fa-f]{6}$/)
      expect(relativeLuminance(dimmed)).toBeLessThan(chromeLuminance)
      expect(contrastRatio(dimmed, elevatedSurface)).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(dimmed, baseSurface)).toBeGreaterThanOrEqual(4)
      expect(relativeLuminance(theme.tokens['--dsw-alias-label-primary'])).toBeLessThan(
        relativeLuminance(theme.tokens['--dsw-alias-label-secondary']),
      )
    }
  })

  it('maps each enabled preset to a complete directly-presented palette', () => {
    expect(asukaThemeForMode('off')).toBeUndefined()
    expect(asukaThemeForMode('after-class')).toBe(asukaLightTheme)
    expect(asukaThemeForMode('after-class', 'morning')).toBe(asukaMorningTheme)
    expect(asukaThemeForMode('after-class', 'noon')).toBe(asukaNoonTheme)
    expect(asukaThemeForMode('tokyo3-night')).toBe(asukaDarkTheme)
  })
})
