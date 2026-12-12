<?php

declare(strict_types=1);

namespace ITHilbert\LaravelKit\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use ITHilbert\LaravelKit\Kit\MailSchutz;

/**
 * Liefert js/mail-schutz.js (Spec mail-schutz AK6): gleiche Domain, damit CSP `script-src 'self'` reicht.
 * Mit passender Version in der URL lange cachebar, sonst eine Stunde.
 */
final class MailSchutzSkriptController
{
    public function __invoke(Request $request): Response
    {
        $version = MailSchutz::skriptVersion();
        $maxAge = $request->query('v') === $version ? 31536000 : 3600;

        return new Response((string) file_get_contents(MailSchutz::skriptPfad()), 200, [
            'Content-Type' => 'text/javascript; charset=utf-8',
            'Cache-Control' => 'public, max-age='.$maxAge,
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
