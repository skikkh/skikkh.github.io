// P32の館内の印字。会期の写真で読めた文言だけを描き直し、写真は使わない。
// 読めない本文は、確認できた行の位置と長短だけを残す。二次元コードは位置決めの枠だけで、読み取れない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
const sans='"Helvetica Neue","Hiragino Sans","Noto Sans JP","Yu Gothic",Arial,sans-serif'
const navy='#3b4a97',ink='#33363d',paper='#f6f6f2',tau=2*Math.PI

export function sheets(mobile){
 const tiles=[],W=2048,gap=6
 list((name,w,h,draw)=>tiles.push({name,w,h,draw}))
 // 高い順に棚へ並べる。寸法は固定なので、毎回同じ配置になる。
 tiles.sort((a,b)=>b.h-a.h||b.w-a.w)
 let x=gap,y=gap,row=0
 for(const t of tiles){
  if(x+t.w+gap>W){x=gap;y+=row+gap;row=0}
  t.x=x;t.y=y;x+=t.w+gap;row=Math.max(row,t.h)
 }
 const H=Math.ceil((y+row+gap)/64)*64,k=mobile?.625:1,canvas=document.createElement('canvas')
 canvas.width=W*k;canvas.height=H*k
 const a=pen(canvas.getContext('2d'),letters)
 if(!a)throw Error('当日登録・免税センターの印刷面を作成できません')
 a.scale(k,k)
 const rects={}
 for(const {name,w,h,x,y,draw} of tiles){
  a.save();a.translate(x,y);a.beginPath();a.rect(0,0,w,h);a.clip();draw(a,w,h);a.restore()
  rects[name]=[(x+.6)/W,(y+.6)/H,(x+w-.6)/W,(y+h-.6)/H]
 }
 const map=new T.CanvasTexture(canvas)
 map.flipY=false;map.premultiplyAlpha=true;map.anisotropy=mobile?4:8
 fixedPrint(map)
 return {map,rects,width:W,height:H}
}
const rect=(a,c,x,y,w,h)=>{a.fillStyle=c;a.fillRect(x,y,w,h)}
const disc=(a,c,x,y,r)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
function pill(a,c,x,y,w,h,r=h/2){
 a.fillStyle=c;a.beginPath();a.moveTo(x+r,y);a.lineTo(x+w-r,y);a.arc(x+w-r,y+r,r,-tau/4,0);a.lineTo(x+w,y+h-r);a.arc(x+w-r,y+h-r,r,0,tau/4)
 a.lineTo(x+r,y+h);a.arc(x+r,y+h-r,r,tau/4,tau/2);a.lineTo(x,y+r);a.arc(x+r,y+r,r,tau/2,tau*.75);a.closePath();a.fill()
}
// 測った幅に合わせて横だけを伸縮する。y は並び線。
function fit(a,text,x,y,w,size,color,weight=600){
 a.save();a.font=weight+' '+size+'px '+sans;a.fillStyle=color;a.textAlign='left';a.textBaseline='alphabetic'
 a.translate(x,y);a.scale(w/Math.max(1,a.measureText(text).width),1);a.fillText(text,0,0);a.restore()
}
function type(a,text,x,y,size,color,weight=400,align='center',max){
 a.font=weight+' '+size+'px '+sans;a.fillStyle=color;a.textAlign=align;a.textBaseline='alphabetic'
 if(max)a.fillText(text,x,y,max);else a.fillText(text,x,y)
}
// 未読の行。[左, 上, 幅, 高さ] を紙面の割合で与える。
const rows=(a,w,h,c,items)=>{/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
const lines=(x,y,n,step,length,tall,last=.5)=>Array.from({length:n},(_,i)=>[x,y+i*step,length*(i===n-1?last:.9+.1*((i*7)%3)/2),tall])
function code(a,x,y,s){
 rect(a,'#fbfbf8',x,y,s,s)
 for(const [i,j] of [[0,0],[1,0],[0,1]]){
  const u=x+s*(.07+i*.6),v=y+s*(.07+j*.6)
  rect(a,'#24262c',u,v,s*.26,s*.26);rect(a,'#fbfbf8',u+s*.04,v+s*.04,s*.18,s*.18);rect(a,'#24262c',u+s*.08,v+s*.08,s*.1,s*.1)
 }
 a.globalAlpha=.4;rect(a,'#24262c',x+s*.4,y+s*.4,s*.5,s*.5);a.globalAlpha=1
}
function blossom(a,c,x,y,r,turn){
 for(let i=0;i<5;i++){
  const t=turn+i*tau/5
  a.save();a.translate(x+Math.sin(t)*r*.56,y-Math.cos(t)*r*.56);a.rotate(t);a.fillStyle=c
  a.beginPath();a.moveTo(0,r*.5);a.quadraticCurveTo(-r*.5,-r*.1,-r*.16,-r*.5);a.lineTo(0,-r*.32);a.lineTo(r*.16,-r*.5);a.quadraticCurveTo(r*.5,-r*.1,0,r*.5);a.fill();a.restore()
 }
}
function arrow(a,c,x,y,w,h){
 a.fillStyle=c;a.beginPath();a.moveTo(x,y+h/2);a.lineTo(x+h*.62,y);a.lineTo(x+h*.62,y+h*.27);a.lineTo(x+w,y+h*.27);a.lineTo(x+w,y+h*.73);a.lineTo(x+h*.62,y+h*.73);a.lineTo(x+h*.62,y+h);a.closePath();a.fill()
}
// 会場図の概形。輪と敷地の外形だけで、施設名や経路は入れない。
function site(a,w,h){
 rect(a,paper,0,0,w,h);rows(a,w,h,ink,[[.52,.035,.4,.022]])
 a.strokeStyle='#7b7f86';a.lineWidth=2.4;a.beginPath()
 for(const [i,[x,y]] of [[.08,.13],[.24,.1],[.4,.22],[.62,.2],[.9,.34],[.93,.52],[.8,.6],[.72,.78],[.4,.8],[.24,.66],[.2,.42],[.08,.3]].entries())i?a.lineTo(x*w,y*h):a.moveTo(x*w,y*h)
 a.closePath();a.stroke();a.lineWidth=5;a.beginPath();a.ellipse(w*.52,h*.5,w*.25,h*.19,.3,0,tau);a.stroke()
 rows(a,w,h,'#a9acb0',lines(.08,.86,4,.028,.84,.011))
}
// 免税の札。文言は同じ運営者の札を近くから撮った写真と、当館の札の配色・段組みを照合した。
function resident(a,w,h){
 pill(a,navy,0,0,w,h,10)
 a.fillStyle='#f7f7f4';a.beginPath();a.moveTo(0,10);a.lineTo(0,h*.33);a.quadraticCurveTo(w/2,h*.5,w,h*.33);a.lineTo(w,10);a.quadraticCurveTo(w,0,w-10,0);a.lineTo(10,0);a.quadraticCurveTo(0,0,0,10);a.fill()
 pill(a,navy,w*.33,h*.045,w*.14,h*.035);type(a,'Shop',w*.4,h*.072,12,'#fff',600);type(a,'Tax Free',w*.49,h*.072,12,navy,500,'left')
 type(a,'NON-Resident of Japan?',w/2,h*.165,25,navy,600,'center',w*.86)
 type(a,'Enjoy Tax Free shopping',w/2,h*.24,18,navy,400);type(a,'at Osaka Expo!',w/2,h*.285,18,navy,600)
 type(a,'minimum purchase: 5,000 JPY (excluding tax)',w/2,h*.345,11,navy,500)
 for(const [i,[t,u,v]] of [['Connect to','the internet'],['Scan the QR code','and complete','details'],['Visit Tax','Refund Centre to','get your refund']].entries()){
  const x=w*(.19+i*.31);pill(a,'#f7f7f4',x-13,h*.475,26,26,5);type(a,String(i+1),x,h*.475+20,19,navy,700)
  ;[t,u,v].forEach((s,j)=>s&&type(a,s,x,h*(.57+j*.028),11,'#fff',j?400:600,'center',w*.29))
 }
 a.strokeStyle='#fff';a.lineWidth=3;a.strokeRect(w*.14,h*.67,w*.1,h*.12);disc(a,'#fff',w*.19,h*.775,2.4)
 pill(a,'#fbfbf8',w*.36,h*.665,w*.28,w*.28,10);code(a,w*.385,h*.665+w*.025,w*.23)
 disc(a,'#fff',w*.81,h*.685,8);a.beginPath();a.moveTo(w*.74,h*.8);a.lineTo(w*.74,h*.745);a.lineTo(w*.88,h*.745);a.lineTo(w*.88,h*.8);a.stroke()
 type(a,'Follow instructions to receive a refund',w/2,h*.925,11,'#fff',400);type(a,'and track your refund status',w/2,h*.952,11,'#fff',400)
}
function list(tile){
 tile('title',1720,160,(a,w)=>fit(a,'Tax Refund Center',8,122,w-16,152,navy,700))
 tile('names',1000,150,a=>{
  disc(a,'#cf3040',93,73,60)
  for(const [x,y,r,t] of [[74,84,31,.1],[113,102,20,.5],[128,72,12,.2]])blossom(a,'#fbf6f2',x,y,r,t)
  for(const [x,y,r] of [[150,38,9],[158,62,7],[34,112,9],[52,130,7]])blossom(a,'#cf3040',x,y,r,1)
  fit(a,'Japan.',182,97,112,35,'#26282e',700);fit(a,'Tax-free Counter',304,97,243,34,'#4a4d54',300);fit(a,'Global Blue',680,97,312,43,navy,700)
 })
 tile('enjoy',640,140,a=>{pill(a,'#fbfbfa',4,15,246,110);fit(a,'Enjoy',42,92,168,72,'#3550b4',400);fit(a,'the journey',270,92,346,70,'#fbfbfa',400)})
 for(const n of [1,2,3])tile('no'+n,140,140,(a,w)=>type(a,String(n),w/2,116,124,'#2b3596',800))
 tile('resident',396,468,resident)
 tile('route',250,350,(a,w,h)=>{pill(a,'#eef0f1',0,0,w,h,6);type(a,'Route',w/2,62,46,'#39415a',600);rows(a,w,h,'#5a6070',[[.41,.24,.18,.03],[.38,.3,.24,.03],[.41,.36,.18,.03],[.39,.42,.22,.03]]);arrow(a,'#273047',44,216,164,78)})
 tile('guide',250,350,(a,w,h)=>{pill(a,'#eceeee',0,0,w,h,6);rows(a,w,h,'#4b5060',[[.14,.08,.72,.05],[.62,.24,.24,.025],[.62,.31,.24,.025],[.62,.38,.2,.025],[.62,.45,.24,.025]]);rows(a,w,h,'#777c86',lines(.12,.64,6,.045,.76,.018))})
 tile('taxfree',300,420,(a,w,h)=>{
  // A4横の紙を上下に2枚。下の紙の手書きは読めた範囲がなく、行の位置だけ。
  rect(a,'#f4f6f8',0,0,w,h);a.strokeStyle='#3c4150';a.lineWidth=4;a.beginPath();a.moveTo(24,44);a.lineTo(48,24);a.lineTo(48,64);a.closePath();a.stroke();a.strokeRect(52,34,26,20)
  rect(a,'#7b7f88',42,82,216,66);type(a,'Tax Free',w/2,130,44,'#f7f7f7',600,'center',196)
  rect(a,'#3c4150',0,202,w,3)
  a.globalAlpha=.62;rows(a,w,h,'#2f5fae',[[.07,.385,.6,.022],[.32,.43,.6,.022],[.26,.53,.42,.022],[.1,.6,.72,.035],[.1,.67,.8,.035],[.08,.77,.44,.018],[.08,.82,.5,.018],[.08,.87,.46,.018],[.08,.92,.5,.018]]);a.globalAlpha=1
 })
 for(const [i,n] of ['paperA','paperB'].entries())tile(n,320,226,(a,w,h)=>{
  rect(a,'#dfddd3',0,0,w,h);rows(a,w,h,'#aaa99f',i?[...lines(.06,.07,4,.075,.86,.026),...lines(.06,.42,3,.07,.86,.024)]:[[.06,.07,.5,.05],...lines(.06,.18,5,.075,.86,.026)])
  rows(a,w,h,'#76766f',i?[[.42,.68,.5,.035],[.06,.84,.86,.028]]:[[.06,.62,.86,.03],[.06,.76,.7,.028],[.06,.88,.8,.028]])
 })
 for(const [i,n] of ['stepsA','stepsB'].entries())tile(n,320,226,(a,w,h)=>{
  rect(a,'#e4e2d8',0,0,w,h)
  for(let r=0;r<3;r++)for(let c=0;c<2;c++){const x=.05+c*.48,y=.07+r*.31;rows(a,w,h,'#5e5f5b',[[x,y,.1+.05*((r+c+i)%2),.075]]);rows(a,w,h,'#b3b2a8',lines(x+.2,y,3,.075,.22,.024,.6));if(!c)rows(a,w,h,'#5e5f5b',[[.45,y+.02,.05,.04]])}
 })
 tile('booth',300,420,(a,w,h)=>{rect(a,'#dcdacf',0,0,w,h);rows(a,w,h,'#4c4d4b',[[.07,.05,.84,.03],[.12,.095,.74,.028],[.07,.19,.62,.024],[.07,.265,.8,.026],[.07,.345,.84,.026],[.07,.435,.36,.024],[.07,.505,.46,.024],[.07,.575,.38,.024]])})
 tile('siteA',340,240,site);tile('siteB',340,240,site)
 tile('noteA',340,240,(a,w,h)=>{rect(a,paper,0,0,w,h);rows(a,w,h,'#4e5259',[[.07,.05,.8,.035],[.1,.66,.42,.03]]);rows(a,w,h,'#9b9ea3',lines(.09,.13,3,.04,.82,.014));code(a,62,74,58);code(a,190,74,58);rows(a,w,h,'#c9cbce',[[.07,.72,.86,.22]]);rows(a,w,h,'#777b81',[[.12,.76,.26,.02],[.46,.76,.4,.02],[.12,.86,.5,.02]])})
 tile('noteB',340,240,(a,w,h)=>{rect(a,paper,0,0,w,h);rows(a,w,h,'#5a5e65',[[.14,.09,.68,.028],[.08,.15,.84,.022]]);code(a,46,92,76);rows(a,w,h,'#888c92',[[.62,.26,.28,.018],[.62,.33,.28,.018],[.62,.42,.28,.1],[.62,.6,.22,.03],[.55,.74,.3,.04],[.6,.84,.3,.04]])})
 tile('noteC',230,220,(a,w,h)=>{rect(a,paper,0,0,w,h);rows(a,w,h,'#7d95a4',[[.2,.16,.6,.03],[.2,.23,.6,.03]]);code(a,80,76,64);rows(a,w,h,'#8b8f94',lines(.16,.68,5,.05,.7,.016))})
 // 上下の帯は淡い色面だけにし、会期の装飾図案は描かない。
 tile('noteD',340,250,(a,w,h)=>{rect(a,paper,0,0,w,h);for(const y of [0,h*.92])for(let i=0;i<8;i++)rect(a,['#b9c3da','#dcb9be','#c6c9ce'][i%3],i*w/8,y,w/8,h*.08);rows(a,w,h,'#3f434a',[[.22,.12,.5,.03],[.12,.2,.74,.045],[.12,.28,.74,.045]]);rows(a,w,h,'#a4a7ac',[[.12,.38,.76,.3],...lines(.12,.72,4,.045,.76,.016)])})
 tile('leafA',250,350,(a,w,h)=>{rect(a,'#f1f1ea',0,0,w,h);rows(a,w,h,'#9da0a0',[[.1,.13,.2,.014],[.62,.13,.24,.014]]);rows(a,w,h,'#55595f',[[.2,.27,.5,.02],[.2,.35,.56,.024],[.2,.43,.56,.024],[.2,.52,.2,.024]])})
 tile('leafB',250,350,(a,w,h)=>{rect(a,'#f0f1f0',0,0,w,h);rect(a,'#7d9cc6',0,0,w,h*.2);rows(a,w,h,'#3f5f97',[[.08,.03,.2,.03],[.5,.02,.34,.04],[.08,.1,.24,.03],[.5,.1,.34,.03]]);rows(a,w,h,'#7a828f',[[.1,.26,.24,.08],[.54,.27,.32,.03],[.54,.36,.32,.02],[.12,.5,.22,.05],[.12,.6,.18,.08],[.5,.5,.34,.02],[.5,.62,.3,.02]]);rows(a,w,h,'#dba095',[[.08,.74,.3,.03],[.5,.74,.34,.03],[.08,.8,.82,.03]]);rect(a,'#557ab5',0,h*.96,w,h*.04)})
 tile('hung',150,212,(a,w,h)=>{rect(a,'#f3f3ee',0,0,w,h);rows(a,w,h,'#60646a',[[.14,.08,.7,.05],[.2,.17,.58,.03]]);code(a,42,64,66);rows(a,w,h,'#999ca0',lines(.14,.7,4,.065,.72,.022))})
 // 非常口の標準の図記号。
 tile('exit',190,140,(a,w,h)=>{pill(a,'#f2fbf4',0,0,w,h,6);rect(a,'#1f9d5c',12,12,116,116);disc(a,'#f7fff9',78,34,10);a.strokeStyle='#f7fff9';a.lineCap='round';for(const [l,p] of [[14,[[74,52],[64,76]]],[10,[[66,76],[86,88],[82,112]]],[10,[[64,78],[54,98],[34,100]]],[8,[[72,52],[94,62],[106,54]]],[8,[[70,52],[50,56],[44,72]]]]){a.lineWidth=l;a.beginPath();p.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.stroke()}arrow(a,'#1f9d5c',136,50,44,40)})
 tile('blue',64,64,(a,w,h)=>{rect(a,'#2f62a8',0,0,w,h);pill(a,'#d5e2ee',17,15,30,30,6)})
 tile('dial',72,64,(a,w,h)=>{pill(a,'#e9e9e4',0,0,w,h,5);rect(a,'#8c938f',12,10,48,34);rect(a,'#4f5653',18,16,26,12);disc(a,'#8a8d8b',14,54,2.6)})
 tile('tag',60,120,(a,w,h)=>{pill(a,'#7f9cae',0,0,w,h,4);rows(a,w,h,'#dfe8ec',[[.2,.1,.6,.3],[.2,.5,.6,.06],[.2,.62,.5,.06]])})
}
