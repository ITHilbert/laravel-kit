{{-- Vorlage: vue/bootstrap5/buttons/button-delete.vue --}}
{{-- value: ID des Datensatzes, wird als data-kit-delete für den Lösch-Dialog (js/loeschen.js) ausgegeben. kanal: optional, als data-kit-delete-kanal (nur der Dialog desselben Kanals öffnet). --}}
@props(['route' => '#', 'type' => 'button', 'tooltip' => 'Löschen', 'value' => null, 'kanal' => null])
@php($kanal = \ITHilbert\LaravelKit\Kit\LoeschKanal::pruefen($kanal))
@if ($type === 'link')
<a {{ $attributes->merge(['href' => $route, 'class' => 'btn btn-delete', 'data-toggle' => 'tooltip', 'title' => $tooltip]) }}><i class="fas fa-minus-circle"></i> {{ $slot }}</a>
@else
<button {{ $attributes->merge(['type' => $type, 'class' => 'btn btn-delete', 'data-toggle' => 'tooltip', 'title' => $tooltip, 'data-kit-delete' => $value, 'data-kit-delete-kanal' => filled($kanal) ? $kanal : null]) }}><i class="fas fa-minus-circle"></i> {{ $slot }}</button>
@endif
