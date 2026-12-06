// Explorer 1.16.0: Mobil, oberste Ebene, Lösch-Dialog, Anzahl (Spec explorer, AK18–AK24, Randfälle 7–9).
// Langdruck mit Fake-Timern (nur setTimeout/Date/performance, damit flushPromises weiterläuft).
import { flushPromises } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ref } from 'vue'
import { afterEach, describe, expect, test, vi } from 'vitest'
import * as kit from '../../vue3/index'
import type { KitExplorerKnoten } from '../../vue3/index'
import { alle, aufraeumen, eins, klick, sichtbar, taste } from './helfer'
import {
  anklicken, beispielBaum, druecke, eintrag, kurz, menueTexte, montiereExplorer, protokoll, rechtsklick,
  lasseLos, ueberfahre, waehle, ziehe, ziehStart, type Teil,
} from './explorer-helfer'

afterEach(() => {
  vi.useRealTimers()
  aufraeumen()
})

/** Neue Exporte gekapselt: fehlen sie, scheitert nur der Test, der sie braucht. */
function wurzelHilfe(): (k: KitExplorerKnoten) => boolean {
  const f = (kit as Record<string, unknown>).istWurzel
  if (typeof f !== 'function') throw new Error('Export istWurzel fehlt in vue3/index.ts')
  return f as (k: KitExplorerKnoten) => boolean
}

const STANDARD_ORDNER = ['Neuer Ordner', 'Umbenennen', 'Ausschneiden', 'Kopieren', 'Einfügen', 'Löschen', 'Senden']

/** Ordner „2019“ für die Ordner-Ansicht. */
const ordner2019 = (): KitExplorerKnoten => ({
  id: '2019', name: '2019', typ: 'ordner', kinder: [
    { id: 'b-pdf', name: 'b.pdf', typ: 'datei' },
    { id: 'foto', name: 'foto.jpg', typ: 'datei' },
    { id: 'alt', name: 'Alt', typ: 'ordner', kinder: [{ id: 'x1', name: 'x1.pdf', typ: 'datei' }, { id: 'x2', name: 'x2.pdf', typ: 'datei' }] },
  ],
})

function baum(extra = '', knoten: unknown = beispielBaum(), offen: string[] = []) {
  const p = protokoll()
  const k = ref(knoten)
  montiereExplorer(
    `<kit-tree-view :knoten="k" :offen="offen" ${extra} @aktion="log" />`,
    () => ({ k, offen, log: p.log }),
  )
  return { p, k }
}

function ansicht(extra = '') {
  const p = protokoll()
  montiereExplorer(`<kit-ordner-ansicht :ordner="o" ${extra} @aktion="log" />`, () => ({ o: ordner2019(), log: p.log }))
  return { p }
}

function explorer(extra = '') {
  const p = protokoll()
  const ordner = ref<string | undefined>(undefined)
  montiereExplorer(`<kit-explorer :knoten="k" v-model:ordner="ordner" ${extra} @aktion="log" />`, () => ({ k: beispielBaum(), ordner, log: p.log }))
  return { p, ordner }
}

const montiereTeil = (teil: Teil, extra = '') => (teil === 'tree-view' ? baum(extra) : ansicht(extra))
const NAME: Record<Teil, string> = { 'tree-view': 'Angebote', 'ordner-ansicht': 'Alt' }
const innen = (el: HTMLElement) => el.querySelector<HTMLElement>('[class*="__name"]') ?? el
const menueOffen = () => sichtbar(eins('.kit-explorer-menue'))
const knopf = (e: HTMLElement) => e.querySelector<HTMLButtonElement>('button.kit-explorer__menue-knopf')
/** Pflicht-Elemente mit klarer Meldung, statt später an null zu scheitern. */
function muss<T extends Element>(el: T | null | undefined, was: string): T {
  if (!el) throw new Error(`${was} fehlt`)
  return el
}
const wurzelFlaeche = (bereich: ParentNode = document) => muss(bereich.querySelector<HTMLElement>('.kit-tree-view__wurzel'), '.kit-tree-view__wurzel')

// --- Zeiger (Touch) ---
function zeiger(el: Element, typ: string, art: string, x = 20, y = 20) {
  const ev = new PointerEvent(typ, { bubbles: true, cancelable: true, pointerType: art, clientX: x, clientY: y, button: 0, isPrimary: true })
  if (ev.pointerType !== art) Object.defineProperty(ev, 'pointerType', { value: art })
  el.dispatchEvent(ev)
}

