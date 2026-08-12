<script setup lang="ts">
const { page, totalPages } = defineProps<{ page: number; totalPages: number }>()
defineEmits<{ 'update:page': [page: number] }>()
</script>

<template>
  <nav class="flex items-center justify-center gap-4" aria-label="Paginación">
    <button
      type="button"
      class="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 transition-colors enabled:hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
      :disabled="page <= 1"
      @click="$emit('update:page', page - 1)"
    >
      ← Anterior
    </button>

    <span class="text-sm text-slate-500">Página {{ page }} de {{ totalPages }}</span>

    <button
      type="button"
      class="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 transition-colors enabled:hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
      :disabled="page >= totalPages"
      @click="$emit('update:page', page + 1)"
    >
      Siguiente →
    </button>
  </nav>
</template>
