// mail-schutz (#3229): js/mail-schutz.js dekodiert data-kit-mail im Browser (AK3–AK5, AK7, AK9, Randfall 2–6).
// Das Skript ist ein klassisches Skript ohne export: Dateiinhalt lesen und im happy-dom-Fenster ausführen.
// Markup-Vertrag mit der PHP-Seite (tests/Feature/KitComponents/MailSchutzTest.php):
// data-kit-mail, data-kit-mail-anzeige, data-kit-mail-betreff, [data-kit-mail-text], data-kit-mail-aria.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'

const pfad = resolve(__dirname, '../../js/mail-schutz.js')
const PRUEFVEKTOR = '5a33343c351a3f223b372a363f7435283d'
const ADRESSE = 'info@example.org'

declare global {
  interface Window {
    kitMailSchutz?: { init: (wurzel?: ParentNode) => void }
  }
}

function kodieren(adresse: string, schluessel: number): string {
  const hex = (b: number) => b.toString(16).padStart(2, '0')
  return hex(schluessel) + Array.from(new TextEncoder().encode(adresse), (b) => hex(b ^ schluessel)).join('')
}

function skriptAusfuehren(): void {
  expect(existsSync(pfad), 'js/mail-schutz.js fehlt').toBe(true)
  new Function(readFileSync(pfad, 'utf8'))()
}

function seite(html: string): HTMLElement {
  document.body.innerHTML = `<div id="w">${html}</div>`
  return document.getElementById('w')!
}

afterEach(() => {
  document.body.innerHTML = ''
  delete window.kitMailSchutz
  delete (document as unknown as Record<string, unknown>).readyState
})

