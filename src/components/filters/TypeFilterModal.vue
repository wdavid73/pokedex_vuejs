<script setup lang="ts">
import { ref, watch, nextTick, onUnmounted } from 'vue'
import { ALL_TYPES } from '@/composables/useTypeColors'
import { formatName } from '@/utils/text'
import type { PokemonType } from '@/types/pokemon.types'

const props = defineProps<{ modelValue: PokemonType[]; open: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [types: PokemonType[]]; close: [] }>()

// Local draft so unchecking boxes and hitting "Cancelar" doesn't touch the applied filter.
const draft = ref<PokemonType[]>([...props.modelValue])
const panel = ref<HTMLElement | null>(null)

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}

// Escape is bound at the document level (not on the dialog itself) because
// nothing inside is guaranteed to hold focus when the key is pressed.
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      draft.value = [...props.modelValue]
      document.addEventListener('keydown', handleKeydown)
      nextTick(() => panel.value?.focus())
    } else {
      document.removeEventListener('keydown', handleKeydown)
    }
  },
)

onUnmounted(() => document.removeEventListener('keydown', handleKeydown))

function toggle(type: PokemonType) {
  const i = draft.value.indexOf(type)
  if (i === -1) draft.value.push(type)
  else draft.value.splice(i, 1)
}

function apply() {
  emit('update:modelValue', draft.value)
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="$emit('close')"
    >
      <div
        ref="panel"
        class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl outline-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="type-filter-title"
        tabindex="-1"
      >
        <div class="flex items-center justify-between">
          <h2 id="type-filter-title" class="text-lg font-bold text-slate-900">Filtra por tus preferencias</h2>
          <button
            type="button"
            aria-label="Cerrar"
            class="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-600"
            @click="$emit('close')"
          >
            ✕
          </button>
        </div>

        <h3 class="mt-4 text-sm font-semibold text-slate-500">Tipo</h3>
        <div class="mt-2 grid max-h-80 grid-cols-2 gap-1 overflow-y-auto pr-1">
          <label
            v-for="type in ALL_TYPES"
            :key="type"
            class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50"
          >
            <input
              type="checkbox"
              :checked="draft.includes(type)"
              class="h-4 w-4 rounded accent-blue-700"
              @change="toggle(type)"
            />
            <span class="text-sm text-slate-700">{{ formatName(type) }}</span>
          </label>
        </div>

        <div class="mt-6 flex flex-col gap-2">
          <button
            type="button"
            class="rounded-full bg-blue-700 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
            @click="apply"
          >
            Aplicar
          </button>
          <button
            type="button"
            class="rounded-full bg-slate-100 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200"
            @click="$emit('close')"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
