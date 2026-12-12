{{-- Kit-Component kit::mail-schutz-skript: bindet js/mail-schutz.js einmal je Seite über die Paket-Route ein (Spec mail-schutz AK6). --}}
@once
@if (\Illuminate\Support\Facades\Route::has('laravelkit.mail-schutz'))
<script src="{{ route('laravelkit.mail-schutz', ['v' => \ITHilbert\LaravelKit\Kit\MailSchutz::skriptVersion()]) }}" defer></script>
@endif
@endonce
