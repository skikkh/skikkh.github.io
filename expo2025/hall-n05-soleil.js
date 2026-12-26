// SOLEIL EXPO2025 STORE。灰色の床、明るい木の卓、内外の色が違う包み形の椅子、曲がった軒の下の長い注文台。
// 根拠は来場記の店内写真1枚。写真に写らない東と北の奥、店先の看板は推定で、料理名や掲示の文言は作らない。
import {K,Y,wall,overhead,cassette,duct,many,place,shell,table} from './hall-n05-kit.js'
import {FD,TOP,CEIL,soleil,columns,COL,counter,niche,station,tables,chairs,doors} from './hall-n05-plan.js'
const WARM=0xbdb5a8,SLATE=0x87919a,CREAM=0xf1e2ba,MAPLE=0xe2c07e,BLACK=0x1b1b1e,STEEL=0xc3c8cb
// 注文台の上の軒。写真で右へ行くほど手前へふくらむ線。
const eave=u=>[counter.l+(counter.r-counter.l)*u,counter.t-.55-.75*Math.sin(Math.PI*(.12+.60*u))]
export function soleilShell(b,mobile){
  b.poly(soleil,FD,0xc3c3c1,K.concrete)
  const two=(x,y,c=WARM)=>{wall(b,x,y,FD,Y(3.0),c,K.panel,1.82);wall(b,x,y,Y(3.0),CEIL,0x6f6e6b)}
  two([-63.76,-17.14],[-63.76,niche.t]);two([-39.52,-13],[-39.52,-24.08]);two([-39.52,-24.08],[-39.52,-26.65]);two([-63.78,niche.t],[niche.r,niche.t]);two([niche.r,niche.t],[niche.r,counter.t+.3],CREAM)
  for(const [x,y] of [[[-39.5,-28.46],[-53.6,-28.46]],[[-53.5,-28.52],[-63.7,-17.05]],[[-39.6,-26.65],[-39.6,-28.57]]])wall(b,x,y,TOP-.18,CEIL,0x7b7c7b)
  overhead(b,[...soleil.slice(0,2),[-39.5,niche.t+.2],[-63.78,niche.t+.2],soleil[4]],[-63.78,-39.5,-28.57,niche.t+.2],{rail:0xf0f0ee,roof:0x5f6468,beam:0x8b9094},mobile)
  // 柱。約3mまで白灰の板で包み、上は細い鉄骨が見える。
  for(const [s,t] of columns){b.box(s,t,FD,Y(3.02),COL,COL,0xd3d6d8);b.box(s,t,Y(.94),Y(.952),COL+.004,COL+.004,0xb9bdbf);b.box(s,t,Y(3.02),CEIL,.36,.36,0x9aa4ab)}
  // 注文台の奥の明るい部屋と、曲がった軒。
  const {l,r,t,d,h,back}=counter,n=mobile?10:20;wall(b,[l,back],[r,back],FD,Y(2.75),CREAM,K.panel,2.4);wall(b,[r+.02,back],[r+.02,t-.9],FD,Y(2.75),CREAM)
  for(let i=0;i<n;i++){const a=eave(i/n),c=eave((i+1)/n);b.quad([a[0],Y(2.75),a[1]],[c[0],Y(2.75),c[1]],[c[0],Y(3.55),c[1]],[a[0],Y(3.55),a[1]],SLATE);b.quad([a[0],Y(2.75),back],[c[0],Y(2.75),back],[c[0],Y(2.75),c[1]],[a[0],Y(2.75),a[1]],CREAM);b.quad([a[0],Y(3.55),a[1]],[c[0],Y(3.55),c[1]],[c[0],Y(3.55),back],[a[0],Y(3.55),back],0x6c7276)}
  b.quad([l,Y(2.75),back],[l,Y(2.75),eave(0)[1]],[l,Y(3.55),eave(0)[1]],[l,Y(3.55),back],SLATE);wall(b,[l,back],[r,back],Y(2.75),CEIL,0x6f6e6b)
  const x=(l+r)/2,w=r-l;b.box(x,t,FD,Y(h-.05),w,d-.12,0xc9ced2,K.panel,1.5);b.box(x,t,Y(h-.05),Y(h),w,d,0xd3ae74,K.wood);b.box(x,t-d/2-.13,Y(.80),Y(.84),w,.30,0xd9b780,K.wood);b.box(x,t-d/2+.07,FD,Y(.1),w,.04,0x3a3c40)
}
export function soleilRoom(b,glass,p,A,fx,mobile){
  const {l,r,t,d,h,back}=counter
  for(let i=0;i<9;i++){const u=.05+i*.112,e=eave(u);for(const v of [.55,2.0]){b.cyl(e[0],e[1]+v,Y(2.728),Y(2.745),.07,.07,0xfff1cf,K.glow,1.5,10,2)}}
  fx.under((l+r)/2,FD,t-.5,r-l,1.5,.30)
  // 銀色の長い排気の覆い、奥の調理台、棚。
  for(const [x,w] of [[-49.4,3.9],[-44.2,5.4]]){b.box(x,-15.05,Y(1.98),Y(2.62),w,1.35,STEEL,K.metal);b.box(x,-15.05,Y(1.96),Y(1.985),w+.04,1.39,0x55595c);b.box(x,-14.0,FD,Y(.88),w,.75,0xbfc4c7,K.metal)}
  for(const [x,w] of [[-49.6,2.6],[-45.6,2.2],[-42.6,2.2]])for(const y of [1.32,1.66]){b.box(x,back-.17,Y(y),Y(y+.03),w,.32,0xcfd3d5,K.metal);for(let i=0;i<w/.22;i++)b.cyl(x-w/2+.12+i*.21,back-.18,Y(y+.03),Y(y+.12+.05*((i*7)%4)),.055,.07,[0xf0ede4,0xd9d3c4,0xb9854a,0xe9e7e0][i%4],0,0,8,1)}
  // 台の上。左に釜と桶、中央に受け渡し、右に硝子の陳列。
  for(const [s,q] of [[-51.6,.20],[-49.0,.23]]){b.cyl(s,t+.12,Y(h),Y(h+q*1.35),q,q*1.03,0xbfc3c5,K.metal,0,16,1);b.cyl(s,t+.12,Y(h+q*1.35),Y(h+q*1.45),q*1.05,q*.9,0x2b2c2f,K.gloss,0,16,1)}
  for(const [s,w] of [[-46.3,1.7],[-43.9,1.9],[-41.75,1.5]]){glass.box(s,t+.05,Y(h),Y(h+.42),w,.46,0xffffff,0,.05);b.box(s,t+.05,Y(h+.42),Y(h+.45),w+.03,.49,STEEL,K.metal);b.box(s,t+.05,Y(h+.005),Y(h+.03),w-.05,.42,0xdfe2e3,K.metal);for(let i=0;i<w/.27-1;i++)for(const v of [-.1,.1]){const c=[0xd9a64f,0xb9693a,0x8fae52,0xe8dfc8,0xc9523a][(i*3+(v>0))%5];b.ball(s-w/2+.24+i*.27,Y(h+.07),t+.05+v,.095,.05,.075,c,0,0,7,4)}}
  // 会計。黒い画面と小さな皿。
  for(const s of [-47.75,-52.9]){b.box(s,t-.05,Y(h),Y(h+.02),.22,.18,BLACK);b.box(s,t-.02,Y(h+.07),Y(h+.31),.36,.03,BLACK,0,0,0);b.box(s,t-.038,Y(h+.085),Y(h+.295),.33,.006,0xdfe9ee,K.glow,.75)}
  // 西の奥。灯りの入る窪みと、黄色い掲示2枚、給水機、青い掲示、従業員の戸口。文言は読めない。
  const n=niche.t;b.box(-60.1,n-.01,Y(.0),Y(2.62),2.9,.02,CREAM);for(const s of [-60.9,-59.95])p.hang(A.yellow,[s-.33,n-.03],[s+.33,n-.03],Y(1.28),Y(2.16),.008,.25);p.hang(A.blue,[-58.35,n-.02],[-57.75,n-.02],Y(1.30),Y(2.08),.008,.1)
  b.box(-62.2,n-.36,FD,Y(.86),2.4,.6,0xd8d3c8,K.wood);b.box(-62.6,n-.34,Y(.86),Y(1.46),.42,.42,0xf2f4f5,K.gloss);b.box(-62.6,n-.56,Y(1.2),Y(1.4),.30,.012,0x3f7fc0);b.box(-61.7,n-.34,Y(.86),Y(1.12),.5,.34,0xe9e6de);fx.under(-62.2,FD,n-.4,2.7,1.0,.35)
  b.box(-56.2,n-.015,FD,Y(2.12),1.06,.03,0xe7cf93,K.glow,.55);for(const [s,w] of [[-56.76,.06],[-55.64,.06]])b.box(s,n-.04,FD,Y(2.15),w,.08,0x8b949b);b.box(-56.2,n-.04,Y(2.12),Y(2.18),1.18,.08,0x8b949b);b.box(-57.4,n-.32,FD,Y(.82),1.5,.5,0xcdb48a,K.wood);fx.under(-57.4,FD,n-.35,1.7,.8,.3)
  // 腰の高さの木目の台。食器と返却の場所として写真の柱の脇に置かれる。
  {const [s,z,w,q]=station;b.box(s,z,FD,Y(1.02),w,q,0xcdc0aa,K.wood);b.box(s,z,Y(1.02),Y(1.06),w+.03,q+.03,0x2a2b2e,K.gloss);b.box(s,z-.4,Y(1.06),Y(1.16),.36,.5,0x3f6fae);for(let i=0;i<5;i++)b.cyl(s-.1+.1*(i%2),z+.2+i*.11,Y(1.06),Y(1.17),.04,.045,0xf4f3ef,0,0,8,1);fx.under(s,FD,z,w+.3,q+.3,.42)}
  // 天井の空調・配管。黄みの耐火被覆の梁が一本見える。
  for(const [s,t] of [[-43.6,-24.3],[-48.8,-20.3],[-51.2,-25.4],[-57.1,-19.6]])cassette(b,s,t)
  duct(b,[[-39.8,9.0,-25.6],[-47,9.0,-24.4],[-51,9.0,-20.6],[-58.6,9.0,-18.4]],.22);duct(b,[[-40.2,8.95,-19.2],[-46.4,8.95,-19.4],[-54,8.95,-15.8]],.15);b.box(-49.5,-22.9,9.02,9.16,18.5,.12,0xb39b58)
  // 卓上の小さな札と器。
  tables.forEach(([s,t],i)=>{fx.under(s,FD,t,1.9,1.7,.30);if(i%3===0)b.box(s+.05,t,Y(.735),Y(.86),.09,.015,0xf6f5f0);if(i%5===2){b.cyl(s-.25,t+.08,Y(.735),Y(.745),.13,.15,0xf3f1ec,K.gloss,0,14,1);b.cyl(s+.28,t-.1,Y(.735),Y(.83),.033,.038,0xf3f3f0,0,0,8,1)}})
  // 店名の札。正面の二つの戸の上、窓の上段の内側に収める。
  for(const D of doors.slice(0,2)){const z=D.a[1]-.13;b.box(D.m[0],z+.012,Y(2.57),Y(2.92),D.w+.04,.02,0x2e3033);p.hang(A.soleil,[D.a[0]+.02,z],[D.b[0]-.02,z],Y(2.585),Y(2.905),.004,.32)}
}
export function soleilSets(solid,mobile){
  const at=k=>chairs.filter(q=>q[3]===k).map(([s,t,a],i)=>place(s,FD,t,a+.16*Math.sin(i*2.9+k)))
  return [many(shell(0xc4bbae,0x725341,!mobile),at(0),solid,'ソレイユの椅子・外が茶'),many(shell(0xcbc3b8,0xbdb3a6,!mobile),at(1),solid,'ソレイユの椅子・淡色'),many(table(MAPLE),tables.map(([s,t])=>place(s,FD,t)),solid,'ソレイユの卓')]
}
