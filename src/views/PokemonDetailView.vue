<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePokemonDetail } from '@/composables/usePokemonDetail'
import { useTypeColors } from '@/composables/useTypeColors'
import { useFavoritesStore } from '@/stores/favorites.store'
import { useShare } from '@/composables/useShare'
import { formatName, formatPokedexNumber } from '@/utils/text'
import PokemonTypeBadge from '@/components/pokemon/PokemonTypeBadge.vue'
import FavoriteButton from '@/components/pokemon/FavoriteButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorState from '@/components/common/ErrorState.vue'

const route = useRoute()
const router = useRouter()
const name = computed(() => route.params.name as string)

const { detail, isLoading, error, retry } = usePokemonDetail(name)
const { getTypeStyle } = useTypeColors()
const favoritesStore = useFavoritesStore()
const { copied, error: shareError, shareToClipboard } = useShare()

function toggleFavorite() {
  if (!detail.value) return
  // Use the route slug (name.value), not detail.value.name — that one is display-formatted
  // ("Bulbasaur"), and PokedexView/FavoritesView route to /pokemon/<raw-slug>.
  favoritesStore.toggleFavorite({
    id: detail.value.id,
    name: name.value,
    image: detail.value.image,
    types: detail.value.types,
  })
}

function handleShare() {
  if (!detail.value) return
  const attributes = [
    ...detail.value.types.map(formatName),
    detail.value.category,
    `${detail.value.weightKg.toFixed(1)} kg`,
    `${detail.value.heightM.toFixed(1)} m`,
    ...detail.value.abilities,
  ].filter(Boolean)
  shareToClipboard([detail.value.name, ...attributes].join(', '))
}
</script>

<template>
  <section>
    <LoadingSpinner v-if="isLoading" label="Cargando Pokémon…" />
    <ErrorState v-else-if="error" :message="error" @retry="retry" />

    <div v-else-if="detail" class="mx-auto max-w-2xl overflow-hidden rounded-2xl bg-white shadow-sm">
      <div class="flex items-center justify-between p-4">
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200"
          aria-label="Volver"
          @click="router.back()"
        >
          ←
        </button>
        <FavoriteButton :model-value="favoritesStore.isFavorite(detail.id)" @update:model-value="toggleFavorite" />
      </div>

      <div class="relative flex justify-center pb-2">
        <div
          aria-hidden="true"
          class="absolute top-1/2 h-56 w-56 -translate-y-1/2 rounded-full opacity-90"
          :style="getTypeStyle(detail.types[0])"
        />
        <img :src="detail.image" alt="" class="relative z-10 h-48 w-48 object-contain drop-shadow-xl" />
      </div>

      <div class="px-6 pb-6">
        <span class="text-sm font-semibold text-slate-500">{{ formatPokedexNumber(detail.id) }}</span>
        <h1 class="text-2xl font-bold text-slate-900">{{ detail.name }}</h1>
        <div class="mt-2 flex gap-2">
          <PokemonTypeBadge v-for="type in detail.types" :key="type" :type="type" />
        </div>

        <p class="mt-4 text-slate-600">{{ detail.description }}</p>

        <dl class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <dt class="flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <span aria-hidden="true">⚖️</span> Peso
            </dt>
            <dd class="mt-1 rounded-xl border border-slate-200 px-3 py-2 text-center font-medium text-slate-800">
              {{ detail.weightKg.toFixed(1) }} kg
            </dd>
          </div>
          <div>
            <dt class="flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <span aria-hidden="true">📏</span> Altura
            </dt>
            <dd class="mt-1 rounded-xl border border-slate-200 px-3 py-2 text-center font-medium text-slate-800">
              {{ detail.heightM.toFixed(1) }} m
            </dd>
          </div>
          <div>
            <dt class="flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <span aria-hidden="true">🏷️</span> Categoría
            </dt>
            <dd class="mt-1 rounded-xl border border-slate-200 px-3 py-2 text-center font-medium text-slate-800">
              {{ detail.category || '—' }}
            </dd>
          </div>
          <div>
            <dt class="flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <span aria-hidden="true">✨</span> Habilidad
            </dt>
            <dd class="mt-1 rounded-xl border border-slate-200 px-3 py-2 text-center font-medium text-slate-800">
              {{ detail.abilities.join(', ') }}
            </dd>
          </div>
        </dl>

        <div class="mt-6">
          <h2 class="text-xs font-semibold tracking-wide text-slate-500 uppercase">Género</h2>
          <div v-if="detail.gender" class="mt-2">
            <div class="flex h-2 overflow-hidden rounded-full bg-slate-100">
              <div class="bg-sky-400" :style="{ width: detail.gender.male + '%' }" />
              <div class="bg-pink-400" :style="{ width: detail.gender.female + '%' }" />
            </div>
            <div class="mt-1 flex justify-between text-sm text-slate-600">
              <span>♂ {{ detail.gender.male.toFixed(1) }}%</span>
              <span>♀ {{ detail.gender.female.toFixed(1) }}%</span>
            </div>
          </div>
          <p v-else class="mt-2 text-sm text-slate-500">Sin género</p>
        </div>

        <div v-if="detail.weaknesses.length" class="mt-6">
          <h2 class="text-xs font-semibold tracking-wide text-slate-500 uppercase">Debilidades</h2>
          <div class="mt-2 flex flex-wrap gap-2">
            <PokemonTypeBadge v-for="type in detail.weaknesses" :key="type" :type="type" />
          </div>
        </div>

        <button
          type="button"
          class="mt-6 w-full rounded-full bg-slate-100 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200"
          aria-live="polite"
          @click="handleShare"
        >
          {{ copied ? '¡Copiado al portapapeles!' : shareError ? 'No se pudo copiar' : 'Compartir' }}
        </button>
      </div>
    </div>
  </section>
</template>
