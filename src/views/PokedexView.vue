<script setup lang="ts">
import { ref } from 'vue'
import { usePokemonList } from '@/composables/usePokemonList'
import PokemonCard from '@/components/pokemon/PokemonCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import PaginationControls from '@/components/common/PaginationControls.vue'
import TypeFilterModal from '@/components/filters/TypeFilterModal.vue'

const {
  pokemons,
  totalCount,
  totalPages,
  page,
  isLoading,
  error,
  searchInput,
  selectedTypes,
  hasTypeFilter,
  applyTypeFilter,
  clearTypeFilter,
  goToPage,
  retry,
} = usePokemonList()

const isFilterOpen = ref(false)
</script>

<template>
  <section>
    <h1 class="text-2xl font-bold">Pokédex</h1>

    <div class="mt-4 flex max-w-lg gap-2">
      <label class="relative block flex-1">
        <span class="sr-only">Buscar Pokémon</span>
        <svg
          aria-hidden="true"
          class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="9" cy="9" r="6" />
          <path d="m17 17-4-4" stroke-linecap="round" />
        </svg>
        <input
          v-model="searchInput"
          type="search"
          placeholder="Buscar Pokémon..."
          class="w-full rounded-full border border-slate-300 bg-white py-2 pr-4 pl-9 text-sm outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
        />
      </label>

      <button
        type="button"
        class="relative flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border transition-colors"
        :class="hasTypeFilter ? 'border-red-600 bg-red-50 text-red-600' : 'border-slate-300 bg-white text-slate-500 hover:bg-slate-50'"
        aria-label="Filtrar por tipo"
        @click="isFilterOpen = true"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="4" y1="6" x2="20" y2="6" stroke-linecap="round" />
          <circle cx="9" cy="6" r="2" fill="currentColor" stroke="none" />
          <line x1="4" y1="12" x2="20" y2="12" stroke-linecap="round" />
          <circle cx="15" cy="12" r="2" fill="currentColor" stroke="none" />
          <line x1="4" y1="18" x2="20" y2="18" stroke-linecap="round" />
          <circle cx="11" cy="18" r="2" fill="currentColor" stroke="none" />
        </svg>
      </button>
    </div>

    <LoadingSpinner v-if="isLoading" label="Cargando Pokémon…" />
    <ErrorState v-else-if="error" :message="error" @retry="retry" />

    <template v-else>
      <div aria-live="polite" role="status">
        <div v-if="hasTypeFilter" class="mt-4 flex items-center gap-2 text-sm">
          <span class="text-slate-500">Se han encontrado <strong class="text-slate-700">{{ totalCount }}</strong> resultados</span>
          <button type="button" class="font-semibold text-blue-700 hover:underline" @click="clearTypeFilter">
            Borrar filtro
          </button>
        </div>

        <p v-if="totalCount === 0" class="mt-8 text-center text-slate-500">
          No se encontraron resultados{{ searchInput ? ` para "${searchInput}"` : '' }}.
        </p>
      </div>

      <div v-if="totalCount > 0" class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <PokemonCard v-for="pokemon in pokemons" :key="pokemon.id" :pokemon="pokemon" />
      </div>

      <div v-if="totalPages > 1" class="mt-8">
        <PaginationControls :page="page" :total-pages="totalPages" @update:page="goToPage" />
      </div>
    </template>

    <TypeFilterModal
      :open="isFilterOpen"
      :model-value="selectedTypes"
      @update:model-value="applyTypeFilter"
      @close="isFilterOpen = false"
    />
  </section>
</template>
