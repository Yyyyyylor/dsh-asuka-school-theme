import { createSnapshotStore, shallowEqual } from '@deepseek-ai/dsh-client-store'
import { useSyncExternalStore } from 'react'
import { DEFAULT_ASUKA_SETTINGS, type AsukaThemeSettings, type WallpaperPeriod } from '../../shared/settings.js'

export interface AsukaSettingsViewState {
  status: 'loading' | 'ready' | 'unavailable'
  writable: boolean
  settings: AsukaThemeSettings
  scene: 'off' | WallpaperPeriod
  writeFailed: boolean
  savingSlowly: boolean
}

export interface AsukaSettingsInjected {
  useAsukaSettings(): AsukaSettingsViewState
}

export function availabilityMessage({ status, writable }: AsukaSettingsViewState) {
  if (status === 'loading') return 'section.loading'
  if (status === 'unavailable') return 'section.unavailable'
  if (!writable) return 'section.readOnly'
  return undefined
}

/** One controller-owned view for both settings slots; rendering never writes to it. */
export function createAsukaSettingsStore() {
  const store = createSnapshotStore<AsukaSettingsViewState>({
    status: 'loading',
    writable: false,
    settings: { ...DEFAULT_ASUKA_SETTINGS },
    scene: 'off',
    writeFailed: false,
    savingSlowly: false,
  })
  return {
    sync(next: AsukaSettingsViewState): void {
      const current = store.getSnapshot()
      if (shallowEqual(current.settings, next.settings)) next = { ...next, settings: current.settings }
      if (!shallowEqual(current, next)) store.set(next)
    },
    useAsukaSettings: () => useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot),
  }
}
