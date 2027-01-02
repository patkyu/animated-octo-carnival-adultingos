/** New Year 2027 "stronger adulting mindset" pubmat with monthly active users by country (feed 1080×1350 + story 1080×1920). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = process.env.REPO || path.resolve(__dirname, '../../..');
const FONT_DIR = process.env.FONT_DIR || path.join(ROOT, 'node_modules/@expo-google-fonts');
const OUT = process.argv[2] || __dirname;
const b64 = (p) => fs.readFileSync(path.isAbsolute(p) ? p : path.join(ROOT, p)).toString('base64');
const svg = (p) => `data:image/svg+xml;base64,${b64(p)}`;
const font = (pkg, f) => b64(path.join(FONT_DIR, pkg, f));
const FONTS = `@font-face{font-family:PJS;font-weight:800;src:url(data:font/ttf;base64,${font('plus-jakarta-sans', '800ExtraBold/PlusJakartaSans_800ExtraBold.ttf')})}
@font-face{font-family:Inter;font-weight:500;src:url(data:font/ttf;base64,${font('inter', '500Medium/Inter_500Medium.ttf')})}
@font-face{font-family:Inter;font-weight:600;src:url(data:font/ttf;base64,${font('inter', '600SemiBold/Inter_600SemiBold.ttf')})}`;
const QR = `data:image/svg+xml;base64,${fs.readFileSync(path.join(__dirname, 'qr.svg')).toString('base64')}`;
const A = { logo: svg('assets/branding/logo-symbol.svg'), logoDark: svg('assets/branding/logo-symbol-on-dark.svg'), adu: svg('assets/mascots/adu/adu-excited-wave.svg') };
const uri = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`;
const starPts = (cx, cy, r, inner = 0.42, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * inner : r; p.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`); } return p.join(' '); };

/* ---- simplified flag SVGs ---- */
const SUN = (() => { let r = ''; for (let i = 0; i < 8; i++) r += `<rect x="-1.6" y="-13" width="3.2" height="7" fill="#FCD116" transform="rotate(${i * 45})"/>`; return `<g transform="translate(22,30)"><circle r="5.6" fill="#FCD116"/>${r}</g>`; })();
const F = {
  PH: `<svg viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="30" fill="#0038A8"/><rect y="30" width="120" height="30" fill="#CE1126"/><polygon points="0,0 52,30 0,60" fill="#fff"/>${SUN}${[[6, 7], [6, 53], [44, 30]].map(([x, y]) => `<polygon points="${starPts(x, y, 3.6)}" fill="#FCD116"/>`).join('')}</svg>`,
  US: (() => { let s = '<svg viewBox="0 0 190 100" xmlns="http://www.w3.org/2000/svg">'; for (let i = 0; i < 13; i++) s += `<rect y="${(i * 100 / 13).toFixed(3)}" width="190" height="${(100 / 13 + 0.05).toFixed(3)}" fill="${i % 2 ? '#fff' : '#B22234'}"/>`; s += '<rect width="76" height="53.85" fill="#3C3B6E"/>'; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) s += `<polygon points="${starPts(6.3 + c * 12.6 + (r % 2 ? 6.3 : 0), 3 + r * 5.98, 2.2)}" fill="#fff"/>`; return s + '</svg>'; })(),
  BE: `<svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="60" fill="#111"/><rect x="30" width="30" height="60" fill="#FDDA24"/><rect x="60" width="30" height="60" fill="#EF3340"/></svg>`,
  KR: (() => {
    const tri = (cx, cy, rot, pattern) => `<g transform="translate(${cx},${cy}) rotate(${rot})">${pattern.map((broken, i) => broken
      ? `<rect x="-7" y="${-7 + i * 5}" width="6" height="3.2" fill="#000"/><rect x="1" y="${-7 + i * 5}" width="6" height="3.2" fill="#000"/>`
      : `<rect x="-7" y="${-7 + i * 5}" width="14" height="3.2" fill="#000"/>`).join('')}</g>`;
    return `<svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="60" fill="#fff"/>
      <g transform="translate(45,30) rotate(33.7)"><path d="M-15 0 A15 15 0 0 1 15 0 A7.5 7.5 0 0 1 0 0 A7.5 7.5 0 0 0 -15 0Z" fill="#CD2E3A"/><path d="M-15 0 A15 15 0 0 0 15 0 A7.5 7.5 0 0 0 0 0 A7.5 7.5 0 0 1 -15 0Z" fill="#0047A0"/></g>
      ${tri(17, 13, -56.3, [0, 0, 0])}${tri(73, 47, -56.3, [1, 1, 1])}${tri(73, 13, 56.3, [1, 0, 1])}${tri(17, 47, 56.3, [0, 1, 0])}</svg>`;
  })(),
  UG: `<svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg">${['#000', '#FCDC04', '#D90000', '#000', '#FCDC04', '#D90000'].map((c, i) => `<rect y="${i * 10}" width="90" height="10.05" fill="${c}"/>`).join('')}<circle cx="45" cy="30" r="13" fill="#fff"/><g transform="translate(45,30)"><path d="M-6 6 Q-7 -2 0 -3 Q5 -3 6 3 Q3 7 -6 6Z" fill="#9CA0A1"/><path d="M0 -3 Q-1 -8 2 -9" stroke="#000" stroke-width="1.6" fill="none"/><circle cx="2.2" cy="-9" r="1.4" fill="#000"/><circle cx="2" cy="-11.6" r="1.8" fill="#FCDC04"/><circle cx="3.6" cy="-8" r=".8" fill="#D90000"/></g></svg>`,
  IN: (() => { let sp = ''; for (let i = 0; i < 24; i++) sp += `<line x1="0" y1="0" x2="0" y2="-7.4" stroke="#06038D" stroke-width=".6" transform="rotate(${i * 15})"/>`; return `<svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="20" fill="#FF9933"/><rect y="20" width="90" height="20" fill="#fff"/><rect y="40" width="90" height="20" fill="#138808"/><g transform="translate(45,30)"><circle r="8" fill="none" stroke="#06038D" stroke-width="1.3"/>${sp}<circle r="1.6" fill="#06038D"/></g></svg>`; })(),
  KE: `<svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="60" fill="#fff"/><rect width="90" height="17" fill="#000"/><rect y="21" width="90" height="18" fill="#BB0000"/><rect y="43" width="90" height="17" fill="#006600"/>
    <g transform="translate(45,30)"><ellipse rx="8" ry="19" fill="#BB0000" stroke="#000" stroke-width="1.2"/><path d="M-8 -6 Q-3 0 -8 6 Z M8 -6 Q3 0 8 6 Z" fill="#000"/><ellipse rx="1.8" ry="9" fill="#fff"/><line x1="-12" y1="-22" x2="12" y2="22" stroke="#fff" stroke-width="1.4"/><line x1="12" y1="-22" x2="-12" y2="22" stroke="#fff" stroke-width="1.4"/></g></svg>`,
};
// Monthly active users by country, read from the Play Console chart the owner shared.
const MAU = [['PH', 'Philippines', 16], ['US', 'United States', 4], ['BE', 'Belgium', 2], ['KR', 'South Korea', 2], ['UG', 'Uganda', 2], ['IN', 'India', 1], ['KE', 'Kenya', 1]];
const TOTAL = MAU.reduce((n, r) => n + r[2], 0);

