# DataTable-Komponente (`data-table`)

Kapselt [DataTables.net](https://datatables.net/) als generische, entkoppelte Vue 3-Komponente.
Setzt den ITHilbert-Listen-Standard um: Kopfzeile → Filter-Zeile → Daten-Zeilen → Aktions-Spalte.

**Pfad:** `vue/tailwind/datatable/DataTable.vue`  
**Tag-Name (globale Registrierung):** `<data-table>`  
**Selektiver Import:** `import { DataTable } from '.../laravel-kit/vue/vueapp_TW.js'`

---

## Peer-Dependencies

Die Komponente hat **keine eigene** DataTables.net-Abhängigkeit.
Das Konsumprojekt muss DataTables.net als `window.DataTable` **oder** via `window.$.fn.DataTable` bereitstellen.

Typisch (wie im IST-Zeiten-Projekt):

```js
// resources/js/datatable.js
import $ from 'jquery';
import DataTable from 'datatables.net-dt';

window.$ = window.jQuery = $;
window.DataTable = DataTable;
```

Diese Datei muss im jeweiligen Blade-Layout per `@vite` oder `<script>` eingebunden sein, **bevor** die Vue-App gemountet wird.

---

## Props

| Prop | Typ | Default | Beschreibung |
|------|-----|---------|-------------|
| `columns` | `ColumnDefinition[]` | — | **Pflicht.** Spalten-Definitionen (siehe unten). |
| `ajaxUrl` | `string?` | — | Server-side-Modus: URL zum Yajra-DataTables-Endpoint. |
| `rows` | `Record<string,unknown>[]?` | — | Client-side-Modus: Array von Datenobjekten. |
| `actions` | `('show'\|'edit'\|'delete')[]` | `['show','edit','delete']` | Welche Default-Aktions-Buttons erscheinen. Leer-Array `[]` → keine Aktionsspalte. |
| `actionsLabel` | `string` | `'Aktionen'` | Kopfzellen-Text der Aktionsspalte. |
| `pageLength` | `number` | `25` | Zeilen pro Seite. |
| `language` | `Record<string,unknown>?` | Deutsch | DataTables `language`-Objekt (partiell oder vollständig). |
| `datatableOptions` | `Record<string,unknown>?` | — | Zusätzliche DataTables-Optionen (überschreiben die internen Vorgaben; `columns`, `ajax`, `data` und `serverSide` werden immer intern gesetzt und aus `datatableOptions` verworfen). |
| `aktionsSpalte` | `string?` | — | Name eines Datenfelds mit fertigem Aktions-HTML vom Server. Wird als letzte Spalte angehängt (Kopfzelle `actionsLabel`, leere Filterzelle, nicht sortier- und durchsuchbar). Das HTML wird unverändert eingesetzt, Escaping verantwortet der Konsument. Annahme: Server-HTML ersetzt die Standard-Buttons. |
| `zeilenLink` | `string?` | — | URL-Vorlage mit `:id`. Ein Klick auf eine Zeile öffnet die URL (ID aus den Zeilendaten, URL-kodiert). Klicks auf `a`, `button`, `input`, `select`, `textarea`, `label` zählen nicht. Zeilen bekommen `cursor-pointer`. |
| `neuUrl` | `string?` | — | URL zum Anlegen. Setzt einen „Neu“-Button (Klassen `btn btn-create`, Plus-Symbol wie `kit::button-create`) rechtsbündig in den Kopf der Aktionsspalte, statt `actionsLabel`. Ohne Aktionsspalte bekommt die Tabelle dafür eine leere letzte Spalte (leere Filter- und Zeilenzellen). |
| `neuLabel` | `string` | `'Neu'` | Beschriftung des „Neu“-Buttons, z. B. `'Neuer Kunde'`. |

#### Beispiel: Aktionsspalte vom Server und Zeilen-Link

```php
// Yajra
return DataTables::eloquent($query)
    ->addColumn('action', fn ($u) => HButton::edit(route('users.edit', $u), '', 'Bearbeiten') . HButton::delete($u->id, '', 'Löschen'))
    ->escapeColumns([])
    ->toJson();
```

```html
<data-table
    :columns="[{ key: 'name', label: 'Name' }]"
    ajax-url="/users/data"
    aktions-spalte="action"
    zeilen-link="/users/:id/edit"
/>
```

### ColumnDefinition

```ts
interface ColumnDefinition {
    key:        string;           // Datenfeldname (z.B. "name", "created_at")
    label:      string;           // Spalten-Überschrift
    filterable?: boolean;         // Default: true — false = kein Filter-Input
    sortable?:  boolean;          // Default: true — false = nicht sortierbar
    html?:      boolean;          // Default: false — true = Zellwert wird als HTML eingesetzt
    render?:    (data, type, row) => string;  // DataTables render-Callback (client-side), Ergebnis unverändert; gewinnt gegenüber html
    defaultContent?: string;      // Default: '' — Anzeige, wenn der Zellwert null/undefined ist (verhindert die DataTables-Warnung "Requested unknown parameter"). Wird als HTML eingesetzt: nur feste Werte aus der Spalten-Konfiguration, nie Nutzerdaten
}
```

#### Zellen erscheinen als Text (Änderung)

Zellen ohne `html` und ohne `render` zeigen den Wert als **Text**: `& < > " '` werden escaped, `null`/`undefined` ergeben eine leere Zelle, Zahlen und Booleans erscheinen als Text. Sortieren und Filtern arbeiten weiter auf dem Rohwert.

**Änderung gegenüber dem bisherigen Verhalten:** Bisher wurde der Zellwert ohne `render` als HTML eingesetzt. Wer HTML in Zellen liefert, setzt jetzt `html: true` an der Spalte (nur bei vertrauenswürdigen oder serverseitig escapten Daten) oder nutzt eine eigene `render`-Funktion.

```ts
{ key: 'status', label: 'Status', html: true }
```

**Server-side mit yajra:** yajra escaped im Standard (`config/datatables.php`: `columns.escape = '*'`) schon auf dem Server. Zusammen mit dem Escaping der Komponente erscheint Text dann doppelt escaped (z. B. `O&#039;Brien`) — sichtbar, aber ohne Sicherheitslücke. Endpunkte für diese Komponente schalten das Server-Escaping deshalb ab und überlassen es der Komponente:

```php
return DataTables::of($query)->escapeColumns([])->make(true);
```

Spalten mit `html: true` müssen dann serverseitig selbst sicheres HTML liefern (z. B. per `e()` für eingebettete Nutzertexte).

---

## Events

Die Komponente kennt **keine Routen** und keine Fachdaten. Das Konsumprojekt entscheidet, was bei einem Aktions-Click passiert.

| Event | Payload | Ausgelöst durch |
|-------|---------|-----------------|
| `@show` | `row: Record<string, unknown>` | Klick auf Anzeigen-Button |
| `@edit` | `row: Record<string, unknown>` | Klick auf Bearbeiten-Button |
| `@delete` | `row: Record<string, unknown>` | Klick auf Löschen-Button |

---

## Slots

### `#actions` (scoped, überschreibt Default-Buttons vollständig)

```html
<data-table :columns="cols" :rows="data">
    <template #actions="{ row }">
        <a :href="`/kunden/${row.id}`" class="btn btn-show" title="Anzeigen">
            <i class="fas fa-file-contract"></i>
        </a>
    </template>
</data-table>
```

> **Hinweis:** Wegen der DataTables.net-Architektur (render-Callbacks außerhalb des Vue-Reaktivitätssystems) werden Slot-Inhalte nicht automatisch in DataTables-Zellen gerendert. Der `#actions`-Slot ist für alternative Renderer oder Custom-Implementierungen gedacht. Für den Standardfall die Events nutzen.

### `#kopf-aktionen` (Kopfzelle der Aktionsspalte)

Eigener Inhalt im Kopf der Aktionsspalte, geht vor `neuUrl`; auch mit `aktionsSpalte` vom Server nutzbar. Ohne Aktionsspalte entsteht wie bei `neuUrl` eine leere letzte Spalte.

```html
<data-table :columns="cols" ajax-url="/kunden/data" aktions-spalte="action">
    <template #kopf-aktionen>
        <a href="/kunden/create" class="btn btn-create">Neuer Kunde</a>
    </template>
</data-table>
```

Für den Standardfall reicht `neu-url="/kunden/create" neu-label="Neuer Kunde"`.

---

## Öffentliche Methoden (`ref`-Zugriff)

```ts
const dtRef = ref();

// DataTables-Instanz holen (für erweiterte API-Calls)
dtRef.value.getDtInstance();

// Neu zeichnen
dtRef.value.redraw();

// Ajax-Endpoint neu laden (server-side)
dtRef.value.reload(resetPaging = true);
```

---

## Beispiel: Client-side

```html
<script setup>
import { ref } from 'vue';

const columns = [
    { key: 'name',       label: 'Name' },
    { key: 'email',      label: 'E-Mail' },
    { key: 'created_at', label: 'Erstellt am', filterable: false },
];

const rows = ref([
    { id: 1, name: 'Max Mustermann', email: 'max@example.com', created_at: '2025-01-01' },
    { id: 2, name: 'Erika Muster',   email: 'erika@example.com', created_at: '2025-02-15' },
]);

function onEdit(row) {
    window.location.href = `/kunden/${row.id}/bearbeiten`;
}

function onDelete(row) {
    if (confirm(`${row.name} wirklich löschen?`)) {
        // Ajax-Call oder Form-Submit
    }
}
</script>

<template>
    <data-table
        :columns="columns"
        :rows="rows"
        :actions="['edit', 'delete']"
        :page-length="10"
        @edit="onEdit"
        @delete="onDelete"
    />
</template>
```

---

## Beispiel: Server-side (Yajra DataTables)

```html
<template>
    <data-table
        :columns="columns"
        ajax-url="/api/kunden/datatable"
        @show="row => $router.push(`/kunden/${row.id}`)"
        @edit="row => $router.push(`/kunden/${row.id}/edit`)"
        @delete="row => handleDelete(row)"
    />
</template>

<script setup>
const columns = [
    { key: 'name',  label: 'Name' },
    { key: 'email', label: 'E-Mail' },
    { key: 'stadt', label: 'Stadt' },
];
</script>
```

Server-seitiger Laravel-Controller (Yajra):

```php
use Yajra\DataTables\Facades\DataTables;

public function datatable(): JsonResponse
{
    $query = Kunde::query()->select(['id', 'name', 'email', 'stadt']);

    // Escaping übernimmt die Komponente (siehe „Server-side mit yajra“ oben)
    return DataTables::eloquent($query)->escapeColumns([])->toJson();
}
```

---

## ITHilbert-Listen-Konvention

Die Komponente erzwingt automatisch:

1. **Zeile 1 (Kopfzeile):** Spalten-Labels in `bg-gray-100`, Uppercase, dezentes Styling.
2. **Zeile 2 (Filter-Zeile):** Pro Spalte mit `filterable !== false` ein Input-Feld. Spalten-individuelle Filter triggern DataTables-Column-Search.
3. **Letzte Spalte (Aktionen):** Show / Edit / Delete Buttons mit identischen CSS-Klassen (`btn btn-show`, `btn btn-edit`, `btn btn-delete`) wie die eigenständigen Button-Komponenten (`button-show.vue`, `button-edit.vue`, `button-delete.vue`).
4. **„Neu“-Button:** steht im Kopf der Aktionsspalte (`neuUrl`/`neuLabel` oder Slot `#kopf-aktionen`), nicht über der Tabelle.
5. **Mobile-First:** `overflow-x-auto`-Container, DataTables `responsive: true`.

---

## Annahmen / Grenzen

- jQuery und DataTables.net werden als **globale Peer-Dependencies** vom Konsumprojekt bereitgestellt (`window.$` / `window.DataTable`). Das Package selbst importiert beides nicht.
- Vue Scoped Slots und DataTables.net-`render`-Callbacks leben in getrennten Rendering-Kontexten. Komplexes Vue-Markup in Zellen erfordert entweder den `render`-Callback (für einfaches HTML) oder einen separaten Mount-Punkt.
- Die Komponente hat kein eigenständiges CSS-Stylesheet. Alle Styles kommen aus Tailwind-Utility-Klassen im Template und aus den globalen `btn`-Klassen des Projekts.
