<!-- spec-status: ungeprueft -->
# Lösch-Dialog: mehrere Dialoge je Seite (Kanal)

## Zweck
Eine Seite kann mehrere Lösch-Dialoge haben (z. B. Verfahren und Beleg). Bisher öffnet das Ereignis `kit:delete` jeden Dialog der Seite, und zwei Dialoge erzeugen doppelte IDs. Mit der optionalen Prop `kanal` an `button-delete` und `dialog-delete` öffnet ein Klick nur den Dialog desselben Kanals, und jeder Dialog hat eigene IDs. Ohne `kanal` bleibt alles wie bisher.

Herkunft: #4350 (Anlass app-kanzlei #4291); ergänzt [Lösch-Dialog (Blade)](loesch-dialog-blade.md) und [Sprachdateien](dialog-delete-sprache.md).

Arbeitsdateien: [`.project/auftraege/loesch-dialog-kanal/`](../../auftraege/loesch-dialog-kanal/)

## Regeln
- `kanal` ist ein kurzer Name aus Buchstaben, Ziffern, `-` und `_` (z. B. `beleg`). Ein anderer Wert ist ein Programmierfehler: `button-delete` und `dialog-delete` werfen `InvalidArgumentException` (#4354), statt den Kanal still zu ignorieren (sonst öffnete wieder der Dialog ohne Kanal).
- Ein Dialog mit Kanal `X` öffnet nur bei Knöpfen mit Kanal `X`. Ein Dialog ohne Kanal öffnet nur bei Knöpfen ohne Kanal.
- IDs mit Kanal `X`: Formular `formDelete-X`, Vue-Overlay `myModalDelete-X`, Vue-Buttons `DialogDeleteButton1-X`/`DialogDeleteButton2-X`, Kern-Titel `kit-dialog-delete-titel-X`. Ohne Kanal bleiben `formDelete`, `myModalDelete`, `DialogDeleteButton1/2`, `kit-dialog-delete-titel`.
- `kit:delete` trägt `kanal` im `detail` nur, wenn der Knopf einen Kanal hat; ohne Kanal bleibt `detail` `{ id }` wie bisher (AK6). `onLoeschen()` liefert immer `{ id, kanal }`, ohne Kanal `null`.
- Der bisherige Öffnungsweg (globale `deleteID`, `#myModalDelete`) gilt nur für den Dialog ohne Kanal.

## Akzeptanzkriterien
- **AK1** Gegeben `<x-kit::button-delete value="7" kanal="beleg" />` (Themes `kern`, `bootstrap5`, `tailwind`), Wenn gerendert, Dann trägt der Button `data-kit-delete="7"` und `data-kit-delete-kanal="beleg"`; ohne `kanal` fehlt `data-kit-delete-kanal`.
- **AK2** Gegeben ein Klick auf einen Knopf mit `data-kit-delete="7"` und `data-kit-delete-kanal="beleg"`, Wenn `initLoeschen()` läuft, Dann meldet `kit:delete` `{ id: "7", kanal: "beleg" }`, und `onLoeschen` reicht `kanal` an den Callback weiter; ohne Attribut ist `kanal` `null`.
- **AK3** Gegeben zwei Kern-Dialoge auf einer Seite (`<x-kit::dialog-delete :route="'/verfahren/0'" />` und `<x-kit::dialog-delete kanal="beleg" :route="'/belege/0'" />`) und `initLoeschDialog()`, Wenn der Knopf mit Kanal `beleg` und ID `5` geklickt wird, Dann ist nur der Beleg-Dialog offen, und „Löschen“ sendet `#formDelete-beleg` mit `action` `/belege/5`; wird der Knopf ohne Kanal mit ID `3` geklickt, ist nur der Verfahrens-Dialog offen und „Löschen“ sendet `#formDelete` mit `action` `/verfahren/3`.
- **AK4** Gegeben die Vue-Insel `dialog-delete` (Theme `tailwind`) zweimal, einmal mit Prop `kanal: "beleg"`, Wenn ein Knopf mit Kanal `beleg` geklickt wird, Dann öffnet nur diese Insel und „Löschen“ sendet `#formDelete-beleg` mit der Beleg-Route; die Insel ohne Kanal bleibt zu.
- **AK5** Gegeben `<x-kit::dialog-delete kanal="beleg" route="/b/0" />` in den Themes `kern`, `bootstrap5`, `tailwind`, Wenn gerendert, Dann heißt das Formular `formDelete-beleg`; bei `kern` trägt die Wurzel `data-kanal="beleg"` und der Titel `id="kit-dialog-delete-titel-beleg"` (mit passendem `aria-labelledby`); bei den Vue-Themes steht `kanal` in `data-props`, und die Insel rendert `myModalDelete-beleg`, `DialogDeleteButton1-beleg`, `DialogDeleteButton2-beleg`. Zwei Dialoge mit verschiedenem Kanal auf einer Seite erzeugen keine doppelte ID.
- **AK6** Gegeben kein `kanal`, Wenn gerendert bzw. geklickt wird, Dann bleiben Markup, IDs, `data-props` und Verhalten wie bisher: die bestehenden Tests `tests/Feature/KitComponents/DialogDeleteTest.php`, `DialogDeleteSelektorenTest.php`, `DialogDeleteSpracheTest.php`, `tests/Unit/HButtonDeleteTest.php`, `tests/js/loeschen.test.mjs`, `tests/js/loeschDialog.test.mjs`, `tests/js/loeschDialogFokus.test.mjs` sind unverändert grün.
- **AK7** Gegeben README und CHANGELOG, Wenn gelesen, Dann beschreibt die README im Abschnitt „Lösch-Button und Lösch-Dialog“ die Prop `kanal` mit Beispiel für zwei Dialoge, und der CHANGELOG hat einen Abschnitt `1.20.0` mit dieser Änderung (#4350).

- **AK8** (#4354) Gegeben `kanal` mit einem Zeichen außerhalb von Buchstaben, Ziffern, `-`, `_` (z. B. `a"b`, `a b`, `ä`), Wenn `button-delete` oder `dialog-delete` gerendert wird (Themes `kern`, `bootstrap5`, `tailwind`), Dann bricht das Rendern mit einer Ausnahme ab, deren Meldung `kanal` nennt; ein leerer `kanal` gilt als „kein Kanal“.
- **AK9** (#4354) Gegeben die Vue-Insel `dialog-delete` mit `kanal: "beleg"` und eine globale `deleteID`, Wenn das Overlay über den alten Weg (Klasse `hidden` entfernen) geöffnet und „Löschen“ geklickt wird, Dann wird kein Formular gesendet; die Insel ohne Kanal sendet auf demselben Weg `#formDelete` mit der Route aus `deleteID`.

## Nicht-Ziele
- Vue-Dialoge der Themes `bootstrap4`/`bootstrap5` unter `vue/bootstrap*/dialog/delete.vue` (jQuery, nutzen `kit:delete` nicht).
- Vue-Komponente `vue/*/buttons/button-delete.vue` (gibt kein `data-kit-delete` aus).

## Offene Punkte
- Review-Fund „kann“ (#4354): Die Vue-Insel setzt die Kanal-IDs in `onMounted`; eine `:id`-Bindung scheitert am bestehenden Quelltext-Test (`id="myModalDelete"` wörtlich im Template). Bleibt bewusst so.
