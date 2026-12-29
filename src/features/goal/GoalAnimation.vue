<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import PizzaPreview from '../builder/PizzaPreview.vue'
import type { PizzaOrder } from '../builder/model'
import { packagingStart, packagingTiming, type PizzaOrigin } from './packagingMotion'

const props = defineProps<{ order: PizzaOrder; count: number; playing: boolean; origin: PizzaOrigin | null }>()
const emit = defineEmits<{ done: [] }>()
const phase = ref<'ready' | 'serving' | 'withdraw' | 'closing' | 'closed'>(props.playing ? 'ready' : 'closed')
const carrier = ref<HTMLElement | null>(null)
const pizza = ref<HTMLElement | null>(null)
let animation: Animation | undefined
let timer: ReturnType<typeof setTimeout> | undefined
let generation = 0
let frame = 0
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function stop() {
  generation++
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  animation?.cancel()
  animation = undefined
}
function finish() {
  stop()
  phase.value = 'closed'
  if (props.playing) emit('done')
}
function later(duration: number, run: () => void) {
  timer = setTimeout(run, duration)
}
async function start() {
  stop()
  if (!props.playing) { phase.value = 'closed'; return }
  if (reduced.matches || !carrier.value || !pizza.value) { finish(); return }
  const id = generation
  phase.value = 'ready'
  await nextTick()
  if (id !== generation || !pizza.value || !carrier.value) return
  // Use the rendered target, after responsive layout and fonts have settled.
  const rect = pizza.value.getBoundingClientRect()
  const target = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, size: pizza.value.offsetWidth }
  if (!target.size) { finish(); return }
  const from = packagingStart(props.origin, target, { width: innerWidth, height: innerHeight })
  // The box is rotated in its plane. Convert viewport displacement back to
  // the carrier's local axes so the visible pizza starts at the same point.
  const world = carrier.value.parentElement!
  const inverse = new DOMMatrix(getComputedStyle(world).transform).inverse()
  const offset = new DOMPoint(from.x, from.y).matrixTransform(inverse)
  animation = carrier.value.animate([
    { transform: `translate(${offset.x}px, ${offset.y}px) scale(${from.scale})` },
    { transform: 'translate(0, 0) scale(1)' },
  ], { duration: packagingTiming.arrive, easing: 'cubic-bezier(.24,.7,.25,1)', fill: 'both' })
  phase.value = 'serving'
  later(packagingTiming.arrive, () => {
    phase.value = 'withdraw'
    later(packagingTiming.withdraw, () => {
      phase.value = 'closing'
      later(packagingTiming.close, finish)
    })
  })
}
function onPreference() { if (reduced.matches && props.playing) finish() }
function onResize() { if (props.playing) finish() }
onMounted(() => {
  // Avoid measuring before the parent route's resetScroll hook has run.
  frame = requestAnimationFrame(start)
  reduced.addEventListener('change', onPreference)
  addEventListener('resize', onResize)
})
watch(() => props.playing, (playing) => { if (!playing) { stop(); phase.value = 'closed' } })
onBeforeUnmount(() => { stop(); reduced.removeEventListener('change', onPreference); removeEventListener('resize', onResize) })
</script>

