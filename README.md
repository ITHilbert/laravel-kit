# ITHilbert Laravel Kit

**Beschreibung**: Tools für das Programmieren mit Laravel.

## Dokumentation

Die ausführliche Dokumentation befindet sich im Ordner `.project/doku/`:
- [Forms-Komponenten: Integration & Konsolidierung](.project/doku/forms-integration-und-konsolidierung.md)

### Vue-Komponenten (Tailwind)
- [DataTable-Komponente](.project/doku/vue-datatable.md) — generische DataTables.net-Kapselung mit Filter-Zeile, Aktions-Spalte und Server-/Client-side Modus

## Auslaufend

Diese Teile laufen aus. Neue Seiten verwenden sie nicht mehr: neue Seiten nutzen `vue3/` und das Theme `kern`; eine neue Major-Version entfernt sie. Bis dahin bleiben sie unverändert.

- `vue/bootstrap4`: Ersatz ist `vue3/` (Vue-3-Kern).
- `vue/bootstrap5`: Ersatz ist `vue3/` (Vue-3-Kern).
- `vue/tailwind`: Ersatz ist `vue3/` (Vue-3-Kern).
- `vue/vueapp_TW.js`: Ersatz ist `vue3/` mit `mountInseln`.
- `vue/vueapp_B5.js`: Ersatz ist `vue3/` mit `mountInseln`.
- `vue/vueapp_B4.js`: Ersatz ist `vue3/` mit `mountInseln`.
- Blade-Themes `bootstrap5` und `tailwind`: Ersatz ist das Theme `kern` (`LARAVELKIT_THEME=kern`).

Laufzeit-Hinweis: Bei aktivem Blade-Theme `bootstrap5` oder `tailwind` löst das Kit je Request einmal ein `E_USER_DEPRECATED` aus (Meldung beginnt mit `laravel-kit:`). Die `vueapp_*.js` geben beim Laden außerhalb von `production` eine `console.warn`-Warnung aus. Laravel leitet `E_USER_DEPRECATED` an den Kanal `deprecations` weiter (ab Werk `null`); sichtbar wird die Meldung mit `LOG_DEPRECATIONS_CHANNEL=stack` (oder einem anderen Kanal) in der `.env`. Das Kit schreibt nicht selbst ins Log.

## Installation

```bash
composer require ithilbert/laravel-kit
```

### Publish-Tag `laravelkit-assets`

Veröffentlicht `public/vendor/laravelkit/DataTable_DE.json` (deutsche Texte für DataTables, von userauth 3 genutzt):

```bash
php artisan vendor:publish --tag=laravelkit-assets
```

## Kit-Components (Blade)

Kit-Components sind Blade-Components mit dem Präfix `kit`. Aufruf: `<x-kit::NAME …>`. Der Name entspricht der gleichnamigen Vue-Komponente (`<x-kit::card-main>` entspricht `<card-main>`). Ihre Attribute stimmen mit der Vue-Komponente überein. Weitere Attribute wie `class`, `id`, `required` oder `data-*` landen am Hauptelement.

Das Markup kommt aus dem Template des konfigurierten Themes. Kit-Components erzeugen keine Vue-Tags und keine `v-`- oder `:`-Attribute. Ein Ausdruck wie `{{ 7*7 }}` in einem Attribut wird als Text ausgegeben.

### Theme-Schalter

Das Theme legt die Config `laravelkit.theme` fest (Env `LARAVELKIT_THEME`, Paket-Config `src/Config/laravelkit.php`):

- `kern`: Markup und Klassen `kit-…` wie der Vue-3-Kern, ohne Bootstrap- oder Tailwind-Klassen und ohne Icon-Schrift (Templates unter `src/Views/kit/kern/`). Die Optik kommt aus `vue3/kit.css` (Funktion) und einer Theme-Datei: `vue3/themes/bootstrap5.scss` (Bootstrap-Sass vorher importieren) oder `vue3/themes/tailwind.css`. Tabs und Combobox bindet `js/tabs.js` bzw. `js/combobox.js` über `data-`-Attribute.
- `tailwind` (Default, wenn `LARAVELKIT_THEME` nicht gesetzt ist): eingefroren, wird nicht mehr gepflegt (Entscheidung 0013)
- `bootstrap5`: eingefroren, wird nicht mehr gepflegt (Entscheidung 0013)

Jeder andere Wert führt beim Rendern einer Kit-Component zu einer `ITHilbert\LaravelKit\Kit\UnbekanntesThemeException`. Die Meldung nennt den Wert und die erlaubten Werte. Ein leerer Wert (`LARAVELKIT_THEME=` oder `null`) gilt ebenfalls als unbekannt. Ein Rückfall auf ein anderes Theme erfolgt nicht.

```env
LARAVELKIT_THEME=bootstrap5
```

#### Theme `kern`: Klassen und Skript-Bindung

Jedes gerenderte Element trägt höchstens eine Klasse `kit-<name>` bzw. `kit-<name>__<teil>`. Zustände sind nur `is-invalid`, `is-active`, `is-open` und `disabled`. Symbole sind inline-SVG mit `aria-hidden="true"`, eine Icon-Schrift gibt es nicht.

`vue3/kit.css` liefert die Funktion (z. B. ein ausgeblendetes Panel). Die Optik kommt aus `vue3/themes/bootstrap5.scss` oder `vue3/themes/tailwind.css`; beide Themes haben Regeln für `kit-button`, `kit-card`, `kit-tabs__body`, `kit-breadcrumb`, `kit-show-euro` und `kit-show-date`.

| Baustein(e) | Wurzel | Teile |
|---|---|---|
| `input-text`, `input-email`, `input-password`, `input-date`, `input-number` | `kit-<baustein>` | `__label`, `__input`, `__error` |
| `input-euro` | `kit-input-euro` | `__label`, `__input`, `__suffix` („€“), `__error` |
| `input-file`, `input-file-img` | `kit-input-file` | `__label`, `__input`, `__error` |
| `text-area` | `kit-textarea` | `__label`, `__input`, `__error` |
| `select` | `kit-select` | `__label`, `__input`, `__error` |
| `checkbox` | `kit-checkbox` | `__input`, `__label`, `__error` |
| `combobox` | `kit-combobox` | `__label`, `__select` (verstecktes `<select>`), `__error`; das Skript ergänzt `__input`, `__trigger`, `__list`, `__item` |
| `label` | `kit-label` | — |
| `input-hidden` | keine Klasse | — |
| `button`, `button-back`, `button-cancel`, `button-create`, `button-delete`, `button-edit`, `button-save`, `button-show`, `button-submit` | `kit-button` mit `data-variant="<variant>"` (`button`: Prop `variant`, sonst der Name ohne `button-`) | `__icon` (SVG) |
| `card-main`, `card-main-header`, `card-body`, `card-footer` | `kit-card` | `kit-card__header`, `kit-card__body`, `kit-card__footer` |
| `tabs-header`, `tab-header`, `tabs-body`, `tab-body` | — | `kit-tabs__list`, `kit-tabs__tab`, `kit-tabs__body`, `kit-tabs__panel` |
| `show-euro`, `show-date` | `kit-show-euro`, `kit-show-date` | — |
| `breadcrumb` | `kit-breadcrumb` | `__list` |
| `dialog-delete` | `kit-dialog` | `__overlay`, `__content`, `__title` |

Die Skripte binden die Kern-Templates über `data-`-Attribute:

- `js/tabs.js`: `data-kit-tabs` (am `tabs-header`) und `data-kit-tabs-body` (am `tabs-body`) bilden die Gruppe, `data-kit-tab` (Reiter) und `data-kit-tab-body` (Panel) tragen den `name`.
- `js/combobox.js`: `select[data-kit-combobox]` innerhalb von `div.kit-combobox`. Das Skript setzt `__input`, `__trigger`, `__list` und `__item` als Geschwister des Selects in die Wurzel. Die Ausgabe der Themes `bootstrap5` und `tailwind` bleibt unverändert.
- `js/loesch-dialog.js`: `data-kit-delete-dialog` (Wurzel des Lösch-Dialogs), `data-kit-delete-abbrechen` und `data-kit-delete-bestaetigen` an den Schließ- und Bestätigen-Elementen.

### Verfügbare Kit-Components

- Karten: `card-main`, `card-main-header`, `card-body`, `card-footer`
- Dialog: `dialog-delete`
- Buttons: `button-create`, `button-edit`, `button-show`, `button-delete`, `button-save`, `button-back`, `button-submit`, `button-cancel`, `button` (`variant` ergibt die Klasse `btn-<variant>`, Default `primary`; `type` den Typ, Default `button`)
- Formularfelder: `label`, `input-text`, `input-email`, `input-password`, `input-date`, `input-euro`, `input-number`, `input-hidden`, `input-file`, `input-file-img`, `text-area`, `checkbox`, `combobox`, `select`
  - `combobox`: `options` als Array, Collection oder JSON-Text mit `cbKey`/`cbCaption`; `value` wählt die Option.
  - `select`: `options` wie `combobox`, zusätzlich als Schlüssel→Text-Array (`['a' => 'Alpha']`); `value` wählt die Option, bei `multiple` alle Optionen aus einem Array. `placeholder` ergibt eine erste Option mit leerem Wert.
  - `label`: `for` setzt das Ziel; der Text wird escaped.
  - Theme `bootstrap5`: `input-text`, `input-email`, `input-password`, `input-date`, `input-number`, `input-euro`, `text-area` und `combobox` erzeugen mit `label="Text"` davor ein `<label for="<feld-id>" class="form-label">` (über `kit::label`, Text escaped, leer = kein Label). `for` zeigt auf die id des Feldes; die `combobox` bekommt mit `label` ohne `id` die id aus dem Namen.
  - `input-file`: `accept`, `multiple` und `required` gehen an das `<input>`. Ein Wert wird nie vorbelegt.
- Tabs: `tabs-header`, `tab-header`, `tabs-body`, `tab-body`
- Sonstiges: `breadcrumb`, `show-euro`, `show-date`, `kontakt-leiste` (eigener Abschnitt „Kontakt-Leiste“), `mail-schutz` und `mail-schutz-skript` (Abschnitt „E-Mail-Schutz“)

