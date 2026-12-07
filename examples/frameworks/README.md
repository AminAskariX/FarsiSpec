# Framework-shaped examples / نمونه‌های فریم‌ورک

These are small, original catalog fixtures, not complete framework applications. CI tests the catalog pairs, not framework runtime integration.

| Framework | Command (from repository root) |
| --- | --- |
| Laravel | `node bin/farsispec.js check --source examples/frameworks/laravel/en/shop.php --target examples/frameworks/laravel/fa/shop.php` |
| WordPress | `node bin/farsispec.js check --source examples/frameworks/wordpress/messages.pot --target examples/frameworks/wordpress/fa.po` |
| Vue i18n | `node bin/farsispec.js check --source examples/frameworks/vue/en.json --target examples/frameworks/vue/fa.json` |
| React Intl | `node bin/farsispec.js check --source examples/frameworks/react/en.json --target examples/frameworks/react/fa.json` |

For Laravel use literal translation arrays; WordPress uses Gettext context; Vue uses simple named interpolation; React Intl uses ICU. Connect your actual runtime functions and browser pages separately. All four samples are tested against the catalog engine.

این نمونه‌ها فایل ترجمه کوچک و مستقل هستند، نه نرم‌افزار کامل. آزمون CI صحت ممیزی فایل‌ها را می‌سنجد؛ اتصال زمان اجرای فریم‌ورک باید در پروژه واقعی انجام شود.
