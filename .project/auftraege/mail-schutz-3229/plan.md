# Plan mail-schutz (#3229)
Stand: fertig, gemergt 5a27c6e8 (ABSCHLUSS: OK), Tag 1.17.0
Spec: .project/specs/features/mail-schutz.md (AK1–AK11, Randfall 1–6) — selbst freigegeben (automode 2026-12-12)
Bestehende Tests: tests/Feature/KitComponents/KontaktLeisteTest.php, tests/Feature/KitComponents/BausteineTest.php, tests/Feature/BootTest.php, tests/Feature/KitComponents/ReadmeTest.php

## Gehört in ein Paket für alle?
Task im Paket-Projekt laravel-kit, Auftrag Joerg für alle Webprojekte (it-hilbert.com, it-entwickler-hilbert.de, homepage-betreuung.com, access-/excel-/vba-programmierer.com). Nutzende Apps von laravel-kit: 20 (Liste im Task-Protokoll).
a) Ja, alle Webprojekte. b) Nein: neue Komponente und Route; Kontakt-Leiste nur per Option (Standard aus). c) Ja.
Entscheidung: allgemein bauen, Minor 1.17.0, Einsatz je Projekt als Folge-Task.

## Annahmen (automode)
1. Skript über Paket-Route statt `vendor:publish`: bleibt nach `composer update` aktuell, gleiche Domain → CSP `script-src 'self'`. Zurück: Route abschalten, Datei veröffentlichen.
2. XOR mit zufälligem Schlüssel statt Base64/ROT13: Base64 dekodieren Sammler oft mit. Zurück: nur `MailSchutz` und Skript tauschen.
3. Fallback-Ziel: Prop > Config > Route `kontakt`, sonst Hinweis-Span (kein toter Link).
4. DOM-Test mit vitest/happy-dom unter tests/vue3 (läuft in `npm test`); echter Browser im Host per echtlauf.

## Aufgaben
- [x] T1 (AK1–AK10, Randfall 1–6) test-writer — Tests: tests/Feature/KitComponents/MailSchutzTest.php, tests/Unit/MailSchutzHtmlTest.php, tests/vue3/mail-schutz.test.ts, tests/Feature/KitComponents/KontaktLeisteTest.php (AK9 ergänzen)
- [x] T2 (AK1–AK11) [senior] Komponenten, js/mail-schutz.js, Route, MailSchutz-Klasse, Kontakt-Leiste-Option, Sprachdateien, Config, README, CHANGELOG 1.17.0
- [x] T3 [junior] Host-Demo auf /ui-kit-blade-kern (Komponente + Skript) — Nachweis per echtlauf
- [x] T4 NACHWEIS (Moderator)

## Annahmen aus der Umsetzung
5. Route-URI `/_kit/mail-schutz.js` (Name `laravelkit.mail-schutz`): BootTest verbietet URIs mit „laravelkit“; `_kit` wie `_ignition`/`_debugbar`. Ohne Gruppe `web` (kein Cookie, geprüft per curl -I).
6. Kontakt-Leiste ohne Fallback-Ziel: `<a>` ohne href mit Hinweistext (Leisten-CSS gilt nur für `a`).
7. `MailSchutz::html`: Adressen in HTML-Kommentaren bleiben; freie Adresse als Text eines fremden Links ergibt nach dem Skript verschachtelte Links (Impressum praktisch nicht betroffen).

## Nachweis
- abschliessen: PHP 3469 passed, vitest 294 passed, Pint (geänderte Dateien) passed → ABSCHLUSS: OK 5a27c6e8
- Echter Browser (google-chrome headless, Host /ui-kit-blade-kern): alle drei Demos werden zu mailto-Links (Text, Betreff `Anfrage%20Website`, Umlaut `müller@beispiel.de`); HTML per curl ohne Adresse (0 Treffer Klartext/%40/&#64;); Skript-Route 200, text/javascript, max-age=31536000, kein Set-Cookie.
