// Lösch-Button (button-delete) und Dialog-Insel (dialog-delete) sprechen über ein Ereignis; das Kit legt keine Globals an.
export const LOESCHEN_EREIGNIS = 'kit:delete';

const gebunden = new WeakSet();

export function initLoeschen(root = document) {
    if (gebunden.has(root)) return;
    gebunden.add(root);
    root.addEventListener('click', (e) => {
        const knopf = e.target?.closest?.('[data-kit-delete]');
        if (!knopf || !root.contains(knopf)) return;
        const ziel = globalThis.document;
        // kanal nur im detail, wenn der Knopf einen hat; so bleibt das Ereignis ohne Kanal wie bisher ({ id }).
        const kanal = knopf.getAttribute('data-kit-delete-kanal');
        const detail = { id: String(knopf.getAttribute('data-kit-delete')) };
        if (kanal) detail.kanal = kanal;
        ziel.dispatchEvent(new CustomEvent(LOESCHEN_EREIGNIS, { bubbles: true, detail }));
    });
}

// kanal: optionaler Name aus data-kit-delete-kanal (mehrere Dialoge je Seite); ohne Attribut null.
export function onLoeschen(callback, ziel = document) {
    const fn = (e) => callback({ id: e.detail.id, kanal: e.detail.kanal || null });
    ziel.addEventListener(LOESCHEN_EREIGNIS, fn);
    return () => ziel.removeEventListener(LOESCHEN_EREIGNIS, fn);
}

// Gehört das Ereignis zu diesem Dialog? Dialog mit Kanal X nur bei Kanal X, Dialog ohne Kanal nur bei Kanal null.
export function kanalPasst(dialogKanal, ereignisKanal) {
    return (dialogKanal || null) === (ereignisKanal || null);
}

// Ersetzt das letzte Pfadsegment der Route durch die (kodierte) ID; Query und Fragment bleiben.
export function loeschRoute(route, id) {
    const m = String(route).match(/^([^?#]*)(.*)$/);
    const pfad = m[1];
    return pfad.slice(0, pfad.lastIndexOf('/') + 1) + encodeURIComponent(id) + m[2];
}

// Zustandslogik des Lösch-Dialogs (dialog-delete). Zwei Öffnungswege:
// - Kit-Ereignis (button-delete): oeffnenPerEreignis(id) merkt die Route genau für diesen Öffnungsvorgang.
// - Alter Weg der Hosts: overlay.classList.remove('hidden') von außen plus globale deleteID.
// Offen/zu steht nur am Overlay (Klasse `hidden`), damit der alte Weg ohne eigenen Zustand wirkt.
// Nach Schließen oder Absenden ist die Ereignis-Route vergessen; danach gilt wieder deleteID.
export function erzeugeLoeschDialog({ route, overlay, formular, globalThis: host }) {
    let ereignisRoute = null;

    const basisRoute = () => String((typeof route === 'function' ? route() : route) ?? '');

    function schliessen() {
        overlay?.classList.add('hidden');
        ereignisRoute = null;
    }

    function oeffnenPerEreignis(id) {
        ereignisRoute = loeschRoute(basisRoute(), String(id));
        overlay?.classList.remove('hidden');
    }

    function routeDesAltenWegs() {
        const id = host?.deleteID;
        if (id === undefined || id === null || id === '') return null;
        return loeschRoute(basisRoute(), String(id));
    }

    function bestaetigen() {
        const ziel = ereignisRoute ?? routeDesAltenWegs();
        schliessen();
        if (!ziel) return;
        const form = formular?.() ?? null;
        if (!form) return;
        form.setAttribute('action', ziel);
        form.submit();
    }

    return { oeffnenPerEreignis, bestaetigen, schliessen };
}
