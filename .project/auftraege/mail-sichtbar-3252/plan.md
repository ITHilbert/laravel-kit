# Plan mail-sichtbar-3252 (Task #3252)
Stand: T1 gebaut (7889ff22), T2 Doku, dann pruefen/abschliessen
Bestehende Tests: tests/Feature/KitComponents/MailSchutzTest.php tests/Feature/MailSchutzHtmlTest.php tests/Unit/MailSchutzKodierenTest.php tests/vue3/mail-schutz.test.ts

Gehört in ein Paket für alle? Auftrag direkt von Joerg (kein App-Task). Nutzer laravel-kit: 22 Apps, consentlaw-client: 10 Apps. a) alle Webprojekte mit Impressum brauchen es (Rechtslage); b) nein – neuer Modus, Standard `link` unverändert; c) ja (Attribut `modus`, Standard wie bisher). Entscheidung: allgemein bauen, Minor 1.18.0.
Annahme: Im Modus sichtbar wird `text` bzw. abweichender mailto-Linktext ignoriert, damit die Adresse sichtbar ist (Zweck des Modus). Zurück: Linktext übernehmen, falls Joerg es anders will.

- [x] T1 (AK12–AK16, Randfall 7) [pro] Modus sichtbar in MailSchutz::element/html + Komponente; Skript unverändert, falls es reicht — Tests: tests/Feature/KitComponents/MailSchutzTest.php tests/Feature/MailSchutzHtmlTest.php tests/vue3/mail-schutz.test.ts
- [x] T2 (AK17) README, CHANGELOG 1.18.0 — selbst
- [ ] T3 consentlaw-client: Filter ruft html($html, 'sichtbar'), 1.4.0 (eigener Plan im Paket)
