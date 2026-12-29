<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import ActionButton from '../../components/ActionButton.vue'
import PizzaPreview from '../builder/PizzaPreview.vue'
import type { PizzaOrder } from '../builder/model'
import { asset } from '../pizza/catalog'
import { cameraPose, clamp, departureOffset, ease, heroPhoto, lerp, pizzaDiameterRatio, pizzaFlight, type PizzaPose } from './sceneMotion'

defineProps<{ order: PizzaOrder }>()
const emit = defineEmits<{ explore: []; carta: [top: number | null] }>()

const experience = ref<HTMLElement | null>(null)
const story = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const table = ref<HTMLElement | null>(null)
const flight = ref<HTMLElement | null>(null)
const destination = ref<HTMLElement | null>(null)
const photoLayer = ref<HTMLElement | null>(null)
const heroAsset = ref('hero-desktop')
const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 501px)')
const motionEnabled = ref(motionQuery.matches)
const copyVisible = ref(true)
const landed = ref(false)
const phase = ref('hero')
let frame = 0
let observer: ResizeObserver | undefined
let lastHeaderTop: number | null = null

function setPose(element: HTMLElement, pose: PizzaPose) {
  element.style.setProperty('--x', pose.x + 'px')
  element.style.setProperty('--y', pose.y + 'px')
  element.style.setProperty('--size', pose.size + 'px')
  element.style.setProperty('--angle', pose.angle + 'deg')
  element.style.setProperty('--squash', String(pose.squash))
}

function render() {
  frame = 0
  if (!experience.value || !story.value || !stage.value || !table.value || !flight.value || !destination.value) return
  const root = experience.value.getBoundingClientRect()
  const stageBounds = stage.value.getBoundingClientRect()
  const storyBounds = story.value.getBoundingClientRect()
  const cartaBounds = destination.value.getBoundingClientRect()
  const surface = destination.value.querySelector<HTMLElement>('[data-pizza-surface]')
  if (!surface) return

  const hasArrived = cartaBounds.top <= 1
  landed.value = hasArrived
  const headerTop = hasArrived ? Math.round(cartaBounds.top + window.scrollY) : null
  if (headerTop !== lastHeaderTop) {
    lastHeaderTop = headerTop
    emit('carta', headerTop)
  }

  const width = stageBounds.width
  const height = stageBounds.height
  const tableWidth = width <= 760 ? Math.min(width * 1.42, height * .78) : Math.min(width * .96, height * 1.28)
  const revealDistance = height
  const pinnedDistance = Math.max(height, storyBounds.height - height)
  const revealProgress = motionEnabled.value ? clamp(-storyBounds.top / revealDistance) : 0
  const pullProgress = motionEnabled.value ? clamp((-storyBounds.top - revealDistance) / Math.max(1, pinnedDistance - revealDistance)) : 0
  const transferProgress = motionEnabled.value ? clamp((height - cartaBounds.top) / height) : 0
  const camera = cameraPose(revealProgress, width, height, tableWidth)
  const photo = heroPhoto(width, height)
  heroAsset.value = photo.asset
  // The actual original photograph is tracked around its pizza centre. Its
  // peripheral detail recedes as the surrounding table enters the same frame.
  const photoScale = camera.size * pizzaDiameterRatio / photo.diameter
  if (photoLayer.value) {
    const layer = photoLayer.value
    layer.style.setProperty('--photo-x', `${camera.x}px`)
    layer.style.setProperty('--photo-y', `${camera.y}px`)
    layer.style.setProperty('--photo-width', `${photo.width}px`)
    layer.style.setProperty('--photo-height', `${photo.height}px`)
    layer.style.setProperty('--photo-cx', `${photo.cx}px`)
    layer.style.setProperty('--photo-cy', `${photo.cy}px`)
    layer.style.setProperty('--photo-scale', String(photoScale))
    layer.style.setProperty('--photo-turn', `${camera.angle + 11}deg`)
    layer.style.setProperty('--photo-squash', String(camera.squash / photo.squash))
    layer.style.setProperty('--photo-radius', `${lerp(Math.hypot(photo.width, photo.height), photo.diameter * .53, ease(revealProgress / .6))}px`)
    layer.style.setProperty('--photo-opacity', String(1 - ease((revealProgress - .69) / .19)))
  }
  stage.value.style.setProperty('--table-visible', String(motionEnabled.value ? width <= 760 ? ease(revealProgress / .25) : 1 : 0))
  phase.value = hasArrived ? 'carta' : transferProgress > 0 ? 'transfer' : pullProgress > 0 ? 'departure' : revealProgress >= 1 ? 'table' : 'hero'
  const copyOpacity = 1 - ease(revealProgress / .48)
  copyVisible.value = !motionEnabled.value || copyOpacity > .06
  stage.value.style.setProperty('--copy-opacity', String(copyOpacity))
  setPose(table.value, camera)

  let pose: PizzaPose
  if (transferProgress > 0) {
    // All coordinates are relative to the document flow. The table no longer
    // receives any animation; only the pizza moves towards the live preview.
    const finalCamera = cameraPose(1, width, height, tableWidth)
    const origin = {
      x: stageBounds.left - root.left + finalCamera.x,
      y: storyBounds.top - root.top + pinnedDistance + finalCamera.y + departureOffset(1, height),
      size: finalCamera.size * pizzaDiameterRatio,
      angle: 0,
      squash: 1,
    }
    const target = surface.getBoundingClientRect()
    pose = pizzaFlight(transferProgress, origin, {
      x: target.left - root.left + target.width / 2,
      y: target.top - root.top + target.height / 2,
      size: target.width,
      angle: 0,
      squash: 1,
    })
  } else {
    pose = {
      ...camera,
      x: stageBounds.left - root.left + camera.x,
      y: stageBounds.top - root.top + camera.y + departureOffset(pullProgress, height),
      size: camera.size * pizzaDiameterRatio,
    }
  }
  setPose(flight.value, pose)
  flight.value.style.setProperty('--flight-visible', hasArrived ? '0' : String(ease((revealProgress - .46) / .38)))
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(render)
}

