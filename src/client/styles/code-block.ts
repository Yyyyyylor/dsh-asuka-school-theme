export const CODE_BLOCK_STYLES: string = String.raw`
body[data-asuka-school-theme][data-asuka-school-details='true'] pre {
  border: 1px solid var(--dsw-alias-border-l2);
  border-left: 3px solid var(--dsw-alias-brand-primary);
  border-radius: 10px;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.06), 0 8px 24px rgb(19 30 41 / 0.12);
}
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block {
  --dsw-alias-markdown-code-block: var(--asuka-glass-code-surface);
  --dsw-alias-markdown-code-block-banner: var(--asuka-glass-code-banner);
  --shiki-background: var(--asuka-glass-code-surface);
  --dsw-alias-label-primary: #F5F8FA;
  --dsw-alias-label-secondary: #DDE6EC;
  --dsw-alias-label-tertiary: #C2CFD8;
  --dsw-alias-label-caption: #9FB0BD;
  --dsw-alias-border-l2: rgb(215 232 242 / 0.32);
  overflow: clip;
  position: relative;
  z-index: 2;
  border-radius: 10px;
  background: var(--asuka-glass-sheen);
  -webkit-backdrop-filter: blur(18px) saturate(1.18) brightness(0.94);
  backdrop-filter: blur(18px) saturate(1.18) brightness(0.94);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.08), 0 12px 34px var(--asuka-glass-shadow);
}
/* Pair restrained scene fills with local labels, independently of native
   Light/Dark appearance and the optional decorative code treatment. */
body[data-asuka-school-theme] .md-code-block [data-code-block-banner='true'] {
  --dsw-alias-label-primary: var(--asuka-code-banner-label);
  --dsw-alias-label-secondary: var(--asuka-code-banner-muted);
  --dsw-alias-label-tertiary: var(--asuka-code-banner-muted);
  color: var(--dsw-alias-label-primary);
  background: var(--asuka-glass-code-banner);
  box-shadow: inset 0 -1px 0 var(--asuka-code-banner-edge);
}
/* Keep the sticky mask opaque so scrolling code stays behind the banner.
   Match the banner fill so the mask cannot show through its rounded corners. */
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block > :first-child {
  border-radius: 0;
  background: var(--asuka-glass-code-banner);
}
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block > :first-child > :first-child {
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  background: var(--asuka-glass-code-banner);
}
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block [data-code-block-banner='true'] button {
  min-width: 36px;
  min-height: 24px;
  padding: 0 6px;
}
body[data-asuka-school-theme][data-asuka-school-details='true'] .md-code-block pre {
  border-top: 0;
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  background-color: var(--asuka-glass-code-surface);
  box-shadow: none;
}`
