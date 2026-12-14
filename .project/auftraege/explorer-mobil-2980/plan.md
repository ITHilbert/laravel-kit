# Plan explorer-mobil (#2980)
Stand: T1, T2 fertig (de98b3d6), T3 Host-Demo fertig, Echtlauf ok; nächster Schritt abschliessen
Spec: .project/specs/features/explorer.md (AK18–AK25, Annahmen 7–12)
Bestehende Tests: tests/vue3/explorer-tree-view.test.ts, tests/vue3/explorer-ordner-ansicht.test.ts, tests/vue3/explorer.test.ts, tests/vue3/explorer-kern.test.ts, tests/vue3/felder-rahmen.test.ts, tests/vue3/themes-build.test.ts, tests/vue3/typecheck.test.ts

## Gehört in ein Paket für alle?
Task im Paket-Projekt laravel-kit (Ersteller admin, keine App genannt). Nutzende Apps des Explorers: dokumente (ExplorerInsel.vue, Löschen per window.confirm), gallerie (GalerieOrdnerBaum.vue, GalerieOrdnerKacheln.vue).
a) Mobil, oberste Ebene, Lösch-Dialog, Anzahl sind allgemeine Explorer-Funktionen, nützen beiden Apps.
b) Eingebauter Lösch-Dialog als Standard gäbe in dokumente doppelte Rückfrage; Wurzel-Aktion käme dort mit id '' an → würde Verhalten ändern.
c) Ja: loeschenBestaetigen, mitWurzel, mitAnzahl als Option mit Standard aus; Menü-Knopf nur bei (hover: none) sichtbar, Langdruck/Tippen nur bei pointerType touch.
Entscheidung: für alle als Option mit sicherem Standard, Minor 1.16.0; Umstellung in dokumente als Folge-Task.

## Aufgaben
- [x] T1 (AK18–AK24) [senior] Mobil, Wurzel, Lösch-Dialog, Anzahl in modell.ts/bedienung.ts/tree-view.vue/ordner-ansicht.vue/explorer.vue/menue.vue — Tests: tests/vue3/explorer-mobil.test.ts
- [x] T2 (AK25) [senior] index.ts-Exporte, Themes, README, CHANGELOG 1.16.0 — Tests: tests/vue3/explorer-kern.test.ts
- [x] T3 (AK25) [junior] Host-Seite /ui-kit-vue3 mit mitWurzel, loeschenBestaetigen, mitAnzahl — Nachweis per echtlauf
