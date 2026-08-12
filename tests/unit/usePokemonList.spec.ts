import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { usePokemonList } from '@/composables/usePokemonList'
import type { NamedAPIResource, PokemonDetail, TypeDetail } from '@/types/pokemon.types'

vi.mock('@/services/pokeApi', () => ({
  getPokemonList: vi.fn(),
  getAllPokemonNames: vi.fn(),
  getPokemonDetail: vi.fn(),
  getTypeDetail: vi.fn(),
  mapEntryToPokemon: vi.fn((entry: NamedAPIResource) => {
    const id = Number(entry.url.match(/\/(\d+)\/?$/)?.[1] ?? 0)
    return { id, name: entry.name, image: `https://example.com/${id}.png`, types: [] }
  }),
}))

import { getPokemonList, getAllPokemonNames, getPokemonDetail, getTypeDetail } from '@/services/pokeApi'

function entry(id: number, name: string): NamedAPIResource {
  return { name, url: `https://pokeapi.co/api/v2/pokemon/${id}/` }
}

function detail(id: number, name: string, types: string[]): PokemonDetail {
  return {
    id,
    name,
    height: 10,
    weight: 100,
    base_experience: 50,
    species: { name, url: '' },
    abilities: [],
    sprites: { front_default: null, front_shiny: null },
    types: types.map((t, i) => ({ slot: i + 1, type: { name: t, url: `https://pokeapi.co/api/v2/type/${t}/` } })),
  }
}

function typeDetail(name: string, pokemonNames: string[]): TypeDetail {
  return {
    id: 1,
    name: name as TypeDetail['name'],
    damage_relations: {
      double_damage_from: [],
      double_damage_to: [],
      half_damage_from: [],
      half_damage_to: [],
      no_damage_from: [],
      no_damage_to: [],
    },
    pokemon: pokemonNames.map((n, i) => ({ slot: i + 1, pokemon: entry(i + 1, n) })),
  }
}

describe('usePokemonList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getPokemonDetail).mockImplementation(async (nameOrId) => detail(1, String(nameOrId), ['normal']))
  })

  it('loads the first page from the raw list endpoint when there is no search or filter', async () => {
    vi.mocked(getPokemonList).mockResolvedValue({
      count: 3,
      results: [
        { id: 1, name: 'bulbasaur', image: '', types: [] },
        { id: 2, name: 'ivysaur', image: '', types: [] },
      ],
    })
    vi.mocked(getPokemonDetail).mockImplementation(async (name) => detail(1, String(name), ['grass', 'poison']))

    const list = usePokemonList()
    await flushPromises()

    expect(getPokemonList).toHaveBeenCalledWith(20, 0)
    expect(list.pokemons.value).toHaveLength(2)
    expect(list.pokemons.value[0].types).toEqual(['grass', 'poison'])
    expect(list.totalCount.value).toBe(3)
    expect(list.totalPages.value).toBe(1)
    expect(list.isLoading.value).toBe(false)
    expect(list.error.value).toBeNull()
  })

  it('filters by name over the cached index, and resets to page 1', async () => {
    vi.useFakeTimers()
    vi.mocked(getPokemonList).mockResolvedValue({ count: 0, results: [] })
    vi.mocked(getAllPokemonNames).mockResolvedValue([
      entry(4, 'charmander'),
      entry(5, 'charmeleon'),
      entry(7, 'squirtle'),
    ])

    const list = usePokemonList()
    await flushPromises()
    list.goToPage(1) // no-op, just establishing a baseline

    list.searchInput.value = 'char'
    await vi.advanceTimersByTimeAsync(350)

    expect(getAllPokemonNames).toHaveBeenCalledTimes(1)
    expect(list.pokemons.value.map((p) => p.name)).toEqual(['charmander', 'charmeleon'])
    expect(list.totalCount.value).toBe(2)
    expect(list.page.value).toBe(1)

    vi.useRealTimers()
  })

  it('unions candidates across multiple selected types and dedupes overlaps', async () => {
    vi.mocked(getPokemonList).mockResolvedValue({ count: 0, results: [] })
    vi.mocked(getTypeDetail).mockImplementation(async (typeName) => {
      if (typeName === 'water') return typeDetail('water', ['squirtle', 'psyduck'])
      return typeDetail('flying', ['pidgey', 'psyduck']) // psyduck overlaps — should not be double-counted
    })

    const list = usePokemonList()
    await flushPromises()

    list.applyTypeFilter(['water', 'flying'])
    await flushPromises()

    expect(list.hasTypeFilter.value).toBe(true)
    expect(list.totalCount.value).toBe(3) // squirtle, psyduck, pidgey — deduped
    expect(list.pokemons.value.map((p) => p.name).sort()).toEqual(['pidgey', 'psyduck', 'squirtle'])
  })

  it('clamps goToPage within [1, totalPages] and skips redundant loads', async () => {
    vi.mocked(getPokemonList).mockResolvedValue({ count: 45, results: [] }) // 45 -> 3 pages of 20

    const list = usePokemonList()
    await flushPromises()
    expect(list.totalPages.value).toBe(3)

    list.goToPage(99)
    await flushPromises()
    expect(list.page.value).toBe(3)

    list.goToPage(-5)
    await flushPromises()
    expect(list.page.value).toBe(1)

    const callsBefore = vi.mocked(getPokemonList).mock.calls.length
    list.goToPage(1) // already on page 1 — should not trigger another fetch
    await flushPromises()
    expect(vi.mocked(getPokemonList).mock.calls.length).toBe(callsBefore)
  })

  it('sets a Spanish error message and stops loading when the request fails', async () => {
    vi.mocked(getPokemonList).mockRejectedValue(new Error('network down'))

    const list = usePokemonList()
    await flushPromises()

    expect(list.error.value).toBe('Algo salió mal. Revisa tu conexión e inténtalo de nuevo.')
    expect(list.isLoading.value).toBe(false)
    expect(list.pokemons.value).toEqual([])
  })
})
