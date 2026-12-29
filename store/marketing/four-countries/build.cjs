/** "AdultingOS has reached 4 countries" thank-you pubmat (feed 1080×1350 + story 1080×1920). */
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
const A = { logo: svg('assets/branding/logo-symbol.svg'), adu: svg('assets/mascots/adu/adu-celebrating-wave.svg') };
const uri = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`;
const starPts = (cx, cy, r, inner = 0.42, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * inner : r; p.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`); } return p.join(' '); };
// Flags as simple SVGs, all 3:2-ish, drawn to fill a circle.
const SUN = (() => { let r = ''; for (let i = 0; i < 8; i++) r += `<rect x="-1.6" y="-13" width="3.2" height="7" fill="#FCD116" transform="rotate(${i * 45})"/>`; return `<g transform="translate(22,30)"><circle r="5.6" fill="#FCD116"/>${r}</g>`; })();
const PH = `<svg viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="30" fill="#0038A8"/><rect y="30" width="120" height="30" fill="#CE1126"/><polygon points="0,0 52,30 0,60" fill="#fff"/>${SUN}${[[6, 7], [6, 53], [44, 30]].map(([x, y]) => `<polygon points="${starPts(x, y, 3.6)}" fill="#FCD116"/>`).join('')}</svg>`;
const BE = `<svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="60" fill="#111"/><rect x="30" width="30" height="60" fill="#FDDA24"/><rect x="60" width="30" height="60" fill="#EF3340"/></svg>`;
const US = (() => {
  let s = '<svg viewBox="0 0 190 100" xmlns="http://www.w3.org/2000/svg">';
  for (let i = 0; i < 13; i++) s += `<rect y="${(i * 100 / 13).toFixed(3)}" width="190" height="${(100 / 13 + 0.05).toFixed(3)}" fill="${i % 2 ? '#fff' : '#B22234'}"/>`;
  s += '<rect width="76" height="53.85" fill="#3C3B6E"/>';
  for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) s += `<polygon points="${starPts(6.3 + c * 12.6 + (r % 2 ? 6.3 : 0), 3 + r * 5.98, 2.2)}" fill="#fff"/>`;
  return s + '</svg>';
})();
// Uganda: black/yellow/red ×2 with a white disc and a simplified grey crowned crane.
const UG = `<svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg">${['#000', '#FCDC04', '#D90000', '#000', '#FCDC04', '#D90000'].map((c, i) => `<rect y="${i * 10}" width="90" height="10.05" fill="${c}"/>`).join('')}
  <circle cx="45" cy="30" r="13" fill="#fff"/>
  <g transform="translate(45,30)"><path d="M-6 6 Q-7 -2 0 -3 Q5 -3 6 3 Q3 7 -6 6Z" fill="#9CA0A1"/><path d="M0 -3 Q-1 -8 2 -9" stroke="#000" stroke-width="1.6" fill="none"/><circle cx="2.2" cy="-9" r="1.4" fill="#000"/><circle cx="2" cy="-11.6" r="1.8" fill="#FCDC04"/><circle cx="3.6" cy="-8" r=".8" fill="#D90000"/><path d="M-1 6 L-2 11 M2 6 L3 11" stroke="#000" stroke-width="1"/></g></svg>`;

function confetti(H, n, seed, keepOut) {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const C = ['#C9F0DF', '#FFDCC8', '#E6E1F8', '#FFF1C2', '#DCEBFA'];
  const out = [];
  while (out.length < n) {
    const x = r() * 1080, y = r() * H, w = 10 + r() * 14, h = 18 + r() * 16, c = C[Math.floor(r() * 5)], rot = r() * 180, o = 0.5 + r() * 0.4;
    if (keepOut(x, y)) continue;
    out.push(`<i style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c};transform:rotate(${rot}deg);opacity:${o}"></i>`);
  }
  return out.join('');
}

