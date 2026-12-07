// Stable remediation metadata; no Persian knowledge required to act.
const rules = {
 'gettext.plural-policy':['Gettext plural header differs','Use the explicitly selected integer plural policy; for Persian two-form catalogs use nplurals=2; plural=(n > 1);. Do not execute arbitrary expressions.','هدر جمع را مطابق سیاست صریح پروژه تنظیم کنید.'],
 'gettext.plural-slots':['Gettext plural slots differ','Provide every translation slot required by the selected plural policy.','تمام شاخه‌های جمع مورد نیاز را ترجمه کنید.'],
 'xliff.inline':['Changed XLIFF inline code','Preserve inline IDs, technical attributes, order and paired nesting. Review intended code rearrangements with a format-aware translator.','شناسه، ویژگی فنی، ترتیب و تو‌در‌تویی کدهای XLIFF را حفظ کنید.'],
 'suite.engine':['Browser launch failed','Install the selected Playwright browser and system dependencies.','مرورگر و وابستگی‌های آن را نصب کنید.'],
 'suite.execution':['Route audit incomplete','Check test server, readiness selector and scenario state; inspect failure artifact.','سرور تست، سلکتور آمادگی و سناریو را بررسی کنید.'],
 'visual.baseline':['Missing visual baseline','Record and manually review a baseline before comparison.','خط مبنای تصویری را ثبت و بازبینی کنید.'],
 'visual.changed':['Visual regression','Inspect the PNG and diff artifact, then fix or explicitly approve the change.','تصویر و اختلاف را بررسی کنید؛ تغییر را رفع یا تأیید کنید.'],
 'policy.expired':['Expired exception','Re-evaluate and remove or explicitly renew the reviewed exception.','استثنا را بازبینی و حذف یا تمدید کنید.'],
 'policy.unused':['Unused exception','Remove the stale suppression or verify its exact rule and path.','استثنای بلااستفاده را حذف یا مسیر را بررسی کنید.'],
 'policy.unsuppressible':['Error cannot be suppressed','Fix the error. Only reviewed warnings may be suppressed.','خطا را رفع کنید؛ فقط هشدار قابل استثناست.'],
 'markup.syntax':['Malformed HTML fragment','Repair invalid syntax and explicitly close non-void tags; use a valid source fragment.','ساختار HTML و تگ‌های بسته‌نشده را اصلاح کنید.'],
 'a11y.violation':['Automated accessibility violation','Review the axe rule ID, affected node and remediation URL; reproduce the failure on the test page.','شناسه قانون axe، عنصر و راهنمای رفع ایراد را بررسی کنید.'],
 'a11y.review':['Manual accessibility review needed','Perform the manual check described by the axe rule; automated results are inconclusive.','بررسی دستی قانون دسترس‌پذیری لازم است.'],
 'mixed.selector':['Ambiguous or missing element','Use a selector matching exactly one visible test target in the relevant state.','سلکتور یکتا و وضعیت صفحه را بررسی کنید.'],
 'mixed.direction':['Wrong identifier direction','Use explicit dir=ltr or dir=rtl as appropriate for the identifier.','جهت شناسه را صریح تعیین کنید.'],
 'mixed.isolation':['Missing bidi isolation','Use bdi or unicode-bidi:isolate where mixed-direction identifiers must remain independent.','برای شناسه ترکیبی از bdi یا جداسازی جهت استفاده کنید.'],
 'mixed.language':['Wrong language metadata','Set lang on the appropriate element or ancestor for its actual language.','ویژگی lang را برای زبان واقعی محتوا تنظیم کنید.'],
 'scenario.focus':['Keyboard focus mismatch','Check DOM order and tabindex; do not reverse keyboard order solely because the page is RTL.','ترتیب DOM و tabindex را بررسی کنید.'],
 'scenario.assertion':['Interaction contract mismatch','Reproduce the specified interaction and compare actual versus expected values.','تعامل مشخص‌شده را بازتولید و مقادیر را مقایسه کنید.'],
 'scenario.execution':['Interaction not executed','Check the selector, page readiness and element state. Remaining steps were not executed.','سلکتور، آمادگی صفحه و وضعیت عنصر را بررسی کنید.'],
 'glossary.preferred':['Preferred term absent','Consult the project glossary; use an approved equivalent if the context matches.','معادل تأییدشده واژه را با توجه به بافت به کار ببرید.'],
 'glossary.forbidden':['Disallowed terminology','Replace the disallowed term with an approved equivalent after contextual review.','پس از بررسی بافت از معادل مجاز استفاده کنید.'],
 'glossary.inconsistent':['Inconsistent translation','Review the listed occurrences; unify wording only if they have the same meaning and context.','موارد را بررسی کنید؛ فقط در بافت و معنای یکسان ترجمه را یکدست کنید.'],
 'icu.syntax':['Invalid ICU syntax','Fix the reported syntax in source or target using a valid ICU message with other branches.','ساختار پیام ICU و شاخه other را اصلاح کنید.'],
 'icu.arguments':['Changed ICU arguments','Preserve named arguments, types, tags and # tokens in the indicated branch.','نام و نوع پارامترها و نشانه‌ها را در شاخه مشخص حفظ کنید.'],
 'icu.selectors':['Changed ICU branch selectors','Restore select keys, exact-number selectors and applicable Persian plural branches.','شاخه‌های انتخاب و جمع مرتبط را بازیابی کنید.'],
 'icu.style':['Changed formatter style','Preserve the format skeleton unless an explicit locale-specific policy permits changing it.','الگوی قالب‌بندی را حفظ کنید مگر سیاست مشخص پروژه.'],
 'catalog.type': ['Broken data contract','Restore the original JSON value type.','نوع داده را مطابق فایل مبنا اصلاح کنید.'],
 'catalog.missing': ['Missing translation','Add the missing key at the reported JSON Pointer. Ask a translator for its value.','کلید مفقود را اضافه و ترجمه کنید.'],
 'catalog.extra': ['Unexpected key','Check whether this key is obsolete or the source catalog is incomplete.','کلید اضافه را با فایل مبنا تطبیق دهید.'],
 'catalog.empty': ['Empty translation','Supply a non-empty translation or explicitly document an intentional exception.','ترجمه خالی را تکمیل کنید.'],
 'catalog.unchanged': ['Possible untranslated text','Ask a Persian reviewer whether this should remain English; exempt confirmed brands or identifiers.','نام تجاری یا متن ترجمه‌نشده را بررسی کنید.'],
 'template.placeholders': ['Broken interpolation','Copy every original variable token exactly, including syntax and multiplicity. Do not translate variable names.','نام، شکل و تعداد پارامترها را حفظ کنید.'],
 'template.printf-order': ['Unsafe positional formatting','Keep non-indexed printf tokens in source order or migrate to named placeholders.','ترتیب پارامترهای بدون شماره را حفظ کنید.'],
 'template.icu-review': ['Complex ICU message','Validate with your ICU message parser and compare branches; this rule is not a semantic verification.','پیام ICU را با تجزیه‌گر واقعی پروژه آزمون کنید.'],
 'template.markup': ['Changed markup contract','Preserve tag names, nesting, and technical attributes; review deliberate rich-text changes.','ساختار تگ‌ها و ویژگی‌های فنی را حفظ کنید.'],
 'unicode.arabic-letters': ['Arabic code points in Persian','Replace U+064A (ي) with U+06CC (ی), and U+0643 (ك) with U+06A9 (ک), except intentional Arabic quotations.','ی و ک عربی را جز در نقل‌قول عربی با حروف فارسی جایگزین کنید.'],
 'unicode.nfc': ['Non-canonical Unicode','Normalize the string to NFC after confirming the source encoding.','رشته را با NFC نرمال کنید.'],
 'unicode.bidi-override': ['Explicit bidirectional controls','Remove unintended embedding/override controls; use isolated markup or Unicode isolates where needed.','کنترل جهت نامعتبر را حذف کنید و از جداسازی جهت استفاده کنید.'],
 'unicode.invisible': ['Invisible character','Inspect the Unicode code points; keep intentional joiners only after review.','کاراکتر نامرئی را بررسی کنید.'],
 'unicode.zwnj': ['Suspicious half-space','Check leading, trailing, repeated or whitespace-adjacent U+200C. Do not remove all half-spaces.','نیم‌فاصله نامعتبر را اصلاح کنید؛ همه نیم‌فاصله‌ها را حذف نکنید.'],
 'unicode.bidi-isolate': ['Unbalanced direction isolates','Match every LRI/RLI/FSI with PDI; prefer semantic HTML bdi for mixed text.','کنترل‌های جداسازی جهت را متوازن کنید.'],
 'typography.digits': ['Digit policy mismatch','Use U+06F0–U+06F9 in human-facing Persian text; keep machine identifiers exempt.','اعداد نمایشی را فارسی و شناسه‌ها را مستثنا کنید.'],
 'calendar.boundary': ['Calendar boundary mismatch','Use the Persian calendar with Asia/Tehran and check leap-year and midnight behavior.','تقویم شمسی و منطقه زمانی تهران را بررسی کنید.'],
 'runtime.missing-adapter': ['Contract not exercised','Connect the named function to your actual application, or explicitly select applicable operations.','تابع واقعی برنامه را به قرارداد متصل کنید.'],
 'runtime.mismatch': ['Incorrect runtime result','Compare expected and actual output; fix the application function, not the fixture.','خروجی تابع برنامه را با مقدار مورد انتظار تطبیق دهید.'],
 'runtime.exception': ['Runtime exception','Investigate the adapter exception with the failing input.','خطای تابع برنامه را با ورودی آزمون بررسی کنید.'],
 'browser.direction': ['Incorrect page direction','Set the intended root or container direction explicitly (usually dir=rtl for Persian pages).','جهت صفحه یا محدوده را راست‌به‌چپ تنظیم کنید.'],
 'browser.language': ['Incorrect language metadata','Set lang=fa or fa-IR on the page root or selected container.','زبان صفحه یا محدوده را fa یا fa-IR قرار دهید.'],
 'browser.overflow': ['Horizontal page overflow','Inspect the overflowing layout at the recorded viewport; prefer logical CSS properties.','سرریز افقی را در عرض ثبت‌شده بررسی کنید.'],
 'browser.element': ['Required element missing','Verify the selector and page state; do not silently skip missing elements.','سلکتور و وضعیت صفحه را بررسی کنید.'],
 'browser.element-direction': ['Incorrect field direction','Set the expected direction on the field; machine identifiers often need ltr.','جهت فیلد را مطابق قرارداد تنظیم کنید.'],
 'browser.element-overflow': ['Element content overflows','Check wrapping, width and deliberate clipping for the selected element.','شکست متن، عرض و برش محتوای المان را بررسی کنید.']
};
export function explainRule(rule) {
  const r = Object.hasOwn(rules,rule)?rules[rule]:null;
  return r ? { title: r[0], fix: r[1], fixFa: r[2] } : null;
}
export function explainIssues(issues) {
  return issues.map(i => ({ ...i, guidance: explainRule(i.rule) }));
}
export function listRules() { return Object.keys(rules).sort().map(rule => ({rule,...explainRule(rule)})); }
