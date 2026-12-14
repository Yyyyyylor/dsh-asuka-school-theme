import type { WallpaperPeriod } from '../../shared/settings.js';
import type { WallpaperLayerProfile } from '../../shared/wallpapers.js';
export interface WallpaperVisualState {
    enabled: boolean;
    period: WallpaperPeriod;
    opacity: number;
    blurPx: number;
    profile: WallpaperLayerProfile;
    currentImage?: HTMLImageElement;
    previousImage?: HTMLImageElement;
    previousPeriod?: WallpaperPeriod;
    previousProfile?: WallpaperLayerProfile;
    transitionStartedAt: number;
    transitionDurationMs: number;
}
type Subscriber = (state: WallpaperVisualState | undefined) => void;
export declare function readWallpaperVisualState(): WallpaperVisualState | undefined;
export declare function publishWallpaperVisualState(next: WallpaperVisualState | undefined): void;
export declare function subscribeWallpaperVisualState(subscriber: Subscriber): () => void;
export {};
//# sourceMappingURL=optics-state.d.ts.map