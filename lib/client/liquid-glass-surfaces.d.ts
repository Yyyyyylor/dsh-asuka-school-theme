import type { WallpaperPeriod } from '../shared/settings.js';
export declare const MORE_HEADING = "[data-plugin-panel] > header[data-window-drag]:has(+ [data-plugin-body])";
export declare const PAGE_HEADING: string;
export declare const PAGE_SCROLL = "[data-plugin-body], [data-testid=\"task-manager-page\"] [class*=\"_pageScroll\"]";
export declare const ACTIVE_COMPOSER = "[data-conversation-variant='main'][data-content-phase='active'] [data-composer-seat] [data-composer-card]";
export declare const WEBGL_SURFACE_SELECTOR: string;
export declare const CSS_GLASS_SURFACE_SELECTOR: string;
export type LiquidSurfaceKind = 'sidebar' | 'session-panel' | 'header' | 'rightbar' | 'hero-composer' | 'active-composer' | 'page-heading' | 'page-body';
export interface RectLike {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
}
export interface SurfaceGeometry {
    element: HTMLElement;
    kind: LiquidSurfaceKind;
    rect: RectLike;
    clip: RectLike;
    radius: number;
    bevel: number;
    opacity?: number;
    /** Side facing DockKit's zero-width split track; zero for unsplit surfaces. */
    innerEdge: -1 | 0 | 1;
}
export declare function classifyLiquidSurface(element: Element): LiquidSurfaceKind | undefined;
export declare function liquidBevel(width: number, height: number, kind: LiquidSurfaceKind): number;
export declare function pageGlassRects(scroll: RectLike, heading: RectLike, gap: number, external?: boolean): {
    heading: {
        left: number;
        right: number;
        width: number;
        top: number;
        bottom: number;
        height: number;
    };
    body: RectLike;
};
export declare function intersectRects(...rects: RectLike[]): RectLike;
export declare function coverTransform(imageWidth: number, imageHeight: number, viewportWidth: number, viewportHeight: number): {
    scale: number;
    width: number;
    height: number;
    offsetX: number;
    offsetY: number;
};
export declare function presentationPalette(themeAttr: string | null, sceneAttr: string | null): WallpaperPeriod;
export declare function sceneTint(period: WallpaperPeriod, opacity: number): [number, number, number, number];
export declare function parseMaskStop(color: string): [number, number, number, number];
//# sourceMappingURL=liquid-glass-surfaces.d.ts.map