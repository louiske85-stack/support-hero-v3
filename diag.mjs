import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
await p.goto('http://localhost:5174/AIAgentPage', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2500);
try { await p.getByText('Einstellungen', { exact: true }).first().click({ timeout: 4000, force: true }); await p.waitForTimeout(1200); } catch {}
try { await p.getByText('Funktionen', { exact: true }).first().click({ timeout: 4000, force: true }); await p.waitForTimeout(1200); } catch {}
await p.screenshot({ path: '/tmp/fns.png', fullPage: false });
await b.close();
