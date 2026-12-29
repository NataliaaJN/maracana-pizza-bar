<script setup lang="ts">
import ActionButton from '../../components/ActionButton.vue'
import GoalAnimation from './GoalAnimation.vue'
import type { PizzaOrigin } from './packagingMotion'
import { extras } from '../pizza/catalog'
import { selectedSide, sideLabel, type PizzaOrder } from '../builder/model'
import { pizzaName, type Cart } from '../builder/cart'
defineProps<{ order:PizzaOrder; cart:Cart; playing:boolean; origin:PizzaOrigin|null }>()
defineEmits<{ orderNow:[]; menu:[]; edit:[id:number]; done:[] }>()
const extraSummary = (pizza:PizzaOrder) => extras.flatMap(extra=>{
  const side=selectedSide(pizza,extra.id)
  return side ? [{name:extra.name,side:sideLabel[side]}] : []
})
</script>
<template>
  <section class="goal screen" aria-labelledby="goal-title">
    <div class="goal__scene" :class="{'goal__scene--playing':playing}">
      <GoalAnimation :order="order" :count="cart.items.length" :playing="playing" :origin="origin" @done="$emit('done')" />
    </div>
    <div v-if="playing" class="goal__packing-status">
      <p class="display" role="status">La jugada<br/><em>está en marcha.</em></p>
      <button class="goal__outline packaging-skip" @click="$emit('done')">Ver resumen directamente →</button>
    </div>
    <div class="goal__content" :class="{'goal__content--waiting':playing}" :inert="playing" :aria-hidden="playing || undefined">
      <div class="goal__copy">
        <h1 id="goal-title" class="display">¡Gol!</h1>
        <span class="goal__rays" aria-hidden="true"><i></i><i></i><i></i></span>
        <p>Tu jugada está lista.</p>
        <div class="goal__underline" aria-hidden="true"></div>
      </div>
      <div class="ticket-slot">
        <article class="ticket" aria-label="Resumen de tu pedido">
          <div class="ticket__brand">MARACANÁ<small>PIZZA BAR</small></div>
          <h2>Tu jugada</h2>
          <p class="ticket__mode">{{cart.items.length}} {{cart.items.length===1?'pizza':'pizzas'}}</p>
          <div class="ticket__items" tabindex="0" role="region" aria-label="Pizzas del pedido">
            <div v-for="(item,index) in cart.items" :key="item.id" class="ticket__item">
              <h3>{{index+1}}. {{pizzaName(item.pizza)}} · {{item.pizza.size}}</h3>
              <ul v-if="extraSummary(item.pizza).length" class="ticket__extras"><li v-for="extra in extraSummary(item.pizza)" :key="extra.name">Extra: {{extra.name}}<span v-if="item.pizza.mode==='half'"> · {{extra.side}}</span></li></ul>
              <p v-else class="ticket__extras">Sin extras</p>
              <button class="goal__edit" :aria-label="'Editar pizza '+(index+1)" @click="$emit('edit',item.id)"><span aria-hidden="true">✎</span> Editar pizza</button>
            </div>
          </div>
        </article>
      </div>
      <div class="goal__actions"><button class="goal__outline" @click="$emit('menu')">Volver a la carta</button><ActionButton variant="dark" @click="$emit('orderNow')">Pedir ahora</ActionButton></div>
    </div>
  </section>
</template>
<style scoped>
.goal {
  --goal-top: clamp(76px, 10.5svh, 110px);
  --goal-bottom: clamp(18px, 3svh, 32px);
  --goal-gap: clamp(12px, 2svh, 24px);
  height: 100svh;
  min-height: 480px;
  isolation: isolate;
  position: relative;
  display: flex;
  justify-content: flex-end;
  color: var(--plum-deep);
  background: #d6ed29;
  overflow: hidden;
}
/* Keep the validated ticket layout. The visual on the left is now a
   continuous serving/packing scene, and remains in place after closure. */
.goal__scene {position:absolute;inset:0 40% 0 0;pointer-events:none;overflow:hidden}
.goal__scene--playing{overflow:visible;z-index:3}
.goal__packing-status{position:absolute;right:0;top:50%;width:40%;padding:0 var(--gutter) 0 0;transform:translateY(-50%);z-index:4}
.goal__packing-status p{font-size:clamp(2rem,4vw,4.8rem);margin-bottom:24px}
.goal__packing-status em{color:var(--plum)}
.packaging-skip{padding:12px 20px;min-height:44px;font-size:.95rem}
.goal__content--waiting{visibility:hidden;pointer-events:none}
.goal__content:not(.goal__content--waiting){animation:summary-reveal .32s ease-out both}
@keyframes summary-reveal{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}

