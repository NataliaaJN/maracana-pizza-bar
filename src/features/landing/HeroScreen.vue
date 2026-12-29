<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import ActionButton from '../../components/ActionButton.vue'
import { asset, pizzas } from '../pizza/catalog'
import { sampleScene, sceneStops, type Scene } from './sceneMotion'

defineEmits<{ explore: [] }>()

const story = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 501px)')
const motionEnabled = ref(motionQuery.matches)
const active = ref<Scene>(0)
const scenes = ['El sabor', 'El equipo', 'Tu jugada'] as const
const ingredients = ['mozzarella', 'mushroom', 'jalapeno', 'olive', 'pepper'] as const
let frame = 0
let observer: ResizeObserver | undefined

function render() {
  frame = 0
  if (!story.value || !stage.value || !motionEnabled.value) return
  const bounds = story.value.getBoundingClientRect()
  const distance = Math.max(1, bounds.height - stage.value.getBoundingClientRect().height)
  const values = sampleScene(-bounds.top / distance)
  active.value = values.active
  for (const [name, value] of Object.entries(values)) {
    stage.value.style.setProperty('--' + name, String(value))
  }
}

function schedule() {
  if (motionEnabled.value && !frame) frame = requestAnimationFrame(render)
}

function moveTo(scene: Scene) {
  if (!story.value || !stage.value) return
  const bounds = story.value.getBoundingClientRect()
  const distance = bounds.height - stage.value.getBoundingClientRect().height
  window.scrollTo({ top: window.scrollY + bounds.top + distance * sceneStops[scene], behavior: 'smooth' })
}

function updateMode() {
  motionEnabled.value = motionQuery.matches
  active.value = 0
  stage.value?.style.removeProperty('--pointer-x')
  stage.value?.style.removeProperty('--pointer-y')
  schedule()
}

function pointerMove(event: PointerEvent) {
  if (!motionEnabled.value || event.pointerType !== 'mouse' || !stage.value) return
  const bounds = stage.value.getBoundingClientRect()
  stage.value.style.setProperty('--pointer-x', String((event.clientX - bounds.left) / bounds.width - .5))
  stage.value.style.setProperty('--pointer-y', String((event.clientY - bounds.top) / bounds.height - .5))
}

function pointerLeave() {
  stage.value?.style.removeProperty('--pointer-x')
  stage.value?.style.removeProperty('--pointer-y')
}

onMounted(() => {
  render()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  motionQuery.addEventListener('change', updateMode)
  observer = new ResizeObserver(schedule)
  if (story.value) observer.observe(story.value)
  if (stage.value) observer.observe(stage.value)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  motionQuery.removeEventListener('change', updateMode)
})
</script>