/** Tippen bzw. Mausklick wie im Browser: pointerdown, pointerup, mousedown, mouseup, click (click als PointerEvent). */
async function tippen(el: Element, art = 'touch') {
  zeiger(el, 'pointerdown', art)
  zeiger(el, 'pointerup', art)
  el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }))
  el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, button: 0 }))
  zeiger(el, 'click', art)
  await flushPromises()
}

const fakeTimer = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance'] })

async function warte(ms: number) {
  vi.advanceTimersByTime(ms)
  await flushPromises()
}

// --- Lösch-Dialog ---
const dialog = () => eins('.kit-explorer-loeschen')
const dialogText = () => eins('.kit-explorer-loeschen__text')?.textContent?.trim() ?? ''

describe('Explorer mobil (AK18–AK20)', () => {
  // AK18
  test.each<Teil>(['tree-view', 'ordner-ansicht'])('AK18: %s – Eintrag hat Menü-Knopf mit aria-label, aria-haspopup, tabindex -1', async (teil) => {
    montiereTeil(teil)
    await flushPromises()
    const k = knopf(eintrag(teil, NAME[teil]))
    expect(k).not.toBeNull()
    expect(k!.getAttribute('aria-label')).toBe(`Aktionen für ${NAME[teil]}`)
    expect(k!.getAttribute('aria-haspopup')).toBe('menu')
    expect(k!.getAttribute('tabindex')).toBe('-1')
  })

  // AK18
  test.each<Teil>(['tree-view', 'ordner-ansicht'])('AK18: %s – Tippen auf den Knopf wählt aus, öffnet das Rechtsklick-Menü, klappt nicht und öffnet nicht', async (teil) => {
    const { p } = montiereTeil(teil)
    await flushPromises()
    await tippen(muss(knopf(eintrag(teil, NAME[teil])), 'button.kit-explorer__menue-knopf'))
    await vi.waitFor(() => expect(menueOffen()).toBe(true))
    expect(menueTexte()).toEqual(STANDARD_ORDNER)
    const e = eintrag(teil, NAME[teil])
    expect(e.classList.contains('is-active')).toBe(true)
    expect(e.classList.contains('is-open')).toBe(false)
    expect(p.liste).toEqual([])
  })

  // AK19
  test.each<Teil>(['tree-view', 'ordner-ansicht'])('AK19: %s – Langdruck 500 ms per Touch wählt aus und öffnet das Menü, Loslassen öffnet nichts', async (teil) => {
    const { p } = montiereTeil(teil)
    await flushPromises()
    fakeTimer()
    const el = innen(eintrag(teil, NAME[teil]))
    zeiger(el, 'pointerdown', 'touch')
    await warte(500)
    expect(menueOffen()).toBe(true)
    expect(eintrag(teil, NAME[teil]).classList.contains('is-active')).toBe(true)
    zeiger(el, 'pointerup', 'touch')
    await flushPromises()
    expect(p.liste).toEqual([])
  })

  // AK19
  test.each([
    ['früh losgelassen', (el: Element) => zeiger(el, 'pointerup', 'touch'), 300],
    ['mehr als 10px bewegt', (el: Element) => zeiger(el, 'pointermove', 'touch', 35, 20), 100],
  ])('AK19: Langdruck %s öffnet kein Menü', async (_fall, stoeren, vorher) => {
    baum()
    await flushPromises()
    fakeTimer()
    const el = innen(eintrag('tree-view', 'Angebote'))
    zeiger(el, 'pointerdown', 'touch')
    await warte(vorher)
    stoeren(el)
    await warte(600)
    expect(menueOffen()).toBe(false)
    // Gegenprobe: ungestörter Langdruck öffnet das Menü
    zeiger(el, 'pointerdown', 'touch')
    await warte(500)
    expect(menueOffen()).toBe(true)
  })

  // AK19, AK21
  test.each([
    ['Ordner-Ansicht', () => ansicht(), '.kit-ordner-ansicht'],
    ['Baum mit mitWurzel', () => baum('mit-wurzel'), '.kit-tree-view__wurzel'],
  ])('AK19: Langdruck auf die freie Fläche (%s) öffnet das Flächen-Menü', async (_fall, mount, sel) => {
    mount()
    await flushPromises()
    fakeTimer()
    const flaeche = eins(sel)
    expect(flaeche).not.toBeNull()
    zeiger(flaeche!, 'pointerdown', 'touch')
    await warte(500)
    expect(menueOffen()).toBe(true)
    expect(menueTexte()).toEqual(['Neuer Ordner', 'Einfügen'])
  })

  // AK19
  test('AK19: contextmenu nach dem Langdruck (Android) öffnet kein zweites Menü', async () => {
    baum()
    await flushPromises()
    fakeTimer()
    const el = innen(eintrag('tree-view', 'Angebote'))
    zeiger(el, 'pointerdown', 'touch', 20, 20)
    await warte(500)
    expect(menueOffen()).toBe(true)
    el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: 300, clientY: 300 }))
    await flushPromises()
    expect(alle('.kit-explorer-menue').filter(sichtbar)).toHaveLength(1)
    expect(eins('.kit-explorer-menue')!.style.left).toBe('20px')
  })

  // AK20
  test.each([
    ['Datei', 'b.pdf', 'b-pdf'],
    ['Ordner', 'Alt', 'alt'],
  ])('AK20: Tippen per Touch auf %s sendet oeffnen; per Maus nur Auswahl', async (_fall, name, id) => {
    const { p } = ansicht()
    await flushPromises()
    await tippen(innen(eintrag('ordner-ansicht', name)), 'mouse')
    expect(eintrag('ordner-ansicht', name).classList.contains('is-active')).toBe(true)
    expect(p.liste).toEqual([])
    await tippen(innen(eintrag('ordner-ansicht', name)), 'touch')
    expect(kurz(p.liste)).toEqual([{ aktion: 'oeffnen', knoten: id }])
  })

  // AK20
  test('AK20: im Explorer öffnet ein Tippen auf einen Ordner ihn, ohne oeffnen zu senden', async () => {
    const { p, ordner } = explorer()
    await flushPromises()
    await klick(eintrag('tree-view', 'Angebote', eins('.kit-explorer__baum')!).querySelector('.kit-tree-view__pfeil')!)
    await anklicken(eintrag('tree-view', '2019', eins('.kit-explorer__baum')!))
    await tippen(innen(eintrag('ordner-ansicht', 'Alt', eins('.kit-explorer__inhalt')!)))
    expect(ordner.value).toBe('alt')
    expect(p.liste).toEqual([])
  })
})

