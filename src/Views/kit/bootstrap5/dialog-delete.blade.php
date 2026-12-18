{{-- Eingefrorenes Theme: Lösch-Dialog als Vue-Insel dialog-delete (Props titel, body, route, optional kanal); das Formular #formDelete bzw. #formDelete-<kanal> gibt die Component aus. --}}
@props(['titel' => null, 'body' => null, 'route', 'kanal' => null])
@php($kanal = \ITHilbert\LaravelKit\Kit\LoeschKanal::pruefen($kanal))
@php($titel ??= __('laravelkit::dialog.titel'))
@php($body ??= __('laravelkit::dialog.body'))
@php($vueProps = ['titel' => $titel, 'body' => $body, 'route' => $route] + (filled($kanal) ? ['kanal' => (string) $kanal] : []))
<div data-vue="dialog-delete" data-props="{{ json_encode($vueProps, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) }}"></div>
