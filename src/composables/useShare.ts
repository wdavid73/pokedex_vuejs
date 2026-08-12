import { ref } from 'vue'

/** Copies text to the clipboard and exposes `copied`/`error` flags for UI feedback. */
export function useShare() {
  const copied = ref(false)
  const error = ref(false)
  let resetTimeout: ReturnType<typeof setTimeout> | undefined

  async function shareToClipboard(text: string) {
    clearTimeout(resetTimeout)
    try {
      await navigator.clipboard.writeText(text)
      copied.value = true
      error.value = false
    } catch {
      // Clipboard access can be denied by the browser (no focus, no permission,
      // insecure context) — fail quietly in the UI rather than throwing.
      error.value = true
      copied.value = false
    }
    resetTimeout = setTimeout(() => {
      copied.value = false
      error.value = false
    }, 2000)
  }

  return { copied, error, shareToClipboard }
}