.goal__content {
  position:relative;
  z-index:2;
  width:40%;
  height:100%;
  min-width:0;
  min-height:0;
  display:grid;
  grid-template-rows:auto minmax(0,1fr) auto;
  justify-items:center;
  gap:var(--goal-gap);
  padding:var(--goal-top) clamp(20px,4vw,70px) var(--goal-bottom) 0;
}
.goal__copy {position:relative;width:100%;text-align:left}
.goal__copy h1 {font-size:clamp(3.75rem,min(10vw,19svh),12rem);letter-spacing:-.045em;margin:0 0 4px;line-height:.9}
.goal__copy p {font:italic 700 clamp(1.25rem,min(2.4vw,4.7svh),2.6rem)/1.08 'Barlow Condensed',sans-serif;margin:0}
.goal__rays {position:absolute;top:8%;left:77%;width:18%;height:60%;transform:rotate(8deg)}
.goal__rays i {position:absolute;width:55%;height:8%;min-height:4px;border-radius:20px;background:var(--plum);transform-origin:left center}
.goal__rays i:nth-child(1) {top:32%;left:5%;transform:rotate(-60deg)}
.goal__rays i:nth-child(2) {top:54%;left:24%;transform:rotate(-27deg)}
.goal__rays i:nth-child(3) {top:77%;left:30%;transform:rotate(0deg)}
.goal__underline {width:11%;height:4px;border-radius:6px;transform:rotate(-5deg);background:var(--plum);margin-top:clamp(6px,1.3svh,12px)}

/* Padding reserves room for the corners of the tilted paper (including
   the perforated edges). Only its list can scroll, never the actions. */
