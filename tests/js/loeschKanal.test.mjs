// Tests für den Lösch-Dialog mit Kanal (Spec loesch-dialog-kanal, #4350: AK2, AK3).
//
// Vertrag:
//   button-delete: data-kit-delete="<id>", optional data-kit-delete-kanal="<kanal>".
//   initLoeschen(): kit:delete detail = { id: String, kanal: String|null }; onLoeschen-Callback bekommt { id, kanal }.
//   Kern-Dialog [data-kit-delete-dialog] mit data-kanal="<kanal>" nutzt das Formular #formDelete-<kanal> und öffnet
//   nur bei gleichem Kanal; ohne data-kanal nutzt er #formDelete und öffnet nur bei kanal null.
import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { h, installiere } from './fake-dom.mjs';

let doc;

// Import je Test, damit ein fehlendes Verhalten den einzelnen Test rot macht.
const ladenLoeschen = () => import('../../js/loeschen.js');
const ladenDialog = () => import('../../js/loesch-dialog.js');

const knopf = (id, kanal) =>
    h('button', kanal === undefined ? { 'data-kit-delete': id } : { 'data-kit-delete': id, 'data-kit-delete-kanal': kanal });

// Markup wie src/Views/kit/kern/dialog-delete.blade.php plus Formular der Component.
function baueDialog(route, kanal) {
    const gesendet = [];
    const formular = h('form', { id: kanal ? `formDelete-${kanal}` : 'formDelete', method: 'POST' });
    formular.submit = () => gesendet.push(formular.getAttribute('action'));
    const bestaetigen = h('button', { type: 'button', 'data-variant': 'delete', 'data-kit-delete-bestaetigen': '' }, 'Löschen');
    const attrs = { class: 'kit-dialog', 'data-kit-delete-dialog': '', 'data-route': route, hidden: '' };
    if (kanal) attrs['data-kanal'] = kanal;
    const wurzel = h(
        'div',
        attrs,
        h('div', { class: 'kit-dialog__overlay', 'data-kit-delete-abbrechen': '' }),
        h(
            'div',
            { class: 'kit-dialog__content', role: 'dialog' },
            h('h2', {}, 'Titel'),
            h('button', { type: 'button', 'data-variant': 'cancel', 'data-kit-delete-abbrechen': '' }, 'Abbrechen'),
            bestaetigen,
        ),
    );
    doc.body.append(wurzel, formular);
    return { wurzel, formular, bestaetigen, gesendet };
}

beforeEach(() => {
    doc = installiere();
});

describe('Lösch-Ereignis mit Kanal', () => {
    // AK2
    test('Klick auf Knopf mit Kanal meldet kit:delete mit { id, kanal } und onLoeschen reicht kanal weiter', async () => {
        const { initLoeschen, onLoeschen, LOESCHEN_EREIGNIS } = await ladenLoeschen();
        const b = knopf('7', 'beleg');
        doc.body.append(b);
        initLoeschen(doc);
        const details = [];
        doc.addEventListener(LOESCHEN_EREIGNIS, (e) => details.push(e.detail));
        const empfangen = [];
        onLoeschen((e) => empfangen.push(e), doc);

        b.click();

        assert.deepEqual(details, [{ id: '7', kanal: 'beleg' }]);
        assert.deepEqual(empfangen, [{ id: '7', kanal: 'beleg' }]);
    });

    // AK2
    test('ohne data-kit-delete-kanal ist kanal null', async () => {
        const { initLoeschen, onLoeschen } = await ladenLoeschen();
        const b = knopf('7');
        doc.body.append(b);
        initLoeschen(doc);
        const empfangen = [];
        onLoeschen((e) => empfangen.push(e), doc);

        b.click();

        assert.deepEqual(empfangen, [{ id: '7', kanal: null }]);
    });
});

describe('Zwei Kern-Dialoge auf einer Seite', () => {
    function seite(initLoeschDialog) {
        const verfahren = baueDialog('/verfahren/0');
        const beleg = baueDialog('/belege/0', 'beleg');
        const bBeleg = knopf('5', 'beleg');
        const bVerfahren = knopf('3');
        doc.body.append(bBeleg, bVerfahren);
        initLoeschDialog(doc);
        return { verfahren, beleg, bBeleg, bVerfahren };
    }

    // AK3
    test('Knopf mit Kanal beleg öffnet nur den Beleg-Dialog und Löschen sendet #formDelete-beleg', async () => {
        const { initLoeschDialog } = await ladenDialog();
        const { verfahren, beleg, bBeleg } = seite(initLoeschDialog);

        bBeleg.click();

        assert.equal(beleg.wurzel.hidden, false, 'Beleg-Dialog offen');
        assert.equal(verfahren.wurzel.hidden, true, 'Verfahrens-Dialog bleibt zu');
        beleg.bestaetigen.click();
        assert.equal(beleg.formular.getAttribute('action'), '/belege/5');
        assert.deepEqual(beleg.gesendet, ['/belege/5']);
        assert.deepEqual(verfahren.gesendet, []);
        assert.equal(verfahren.formular.getAttribute('action'), null);
    });

    // AK3
    test('Knopf ohne Kanal öffnet nur den Verfahrens-Dialog und Löschen sendet #formDelete', async () => {
        const { initLoeschDialog } = await ladenDialog();
        const { verfahren, beleg, bVerfahren } = seite(initLoeschDialog);

        bVerfahren.click();

        assert.equal(verfahren.wurzel.hidden, false, 'Verfahrens-Dialog offen');
        assert.equal(beleg.wurzel.hidden, true, 'Beleg-Dialog bleibt zu');
        verfahren.bestaetigen.click();
        assert.deepEqual(verfahren.gesendet, ['/verfahren/3']);
        assert.deepEqual(beleg.gesendet, []);
        assert.equal(beleg.formular.getAttribute('action'), null);
    });
});
