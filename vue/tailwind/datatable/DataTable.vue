<template>
    <div class="overflow-x-auto w-full">
        <table ref="tableRef" class="w-full text-sm text-left text-gray-700 border-collapse">
            <thead>
                <!-- Zeile 1: Spalten-Überschriften -->
                <tr class="bg-gray-100 text-gray-600 uppercase text-xs tracking-wider">
                    <th
                        v-for="col in columns"
                        :key="col.key"
                        class="px-4 py-3 border-b border-gray-200 font-semibold whitespace-nowrap"
                    >
                        {{ col.label }}
                    </th>
                    <th
                        v-if="hasActions || aktionsSpalte || leereSpalte"
                        class="px-4 py-3 border-b border-gray-200 font-semibold whitespace-nowrap text-right"
                    >
                        <template v-if="!slots['kopf-aktionen'] && !neuUrl">{{ actionsLabel }}</template>
                        <slot v-else-if="slots['kopf-aktionen']" name="kopf-aktionen" />
                        <a v-else :href="neuUrl" class="btn btn-create normal-case tracking-normal" :title="neuLabel">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            {{ neuLabel }}
                        </a>
                    </th>
                </tr>
                <!-- Zeile 2: Filter-Zeile -->
                <tr class="bg-white">
                    <th
                        v-for="col in columns"
                        :key="'filter-' + col.key"
                        class="px-2 py-2 border-b border-gray-200"
                    >
                        <input
                            v-if="col.filterable !== false"
                            type="text"
                            :placeholder="'Filtern...'"
                            class="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 bg-white"
                            @input="onFilterInput($event, col.key)"
                        />
                    </th>
                    <th v-if="hasActions || aktionsSpalte || leereSpalte" class="px-2 py-2 border-b border-gray-200"></th>
                </tr>
            </thead>
            <tbody :class="{ 'cursor-pointer': zeilenLink }" @click="onZeilenKlick">
                <!-- Wird von DataTables.net befüllt (client-side: rows-Prop; server-side: ajaxUrl) -->
            </tbody>
        </table>

        <!-- Leere-Tabelle-Hinweis (wird von DataTables überschrieben) -->
        <div v-if="!dtInitialized" class="py-8 text-center text-gray-400 text-sm">
            Daten werden geladen...
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue';
import { baueOptionen } from './optionen.mjs';
import { zeilenUrl, klickIstZeilenKlick } from './zeilenLink.mjs';

// ─── Typen ────────────────────────────────────────────────────────────────────

export interface ColumnDefinition {
    /** Eindeutiger Schlüssel, entspricht dem Datenfeldnamen (z.B. "name", "created_at") */
    key: string;
    /** Anzeigetitel in der Kopfzeile */
    label: string;
    /**
     * Anzeige, wenn der Zellwert null/undefined ist. Wird als HTML eingesetzt
     * (stammt aus der Spalten-Konfiguration, nicht aus Nutzerdaten).
     */
    defaultContent?: string;
    /**
     * Ob diese Spalte einen Filter-Input bekommt.
     * Default: true. Auf false setzen für berechnete / Icon-Spalten.
     */
    filterable?: boolean;
    /**
     * Ob DataTables diese Spalte sortierbar macht.
     * Default: true.
     */
    sortable?: boolean;
    /**
     * Zellwert als HTML einsetzen (Opt-in). Default: false – der Wert erscheint als Text (escaped).
     * Nur setzen, wenn die Daten vertrauenswürdig oder serverseitig escaped sind.
     */
    html?: boolean;
    /**
     * Optionale Render-Funktion (DataTables-Spalten-Render-API).
     * Signatur: (data, type, row) => string
     * Das Ergebnis wird unverändert eingesetzt (Escaping verantwortet der Host); gewinnt gegenüber `html`.
     * Nur für client-side Modus nutzbar.
     */
    render?: (data: unknown, type: string, row: Record<string, unknown>) => string;
}

export type ActionType = 'show' | 'edit' | 'delete';

