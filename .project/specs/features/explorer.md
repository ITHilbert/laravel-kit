# Spec explorer
Risiko: normal
Art: Feature — Dashboard-Task #2959 (Projekt laravel-kit, angelegt von Joerg 2026-12-06): TreeView und Ordner-Ansicht wie im Windows Explorer, als Vue-3-Komponenten im Kern `vue3/`.
Status: selbst freigegeben (automode 2026-12-06, Joerg nicht erreichbar; Annahmen unten unter „Annahmen“).
Rückbau: entfällt (neue Komponenten, nichts Bestehendes ändert sich)
Erweiterung 1.16.0: Dashboard-Task #2980 (Mobil, Ordner auf oberster Ebene, Lösch-Dialog, Anzahl der Dokumente) — AK18–AK25, Annahmen 7–12; alle Neuerungen als Option mit Standard aus, bis auf Menü-Knopf und Langdruck (nur auf Touch-Geräten sichtbar bzw. wirksam).

## Ziel
Der Vue-3-Kern bekommt drei Komponenten für Datei- und Ordnerbäume: `kit-tree-view` (Baum), `kit-ordner-ansicht` (Inhalt eines Ordners, auch mit Bildvorschau) und `kit-explorer` (beide nebeneinander wie im Windows Explorer). Bedienung wie im Explorer: Kontextmenü (erweiterbar), F2, Entf, Strg+X/C/V, Drag & Drop (mit Strg oder Umschalt = kopieren).

Die Komponenten zeigen nur an und melden Aktionen. Sie ändern keine Dateien und rufen keinen Server auf: Jede Aktion kommt als Ereignis `aktion` heraus, die Anwendung führt sie aus (Speicher, Rechte, Bestätigung beim Löschen) und gibt den neuen Baum per Prop zurück.

## Vertrag
- **Ordner:** `vue3/components/explorer/` (`tree-view.vue`, `ordner-ansicht.vue`, `explorer.vue`, gemeinsame Logik und Typen in `.ts`-Dateien daneben).
- **Tag-Namen:** `kit-tree-view`, `kit-ordner-ansicht`, `kit-explorer`; Export und Eintrag in `vue3/index.ts` wie die übrigen Komponenten (`KitTreeView`, `KitOrdnerAnsicht`, `KitExplorer`). Der Typ `KitExplorerKnoten` und `KitExplorerAktion` werden aus `vue3/index.ts` exportiert.
- **Knoten (Daten):**
  ```ts
  interface KitExplorerKnoten {
    id: string            // eindeutig im ganzen Baum
    name: string
    typ: 'ordner' | 'datei'
    kinder?: KitExplorerKnoten[]   // nur bei Ordnern
    bild?: string         // URL einer Vorschau; gesetzt = Bild wird angezeigt
    geaendert?: string    // Anzeigetext, z. B. "09.08.2019 12:29"
    art?: string          // Anzeigetext, z. B. "PDF-Dokument"
    anzahl?: number       // (1.16.0) Anzahl der Dokumente eines Ordners für mitAnzahl; fehlt = Dateien direkt im Ordner
  }
  ```
- **Ereignis `aktion`** (alle drei Komponenten), Nutzlast:
  ```ts
  interface KitExplorerAktion {
    aktion: 'neuer-ordner' | 'umbenennen' | 'loeschen' | 'verschieben' | 'kopieren' | 'senden' | 'oeffnen' | string  // string = eigener Menüeintrag
    knoten: KitExplorerKnoten        // betroffener Eintrag (bei neuer-ordner: der Ordner, in dem angelegt wird)
    ziel?: KitExplorerKnoten         // Zielordner bei verschieben und kopieren
    name?: string                    // neuer Name bei umbenennen
  }
  ```
  (1.16.0) Für die oberste Ebene (`mitWurzel`) stehen `knoten` bzw. `ziel` für die **Wurzel**: ein gedachter Ordner `{ id: '', name: '', typ: 'ordner', kinder: <alle Wurzeln> }`, exportiert als Hilfe `istWurzel(k)` (true bei `id === ''`) und Konstante `KIT_EXPLORER_WURZEL_ID = ''` aus `vue3/index.ts`.
  Die Komponenten ändern die übergebenen Daten nie selbst.
