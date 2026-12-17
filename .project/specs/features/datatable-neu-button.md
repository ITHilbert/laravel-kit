<!-- spec-status: ungeprueft -->
# DataTable: „Neu“-Button in der Kopfzeile der Aktionsspalte

## Zweck
In allen Listen steht der Button zum Anlegen eines Datensatzes in der Überschriftenzeile über der Aktionsspalte (wie buero.lan `/kunden`), nicht über der Tabelle. `DataTable.vue` bekommt dafür die Props `neuUrl` und `neuLabel` sowie den Slot `kopf-aktionen`. Ohne sie bleibt die Kopfzeile wie bisher.

Herkunft: #4191 (Anlass buero.lan #4190); Doku `.project/doku/vue-datatable.md`.

## Regeln
### Schnittstelle
- Props `neuUrl?: string` und `neuLabel?: string` (Standard „Neu“). Der Link sieht aus wie `kit::button-create` (Klasse `btn btn-create`, Plus-Symbol).
- Slot `kopf-aktionen` (ohne Slot-Props) ersetzt den Link aus `neuUrl` im Kopf.
- Kopfzelle der Aktionsspalte ist rechtsbündig (`text-right`).
- `buildColumnDefs(columns, hasActions, aktionsSpalte?, leereSpalte?)` und `baueOptionen(eingabe, …)` mit `eingabe.leereSpalte` (boolean): hängt eine leere, nicht sortier- und durchsuchbare letzte Spalte an, wenn es weder Standard- noch Server-Aktionsspalte gibt.

### Randfälle
1. Mit Neu-Button entfällt der Text `actionsLabel` in dieser Kopfzelle (der Button steht an seiner Stelle).
2. Die Filterzeile bekommt für die zusätzliche Spalte eine leere Zelle.
3. CHANGELOG nennt Props und Slot.

## Akzeptanzkriterien
- **AK1** Gegeben `neu-url="/x/create"` und `neu-label="Neuer X"`, Wenn die Tabelle rendert, Dann steht im Kopf der Aktionsspalte ein Link „Neuer X“ auf `/x/create`, rechtsbündig.
- **AK2** Gegeben keine Aktionsspalte (`actions=[]`, kein `#actions`-Slot, keine `aktionsSpalte`), aber `neu-url`, Wenn die Tabelle rendert, Dann bekommt der Kopf eine eigene letzte Spalte mit dem Button, und `buildColumnDefs` hängt dafür eine leere Spalte an (Zeilenzellen leer).
- **AK3** Gegeben weder `neu-url` noch Slot `kopf-aktionen`, Wenn die Tabelle rendert, Dann bleibt die Kopfzeile wie bisher (Text `actionsLabel`, keine zusätzliche Spalte).
- **AK4** Gegeben Slot `kopf-aktionen`, Wenn die Tabelle rendert, Dann steht sein Inhalt im Kopf der Aktionsspalte (auch mit `aktionsSpalte` vom Server).

## Offene Punkte