export interface DataTableProps {
    /** Spalten-Definitionen */
    columns: ColumnDefinition[];
    /** Server-side: URL zum Yajra-DataTables-Endpoint */
    ajaxUrl?: string;
    /** Client-side: Array von Datenobjekten */
    rows?: Record<string, unknown>[];
    /**
     * Aktionen die in der letzten Spalte angezeigt werden (Default-Buttons).
     * Wird ignoriert, wenn der #actions-Slot belegt ist.
     */
    actions?: ActionType[];
    /** Beschriftung der Aktions-Kopfzelle. Default: "Aktionen" */
    actionsLabel?: string;
    /**
     * Anzahl der Zeilen pro Seite. Default: 25.
     */
    pageLength?: number;
    /**
     * Sprache für DataTables (Standard: Deutsch).
     * Vollständiges DataTables language-Objekt kann übergeben werden.
     */
    language?: Record<string, unknown>;
    /**
     * Zusätzliche DataTables-Optionen. Werden mit den internen Optionen gemergt.
     * Vorsicht: columns, ajax, data und serverSide werden intern gesetzt (ajaxUrl/rows/columns) und
     * hier nicht überschrieben; alle anderen Schlüssel überschreiben die internen Vorgaben.
     */
    datatableOptions?: Record<string, unknown>;
    /**
     * Name eines Datenfelds mit fertigem Aktions-HTML vom Server (z. B. Yajra addColumn('action', …)).
     * Wird als letzte Spalte angehängt und ersetzt die Standard-Buttons. Das HTML wird unverändert
     * eingesetzt (Escaping verantwortet der Konsument).
     */
    aktionsSpalte?: string;
    /** URL-Vorlage mit `:id`, z. B. "/users/:id/edit". Ein Klick auf eine Zeile öffnet die URL. */
    zeilenLink?: string;
    /**
     * URL zum Anlegen eines Datensatzes. Setzt einen „Neu“-Button (wie kit::button-create) in den Kopf
     * der Aktionsspalte; gibt es keine Aktionsspalte, bekommt die Tabelle dafür eine leere letzte Spalte.
     */
    neuUrl?: string;
    /** Beschriftung des „Neu“-Buttons. Default: "Neu" */
    neuLabel?: string;
}

// ─── Props & Emits ────────────────────────────────────────────────────────────

const props = withDefaults(defineProps<DataTableProps>(), {
    actions: () => ['show', 'edit', 'delete'],
    actionsLabel: 'Aktionen',
    pageLength: 25,
    neuLabel: 'Neu',
});

/**
 * Events die die Komponente emittiert.
 * Das Konsumprojekt hängt seine Routen/Handler an diese Events.
 *
 * @emit show   - Zeigen-Button geklickt  → row-Objekt
 * @emit edit   - Bearbeiten-Button geklickt → row-Objekt
 * @emit delete - Löschen-Button geklickt → row-Objekt
 */
const emit = defineEmits<{
    (e: 'show', row: Record<string, unknown>): void;
    (e: 'edit', row: Record<string, unknown>): void;
    (e: 'delete', row: Record<string, unknown>): void;
}>();

// ─── Slots ────────────────────────────────────────────────────────────────────

/**
 * #actions-Slot (scoped): überschreibt die Default-Buttons vollständig.
 * Slot-Props: { row }
 *
 * Beispiel:
 *   <data-table ...>
 *     <template #actions="{ row }">
 *       <a :href="`/rechnungen/${row.id}`" class="...">Öffnen</a>
 *     </template>
 *   </data-table>
 */
const slots = defineSlots<{
    actions?(props: { row: Record<string, unknown> }): unknown;
    /** Inhalt der Kopfzelle der Aktionsspalte (z. B. eigener „Neu“-Button); geht vor `neuUrl`. */
    'kopf-aktionen'?(props: Record<string, never>): unknown;
}>();

// ─── Template-Refs & State ────────────────────────────────────────────────────

const tableRef = ref<HTMLTableElement | null>(null);
const dtInitialized = ref(false);

// Speichert die DataTables-Instanz – Typ 'any', da DataTables keine offizielle TS-Deklaration mitbringt
// und die Peer-Dependency nicht hart verdrahtet werden soll.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let dtInstance: any = null;

