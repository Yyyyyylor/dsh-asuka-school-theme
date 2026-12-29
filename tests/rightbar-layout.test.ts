import { describe, expect, it, vi } from 'vitest'
import { installNarrowRightbarLayout, matchesRightbarShortcut, narrowRightbarWidths } from '../src/client/rightbar-layout.js'

it('tracks a wide frame across resize-only breakpoint crossings and releases detached frames', () => {
  const resize = { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() }
  let resized!: () => void
  let flush!: () => void
  const view = Object.assign(new EventTarget(), {
    ResizeObserver: class { constructor(cb: () => void) { resized = cb; return resize } },
    MutationObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame(cb: () => void) { flush = cb; return 1 },
    cancelAnimationFrame: vi.fn(),
  })
  let width = 1024
  const attrs = new Map<string, string>()
  const styles = new Map<string, string>()
  const frame = {
    getBoundingClientRect: () => ({ width }),
    querySelector: () => panel,
    getAttribute: (key: string) => attrs.get(key) ?? null,
    setAttribute: attrs.set.bind(attrs), removeAttribute: attrs.delete.bind(attrs),
    style: {
      gridTemplateColumns: '56px 1fr 0px',
      getPropertyValue: (key: string) => styles.get(key) ?? '',
      getPropertyPriority: () => '',
      setProperty: styles.set.bind(styles), removeProperty: styles.delete.bind(styles),
    },
  }
  const panel = { hasAttribute: () => true, querySelector: () => null }
  const frames = [frame]
  const root = Object.assign(new EventTarget(), {
    defaultView: view, body: { hasAttribute: () => true }, querySelectorAll: () => frames,
  })
  const dispose = installNarrowRightbarLayout(root as unknown as Document)
  expect(resize.observe).toHaveBeenCalledWith(frame)
  for (width of [767, 768, 640, 0, 600]) {
    resized()
    flush()
    const narrow = width > 0 && width < 768
    expect(attrs.get('data-asuka-narrow-rightbar')).toBe(narrow ? 'push' : undefined)
    expect(styles.size).toBe(narrow ? 4 : 0)
    expect(resize.unobserve).not.toHaveBeenCalled()
  }
  frames.pop()
  resized()
  flush()
  expect(resize.unobserve).toHaveBeenCalledWith(frame)
  expect(attrs.size + styles.size).toBe(0)
  resized()
  dispose()
  expect(view.cancelAnimationFrame).toHaveBeenCalledWith(1)
  expect(resize.disconnect).toHaveBeenCalledOnce()
})

describe('narrow rightbar room', () => {
  it.each([735, 620, 375])('shares the %ipx frame without covering its main column', width => {
    const { left, right } = narrowRightbarWidths(width, 56)
    expect(left).toBe(56)
    expect(right).toBeCloseTo((width - 56) * 0.45)
    expect(width - left - right).toBeGreaterThan(right)
  })
  it('keeps an expanded left sidebar and bounds invalid or large available room', () => {
    expect(narrowRightbarWidths(735, 280)).toEqual({ left: 280, right: 204.75 })
    expect(narrowRightbarWidths(0, 56)).toEqual({ left: 0, right: 0 })
    expect(narrowRightbarWidths(1280, -1)).toEqual({ left: 0, right: 340 })
  })
})

describe('narrow rightbar fullscreen shortcut', () => {
  const key = (patch: Partial<KeyboardEvent> = {}) => ({
    key: 'Enter', code: 'Enter', ctrlKey: true, altKey: true, shiftKey: false, metaKey: false,
    isComposing: false, keyCode: 13, getModifierState: () => false, ...patch,
  }) as KeyboardEvent

  it('uses the effective host binding rather than hardcoding Ctrl+Alt+Enter', () => {
    expect(matchesRightbarShortcut(key(), 'Control+Alt+Enter')).toBe(true)
    expect(matchesRightbarShortcut(key({ ctrlKey: false, metaKey: true }), 'Meta+Alt+Enter')).toBe(true)
    expect(matchesRightbarShortcut(key({ key: 'F', code: 'KeyF', altKey: false, shiftKey: true }), 'Control+Shift+F')).toBe(true)
    expect(matchesRightbarShortcut(key(), '')).toBe(false)
    expect(matchesRightbarShortcut(key(), 'Control+Enter')).toBe(false)
    expect(matchesRightbarShortcut(key({ shiftKey: true }), 'Control+Alt+Enter')).toBe(false)
    expect(matchesRightbarShortcut(key({ code: 'NumpadEnter' }), 'Control+Alt+Enter')).toBe(false)
  })

  it('leaves composition and AltGraph input alone', () => {
    expect(matchesRightbarShortcut(key({ isComposing: true }), 'Control+Alt+Enter')).toBe(false)
    expect(matchesRightbarShortcut(key({ keyCode: 229 }), 'Control+Alt+Enter')).toBe(false)
    expect(matchesRightbarShortcut(key({ getModifierState: () => true }), 'Control+Alt+Enter')).toBe(false)
  })
})
