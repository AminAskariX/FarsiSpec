<p align="center"><img src="assets/hero.svg" alt="فارسی‌اسپک" width="100%"></p>

# راهنمای جامع فارسی

[صفحه اصلی](../README.md) · [English](README.en.md)

فارسی‌اسپک ابزار متن‌باز کنترل کیفیت مهندسی فارسی‌سازی است. هدف آن بررسی خودکار رفتار برنامه، ساختار ترجمه و خطاهای پنهان یونیکد است؛ نه ترجمه ماشینی یا تضمین کیفیت معنایی متن.

## ۱. نصب

به Node.js نسخه ۲۰ یا بالاتر و Git نیاز دارید. برای تحلیل ICU یک وابستگی نسخه‌ثابت به FormatJS اضافه شده است.

```bash
git clone https://github.com/AminAskariX/FarsiSpec.git
cd FarsiSpec
npm install
npm test
node bin/farsispec.js --help
```

با `npm link` ابزار را در محیط محلی نصب کنید. انتشار در رجیستری npm هنوز انجام نشده است.

برای استفاده گرافیکی، npm run studio را اجرا و [راهنمای استودیو](STUDIO.fa.md) را مطالعه کنید.

## ۲. بررسی فایل ترجمه

دو فایل JSON هم‌ساختار برای زبان مبنا و فارسی تهیه کنید. ساختار تودرتو و آرایه پشتیبانی می‌شود. برای YAML، Gettext، XLIFF و PHP محدود، [راهنمای فرمت‌ها](FORMATS.fa.md) را ببینید.

```bash
node bin/farsispec.js check --source locales/en.json --target locales/fa.json --json
```

اگر رشته اصلی `Total: {amount}` باشد و ترجمه فقط «مبلغ کل» باشد، پارامتر مبلغ حذف شده و خطای `template.placeholders` گزارش می‌شود. حتی توسعه‌دهنده‌ای که فارسی بلد نیست، می‌فهمد باید پارامتر را بدون ترجمه نام آن حفظ کند.

گزارش شامل شناسه قانون، سطح اهمیت، مسیر JSON Pointer، پیام انگلیسی و راهنمای اصلاح فارسی/انگلیسی است. در برخی موارد مقدار واقعی و مورد انتظار نیز ارائه می‌شود.

| شناسه | اقدام |
| --- | --- |
| catalog.missing | افزودن کلید مفقود |
| template.placeholders | حفظ نام، شکل و تعداد پارامترها |
| unicode.arabic-letters | بررسی ی و ک عربی |
| unicode.bidi-isolate | متوازن کردن کنترل‌های جهت |
| catalog.unchanged | بررسی متن ترجمه‌نشده یا برند |
| icu.syntax / icu.arguments / icu.selectors | اصلاح ساختار، پارامترها و شاخه‌های ICU |

دستور `node bin/farsispec.js rules` فهرست قوانین و راهنمای اصلاح را نمایش می‌دهد.

## ۳. تنظیم سیاست پروژه

```json
{
  "digits": "persian",
  "ignorePaths": ["/brand", "/technical/apiVersion"]
}
```

با `--config config.json` تنظیمات را اعمال کنید. سیاست اعداد فارسی اختیاری است؛ شماره تلفن، شناسه و داده ذخیره‌شده لزوماً نباید فارسی باشد. استثناها فقط قوانین متن و قالب را کنار می‌گذارند، نه ساختار فایل. مسیرها دقیق هستند و بر اساس JSON Pointer تعریف می‌شوند. در حالت `--strict` هشدار هم باعث شکست CI می‌شود.

کد خروج ۰ یعنی بدون خطا (هشدار مجاز است مگر حالت strict)، ۱ یعنی شکست ممیزی و ۲ یعنی خطای ورودی یا اجرا.

## ۴. اتصال به منطق واقعی برنامه

فایلی از نوع ESM بسازید و توابع واقعی برنامه را در آن متصل کنید:

