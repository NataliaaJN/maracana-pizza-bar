<script setup lang="ts">
import ActionButton from '../../components/ActionButton.vue'
import PizzaPreview from '../builder/PizzaPreview.vue'
import { extras } from '../pizza/catalog'
import { selectedSide, sideLabel, type PizzaOrder } from '../builder/model'
import { pizzaName, type Cart } from '../builder/cart'
defineProps<{ order:PizzaOrder; cart:Cart }>()
defineEmits<{ orderNow:[]; menu:[]; edit:[id:number] }>()
const extraSummary = (pizza:PizzaOrder) => extras.flatMap(extra=>{
  const side=selectedSide(pizza,extra.id)
  return side ? [{name:extra.name,side:sideLabel[side]}] : []
})
</script>
<template>
  <section class="goal screen" aria-labelledby="goal-title">
    <div class="goal__scene">
      <div class="goal__art">
        <img class="goal__background" src="/assets/goal-finish.webp" alt="" />
        <div class="goal__pizza">
          <div class="goal__pizza-angle"><PizzaPreview :order="order" compact /></div>
        </div>
      </div>
    </div>
    <div class="goal__content">
      <div class="goal__copy">
        <h1 id="goal-title" class="display">¡Gol!</h1>
        <span class="goal__rays" aria-hidden="true"><i></i><i></i><i></i></span>
        <p>Tu pedido está listo para pedir.</p>
        <div class="goal__underline" aria-hidden="true"></div>
      </div>
      <article class="ticket" aria-label="Resumen de tu pedido">
        <div class="ticket__brand">MARACANÁ<small>PIZZA BAR</small></div>
        <h2>Tu jugada</h2>
        <p class="ticket__mode">{{cart.items.length}} {{cart.items.length===1?'pizza':'pizzas'}}</p>
        <div v-for="(item,index) in cart.items" :key="item.id" class="ticket__item">
          <h3>{{index+1}}. {{pizzaName(item.pizza)}} · {{item.pizza.size}}</h3>
          <ul v-if="extraSummary(item.pizza).length" class="ticket__extras"><li v-for="extra in extraSummary(item.pizza)" :key="extra.name">Extra: {{extra.name}}<span v-if="item.pizza.mode==='half'"> · {{extra.side}}</span></li></ul>
          <p v-else class="ticket__extras">Sin extras</p>
          <button class="goal__edit" :aria-label="'Editar pizza '+(index+1)" @click="$emit('edit',item.id)"><span aria-hidden="true">✎</span> Editar pizza</button>
        </div>
      </article>
      <div class="goal__actions"><button class="goal__outline" @click="$emit('menu')">Volver a la carta</button><ActionButton variant="dark" @click="$emit('orderNow')">Pedir ahora</ActionButton></div>
    </div>
  </section>
