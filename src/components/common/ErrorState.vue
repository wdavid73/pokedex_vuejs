<script setup lang="ts">
import magikarpError from '@/assets/illustrations/magikarp-error.png'

withDefaults(defineProps<{ message?: string }>(), {
  message: 'Algo salió mal. Inténtalo de nuevo.',
})
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 py-12 text-center">
    <img :src="magikarpError" alt="" class="h-28 w-28 object-contain" />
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
