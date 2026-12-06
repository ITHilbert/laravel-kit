// Explorer im Kern: Klassenregel, Theme-Regeln, README, CHANGELOG (Spec explorer, AK15, AK16).
// Quelltext-Wächter (Arch): liest nur Dateien des Kits; jeder Suchmuster-Helfer hat eine Gegenprobe.
// Themes-Build und `npm run typecheck` (AK15) prüfen themes-build.test.ts und typecheck.test.ts über
// die ganzen Theme-Dateien bzw. vue3/** schon mit, daher hier nicht doppelt.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from 'vitest'

const kit = resolve(__dirname, '../..')
const lies = (pfad: string) => readFileSync(resolve(kit, pfad), 'utf8')
const ordner = resolve(kit, 'vue3/components/explorer')

const ZUSTAENDE = ['is-active', 'is-open', 'is-cut', 'is-drop', 'disabled']

const KLASSEN = [
  'kit-tree-view', 'kit-tree-view__eintrag', 'kit-tree-view__pfeil', 'kit-tree-view__symbol', 'kit-tree-view__name',
  'kit-ordner-ansicht', 'kit-ordner-ansicht__eintrag', 'kit-ordner-ansicht__symbol', 'kit-ordner-ansicht__bild',
  'kit-ordner-ansicht__name', 'kit-ordner-ansicht__geaendert', 'kit-ordner-ansicht__art', 'kit-ordner-ansicht__leer',
  'kit-ordner-ansicht--kacheln',
  'kit-explorer', 'kit-explorer__baum', 'kit-explorer__inhalt', 'kit-explorer-menue', 'kit-explorer-menue__eintrag',
  'kit-explorer__umbenennen',
]

const ohneKommentare = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '')
const selektoren = (css: string) => Array.from(css.matchAll(/([^{}]+)\{/g), (m) => m[1].trim())
const woerter = (s: string) => s.trim().split(/\s+/).filter(Boolean)

/** Klassen aus `class="…"`, `:class="…"` (Zeichenketten und Objektschlüssel) und `<style>`-Selektoren. */
function klassen(vue: string): string[] {
  let text = ohneKommentare(vue)
  const css = Array.from(text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g), (m) => m[1]).join('\n')
  text = text.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '')
  const k: string[] = []
  for (const m of text.matchAll(/(?<![:\w-])class\s*=\s*"([^"]*)"/g)) k.push(...woerter(m[1]))
  for (const m of text.matchAll(/(?::|v-bind:)class\s*=\s*"([^"]*)"/g)) {
    for (const z of m[1].matchAll(/'([^']*)'/g)) k.push(...woerter(z[1]))
    for (const z of m[1].matchAll(/(?:^|[{,]\s*)([A-Za-z_][\w-]*)\s*:/g)) k.push(z[1])
  }
  const reinesCss = css.replace(/url\([^)]*\)/g, '').replace(/"[^"]*"|'[^']*'/g, '')
  for (const s of selektoren(reinesCss)) for (const m of s.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) k.push(m[1])
  return [...new Set(k)]
}
const verstoesse = (vue: string) => klassen(vue).filter((k) => !k.startsWith('kit-') && !ZUSTAENDE.includes(k))

/** Fehlende Regeln: Klasse als `.klasse` oder verschachtelt `&__teil` / `&--modifier`; Zustand als `.zustand`. */
function fehlendeRegeln(text: string, klassenListe: string[], zustaende: string[]): string[] {
  const praeludien = selektoren(ohneKommentare(text)).join('\n')
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const fehlt: string[] = []
  for (const k of klassenListe) {
    const pos = k.search(/__|--/)
    const teil = pos >= 0 ? `|&${esc(k.slice(pos))}(?![\\w-])` : ''
    if (!new RegExp(`\\.${esc(k)}(?![\\w-])${teil}`).test(praeludien)) fehlt.push(`.${k}`)
  }
  for (const z of zustaende) if (!new RegExp(`\\.${esc(z)}(?![\\w-])`).test(praeludien)) fehlt.push(`.${z}`)
  return fehlt
}

