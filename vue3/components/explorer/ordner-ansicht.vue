<script setup lang="ts">
// kit-ordner-ansicht: Inhalt eines Ordners als Liste (Spalten Name, Geändert, Typ) oder Kacheln mit Vorschaubild.
// Zeigt nur an und meldet Aktionen über `aktion`; der übergebene Ordner bleibt unverändert.
// Props: ordner, ansicht ('liste' | 'kacheln'), menue, standardMenue, v-model:auswahl,
// loeschenBestaetigen (Lösch-Dialog), mitAnzahl (Anzahl der Dokumente an Ordnern); mitWurzel ohne Wirkung.
// Touch: Tippen öffnet (wie Doppelklick), Menü-Knopf je Eintrag und Langdruck öffnen das Kontextmenü.
import { computed, nextTick, ref, watch } from 'vue'
import { useBedienung } from './bedienung'
import { useLangdruck } from './langdruck'
import { anzahlText, dokumentAnzahl, sortiert, zielErlaubt, type KitExplorerAktion, type KitExplorerKnoten, type KitMenueEintrag } from './modell'
import KitExplorerLoeschen from './loeschen-dialog.vue'
import KitExplorerMenue from './menue.vue'
import { SYMBOL_DATEI, SYMBOL_ORDNER } from './symbole'

defineOptions({ name: 'KitOrdnerAnsicht' })

const props = withDefaults(
  defineProps<{
    ordner: KitExplorerKnoten
    ansicht?: 'liste' | 'kacheln'
    menue?: KitMenueEintrag[]
    standardMenue?: string[]
    auswahl?: string
    /** Nur im Baum wirksam; hier angenommen, damit kit-explorer es an beide Teile durchreichen kann. */
    mitWurzel?: boolean
    loeschenBestaetigen?: boolean
    mitAnzahl?: boolean
  }>(),
  { ansicht: 'liste' },
)
const emit = defineEmits<{
  aktion: [aktion: KitExplorerAktion]
  'update:auswahl': [id: string | undefined]
}>()

const wurzel = ref<HTMLElement | null>(null)
const gewaehlt = ref<string | undefined>(props.auswahl)
const eintraege = computed(() => sortiert(props.ordner.kinder))
const kacheln = computed(() => props.ansicht === 'kacheln')

watch(
  () => props.auswahl,
  (id) => {
    gewaehlt.value = id
  },
)

function waehle(id: string | undefined) {
  if (gewaehlt.value === id) return
  gewaehlt.value = id
  emit('update:auswahl', id)
}

// Randfall 3: Auswahl auf einen nicht mehr vorhandenen Eintrag wird leer.
watch(
  eintraege,
  (liste) => {
    if (gewaehlt.value !== undefined && !liste.some((k) => k.id === gewaehlt.value)) waehle(undefined)
  },
)

const fokusId = computed(() => (eintraege.value.some((k) => k.id === gewaehlt.value) ? gewaehlt.value : eintraege.value[0]?.id))
const ausgewaehlt = computed(() => eintraege.value.find((k) => k.id === gewaehlt.value))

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
  // Ausgewählter Ordner ist das Ziel; bei einer Datei oder ohne Auswahl der angezeigte Ordner.
  einfuegeZiel: (k) => (k?.typ === 'ordner' ? k : props.ordner),
  fokussiere: (k) => void fokussiere(k),
  loeschenBestaetigen: () => !!props.loeschenBestaetigen,
  vorhanden: (id) => eintraege.value.some((k) => k.id === id),
})
const lang = useLangdruck()
const { bearbeitet, neuerName, feldRef, feldEingabe, feldTaste, umbenennenBeenden, menueOffen, menueX, menueY, menuePunkte } = b

function knotenVon(ziel: EventTarget | null): KitExplorerKnoten | undefined {
  const el = ziel instanceof Element ? ziel.closest<HTMLElement>('[data-kit-id]') : null
  if (!el || !wurzel.value?.contains(el)) return undefined
  return eintraege.value.find((k) => k.id === el.dataset.kitId)
}

