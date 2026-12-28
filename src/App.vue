<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import BrandHeader from './components/BrandHeader.vue'
import InfoDialog from './components/InfoDialog.vue'
import HeroScreen from './features/landing/HeroScreen.vue'
import MenuScreen from './features/menu/MenuScreen.vue'
import BuilderScreen from './features/builder/BuilderScreen.vue'
import GoalAnimation from './features/goal/GoalAnimation.vue'
import GoalScreen from './features/goal/GoalScreen.vue'
import { newOrder } from './features/builder/model'
import { type PizzaId } from './features/pizza/catalog'
type Screen = 'home' | 'menu' | 'builder' | 'animation' | 'goal'
const routes: Record<string,Screen> = {'':'home','inicio':'home','carta':'menu','alineacion':'builder','gol':'goal'}
const parseRoute = ():Screen => routes[location.hash.slice(1)] ?? 'home'
const screen = ref<Screen>(parseRoute())
const selected = ref<PizzaId>('caprese')
const order = ref(newOrder(selected.value))
const info = ref<'location'|'order'|null>(null)
function navigate(target:Screen, replace=false) {
  const hash: Record<Screen,string>={home:'inicio',menu:'carta',builder:'alineacion',animation:'gol',goal:'gol'}
  if(target!==screen.value) {
    screen.value=target
    if(replace)history.replaceState(null,'','#'+hash[target]);else history.pushState(null,'','#'+hash[target])
    scrollTo({top:0,behavior:'instant'})
  }
}
function handleRoute(){screen.value=parseRoute();scrollTo({top:0,behavior:'instant'})}
function customize(){order.value=newOrder(selected.value);navigate('builder')}
function focusScreen(){ const heading=document.querySelector<HTMLElement>('main h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})} }
onMounted(()=>{addEventListener('popstate',handleRoute);addEventListener('hashchange',handleRoute)})
onBeforeUnmount(()=>{removeEventListener('popstate',handleRoute);removeEventListener('hashchange',handleRoute)})
</script>
<template>
  <a class="skip-link" href="#main" @click.prevent="focusScreen">Saltar al contenido</a>
  <BrandHeader :light="screen==='goal'" @home="navigate('home')" @menu="navigate('menu')" @order="screen==='goal'?info='order':navigate('menu')" @info="info='location'"/>
  <main id="main">
    <Transition name="screen" mode="out-in" @after-enter="focusScreen">
      <HeroScreen v-if="screen==='home'" @explore="navigate('menu')"/>
      <MenuScreen v-else-if="screen==='menu'" :selected="selected" @select="selected=$event" @customize="customize"/>
      <BuilderScreen v-else-if="screen==='builder'" :order="order" @update="order=$event" @back="navigate('menu')" @continue="navigate('animation')"/>
      <GoalAnimation v-else-if="screen==='animation'" @done="navigate('goal',true)"/>
      <GoalScreen v-else :order="order" @order-now="info='order'" @menu="navigate('menu')" @edit="navigate('builder')"/>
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
