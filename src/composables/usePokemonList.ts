import { ref, computed, watch } from 'vue'
import { getPokemonList, getAllPokemonNames, getPokemonDetail, mapEntryToPokemon } from '@/services/pokeApi'
import { useDebouncedRef } from './useDebouncedRef'
import type { Pokemon, PokemonType } from '@/types/pokemon.types'

const PAGE_SIZE = 20

/**
 * Drives PokedexView: classic pagination over the raw PokeAPI list, plus a
 * client-side search fallback (PokeAPI's list endpoint has no name filter —
 * see pokeApi.getAllPokemonNames for why fetching the ~90KB name index once
 * and filtering it locally is the bounded alternative to a search endpoint).
 * Either path only fetches full detail for the page actually on screen.
 */
export function usePokemonList() {
  const page = ref(1)
  const searchInput = ref('')
  const debouncedSearch = useDebouncedRef(searchInput, 350)

  const pokemons = ref<Pokemon[]>([])
  const totalCount = ref(0)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / PAGE_SIZE)))

  /** Fills in each card's `types` (not returned by the list endpoint) via cached detail calls. */
  async function enrichWithTypes(basics: Pokemon[]): Promise<Pokemon[]> {
    const details = await Promise.all(basics.map((p) => getPokemonDetail(p.name)))
    return basics.map((p, i) => ({
      ...p,
      types: details[i].types.map((t) => t.type.name as PokemonType),
    }))
  }

  // Guards against out-of-order responses when a page click or new search
  // fires while a previous load() is still in flight.
  let requestId = 0

  async function load() {
    const thisRequest = ++requestId
    isLoading.value = true
    error.value = null

    try {
      const query = debouncedSearch.value.trim().toLowerCase()
      let count: number
      let enriched: Pokemon[]

      if (!query) {
        const listResult = await getPokemonList(PAGE_SIZE, (page.value - 1) * PAGE_SIZE)
        count = listResult.count
        enriched = await enrichWithTypes(listResult.results)
      } else {
        const allNames = await getAllPokemonNames()
        const filtered = allNames.filter((entry) => entry.name.includes(query))
        count = filtered.length
        const pageSlice = filtered
          .slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE)
          .map(mapEntryToPokemon)
        enriched = await enrichWithTypes(pageSlice)
      }

      if (thisRequest !== requestId) return // a newer load() superseded this one
      totalCount.value = count
      pokemons.value = enriched
    } catch {
      if (thisRequest !== requestId) return
      error.value = 'Algo salió mal. Revisa tu conexión e inténtalo de nuevo.'
    } finally {
      if (thisRequest === requestId) isLoading.value = false
    }
  }

  function goToPage(target: number) {
    const clamped = Math.min(Math.max(1, target), totalPages.value)
    if (clamped === page.value) return
    page.value = clamped
    load()
  }

  watch(debouncedSearch, () => {
    page.value = 1
    load()
  })

  load()

  return {
    pokemons,
    totalCount,
    totalPages,
    page,
    pageSize: PAGE_SIZE,
    isLoading,
    error,
    searchInput,
    goToPage,
    retry: load,
  }
}
