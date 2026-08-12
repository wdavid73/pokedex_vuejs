import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Pokemon } from '@/types/pokemon.types'

export const useFavoritesStore = defineStore(
  'favorites',
  () => {
    const favorites = ref<Pokemon[]>([])

    function isFavorite(id: number): boolean {
      return favorites.value.some((p) => p.id === id)
    }

    function toggleFavorite(pokemon: Pokemon) {
      const index = favorites.value.findIndex((p) => p.id === pokemon.id)
      if (index === -1) {
        favorites.value.push(pokemon)
      } else {
        favorites.value.splice(index, 1)
      }
    }

    function removeFavorite(id: number) {
      favorites.value = favorites.value.filter((p) => p.id !== id)
    }

    return { favorites, isFavorite, toggleFavorite, removeFavorite }
  },
  { persist: true },
)
