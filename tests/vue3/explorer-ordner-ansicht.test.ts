// kit-ordner-ansicht (Spec explorer, AK4, AK5, AK7, AK8, AK9, AK11, AK12).
import { flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import { afterEach, describe, expect, test } from 'vitest'
import type { KitExplorerKnoten } from '../../vue3/index'
import { alle, aufraeumen, eins } from './helfer'
import {
  anklicken, doppelklick, druecke, eintrag, kurz, menueEintrag, menueTexte, montiereExplorer, namen, protokoll,
  rechtsklick, tippe, umbenennenFeld, waehle,
} from './explorer-helfer'

afterEach(() => aufraeumen())

const BILD = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

/** Ordner „2019“: Datei zuerst in den Daten, damit „Ordner zuerst“ prüfbar ist. */
function ordner2019(): KitExplorerKnoten {
  return {
    id: '2019',
    name: '2019',
    typ: 'ordner',
    kinder: [
      { id: 'foto', name: 'foto.jpg', typ: 'datei', bild: BILD },
      { id: 'b-pdf', name: 'b.pdf', typ: 'datei', geaendert: '09.08.2019 12:29', art: 'PDF-Dokument' },
      { id: 'alt', name: 'Alt', typ: 'ordner', kinder: [] },
    ],
  }
}

function ansicht(opt: { ordner?: KitExplorerKnoten; extra?: string; auswahl?: string } = {}) {
  const p = protokoll()
  const auswahl = ref<string | undefined>(opt.auswahl)
  montiereExplorer(
    `<kit-ordner-ansicht :ordner="o" v-model:auswahl="auswahl" ${opt.extra ?? ''} @aktion="log" />`,
    () => ({ o: opt.ordner ?? ordner2019(), auswahl, log: p.log }),
  )
  return { p, auswahl }
}
const e = (name: string) => eintrag('ordner-ansicht', name)

describe('kit-ordner-ansicht', () => {
  // AK11
  test('AK11: je Kind ein Eintrag, Ordner zuerst, mit Name, geändert und Art', async () => {
    ansicht()
    await flushPromises()
    expect(alle('.kit-ordner-ansicht__eintrag')).toHaveLength(3)
    expect(namen('ordner-ansicht')).toEqual(['Alt', 'b.pdf', 'foto.jpg'])
    expect(e('b.pdf').querySelector('.kit-ordner-ansicht__geaendert')?.textContent?.trim()).toBe('09.08.2019 12:29')
    expect(e('b.pdf').querySelector('.kit-ordner-ansicht__art')?.textContent?.trim()).toBe('PDF-Dokument')
  })

  // AK11
  test('AK11: Bild mit src, alt und loading=lazy; ohne bild ein SVG-Symbol', async () => {
    ansicht()
    await flushPromises()
    const img = e('foto.jpg').querySelector<HTMLImageElement>('img.kit-ordner-ansicht__bild')!
    expect(img).not.toBeNull()
    expect(img.getAttribute('src')).toBe(BILD)
    expect(img.getAttribute('alt')).toBe('foto.jpg')
    expect(img.getAttribute('loading')).toBe('lazy')
    for (const n of ['Alt', 'b.pdf']) {
      expect(e(n).querySelector('img')).toBeNull()
      expect(e(n).querySelector('.kit-ordner-ansicht__symbol svg, svg.kit-ordner-ansicht__symbol')).not.toBeNull()
    }
  })

  // AK11
  test('AK11: ansicht="kacheln" setzt kit-ordner-ansicht--kacheln, Standard nicht', async () => {
    ansicht({ extra: 'ansicht="kacheln"' })
    await flushPromises()
    expect(eins('.kit-ordner-ansicht')!.classList.contains('kit-ordner-ansicht--kacheln')).toBe(true)
    aufraeumen()
    ansicht()
    await flushPromises()
    expect(eins('.kit-ordner-ansicht')!.classList.contains('kit-ordner-ansicht--kacheln')).toBe(false)
  })

  // AK11
  test('AK11: Ordner ohne Kinder zeigt den Hinweis „Dieser Ordner ist leer.“', async () => {
    ansicht({ ordner: { id: 'leer', name: 'Leer', typ: 'ordner', kinder: [] } })
    await flushPromises()
    expect(eins('.kit-ordner-ansicht__leer')?.textContent?.trim()).toBe('Dieser Ordner ist leer.')
    expect(alle('.kit-ordner-ansicht__eintrag')).toHaveLength(0)
  })

  // AK12
  test.each([
    ['Ordner', 'Alt', 'alt'],
    ['Datei', 'b.pdf', 'b-pdf'],
  ])('AK12: Doppelklick auf %s sendet oeffnen', async (_fall, name, id) => {
    const { p } = ansicht()
    await flushPromises()
    await doppelklick(e(name))
    expect(kurz(p.liste)).toEqual([{ aktion: 'oeffnen', knoten: id }])
  })

  // AK12
  test('AK12: Enter auf dem ausgewählten Ordner sendet oeffnen', async () => {
    const { p } = ansicht()
    await flushPromises()
    await anklicken(e('Alt'))
    await druecke(e('Alt'), 'Enter')
    expect(kurz(p.liste)).toEqual([{ aktion: 'oeffnen', knoten: 'alt' }])
  })

  // AK12
  test('AK12: Rechtsklick auf die freie Fläche öffnet das Menü des angezeigten Ordners', async () => {
    const { p } = ansicht()
    await flushPromises()
    await rechtsklick(eins('.kit-ordner-ansicht')!, true)
    expect(menueTexte()).toEqual(expect.arrayContaining(['Neuer Ordner', 'Einfügen']))
    await waehle('Neuer Ordner')
    expect(kurz(p.liste)).toEqual([{ aktion: 'neuer-ordner', knoten: '2019' }])
  })

  // AK4
  test('AK4: F2 auf dem ausgewählten Eintrag öffnet das Feld, Enter sendet umbenennen, Escape nichts', async () => {
    const { p } = ansicht()
    await flushPromises()
    await anklicken(e('b.pdf'))
    const ziel = e('b.pdf')
    await druecke(ziel, 'F2')
    expect(ziel.contains(umbenennenFeld())).toBe(true)
    expect(umbenennenFeld()!.value).toBe('b.pdf')
    await tippe(umbenennenFeld()!, 'c.pdf')
    await druecke(umbenennenFeld()!, 'Enter')
    expect(kurz(p.liste)).toEqual([{ aktion: 'umbenennen', knoten: 'b-pdf', name: 'c.pdf' }])
    expect(umbenennenFeld()).toBeNull()

    await druecke(e('b.pdf'), 'F2')
    await tippe(umbenennenFeld()!, 'd.pdf')
    await druecke(umbenennenFeld()!, 'Escape')
    expect(umbenennenFeld()).toBeNull()
    expect(p.liste).toHaveLength(1)
  })

  // AK5
  test('AK5: Rechtsklick wählt aus; Menü je Typ; Löschen sendet loeschen', async () => {
    const { p, auswahl } = ansicht()
    await flushPromises()
    await rechtsklick(e('Alt'))
    expect(menueTexte()).toEqual(['Neuer Ordner', 'Umbenennen', 'Ausschneiden', 'Kopieren', 'Einfügen', 'Löschen', 'Senden'])
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()

    await rechtsklick(e('b.pdf'))
    expect(e('b.pdf').classList.contains('is-active')).toBe(true)
    expect(auswahl.value).toBe('b-pdf')
    expect(menueTexte()).toEqual(['Umbenennen', 'Ausschneiden', 'Kopieren', 'Löschen', 'Senden'])
    await waehle('Löschen')
    expect(kurz(p.liste)).toEqual([{ aktion: 'loeschen', knoten: 'b-pdf' }])
  })

  // AK7
  test('AK7: Entf auf dem ausgewählten Eintrag sendet loeschen', async () => {
    const { p } = ansicht()
    await flushPromises()
    await anklicken(e('foto.jpg'))
    await druecke(e('foto.jpg'), 'Delete')
    expect(kurz(p.liste)).toEqual([{ aktion: 'loeschen', knoten: 'foto' }])
  })

  // AK8
  test('AK8: Strg+X markiert is-cut, Strg+V auf Ordner sendet verschieben, danach Einfügen gesperrt', async () => {
    const { p } = ansicht()
    await flushPromises()
    await anklicken(e('b.pdf'))
    await druecke(e('b.pdf'), 'x', { ctrlKey: true })
    expect(e('b.pdf').classList.contains('is-cut')).toBe(true)
    await anklicken(e('Alt'))
    await druecke(e('Alt'), 'v', { ctrlKey: true })
    expect(kurz(p.liste)).toEqual([{ aktion: 'verschieben', knoten: 'b-pdf', ziel: 'alt' }])
    expect(e('b.pdf').classList.contains('is-cut')).toBe(false)
    await rechtsklick(e('Alt'))
    expect(menueEintrag('Einfügen').classList.contains('disabled')).toBe(true)
  })

  // AK9
  test('AK9: Strg+V bei leerer Ablage sendet nichts; mit Datei ausgewählt ist das Ziel der angezeigte Ordner', async () => {
    const { p } = ansicht()
    await flushPromises()
    await anklicken(e('Alt'))
    await druecke(e('Alt'), 'v', { ctrlKey: true })
    expect(p.liste).toEqual([])

    await anklicken(e('b.pdf'))
    await druecke(e('b.pdf'), 'c', { ctrlKey: true })
    await anklicken(e('foto.jpg'))
    await druecke(e('foto.jpg'), 'v', { ctrlKey: true })
    expect(kurz(p.liste)).toEqual([{ aktion: 'kopieren', knoten: 'b-pdf', ziel: '2019' }])
  })

  // AK9
  test('AK9: Strg+V auf X selbst sendet nichts (Gegenprobe: Ziel angezeigter Ordner)', async () => {
    const { p } = ansicht()
    await flushPromises()
    await anklicken(e('Alt'))
    await druecke(e('Alt'), 'c', { ctrlKey: true })
    await druecke(e('Alt'), 'v', { ctrlKey: true })
    expect(p.liste).toEqual([])

    await anklicken(e('b.pdf'))
    await druecke(e('b.pdf'), 'v', { ctrlKey: true })
    expect(kurz(p.liste)).toEqual([{ aktion: 'kopieren', knoten: 'alt', ziel: '2019' }])
  })
})
