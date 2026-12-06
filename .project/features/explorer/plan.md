# Plan explorer (#2959)
Stand: T1–T4 grün (cc82c414, 815d306e), T5 Host-Demo bei coder-pro; danach pruefen + abschliessen im Paket, dann Host
Bestehende Tests: tests/vue3/felder-rahmen.test.ts (Klassenregel des Kerns), tests/vue3/themes-build.test.ts, tests/vue3/typecheck.test.ts, tests/vue3/inseln.test.ts

## Gehört in ein Paket für alle?
Task im Paket-Projekt laravel-kit, angelegt von Joerg, nennt keine Anwendung → kein Fall „Paketänderung aus einer Anwendung“. Neue Komponenten, bestehendes Verhalten unverändert (a: allgemein, b: nein, c: entfällt, additiv) → für alle, Minor 1.15.0.

## Aufgaben
- [x] T1 (AK1–AK10) [senior] `kit-tree-view` + gemeinsame Logik (Ablage, Ziehen, Menü, Umbenennen) — Tests: tests/vue3/explorer-tree-view.test.ts
- [x] T2 (AK4, AK5, AK7–AK9, AK11, AK12) [senior] `kit-ordner-ansicht` — Tests: tests/vue3/explorer-ordner-ansicht.test.ts
- [x] T3 (AK13, AK14) [senior] `kit-explorer` — Tests: tests/vue3/explorer.test.ts
- [x] T4 (AK15, AK16) [senior] index.ts, Themes, README, CHANGELOG 1.15.0 — Tests: tests/vue3/explorer-kern.test.ts
- [ ] T5 (AK17) [junior] Host-Seite /ui-kit-vue3 mit Beispiel — Nachweis per echtlauf
