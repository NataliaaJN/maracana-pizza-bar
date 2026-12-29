<script setup lang="ts">
defineProps<{ light?: boolean; count?: number }>()
defineEmits<{ home: []; menu: []; order: []; info: [] }>()
</script>

<template>
  <header class="site-header" :class="{ 'site-header--light': light }">
    <button class="wordmark" aria-label="Maracaná Pizza Bar, inicio" @click="$emit('home')">
      <span>MARACANÁ</span><small>PIZZA BAR</small>
    </button>
    <nav aria-label="Navegación principal">
      <button @click="$emit('menu')">Carta</button>
      <button @click="$emit('order')">Pedir online<span v-if="count" class="header-count" :aria-label="count+' pizzas en el pedido'">{{count}}</span></button>
      <button @click="$emit('info')">Local y horarios</button>
    </nav>
  </header>
</template>

<style scoped>
.header-count{display:inline-grid;place-items:center;min-width:19px;height:19px;margin-left:5px;border:1px solid currentColor;border-radius:6px;color:var(--lime);font-size:.72rem}.site-header--light .header-count{color:inherit}@media(max-width:420px){.header-count{display:none}}
</style>
