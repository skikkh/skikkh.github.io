// C11 前室、船体と映像の通路、岩窟の門。高さは館内の床から。単位m。
// 平面は2025年7月7日の写真2・4・5・9・10枚目の消失点と床の接点から逆算した。誤差は区画ごとに±0.3〜0.5m。
import * as T from './lib/three.module.min.js'
import {noise} from './hall-c11-parts.js'
import {areas} from './hall-c11-prints.js'

export const moon={x:.2,y:1.44,z:-4.8,r:1.42}
export const gate={x0:-.33,x1:1,top:2.27,z:-30.2,back:-31}
export const upper=3.06
const tilt=.588 // 織機の後ろの斜め壁の向き。
const black=0x18171c,steel=0x55535a,gold=0xb08a3c,wood=0x84503f

export function shell(k){
 // 塗り床は前室と通路でひと続き。船体の内側には張らない。
 k.poly([[-6.3,0,-.13],[6.26,0,-.13],[6.26,0,-12.6],[-6.3,0,-12.6]],1,0x9da0a6)
 k.poly([[-6.3,0,-12.6],[1.75,0,-12.6],[1.75,0,-31.02],[-6.3,0,-31.02]],1,0x9da0a6)
 k.poly([[-1.6,-.004,.1],[1.66,-.004,.1],[1.66,0,-.13],[-1.6,0,-.13]],9,0x77777a)
 // 正面の外側に敷かれた細い格子の踏み板。
 k.poly([[-1.6,-.126,.62],[1.66,-.126,.62],[1.66,-.005,.1],[-1.6,-.005,.1]],0,0x77787c)
 for(let i=0;i<13;i++){const z=.13+i*.038,y=-.005-(z-.1)*.233;k.box(-1.6,1.66,y,y+.006,z,z+.011,9,0x3f4044,'b')}
 const dark=0x37373f
 k.poly([[-6.3,0,-.13],[-6.3,0,-35.98],[-6.3,7.14,-35.98],[-6.3,7.14,-.13]],4,dark)
 k.poly([[6.255,0,-12.6],[6.255,0,-.13],[6.255,7.14,-.13],[6.255,7.14,-12.6]],4,dark)
 k.poly([[6.255,2.9,-35.98],[6.255,2.9,-12.6],[6.255,7.14,-12.6],[6.255,7.14,-35.98]],4,dark)
 k.poly([[-6.3,0,-35.975],[6.255,0,-35.975],[6.255,7.14,-35.975],[-6.3,7.14,-35.975]],4,0x4c4d48)
 // 正面の内側。開口部の寸法は既存の開口面と枠に合わせる。
 for(const [a,b,c,d] of [[-6.3,-1.62,0,7.14],[1.68,6.255,0,7.14],[-1.62,1.68,3.04,7.14]])k.poly([[a,c,-.128],[b,c,-.128],[b,d,-.128],[a,d,-.128]],4,dark)
 k.box(-1.62,1.68,2.96,3.05,-.128,-.02,9,0x302b30)
 for(const x of [-1.62,1.62])k.box(x,x+.06,0,3,-.13,-.02,9,0x26242a)
 k.box(1.7,6.255,0,.1,-.17,-.128,0,0x4e2a2c);k.box(6.215,6.255,0,.1,-12.5,-.13,0,0x4e2a2c)
 // 折板屋根の裏と鉄骨の小屋組。写真では3.6m前後ごとの組と斜材が見える。
 k.poly([[-6.3,7.13,-.13],[6.26,7.13,-.13],[6.26,7.13,-35.98],[-6.3,7.13,-35.98]],0,0x6f7078)
 for(let i=0;i<48;i++){const z=-.5-i*.75;if(z>-35.8)k.box(-6.3,6.26,7.07,7.125,z-.12,z+.12,0,0x5c5d66,'tew')}
 for(let i=0;i<10;i++){
  const z=-1.8-i*3.6
  for(const y of [5.98,6.88])k.box(-6.3,6.26,y,y+.11,z-.055,z+.055,0,black,'ew')
  for(let j=0;j<8;j++){
   const x=-6.2+j*1.555
   k.tube([x,6.03,z],[x+.777,6.93,z],.032,0,black,4);k.tube([x+.777,6.93,z],[x+1.555,6.03,z],.032,0,black,4)
  }
 }
 for(const x of [-4.7,-.3,4.2])k.box(x-.045,x+.045,6.1,6.2,-35.9,-.2,0,black,'ns')
 // 梁の下に張った黒布。折れ目で垂れ、隙間から屋根裏が見える。
 for(let i=0;i<6;i++){
  const z=-1.86-i*3.6
  for(const [a,b] of [[-4.4,-.42],[-.34,3.5]])k.grid(6,5,(u,v)=>{
   const s=Math.sin(u*Math.PI)*Math.sin(v*Math.PI)
   return [a+(b-a)*u,5.95-.20*s-.035*Math.sin(u*9+i),z-.10-3.3*v]
  },17,0x1b1a20)
 }
 ducts(k)
}
function ducts(k){
 const foil=0xb9bbc2
 for(const x of [4.55,5.0])k.path([[x,5.15,-1.1],[x+.12,5.2,-10.8],[x+.12,5.75,-11.5]],.17,16,foil,14)
 // 円形表示の上に見えた曲がり管と箱形の空調機。
 k.path([[-3.2,5.15,-7.0],[-3.95,5.3,-6.35],[-4.25,5.05,-5.6],[-4.95,5.3,-5.05],[-5.65,5.4,-3.7]],.155,16,foil,12)
 k.path([[-.2,5.5,-6.3],[.5,5.35,-5.8],[.55,5.4,-4.9]],.15,16,foil,12)
 k.box(-5.35,-4.4,5.0,5.38,-6.95,-6.15,9,0x82838b);for(const x of [-5.25,-4.5])k.tube([x,5.38,-6.55],[x,7,-6.55],.012,9,steel,4)
 // 岩窟上の空調機と管。
 k.box(.35,1.45,5.25,5.85,-32.8,-31.9,9,0x53555a);k.path([[.35,5.55,-32.35],[-.35,5.55,-32.35],[-.62,5.72,-32.3],[-.72,6.5,-32.2]],.17,16,foil,12)
 for(const y of [5.35,5.72])k.tube([1.45,y,-32.4],[3.6,y,-32.4],.16,16,foil,12)
 k.box(-3.4,3.2,5.3,5.35,-29.75,-29.7,9,0x76777a);for(let i=0;i<6;i++)k.tube([-3.2+i*1.25,5.35,-29.72],[-3.2+i*1.25,7,-29.72],.01,9,steel,4)
 for(const x of [-3.2,2.1]){k.tube([x,5.28,-29.72],[x+.04,5.1,-29.95],.045,9,0x2b2b2f,8);k.ring(x+.04,5.1,-29.97,-29.97,0,.04,6,[1.3,1.22,1],10)}
}
export function foyer(k){
 const marble=0xffffff
 // 円形表示のある白い石目調の壁。端の小口は写真で合板色。
 k.box(-3.12,-3,0,3.65,-5.2,-.13,2,marble,'bs');k.box(-3.125,-2.996,0,3.652,-5.215,-5.2,0,0xa98662,'b')
 k.box(-3.8,-3.7,0,4,-6.2,-4.6,2,marble,'b')
 k.ribbon([[-3.7,-6.15],[-2.2,-7.15]],.12,0,0,4,2,marble,'ot')
 k.poly([[-2.2,0,-7.15],[-2.27,0,-7.25],[-2.27,4,-7.25],[-2.2,4,-7.15]],0,0xb3aabf)
 k.box(-3.3,-.15,0,4.25,-8.25,-8,4,0x6b6876);k.box(-3.05,-2.95,0,5.4,-15,-8.25,4,0x37373f)
 // 円形表示。点の列で顔を組む。
 k.at(-3,1.87,-3.10,Math.PI/2,()=>{
  k.ring(0,0,0,.045,1.375,1.375,0,0xa9a4b0,72);k.ring(0,0,.045,.045,1.375,1.34,0,0x8f8a98,72);k.ring(0,0,.022,.022,0,1.345,6,[.085,.085,.110],72);face(k)
 })
 kiosk(k)
 celestial(k)
 loom(k);pottery(k);stampDesk(k)
 // 船体側の高所にある黒い丸形機器。用途は確認できない。
 k.at(6.25,3.7,-10.2,-Math.PI/2,()=>{k.ring(0,0,0,.12,.22,.22,9,black,24);k.ring(0,0,.12,.12,.22,.13,9,0x2a2a2e,24);k.ring(0,0,.05,.05,0,.14,0,0x0c0c0e,24)})
 for(const [x,z,a] of [[1.6,-2.3,.5],[-1.4,-7.2,-.4],[4.3,-6.4,.3]])k.at(x,5.55,z,a,()=>{k.box(-.17,.17,-.1,.12,-.2,.2,9,0x1d1d21);k.ring(0,0,.205,.205,0,.09,6,[.62,.58,1.25],14);k.tube([0,.12,0],[0,.5,0],.015,9,steel,5)})
}
function face(k){
 // 鼻筋・眉・頬の起伏を点列の上下のずれと明るさに置き換える。写真の一こまの複写ではない。
 const gauss=(x,y,a,b,c,d)=>Math.exp(-(((x-a)/c)**2)-((y-b)/d)**2)
 const relief=(x,y)=>.8*gauss(x,y,0,.10,.085,.30)+.55*gauss(x,y,0,-.15,.15,.08)+.42*gauss(x,y,.30,.45,.22,.06)+.42*gauss(x,y,-.30,.45,.22,.06)+.34*gauss(x,y,.38,.04,.15,.22)+.34*gauss(x,y,-.38,.04,.15,.22)+.32*gauss(x,y,0,-.42,.2,.055)+.32*gauss(x,y,0,-.70,.15,.10)-.4*gauss(x,y,.31,.32,.14,.07)-.4*gauss(x,y,-.31,.32,.14,.07)
 const half=y=>y>.72?.60-3.2*(y-.72)**1.7:y>.1?.60:.60*Math.sqrt(Math.max(0,1-(Math.abs(y-.1)/.97)**1.4))
 const dot=(x,y,s,c)=>k.poly([[x-s,y-s*.62,.027],[x+s,y-s*.62,.027],[x+s,y+s*.62,.027],[x-s,y+s*.62,.027]],6,c)
 for(let j=0;j<54;j++){
  const y=-.885+j*.0325,w=half(y);if(w<.02)continue
  for(let i=0;i<=40;i++){
   const x=-.6+i*.03;if(Math.abs(x)>w)continue
   const eye=((Math.abs(x)-.31)/.115)**2+((y-.317)/.042)**2,mouth=(x/.19)**2+((y+.42)/.020)**2
   if(eye<1||mouth<1)continue
   if(y>.84-.035*Math.exp(-((x/.10)**2)))continue
   const h=relief(x,y),dx=relief(x+.02,y)-h,dy=relief(x,y+.02)-h
   let b=.60+.10*h+1.9*Math.max(0,-dy)+2.1*Math.abs(dx)
   if(eye<2.3||mouth<5)b+=.28
   if(Math.abs(x)>w-.04)b+=.42
   const third=Math.abs(Math.hypot(x,y-.60)-.085)<.017||Math.hypot(x,y-.60)<.02?.30:0
   b=Math.max(.3,Math.min(1.35,b+third))
   dot(x,y+.10*h-.04*(x/.6)**2,.0112+.0030*Math.min(1,b),[.10*b+.50*Math.max(0,b-.85),.13*b+.55*Math.max(0,b-.80),.28+.82*b])
  }
 }
 for(const [r,n] of [[1.285,150],[1.225,144],[1.15,132]])for(let i=0;i<n;i++){
  if(noise(i*.37,r*9)<-.12)continue
  const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),w=.015,h=.007,b=.35+.4*(noise(i*.21,r*5)+1)/2
  k.poly([[-w,-h],[w,-h],[w,h],[-w,h]].map(([p,q])=>[r*c-p*s-q*c,r*s+p*c-q*s,.027]),6,[.03*b,.42*b,1.0*b])
 }
}
function kiosk(k){
 k.at(-1.72,0,-3.5,Math.PI/2,()=>{
  k.box(-.17,.17,0,.018,-.13,.13,0,0xd9d5df);k.box(-.085,.085,.018,.76,-.045,.045,0,0xe0dce6)
  k.at(0,.70,.02,0,()=>{
   const a=1.0,c=Math.cos(a),s=Math.sin(a),p=(x,y,z)=>[x,y*c+z*s,-y*s+z*c]
   for(const [x0,x1,y0,y1,z0,z1,q] of [[-.115,.115,-.035,.325,-.018,.024,0xd3cede]]){
    const v=[p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),p(x0,y0,z0),p(x1,y0,z0),p(x1,y1,z0),p(x0,y1,z0)]
    for(const f of [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]])k.poly(f.map(i=>v[i]),0,q)
   }
  })
  k.tube([0,.67,.06],[.01,.60,.085],.007,0,0x222226,5);k.tube([.01,.60,.085],[.03,.67,.05],.007,0,0x222226,5)
 })
}
// 端末・掲示・織物などの印刷面。照明の受け方だけが違うため、形状を分けて返す。
export function foyerPrints(k,ink){
 k.at(-1.70,.70,-3.5,Math.PI/2,()=>{
  const a=1.0,c=Math.cos(a),s=Math.sin(a),p=(x,y,z)=>[x,y*c+z*s,-y*s+z*c]
  k.print([p(-.101,-.010,.026),p(.101,-.010,.026),p(.101,.313,.026),p(-.101,.313,.026)],areas.tablet,[2,2,2])
 })
 k.at(1.92,1.0,-4.25,0,()=>k.card(0,-.19,.016,.275,.395,areas.qunai,0xffffff,.22))
 k.at(-2.48,.008,-5.94,tilt,()=>k.print([[-.86,0,.58],[.86,0,.58],[.86,0,-.58],[-.86,0,-.58]],areas.kilim,0xffffff))
 k.at(-2.76,0,-6.36,tilt,()=>{
  k.card(-.02,.66,.03,.44,.30,areas.horse,0xffffff);k.card(-.03,1.13,.075,.60,.34,areas.horse,0xffffff,.04)
  k.card(-.66,.03,-.10,.52,.42,areas.horse,0xb9b2c4,.2)
 })
 k.at(-1.66,0,-7.05,-.30,()=>k.card(0,.64,.045,.50,.42,areas.horse,0xffffff,.16))
 k.at(4.86,.008,-11,-1.03,()=>k.print([[-.98,0,.68],[.98,0,.68],[.98,0,-.68],[-.98,0,-.68]],areas.carpet,0xffffff))
 k.at(3.05,.80,-.62,Math.PI,()=>k.card(-.14,.005,-.026,.36,.49,areas.stamp,[1.72,1.72,1.72]))
 // 船体の題字。正面と通路側の二か所に見える。
 ink.card(3.15,2.86,-12.462,1.75,.52,areas.ship,[.60,.50,.26])
 ink.at(1.262,2.86,-15.1,-Math.PI/2,()=>ink.card(0,0,0,1.55,.46,areas.ship,[.60,.50,.26]))
}
function celestial(k){
 const {x,y,z,r}=moon
 // 正面写真の両端と内側の輪郭から、外半径1に対し内半径0.825・中心のずれ0.29。
 const axis=116*Math.PI/180,shift=.29*r,inner=.825*r,half=Math.acos((r*r+shift*shift-inner*inner)/(2*r*shift))
 const cx=Math.cos(axis)*shift,cy=Math.sin(axis)*shift,cut=.045,shape=new T.Shape()
 shape.absarc(0,0,r,axis+half+cut,axis-half-cut+Math.PI*2,false)
 const tip=a=>[Math.cos(a)*r,Math.sin(a)*r]
 const [ax,ay]=tip(axis-half),[bx,by]=tip(axis+half)
 const from=Math.atan2(ay-cy,ax-cx),to=Math.atan2(by-cy,bx-cx)
 shape.absarc(cx,cy,inner,from-.05,to+.05,true)
 shape.closePath()
 k.geo(new T.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:true,bevelThickness:.03,bevelSize:.02,bevelSegments:2,curveSegments:72}),new T.Matrix4().makeTranslation(x,y+.02,z-.12),8,0xffffff)
 k.ball(x-.23,y+.415,z,.945,.945,.945,7,0xffffff,56,36)
 k.tube([x-.23,2.79,z],[x-.23,7.05,z],.014,0,0x141318,6);k.tube([ax+x,ay+y,z],[ax+x,7.05,z],.004,9,0x9a9aa0,5)
 k.box(x+.12,x+.62,.0,.05,z-.42,z-.36,9,black);k.box(x+.14,x+.60,.05,.056,z-.415,z-.365,6,[1.5,1.32,.35]);k.path([[x+.62,.03,z-.39],[x+.78,.02,z-.32],[x+.7,.08,z-.2]],.008,0,0xc9b06a,5)
 stand(k,1.92,-4.25)
}
function stand(k,x,z){
 k.lathe([[0,.022],[.16,.018],[.165,0]],9,black,24,x,0,z);k.tube([x,0,z],[x,.92,z],.013,9,black,8)
 k.at(x,1,z,0,()=>{
  const a=.22,s=Math.sin(a),c=Math.cos(a)
  for(const [u0,u1,v0,v1] of [[-.165,-.138,-.22,.235],[.138,.165,-.22,.235],[-.14,.14,-.22,-.19],[-.14,.14,.205,.235]]){
   const p=(u,v,w)=>[u,-.19+(v+.19)*c+w*s,-(v+.19)*s+w*c],q=[p(u0,v0,.022),p(u1,v0,.022),p(u1,v1,.022),p(u0,v1,.022)]
   k.poly(q,9,black);k.poly([p(u0,v0,0),p(u0,v0,.022),p(u0,v1,.022),p(u0,v1,0)],9,black);k.poly([p(u1,v0,.022),p(u1,v0,0),p(u1,v1,0),p(u1,v1,.022)],9,black)
  }
  const p=(u,v)=>[u,-.19+(v+.19)*c-.004*s,-(v+.19)*s-.004*c];k.poly([p(.16,-.22),p(-.16,-.22),p(-.16,.235),p(.16,.235)],9,black)
 })
}
function lampPost(k,x,z,h,heads){
 k.lathe([[0,.03],[.14,.026],[.145,0]],9,black,22,x,0,z);k.tube([x,0,z],[x,h,z],.011,9,black,8)
 for(const [y,a,on] of heads)k.at(x,y,z,a,()=>{
  k.tube([0,0,0],[.09,.02,0],.009,9,black,6);k.tube([.07,.05,0],[.21,-.06,0],.032,9,black,14,.075)
  k.ball(.20,-.052,0,on?.055:.04,on?.055:.04,on?.055:.04,6,on?[2.4,2.3,2.0]:[.1,.1,.12],10,6)
 })
}
function loom(k){
 const iron=0x8d857c
 k.at(-2.76,0,-6.36,tilt,()=>{
  for(const x of [-.34,.34]){k.box(x-.022,x+.022,0,1.86,-.03,.03,0,x<0?0x9d8b63:iron);k.box(x-.035,x+.035,.62,.67,-.05,.08,9,iron);k.box(x-.035,x+.035,1.02,1.06,-.05,.08,9,iron)}
  for(const y of [.60,1.55])k.tube([-.42,y,0],[.44,y,0],.024,9,iron,10)
  k.box(-.42,.42,1.90,1.945,-.03,.03,9,0xa7a29c);for(let i=0;i<14;i++)k.tube([-.40+i*.061,1.93,.03],[-.40+i*.061,1.96,.10],.005,9,0xa7a29c,4)
  // 経糸は一本ずつ独立した細い帯。
  for(let i=0;i<34;i++){const x=-.27+i*.0164;k.box(x,x+.007,.95,1.56,-.004,.004,17,0xe8dfce,'tb')}
  const yarn=[0xe6e1df,0x241d2e,0xd48f74,0x8b1f36,0x5a2346,0x3d2233,0xe3dcd8,0xd97b78,0xb03850,0xb51f33,0xd7664f]
  yarn.forEach((c,i)=>{
   const x=-.37+i*.074
   for(let j=0;j<5;j++){const a=j*1.257,dx=Math.cos(a)*.012,dz=Math.sin(a)*.012;k.path([[x+dx*.3,1.93,.05+dz*.3],[x+dx*1.5,1.80,.05+dz*1.5],[x+dx*.55,1.68,.05+dz*.6],[x+dx*1.7,1.55,.05+dz*1.7],[x+dx*1.1,1.43-.02*(i%3),.05+dz]],.0085,17,c,4)}
  })
  k.tube([.36,1.05,.02],[.52,1.03,.02],.017,9,iron,8);k.tube([.52,1.03,.02],[.52,.90,.05],.012,9,iron,6);k.box(.33,.49,.66,.685,.0,.06,9,0x5d5650)
  // 織り手の腰掛け。鉄枠の上に緑灰色の厚い座面。
  k.box(-.33,.33,.40,.52,.42,.72,17,0x5d615a);k.box(-.31,.31,.375,.40,.44,.70,9,iron);k.tube([0,.03,.80],[0,.43,.80],.034,9,iron,12)
  for(const x of [-.36,.36])k.box(x-.02,x+.02,.015,.05,.20,.98,9,iron);for(const z of [.22,.70,.96])k.box(-.36,.36,.015,.05,z-.02,z+.02,9,iron);for(const x of [-.3,.3])k.tube([x,.04,.60],[x,.38,.58],.016,9,iron,6)
  k.box(-.92,-.40,.02,.46,-.16,-.135,0,0x8a4b2c)
  frame(k,-.03,1.12,.055,.64,.38,.018,0x3a2320)
 })
 // 手元灯と、三灯のスタンド。
 k.at(-2.99,0,-5.95,tilt,()=>{k.lathe([[0,.025],[.09,.02],[.095,0]],9,black,18);k.path([[0,0,0],[0,.70,0],[.03,.90,0],[.12,1.05,0],[.28,1.13,0],[.50,1.15,0]],.009,9,black,6);k.box(.32,.56,1.135,1.15,-.02,.02,9,black);k.box(.33,.55,1.13,1.135,-.015,.015,6,[2.2,1.85,1.25])})
 lampPost(k,-2.12,-6.35,1.62,[[1.52,2.6,0],[1.30,-.2,1],[1.08,2.9,0]])
 easel(k,-1.66,-7.05,-.30)
}
function frame(k,x,y,z,w,h,t,c){k.box(x-w/2,x+w/2,y,y+t,z,z+.03,9,c);k.box(x-w/2,x+w/2,y+h-t,y+h,z,z+.03,9,c);for(const s of [-1,1])k.box(x+s*(w/2-t/2)-t/2,x+s*(w/2-t/2)+t/2,y,y+h,z,z+.03,9,c)}
function easel(k,x,z,a){
 const c=0xb98a62
 k.at(x,0,z,a,()=>{
  for(const s of [-1,1])k.tube([s*.27,0,.10],[s*.17,.62,.04],.018,0,c,6);k.tube([0,0,-.36],[0,1.24,-.10],.016,0,c,6);k.box(-.30,.30,.56,.61,.02,.10,0,c);k.box(-.05,.05,1.14,1.28,-.10,-.04,0,c)
  const t=.16,s=Math.sin(t),q=Math.cos(t),p=(u,v,w)=>[u,.60+v*q+w*s,.02-v*s+w*q]
  for(const [u0,u1,v0,v1] of [[-.33,-.27,0,.52],[.27,.33,0,.52],[-.33,.33,0,.05],[-.33,.33,.47,.52]]){k.poly([p(u0,v0,.045),p(u1,v0,.045),p(u1,v1,.045),p(u0,v1,.045)],9,0x3d2220);k.poly([p(u0,v0,0),p(u0,v0,.045),p(u0,v1,.045),p(u0,v1,0)],9,0x55302a);k.poly([p(u1,v0,.045),p(u1,v0,0),p(u1,v1,0),p(u1,v1,.045)],9,0x55302a);k.poly([p(u0,v1,.045),p(u1,v1,.045),p(u1,v1,0),p(u0,v1,0)],9,0x55302a)}
  k.poly([p(-.28,.04,.016),p(.28,.04,.016),p(.28,.48,.016),p(-.28,.48,.016)],0,0xd8d2ca)
 })
}
export const vase=(k,x,y,z,s,c,kind=15)=>k.lathe([[.022,0],[.03,.012],[.055,.045],[.062,.085],[.045,.125],[.018,.15],[.015,.185],[.028,.205],[.020,.206],[0,.19]].map(([r,h])=>[r*s,h*s]),kind,c,14,x,y,z)
export const pomegranate=(k,x,y,z,s,c)=>k.lathe([[.018,0],[.052,.02],[.066,.055],[.052,.092],[.022,.108],[.020,.122],[.034,.142],[.018,.138],[0,.112]].map(([r,h])=>[r*s,h*s]),15,c,14,x,y,z)
export function rack(k,w,d,h,levels,ladder=true){
 // 黒い鉄枠と木目の棚板。
 const c=0x24221f
 for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])k.box(x-.012,x+.012,0,h,z-.012,z+.012,9,c)
 for(const y of levels)k.box(-w/2+.012,w/2-.012,y-.022,y,-d/2,d/2,10,0x6b4a33)
 if(ladder)for(const x of [-w/2,w/2])for(let y=.12;y<h-.02;y+=.17)k.box(x-.004,x+.004,y,y+.008,-d/2,d/2,9,c,'ns')
}
function pottery(k){
 // ろくろ。汚れた黒い覆いの台、赤い本体、白い受け皿。
 k.at(4.78,0,-10.95,-1.03,()=>{
  k.box(-.40,.40,.02,.44,-.26,.26,17,0x1e1b21);k.grid(18,5,(u,v)=>{const a=u*6.283,r=.30+.17*v+.03*Math.sin(a*5)*v;return [Math.cos(a)*r*1.12,.448-.40*v,Math.sin(a)*r*.80]},17,0x211d25,{wrap:true})
  k.box(-.21,.23,.45,.72,-.17,.17,9,0xc9202a);k.lathe([[0,.735],[.24,.735],[.25,.72],[.28,.80],[.265,.80],[.24,.745]],9,0xc9b4b8,24,0,0,0);k.lathe([[0,.79],[.13,.79],[.135,.775],[.05,.77]],9,0xb9a9ac,22,.05,0,0);k.lathe([[0,.80],[.07,.80],[.085,.86],[.075,.86],[.06,.81]],0,0xc98a80,18,-.15,0,.04)
  k.ball(-.33,.50,.10,.075,.06,.07,5,0x77696a,10,6,(a,b,c)=>1+.2*noise(a*3,b*3,c*3));k.ball(-.24,.49,.17,.06,.05,.055,5,0x9a7266,10,6,(a,b,c)=>1+.2*noise(a*3+2,b*3,c*3));k.tube([.31,.45,.08],[.31,.62,.08],.03,9,0x9fb0ba,10)
 })
 k.at(5.56,0,-11.82,-.85,()=>{
  rack(k,.84,.34,1.95,[.18,.58,.98,1.38,1.80])
  const red=0xb4302c,blue=0x5478b4,sand=0xc3a184
  for(const [x,y,s,c] of [[-.26,1.38,1,0xa24a42],[.02,1.38,1.06,0xefe6e2],[.2,1.38,1,0x9d4a45],[-.26,.58,1.06,sand],[.12,.58,1,0x9b4240],[.24,.58,.9,blue]])vase(k,x,y,.02,s,c)
  for(const [x,y,c] of [[-.28,.98,0xd2512a],[.27,.98,red]])pomegranate(k,x,y,.02,1,c)
  k.at(.02,1.0,-.03,0,()=>k.ring(0,.115,0,.015,.115,.03,15,0xffffff,24));vase(k,.13,.98,.05,.85,0x94402f,0)
  for(const x of [-.17,.15]){k.box(x-.075,x+.075,1.80,1.95,-.02,0,10,0x8a5636);k.box(x-.05,x+.05,1.825,1.925,0,.003,0,x<0?0xe3e3e6:0x4f79b8)}
 })
 k.at(5.72,0,-9.45,-Math.PI/2,()=>{
  rack(k,.84,.40,.94,[.12,.52,.94],false);for(const y of [.30,.74])for(const z of [-.2,.2])k.box(-.42,.42,y,y+.018,z-.006,z+.006,9,0x5d5a55)
  for(const x of [-.05,.09])cat(k,x,.94,.02,.92,0xe8e6e8,.5);pomegranate(k,.26,.94,.04,.95,0xb4302c)
 })
 lampPost(k,5.68,-10.4,1.72,[[1.56,1.9,0],[1.34,2.7,1],[1.52,-1.6,0]])
 k.path([[5.68,.02,-10.4],[5.3,.015,-10.55],[5.2,.02,-10.75]],.007,0,0x222226,5);k.box(5.02,5.32,.01,.04,-10.86,-10.8,0,0xe1dfe3)
}
export function cat(k,x,y,z,s,c,a=0){
 k.at(x,y,z,a,()=>{
  k.lathe([[.040,0],[.052,.02],[.046,.07],[.030,.115],[0,.13]].map(([r,h])=>[r*s,h*s]),15,c,12)
  k.ball(0,.142*s,.012*s,.032*s,.028*s,.030*s,15,c,10,7)
  for(const u of [-1,1]){k.tube([u*.018*s,.160*s,.01*s],[u*.022*s,.190*s,.01*s],.011*s,15,c,5,.001);k.ball(u*.012*s,.146*s,.040*s,.005*s,.006*s,.003*s,0,0x1b1a20,6,4)}
  k.path([[.03*s,.01*s,-.03*s],[.065*s,.03*s,-.01*s],[.05*s,.06*s,.01*s]],.008*s,15,c,5)
 })
}
function stampDesk(k){
 // 出入口付近の印台。左右の別は写真から決められず、通行を妨げない右側へ置く。
 k.at(3.05,0,-.62,Math.PI,()=>{
  k.box(-.52,.52,.0,.79,-.24,.24,17,0x1d1a20);k.box(-.54,.54,.785,.80,-.26,.26,17,0x74252c)
  k.box(-.33,.05,.80,1.31,-.05,-.03,9,0x2b56b4);k.at(.24,.80,.04,0,()=>{k.box(-.075,.075,0,.06,-.075,.075,9,0xc8161d);k.lathe([[.052,.06],[.045,.10],[.052,.15],[.070,.185],[.066,.195],[0,.196]],9,0xd01a20,20);k.ball(0,.205,0,.064,.062,.064,9,0xd9cdd6,18,10);k.ring(0,.212,.0655,.0655,0,.028,0,0xe6d8dc,16)})
  k.box(.08,.36,.80,.806,.10,.24,0,0xdad7e2)
 })
}
export function ship(k){
 // 船体は前室の右壁から始まり、角を丸めて映像の向かいへ続く。
 const line=[[6.255,-12.5],[1.8,-12.5],[1.55,-12.57],[1.37,-12.75],[1.3,-13],[1.3,-18]],far=[[1.72,-18],[1.72,-30.45]]
 k.ribbon(line,0,0,0,3.4,3,wood,'o');k.ribbon(far,0,0,0,3.4,3,wood,'o')
 k.poly([[1.3,0,-18],[1.72,0,-18],[1.72,3.4,-18],[1.3,3.4,-18]],3,wood)
 for(const p of [line,far]){k.ribbon(p,-.12,.075,3.38,3.52,0,0xded8de);k.ribbon(p,0,.055,0,.105,0,0xc9c4cc)}
 for(let i=0;i<3;i++){const x=2.55+i*1.35;k.box(x,x+.05,.1,3.38,-12.5,-12.475,3,0x3d201f)}
 for(const z of [-13.7,-15.35,-17])k.box(1.272,1.3,.1,3.38,z-.025,z+.025,3,0x3d201f)
 for(let i=0;i<8;i++){const z=-19.35-i*1.45;k.box(1.692,1.72,.1,3.38,z-.025,z+.025,3,0x3d201f)}
 // 砲門の帯。黒い板と白い砲門を交互に並べる。
 k.at(6.12,1.95,-12.5,0,()=>ports(k,[-.86,-1.48,-2.34,-2.96,-3.82,-4.44],'pgpgpg'))
 k.at(1.3,1.95,-17.94,-Math.PI/2,()=>ports(k,[.62,1.48,2.10,2.96,3.58,4.44],'gpgpgp'))
 // 舷側の張出しと索。滑車の組は約1mおき。
 k.box(1.16,1.72,2.70,2.81,-27.6,-19.5,0,0xd9d3dc)
 for(let i=0;i<8;i++){
  const z=-20.1-i*1.02
  for(let j=0;j<3;j++){
   const a=z+(j-1)*.17
   k.tube([1.26,2.81,a],[1.27,3.0,a],.008,17,0xd8d2ce,5);k.at(1.27,3.04,a,Math.PI/2,()=>{for(const y of [0,.21]){k.ring(0,y,-.03,-.03,0,.052,0,0xd8cfd0,14);k.ring(0,y,.03,.03,0,.052,0,0xd8cfd0,14);k.ring(0,y,-.03,.03,.052,.052,0,0xb9aeb2,14)}for(const x of [-.02,0,.02])k.tube([x,.0,.0],[x,.21,0],.005,17,0xe2dbd6,4)})
   k.tube([1.27,3.30,a],[1.95,6.4,z+(j-1)*.04],.009,17,0xcfc8c6,5)
  }
 }
 for(const z of [-19.25,-21.2])bench(k,1.24,z)
 const bar=(x,z,a)=>k.at(x,0,z,a,()=>{k.box(-.50,.50,.045,.12,-.045,.045,9,0x17171b);for(let i=0;i<14;i++)k.ball(-.455+i*.07,.122,.012,.031,.020,.031,6,[1.0,1.45,2.5],8,5);for(const s of [-.36,.36])k.box(s-.012,s+.012,0,.07,-.07,.07,9,0x17171b)})
 for(const x of [4.35,2.3])bar(x,-12.27,0)
 for(const z of [-14.2,-16.9])bar(1.13,z,Math.PI/2)
 for(let i=0;i<6;i++)bar(1.55,-18.45-i*2.2,Math.PI/2)
 // 上階の甲板と、船の輪郭に沿う明るい吊天井。上階は下から見える範囲だけ。
 k.poly([[1.3,3.4,-12.5],[6.255,3.4,-12.5],[6.255,3.4,-35.97],[1.3,3.4,-35.97]],0,0x2b2624)
 const s=new T.Shape(),x0=1.5,x1=6.2,r=1.9
 s.moveTo(x0,21.4);s.lineTo(x0,11.8+r);s.absarc(x0+r,11.8+r,r,Math.PI,Math.PI*1.5,false);s.absarc(x1-r,11.8+r,r,Math.PI*1.5,Math.PI*2,false);s.lineTo(x1,21.4);s.closePath()
 k.geo(new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false,curveSegments:20}),new T.Matrix4().set(1,0,0,0, 0,0,1,4.98, 0,-1,0,0, 0,0,0,1),0,0xf1e7c8)
 for(let i=0;i<12;i++)k.ball(2.4+(i%3)*1.35,4.976,-13.4-Math.floor(i/3)*2.1,.045,.012,.045,6,[1.7,1.55,1.15],10,4)
}
function ports(k,edges,kinds){
 let a=0
 const [lo,hi]=[Math.min(0,...edges),Math.max(0,...edges)]
 for(const y of [0,.69])k.box(lo,hi,y,y+.045,0,.175,9,gold)
 k.box(lo,hi,.045,.69,0,.012,0,0x141217,'tbns');for(const x of [lo,hi])k.box(x-.018,x+.018,0,.735,0,.17,9,gold)
 edges.forEach((b,i)=>{
  const l=Math.min(a,b),r=Math.max(a,b);a=b
  k.box(l-.014,l+.014,.03,.70,0,.168,9,gold)
  if(kinds[i]==='p'){
   k.box(l+.014,r-.014,.045,.69,.10,.145,0,0x1a1719,'tb')
   for(const [u0,u1,v0,v1] of [[l+.09,r-.09,.12,.142],[l+.09,r-.09,.593,.615],[l+.09,l+.112,.12,.615],[r-.112,r-.09,.12,.615]])k.box(u0,u1,v0,v1,.145,.160,9,gold)
  }else{
   const c=(l+r)/2,y=.368
   k.poly([[l+.014,.045,.02],[r-.014,.045,.02],[r-.014,.69,.02],[l+.014,.69,.02]],0,0xe5e1e8)
   for(const x of [l+.014,r-.014])k.poly([[x,.045,.0],[x,.045,.16],[x,.69,.16],[x,.69,0]],0,0x1b171b)
   k.ring(c,y,.022,.055,.232,.232,9,0x1c1a1e,32);k.ring(c,y,.055,.055,.232,.170,9,0x1c1a1e,32);k.ring(c,y,.055,.03,.170,.158,0,0xd9d4da,32)
   k.ring(c,y,.022,.135,.128,.122,9,0x7c4f3a,28);k.ring(c,y,.135,.135,.122,.085,9,0xa67a55,28);k.ring(c,y,.135,.02,.085,.078,0,0x241815,24);k.ring(c,y,.021,.021,0,.08,0,0x070608,24)
  }
 })
}
function bench(k,x,z){k.box(x-.19,x+.19,.36,.43,z-.62,z+.62,10,0x8d4c33);for(const s of [-.5,.5])k.box(x-.17,x+.17,0,.36,z+s-.05,z+s+.05,10,0x70382a)}