async function updateMode() {
  motionEnabled.value = motionQuery.matches
  await nextTick()
  schedule()
}

onMounted(() => {
  render()
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', schedule)
  motionQuery.addEventListener('change', updateMode)
  observer = new ResizeObserver(schedule)
  for (const element of [experience.value, story.value, stage.value, destination.value, destination.value?.querySelector('[data-pizza-surface]')]) {
    if (element) observer.observe(element)
  }
  // Fonts can alter the configurator geometry, so resample the landing target.
  document.fonts.ready.then(schedule)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  removeEventListener('scroll', schedule)
  removeEventListener('resize', schedule)
  motionQuery.removeEventListener('change', updateMode)
})
</script>

<template>
  <div ref="experience" class="landing-experience"
    :class="{ 'story--motion': motionEnabled, 'flight-active': motionEnabled && !landed }">
    <div ref="story" class="landing-story">
      <section ref="stage" class="story-stage hero" :data-phase="phase" aria-labelledby="hero-title">
        <div ref="table" class="foosball-world" aria-hidden="true">
          <img :src="asset('foosball-reveal')" alt="" draggable="false" fetchpriority="high" />
        </div>
        <div ref="photoLayer" class="hero-photo" aria-hidden="true">
          <div class="hero-photo__frame"><img :src="asset(heroAsset)" alt="" draggable="false" fetchpriority="high" /></div>
        </div>
        <div class="hero__shade" aria-hidden="true"></div>
        <div class="hero__copy" :inert="!copyVisible" :aria-hidden="!copyVisible ? true : undefined">
          <h1 id="hero-title" class="display">El sabor<br/><em>juega en equipo.</em></h1>
          <ActionButton variant="outline" @click="emit('explore')">Ver carta</ActionButton>
        </div>
        <span v-if="motionEnabled" class="scroll-hint" aria-hidden="true">Desliza para descubrir <span>↓</span></span>
      </section>
    </div>

    <!-- A real, independent pizza, not part of the photographic table.
         Its last pose is the exact bounding rectangle of PizzaPreview in #carta. -->
    <div ref="flight" class="pizza-flight" aria-hidden="true">
      <PizzaPreview :order="order" compact />
    </div>

    <div ref="destination" class="carta-destination" :inert="motionEnabled && !landed">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.landing-experience{position:relative;overflow-x:clip;background:var(--plum)}
