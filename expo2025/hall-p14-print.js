// P14 の印刷面。2025年6月4日・6月24日の来場者写真で読めた文言だけを描き直す。
// 読めない行は行数・長さ・濃さだけを残す（line）。QRは読取用の模様を作らず、位置合わせ記号と平均の濃さで示す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const JP='"Hiragino Sans","Noto Sans JP","Yu Gothic","Meiryo",sans-serif'
const LT='Montserrat,"Avenir Next","Helvetica Neue",Arial,sans-serif'
const SLAB='Rockwell,"Rockwell Nova","Roboto Slab","Bookman Old Style","Noto Serif",Georgia,serif'
const navy='#27348b',purple='#5d2a86',ink='#26262b'
const VW=3600,VH=3600
export const printRects={}
export function layPrints(){
 // 幅と高さは仮想の画素。棚に詰める順で並べる。
 const sizes={
  delivery:[560,560],information:[560,560],mobility:[560,560],drone:[560,560],flagWhite:[270,1130],flagBlue:[270,1130],suitcase:[480,640],
  kosen:[600,860],wizurg:[600,860],navi1:[600,640],navi2:[600,640],ichimill:[330,860],carry:[300,430],rtk:[300,430],honda:[760,540],
  tech:[1000,680],future:[1000,680],nakanoshima:[860,680],spec:[560,430],
  tv:[960,540],caption:[960,420],slide:[720,540],map:[560,470],
  glafit:[660,460],touch:[660,400],entry:[520,380],stamp:[520,380],photo:[520,340],plate:[620,310],
  basket:[520,280],experience:[420,170],motion:[420,300],swirl:[300,220],mobi:[360,110],exit:[150,150],badge:[220,70]
 }
 // 高さの大きい順に、段差のある上端へ詰める。
 let line=[[0,VW,0]]
 for(const [k,[w,h]] of Object.entries(sizes).sort((a,b)=>b[1][1]-a[1][1]||b[1][0]-a[1][0])){
  let best
  for(const [x] of line){
   if(x+w>VW)continue
   const y=Math.max(...line.filter(e=>e[0]<x+w+6&&e[1]>x).map(e=>e[2]))
   if(!best||y<best[1]||y===best[1]&&x<best[0])best=[x,y]
  }
  const [x,y]=best,e=Math.min(VW,x+w+6);if(y+h>VH)throw Error('印刷面が収まりません '+k)
  line=[...line.flatMap(([a,b,t])=>[[a,Math.min(b,x),t],[Math.max(a,e),b,t]]).filter(t=>t[1]>t[0]),[x,e,y+h+6]].sort((a,b)=>a[0]-b[0])
  printRects[k]={x,y,w,h,uv:[(x+2)/VW,(y+2)/VH,(x+w-2)/VW,(y+h-2)/VH]}
 }
 return printRects
}
export function printer(mobile){
 layPrints()
 const page=document.createElement('canvas'),scale=(mobile?1800:3072)/VW
 page.width=Math.round(VW*scale);page.height=Math.round(VH*scale)
 const c=pen(page.getContext('2d'),letters)
 c.scale(scale,scale)
 const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const round=(x,y,w,h,r,k,edge,lw=3)=>{
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
  if(k){c.fillStyle=k;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
 }
 function text(s,x,y,size,o={}){
  // y は文字の中心。w を渡すと実写の幅に合わせて字幅を縮める。
  c.save();c.font=(o.style?o.style+' ':'')+(o.weight||500)+' '+size+'px '+(o.font||JP)
  c.textBaseline='middle';c.textAlign=o.align||'left';c.fillStyle=o.color||ink
  const m=c.measureText(s).width,k=o.w&&m?Math.min(o.stretch?9:1,o.w/m):1
  c.translate(x,y);c.scale(k,1)
  if(o.edge){c.strokeStyle=o.edge;c.lineWidth=o.lw||6;c.lineJoin='round';c.strokeText(s,0,0)}
  c.fillText(s,0,0);c.restore()
 }
 const line=(x,y,w,size=9,k='#8f8f96')=>{c.fillStyle=k/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
 function gradient(x0,y0,x1,y1,...stops){
  const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g
 }
 function strokes(list,k,lw){
  c.strokeStyle=k;c.lineWidth=lw;c.lineJoin=c.lineCap='round'
  for(const p of list){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);c.stroke()}
 }
 // 網目で編んだ R 形の記号。外形のくびれと交差する曲線は正面看板・のぼりの写真に合わせた。
 function emblem(x,y,w,h,k,lw=w*.045){
  c.save();c.translate(x,y);c.scale(w,h);const path=new Path2D('M.04,.03 Q.06,0 .1,.01 L.8,.01 Q.99,.05 .97,.27 Q.95,.46 .83,.54 Q.86,.76 .99,.96 Q.98,1 .93,.99 L.07,.99 Q.0,1 .02,.94 Q.22,.5 .04,.03 Z')
  c.lineWidth=lw/Math.min(w,h);c.strokeStyle=k;c.lineJoin='round';c.stroke(path);c.clip(path)
  c.lineWidth*=.62
  for(const d of ['M.05,.1 Q.5,.16 .95,.4','M.02,.94 Q.2,.4 .82,.02','M.1,.25 Q.55,.5 .84,.55 Q.6,.8 .1,.82','M.3,0 Q.3,.5 .93,.95','M.6,0 Q.3,.55 .35,1','M.13,.6 Q.6,.4 .97,.2','M.12,.42 Q.5,.75 .6,1','M.95,.3 Q.72,.7 .75,1','M.05,.96 Q.5,.7 .9,.75'])c.stroke(new Path2D(d))
  c.restore()
 }
 const experience=(x,y,h,k=navy)=>{emblem(x,y,h*.92,h,k);text('ROBOT',x+h*1.16,y+h*.27,h*.47,{weight:700,font:LT,color:k});text('EXPERIENCE',x+h*1.16,y+h*.77,h*.47,{weight:700,font:LT,color:k,w:h*3.35})}
 function code(x,y,s){
  // QR。実写から復号できないため、符号に見える偽の升目は描かない。
  box(x,y,s,s,'#fff');box(x+s*.06,y+s*.06,s*.88,s*.88,'#8a8a8c')
  for(const [a,b] of [[.06,.06],[.66,.06],[.06,.66]]){box(x+s*(a-.02),y+s*(b-.02),s*.32,s*.32,'#fff');box(x+s*a,y+s*b,s*.28,s*.28,'#151517');box(x+s*(a+.04),y+s*(b+.04),s*.2,s*.2,'#fff');box(x+s*(a+.08),y+s*(b+.08),s*.12,s*.12,'#151517')}
 }
 const scan=(x,y,w,h)=>{c.fillStyle=gradient(x,0,x+w,0,'#6a2a86',navy);c.beginPath();c.moveTo(x,y+h*.24);c.lineTo(x+w*.62,y+h*.24);c.lineTo(x+w*.62,y);c.lineTo(x+w,y+h*.5);c.lineTo(x+w*.62,y+h);c.lineTo(x+w*.62,y+h*.76);c.lineTo(x,y+h*.76);c.fill();text('SCAN ME !',x+w*.06,y+h*.5,h*.2,{color:'#fff',font:LT,w:w*.7})}
 function draw(name,fn){
  const {x,y,w,h}=printRects[name];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()
 }
 // 展示者の標準の案内札。上段の記号、藍から紫の帯、枠の中の写真とQR。
 function board(w,h,o){
  box(0,0,w,h,'#f4f2f6')
  c.globalAlpha=.1;emblem(w*.02,h*.35,w*.36,h*.5,purple,10);emblem(w*.6,h*.42,w*.36,h*.5,purple,10);c.globalAlpha=1
  experience(w*.755,h*.012,h*.062);c.fillStyle=gradient(0,0,w,0,navy,navy,purple);c.fillRect(0,h*.09,w,h*.16)
  text(o.name,w*.5,h*.148,h*.066,{color:'#fff',align:'center',w:w*.9});text(o.en,w*.5,h*.216,h*.034,{color:'#fff',align:'center'})
  text(o.lead,w*.5,h*.318,h*.056,{color:navy,align:'center',w:w*.92});if(o.sub)text(o.sub,w*.5,h*.374,h*.031,{align:'center',w:w*.86})
 }
 function icon(kind,k='#fbf8ee',e='#4a4148',lw=.016){
  // 4種の乗り物。旗の中央の絵を単位枠で描く。
  c.lineWidth=lw;c.strokeStyle=e;c.fillStyle=k;c.lineJoin='round'
  const p=(d,fill=true)=>{const q=new Path2D(d);if(fill)c.fill(q);c.stroke(q)}
  const eye=(x,y,rx,ry)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.stroke();c.beginPath();c.ellipse(x,y,rx*.55,ry*.6,0,0,7);c.stroke()}
  if(kind==='delivery'){
   p('M.0,.42 L.2,.42 Q.26,.44 .27,.5 L.06,.5 Q.0,.48 0,.42Z');p('M.78,.49 L1,.47 Q.98,.55 .9,.57 L.78,.57Z')
   p('M.29,.33 L.62,.33 L.62,.56 L.29,.56Z');p('M.35,.13 L.69,.13 L.69,.33 L.35,.33Z');p('M.54,.33 L.8,.36 L.8,.55 L.54,.55Z')
   p('M.55,.13 L.55,.33 M.61,.13 L.61,.22 L.66,.22 L.66,.13 M.69,.39 L.69,.47 L.75,.47 L.75,.39',false)
   p('M.22,.56 L.66,.56 Q.88,.55 .89,.66 L.86,.84 L.22,.84Z');p('M.22,.7 L.66,.7 M.66,.56 Q.69,.7 .66,.84',false);eye(.74,.69,.045,.08);eye(.84,.69,.035,.07)
  }else if(kind==='information'){
   p('M.36,.02 L.42,.0 L.5,.18 L.44,.2Z');p('M.8,.0 L.86,.05 L.72,.22 L.67,.18Z')
   p('M.3,.38 Q.3,.17 .55,.16 Q.86,.14 .86,.46 Q.86,.68 .76,.84 L.46,.84 Q.52,.6 .43,.5 Q.3,.5 .3,.38Z');eye(.4,.34,.05,.075);eye(.56,.33,.05,.075)
   p('M.46,.56 L.62,.52 M.49,.63 L.64,.6 M.5,.7 L.63,.69 M.62,.5 Q.7,.7 .64,.84',false);p('M.34,.86 Q.32,.83 .37,.82 L.86,.82 Q.9,.83 .88,.87 L.82,.95 L.42,.95Z')
  }else if(kind==='mobility'){
   p('M.0,.76 L.05,.5 Q.18,.13 .5,.12 Q.84,.13 .95,.52 L1,.78 L.96,.8 L.03,.8 Q0,.8 0,.76Z')
   c.fillStyle='#8f82c9';c.fill(new Path2D('M.11,.48 Q.2,.21 .46,.18 Q.33,.3 .3,.49Z M.36,.49 Q.42,.2 .5,.18 Q.8,.18 .89,.5Z'));p('M.05,.5 Q.5,.49 .95,.52 M.32,.56 Q.34,.2 .5,.12 M.48,.17 L.48,.74 L.7,.74 L.7,.5',false)
   c.fillStyle=k;for(let j=0;j<5;j++){p(`M${.12+j*.05},.5 Q${.12+j*.05},.4 ${.16+j*.05},.4 L${.19+j*.05},.4 L${.18+j*.05},.5Z`);p(`M${.64+j*.05},.5 Q${.64+j*.05},.4 ${.67+j*.05},.4 L${.7+j*.05},.4 L${.7+j*.05},.5Z`)}
   eye(.055,.61,.032,.06);eye(.2,.6,.036,.066)
   for(const [x,r] of [[.13,.05],[.36,.1],[.64,.05],[.86,.05]]){c.beginPath();c.ellipse(x,.8,r*.72,r,0,0,7);c.fillStyle=k;c.fill();c.stroke()}
   c.beginPath();c.ellipse(.36,.8,.034,.05,0,0,7);c.stroke()
  }else{
   p('M.0,.15 L.5,.06 M.45,.1 L1,.0 M.22,.13 L.35,.33 M.42,.1 L.47,.28 M.62,.06 L.56,.3 M.86,.03 L.72,.28',false)
   p('M.24,.42 Q.26,.27 .5,.25 Q.72,.25 .74,.35 Q.74,.5 .5,.54 Q.24,.55 .24,.42Z');p('M.25,.42 Q.5,.43 .74,.34',false)
   p('M.28,.52 L.2,.84 L.26,.84 L.34,.55Z');p('M.55,.4 L.68,.86 L.73,.83 L.6,.38Z');p('M.68,.42 L.86,.79 L.8,.83 L.63,.46Z');p('M.3,.72 Q.33,.62 .42,.66 Q.5,.56 .58,.66 L.6,.74 L.24,.78Z');p('M.2,.76 L.62,.74 L.66,.88 L.21,.92Z');p('M.66,.88 L.84,.8 M.62,.74 L.78,.7',false)
  }
 }
 for(const [k,label,tw] of [['delivery','DELIVERY',.62],['information','INFORMATION',.76],['mobility','MOBILITY',.67],['drone','DRONE',.52]])draw(k,(w,h)=>{
  c.fillStyle=gradient(w*.2,0,w*.36,h,'#6e3fa3','#7a55b4','#6f7fce','#4f94cf');c.fillRect(0,0,w,h)
  // 斜めの街路網。4枚とも共通の図柄。
  strokes([[.9*w,-.05*h,.8*w,.25*h,.69*w,.39*h,.55*w,.62*h,.27*w,.98*h],[-.02*w,.42*h,.2*w,.52*h,.45*w,.55*h,.8*w,.53*h,1.03*w,.5*h],[-.02*w,.64*h,.25*w,.7*h,.46*w,.75*h,.7*w,.8*h,1*w,.93*h],[1.02*w,.3*h,.91*w,.55*h,.84*w,.88*h]],'#b9b8e2',w*.055)
  text(label,w*.5,h*.225,w*.128,{style:'italic',weight:500,font:SLAB,color:'#fbf9ff',align:'center',w:w*tw,stretch:true})
  c.save();const s=k==='mobility'?.68:k==='delivery'?.58:.46;c.translate(w*(.5-s*.5),h*.33);c.scale(w*s,h*(k==='mobility'?.42:.36));icon(k,'#fbf8ee','#4a4148',.013);c.restore()
  emblem(w*.445,h*.755,w*.12,h*.11,'#fff');text('ROBOT',w*.445,h*.885,w*.03,{weight:700,font:LT,color:'#fff'});text('EXPERIENCE',w*.445,h*.914,w*.03,{weight:700,font:LT,color:'#fff',w:w*.2})
 })
 for(const [k,base,mesh,fg] of [['flagWhite','#eef0f6','#dfe2ee','#2f55b0'],['flagBlue','#2466bd','#2b7ed0','#f4f6fb']])draw(k,(w,h)=>{
  box(0,0,w,h,base);strokes([[0,.1*h,.6*w,.12*h,w,.2*h],[.2*w,0,.3*w,.2*h,0,.36*h],[w,.3*h,.4*w,.4*h,0,.62*h],[.1*w,.45*h,.7*w,.6*h,w,.86*h],[w,.62*h,.5*w,.74*h,0,.94*h],[.7*w,0,.6*w,.2*h,w,.44*h],[.2*w,h,.5*w,.8*h,.9*w,h]],mesh,w*.05)
  emblem(w*.24,h*.105,w*.5,h*.112,fg)
  c.save();c.translate(w*.62,h*.245);c.rotate(Math.PI/2);text('ROBOT & MOBILITY',0,0,w*.2,{weight:700,font:LT,color:fg,w:h*.66,stretch:true});text('STATION',0,w*.27,w*.2,{weight:700,font:LT,color:fg,w:h*.295,stretch:true});c.restore()
 })
 const notice=(w,h,fn)=>{box(0,0,w,h,'#ddd9ee');experience(w*.14,h*.055,h*.23,'#3f74b8');round(w*.035,h*.36,w*.93,h*.59,h*.05,'#fbfafc','#4c55a8',4);fn()}
 draw('entry',(w,h)=>notice(w,h,()=>{text('会場内は自由にご覧下さい',w*.5,h*.51,h*.105,{align:'center',w:w*.9});text('Please come and see it',w*.08,h*.7,h*.085,{font:LT,w:w*.6});text('without waiting in line',w*.08,h*.83,h*.085,{font:LT,w:w*.6})}))
 draw('stamp',(w,h)=>notice(w,h,()=>{text('スタンプ台は出口出て',w*.5,h*.47,h*.105,{align:'center',w:w*.84});text('左にございます',w*.5,h*.6,h*.105,{align:'center',w:w*.6});text('The stamp pad is on the',w*.08,h*.74,h*.082,{font:LT,w:w*.62});text('left after exiting',w*.08,h*.86,h*.082,{font:LT,w:w*.45})}))
 draw('photo',(w,h)=>notice(w,h,()=>{
  c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.arc(w*.23,h*.65,h*.2,0,7);c.stroke();round(w*.155,h*.585,w*.15,h*.15,8,ink);box(w*.2,h*.55,w*.06,h*.05,ink);c.fillStyle='#fff';c.beginPath();c.arc(w*.23,h*.66,h*.055,0,7);c.fill();c.fillStyle=ink;c.beginPath();c.arc(w*.23,h*.66,h*.036,0,7);c.fill()
  text('撮影',w*.65,h*.49,h*.135,{align:'center'});text('スポット',w*.65,h*.67,h*.135,{align:'center'});text('Filming Location',w*.93,h*.86,h*.085,{font:LT,align:'right',w:w*.5})
 }))
 draw('touch',(w,h)=>{box(0,0,w,h,'#ded6ea');experience(w*.12,h*.05,h*.26);round(w*.03,h*.38,w*.94,h*.58,h*.04,'#fbfafc','#333a5c',4)
  const x=w*.24,y=h*.67,r=h*.225;round(x-r*.42,y-r*.1,r*.8,r*.75,r*.2,'#222');for(let i=0;i<4;i++)round(x-r*.42+i*r*.21,y-r*(.55+[.05,.15,.12,0][i]),r*.17,r*.7,r*.08,'#222');round(x-r*.72,y,r*.42,r*.2,r*.1,'#222')
  c.strokeStyle='#d6242c';c.lineWidth=r*.2;c.beginPath();c.arc(x,y,r,0,7);c.moveTo(x-r*.7,y-r*.7);c.lineTo(x+r*.7,y+r*.7);c.stroke()
  text('お手を',w*.67,h*.47,h*.12,{align:'center'});text('触れないで',w*.67,h*.61,h*.12,{align:'center'});text('ください',w*.67,h*.75,h*.12,{align:'center'});text('Please Do Not Touch',w*.67,h*.88,h*.068,{font:LT,align:'center'})
 })
 draw('honda',(w,h)=>{
  board(w,h,{name:'本田技研工業株式会社',en:'Honda Motor Co., Ltd.',lead:'人混みでもスムーズに動けるハンズフリーモビリティ',sub:'Move Effortlessly: Intuitive Personal Mobility for Shared Spaces'})
  text('UNI-ONE',w*.51,h*.475,h*.1,{align:'center',weight:400});text('ユニワン',w*.51,h*.56,h*.05,{align:'center'})
  c.fillStyle='#3d4aa6';c.beginPath();c.ellipse(w*.865,h*.5,w*.112,h*.088,0,0,7);c.fill();['フューチャーライフ','ヴィレッジで乗車体験実施中！','Ride-tour available at','the Future Life Village'].forEach((s,i)=>text(s,w*.865,h*(.455+i*.031),h*.022,{color:'#fff',align:'center',w:w*.2}))
  round(w*.1,h*.63,w*.81,h*.325,10,null,navy,4);box(w*.135,h*.655,w*.27,h*.27,'#55525a');round(w*.215,h*.69,w*.11,h*.2,16,'#1a1a1c');round(w*.205,h*.75,w*.13,h*.12,14,null,'#d9d9d9',6)
  scan(w*.425,h*.72,w*.135,h*.15);for(const [x,s] of [[.58,'日本語'],[.745,'English']]){code(w*x,h*.665,w*.13);box(w*x,h*.865,w*.13,h*.055,'#3d3a40');text(s,w*(x+.065),h*.893,h*.034,{color:'#fff',align:'center'})}
 })
 draw('glafit',(w,h)=>{
  board(w,h,{name:'glafit株式会社',en:'glafit Inc.',lead:'ワクワクが体感できるモビリティ — 4輪型特定小型原動機付自転車'})
  line(w*.14,h*.378,w*.7,12);text('WAKU MOBI',w*.5,h*.475,h*.11,{align:'center',weight:400});text('ワクモビ',w*.5,h*.565,h*.05,{align:'center'})
  round(w*.09,h*.63,w*.82,h*.32,9,null,navy,4);box(w*.13,h*.655,w*.27,h*.27,'#232226');round(w*.2,h*.76,w*.05,h*.12,8,'#b2a48f');round(w*.28,h*.74,w*.05,h*.1,8,'#b5713c')
  scan(w*.425,h*.72,w*.14,h*.15);for(const [x,s] of [[.59,'日本語'],[.755,'English']]){code(w*x,h*.665,w*.125);box(w*x,h*.865,w*.125,h*.055,'#3d3a40');text(s,w*(x+.062),h*.893,h*.034,{color:'#fff',align:'center'})}
 })
 draw('nakanoshima',(w,h)=>{box(0,0,w,h,'#f4f2f6')
  c.save();c.scale(1,.64);board(w,h,{name:'中之島ロボットチャレンジ実行委員会',en:'Nakanoshima Robot Challenge Commiittee',lead:'屋内外の自律作業ロボットと人が共存する未来',sub:'A future where autonomous indoor and outdoor robots coexist with humans'})
  round(w*.11,h*.44,w*.76,h*.5,12,null,navy,4);box(w*.14,h*.48,w*.24,h*.4,'#c2c6bd');box(w*.14,h*.48,w*.24,h*.17,'#56635a');for(let i=0;i<14;i++)box(w*(.143+i*.017),h*.49,w*.007,h*.13,'#8b978f');c.fillStyle='#7ba53c';c.beginPath();c.ellipse(w*.27,h*.74,w*.1,h*.085,0,0,7);c.fill();c.fillStyle='#dcded8';c.beginPath();c.ellipse(w*.275,h*.735,w*.04,h*.035,0,0,7);c.fill();for(const [x,y] of [[.2,.72],[.235,.79],[.27,.735],[.31,.72],[.34,.76]])box(w*x,h*y,w*.01,h*.045,'#3f443f')
  scan(w*.4,h*.6,w*.13,h*.19);for(const [x,s] of [[.55,'日本語'],[.71,'English']]){box(w*x,h*.49,w*.135,h*.31,'#fff');code(w*x,h*.5,w*.13);box(w*x,h*.83,w*.13,h*.06,'#3d3a40');text(s,w*(x+.065),h*.862,h*.04,{color:'#fff',align:'center'})}
  c.restore();const y0=h*.66;box(w*.04,y0,w*.92,h*.03,'#3d3a40');text('参加者名 Participant name',w*.22,y0+h*.015,h*.02,{color:'#fff',align:'center'});text('参加ロボット Participating robots',w*.7,y0+h*.015,h*.02,{color:'#fff',align:'center'})
  const rows=[['神戸市立工業高等専門学校 / Universal Hands株式会社','Kobe City College of Technology / Universal Hands, Co., Ltd.','● Navitoon（ナビトーン）　● Nextoon, Unitree Go2（ネクストーン、ユニツリー ゴーツー）','● UnitreeGo2, Go1, A1（ユニツリーゴーツー、ゴーワン、エーワン）'],['パナソニックアドバンストテクノロジー株式会社','Panasonic Advanced Technology Development Co.,Ltd.','● @mobi No.1（アットモビ ナンバーワン）　● @mobi No.2（アットモビ ナンバーツー）',''],['大阪工業大学  Osaka Institute of Technology','','● Sirius（シリウス）',''],['宇都宮大学 / REACT株式会社','Utsunomiya University / REACT Co., Ltd.','● 陽牛（HINOGI）',''],['北陽電機株式会社  HOKUYO AUTOMATIC CO.,LTD.','','● WizURG（ウィズアージ）',''],['宇都宮大学  Utsunomiya University','','● Jbot（ジェイボット）　● Kosobot（コソボット）','● LRTbot（エルアールティーボット）　● Signagebot（サイネージボット）']]
  let y=y0+h*.035;for(const r of rows){const k=r[1]||r[3]?h*.057:h*.036;strokes([[w*.04,y+k,w*.5,y+k,w*.96,y+k]],'#777',1.5);text(r[0],w*.05,y+(r[1]?h*.016:k*.5),h*.02,{w:w*.43});if(r[1])text(r[1],w*.05,y+h*.04,h*.018,{w:w*.43});text(r[2],w*.5,y+(r[3]?h*.016:k*.5),h*.02,{w:w*.45});if(r[3])text(r[3],w*.5,y+h*.04,h*.018,{w:w*.45});y+=k}
 })
 draw('tech',(w,h)=>{
  c.fillStyle=gradient(0,0,0,h,'#eceae9','#d9d7d6','#b9b7b6');c.fillRect(0,0,w,h)
  // 左の車両背面。箱、泥よけ、車輪、傾きを示す桃色の線。
  c.save();c.translate(w*.03,h*.05);c.scale(w*.3,h*.8);c.fillStyle='#d7dfe2';c.fill(new Path2D('M.56,.08 L.78,.2 L.8,.5 L.62,.5Z'));c.fillStyle='#1f1f22';for(const d of ['M.16,.03 Q.5,-.03 .7,.08 L.76,.2 L.36,.19 Q.3,.06 .16,.03Z','M.22,.06 L.26,.06 L.29,.3 L.25,.3Z','M.52,.19 L.56,.19 L.56,.3 L.52,.3Z','M.12,.2 L.6,.21 L.62,.62 L.5,.66 L.16,.63 L.08,.55Z'])c.fill(new Path2D(d));c.fillStyle='#a99a8a';c.fill(new Path2D('M.12,.67 L.58,.67 L.74,.71 L.72,.9 L.6,.88 L.58,.96 L.14,.93 L.08,.72Z'));c.fillStyle='#1b1b1d';c.fill(new Path2D('M.18,.72 L.52,.72 L.5,.9 L.2,.88Z'));for(const [x,y,r] of [[.2,.98,.07],[.6,.92,.1],[.8,.86,.09]]){c.beginPath();c.ellipse(x,y,r*.6,r,0,0,7);c.fill()}
  c.fillStyle='#79c7e6';c.fill(new Path2D('M.52,1 L.82,.99 L.78,1.07 L.46,1.07Z'));c.strokeStyle='#d62a72';c.lineWidth=.014;c.stroke(new Path2D('M0,.64 L.92,.66 M.0,1.05 L.92,.99'));c.restore()
  text('glafit',w*.09,h*.94,h*.05,{weight:800,font:LT,style:'italic',color:'#1d1d1f'})
  text("WAKU MOBI's Technology",w*.965,h*.085,h*.052,{align:'right',weight:500,w:w*.44});text('WAKU MOBI',w*.965,h*.18,h*.12,{align:'right',weight:700,font:LT,color:'#35589f',w:w*.57,stretch:true});text('の持つ技術',w*.955,h*.29,h*.07,{align:'right',weight:700,color:'#3a3a40'})
  text('姿勢制御技術',w*.39,h*.33,h*.058,{weight:700});['車速やハンドル角等の情報に基づき、車体の傾斜角を制御する','ことで、二輪車並の幅の狭い車両においても高い自立安定性を','実現できる技術です。'].forEach((s,i)=>text(s,w*.39,h*(.385+i*.038),h*.031,{w:w*.565}))
  text('Posture Control Technology',w*.39,h*.515,h*.05,{weight:700,w:w*.44});['This technology controls the tilt angle of the vehicle body based on','information such as vehicle speed and steering wheel angle to','achieve a high degree of independent stability even in a vehicle as','narrow as a motorcycle.'].forEach((s,i)=>text(s,w*.39,h*(.56+i*.029),h*.026,{w:w*.56}))
  round(w*.385,h*.675,w*.57,h*.235,10,'#e9eaf0');text('WAKU MOBI は 特定小型原動機付自転車 の車両です',w*.4,h*.692,h*.036,{weight:700,w:w*.53,color:'#30406f'});['WAKU MOBI is classified as a "specified small motorized bicycle"','under Japanese vehicle regulations. ※1'].forEach((s,i)=>text(s,w*.4,h*(.727+i*.026),h*.023,{w:i?w*.33:w*.52}))
  text('■ 16歳以上の方は免許を所持していなくても運転可能',w*.4,h*.788,h*.03,{weight:700,color:'#30406f',w:w*.46});['Can be operated by persons 16 years of age and older without a',"driver's license."].forEach((s,i)=>text(s,w*.418,h*(.817+i*.024),h*.024,{w:i?w*.12:w*.48}));text('■ 時速20kmで走行可能',w*.4,h*.871,h*.03,{weight:700,color:'#30406f'});text('The vehicle can travel at a maximum speed of 20 km.',w*.418,h*.9,h*.024,{w:w*.4})
  ;['※1 Localized compliance with the laws and regulations of each country is possible.','The maximum speed of 20 km/h is a legal specification set in Japan.'].forEach((s,i)=>text(s,w*.39,h*(.938+i*.025),h*.02,{w:i?w*.44:w*.54}))
 })
 draw('future',(w,h)=>{
  box(0,0,w,h,'#f3f2f3');c.fillStyle=gradient(0,0,w,0,'#2f86c6','#3f4db0');c.fillRect(0,0,w,h*.215);text('WAKU MOBIの目指す未来',w*.5,h*.09,h*.075,{align:'center',weight:700,color:'#fff',w:w*.74,stretch:true});text('The Future Vision of WAKU MOBI',w*.5,h*.168,h*.046,{align:'center',weight:700,color:'#fff',w:w*.55})
  const sky=(x,y,a,b)=>{c.fillStyle=gradient(0,y,0,y+b,'#6da3d8','#c9dcee','#e9eef3');c.fillRect(x,y,a,b)}
  box(0,h*.215,w*.5,h*.065,'#4b4a4e');text('デリバリー用の車両開発',w*.25,h*.248,h*.04,{align:'center',weight:700,color:'#fff'});sky(0,h*.28,w*.5,h*.315)
  box(0,h*.5,w*.5,h*.095,'#dfe3ea');round(w*.08,h*.32,w*.2,h*.23,40,'#f3f5f7');c.fillStyle='#1c2333';c.beginPath();c.ellipse(w*.12,h*.42,w*.036,h*.085,0,0,7);c.fill();text('Delivery',w*.21,h*.47,h*.022,{color:'#3b8ed0'});c.fillStyle='#1c2333';for(const x of [.13,.25]){c.beginPath();c.arc(w*x,h*.545,h*.028,0,7);c.fill()}
  const mini=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#1f1f22';for(const d of ['M.2,0 L.9,.05 L.95,.12 L.2,.08Z','M.8,.1 L.84,.1 L.84,.4 L.8,.4Z','M.6,.3 L.95,.3 L.95,.6 L.6,.6Z'])c.fill(new Path2D(d));c.fillStyle='#b9ab99';c.fill(new Path2D('M.1,.55 L.3,.5 L.4,.75 L.95,.62 L1,.85 L.05,.85Z'));c.fillStyle='#17171a';for(const p of [[.18,.88],[.85,.88]]){c.beginPath();c.arc(...p,.13,0,7);c.fill()}c.restore()}
  mini(w*.305,h*.36,h*.2);['デリバリー用の車両開発も検討しています。自動','運転技術が進めば、デリバリー専用モビリティが','WAKU MOBIを追従して荷物が運ばれるかもし','れません！'].forEach((s,i)=>text(s,w*.525,h*(.255+i*.039),h*.032,{w:i<3?w*.445:0}))
  text('Development of vehicles for delivery',w*.525,h*.425,h*.034,{weight:700,w:w*.42});['The development of delivery vehicles is also under','consideration.When automated driving technology','advances, mobility specialized for deliveries may','follow the WAKUMOBI to deliver packages!'].forEach((s,i)=>text(s,w*.525,h*(.465+i*.028),h*.025,{w:w*(i<3?.41:.33)}))
  ;['「充電を気にする生活からの解放」についての開','発研究も進めています。これはWAKU MOBIだ','けではなく、街のインフラ整備や給電システム開','発事業者との連携を深めて進めていきたいと思','っています。'].forEach((s,i)=>text(s,w*.03,h*(.645+i*.037),h*.031,{w:i<4?w*.44:0}))
  text('Automatic recharging at parking lots',w*.03,h*.842,h*.033,{weight:700,w:w*.41});['We are also conducting research and development on','"freeing people from a life of worrying about recharging.','We would like to develop this project not only with','WAKU MOBI,but also by deepening cooperation with city','infrastructures and power supply system developers.'].forEach((s,i)=>text(s,w*.03,h*(.876+i*.024),h*.021,{w:w*.44}))
  box(w*.5,h*.6,w*.5,h*.06,'#4b4a4e');text('駐車場での自動充電',w*.75,h*.631,h*.04,{align:'center',weight:700,color:'#fff'});box(w*.5,h*.66,w*.5,h*.34,'#a9d3ea');c.fillStyle='#5fb0dc';c.beginPath();c.ellipse(w*.72,h*.86,w*.18,h*.075,0,0,7);c.fill();mini(w*.62,h*.665,h*.27);text('BATTERY CHARGE',w*.58,h*.955,h*.026,{font:LT,weight:700,color:'#e6ce6e',w:w*.2})
 })
 draw('spec',(w,h)=>{
  box(0,0,w,h,'#f1f0f4');c.globalAlpha=.08;emblem(w*.6,h*.2,w*.4,h*.7,purple,10);c.globalAlpha=1;experience(w*.77,h*.02,h*.06,'#777')
  round(w*.26,h*.06,w*.46,h*.12,10,'#1d1d20');text('e',w*.31,h*.112,h*.13,{weight:800,style:'italic',font:LT,color:'#fff'});text('SNEAKER',w*.4,h*.128,h*.075,{weight:800,style:'italic',font:LT,color:'#fff',w:w*.3,stretch:true})
  round(w*.12,h*.22,w*.76,h*.6,6,null,'#333',2);const label=['','全長','全幅','全高','ホイールベース','シート高','車両重量','最大荷重','最高速度(前方)','電池','走行距離（１充電）']
  strokes([[w*.42,h*.22,w*.42,h*.5,w*.42,h*.82]],'#444',1.5)
  // 数値は現地札で桁まで読めた欄だけ。読み切れない欄は濃淡の行を残す。
  const value=['仕様','','645mm','985mm','810mm','700mm','72kg','','','リチウムイオン','12km']
  for(let i=0;i<11;i++){const y=h*(.247+i*.0545);if(i)strokes([[w*.12,y-h*.027,w*.5,y-h*.027,w*.88,y-h*.027]],'#777',1.2);text(label[i],w*.14,y,h*.032,{w:w*.27});if(value[i])text(value[i],w*.65,y,h*.032,{align:'center'});else line(w*.55,y,w*.2,12)}
  box(w*.32,h*.865,w*.075,h*.075,'#e01f2d');text('DAIHATSU',w*.42,h*.903,h*.07,{color:'#e01f2d',font:LT,weight:600,w:w*.27})
 })
 draw('map',(w,h)=>{
  // 会場図の貼り札。黄色の通行範囲と駐機場の札の位置だけを残し、判読できない文字は行に留める。
  box(0,0,w,h,'#f4f4f5');box(w*.05,h*.13,w*.9,h*.82,'#bfc3c8');text('パーソナルモビリティ',w*.09,h*.045,h*.032);text('Personal Mobility',w*.09,h*.085,h*.034,{weight:700,font:LT});text('通行可能エリアと駐機場',w*.95,h*.05,h*.05,{color:'#cf2430',weight:700,align:'right',w:w*.36});text('Accessible Areas and Parking Areas',w*.95,h*.095,h*.022,{color:'#cf2430',align:'right',w:w*.36})
  strokes([[w*.2,h*.2,w*.17,h*.33,w*.3,h*.42,w*.36,h*.45,w*.4,h*.48],[w*.4,h*.5,w*.55,h*.55,w*.66,h*.75],[w*.42,h*.7,w*.52,h*.6,w*.74,h*.62]],'#ecd92c',15);c.strokeStyle='#ecd92c';c.lineWidth=20;c.beginPath();c.ellipse(w*.55,h*.6,w*.17,h*.21,0,0,7);c.stroke();c.fillStyle='#ecd92c';c.beginPath();c.arc(w*.79,h*.58,w*.045,0,7);c.fill()
  box(w*.75,h*.24,w*.15,h*.09,'#cf2f3c');box(w*.67,h*.4,w*.08,h*.07,'#cf2f3c');box(w*.07,h*.5,w*.17,h*.08,'#2f86c4');for(const [x,y,a] of [[.77,.27,.11],[.77,.3,.09],[.09,.53,.13],[.09,.56,.1]])line(w*x,h*y,w*a,9,'#fff')
  round(w*.05,h*.68,w*.3,h*.24,4,'#f7f7f7','#444',2);for(let i=0;i<5;i++)line(w*.09,h*(.72+i*.04),w*.23,9)
 })
 draw('plate',(w,h)=>{box(0,0,w,h,'#f1f1f3');text('視覚障害者を支援する自律型ナビゲーションロボット',w*.5,h*.17,h*.078,{align:'center',weight:600,w:w*.92,stretch:true});text('AIスーツケース',w*.5,h*.31,h*.15,{align:'center',weight:700,w:w*.45});text('Autonomous navigation robot for the visually impaired people',w*.5,h*.52,h*.062,{align:'center',weight:600,font:LT,w:w*.82});text('The AI Suitcase',w*.5,h*.635,h*.105,{align:'center',weight:700,font:LT,w:w*.34});text('帮助视障人士的自主导航机器人',w*.5,h*.785,h*.06,{align:'center',weight:600});text('AI行李箱',w*.5,h*.89,h*.1,{align:'center',weight:700})})
 draw('suitcase',(w,h)=>{
  // 紅白藍の円。2025年6月24日の正面写真を外装の四辺に合わせて測った中心と半径。
  box(0,0,w,h,'#eff0f3');const r='#d8242f',b='#2b52b4'
  for(const [x,y,s,k] of [[.25,.035,.125,b],[.71,.025,.225,b],[.96,.145,.075,r],[.02,.29,.155,b],[.42,.255,.145,r],[.795,.395,.245,r],[.18,.42,.085,r],[.42,.485,.13,b],[.14,.715,.23,r],[.6,.715,.17,b],[.965,.755,.165,r],[.35,1.02,.2,b],[.735,.985,.13,b]]){c.fillStyle=k;c.beginPath();c.arc(w*x,h*y,w*s,0,7);c.fill()}
  round(w*.085,h*.07,w*.36,h*.05,h*.025,'#141416');c.fillStyle='#3c4148';c.beginPath();c.arc(w*.235,h*.095,h*.015,0,7);c.fill()
 })
 function poster(w,h){box(0,0,w,h,'#f7f6f8');c.fillStyle='#2b58a8';c.fill(new Path2D(`M0,0 L${w},0 L${w},${h*.03} Q${w*.45},${h*.05} 0,${h*.16}Z`));c.fill(new Path2D(`M0,${h} L${w},${h} L${w},${h*.86} Q${w*.5},${h*.96} 0,${h*.975}Z`))}
 draw('wizurg',(w,h)=>{
  poster(w,h);text('自律作業ロボットと人が',w*.63,h*.115,h*.03,{align:'center',font:SLAB});text('共存する未来へ──',w*.68,h*.152,h*.03,{align:'center',font:SLAB})
  const o={align:'center',weight:800,color:'#f5a51c',edge:'#6b3a18',lw:7};text('自律移動ロボット',w*.5,h*.245,h*.07,{...o,w:w*.74});text('Autonomous Mobile Robot',w*.52,h*.297,h*.028,{align:'center',font:LT,w:w*.56});text('「WizURG」',w*.52,h*.352,h*.075,{...o,w:w*.62})
  round(w*.09,h*.42,w*.32,h*.115,6,'#f7efc4','#b89c3c',3);text('周辺エリアの',w*.25,h*.45,h*.032,{align:'center',w:w*.28});text('混雑度計測',w*.25,h*.487,h*.032,{align:'center',w:w*.28});text('Monitoring Congestion Levels',w*.25,h*.519,h*.014,{align:'center',w:w*.28})
  round(w*.62,h*.48,w*.3,h*.125,6,'#d9b7dc','#85418c',3);text('落とし物や',w*.77,h*.51,h*.032,{align:'center'});text('迷子の検知',w*.77,h*.546,h*.032,{align:'center'});text('Lost Item and Missing Person Detection',w*.77,h*.582,h*.014,{align:'center',w:w*.27})
  round(w*.33,h*.66,w*.33,h*.07,10,'#2583c6');round(w*.3,h*.72,w*.39,h*.035,6,'#4b5057');c.fillStyle='#17181b';c.fill(new Path2D(`M${w*.36},${h*.66} L${w*.63},${h*.66} L${w*.58},${h*.61} L${w*.41},${h*.61}Z`));box(w*.42,h*.565,w*.15,h*.05,'#202226');c.fillStyle='#2992d6';c.beginPath();c.ellipse(w*.49,h*.55,w*.15,h*.026,0,0,7);c.fill()
  round(w*.2,h*.775,w*.6,h*.06,20,'#a8327e');text('ユニバーサルマップに対応',w*.5,h*.799,h*.03,{align:'center',weight:700,color:'#fff',w:w*.5});text('Universal Map Compatibility',w*.5,h*.823,h*.013,{align:'center',color:'#fff'});text('ロボットセンサーの世界スタンダード',w*.55,h*.856,h*.024,{align:'center',font:SLAB,w:w*.72});experience(w*.43,h*.872,h*.022,'#5b4a9a');text('HOKUYO',w*.5,h*.909,h*.018,{align:'center',weight:800,font:LT,color:'#2a86c8'})
 })
 // 二枚とも会期中の来場者写真一枚による。上端は写真の外で、小さい本文は読めないため空けている（未確認）。写真の中身は写さず、置き場所だけを色の面で示す。
 draw('carry',(w,h)=>{
  poster(w,h);text('すべての“運ぶ”を自動化する',w*.5,h*.168,h*.046,{align:'center',weight:700,w:w*.84});text('Making All Transport Autonomous',w*.5,h*.212,h*.03,{align:'center',weight:700,color:'#e0504a',w:w*.8})
  for(let i=0;i<6;i++)box(w*(.05+i*.152),h*.46,w*.14,h*.08,['#8b8a6c','#7c8577','#a8926a','#8d8a4a','#77705c','#8f938c'][i])
  round(w*.33,h*.81,w*.2,h*.032,h*.016,'#2a55a5');text('Try it now!',w*.43,h*.826,h*.02,{align:'center',weight:700,color:'#fff'});experience(w*.33,h*.853,h*.042,'#5b6fc0')
 })
 draw('rtk',(w,h)=>{
  box(0,0,w,h,'#f3f2f1');c.fillStyle=gradient(0,0,0,h*.69,'#7fa9bb','#2d6f8d','#123b52');c.fillRect(w*.03,h*.02,w*.94,h*.67)
  const o={align:'center',weight:700,color:'#fff'};text('高精度位置座標と姿勢角、角速度などを',w*.5,h*.575,h*.036,{...o,w:w*.88});text('1デバイスで提供',w*.5,h*.64,h*.072,{...o,weight:800,w:w*.88})
  c.fillStyle='#2a2358';c.beginPath();c.arc(w*.18,h*.79,w*.125,0,7);c.fill();['RTK','コンパスの','特徴'].forEach((s,i)=>text(s,w*.18,h*(.763+i*.027),h*.024,{...o,w:w*.21}))
  text('Roll',w*.41,h*.795,h*.026,{weight:600,font:LT,color:'#2a2358'});text('Yaw',w*.68,h*.735,h*.026,{weight:600,font:LT,color:'#2a2358'});text('Pitch',w*.82,h*.815,h*.026,{weight:600,font:LT,color:'#2a2358'})
  text('姿勢角、角速度、',w*.045,h*.9,h*.022,{weight:600,w:w*.3});box(w*.03,h*.955,w*.94,h*.03,'#26262a');text('SoftBank',w*.5,h*.97,h*.02,{align:'center',weight:600,font:LT,color:'#fff'})
 })
 draw('kosen',(w,h)=>{
  box(0,0,w,h,'#f4f3f5');box(0,h*.045,w,h*.105,'#23529b');text('神戸高専ロボティクス & Universal Hands株式会社',w*.5,h*.08,h*.032,{align:'center',weight:600,color:'#fff',w:w*.93});text('Kobe Kosen Robotics & Universal Hands Corp.',w*.5,h*.122,h*.027,{align:'center',color:'#fff',w:w*.74})
  round(w*.05,h*.165,w*.9,h*.085,8,'#c9252e');text('人手が足りない？万能ハンドにお任せ！',w*.5,h*.194,h*.035,{align:'center',weight:700,color:'#fff',w:w*.8});text('Short on people? All you need is the Universal Hands!',w*.5,h*.229,h*.021,{align:'center',color:'#fff',w:w*.74})
  c.fillStyle='#3f8f56';c.beginPath();c.arc(w*.12,h*.31,w*.05,0,7);c.fill();code(w*.2,h*.275,h*.055);code(w*.2,h*.35,h*.055);['・どんな形も素材も掴み振る万能ハンド！','・複合触覚技術で超知的な振る舞い可能！','・世界初！対象に合わせた自己変形機能'].forEach((s,i)=>text(s,w*.31,h*(.283+i*.024),h*.021,{w:w*.62,color:i>1?'#c9252e':ink}));['•One hand to grab and control any shape, material','•Moves smart, thanks to our own touch sensing tech!',"•The world's first hand that reshapes itself to fit anything!"].forEach((s,i)=>text(s,w*.31,h*(.36+i*.022),h*.017,{w:w*.64}))
  for(const [x,y,a,b,k] of [[.05,.42,.38,.2,'#3a3b40'],[.45,.42,.35,.2,'#3e8a4c'],[.82,.42,.14,.095,'#3f6fb5'],[.82,.525,.14,.095,'#7d8b62'],[.05,.63,.27,.09,'#8a6a3a'],[.05,.73,.27,.15,'#8f8f8a'],[.34,.63,.29,.25,'#9aa2a8'],[.65,.63,.31,.25,'#7f8a6b']])round(w*x,h*y,w*a,h*b,12,k)
  c.fillStyle='#c4c6ca';c.beginPath();c.arc(w*.25,h*.5,w*.08,0,7);c.fill();round(w*.43,h*.67,w*.11,h*.18,14,'#e9ebee');round(w*.75,h*.68,w*.12,h*.17,14,'#dfe3e6');box(0,h*.905,w,h*.095,'#2b58a8');round(w*.3,h*.9,w*.62,h*.085,8,'#c9252e');text('手があくと、世界がひらく。',w*.61,h*.927,h*.03,{align:'center',weight:700,color:'#fff',w:w*.52});text('Free the hands, open the world.',w*.61,h*.963,h*.023,{align:'center',weight:700,color:'#fff',w:w*.52})
 })
 draw('ichimill',(w,h)=>{poster(w,h);c.strokeStyle='#e08a2a';c.lineWidth=5;c.beginPath();c.arc(w*.2,h*.12,w*.07,0,5);c.stroke();text('ichimill',w*.33,h*.12,h*.045,{weight:700,font:LT,w:w*.55});for(let i=0;i<4;i++){round(w*.08,h*(.2+i*.165),w*.84,h*.14,8,'#ebeef2');box(w*.12,h*(.215+i*.165),w*.26,h*.1,['#8aa7b9','#6d8f74','#a5a08d','#7e93b4'][i]);for(let j=0;j<4;j++)line(w*.45,h*(.225+i*.165+j*.026),w*(j>2?.25:.42),11)}})
 draw('basket',(w,h)=>{
  // 籠の前面。左の円環の公式記号は正確な版下が手元にないため描かず、文字と桜色の縁だけを再現。
  box(0,0,w,h,'#f3f3f5');text('OSAKA, KANSAI, JAPAN',w*.44,h*.4,h*.085,{font:LT,w:w*.46,stretch:true});text('EXPO',w*.44,h*.55,h*.17,{font:LT,weight:700,color:'#d8242f',w:w*.25,stretch:true});text('2025',w*.7,h*.55,h*.17,{font:LT,weight:700,color:'#2b52a4',w:w*.21,stretch:true})
  for(let i=0;i<90;i++){const a=(i*137)%100/100,b=(i*53)%17/17;c.fillStyle=['#e8a7bf','#d98aac','#f1c6d5'][i%3];c.beginPath();c.arc(w*a,h*(.87+b*.12),5+i%4,0,7);c.fill()}
 })
 draw('experience',(w,h)=>{box(0,0,w,h,'#f1f1f4');experience(w*.05,h*.25,h*.5)})
 draw('motion',(w,h)=>{c.fillStyle=gradient(0,0,w,h,'#2b3b98','#7a3c98');c.fillRect(0,0,w,h);box(0,0,w,h*.27,'#f4f3f7');experience(w*.33,h*.04,h*.19);text('ロボット',w*.5,h*.42,h*.2,{align:'center',weight:700,color:'#fff'});text('実証実験中',w*.5,h*.64,h*.2,{align:'center',weight:700,color:'#fff'});text('Robots in Motion・Please Stay Aware',w*.5,h*.82,h*.06,{align:'center',color:'#fff',w:w*.84})})
 draw('mobi',(w,h)=>{box(0,0,w,h,'#f4f4f4');box(0,h*.78,w,h*.22,'#26262a');round(w*.03,h*.1,h*.6,h*.6,4,'#f0b429');round(w*.03+h*.14,h*.24,h*.46,h*.46,4,'#26262a');round(w*.03+h*.28,h*.38,h*.32,h*.32,2,'#f0b429');text('@mobi',w*.3,h*.4,h*.52,{weight:600,font:LT,w:w*.62});text('autonomous mobility for everyone',w*.5,h*.89,h*.13,{align:'center',color:'#fff',font:LT})})
 draw('exit',(w,h)=>{box(0,0,w,h,'#17a05a');box(w*.5,h*.14,w*.36,h*.72,'#eafff2');c.strokeStyle=c.fillStyle='#eafff2';c.beginPath();c.arc(w*.36,h*.24,w*.075,0,7);c.fill();c.lineWidth=w*.09;c.lineCap='round';c.beginPath();c.moveTo(w*.34,h*.38);c.lineTo(w*.32,h*.58);c.lineTo(w*.44,h*.82);c.moveTo(w*.31,h*.58);c.lineTo(w*.16,h*.78);c.moveTo(w*.2,h*.5);c.lineTo(w*.34,h*.38);c.stroke()})
 draw('badge',(w,h)=>{box(0,0,w,h,'#1b1b1d');text('glafit',w*.5,h*.5,h*.62,{align:'center',weight:800,style:'italic',font:LT,color:'#d7d3cb'})})
 draw('swirl',(w,h)=>{c.fillStyle=gradient(0,0,w,h,'#2f7cc4','#1d3f86');c.fillRect(0,0,w,h);c.strokeStyle='#a9d5f3';c.lineWidth=11;for(let j=0;j<4;j++){c.beginPath();c.arc(w*.5,h*.5,h*(.1+j*.1),j,j+4.4);c.stroke()}})
 draw('tv',(w,h)=>{
  // 紹介映像の冒頭に当たる地球の一場面。字幕は6月4日の写真で読めたもの。雲と陸は独自の筆致。
  box(0,0,w,h,'#030409');const x=w*.52,y=h*.47,r=h*.4,g=c.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'#7fb8ee');g.addColorStop(.55,'#2f6fc4');g.addColorStop(1,'#0b2259');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip()
  // 陸は淡い緑褐色、雲は緯度に沿って渦を巻く細い筋。
  c.globalAlpha=.5;for(const [a,b,p,q,t] of [[-.35,-.3,.34,.2,.5],[-.1,.05,.16,.28,-.3],[.45,-.42,.3,.16,.4],[.5,.35,.2,.13,-.2]]){c.fillStyle='#6c8a5c';c.beginPath();c.ellipse(x+a*r,y+b*r,p*r,q*r,t,0,7);c.fill()}
  c.globalAlpha=.3;for(let i=0;i<46;i++){const b=-.92+1.84*(i*.618034%1),e=Math.sqrt(1-b*b),a=((i*.754878+.3)%1-.5)*1.7*e,q=.1+((i*7)%9)*.03;strokes([[x+(a-q)*r,y+(b+.05)*r,x+a*r,y+(b-.09)*r,x+(a+q)*r,y+(b+.02)*r]],'#f2f8ff',r*(.018+.012*(i%4)))}
c.restore()
  for(const [s,yy,a] of [['みなさん、ようこそ。',.83,.3],['Welcome, everyone.',.915,.27]]){round(w*(.52-a*.5),h*(yy-.036),w*a,h*.07,h*.035,'#4a8fd6','#fff',2);text(s,w*.52,h*yy,h*.045,{align:'center',weight:600,color:'#fff',w:w*a*.88})}
 })
 draw('caption',(w,h)=>{
  c.fillStyle=gradient(0,0,w,h,'#bfc7f2','#d5d3f4','#c3cdf4');c.fillRect(0,0,w,h);for(const [s,y,a] of [['the WAKU MOBI',.48,.5],['to the parking area and',.74,.74]]){round(w*(.55-a*.5),h*(y-.1),w*a,h*.2,h*.1,'#7a72cf');text(s,w*.55,h*y,h*.125,{align:'center',color:'#fff',weight:500,style:'italic',font:LT,w:w*a*.88})}
 })
 draw('slide',(w,h)=>{
  // 実演の操作画面。画面内の文は撮影解像度では読めないため、窓と写真と行の配置だけ。
  box(0,0,w,h,'#f3f6fd');box(0,h*.96,w,h*.04,'#c8d2e6');round(w*.05,h*.12,w*.32,h*.45,5,'#7d7f86');round(w*.17,h*.33,w*.09,h*.18,14,'#355db8');round(w*.24,h*.36,w*.07,h*.13,12,'#cf3a40');box(w*.07,h*.62,w*.12,h*.1,'#3f86d8')
  box(w*.45,h*.07,w*.22,h*.035,'#f3e59a');for(const [x,y,a] of [[.05,.06,.3],[.45,.15,.3],[.45,.22,.12],[.62,.22,.12],[.2,.64,.1],[.2,.69,.08],[.45,.42,.14],[.45,.48,.1],[.05,.8,.16],[.05,.85,.12],[.45,.72,.14],[.45,.77,.12]])line(w*x,h*y,w*a,11,'#9aa3b5')
 })
 for(const [k,name] of [['navi1',0],['navi2',1]])draw(k,(w,h)=>{
  // AIスーツケースの構成図。10月の写真で読めた二つの部品名のみ文字にした。
  box(0,0,w,h,'#f6f7f9');c.save();c.beginPath();c.rect(0,0,w,h);c.rect(14,14,w-28,h-28);c.clip('evenodd');for(let i=-20;i<70;i++){c.fillStyle=['#d8242f','#f6f7f9','#2b52b4','#f6f7f9'][(i+80)%4];c.beginPath();c.moveTo(i*22,0);c.lineTo(i*22+22,0);c.lineTo(i*22+22-h*.5,h);c.lineTo(i*22-h*.5,h);c.fill()}c.restore()
  if(!name){text('RGB-Dカメラ',w*.07,h*.13,h*.05,{weight:700});text('RGB-D Camera',w*.07,h*.18,h*.035,{font:LT});for(let i=0;i<4;i++)line(w*.07,h*(.25+i*.035),w*(i>2?.2:.32),12);text('低位置センサー(LiDAR)',w*.07,h*.62,h*.045,{weight:700,w:w*.36});text('Low-position Sensor',w*.07,h*.67,h*.033,{font:LT});for(let i=0;i<4;i++)line(w*.07,h*(.73+i*.035),w*(i>2?.18:.32),12)
   round(w*.48,h*.12,w*.42,h*.72,24,'#26282d');round(w*.52,h*.17,w*.15,h*.4,6,'#3c3f46');for(let i=0;i<4;i++)box(w*.545,h*(.28+i*.065),w*.09,h*.05,'#d64a86');round(w*.7,h*.17,w*.15,h*.6,6,'#4a4e56');box(w*.73,h*.55,w*.08,h*.12,'#8a3f2c')}
  else{for(let j=0;j<4;j++){/* 読めない行。文字に見せかけないため描かない（未確認） */for(let i=0;i<5;i++)line(w*.08,h*(.15+j*.21+i*.028),w*(i>3?.22:.38),11);round(w*.54,h*(.1+j*.21),w*.38,h*.17,8,['#c9d4e0','#d9dfd0','#d4cfe0','#cddde2'][j])}}
 })
 const map=new T.CanvasTexture(page);map.flipY=false;map.anisotropy=mobile?4:8
 return map
}
