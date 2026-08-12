<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePokemonDetail } from '@/composables/usePokemonDetail'
import { useTypeColors } from '@/composables/useTypeColors'
import { formatPokedexNumber } from '@/utils/text'
import PokemonTypeBadge from '@/components/pokemon/PokemonTypeBadge.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorState from '@/components/common/ErrorState.vue'

const route = useRoute()
const router = useRouter()
const name = computed(() => route.params.name as string)

const { detail, isLoading, error, retry } = usePokemonDetail(name)
const { getTypeStyle } = useTypeColors()
</script>

<template>
  <section>
    <LoadingSpinner v-if="isLoading" label="Cargando Pokémon…" />
    <ErrorState v-else-if="error" :message="error" @retry="retry" />

    <div v-else-if="detail" class="overflow-hidden rounded-2xl shadow-sm">
      <header class="relative p-6 pb-16 text-white" :style="getTypeStyle(detail.types[0])">
        <div class="flex items-center justify-between">
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30"
            aria-label="Volver"
            @click="router.back()"
          >
            ←
          </button>
          <!-- TODO (Fase 3): favorite toggle goes here once the favorites store exists. -->
        </div>

        <div class="relative z-10 mt-2">
          <span class="text-sm font-semibold text-white/80">{{ formatPokedexNumber(detail.id) }}</span>
          <h1 class="text-3xl font-bold">{{ detail.name }}</h1>
          <div class="mt-2 flex gap-2">
            <PokemonTypeBadge v-for="type in detail.types" :key="type" :type="type" variant="translucent" />
          </div>
        </div>

        <img
          :src="detail.image"
          :alt="detail.name"
          class="pointer-events-none absolute -bottom-10 right-6 h-40 w-40 object-contain drop-shadow-xl"
        />
      </header>

      <div class="bg-white p-6 pt-14">
        <p class="text-slate-600">{{ detail.description }}</p>

        <dl class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <dt class="text-xs font-semibold tracking-wide text-slate-400 uppercase">Peso</dt>
            <dd class="mt-1 font-medium text-slate-800">{{ detail.weightKg.toFixed(1) }} kg</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold tracking-wide text-slate-400 uppercase">Altura</dt>
            <dd class="mt-1 font-medium text-slate-800">{{ detail.heightM.toFixed(1) }} m</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold tracking-wide text-slate-400 uppercase">Categoría</dt>
            <dd class="mt-1 font-medium text-slate-800">{{ detail.category || '—' }}</dd>
          </div>
          <div>
            <dt class="text-xs font-semibold tracking-wide text-slate-400 uppercase">Habilidad</dt>
            <dd class="mt-1 font-medium text-slate-800">{{ detail.abilities.join(', ') }}</dd>
          </div>
        </dl>

        <div class="mt-6">
          <h2 class="text-xs font-semibold tracking-wide text-slate-400 uppercase">Género</h2>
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
          <h2 class="text-xs font-semibold tracking-wide text-slate-400 uppercase">Debilidades</h2>
          <div class="mt-2 flex flex-wrap gap-2">
            <PokemonTypeBadge v-for="type in detail.weaknesses" :key="type" :type="type" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
