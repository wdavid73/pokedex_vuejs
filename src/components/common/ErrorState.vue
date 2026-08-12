<script setup lang="ts">
import { buildArtworkUrl } from '@/services/pokeApi'

withDefaults(defineProps<{ message?: string }>(), {
  message: 'Algo salió mal. Inténtalo de nuevo.',
})
defineEmits<{ retry: [] }>()

const MAGIKARP_ID = 129
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 py-12 text-center">
    <img :src="buildArtworkUrl(MAGIKARP_ID)" alt="" class="h-24 w-24 object-contain opacity-70 grayscale" />
    <p class="text-slate-600">{{ message }}</p>
    <button
      type="button"
      class="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
      @click="$emit('retry')"
    >
      Reintentar
    </button>
  </div>
</template>
