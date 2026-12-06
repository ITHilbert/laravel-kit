<script setup lang="ts">
// kit-tree-view: Ordnerbaum wie im Windows Explorer (ARIA tree, flache Liste von treeitems mit aria-level).
// Zeigt nur an und meldet Aktionen über `aktion`; die übergebenen Knoten bleiben unverändert.
// Props: knoten (Wurzeln), mitDateien, menue, standardMenue, v-model:auswahl, v-model:offen,
// mitWurzel (freie Fläche = oberste Ebene), loeschenBestaetigen (Lösch-Dialog), mitAnzahl (Anzahl der Dokumente).
// Touch: Menü-Knopf je Eintrag und Langdruck öffnen das Kontextmenü.
import { computed, nextTick, ref, watch } from 'vue'
import { useBedienung } from './bedienung'
import { useLangdruck } from './langdruck'
import {
  alleIds, anzahlText, dokumentAnzahl, KIT_EXPLORER_WURZEL_ID, pfadZu, sortiert, wurzelKnoten,
  type KitExplorerAktion, type KitExplorerKnoten, type KitMenueEintrag,
} from './modell'
import KitExplorerLoeschen from './loeschen-dialog.vue'
import KitExplorerMenue from './menue.vue'
import { SYMBOL_DATEI, SYMBOL_ORDNER, SYMBOL_PFEIL } from './symbole'

defineOptions({ name: 'KitTreeView' })

const props = defineProps<{
  knoten: KitExplorerKnoten[]
  mitDateien?: boolean
  menue?: KitMenueEintrag[]
  standardMenue?: string[]
  auswahl?: string
  offen?: string[]
  mitWurzel?: boolean
  loeschenBestaetigen?: boolean
  mitAnzahl?: boolean
}>()
const emit = defineEmits<{
  aktion: [aktion: KitExplorerAktion]
  'update:auswahl': [id: string | undefined]
  'update:offen': [ids: string[]]
}>()

interface Zeile {
  knoten: KitExplorerKnoten
  ebene: number
  eltern: KitExplorerKnoten | null
  aufklappbar: boolean
  offen: boolean
  position: number
  anzahl: number
  /** Anzahl der Dokumente (mitAnzahl), sonst undefined. */
  dokumente: number | undefined
}

const wurzel = ref<HTMLElement | null>(null)
const flaeche = ref<HTMLElement | null>(null)
/** Gedachter Ordner der obersten Ebene (mitWurzel). */
const wurzelOrdner = computed(() => wurzelKnoten(props.knoten))
const gewaehlt = ref<string | undefined>(props.auswahl)
const aufgeklappt = ref<string[]>([...(props.offen ?? [])])

watch(
  () => props.auswahl,
  (id) => {
    gewaehlt.value = id
  },
)
watch(
  () => props.offen,
  (ids) => {
    aufgeklappt.value = [...(ids ?? [])]
  },
)

const sichtbar = (liste: KitExplorerKnoten[] | undefined) => sortiert(liste).filter((k) => props.mitDateien || k.typ === 'ordner')

const zeilen = computed<Zeile[]>(() => {
  const offen = new Set(aufgeklappt.value)
  const aus: Zeile[] = []
  const sammle = (liste: KitExplorerKnoten[] | undefined, ebene: number, eltern: KitExplorerKnoten | null) => {
    const kinder = sichtbar(liste)
    kinder.forEach((k, i) => {
      const aufklappbar = k.typ === 'ordner' && sichtbar(k.kinder).length > 0
      const istOffen = aufklappbar && offen.has(k.id)
      const dokumente = props.mitAnzahl ? dokumentAnzahl(k) : undefined
      aus.push({ knoten: k, ebene, eltern, aufklappbar, offen: istOffen, position: i + 1, anzahl: kinder.length, dokumente })
      if (istOffen) sammle(k.kinder, ebene + 1, k)
    })
  }
  sammle(props.knoten, 1, null)
  return aus
})

/** Eintrag mit tabindex 0 (roving tabindex): der ausgewählte, sonst der erste. */
const fokusId = computed(() => {
  const liste = zeilen.value
  return liste.some((z) => z.knoten.id === gewaehlt.value) ? gewaehlt.value : liste[0]?.knoten.id
})

function waehle(id: string | undefined) {
  if (gewaehlt.value === id) return
  gewaehlt.value = id
  emit('update:auswahl', id)
}

function setzeOffen(ids: string[]) {
  aufgeklappt.value = ids
  emit('update:offen', [...ids])
}

function umschalten(z: Zeile) {
  if (!z.aufklappbar) return
  if (!z.offen) {
    setzeOffen([...aufgeklappt.value, z.knoten.id])
    return
  }
  setzeOffen(aufgeklappt.value.filter((id) => id !== z.knoten.id))
  // Ausgewählter Eintrag verschwindet im zugeklappten Ordner → der Ordner wird ausgewählt (wie im Explorer).
  if (gewaehlt.value && gewaehlt.value !== z.knoten.id && pfadZu(z.knoten.kinder ?? [], gewaehlt.value)) waehle(z.knoten.id)
}

