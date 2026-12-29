import { COMPOSER_ADD, COMPOSER_CARD, COMPOSER_COMMAND, COMPOSER_EDITOR } from './host-selectors.js'

/* In DSH 0.2, focusing the draft can clear the programmatic launcher's state
   while leaving its command menu visible. The next native + click then opens
   it again. Use the editor's existing Escape arbitration for this close only. */
export function installCommandMenuToggleGuard(root: Document = document): () => void {
  const onClick = (event: MouseEvent) => {
    if (event.button !== 0 || !(event.target instanceof Element)) return
    const trigger = event.target.closest(COMPOSER_ADD)
    const card = trigger?.closest(COMPOSER_CARD)
    if (!card?.querySelector(COMPOSER_COMMAND)) return
    const editor = card.querySelector<HTMLElement>(COMPOSER_EDITOR)
    if (!editor || editor.hasAttribute('data-composer-composing')) return
    const escape = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })
    editor.dispatchEvent(escape)
    // Only suppress the reopening click if the native editor consumed Escape.
    // Opening, outside dismissal, selection, caret and draft stay host-owned.
    if (!escape.defaultPrevented) return
    event.preventDefault()
    event.stopPropagation()
  }
  root.addEventListener('click', onClick, { capture: true })
  return () => root.removeEventListener('click', onClick, { capture: true })
}
