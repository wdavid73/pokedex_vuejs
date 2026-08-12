<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-900">
    <header class="bg-white shadow-sm">
      <!-- TODO (Fase 4): this top nav becomes a persistent left sidebar on desktop,
           replacing the mobile bottom-nav (Pokedex | Regiones | Favoritos) mockup. -->
      <nav class="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <span class="text-lg font-bold text-red-600">Pokédex</span>
        <div class="flex gap-4 text-sm font-medium">
          <RouterLink to="/" class="hover:text-red-600">Pokédex</RouterLink>
          <RouterLink to="/regions" class="hover:text-red-600">Regiones</RouterLink>
          <RouterLink to="/favorites" class="hover:text-red-600">Favoritos</RouterLink>
        </div>
      </nav>
    </header>

    <main class="mx-auto max-w-5xl px-4 py-6">
      <RouterView />
    </main>
  </div>
</template>