describe('mail-schutz.js', () => {
  // AK3
  test('Prüfvektor: Link-Fallback wird zum mailto-Link mit der Adresse, data-kit-mail entfernt', () => {
    expect(kodieren(ADRESSE, 0x5a)).toBe(PRUEFVEKTOR) // Gegenprobe Testhilfe
    const w = seite(`<a href="/kontakt" data-kit-mail="${PRUEFVEKTOR}">Kontaktformular</a>`)

    skriptAusfuehren()

    const a = w.firstElementChild!
    expect(a.tagName).toBe('A')
    expect(a.getAttribute('href')).toBe('mailto:info@example.org')
    expect(a.textContent).toBe(ADRESSE)
    expect(a.hasAttribute('data-kit-mail')).toBe(false)
    expect(a.hasAttribute('style')).toBe(false) // AK7: keine Inline-Styles
  })

  // AK3, AK5, AK4 (Attribute bleiben)
  test('Hinweis-Span wird zum Link und behält class und id', () => {
    const w = seite(`<span class="knopf" id="m1" data-zweck="x" data-kit-mail="${PRUEFVEKTOR}">E-Mail-Adresse wird mit JavaScript angezeigt</span>`)

    skriptAusfuehren()

    const a = w.firstElementChild!
    expect(a.tagName).toBe('A')
    expect(a.getAttribute('href')).toBe('mailto:info@example.org')
    expect(a.textContent).toBe(ADRESSE)
    expect(a.getAttribute('class')).toBe('knopf')
    expect(a.id).toBe('m1')
    expect(a.getAttribute('data-zweck')).toBe('x')
    expect(w.querySelectorAll('span').length).toBe(0)
  })

  // AK3
  test('zweiter Lauf ändert nichts', () => {
    const w = seite(`<a href="/kontakt" data-kit-mail="${PRUEFVEKTOR}" data-kit-mail-betreff="Hallo">Kontaktformular</a>`)
    skriptAusfuehren()
    const vorher = w.innerHTML
    expect(vorher).toContain('mailto:') // Gegenprobe

    window.kitMailSchutz!.init(document)

    expect(w.innerHTML).toBe(vorher)
  })

  // AK4
  test('eigener Anzeigetext und Betreff', () => {
    const w = seite(`<a href="/kontakt" data-kit-mail="${PRUEFVEKTOR}" data-kit-mail-anzeige="Schreiben Sie uns" data-kit-mail-betreff="Anfrage Website">Kontaktformular</a>`)

    skriptAusfuehren()

    const a = w.firstElementChild!
    expect(a.textContent).toBe('Schreiben Sie uns')
    expect(a.getAttribute('href')).toBe('mailto:info@example.org?subject=Anfrage%20Website')
  })

  // AK9: Kontakt-Leiste mit Symbol, Fahne und aria-Vorlage
  test('nur [data-kit-mail-text] wird ersetzt, Symbol bleibt, aria-label aus der Vorlage', () => {
    const w = seite(`<a href="/kontakt" data-kit-mail="${PRUEFVEKTOR}" data-kit-mail-aria="E-Mail an {adresse}"><svg aria-hidden="true"></svg><span class="lang" data-kit-mail-text>Kontaktformular</span></a>`)

    skriptAusfuehren()

    const a = w.firstElementChild!
    expect(a.querySelector('svg')).not.toBeNull()
    expect(a.querySelector('.lang')!.textContent).toBe(ADRESSE)
    expect(a.getAttribute('aria-label')).toBe('E-Mail an info@example.org')
    expect(a.getAttribute('href')).toBe('mailto:info@example.org')
  })

  // AK7
  test('window.kitMailSchutz.init dekodiert nachgeladene Inhalte', () => {
    const w = seite('')
    skriptAusfuehren()
    const nachgeladen = document.createElement('div')
    nachgeladen.innerHTML = `<span data-kit-mail="${PRUEFVEKTOR}">Hinweis</span>`
    w.appendChild(nachgeladen)
    expect(nachgeladen.querySelector('[data-kit-mail]')).not.toBeNull() // Gegenprobe: ohne init nicht dekodiert

    window.kitMailSchutz!.init(nachgeladen)

    expect(nachgeladen.querySelector('[data-kit-mail]')).toBeNull()
    expect(nachgeladen.querySelector('a')!.getAttribute('href')).toBe('mailto:info@example.org')
  })

  // AK7: Adresse als Text, nie als HTML
  test('Markup in der dekodierten Adresse oder im Anzeigetext wird nicht als HTML eingefügt', () => {
    const w = seite(`<span data-kit-mail="${kodieren('<b>x</b>@example.org', 0x33)}">H</span><span data-kit-mail="${PRUEFVEKTOR}" data-kit-mail-anzeige="<i>uns</i>">H</span>`)

    skriptAusfuehren()

    expect(w.querySelectorAll('a').length).toBe(2) // Gegenprobe: beide verarbeitet
    expect(w.querySelector('b, i')).toBeNull()
    expect(w.querySelectorAll('a')[1].textContent).toBe('<i>uns</i>')
  })

  // Randfall 2
  test('Umlaut-Adresse wird über UTF-8 korrekt dekodiert', () => {
    const w = seite(`<span data-kit-mail="${kodieren('müller@beispiel.de', 0x7f)}">H</span>`)

    skriptAusfuehren()

    const a = w.firstElementChild!
    expect(a.textContent).toBe('müller@beispiel.de')
    expect(decodeURIComponent(a.getAttribute('href')!)).toBe('mailto:müller@beispiel.de')
  })

  // Randfall 3
  test.each(['5a3', 'zz3334', '5a33343g', ''])('kaputte Kodierung %j bleibt unverändert, andere werden dekodiert', (kaputt) => {
    const w = seite(`<a href="/kontakt" id="kaputt" data-kit-mail="${kaputt}">Kontaktformular</a><span data-kit-mail="${PRUEFVEKTOR}">H</span>`)
    const vorher = document.getElementById('kaputt')!.outerHTML

    expect(() => skriptAusfuehren()).not.toThrow()

    expect(document.getElementById('kaputt')!.outerHTML).toBe(vorher)
    expect(w.lastElementChild!.getAttribute('href')).toBe('mailto:info@example.org')
  })

  // Randfall 4
  test('mehrere und gleiche Adressen werden alle dekodiert', () => {
    const w = seite(`<span data-kit-mail="${PRUEFVEKTOR}">H</span><p><span data-kit-mail="${kodieren(ADRESSE, 0x11)}">H</span></p><a href="/k" data-kit-mail="${kodieren('presse@example.org', 0xa0)}">K</a>`)

    skriptAusfuehren()

    expect(w.querySelectorAll('[data-kit-mail]').length).toBe(0)
    expect(Array.from(w.querySelectorAll('a'), (a) => a.getAttribute('href'))).toEqual([
      'mailto:info@example.org',
      'mailto:info@example.org',
      'mailto:presse@example.org',
    ])
  })

  // Randfall 5
  test('vor DOMContentLoaded wartet das Skript', () => {
    const w = seite(`<span data-kit-mail="${PRUEFVEKTOR}">H</span>`)
    Object.defineProperty(document, 'readyState', { value: 'loading', configurable: true })

    skriptAusfuehren()
    expect(w.querySelector('[data-kit-mail]')).not.toBeNull()

    delete (document as unknown as Record<string, unknown>).readyState
    document.dispatchEvent(new Event('DOMContentLoaded'))

    expect(w.querySelector('[data-kit-mail]')).toBeNull()
    expect(w.querySelector('a')!.getAttribute('href')).toBe('mailto:info@example.org')
  })

  // Randfall 6
  test('Sonderzeichen im Betreff werden im href kodiert', () => {
    const betreff = 'Grüße & Fragen? #2'
    const w = seite(`<span data-kit-mail="${PRUEFVEKTOR}" data-kit-mail-betreff="Grüße &amp; Fragen? #2">H</span>`)

    skriptAusfuehren()

    const href = w.querySelector('a')!.getAttribute('href')!
    expect(href).toBe(`mailto:info@example.org?subject=${encodeURIComponent(betreff)}`)
    expect(href.split('?').length).toBe(2)
    expect(href).not.toContain('&')
    expect(href).not.toContain('#')
  })
})

