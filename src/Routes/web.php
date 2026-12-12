<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use ITHilbert\LaravelKit\Controllers\MailSchutzSkriptController;

// Statisches Skript ohne Middleware-Gruppe `web`: keine Session, kein Cookie, kein CSRF nötig.
if (config('laravelkit.mail_schutz.route', true)) {
    Route::get('/_kit/mail-schutz.js', MailSchutzSkriptController::class)->name('laravelkit.mail-schutz');
}
