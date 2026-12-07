import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { inspectPage } from '../src/index.js';

const browser = await chromium.launch({headless:true});
try {
  for (const doctype of ['', '<!doctype html>']) {
  for (const width of [360, 768, 1440]) {
    const page = await browser.newPage({viewport:{width,height:800}});
    try {
      await page.setContent(doctype + '<html lang="fa" dir="rtl"><meta charset="utf-8"><style>body{margin:0} input{max-width:100%;box-sizing:border-box}</style><body><h1>سلام</h1><input type="email" dir="ltr"></body></html>');
      const options = {elements:[{selector:'input[type=email]',direction:'ltr'}]};
      const good = await inspectPage(page, options);
      assert.deepEqual(good.issues, [], 'Valid layout at '+width);
      await page.evaluate(() => {
        document.documentElement.dir='ltr';
        document.documentElement.lang='en';
        document.querySelector('input').dir='rtl';
        const wide = document.createElement('div');
        wide.style.cssText='display:block;width:2000px;min-width:2000px;height:40px';
        wide.textContent='Intentional horizontal overflow';
        document.body.append(wide);
      });
      const bad = await inspectPage(page,options);
      console.log(JSON.stringify({doctype:!!doctype,width,snapshot:bad.snapshot}));
      assert.deepEqual(new Set(bad.issues.map(i=>i.rule)),new Set(['browser.direction','browser.language','browser.overflow','browser.element-direction']), 'Known regressions at '+width);
      console.log('PASS: Chromium browser contracts at '+width+'px');
    } finally { await page.close(); }
  }
  }
} finally { await browser.close(); }
