// "Thank you, beta testers" + "It's totally free" (20 s, 1080×1920). Builds anim.html; setTime(t) draws frame t.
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
  adu: ['happy-wave', 'excited-wave', 'celebrating-wave', 'celebrating-idle', 'happy-hold', 'thoughtful-idle', 'happy-idle'],
  piso: ['happy-idle', 'celebrating-idle', 'excited-wave', 'happy-wave'],
  tiki: ['excited-wave', 'happy-wave', 'celebrating-wave'],
  doki: ['happy-wave', 'excited-wave', 'celebrating-wave'],
  homi: ['happy-wave', 'celebrating-wave'],
  sunny: ['happy-wave', 'celebrating-idle'],
};
const MS = {};
for (const [m, vs] of Object.entries(VARIANTS)) for (const v of vs) MS[`${m}-${v}`] = svgURI(`assets/mascots/${m}/${m}-${v}.svg`);
const SHOT = { home: pngURI('store/screenshots/raw/1.png') };
const LOGO = svgURI('assets/branding/logo-symbol.svg');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:PJS;font-weight:800;src:url(data:font/ttf;base64,${font('plus-jakarta-sans', '800ExtraBold/PlusJakartaSans_800ExtraBold.ttf')})}
@font-face{font-family:PJS;font-weight:700;src:url(data:font/ttf;base64,${font('plus-jakarta-sans', '700Bold/PlusJakartaSans_700Bold.ttf')})}
@font-face{font-family:Inter;font-weight:600;src:url(data:font/ttf;base64,${font('inter', '600SemiBold/Inter_600SemiBold.ttf')})}
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#FAF8F3;font-family:Inter,'Noto Color Emoji'}
.layer{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden}
.a{position:absolute;left:0;top:0;will-change:transform,opacity}
.m{position:absolute;left:0;top:0;filter:drop-shadow(0 26px 22px rgba(23,43,54,.18))}
.m img{position:absolute;inset:0;width:100%;height:100%;display:none}
.cap{font:800 68px/1.12 PJS;color:#172B36;text-align:center;letter-spacing:-1px}
.pill{display:inline-block;font:800 44px/1 PJS;border-radius:999px;padding:22px 40px}
.row{width:800px;display:flex;gap:24px;align-items:center;background:#fff;border-radius:34px;padding:22px 28px;box-shadow:0 16px 34px rgba(23,43,54,.14);font:700 42px/1.2 PJS;color:#172B36}
.row .ic{flex:none;width:92px;height:92px;border-radius:26px;display:grid;place-items:center;font-size:52px}
</style></head><body>
<div class="layer" id="bg"></div>
<div class="layer" id="S1"></div>
<div class="layer" id="S2"></div>
<div class="layer" id="S3"></div>
<div class="layer" id="S4"></div>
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
const blobs=(L,list,op)=>list.map(([x,y,r,c])=>({x,y,e:mk(L,'div','a','width:'+r*2+'px;height:'+r*2+'px;border-radius:50%;background:'+c+';opacity:'+op)}));
const drift=(arr,t)=>{for(const b of arr)place(b.e,{x:b.x+Math.sin(t*.8+b.x)*20,y:b.y+Math.cos(t*.7+b.y)*24})};
const app=(t,t0)=>P(t,t0,t0+.5,'back');

// ===== S1: THANK YOU =====
const s1={b:blobs('S1',[[130,380,170,'#FFF1C2'],[960,300,150,'#E6E1F8'],[90,1500,200,'#C9F0DF'],[1000,1540,190,'#FFDCC8']],.7)};
s1.rays=mk('S1','div','a','width:2400px;height:2400px;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.55) 0deg 9deg,rgba(255,255,255,0) 9deg 24deg)');
s1.heart=mk('S1','div','a','width:520px;height:520px;display:grid;place-items:center;font-size:400px;line-height:1','💚');
s1.big=mk('S1','div','a','width:1040px;text-align:center;font:800 170px/0.95 PJS;letter-spacing:-5px;color:#174B49;text-shadow:0 8px 0 #fff,0 26px 40px rgba(23,43,54,.18)','THANK<br>YOU!');
s1.m={doki:new Mascot('S1','doki',190),piso:new Mascot('S1','piso',200),adu:new Mascot('S1','adu',290),tiki:new Mascot('S1','tiki',180),homi:new Mascot('S1','homi',180),sunny:new Mascot('S1','sunny',180)};

// ===== S2: what testers did =====
const s2={b:blobs('S2',[[120,430,180,'#DCEBFA'],[960,380,150,'#E6E1F8'],[110,1520,220,'#FFF1C2'],[980,1560,200,'#FFDCC8']],.7)};
s2.rows=[['🐞','You found the bugs','#FFDCC8'],['📱','You tested on <i>your</i> phones','#DCEBFA'],['💬','You shared honest feedback','#E6E1F8'],['🌱','You helped Adu grow','#C9F0DF']]
 .map(([ic,lb,c])=>mk('S2','div','a row','','<div class="ic" style="background:'+c+'">'+ic+'</div><div>'+lb+'</div>'));
s2.adu=new Mascot('S2','adu',250);s2.tiki=new Mascot('S2','tiki',180);

// ===== S3: totally free =====
const s3={b:blobs('S3',[[120,330,180,'#FFF1C2'],[960,300,150,'#C9F0DF'],[110,1560,200,'#E6E1F8'],[980,1520,200,'#DCEBFA']],.75)};
s3.rays=mk('S3','div','a','width:2400px;height:2400px;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.5) 0deg 9deg,rgba(255,255,255,0) 9deg 24deg)');
s3.badge=mk('S3','div','a','width:640px;height:640px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#3BB287,#2E9C74 50%,#1E7A5A);box-shadow:0 40px 70px rgba(23,73,73,.35),inset 0 0 0 18px rgba(255,255,255,.22);display:grid;place-items:center;text-align:center;color:#fff',
 '<div><div style="font:800 190px/0.9 PJS;letter-spacing:-6px">100%</div><div style="font:800 150px/1 PJS;letter-spacing:2px">FREE</div></div>');
s3.price=mk('S3','div','a','width:600px;text-align:center','<span style="display:inline-block;font:800 92px/1 PJS;color:#172B36;position:relative">₱0.00<span id="strike" style="position:absolute;left:-10px;top:50%;height:12px;border-radius:6px;background:#D2453A;width:0"></span></span>');
s3.strike=s3.price.querySelector('#strike');
s3.gp=mk('S3','div','a','width:1000px;text-align:center','<span class="pill" style="background:#172B36;color:#fff;font-size:44px;padding:22px 42px">▶&nbsp; Google Play</span>');
s3.q=mk('S3','div','a','width:460px;height:460px;border-radius:50%;background:#fff;box-shadow:0 30px 60px rgba(23,43,54,.16);display:grid;place-items:center;font-size:260px;line-height:1');
s3.piso=new Mascot('S3','piso',260);s3.adu=new Mascot('S3','adu',250);

// ===== S4: end card =====
const s4={b:blobs('S4',[[90,260,200,'#E6E1F8'],[1000,350,170,'#C9F0DF'],[60,1500,190,'#FFDCC8'],[1020,1450,210,'#FFF1C2']],.55)};
s4.logo=mk('S4','div','a','width:760px;height:330px;text-align:center','<img src="'+LOGO+'" style="width:180px;height:180px;filter:drop-shadow(0 18px 24px rgba(23,73,73,.25))"><div style="font:800 104px/1.1 PJS;color:#172B36;letter-spacing:-2px;margin-top:6px">Adulting<span style="color:#174B49">OS</span></div>');
s4.m={doki:new Mascot('S4','doki',170),piso:new Mascot('S4','piso',190),adu:new Mascot('S4','adu',260),tiki:new Mascot('S4','tiki',170),sunny:new Mascot('S4','sunny',170)};

// ===== text =====
const tx={
 to:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:62px">To all our <span style="background:#C9F0DF;border-radius:18px;padding:0 16px">beta testers</span>…</div>'),
 sal:mk('txt','div','a','width:1000px;text-align:center','<span class="pill" style="background:#174B49;color:#fff;font-size:60px">Maraming salamat! 💚</span>'),
 s2t:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:64px">Because of you,<br>AdultingOS got better 🙌</div>'),
 want:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:64px">Want to be part of it too? 👀</div>'),
 worry:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:72px;color:#174B49">Not to worry!</div>'),
 free:mk('txt','div','a','width:1000px','<div class="cap" style="font-size:54px">AdultingOS will be <span style="color:#2E9C74">TOTALLY FREE</span><br>on Google Play.</div>'),
 after:mk('txt','div','a','width:1000px','<div class="cap" style="font:700 42px/1.3 PJS;color:#2F4A57">Once testing is complete, download it<br>and try it at <b style="color:#174B49">no cost</b>! 🎉</div>'),
 tag:mk('txt','div','a','width:1000px','<div class="cap" style="font:700 50px/1.2 PJS;color:#174B49">Life is complicated.<br>Adulting shouldn\\'t be.</div>'),
 cta:mk('txt','div','a','width:1000px;text-align:center','<span class="pill" style="background:#2E9C74;color:#fff;font-size:54px;padding:26px 50px;box-shadow:0 18px 36px rgba(23,73,73,.28)">100% FREE · Coming soon</span>'),
 soon:mk('txt','div','a','width:1000px','<div class="cap" style="font:700 42px PJS;color:#2F4A57">on Google Play 💚 Thank you, testers!</div>'),
};
function showText(e,t,tin,tout,x,y,mode='up'){const a=P(t,tin,tin+.4,'back'),b=tout?P(t,tout,tout+.3,'in'):0;const o=clamp(P(t,tin,tin+.25,'out')-b);
 place(e,{x,y:y+(mode==='up'?(1-a)*40:0)-b*20,s:mode==='pop'?lerp(.4,1,a):1,o})}

// ===== particles =====
const cx=$('fx').getContext('2d');
const PAL=['#174B49','#C9F0DF','#E6E1F8','#FFDCC8','#DCEBFA','#FFF1C2','#2E9C74','#F6B38E'];
function star(x,y,r,a,col){cx.save();cx.globalAlpha=a;cx.fillStyle=col;cx.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.32:r;const an=i*Math.PI/4;cx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr)}cx.closePath();cx.fill();cx.restore()}
function sparkles(t,seed,n,box,col='#FFD66B',o=1){const R=rnd(seed);for(let i=0;i<n;i++){const x=box[0]+R()*box[2],y=box[1]+R()*box[3],ph=R()*6.28,sp=2+R()*3,r=8+R()*14;const a=Math.max(0,Math.sin(t*sp+ph));star(x,y,r*a,a*o,i%3?col:'#fff')}}
function heartP(x,y,s,a,col){cx.save();cx.globalAlpha=a;cx.fillStyle=col;cx.translate(x,y);cx.scale(s,s);cx.beginPath();cx.moveTo(0,8);cx.bezierCurveTo(-22,-8,-12,-26,0,-14);cx.bezierCurveTo(12,-26,22,-8,0,8);cx.fill();cx.restore()}
function hearts(t,t0,t1,n,seed){if(t<t0)return;const R=rnd(seed);const HC=['#2E9C74','#F6B38E','#E07A9A','#9FDCC3','#B9A8F0'];for(let i=0;i<n;i++){const st=t0+R()*(t1-t0),x0=60+R()*960,sp=220+R()*200,sw=R()*6.28,s=1.2+R()*1.6;const dt=t-st;if(dt<0)continue;const y=1980-dt*sp;if(y<-60)continue;heartP(x0+Math.sin(dt*2+sw)*40,y,s,clamp(dt*3)*.9,HC[i%HC.length])}}
function confettiBurst(t,t0,x,y,n,seed,spd=900){const dt=t-t0;if(dt<0||dt>3)return;const R=rnd(seed);for(let i=0;i<n;i++){const an=-Math.PI/2+(R()-.5)*2.6,v=spd*(.4+R()*.8);const px=x+Math.cos(an)*v*dt*.9,py=y+Math.sin(an)*v*dt+900*dt*dt*.9;cx.save();cx.globalAlpha=clamp(1-(dt-2.2)/.8);cx.translate(px,py);cx.rotate(R()*6+dt*(R()-.5)*14);cx.fillStyle=PAL[i%PAL.length];cx.beginPath();if(R()<.5)cx.roundRect(-9,-5,18,10,3);else cx.arc(0,0,7,0,6.28);cx.fill();cx.restore()}}
function confettiRain(t,t0,t1,n,seed,speed=260){if(t<t0)return;const R=rnd(seed);for(let i=0;i<n;i++){const x0=R()*1080,st=t0+R()*(t1-t0-1),sp=speed*(.7+R()*.6),sw=R()*6.28;const dt=t-st;if(dt<0)continue;const y=-30+dt*sp;if(y>1960)continue;cx.save();cx.translate(x0+Math.sin(dt*2+sw)*40,y);cx.rotate(dt*3+sw);cx.fillStyle=PAL[i%PAL.length];cx.beginPath();cx.roundRect(-9,-5,18,10,3);cx.fill();cx.restore()}}
function wipe(el,t,t0,x,y){const r=P(t,t0,t0+.5,'inOut')*1500;el.style.clipPath=r>=1499?'none':'circle('+r+'px at '+x+'px '+y+'px)';el.style.display=t<t0?'none':'block'}

window.setTime=function(t){
 cx.clearRect(0,0,1080,1920);
 $('bg').style.background=t<T.s2?'radial-gradient(circle at 50% 40%,#FFFDF8,#FFF1E4 50%,#E9E3FA)':t<T.s3?'linear-gradient(180deg,#C9F0DF,#DCEBFA)':t<T.s4?'radial-gradient(circle at 50% 45%,#FFFBEA,#FFF1C2 45%,#C9F0DF)':'#FAF8F3';
 // ===== S1 =====
 const S1=$('S1');S1.style.display=t<T.s2+.5?'block':'none';
 if(t<T.s2+.5){
  drift(s1.b,t);place(s1.rays,{x:540,y:860,r:t*8,o:P(t,T.thanks-.1,T.thanks+.4)*.9});
  place(s1.heart,{x:540,y:860,s:P(t,T.thanks-.2,T.thanks+.3,'back')*(1+.05*Math.sin(t*8)),o:P(t,T.thanks-.2,T.thanks)*.25});
  const k=P(t,T.thanks,T.thanks+.5,'back');const sq=t>T.thanks+.3?Math.exp(-(t-T.thanks-.3)*6)*Math.sin((t-T.thanks-.3)*22):0;
  place(s1.big,{x:540,y:860,s:lerp(.2,1,k)*(1+.02*Math.sin(t*4)),sx:1+sq*.05,sy:1-sq*.06,o:t<T.thanks?0:1});
  s1.m.adu.set({v:t<T.thanks?'happy-wave':(Math.floor(t*2)%2?'celebrating-wave':'excited-wave'),x:540,y:lerp(2100,1440,app(t,.2))-(t>T.thanks?Math.abs(Math.sin((t-T.thanks)*6))*50:0),r:Math.sin(t*3)*4});
  const ring=[['doki',150,1560],['piso',330,1640],['tiki',760,1640],['homi',940,1560],['sunny',880,420]];
  ring.forEach(([n,x,y],i)=>{const t0=T.thanks+.2+i*.1;const a=app(t,t0);const v=n==='piso'?'celebrating-idle':n==='sunny'?'celebrating-idle':(Math.floor(t*1.6+i)%2?'celebrating-wave':'happy-wave');
   s1.m[n].set({v,x,y:lerp(y+300,y,a)+Math.sin(t*2.4+i)*8,o:t<t0?0:1,s:lerp(.5,1,a),r:Math.sin(t*2.2+i)*5})});
  confettiBurst(t,T.thanks,540,860,110,21,1500);confettiRain(t,T.thanks+.2,T.s2+.5,80,41,320);
  hearts(t,.3,T.s2,26,5);
  if(t>T.thanks)sparkles(t,3,20,[60,200,960,1300],'#FFD66B');
 }
 // ===== S2 =====
 const S2=$('S2');wipe(S2,t,T.s2-.15,540,900);if(t>=T.s3+.5)S2.style.display='none';
 if(t>=T.s2-.15&&t<T.s3+.5){
  drift(s2.b,t);
  s2.rows.forEach((r,i)=>{const t0=T.s2+.6+i*.55;const a=P(t,t0,t0+.45,'back');place(r,{x:540+(1-a)*(i%2?600:-600),y:560+i*170,o:t<t0?0:1,r:(1-a)*(i%2?8:-8)})});
  s2.adu.set({v:t<T.s2+2.8?'happy-hold':'celebrating-wave',x:lerp(-200,300,app(t,T.s2+.3)),y:1450+Math.sin(t*2.2)*8,r:Math.sin(t*2)*4});
  s2.tiki.set({v:'excited-wave',x:lerp(1280,800,app(t,T.s2+.5)),y:1440+Math.sin(t*2.6)*8,r:Math.sin(t*2.4)*5});
  for(let i=0;i<4;i++){const t0=T.s2+.95+i*.55;if(t>t0&&t<t0+.7)sparkles(t,50+i,8,[180,520+i*170-70,720,140],'#FFD66B',1-(t-t0)/.7)}
  hearts(t,T.s2+.4,T.s3,14,8);
 }
 // ===== S3 =====
 const S3=$('S3');wipe(S3,t,T.s3-.15,540,900);if(t>=T.s4+.5)S3.style.display='none';
 if(t>=T.s3-.15&&t<T.s4+.5){
  drift(s3.b,t);place(s3.rays,{x:540,y:900,r:t*10,o:P(t,T.free-.1,T.free+.4)*.85});
  const k=P(t,T.free,T.free+.55,'back');const sq=t>T.free+.4?Math.exp(-(t-T.free-.4)*6)*Math.sin((t-T.free-.4)*22):0;
  place(s3.badge,{x:540,y:900,s:lerp(.1,1,k)*(1+.025*Math.sin(t*5)),sx:1+sq*.05,sy:1-sq*.05,r:lerp(-30,0,k)+Math.sin(t*2)*2,o:t<T.free?0:1});
  s3.q.textContent=t<T.worry?'🙋':'😉';const qk=P(t,T.s3+.4,T.s3+.9,'back'),qo=P(t,T.free-.25,T.free,'in');const pop=t>T.worry&&t<T.worry+.4?Math.sin((t-T.worry)/.4*Math.PI)*.15:0;
  place(s3.q,{x:540,y:900+Math.sin(t*2)*12,s:lerp(.3,1,qk)*(1+pop)*(1-qo*.6),r:Math.sin(t*2.4)*6,o:t<T.s3+.4?0:1-qo});
  place(s3.gp,{x:540,y:1290,o:P(t,T.free+1,T.free+1.3),s:lerp(.6,1,P(t,T.free+1,T.free+1.4,'back'))});
  place(s3.price,{x:540,y:1290,o:0});
  s3.piso.set({v:t<T.free?'excited-wave':(Math.floor(t*1.5)%2?'celebrating-idle':'happy-idle'),x:lerp(-200,180,app(t,T.s3+.3)),y:1560+Math.sin(t*2.4)*8-(t>T.free&&t<T.free+.5?Math.sin((t-T.free)/.5*Math.PI)*80:0),r:Math.sin(t*2)*4});
  s3.adu.set({v:t<T.worry?'thoughtful-idle':t<T.free?'happy-idle':'celebrating-wave',x:lerp(1280,900,app(t,T.s3+.5)),y:1560+Math.sin(t*2)*8-(t>T.free&&t<T.free+.5?Math.sin((t-T.free-.05)/.5*Math.PI)*80:0),r:Math.sin(t*2.3)*4});
  confettiBurst(t,T.free+.1,540,900,120,31,1500);
  if(t>T.free)sparkles(t,9,24,[40,200,1000,1400],'#FFD66B');
 }
 // ===== S4 =====
 const S4=$('S4');wipe(S4,t,T.s4-.15,540,960);
 if(t>=T.s4-.15){
  drift(s4.b,t);
  const lg=P(t,T.s4+.1,T.s4+.7,'back');place(s4.logo,{x:540,y:430,s:lerp(.6,1,lg),o:P(t,T.s4+.1,T.s4+.4,'out')});
  const row=[['doki',140,1180],['piso',330,1160],['adu',540,1190],['tiki',750,1160],['sunny',940,1180]];
  row.forEach(([n,x,y],i)=>{const t0=T.s4+.5+i*.1;const a=app(t,t0);const v=n==='adu'?'happy-wave':n==='piso'?'celebrating-idle':'happy-wave';
   s4.m[n].set({v,x,y:lerp(y+250,y,a)+Math.sin(t*2.4+i)*7,o:t<t0?0:1,s:lerp(.5,1,a),r:Math.sin(t*2.2+i)*4})});
  sparkles(t,12,18,[40,120,1000,1500],'#FFD66B',.8);hearts(t,T.s4+.5,T.dur,14,12);
 }
 // ===== text =====
 showText(tx.to,t,.3,T.s2-.3,540,300,'up');
 showText(tx.sal,t,T.thanks+1.1,T.s2-.3,540,1260,'pop');
 showText(tx.s2t,t,T.s2+.2,T.s3-.3,540,260,'up');
 showText(tx.want,t,T.s3+.2,T.worry-.1,540,330,'up');
 showText(tx.worry,t,T.worry,T.free+1.0,540,330,'pop');
 showText(tx.free,t,T.free+1.1,T.s4-.3,540,300,'up');
 showText(tx.after,t,T.free+1.8,T.s4-.3,540,1440,'up');
 showText(tx.tag,t,T.s4+.8,null,540,720,'up');
 showText(tx.cta,t,T.s4+1.5,null,540,1470,'pop');
 showText(tx.soon,t,T.s4+2.1,null,540,1600,'up');
};
window.ready=Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))]);
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, 'anim.html'), html);
console.log('anim.html', (html.length / 1e6).toFixed(1), 'MB');
