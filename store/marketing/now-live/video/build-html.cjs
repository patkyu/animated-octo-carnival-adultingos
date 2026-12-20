// AdultingOS launch reel (24 s, 1080x1920). Builds a self-contained page; window.setTime(t) draws frame t deterministically.
const fs = require('fs'), path = require('path');
const ROOT = '/home/user/adultingos';
const b64 = (p) => fs.readFileSync(path.isAbsolute(p) ? p : path.join(ROOT, p)).toString('base64');
const svg = (p) => `data:image/svg+xml;base64,${b64(p)}`;
const png = (p) => `data:image/png;base64,${b64(p)}`;
const font = (pkg, f) => b64(`node_modules/@expo-google-fonts/${pkg}/${f}`);
const MCI = b64('node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialCommunityIcons.ttf');
const GLYPH = require(path.join(ROOT, 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json'));
const SHOTS_DIR = path.join(__dirname, 'shots');
const SCREENS = ['home', 'bills', 'cat-sheet', 'providers', 'docs', 'ask'].map((n) => png(path.join(SHOTS_DIR, `${n}.png`)));
const M = (m, v) => svg(`assets/mascots/${m}/${m}-${v}.svg`);
const MASCOTS = [
  ['adu', 'excited-wave', 'Adu', 'Your guide'], ['doki', 'happy-wave', 'Doki', 'Paperwork'], ['piso', 'excited-wave', 'Piso', 'Money'],
  ['tiki', 'excited-wave', 'Tiki', 'Time'], ['homi', 'happy-wave', 'Homi', 'Home'], ['sunny', 'happy-wave', 'Sunny', 'Wellness'],
].map(([m, v, name, role]) => ({ src: M(m, v), name, role }));
const ADU_PEEK = M('adu', 'happy-wave');
const ADU_END = M('adu', 'celebrating-wave');
const LOGO = svg('assets/branding/logo-symbol.svg');
const LOGO_DARK = svg('assets/branding/logo-symbol-on-dark.svg');
const QR = `data:image/svg+xml;base64,${fs.readFileSync(path.join(__dirname, 'qr.svg')).toString('base64')}`;
const PISO_END = M('piso', 'celebrating-wave');
const g = (n) => `&#${GLYPH[n]};`;

// Segment content for the phone showcase (4.0 s – 16.0 s, 2 s each).
const SEGS = [
  { tag: 'ALL IN ONE', head: ['Your whole', 'adult life.', 'One app.'], cards: [
    { x: 40, y: 600, icon: 'bell-ring', bg: '#FFF1C2', t: 'Reminder', s: 'Pay rent in 2 days' },
    { x: 560, y: 1640, icon: 'check-circle', bg: '#C9F0DF', t: 'Done!', s: 'Update resume' } ] },
  { tag: 'BILLS', head: ['Every bill.', 'Every', 'due date.'], cards: [
    { x: 30, y: 1500, icon: 'lightning-bolt', bg: '#FFF1C2', t: 'Electricity', s: 'Due in 3 days' },
    { x: 600, y: 640, icon: 'wifi', bg: '#E6E1F8', t: 'Internet', s: '₱1,699 · Dec 21' } ] },
  { tag: 'NEW', head: ['An icon', 'for every', 'bill.'], tiles: [
    ['lightning-bolt', '#FFF1C2', 70, 660], ['water', '#DCEBFA', 860, 720], ['wifi', '#E6E1F8', 40, 1120],
    ['cellphone', '#C9F0DF', 890, 1180], ['home-city', '#FFDCC8', 90, 1580], ['credit-card-outline', '#E6E1F8', 850, 1620] ] },
  { tag: 'NEW', head: ['Pick your', 'provider', 'in one tap.'], monos: [
    ['MAY', '#E6E1F8', 60, 700], ['MW', '#DCEBFA', 870, 760], ['PW', '#FFDCC8', 50, 1240], ['MER', '#FFF1C2', 880, 1300], ['PLDT', '#C9F0DF', 120, 1660] ] },
  { tag: 'DOCUMENTS', head: ['Never miss', 'a renewal', 'again.'], cards: [
    { x: 30, y: 1520, icon: 'passport', bg: '#E6E1F8', t: 'Passport', s: 'Expires in 48 days' } ],
    monos: [['DFA', '#DCEBFA', 880, 700], ['NBI', '#DCEBFA', 60, 760], ['BIR', '#FFF1C2', 890, 1240]] },
  { tag: 'ASK ADU', head: ['Stuck?', 'Just ask', 'Adu.'], bubble: 'How do I get my TIN?' },
];

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:PJS;font-weight:800;src:url(data:font/ttf;base64,${font('plus-jakarta-sans', '800ExtraBold/PlusJakartaSans_800ExtraBold.ttf')})}
@font-face{font-family:PJS;font-weight:700;src:url(data:font/ttf;base64,${font('plus-jakarta-sans', '700Bold/PlusJakartaSans_700Bold.ttf')})}
@font-face{font-family:Inter;font-weight:500;src:url(data:font/ttf;base64,${font('inter', '500Medium/Inter_500Medium.ttf')})}
@font-face{font-family:Inter;font-weight:600;src:url(data:font/ttf;base64,${font('inter', '600SemiBold/Inter_600SemiBold.ttf')})}
@font-face{font-family:MCI;src:url(data:font/ttf;base64,${MCI})}
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#174B49}
.L{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden}
.a{position:absolute;left:0;top:0;will-change:transform,opacity}
.word{font-family:PJS;font-weight:800;white-space:nowrap}
.ic{font-family:MCI;font-style:normal;line-height:1}
.card{display:flex;align-items:center;gap:22px;padding:24px 34px 24px 24px;background:#fff;border-radius:34px;box-shadow:0 24px 50px rgba(23,43,54,.18),0 4px 10px rgba(23,43,54,.06)}
.tile{width:84px;height:84px;border-radius:26px;display:flex;align-items:center;justify-content:center;color:#123B39;font-size:50px}
.ct{font-family:PJS;font-weight:800;font-size:36px;color:#172B36}
.cs{font-family:Inter;font-weight:500;font-size:29px;color:#5B6B73;margin-top:2px}
.mono{width:150px;height:150px;border-radius:75px;display:flex;align-items:center;justify-content:center;font-family:PJS;font-weight:800;color:#123B39;border:3px solid rgba(255,255,255,.9);box-shadow:0 20px 40px rgba(23,43,54,.18)}
.bigtile{width:150px;height:150px;border-radius:46px;display:flex;align-items:center;justify-content:center;color:#123B39;font-size:84px;box-shadow:0 20px 40px rgba(23,43,54,.18)}
.pill{font-family:Inter;font-weight:600;letter-spacing:6px;font-size:30px;padding:14px 30px;border-radius:40px}
</style></head><body>
<div class="L" id="bg"></div>
<canvas class="L" id="blobs" width="1080" height="1920"></canvas>
<div class="L" id="S1"></div>
<div class="L" id="S2"></div>
<div class="L" id="S3" style="perspective:2400px"></div>
<div class="L" id="S4"></div>
<div class="L" id="S5"></div>
<canvas class="L" id="fx" width="1080" height="1920"></canvas>
<div class="L" id="wipe" style="pointer-events:none"></div>
<script>
const SCREENS=${JSON.stringify(SCREENS)}, MASCOTS=${JSON.stringify(MASCOTS)}, SEGS=${JSON.stringify(SEGS)};
const GLY=${JSON.stringify(Object.fromEntries(['bell-ring','check-circle','lightning-bolt','wifi','water','cellphone','home-city','credit-card-outline','passport'].map((n) => [n, GLYPH[n]])))};
const QR=${JSON.stringify(QR)}, PISO_END=${JSON.stringify(PISO_END)};
const LOGO=${JSON.stringify(LOGO)}, LOGO_DARK=${JSON.stringify(LOGO_DARK)}, ADU_PEEK=${JSON.stringify(ADU_PEEK)}, ADU_END=${JSON.stringify(ADU_END)};
const $=(id)=>document.getElementById(id);
const el=(parent,html,style='')=>{const d=document.createElement('div');d.className='a';d.style.cssText=style;d.innerHTML=html;parent.appendChild(d);return d;};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const P=(t,a,b)=>cl((t-a)/(b-a));
const eo=(x)=>1-Math.pow(1-x,3), eio=(x)=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=(x,s=1.7)=>{x=cl(x);return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);};
const spring=(x)=>{x=Math.max(0,x);return 1-Math.exp(-6*x)*Math.cos(11*x);};
const ic=(n)=>'<i class="ic">'+String.fromCodePoint(GLY[n])+'</i>';
const tf=(e,x,y,s=1,r=0,o=1,extra='')=>{e.style.transform='translate('+x+'px,'+y+'px) scale('+s+') rotate('+r+'deg)'+extra;e.style.opacity=o;};
const vis=(e,on)=>{e.style.display=on?'block':'none';};
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};

/* ---------- S1: hook ---------- */
const HOOK=[['Bills.','#C9F0DF'],['Deadlines.','#FFDCC8'],['Paperwork.','#E6E1F8']].map(([w,c],i)=>{
  const d=el($('S1'),'<div class="word" style="font-size:150px;color:'+c+';text-align:center;width:1080px">'+w+'</div>');
  const bar=el($('S1'),'','width:720px;height:26px;border-radius:13px;background:#FFF1C2;transform-origin:0 50%');
  return {d,bar,y:600+i*230};
});
const hookSub=el($('S1'),'<div style="font-family:Inter;font-weight:600;font-size:46px;color:#C9F0DF;text-align:center;width:1080px;letter-spacing:2px">Sound familiar?</div>');

/* ---------- S2: logo reveal ---------- */
const intro=el($('S2'),'<div style="font-family:Inter;font-weight:600;font-size:40px;letter-spacing:14px;color:#2F7D79;text-align:center;width:1080px">NOW AVAILABLE</div>');
const ring=el($('S2'),'','width:300px;height:300px;border-radius:50%;border:14px solid #C9F0DF');
const logo=el($('S2'),'<img src="'+LOGO+'" style="width:340px;height:340px">');
const word=el($('S2'),'<div class="word" style="font-size:132px;color:#174B49;text-align:center;width:1080px;letter-spacing:-2px">AdultingOS</div>');
const tag1=el($('S2'),'<div style="font-family:Inter;font-weight:600;font-size:46px;color:#3E5560;text-align:center;width:1080px;line-height:1.35">Life is complicated.<br><span style="color:#174B49;font-family:PJS;font-weight:800">Adulting shouldn\\'t be.</span></div>');

/* ---------- S3: phone showcase ---------- */
const PH_W=600, PH_H=1200, PH_X=240, PH_Y=615;
const rig=el($('S3'),'','width:1080px;height:1920px;transform-style:preserve-3d');
const phone=el(rig,'','left:'+PH_X+'px;top:'+PH_Y+'px;width:'+PH_W+'px;height:'+PH_H+'px;border-radius:84px;background:linear-gradient(145deg,#24484A,#0E2526);padding:20px;box-shadow:0 60px 120px rgba(23,43,54,.35),inset 0 0 0 3px rgba(255,255,255,.12);transform-origin:50% 50%');
const scr=document.createElement('div');scr.style.cssText='position:relative;width:100%;height:100%;border-radius:66px;overflow:hidden;background:#FAF8F3';phone.appendChild(scr);
const imgs=SCREENS.map((s)=>{const i=document.createElement('img');i.src=s;i.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:top';scr.appendChild(i);return i;});
const shade=document.createElement('div');shade.style.cssText='position:absolute;inset:0;background:#000;opacity:0';scr.appendChild(shade);
const glare=document.createElement('div');glare.style.cssText='position:absolute;inset:-40%;background:linear-gradient(115deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.28) 50%,rgba(255,255,255,0) 60%)';scr.appendChild(glare);
const notch=document.createElement('div');notch.style.cssText='position:absolute;left:50%;top:18px;width:120px;height:34px;margin-left:-60px;border-radius:17px;background:#0E2526';scr.appendChild(notch);
const segEls=SEGS.map((sg)=>{
  const o={tag:el($('S3'),'<div class="pill" style="background:#174B49;color:#FAF8F3">'+sg.tag+'</div>'),lines:[],items:[]};
  sg.head.forEach((ln,i)=>o.lines.push(el($('S3'),'<div class="word" style="font-size:92px;color:#174B49;text-align:center;width:1080px;letter-spacing:-1.5px;line-height:1">'+ln+'</div>')));
  (sg.cards||[]).forEach((c)=>o.items.push({e:el($('S3'),'<div class="card"><div class="tile" style="background:'+c.bg+'">'+ic(c.icon)+'</div><div><div class="ct">'+c.t+'</div><div class="cs">'+c.s+'</div></div></div>'),x:c.x,y:c.y}));
  (sg.tiles||[]).forEach(([n,bg,x,y])=>o.items.push({e:el($('S3'),'<div class="bigtile" style="background:'+bg+'">'+ic(n)+'</div>'),x,y}));
  (sg.monos||[]).forEach(([m,bg,x,y])=>o.items.push({e:el($('S3'),'<div class="mono" style="background:'+bg+';font-size:'+(m.length>3?40:m.length>2?48:58)+'px">'+m+'</div>'),x,y}));
  if(sg.bubble){o.items.push({e:el($('S3'),'<div style="background:#174B49;color:#fff;font-family:Inter;font-weight:600;font-size:40px;padding:30px 40px;border-radius:44px 44px 10px 44px;box-shadow:0 24px 50px rgba(23,43,54,.25)">'+sg.bubble+'</div>'),x:300,y:690});
    o.items.push({e:el($('S3'),'<img src="'+ADU_PEEK+'" style="width:330px;height:330px;filter:drop-shadow(0 20px 24px rgba(23,43,54,.22))">'),x:720,y:1520,peek:true});}
  return o;
});

/* ---------- S4: buddies ---------- */
const budTitle=['Meet your','adulting buddies'].map((t,i)=>el($('S4'),'<div class="word" style="font-size:'+(i?96:72)+'px;color:#174B49;text-align:center;width:1080px;letter-spacing:-1.5px">'+t+'</div>'));
const buds=MASCOTS.map((m,i)=>({e:el($('S4'),'<div style="width:320px;text-align:center"><img src="'+m.src+'" style="width:290px;height:290px;filter:drop-shadow(0 22px 20px rgba(23,43,54,.18))"><div style="font-family:PJS;font-weight:800;font-size:46px;color:#174B49;margin-top:4px">'+m.name+'</div><div style="font-family:Inter;font-weight:500;font-size:30px;color:#3E5560">'+m.role+'</div></div>','transform-origin:50% 100%'),
  x:30+(i%3)*345,y:560+Math.floor(i/3)*560}));

/* ---------- S5: end card ---------- */
const endPillTop=el($('S5'),'<div style="width:1080px;display:flex;justify-content:center"><div style="display:flex;align-items:center;gap:14px;font-family:PJS;font-weight:800;font-size:40px;letter-spacing:5px;color:#174B49;background:#FFF1C2;padding:18px 36px;border-radius:60px"><span style="width:18px;height:18px;border-radius:50%;background:#E2574C;box-shadow:0 0 0 7px rgba(226,87,76,.3)"></span>NOW LIVE</div></div>');
const endH1=el($('S5'),'<div class="word" style="font-size:84px;color:#FAF8F3;text-align:center;width:1080px;letter-spacing:-1.5px">AdultingOS is now on</div>');
const endH2=el($('S5'),'<div class="word" style="font-size:124px;color:#C9F0DF;text-align:center;width:1080px;letter-spacing:-2px">Google Play!</div>');
const endQR=el($('S5'),'<div style="position:relative;width:500px;height:500px;background:#fff;border-radius:56px;padding:40px;box-shadow:0 40px 80px rgba(0,0,0,.35)"><img src="'+QR+'" style="width:100%;height:100%;display:block"><div style="position:absolute;left:50%;top:50%;width:104px;height:104px;margin:-52px 0 0 -52px;background:#fff;border-radius:24px;padding:8px"><img src="'+LOGO+'" style="width:100%;height:100%;display:block"></div></div>','transform-origin:250px 250px');
const endScan=el($('S5'),'<div style="width:1080px;text-align:center"><div class="word" style="font-size:60px;color:#FAF8F3">Scan to download</div><div style="font-family:Inter;font-weight:600;font-size:38px;color:#C9F0DF;margin-top:12px">Free · or search <span style="color:#FFF1C2">“AdultingOS”</span> on Google Play</div></div>');
const endAdu=el($('S5'),'<img src="'+ADU_END+'" style="width:340px;height:340px;filter:drop-shadow(0 26px 24px rgba(0,0,0,.3))">');
const endPiso=el($('S5'),'<img src="'+PISO_END+'" style="width:290px;height:290px;filter:drop-shadow(0 26px 24px rgba(0,0,0,.3))">');
const endTag=el($('S5'),'<div style="font-family:Inter;font-weight:500;font-size:32px;color:#A9CFC4;text-align:center;width:1080px">Life is complicated. Adulting shouldn\\'t be.</div>');

/* ---------- canvases ---------- */
const fx=$('fx').getContext('2d'), bl=$('blobs').getContext('2d');
seed=7;const BURST=Array.from({length:70},()=>({a:rnd()*Math.PI*2,v:500+rnd()*700,r:8+rnd()*16,c:['#C9F0DF','#FFDCC8','#E6E1F8','#FFF1C2','#DCEBFA'][Math.floor(rnd()*5)]}));
seed=11;const CONF=Array.from({length:120},()=>({x:rnd()*1080,d:rnd()*0.9,v:500+rnd()*500,w:14+rnd()*16,h:22+rnd()*20,sp:(rnd()-.5)*12,sw:rnd()*6,c:['#C9F0DF','#FFDCC8','#E6E1F8','#FFF1C2','#DCEBFA','#FAF8F3'][Math.floor(rnd()*6)]}));
seed=5;const SPARK=Array.from({length:26},()=>({x:rnd()*1080,y:rnd()*1920,r:4+rnd()*7,p:rnd()*6}));

function drawBlobs(t,mode){
  bl.clearRect(0,0,1080,1920);
  if(mode!=='light')return;
  const B=[[200,400,420,'rgba(201,240,223,.75)',0],[900,1000,460,'rgba(230,225,248,.8)',2],[260,1650,440,'rgba(255,220,200,.7)',4],[880,250,300,'rgba(255,241,194,.8)',1]];
  for(const[x,y,r,c,ph] of B){const dx=Math.sin(t*.7+ph)*40,dy=Math.cos(t*.6+ph)*50;const gr=bl.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(250,248,243,0)');bl.fillStyle=gr;bl.fillRect(0,0,1080,1920);}
}

function setTime(t){
  fx.clearRect(0,0,1080,1920);
  // background
  const light=t>=2.0&&t<20.0, mintScene=t>=16.0&&t<20.0;
  $('bg').style.background=!light?'#174B49':mintScene?'linear-gradient(180deg,#DDF6EB,#C9F0DF)':'#FAF8F3';
  drawBlobs(t,light&&!mintScene?'light':'none');
  for(const id of['S1','S2','S3','S4','S5'])vis($(id),false);

  // wipes
  const w=$('wipe');w.style.background='none';w.style.clipPath='none';
  const circ=(c,cx,cy,r)=>{w.style.background=c;w.style.clipPath='circle('+r+'px at '+cx+'px '+cy+'px)';};
  if(t>=1.75&&t<2.0)circ('#FAF8F3',540,960,eio(P(t,1.75,2.0))*1150);
  if(t>=15.72&&t<16.0)circ('#C9F0DF',540,1160,eio(P(t,15.72,16.0))*1250);
  if(t>=19.72&&t<20.0)circ('#174B49',540,960,eio(P(t,19.72,20.0))*1150);

  /* S1 */
  if(t<2.0){vis($('S1'),true);
    HOOK.forEach((h,i)=>{const t0=0.05+i*0.5,u=P(t,t0,t0+0.22);
      const s=u<1?2.4-1.4*eo(u):1, shake=u>=1&&t<t0+0.35?Math.sin((t-t0)*90)*8*(1-P(t,t0+0.22,t0+0.35)):0;
      const out=P(t,1.62,1.9);
      tf(h.d,shake,h.y-out*120*(i-1)-eo(out)*0,s*(1-out*.25),(i-1)*-2*u,u>0?Math.min(1,u*3)*(1-out):0);
      const bu=eo(P(t,1.35+i*0.07,1.55+i*0.07));
      const wpx=[470,700,750][i];
      tf(h.bar,(1080-wpx)/2,h.y+95-out*120*(i-1),1,0,bu>0?1-out:0,' scaleX('+(bu*wpx/720)+')');
    });
    const su=P(t,1.45,1.65);tf(hookSub,0,1360+30*(1-eo(su)),1,0,su*(1-P(t,1.75,1.9)));
  }
  /* S2 */
  if(t>=1.75&&t<4.0){vis($('S2'),true);
    const out=eio(P(t,3.72,4.0));
    const z=1+out*1.8, fo=1-out;
    const iu=P(t,2.0,2.3);tf(intro,0,520+40*(1-eo(iu)),1,0,iu*fo);
    const lu=P(t,2.05,2.9);tf(logo,370,640,spring(lu*1.1)*z,(1-eo(P(t,2.05,2.5)))*-90,lu>0?fo:0);
    const ru=P(t,2.1,2.75);tf(ring,390,660,0.6+ru*2.6,0,ru>0?(1-ru)*fo:0);
    const wu=eo(P(t,2.45,2.85));word.style.clipPath='inset(0 '+(100-wu*100)/2+'% 0 '+(100-wu*100)/2+'%)';tf(word,0,1040-out*60,1+out*.3,0,fo);
    const tu=eo(P(t,2.75,3.1));tf(tag1,0,1230+50*(1-tu)+out*80,1,0,tu*fo);
    if(t>2.05&&t<3.2){const k=P(t,2.05,3.1);for(const b of BURST){const d=eo(k)*b.v;fx.globalAlpha=1-k;fx.fillStyle=b.c;fx.beginPath();fx.arc(540+Math.cos(b.a)*d,810+Math.sin(b.a)*d,b.r*(1-k*.5),0,7);fx.fill();}fx.globalAlpha=1;}
  }
  /* S3 */
  if(t>=3.75&&t<16.0){vis($('S3'),true);
    const tt=t-4.0;
    const enter=back(P(t,3.8,4.5),1.3), exit=eio(P(t,15.5,15.9));
    const ry=-16+Math.sin(tt*0.9)*12+ (1-enter)*-40, rx=6+Math.cos(tt*0.7)*4+(1-enter)*35;
    const py=(1-enter)*1300+Math.sin(tt*1.6)*14 - exit*60;
    rig.style.transform='translateY('+py+'px)';
    phone.style.transform='rotateY('+ry+'deg) rotateX('+rx+'deg) scale('+(1+exit*.25)+')';
    phone.style.opacity=1;
    glare.style.transform='translateX('+(((tt*0.35)%1.4)-0.7)*100+'%)';
    const k=cl(Math.floor(tt/2),0,5), u=tt-k*2;
    imgs.forEach((im,i)=>{im.style.display='none';});
    imgs[k].style.display='block';imgs[k].style.transform='none';shade.style.opacity=0;
    if(k>0&&u<0.4&&u>=0){const p=eio(u/0.4);imgs[k-1].style.display='block';imgs[k-1].style.transform='translateX('+(-35*p)+'%)';imgs[k].style.transform='translateX('+(100-100*p)+'%)';imgs[k].style.zIndex=2;imgs[k-1].style.zIndex=1;}
    // segment overlays
    segEls.forEach((o,i)=>{const t0=4.0+i*2, t1=t0+2;
      const on=t>=t0-0.05&&t<t1+0.05; o.tag.style.display=on?'block':'none'; o.lines.forEach(l=>l.style.display=on?'block':'none'); o.items.forEach(it=>it.e.style.display=on?'block':'none');
      if(!on)return;
      const outU=i===5?exit:eio(P(t,t1-0.22,t1));
      const tagU=back(P(t,t0+0.05,t0+0.35));
      tf(o.tag,0,0,1,0,1);o.tag.style.transform='translate('+(540-o.tag.firstChild.offsetWidth/2)+'px,'+(150-outU*40)+'px) scale('+tagU+')';o.tag.style.opacity=(tagU>0?1:0)*(1-outU);
      o.lines.forEach((l,j)=>{const lu=back(P(t,t0+0.1+j*0.09,t0+0.45+j*0.09),1.4);tf(l,0,250+j*98+(1-lu)*80-outU*60,0.9+0.1*lu,0,cl(lu*2)*(1-outU));});
      o.items.forEach((it,j)=>{const iu=spring(P(t,t0+0.35+j*0.12,t0+1.3+j*0.12)*1.2);const bob=Math.sin((t-t0)*2.4+j)*10;
        if(it.peek){const pu=back(P(t,t0+0.6,t0+1.1),1.5);tf(it.e,it.x,it.y+(1-pu)*380,1,(1-pu)*12,1-outU);return;}
        tf(it.e,it.x,it.y+bob-outU*30,iu*(1-outU*.4),Math.sin((t-t0)*1.8+j*2)*2,cl(iu*2)*(1-outU));});
    });
    // sparkles
    for(const s of SPARK){const a=.5+.5*Math.sin(t*3+s.p);fx.fillStyle='rgba(255,241,194,'+(a*.9)+')';fx.beginPath();const r=s.r*a;fx.moveTo(s.x,s.y-r*2);fx.lineTo(s.x+r*.5,s.y);fx.lineTo(s.x,s.y+r*2);fx.lineTo(s.x-r*.5,s.y);fx.fill();}
  }
  /* S4 */
  if(t>=15.75&&t<20.0){vis($('S4'),true);
    const out=eio(P(t,19.55,19.9));
    budTitle.forEach((b,i)=>{const u=back(P(t,16.05+i*.12,16.45+i*.12));tf(b,0,210+i*100+(1-u)*60-out*100,0.9+0.1*u,0,cl(u*2)*(1-out));});
    buds.forEach((b,i)=>{const t0=16.4+i*0.14,u=spring(P(t,t0,t0+0.9)*1.15);const hop=Math.abs(Math.sin((t-t0)*3.2+i))*(t>t0+0.8?18:0);
      tf(b.e,b.x,b.y+(1-cl(u))*240-hop-out*(200+i*30),u,0,cl(u*3)*(1-out));});
  }
  /* S5 */
  if(t>=19.72){vis($('S5'),true);
    const pt=back(P(t,20.05,20.4),2);tf(endPillTop,0,150,pt,0,cl(pt*2));
    const h1=back(P(t,20.25,20.6),1.4);tf(endH1,0,300+(1-h1)*60,0.9+0.1*h1,0,cl(h1*2));
    const h2=back(P(t,20.4,20.8),1.6);tf(endH2,0,400+(1-h2)*60,0.85+0.15*h2,0,cl(h2*2));
    const qu=spring(P(t,20.85,21.8)*1.1);tf(endQR,290,610,qu*(1+Math.sin(t*3.2)*0.012*(t>22)),(1-cl(qu))*-8,cl(qu*2));
    const su=eo(P(t,21.4,21.8));tf(endScan,0,1160+40*(1-su),1,0,su);
    const au=back(P(t,21.6,22.2),1.5);tf(endAdu,40,1450+(1-au)*520,1,Math.sin(t*2.2)*3,1);
    const pu=back(P(t,21.75,22.35),1.5);tf(endPiso,750,1500+(1-pu)*520,1,-Math.sin(t*2.4)*3,1);
    const tg=eo(P(t,22.3,22.8));tf(endTag,0,1810,1,0,tg);
    for(const c of CONF){const k=t-20.0-c.d;if(k<0)continue;const y=-60+k*c.v,x=c.x+Math.sin(k*c.sw+c.d*9)*40;if(y>2000)continue;bl.save();bl.translate(x,y);bl.rotate(k*c.sp);bl.fillStyle=c.c;bl.globalAlpha=.9*(1-P(t,21.9,22.8));bl.fillRect(-c.w/2,-c.h/2,c.w,c.h);bl.restore();}
  }
}
window.setTime=setTime;
window.ready=Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))]);
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, 'anim.html'), html);
console.log('anim.html', (html.length / 1e6).toFixed(1), 'MB');
