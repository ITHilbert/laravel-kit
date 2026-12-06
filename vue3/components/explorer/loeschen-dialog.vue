<script setup lang="ts">
// Lösch-Dialog des Explorers (intern, kein eigener Tag; Prop loeschenBestaetigen): kit-dialog mit Rückfrage.
// Fokus beim Öffnen auf „Abbrechen“, danach zurück an das Element, das vorher den Fokus hatte.
// „Löschen“ meldet `loeschen`, „Abbrechen“, Escape und Klick daneben melden `abbrechen`.
import { computed, ref, watch } from 'vue'
import KitDialog from '../dialog/dialog.vue'
import KitDialogTitle from '../dialog/title.vue'
import type { KitExplorerKnoten } from './modell'

defineOptions({ name: 'KitExplorerLoeschen' })

const props = defineProps<{ knoten: KitExplorerKnoten | null }>()
const emit = defineEmits<{ loeschen: []; abbrechen: [] }>()

const abbrechenKnopf = ref<HTMLButtonElement | null>(null)
/** Zuletzt gezeigter Eintrag: Der Text bleibt beim Schließen stehen, bis der Dialog weg ist. */
const gezeigt = ref<KitExplorerKnoten | null>(props.knoten)
let vorher: HTMLElement | null = null

watch(
  () => props.knoten,
  (k) => {
    if (!k) return
    gezeigt.value = k
    vorher = document.activeElement instanceof HTMLElement ? document.activeElement : null
  },
  { immediate: true },
)

const offen = computed({
  get: () => props.knoten !== null,
  set: (wert: boolean) => {
    if (!wert) emit('abbrechen')
  },
})

const text = computed(() => {
  const k = gezeigt.value
  if (!k) return ''
  return k.typ === 'ordner' ? `Ordner „${k.name}“ mit allem Inhalt wirklich löschen?` : `„${k.name}“ wirklich löschen?`
})

function fokusAbbrechen(e: Event) {
  e.preventDefault()
  abbrechenKnopf.value?.focus()
}

function fokusZurueck(e: Event) {
  e.preventDefault()
  if (vorher?.isConnected) vorher.focus()
  vorher = null
}
</script>

<template>
  <KitDialog v-model:open="offen" class="kit-explorer-loeschen" @open-auto-focus="fokusAbbrechen" @close-auto-focus="fokusZurueck">
    <KitDialogTitle>Löschen</KitDialogTitle>
    <p class="kit-explorer-loeschen__text">{{ text }}</p>
    <div class="kit-explorer-loeschen__knoepfe">
      <button ref="abbrechenKnopf" type="button" class="kit-explorer-loeschen__abbrechen" @click="emit('abbrechen')">Abbrechen</button>
      <button type="button" class="kit-explorer-loeschen__loeschen" @click="emit('loeschen')">Löschen</button>
    </div>
  </KitDialog>
</template>
