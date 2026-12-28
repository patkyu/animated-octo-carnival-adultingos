/** Christmas "AdultingOS reached the United States" thank-you pubmat (feed 1080×1350 + story 1080×1920). */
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
const A = { logo: svg('assets/branding/logo-symbol.svg'), logoDark: svg('assets/branding/logo-symbol-on-dark.svg'), adu: svg('assets/mascots/adu/adu-celebrating-wave.svg') };
const uri = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`;
const starPts = (cx, cy, r, inner = 0.42, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * inner : r; p.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`); } return p.join(' '); };
// Flags as simple SVG.
const SUN = (() => { let r = ''; for (let i = 0; i < 8; i++) r += `<rect x="-1.6" y="-13" width="3.2" height="7" fill="#FCD116" transform="rotate(${i * 45})"/>`; return `<g transform="translate(22,30)"><circle r="5.6" fill="#FCD116"/>${r}</g>`; })();
const PH = `<svg viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="30" fill="#0038A8"/><rect y="30" width="120" height="30" fill="#CE1126"/><polygon points="0,0 52,30 0,60" fill="#fff"/>${SUN}${[[6, 7], [6, 53], [44, 30]].map(([x, y]) => `<polygon points="${starPts(x, y, 3.6)}" fill="#FCD116"/>`).join('')}</svg>`;
const US = (() => {
  let s = '<svg viewBox="0 0 190 100" xmlns="http://www.w3.org/2000/svg">';
  for (let i = 0; i < 13; i++) s += `<rect y="${(i * 100 / 13).toFixed(3)}" width="190" height="${(100 / 13 + 0.05).toFixed(3)}" fill="${i % 2 ? '#fff' : '#B22234'}"/>`;
  s += '<rect width="76" height="53.85" fill="#3C3B6E"/>';
  for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) s += `<polygon points="${starPts(6.3 + c * 12.6 + (r % 2 ? 6.3 : 0), 3 + r * 5.98, 2.2)}" fill="#fff"/>`;
  return s + '</svg>';
})();
// Parol (Filipino Christmas star lantern).
const PAROL = (c1, c2) => `<svg viewBox="0 0 120 190" xmlns="http://www.w3.org/2000/svg">
  <line x1="60" y1="0" x2="60" y2="16" stroke="#E8D9A8" stroke-width="3"/>
  <circle cx="60" cy="70" r="58" fill="${c1}" opacity=".18"/>
  <polygon points="${starPts(60, 70, 54, 0.45)}" fill="${c1}"/>
  <polygon points="${starPts(60, 72, 30, 0.45)}" fill="${c2}"/>
  <circle cx="60" cy="72" r="8" fill="#FFF6D6"/>
  <path d="M44 112 Q40 150 34 178 M60 116 Q60 152 60 186 M76 112 Q80 150 86 178" stroke="${c1}" stroke-width="5" fill="none" stroke-linecap="round"/>
</svg>`;

function decor(H, n, seed, keepOut) {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const out = [];
  while (out.length < n) {
    const x = r() * 1080, y = r() * H, size = 6 + r() * 14, o = 0.25 + r() * 0.5, kind = r();
    if (keepOut(x, y)) continue;
    out.push(kind < 0.7
      ? `<i style="left:${x}px;top:${y}px;width:${size}px;height:${size}px;opacity:${o}"></i>`
      : `<b style="left:${x}px;top:${y}px;font-size:${size * 2.2}px;opacity:${o}">✦</b>`);
  }
  return out.join('');
}

