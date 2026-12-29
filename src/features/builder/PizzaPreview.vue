<script setup lang="ts">
import { computed, ref } from 'vue'
import { asset, getPizza, type ExtraId } from '../pizza/catalog'
import { toppingPositions, type PizzaOrder, type Side } from './model'
const props = withDefaults(defineProps<{ order: PizzaOrder; activeSide?: Side; showLabels?: boolean; dropActive?: boolean; compact?: boolean; animationOrigin?: { id: ExtraId; x: number; y: number } | null }>(), { activeSide:'whole', showLabels:false, dropActive:false, compact:false })
const emit = defineEmits<{ selectSide:[side:Side] }>()
const split = computed(()=>props.order.mode==='half')
const surface = ref<HTMLElement|null>(null)
const toppings = computed(()=>props.order.toppings.flatMap(t=>toppingPositions(t).map((position,index)=>({
  ...t,...position, delay:index * 18, renderId:`${t.id}-${t.side}-${index}`,
}))))
function prepareEntry(element: Element) {
  const el = element as HTMLElement
  const origin = props.animationOrigin
  const bounds = surface.value?.getBoundingClientRect()
  if (!origin || !bounds || el.dataset.extraId !== origin.id || props.compact ||
      bounds.bottom < 0 || bounds.top > window.innerHeight) return
  const x = bounds.left + parseFloat(el.style.left) / 100 * bounds.width
  const y = bounds.top + parseFloat(el.style.top) / 100 * bounds.height
  el.style.setProperty('--entry-x', `${origin.x - x}px`)
  el.style.setProperty('--entry-y', `${origin.y - y}px`)
}
</script>
<template>
  <div class="pizza-preview" :class="{ 'pizza-preview--compact':compact, 'pizza-preview--drag':dropActive }">
    <div v-if="!compact" class="pitch-circle" aria-hidden="true"></div>
    <div ref="surface" class="pizza-surface" data-pizza-surface :class="{ split }">
      <img class="pizza-base" :class="{'pizza-base--left':split}" :src="asset(order.left)" :alt="split ? 'Mitad ' + getPizza(order.left).name : 'Pizza ' + getPizza(order.left).name"/>
      <img v-if="split" class="pizza-base pizza-base--right" :src="asset(order.right)" :alt="'Mitad ' + getPizza(order.right).name"/>
      <div v-if="split && !compact" class="half-highlight" :class="'half-highlight--'+activeSide" aria-hidden="true"></div>
      <span v-if="split" class="pizza-seam" aria-hidden="true"></span>
      <TransitionGroup name="topping" @before-enter="prepareEntry">
        <img v-for="item in toppings" :key="item.renderId" class="pizza-topping" :data-extra-id="item.id" :data-topping-side="item.side" :src="asset(item.id)" :style="{left:item.x+'%',top:item.y+'%', '--piece-size':item.size+'%', '--rotation':item.rotation+'deg', '--entry-delay':item.delay+'ms'}" alt=""/>
      </TransitionGroup>
      <template v-if="split && !compact">
        <button class="pizza-half-target pizza-half-target--left" :aria-pressed="activeSide==='left'" aria-label="Editar mitad 1" @click="emit('selectSide','left')"></button>
        <button class="pizza-half-target pizza-half-target--right" :aria-pressed="activeSide==='right'" aria-label="Editar mitad 2" @click="emit('selectSide','right')"></button>
      </template>
    </div>
    <div v-if="showLabels && !split && order.left==='caprese'" class="annotations" aria-hidden="true">
      <span class="annotation annotation--tomato">Tomate<br/>cherry <i></i></span>
      <span class="annotation annotation--cheese">Mozzarella <i></i></span>
      <span class="annotation annotation--basil">Albahaca <i></i></span>
    </div>
    <div v-if="split && !compact" class="half-labels"><button :class="{active:activeSide==='left'}" @click="emit('selectSide','left')">{{getPizza(order.left).name}}</button><button :class="{active:activeSide==='right'}" @click="emit('selectSide','right')">{{getPizza(order.right).name}}</button></div>
  </div>
</template>