Fehlt ein Pflicht-Attribut, das die Vue-Komponente mit Default hat (z. B. `button-save` ohne Text), gilt derselbe Default.

### Kontakt-Leiste

Feste Leiste mit Telefon, E-Mail und WhatsApp, themenunabhängig, mit Inline-CSS und Inline-SVG (kein Script, keine externen Quellen). Mobil am unteren Rand, ab 768 px rechts am Rand mit ausklappender Fahne. Einbinden im Layout vor `</body>`:

```blade
<x-kit::kontakt-leiste />
```

**Nicht innerhalb einer Vue-2-Wurzel einbinden** (z. B. `<div id="vue-app">` mit `el: '#vue-app'`): Vue 2 kompiliert den Inhalt der Wurzel als Template und verwirft dabei das `<style>` der Komponente, die Leiste erscheint ungestylt. Das Include steht hinter dem schließenden Tag der Wurzel, direkt vor `</body>`. Das Server-HTML ist korrekt, nur das DOM nach dem Kompilieren verliert das CSS; PHPUnit-Tests sehen das nicht. Vue 3 ist nicht betroffen.

Config `laravelkit.kontakt_leiste` (leere Werte lassen den Link entfallen, ohne jeden Kontaktweg keine Ausgabe):

| Schlüssel | Env | Bedeutung |
|---|---|---|
| `aktiv` | `LARAVELKIT_KONTAKT_AKTIV` | Standard `true` |
| `telefon` | `LARAVELKIT_KONTAKT_TELEFON` | internationale Nummer, z. B. `+49 4344 3899378`; für `tel:` und WhatsApp werden nur die Ziffern verwendet |
| `telefon_anzeige` | `LARAVELKIT_KONTAKT_TELEFON_ANZEIGE` | Anzeigeform als Text; leer = `telefon` |
| `email` | `LARAVELKIT_KONTAKT_EMAIL` | Adresse |
| `whatsapp` | `LARAVELKIT_KONTAKT_WHATSAPP` | eigene Nummer für WhatsApp; leer = `telefon` |
| `whatsapp_text` | `LARAVELKIT_KONTAKT_WHATSAPP_TEXT` | vorbelegter Nachrichtentext, wird URL-kodiert |
| `mail_schutz` | `LARAVELKIT_KONTAKT_MAIL_SCHUTZ` | Standard `false`; `true` = E-Mail-Link geschützt (Abschnitt „E-Mail-Schutz“) |

Farben, Rahmen, Schrift und Abstand lassen sich über CSS-Variablen am Element `.kontakt-leiste` anpassen, ohne das Paket-CSS zu überschreiben:

| Variable | Wirkung |
|---|---|
| `--kontakt-leiste-bg` | Hintergrund der Links |
| `--kontakt-leiste-text` | Symbol- und Textfarbe |
| `--kontakt-leiste-rand` | Trennlinien und Rahmen |
| `--kontakt-leiste-schatten` | Schattenfarbe der mobilen Leiste |
| `--kontakt-leiste-font` | Schriftfamilie |
| `--kontakt-leiste-top` | Abstand oben der Fähnchen, ab 768 px |
| `--kontakt-leiste-z` | `z-index` der Leiste |

```css
.kontakt-leiste { --kontakt-leiste-bg: #107c41; }
```

Hinweise:

- Unter 768 px bekommt `body` unten Innenabstand in Leistenhöhe; im Druck ist die Leiste ausgeblendet.
- Der WhatsApp-Link ruft beim Klick `wa.me` (Meta) auf, dabei werden Daten an Meta übertragen. Die Datenschutzerklärung des Projekts muss WhatsApp nennen.
- Vor dem Livegang `https://wa.me/<nummer>` am Handy öffnen; der Chat muss mit der eingetragenen Nummer erscheinen. Ein WhatsApp-Business-Konto wird empfohlen.

### E-Mail-Schutz

Sichtbare E-Mail-Adressen vor Adress-Sammlern schützen: Der Server schreibt die Adresse nur kodiert ins HTML (`data-kit-mail`), das Skript `js/mail-schutz.js` macht im Browser daraus einen `mailto:`-Link mit der Adresse als Text. Ohne JavaScript zeigt das Element einen Link zum Kontaktformular bzw. einen Hinweis.

```blade
<x-kit::mail-schutz adresse="info@example.org" />
<x-kit::mail-schutz adresse="info@example.org" text="Schreiben Sie uns" betreff="Anfrage Website" class="link" />
<x-kit::mail-schutz adresse="info@example.org" fallback-url="/kontakt" />
```

- Props: `adresse` (Pflicht; leer oder ohne `@` = keine Ausgabe), `text` (eigener Linktext; enthält er die Adresse, wird er ignoriert), `betreff` (wird im Browser als `?subject=` angehängt), `fallback-url`. Weitere Attribute (`class`, `id`, `data-*`) landen am Element.
- Ohne JavaScript: Link „Kontaktformular“ (`laravelkit::mail_schutz.kontaktformular`) auf das erste vorhandene Ziel aus Prop `fallback-url`, Config `laravelkit.mail_schutz.fallback_url`, benannte Route `kontakt`. Gibt es keines, ein `<span>` mit dem Hinweis „E-Mail-Adresse wird mit JavaScript angezeigt“ (`laravelkit::mail_schutz.hinweis`), kein toter Link.
- Die Komponente gibt nie ein `<script>` aus.

**Skript einbinden** (einmal je Seite, z. B. im Layout vor `</body>`; doppelt eingebunden steht es nur einmal im Quelltext):

```blade
<x-kit::mail-schutz-skript />
```

Das ergibt `<script src="/_kit/mail-schutz.js?v=<hash>" defer></script>`: Route `laravelkit.mail-schutz` des Pakets (ohne Middleware-Gruppe `web`, also ohne Session-Cookie), gleiche Domain, kein Inline-Code. Mit einer Content-Security-Policy reicht `script-src 'self'`, ein `nonce` ist nicht nötig. Die Version in der URL ist der Hash des Inhalts; nach einem Update lädt der Browser die neue Datei.

**Alternativ im Build** (Route dann per `LARAVELKIT_MAIL_SCHUTZ_ROUTE=false` abschaltbar):

```js
import '../../vendor/ithilbert/laravel-kit/js/mail-schutz.js'
```

Pfad relativ zur Build-Datei auf `vendor/ithilbert/laravel-kit/js/mail-schutz.js`. Das Skript ist klassisch (kein `export`), unter 2 KB, ohne Abhängigkeiten und wartet bei Bedarf auf `DOMContentLoaded`. Nachgeladene Inhalte (Vue, Livewire) dekodiert `window.kitMailSchutz.init(element)`.

**Fertiges HTML, z. B. das Impressum aus consentLaw:**

```blade
{!! \ITHilbert\LaravelKit\Kit\MailSchutz::html($html) !!}
```

`MailSchutz::html($html)` ersetzt jeden `<a href="mailto:…">` und jede frei im Text stehende Adresse durch die geschützte Ausgabe. Linktext, der die Adresse enthält, setzt erst das Skript; anderer Linktext bleibt. Adressen in Attributen anderer Elemente, in `<script>`, `<style>`, `<textarea>` und Kommentaren bleiben unverändert; HTML ohne Adresse kommt unverändert zurück. Die Kodierung allein: `MailSchutz::kodieren($adresse)`.

**Modus `sichtbar` (Impressum, Datenschutz, ab 1.18):** Im Impressum muss die E-Mail-Adresse auch ohne JavaScript lesbar sein (§ 5 Abs. 1 Nr. 2 DDG); ein Kontaktformular ersetzt sie nicht. Dafür gibt es den Modus `sichtbar`:

```blade
<x-kit::mail-schutz adresse="info@example.org" modus="sichtbar" />
{!! \ITHilbert\LaravelKit\Kit\MailSchutz::html($html, 'sichtbar') !!}
```

Die Ausgabe ist ein `<span data-kit-mail="…">`, dessen Inhalt die Adresse als numerische HTML-Entities ist (abwechselnd dezimal und hex, z. B. `&#105;&#x6e;&#102;…`). Der Browser zeigt sie ohne JavaScript als Text an, man kann sie kopieren. Das Skript macht daraus den `mailto:`-Link. Es gibt keinen Fallback-Link und keinen Hinweis. `text` und ein abweichender mailto-Linktext werden ignoriert, damit die Adresse sichtbar bleibt, `betreff` wirkt. Die Kodierung allein: `MailSchutz::entities($adresse)`. Das ist nur ein Teilschutz: Crawler, die Entities dekodieren, lesen die Adresse. Kopf, Fuß, Fähnchen und Kontaktseite bleiben beim Standardmodus `link` (ohne `modus`; ein unbekannter Wert gilt ebenfalls als `link`).

**Kontakt-Leiste:** `LARAVELKIT_KONTAKT_MAIL_SCHUTZ=true` gibt den E-Mail-Link der Leiste geschützt aus (Fallback wie oben; ohne Fallback-Ziel ein Link ohne `href` mit dem Hinweis). Das Skript zeigt danach die Adresse in der Fahne, `aria-label` lautet „E-Mail an <adresse>“. Die Leiste selbst enthält weiterhin kein Script, `<x-kit::mail-schutz-skript />` gehört ins Layout.

Config `laravelkit.mail_schutz`:

| Schlüssel | Env | Bedeutung |
|---|---|---|
| `route` | `LARAVELKIT_MAIL_SCHUTZ_ROUTE` | Standard `true`: Route `GET /_kit/mail-schutz.js` |
| `fallback_url` | `LARAVELKIT_MAIL_SCHUTZ_FALLBACK_URL` | Ziel ohne JavaScript; leer = Route `kontakt`, sonst Hinweis |

Markup-Vertrag zwischen Server und Skript: `data-kit-mail` (Kodierung: zwei Hex-Zeichen Schlüssel 1–255, dann je UTF-8-Byte der Adresse XOR Schlüssel als zwei Hex-Zeichen), `data-kit-mail-anzeige` (eigener Text), `data-kit-mail-betreff` (Betreff), `data-kit-mail-aria` (Vorlage für `aria-label` mit `{adresse}`), innen `[data-kit-mail-text]` (nur dessen Text wird ersetzt, sonst der ganze Linktext). Nach dem Dekodieren entfernt das Skript diese Attribute.

