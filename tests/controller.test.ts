import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const presentation = vi.hoisted(() => ({ apply: vi.fn(), clear: vi.fn() }))
const wallpaper = vi.hoisted(() => ({ apply: vi.fn(), clear: vi.fn(), updateAppearance: vi.fn() }))

vi.mock('../src/client/presentation.js', () => ({
  applyAsukaPresentation: presentation.apply,
  clearAsukaPresentation: presentation.clear,
}))
vi.mock('../src/client/wallpaper/runtime.js', () => ({
  applyWallpaper: wallpaper.apply,
  clearWallpaper: wallpaper.clear,
  updateWallpaperAppearance: wallpaper.updateAppearance,
}))

import { createAsukaThemeController } from '../src/client/controller.js'
import { DEFAULT_ASUKA_SETTINGS, type AsukaThemeSettings } from '../src/shared/settings.js'
import type { AsukaSettingsViewState } from '../src/client/settings/settings-store.js'

describe('Asuka theme controller', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })
  afterEach(() => vi.useRealTimers())

  it('keeps one scene selected while its atomic three-field mutation settles', async () => {
    let value: AsukaThemeSettings = {
      mode: 'off', wallpaperEnabled: true, wallpaperPeriod: 'auto', wallpaperOpacity: 0.2, wallpaperBlurPx: 0, decorativeDetails: true, reduceMotion: false,
    }
    const watchers = new Set<() => void>()
    const writes: Array<[string, unknown]> = []
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, revision: 1, base: {}, user: {}, writable: true, mode: 'host' as const }),
      subscribe: (listener: () => void) => { watchers.add(listener); return () => watchers.delete(listener) },
      set: async (field: string, next: unknown) => {
        writes.push([field, next])
        value = { ...value, [field]: next }
        watchers.forEach(listener => listener())
        return true
      },
      mutate: async (ops: Array<{ op: string, path: string[], value?: unknown }>) => {
        for (const op of ops) {
          writes.push([op.path[0], op.value])
          value = { ...value, [op.path[0]]: op.value }
        }
        watchers.forEach(listener => listener())
        return true
      },
      unset: async () => true,
    }
    const views: AsukaSettingsViewState[] = []
    const controller = createAsukaThemeController({
      settings: scope as never,
      syncView: view => views.push(view),
    })

    expect(views).toHaveLength(1)
    const beforeScene = views.length

    controller.setScene('noon')
    await Promise.resolve()
    await Promise.resolve()

    expect(writes).toContainEqual(['mode', 'after-class'])
    expect(writes).toContainEqual(['wallpaperEnabled', true])
    expect(writes).toContainEqual(['wallpaperPeriod', 'noon'])
    expect(value).toMatchObject({ mode: 'after-class', wallpaperEnabled: true, wallpaperPeriod: 'noon' })
    expect(views.slice(beforeScene).every(view => view.settings.mode === 'after-class' && view.settings.wallpaperPeriod === 'noon')).toBe(true)

    controller.setMode('off')
    await Promise.resolve()

    expect(writes).toContainEqual(['mode', 'off'])
    controller.dispose()
  })

  it('applies opacity changes without rewriting theme tokens or resetting the auto timer', async () => {
    vi.useFakeTimers()
    let value: AsukaThemeSettings = {
      mode: 'after-class', wallpaperEnabled: true, wallpaperPeriod: 'auto', wallpaperOpacity: 0.2, wallpaperBlurPx: 0, decorativeDetails: true, reduceMotion: false,
    }
    const watchers = new Set<() => void>()
    const writes: Array<[string, unknown]> = []
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, revision: 1, base: {}, user: {}, writable: true, mode: 'host' as const }),
      subscribe: (listener: () => void) => { watchers.add(listener); return () => watchers.delete(listener) },
      set: async (field: string, next: unknown) => {
        writes.push([field, next])
        value = { ...value, [field]: next }
        watchers.forEach(listener => listener())
        return true
      },
      mutate: async (ops: Array<{ op: string, path: string[], value?: unknown }>) => {
        for (const op of ops) {
          writes.push([op.path[0], op.value])
          value = { ...value, [op.path[0]]: op.value }
        }
        watchers.forEach(listener => listener())
        return true
      },
      unset: async () => true,
    }
    const controller = createAsukaThemeController({ settings: scope as never, syncView: () => undefined })

    expect(presentation.apply).toHaveBeenCalledTimes(1)
    expect(wallpaper.apply).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(1)

    controller.setOpacity(0.437)
    await Promise.resolve()

    expect(writes).toContainEqual(['wallpaperOpacity', 0.44])
    expect(presentation.apply).toHaveBeenCalledTimes(1)
    expect(wallpaper.apply).toHaveBeenCalledTimes(1)
    expect(wallpaper.updateAppearance).toHaveBeenLastCalledWith(0.44, 0, expect.any(String))
    expect(vi.getTimerCount()).toBe(1)

    controller.previewBlur(7.6)
    expect(wallpaper.updateAppearance).toHaveBeenLastCalledWith(0.44, 8, expect.any(String))
    expect(writes).not.toContainEqual(['wallpaperBlurPx', 8])

    controller.dispose()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('does not resync a rejected scene write or send a queued edit after disposal', async () => {
    let rejectWrite: ((reason?: unknown) => void) | undefined
    const failedWrite = new Promise<void>((_resolve, reject) => { rejectWrite = reject })
    const value: AsukaThemeSettings = {
      mode: 'off', wallpaperEnabled: false, wallpaperPeriod: 'auto', wallpaperOpacity: 0.2, wallpaperBlurPx: 0, decorativeDetails: true, reduceMotion: false,
    }
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, revision: 1, base: {}, user: {}, writable: true, mode: 'host' as const }),
      subscribe: () => () => undefined,
      set: vi.fn(() => failedWrite),
      mutate: () => failedWrite,
      unset: async () => true,
    }
    const views: AsukaSettingsViewState[] = []
    const controller = createAsukaThemeController({ settings: scope as never, syncView: view => views.push(view) })

    controller.setScene('night')
    controller.setBlur(8)
    expect(views).toHaveLength(3)
    controller.dispose()
    rejectWrite?.(new Error('host closed'))
    await Promise.resolve()
    await Promise.resolve()

    expect(views).toHaveLength(3)
    expect(scope.set).not.toHaveBeenCalled()
    expect(wallpaper.apply).toHaveBeenCalledTimes(2)
  })

  it('restores accepted settings when ConfigForm refuses a scene and resets in one mutation', async () => {
    const value = { ...DEFAULT_ASUKA_SETTINGS }
    const mutate = vi.fn().mockResolvedValue(false)
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, revision: 1, writable: true }),
      subscribe: () => () => undefined,
      mutate,
    }
    const views: AsukaSettingsViewState[] = []
    const controller = createAsukaThemeController({ settings: scope as never, syncView: view => views.push(view) })
    controller.setScene('night')
    expect(views.at(-1)?.settings.wallpaperPeriod).toBe('night')
    await Promise.resolve()
    expect(views.at(-1)?.settings).toEqual(DEFAULT_ASUKA_SETTINGS)
    expect(views.at(-1)?.writeFailed).toBe(true)
    expect(mutate).toHaveBeenCalledTimes(1)
    expect(mutate.mock.calls[0][0]).toHaveLength(3)
    controller.reset()
    expect(mutate.mock.calls[1][0]).toEqual(Object.keys(DEFAULT_ASUKA_SETTINGS).map(field => ({ op: 'unset', path: [field] })))
    expect(views.at(-1)?.writeFailed).toBe(false)
    await Promise.resolve()
    expect(views.at(-1)?.writeFailed).toBe(true)
    controller.dispose()
  })

  it('does not let an older refused mutation erase a newer pending scene', async () => {
    const replies: Array<(accepted: boolean) => void> = []
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value: DEFAULT_ASUKA_SETTINGS, revision: 1, writable: true }),
      subscribe: () => () => undefined,
      mutate: () => new Promise<boolean>(resolve => { replies.push(resolve) }),
    }
    const views: AsukaSettingsViewState[] = []
    const controller = createAsukaThemeController({ settings: scope as never, syncView: view => views.push(view) })
    controller.setScene('morning')
    controller.setScene('night')
    expect(replies).toHaveLength(1)
    replies[0](false)
    await Promise.resolve()
    expect(views.at(-1)?.settings.wallpaperPeriod).toBe('night')
    expect(views.at(-1)?.writeFailed).toBe(false)
    replies[1](false)
    await Promise.resolve()
    expect(views.at(-1)?.settings).toEqual(DEFAULT_ASUKA_SETTINGS)
    controller.dispose()
  })

  it.each([
    ['morning', 'noon'], ['morning', 'night'],
  ] as const)('keeps the first in-flight and last unsent %s/%s scene atomic', async (first, second) => {
    let value = { ...DEFAULT_ASUKA_SETTINGS }
    let revision = 1
    const watchers = new Set<() => void>()
    const replies: Array<() => void> = []
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, revision, writable: true }),
      subscribe: (listener: () => void) => { watchers.add(listener); return () => watchers.delete(listener) },
      mutate: (ops: Array<{ path: string[], value: unknown }>) => new Promise<boolean>(resolve => {
        replies.push(() => {
          for (const op of ops) value = { ...value, [op.path[0]]: op.value }
          revision += 1
          watchers.forEach(listener => listener())
          resolve(true)
        })
      }),
    }
    const views: AsukaSettingsViewState[] = []
    const controller = createAsukaThemeController({ settings: scope as never, syncView: view => views.push(view) })
    for (const period of [first, second, first, second, first]) controller.setScene(period)
    const beforeAcknowledgements = views.length
    const presentationCount = presentation.apply.mock.calls.length
    const wallpaperCount = wallpaper.apply.mock.calls.length
    for (let index = 0; index < 2; index += 1) {
      expect(replies).toHaveLength(index + 1)
      replies[index]()
      await Promise.resolve()
      expect(views.at(-1)?.settings.wallpaperPeriod).toBe(first)
    }
    expect(views.slice(beforeAcknowledgements).every(view => view.settings.wallpaperPeriod === first)).toBe(true)
    expect(replies).toHaveLength(2)
    expect(presentation.apply).toHaveBeenCalledTimes(presentationCount)
    expect(wallpaper.apply).toHaveBeenCalledTimes(wallpaperCount)

    // Once the final request settles, later Host changes must be observed normally.
    value = { ...value, wallpaperPeriod: second }
    watchers.forEach(listener => listener())
    expect(views.at(-1)?.settings.wallpaperPeriod).toBe(second)
    controller.dispose()
  })

  it('owns one set of effects across activation, rollback, off and disposal', async () => {
    const stop = vi.fn()
    const installThemeEffects = vi.fn(() => stop)
    let value: AsukaThemeSettings = { ...DEFAULT_ASUKA_SETTINGS }
    let notify = () => {}
    const scope = {
      getSnapshot: () => ({ status: 'ready', value, writable: true }),
      subscribe: (listener: () => void) => { notify = listener; return () => {} },
      set: async () => false,
    }
    const controller = createAsukaThemeController({ settings: scope as never, syncView: vi.fn(), installThemeEffects })
    expect(installThemeEffects).not.toHaveBeenCalled()
    value = { ...value, mode: 'after-class', wallpaperPeriod: 'morning' }
    notify()
    value = { ...value, wallpaperPeriod: 'night' }
    notify()
    expect(installThemeEffects).toHaveBeenCalledOnce()
    expect(presentation.apply).toHaveBeenLastCalledWith('after-class', 'night', false)
    controller.setMode('off')
    expect(stop).toHaveBeenCalledOnce()
    await Promise.resolve()
    expect(installThemeEffects).toHaveBeenCalledTimes(2)
    value = { ...value, mode: 'off' }
    notify()
    notify()
    expect(stop).toHaveBeenCalledTimes(2)
    value = { ...value, mode: 'tokyo3-night' }
    notify()
    controller.dispose()
    controller.dispose()
    expect(stop).toHaveBeenCalledTimes(3)
  })

  it('bounds unsent edits and preserves reset, scene and subsequent overrides', async () => {
    vi.useFakeTimers()
    const first = Promise.withResolvers<boolean>()
    const set = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue(true)
    const mutate = vi.fn().mockResolvedValue(true)
    const scope = {
      getSnapshot: () => ({ status: 'ready', value: DEFAULT_ASUKA_SETTINGS, writable: true }),
      subscribe: () => () => {}, set, mutate,
    }
    const syncView = vi.fn()
    const controller = createAsukaThemeController({ settings: scope as never, syncView })
    controller.setOpacity(0.1)
    controller.setBlur(2)
    controller.setScene('night')
    controller.reset()
    controller.setScene('morning')
    controller.setWallpaperEnabled(false)
    for (let i = 1; i <= 100; i++) {
      controller.setBlur(i % 20)
      controller.setOpacity(i / 100)
    }
    expect(set.mock.calls).toEqual([['wallpaperOpacity', 0.1]])
    expect(mutate).not.toHaveBeenCalled()
    expect(syncView.mock.lastCall?.[0].settings).toMatchObject({
      mode: 'after-class', wallpaperPeriod: 'morning', wallpaperEnabled: false, wallpaperOpacity: 1, wallpaperBlurPx: 0,
    })
    first.resolve(false)
    await vi.runAllTimersAsync()
    expect(mutate.mock.calls.map(([ops]) => ops.map((op: { op: string }) => op.op))).toEqual([
      Object.keys(DEFAULT_ASUKA_SETTINGS).map(() => 'unset'), ['set', 'set', 'set'],
    ])
    expect(set.mock.calls.slice(1)).toEqual([['wallpaperEnabled', false], ['wallpaperBlurPx', 0], ['wallpaperOpacity', 1]])
    expect(syncView.mock.lastCall?.[0]).toMatchObject({ savingSlowly: false, writeFailed: false })
    controller.dispose()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('keeps Auto and the shared selection in sync while a ready form is read-only and wallpaper is off', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 2, 16, 59, 59))
    const set = vi.fn()
    const mutate = vi.fn()
    const value: AsukaThemeSettings = { ...DEFAULT_ASUKA_SETTINGS, mode: 'after-class', wallpaperEnabled: false }
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, writable: false, revision: 3 }),
      subscribe: () => () => undefined,
      set, mutate,
    }
    const syncView = vi.fn<(next: AsukaSettingsViewState) => void>()
    const controller = createAsukaThemeController({ settings: scope as never, syncView })

    expect(syncView).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'ready', writable: false, scene: 'noon' }))
    vi.advanceTimersByTime(1000)
    expect(syncView).toHaveBeenLastCalledWith(expect.objectContaining({ settings: value, scene: 'night' }))
    expect(presentation.apply).toHaveBeenLastCalledWith('tokyo3-night', 'night', false)
    expect(wallpaper.apply).toHaveBeenLastCalledWith(value, 'night')

    controller.setMode('off')
    controller.setScene('morning')
    controller.setWallpaperEnabled(true)
    controller.setWallpaperPeriod('morning')
    controller.previewOpacity(0.5)
    controller.setOpacity(0.5)
    controller.setBlur(8)
    controller.setDecorativeDetails(false)
    controller.setReduceMotion(true)
    controller.reset()
    expect(set).not.toHaveBeenCalled()
    expect(mutate).not.toHaveBeenCalled()
    expect(wallpaper.updateAppearance).not.toHaveBeenCalled()
    controller.dispose()
  })

  it('rolls a failed range commit back without erasing a newer draft or the other preview', async () => {
    const value: AsukaThemeSettings = { ...DEFAULT_ASUKA_SETTINGS, mode: 'after-class', wallpaperPeriod: 'morning' }
    const set = vi.fn()
    let refuse!: (accepted: boolean) => void
    set.mockImplementationOnce(() => new Promise<boolean>(resolve => { refuse = resolve }))
    set.mockRejectedValueOnce(new Error('transport disconnected'))
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, writable: true, revision: 1 }),
      subscribe: () => () => undefined,
      set,
    }
    const syncView = vi.fn<(next: AsukaSettingsViewState) => void>()
    const controller = createAsukaThemeController({ settings: scope as never, syncView })
    controller.previewOpacity(0.78)
    controller.setOpacity(0.78)
    controller.previewBlur(7)
    controller.previewOpacity(0.84)
    refuse(false)
    await Promise.resolve()
    expect(syncView).toHaveBeenLastCalledWith(expect.objectContaining({ settings: value, writeFailed: true }))
    expect(wallpaper.updateAppearance).toHaveBeenLastCalledWith(0.84, 7, 'morning')

    controller.previewOpacity(undefined)
    expect(wallpaper.updateAppearance).toHaveBeenLastCalledWith(value.wallpaperOpacity, 7, 'morning')
    controller.setBlur(7)
    await Promise.resolve()
    expect(wallpaper.updateAppearance).toHaveBeenLastCalledWith(value.wallpaperOpacity, value.wallpaperBlurPx, 'morning')
    expect(syncView).toHaveBeenLastCalledWith(expect.objectContaining({ settings: value, writeFailed: true }))
    controller.dispose()
  })

  it('retains a confirmed opacity and unrelated Host changes when a queued blur rejects', async () => {
    let value: AsukaThemeSettings = { ...DEFAULT_ASUKA_SETTINGS, mode: 'after-class', wallpaperPeriod: 'morning' }
    let notify = () => {}
    let generation = 0
    const ackOpacity = Promise.withResolvers<void>()
    const rejectBlur = Promise.withResolvers<boolean>()
    const set = vi.fn((field: string, next: number) => {
      const id = ++generation
      if (field === 'wallpaperBlurPx') return rejectBlur.promise
      return ackOpacity.promise.then(() => {
        // Like ConfigForm, an accepted write publishes only if another
        // write hasn't been submitted yet. Transport failure doesn't publish.
        if (id === generation) {
          value = { ...value, wallpaperOpacity: next }
          notify()
        }
        return true
      })
    })
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, writable: true, revision: 1 }),
      subscribe: (listener: () => void) => { notify = listener; return () => {} },
      set,
    }
    const syncView = vi.fn<(next: AsukaSettingsViewState) => void>()
    const controller = createAsukaThemeController({ settings: scope as never, syncView })
    controller.setOpacity(0.78)
    controller.setBlur(7)
    expect(set.mock.calls).toEqual([['wallpaperOpacity', 0.78]])
    expect(wallpaper.updateAppearance).toHaveBeenLastCalledWith(0.78, 7, 'morning')

    ackOpacity.resolve()
    await ackOpacity.promise
    await Promise.resolve()
    expect(set.mock.calls).toEqual([['wallpaperOpacity', 0.78], ['wallpaperBlurPx', 7]])
    value = { ...value, decorativeDetails: false }
    notify()
    rejectBlur.reject(new Error('transport disconnected'))
    await Promise.resolve()
    expect(syncView).toHaveBeenLastCalledWith(expect.objectContaining({
      settings: expect.objectContaining({ wallpaperOpacity: 0.78, wallpaperBlurPx: 0, decorativeDetails: false }),
      writeFailed: true,
    }))
    expect(wallpaper.updateAppearance).toHaveBeenLastCalledWith(0.78, 0, 'morning')

    value = { ...value, wallpaperOpacity: 0.44 }
    notify()
    expect(wallpaper.updateAppearance).toHaveBeenLastCalledWith(0.44, 0, 'morning')
    controller.dispose()
  })
})
