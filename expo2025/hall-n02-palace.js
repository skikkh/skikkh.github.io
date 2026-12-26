// C-108 景福宮。瓦の軒が付いた注文台、木の壁、韓紙の灯籠と四角い吊り灯、大きな太極旗。
import {K} from './hall-n02-kit.js'
import {F,CEIL,P3,EAST,TOP} from './hall-n02-plan.js'
import {HEAD} from './hall-n02-front.js'
import {box3,beams,columns,air,duct,spots,rail,bulb,sheetWall} from './hall-n02-shell.js'
export function palace({b,d,fx,p,r,mobile}){
  const l=P3+.06,e=EAST-.06,f=TOP-.012,back=-8.6,wood=0xd9b583,dark=0x2b2a2d,pine=0xdba862,n=mobile?10:16
  box3(b,l,e,back,f,{floor:[0x8c8780,K.concrete],ceil:0x504d49,left:[wood,K.panel,.46],right:[0xcdb189,K.panel,.46],back:[0xd3b68a,K.panel,.30]})
  sheetWall(b,l,e,TOP-.10,HEAD,CEIL,0x3a383a)
  beams(b,l,e,back,f,[11.2,7.6,4.6,1.2,-2.2],1.8);columns(b,fx,3,(u)=>u>49)
  duct(b,[[46.2,3.5,-8],[46.2,3.5,4],[47.6,3.5,8],[47.6,3.5,13.2]],.15,mobile?8:12);duct(b,[[42.9,3.52,-4],[42.9,3.52,13.2]],.10,mobile?6:10)
  air(b,[[45.6,9.6],[45.6,1.4],[51.4,.4],[45.6,-6.4]])
  for(const u of [43.05,47.6])rail(b,[u,-4],[u,13.2],dark,3.36)
  const lamps=[];for(let v=-3.6;v<13;v+=mobile?2.6:1.3)lamps.push([47.6,v]);spots(b,lamps,0x232326,0xffefd2,mobile?5:8)
  // 西の壁の画面と木枠の文様。
  const west=(q,v,w,y,h,off,g=1)=>p.hang(q,[l,v+w/2],[l,v-w/2],y,h,off,g)
  for(const v of [2.35,.45]){b.slab(l,l+.05,v-.78,v+.78,1.52,2.44,0x17171a,K.plastic);b.slab(l+.05,l+.053,v-.74,v+.74,1.56,2.40,0x2a3238,K.plastic)}
  for(const [q,v] of [['motif',8.55],['motifB',-2.05]]){b.slab(l,l+.045,v-1.05,v+1.05,1.38,2.48,0x7a5232,K.wood);west(r[q],v,1.98,1.41,2.45,.049,.75)}
  // 注文台。波打つ石目の腰と松の天板、四隅の柱。
  const U=49.55,N=4.75,S=11,face=U
  b.slab(U,e,N,S,F,.98,0xb9b2a6,K.slate,0,13);b.slab(U-.12,e,N-.02,S+.12,.98,1.03,pine,K.wood,1)
  b.slab(U+.62,e,N+.2,S-.62,.99,1.032,0x8c8c8a,K.metal,0,16);fx.under(U,(N+S)/2,.9,S-N+.5,.4);fx.under((U+e)/2,S,e-U+.4,.9,.36)
  // 台の内側の壁。北は割肌の石、東は木のパネル。
  b.slab(U,e,N-.10,N,F,2.6,0xc9bda9,K.split,0,20);b.slab(U,e,N-.22,N-.10,F,3.1,0x8f7252,K.panel,.3,19)
  // 角の柱は下が臙脂、上が彩色の帯。
  b.box(49.52,4.6,F,CEIL,.26,.26,0x7b2a26);for(const [a,c] of [[[49.39,4.73],[49.65,4.73]],[[49.65,4.47],[49.39,4.47]],[[49.39,4.47],[49.39,4.73]]])p.hang(r.column,a,c,1.75,2.62,.004)
  b.box(U+.1,S-.1,1.03,2.55,.10,.10,0x7b2a26,K.wood,1);b.slab(e-.12,e,S-.12,S,1.03,2.55,0x7b2a26,K.wood,1)
  // 瓦の軒。西と南に出る。軒裏は彩色、軒先に丸瓦が並ぶ。
  const oy=2.52,ox=49.2,os=S+.38,ry=3.16,rx=U+.62,rs=S-.62
  b.quad([ox,oy,N-.05],[ox,oy,os],[rx,ry,rs],[rx,ry,N-.05],0x2c2c30);b.quad([ox,oy,os],[e,oy,os],[e,ry,rs],[rx,ry,rs],0x2c2c30)
  b.quad([ox,oy-.02,os],[ox,oy-.02,N-.05],[rx,oy+.14,N-.05],[rx,oy+.14,rs],0x3a7a4c);b.quad([e,oy-.02,os],[ox,oy-.02,os],[rx,oy+.14,rs],[e,oy+.14,rs],0x3a7a4c)
  b.slab(ox,ox+.05,N-.05,os,oy-.05,oy+.01,0x8a2f28,K.wood,0,41);b.slab(ox,e,os-.05,os,oy-.05,oy+.01,0x8a2f28,K.wood,0,37)
  b.slab(rx-.05,e,N-.05,rs+.05,ry,ry+.12,0x242428,K.matte)
  const tile=(a,c)=>{b.rod(a,c,.052,0x37373c,K.matte,0,mobile?5:8)},gap=mobile?.42:.21
  for(let v=N+.05;v<os-.05;v+=gap){const t=Math.max(0,Math.min(1,(os-v)/(os-rs)));tile([ox,oy+.045,v],[ox+(rx-ox)*t,oy+.045+(ry-oy)*t,v])}
  for(let u=ox+.12;u<e;u+=gap){const t=Math.max(0,Math.min(1,(u-ox)/(rx-ox)));tile([u,oy+.045,os],[u,oy+.045+(ry-oy)*t,os+(rs-os)*t])}
  tile([ox,oy+.06,os],[rx,ry+.06,rs])
  for(let v=N+.05;v<os-.05;v+=gap){d.disc(ox-.002,oy+.045,v,.066,.012,[-1,0],0x2b2320,K.matte,0,mobile?8:14);p.hang(r.end,[ox,v-.062],[ox,v+.062],oy-.017,oy+.107,.016)}
  for(let u=ox+.12;u<e;u+=gap){d.disc(u,oy+.045,os+.002,.066,.012,[0,1],0x2b2320,K.matte,0,mobile?8:14);p.hang(r.end,[u-.062,os],[u+.062,os],oy-.017,oy+.107,.016)}
  // 軒裏の彩色の板。
  for(let i=0;i<4;i++){const v=N+i*(os-N)/4,w=(os-N)/4;p.hang(r.eave,[ox+.20,v],[ox+.20,v+w],oy-.16,oy+.06,.002)}
  for(let i=0;i<3;i++){const w=(e-ox-.2)/3,u=ox+.2+i*w;p.hang(r.eave,[u,os-.20],[u+w,os-.20],oy-.16,oy+.06,.002)}
  b.slab(ox+.20,ox+.215,N,os-.2,oy-.16,oy+.06,0x3a7a4c,0,0,10);b.slab(ox+.2,e,os-.215,os-.20,oy-.16,oy+.06,0x3a7a4c,0,0,5)
  // 献立の画面。西の三枚、南の一枚。
  const my=1.86,mh=2.32;['m3','m2','m1'].forEach((q,i)=>{const v=N+.25+i*1.68,w=1.58;b.slab(U+.02,U+.07,v,v+w,my-.02,mh+.02,0x1c1c20,K.plastic);p.hang(r[q],[U+.02,v+.01],[U+.02,v+w-.01],my,mh,.004,1)})
  b.slab(50.2,51.75,S-.07,S-.02,my-.02,mh+.34-.02,0x1c1c20,K.plastic);p.hang(r.m4,[50.22,S-.02],[51.73,S-.02],my-.10,mh+.26,.004,1)
  p.hang(r.price,[52.2,S-.02],[52.85,S-.02],1.95,2.35,.01);b.rod([52.1,2.42,S-.04],[53,2.42,S-.04],.01,dark,K.metal,0,5)
  // 奥の区画を分ける木の下がり壁、低い仕切り。
  b.slab(l,49.4,-4.52,-4.42,2.45,CEIL,wood,K.panel,.46,37);p.hang(r.flowerA,[43.0,-4.42],[44.5,-4.42],2.78,3.58,.02);p.hang(r.flowerB,[46.0,-4.42],[47.5,-4.42],2.78,3.58,.02)
  b.slab(l,43.62,-5.06,-4.90,F,1.12,0xb98f5c,K.panel,.3,31);b.slab(43.48,43.62,-7.7,-4.9,F,1.12,0xb98f5c,K.panel,.3,31)
  // 北東の暗い壁。
  b.slab(49.4,e,-4.62,-4.42,F,CEIL,0x4c443d,K.matte,0,13);p.hang(r.wall,[50.3,-4.42],[52.9,-4.42],1.86,2.79,.008)
  // 北の壁の橙がかった扉板と厨房の窓。
  for(const u of [41.9,43.1]){b.slab(u-.5,u+.5,back,back+.05,F,2.25,0xb0683a,K.wood,1,21);b.rod([u-.42,.3,back+.055],[u+.42,2.0,back+.055],.012,0x8a4c28,K.wood,0,4);b.rod([u+.42,.3,back+.055],[u-.42,2.0,back+.055],.012,0x8a4c28,K.wood,0,4)}
  b.slab(46.9,49.3,back,back+.03,1.02,2.05,0xece4d2,K.glow,.62,4);b.slab(46.8,49.35,back,back+.30,.98,1.02,0xb9bcbd,K.metal);b.slab(46.8,49.35,back,back+.08,2.05,2.12,0x6b4a30,K.wood)
  for(const u of [46.86,48.1,49.32])b.slab(u-.03,u+.03,back,back+.08,1.02,2.05,0x6b4a30,K.wood)
  // 戸の内側の上に掛けた太極旗。
  p.both(r.taegeuk,[45.78,TOP-.16],[48.02,TOP-.16],2.12,3.62,.004);b.rod([45.7,3.63,TOP-.16],[48.1,3.63,TOP-.16],.012,0xb9b7b0,K.metal,0,6)
  // 韓紙の灯籠。注文台の前に五つ。
  const wood2=0x5a3420,cols=[0xf08a9c,0x93c86a,0xf2dca6]
  ;[11.35,9.7,8.05,6.4,4.75].forEach((v,i)=>{const u=48.62,y=2.42,w=.26,h=.34
    for(let j=0;j<4;j++){const s=[[1,0],[0,1],[-1,0],[0,-1]][j],c=cols[(i+j)%3];for(let k=0;k<2;k++)d.box(u+s[0]*w/2,v+s[1]*w/2,y+k*h/2,y+(k+1)*h/2,s[0]?.004:w,s[0]?w:.004,k?cols[(i+j+1)%3]:c,K.paper,1.0,0,s[0]?10:5)}
    for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])d.box(u+x*w/2,v+z*w/2,y-.03,y+h+.03,.018,.018,wood2,K.wood,1,0,15)
    for(const q of [y-.01,y+h/2,y+h])for(const s of [[1,0],[0,1],[-1,0],[0,-1]])d.box(u+s[0]*w/2,v+s[1]*w/2,q-.006,q+.006,s[0]?.016:w,s[0]?w:.016,wood2,K.wood)
    d.lathe(u,v,[[.21,y+h+.02],[.12,y+h+.07],[.03,y+h+.12]],0x3a2a22,K.matte,0,4);d.rod([u,y+h+.12,v],[u,3.42,v],.005,dark,K.matte,0,4);d.rod([u,y-.03,v],[u,y-.22,v],.008,0xc8463c,K.matte,0,4)})
  // 西の客席の上の四角い灯り。無地と文様入りが並ぶ。
  const shade=(u,v,y,w,h,art)=>{d.box(u,v,y,y+h,w-.01,.34,0xf3dfb4,K.paper,art?.78:.98,0,15);d.box(u,v,y+.01,y+.02,w-.03,.32,0xffeec8,K.glow,.95,0,32);for(const q of [y,y+h])for(const s of [-1,1])d.box(u,v+s*.17,q-.008,q+.008,w,.014,0x9a7040,K.wood);for(const s of [-1,1])d.rod([u+s*w*.35,y+h,v],[u+s*w*.35,3.42,v],.004,dark,K.matte,0,4)
    if(art){p.hang(r.lampArt,[u-w/2,v+.17],[u+w/2,v+.17],y,y+h,.004,.8);p.hang(r.lampArt,[u+w/2,v-.17],[u-w/2,v-.17],y,y+h,.004,.8)}}
  ;[12.2,10.42,8.64,6.86,2.72,.94,-.84,-2.62].forEach((v,i)=>{shade(41.98,v,i%2?2.36:2.24,.98,.30,false);shade(44.12,v,i%2?2.26:2.38,1.18,.25,i%2===0)})
  for(const [u,v,y] of [[47.0,11.6,2.62],[47.0,8.3,2.68],[47.0,5.2,2.62],[47.0,1.9,2.66],[50.5,12.05,2.56],[52.3,12.05,2.56],[52.2,2.62,2.5],[52.2,.84,2.5],[52.2,-.94,2.5],[52.2,-2.72,2.5],[42.1,-6.6,2.5],[45.6,-6.6,2.5]])bulb(d,u,v,y,dark,.062,mobile?6:10)
  // 台の上。レジ、瓶、青白の機械。
  for(const v of [9.7,7.9]){d.box(U+.36,v,1.03,1.10,.30,.34,0x2a2a2e,K.plastic);d.box(U+.42,v,1.10,1.36,.03,.36,0x18181c,K.plastic)}
  d.box(U+.24,6.2,1.03,1.36,.26,.22,0x1d5fb0,K.plastic);p.hang(r.machine,[U+.11,6.09],[U+.11,6.31],1.04,1.32,.004,.3)
  for(let i=0;i<(mobile?6:14);i++){const u=50.3+i*(mobile?.5:.22);d.cyl(u,S-.35,1.03,1.22,.034,.034,[0x3b7a4a,0xd8d2c2,0x8a5a2a][i%3],K.plastic,0,8,1);d.cyl(u,S-.35,1.22,1.30,.016,.013,0xd8d2c2,K.plastic,0,6,1)}
  // 入口の品書き台、黄緑の電子掲示、黒い足拭き。
  d.slab(47.96,48.46,12.56,12.74,F,.06,dark,K.metal);d.rod([48.21,.06,12.65],[48.21,1.02,12.62],.022,dark,K.metal,0,6);d.quad([47.84,.98,12.80],[48.58,.98,12.80],[48.58,1.36,12.46],[47.84,1.36,12.46],0xe6e2d8,K.plastic)
  p.lay(r.stand,[[47.86,.992,12.797],[48.56,.992,12.797],[48.56,1.364,12.464],[47.86,1.364,12.464]],[0,.67,.74]);for(const u of [48.02,48.40])p.lay(r.end,[[u-.06,1.33,12.50],[u+.06,1.33,12.50],[u+.06,1.42,12.42],[u-.06,1.42,12.42]],[0,.67,.74]);fx.under(48.21,12.62,.85,.5,.34)
  d.slab(48.62,49.06,3.42,3.62,F,1.92,0x18181b,K.plastic);p.hang(r.digital,[48.66,3.62],[49.02,3.62],.92,1.78,.004,1);fx.under(48.84,3.52,.7,.42,.34)
  d.slab(46.0,47.8,12.3,13.45,.019,.027,0x29282b,K.mat,0,31)
  for(const v of [12.2,8.64,2.72,-.84])for(const u of [41.98,44.12]){d.box(u-.2,v,.75,.86,.16,.11,pine,K.wood);d.cyl(u,v+.06,.75,.84,.03,.026,0x9a2a22,K.plastic,0,8,1)}
  // 東の窓際。大きなソフトクリームの立体。
  d.lathe(53.8,13.2,[[.17,.10],[.19,.13],[.265,.72],[.335,.78],[.335,.86],[.30,.88]],0xe39a2e,K.tile,.09,mobile?12:22);d.cyl(53.8,13.2,F,.10,.20,.20,0xd8d4cc,K.plastic,0,n)
  for(let i=0;i<5;i++)d.ball(53.8,.93+i*.105,13.2,.30-i*.052,0xf6e3da,K.plastic,0,mobile?12:20,6,.085);d.lathe(53.8,13.2,[[.085,1.40],[.05,1.49],[.012,1.56]],0xf6e3da,K.plastic,0,n);fx.under(53.8,13.2,.85,.85,.34)
  const win=(q,a,c,y,h,both=true)=>both?p.both(q,[a,TOP],[c,TOP],y,h,.007):p.hang(q,[a,TOP],[c,TOP],y,h,.007)
  const w=(54.335-47.86)/7,pane=i=>47.86+w*i
  win(r.wifi,pane(0)+.08,pane(0)+.20,1.62,1.78);win(r.paper,pane(0)+.28,pane(0)+.48,1.40,1.655);win(r.cold,pane(0)+.42,pane(0)+.80,1.62,2.18);win(r.mug,pane(0)+.42,pane(0)+.82,.98,1.57);win(r.small,pane(0)+.10,pane(0)+.36,1.84,2.08);win(r.name,pane(3)+.12,pane(4)-.10,1.80,1.98)
  win(r.robeA,pane(2)+.10,pane(3)-.10,.42,2.21);win(r.robeB,pane(3)+.10,pane(4)-.10,.42,2.21);win(r.kfood,pane(4)+.05,pane(5)-.05,.40,2.30);win(r.master,pane(5)+.05,pane(6)-.05,.40,2.29)
  // 戸の左の献立と、ガラスの白い店名。
  const q=(45.94-36.91)/10,left=i=>45.94-q*i
  win(r.tall,left(2)+.10,left(1)-.10,.72,2.30);win(r.pot,left(3)+.10,left(2)-.10,.72,2.30);win(r.card,left(4)+.06,left(4)+.42,1.30,1.74);win(r.cardB,left(4)+.48,left(3)-.06,1.30,1.74);win(r.card,left(4)+.48,left(3)-.06,.80,1.24);win(r.cardB,left(4)+.06,left(4)+.42,.80,1.24)
}