// ─── Computed ─────────────────────────────────────────────────────────────────

const hasActions = computed<boolean>(() => {
    if (props.aktionsSpalte) {
        return false;
    }
    return (props.actions && props.actions.length > 0) || !!slots.actions;
});

/** Eigene leere letzte Spalte nur für den Kopf-Button, wenn es keine Aktionsspalte gibt. */
const leereSpalte = computed<boolean>(() =>
    !hasActions.value && !props.aktionsSpalte && (!!props.neuUrl || !!slots['kopf-aktionen']),
);

const hasShowAction = computed(() => props.actions?.includes('show'));
const hasEditAction = computed(() => props.actions?.includes('edit'));
const hasDeleteAction = computed(() => props.actions?.includes('delete'));

// ─── Standardsprache (Deutsch) ────────────────────────────────────────────────

const defaultLanguage: Record<string, unknown> = {
    sEmptyTable:     'Keine Daten vorhanden',
    sInfo:           '_START_ bis _END_ von _TOTAL_ Einträgen',
    sInfoEmpty:      '0 bis 0 von 0 Einträgen',
    sInfoFiltered:   '(gefiltert von _MAX_ Einträgen)',
    sLengthMenu:     '_MENU_ Einträge anzeigen',
    sLoadingRecords: 'Wird geladen...',
    sProcessing:     'Bitte warten...',
    sSearch:         'Suche:',
    sZeroRecords:    'Keine Einträge vorhanden',
    oPaginate: {
        sFirst:    'Erste',
        sLast:     'Letzte',
        sNext:     'Nächste',
        sPrevious: 'Zurück',
    },
    oAria: {
        sSortAscending:  ': aktivieren, um Spalte aufsteigend zu sortieren',
        sSortDescending: ': aktivieren, um Spalte absteigend zu sortieren',
    },
};

// ─── Filter-Logik ─────────────────────────────────────────────────────────────

/**
 * Mappt Spalten-Key → DataTables column-Index, um gezielt die korrekte Spalte zu filtern.
 */
const columnIndexMap = computed<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    props.columns.forEach((col, idx) => {
        map[col.key] = idx;
    });
    return map;
});

function onZeilenKlick(event: MouseEvent): void {
    if (!props.zeilenLink || !dtInstance || !klickIstZeilenKlick(event.target as Element | null)) {
        return;
    }
    const tr = (event.target as Element).closest('tr');
    if (!tr) {
        return;
    }
    const url = zeilenUrl(props.zeilenLink, dtInstance.row(tr).data());
    if (url) {
        window.location.assign(url);
    }
}

function onFilterInput(event: Event, key: string): void {
    if (!dtInstance) {
        return;
    }
    const value = (event.target as HTMLInputElement).value;
    const colIndex = columnIndexMap.value[key];
    if (colIndex !== undefined) {
        dtInstance.column(colIndex).search(value).draw();
    }
}

// ─── DataTables Initialisierung ───────────────────────────────────────────────

/**
 * Prüft ob jQuery und DataTable global verfügbar sind (Peer-Dependency-Annahme:
 * das Konsumprojekt stellt window.$ und window.DataTable via datatable.js bereit).
 */
function resolveDataTable(): unknown {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    if (typeof w.DataTable === 'function') {
        return w.DataTable;
    }
    if (typeof w.$ === 'function' && typeof w.$.fn?.DataTable === 'function') {
        return w.$.fn.DataTable;
    }
    return null;
}

/**
 * Rendert Aktions-Buttons in allen Zellen nach einem DataTables draw.
 * Nutzt delegierte Event-Listener (einmalig registriert, nicht je Zeile).
 */
