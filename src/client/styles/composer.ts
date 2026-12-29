export const COMPOSER_STYLES: string = String.raw`
body[data-asuka-school-theme] [data-composer-card] {
  /* The shader uses circular corners. Keep its CSS backing and fallback on
     the same contour without borrowing the host's superellipse radius scale. */
  border-radius: calc(var(--dsw-radius-panel) / var(--dsw-corner-radius-scale, 1));
  corner-shape: round;
  background-color: var(--asuka-composer-glass-surface);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
/* The add menu extends outside this card. A filter on the card creates a
   backdrop root that excludes the welcome text behind the menu. Blur only the
   card's background so MenuSurface can sample the actual page behind it. */
body[data-asuka-school-theme] [data-composer-card]::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  corner-shape: inherit;
  pointer-events: none;
  -webkit-backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
  backdrop-filter: blur(var(--asuka-glass-blur)) saturate(var(--asuka-glass-saturate)) brightness(var(--asuka-glass-brightness));
}
body[data-asuka-school-theme] [data-composer-card] {
  position: relative;
  z-index: 2;
}`
