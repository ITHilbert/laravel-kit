{{-- Kern-Theme: Lösch-Dialog ohne Vue; Zustandslogik in js/loesch-dialog.js (initLoeschDialog). --}}
{{-- route: Lösch-Route, deren letztes Pfadsegment durch die ID des Datensatzes ersetzt wird (z. B. /kunden/0). --}}
{{-- kanal: optional; mehrere Dialoge je Seite, der Dialog öffnet nur bei button-delete mit demselben Kanal. --}}
@props(['titel' => null, 'body' => null, 'route', 'kanal' => null])
@php($kanal = \ITHilbert\LaravelKit\Kit\LoeschKanal::pruefen($kanal))
@php($titel ??= __('laravelkit::dialog.titel'))
@php($body ??= __('laravelkit::dialog.body'))
@php($titelId = 'kit-dialog-delete-titel'.(filled($kanal) ? '-'.$kanal : ''))
<div class="kit-dialog" data-kit-delete-dialog data-route="{{ $route }}"@if (filled($kanal)) data-kanal="{{ $kanal }}"@endif hidden>
    <div class="kit-dialog__overlay" data-kit-delete-abbrechen></div>
    <div class="kit-dialog__content" role="dialog" aria-modal="true" aria-labelledby="{{ $titelId }}">
        <h2 class="kit-dialog__title" id="{{ $titelId }}">{{ $titel }}</h2>
        <p>{{ $body }}</p>
        <button type="button" class="kit-button" data-variant="cancel" data-kit-delete-abbrechen>{{ __('laravelkit::dialog.abbrechen') }}</button>
        <button type="button" class="kit-button" data-variant="delete" data-kit-delete-bestaetigen>{{ __('laravelkit::dialog.loeschen') }}</button>
    </div>
</div>
