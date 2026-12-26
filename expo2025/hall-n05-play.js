// 「遊んでい館？」。芝の円い遊具、クレーン機、カフェ、休憩の卓、スライムの体験場。会期写真（報道発表2025年4月、来場記2点）に写る物だけを置く。
// 写真の景品・乗り物・壁の人物は再現せず、同じ場所の量と色だけを示す。大型機は入口と館内の写真から折れ角の内側に置いた。円い菓子機の位置だけは推定。
import {T,K,Y,wall,overhead,cassette,duct,many,place,wooden,arch,flower,table} from './hall-n05-kit.js'
import {FD,TOP,CEIL,play,turf,pillar,south,pilaster,cranes,twin,sweets,mega,barrel,partition,cafe,fridge,bench,tower,picnic,slime,blocks,ropes,cafeDoor} from './hall-n05-plan.js'
const WHITE=0xe9e7e2,GREY=0xcac9c4,BLACK=0x1c1c1f,OLIVE=0xab9a55,WOOD=0xc4955c,PALE=0xd6b27c,GREEN=0x2f7a3e,PINE=0x174a38,PIPE=0xbfc2c0
const tones=[0xd9534a,0x4a86c8,0xf0c23a,0x58a867,0xe88fa8,0xf2f0ea,0x8a6bb0,0xef8a3c]
const pick=(i,a=tones)=>a[(i*7+((i*i)>>2))%a.length]
export function playShell(b,mobile){
  b.poly(play,FD,0xd3d1ca,K.concrete)
  // 戸口から東の壁沿いは板の床。入口の写真では、戸の左端から奥へまっすぐ境目が伸びる。足元に黒い敷物。
  b.poly([[4.8,-7.93],[8.3,-7.93],[8.3,4.7],[6.3,4.7],[6.3,-3.2],[4.8,-4.3]],FD+.004,0xcf9f66,K.plank,1);b.box(cafeDoor.m,-7.15,FD,FD+.014,1.75,1.05,0x37383b,K.cloth);b.poly([[slime.l,4.7],[slime.r,4.7],[slime.r,slime.back],[slime.l,slime.back]],FD+.006,0xc7d6a0,K.panel,9)
  // 白い壁の上は、仕上げのない黄土色の下地が見える。東の壁は打放し風の灰色。
  const two=(x,y,c=WHITE)=>{wall(b,x,y,FD,Y(3.0),c,K.panel,.91);wall(b,x,y,Y(3.0),CEIL,OLIVE,K.panel,.45)}
  const W0=-8.35,E0=8.29;two([W0,-13.35],[W0,9.2]);two([W0,9.18],[E0,9.18],0xe4e3de);wall(b,[E0,9.2],[E0,-8],FD,CEIL,GREY,K.panel,1.82)
  for(const [x,y] of [[[4.09,-13.24],[W0,-13.24]],[[3.98,-8],[3.98,-13.35]],[[E0,-7.89],[4.09,-7.89]]])wall(b,x,y,TOP-.18,CEIL,0x8a8c8c)
  overhead(b,play,[-8.35,8.3,-13.35,9.2],{rail:BLACK,roof:0x565a5c,beam:0x7f8283},mobile)
  // 柱。奥の柱と東の壁際の柱に、濃い緑の台座。
  const P=pillar;b.box(P.s,P.t,Y(P.h),CEIL,P.w,P.w,0xc3cad0);b.box(P.s,P.t,FD,Y(P.h),P.box,P.box,PINE,K.panel,2);b.box(south.s,south.t,FD,CEIL,south.w,south.w,0xc3cad0)
  const Q=pilaster,m=(Q.l+Q.r)/2,c=(Q.t0+Q.t1)/2;b.box(m+.1,c,Y(P.h),CEIL,.5,.42,0xc3cad0);b.box(m,c,FD,Y(P.h),Q.r-Q.l,Q.t1-Q.t0,PINE,K.panel,2)
  // 芝の円。外側の平らな縁と、一段上がった内側。
  const n=mobile?36:64;b.cyl(turf.s,turf.t,FD,FD+.012,turf.r,turf.r-.02,GREEN,K.cloth,0,n,1);b.cyl(turf.s,turf.t,FD+.012,FD+turf.h,turf.in+.05,turf.in,0x2a6f38,K.cloth,0,n,1)
  // 仕切りの板。題字の面は白、東の側面は黒。
  const W=partition,s=(W.l+W.r)/2;b.box(s,W.t+.05,FD,Y(W.h),W.r-W.l,.1,0xf0efeb);b.box(W.r-.05,W.t+W.d/2+.05,FD,Y(W.h),.1,W.d-.1,BLACK);b.box(W.l+.05,W.t+W.d/2+.05,FD,Y(W.h),.1,W.d-.1,0xe6e5e0)
  // カフェの奥の壁の上の木の帯と、注文台。遠くからも見える形だけをここに置く。
  const F=cafe,x=(F.l+F.r)/2,w=F.r-F.l;b.box((F.l-1.1+slime.l)/2,8.25,Y(2.92),Y(3.08),slime.l-F.l+1.1,1.86,0xb27643,K.wood)
  b.box(x,F.t,FD,Y(F.h-.05),w,F.d-.08,WOOD,K.wood,1);b.box(x,F.t,Y(F.h-.05),Y(F.h),w+.04,F.d,PALE,K.wood)
  for(let i=1;i<w/.45;i++)b.box(F.l+i*.45,F.t-F.d/2+.036,Y(.05),Y(F.h-.06),.008,.006,0x7d5930)
  b.box(F.l-.55,F.t+.05,FD,Y(.82),1.1,.5,WOOD,K.wood,1);b.box(slime.l,(6.4+slime.back)/2,FD,Y(2.95),.12,slime.back-6.4,0xeef0ec)
  wall(b,[slime.l,slime.back],[slime.r,slime.back],FD,Y(2.95),0xf0f2e8);wall(b,[slime.r-.03,slime.back],[slime.r-.03,slime.t0],FD,Y(2.95),0xeef0ea,K.panel,.91)
}
export function playRoom(b,glass,p,A,fx,mobile){
  const R=mobile?6:10
  ring(b,mobile);machines(b,glass,p,A,fx,mobile);counter(b,glass,p,A,fx,mobile);factory(b,p,A,fx,mobile)
  // 札。柱・天井から下がる。
  p.both(A.name,[pilaster.l-.95,pilaster.t0-.03],[pilaster.l+.55,pilaster.t0-.03],Y(2.28),Y(2.58),.006,.12);b.box(pilaster.l-.2,pilaster.t0-.02,Y(2.345),Y(2.58),1.5,.012,0xf2f1ec)
  {const s=pillar.s,t=pillar.t-pillar.w/2-.03;p.both(A.mirappa,[s-.12,t],[s+.40,t],Y(1.95),Y(2.93),.006,.10)}
  const hung=(r,a,b0,l,h)=>{p.both(r,a,b0,Y(l),Y(h),.005,.12);for(const q of [a,b0])b.rod([q[0]+(a===q?.1:-.1)*Math.sign(b0[0]-a[0]),Y(h),q[1]+(a===q?.1:-.1)*Math.sign(b0[1]-a[1])],[q[0],8.8,q[1]],.004,0x55575a,0,0,3)}
  hung(A.crane,[-7.05,-4.6],[-7.05,-2.75],2.28,2.94);hung(A.picnic,[-5.7,3.9],[-4.65,4.85],2.35,2.85)
  p.hang(A.sky,[-8.33,1.55],[-8.33,5.05],Y(1.28),Y(2.29),.008,.06);p.hang(A.board,[partition.l+.08,partition.t],[partition.r-.12,partition.t],Y(.12),Y(2.46),.012,.06)
  // 配管と空調。
  duct(b,[[-8.2,8.95,-5.9],[-4.6,8.95,-1.2],[.4,8.95,.9],[8,8.95,1.4]],.24);duct(b,[[-8,9.0,2.6],[-2.2,9.0,3.6],[1.6,9.0,7.4]],.18);if(!mobile)duct(b,[[4.7,8.98,-7.6],[5.8,8.98,2.2],[5.4,8.98,8.6]],.17,0xc6cacb);duct(b,[[-6.6,8.95,-13],[-6.2,8.95,-9],[-4.8,8.95,-4.4]],.2)
  for(const [s,t] of [[-4.9,-2.9],[-2.6,5.9],[2.4,-5.5],[6.4,3.1],[-5.2,-10.4],[3.0,1.3]])cassette(b,s,t)
  // 休憩の卓、縄の仕切り、鉢植え、積み木の台、長椅子。
  for(const [s,t] of picnic)fx.under(s,FD,t,2.0,1.6,.30)
  for(const [a,c] of ropes){for(const [s,t] of [a,c]){b.cyl(s,t,FD,Y(.02),.13,.13,BLACK,0,0,12,1);b.box(s,t,FD,Y(.86),.045,.045,WOOD,K.wood,1)}const q=[];for(let i=0;i<=8;i++){const u=i/8;q.push([a[0]+(c[0]-a[0])*u,Y(.80-.26*Math.sin(Math.PI*u)),a[1]+(c[1]-a[1])*u])}b.line(q,.016,0xf1efe8,K.cloth,0,5)}
  plant(b,-7.85,.72,FD,1.75,mobile);fx.under(-7.85,FD,.72,.8,.8,.4)
  {const [s,t,r]=tower;b.cyl(s,t,Y(.60),Y(.66),r,r,PALE,K.wood,0,20);for(let i=0;i<3;i++){const a=i*2.09+.4;b.box(s+Math.cos(a)*.33,t+Math.sin(a)*.33,FD,Y(.60),.07,.07,WOOD,K.wood,1)}fx.under(s,FD,t,1.2,1.2,.35)
    for(let j=0;j<(mobile?7:12);j++)for(let i=0;i<4;i++){const a=i*Math.PI/2+(j%2)*Math.PI/4,q=.20-.008*j;b.box(s+Math.cos(a)*q,t+Math.sin(a)*q,Y(.66+j*.052),Y(.66+j*.052+.045),.17,.035,j%3?0xdcb981:0xcda566,K.wood,0,a+Math.PI/2)}}
  {const [s,t,w,d]=bench;b.box(s,t,Y(.40),Y(.45),w,d,WOOD,K.wood);for(const x of [-.86,.86]){for(const z of [-.14,.14])b.box(s+x,t+z,FD,Y(.40),.03,.03,BLACK);b.box(s+x,t,FD,Y(.03),.03,.31,BLACK)}fx.under(s,FD,t,w+.2,.6,.36)}
  for(const [s,t] of blocks)fx.under(s,FD,t,.62,.56,.4)
}
// 円い管の遊具。外と内の二重の輪を橙色の縄でつなぎ、継ぎ目に黒い球。
function ring(b,mobile){
  const n=mobile?28:48,base=FD+turf.h,tau=Math.PI*2,out=a=>[turf.s+turf.ring*Math.cos(a),base+.72+.17*Math.cos(a-.5),turf.t+turf.ring*.94*Math.sin(a)],inn=a=>[turf.s-.35+1.42*Math.cos(a),base+.56+.10*Math.cos(a+2.2),turf.t+.1+1.30*Math.sin(a)]
  for(const [f,r] of [[out,.058],[inn,.052]])b.line(Array.from({length:n+1},(_,i)=>f(i/n*tau)),r,PIPE,K.gloss,0,mobile?6:9)
  const joint=(q,r)=>{b.ball(q[0],q[1],q[2],r,r,r,0x202022,K.gloss,0,mobile?8:14,mobile?5:9);b.cyl(q[0],q[2],base,q[1]-r*.8,.036,.036,PIPE,K.gloss,0,8,0)}
  for(let i=0;i<8;i++)joint(out(i/8*tau+.2),.145);for(let i=0;i<5;i++)joint(inn(i/5*tau+.5),.13)
  const c=0xc9552a;for(let i=0;i<(mobile?16:26);i++){const a=i/(mobile?16:26)*tau;b.rod(out(a),inn(a+(i%2?.24:-.24)),.013,c,K.cloth,0,4)}
  for(const k of [.34,.68])b.line(Array.from({length:n/2+1},(_,i)=>{const a=i/(n/2)*tau,x=out(a),y=inn(a);return x.map((v,j)=>v+(y[j]-v)*k-(j===1?.05:0))}),.011,c,K.cloth,0,4)
}
function plant(b,s,t,y,h,mobile){
  b.cyl(s,t,y,y+.34,.17,.21,0xe8e4da,0,0,12,1);b.rod([s,y+.3,t],[s+.04,y+h*.72,t-.02],.018,0x7b5d3e,K.wood,1,5)
  for(let i=0;i<(mobile?26:60);i++){const a=i*2.4,u=.36+.62*((i*37)%61)/61,r=.10+.30*Math.sin(Math.PI*Math.min(1,(u-.3)*1.35)),x=s+Math.cos(a)*r,z=t+Math.sin(a)*r,w=y+h*u,q=.085;b.quad([x-q*Math.sin(a),w,z+q*Math.cos(a)],[x+q*Math.cos(a)*.8,w-.05,z+q*Math.sin(a)*.8],[x+q*Math.sin(a),w+.02,z-q*Math.cos(a)],[x-q*.3*Math.cos(a),w+.07,z-q*.3*Math.sin(a)],i%3?0x7fa348:0x5d8a3a,K.leaf)}
}
// クレーン機4種。景品は特定の商品にせず、色の塊だけを積む。
function machines(b,glass,p,A,fx,mobile){
  const heap=(s,t,y,w,d,n,r)=>{for(let i=0;i<n;i++){const u=((i*37)%n)/n-.5,v=((i*53)%n)/n-.5;b.ball(s+u*w,y+r*(.7+.8*((i*17)%5)/5),t+v*d,r,r*.8,r*.9,pick(i),K.cloth,0,mobile?6:8,mobile?4:5)}}
  for(const [i,c] of cranes.entries()){
    const {s,t,w,d,h}=c,x=s+w/2,l=.78;fx.under(s,FD,t,w+.4,d+.3,.45)
    b.box(s,t,Y(.05),Y(l),w,d,0xd9b84e,K.gloss);b.box(x+.006,t-.42,Y(.16),Y(.66),.012,.62,0xf6f1b8);b.box(x+.006,t+.42,Y(.16),Y(.66),.012,.72,0xb98f2e,K.gloss);b.box(x+.09,t,Y(l),Y(l+.06),.2,d-.2,0xf3f3f1)
    for(const z of [-.32,.38])b.cyl(x+.1,t+z,Y(l+.06),Y(l+.13),.03,.03,z>0?0xd6453b:0x3d7ec4,K.gloss,0,8,1)
    b.box(s,t,Y(h-.16),Y(h),w,d,0xf4f4f2);b.box(s-w/2+.03,t,Y(l),Y(h-.16),.05,d-.06,i===1?0xeef3f4:0xf4efda,K.glow,.95);for(const z of [-1,1]){b.box(x-.025,t+z*(d/2-.03),Y(l),Y(h-.16),.05,.06,0xf4f4f2);b.box(s-w/2+.03,t+z*(d/2-.03),Y(l),Y(h-.16),.05,.06,0xf4f4f2)}
    b.box(s,t,Y(h-.19),Y(h-.165),w-.1,d-.12,0xffffff,K.glow,1.25);b.box(s,t,Y(l),Y(l+.03),w-.08,d-.08,0xe9e4d2)
    heap(s-.08,t+.12,Y(l+.05),w*.6,d*.66,mobile?7:14,.15);b.rod([s,Y(h-.19),t-.25],[s,Y(1.72),t-.25],.012,0xc9cdcf,K.metal,0,5);for(const k of [-1,0,1])b.line([[s,Y(1.72),t-.25],[s+.09*k,Y(1.62),t-.25+.07*(1-Math.abs(k))],[s+.05*k,Y(1.50),t-.25+.03]],.009,0xc9cdcf,K.metal,0,4)
    glass.box(x-.01,t,Y(l+.06),Y(h-.17),.012,d-.12,0xffffff,0,.03);for(const z of [-1,1])glass.box(s,t+z*(d/2-.01),Y(l+.06),Y(h-.17),w-.1,.012,0xffffff,0,.03)
  }
  // 機械の間の袖。下は木片の板、上は白い札。
  for(const t of [-4.28,-1.92]){b.box(-7.88,t,FD,Y(1.18),.5,.40,0xb7a688,K.concrete);b.box(-7.88,t,Y(1.18),Y(1.98),.5,.40,0xf1f0ec)}
  {const {s,t,w,d,h}=twin;fx.under(s,FD,t,w+.3,d+.3,.42);for(const k of [-1,1]){const x=s+k*w/4;b.box(x,t,Y(.09),Y(.78),w/2-.03,d,0xf2f1ee,K.gloss);b.box(x,t-d/2-.006,Y(.34),Y(.58),w/2-.24,.012,k<0?0xc62f4c:0xeee9e4);b.box(x,t,Y(h-.15),Y(h),w/2-.03,d,0xf4f4f2);b.box(x,t,Y(h-.17),Y(h-.155),w/2-.1,d-.1,0xffffff,K.glow,1.15);heap(x,t,Y(.80),w*.32,d*.55,mobile?5:9,.085);for(const u of [-1,1])for(const v of [-1,1])b.box(x+u*(w/4-.04),t+v*(d/2-.03),Y(.78),Y(h-.15),.03,.03,0xf0d6de);b.ball(x-.1,Y(1.30),t,.07,.05,.07,0xe0527a,K.gloss,0,8,5);b.rod([x-.1,Y(1.33),t],[x-.1,Y(h-.16),t],.008,0xc9cdcf,K.metal,0,4)
      for(const z of [-1,1])glass.box(x,t+z*(d/2-.01),Y(.78),Y(h-.15),w/2-.08,.01,0xffffff,0,.03);for(const u of [-1,1])for(const v of [-1,1])b.cyl(x+u*.3,t+v*.3,FD,Y(.09),.04,.04,BLACK,0,0,8,0)}}
  // 円い菓子機。緑の台、白い波形の縁、橙の胴、青い盤。
  {const {s,t,r}=sweets,n=mobile?18:28;fx.under(s,FD,t,2.0,2.0,.45);b.cyl(s,t,Y(.05),Y(.30),r-.05,r-.02,0x4f9a4a,K.gloss,0,n,0);for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2;b.ball(s+Math.cos(a)*(r-.03),Y(.30),t+Math.sin(a)*(r-.03),.07,.07,.07,0xf6f3ea,0,0,6,4)}b.cyl(s,t,Y(.32),Y(.62),r-.06,r-.04,0xdf9a78,K.panel,.2,n,0);b.cyl(s,t,Y(.62),Y(.70),r,r-.02,0x3f82c4,K.gloss,0,n,1)
    for(let i=0;i<(mobile?20:46);i++){const a=i*2.4,q=.12+.52*Math.sqrt(((i*29)%46)/46);b.ball(s+Math.cos(a)*q,Y(.735),t+Math.sin(a)*q,.05,.035,.04,pick(i),K.gloss,0,5,3)}
    b.cyl(s,t,Y(.70),Y(1.34),.09,.07,0xf3efe4,K.gloss,0,10,0);b.cyl(s,t,Y(1.32),Y(1.42),r-.05,r-.12,0xf4f1ea,K.gloss,0,n);b.cyl(s,t,Y(1.30),Y(1.318),r-.14,r-.14,0xffffff,K.glow,1.1,n,2);for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2,c=a+Math.PI/4,q=r-.06;glass.quad([s+Math.cos(a)*q,Y(.70),t+Math.sin(a)*q],[s+Math.cos(c)*q,Y(.70),t+Math.sin(c)*q],[s+Math.cos(c)*q,Y(1.32),t+Math.sin(c)*q],[s+Math.cos(a)*q,Y(1.32),t+Math.sin(a)*q],0xffffff,0,.03)}}
  // 大型機。黒い枠の硝子箱、白い見出し、虹色に光る北東の角、白い操作台、巨大な布製品。脇に木の天板の白い樽。
  {const {r,n,w,d,h,sill}=mega,l=r-w,k=n-d,s=(l+r)/2,t=(k+n)/2,B=0x202024;fx.under(s,FD,t,w+.4,d+.4,.5)
    b.box(s,t,FD,Y(sill),w,d,0xf0efec);for(const y of [.14,.28,.42])b.box(s,t,Y(y),Y(y+.07),w+.012,d+.012,B);b.box(s,t,Y(sill),Y(sill+.05),w+.02,d+.02,B)
    b.box(s,t,Y(h-.46),Y(h),w+.05,d+.05,0xf1f0ec);b.box(s,t,Y(h-.50),Y(h-.46),w-.1,d-.1,0xf4f8ff,K.glow,1.1);for(const [x,z] of [[l+.05,k+.05],[r-.05,k+.05],[l+.05,n-.05],[s,n-.04],[l+w*.26,n-.04],[r-.04,t],[l+.04,t]])b.box(x,z,Y(sill),Y(h-.46),.09,.09,B)
    ;[0x48c26a,0x3f8fe6,0x8a56d8,0xe0434a,0xf0df48,0x48c26a,0x3f6fe6,0x8a56d8].forEach((c,i)=>b.cyl(r-.035,n-.035,Y(sill+.04+i*.257),Y(sill+.04+(i+1)*.257),.07,.07,c,K.glow,.95,10,i===7?1:0))
    p.hang(A.mega,[r-.12,n+.03],[l+.08,n+.03],Y(h-.42),Y(h-.05),.006,.12);p.hang(A.cloud,[r+.03,k+.1],[r+.03,n-.12],Y(h-.44),Y(h-.03),.006,.12)
    for(const z of [k+.02,n-.02])glass.box(s,z,Y(sill+.05),Y(h-.48),w-.1,.012,0xffffff,0,.03);for(const x of [l+.02,r-.02])glass.box(x,t,Y(sill+.05),Y(h-.48),.012,d-.1,0xffffff,0,.03)
    const body=[0xe9ecef,0x2f6fc0,0xd23b3b,0x3f9a4e,0xf0ede6,0xe8c53a];for(let i=0;i<(mobile?7:12);i++){const a=(i%2?.35:-.4)+i*.27,x=l+.95+((i*31)%12)/12*(w-2.5),z=k+.9+((i*7)%12)/12*(d-1.8),y=Y(sill+.18+.085*(i%6)),q=.62,c=Math.cos(a)*.82,e=Math.sin(a),A0=[x-c*q,y,z-e*q],A1=[x+c*q,y+.05,z+e*q],m=mobile?6:9;b.rod(A0,A1,.13,body[i%6],K.cloth,0,m);b.rod(A0.map((v,j)=>v+(A1[j]-v)*.3),A0.map((v,j)=>v+(A1[j]-v)*.55),.133,body[(i+2)%6],K.cloth,0,m)}
    // 東の窓の側は、薄紅と水色の大きな縫いぐるみの量だけを置く。
    for(let i=0;i<(mobile?6:10);i++)b.ball(r-.42-.30*(i%3),Y(sill+.24+.13*(i%4)),k+.42+((i*7)%10)/10*(d-.84),.27,.20,.25,[0xf0b4c1,0xeaa3b6,0xf4c7cf,0x9cc9e4,0xb9d99a][i%5],K.cloth,0,mobile?7:10,mobile?4:6)
    b.rod([s-.3,Y(h-.5),t+.3],[s-.3,Y(1.9),t+.3],.02,0xb9bdc0,K.metal,0,6);for(let j=0;j<3;j++){const a=j*2.09;b.line([[s-.3,Y(1.9),t+.3],[s-.3+Math.cos(a)*.22,Y(1.78),t+.3+Math.sin(a)*.22],[s-.3+Math.cos(a)*.10,Y(1.52),t+.3+Math.sin(a)*.10]],.017,0xb9bdc0,K.metal,0,5)}
    const x=r-1.1,z=n+.28;b.box(x,z,Y(.06),Y(.84),1.06,.5,0xf3f2ef,K.gloss);b.box(x,z,Y(.40),Y(.62),1.072,.512,B);b.box(x,z,Y(.84),Y(.88),1.1,.54,0xf6f6f4);for(const v of [-.53,.53])b.box(x+v,z+.25,Y(.08),Y(.84),.02,.02,v>0?0x57c8f0:0xe66ad0,K.glow,1);for(const v of [-.05,.25])b.cyl(x+v,z+.04,Y(.88),Y(.94),.05,.045,v>0?0x4a90e0:0xe0584a,K.gloss,0,10,1);fx.under(x,FD,z,1.4,.8,.4)
    const [o,u,q,g]=barrel,m=mobile?14:22;b.cyl(o,u,FD,Y(g-.03),q,q,0xf1f2f0,K.panel,.2,m,0);b.cyl(o,u,Y(g-.03),Y(g),q+.02,q+.02,0xd9c39c,K.wood,0,m,1);fx.under(o,FD,u,q*2.8,q*2.8,.4)}
}
// カフェ。木の注文台、壁の品書き、木の棚、黒い冷蔵庫。
function counter(b,glass,p,A,fx,mobile){
  const {l,r,t,d,h,back}=cafe,x=(l+r)/2,F=t-d/2;fx.under(x,FD,t-.25,r-l,1.1,.4)
  p.hang(A.menu,[1.1,back-.02],[4.7,back-.02],Y(1.86),Y(2.70),.008,.10);p.hang(A.cafe,[-.85,back-.02],[-.10,back-.02],Y(1.78),Y(2.36),.02,.10)
  b.box(2.7,back-.14,Y(1.58),Y(1.62),4.2,.22,WOOD,K.wood);for(let i=0;i<(mobile?14:30);i++)b.box(.7+i*(mobile?.29:.136),back-.15,Y(1.62),Y(1.66+.05*((i*5)%4)),.10,.10,i%3?0xb98a52:0xd6b07a,K.wood)
  for(let i=0;i<5;i++){const s=.4+i*1.05;b.cyl(s,8.1,Y(2.905),Y(2.92),.05,.05,0xfff0d4,K.glow,1.5,8,2)}
  // 奥の作業台と道具。
  b.box(2.4,back-.42,FD,Y(.86),4.8,.62,0xd9dadb,K.metal);for(const [s,w,q,c] of [[.7,.62,.42,0xc7cbcd],[1.65,.34,.52,0x2b2c2f],[3.4,.7,.34,0xd8dbdc],[4.25,.4,.6,0xe6e7e6]])b.box(s,back-.45,Y(.86),Y(.86+q),w,.42,c,K.metal)
  for(let i=0;i<9;i++)b.cyl(2.1+i*.13,back-.4,Y(.86),Y(.98+.03*(i%3)),.035,.045,i%2?0xf5f3ee:0xe9e0cd,0,0,8,1)
  // 台の上。左は茶わんと小物、中央に会計の画面、右は水色の立て看板。
  for(let i=0;i<10;i++)b.cyl(l+.35+i*.15,t+.12,Y(h),Y(h+.10+.03*(i%3)),.04,.045,[0xf4f2ec,0xd9e6ea,0xe9d7b4][i%3],K.gloss,0,8,1);b.box(1.85,t+.08,Y(h),Y(h+.02),.24,.2,BLACK);b.box(1.85,t+.12,Y(h+.06),Y(h+.28),.34,.03,BLACK);b.box(1.85,t+.138,Y(h+.075),Y(h+.265),.31,.006,0xbfe0ee,K.glow,.7)
  p.both(A.poster,[3.05,F+.06],[4.28,F+.06],Y(h),Y(h+.51),.004,.16);plant(b,l-.8,t+.05,Y(.82),.42,true)
  const [s,z,w,q]=fridge;b.box(s,z,FD,Y(1.92),w,q,0x19191c,K.gloss);b.box(s,z-q/2-.008,Y(.12),Y(1.84),w-.08,.012,0x232327);b.box(s-.28,z-q/2-.03,Y(.8),Y(1.2),.02,.03,0x85898c,K.metal);fx.under(s,FD,z,1.0,1.0,.4)
}
// スライムの体験場。雲形の枠の壁、縁の色が違う桶、白い流し台と棚、布の帯の仕切り、案内の立札。
function factory(b,p,A,fx,mobile){
  const {l,r,back}=slime,n=mobile?16:28;p.hang(A.wave,[l+.06,back],[r-.04,back],FD+.02,Y(2.93),.008,.08);p.hang(A.slime,[l+.22,back-.03],[l+1.62,back-.03],Y(2.14),Y(2.75),.012,.12);b.box((l+r)/2,back-.012,FD,Y(.36),r-l-.1,.02,0xb3cb86)
  for(const [i,[s,t,q]] of slime.tubs.entries()){b.cyl(s,t,FD,Y(.27),q-.02,q-.02,0xb98d5a,K.wood,1,n,0);b.cyl(s,t,Y(.24),Y(.31),q,q,i?0xec9fb4:0xf1cb33,K.gloss,0,n,0);b.cyl(s,t,Y(.30),Y(.312),q,q-.05,i?0xec9fb4:0xf1cb33,K.gloss,0,n,0);b.cyl(s,t,Y(.262),Y(.27),q-.05,q-.05,i?0xf1d23e:0x4fae5a,K.gloss,0,n,1);fx.under(s,FD,t,q*2.5,q*2.5,.36)}
  const [s,t,w,d]=slime.counter;b.box(s,t,FD,Y(.92),w,d,0xf0f0ee);b.box(s,t,Y(.92),Y(.95),w+.03,d+.03,0xe3e4e4);for(const y of [1.28,1.62,1.96])b.box(r-.16,t+.1,Y(y),Y(y+.025),.28,1.2,0xf4f4f2);for(let i=0;i<14;i++)b.cyl(r-.16,t-.42+(i%7)*.17,Y(i<7?1.305:1.645),Y(i<7?1.40:1.75),.045,.045,pick(i),K.gloss,0,8,1)
  b.box(s-.05,t-.35,Y(.95),Y(1.07),.34,.26,0x2b2b2e);b.box(s-.05,t+.3,Y(.95),Y(1.25),.22,.24,0xf6f6f4,K.gloss);fx.under(s,FD,t,1,1.6,.36)
  const [a,c,q]=slime.drum;b.cyl(a,c,FD,Y(.88),q,q,0xf1f1ef,K.gloss,0,n,0);b.cyl(a,c,Y(.88),Y(.91),q+.02,q+.02,0xc79a63,K.wood,0,n,1);for(const y of [.28,.58])b.cyl(a,c,Y(y),Y(y+.02),q+.012,q+.012,0xe2e3e3,0,0,n,3);b.cyl(a+.08,c,Y(.91),Y(1.08),.035,.03,0xf7f7f5,K.gloss,0,8,1)
  const [x,z]=slime.stand;for(const u of [-.24,.24]){b.box(x+u,z,FD,Y(1.28),.022,.022,BLACK);b.box(x+u,z,FD,Y(.02),.03,.3,BLACK)}b.box(x,z,Y(.52),Y(1.30),.60,.02,BLACK);p.both(A.stand,[x-.27,z],[x+.27,z],Y(.54),Y(1.28),.014,.06)
}
// 繰り返しの小物。吊り灯り、木の椅子、門形の腰掛け。
export function playSets(solid,mobile){
  const lamps=[],tint=[],pastel=[0xffe9c4,0xffd9b0,0xffe0dc,0xe4f0d2,0xd9ebf2,0xfff0d8]
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){if((i*3+j*5)%7===0||mobile&&(i+j)%2)continue;const s=-2.4+i*1.42+(j%2)*.55,t=-3.9+j*1.32+(i%2)*.35;if(s>7.9)continue;lamps.push(place(s,FD+2.98+.16*((i*5+j*3)%4)/3,t,i*1.3+j));tint.push(pastel[(i+j*2)%6])}
  const seats=picnic.flatMap(([s,t],i)=>[[-.62,-.27,Math.PI],[-.62,.27,Math.PI],[.62,-.27,0],[.62,.27,0]].map(([x,z,a],j)=>place(s+x,FD,t+z,a+.12*Math.sin(i*5+j*3))))
  return [many(flower(mobile?10:15),lamps,solid,'遊んでい館の吊り灯り',tint),many(wooden,seats,solid,'遊んでい館の木の椅子'),many(arch,blocks.map(([s,t,a])=>place(s,FD,t,a)),solid,'遊んでい館の木の腰掛け'),many(table(0xcaa06a,1.2,.78),picnic.map(([s,t])=>place(s,FD,t,Math.PI/2)),solid,'遊んでい館の卓')]
}