.ticket-slot {width:100%;min-height:0;min-width:0;display:flex;align-items:center;justify-content:center;padding:clamp(14px,2.5svh,25px) 8px}
.ticket {
  width:min(88%,460px);
  max-height:100%;
  min-width:0;
  min-height:0;
  display:flex;
  flex-direction:column;
  background:#f9e9d7;
  padding:clamp(14px,min(2vw,3svh),30px);
  color:var(--plum);
  position:relative;
  transform:rotate(-5deg);
  filter:drop-shadow(8px 18px 12px #52660070);
  animation:ticket-in .6s .12s both;
}
.ticket::before,.ticket::after {content:"";position:absolute;height:9px;left:0;right:0;background:radial-gradient(circle at 50% 0,transparent 0 4px,#f9e9d7 4.5px) 0 0/14px 10px repeat-x}
.ticket::before {top:-7px;transform:rotate(180deg)}
.ticket::after {bottom:-7px}
.ticket__brand {flex:none;text-align:center;font:700 clamp(1.45rem,min(2.3vw,4.4svh),2.5rem)/.95 'Barlow Condensed',sans-serif;letter-spacing:.02em;border-bottom:1px dashed #7e5566;padding:0 0 clamp(6px,1.2svh,12px)}
.ticket__brand small {font:700 .62rem/1 'DM Sans',sans-serif;letter-spacing:.35em;display:block;margin-top:6px}
.ticket h2 {flex:none;display:table;align-self:center;font:italic 700 clamp(1.65rem,min(2.8vw,4.5svh),2.7rem)/1 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:clamp(6px,1.4svh,12px) auto 8px;border-bottom:4px solid #b9d923;padding-bottom:3px}
.ticket__mode {flex:none;font-size:clamp(.95rem,1.2vw,1.2rem);margin:0 0 4px;font-style:italic}
.ticket__items {min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#956d81 transparent;scroll-padding:8px;color-scheme:light}
.ticket__items:focus-visible {outline:2px solid var(--plum);outline-offset:2px}
.ticket__item {border-top:1px dashed #7e556688;padding:clamp(6px,1.2svh,10px) 3px 8px 0}
.ticket__item h3 {margin:0;font:italic 700 clamp(1.1rem,1.45vw,1.5rem)/1.15 'Barlow Condensed',sans-serif;overflow-wrap:anywhere}
.ticket ul {list-style:none;padding:0;margin:0}
.ticket__extras,.ticket ul.ticket__extras {font-size:clamp(.85rem,1.05vw,1rem);line-height:1.35;margin:clamp(6px,1.3svh,10px) 0;overflow-wrap:anywhere}
.goal__edit {display:flex;width:100%;gap:8px;align-items:center;padding:3px 0;text-decoration:underline;text-underline-offset:3px;font-size:.95rem;font-weight:700;text-align:left}
.goal__edit span {font-size:1.2em;text-decoration:none}
.goal__actions {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;gap:clamp(8px,1vw,18px);width:100%;max-width:560px}
.goal__outline {border:2px solid var(--plum);border-radius:100px;font-weight:700;transition:background .18s,color .18s}
.goal__outline:hover {background:var(--plum);color:var(--cream)}
.goal__outline,.goal__actions :deep(.action-button) {min-height:44px;padding:.65em .8em;white-space:normal;line-height:1.15;font-size:clamp(.9rem,1.25vw,1.2rem);gap:.6em;justify-content:center}
.goal__actions :deep(.action-button__arrow) {color:var(--lime)}
:global(.site-header.site-header--light .wordmark) {color:var(--plum)}
:global(.site-header.site-header--light .wordmark small) {color:var(--plum)}
.goal button:focus-visible {outline-color:var(--plum);outline-offset:4px}
@keyframes ticket-in {from{opacity:0;transform:translateY(12px) rotate(-3deg)}to{opacity:1;transform:translateY(0) rotate(-5deg)}}
@media(min-width:851px) and (max-width:1120px) {
  .goal__content {width:42%;padding-right:clamp(16px,2.7vw,32px)}
  .ticket {width:94%}
}
@media(min-width:851px) and (max-height:620px) {
  .goal {--goal-top:68px;--goal-bottom:14px;--goal-gap:9px}
  .goal__copy h1 {font-size:clamp(3.5rem,min(9vw,16svh),6.5rem)}
  .goal__copy p {font-size:clamp(1.15rem,min(2.3vw,3.8svh),1.6rem)}
  .ticket-slot {padding-block:18px}
  .ticket {padding:12px 16px;transform:rotate(-3deg);animation:none}
  .ticket__brand {font-size:1.45rem;padding-bottom:6px}
  .ticket h2 {font-size:1.6rem;margin:5px auto 4px}
}
/* On very wide screens, cap the art's scale to avoid cutting off the pizza;
   fade only the far-right lime edge into the matching background. */
@media(min-width:851px) and (min-aspect-ratio:23/10) {
  .goal__scene {right:42%}
}
@media(max-width:850px) {
  .goal {
    --goal-top:72px;
    --goal-bottom:18px;
    --goal-gap:10px;
    display:grid;
    grid-template-rows:minmax(0,34fr) minmax(0,66fr);
    padding-top:var(--goal-top);
    min-height:600px;
    justify-content:stretch;
  }
  .goal__scene {position:relative;inset:auto;width:100%;height:100%;min-height:0}
  .goal__packing-status{top:58%;width:100%;text-align:center;padding:0 24px}.goal__packing-status p{font-size:clamp(2.4rem,9vw,4rem)}
  .goal__content {width:min(100%,560px);margin:0 auto;padding:0 clamp(16px,5vw,25px) var(--goal-bottom);gap:var(--goal-gap)}
  .goal__copy {width:max-content;max-width:100%;text-align:center}
  .goal__copy h1 {font-size:clamp(3rem,10vw,5rem)}
  .goal__copy p {font-size:clamp(1.15rem,4vw,1.65rem)}
  .goal__rays {left:85%;width:15%;top:5%}
  .goal__underline {margin:6px auto 0}
  .ticket-slot {padding:12px 8px}
  .ticket {width:min(92%,380px);padding:12px 18px;transform:rotate(-3deg);animation:none}
  .ticket__brand {font-size:1.5rem;padding-bottom:6px}
  .ticket h2 {font-size:1.65rem;margin:6px auto 6px}
  .ticket__mode {font-size:.95rem}
  .ticket__extras,.ticket ul.ticket__extras {margin:6px 0}
  .goal__actions {gap:8px}
  .goal__outline,.goal__actions :deep(.action-button) {font-size:.9rem;min-height:44px;padding:.6em .55em}
  :global(.site-header.site-header--light) {background:var(--plum);color:var(--cream);padding-top:12px;padding-bottom:12px}
  :global(.site-header.site-header--light nav button) {padding:3px 0}
  :global(.site-header.site-header--light .wordmark) {color:var(--cream)}
  :global(.site-header.site-header--light .wordmark small) {color:var(--lime)}
}
@media(prefers-reduced-motion:reduce) {.ticket {animation:none}}
</style>