Grenze: Crawler, die JavaScript ausführen, sehen die Adresse wie ein Mensch. Der Schutz deckt die üblichen Sammler ab, die nur das HTML lesen.

### Beispiel

```blade
<x-kit::card-main>
    <x-kit::card-main-header>Kunde anlegen</x-kit::card-main-header>
    <x-kit::card-body>
        <form method="POST" action="{{ route('kunden.store') }}">
            @csrf
            <x-kit::input-text name="name" label="Name" :value="old('name')" required />
            <x-kit::input-euro name="stundensatz" :value="old('stundensatz')" />
            <x-kit::button-save />
        </form>
    </x-kit::card-body>
</x-kit::card-main>
```

### Log-Tabelle abschalten

Die Migration der Tabelle `log` wird standardmäßig geladen. Mit der Config `laravelkit.log_tabelle` (Env `LARAVELKIT_LOG_TABELLE=false`) entfällt sie; alle anderen Migrationen laufen weiter.

### old() und Fehleranzeige

Die Felder `input-text`, `input-email`, `input-date`, `input-number`, `input-euro`, `text-area`, `combobox` und `select` belegen ihren Wert aus `old(<Feldname>)` vor, wenn kein `value` übergeben ist (bei `text-area` auch kein Slot-Inhalt). Ein übergebenes `value` hat Vorrang. In Bearbeiten-Formularen schreibt man deshalb:

```blade
<x-kit::input-text name="name" label="Name" :value="old('name', $kunde->name)" />
```

Feldnamen in Array-Schreibweise werden in Punktschreibweise gelesen: `adresse[ort]` liest `old('adresse.ort')`, `tags[]` liest `old('tags')`. Liefert `old()` ein Array für ein Einzelfeld, bleibt das Feld leer. `input-password`, `input-file` und `input-file-img` werden nie vorbelegt.

Die Fehleranzeige ist standardmäßig aus. Sie wird pro Feld mit dem Attribut `fehler` (`:fehler="false"` schaltet aus) oder für alle Felder über die Config `laravelkit.fehleranzeige` (Env `LARAVELKIT_FEHLERANZEIGE=true`) aktiviert; das Attribut geht der Config vor, ein leeres `fehler=""` folgt der Config, ein Attribut `error="Text"` aktiviert das Feld ebenfalls. Das Attribut `fehler` erscheint nicht im HTML, `old()` bleibt immer aktiv.

Ist die Fehleranzeige aktiv und enthält der geteilte `$errors`-Bag Fehler zum Feldnamen, zeigen `input-text`, `input-email`, `input-password`, `input-date`, `input-number`, `input-euro`, `input-file`, `input-file-img`, `text-area`, `combobox` und `select` die erste Meldung unter dem Feld:

- Die Meldung steht in einem Element mit der id `<id>-error`. Tailwind: Klasse `field-error`, Bootstrap 5: `invalid-feedback d-block`.
- Das Feld bekommt `aria-invalid="true"` und `aria-describedby="<id>-error"`. Ein übergebenes `aria-describedby` bleibt erhalten, die Fehler-id wird angehängt.
- Im Theme `bootstrap5` bekommt das Feld zusätzlich die Klasse `is-invalid`.
- Die Meldung wird escaped. Ein Attribut `error="Text"` überschreibt die Meldung aus dem Bag.
- Ohne `$errors` im View (z. B. Rendern ohne Middleware) erscheint nichts.

**Upgrade-Hinweis:** Wer Fehler selbst anzeigt, ändert nichts (das Kit zeigt standardmäßig keine). Wer die Kit-Anzeige will, setzt `fehler` am Feld oder `LARAVELKIT_FEHLERANZEIGE=true`.

Die id ist das Attribut `id`, sonst der Feldname ohne `[` und `]`: `adresse[ort]` ergibt `adresse_ort`, `tags[]` ergibt `tags`.

### Dateien hochladen

`input-file` und `input-file-img` funktionieren nur in einem Formular mit `enctype="multipart/form-data"`. Das Kit setzt das Attribut nicht selbst:

```blade
<form method="post" enctype="multipart/form-data">
    @csrf
    <x-kit::input-file name="bild" label="Bild" accept="image/png" />
    <x-kit::button-save />
</form>
```

### HForm und Blade-Formulare

Für Blade-Formulare ist `HForm` durch die Formular-Components oben ersetzbar. `HForm` bleibt für Bestandsprojekte erhalten.

### CSS-Klassen

Das Kit-CSS liefert `field-error` für die Fehlermeldung (`vue/tailwind/forms/field-error.css`, über `forms.css` eingebunden) sowie `btn-primary` und `btn-secondary` für `<x-kit::button>` (`vue/tailwind/buttons/`). Im Theme `bootstrap5` gelten die Bootstrap-Klassen `invalid-feedback`, `is-invalid`, `btn-primary` und `btn-secondary`. Die CSS-Dateien müssen im Projekt eingebunden sein (siehe „Integrations-Voraussetzungen“).

### Vue-Checkbox (`checkbox`, tailwind und bootstrap5)

`checked` entscheidet über das Häkchen: `checked="1"`, `checked="checked"`, `checked="true"`, `:checked="true"` und `:checked="1"` haken an (Groß-/Kleinschreibung egal), `checked="0"`, `checked="false"`, `:checked="false"` nicht – auch nicht bei `value="1"`. Ohne `checked` gilt wie bisher `value` 1 als angehakt. `checked` ohne Wert (`<checkbox checked>`) ist `checked=""` und hakt **nicht** an; zum Anhaken `checked="1"` oder `:checked="true"` schreiben. `value` bleibt der gesendete Wert.

### Checkbox im Theme bootstrap5

Im Theme `bootstrap5` bestimmt das Attribut `checked` den Zustand. `value` ist nur der gesendete Wert (Default `1`). Ohne `checked` ist die Checkbox nicht angehakt. Die Vue-Version aus `vue/bootstrap5` nimmt nur ohne `checked` den `value` als Zustand (siehe Abschnitt „Vue-Checkbox“); die Kit-Component ist ohne `checked` nie angehakt und weicht darin bewusst ab.

```blade
<x-kit::checkbox name="aktiv" value="1" :checked="$kunde->aktiv" />
```

Im Theme `tailwind` folgt die Kit-Component der Vue-Version: angehakt ist sie, wenn `value` gleich `1` oder `true` ist.

### Tabs

Eine Tab-Gruppe bindet ihre Reiter und Inhalte über `data-kit-tabs` (am `tabs-header`) und `data-kit-tabs-body` (am `tabs-body`). Der Name (`name`) eines Reiters und seines Inhalts muss zusammenpassen. Die Reiter-Namen gelten seitenweit: Sie erzeugen die IDs `<name>-tab` und `<name>`. Zwei Gruppen auf einer Seite schalten unabhängig voneinander, solange ihre Namen eindeutig sind.

Ohne Gruppennamen (kein `data-kit-tabs`, die Components setzen dann einen leeren Wert) gehört ein `tabs-header` zum nächsten folgenden `tabs-body` in Dokumentreihenfolge. Header und Body müssen dafür nicht im selben Elternelement stehen. Der Header darf zum Beispiel in `card-main-header` liegen und der Body in `card-body`:

```blade
<x-kit::card-main>
    <x-kit::card-main-header>
        <x-kit::tabs-header>
            <x-kit::tab-header name="tab-daten" active>Daten</x-kit::tab-header>
            <x-kit::tab-header name="tab-adresse">Adresse</x-kit::tab-header>
        </x-kit::tabs-header>
    </x-kit::card-main-header>
    <x-kit::card-body>
        <x-kit::tabs-body>
            <x-kit::tab-body name="tab-daten" active>…</x-kit::tab-body>
            <x-kit::tab-body name="tab-adresse">…</x-kit::tab-body>
        </x-kit::tabs-body>
    </x-kit::card-body>
</x-kit::card-main>
```

Mit Gruppennamen gehören alle `tabs-body` mit demselben Wert in `data-kit-tabs-body` zur Gruppe, egal wo sie stehen. Gleiche Namen in zwei Gruppen erzeugen doppelte IDs. Bootstrap-JS kann dann falsch reagieren, das ist nicht unterstützt.

`active` (Boolean, Default `false`) markiert den Reiter und seinen Inhalt, der beim Laden sichtbar sein soll. Ohne `active` ist beim Laden kein Reiter sichtbar.

```blade
<x-kit::tabs-header data-kit-tabs="stammdaten">
    <x-kit::tab-header name="tab-daten" active>Daten</x-kit::tab-header>
    <x-kit::tab-header name="tab-adresse">Adresse</x-kit::tab-header>
</x-kit::tabs-header>
<x-kit::tabs-body data-kit-tabs-body="stammdaten">
    <x-kit::tab-body name="tab-daten" active>…</x-kit::tab-body>
    <x-kit::tab-body name="tab-adresse">…</x-kit::tab-body>
</x-kit::tabs-body>
```

Das Umschalten übernimmt das Kit-Skript `js/tabs.js` ohne Vue. Es wird einmal pro Seite eingebunden:

```javascript
import { initTabs } from '../../vendor/ithilbert/laravel-kit/js/tabs.js';

initTabs();
```

Das Tailwind-Theme braucht zusätzlich `tabs.css` (siehe Integrations-Voraussetzungen), damit `.tab-body.active` greift.

### Durchsuchbares Select (`search`, Bootstrap 4/5)

Die Vue-Komponente `search` rendert ein `select.selectcb` und macht es beim Mounten durchsuchbar. Das übernimmt das Kit-Skript `js/combobox.js` mit `initCombobox(root = document)`. Es blendet jedes `select.selectcb` unter `root` aus und setzt dahinter `span.kit-combobox` mit Eingabefeld, Knopf und Trefferliste. Das Select bleibt die Quelle des Formularwerts. Eine Auswahl löst am Select das Ereignis `change` aus. Ein Select wird nur einmal gebunden, ein zweiter Aufruf ändert nichts.

