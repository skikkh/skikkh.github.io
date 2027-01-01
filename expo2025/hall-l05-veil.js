// ①「40億年 幸せの旅」の幕。西の帯は弧長0–54m、東の帯は54–108m。1段18m×高さ5mで6段に収める。
// 絵は会期中の映像と報道写真で確認した場面を描き起こしたもの。文は判読できた行だけを入れる。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import {T,seeded,write as ink,track} from './hall-l05-kit.js'
import {air,vert,varying} from './light.js'
import {common} from './hall-l05-kit.js'
import {screenWest,screenEast,at} from './hall-l05-plan.js'

export const VEIL={row:18,rows:6,high:5,east:54}
// 場面の文字は、筆触を重ねたあとで入れる。
let later=null
const write=(...a)=>{later?later.push(a):ink(...a)}
const pi=Math.PI
export const grad=(x,x0,y0,x1,y1,...stops)=>{const g=x.createLinearGradient(x0,y0,x1,y1);stops.forEach(([t,c])=>g.addColorStop(t,c));return g}
export const halo=(x,cx,cy,r,...stops)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);stops.forEach(([t,c])=>g.addColorStop(t,c));x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r)}
export const poly=(x,list,c)=>{x.beginPath();list.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle=c;x.fill()}
export const line=(x,list,c,w=2)=>{x.beginPath();list.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.stroke()}
export const oval=(x,a,b,r,s,c,t=0)=>{x.beginPath();x.ellipse(a,b,r,s,t,0,2*pi);x.fillStyle=c;x.fill()}
const ridge=(x,w,h,y,amp,c,rnd,n=9)=>{
 const list=[[0,h]];for(let i=0;i<=n;i++)list.push([w*i/n,y-amp*rnd()]);list.push([w,h]);poly(x,list,c)
}
// 同じ色の透明。
const clear=c=>c[0]==='#'?`rgba(${(c.length<5?[...c.slice(1)].map(v=>v+v):[1,3,5].map(i=>c.slice(i,i+2))).map(v=>parseInt(v,16)).join()},0)`:c.replace(/,[^,]*\)$/,',0)')
// 縁をぼかした楕円の陰や光。
export const soft=(x,a,b,r,s,c,core=.35,t=0)=>{x.save();x.translate(a,b);x.rotate(t);x.scale(1,s/r);const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,c);g.addColorStop(core,c);g.addColorStop(1,clear(c));x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r);x.restore()}
// 滑らかにつないだ線と閉じた面。
export const bend=(x,l,c,w=2)=>{x.beginPath();x.moveTo(...l[0]);for(let i=1;i<l.length-1;i++){const a=l[i],b=l[i+1],e=i===l.length-2;x.quadraticCurveTo(a[0],a[1],e?b[0]:(a[0]+b[0])/2,e?b[1]:(a[1]+b[1])/2)}if(l.length<3)x.lineTo(...l.at(-1));x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.stroke()}
export const blob=(x,l,c)=>{const n=l.length,m=i=>[(l[i%n][0]+l[(i+1)%n][0])/2,(l[i%n][1]+l[(i+1)%n][1])/2];x.beginPath();x.moveTo(...m(0));for(let i=1;i<=n;i++)x.quadraticCurveTo(...l[i%n],...m(i));x.closePath();x.fillStyle=c;x.fill()}
// 描いた面の色を拾い、短い筆触を重ねて平らな塗りを崩す。
export function brush(x,w,h,rnd,n=900,size=16,alpha=.32){
 const m=x.getTransform?.();if(!m||!(m.a>0))return
 const W=120,H=Math.max(8,Math.round(W*h/w)),t=document.createElement('canvas');t.width=W;t.height=H
 const z=t.getContext('2d',{willReadFrequently:true});z.drawImage(x.canvas,m.e,m.f,m.a*w,m.d*h,0,0,W,H);const d=z.getImageData(0,0,W,H).data
 x.save();x.lineCap='round'
 for(let i=0;i<n;i++){
  const a=rnd(),b=rnd(),k=((b*H|0)*W+(a*W|0))*4,v=.82+.36*rnd(),l=size*(.5+1.1*rnd()),g=(rnd()-.5)*1.5,c=Math.cos(g)*l,e=Math.sin(g)*l,p=a*w,q=b*h,f=j=>Math.min(255,d[k+j]*v)|0
  x.strokeStyle=`rgba(${f(0)},${f(1)},${f(2)},${alpha})`;x.lineWidth=size*(.14+.34*rnd());x.beginPath();x.moveTo(p-c,q-e);x.quadraticCurveTo(p+(rnd()-.5)*l,q+(rnd()-.5)*l,p+c,q+e);x.stroke()
 }
 x.restore();t.width=t.height=1
}
// 人物。丸みのある手足と胴に、右側の陰を重ねる。
export function person(x,px,py,s,{skin='#c98d62',top='#d9d2c2',low='#4a4a52',hair='#17130f',pose=0}={}){
 x.save();x.translate(px,py);x.scale(s,s)
 const limb=(c,w,...p)=>{bend(x,p,c,w);bend(x,p.map(([a,b])=>[a+w*.24,b]),'rgba(10,8,14,.26)',w*.46)}
 for(const e of [-1,1]){limb(low,.13,[e*.07,-.50],[e*.085,-.26],[e*.08,-.05]);bend(x,[[e*.075-.03,-.018],[e*.075+.045,-.018]],'#241f1c',.05)}
 const body=()=>{x.beginPath();x.moveTo(-.135,-.44);x.quadraticCurveTo(-.145,-.7,-.195,-.86);x.quadraticCurveTo(-.1,-.955,0,-.955);x.quadraticCurveTo(.1,-.955,.195,-.86);x.quadraticCurveTo(.145,-.7,.135,-.44);x.closePath()}
 body();x.fillStyle=top;x.fill();body();x.fillStyle=grad(x,-.19,0,.2,0,[0,'rgba(255,255,255,.16)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(8,8,16,.34)']);x.fill()
 const arms=pose===1?[[.175,-.85],[.28,-.92],[.31,-1.06],[.33,-1.2],[.29,-1.38]]:pose===2?[[.175,-.85],[.26,-.76],[.33,-.68],[.44,-.62],[.54,-.70]]:[[.175,-.85],[.235,-.74],[.235,-.64],[.245,-.52],[.21,-.42]]
 for(const e of [-1,1]){const p=arms.map(([a,b])=>[pose===2&&e<0?-a*.55:e*a,pose===2&&e<0?b+.12:b]);limb(top,.088,p[0],p[1],p[2]);limb(skin,.062,p[2],p[3],p[4])}
 bend(x,[[0,-.94],[0,-1.0]],skin,.075);oval(x,0,-1.09,.098,.122,skin);soft(x,.05,-1.08,.07,.12,'rgba(30,10,10,.28)')
 blob(x,[[-.115,-1.09],[-.12,-1.2],[-.04,-1.255],[.06,-1.25],[.12,-1.19],[.115,-1.08],[.075,-1.15],[0,-1.175],[-.07,-1.15]],hair);x.restore()
}
function fire(x,cx,by,s,rnd){
 x.save();x.globalCompositeOperation='lighter';halo(x,cx,by-.5*s,s*1.5,[0,'rgba(255,150,40,.75)'],[.35,'rgba(240,90,20,.38)'],[1,'rgba(180,40,0,0)'])
 for(let i=0;i<34;i++){
  const a=cx+(rnd()-.5)*s*.8,h=s*(.35+rnd()*.95)*(1-Math.abs(a-cx)/s),w=s*(.05+.09*rnd())
  x.beginPath();x.moveTo(a-w,by);x.quadraticCurveTo(a-w*1.4,by-h*.5,a+(rnd()-.5)*w*2,by-h);x.quadraticCurveTo(a+w*1.5,by-h*.45,a+w,by);x.closePath()
  x.fillStyle=['rgba(255,220,110,.42)','rgba(255,150,40,.4)','rgba(235,75,20,.35)'][i%3];x.fill()
 }
 x.restore()
 for(let i=0;i<5;i++)line(x,[[cx+(i-2)*s*.2-s*.25,by+4],[cx+(2-i)*s*.2+s*.2,by-s*.1]],'#2b160b',s*.055)
}
export function leaves(x,cx,cy,r,colors,rnd,n=70){
 for(let i=0;i<n;i++){
  const a=rnd()*2*pi,d=Math.sqrt(rnd())*r,s=r*(.10+.16*rnd());oval(x,cx+Math.cos(a)*d,cy+Math.sin(a)*d*.72,s,s*.55,colors[(rnd()*colors.length)|0],a)
 }
}
// 輪郭のない雲や煙。
export const cloud=(x,cx,cy,s,c,rnd)=>{for(let i=0;i<11;i++){const r=s*(.36+.40*rnd());soft(x,cx+(rnd()-.5)*s*2.2,cy+(rnd()-.62)*s*.42,r,r*.56,c,.4)}}
const society=(x,n,jp,en,px,py,s=1)=>{
 write(x,'Society '+n,px,py,58*s,'#fff',{weight:800,family:'"Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif'})
 write(x,jp,px,py+36*s,25*s,'#fff',{weight:700});write(x,en,px+2,py+55*s,12.5*s,'rgba(255,255,255,.92)',{weight:600})
}

