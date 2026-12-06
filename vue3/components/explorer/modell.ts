// Typen und Baum-Helfer des Explorers (kit-tree-view, kit-ordner-ansicht, kit-explorer).
// Die Komponenten ändern die übergebenen Daten nie; sie lesen nur und melden Aktionen.

/** Eintrag im Baum: Ordner (mit `kinder`) oder Datei. `id` ist im ganzen Baum eindeutig. */
export interface KitExplorerKnoten {
  id: string
  name: string
  typ: 'ordner' | 'datei'
  kinder?: KitExplorerKnoten[]
  /** URL einer Vorschau; gesetzt = Bild wird angezeigt. */
  bild?: string
  /** Anzeigetext, z. B. "09.08.2019 12:29". */
  geaendert?: string
  /** Anzeigetext, z. B. "PDF-Dokument". */
  art?: string
  /** Anzahl der Dokumente eines Ordners für `mitAnzahl`; fehlt = Dateien direkt im Ordner. */
  anzahl?: number
}

/** id der Wurzel: gedachter Ordner über der obersten Ebene (`mitWurzel`). */
export const KIT_EXPLORER_WURZEL_ID = ''

/** true, wenn `k` die Wurzel ist (Ziel bzw. Ordner auf oberster Ebene). */
export const istWurzel = (k: KitExplorerKnoten | null | undefined): boolean => k?.id === KIT_EXPLORER_WURZEL_ID

/** Gedachter Ordner mit allen Wurzeln als Kindern; die übergebene Liste wird nicht kopiert und nicht geändert. */
export function wurzelKnoten(wurzeln: KitExplorerKnoten[]): KitExplorerKnoten {
  return { id: KIT_EXPLORER_WURZEL_ID, name: '', typ: 'ordner', kinder: wurzeln }
}

/**
 * Anzahl der Dokumente eines Ordners: `anzahl`, wenn sie eine ganze Zahl ≥ 0 ist, sonst die Dateien direkt im Ordner.
 * Für Dateien undefined.
 */
export function dokumentAnzahl(k: KitExplorerKnoten): number | undefined {
  if (k.typ !== 'ordner') return undefined
  if (Number.isInteger(k.anzahl) && (k.anzahl as number) >= 0) return k.anzahl
  return (k.kinder ?? []).filter((x) => x.typ === 'datei').length
}

/** Vorlesetext der Anzahl: „1 Dokument“, sonst „<n> Dokumente“. */
export const anzahlText = (n: number) => (n === 1 ? '1 Dokument' : `${n} Dokumente`)

export type KitExplorerStandardAktion = 'neuer-ordner' | 'umbenennen' | 'loeschen' | 'verschieben' | 'kopieren' | 'senden' | 'oeffnen'

/** Nutzlast des Ereignisses `aktion`; `aktion` ist eine Standardaktion oder die id eines eigenen Menüeintrags. */
export interface KitExplorerAktion {
  aktion: KitExplorerStandardAktion | (string & {})
  /** Betroffener Eintrag (bei neuer-ordner: der Ordner, in dem angelegt wird). */
  knoten: KitExplorerKnoten
  /** Zielordner bei verschieben und kopieren. */
  ziel?: KitExplorerKnoten
  /** Neuer Name bei umbenennen. */
  name?: string
}

/** Eigener Menüeintrag; steht nach den Standardeinträgen. */
export interface KitMenueEintrag {
  id: string
  text: string
  fuer?: 'ordner' | 'datei' | 'alle'
}

/** Standardeinträge des Kontextmenüs in der Reihenfolge des Vertrags. */
export const STANDARD_MENUE: ReadonlyArray<{ id: string; text: string; nurOrdner?: boolean }> = [
  { id: 'neuer-ordner', text: 'Neuer Ordner', nurOrdner: true },
  { id: 'umbenennen', text: 'Umbenennen' },
  { id: 'ausschneiden', text: 'Ausschneiden' },
  { id: 'kopieren', text: 'Kopieren' },
  { id: 'einfuegen', text: 'Einfügen', nurOrdner: true },
  { id: 'loeschen', text: 'Löschen' },
  { id: 'senden', text: 'Senden' },
]

const vergleich = new Intl.Collator('de', { numeric: true })

/** Ordner vor Dateien, innerhalb nach Name (de, Ziffern numerisch). Gibt eine neue Liste zurück. */
export function sortiert(liste: readonly KitExplorerKnoten[] | undefined): KitExplorerKnoten[] {
  return [...(liste ?? [])].sort((a, b) => {
    if (a.typ !== b.typ) return a.typ === 'ordner' ? -1 : 1
    return vergleich.compare(a.name, b.name)
  })
}

/** Weg von der Wurzel bis einschließlich des Knotens mit `id`, sonst null. */
export function pfadZu(wurzeln: readonly KitExplorerKnoten[], id: string): KitExplorerKnoten[] | null {
  for (const k of wurzeln) {
    if (k.id === id) return [k]
    if (k.kinder?.length) {
      const rest = pfadZu(k.kinder, id)
      if (rest) return [k, ...rest]
    }
  }
  return null
}

export function finde(wurzeln: readonly KitExplorerKnoten[], id: string | undefined): KitExplorerKnoten | undefined {
  if (id === undefined) return undefined
  const pfad = pfadZu(wurzeln, id)
  return pfad ? pfad[pfad.length - 1] : undefined
}

/** Alle ids im Baum. */
export function alleIds(wurzeln: readonly KitExplorerKnoten[], menge = new Set<string>()): Set<string> {
  for (const k of wurzeln) {
    menge.add(k.id)
    if (k.kinder) alleIds(k.kinder, menge)
  }
  return menge
}

/**
 * Darf `quelle` in `ziel` verschoben oder kopiert werden?
 * Nein, wenn das Ziel kein Ordner ist, die Quelle selbst oder ein Ordner unterhalb der Quelle;
 * bei der Wurzel als Ziel auch, wenn die Quelle schon auf oberster Ebene liegt.
 */
export function zielErlaubt(quelle: KitExplorerKnoten, ziel: KitExplorerKnoten | undefined): ziel is KitExplorerKnoten {
  if (!ziel || ziel.typ !== 'ordner' || ziel.id === quelle.id) return false
  // Wurzel: Einträge der obersten Ebene liegen schon dort.
  if (istWurzel(ziel)) return !(ziel.kinder ?? []).some((k) => k.id === quelle.id)
  return !pfadZu(quelle.kinder ?? [], ziel.id)
}

/** Strg oder (macOS) Cmd gedrückt. */
export const mitStrg = (e: KeyboardEvent | MouseEvent) => e.ctrlKey || e.metaKey
