# Plan mail-schutz (#3229)
Stand: Spec-Commit, nächster Schritt T1 test-writer
Spec: .project/features/mail-schutz/spec.md (AK1–AK11, Randfall 1–6) — selbst freigegeben (automode 2026-12-12)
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
- [ ] T1 (AK1–AK10, Randfall 1–6) test-writer — Tests: tests/Feature/KitComponents/MailSchutzTest.php, tests/Unit/MailSchutzHtmlTest.php, tests/vue3/mail-schutz.test.ts, tests/Feature/KitComponents/KontaktLeisteTest.php (AK9 ergänzen)
- [ ] T2 (AK1–AK11) [senior] Komponenten, js/mail-schutz.js, Route, MailSchutz-Klasse, Kontakt-Leiste-Option, Sprachdateien, Config, README, CHANGELOG 1.17.0
- [ ] T3 [junior] Host-Demo auf /ui-kit-blade-kern (Komponente + Skript) — Nachweis per echtlauf
- [ ] T4 NACHWEIS (Moderator)