// --- Themes (AK18, AK20): Regeln als Text ---
const lies = (pfad: string) => readFileSync(resolve(__dirname, '../..', pfad), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
/** Inhalte aller @media-Blöcke, deren Bedingung `bedingung` erfüllt (Klammern gezählt). */
function mediaBloecke(css: string, bedingung: RegExp): string[] {
  const aus: string[] = []
  for (const m of css.matchAll(/@media\s*([^{]*)\{/g)) {
    if (!bedingung.test(m[1])) continue
    let tiefe = 1
    let i = m.index! + m[0].length
    const start = i
    for (; i < css.length && tiefe > 0; i++) tiefe += css[i] === '{' ? 1 : css[i] === '}' ? -1 : 0
    aus.push(css.slice(start, i - 1))
  }
  return aus
}
const THEMES = ['vue3/themes/bootstrap5.scss', 'vue3/themes/tailwind.css']

describe('Explorer mobil, Themes', () => {
  // AK18
  test.each(THEMES)('AK18: %s blendet den Menü-Knopf nur bei hover:none ein, Einträge dort mind. 44px', (datei) => {
    const css = lies(datei)
    const ohneMedia = css.replace(/@media[^{]*\{[\s\S]*?\}\s*\}/g, '')
    expect(ohneMedia).toMatch(/\.kit-explorer__menue-knopf[^{]*\{[^}]*(display:\s*none|\bhidden\b)/)
    const block = mediaBloecke(css, /\(\s*hover\s*:\s*none\s*\)/).join('\n')
    expect(block).toContain('.kit-explorer__menue-knopf')
    expect(block).toMatch(/kit-tree-view__eintrag|kit-ordner-ansicht__eintrag/)
    expect(block).toMatch(/44px|min-h-11\b/)
  })

  // AK20
  test.each(THEMES)('AK20: %s stellt kit-explorer bis 640px untereinander dar', (datei) => {
    const block = mediaBloecke(lies(datei), /max-width\s*:\s*640px/).join('\n')
    expect(block).toMatch(/\.kit-explorer\b/)
    expect(block).toMatch(/flex-direction:\s*column|\bflex-col\b|grid-template-columns:\s*1fr\s*[;}]|\bgrid-cols-1\b|display:\s*block/)
  })
})

describe('Explorer oberste Ebene (AK21, AK22, Randfall 8)', () => {
  // AK21
  test('AK21: istWurzel und KIT_EXPLORER_WURZEL_ID werden aus vue3/index.ts exportiert', () => {
    expect((kit as Record<string, unknown>).KIT_EXPLORER_WURZEL_ID).toBe('')
    const ist = wurzelHilfe()
    expect(ist({ id: '', name: '', typ: 'ordner' })).toBe(true)
    expect(ist({ id: 'a', name: 'a', typ: 'ordner' })).toBe(false)
  })

  // AK21
  test('AK21: Rechtsklick auf die freie Fläche: Menü „Neuer Ordner“, „Einfügen“; Neuer Ordner meldet die Wurzel', async () => {
    const { p } = baum('mit-wurzel')
    await flushPromises()
    await rechtsklick(wurzelFlaeche(), true)
    expect(menueTexte()).toEqual(['Neuer Ordner', 'Einfügen'])
    await waehle('Neuer Ordner')
    expect(kurz(p.liste)).toEqual([{ aktion: 'neuer-ordner', knoten: '' }])
    const k = p.liste[0].knoten
    expect(k.typ).toBe('ordner')
    expect((k.kinder ?? []).map((x) => x.id).sort()).toEqual(['angebote', 'rechnungen'])
    expect(wurzelHilfe()(k)).toBe(true)
  })

  // AK21 (Verhalten wie 1.15)
  test('AK21: ohne mitWurzel keine freie Fläche und kein Menü auf dem leeren Baum', async () => {
    baum()
    await flushPromises()
    await rechtsklick(eintrag('tree-view', 'Angebote')) // Gegenprobe: Menü geht auf Einträgen
    await taste(eins('.kit-explorer-menue')!, 'Escape')
    expect(menueOffen()).toBe(false)
    expect(eins('.kit-tree-view__wurzel')).toBeNull()
    eins('.kit-tree-view')!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 }))
    await flushPromises()
    expect(menueOffen()).toBe(false)
  })

  // AK22
  test('AK22: Strg+X auf einem Unterordner, „Einfügen“ auf der freien Fläche verschiebt zur Wurzel', async () => {
    const { p } = baum('mit-wurzel', beispielBaum(), ['angebote'])
    await flushPromises()
    await anklicken(eintrag('tree-view', '2018'))
    await druecke(eintrag('tree-view', '2018'), 'x', { ctrlKey: true })
    await rechtsklick(wurzelFlaeche(), true)
    await waehle('Einfügen')
    expect(kurz(p.liste)).toEqual([{ aktion: 'verschieben', knoten: '2018', ziel: '' }])
    expect(wurzelHilfe()(p.liste[0].ziel!)).toBe(true)
  })

  // AK22
  test('AK22: Ziehen auf die freie Fläche: is-drop, verschieben zur Wurzel; Eintrag der obersten Ebene sendet nichts', async () => {
    const { p } = baum('mit-wurzel', beispielBaum(), ['angebote'])
    await flushPromises()
    const flaeche = wurzelFlaeche()
    await ziehe(eintrag('tree-view', 'Rechnungen'), flaeche)
    expect(p.liste).toEqual([])
    await ziehStart(eintrag('tree-view', '2018'))
    await ueberfahre(flaeche)
    expect(flaeche.classList.contains('is-drop')).toBe(true)
    await lasseLos(eintrag('tree-view', '2018'), flaeche)
    expect(kurz(p.liste)).toEqual([{ aktion: 'verschieben', knoten: '2018', ziel: '' }])
  })

  // AK22
  test('AK22: Explorer mit mitWurzel – aus der Ordner-Ansicht auf die freie Fläche gezogen verschiebt genau einmal', async () => {
    const { p } = explorer('mit-wurzel')
    await flushPromises()
    const baumEl = eins('.kit-explorer__baum')!
    await klick(eintrag('tree-view', 'Angebote', baumEl).querySelector('.kit-tree-view__pfeil')!)
    await anklicken(eintrag('tree-view', '2019', baumEl))
    await ziehe(eintrag('ordner-ansicht', 'b.pdf', eins('.kit-explorer__inhalt')!), wurzelFlaeche(baumEl))
    expect(kurz(p.liste)).toEqual([{ aktion: 'verschieben', knoten: 'b-pdf', ziel: '' }])
  })

  // Randfall 8
  test('Randfall 8: mitWurzel und leerer Baum – Fläche da, Neuer Ordner geht, Einfügen gesperrt', async () => {
    const { p } = baum('mit-wurzel', [])
    await flushPromises()
    await rechtsklick(wurzelFlaeche(), true)
    const einf = alle('.kit-explorer-menue__eintrag').find((m) => m.textContent?.trim() === 'Einfügen')!
    expect(einf.classList.contains('disabled')).toBe(true)
    await waehle('Neuer Ordner')
    expect(kurz(p.liste)).toEqual([{ aktion: 'neuer-ordner', knoten: '' }])
    expect(p.liste[0].knoten.kinder ?? []).toEqual([])
  })
})