export function theatre(k){
 // 映像面は床からほぼ立ち上がる一枚。外枠の上端だけが大きな丸み。
 k.poly([[-3,.02,-24.1],[-3,.02,-15.1],[-3,5.2,-15.1],[-3,5.2,-24.1]],13,0xffffff)
 k.box(-3.34,-3.02,0,5.2,-24.1,-15,4,0x232228,'be')
 const arc=Array.from({length:9},(_,i)=>{const a=i*Math.PI/16;return [5.0+.42*Math.sin(a),-24.0-.42*Math.cos(a)]})
 const edge=[[0,-24.42],...arc,[5.42,-15]]
 k.grid(edge.length-1,1,(u,v,i,j)=>[j?-3.34:-2.93,edge[i][0],edge[i][1]],4,0x35272a)
 for(let i=1;i<edge.length;i++){const [a,b]=edge[i-1],[c,d]=edge[i],g=(y,z)=>[Math.min(5.2,y),Math.max(-24.1,z)],p=g(a,b),q=g(c,d);k.poly([[-2.93,p[0],p[1]],[-2.93,a,b],[-2.93,c,d],[-2.93,q[0],q[1]]],4,0x2d2124);k.poly([[-3,p[0],p[1]],[-2.93,p[0],p[1]],[-2.93,q[0],q[1]],[-3,q[0],q[1]]],4,0x1b1719)}
 k.box(-3.34,-2.95,0,5.42,-15.1,-14.95,4,0x232228)
}
export function theatrePrints(ink){
 // 赤い場面の題字と記号。原寸の見え方から、床1.0〜1.6m・1.9〜2.5mに二行。
 ink.at(-2.985,0,-19.6,Math.PI/2,()=>{ink.card(-.05,3.13,0,3.3,1.92,areas.logo,[2.02,2.0,2.0]);ink.card(-.3,.63,0,3.5,1.49,areas.title,[2.02,2.0,2.0])})
}