- **Props `kit-tree-view`:** `knoten: KitExplorerKnoten[]` (Wurzeln), `mitDateien?: boolean` (Standard `false`: nur Ordner), `menue?: KitMenueEintrag[]`, `standardMenue?: string[]` (Auswahl und Reihenfolge der Standardeinträge; Standard: alle), `v-model:auswahl` (id des ausgewählten Eintrags), `v-model:offen` (ids der aufgeklappten Ordner).
- **Props `kit-ordner-ansicht`:** `ordner: KitExplorerKnoten` (dessen `kinder` werden gezeigt), `ansicht?: 'liste' | 'kacheln'` (Standard `liste`), `menue`, `standardMenue`, `v-model:auswahl`.
- **Props `kit-explorer`:** `knoten`, `mitDateien` (für den Baum, Standard `false`), `ansicht`, `menue`, `standardMenue`, `v-model:ordner` (id des geöffneten Ordners).
- **(1.16.0) Neue Props aller drei Komponenten** (der Explorer reicht sie an beide Teile durch): `mitWurzel?: boolean` (Standard `false`; im Ordner-Ansicht ohne Wirkung), `loeschenBestaetigen?: boolean` (Standard `false`), `mitAnzahl?: boolean` (Standard `false`).
- **(1.16.0) Neue Klassen:** `kit-explorer__menue-knopf` (Knopf „⋮“ je Eintrag), `kit-tree-view__wurzel` (freie Fläche des Baums), `kit-tree-view__anzahl`, `kit-ordner-ansicht__anzahl`, `kit-explorer-loeschen` (Inhalt des Lösch-Dialogs, an `kit-dialog`), `kit-explorer-loeschen__text`, `kit-explorer-loeschen__abbrechen`, `kit-explorer-loeschen__loeschen`.
- **Menüeintrag:** `interface KitMenueEintrag { id: string; text: string; fuer?: 'ordner' | 'datei' | 'alle' }` (Standard `alle`). Eigene Einträge stehen nach den Standardeinträgen; ein Klick sendet `aktion` mit `aktion: id`.
- **Standardeinträge (ids, Text):** `neuer-ordner` „Neuer Ordner“ (nur Ordner), `umbenennen` „Umbenennen“, `ausschneiden` „Ausschneiden“, `kopieren` „Kopieren“, `einfuegen` „Einfügen“ (nur Ordner; gesperrt bei leerer Ablage), `loeschen` „Löschen“, `senden` „Senden“.
- **Sortierung:** Ordner vor Dateien, innerhalb nach Name (`localeCompare` mit `de`, Ziffern numerisch).
- **Klassen** (Regel des Kerns: nur `kit-`, Teile mit `__`, Zustände als Klasse): `kit-tree-view`, `kit-tree-view__eintrag` (role `treeitem`), `kit-tree-view__pfeil`, `kit-tree-view__symbol`, `kit-tree-view__name`, `kit-ordner-ansicht`, `kit-ordner-ansicht__eintrag`, `kit-ordner-ansicht__symbol`, `kit-ordner-ansicht__bild`, `kit-ordner-ansicht__name`, `kit-ordner-ansicht__geaendert`, `kit-ordner-ansicht__art`, `kit-ordner-ansicht__leer`, `kit-explorer`, `kit-explorer__baum`, `kit-explorer__inhalt`, `kit-explorer-menue`, `kit-explorer-menue__eintrag`, `kit-explorer__umbenennen` (Eingabefeld). Zustände: `is-active` (ausgewählt), `is-open` (aufgeklappt), `is-cut` (ausgeschnitten), `is-drop` (Ziel beim Ziehen), `disabled`.
- **Symbole:** Ordner und Datei als Inline-SVG, keine Icon-Schrift, keine externen Quellen.
- **Abhängigkeit:** nur `reka-ui` und `vue` (schon vorhanden); kein neues npm-Paket.

