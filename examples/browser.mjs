// Optional: npm install --no-save playwright && npx playwright install chromium
import { chromium } from 'playwright';
import { inspectPage, explainIssues } from '../src/index.js';
const url = process.argv[2];
if (!url) throw new Error('Pass your Persian page URL.');
const browser = await chromium.launch();
try {
  let failed = false;
  for (const width of [360, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    try {
      await page.goto(url, { waitUntil: 'load' });
      const result = await inspectPage(page);
      console.log(JSON.stringify({width,issues:explainIssues(result.issues)},null,2));
      failed ||= result.issues.length > 0;
    } finally { await page.close(); }
  }
  process.exitCode = failed ? 1 : 0;
} finally { await browser.close(); }