// Erweiterung #3252: Modus „sichtbar“ – Markup-Vertrag aus AK12 (Inhalt = Adresse als Entities nach Prüfvektor der Spec).
const ENTITIES = '&#105;&#x6e;&#102;&#x6f;&#64;&#x65;&#120;&#x61;&#109;&#x70;&#108;&#x65;&#46;&#x6f;&#114;&#x67;'

describe('mail-schutz.js, Modus sichtbar', () => {
  // AK13: ohne Skript zeigt der Browser die Adresse als Text
  test('ohne Skript ist textContent die Adresse', () => {
    const w = seite(`<span data-kit-mail="${PRUEFVEKTOR}">${ENTITIES}</span>`)

    const el = w.firstElementChild!
    expect(el.tagName).toBe('SPAN')
    expect(el.textContent).toBe(ADRESSE)
    expect(w.querySelector('a')).toBeNull()
  })

  // AK14
  test('mit Skript mailto-Link mit der Adresse als Text', () => {
    const w = seite(`<span data-kit-mail="${PRUEFVEKTOR}">${ENTITIES}</span>`)

    skriptAusfuehren()

    const a = w.firstElementChild!
    expect(a.tagName).toBe('A')
    expect(a.getAttribute('href')).toBe('mailto:info@example.org')
    expect(a.textContent).toBe(ADRESSE)
  })

  // AK14
  test('mit Skript und Betreff', () => {
    const w = seite(`<span data-kit-mail="${PRUEFVEKTOR}" data-kit-mail-betreff="Anfrage Website">${ENTITIES}</span>`)

    skriptAusfuehren()

    const a = w.firstElementChild!
    expect(a.getAttribute('href')).toBe('mailto:info@example.org?subject=Anfrage%20Website')
    expect(a.textContent).toBe(ADRESSE)
  })
})