describe('Explorer Lösch-Dialog (AK23, Randfall 7)', () => {
  const mitDatei = (extra = '') => baum(`mit-dateien ${extra}`, beispielBaum(), ['angebote'])
  const wege = [
    ['Entf', async () => druecke(eintrag('tree-view', 'a.pdf'), 'Delete')],
    ['Menü „Löschen“', async () => { await rechtsklick(eintrag('tree-view', 'a.pdf')); await waehle('Löschen') }],
  ] as const

  // AK23
  test.each(wege)('AK23: %s öffnet den Dialog statt zu senden, Fokus auf Abbrechen, Löschen sendet genau einmal', async (_weg, ausloesen) => {
    const { p } = mitDatei('loeschen-bestaetigen')
    await flushPromises()
    await anklicken(eintrag('tree-view', 'a.pdf'))
    await ausloesen()
    await vi.waitFor(() => expect(dialog()).not.toBeNull())
    expect(p.liste).toEqual([])
    expect(dialog()!.closest('[role="dialog"]')).not.toBeNull()
    expect(dialogText()).toContain('„a.pdf“')
    await vi.waitFor(() => expect(document.activeElement).toBe(eins('.kit-explorer-loeschen__abbrechen')))
    await klick(eins('.kit-explorer-loeschen__loeschen')!)
    await vi.waitFor(() => expect(dialog()).toBeNull())
    expect(kurz(p.liste)).toEqual([{ aktion: 'loeschen', knoten: 'a-pdf' }])
  })

  // AK23
  test.each([
    ['Abbrechen', async () => klick(eins('.kit-explorer-loeschen__abbrechen')!)],
    ['Escape', async () => taste(document.activeElement ?? eins('.kit-explorer-loeschen')!, 'Escape')],
  ])('AK23: %s schließt den Dialog ohne Ereignis', async (_weg, schliessen) => {
    const { p } = mitDatei('loeschen-bestaetigen')
    await flushPromises()
    await anklicken(eintrag('tree-view', 'a.pdf'))
    await druecke(eintrag('tree-view', 'a.pdf'), 'Delete')
    await vi.waitFor(() => expect(dialog()).not.toBeNull())
    await schliessen()
    await vi.waitFor(() => expect(dialog()).toBeNull())
    expect(p.liste).toEqual([])
  })

  // AK23 (Verhalten wie 1.15)
  test('AK23: ohne loeschenBestaetigen sendet Entf sofort, kein Dialog', async () => {
    const { p } = mitDatei()
    await flushPromises()
    await anklicken(eintrag('tree-view', 'a.pdf'))
    await druecke(eintrag('tree-view', 'a.pdf'), 'Delete')
    expect(kurz(p.liste)).toEqual([{ aktion: 'loeschen', knoten: 'a-pdf' }])
    expect(dialog()).toBeNull()
  })

  // AK23
  test('AK23: im Explorer ein Dialog je Löschvorgang, Ordnertext mit Name, genau ein Ereignis', async () => {
    const { p } = explorer('loeschen-bestaetigen')
    await flushPromises()
    const e = eintrag('tree-view', 'Rechnungen', eins('.kit-explorer__baum')!)
    await anklicken(e)
    await druecke(e, 'Delete')
    await vi.waitFor(() => expect(dialog()).not.toBeNull())
    expect(alle('.kit-explorer-loeschen')).toHaveLength(1)
    expect(dialogText()).toContain('„Rechnungen“')
    expect(dialogText()).toContain('Ordner')
    await klick(eins('.kit-explorer-loeschen__loeschen')!)
    await vi.waitFor(() => expect(dialog()).toBeNull())
    expect(kurz(p.liste)).toEqual([{ aktion: 'loeschen', knoten: 'rechnungen' }])
  })

  // Randfall 7
  test('Randfall 7: Eintrag verschwindet aus knoten, während der Dialog offen ist → Dialog zu, kein Ereignis', async () => {
    const { p, k } = mitDatei('loeschen-bestaetigen')
    await flushPromises()
    await anklicken(eintrag('tree-view', 'a.pdf'))
    await druecke(eintrag('tree-view', 'a.pdf'), 'Delete')
    await vi.waitFor(() => expect(dialog()).not.toBeNull())
    const neu = beispielBaum()
    neu[1].kinder = neu[1].kinder!.filter((x) => x.id !== 'a-pdf')
    k.value = neu
    await flushPromises()
    await vi.waitFor(() => expect(dialog()).toBeNull())
    expect(p.liste).toEqual([])
  })
})

