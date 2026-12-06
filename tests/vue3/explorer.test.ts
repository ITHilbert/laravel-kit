// kit-explorer: Baum und Ordner-Ansicht zusammen (Spec explorer, AK13, AK14).
import { flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import { afterEach, describe, expect, test } from 'vitest'
import { aufraeumen, eins, klick } from './helfer'
import {
  anklicken, beispielBaum, doppelklick, druecke, eintrag, kurz, montiereExplorer, namen, protokoll, ziehe,
} from './explorer-helfer'

afterEach(() => aufraeumen())

function explorer() {
  const p = protokoll()
  const ordner = ref<string | undefined>(undefined)
  montiereExplorer(`<kit-explorer :knoten="k" v-model:ordner="ordner" @aktion="log" />`, () => ({ k: beispielBaum(), ordner, log: p.log }))
  return { p, ordner }
}
const baum = () => eins('.kit-explorer__baum')!
const inhalt = () => eins('.kit-explorer__inhalt')!
const imBaum = (n: string) => eintrag('tree-view', n, baum())
const imInhalt = (n: string) => eintrag('ordner-ansicht', n, inhalt())

/** Klappt „Angebote“ im Baum auf und klickt „2019“ an. */
async function oeffne2019() {
  await klick(imBaum('Angebote').querySelector<HTMLElement>('.kit-tree-view__pfeil')!)
  await anklicken(imBaum('2019'))
}

describe('kit-explorer', () => {
  // AK13
  test('AK13: Klick auf „2019“ im Baum zeigt dessen Inhalt und setzt v-model:ordner', async () => {
    const { ordner, p } = explorer()
    await flushPromises()
    expect(baum().querySelector('.kit-tree-view')).not.toBeNull()
    await oeffne2019()
    expect(ordner.value).toBe('2019')
    expect(inhalt().querySelector('.kit-ordner-ansicht')).not.toBeNull()
    expect(namen('ordner-ansicht', inhalt())).toEqual(['Alt', 'b.pdf'])
    expect(p.liste).toEqual([])
  })

  // AK13
  test('AK13: Doppelklick auf Unterordner „Alt“ öffnet ihn im Explorer, Baum folgt, kein oeffnen', async () => {
    const { ordner, p } = explorer()
    await flushPromises()
    await oeffne2019()
    await doppelklick(imInhalt('Alt'))
    expect(ordner.value).toBe('alt')
    expect(inhalt().querySelector('.kit-ordner-ansicht__leer')).not.toBeNull()
    expect(namen('ordner-ansicht', inhalt())).toEqual([])
    expect(imBaum('2019').classList.contains('is-open')).toBe(true)
    expect(imBaum('Alt').classList.contains('is-active')).toBe(true)
    expect(p.liste).toEqual([])
  })

  // AK13
  test('AK13: Doppelklick auf eine Datei sendet oeffnen genau einmal', async () => {
    const { p } = explorer()
    await flushPromises()
    await oeffne2019()
    await doppelklick(imInhalt('b.pdf'))
    expect(kurz(p.liste)).toEqual([{ aktion: 'oeffnen', knoten: 'b-pdf' }])
  })

  // AK14
  test('AK14: Strg+C im Baum, Strg+V in der Ordner-Ansicht sendet kopieren in den angezeigten Ordner, genau einmal', async () => {
    const { p } = explorer()
    await flushPromises()
    await klick(imBaum('Angebote').querySelector<HTMLElement>('.kit-tree-view__pfeil')!)
    await anklicken(imBaum('2018'))
    await druecke(imBaum('2018'), 'c', { ctrlKey: true })
    await anklicken(imBaum('2019'))
    await anklicken(imInhalt('b.pdf'))
    await druecke(imInhalt('b.pdf'), 'v', { ctrlKey: true })
    expect(kurz(p.liste)).toEqual([{ aktion: 'kopieren', knoten: '2018', ziel: '2019' }])
  })

  // AK14
  test('AK14: Ziehen aus der Ordner-Ansicht auf einen Ordner im Baum sendet verschieben, genau einmal', async () => {
    const { p } = explorer()
    await flushPromises()
    await oeffne2019()
    await ziehe(imInhalt('b.pdf'), imBaum('Rechnungen'))
    expect(kurz(p.liste)).toEqual([{ aktion: 'verschieben', knoten: 'b-pdf', ziel: 'rechnungen' }])
  })

  // AK14
  test('AK14: Entf im Baum kommt genau einmal am Explorer heraus', async () => {
    const { p } = explorer()
    await flushPromises()
    await anklicken(imBaum('Rechnungen'))
    await druecke(imBaum('Rechnungen'), 'Delete')
    expect(kurz(p.liste)).toEqual([{ aktion: 'loeschen', knoten: 'rechnungen' }])
  })
})
