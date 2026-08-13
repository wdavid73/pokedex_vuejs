<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import onboardingTrainer1 from '@/assets/illustrations/onboarding-trainer-1.png'
import onboardingTrainer2 from '@/assets/illustrations/onboarding-trainer-2.png'

const router = useRouter()
const step = ref(0)

const slides = [
  {
    image: onboardingTrainer1,
    title: 'Todos los Pokémon en un solo lugar',
    subtitle: 'Accede a una amplia lista de Pokémon de todas las generaciones creadas por Nintendo',
    cta: 'Continuar',
  },
  {
    image: onboardingTrainer2,
    title: 'Mantén tu Pokédex actualizada',
    subtitle: 'Regístrate y guarda tu perfil, Pokémon favoritos, configuraciones y mucho más en la aplicación',
    cta: 'Empecemos',
  },
]

const current = computed(() => slides[step.value])

function handleCta() {
  if (step.value < slides.length - 1) {
    step.value++
  } else {
    localStorage.setItem('pokedex-onboarding-seen', 'true')
    router.push('/')
  }
}
</script>

<template>
  <section class="mx-auto flex max-w-sm flex-col items-center py-12 text-center">
    <img :src="current.image" :alt="current.title" class="h-56 w-auto object-contain" />
    <h1 class="mt-8 text-2xl font-bold text-slate-900">{{ current.title }}</h1>
    <p class="mt-3 text-slate-500">{{ current.subtitle }}</p>

    <div class="mt-6 flex gap-2">
      <span
        v-for="(_, i) in slides"
        :key="i"
        class="h-2 rounded-full transition-all"
        :class="i === step ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200'"
      />
    </div>

    <button
      type="button"
      class="mt-8 w-full rounded-full bg-blue-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
      @click="handleCta"
    >
      {{ current.cta }}
    </button>
  </section>
</template>
