import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import {glyphs} from './hall-c22-glyphs.js'
import {shows,photographs,columnsRed,projection as paintShow} from './hall-c22-scenes.js'
// C22 エジプト館の印刷面と投影の図柄。写真や動画は読み込まず、すべて線と面で描き直す。
// 根拠は会期中の360度映像 _xzOeSdN_D0（2025-09-09公開）と4K映像 nVRe13NbXew（2025-05-04公開）、来場者の写真。
const tau=Math.PI*2
export const H=4.2            // 壁の上端。映像からの推定 4.0〜4.4m
export const LONG=9.63,SIDE=7.05 // 映像室の内法
export const ROUND=2*(LONG+SIDE)
const paths=new Map()
function outline(code){
  let p=paths.get(code)
  if(!p)paths.set(code,p=Object.assign(new Path2D(glyphs[code][3]),{d:glyphs[code][3]}))
  return p
}
function rng(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
// 枠 w×h に収めた一字。書体は左向きなので、現地と同じ右向きには flip を立てる。
function sign(ctx,code,x,y,w,h,flip=false,turn=0){
  const [gw,gh]=glyphs[code],k=Math.min(w/(turn%2?gh:gw),h/(turn%2?gw:gh))
  ctx.save();ctx.translate(x,y);if(turn)ctx.rotate(turn*Math.PI/2)
  ctx.scale(flip?-k:k,k);ctx.translate(-gw/2,-gh/2);ctx.inkShapes=1;ctx.fill(outline(code));ctx.inkShapes=0;ctx.restore()
}
function poly(ctx,...p){ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fill()}
function limb(ctx,w,...p){ctx.lineWidth=w;ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.stroke()}
function disc(ctx,x,y,r,q=r){ctx.beginPath();ctx.ellipse(x,y,r,q,0,0,tau);ctx.fill()}
function fade(ctx,x0,y0,x1,y1,...stops){
  const g=ctx.createLinearGradient(x0,y0,x1,y1)
  for(let i=0;i<stops.length;i+=2)g.addColorStop(stops[i],stops[i+1])
  return g
}
function board(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const ctx=pen(c.getContext('2d',{alpha:false}),letters)
  if(!ctx)throw Error('エジプト館の図柄を描く領域がありません')
  return ctx
}

// ---- 中央の台と回廊の垂れ幕 ----
// 写真 torasuzu 20251105160308 を正面に補正して読んだ10列。右へ10列ごとに繰り返す。
// * は字種の確定に至らなかった形で、輪郭の最も近い字を置いた。>は時計回り90度。+は横並び、^は重ね。
const columns=[
  'N35 G41 X1 A1 N35 M17 S29 X1 A2 N35 G1 M17 M17 I9 N35 U36>* M17 AA13 G17 D36 O4 D21 D54 D21 N35 V31 M17',
  'G43 L1 D21 X1 Z2 D4 D21 X1 Z1+R8 X1+AA1 I9 S42^I9* A24 I9 D21 D36 M17 D21 D46 G43 A17 A1 Z2 G17 M3 X1+AA1 D54',
  'G1 Z7 A40 A24 M17 X1 N35 T14* A24 V31 D35 D21 AA1 R4 N35 X1 G1 G17 A17 A1 Z2 V31 O34 G39',
  'A24 G17 F34 D21 D2 O25 G1 G17 A17 A1 Z2 V31 O34 G39 Z1+F34 D21 I9 W17 D21 N35 I10 D46 N35 I9 N35 S29 N35 Z2',
  'V31 N35 M17 S29 X1 A2 V31 G17 U23>* D36 G1 R4 Z1+D2 V31 Z1+F34 AA1 Q3 N37 F22 G1 Z7 A40 A24 M17 X1 N35',
  'M17 AA13 G17 D36 O4 D21 D54 D21 N35 V31 M17 G43 W11 D21 A2 V31 G17 Z1+D21 A2 N35 G1 M17 M17 I9 N35 U36>* F22',
  'R4 Z1+F34 Q3 G40 G1 N37 I9 D46 G43 M12>* U36* G17 S29 X1 U36* V31 N35 M17 S29 X1 A2 V31 G17 I9 D46',
  'Z1+F34 D21 I9 W17 D21 N35 I10 D46 N35 I9 N35 S29 N35 Z2 M17 D21 N35 X1+X1 W10* G17 Y3 R4 Z1+F34 Q3 G40 G1 N37 AA1 Q3 N37 F22',
  'D21 V13 B1+A1 Z2 D58 M17 X1 W10* T14>* A2 S29 N35 Z2 G17 M18 M17 X1 D54 S42^I9* N35 G41 X1 A1 N35 M17 S29 X1',
  'D21 D46 G43 A17 A1 Z2 G17 M3 X1+AA1 D54 D36 D21 N29* M12>* A2 I9 O34 AA1 D21 R4 G43 L1 D21 X1 Z2 D4 D21 X1 Z1+R8 X1+AA1 I9'
].map(c=>c.split(' ').map(cell=>cell.replace('*','')))
// 平たい字は低く、人・鳥は高く詰める。
const tall=c=>{const [w,h]=glyphs[c];return h>w*1.05?1:h>w*.6?.62:h>w*.3?.44:.27}
export function hieroglyphs(low){
  // 20列×長さ1.1m分。1024/1.1m。台は全面、垂れ幕は上半分を使う。
  const W=low?1024:2048,h=W/2,ctx=board(W,h),n=20,w=W/n
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,h);ctx.fillStyle='#f00';ctx.strokeStyle='#f00';ctx.lineJoin='round'
  // 赤に文字、緑に罫線を入れる。実物の文字は太く、細部がほぼ埋まっている。
  const bold=(code,x,y,bw,bh,turn=0)=>{
    const [gw,gh]=glyphs[code],k=Math.min(bw/(turn%2?gh:gw),bh/(turn%2?gw:gh))
    sign(ctx,code,x,y,bw,bh,true,turn);ctx.save();ctx.translate(x,y);if(turn)ctx.rotate(turn*Math.PI/2)
    ctx.scale(-k,k);ctx.translate(-gw/2,-gh/2);ctx.lineWidth=w*.075/k;ctx.stroke(outline(code));ctx.restore()
  }
  for(let i=0;i<n;i++){
    ctx.fillStyle='#0f0';ctx.fillRect(i*w-w*.018,h*.018,w*.036,h*.964);ctx.fillStyle='#f00'
    const list=columns[i%10],sizes=list.map(c=>Math.max(...c.split(/[+^]/).map(k=>k.endsWith('>')?.4:tall(k))))
    const gap=.16,total=sizes.reduce((a,b)=>a+b+gap,0)
    let y=h*.022;const unit=h*.956/total
    list.forEach((cell,j)=>{
      const s=sizes[j]*unit,parts=cell.split(/([+^])/),mid=y+s/2+gap*unit/2,x=(i+.5)*w
      if(parts[1]==='+'){bold(parts[0],x-w*.2,mid,w*.3,s);bold(parts[2],x+w*.18,mid,w*.42,s)}
      else if(parts[1]==='^'){bold(parts[0],x,mid,w*.6,s);bold(parts[2],x+w*.02,mid-s*.1,w*.72,s)}
      else{const turn=cell.endsWith('>');bold(turn?cell.slice(0,-1):cell,x,mid,w*.72,s,turn?1:0)}
      y+=s+gap*unit
    })
  }
  return ctx.canvas
}

