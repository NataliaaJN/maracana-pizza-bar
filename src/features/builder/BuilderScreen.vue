<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import ActionButton from '../../components/ActionButton.vue'
import { asset, extras, getPizza, pizzas, type ExtraId, type PizzaId } from '../pizza/catalog'
import PizzaPreview from './PizzaPreview.vue'
import { addExtra, countExtras, removeExtra, setMode, sideAt, validPoint, type PizzaOrder, type Side } from './model'
const props = defineProps<{ order: PizzaOrder }>()
const emit = defineEmits<{ update:[order:PizzaOrder]; back:[]; continue:[] }>()
const side = ref<Side>(props.order.mode==='whole' ? 'whole':'left')
const pizza = computed(()=>getPizza(props.order.left))
const split = computed(()=>props.order.mode==='half')
const liveMessage = ref('')
const drag = ref<{id:ExtraId,x:number,y:number,startX:number,startY:number,pointerId:number,active:boolean}|null>(null)
const previewHost = ref<HTMLElement|null>(null)
const mobileDropHost = ref<HTMLElement|null>(null)
const mobileDrop = ref(false)
const suppressClick=ref(false)
let clickTimer: ReturnType<typeof setTimeout>|undefined
const switchMode = (mode: PizzaOrder['mode']) => {
  if(mode===props.order.mode)return
  side.value = mode==='half' ? 'left' : 'whole'
  emit('update',setMode(props.order,mode))
}
const choose = (which:'left'|'right',event:Event) => emit('update',{...props.order,[which]:(event.target as HTMLSelectElement).value as PizzaId})
function add(id:ExtraId, target=side.value) {
  const next=addExtra(props.order,id,target)
  if(next!==props.order){emit('update',next);liveMessage.value=extras.find(e=>e.id===id)!.name+' añadido'}
}
function remove(id:ExtraId) {
  emit('update',removeExtra(props.order,id,side.value))
  liveMessage.value=extras.find(e=>e.id===id)!.name+' retirado'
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
function handleClick(id:ExtraId){if(!suppressClick.value)add(id)}
onBeforeUnmount(()=>clearTimeout(clickTimer))
</script>
<template>
  <section class="builder screen" aria-labelledby="builder-title">
    <div class="builder__copy">
      <h1 id="builder-title" class="display display--whole" v-if="!split">La alineación.<br/><em>{{pizza.name}}</em></h1>
      <h1 id="builder-title" class="display" v-else>Mitad y<br/><em>mitad.</em></h1>
      <div class="accent-line"></div>
      <p v-if="!split">{{pizza.ingredients.join(', ')}}.</p>
      <div class="segmented" role="group" aria-label="Formato de pizza">
        <button :aria-pressed="!split" :class="{active:!split}" @click="switchMode('whole')">Entera</button>
        <button :aria-pressed="split" :class="{active:split}" @click="switchMode('half')">Mitad y mitad</button>
      </div>
      <div v-if="split" class="half-selectors">
        <p>Elige un sabor para cada mitad.</p>
        <label v-for="(which,i) in (['left','right'] as const)" :key="which" class="half-select">
          <img :src="asset(side===which?'player-lime':'player-cream')" alt=""/>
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
      <h2 id="subs-title" class="display">Suplentes</h2>
      <div class="accent-line"></div>
      <p>Añade un extra</p>
      <div v-if="split" class="segmented segmented--small" role="group" aria-label="Mitad que recibe extras">
        <button v-for="item in [{key:'left',label:'Mitad 1'},{key:'right',label:'Mitad 2'},{key:'both',label:'Ambas'}] as const" :key="item.key" :class="{active:side===item.key}" :aria-pressed="side===item.key" @click="side=item.key">{{item.label}}</button>
      </div>
      <p class="drag-help">Arrastra a la pizza o pulsa +</p>
      <div class="subs__list" tabindex="0" aria-label="Lista de ingredientes extra">
        <div v-for="extra in extras" :key="extra.id" class="extra-row">
          <button type="button" class="extra-row__image" :aria-label="'Añadir '+extra.name" @pointerdown="pointerStart($event,extra.id)" @pointermove="pointerMove" @pointerup="pointerFinish" @pointercancel="pointerCancel" @lostpointercapture="pointerCancel" @click="handleClick(extra.id)"><img draggable="false" :src="asset(extra.id)" alt=""/></button>
          <span class="extra-row__name">{{extra.name}}</span>
          <div v-if="countExtras(order,extra.id,side)>0" class="quantity">
            <button :aria-label="'Quitar '+extra.name" @click="remove(extra.id)">−</button><span>{{countExtras(order,extra.id,side)}}</span><button :disabled="countExtras(order,extra.id,side)>=3" :aria-label="'Añadir '+extra.name" @click="add(extra.id)">+</button>
          </div>
          <button v-else class="round-control" :aria-label="'Añadir '+extra.name" @click="add(extra.id)">+</button>
        </div>
      </div>
      <div class="subs__actions"><ActionButton @click="$emit('continue')">Continuar</ActionButton><ActionButton variant="outline" :arrow="false" @click="$emit('back')">Volver al equipo</ActionButton></div>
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
  --pizza-limit: min(690px, calc(100svh - var(--builder-header) - var(--builder-bottom) - 116px));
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
.subs__list {display:grid;grid-template-columns:1fr;grid-auto-rows:minmax(44px,1fr);align-content:stretch;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#b9d519 #401337;padding:0 5px 0 0}
.subs__list:focus-visible {outline-offset:0}
.extra-row {padding:4px 2px;display:grid;grid-template-columns:clamp(40px,4.1vw,67px) minmax(0,1fr) auto;gap:9px;align-items:center;border-bottom:1px solid #f1e0cf2b}
.extra-row__image {padding:0;cursor:grab;touch-action:none;transition:transform .2s}
.extra-row__image:hover {transform:scale(1.1)}
.extra-row__image:active {cursor:grabbing}
.extra-row__image img {width:100%;height:clamp(30px,4.6svh,48px);object-fit:contain;filter:drop-shadow(0 5px 3px #1a0717aa);pointer-events:none;user-select:none}
.extra-row__name {font:italic 700 clamp(1.05rem,1.4vw,1.5rem)/1.05 'Barlow Condensed',sans-serif}
.extra-row .round-control {width:clamp(29px,2.1vw,36px);height:clamp(29px,2.1vw,36px);font-size:25px}
.quantity {display:flex;align-items:center;gap:3px;border:1px solid var(--lime);border-radius:100px;padding:2px;color:var(--lime);font-weight:700;font-size:.95rem}
.quantity button {width:clamp(23px,1.7vw,27px);height:clamp(23px,1.7vw,27px);padding:0;border-radius:50%;font-weight:700;font-size:1.2rem;line-height:1}
.quantity button:last-child {background:var(--lime);color:var(--plum)}
.subs__actions {margin-top:clamp(12px,2svh,20px);display:grid;gap:8px;flex-shrink:0}
.subs__actions .action-button {width:100%;font-size:clamp(1rem,1.45vw,1.38rem);padding:.6em .8em;gap:12px}
.subs__actions .action-button--outline {border-color:#d5f62785;font-size:clamp(.9rem,1.2vw,1.1rem);padding:.55em .8em}
.drag-ghost {position:fixed;z-index:100;width:88px;height:88px;transform:translate(-50%,-50%) rotate(-12deg);pointer-events:none;filter:drop-shadow(0 7px 5px #1a0717aa)}
.mobile-drop-target {position:fixed;z-index:90;top:10px;right:12px;width:min(36vw,180px);padding:10px;background:#35102eee;border:2px dashed var(--lime);border-radius:14px;box-shadow:0 8px 26px #170614aa;pointer-events:none;text-align:center}
.mobile-drop-target span {display:block;color:var(--lime);font-weight:700;font-size:.8rem;margin-bottom:4px}
.drag-ghost img {width:100%;height:100%;object-fit:contain}
@media(min-width:851px) {
  .builder {height:100svh;min-height:560px;grid-template-rows:minmax(0,1fr)}
}
@media(max-width:1150px) and (min-width:851px) {
  .builder {gap:16px;padding-inline:24px;grid-template-columns:minmax(0,.9fr) minmax(0,1.5fr) minmax(0,1fr)}
  .extra-row {grid-template-columns:36px minmax(0,1fr) auto;gap:5px}
  .extra-row__name {font-size:1.05rem}
  .subs {padding-left:0}
  .builder__visual {padding-inline:9px}
}
@media(min-width:851px) and (max-height:700px) {
  .builder {--builder-header:82px;--builder-bottom:16px;--pizza-limit:min(690px,calc(max(560px,100svh) - var(--builder-header) - var(--builder-bottom) - 100px))}
  .builder__copy h1 {font-size:clamp(2.55rem,4vw,4rem);margin-bottom:10px}
  .builder__copy h1.display--whole {font-size:clamp(2rem,3vw,3.3rem)}
  .subs h2 {font-size:clamp(2.3rem,3.3vw,3.5rem);margin-bottom:8px}
  .builder__visual {padding-top:36px;padding-bottom:46px}
  .half-select {margin-bottom:7px;padding-bottom:7px}
  .subs__actions {margin-top:10px;gap:6px}
}
@media(max-width:850px) {
  .builder {--pizza-limit:min(86%,490px);grid-template-columns:1fr;align-content:start;padding:104px var(--gutter) 30px;gap:24px}
  .builder__copy h1,.builder__copy h1.display--whole {font-size:clamp(2.8rem,10vw,5rem);margin-bottom:10px}
  .builder__copy p {margin-bottom:12px}
  .builder__visual {padding:38px 0 44px}
  .builder__pitch {inset:3px 0}
  .editing-label {font-size:.95rem}
  .half-selectors {display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .half-selectors p {grid-column:1/-1;margin-bottom:0}
  .half-select {margin:0;padding:0;border:0;gap:5px}
  .half-select img {width:32px;height:44px}
  .subs {border-top:1px solid #d5f62740;padding:20px 0 0}
  .subs h2 {font-size:3.1rem}
  .subs__list {grid-auto-rows:auto;align-content:start;max-height:none;overflow:visible}
  .extra-row {grid-template-columns:52px 1fr auto;padding:10px 0}
  .extra-row__image img {height:44px}
  .extra-row__name {font-size:1.35rem}
  .extra-row .round-control {width:36px;height:36px}
  .subs__actions .action-button {font-size:1.2rem}
  .subs__actions {max-width:480px}
  .subs .segmented {max-width:100%}
}
</style>
