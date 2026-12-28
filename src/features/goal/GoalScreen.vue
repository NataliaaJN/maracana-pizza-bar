<script setup lang="ts">
import { computed } from 'vue'
import ActionButton from '../../components/ActionButton.vue'
import PizzaPreview from '../builder/PizzaPreview.vue'
import { extras, getPizza } from '../pizza/catalog'
import { sideLabel, type PizzaOrder } from '../builder/model'
const props = defineProps<{ order:PizzaOrder }>()
defineEmits<{ orderNow:[]; menu:[]; edit:[] }>()
const extraSummary = computed(()=>{
  const counts=new Map<string,{name:string;side:string;count:number}>()
  for (const topping of props.order.toppings) {
    const key=topping.id+':'+topping.side
    const entry=counts.get(key)
    if(entry)entry.count++
    else counts.set(key,{name:extras.find(e=>e.id===topping.id)!.name,side:sideLabel[topping.side],count:1})
  }
  return [...counts.values()]
})
</script>
<template>
  <section class="goal screen" aria-labelledby="goal-title">
    <div class="goal__copy">
      <h1 id="goal-title" class="display">¡Gol!</h1>
      <p>Tu pizza está lista.</p>
      <div class="goal__underline"></div>
    </div>
    <div class="goal__pizza">
      <div class="goal__paddle"></div>
      <PizzaPreview :order="order" compact />
    </div>
    <article class="ticket" aria-label="Resumen de tu pizza">
      <div class="ticket__brand">MARACANÁ<small>PIZZA BAR</small></div>
      <h2>Tu jugada</h2>
      <ul class="ticket__flavors">
        <li><span>{{order.mode==='half'?'½':'●'}}</span> {{getPizza(order.left).name}}</li>
        <li v-if="order.mode==='half'"><span>½</span> {{getPizza(order.right).name}}</li>
      </ul>
      <h3>Extras</h3>
      <ul v-if="extraSummary.length" class="ticket__extras"><li v-for="extra in extraSummary" :key="extra.name+extra.side">+ {{extra.name}} <span v-if="extra.count>1">×{{extra.count}}</span><small v-if="order.mode==='half'">{{extra.side}}</small></li></ul>
      <p v-else class="ticket__extras">Sin extras</p>
      <div class="ticket__tactic" aria-hidden="true">× &nbsp; - - → &nbsp; ○<br/> &nbsp; / &nbsp; &nbsp; &nbsp; ×</div>
    </article>
    <div class="goal__actions"><ActionButton variant="dark" @click="$emit('orderNow')">Pedir ahora</ActionButton><button class="goal__outline" @click="$emit('menu')">Volver a la carta</button><button class="goal__edit" @click="$emit('edit')">Editar mi jugada</button></div>
  </section>