const scenes={
 volcano(x,w,h,rnd){
  x.fillStyle=grad(x,0,0,0,h,[0,'#15121f'],[.3,'#4a1d2c'],[.62,'#b33a1c'],[1,'#e2621f']);x.fillRect(0,0,w,h)
  const cx=w*.46,cy=h*.40
  halo(x,cx,cy,h*.95,[0,'rgba(255,240,170,1)'],[.12,'rgba(255,186,60,.95)'],[.4,'rgba(240,92,24,.6)'],[1,'rgba(120,20,10,0)'])
  for(let i=0;i<26;i++){const a=-pi*(.12+.76*rnd()),l=h*(.35+.6*rnd());cloud(x,cx+Math.cos(a)*l*.8,cy+Math.sin(a)*l*.5,30+60*rnd(),['rgba(60,24,30,.38)','rgba(240,110,40,.22)','rgba(120,44,30,.36)'][i%3],rnd)}
  poly(x,[[0,h],[0,h*.86],[w*.22,h*.66],[cx-46,cy+34],[cx-14,cy+20],[cx+20,cy+22],[cx+52,cy+40],[w*.72,h*.66],[w,h*.88],[w,h]],'#2a0f0d')
  x.save();x.globalCompositeOperation='lighter'
  for(let i=0;i<150;i++){
   const a=-pi*rnd(),l=h*(.18+.86*rnd()),bx=cx+Math.cos(a)*l*1.1,by=cy+Math.sin(a)*l*.55
   x.beginPath();x.moveTo(cx,cy+18);x.quadraticCurveTo(cx+Math.cos(a)*l*.7,cy+Math.sin(a)*l*.95,bx+Math.cos(a)*l*.34,by+l*.42);x.strokeStyle=`rgba(255,${120+110*rnd()|0},${40+60*rnd()|0},${.14+.42*rnd()})`;x.lineWidth=1+3*rnd();x.stroke()
  }
  for(let i=0;i<22;i++){let a=cx+(rnd()-.5)*70,b=cy+26;const list=[[a,b]],s=(a-cx)*.02;while(b<h){a+=s*16+(rnd()-.5)*22;b+=20;list.push([a,b])}line(x,list,`rgba(255,${120+80*rnd()|0},30,.62)`,2+5*rnd())}
  x.restore()
 },
 jungle(x,w,h,rnd){
  x.fillStyle=grad(x,0,0,w,h,[0,'#d8772a'],[.22,'#5a3f1c'],[.5,'#12301c'],[1,'#0a2015']);x.fillRect(0,0,w,h)
  halo(x,w*.05,h*.35,h*.55,[0,'rgba(255,180,70,.9)'],[1,'rgba(255,120,30,0)'])
  for(let j=0;j<5;j++)for(let i=0;i<9;i++)leaves(x,w*rnd(),h*(.12+.2*j)+20*rnd(),48+50*rnd(),[['#17452a','#1e5a34','#0f3320'],['#123a24','#1b5230','#2f6b38'],['#0c2a1a','#17472a','#37733c'],['#0a2114','#14391f','#256033'],['#06170d','#0d2615','#1d4a28']][j],rnd,34)
  for(let i=0;i<8;i++){const a=w*rnd();line(x,[[a,h],[a+8,h*.5],[a-10,0]],'#07130c',7+16*rnd())}
  // 長い首の恐竜と、近くの大きな頭。
  x.save();x.translate(w*.56,h*.99);x.scale(h/520,h/520)
  x.beginPath();x.moveTo(-190,0);x.bezierCurveTo(-190,-120,-60,-190,20,-180);x.bezierCurveTo(70,-190,84,-300,120,-356);x.bezierCurveTo(142,-392,206,-392,212,-364);x.bezierCurveTo(216,-346,178,-342,162,-330);x.bezierCurveTo(130,-260,132,-150,92,-92);x.bezierCurveTo(80,-60,84,-30,84,0);x.closePath();x.fillStyle='#3d5a33';x.fill();line(x,[[176,-368],[178,-367]],'#e8d060',7)
  for(let i=0;i<40;i++)oval(x,-150+rnd()*230,-20-rnd()*130,4+7*rnd(),3+4*rnd(),'rgba(20,40,20,.45)');x.restore()
 },
 rock(x,w,h,rnd){
  // 黄と橙の岩肌に残る線画。下は焚き火と、枝に刺して炙る肉。
  x.fillStyle=grad(x,0,0,w,h*.9,[0,'#7a3412'],[.3,'#c9741e'],[.6,'#bda32a'],[1,'#7e5a1c']);x.fillRect(0,0,w,h)
  for(let i=0;i<620;i++){const a=w*rnd(),b=h*rnd(),l=8+50*rnd();line(x,[[a,b],[a+l*.6,b-l*.25+18*(rnd()-.5)],[a+l,b+14*(rnd()-.5)]],rnd()>.5?'rgba(60,28,12,.26)':'rgba(255,225,130,.2)',1+3*rnd())}
  const ink='rgba(80,26,10,.85)'
  const ox=(a,b,s,f=1)=>{line(x,[[0,0],[12,-22],[44,-34],[92,-28],[126,-38],[146,-22],[136,-6],[120,2],[116,34],[106,34],[102,8],[42,10],[36,36],[26,36],[24,8],[6,12],[0,0]].map(([p,q])=>[a+p*s*f,b+q*s]),ink,3.4);line(x,[[a+140*s*f,b-26*s],[a+156*s*f,b-48*s],[a+170*s*f,b-46*s]],ink,3)}
  ox(w*.10,h*.52,1.0);ox(w*.52,h*.30,1.2,1);ox(w*.95,h*.50,.9,-1)
  for(let i=0;i<5;i++){const a=w*(.36+.09*i),b=h*.60-10*(i%2);line(x,[[a,b],[a+4,b-30],[a-8,b-14]],ink,3);line(x,[[a+4,b-30],[a+22,b-40]],ink,2.4);oval(x,a+5,b-38,5,6,ink)}
  for(const [a,b] of [[w*.44,h*.16],[w*.90,h*.18]]){x.save();x.globalAlpha=.6;oval(x,a,b,15,18,'#5a1c0c');for(let i=0;i<5;i++)line(x,[[a,b],[a-24+12*i,b-38+Math.abs(i-2)*6]],'#5a1c0c',7);x.restore()}
  x.fillStyle=grad(x,0,h*.56,0,h,[0,'rgba(44,16,8,0)'],[.45,'rgba(50,18,8,.82)'],[1,'#160805']);x.fillRect(0,h*.56,w,h*.44)
  fire(x,w*.66,h*.97,h*.40,rnd)
  for(const l of [[[w*.02,h],[w*.20,h*.78],[w*.52,h*.70]],[[w*.20,h*.78],[w*.16,h*.62],[w*.26,h*.54]],[[w*.98,h],[w*.90,h*.76],[w*.96,h*.62]]])bend(x,l,'#24130a',9)
  for(const [a,b,k] of [[.34,.75,1],[.84,.82,.8]]){oval(x,w*a,h*b,62*k,24*k,'#6d2414',-.12);oval(x,w*a,h*b-3*k,52*k,17*k,'#b64a2e',-.12);soft(x,w*a-8*k,h*b-8*k,38*k,9*k,'rgba(255,190,150,.75)');oval(x,w*a+30*k,h*b,9*k,7*k,'#f0dcc6')}
  write(x,'人類は、40万年にわたる歴史の中で',w*.07,h*.34,25,'#fff');write(x,'「幸せ」のバージョンアップを続けている',w*.07,h*.42,25,'#fff')
 },
 campfire(x,w,h,rnd){
  // 夜の水辺。皮衣の人が膝をつき、白く光る水へ手を伸ばす。
  x.fillStyle=grad(x,0,0,0,h,[0,'#0b0e14'],[.5,'#20262c'],[1,'#0b0c0f']);x.fillRect(0,0,w,h)
  for(let i=0;i<26;i++)cloud(x,w*rnd(),h*(.1+.6*rnd()),50+60*rnd(),['rgba(60,68,74,.20)','rgba(20,24,30,.34)','rgba(110,96,76,.12)'][i%3],rnd)
  for(let i=0;i<9;i++){const a=w*(.02+.12*i),t=h*(.50+.24*rnd());blob(x,[[a-46,h],[a-34,t+40],[a,t],[a+44,t+34],[a+58,h]],['#14171a','#1d1f20','#0f1114'][i%3])}
  soft(x,w*.70,h*.80,h*.52,h*.34,'rgba(150,176,196,.34)');soft(x,w*.82,h*.90,h*.34,h*.10,'rgba(236,248,255,.95)');oval(x,w*.82,h*.905,h*.20,h*.030,'#f4fbff')
  const W=(a,b)=>[w*.60+a*h*.0023,h*.95+b*h*.0023]
  blob(x,[[-78,4],[66,6],[74,-40],[34,-86],[30,-150],[-24,-160],[-50,-102],[-84,-44]].map(q=>W(...q)),'#7c3a16');blob(x,[[14,2],[62,4],[70,-40],[34,-86],[30,-148],[8,-150]].map(q=>W(...q)),'rgba(246,160,84,.62)')
  for(let i=0;i<60;i++){const p=-70+130*rnd(),q=-150*rnd();line(x,[W(p,q),W(p-4,q+14)],'rgba(30,12,4,.32)',2)}
  bend(x,[W(-16,-138),W(34,-92),W(96,-46)],'#a9693f',h*.034);bend(x,[W(22,-140),W(70,-102),W(112,-54)],'#e0a878',h*.034);oval(x,...W(16,-186),h*.040,h*.050,'#dba67c');blob(x,[[-26,-150],[-32,-196],[-4,-222],[30,-216],[38,-196],[18,-200],[4,-184],[-6,-150]].map(q=>W(...q)),'#17100c');line(x,[W(26,-188),W(33,-187)],'#2a1610',2.4)
  society(x,'1.0','生きているだけで、幸せだった時代。','A time when just being alive was a joy.',w*.045,h*.36,.82)
 },
 mammoth(x,w,h,rnd){
  x.fillStyle=grad(x,0,0,w*.6,h,[0,'#e2762a'],[.45,'#9a3c62'],[1,'#3a2566']);x.fillRect(0,0,w,h)
  halo(x,w*.42,h*.32,h*.6,[0,'rgba(255,214,90,.95)'],[.5,'rgba(255,150,50,.42)'],[1,'rgba(255,100,40,0)'])
  ridge(x,w,h,h*.66,h*.2,'#5b2f5e',rnd,10);poly(x,[[0,h],[0,h*.86],[w,h*.82],[w,h]],'#2a1733')
  const beast=(a,b,s,c,f)=>{x.save();x.translate(a,b);x.scale(s*f,s);x.beginPath();x.moveTo(-120,0);x.lineTo(-126,-110);x.bezierCurveTo(-140,-190,-60,-216,0,-204);x.bezierCurveTo(20,-262,96,-268,110,-206);x.bezierCurveTo(128,-150,116,-110,124,-40);x.lineTo(110,-30);x.bezierCurveTo(96,-80,96,-110,84,-128);x.lineTo(70,-90);x.lineTo(70,0);x.lineTo(34,0);x.lineTo(28,-74);x.lineTo(-64,-70);x.lineTo(-70,0);x.closePath();x.fillStyle=c;x.fill();x.beginPath();x.moveTo(98,-140);x.quadraticCurveTo(190,-110,196,-196);x.strokeStyle='#f3e6c6';x.lineWidth=11;x.stroke();for(let i=0;i<60;i++){const p=-120+220*rnd(),q=-190+110*rnd();line(x,[[p,q],[p-4,q+22+20*rnd()]],'rgba(20,8,10,.28)',2)}oval(x,72,-196,4,5,'#fff');x.restore()}
  beast(w*.42,h*.93,h/330,'#8a5a24',1);beast(w*.83,h*.90,h/520,'#6a3f3c',-1)
  for(let i=0;i<5;i++)person(x,w*(.05+.055*i),h*.95,h*.17,{skin:'#3b1b26',top:'#3b1b26',low:'#3b1b26',hair:'#3b1b26',pose:i%3})
 },
 paddy(x,w,h,rnd){
  x.fillStyle=grad(x,0,0,0,h,[0,'#dfeaf0'],[.25,'#a9c8c0'],[.4,'#3f7a45']);x.fillRect(0,0,w,h)
  ridge(x,w,h,h*.34,h*.24,'#5d8a63',rnd,8);for(let i=0;i<24;i++)leaves(x,w*rnd(),h*(.17+.16*rnd()),40+30*rnd(),['#1f5a2c','#2c7237','#18481f','#4b8b45'],rnd,30)
  const hut=(a,b,s)=>{poly(x,[[a-74*s,b],[a-24*s,b-92*s],[a+30*s,b-98*s],[a+78*s,b]],'#8d7340');for(let i=0;i<26;i++){const t=rnd();line(x,[[a-22*s+50*s*t,b-92*s],[a-72*s+148*s*t,b]],'rgba(60,42,16,.42)',2*s)}poly(x,[[a-46*s,b],[a+50*s,b],[a+46*s,b+34*s],[a-42*s,b+34*s]],'#4c3318');line(x,[[a-30*s,b-98*s],[a+38*s,b-104*s]],'#5c451f',9*s);for(const p of [-52,56])line(x,[[a+p*s,b],[a+p*s,b+52*s]],'#4c3318',6*s)}
  hut(w*.12,h*.46,1.05);hut(w*.40,h*.42,1.3);hut(w*.70,h*.45,1.1);hut(w*.92,h*.43,1.2)
  x.fillStyle=grad(x,0,h*.54,0,h,[0,'#6fae3b'],[1,'#8ed04b']);x.fillRect(0,h*.55,w,h*.45)
  for(let i=0;i<5;i++){const y=h*(.56+.1*i);x.fillStyle=i%2?'#7e6a3b':'#9c8d5a';x.fillRect(0,y,w,4+3*i)}
  for(let i=0;i<2600;i++){const b=h*(.57+.42*rnd()),s=(b/h-.45)*26,a=w*rnd();line(x,[[a,b],[a+(rnd()-.5)*5,b-s]],['#4c9a2c','#a9e05b','#2f7a22','#c6ec72'][(rnd()*4)|0],1.4)}
  for(const [a,b,s] of [[.16,.74,.2],[.34,.70,.18],[.55,.82,.23],[.74,.72,.19],[.90,.86,.25]])person(x,w*a,h*b,h*s,{top:'#ece6d8',low:'#d8d0bc',hair:'#d9c58c',pose:2})
  society(x,'2.0','食べものを育て、都市が生まれた時代。','A time when food was grown and cities came into being.',w*.06,h*.60,.95)
  write(x,'集落の誕生',w*.60,h*.50,30,'#fff',{family:'"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'});write(x,'The Birth of Villages',w*.60,h*.54,14,'#fff',{family:'Georgia,serif'})
 },
 food(x,w,h,rnd){
  // 板敷きの家で炉を囲む食事。
  x.fillStyle=grad(x,0,0,0,h,[0,'#120d0a'],[.5,'#33200f'],[1,'#4a2a14']);x.fillRect(0,0,w,h)
  for(let i=0;i<15;i++){x.fillStyle=i%2?'#24170e':'#2e1d11';x.fillRect(w*i/15,0,w/15,h*.60)}for(let i=0;i<4;i++){x.fillStyle='#120b07';x.fillRect(0,h*(.10+.15*i),w,6)}
  for(let i=0;i<9;i++)line(x,[[w*(-.3+.2*i),h],[w*(.26+.06*i),h*.62]],'rgba(20,10,4,.5)',3)
  for(let i=0;i<7;i++){const a=w*(.05+.15*i);x.fillStyle='#4a2f18';x.fillRect(a,h*.36,w*.09,7);for(let j=0;j<3;j++)oval(x,a+12+j*22,h*.35-6,9,9+5*rnd(),['#6d4a2a','#8a6a44','#4c3524'][j])}
  soft(x,w*.50,h*.80,h*.80,h*.55,'rgba(255,176,86,.62)',.1)
  const sit=(a,b,s,c,f=1)=>{x.save();x.translate(a,b);x.scale(s*f,s);blob(x,[[-.40,.02],[.46,.02],[.40,-.18],[.10,-.28],[-.24,-.28]],'#a8906c');blob(x,[[-.26,-.18],[.20,-.18],[.18,-.62],[.02,-.84],[-.16,-.80],[-.26,-.6]],c);soft(x,.10,-.5,.14,.34,'rgba(40,16,6,.36)');bend(x,[[.06,-.66],[.26,-.52],[.46,-.52]],c,.12);bend(x,[[.36,-.52],[.48,-.53]],'#d29a6c',.075);oval(x,0,-.95,.105,.13,'#d8a274');blob(x,[[-.13,-.92],[-.13,-1.06],[-.02,-1.12],[.09,-1.08],[.10,-1.0],[-.02,-1.0],[-.05,-.88]],'#1a120d');x.restore()}
  sit(w*.20,h*.93,h*.36,'#c9bca0');sit(w*.38,h*.89,h*.33,'#ded2ba');sit(w*.84,h*.94,h*.36,'#b89f78',-1);sit(w*.68,h*.88,h*.31,'#8f7a5a',-1)
  // 白い犬と鍋。
  x.save();x.translate(w*.585,h*.95);x.scale(h/640,h/640);oval(x,0,-52,28,50,'#ddd4c6');soft(x,10,-46,20,44,'rgba(90,60,40,.4)');oval(x,6,-112,20,22,'#e6ddd0');blob(x,[[-12,-124],[-8,-150],[6,-130]],'#cfc4b2');blob(x,[[8,-130],[22,-150],[24,-122]],'#cfc4b2');oval(x,24,-106,12,8,'#d9cfbf');oval(x,33,-107,3,3,'#1b1410');x.restore()
  fire(x,w*.50,h*.92,h*.13,rnd);oval(x,w*.50,h*.86,34,13,'#160c08');oval(x,w*.50,h*.845,28,8,'#9a6230');line(x,[[w*.50,0],[w*.50,h*.80]],'#140b06',4)
  for(let i=0;i<11;i++)oval(x,w*(.22+.56*rnd()),h*(.945+.03*rnd()),12,5,['#caa25c','#8c4530','#6f8440','#e4dac4'][i%4])
  write(x,'食という文化',w*.70,h*.24,30,'#fff',{family:'"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'});write(x,'Food Culture',w*.74,h*.29,14,'#fff',{family:'Georgia,serif'})
 },
 tram(x,w,h,rnd){
  // 明かりの灯る西洋館の並ぶ夜の通りを、二両の電車が来る。
  x.fillStyle=grad(x,0,0,0,h,[0,'#15161a'],[.55,'#35362f'],[1,'#12100c']);x.fillRect(0,0,w,h);for(let i=0;i<14;i++)cloud(x,w*rnd(),h*.4*rnd(),80,'rgba(120,118,96,.13)',rnd)
  const house=(a,l,t,floors,s=1)=>{
   const H=h*.94-t,F=H/floors;x.fillStyle=grad(x,a,0,a+l,0,[0,'#6d5f45'],[.6,'#5b4d37'],[1,'#30281c']);x.fillRect(a,t,l,h-t)
   blob(x,[[a-16,t+4],[a+l*.10,t-30*s],[a+l*.36,t-50*s],[a+l*.64,t-50*s],[a+l*.90,t-30*s],[a+l+16,t+4]],'#2c2a26');line(x,[[a+l*.36,t-44*s],[a+l*.36,t-62*s],[a+l*.42,t-62*s],[a+l*.42,t-46*s]],'#3a342c',5)
   for(let r=0;r<floors;r++){const y=t+r*F;x.fillStyle='#8b7a58';x.fillRect(a-7,y,l+14,7);x.fillStyle='#4a3f2c';x.fillRect(a-4,y+7,l+8,4);const n=Math.max(2,Math.round(l/42));for(let i=0;i<n;i++){const p=a+l*(i+.5)/n,q=y+F*.24,b=F*.58,on=rnd()<.82;soft(x,p,q+b/2,26,b*.8,on?'rgba(255,190,60,.34)':'rgba(0,0,0,0)');x.fillStyle=on?grad(x,0,q,0,q+b,[0,'#ffe27a'],[1,'#e89a24']):'#2a2620';x.beginPath();x.moveTo(p-9,q+b);x.lineTo(p-9,q+6);x.quadraticCurveTo(p,q-6,p+9,q+6);x.lineTo(p+9,q+b);x.closePath();x.fill();line(x,[[p,q],[p,q+b]],'#5a3c12',1.6);line(x,[[p-9,q+b*.45],[p+9,q+b*.45]],'#5a3c12',1.6);line(x,[[p-11,q+b+2],[p+11,q+b+2]],'#9a8862',3)}}}
  house(-w*.02,w*.17,h*.16,4,1.2);house(w*.155,w*.16,h*.30,3);house(w*.32,w*.10,h*.42,2,.7);house(w*.86,w*.16,h*.20,4,1.1);house(w*.775,w*.08,h*.40,3,.7)
  soft(x,w*.69,h*.20,120,120,'rgba(210,214,170,.34)');oval(x,w*.69,h*.20,27,27,'#f6f3cc');soft(x,w*.682,h*.205,15,12,'rgba(196,190,140,.7)')
  poly(x,[[0,h],[w*.40,h*.72],[w*.78,h*.72],[w,h]],'#1a1712');for(const k of [.47,.53,.62,.68])line(x,[[w*k,h*.72],[w*(k*2.2-.70),h]],'#6f6650',2.4)
  const car=(a,b,s)=>{x.save();x.translate(a,b);x.scale(s,s);soft(x,-46,-60,120,70,'rgba(255,214,110,.42)');blob(x,[[-90,0],[100,-12],[100,-62],[-90,-58]],'#5e2218');x.fillStyle='#3a150f';x.fillRect(-88,-122,188,66);blob(x,[[-98,-118],[106,-116],[92,-140],[-70,-146]],'#b9b5a4');for(let i=0;i<3;i++){x.fillStyle=grad(x,0,-114,0,-62,[0,'#fff0a4'],[1,'#f0b840']);x.fillRect(-80+i*29,-113,24,50)}for(let i=0;i<4;i++){x.fillStyle='#d9cf9e';x.fillRect(14+i*21,-110,16,42)}for(let i=0;i<14;i++)line(x,[[-86+i*14,-6],[-86+i*14,-54]],'rgba(20,6,4,.4)',1.4);oval(x,-46,-28,9,9,'#fff6c8');line(x,[[-20,-146],[10,-196],[40,-146]],'#1c1814',3);x.restore();soft(x,a-46*s,b-28*s,70*s,70*s,'rgba(255,240,170,.5)',.05)}
  car(w*.47,h*.90,1.55);car(w*.655,h*.80,.9)
  for(const [a,b] of [[.115,.50],[.29,.58],[.80,.60],[.895,.46]]){line(x,[[w*a,h],[w*a,h*b]],'#0f0d0a',5);soft(x,w*a,h*b,60,60,'rgba(255,206,86,.55)',.08);oval(x,w*a,h*b,8,11,'#fff2b0')}
  for(let i=0;i<6;i++)line(x,[[w*.3,h*(.08+.03*i)],[w,h*(.14+.05*i)]],'rgba(6,6,6,.55)',1.3)
  for(let i=0;i<6;i++)person(x,w*(.09+.055*i),h*.985,h*.15,{skin:'#7a5a40',top:'#2c241f',low:'#15110e'})
  society(x,'3.0','様々な発明が生まれ、テクノロジーが発展した時代。','A time when various inventions were created and technology burgeoned.',w*.03,h*.62,.86)
 },
 looms(x,w,h,rnd){
  x.fillStyle=grad(x,0,0,0,h,[0,'#5a5042'],[.4,'#2a241d'],[1,'#120f0c']);x.fillRect(0,0,w,h)
  // 奥へ続く織機の列と、上を走る軸とベルト。
  const o=[w*.92,h*.48]
  const to=(a,b,t)=>[a+(o[0]-a)*t,b+(o[1]-b)*t]
  for(let k=0;k<3;k++){
   const y=h*(.62+.24*k),l=-w*.18
   for(let i=0;i<24;i++){const t0=1-1/(1+i*.13),t1=1-1/(1+(i+.7)*.13),a=to(l,y,t0),b=to(l,y,t1),c=to(l,y-h*.2,t1),d=to(l,y-h*.2,t0);poly(x,[a,b,c,d],i%2?'#c8bda2':'#a39678');line(x,[d,c],'#efe8d4',3);line(x,[to(l,y-h*.1,t0),to(l,y-h*.1,t1)],'#54483a',4)}
  }
  for(let i=0;i<13;i++){const t=1-1/(1+i*.2),a=to(0,h*.04,t),b=to(0,h*.6,t);line(x,[a,b],'#8d5a2c',10*(1-t)+1);oval(x,a[0],a[1]+6,24*(1-t)+3,24*(1-t)+3,'#6a4a2a')}
  line(x,[[0,h*.03],o],'#8e8272',9)
  for(let i=0;i<9;i++){const t=1-1/(1+i*.24),p=to(w*.12+(i%2)*w*.2,h*.99,t);person(x,p[0],p[1],h*.36*(1-t),{skin:'#c69570',top:['#e9e2d4','#48638a','#d8cfc0'][i%3],low:['#c79c3c','#3c4a5c','#5b4a3a'][i%3],pose:2})}
  write(x,'工業化',w*.68,h*.24,30,'#fff',{family:'"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'});write(x,'Industrialization',w*.68,h*.285,14,'#fff',{family:'Georgia,serif'})
 },
 homes(x,w,h,rnd){
  x.fillStyle=grad(x,0,0,0,h,[0,'#1c4fd0'],[.35,'#5d9cf0'],[.55,'#cfe2f4']);x.fillRect(0,0,w,h)
  for(let i=0;i<22;i++)cloud(x,w*rnd(),h*(.04+.34*rnd()),26+34*rnd(),i%3?'rgba(255,255,255,.92)':'rgba(190,196,232,.8)',rnd)
  ridge(x,w,h,h*.50,h*.14,'#4e7c56',rnd,9)
  const house=(a,b,l,t,c,roof,cut)=>{
   x.fillStyle=c;x.fillRect(a,t,l,b-t);poly(x,[[a-9,t+3],[a+l*.5,t-l*.26],[a+l+9,t+3]],roof)
   const f=Math.round((b-t)/52)
   for(let r=0;r<f;r++){const y=t+9+r*52
    if(cut){x.fillStyle='#f0b45c';x.fillRect(a+7,y,l-14,42);x.fillStyle='#8c5a2a';x.fillRect(a+16,y+25,l*.24,15);x.fillStyle='#fff2cc';x.fillRect(a+l*.5,y+6,9,9);person(x,a+l*.62,y+41,27,{top:['#d2504c','#4a7bc0','#e7e2d6'][r%3],low:'#3a3a44'});x.fillStyle='#efe9dd';x.fillRect(a,y+43,l,6)}
    else for(let i=0;i<Math.floor(l/36);i++){x.fillStyle='#6f8ca3';x.fillRect(a+11+i*36,y+6,21,28);x.fillStyle='#c4d6e2';x.fillRect(a+11+i*36,y+6,9,28)}}
  }
  house(0,h*.86,w*.12,h*.42,'#c99a56','#33302f',true);house(w*.14,h*.85,w*.09,h*.47,'#f2f1ec','#d9dadb');house(w*.29,h*.82,w*.16,h*.52,'#e9e6dc','#7a7873');house(w*.50,h*.84,w*.12,h*.42,'#f4f3ef','#3d3936',true);house(w*.65,h*.84,w*.14,h*.38,'#fbfbf8','#8f8d88',true);house(w*.83,h*.86,w*.17,h*.35,'#f3f1ea','#57524c',true)
  x.fillStyle='#a8a296';x.fillRect(0,h*.84,w,h*.16);x.fillStyle='#c5c0b4';x.fillRect(0,h*.925,w,h*.022);x.fillStyle='#5f8a4a';x.fillRect(0,h*.955,w,h*.045)
  for(let i=0;i<15;i++){const a=w*(.02+.97*rnd());line(x,[[a,h*.88],[a,h*.72]],'#5a4632',6);leaves(x,a,h*.68,34+18*rnd(),['#2f6e35','#3f8a42','#1f5228'],rnd,34)}
  for(let i=0;i<17;i++)person(x,w*rnd(),h*(.89+.06*rnd()),h*.115,{top:['#d94a48','#f2c84a','#4a7bc0','#f3f1ea','#4c9a5a'][i%5],low:['#3a3a44','#6a5a48'][i%2],pose:i%3})
  x.fillStyle='#dfe8e4';x.fillRect(w*.24,h*.80,84,34);x.fillStyle='#5a7f94';x.fillRect(w*.24+6,h*.805,70,14);for(const p of [16,66])oval(x,w*.24+p,h*.87,8,8,'#222')
  write(x,'つながる地域社会',w*.60,h*.62,29,'#fff',{family:'"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'});write(x,'Connecting Local Communities',w*.60,h*.66,14,'#fff',{family:'Georgia,serif'})
  write(x,'安全と安心の実現',w*.16,h*.40,29,'#fff',{family:'"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'});write(x,'Realizing Safety and Security',w*.16,h*.44,14,'#fff',{family:'Georgia,serif'})
 },
 globes(x,w,h,rnd){
  x.fillStyle='#24282c';x.fillRect(0,0,w,h)
  const names=[['地球温暖化','Global Warming'],['生態系の危機','Ecological Crisis']]
  for(let k=0;k<2;k++){
   const cx=w*(.27+.48*k),cy=h*.55,r=h*.22
   halo(x,cx,cy,r*1.6,[0,'rgba(170,220,230,.7)'],[.6,'rgba(90,150,170,.32)'],[1,'rgba(60,100,120,0)'])
   oval(x,cx,cy,r,r*.94,'#23627a');x.save();x.beginPath();x.arc(cx,cy,r*.97,0,2*pi);x.clip()
   for(let i=0;i<26;i++)oval(x,cx+(rnd()-.5)*2*r,cy+(rnd()-.5)*2*r,r*(.08+.24*rnd()),r*(.05+.14*rnd()),['#5a8a62','#cfe6ea','#8fb4b8','#2e7f96'][i%4],rnd()*3);x.restore()
   for(let i=0;i<34;i++){const a=rnd()*2*pi,d=r*(1+.55*rnd()),s=4+12*rnd();x.save();x.translate(cx+Math.cos(a)*d,cy+Math.sin(a)*d);x.rotate(a);x.fillStyle=['#dfe9ea','#7aa3ac','#4d6f78'][i%3];x.fillRect(-s,-s*.5,2*s,s);x.restore()}
   write(x,names[k][0],cx,h*.20,29,'#fff',{align:'center',family:'"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'});write(x,names[k][1],cx,h*.245,14,'#fff',{align:'center',family:'Georgia,serif'})
  }
 },
 computer(x,w,h,rnd){
  x.fillStyle=grad(x,0,0,w,h,[0,'#062326'],[.5,'#0c5a63'],[1,'#0a3340']);x.fillRect(0,0,w,h);x.save();x.globalCompositeOperation='lighter'
  for(let i=0;i<16;i++){const a=w*rnd(),l=30+80*rnd(),t=h*(.05+.5*rnd());x.fillStyle=`rgba(40,190,190,${.08+.12*rnd()})`;x.fillRect(a,t,l,h-t);for(let r=0;r<20;r++)for(let c=0;c<5;c++)if(rnd()>.45){x.fillStyle='rgba(130,255,225,.42)';x.fillRect(a+6+c*l*.18,t+8+r*17,l*.1,7)}}
  for(let i=0;i<70;i++){let a=w*rnd(),b=h*(.55+.44*rnd());const list=[[a,b]];for(let j=0;j<5;j++){if(j%2)b+=(rnd()-.5)*70;else a+=30+80*rnd();list.push([a,b])}line(x,list,`rgba(90,255,230,${.2+.5*rnd()})`,1.2+2*rnd());oval(x,a,b,3,3,'rgba(190,255,245,.9)')}
  x.restore();write(x,'コンピューターの発明',w*.18,h*.36,32,'#fff',{family:'"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'});write(x,'Invention of the Computer',w*.18,h*.41,16,'#fff',{family:'Georgia,serif'})
 },
 digital(x,w,h,rnd){
  x.fillStyle=grad(x,0,0,0,h,[0,'#07163f'],[.55,'#173f9a'],[1,'#3f86d8']);x.fillRect(0,0,w,h);x.save();x.globalCompositeOperation='lighter'
  // 線で描いた塔の群れ。
  for(let i=0;i<20;i++){
   const a=w*rnd(),l=34+74*rnd(),t=h*(.03+.5*rnd()),c=`rgba(${110+60*rnd()|0},${190+50*rnd()|0},255,${.22+.32*rnd()})`
   for(let k=0;k<=6;k++)line(x,[[a+l*k/6,h*.93],[a+l*k/6,t+10*Math.sin(k)]],c,1.1);for(let y=t;y<h*.93;y+=9)line(x,[[a,y],[a+l,y]],c,.8)
  }
  for(let i=0;i<440;i++){const s=1+3.4*rnd();x.fillStyle=`rgba(200,240,255,${.25+.7*rnd()})`;x.fillRect(w*rnd(),h*rnd(),s,s)}
  for(let i=0;i<13;i++){const a=w*rnd();x.fillStyle=grad(x,0,0,0,h,[0,'rgba(150,230,255,0)'],[.5,'rgba(170,240,255,.55)'],[1,'rgba(150,230,255,0)']);x.fillRect(a,0,3+5*rnd(),h)}
  for(let i=0;i<20;i++){x.globalAlpha=.5;person(x,w*(.02+.97*rnd()),h*(.95+.04*rnd()),h*(.22+.06*rnd()),{skin:'#8fd8ff',top:['#6cc6ff','#a48cff','#8af2ff'][i%3],low:'#5fa8ff',hair:'#bfeaff',pose:i%3})}
  x.restore()
  society(x,'5.0','地球課題を乗り越えて、人は新しい幸せを創り出す。','Overcoming global issues, people create new happiness.',w*.07,h*.33,.92)
  write(x,'移動しながら、エネルギーも創り出せるといいな。',w*.40,h*.56,21,'#eaf6ff',{weight:600});write(x,'幸せな未来のために、声を上げたい。',w*.52,h*.68,21,'#eaf6ff',{weight:600})
 },
 stream(x,w,h,rnd){
  x.fillStyle='#10242c';x.fillRect(0,0,w,h);x.save();x.globalCompositeOperation='lighter'
  for(let i=0;i<220;i++){const a=w*rnd(),b=h*rnd(),l=30+150*rnd();line(x,[[a,b],[a+l,b-l*.13]],`rgba(${80+80*rnd()|0},${190+50*rnd()|0},230,${.1+.3*rnd()})`,1+2*rnd())}
  let a=w*.62,b=h*.98;const list=[[a,b]];while(b>0){a+=(rnd()-.42)*46;b-=26+20*rnd();list.push([a,b])}line(x,list,'rgba(190,250,255,.85)',6);line(x,list,'rgba(120,220,240,.3)',22);x.restore()
 }
}
// [帯の始点m, 終点m, 場面]。西は歩く人の右、東は左。
const plot=[
 [0,7.4,'volcano',1],[7.2,12.6,'rock',1],[12.4,17.7,'campfire',1],[17.9,24.4,'food',1],[24.6,35.6,'tram',1],[35.4,46,'homes',1],[45.8,53.9,'digital',1],
 [0,4.4,'jungle',0],[4.2,12.3,'mammoth',0],[12.1,21,'paddy',0],[21,27.3,'food',0],[28.1,34.6,'looms',0],[34.4,40.2,'globes',0],[40,45.6,'computer',0]
]
export function veilArt(renderer,mobile){
 const W=mobile?1024:2048,H=mobile?1536:3072,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const x=pen(canvas.getContext('2d'),letters),row=H/VEIL.rows,m=W/VEIL.row,q=row/512
 x.fillStyle='#3a3c40';x.fillRect(0,0,W,H)
 for(let r=0;r<VEIL.rows;r++){x.fillStyle=grad(x,0,r*row,0,(r+1)*row,[0,'#2a2b2f'],[.35,'#4b4d52'],[.8,'#404247'],[1,'#303236']);x.fillRect(0,r*row,W,row)}
 const own=document.createElement('canvas'),y=pen(own.getContext('2d'),letters)
 const scene=([a,b,name,west],i)=>{
  const w=Math.round((b-a)*m),lw=Math.round(w/q);own.width=w;own.height=row;y.clearRect(0,0,w,row);y.save();y.scale(q,q);
  const rnd=seeded(97+i*31);later=[];scenes[name](y,lw,512,rnd);brush(y,lw,512,rnd,Math.round(lw*(mobile?.7:1.5)),13,.34);const notes=later;later=null;for(const a of notes)ink(...a)
  // 投影の縁は幕の地へ溶ける。
  y.globalCompositeOperation='destination-in';y.fillStyle=grad(y,0,0,lw,0,[0,'rgba(0,0,0,0)'],[Math.min(.2,60/lw),'rgba(0,0,0,.96)'],[1-Math.min(.2,60/lw),'rgba(0,0,0,.96)'],[1,'rgba(0,0,0,0)']);y.fillRect(0,0,lw,512)
  y.fillStyle=grad(y,0,0,0,512,[0,'rgba(0,0,0,.35)'],[.07,'rgba(0,0,0,.96)'],[.93,'rgba(0,0,0,.96)'],[1,'rgba(0,0,0,.35)']);y.fillRect(0,0,lw,512);y.restore()
  const s0=a+(west?0:VEIL.east),s1=b+(west?0:VEIL.east)
  for(let r=Math.floor(s0/VEIL.row);r<=Math.floor((s1-.001)/VEIL.row);r++){
   x.save();x.beginPath();x.rect(0,(VEIL.rows-1-r)*row,W,row);x.clip()
   const left=(s0-r*VEIL.row)*m,top=(VEIL.rows-1-r)*row
   // 西の帯は、内側から見ると弧長が右から左へ進む。
   if(west){x.translate(left+w,top);x.scale(-1,1);x.drawImage(own,0,0)}else x.drawImage(own,left,top)
   x.restore()
  }
 }
 // 床と人の側を照らす平均色を1mごとに求める。描き終えてから使う。
 const tiny=document.createElement('canvas');tiny.width=VEIL.row;tiny.height=VEIL.rows;let next=0,d
 function paint(ms=Infinity){
  const end=performance.now()+ms
  while(next<plot.length){scene(plot[next],next);next++;if(performance.now()>end)break}
  if(next<plot.length)return false
  if(!d){const z=tiny.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(canvas,0,0,VEIL.row,VEIL.rows);d=z.getImageData(0,0,VEIL.row,VEIL.rows).data;texture.needsUpdate=true}
  return true
 }
 const mean=s=>{const r=Math.min(VEIL.rows-1,Math.floor(s/VEIL.row)),c=Math.min(VEIL.row-1,Math.floor(s-r*VEIL.row)),o=((VEIL.rows-1-r)*VEIL.row+c)*4;return [d[o]/255,d[o+1]/255,d[o+2]/255]}
 const texture=new T.CanvasTexture(canvas);texture.minFilter=T.LinearMipmapLinearFilter;texture.anisotropy=mobile?2:4
 return {texture,canvas,mean,paint,dispose(){texture.dispose();canvas.width=canvas.height=own.width=own.height=tiny.width=tiny.height=1}}
}