function element(id: string): HTMLElement | undefined {
  return Array.from(wurzel.value?.querySelectorAll<HTMLElement>('[data-kit-id]') ?? []).find((el) => el.dataset.kitId === id)
}

async function fokussiere(k: KitExplorerKnoten) {
  await nextTick()
  element(k.id)?.focus()
}

const b = useBedienung({
  melde: (a) => emit('aktion', a),
  menue: () => props.menue,
  standardMenue: () => props.standardMenue,
  einfuegeZiel: (k) => (k?.typ === 'ordner' ? k : undefined),
  fokussiere: (k) => void fokussiere(k),
  loeschenBestaetigen: () => !!props.loeschenBestaetigen,
  vorhanden: (id) => alleIds(props.knoten).has(id),
})
const lang = useLangdruck()
const { bearbeitet, neuerName, feldRef, feldEingabe, feldTaste, umbenennenBeenden, menueOffen, menueX, menueY, menuePunkte } = b

// Randfall 3: neue Daten → Auswahl und aufgeklappte Ordner bleiben, soweit ihre ids noch existieren.
watch(
  () => props.knoten,
  (liste) => {
    const ids = alleIds(liste)
    if (gewaehlt.value !== undefined && !ids.has(gewaehlt.value)) waehle(undefined)
    const bleibt = aufgeklappt.value.filter((id) => ids.has(id))
    if (bleibt.length !== aufgeklappt.value.length) setzeOffen(bleibt)
  },
  { deep: true },
)

function zeileVon(ziel: EventTarget | null): Zeile | undefined {
  const el = ziel instanceof Element ? ziel.closest<HTMLElement>('[data-kit-id]') : null
  if (!el || !wurzel.value?.contains(el)) return undefined
  return zeilen.value.find((z) => z.knoten.id === el.dataset.kitId)
}

function gehe(z: Zeile | undefined) {
  if (!z) return
  waehle(z.knoten.id)
  void fokussiere(z.knoten)
}

function taste(e: KeyboardEvent) {
  const z = zeileVon(e.target)
  if (!z) return
  if (b.kuerzel(e, z.knoten)) {
    e.preventDefault()
    return
  }
  const liste = zeilen.value
  const i = liste.indexOf(z)
  const aktionen: Record<string, () => void> = {
    ArrowDown: () => gehe(liste[i + 1]),
    ArrowUp: () => gehe(liste[i - 1]),
    Home: () => gehe(liste[0]),
    End: () => gehe(liste[liste.length - 1]),
    ArrowRight: () => (z.aufklappbar && !z.offen ? umschalten(z) : z.offen ? gehe(liste[i + 1]) : undefined),
    ArrowLeft: () => (z.offen ? umschalten(z) : gehe(liste.find((x) => x.knoten === z.eltern))),
    Enter: () => (z.aufklappbar ? umschalten(z) : waehle(z.knoten.id)),
  }
  const aktion = aktionen[e.key]
  if (!aktion || e.altKey || e.ctrlKey || e.metaKey) return
  e.preventDefault()
  aktion()
}

function klick(e: MouseEvent, z: Zeile) {
  waehle(z.knoten.id)
  ;(e.currentTarget as HTMLElement).focus()
}

function rechtsklick(e: MouseEvent, z: Zeile) {
  if (lang.kontextmenueErledigt()) {
    e.preventDefault()
    return
  }
  waehle(z.knoten.id)
  const el = e.currentTarget as HTMLElement
  el.focus()
  b.menueOeffnen(e, z.knoten, el)
}

/** Menü eines Eintrags an einer Position (Menü-Knopf, Langdruck): wählt ihn aus, ohne auf- oder zuzuklappen. */
function menueAn(z: Zeile, x: number, y: number) {
  const el = element(z.knoten.id)
  if (!el) return
  waehle(z.knoten.id)
  el.focus()
  b.menueOeffnenAn(x, y, z.knoten, el)
}

function knopfKlick(e: MouseEvent, z: Zeile) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  menueAn(z, r.left, r.bottom)
}

/** Menü der freien Fläche (oberste Ebene): Neuer Ordner, Einfügen. */
function wurzelMenueAn(x: number, y: number) {
  const el = (fokusId.value !== undefined ? element(fokusId.value) : undefined) ?? flaeche.value
  if (el) b.menueOeffnenAn(x, y, wurzelOrdner.value, el, true)
}

function wurzelRechtsklick(e: MouseEvent) {
  e.preventDefault()
  if (lang.kontextmenueErledigt()) return
  wurzelMenueAn(e.clientX, e.clientY)
}