## Akzeptanzkriterien
- **AK1** Gegeben `<kit-tree-view>` mit einem Baum aus Ordnern und Dateien (Ordner „Angebote“ mit Unterordnern „2019“, „2018“ und Datei „a.pdf“), Wenn er ohne `mitDateien` rendert, Dann gibt es ein Element mit `role="tree"`, je sichtbarem Ordner ein `.kit-tree-view__eintrag` mit `role="treeitem"`, keine Datei, und die Unterordner stehen sortiert („2018“ vor „2019“); mit `mitDateien` erscheint „a.pdf“ nach den Ordnern.
- **AK2** Gegeben der Baum aus AK1, Wenn auf den Pfeil von „Angebote“ geklickt wird, Dann klappt der Ordner auf (Eintrag trägt `is-open`, `aria-expanded="true"`, die Kinder sind sichtbar) und ein zweiter Klick klappt ihn zu; Pfeil-unten verschiebt den Fokus auf den nächsten Eintrag, Pfeil-rechts klappt einen zugeklappten Ordner auf.
- **AK3** Gegeben der Baum, Wenn ein Eintrag angeklickt wird, Dann trägt er `is-active`, `aria-selected="true"` und `auswahl` hat seine id.
- **AK4** Gegeben ein ausgewählter Eintrag im Baum oder in der Ordner-Ansicht, Wenn F2 gedrückt wird, Dann steht an seiner Stelle ein Eingabefeld `.kit-explorer__umbenennen` mit dem Namen; Enter mit neuem Namen sendet `aktion` `{ aktion: 'umbenennen', knoten, name }`; Escape, ein leerer oder unveränderter Name senden nichts und beenden die Bearbeitung.
- **AK5** Gegeben ein Eintrag, Wenn er mit der rechten Maustaste angeklickt wird, Dann ist er ausgewählt und ein Menü `.kit-explorer-menue` mit `role="menu"` zeigt die Standardeinträge in der Reihenfolge des Vertrags (bei einer Datei ohne „Neuer Ordner“ und „Einfügen“); ein Klick auf „Löschen“ sendet `{ aktion: 'loeschen', knoten }`, „Senden“ `{ aktion: 'senden', knoten }`, „Neuer Ordner“ `{ aktion: 'neuer-ordner', knoten }`, „Umbenennen“ öffnet die Bearbeitung wie F2; danach ist das Menü zu.
- **AK6** Gegeben `menue=[{ id: 'teilen', text: 'Teilen', fuer: 'datei' }]` und `standardMenue=['umbenennen','loeschen']`, Wenn das Menü einer Datei geöffnet wird, Dann zeigt es „Umbenennen“, „Löschen“, „Teilen“ in dieser Reihenfolge, und ein Klick auf „Teilen“ sendet `{ aktion: 'teilen', knoten }`; im Menü eines Ordners fehlt „Teilen“.
- **AK7** Gegeben ein ausgewählter Eintrag, Wenn Entf gedrückt wird, Dann sendet die Komponente `{ aktion: 'loeschen', knoten }`.
- **AK8** Gegeben Eintrag X ausgewählt, Wenn Strg+X gedrückt wird, Dann trägt X `is-cut`; wird danach Ordner Z ausgewählt und Strg+V gedrückt, Dann sendet die Komponente `{ aktion: 'verschieben', knoten: X, ziel: Z }` und die Ablage ist leer (X ohne `is-cut`, „Einfügen“ im Menü gesperrt). Mit Strg+C statt Strg+X sendet Strg+V `{ aktion: 'kopieren', knoten: X, ziel: Z }` und die Ablage bleibt gefüllt. Die Menüeinträge „Ausschneiden“, „Kopieren“, „Einfügen“ wirken genauso.
- **AK9** Gegeben leere Ablage, Wenn Strg+V gedrückt wird, Dann wird nichts gesendet; ebenso nicht, wenn das Ziel X selbst oder ein Ordner unterhalb von X ist, oder wenn der ausgewählte Eintrag eine Datei ist (in der Ordner-Ansicht ist das Ziel dann der angezeigte Ordner).
- **AK10** Gegeben Eintrag X, Wenn X per Drag & Drop auf Ordner Z gezogen wird, Dann trägt Z beim Überfahren `is-drop` und beim Loslassen sendet die Komponente `{ aktion: 'verschieben', knoten: X, ziel: Z }`; ist beim Loslassen Strg oder Umschalt gedrückt, `{ aktion: 'kopieren', knoten: X, ziel: Z }`. Ablegen auf X selbst, auf einen Ordner unterhalb von X oder auf eine Datei sendet nichts.
- **AK11** Gegeben `<kit-ordner-ansicht :ordner>` mit Ordner „2019“ (Kinder: Unterordner „Alt“, Datei „b.pdf“ mit `geaendert` und `art`, Datei „foto.jpg“ mit `bild`), Wenn sie rendert, Dann zeigt sie je Kind ein `.kit-ordner-ansicht__eintrag` (Ordner zuerst) mit Name, `geaendert` und `art`; „foto.jpg“ zeigt ein `img.kit-ordner-ansicht__bild` mit `src` = `bild`, `alt` = Name und `loading="lazy"`, die anderen ein SVG-Symbol. Mit `ansicht="kacheln"` trägt die Wurzel die Klasse `kit-ordner-ansicht--kacheln`. Ein Ordner ohne Kinder zeigt `.kit-ordner-ansicht__leer` mit „Dieser Ordner ist leer.“
- **AK12** Gegeben die Ordner-Ansicht, Wenn ein Ordner doppelt angeklickt wird (oder Enter auf dem ausgewählten Ordner), Dann sendet sie `{ aktion: 'oeffnen', knoten }`; bei einer Datei ebenso. Ein Rechtsklick auf die freie Fläche öffnet das Menü für den angezeigten Ordner („Neuer Ordner“, „Einfügen“).
- **AK13** Gegeben `<kit-explorer :knoten v-model:ordner>`, Wenn im Baum Ordner „2019“ angeklickt wird, Dann zeigt `.kit-explorer__inhalt` dessen Inhalt und `ordner` ist die id von „2019“; wird in der Ordner-Ansicht der Unterordner „Alt“ doppelt angeklickt, Dann zeigt sie „Alt“, der Baum hat „2019“ aufgeklappt und „Alt“ ausgewählt, und es wird kein `oeffnen` gesendet. Ein Doppelklick auf eine Datei sendet `oeffnen`.
- **AK14** Gegeben `<kit-explorer>`, Wenn im Baum ein Eintrag mit Strg+C kopiert und in der Ordner-Ansicht Strg+V gedrückt wird (Ziel: angezeigter Ordner), Dann sendet der Explorer `{ aktion: 'kopieren', knoten, ziel }`; Ziehen aus der Ordner-Ansicht auf einen Ordner im Baum sendet `verschieben` (gemeinsame Ablage und gemeinsames Ziehen). Jede `aktion` der Teile kommt genau einmal am Explorer heraus.
- **AK15** Gegeben alle Dateien unter `vue3/components/explorer/`, Wenn der Klassen-Test des Kerns (AK10 von `vue3-kern-grundlage`) läuft, Dann bestehen sie ihn; beide Theme-Dateien haben Regeln für die Hauptklassen und Teile aus dem Vertrag und die Zustände `is-active`, `is-open`, `is-cut`, `is-drop`; beide Themes übersetzen weiter fehlerfrei, und `npm run typecheck` endet ohne Fehler.
- **AK16** Gegeben README und CHANGELOG des Kits, Wenn gelesen wird, Dann beschreibt die README im Abschnitt „Vue 3“ die drei Komponenten, das Datenformat, das Ereignis `aktion` mit allen Werten, die Tastenkürzel, das Menü mit `menue` und `standardMenue` und den Hinweis, dass die Anwendung jede Aktion selbst ausführt und dabei Rechte prüft und Löschen bestätigen lässt; der CHANGELOG hat einen Eintrag 1.15.0 mit #2959.
- **AK17** Gegeben der Host `packages_dev`, Wenn die Seite `/ui-kit-vue3` geöffnet wird, Dann zeigt sie einen `kit-explorer` mit Beispieldaten (Ordner, Dateien, ein Bild als Data-URL oder lokales Bild, keine externe Quelle) ohne Konsolenfehler, und jede Aktion wird auf der Seite als Text angezeigt.
- **AK18** (Mobil, Menü-Knopf) Gegeben ein Eintrag in `kit-tree-view` oder `kit-ordner-ansicht`, Wenn er rendert, Dann enthält er einen `button.kit-explorer__menue-knopf` mit `aria-label="Aktionen für <Name>"`, `aria-haspopup="menu"` und `tabindex="-1"`; ein Klick darauf wählt den Eintrag aus und öffnet dasselbe Menü wie ein Rechtsklick (AK5), ohne dass der Ordner auf- oder zuklappt oder `oeffnen` gesendet wird. Beide Themes blenden den Knopf nur bei `@media (hover: none)` ein und vergrößern dort die Einträge auf mindestens 44px Höhe.
- **AK19** (Mobil, Langdruck) Gegeben ein Eintrag, Wenn er per Touch (`pointerType: 'touch'`) 500 ms gedrückt gehalten wird, ohne den Finger mehr als 10px zu bewegen, Dann ist er ausgewählt und das Menü ist offen; wird früher losgelassen oder weiter bewegt, öffnet sich kein Menü. Ein Langdruck auf die freie Fläche wirkt wie ein Rechtsklick dort (AK12, AK21). Ein danach eintreffendes `contextmenu` (Android) öffnet kein zweites Menü.
- **AK20** (Mobil, Tippen und Aufbau) Gegeben `kit-ordner-ansicht`, Wenn ein Eintrag per Touch angetippt wird (`pointerType: 'touch'`, kein Langdruck), Dann sendet sie `{ aktion: 'oeffnen', knoten }` wie beim Doppelklick (im Explorer öffnet ein Ordner sich also mit einem Tippen); per Maus bleibt es bei Auswahl mit einfachem Klick. Beide Themes stellen `kit-explorer` bei schmalem Bildschirm (`max-width: 640px`) untereinander dar (Baum oben, Inhalt darunter).
- **AK21** (Oberste Ebene) Gegeben `<kit-tree-view mit-wurzel>`, Wenn auf die freie Fläche `.kit-tree-view__wurzel` unter den Einträgen rechts geklickt wird, Dann öffnet sich das Menü mit „Neuer Ordner“ und „Einfügen“; „Neuer Ordner“ sendet `{ aktion: 'neuer-ordner', knoten: <Wurzel> }` (`istWurzel(knoten)` ist true, `knoten.kinder` sind die Wurzeln). Ohne `mitWurzel` gibt es die Fläche und das Menü dort nicht (Verhalten wie 1.15).
- **AK22** (Oberste Ebene, Ablage und Ziehen) Gegeben `mitWurzel` und Eintrag X unterhalb eines Ordners mit Strg+X in der Ablage, Wenn auf der freien Fläche „Einfügen“ gewählt wird, Dann sendet der Baum `{ aktion: 'verschieben', knoten: X, ziel: <Wurzel> }`; ebenso beim Ziehen von X auf die freie Fläche (die Fläche trägt dabei `is-drop`). Liegt X schon auf oberster Ebene, wird nichts gesendet. Im `kit-explorer` mit `mitWurzel` gilt das auch für Einträge, die aus der Ordner-Ansicht gezogen werden.
- **AK23** (Lösch-Dialog) Gegeben `loeschenBestaetigen` und ein ausgewählter Eintrag „a.pdf“, Wenn Entf gedrückt oder im Menü „Löschen“ gewählt wird, Dann wird zunächst nichts gesendet, sondern ein Dialog (`kit-dialog`, Inhalt `.kit-explorer-loeschen`, `role="dialog"`) zeigt „„a.pdf“ wirklich löschen?“ (bei einem Ordner „Ordner „<Name>“ mit allem Inhalt wirklich löschen?“), der Fokus liegt auf „Abbrechen“; „Löschen“ sendet `{ aktion: 'loeschen', knoten }` genau einmal und schließt den Dialog, „Abbrechen“ oder Escape schließen ihn ohne Ereignis. Ohne `loeschenBestaetigen` sendet die Komponente sofort wie in AK7 (Verhalten wie 1.15). Im `kit-explorer` gibt es den Dialog auch nur einmal je Löschvorgang.
- **AK24** (Anzahl) Gegeben `mitAnzahl` und Ordner „2019“ mit Kindern Unterordner „Alt“ (mit 2 Dateien) und Dateien „b.pdf“, „foto.jpg“, Wenn Baum und Ordner-Ansicht rendern, Dann zeigt der Eintrag „2019“ im Baum `.kit-tree-view__anzahl` mit „2“ und „Alt“ mit „2“; in der Ordner-Ansicht zeigt der Ordner „Alt“ `.kit-ordner-ansicht__anzahl` mit „2“, Dateien zeigen keine Anzahl. Hat ein Ordner `anzahl: 17`, steht dort „17“. Die Zahl hat `aria-label` „<n> Dokumente“ (bei 1: „1 Dokument“). Ohne `mitAnzahl` gibt es keine Anzahl.
- **AK25** (Kern, Doku, Demo) Gegeben die Erweiterung, Wenn Klassen-Test, Theme-Build und `npm run typecheck` laufen, Dann bestehen sie, und beide Themes haben Regeln für die neuen Klassen; die README beschreibt `mitWurzel`, `loeschenBestaetigen`, `mitAnzahl`, `anzahl`, die Wurzel (`istWurzel`) und die Bedienung per Touch; der CHANGELOG hat 1.16.0 mit #2980; die Host-Seite `/ui-kit-vue3` zeigt den Explorer mit allen drei Optionen an ohne Konsolenfehler.