<template>
  <div ref="story" class="landing-story" :class="{ 'story--motion': motionEnabled }">
    <div ref="stage" class="story-stage" :data-scene="active" @pointermove="pointerMove" @pointerleave="pointerLeave">
      <section class="scene hero" :class="{ 'scene--active': active === 0 }"
        :inert="motionEnabled && active !== 0" :aria-hidden="motionEnabled && active !== 0 ? true : undefined"
        aria-labelledby="hero-title">
        <div class="hero__art" aria-hidden="true"></div>
        <div class="hero__copy">
          <h1 id="hero-title" class="display">El sabor<br/><em>juega en equipo.</em></h1>
          <ActionButton variant="outline" @click="$emit('explore')">Ver carta</ActionButton>
        </div>
      </section>

      <div class="pitch-world" aria-hidden="true"></div>

      <section class="scene team" :class="{ 'scene--active': active === 1 }"
        :inert="motionEnabled && active !== 1" :aria-hidden="motionEnabled && active !== 1 ? true : undefined"
        aria-labelledby="team-title">
        <div class="team__copy">
          <h2 id="team-title" class="display">El partido<br/><em>empieza aquí.</em></h2>
          <p>Cuatro sabores, un mismo campo. Elige quién sale a jugar.</p>
        </div>
        <div class="team__visual" aria-hidden="true">
          <div class="team__rod">
            <div v-for="(pizza, index) in pizzas" :key="pizza.id" class="team__player" :style="{ '--i': index }">
              <img :src="asset('wood-' + pizza.id)" alt="" draggable="false"/>
              <span>{{ pizza.name }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="scene lineup" :class="{ 'scene--active': active === 2 }"
        :inert="motionEnabled && active !== 2" :aria-hidden="motionEnabled && active !== 2 ? true : undefined"
        aria-labelledby="lineup-title">
        <div class="lineup__copy">
          <h2 id="lineup-title" class="display">Tu pizza.<br/><em>Tus reglas.</em></h2>
          <p>Entera o mitad y mitad. Ficha tus ingredientes favoritos y prepara la jugada a tu manera.</p>
          <ActionButton @click="$emit('explore')">Empezar mi jugada</ActionButton>
        </div>
        <div class="lineup__visual" aria-hidden="true">
          <div class="lineup__orbit">
            <img class="lineup__pizza" :src="asset('caprese')" alt="" draggable="false"/>
            <img v-for="(id, index) in ingredients" :key="id" class="lineup__ingredient"
              :class="'lineup__ingredient--' + index" :src="asset(id)" alt="" draggable="false"/>
          </div>
        </div>
      </section>

      <div v-if="motionEnabled" class="story-controls">
        <button class="story-next" @click="moveTo(active === 2 ? 0 : (active + 1) as Scene)">
          <span class="story-next__arrow" aria-hidden="true">{{ active === 2 ? '↑' : '↓' }}</span>
          <span>{{ active === 0 ? 'Haz scroll para descubrir' : active === 1 ? 'Siguiente jugada' : 'Volver al inicio' }}</span>
        </button>
        <nav class="story-steps" aria-label="Escenas de la experiencia">
          <button v-for="(label, index) in scenes" :key="label" :aria-label="label"
            :aria-current="active === index ? 'step' : undefined"
            :class="{ 'story-step--active': active === index }" @click="moveTo(index as Scene)">
            <span>{{ label }}</span>
          </button>
          <span class="story-steps__progress" aria-hidden="true"></span>
        </nav>
      </div>
    </div>
  </div>
</template>

<style scoped>
.landing-story {position:relative;background:var(--plum)}
.story-stage {position:relative;isolation:isolate;--hero:1;--heroCopy:1;--teamCopy:0;--pizzaCopy:0;--zoom:0;--pitch:0;--team:0;--teamEnter:0;--teamExit:0;--pizza:0;--pizzaEnter:0;--extras:0;--progress:0;--pointer-x:0;--pointer-y:0}
.scene {position:relative;isolation:isolate;overflow:hidden;min-height:max(540px,100svh);padding:108px var(--gutter) 90px;display:grid;align-items:center}
.scene h1,.scene h2 {font-size:clamp(3rem,4.7vw,6.1rem);margin:0 0 2rem;white-space:nowrap}
.scene h2 {font-size:clamp(3.2rem,6.6vw,8rem)}
.scene p {font-size:clamp(1rem,1.4vw,1.3rem);line-height:1.55;max-width:31ch;margin-bottom:1.8rem;color:var(--cream)}
.hero {display:flex;align-items:center;background:radial-gradient(ellipse at 70% 50%,#4b1b42,var(--plum) 65%);padding-bottom:58px}
.hero__art {position:absolute;inset:0;z-index:-1;background:url('/assets/hero-desktop.webp') center center / cover no-repeat;transform-origin:72% 54%}
.hero__art::before {content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(49,16,43,.12),transparent 38%)}
.hero__copy {position:relative;margin-top:-1.6%;max-width:42%}
.pitch-world {display:none;position:absolute;inset:0;background:linear-gradient(90deg,#35102ef0 0%,#35102e95 32%,#35102e25 72%),url('/assets/pitch.webp') 50% 54% / cover no-repeat;transform-origin:70% 45%}
.team,.lineup {grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr);gap:clamp(18px,3vw,60px);background:linear-gradient(90deg,#35102ef0,#35102e60),url('/assets/pitch.webp') center / cover no-repeat}
.team__copy,.lineup__copy {position:relative;z-index:1}
.team__visual {min-width:0;perspective:900px}
.team__rod {position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:end;gap:clamp(6px,1vw,20px);padding:0 2%;isolation:isolate;transform-style:preserve-3d}
.team__rod::before {content:"";position:absolute;z-index:-1;left:-9%;right:-17%;top:43%;height:clamp(12px,1.5vw,25px);border-radius:100px;background:linear-gradient(#fff0db 0%,#be9bab 22%,#564551 55%,#a28c99 80%,#372731);box-shadow:0 12px 22px #1c061a}
.team__player {display:flex;flex-direction:column;align-items:center;gap:14px;min-width:0;transform-origin:50% 45%}
.team__player img {height:clamp(105px,29vh,320px);width:100%;object-fit:contain;filter:drop-shadow(0 14px 14px #150611bb)}
.team__player span {font:italic 700 clamp(1.05rem,2vw,2rem)/1 'Barlow Condensed',sans-serif;color:var(--cream)}
.lineup__visual {display:grid;place-items:center;min-width:0}
.lineup__orbit {width:min(100%,68vh,720px);aspect-ratio:1;position:relative;display:grid;place-items:center}
.lineup__pizza {width:83%;filter:drop-shadow(0 25px 24px #170514b5);will-change:transform}
.lineup__ingredient {position:absolute;width:18%;max-height:24%;object-fit:contain;filter:drop-shadow(0 10px 12px #160613a0);z-index:1}
.lineup__ingredient--0 {top:2%;left:10%;--dx:-70px;--dy:-90px;--turn:-35deg}
.lineup__ingredient--1 {right:3%;top:8%;--dx:100px;--dy:-60px;--turn:35deg}
.lineup__ingredient--2 {right:-1%;bottom:18%;width:14%;--dx:140px;--dy:30px;--turn:70deg}
.lineup__ingredient--3 {bottom:2%;left:25%;width:14%;--dx:-30px;--dy:100px;--turn:-50deg}
.lineup__ingredient--4 {top:53%;left:0;--dx:-100px;--dy:40px;--turn:-30deg}
.story-controls {display:none}
.story--motion {height:300svh}
.story--motion .story-stage {position:sticky;top:0;height:100svh;height:100dvh;overflow:hidden}
.story--motion .scene {position:absolute;inset:0;min-height:0;background:none;pointer-events:none}
.story--motion .scene--active {pointer-events:auto}
.story--motion .hero {opacity:var(--hero);z-index:1}
.story--motion .hero__art {transform:translate3d(calc(var(--zoom) * -4vw),calc(var(--zoom) * 2vh),0) scale(calc(1 + var(--zoom) * .75));will-change:transform}
.story--motion .hero__copy {opacity:var(--heroCopy);transform:translate3d(calc(var(--zoom) * -3vw),calc(var(--zoom) * -15vh),0)}
.story--motion .pitch-world {display:block;opacity:var(--pitch);transform:scale(calc(1.18 - var(--teamEnter) * .18 + var(--pizzaEnter) * .18)) translate3d(calc(var(--pointer-x) * -10px),calc(var(--pointer-y) * -10px),0);will-change:transform,opacity}
.story--motion .team {opacity:var(--team);z-index:2;will-change:opacity}
.story--motion .team__copy {opacity:var(--teamCopy);transform:translate3d(0,calc((1 - var(--teamEnter)) * 13vh - var(--teamExit) * 10vh),0)}
.story--motion .team__visual {transform:translate3d(calc((1 - var(--teamEnter)) * 18vw - var(--teamExit) * 9vw),calc(var(--teamExit) * -2vh),0) scale(calc(.74 + var(--teamEnter) * .26 + var(--teamExit) * .18));will-change:transform}
.story--motion .team__rod {transform:rotateZ(-7deg) rotateY(calc(var(--pointer-x) * 9deg)) rotateX(calc(var(--pointer-y) * -12deg))}
.story--motion .team__player {transform:translate3d(0,calc((1 - var(--teamEnter)) * (90px + var(--i) * 65px)),0) rotate(calc((1 - var(--teamEnter)) * (-24deg + var(--i) * 10deg) + var(--teamExit) * 22deg))}
.story--motion .lineup {opacity:var(--pizza);z-index:3;will-change:opacity}
.story--motion .lineup__copy {opacity:var(--pizzaCopy);transform:translate3d(0,calc((1 - var(--pizzaEnter)) * 12vh),0)}
.story--motion .lineup__orbit {transform:translate3d(calc(var(--pointer-x) * 14px),calc(var(--pointer-y) * 14px),0)}
.story--motion .lineup__pizza {transform:translate3d(0,calc((1 - var(--pizzaEnter)) * 9vh),0) rotate(calc((1 - var(--pizzaEnter)) * -65deg)) scale(calc(.40 + var(--pizzaEnter) * .60))}
.story--motion .lineup__ingredient {opacity:var(--extras);transform:translate3d(calc((1 - var(--extras)) * var(--dx)),calc((1 - var(--extras)) * var(--dy)),0) rotate(calc((1 - var(--extras)) * var(--turn))) scale(calc(.65 + var(--extras) * .35))}
.story--motion .story-controls {position:absolute;z-index:5;bottom:0;left:var(--gutter);right:var(--gutter);display:flex;justify-content:space-between;align-items:center;gap:18px;padding:20px 0 25px}
.story-next {display:flex;align-items:center;gap:12px;padding:4px 0;color:var(--cream);font-size:.86rem;font-weight:700;text-align:left}
.story-next__arrow {display:grid;place-items:center;width:34px;height:34px;border:1px solid var(--lime);border-radius:50%;color:var(--lime);font-size:1.3rem;transition:background .2s,color .2s}
.story-next:hover .story-next__arrow {background:var(--lime);color:var(--plum)}
.story-steps {position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:18px;width:min(34vw,400px);padding-bottom:9px}
.story-steps::after,.story-steps__progress {content:"";position:absolute;bottom:0;left:0;right:0;height:2px;background:#fff3;pointer-events:none}
.story-steps__progress {background:var(--lime);transform:scaleX(var(--progress));transform-origin:left;z-index:1}
.story-steps button {color:#ebd9e8;font-size:.73rem;font-weight:700;text-align:center;padding:8px 0;white-space:nowrap}
.story-steps button.story-step--active,.story-steps button:hover {color:var(--lime)}
@media(min-width:761px) and (min-aspect-ratio:21/10) {.hero__art{background-image:url('/assets/hero.webp')}}
@media(max-width:760px) {
  .scene {min-height:max(540px,100svh);padding:112px var(--gutter) 85px;grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:12px;align-items:start}
  .hero {min-height:max(540px,min(840px,100svh));align-items:flex-start;padding-top:120px}
  .hero__art {background-image:url('/assets/hero.webp');background-size:auto 58%;background-position:65% bottom;transform-origin:65% 75%}
  .hero__art::after {content:"";position:absolute;inset:0;background:linear-gradient(180deg,var(--plum) 0%,var(--plum) 35%,transparent 60%)}
  .hero__copy {max-width:100%;margin:0}
  .scene h1,.scene h2 {font-size:clamp(2.8rem,10vw,5rem);white-space:normal;margin-bottom:1.35rem}
  .scene h2 {font-size:clamp(3rem,11vw,5.4rem);margin-bottom:1rem}
  .scene p {font-size:.97rem;line-height:1.45;margin-bottom:1.15rem}
  .pitch-world {background-image:linear-gradient(180deg,#35102ef5 0%,#35102e75 48%,#35102e22 100%),url('/assets/pitch.webp');background-position:55% center}
  .team,.lineup {background-image:linear-gradient(180deg,#35102ef5,#35102e40),url('/assets/pitch.webp')}
  .team__visual,.lineup__visual {align-self:center;max-width:100%;width:100%;min-height:0}
  .team__rod{max-width:560px;margin-inline:auto;gap:4px}
  .team__player {gap:8px}
  .team__player img {height:clamp(83px,25svh,200px)}
  .team__player span {font-size:clamp(.85rem,3.8vw,1.35rem)}
  .lineup__orbit {width:min(86vw,37svh,400px)}
  .story--motion .team__visual {transform:translate3d(calc((1 - var(--teamEnter)) * 22vw),calc(var(--teamExit) * -5vh),0) scale(calc(.74 + var(--teamEnter) * .26))}
  .story--motion .story-controls {padding:8px 0 max(13px,env(safe-area-inset-bottom));display:grid;gap:5px}
  .story-next {font-size:.78rem;gap:7px}
  .story-next__arrow {width:26px;height:26px;font-size:1rem}
  .story-steps {width:100%;gap:8px;padding-bottom:6px}
  .story-steps button {font-size:.67rem;padding:6px 0}
}
@media(max-width:760px) and (max-height:680px) {
  .scene {padding-top:96px;padding-bottom:88px}
  .scene h2 {font-size:clamp(2.4rem,9vw,4rem);margin-bottom:.65rem}
  .scene p {font-size:.86rem;margin-bottom:.75rem}
  .lineup__orbit {width:min(70vw,31svh,300px)}
  .team__player img {height:clamp(65px,20svh,140px)}
}
@media(max-height:500px) and (min-width:761px) {.scene{min-height:540px}}
</style>
