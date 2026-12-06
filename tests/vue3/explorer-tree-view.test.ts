// kit-tree-view (Spec explorer, AK1–AK10; Randfall 6 in AK8).
import { flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import { afterEach, describe, expect, test } from 'vitest'
import { aufraeumen, eins, klick, sichtbar } from './helfer'
import {
  anklicken, beispielBaum, druecke, eintrag, kurz, lasseLos, menueEintrag, menueTexte, menueZu, montiereExplorer,
  namen, protokoll, rechtsklick, tippe, ueberfahre, umbenennenFeld, waehle, ziehe, ziehStart,
} from './explorer-helfer'

afterEach(() => aufraeumen())

const ALLE_STANDARD = ['Neuer Ordner', 'Umbenennen', 'Ausschneiden', 'Kopieren', 'Einfügen', 'Löschen', 'Senden']
const DATEI_STANDARD = ['Umbenennen', 'Ausschneiden', 'Kopieren', 'Löschen', 'Senden']

/** Baum mit Protokoll; `offen` Standard: „Angebote“ aufgeklappt. */
function baum(opt: { mitDateien?: boolean; offen?: string[]; auswahl?: string; extra?: string; menue?: unknown; std?: unknown } = {}) {
  const p = protokoll()
  const auswahl = ref<string | undefined>(opt.auswahl)
  const offen = ref<string[]>(opt.offen ?? ['angebote'])
  montiereExplorer(
    `<kit-tree-view :knoten="k" ${opt.mitDateien ? 'mit-dateien' : ''} v-model:auswahl="auswahl" v-model:offen="offen" ${opt.extra ?? ''} @aktion="log" />`,
    () => ({ k: beispielBaum(), auswahl, offen, log: p.log, menue: opt.menue, std: opt.std }),
  )
  return { p, auswahl, offen }
}
const e = (name: string) => eintrag('tree-view', name)

describe('kit-tree-view', () => {
  // AK1
  test('AK1: role tree, je sichtbarem Ordner ein treeitem, keine Datei, sortiert (2018 vor 2019)', async () => {
    baum()
    await flushPromises()
    expect(eins('.kit-tree-view [role="tree"], .kit-tree-view[role="tree"]')).not.toBeNull()
    expect(namen('tree-view')).toEqual(['Angebote', '2018', '2019', 'Rechnungen'])
    for (const n of ['Angebote', '2018', '2019', 'Rechnungen']) expect(e(n).getAttribute('role')).toBe('treeitem')
    expect(() => e('a.pdf')).toThrow()
  })

  // AK1
  test('AK1: mit mitDateien steht „a.pdf“ nach den Ordnern', async () => {
    baum({ mitDateien: true })
    await flushPromises()
    expect(namen('tree-view')).toEqual(['Angebote', '2018', '2019', 'a.pdf', 'Rechnungen'])
    expect(e('a.pdf').getAttribute('role')).toBe('treeitem')
  })

  // AK2
  test('AK2: Klick auf den Pfeil klappt auf (is-open, aria-expanded, Kinder sichtbar) und wieder zu', async () => {
    baum({ offen: [] })
    await flushPromises()
    const angebote = e('Angebote')
    const pfeil = angebote.querySelector<HTMLElement>('.kit-tree-view__pfeil')!
    expect(pfeil).not.toBeNull()
    expect(namen('tree-view')).not.toContain('2019')

    await klick(pfeil)
    expect(e('Angebote').classList.contains('is-open')).toBe(true)
    expect(e('Angebote').getAttribute('aria-expanded')).toBe('true')
    expect(sichtbar(e('2019'))).toBe(true)

    await klick(e('Angebote').querySelector<HTMLElement>('.kit-tree-view__pfeil')!)
    expect(e('Angebote').classList.contains('is-open')).toBe(false)
    expect(e('Angebote').getAttribute('aria-expanded')).toBe('false')
    expect(namen('tree-view')).not.toContain('2019')
  })

  // AK2
  test('AK2: Pfeil-unten setzt den Fokus auf den nächsten Eintrag, Pfeil-rechts klappt auf', async () => {
    baum({ offen: [] })
    await flushPromises()
    await druecke(e('Angebote'), 'ArrowDown')
    expect(document.activeElement?.closest('.kit-tree-view__eintrag')).toBe(e('Rechnungen'))

    await druecke(e('Angebote'), 'ArrowRight')
    expect(e('Angebote').classList.contains('is-open')).toBe(true)
    expect(namen('tree-view')).toContain('2019')
  })

  // AK3
  test('AK3: Klick wählt aus (is-active, aria-selected, v-model:auswahl)', async () => {
    const { auswahl } = baum()
    await flushPromises()
    await anklicken(e('2019'))
    expect(e('2019').classList.contains('is-active')).toBe(true)
    expect(e('2019').getAttribute('aria-selected')).toBe('true')
    expect(auswahl.value).toBe('2019')
    expect(e('2018').classList.contains('is-active')).toBe(false)
  })

  // AK4
  test('AK4: F2 öffnet das Feld mit dem Namen, Enter mit neuem Namen sendet umbenennen', async () => {
    const { p } = baum({ auswahl: 'rechnungen' })
    await flushPromises()
    const ziel = e('Rechnungen')
    await druecke(ziel, 'F2')
    const feld = umbenennenFeld()!
    expect(feld).not.toBeNull()
    expect(ziel.contains(feld)).toBe(true)
    expect(feld.value).toBe('Rechnungen')

    await tippe(feld, 'Belege')
    await druecke(feld, 'Enter')
    expect(kurz(p.liste)).toEqual([{ aktion: 'umbenennen', knoten: 'rechnungen', name: 'Belege' }])
    expect(umbenennenFeld()).toBeNull()
  })

  // AK4
  test.each([
    ['Escape', 'Escape', 'Belege'],
    ['leerer Name', 'Enter', ''],
    ['unveränderter Name', 'Enter', 'Rechnungen'],
  ])('AK4: %s sendet nichts und beendet die Bearbeitung', async (_fall, taste, wert) => {
    const { p } = baum({ auswahl: 'rechnungen' })
    await flushPromises()
    await druecke(e('Rechnungen'), 'F2')
    const feld = umbenennenFeld()!
    expect(feld).not.toBeNull()
    await tippe(feld, wert)
    await druecke(feld, taste)
    expect(umbenennenFeld()).toBeNull()
    expect(p.liste).toEqual([])
  })

  // AK5
  test('AK5: Rechtsklick wählt aus und zeigt das Menü (role menu) mit allen Standardeinträgen; Datei ohne Neuer Ordner/Einfügen', async () => {
    baum({ mitDateien: true })
    await flushPromises()
    await rechtsklick(e('2018'))
    expect(e('2018').classList.contains('is-active')).toBe(true)
    expect(eins('.kit-explorer-menue')!.getAttribute('role')).toBe('menu')
    expect(menueTexte()).toEqual(ALLE_STANDARD)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await menueZu()
    await rechtsklick(e('a.pdf'))
    expect(menueTexte()).toEqual(DATEI_STANDARD)
  })

  // AK5
  test.each([
    ['Löschen', 'loeschen'],
    ['Senden', 'senden'],
    ['Neuer Ordner', 'neuer-ordner'],
  ])('AK5: Menü „%s“ sendet %s und schließt das Menü', async (text, aktion) => {
    const { p } = baum()
    await flushPromises()
    await rechtsklick(e('2018'))
    await waehle(text)
    expect(kurz(p.liste)).toEqual([{ aktion, knoten: '2018' }])
    await menueZu()
  })

  // AK5
  test('AK5: Menü „Umbenennen“ öffnet die Bearbeitung wie F2', async () => {
    const { p } = baum()
    await flushPromises()
    await rechtsklick(e('2018'))
    await waehle('Umbenennen')
    await menueZu()
    expect(umbenennenFeld()?.value).toBe('2018')
    expect(p.liste).toEqual([])
  })

  // AK6
  test('AK6: eigene Einträge nach standardMenue, nur für Dateien; Klick sendet die eigene id', async () => {
    const { p } = baum({
      mitDateien: true,
      extra: ':menue="menue" :standard-menue="std"',
      menue: [{ id: 'teilen', text: 'Teilen', fuer: 'datei' }],
      std: ['umbenennen', 'loeschen'],
    })
    await flushPromises()
    await rechtsklick(e('a.pdf'))
    expect(menueTexte()).toEqual(['Umbenennen', 'Löschen', 'Teilen'])
    await waehle('Teilen')
    expect(kurz(p.liste)).toEqual([{ aktion: 'teilen', knoten: 'a-pdf' }])

    await menueZu()
    await rechtsklick(e('2018'))
    expect(menueTexte()).toEqual(['Umbenennen', 'Löschen'])
  })

  // AK7
  test('AK7: Entf auf dem ausgewählten Eintrag sendet loeschen', async () => {
    const { p } = baum({ auswahl: '2019' })
    await flushPromises()
    await druecke(e('2019'), 'Delete')
    expect(kurz(p.liste)).toEqual([{ aktion: 'loeschen', knoten: '2019' }])
  })

  // AK8 (+ Randfall 6: Cmd zählt wie Strg)
  test.each([['ctrlKey'], ['metaKey']])('AK8: Ausschneiden (%s+X) markiert is-cut, Einfügen sendet verschieben und leert die Ablage', async (mod) => {
    const { p } = baum({ mitDateien: true })
    await flushPromises()
    await anklicken(e('a.pdf'))
    await druecke(e('a.pdf'), 'x', { [mod]: true })
    expect(e('a.pdf').classList.contains('is-cut')).toBe(true)

    await anklicken(e('Rechnungen'))
    await druecke(e('Rechnungen'), 'v', { [mod]: true })
    expect(kurz(p.liste)).toEqual([{ aktion: 'verschieben', knoten: 'a-pdf', ziel: 'rechnungen' }])
    expect(e('a.pdf').classList.contains('is-cut')).toBe(false)

    await rechtsklick(e('2018'))
    expect(menueEintrag('Einfügen').classList.contains('disabled')).toBe(true)
  })

  // AK8
  test('AK8: Strg+C dann Strg+V sendet kopieren, die Ablage bleibt gefüllt', async () => {
    const { p } = baum({ mitDateien: true })
    await flushPromises()
    await anklicken(e('a.pdf'))
    await druecke(e('a.pdf'), 'c', { ctrlKey: true })
    await anklicken(e('Rechnungen'))
    await druecke(e('Rechnungen'), 'v', { ctrlKey: true })
    await anklicken(e('2018'))
    await druecke(e('2018'), 'v', { ctrlKey: true })
    expect(kurz(p.liste)).toEqual([
      { aktion: 'kopieren', knoten: 'a-pdf', ziel: 'rechnungen' },
      { aktion: 'kopieren', knoten: 'a-pdf', ziel: '2018' },
    ])
  })

  // AK8
  test.each([
    ['Ausschneiden', 'verschieben'],
    ['Kopieren', 'kopieren'],
  ])('AK8: Menü „%s“ und „Einfügen“ senden %s', async (text, aktion) => {
    const { p } = baum({ mitDateien: true })
    await flushPromises()
    await rechtsklick(e('a.pdf'))
    await waehle(text)
    await menueZu()
    await rechtsklick(e('Rechnungen'))
    expect(menueEintrag('Einfügen').classList.contains('disabled')).toBe(false)
    await waehle('Einfügen')
    expect(kurz(p.liste)).toEqual([{ aktion, knoten: 'a-pdf', ziel: 'rechnungen' }])
  })

  // AK9
  test('AK9: Strg+V bei leerer Ablage sendet nichts (Gegenprobe: nach Strg+C schon)', async () => {
    const { p } = baum()
    await flushPromises()
    await anklicken(e('Rechnungen'))
    await druecke(e('Rechnungen'), 'v', { ctrlKey: true })
    expect(p.liste).toEqual([])

    await anklicken(e('2018'))
    await druecke(e('2018'), 'c', { ctrlKey: true })
    await anklicken(e('Rechnungen'))
    await druecke(e('Rechnungen'), 'v', { ctrlKey: true })
    expect(kurz(p.liste)).toEqual([{ aktion: 'kopieren', knoten: '2018', ziel: 'rechnungen' }])
  })

  // AK9
  test.each([
    ['X selbst', 'Angebote', 'Angebote'],
    ['Ordner unter X', 'Angebote', '2019'],
    ['Datei', '2018', 'a.pdf'],
  ])('AK9: Strg+V auf %s sendet nichts (Gegenprobe danach auf Rechnungen)', async (_fall, x, z) => {
    const { p } = baum({ mitDateien: true })
    await flushPromises()
    await anklicken(e(x))
    await druecke(e(x), 'x', { ctrlKey: true })
    await anklicken(e(z))
    await druecke(e(z), 'v', { ctrlKey: true })
    expect(p.liste).toEqual([])

    await anklicken(e('Rechnungen'))
    await druecke(e('Rechnungen'), 'v', { ctrlKey: true })
    expect(kurz(p.liste)).toEqual([{ aktion: 'verschieben', knoten: x === '2018' ? '2018' : 'angebote', ziel: 'rechnungen' }])
  })

  // AK10
  test('AK10: Ziehen auf einen Ordner: is-drop beim Überfahren, Loslassen sendet verschieben', async () => {
    const { p } = baum({ mitDateien: true })
    await flushPromises()
    await ziehStart(e('a.pdf'))
    await ueberfahre(e('Rechnungen'))
    expect(e('Rechnungen').classList.contains('is-drop')).toBe(true)
    await lasseLos(e('a.pdf'), e('Rechnungen'))
    expect(kurz(p.liste)).toEqual([{ aktion: 'verschieben', knoten: 'a-pdf', ziel: 'rechnungen' }])
  })

  // AK10
  test.each([['ctrlKey'], ['shiftKey']])('AK10: Loslassen mit %s sendet kopieren', async (mod) => {
    const { p } = baum({ mitDateien: true })
    await flushPromises()
    await ziehe(e('a.pdf'), e('Rechnungen'), { [mod]: true })
    expect(kurz(p.liste)).toEqual([{ aktion: 'kopieren', knoten: 'a-pdf', ziel: 'rechnungen' }])
  })

  // AK10
  test.each([
    ['X selbst', 'Angebote', 'Angebote'],
    ['Ordner unter X', 'Angebote', '2019'],
    ['Datei', '2018', 'a.pdf'],
  ])('AK10: Ablegen auf %s sendet nichts (Gegenprobe danach auf Rechnungen)', async (_fall, x, z) => {
    const { p } = baum({ mitDateien: true })
    await flushPromises()
    await ziehe(e(x), e(z))
    expect(p.liste).toEqual([])

    await ziehe(e(x), e('Rechnungen'))
    expect(kurz(p.liste)).toEqual([{ aktion: 'verschieben', knoten: x === '2018' ? '2018' : 'angebote', ziel: 'rechnungen' }])
  })
})
