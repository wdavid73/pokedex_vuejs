<script setup lang="ts">
import pokeballLoader from '@/assets/illustrations/pokeball-loader.png'

withDefaults(defineProps<{ label?: string }>(), { label: 'Cargando…' })
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 py-12" role="status" aria-live="polite">
    <img :src="pokeballLoader" alt="" aria-hidden="true" class="h-12 w-12 animate-spin" />
    <p class="text-sm text-slate-500">{{ label }}</p>
  </div>
</template>
