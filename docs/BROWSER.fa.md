# قرارداد تعاملات مرورگر

[خانه](../README.md) · [English](BROWSER.en.md)

یک Page واقعی از Playwright به موتور بدهید. API خودش مرورگر باز نمی‌کند یا به آدرس نمی‌رود. فقط در محیط تست مجاز استفاده کنید، نه فرایند پرداخت واقعی.

```js
const result = await inspectScenario(page, {
  id: 'persian-phone-input',
  steps: [
    {action: 'focus', selector: '#phone'},
    {action: 'fill', selector: '#phone', value: '۰۹۱۲'},
    {action: 'expectValue', selector: '#phone', value: '0912'},
    {action: 'expectDirection', selector: '#phone', value: 'ltr'},
    {action: 'tab', selector: '#next'},
    {action: 'tab', selector: '#phone', reverse: true}
  ]
});
```

عملیات focus، fill، press، tab، expectValue، expectFocus، expectText و expectDirection پشتیبانی می‌شوند. سلکتور Tab مقصد مورد انتظار است. ترتیب منطقی حرکت فوکوس صرفاً به دلیل RTL نباید معکوس شود.

مقایسه‌ها دقیق هستند و Shadow DOM در کنترل فوکوس پوشش داده نشده است. خطای assertion گزارش می‌شود؛ استثنای اجرای مرحله باعث توقف مراحل بعدی می‌شود. تعداد مراحل برنامه‌ریزی‌شده و اجراشده جداست. سلکتورها باید یکتا باشند و برنامه باید قبل از آزمون آماده باشد. داده شخصی یا رمز عبور را وارد گزارش نکنید.

نمونه بالا قرارداد تبدیل ورودی به اعداد ASCII را بررسی می‌کند؛ اگر برنامه شما در زمان ثبت فرم نرمال‌سازی می‌کند، سناریو را متناسب با آن تعریف کنید. تست یکپارچه پروژه روی Chromium واقعی، ورود اعداد فارسی، فوکوس، جهت فیلد و فیلتر گزارش HTML را آزمایش می‌کند.

برای متن ترکیبی و دسترس‌پذیری، [راهنمای دسترس‌پذیری](ACCESSIBILITY.fa.md) را ببینید.
