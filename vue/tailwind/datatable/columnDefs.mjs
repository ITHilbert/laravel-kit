/**
 * Baut die DataTables column-Definitionen für die DataTable-Komponente.
 * Reines ES-Modul ohne Abhängigkeiten (per `node --test` prüfbar).
 */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escaped & < > " ' ; null/undefined ergeben eine leere Zelle. */
function escapeText(value) {
    if (value === null || value === undefined) {
        return '';
    }
    return String(value).replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

/** Standard-Render: Anzeige als Text, alle anderen Typen (sort/type/filter) Rohwert. */
function textRender(data, type) {
    return type === 'display' ? escapeText(data) : data;
}

/**
 * Wie textRender, gibt bei null/undefined aber den Rohwert zurück,
 * damit DataTables das eigene defaultContent der Spalte einsetzt.
 */
function textRenderMitDefault(data, type) {
    if (data === null || data === undefined) {
        return data;
    }
    return textRender(data, type);
}

function renderFor(col) {
    if (col.render) {
        return col.render;
    }
    if (col.html === true) {
        return undefined;
    }
    return col.defaultContent !== undefined ? textRenderMitDefault : textRender;
}

/**
 * @param {Array<{key: string, sortable?: boolean, html?: boolean, render?: Function, defaultContent?: string}>} columns
 * @param {boolean} hasActions hängt die Aktionsspalte als letzte Definition an
 * @param {string} [aktionsSpalte] Datenfeld mit fertigem Aktions-HTML vom Server; ersetzt die Standard-Aktionsspalte
 * @param {boolean} [leereSpalte] hängt ohne Aktionsspalte eine leere letzte Spalte an (Platz für den Kopf-Button)
 * @returns {unknown[]}
 */
export function buildColumnDefs(columns, hasActions, aktionsSpalte, leereSpalte) {
    const defs = columns.map((col) => ({
        data: col.key,
        orderable: col.sortable !== false,
        render: renderFor(col),
        defaultContent: col.defaultContent ?? '',
    }));

    if (aktionsSpalte) {
        // Ohne render: der Zellwert erscheint unverändert als HTML (Konsument verantwortet es).
        defs.push({ data: aktionsSpalte, orderable: false, searchable: false });
        return defs;
    }

    if (hasActions) {
        defs.push({
            data: null,
            orderable: false,
            searchable: false,
            defaultContent: '',
            // Container für die Aktions-Buttons; Inhalt wird nach dem Draw gesetzt.
            render: (_data, _type, row) => {
                const rowJson = JSON.stringify(row).replace(/'/g, '&#39;');
                return `<div class="flex items-center justify-end gap-1" data-actions-cell data-row='${rowJson}'></div>`;
            },
        });
        return defs;
    }

    if (leereSpalte) {
        defs.push({ data: null, orderable: false, searchable: false, defaultContent: '' });
    }

    return defs;
}