## Randfälle
1. Leerer Baum (`knoten = []`): kein Fehler, kein Eintrag.
2. Doppelte ids: nicht unterstützt (Vertrag: eindeutig).
3. Ändert die Anwendung `knoten` nach einer Aktion (z. B. Eintrag gelöscht), bleiben Auswahl und aufgeklappte Ordner erhalten, soweit ihre ids noch existieren; eine Auswahl auf eine nicht mehr vorhandene id wird leer.
4. Tastenkürzel wirken nur, wenn der Fokus in der Komponente liegt (nicht global auf der Seite) und nicht im Eingabefeld beim Umbenennen.
5. Escape schließt ein offenes Menü; ein Klick außerhalb ebenso.
6. macOS: Cmd zählt wie Strg (`metaKey`).
7. (1.16.0) Der Lösch-Dialog ist offen und `knoten` ändert sich so, dass der Eintrag fehlt → Dialog schließt ohne Ereignis.
8. (1.16.0) `mitWurzel` und leerer Baum: die freie Fläche ist da, „Neuer Ordner“ geht, „Einfügen“ ist bei leerer Ablage gesperrt.
9. (1.16.0) `anzahl: 0` zeigt „0“; ein negativer oder nicht ganzzahliger Wert wird nicht angezeigt.

## Annahmen (selbst entschieden, automode 2026-12-06)
1. **Vue 3 statt Blade:** Der Task lässt die Wahl; Explorer-Bedienung (Tastatur, Ziehen, Menü) braucht Zustand im Browser, der Kern `vue3/` ist der vorgesehene Ort (Entscheidung 0013 im Host). Zurück: Komponenten entfernen.
2. **Keine Serverseite:** Das Kit liefert keinen Controller und keinen Zugriff auf Dateisystem oder Storage. Grund: Rechte, Pfade und Löschbestätigung hängen an der Anwendung; ein Dateizugriff im Paket wäre ein Sicherheitsgrundsatz, den Joerg entscheiden müsste. Eine Laravel-Anbindung (z. B. Storage-Disk-Adapter) kann ein Folge-Task werden.
3. **„Verschieben“ im Menü** = „Ausschneiden“ + „Einfügen“ (wie im Windows Explorer) und Drag & Drop; kein eigener Eintrag mit Zielauswahl.
4. **Strg oder Umschalt beim Ablegen = Kopieren**, wie im Task beschrieben (im Windows Explorer kopiert nur Strg).
5. **Löschen ohne eigene Rückfrage:** Die Komponente sendet `loeschen`; die Bestätigung macht die Anwendung (z. B. `kit-dialog`).
6. **Einfachauswahl:** Ein Eintrag zur Zeit (siehe Nicht-Ziele).
7. **(#2980) Option statt neuer Standard:** `dokumente` und `gallerie` nutzen den Explorer schon (`dokumente` fragt beim Löschen per `window.confirm`). Ein eingebauter Dialog als Standard gäbe dort zwei Rückfragen, eine Wurzel-Aktion würde dort mit `id ''` ankommen. Darum `loeschenBestaetigen` und `mitWurzel` als Option mit Standard aus; Umstellung in den Apps als Folge-Task. Zurück: Props entfernen.
8. **(#2980) „Richtiger Dialog“** = `kit-dialog` des Kerns (modal, Fokusfalle, Escape) statt `window.confirm`/`alert`; Texte fest auf Deutsch wie die übrigen Menütexte.
9. **(#2980) „Anzahl der Dokumente“** = Dateien direkt im Ordner (ohne Unterordner); braucht die App etwas anderes (z. B. mit Unterordnern oder vom Server gezählt), setzt sie `anzahl` am Knoten.
10. **(#2980) Mobil** = Menü per Knopf „⋮“ und Langdruck, Tippen öffnet in der Ordner-Ansicht, größere Einträge, Explorer untereinander. Ziehen per Touch nicht (HTML5-Ziehen fehlt auf iOS); Verschieben geht per Ausschneiden/Einfügen über das Menü.
11. **(#2980) Menü-Knopf immer im DOM**, sichtbar nur auf Geräten ohne Hover; ändert die Darstellung am Desktop darum nicht.
12. **(#2980) Wurzel als gedachter Ordner mit `id ''`** statt `knoten: null`: Der Typ `KitExplorerAktion` bleibt unverändert (kein Bruch für TypeScript-Nutzer).

## Nicht-Ziele
- Serverseite (Controller, Storage, Upload, Rechte); Bestätigung außer beim Löschen (1.16.0, `loeschenBestaetigen`).
- (1.16.0) Ziehen per Touch, Wischgesten, eigene Mobil-Ansicht mit Umschalten zwischen Baum und Inhalt.
- Mehrfachauswahl (Strg-/Umschalt-Klick, Rahmen ziehen), Ablegen von Dateien vom Desktop (Upload).
- Adressleiste, Zurück/Vor, Suche, Sortieren per Spaltenkopf, Detailbereich, Spaltenbreiten.
- Nachladen von Kindern beim Aufklappen (lazy); der Baum kommt vollständig per Prop.
- Blade-Component, Varianten unter `vue/`.

## Entscheidungsspielraum
Interne Struktur, Reka-UI-Bausteine (z. B. `TreeRoot`, `ContextMenu`) oder eigene Umsetzung, Namen weiterer Props, Aufbau der Theme-Regeln, Text der Ereignisse auf der Host-Seite.
