<script setup lang="ts">
defineProps<{ light?: boolean }>()
defineEmits<{ home: []; menu: []; order: []; info: [] }>()
</script>

<template>
  <header class="site-header" :class="{ 'site-header--light': light }">
    <button class="wordmark" aria-label="Maracaná Pizza Bar, inicio" @click="$emit('home')">
      <span>MARACANÁ</span><small>PIZZA BAR</small>
    </button>
    <nav aria-label="Navegación principal">
      <button @click="$emit('menu')">Carta</button>
      <button @click="$emit('order')">Pedir online</button>
      <button @click="$emit('info')">Local y horarios</button>
    </nav>
  </header>
</template>
