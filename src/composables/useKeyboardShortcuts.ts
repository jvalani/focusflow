import { onBeforeUnmount, onMounted } from 'vue'

type ShortcutHandler = (event: KeyboardEvent) => void
type ShortcutMap = Record<string, ShortcutHandler>

interface ShortcutOptions {
  ignoreTyping?: boolean
}

function isTextEntryTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
}

function normalizeShortcutKey(event: KeyboardEvent): string {
  if (event.code === 'Space') return 'space'
  return event.key.toLowerCase()
}

export function useKeyboardShortcuts(shortcuts: ShortcutMap, options: ShortcutOptions = {}): void {
  const ignoreTyping = options.ignoreTyping ?? true

  function handleKeydown(event: KeyboardEvent): void {
    if (event.repeat || event.defaultPrevented) return
    if (ignoreTyping && isTextEntryTarget(event.target)) return

    const handler = shortcuts[normalizeShortcutKey(event)]
    if (handler) {
      handler(event)
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown)
  })
}
