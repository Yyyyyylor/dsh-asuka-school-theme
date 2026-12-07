import { describe, expect, it } from 'vitest'
import {
  asukaThemeId,
  clampBlur,
  clampOpacity,
  DEFAULT_ASUKA_SETTINGS,
  isActiveAsukaMode,
  isAsukaMode,
  isWallpaperPeriodPreference,
  millisecondsUntilNextWallpaperPeriod,
  resolveAsukaPresentationMode,
  resolveWallpaperPeriod,
  wallpaperPeriodAt,
} from '../src/shared/settings.js'
import { wallpaperLayerProfileForPeriod, wallpaperOpacityForPeriod } from '../src/shared/wallpapers.js'

describe('Asuka settings invariants', () => {
  it('starts turned off and recognizes the active Asuka display modes', () => {
    expect(DEFAULT_ASUKA_SETTINGS.mode).toBe('off')
    expect(isActiveAsukaMode('off')).toBe(false)
    expect(isActiveAsukaMode('after-class')).toBe(true)
    expect(isActiveAsukaMode('tokyo3-night')).toBe(true)
    expect(asukaThemeId('off')).toBeUndefined()
    expect(asukaThemeId('after-class')).toBe('asuka-school-light')
    expect(asukaThemeId('tokyo3-night')).toBe('asuka-school-dark')
  })

  it('keeps numeric user input inside the Host schema limits', () => {
    expect(DEFAULT_ASUKA_SETTINGS.wallpaperOpacity).toBe(0.12)
    expect(clampOpacity(-2)).toBe(0)
    expect(clampOpacity(0.276)).toBe(0.28)
    expect(clampOpacity(2)).toBe(1)
    expect(clampBlur(-2)).toBe(0)
    expect(clampBlur(7.6)).toBe(8)
    expect(clampBlur(25)).toBe(20)
    const rgbaPattern = /^rgba\(\d{1,3},\s*\d{1,3},\s*\d{1,3},\s*(?:0(?:\.\d+)?|1(?:\.0+)?)\)$/
    const filterPattern = /^(?:(?:saturate|sepia|brightness|contrast|hue-rotate|blur|opacity)\([^)]+\)\s*)+$/
    for (const period of ['morning', 'noon', 'night'] as const) {
      expect(wallpaperOpacityForPeriod(-0.5, period)).toBe(0)
      expect(wallpaperOpacityForPeriod(0.2, period)).toBe(0.2)
      expect(wallpaperOpacityForPeriod(1, period)).toBe(1)
      expect(wallpaperOpacityForPeriod(1.5, period)).toBe(1)
      const profile = wallpaperLayerProfileForPeriod(period)
      expect(profile.maskStart).toMatch(rgbaPattern)
      expect(profile.maskMiddle).toMatch(rgbaPattern)
      expect(profile.maskEnd).toMatch(rgbaPattern)
      expect(profile.filter).toMatch(filterPattern)
    }
    const profiles = (['morning', 'noon', 'night'] as const).map(wallpaperLayerProfileForPeriod)
    expect(new Set(profiles.map(profile => profile.maskStart)).size).toBe(3)
    expect(new Set(profiles.map(profile => profile.filter)).size).toBe(3)
  })

  it('accepts no unknown theme mode', () => {
    expect(isAsukaMode('after-class')).toBe(true)
    expect(isAsukaMode('nightmare')).toBe(false)
  })

  it('resolves the requested early, noon, and night time windows exactly', () => {
    expect(wallpaperPeriodAt(new Date(2026, 0, 1, 5, 59))).toBe('night')
    expect(wallpaperPeriodAt(new Date(2026, 0, 1, 6, 0))).toBe('morning')
    expect(wallpaperPeriodAt(new Date(2026, 0, 1, 10, 59))).toBe('morning')
    expect(wallpaperPeriodAt(new Date(2026, 0, 1, 11, 0))).toBe('noon')
    expect(wallpaperPeriodAt(new Date(2026, 0, 1, 16, 59))).toBe('noon')
    expect(wallpaperPeriodAt(new Date(2026, 0, 1, 17, 0))).toBe('night')
  })

  it('supports manual period previews and schedules only the next boundary', () => {
    const atTenThirty = new Date(2026, 0, 1, 10, 30, 0)
    expect(resolveWallpaperPeriod('auto', atTenThirty)).toBe('morning')
    expect(resolveWallpaperPeriod('night', atTenThirty)).toBe('night')
    expect(millisecondsUntilNextWallpaperPeriod(atTenThirty)).toBe(30 * 60 * 1_000)
    expect(millisecondsUntilNextWallpaperPeriod(new Date(2026, 0, 1, 18, 0, 0))).toBe(12 * 60 * 60 * 1_000)
    expect(isWallpaperPeriodPreference('noon')).toBe(true)
    expect(isWallpaperPeriodPreference('dawn')).toBe(false)
  })

  it('keeps the automatic palette synchronized with the current time after restart', () => {
    expect(resolveAsukaPresentationMode('tokyo3-night', 'auto', 'morning')).toBe('after-class')
    expect(resolveAsukaPresentationMode('tokyo3-night', 'auto', 'noon')).toBe('after-class')
    expect(resolveAsukaPresentationMode('after-class', 'auto', 'night')).toBe('tokyo3-night')
    expect(resolveAsukaPresentationMode('tokyo3-night', 'night', 'night')).toBe('tokyo3-night')
    expect(resolveAsukaPresentationMode('off', 'auto', 'morning')).toBe('off')
  })
})
