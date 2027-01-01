// S23 館内の印刷面。来場者写真で読めた文言と図柄だけを描き直す。写真画像は使わない。
// 肖像と上映場面は、構図・配色を参考にした独自の簡略画。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const LATIN='"Barlow Condensed","Roboto Condensed","Arial Narrow","Helvetica Neue",Arial,sans-serif'
const JP='"Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",Meiryo,sans-serif'
const RED='#e0202b',GOLD='#eba51f',NAVY='#24222c',TAU=Math.PI*2
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}

// 大小の版を一枚に詰める。uv(名)(s,t) は左下が原点。
export function atlas(size,scale=1){
 const cells=new Map(),list=[]
 let x=0,y=0,row=0
 function add(name,w,h,draw){list.push({name,w,h,draw})}
 function build(){
  list.sort((a,b)=>b.h-a.h)
  for(const c of list){
   if(x+c.w+8>size){x=0;y+=row;row=0}
   c.x=x+4;c.y=y+4;x+=c.w+8;row=Math.max(row,c.h+8)
   if(c.y+c.h+4>size)throw Error('S23 印刷面が収まりません '+c.name)
   cells.set(c.name,c)
  }
  let texture
  if(typeof document==='undefined')texture=new T.Texture()
  else{
   const cv=document.createElement('canvas')
   cv.width=cv.height=size*scale
   const ctx=pen(cv.getContext('2d'),letters)
   ctx.scale(scale,scale)
   for(const c of list){
    ctx.save();ctx.translate(c.x,c.y)
    // 縮小時に隣の版が混ざらないよう、余白まで同じ地色を延ばす。
    ctx.beginPath();ctx.rect(-4,-4,c.w+8,c.h+8);ctx.clip()
    c.draw(ctx,c.w,c.h)
    ctx.restore()
   }
   texture=new T.CanvasTexture(cv)
  }
  texture.flipY=false;texture.anisotropy=8
  return texture
 }
 const uv=name=>{
  const c=cells.get(name)
  if(!c)throw Error('S23 版がありません '+name)
  return (s,t)=>[(c.x+s*c.w)/size,(c.y+(1-t)*c.h)/size]
 }
 return {add,build,uv}
}
const fill=(c,color,w,h)=>{c.fillStyle=color;c.fillRect(-4,-4,w+8,h+8)}
function poly(c,points,color){
 c.fillStyle=color;c.beginPath()
 points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 c.closePath();c.fill()
}
function oval(c,x,y,a,b,r,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()}
// 書体の有無で組み幅が変わらないよう、写真から測った幅へ合わせる。x は左端、y は並び線。
export function text(c,str,x,y,h,w,color,{jp=false,italic=false,weight=600,rotate=0,center=false}={}){
 if(!str)return
 c.save();c.translate(x,y);c.rotate(rotate)
 c.font=(italic?'italic ':'')+weight+' '+h+'px '+(jp?JP:LATIN)
 const m=c.measureText(str).width||str.length*h*.5
 if(center)c.translate(-w/2,0)
 c.scale(w/m,1);c.fillStyle=color;c.textBaseline='alphabetic';c.textAlign='left'
 c.fillText(str,0,0);c.restore()
}
// 六つの腕が回る館章。中心円、六つの小円、腕ごとの葉形。
export function emblem(c,x,y,r,color){
 // 一本の腕は、中心寄りの滴形、細い種形、太い花弁、外側の細い花弁、先端の小片二つ。
 c.save();c.translate(x,y);c.scale(r,r)
 oval(c,0,0,.16,.16,0,color)
 for(let k=0;k<6;k++){
  c.save();c.rotate(k*TAU/6)
  oval(c,0,-.32,.125,.085,.17,color);oval(c,-.16,-.46,.185,.052,.09,color);oval(c,-.24,-.7,.3,.12,.68,color)
  oval(c,-.51,-.72,.215,.05,.97,color);oval(c,-.63,-.82,.105,.028,.75,color);poly(c,[[-.69,-.9],[-.8,-.8],[-.67,-.84]],color)
  c.restore()
 }
 c.restore()
}
function brand(c,x,y,w,red,ink){
 emblem(c,x,y,w*.5,red)
 text(c,'ANGOLA',x,y+w*.82,w*.27,w*.98,red,{weight:700,center:true})
 text(c,'アンゴラ',x,y+w*1.14,w*.25,w*.9,ink,{jp:true,center:true})
}
// 入口と扉の内面を埋める花弁の連続柄。
function petals(c,w,h,color,step=20){
 // 上へ開く五弁の束が上段の根元まで伸び、左右へ垂れる種形と丸が間を埋める。横の間隔 step、段は半分ずつずれる。
 const pitch=step*1.12
 for(let j=-1;j<h/pitch+2;j++)for(let i=-1;i<w/step+2;i++){
  const x=(i+(j&1)*.5)*step,y=j*pitch
  for(let k=-1;k<=1;k++){const a=-Math.PI/2+k*.52;oval(c,x+Math.cos(a)*step*.5,y+Math.sin(a)*step*.5,step*(k?.27:.33),step*(k?.105:.115),a,color)}
  for(const q of [-1,1]){oval(c,x+q*step*.36,y-step*.12,step*.15,step*.06,q*-.35,color);oval(c,x+q*step*.15,y+step*.13,step*.17,step*.072,q*1.2,color)}
  oval(c,x,y-step*.05,step*.07,step*.07,0,color)
 }
}
// 扉の人物図。頭、両腕、胴と脚を大きな種形で表す。
function figure(c,w,h,color){
 oval(c,w*.55,h*.2,w*.23,w*.23,0,color)
 oval(c,w*.33,h*.37,w*.2,w*.1,.65,color);oval(c,w*.8,h*.35,w*.22,w*.115,-.38,color)
 oval(c,w*.63,h*.5,w*.27,w*.105,-.5,color)
 oval(c,w*.4,h*.74,w*.085,h*.16,.1,color);oval(c,w*.72,h*.74,w*.13,h*.2,.28,color)
 oval(c,w*.26,h*.92,w*.1,w*.05,.2,color)
}
function weave(c,w,h,step=17){
 fill(c,'#8f5526',w,h)
 c.save();c.beginPath();c.rect(-4,-4,w+8,h+8);c.clip();c.translate(w/2,h/2);c.rotate(Math.PI/4)
 const n=Math.ceil((w+h)/step/1.3),rnd=random(83)
 for(let j=-n;j<n;j++)for(let i=-n;i<n;i++){
  const x=i*step,y=j*step
  if(Math.abs(x-y)>w*1.02+step||Math.abs(x+y)>h*1.02+step)continue
  const turn=((i+j)%4+4)%4<2
  for(let k=0;k<4;k++){
   c.fillStyle=['#c98a45','#a9652c','#d99f57','#b57434'][Math.floor(rnd()*4)]
   if(turn)c.fillRect(x,y+k*step/4+.5,step,step/4-1);else c.fillRect(x+k*step/4+.5,y,step/4-1,step)
  }
 }
 c.lineWidth=step*.52;c.strokeStyle='#d5a04f'
 for(let k=-n;k<n;k+=6){
  c.beginPath();c.moveTo(-n*step,k*step);c.lineTo(n*step,k*step);c.moveTo(k*step,-n*step);c.lineTo(k*step,n*step);c.stroke()
 }
 c.restore()
}
function person(c,x,y,w,h,o){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y)
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,o.back[0]);g.addColorStop(1,o.back[1]);c.fillStyle=g;c.fillRect(0,0,w,h)
 const rnd=random(o.seed||7)
 for(let i=0;i<34;i++){
  c.globalAlpha=.16+rnd()*.2
  oval(c,rnd()*w,rnd()*h,w*(.03+rnd()*.09),w*(.03+rnd()*.08),0,o.bokeh[i%o.bokeh.length])
 }
 c.globalAlpha=1
 if(o.zoom){c.translate(w*.5,h*.44);c.scale(o.zoom,o.zoom);c.translate(-w*.5,-h*.4)}
 const X=w*.5,Y=h*.4,r=w*.205,skin=o.skin,dark=o.shade
 if(o.hair==='afro'){oval(c,X,Y-r*.72,r*1.3,r*1.12,0,'#1b1311')}
 // 肩と服
 c.fillStyle=o.coat;c.beginPath();c.moveTo(w*.03,h+4);c.bezierCurveTo(w*.06,h*.74,w*.28,h*.71,w*.38,h*.68)
 c.lineTo(w*.62,h*.68);c.bezierCurveTo(w*.74,h*.71,w*.95,h*.75,w*.98,h+4);c.closePath();c.fill()
 if(o.cloth){
  c.save();c.clip()
  for(let i=0;i<46;i++){
   const a=rnd()*w,b=h*(.7+rnd()*.32)
   oval(c,a,b,w*(.015+rnd()*.035),w*.013,rnd()*3,o.cloth[i%o.cloth.length])
  }
  c.restore()
 }
 poly(c,[[X-r*.44,Y+r*.7],[X+r*.44,Y+r*.7],[X+r*.62,h*.71],[X,h*.82],[X-r*.62,h*.71]],dark)
 if(o.shirt)poly(c,[[X-r*.62,h*.7],[X,h*.83],[X+r*.62,h*.7],[X+r*.5,h+4],[X-r*.5,h+4]],o.shirt)
 if(o.tie)poly(c,[[X-r*.14,h*.8],[X+r*.14,h*.8],[X+r*.2,h+4],[X-r*.2,h+4]],o.tie)
 if(o.shirt)poly(c,[[X-r*.44,Y+r*.7],[X+r*.44,Y+r*.7],[X+r*.5,h*.72],[X,h*.8],[X-r*.5,h*.72]],dark)
 oval(c,X-r*.98,Y+r*.1,r*.14,r*.25,.1,dark);oval(c,X+r*.98,Y+r*.1,r*.14,r*.25,-.1,dark)
 oval(c,X,Y,r*.95,r*1.26,0,skin)
 c.globalAlpha=.35;oval(c,X+r*.46,Y+r*.2,r*.46,r*.98,0,dark);c.globalAlpha=1
 if(o.hair==='short'){c.fillStyle=o.hairColor||'#241b18';c.beginPath();c.ellipse(X,Y-r*.5,r*.93,r*.86,0,Math.PI*1.02,Math.PI*1.98);c.fill()}
 if(o.hair==='band'){
  oval(c,X,Y-r*1.02,r*.98,r*.6,0,'#201715')
  c.fillStyle='#d8c9a4';c.beginPath();c.ellipse(X,Y-r*.62,r*1.03,r*.46,0,Math.PI,TAU);c.fill()
  for(let i=0;i<14;i++)oval(c,X+(rnd()*1.7-.85)*r,Y-r*(.68+rnd()*.22),r*.07,r*.03,rnd()*3,'#3b3227')
 }
 if(o.hair==='wrap'){
  oval(c,X,Y-r*1.12,r*1.12,r*.82,0,'#e7dfcf')
  c.lineWidth=r*.12
  for(let i=0;i<9;i++){c.strokeStyle=['#d8432a','#ee9a2a','#2f3560'][i%3];c.beginPath();c.ellipse(X+(i-4)*r*.12,Y-r*1.1,r*(.2+i*.09),r*.62,.35*(i-4),Math.PI*.9,Math.PI*2);c.stroke()}
 }
 if(o.hair==='afro'){c.fillStyle='#1b1311';c.beginPath();c.ellipse(X,Y-r*.48,r*.98,r*.85,0,Math.PI,TAU);c.fill()}
 for(const s of [-1,1]){
  oval(c,X+s*r*.37,Y-r*.06,r*.17,r*.085,0,'#f1e8df');oval(c,X+s*r*.37,Y-r*.06,r*.075,r*.082,0,'#1d1411')
  c.strokeStyle='#1c1210';c.lineWidth=r*.06;c.beginPath();c.moveTo(X+s*r*.16,Y-r*.27);c.quadraticCurveTo(X+s*r*.38,Y-r*.38,X+s*r*.6,Y-r*.24);c.stroke()
 }
 c.strokeStyle=dark;c.lineWidth=r*.07;c.beginPath();c.moveTo(X-r*.03,Y-r*.02);c.lineTo(X-r*.13,Y+r*.33);c.quadraticCurveTo(X,Y+r*.43,X+r*.13,Y+r*.33);c.stroke()
 if(o.beard){
  c.fillStyle=o.beard;c.beginPath();c.moveTo(X-r*.92,Y+r*.3);c.quadraticCurveTo(X-r*.72,Y+r*1.42,X,Y+r*1.5);c.quadraticCurveTo(X+r*.72,Y+r*1.42,X+r*.92,Y+r*.3)
  c.quadraticCurveTo(X+r*.45,Y+r*.62,X,Y+r*.47);c.quadraticCurveTo(X-r*.45,Y+r*.62,X-r*.92,Y+r*.3);c.fill()
 }
 if(o.smile){c.fillStyle='#8c3b34';c.beginPath();c.ellipse(X,Y+r*.6,r*.4,r*.22,0,0,Math.PI);c.fill();c.fillStyle='#f6efe6';c.fillRect(X-r*.31,Y+r*.6,r*.62,r*.085)}
 else{c.strokeStyle='#6d332c';c.lineWidth=r*.09;c.beginPath();c.moveTo(X-r*.3,Y+r*.68);c.quadraticCurveTo(X,Y+r*.77,X+r*.3,Y+r*.68);c.stroke()}
 if(o.beads)for(let i=0;i<24;i++){const a=Math.PI*(i/23);for(const [k,q]of [[.95,'#2c2f55'],[1.25,'#ded2bb']])oval(c,X+Math.cos(a)*r*k,h*.7+Math.sin(a)*r*k*.95,r*.075,r*.075,0,q)}
 if(o.scope){c.strokeStyle='#22242b';c.lineWidth=r*.09;c.beginPath();c.moveTo(X-r*.55,h*.7);c.quadraticCurveTo(X-r*.62,h*.95,X-r*.25,h*.97);c.moveTo(X+r*.55,h*.7);c.quadraticCurveTo(X+r*.65,h*.9,X+r*.5,h);c.stroke()}
 c.restore()
}
const people={
 president:{seed:11,back:['#cfcac0','#a8a7a4'],bokeh:['#e3dfd6'],skin:'#80523a',shade:'#5c3827',coat:'#1f2433',shirt:'#8fc0dc',tie:'#b3262c',hair:'short',hairColor:'#57514d'},
 healer:{seed:23,back:['#2f3d22','#51391b'],bokeh:['#7d8c42','#e08d24','#f0b32d','#3f5a2a'],skin:'#6a4230',shade:'#462a1f',coat:'#56733d',cloth:['#c8362c','#e8cf55','#1f2b22','#8fae5e'],shirt:'#b8b6b6',beard:'#a7a29c',smile:true},
 mother:{seed:31,back:['#38482c','#202a1a'],bokeh:['#6d8a48','#9bb16b','#d57f35'],skin:'#5f3b2b',shade:'#40261c',coat:'#39527f',cloth:['#e6e6e6','#22335c','#c9d4e6'],hair:'wrap',smile:true,beads:true},
 doctor:{seed:47,back:['#5b6b43','#7f3f2c'],bokeh:['#b9c28a','#c4553a','#e9b083'],skin:'#6b4130',shade:'#492b20',coat:'#ece9e6',hair:'band',smile:true,scope:true},
 guide:{seed:59,back:['#3e4a2c','#6e2c22'],bokeh:['#e3a24a','#d9682e','#8b9a4d'],skin:'#6d4433',shade:'#472a20',coat:'#2b2c4a',shirt:'#d9d4cf',hair:'afro',smile:true}
}
function poster(c,w,h,{ground,lines,who,credit}){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,ground[0]);g.addColorStop(1,ground[1])
 c.fillStyle=g;c.fillRect(-4,-4,w+8,h+8)
 const corner=pts=>{c.save();c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();weave(c,w,h,13);c.restore()
  c.strokeStyle='#d9a955';c.lineWidth=5;c.beginPath();c.moveTo(...pts[0]);c.lineTo(...pts[1]);c.stroke()}
 corner([[w*.3,-4],[w+4,h*.235],[w+4,-4]]);corner([[-4,h*.86],[w*.62,h+4],[-4,h+4]])
 for(const [str,y,size,wide,o]of lines)text(c,str,w*.08,h*y,size,w*wide,'#fbf8ee',o)
 person(c,w*.07,h*.36,w*.87,h*.455,{...people[who],zoom:1.28})
 credit.forEach((s,i)=>text(c,s,w*.94-w*.36,h*(.838+i*.015),i===2?7:7.5,w*.36,'#f4efdf',{jp:i===2,weight:500}))
}
const jp={jp:true,weight:500},it={italic:true}
function plantIcon(c,x,y,s,k){
 c.save();c.translate(x,y);c.strokeStyle='#3e7f3b';c.lineWidth=s*.05
 c.beginPath();c.moveTo(0,s*.45);c.quadraticCurveTo(s*.05,0,-s*.02,-s*.42);c.stroke()
 for(let i=0;i<6;i++){const t=i%2?1:-1;oval(c,t*s*.17,s*(.28-i*.12),s*.19,s*(.06+.012*k),t*-.55,['#4a9a45','#6aae4a','#3f8a56','#7fae3a'][k])}
 if(k===1)for(let i=0;i<5;i++)oval(c,Math.cos(i*1.26)*s*.1,-s*.42+Math.sin(i*1.26)*s*.1,s*.065,s*.065,0,'#e8b13a')
 if(k===3)for(let i=0;i<4;i++)oval(c,(i-1.5)*s*.13,s*.05*(i%2),s*.06,s*.06,0,'#b4472f')
 c.restore()
}
function child(c,x,y,s,{skin,hair,shirt,pants}){
 oval(c,x,y-s*.68,s*.19,s*.2,0,hair);oval(c,x,y-s*.63,s*.145,s*.165,0,skin)
 poly(c,[[x-s*.17,y-s*.44],[x+s*.17,y-s*.44],[x+s*.15,y-s*.1],[x-s*.15,y-s*.1]],shirt)
 poly(c,[[x-s*.15,y-s*.12],[x+s*.15,y-s*.12],[x+s*.16,y+s*.14],[x+s*.02,y+s*.14],[x,y],[x-s*.02,y+s*.14],[x-s*.16,y+s*.14]],pants)
 c.fillStyle=skin;c.fillRect(x-s*.12,y+s*.14,s*.08,s*.22);c.fillRect(x+s*.04,y+s*.14,s*.08,s*.22)
 for(const q of [-1,1])oval(c,x+q*s*.055,y-s*.64,s*.018,s*.022,0,'#16100e')
}
const monitors={
 plants(c,w,h){
  fill(c,'#a9d9ea',w,h);text(c,'植物を選んでください',w*.2,h*.12,h*.035,w*.6,'#256184',jp)
  for(let k=0;k<4;k++){const x=w*(.3+.4*(k%2)),y=h*(.32+.25*(k>>1));c.fillStyle='#e9f6f4';c.fillRect(x-w*.17,y-h*.105,w*.34,h*.21);plantIcon(c,x,y,w*.27,k)}
  for(let k=0;k<4;k++){c.fillStyle='#fbffff';c.fillRect(w*(k%2?.53:.12),h*(.75+.075*(k>>1)),w*.35,h*.045)}
 },
 child(c,w,h){
  fill(c,'#62cfa2',w,h);c.strokeStyle='#2d8b69';c.lineWidth=2
  for(const y of [.05,.075,.9,.925]){c.beginPath();for(let i=0;i<=22;i++)c.lineTo(i*w/22,h*y+(i%2?-3:3));c.stroke()}
  poly(c,[[w*.18,h*.24],[w*.88,h*.24],[w*.88,h*.61]],'#cf1f3d')
  poly(c,[[w*.12,h*.27],[w*.12,h*.5],[w*.55,h*.5]],'#f0d62c')
  text(c,'アンゴラと日本での',w*.42,h*.285,h*.021,w*.42,'#fff',jp);text(c,'子ども時代',w*.6,h*.31,h*.021,w*.24,'#fff',jp)
  text(c,'BEING A CHILD IN',w*.47,h*.355,h*.026,w*.37,'#fff',it);text(c,'ANGOLA AND JAPAN',w*.52,h*.382,h*.026,w*.32,'#fff',it)
  text(c,'SER CRIANÇA',w*.6,h*.425,h*.026,w*.24,'#fff');text(c,'EM ANGOLA E',w*.63,h*.452,h*.026,w*.21,'#fff');text(c,'NO JAPÃO',w*.68,h*.479,h*.026,w*.16,'#fff')
  child(c,w*.36,h*.72,h*.17,{skin:'#7b4a33',hair:'#1c1213',shirt:'#d32133',pants:'#e4ae2d'})
  child(c,w*.58,h*.72,h*.17,{skin:'#f0c69e',hair:'#18171c',shirt:'#8cc7e8',pants:'#22242c'})
 },
 health(c,w,h){
  fill(c,'#4aa5e6',w,h);poly(c,[[w*.3,-4],[w+4,-4],[w+4,h*.3]],'#d4552a')
  text(c,'TATA UHAYELE',w*.6,h*.05,h*.026,w*.34,'#fff');text(c,'PROJECT',w*.72,h*.077,h*.026,w*.22,'#fff',it)
  c.fillStyle='#20242e';c.fillRect(w*.08,h*.35,w*.84,h*.24);c.fillStyle='#b9c9d2';c.fillRect(w*.13,h*.375,w*.74,h*.19)
  c.fillStyle='#8f9c62';c.fillRect(w*.13,h*.5,w*.74,h*.065);c.fillStyle='#efefec';c.fillRect(w*.2,h*.43,w*.42,h*.085);c.fillStyle='#d23b2f';c.fillRect(w*.2,h*.47,w*.42,h*.012)
  c.fillStyle='#34393f';for(let i=0;i<4;i++)c.fillRect(w*(.23+i*.1),h*.44,w*.07,h*.022)
  oval(c,w*.3,h*.52,w*.03,w*.03,0,'#1d1d20');oval(c,w*.53,h*.52,w*.03,w*.03,0,'#1d1d20')
  person(c,w*.63,h*.4,w*.22,h*.165,people.guide)
  for(let i=0;i<4;i++){c.fillStyle='#d4552a';c.fillRect(w*(.2+i*.16),h*.93,w*.12,h*.012)}
 },
 women(c,w,h){
  fill(c,'#0c0d14',w,h);person(c,w*.1,h*.08,w*.8,h*.86,{...people.doctor,back:['#0c0d14','#11121b'],bokeh:['#151725']})
  c.fillStyle='#5b39c4';c.globalAlpha=.86;c.fillRect(0,h*.62,w,h*.045);c.globalAlpha=1
  oval(c,w*.54,h*.93,w*.09,w*.09,0,'#6a49d2');oval(c,w*.8,h*.88,w*.15,h*.02,-.1,'#6a49d2');oval(c,w*.8,h*.945,w*.13,h*.02,.1,'#6a49d2')
  text(c,'EDUCAÇÃO',w*.47,h*.924,h*.013,w*.14,'#fff');text(c,'PARA A SAÚDE',w*.47,h*.94,h*.013,w*.14,'#fff')
  text(c,'健康教育',w*.71,h*.887,h*.018,w*.18,'#fff',jp);text(c,'EDUCATION FOR HEALTH',w*.7,h*.95,h*.011,w*.2,'#fff',it)
 },
 medic(c,w,h){
  fill(c,'#10141c',w,h);person(c,w*.02,h*.1,w*.96,h*.72,{...people.healer,beard:null,hair:'short',coat:'#dfe9ee',cloth:null,shirt:'#3aa39a',back:['#141a26','#1d2737'],bokeh:['#223047'],scope:true})
  c.fillStyle='#c92f46';c.fillRect(-4,h*.72,w+8,h*.035)
  oval(c,w*.3,h*.86,w*.13,w*.13,0,'#d43a4b');oval(c,w*.7,h*.82,w*.18,h*.03,-.1,'#d43a4b');oval(c,w*.7,h*.9,w*.16,h*.028,.1,'#d43a4b')
  text(c,'健康教育',w*.58,h*.83,h*.024,w*.24,'#fff',jp);text(c,'EDUCATION',w*.6,h*.898,h*.018,w*.2,'#fff',it);text(c,'FOR HEALTH',w*.6,h*.914,h*.018,w*.2,'#fff',it)
  text(c,'EDUCAÇÃO',w*.21,h*.855,h*.018,w*.18,'#fff');text(c,'PARA A SAÚDE',w*.21,h*.873,h*.016,w*.18,'#fff')
 }
}
function tree(c,x,y,s,kind,trunk,leaf,rnd){
 c.strokeStyle=trunk;c.fillStyle=trunk;c.lineCap='round'
 const wide=kind==='baobab'?.17:.04
 c.beginPath();c.moveTo(x-s*wide,y);c.quadraticCurveTo(x-s*wide*.55,y-s*.36,x-s*wide*.6,y-s*.62);c.lineTo(x+s*wide*.6,y-s*.62);c.quadraticCurveTo(x+s*wide*.55,y-s*.3,x+s*wide,y);c.fill()
 for(let i=0;i<9;i++){
  const a=-Math.PI*(.1+.8*i/8),r=s*(.32+rnd()*.17),X=x+Math.cos(a)*r*(kind==='baobab'?.8:1.25),Y=y-s*.6+Math.sin(a)*r*(kind==='baobab'?.6:.5)
  c.lineWidth=s*(kind==='baobab'?.03:.016);c.beginPath();c.moveTo(x,y-s*.57);c.quadraticCurveTo(x+Math.cos(a)*r*.35,y-s*.67,X,Y);c.stroke()
  c.lineWidth=s*.01
  for(let k=0;k<3;k++){const b=a+(rnd()-.5)*1.4,q=s*(.08+rnd()*.09);c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(b)*q,Y+Math.sin(b)*q);c.stroke()}
  if(leaf)for(let k=0;k<17;k++){c.globalAlpha=.42+.45*rnd();oval(c,X+(rnd()-.5)*s*.34,Y+(rnd()-.62)*s*(kind==='baobab'?.1:.075),s*(.018+rnd()*.045),s*(.008+rnd()*.016),(rnd()-.5)*1.1,leaf[Math.floor(rnd()*leaf.length)])}
  c.globalAlpha=1
 }
}
// 白い縦帯の間に樹木を置いた壁画。入口側の長手は淡い草地、向かいは緑の森。
function mural(c,w,h,wood){
 const g=c.createLinearGradient(0,0,0,h)
 for(const [k,q]of wood?[[0,'#8f9a82'],[.45,'#a3ad93'],[1,'#566a50']]:[[0,'#ddd8c6'],[.6,'#d2ccb0'],[1,'#b3ab83']])g.addColorStop(k,q)
 c.fillStyle=g;c.fillRect(-4,-4,w+8,h+8)
 const rnd=random(wood?91:73)
 for(let i=0;i<230;i++){c.globalAlpha=.09+.14*rnd();oval(c,rnd()*w,h*(wood?rnd():.72+rnd()*.3),h*(.05+rnd()*.13),h*(.012+rnd()*.03),(rnd()-.5)*.6,(wood?['#3f5c3a','#7c925f','#c2c79c','#2f4a35']:['#8d8a4e','#a7a267','#e8e2c6','#6f7a45'])[i%4])}
 c.globalAlpha=1
 const n=wood?13:8
 for(let i=0;i<n;i++)tree(c,w*(i+.35+rnd()*.35)/n,h*(.86+rnd()*.1),h*(wood?.95+rnd()*.3:.62+rnd()*.3),!wood&&i%3===1?'baobab':'acacia',wood?'#4d5a43':'#8a6f4c',wood?['#4b6b45','#7c9560','#35523c']:['#7d8f55','#9dab6c','#5f7748'],rnd)
 for(let i=0;i<(wood?620:330);i++){
  // 手前の下草と、森では上から掛かる葉群。
  const up=wood&&i%3===0,x=rnd()*w,y=up?h*rnd()*.3:h*(.8+rnd()*.24)
  c.globalAlpha=.16+rnd()*.3;oval(c,x,y,h*(.012+rnd()*.04),h*(.005+rnd()*.012),up?rnd()*3:-1.57+(rnd()-.5)*1.3,(wood?['#2d4632','#6f8a5a','#a9b98a','#40593b']:['#7f8a52','#a8a96f','#c9c293','#66733f'])[i%4])
 }
 for(let i=0;i<w/118;i++){c.globalAlpha=wood?.3:.34;c.fillStyle=wood?'#d5d9c4':'#f1ecdc';c.fillRect(i*118+52,-4,15,h+8)}
 c.globalAlpha=1
}
// 『チッソラの夢』の村の場面を参考に、夕空・茅葺き・緑の樹冠を筆の跡で組む。上映映像の複写ではない。
function village(c,w,h,index){
 const rnd=random(1201+index*97),g=c.createLinearGradient(0,0,0,h)
 for(const [k,q]of [[0,'#1c3f9d'],[.32,'#3d72cf'],[.52,'#c9a2c6'],[.62,'#f2b06d'],[.7,'#5d3a34'],[1,'#7a4a33']])g.addColorStop(k,q)
 c.fillStyle=g;c.fillRect(-4,-4,w+8,h+8)
 const stroke=(x,y,l,t,r,q,a)=>{c.save();c.translate(x,y);c.rotate(r);c.globalAlpha=a;c.fillStyle=q;c.beginPath();c.moveTo(-l/2,0);c.quadraticCurveTo(-l*.2,-t,l/2,-t*.3);c.quadraticCurveTo(l*.1,t*.7,-l/2,0);c.fill();c.restore()}
 for(let i=0;i<150;i++)stroke(rnd()*w,h*rnd()*.56,w*(.14+rnd()*.3),h*(.012+rnd()*.03),-.25+rnd()*.4,['#0f2a7c','#5c8fe0','#e6ecf8','#7e5fc0','#2456bd','#a9c4f0'][i%6],.3+rnd()*.4)
 for(let i=0;i<40;i++)stroke(rnd()*w,h*(.5+rnd()*.13),w*.24,h*.014,(rnd()-.5)*.2,['#f7c07a','#ee8a5a','#b2669b'][i%3],.4)
 for(let i=0;i<9;i++)stroke(rnd()*w,h*(.63+rnd()*.03),w*.5,h*.045,(rnd()-.5)*.1,['#29543a','#3e7a3f','#1d3c36'][i%3],.85)
 for(let i=0;i<130;i++)stroke(rnd()*w,h*(.68+rnd()*.34),w*(.12+rnd()*.25),h*(.008+rnd()*.018),(rnd()-.5)*.25,['#9c5b36','#5a3328','#c88048','#3d2a2b','#86472d'][i%5],.4+rnd()*.35)
 const hut=(x,y,s)=>{
  poly(c,[[x-s*.36,y-s*.32],[x+s*.36,y-s*.32],[x+s*.33,y],[x-s*.33,y]],'#a34f28');poly(c,[[x-s*.36,y-s*.32],[x-s*.02,y-s*.32],[x-s*.05,y],[x-s*.33,y]],'#cb6c33')
  poly(c,[[x-s*.1,y-s*.27],[x+s*.09,y-s*.27],[x+s*.08,y],[x-s*.09,y]],'#34191c')
  poly(c,[[x-s*.56,y-s*.27],[x,y-s*.78],[x+s*.56,y-s*.27],[x+s*.2,y-s*.22],[x-s*.25,y-s*.22]],'#e07a2a')
  for(let i=0;i<16;i++){const k=rnd()*2-1;stroke(x+k*s*.3,y-s*(.3+(1-Math.abs(k))*.3*rnd()),s*.3,s*.025,k*.75+1.57*(k<0?-1:1)*.35,['#f6a94a','#b9521f','#ffcf74'][i%3],.75)}
 }
 const places=[[.48,.715,.34],[.18,.76,.62],[.78,.8,.78]]
 places.forEach(([x,y,s],i)=>{if((index+i)%4!==3)hut(w*(x+.12*((index*37%10)/10-.5)),h*y,h*s*.62)})
 if(index%2===0)tree(c,w*(index%4?.84:.12),h*.93,h*.92,'acacia','#4a2a26',['#1f8a3c','#46b34a','#0f6035','#8ccf4c'],rnd)
 if(index%3===1)tree(c,w*.38,h*.74,h*.34,'baobab','#5b3340',null,rnd)
 for(let i=0;i<54;i++)stroke(rnd()*w,h*(.0+rnd()*(index%2?.13:.25)),w*(.18+rnd()*.24),h*(.025+rnd()*.045),(rnd()-.5)*.7,['#1f8a3c','#46b34a','#0f6035','#8ccf4c'][i%4],.62)
 for(let i=0;i<3;i++){const x=w*(.3+.18*i+.05*rnd()),y=h*(.85+.02*i),s=h*.07;if((index+i)%3===0){oval(c,x,y-s*1.02,s*.12,s*.14,0,'#2e1a18');poly(c,[[x-s*.13,y-s*.88],[x+s*.13,y-s*.88],[x+s*.32,y-s*.2],[x-s*.32,y-s*.2]],'#d8231f');c.fillStyle='#3c211c';c.fillRect(x-s*.12,y-s*.2,s*.07,s*.2);c.fillRect(x+s*.05,y-s*.2,s*.07,s*.2)}}
 c.globalAlpha=1
}
// 幕板の一単位。中央の円から始まり、六つの黒菱と三角を挟んで次の円まで。
function frieze(c,w,h){
 fill(c,GOLD,w,h);c.fillStyle=NAVY;c.fillRect(-4,h*.13,w+8,h*.74)
 const Y=h/2
 for(const x of [0,w]){
  c.strokeStyle=GOLD;c.lineWidth=h*.055
  c.beginPath();c.moveTo(x-w*.16,h*.1);c.lineTo(x,h*.34);c.lineTo(x+w*.16,h*.1);c.moveTo(x-w*.16,h*.9);c.lineTo(x,h*.66);c.lineTo(x+w*.16,h*.9);c.stroke()
  oval(c,x,Y,h*.2,h*.2,0,GOLD);oval(c,x,Y,h*.155,h*.155,0,NAVY);oval(c,x,Y,h*.125,h*.125,0,'#efedf0')
 }
 c.fillStyle=GOLD;c.fillRect(w*.2,h*.27,w*.6,h*.46)
 for(let i=0;i<4;i++){const x=w*(.29+.14*i);poly(c,[[x,h*.31],[x+w*.063,Y],[x,h*.69],[x-w*.063,Y]],NAVY)}
 for(const s of [0,1]){
  const y=s?h*.87:h*.13,q=s?-1:1
  poly(c,[[w*.39,y],[w*.61,y],[w*.5,y+q*h*.14]],GOLD);poly(c,[[w*.44,y],[w*.56,y],[w*.5,y+q*h*.085]],'#efedf0')
 }
 c.globalAlpha=.16;c.strokeStyle='#8c5a10';c.lineWidth=1
 for(let i=0;i<w/7;i++)for(const y of [h*.02,h*.9]){c.beginPath();c.ellipse(i*7,y+h*.04,2.6,h*.035,0,0,TAU);c.stroke()}
 c.globalAlpha=1
}
// 金の地に細い白線5本の山形が束で走る。物販の側面では束どうしが交わり、菱が残る。
function zigzag(c,w,h,bands,step,gap,amp,weave){
 fill(c,'#cf8619',w,h);petals(c,w,h,'#dc9a2b',15)
 if(weave){c.globalAlpha=.55;for(let y=h*.42;y<h+step;y+=step*.5)for(let x=0;x<=w+step;x+=step)poly(c,[[x+(Math.round(y/step*2)&1?step/2:0),y-step*.2],[x+step*.36+(Math.round(y/step*2)&1?step/2:0),y],[x+(Math.round(y/step*2)&1?step/2:0),y+step*.2],[x-step*.36+(Math.round(y/step*2)&1?step/2:0),y]],'#a65f12');c.globalAlpha=1}
 c.strokeStyle='#f3e9d2';c.lineWidth=gap*.3
 for(const [y,turn,n]of bands)for(let k=0;k<n;k++){c.beginPath();for(let i=0;i*step/2<w+step;i++)c.lineTo(i*step/2,y+k*gap+((i+turn)%2?amp:0));c.stroke()}
}
function botanic(c,w,h){
 fill(c,'#17171d',w,h);c.strokeStyle='#a67a28';c.lineWidth=1.25
 const rnd=random(17)
 for(let i=0;i<15;i++){
  c.save();c.translate(rnd()*w,rnd()*h);c.rotate(rnd()*TAU);const s=52+rnd()*62
  for(let k=0;k<(i%3?3:7);k++){
   c.rotate(i%3?.75:TAU/7);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*.35,-s*.32,s,0);c.quadraticCurveTo(s*.35,s*.32,0,0);c.moveTo(0,0);c.lineTo(s*.95,0)
   for(let q=1;q<5;q++){c.moveTo(q*s*.17,0);c.lineTo(q*s*.17+s*.12,-s*.12);c.moveTo(q*s*.17,0);c.lineTo(q*s*.17+s*.12,s*.12)}
   c.stroke()
  }
  c.restore()
 }
}
export function prints(scale=1){
 const A=atlas(2304,scale)
 A.add('drum',680,520,(c,w,h)=>{
  // 白い曲面壁の右寄りを赤い斜帯が上下に横切る。
  fill(c,'#e9e4dc',w,h);poly(c,[[w*.965,-4],[w+4,-4],[w+4,h+4],[w*.665,h+4]],'#c31a24')
  emblem(c,w*.25,h*.42,h*.155,RED);text(c,'ANGOLA',w*.38,h*.41,h*.115,w*.29,RED,{weight:700});text(c,'アンゴラ',w*.38,h*.52,h*.105,w*.275,'#26252b',{jp:true})
 })
 A.add('health',470,540,(c,w,h)=>{
  fill(c,'#efe9e4',w,h);petals(c,w,h,'#c92a31',25)
  oval(c,w*.68,h*.25,w*.41,h*.13,-.23,RED);oval(c,w*.22,h*.53,w*.165,h*.145,.05,RED);oval(c,w*.7,h*.65,w*.36,h*.165,.13,RED)
  text(c,'健康教育',w*.39,h*.32,h*.1,w*.56,'#fbf7f2',{jp:true,rotate:-.23})
  text(c,'EDUCAÇÃO',w*.11,h*.5,h*.036,w*.22,'#fbf7f2');text(c,'PARA A',w*.11,h*.54,h*.036,w*.15,'#fbf7f2');text(c,'SAÚDE',w*.11,h*.58,h*.036,w*.14,'#fbf7f2')
  text(c,'EDUCATION',w*.42,h*.63,h*.062,w*.42,'#fbf7f2',{rotate:.1});text(c,'FOR HEALTH',w*.43,h*.71,h*.062,w*.46,'#fbf7f2',{rotate:.1})
 })
 A.add('motto',520,330,(c,w,h)=>{
  fill(c,'#b5141d',w,h);const o={jp:true,weight:600}
  text(c,'より良い未来を築くた',w*.12,h*.2,h*.095,w*.6,'#fbf5ef',o);text(c,'めに地域社会を啓発する',w*.05,h*.32,h*.095,w*.7,'#fbf5ef',o)
  text(c,'EDUCATE THE COMMUNITY',w*.03,h*.53,h*.1,w*.78,'#fbf5ef',{italic:true,weight:500});text(c,'FOR A BETTER FUTURE',w*.17,h*.65,h*.1,w*.64,'#fbf5ef',{italic:true,weight:500})
  text(c,'EDUCAR A COMUNIDADE',w*.05,h*.84,h*.1,w*.75,'#fbf5ef',{weight:700});text(c,'PARA UM FUTURO MELHOR',w*.02,h*.96,h*.1,w*.8,'#fbf5ef',{weight:700})
 })
 A.add('portrait',250,330,(c,w,h)=>person(c,-4,-4,w+8,h+8,{...people.president,zoom:1.3}))
 A.add('greeting',330,64,(c,w,h)=>{
  fill(c,'#b5141d',w,h);text(c,'心ゆくまでアンゴラ館をお楽しみください。',w*.14,h*.28,14,w*.72,'#fbf5ef',jp)
  text(c,'WELCOME TO THE ANGOLA PAVILION',w*.14,h*.58,15,w*.72,'#fbf5ef',it);text(c,'SEJAM MUITO BEM-VINDOS AO PAVILHÃO DE ANGOLA',w*.04,h*.87,15,w*.92,'#fbf5ef',{weight:500})
 })
 A.add('nameplate',330,64,(c,w,h)=>{
  fill(c,'#b5141d',w,h);text(c,'JOÃO MANUEL GONÇALVES LOURENÇO',w*.04,h*.36,20,w*.92,'#fbf5ef',{weight:500})
  text(c,'アンゴラ共和国大統領',w*.36,h*.6,9,w*.28,'#fbf5ef',jp);text(c,'PRESIDENT OF THE REPUBLIC OF ANGOLA',w*.27,h*.77,10,w*.46,'#fbf5ef',{italic:true,weight:500});text(c,'PRESIDENTE DA REPÚBLICA DE ANGOLA',w*.27,h*.94,10,w*.46,'#fbf5ef',{weight:500})
 })
 A.add('doorRed',220,498,(c,w,h)=>{
  fill(c,'#f0eae6',w,h);petals(c,w,h,'#d3242d',20);figure(c,w,h,RED);const o={weight:700}
  text(c,'WELCOME!',w*.21,h*.385,h*.026,w*.24,'#fff',{...o,italic:true,rotate:.08});text(c,'BEM-VINDOS!',w*.66,h*.355,h*.026,w*.29,'#fff',{...o,rotate:-.03});text(c,'ようこそ',w*.5,h*.522,h*.032,w*.27,'#fff',{jp:true,rotate:-.42})
 })
 A.add('doorGold',220,498,(c,w,h)=>{fill(c,'#d98a10',w,h);petals(c,w,h,'#efae2e',20);c.globalAlpha=.9;figure(c,w,h,'#c97d12');c.globalAlpha=1})
 const olive=['#8f8b2c','#5b5a1b'],orange=['#b9462a','#8b2c1a']
 A.add('p:plants',240,622,(c,w,h)=>poster(c,w,h,{ground:olive,who:'healer',credit:['','',''],lines:[['PLANTAS MEDICINAIS',.262,24,.53,{}],['MEDICINAL PLANTS',.297,24,.48,it],['薬用植物',.33,21,.33,jp]]}))
 A.add('p:child',240,622,(c,w,h)=>poster(c,w,h,{ground:olive,who:'mother',credit:['','',''],lines:[['SER CRIANÇA EM',.178,25,.5,{}],['ANGOLA E NO JAPÃO',.213,25,.6,{}],['BEING A CHILD IN',.255,25,.52,it],['ANGOLA AND JAPAN',.29,25,.58,it],['アンゴラと日本での子ども時代',.328,17,.84,jp]]}))
 A.add('p:women',240,622,(c,w,h)=>poster(c,w,h,{ground:olive,who:'doctor',credit:['Doutora Tchissola, mestre em pediatria','Doctor Tchissola, master in paediatrics','チッソラ医師、小児科学修士'],lines:[['EMPODERAMIENTO',.19,27,.52,{}],['MUJERES',.226,27,.3,{}],['EMPOWERED WOMEN',.273,27,.6,it],['チッソラ医師、小児科学修士',.325,18,.8,jp]]}))
 A.add('p:health',240,622,(c,w,h)=>poster(c,w,h,{ground:orange,who:'guide',credit:['Maria, educadora social','Maria, social educator','マリア、社会教育者'],lines:[['PROJECTO TATA UHAYELE',.262,25,.72,{}],['TATA UHAYELE PROJECT',.297,25,.68,it],['タタ・ウアイエレ・プロジェクト',.333,17,.82,jp]]}))
 A.add('weave',240,622,(c,w,h)=>weave(c,w,h))
 for(const k in monitors)A.add('m:'+k,186,318,monitors[k])
 A.add('frieze',352,258,frieze)
 A.add('pillar',92,430,(c,w,h)=>{
  // 幕板と同じ太い線の輪と、上下の頂点が輪に付く濃色の菱が縦に連なる。
  fill(c,NAVY,w,h);c.strokeStyle=GOLD;c.lineWidth=15;c.lineJoin='miter'
  const gap=h*.357,first=h*.117,r=w*.3,line=pts=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}
  for(let i=-1;i<3;i++){const y=first+i*gap,top=y+r,end=y+gap-r,mid=(top+end)/2;for(const k of [.03,.97])line([[w*.5,top-3],[w*k,mid],[w*.5,end+3]])}
  for(let i=0;i<3;i++){c.beginPath();c.arc(w/2,first+i*gap,r,0,TAU);c.fillStyle=NAVY;c.fill();c.stroke()}
 })
 A.add('menuWall',620,310,(c,w,h)=>{
  // 横4.02m・高さ2m。右端は黒い館名壁の手前まで。
  fill(c,'#e2ddda',w,h);const k='#33313a'
  text(c,'CAFÉ',w*.31,h*.255,25,w*.085,k);text(c,'RESTAURANTE',w*.31,h*.34,25,w*.185,k);text(c,'COFFEE',w*.535,h*.255,25,w*.105,k,it);text(c,'RESTAURANT',w*.535,h*.34,25,w*.17,k,it)
  text(c,'カフェ',w*.746,h*.255,23,w*.105,k,jp);text(c,'レストラン',w*.746,h*.34,23,w*.175,k,jp)
  c.strokeStyle='#d9942c';c.lineWidth=8.6;for(let i=0;i<4;i++){const y=h*(.54+i*.1175);c.beginPath();c.moveTo(w*.796-190,y+118);c.lineTo(w*.796,y);c.lineTo(w*.796+190,y+118);c.stroke()}
  poly(c,[[w*.363,h*.61],[w*.485,h*.455],[w*.607,h*.61],[w*.485,h*.765]],'#26242c');text(c,'IMBONDEIRO',w*.485,h*.638,26,w*.165,GOLD,{center:true,weight:600})
 })
 A.add('counter',240,252,(c,w,h)=>{
  // 一枚が幅95cm。金地に三重の菱、下は灰白の地に細い山形、床際は濃灰。
  fill(c,'#d9992b',w,h);petals(c,w,h,'#e6b04b',11)
  for(const [k,tone]of [[.46,'#c98622'],[.37,'#a9701f'],[.29,'#c08027'],[.17,'#26242b']])poly(c,[[w*(.5-k),h*.37],[w*.5,h*(.37-k*.56)],[w*(.5+k),h*.37],[w*.5,h*(.37+k*.56)]],tone)
  poly(c,[[-4,h*.47],[w*.5,h*.74],[w+4,h*.47],[w+4,h+4],[-4,h+4]],'#e9e6e4')
  c.lineWidth=5;for(let i=0;i<6;i++){c.strokeStyle=i%2?'#8b8582':'#d9992b';const y=h*(.52+i*.072);c.beginPath();c.moveTo(-8,y-4);c.lineTo(w*.5,y+h*.27);c.lineTo(w+8,y-4);c.stroke()}
  c.fillStyle='#4a4b4f';c.fillRect(-4,h*.93,w+8,h*.07+4)
 })
 A.add('banner',190,400,(c,w,h)=>{fill(c,'#25242b',w,h);brand(c,w*.5,h*.3,w*.6,'#c73238','#f0ece8')})
 A.add('vip',210,470,(c,w,h)=>{
  fill(c,'#d99a1d',w,h);c.save();c.translate(w*.5,h*.45);c.rotate(-Math.PI/4)
  c.fillStyle='#211f27';for(let k=-4;k<5;k++){c.fillRect(-w*2,k*120-34,w*4,66);c.fillStyle='#d99a1d';for(let q=-7;q<8;q++)if(k)poly(c,[[q*92,k*120-34],[q*92+30,k*120-4],[q*92,k*120+30],[q*92-30,k*120-4]],'#d99a1d');c.fillStyle='#211f27'}
  text(c,'VIPエリア',-84,-6,28,150,'#fbf7ef',{jp:true});text(c,'VIP AREA',-84,24,28,118,GOLD);c.restore()
 })
 A.add('shop',520,440,(c,w,h)=>{
  fill(c,'#e8a412',w,h);c.strokeStyle='#8f6410';c.lineWidth=1.6;c.strokeRect(w*.2,h*.05,w*.56,h*.85)
  text(c,'店',w*.48,h*.14,30,30,NAVY,{jp:true,center:true,weight:500});text(c,'LOJA',w*.37,h*.235,32,54,NAVY);text(c,'SHOP',w*.52,h*.235,32,56,NAVY)
  emblem(c,w*.48,h*.47,h*.16,NAVY);text(c,'ANGOLA',w*.48,h*.735,48,w*.29,NAVY,{center:true,weight:700});text(c,'アンゴラ',w*.48,h*.835,40,w*.27,NAVY,{jp:true,center:true})
 })
 A.add('leaf',512,420,botanic)
 A.add('goldZig',260,300,(c,w,h)=>zigzag(c,w,h,[[26,0,5],[104,1,5],[170,0,4]],74,8.5,40,true))
 // 舞台の壁の幕。灰白の山形5本が柱をまたいで続く。一枚が一周期2.85m、床から4.35〜7.75m。
 A.add('stageZig',285,340,(c,w,h)=>{
  fill(c,'#cf8f22',w,h);petals(c,w,h,'#dda33a',10)
  c.strokeStyle='#c6bab6';c.lineWidth=8.5;c.lineJoin='miter'
  for(let k=0;k<5;k++){const y=185-k*28;c.beginPath();c.moveTo(-w*.5,y+90);c.lineTo(0,y);c.lineTo(w*.5,y+90);c.lineTo(w,y);c.lineTo(w*1.5,y+90);c.stroke()}
 })
 // 舞台の出口側に下がる案内幕。文字のある上の二帯は実写の位置、器材に隠れる下端の帯は続きを短く閉じる。
 A.add('stageSign',240,553,(c,w,h)=>{
  const k='#231f25',q=(...n)=>{const o=[];for(let i=0;i<n.length;i+=2)o.push([n[i]*w,n[i+1]*h]);return o}
  fill(c,'#d08f20',w,h);petals(c,w,h,'#dda33a',10)
  poly(c,q(-.02,-.01,1.02,-.01,1.02,.027,.63,.027,1.02,.146,1.02,.402,0,.087,-.02,.08),k)
  poly(c,q(-.02,.209,.887,.475,.62,.652,-.02,.462),k)
  poly(c,q(-.02,.596,.345,.706,.16,.83,-.02,.775),k)
  poly(c,q(.815,.586,.675,.675,.861,.695),k);poly(c,q(.815,.583,1.02,.567,1.02,.66,.985,.645),k)
  poly(c,q(.953,.492,.967,.481,1.02,.507,1.02,.53),k);poly(c,q(.96,.752,1.02,.69,1.02,.77),k)
  text(c,'ステージ',w*.575,h*.113,34,w*.47,'#ece6dd',{jp:true,rotate:.56,weight:700})
  text(c,'STAGE',w*.478,h*.168,36,w*.365,'#e8432f',{rotate:.56,weight:700})
  text(c,'PALCO',w*.222,h*.357,35,w*.37,'#e6e0d8',{rotate:.56,weight:700})
 })
 // 卓の赤い札。二次元符号は読み取れる図柄にせず、位置合わせの角だけを示す。
 A.add('sticker',132,88,(c,w,h)=>{
  fill(c,'#c4212b',w,h);c.save();c.translate(w*.33,h*.5);c.rotate(-.12)
  c.fillStyle='#f3efec';c.fillRect(-19,-19,38,38);c.fillStyle='#8d8a8a';c.fillRect(-15,-15,30,30)
  for(const [x,y]of [[-15,-15],[5,-15],[-15,5]]){c.fillStyle='#29272a';c.fillRect(x,y,10,10);c.fillStyle='#f3efec';c.fillRect(x+2,y+2,6,6);c.fillStyle='#29272a';c.fillRect(x+3.5,y+3.5,3,3)}
  c.restore()
  text(c,'アンゴラパビリオン',w*.5,h*.42,8.5,w*.36,'#f3e6e2',{jp:true,rotate:.12});text(c,'ANGOLA PAVILION',w*.49,h*.53,9,w*.35,'#f3e6e2',{rotate:.12})
  text(c,'PAVILHÃO DE',w*.48,h*.65,9,w*.27,'#f3e6e2',{rotate:.12});text(c,'ANGOLA',w*.47,h*.75,9,w*.17,'#f3e6e2',{rotate:.12})
 })
 // 注文口の飲み物の札。手書きの追記と会社の印は入れない。
 A.add('drinks',132,186,(c,w,h)=>{
  fill(c,'#f6f4f2',w,h);c.fillStyle='#e29a22';c.fillRect(-4,h*.05,w+8,h*.18)
  text(c,'“IMBONDEIRO”',w*.5,h*.15,19,w*.62,'#2b2930',{center:true,weight:700});text(c,'RESTAURANT AT ANGOLA PAVILION',w*.5,h*.2,7,w*.6,'#fff7e8',{center:true})
  const cup=(y,liquid,slice)=>{oval(c,w*.27,y,w*.2,w*.2,0,'#2f2a63');poly(c,[[w*.16,y-w*.11],[w*.38,y-w*.11],[w*.345,y+w*.17],[w*.195,y+w*.17]],liquid);oval(c,w*.27,y-w*.11,w*.115,w*.03,0,'#e9d9b8');oval(c,w*.31,y-w*.09,w*.07,w*.04,-.4,slice);c.strokeStyle='#d9b98a';c.lineWidth=2;c.beginPath();c.moveTo(w*.25,y-w*.1);c.lineTo(w*.24,y-w*.2);c.stroke()}
  cup(h*.42,'#b9672a','#f2cf3c');cup(h*.76,'#e09a33','#f4c22d')
  c.fillStyle='#e2b67c';c.fillRect(w*.1,h*.585,w*.8,1.2)
  for(const [y,a,b,d,price]of [[.33,'Lemon Ice Tea','Chá gelado de limão','レモンアイスティー','¥800'],[.66,'Mango Habanera','Habanero de Manga','マンゴーハバネロ','¥900']]){
   text(c,a,w*.52,h*y,10,w*.31,'#26242a');text(c,b,w*.52,h*(y+.055),10,w*.4,'#cf8a22');text(c,d,w*.52,h*(y+.11),9,w*.42,'#c9303a',{jp:true})
   c.fillStyle='#e29a22';c.fillRect(w*.52,h*(y+.135),w*.15,h*.05);text(c,price,w*.535,h*(y+.175),9,w*.12,'#26242a',{weight:700})
  }
  emblem(c,w*.78,h*.93,8,RED);text(c,'ANGOLA',w*.85,h*.935,6,w*.11,RED,{weight:700})
 })
 A.add('goldFine',160,160,(c,w,h)=>{fill(c,'#dd9a1c',w,h);petals(c,w,h,'#e9ae36',10)})
 A.add('exit',128,64,(c,w,h)=>{fill(c,'#f4fbf6',w,h);c.fillStyle='#0b9650';c.fillRect(6,6,w-12,h-12);poly(c,[[w*.62,h*.5],[w*.76,h*.26],[w*.76,h*.41],[w*.9,h*.41],[w*.9,h*.6],[w*.76,h*.6],[w*.76,h*.75]],'#fff');oval(c,w*.36,h*.27,5,5,0,'#fff');c.strokeStyle='#fff';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(w*.34,h*.4);c.lineTo(w*.3,h*.6);c.lineTo(w*.4,h*.74);c.moveTo(w*.3,h*.6);c.lineTo(w*.2,h*.74);c.moveTo(w*.22,h*.5);c.lineTo(w*.34,h*.4);c.lineTo(w*.44,h*.52);c.stroke()})
 // 注文列の先に立つ二つ折りの品書き。2025年秋の来場者写真2件で読めた品名と価格。
 function menuPage(c,w,h,rows){
  fill(c,'#eeecee',w,h);c.fillStyle='#3a3a3e';c.fillRect(-4,-4,w+8,h*.07+4);c.fillStyle='#e9dcc3';c.fillRect(-4,h*.07,w+8,h*.24)
  c.save();c.translate(0,h*.075);c.beginPath();c.rect(-4,0,w+8,h*.1);c.clip();c.scale(.135,h*.1/258);for(let i=-1;i<6;i++){c.save();c.translate(i*352,0);frieze(c,352,258);c.restore()}c.restore()
  text(c,'“IMBONDEIRO”',w*.5,h*.245,31,w*.66,'#2b2a30',{center:true,weight:700});text(c,'RESTAURANT AT ANGOLA PAVILION',w*.5,h*.28,10,w*.62,'#bf4148',{center:true})
  for(const [kind,y,a,b,price]of rows){
   if(kind==='h'){poly(c,[[w*.36,h*(y-.024)],[w*.65,h*(y-.03)],[w*.68,h*(y+.004)],[w*.63,h*(y+.012)],[w*.34,h*(y+.01)],[w*.37,h*(y-.006)]],'#df4a44');text(c,a,w*.5,h*y,8.5,w*(b||.2),'#f0c08a',{center:true,jp:/[ァ-ヴ]/.test(a)});continue}
   if(kind==='t'){oval(c,w*.22,h*(y-.012),w*.14,h*.018,-.03,'#eaa437');text(c,a,w*.12,h*y,11,w*b,'#2b2a30',{weight:700});text(c,price,w*.8,h*y,10.5,w*.1,'#2b2a30',{weight:700});continue}
   if(kind==='d'){text(c,a,w*.12,h*y,7.4,w*b,'#2b2a30',{jp:!!price,weight:price?500:600});continue}
   oval(c,w*.17,h*(y-.007),w*.07,h*.011,-.03,'#eaa437');text(c,a,w*.12,h*y,7.2,w*b[0],'#2b2a30',{weight:700});if(b[1])text(c,b[1],w*(.135+b[0]),h*y,6.6,w*b[2],'#2b2a30',{jp:true,weight:500});if(price)text(c,price,w*.84,h*y,6.8,w*.06,'#2b2a30')
  }
  emblem(c,w*.74,h*.94,9.5,'#d8303a');text(c,'ANGOLA',w*.8,h*.93,8,w*.11,'#d8303a',{weight:700});text(c,'EXPO 2025',w*.8,h*.948,6.4,w*.11,'#2b2a30');text(c,'OSAKA, JAPAN',w*.8,h*.963,5,w*.11,'#77757a')
 }
 A.add('menuL',250,350,(c,w,h)=>menuPage(c,w,h,[
  ['h',.355,'SANDWICHES'],['t',.4,'MAGOGA',.15,'¥1,400'],['d',.437,'ANGOLAN FRIED CHICKEN SANDWICH',.44],['d',.462,'アンゴラフライドチキンサンドイッチ',.43,1],
  ['t',.52,'PREGO',.11,'¥1,400'],['d',.557,'PORK WITH CARAMELISED ONIONS AND CHEESE',.54],['d',.582,'キャラメリゼした玉ねぎとチーズを添えた豚肉',.53,1],['h',.622,'HOT DISHES'],
  ['t',.66,'FEIJOADA',.16,'¥2,150'],['d',.695,'BLACK BEAN AND PORT STEW LAYERED ON BASMATI RICE, SERVICED WITH',.8],['d',.715,'BRAZILIAN VINAIGRETTE.',.27],['d',.739,'黒豆とポートワインのシチューをバスマティ米の上に重ね、ブラジルのビネグレッ',.82,1],['d',.76,'トソースを添えて。',.2,1],
  ['t',.815,'CHICKEN MOAMBA',.28,'¥2,150'],['d',.85,'ANGOLAN CHICKEN SIMMERED IN PEANUT GRAVY, SERVED OVER BASMATI RICE.',.8],['d',.872,'アンゴラの鶏肉をピーナッツグレービーで煮込み、バスマティライスの上に盛り付けた。',.82,1]]))
 A.add('menuR',250,350,(c,w,h)=>menuPage(c,w,h,[
  ['h',.335,'SAVOURY セイボリー',.25],['i',.365,'PÃO DE QUEIJO X 5 PIECES',[.27,'ポン・デ・ケージョ5個',.2],'¥900'],['i',.395,'BACALAO  CRISPY COD FISH BITES',[.35,'干しダラ(バカリャオ)のサクサクフリット',.3],'¥1000'],
  ['h',.433,'SNACKS スナック',.22],['i',.46,'DRIED MANGO, PINEAPPLE AND BANANA',[.37],'¥950'],['d',.482,'ドライフルーツ マンゴー、パイナップル、バナナ',.42,1],['h',.52,'SWEET スイーツ',.2],
  ['i',.553,'PASTEL DE NATA – CUSTARD EGG TART',[.37,'パステル・デ・ナタ',.15],'¥900'],['i',.576,'ICE CREAM',[.11,'アイスクリーム',.13],'¥800'],['i',.599,'BOLO DE GINGUBA  PEANUT SPONGE CAKE',[.36,'ピーナッツスポンジケーキ',.22],'¥900'],['i',.622,'CHEESE CAKE GINGUENGA',[.25,'チーズケーキ',.12],'¥900'],
  ['h',.66,'DRINKS ドリンク',.2],['i',.692,'BEER',[.06,'ビール',.06],'¥1,200'],['i',.715,'FRESH JUICE',[.13,'フレッシュジュース',.16],'¥650'],['i',.738,'GUARANA',[.1,'ガラナ',.06],'¥800'],['i',.761,'KOBE SPARKLING MINERAL WATER',[.32,'スパークリングウォーター',.22],'¥800'],['i',.784,'KIRIN STILL WATER',[.19,'キリンおいしい天然水',.18],'¥600'],
  ['h',.82,'COFFEES コーヒー',.2],['i',.85,'AMERICANO',[.12],'¥600'],['i',.873,'EXPRESSO',[.1],'¥600'],['i',.896,'LATTE',[.065],'¥800']]))
 A.add('skirt',150,150,(c,w,h)=>{fill(c,'#e7bd4c',w,h);const r=random(5);for(let i=0;i<16;i++){c.globalAlpha=.75;c.fillStyle=['#3d4f66','#efe4c4','#c78d2c','#6d8495'][i%4];c.fillRect(r()*w,r()*h*.9,9+r()*17,14+r()*30)}c.globalAlpha=1})
 A.add('floral',150,150,(c,w,h)=>{fill(c,'#2a2226',w,h);const r=random(9);for(let i=0;i<120;i++)oval(c,r()*w,r()*h,3+r()*8,1.4+r()*3,r()*3,['#d9cfd0','#8e6b78','#b99da3','#f1e9e6','#5d3b4b'][i%5])})
 A.add('violet',150,150,(c,w,h)=>{fill(c,'#d9d5ec',w,h);const r=random(15);for(let i=0;i<54;i++){const x=r()*w,y=r()*h,s=3+r()*5;oval(c,x,y,s,s*.62,r()*3,'#5a4797');if(i%3===0)oval(c,x,y,s*.4,s*.25,0,'#e9e6f5')}})
 A.add('basket',150,150,(c,w,h)=>{fill(c,'#c69a5b',w,h);for(let r=74;r>4;r-=5){c.strokeStyle=r%15<5?'#8a5c2a':r%10<5?'#dbb77c':'#b98546';c.lineWidth=4.4;c.beginPath();c.arc(w/2,h/2,r,0,TAU);c.stroke()}})
 A.add('samakaka',150,150,(c,w,h)=>{fill(c,'#b0202a',w,h);for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=i*50+25,y=j*50+25;poly(c,[[x-25,y-25],[x+25,y-25],[x,y]],'#17151a');poly(c,[[x-25,y+25],[x+25,y+25],[x,y]],'#17151a');poly(c,[[x,y-15],[x+10,y],[x,y+15],[x-10,y]],'#f0c52a');for(const q of [-20,20])oval(c,x+q,y,5,5,0,'#f2efe9')}})
 return A
}
export function scenes(scale=1){
 const B=atlas(2048,scale)
 for(let i=0;i<7;i++)B.add('screen'+i,500,600,(c,w,h)=>village(c,w,h,i))
 B.add('meadow',1480,404,(c,w,h)=>mural(c,w,h,false))
 B.add('forest',1480,404,(c,w,h)=>mural(c,w,h,true))
 return B
}
