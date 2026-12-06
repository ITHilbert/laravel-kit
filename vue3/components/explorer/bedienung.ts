// Gemeinsame Bedienung von kit-tree-view und kit-ordner-ansicht: Ablage (Strg+X/C/V), Ziehen, Kontextmenü, Umbenennen, Löschen.
// Ablage und gezogener Eintrag liegen in einem gemeinsamen Zustand: kit-explorer stellt ihn für beide Teile bereit,
// allein genutzte Teile haben je einen eigenen.
import { computed, inject, nextTick, provide, ref, watch, type InjectionKey, type Ref } from 'vue'
import { mitStrg, STANDARD_MENUE, zielErlaubt, type KitExplorerAktion, type KitExplorerKnoten, type KitMenueEintrag } from './modell'

export interface Ablage {
  knoten: KitExplorerKnoten
  modus: 'ausschneiden' | 'kopieren'
}

export interface ExplorerZustand {
  ablage: Ref<Ablage | null>
  gezogen: Ref<KitExplorerKnoten | null>
}

/** Eintrag, wie das Menü ihn anzeigt. */
export interface MenuePunkt {
  id: string
  text: string
  eigen: boolean
  disabled: boolean
}

const SCHLUESSEL: InjectionKey<ExplorerZustand> = Symbol('kit-explorer-zustand')

const neuerZustand = (): ExplorerZustand => ({ ablage: ref(null), gezogen: ref(null) })

/** Für kit-explorer: ein Zustand für Baum und Ordner-Ansicht. */
export function stelleZustandBereit(): ExplorerZustand {
  const zustand = neuerZustand()
  provide(SCHLUESSEL, zustand)
  return zustand
}

export interface BedienungOptionen {
  melde: (a: KitExplorerAktion) => void
  menue: () => KitMenueEintrag[] | undefined
  standardMenue: () => string[] | undefined
  /** Zielordner, wenn auf `knoten` (bzw. ohne Eintrag) eingefügt wird; undefined = kein Ziel. */
  einfuegeZiel: (knoten: KitExplorerKnoten | undefined) => KitExplorerKnoten | undefined
  /** Setzt den Fokus wieder auf den Eintrag (nach dem Umbenennen). */
  fokussiere: (knoten: KitExplorerKnoten) => void
  /** Löschen erst nach Rückfrage im Dialog (`loeschenBestaetigen`). */
  loeschenBestaetigen?: () => boolean
  /** Gibt es den Eintrag mit `id` noch? Fehlt er, schließt der Lösch-Dialog ohne Ereignis (Randfall 7). */
  vorhanden?: (id: string) => boolean
}

const FLAECHE = ['neuer-ordner', 'einfuegen']
const istKopieren = (e: MouseEvent) => mitStrg(e) || e.shiftKey

