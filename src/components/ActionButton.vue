<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'solid' | 'outline' | 'dark'; arrow?: boolean; type?: 'button' | 'submit' }>(), { variant: 'solid', arrow: true, type: 'button' })
</script>
<template>
  <button :type="type" class="action-button" :class="'action-button--' + variant">
    <span><slot /></span><span v-if="arrow" class="action-button__arrow" aria-hidden="true">→</span>
  </button>
</template>
