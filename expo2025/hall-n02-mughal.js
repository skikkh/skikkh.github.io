// C-105 大阪ハラルムガルEXPO2025店。寄木の床、菱形タイルの仕切り、桃色の吊り灯、奥の注文台。
import {K} from './hall-n02-kit.js'
import {F,CEIL,WEST,P1,LOW} from './hall-n02-plan.js'
import {HEAD} from './hall-n02-front.js'
import {box3,beams,columns,air,duct,spots,rail,sheetWall} from './hall-n02-shell.js'
export function mughal({b,d,fx,p,r,mobile}){
  const l=WEST+.06,e=P1-.06,white=0xd6d4d0,f=LOW-.012,wall=-4.6,line=-5.2,back=-7.6
  box3(b,l,e,back,f,{floor:[0xc79a62,K.parquet],ceil:0x55524e,left:[white],right:[white],back:[0x97a068]})
  sheetWall(b,l,e,LOW-.10,HEAD,CEIL,0xbdbab4)
  // 南を向くロゴの壁と、その東の一段奥まった壁。
  sheetWall(b,l,6.98,wall,F,CEIL,white);b.quad([6.98,F,wall],[6.98,F,-6.9],[6.98,CEIL,-6.9],[6.98,CEIL,wall],0xcfcdc8)
  sheetWall(b,6.98,8.6,-6.9,F,CEIL,0xcac8c3);b.slab(8.52,8.6,-6.9,line,F,CEIL,white,0,0,11)
  p.hang(r.logo,[4.98,wall],[5.98,wall],2.12,3.12);p.hang(r.flag,[5.62,wall],[6.92,wall],1.22,2.09)
  p.hang(r.board,[7.08,-6.9],[7.62,-6.9],1.35,2.08);p.hang(r.frame2,[7.78,-6.9],[8.12,-6.9],1.5,2.03)
  // 境に沿う薄い巾木。
  for(const [a,c,m,n] of [[l,l+.012,wall,f],[e-.012,e,line,f]])b.slab(a,c,m,n,F,.09,0x8f8c87,0,0,10)
  // 仕切り。両面に菱形のタイル、上に白い笠木。
  b.slab(7.55,7.69,-3.5,2.7,F,1.14,0xffffff,K.diamond,0,15);b.slab(7.52,7.72,-3.53,2.73,1.14,1.18,0xe6e3dc,K.matte)
  fx.under(7.62,-.4,.6,6.7,.32)
  // 注文台と上の白い下がり壁。台の前面の仕上げは人で隠れて見えないため無地。
  b.slab(8.6,e,line-.62,line,F,.98,0xbcb8b0,K.matte,0,5);b.slab(8.6,e,line-.68,line+.05,.98,1.02,0xc79860,K.wood)
  b.slab(8.6,e,line-.18,line+.10,2.42,CEIL,0xdcdad5,0,0,37)
  fx.under((8.6+e)/2,line+.06,e-8.6,.7,.34)
  p.hang(r.order,[8.72,line+.10],[9.46,line+.10],2.68,3.11,.045,1);p.hang(r.logo,[9.6,line+.10],[10.2,line+.10],2.58,3.18,.03)
  p.hang(r.screenA,[10.28,line+.10],[10.84,line+.10],2.72,3.035,.045,1);p.hang(r.screenB,[10.88,line+.10],[11.42,line+.10],2.72,3.03,.045,1);p.hang(r.pan,[11.86,line+.10],[12.58,line+.10],2.70,3.105,.045,1)
  for(const [a,c,y,h] of [[8.70,9.48,2.66,3.13],[10.26,11.44,2.70,3.055],[11.84,12.60,2.68,3.125]])b.slab(a,c,line+.10,line+.14,y,h,0x1c1c20,K.plastic)
  // 平面図の柱を包む白い箱。
  b.box(11.59,-4.47,F,CEIL,.26,.26,0xe2e0dc);fx.under(11.59,-4.47,.55,.55,.3)
  p.hang(r.note,[11.50,-4.34],[11.68,-4.34],1.5,1.74)
  // 東壁の額、受渡番号の画面、献立。
  const east=(q,v,w,y,h,off=.03,g=0)=>p.hang(q,[e,v-w/2],[e,v+w/2],y,h,off,g)
  ;[['frame3',-4.05],['frame2',-2.80],['frame1',-1.55]].forEach(([n,v])=>{b.slab(e-.028,e,v-.37,v+.37,1.52,2.67,0x1b191b,0,0,56);east(r[n],v,.72,1.535,2.655)})
  b.slab(e-.10,e-.02,-.80,-.02,2.06,2.52,0x17171b,K.plastic);east(r.ready,-.41,.74,2.08,2.50,.106,1)
  east(r.nan,1.05,.72,1.42,2.54,.028);east(r.note,-3.4,.18,1.35,1.59,.01);east(r.note,-2.16,.20,1.24,1.50,.01);east(r.roll,.42,.26,1.20,1.53,.01);east(r.note,2.1,.20,1.3,1.56,.01)
  beams(b,l,e,back,f,[2.35,-1.15,-4.62],1.8);columns(b,fx,0,()=>true)
  duct(b,[[10.9,3.46,line+.1],[10.95,3.46,-1],[11.35,3.46,4.4]],.17,mobile?8:12);duct(b,[[7.05,3.46,-6.4],[6.95,3.46,-1],[6.5,3.46,4.4]],.15,mobile?8:12)
  air(b,[[9.35,-2.9],[8.75,1.5]])
  const lamps=[];for(const u of [5.1,9.9,12.6]){rail(b,[u,-4.3],[u,4.1]);for(let v=-4;v<4;v+=mobile?2:1.1)lamps.push([u,v])}
  spots(b,lamps,0xeeeeea,0xfff4de,mobile?5:8)
  // 厨房。写真で見える緑の壁、棚と作業台までを置く。
  b.slab(8.75,e-.05,back+.05,back+.60,F,.86,0xb9bcbd,K.metal,0,20);b.slab(9,13.2,back+.02,back+.30,1.62,1.65,0xb9bcbd,K.metal)
  b.slab(10.4,12.6,back+.05,back+.75,2.15,2.6,0xb4b7b8,K.metal)
  // ここから近くでだけ見せる小物。
  const pink=0xf2a79f,n=mobile?10:18
  for(const v of [2.3,.9,-.5,-1.9,-3.3]){d.lathe(8.22,v,[[.19,2.42],[.183,2.46],[.115,2.61],[.034,2.69],[.028,2.745]],pink,K.plastic,0,n);d.cyl(8.22,v,2.445,2.45,.15,.15,0xffe9d6,K.glow,1.05,n,2);d.rod([8.22,2.74,v],[8.22,CEIL-.06,v],.004,0xdedad4,K.matte,0,4)}
  for(let i=0;i<(mobile?7:16);i++){const u=9.05+i*(mobile?.6:.265);d.cyl(u,back+.16,1.65,1.79,.034,.042,[0xe9e6dc,0xd9b478,0xe9e6dc][i%3],K.matte,0,8,1)}
  for(const u of [9.55,10.65,12.6]){d.box(u,line-.36,1.02,1.09,.30,.30,0x2a2a2e,K.plastic);d.box(u,line-.42,1.09,1.34,.34,.03,0x18181c,K.plastic);d.box(u,line-.40,1.115,1.32,.30,.006,0xb9d2e2,K.glow,.7)}
  for(const [u,v] of [[10.76,-1.5],[10.76,-2.8]]){d.cyl(u,v,F,.045,.17,.15,0x8f8b82,K.metal,0,n);d.cyl(u,v,.045,.94,.024,.024,0xb8b4a8,K.metal,0,8);d.cyl(u,v,.88,.96,.034,.034,0x2a2a2c,K.metal,0,8);fx.under(u,v,.5,.5,.35)}
  const belt=(a,c,h)=>{for(let i=0;i<8;i++){const g=t=>[a[0]+(c[0]-a[0])*t,-.10*(1-(2*t-1)**2),a[1]+(c[1]-a[1])*t],s=g(i/8),t=g((i+1)/8);d.quad([s[0],h+s[1]-.025,s[2]],[t[0],h+t[1]-.025,t[2]],[t[0],h+t[1]+.025,t[2]],[s[0],h+s[1]+.025,s[2]],0xb3222a)}}
  belt([10.76,-1.5],[10.76,-2.8],.91);belt([10.76,-2.8],[11.46,-4.4],.91)
  // 卓の上の調味料と札。人や食べ残しは置かない。
  for(const [u,v] of [[5.28,3.12],[5.28,1.36],[5.28,-.4],[8.07,1.98],[8.07,-.86],[12.13,2.95],[12.13,1.3],[12.13,-.35],[12.13,-2]]){d.cyl(u-.2,v-.12,.748,.87,.026,.022,0xeceae2,K.plastic,0,8,1);d.box(u-.12,v-.14,.748,.80,.06,.10,0xf3f1ea)}
  d.slab(8.42,10.18,3.3,4.42,.019,.028,0x2f6b48,K.mat,0,31)
  d.slab(10.62,10.98,2.75,3.25,F,1.02,0x29282c,K.wood);d.slab(10.60,11.0,2.73,3.27,1.02,1.05,0x1f1e22,K.wood);fx.under(10.8,3,.6,.75,.35)
  // 窓の掲示。
  const out=(q,a,c,y,h)=>p.both(q,[a,LOW],[c,LOW],y,h,.007)
  out(r.pizza,4.50,5.36,.92,2.27);out(r.biryani,5.46,6.33,.94,2.27);out(r.butter,5.62,6.12,.50,.88)
  // 戸の左の固定ガラスに小さな献立が四枚重なる。
  out(r.sheet,7.42,8.14,1.70,2.215);out(r.nihari,7.50,8.02,1.24,1.665);out(r.roll,7.44,7.78,.72,1.15);out(r.pizza,7.84,8.18,.66,1.20);out(r.alcohol,8.02,8.30,1.27,1.44)
  out(r.logo,10.36,10.62,1.58,1.84);out(r.alcohol,10.36,10.62,1.22,1.38)
  out(r.roll,11.17,11.80,1.48,2.28);out(r.nihari,11.25,11.72,1.06,1.44);out(r.logo,11.17,11.81,.36,1.00);out(r.curry,12.0,12.60,1.44,2.16)
}
