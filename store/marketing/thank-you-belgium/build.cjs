/** "We didn't expect to reach Belgium" thank-you pubmat (feed 1080×1350 + story 1080×1920). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = '/home/user/adultingos';
const OUT = process.argv[2] || __dirname;
const b64 = (p) => fs.readFileSync(path.isAbsolute(p) ? p : path.join(ROOT, p)).toString('base64');
const svg = (p) => `data:image/svg+xml;base64,${b64(p)}`;
const font = (pkg, f) => b64(`node_modules/@expo-google-fonts/${pkg}/${f}`);
const FONTS = `@font-face{font-family:PJS;font-weight:800;src:url(data:font/ttf;base64,${font('plus-jakarta-sans', '800ExtraBold/PlusJakartaSans_800ExtraBold.ttf')})}
@font-face{font-family:Inter;font-weight:500;src:url(data:font/ttf;base64,${font('inter', '500Medium/Inter_500Medium.ttf')})}
@font-face{font-family:Inter;font-weight:600;src:url(data:font/ttf;base64,${font('inter', '600SemiBold/Inter_600SemiBold.ttf')})}`;
const QR = `data:image/svg+xml;base64,${fs.readFileSync(path.join(__dirname, 'qr.svg')).toString('base64')}`;
const A = {
  logo: svg('assets/branding/logo-symbol.svg'),
  adu: svg('assets/mascots/adu/adu-celebrating-wave.svg'),
  doki: svg('assets/mascots/doki/doki-excited-wave.svg'),
  sunny: svg('assets/mascots/sunny/sunny-happy-wave.svg'),
};
// Flags drawn as simple SVG (no emoji font needed).
const STAR = (cx, cy, r) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; p.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`); } return `<polygon points="${p.join(' ')}" fill="#FCD116"/>`; };
const SUN = (() => { let rays = ''; for (let i = 0; i < 8; i++) rays += `<rect x="-1.6" y="-13" width="3.2" height="7" fill="#FCD116" transform="rotate(${i * 45})"/>`; return `<g transform="translate(22,30)"><circle r="5.6" fill="#FCD116"/>${rays}</g>`; })();
const PH = `<svg viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="30" fill="#0038A8"/><rect y="30" width="120" height="30" fill="#CE1126"/><polygon points="0,0 52,30 0,60" fill="#fff"/>${SUN}${STAR(6, 7, 3.6)}${STAR(6, 53, 3.6)}${STAR(44, 30, 3.6)}</svg>`;
const BE = `<svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="60" fill="#111"/><rect x="30" width="30" height="60" fill="#FDDA24"/><rect x="60" width="30" height="60" fill="#EF3340"/></svg>`;
const uri = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`;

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
  const y = story
    ? { brand: 110, pill: 250, h1: 350, route: 770, stats: 1190, thanks: 1450, foot: 1760 }
    : { brand: 52, pill: 150, h1: 228, route: 500, stats: 790, thanks: 985, foot: 1270 };
  const keepOut = (x, yy) => (yy > y.pill - 20 && yy < y.route + 260 && x < 900) || (yy > y.stats - 30 && yy < H - 60);
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:${H}px;overflow:hidden;position:relative;font-family:Inter;color:#172B36;background:#FAF8F3}
.bg1{position:absolute;right:-200px;top:${y.route - 260}px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,#E6E1F8,rgba(230,225,248,0) 68%)}
.bg2{position:absolute;left:-220px;top:${y.stats - 200}px;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,#C9F0DF,rgba(201,240,223,0) 68%)}
.conf i{position:absolute;border-radius:4px}
.abs{position:absolute;left:0;width:1080px}
.abs.brand{left:72px;width:auto;display:flex;align-items:center;gap:16px}
.brand img{width:${story ? 76 : 62}px;height:${story ? 76 : 62}px}.brand b{font-family:PJS;font-weight:800;font-size:${story ? 42 : 36}px;color:#174B49}
.abs.pill{left:72px;width:auto;font-family:PJS;font-weight:800;font-size:${story ? 32 : 26}px;letter-spacing:4px;color:#174B49;background:#FFF1C2;padding:13px 28px;border-radius:999px}
h1.abs{left:72px;width:${story ? 936 : 936}px;font-family:PJS;font-weight:800;font-size:${story ? 104 : 76}px;line-height:1.03;letter-spacing:-2px;color:#172B36}
h1 span{color:#174B49;background:linear-gradient(transparent 62%,#FFDCC8 62%,#FFDCC8 92%,transparent 92%)}
.abs.route{left:60px;width:960px;height:${story ? 300 : 260}px}
.flag{position:absolute;top:${story ? 40 : 30}px;display:flex;flex-direction:column;align-items:center;gap:12px}
.flag .f{width:${story ? 190 : 146}px;height:${story ? 190 : 146}px;border-radius:50%;overflow:hidden;border:8px solid #fff;box-shadow:0 20px 40px rgba(23,43,54,.18);background:#fff}
.flag .f img{height:100%;width:auto;display:block;transform:translateX(${story ? -12 : -10}px)}
.flag b{font-family:PJS;font-weight:800;font-size:${story ? 38 : 32}px}
.flag span{font-size:${story ? 26 : 22}px;color:#5B6B73;font-weight:500;margin-top:-8px}
.km{position:absolute;left:50%;top:${story ? 0 : -6}px;transform:translateX(-50%);background:#174B49;color:#fff;font-family:PJS;font-weight:800;font-size:${story ? 30 : 25}px;padding:10px 22px;border-radius:999px;white-space:nowrap}
.abs.stats{left:72px;width:936px;display:flex;gap:20px}
.stat{flex:1;background:#fff;border:2px solid #E6E1D6;border-radius:30px;padding:${story ? '26px 24px' : '20px 22px'};box-shadow:0 10px 24px rgba(23,43,54,.06)}
.stat b{display:block;font-family:PJS;font-weight:800;font-size:${story ? 72 : 58}px;color:#174B49;line-height:1}
.stat span{display:flex;align-items:center;gap:10px;font-size:${story ? 27 : 23}px;font-weight:600;color:#3E5560;margin-top:10px}
.stat span img{height:${story ? 24 : 20}px;border-radius:3px}
.abs.note{left:72px;width:936px;font-size:${story ? 22 : 19}px;color:#7A8A90;margin-top:0}
.abs.thanks{left:72px;width:${story ? 936 : 640}px}
.thanks b{display:block;font-family:PJS;font-weight:800;font-size:${story ? 76 : 60}px;line-height:1.05;color:#172B36;letter-spacing:-1px}
.thanks p{font-size:${story ? 33 : 27}px;line-height:1.45;color:#2F4A57;font-weight:500;margin-top:14px}
.thanks em{font-style:normal;font-weight:600;color:#174B49}
.m{position:absolute;filter:drop-shadow(0 20px 18px rgba(23,43,54,.18))}
.qr{position:absolute;display:flex;align-items:center;gap:14px}
.qr .box{width:${story ? 150 : 112}px;height:${story ? 150 : 112}px;background:#fff;border-radius:20px;padding:12px;box-shadow:0 12px 26px rgba(23,43,54,.14);position:relative}
.qr .box img{width:100%;height:100%;display:block}
.qr .box .c{position:absolute;left:50%;top:50%;width:30%;height:30%;transform:translate(-50%,-50%);background:#fff;border-radius:8px;padding:3px}
.qr .t{font-size:${story ? 24 : 20}px;font-weight:600;color:#3E5560;line-height:1.35}
.qr .t b{display:block;font-family:PJS;font-weight:800;color:#174B49;font-size:${story ? 28 : 23}px}
</style></head><body>
<div class="bg1"></div><div class="bg2"></div>
<div class="conf">${confetti(H, story ? 40 : 30, story ? 21 : 13, keepOut)}</div>
<div class="abs brand" style="top:${y.brand}px"><img src="${A.logo}"><b>AdultingOS</b></div>
<div class="abs pill" style="top:${y.pill}px">PLOT TWIST!</div>
<h1 class="abs" style="top:${y.h1}px">We didn't expect AdultingOS to reach <span>Belgium!</span></h1>
<div class="abs route" style="top:${y.route}px">
  <svg width="960" height="${story ? 300 : 260}" style="position:absolute;left:0;top:0">
    <path d="M ${story ? 190 : 170} ${story ? 140 : 115} Q 480 ${story ? -40 : -50} ${story ? 770 : 790} ${story ? 140 : 115}" fill="none" stroke="#174B49" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/>
    <g transform="translate(${story ? 700 : 715},${story ? 100 : 72}) rotate(26)"><path d="M-26 0 L26 0 M26 0 L6 -14 M26 0 L6 14" stroke="#E2574C" stroke-width="0"/><polygon points="30,0 -22,-18 -12,0 -22,18" fill="#E2574C"/><polygon points="-12,0 -22,18 -4,6" fill="#B63F37"/></g>
  </svg>
  <div class="km">~10,500 km away</div>
  <div class="flag" style="left:${story ? 20 : 20}px"><div class="f"><img src="${uri(PH)}"></div><b>Philippines</b><span>where it started</span></div>
  <div class="flag" style="right:${story ? 20 : 20}px"><div class="f"><img src="${uri(BE)}" style="transform:none;width:100%;height:100%;object-fit:cover"></div><b>Belgium</b><span>hello there!</span></div>
</div>
<div class="abs stats" style="top:${y.stats}px">
  <div class="stat"><b>14</b><span>installs</span></div>
  <div class="stat"><b>12</b><span><img src="${uri(PH)}">Philippines</span></div>
  <div class="stat"><b>2</b><span><img src="${uri(BE)}">Belgium</span></div>
</div>
<div class="abs note" style="top:${y.stats + (story ? 200 : 146)}px">Installed audience, Google Play Console, Dec 20, 2026</div>
<div class="abs thanks" style="top:${y.thanks}px"><b>Thank you!</b><p><em>Maraming salamat</em> sa lahat ng nag-download, and <em>dank je wel, merci</em> to our first friends in Belgium! 💚</p></div>
${story
  ? `<img class="m" src="${A.adu}" style="right:50px;top:${y.thanks + 210}px;width:250px">`
  : `<img class="m" src="${A.adu}" style="right:40px;top:${y.thanks + 20}px;width:270px">`}
<div class="qr" style="left:72px;top:${story ? y.foot - 40 : y.thanks + 208}px"><div class="box"><img src="${QR}"><div class="c"><img src="${A.logo}"></div></div><div class="t"><b>Get AdultingOS</b>Scan or search<br>“AdultingOS” on Google Play</div></div>
</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  for (const [story, name, H] of [[false, 'thank-you-belgium-1080x1350.png', 1350], [true, 'thank-you-belgium-story-1080x1920.png', 1920]]) {
    const page = await browser.newPage({ viewport: { width: 1080, height: H } });
    await page.setContent(html(story), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, name) });
    console.log(name);
  }
  await browser.close();
})();
