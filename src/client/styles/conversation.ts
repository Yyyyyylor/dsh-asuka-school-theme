const USER_BUBBLE = "[data-chat-flow-kind]:is([data-chat-flow-kind='user'], [data-chat-flow-kind='steering'], [data-chat-flow-kind='question-reply']) [class*='_bubble']:not([class*='_bubbleWidth'], [role='tooltip'])"

export const CONVERSATION_STYLES: string = String.raw`
/* The chat flow slot is display: contents in rc.5. Raise the actual message
   boxes above the wallpaper while keeping the native scrollport and handles. */
body[data-asuka-school-theme] [data-chat-flow] > *,
body[data-asuka-school-theme] [data-chat-flow] > [data-slot='conversation.chat.flow'] > [data-chat-flow-key] {
  position: relative;
  z-index: 2;
}
/* DSH paints the quote rail with a separate alias. Pair it with the readable
   secondary ink of the local glass palette rather than the native gray rail. */
body[data-asuka-school-theme] [data-chat-flow] blockquote {
  --dsw-alias-markdown-quote-bar: color-mix(in srgb, var(--dsw-alias-label-secondary) 70%, transparent);
}
/* Paint inside the moving transcript, independently of the viewport renderer.
   A filtered sibling paint layer leaves code and popovers outside its backdrop root. */
body[data-asuka-school-theme] :is(${USER_BUBBLE}, [data-chat-flow-kind]:is(
  [data-chat-flow-kind='assistant-step'],
  [data-chat-flow-kind='tool-call'],
  [data-chat-flow-kind='tool-result'],
  [data-chat-flow-kind='turn-error'],
  [data-chat-flow-kind='turn-max-tokens']
) > [data-slot='conversation.chat.node'] > :not(:empty), [data-chat-flow] :is([data-turn-process], [data-process-activity])) {
  --dsw-alias-label-tertiary: var(--dsw-alias-label-secondary);
  --dsw-alias-label-caption: var(--dsw-alias-label-secondary);
  position: relative;
  z-index: 0;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  border: 1px solid var(--asuka-glass-edge-soft);
}
body[data-asuka-school-theme] [data-chat-flow-kind]:is(
  [data-chat-flow-kind='assistant-step'],
  [data-chat-flow-kind='tool-call'],
  [data-chat-flow-kind='tool-result'],
  [data-chat-flow-kind='turn-error'],
  [data-chat-flow-kind='turn-max-tokens']
) > [data-slot='conversation.chat.node'] > :not(:empty) {
  padding: 12px 16px;
  border-radius: 16px;
}
body[data-asuka-school-theme] :is(${USER_BUBBLE}, [data-chat-flow-kind]:is(
  [data-chat-flow-kind='assistant-step'],
  [data-chat-flow-kind='tool-call'],
  [data-chat-flow-kind='tool-result'],
  [data-chat-flow-kind='turn-error'],
  [data-chat-flow-kind='turn-max-tokens']
) > [data-slot='conversation.chat.node'] > :not(:empty), [data-chat-flow] :is([data-turn-process], [data-process-activity]))::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background-color: var(--asuka-message-tint, var(--asuka-reading-surface));
  background-image: var(--asuka-glass-sheen);
  backdrop-filter: blur(9px) saturate(0.87) brightness(var(--asuka-crystal-brightness));
  box-shadow: var(--asuka-crystal-bevel);
}
body[data-asuka-school-theme] ${USER_BUBBLE} {
  --asuka-message-tint: var(--asuka-prompt-surface);
}
body[data-asuka-school-theme] [data-chat-flow] :is([data-turn-process], [data-process-activity]) {
  --asuka-message-tint: var(--asuka-reading-surface-soft);
  padding: 4px 10px;
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
}
body[data-asuka-school-theme] [data-chat-flow-kind]:is(
  [data-chat-group-part='reasoning'], [data-chat-flow-kind='tool-call'], [data-chat-flow-kind='tool-result']
) > [data-slot='conversation.chat.node'] > :not(:empty) {
  --asuka-message-tint: var(--asuka-reading-surface-soft);
}
body[data-asuka-school-theme] [data-chat-flow-kind='turn-error'] code {
  overflow-wrap: anywhere;
  max-width: min(180px, 24vw);
}
/* Generic tool I/O uses the host's code background with ordinary label colors.
   Pair those labels with the scene reading surface in light and dark themes. */
body[data-asuka-school-theme] [data-chat-call-id] [class*='_ioCard'] {
  border-color: var(--asuka-glass-edge-soft);
  background-color: var(--asuka-overlay-control);
}
body[data-asuka-school-theme] [data-composer-card]:focus-within {
  border-color: color-mix(in srgb, var(--asuka-glass-edge) 64%, var(--dsw-alias-brand-primary));
  box-shadow:
    inset 0 1px 0 var(--asuka-glass-highlight),
    inset 0 0 0 1px rgb(255 255 255 / 0.05),
    0 14px 42px var(--asuka-glass-shadow);
}
/* The host's active composer seat normally fades into opaque bg-base, which creates the white rectangle around the card. */
body[data-asuka-school-theme] [data-phase='active'] [data-composer-seat] {
  background: transparent;
}`
