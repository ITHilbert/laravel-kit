<!-- spec-status: ungeprueft -->
# DataTable: deutsche Sprachdatei

## Zweck
Das Kit liefert `DataTable_DE.json` (deutsche Texte für DataTables) aus und veröffentlicht sie mit dem Publish-Tag `laravelkit-assets` nach `public/vendor/laravelkit` (userauth lädt `vendor/laravelkit/DataTable_DE.json`).

Herkunft: #1344.

Arbeitsdateien: [`.project/auftraege/datatable-de-json/`](../../auftraege/datatable-de-json/)

## Regeln
### Randfälle
- Der bestehende Tag `public` bleibt unverändert (keine Verhaltensänderung).

## Akzeptanzkriterien
- **AK1** Gegeben das Paket, Wenn `src/Publish/Public/laravelkit/DataTable_DE.json` gelesen wird, Dann existiert die Datei und ist gültiges JSON mit dem Schlüssel `sEmptyTable` = „Keine Daten in der Tabelle vorhanden“.
- **AK2** Gegeben der ServiceProvider, Wenn `ServiceProvider::pathsToPublish(LaravelKitServiceProvider::class, 'laravelkit-assets')` abgefragt wird, Dann enthält das Ergebnis die Quelle `src/Publish/Public/laravelkit/DataTable_DE.json` (bzw. das Verzeichnis `…/laravelkit`) mit Ziel `public/vendor/laravelkit`.
- **AK3** Gegeben die README, Wenn nach `laravelkit-assets` gesucht wird, Dann steht der Publish-Tag samt Befehl `php artisan vendor:publish --tag=laravelkit-assets` dort.

## Offene Punkte