function html(story) {
  const H = story ? 1920 : 1350;
  const k = story ? 1.18 : 1;
  const y = story
    ? { brand: 110, pill: 250, h1: 350, map: 650, stats: 1215, thanks: 1450, qr: 1745 }
    : { brand: 52, pill: 150, h1: 228, map: 430, stats: 878, thanks: 1060, qr: 1222 };
  const mapH = Math.round(400 * k);
  // Map geometry (relative to the map box at left 60, width 960).
  const ph = { x: 150, y: mapH / 2, r: Math.round(92 * k) };
  const dests = [
    { flag: BE, name: 'Belgium', when: 'since Dec 20', dy: -mapH * 0.36 },
    { flag: US, name: 'United States', when: 'since Dec 26', dy: 0 },
    { flag: UG, name: 'Uganda', when: 'newest · Dec 27', dy: mapH * 0.36, isNew: true },
  ].map((d) => ({ ...d, x: 560, y: mapH / 2 + d.dy, r: Math.round(58 * k) }));
  const keepOut = (x, yy) => (yy > y.pill - 20 && yy < y.map + mapH + 20) || (yy > y.stats - 30 && yy < H - 40 && x < (story ? 1040 : 760));
  const paths = dests.map((d, i) => {
    const x1 = 60 + ph.x + ph.r, y1 = ph.y, x2 = 60 + d.x - d.r - 8, y2 = d.y, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - 60 + i * 30;
    return `<path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" fill="none" stroke="#174B49" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/>
      <circle cx="${x2}" cy="${y2}" r="7" fill="#E2574C"/>`;
  }).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:${H}px;overflow:hidden;position:relative;font-family:Inter;color:#172B36;background:#FAF8F3}
.bg1{position:absolute;right:-220px;top:${y.map - 120}px;width:820px;height:820px;border-radius:50%;background:radial-gradient(circle,#DCEBFA,rgba(220,235,250,0) 66%)}
.bg2{position:absolute;left:-220px;top:${y.stats - 180}px;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,#C9F0DF,rgba(201,240,223,0) 68%)}
.conf i{position:absolute;border-radius:4px}
.abs{position:absolute}
.abs.brand{left:72px;top:${y.brand}px;display:flex;align-items:center;gap:16px}
.brand img{width:${story ? 76 : 62}px;height:${story ? 76 : 62}px}.brand b{font-family:PJS;font-weight:800;font-size:${story ? 42 : 36}px;color:#174B49}
.abs.pill{left:72px;top:${y.pill}px;font-family:PJS;font-weight:800;font-size:${story ? 32 : 26}px;letter-spacing:4px;color:#174B49;background:#FFF1C2;padding:13px 28px;border-radius:999px}
h1.abs{left:72px;top:${y.h1}px;width:936px;font-family:PJS;font-weight:800;font-size:${story ? 96 : 76}px;line-height:1.12;letter-spacing:-2px}
h1 span{color:#174B49;background:linear-gradient(transparent 60%,#FFDCC8 60%,#FFDCC8 92%,transparent 92%)}
.abs.map{left:60px;top:${y.map}px;width:960px;height:${mapH}px}
.fc{position:absolute;border-radius:50%;overflow:hidden;border:7px solid #fff;box-shadow:0 16px 32px rgba(23,43,54,.18);background:#fff}
.fc img{height:100%;width:auto;display:block;position:relative;left:50%;transform:translateX(-50%)}
.fc.ph img{left:0;transform:translateX(-8%)}
.lbl{position:absolute;transform:translateY(-50%)}
.lbl b{display:block;font-family:PJS;font-weight:800;font-size:${story ? 38 : 32}px;line-height:1.1}
.lbl span{display:inline-block;font-size:${story ? 24 : 21}px;font-weight:600;color:#5B6B73;margin-top:4px}
.lbl span.new{color:#fff;background:#E2574C;padding:4px 12px;border-radius:999px}
.home{position:absolute;text-align:center;width:260px;transform:translateX(-50%)}
.home b{display:block;font-family:PJS;font-weight:800;font-size:${story ? 36 : 30}px}
.home span{font-size:${story ? 24 : 20}px;color:#5B6B73;font-weight:600}
.abs.stats{left:72px;top:${y.stats}px;width:936px;display:flex;gap:16px}
.stat{flex:1;background:#fff;border:2px solid #E6E1D6;border-radius:26px;padding:${story ? '24px 20px' : '18px 18px'};box-shadow:0 10px 24px rgba(23,43,54,.06)}
.stat b{display:block;font-family:PJS;font-weight:800;font-size:${story ? 66 : 54}px;color:#174B49;line-height:1}
.stat span{display:flex;align-items:center;gap:8px;font-size:${story ? 24 : 20}px;font-weight:600;color:#3E5560;margin-top:10px;white-space:nowrap}
.stat span img{height:${story ? 22 : 18}px;border-radius:3px}
.abs.note{left:72px;top:${y.stats + (story ? 186 : 138)}px;width:936px;font-size:${story ? 22 : 18}px;color:#7A8A90}
.abs.thanks{left:72px;top:${y.thanks}px;width:936px}
.thanks b{display:block;font-family:PJS;font-weight:800;font-size:${story ? 74 : 58}px;line-height:1.05;letter-spacing:-1px}
.thanks p{font-size:${story ? 31 : 25}px;line-height:1.45;color:#2F4A57;font-weight:500;margin-top:12px}
.thanks em{font-style:normal;font-weight:600;color:#174B49}
.m{position:absolute;filter:drop-shadow(0 20px 18px rgba(23,43,54,.18))}
.abs.qr{left:72px;top:${y.qr}px;display:flex;align-items:center;gap:16px}
.qr .box{width:${story ? 150 : 104}px;height:${story ? 150 : 104}px;background:#fff;border-radius:18px;padding:10px;position:relative;box-shadow:0 12px 26px rgba(23,43,54,.14)}
.qr .box img{width:100%;height:100%;display:block}
.qr .box .c{position:absolute;left:50%;top:50%;width:30%;height:30%;transform:translate(-50%,-50%);background:#fff;border-radius:8px;padding:3px}
.qr .t{font-size:${story ? 24 : 19}px;font-weight:600;color:#3E5560;line-height:1.35}
.qr .t b{display:block;font-family:PJS;font-weight:800;color:#174B49;font-size:${story ? 28 : 22}px}
</style></head><body>
<div class="bg1"></div><div class="bg2"></div>
<div class="conf">${confetti(H, story ? 40 : 30, story ? 41 : 23, keepOut)}</div>
<div class="abs brand"><img src="${A.logo}"><b>AdultingOS</b></div>
<div class="abs pill">WE'RE GOING GLOBAL!</div>
<h1 class="abs">AdultingOS has now<br>reached <span>4 countries!</span></h1>
<div class="abs map">
  <svg width="960" height="${mapH}" style="position:absolute;left:0;top:0">${paths}</svg>
  <div class="fc ph" style="left:${ph.x - ph.r}px;top:${ph.y - ph.r - 20}px;width:${ph.r * 2}px;height:${ph.r * 2}px"><img src="${uri(PH)}"></div>
  <div class="home" style="left:${ph.x}px;top:${ph.y + ph.r - 6}px"><b>Philippines</b><span>home 💚</span></div>
  ${dests.map((d) => `<div class="fc" style="left:${d.x - d.r}px;top:${d.y - d.r}px;width:${d.r * 2}px;height:${d.r * 2}px"><img src="${uri(d.flag)}"></div>
  <div class="lbl" style="left:${d.x + d.r + 24}px;top:${d.y}px"><b>${d.name}</b><span class="${d.isNew ? 'new' : ''}">${d.when}</span></div>`).join('')}
</div>
<div class="abs stats">
  <div class="stat"><b>19</b><span>installs</span></div>
  <div class="stat"><b>16</b><span><img src="${uri(PH)}">Philippines</span></div>
  <div class="stat"><b>2</b><span><img src="${uri(US)}">United States</span></div>
  <div class="stat"><b>1</b><span><img src="${uri(UG)}">Uganda</span></div>
</div>
<div class="abs note">Installed audience, Google Play Console, Dec 27, 2026. Belgium: 2 installs on Dec 20.</div>
<div class="abs thanks"><b>Salamat, world! 🌏</b><p><em>Maraming salamat</em> sa lahat ng nag-download! And to our friends abroad: <em>thank you, dank je wel, merci</em> and <em>webale nnyo!</em> 💚</p></div>
<img class="m" src="${A.adu}" style="right:${story ? 50 : 50}px;top:${story ? 1690 : 1165}px;width:${story ? 210 : 175}px">
<div class="abs qr"><div class="box"><img src="${QR}"><div class="c"><img src="${A.logo}"></div></div><div class="t"><b>Get AdultingOS</b>Scan or search<br>“AdultingOS” on Google Play</div></div>
</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  for (const [story, name, H] of [[false, 'four-countries-1080x1350.png', 1350], [true, 'four-countries-story-1080x1920.png', 1920]]) {
    const page = await browser.newPage({ viewport: { width: 1080, height: H } });
    await page.setContent(html(story), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, name) });
    console.log(name);
  }
  await browser.close();
})();
