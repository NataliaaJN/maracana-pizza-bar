<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { asset } from '../pizza/catalog'
const emit = defineEmits<{ done:[] }>()
let timeout: ReturnType<typeof setTimeout>|undefined
onMounted(()=>{ timeout=setTimeout(()=>emit('done'),window.matchMedia('(prefers-reduced-motion: reduce)').matches?120:1750) })
onBeforeUnmount(()=>clearTimeout(timeout))
</script>
<template>
  <section class="goal-animation screen" aria-label="Celebración de la jugada">
    <div class="goal-animation__pitch" aria-hidden="true">
      <div class="goal-net"></div>
      <div class="goal-rod"><img :src="asset('wood-caprese')" alt=""/></div>
      <div class="goal-ball"></div>
      <div class="goal-trail"></div>
      <div class="goal-flash"></div>
    </div>
    <p class="sr-only" role="status">¡Tu jugada está lista!</p>
    <button class="skip" @click="emit('done')">Saltar celebración →</button>
  </section>
</template>
<style scoped>
.goal-animation{height:100svh;min-height:450px;overflow:hidden;background:#2c0a27;display:grid;place-items:center;isolation:isolate}
.goal-animation__pitch{position:absolute;inset:0;background:linear-gradient(90deg,#35102e99,transparent 65%),url('/assets/pitch.webp') center / cover no-repeat}
.goal-net{position:absolute;top:21%;right:19%;width:32%;height:28%;border:10px solid #e8cbb8;border-radius:8px;transform:perspective(700px) rotateY(-12deg);box-shadow:0 10px 24px #15061180;background:repeating-linear-gradient(90deg,transparent 0 25px,#e6d3c47a 25px 27px),repeating-linear-gradient(0deg,transparent 0 22px,#e6d3c47a 22px 24px),#20091a5a}
.goal-rod{position:absolute;left:-7%;bottom:22%;width:48%;height:19px;border-radius:10px;background:linear-gradient(#f3e7df,#aa889f 35%,#4a2946 70%,#dfb4d2);transform:rotate(8deg);box-shadow:0 15px 20px #12030c}
.goal-rod img{position:absolute;height:55vh;width:auto;left:45%;top:50%;max-width:none;transform:translate(-50%,-48%) rotate(-12deg);filter:drop-shadow(0 10px 10px #180614);animation:kick 1.6s ease both}
.goal-ball{position:absolute;width:clamp(38px,7vw,100px);aspect-ratio:1;border-radius:50%;left:44%;top:62%;background:radial-gradient(circle at 30% 25%,#fff7e2,#e3c2a8 40%,#8d5b5f 78%,#47283c 100%);box-shadow:0 0 22px #fff2bda5;animation:shoot 1.6s cubic-bezier(.44,.07,.63,1) both}
.goal-trail{position:absolute;width:34%;height:4px;left:44%;top:64%;border-radius:100%;background:linear-gradient(90deg,transparent,#d7f627);transform-origin:0 50%;transform:rotate(-31deg);filter:blur(1px);box-shadow:0 0 15px var(--lime);animation:trail 1.6s ease both}
.goal-flash{position:absolute;inset:0;background:radial-gradient(ellipse at 65% 35%,#d7f627b0,transparent 45%);animation:flash 1.6s ease both;opacity:0}
.skip{position:absolute;bottom:28px;right:var(--gutter);padding:12px 20px;border:1px solid var(--cream);border-radius:100px;background:#35102eaa}
@keyframes kick{0%,20%{transform:translate(-50%,-48%) rotate(-18deg)}45%,100%{transform:translate(-50%,-48%) rotate(18deg)}}
@keyframes shoot{0%,25%{left:42%;top:64%;transform:scale(1)}80%,100%{left:64%;top:34%;transform:scale(.38)}}
@keyframes trail{0%,25%,100%{opacity:0}40%,75%{opacity:1}}
@keyframes flash{0%,75%,100%{opacity:0}85%{opacity:1}}
@media(max-width:680px){.goal-net{right:12%;width:47%;height:24%}.goal-rod{width:63%;left:-20%}.goal-rod img{height:38vh;left:54%}}
</style>