`search` unterstützt `v-model`: Die Komponente hält die Auswahl selbst, meldet jede Änderung per `input` und übernimmt eine geänderte Prop `value` (auch geänderte `options`) in Select und Eingabefeld. Wer das Select außerhalb von Vue ändert, ruft `aktualisiereCombobox(element)` aus `js/combobox.js` auf: Das Eingabefeld zeigt dann den Text der gewählten Option (leer ohne Auswahl), die Liste liest beim Öffnen die aktuellen Optionen. `element` ist das Select selbst oder ein Element, das solche Selects enthält. Ohne Combobox-Select tut der Aufruf nichts.

jQuery UI ist dafür nicht mehr nötig: Host-Projekte entfernen `jquery-ui` aus ihrer `package.json` (`npm uninstall jquery-ui`). jQuery selbst bleibt für DataTables.

Select-Elemente mit Klasse `selectcb` außerhalb der Komponente (z. B. in Blade) bindet die Komponente nicht. `initCombobox()` bindet dagegen jedes `select[data-kit-combobox]` (Theme `kern`, Abschnitt „Theme `kern`: Klassen und Skript-Bindung“). Das frühere `window.onload` gibt es nicht mehr, das Projekt ruft `initCombobox()` selbst auf:

```javascript
import { initCombobox } from '../../vendor/ithilbert/laravel-kit/js/combobox.js';

initCombobox();
```

Die CSS-Klassen heißen `kit-combobox`, `kit-combobox-input`, `kit-combobox-button` und `kit-combobox-list` (früher `ui-combobox-*`). Der markierte Eintrag der Liste trägt die Klasse `active`.

### Lösch-Button und Lösch-Dialog

`button-delete` nimmt `value` entgegen, die ID des Datensatzes. Der Button gibt sie als `data-kit-delete` aus und hat `type="button"`. Ohne `value` fehlt `data-kit-delete`. Ein Klick meldet die ID über das Ereignis `kit:delete`. `initLoeschen()` aus `js/loeschen.js` nimmt die Meldung entgegen und muss einmal pro Seite laufen:

```blade
<x-kit::button-delete value="{{ $kunde->id }}" />
```

```javascript
import { initLoeschen } from '../../vendor/ithilbert/laravel-kit/js/loeschen.js';

initLoeschen();
```

Den Dialog bindet die Insel `dialog-delete` (Theme `tailwind`) über `data-vue` und `data-props` ein. Die Props sind `titel`, `body` und `route`. Die Route endet auf ein Pfadsegment, das der Dialog durch die ID des Datensatzes ersetzt. Ein Dialog pro Seite genügt für alle `button-delete`-Buttons der Seite (mehrere Dialoge: siehe `kanal` unten):

```blade
<div data-vue="dialog-delete" data-props="{{ json_encode([
    'titel' => 'Kunde löschen',
    'body' => 'Den Kunden wirklich löschen?',
    'route' => route('kunden.destroy', 0),
]) }}"></div>
```

Der Dialog sendet nicht selbst. Er setzt die `action` des Formulars `#formDelete` der Seite auf die Lösch-Route und sendet es ab. Das Formular mit `id="formDelete"` legt das Projekt an. Methode (`@method('DELETE')`) und CSRF-Feld (`@csrf`) gehören in dieses Formular.

**Bisheriger Öffnungsweg:** Projekte, die den Dialog selbst öffnen, funktionieren weiter. Sie setzen eine globale `deleteID` und rufen `document.getElementById('myModalDelete').classList.remove('hidden')` auf. Das Overlay behält dafür `id="myModalDelete"` und trägt das Attribut `route` mit dem Wert des Props. „Löschen“ bildet die Route dann aus `deleteID`. Öffnet ein `button-delete` den Dialog, gilt dessen ID, auch wenn `deleteID` gesetzt ist. Diese ID gilt nur für diesen einen Öffnungsvorgang. Nach Schließen (Abbruch, Escape, Klick neben den Dialog) oder Absenden ist sie vergessen, ein danach über den alten Weg geöffneter Dialog nutzt wieder `deleteID`. Ist keine Route bestimmbar (kein Ereignis, `deleteID` nicht gesetzt oder leer) oder fehlt `#formDelete`, schließt „Löschen“ den Dialog, ohne zu senden.

Die Zustandslogik des Dialogs steht in `erzeugeLoeschDialog()` aus `js/loeschen.js`. Die Vue-Komponente verdrahtet sie nur.

Die Insel wird mit dem Mount-Helfer gemountet (siehe unten).

**Blade-Component `<x-kit::dialog-delete>`:** Statt Insel und eigenem Formular bindet das Projekt eine Component ein. Die Props sind `titel` (Standard „Löschen“), `body` (Standard „Diesen Eintrag wirklich löschen?“) und `route` (Pflicht, endet auf ein Pfadsegment, das durch die ID ersetzt wird). Alle Werte werden escaped ausgegeben. Das Formular `#formDelete` (CSRF, `DELETE`) kommt aus der Component, das Projekt legt kein eigenes an. Ohne `kanal` ein Dialog pro Seite:

```blade
<x-kit::dialog-delete titel="Kunde löschen" body="Den Kunden wirklich löschen?" :route="route('kunden.destroy', 0)" />
```

**Mehrere Dialoge je Seite (`kanal`):** Braucht eine Seite zwei Lösch-Ziele (z. B. Verfahren und Beleg), bekommen `button-delete` und `dialog-delete` die optionale Prop `kanal` (kurzer Name aus Buchstaben, Ziffern, `-` und `_`; ein anderer Wert bricht das Rendern mit `InvalidArgumentException` ab, ein leerer gilt als kein Kanal). Ein Klick öffnet dann nur den Dialog desselben Kanals; ein Dialog ohne Kanal öffnet nur bei Buttons ohne Kanal. Der Button gibt den Kanal als `data-kit-delete-kanal` aus, `onLoeschen()` liefert `{ id, kanal }` (ohne Kanal `kanal: null`). Mit Kanal `beleg` heißen die IDs `formDelete-beleg`, `myModalDelete-beleg`, `DialogDeleteButton1-beleg`/`DialogDeleteButton2-beleg` (Vue-Insel, `kanal` steht in `data-props`) bzw. `kit-dialog-delete-titel-beleg` (Theme `kern`, Wurzel mit `data-kanal="beleg"`). Der bisherige Öffnungsweg (globale `deleteID`, `#myModalDelete`) gilt nur für den Dialog ohne Kanal. Ohne `kanal` bleibt alles wie bisher.

```blade
<x-kit::dialog-delete :route="route('verfahren.destroy', 0)" />
<x-kit::dialog-delete kanal="beleg" titel="Beleg löschen" :route="route('belege.destroy', 0)" />

<x-kit::button-delete value="{{ $verfahren->id }}" />
<x-kit::button-delete value="{{ $beleg->id }}" kanal="beleg" />
```

**Sprache:** Fehlen `titel` und `body`, kommen die Texte (und die Buttons „Abbrechen“/„Löschen“ im Theme `kern`) aus den Sprachdateien `laravelkit::dialog.*` (`titel`, `body`, `abbrechen`, `loeschen`; `de` und `en`, nach `app()->getLocale()`). Überschreiben per Props oder durch eigene Dateien unter `lang/vendor/laravelkit/<sprache>/dialog.php`. Die Vue-Themes bekommen die aufgelösten Texte in `data-props`.

- **Theme `kern`:** Die Component gibt einen Blade-Dialog aus (`div.kit-dialog` mit `data-kit-delete-dialog`, offen/zu über das Attribut `hidden`), ohne Vue. `initLoeschDialog()` aus `js/loesch-dialog.js` verdrahtet ihn und muss einmal pro Seite laufen; es ruft `initLoeschen()` selbst auf. Abbrechen, Klick auf das Overlay und Escape schließen den Dialog, „Löschen“ setzt die `action` von `#formDelete` und sendet. Die Zustandslogik kommt aus `erzeugeLoeschDialog()`. Beim Öffnen steht der Fokus auf „Abbrechen“, beim Schließen geht er an den auslösenden Button zurück (sofern dieser noch in der Seite hängt), und Tab bleibt im offenen Dialog. `vue3/kit.css` muss geladen sein; sie liefert die feste Ebene des Dialogs.
- **Themes `bootstrap5` und `tailwind` (eingefroren):** Die Component gibt die Vue-Insel `dialog-delete` mit `data-props` aus, danach `#formDelete`. Gemountet wird wie oben über den Mount-Helfer, `initLoeschDialog()` ist dort nicht nötig.

```javascript
import { initLoeschDialog } from '../../vendor/ithilbert/laravel-kit/js/loesch-dialog.js';

initLoeschDialog();
```

### Mount-Helfer `mountInseln`

`mountInseln(verzeichnis, root = document)` aus `js/mount-inseln.js` mountet Vue-Inseln (Vue 3). Für jedes Element mit `data-vue` unter `root` lädt er die Komponente aus dem Insel-Verzeichnis und mountet sie als eigene App. Die Props kommen aus `data-props` (JSON-Objekt). Fehlt `data-props`, hat die Insel keine Props.

Das Insel-Verzeichnis ist ein Objekt. Der Schlüssel entspricht dem Wert von `data-vue`, der Wert ist ein Lazy-Loader:

```javascript
import { mountInseln } from '../../vendor/ithilbert/laravel-kit/js/mount-inseln.js';

mountInseln({
    'dialog-delete': () => import('../../vendor/ithilbert/laravel-kit/vue/tailwind/dialog/delete.vue'),
    'kunden-liste': () => import('./components/KundenListe.vue'),
});
```

Ein Element wird nur einmal gemountet. Ein zweiter Aufruf auf demselben `root` überspringt bereits gemountete Inseln. Der Helfer setzt Vue 3 voraus. Vue 2.7 wird nicht unterstützt.

