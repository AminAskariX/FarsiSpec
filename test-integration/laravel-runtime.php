<?php
declare(strict_types=1);
require $argv[1];
use Illuminate\Translation\ArrayLoader;
use Illuminate\Translation\Translator;
use Composer\InstalledVersions;
$data = json_decode(stream_get_contents(STDIN), true, 512, JSON_THROW_ON_ERROR);
$loader = new ArrayLoader();
foreach ($data as $locale => $groups) {
    foreach ($groups as $group => $messages) {
        $loader->addMessages($locale, $group, $messages);
    }
}
$translator = new Translator($loader, 'fa');
$translator->setFallback('en');
$checked = 0;
foreach ($data['en'] as $group => $messages) {
    foreach ($messages as $key => $_) {
        $actual = $translator->get("$group.$key");
        if ($actual !== $data['fa'][$group][$key]) {
            throw new RuntimeException("Unexpected Persian runtime value: $group.$key");
        }
        $checked++;
    }
}
$substitutions = [];
foreach ([0, 1, 2, 12] as $n) {
    $substitutions[] = $translator->get('auth.throttle', ['seconds' => $n]);
}
// An intentionally removed translation demonstrates actual fallback behavior.
$mutated = new ArrayLoader();
$mutated->addMessages('en', 'auth', $data['en']['auth']);
$copy = $data['fa']['auth'];
unset($copy['sign_in']);
$mutated->addMessages('fa', 'auth', $copy);
$fallback = new Translator($mutated, 'fa');
$fallback->setFallback('en');
echo json_encode([
    'runtime' => 'illuminate/translation ' . InstalledVersions::getPrettyVersion('illuminate/translation'),
    'checked' => $checked,
    'substitutions' => $substitutions,
    'fallback' => $fallback->get('auth.sign_in'),
    'missing' => $translator->get('auth.missing_fixture'),
], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
