import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useFavoritesStore } from '@/stores/favorites.store'
import type { Pokemon } from '@/types/pokemon.types'

function pokemon(id: number, name: string): Pokemon {
  return { id, name, image: `https://example.com/${id}.png`, types: ['normal'] }
}

describe('favorites store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useFavoritesStore()
    expect(store.favorites).toEqual([])
    expect(store.isFavorite(1)).toBe(false)
  })

  it('toggleFavorite adds a pokemon that is not yet favorited', () => {
    const store = useFavoritesStore()
    store.toggleFavorite(pokemon(25, 'pikachu'))

    expect(store.favorites).toHaveLength(1)
    expect(store.isFavorite(25)).toBe(true)
  })

  it('toggleFavorite removes a pokemon that is already favorited', () => {
    const store = useFavoritesStore()
    store.toggleFavorite(pokemon(25, 'pikachu'))
    store.toggleFavorite(pokemon(25, 'pikachu'))

    expect(store.favorites).toHaveLength(0)
    expect(store.isFavorite(25)).toBe(false)
  })

  it('keeps multiple favorites distinct by id', () => {
    const store = useFavoritesStore()
    store.toggleFavorite(pokemon(1, 'bulbasaur'))
    store.toggleFavorite(pokemon(4, 'charmander'))

    expect(store.favorites.map((p) => p.id)).toEqual([1, 4])
    expect(store.isFavorite(1)).toBe(true)
    expect(store.isFavorite(4)).toBe(true)
    expect(store.isFavorite(999)).toBe(false)
  })

  it('removeFavorite removes only the matching id', () => {
    const store = useFavoritesStore()
    store.toggleFavorite(pokemon(1, 'bulbasaur'))
    store.toggleFavorite(pokemon(4, 'charmander'))

    store.removeFavorite(1)

    expect(store.favorites.map((p) => p.id)).toEqual([4])
  })
})