function fireworks(cx, cy, R, color, seed) {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  let out = '';
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.1, l1 = R * (0.35 + r() * 0.1), l2 = R * (0.8 + r() * 0.2);
    out += `<line x1="${cx + Math.cos(a) * l1}" y1="${cy + Math.sin(a) * l1}" x2="${cx + Math.cos(a) * l2}" y2="${cy + Math.sin(a) * l2}" stroke="${color}" stroke-width="${R * 0.045}" stroke-linecap="round"/>`;
    out += `<circle cx="${cx + Math.cos(a) * (l2 + R * 0.12)}" cy="${cy + Math.sin(a) * (l2 + R * 0.12)}" r="${R * 0.035}" fill="${color}"/>`;
  }
  return out;
}

function html(story) {
  const H = story ? 1920 : 1350;
  const y = story
    ? { brand: 110, pill: 250, h1: 345, goals: 760, countries: 1245, qr: 1750 }
    : { brand: 52, pill: 150, h1: 228, goals: 500, countries: 880, qr: 1218 };
  const sky = story
    ? fireworks(900, 240, 140, '#FFE28A', 3) + fireworks(700, 130, 70, '#C9F0DF', 5) + fireworks(1010, 520, 80, '#FFDCC8', 9) + fireworks(820, 1000, 110, '#FFE28A', 11)
    : fireworks(900, 180, 120, '#FFE28A', 3) + fireworks(720, 80, 60, '#C9F0DF', 5) + fireworks(1020, 390, 70, '#FFDCC8', 9) + fireworks(850, 640, 150, 'rgba(255,226,138,.55)', 11);
  const goals = [
    ['Pay every bill on time', 'lightning'],
    ['Renew IDs before they expire', 'doc'],
    ['Build my emergency fund', 'piggy'],
    ['Ask for help when I\'m stuck', 'chat'],
  ];
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:${H}px;overflow:hidden;position:relative;font-family:Inter;color:#FAF8F3;
  background:radial-gradient(circle at 85% 12%,#2A6B67 0,rgba(42,107,103,0) 42%),radial-gradient(circle at 0% 80%,#1D5552 0,rgba(29,85,82,0) 45%),linear-gradient(180deg,#0F3533,#174B49 60%,#123F3D)}
.sky{position:absolute;left:0;top:0}
.big{position:absolute;right:${story ? -20 : -30}px;top:${story ? 560 : 330}px;font-family:PJS;font-weight:800;font-size:${story ? 330 : 270}px;letter-spacing:-12px;color:transparent;-webkit-text-stroke:3px rgba(201,240,223,.22);line-height:1}
.abs{position:absolute}
.abs.brand{left:72px;top:${y.brand}px;display:flex;align-items:center;gap:16px}
.brand img{width:${story ? 76 : 62}px;height:${story ? 76 : 62}px}.brand b{font-family:PJS;font-weight:800;font-size:${story ? 42 : 36}px}
.abs.pill{left:72px;top:${y.pill}px;font-family:PJS;font-weight:800;font-size:${story ? 32 : 26}px;letter-spacing:4px;color:#123F3D;background:#FFE28A;padding:13px 28px;border-radius:999px}
h1.abs{left:72px;top:${y.h1}px;width:${story ? 936 : 700}px;font-family:PJS;font-weight:800;font-size:${story ? 104 : 80}px;line-height:1.05;letter-spacing:-2px}
h1 em{font-style:normal;color:#C9F0DF}
.abs.goals{left:72px;top:${y.goals}px;width:${story ? 620 : 560}px;background:#FAF8F3;color:#172B36;border-radius:34px;padding:${story ? '34px 36px' : '26px 30px'};box-shadow:0 30px 60px rgba(0,0,0,.35);transform:rotate(-1.5deg)}
.goals h3{font-family:PJS;font-weight:800;font-size:${story ? 38 : 31}px;color:#174B49;margin-bottom:${story ? 18 : 12}px}
.g{display:flex;align-items:center;gap:16px;padding:${story ? 13 : 9}px 0;border-top:2px dashed #E6E1D6;font-size:${story ? 31 : 25}px;font-weight:600}
.g:first-of-type{border-top:0}
.g i{flex:none;width:${story ? 44 : 38}px;height:${story ? 44 : 38}px;border-radius:12px;background:#174B49;display:grid;place-items:center}
.g i svg{width:60%;height:60%}
.m{position:absolute;filter:drop-shadow(0 24px 22px rgba(0,0,0,.35))}
.abs.countries{left:72px;top:${y.countries}px;width:936px}
.countries h3{font-family:PJS;font-weight:800;font-size:${story ? 44 : 36}px;line-height:1.15}
.countries h3 em{font-style:normal;color:#FFE28A}
.countries p{font-size:${story ? 27 : 22}px;color:#BFE3D7;font-weight:500;margin-top:6px}
.chips{display:flex;flex-wrap:wrap;gap:${story ? 14 : 12}px;margin-top:${story ? 24 : 18}px}
.chip{display:flex;align-items:center;gap:12px;background:rgba(250,248,243,.97);color:#172B36;border-radius:999px;padding:${story ? '12px 22px 12px 12px' : '9px 18px 9px 9px'};box-shadow:0 10px 22px rgba(0,0,0,.2)}
.chip .f{width:${story ? 50 : 42}px;height:${story ? 50 : 42}px;border-radius:50%;overflow:hidden;border:2px solid #E6E1D6;flex:none}
.chip .f img{height:100%;width:auto;position:relative;left:50%;transform:translateX(-50%)}
.chip .f.ph img{left:0;transform:translateX(-8%)}
.chip b{font-family:PJS;font-weight:800;font-size:${story ? 32 : 27}px;color:#174B49}
.chip span{font-size:${story ? 26 : 22}px;font-weight:600}
.abs.note{left:72px;font-size:${story ? 22 : 18}px;color:#8FB9AD}
.abs.qr{left:72px;top:${y.qr}px;display:flex;align-items:center;gap:16px}
.qr .box{width:${story ? 140 : 100}px;height:${story ? 140 : 100}px;background:#fff;border-radius:18px;padding:9px;position:relative;box-shadow:0 12px 26px rgba(0,0,0,.3)}
.qr .box img{width:100%;height:100%;display:block}
.qr .box .c{position:absolute;left:50%;top:50%;width:30%;height:30%;transform:translate(-50%,-50%);background:#fff;border-radius:8px;padding:3px}
.qr .t{font-size:${story ? 24 : 19}px;font-weight:600;color:#BFE3D7;line-height:1.35}
.qr .t b{display:block;font-family:PJS;font-weight:800;color:#FAF8F3;font-size:${story ? 28 : 22}px}
.tag{position:absolute;right:72px;top:${y.qr + (story ? 56 : 38)}px;font-family:PJS;font-weight:800;font-size:${story ? 28 : 23}px;color:#C9F0DF;text-align:right;line-height:1.25}
</style></head><body>
<svg class="sky" width="1080" height="${H}">${sky}</svg>
<div class="big">2027</div>
<div class="abs brand"><img src="${A.logoDark}"><b>AdultingOS</b></div>
<div class="abs pill">HAPPY NEW YEAR 2027!</div>
<h1 class="abs">New year, <em>stronger</em> adulting mindset.</h1>
<div class="abs goals"><h3>My 2027 adulting goals</h3>
${goals.map(([t, k]) => `<div class="g"><i>${{
    lightning: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#FFE28A"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M6 2h8l5 5v15H6z" fill="#C9F0DF"/><path d="M9 13l2 2 4-4" stroke="#174B49" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
    piggy: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="13" rx="8" ry="6" fill="#FFDCC8"/><circle cx="12" cy="5" r="2.6" fill="#FFE28A"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v10H9l-5 4z" fill="#E6E1F8"/></svg>',
  }[k]}</i>${t}<svg viewBox="0 0 24 24" style="margin-left:auto;width:${story ? 34 : 28}px;height:${story ? 34 : 28}px;flex:none"><circle cx="12" cy="12" r="11" fill="#C9F0DF"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#174B49" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`).join('')}
</div>
<img class="m" src="${A.adu}" style="right:${story ? 50 : 40}px;top:${story ? 830 : 520}px;width:${story ? 330 : 320}px">
<div class="abs countries"><h3>Starting 2027 with you in <em>${MAU.length} countries</em> 🌏</h3><p>${TOTAL} monthly active users and counting. Salamat, everyone!</p>
  <div class="chips">${MAU.map(([c, name, n]) => `<div class="chip"><div class="f ${c === 'PH' ? 'ph' : ''}"><img src="${uri(F[c])}"></div><b>${n}</b><span>${name}</span></div>`).join('')}</div>
</div>
<div class="abs note" style="top:${y.countries + (story ? 330 : 245)}px">Monthly active users by country, Google Play Console, early January 2027.</div>
<div class="abs qr"><div class="box"><img src="${QR}"><div class="c"><img src="${A.logo}"></div></div><div class="t"><b>Get AdultingOS</b>Scan or search<br>“AdultingOS” on Google Play</div></div>
<div class="tag">Life is complicated.<br>Adulting shouldn't be.</div>
</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  for (const [story, name, H] of [[false, 'new-year-2027-1080x1350.png', 1350], [true, 'new-year-2027-story-1080x1920.png', 1920]]) {
    const page = await browser.newPage({ viewport: { width: 1080, height: H } });
    await page.setContent(html(story), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, name) });
    console.log(name);
  }
  await browser.close();
})();
