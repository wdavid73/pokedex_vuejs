<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section>
    <h1 class="text-2xl font-bold">Detalle de Pokémon</h1>
    <p class="text-slate-500">Mostrando: {{ route.params.name }}</p>
  </section>
</template>
