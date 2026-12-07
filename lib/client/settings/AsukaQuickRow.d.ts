import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { AsukaMode, WallpaperPeriod } from '../../shared/settings.js';
import { type AsukaSettingsInjected } from './settings-store.js';
interface AsukaQuickRowInjected {
    setMode: (mode: AsukaMode) => void;
    setScene: (period: WallpaperPeriod) => void;
}
type AsukaQuickRowProps = PropsRuntime<'settings.general.item'> & AsukaSettingsInjected & PropsLocale<'settings.asuka-school'> & AsukaQuickRowInjected;
export declare function AsukaQuickRow({ t, useAsukaSettings, setMode, setScene }: AsukaQuickRowProps): import("react").JSX.Element;
export {};
//# sourceMappingURL=AsukaQuickRow.d.ts.map