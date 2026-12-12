{{-- Kit-Component kit::mail-schutz: E-Mail-Link ohne Adresse im HTML; js/mail-schutz.js setzt sie im Browser (Spec mail-schutz). Nie ein Script. --}}
@props(['adresse' => '', 'text' => null, 'betreff' => null, 'fallbackUrl' => null, 'modus' => 'link'])
{!! \ITHilbert\LaravelKit\Kit\MailSchutz::element((string) $adresse, $text, $betreff, $fallbackUrl, $attributes, (string) $modus) !!}
