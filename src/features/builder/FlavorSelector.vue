<script setup lang="ts">
import { pizzas, asset, type PizzaId } from '../pizza/catalog'
const props = defineProps<{ selected: PizzaId }>()
const emit = defineEmits<{ select: [id: PizzaId] }>()
function move(offset:number) {
  const index = pizzas.findIndex(pizza => pizza.id === props.selected)
  emit('select',pizzas[(index + offset + pizzas.length) % pizzas.length]!.id)
}
</script>
<template>
  <div class="flavor-selector" role="group" aria-label="Sabores de pizza" @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
    <button class="flavor-arrow" aria-label="Pizza anterior" @click="move(-1)">‹</button>
    <div class="flavor-rod">
      <button v-for="item in pizzas" :key="item.id" class="flavor-player" :class="{active:item.id===selected}" :aria-pressed="item.id===selected" @click="$emit('select',item.id)">
        <img :src="asset('wood-'+item.id)" alt="" draggable="false"/>
        <span>{{item.name}}</span>
      </button>
    </div>
    <button class="flavor-arrow" aria-label="Pizza siguiente" @click="move(1)">›</button>
  </div>
</template>
<style scoped>
.flavor-selector{display:flex;align-items:center;gap:2px;margin-top:clamp(15px,3svh,32px);width:100%;min-width:0}
.flavor-rod{display:flex;align-items:end;position:relative;isolation:isolate;flex:1;min-width:0}
.flavor-rod::before{content:'';position:absolute;left:-3px;right:-3px;top:44%;height:8px;background:linear-gradient(#777,#f8f1e7 25%,#8c818b 55%,#e0d9df 80%,#53454d);z-index:-1;border-radius:6px;box-shadow:0 4px 8px #170611aa}
.flavor-player{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 0 8px;position:relative;font:italic 700 clamp(.87rem,1.13vw,1.35rem)/1 'Barlow Condensed',sans-serif}
.flavor-player img{width:100%;height:clamp(65px,13svh,145px);object-fit:contain;filter:brightness(.85) drop-shadow(0 5px 4px #19051480);transition:transform .2s,filter .2s}
.flavor-player.active{color:var(--lime)}.flavor-player.active img{filter:drop-shadow(0 0 5px #d7f62744);transform:translateY(-3px)}.flavor-player.active::after{content:'';height:4px;border-radius:4px;background:var(--lime);position:absolute;bottom:0;width:65%}
.flavor-arrow{color:var(--lime);width:26px;height:44px;padding:0;font:700 2rem/1 'DM Sans',sans-serif;flex:none}
@media(max-width:850px){.flavor-selector{margin-top:16px}.flavor-player{font-size:1rem}.flavor-player img{height:clamp(63px,12svh,100px)}.flavor-arrow{width:32px}}
@media(min-width:851px) and (max-height:700px){.flavor-player img{height:clamp(45px,11svh,80px)}.flavor-selector{margin-top:10px}}
</style>
