<?php

declare(strict_types=1);

namespace ITHilbert\LaravelKit\Kit;

use Illuminate\Support\Facades\Route;
use Illuminate\View\ComponentAttributeBag;

/**
 * E-Mail-Schutz (Spec mail-schutz): Adresse kodiert ins HTML, js/mail-schutz.js macht im Browser den mailto-Link daraus.
 * Kodierung: zwei Hex-Zeichen Schlüssel (1–255), dann je UTF-8-Byte der Adresse (Byte XOR Schlüssel) als zwei Hex-Zeichen.
 */
final class MailSchutz
{
    /** Modus #3252: Adresse als Entities sichtbar im HTML (Impressum), Skript macht nur den Link. */
    public const MODUS_SICHTBAR = 'sichtbar';

    /** Attribute, die das Element selbst setzt; von außen nicht überschreibbar. */
    private const EIGENE_ATTRIBUTE = ['href', 'data-kit-mail', 'data-kit-mail-anzeige', 'data-kit-mail-betreff', 'data-kit-mail-aria'];

    public static function kodieren(string $adresse, ?int $schluessel = null): string
    {
        $schluessel ??= random_int(1, 255);
        if ($schluessel < 1 || $schluessel > 255) {
            throw new \InvalidArgumentException('Schlüssel muss zwischen 1 und 255 liegen.');
        }

        $kodiert = sprintf('%02x', $schluessel);
        foreach (unpack('C*', $adresse) ?: [] as $byte) {
            $kodiert .= sprintf('%02x', $byte ^ $schluessel);
        }

        return $kodiert;
    }

    /** Entities-Kodierung (#3252): je Zeichen numerische Entität, abwechselnd dezimal und hex (klein), Unicode-Codepunkt. */
    public static function entities(string $adresse): string
    {
        $kodiert = '';
        foreach (mb_str_split($adresse, 1, 'UTF-8') as $index => $zeichen) {
            $codepunkt = mb_ord($zeichen, 'UTF-8');
            $kodiert .= $index % 2 === 0 ? '&#'.$codepunkt.';' : '&#x'.dechex((int) $codepunkt).';';
        }

        return $kodiert;
    }

    /** Randfall 1: leer, Leerzeichen oder ohne „@“ zwischen zwei Teilen gilt nicht als Adresse. */
    public static function istAdresse(string $adresse): bool
    {
        return preg_match('/^[^@\s<>"\']+@[^@\s<>"\']+$/u', $adresse) === 1;
    }

    /** AK5: Ziel ohne JavaScript — Prop, dann Config, dann Route `kontakt`; null = kein Ziel (Hinweis statt Link). */
    public static function fallbackUrl(?string $prop = null): ?string
    {
        foreach ([$prop, config('laravelkit.mail_schutz.fallback_url')] as $wert) {
            if (is_string($wert) && trim($wert) !== '') {
                return trim($wert);
            }
        }

        return Route::has('kontakt') ? route('kontakt') : null;
    }

    /**
     * Geschützte Ausgabe (AK1, AK4, AK5): <a href="Fallback"> bzw. <span> mit Hinweis, ohne die Adresse im Klartext.
     * Modus sichtbar (AK12–AK14): <span> mit der Adresse als Entities, ohne Fallback; `text` wird ignoriert.
     * Unbekannter Modus gilt als `link`. Leerer String bei ungültiger Adresse (Randfall 1).
     */
    public static function element(
        string $adresse,
        ?string $text = null,
        ?string $betreff = null,
        ?string $fallbackUrl = null,
        ?ComponentAttributeBag $attribute = null,
        ?string $modus = null,
    ): string {
        $adresse = trim($adresse);
        if (! self::istAdresse($adresse)) {
            return '';
        }

        $sichtbar = $modus === self::MODUS_SICHTBAR;
        $ziel = $sichtbar ? null : self::fallbackUrl($fallbackUrl);
        $eigene = ['data-kit-mail' => self::kodieren($adresse)];
        if (! $sichtbar && $text !== null && trim($text) !== '' && stripos($text, $adresse) === false) {
            $eigene['data-kit-mail-anzeige'] = e($text);
        }
        if ($betreff !== null && trim($betreff) !== '') {
            $eigene['data-kit-mail-betreff'] = e($betreff);
        }

        $weitere = array_filter(
            ($attribute ?? new ComponentAttributeBag)->except(self::EIGENE_ATTRIBUTE)->getAttributes(),
            static fn (mixed $wert): bool => ! is_string($wert)
                || stripos(html_entity_decode(rawurldecode($wert), ENT_QUOTES | ENT_HTML5, 'UTF-8'), $adresse) === false,
        );
        // Werte im Bag gelten als fertig escaped (wie bei Blade-Components); eigene Werte deshalb mit e().
        $attributeHtml = (new ComponentAttributeBag(($ziel !== null ? ['href' => e($ziel)] : []) + $eigene + $weitere))->toHtml();

        if ($sichtbar) {
            return '<span '.$attributeHtml.'>'.self::entities($adresse).'</span>';
        }

        return $ziel !== null
            ? '<a '.$attributeHtml.'>'.e(__('laravelkit::mail_schutz.kontaktformular')).'</a>'
            : '<span '.$attributeHtml.'>'.e(__('laravelkit::mail_schutz.hinweis')).'</span>';
    }

    /** AK8, AK16: mailto-Links und freie Adressen in fertigem HTML schützen (Impressum: Modus `sichtbar`). */
    public static function html(string $html, string $modus = 'link'): string
    {
        return MailSchutzHtml::schuetzen($html, $modus);
    }

    public static function skriptPfad(): string
    {
        return dirname(__DIR__, 2).'/js/mail-schutz.js';
    }

    /** AK6: Version für die Skript-URL, bricht nach einem Update den Browser-Cache. */
    public static function skriptVersion(): string
    {
        return substr(hash_file('sha256', self::skriptPfad()) ?: '', 0, 16);
    }
}
