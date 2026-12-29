import { act } from 'react'
import { create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAsukaThemeController } from '../src/client/controller.js'
import { AsukaQuickRow } from '../src/client/settings/AsukaQuickRow.js'
import { AsukaSection, RangeRow } from '../src/client/settings/AsukaSection.js'
import { createAsukaSettingsStore } from '../src/client/settings/settings-store.js'
import { DEFAULT_ASUKA_SETTINGS, type AsukaThemeSettings } from '../src/shared/settings.js'

let frameCallbacks: Map<number, FrameRequestCallback>
let nextFrame: number

function renderRange(onPreview = vi.fn(), onCommit = vi.fn()): {
  input: () => ReactTestInstance
  onPreview: ReturnType<typeof vi.fn>
  onCommit: ReturnType<typeof vi.fn>
  renderer: ReactTestRenderer
} {
  let renderer!: ReactTestRenderer
  act(() => {
    renderer = create(<RangeRow label="Opacity" value={20} min={0} max={100} suffix="%" onPreview={onPreview} onCommit={onCommit} />)
  })
  return {
    input: () => renderer.root.findByType('input'),
    onPreview,
    onCommit,
    renderer,
  }
}

function change(input: ReactTestInstance, value: string): void {
  input.props.onChange({ currentTarget: { value } })
}

function drainFrames(): void {
  const callbacks = [...frameCallbacks.values()]
  frameCallbacks.clear()
  for (const callback of callbacks) callback(0)
}

