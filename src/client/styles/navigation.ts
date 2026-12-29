export const NAVIGATION_STYLES: string = String.raw`
/* Stable semantic details: the palette is applied by presentation.ts, while these make its school motif tangible. */
body[data-asuka-school-theme][data-asuka-school-details='true'] :is(button, [role='button']):not(:where([data-section-collapse])) {
  border-radius: 8px;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.14), 0 1px 0 rgb(20 32 40 / 0.08);
  transition: box-shadow 160ms ease;
}
body[data-asuka-school-theme][data-asuka-school-details='true'] :is(button, [role='button']):not(:where([data-section-collapse])):not(:disabled):hover {
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.2), 0 5px 15px rgb(37 57 69 / 0.14);
}
/* Give the wordmark's frame room without squeezing its SVG or the collapse
   action. Only the expanded logo row borrows space from sidebar padding. */
body[data-asuka-school-theme] [data-slot='sidebar'] [class*='_logoRow']:has(> button[class*='_wide'] [data-slot='sidebar.brand.mark']) {
  margin-inline: -6px;
}
body[data-asuka-school-theme] [data-slot='sidebar'] button[class*='_wide']:has([data-slot='sidebar.brand.mark']) {
  box-sizing: border-box;
  padding: 6px;
}
/* Native text tabs have no top/inline padding. Keep their underline and scene
   colors while giving the shared rounded detail frame a comfortable inset. */
body[data-asuka-school-theme] [data-conversation-tabs] {
  gap: 12px;
  padding-left: 0;
}
body[data-asuka-school-theme] [data-conversation-tabs] > [role='tab'] {
  padding: 6px 12px 10px;
}
body[data-asuka-school-theme] [data-conversation-tabs] > [role='tab']::after {
  left: 12px;
  right: 12px;
}
/* Files is a button; terminal supplies a split-action wrapper with an absolute
   main button. Both outer cards and that hit target use the sidebar radius. */
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide-entry] {
  border-radius: var(--asuka-floating-radius);
}
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide-entry] > button:first-child {
  border-radius: inherit;
}
/* The native shortcut is flex:none and can consume the whole title at split
   widths. Query the guide's own width, including fullscreen and divider drag. */
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide] {
  container: asuka-dock-guide / inline-size;
  width: 100%;
  padding-inline: clamp(10px, 6%, 24px);
}
@container asuka-dock-guide (max-width: 320px) {
  body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide-entry] {
    gap: 10px;
    padding-inline: 12px;
  }
  body[data-asuka-school-theme] [data-sidebar-right-panel] [data-sidebar-right-guide-entry] > :is([class*='_keys'], [class*='_shortcut']) {
    display: none;
  }
}
/* DockKit's native selected fill uses markdown-tag, which follows official
   appearance independently of scene labels. Keep the color pair local. */
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-tab][aria-selected='true'] {
  color: var(--dsw-alias-label-primary);
  background: var(--asuka-glass-surface-medium);
}
body[data-asuka-school-theme] [data-sidebar-right-panel] [data-dockkit-tab]:hover {
  background: var(--asuka-glass-surface-strong);
}
/* The full-card preview retains one rounded hit target and an inset focus ring. */
body[data-asuka-school-theme] [data-presented-file] > button:first-child {
  border-radius: inherit;
  box-shadow: none;
}
body[data-asuka-school-theme] [data-presented-file] > button:first-child:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
}
/* The native split action owns one outer frame. Independent button radii and
   detail shadows would draw two overlapping capsules inside that frame. */
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] {
  border-color: var(--asuka-glass-edge-soft);
  border-radius: 8px;
  background: var(--asuka-glass-surface-soft);
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] > button {
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] > button + button {
  border-left-color: var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] > button:not(:disabled):is(:hover, [aria-expanded='true']) {
  background: var(--asuka-glass-surface-medium);
  box-shadow: none;
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact'] > button:focus-visible {
  outline: none;
  background: var(--asuka-glass-surface-medium);
  box-shadow: none;
}
body[data-asuka-school-theme] :is([data-slot='conversation.session.header.utilities'], [data-presented-file], [data-slot='sidebar.right.tab.files.actions']) [data-open-target][data-size='compact']:has(> button:focus-visible) {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
/* The sidebar already supplies the glass backdrop. Quiet navigation and icon
   actions need only hover feedback, rather than a second bright tile per row. */
body[data-asuka-school-theme] [data-slot='sidebar'] :is(
  button:not(:has([data-slot='sidebar.brand.mark'])),
  [role='treeitem'][data-row-key]
) {
  box-sizing: border-box;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  box-shadow: none;
}
body[data-asuka-school-theme] [data-slot='sidebar'] :is(
  button:not(:has([data-slot='sidebar.brand.mark'])),
  [role='treeitem'][data-row-key]
):not(:disabled):hover {
  border-color: var(--asuka-glass-edge-soft);
  background: var(--asuka-glass-surface-soft);
  box-shadow: none;
}
body[data-asuka-school-theme] [data-slot='sidebar'] button[class*='_newSession']:not(:has([data-slot='sidebar.brand.mark'])) {
  border-color: color-mix(in srgb, var(--asuka-glass-edge) 56%, transparent);
  background-color: var(--asuka-glass-surface-medium);
  background-image: var(--asuka-glass-sheen);
  box-shadow: inset 0 1px 0 var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme] [data-slot='sidebar'] button[class*='_newSession']:not(:has([data-slot='sidebar.brand.mark'])):not(:disabled):hover {
  border-color: var(--asuka-glass-edge);
  background-color: var(--asuka-glass-surface-strong);
  background-image: var(--asuka-glass-sheen);
  box-shadow: inset 0 1px 0 var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme] [data-slot='sidebar'] [data-row-key^='session:'][aria-selected='true'] {
  border-color: var(--asuka-glass-edge-soft);
  background: var(--asuka-glass-surface-medium);
  box-shadow: none;
}
body[data-asuka-school-theme][data-asuka-school-details='true'] [data-slot='sidebar'] [data-row-key^='session:'][aria-selected='true'] {
  box-shadow: inset 2px 0 0 var(--dsw-specific-sidebar-nav-item-active-accent);
}
/* The workspace picker is native; the Agent preset comes through an additive
   slot. Give their two triggers one material without touching their menus. */
body[data-asuka-school-theme] [class*='_heroWorkspaceRow'] :is(
  button[class*='_workspace'],
  [data-slot='conversation.hero.agentPreset'] button[aria-haspopup='menu']
) {
  box-sizing: border-box;
  min-height: 30px;
  padding: 0 10px;
  border: 1px solid var(--asuka-glass-edge-soft);
  border-radius: 8px;
  color: var(--dsw-alias-label-primary);
  background-color: var(--asuka-glass-surface-medium);
  background-image: var(--asuka-glass-sheen);
  -webkit-backdrop-filter: blur(12px) saturate(1.35);
  backdrop-filter: blur(12px) saturate(1.35);
  box-shadow: inset 0 1px 0 var(--asuka-glass-edge-soft);
  font-size: 13px;
}
body[data-asuka-school-theme] [class*='_heroWorkspaceRow'] :is(
  button[class*='_workspace'],
  [data-slot='conversation.hero.agentPreset'] button[aria-haspopup='menu']
):not(:disabled):is(:hover, [aria-expanded='true']) {
  border-color: var(--asuka-glass-edge);
  background-color: var(--asuka-glass-surface-strong);
  box-shadow: inset 0 1px 0 var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme][data-asuka-school-details='true'] :is(.asuka-mode-button, .asuka-theme-card, .asuka-reset-button, .asuka-session-title-trigger, .asuka-session-title-action) {
  transition: box-shadow 160ms ease, transform 160ms ease;
}
body[data-asuka-school-theme][data-asuka-school-details='true'] :is(.asuka-mode-button, .asuka-theme-card, .asuka-reset-button, .asuka-session-title-trigger, .asuka-session-title-action):not(:disabled):hover {
  transform: translateY(-1px);
}`
