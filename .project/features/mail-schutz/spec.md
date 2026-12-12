# Spec: mail-schutz — E-Mail-Adressen vor Crawlern schützen

Anlass: Task #3229, Auftrag Joerg (Telegram, 2026-12-12): Sichtbare E-Mail-Adressen sollen vor Adress-Crawlern geschützt werden. Die Adresse wird serverseitig kodiert ins HTML geschrieben, ein kleines Skript macht daraus im Browser den mailto-Link. Baustein im Kit für alle Webprojekte; Einsatz je Projekt als Folge-Task.
Entscheidung Joerg 2026-12-12 20:12: keine Rechtsprüfung, auch im Impressum verschleiert, mit Fallback auf das Kontaktformular.
Risiko: normal (neue öffentliche Komponente, neue Route ohne Daten)
Skills: core-dsgvo-frontend
Freigabe: selbst freigegeben (automode 2026-12-12, Inhalt aus Task #3229)

## Ziel
`<x-kit::mail-schutz adresse="info@example.org" />` gibt einen Link aus, der im ausgelieferten HTML die Adresse nicht enthält. Das Skript `js/mail-schutz.js` (einmal je Seite, eingebunden über `<x-kit::mail-schutz-skript />` oder per Import im Projekt-Build) macht daraus im Browser einen `mailto:`-Link mit der Adresse als Text. Ohne JavaScript bleibt ein brauchbarer Link zum Kontaktformular bzw. ein Hinweis. Dieselbe Kodierung steht für fertiges HTML (Impressum aus consentLaw) und für die Kontakt-Leiste zur Verfügung.

## Kodierung
- Format im Attribut `data-kit-mail`: zwei Hex-Zeichen Schlüssel (1–255), dahinter je Byte der UTF-8-Adresse zwei Hex-Zeichen (Byte XOR Schlüssel), kleingeschrieben.
- Der Schlüssel ist je Ausgabe zufällig; für Tests nimmt die PHP-Seite einen festen Schlüssel an.
- Prüfvektor (PHP und JS testen beide dagegen): Adresse `info@example.org`, Schlüssel `0x5a` → `5a33343c351a3f223b372a363f7435283d`.

## Akzeptanzkriterien
- **AK1 (kein Klartext):** Gegeben `<x-kit::mail-schutz adresse="info@example.org" />`, wenn die Komponente gerendert wird, dann enthält die Ausgabe die Adresse weder im Klartext noch URL-kodiert (`info%40example.org`) noch als HTML-Entität (`info&#64;example.org`, `&#x40;`), weder im Text noch in einem Attribut (`href`, `title`, `aria-label`); geprüft am Rohtext und nach `html_entity_decode(rawurldecode(…))`. Die Ausgabe trägt `data-kit-mail` mit der Kodierung nach Abschnitt „Kodierung“.
- **AK2 (Prüfvektor PHP):** Die PHP-Kodierung liefert für Adresse `info@example.org` und Schlüssel `0x5a` genau `5a33343c351a3f223b372a363f7435283d` aus dem Abschnitt „Kodierung“; zwei Ausgaben ohne festen Schlüssel dürfen verschieden sein und dekodieren beide wieder zur Adresse.
- **AK3 (Dekodierung im Browser):** Gegeben die gerenderte Komponente und das geladene Skript, wenn die Seite fertig geladen ist, dann ist das Element ein `<a>` mit `href="mailto:info@example.org"` und dem Text `info@example.org`; `data-kit-mail` ist entfernt (oder der Link als fertig markiert, so dass ein zweiter Lauf nichts ändert). Geprüft per DOM-Test (happy-dom) mit dem Prüfvektor und im echten Browser im Host.
- **AK4 (eigener Linktext, Betreff):** Mit `text="Schreiben Sie uns"` zeigt der fertige Link diesen Text statt der Adresse; mit `betreff="Anfrage Website"` lautet `href` `mailto:info@example.org?subject=Anfrage%20Website`. Enthält `text` die Adresse, wird `text` ignoriert und die Adresse erst im Browser angezeigt (AK1 gilt weiter). Weitere Attribute (`class`, `id`, `data-*`) landen am Link.
- **AK5 (Fallback ohne JavaScript):** Ohne Skript ist das Element ein normaler, per Tastatur erreichbarer Link zum Kontaktformular mit dem Text „Kontaktformular“ (Sprachdatei `laravelkit::mail_schutz.kontaktformular`, en „contact form“). Ziel in dieser Reihenfolge: Prop `fallback-url`, Config `laravelkit.mail_schutz.fallback_url` (Env `LARAVELKIT_MAIL_SCHUTZ_FALLBACK_URL`), benannte Route `kontakt`, falls vorhanden. Gibt es keines davon, gibt die Komponente statt eines Links ein `<span>` mit dem Hinweis „E-Mail-Adresse wird mit JavaScript angezeigt“ (`laravelkit::mail_schutz.hinweis`) aus — kein `href="#"`, kein leerer Link. Das Skript macht auch aus dem `<span>` einen `<a>` (AK3).
- **AK6 (Skript einbinden, CSP):** `<x-kit::mail-schutz-skript />` gibt genau ein `<script src="…" defer></script>` auf eine Route des Pakets aus (gleiche Domain, kein Inline-Code, kein `nonce` nötig; `script-src 'self'` reicht). Die Route liefert den Inhalt von `js/mail-schutz.js` mit `Content-Type: text/javascript` (bzw. `application/javascript`) und Cache-Header; die URL trägt eine Version (Hash des Inhalts), damit ein Update den Cache bricht. Zweimal eingebunden steht das Skript nur einmal im Quelltext (`@once`). Die Komponente `<x-kit::mail-schutz>` selbst gibt nie ein `<script>` aus.
- **AK7 (Skript klein, ohne Fremdes):** `js/mail-schutz.js` hat keine Abhängigkeiten und keine Anfrage an andere Domains, ist unter 2 KB groß, läuft als klassisches Skript und als Import im Projekt-Build (ohne `export`-Zwang) und bietet `window.kitMailSchutz.init(wurzel)` zum Dekodieren nachgeladener Inhalte (Vue, Livewire). Es setzt keine Inline-Styles und nutzt kein `innerHTML` mit der Adresse.
- **AK8 (fertiges HTML, Impressum):** `MailSchutz::html(string $html)` (Klasse im Kit) ersetzt in fertigem HTML jeden Link `<a href="mailto:…">…</a>` und jede frei im Text stehende Adresse durch die geschützte Ausgabe nach AK1/AK5; Linktext, der die Adresse ist oder enthält, wird erst im Browser gesetzt, anderer Linktext bleibt. Adressen in Attributen anderer Elemente, in `<script>`, `<style>` und `<textarea>` bleiben unverändert. Danach enthält das Ergebnis keine der Adressen mehr (Prüfung wie AK1). HTML ohne Adresse kommt unverändert zurück.
- **AK9 (Kontakt-Leiste):** Mit `laravelkit.kontakt_leiste.mail_schutz = true` (Env `LARAVELKIT_KONTAKT_MAIL_SCHUTZ`, Standard `false`) gibt `<x-kit::kontakt-leiste />` den E-Mail-Link geschützt aus: kein Klartext der Adresse (auch nicht im `aria-label`), Fallback nach AK5, Symbol und Aufbau der Leiste bleiben, und weiterhin kein `<script>` in der Leiste (Spec kontakt-leiste AK6). Nach dem Skript zeigt die Fahne die Adresse und `aria-label` lautet „E-Mail an <adresse>“. Mit Standard `false` ist die Ausgabe der Leiste unverändert.
- **AK10 (Barrierefreiheit):** Der fertige Link und der Fallback-Link sind per Tab erreichbar und haben einen zugänglichen Namen; der Hinweis-`<span>` (AK5) ist für Screenreader lesbar (kein `aria-hidden`).
- **AK11 (Doku):** README-Abschnitt „E-Mail-Schutz“ mit Einbindung (Komponente, Skript im Layout, Import im Build, `MailSchutz::html` für das Impressum, Option der Kontakt-Leiste, Config-Schlüssel), CHANGELOG-Eintrag 1.17.0.

## Randfälle
- Randfall 1: Leere oder ungültige Adresse (`adresse=""`, ohne `@`) → die Komponente gibt nichts aus (kein Fehler, kein toter Link).
- Randfall 2: Umlaut-Domain bzw. Nicht-ASCII-Zeichen (`müller@beispiel.de`) → Kodierung über UTF-8-Bytes, das Skript dekodiert mit `TextDecoder` korrekt.
- Randfall 3: Kaputte Kodierung (ungerade Länge, kein Hex) → das Skript lässt das Element unverändert (Fallback bleibt), wirft keinen Fehler, bricht die übrigen Adressen der Seite nicht ab.
- Randfall 4: Mehrere Adressen auf einer Seite und dieselbe Adresse mehrfach → alle werden dekodiert.
- Randfall 5: Skript läuft vor `DOMContentLoaded` (im `<head>` ohne `defer`) → es wartet auf `DOMContentLoaded`.
- Randfall 6: Sonderzeichen im Betreff (`&`, `?`, Umlaut) werden im `href` kodiert.

## Nicht-Ziele
- Kein Schutz vor Crawlern, die JavaScript ausführen (bewusst: kleiner Aufwand, deckt die üblichen Sammler ab).
- Keine Umstellung der Projekte und nicht des Pakets `consentlaw-client` in diesem Task — Folge-Tasks je Projekt.
- Kein Bild der Adresse, kein CSS-Trick (Text rückwärts), keine Fremdbibliothek.

## Entscheidungsspielraum
- Keine neuen Composer- oder npm-Pakete.
- Name der Route (Vorschlag `GET /laravelkit/mail-schutz.js`, Name `laravelkit.mail-schutz`), Klassenort von `MailSchutz` (Vorschlag `src/Kit/MailSchutz.php`) und interne Attribute (`data-kit-mail-text`, `data-kit-mail-betreff`, …) legt der Coder fest; README nennt sie.
- Die Route darf per Config abschaltbar sein (`laravelkit.mail_schutz.route`, Standard an).

## Erweiterung #3252: Modus „sichtbar“ (Impressum, Datenschutz)
Anlass: Task #3252, Auftrag Joerg (Telegram, 2026-12-12 „1b“) nach Auskunft des Rechtsanwalts (Task #3234): Eine Adresse, die im Impressum nur per JavaScript erscheint, genügt § 5 Abs. 1 Nr. 2 DDG nicht; das Kontaktformular ersetzt sie nicht. Lösung: Die Adresse steht als HTML-Entities im HTML (ohne JavaScript les- und kopierbar), das Skript macht nur den mailto-Link. Teilschutz gegen einfache Crawler.
Freigabe: selbst freigegeben (automode 2026-12-12, Inhalt aus Task #3252)

### Entities-Kodierung
- Jedes Zeichen der Adresse wird als numerische Entität geschrieben, abwechselnd dezimal und hexadezimal (Index 0 dezimal `&#105;`, Index 1 hex `&#x6e;`, …; Hex kleingeschrieben), Nicht-ASCII über den Unicode-Codepunkt.
- Prüfvektor: `info@example.org` → `&#105;&#x6e;&#102;&#x6f;&#64;&#x65;&#120;&#x61;&#109;&#x70;&#108;&#x65;&#46;&#x6f;&#114;&#x67;`.

### Akzeptanzkriterien
- **AK12 (Modus sichtbar, HTML):** Gegeben `<x-kit::mail-schutz adresse="info@example.org" modus="sichtbar" />`, wenn gerendert, dann ist die Ausgabe ein `<span>` mit `data-kit-mail` (Kodierung wie oben) und als Inhalt die Adresse in der Entities-Kodierung nach Prüfvektor; der Rohtext enthält weder `info@example.org` noch `info%40example.org` noch `mailto:`, und kein `href`. Nach `html_entity_decode` steht die Adresse genau einmal als Text im Element. Kein Fallback-Link, kein Hinweistext, auch wenn Route `kontakt` oder `fallback-url` vorhanden ist (AK5 gilt in diesem Modus nicht).
- **AK13 (ohne JavaScript sichtbar):** Gegeben die Ausgabe aus AK12 im Browser ohne Skript (DOM-Test: HTML parsen, Skript nicht ausführen), dann ist `textContent` des Elements `info@example.org`.
- **AK14 (mit Skript Link):** Gegeben die Ausgabe aus AK12 und das geladene Skript, dann ist das Element ein `<a href="mailto:info@example.org">` mit Text `info@example.org`; mit `betreff="Anfrage Website"` lautet `href` `mailto:info@example.org?subject=Anfrage%20Website`. Das Prop `text` wird in diesem Modus ignoriert: die Adresse bleibt sichtbar.
- **AK15 (Standard unverändert):** Ohne `modus` oder mit `modus="link"` ist die Ausgabe wie bisher (AK1–AK5). Ein unbekannter Wert gilt als `link`.
- **AK16 (fertiges HTML):** `MailSchutz::html($html, 'sichtbar')` ersetzt mailto-Links und freie Adressen wie AK8, aber mit der Ausgabe nach AK12; ein mailto-Link mit anderem Linktext zeigt danach die Adresse (Linktext entfällt, Attribute wie `class` bleiben). `MailSchutz::html($html)` ohne zweites Argument verhält sich wie bisher (AK8). Danach enthält der Rohtext weder eine der Adressen im Klartext noch `mailto:`.
- **AK17 (Doku):** README-Abschnitt „E-Mail-Schutz“ um den Modus `sichtbar` ergänzt (wann: Impressum, Datenschutz; Rechtsgrund kurz; Teilschutz), CHANGELOG 1.18.0.

### Randfälle
- Randfall 7: Umlaut-Adresse im Modus sichtbar (`müller@beispiel.de`) → `ü` als `&#252;` bzw. `&#xfc;`, nach dem Dekodieren wieder die Adresse.

### Nicht-Ziele
- Kein Schutz gegen Crawler, die Entities dekodieren (bewusst, Teilschutz).
- Kopf, Fuß, Fähnchen, Kontaktseite bleiben beim bisherigen Modus; Einsatz in den Webprojekten als Folge-Tasks.

Rückbau: entfällt (keine Übergangslösung)
