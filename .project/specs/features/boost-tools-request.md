<!-- spec-status: ungeprueft -->
# MCP-Tools im Aufrufstil von Boost

## Zweck
Die MCP-Tools des Kits (`RemoteExecuteTool`, `RemoteSyncTool`, `BackupSeedersTool`) nehmen in `handle()` einen `Laravel\Mcp\Request`, wie Laravel Boost sie aufruft. Logik, Schema und Konfiguration der Tools hängen nicht daran.

Herkunft: #2470.

Arbeitsdateien: [`.project/auftraege/boost-tools-request/`](../../auftraege/boost-tools-request/)

## Akzeptanzkriterien
- **AK1** Gegeben ein `Laravel\Mcp\Request` mit `command`, Wenn `RemoteExecuteTool::handle($request)` aufgerufen wird (wie Boost), Dann läuft der Befehl mit dem Wert aus dem Request (kein TypeError); mit fehlender Remote-Konfiguration kommt die Konfigurations-Fehlermeldung als `Response`.
- **AK2** Gegeben ein `Request` ohne `command` oder mit leerem `command`, Wenn `RemoteExecuteTool::handle()` aufgerufen wird, Dann kommt eine Fehlermeldung als `Response` und es wird kein Prozess gestartet.
- **AK3** Gegeben ein `Request` mit `files` (Array), Wenn `RemoteSyncTool::handle($request)` aufgerufen wird, Dann werden die Dateien aus dem Request verarbeitet (kein TypeError); ohne `files` oder mit leerem Array kommt die Fehlermeldung „Mindestens eine Datei …“ als `Response`.
- **AK4** Gegeben `BackupSeedersTool`, Wenn geprüft, Dann nimmt `handle()` bereits einen `Request` (unverändert); ein Test ruft alle drei Tools im Boost-Aufrufstil mit einem `Request` auf.

## Offene Punkte