// 岩壁の前面。門の縁と同じ節点を使うので、内側の坑道との間に隙間ができない。
const lobes=[[-2.45,.72,4.0,.62],[-1.35,.62,3.65,.42],[-.62,.46,3.55,.34],[.36,.78,3.55,.40],[1.42,.52,3.95,.34]]
function face0(x,y){
 let d=0
 for(const [c,w,h,b] of lobes){
  const t=Math.max(0,1-y/h),r=w*(.42+.58*Math.pow(t,.75)),q=(x-c-.06*Math.sin(y*2+c))/r
  if(Math.abs(q)<1)d=Math.max(d,b*(.35+.65*t)*Math.sqrt(1-q*q))
 }
 const inGate=Math.min(1,Math.max(0,Math.max(gate.x0-x,x-gate.x1,y-gate.top)/.34))
 d+=.11*noise(x*1.7,y*.9,3)+.055*noise(x*5.1,y*2.3,7)+.022*noise(x*13,y*5,1)
 d*=.18+.82*inGate
 d*=Math.min(1,Math.max(0,(1.72-x)/.22)+.12)
 return gate.z+Math.max(-.05,d)
}
const crest=x=>3.12+.62*Math.abs(Math.sin(x*2.7+.5))**.7+.20*noise(x*4,1)+(x>1.15?.42*Math.min(1,(x-1.15)*3):0)
export function rocks(k){
 const sand=0xc9a07a,xs=[],ys=[]
 for(let i=0;i<=30;i++)xs.push(-3.05+i*(gate.x0+3.05)/30)
 for(let i=1;i<=14;i++)xs.push(gate.x0+i*(gate.x1-gate.x0)/14)
 for(let i=1;i<=9;i++)xs.push(gate.x1+i*(1.72-gate.x1)/9)
 for(let j=0;j<=24;j++)ys.push(j*gate.top/24)
 const upperRows=17
 const y=(i,j)=>j<=24?ys[j]:gate.top+(crest(xs[i])-gate.top)*(j-24)/upperRows
 k.grid(xs.length-1,24+upperRows,(u,v,i,j)=>[xs[i],y(i,j),face0(xs[i],y(i,j))],5,(u,v,p)=>{
  const t=(.90+.12*noise(p[0]*2.1,p[1]*1.3,4))*(.60+.46*Math.min(1,Math.max(0,(p[2]-gate.z)/.36)));return [.76*t,.625*t,.49*t]
 },{skip:(i,j)=>i>=30&&i<44&&j<24})
 // 上端は上階の床まで奥へ続ける。
 k.grid(xs.length-1,3,(u,v,i,j)=>{const h=crest(xs[i]);return [xs[i],h-(h-3.0)*Math.max(0,j-1)/2,face0(xs[i],h)-j*.30]},5,sand)
 // 門の側面と天井。奥へ向かってわずかに不ぞろい。
 const jag=(a,b)=>.045*noise(a*3.1,b*3.7,9)
 for(const [s,i] of [[-1,30],[1,44]])k.grid(5,24,(u,v,a,j)=>{const z=face0(xs[i],ys[j]);return [xs[i]+(a?s*Math.abs(jag(ys[j]*2,a)):0),ys[j],z+(gate.back-z)*u]},5,0xa88a68)
 k.grid(5,14,(u,v,a,j)=>{const x=xs[30+j],z=face0(x,gate.top);return [x,gate.top+(a?Math.abs(jag(x*4,a)):0),z+(gate.back-z)*u]},5,0x9c8060)
 // 鳩小屋と住居の小窓。写真に見える位置を中心に、岩面へ沈む暗い開口として配置。
 for(const [x,h,w,q] of [[-2.55,2.05,.10,.09],[-2.1,2.75,.09,.06],[-2.0,1.62,.07,.09],[-1.55,2.62,.08,.06],[-1.32,2.15,.06,.09],[-1.12,2.85,.10,.05],[-.92,2.42,.06,.08],[-.75,1.92,.10,.05],[-.62,2.95,.11,.05],[-.45,2.58,.05,.05],[.02,2.62,.10,.05],[.30,2.66,.05,.08],[.62,2.55,.13,.09],[.95,2.92,.06,.05],[1.28,2.35,.12,.16],[1.42,2.86,.08,.14],[1.50,3.30,.05,.08],[1.25,3.42,.22,.15],[1.18,3.12,.05,.08],[1.55,2.02,.10,.08],[-2.72,1.35,.09,.08]]){
  const z=face0(x,h);k.box(x-w/2,x+w/2,h-q/2,h+q/2,z-.05,z+.018,5,0x2e231d);k.box(x-w/2-.018,x+w/2+.018,h+q/2,h+q/2+.02,z-.03,z+.03,5,0x9f7d5e)
 }
 const cap=(x,h,z,a,b,c,s=0)=>k.ball(x,h,z,a,b,c,5,0xb98a63,26,14,(p,q,r)=>1+.15*noise(p*2.2+s,q*5,r*2.2)+.07*noise(p*7,q*13+s,r*7))
 const hoodoo=(x,z,y0,h,r,c,s)=>k.grid(18,14,(u,v)=>{const a=u*6.283,t=r*(1-.62*Math.pow(v,.85))*Math.sqrt(1-Math.pow(v,7))*(1+.13*noise(Math.cos(a)*1.6+s,v*2.4,Math.sin(a)*1.6)+.05*noise(Math.cos(a)*6,v*5,Math.sin(a)*6+s));return [Math.max(-6.27,x+Math.cos(a)*t),y0+h*v,z+Math.sin(a)*t]},5,c,{wrap:true})
 // 傘のような載り石。左の大岩、門上、奥で白く照らされた一本の順。
 cap(-1.98,3.98,-29.88,.92,.40,.66,1);cap(.42,3.42,-29.90,.60,.21,.44,2);cap(-.62,3.68,-30.02,.26,.11,.22,3)
 hoodoo(.62,-30.45,3.2,1.10,.42,0xc79d77,4);cap(.62,4.36,-30.45,.25,.13,.22,5);hoodoo(1.46,-30.45,3.4,.92,.34,0xa98a74,6);cap(1.46,4.40,-30.45,.19,.14,.18,7)
 hoodoo(-1.85,-33.7,upper,2.15,.62,0xe4dcc0,8);cap(-1.85,5.30,-33.7,.33,.20,.31,9);hoodoo(-2.55,-33.9,upper,1.45,.52,0xe4dcc0,10)
 // 階段の左の縦長の岩と、右下で段の側面へかぶる岩。
 for(const [x,z,h,r,s] of [[-5.75,-27.4,3.7,.72,11],[-5.35,-28.5,3.35,.60,12],[-6.0,-29.4,3.6,.62,13],[-5.4,-30.3,3.0,.52,14],[-5.75,-26.6,2.2,.50,15]])hoodoo(x,z,0,h,r,0xb38a66,s)
 cap(-5.55,3.62,-27.3,.56,.42,.52,16);cap(-5.45,3.32,-28.5,.42,.26,.42,17)
 for(const [x,z,h,r,s] of [[-2.75,-29.55,2.3,.66,18],[-2.35,-29.15,1.15,.62,19],[-1.45,-29.55,.85,.52,20]])hoodoo(x,z,0,h,r,0xb98e68,s)
 stairs(k);cave(k);balloons(k);barriers(k)
}
function stairs(k){
 const n=17,rise=upper/n,run=.273,z0=-27.2
 for(let i=0;i<n;i++){k.box(-4.75,-3.05,0,(i+1)*rise,z0-(i+1)*run,z0-i*run,0,0xd6c3a2,'bnwe');k.box(-4.76,-3.04,(i+1)*rise-.028,(i+1)*rise+.002,z0-i*run-.03,z0-i*run+.022,0,0xe5d6b6,'n')}
 for(const x of [-4.75,-3.05]){const w=x<-4?-1:1,p=[];for(let i=0;i<n;i++)p.push([x,z0-i*run,i*rise,(i+1)*rise]);for(const [a,z,l,h] of p)k.poly([[a,0,z],[a,0,z-run],[a,h,z-run],[a,h,z]],0,w<0?0x8f8272:0x77728a)}
 const bronze=0x8c5a40,end=z0-n*run
 for(const x of [-4.68,-3.12]){for(const h of [.95,.62,.32])k.tube([x,h+rise,z0-.1],[x,h+upper,end],.019,9,bronze,8);for(let i=0;i<=4;i++){const t=i/4;k.tube([x,rise+t*(upper-rise),z0-.1+(end-z0+.1)*t],[x,.95+rise+t*(upper-rise),z0-.1+(end-z0+.1)*t],.016,9,bronze,6)}}
 // 上階の床と手すり。来場写真では閉鎖中で、通行はできない。
 k.box(-6.29,-3.05,upper-.24,upper,-35.97,end,0,0x59544c);k.box(-3.05,1.72,upper-.24,upper,-35.97,-30.9,0,0x59544c)
 for(const h of [1.05,.70,.35])k.path([[-3.05,upper+h,end],[-2.6,upper+h,-31.15],[1.72,upper+h,-31.15]],h>1?.022:.013,9,bronze,8)
 for(const x of [-2.6,-1.2,.2,1.6])k.tube([x,upper,-31.15],[x,upper+1.05,-31.15],.017,9,bronze,6)
 k.poly([[-3.04,0,-30.9],[-3.04,0,-35.97],[-3.04,upper-.24,-35.97],[-3.04,upper-.24,-30.9]],4,0x4c4d48)
 k.box(-5.35,-4.75,4.35,4.62,-35.96,-35.94,0,0xb5252b)
}
function cave(k){
 // ギョベクリ・テペの石柱を写した浮彫。平らな頭と柱身、荒い周囲の面を段差で分ける。
 const x=-1.35,z0=-34.2,z1=-31,h=2.5,east=1.05,c=0xb3a48c
 const rough=(a,b,s)=>.03*noise(a*4.1,b*3.7,s)+.013*noise(a*13,b*11,s)
 k.grid(46,26,(u,v)=>{const z=z0-.08+(z1-z0+.08)*u,y=h*v*1.03-.02,pier=z>-32.05?.34:0;return [x+pier*Math.min(1,(z+32.05)*9)+rough(z,y,2),y,z]},5,[.68,.62,.52])
 k.box(x-.04,x+.050,1.775,2.465,-33.455,-32.345,5,[.36,.32,.26],'w');k.box(x-.04,x+.048,0,1.80,-33.135,-32.665,5,[.36,.32,.26],'wt')
 k.box(x-.04,x+.090,1.80,2.44,-33.43,-32.37,5,[.78,.72,.58],'w');k.box(x-.04,x+.088,0,1.80,-33.11,-32.69,5,[.76,.70,.56],'wt')
 k.ball(x+.090,1.70,-32.9,.02,.045,.055,5,0x5b4a38,10,6)
 // 門の正面奥。腹這いの獣の浮彫は頭・胴・脚の輪郭が読める範囲で簡略化。
 k.grid(28,26,(u,v)=>[x-.08+(east-x+.08)*u,h*v*1.03-.02,z0+rough(u*2.4,h*v,5)],5,c)
 beast(k)
 k.grid(12,16,(u,v)=>[x-.1+(east+.22-x)*u,h-Math.abs(rough(u*2.8,v*3.7,8)),z0-.1+(z1-z0+.1)*v],5,0xa8926f)
 k.poly([[x-.1,0,z0-.1],[east,0,z0-.1],[east,0,z1],[x-.1,0,z1]],12,0xc4c1b7)
 // 門の裏と、物販への曲がり口。
 k.grid(12,24,(u,v)=>[x+(gate.x0-x)*u,h*v,gate.back+rough(u,v*2,3)*.4],5,c);k.box(gate.x1,east+.12,0,h,gate.back-.16,gate.back,5,c)
 k.box(gate.x0-.02,gate.x1+.02,gate.top-.01,h,gate.back-.005,gate.back+.02,5,c)
 k.box(east-.10,east+.12,2.28,h+.04,z0,gate.back,5,c);k.box(east-.08,east+.115,0,h,z0-.12,z0+.10,5,c)
 k.lathe([[.055,h-.02],[.05,h-.004],[0,h-.004]],0,0xe9e4d6,16,-.45,0,-32.9);k.ball(-.45,h-.012,-32.9,.04,.01,.04,6,[2.1,1.95,1.6],12,4)
}
function beast(k){
 const z=-34.185,line=[[-.02,1.18],[.02,1.52],[.14,1.72],[.34,1.80],[.52,1.76],[.60,1.83],[.64,1.74],[.70,1.60],[.76,1.45],[.72,1.41],[.62,1.47],[.56,1.44],[.50,1.52],[.42,1.46],[.34,1.30],[.27,1.12],[.24,.98],[.27,.84],[.20,.82],[.14,.98],[.14,1.16],[.08,1.24],[.03,1.12]]
 const s=new T.Shape(line.map(([a,b])=>new T.Vector2(a+.12,b)))
 k.geo(new T.ExtrudeGeometry(s,{depth:.075,bevelEnabled:true,bevelThickness:.035,bevelSize:.022,bevelSegments:3}),new T.Matrix4().makeTranslation(0,0,z),5,0xc6b89e)
 for(const [a,b,c,d] of [[.60,1.36,.86,1.28],[.62,1.25,.88,1.15]])k.tube([a,b,z+.06],[c,d,z+.05],.030,5,0xc6b89e,6)
 k.ball(.76,1.66,z+.112,.016,.022,.010,5,0x54432f,8,5)
}
function balloons(k){
 // 高さと径は通路写真の投影から。手前は縦縞、奥は折り目のある横帯。
 const make=(x,y,z,r,stripe)=>{
  k.grid(stripe?32:48,20,(u,v)=>{
   const a=u*6.283,t=1-v,q=t>.45?Math.sqrt(Math.max(0,1-((t-.45)/.55)**2)):1-.80*Math.pow((.45-t)/.45,1.55),rib=stripe?1+.012*Math.cos(a*16):1-.055*Math.abs(Math.cos(a*8))
   return [x+Math.cos(a)*r*q*rib,y+(t-.5)*r*2.55,z+Math.sin(a)*r*q*rib]
  },9,(u,v)=>stripe?(v>.93?0xc51a1c:Math.floor(u*16)%2?0xc51a1c:0xe6e3da):v<.30?0xc9201f:v<.40?0xe9ddd2:v<.52?0xc9201f:v<.60?0xd98f72:0xbf1a1c,{wrap:true})
  const b=y-r*1.62
  k.box(x-r*.17,x+r*.17,b-r*.17,b+r*.06,z-r*.17,z+r*.17,10,0x8f4b2c)
  for(const [p,q] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.tube([x+p*r*.15,b+r*.05,z+q*r*.15],[x+p*r*.19,y-r*1.26,z+q*r*.19],.005,17,0xb88a5a,4)
  k.tube([x,y+r*1.27,z],[x,7,z],.0035,9,0xa9a9ad,4)
  for(let i=0;i<4;i++){const a=i*1.57+.5,u=x+Math.cos(a)*r*.2,w=z+Math.sin(a)*r*.2,h=b-r*(.42+.09*(i%2));k.tube([u,h,w],[u,b-r*.1,w],.002,9,0xa9a9ad,3);k.ball(u,h,w,r*.075,r*.095,r*.075,9,i%2?0x4e63a8:0xc33a34,10,7)}
 }
 make(-1.72,2.42,-27.7,.41,true);make(.72,4.55,-29.0,.36,false)
}
export const posts=[[-2.72,-25.35],[-1.95,-26.0],[-1.42,-28.15]]
function barriers(k){
 // 閉じた階段と岩の手前の黒い支柱。帯は岩窟側の写真で赤。
 for(const [x,z] of posts){k.lathe([[0,.03],[.15,.024],[.16,0]],9,black,20,x,0,z);k.tube([x,.02,z],[x,.90,z],.028,9,black,12);k.lathe([[.034,.90],[.036,.96],[0,.965]],9,black,12,x,0,z)}
 for(let i=1;i<posts.length;i++){const [a,b]=posts[i-1],[c,d]=posts[i];k.poly([[a,.86,b],[c,.86,d],[c,.91,d],[a,.91,b]],17,0x9b1c26)}
}
// 開館時の正面扉。既存の開口幅から片開き1.63mとし、蝶番側で壁へ折り返す。
export function leaves(k){
 const y0=.0,y1=2.94
 for(const [a,b] of [[-3.30,-1.67],[1.73,3.36]]){
  k.box(a,b,y0,y1,.145,.20,9,0xbb1c1a);k.box(a,b,y0,.02,.145,.205,9,0x4a1c1c)
  const s=a<0?-1:1,h=s<0?b-.40:a+.08;k.box(h,h+.32,y1-.13,y1-.075,.20,.235,9,0x5d5252)
  for(const q of [.24,1.62,2.55])k.tube([s<0?b+.02:a-.02,q,.17],[s<0?b+.02:a-.02,q+.20,.17],.016,9,0x9d9792,8)
 }
}
export function leafPrints(ink){
 for(const x of [-2.36,2.42]){ink.card(x,2.10,.203,.98,.63,areas.logo,0xf4eeea);ink.card(x,1.36,.203,.70,.46,areas.welcome,0xf4eeea)}
}
