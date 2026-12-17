// DataTable: „Neu“-Button in der Kopfzeile der Aktionsspalte (#4191, Spec features/datatable-neu-button.md).
// DataTables.net ist hier nicht geladen: die Komponente rendert Kopf- und Filterzeile, die Initialisierung bricht mit console.error ab.
import { mount, type VueWrapper } from '@vue/test-utils'
import { h } from 'vue'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import DataTable from '../../vue/tailwind/datatable/DataTable.vue'
import { buildColumnDefs } from '../../vue/tailwind/datatable/columnDefs.mjs'
import { baueOptionen } from '../../vue/tailwind/datatable/optionen.mjs'

const SPALTEN = [{ key: 'name', label: 'Name' }]
let w: VueWrapper | null = null

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  w?.unmount()
  w = null
  vi.restoreAllMocks()
})

function tabelle(props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) {
  w = mount(DataTable, { props: { columns: SPALTEN, rows: [], ...props }, slots })
  return w
}

const kopfzeile = () => w!.findAll('thead tr')[0].findAll('th')
const filterzeile = () => w!.findAll('thead tr')[1].findAll('th')

describe('DataTable Neu-Button', () => {
  test('AK1: neu-url und neu-label → Link „Neuer X“ im Kopf der Aktionsspalte, rechtsbündig', () => {
    tabelle({ neuUrl: '/x/create', neuLabel: 'Neuer X' })
    const kopf = kopfzeile()
    expect(kopf).toHaveLength(2)
    const letzte = kopf[1]
    expect(letzte.classes()).toContain('text-right')
    const link = letzte.find('a')
    expect(link.exists()).toBe(true)
    expect(link.attributes('href')).toBe('/x/create')
    expect(link.text()).toBe('Neuer X')
    expect(link.classes()).toEqual(expect.arrayContaining(['btn', 'btn-create']))
    expect(letzte.text()).not.toContain('Aktionen')
  })

  test('AK1: ohne neu-label lautet der Link „Neu“', () => {
    tabelle({ neuUrl: '/x/create' })
    expect(kopfzeile()[1].find('a').text()).toBe('Neu')
  })

  test('AK2: keine Aktionsspalte, aber neu-url → eigene letzte Spalte mit Button und leerer Filterzelle', () => {
    tabelle({ actions: [], neuUrl: '/x/create', neuLabel: 'Neuer X' })
    const kopf = kopfzeile()
    expect(kopf).toHaveLength(2)
    expect(kopf[1].find('a').attributes('href')).toBe('/x/create')
    expect(kopf[1].classes()).toContain('text-right')
    expect(filterzeile()).toHaveLength(2)
    expect(filterzeile()[1].text()).toBe('')
  })

  test('AK2: buildColumnDefs hängt mit leereSpalte eine leere, nicht sortier- und durchsuchbare Spalte an', () => {
    const defs = buildColumnDefs(SPALTEN, false, undefined, true)
    expect(defs).toHaveLength(2)
    const letzte = defs[1] as Record<string, unknown>
    expect(letzte.data).toBeNull()
    expect(letzte.orderable).toBe(false)
    expect(letzte.searchable).toBe(false)
    expect(letzte.defaultContent).toBe('')
    const opt = baueOptionen({ columns: SPALTEN, hasActions: false, pageLength: 25, leereSpalte: true }, {}) as { columns: unknown[] }
    expect(opt.columns).toHaveLength(2)
  })

  test('AK2: leereSpalte ändert nichts, wenn es schon eine Aktionsspalte gibt', () => {
    expect(buildColumnDefs(SPALTEN, true, undefined, true)).toHaveLength(2)
    expect(buildColumnDefs(SPALTEN, false, 'action', true)).toHaveLength(2)
  })

  test('AK3: ohne neu-url und Slot bleibt die Kopfzeile wie bisher', () => {
    tabelle()
    const kopf = kopfzeile()
    expect(kopf).toHaveLength(2)
    expect(kopf[1].text()).toBe('Aktionen')
    expect(kopf[1].find('a').exists()).toBe(false)
    w!.unmount()

    tabelle({ actions: [] })
    expect(kopfzeile()).toHaveLength(1)
    expect(filterzeile()).toHaveLength(1)
    expect(buildColumnDefs(SPALTEN, false)).toHaveLength(1)
  })

  test('AK4: Slot kopf-aktionen steht im Kopf der Aktionsspalte, auch mit aktionsSpalte vom Server', () => {
    tabelle({ aktionsSpalte: 'action' }, { 'kopf-aktionen': () => h('a', { href: '/eigen', class: 'eigen' }, 'Eigener') })
    const kopf = kopfzeile()
    expect(kopf).toHaveLength(2)
    expect(kopf[1].find('a.eigen').attributes('href')).toBe('/eigen')
    expect(kopf[1].classes()).toContain('text-right')
  })

  test('AK4: Slot geht vor neu-url', () => {
    tabelle({ neuUrl: '/x/create' }, { 'kopf-aktionen': () => h('span', { class: 'eigen' }, 'S') })
    expect(kopfzeile()[1].find('span.eigen').exists()).toBe(true)
    expect(kopfzeile()[1].find('a').exists()).toBe(false)
  })
})
