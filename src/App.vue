<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import pokeballIcon from '@/assets/illustrations/pokeball-loader.png'

const navItems = [
  {
    to: '/',
    label: 'Pokédex',
    paths: [
      'M4 10.5 12 4l8 6.5',
      'M6 9.5V19a1 1 0 0 0 1 1h3v-5h4v5h3a1 1 0 0 0 1-1V9.5',
    ],
  },
  {
    to: '/regions',
    label: 'Regiones',
    circle: { cx: 12, cy: 12, r: 8 },
    paths: ['M4 12h16', 'M12 4c2.5 2.2 4 5 4 8s-1.5 5.8-4 8c-2.5-2.2-4-5-4-8s1.5-5.8 4-8Z'],
  },
  {
    to: '/favorites',
    label: 'Favoritos',
    paths: [
      'M12 21s-6.716-4.35-9.428-8.06C.686 10.09 1.08 6.5 3.879 4.976 6.024 3.81 8.607 4.44 10 6.2l2 2.4 2-2.4c1.393-1.76 3.976-2.39 6.121-1.224 2.8 1.524 3.193 5.114 1.307 7.964C18.716 16.65 12 21 12 21z',
    ],
  },
  {
    to: '/profile',
    label: 'Perfil',
    circle: { cx: 12, cy: 8, r: 3.5 },
    paths: ['M4.5 20c1.5-4 5-5.5 7.5-5.5s6 1.5 7.5 5.5'],
  },
]
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-900 md:flex">
    <a
      href="#main-content"
      class="sr-only rounded-full bg-red-600 px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
    >
      Saltar al contenido
    </a>

    <!-- Desktop sidebar (spec §7 Fase 4: mobile bottom-nav → sidebar on wide screens) -->
    <aside class="hidden shrink-0 border-r border-slate-200 bg-white md:sticky md:top-0 md:flex md:h-screen md:w-56 md:flex-col md:px-4 md:py-6">
      <RouterLink to="/" class="flex items-center gap-2 px-2">
        <img :src="pokeballIcon" alt="" class="h-7 w-7" />
        <span class="text-lg font-bold text-red-600">Pokédex</span>
      </RouterLink>

      <nav class="mt-8 flex flex-col gap-1">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="sidebar-link flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2">
            <circle v-if="item.circle" :cx="item.circle.cx" :cy="item.circle.cy" :r="item.circle.r" />
            <path v-for="d in item.paths" :key="d" :d="d" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          {{ item.label }}
        </RouterLink>
      </nav>
    </aside>

    <div class="flex min-h-screen flex-1 flex-col">
      <!-- Mobile/tablet top bar (below md, sidebar takes over above) -->
      <header class="bg-white shadow-sm md:hidden">
        <nav class="flex items-center justify-between px-4 py-3">
          <RouterLink to="/" class="text-lg font-bold text-red-600">Pokédex</RouterLink>
          <div class="flex gap-4 text-sm font-medium">
            <RouterLink to="/regions" class="hover:text-red-600">Regiones</RouterLink>
            <RouterLink to="/favorites" class="hover:text-red-600">Favoritos</RouterLink>
            <RouterLink to="/profile" class="hover:text-red-600">Perfil</RouterLink>
          </div>
        </nav>
      </header>

      <main id="main-content" class="flex-1 px-4 py-6 md:px-8">
        <div class="mx-auto max-w-5xl">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.sidebar-link.router-link-exact-active {
  background-color: var(--color-red-50);
  color: var(--color-red-600);
}
</style>
