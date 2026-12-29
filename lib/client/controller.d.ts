import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import { type AsukaMode, type AsukaThemeSettings, type WallpaperPeriod, type WallpaperPeriodPreference } from '../shared/settings.js';
import type { AsukaSettingsViewState } from './settings/settings-store.js';
export interface AsukaThemeController {
    setMode(mode: AsukaMode): void;
    setScene(period: WallpaperPeriod): void;
    setWallpaperEnabled(value: boolean): void;
    setWallpaperPeriod(value: WallpaperPeriodPreference): void;
    setOpacity(value: number): void;
    setBlur(value: number): void;
    previewOpacity(value: number | undefined): void;
    previewBlur(value: number | undefined): void;
    setDecorativeDetails(value: boolean): void;
    setReduceMotion(value: boolean): void;
    reset(): void;
    dispose(): void;
}
interface AsukaThemeControllerOptions {
    settings: ConfigForm<AsukaThemeSettings>;
    syncView: (next: AsukaSettingsViewState) => void;
    installThemeEffects?: () => () => void;
}
/** Single source of truth for the Quick Row, Settings page, presentation, and wallpaper layer. */
export declare function createAsukaThemeController(options: AsukaThemeControllerOptions): AsukaThemeController;
export {};
//# sourceMappingURL=controller.d.ts.map