**Eindeutige ids über Inseln:** Jede Insel bekommt ein eigenes `app.config.idPrefix` (`kit1`, `kit2`, …). Die ids, die Vue über `useId()` erzeugt (z. B. `list` und Datalist von `kit-input-list`, `aria-controls` und `aria-labelledby` der Reka-Komponenten), sind dadurch über alle Inseln einer Seite eindeutig, etwa `kit-input-list-kit1-0`. Das Präfix braucht Vue ab 3.5. Der Zähler gilt je geladenem Modul: Bündelt ein Projekt `mountInseln` in zwei getrennte Bundles auf derselben Seite, beginnen beide bei `kit1`, und die ids können sich wiederholen. Vorgesehen ist daher ein Bundle je Seite.

**Fehler isolieren:** Ein unbekannter Name, ein ungültiges `data-props` (kein JSON oder kein JSON-Objekt) oder ein Ladefehler überspringt nur diese Insel. Dabei erscheint eine Warnung in der Konsole (`console.warn`, mit Name und Grund). Die übrigen Inseln werden gemountet.

### Whole-DOM-Mount (veraltet)

Die Dateien `vue/vueapp_TW.js`, `vue/vueapp_B5.js` und `vue/vueapp_B4.js` registrieren alle Vue-Komponenten des Kits als Komponenten-Plugin für die ganze Seite. Dieser Whole-DOM-Mount ist **veraltet**. Neue Seiten mounten Inseln mit `mountInseln`.

## Vue 3

Der Vue-3-Kern liegt im Ordner `vue3/` (Dialog, Tabs, Accordion auf Basis von Reka UI). Er enthält nur Funktion und Klassen, keine Optik; das Aussehen kommt aus einer Theme-Datei.

### Klassenregel

- Alle Klassen beginnen mit `kit-`, Teile einer Komponente mit `__` (`kit-dialog__content`, `kit-tabs__tab`).
- Zustände sind `is-open`, `is-active`, `is-invalid` und `disabled`.
- Der Kern nutzt keine Bootstrap- oder Tailwind-Klassen; die Zuordnung steht in den Themes.

### Grenzen der Inseln

Eine Insel bekommt nur ihre `data-props` (JSON-Objekt); `mountInseln` übergibt nichts anderes. HTML-Inhalt im Insel-Element wird beim Mounten verworfen, er erscheint nicht als Slot. Komponenten mit Slots (Dialog, Tabs, Accordion) bindet man daher nicht als Insel, sondern in einer eigenen Vue-Komponente über das Plugin `KitVue3` ein (`app.use(KitVue3)`).

### Einbinden

1. `npm install reka-ui` (dazu `vue` ab 3.5).
2. Plugin registrieren: `app.use(KitVue3)` (aus `vue3/index.ts`).
3. Für Inseln im HTML: `kitKomponenten` an `mountInseln` übergeben.
4. `vue3/kit.css` einbinden und eine Theme-Datei aus `vue3/themes/` (`tailwind.css` oder `bootstrap5.scss`; Bootstrap-Sass vorher importieren). Die Themes binden die Design-Tokens (`css/ith-tokens.css`, siehe „Design-Tokens“) selbst ein; eine eigene Einbindung der Tokens ist dafür nicht nötig.

Das Theme `bootstrap5.scss` setzt Bootstrap 5 mit seinen CSS-Variablen an `:root` voraus (`bootstrap/scss/root`). Nutzt ein Projekt Bootstrap mit eigenem Präfix (z. B. Phoenix mit `--phoenix-*`), kompiliert es das Theme mit seinen eigenen Bootstrap-Sass-Dateien oder bindet `bootstrap/scss/root` ein.

### Npm-Abhängigkeiten des Vue-3-Kerns

| Paket | Art | Version | Wofür |
|---|---|---|---|
| `reka-ui` | peerDependency, devDependency | `~2.11` | Verhalten von Dialog, Tabs und Accordion (`vue3/`). Das Projekt installiert es selbst (Einbinden, Schritt 1). |
| `vue` | peerDependency, devDependency | `^3.5` | Laufzeit der Vue-3-Komponenten und der Inseln (`mountInseln`). |
| `vitest`, `@vue/test-utils`, `happy-dom`, `@vitejs/plugin-vue`, `typescript` | devDependency | siehe `package.json` | Nur für die Entwicklung des Kits: Tests unter `tests/vue3/` über `npm run test:js` (Umgebung happy-dom). Projekte, die das Kit nutzen, brauchen sie nicht. |

### Komponenten Combobox, Suche, Token-Eingabe, Liste

Gemeinsame Props: `modelValue` (mit `update:modelValue`, also `v-model`), `name`, `disabled`, `invalid`. Übrige Attribute (`id`, `required`, `placeholder`, `autocomplete`, `aria-*`) landen am Eingabefeld (`__input`), nicht an der Wurzel. Zustände: `is-open`, `is-active`, `is-invalid`, `disabled`. Symbole sind inline-SVG.

| Tag | Props (zusätzlich) | Ereignisse | Klassen |
|---|---|---|---|
| `kit-combobox` | `options` (`{ value, label, disabled? }`) | `update:modelValue` (der `value`) | `kit-combobox`, `kit-combobox__input`, `kit-combobox__trigger`, `kit-combobox__list`, `kit-combobox__item`, `kit-combobox__empty` |
| `kit-search` | `verzoegerung` (ms, Standard 300) | `update:modelValue` (sofort), `suche` (nach der Verzögerung; beim Leeren sofort) | `kit-search`, `kit-search__icon`, `kit-search__input`, `kit-search__clear` |
| `kit-input-token` | keine | `update:modelValue` | `kit-input-token`, `kit-input-token__input`, `kit-input-token__toggle`, `kit-input-token__copy`, `kit-input-token__status` |
| `kit-input-list` | `options` (`{ value, label, disabled? }`) | `update:modelValue` | `kit-input-list`, `kit-input-list__input`, `kit-input-list__datalist` |

Die Combobox filtert ohne Groß-/Kleinschreibung auf das Label; `is-open` steht an der Wurzel, `is-active` am gewählten Eintrag. Die Token-Eingabe zeigt oder verbirgt den Wert über `__toggle` (`is-active`) und kopiert über `__copy`; `__status` meldet „Kopiert“. Das Basis-CSS legt die Combobox-Liste unter das Feld; das Theme gibt ihr Hintergrund und Rahmen.

### Felder

Einfache Formularfelder des Vue-3-Kerns. Gemeinsame Props der Felder: `modelValue` (mit `update:modelValue`, also `v-model`; bei Zahlenfeldern Zahl oder `null` bei leerem Feld, bei `kit-checkbox` und `kit-toggle` Boolean, bei `kit-radio` der `value` des gewählten Knopfs, bei `kit-input-file` die `FileList`), `name`, `label`, `error` (Text), `invalid` (Boolean), `disabled`. Übrige Attribute (`id`, `required`, `placeholder`, `autocomplete`, `aria-*`, `min`, `max`) landen am Eingabefeld, nicht an der Wurzel. Ohne `id`-Attribut erzeugt das Feld eine je Instanz eindeutige `id` für `label` und `aria-describedby`. Zustände: `is-invalid` (bei `error` oder `invalid`), `is-active`, `disabled`.

| Tag | Props (zusätzlich) | Klassen |
|---|---|---|
| `kit-input-text` | keine | `kit-input-text`, `kit-input-text__label`, `kit-input-text__input`, `kit-input-text__error` |
| `kit-input-email` | keine | `kit-input-email`, `kit-input-email__label`, `kit-input-email__input`, `kit-input-email__error` |
| `kit-input-password` | keine | `kit-input-password`, `kit-input-password__label`, `kit-input-password__input`, `kit-input-password__error`, `kit-input-password__toggle` |
| `kit-input-number` | `step`, `min`, `max` | `kit-input-number`, `kit-input-number__label`, `kit-input-number__input`, `kit-input-number__error` |
| `kit-input-int` | keine | `kit-input-int`, `kit-input-int__label`, `kit-input-int__input`, `kit-input-int__error` |
| `kit-input-euro` | keine | `kit-input-euro`, `kit-input-euro__label`, `kit-input-euro__input`, `kit-input-euro__error`, `kit-input-euro__suffix` |
| `kit-input-percent` | keine | `kit-input-percent`, `kit-input-percent__label`, `kit-input-percent__input`, `kit-input-percent__error`, `kit-input-percent__suffix` |
| `kit-input-date` | keine | `kit-input-date`, `kit-input-date__label`, `kit-input-date__input`, `kit-input-date__error` |
| `kit-input-color` | keine | `kit-input-color`, `kit-input-color__label`, `kit-input-color__input`, `kit-input-color__error` |
| `kit-input-file` | `accept`, `multiple` | `kit-input-file`, `kit-input-file__label`, `kit-input-file__input`, `kit-input-file__error` |
| `kit-textarea` | `rows` | `kit-textarea`, `kit-textarea__label`, `kit-textarea__input`, `kit-textarea__error` |
| `kit-select` | `options`, `placeholder` | `kit-select`, `kit-select__label`, `kit-select__input`, `kit-select__error` |
| `kit-checkbox` | `value` | `kit-checkbox`, `kit-checkbox__label`, `kit-checkbox__input`, `kit-checkbox__error` |
| `kit-radio` | `value` | `kit-radio`, `kit-radio__label`, `kit-radio__input`, `kit-radio__error` |
| `kit-toggle` | keine | `kit-toggle`, `kit-toggle__label`, `kit-toggle__input`, `kit-toggle__error`, `kit-toggle__thumb` |
| `kit-label` | `for` | `kit-label` |
| `kit-form` | `action`, `method` (`put`, `patch`, `delete` senden `_method`; `get` sendet weder `_token` noch `_method`; ohne `method` sendet das Formular per `post`, bewusst abweichend vom HTML-Standard `get`) | `kit-form` |
| `kit-input-group`, `kit-input-group-text` | keine | `kit-input-group`, `kit-input-group-text` |

