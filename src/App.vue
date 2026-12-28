<script setup lang="ts">
import { ref } from 'vue'
import BrandHeader from './components/BrandHeader.vue'
import HeroScreen from './features/landing/HeroScreen.vue'
const info = ref(false)
</script>
<template>
  <BrandHeader @home="info=false" @menu="info=false" @order="info=true" @info="info=true"/>
  <main><HeroScreen @explore="info=true"/></main>
  <dialog :open="info" class="info-panel">
    <h2>Carta en desarrollo</h2><p>Estamos preparando la experiencia.</p>
    <button @click="info=false">Cerrar</button>
  </dialog>
</template>
