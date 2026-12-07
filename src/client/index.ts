import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-api-session-controller/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings-general/client'
import { ASUKA_SETTINGS_NAMESPACE_ID, type AsukaThemeSettings } from '../shared/settings.js'
import { createAsukaThemeController } from './controller.js'
import { ASUKA_LOCALE_NAMESPACE, asukaLocales } from './locales.js'
import { AsukaQuickRow } from './settings/AsukaQuickRow.js'
import { AsukaSection } from './settings/AsukaSection.js'
import { createAsukaSettingsStore } from './settings/settings-store.js'
import { SessionTitleEditor } from './session-title/SessionTitleEditor.js'
import { renameSessionTitle } from './session-title/rename.js'
import { installAsukaStyles } from './styles.js'
import { installCommandMenuToggleGuard } from './command-menu.js'
import { installDockCloseMotion } from './dock-motion.js'
import { installLiquidGlass } from './liquid-glass.js'
import { installNarrowRightbarLayout } from './rightbar-layout.js'

export const inject = ['slots', 'locale', 'sessions', 'configForms']

export function apply(ctx: Context): void {
  ctx.effect(() => installAsukaStyles(), 'asuka-school-theme: owned styles')
  ctx.effect(() => installLiquidGlass(), 'asuka-school-theme: liquid glass optics')
  ctx.effect(() => installCommandMenuToggleGuard(), 'asuka-school-theme: command menu toggle compatibility')
  ctx.effect(() => installDockCloseMotion(), 'asuka-school-theme: dock close motion')
  ctx.effect(() => installNarrowRightbarLayout(), 'asuka-school-theme: narrow rightbar layout')
  ctx.effect(() => ctx.locale.register(ASUKA_LOCALE_NAMESPACE, asukaLocales), 'asuka-school-theme: locales')

  const scope = ctx.configForms.get<AsukaThemeSettings>(ASUKA_SETTINGS_NAMESPACE_ID)
  const store = createAsukaSettingsStore()
  const controller = createAsukaThemeController({ settings: scope, syncView: store.sync })
  ctx.effect(() => () => controller.dispose(), 'asuka-school-theme: controller')
  const settingsProps = { ...controller, useAsukaSettings: store.useAsukaSettings }

  ctx.slots.inject('settings.general.item', () => ctx.slots.register({
    name: 'settings.general.item',
    id: 'asuka-school-theme',
    order: 40,
    locale: ASUKA_LOCALE_NAMESPACE,
    inject: () => settingsProps,
  }, AsukaQuickRow))

  const sectionLabel = ctx.locale.bind(ASUKA_LOCALE_NAMESPACE)
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'asuka-school-theme',
    order: 40,
    label: () => sectionLabel('section.title'),
    locale: ASUKA_LOCALE_NAMESPACE,
    inject: () => settingsProps,
  }, AsukaSection))

  ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
    name: 'conversation.session.header.actions',
    id: 'asuka-session-title-editor',
    order: 20,
    locale: ASUKA_LOCALE_NAMESPACE,
    inject: sessionId => ({
      renameTitle: (title: string) => renameSessionTitle(ctx.sessions, sessionId, title),
    }),
  }, SessionTitleEditor))
}
