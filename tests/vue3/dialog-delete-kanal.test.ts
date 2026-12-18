// Vue-Insel dialog-delete (Theme tailwind) mit Kanal (Spec loesch-dialog-kanal, #4350: AK4, AK5).
// Zwei Inseln auf einer Seite, eine mit Prop kanal 'beleg'; geöffnet wird über das Kit-Ereignis kit:delete.
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, test, vi } from 'vitest'
import DialogDelete from '../../vue/tailwind/dialog/delete.vue'
import { initLoeschen } from '../../js/loeschen.js'

let inseln: VueWrapper[] = []

afterEach(() => {
  inseln.forEach((w) => w.unmount())
  inseln = []
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function formular(id: string) {
  const f = document.createElement('form')
  f.id = id
  f.method = 'POST'
  const submit = vi.fn()
  f.submit = submit as unknown as () => void
  document.body.append(f)
  return { f, submit }
}

function insel(props: Record<string, unknown>) {
  const ort = document.createElement('div')
  document.body.append(ort)
  const w = mount(DialogDelete as never, { props, attachTo: ort })
  inseln.push(w)
  return w
}

function seite() {
  const verfahrenForm = formular('formDelete')
  const belegForm = formular('formDelete-beleg')
  const verfahren = insel({ route: '/verfahren/0' })
  const beleg = insel({ route: '/belege/0', kanal: 'beleg' })
  return { verfahrenForm, belegForm, verfahren, beleg }
}

const overlay = (w: VueWrapper) => w.element as HTMLElement
const offen = (w: VueWrapper) => !overlay(w).classList.contains('hidden')

describe('dialog-delete mit Kanal', () => {
  // AK5
  test('die Insel mit Kanal rendert eigene IDs, die ohne Kanal die bisherigen', async () => {
    const { verfahren, beleg } = seite()
    await flushPromises()

    expect(overlay(beleg).id).toBe('myModalDelete-beleg')
    expect(beleg.find('#DialogDeleteButton1-beleg').exists()).toBe(true)
    expect(beleg.find('#DialogDeleteButton2-beleg').exists()).toBe(true)
    expect(overlay(verfahren).id).toBe('myModalDelete')
    expect(verfahren.find('#DialogDeleteButton1').exists()).toBe(true)

    const ids = Array.from(document.querySelectorAll('[id]')).map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  // AK4
  test('Klick auf Knopf mit Kanal beleg öffnet nur die Beleg-Insel; Löschen sendet #formDelete-beleg', async () => {
    const { verfahrenForm, belegForm, verfahren, beleg } = seite()
    const knopf = document.createElement('button')
    knopf.setAttribute('data-kit-delete', '5')
    knopf.setAttribute('data-kit-delete-kanal', 'beleg')
    document.body.append(knopf)
    initLoeschen(document)
    await flushPromises()
    expect(offen(beleg)).toBe(false) // Gegenprobe: vorher zu

    knopf.click()
    await flushPromises()

    expect(offen(beleg)).toBe(true)
    expect(offen(verfahren)).toBe(false)

    const bestaetigen = document.getElementById('DialogDeleteButton2-beleg')
    expect(bestaetigen).not.toBeNull()
    bestaetigen!.click()
    await flushPromises()

    expect(belegForm.submit).toHaveBeenCalledTimes(1)
    expect(belegForm.f.getAttribute('action')).toBe('/belege/5')
    expect(verfahrenForm.submit).not.toHaveBeenCalled()
  })

  // AK4
  test('Ereignis ohne Kanal öffnet nur die Insel ohne Kanal', async () => {
    const { verfahrenForm, belegForm, verfahren, beleg } = seite()
    await flushPromises()

    document.dispatchEvent(new CustomEvent('kit:delete', { bubbles: true, detail: { id: '3', kanal: null } }))
    await flushPromises()

    expect(offen(verfahren)).toBe(true) // Gegenprobe: das Ereignis greift
    expect(offen(beleg)).toBe(false)

    document.getElementById('DialogDeleteButton2')!.click()
    await flushPromises()
    expect(verfahrenForm.submit).toHaveBeenCalledTimes(1)
    expect(verfahrenForm.f.getAttribute('action')).toBe('/verfahren/3')
    expect(belegForm.submit).not.toHaveBeenCalled()
  })

  // AK9 (#4354)
  test('alter Öffnungsweg (deleteID) sendet nur bei der Insel ohne Kanal', async () => {
    const { verfahrenForm, belegForm } = seite()
    await flushPromises()
    ;(globalThis as Record<string, unknown>).deleteID = '9'
    try {
      document.getElementById('myModalDelete-beleg')!.classList.remove('hidden')
      document.getElementById('DialogDeleteButton2-beleg')!.click()
      await flushPromises()
      expect(belegForm.submit).not.toHaveBeenCalled()

      document.getElementById('myModalDelete')!.classList.remove('hidden')
      document.getElementById('DialogDeleteButton2')!.click()
      await flushPromises()
      expect(verfahrenForm.submit).toHaveBeenCalledTimes(1) // Gegenprobe: der alte Weg wirkt
      expect(verfahrenForm.f.getAttribute('action')).toBe('/verfahren/9')
    } finally {
      delete (globalThis as Record<string, unknown>).deleteID
    }
  })
})
