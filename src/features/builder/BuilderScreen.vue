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
    <div class="builder__pitch" aria-hidden="true"><div class="builder__rod builder__rod--top"><img :src="asset('player-lime')" alt=""/></div><div class="builder__rod builder__rod--bottom"><img :src="asset('player-cream')" alt=""/></div></div>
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
      <div class="subs__list">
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
.builder{min-height:100svh;display:grid;grid-template-columns:minmax(0, .83fr) minmax(0,1.65fr) minmax(0,1fr);gap:clamp(16px,3vw,54px);align-items:center;padding:118px var(--gutter) 88px;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 50% 44%,#6b2b55,#3d1238 45%,#2b0b27 95%)}
.builder__pitch{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:linear-gradient(90deg,transparent 25%,#9f98382b 25%,#9f98382b 25.2%,transparent 25.2%,transparent 72%,#9f98382b 72%,#9f98382b 72.2%,transparent 72.2%)}
.builder__rod{position:absolute;left:25%;right:25%;height:13px;display:grid;place-items:center;background:linear-gradient(#c0a3b6,#f3e9ee 22%,#605260 55%,#c9bac5 75%,#3e2a36);border-radius:9px;box-shadow:0 12px 14px #19051480}
.builder__rod::before,.builder__rod::after{content:"";position:absolute;width:13%;height:28px;border-radius:10px;background:linear-gradient(0deg,#7c950e,var(--lime) 65%,#e7fa65);box-shadow:0 7px 12px #180517aa}
.builder__rod::before{left:-2%}.builder__rod::after{right:-2%}
.builder__rod img{position:absolute;height:106px;max-width:none;bottom:-42px;filter:drop-shadow(0 6px 6px #16051299)}
.builder__rod--top{top:58px;left:29%;right:29%}.builder__rod--bottom{bottom:38px}
.builder__copy,.subs{z-index:1;min-width:0}
.builder__copy h1{font-size:clamp(2.6rem,4.7vw,5.6rem);margin-bottom:20px}.builder__copy h1.display--whole{font-size:clamp(2.15rem,3.55vw,4.4rem)}.display--whole em{font-size:1.28em}
.accent-line{width:46px;height:5px;border-radius:3px;background:var(--lime);transform:skewX(-11deg);margin:0 0 18px}
.builder__copy p,.subs p{font-size:clamp(.95rem,1.25vw,1.25rem);line-height:1.4;margin-bottom:24px}
.segmented{display:flex;border:1.5px solid var(--lime);border-radius:100px;padding:2px;width:100%;max-width:330px}
.segmented button{flex:1;padding:.55em .5em;border-radius:100px;white-space:nowrap;font:italic 700 clamp(.95rem,1.5vw,1.35rem)/1.15 'Barlow Condensed',sans-serif}
.segmented .active{background:var(--lime);color:var(--plum-deep)}
.half-selectors{margin-top:20px}.half-selectors p{margin-bottom:12px}
.half-select{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding-bottom:10px;border-bottom:1px solid #eccee047}
.half-select img{width:20%;min-width:42px}
.half-select>span{display:flex;flex-direction:column;flex:1;min-width:0;gap:5px;font:italic 700 1.2rem/1.1 'Barlow Condensed',sans-serif}
.half-select select{background:var(--cream);color:var(--plum);border:0;border-radius:100px;padding:.65em .75em;font:italic 700 clamp(1.05rem,1.5vw,1.5rem)/1 'Barlow Condensed',sans-serif;width:100%;cursor:pointer}
.half-select select.active{background:var(--lime)}
.builder__visual{min-width:0;position:relative;align-self:center}
.editing-label{position:absolute;top:-8%;left:3%;z-index:3;background:var(--lime);color:var(--plum);border-radius:100px;padding:.35em 1em;font:italic 700 1.2rem/1 'Barlow Condensed',sans-serif}
.subs{padding-left:clamp(16px,2vw,35px);border-left:1.5px solid #d5f62790}
.subs h2{font-size:clamp(2.4rem,4vw,4.7rem);margin-bottom:14px}
.subs .accent-line{width:34px;margin-bottom:10px}
.subs p{margin-bottom:10px}
.subs p.drag-help{font-size:.77rem;opacity:.78;margin:9px 0 2px}
.segmented--small button{font-size:1rem}
.subs__list{display:grid;grid-template-columns:1fr;max-height:min(39vh,390px);overflow:auto;scrollbar-width:thin;scrollbar-color:#b9d519 #401337;padding:0 3px 0 0}
.extra-row{padding:8px 0;display:grid;grid-template-columns:clamp(40px,5.2vw,82px) minmax(0,1fr) auto;gap:9px;align-items:center;border-bottom:1px solid #f1e0cf50}
.extra-row__image{padding:0;cursor:grab;touch-action:none;transition:transform .2s}
.extra-row__image:hover{transform:scale(1.1)}.extra-row__image:active{cursor:grabbing}
.extra-row__image img{width:100%;height:clamp(39px,4.4vw,66px);object-fit:contain;filter:drop-shadow(0 5px 3px #1a0717aa);pointer-events:none;user-select:none}
.extra-row__name{font:italic 700 clamp(1.05rem,1.65vw,1.65rem)/1.05 'Barlow Condensed',sans-serif}
.extra-row .round-control{width:35px;height:35px;font-size:26px}
.quantity{display:flex;align-items:center;gap:3px;border:1px solid var(--lime);border-radius:100px;padding:2px;color:var(--lime);font-weight:700;font-size:.95rem}
.quantity button {width:27px;height:27px;padding:0;border-radius:50%;font-weight:700;font-size:1.2rem;line-height:1}
.quantity button:last-child{background:var(--lime);color:var(--plum)}
.subs__actions{margin-top:22px;display:grid;gap:10px}.subs__actions .action-button{width:100%;font-size:clamp(1rem,1.6vw,1.5rem);padding:.65em .85em;gap:12px}
.drag-ghost{position:fixed;z-index:100;width:88px;height:88px;transform:translate(-50%,-50%) rotate(-12deg);pointer-events:none;filter:drop-shadow(0 7px 5px #1a0717aa)}
.mobile-drop-target{position:fixed;z-index:90;top:10px;right:12px;width:min(36vw,180px);padding:10px;background:#35102eee;border:2px dashed var(--lime);border-radius:14px;box-shadow:0 8px 26px #170614aa;pointer-events:none;text-align:center}.mobile-drop-target span{display:block;color:var(--lime);font-weight:700;font-size:.8rem;margin-bottom:4px}.drag-ghost img{width:100%;height:100%;object-fit:contain}
@media(min-width:1200px){.builder{padding-left:4.3vw;padding-right:4.3vw}}
@media(max-width:1150px) and (min-width:851px){.builder{gap:20px;--gutter:24px;grid-template-columns: .9fr 1.5fr 1fr}.extra-row{grid-template-columns:40px 1fr auto;gap:5px}.extra-row__name{font-size:1.05rem}.quantity button{width:22px;height:22px}.subs{padding-left:12px}.extra-row .round-control{width:30px;height:30px}}
@media(max-width:850px){.builder{grid-template-columns:1fr;align-content:start;padding:115px var(--gutter) 35px;gap:28px}.builder__rod--top{display:none}.builder__rod--bottom{display:none}.builder__copy h1,.builder__copy h1.display--whole{font-size:clamp(2.8rem,10vw,5rem);margin-bottom:14px}.builder__copy p{margin-bottom:14px}.builder__visual{margin:12px 0 24px}.editing-label{top:-9%;left:6%;font-size:.95rem}.half-selectors{display:grid;grid-template-columns:1fr 1fr;gap:12px}.half-selectors p{grid-column:1/-1;margin-bottom:0}.half-select{margin:0;padding:0;border:0}.subs{border-left:0;border-top:1px solid #d5f62770;padding:24px 0 0}.subs h2{font-size:3.3rem}.subs__list{max-height:none;overflow:visible}.extra-row{grid-template-columns:62px 1fr auto}.extra-row__name{font-size:1.4rem}.subs__actions .action-button{font-size:1.2rem}.subs__actions{max-width:480px}.subs .segmented{max-width:100%}.builder__pitch{background:none}}
</style>
