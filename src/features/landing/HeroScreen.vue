<script setup lang="ts">
import ActionButton from '../../components/ActionButton.vue'
defineEmits<{ explore: [] }>()
</script>
<template>
  <section class="hero screen" aria-labelledby="hero-title">
    <div class="hero__art" aria-hidden="true"></div>
    <div class="hero__copy">
      <h1 id="hero-title" class="display">El sabor<br/><em>juega en equipo.</em></h1>
      <ActionButton variant="outline" @click="$emit('explore')">Ver carta</ActionButton>
    </div>
  </section>
</template>
<style scoped>
.hero { isolation: isolate; display:flex; align-items:center; min-height: max(540px, 100svh); padding: 108px var(--gutter) 58px; overflow:hidden; }
.hero__art { position:absolute; inset:0; z-index:-1; background: url('/assets/hero.webp') center center / 100% auto no-repeat; animation: hero-in 1.15s ease-out both; }
.hero__art::before {content:"";position:absolute;inset:0;background:linear-gradient(90deg,#32102bb8 0%,#32102b56 29%,transparent 51%)}
.hero__copy { position:relative; margin-top:-1.6%; max-width:42%; }
.hero h1 { font-size:clamp(3.2rem, 5.2vw, 6.5rem); margin:0 0 2rem; white-space:nowrap; }
@keyframes hero-in { from {opacity:.25; transform:scale(1.035)} to {opacity:1;transform:scale(1)} }
@media(min-width:761px) {
  .hero {background:radial-gradient(ellipse at 70% 50%,#4b1b42,var(--plum) 65%);}
  .hero__art {inset:0;background-image:url('/assets/hero-desktop.webp');background-size:cover;background-position:50% 50%;}
  .hero__art::before {background:linear-gradient(90deg,rgba(49,16,43,.12),transparent 38%);}
  .hero h1 {font-size:clamp(3rem,4.7vw,6.1rem);}
}
@media(min-width:761px) and (min-aspect-ratio: 21/10) {.hero__art{background-image:url('/assets/hero.webp');background-position:center;background-size:cover;}}
@media(max-width: 760px) {
  .hero {min-height: min(840px, 100svh); align-items:flex-start; padding-top:120px;}
  .hero__art { background-size:auto 58%; background-position:65% bottom; }
  .hero__art::after {content:"";position:absolute;inset:0;background:linear-gradient(180deg,var(--plum) 0%,var(--plum) 35%,transparent 60%);}
  .hero__copy {max-width:100%;margin:0}
  .hero h1 {font-size:clamp(2.8rem,10vw,5rem);white-space:normal;margin-bottom:1.35rem}
}
</style>
