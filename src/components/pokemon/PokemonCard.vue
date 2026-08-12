<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useTypeColors } from '@/composables/useTypeColors'
import { formatName, formatPokedexNumber } from '@/utils/text'
import PokemonTypeBadge from './PokemonTypeBadge.vue'
import type { Pokemon } from '@/types/pokemon.types'

const { pokemon } = defineProps<{ pokemon: Pokemon }>()
const { getTypeStyle } = useTypeColors()
</script>

<template>
  <RouterLink
    :to="`/pokemon/${pokemon.name}`"
    class="group relative flex min-h-36 flex-col overflow-hidden rounded-2xl p-4 text-white shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md"
    :style="getTypeStyle(pokemon.types[0] ?? 'normal')"
  >
    <div class="relative z-10">
      <!-- TODO (Fase 3): favorite toggle goes here, top-right, once the favorites store exists. -->
      <span class="text-xs font-semibold text-white/80">{{ formatPokedexNumber(pokemon.id) }}</span>
      <h3 class="text-lg leading-tight font-bold">{{ formatName(pokemon.name) }}</h3>
      <div class="mt-2 flex flex-wrap gap-1">
        <PokemonTypeBadge v-for="type in pokemon.types" :key="type" :type="type" variant="translucent" />
      </div>
    </div>

    <img
      :src="pokemon.image"
      :alt="pokemon.name"
      loading="lazy"
      class="pointer-events-none absolute -right-3 -bottom-3 h-24 w-24 object-contain drop-shadow-lg transition-transform duration-200 group-hover:scale-110"
    />
  </RouterLink>
</template>