Besonderheiten: `kit-input-password` zeigt das Passwort über `__toggle` (`aria-pressed`, `is-active`). `kit-input-euro` und `kit-input-percent` setzen den Zusatz „€“ bzw. „%“ als `__suffix` hinter das Feld. `kit-select` bekommt `options` als `{ value, label, disabled? }`; mit `placeholder` steht eine leere erste Option davor. Ohne `placeholder` gibt es keine leere Option: Passt `modelValue` zu keiner Option (auch bei `null`), ist die erste wählbare Option angezeigt, wie bei einem nativen `<select>`. Diese Option wird auch an `v-model` gemeldet (`update:modelValue` beim Start und wenn `options` oder `modelValue` nicht mehr passen); ein Formular sendet den Wert der angezeigten Option. `kit-toggle` ist eine Schaltfläche mit `role="switch"`; mit `name` sendet sie ein verstecktes Feld (`1` bzw. `0`). `kit-form` ergänzt das `_token` aus dem Meta-Tag `csrf-token`.

#### Ersetzt

| Neu | Ersetzt (alt, `vue/tailwind/forms/`) |
|---|---|
| `kit-input-text` | `input-text` |
| `kit-input-email` | `input-email` |
| `kit-input-password` | `input-password` |
| `kit-input-number` | `input-number` |
| `kit-input-int` | `input-int` |
| `kit-input-euro` | `input-euro` |
| `kit-input-percent` | `input-percent` |
| `kit-input-date` | `input-date` |
| `kit-input-color` | `input-color` |
| `kit-input-file` | `input-file`, `input-file-img` |
| `kit-textarea` | `text-area` |
| `kit-select` | `combobox` (natives select), `vue-select` |
| `kit-checkbox` | `checkbox` |
| `kit-radio` | `radiobox` |
| `kit-toggle` | `toggle` |
| `kit-label` | `hlabel` |
| `kit-form` | `hform` |
| `kit-input-group` | `input-group` |
| `kit-input-group-text` | `input-group-text` |

### Explorer: Baum und Ordner-Ansicht

Drei Komponenten für Datei- und Ordnerbäume, bedient wie der Windows Explorer:

| Tag | Props | Ereignisse |
|---|---|---|
| `kit-tree-view` | `knoten` (Wurzeln), `mitDateien` (Standard `false`: nur Ordner), `menue`, `standardMenue`, `v-model:auswahl` (id), `v-model:offen` (ids der aufgeklappten Ordner) | `aktion`, `update:auswahl`, `update:offen` |
| `kit-ordner-ansicht` | `ordner` (dessen `kinder` werden gezeigt), `ansicht` (`liste` mit Spalten Name, Geändert, Typ oder `kacheln` mit großen Vorschaubildern; Standard `liste`), `menue`, `standardMenue`, `v-model:auswahl` | `aktion`, `update:auswahl` |
| `kit-explorer` | `knoten`, `mitDateien` (für den Baum), `ansicht`, `menue`, `standardMenue`, `v-model:ordner` (id des geöffneten Ordners) | `aktion`, `update:ordner` |

Zusätzlich haben alle drei (ab 1.16.0, Standard jeweils `false`, ohne sie bleibt das Verhalten wie in 1.15; `kit-explorer` reicht sie an beide Teile durch):

| Prop | Wirkung |
|---|---|
| `mitWurzel` | Der Baum bekommt unter den Einträgen eine freie Fläche `.kit-tree-view__wurzel` für die oberste Ebene: Rechtsklick dort zeigt „Neuer Ordner“ und „Einfügen“; Einfügen und Ziehen auf die Fläche verschieben bzw. kopieren auf die oberste Ebene (die Fläche trägt beim Ziehen `is-drop`; Einträge, die schon oben liegen, senden nichts). In der Ordner-Ansicht ohne Wirkung. |
| `loeschenBestaetigen` | Entf und „Löschen“ öffnen erst einen Dialog (`kit-dialog`, Inhalt `.kit-explorer-loeschen`): „„a.pdf“ wirklich löschen?“ bzw. „Ordner „…“ mit allem Inhalt wirklich löschen?“, Fokus auf „Abbrechen“. Erst „Löschen“ sendet `loeschen`; „Abbrechen“ und Escape senden nichts. Verschwindet der Eintrag aus `knoten`, während der Dialog offen ist, schließt er ohne Ereignis. |
| `mitAnzahl` | Ordner zeigen die Anzahl ihrer Dokumente (`.kit-tree-view__anzahl` bzw. `.kit-ordner-ansicht__anzahl`, `aria-label` „2 Dokumente“ bzw. „1 Dokument“): das Feld `anzahl` am Knoten, sonst die Dateien direkt im Ordner (ohne Unterordner). Dateien zeigen keine Anzahl. |

**Wurzel (oberste Ebene, `mitWurzel`):** Aktionen auf der freien Fläche melden als `knoten` bzw. `ziel` einen gedachten Ordner `{ id: '', name: '', typ: 'ordner', kinder: <alle Wurzeln> }`. Erkennen mit `istWurzel(knoten)` oder `knoten.id === KIT_EXPLORER_WURZEL_ID` (beide aus `vue3/index.ts`):

```ts
import { istWurzel } from '…/vue3/index'

function ausfuehren(a: KitExplorerAktion) {
  if (a.aktion === 'neuer-ordner') ordnerAnlegen(istWurzel(a.knoten) ? null : a.knoten.id)
}
```

**Bedienung per Touch:** Jeder Eintrag hat einen Knopf „⋮“ (`.kit-explorer__menue-knopf`, `aria-label` „Aktionen für <Name>“), sichtbar nur auf Geräten ohne Hover (`@media (hover: none)`, Einträge dort mindestens 44px hoch); er öffnet dasselbe Menü wie ein Rechtsklick. Ein Langdruck (500 ms, Finger höchstens 10px bewegt) öffnet das Menü ebenso, auf der freien Fläche das Flächen-Menü. In der Ordner-Ansicht öffnet ein Tippen den Eintrag (`oeffnen` wie beim Doppelklick, im `kit-explorer` öffnet sich ein Ordner direkt); mit der Maus bleibt es bei Auswahl per Klick. Bis 640px Breite stehen Baum und Inhalt untereinander. Ziehen per Touch gibt es nicht; verschieben geht über „Ausschneiden“ und „Einfügen“ im Menü.

Datenformat (`KitExplorerKnoten`, Typ aus `vue3/index.ts`):

```ts
interface KitExplorerKnoten {
  id: string            // eindeutig im ganzen Baum
  name: string
  typ: 'ordner' | 'datei'
  kinder?: KitExplorerKnoten[]   // nur bei Ordnern
  bild?: string         // URL einer Vorschau (img mit loading="lazy")
  geaendert?: string    // Anzeigetext, z. B. "09.08.2019 12:29"
  art?: string          // Anzeigetext, z. B. "PDF-Dokument"
  anzahl?: number       // ab 1.16.0: Anzahl der Dokumente für mitAnzahl (ganze Zahl ≥ 0; fehlt oder ungültig = Dateien direkt im Ordner)
}
```

Sortierung: Ordner vor Dateien, innerhalb nach Name (deutsch, Ziffern numerisch).

**Ereignis `aktion`** (`KitExplorerAktion`: `{ aktion, knoten, ziel?, name? }`):

| `aktion` | Auslöser | Nutzlast |
|---|---|---|
| `neuer-ordner` | Menü „Neuer Ordner“ | `knoten` = Ordner, in dem angelegt wird |
| `umbenennen` | F2 oder Menü „Umbenennen“, dann Enter (Escape, leerer oder gleicher Name: nichts) | `knoten`, `name` |
| `loeschen` | Entf oder Menü „Löschen“ | `knoten` |
| `verschieben` | Strg+X bzw. „Ausschneiden“, dann Strg+V bzw. „Einfügen“; Ziehen auf einen Ordner | `knoten`, `ziel` |
| `kopieren` | Strg+C bzw. „Kopieren“, dann Strg+V bzw. „Einfügen“; Ziehen mit Strg oder Umschalt | `knoten`, `ziel` |
| `senden` | Menü „Senden“ | `knoten` |
| `oeffnen` | Doppelklick oder Enter in der Ordner-Ansicht | `knoten` |
| id eines eigenen Eintrags | Klick auf den Eintrag aus `menue` | `knoten` |

Tastenkürzel (nur bei Fokus in der Komponente, nicht im Eingabefeld beim Umbenennen; Cmd zählt wie Strg): F2 Umbenennen, Entf Löschen, Strg+X Ausschneiden (Eintrag trägt `is-cut`), Strg+C Kopieren, Strg+V Einfügen in den ausgewählten Ordner (in der Ordner-Ansicht bei einer Datei oder ohne Auswahl in den angezeigten Ordner), Pfeiltasten, Pos1/Ende; im Baum Pfeil rechts/links auf- und zuklappen. Einfügen in den Eintrag selbst oder einen Ordner darunter sendet nichts, ebenso Ablegen beim Ziehen. Nach dem Verschieben ist die Ablage leer, nach dem Kopieren bleibt sie gefüllt. Im `kit-explorer` teilen sich Baum und Ordner-Ansicht Ablage und Ziehen; ein Ordner wird dort geöffnet statt `oeffnen` zu senden.

Kontextmenü (Rechtsklick; `.kit-explorer-menue` mit `role="menu"`): Standardeinträge `neuer-ordner`, `umbenennen`, `ausschneiden`, `kopieren`, `einfuegen` (gesperrt bei leerer Ablage), `loeschen`, `senden`; bei Dateien ohne „Neuer Ordner“ und „Einfügen“. `standardMenue` wählt die Standardeinträge und ihre Reihenfolge aus (Standard: alle); `menue` hängt eigene Einträge an (`KitMenueEintrag`: `{ id, text, fuer?: 'ordner' | 'datei' | 'alle' }`):

```vue
<kit-explorer
  v-model:ordner="ordner"
  :knoten="baum"
  ansicht="kacheln"
  :standard-menue="['umbenennen', 'loeschen']"
  :menue="[{ id: 'teilen', text: 'Teilen', fuer: 'datei' }]"
  @aktion="ausfuehren"
/>
```

**Die Komponenten ändern keine Daten und rufen keinen Server auf.** Die Anwendung führt jede Aktion selbst aus, prüft dabei die Rechte (Policy) und lässt das Löschen bestätigen (eingebaut mit `loeschenBestaetigen`, sonst selbst, z. B. mit `kit-dialog`); danach gibt sie den neuen Baum per Prop zurück. Auswahl und aufgeklappte Ordner bleiben erhalten, soweit ihre ids noch existieren.

