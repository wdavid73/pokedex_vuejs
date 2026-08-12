<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useFavoritesStore } from '@/stores/favorites.store'
import { useTypeColors } from '@/composables/useTypeColors'
import { formatName, formatPokedexNumber } from '@/utils/text'
import PokemonTypeBadge from '@/components/pokemon/PokemonTypeBadge.vue'
import FavoriteButton from '@/components/pokemon/FavoriteButton.vue'
import magikarpEmpty from '@/assets/illustrations/magikarp-error.png'

const favoritesStore = useFavoritesStore()
const { getTypeStyle } = useTypeColors()
</script>

<template>
  <section>
    <h1 class="text-2xl font-bold">Favoritos</h1>

    <div
      v-if="favoritesStore.favorites.length === 0"
      class="flex flex-col items-center justify-center gap-3 py-16 text-center"
    >
      <img :src="magikarpEmpty" alt="" class="h-28 w-28 object-contain" />
      <p class="font-semibold text-slate-700">No has marcado ningún Pokémon como favorito</p>
      <p class="max-w-xs text-sm text-slate-500">
        Haz clic en el ícono de corazón de tus Pokémon favoritos y aparecerán aquí.
      </p>
    </div>

    <div v-else class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="pokemon in favoritesStore.favorites"
        :key="pokemon.id"
        class="group relative flex items-stretch overflow-hidden rounded-2xl text-white shadow-sm"
        :style="getTypeStyle(pokemon.types[0] ?? 'normal')"
      >
        <RouterLink :to="`/pokemon/${pokemon.name}`" class="flex flex-1 items-center gap-3 p-4">
          <div class="flex-1">
            <span class="text-xs font-semibold text-white/80">{{ formatPokedexNumber(pokemon.id) }}</span>
            <h3 class="text-lg leading-tight font-bold">{{ formatName(pokemon.name) }}</h3>
            <div class="mt-2 flex flex-wrap gap-1">
              <PokemonTypeBadge v-for="type in pokemon.types" :key="type" :type="type" variant="translucent" />
            </div>
          </div>
          <img :src="pokemon.image" alt="" class="h-20 w-20 shrink-0 object-contain drop-shadow-lg" />
        </RouterLink>

        <FavoriteButton
          :model-value="true"
          class="absolute top-3 right-3"
          @update:model-value="favoritesStore.removeFavorite(pokemon.id)"
        />

        <button
          type="button"
          class="flex w-0 shrink-0 items-center justify-center overflow-hidden bg-red-600/90 text-white opacity-0 transition-all duration-200 group-hover:w-14 group-hover:opacity-100"
          aria-label="Eliminar de favoritos"
          @click="favoritesStore.removeFavorite(pokemon.id)"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M4 7h16M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3m-8 0 1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13"
            />
          </svg>
        </button>
      </div>
    </div>
  </section>
</template>