function gehe(k: KitExplorerKnoten | undefined) {
  if (!k) return
  waehle(k.id)
  void fokussiere(k)
}

function oeffnen(k: KitExplorerKnoten) {
  emit('aktion', { aktion: 'oeffnen', knoten: k })
}

function taste(e: KeyboardEvent) {
  const k = knotenVon(e.target) ?? ausgewaehlt.value
  if (b.kuerzel(e, k)) {
    e.preventDefault()
    return
  }
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const liste = eintraege.value
  const i = k ? liste.indexOf(k) : -1
  const aktionen: Record<string, () => void> = {
    ArrowDown: () => gehe(liste[i + 1] ?? (i < 0 ? liste[0] : undefined)),
    ArrowRight: () => gehe(liste[i + 1] ?? (i < 0 ? liste[0] : undefined)),
    ArrowUp: () => gehe(liste[i - 1]),
    ArrowLeft: () => gehe(liste[i - 1]),
    Home: () => gehe(liste[0]),
    End: () => gehe(liste[liste.length - 1]),
    Enter: () => (k ? oeffnen(k) : undefined),
  }
  const aktion = aktionen[e.key]
  if (!aktion) return
  e.preventDefault()
  aktion()
}

/** Maus: Auswahl. Touch: Auswahl und öffnen wie beim Doppelklick (nicht nach einem Langdruck). */
function klick(e: MouseEvent, k: KitExplorerKnoten) {
  waehle(k.id)
  ;(e.currentTarget as HTMLElement).focus()
  if (lang.istTippen(e)) oeffnen(k)
}

/** Anzahl der Dokumente eines Eintrags (mitAnzahl, nur Ordner). */
const dokumente = (k: KitExplorerKnoten) => (props.mitAnzahl ? dokumentAnzahl(k) : undefined)

/** Menü eines Eintrags an einer Position (Menü-Knopf, Langdruck): wählt ihn aus, öffnet ihn nicht. */
function menueAn(k: KitExplorerKnoten, x: number, y: number) {
  const el = element(k.id)
  if (!el) return
  waehle(k.id)
  el.focus()
  b.menueOeffnenAn(x, y, k, el)
}

function knopfKlick(e: MouseEvent, k: KitExplorerKnoten) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  menueAn(k, r.left, r.bottom)
}

function flaecheMenueAn(x: number, y: number) {
  if (!wurzel.value) return
  waehle(undefined)
  wurzel.value.focus()
  b.menueOeffnenAn(x, y, props.ordner, wurzel.value, true)
}

/** pointerdown: Langdruck auf einem Eintrag oder auf der freien Fläche. */
function zeigerStart(e: PointerEvent) {
  if (e.target instanceof HTMLInputElement) return lang.start(e, undefined)
  const k = knotenVon(e.target)
  lang.start(e, k ? (x, y) => menueAn(k, x, y) : flaecheMenueAn)
}

/** Klick auf die freie Fläche hebt die Auswahl auf. */
function flaecheKlick(e: MouseEvent) {
  if (!knotenVon(e.target) && !(e.target instanceof HTMLInputElement)) waehle(undefined)
}

function rechtsklick(e: MouseEvent, k: KitExplorerKnoten) {
  if (lang.kontextmenueErledigt()) {
    e.preventDefault()
    return
  }
  waehle(k.id)
  const el = e.currentTarget as HTMLElement
  el.focus()
  b.menueOeffnen(e, k, el)
}

function flaecheRechtsklick(e: MouseEvent) {
  e.preventDefault()
  if (lang.kontextmenueErledigt()) return
  flaecheMenueAn(e.clientX, e.clientY)
}

