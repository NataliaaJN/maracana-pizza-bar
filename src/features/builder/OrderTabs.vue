<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { asset } from '../pizza/catalog'
import { pizzaName, type Cart } from './cart'
const props = defineProps<{ cart: Cart }>()
defineEmits<{ select: [id: number]; add: []; duplicate: []; remove: [id: number] }>()
const list = ref<HTMLElement|null>(null)
watch(() => props.cart.activeId, async () => {
  await nextTick()
  const host = list.value
  const selected = host?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if (!host || !selected) return
  const bounds = host.getBoundingClientRect()
  const item = selected.getBoundingClientRect()
  if(item.left < bounds.left) host.scrollLeft -= bounds.left - item.left + 8
  if(item.right > bounds.right) host.scrollLeft += item.right - bounds.right + 8
})
</script>
<template>
  <div class="order-tabs" aria-label="Tu pedido">
    <strong class="order-tabs__title">Tu pedido <span>({{cart.items.length}})</span></strong>
    <div ref="list" class="order-tabs__list" role="group" aria-label="Pizzas del pedido">
      <button v-for="(item,index) in cart.items" :key="item.id" class="order-tab" :class="{active:cart.activeId===item.id}" :aria-pressed="cart.activeId===item.id" :aria-label="'Pizza '+(index+1)+': '+pizzaName(item.pizza)+' '+item.pizza.size" @click="$emit('select',item.id)">
        <span class="order-tab__image" aria-hidden="true">
          <img :src="asset(item.pizza.left)" alt="" :class="{half:item.pizza.mode==='half'}"/>
          <img v-if="item.pizza.mode==='half'" :src="asset(item.pizza.right)" alt="" class="half-right"/>
        </span>
        <span>{{pizzaName(item.pizza)}} <span class="order-tab__size">{{item.pizza.size}}</span></span>
      </button>
    </div>
    <div class="order-tabs__actions">
      <button class="order-add" @click="$emit('add')">+ Añadir pizza</button>
      <button class="order-icon" aria-label="Duplicar pizza activa" title="Duplicar pizza activa" @click="$emit('duplicate')">⧉</button>
      <button class="order-icon" aria-label="Eliminar pizza activa" title="Eliminar pizza activa" :disabled="cart.items.length===1" @click="$emit('remove',cart.activeId)">×</button>
    </div>
  </div>
</template>
<style scoped>
.order-tabs{grid-column:1/-1;display:flex;align-items:center;gap:clamp(10px,1.4vw,25px);min-width:0;border-block:1px solid #e8cce12f;padding:6px 0;font:italic 700 clamp(1.05rem,1.4vw,1.4rem)/1.1 'Barlow Condensed',sans-serif}
.order-tabs__title{white-space:nowrap;flex-shrink:0}.order-tabs__title span{color:var(--lime)}
.order-tabs__list{display:flex;min-width:0;gap:8px;align-items:stretch;overflow-x:auto;scrollbar-width:thin;scrollbar-color:#b6d521 transparent;flex:0 1 auto;padding:3px 4px;scroll-padding:4px}
.order-tab{display:flex;align-items:center;position:relative;gap:9px;white-space:nowrap;padding:5px 13px 10px 8px;flex-shrink:0;border-right:1px solid #e8cce12f}
.order-tab.active::after{content:'';position:absolute;left:8px;right:13px;bottom:2px;height:4px;border-radius:4px;background:var(--lime)}
.order-tab__image{position:relative;width:38px;aspect-ratio:1;flex-shrink:0}.order-tab__image img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.order-tab__image .half{clip-path:inset(0 50% 0 0)}.order-tab__image .half-right{clip-path:inset(0 0 0 50%)}
.order-tab__size{color:#e9dfd0;margin-left:4px}.active .order-tab__size{color:var(--lime)}
.order-tabs__actions{display:flex;align-items:center;gap:7px;flex-shrink:0}
.order-add,.order-icon{border:1px solid var(--lime);border-radius:100px;padding:8px 15px;white-space:nowrap;min-height:40px}
.order-icon{width:40px;padding:0;color:var(--lime);font:700 1.4rem/1 'DM Sans',sans-serif}.order-add:hover,.order-icon:hover:not(:disabled){background:var(--lime);color:var(--plum)}
.order-tabs button:focus-visible{outline-offset:-2px}
@media(max-width:850px){.order-tabs{display:grid;grid-template-columns:1fr auto;gap:8px;padding:8px 0}.order-tabs__title{grid-column:1}.order-tabs__list{grid-column:1/-1;grid-row:2;max-width:100%;scrollbar-width:none}.order-tabs__actions{grid-column:2;grid-row:1;gap:5px}.order-add,.order-icon{min-height:44px}.order-add{padding:7px 12px}.order-icon{width:44px}.order-tab{padding-right:10px;font-size:1.04rem}.order-tab__image{width:32px}}
@media(max-width:370px){.order-tabs__title{font-size:.98rem}.order-add{padding-inline:7px}.order-icon{width:38px}.order-tabs__actions{gap:4px}}
</style>
