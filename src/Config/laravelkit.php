<?php

return [
    'name' => 'LaravelKit',

    /*
    |--------------------------------------------------------------------------
    | Theme der Kit-Components (<x-kit::…>)
    |--------------------------------------------------------------------------
    |
    | Bestimmt das Markup aller Kit-Components. Erlaubt: tailwind, bootstrap5, kern.
    | Ein anderer oder leerer Wert führt beim Rendern zu einer Exception.
    |
    */
    'theme' => env('LARAVELKIT_THEME', 'tailwind'),

    /*
    |--------------------------------------------------------------------------
    | Fehleranzeige der Formular-Components
    |--------------------------------------------------------------------------
    |
    | Standardmäßig aus. Pro Feld mit dem Attribut `fehler` (:fehler="false" schaltet aus)
    | oder für alle Felder mit true. Ein Attribut error="Text" aktiviert das jeweilige Feld.
    |
    */
    'fehleranzeige' => filter_var(env('LARAVELKIT_FEHLERANZEIGE', false), FILTER_VALIDATE_BOOLEAN),

    /*
    |--------------------------------------------------------------------------
    | Log-Tabelle
    |--------------------------------------------------------------------------
    |
    | Standardmäßig an: Die Migration der Tabelle `log` wird geladen. Mit false
    | (Env LARAVELKIT_LOG_TABELLE=false) wird nur diese Migration übersprungen.
    |
    */
    'log_tabelle' => filter_var(env('LARAVELKIT_LOG_TABELLE', true), FILTER_VALIDATE_BOOLEAN),

    /*
    |--------------------------------------------------------------------------
    | Rechtstexte (Impressum, Datenschutz, AGB, Cookie-Richtlinie)
    |--------------------------------------------------------------------------
    |
    | Basis-URL des Zentralsystems, von dem Rechtstexte per REST-API abgerufen
    | werden. Kann in der Projekt-.env via config() überschrieben werden.
    |
    */
    'legal_text_base_url' => env('LARAVELKIT_LEGAL_TEXT_BASE_URL', 'https://center.it-hilbert.com'),
    'legal_text_timeout' => env('LARAVELKIT_LEGAL_TEXT_TIMEOUT', 5),

    /*
    |--------------------------------------------------------------------------
    | Log-Dateien
    |--------------------------------------------------------------------------
    |
    | taeglich: stellt den Kanal `single` auf `daily` um (eine Datei je Tag).
    | tage:     Aufbewahrung in Tagen (`days` von `daily`, Standard von `log:prune`).
    | zeitplan: trägt `log:prune` täglich im Scheduler ein.
    |
    */
    'logs' => [
        'taeglich' => filter_var(env('LARAVELKIT_LOGS_TAEGLICH', true), FILTER_VALIDATE_BOOLEAN),
        'tage' => (int) (env('LARAVELKIT_LOGS_TAGE') ?: 30),
        'zeitplan' => filter_var(env('LARAVELKIT_LOGS_ZEITPLAN', true), FILTER_VALIDATE_BOOLEAN),
    ],

    /*
    |--------------------------------------------------------------------------
    | Kontakt-Leiste (<x-kit::kontakt-leiste />)
    |--------------------------------------------------------------------------
    |
    | Feste Leiste mit Telefon, E-Mail und WhatsApp. Leere Werte lassen den
    | jeweiligen Link entfallen; ohne jeden Kontaktweg gibt es keine Ausgabe.
    | whatsapp leer = telefon. mail_schutz = true gibt den E-Mail-Link
    | geschützt aus (siehe mail_schutz unten, Skript im Layout nötig).
    |
    */
    'kontakt_leiste' => [
        'aktiv' => filter_var(env('LARAVELKIT_KONTAKT_AKTIV', true), FILTER_VALIDATE_BOOLEAN),
        'telefon' => env('LARAVELKIT_KONTAKT_TELEFON'),
        'telefon_anzeige' => env('LARAVELKIT_KONTAKT_TELEFON_ANZEIGE'),
        'email' => env('LARAVELKIT_KONTAKT_EMAIL'),
        'whatsapp' => env('LARAVELKIT_KONTAKT_WHATSAPP'),
        'whatsapp_text' => env('LARAVELKIT_KONTAKT_WHATSAPP_TEXT'),
        'mail_schutz' => filter_var(env('LARAVELKIT_KONTAKT_MAIL_SCHUTZ', false), FILTER_VALIDATE_BOOLEAN),
    ],

    /*
    |--------------------------------------------------------------------------
    | E-Mail-Schutz (<x-kit::mail-schutz />, <x-kit::mail-schutz-skript />)
    |--------------------------------------------------------------------------
    |
    | route: Paket-Route GET /_kit/mail-schutz.js für das Skript (aus = Skript
    | selbst im Build importieren). fallback_url: Ziel ohne JavaScript; leer =
    | benannte Route `kontakt`, sonst ein Hinweis statt Link.
    |
    */
    'mail_schutz' => [
        'route' => filter_var(env('LARAVELKIT_MAIL_SCHUTZ_ROUTE', true), FILTER_VALIDATE_BOOLEAN),
        'fallback_url' => env('LARAVELKIT_MAIL_SCHUTZ_FALLBACK_URL'),
    ],

    'breadcrumb' => [
        'root_name' => env('APP_NAME'),
    ],

    'backup_seeders' => [
        // Gesetzt (nicht leer): nur diese Tabellen werden exportiert, ignore_tables gilt dann nicht.
        'only_tables' => [],
        'ignore_tables' => [
            'jobs',
            'failed_jobs',
            'job_batches',
            'cache',
            'cache_locks',
            'sessions',
            'migrations',
            'personal_access_tokens',
            'password_reset_tokens',
            'pulse_aggregates',
            'pulse_entries',
            'pulse_values',
            'telescope_entries',
            'telescope_entries_tags',
            'telescope_monitoring',
        ],
    ],
];
