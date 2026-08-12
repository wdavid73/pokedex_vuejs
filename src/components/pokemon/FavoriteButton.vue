<script setup lang="ts">
const { modelValue } = defineProps<{ modelValue: boolean }>()
defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>

<template>
  <button
    type="button"
    class="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition-colors hover:bg-white"
    :aria-label="modelValue ? 'Quitar de favoritos' : 'Agregar a favoritos'"
    :aria-pressed="modelValue"
    @click.stop.prevent="$emit('update:modelValue', !modelValue)"
  >
    <svg
      viewBox="0 0 24 24"
      class="h-5 w-5 text-slate-500"
      :class="{ 'text-red-500': modelValue }"
      :fill="modelValue ? '#ef4444' : 'none'"
      stroke="currentColor"
      stroke-width="2"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M12 21s-6.716-4.35-9.428-8.06C.686 10.09 1.08 6.5 3.879 4.976 6.024 3.81 8.607 4.44 10 6.2l2 2.4 2-2.4c1.393-1.76 3.976-2.39 6.121-1.224 2.8 1.524 3.193 5.114 1.307 7.964C18.716 16.65 12 21 12 21z"
      />
    </svg>
  </button>
</template>
