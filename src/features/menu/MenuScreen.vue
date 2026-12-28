<script setup lang="ts">
import { computed } from 'vue'
import ActionButton from '../../components/ActionButton.vue'
import { asset, getPizza, pizzas, type PizzaId } from '../pizza/catalog'

const props = defineProps<{ selected: PizzaId }>()
const emit = defineEmits<{ select: [id: PizzaId]; customize: [] }>()
const pizza = computed(() => getPizza(props.selected))
const move = (offset: number) => {
  const index = pizzas.findIndex(p => p.id === props.selected)
  emit('select', pizzas[(index + offset + pizzas.length) % pizzas.length]!.id)
}
</script>

<template>
  <section class="team screen" aria-labelledby="team-title">
    <div class="team__backdrop"></div>
    <div class="team__copy">
      <h1 id="team-title" class="display">El equipo<br/><em>{{ pizza.name }}.</em></h1>
      <p :key="pizza.id" class="team__description">{{ pizza.description }}</p>
      <ActionButton @click="$emit('customize')">Ver pizza</ActionButton>
    </div>
    <div class="team__arena">
      <div class="table" aria-hidden="true">
        <div class="table__field">
          <div class="pitch__center"></div><div class="pitch__box pitch__box--left"></div><div class="pitch__box pitch__box--right"></div>
          <div class="table__rod table__rod--back"><img :src="asset('player-cream')" alt="" /><img :src="asset('player-lime')" alt="" /><img :src="asset('player-cream')" alt="" /></div>
          <Transition name="pizza-swap">
            <img :key="pizza.id" class="team__pizza" :src="asset(pizza.id)" alt=""/>
          </Transition>
        </div>
        <div class="table__front"></div>
      </div>
      <div class="lineup" aria-label="Selecciona una pizza" @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
        <button class="round-control lineup__arrow" aria-label="Pizza anterior" @click="move(-1)">‹</button>
        <div class="lineup__rod" role="group" aria-label="Equipo de pizzas">
          <button v-for="item in pizzas" :key="item.id" class="player" :class="{ 'player--selected': item.id === selected }" :aria-pressed="item.id===selected" @click="$emit('select', item.id)">
            <img :src="asset(item.id===selected ? 'player-lime' : 'player-cream')" alt="" />
            <span>{{ item.name }}</span>
          </button>
        </div>
        <button class="round-control lineup__arrow" aria-label="Pizza siguiente" @click="move(1)">›</button>
      </div>
      <div class="dots" aria-label="Pizza activa">
        <span v-for="item in pizzas" :key="item.id" :class="{ active:item.id===selected }"></span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.team {min-height:100svh;display:grid;grid-template-columns: minmax(190px, 24%) minmax(0, 1fr);align-items:center;padding:115px var(--gutter) 42px;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 70% 22%,#70365b 0%,#3f153a 36%,#2b0b27 82%)}
.team__backdrop {position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(42,9,38,.98) 0%,rgba(42,9,38,.78) 22%,transparent 52%),linear-gradient(0deg,#260922 0%,transparent 32%),url('/assets/pitch.webp') 50% 50% / cover no-repeat;opacity:.95}
.team__copy {z-index:2;align-self:center}
.team h1 {font-size:clamp(3.35rem,6.1vw,7.15rem);margin-bottom:1.45rem}
.team__description {font-size:clamp(1rem,1.35vw,1.4rem);max-width:22ch;line-height:1.45;margin-bottom:1.65rem;animation:copy-in .3s ease both}
.team__arena {position:relative;min-width:0;padding: min(1vw,20px) 0 0;align-self:center}
.table {height:clamp(280px,36vw,530px);position:relative;perspective:1150px}
.table__field {position:absolute;inset:0 6% 0;background:radial-gradient(ellipse at 50% 25%,#743863 0%,#46183d 65%,#260922 100%);border:clamp(11px,1.5vw,25px) solid #6c355d;border-top-color:#82456c;border-bottom-color:#4c173f;border-radius:48px;transform:rotateX(29deg);transform-origin:50% 100%;box-shadow:inset 0 0 35px #22091f,0 30px 35px #170511a0;overflow:hidden}
.table__field::before {content:"";position:absolute;inset:7%;border:2px solid #d6eb3590;border-radius:8px}
.table__field::after {content:"";position:absolute;inset:7% 50% 7% auto;border-right:2px solid #d6eb3590}
.pitch__center {position:absolute;width:37%;aspect-ratio:1;border:2px solid #d6eb3590;border-radius:50%;top:50%;left:50%;transform:translate(-50%,-50%)}
.pitch__box {position:absolute;top:30%;height:40%;width:17%;border:2px solid #d6eb3590}
.pitch__box--left{left:7%;border-left:0}.pitch__box--right{right:7%;border-right:0}
.table__rod {display:flex;align-items:center;justify-content:space-around;position:absolute;left:1%;right:1%;top:8%;height:18%;z-index:2}
.table__rod::before,.lineup__rod::before {content:"";position:absolute;left:0;right:0;height:12px;top:47%;z-index:-1;background:linear-gradient(#c9a9b5 0%,#f9f1f1 22%,#6e5861 52%,#cbbec3 72%,#402e38 100%);border-radius:8px;box-shadow:0 8px 8px #17061180}
.table__rod img{height:150%;filter:drop-shadow(0 7px 4px #15071180)}
.team__pizza {position:absolute;z-index:4;width:57%;top:48%;left:50%;transform:translate(-50%,-50%);filter:drop-shadow(0 19px 14px #170611aa);will-change:transform,opacity}
.table__front {display:none;position:absolute;bottom:-4%;left:6%;right:6%;height:20%;background:linear-gradient(#692858,#390f2d);border-radius: 0 0 38px 38px;box-shadow:0 22px 25px #17051088}
.lineup {position:relative;display:flex;align-items:center;gap:12px; margin:-8% 0 0;z-index:5}
.lineup__rod {flex:1;min-width:0;isolation:isolate;display:flex;justify-content:space-around;align-items:end;position:relative}
.lineup__rod::before {top:49%;left:-2%;right:-2%}
.player {display:flex;flex-direction:column;justify-content:center;align-items:center;position:relative;padding:0 0 24px;flex:1;min-width:0;transition:transform .28s cubic-bezier(.2,.8,.2,1)}
.player img {width:clamp(72px,11vw,155px);filter:drop-shadow(0 10px 5px #1a0717aa);transition:transform .3s}
.player span {position:absolute;bottom:2px;min-width:85%;padding:.45em .2em;background:#f2d6b7;color:var(--plum-deep);border-radius:9px;box-shadow:0 5px 0 #b59278,0 12px 10px #20072088;font:italic 700 clamp(1rem,1.7vw,1.7rem)/1 'Barlow Condensed',sans-serif}
.player--selected {transform:translateY(-13px) scale(1.09)}
.player--selected span {background:var(--lime);box-shadow:0 5px 0 #99ac13,0 12px 10px #20072088}
.player:hover img{transform:rotate(-5deg)}
.player--selected::after {content:"";position:absolute;right:20%;top:14%;width:10%;height:14%;border-top:4px solid var(--lime);border-right:4px solid var(--lime);transform:rotate(-18deg);border-radius:3px}
.dots {display:flex;justify-content:center;gap:10px;margin-top:12px}.dots span{width:9px;height:9px;border-radius:50%;background:#c9b0c480}.dots .active{background:var(--lime)}
.pizza-swap-enter-active,.pizza-swap-leave-active{transition:opacity .32s ease,transform .32s ease}.pizza-swap-enter-from{opacity:0;transform:translate(-35%,-50%) rotate(9deg) scale(.93)}.pizza-swap-leave-to{opacity:0;transform:translate(-65%,-50%) rotate(-9deg) scale(.93)}
@keyframes copy-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
.table__field{background:transparent;border:0;box-shadow:none;overflow:visible;transform:rotateX(39deg);transform-origin:center}
.table__field::before,.table__field::after,.table__rod,.pitch__center,.pitch__box{display:none}
.team__pizza{filter:drop-shadow(0 26px 15px #170611c0)}
.lineup{margin:-3% 0 0;}
@media(min-width:1500px){.team__arena{max-width:1180px}}
@media(max-width:850px){.team{grid-template-columns:1fr;padding-top:115px;align-content:center;gap:16px;min-height:100svh}.team__copy{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px}.team h1{font-size:clamp(2.6rem,9vw,4.6rem);margin:0}.team__description{grid-row:2;margin:0;max-width:32ch;font-size:.95rem}.team__copy .action-button{grid-column:2;grid-row:1/3;align-self:center}.table{height:clamp(190px,52vw,370px)}.table__field{border-radius:0;border-width:0;inset:0 2%}.table__front{left:2%;right:2%;border-radius:0 0 20px 20px}.team__pizza{width:65%}.lineup{gap:4px;margin-top:-3%}.player img{width:clamp(65px,18vw,135px)}.player span{font-size:1.05rem;border-radius:6px;min-width:95%}.lineup__arrow{width:32px!important;height:32px!important}.team__backdrop{opacity:.42}}
@media(max-width:420px){.team__copy{grid-template-columns:1fr}.team__copy .action-button{grid-column:1;grid-row:3;justify-self:start;margin-top:5px}.team__description{grid-row:2}.team{padding:105px 14px 28px}.team__pizza{width:76%}}
</style>
