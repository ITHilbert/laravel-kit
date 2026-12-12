<?php

declare(strict_types=1);

namespace ITHilbert\LaravelKit\Tests\Feature;

use DOMDocument;
use DOMXPath;
use ITHilbert\LaravelKit\Kit\MailSchutz;
use ITHilbert\LaravelKit\Tests\MailSchutzPruefung;
use ITHilbert\LaravelKit\Tests\TestCase;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * mail-schutz (#3229) AK8: MailSchutz::html() schützt Adressen in fertigem HTML (Impressum).
 * Braucht die App (Fallback aus Config/Route, Sprachdatei).
 */
final class MailSchutzHtmlTest extends TestCase
{
    use MailSchutzPruefung;

    /** @return list<string> dekodierte Adressen aller data-kit-mail */
    private function adressen(string $html): array
    {
        $dom = new DOMDocument;
        @$dom->loadHTML('<?xml encoding="utf-8"?><body>'.$html.'</body>');
        $adressen = [];
        foreach ((new DOMXPath($dom))->query('//*[@data-kit-mail]') as $el) {
            $adressen[] = (string) self::dekodieren($el->getAttribute('data-kit-mail'));
        }

        return $adressen;
    }

    // AK8
    public function test_mailto_link_mit_adresse_als_text_wird_geschuetzt(): void
    {
        $html = MailSchutz::html('<p>E-Mail: <a href="mailto:info@example.org">info@example.org</a></p>');

        $this->assertFalse(self::enthaeltAdresse($html, 'info@example.org'), $html);
        $this->assertStringNotContainsString('mailto:', $html);
        $this->assertSame(['info@example.org'], $this->adressen($html));
        $this->assertStringContainsString('E-Mail:', $html);
    }

    // AK8
    public function test_anderer_linktext_bleibt(): void
    {
        $html = MailSchutz::html('<a href="mailto:info@example.org">Schreiben Sie uns</a>');

        $this->assertFalse(self::enthaeltAdresse($html, 'info@example.org'), $html);
        $this->assertStringContainsString('Schreiben Sie uns', $html);
        $this->assertSame(['info@example.org'], $this->adressen($html));
    }

    // AK8, Randfall 4
    public function test_freie_adressen_und_mehrfache_werden_alle_geschuetzt(): void
    {
        $eingabe = '<p>Schreiben Sie an info@example.org oder an presse@example.org.</p>'
            .'<p>Nochmals: <a href="mailto:info@example.org">info@example.org</a></p>';

        $html = MailSchutz::html($eingabe);

        $this->assertFalse(self::enthaeltAdresse($html, 'info@example.org'), $html);
        $this->assertFalse(self::enthaeltAdresse($html, 'presse@example.org'), $html);
        $this->assertSame(['info@example.org', 'presse@example.org', 'info@example.org'], $this->adressen($html));
        $this->assertStringContainsString('Schreiben Sie an', $html);
        $this->assertStringContainsString('Nochmals:', $html);
    }

    /** @return array<string, array{0: string}> */
    public static function unberuehrteStellen(): array
    {
        return [
            'Attribut anderer Elemente' => ['<input type="email" value="info@example.org" placeholder="info@example.org">'],
            'script' => ['<script>var m = "info@example.org";</script>'],
            'style' => ['<style>/* info@example.org */ p { color: red; }</style>'],
            'textarea' => ['<textarea name="n">info@example.org</textarea>'],
        ];
    }

    // AK8
    #[DataProvider('unberuehrteStellen')]
    public function test_adressen_in_attributen_script_style_textarea_bleiben(string $stelle): void
    {
        $html = MailSchutz::html($stelle.'<p>info@example.org</p>');

        $this->assertStringContainsString($stelle, $html);
        $this->assertSame(['info@example.org'], $this->adressen($html), 'Gegenprobe: die Adresse im Text wird geschützt');
        $this->assertFalse(self::enthaeltAdresse(str_replace($stelle, '', $html), 'info@example.org'));
    }

    // AK8
    public function test_html_ohne_adresse_kommt_unveraendert_zurueck(): void
    {
        $eingabe = "<h2>Impressum</h2>\n<p>Müller &amp; Söhne GmbH, <a href=\"/kontakt\">Kontakt</a> @ Kiel</p>";

        $this->assertSame($eingabe, MailSchutz::html($eingabe));
    }

    // --- Erweiterung #3252: Modus „sichtbar“ ---

    /** Spec mail-schutz, Abschnitt „Entities-Kodierung“ (Prüfvektor). */
    private const ENTITIES = '&#105;&#x6e;&#102;&#x6f;&#64;&#x65;&#120;&#x61;&#109;&#x70;&#108;&#x65;&#46;&#x6f;&#114;&#x67;';

    /** @return list<string> roher Inhalt jedes Elements mit data-kit-mail */
    private function rohInhalte(string $html): array
    {
        preg_match_all('~<(span|a)\b[^>]*\bdata-kit-mail="[^"]*"[^>]*>(.*?)</\1>~s', $html, $m);

        return $m[2];
    }

    private function ohneKlartext(string $html, string ...$adressen): void
    {
        foreach ($adressen as $adresse) {
            $this->assertStringNotContainsStringIgnoringCase($adresse, $html);
        }
        $this->assertStringNotContainsString('mailto:', $html);
    }

    // AK16
    public function test_sichtbar_mailto_link_mit_anderem_text_zeigt_adresse_und_behaelt_class(): void
    {
        $html = MailSchutz::html('<p>Kontakt: <a href="mailto:info@example.org" class="mail-link">Schreiben Sie uns</a></p>', 'sichtbar');

        $this->ohneKlartext($html, 'info@example.org');
        $this->assertStringNotContainsString('Schreiben Sie uns', $html);
        $this->assertSame([self::ENTITIES], $this->rohInhalte($html));
        $this->assertSame(['info@example.org'], $this->adressen($html));
        $this->assertMatchesRegularExpression('~<span\b[^>]*class="mail-link"[^>]*data-kit-mail=|<span\b[^>]*data-kit-mail=[^>]*class="mail-link"~', $html);
        $this->assertStringContainsString('Kontakt:', $html);
    }

    // AK16
    public function test_sichtbar_freie_adressen_und_link_mit_adresse(): void
    {
        $eingabe = '<p>Schreiben Sie an info@example.org oder presse@example.org.</p>'
            .'<p><a href="mailto:info@example.org">info@example.org</a></p>';

        $html = MailSchutz::html($eingabe, 'sichtbar');

        $this->ohneKlartext($html, 'info@example.org', 'presse@example.org');
        $this->assertSame(['info@example.org', 'presse@example.org', 'info@example.org'], $this->adressen($html));
        $inhalte = array_map(static fn (string $i): string => html_entity_decode($i, ENT_QUOTES | ENT_HTML5, 'UTF-8'), $this->rohInhalte($html));
        $this->assertSame(['info@example.org', 'presse@example.org', 'info@example.org'], $inhalte);
        $this->assertSame(self::ENTITIES, $this->rohInhalte($html)[0]);
        $this->assertStringNotContainsString('href', $html);
    }

    // AK16 (ohne zweites Argument wie bisher: anderer Linktext bleibt, kein Entities-Inhalt)
    public function test_ohne_modus_bleibt_bisherige_ausgabe(): void
    {
        $sichtbar = MailSchutz::html('<a href="mailto:info@example.org">Schreiben Sie uns</a>', 'sichtbar');
        $this->assertStringNotContainsString('Schreiben Sie uns', $sichtbar, 'Gegenprobe: Modus greift');

        $html = MailSchutz::html('<a href="mailto:info@example.org">Schreiben Sie uns</a>');

        $this->assertStringContainsString('Schreiben Sie uns', $html);
        $this->assertStringNotContainsString(self::ENTITIES, $html);
        $this->assertSame(['info@example.org'], $this->adressen($html));
    }
}
