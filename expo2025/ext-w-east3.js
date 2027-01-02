// 東ゲート東棟3（E33）の通路側のトイレ入口（トイレ担当W）。濃い灰青の枠、案内板2枚、縦樋、灰色の盤、点字ブロック、溝。
// 寸法は会期中（2025年4月、曇り）の来場者の写真から撮影位置を解いて測り（ずれ平均0.7画素）、公式VR East-001（開場前）と照合した。
// u と v は plan(605,-69,39.15) のm。壁の外面は v=-7.52、通路側が負。写真は貼らない。
import {guideBoard,tools} from './ext-w-guide-maps.js'
const W=-7.52,F=W-.03
const steel=0x42464b,black=0x1b1b1e,wallIn=0xb7b3a8,pipeTone=0x6d7979,boxTone=0x585e65,yellow=0xb99a7a,ridge=0xc1a282,blank='#e6e9e5'
export const doors=[[-13.59,-12.12],[-11.87,-10.36],[-10.13,-8.645]]
// 案内板: 左, 右, 下, 上
export const guides={入口:[-13.81,-14.36,.57,2.31],角:[-25.32,-25.88,.5,1.78]}
export const tiles={点:[],線:[]}
// 主線（tactile.js、v=-10.61）から壁へ。戸の中心は写真で2か所、棟の角は公式VRで1か所。
for(const u of [-12.66,-13.92,-25.87]){
  tiles.点.push([u-.45,u+.45,-7.94,-7.64],[u-.45,u+.45,-9.26,-8.96],[u-.45,u+.45,-10.46,-10.16]);tiles.線.push([u-.15,u+.15,-10.16,-9.26])
}
const size=[550,1740]
function guide(p){
  const {box,round,line}=p,{figure}=tools(p)
  box(0,0,...size,'#26262a')
  // 色の四角が並ぶ札は、並びを読み切れないので白い枠と黒い地だけ（未確認）。
  round(143,43,241,250,8,blank);box(170,75,187,188,'#1d1d20')
  round(97,342,339,348,14,blank);figure('女',208,388,268,'#26262a');figure('男',325,388,268,'#26262a')
  p.text('トイレ',198,711,152,50,'#f2f3f0',600);p.text('Toilets',207,767,126,32,'#f2f3f0',500)
  // 間取りは写真で形の分かる外枠だけ。
  line(blank,4,'M89 866H432V928H304V1052H437V928M100 930H214V1058H94Z')
  for(const [x,y]of [[119,1137],[120,1187],[124,1237],[125,1286],[128,1335],[319,1138],[322,1186],[325,1234],[327,1281]])round(x-21,y-18,42,36,4,blank)
  round(290,1478,152,122,8,blank)
}
const corner=p=>{p.box(0,0,560,1280,'#26262a')} // 開場前の1枚でしか写らず、中身は読めない（未確認）
export function eastEntry(kit,{front,side,aside},pos,ground){
  const P=(u,v,y)=>{const [x,z]=pos(u,v);return [x,y,z]},h=2.306
  // 前室。左の奥は写真で v=-5.18 の壁が u=-6 より先まで続く。その先の端は写らないので閉じる。
  const l=-13.77,r=-8.52,end=-5.95,back=-4.07,step=-5.18
  front(l,r,W+.06,h,2.59)
  side(l,W+.12,back,null,h,wallIn,.105);front(l-.05,-8.8,back,null,h,wallIn,.119,'普通')
  side(-8.74,step,back,null,h,wallIn,.119);front(-8.74,end,step+.06,null,h,wallIn,.119,'普通')
  side(end,W+.12,step+.1,null,h,wallIn,.105);front(r,end,W+.17,null,h,wallIn,.06,'普通')
  const loop=[pos(l,W+.14),pos(r,W+.14),pos(r,back),pos(l,back)],bay=[pos(r,W+.14),pos(end,W+.14),pos(end,step),pos(r,step)]
  for(const q of [loop,bay]){kit.slab(q,h,h+.092,0xd1d0cc,'普通');kit.slab(q,-.04,.008,0x767372,'床')}
  kit.slab([pos(l,W-.03),pos(r,W-.03),pos(r,W+.14),pos(l,W+.14)],-.04,.008,0x767372,'床')
  // 奥行き37cmの鋼板の枠3つ。隣り合う枠の間も同じ色の板で、写真では細い影に見える。
  let prev=l
  for(const [a,b]of doors){
    front(prev,a-.04,W+.05,null,h+.04,steel,.1,'普通')
    for(const x of [a-.02,b+.02])side(x,F,F+.37,null,h+.04,steel,.04)
    kit.strip(pos(a-.04,F+.185),pos(b+.04,F+.185),h,h+.04,.37,steel,'普通');front(a,b,F+.02,.0,.014,steel,.04,'普通')
    prev=b+.04
  }
  front(prev,r,W+.05,null,h+.04,steel,.1,'普通')
  // 軒先の下の黒い見切り
  front(-14.17,-8.25,W-.42,2.54,2.73,black,.024,'普通')
  // 縦樋。下で右へ曲がり、青い蓋。途中の白い角の栓。
  const v=W-.06,U=-14.785
  kit.pipe(P(U,v,2.6),P(U,v,.47),.039,pipeTone,'普通',16);kit.pipe(P(U,v,.49),P(U-.05,v,.42),.041,pipeTone,'普通',16);kit.pipe(P(U-.04,v,.425),P(U-.2,v,.4),.037,pipeTone,'普通',16);kit.pipe(P(U-.2,v,.4),P(U-.222,v,.397),.04,0x3d7f92,'普通',16)
  for(const y of [2.31,1.42,.5])kit.pipe(P(U,v,y-.03),P(U,v,y+.03),.043,pipeTone,'普通',16)
  kit.pipe(P(U,v,2.31),P(U-.1,v,2.305),.026,pipeTone,'普通',12);front(U-.158,U-.1,v+.028,2.277,2.333,0xe6e6e2,.056,'普通')
  // 庇の付いた灰色の盤。右の端と奥行きは公式VRから。白い札は途中までしか写らず無地（未確認）。
  const f=W-.45;kit.strip(pos(-16.55,W-.225),pos(-15.85,W-.225),.12,1.93,.45,boxTone,'普通',true)
  kit.strip(pos(-16.62,W-.26),pos(-15.78,W-.26),1.93,2.03,.52,boxTone,'普通');kit.strip(pos(-16.5,W-.2),pos(-15.9,W-.2),-.03,.12,.36,0x3a3b3e,'普通')
  front(-16.36,-16.1,f-.004,1.79,1.83,0xe4e5e2,.006,'普通')
  kit.pipe(P(-15.955,f,.965),P(-15.955,f-.03,.965),.03,0xa9abaa,'普通',16);kit.pipe(P(-15.955,f-.036,.97),P(-15.962,f-.036,.85),.013,0xb9bab8,'普通',10)
  // 案内板の厚み、棟の角の壁付けの灯
  for(const [a,b,y0,y1]of Object.values(guides))front(b,a,W-.027,y0,y1,black,.034,'普通')
  front(-26.42,-26.2,W-.08,1.6,1.79,black,.16,'普通')
  // 点字ブロック。30cm角。
  const high=(u,w)=>ground(...pos(u,w))+.017
  const quad=(a,b,c,d,lift,color)=>kit.surface([[a,c],[b,c],[b,d],[a,d]].map(([u,w])=>P(u,w,high(u,w)+lift)),[0,1,2,0,2,3,0,2,1,0,3,2],color,'普通')
  const area=([a,b,c,d],dots)=>{
    const n=Math.round((b-a)/.3),m=Math.round((d-c)/.3)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const s=a+i*.3,t=c+j*.3,y=high(s+.15,t+.15);quad(s+.002,s+.298,t+.002,t+.298,0,yellow)
      if(dots)for(let e=0;e<5;e++)for(let g=0;g<5;g++){const q=[s+.03+e*.06,t+.03+g*.06];kit.pipe(P(...q,y),P(...q,y+.005),.0105,ridge,'普通',6)}
      else for(let e=0;e<4;e++){const q=s+.0375+e*.075;kit.pipe(P(q,t+.012,y+.0025),P(q,t+.288,y+.0025),.0085,ridge,'普通',6)}
    }
  }
  for(const q of tiles.点)area(q,true);for(const q of tiles.線)area(q,false)
  // 溝。3列の細かい格子と、間の明るい桟2本、両脇の鋼の縁。自動販売機の下を通り、棟の角の手前まで。
  const A=-27.1,B=-5.5,lo=-8.5,hi=-8.12,step3=(hi-lo-.05)/3
  for(let u=A;u<B-.01;u+=1.8){
    const b=Math.min(B,u+1.8);quad(u,b,lo,hi,-.007,0x7d8586)
    for(let i=0;i<3;i++)quad(u+.004,b-.004,lo+.028+i*step3,lo+.022+(i+1)*step3,-.004,0x3e4446)
    for(let k=1;k<=2;k++)quad(u,b,lo+.02+k*step3,lo+.03+k*step3,-.002,0xb4baba)
  }
  for(let i=0;i<3;i++)for(let k=1;k<6;k++){const w=lo+.025+i*step3+k*step3/6;for(let u=A;u<B-.01;u+=3.6)quad(u,Math.min(B,u+3.6),w-.0025,w+.0025,-.002,0x788081)}
}
export function eastBoards(light,pos,group){
  for(const [name,[a,b,y0,y1]]of Object.entries(guides)){
    const P=(u,y)=>{const [x,z]=pos(u,W-.05);return [x,y,z]}
    group.add(guideBoard(light,[P(a,y0),P(b,y0),P(b,y1),P(a,y1)],name==='入口'?size:[560,1280],name==='入口'?guide:corner,'東棟3の案内板 '+name,group.position))
  }
}
