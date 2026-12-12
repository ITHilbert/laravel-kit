<?php

declare(strict_types=1);

namespace ITHilbert\LaravelKit\Tests\Unit;

use ITHilbert\LaravelKit\Kit\MailSchutz;
use ITHilbert\LaravelKit\Tests\MailSchutzPruefung;
use PHPUnit\Framework\TestCase;

/**
 * mail-schutz (#3229): Kodierung der Adresse ohne App (Spec Abschnitt „Kodierung“).
 *
 * API (vom Test festgelegt):
 * - MailSchutz::kodieren(string $adresse, ?int $schluessel = null): string
 */
final class MailSchutzKodierenTest extends TestCase
{
    use MailSchutzPruefung;

    // AK2
    public function test_pruefvektor_mit_festem_schluessel(): void
    {
        $this->assertSame('info@example.org', self::dekodieren('5a33343c351a3f223b372a363f7435283d'), 'Gegenprobe Prüfhilfe');

        $this->assertSame('5a33343c351a3f223b372a363f7435283d', MailSchutz::kodieren('info@example.org', 0x5A));
    }

    // AK2
    public function test_ohne_festen_schluessel_zufaellig_und_dekodierbar(): void
    {
        $ausgaben = [];
        for ($i = 0; $i < 20; $i++) {
            $kodierung = MailSchutz::kodieren('info@example.org');
            $this->assertMatchesRegularExpression('/^[0-9a-f]+$/', $kodierung);
            $this->assertNotSame('00', substr($kodierung, 0, 2), 'Schlüssel 0 ist Klartext');
            $this->assertSame('info@example.org', self::dekodieren($kodierung));
            $ausgaben[] = $kodierung;
        }

        $this->assertGreaterThan(1, count(array_unique($ausgaben)), 'Schlüssel ist je Ausgabe zufällig');
    }

    // Randfall 2
    public function test_umlaut_wird_ueber_utf8_bytes_kodiert(): void
    {
        $adresse = 'müller@beispiel.de';

        $kodierung = MailSchutz::kodieren($adresse, 0x21);

        $this->assertSame(2 + 2 * strlen($adresse), strlen($kodierung), 'je UTF-8-Byte zwei Hex-Zeichen');
        $this->assertSame('21', substr($kodierung, 0, 2));
        $this->assertSame($adresse, self::dekodieren($kodierung));
    }
}
