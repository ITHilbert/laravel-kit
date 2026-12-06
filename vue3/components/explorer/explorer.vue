<script setup lang="ts">
// kit-explorer: Baum (links) und Ordner-Ansicht (rechts) wie im Windows Explorer, mit gemeinsamer Ablage und gemeinsamem Ziehen.
// Ordner öffnen (Klick im Baum, Doppelklick/Enter in der Ansicht) erledigt der Explorer selbst; alle übrigen
// Aktionen der Teile kommen genau einmal als `aktion` heraus.
// Props: knoten, mitDateien, ansicht, menue, standardMenue, v-model:ordner;
// mitWurzel, loeschenBestaetigen, mitAnzahl gehen an beide Teile (mitWurzel wirkt nur im Baum).
import { computed, ref, watch } from 'vue'
import { stelleZustandBereit } from './bedienung'
import { finde, pfadZu, type KitExplorerAktion, type KitExplorerKnoten, type KitMenueEintrag } from './modell'
import KitOrdnerAnsicht from './ordner-ansicht.vue'
import KitTreeView from './tree-view.vue'

defineOptions({ name: 'KitExplorer' })

const props = defineProps<{
  knoten: KitExplorerKnoten[]
  mitDateien?: boolean
  ansicht?: 'liste' | 'kacheln'
  menue?: KitMenueEintrag[]
  standardMenue?: string[]
  ordner?: string
  mitWurzel?: boolean
  loeschenBestaetigen?: boolean
  mitAnzahl?: boolean
}>()
const emit = defineEmits<{
  aktion: [aktion: KitExplorerAktion]
  'update:ordner': [id: string | undefined]
}>()

stelleZustandBereit()

const offenerOrdner = ref<string | undefined>(props.ordner)
const baumAuswahl = ref<string | undefined>(props.ordner)
const baumOffen = ref<string[]>([])
const inhaltAuswahl = ref<string | undefined>(undefined)

const aktuell = computed(() => {
  const k = finde(props.knoten, offenerOrdner.value)
  return k?.typ === 'ordner' ? k : undefined
})

/** Öffnet den Ordner: Ansicht zeigt ihn, der Baum klappt den Weg dorthin auf und wählt ihn aus. */
function oeffneOrdner(id: string | undefined) {
  const pfad = id === undefined ? null : pfadZu(props.knoten, id)
  if (pfad) {
    const fehlend = pfad.slice(0, -1).map((k) => k.id).filter((x) => !baumOffen.value.includes(x))
    if (fehlend.length) baumOffen.value = [...baumOffen.value, ...fehlend]
  }
  baumAuswahl.value = id
  if (offenerOrdner.value === id) return
  offenerOrdner.value = id
  inhaltAuswahl.value = undefined
  emit('update:ordner', id)
}

oeffneOrdner(props.ordner)

watch(
  () => props.ordner,
  (id) => {
    if (id !== offenerOrdner.value) oeffneOrdner(id)
  },
)

// Randfall 3: geöffneter Ordner existiert nach neuen Daten nicht mehr → kein Ordner geöffnet.
watch(
  () => props.knoten,
  () => {
    if (offenerOrdner.value !== undefined && !aktuell.value) oeffneOrdner(undefined)
  },
  { deep: true },
)

/** Auswahl im Baum: Ordner öffnen; bei einer Datei (mitDateien) deren Ordner. */
function baumGewaehlt(id: string | undefined) {
  baumAuswahl.value = id
  if (id === undefined) return
  const pfad = pfadZu(props.knoten, id)
  const k = pfad?.[pfad.length - 1]
  if (!k) return
  if (k.typ === 'ordner') {
    oeffneOrdner(id)
    return
  }
  const eltern = pfad && pfad.length > 1 ? pfad[pfad.length - 2] : undefined
  if (eltern && eltern.id !== offenerOrdner.value) {
    offenerOrdner.value = eltern.id
    emit('update:ordner', eltern.id)
  }
  inhaltAuswahl.value = id
}

function ausInhalt(a: KitExplorerAktion) {
  if (a.aktion === 'oeffnen' && a.knoten.typ === 'ordner') {
    oeffneOrdner(a.knoten.id)
    return
  }
  emit('aktion', a)
}
</script>

<template>
  <div class="kit-explorer">
    <div class="kit-explorer__baum">
      <KitTreeView
        v-model:offen="baumOffen"
        :knoten="props.knoten"
        :mit-dateien="props.mitDateien"
        :menue="props.menue"
        :standard-menue="props.standardMenue"
        :mit-wurzel="props.mitWurzel"
        :loeschen-bestaetigen="props.loeschenBestaetigen"
        :mit-anzahl="props.mitAnzahl"
        :auswahl="baumAuswahl"
        @update:auswahl="baumGewaehlt"
        @aktion="emit('aktion', $event)"
      />
    </div>
    <div class="kit-explorer__inhalt">
      <KitOrdnerAnsicht
        v-if="aktuell"
        v-model:auswahl="inhaltAuswahl"
        :ordner="aktuell"
        :ansicht="props.ansicht"
        :menue="props.menue"
        :standard-menue="props.standardMenue"
        :mit-wurzel="props.mitWurzel"
        :loeschen-bestaetigen="props.loeschenBestaetigen"
        :mit-anzahl="props.mitAnzahl"
        @aktion="ausInhalt"
      />
    </div>
  </div>
</template>
