<?php

declare(strict_types=1);

namespace ITHilbert\LaravelKit\Kit;

use InvalidArgumentException;

/**
 * Prop `kanal` von button-delete und dialog-delete (Spec loesch-dialog-kanal, #4350/#4354).
 * Erlaubt sind Buchstaben, Ziffern, `-` und `_`; leer heißt „kein Kanal“. Ein anderer Wert ist ein
 * Programmierfehler und bricht das Rendern ab, damit nicht still der Dialog ohne Kanal öffnet.
 */
final class LoeschKanal
{
    public static function pruefen(mixed $kanal): ?string
    {
        if ($kanal === null || $kanal === '') {
            return null;
        }

        $kanal = (string) $kanal;
        if (preg_match('/\A[A-Za-z0-9_-]+\z/', $kanal) !== 1) {
            throw new InvalidArgumentException(
                'laravel-kit: ungültiger kanal "'.$kanal.'" für den Lösch-Dialog; erlaubt sind Buchstaben, Ziffern, - und _.'
            );
        }

        return $kanal;
    }
}