<style scoped>
.pizza-preview {position:relative;width:min(100%, 630px);aspect-ratio:1;margin:auto;display:grid;place-items:center;isolation:isolate}
.pitch-circle{position:absolute;inset:-4%;border:2px solid #e6eb427d;border-radius:50%;box-shadow:0 0 0 2px #33112a80;pointer-events:none}
.pizza-surface{width:100%;aspect-ratio:1;position:relative;border-radius:50%;filter:drop-shadow(0 15px 13px #16030eb0);transition:filter .25s;touch-action:pan-y}
.pizza-preview--drag .pizza-surface{filter:drop-shadow(0 0 12px #d7f627) drop-shadow(0 12px 14px #15061199)}
.pizza-base{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
.pizza-base--left{clip-path:inset(0 50% 0 0)}.pizza-base--right{clip-path:inset(0 0 0 50%)}
.pizza-seam{position:absolute;top:3%;height:94%;left:50%;border-left:3px dashed var(--lime);filter:drop-shadow(0 1px 2px #482720);pointer-events:none}
.pizza-preview--compact .pizza-seam {border-left:2px solid #efd26d}
.half-highlight{position:absolute;inset:-1.6%;border:5px solid var(--lime);border-radius:50%;pointer-events:none;filter:drop-shadow(0 0 8px #d7f627)}
.half-highlight--left{clip-path:inset(0 50% 0 0)}.half-highlight--right{clip-path:inset(0 0 0 50%)}
.half-highlight--whole{display:none}
.pizza-topping{position:absolute;width:var(--piece-size);height:var(--piece-size);object-fit:contain;transform:translate(-50%,-50%) rotate(var(--rotation));filter:drop-shadow(0 1.5px 1.5px #3b190e77);pointer-events:none}
.topping-enter-active{animation:topping-scatter .48s cubic-bezier(.15,.7,.25,1) var(--entry-delay) both}
@keyframes topping-scatter{
  0%{opacity:0;transform:translate(calc(-50% + var(--entry-x,0px)),calc(-50% + var(--entry-y,-24px))) rotate(calc(var(--rotation) - 65deg)) scale(.35)}
  15%{opacity:1}
  82%{opacity:1;transform:translate(-50%,-50%) rotate(var(--rotation)) scale(1.08)}
  100%{opacity:1;transform:translate(-50%,-50%) rotate(var(--rotation)) scale(1)}
}
.topping-leave-active{transition:opacity .2s,transform .2s}
.topping-leave-to{opacity:0;transform:translate(-50%,-50%) rotate(var(--rotation)) scale(.25)}
@media(prefers-reduced-motion:reduce){.topping-enter-active{animation:none}.topping-leave-active{transition:none}}
.pizza-half-target{position:absolute;top:0;bottom:0;width:50%;z-index:5;border-radius:100% 0 0 100%/50% 0 0 50%}.pizza-half-target--left{left:0}.pizza-half-target--right{right:0;border-radius:0 100% 100% 0/0 50% 50% 0}
.half-labels{display:flex;justify-content:space-around;position:absolute;bottom:-10%;width:100%;gap:15px}.half-labels button{border:1.5px solid var(--cream);padding:.25em 1.15em;border-radius:100px;font:italic 700 clamp(1rem,1.8vw,1.65rem)/1.1 'Barlow Condensed',sans-serif}.half-labels .active{color:var(--lime);border-color:var(--lime)}
.annotations{position:absolute;inset:0;pointer-events:none;font:400 clamp(1.15rem,2.4vw,2.2rem)/1.05 'Caveat',sans-serif;color:var(--cream)}
.annotation{position:absolute;filter:drop-shadow(0 3px 3px #241022);transform:rotate(-8deg)}
.annotation i{position:absolute;border:3px solid var(--lime);border-right:0;border-top:0;width:75px;height:53px;border-radius:0 0 0 75%;transform:rotate(-30deg)}
.annotation i::after{content:"";position:absolute;bottom:-4px;right:-4px;width:13px;height:13px;border-top:3px solid var(--lime);border-right:3px solid var(--lime);transform:rotate(45deg)}
.annotation--tomato{top:-2%;left:4%}.annotation--tomato i{top:105%;left:45%;width:92px;height:85px;transform:rotate(28deg)}
.annotation--cheese{right:-2%;top:5%;transform:rotate(7deg)}.annotation--cheese i{top:95%;right:40%;width:91px;height:82px;transform:rotate(110deg)}
.annotation--basil{bottom:9%;left:-9%}.annotation--basil i{bottom:65%;left:85%;border:0;border-bottom:3px solid var(--lime);width:135px;height:39px;border-radius:0 0 45% 0;transform:rotate(-27deg)}
@media(max-width:850px){.annotations{display:none}.half-labels{bottom:-9%}.pizza-preview{width:min(86%,490px)}.pizza-preview--compact{width:100%}}
</style>
