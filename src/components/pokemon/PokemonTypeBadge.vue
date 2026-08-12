<script setup lang="ts">
import { useTypeColors } from '@/composables/useTypeColors'
import { formatName } from '@/utils/text'
import type { PokemonType } from '@/types/pokemon.types'

const { type, variant = 'solid' } = defineProps<{
  type: PokemonType
  /** 'solid' carries its own type color (use on neutral backgrounds, e.g. weaknesses list).
   *  'translucent' is a plain white pill (use on a surface already colored by this Pokémon's type). */
  variant?: 'solid' | 'translucent'
}>()
const { getTypeStyle, getTypeIcon } = useTypeColors()
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-sm"
    :class="variant === 'translucent' ? 'bg-white/25 text-white backdrop-blur-sm' : 'text-white'"
    :style="variant === 'solid' ? getTypeStyle(type) : undefined"
  >
    <img :src="getTypeIcon(type)" alt="" class="h-3.5 w-3.5 rounded-[3px]" />
    {{ formatName(type) }}
  </span>
</template>
