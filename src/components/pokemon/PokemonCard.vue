<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useFavoritesStore } from '@/stores/favorites.store'
import { useTypeColors } from '@/composables/useTypeColors'
import { formatName, formatPokedexNumber } from '@/utils/text'
import PokemonTypeBadge from './PokemonTypeBadge.vue'
import FavoriteButton from './FavoriteButton.vue'
import type { Pokemon } from '@/types/pokemon.types'

const { pokemon } = defineProps<{ pokemon: Pokemon }>()
const { getTypeStyle } = useTypeColors()
const favoritesStore = useFavoritesStore()
</script>

<template>
  <RouterLink
    :to="`/pokemon/${pokemon.name}`"
    class="group relative flex min-h-36 flex-col overflow-hidden rounded-2xl p-4 text-white shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md"
    :style="getTypeStyle(pokemon.types[0] ?? 'normal')"
  >
    <div class="relative z-10 flex items-start justify-between">
      <div>
        <span class="text-xs font-semibold text-white/80">{{ formatPokedexNumber(pokemon.id) }}</span>
        <h3 class="text-lg leading-tight font-bold">{{ formatName(pokemon.name) }}</h3>
      </div>
      <FavoriteButton
        :model-value="favoritesStore.isFavorite(pokemon.id)"
        @update:model-value="favoritesStore.toggleFavorite(pokemon)"
      />
    </div>

    <div class="relative z-10 mt-2 flex flex-wrap gap-1">
      <PokemonTypeBadge v-for="type in pokemon.types" :key="type" :type="type" variant="translucent" />
    </div>

    <div
      aria-hidden="true"
      class="absolute right-0 bottom-0 h-28 w-28 -translate-x-2 translate-y-2 rounded-full bg-white/20 blur-xl"
    />
    <img
      :src="pokemon.image"
      :alt="pokemon.name"
      loading="lazy"
      class="pointer-events-none absolute -right-3 -bottom-3 h-24 w-24 object-contain drop-shadow-lg transition-transform duration-200 group-hover:scale-110"
    />
  </RouterLink>
</template>
