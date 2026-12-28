<script setup lang="ts">
import { ref } from 'vue'
import BrandHeader from './components/BrandHeader.vue'
import HeroScreen from './features/landing/HeroScreen.vue'
import MenuScreen from './features/menu/MenuScreen.vue'
import { type PizzaId } from './features/pizza/catalog'

const screen = ref<'home' | 'menu'>('home')
const selected = ref<PizzaId>('caprese')
const info = ref(false)
const openMenu = () => { screen.value = 'menu' }
</script>
<template>
  <BrandHeader @home="screen='home'" @menu="openMenu" @order="openMenu" @info="info=true"/>
  <main>
    <Transition name="screen" mode="out-in">
      <HeroScreen v-if="screen==='home'" @explore="openMenu"/>
      <MenuScreen v-else :selected="selected" @select="selected=$event" @customize="info=true"/>
    </Transition>
  </main>
  <dialog :open="info" class="info-panel">
    <h2>Próximamente</h2><p>Información del local y pedidos pendiente de validar.</p>
    <button @click="info=false">Cerrar</button>
  </dialog>
</template>
<style>
.screen-enter-active,.screen-leave-active{transition:opacity .22s ease,transform .22s ease}
.screen-enter-from{opacity:0;transform:translateY(8px)}
.screen-leave-to{opacity:0;transform:translateY(-8px)}
</style>
