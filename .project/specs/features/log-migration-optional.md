<!-- spec-status: ungeprueft -->
# Log-Tabelle abschaltbar

## Zweck
Die Tabelle `log` des Kits (Migration `2020_02_28_000000_create_log_table`, `Entities\Log`) ist abschaltbar: Config `laravelkit.log_tabelle` bzw. Env `LARAVELKIT_LOG_TABELLE`, Standard an (rückwärtskompatibel). Projekte, die `Entities\Log` nicht nutzen (z. B. excel-programmierer.com, #1100), legen sie so gar nicht erst an; ein Ausbau bräche externe Nutzer von `Log::write()`.

Herkunft: #1109.

Arbeitsdateien: [`.project/auftraege/log-migration-optional/`](../../auftraege/log-migration-optional/)

## Regeln
### Randfälle
- Die Config wird beim Boot gelesen; die Migrationen werden nur geladen, wenn sie `true` ist. Bereits angelegte Tabellen bleiben unberührt.

## Akzeptanzkriterien
- AK1: Gegeben Config `laravelkit.log_tabelle` ist `true` (Standard) · Wenn `migrate` läuft · Dann existiert die Tabelle `log` mit den Spalten id, log, created_at, updated_at.
- AK2: Gegeben Config `laravelkit.log_tabelle` ist `false` · Wenn `migrate` läuft · Dann wird die Tabelle `log` nicht angelegt.
- AK3: Gegeben `LARAVELKIT_LOG_TABELLE=false` in der Umgebung · Dann ist `config('laravelkit.log_tabelle')` `false`; ohne Variable `true`.

## Offene Punkte
