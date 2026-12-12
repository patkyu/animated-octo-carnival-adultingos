const { chromium } = require('playwright');
const B = 'http://localhost:8089', OUT = __dirname + '/shots';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, timezoneId: 'Asia/Manila', locale: 'en-PH' });
  const page = await ctx.newPage();
  await page.goto(`${B}/?demo=1`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const go = async (r, n, fn) => { await page.goto(B + r, { waitUntil: 'networkidle' }); await page.waitForTimeout(900); await page.evaluate(() => { for (const el of document.querySelectorAll('div')) if (el.childElementCount === 0 && el.textContent === 'DEMO') { let n = el; for (let i = 0; i < 2 && n.parentElement; i++) n = n.parentElement; el.style.visibility = 'hidden'; el.parentElement.style.visibility = 'hidden'; } }); if (fn) await fn(); await page.screenshot({ path: `${OUT}/${n}.png` }); };
  await go('/', 'home');
  await go('/bills', 'bills', async () => { await page.getByText('All bills').first().scrollIntoViewIfNeeded(); await page.mouse.wheel(0, 260); await page.waitForTimeout(500); });
  await go('/bills', 'bills-top');
  await go('/documents', 'docs');
  await go('/guides', 'guides', async () => { await page.mouse.wheel(0, 560); await page.waitForTimeout(500); });
  await go('/bill/new', 'cat-sheet', async () => { await page.getByRole('button', { name: /^Category:/ }).last().click(); await page.waitForTimeout(900); });
  await go('/bill/new', 'providers', async () => {
    await page.getByRole('button', { name: /^Category:/ }).last().click(); await page.waitForTimeout(600);
    await page.getByRole('radio', { name: 'Water' }).first().click(); await page.waitForTimeout(700);
    await page.getByRole('button', { name: /^Provider/ }).last().click(); await page.waitForTimeout(1000);
  });
  await go('/subscriptions', 'subs');
  await browser.close();
})();
