# Prüfung: loesch-dialog-kanal — 2026-12-19
Bereich `1.19.0..main` (Tag 1.20.0 auf main), Spec `.project/specs/features/loesch-dialog-kanal.md`, Task #4350.

| Kriterium / Aussage (Zitat) | Ergebnis | Nachweis |
|---|---|---|
| Regel „`kanal` ist ein kurzer Name aus Buchstaben, Ziffern, `-` und `_`“ | teilweise | nicht durchgesetzt; mit anderen Zeichen weicht `formDelete-…` (doppelt escaped, `$attributes->get('kanal')` + `{{ }}`) von `data-kanal` ab, `querySelector('[id="…"]')` wirft bei `"` (Sonde per Blade::render, s. Sicherheit) |
| Regel „Er wird escaped ausgegeben.“ | bestanden | Sonde `kanal='a"><b>x'` in kern/bootstrap5/tailwind: alle Ausgaben escaped (`&quot;&gt;&lt;`), kein `<b>` im HTML |
| Regel „Dialog mit Kanal `X` öffnet nur bei Knöpfen mit Kanal `X`“ | bestanden | `kanalPasst()` in js/loeschen.js; loeschKanal.test.mjs, dialog-delete-kanal.test.ts grün; echter Chrome (browser-lauf): Klick `#bb` → nur `[data-kanal="beleg"]` sichtbar |
| Regel „Dialog ohne Kanal öffnet nur bei Knöpfen ohne Kanal“ | bestanden | echter Chrome: Klick `#bb` → Dialog ohne Kanal 0 sichtbar; Vitest „Ereignis ohne Kanal öffnet nur die Insel ohne Kanal“ grün |
| Regel IDs mit Kanal `formDelete-X`, `myModalDelete-X`, `DialogDeleteButton1-X`/`2-X`, `kit-dialog-delete-titel-X` | bestanden | DialogDeleteKanalTest (AK5), dialog-delete-kanal.test.ts grün; gerendertes Kern-HTML: `kit-dialog-delete-titel-beleg`, `formDelete-beleg` |
| Regel „Ohne Kanal bleiben `formDelete`, `myModalDelete`, `DialogDeleteButton1/2`, `kit-dialog-delete-titel`“ | bestanden | Kern-HTML ohne Kanal: `kit-dialog-delete-titel`, `formDelete`; Vitest: `myModalDelete`, `#DialogDeleteButton1` |
| Regel „`kit:delete` trägt `kanal` im `detail` nur, wenn der Knopf einen Kanal hat; ohne Kanal bleibt `detail` `{ id }`“ | bestanden | js/loeschen.js setzt `detail.kanal` nur bei Attribut; loeschen.test.mjs (unverändert) grün |
| Regel „`onLoeschen()` liefert immer `{ id, kanal }`, ohne Kanal `null`“ | bestanden | loeschKanal.test.mjs „ohne data-kit-delete-kanal ist kanal null“ grün |
| Regel „bisheriger Öffnungsweg (globale `deleteID`, `#myModalDelete`) gilt nur für den Dialog ohne Kanal“ | teilweise | Code: delete.vue übergibt `globalThis: null` bei Kanal; kein Test dafür |
| AK1 „Button trägt `data-kit-delete="7"` und `data-kit-delete-kanal="beleg"`“ (kern, bootstrap5, tailwind) | bestanden | DialogDeleteKanalTest `test_ak1…` je Theme (XPath) grün; Sonde: Attribut in allen drei Themes |
| AK1 „ohne `kanal` fehlt `data-kit-delete-kanal`“ | bestanden | `test_ak1…` Gegenprobe ohne kanal grün |
| AK2 „meldet `kit:delete` `{ id: "7", kanal: "beleg" }`“ | bestanden | loeschKanal.test.mjs (deepEqual auf detail) grün |
| AK2 „und `onLoeschen` reicht `kanal` an den Callback weiter“ | bestanden | dito, `empfangen` = `{ id:'7', kanal:'beleg' }` |
| AK2 „ohne Attribut ist `kanal` `null`“ | bestanden | loeschKanal.test.mjs grün |
| AK3 „Knopf mit Kanal `beleg`, ID 5 → nur der Beleg-Dialog offen“ | bestanden | echter Chrome (gerendertes Kern-Markup, `initLoeschDialog()`): Beleg-Dialog 1 sichtbar, Dialog ohne Kanal 0; node-Test grün |
| AK3 „„Löschen“ sendet `#formDelete-beleg` mit `action` `/belege/5`“ | bestanden | echter Chrome: `SUBMIT formDelete-beleg /belege/5` (submit abgefangen) |
| AK3 „Knopf ohne Kanal, ID 3 → nur der Verfahrens-Dialog offen“ | bestanden | node-Test (Beleg-Wurzel bleibt `hidden`) grün; echter Chrome: Bestätigen im einzigen offenen Dialog sendet `formDelete` |
| AK3 „„Löschen“ sendet `#formDelete` mit `action` `/verfahren/3`“ | bestanden | echter Chrome: `SUBMIT formDelete /verfahren/3` |
| AK4 „nur diese Insel öffnet“ | bestanden | Vitest `dialog-delete-kanal.test.ts` (echte Komponente, Klick + `initLoeschen`) grün; nicht im echten Browser (Host bindet nur bootstrap5-Insel) |
| AK4 „„Löschen“ sendet `#formDelete-beleg` mit der Beleg-Route“ | bestanden | Vitest: `belegForm.submit` 1×, action `/belege/5`, Verfahrensformular nicht gesendet |
| AK4 „die Insel ohne Kanal bleibt zu“ | bestanden | Vitest `offen(verfahren) === false` |
| AK5 „Formular heißt `formDelete-beleg`“ (3 Themes) | bestanden | `test_ak5_dialog_mit_kanal_hat_formular…` je Theme grün |
| AK5 „bei `kern` trägt die Wurzel `data-kanal="beleg"`“ | bestanden | `test_ak5_kern_dialog…` grün |
| AK5 „und der Titel `id="kit-dialog-delete-titel-beleg"` (mit passendem `aria-labelledby`)“ | bestanden | dito; Sonde-HTML: `aria-labelledby` = Titel-ID |
| AK5 „bei den Vue-Themes steht `kanal` in `data-props`“ | bestanden | `test_ak5_vue_themes…` (bootstrap5, tailwind) grün, ohne kanal kein Schlüssel |
| AK5 „Insel rendert `myModalDelete-beleg`, `DialogDeleteButton1-beleg`, `DialogDeleteButton2-beleg`“ | bestanden | Vitest AK5 grün (IDs per onMounted gesetzt) |
| AK5 „Zwei Dialoge mit verschiedenem Kanal erzeugen keine doppelte ID“ | bestanden | `test_ak5_zwei_dialoge…` je Theme grün; Vitest Set-Größe = Anzahl IDs; Kern-HTML 4 eindeutige IDs |
| AK6 „bleiben Markup, IDs, `data-props` und Verhalten wie bisher“ / bestehende Tests „unverändert grün“ | bestanden | `git diff 1.19.0..main` auf die 7 genannten Testdateien leer; alle grün (s. Regressionen) |
| AK7 „README … beschreibt die Prop `kanal` mit Beispiel für zwei Dialoge“ | bestanden | README Abschnitt „Mehrere Dialoge je Seite (`kanal`)“ mit zwei `<x-kit::dialog-delete>`; `test_ak7…` grün |
| AK7 „CHANGELOG hat einen Abschnitt `1.20.0` mit dieser Änderung (#4350)“ | bestanden | `## 1.20.0 – 2026-12-19`, nennt #4350 |
| Nicht-Ziel `vue/bootstrap*/dialog/delete.vue` | bestanden | im Bereich nicht geändert |
| Nicht-Ziel `vue/*/buttons/button-delete.vue` | bestanden | im Bereich nicht geändert |

## Sicherheit
- Escaping: Sonde mit `kanal='a"><b>x'` über `Blade::render` (tinker `--env=testing`) in allen drei Themes — kein ungeescapter Wert, `data-props` als JSON in escaptem Attribut. Kein XSS.
- Unstimmigkeit nur bei Werten außerhalb des erlaubten Zeichensatzes: Formular-ID doppelt escaped (`formDelete-a&amp;quot;…`), `data-kanal` einfach → Kern-Dialog findet sein Formular nicht; `[id="${formularId}"]` wirft bei `"`. Funktionsfehler bei unzulässiger Eingabe, kein Sicherheitsproblem → sollte.
- Mandanten, Autorisierung, Mass-Assignment, Rechtegruppen, CRUD, Upload: im Bereich nicht berührt (reine View/JS-Komponente).

## Regressionen
- `php artisan test --compact packages/laravel-kit/tests/Feature/KitComponents` (Host): 2231 passed (enthält DialogDeleteTest, DialogDeleteSelektorenTest, DialogDeleteSpracheTest, DialogDeleteKanalTest, BausteineTest, KernLayoutTest, ReadmeTest, ThemeTest)
- `tests/Unit/HButtonDeleteTest.php`: 5 passed · `tests/Unit/HButtonSvgTest.php`: 27 passed
- `node --test tests/js/*.test.mjs`: 286 pass, 0 fail (loeschen, loeschDialog, loeschDialogFokus, loeschKanal)
- `npx vitest run tests/vue3/dialog-delete-kanal.test.ts`: 3 passed · `tests/vue3/dialog.test.ts`: 7 passed
- Echter Lauf: eigener Headless Chrome (`.claude/bin/browser-lauf`) gegen gerendertes Kern-Markup mit `js/loesch-dialog.js` als ES-Modul (Scratch-Seite, `form.submit` zum Mitschreiben abgefangen): 0 Konsolenfehler außer dem eigenen SUBMIT-Marker.

## Funde: 0 muss, 2 sollte, 1 kann
- sollte: Zeichensatz von `kanal` nicht durchgesetzt; mit unzulässigen Zeichen doppelt escapte Formular-ID (`src/Views/components/kit/dialog-delete.blade.php`, `$attributes->get('kanal')` + `{{ }}`) und `querySelector`-Fehler in `js/loesch-dialog.js` — Sonde s. Sicherheit
- sollte: kein Test für „bisheriger Öffnungsweg gilt nur für den Dialog ohne Kanal“ (`globalThis: null` in `vue/tailwind/dialog/delete.vue` nur gelesen)
- kann: Kanal-IDs der Vue-Insel imperativ in `onMounted` statt `:id`-Bindung (kurz doppelte IDs vor dem Mount, kein Nachziehen bei Prop-Wechsel)

## Neue Tasks: #4354 Lösch-Dialog – Nacharbeit aus Review loesch-dialog-kanal
## Fazit: freigegeben
