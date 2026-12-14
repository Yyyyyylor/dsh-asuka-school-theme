import type { SurfaceGeometry } from './liquid-glass-surfaces.js';
import type { WallpaperVisualState } from './wallpaper/optics-state.js';
export interface GlassPointerState {
    x: number;
    y: number;
    active: boolean;
    element?: HTMLElement;
}
export interface GlassRippleState {
    x: number;
    y: number;
    startedAt: number;
}
export interface GlassRenderOptions {
    surfaces: readonly SurfaceGeometry[];
    wallpaper: WallpaperVisualState;
    palette: WallpaperVisualState['period'];
    now: number;
    crossfade: number;
    pointer?: GlassPointerState;
    ripples: ReadonlyMap<HTMLElement, readonly GlassRippleState[]>;
    decorativeDetails: boolean;
    baseColor: [number, number, number];
}
export interface LiquidGlassWebGL {
    readonly canvas: HTMLCanvasElement;
    readonly lost: boolean;
    readonly ready: boolean;
    render(options: GlassRenderOptions): void;
    rebuildWallpaper(state: WallpaperVisualState): void;
    destroy(loseContext?: boolean): void;
}
export declare function createLiquidGlassWebGL(root: Document, onContextLost: () => void, onContextRestored: () => void): LiquidGlassWebGL | undefined;
//# sourceMappingURL=liquid-glass-webgl.d.ts.map