// "POV: sweldo day + 13th month pay" (21 s, 1080×1920). Builds anim.html; setTime(t) draws frame t deterministically.
// Fonts come from @expo-google-fonts (pass FONTS_DIR=<dir containing node_modules> if not in the repo's node_modules).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const FONTS = process.env.FONTS_DIR || ROOT;
const b64 = (p) => fs.readFileSync(path.join(ROOT, p)).toString('base64');
const svgURI = (p) => `data:image/svg+xml;base64,${b64(p)}`;
const pngURI = (p) => `data:image/png;base64,${b64(p)}`;
const font = (pkg, f) => fs.readFileSync(path.join(FONTS, `node_modules/@expo-google-fonts/${pkg}/${f}`)).toString('base64');
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json')));
const VARIANTS = {
  adu: ['happy-idle', 'excited-wave', 'celebrating-wave', 'celebrating-idle', 'confused-idle', 'concern-idle', 'concern-wave', 'happy-wave', 'happy-hold'],
  piso: ['happy-idle', 'celebrating-idle', 'excited-wave', 'happy-wave'],
  tiki: ['excited-wave', 'happy-wave', 'happy-idle'],
  doki: ['happy-wave'],
  sunny: ['happy-wave'],
};
const MS = {};
for (const [m, vs] of Object.entries(VARIANTS)) for (const v of vs) MS[`${m}-${v}`] = svgURI(`assets/mascots/${m}/${m}-${v}.svg`);
const SHOT = { home: pngURI('store/screenshots/raw/1.png'), bills: pngURI('store/screenshots/raw/4.png') };
const LOGO = svgURI('assets/branding/logo-symbol.svg');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:PJS;font-weight:800;src:url(data:font/ttf;base64,${font('plus-jakarta-sans', '800ExtraBold/PlusJakartaSans_800ExtraBold.ttf')})}
@font-face{font-family:PJS;font-weight:700;src:url(data:font/ttf;base64,${font('plus-jakarta-sans', '700Bold/PlusJakartaSans_700Bold.ttf')})}
@font-face{font-family:Inter;font-weight:600;src:url(data:font/ttf;base64,${font('inter', '600SemiBold/Inter_600SemiBold.ttf')})}
@font-face{font-family:Inter;font-weight:500;src:url(data:font/ttf;base64,${font('inter', '500Medium/Inter_500Medium.ttf')})}
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#FAF8F3;font-family:Inter,'Noto Color Emoji'}
.layer{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden}
.a{position:absolute;left:0;top:0;will-change:transform,opacity}
.m{position:absolute;left:0;top:0;filter:drop-shadow(0 26px 22px rgba(23,43,54,.18))}
.m img{position:absolute;inset:0;width:100%;height:100%;display:none}
.card{background:#fff;border-radius:44px;box-shadow:0 24px 60px rgba(23,43,54,.16)}
.chip{display:flex;align-items:center;gap:22px;background:#fff;border-radius:999px;padding:18px 34px 18px 18px;box-shadow:0 16px 36px rgba(23,43,54,.18);white-space:nowrap}
.chip .ic{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;font-size:46px}
.chip .lb{font:700 40px PJS;color:#172B36}
.chip .am{font:800 42px PJS;color:#D2453A}
.notif{width:940px;display:flex;gap:24px;align-items:center;background:rgba(255,255,255,.97);border-radius:36px;padding:26px 30px;box-shadow:0 18px 44px rgba(23,43,54,.20)}
.notif .ic{width:86px;height:86px;border-radius:24px;display:grid;place-items:center;font-size:48px;flex:none}
.notif .t1{font:600 28px Inter;color:#6B7C86}
.notif .t2{font:700 40px/1.15 PJS;color:#172B36}
.cap{font:800 68px/1.12 PJS;color:#172B36;text-align:center;letter-spacing:-1px}
.pill{display:inline-block;font:800 44px/1 PJS;border-radius:999px;padding:22px 40px}
</style></head><body>
<div class="layer" id="bg"></div>
<div class="layer" id="S1"></div>
<div class="layer" id="S4"></div>
<div class="layer" id="S5"></div>
<canvas class="layer" id="fx" width="1080" height="1920"></canvas>
<div class="layer" id="txt"></div>
<script>
const T=${JSON.stringify(T)};
const MS=${JSON.stringify(MS)};
const SHOT=${JSON.stringify(SHOT)};
const LOGO=${JSON.stringify(LOGO)};
const $=(id)=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,x)=>a+(b-a)*x;
const E={lin:x=>x,in:x=>x*x*x,out:x=>1-Math.pow(1-x,3),inOut:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,
 back:x=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)},
 bounce:x=>{const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375}};
const P=(t,t0,t1,e='inOut')=>E[e](clamp((t-t0)/(t1-t0)));
function rnd(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function mk(parent,tag,cls,style,html){const e=document.createElement(tag);if(cls)e.className=cls;if(style)e.style.cssText=style;if(html)e.innerHTML=html;(typeof parent==='string'?$(parent):parent).appendChild(e);return e}
function place(e,o){const s=o.s??1;e.style.transform='translate('+(o.x??0)+'px,'+(o.y??0)+'px) translate(-50%,-50%) rotate('+(o.r??0)+'deg) scale('+(s*(o.sx??1))+','+(s*(o.sy??1))+')';e.style.opacity=o.o??1;if(e.dataset.d===undefined)e.dataset.d=e.style.display||'';e.style.display=(o.o??1)<=0.001?'none':e.dataset.d}
class Mascot{constructor(parent,name,size){this.n=name;this.el=mk(parent,'div','m','width:'+size+'px;height:'+size+'px');this.imgs={};
 for(const k in MS){if(k.startsWith(name+'-')){const i=document.createElement('img');i.src=MS[k];this.el.appendChild(i);this.imgs[k.slice(name.length+1)]=i}}this.cur=null}
 set(o){if(o.v&&o.v!==this.cur){if(this.cur)this.imgs[this.cur].style.display='none';this.imgs[o.v].style.display='block';this.cur=o.v}place(this.el,o)}}
const peso=(n)=>'₱'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});

// ================= S1–S3: the wallet =================
const s1={};
s1.blobs=[[130,380,170,'#FFF1C2'],[960,300,150,'#E6E1F8'],[90,1450,200,'#C9F0DF'],[1000,1500,190,'#FFDCC8']].map(([x,y,r,c])=>({x,y,e:mk('S1','div','a','width:'+r*2+'px;height:'+r*2+'px;border-radius:50%;background:'+c+';opacity:.7')}));
s1.wallet=mk('S1','div','a card','width:880px;height:360px;padding:44px 54px;background:linear-gradient(150deg,#1E5A57,#174B49 55%,#123B3A);color:#fff',
 '<div style="display:flex;justify-content:space-between;align-items:center"><div style="font:600 34px Inter;opacity:.8">Available balance</div><div style="font:700 30px PJS;opacity:.85;background:rgba(255,255,255,.14);border-radius:999px;padding:8px 22px">My Wallet</div></div>'+
 '<div id="bal" style="font:800 128px/1.1 PJS;letter-spacing:-3px;margin-top:34px">₱0.00</div>'+
 '<div style="position:absolute;right:-40px;bottom:-60px;width:260px;height:260px;border-radius:50%;background:rgba(201,240,223,.12)"></div>'+
 '<div style="position:absolute;right:130px;bottom:-90px;width:200px;height:200px;border-radius:50%;background:rgba(255,241,194,.10)"></div>');
s1.bal=s1.wallet.querySelector('#bal');
// income notifications
s1.inc=[
 {t:T.pay1,amt:20000,html:'<div class="ic" style="background:#C9F0DF">💼</div><div><div class="t1">Payroll · now</div><div class="t2">Salary credited <span style="color:#2E9C74">+₱20,000.00</span></div></div>'},
 {t:T.pay2,amt:25000,html:'<div class="ic" style="background:#FFF1C2">🎄</div><div><div class="t1">Payroll · now</div><div class="t2">13th month pay <span style="color:#2E9C74">+₱25,000.00</span></div></div>'},
].map(n=>({...n,e:mk('S1','div','a notif','',n.html)}));
// expenses: these fly out of the wallet
const EXP=[['🍗','Noche Buena',6500,'#FFDCC8'],['🎁','Regalo sa inaanak',4000,'#E6E1F8'],['🛒','12.12 sale cart',7800,'#DCEBFA'],['👗','Xmas party OOTD',3500,'#FFDCC8'],
 ['📱','New phone (DP)',8000,'#C9F0DF'],['🙏','Utang kay Ate',3000,'#FFF1C2'],['🎀','Exchange gift x3',2400,'#E6E1F8'],['🍜','Treat sa family',4200,'#FFDCC8'],
 ['🎤','Concert tickets',4300,'#DCEBFA'],['🚗','Grab pauwi (surge)',1262.5,'#FFF1C2']];
const ER=rnd(9);
s1.exp=EXP.map(([ic,lb,amt,c],i)=>({t:T.drain0+i*T.drainStep,amt,side:i%2?1:-1,ry:ER(),e:mk('S1','div','a chip','','<div class="ic" style="background:'+c+'">'+ic+'</div><div class="lb">'+lb+'</div><div class="am">-'+peso(amt).replace('.00','')+'</div>')}));
// bill reminders (scene 3)
s1.bills=[
 {t:T.bill0,html:'<div class="ic" style="background:#FFDCC8">🏠</div><div><div class="t1">Reminder · Due Dec 10</div><div class="t2">Apartment rent · ₱12,000.00</div></div>'},
 {t:T.bill0+.45,html:'<div class="ic" style="background:#FFF1C2">⚡</div><div><div class="t1">Reminder · Due Dec 30</div><div class="t2">Electricity · ₱2,450.50</div></div>'},
 {t:T.bill0+.9,html:'<div class="ic" style="background:#DCEBFA">📶</div><div><div class="t1">Reminder · Due Dec 5</div><div class="t2">Fiber internet · ₱1,699.00</div></div>'},
].map(n=>({...n,e:mk('S1','div','a notif','',n.html)}));
s1.adu=new Mascot('S1','adu',330);
s1.sweat=mk('S1','div','a','width:34px;height:48px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:linear-gradient(180deg,#BFE3FF,#7FC3F2);clip-path:polygon(50% 0,100% 60%,85% 95%,50% 100%,15% 95%,0 60%)');
s1.timer=mk('S1','div','a','width:150px;height:150px;border-radius:50%;background:#fff;box-shadow:0 14px 30px rgba(23,43,54,.16);display:grid;place-items:center;font:800 76px PJS;color:#D2453A');

// ================= S4: AdultingOS =================
const s4={};
s4.blobs=[[120,430,180,'#DCEBFA'],[960,380,150,'#E6E1F8'],[110,1520,220,'#FFF1C2'],[980,1560,200,'#FFDCC8']].map(([x,y,r,c])=>({x,y,e:mk('S4','div','a','width:'+r*2+'px;height:'+r*2+'px;border-radius:50%;background:'+c+';opacity:.75')}));
s4.phoneWrap=mk('S4','div','a','width:470px;height:940px');
s4.phone=mk(s4.phoneWrap,'div','','position:absolute;inset:0;border-radius:66px;background:linear-gradient(145deg,#24434F,#172B36 40%,#10202A);padding:15px;box-shadow:0 60px 90px rgba(23,43,54,.30),inset 0 2px 0 rgba(255,255,255,.18)');
s4.screen=mk(s4.phone,'div','','position:relative;width:100%;height:100%;border-radius:52px;overflow:hidden;background:#FAF8F3');
s4.shots={};for(const k in SHOT){s4.shots[k]=mk(s4.screen,'img','','position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;opacity:0');s4.shots[k].src=SHOT[k]}
s4.glare=mk(s4.screen,'div','','position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.22) 45%,rgba(255,255,255,0) 55%)');
s4.hl=mk(s4.screen,'div','','position:absolute;left:12px;top:152px;width:416px;height:150px;border-radius:30px;border:7px solid #2E9C74;opacity:0');
s4.piso=new Mascot('S4','piso',230);s4.tiki=new Mascot('S4','tiki',200);s4.adu=new Mascot('S4','adu',240);
s4.checks=['All your bills in one place','Reminders before due dates','See what\\'s due <i>before</i> you spend'].map(s=>mk('S4','div','a','width:720px;display:flex;gap:18px;align-items:center;background:#fff;border-radius:30px;padding:20px 24px;box-shadow:0 14px 30px rgba(23,43,54,.14);font:700 34px/1.2 PJS;color:#172B36','<div style="flex:none;width:56px;height:56px;border-radius:18px;background:#2E9C74;color:#fff;font:800 36px/56px Inter;text-align:center">✓</div><div>'+s+'</div>'));

// ================= S5: end card =================
const s5={};
s5.blobs=[[90,260,200,'#E6E1F8'],[1000,350,170,'#C9F0DF'],[60,1500,190,'#FFDCC8'],[1020,1450,210,'#FFF1C2']].map(([x,y,r,c])=>({x,y,e:mk('S5','div','a','width:'+r*2+'px;height:'+r*2+'px;border-radius:50%;background:'+c+';opacity:.55')}));
s5.logo=mk('S5','div','a','width:760px;height:330px;text-align:center','<img src="'+LOGO+'" style="width:180px;height:180px;filter:drop-shadow(0 18px 24px rgba(23,73,73,.25))"><div style="font:800 104px/1.1 PJS;color:#172B36;letter-spacing:-2px;margin-top:6px">Adulting<span style="color:#174B49">OS</span></div>');
s5.m={doki:new Mascot('S5','doki',170),piso:new Mascot('S5','piso',190),adu:new Mascot('S5','adu',260),tiki:new Mascot('S5','tiki',170),sunny:new Mascot('S5','sunny',170)};

// ================= text =================
const tx={
 pov:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:64px">POV: sweldo day <span style="color:#2E9C74">+</span><br><span style="background:#FFF1C2;border-radius:18px;padding:0 16px">13th month pay</span> 🤑</div>'),
 rich:mk('txt','div','a','width:1000px;text-align:center','<span class="pill" style="background:#2E9C74;color:#fff;font-size:60px">₱45,000?! Yaman ko na! 💸</span>'),
 five:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:62px">Where it went<br>in 5 seconds:</div>'),
 left:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:64px">Ay. ₱37.50 na lang. 🥲</div>'),
 bills:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:60px">…tapos may <span style="color:#D2453A">bills</span> pa pala 😭</div>'),
 next:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:66px">Next sweldo,<br><span style="color:#174B49">plan muna</span> with AdultingOS</div>'),
 tag:mk('txt','div','a','width:1000px','<div class="cap" style="font:700 50px/1.2 PJS;color:#174B49">Life is complicated.<br>Adulting shouldn\\'t be.</div>'),
 cta:mk('txt','div','a','width:1000px;text-align:center','<span class="pill" style="background:#174B49;color:#fff;font-size:52px;padding:26px 50px;box-shadow:0 18px 36px rgba(23,73,73,.28)">Comment “ADU” to join the beta</span>'),
 soon:mk('txt','div','a','width:1000px','<div class="cap" style="font:700 40px PJS;color:#2F4A57">Free on Android · Coming soon to Google Play</div>'),
};
function showText(e,t,tin,tout,x,y,mode='up'){const a=P(t,tin,tin+.4,'back'),b=tout?P(t,tout,tout+.3,'in'):0;const o=clamp(P(t,tin,tin+.25,'out')-b);
 place(e,{x,y:y+(mode==='up'?(1-a)*40:0)-b*20,s:mode==='pop'?lerp(.4,1,a):1,o})}

// ================= particles =================
const cx=$('fx').getContext('2d');
const PAL=['#174B49','#C9F0DF','#E6E1F8','#FFDCC8','#DCEBFA','#FFF1C2','#2E9C74','#F6B38E'];
function star(x,y,r,a,col){cx.save();cx.globalAlpha=a;cx.fillStyle=col;cx.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.32:r;const an=i*Math.PI/4;cx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr)}cx.closePath();cx.fill();cx.restore()}
function sparkles(t,seed,n,box,col='#FFD66B',o=1){const R=rnd(seed);for(let i=0;i<n;i++){const x=box[0]+R()*box[2],y=box[1]+R()*box[3],ph=R()*6.28,sp=2+R()*3,r=8+R()*14;const a=Math.max(0,Math.sin(t*sp+ph));star(x,y,r*a,a*o,i%3?col:'#fff')}}
function coin(x,y,r,spin,a=1){cx.save();cx.globalAlpha=a;cx.translate(x,y);cx.scale(Math.max(.15,Math.abs(Math.cos(spin))),1);cx.fillStyle='#F2C14E';cx.beginPath();cx.arc(0,0,r,0,6.28);cx.fill();cx.fillStyle='#FFE08A';cx.beginPath();cx.arc(0,0,r*.72,0,6.28);cx.fill();cx.fillStyle='#D99A2B';cx.font='800 '+r+'px PJS';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('₱',0,r*.06);cx.restore()}
function bill(x,y,rot,a){cx.save();cx.globalAlpha=a;cx.translate(x,y);cx.rotate(rot);cx.fillStyle='#8FD3B0';cx.beginPath();cx.roundRect(-46,-24,92,48,8);cx.fill();cx.fillStyle='#C9F0DF';cx.beginPath();cx.arc(0,0,15,0,6.28);cx.fill();cx.fillStyle='#2E7D5F';cx.font='800 18px PJS';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('₱',0,1);cx.restore()}
function moneyRain(t,t0,n,seed){const dt=t-t0;if(dt<0||dt>2.4)return;const R=rnd(seed);for(let i=0;i<n;i++){const x0=R()*1080,d=R()*.8,sp=900+R()*600,sw=R()*6.28;const k=dt-d;if(k<0)continue;const y=-60+k*sp;if(y>2000)continue;const x=x0+Math.sin(k*3+sw)*50;if(i%2)coin(x,y,26,k*10+sw);else bill(x,y,k*4+sw,1)}}
function confettiBurst(t,t0,x,y,n,seed,spd=900){const dt=t-t0;if(dt<0||dt>3)return;const R=rnd(seed);for(let i=0;i<n;i++){const an=-Math.PI/2+(R()-.5)*2.4,v=spd*(.4+R()*.8);const px=x+Math.cos(an)*v*dt*.9,py=y+Math.sin(an)*v*dt+900*dt*dt*.9;cx.save();cx.globalAlpha=clamp(1-(dt-2.2)/.8);cx.translate(px,py);cx.rotate(R()*6+dt*(R()-.5)*14);cx.fillStyle=PAL[i%PAL.length];cx.beginPath();if(R()<.5)cx.roundRect(-9,-5,18,10,3);else cx.arc(0,0,7,0,6.28);cx.fill();cx.restore()}}
function wipe(el,t,t0,x,y){const r=P(t,t0,t0+.5,'inOut')*1500;el.style.clipPath=r>=1499?'none':'circle('+r+'px at '+x+'px '+y+'px)';el.style.display=t<t0?'none':'block'}

// ================= frame =================
window.setTime=function(t){
 cx.clearRect(0,0,1080,1920);
 const sad=P(t,T.empty,T.empty+.6);
 $('bg').style.background=t<T.s4?'linear-gradient(180deg,'+(sad>0?'rgb('+lerp(255,232,sad)+','+lerp(246,236,sad)+','+lerp(232,242,sad)+')':'#FFF6E8')+',#FAF8F3)':t<T.s5?'linear-gradient(180deg,#C9F0DF,#DCEBFA)':'#FAF8F3';
 // ===== S1–S3 =====
 const S1=$('S1');S1.style.display=t<T.s4+.5?'block':'none';
 if(t<T.s4+.5){
  for(const b of s1.blobs)place(b.e,{x:b.x+Math.sin(t*.8+b.x)*20,y:b.y+Math.cos(t*.7+b.y)*24,o:.7*(1-sad*.6)});
  // balance
  let bal=0;for(const n of s1.inc){bal+=n.amt*P(t,n.t+.25,n.t+.75,'out')}
  for(const x of s1.exp){bal-=x.amt*P(t,x.t,x.t+.18,'lin')}
  s1.bal.textContent=peso(Math.max(0,Math.round(bal*100)/100));
  const broke=t>=T.empty;s1.bal.style.color=broke?'#FF8A7A':'#fff';
  // wallet motion: pops on income, shakes on drain
  const ent=P(t,0,.5,'back');let wy=lerp(1200,640,ent),ws=lerp(.6,1,ent),wr=0;
  for(const n of s1.inc){const k=t-n.t-.25;if(k>0&&k<.5)ws+=Math.sin(k/.5*Math.PI)*.07}
  if(t>T.drain0&&t<T.empty+.2)wr=Math.sin(t*40)*1.4;
  if(t>T.empty&&t<T.empty+.5)wr=Math.sin((t-T.empty)*50)*4*(1-(t-T.empty)/.5);
  const wsh=t>=T.bill0-.1?P(t,T.bill0-.1,T.bill0+.4,'inOut'):0;
  place(s1.wallet,{x:540,y:lerp(wy,980,wsh),r:wr,s:lerp(ws,.82,wsh)});
  // income notifs drop in from top then tuck away
  s1.inc.forEach((n,i)=>{const a=P(t,n.t,n.t+.4,'back'),b=P(t,T.drain0-.5,T.drain0-.1,'in');place(n.e,{x:540,y:lerp(-120,1000+i*150,a)+b*0,o:t<n.t?0:1-b,s:1-b*.2})});
  // expenses
  for(const x of s1.exp){const dt=t-x.t;if(dt<-.05||dt>1.2){x.e.style.display='none';continue}
   const a=P(t,x.t-.05,x.t+.2,'back');const fly=P(t,x.t+.42,x.t+1.1,'in');
   const yy=(EXP.indexOf(EXP.find(e=>e[2]===x.amt))%2?1200:1010)+(x.ry-.5)*40;
   place(x.e,{x:540+x.side*fly*1000,y:yy-fly*(180+x.ry*200),r:x.side*fly*25+(1-a)*-8*x.side,s:lerp(.3,1,a),o:1});
   // money leaking out
   if(dt>0&&dt<.9){const R=rnd(100+Math.round(x.t*100));for(let i=0;i<4;i++){const d=i*.1,k=dt-d;if(k<0||k>.7)continue;const vx=(R()-.5)*500+x.side*500,vy=-600-R()*400;coin(540+vx*k,820+vy*k+1400*k*k,22,k*16,1-k/.7)}}}
  // timer 5..1
  const tl=Math.ceil(T.empty-t);s1.timer.textContent=tl>0?String(Math.min(5,tl)):'0';
  place(s1.timer,{x:930,y:250,o:t<T.drain0-.3||t>T.empty+.25?0:1,s:lerp(.5,1,P(t,T.drain0-.3,T.drain0,'back'))*(1+.08*Math.max(0,Math.sin((t-T.drain0)*Math.PI*2))) ,r:Math.sin(t*12)*4});
  // Adu
  let v='happy-idle';if(t>=T.pay1+.3)v='excited-wave';if(t>=T.pay2+.3)v=(Math.floor(t*2.4)%2?'celebrating-wave':'celebrating-idle');if(t>=T.drain0+.6)v='confused-idle';if(t>=T.drain0+2.4)v='concern-idle';if(t>=T.bill0+1.3)v='concern-wave';
  const happyHop=t>T.pay2+.3&&t<T.drain0?Math.abs(Math.sin((t-T.pay2)*7))*60:0;
  const shake=t>=T.drain0+.6?Math.sin(t*26)*(t>T.empty?5:2.5):0;
  const aduIn=P(t,.2,.7,'back');
  const ay=lerp(2100,1600,aduIn)-happyHop+(t>=T.bill0?lerp(0,100,P(t,T.bill0-.1,T.bill0+.4)):0);
  const ax=t<T.bill0?540:lerp(540,780,P(t,T.bill0-.1,T.bill0+.4));
  s1.adu.set({v,x:ax,y:ay,r:shake,s:t>=T.bill0?lerp(1,.8,P(t,T.bill0-.1,T.bill0+.4)):1});
  place(s1.sweat,{x:ax+105,y:ay-110+((t*1.3)%1)*60,o:t>T.drain0+1.5?clamp(1-((t*1.3)%1)):0});
  // bill reminders stack
  s1.bills.forEach((n,i)=>{const a=P(t,n.t,n.t+.4,'back');place(n.e,{x:540,y:lerp(-150,300+i*170,a)+(t>n.t+.4?Math.sin((t-n.t)*30)*Math.exp(-(t-n.t-.4)*6)*6:0),o:t<n.t?0:1})});
  // particles
  if(t>T.pay1&&t<T.drain0)sparkles(t,3,22,[60,300,960,1200],'#FFD66B',P(t,T.pay1,T.pay1+.4));
  moneyRain(t,T.pay2+.3,40,77);
  confettiBurst(t,T.pay2+.3,540,640,70,21,1200);
 }
 // ===== S4 =====
 const S4=$('S4');wipe(S4,t,T.s4-.15,540,900);if(t>=T.s5+.5)S4.style.display='none';
 if(t>=T.s4-.15&&t<T.s5+.5){
  for(const b of s4.blobs)place(b.e,{x:b.x+Math.sin(t*.8+b.x)*20,y:b.y+Math.cos(t*.7+b.y)*24});
  const ein=P(t,T.s4,T.s4+.7,'back');const ry=lerp(-22,10,P(t,T.s4,T.s5,'inOut'));
  s4.phoneWrap.style.transform='translate('+lerp(305,330,0)+'px,'+(lerp(1500,500,ein)+Math.sin(t*1.6)*10)+'px) perspective(2000px) rotateY('+ry+'deg) rotateX(5deg) scale('+lerp(.7,.95,ein)+')';
  s4.glare.style.transform='translateX('+lerp(-300,300,P(t,T.s4,T.s5,'lin'))+'px)';
  s4.shots.bills.style.opacity=1-P(t,T.toHome,T.toHome+.3,'lin');s4.shots.home.style.opacity=P(t,T.toHome,T.toHome+.3,'lin');
  s4.hl.style.opacity=t>T.s4+1.2&&t<T.toHome?(.6+.4*Math.sin(t*8)):0;
  const app=(t0)=>P(t,t0,t0+.5,'back');
  s4.piso.set({v:t<T.s4+1.6?'excited-wave':(Math.floor(t*1.3)%2?'celebrating-idle':'happy-idle'),x:lerp(-200,170,app(T.s4+.5)),y:1080+Math.sin(t*2.4)*8,r:Math.sin(t*2)*4});
  s4.tiki.set({v:t>T.toHome-.4&&t<T.toHome+.6?'excited-wave':'happy-wave',x:lerp(1280,920,app(T.s4+.8)),y:760+Math.sin(t*2.2)*8,r:t>T.toHome-.4&&t<T.toHome+.3?Math.sin(t*60)*9:Math.sin(t*2)*3});
  s4.adu.set({v:'happy-wave',x:lerp(1280,900,app(T.s4+1.1)),y:1160+Math.sin(t*2)*8,r:Math.sin(t*2.3)*4});
  s4.checks.forEach((c,i)=>{const t0=T.check0+i*.55;const a=P(t,t0,t0+.45,'back');place(c,{x:540,y:1440+i*125+(1-a)*40,o:clamp(P(t,t0,t0+.2)),s:lerp(.7,1,a)})});
  if(t>T.s4)sparkles(t,6,16,[40,180,1000,1500],'#fff',.9);
  // piso coin drop
  for(let i=0;i<3;i++){const t0=T.s4+1.0+i*.18,dt=t-t0;if(dt>0&&dt<.5)coin(170+(i-1)*30,lerp(700,960,dt/.5),24,dt*12)}
 }
 // ===== S5 =====
 const S5=$('S5');wipe(S5,t,T.s5-.15,540,960);
 if(t>=T.s5-.15){
  for(const b of s5.blobs)place(b.e,{x:b.x+Math.sin(t*.7+b.x)*16,y:b.y+Math.cos(t*.6+b.y)*16});
  const lg=P(t,T.s5+.1,T.s5+.7,'back');place(s5.logo,{x:540,y:430,s:lerp(.6,1,lg),o:P(t,T.s5+.1,T.s5+.4,'out')});
  const row=[['doki',140,1180],['piso',330,1160],['adu',540,1190],['tiki',750,1160],['sunny',940,1180]];
  row.forEach(([n,x,y],i)=>{const t0=T.s5+.5+i*.1;const a=P(t,t0,t0+.5,'back');const v=n==='adu'?'happy-hold':n==='piso'?'celebrating-idle':n==='tiki'?'happy-wave':'happy-wave';
   s5.m[n].set({v,x,y:lerp(y+250,y,a)+Math.sin(t*2.4+i)*7,o:t<t0?0:1,s:lerp(.5,1,a),r:Math.sin(t*2.2+i)*4})});
  sparkles(t,9,18,[40,120,1000,1500],'#FFD66B',.8);
 }
 // ===== text =====
 showText(tx.pov,t,.15,T.drain0-.45,540,250,'up');
 showText(tx.rich,t,T.pay2+.5,T.drain0-.45,540,1340,'pop');
 showText(tx.five,t,T.drain0-.3,T.empty-.05,460,250,'up');
 showText(tx.left,t,T.empty+.05,T.bill0-.2,540,280,'pop');
 showText(tx.bills,t,T.bill0+1.2,T.s4-.25,540,1560,'pop');
 showText(tx.next,t,T.s4+.3,T.s5-.25,540,200,'up');
 showText(tx.tag,t,T.s5+.8,null,540,720,'up');
 showText(tx.cta,t,T.s5+1.6,null,540,1480,'pop');
 showText(tx.soon,t,T.s5+2.2,null,540,1610,'up');
};
window.ready=Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))]);
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, 'anim.html'), html);
console.log('anim.html', (html.length / 1e6).toFixed(1), 'MB');