</template>
<style scoped>
.goal{min-height:100svh;isolation:isolate;display:grid;grid-template-columns:.73fr 1.5fr .85fr;align-items:center;gap:clamp(12px,2vw,35px);padding:120px var(--gutter) 50px;color:var(--plum-deep);background:radial-gradient(ellipse at 25% 35%,#e7ff63,#d4f326 48%,#c9e822 100%);overflow:hidden}
.goal__copy h1{font-size:clamp(5rem,12vw,14rem);letter-spacing:-.04em;margin:0 0 16px;transform:rotate(-8deg)}
.goal__copy p{font:italic 700 clamp(1.7rem,3vw,3rem)/1 'Barlow Condensed',sans-serif;transform:rotate(-7deg);white-space:nowrap;margin-bottom:12px}
.goal__underline{width:48%;height:5px;border-radius:6px;transform:rotate(-8deg);background:var(--plum)}
.goal__pizza{position:relative;align-self:center;max-width:640px;z-index:2;animation:pop .5s cubic-bezier(.22,.78,.3,1.3) both}
.goal__paddle{position:absolute;inset:5% -4% -4% 2%;z-index:-1;background:linear-gradient(145deg,#d9d4c3,#a7a5a4 40%,#f0ece4 80%,#8d8890);border-radius:50%;transform:rotate(-18deg);box-shadow:14px 20px 20px #83971570}
.goal__paddle::after{content:"";position:absolute;right:-14%;bottom:6%;width:44%;height:13%;border-radius:5px 35px 35px 5px;background:linear-gradient(#b76d37,#c78f54 45%,#97582d);transform:rotate(34deg);transform-origin:left center;box-shadow:0 6px 6px #6e6c2860}
.ticket{z-index:3;max-width:330px;min-width:0;background:#f9e9d7;padding:clamp(14px,2.1vw,36px);color:var(--plum);position:relative;transform:rotate(5deg);filter:drop-shadow(8px 18px 12px #65820060);animation:ticket-in .6s .12s both}
.ticket::before,.ticket::after{content:"";position:absolute;height:9px;left:0;right:0;background:radial-gradient(circle at 50% 0,transparent 0 4px,#f9e9d7 4.5px) 0 0/14px 10px repeat-x}
.ticket::before{top:-7px;transform:rotate(180deg)}.ticket::after{bottom:-7px}
.ticket__brand{text-align:center;font:700 clamp(1.7rem,2.5vw,2.7rem)/.95 'Barlow Condensed',sans-serif;letter-spacing:.02em;border-bottom:1px dashed #7e5566;padding:0 0 15px}
.ticket__brand small{font:700 .65rem/1 'DM Sans',sans-serif;letter-spacing:.35em;display:block;margin-top:8px}
.ticket h2{font:italic 700 clamp(1.5rem,2.2vw,2.2rem)/1 'Barlow Condensed',sans-serif;margin:16px 0 8px}
.ticket ul{list-style:none;padding:0;margin:0}.ticket li{font-size:clamp(.85rem,1.25vw,1.1rem);font-weight:700;line-height:1.55}.ticket__flavors span{color:#986838;display:inline-block;width:1em}
.ticket h3{margin:12px 0 7px;padding-top:10px;border-top:1px dashed #7e556677;font:italic 700 1.15rem/1 'Barlow Condensed',sans-serif}
.ticket__extras{font-size:.92rem;margin:0}.ticket__extras small{display:block;font-size:.73rem;font-weight:400}.ticket__tactic{font:italic 700 1.3rem/1 'Barlow Condensed',sans-serif;transform:rotate(-10deg);text-align:right;padding-top:18px}
.goal__actions{grid-column:2/4;display:flex;justify-content:center;align-items:center;gap:16px;flex-wrap:wrap;margin-top:8px;z-index:3}
.goal__outline{border:2px solid var(--plum);border-radius:100px;padding:.7em 1.6em;font-weight:700;white-space:nowrap;font-size:clamp(1rem,1.4vw,1.3rem);transition:background .18s,color .18s}
.goal__outline:hover{background:var(--plum);color:var(--cream)}
.goal__edit{text-decoration:underline;text-underline-offset:4px;font-size:.95rem;font-weight:700}
@keyframes pop{from{opacity:0;transform:scale(.84) rotate(-8deg)}to{opacity:1;transform:scale(1) rotate(0)}}
@keyframes ticket-in{from{opacity:0;transform:translateY(35px) rotate(10deg)}to{opacity:1;transform:translateY(0) rotate(5deg)}}
@media(min-width:1450px){.goal{grid-template-columns:.65fr 1.25fr .75fr .9fr}.goal__actions{grid-column:4;flex-direction:column;justify-content:center;align-items:stretch}.goal__actions .action-button{gap:20px}.goal__copy h1{font-size:clamp(6rem,10vw,11rem)}}
@media(max-width:850px){.goal{grid-template-columns:1fr 1fr;padding-top:120px;gap:24px;padding-bottom:35px}.goal__copy{grid-column:1/-1;text-align:center}.goal__copy h1{font-size:clamp(6rem,18vw,10rem);margin-bottom:4px}.goal__copy p{font-size:2rem}.goal__underline{margin:auto;width:90px}.goal__pizza{width:100%;align-self:center}.goal__paddle::after{display:none}.ticket{transform:rotate(3deg);padding:12px;animation:none}.goal__actions{grid-column:1/-1;margin-top:10px}.ticket__brand{font-size:1.5rem}.ticket li{font-size:.85rem}}
@media(max-width:430px){.goal{grid-template-columns:1fr;gap:22px}.goal__copy,.goal__actions{grid-column:1}.goal__pizza{width:75%;margin:auto}.ticket{width:82%;justify-self:center;max-width:320px;padding:22px}.goal__actions{display:grid;width:100%;gap:10px}.goal__actions button{width:100%;justify-content:center}.goal__outline{padding:.75em 1.3em}}
</style>
