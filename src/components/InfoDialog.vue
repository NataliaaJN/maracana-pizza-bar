<script setup lang="ts">
import { ref, watch } from 'vue'
import ActionButton from './ActionButton.vue'
const props = defineProps<{ kind:'location'|'order'|null }>()
const emit = defineEmits<{ close:[] }>()
const dialog = ref<HTMLDialogElement|null>(null)
watch(()=>props.kind,(value)=>{if(value&&!dialog.value?.open)dialog.value?.showModal();else if(!value&&dialog.value?.open)dialog.value.close()},{flush:'post'})
</script>
<template>
  <dialog ref="dialog" class="info-panel" aria-labelledby="info-title" @close="emit('close')" @click.self="emit('close')">
    <button class="info-close" aria-label="Cerrar" @click="emit('close')">×</button>
    <h2 id="info-title" class="display">{{kind==='location'?'Local y horarios':'Tu jugada está lista'}}</h2>
    <p v-if="kind==='location'">La dirección, los horarios y los datos de contacto reales se incorporarán en la siguiente revisión.</p>
    <p v-else>Esta es una demostración visual. Todavía no se envían pedidos ni se realizan cobros.</p>
    <ActionButton :arrow="false" @click="emit('close')">Entendido</ActionButton>
  </dialog>
</template>
<style scoped>
.info-panel{max-width:min(90vw,440px);width:100%;top:auto;margin:auto;position:fixed;padding:34px;border:1.5px solid var(--lime)}
.info-panel::backdrop{background:#160611b9;backdrop-filter:blur(5px)}
.info-panel h2{font-size:2.7rem;color:var(--lime);margin-bottom:16px}
.info-panel p{line-height:1.5;margin-bottom:24px}
.info-close{position:absolute;right:12px;top:8px;font-size:1.7rem}
</style>