Klassen: `kit-tree-view` (`__eintrag` mit `role="treeitem"`, `__pfeil`, `__symbol`, `__name`, `__anzahl`, `__wurzel`), `kit-ordner-ansicht` (`--kacheln`, `__kopf`, `__spalte`, `__liste`, `__eintrag`, `__symbol`, `__bild`, `__name`, `__anzahl`, `__geaendert`, `__art`, `__leer`), `kit-explorer` (`__baum`, `__inhalt`, `__umbenennen`, `__menue-knopf`), `kit-explorer-menue` (`__eintrag`), `kit-explorer-loeschen` (`__text`, `__knoepfe`, `__abbrechen`, `__loeschen`). Zustände: `is-active` (ausgewählt), `is-open` (aufgeklappt), `is-cut` (ausgeschnitten), `is-drop` (Ziel beim Ziehen), `disabled` (gesperrter Menüeintrag). Symbole sind inline-SVG.

### Hinweise

- `<kit-dialog-trigger>` steht als direktes Kind in `<kit-dialog>`; in einer eigenen Wrapper-Komponente wird er nicht erkannt.
- Den Dialog steuerst du mit `v-model:open` oder der Prop `open`.
- Die Komponenten ersetzen `combobox`/`vue-select`, `search`, `input-token` und `input-list` unter `vue/tailwind/forms/`. Diese Dateien liegen noch im Paket.
- Die Wurzel `kit-combobox` trägt denselben Klassennamen wie `span.kit-combobox` aus `js/combobox.js` (Abschnitt „Durchsuchbares Select“) und wie die älteren Vue-Varianten unter `vue/`. `vue3/kit.css` schreibt die Zeilen-Regel für die Wurzel deshalb doppelt (`.kit-combobox.kit-combobox`), damit sie die Global-Regel der älteren Varianten übertrumpft. Ist `vue3/kit.css` geladen, trifft die Regel auch `span.kit-combobox` aus `js/combobox.js`: die Wurzel wird zur Zeile ohne Außenabstand.

## Design-Tokens

Das Kit liefert die Design-Tokens der IT-Hilbert GmbH in zwei Dateien aus. Quelle der Werte ist die Wiki-Seite https://wiki.lan/it-hilbert/corporate-design (Abschnitt „Design-Tokens“). Werte zuerst im Wiki ändern, danach die Dateien nachziehen.

- `css/ith-tokens.css`: ein `:root`-Block mit den 16 Variablen `--ith-*` (Farben, `--ith-radius`, `--ith-font`). Reines CSS, ohne Tailwind nutzbar.
- `css/ith-theme.css`: der Tailwind-4-Teil (`@theme`) mit `--color-brand-*`, `--color-ink`, `--color-line`, `--color-surface`, `--color-success|warning|danger`, `--font-sans` und `--radius-brand`; daraus entstehen Utilities wie `bg-brand-navy`, `text-brand-blue`, `rounded-brand`. Ohne Tailwind wird sie nicht gebraucht.

Die Vue-3-Themes (`vue3/themes/tailwind.css`, `bootstrap5.scss`) und damit das Blade-Theme `kern` setzen ihre Farben aus diesen Tokens und binden `css/ith-tokens.css` selbst ein.

### Einbinden

Tailwind/Vite (Tokens und `@theme`):

```css
@import "tailwindcss";
@import "../../vendor/ithilbert/laravel-kit/css/ith-tokens.css";
@import "../../vendor/ithilbert/laravel-kit/css/ith-theme.css";
```

Sass/Bootstrap (nur die Variablen; Sass liest die Datei ohne Endung ein und fügt sie in die Ausgabe ein):

```scss
@import "../../vendor/ithilbert/laravel-kit/css/ith-tokens";
```

Klartext-CSS (ohne Build):

```css
@import url("/css/ith-tokens.css"); /* Datei aus css/ ins public-Verzeichnis kopieren */
body { font-family: var(--ith-font); color: var(--ith-text); }
```

### Schrift Inter

Die Schrift Inter liefert das Kit nicht mit. Die App hostet sie selbst über `@fontsource/inter` (`npm install @fontsource/inter`) und importiert die Schnitte 400, 500, 600 und 700:

```js
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
```

Das Google-Fonts-CDN ist nicht erlaubt (DSGVO): keine Einbindung von `fonts.googleapis.com` oder `fonts.gstatic.com`.

## Integrations-Voraussetzungen

Das Laravel-Kit bringt Vue-Komponenten (`<data-table>`, `<tabs>`, `<button-*>`) mit, die Abhängigkeiten vom Konsumprojekt haben. Diese müssen explizit geladen werden.

### DataTable + Buttons + Tabs: Globale Abhängigkeiten einrichten

#### 1. jQuery + DataTables.net global setzen

Erstelle `resources/js/datatable.js` im Konsumprojekt:

```javascript
import $ from 'jquery';
import DataTable from 'datatables.net-dt';

window.$ = window.jQuery = $;
window.DataTable = DataTable;
```

**Wichtig:** Diese Datei MUSS im Blade-Layout **vor** der Vue-App geladen sein (damit jQuery-Init abläuft, bevor Komponenten jQuery brauchen).

**In `resources/views/layouts/app.blade.php` oder Template:**
```blade
<script src="{{ asset('js/datatable.js') }}"></script>
```

#### 2. CSS aus dem Kit importieren

In `resources/css/app.css` folgende Imports hinzufügen (NACH `@import 'tailwindcss'`, weil Buttons/Tabs `@apply` nutzen):

```css
@import 'tailwindcss';
@import '../../vendor/ithilbert/laravel-kit/vue/tailwind/buttons/buttons.css';
@import '../../vendor/ithilbert/laravel-kit/vue/tailwind/tabs/tabs.css';
```

**Auswirkung wenn fehlend:**
- Ohne `buttons.css`: `<button-edit>`, `<button-delete>` etc. sind unsichtbar
- Ohne `tabs.css`: Alle Tab-Inhalte sichtbar untereinander (CSS-Regeln `.tab-body.active` fehlen)

Die übrigen alten Tailwind-CSS-Dateien unter `vue/tailwind/` (`dialog`, `card`, `tabs`, `breadcrumb`; eingefroren) bindet man mit `layer(components)` ein, sonst schlagen ihre Regeln die Utilities von Tailwind (z. B. `.dialog-overlay` das `.hidden`):

```css
@import '../../vendor/ithilbert/laravel-kit/vue/tailwind/dialog/dialog.css' layer(components);
```

#### 3. Vue globalProperty für window

**Veraltet:** Dieser Mount der ganzen Seite (Whole-DOM) wird durch `mountInseln` abgelöst (siehe „Kit-Components (Blade)“).

In `resources/js/vueapp.js` (wo die Vue-App initialisiert wird):

```javascript
const app = createApp({});

// KRITISCH: window als globalProperty BEVOR Komponenten registriert werden
app.config.globalProperties.window = window;

// Dann Komponenten registrieren (oder mit @edit/@delete Event-Handlern arbeiten, die window nutzen)
app.component('data-table', defineAsyncComponent(() => 
  import('../../vendor/ithilbert/laravel-kit/vue/tailwind/datatable/DataTable.vue')
));

app.mount('#vue-app');
```

**Auswirkung wenn fehlend:** Event-Handler wie `@edit="row => window.location.href = ..."` crashen mit "Cannot read properties of undefined (reading 'location')".

### HForm: Escaping (Verhaltensänderung)
`HForm` escapt alle übergebenen Werte (Name, Wert, Klasse, Attributwerte, Label-, Options-, Textarea- und Kommentartexte, Pfade) wie Laravels `e()`. Attribute in `$attributes` mit ungültigem Schlüssel (Leerzeichen, `"`, `'`, `>`, `/`, `=` oder leer) werden nicht ausgegeben. Früher wurden Werte ungeprüft eingesetzt.

Gewolltes HTML (z. B. ein Label mit `<span>`) übergibst du als `Htmlable`; es bleibt unverändert:

```php
use Illuminate\Support\HtmlString;

HForm::label(new HtmlString('Name <span class="text-danger">*</span>'), 'name');
```

### HForm: Label und Eingabefeld (Verhaltensänderung)
`HForm::checkBox()` gibt dem `<input>` eine `id` (aus `$attributes['id']`, sonst `name`) und setzt `for` des Labels auf dieselbe id; ein Klick auf das Label hakt die Box an. Mehrere Boxen einer Gruppe (`rechte[]`) bekommen ihre eigene id über `$attributes` — ohne eigene id hätten sie alle dieselbe id `rechte[]`, und jedes Label hakte die erste Box an. `HForm::label()` gibt übergebene `$attributes` jetzt im `<label>` aus.

### HButton: Escaping und Attribute (Verhaltensänderung)
`HButton` (`project`, `create`, `show`, `edit`, `delete`, `submit`, `save`, `back`) escapt jetzt wie `HForm` alle übergebenen Werte – Route, Text, Tooltip, Klasse, ID und die Werte in `$attributes` – wie Laravels `e()`. Früher wurden sie ungeprüft eingesetzt: Ein Text wie `<b>Neu</b>` erschien als Fettschrift, jetzt erscheint er als Text. Gewolltes HTML im Text oder Tooltip übergibst du als `Htmlable`, z. B. `new HtmlString(…)`; es bleibt unverändert. Die Vorgabetexte („Löschen“, „Zurück“, …) zeigen dieselben Texte wie bisher. Wer einen Text mit HTML-Entity als normalen String übergibt (`'L&ouml;schen'`), sieht jetzt `&ouml;` – solche Texte als UTF-8 (`'Löschen'`) oder als `HtmlString` übergeben.