</template>
<style scoped>
.goal{min-height:max(100svh,56.28vw);isolation:isolate;position:relative;display:flex;justify-content:flex-end;align-items:flex-start;color:var(--plum-deep);background:#d6ed29;overflow:hidden}
.goal__scene{position:absolute;inset:0 auto auto 0;width:100%;height:100%;max-height:72vw;pointer-events:none}
.goal__art{position:relative;width:100%;height:100%}
.goal__background{width:100%;height:100%;object-fit:fill}
.goal__pizza{position:absolute;left:13%;top:calc(53% - 23vw);width:46%;aspect-ratio:1;animation:serve .78s cubic-bezier(.17,.78,.26,1) both}
.goal__pizza-angle{width:100%;height:100%;transform:scaleY(.66) rotate(-8deg)}
.goal__pizza :deep(.pizza-preview){width:100%;max-width:none}
.goal__pizza :deep(.pizza-surface){filter:drop-shadow(0 10px 8px #2c130dae)}
.goal__pizza :deep(.pizza-seam){display:none}
.goal__content{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;width:39%;padding:clamp(74px,6.1vw,120px) clamp(22px,3vw,58px) clamp(32px,3.8vw,70px) 0;gap:clamp(23px,2.4vw,48px)}
.goal__copy{position:relative;width:100%;text-align:left}
.goal__copy h1{font-size:clamp(5rem,11.3vw,14rem);letter-spacing:-.045em;margin:0 0 4px;line-height:.9}
.goal__copy p{font:italic 700 clamp(1.5rem,2.55vw,3rem)/1.08 'Barlow Condensed',sans-serif;margin:0}
.goal__rays{position:absolute;top:8%;left:77%;width:18%;height:60%;transform:rotate(8deg)}
.goal__rays i{position:absolute;width:55%;height:8%;min-height:4px;border-radius:20px;background:var(--plum);transform-origin:left center}
.goal__rays i:nth-child(1){top:32%;left:5%;transform:rotate(-60deg)}
.goal__rays i:nth-child(2){top:54%;left:24%;transform:rotate(-27deg)}
.goal__rays i:nth-child(3){top:77%;left:30%;transform:rotate(0deg)}
.goal__underline{width:11%;height:4px;border-radius:6px;transform:rotate(-5deg);background:var(--plum);margin-top:12px}
.ticket{width:77%;max-width:440px;min-width:0;background:#f9e9d7;padding:clamp(20px,2.25vw,40px);color:var(--plum);position:relative;transform:rotate(-7deg);filter:drop-shadow(8px 18px 12px #52660070);animation:ticket-in .6s .12s both}
.ticket::before,.ticket::after{content:"";position:absolute;height:9px;left:0;right:0;background:radial-gradient(circle at 50% 0,transparent 0 4px,#f9e9d7 4.5px) 0 0/14px 10px repeat-x}
.ticket::before{top:-7px;transform:rotate(180deg)}.ticket::after{bottom:-7px}
.ticket__brand{text-align:center;font:700 clamp(1.7rem,2.55vw,2.8rem)/.95 'Barlow Condensed',sans-serif;letter-spacing:.02em;border-bottom:1px dashed #7e5566;padding:0 0 15px}
.ticket__brand small{font:700 .65rem/1 'DM Sans',sans-serif;letter-spacing:.35em;display:block;margin-top:8px}
.ticket h2{display:table;font:italic 700 clamp(1.9rem,3vw,3rem)/1 'Barlow Condensed',sans-serif;text-transform:uppercase;margin:14px auto 12px;border-bottom:4px solid #b9d923;padding-bottom:3px}
.ticket__mode{font-size:clamp(1rem,1.35vw,1.3rem);margin:0 0 4px;font-style:italic}
.ticket ul{list-style:none;padding:0;margin:0}
.ticket__flavors li{font-size:clamp(1rem,1.65vw,1.6rem);font-weight:700;line-height:1.28}
.ticket__extras,.ticket ul.ticket__extras{font-size:clamp(.85rem,1.05vw,1rem);line-height:1.45;margin:12px 0}
.goal__edit{display:flex;width:100%;gap:8px;align-items:center;border-top:1px dashed #7e556688;padding:10px 0 0;text-decoration:underline;text-underline-offset:3px;font-size:.95rem;font-weight:700;text-align:left}
.goal__edit span{font-size:1.2em;text-decoration:none}
.goal__actions{display:flex;justify-content:center;align-items:stretch;gap:clamp(8px,1vw,18px);width:100%;flex-wrap:wrap;margin-top:6px}
.goal__outline{border:2px solid var(--plum);border-radius:100px;padding:.65em 1.15em;font-weight:700;white-space:nowrap;font-size:clamp(1rem,1.4vw,1.3rem);transition:background .18s,color .18s}
.goal__outline:hover{background:var(--plum);color:var(--cream)}
.goal__actions :deep(.action-button){padding:.65em 1.25em;gap:1em;font-size:clamp(1rem,1.4vw,1.3rem)}
.goal__actions :deep(.action-button__arrow){color:var(--lime)}
:global(.site-header.site-header--light .wordmark){color:var(--cream)}
:global(.site-header.site-header--light .wordmark small){color:var(--lime)}
.goal button:focus-visible{outline-color:var(--plum);outline-offset:4px}
@keyframes serve{from{opacity:0;transform:translate(-9%,-16%) scale(.78)}to{opacity:1;transform:translate(0,0) scale(1)}}
@keyframes ticket-in{from{opacity:0;transform:translateY(25px) rotate(-3deg)}to{opacity:1;transform:translateY(0) rotate(-7deg)}}
@media(min-width:851px) and (max-width:1120px){.goal__content{width:40%;gap:22px}.ticket{width:88%;padding:20px}.goal__actions{gap:8px}.goal__actions :deep(.action-button),.goal__outline{padding:.65em .9em;font-size:.95rem}}
@media(min-width:851px) and (max-height:800px){.goal__content{gap:20px;padding-top:68px;padding-bottom:23px}.ticket{padding:20px}.ticket__brand{padding-bottom:10px}.ticket h2{margin:10px auto 8px}.ticket__extras,.ticket ul.ticket__extras{margin:8px 0}}
@media(prefers-reduced-motion:reduce){.ticket,.goal__pizza{animation:none}}
@media(max-width:850px){
  .goal{padding-top:76px;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;min-height:100svh}
  .goal__scene{position:relative;width:100%;height:auto;max-height:none;aspect-ratio:1.28;overflow:hidden}
  .goal__art{width:153%;height:auto;aspect-ratio:1672/941;max-width:none}
  .goal__pizza{top:12%}
  .goal__content{width:min(100%,560px);margin-top:-10px;padding:0 25px 35px;gap:25px}
  .goal__copy{width:max-content;max-width:100%;text-align:center}
  .goal__copy h1{font-size:clamp(6rem,18vw,10rem)}
  .goal__copy p{font-size:clamp(1.7rem,5vw,2.6rem)}
  .goal__rays{left:86%;width:13%;top:5%}
  .goal__underline{margin:8px auto 0}
  .ticket{width:min(82%,380px);padding:24px;transform:rotate(-4deg);animation:none}
  .goal__actions{width:100%;gap:10px}
  :global(.site-header.site-header--light){background:var(--plum);color:var(--cream);padding-top:12px;padding-bottom:12px}
  :global(.site-header.site-header--light nav button){padding:3px 0}
}
@media(max-width:430px){.goal__content{padding-inline:19px}.goal__actions{display:grid}.goal__actions{grid-template-columns:1fr}.goal__actions button{width:100%;justify-content:center}.goal__copy p{font-size:clamp(1.45rem,6vw,1.7rem)}}
.ticket__item{border-top:1px dashed #7e556688;padding:10px 0}.ticket__item h3{margin:0;font:italic 700 clamp(1.1rem,1.7vw,1.6rem)/1.15 "Barlow Condensed",sans-serif}.ticket__item .goal__edit{border:0;padding:0}
</style>