```js
import { normalizeDigits, formatJalali, convertRial, pluralCategory } from './your-app.js';
export default {
  normalizeDigits,
  jalaliDate: formatJalali,
  rialToToman: convertRial,
  pluralCategory
};
```

```bash
node bin/farsispec.js contracts --adapter ./app-adapter.mjs --json
node bin/farsispec.js contracts --adapter ./app-adapter.mjs --operations normalizeDigits,jalaliDate
```

فقط ماژول محلی قابل اعتماد را اجرا کنید. قراردادها خروجی رشته‌ای استاندارد انتظار دارند؛ تاریخ به شکل YYYY/M/D با اعداد ASCII در منطقه زمانی تهران، و تبدیل دقیق ریال به تومان بدون جداکننده هزارگان. اگر برنامه سیاست گرد کردن متفاوت دارد، این قرارداد دقیق را برای آن انتخاب نکنید. توابع گمشده خطا ایجاد می‌کنند.

نمونه‌ها: حفظ صفر ابتدای شماره ۰۹۱۲، روز کبیسه ۳۰ اسفند ۱۴۰۳، تغییر تاریخ در نیمه‌شب تهران، تبدیل دقیق ۱۵ ریال به ۱٫۵ تومان (قرارداد متعارف نسبت ۱۰ به ۱، نه تغییرات احتمالی واحد پول) و قواعد جمع فارسی. آداپتور مرجع صرفاً نمونه آموزشی است؛ برای اعتبارسنجی باید کد واقعی برنامه را متصل کنید.

دستور مستقل calendar فقط پیاده‌سازی Intl محیط اجرا را بررسی می‌کند.

## ۵. آزمون مرورگر

```bash
npm install --no-save playwright
npx playwright install chromium
node examples/browser.mjs http://localhost:3000/fa
```

نمونه بالا صفحه واقعی را در سه عرض ۳۶۰، ۷۶۸ و ۱۴۴۰ بررسی می‌کند. فقط در محیط تست مجاز استفاده کنید. در صفحات داینامیک قبل از آزمون منتظر آماده‌شدن محتوا بمانید.

```js
import { inspectPage, explainIssues } from './src/index.js';
const { issues } = await inspectPage(page, {
  root: 'html', language: 'fa', direction: 'rtl',
  elements: [
    { selector: 'input[type=email]', direction: 'ltr' },
    { selector: '.checkout-title', noOverflow: true }
  ]
});
console.log(explainIssues(issues));
```

جهت RTL برای همه فیلدها مناسب نیست؛ ایمیل و شناسه‌ها در بسیاری از طراحی‌ها LTR هستند. سرریز عمدی در کامپوننت اسکرول‌پذیر را نیز متناسب با طراحی بررسی کنید.

برای تحلیل ICU، گزارش تغییرات و خروجی SARIF، [راهنمای پیشرفته](ADVANCED.fa.md) را بخوانید.

برای آزمون صفحه‌کلید و فرم، [راهنمای تعاملات مرورگر](BROWSER.fa.md) را ببینید.

برای فرهنگ واژگان و شبه‌بومی‌سازی، [راهنمای سیاست واژگان](POLICY.fa.md) را بخوانید.

## ۶. انتشار مطمئن

فایل‌های ترجمه را ممیزی کنید، قراردادهای توابع واقعی را اجرا کنید، صفحات و وضعیت‌های مهم را در مرورگر بیازمایید و نتیجه را در CI نگه دارید. معنی، لحن، دسترس‌پذیری و مناسب‌بودن فرهنگی همچنان نیاز به بازبینی مستقل دارند. ابزار به‌صورت پیش‌فرض فایل ترجمه را به سرویس خارجی نمی‌فرستد؛ آداپتور و صفحه مرورگر ممکن است درخواست شبکه خود را داشته باشند. گزارش‌ها را مانند داده پروژه نگه دارید.

<p align="center"><img src="assets/workflow.svg" alt="مراحل ممیزی" width="100%"></p>

طراحی و برنامه‌نویسی: م. امین عسکری | AminAskariX.ir
