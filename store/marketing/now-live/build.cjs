/** "Now live on Google Play" pubmat: feed 1080×1350 and story 1080×1920, with a QR code to the Play listing. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = '/home/user/adultingos';
const OUT = process.argv[2] || __dirname;
const URL = 'https://play.google.com/store/apps/details?id=com.adultingos.app';
const b64 = (p) => fs.readFileSync(path.isAbsolute(p) ? p : path.join(ROOT, p)).toString('base64');
const svg = (p) => `data:image/svg+xml;base64,${b64(p)}`;
const font = (pkg, f) => b64(`node_modules/@expo-google-fonts/${pkg}/${f}`);
const FONTS = `@font-face{font-family:PJS;font-weight:800;src:url(data:font/ttf;base64,${font('plus-jakarta-sans', '800ExtraBold/PlusJakartaSans_800ExtraBold.ttf')})}
@font-face{font-family:Inter;font-weight:500;src:url(data:font/ttf;base64,${font('inter', '500Medium/Inter_500Medium.ttf')})}
@font-face{font-family:Inter;font-weight:600;src:url(data:font/ttf;base64,${font('inter', '600SemiBold/Inter_600SemiBold.ttf')})}`;
const QR = `data:image/svg+xml;base64,${Buffer.from(fs.readFileSync(path.join(__dirname, 'qr.svg'))).toString('base64')}`;
const SCREEN = `data:image/png;base64,${b64(path.join(__dirname, 'home.png'))}`;
const A = {
  logo: svg('assets/branding/logo-symbol-on-dark.svg'), logoQ: svg('assets/branding/logo-symbol.svg'),
  adu: svg('assets/mascots/adu/adu-celebrating-wave.svg'), piso: svg('assets/mascots/piso/piso-celebrating-idle.svg'),
  doki: svg('assets/mascots/doki/doki-excited-wave.svg'),
};

function confetti(H, n, seed) {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const C = ['#C9F0DF', '#FFDCC8', '#E6E1F8', '#FFF1C2', '#DCEBFA'];
  return Array.from({ length: n }, () => {
    let x = r() * 1080, y = r() * H * 0.55; if (x < 700 && y > 40) x = 700 + r() * 380; const w = 10 + r() * 14, h = 18 + r() * 16;
    return `<i style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${C[Math.floor(r() * 5)]};transform:rotate(${r() * 180}deg);opacity:${0.55 + r() * 0.4}"></i>`;
  }).join('');
}

function html(story) {
  const H = story ? 1920 : 1350;
  const L = story
    ? { top: 110, tag: 250, h1: 112, sub: 38, phoneTop: 980, phoneW: 380, phoneR: 64, qrTop: 1010, qr: 330 }
    : { top: 64, tag: 190, h1: 84, sub: 31, phoneTop: 330, phoneW: 380, phoneR: 54, qrTop: 960, qr: 250 };
  const phoneH = L.phoneW * 2;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:${H}px;overflow:hidden;position:relative;font-family:Inter;color:#FAF8F3;
  background:radial-gradient(circle at 85% 30%,#2F7D79 0,rgba(47,125,121,0) 45%),radial-gradient(circle at 10% 95%,#1F5E5B 0,rgba(31,94,91,0) 40%),#174B49}
.conf i{position:absolute;border-radius:4px}
.glow{position:absolute;right:-140px;top:${L.phoneTop - 120}px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(201,240,223,.35),rgba(201,240,223,0) 65%)}
.brand{position:absolute;left:72px;top:${L.top}px;display:flex;align-items:center;gap:18px}
.brand img{width:${story ? 84 : 68}px;height:${story ? 84 : 68}px}.brand b{font-family:PJS;font-weight:800;font-size:${story ? 46 : 38}px}
.copy{position:absolute;left:72px;top:${L.tag}px;width:${story ? 936 : 600}px}
.tag{display:inline-flex;align-items:center;gap:12px;background:#FFF1C2;color:#174B49;font-family:PJS;font-weight:800;font-size:${story ? 34 : 28}px;letter-spacing:4px;padding:14px 28px;border-radius:999px}
.tag .dot{width:16px;height:16px;border-radius:50%;background:#E2574C;box-shadow:0 0 0 6px rgba(226,87,76,.25)}
h1{font-family:PJS;font-weight:800;font-size:${L.h1}px;line-height:1.02;letter-spacing:-2px;margin-top:28px}
h1 span{color:#C9F0DF}
.sub{font-size:${L.sub}px;line-height:1.42;font-weight:500;color:#D8EEE6;margin-top:24px;max-width:${story ? 760 : 560}px}
.phone{position:absolute;right:${story ? 90 : 60}px;top:${L.phoneTop}px;width:${L.phoneW}px;height:${phoneH}px;border-radius:${L.phoneR}px;background:linear-gradient(145deg,#2C5557,#0E2526);padding:14px;transform:rotate(6deg);box-shadow:0 50px 100px rgba(0,0,0,.4),inset 0 0 0 3px rgba(255,255,255,.12)}
.phone img{width:100%;height:100%;border-radius:${L.phoneR - 12}px;object-fit:cover;object-position:top;display:block}
.m{position:absolute;filter:drop-shadow(0 24px 20px rgba(0,0,0,.3))}
.qrcard{position:absolute;left:72px;top:${L.qrTop}px;display:flex;align-items:${story ? 'flex-start' : 'center'};flex-direction:${story ? 'column' : 'row'};gap:${story ? 34 : 30}px}
.qrbox{position:relative;width:${L.qr + 48}px;height:${L.qr + 48}px;background:#fff;border-radius:36px;padding:24px;box-shadow:0 30px 60px rgba(0,0,0,.3)}
.qrbox>img.q{width:100%;height:100%;display:block}
.qrbox .c{position:absolute;left:50%;top:50%;width:${Math.round(L.qr * 0.24)}px;height:${Math.round(L.qr * 0.24)}px;transform:translate(-50%,-50%);background:#fff;border-radius:18px;padding:6px}
.qrbox .c img{width:100%;height:100%;display:block}
.qrtext{width:${story ? 420 : 330}px}
.qrtext b{display:block;font-family:PJS;font-weight:800;font-size:${story ? 50 : 40}px;line-height:1.1}
.qrtext span{display:block;font-size:${story ? 30 : 25}px;line-height:1.4;color:#D8EEE6;margin-top:12px;font-weight:500}
.qrtext em{font-style:normal;color:#FFF1C2;font-weight:600}
.foot{position:absolute;left:0;bottom:${story ? 70 : 40}px;width:1080px;text-align:center;font-size:${story ? 28 : 23}px;color:#A9CFC4;font-weight:500;letter-spacing:.5px}
</style></head><body>
<div class="conf">${confetti(H, story ? 46 : 34, story ? 9 : 4)}</div>
<div class="glow"></div>
<div class="brand"><img src="${A.logo}"><b>AdultingOS</b></div>
<div class="copy">
  <div class="tag"><span class="dot"></span>NOW LIVE</div>
  <h1>AdultingOS is now on <span>Google&nbsp;Play!</span></h1>
  <div class="sub">Bills, documents, deadlines and an AI buddy to help, all in one app. Free to download.</div>
</div>
<div class="phone"><img src="${SCREEN}"></div>
${story
  ? `<img class="m" src="${A.piso}" style="right:24px;top:${L.phoneTop - 140}px;width:210px;transform:rotate(8deg)">
     <img class="m" src="${A.adu}" style="right:0px;top:${L.phoneTop + phoneH - 210}px;width:270px">`
  : `<img class="m" src="${A.piso}" style="right:16px;top:${L.phoneTop - 120}px;width:180px;transform:rotate(8deg)">
     <img class="m" src="${A.adu}" style="right:-6px;top:${L.phoneTop + phoneH - 190}px;width:240px">`}
<div class="qrcard">
  <div class="qrbox"><img class="q" src="${QR}"><div class="c"><img src="${A.logoQ}"></div></div>
  <div class="qrtext"><b>Scan to download</b><span>or search <em>“AdultingOS”</em> on Google Play</span></div>
</div>
<div class="foot">Life is complicated. Adulting shouldn't be.</div>
</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  for (const [story, name, H] of [[false, 'now-live-google-play-1080x1350.png', 1350], [true, 'now-live-google-play-story-1080x1920.png', 1920]]) {
    const page = await browser.newPage({ viewport: { width: 1080, height: H } });
    await page.setContent(html(story), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, name) });
    console.log(name);
  }
  await browser.close();
})();
