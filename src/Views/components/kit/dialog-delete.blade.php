{{-- Kit-Component kit::dialog-delete: Dialog aus dem Template des konfigurierten Themes, danach das Formular #formDelete (für alle Themes gleich). --}}
{{-- Die action setzt das JS beim Bestätigen (js/loesch-dialog.js bzw. die Vue-Insel). --}}
{{-- kanal (optional, z. B. "beleg"): mehrere Dialoge je Seite; das Formular heißt dann #formDelete-<kanal>, das Theme-Template liest kanal selbst über @props. --}}
@php($formularKanal = $attributes->get('kanal'))
@include(\ITHilbert\LaravelKit\Kit\KitView::fuer('dialog-delete'))
<form id="formDelete{{ filled($formularKanal) ? '-'.$formularKanal : '' }}" method="POST">
    @csrf
    @method('DELETE')
</form>
