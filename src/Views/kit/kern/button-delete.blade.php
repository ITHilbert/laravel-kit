{{-- Kern-Theme: Props wie bootstrap5/button-delete; value wird als data-kit-delete ausgegeben, kanal als data-kit-delete-kanal (js/loeschen.js) --}}
@props(['route' => '#', 'type' => 'button', 'tooltip' => 'Löschen', 'value' => null, 'kanal' => null])
@include('laravelkit::kit.kern.partials.symbol-button', ['variante' => 'delete', 'typ' => $type, 'route' => $route, 'tooltip' => $tooltip, 'loeschId' => $value, 'loeschKanal' => $kanal])
