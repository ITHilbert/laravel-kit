// Gemeinsame Helfer der Explorer-Tests (kein Test; eingebunden von explorer-*.test.ts, Spec explorer).
import { flushPromises } from '@vue/test-utils'
import { vi } from 'vitest'
import { KitExplorer, KitOrdnerAnsicht, KitTreeView, type KitExplorerAktion, type KitExplorerKnoten } from '../../vue3/index'
import { alle, eins, klick, montiere, sichtbar } from './helfer'

export type Teil = 'tree-view' | 'ordner-ansicht'

/** Bricht mit klarer Meldung ab, solange die Exporte in vue3/index.ts fehlen. */
export function exportePruefen() {
  const fehlend = Object.entries({ KitTreeView, KitOrdnerAnsicht, KitExplorer }).filter(([, k]) => !k).map(([n]) => n)
  if (fehlend.length) throw new Error(`Export fehlt in vue3/index.ts: ${fehlend.join(', ')}`)
}

/** Mountet ein Template mit dem Plugin KitVue3 (Tags kit-tree-view, kit-ordner-ansicht, kit-explorer). */
export function montiereExplorer(template: string, setup: () => Record<string, unknown>) {
  exportePruefen()
  return montiere(template, setup)
}

/** Beispielbaum (jedes Mal frisch, damit kein Test Daten des anderen sieht). */
export function beispielBaum(): KitExplorerKnoten[] {
  return [
    { id: 'rechnungen', name: 'Rechnungen', typ: 'ordner', kinder: [] },
    {
      id: 'angebote',
      name: 'Angebote',
      typ: 'ordner',
      kinder: [
        { id: 'a-pdf', name: 'a.pdf', typ: 'datei' },
        {
          id: '2019',
          name: '2019',
          typ: 'ordner',
          kinder: [
            { id: 'b-pdf', name: 'b.pdf', typ: 'datei', geaendert: '09.08.2019 12:29', art: 'PDF-Dokument' },
            { id: 'alt', name: 'Alt', typ: 'ordner', kinder: [] },
          ],
        },
        { id: '2018', name: '2018', typ: 'ordner', kinder: [] },
      ],
    },
  ]
}

/** Sammelt die `aktion`-Ereignisse; `kurz()` macht sie per id vergleichbar. */
export function protokoll() {
  const liste: KitExplorerAktion[] = []
  return { liste, log: (a: KitExplorerAktion) => liste.push(a) }
}

export function kurz(liste: KitExplorerAktion[]) {
  return liste.map((a) => ({
    aktion: a.aktion,
    knoten: a.knoten?.id,
    ...(a.ziel !== undefined ? { ziel: a.ziel?.id } : {}),
    ...(a.name !== undefined ? { name: a.name } : {}),
  }))
}

/** Eintrag eines Teils über den angezeigten Namen (optional innerhalb eines Bereichs). */
export function eintrag(teil: Teil, name: string, bereich: ParentNode = document): HTMLElement {
  const n = Array.from(bereich.querySelectorAll<HTMLElement>(`.kit-${teil}__name`)).find((el) => el.textContent?.trim() === name)
  const e = n?.closest<HTMLElement>(`.kit-${teil}__eintrag`)
  if (!e) throw new Error(`Eintrag „${name}“ (${teil}) nicht gefunden`)
  return e
}

/** Innerstes Element zum Auslösen von Maus-Ereignissen (Name), damit sie zu jedem Handler hochblasen. */
const ziel = (e: HTMLElement): HTMLElement => e.querySelector<HTMLElement>('[class*="__name"]') ?? e

/** Sichtbare Namen in DOM-Reihenfolge. */
export const namen = (teil: Teil, bereich: ParentNode = document) =>
  Array.from(bereich.querySelectorAll<HTMLElement>(`.kit-${teil}__name`)).filter(sichtbar).map((n) => n.textContent?.trim())

export const anklicken = (e: HTMLElement) => klick(ziel(e))

export async function doppelklick(e: HTMLElement) {
  await klick(ziel(e))
  ziel(e).dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, button: 0, detail: 2 }))
  await flushPromises()
}

type Mods = { ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean }

/** Taste auf dem fokussierten Eintrag (bzw. Element). */
export async function druecke(el: HTMLElement, key: string, mods: Mods = {}) {
  el.focus()
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...mods }))
  await flushPromises()
}

const menueSichtbar = () => sichtbar(eins('.kit-explorer-menue'))

/** Rechtsklick; wartet, bis das Menü offen ist. `aufFlaeche` = Ereignis direkt am Element (freie Fläche). */
export async function rechtsklick(e: HTMLElement, aufFlaeche = false) {
  const t = aufFlaeche ? e : ziel(e)
  t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: 20, clientY: 20 }))
  await flushPromises()
  await vi.waitFor(() => {
    if (!menueSichtbar()) throw new Error('Menü .kit-explorer-menue nicht offen')
  })
}

export const menueEintraege = () => alle('.kit-explorer-menue__eintrag').filter(sichtbar)
export const menueTexte = () => menueEintraege().map((m) => m.textContent?.trim())

export function menueEintrag(text: string): HTMLElement {
  const m = menueEintraege().find((x) => x.textContent?.trim() === text)
  if (!m) throw new Error(`Menüeintrag „${text}“ fehlt (da: ${menueTexte().join(', ')})`)
  return m
}

export async function waehle(text: string) {
  await klick(menueEintrag(text))
}

export async function menueZu() {
  await vi.waitFor(() => {
    if (menueSichtbar()) throw new Error('Menü noch offen')
  })
}

export const umbenennenFeld = () => eins('.kit-explorer__umbenennen') as HTMLInputElement | null

export async function tippe(feld: HTMLInputElement, text: string) {
  feld.value = text
  feld.dispatchEvent(new Event('input', { bubbles: true }))
  await flushPromises()
}

// --- Drag & Drop (happy-dom kennt kein DragEvent: MouseEvent mit angehängtem dataTransfer) ---
let transfer: unknown = null

function ziehEreignis(typ: string, mods: Mods = {}) {
  const e = new MouseEvent(typ, { bubbles: true, cancelable: true, ...mods })
  Object.defineProperty(e, 'dataTransfer', { value: transfer })
  return e
}

export async function ziehStart(von: HTMLElement) {
  transfer = typeof DataTransfer === 'function' ? new DataTransfer() : { setData() {}, getData: () => '', types: [] }
  ziel(von).dispatchEvent(ziehEreignis('dragstart'))
  await flushPromises()
}

export async function ueberfahre(nach: HTMLElement) {
  ziel(nach).dispatchEvent(ziehEreignis('dragenter'))
  ziel(nach).dispatchEvent(ziehEreignis('dragover'))
  await flushPromises()
}

export async function lasseLos(von: HTMLElement, nach: HTMLElement, mods: Mods = {}) {
  ziel(nach).dispatchEvent(ziehEreignis('drop', mods))
  if (von.isConnected) ziel(von).dispatchEvent(ziehEreignis('dragend', mods))
  await flushPromises()
}

export async function ziehe(von: HTMLElement, nach: HTMLElement, mods: Mods = {}) {
  await ziehStart(von)
  await ueberfahre(nach)
  await lasseLos(von, nach, mods)
}
