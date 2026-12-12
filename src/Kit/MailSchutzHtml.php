<?php

declare(strict_types=1);

namespace ITHilbert\LaravelKit\Kit;

use Illuminate\View\ComponentAttributeBag;

/**
 * AK8 (Spec mail-schutz): schützt Adressen in fertigem HTML. Arbeitet auf dem Quelltext statt auf einem DOM,
 * damit alles außer den ersetzten Stellen Byte für Byte erhalten bleibt.
 * Unverändert: Tags samt Attributen (außer mailto-Links), <script>, <style>, <textarea>, Kommentare.
 */
final class MailSchutzHtml
{
    private const ADRESSE = '[\p{L}\p{N}._%+\-]+(?:@|&#0*64;|&#x0*40;|&commat;)[\p{L}\p{N}\-]+(?:\.[\p{L}\p{N}\-]+)*\.\p{L}{2,}';

    private const STUECKE = '~(?<roh><(?<rohtag>script|style|textarea)\b[^>]*>.*?</(?P=rohtag)\s*>|<!--.*?-->)'
        .'|(?<link>(?<auf><a\b(?<attr>[^>]*)>)(?<inhalt>.*?)(?<zu></a\s*>))'
        .'|(?<tag><[^>]*>)'
        .'|(?<text>[^<]+)~isu';

    public static function schuetzen(string $html, string $modus = 'link'): string
    {
        if (preg_match('~'.self::ADRESSE.'~u', $html) !== 1) {
            return $html;
        }

        $ergebnis = preg_replace_callback(self::STUECKE, static function (array $m) use ($modus): string {
            if (($m['link'] ?? '') !== '') {
                return self::link($m, $modus);
            }
            if (($m['text'] ?? '') !== '') {
                return self::text($m['text'], $modus);
            }

            return $m[0];
        }, $html);

        return $ergebnis ?? $html;
    }

    /** Freie Adressen in einem Textknoten. */
    private static function text(string $text, string $modus): string
    {
        return preg_replace_callback(
            '~'.self::ADRESSE.'~u',
            static fn (array $m): string => MailSchutz::element(self::dekodiert($m[0]), modus: $modus) ?: $m[0],
            $text,
        ) ?? $text;
    }

    /**
     * <a …>…</a>: mailto-Link ersetzen, andere Links nur im Linktext schützen.
     *
     * @param  array<int|string, string>  $m  Treffer aus STUECKE
     */
    private static function link(array $m, string $modus): string
    {
        $werte = self::attribute($m['attr']);
        $href = ltrim(self::dekodiert(is_string($werte['href'] ?? null) ? $werte['href'] : ''));
        if (stripos($href, 'mailto:') !== 0) {
            return $m['auf'].self::schuetzen($m['inhalt'], $modus).$m['zu'];
        }

        [$adresse, $abfrage] = array_pad(explode('?', substr($href, 7), 2), 2, '');
        $adresse = rawurldecode(trim($adresse));
        if (! MailSchutz::istAdresse($adresse)) {
            return $m[0];
        }
        parse_str($abfrage, $parameter);
        $betreff = is_string($parameter['subject'] ?? null) ? $parameter['subject'] : null;
        $linktext = trim(self::dekodiert(strip_tags($m['inhalt'])));

        unset($werte['href']);

        return MailSchutz::element($adresse, $linktext, $betreff, null, new ComponentAttributeBag($werte), $modus);
    }

    /**
     * Attribute eines Tags, Werte so roh wie im Quelltext (also HTML-kodiert).
     *
     * @return array<string, string|true>
     */
    private static function attribute(string $attribute): array
    {
        preg_match_all('~([^\s=/>"\']+)(?:\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+)))?~', $attribute, $treffer, PREG_SET_ORDER);
        $werte = [];
        foreach ($treffer as $t) {
            $werte[strtolower($t[1])] = isset($t[2]) ? $t[2].($t[3] ?? '').($t[4] ?? '') : true;
        }

        return $werte;
    }

    private static function dekodiert(string $wert): string
    {
        return html_entity_decode($wert, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
}
