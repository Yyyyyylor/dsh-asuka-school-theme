import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { AsukaMode, WallpaperPeriod, WallpaperPeriodPreference } from '../../shared/settings.js';
import { type AsukaSettingsInjected } from './settings-store.js';
interface AsukaSectionInjected {
    setMode: (mode: AsukaMode) => void;
    setScene: (period: WallpaperPeriod) => void;
    setWallpaperEnabled: (value: boolean) => void;
    setWallpaperPeriod: (value: WallpaperPeriodPreference) => void;
    setOpacity: (value: number) => void;
    setBlur: (value: number) => void;
    previewOpacity: (value: number | undefined) => void;
    previewBlur: (value: number | undefined) => void;
    setDecorativeDetails: (value: boolean) => void;
    setReduceMotion: (value: boolean) => void;
    reset: () => void;
}
type AsukaSectionProps = PropsRuntime<'settings.section'> & AsukaSettingsInjected & PropsLocale<'settings.asuka-school'> & AsukaSectionInjected;
export declare function AsukaSection({ t, useAsukaSettings, setMode, setScene, setWallpaperEnabled, setWallpaperPeriod, setOpacity, setBlur, previewOpacity, previewBlur, setDecorativeDetails, setReduceMotion, reset, }: AsukaSectionProps): import("react").JSX.Element;
export declare function RangeRow({ label, value, min, max, suffix, disabled, onPreview, onCommit }: {
    label: string;
    value: number;
    min: number;
    max: number;
    suffix: string;
    disabled?: boolean;
    onPreview: (value: number | undefined) => void;
    onCommit: (value: number) => void;
}): import("react").JSX.Element;
export {};
//# sourceMappingURL=AsukaSection.d.ts.map