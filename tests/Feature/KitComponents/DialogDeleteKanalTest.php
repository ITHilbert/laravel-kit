<?php

declare(strict_types=1);

namespace ITHilbert\LaravelKit\Tests\Feature\KitComponents;

use Illuminate\Support\Facades\Blade;
use ITHilbert\LaravelKit\Tests\Feature\ChangelogHilfe;
use ITHilbert\LaravelKit\Tests\TestCase;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Lösch-Dialog mit Kanal (Spec loesch-dialog-kanal, #4350): Blade-Markup von button-delete und dialog-delete
 * je Theme, README und CHANGELOG. Die Zustandslogik prüfen tests/js/loeschKanal.test.mjs und
 * tests/vue3/dialog-delete-kanal.test.ts.
 */
final class DialogDeleteKanalTest extends TestCase
{
    use ChangelogHilfe;
    use KernHilfe;

    private const DIALOG_BELEG = '<x-kit::dialog-delete kanal="beleg" route="/b/0" />';

    private function mitTheme(string $theme, string $blade): string
    {
        config(['laravelkit.theme' => $theme]);

        return Blade::render($blade);
    }

    private function paketDatei(string $pfad): string
    {
        $datei = dirname(__DIR__, 3).'/'.$pfad;
        $this->assertFileExists($datei);

        return (string) file_get_contents($datei);
    }

    public static function alleThemes(): array
    {
        return ['kern' => ['kern'], 'bootstrap5' => ['bootstrap5'], 'tailwind' => ['tailwind']];
    }

    public static function vueThemes(): array
    {
        return ['bootstrap5' => ['bootstrap5'], 'tailwind' => ['tailwind']];
    }

    // AK1
    #[DataProvider('alleThemes')]
    public function test_ak1_button_delete_gibt_kanal_als_data_attribut_aus(string $theme): void
    {
        $html = $this->mitTheme($theme, '<x-kit::button-delete value="7" kanal="beleg" />');

        $this->sieHat($html, '//button[@data-kit-delete="7"][@data-kit-delete-kanal="beleg"]');

        $ohne = $this->mitTheme($theme, '<x-kit::button-delete value="7" />');
        $this->sieHat($ohne, '//button[@data-kit-delete="7"]');
        $this->sieHatNicht($ohne, '//*[@data-kit-delete-kanal]');
    }

    // AK5
    #[DataProvider('alleThemes')]
    public function test_ak5_dialog_mit_kanal_hat_formular_form_delete_kanal(string $theme): void
    {
        $html = $this->mitTheme($theme, self::DIALOG_BELEG);

        $this->sieHat($html, '//form[@id="formDelete-beleg"][@method="POST"]');
        $this->sieHatNicht($html, '//*[@id="formDelete"]');
    }

    // AK5
    public function test_ak5_kern_dialog_mit_kanal_traegt_data_kanal_und_eigene_titel_id(): void
    {
        $html = $this->kernRendern(self::DIALOG_BELEG);
        $wurzel = '//div[@data-kit-delete-dialog]';

        $this->assertSame('beleg', $this->attribut($html, $wurzel, 'data-kanal'));
        $this->assertSame('/b/0', $this->attribut($html, $wurzel, 'data-route'));
        $this->sieHat($html, $wurzel.'//h2[@id="kit-dialog-delete-titel-beleg"]');
        $this->sieHat($html, $wurzel.'//*[@role="dialog"][@aria-labelledby="kit-dialog-delete-titel-beleg"]');

        // Gegenprobe: ohne Kanal kein data-kanal
        $ohne = $this->kernRendern('<x-kit::dialog-delete route="/b/0" />');
        $this->sieHat($ohne, $wurzel);
        $this->sieHatNicht($ohne, '//*[@data-kanal]');
    }

    // AK5
    #[DataProvider('vueThemes')]
    public function test_ak5_vue_themes_geben_kanal_in_data_props_weiter(string $theme): void
    {
        $html = $this->mitTheme($theme, self::DIALOG_BELEG);
        $props = json_decode((string) $this->attribut($html, '//div[@data-vue="dialog-delete"]', 'data-props'), true);

        $this->assertIsArray($props);
        $this->assertSame('/b/0', $props['route'] ?? null);
        $this->assertSame('beleg', $props['kanal'] ?? null);

        // Gegenprobe: ohne Kanal steht kanal nicht in data-props
        $ohne = $this->mitTheme($theme, '<x-kit::dialog-delete route="/b/0" />');
        $propsOhne = json_decode((string) $this->attribut($ohne, '//div[@data-vue="dialog-delete"]', 'data-props'), true);
        $this->assertIsArray($propsOhne);
        $this->assertArrayNotHasKey('kanal', $propsOhne);
    }

    // AK5
    #[DataProvider('alleThemes')]
    public function test_ak5_zwei_dialoge_mit_verschiedenem_kanal_erzeugen_keine_doppelte_id(string $theme): void
    {
        $html = $this->mitTheme($theme, '<x-kit::dialog-delete route="/verfahren/0" />'
            .'<x-kit::dialog-delete kanal="beleg" route="/belege/0" />');

        $ids = [];
        foreach ($this->dom($html)->query('//*[@id]') as $knoten) {
            $ids[] = $knoten->getAttribute('id');
        }

        $this->assertContains('formDelete', $ids, 'Gegenprobe: Dialog ohne Kanal behält #formDelete');
        $this->assertContains('formDelete-beleg', $ids);
        $doppelt = array_keys(array_filter(array_count_values($ids), fn (int $n) => $n > 1));
        $this->assertSame([], $doppelt, 'doppelte IDs: '.implode(', ', $doppelt));
    }

    // AK7
    public function test_ak7_readme_beschreibt_kanal_und_changelog_hat_1_20_0(): void
    {
        $readme = $this->paketDatei('README.md');
        $teile = preg_split('/^###\s+Lösch-Button und Lösch-Dialog\s*$/m', $readme);
        $this->assertCount(2, $teile, 'README-Abschnitt „Lösch-Button und Lösch-Dialog“ fehlt');
        $abschnitt = preg_split('/^#{1,3}\s/m', $teile[1])[0];

        $this->assertStringContainsString('kanal', $abschnitt);
        $this->assertMatchesRegularExpression('/<x-kit::dialog-delete[^>]*kanal=/', $abschnitt, 'Beispiel eines Dialogs mit Kanal fehlt');
        $this->assertGreaterThanOrEqual(2, substr_count($abschnitt, '<x-kit::dialog-delete'), 'Beispiel mit zwei Dialogen fehlt');

        $neu = $this->changelogVersion($this->paketDatei('CHANGELOG.md'), '1.20.0');
        $this->assertStringContainsString('#4350', $neu);
        $this->assertStringContainsString('kanal', $neu);
    }

    public static function ungueltigeKanaele(): array
    {
        $faelle = [];
        foreach (['kern', 'bootstrap5', 'tailwind'] as $theme) {
            foreach (['anfuehrung' => 'a&quot;b', 'leerzeichen' => 'a b', 'umlaut' => 'ä'] as $name => $kanal) {
                $faelle["$theme $name button"] = [$theme, '<x-kit::button-delete value="7" kanal="'.$kanal.'" />'];
                $faelle["$theme $name dialog"] = [$theme, '<x-kit::dialog-delete kanal="'.$kanal.'" route="/b/0" />'];
            }
        }

        return $faelle;
    }

    // AK8 (#4354)
    #[DataProvider('ungueltigeKanaele')]
    public function test_ak8_ungueltiger_kanal_bricht_das_rendern_ab(string $theme, string $blade): void
    {
        try {
            $this->mitTheme($theme, $blade);
        } catch (\Throwable $e) {
            $this->assertStringContainsString('kanal', $e->getMessage());

            return;
        }
        $this->fail('Ungültiger kanal wurde ohne Ausnahme gerendert: '.$blade);
    }

    // AK8 (#4354): leerer kanal gilt als kein Kanal
    #[DataProvider('alleThemes')]
    public function test_ak8_leerer_kanal_ist_kein_kanal(string $theme): void
    {
        $html = $this->mitTheme($theme, '<x-kit::button-delete value="7" kanal="" /><x-kit::dialog-delete kanal="" route="/b/0" />');

        $this->sieHatNicht($html, '//*[@data-kit-delete-kanal]');
        $this->sieHat($html, '//form[@id="formDelete"]');
    }
}
