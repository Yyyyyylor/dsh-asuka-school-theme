import { SETTINGS } from '../host-selectors.js'

export const TOKENS_STYLES: string = String.raw`
body[data-asuka-school-theme] {
  --asuka-glass-surface-soft: rgb(242 247 249 / 0.22);
  --asuka-glass-surface-medium: rgb(233 241 245 / 0.38);
  --asuka-glass-surface-strong: rgb(226 236 242 / 0.56);
  --asuka-composer-glass-surface: color-mix(in srgb, var(--asuka-glass-surface-strong) 72%, transparent);
  --asuka-crystal-tint: 230 242 248;
  --asuka-crystal-brightness: 1.16;
  --asuka-reading-surface: rgb(var(--asuka-crystal-tint) / 0.55);
  --asuka-reading-surface-soft: rgb(var(--asuka-crystal-tint) / 0.44);
  --asuka-prompt-surface: rgb(var(--asuka-crystal-tint) / 0.64);
  --asuka-crystal-bevel: inset 0 1px 1px var(--asuka-glass-highlight),
    inset 1px 0 1px var(--asuka-glass-edge-soft), inset 0 -1px 1px var(--asuka-glass-edge),
    inset -1px 0 1px var(--asuka-glass-edge-soft);
  --asuka-overlay-fill: color-mix(in srgb, var(--asuka-settings-glass-fallback) 72%, transparent);
  --asuka-overlay-control: rgb(var(--asuka-crystal-tint) / 0.22);
  --asuka-overlay-hover: rgb(var(--asuka-crystal-tint) / 0.46);
  --asuka-overlay-active: color-mix(in srgb, var(--dsw-alias-brand-primary) 17%, var(--asuka-overlay-hover));
  --asuka-glass-code-surface: rgb(22 32 43 / 0.86);
  --asuka-glass-code-banner: #AABCC6;
  --asuka-code-banner-label: #24313D;
  --asuka-code-banner-muted: #30404D;
  --asuka-code-banner-edge: rgb(36 49 61 / 0.2);
  --asuka-sidebar-glass-surface: rgb(202 222 233 / 0.32);
  --asuka-glass-highlight: rgb(255 255 255 / 0.62);
  --asuka-glass-edge: rgb(255 255 255 / 0.52);
  --asuka-glass-edge-soft: rgb(187 223 244 / 0.18);
  --asuka-glass-shadow: rgb(7 24 39 / 0.28);
  --asuka-glass-sheen: linear-gradient(145deg, rgb(255 255 255 / 0.18), transparent 38%, rgb(165 222 255 / 0.07) 72%, rgb(255 255 255 / 0.1));
  --asuka-glass-blur: 20px;
  --asuka-glass-saturate: 1.55;
  --asuka-glass-brightness: 1.04;
  --asuka-settings-mask: rgb(31 46 58 / 0.16);
  --asuka-settings-mask-brightness: 0.92;
  --asuka-settings-glass-blur: 48px;
  --asuka-settings-glass-surface: color-mix(in srgb, var(--asuka-glass-surface-strong) 78%, transparent);
  --asuka-settings-glass-layer-1: color-mix(in srgb, var(--asuka-glass-surface-soft) 78%, transparent);
  --asuka-settings-glass-layer-2: color-mix(in srgb, var(--asuka-glass-surface-medium) 78%, transparent);
  --asuka-settings-glass-layer-3: color-mix(in srgb, var(--asuka-glass-surface-strong) 58%, transparent);
  --asuka-settings-glass-highlight: var(--asuka-glass-highlight);
  --asuka-settings-glass-edge: color-mix(in srgb, var(--asuka-glass-edge) 82%, white);
  --asuka-settings-glass-edge-soft: var(--asuka-glass-edge-soft);
  --asuka-settings-glass-flare-a: rgb(165 222 255 / 0.2);
  --asuka-settings-glass-flare-b: rgb(255 171 195 / 0.14);
  --asuka-settings-glass-shadow: rgb(7 24 39 / 0.4);
  --asuka-settings-glass-fallback: rgb(231 238 242 / 0.96);
  --asuka-settings-glass-brightness: 1.06;
}
/* Match presentationPalette: only light mode distinguishes morning from noon. */
body[data-asuka-school-theme='light'][data-asuka-school-scene='morning'] {
  --asuka-crystal-tint: 255 244 233;
  --asuka-glass-surface-soft: rgb(255 244 234 / 0.24);
  --asuka-glass-surface-medium: rgb(252 234 219 / 0.4);
  --asuka-glass-surface-strong: rgb(248 226 208 / 0.58);
  --asuka-glass-code-surface: rgb(34 30 34 / 0.88);
  --asuka-glass-code-banner: #C4AA91;
  --asuka-sidebar-glass-surface: rgb(245 219 198 / 0.34);
  --asuka-glass-edge: rgb(255 248 236 / 0.56);
  --asuka-glass-edge-soft: rgb(255 201 169 / 0.22);
  --asuka-glass-shadow: rgb(69 39 27 / 0.26);
  --asuka-glass-sheen: linear-gradient(145deg, rgb(255 255 255 / 0.2), transparent 38%, rgb(224 99 105 / 0.06) 72%, rgb(255 244 230 / 0.12));
  --asuka-settings-mask: rgb(82 52 35 / 0.12);
  --asuka-settings-mask-brightness: 0.96;
  --asuka-settings-glass-flare-a: rgb(255 247 229 / 0.3);
  --asuka-settings-glass-flare-b: rgb(224 99 105 / 0.14);
  --asuka-settings-glass-fallback: rgb(248 232 218 / 0.96);
}
body[data-asuka-school-theme='dark'] {
  --asuka-crystal-tint: 20 39 61;
  --asuka-crystal-brightness: 0.92;
  --asuka-overlay-control: rgb(200 225 247 / 0.08);
  --asuka-overlay-hover: rgb(200 225 247 / 0.16);
  --asuka-glass-surface-soft: rgb(25 48 69 / 0.24);
  --asuka-glass-surface-medium: rgb(20 42 64 / 0.38);
  --asuka-glass-surface-strong: rgb(18 37 58 / 0.5);
  --asuka-glass-code-surface: rgb(7 18 31 / 0.86);
  --asuka-glass-code-banner: #293846;
  --asuka-code-banner-label: #F5F8FA;
  --asuka-code-banner-muted: #C2CFD8;
  --asuka-code-banner-edge: rgb(215 232 242 / 0.24);
  --asuka-sidebar-glass-surface: rgb(19 42 63 / 0.48);
  --asuka-glass-highlight: rgb(255 255 255 / 0.3);
  --asuka-glass-edge: rgb(224 245 255 / 0.38);
  --asuka-glass-edge-soft: rgb(89 190 255 / 0.18);
  --asuka-glass-shadow: rgb(0 5 16 / 0.56);
  --asuka-glass-sheen: linear-gradient(145deg, rgb(255 255 255 / 0.1), transparent 38%, rgb(69 189 255 / 0.08) 70%, rgb(255 126 177 / 0.07));
  --asuka-glass-brightness: 1;
  --asuka-settings-mask: rgb(2 10 22 / 0.34);
  --asuka-settings-mask-brightness: 0.74;
  --asuka-settings-glass-flare-a: rgb(69 189 255 / 0.24);
  --asuka-settings-glass-flare-b: rgb(255 126 177 / 0.16);
  --asuka-settings-glass-shadow: rgb(0 5 16 / 0.64);
  --asuka-settings-glass-fallback: rgb(24 39 56 / 0.97);
  --asuka-settings-glass-brightness: 1;
}
/* Opposite-brightness wallpapers can overwhelm the normal translucent fill
   at full opacity. Keep the text-bearing surfaces on the palette side. */
body[data-asuka-school-theme='light'][data-asuka-school-scene='night'],
body[data-asuka-school-theme='dark']:is([data-asuka-school-scene='morning'], [data-asuka-school-scene='noon']) {
  --asuka-settings-glass-surface: color-mix(in srgb, var(--asuka-settings-glass-fallback) 92%, transparent);
  --asuka-sidebar-glass-surface: rgb(var(--asuka-crystal-tint) / 0.78);
  --asuka-composer-glass-surface: rgb(var(--asuka-crystal-tint) / 0.8);
  --asuka-reading-surface: rgb(var(--asuka-crystal-tint) / 0.78);
  --asuka-reading-surface-soft: rgb(var(--asuka-crystal-tint) / 0.74);
  --asuka-prompt-surface: rgb(var(--asuka-crystal-tint) / 0.8);
}
/* Settings use immediate, local text colors so a scene change never leaves
   dark-mode labels on the new light glass. Native option popups need an opaque pair. */
body[data-asuka-school-theme='light'] ${SETTINGS} {
  color-scheme: light;
  --dsw-alias-label-primary: #202D38;
  --dsw-alias-label-primary-bluish: #202D38;
  --dsw-alias-label-secondary: #293B48;
  --dsw-alias-label-tertiary: #304452;
  --dsw-alias-label-caption: #304452;
  --dsw-alias-label-dimmed: #3A4D5A;
  --asuka-settings-control-bg: #F1F4F5;
  --asuka-settings-control-text: #202D38;
  color: var(--dsw-alias-label-primary);
}
body[data-asuka-school-theme='dark'] ${SETTINGS} {
  color-scheme: dark;
  --asuka-settings-control-bg: #182738;
  --asuka-settings-control-text: #F4F0E9;
}`
