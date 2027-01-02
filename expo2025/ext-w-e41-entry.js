// 東ゲート西棟（E41）の駅前側のトイレ入口。灰色の石目の外壁、鋼板の枠、前室、案内板4枚、消火器、呼び出し、点字ブロック、溝。
// 個人の動画 PXMv3M3PKEI の425.7秒、429.4秒、430.75秒の3か所からカメラを解いて測った（1211画素幅で平均約4画素）。
// 座標は [u,d]（m）。u は駅から見て右、d は駅側が正。原点は yumeshima-restroom.js の point と同じ。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {finish} from './gate-room-kit.js'
import {surfaces} from './ext-w-metal.js'
import {letterSheet,picto} from './ext-common-l-print.js'
export const entry={left:28.04,mid:[29.65,29.85],right:31.465,top:2.36,face:-.44,ceiling:2.49,men:-2.25,back:-3.1,far:-5.5,turn:28.,women:29.6,side:31.64}
const E=entry,W0=37.4908
const steel=0xa2a2a1,shade=0x38373b,black=0x24262b,white=0xd8d7d3,grey=0x9b9b98
// 案内板4枚と荷物の札: 左, 右, 下, 上, 面の奥行き
export const boards={
  外:[27.186,27.814,.43,2.435,-.38],男:[27.285,27.885,.57,2.47,E.men+.036],女:[28.89,29.49,.57,2.47,E.back+.036],車椅子:[31.42,32.02,.57,2.47,E.far+.036],荷物:[31.53,32.15,1.935,2.385,-.418]
}
const PW=540,PH=1750,at={外:[0,0],男:[540,0],女:[1080,0],車椅子:[1620,0],荷物:[0,PH]},size={荷物:[540,392]}
const TW=2160,TH=PH+400,cream='#eceae4',ink='#24262b',red='#c5323f',blue='#1f3a66',dim='#c9c7c0'
// 板の中は、正面に直した動画のコマの 208×674 画素で書く。
function person(p,x,y,h,col,skirt){
  const {c}=p;c.save();c.translate(x,y);c.scale(h/212,h/212)
  p.oval(0,15,15,15,col)
  if(skirt)p.shape(col,'M-18 36H18Q31 37 35 50L47 114Q41 122 35 115L22 69L32 144H12V205Q0 221-12 205V144H-32L-22 69L-35 115Q-41 122-47 114L-35 50Q-31 37-18 36Z')
  else p.shape(col,'M-23 36H23Q40 37 41 54V118Q35 126 29 118V63H24V210Q14 219 4 210V129H-4V210Q-14 219-24 210V63H-29V118Q-35 126-41 118V54Q-40 37-23 36Z')
  c.restore()
}
const chip=(p,x,y,s=12)=>p.round(x,y,s,s,1.6,dim)
function plate(p,x,y,w,h){p.round(x,y,w,h,5,cream)}
// 四角い色つきの図は、並びを読み切れないので白い枠と黒い地だけ（未確認）。
function code(p,x,y,s){p.box(x,y,s,s*1.05,cream);p.box(x+s*.1,y+s*.12,s*.8,s*.82,'#17181b')}
function outside(p){
  const {line,text}=p
  code(p,53,16,93);plate(p,33,133,132,138);person(p,76,152,100,ink,true);person(p,122,152,100,ink,false)
  text('トイレ',72,279,60,21,cream,600);text('Toilets',79,303,43,10,cream,500)
  line(cream,1.4,'M97 361V321H143V436H52V361H97V412M97 412H84M110 412H143M110 412V436')
  person(p,75,381,17,cream,false);person(p,120,346,17,cream,true);chip(p,116,421,11);chip(p,131,421,11);chip(p,131,398,11)
  const L=[['女','女性用トイレ',49],['男','男性用トイレ',49],['車椅子','バリアフリートイレ',56],['こども','こども用トイレ',49],['オストメイト','オストメイト用設備／オストメイト',98]]
  const R=[['ベビーチェア','ベビーチェア',43],['おむつ交換','おむつ交換台',44],['介助ベッド','介助用ベッド',43],['','',0]]
  for(const [x,rows]of [[33,L],[110,R]])rows.forEach(([k,ja,w],i)=>{
    const y=453+19*i
    if(k==='女'||k==='男'){p.round(x,y,16,16,1.6,cream);person(p,x+8,y+1.6,13,ink,k==='女')}else if(k)picto(p,k,x,y,16);else chip(p,x,y,16)
    if(ja)text(ja,x+19,y+2,w,7,cream,600)
  })
  p.round(101,575,61,47,3,cream)
}
function inside(p,kind){
  const {line,text}=p,top=kind==='男'?0:17
  if(kind!=='男')code(p,64,104,86)
  plate(p,36,189+top,132,120)
  if(kind==='車椅子'){p.c.save();p.c.beginPath();p.c.rect(38,191+top,128,116);p.c.clip();picto(p,'車椅子',42,186+top,122);p.c.restore()}
  else person(p,102,199+top,100,kind==='女'?red:blue,kind==='女')
  const [ja,w,en,v]={男:['男性用トイレ',128,'Men',26],女:['女性用トイレ',128,'Women',54],車椅子:['バリアフリートイレ',166,'Accessible Toilet',108]}[kind]
  text(ja,104-w/2,316+top,w,18,cream,600);text(en,104-v/2,338+top,v,10,cream,500)
  if(kind==='女'){
    line(cream,1.2,'M92 378H140V489H112V474M92 378V474H112M112 472H138M118 380V441M121 380V441M97 455V461H112')
    for(let i=0;i<9;i++)p.box(94,391+i*5.4,5,3.6,cream)
    for(let i=0;i<6;i++)p.box(133,417+i*5.4,5,3.6,cream)
    chip(p,94,380,7);chip(p,131,381,7);chip(p,110,441,13);chip(p,118,458,7);chip(p,121,466,12)
    for(const x of [66,106,146])chip(p,x,496,9)
    ;[['車椅子','バリアフリートイレ',57],['こども','こども用トイレ',46],['ベビーチェア','ベビーチェア',38],['おむつ交換','おむつ交換台',38]].forEach(([k,t,n],i)=>{picto(p,k,36,532+19.5*i,14);text(t,53,534+19.5*i,n,7,cream,600)})
  }else if(kind==='車椅子'){
    for(const [x,y]of [[56,396],[108,390],[134,400],[136,424],[122,446],[136,446]])chip(p,x,y,10)
    for(const x of [36,68,112,146])chip(p,x,470,6)
    for(let i=0;i<6;i++)chip(p,42,512+16.4*i,11)
  }else{
    for(const [x,y]of [[56,427],[132,384],[142,432]])chip(p,x,y,13)
    for(const x of [36,68,96,126,156])chip(p,x,468,5)
    for(let i=0;i<3;i++)chip(p,36,500+20*i,14)
  }
}
function luggage(p){
  const {box,line,shape,round,text}=p
  box(0,0,540,392,'#f1f2f4');shape('#d2333c','M66 168L176 74H232L150 144H262V192H150L232 262H176Z')
  shape('#17181b','M330 60H432A34 34 0 1 1 432 88H398V108H380V88H362V108H344V88H330Z');p.oval(466,74,11,11,'#f1f2f4')
  round(322,124,164,140,8,'#17181b');round(348,166,112,74,8,'#f1f2f4');line('#f1f2f4',9,'M384 166V148H424V166')
  text('Luggage Locker',26,296,488,54,'#17181b',600)
}
function paint(p){
  const {c,box}=p;box(0,0,TW,TH,ink)
  for(const k of ['外','男','女','車椅子']){
    c.save();c.translate(...at[k]);c.beginPath();c.rect(0,0,PW,PH);c.clip();c.scale(PW/208,PH/674);k==='外'?outside(p):inside(p,k);c.restore()
  }
  c.save();c.translate(...at.荷物);luggage(p);c.restore()
}
export const tiles={
  // 点状ブロックの帯: [u0,u1,d0,d1]。駅前の線状の列は tactile.js の本線。
  点:[0,-1.25].flatMap(s=>[[28.5,29.4,0,.3],[28.5,29.1,.3,.7],[28.5,29.4,.7,1.],[28.5,29.4,1.76,2.06],[28.5,29.4,2.38,2.98]].map(([a,b,c,d])=>[a+s,b+s,c,d])),
  線:[0,-1.25].map(s=>[28.85+s,29.15+s,2.06,2.38]),
  屋内:[[27.42,27.72,-1.9,-1.6],[29.12,29.42,-3.06,-2.76],[31.65,31.95,-5.46,-5.16]]
}
export function stationEntry(scene,light,point,ground){
  const [cx,cz]=point(29.5,-1),kit=workbench(scene,light,'E41 駅前のトイレ入口',cx,cz,24,ground)
  const {strip,pipe,surface}=kit,P=(u,d,y)=>{const [x,z]=point(u,d);return [x,y,z]}
  const h0=ground?ground(...point(29.5,.6)):0
  // 面の手前の位置 d から奥へ厚み t の壁。
  const wall=(a,b,y0,y1,d,color,kind='外壁',t=.12)=>strip(point(a,d-t/2),point(b,d-t/2),y0,y1,t,color,kind)
  const side=(u,d0,d1,y0,y1,color,kind,t=.1)=>strip(point(u,d0),point(u,d1),y0,y1,t,color,kind)
  const F=E.face
  wall(0,E.left-.015,-.04,2.96,F,0x56555a);wall(E.right+.015,W0,-.04,2.96,F,0x56555a);wall(E.left-.015,E.right+.015,E.top+.045,2.96,F,0x56555a)
  wall(E.mid[0]+.012,E.mid[1]-.012,.0,E.top,F-.03,0x56555a);wall(0,W0,2.97,4.36,0,0x656369,'外壁',.3)
  // 鋼板の枠。面から7cm出て、奥へ約40cm。
  for(const u of [E.left,E.mid[0],E.mid[1],E.right])side(u,F+.07,F-.33,0,E.top,steel,'普通',.016)
  for(const [a,b]of [[E.left,E.mid[0]],[E.mid[1],E.right]]){
    strip(point(a,F-.13),point(b,F-.13),E.top-.004,E.top+.012,.40,steel,'普通');strip(point(a,F-.13),point(b,F-.13),-.02,.013,.40,0x77787a,'普通')
  }
  strip(point(E.left-.008,F+.035),point(E.right+.008,F+.035),E.top+.012,E.top+.045,.07,steel,'普通')
  strip(point(E.mid[0],F+.02),point(E.mid[1],F+.02),0,.05,.07,0x505257,'鋼板')
  // 前室。左は男性用へ、中央の奥は女性用へ、右奥はバリアフリートイレへ続く。奥の部屋は作らない。
  const lit='灯の下',room=(a,b,d,y0=0,y1=E.ceiling)=>wall(a,b,y0,y1,d,white,lit,.1)
  const x0=25.7,x1=32.95,f0=F-.33
  room(x0,E.turn,E.men);side(E.turn-.05,E.men-.1,E.back,0,E.ceiling,white,lit)
  room(E.turn-.1,E.women,E.back);room(29.4,x1,E.far);side(E.side+.05,f0,-3.9,0,E.ceiling,white,lit);side(x1,-3.9,E.far,0,E.ceiling,white,lit);side(x0,f0,E.men,0,E.ceiling,white,lit)
  side(29.43,E.back-.1,-5.18,0,E.ceiling,0x232327,'普通',.06);side(29.45,-5.18,E.far,0,E.ceiling,white,lit)
  strip(point(E.side,-3.95),point(x1,-3.95),0,E.ceiling,.1,white,lit)
  strip(point(x0,f0+.02),point(x1,f0+.02),E.top+.012,E.ceiling+.1,.06,white,lit)
  strip(point(x0,f0+.02),point(E.left,f0+.02),0,E.top+.02,.06,white,lit);strip(point(E.right,f0+.02),point(x1,f0+.02),0,E.top+.02,.06,white,lit)
  strip(point(E.mid[0],f0+.02),point(E.mid[1],f0+.02),0,E.top+.02,.03,white,lit)
  const deck=(y,color,kind)=>surface([P(x0,f0+.05,y),P(x1,f0+.05,y),P(x1,E.far,y),P(x0,E.far,y)],[0,1,2,0,2,3,0,2,1,0,3,2],color,kind)
  deck(.012,0x767372,'床');deck(E.ceiling,0xcfcecb,lit)
  // 幅木
  const skirt=(a,b,d)=>wall(a,b,.012,.075,d+.008,grey,'普通',.01)
  skirt(x0,E.turn,E.men);skirt(E.turn,E.women,E.back);skirt(29.5,x1,E.far);side(E.side-.004,f0,-3.9,.012,.075,grey,'普通',.01);side(E.turn+.004,E.men,E.back,.012,.075,grey,'普通',.01)
  // 天井の小さい灯り
  for(const [u,d]of [[30.3,-4.6],[29.95,-1.9],[28.7,-1.9]])pipe(P(u,d,E.ceiling-.004),P(u,d,E.ceiling-.014),.038,0xf4f2ec,lit,14)
  // 消火器と白い台
  const v=E.back+.012
  wall(28.03,28.33,.012,.545,v+.012,0xeceae5,lit,.012);wall(28.03,28.33,.012,.03,v+.2,0xeceae5,lit,.19)
  const c=[28.18,v+.105]
  pipe(P(...c,.03),P(...c,.36),.062,0xb3242a,'普通',18);pipe(P(...c,.36),P(...c,.40),.045,0xb3242a,'普通',18);pipe(P(...c,.40),P(...c,.45),.017,0x26262a,'普通',10)
  strip(point(28.17,v+.105),point(28.29,v+.13),.452,.47,.018,0x26262a);strip(point(28.17,v+.105),point(28.27,v+.12),.425,.438,.016,0x26262a)
  const hose=[[28.17,.43],[28.105,.405],[28.092,.30],[28.10,.15]]
  for(let i=1;i<hose.length;i++)pipe(P(hose[i-1][0],v+.125,hose[i-1][1]),P(hose[i][0],v+.125,hose[i][1]),.009,0x1d1d20,'普通',7)
  // 右の壁の呼び出しの板。赤い丸い押し釦と、上の細い溝。
  const w=E.side-.008
  side(w,-2.26,-1.96,1.,1.385,0xeceae5,lit,.016);pipe(P(w-.008,-2.13,1.10),P(w-.02,-2.13,1.10),.048,0xb52a2c,'普通',18)
  for(let i=0;i<9;i++)side(w-.009,-2.2,-2.04,1.215+i*.015,1.219+i*.015,0x9c9b96,'普通',.002)
  // 黒いカメラと、足元の電源の箱
  pipe(P(31.72,F,2.6),P(31.72,F+.12,2.58),.035,0x1d1d20,'普通',10);pipe(P(31.74,F+.12,2.585),P(31.55,F+.27,2.525),.042,0x222226,'普通',14)
  wall(27.60,27.70,.19,.31,F+.05,0x202024,'普通',.05)
  // 案内板の厚み
  for(const [k,[a,b,y0,y1,d]]of Object.entries(boards))wall(a,b,y0,y1,d-.016,k==='荷物'?0xe6e7e8:black,'普通',k==='外'?.05:.018)
  // 点字ブロック。30cm角、点状と線状。
  const quad=(a,b,c0,c1,y,color,kind)=>surface([P(a,c0,y),P(b,c0,y),P(b,c1,y),P(a,c1,y)],[0,1,2,0,2,3,0,2,1,0,3,2],color,kind)
  const area=([a,b,c0,c1],y,dots)=>{
    const n=Math.round((b-a)/.3),m=Math.max(1,Math.round((c1-c0)/.3)),p=(b-a)/n,q=(c1-c0)/m
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const s=a+i*p,t=c0+j*q;quad(s+.0015,s+p-.0015,t+.0015,t+q-.0015,y,0xb29372)
      if(dots)for(let e=0;e<5;e++)for(let f=0;f<5;f++){const g=[s+p*(e+.5)/5,t+q*(f+.5)/5];pipe(P(...g,y),P(...g,y+.005),.0105,0xb99a78,'普通',6)}
      else for(let e=0;e<4;e++){const g=s+p*(e+.5)/4;pipe(P(g,t+.015,y+.0025),P(g,t+q-.015,y+.0025),.0085,0xb99a78,'普通',6)}
    }
  }
  for(const r of tiles.点)area(r,h0+.009,true);for(const r of tiles.線)area(r,h0+.009,false);for(const r of tiles.屋内)area(r,.017,true)
  // 溝。細い桟が並ぶ鋼の蓋を2列。動画で見えた範囲だけ。
  quad(25.9,33.3,1.2,1.48,h0+.004,0x2b2c2e);for(const d of [1.195,1.34,1.485])strip(point(25.9,d),point(33.3,d),h0,h0+.009,.012,0x8c8d8c)
  for(let u=25.92;u<33.3;u+=.032)quad(u,u+.012,1.2,1.48,h0+.0075,0x858684)
  const out=finish(kit.end());surfaces(out.group,[lit])
  out.group.add(signs(light,point,out.group.position))
  return out
}
function signs(light,point,origin){
  const A=[],C=[],U=[],J=[]
  for(const [k,[a,b,y0,y1,d]]of Object.entries(boards)){
    const i=A.length/3,[x,y]=at[k],[w,h]=size[k]||[PW,PH]
    for(const [u,Y,s,t]of [[a,y0,0,1],[b,y0,1,1],[b,y1,1,0],[a,y1,0,0]]){
      const q=point(u,d);A.push(q[0]-origin.x,Y,q[1]-origin.z);C.push(.82,.82,.82);U.push((x+(s?w-1:1))/TW,(y+(t?h-1:1))/TH)
    }
    J.push(i,i+1,i+2,i,i+2,i+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
  const print=letterSheet({w:TW,h:TH,draw:paint,near:3,mid:14,fine:1.2,flipY:false})
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name='E41 駅前のトイレの案内板';print.attach(m)
  return m
}
