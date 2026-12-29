import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client'
import {
  clampBlur,
  clampOpacity,
  DEFAULT_ASUKA_SETTINGS,
  isAsukaMode,
  isWallpaperPeriodPreference,
  millisecondsUntilNextWallpaperPeriod,
  resolveAsukaPresentationMode,
  resolveWallpaperPeriod,
  type AsukaMode,
  type AsukaThemeSettings,
  type WallpaperPeriod,
  type WallpaperPeriodPreference,
} from '../shared/settings.js'
import { applyAsukaPresentation, clearAsukaPresentation } from './presentation.js'
import { applyWallpaper, clearWallpaper, updateWallpaperAppearance } from './wallpaper/runtime.js'
import type { AsukaSettingsViewState } from './settings/settings-store.js'

export interface AsukaThemeController {
  setMode(mode: AsukaMode): void
  setScene(period: WallpaperPeriod): void
  setWallpaperEnabled(value: boolean): void
  setWallpaperPeriod(value: WallpaperPeriodPreference): void
  setOpacity(value: number): void
  setBlur(value: number): void
  previewOpacity(value: number | undefined): void
  previewBlur(value: number | undefined): void
  setDecorativeDetails(value: boolean): void
  setReduceMotion(value: boolean): void
  reset(): void
  dispose(): void
}

interface AsukaThemeControllerOptions {
  settings: ConfigForm<AsukaThemeSettings>
  syncView: (next: AsukaSettingsViewState) => void
  installThemeEffects?: () => () => void
}

