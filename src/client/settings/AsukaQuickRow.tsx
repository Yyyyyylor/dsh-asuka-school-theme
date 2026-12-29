import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { AsukaMode, WallpaperPeriod } from '../../shared/settings.js'
import { availabilityMessage, type AsukaSettingsInjected } from './settings-store.js'

interface AsukaQuickRowInjected {
  setMode: (mode: AsukaMode) => void
  setScene: (period: WallpaperPeriod) => void
}

type AsukaQuickRowProps = PropsRuntime<'settings.general.item'>
  & AsukaSettingsInjected
  & PropsLocale<'settings.asuka-school'>
  & AsukaQuickRowInjected

const SCENES = ['off', 'morning', 'noon', 'night'] as const
export function AsukaQuickRow({ t, useAsukaSettings, setMode, setScene }: AsukaQuickRowProps) {
  const view = useAsukaSettings()
  const availability = availabilityMessage(view)

  return (
    <section className="asuka-quick-row" aria-label={t('quick.label')}>
      <div className="asuka-quick-copy">
        <span className="asuka-kicker">{t('quick.kicker')}</span>
        <strong>{t('quick.label')}</strong>
        <p>{t(availability ?? 'quick.description')}</p>
        {view.savingSlowly && <p role="status">{t('section.savingSlowly')}</p>}
        {view.writeFailed && <p role="alert">{t('section.writeFailed')}</p>}
      </div>
      <div className="asuka-mode-switch" role="group" aria-label={t('quick.label')}>
        {SCENES.map(scene => (
          <button
            key={scene}
            className="asuka-mode-button"
            type="button"
            aria-pressed={view.scene === scene}
            disabled={!view.writable}
            onClick={() => scene === 'off' ? setMode('off') : setScene(scene)}
          >
            {scene === 'off' ? t('mode.off') : t(`scene.${scene}`)}
          </button>
        ))}
      </div>
    </section>
  )
}
