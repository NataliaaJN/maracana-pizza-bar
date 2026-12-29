<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ActionButton from '../../components/ActionButton.vue'
import { asset, extras, getPizza, pizzas, type ExtraId, type PizzaId } from '../pizza/catalog'
import PizzaPreview from './PizzaPreview.vue'
import OrderTabs from './OrderTabs.vue'
import FlavorSelector from './FlavorSelector.vue'
import type { Cart } from './cart'
import { addExtra, selectionState, toggleExtra, setMode, sideAt, validPoint, pizzaSizes, type PizzaOrder, type Side } from './model'
const props = defineProps<{ order: PizzaOrder; cart: Cart }>()
const emit = defineEmits<{ update:[order:PizzaOrder]; continue:[]; select:[id:number]; add:[]; duplicate:[]; remove:[id:number] }>()
const side = ref<Side>(props.order.mode==='whole' ? 'whole':'left')
watch(()=>props.cart.activeId,()=>{ side.value=props.order.mode==='whole'?'whole':'left'; drag.value=null; mobileDrop.value=false })
const pizza = computed(()=>getPizza(props.order.left))
const split = computed(()=>props.order.mode==='half')
const liveMessage = ref('')
const drag = ref<{id:ExtraId,x:number,y:number,startX:number,startY:number,pointerId:number,active:boolean}|null>(null)
const previewHost = ref<HTMLElement|null>(null)
const mobileDropHost = ref<HTMLElement|null>(null)
const mobileDrop = ref(false)
const carousel = ref<HTMLElement|null>(null)
const canScrollBack = ref(false)
const canScrollNext = ref(true)
let carouselObserver: ResizeObserver|undefined
function updateCarousel() {
  const el=carousel.value
  if(!el)return
  canScrollBack.value=el.scrollLeft>2
  canScrollNext.value=el.scrollLeft+el.clientWidth<el.scrollWidth-2
}
function scrollCarousel(direction:number) {
  carousel.value?.scrollBy({left:direction*(carousel.value.clientWidth*.8),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
const states = computed(()=>Object.fromEntries(extras.map(extra=>[extra.id,selectionState(props.order,extra.id,side.value)])))
const suppressClick=ref(false)
let clickTimer: ReturnType<typeof setTimeout>|undefined
const switchMode = (mode: PizzaOrder['mode']) => {
  if(mode===props.order.mode)return
  side.value = mode==='half' ? 'left' : 'whole'
  emit('update',setMode(props.order,mode))
}
const chooseFlavor = (id:PizzaId) => emit('update', {...props.order,left:id})
const choose = (which:'left'|'right',event:Event) => emit('update',{...props.order,[which]:(event.target as HTMLSelectElement).value as PizzaId})
function toggle(id:ExtraId) {
  const next=toggleExtra(props.order,id,side.value)
  emit('update',next)
  liveMessage.value=extras.find(e=>e.id===id)!.name+(selectionState(next,id,side.value)==='selected'?' añadido':' retirado')
}
function pointerStart(event:PointerEvent,id:ExtraId) {
  if(event.button!==0)return
  const element=event.currentTarget as HTMLElement
  const bounds = previewHost.value?.getBoundingClientRect()
  mobileDrop.value = !!(window.innerWidth <= 850 && bounds && (bounds.top < 0 || bounds.bottom > window.innerHeight))
  element.setPointerCapture(event.pointerId)
  drag.value={id,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,pointerId:event.pointerId,active:false}
}
function pointerMove(event:PointerEvent) {
  const state=drag.value
  if(!state||state.pointerId!==event.pointerId)return
  drag.value={...state,x:event.clientX,y:event.clientY,active:state.active||Math.hypot(event.clientX-state.startX,event.clientY-state.startY)>8}
}
function pointerFinish(event:PointerEvent) {
  const state=drag.value
  if(!state||state.pointerId!==event.pointerId)return
  const surface=(mobileDrop.value ? mobileDropHost.value : previewHost.value)?.querySelector('[data-pizza-surface]')
  const bounds=surface?.getBoundingClientRect()
  drag.value=null
  mobileDrop.value=false
  if(!state.active)return
  suppressClick.value=true
  clearTimeout(clickTimer);clickTimer=setTimeout(()=>suppressClick.value=false,100)
  if(!bounds)return
  const position={x:(event.clientX-bounds.left)/bounds.width*100,y:(event.clientY-bounds.top)/bounds.height*100}
  if(!validPoint(position)){liveMessage.value='Arrastra el ingrediente dentro de la pizza';return}
  const target=split.value ? sideAt(position.x) : 'whole'
  side.value=target
  const next=addExtra(props.order,state.id,target,position)
  if(next!==props.order){emit('update',next);liveMessage.value=extras.find(e=>e.id===state.id)!.name+' añadido'}
}
function pointerCancel(){drag.value=null;mobileDrop.value=false}
function handleClick(id:ExtraId){if(!suppressClick.value)toggle(id)}
onMounted(()=>{
  updateCarousel()
  if(carousel.value){
    carouselObserver=new ResizeObserver(updateCarousel)
    carouselObserver.observe(carousel.value)
  }
})
onBeforeUnmount(()=>{
  clearTimeout(clickTimer)
  carouselObserver?.disconnect()
})
</script>
<template>
  <section class="builder screen" :class="{'builder--split':split}" aria-labelledby="builder-title">
    <OrderTabs :cart="cart" @select="emit('select',$event)" @add="emit('add')" @duplicate="emit('duplicate')" @remove="emit('remove',$event)"/>
    <div class="builder__copy">
      <h1 id="builder-title" class="display display--whole">{{split ? 'Mitad y' : 'La alineación.'}}<br/><em>{{split ? 'mitad.' : pizza.name}}</em></h1>
      <div class="accent-line"></div>
      <p class="builder__description">
        <span>{{split ? 'Elige un sabor para cada mitad.' : pizza.ingredients.join(', ') + '.'}}</span>
        <span v-for="item in pizzas" :key="item.id" class="description-reserve" aria-hidden="true">{{item.ingredients.join(', ')}}.</span>
        <span class="description-reserve" aria-hidden="true">Elige un sabor para cada mitad.</span>
      </p>
      <div class="size-control"><span>Tamaño</span><div class="segmented" role="group" aria-label="Tamaño de pizza"><button v-for="size in pizzaSizes" :key="size" :aria-pressed="order.size===size" :class="{active:order.size===size}" @click="emit('update',{...order,size})">{{size}}</button></div></div>
      <div class="segmented" role="group" aria-label="Formato de pizza">
        <button :aria-pressed="!split" :class="{active:!split}" @click="switchMode('whole')">Entera</button>
        <button :aria-pressed="split" :class="{active:split}" @click="switchMode('half')">Mitad y mitad</button>
      </div>
      <div v-if="!split" class="builder__flavors">
        <FlavorSelector :selected="order.left" @select="chooseFlavor"/>
      </div>
      <div v-else class="half-selectors">
        <label v-for="(which,i) in (['left','right'] as const)" :key="which" class="half-select">
          <img :src="asset('wood-'+order[which])" alt=""/>
          <span><span>Mitad {{i+1}}</span><select :class="{active:side===which}" :value="order[which]" @focus="side=which" @change="choose(which,$event)"><option v-for="item in pizzas" :key="item.id" :value="item.id">{{item.name}}</option></select></span>
        </label>
      </div>
    </div>
    <div class="builder__visual" ref="previewHost">
      <div class="builder__pitch" aria-hidden="true"><span></span><i></i></div>
      <span v-if="split" class="editing-label">{{side==='both'?'Editando ambas mitades':side==='left'?'Editando mitad 1':'Editando mitad 2'}}</span>
      <PizzaPreview :order="order" :active-side="side" :show-labels="!drag?.active" :drop-active="drag?.active" @select-side="side=$event"/>
    </div>
    <aside class="subs" aria-labelledby="subs-title">
      <div class="subs__heading">
        <h2 id="subs-title" class="display">Suplentes</h2>
        <div class="carousel-controls">
          <button type="button" aria-label="Suplentes anteriores" :disabled="!canScrollBack" @click="scrollCarousel(-1)">‹</button>
          <button type="button" aria-label="Más suplentes" :disabled="!canScrollNext" @click="scrollCarousel(1)">›</button>
        </div>
      </div>
      <div class="accent-line"></div>
      
      <div v-if="split" class="segmented segmented--small" role="group" aria-label="Mitad que recibe extras">
        <button v-for="item in [{key:'left',label:'Mitad 1'},{key:'right',label:'Mitad 2'},{key:'both',label:'Ambas'}] as const" :key="item.key" :class="{active:side===item.key}" :aria-pressed="side===item.key" @click="side=item.key">{{item.label}}</button>
      </div>
      <p class="drag-help">Pulsa para añadir o quitar · Arrastra a la pizza</p>
      <div class="subs__list" ref="carousel" tabindex="0" aria-label="Lista de ingredientes extra" @scroll.passive="updateCarousel">
        <button v-for="extra in extras" :key="extra.id" type="button" class="extra-card"
          :class="'extra-card--'+states[extra.id]"
          :aria-label="extra.name" :aria-pressed="states[extra.id]==='partial'?'mixed':states[extra.id]==='selected'"
          @pointerdown="pointerStart($event,extra.id)" @pointermove="pointerMove" @pointerup="pointerFinish"
          @pointercancel="pointerCancel" @lostpointercapture="pointerCancel" @click="handleClick(extra.id)">
          <span class="extra-card__indicator" aria-hidden="true">{{states[extra.id]==='selected'?'✓':states[extra.id]==='partial'?'−':'+'}}</span>
          <img draggable="false" :src="asset(extra.id)" alt=""/>
          <span class="extra-card__name">{{extra.name}}</span>
          <span v-if="states[extra.id]==='partial'" class="extra-card__partial">{{selectionState(order,extra.id,'left')==='selected'?'Mitad 1':'Mitad 2'}}</span>
        </button>
      </div>
      <div class="subs__actions"><ActionButton @click="$emit('continue')">Continuar pedido ({{cart.items.length}})</ActionButton></div>
    </aside>
    <Teleport to="body"><div v-if="drag?.active && mobileDrop" ref="mobileDropHost" class="mobile-drop-target" aria-hidden="true"><span>Suelta aquí</span><PizzaPreview :order="order" compact/></div></Teleport>
    <Teleport to="body"><div v-if="drag?.active" class="drag-ghost" :style="{left:drag.x+'px',top:drag.y+'px'}" aria-hidden="true"><img :src="asset(drag.id)" alt=""/></div></Teleport>
    <span class="sr-only" aria-live="polite">{{liveMessage}}</span>
  </section>
</template>
<style scoped>
.builder {
  --builder-header: clamp(88px, 12svh, 116px);
  --builder-bottom: clamp(18px, 3svh, 32px);
  --pizza-limit: min(690px, calc(100svh - var(--builder-header) - var(--builder-bottom) - 185px));
  min-height: 100svh;
  display: grid;
  grid-template-columns: minmax(0, .86fr) minmax(0, 1.65fr) minmax(0, 1fr);
  gap: clamp(20px, 2.5vw, 48px);
  align-items: center;
  padding: var(--builder-header) clamp(24px, 4.3vw, 86px) var(--builder-bottom);
  isolation: isolate;
  color: var(--cream);
  background: radial-gradient(ellipse at 50% 49%, #542044 0%, #361032 48%, #280b24 100%);
}
.builder__copy,.subs {min-width:0;position:relative;z-index:1}
.builder__copy {align-self:start}
.builder__copy h1 {font-size:clamp(2.8rem, 4.45vw, 5.2rem);margin-bottom:clamp(12px, 2svh, 20px)}
.builder__copy h1.display--whole {font-size:clamp(2.25rem, 3.4vw, 4.2rem)}
.display--whole em {font-size:1.2em}
.accent-line {width:44px;height:4px;border-radius:4px;background:var(--lime);transform:skewX(-11deg);margin:0 0 16px}
.builder__copy p,.subs p {font-size:clamp(.95rem, 1.15vw, 1.15rem);line-height:1.4;margin-bottom:16px}
.segmented {display:flex;border:1px solid #d5f627b0;border-radius:100px;padding:3px;width:100%;max-width:none;gap:2px}
.segmented button {flex:1;padding:.55em .45em;border-radius:100px;white-space:nowrap;font:italic 700 clamp(1rem, 1.3vw, 1.28rem)/1.15 'Barlow Condensed',sans-serif;transition:background .18s,color .18s}
.segmented .active {background:var(--lime);color:var(--plum-deep)}
.half-selectors {margin-top:clamp(14px, 2.4svh, 22px)}
.half-selectors p {margin-bottom:12px}
.half-select {display:flex;align-items:center;gap:10px;margin:0 0 12px;padding-bottom:12px;border-bottom:1px solid #eccee026}
.half-select img {width:clamp(35px, 4vw, 55px);height:clamp(44px, 7svh, 68px);object-fit:contain;flex:none}
.half-select>span {display:flex;flex-direction:column;flex:1;min-width:0;gap:5px;font:italic 700 1.05rem/1.1 'Barlow Condensed',sans-serif}
.half-select select {background:var(--cream);color:var(--plum);border:0;border-radius:100px;padding:.65em .8em;font:italic 700 clamp(1.05rem, 1.4vw, 1.4rem)/1.15 'Barlow Condensed',sans-serif;width:100%;cursor:pointer}
.half-select select.active {background:var(--lime)}
.builder__visual {min-width:0;position:relative;align-self:stretch;display:flex;flex-direction:column;align-items:center;justify-content:center;isolation:isolate;padding:42px 14px 54px}
.builder__pitch {position:absolute;inset:4px 0 4px;z-index:-1;pointer-events:none;border:1px solid #c9d63a28;border-radius:20px;overflow:hidden;background:radial-gradient(ellipse at center,#7e365329,transparent 70%)}
.builder__pitch::before,.builder__pitch::after {content:"";position:absolute;left:35%;right:35%;height:34px;border:1px solid #c9d63a35}
.builder__pitch::before {top:-1px;border-radius:0 0 12px 12px}
.builder__pitch::after {bottom:-1px;border-radius:12px 12px 0 0}
.builder__pitch span {position:absolute;left:0;right:0;top:50%;border-top:1px solid #c9d63a20}
.builder__pitch i {position:absolute;inset:7px;border:1px solid #c9d63a10;border-radius:14px}
.builder__visual :deep(.pizza-preview) {width:min(100%, var(--pizza-limit));flex:none;margin:0}
.builder__visual :deep(.pitch-circle) {inset:-3%;border:1px solid #d7f62755;box-shadow:none}
.builder__visual :deep(.half-highlight) {border-width:3px;inset:-1.6%;filter:drop-shadow(0 0 5px #d7f62780)}
.builder__visual :deep(.pizza-seam) {border-width:2px;opacity:.85}
.builder__visual :deep(.half-labels) {bottom:auto;top:calc(100% + 15px);gap:10px}
.builder__visual :deep(.half-labels button) {font-size:clamp(1rem, 1.35vw, 1.25rem);max-width:48%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.builder__visual :deep(.annotations) {font-size:clamp(1rem, 1.7vw, 1.6rem)}
.builder__visual :deep(.annotation--basil) {left:-2%}
.builder__visual :deep(.annotation--cheese) {right:-1%}
.builder__visual :deep(.annotation--tomato i),.builder__visual :deep(.annotation--cheese i) {width:60px;height:55px}
.builder__visual :deep(.annotation--basil i) {width:75px}
.editing-label {position:absolute;top:0;left:50%;transform:translateX(-50%);z-index:3;white-space:nowrap;background:#d7f627;color:var(--plum);border-radius:100px;padding:.42em 1em;font:italic 700 clamp(.95rem,1.2vw,1.15rem)/1 'Barlow Condensed',sans-serif;box-shadow:0 0 0 6px #3a1436}
.subs {align-self:stretch;min-height:0;display:flex;flex-direction:column;padding-left:clamp(0px,1vw,18px)}
.subs h2 {font-size:clamp(2.55rem,3.8vw,4.2rem);margin-bottom:12px}
.subs .accent-line {width:32px;margin-bottom:10px}
.subs p {margin-bottom:10px}
.subs p.drag-help {font-size:.77rem;color:#debdcf;margin:9px 0 4px}
.segmented--small {max-width:none}
.segmented--small button {font-size:clamp(.92rem,1.1vw,1.05rem)}
.subs__heading {display:flex;align-items:center;justify-content:space-between}
.carousel-controls {display:none}
.subs__list {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(82px,1fr);gap:8px;align-content:stretch;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#b9d519 #401337;padding:4px 4px 8px}
.subs__list:focus-visible {outline-offset:0}
.extra-card {position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;padding:6px 4px;border:1px solid #a477a46b;border-radius:10px;background:#57314c65;cursor:grab;touch-action:none;user-select:none;transition:border-color .18s,background .18s}
.extra-card:hover {border-color:var(--lime)}
.extra-card:focus-visible {outline-offset:-3px}
.extra-card:active {cursor:grabbing}
.extra-card img {width:86%;flex:1;min-height:0;max-height:clamp(44px,9svh,90px);object-fit:contain;filter:drop-shadow(0 5px 3px #1a0717aa);pointer-events:none}
.extra-card__name {font:italic 700 clamp(1.05rem,1.35vw,1.45rem)/1 'Barlow Condensed',sans-serif}
.extra-card__indicator {position:absolute;top:5px;right:5px;width:25px;height:25px;display:grid;place-items:center;border:1px solid var(--lime);border-radius:50%;color:var(--lime);font:700 19px/1 'DM Sans',sans-serif;z-index:1}
.extra-card--selected {border-color:var(--lime);background:#d7f62718;box-shadow:inset 0 0 0 1px var(--lime)}
.extra-card--selected .extra-card__indicator {background:var(--lime);color:var(--plum-deep)}
.extra-card--partial {border-color:var(--lime);border-style:dashed;background:#d7f6270c}
.extra-card__partial {font-size:.68rem;color:var(--lime)}
.subs__actions {margin-top:24px;display:grid;grid-auto-rows:1fr;gap:8px;flex-shrink:0}
.subs__actions .action-button {width:100%;min-height:44px;font-size:clamp(1rem,1.45vw,1.38rem);padding:.6em .8em;gap:8px}
.subs__actions .action-button--outline {border-color:#d5f62785}
.drag-ghost {position:fixed;z-index:100;width:88px;height:88px;transform:translate(-50%,-50%) rotate(-12deg);pointer-events:none;filter:drop-shadow(0 7px 5px #1a0717aa)}
.mobile-drop-target {position:fixed;z-index:90;top:10px;right:12px;width:min(36vw,180px);padding:10px;background:#35102eee;border:2px dashed var(--lime);border-radius:14px;box-shadow:0 8px 26px #170614aa;pointer-events:none;text-align:center}
.mobile-drop-target span {display:block;color:var(--lime);font-weight:700;font-size:.8rem;margin-bottom:4px}
.drag-ghost img {width:100%;height:100%;object-fit:contain}
@media(min-width:851px) {
  .builder {height:100svh;min-height:560px;grid-template-rows:auto minmax(0,1fr);row-gap:clamp(10px,2svh,20px)}
}
@media(max-width:1150px) and (min-width:851px) {
  .builder {gap:16px;padding-inline:24px;grid-template-columns:minmax(0,.9fr) minmax(0,1.5fr) minmax(0,1fr)}
  .subs {padding-left:0}
  .builder__visual {padding-inline:9px}
}
@media(min-width:851px) and (max-height:700px) {
  .builder {--builder-header:82px;--builder-bottom:16px;--pizza-limit:min(690px,calc(max(560px,100svh) - var(--builder-header) - var(--builder-bottom) - 165px))}
  .builder__copy h1 {font-size:clamp(2.55rem,4vw,4rem);margin-bottom:10px}
  .builder__copy h1.display--whole {font-size:clamp(2rem,3vw,3.3rem)}
  .subs h2 {font-size:clamp(2.3rem,3.3vw,3.5rem);margin-bottom:8px}
  .builder__visual {padding-top:36px;padding-bottom:46px}
  .half-select {margin-bottom:7px;padding-bottom:7px}
  .subs__actions {margin-top:24px;gap:6px}
}
@media(max-width:850px) {
  .builder {
    --mobile-gutter:clamp(20px,5.5vw,36px);
    height:auto;
    min-height:100svh;
    grid-template-columns:minmax(0,1fr);
    grid-template-rows:auto auto auto auto;
    align-content:start;
    padding:82px max(var(--mobile-gutter),calc((100% - 620px)/2)) max(24px,env(safe-area-inset-bottom));
    gap:clamp(18px,2.4svh,26px);
  }
  .builder__copy h1,.builder__copy h1.display--whole {
    font-size:clamp(2rem,6.2vw,3rem);
    margin-bottom:14px;
  }
  .builder__copy h1 br {display:none}
  .builder__copy h1 em::before {content:" "}
  .builder__copy .accent-line,.subs .accent-line {display:none}
  .builder__copy p {font-size:.85rem;margin-bottom:12px}
  .segmented {padding:3px;gap:4px}
  .segmented button {min-height:44px;padding:.45em .35em;font-size:1.05rem}
  .builder__visual {
    padding:16px 0;
    min-height:0;
  }
  .builder__visual :deep(.pizza-preview) {width:min(74%,clamp(168px,22svh,285px))}
  .builder__pitch {inset:0;border-radius:20px}
  .builder__pitch::before,.builder__pitch::after {height:18px}
  .editing-label,.builder__visual :deep(.half-labels) {display:none}
  .half-selectors {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:14px}
  .half-selectors p {display:none}
  .half-select {margin:0;padding:0;border:0}
  .half-select img {display:none}
  .half-select>span {gap:6px;font-size:.95rem}
  .half-select select {padding:.5em .75em;font-size:1.05rem;min-height:44px}
  .subs {border-top:1px solid #d5f62740;padding:16px 0 0;gap:10px}
  .subs h2 {font-size:clamp(2.15rem,6.5vw,2.8rem);margin:0}
  .carousel-controls {display:flex;gap:8px}
  .carousel-controls button {width:44px;height:44px;padding:0;border:1px solid #d5f62785;border-radius:50%;font-size:1.5rem;line-height:1;color:var(--lime)}
  .subs .segmented {margin-top:0}
  .subs p.drag-help {font-size:.8rem;margin:0;line-height:1.4}
  .subs__list {
    grid-template-columns:none;
    grid-auto-flow:column;
    grid-auto-columns:clamp(116px,38%,156px);
    grid-template-rows:1fr;
    grid-auto-rows:auto;
    align-content:start;
    flex:none;
    gap:12px;
    overflow-x:auto;
    overflow-y:hidden;
    scroll-snap-type:x mandatory;
    overscroll-behavior-x:contain;
    scroll-padding-inline:3px;
    padding:3px 3px 8px;
    touch-action:pan-x;
    scrollbar-width:none;
  }
  .subs__list::-webkit-scrollbar {display:none}
  .extra-card {
    scroll-snap-align:start;
    height:114px;
    padding:10px 8px;
    gap:6px;
    touch-action:pan-x;
  }
  .extra-card img {max-height:58px}
  .extra-card__name {font-size:1.12rem;line-height:1.05;text-align:center}
  .extra-card__indicator {width:25px;height:25px;top:7px;right:7px}
  .subs__actions {
    grid-template-columns:1fr;
    margin-top:12px;
    padding-top:16px;
    border-top:1px solid #d5f62730;
    gap:12px;
  }
  .subs__actions .action-button {font-size:clamp(.8rem,3.55vw,1rem);padding:.65em .35em;min-height:48px;gap:6px}
}
@media(min-width:560px) and (max-width:850px) {
  .builder__visual :deep(.pizza-preview) {width:min(65%,clamp(220px,32svh,340px))}
}

.size-control{display:flex;align-items:center;gap:12px;margin:12px 0;font:italic 700 clamp(1.05rem,1.3vw,1.3rem)/1 'Barlow Condensed',sans-serif}
.size-control .segmented{flex:1}
@media(min-width:851px) and (max-height:700px){.builder{min-height:640px;height:max(640px,100svh);--pizza-limit:min(690px,calc(max(640px,100svh) - var(--builder-header) - var(--builder-bottom) - 165px))}.builder__copy h1{font-size:clamp(1.9rem,3vw,3rem)}.builder__copy h1.display--whole{font-size:clamp(1.9rem,3vw,3rem)}.builder__copy p{margin-bottom:8px}.half-selectors{margin-top:8px}.half-select img{height:40px}.size-control{margin:8px 0}.builder__copy .accent-line{margin-bottom:8px}}
@media(max-width:850px){.builder .order-tabs{margin-top:0}.size-control{margin:10px 0}.builder__visual :deep(.pizza-preview){width:min(80%,clamp(190px,29svh,310px))}.subs__actions .action-button{font-size:1.04rem}}

/* Compact configuration controls, independent of the substitutes panel. */
.builder__copy .size-control {gap:14px;margin:20px 0; font-size:1.05rem}
.builder__copy .size-control .segmented {flex:0 1 220px;min-width:0}
.builder__copy .segmented {padding:2px;box-sizing:border-box}
.builder__copy .segmented button {min-width:0;min-height:38px;padding:4px 6px;font-size:clamp(.95rem,1.1vw,1.1rem)}
.builder__copy .size-control .segmented button {min-height:34px}
.builder__copy > .segmented {max-width:340px}
.builder__copy .builder__flavors,.builder__copy .half-selectors {margin-top:32px}
.builder__copy .builder__flavors :deep(.flavor-selector) {margin-top:0}
.builder__copy .builder__flavors :deep(.flavor-player) {gap:10px;text-align:center}
.builder__copy .builder__flavors :deep(.flavor-player span) {max-width:100%;overflow-wrap:anywhere;line-height:1.1}
@media(min-width:851px) and (max-width:1150px), (max-width:400px) {
  .builder__copy .builder__flavors :deep(.flavor-arrow) {width:20px}
  .builder__copy .builder__flavors :deep(.flavor-player) {font-size:.85rem}
}
.builder__copy .builder__description {display:grid;min-width:0;margin-bottom:0}
.builder__description > span {grid-area:1/1;min-width:0}
.description-reserve {visibility:hidden;pointer-events:none}
.builder__copy h1.display--whole {font-size:clamp(1.7rem,2.65vw,3.8rem);line-height:1.04;min-height:2.08em}
.builder__copy h1.display--whole em {font-size:1em;display:block}
.builder__copy h1.display--whole br {display:none}
.builder__copy .half-select {gap:12px;margin-bottom:16px;padding-bottom:16px}
.builder__copy .half-select:last-child {margin-bottom:0;padding-bottom:0;border-bottom:0}
.builder__copy .half-select img {width:40px;height:52px}
.builder__copy .half-select > span {gap:7px;font-size:1rem}
.builder__copy .half-select select {min-height:44px;padding:8px 12px;font-size:1.1rem;background:#fff3e8;color:var(--plum);border:1px solid transparent;box-sizing:border-box}
.builder__copy .half-select select.active {background:#d7f62718;color:var(--cream);border-color:var(--lime)}
.builder__copy .half-select select option {background:#fff3e8;color:var(--plum)}
.builder__copy .segmented button:focus:not(:focus-visible),.builder__copy select:focus:not(:focus-visible) {outline:none}
@media(min-width:851px) and (max-height:700px) {
  .builder__copy .size-control {margin:14px 0}
  .builder__copy .builder__flavors,.builder__copy .half-selectors {margin-top:24px}
  .builder__copy .half-select {margin-bottom:12px;padding-bottom:12px}
}
@media(max-width:850px) {
  .builder__copy .size-control {margin:16px 0}
  .builder__copy .segmented button,.builder__copy .size-control .segmented button {min-height:44px}
  .builder__copy .builder__flavors,.builder__copy .half-selectors {margin-top:24px}
  .builder__copy .half-selectors {gap:14px}
  .builder__copy h1.display--whole {font-size:clamp(2rem,6.2vw,3rem)}
  .builder__copy h1.display--whole em::before {content:none}
  .builder__copy .half-select {margin:0;padding:0}
}
</style>
