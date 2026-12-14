import type { WallpaperPeriod } from '../../shared/settings.js'
import type { WallpaperLayerProfile } from '../../shared/wallpapers.js'

export interface WallpaperVisualState {
  enabled: boolean
  period: WallpaperPeriod
  opacity: number
  blurPx: number
  profile: WallpaperLayerProfile
  currentImage?: HTMLImageElement
  previousImage?: HTMLImageElement
  previousPeriod?: WallpaperPeriod
  previousProfile?: WallpaperLayerProfile
  transitionStartedAt: number
  transitionDurationMs: number
}

type Subscriber = (state: WallpaperVisualState | undefined) => void

let state: WallpaperVisualState | undefined
const subscribers = new Set<Subscriber>()

export function readWallpaperVisualState(): WallpaperVisualState | undefined {
  return state
}

export function publishWallpaperVisualState(next: WallpaperVisualState | undefined): void {
  state = next
  for (const subscriber of subscribers) subscriber(next)
}

export function subscribeWallpaperVisualState(subscriber: Subscriber): () => void {
  subscribers.add(subscriber)
  if (state !== undefined) subscriber(state)
  return () => subscribers.delete(subscriber)
}
