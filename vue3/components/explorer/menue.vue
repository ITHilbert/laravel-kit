<script setup lang="ts">
// Kontextmenü des Explorers (intern, kein eigener Tag): liegt per Teleport am body, an der Mausposition.
// Tastatur: Pfeil hoch/runter, Pos1/Ende, Enter/Leertaste wählen; Escape, Tab und Klick außerhalb schließen.
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { MenuePunkt } from './bedienung'

defineOptions({ name: 'KitExplorerMenue' })

const props = defineProps<{
  offen: boolean
  x: number
  y: number
  punkte: MenuePunkt[]
}>()
const emit = defineEmits<{ waehle: [punkt: MenuePunkt]; schliessen: [fokusZurueck: boolean] }>()

const wurzel = ref<HTMLElement | null>(null)
const links = ref(0)
const oben = ref(0)

const eintraege = () => Array.from(wurzel.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
const aktive = () => eintraege().filter((el) => el.getAttribute('aria-disabled') !== 'true')

function fokus(schritt: number | 'erster' | 'letzter') {
  const liste = aktive()
  if (!liste.length) return
  if (schritt === 'erster') return liste[0].focus()
  if (schritt === 'letzter') return liste[liste.length - 1].focus()
  const jetzt = liste.indexOf(document.activeElement as HTMLElement)
  liste[(jetzt + schritt + liste.length) % liste.length].focus()
}

function taste(e: KeyboardEvent) {
  const aktionen: Record<string, () => void> = {
    ArrowDown: () => fokus(1),
    ArrowUp: () => fokus(-1),
    Home: () => fokus('erster'),
    End: () => fokus('letzter'),
    Escape: () => emit('schliessen', true),
    Tab: () => emit('schliessen', true),
  }
  const aktion = aktionen[e.key]
  if (!aktion) return
  e.preventDefault()
  e.stopPropagation()
  aktion()
}

function eintragTaste(e: KeyboardEvent, p: MenuePunkt) {
  if (e.key !== 'Enter' && e.key !== ' ') return
  e.preventDefault()
  e.stopPropagation()
  emit('waehle', p)
}

function dokumentTaste(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('schliessen', true)
}

function dokumentMaus(e: MouseEvent) {
  if (wurzel.value && e.target instanceof Node && wurzel.value.contains(e.target)) return
  emit('schliessen', false)
}

function lauschen(an: boolean) {
  if (an) {
    document.addEventListener('keydown', dokumentTaste)
    document.addEventListener('mousedown', dokumentMaus, true)
    window.addEventListener('blur', schliessenOhneFokus)
    window.addEventListener('resize', schliessenOhneFokus)
    return
  }
  document.removeEventListener('keydown', dokumentTaste)
  document.removeEventListener('mousedown', dokumentMaus, true)
  window.removeEventListener('blur', schliessenOhneFokus)
  window.removeEventListener('resize', schliessenOhneFokus)
}

function schliessenOhneFokus() {
  emit('schliessen', false)
}

watch(
  () => [props.offen, props.x, props.y] as const,
  async ([offen]) => {
    lauschen(false)
    if (!offen) return
    links.value = props.x
    oben.value = props.y
    lauschen(true)
    await nextTick()
    const el = wurzel.value
    if (!el) return
    // Im Fenster halten: über den Rand ragende Menüs nach links bzw. oben verschieben.
    const r = el.getBoundingClientRect()
    if (r.right > window.innerWidth) links.value = Math.max(0, window.innerWidth - r.width)
    if (r.bottom > window.innerHeight) oben.value = Math.max(0, window.innerHeight - r.height)
    fokus('erster')
  },
  { immediate: true },
)

onBeforeUnmount(() => lauschen(false))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.offen"
      ref="wurzel"
      class="kit-explorer-menue"
      role="menu"
      aria-label="Kontextmenü"
      :style="{ left: `${links}px`, top: `${oben}px` }"
      @keydown="taste"
      @contextmenu.prevent
    >
      <div
        v-for="p in props.punkte"
        :key="(p.eigen ? 'eigen:' : '') + p.id"
        class="kit-explorer-menue__eintrag"
        :class="{ disabled: p.disabled }"
        role="menuitem"
        tabindex="-1"
        :aria-disabled="p.disabled ? 'true' : undefined"
        @click="emit('waehle', p)"
        @keydown="eintragTaste($event, p)"
      >
        {{ p.text }}
      </div>
    </div>
  </Teleport>
</template>
