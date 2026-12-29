<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, computed, nextTick } from 'vue'
import BrandHeader from './components/BrandHeader.vue'
import InfoDialog from './components/InfoDialog.vue'
import HeroScreen from './features/landing/HeroScreen.vue'
import BuilderScreen from './features/builder/BuilderScreen.vue'
import type { PizzaOrigin } from './features/goal/packagingMotion'
import GoalScreen from './features/goal/GoalScreen.vue'
import { newCart, activePizza, addPizza, selectPizza, updatePizza, duplicatePizza, removePizza } from './features/builder/cart'
type Screen = 'home' | 'builder' | 'animation' | 'goal'
const routes: Record<string,Screen> = {'':'home','inicio':'home','carta':'builder','alineacion':'builder','gol':'goal'}
const parseRoute = ():Screen => routes[location.hash.slice(1)] ?? 'home'
const screen = ref<Screen>(parseRoute())
const cart = ref(newCart())
const order = computed(()=>activePizza(cart.value))
const info = ref<'location'|'order'|null>(null)
const cartaTop = ref<number | null>(null)
const packagingOrigin = ref<PizzaOrigin | null>(null)
function beginPackaging() {
  const surface = document.querySelector<HTMLElement>('.builder__visual [data-pizza-surface]')
  const rect = surface?.getBoundingClientRect()
  packagingOrigin.value = rect ? {x:rect.x + rect.width / 2,y:rect.y + rect.height / 2,size:rect.width} : null
  navigate('animation')
}
async function finishPackaging() {
  if (screen.value !== 'animation') return
  navigate('goal',true)
  await nextTick()
  focusScreen()
}
function onCarta(top: number | null) {
  if (screen.value !== 'home') return
  cartaTop.value = top
  const hash = top === null ? '#inicio' : '#carta'
  if (location.hash !== hash) history.replaceState(null, '', hash)
}
function navigate(target:Screen, replace=false) {
  const hash: Record<Screen,string>={home:'inicio',builder:'carta',animation:'gol',goal:'gol'}
  if(target!==screen.value) {
    screen.value=target
    cartaTop.value=null
    if(replace)history.replaceState(null,'','#'+hash[target]);else history.pushState(null,'','#'+hash[target])
  } else if (target === 'home') {
    scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
}
function handleRoute(){screen.value=parseRoute();cartaTop.value=null;if(location.hash==='#alineacion')history.replaceState(null,'','#carta')}
function editPizza(id:number){cart.value=selectPizza(cart.value,id);navigate('builder')}
function resetScroll(){scrollTo({top:0,behavior:'instant'})}
function focusScreen(){ const heading=document.querySelector<HTMLElement>(screen.value==='animation'?'.packaging-skip':screen.value==='home' && cartaTop.value!==null?'#builder-title':'main h1');if(heading){if(heading.matches('h1,h2'))heading.tabIndex=-1;heading.focus({preventScroll:true})} }
onMounted(()=>{if(location.hash==='#alineacion')history.replaceState(null,'','#carta');addEventListener('popstate',handleRoute);addEventListener('hashchange',handleRoute)})
onBeforeUnmount(()=>{removeEventListener('popstate',handleRoute);removeEventListener('hashchange',handleRoute)})
</script>
<template>
  <a class="skip-link" href="#main" @click.prevent="focusScreen">Saltar al contenido</a>
  <BrandHeader :class="{ 'site-header--immersive': screen==='home' && cartaTop===null }" :style="screen==='home' && cartaTop!==null ? {top:cartaTop+'px'} : undefined" :light="screen==='goal'||screen==='animation'" @home="navigate('home')" @menu="navigate('builder')" @order="screen==='goal'?info='order':navigate('builder')" @info="info='location'" :count="cart.items.length"/>
  <main id="main">
    <Transition :name="screen==='animation' ? 'packing-route' : 'screen'" mode="out-in" @before-enter="resetScroll" @after-enter="focusScreen">
      <HeroScreen v-if="screen==='home'" :order="order" @carta="onCarta" @explore="navigate('builder')">
        <BuilderScreen :order="order" :cart="cart" @update="cart=updatePizza(cart,$event)" @select="cart=selectPizza(cart,$event)" @add="cart=addPizza(cart)" @duplicate="cart=duplicatePizza(cart)" @remove="cart=removePizza(cart,$event)" @continue="beginPackaging"/>
      </HeroScreen>
      <BuilderScreen v-else-if="screen==='builder'" :order="order" :cart="cart" @update="cart=updatePizza(cart,$event)" @select="cart=selectPizza(cart,$event)" @add="cart=addPizza(cart)" @duplicate="cart=duplicatePizza(cart)" @remove="cart=removePizza(cart,$event)" @continue="beginPackaging"/>
      <GoalScreen v-else :cart="cart" :order="order" :playing="screen==='animation'" :origin="packagingOrigin" @done="finishPackaging" @order-now="info='order'" @menu="navigate('builder')" @edit="editPizza"/>
    </Transition>
  </main>
  <InfoDialog :kind="info" @close="info=null"/>
</template>
<style>
.screen-enter-active,.screen-leave-active{transition:opacity .22s ease,transform .22s ease}
.screen-enter-from{opacity:0;transform:translateY(8px)}
.goal.screen-enter-active{transition:none}.goal.screen-enter-from{opacity:1;transform:none}
.screen-leave-to{opacity:0;transform:translateY(-8px)}
main h1:focus,main h2:focus{outline:none}
.site-header.site-header--immersive{position:fixed;background:transparent;padding-bottom:18px}
@media(prefers-reduced-motion:reduce),(max-height:500px){.site-header.site-header--immersive{position:absolute;background:transparent;padding-bottom:18px}}
.skip-link{position:fixed;top:0;left:0;transform:translateY(-110%);background:var(--lime);color:var(--plum);z-index:100;padding:12px;font-weight:700}
.skip-link:focus{transform:translateY(0)}
</style>