describe('Explorer Anzahl (AK24, Randfall 9)', () => {
  const datei = (id: string): KitExplorerKnoten => ({ id, name: `${id}.pdf`, typ: 'datei' })
  const anzahlBaum = (): KitExplorerKnoten[] => [
    { id: 'angebote', name: 'Angebote', typ: 'ordner', kinder: [ordner2019()] },
    { id: 'viele', name: 'Viele', typ: 'ordner', anzahl: 17, kinder: [] },
    { id: 'einer', name: 'Einer', typ: 'ordner', kinder: [datei('e1')] },
    { id: 'null', name: 'Null', typ: 'ordner', anzahl: 0, kinder: [datei('n1')] },
    { id: 'neg', name: 'Neg', typ: 'ordner', anzahl: -1, kinder: [] },
    { id: 'halb', name: 'Halb', typ: 'ordner', anzahl: 1.5, kinder: [] },
  ]
  const zahl = (teil: Teil, name: string) => eintrag(teil, name).querySelector<HTMLElement>(`.kit-${teil}__anzahl`)

  // AK24, Randfall 9
  test('AK24: Baum zeigt Dateien direkt im Ordner bzw. anzahl, mit aria-label; Randfall 9', async () => {
    baum('mit-anzahl', anzahlBaum(), ['angebote', '2019'])
    await flushPromises()
    const fall = (name: string) => [zahl('tree-view', name)?.textContent?.trim(), zahl('tree-view', name)?.getAttribute('aria-label')]
    expect(fall('2019')).toEqual(['2', '2 Dokumente'])
    expect(fall('Alt')).toEqual(['2', '2 Dokumente'])
    expect(fall('Viele')).toEqual(['17', '17 Dokumente'])
    expect(fall('Einer')).toEqual(['1', '1 Dokument'])
    expect(fall('Null')[0]).toBe('0')
    for (const n of ['Neg', 'Halb']) expect(zahl('tree-view', n)?.textContent ?? '').not.toMatch(/-1|1[.,]5/)
  })

  // AK24
  test('AK24: Ordner-Ansicht zeigt die Anzahl am Ordner, Dateien keine', async () => {
    ansicht('mit-anzahl')
    await flushPromises()
    expect(zahl('ordner-ansicht', 'Alt')?.textContent?.trim()).toBe('2')
    expect(zahl('ordner-ansicht', 'Alt')?.getAttribute('aria-label')).toBe('2 Dokumente')
    expect(zahl('ordner-ansicht', 'b.pdf')).toBeNull()
    expect(zahl('ordner-ansicht', 'foto.jpg')).toBeNull()
  })

  // AK24 (Verhalten wie 1.15)
  test('AK24: ohne mitAnzahl keine Anzahl; im Explorer reicht mitAnzahl an den Baum durch', async () => {
    explorer('mit-anzahl')
    await flushPromises()
    expect(eins('.kit-explorer__baum .kit-tree-view__anzahl')).not.toBeNull() // Gegenprobe
    aufraeumen()
    baum('', anzahlBaum(), ['angebote', '2019'])
    await flushPromises()
    expect(eins('.kit-tree-view__anzahl')).toBeNull()
    aufraeumen()
    ansicht()
    await flushPromises()
    expect(eins('.kit-ordner-ansicht__anzahl')).toBeNull()
  })
})