// ---- 前室の青い壁画 ----
// 1単位=1m、左下原点。段の高さは映像46秒と写真154837の東壁から計測。
const blue='#1d4c66',cream='#cf9d6a',dark='#21140d',flesh='#cf9665',pale='#dcb98a',red='#7c2f22'
export const rows={low:[0,1.07],c:[1.1,1.47],mid:[1.5,2.48],b:[2.5,2.74],a:[2.79,3.14],top:[3.17,3.99],frieze:[4.02,H]}
function person(ctx,x,y,h,o={}){carve(ctx,c=>personShape(c,x,y,h,o),h*.021)}
function personShape(ctx,x,y,h,o={}){
  const {dir=1,skin=flesh,wear='#37251d',pose='down',head='man',hat}=o
  ctx.save();ctx.translate(x,y);ctx.scale(dir*h,h);ctx.fillStyle=ctx.strokeStyle=skin
  limb(ctx,.062,-.03,.5,-.07,.26,-.075,.035,-.01,.02);limb(ctx,.062,.03,.5,.07,.27,.05,.035,.125,.02)
  poly(ctx,-.135,.815,.135,.815,.07,.5,-.07,.5)
  if(pose==='raise'){limb(ctx,.042,.11,.79,.2,.67,.27,.93);limb(ctx,.042,-.1,.79,.13,.66,.22,.86)}
  else if(pose==='praise'){limb(ctx,.042,.11,.79,.24,.75,.27,.98);limb(ctx,.042,-.12,.79,-.2,.62,-.16,.46)}
  else if(pose==='staff'){limb(ctx,.042,.11,.79,.17,.6,.26,.63);limb(ctx,.042,-.12,.79,-.16,.6,-.13,.43)}
  else{limb(ctx,.042,.13,.79,.17,.61,.15,.43);limb(ctx,.042,-.13,.79,-.17,.61,-.15,.43)}
  if(pose==='staff'){ctx.fillStyle=pale;ctx.fillRect(.25,0,.018,.9)}
  ctx.fillStyle=wear
  if(wear)poly(ctx,-.078,.565,.078,.565,.115,.33,-.1,.33)
  ctx.fillStyle=skin
  ctx.fillRect(-.025,.8,.05,.06)
  if(head==='jackal'){poly(ctx,-.05,.86,.03,.86,.14,.885,.13,.905,.05,.935,.03,1.02,.005,.95,-.02,1.02,-.05,.93);ctx.fillStyle='#241a18';poly(ctx,-.07,.94,-.02,.94,-.03,.8,-.1,.76)}
  else if(head==='falcon'){disc(ctx,.012,.905,.058);poly(ctx,.055,.92,.098,.89,.05,.88);ctx.fillStyle='#241a18';poly(ctx,-.055,.94,0,.95,-.03,.79,-.1,.77)}
  else{disc(ctx,.016,.905,.05,.055);ctx.fillStyle='#231916';ctx.beginPath();ctx.moveTo(.03,.968);ctx.quadraticCurveTo(-.08,.97,-.075,.79);ctx.lineTo(-.02,.8);ctx.lineTo(-.005,.92);ctx.closePath();ctx.fill()}
  if(hat==='disc'){ctx.fillStyle='#a4643a';disc(ctx,0,1.045,.075)}
  if(hat==='crown'){ctx.fillStyle=pale;poly(ctx,-.05,.95,.05,.95,.035,1.1,0,1.14,-.035,1.1)}
  ctx.restore()
}
// 浮彫りの縁。同じ形を暗い色で四方へずらして先に描き、深い溝に見せる。
function carve(ctx,draw,k=.013){
  const under=new Proxy(ctx,{get:(t,p)=>{const v=t[p];return typeof v==='function'?v.bind(t):v},set:(t,p,v)=>{t[p]=p==='fillStyle'||p==='strokeStyle'?dark:v;return true}})
  for(const [x,y] of [[1.5,-1.7],[-1,-.7],[-.8,1],[1,.8]]){ctx.save();ctx.translate(x*k,y*k);draw(under);ctx.restore()}
  draw(ctx)
}
const solids=new Map()
// 刻まれた一字。字の塊を石色で盛り上げ、輪郭を太く彫る。
function glyph(ctx,code,x,y,w,h,flip,face='#d9a873',ink='#24140b'){
  const [gw,gh,,d]=glyphs[code],k=Math.min(w/gw,h/gh);let s=solids.get(code)
  if(!s)solids.set(code,s=d.split('Z').filter(Boolean).map(q=>new Path2D(q+'Z')))
  ctx.save();ctx.translate(x,y);ctx.scale(flip?-k:k,k);ctx.translate(-gw/2,-gh/2);ctx.lineJoin='round'
  ctx.save();ctx.translate(5,8);ctx.fillStyle=ctx.strokeStyle=ink;ctx.lineWidth=22;for(const q of s){ctx.fill(q);ctx.stroke(q)}ctx.restore()
  ctx.fillStyle=face;for(const q of s)ctx.fill(q);ctx.strokeStyle=ink;ctx.lineWidth=9;ctx.stroke(outline(code));ctx.fillStyle=ink;ctx.fill(outline(code));ctx.restore()
}
function goddess(ctx,x,y,h,dir=-1){carve(ctx,c=>goddessShape(c,x,y,h,dir),.015)}
function goddessShape(ctx,x,y,h,dir=-1){
  // 円盤を戴き、両手を挙げる女神。区切りごとに立つ（映像20秒 方位118〜137度）。
  ctx.save();ctx.translate(x,y);ctx.scale(dir*h,h);ctx.fillStyle=ctx.strokeStyle='#cfae84'
  ctx.beginPath();ctx.moveTo(-.045,.02);ctx.lineTo(.1,0);ctx.lineTo(.045,.035);ctx.quadraticCurveTo(.03,.22,.07,.38);ctx.quadraticCurveTo(.075,.46,.03,.53)
  ctx.lineTo(.08,.64);ctx.lineTo(-.08,.65);ctx.quadraticCurveTo(-.045,.54,-.085,.42);ctx.quadraticCurveTo(-.085,.24,-.045,.02);ctx.fill()
  limb(ctx,.04,.06,.625,.15,.555,.17,.67,.165,.7);limb(ctx,.04,-.07,.625,.07,.55,.25,.56,.29,.71)
  disc(ctx,.035,.73,.043,.05);ctx.fillRect(0,.64,.04,.06)
  ctx.fillStyle='#17243a';ctx.beginPath();ctx.moveTo(.055,.785);ctx.quadraticCurveTo(-.055,.8,-.06,.63);ctx.lineTo(-.01,.61);ctx.lineTo(.005,.74);ctx.closePath();ctx.fill()
  ctx.fillStyle='#9c6a42';disc(ctx,.005,.895,.105,.1);ctx.restore()
}
function pole(ctx,x,y,h,dir=1){carve(ctx,c=>poleShape(c,x,y,h,dir),.013)}
function poleShape(ctx,x,y,h,dir=1){
  ctx.save();ctx.translate(x,y);ctx.scale(dir*h,h);ctx.strokeStyle='#cc9a55';ctx.lineJoin='miter'
  ctx.lineWidth=.075;ctx.beginPath();ctx.moveTo(-.1,.86);ctx.lineTo(.12,.62);ctx.lineTo(-.12,.44);ctx.lineTo(.17,.16);ctx.stroke()
  ctx.fillStyle='#552016';ctx.save();ctx.translate(.25,.24);ctx.rotate(-.45);disc(ctx,0,0,.045,.2);ctx.fillRect(-.012,.1,.024,.42);ctx.restore();ctx.restore()
}
function barque(ctx,x,y,w,crew){carve(ctx,c=>hull(c,x,y,w));crew(x,y+.225)}
function hull(ctx,x,y,w){
  ctx.fillStyle='#b98a5b';ctx.beginPath();ctx.moveTo(x-w*.5,y+.42);ctx.quadraticCurveTo(x-w*.46,y+.13,x-w*.3,y+.12)
  ctx.lineTo(x+w*.3,y+.12);ctx.quadraticCurveTo(x+w*.46,y+.13,x+w*.5,y+.47);ctx.lineTo(x+w*.47,y+.47);ctx.quadraticCurveTo(x+w*.4,y+.24,x+w*.28,y+.225)
  ctx.lineTo(x-w*.28,y+.225);ctx.quadraticCurveTo(x-w*.42,y+.23,x-w*.47,y+.42);ctx.closePath();ctx.fill()
  ctx.fillStyle='#8c5c36';ctx.fillRect(x-w*.5,y+.05,w,.022);ctx.fillStyle=dark;ctx.fillRect(x-w*.5,y+.015,w,.022)
  ctx.fillStyle=red;ctx.fillRect(x+w*.31,y+.27,w*.13,.23);ctx.fillStyle=pale;for(const j of [.5,.525,.55])ctx.fillRect(x+w*.3,y+j,w*.15,.01)
}
function ba(ctx,x,y,h,dir=1){carve(ctx,c=>baShape(c,x,y,h,dir),h*.02)}
function baShape(ctx,x,y,h,dir=1){
  // 人頭・両腕を挙げる鳥。
  ctx.save();ctx.translate(x,y);ctx.scale(dir*h,h);ctx.fillStyle=ctx.strokeStyle='#b98f63'
  limb(ctx,.045,.06,.3,.05,.03,.15,.02);limb(ctx,.045,-.03,.3,-.02,.03,.08,.02)
  ctx.fillStyle='#8f6a48';ctx.beginPath();ctx.moveTo(-.44,.03);ctx.quadraticCurveTo(-.2,.35,-.09,.62);ctx.quadraticCurveTo(.05,.76,.17,.62);ctx.quadraticCurveTo(.2,.34,.02,.24);ctx.quadraticCurveTo(-.16,.2,-.44,.03);ctx.fill()
  ctx.strokeStyle='#3b2b25';ctx.lineWidth=.014;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(-.34+i*.06,.13+i*.045);ctx.lineTo(-.2+i*.06,.09+i*.055);ctx.stroke()}
  ctx.strokeStyle='#d0b086';limb(ctx,.05,.13,.55,.3,.44,.38,.74);limb(ctx,.05,.1,.5,.36,.38,.48,.66)
  ctx.fillStyle='#c79f6d';disc(ctx,.09,.79,.095);ctx.fillStyle='#1b2438';ctx.beginPath();ctx.moveTo(.12,.9);ctx.quadraticCurveTo(-.08,.94,-.09,.6);ctx.lineTo(.02,.62);ctx.lineTo(.04,.82);ctx.closePath();ctx.fill();ctx.restore()
}
function jackal(ctx,x,y,h,dir=1,col='#17171b'){carve(ctx,c=>jackalShape(c,x,y,h,dir,col),h*.018)}
function jackalShape(ctx,x,y,h,dir=1,col='#17171b'){
  ctx.save();ctx.translate(x,y);ctx.scale(dir*h,h);ctx.fillStyle=ctx.strokeStyle=col
  poly(ctx,-.5,.56,-.38,.63,.2,.62,.33,.73,.42,.86,.43,1,.5,.9,.54,.99,.57,.86,.74,.77,.73,.74,.56,.73,.46,.56,.35,.43,.0,.44,-.36,.42)
  limb(ctx,.062,.31,.5,.36,.27,.32,.03,.39,.02);limb(ctx,.062,.2,.48,.19,.26,.11,.03,.18,.02);limb(ctx,.062,-.35,.5,-.44,.28,-.36,.03,-.29,.02);limb(ctx,.062,-.28,.48,-.3,.27,-.52,.03,-.45,.02)
  limb(ctx,.055,-.46,.58,-.6,.4,-.58,.14);ctx.restore()
}
function plinth(ctx,x,y,w,h=.13){
  // 青地に紅白の縦縞を挟む台座。
  ctx.fillStyle='#4a2119';ctx.fillRect(x,y,w,h)
  for(let i=0,n=Math.round(w/.31);i<n;i++){
    const a=x+w*i/n,b=w/n
    ctx.fillStyle=i%2?'#7a2a20':'#1b3d6e';ctx.fillRect(a+b*.03,y+h*.12,b*.42,h*.76)
    ctx.fillStyle='#d9c293';disc(ctx,a+b*.24,y+h*.5,b*.05,h*.13);for(let j=0;j<4;j++)ctx.fillRect(a+b*(.52+j*.12),y+h*.12,b*.065,h*.76)
  }
}
// 銘文は字形の種類・段の高さ・密度を合わせる。語順は映像で追えない所があり、現物との一致は未確認。
const script='M17 N35 D21 X1 G17 D36 O34 V28 Q3 G43 I9 V31 N37 S34 AA1 D46 R4 F35 O1 G1 Z2 W24 L1 S29 D58 G5 N5 O4 R8 U23 W14 I12 S12 T14 N14 F4 M23'.split(' ')
function inscription(ctx,x,y,w,h,random,double=true){
  ctx.fillStyle=dark;ctx.fillRect(x-.012,y-.014,w+.024,h+.028);ctx.fillStyle=cream;ctx.fillRect(x,y,w,h)
  for(let i=0;i<w*34;i++){ctx.fillStyle=random()<.6?'rgba(112,62,30,.16)':'rgba(244,206,150,.2)';disc(ctx,x+random()*w,y+random()*h,.01+random()*.05,.006+random()*.02)}
  let a=x+h*.08
  const put=(c,cx,cy,sw,sh)=>{ctx.save();ctx.translate(cx,cy);ctx.scale(1,-1);glyph(ctx,c,0,0,sw,sh,true);ctx.restore()}
  while(a<x+w-h*.3){
    const c=script[Math.floor(random()*script.length)],[gw,gh]=glyphs[c],flat=gh<gw*.45
    if(flat&&double){
      const d=script[Math.floor(random()*6)],s=h*.6
      put(c,a+s/2,y+h*.72,s,h*.32);put(glyphs[d][1]<glyphs[d][0]*.6?d:c,a+s/2,y+h*.28,s,h*.32);a+=s+h*.07
    }else{const s=Math.min(h*.82,h*.82*gw/gh);put(c,a+s/2,y+h*.5,s,h*.82);a+=s+h*.08}
  }
}
function rope(ctx,x,y,w){
  // 撚り縄の印。帯の右寄りに二段で並ぶ（映像20秒 方位120度付近）。
  ctx.strokeStyle='#33221a';ctx.lineWidth=.014
  for(const s of [-1,1]){ctx.beginPath();for(let i=0;i<=24;i++)ctx.lineTo(x+w*i/24,y+s*.032*Math.sin(i/24*Math.PI*3.5));ctx.stroke()}
}
function tablet(ctx,x,y,w,h,code,col='#c5903f'){
  ctx.fillStyle=dark;ctx.fillRect(x-.01,y-.01,w+.02,h+.02);ctx.fillStyle=col;ctx.fillRect(x,y,w,h);ctx.fillStyle='#40291a'
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.scale(1,-1);glyph(ctx,code,0,0,w*.84,h*.8,true,'#e0b060');ctx.restore()
}
// 一区画 2.6m 前後。女神と折れ棒で仕切り、舟の乗り手と上下段の像を面ごとに替える。
function bay(ctx,x,w,o,random){
  const end=x+w
  inscription(ctx,x,rows.c[0],w,.37,random);inscription(ctx,x,rows.a[0],w,.35,random)
  ctx.fillStyle=cream;ctx.fillRect(x+.42,rows.a[0]+.02,.52,.31);rope(ctx,x+.46,rows.a[0]+.255,.4);rope(ctx,x+.46,rows.a[0]+.105,.4)
  goddess(ctx,x+.31,rows.mid[0]+.02,1.2);pole(ctx,x+.62,rows.mid[0],.84)
  inscription(ctx,x+.55,rows.b[0]-.01,w-.72,.24,random,false);tablet(ctx,x+.02,rows.b[0]-.03,.15,.26,'S34',cream)
  const c=x+w*.5+.42,bw=w-1.02
  for(let i=0;i<3;i++)tablet(ctx,c-bw*.22+i*.29,rows.mid[1]-.17,.21,.13,['G43','F4','W14'][i])
  barque(ctx,c,rows.mid[0],bw,(a,y)=>{
    if(o.crew==='ram'){
      person(ctx,a-bw*.31,y,.6,{wear:'#1f2f5c'});ctx.fillStyle='#8d5a36';disc(ctx,a-.02,y+.29,.27,.285);ctx.fillStyle='#d2ab7d'
      ctx.save();ctx.translate(a-.03,y+.1);ctx.scale(.3,.3);poly(ctx,-.45,.62,.3,.62,.4,.95,.62,.95,.68,.8,.52,.7,.44,.4,-.42,.36);ctx.strokeStyle='#d2ab7d';for(const [p,q] of [[-.38,-.42],[-.24,-.2],[.24,.2],[.38,.42]])limb(ctx,.07,p,.42,q,0)
      limb(ctx,.05,.35,.98,.12,1.14);limb(ctx,.05,.6,.98,.8,1.16);ctx.restore()
      person(ctx,a+bw*.21,y,.5,{dir:-1,wear:'#1f2f5c',pose:'raise'});person(ctx,a+bw*.31,y,.54,{dir:-1,wear:red,pose:'raise'})
    }else{
      const n=o.crew==='five'?5:4
      for(let i=0;i<n;i++)person(ctx,a-bw*.33+i*bw*.62/(n-1),y,.56+.03*(i%2),{dir:i>n-3?-1:1,wear:i%2?'#1f2f5c':'#4b2a1e',pose:i===n-2?'raise':i===2?'staff':'down',head:i%2?'falcon':'man',hat:i===1?'disc':undefined})
    }
    person(ctx,a+bw*.375,y+.33,.33,{wear:'#1f2f5c',hat:'crown'})
  })
  // 上段
  const y=rows.top[0]
  if(o.top==='jackals'){plinth(ctx,x,y+.02,w,.14);for(let i=0;i<4;i++)jackal(ctx,x+w*(.12+i*.25),y+.17,.58)}
  else if(o.top==='birds'){plinth(ctx,x,y+.02,w*.44,.14);ba(ctx,x+w*.13,y+.16,.62);ba(ctx,x+w*.34,y+.16,.62);for(let i=0;i<3;i++)person(ctx,x+w*(.57+i*.16),y+.03,.74,{head:'jackal',wear:'#2a2320',skin:i===2?'#8d5236':'#b38458'})}
  else if(o.top==='baboon'){plinth(ctx,x+w*.3,y+.02,w*.7,.14);ctx.fillStyle='#b5804d';ctx.save();ctx.translate(0,2*(y+.45));ctx.scale(1,-1);for(let i=0;i<3;i++)glyph(ctx,'A40',x+w*(.42+i*.24),y+.45,.5,.56,i%2>0,'#b5804d');ctx.restore();person(ctx,x+w*.13,y+.03,.74,{})}
  else for(let i=0;i<5;i++)person(ctx,x+w*(.1+i*.2),y+.03,.74,{dir:i%2?1:-1,wear:i%2?'#2a2320':'#1f2f5c',skin:i%2?'#a8764c':'#c4986a',head:i%3===1?'jackal':'man',pose:i===3?'staff':'down'})
  // 下段
  if(o.low==='birds'){plinth(ctx,x,.02,w,.15);for(let i=0;i<4;i++)ba(ctx,x+w*(.13+i*.25),.17,.76)}
  else if(o.low==='jackals')for(let i=0;i<4;i++)jackal(ctx,x+w*(.13+i*.25),.05,.74,1,'#22303f')
  else{
    plinth(ctx,x,.02,w*.36,.13);ba(ctx,x+w*.17,.15,.78)
    for(let i=0;i<3;i++)person(ctx,x+w*(.49+i*.2),.03,.9,{wear:'#4b2a1e',pose:i===1?'praise':'raise'})
    tablet(ctx,x+w*.03,.92,.3,.13,'I9',cream);tablet(ctx,x+w*.78,.94,.24,.12,'N35',cream)
  }
  ctx.fillStyle='rgba(12,9,8,.8)';ctx.fillRect(end-.006,0,.012,H)
}
function mural(ctx,length,bays,seed){
  const random=rng(seed)
  ctx.fillStyle=blue;ctx.fillRect(0,0,length,H)
  ctx.fillStyle='#173f58';ctx.fillRect(0,0,length,rows.low[1])
  for(let i=0;i<length*420;i++){const s=.008+random()*random()*.07;ctx.fillStyle=['rgba(58,128,150,.26)','rgba(8,26,40,.34)','rgba(20,70,104,.4)','rgba(196,150,96,.2)','rgba(34,26,20,.3)'][i%5];disc(ctx,random()*length,random()*H,s*(1+random()),s*.6)}
  for(let i=0;i<length*16;i++){const c=script[Math.floor(random()*script.length)],y=random()<.5?rows.top[0]+.18+random()*.55:rows.low[0]+.25+random()*.62;ctx.save();ctx.translate(random()*length,y);ctx.scale(1,-1);glyph(ctx,c,0,0,.075,.075,true,'#c08d58');ctx.restore()}
  for(const [a,b] of Object.values(rows)){ctx.fillStyle=dark;ctx.fillRect(0,b,length,.035)}
  let x=0;const w=length/bays.length
  for(const o of bays){bay(ctx,x,w,o,random);x+=w}
  inscription(ctx,0,rows.frieze[0],length,H-rows.frieze[0],random,false)
}
export function muralSouth(low,length){
  const W=low?2048:4096,h=low?736:1472,ctx=board(W,h);ctx.setTransform(W/length,0,0,-h/H,0,h)
  // 左が東端。モニター側（西）ほど下段がジャッカル、上段が台座の座像になる。
  mural(ctx,length,[{crew:'four',top:'gods',low:'men'},{crew:'five',top:'gods',low:'men'},{crew:'four',top:'birds',low:'men'},{crew:'five',top:'gods',low:'jackals'},{crew:'four',top:'baboon',low:'jackals'}].slice(0,Math.max(1,Math.round(length/2.4))),2025)
  return ctx.canvas
}
export function muralEnds(low){
  // 左半分=東壁、右半分=西壁。各2.65m。
  const W=low?1024:2048,h=low?800:1600,ctx=board(W,h),k=W/2/2.65
  ctx.setTransform(k,0,0,-h/H,0,h);mural(ctx,2.65,[{crew:'ram',top:'birds',low:'men'}],22)
  ctx.save();ctx.setTransform(k,0,0,-h/H,W/2,h);ctx.beginPath();ctx.rect(0,0,2.65,H);ctx.clip();mural(ctx,2.65,[{crew:'five',top:'jackals',low:'birds'}],25);ctx.restore()
  return ctx.canvas
}