/** Ablegen auf der freien Fläche: in den angezeigten Ordner, außer der Eintrag liegt schon darin. */
function flaecheZiehen(e: DragEvent, ablegen: boolean) {
  const quelle = b.gezogen.value
  if (!quelle || eintraege.value.some((k) => k.id === quelle.id) || !zielErlaubt(quelle, props.ordner)) return
  if (ablegen) b.ablegen(e, props.ordner)
  else b.ziehUeber(e, props.ordner, false)
}
</script>

<template>
  <div
    ref="wurzel"
    class="kit-ordner-ansicht"
    :class="{ 'kit-ordner-ansicht--kacheln': kacheln }"
    tabindex="-1"
    @keydown="taste"
    @click="flaecheKlick"
    @contextmenu="flaecheRechtsklick"
    @pointerdown="zeigerStart"
    @pointermove="lang.bewegt"
    @pointerup="lang.ende"
    @pointercancel="lang.ende"
    @dragenter="flaecheZiehen($event, false)"
    @dragover="flaecheZiehen($event, false)"
    @drop="flaecheZiehen($event, true)"
  >
    <div v-if="!kacheln && eintraege.length" class="kit-ordner-ansicht__kopf" aria-hidden="true">
      <span class="kit-ordner-ansicht__spalte">Name</span>
      <span class="kit-ordner-ansicht__spalte">Geändert am</span>
      <span class="kit-ordner-ansicht__spalte">Typ</span>
    </div>
    <div v-if="eintraege.length" class="kit-ordner-ansicht__liste" role="listbox" :aria-label="props.ordner.name">
      <div
        v-for="k in eintraege"
        :key="k.id"
        class="kit-ordner-ansicht__eintrag"
        :class="{
          'is-active': k.id === gewaehlt,
          'is-cut': b.istAusgeschnitten(k),
          'is-drop': k.id === b.dropId.value,
        }"
        role="option"
        :data-kit-id="k.id"
        :aria-selected="k.id === gewaehlt"
        :tabindex="k.id === fokusId ? 0 : -1"
        :draggable="bearbeitet?.id !== k.id"
        @click.stop="klick($event, k)"
        @dblclick.stop="oeffnen(k)"
        @contextmenu.stop="rechtsklick($event, k)"
        @dragstart.stop="b.ziehStart($event, k)"
        @dragenter.stop="b.ziehUeber($event, k)"
        @dragover.stop="b.ziehUeber($event, k)"
        @dragleave.stop="b.ziehVerlassen($event, k)"
        @drop.stop="b.ablegen($event, k)"
        @dragend.stop="b.ziehEnde()"
      >
        <img v-if="k.bild" class="kit-ordner-ansicht__bild" :src="k.bild" :alt="k.name" loading="lazy" draggable="false" />
        <span v-else class="kit-ordner-ansicht__symbol" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="1em" height="1em" focusable="false">
            <path :d="k.typ === 'ordner' ? SYMBOL_ORDNER : SYMBOL_DATEI" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" />
          </svg>
        </span>
        <input
          v-if="bearbeitet?.id === k.id"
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
        <span v-else class="kit-ordner-ansicht__name">{{ k.name }}</span>
        <span v-if="dokumente(k) !== undefined" class="kit-ordner-ansicht__anzahl" role="img" :aria-label="anzahlText(dokumente(k)!)">{{ dokumente(k) }}</span>
        <span class="kit-ordner-ansicht__geaendert">{{ k.geaendert }}</span>
        <span class="kit-ordner-ansicht__art">{{ k.art ?? (k.typ === 'ordner' ? 'Dateiordner' : '') }}</span>
        <button
          type="button"
          class="kit-explorer__menue-knopf"
          tabindex="-1"
          aria-haspopup="menu"
          :aria-label="`Aktionen für ${k.name}`"
          @pointerdown.stop
          @click.stop="knopfKlick($event, k)"
          @dblclick.stop
        >
          <span aria-hidden="true">⋮</span>
        </button>
      </div>
    </div>
    <p v-else class="kit-ordner-ansicht__leer">Dieser Ordner ist leer.</p>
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