/** pointerdown: Langdruck auf einem Eintrag oder (mitWurzel) auf der freien Fläche. */
function zeigerStart(e: PointerEvent) {
  const ziel = e.target
  if (ziel instanceof HTMLInputElement) return lang.start(e, undefined)
  const z = zeileVon(ziel)
  if (z) return lang.start(e, (x, y) => menueAn(z, x, y))
  const aufFlaeche = props.mitWurzel && ziel instanceof Node && !!flaeche.value?.contains(ziel)
  lang.start(e, aufFlaeche ? wurzelMenueAn : undefined)
}
</script>

<template>
  <div
    ref="wurzel"
    class="kit-tree-view"
    role="tree"
    aria-label="Ordner"
    @keydown="taste"
    @pointerdown="zeigerStart"
    @pointermove="lang.bewegt"
    @pointerup="lang.ende"
    @pointercancel="lang.ende"
  >
    <div
      v-for="z in zeilen"
      :key="z.knoten.id"
      class="kit-tree-view__eintrag"
      :class="{
        'is-active': z.knoten.id === gewaehlt,
        'is-open': z.offen,
        'is-cut': b.istAusgeschnitten(z.knoten),
        'is-drop': z.knoten.id === b.dropId.value,
      }"
      role="treeitem"
      :data-kit-id="z.knoten.id"
      :aria-level="z.ebene"
      :aria-setsize="z.anzahl"
      :aria-posinset="z.position"
      :aria-expanded="z.aufklappbar ? z.offen : undefined"
      :aria-selected="z.knoten.id === gewaehlt"
      :tabindex="z.knoten.id === fokusId ? 0 : -1"
      :draggable="bearbeitet?.id !== z.knoten.id"
      :style="{ '--kit-tree-ebene': z.ebene - 1 }"
      @click="klick($event, z)"
      @dblclick="umschalten(z)"
      @contextmenu.stop="rechtsklick($event, z)"
      @dragstart.stop="b.ziehStart($event, z.knoten)"
      @dragenter.stop="b.ziehUeber($event, z.knoten)"
      @dragover.stop="b.ziehUeber($event, z.knoten)"
      @dragleave.stop="b.ziehVerlassen($event, z.knoten)"
      @drop.stop="b.ablegen($event, z.knoten)"
      @dragend.stop="b.ziehEnde()"
    >
      <span class="kit-tree-view__pfeil" aria-hidden="true" @click.stop="umschalten(z)" @dblclick.stop>
        <svg v-if="z.aufklappbar" viewBox="0 0 16 16" width="1em" height="1em" focusable="false">
          <path :d="SYMBOL_PFEIL" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      <span class="kit-tree-view__symbol" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="1em" height="1em" focusable="false">
          <path :d="z.knoten.typ === 'ordner' ? SYMBOL_ORDNER : SYMBOL_DATEI" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" />
        </svg>
      </span>
      <input
        v-if="bearbeitet?.id === z.knoten.id"
        :ref="feldRef"
        class="kit-explorer__umbenennen"
        type="text"
        aria-label="Neuer Name"
        :value="neuerName"
        @input="feldEingabe"
        @keydown="feldTaste"
        @blur="umbenennenBeenden(true)"
        @click.stop
        @dblclick.stop
      />
      <span v-else class="kit-tree-view__name">{{ z.knoten.name }}</span>
      <span v-if="z.dokumente !== undefined" class="kit-tree-view__anzahl" role="img" :aria-label="anzahlText(z.dokumente)">{{ z.dokumente }}</span>
      <button
        type="button"
        class="kit-explorer__menue-knopf"
        tabindex="-1"
        aria-haspopup="menu"
        :aria-label="`Aktionen für ${z.knoten.name}`"
        @pointerdown.stop
        @click.stop="knopfKlick($event, z)"
        @dblclick.stop
      >
        <span aria-hidden="true">⋮</span>
      </button>
    </div>
    <div
      v-if="props.mitWurzel"
      ref="flaeche"
      class="kit-tree-view__wurzel"
      :class="{ 'is-drop': b.dropId.value === KIT_EXPLORER_WURZEL_ID }"
      @contextmenu.stop="wurzelRechtsklick"
      @dragenter.stop="b.ziehUeber($event, wurzelOrdner)"
      @dragover.stop="b.ziehUeber($event, wurzelOrdner)"
      @dragleave.stop="b.ziehVerlassen($event, wurzelOrdner)"
      @drop.stop="b.ablegen($event, wurzelOrdner)"
    ></div>
    <KitExplorerMenue
      :offen="menueOffen"
      :x="menueX"
      :y="menueY"
      :punkte="menuePunkte"
      @waehle="b.menueWaehlen"
      @schliessen="b.menueSchliessen"
    />
    <KitExplorerLoeschen
      v-if="props.loeschenBestaetigen"
      :knoten="b.zuLoeschen.value"
      @loeschen="b.loeschenBestaetigt"
      @abbrechen="b.loeschenAbbrechen"
    />
  </div>
</template>
