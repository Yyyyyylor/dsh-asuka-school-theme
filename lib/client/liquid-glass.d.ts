export interface GlassHighlight {
    x: number;
    y: number;
    strength: number;
}
/** Retained as a small public geometry helper for callers that use the rim model. */
export declare function glassHighlight(width: number, height: number, x: number, y: number): GlassHighlight;
export declare function crossfadeEase(progress: number): number;
export declare function installLiquidGlass(root?: Document): () => void;
//# sourceMappingURL=liquid-glass.d.ts.map