Schlüssel in `$attributes` mit ungültigem Namen entfallen wie bei `HForm`. Ein Schlüssel, der ein von der Methode fest gesetztes Attribut doppelt (`href`, `class`, `title`, `data-toggle`, `type`, `onclick`, `data-kit-delete`), wird nicht ausgegeben – auch in anderer Schreibweise (`Class`, `TITLE`). Dasselbe gilt für alle Methoden von `HForm` (z. B. `ID` neben der fest gesetzten `id`, `for` und `class` bei `label()`); kommt ein Schlüssel in `$attributes` mehrfach in verschiedener Schreibweise vor, gilt der erste. So enthält keine Ausgabe ein Attribut doppelt. Ausnahme: `HForm::checkBox()` übernimmt die `id` aus `$attributes` in jeder Schreibweise (`id`, `ID`).

`HButton::delete()` ruft eine globale Funktion `OpenDeleteForm(id)` nur noch auf, wenn es sie gibt; ohne sie wirft der Klick keinen `ReferenceError` mehr. Der Lösch-Dialog öffnet über `data-kit-delete` (siehe „Lösch-Button und Lösch-Dialog“).

### Icons: Inline-SVG (kein Font Awesome)

Die Kit-Komponenten (`<button-edit>`, `<button-show>`, `<button-delete>`) rendert native Inline-SVGs als Icons, **nicht** Font Awesome.

- **Kein CDN-Import nötig:** Buttons sind out-of-the-box funktional
- **DSGVO-konform:** Keine externen Fonts/Icons
- **Custom-Icons:** Falls eigene Icons nötig, neue Vue-Komponente bauen (z.B. `resources/js/components/button-custom.vue`)

### MyDateTime: Zeitzone der App

`MyDateTime` nutzt die Zeitzone der App (`config('app.timezone')`) und setzt keine eigene mehr. Projekte, die Berlin-Zeit brauchen, stellen `timezone` in `config/app.php` auf `Europe/Berlin` (oder lesen dort `APP_TIMEZONE` und setzen die Variable) — ein fest eingetragenes `'UTC'` ignoriert `APP_TIMEZONE`.

### AI Developer CLI Tools (Voraussetzung für KI Agenten)
Damit die KI-Tools und die asynchrone AI-Pipeline (Hintergrund-Worker) korrekt funktionieren, müssen die entsprechenden CLI-Tools auf dem System installiert sein:

```bash
# OpenAI Codex CLI für das CodexReviewTool installieren:
sudo npm i -g @openai/codex

# Gemini CLI für die Haupt-Agent-Pipeline installieren:
npm install -g gemini-chat-cli  # (Oder das entsprechende von dir genutzte NPM-Package für Gemini)
```
*(Stelle sicher, dass im jeweiligen Laravel-Projekt in der `.env` Datei die entsprechenden Variablen wie z.B. `OPENAI_API_KEY` oder `GEMINI_API_KEY` gesetzt sind.)*

## Namespace
`ITHilbert\LaravelKit`

## Remote & MCP Integration

Das Laravel-Kit bringt gebündelte Tools mit, um das Cloud-Deployment und Remote-Debugging des verbundenen Live-Servers (insbesondere für Laravel Boost MCP) zu vereinfachen.

Trage zuerst in dem Projekt, welches dieses Kit nutzt, folgende Ziel-Parameter in die `.env` ein (Voraussetzung: Dein lokaler SSH-Key ist auf dem Zielserver hinterlegt):

```env
# MCP Live Server Dev Sync
LIVE_SERVER_HOST="123.123.123.12"
LIVE_SERVER_USER="root"
LIVE_SERVER_PATH="/var/www/meineapp"
LIVE_SERVER_PORT=22
```

Damit werden in deiner lokalen Umgebung automatisch folgende Features aktiviert:

### Interaktive Developer Commands
- `php artisan ssh:open` - Öffnet dir ein natives, interaktives SSH-Terminal das direkt in den konfigurierten Projektordner auf deinem Ziel-Linux einspringt.
- `php artisan ftp:open` - Öffnet dir blitzschnell eine interaktive SFTP-Sitzung am exakt richtigen Ablageort des Servers.

### AI-Agent Tools (MCP Server)
- **`RemoteExecuteTool`**: Verleiht deinem KI-Agenten die Macht, asynchrone Shell-Befehle (z.B. Optimierungen, Migrations) per sicherer `Process`-Facade auf dem Host auszuführen.
- **`RemoteSyncTool`**: Verleiht der KI einen gezielten Datei-Transfer Push (via natives `rsync`), um Modifikationen sofort remote live zu nehmen, ohne dass du den vollen Cloud-Deploy Button im Dashboard drücken musst!

### MyDateTime: LC_TIME und unvollständige Datumsangaben

laravel-kit setzt `LC_TIME` nicht mehr. Hosts, die eine deutsche Locale brauchen, setzen sie selbst, z. B. im `AppServiceProvider`.

Angaben, die `MyDateTime` nicht als vollständiges Datum oder Uhrzeit erkennt, erzeugen keine Warnung und keine Exception. Das Objekt ist dann leer (Typ `Nothing`, Zeitstempel 0). Dazu gehören:

- unvollständige Datumsangaben: `15.03`, `2026-03`, `15.03.`, `2026-03-`, `15.03 10:00`
- führendes Minus mit weiterem Trenner: `-03-15`, `-2026-03` (negative Zeitstempel wie `-86400` bleiben Zeitstempel)
- nicht numerische Teile: `aa.bb.cccc`, `2018-05-25T10:00`, `15:`, `aa:bb`
- Teile mit Nachkommastellen: `2018-05-25 15:25.5`
- `bool`: `true` und `false` ergeben kein Datum (bisher ergab `true` den aktuellen Zeitpunkt)

`HForm::date()` zeigt bei leerem Ergebnis den übergebenen Wert escaped unverändert an, damit die Eingabe sichtbar bleibt. Eine leere Eingabe (`''`, `null`) ergibt ein leeres Feld.

Unverändert bleiben vollständige Formate (`2018-05-25`, `25.05.2018`, mit Uhrzeit, Uhrzeit allein, `now`, `NULL`, `0000-00-00`) und Angaben mit Leerraum am Rand. Sekundenbruchteile einer Uhrzeit werden abgeschnitten. Ein Zeitstempel behält seinen Typ: `int` bleibt `int`, `float` bleibt `float`. Teile mit Leerraum oder Vorzeichen zählen als Zahl (`25. 05. 2018`, `+25.05.2018`).

### Browser-Helper: IP über `request()->ip()`

`Browser::getIP()` nutzt `request()->ip()` und beachtet damit die Trusted Proxies des Hosts. Ist keine IP ermittelbar (z. B. CLI oder Test ohne `REMOTE_ADDR`), liefert sie `'N/A'` ohne Warnung. `getBrowser()` und `getPlatform()` liefern ohne `HTTP_USER_AGENT` ebenfalls `'N/A'`.

**Upgrade-Hinweis:** Bisher wurden `Client-IP` und `X-Forwarded-For` ungeprüft übernommen. Hosts hinter einem Proxy oder Load-Balancer müssen jetzt die Trusted Proxies konfigurieren (Laravel: `trustProxies` in `bootstrap/app.php`), sonst liefert `getIP()` die Adresse des Proxys statt die des Besuchers.

## Log-Dateien
Mit dem Kit schreibt Laravel je Tag eine Datei (`storage/logs/laravel-JJJJ-MM-TT.log`, Treiber `daily`). Das Kit stellt dafür zur Laufzeit den Kanal `single` auf `daily` um (`logging.default` und `single` im `stack`); `.env` und `config/logging.php` des Projekts bleiben unverändert. Fehlt der Kanal `daily`, legt das Kit ihn aus `single` an. Ein eigener `daily`-Kanal behält seinen `path`, nur `days` wird gesetzt.

| Config (`laravelkit.logs.…`) | Env | Standard | Wirkung |
|---|---|---|---|
| `logs.taeglich` | `LARAVELKIT_LOGS_TAEGLICH` | `true` | Umstellung auf `daily` |
| `logs.tage` | `LARAVELKIT_LOGS_TAGE` | `30` | `days` von `daily` und Standard von `log:prune --days` (leer = 30) |
| `logs.zeitplan` | `LARAVELKIT_LOGS_ZEITPLAN` | `true` | `log:prune` täglich im Scheduler |

`php artisan log:prune` löscht `.log`-Dateien in `storage/logs` (auch in Unterordnern), die älter als N Tage sind; andere Dateien und Symlinks bleiben.
- `--days=N`: Aufbewahrung in Tagen (ganze Zahl größer 0), sonst `logs.tage`.
- `--dry-run`: nur anzeigen, nichts löschen.

Der Scheduler braucht den Cron-Eintrag `* * * * * php artisan schedule:run`; ohne ihn räumt Laravel die Tagesdateien nach `days` trotzdem selbst auf.

## db:backup-seeders

Exportiert alle Tabellen per `iseed` (je Tabelle, `--orderby` nach Primärschlüssel bzw. erster Spalte, `--skip-fk-checks`, `--force`).
`laravelkit.backup_seeders.ignore_tables` nimmt u. a. `migrations` und `sessions` aus. Fehlt eine Tabelle im Export wegen eines iseed-Fehlers, läuft der Rest weiter und der Befehl endet mit Exit-Code 1.
`laravelkit.backup_seeders.only_tables` (Standard `[]`): Ist die Liste nicht leer, werden nur diese Tabellen exportiert und `ignore_tables` gilt nicht; unbekannte Namen warnen („existiert nicht“), der Exit-Code bleibt 0. So landen neue Tabellen nicht ungefragt im Git (#1780).
Nach dem Export entfernt der Befehl in `DatabaseSeeder.php` Zeilen `$this->call(X::class);`, die iseed neu ergänzt hat, obwohl der Seeder dort schon vorkommt (z. B. in `$this->call([...])`); schon vorhandene Zeilen und neue Aufrufe bleiben.
Der Befehl fügt in `database/seeders/DatabaseSeeder.php` (falls vorhanden) am Anfang von `run()` eine Sperre (`// laravelkit:seed-sperre`) ein: `db:seed` bricht außerhalb von `local` und `testing` ab, da iseed-Seeder Tabellen leeren.
`install:iSeed` installiert `orangehill/iseed` als Dev-Abhängigkeit (`composer require --dev`).
