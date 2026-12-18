# Plan loesch-dialog-kanal (#4350)

Stand: Spec geschrieben, nächster Schritt test-writer.
Branch `task/loesch-dialog-kanal` (Paket-Repo laravel-kit).

Gehört in ein Paket für alle? 24 nutzende Apps; a) jede Seite mit zwei Löschzielen braucht es; b) ohne `kanal` unverändert; c) optionale Prop mit Standard null → für alle, Minor 1.20.0.

## Aufgaben
- [ ] T1 (AK1–AK7) [senior] Prop `kanal` in js/loeschen.js, js/loesch-dialog.js, vue/tailwind/dialog/delete.vue, Blade button-delete (bootstrap5, tailwind, kern-Partial), dialog-delete (Component + 3 Themes), README, CHANGELOG 1.20.0 — Tests: tests/js/loeschKanal.test.mjs, tests/vue3/dialog-delete-kanal.test.ts, tests/Feature/KitComponents/DialogDeleteKanalTest.php

Bestehende Tests: tests/Feature/KitComponents/DialogDeleteTest.php tests/Feature/KitComponents/DialogDeleteSelektorenTest.php tests/Feature/KitComponents/DialogDeleteSpracheTest.php tests/Unit/HButtonDeleteTest.php tests/js/loeschen.test.mjs tests/js/loeschDialog.test.mjs tests/js/loeschDialogFokus.test.mjs
