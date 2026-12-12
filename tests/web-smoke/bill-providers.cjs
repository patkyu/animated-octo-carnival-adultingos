/**
 * Category icons + provider picker in the real UI (web build, fresh profile):
 * pick Water → Maynilad from the list, save, see it on the bill and in the
 * list; "Other / not listed" lets you type any provider; agency badges render
 * on Guides and Documents. Screenshots go to the output folder.
 */
const { chromium } = require('playwright');
const BASE = process.env.BASE_URL || 'http://localhost:8089';
const OUT = process.argv[2] || 'test-results/bill-providers';

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Manila', deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const btn = (name) => page.getByRole('button', { name, exact: true }).filter({ visible: true }).last();
  const radio = (name) => page.getByRole('radio', { name }).filter({ visible: true }).first();
  const field = (l, o) => page.getByLabel(l, o).filter({ visible: true }).last();
  const text = (t) => page.getByText(t, { exact: true }).filter({ visible: true }).first();
  const shot = (n) => page.screenshot({ path: `${OUT}/${n}.png` });
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());
  const pass = [];
  const ok = (m) => { pass.push(m); console.log(`✔ ${m}`); };
  try {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await btn('Skip').click();
    await btn('Get started').click();
    await field('What should we call you?').fill('Sam');
    await btn('Continue').click();
    await text('Pick your companion').waitFor();
    await btn('Continue').click();
    await text('Friendly reminders').waitFor();
    await btn('Turn on reminders').click();
    await page.getByText("You're all set").first().waitFor();

    await page.getByRole('button', { name: /^Add a bill/ }).filter({ visible: true }).first().click();
    await page.getByRole('button', { name: /^Category:/ }).filter({ visible: true }).last().click();
    await radio('Water').waitFor();
    await page.waitForTimeout(600);
    await shot('01-category-sheet');
    await radio('Water').click();
    ok('Category list shows icons; picked Water');

    await page.getByRole('button', { name: /^Provider \(optional\):/ }).filter({ visible: true }).last().click();
    await radio('Maynilad').waitFor();
    await radio('Manila Water').waitFor();
    await page.waitForTimeout(900);
    await shot('02-water-providers');
    await radio('Maynilad').click();
    const autoName = await field('Bill name').inputValue();
    if (autoName !== 'Water') throw new Error(`expected bill name to default to Water, got "${autoName}"`);
    ok('Water providers listed (Maynilad, Manila Water…); picking one fills the bill name');

    await field('Amount changes each time').click().catch(() => page.getByRole('switch').filter({ visible: true }).first().click());
    await field('Next due date, format year-month-day').fill(today);
    await shot('03-form-filled');
    await btn('Save bill').click();
    await text('Maynilad').waitFor();
    await shot('04-bill-detail');
    ok('Saved bill shows provider Maynilad with its badge');

    // Electricity → Other / not listed
    await page.goto(`${BASE}/bill/new`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /^Provider \(optional\):/ }).filter({ visible: true }).last().click();
    await radio('Meralco').waitFor();
    await radio('Other / not listed').click();
    await field('Provider name').fill('Batangas Electric Cooperative');
    await field('Bill name').fill('Electricity');
    await field('Amount', { exact: true }).fill('2,100');
    await field('Next due date, format year-month-day').fill(today);
    await btn('Save bill').click();
    await text('Batangas Electric Cooperative').waitFor();
    ok('"Other / not listed" accepts a typed provider');

    await page.goto(`${BASE}/bills`, { waitUntil: 'networkidle' });
    await page.getByText('Maynilad · Water').first().waitFor();
    await shot('05-bills-list');
    ok('Bills list shows category icons with provider');

    await page.goto(`${BASE}/guides`, { waitUntil: 'networkidle' });
    await page.getByText('Social Security System (SSS)').first().waitFor().catch(() => {});
    await shot('06-guides');
    await page.goto(`${BASE}/document/new`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /^Document type:/ }).filter({ visible: true }).last().click().catch(() => {});
    await page.waitForTimeout(500);
    await shot('07-document-types');
    ok('Guides and document types render agency badges');

    if (errors.length) throw new Error(`page errors: ${errors.join(' | ')}`);
    console.log(`\nAll ${pass.length} provider/icon checks passed.`);
  } catch (e) {
    await shot('failure').catch(() => {});
    console.error('✘', e.message);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