function renderActionCells(): void {
    if (!tableRef.value) {
        return;
    }
    const cells = tableRef.value.querySelectorAll<HTMLDivElement>('[data-actions-cell]');
    cells.forEach((cell) => {
        if (cell.dataset.rendered === '1') {
            return;
        }
        cell.dataset.rendered = '1';

        let row: Record<string, unknown> = {};
        try {
            row = JSON.parse(cell.dataset.row ?? '{}');
        } catch {
            row = {};
        }

        // Slot hat Vorrang — wird nach Mount via Vue teleportiert (nicht möglich in DataTables render-Callback).
        // Daher: wenn kein Slot → Default-Buttons als HTML; wenn Slot → Konsumprojekt muss selbst rendern.
        // Hinweis: Scoped Slots können in DataTables-render-Callbacks nicht direkt genutzt werden.
        // Der #actions-Slot ist für den Fall gedacht, dass der Konsument kein DataTables einsetzt
        // oder die Aktionszelle komplett mit eigenem Vue-Markup übernehmen will.
        // Default-Fallback: Buttons als einfache HTML-Anchor/Buttons mit CSS-Klassen.
        // Inline-SVG-Definitionen (kein Font Awesome / kein CDN — DSGVO-konform, currentColor erbt .btn-*-Textfarbe)
        const svgShow   = '<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
        const svgEdit   = '<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
        const svgDelete = '<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';

        if (hasShowAction.value) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-show';
            btn.title = 'Anzeigen';
            btn.innerHTML = svgShow;
            btn.addEventListener('click', () => emit('show', row));
            cell.appendChild(btn);
        }

        if (hasEditAction.value) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-edit';
            btn.title = 'Bearbeiten';
            btn.innerHTML = svgEdit;
            btn.addEventListener('click', () => emit('edit', row));
            cell.appendChild(btn);
        }

        if (hasDeleteAction.value) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-delete';
            btn.title = 'Löschen';
            btn.innerHTML = svgDelete;
            btn.addEventListener('click', () => emit('delete', row));
            cell.appendChild(btn);
        }
    });
}

function initDataTable(): void {
    if (!tableRef.value) {
        return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const DT: any = resolveDataTable();
    if (!DT) {
        console.error(
            '[DataTable] DataTables.net ist nicht global verfügbar. '
            + 'Stelle sicher, dass datatable.js importiert wurde (window.DataTable oder window.$.fn.DataTable).',
        );
        return;
    }

    const options = baueOptionen({
        columns:          props.columns,
        hasActions:       hasActions.value,
        pageLength:       props.pageLength,
        language:         props.language,
        datatableOptions: props.datatableOptions,
        ajaxUrl:          props.ajaxUrl,
        rows:             props.rows,
        aktionsSpalte:    props.aktionsSpalte,
        leereSpalte:      leereSpalte.value,
    }, defaultLanguage);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    if (typeof w.$ === 'function') {
        // jQuery-Wrapper (datatables.net-dt bevorzugt diesen Pfad)
        dtInstance = w.$(tableRef.value).DataTable(options);
    } else {
        // Direkter DataTable-Aufruf (datatables.net ohne jQuery)
        dtInstance = new DT(tableRef.value, options);
    }

    // Nach jedem draw → Aktions-Buttons rendern
    dtInstance.on('draw', () => {
        renderActionCells();
    });

    // Ersten draw abwarten
    renderActionCells();
    dtInitialized.value = true;
}

// ─── Lifecycle ────────────────────────────────────────────────────────────────

onMounted(() => {
    initDataTable();
});

onBeforeUnmount(() => {
    if (dtInstance) {
        dtInstance.destroy(true);
        dtInstance = null;
    }
});

// Wenn rows per Prop aktualisiert werden (client-side Reaktivität)
watch(
    () => props.rows,
    (newRows) => {
        if (dtInstance && newRows) {
            dtInstance.clear();
            dtInstance.rows.add(newRows);
            dtInstance.draw();
        }
    },
    { deep: true },
);

// ─── Öffentliche API (expose) ─────────────────────────────────────────────────

defineExpose({
    /**
     * Gibt die rohe DataTables-Instanz zurück, falls das Konsumprojekt
     * erweiterte DataTables-API-Calls benötigt (z.B. dtInstance.ajax.reload()).
     */
    getDtInstance: () => dtInstance,
    /** Erzwingt einen DataTables-Redraw. */
    redraw: () => dtInstance?.draw(),
    /** Leert die Tabelle und lädt neu (server-side). */
    reload: (resetPaging = true) => dtInstance?.ajax?.reload(null, resetPaging),
});
</script>
