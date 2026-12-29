<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { getPizza, pizzas, type PizzaId } from '../pizza/catalog'

const props = defineProps<{ modelValue: PizzaId; label: string; active?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: PizzaId]; activate: [] }>()
const root = ref<HTMLElement|null>(null)
const trigger = ref<HTMLButtonElement|null>(null)
const list = ref<HTMLElement|null>(null)
const open = ref(false)
const highlighted = ref(0)
const above = ref(false)
const availableHeight = ref(240)
const listId = useId() + '-options'
const selectedIndex = computed(() => pizzas.findIndex(pizza => pizza.id === props.modelValue))
let typed = ''
let typeTimer: ReturnType<typeof setTimeout>|undefined

function positionMenu() {
  const rect = trigger.value?.getBoundingClientRect()
  if (!rect || !open.value) return
  const bottom = window.innerHeight - rect.bottom - 16
  const top = rect.top - 16
  const desired = pizzas.length * 40 + 12
  above.value = bottom < desired && top > bottom
  availableHeight.value = Math.max(0, Math.min(240, above.value ? top : bottom))
}
function showMenu() {
  highlighted.value = Math.max(0, selectedIndex.value)
  open.value = true
  emit('activate')
  positionMenu()
}
function closeMenu() {
  open.value = false
  typed = ''
  clearTimeout(typeTimer)
}
function select(index: number) {
  const pizza = pizzas[index]
  if (!pizza) return
  emit('activate')
  emit('update:modelValue', pizza.id)
  closeMenu()
  trigger.value?.focus({ preventScroll: true })
}
function handleKey(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowUp':
      event.preventDefault()
      if (!open.value) showMenu()
      else highlighted.value = (highlighted.value + (event.key === 'ArrowDown' ? 1 : -1) + pizzas.length) % pizzas.length
      break
    case 'Home':
    case 'End':
      event.preventDefault()
      if (!open.value) showMenu()
      highlighted.value = event.key === 'Home' ? 0 : pizzas.length - 1
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (open.value) select(highlighted.value)
      else showMenu()
      break
    case 'Escape':
      if (open.value) {
        event.preventDefault()
        event.stopPropagation()
        closeMenu()
      }
      break
    case 'Tab':
      closeMenu()
      break
    default:
      if (event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey) {
        event.preventDefault()
        if (!open.value) showMenu()
        typed += event.key.toLocaleLowerCase('es')
        clearTimeout(typeTimer)
        typeTimer = setTimeout(() => { typed = '' }, 600)
        const match = pizzas.findIndex(pizza => pizza.name.toLocaleLowerCase('es').startsWith(typed))
        if (match >= 0) highlighted.value = match
      }
  }
}
function outside(event: PointerEvent) {
  if (event.target instanceof Node && !root.value?.contains(event.target)) closeMenu()
}
watch([open, highlighted], async () => {
  if (!open.value) return
  await nextTick()
  const item = list.value?.children[highlighted.value] as HTMLElement|undefined
  if (item && list.value) {
    const menu = list.value
    if (item.offsetTop < menu.scrollTop) menu.scrollTop = item.offsetTop
    else if (item.offsetTop + item.offsetHeight > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = item.offsetTop + item.offsetHeight - menu.clientHeight
  }
})
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  window.addEventListener('resize', positionMenu)
  window.addEventListener('scroll', positionMenu, { passive: true })
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', outside)
  window.removeEventListener('resize', positionMenu)
  window.removeEventListener('scroll', positionMenu)
  clearTimeout(typeTimer)
})
</script>

<template>
  <div ref="root" class="pizza-select" :class="{ 'is-open': open }">
    <button
      ref="trigger"
      type="button"
      role="combobox"
      class="pizza-select__trigger"
      :class="{ 'is-active': active }"
      :aria-label="label"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="open ? listId : undefined"
      :aria-activedescendant="open ? listId + '-' + highlighted : undefined"
      @click="open ? closeMenu() : showMenu()"
      @focus="emit('activate')"
      @blur="closeMenu"
      @keydown="handleKey"
    >
      <span class="pizza-select__value">{{ getPizza(modelValue).name }}</span>
      <span class="pizza-select__chevron" aria-hidden="true"></span>
    </button>
    <ul
      v-if="open"
      :id="listId"
      ref="list"
      role="listbox"
      :aria-label="label"
      class="pizza-select__menu"
      :class="{ 'opens-up': above }"
      :style="{ maxHeight: availableHeight + 'px' }"
    >
      <li
        v-for="(pizza, index) in pizzas"
        :id="listId + '-' + index"
        :key="pizza.id"
        role="option"
        :aria-selected="modelValue === pizza.id"
        class="pizza-select__option"
        :class="{ 'is-selected': modelValue === pizza.id, 'is-highlighted': highlighted === index }"
        @pointerenter="highlighted = index"
        @mousedown.prevent
        @click="select(index)"
      >
        <span>{{ pizza.name }}</span>
        <span v-if="modelValue === pizza.id" class="pizza-select__check" aria-hidden="true">✓</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.pizza-select {position:relative;min-width:0;width:100%;font:italic 700 1.1rem/1.2 'Barlow Condensed',sans-serif}
.pizza-select.is-open {z-index:5}
.pizza-select__trigger {
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  width:100%;min-height:44px;padding:8px 14px;
  border:1px solid #af829c80;border-radius:100px;
  background:#4d2343;color:var(--cream);text-align:left;
  transition:border-color .15s,background .15s,box-shadow .15s;
}
.pizza-select__value {min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pizza-select__trigger.is-active {border-color:#d7f627b0;background:#d7f62710}
.pizza-select__trigger:hover,.pizza-select.is-open .pizza-select__trigger {border-color:var(--lime);background:#59304a}
.pizza-select__trigger:focus-visible {outline:2px solid var(--lime);outline-offset:3px}
.pizza-select__chevron {width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg);flex:none;transition:transform .15s}
.pizza-select.is-open .pizza-select__chevron {transform:translateY(2px) rotate(225deg);color:var(--lime)}
.pizza-select__menu {
  position:absolute;z-index:6;top:calc(100% + 6px);left:0;right:0;
  margin:0;padding:5px;list-style:none;border:1px solid #a477a480;border-radius:12px;
  background:#381630;box-shadow:0 12px 28px #170511b8;
  overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#b9d519 transparent;
}
.pizza-select__menu.opens-up {top:auto;bottom:calc(100% + 6px)}
.pizza-select__option {
  display:flex;align-items:center;justify-content:space-between;gap:6px;
  min-height:40px;padding:8px 10px;border-radius:7px;cursor:pointer;color:var(--cream);
}
.pizza-select__option > span:first-child {min-width:0;overflow-wrap:anywhere}
.pizza-select__option.is-highlighted {background:#75466270}
.pizza-select__option.is-selected {background:#d7f62715;color:var(--lime)}
.pizza-select__option.is-selected.is-highlighted {background:#d7f6272c}
.pizza-select__check {font:700 .95rem/1 'DM Sans',sans-serif;flex:none}
@media(max-width:850px) {
  .pizza-select__trigger {padding-inline:11px}
  .pizza-select__option {min-height:44px;padding-inline:8px}
}
@media(prefers-reduced-motion:reduce) {
  .pizza-select__trigger,.pizza-select__chevron {transition:none}
}
</style>
