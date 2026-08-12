import { ref, watch, type Ref } from 'vue'

/**
 * Mirrors `source` but only updates `delay` ms after `source` stops changing.
 * Bind the input's v-model to `source` directly (stays instant to type into)
 * and watch/consume the returned ref to trigger the actual filtering/fetch —
 * that's the part spec §5 wants debounced, not the keystrokes themselves.
 */
export function useDebouncedRef<T>(source: Ref<T>, delay = 350): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timeout: ReturnType<typeof setTimeout> | undefined

  watch(source, (newValue) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => {
      debounced.value = newValue
    }, delay)
  })

  return debounced
}