// ---- 回廊の解説文 ----
// 360度映像 372〜392秒、写真151207・152157・152158・8855から読んだ。[行間m, 字高比, 行...]。末尾の | は行末揃えをしない行。
export const texts=[
  [[.1,'The Benban Solar Park','in Aswan, Egypt, is one','of the world’s largest','solar farms, spanning','37 square kilometers','with over 7.2 million','panels.|'],
   [.072,'This groundbreaking','renewable energy project','powers millions of homes,','driving Egypt’s shift toward','sustainability and clean','energy while significantly','reducing carbon emissions','and promoting long-term','green economic and|','environmental growth.|']],
  [[.1,'The 100 Million Acres','Project in Egypt is an','ambitious agricultural','initiative aimed at','transforming 100 million','acres of desert land into','productive farmland.|'],
   [.074,'By improving irrigation','systems, using modern','farming techniques, and','encouraging private|','investment.|'],
   [.066,'The project aims to boost','food production, create jobs,','and enhance the country’s','agricultural sustainability,','addressing both food security','and economic growth.|']],
  [[.1,'The Grand Egyptian','Museum (GEM) is the','largest archaeological','museum in the world.|'],
   [.09,'It will house over 100,000','ancient Egyptian artifacts,','including the treasures of','Tutankhamun.|'],
   [.09,'The museum aims to','showcase Egypt’s rich','heritage attract global','tourism, and preserve','cultural history.|']],
  [[.1,'The Iconic Tower in Egypt’s','New Administrative','Capital is Africa’s tallest','skyscraper.|'],
   [.084,'IT standing at 385 meters','(1,263 feet). Designed as a','modern architectural marvel.'],
   [.078,'It symbolizes Egypt’s urban','development. Featuring office','spaces, hotels, and luxury','apartments, it reflects the','nation’s ambition to create a','futuristic, sustainable business','hub.|']],
  [[.115,'Pioneering the Green','Hydrogen Revolution.'],
   [.098,'SCZONE is leading the','global shift to renewable','energy,emerging as a','key hub for green fuel','production and export.|'],
   [.076,'With $64 billion secured','through 12 agreements,','SCZONE aims to produce 18','million tons of green hydrogen','annually, reinforcing its','role in sustainable industrial','growth and energy|','transition.|']],
  [[.104,'Japan Solidifies its Presence','in SCZONE Egypt .|','Saraya Middle East, the','first Japanese private','investment in SCZONE,','was established in 2018.|'],
   [.076,'With a $12 million investment,','Japan expands its presence','in Sokhna.|','Developed with JICA, the','Saraya factory produces','jojoba oil products, accelerates','technology transfer and','local manufacturing,','strengthening Egypt-Japan','economic ties, fostering','industrial growth, innovation,','and seamless trade|','connectivity.|']],
  [[.098,'Japanese Investments','Flourish in SCZONE. With','a $150 million investment,','The Japanese-French','consortium Toyota','Tsusho Bolloré NYK is','developing Egypt’s first','dedicated automotive','RO-RO terminal in East','Port Said.|'],
   [.08,'This project, in partnership','with SCZONE, enhances logistics,','boosts trade efficiency, and','creates 1,400 jobs, solidifying','Egypt’s position as a key','hub for global shipping and','commerce.|']]
]
const face='"Noto Sans","Open Sans","Segoe UI","Helvetica Neue",Arial,sans-serif'
export const TEXT={bottom:.3,height:2.1,width:1.05}
export function writing(low){
  const W=low?2048:4096,h=low?512:1170,ctx=board(W,h),col=W/7,k=col/TEXT.width,ky=h/TEXT.height
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,h);ctx.fillStyle='#fff';ctx.textBaseline='alphabetic'
  texts.forEach((blocks,i)=>{
    let y=2.33
    for(const [pitch,...lines] of blocks){
      ctx.font='bold 100px '+face
      const size=pitch*.86
      for(const raw of lines){
        const loose=raw.endsWith('|'),text=loose?raw.slice(0,-1):raw,chars=Array.from(text),wide=.9
        ctx.save();ctx.translate(i*col+.075*k,(TEXT.bottom+TEXT.height-y)*ky)
        const nat=ctx.measureText(text).width*size/100,sx=Math.min(1,loose?wide/nat:wide/nat),extra=loose||nat>=wide?0:(wide-nat)/(chars.length-1)
        ctx.scale(size/100*k*sx,size/100*ky)
        let x=0
        if(!extra)ctx.fillText(text,0,0)
        else for(const c of chars){ctx.fillText(c,x,0);x+=ctx.measureText(c).width+extra*100/size}
        ctx.restore();y-=pitch
      }
      y-=pitch*.62
    }
  })
  return ctx.canvas
}