/** Abschnitt ab einer `## `-Überschrift bis zur nächsten gleichrangigen. */
function abschnitt(text: string, ueberschrift: RegExp): string {
  const start = text.search(ueberschrift)
  if (start < 0) return ''
  const rest = text.slice(start + 3)
  const ende = rest.search(/^## /m)
  return ende < 0 ? rest : rest.slice(0, ende)
}

describe('Explorer im Kern', () => {
  // AK15 (Gegenprobe der Wächter)
  test('AK15: Wächter erkennen fremde Klassen, fehlende Regeln und Verschachtelung', () => {
    expect(verstoesse('<div class="kit-a btn" :class="{ \'is-cut\': x, active: y }"><style>.row{}</style></div>')).toEqual(['btn', 'active', 'row'])
    expect(verstoesse('<div class="kit-a" :class="[\'is-drop\', { disabled: d }]"></div>')).toEqual([])
    expect(fehlendeRegeln('.kit-a { &__b { x: y } &--c { x: y } } /* .kit-a__d {} */ .is-cut {}', ['kit-a__b', 'kit-a--c', 'kit-a__d'], ['is-cut', 'is-drop']))
      .toEqual(['.kit-a__d', '.is-drop'])
  })

  // AK15
  test('AK15: Dateien unter vue3/components/explorer/ nutzen nur kit-Klassen und Zustände', () => {
    for (const d of ['tree-view.vue', 'ordner-ansicht.vue', 'explorer.vue']) {
      expect(existsSync(resolve(ordner, d)), `fehlt: vue3/components/explorer/${d}`).toBe(true)
    }
    const fehler: Record<string, string[]> = {}
    for (const d of readdirSync(ordner).filter((n) => n.endsWith('.vue'))) {
      const v = verstoesse(readFileSync(resolve(ordner, d), 'utf8'))
      if (v.length) fehler[d] = v
    }
    expect(fehler).toEqual({})
  })

  // AK15
  test.each([['vue3/themes/tailwind.css'], ['vue3/themes/bootstrap5.scss']])('AK15: %s hat Regeln für alle Explorer-Klassen und Zustände', (pfad) => {
    expect(fehlendeRegeln(lies(pfad), KLASSEN, ['is-active', 'is-open', 'is-cut', 'is-drop'])).toEqual([])
  })

  // AK16 (Gegenprobe des Abschnitt-Helfers)
  test('AK16: Abschnitt schneidet bis zur nächsten ##-Überschrift', () => {
    expect(abschnitt('## A\nx\n### B\ny\n## C\nz', /^## A\s*$/m)).toContain('y')
    expect(abschnitt('## A\nx\n### B\ny\n## C\nz', /^## A\s*$/m)).not.toContain('z')
  })

  // AK16
  test('AK16: README-Abschnitt „Vue 3“ beschreibt Komponenten, Daten, Aktionen, Tasten, Menü und Verantwortung der Anwendung', () => {
    const vue3 = abschnitt(lies('README.md'), /^## Vue 3\s*$/m)
    expect(vue3).not.toBe('')
    const muss = [
      'kit-tree-view', 'kit-ordner-ansicht', 'kit-explorer', 'KitExplorerKnoten', 'aktion',
      'neuer-ordner', 'umbenennen', 'loeschen', 'verschieben', 'kopieren', 'senden', 'oeffnen',
      'F2', 'Entf', 'Strg+X', 'Strg+C', 'Strg+V', 'menue', 'standardMenue',
    ]
    expect(muss.filter((m) => !vue3.includes(m))).toEqual([])
    expect(vue3).toMatch(/Rechte/)
    expect(vue3).toMatch(/[Bb]estätig/)
  })

  // AK16
  test('AK16: CHANGELOG hat einen Abschnitt 1.15.0 mit #2959', () => {
    const eintrag = abschnitt(lies('CHANGELOG.md'), /^## 1\.15\.0\b/m)
    expect(eintrag).not.toBe('')
    expect(eintrag).toContain('#2959')
  })
})
