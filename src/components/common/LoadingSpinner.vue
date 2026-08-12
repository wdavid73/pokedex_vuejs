<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), { label: 'Cargando…' })
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 py-12" role="status" aria-live="polite">
    <div class="pokeball" aria-hidden="true">
      <span class="pokeball__button" />
    </div>
    <p class="text-sm text-slate-500">{{ label }}</p>
  </div>
</template>

<style scoped>
.pokeball {
  box-sizing: border-box;
  width: 3rem;
  height: 3rem;
  border: 3px solid #1a1a1a;
  border-radius: 50%;
  position: relative;
  background: linear-gradient(
    to bottom,
    #ee1515 0%,
    #ee1515 calc(50% - 2px),
    #1a1a1a calc(50% - 2px),
    #1a1a1a calc(50% + 2px),
    #fff calc(50% + 2px),
    #fff 100%
  );
  animation: pokeball-spin 1s linear infinite;
}

.pokeball__button {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0.9rem;
  height: 0.9rem;
  background: #fff;
  border: 3px solid #1a1a1a;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

@keyframes pokeball-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
