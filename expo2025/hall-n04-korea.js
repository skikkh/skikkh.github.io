// W43-D103 K-Restaurant & Café。灰茶の壁、赤と灰色の椅子、黒い傘の吊り灯り、奥の三つの開口。2025年9月の店内写真による。
import {F1} from './market-west-visit-plan.js'
import {FRONT,CEIL,korea as O,mark,posts,wTables,high,banners,frames,pendants,easel} from './hall-n04-plan.js'
import {K,y,overhead,pipe} from './hall-n04-kit.js'
import {hatch} from './hall-n04-kebab.js'
const BLACK=0x17171a,WALL=0xaaa297
export function koreaRoom(b,glass,p,B,fx,mobile){
  const {l,r,t,b:n,back,drop,head}=O,w=r-l,at=v=>l+v,c=(l+r)/2
  b.poly([[l-.05,FRONT-.02],[r+.06,FRONT-.02],[r+.06,back],[l-.05,back]],F1,0xb5ab98,K.concrete)
  b.quad([l,F1,t],[l,F1,head],[l,CEIL,head],[l,CEIL,t],WALL,K.spot,1.5);b.quad([r,F1,head],[r,F1,t],[r,CEIL,t],[r,CEIL,head],WALL,K.spot,1.5)
  for(const s of [l,r])b.quad([s,F1,head],[s,F1,back],[s,CEIL,back],[s,CEIL,head],0xd9d8d4,K.panel,.91)
  for(const [s,z] of posts)if(s>0)b.box(s,z,F1,CEIL,.34,.34,WALL,K.panel,.34)
  overhead(b,O,back,{rails:[l+.72,2.2,5.6,r-.72],ac:[[1.35,-12.4],[6.5,-12.4],[1.35,-7.6],[6.5,-7.6],[1.35,-1.9],[6.5,-1.9]],mobile,deck:0x56595c,beam:0x6d7276})
  // 銀色の電線管の束と、断熱材で包んだ太い風道。
  for(const d of mobile?[0,.34]:[0,.17,.34])b.rod([3.05+d,4.12,t+.4],[3.25+d*.8,4.08,head-.2],.05,0xb9bdc0,K.metal,0,8)
  const DUCT=0xc4c6c6;b.rod([4.35,4.38,t+.5],[4.45,4.32,head-.3],.30,DUCT,K.metal,0,mobile?9:14);if(!mobile)for(let z=t+.9;z<head-.4;z+=.55){const u=(z-t-.5)/(head-.8-t),q=[4.35+.10*u,4.38-.06*u];b.rod([...q,z],[...q,z+.05],.322,0xdcdddd,K.metal,0,14)}
  for(const z of [-9.9,-4.4])pipe(b,[[l+.1,4.3,z],[1.9,4.34,z+.2],[3.9,4.36,z+.1]],.13,DUCT,K.metal,9);for(const z of [-10.4,-5.1])pipe(b,[[4.8,4.34,z],[6.6,4.3,z-.2],[r-.1,4.28,z-.1]],.13,DUCT,K.metal,9)
  // 黒い傘に真鍮の首の吊り灯り。
  for(const [s,z] of pendants){const h=2.78;b.cyl(s,z,h,h+.085,.215,.12,BLACK,K.gloss,0,mobile?12:20,0);b.cyl(s,z,h+.085,h+.16,.12,.045,BLACK,K.gloss,0,mobile?10:14,0);b.cyl(s,z,h+.16,h+.27,.036,.03,0xc99a3c,K.metal,0,8);b.cyl(s,z,h+.012,h+.02,.17,.17,0xfff3da,K.glow,1.12,mobile?10:16,2);b.rod([s,h+.27,z],[s,CEIL-.4,z],.006,BLACK,0,0,4)}
  // 西の壁。二枚の縦の幕、線の上の町の影絵。
  for(const [a,q] of banners){p.hang(B.banner,[l,a],[l,q],y(1.05),y(3.32),.03);b.box(l+.03,(a+q)/2,y(3.32),y(3.35),.03,q-a+.04,0x3a3532);b.box(l+.03,(a+q)/2,y(1.02),y(1.05),.03,q-a+.04,0x3a3532)}
  b.box(l+.006,-4.0,y(1.425),y(1.45),.008,7.4,0x1d1c1f);p.hang(B.sky,[l,-4.45],[l,-.45],y(1.40),y(2.75),.012);p.hang(B.seoul,[l,-7.3],[l,-6.25],y(1.46),y(1.77),.012)
  // 東の壁の四枚の額。
  frames.forEach((z,i)=>{b.box(r-.014,z,y(1.93),y(2.49),.024,.42,0xc9cbcc,K.metal);p.hang(B.frame[i],[r-.026,z+.19],[r-.026,z-.19],y(1.95),y(2.47),.004)})
  // 奥の下がり壁と開口。左から返却の窓、幕、注文と受け渡しの台、暗い小部屋。
  b.box(c,head+.05,y(drop),CEIL,w,.1,WALL,K.panel,2.2,0,33);b.quad([l,F1,back],[r,F1,back],[r,CEIL,back],[l,CEIL,back],0xdedfdd,K.panel,.91)
  const wall=(a,q,lo,hi)=>b.box(at((a+q)/2),head+.05,y(lo),y(hi),q-a,.1,WALL,K.panel,2.2)
  wall(0,.5,0,drop);wall(.5,1.85,0,.92);b.box(at(1.18),head-.02,y(.92),y(.96),1.4,.34,0xc9ccce,K.metal);shelf(b,at(.55),at(1.8),head+.7);b.quad([at(.5),F1,head+.98],[at(1.85),F1,head+.98],[at(1.85),y(drop),head+.98],[at(.5),y(drop),head+.98],0x4a4d50)
  b.box(at(1.14),head-.03,y(2.18),y(2.44),.72,.03,BLACK);p.hang(B.guide,[at(.80),head-.047],[at(1.48),head-.047],y(2.2),y(2.42),.004,.25)
  for(let i=0;i<9;i++){const s=at(1.9)+i*.07,z=head+.02+(i%2)*.05;b.quad([s,y(.04),z],[s+.075,y(.04),head+.02+((i+1)%2)*.05],[s+.075,y(drop),head+.02+((i+1)%2)*.05],[s,y(drop),z],0xa5988f,K.cloth)}
  // 注文の台。木の腰、赤い帯の品書き、奥に厨房の棚と鍋。
  const a=at(2.55),q=at(6.55),m=n+.33;b.box((a+q)/2,m,F1,y(1.0),q-a,.58,0xc79a68,K.wood);b.box((a+q)/2,m-.02,y(1.0),y(1.04),q-a+.04,.68,0xe6e2da,K.gloss);fx.under((a+q)/2,F1,m-.1,q-a,.9,.34);b.box((a+q)/2,head-.02,y(2.3),y(drop),q-a,.05,0xc9302c);p.hang(B.strip,[a,head-.047],[q,head-.047],y(2.31),y(2.51),.004,.55)
  b.box(at(4.0),head-.06,y(2.56),y(2.84),.86,.03,BLACK);p.hang(B.guide,[at(3.59),head-.077],[at(4.41),head-.077],y(2.58),y(2.82),.004,.3);for(const s of [at(3.7),at(4.3)])b.rod([s,y(2.84),head-.06],[s,4.0,head-.06],.005,BLACK,0,0,4)
  for(const s of [a+.6,a+1.7]){b.box(s,m,y(1.04),y(1.06),.24,.2,BLACK);b.box(s,m+.05,y(1.06),y(1.29),.32,.02,BLACK,K.gloss)}for(let i=0;i<3;i++)b.box(a+2.5+i*.4,m,y(1.04),y(1.09+.03*i),.34,.3,[0xd9a43a,0xe9e4da,0x3d6fb0][i],K.gloss)
  shelf(b,a+.1,a+1.5,back-.3);shelf(b,a+1.7,q-.1,back-.3);b.box((a+q)/2,back-.95,F1,y(.86),q-a-.4,.6,0xc4c8ca,K.metal);for(let i=0;i<5;i++)b.cyl(a+.5+i*.72,back-.95,y(.86),y(1.06+.05*(i%2)),.15,.16,0xaeb3b6,K.metal,0,mobile?8:12)
  b.quad([a,y(2.36),head+.2],[q,y(2.36),head+.2],[q,y(2.36),back],[a,y(2.36),back],0xf4f3ee,K.glow,.55)
  for(const s of [q+.06,at(7.8)])b.box(s,head+.05,F1,y(drop),.13,.12,0x5b5650);b.quad([q+.1,F1,head+1.1],[at(7.8),F1,head+1.1],[at(7.8),y(drop),head+1.1],[q+.1,y(drop),head+1.1],0x2e2f33);shelf(b,q+.2,at(7.7),head+.9);b.cyl(at(7.3),head+.55,F1,y(1.02),.17,.17,0xb0252c,K.gloss,0,12)
  wall(7.86,w,0,drop);b.box(at(7.5),n+.14,F1,y(1.3),2.1,.06,0x1b1b1e,K.gloss)
  // 戸の左の二区画。店名の画面と光る品書きの台、硝子の大きな張り紙。
  const g=FRONT-.02,x=mark(10),z=mark(11);b.box(x+.5,g+.38,y(1.3),y(2.28),.94,.05,BLACK,K.gloss);p.hang(B.name,[x+.05,g+.35],[x+.95,g+.35],y(1.33),y(2.25),.004,1,.95);b.box(x+.5,g+.41,F1,y(1.3),.12,.05,BLACK,K.metal);b.box(x+.5,g+.42,F1,y(.03),.7,.4,BLACK,K.metal)
  {const [s,v]=easel,e=[[s-.29,y(.12),v-.2],[s+.29,y(.12),v-.2],[s+.29,y(1.0),v+.1],[s-.29,y(1.0),v+.1]];b.quad(...e.map(([i,j,k])=>[i,j-.012,k+.03]),0x8a9094);p.lay(B.led,e,[0,.3,-.95],1,.95);for(const u of [-.3,.3]){b.rod([s+u,y(.05),v-.22],[s+u,y(1.04),v+.11],.018,0xaeb4b7,K.metal,0,6);b.rod([s+u,y(.95),v+.1],[s+u,F1,v+.34],.014,0x7b8083,K.metal,0,5)}}
  p.both(B.yuk,[z+.10,g+.03],[z+.90,g+.03],y(.84),y(2.02),.005,.12);p.both(B.tag[0],[z+.12,g+.03],[z+.47,g+.03],y(.54),y(.82),.005,.12);p.both(B.tag[1],[z+.52,g+.03],[z+.87,g+.03],y(.54),y(.82),.005,.12)
  // 窓の内側の青い操作盤の付いた白い台。
  b.box(x+.3,-14.75,F1,y(.8),.4,.42,0xe9eaeb,K.gloss);b.quad([x+.11,y(.8),-14.96],[x+.49,y(.8),-14.96],[x+.49,y(1.22),-14.80],[x+.11,y(1.22),-14.80],0x2c5fae,K.gloss);b.box(x+.3,-14.76,y(.8),y(1.22),.38,.1,0x274f92,K.gloss)
  for(const [s,v] of wTables)fx.under(s,F1,v,1.0,1.6,.3);for(const [s,v] of high)fx.under(s,F1,v,.95,.95,.3)
}
function shelf(b,l,r,z){const w=r-l;for(let i=0;i<4;i++){const h=y(.7+i*.42);b.box((l+r)/2,z,h,h+.025,w,.36,0xb9bdc0,K.metal);const n=Math.max(2,Math.round(w/.22));for(let j=0;j<n;j++)b.box(l+w*(j+.5)/n,z-.03,h+.025,h+.12+.05*((i*3+j*5)%4),w/n*.74,.24,[0xe6e4de,0x8c9296,0xc94a34,0xd9b45a,0x3f4a52][(i*2+j)%5],K.pack,[0,0,1,1])}for(const s of [l,r])b.box(s,z,F1,y(2.0),.03,.36,0x9da2a5,K.metal)}
