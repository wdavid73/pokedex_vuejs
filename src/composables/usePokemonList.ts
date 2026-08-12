import { ref, computed, watch } from 'vue'
import { getPokemonList, getAllPokemonNames, getPokemonDetail, getTypeDetail, mapEntryToPokemon } from '@/services/pokeApi'
import { useDebouncedRef } from './useDebouncedRef'
import type { NamedAPIResource, Pokemon, PokemonType } from '@/types/pokemon.types'

const PAGE_SIZE = 20

/**
 * Drives PokedexView: classic pagination over the raw PokeAPI list, plus two
 * client-side filters PokeAPI has no query params for:
 *  - name search, over the cached full name index (see pokeApi.getAllPokemonNames)
 *  - type filter, over the union of each selected type's `pokemon` list
 *    (see pokeApi.getTypeDetail — cheaper than fetching every candidate's detail)
 * Whichever path is active, only the page actually on screen gets its full
 * detail fetched (for card `types`) — never the whole matched set.
 */
export function usePokemonList() {
  const page = ref(1)
  const searchInput = ref('')
  const debouncedSearch = useDebouncedRef(searchInput, 350)
  const selectedTypes = ref<PokemonType[]>([])

  const pokemons = ref<Pokemon[]>([])
  const totalCount = ref(0)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / PAGE_SIZE)))
  const hasTypeFilter = computed(() => selectedTypes.value.length > 0)

  /** Fills in each card's `types` (not returned by the list endpoint) via cached detail calls. */
  async function enrichWithTypes(basics: Pokemon[]): Promise<Pokemon[]> {
    const details = await Promise.all(basics.map((p) => getPokemonDetail(p.name)))
    return basics.map((p, i) => ({
      ...p,
      types: details[i].types.map((t) => t.type.name as PokemonType),
    }))
  }

  /** Null means "no filtering active, page the raw PokeAPI list directly". */
  async function resolveCandidates(): Promise<NamedAPIResource[] | null> {
    const query = debouncedSearch.value.trim().toLowerCase()
    const types = selectedTypes.value

    if (!query && types.length === 0) return null

    let candidates: NamedAPIResource[]

    if (types.length > 0) {
      const typeDetails = await Promise.all(types.map((t) => getTypeDetail(t)))
      const byName = new Map<string, NamedAPIResource>()
      for (const detail of typeDetails) {
        for (const entry of detail.pokemon) {
          byName.set(entry.pokemon.name, entry.pokemon) // union across selected types, deduped
        }
      }
      candidates = [...byName.values()]
    } else {
      candidates = await getAllPokemonNames()
    }

    return query ? candidates.filter((entry) => entry.name.includes(query)) : candidates
  }

  // Guards against out-of-order responses when a page click or new filter
  // fires while a previous load() is still in flight.
  let requestId = 0

  async function load() {
    const thisRequest = ++requestId
    isLoading.value = true
    error.value = null

    try {
      const candidates = await resolveCandidates()
      let count: number
      let enriched: Pokemon[]

      if (candidates === null) {
        const listResult = await getPokemonList(PAGE_SIZE, (page.value - 1) * PAGE_SIZE)
        count = listResult.count
        enriched = await enrichWithTypes(listResult.results)
      } else {
        count = candidates.length
        const pageSlice = candidates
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

  function applyTypeFilter(types: PokemonType[]) {
    selectedTypes.value = types
  }

  function clearTypeFilter() {
    selectedTypes.value = []
  }

  watch(debouncedSearch, () => {
    page.value = 1
    load()
  })

  watch(selectedTypes, () => {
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
    selectedTypes,
    hasTypeFilter,
    applyTypeFilter,
    clearTypeFilter,
    goToPage,
    retry: load,
  }
}
