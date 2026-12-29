import { type AsukaThemeSettings, type WallpaperPeriod } from '../../shared/settings.js';
export interface AsukaSettingsViewState {
    status: 'loading' | 'ready' | 'unavailable';
    writable: boolean;
    settings: AsukaThemeSettings;
    scene: 'off' | WallpaperPeriod;
    writeFailed: boolean;
    savingSlowly: boolean;
}
export interface AsukaSettingsInjected {
    useAsukaSettings(): AsukaSettingsViewState;
}
export declare function availabilityMessage({ status, writable }: AsukaSettingsViewState): "section.loading" | "section.unavailable" | "section.readOnly" | undefined;
/** One controller-owned view for both settings slots; rendering never writes to it. */
export declare function createAsukaSettingsStore(): {
    sync(next: AsukaSettingsViewState): void;
    useAsukaSettings: () => AsukaSettingsViewState;
};
//# sourceMappingURL=settings-store.d.ts.map