export function useBedienung(opt: BedienungOptionen) {
  const { ablage, gezogen } = inject(SCHLUESSEL, null) ?? neuerZustand()

  // --- Ablage ---
  const istAusgeschnitten = (k: KitExplorerKnoten) => ablage.value?.modus === 'ausschneiden' && ablage.value.knoten.id === k.id

  function einfuegen(k: KitExplorerKnoten | undefined) {
    const inhalt = ablage.value
    if (!inhalt) return
    const ziel = opt.einfuegeZiel(k)
    if (!zielErlaubt(inhalt.knoten, ziel)) return
    if (inhalt.modus === 'ausschneiden') ablage.value = null
    opt.melde({ aktion: inhalt.modus === 'ausschneiden' ? 'verschieben' : 'kopieren', knoten: inhalt.knoten, ziel })
  }

  // --- Umbenennen ---
  const bearbeitet = ref<KitExplorerKnoten | null>(null)
  const neuerName = ref('')
  let feld: HTMLInputElement | null = null

  function feldRef(el: unknown) {
    feld = el instanceof HTMLInputElement ? el : null
  }

  async function umbenennenStarten(k: KitExplorerKnoten) {
    bearbeitet.value = k
    neuerName.value = k.name
    await nextTick()
    if (!feld) return
    feld.focus()
    const punkt = k.typ === 'datei' ? k.name.lastIndexOf('.') : -1
    feld.setSelectionRange(0, punkt > 0 ? punkt : k.name.length)
  }

  function umbenennenBeenden(uebernehmen: boolean) {
    const k = bearbeitet.value
    if (!k) return
    bearbeitet.value = null
    const name = neuerName.value.trim()
    if (uebernehmen && name !== '' && name !== k.name) opt.melde({ aktion: 'umbenennen', knoten: k, name })
  }

  function feldEingabe(e: Event) {
    neuerName.value = (e.target as HTMLInputElement).value
  }

  /** Tasten im Eingabefeld: Enter übernimmt, Escape bricht ab; nichts erreicht die Tastenkürzel der Liste. */
  function feldTaste(e: KeyboardEvent) {
    e.stopPropagation()
    const k = bearbeitet.value
    if (!k || (e.key !== 'Enter' && e.key !== 'Escape')) return
    e.preventDefault()
    umbenennenBeenden(e.key === 'Enter')
    opt.fokussiere(k)
  }

  // --- Löschen (mit loeschenBestaetigen erst nach dem Dialog) ---
  const zuLoeschen = ref<KitExplorerKnoten | null>(null)

  function loeschen(k: KitExplorerKnoten) {
    if (opt.loeschenBestaetigen?.()) {
      zuLoeschen.value = k
      return
    }
    opt.melde({ aktion: 'loeschen', knoten: k })
  }

  function loeschenBestaetigt() {
    const k = zuLoeschen.value
    if (!k) return
    zuLoeschen.value = null
    opt.melde({ aktion: 'loeschen', knoten: k })
  }

  function loeschenAbbrechen() {
    zuLoeschen.value = null
  }

  watch(
    () => zuLoeschen.value !== null && opt.vorhanden !== undefined && !opt.vorhanden(zuLoeschen.value.id),
    (fehlt) => {
      if (fehlt) loeschenAbbrechen()
    },
  )

  // --- Tastenkürzel ---
  /** F2, Entf, Strg+X/C/V auf `k`; true = behandelt. */
  function kuerzel(e: KeyboardEvent, k: KitExplorerKnoten | undefined): boolean {
    if (e.altKey) return false
    if (e.key === 'F2' && k) {
      void umbenennenStarten(k)
      return true
    }
    if (e.key === 'Delete' && k) {
      loeschen(k)
      return true
    }
    if (!mitStrg(e)) return false
    const taste = e.key.toLowerCase()
    if ((taste === 'x' || taste === 'c') && k) {
      ablage.value = { knoten: k, modus: taste === 'x' ? 'ausschneiden' : 'kopieren' }
      return true
    }
    if (taste === 'v') {
      einfuegen(k)
      return true
    }
    return false
  }

  // --- Kontextmenü ---
  const menueOffen = ref(false)
  const menueKnoten = ref<KitExplorerKnoten | null>(null)
  const menueFlaeche = ref(false)
  const menueX = ref(0)
  const menueY = ref(0)
  let ausloeser: HTMLElement | null = null

  function menueOeffnen(e: MouseEvent, k: KitExplorerKnoten, element: HTMLElement, flaeche = false) {
    e.preventDefault()
    menueOeffnenAn(e.clientX, e.clientY, k, element, flaeche)
  }

  /** Menü an einer Position öffnen (Menü-Knopf, Langdruck); `element` bekommt den Fokus beim Schließen zurück. */
  function menueOeffnenAn(x: number, y: number, k: KitExplorerKnoten, element: HTMLElement, flaeche = false) {
    menueKnoten.value = k
    menueFlaeche.value = flaeche
    menueX.value = x
    menueY.value = y
    ausloeser = element
    menueOffen.value = true
  }

  function menueSchliessen(fokusZurueck: boolean) {
    menueOffen.value = false
    if (fokusZurueck && ausloeser?.isConnected) ausloeser.focus()
    ausloeser = null
  }

  const menuePunkte = computed<MenuePunkt[]>(() => {
    const k = menueKnoten.value
    if (!k) return []
    const ordner = k.typ === 'ordner'
    const ids = [...new Set(opt.standardMenue() ?? STANDARD_MENUE.map((s) => s.id))]
    const standard = ids
      .map((id) => STANDARD_MENUE.find((s) => s.id === id))
      .filter((s): s is (typeof STANDARD_MENUE)[number] => !!s && (!s.nurOrdner || ordner))
      .filter((s) => !menueFlaeche.value || FLAECHE.includes(s.id))
      .map((s) => ({ id: s.id, text: s.text, eigen: false, disabled: s.id === 'einfuegen' && !ablage.value }))
    const eigene = (opt.menue() ?? [])
      .filter((m) => (m.fuer ?? 'alle') === 'alle' || m.fuer === k.typ)
      .map((m) => ({ id: m.id, text: m.text, eigen: true, disabled: false }))
    return [...standard, ...eigene]
  })

  function menueWaehlen(p: MenuePunkt) {
    const k = menueKnoten.value
    if (!k || p.disabled) return
    menueSchliessen(true)
    if (p.eigen) {
      opt.melde({ aktion: p.id, knoten: k })
      return
    }
    switch (p.id) {
      case 'umbenennen':
        void umbenennenStarten(k)
        break
      case 'ausschneiden':
      case 'kopieren':
        ablage.value = { knoten: k, modus: p.id === 'ausschneiden' ? 'ausschneiden' : 'kopieren' }
        break
      case 'einfuegen':
        einfuegen(k)
        break
      case 'loeschen':
        loeschen(k)
        break
      default:
        opt.melde({ aktion: p.id, knoten: k })
    }
  }

  // --- Ziehen ---
  const dropId = ref<string | null>(null)
  watch(gezogen, (neu) => {
    if (!neu) dropId.value = null
  })

  function ziehStart(e: DragEvent, k: KitExplorerKnoten) {
    if (bearbeitet.value) {
      e.preventDefault()
      return
    }
    gezogen.value = k
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'copyMove'
      e.dataTransfer.setData('text/plain', k.name)
    }
  }

  /** dragenter/dragover: erlaubt das Ablegen nur auf gültigen Zielen und markiert sie (`is-drop`). */
  function ziehUeber(e: DragEvent, ziel: KitExplorerKnoten | undefined, markieren = true) {
    const quelle = gezogen.value
    if (!quelle || !zielErlaubt(quelle, ziel)) return
    e.preventDefault()
    if (e.dataTransfer) e.dataTransfer.dropEffect = istKopieren(e) ? 'copy' : 'move'
    if (markieren) dropId.value = ziel.id
  }

  function ziehVerlassen(e: DragEvent, k: KitExplorerKnoten) {
    const aktuell = e.currentTarget as HTMLElement | null
    if (aktuell && e.relatedTarget instanceof Node && aktuell.contains(e.relatedTarget)) return
    if (dropId.value === k.id) dropId.value = null
  }

  function ablegen(e: DragEvent, ziel: KitExplorerKnoten | undefined) {
    const quelle = gezogen.value
    dropId.value = null
    if (!quelle || !zielErlaubt(quelle, ziel)) return
    e.preventDefault()
    gezogen.value = null
    opt.melde({ aktion: istKopieren(e) ? 'kopieren' : 'verschieben', knoten: quelle, ziel })
  }

  function ziehEnde() {
    gezogen.value = null
    dropId.value = null
  }

  return {
    ablage,
    gezogen,
    istAusgeschnitten,
    bearbeitet,
    neuerName,
    feldRef,
    feldEingabe,
    feldTaste,
    umbenennenBeenden,
    kuerzel,
    menueOffen,
    menueX,
    menueY,
    menuePunkte,
    menueOeffnen,
    menueOeffnenAn,
    menueSchliessen,
    menueWaehlen,
    dropId,
    ziehStart,
    ziehUeber,
    ziehVerlassen,
    ablegen,
    ziehEnde,
    zuLoeschen,
    loeschenBestaetigt,
    loeschenAbbrechen,
  }
}
