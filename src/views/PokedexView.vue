<script setup lang="ts">
import { usePokemonList } from '@/composables/usePokemonList'
import PokemonCard from '@/components/pokemon/PokemonCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import PaginationControls from '@/components/common/PaginationControls.vue'

const { pokemons, totalCount, totalPages, page, isLoading, error, searchInput, goToPage, retry } =
  usePokemonList()
</script>

<template>
  <section>
    <h1 class="text-2xl font-bold">Pokédex</h1>

    <label class="relative mt-4 block max-w-md">
      <span class="sr-only">Buscar Pokémon</span>
      <svg
        class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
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

    <LoadingSpinner v-if="isLoading" label="Cargando Pokémon…" />
    <ErrorState v-else-if="error" :message="error" @retry="retry" />

    <template v-else>
      <p v-if="searchInput && totalCount === 0" class="mt-8 text-center text-slate-500">
        No se encontraron resultados para "{{ searchInput }}".
      </p>

      <div v-else class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        <PokemonCard v-for="pokemon in pokemons" :key="pokemon.id" :pokemon="pokemon" />
      </div>

      <div v-if="totalPages > 1" class="mt-8">
        <PaginationControls :page="page" :total-pages="totalPages" @update:page="goToPage" />
      </div>
    </template>
  </section>
</template>
