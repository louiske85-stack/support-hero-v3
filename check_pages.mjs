import { chromium } from 'playwright';
const b = await chromium.launch();
const urls = [
  '/Integrations',
  '/AIAgentPage',
  '/Supplier',
  '/Posteingang',
  '/Dashboard',
];
const results = [];
for (const u of urls) {
  const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
  const errors = [];
  p.on('pageerror', e => errors.push(String(e).slice(0, 150)));
  try {
    await p.goto(`http://localhost:5174${u}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await p.waitForTimeout(1500);
    const bodyLen = (await p.evaluate(() => document.body.innerText.length));
    results.push({ url: u, bodyLen, errors: errors.slice(0, 3) });
  } catch (e) {
    results.push({ url: u, error: e.message.slice(0, 100), errors });
  }
  await p.close();
}
await b.close();
console.log(JSON.stringify(results, null, 2));
