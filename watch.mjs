import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: false, args: ['--start-maximized'] });
const ctx = await browser.newContext({ viewport: null });
const p = await ctx.newPage();
await p.goto('http://localhost:5174/Posteingang');
console.log('Preview offen.');
await new Promise(() => {});