<template>
  <div class="packaging" :data-phase="phase" aria-hidden="true">
    <div class="packaging__glow"></div>
    <div class="packaging__world">
      <div v-if="count > 1" class="box-stack" :class="{'box-stack--third':count > 2}"></div>
      <div class="box-base">
        <div class="box-base__paper"></div>
        <i class="box-base__flap box-base__flap--left"></i>
        <i class="box-base__flap box-base__flap--right"></i>
        <i class="box-base__front"></i>
      </div>
      <div ref="carrier" class="pizza-carrier">
        <div class="serving-peel"><div class="serving-peel__handle"></div></div>
        <div ref="pizza" class="goal__pizza goal__pizza-angle"><PizzaPreview :order="order" compact /></div>
      </div>
      <div class="box-lid">
        <div class="box-lid__inside"><span>HECHO PARA COMPARTIR</span></div>
        <div class="box-lid__outside">
          <div class="box-lid__pitch"><i></i><b></b><small></small></div>
          <div class="box-lid__brand"><span>MARACANÁ</span><small>PIZZA BAR</small></div>
          <p>EL SABOR JUEGA EN EQUIPO.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.packaging{position:absolute;inset:0;isolation:isolate;display:grid;place-items:center;pointer-events:none;perspective:1200px;background:radial-gradient(ellipse at 45% 45%,#e5f65b 0%,#d6ed29 70%)}
.packaging__glow{position:absolute;inset:0;background:radial-gradient(ellipse at 38% 30%,#fff5,transparent 58%);pointer-events:none}
.packaging__world{position:relative;width:min(75%,54svh,510px);aspect-ratio:1;transform:rotate(-7deg);transform-style:preserve-3d;isolation:isolate;--paper:#c59e71;--box:#45143b;--box-edge:#26091f;}
.box-base,.box-stack{position:absolute;inset:0;background:var(--box);border-radius:3px;box-shadow:0 12px 0 var(--box-edge),6px 21px 5px #54600055,18px 38px 35px #50610070}
.box-stack{transform:translate(1%,6%);background:linear-gradient(#571b49,#35102e);box-shadow:0 8px 0 #26091f,16px 31px 30px #55600070}
.box-stack--third{box-shadow:0 8px 0 #26091f,0 17px 0 #521940,0 24px 0 #26091f,18px 37px 24px #55600070}
.box-base{background:linear-gradient(150deg,#d9ba91,#b28a5e);border:clamp(7px,1vw,14px) solid #ad865d;box-shadow:inset 0 0 14px #482b1880,0 11px 0 #562049,9px 23px 10px #53600045,24px 38px 40px #53600060}
.box-base__paper{position:absolute;inset:6%;background:repeating-linear-gradient(45deg,#f6dfbd 0 16px,#eed3b1 16px 17px,#f6dfbd 17px 31px);border:1px solid #e6c6a2;box-shadow:inset 0 0 16px #b58b6170;transform:rotate(1deg)}
.box-base__flap{position:absolute;top:-2%;bottom:-2%;width:7%;background:linear-gradient(90deg,#926640,#d5ab7c);clip-path:polygon(0 0,100% 6%,100% 94%,0 100%)}
.box-base__flap--left{left:-2%}.box-base__flap--right{right:-2%;transform:scaleX(-1)}
.box-base__front{position:absolute;bottom:-4%;left:-2%;right:-2%;height:8%;background:linear-gradient(#ebc69e,#a77b54);clip-path:polygon(0 0,39% 0,42% 25%,58% 25%,61% 0,100% 0,100% 100%,0 100%)}
.pizza-carrier{position:absolute;inset:9%;z-index:2;transform-origin:center;will-change:transform}
.goal__pizza{position:absolute;inset:0;display:grid;place-items:center}
.goal__pizza :deep(.pizza-preview){width:100%;max-width:none;margin:0}
.goal__pizza :deep(.pizza-surface){filter:drop-shadow(0 8px 5px #52250e80)}
.serving-peel{position:absolute;inset:-3%;border-radius:47% 47% 17% 17%;background:repeating-linear-gradient(110deg,#fff1 0 1px,transparent 1px 3px),linear-gradient(125deg,#d1d1c9,#f4f1e8 24%,#8c9697 62%,#dcdeda 91%);box-shadow:0 8px 8px #3823166a,inset 0 0 0 1px #fff9;transform:rotate(22deg);transform-origin:center;transition:transform .56s cubic-bezier(.55,.06,.36,1),opacity .56s}
.serving-peel__handle{position:absolute;top:97%;left:44%;width:12%;height:56%;border-radius:0 0 40% 40%;background:repeating-linear-gradient(90deg,#ffffff10 0 1px,transparent 1px 4px),linear-gradient(90deg,#66391d,#b87841 37%,#7d4827);box-shadow:3px 4px 5px #37230b55}
.serving-peel__handle::before,.serving-peel__handle::after{content:'';position:absolute;left:35%;width:30%;aspect-ratio:1;background:#e5e0d1;border-radius:50%;box-shadow:inset 1px -1px 2px #514e46}
.serving-peel__handle::before{top:12%}.serving-peel__handle::after{top:35%}
.box-lid{position:absolute;inset:-1%;z-index:3;transform-origin:center top;transform-style:preserve-3d;transform:rotateX(0deg);transition:transform .72s cubic-bezier(.45,.02,.28,1);border-radius:3px;will-change:transform}
.box-lid__inside,.box-lid__outside{position:absolute;inset:0;backface-visibility:hidden;border-radius:3px;overflow:hidden}
.box-lid__inside{transform:rotateX(180deg);background:repeating-linear-gradient(92deg,#ffffff08 0 2px,transparent 2px 6px),linear-gradient(145deg,#e1c39b,#c59e70);border:9px solid #b88d61;box-shadow:inset 0 0 18px #9a6d4a90;display:grid;place-items:center}
.box-lid__inside span{font:700 clamp(.65rem,1.3vw,1.2rem)/1 'Barlow Condensed',sans-serif;color:#866040;letter-spacing:.15em;transform:rotate(180deg)}
.box-lid__outside{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6%;background:repeating-linear-gradient(95deg,#fff01e06 0 1px,transparent 1px 4px),radial-gradient(ellipse at 35% 20%,#722957,#47153c 57%,#32102c);color:var(--cream);border:2px solid #78426b;box-shadow:inset 0 0 0 4px #39102f,inset 0 1px 12px #fff2,0 5px 0 #32102e}
.box-lid__pitch{position:absolute;inset:8%;border:1px solid #d7ed2b70;pointer-events:none}
.box-lid__pitch::before,.box-lid__pitch::after{content:'';position:absolute;left:32%;right:32%;height:10%;border:1px solid #d7ed2b70}
.box-lid__pitch::before{top:-1px}.box-lid__pitch::after{bottom:-1px}
.box-lid__pitch i{position:absolute;top:50%;left:0;right:0;border-top:1px solid #d7ed2b55}
.box-lid__pitch b{position:absolute;width:37%;aspect-ratio:1;border:1px solid #d7ed2b70;border-radius:50%;top:50%;left:50%;transform:translate(-50%,-50%)}
.box-lid__brand,.box-lid__outside p{position:relative;background:#4b173f;padding:2% 5%;text-align:center;line-height:1}
.box-lid__brand span{display:block;font:400 clamp(1.8rem,5vw,4.7rem)/.95 'Bebas Neue',sans-serif;letter-spacing:.10em}
.box-lid__brand small{display:block;font-size:clamp(.42rem,.8vw,.9rem);color:var(--lime);font-weight:700;letter-spacing:.46em;margin-top:8px}
.box-lid__outside p{color:var(--lime);font:italic 700 clamp(.68rem,1.5vw,1.4rem)/1 'Barlow Condensed',sans-serif;letter-spacing:.045em;margin:0}
.packaging[data-phase='ready'] .pizza-carrier{visibility:hidden}
.packaging[data-phase='ready'] .box-lid,.packaging[data-phase='serving'] .box-lid,.packaging[data-phase='withdraw'] .box-lid{transform:rotateX(117deg)}
.packaging[data-phase='withdraw'] .serving-peel,.packaging[data-phase='closing'] .serving-peel,.packaging[data-phase='closed'] .serving-peel{transform:translate(38%,125%) rotate(22deg);opacity:0}
.packaging[data-phase='closed'] .pizza-carrier{visibility:hidden}
.packaging[data-phase='closed'] .box-lid{transition:none}
@media(max-width:850px){.packaging__world{width:min(60%,29svh,240px);transform:rotate(-5deg);margin-top:5%}.box-lid__brand span{font-size:clamp(1.4rem,5vw,2.4rem)}.box-lid__brand small{font-size:.48rem;margin-top:5px}.box-lid__outside p{font-size:.7rem}.box-lid__inside{border-width:5px}}
@media(prefers-reduced-motion:reduce){.box-lid,.serving-peel{transition:none}}
</style>
