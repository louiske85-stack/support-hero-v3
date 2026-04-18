import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
const logs = [];
page.on('console', m => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', e => errors.push(String(e)));
page.on('requestfailed', r => errors.push(`REQ FAIL: ${r.url()} - ${r.failure()?.errorText}`));
try {
  await page.goto('http://localhost:5174/Integrations', { waitUntil: 'networkidle', timeout: 20000 });
} catch(e) { errors.push(`NAV: ${e.message}`); }
await page.waitForTimeout(2000);
await page.screenshot({ path: '/tmp/integ.png', fullPage: true });
const title = await page.title();
const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 1500));
console.log('TITLE:', title);
console.log('--- BODY TEXT ---');
console.log(bodyText);
console.log('--- CONSOLE ---');
console.log(logs.slice(-30).join('\n'));
console.log('--- ERRORS ---');
console.log(errors.join('\n'));
await browser.close();
