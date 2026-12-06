<script setup lang="ts">
// kit-tree-view: Ordnerbaum wie im Windows Explorer (ARIA tree, flache Liste von treeitems mit aria-level).
// Zeigt nur an und meldet Aktionen über `aktion`; die übergebenen Knoten bleiben unverändert.
// Props: knoten (Wurzeln), mitDateien, menue, standardMenue, v-model:auswahl, v-model:offen.
import { computed, nextTick, ref, watch } from 'vue'
import { useBedienung } from './bedienung'
import { alleIds, pfadZu, sortiert, type KitExplorerAktion, type KitExplorerKnoten, type KitMenueEintrag } from './explorer'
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
}

const wurzel = ref<HTMLElement | null>(null)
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
      aus.push({ knoten: k, ebene, eltern, aufklappbar, offen: istOffen, position: i + 1, anzahl: kinder.length })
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
})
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
  waehle(z.knoten.id)
  const el = e.currentTarget as HTMLElement
  el.focus()
  b.menueOeffnen(e, z.knoten, el)
}
</script>

<template>
  <div ref="wurzel" class="kit-tree-view" role="tree" aria-label="Ordner" @keydown="taste">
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
    </div>
    <KitExplorerMenue
      :offen="menueOffen"
      :x="menueX"
      :y="menueY"
      :punkte="menuePunkte"
      @waehle="b.menueWaehlen"
      @schliessen="b.menueSchliessen"
    />
  </div>
</template>
