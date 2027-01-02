// 169、くら寿司 大阪・関西万博店の外壁。3-27-0 の正面224〜237と側面216・217・220・221、
// 遠景 2-1-0 の42〜47・50〜63を外し、四面を同じ寸法の部材で作る。裏の近景は market-bays.js。
// 印刷は現地写真の輪郭を線図で描き、写真・書体は配信しない。
import * as T from './lib/three.module.min.js'
import {record,within,outline} from './ext-l-ink.js'
import {air,vert,varying} from './light.js'
import {hira,kura,seal,emblem} from './kura-visit-mark.js'
import {kuraVisit,kuraWay} from './kura-visit.js'
const F=9.7545,half=20.383,back=10.434,eave=11.154,brow=4.405,top=7.252
// なまこ壁。上下端と四隅は菱の中心で切れ、正面と裏は75枚、側面は37枚で、どれも周期は約0.542m。
// QR 状の菱は、写真で数えた右端からの枚数で置く。
const pitch=.542,foot=.09,crown=foot+pitch*2.5,tile=.213,end=half-.06,span=end*2/75
// 壁画。原画の画素を、写真で測った実寸（幅4.5m、高さ2.37〜5.68m）へ写す。
const print=[-2.36,2.36,2.28,5.76]
const mural=(x,y)=>{const t=(y-95)/420,w=1+.283*t;return [(x-491.5)*.00849/w,(5.68-2.639*t)/w]}
function paint(){
 const c=document.createElement('canvas');c.width=1024;c.height=1280
 const g=record(c)
 g.fillStyle='#f3eee9';g.fillRect(0,0,1024,1280)
 // 中央の暖簾。布は幅1.29m×高さ1.51m。標章の幅は布の約72%、上端から約15%。
 g.save();g.scale(512/1.29,512/1.51);g.translate(.175,.235);g.scale(.94/690,.94/690);g.translate(-18,-14)
 const mark=(groups,color)=>{for(const q of groups)outline(g,q.map(l=>'M'+l.join(' ')+'Z').join(''),color)}
 mark([...hira,...kura],'#15161c');mark(seal,'#b32b36')
 g.restore()
 // 裏の消火栓の札。写真で読めた「屋外消火栓」。
 g.fillStyle='#c9202c';g.fillRect(520,8,252,86);g.fillStyle='#fff';g.font='700 46px "Hiragino Sans","Noto Sans JP",sans-serif';g.textAlign='center';g.fillText('屋外消火栓',646,68,236)
 // 寿司カバーの壁画。座標は原画の画素、筆跡は写真から起こした。
 const at=(x,y)=>{const q=mural(x,y);return [(q[0]-print[0])/(print[1]-print[0])*1024,512+(print[3]-q[1])/(print[3]-print[2])*768]}
 const path=s=>new Path2D(s.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>at(+x,+y).map(v=>v.toFixed(1)).join(' ')))
 const oval=(x,y,a,b)=>{const k=.5523;return path(`M${x-a} ${y} C${x-a} ${y-b*k} ${x-a*k} ${y-b} ${x} ${y-b} C${x+a*k} ${y-b} ${x+a} ${y-b*k} ${x+a} ${y} C${x+a} ${y+b*k} ${x+a*k} ${y+b} ${x} ${y+b} C${x-a*k} ${y+b} ${x-a} ${y+b*k} ${x-a} ${y}Z`)}
 const ramp=(x0,y0,x1,y1,...stops)=>{const l=g.createLinearGradient(...at(x0,y0),...at(x1,y1));for(const [t,col]of stops)l.addColorStop(t,col);return l}
 const fill=(p,col)=>{g.fillStyle=col;g.fill(p)},line=(p,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.stroke(p)}
 g.beginPath();g.rect(0,512,1024,768);g.save();g.clip();g.lineCap='round';g.lineJoin='round'
 // 台座：楕円の黒い盆、一段低い受け、手前の押しボタン。
 const tray=path('M173 392 C173 372 186 358 203 353 L780 353 C798 360 811 376 811 397 C812 446 705 496 580 507 L574 513 L419 512 L415 506 C285 496 176 446 173 392Z')
 fill(tray,ramp(173,0,811,0,[0,'#2b2e31'],[.16,'#4a4d50'],[.36,'#2d3033'],[.62,'#303336'],[.84,'#55585b'],[1,'#26292c']))
 fill(path('M196 382 C200 372 240 366 290 366 L292 388 L262 428 C224 416 198 402 196 382Z'),'#3f4245')
 fill(path('M700 366 C745 366 784 374 788 390 C784 410 756 424 714 434 L703 390Z'),'#4c4f52')
 fill(path('M262 428 L290 388 L703 390 L714 434 L714 452 L577 471 L577 441 Q498 446 418 441 L418 470 L262 454Z'),'#34373a')
 fill(path('M290 388 L703 390 L714 430 L512 436 L512 428 L482 428 L482 438 L262 426Z'),'#505450')
 line(path('M262 428 L418 442 M577 442 L714 434 M418 470 L418 505 M577 471 L577 506'),'rgba(12,13,14,.85)',3)
 line(path('M176 402 C190 446 290 486 415 496 M580 496 C700 484 796 446 809 404'),'rgba(150,154,157,.55)',3)
 line(path('M190 372 C186 380 188 392 200 402'),'rgba(170,174,176,.6)',3)
 fill(oval(200,370,8,4),'#121315');fill(oval(786,371,8,4),'#121315')
 fill(path('M426 444 Q498 450 573 444 L579 505 Q498 513 419 505Z'),'#1d1f21')
 fill(path('M432 449 L570 449 Q574 470 575 488 Q574 493 569 493 L433 493 Q428 493 428 488Z'),ramp(0,449,0,493,[0,'#d6cfb4'],[1,'#c1baa0']))
 g.fillStyle='#1b1a18';g.textAlign='center';g.textBaseline='alphabetic'
 const word=(s,x,y,size,weight,wide)=>{const [a,b]=at(x,y),[p]=at(x-50,y),[q]=at(x+50,y);g.font=`${weight} ${size*(q-p)/100}px "Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif`;g.save();g.translate(a,b);g.scale(wide,1.1);g.fillText(s,0,0);g.restore()}
 word('押',498,475.5,26,800,1.3);word('PUSH',498,491,12.5,400,1.3)
 // 皿。白い高台と縁、青い一本線、にじんだ標章、寿司の影。
 fill(path('M286 384 C300 416 392 430 497 430 C602 430 694 418 706 390Z'),ramp(286,0,706,0,[0,'#b9b7b2'],[.3,'#efeeec'],[.72,'#e9e8e5'],[1,'#aaa8a3']))
 fill(oval(494,322,292,88),'#eeeeec');fill(oval(494,316,290,80),'#f8f8f6')
 line(oval(491,321,266,64),'#36599a',6);line(oval(491,321,266,64),'rgba(90,122,184,.35)',11)
 const badge=(x,y,w,turn,press,al)=>{const [a,b]=at(x,y),k=w*(at(x+50,y)[0]-at(x-50,y)[0])/100/684
  g.save();g.translate(a,b);g.rotate(turn);g.scale(k,k*press);g.translate(-360,-200);mark(hira,`rgba(46,84,160,${(1-(1-al)**9).toFixed(2)})`);g.restore()}
 badge(304,293,54,-.62,.72,.15);badge(668,300,66,2.5,.74,.15);badge(476,383,74,3.14,.3,.13)
 fill(oval(482,347,138,33),'#1b274e')
 g.save();g.clip(oval(482,347,138,33))
 for(let i=0;i<13;i++)line(path(`M${356+i*21} 340 L${350+i*22} 384`),'rgba(82,112,176,.5)',5)
 g.restore()
 fill(path('M286 322 C296 300 318 300 332 312 C326 338 318 362 300 372 C286 360 280 340 286 322Z'),'rgba(238,212,204,.55)')
 // 皿を留める二つの爪
 for(const x of [337,645]){fill(path(`M${x} 214 Q${x+2} 208 ${x+10} 208 L${x+17} 208 Q${x+23} 208 ${x+23} 216 L${x+24} 258 L${x+1} 258Z`),'rgba(203,202,201,.9)');fill(path(`M${x+(x<400?0:13)} 214 L${x+(x<400?8:21)} 212 L${x+(x<400?10:24)} 256 L${x+(x<400?1:14)} 254Z`),'rgba(66,64,70,.9)')}
 // 奥の一貫、手前の一貫、しゃり
 fill(path('M534 316 C548 322 566 336 582 352 C574 360 552 358 540 348Z'),'#efe9dd')
 fill(path('M356 304 C358 326 366 346 392 354 C420 364 452 366 480 362 L470 340 L404 306Z'),'#f2efe8')
 g.fillStyle='rgba(168,160,146,.55)'
 for(let i=0;i<46;i++){const t=(i*.618)%1,u=(i*.377)%1,[a,b]=at(361+t*100,320+t*30+u*14);g.beginPath();g.ellipse(a,b,5.5,3,.7+i,0,7);g.fill()}
 const rear=path('M476 243 C498 230 548 227 580 236 C610 246 624 272 633 300 C642 324 664 344 676 356 C674 366 646 368 622 364 C592 356 574 340 556 322 C528 296 508 268 476 243Z')
 fill(rear,ramp(500,232,640,366,[0,'#d8595c'],[.45,'#cf4a50'],[.8,'#d9595c'],[1,'#c33f45']))
 const fore=path('M318 302 C322 280 352 254 390 241 C420 233 452 232 476 243 C506 258 520 286 528 306 C540 332 560 356 571 380 C546 385 512 380 490 370 C456 354 424 332 398 318 C388 306 372 290 350 290 C338 292 326 300 318 302Z')
 fill(fore,ramp(330,240,560,384,[0,'#e2706c'],[.35,'#d5555a'],[.7,'#cd474e'],[1,'#de6666']))
 g.save();g.clip(fore)
 fill(path('M316 304 C322 282 340 270 360 262 C352 282 352 292 360 306 C346 296 330 300 316 304Z'),'rgba(244,178,158,.85)')
 fill(path('M362 274 C400 246 450 240 486 262 C450 256 408 262 372 290Z'),'rgba(247,178,172,.5)')
 fill(path('M500 366 C520 350 540 356 562 380 L520 384Z'),'rgba(250,196,188,.5)')
 for(let i=0;i<9;i++)line(path(`M${374+i*17} ${300-i*3} C${400+i*17} ${274-i*2} ${430+i*13} ${270+i*2} ${470+i*10} ${300+i*6}`),i%2?'rgba(150,32,42,.16)':'rgba(252,196,190,.2)',4)
 g.restore();g.save();g.clip(rear)
 fill(path('M492 246 C530 232 580 236 606 262 C576 250 532 248 504 262Z'),'rgba(248,184,178,.46)')
 for(let i=0;i<8;i++)line(path(`M${520+i*13} ${244+i*3} C${548+i*12} ${262+i*5} ${566+i*11} ${292+i*7} ${590+i*11} ${330+i*5}`),i%2?'rgba(150,30,40,.17)':'rgba(252,190,186,.2)',4)
 g.restore()
 line(path('M476 243 C506 258 520 286 528 306'),'rgba(128,24,36,.55)',4)
 // 透明の覆い：縁へ向けて濃くなる灰色、天面の平らな円、下の二重の縁、手前の取り口。
 const dome=path('M190 300 C202 206 292 106 430 97 C500 93 560 96 592 106 C700 132 782 220 799 298 C806 304 806 318 798 328 C756 372 620 396 494 396 C366 396 232 368 192 322 C184 314 184 306 190 300Z')
 const skin=g.createRadialGradient(...at(494,330),150,...at(494,300),505)
 for(const [t,col]of [[0,'rgba(214,216,214,.04)'],[.62,'rgba(196,198,195,.18)'],[.86,'rgba(160,163,160,.42)'],[1,'rgba(118,121,119,.62)']])skin.addColorStop(t,col)
 fill(dome,skin)
 fill(oval(498,111,78,15),'rgba(164,164,158,.62)');line(oval(498,111,78,15),'rgba(128,129,124,.4)',2)
 fill(path('M232 250 C252 190 300 146 360 126 C318 162 290 214 284 268Z'),'rgba(255,255,255,.3)');fill(path('M640 130 C704 164 744 214 762 272 L744 276 C724 218 690 170 640 130Z'),'rgba(255,255,255,.34)')
 line(dome,'rgba(104,108,105,.72)',4)
 line(path('M188 312 C236 356 366 384 494 384 C622 384 758 358 803 312'),'rgba(255,255,255,.8)',5)
 line(path('M190 322 C240 366 366 392 494 392 C622 392 754 368 799 324'),'rgba(122,127,120,.65)',3)
 line(path('M194 300 C240 256 366 242 494 242 C622 242 754 258 797 300'),'rgba(120,124,121,.32)',3)
 const lip=path('M397 388 C404 326 440 295 488 295 C540 295 564 328 572 376 Q576 386 590 386')
 line(lip,'rgba(120,120,118,.7)',7);line(lip,'rgba(247,247,246,.95)',4)
 g.restore()
 const tex=new T.CanvasTexture(c);tex.flipY=false;tex.anisotropy=4
 return tex
}
const prints=new WeakMap()
function sheet(){
 const P=[],UV=[],idx=[]
 let put=q=>q
 // 面を外から見て a=右、y=高さ、w=壁面からの出。
 const to={
  front:([a,y,w])=>[a,y,F+w],right:([a,y,w])=>[half+w,y,-a],left:([a,y,w])=>[-half-w,y,a],rear:([a,y,w])=>[-a,y,-back-w]
 }
 const face=name=>{put=to[name]}
 function polygon(k,vs,map){
  const off=P.length/3
  for(const [j,q]of vs.entries()){
   P.push(...put(q));UV.push(2*k+(map?map[j][0]:0),map?map[j][1]:0)
   if(j>1)idx.push(off,off+j-1,off+j)
  }
 }
 const wall=(k,x0,x1,y0,y1,z=0,uv)=>polygon(k,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],uv)
 function box(k,x0,x1,y0,y1,z0,z1){
  wall(k,x0,x1,y0,y1,z1);wall(k,x0,x1,y0,y1,z0)
  for(const x of [x0,x1])polygon(k,[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]])
  for(const y of [y0,y1])polygon(k,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]])
 }
 // 菱形の札。右の角だけ目印の無い QR 状の濃淡(8)と、貝を封じた金色の札(9)。
 function diamond(k,x,y,r,w){
  const q=[[-r,0],[0,-r],[r,0],[0,r]]
  polygon(k,q.map(([a,b])=>[x+a,y+b,w]),[[0,0],[0,1],[1,1],[1,0]])
  if(k===9)for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];polygon(2,[[x+a[0],y+a[1],0],[x+b[0],y+b[1],0],[x+b[0],y+b[1],w],[x+a[0],y+a[1],w]])}
 }
 function tube(k,x,y0,y1,r,w,n=8){
  for(let i=0;i<n;i++){const p=t=>[r*Math.sin(t*2*Math.PI/n),r*Math.cos(t*2*Math.PI/n)],a=p(i),b=p(i+1)
   polygon(k,[[x+a[0],y0,w+a[1]],[x+b[0],y0,w+b[1]],[x+b[0],y1,w+b[1]],[x+a[0],y1,w+a[1]]]);polygon(k,[[x,y1,w],[x+a[0],y1,w+a[1]],[x+b[0],y1,w+b[1]]])}
 }
 // 腰壁。x0〜x1 の間に、origin を菱の中心とする格子を張る。step は横の周期、dir=-1 は右端から数える。
 function dado(x0,x1,origin,step,dir,codes,near){
  const n=x=>dir*(x-origin)/step/80
  wall(7,x0,x1,0,crown,0,[[n(x0),0],[n(x1),0],[n(x1),crown],[n(x0),crown]])
  if(!near)return wall(11,x0,x1,crown,1.49,.004)
  box(11,x0,x1,-.024,foot,0,.014)
  // 丸い見切り。三つの折れ面で丸みを出す。
  const q=[[crown,.002],[crown+.004,.026],[crown+.026,.034],[1.482,.02],[1.49,0]]
  for(let i=1;i<q.length;i++)polygon(11,[[x0,...q[i-1]],[x1,...q[i-1]],[x1,...q[i]],[x0,...q[i]]])
  for(const x of [x0,x1])polygon(11,q.map(v=>[x,...v]))
  for(const i of codes)diamond(8,origin+dir*i*step,foot+pitch*2,tile*.985,.003)
 }
 const picture=x=>{
  const [a,b,l,h]=print
  wall(6,x+a,x+b,l,h,0,[[0,1],[1,1],[1,0],[0,0]])
  return [x+a,x+b,l,h]
 }
 // 壁の残りを、一つの長方形の穴を避けて張る。
 function around([x0,x1,y0,y1],[a,b,l,h]){
  wall(0,x0,x1,y0,l);wall(0,x0,x1,h,y1);wall(0,x0,a,l,h);wall(0,b,x1,l,h)
 }
 const logo=(x,y,width,deep,from=.004)=>emblem(T,width,deep,(ink,...vs)=>polygon(ink?10:1,vs.map(([a,b,w])=>[x+a,y+b,w+from])))
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(idx)
  return g
 }
 return {face,polygon,wall,box,diamond,tube,dado,picture,around,logo,geometry}
}
export function kuraFront(meshes,light,near=true){
 const src=meshes.find(m=>m.userData.group===27&&m.userData.label===(near?'3-27-0':'2-1-0'))
 if(!src||src.geometry.index.count!==(near?1740:1006)*3||meshes.some(m=>m.name==='K169 くら寿司正面'))return
 const g=src.geometry,a=g.index.array,p=g.attributes.position,old=near?[216,217,220,221]:[42,43,44,45,46,47]
 for(let i=0;i<14;i++)old.push((near?224:50)+i)
 for(const f of old)for(let i=f*3;i<f*3+3;i++){
  const x=p.getX(a[i])+728.809,z=p.getZ(a[i])+524.317
  const u=.55555464*x-.83148003*z,d=.83148003*x+.55555464*z
  if(Math.abs(u)>20.4||Math.abs(d)>11.17||p.getY(a[i])>7.27)return
 }
 const s=sheet(),{box,wall,polygon}=s,l=13.6185,r=17.6885
 // ---- 正面 ----
 s.face('front')
 s.dado(-half,l,end,span,-1,[14,26,38,50,61,73],near);s.dado(r,half,end,span,-1,[2],near)
 const hole=s.picture(end-38*span+.27)
 s.around([-half,l,1.485,top],hole)
 wall(0,r,half,1.485,top);wall(0,l,r,3.056,top)
 // ---- 両側面。軒より下は後退した裏壁まで、上は軒先まで ----
 const step=(F+back-.12)/37
 for(const side of ['right','left']){
  s.face(side)
  const sign=side==='right'?1:-1,x0=sign>0?-F:-back,x1=sign>0?back:F
  s.dado(x0,x1,-sign*(F-.06),step,sign,sign>0?[3,8,13,18,23,28,33]:[],near)
  const e0=sign>0?-F:-eave,e1=sign>0?eave:F
  if(sign>0){
   const [m0,m1,l0,l1]=s.picture(-(F-.06)+18*step+.27)
   wall(0,m0,m1,1.485,l0);wall(0,m0,m1,l1,top)
   wall(0,x0,m0,1.485,brow);wall(0,m1,x1,1.485,brow)
   wall(0,e0,m0,brow,top);wall(0,m1,e1,brow,top)
  }else{wall(0,x0,x1,1.485,brow);wall(0,e0,e1,brow,top)}
 }
 if(!near){
  // 遠景の裏。軒の張り出し、後退した壁、高窓と低い窓。
  s.face('rear')
  wall(0,-half,half,brow,top,eave-back);polygon(0,[[-half,brow,0],[half,brow,0],[half,brow,eave-back],[-half,brow,eave-back]])
  s.dado(-half,half,end,span,-1,[],false);wall(0,-half,half,1.485,brow)
  for(const [x0,x1,n]of [[-13.04,-8.29,5],[-7.33,-2.58,5],[-1.63,3.12,5],[6,8.26,3],[9.28,14.85,6]]){
   const high=n===5,y0=high?3.405:2.11,y1=high?4.235:2.81
   wall(4,x0,x1,y0,y1,.03);for(let i=0;i<n;i++){const w=(x1-x0)/n;wall(high?3:11,x0+i*w+.05,x0+(i+1)*w-.05,y0+.05,y1-.05,.04)}
  }
 }
 if(near){
  // 隅の白い見切り。戸口の両脇は細い。
  s.face('front')
  for(const [x0,x1]of [[-half,-half+.06],[half-.06,half],[l-.03,l],[r,r+.03]])box(11,x0,x1,-.024,crown,0,.017)
  for(const [side,...ends]of [['right',-F,back-.06],['left',F-.06,-back]]){s.face(side);for(const x of ends)box(11,x,x+.06,-.024,crown,0,.017)}
  s.face('front')
  const code=end-38*span
  s.diamond(9,code-.28,1.86,.21,.02);s.diamond(9,code+.805,1.86,.21,.02)
  // 角の監視カメラ
  box(11,-19.78,-19.68,3.02,3.12,0,.05);box(11,-19.76,-19.7,3.0,3.05,.04,.16);box(11,-19.78,-19.5,2.95,3.03,.12,.2);wall(2,-19.5,-19.499,2.96,3.02,.16)
  // +u 側面の白い点検口（二重の枠）
  s.face('right')
  const c=-(F-.06)+25.65*step
  box(4,c-.475,c+.475,2.15,2.83,0,.018);wall(11,c-.455,c+.455,2.17,2.81,.02);box(4,c-.4,c+.4,2.225,2.755,.015,.026);wall(13,c-.388,c+.388,2.237,2.743,.028)
  // -u 側面の立体標章、二枚引きの小窓、壁から出る換気口と縦管
  s.face('left')
  s.logo(8.78,3.315,.9,.045)
  box(11,6.75,7.75,2.0,2.63,0,.03);box(4,6.79,7.71,2.04,2.59,.02,.045);for(const x of [6.83,7.27])wall(3,x,x+.4,2.08,2.55,.05)
  for(const x of [-8.1,-6.96,-5.83,-4.95,-2.9,-2.07,-1.3,-.7,-.2,.36,1.3]){box(11,x-.14,x+.14,4.08,4.33,0,.24);wall(2,x-.11,x+.11,4.1,4.28,.243)}
  for(const x of [-4.22,-3.3]){s.tube(11,x,-.02,4.05,.13,.2);box(11,x-.13,x+.13,3.93,4.19,0,.33)}
  for(let i=0;i<6;i++){const x=-9.5+i*.18;s.tube(11,x,-.02,3.7,.035,.1,6);box(11,x-.035,x+.035,3.63,3.7,0,.13)}
  // 裏の軒の上の立体標章と、腰壁の QR 状の菱
  s.face('rear')
  s.logo(1.235,6.02,1.2,.05,eave-back+.004)
  for(const i of [2,12,23,35,46,58,71])s.diamond(8,end-i*span,foot+pitch*2,tile*.985,.036)
  const disc=(k,x,y,q,z0,z1)=>{const c=Array.from({length:12},(_,i)=>[x+q*Math.cos(i*Math.PI/6),y+q*Math.sin(i*Math.PI/6)]);polygon(k,c.map(v=>[...v,z1]));c.forEach((a,i)=>{const b=c[(i+1)%12];polygon(k,[[...a,z0],[...b,z0],[...b,z1],[...a,z1]])})}
  // 通用口。腰壁の柄が扉まで続き、枠の線、丁番、握り玉だけが見える。
  const thin=(x0,x1,y0,y1,k=15,w=.026)=>box(k,x0,x1,y0,y1,.018,w)
  for(const x of [-7.41,-6.53])thin(x-.004,x+.004,.03,2.1)
  thin(-7.42,-6.52,2.1,2.125,11,.042);thin(-7.41,-6.53,.03,.042)
  for(const y of [.3,1.1,1.9])thin(-7.43,-7.405,y-.05,y+.05,15,.036)
  disc(15,-6.62,1.03,.027,.03,.085)
  // 屋外消火栓の箱。表示灯と発信機、赤い札、取っ手。
  for(const x of [-6.18,-5.7])thin(x-.0035,x+.0035,.09,1.44)
  for(const y of [.09,1.16,1.435])thin(-6.18,-5.7,y-.0035,y+.0035)
  box(15,-6.145,-6.105,.64,.84,.02,.04)
  disc(10,-5.96,1.31,.05,.02,.065);box(10,-5.86,-5.75,1.25,1.37,.03,.075);wall(2,-5.845,-5.765,1.265,1.355,.077)
  wall(14,-6.09,-5.75,.95,1.065,.042,[[0,1],[1,1],[1,0],[0,0]])
 }
 // 上端の黒い見切り。四面とも少し張り出す。
 s.face('front');box(2,-half-.09,half+.09,7.135,7.278,-.02,.09)
 for(const side of ['right','left']){s.face(side);const q=side==='right'?[-F,eave]:[-eave,F];box(2,...q,7.135,7.278,-.02,.09)}
 s.face('rear');box(2,-half-.09,half+.09,7.135,7.278,eave-back-.02,eave-back+.09)
 // 屋根は胸壁の内側で一段低い白い折板。空撮（ntJaWlwyQ14 の155秒）で、低い山が長手に並ぶ。
 s.face('front')
 {
  const [x0,x1,w0,w1]=[-half+.22,half-.22,-F-eave+.22,-.22],flat=(a,b,c,d,y)=>polygon(0,[[a,y,c],[b,y,c],[b,y,d],[a,y,d]])
  flat(x0,x1,w0,w1,6.62)
  flat(-half,half,w1,0,top);flat(-half,half,-F-eave,w0,top);flat(-half,x0,w0,w1,top);flat(x1,half,w0,w1,top)
  for(const w of [w0,w1])wall(0,x0,x1,6.62,top,w)
  for(const x of [x0,x1])polygon(0,[[x,6.62,w0],[x,6.62,w1],[x,top,w1],[x,top,w0]])
  const n=near?40:20
  for(let i=1;i<n;i++){const w=w0+(w1-w0)*i/n;for(const e of [-.05,.05])wall(0,x0,x1,6.62,6.70,w+e);flat(x0,x1,w-.05,w+.05,6.70)}
 }
 // ---- 戸口。庇、暖簾、方立は残し、閉じた硝子戸だけ別の物体にする ----
 s.face('front')
 box(0,l-.185,r+.185,3.021,3.101,-.003,1.4235)
 const shut=near?sheet():s
 shut.face('front')
 for(let j=0;j<4;j++){
  const x=l+j*(r-l)/4
  shut.wall(3,x+.024,x+(r-l)/4-.024,.055,2.915,-.027+(j===1||j===2?.047:0))
 }
 for(let j=0;j<=4;j++){
  const x=l+j*(r-l)/4
  ;(j%4?shut:s).box(2,x-.028,x+.028,.02,2.98,-.045,.067)
 }
 shut.box(2,l,r,-.018,.068,-.041,.061);s.box(2,l,r,2.902,3.017,-.041,.061)
 for(let j=0;j<3;j++){
  const x0=l+j*(r-l)/3+.033,x1=l+(j+1)*(r-l)/3-.033,n=near?10:1
  box(4,x0,x1,2.916,2.949,1.2165,1.2435)
  // 布のゆるい波。両端は隣の布と重ならない。
  const bend=(t,y)=>1.2465+(near?.02*Math.sin(t*9.4+j*2)*(2.95-y)/1.5:0)
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n,x=t=>x0+(x1-x0)*t
   polygon(j===1?5:12,[[x(a),1.425,bend(a,1.425)],[x(b),1.425,bend(b,1.425)],[x(b),2.935,1.2465],[x(a),2.935,1.2465]],[[a,1],[b,1],[b,0],[a,0]])
  }
 }
 for(let i=0;i<=3;i++){
  const x=l+i*(r-l)/3
  box(4,x-.009,x+.009,2.918,3.022,1.2055,1.2365)
 }
 let page=prints.get(light)
 if(!page){page={tex:paint(),users:0};prints.set(light,page)}
 page.users++
 const tex=page.tex
 const mat=new T.ShaderMaterial({uniforms:{...light.uniforms,printMap:{value:tex}},vertexShader:vert,side:T.DoubleSide,fragmentShader:varying+air+`
 uniform float captureFloor;
 uniform sampler2D printMap;
 float speck(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float soft(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(speck(i),speck(i+vec2(1.,0.)),f.x),mix(speck(i+vec2(0.,1.)),speck(i+1.),f.x),f.y);}
 // 漆喰の鏝跡。盛り上がりの筋だけを、近くで弱く出す。
 float trowel(vec2 p){float a=soft(p*vec2(3.1,4.3)),b=soft(p*vec2(9.,7.)+a*3.);return a*.45+(1.-abs(2.*b-1.))*.55;}
 void main(){
  if(P.y<captureFloor)discard;
  float kind=floor((U.x+.1)*.5);
  vec2 q=vec2(U.x-2.*kind,U.y);
  float far=length(cameraPosition-P);
  // くぐるときだけ暖簾を散らして、目の前を塞がない。
  if((kind==5.||kind==12.)&&far<1.1&&speck(gl_FragCoord.xy)>smoothstep(.35,1.1,far))discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  float on=max(night,smoothstep(.15,.8,after));
  vec3 c=vec3(.953,.933,.914);
  vec3 tile=vec3(.094,.106,.147);
  float glow=0.;
  if(kind==1.)c=vec3(.062,.064,.075);
  if(kind==2.)c=vec3(.115,.108,.10);
  if(kind==4.)c=vec3(.47,.441,.4);
  if(kind==15.)c=vec3(.73,.715,.695);
  if(kind==5.)c=texture2D(printMap,vec2(q.x*.5,q.y*.4)).rgb;
  if(kind==6.)c=texture2D(printMap,vec2(q.x,.4+q.y*.6)).rgb;
  if(kind==10.)c=vec3(.70,.17,.21);
  if(kind==14.)c=texture2D(printMap,vec2(.5078+q.x*.2461,.00625+q.y*.0672)).rgb;
  if(kind==11.)c=vec3(.958,.948,.94);
  if(kind==13.)c=vec3(.90,.885,.87);
  if(kind==7.){
   vec2 m=vec2(q.x*80.,(q.y-.09)/.542);
   float d0=dot(abs(fract(m+.5)-.5),vec2(1.));
   float d1=dot(abs(fract(m)-.5),vec2(1.));
   float d=min(d0,d1)/.393,w=max(.001,dot(fwidth(m),vec2(1.27)));
   float ink=1.-smoothstep(1.-w,1.+w,d);
   c=mix(c,tile,mix(ink,.618,smoothstep(.43,1.36,w)));
   // 黒い板の切り口が、白い桟の際に細く見える。
   c+=vec3(.16,.125,.08)*smoothstep(.93,.985,d)*ink*(1.-smoothstep(.02,.09,w));
  }
  if(kind==8.){
   vec2 s=q*35.-1.,i=floor(s);float ink=step(.5,speck(i+7.));
   vec2 e=min(i,32.-i);
   if(e.x<7.&&e.y<7.&&!(i.x>16.&&i.y>16.)){float r=max(abs(e.x-3.),abs(e.y-3.));ink=r==3.||r<1.5?1.:0.;}
   if(i.x<0.||i.y<0.||i.x>32.||i.y>32.)ink=0.;
   c=mix(vec3(1.02,1.01,1.),vec3(.15,.155,.17),mix(ink,.36,smoothstep(.7,2.6,fwidth(s.x)+fwidth(s.y))));
  }
  if(kind==9.){
   vec2 s=q*11.,i=floor(s);float near0=9.;vec2 id=i;
   for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 j=i+vec2(float(x),float(y)),o=j+.2+.6*vec2(speck(j),speck(j+19.));float r=length(s-o);if(r<near0){near0=r;id=j;}}
   vec3 shell=mix(vec3(.42,.35,.19),vec3(.72,.64,.42),speck(id+3.));
   shell=mix(shell*(1.16-near0*.95)+vec3(.28,.25,.18)*smoothstep(.2,.05,near0),vec3(.58,.50,.33),smoothstep(.7,2.4,fwidth(s.x)+fwidth(s.y)));
   vec2 e=min(q,1.-q);c=mix(vec3(.25,.21,.13),shell,smoothstep(.012,.03,min(e.x,e.y)));
  }
  if(kind==0.||kind==6.){
   // 壁に沿う横座標は、面の向きから取る。
   vec2 s=vec2(abs(n.y)>.5?P.x:dot(P.xz,normalize(vec2(n.z,-n.x)+1e-5)),P.y);
   float e=dot(fwidth(s),vec2(1.)),k=1.-smoothstep(.012,.07,e);
   if(k>0.&&P.y>1.5&&abs(n.y)<.5)c*=1.+k*.11*(trowel(s*1.4+vec2(.02,-.03))-trowel(s*1.4));
  }
  c*=mix(.705+.339*max(0.,dot(n,sun)),.263,on);
  // 夜は開店中の戸口から漏れる光。布は裏から透け、庇の下に淡く回る。
  if(kind==5.||kind==12.)c*=1.+on*1.35;
  if(kind==0.&&n.y<-.5&&P.y<3.1)c*=1.+on*1.6;
  if(kind==3.){
   c=mix(vec3(.26,.235,.226),atmosphere(reflect(-v,n)),.14+.46*pow(1.-abs(dot(n,v)),3.));
   if(P.y<2.95)c=mix(c,vec3(.78,.67,.50)*(.62+.3*soft(vec2(q.x*3.,P.y*1.7)))*(P.y>1.9?1.:.8),on*.72);
  }
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
 within(mat,'printMap',tex.image,{flip:false})
 function release(){
  mat.removeEventListener('dispose',release)
  if(!--page.users){tex.dispose();prints.delete(light)}
 }
 mat.addEventListener('dispose',release)
 function add(part,name){
  const m=new T.Mesh(part.geometry(),mat)
  m.name=name;m.userData.group=27
  m.position.set(-728.809,0,-524.317);m.rotation.y=Math.atan2(.83148003,.55555464)
  meshes.push(m)
  return m
 }
 for(let i=0;i<a.length;i+=3){
  // 元の平らな屋根の面。
  let flat=true
  for(let j=i;j<i+3;j++){const x=p.getX(a[j])+728.809,z=p.getZ(a[j])+524.317;flat&&=p.getY(a[j])>7&&Math.abs(.55555464*x-.83148003*z)<20.6&&Math.abs(.83148003*x+.55555464*z)<11.4}
  if(flat)old.push(i/3)
 }
 for(const f of old)a[f*3+1]=a[f*3+2]=a[f*3]
 g.index.needsUpdate=true
 add(s,'K169 くら寿司正面')
 if(near){add(shut,'K169 くら寿司の閉じた戸').userData.kuraClosed=true;kuraVisit(meshes,light)}
}

// 169の外周。戸口と店内の歩ける所は kura-visit.js の間取りが決める。
// 横の通路は確保し、上方の庇は歩行者の衝突対象から除く。
export function kuraBlocked(x,z){
 const a=x+728.809,b=z+524.317
 if(Math.abs(a)>25||Math.abs(b)>27)return false
 const w=kuraWay(x,z)
 if(w!==undefined)return !w
 const u=.55555464*a-.83148003*b,d=.83148003*a+.55555464*b
 return Math.abs(u)<=20.54&&d>=-11.315&&d<9.98
}