/** Single source of truth for the Quick Row, Settings page, presentation, and wallpaper layer. */
export function createAsukaThemeController(options: AsukaThemeControllerOptions): AsukaThemeController {
  const { settings, syncView } = options
  type Field = keyof AsukaThemeSettings
  type RangeField = 'wallpaperOpacity' | 'wallpaperBlurPx'
  interface QueuedWrite {
    keys: readonly Field[]
    patch: Partial<AsukaThemeSettings> | null
    send: () => Promise<boolean>
  }
  const fields = Object.keys(DEFAULT_ASUKA_SETTINGS) as Field[]
  const pending = new Map<number, QueuedWrite>()
  const lastWriteByField = new Map<Field, number>()
  const failedFields = new Set<Field>()
  const previews: Partial<Record<RangeField, number>> = {}
  let generation = 0
  let draining = false
  let inFlight: number | undefined
  let slowTimer: ReturnType<typeof setTimeout> | undefined
  let savingSlowly = false
  let stopThemeEffects: (() => void) | undefined
  let sceneTimer: ReturnType<typeof setTimeout> | undefined
  let applied: { settings: AsukaThemeSettings, period: WallpaperPeriod, presentationMode: AsukaMode } | undefined
  let disposed = false

  const cancelSceneTimer = (): void => {
    if (sceneTimer !== undefined) clearTimeout(sceneTimer)
    sceneTimer = undefined
  }

  const syncFromSettings = (reselectWallpaper = false): void => {
    if (disposed) return
    const snapshot = settings.getSnapshot()
    const writable = snapshot.status === 'ready' && snapshot.writable
    const persisted = snapshot.value ?? DEFAULT_ASUKA_SETTINGS
    let current = persisted
    if (writable) {
      // Compose unsent and in-flight edits over the latest authoritative
      // view, including unrelated changes that arrive between writes.
      for (const { patch } of pending.values()) {
        current = patch === null ? persisted : { ...current, ...patch }
      }
    }
    if (!writable || current.mode === 'off') {
      delete previews.wallpaperOpacity
      delete previews.wallpaperBlurPx
    }

    const now = new Date()
    const period = resolveWallpaperPeriod(current.wallpaperPeriod, now)
    syncView({
      status: snapshot.status,
      writable,
      settings: current,
      scene: current.mode === 'off' ? 'off' : period,
      writeFailed: failedFields.size > 0,
      savingSlowly: writable && savingSlowly,
    })
    if (snapshot.status !== 'ready' && snapshot.value === undefined) {
      cancelSceneTimer()
      return
    }

    const presentationMode = resolveAsukaPresentationMode(current.mode, current.wallpaperPeriod, period)
    const previous = applied
    if (presentationMode === 'off') {
      stopThemeEffects?.()
      stopThemeEffects = undefined
    }
    if (previous === undefined
      || previous.presentationMode !== presentationMode
      || previous.period !== period
      || previous.settings.reduceMotion !== current.reduceMotion) {
      applyAsukaPresentation(presentationMode, period, current.reduceMotion)
    }

    const wallpaperStructureChanged = previous === undefined
      || previous.period !== period
      || previous.settings.mode !== current.mode
      || previous.settings.wallpaperEnabled !== current.wallpaperEnabled
      || previous.settings.wallpaperPeriod !== current.wallpaperPeriod
      || previous.settings.decorativeDetails !== current.decorativeDetails
      || previous.settings.reduceMotion !== current.reduceMotion
    const appearance = { ...current, ...previews }
    // Explicitly reselecting a preset can retry a failed image even if the
    // settings are unchanged. The runtime deduplicates pending/active loads.
    if (wallpaperStructureChanged || reselectWallpaper) applyWallpaper(appearance, period)
    else if (previous.settings.wallpaperOpacity !== appearance.wallpaperOpacity
      || previous.settings.wallpaperBlurPx !== appearance.wallpaperBlurPx) {
      updateWallpaperAppearance(appearance.wallpaperOpacity, appearance.wallpaperBlurPx, period)
    }
    applied = { settings: appearance, period, presentationMode }
    if (presentationMode !== 'off') stopThemeEffects ??= options.installThemeEffects?.()

    if (current.mode === 'off' || current.wallpaperPeriod !== 'auto') cancelSceneTimer()
    else if (sceneTimer === undefined || previous?.period !== period) {
      cancelSceneTimer()
      sceneTimer = setTimeout(() => {
        sceneTimer = undefined
        syncFromSettings()
      }, millisecondsUntilNextWallpaperPeriod(now))
    }
  }

  const canWrite = (): boolean => {
    const { status, writable } = settings.getSnapshot()
    return status === 'ready' && writable
  }

  const drainWrites = async (): Promise<void> => {
    if (draining) return
    draining = true
    try {
      // DSH publishes only the newest submitted ConfigForm write and a
      // transport rejection does not reload the mirror. Submit one at a
      // time so every successful acknowledgement reaches getSnapshot()
      // before a later failure can roll back its own optimistic patch.
      // Read the head afresh after every await: pending can be compacted
      // repeatedly while the Host is slow.
      while (pending.size > 0) {
        const [id, { keys, send }] = pending.entries().next().value!
        inFlight = id
        let accepted: boolean
        try {
          accepted = canWrite() && await send()
        } catch {
          accepted = false
        }
        if (disposed) return
        inFlight = undefined
        pending.delete(id)
        if (!pending.size) {
          clearTimeout(slowTimer)
          slowTimer = undefined
          savingSlowly = false
        }
        if (!accepted) {
          for (const field of keys) {
            if (lastWriteByField.get(field) === id) failedFields.add(field)
          }
        }
        syncFromSettings()
      }
    } finally {
      draining = false
    }
  }

  const write = (keys: readonly Field[], patch: QueuedWrite['patch'], send: QueuedWrite['send'], reselectWallpaper = false): void => {
    if (disposed) return
    if (!canWrite()) {
      syncFromSettings()
      return
    }
    const id = ++generation
    // Only supersede unsent writes in full. A single-field edit can never
    // split a scene or a reset. Keep the latest intent in submission order.
    for (const [older, queued] of pending) {
      if (older !== inFlight && queued.keys.every(field => keys.includes(field))) pending.delete(older)
    }
    pending.set(id, { keys, patch, send })
    if (slowTimer === undefined) {
      slowTimer = setTimeout(() => {
        savingSlowly = true
        syncFromSettings()
      }, 3000)
    }
    for (const field of keys) {
      lastWriteByField.set(field, id)
      failedFields.delete(field)
    }
    syncFromSettings(reselectWallpaper)
    void drainWrites()
  }

  const set = <K extends Field>(field: K, value: AsukaThemeSettings[K]): void => {
    if (disposed) return
    if (field === 'wallpaperOpacity') delete previews.wallpaperOpacity
    if (field === 'wallpaperBlurPx') delete previews.wallpaperBlurPx
    write([field], { [field]: value }, () => settings.set(field, value))
  }

  const preview = (field: RangeField, value: number | undefined): void => {
    if (disposed) return
    if (value === undefined) delete previews[field]
    else if (canWrite()) previews[field] = value
    syncFromSettings()
  }

  const unsubscribe = settings.subscribe(syncFromSettings)
  syncFromSettings()

  return {
    setMode: (mode) => {
      if (isAsukaMode(mode)) set('mode', mode)
    },
    setScene: (period) => {
      const mode: AsukaMode = period === 'night' ? 'tokyo3-night' : 'after-class'
      const scene = {
        mode,
        wallpaperEnabled: true,
        wallpaperPeriod: period,
      }
      write(['mode', 'wallpaperEnabled', 'wallpaperPeriod'], scene, () => settings.mutate([
        { op: 'set', path: ['mode'], value: mode },
        { op: 'set', path: ['wallpaperEnabled'], value: true },
        { op: 'set', path: ['wallpaperPeriod'], value: period },
      ]), true)
    },
    setWallpaperEnabled: value => set('wallpaperEnabled', Boolean(value)),
    setWallpaperPeriod: value => { if (isWallpaperPeriodPreference(value)) set('wallpaperPeriod', value) },
    setOpacity: value => set('wallpaperOpacity', clampOpacity(value)),
    setBlur: value => set('wallpaperBlurPx', clampBlur(value)),
    previewOpacity: value => preview('wallpaperOpacity', value === undefined ? undefined : clampOpacity(value)),
    previewBlur: value => preview('wallpaperBlurPx', value === undefined ? undefined : clampBlur(value)),
    setDecorativeDetails: value => set('decorativeDetails', Boolean(value)),
    setReduceMotion: value => set('reduceMotion', Boolean(value)),
    reset: () => {
      write(fields, null, () => settings.mutate(fields.map(field => ({ op: 'unset', path: [field] }))))
    },
    dispose: () => {
      if (disposed) return
      disposed = true
      unsubscribe()
      cancelSceneTimer()
      clearTimeout(slowTimer)
      stopThemeEffects?.()
      stopThemeEffects = undefined
      pending.clear()
      delete previews.wallpaperOpacity
      delete previews.wallpaperBlurPx
      clearAsukaPresentation()
      clearWallpaper()
      applied = undefined
    },
  }
}
