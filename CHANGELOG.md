# Changelog

## 1.20.1 – 2026-12-19
### Lösch-Button und Lösch-Dialog
- `kanal` an `<x-kit::button-delete>` und `<x-kit::dialog-delete>` erlaubt nur Buchstaben, Ziffern, `-` und `_`; ein anderer Wert wirft `InvalidArgumentException` (`ITHilbert\LaravelKit\Kit\LoeschKanal`), statt dass der Dialog sein Formular nicht findet. Leerer `kanal` = kein Kanal. Test für den alten Öffnungsweg (`deleteID`) nur ohne Kanal ergänzt (#4354).

## 1.20.0 – 2026-12-19
### Lösch-Button und Lösch-Dialog
- Neu: optionale Prop `kanal` an `<x-kit::button-delete>` und `<x-kit::dialog-delete>` für mehrere Lösch-Dialoge je Seite. Der Button gibt `data-kit-delete-kanal` aus, `kit:delete` meldet dann `{ id, kanal }`, `onLoeschen()` liefert immer `{ id, kanal }` (ohne Kanal `null`). Ein Dialog mit Kanal öffnet nur bei Buttons desselben Kanals, einer ohne Kanal nur bei Buttons ohne Kanal. Eigene IDs je Kanal: `formDelete-<kanal>`, `myModalDelete-<kanal>`, `DialogDeleteButton1-<kanal>`/`DialogDeleteButton2-<kanal>` (Vue-Insel `tailwind`, `kanal` in `data-props`), `kit-dialog-delete-titel-<kanal>` und `data-kanal` (Theme `kern`). Der alte Öffnungsweg (`deleteID`, `#myModalDelete`) gilt nur für den Dialog ohne Kanal. Ohne `kanal` bleiben Markup, IDs, `data-props` und Verhalten wie in 1.19.0 (#4350).

## 1.19.0 – 2026-12-17
### DataTable
- Neu: Props `neuUrl` und `neuLabel` (Standard „Neu“) an `DataTable.vue` setzen den „Neu“-Button (`btn btn-create`, wie `kit::button-create`) rechtsbündig in die Kopfzelle der Aktionsspalte; Slot `#kopf-aktionen` für eigenen Inhalt (geht vor `neuUrl`). Ohne Aktionsspalte bekommt die Tabelle dafür eine leere letzte Spalte (`buildColumnDefs(…, leereSpalte)`). Ohne Props und Slot bleibt die Kopfzeile wie in 1.18.0 (#4191).

## 1.18.0 – 2026-12-12
### E-Mail-Schutz
- Neu: Modus `sichtbar` für `<x-kit::mail-schutz modus="sichtbar" />` und `MailSchutz::html($html, 'sichtbar')`: Die Adresse steht als numerische HTML-Entities im HTML und ist ohne JavaScript lesbar (Impressum, § 5 DDG); das Skript macht nur den `mailto:`-Link. Kein Fallback-Link, `text` wird ignoriert. `MailSchutz::entities($adresse)` liefert die Kodierung allein. Ohne `modus` bleibt alles wie in 1.17.0 (#3252).

## 1.17.0 – 2026-12-12
### E-Mail-Schutz
- Neu: `<x-kit::mail-schutz adresse="…" />` (Props `text`, `betreff`, `fallback-url`) gibt einen Link ohne die Adresse im HTML aus (`data-kit-mail`, XOR-Kodierung mit zufälligem Schlüssel); ohne JavaScript Link „Kontaktformular“ (Prop, Config `laravelkit.mail_schutz.fallback_url` / Env `LARAVELKIT_MAIL_SCHUTZ_FALLBACK_URL`, Route `kontakt`) oder Hinweis-`<span>`. Sprachdatei `laravelkit::mail_schutz` (de/en) (#3229).
- Neu: `js/mail-schutz.js` (klassisches Skript, unter 2 KB, ohne Abhängigkeiten) macht im Browser den `mailto:`-Link daraus; `window.kitMailSchutz.init(element)` für nachgeladene Inhalte. Einbinden per `<x-kit::mail-schutz-skript />` (Route `GET /_kit/mail-schutz.js`, Name `laravelkit.mail-schutz`, ohne Session, Version per Inhalts-Hash; abschaltbar mit `LARAVELKIT_MAIL_SCHUTZ_ROUTE=false`) oder per Import im Build; CSP `script-src 'self'` reicht.
- Neu: `ITHilbert\LaravelKit\Kit\MailSchutz::html($html)` schützt mailto-Links und freie Adressen in fertigem HTML (Impressum), `MailSchutz::kodieren($adresse)` die Kodierung allein.
- Neu: Kontakt-Leiste mit `laravelkit.kontakt_leiste.mail_schutz` (Env `LARAVELKIT_KONTAKT_MAIL_SCHUTZ`, Standard `false`) gibt den E-Mail-Link geschützt aus; mit Standard bleibt die Ausgabe unverändert.

## 1.16.0 – 2026-12-06
### Explorer
- Neu: Bedienung per Touch in `kit-tree-view` und `kit-ordner-ansicht`: Knopf „⋮“ je Eintrag (`.kit-explorer__menue-knopf`, sichtbar nur bei `@media (hover: none)`, Einträge dort mindestens 44px hoch) und Langdruck (500 ms) öffnen das Kontextmenü; in der Ordner-Ansicht öffnet ein Tippen den Eintrag wie ein Doppelklick. Bis 640px Breite stellt `kit-explorer` Baum und Inhalt untereinander dar.
- Neu: Props `mitWurzel` (freie Fläche `.kit-tree-view__wurzel` für die oberste Ebene: Neuer Ordner, Einfügen, Ziehen; gemeldet als Wurzel mit `id ''`, Exporte `istWurzel` und `KIT_EXPLORER_WURZEL_ID`), `loeschenBestaetigen` (Lösch-Dialog mit `kit-dialog` vor `loeschen`) und `mitAnzahl` (Anzahl der Dokumente an Ordnern, Feld `anzahl` am Knoten oder Dateien direkt im Ordner). Alle drei Standard `false`: ohne sie bleibt das Verhalten wie in 1.15.0. Regeln für die neuen Klassen in beiden Themes (#2980).

## 1.15.1 – 2026-12-06
- Sicherheit: `dompurify` auf `^3.5.1` gehoben (npm audit: hohe Lücke GHSA-hrxw-jjj6-2g2j in < 3.5.0, Umgehung von `SAFE_FOR_TEMPLATES` über verschachteltes `<form>`). Das Kit ruft `DOMPurify.sanitize()` im `markdown-viewer` ohne `SAFE_FOR_TEMPLATES` auf; nutzende Apps erhalten die neue Version mit ihrem nächsten `npm install` (#2960).

## 1.15.0 – 2026-12-06
### Explorer
- Neu: Vue-3-Komponenten `kit-tree-view` (Ordnerbaum, optional mit Dateien), `kit-ordner-ansicht` (Inhalt eines Ordners als Liste mit Spalten Name, Geändert, Typ oder als Kacheln mit Vorschaubild) und `kit-explorer` (beide nebeneinander) unter `vue3/components/explorer/`; Exporte `KitTreeView`, `KitOrdnerAnsicht`, `KitExplorer` und Typen `KitExplorerKnoten`, `KitExplorerAktion`, `KitMenueEintrag` aus `vue3/index.ts`. Bedienung wie im Windows Explorer: erweiterbares Kontextmenü (`menue`, `standardMenue`), F2, Entf, Strg+X/C/V, Ziehen (Strg oder Umschalt = kopieren). Die Komponenten melden jede Aktion als Ereignis `aktion`; ausführen, Rechte prüfen und Löschen bestätigen macht die Anwendung. Regeln in beiden Themes, Kontextmenü-Position in `vue3/kit.css` (#2959).

## 1.14.1 – 2026-11-28
- Behoben: `RemoteExecuteTool` und `RemoteSyncTool` nehmen `Laravel\Mcp\Request` statt Einzelparametern (`handle(Request $request)`); fehlender oder leerer `command` bzw. `files` liefert eine Fehlermeldung ohne Prozessstart (#2470).

## 1.14.0 – 2026-11-27
- Neu: Texte von `<x-kit::dialog-delete>` (Titel, Text, Buttons) über Sprachdateien `laravelkit::dialog.*` (de/en); Props überschreiben weiterhin (#2451).

## 1.13.1 – 2026-11-27
- Tests: CHANGELOG-Tests lesen den Abschnitt 1.13.0 statt „Unveröffentlicht“ (#2439).

## 1.13.0 – 2026-11-27
### Lösch-Dialog
- Neu: `<x-kit::dialog-delete>` (Props `titel`, `body`, `route`) mit Formular `#formDelete`: Theme `kern` als Blade-Dialog (`kit-dialog`, offen/zu über `hidden`, JS `initLoeschDialog()` aus `js/loesch-dialog.js`), Themes `bootstrap5`/`tailwind` als Vue-Insel `dialog-delete`; `vue3/kit.css` blendet `.kit-dialog[hidden]` aus (#2298).
- Geändert: Blade-Lösch-Dialog: Fokus auf „Abbrechen“ beim Öffnen, Rückgabe an den Auslöser, Fokusfalle (#2435)

### Design-Tokens
- Geändert: Knöpfe `save` und `create` Navy (Primär), `edit` Sekundär (weiß mit blauem Rahmen); Grün bleibt Statusfarbe (#2266).
- Neu: `css/ith-tokens.css` (`:root` mit den 16 Variablen `--ith-*` der IT-Hilbert GmbH, Werte aus https://wiki.lan/it-hilbert/corporate-design) und `css/ith-theme.css` (Tailwind-4-`@theme`: `--color-brand-*`, `--color-ink`, `--color-line`, `--color-surface`, `--color-success|warning|danger`, `--font-sans`, `--radius-brand`). README-Abschnitt „Design-Tokens“ mit Einbindung und Inter über `@fontsource/inter` (#2195).
- Geändert: Vue-3-Themes `vue3/themes/tailwind.css` und `bootstrap5.scss` setzen Farben und Ecken aus den Tokens (statt Tailwind-Standardfarben bzw. `--bs-primary`, `--bs-success`, `$form-feedback-invalid-color`) und binden `ith-tokens.css` selbst ein. Damit ändert sich auch die Optik des Blade-Themes `kern` (dieselben Theme-Dateien): Primär Navy, Sekundär weiß mit blauem Rahmen. Klassennamen `kit-…` bleiben. Eingefrorene Varianten (`vue/*`, Blade `tailwind`, `bootstrap5`) unverändert.

### Kontakt-Leiste
- Doku: README nennt den Fallstrick Vue-2-Wurzel (Vue 2 verwirft das `<style>` der Komponente): Include hinter der Wurzel, vor `</body>` (#2107).

## 1.11.0 – 2026-11-22
### Kontakt-Leiste
- Neu: `<x-kit::kontakt-leiste />` (themenunabhängig): feste Leiste mit Telefon, E-Mail und WhatsApp, Inline-CSS und -SVG, kein Script, keine externen Quellen. Mobil unten, ab 768 px rechts mit ausklappender Fahne. Config `laravelkit.kontakt_leiste` (Env `LARAVELKIT_KONTAKT_AKTIV`, `_TELEFON`, `_TELEFON_ANZEIGE`, `_EMAIL`, `_WHATSAPP`, `_WHATSAPP_TEXT`), Farben über CSS-Variablen `--kontakt-leiste-*`. Unter 768 px bekommt `body` unten Innenabstand in Leistenhöhe; im Druck ist die Leiste ausgeblendet.

## 1.10.0 – 2026-11-21
### DataTable (vue/tailwind)
- Neu: Prop `aktionsSpalte` (Datenfeld mit Aktions-HTML vom Server, z. B. Yajra `addColumn('action', …)`; ersetzt die Standard-Buttons) und Prop `zeilenLink` (URL-Vorlage mit `:id`, Klick auf eine Zeile öffnet sie) (#1794).

### HButton
- Fix: `HButton` (project, create, show, edit, delete, save, back) gibt Inline-SVG statt Font Awesome (`<i class="fas …">`) aus, Pfade wie die Vue-Buttons; bei leerem Text setzt es `aria-label` mit dem Tooltip, ein übergebenes `aria-label` gewinnt (#1795). Hinweis: Die Blade-Components `bootstrap5` und `Classes/Bootstrap4/Button` nutzen noch `fas`.

### db:backup-seeders
- Neu: Config `laravelkit.backup_seeders.only_tables` (Standard `[]`): nicht leer = nur diese Tabellen exportieren, `ignore_tables` gilt dann nicht; unbekannte Tabellen warnen, Exit-Code 0 (#1780).
- Neu: Der Befehl entfernt von iseed doppelt ergänzte `$this->call(X::class);`-Zeilen in `DatabaseSeeder.php`, wenn der Seeder dort schon vorkommt (z. B. in `call([...])`); vorhandene Zeilen und neue Aufrufe bleiben (#1780).

### Log-Dateien
- Neu: Das Kit stellt den Log-Kanal `single` auf `daily` um (eine Datei je Tag, `days` 30), ohne Änderung an `.env` oder `config/logging.php`. Config `laravelkit.logs.taeglich`, `.tage`, `.zeitplan` (Env `LARAVELKIT_LOGS_TAEGLICH`, `_TAGE`, `_ZEITPLAN`); Details in der README „Log-Dateien“ (#1716).
- Neu: `php artisan log:prune [--days=N] [--dry-run]` löscht `.log`-Dateien in `storage/logs`, die älter als N Tage sind; läuft täglich im Scheduler (abschaltbar).

### Deprecated
- Auslaufend, Entfernung mit einer neuen Major-Version; Ersatz siehe README „Auslaufend“ (#1715): `vue/bootstrap4`, `vue/bootstrap5`, `vue/tailwind` (Ersatz `vue3/`), `vue/vueapp_TW.js`, `vue/vueapp_B5.js`, `vue/vueapp_B4.js` (Ersatz `vue3/` mit `mountInseln`) und die Blade-Themes `bootstrap5` und `tailwind` (Ersatz Theme `kern`).
- Neu dazu: Bei aktivem Blade-Theme `bootstrap5` oder `tailwind` löst das Kit je Request einmal `E_USER_DEPRECATED` aus; die `vueapp_*.js` warnen beim Laden per `console.warn` (nicht mit `NODE_ENV=production`).

### Weitere Änderungen
- Fix: `kit-toggle` mit `name` und `disabled` sendet nichts mehr; das versteckte Feld ist ebenfalls `disabled`.
- Fix: Zahlenfelder (`kit-input-number`, `-int`, `-euro`, `-percent`) nehmen `step` als Zahl oder Text an, ohne Vue-Warnung (#1611).
- Fix: Alle `kit-`-Regeln in `vue3/themes/tailwind.css` stehen in `@layer components`, Tailwind-Utilities können sie überschreiben.
- Fix: Der Zusatz „€“/„%“ von `kit-input-euro` und `kit-input-percent` schließt im Theme `tailwind` bündig rechts ans Feld an, wie im Theme `bootstrap5` (#1611).
- Doku: README „Vue 3“ nennt die Grenzen der Inseln (nur `data-props`, HTML-Inhalt verworfen, Slots über `KitVue3`); die alten Tailwind-CSS-Dateien unter `vue/tailwind/` werden mit `layer(components)` importiert (#679); `kit-form` ohne `method` sendet per `post`.
- Neu: Theme `kern` für die Blade-Components (`LARAVELKIT_THEME=kern`, `KitTheme::Kern`, Templates unter `src/Views/kit/kern/`): gleiches Markup und gleiche `kit-`-Klassen wie der Vue-3-Kern, Symbole als inline-SVG. `js/tabs.js` und `js/combobox.js` binden die Kern-Templates über `data-`-Attribute (Ausgabe für die alten Themes unverändert); Regeln für Buttons, Cards, Tabs-Inhalt, Breadcrumb und Anzeigen in `vue3/themes/bootstrap5.scss` und `vue3/themes/tailwind.css`. Die Themes `bootstrap5` und `tailwind` sind eingefroren (Entscheidung 0013).
- Neu: Ordner `vue3/` mit Vue-3-Kern aus Dialog, Tabs und Accordion (Reka UI, Klassen `kit-…`, Plugin `KitVue3`, `kitKomponenten` für `mountInseln`), `vue3/kit.css` und Themes `vue3/themes/tailwind.css` und `vue3/themes/bootstrap5.scss`.
- Neu: Vue-3-Komponenten `kit-combobox` (Reka UI), `kit-search` (mit `verzoegerung`, Ereignis `suche`), `kit-input-token` (anzeigen, kopieren) und `kit-input-list` (Datalist), dazu Regeln in `vue3/kit.css` und beiden Themes.
- Neu: Vue-3-Felder `kit-input-text`, `kit-input-email`, `kit-input-password`, `kit-input-number`, `kit-input-int`, `kit-input-euro`, `kit-input-percent`, `kit-input-date`, `kit-input-color`, `kit-input-file`, `kit-textarea`, `kit-select`, `kit-checkbox`, `kit-radio`, `kit-toggle`, `kit-label`, `kit-form`, `kit-input-group`, `kit-input-group-text` (Teile `__label`, `__input`, `__error`, Zustände `is-invalid`, `is-active`, `disabled`), dazu Regeln in `vue3/kit.css` und beiden Themes. Sie ersetzen die Felder aus `vue/tailwind/forms/` (Tabelle „Ersetzt“ in der README). Damit ist der Vue-3-Kern vollständig.
- Neu: `kit-select` ohne `placeholder` hat keine leere Option. Angezeigt wird die erste wählbare Option; sie wird auch per `update:modelValue` an `v-model` gemeldet, wenn das Modell zu keiner Option passt (#1612).
- Neue Abhängigkeit: `reka-ui` (`~2.11`, peerDependency; dazu `vue` ab 3.5).
- Neu: `mountInseln` setzt je Insel ein eigenes `idPrefix` (`kit1`, `kit2`, …), dadurch sind die ids von `useId()` über alle Inseln einer Seite eindeutig (z. B. Datalist von `kit-input-list`).
- Hinweis: Die Wurzel `kit-combobox` trägt denselben Klassennamen wie `span.kit-combobox` aus `js/combobox.js`. Mit geladener `vue3/kit.css` wird dieses Element zur Zeile ohne Außenabstand.

## 1.7.0 – 2026-11-16
- Änderung: Die Vue-Komponente `search` (Bootstrap 4/5, Klasse `selectcb`) nutzt statt des jQuery-UI-Widgets `ui.combobox` das Vanilla-Skript `js/combobox.js` (`initCombobox(root = document)`). Combobox ohne jQuery UI: Suche ohne Groß-/Kleinschreibung mit Hervorhebung, Knopf öffnet alle Einträge, Tastatur (Pfeile, Enter, Escape), Auswahl löst `change` am Select aus.
- Änderung: `install:mix` installiert `jquery-ui` nicht mehr (`jquery` bleibt für DataTables). Host-Projekte können `jquery-ui` aus ihrer `package.json` entfernen.
- Änderung: Die CSS-Klassen `ui-combobox-*` heißen jetzt `kit-combobox-*`.
- Fix: `search` behält die Nutzerauswahl beim Neu-Rendern (Auswahl in `data.gewaehlt` statt Bindung an die Prop `value`), meldet die Auswahl per `input` (`v-model`) und gleicht die Combobox bei Änderung von `value`/`options` an. Neuer Export `aktualisiereCombobox(select)` in `js/combobox.js` (#1366).
- Entfallen: `window.onload` für Select-Elemente außerhalb der Komponente — dort `initCombobox()` selbst aufrufen.

## 1.6.1 – 2026-11-16
- Fix: `DataTable_DE.json` wieder im Paket (`src/Publish/Public/laravelkit/`), neuer Publish-Tag `laravelkit-assets` (`php artisan vendor:publish --tag=laravelkit-assets`).

## 1.6.0 – 2026-11-10
- Änderung: Die Migration der Tabelle `log` lässt sich über die Config `laravelkit.log_tabelle` (Env `LARAVELKIT_LOG_TABELLE=false`) abschalten; Standard bleibt an.

## 1.5.0 – 2026-11-10
- `db:backup-seeders`: ein `iseed`-Aufruf je Tabelle mit `--orderby` und `--skip-fk-checks`, `migrations` nicht mehr exportiert, Sperre von `db:seed` außerhalb `local`/`testing` im `DatabaseSeeder`, Exit-Code 1 bei Fehlern.
- `install:iSeed`: `composer require --dev orangehill/iseed`.
