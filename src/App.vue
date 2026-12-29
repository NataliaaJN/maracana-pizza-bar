<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, computed } from 'vue'
import BrandHeader from './components/BrandHeader.vue'
import InfoDialog from './components/InfoDialog.vue'
import HeroScreen from './features/landing/HeroScreen.vue'
import BuilderScreen from './features/builder/BuilderScreen.vue'
import GoalAnimation from './features/goal/GoalAnimation.vue'
import GoalScreen from './features/goal/GoalScreen.vue'
import { newCart, activePizza, addPizza, selectPizza, updatePizza, duplicatePizza, removePizza } from './features/builder/cart'
type Screen = 'home' | 'builder' | 'animation' | 'goal'
const routes: Record<string,Screen> = {'':'home','inicio':'home','carta':'builder','alineacion':'builder','gol':'goal'}
const parseRoute = ():Screen => routes[location.hash.slice(1)] ?? 'home'
const screen = ref<Screen>(parseRoute())
const cart = ref(newCart())
const order = computed(()=>activePizza(cart.value))
const info = ref<'location'|'order'|null>(null)
function navigate(target:Screen, replace=false) {
  const hash: Record<Screen,string>={home:'inicio',builder:'carta',animation:'gol',goal:'gol'}
  if(target!==screen.value) {
    screen.value=target
    if(replace)history.replaceState(null,'','#'+hash[target]);else history.pushState(null,'','#'+hash[target])
    scrollTo({top:0,behavior:'instant'})
  }
}
function handleRoute(){screen.value=parseRoute();if(location.hash==='#alineacion')history.replaceState(null,'','#carta');scrollTo({top:0,behavior:'instant'})}
function editPizza(id:number){cart.value=selectPizza(cart.value,id);navigate('builder')}
function focusScreen(){ const heading=document.querySelector<HTMLElement>('main h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})} }
onMounted(()=>{if(location.hash==='#alineacion')history.replaceState(null,'','#carta');addEventListener('popstate',handleRoute);addEventListener('hashchange',handleRoute)})
onBeforeUnmount(()=>{removeEventListener('popstate',handleRoute);removeEventListener('hashchange',handleRoute)})
</script>
<template>
  <a class="skip-link" href="#main" @click.prevent="focusScreen">Saltar al contenido</a>
  <BrandHeader :light="screen==='goal'" @home="navigate('home')" @menu="navigate('builder')" @order="screen==='goal'?info='order':navigate('builder')" @info="info='location'" :count="cart.items.length"/>
  <main id="main">
    <Transition name="screen" mode="out-in" @after-enter="focusScreen">
      <HeroScreen v-if="screen==='home'" @explore="navigate('builder')"/>
      <BuilderScreen v-else-if="screen==='builder'" :order="order" :cart="cart" @update="cart=updatePizza(cart,$event)" @select="cart=selectPizza(cart,$event)" @add="cart=addPizza(cart)" @duplicate="cart=duplicatePizza(cart)" @remove="cart=removePizza(cart,$event)" @continue="navigate('animation')"/>
      <GoalAnimation v-else-if="screen==='animation'" @done="navigate('goal',true)"/>
      <GoalScreen v-else :cart="cart" :order="order" @order-now="info='order'" @menu="navigate('builder')" @edit="editPizza"/>
    </Transition>
  </main>
  <InfoDialog :kind="info" @close="info=null"/>
</template>
<style>
.screen-enter-active,.screen-leave-active{transition:opacity .22s ease,transform .22s ease}
.screen-enter-from{opacity:0;transform:translateY(8px)}
.screen-leave-to{opacity:0;transform:translateY(-8px)}
main h1:focus{outline:none}
.skip-link{position:fixed;top:0;left:0;transform:translateY(-110%);background:var(--lime);color:var(--plum);z-index:100;padding:12px;font-weight:700}
.skip-link:focus{transform:translateY(0)}
</style>