// 床への映り込みを追うための、幕までの距離と弧長の図。
export const NEAR=[-1,8,26,27]
export function nearMap(){
 const G=.2,W=Math.round(NEAR[2]/G),H=Math.round(NEAR[3]/G),half=T.DataUtils.toHalfFloat,data=new Uint16Array(W*H*4),walls=[[screenWest,0],[screenEast,VEIL.east]].map(([l,o])=>({l,o,s:track(l).s}))
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=NEAR[0]+(i+.5)*G,v=NEAR[1]+(j+.5)*G;let best=1e9,arc=0
  for(const {l,o,s} of walls)for(let k=1;k<l.length;k++){
   const a=l[k-1],b=l[k],x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y))),d=(u-a[0]-x*t)**2+(v-a[1]-y*t)**2
   if(d<best){best=d;arc=o+s[k-1]+(s[k]-s[k-1])*t}
  }
  const p=(i+W*j)*4;data[p]=half(Math.sqrt(best));data[p+1]=half(arc);data[p+2]=0;data[p+3]=half(1)
 }
 const texture=new T.DataTexture(data,W,H,T.RGBAFormat,T.HalfFloatType);texture.minFilter=texture.magFilter=T.LinearFilter;texture.needsUpdate=true
 return texture
}
const veilShader=(steps)=>varying+air+common+`
uniform sampler2D hStrip,hNear;
vec3 strip(float s,float y,float lod){
 s=clamp(s,.03,107.97);float row=floor(s/18.);
 return textureLod(hStrip,vec2(s/18.-row,(row+clamp(y/5.,.008,.992))/6.),lod).rgb;
}
vec2 nearAt(vec2 q){return textureLod(hNear,clamp((q-vec2(-1.,8.))/vec2(26.,27.),.002,.998),0.).rg;}
void main(){
 if(P.y<captureFloor)discard;
 vec3 eye=normalize(cameraPosition-P);vec2 q=planOf(P);vec3 c;
 float k=floor(-U.x-1.5),s=U.y,y=P.y-.045;
 if(k<.5){
  // 三層の紗。奥の層がわずかにずれて重なる。
  vec3 n=normalize(toolNormal);vec3 t=vec3(n.z,0.,-n.x);
  float ds=max(length(vec2(dFdx(s),dFdy(s)))*113.8,length(vec2(dFdx(y),dFdy(y)))*102.4);
  float lod=clamp(log2(max(1.,ds)),0.,7.);
  float cosA=max(.3,abs(dot(eye,n)));float shift=clamp(.07*dot(eye,t)/cosA,-.2,.2);
  float fold=sin(s*4.83+1.6*sin(s*.83)),sway=.012*sin(time*.55+s*.9)*smoothstep(5.,0.,y);
  vec3 a=strip(s+sway+.010*fold,y,lod),b=strip(s-shift,y+.01,lod+1.2);
  c=a*.90+b*.13+strip(s,y,5.2)*.10;
  // 立っている所から離れた場面は、灰色の布へ沈む。
  float away=length(cameraPosition.xz-P.xz);
  c=mix(vec3(.105,.10,.094),c,mix(.30,1.,smoothstep(18.,8.5,away)));
  // 時代ごとの動き：噴火の火の粉、焚き火の揺らぎ、青い街を走る光。
  float hot=step(s,7.4),blaze=smoothstep(12.4,13.,s)*step(s,17.7)+smoothstep(17.9,18.4,s)*step(s,24.4),blue=smoothstep(45.8,46.6,s)*step(s,53.9)+step(94.,s)*step(s,99.7);
  if(hot+blaze>.5){vec2 g=vec2(s*4.6+.35*sin(y*2.+time),y*3.4-time*(1.1+hot));vec2 i=floor(g),f=fract(g)-.5;float e=hash2(i);c+=vec3(1.,.52,.16)*smoothstep(.13,.0,length(f-(vec2(hash2(i+3.),hash2(i+9.))-.5)*.6))*step(.80,e)*(.5+hot*.6);c*=.95+.07*sin(time*5.1+s*2.)*sin(time*3.3+y);}
  if(blue>.5){float w=floor(s*7.);float run=fract(y*.22-time*(.10+.12*hash2(vec2(w,3.)))+hash2(vec2(w,8.)));c+=vec3(.32,.70,1.)*smoothstep(.93,1.,run)*step(.6,hash2(vec2(w,1.)))*.6;}
  // 布目と縦のひだ。
  c*=(.94+.12*soft2(vec2(s*7.,y*5.+s*2.)))*(.93+.07*fold)*(.93+.05*sin(time*.37+s*.21));
  c*=.62+.42*pow(abs(dot(eye,n)),.6);
 }else{
  // 暗い床。視線を折り返し、当たった幕の絵を縦に滲ませて映す。
  vec3 r=reflect(-eye,vec3(0.,1.,0.));vec2 d=planDir(r);float run=max(.02,length(d));vec2 a=d/run;float slope=r.y/run;
  float t=.06,hit=0.;vec2 w=vec2(0.);
  for(int i=0;i<${steps};i++){w=nearAt(q+a*t);if(w.x<.17){hit=1.;break;}t+=max(.12,w.x*.93);if(t*slope>5.3||t>24.)break;}
  float fres=.05+.95*pow(1.-sat(eye.y),5.),grain=.97+.06*soft2(q*23.);
  float ao=smoothstep(.05,.85,restAt(q).x);
  c=vec3(.085,.085,.09)*gather(q,vec3(0.,1.,0.),P.y)*grain*mix(.35,1.,ao);
  if(hit>.5){
   float hitY=min(4.95,t*slope),blur=clamp(3.1+hitY*.62,3.,6.);
   vec3 m=strip(w.y,hitY,blur)*.6+strip(w.y,min(4.95,hitY*1.25+.12),blur+.9)*.4;
   c+=m*m*(.030+.52*fres)*smoothstep(5.2,3.6,t*slope);
  }
  c=enc(c);
 }
 gl_FragColor=vec4(haze(c,P),1.);
}`
export function veilMaterial(light,map,art,near,mobile){
 return new T.ShaderMaterial({vertexShader:vert,uniforms:{...light.uniforms,hMap:{value:map.texture},hStrip:{value:art.texture},hNear:{value:near}},side:T.DoubleSide,vertexColors:true,fragmentShader:veilShader(mobile?9:15)})
}
