<?php

declare(strict_types=1);

namespace ITHilbert\LaravelKit\Tests;

/**
 * Prüfhilfen für den E-Mail-Schutz (Spec mail-schutz, Abschnitt „Kodierung“, AK1).
 * Unabhängig vom Produktivcode: Dekodierung und Klartext-Suche stehen hier selbst.
 */
trait MailSchutzPruefung
{
    /** Kodierung nach Spec zurück zur Adresse; null bei ungültigem Format oder Schlüssel 0. */
    protected static function dekodieren(string $kodierung): ?string
    {
        if (preg_match('/^(?:[0-9a-f]{2}){2,}$/', $kodierung) !== 1) {
            return null;
        }
        $bytes = array_map('hexdec', str_split($kodierung, 2));
        $schluessel = array_shift($bytes);
        if ($schluessel < 1 || $schluessel > 255) {
            return null;
        }

        return implode('', array_map(static fn (int $b): string => chr($b ^ $schluessel), $bytes));
    }

    /** AK1: Adresse im Klartext, URL-kodiert oder als HTML-Entität, roh und nach html_entity_decode(rawurldecode(…)). */
    protected static function enthaeltAdresse(string $html, string $adresse): bool
    {
        [$lokal, $domain] = explode('@', $adresse, 2);
        $formen = [
            $adresse,
            rawurlencode($adresse),
            $lokal.'%40'.$domain,
            $lokal.'&#64;'.$domain,
            $lokal.'&#x40;'.$domain,
            $lokal.'&commat;'.$domain,
            htmlspecialchars($adresse, ENT_QUOTES),
        ];
        foreach ($formen as $form) {
            if (stripos($html, $form) !== false) {
                return true;
            }
        }

        return stripos(html_entity_decode(rawurldecode($html), ENT_QUOTES | ENT_HTML5, 'UTF-8'), $adresse) !== false;
    }
}
