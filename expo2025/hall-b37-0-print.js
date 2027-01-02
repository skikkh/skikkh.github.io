// EARTH TABLE の文字と表示面。会期中の写真で読めた文字だけを組み、読めない文は行の濃淡に留める。
// 写真・人物・商品の絵は写さない。切文字は黒地に白で描き、材質側で色と光を与える。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
const W=2048,H=1536
const jp='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',latin='"Helvetica Neue",Arial,sans-serif'
const heavy='"DIN Condensed","Arial Black","Helvetica Neue",Arial,sans-serif'
const didone='"Bodoni 72",Didot,"Bodoni MT","Playfair Display",Georgia,serif'
const {PI,sin,cos}=Math
// 指定の幅へ文字を納める。
function words(g,s,x,y,size,to,color,font=latin,weight=500,align=0){
 g.save();g.font=weight+' '+size+'px '+font;g.fillStyle=color;g.textBaseline='middle';g.textAlign='left'
 const w=g.measureText(s).width||1;g.translate(x-align*to,y);g.scale(to/w,1);g.fillText(s,0,0);g.restore()
}
const fill=(g,c,x,y,w,h,r=0)=>{g.fillStyle=c;if(!r){g.fillRect(x,y,w,h);return}g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
const disc=(g,x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()}
// 読めない文の行。文字の形は作らない。
function rows(g,x,y,w,n,step,h,c){/* 読めない行。文字に見せかけないため描かない（未確認） */}
function shade(g,x,y,w,h,list,down=true){const s=g.createLinearGradient(x,y,down?x:x+w,down?y+h:y);list.forEach(([a,c])=>s.addColorStop(a,c));g.fillStyle=s;g.fillRect(x,y,w,h)}
// 竹下製菓の丸い印。輪の中の「竹」を太い直線で組む。
function mark(g,x,y,r,c){
 g.save();g.inkShapes=1;g.translate(x,y);g.scale(r,r);g.strokeStyle=c;g.lineCap='butt';g.lineWidth=.2
 g.beginPath();g.arc(0,0,.9,0,2*PI);g.stroke();g.lineWidth=.17
 for(const [a,b,e,f] of [[.06,-.88,.06,-.38],[-.66,-.33,.14,-.33],[.14,-.33,.74,-.33],[-.64,-.33,-.64,.24],[-.27,-.33,-.27,.80],[.06,-.28,.06,.28],[.42,-.33,.42,.76]]){g.beginPath();g.moveTo(a,b);g.lineTo(e,f);g.stroke()}
 g.inkShapes=0;g.restore()
}
const cells={
 fields:[700,190,(g,w,h)=>{words(g,'f',10,h*.53,190,58,'#fff',didone,700);words(g,'fields',112,h*.53,190,w-124,'#fff',didone,700)}],
 takeout:[460,84,(g,w,h)=>words(g,'TAKEOUT',8,h*.53,82,w-16,'#fff','"Gill Sans",Futura,'+latin,500)],
 theo:[820,110,(g,w,h)=>words(g,'THEO’S CAFE',8,h*.54,104,w-16,'#fff','Optima,"Gill Sans",'+latin,600)],
 terrace:[640,140,(g,w,h)=>words(g,'TERRACE',6,h*.55,160,w-12,'#fff',latin,800)],
 nichirei:[640,140,(g,w,h)=>words(g,'NICHIREI',6,h*.55,160,w-12,'#fff',latin,800)],
 history:[760,96,(g,w,h)=>words(g,'The History of Frozen Foods',6,h*.54,84,w-12,'#fff',latin,700)],
 value:[420,130,(g,w,h)=>{words(g,'冷凍食品の価値',10,h*.32,60,w-20,'#fff',jp,700);words(g,'The Value of Frozen Foods',44,h*.8,34,w-88,'#fff',latin,600)}],
 y1950:[430,84,(g,w,h)=>words(g,'1950s-1970s',6,h*.55,92,w-12,'#fff',heavy,900)],
 y1980:[430,84,(g,w,h)=>words(g,'1980s-2000s',6,h*.55,92,w-12,'#fff',heavy,900)],
 y2010:[430,84,(g,w,h)=>words(g,'2010s-2020s',6,h*.55,92,w-12,'#fff',heavy,900)],
 y2025:[200,84,(g,w,h)=>words(g,'2025-',6,h*.55,92,w-12,'#fff',heavy,900)],
 nmark:[300,300,(g,w,h)=>{ // 赤い印と社名。写真では右上の縁が隠れるため、見える輪郭だけを直線と曲線で近似。
  g.fillStyle='#fff'
  for(const p of [[[24,196],[62,18],[116,18],[78,196]],[[106,18],[140,18],[190,150],[168,196]],[[176,196],[212,18],[276,18],[234,196]]]){g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()}
  words(g,'ニチレイ',26,250,74,224,'#fff',jp,900)}],
 gf:[620,740,(g,w)=>{const x=w*.44,y=330,r=232
  disc(g,x,y,r,'#fff');fill(g,'#fff',x+r-20,y-36,150,72,10)
  g.strokeStyle='#fff';g.lineWidth=40;g.lineCap='round';g.beginPath();g.arc(x+170,y+20,150,.42,1.35);g.stroke()
  for(let i=0;i<4;i++)fill(g,'#fff',x-74+i*40,y+r-14,29,118,12)
  const s='GF RAMEN LAB',R=r+58;g.font='800 78px "Avenir Next",'+latin;g.textBaseline='middle';g.textAlign='center'
  const wide=[...s].map(c=>g.measureText(c).width+5),all=wide.reduce((a,b)=>a+b,0);let t=-PI/2-.17-all/R/2
  ;[...s].forEach((c,i)=>{t+=wide[i]/R/2;g.save();g.translate(x+R*cos(t),y+R*sin(t));g.rotate(t+PI/2);g.fillText(c,0,0);g.restore();t+=wide[i]/R/2})}],
 sweets:[780,250,(g,w,h)=>{shade(g,0,0,w,h,[[0,'#f3e6d6'],[.45,'#fff7ec'],[1,'#f0dcc6']]);mark(g,168,104,48,'#2c1d18')
  words(g,'Earth Sweets',236,88,74,424,'#2c1d18','"Bradley Hand","Segoe Print","Chalkboard SE","Comic Neue",'+latin,700);words(g,'PRESENTED BY TAKESHITA SEIKA',240,142,20,412,'#4a3931',latin,500)}],
 noren:[420,560,(g,w,h)=>{fill(g,'#123b86',0,0,w,h);shade(g,0,0,w,h,[[0,'rgba(4,14,52,.45)'],[.4,'rgba(30,80,170,.18)'],[1,'rgba(4,16,60,.40)']]);mark(g,w*.5,h*.37,104,'#e8e4d4');fill(g,'#0a2458',w*.5-1.5,0,3,h)}],
 parfait:[260,370,(g,w,h)=>{shade(g,0,0,w,h,[[0,'#8d7f8b'],[.8,'#5e5768'],[1,'#26232c']]);words(g,'Japanese Parfait',58,26,24,186,'#efe9e4',didone,600)
  g.fillStyle='#e9cfa0';g.beginPath();g.moveTo(20,40);g.lineTo(72,130);g.lineTo(6,170);g.fill();disc(g,112,112,42,'#4d7a26');disc(g,46,152,32,'#3b2620');g.fillStyle='#e8a243';g.beginPath();g.ellipse(140,158,50,34,0,0,2*PI);g.fill()
  g.fillStyle='#e9dfe2';g.beginPath();g.moveTo(4,176);g.lineTo(180,170);g.lineTo(152,316);g.lineTo(22,322);g.fill();mark(g,82,226,30,'#2c2226');words(g,'Earth',48,276,30,74,'#2c2226',latin,600);words(g,'Sweets',44,302,28,84,'#2c2226',latin,600)
  for(const [i,c] of [...'パフェ'].entries())words(g,c,204,74+i*46,42,40,'#f2edf0',jp,400)}],
 sticks:[260,370,(g,w,h)=>{fill(g,'#122c66',0,0,w/2,h/2);fill(g,'#efe6da',w/2,0,w/2,h/2);fill(g,'#e6e4e2',0,h/2,w*.62,h/2);fill(g,'#122c66',w*.62,h/2,w*.38,h/2);mark(g,w*.25,58,28,'#f1ead8');words(g,'Earth',38,108,26,56,'#f1ead8',latin,600);words(g,'Sweets',32,134,25,68,'#f1ead8',latin,600)
  g.lineCap='round';g.lineWidth=15;['#3b302c','#4c3423','#53652d','#b48a4f','#a8433c'].forEach((c,i)=>{g.strokeStyle=c;g.beginPath();g.moveTo(24+i*20,216+i*22);g.lineTo(104+i*14,196+i*22);g.stroke()})}],
 churros:[260,370,(g,w,h)=>{fill(g,'#efe6d8',0,0,w,h);for(const [i,c] of [...'米粉チュロス'].entries())words(g,c,26,48+i*47,40,38,'#5a4740',jp,300)
  ;['#d8a43a','#c8452e','#4a2f28','#3a2622','#c97a33','#6f7a30','#3f5428'].forEach((c,i)=>fill(g,c,92,34+i*42,164,35,15));words(g,'Rice Flour',118,170,30,120,'#f0e4cf',didone,500);words(g,'Churros',150,198,30,86,'#f0e4cf',didone,500);fill(g,'#122c66',216,0,44,40)}],
 plant:[230,330,(g,w,h)=>poster(g,w,h,3,['#2a3a1e','#5d7a2a','#a33c25'])],
 fruit:[230,330,(g,w,h)=>poster(g,w,h,8,['#2d2d26','#b3701d','#5b7d2d'])],
 energy:[230,330,(g,w,h)=>{poster(g,w,h,5,['#223312','#8aa02f','#d9c95a']);words(g,'Electricity Generation',14,214,22,150,'#f6f6ef',latin,600);rows(g,14,234,190,6,10,3,'rgba(240,242,232,.55)')}],
 life:[230,330,(g,w,h)=>{poster(g,w,h,12,['#16200f','#4e8a2e','#3a271a']);words(g,'New Life',14,208,24,72,'#f6f6ef',latin,600);rows(g,14,228,196,5,11,3,'rgba(240,242,232,.55)')}],
 white:[180,330,(g,w,h)=>{fill(g,'#f7f6f3',0,0,w,h);rows(g,30,40,120,3,16,6,'#b5b2ab');g.strokeStyle='#8d8a84';g.lineWidth=4;g.strokeRect(34,120,112,96);g.strokeRect(52,140,34,40);rows(g,30,246,120,4,14,4,'#c4c1bb')}],
 menu:[380,216,(g,w,h)=>{shade(g,0,0,w,h,[[0,'#cfe6f2'],[1,'#8fc4dd']]);[['#5d8a35',16,20],['#c2762f',140,20],['#3f6a2c',264,20],['#d2ae5c',16,116],['#7f9a45',140,116],['#ab4a30',264,116]].forEach(([c,x,y])=>{fill(g,'#f4f6f3',x,y,104,80,5);disc(g,x+36,y+38,24,c);rows(g,x+66,y+20,30,4,13,4,'#9aa3a0')})}],
 panelA:[560,300,(g,w,h)=>{fill(g,'#f7f6f2',0,0,w,h);words(g,'学校給食で業務用冷凍食品が活用され、',52,34,22,370,'#2b2927',jp,500);words(g,'冷凍物流網が整備され始める。',52,64,22,276,'#2b2927',jp,500);shade(g,52,88,186,126,[[0,'#8d8a84'],[1,'#4c4a47']]);shade(g,262,88,214,126,[[0,'#cdc2a5'],[1,'#8c7f62']]);rows(g,40,234,470,4,13,4,'#aaa7a1')}],
 panelB:[420,300,(g,w,h)=>{fill(g,'#f7f6f2',0,0,w,h);rows(g,50,36,310,2,26,9,'#77746f');fill(g,'#bf3b34',52,110,132,96,6);fill(g,'#a83a35',204,104,140,102,6);rows(g,40,232,330,3,14,4,'#aaa7a1')}],
 panelC:[420,300,(g,w,h)=>{fill(g,'#f7f6f2',0,0,w,h);rows(g,90,40,230,2,24,8,'#77746f');fill(g,'#d5a23a',40,110,104,86);fill(g,'#d9d2c6',158,110,104,86);fill(g,'#b4472f',276,110,104,86);rows(g,60,226,300,2,14,4,'#aaa7a1')}],
 blueA:[400,230,(g,w,h)=>{shade(g,0,0,w,h,[[0,'#7dc0e6'],[1,'#3f8fcb']]);octagon(g,300,160,56,'#5fb2e8');rows(g,262,134,76,5,12,4,'#dceffa')}],
 blueB:[400,230,(g,w,h)=>{shade(g,0,0,w,h,[[0,'#a7d3ea'],[1,'#7bb6dc']]);fill(g,'#b9352e',82,58,196,142,8);octagon(g,320,166,50,'#4f9ed8');rows(g,286,144,68,4,12,4,'#dceffa')}],
 // 閉じた待機画面。
 dim:[200,120,(g,w,h)=>shade(g,0,0,w,h,[[0,'#6c7276'],[1,'#41464a']])],
 open:[200,120,(g,w,h)=>{fill(g,'#eef0f1',0,0,w,h);words(g,'OPEN',46,56,42,108,'#3b4046',latin,700);rows(g,40,86,120,2,12,4,'#a4a8ac')}],
 cups:[250,350,(g,w,h)=>{fill(g,'#f6f4ec',0,0,w,h);words(g,'TAKE OUT MENU',40,34,24,170,'#3d4a3c',latin,600);[['#e9d64a',62,112],['#8cbf4e',184,112],['#e6d9b8',62,214],['#d7b24a',184,214]].forEach(([c,x,y])=>{disc(g,x,y,36,c);rows(g,x-30,y+44,60,2,9,4,'#8d9189')});fill(g,'#d8453a',26,304,198,26,5)}]
}
function octagon(g,x,y,r,c){g.beginPath();for(let i=0;i<8;i++)g.lineTo(x+r*cos(PI/8+i*PI/4),y+r*sin(PI/8+i*PI/4));g.closePath();g.fillStyle=c;g.fill()}
// 壁面の植物の写真の代わりに、同じ暗い地と色の偏りだけを置く。
function poster(g,w,h,seed,[a,b,c]){
 shade(g,0,0,w,h,[[0,a],[.55,b],[1,a]]);let s=seed*7919
 const r=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296
 for(let i=0;i<46;i++){g.save();g.globalAlpha=.10+.22*r();g.translate(w*r(),h*r());g.rotate(6.3*r());g.fillStyle=[a,b,c,b][i%4];g.beginPath();g.ellipse(0,0,8+26*r(),4+11*r(),0,0,2*PI);g.fill();g.restore()}
}
// 実物が小さい、または細部の少ない面は小さく納める。
const small={gf:.62,noren:.6,value:.85,parfait:.82,sticks:.82,churros:.82,menu:.75,blueA:.8,blueB:.8,dim:.4}
const size=([key,[w,h]])=>[w,h].map(x=>Math.round(x*(small[key]||1)))
export function prints(mobile){
 const q=mobile?.5:1,canvas=document.createElement('canvas');canvas.width=W*q;canvas.height=H*q
 const g=pen(canvas.getContext('2d'),letters);g.scale(q,q);g.fillStyle='#000';g.fillRect(0,0,W,H)
 // 空いた矩形の一覧へ、背の高い順に、上・左から詰める。
 const at={};let foot=0,free=[[0,0,W,H]]
 for(const [key,[w0,h0,draw]] of Object.entries(cells).sort((a,b)=>size(b)[1]-size(a)[1]||size(b)[0]-size(a)[0])){
  const [w,h]=size([key,[w0,h0]])
  const e=w+8,f=h+8,spot=free.filter(q=>q[2]>=e&&q[3]>=f).sort((a,b)=>a[1]+f-(b[1]+f)||a[0]-b[0])[0]
  if(!spot)throw Error('印刷面の領域が足りません '+key)
  const [X,Y]=spot,x=X+4,y=Y+4,next=[]
  for(const q of free){
   const [a,b,c,d]=q;if(X>=a+c||X+e<=a||Y>=b+d||Y+f<=b){next.push(q);continue}
   if(X>a)next.push([a,b,X-a,d]);if(X+e<a+c)next.push([X+e,b,a+c-X-e,d]);if(Y>b)next.push([a,b,c,Y-b]);if(Y+f<b+d)next.push([a,Y+f,c,b+d-Y-f])
  }
  free=next.filter((q,i)=>!next.some((r,j)=>j!==i&&r[0]<=q[0]&&r[1]<=q[1]&&r[0]+r[2]>=q[0]+q[2]&&r[1]+r[3]>=q[1]+q[3]&&(j<i||r[2]*r[3]>q[2]*q[3])))
  foot=Math.max(foot,Y+f)
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.scale(w/w0,h/h0);draw(g,w0,h0);g.restore()
  at[key]={x:(x+1.5)/W,y:(y+1.5)/H,w:(w-3)/W,h:(h-3)/H,ratio:w0/h0}
 }
 const texture=new T.CanvasTexture(canvas);texture.flipY=false;texture.anisotropy=mobile?2:8;fixedPrint(texture)
 return {at,texture,canvas,used:foot,dispose(){texture.dispose();canvas.width=canvas.height=1}}
}