// ---- 図版・赤い神殿・四面投影は場面ファイルで描く ----
export {shows,photographs,columnsRed}
export const projection=(kind,index,low)=>paintShow(kind,index,low,sign,script)

// 誘導灯の図記号と、消火器の札、モニターの待受け画。
export function plates(){
  const ctx=board(512,256)
  ctx.fillStyle='#f7fff9';ctx.fillRect(0,0,512,256);ctx.fillStyle='#0a9c58';ctx.fillRect(0,0,128,128)
  // 走る人と戸口（0,0）
  ctx.fillStyle='#fff';ctx.fillRect(62,12,54,104);ctx.fillStyle='#0a9c58';disc(ctx,70,28,9);ctx.strokeStyle='#0a9c58';limb(ctx,13,64,44,56,72);limb(ctx,9,64,46,84,54,92,46);limb(ctx,9,60,46,42,52,36,66);limb(ctx,10,56,72,76,84,72,108);limb(ctx,10,54,72,42,92,22,94)
  ctx.strokeStyle='#fff';limb(ctx,9,36,66,42,54,60,47);limb(ctx,10,22,94,42,92,54,76)
  // 左矢印（128,0）
  ctx.fillStyle='#12b76a';poly(ctx,140,64,186,22,186,48,242,48,242,80,186,80,186,106);ctx.fillRect(226,98,22,24)
  // 消火器の札（256,0）
  ctx.fillStyle='#d31a22';ctx.fillRect(256,0,128,128);ctx.fillStyle='#fff';ctx.fillRect(264,8,112,50);ctx.fillRect(264,74,112,46);ctx.fillStyle='#c3131b';ctx.font='bold 34px "Hiragino Sans","Noto Sans JP",sans-serif';ctx.textAlign='center';ctx.fillText('消火器',320,46,104)
  // モニター（384〜, 0〜）は青い映像の面だけ。内容は日ごとに変わるため特定の番組を描かない。
  ctx.fillStyle=fade(ctx,0,128,0,256,0,'#1764b4',.55,'#4aa9e0',1,'#0b3a78');ctx.fillRect(0,128,256,128);ctx.fillStyle='rgba(235,246,255,.65)';for(let i=0;i<7;i++)poly(ctx,20+i*30,150+i*4,120+i*20,140+i*6,120+i*20,143+i*6,20+i*30,154+i*4)
  ctx.fillStyle='rgba(12,40,82,.5)';ctx.fillRect(0,214,256,42)
  return ctx.canvas
}
// 汚れ・漆喰・絵具の剥落に使う継ぎ目のないむら。R=大, G=中, B=細, A=粒。
export function grain(size=256){
  const out=new Uint8Array(size*size*4),r=rng(77)
  const layer=(cells,ch,oct)=>{
    const sum=new Float32Array(size*size);let amp=1,total=0
    for(let o=0;o<oct;o++,cells*=2,amp*=.55){
      const g=Float32Array.from({length:cells*cells},r),k=cells/size;total+=amp
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const a=Math.floor(x*k),b=Math.floor(y*k);let u=x*k-a,v=y*k-b;u=u*u*(3-2*u);v=v*v*(3-2*v)
        const at=(i,j)=>g[(i%cells)+cells*(j%cells)]
        sum[y*size+x]+=amp*((at(a,b)*(1-u)+at(a+1,b)*u)*(1-v)+(at(a,b+1)*(1-u)+at(a+1,b+1)*u)*v)
      }
    }
    for(let i=0;i<sum.length;i++)out[i*4+ch]=255*sum[i]/total
  }
  layer(4,0,4);layer(16,1,3);layer(48,2,2);layer(size,3,1)
  return out
}