.landing-story{position:relative}
.story-stage{height:100svh;min-height:500px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 70% 50%,#4b1b42,var(--plum) 65%);display:flex;align-items:center;padding:108px var(--gutter) 58px}
.story--motion .landing-story{height:235svh}
.story--motion .story-stage{position:sticky;top:0;min-height:0}
.foosball-world,.pizza-flight{position:absolute;left:var(--x,72%);top:var(--y,54%);width:var(--size,70vw);transform:translate(-50%,-50%) rotate(var(--angle,-11deg)) scaleY(var(--squash,.75));transform-origin:center;pointer-events:none}
.foosball-world{opacity:var(--table-visible,0);width:var(--size,235vw);transform:translate(-50%,-50%) rotate(var(--angle,-11deg)) scaleY(var(--squash,.75)) rotate(var(--table-orientation,0deg));will-change:transform,left,top,width}
.foosball-world img{width:100%;height:auto;max-width:none;display:block;mask-image:linear-gradient(to right,transparent,#000 2%,#000 98%,transparent),linear-gradient(to bottom,transparent,#000 1%,#000 99%,transparent);mask-composite:intersect}
.hero-photo{position:absolute;z-index:2;left:var(--photo-x,60%);top:var(--photo-y,50%);width:0;height:0;pointer-events:none;transform:rotate(var(--photo-turn,0deg)) scale(var(--photo-scale,1)) scaleY(var(--photo-squash,1));opacity:var(--photo-opacity,1);will-change:transform,opacity}
.hero-photo__frame{position:absolute;width:var(--photo-width,100vw);height:var(--photo-height,100svh);left:calc(-1 * var(--photo-cx,60vw));top:calc(-1 * var(--photo-cy,50svh));mask-image:radial-gradient(circle at var(--photo-cx,60%) var(--photo-cy,50%),#000 0, #000 calc(var(--photo-radius,200vw) * .80),transparent var(--photo-radius,200vw))}
.hero-photo img{width:100%;height:100%;max-width:none;object-fit:fill}
.hero__shade{position:absolute;z-index:3;inset:0;background:linear-gradient(90deg,rgba(49,16,43,.12),transparent 38%);opacity:var(--copy-opacity,1);pointer-events:none}
.hero__copy{position:relative;z-index:6;max-width:44%;opacity:var(--copy-opacity,1);margin-top:-1.6%}
.hero__copy h1{font-size:clamp(3rem,4.7vw,6.1rem);margin:0 0 2rem;white-space:nowrap}
.pizza-flight{display:none;z-index:5;aspect-ratio:1;visibility:hidden;will-change:transform,left,top,width}
.story--motion .pizza-flight{display:block;visibility:visible;opacity:var(--flight-visible,0)}
.pizza-flight :deep(.pizza-preview){width:100%;margin:0}
.flight-active :deep(.carta-destination .builder__visual [data-pizza-surface]){visibility:hidden}
.scroll-hint{position:absolute;z-index:6;bottom:25px;left:var(--gutter);display:flex;align-items:center;gap:12px;color:var(--cream);font-size:.82rem;font-weight:700;opacity:var(--copy-opacity,1)}
.scroll-hint span{display:grid;place-items:center;width:34px;height:34px;border:1px solid var(--lime);border-radius:50%;font-size:1.2rem;color:var(--lime)}
@media(max-width:760px){
  .story-stage{align-items:flex-start;padding:118px var(--gutter) 60px}
  .hero__copy{margin:0;max-width:100%}
  .hero__copy h1{font-size:clamp(2.8rem,10vw,5rem);white-space:normal;margin-bottom:1.35rem}
  .hero__shade{background:linear-gradient(180deg,var(--plum) 0%,var(--plum) 32%,transparent 58%)}
  .scroll-hint{bottom:max(18px,env(safe-area-inset-bottom))}
  .foosball-world{left:var(--x,53%);top:var(--y,68%)}
  .foosball-world{--table-orientation:90deg}
}
@media(max-height:500px){
  .story-stage{height:max(540px,100svh)}
}
</style>
