<?php

declare(strict_types=1);

namespace ITHilbert\LaravelKit\Tests\Feature\KitComponents;

use DOMDocument;
use DOMElement;
use DOMXPath;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Route;
use ITHilbert\LaravelKit\Tests\MailSchutzPruefung;
use ITHilbert\LaravelKit\Tests\TestCase;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * mail-schutz (#3229): Komponente <x-kit::mail-schutz>, <x-kit::mail-schutz-skript /> und Skript-Route.
 * Dekodierung im Browser: tests/vue3/mail-schutz.test.ts. Markup-Vertrag mit dem Skript:
 * data-kit-mail (Kodierung), data-kit-mail-anzeige (eigener Text), data-kit-mail-betreff (Klartext).
 */
final class MailSchutzTest extends TestCase
{
    use MailSchutzPruefung;

    private const ADRESSE = 'info@example.org';

    private function dom(string $html): DOMXPath
    {
        $dom = new DOMDocument;
        @$dom->loadHTML('<?xml encoding="utf-8"?><body>'.$html.'</body>');

        return new DOMXPath($dom);
    }

    private function element(string $html): DOMElement
    {
        $treffer = $this->dom($html)->query('//*[@data-kit-mail]');
        $this->assertSame(1, $treffer->length, 'genau ein Element mit data-kit-mail: '.$html);

        return $treffer->item(0);
    }

    private function skriptPfad(): string
    {
        return dirname(__DIR__, 3).'/js/mail-schutz.js';
    }

    // AK1, AK6 (Komponente ohne script)
    public function test_ausgabe_ohne_klartext_mit_kodierung(): void
    {
        $this->assertTrue(self::enthaeltAdresse('<a href="mailto:info%40example.org">x</a>', self::ADRESSE), 'Gegenprobe URL-kodiert');
        $this->assertTrue(self::enthaeltAdresse('<span title="info&#64;example.org"></span>', self::ADRESSE), 'Gegenprobe Entität');

        $html = Blade::render('<x-kit::mail-schutz adresse="info@example.org" />');

        $this->assertFalse(self::enthaeltAdresse($html, self::ADRESSE), $html);
        $this->assertStringNotContainsString('mailto:', $html);
        $this->assertStringNotContainsString('<script', $html);
        $this->assertSame(self::ADRESSE, self::dekodieren($this->element($html)->getAttribute('data-kit-mail')));
    }

    // AK4
    public function test_eigener_text_betreff_und_weitere_attribute_landen_am_element(): void
    {
        $html = Blade::render('<x-kit::mail-schutz adresse="info@example.org" text="Schreiben Sie uns" betreff="Anfrage Website" class="knopf" id="mail1" data-zweck="kontakt" />');

        $el = $this->element($html);
        $this->assertSame('Schreiben Sie uns', $el->getAttribute('data-kit-mail-anzeige'));
        $this->assertSame('Anfrage Website', $el->getAttribute('data-kit-mail-betreff'));
        $this->assertStringContainsString('knopf', $el->getAttribute('class'));
        $this->assertSame('mail1', $el->getAttribute('id'));
        $this->assertSame('kontakt', $el->getAttribute('data-zweck'));
        $this->assertFalse(self::enthaeltAdresse($html, self::ADRESSE));
    }

    // AK4
    public function test_text_mit_adresse_wird_ignoriert(): void
    {
        $html = Blade::render('<x-kit::mail-schutz adresse="info@example.org" text="Mail an info@example.org" />');

        $this->assertFalse(self::enthaeltAdresse($html, self::ADRESSE), $html);
        $this->assertFalse($this->element($html)->hasAttribute('data-kit-mail-anzeige'));
    }

    // Randfall 6
    public function test_betreff_mit_sonderzeichen_kommt_unverfaelscht_im_attribut_an(): void
    {
        $html = Blade::render('<x-kit::mail-schutz adresse="info@example.org" betreff="Grüße & Fragen? <b>" />');

        $this->assertSame('Grüße & Fragen? <b>', $this->element($html)->getAttribute('data-kit-mail-betreff'));
        $this->assertStringNotContainsString('<b>', $html);
    }

    /** @return array<string, array{0: string, 1: bool, 2: bool, 3: string}> prop, config, route, erwartetes Ziel */
    public static function fallbackReihenfolge(): array
    {
        return [
            'Prop vor Config und Route' => ['fallback-url="/prop"', true, true, '/prop'],
            'Config vor Route' => ['', true, true, '/aus-config'],
            'Route kontakt' => ['', false, true, '/kontakt'],
        ];
    }

    // AK5, AK10
    #[DataProvider('fallbackReihenfolge')]
    public function test_fallback_link_zum_kontaktformular(string $prop, bool $config, bool $route, string $ziel): void
    {
        if ($config) {
            config(['laravelkit.mail_schutz.fallback_url' => '/aus-config']);
        }
        if ($route) {
            Route::get('/kontakt', static fn () => '')->name('kontakt');
            Route::getRoutes()->refreshNameLookups();
        }

        $html = Blade::render('<x-kit::mail-schutz adresse="info@example.org" '.$prop.' />');

        $el = $this->element($html);
        $this->assertSame('a', $el->tagName);
        $this->assertSame($ziel, parse_url($el->getAttribute('href'), PHP_URL_PATH));
        $this->assertNotSame('laravelkit::mail_schutz.kontaktformular', __('laravelkit::mail_schutz.kontaktformular'), 'Sprachdatei fehlt');
        $this->assertSame(__('laravelkit::mail_schutz.kontaktformular'), trim($el->textContent));
        $this->assertNotSame('-1', $el->getAttribute('tabindex'));
        $this->assertNotSame('true', $el->getAttribute('aria-hidden'));
    }

    // AK5, AK10
    public function test_ohne_fallback_ziel_hinweis_span_ohne_link(): void
    {
        $html = Blade::render('<x-kit::mail-schutz adresse="info@example.org" />');

        $el = $this->element($html);
        $this->assertSame('span', $el->tagName);
        $this->assertStringNotContainsString('href', $html);
        $this->assertNotSame('laravelkit::mail_schutz.hinweis', __('laravelkit::mail_schutz.hinweis'), 'Sprachdatei fehlt');
        $this->assertSame(__('laravelkit::mail_schutz.hinweis'), trim($el->textContent));
        $this->assertStringNotContainsString('aria-hidden', $html);
    }

    // AK5
    public function test_fallback_text_englisch(): void
    {
        $deutsch = __('laravelkit::mail_schutz.kontaktformular');
        app()->setLocale('en');

        $text = __('laravelkit::mail_schutz.kontaktformular');

        $this->assertNotSame('laravelkit::mail_schutz.kontaktformular', $text);
        $this->assertNotSame($deutsch, $text);
        $this->assertNotSame('laravelkit::mail_schutz.hinweis', __('laravelkit::mail_schutz.hinweis'));
    }

    /** @return array<string, array{0: string}> */
    public static function ungueltigeAdressen(): array
    {
        return ['leer' => ['adresse=""'], 'ohne @' => ['adresse="info.example.org"'], 'nur Leerzeichen' => ['adresse="   "']];
    }

    // Randfall 1
    #[DataProvider('ungueltigeAdressen')]
    public function test_leere_oder_ungueltige_adresse_gibt_nichts_aus(string $attribut): void
    {
        $this->assertNotSame('', trim(Blade::render('<x-kit::mail-schutz adresse="info@example.org" />')), 'Gegenprobe');

        $this->assertSame('', trim(Blade::render('<x-kit::mail-schutz '.$attribut.' />')));
    }

    // Randfall 2
    public function test_umlaut_adresse_ohne_klartext_und_dekodierbar(): void
    {
        $html = Blade::render('<x-kit::mail-schutz adresse="müller@beispiel.de" />');

        $this->assertFalse(self::enthaeltAdresse($html, 'müller@beispiel.de'), $html);
        $this->assertSame('müller@beispiel.de', self::dekodieren($this->element($html)->getAttribute('data-kit-mail')));
    }

    // AK6
    public function test_skript_komponente_gibt_genau_ein_script_mit_src_und_defer_aus(): void
    {
        $html = Blade::render('<x-kit::mail-schutz-skript /><x-kit::mail-schutz-skript />');

        $this->assertSame(1, substr_count($html, '<script'), $html);
        $script = $this->dom($html)->query('//script')->item(0);
        $this->assertTrue($script->hasAttribute('defer'));
        $this->assertNotSame('', $script->getAttribute('src'));
        $this->assertSame('', trim($script->textContent), 'kein Inline-Code');
        $this->assertFalse($script->hasAttribute('nonce'));
        $host = parse_url($script->getAttribute('src'), PHP_URL_HOST);
        $this->assertContains($host, [null, parse_url((string) config('app.url'), PHP_URL_HOST)], 'gleiche Domain');
    }

    // AK6
    public function test_route_liefert_skript_mit_js_typ_cache_und_version(): void
    {
        $this->assertFileExists($this->skriptPfad());
        $inhalt = (string) file_get_contents($this->skriptPfad());
        $src = $this->dom(Blade::render('<x-kit::mail-schutz-skript />'))->query('//script')->item(0)->getAttribute('src');

        parse_str((string) parse_url($src, PHP_URL_QUERY), $query);
        $version = (string) (array_values($query)[0] ?? '');
        $this->assertGreaterThanOrEqual(8, strlen($version), 'Version in der URL: '.$src);
        $hashes = array_map(static fn (string $algo): string => hash($algo, $inhalt), ['md5', 'sha1', 'sha256', 'xxh128', 'xxh3', 'crc32b']);
        $this->assertNotEmpty(array_filter($hashes, static fn (string $h): bool => str_starts_with($h, $version)), 'Version ist ein Hash des Inhalts');

        $antwort = $this->get((string) parse_url($src, PHP_URL_PATH).'?'.parse_url($src, PHP_URL_QUERY));

        $antwort->assertOk();
        $basis = $antwort->baseResponse;
        $geliefert = match (true) {
            $basis instanceof BinaryFileResponse => (string) file_get_contents($basis->getFile()->getPathname()),
            $basis instanceof StreamedResponse => $antwort->streamedContent(),
            default => (string) $antwort->getContent(),
        };
        $this->assertSame($inhalt, $geliefert);
        $this->assertMatchesRegularExpression('#^(text|application)/javascript#', (string) $antwort->headers->get('Content-Type'));
        $this->assertMatchesRegularExpression('/max-age=[1-9]/', (string) $antwort->headers->get('Cache-Control'));
    }

    // AK7
    public function test_skript_klein_ohne_fremdes(): void
    {
        $this->assertFileExists($this->skriptPfad());
        $inhalt = (string) file_get_contents($this->skriptPfad());

        $this->assertLessThan(2048, strlen($inhalt));
        $this->assertDoesNotMatchRegularExpression('#https?://#i', $inhalt, 'keine Anfrage an andere Domains');
        $this->assertDoesNotMatchRegularExpression('/\b(import|require)\s*[(\'"{]/', $inhalt, 'keine Abhängigkeiten');
        $this->assertDoesNotMatchRegularExpression('/^\s*export\b/m', $inhalt, 'klassisches Skript');
        $this->assertStringNotContainsString('innerHTML', $inhalt);
        $this->assertDoesNotMatchRegularExpression('/\.style\b|setAttribute\(\s*[\'"]style/', $inhalt, 'keine Inline-Styles');
        $this->assertStringContainsString('kitMailSchutz', $inhalt);
    }

    // --- Erweiterung #3252: Modus „sichtbar“ ---

    /** Spec mail-schutz, Abschnitt „Entities-Kodierung“ (Prüfvektor). */
    private const ENTITIES = '&#105;&#x6e;&#102;&#x6f;&#64;&#x65;&#120;&#x61;&#109;&#x70;&#108;&#x65;&#46;&#x6f;&#114;&#x67;';

    /** Roher Inhalt des einzigen Elements mit data-kit-mail (zwischen Start- und End-Tag). */
    private function rohInhalt(string $html): string
    {
        $this->assertSame(1, preg_match('~<(span|a)\b[^>]*\bdata-kit-mail="[^"]*"[^>]*>(.*?)</\1>~s', $html, $m), $html);

        return $m[2];
    }

    /** @return array<string, array{0: string, 1: bool, 2: bool}> prop, config, route */
    public static function fallbackVorhanden(): array
    {
        return [
            'ohne Fallback' => ['', false, false],
            'Route kontakt' => ['', false, true],
            'Config' => ['', true, false],
            'Prop fallback-url' => ['fallback-url="/prop"', false, false],
        ];
    }

    // AK12
    #[DataProvider('fallbackVorhanden')]
    public function test_sichtbar_span_mit_entities_ohne_link_und_ohne_fallback(string $prop, bool $config, bool $route): void
    {
        if ($config) {
            config(['laravelkit.mail_schutz.fallback_url' => '/aus-config']);
        }
        if ($route) {
            Route::get('/kontakt', static fn () => '')->name('kontakt');
            Route::getRoutes()->refreshNameLookups();
        }

        $html = Blade::render('<x-kit::mail-schutz adresse="info@example.org" modus="sichtbar" '.$prop.' />');

        $el = $this->element($html);
        $this->assertSame('span', $el->tagName);
        $this->assertSame(self::ADRESSE, self::dekodieren($el->getAttribute('data-kit-mail')));
        $this->assertSame(self::ENTITIES, $this->rohInhalt($html));
        foreach ([self::ADRESSE, 'info%40example.org', 'mailto:', 'href'] as $verboten) {
            $this->assertStringNotContainsStringIgnoringCase($verboten, $html);
        }
        $this->assertSame(1, substr_count(html_entity_decode($html, ENT_QUOTES | ENT_HTML5, 'UTF-8'), self::ADRESSE));
        $this->assertSame(self::ADRESSE, $el->textContent, 'Inhalt ist nur die Adresse, kein Hinweis oder Fallback-Text');
    }

    // AK14 (PHP-Seite: Betreff ans Skript, text ignoriert)
    public function test_sichtbar_betreff_im_attribut_text_wird_ignoriert(): void
    {
        $html = Blade::render('<x-kit::mail-schutz adresse="info@example.org" modus="sichtbar" text="Schreiben Sie uns" betreff="Anfrage Website" />');

        $el = $this->element($html);
        $this->assertSame('Anfrage Website', $el->getAttribute('data-kit-mail-betreff'));
        $this->assertFalse($el->hasAttribute('data-kit-mail-anzeige'));
        $this->assertStringNotContainsString('Schreiben Sie uns', $html);
        $this->assertSame(self::ENTITIES, $this->rohInhalt($html));
    }

    /** @return array<string, array{0: string}> */
    public static function modusWieBisher(): array
    {
        return ['link' => ['modus="link"'], 'unbekannt' => ['modus="quatsch"'], 'leer' => ['modus=""']];
    }

    // AK15
    #[DataProvider('modusWieBisher')]
    public function test_modus_link_oder_unbekannt_gibt_aus_wie_bisher(string $modus): void
    {
        Route::get('/kontakt', static fn () => '')->name('kontakt');
        Route::getRoutes()->refreshNameLookups();
        $ohneSchluessel = static fn (string $html): string => (string) preg_replace('/data-kit-mail="[0-9a-f]+"/', 'data-kit-mail=""', $html);
        $bisher = $ohneSchluessel(Blade::render('<x-kit::mail-schutz adresse="info@example.org" class="k" />'));
        $this->assertStringContainsString('/kontakt', $bisher, 'Gegenprobe: Fallback-Link wie bisher');
        $this->assertNotSame($bisher, $ohneSchluessel(Blade::render('<x-kit::mail-schutz adresse="info@example.org" class="k" modus="sichtbar" />')), 'Gegenprobe: sichtbar weicht ab');

        $html = Blade::render('<x-kit::mail-schutz adresse="info@example.org" class="k" '.$modus.' />');

        $this->assertSame($bisher, $ohneSchluessel($html));
    }

    // Randfall 7
    public function test_sichtbar_umlaut_adresse_als_codepunkt_entitaet(): void
    {
        $html = Blade::render('<x-kit::mail-schutz adresse="müller@beispiel.de" modus="sichtbar" />');

        $inhalt = $this->rohInhalt($html);
        $this->assertMatchesRegularExpression('/&#252;|&#xfc;/i', $inhalt);
        $this->assertStringNotContainsString('ü', $html);
        $this->assertStringNotContainsString('müller@beispiel.de', $html);
        $this->assertSame('müller@beispiel.de', html_entity_decode($inhalt, ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    }
}