describe('RangeRow', () => {
  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    frameCallbacks = new Map()
    nextFrame = 1
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      const handle = nextFrame++
      frameCallbacks.set(handle, callback)
      return handle
    })
    vi.stubGlobal('cancelAnimationFrame', (handle: number) => { frameCallbacks.delete(handle) })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('coalesces previews into one animation frame and debounces persistence for 140ms', () => {
    const view = renderRange()
    act(() => {
      change(view.input(), '35')
      change(view.input(), '48')
    })

    expect(frameCallbacks.size).toBe(1)
    act(drainFrames)
    expect(view.onPreview).toHaveBeenCalledTimes(1)
    expect(view.onPreview).toHaveBeenLastCalledWith(48)
    expect(view.input().props.value).toBe(48)

    act(() => { vi.advanceTimersByTime(139) })
    expect(view.onCommit).not.toHaveBeenCalled()
    act(() => { vi.advanceTimersByTime(1) })
    expect(view.onCommit).toHaveBeenCalledTimes(1)
    expect(view.onCommit).toHaveBeenCalledWith(48)
    act(() => { view.renderer.unmount() })
  })

  it.each(['onPointerUp', 'onKeyUp', 'onBlur'] as const)('flushes a pending commit through %s', handler => {
    const view = renderRange()
    act(() => { change(view.input(), '61') })
    act(() => { view.input().props[handler]({}) })

    expect(view.onCommit).toHaveBeenCalledTimes(1)
    expect(view.onCommit).toHaveBeenCalledWith(61)
    expect(frameCallbacks.size).toBe(0)
    act(() => { vi.advanceTimersByTime(200) })
    expect(view.onCommit).toHaveBeenCalledTimes(1)
    act(() => { view.renderer.unmount() })
  })

  it('cancels pending work and restores the persisted appearance on unmount', () => {
    const view = renderRange()
    act(() => { change(view.input(), '73') })
    act(drainFrames)
    expect(view.onPreview).toHaveBeenLastCalledWith(73)

    act(() => { view.renderer.unmount() })

    expect(view.onPreview).toHaveBeenLastCalledWith(undefined)
    expect(frameCallbacks.size).toBe(0)
    act(() => { vi.advanceTimersByTime(200) })
    expect(view.onCommit).not.toHaveBeenCalled()
  })

  it('keeps an in-progress local draft over stale props and adopts external updates when idle', () => {
    const view = renderRange()
    act(() => { change(view.input(), '67') })
    expect(view.input().props.value).toBe(67)

    // A stale persisted prop arriving while dragging must not overwrite the local draft.
    act(() => {
      view.renderer.update(<RangeRow label="Opacity" value={25} min={0} max={100} suffix="%" onPreview={view.onPreview} onCommit={view.onCommit} />)
    })
    expect(view.input().props.value).toBe(67)

    // Once committed and idle, subsequent persisted prop updates are adopted.
    act(() => { view.input().props.onPointerUp({}) })
    expect(view.onCommit).toHaveBeenCalledWith(67)
    act(() => {
      view.renderer.update(<RangeRow label="Opacity" value={42} min={0} max={100} suffix="%" onPreview={view.onPreview} onCommit={view.onCommit} />)
    })
    expect(view.input().props.value).toBe(42)
    act(() => { view.renderer.unmount() })
  })

  it('shares pending and restored values across both slots and restores the range after Host refusal', async () => {
    const value: AsukaThemeSettings = { ...DEFAULT_ASUKA_SETTINGS, mode: 'after-class', wallpaperPeriod: 'morning' }
    let writable = true
    let notify = () => {}
    let refuseScene!: (accepted: boolean) => void
    const scope = {
      getSnapshot: () => ({ status: 'ready' as const, value, writable, revision: 1 }),
      subscribe: (listener: () => void) => { notify = listener; return () => {} },
      set: vi.fn().mockResolvedValue(false),
      mutate: () => new Promise<boolean>(resolve => { refuseScene = resolve }),
    }
    const store = createAsukaSettingsStore()
    const controller = createAsukaThemeController({ settings: scope as never, syncView: store.sync })
    const props = { ...controller, useAsukaSettings: store.useAsukaSettings, t: (key: string) => key }
    let quick!: ReactTestRenderer
    let section!: ReactTestRenderer
    const quickSelection = () => quick.root.findAllByProps({ 'aria-pressed': true })[0]
    const sectionSelection = () => section.root.findAllByProps({ 'aria-pressed': true })[0]
    const opacity = () => section.root.findAllByProps({ type: 'range' })[0]
    try {
      act(() => { quick = create(<AsukaQuickRow {...props as never} />) })
      act(() => { quick.root.findAllByType('button')[3].props.onClick() })
      // The section's first mount must see the controller's pending selection,
      // not replace it with the older Host value.
      act(() => { section = create(<AsukaSection {...props as never} />) })
      expect(quickSelection().children).toEqual(['scene.night'])
      expect(sectionSelection().findByType('b').children).toEqual(['scene.night'])
      act(() => { vi.advanceTimersByTime(2999) })
      expect(quick.root.findAllByProps({ role: 'status' })).toHaveLength(0)
      act(() => { vi.advanceTimersByTime(1) })
      for (const component of [quick, section]) {
        expect(component.root.findByProps({ role: 'status' }).children).toEqual(['section.savingSlowly'])
      }
      await act(async () => { refuseScene(false) })
      expect(section.root.findAllByProps({ role: 'status' })).toHaveLength(0)
      expect(quickSelection().children).toEqual(['scene.morning'])
      expect(sectionSelection().findByType('b').children).toEqual(['scene.morning'])
      expect(quick.root.findByProps({ role: 'alert' }).children).toEqual(['section.writeFailed'])
      expect(section.root.findByProps({ role: 'alert' }).children).toEqual(['section.writeFailed'])

      act(() => { change(opacity(), '74') })
      act(drainFrames)
      await act(async () => { opacity().props.onPointerUp() })
      expect(opacity().props.value).toBe(value.wallpaperOpacity * 100)
      expect(scope.set).toHaveBeenCalledWith('wallpaperOpacity', 0.74)

      act(() => { change(opacity(), '90') })
      act(() => { writable = false; notify() })
      expect(opacity().props.value).toBe(value.wallpaperOpacity * 100)
      expect(opacity().props.disabled).toBe(true)
      expect(quick.root.findAllByType('button').every(button => button.props.disabled)).toBe(true)
      expect(section.root.findByProps({ role: 'status' }).children).toEqual(['section.readOnly'])
      act(() => { vi.advanceTimersByTime(200) })
      expect(scope.set).toHaveBeenCalledTimes(1)
    } finally {
      act(() => { quick?.unmount(); section?.unmount() })
      controller.dispose()
    }
  })
})