function html(story) {
  const H = story ? 1920 : 1350;
  const y = story
    ? { brand: 110, pill: 250, h1: 350, route: 790, stats: 1200, thanks: 1450, qr: 1745 }
    : { brand: 52, pill: 150, h1: 228, route: 500, stats: 790, thanks: 985, qr: 1192 };
  const keepOut = (x, yy) => (yy > y.pill - 20 && yy < y.route + 280 && x < 940) || (yy > y.stats - 30 && yy < H - 40 && x < (story ? 1040 : 760));
  const fl = story ? 190 : 146;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:${H}px;overflow:hidden;position:relative;font-family:Inter;color:#FAF8F3;
  background:radial-gradient(circle at 80% ${story ? 45 : 40}%,#24605D 0,rgba(36,96,93,0) 50%),radial-gradient(circle at 0% 100%,#1F5654 0,rgba(31,86,84,0) 45%),#123F3D}
.dec i{position:absolute;border-radius:50%;background:#FFFFFF}
.dec b{position:absolute;color:#FFE28A;font-weight:400;line-height:1}
.parol{position:absolute;filter:drop-shadow(0 0 24px rgba(255,210,74,.45))}
.abs{position:absolute}
.abs.brand{left:72px;top:${y.brand}px;display:flex;align-items:center;gap:16px}
.brand img{width:${story ? 76 : 62}px;height:${story ? 76 : 62}px}.brand b{font-family:PJS;font-weight:800;font-size:${story ? 42 : 36}px}
.abs.pill{left:72px;top:${y.pill}px;font-family:PJS;font-weight:800;font-size:${story ? 32 : 26}px;letter-spacing:4px;color:#fff;background:#D9463C;padding:13px 28px;border-radius:999px;box-shadow:0 10px 24px rgba(0,0,0,.25)}
h1.abs{left:72px;top:${y.h1}px;width:${story ? 936 : 860}px;font-family:PJS;font-weight:800;font-size:${story ? 102 : 76}px;line-height:1.16;letter-spacing:-2px}
h1 span{color:#123F3D;background:linear-gradient(transparent 14%,#C9F0DF 14%,#C9F0DF 97%,transparent 97%);padding:0 12px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.abs.route{left:60px;top:${y.route}px;width:960px;height:${story ? 300 : 260}px}
.flag{position:absolute;top:${story ? 40 : 30}px;display:flex;flex-direction:column;align-items:center;gap:12px}
.flag .f{width:${fl}px;height:${fl}px;border-radius:50%;overflow:hidden;border:8px solid #FAF8F3;box-shadow:0 20px 40px rgba(0,0,0,.35);background:#fff}
.flag .f img{height:100%;width:auto;display:block}
.flag b{font-family:PJS;font-weight:800;font-size:${story ? 38 : 32}px}
.flag span{font-size:${story ? 26 : 22}px;color:#BFE3D7;font-weight:500;margin-top:-8px}
.km{position:absolute;left:50%;top:${story ? 0 : -6}px;transform:translateX(-50%);background:#FFE28A;color:#123F3D;font-family:PJS;font-weight:800;font-size:${story ? 30 : 25}px;padding:10px 22px;border-radius:999px;white-space:nowrap}
.abs.stats{left:72px;top:${y.stats}px;width:936px;display:flex;gap:20px}
.stat{flex:1;background:rgba(250,248,243,.97);border-radius:30px;padding:${story ? '26px 24px' : '20px 22px'};box-shadow:0 14px 30px rgba(0,0,0,.25)}
.stat b{display:block;font-family:PJS;font-weight:800;font-size:${story ? 72 : 58}px;color:#174B49;line-height:1}
.stat span{display:flex;align-items:center;gap:10px;font-size:${story ? 27 : 23}px;font-weight:600;color:#3E5560;margin-top:10px}
.stat span img{height:${story ? 24 : 20}px;border-radius:3px}
.abs.note{left:72px;top:${y.stats + (story ? 200 : 146)}px;font-size:${story ? 22 : 19}px;color:#9CC4B8}
.abs.thanks{left:72px;top:${y.thanks}px;width:${story ? 936 : 660}px}
.thanks b{display:block;font-family:PJS;font-weight:800;font-size:${story ? 72 : 56}px;line-height:1.05;letter-spacing:-1px}
.thanks b em{font-style:normal;color:#FFE28A}
.thanks p{font-size:${story ? 32 : 26}px;line-height:1.45;color:#D8EEE6;font-weight:500;margin-top:14px}
.thanks p strong{color:#C9F0DF;font-weight:600}
.m{position:absolute;filter:drop-shadow(0 20px 18px rgba(0,0,0,.35))}
.abs.qr{left:72px;top:${y.qr}px;display:flex;align-items:center;gap:16px}
.qr .box{width:${story ? 150 : 112}px;height:${story ? 150 : 112}px;background:#fff;border-radius:20px;padding:11px;position:relative;box-shadow:0 12px 26px rgba(0,0,0,.3)}
.qr .box img{width:100%;height:100%;display:block}
.qr .box .c{position:absolute;left:50%;top:50%;width:30%;height:30%;transform:translate(-50%,-50%);background:#fff;border-radius:8px;padding:3px}
.qr .t{font-size:${story ? 24 : 20}px;font-weight:600;color:#BFE3D7;line-height:1.35}
.qr .t b{display:block;font-family:PJS;font-weight:800;color:#FAF8F3;font-size:${story ? 28 : 23}px}
</style></head><body>
<div class="dec">${decor(H, story ? 70 : 55, story ? 31 : 17, keepOut)}</div>
<img class="parol" src="${uri(PAROL('#FFD24A', '#D9463C'))}" style="right:${story ? 60 : 50}px;top:${story ? 40 : 10}px;width:${story ? 150 : 120}px">
<img class="parol" src="${uri(PAROL('#C9F0DF', '#2F7D79'))}" style="right:${story ? 240 : 200}px;top:${story ? 10 : -20}px;width:${story ? 110 : 88}px">
<img class="parol" src="${uri(PAROL('#FFDCC8', '#D9463C'))}" style="right:${story ? 380 : 320}px;top:${story ? 30 : 0}px;width:${story ? 90 : 72}px">
<div class="abs brand"><img src="${A.logoDark}"><b>AdultingOS</b></div>
<div class="abs pill">MERRY CHRISTMAS!</div>
<h1 class="abs">AdultingOS just landed in the <span>United States!</span></h1>
<div class="abs route">
  <svg width="960" height="${story ? 300 : 260}" style="position:absolute;left:0;top:0">
    <path d="M ${story ? 190 : 170} ${story ? 140 : 115} Q 480 ${story ? -40 : -50} ${story ? 770 : 790} ${story ? 140 : 115}" fill="none" stroke="#FFE28A" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/>
    <g transform="translate(${story ? 700 : 715},${story ? 100 : 72}) rotate(26)"><polygon points="30,0 -22,-18 -12,0 -22,18" fill="#FAF8F3"/><polygon points="-12,0 -22,18 -4,6" fill="#BFE3D7"/></g>
  </svg>
  <div class="km">across the Pacific</div>
  <div class="flag" style="left:20px"><div class="f"><img src="${uri(PH)}" style="transform:translateX(${story ? -12 : -10}px)"></div><b>Philippines</b><span>where it started</span></div>
  <div class="flag" style="right:20px"><div class="f"><img src="${uri(US)}" style="transform:translateX(-${Math.round(fl * 0.05)}px)"></div><b>United States</b><span>hello, America!</span></div>
</div>
<div class="abs stats">
  <div class="stat"><b>17</b><span>installs</span></div>
  <div class="stat"><b>15</b><span><img src="${uri(PH)}">Philippines</span></div>
  <div class="stat"><b>2</b><span><img src="${uri(US)}">United States</span></div>
</div>
<div class="abs note">Installed audience, Google Play Console, Dec 26, 2026</div>
<div class="abs thanks"><b>Best <em>Christmas gift</em> ever!</b><p><strong>Maraming salamat</strong> sa lahat ng nag-download, and <strong>thank you</strong> to our first friends in the US! Merry Christmas from AdultingOS. 🎄</p></div>
<img class="m" src="${A.adu}" style="right:${story ? 50 : 40}px;top:${y.thanks + (story ? 250 : 30)}px;width:${story ? 220 : 260}px">
<div class="abs qr"><div class="box"><img src="${QR}"><div class="c"><img src="${A.logo}"></div></div><div class="t"><b>Get AdultingOS</b>Scan or search<br>“AdultingOS” on Google Play</div></div>
</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  for (const [story, name, H] of [[false, 'thank-you-usa-christmas-1080x1350.png', 1350], [true, 'thank-you-usa-christmas-story-1080x1920.png', 1920]]) {
    const page = await browser.newPage({ viewport: { width: 1080, height: H } });
    await page.setContent(html(story), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, name) });
    console.log(name);
  }
  await browser.close();
})();
