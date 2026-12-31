// S16-1 2階の店内とテラス。窓、天井、壁、会計台、バー、提供台と厨房、卓と椅子、人形の水差しの壁。
import {F2,T0,A,F1,Fb,along,front,barBack,barStep,frontDoor,ceilings,bulkhead,far,terrace,terracePosts,register,bar,roundTable,pass,jug,counter,tables,outTables,chairs,outChairs,coatRack,hall} from './s16-miska-plan.js'
import {strips,chandelier} from './s16-miska-kit.js'
import {C as c} from './s16-miska-stair.js'
const {PI,hypot,min,max,cos,sin,floor,abs}=Math
const teal=0x285d65,H=ceilings.main,R=ceilings.rear,black=0x181b1f
export function shell(q,print){
 const {K,mobile}=q
 const W=(p,r,y0,y1,k=teal,s=K.paint)=>q.wall(p,r,y0,y1,k,s,.7)
 // 床
 q.poly([A[0],A[1],A[2],A[3],A[4],A[5],A[6],A[7],A[8],[T0,far.b],[T0,barStep],[barBack,barStep],[barBack,Fb[1]],F1],F2,c.floor,K.woven,1,1.1)
 // 天井。窓沿いは黒い帯、内側は木の細い桟。奥の客席は一段高い。
 const [k0,k1]=bulkhead
 q.poly([A[0],A[1],A[2],A[3],A[4],k0,k1,[T0,barStep],[barBack,barStep],[barBack,Fb[1]],F1],H,black,K.paint,-1,2)
 q.poly([k0,A[6],A[7],A[8],[T0,far.b],k1],R,black,K.paint,-1,2)
 q.poly([along(3.22,.62),along(.05,.62),[-4.86,14.2],[-3.80,6.2],[-3.86,5.0],[-6.86,4.98],[-6.84,1.28],[-4.98,.98],[-5.08,-1.15],[T0,-2.75],[T0,barStep],[barBack,barStep],[barBack,17.42]],H-.012,0xc49060,K.slat,-1,1)
 q.poly([[-5.62,-2.75],[-6.24,-2.85],[-6.72,-6.3],[-6.02,-9.0],[T0,-9.0],[T0,-4.3]],R-.012,0xc49060,K.slat,-1,1)
 q.wall(k1,k0,H,R,black,K.paint,1);q.wall(k0,k1,H,R,black,K.paint,1)
 for(const [a,b,l,y]of strips)q.box(a-l/2,a+l/2,y-.004,y+.006,b-.024,b+.024,0xfff0d2,K.lamp,'t')
 // 天井の点検口の細い線、吹き出し口、小さな灯
 for(const [a,b]of [[-2.75,13.2],[-4.2,9.4],[-3.0,4.6],[-6.0,3.2],[-3.0,1.4],[-3.6,17.0]])q.box(a-.17,a+.17,H-.018,H-.011,b-.17,b+.17,0x2b2e32,K.satin,'t')
 for(const [a,b]of [[-3.6,11.4],[-2.6,7.4],[-4.6,3.9],[-2.6,-.9],[-4.1,-5.4],[-3.4,-8.4]])q.lathe(a,b,[[(b<-3?R:H)-.016,0],[(b<-3?R:H)-.018,.05],[(b<-3?R:H)-.012,.055]],0xe9e4d8,8,K.satin)
 // 黒い帯の線状の吹き出し
 const slot=(p,r,off,y)=>{const n=hypot(r[0]-p[0],r[1]-p[1]),e=[(r[0]-p[0])/n,(r[1]-p[1])/n];for(let t=.5;t<n-.9;t+=1.35)for(const d of [off,off+.05]){const s=(u,v)=>[p[0]+e[0]*u-e[1]*v,y-.004,p[1]+e[1]*u+e[0]*v];q.face(s(t,d),s(t+.95,d),s(t+.95,d+.022),s(t,d+.022),0x0c0d0f)}}
 slot(A[1],A[0],-.30,H);slot(A[0],F1,-.30,H);slot(A[3],A[2],-.30,H);slot(A[8],A[7],-.26,R)
 // 東の壁。緑の戸の両側と、バーの奥。
 const [,,g0,g1]=hall.door
 q.mural([T0,pass.b1-.02],[T0,g0-.12],F2,H,print('teal'),0xffffff,[],.8)
 W([T0,g0-.12],[T0,g1+.12],F2+hall.head+.30,H);W([T0,g1+.12],[T0,barStep],F2,H)
 W([T0,barStep],[barBack,barStep],F2,H);W([barBack,barStep],[barBack,Fb[1]],F2,H,0x224c4f)
 q.mural([T0,far.b],[T0,pass.b0+.02],F2,R,print('tealRear'),0xffffff,[],.8)
 W([T0,pass.b0+.02],[T0,pass.b1-.02],F2+pass.top-.02,R)
 // 幅木
 for(const [p,r]of [[[T0,pass.b1+.02],[T0,g0-.12]],[[T0,g1+.12],[T0,barStep]],[[T0,far.b],[T0,pass.b0-.02]]])q.wall([p[0]-.008,p[1]],[r[0]-.008,r[1]],F2,F2+.08,black,K.satin)
 // 緑の戸の枠（店側）
 const h=F2+hall.head
 for(const [u,v]of [[g0-.12,g0],[g1,g1+.12]])q.box(T0-.03,T0+.01,F2,h+.30,u,v,c.green,K.satin,'b');q.box(T0-.05,T0+.01,h,h+.30,g0-.12,g1+.12,c.green,K.satin);q.box(T0-.09,T0-.05,h+.08,h+.15,13.83,14.13,0xe7e2d2,K.satin)
 // 奥の緑の戸。閉じたまま。
 for(const [b0,b1]of [[-5.42,-4.55],[-6.62,-5.75]]){
  q.box(T0-.035,T0,F2,F2+2.18,b0-.07,b1+.07,c.green,K.satin,'eb');q.box(T0-.045,T0-.03,F2+.01,F2+2.10,b0,b1,0x1d7a4b,K.satin,'eb')
  q.path([[T0-.05,F2+1.0,b0+.08],[T0-.095,F2+1.0,b0+.08],[T0-.095,F2+1.0,b0+.21]],.010,c.silver,K.metal,5)
 }
 windows(q)
 // 前のテラス
 const o=terrace.outer,deck=[A[0],o[0],o[1],o[2],[-.80,21.30],[-.80,18.55],Fb,F1]
 q.poly(deck,F2,0x67704f,K.woven,1,1.3);q.poly(deck,ceilings.terrace,0x7b5636,K.soffit,-1,1.3)
 q.wall(Fb,[-.80,18.55],F2,ceilings.terrace,c.cedarD,K.cedar,.9);q.wall([-.80,18.55],[-.80,21.30],F2,ceilings.terrace,c.cedarD,K.cedar,.9)
 // 前の手すりと東の壁の間は、元の外壁の袖の裏。同じ板でふさぐ。
 q.wall([-.80,21.30],[-1.24,21.36],F2,ceilings.terrace,c.cedarD,K.cedar)
 const run=[A[0],...o]
 for(let i=0;i<3;i++){
  const p=run[i],r=run[i+1],n=hypot(r[0]-p[0],r[1]-p[1]),e=[(r[0]-p[0])/n,(r[1]-p[1])/n],s=(u,d)=>[p[0]+e[0]*u-e[1]*d,p[1]+e[1]*u+e[0]*d],m=max(1,floor(n/1.4)),D=-.07
  // 足元の桁、硝子の腰、黒い手すり、上の黒い梁
  const beam=(y0,y1,d0,d1,k)=>{const a=s(0,d0),b=s(n,d0),f=s(0,d1),g=s(n,d1);q.wall(b,a,y0,y1,k,K.satin);q.wall(f,g,y0,y1,k,K.satin);q.face([a[0],y1,a[1]],[b[0],y1,b[1]],[g[0],y1,g[1]],[f[0],y1,f[1]],k,K.satin);q.face([a[0],y0,a[1]],[b[0],y0,b[1]],[g[0],y0,g[1]],[f[0],y0,f[1]],k,K.satin)}
  beam(F2-.02,F2+.10,D-.05,D+.05,black);beam(terrace.top-.035,terrace.top,D-.03,D+.03,black);beam(ceilings.terrace-.02,ceilings.terrace+.19,-.10,.04,black)
  for(let j=0;j<m;j++){const a=s(n*j/m+.012,D),b=s(n*(j+1)/m-.012,D);q.glassWall(a[0],a[1],b[0],b[1],F2+.10,terrace.top-.03,1)}
 }
 for(const p of terracePosts)q.box(p[0]-.08,p[0]+.08,F2,ceilings.terrace,p[1]-.08,p[1]+.08,black,K.satin,'tb')
 // 床の点検口の枠
 q.at(-3.6,20.6,.13,()=>{for(const [a0,a1,b0,b1]of [[-.3,.3,-.3,-.285],[-.3,.3,.285,.3],[-.3,-.285,-.3,.3],[.285,.3,-.3,.3]])q.box(a0,a1,F2,F2+.004,b0,b1,0xc9c6b8,K.metal,'b')})
}
// 窓。枠は黒い金物。縦枠の位置は写真で測った所を使い、残りは等分する。
function windows(q){
 const {K}=q,sash=(p,r,ups,top,o={})=>{
  const n=hypot(r[0]-p[0],r[1]-p[1]),e=[(r[0]-p[0])/n,(r[1]-p[1])/n],ang=Math.atan2(e[1],e[0])
  q.at(p[0],p[1],ang,()=>{
   const t=top,mid=o.mid
   q.box(0,n,F2-.02,F2+.098,-.05,.05,c.frame,K.satin,'b');q.box(0,n,t-.10,t,-.05,.05,c.frame,K.satin,'t')
   for(const u of ups)q.box(u-.036,u+.036,F2+.09,t-.09,-.075,.075,c.frame,K.satin,'tb')
   if(mid)q.box(0,n,F2+mid-.035,F2+mid+.035,-.055,.055,c.frame,K.satin,'ew')
   const cut=[0,...ups.filter(u=>u>.05&&u<n-.05),n]
   for(let i=1;i<cut.length;i++){
    if(o.open===i){q.glassWall(cut[i-1],0,cut[i],0,F2+mid+.03,t-.09);continue}
    q.glassWall(cut[i-1],0,cut[i],0,F2+.09,t-.09)
    // 開き窓の太い枠
    if(o.vent?.includes(i)){const a=cut[i-1]+.036,b=cut[i]-.036,y0=F2+.92,y1=F2+2.62;for(const [u,v,y,z]of [[a,b,y0-.07,y0+.05],[a,b,y1-.05,y1+.07],[a,a+.085,y0,y1],[b-.085,b,y0,y1]])q.box(u,v,y,z,-.065,.065,c.frame,K.satin);q.box(b-.055,b-.035,y0+.55,y0+.72,-.09,.09,c.black,K.satin)}
   }
  })
 }
 const even=(n,m)=>Array.from({length:m-1},(_,i)=>n*(i+1)/m)
 // バーの側面は4区画。前面は引き戸と嵌め殺し。
 sash(A[0],F1,even(3.81,4),H)
 const d=frontDoor;sash(F1,front(d.s3),[d.s0,d.s1,d.s2],H,{mid:2.63,open:2})
 q.at(F1[0],F1[1],Math.atan2(-.1314,.9913),()=>{
  // 引き戸。片方は閉じ、もう片方は重なって開く。
  for(const [u0,u1,z]of [[d.s0+.03,d.mid+.04,-.030],[d.s0+.10,d.mid+.11,.030]]){
   const y1=F2+2.60
   q.box(u0,u0+.055,F2+.01,y1,z-.018,z+.018,c.frame,K.satin,'b');q.box(u1-.055,u1,F2+.01,y1,z-.018,z+.018,c.frame,K.satin,'b');q.box(u0,u1,y1-.07,y1,z-.018,z+.018,c.frame,K.satin,'t');q.box(u0,u1,F2+.01,F2+.13,z-.018,z+.018,c.frame,K.satin,'b');q.glassWall(u0+.05,z,u1-.05,z,F2+.12,y1-.06)
  }
  q.box(d.s0,d.s1,F2,F2+.012,-.06,.06,c.nose,K.metal,'b')
 })
 // 斜めの窓。最初の縦枠は A1 から1.11m、丸太の柱の前で細かくなる。
 sash(A[0],A[1],[1.11,2.90,3.25,3.92,5.33,7.05,8.86],H,{vent:[2,6]})
 sash(A[1],A[2],[.33,.98,2.08,2.78],H,{vent:[3]})
 sash(A[2],A[3],[1.10,2.06,2.99,3.95],H,{vent:[2]})
 // 高い台の前は、黒い太い柱の間に窓。
 sash(A[3],A[4],[.10,.98,1.48],H,{vent:[2]})
 sash(A[4],A[5],[.10,.62,1.32,1.98,2.55],H)
 for(const b of [-.22,-1.55])q.box(-5.62,-5.36,F2,H,b-.13,b+.13,black,K.satin,'tb')
 sash(A[5],A[6],[.10,.62],R,{mid:2.63})
 sash(A[6],A[7],even(4.06,4),R,{mid:2.63});sash(A[7],A[8],even(3.27,3),R,{mid:2.63})
 const n=T0-A[8][0]
 sash(A[8],[T0,far.b],[...far.uprights.map(a=>a-A[8][0]),n-.03],R,{mid:2.63})
 // 角の太い柱
 for(const [p,t]of [[A[0],H],[A[1],H],[A[2],H],[A[3],H],[F1,H],[A[7],R],[A[8],R]])q.box(p[0]-.075,p[0]+.075,F2,t,p[1]-.075,p[1]+.075,c.frame,K.satin,'tb')
}
export function fixtures(q,print){
 const {K,mobile}=q
 // 会計台。戸に向く面は紺、両脇と下は木。
 {const {a0,a1,b0,b1,h}=register,y=F2
  q.box(a0,a1,y,y+h-.03,b0,b0+.028,c.oak,K.oak,'b');q.box(a0,a1,y,y+h-.03,b1-.028,b1,c.oak,K.oak,'b');q.box(a0,a1-.01,y,y+.05,b0+.02,b1-.02,c.oak,K.oak,'b')
  q.wall([a1-.014,b1-.028],[a1-.014,b0+.028],y+.05,y+h-.03,c.navy,K.satin,.5);q.plank(a0,a1+.01,y+h-.03,y+h,b0-.012,b1+.012,0x2b2f36,K.board)
  q.box(a0,a0+.02,y,y+h-.03,b0,b1,c.oak,K.oak,'b')
  // 人形2体（緑の頭巾、赤い帽子）、支払い方法の札、画面
  for(const [b,k,s]of [[14.36,0x2f9c8c,0],[14.16,0xb92a45,1]]){const a=a1-.17,z=y+h
   q.lathe(a,b,[[z,.05],[z+.05,.072],[z+.13,.055],[z+.15,.03]],k,10);q.lathe(a,b,[[z+.14,.02],[z+.165,.058],[z+.21,.070],[z+.255,.05],[z+.27,0]],0xe9bf9c,10);q.lathe(a-(s?.012:.024),b,s?[[z+.235,.115],[z+.25,.115],[z+.275,.06],[z+.30,.045],[z+.31,0]]:[[z+.15,.070],[z+.21,.082],[z+.265,.062],[z+.29,0]],k,12)
   for(const e of [-.03,.03])q.lathe(a+.058,b+e,[[z+.20,0],[z+.206,.011],[z+.220,.011],[z+.226,0]],0x241a18,6)
   q.limb([a,z+.12,b-.05],[a+.02,z+.06,b-.10],.02,.018,k,0,5);q.limb([a,z+.12,b+.05],[a+.02,z+.06,b+.10],.02,.018,k,0,5)}
  q.board([a1-.06,14.62],[a1-.06,14.47],y+h,y+h+.19,print('pay'));q.box(a1-.075,a1-.062,y+h,y+h+.19,14.47,14.62,0xf0eee6)
  q.box(a0+.18,a0+.21,y+h+.09,y+h+.28,13.93,14.16,c.black,K.satin);q.box(a0+.17,a0+.22,y+h,y+h+.10,14.02,14.07,c.black,K.satin);q.box(a1-.20,a1-.10,y+h,y+h+.05,13.92,14.0,c.black,K.satin)
 }
 // 行き先の吊り看板。左がバー、右がキッチンと手洗い。
 {const a=-5.18,b0=13.77,b1=15.15,y0=F2+2.14,y1=F2+2.37
  q.box(a-.012,a+.010,y0,y1,b0,b1,c.oak,K.oak,'e');q.board([a+.0105,b1],[a+.0105,b0],y0,y1,print('hanging'))
  for(const b of [b0+.12,b1-.12])q.limb([a,y1,b],[a,H,b],.0025,.0025,c.silver,K.metal,4)
  // 藁の輪飾りと三色の帯
  const b=14.36,y=F2+1.92,r=.095,n=mobile?8:14;for(let i=0;i<n;i++){const t=2*PI*i/n,u=2*PI*(i+1)/n;q.limb([a,y+r*sin(t),b+r*cos(t)],[a,y+r*sin(u),b+r*cos(u)],.026,.026,i%2?0xc9a25a:0xb58b45,0,6)}
  for(const [d,k]of [[-.012,0xb8303a],[0,0xe9e5da],[.012,0x2f7a4c]])q.box(a+.03,a+.034,y-.22,y-.06,b+d-.006,b+d+.006,k)
  q.limb([a,y+r,b],[a,y0,b],.0025,.0025,0xc9a25a,0,4)
 }
 // バー。木の側板、紺の前板、木の天板。通り側で折れて壁へ戻る。
 {const {a0,a1,b0,b1,h}=bar,y=F2,e=18.12
  q.box(a0,a1,y,y+h-.04,b0,b0+.03,c.oak,K.oak,'b');q.wall([a0+.03,b0+.03],[a0+.03,e],y+.02,y+h-.04,c.navy,K.satin,.6);q.box(a1-.02,a1,y,y+h-.04,b0+.03,b1,c.oak,K.oak,'b')
  q.plank(a0-.015,a1,y+h-.04,y+h,b0-.015,e,c.oak,K.oak);q.box(a1,barBack,y+h-.04,y+h,b1,e,c.oak,K.oak);q.box(a1,barBack,y,y+h-.04,b1,b1+.02,c.oak,K.oak,'b')
  // 天板の上のワイン、伏せたグラス、画面
  for(const [a,b,k]of [[-2.55,17.75,0x1b2417],[-2.44,17.82,0x231318],[-2.63,17.86,0x1b2417],[-2.98,16.25,0x18201a]])bottle(q,a,b,y+h,k)
  for(let i=0;i<(mobile?4:9);i++)q.cup(-2.62+(i%3)*.075,16.95+floor(i/3)*.075,[[y+h,.030],[y+h+.080,.034],[y+h+.085,.029],[y+h+.085,0]],9)
  q.face([-2.50,y+h+.01,16.62],[-2.50,y+h+.01,16.32],[-2.58,y+h+.21,16.32],[-2.58,y+h+.21,16.62],c.black,K.satin)
  // 奥の作業台、珈琲の機械、棚
  const w=bar.back,wh=.90
  q.box(w[0],w[1],y,y+wh-.03,w[2],w[3],0x8f9294,K.steel,'eb');q.box(w[0]-.01,w[1],y+wh-.03,y+wh,w[2],w[3],0xa6a9aa,K.steel)
  for(let b=w[2]+.62;b<w[3];b+=.62)q.box(w[0]-.012,w[0],y+.10,y+wh-.08,b-.58,b-.03,0x53575a,K.steel,'e')
  q.box(-1.52,-1.08,y+wh,y+wh+.42,16.02,16.74,0x8a8d8f,K.steel,'b');q.box(-1.56,-1.50,y+wh+.24,y+wh+.38,16.05,16.71,0x24272b,K.satin);q.box(-1.56,-1.12,y+wh+.42,y+wh+.45,16.0,16.76,0x24272b,K.satin)
  for(const b of [16.22,16.54]){q.lathe(-1.60,b,[[y+wh+.17,.036],[y+wh+.24,.036]],c.silver,8,K.metal);q.limb([-1.60,y+wh+.19,b],[-1.76,y+wh+.17,b],.012,.014,c.black,K.satin,5)}
  q.box(-1.44,-1.18,y+wh,y+wh+.46,15.78,15.96,0xb9bcbd,K.steel,'b')
  for(const z of [1.52,1.86,2.20]){q.box(-1.34,barBack,y+z,y+z+.028,16.35,17.95,0xd9d8d2,K.satin);const n=mobile?5:11;for(let i=0;i<n;i++){const b=16.46+1.38*i/n,a=-1.18+(i%2)*.06;z<2?q.cup(a,b,[[y+z+.03,0],[y+z+.03,.026],[y+z+.034,.004],[y+z+.10,.004],[y+z+.13,.034],[y+z+.20,.030]],9):bottle(q,a,b,y+z+.028,[0xb9c4bd,0x7d6b4a,0xd9dcd6][i%3])}}
  // 木の筒の吊り灯
  for(const [a,b,t]of [[-2.72,16.25,.5],[-2.66,16.75,-.6],[-2.72,17.25,.3],[-2.60,17.75,-.4]])pendant(q,a,b,H,F2+2.10,0xc99763,t)
 }
 // 下げた皿を置く黒い丸卓
 {const [a,b,r]=roundTable,y=F2;q.lathe(a,b,[[y+.004,.20],[y+.02,.19],[y+.03,.03],[y+.98,.028]],c.black,12,K.satin);q.lathe(a,b,[[y+.98,r],[y+1.005,r],[y+1.006,0]],0x2d3036,mobile?12:20,K.satin);for(let i=0;i<4;i++)q.lathe(a-.02,b+.02,[[y+1.007+i*.017,.12],[y+1.018+i*.017,.15],[y+1.024+i*.017,.152],[y+1.020+i*.017,0]],i%2?0x8a6a4c:0x9c7a58,mobile?10:18,K.satin)}
 kitchen(q,print)
 dolls(q,print)
 // 窓際の高い一枚台
 {const {a0,a1,b0,b1,h}=counter,y=F2
  q.plank(a0,a1,y+h-.05,y+h,b0,b1,c.oakL,K.oak);q.box(a1-.03,a1,y+h-.17,y+h-.05,b0,b1,c.oak,K.oak,'t');for(const b of [b0,b1-.04])q.box(a0,a1,y,y+h-.05,b,b+.04,c.oak,K.oak,'tb')
  for(let i=0;i<4;i++)setting(q,print,a1-.24,b1-.30-.60*i,y+h,-PI/2,i)
 }
 // 手洗いの吊り看板
 {const a0=-3.42,a1=-2.90,b=3.0,y0=F2+2.62,y1=F2+2.84;q.box(a0,a1,y0,y1,b-.012,b+.012,c.oak,K.oak);q.board([a0,b+.0145],[a1,b+.0145],y0,y1,print('toilet'));q.board([a1,b-.0145],[a0,b-.0145],y0,y1,print('toilet'));for(const a of [a0+.08,a1-.08])q.limb([a,y1,b],[a,H,b],.0025,.0025,c.silver,K.metal,4)}
 // 奥の吊り灯。細い金色の棒と小さな灯を格子に下げる。
 {const [a,b,la,lb]=chandelier,nx=mobile?8:15,nz=mobile?4:6
  q.box(a-la,a+la,R-.05,R-.012,b-lb,b+lb,0x8b6b35,K.metal,'t')
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const x=a-la+2*la*(i+.5)/nx,z=b-lb+2*lb*(j+.5)/nz,l=.52+.42*abs(sin(i*1.7+j*2.3))+.25*(1-abs(i/(nx-1)*2-1))
   q.limb([x,R-.04,z],[x,R-.04-l,z],.0022,.0022,0xd9b566,K.metal,3)
   for(let m=0;m<3;m++){const y=R-.12-l*(m+.6)/3;q.lathe(x,z,[[y-.016,0],[y,.013],[y+.016,0]],0xffdf9c,4,K.lamp)}
  }
 }
 // 外套掛け
 {const [a,b,r]=coatRack,y=F2;for(let i=0;i<4;i++){const t=PI/4+i*PI/2,u=cos(t),v=sin(t);q.path([[a+u*r,y+.01,b+v*r],[a+u*.05,y+.30,b+v*.05],[a+u*.02,y+.5,b+v*.02]],.012,c.black,K.satin,5);q.path([[a,y+1.62,b],[a+u*.12,y+1.70,b+v*.12],[a+u*.21,y+1.60,b+v*.21],[a+u*.25,y+1.72,b+v*.25]],.011,c.black,K.satin,5)};q.limb([a,y+.4,b],[a,y+1.86,b],.016,.016,c.black,K.satin,7)}
}
function bottle(q,a,b,y,k){q.lathe(a,b,[[y,.034],[y+.17,.036],[y+.21,.015],[y+.29,.013],[y+.295,0]],k,8,q.K.glaze)}
function pendant(q,a,b,ceiling,y,k,t){const {K}=q,dx=.06*cos(t*3),dz=.06*sin(t*3);q.limb([a,y+.15,b],[a,ceiling,b],.003,.003,0xd8d5cc,0,4);q.limb([a-dx,y+.19,b-dz],[a+dx,y,b+dz],.052,.056,k,K.satin,q.mobile?8:14);q.lathe(a+dx*.98,b+dz*.98,[[y-.004,.040],[y-.004,0]],0xfff0d0,8,K.lamp)}
// 提供台と厨房。台の内側は関係者だけ。
function kitchen(q,print){
 const {K,mobile}=q,{b0,b1,face:f,wall:w,h,top:t}=pass,y=F2
 // 木の枠と黒い見込み
 q.box(f+.04,w,y+h,y+t,b0,b0+.05,c.oak,K.oak,'b');q.box(f+.04,w,y+h,y+t,b1-.05,b1,c.oak,K.oak,'b');q.box(f+.04,w,y+t-.05,y+t,b0,b1,c.oak,K.oak)
 q.box(w-.04,w+.42,y+h,y+t-.05,b0+.05,b0+.075,black,K.satin,'b');q.box(w-.04,w+.42,y+h,y+t-.05,b1-.075,b1-.05,black,K.satin,'b');q.box(w-.04,w+.42,y+t-.26,y+t-.05,b0+.05,b1-.05,black,K.satin)
 // 木の天板と両脇、紺の前板、足掛け
 q.plank(f-.10,w+.42,y+h-.05,y+h,b0-.10,b1+.10,c.oak,K.oak);for(const b of [b0-.10,b1+.05])q.box(f-.10,w,y,y+h-.05,b,b+.05,c.oak,K.oak,'tb')
 q.wall([f+.12,b0-.05],[f+.12,b1+.05],y,y+h-.05,c.navy,K.satin,.6);q.box(f-.02,f+.12,y+h-.17,y+h-.05,b0-.05,b1+.05,c.navy,K.satin,'t')
 q.limb([f+.02,y+.22,b0-.05],[f+.02,y+.22,b1+.05],.018,.018,c.silver,K.metal,7);q.box(f-.06,f+.12,y+.0,y+.10,b0-.05,b1+.05,c.oak,K.oak,'b')
 // 客席側の白い筒の灯と、赤銅色の保温灯
 for(const [b,l]of [[-.72,2.02],[-1.72,2.10],[-3.02,2.06]])pendant(q,f+.06,b,H,y+l,0xeae6db,b)
 for(const b of [-1.24,-2.35]){const a=w+.10;q.path([[a,y+t-.26,b],[a,y+1.86,b]],.010,c.black,K.satin,6);q.lathe(a,b,[[y+1.64,.105],[y+1.70,.095],[y+1.78,.045],[y+1.86,.030],[y+1.90,0]],0xb87a4c,mobile?10:16,K.metal);q.lathe(a,b,[[y+1.655,.09],[y+1.655,0]],0xffe2b0,10,K.lamp)}
 // 時計と献立の額
 {const a=w+.14,b=b1-.078,n=mobile?12:24;const ring=(r,z,k,s)=>{const p=[];for(let i=0;i<n;i++)p.push([a+r*cos(2*PI*i/n),y+1.98+r*sin(2*PI*i/n),b-z]);for(let i=1;i<n-1;i++)q.face(p[0],p[i],p[i+1],null,k,s)};ring(.135,.004,0xb98a55,K.oak);ring(.118,.007,0xd8b27c,K.oak);q.limb([a,y+1.98,b-.012],[a+.055,y+2.03,b-.012],.004,.003,c.black,0,4);q.limb([a,y+1.98,b-.012],[a-.02,y+2.07,b-.012],.004,.003,c.black,0,4)}
 q.board([w+.06,b0+.077],[w+.32,b0+.077],y+1.52,y+1.92,print('menuFrame'))
 // 天板の上の皿とグラス
 for(let i=0;i<5;i++)q.lathe(f+.14,b0+.32,[[y+h+.001+i*.014,.07],[y+h+.012+i*.014,.115],[y+h+.0135+i*.014,.113],[y+h+.007+i*.014,.075],[y+h+.006+i*.014,0]],0xf1efe8,mobile?12:22,K.glaze);for(let i=0;i<4;i++)q.cup(f+.10+(i%2)*.08,b0+.56+floor(i/2)*.08,[[y+h,0],[y+h,.030],[y+h+.004,.004],[y+h+.09,.004],[y+h+.12,.032],[y+h+.21,.026]],10)
 // 厨房。写真で見える調理台、換気フード、加熱機、棚まで。
 const a0=w+.42,a1=1.10,d0=b0-.55,d1=b1+.35,cy=y+2.62
 q.flat(w+.05,a1,d0,d1,y,0x8d8a84,K.satin,1,1.2);q.flat(w+.05,a1,d0,d1,cy,0xe4e4de,K.paint,-1,1.2);q.wall([a1,d0],[a1,d1],y,cy,0xdcdcd5,K.satin,1);q.wall([w+.05,d0],[a1,d0],y,cy,0xdcdcd5,K.satin,1);q.wall([a1,d1],[w+.05,d1],y,cy,0xdcdcd5,K.satin,1)
 q.wall([w+.05,d1],[w+.05,b1],y,cy,0xdcdcd5,K.satin);q.wall([w+.05,b0],[w+.05,d0],y,cy,0xdcdcd5,K.satin)
 for(const [a,b]of [[-.9,-3.0],[-.9,-1.2],[.3,-2.1]])q.box(a-.3,a+.3,cy-.006,cy,b-.03,b+.03,0xffffff,K.lamp,'t')
 const S=(...e)=>q.box(...e,0xa9acad,K.steel,'b')
 S(-.95,-.15,y,y+.88,d0+.55,d1-.65);S(a1-.70,a1,y,y+.88,d0+.1,d1-.1);S(-1.0,.0,y+1.78,y+2.22,-3.1,-1.15)
 S(a0-.02,a0+.62,y,y+1.86,d0+.02,d0+.50);q.box(a0+.05,a0+.55,y+.95,y+1.45,d0+.50,d0+.512,0x1b1e20,K.glaze,'nb');q.box(a0+.05,a0+.55,y+.30,y+.80,d0+.50,d0+.512,0x1b1e20,K.glaze,'nb')
 S(a1-.35,a1,y+1.45,y+2.0,d0+.4,d1-1.0);S(a1-.75,a1,y,y+1.9,d1-.72,d1-.05)
 for(let i=0;i<4;i++)q.lathe(-.55,-3.0+i*.55,[[y+.88,.10],[y+1.0,.11],[y+1.0,0]],0x77797a,9,K.metal)
}
// 水差しの人形を9列9段に積んだ仕切り。前向きの顔は通路側。
function dolls(q,print){
 const {K,mobile}=q,{a,b0,b1}=jug,n=9,m=9,y0=F2+.05,h=(H-.06-y0)/m,w=(b1-b0-.07)/n
 q.box(a-.09,a+.09,F2,F2+.05,b0,b1,black,K.satin,'b');q.box(a-.09,a+.09,H-.05,H,b0,b1,black,K.satin,'t');for(const b of [b0,b1-.035])q.box(a-.09,a+.09,F2,H,b,b+.035,black,K.satin,'tb')
 // 写真 n_wall・s_jugs の並びに倣う。0 緑、1 赤、2 深緑、3 生成り
 const row=['021002102','102010021','010301202','201020130','012102010','100210201','021030102','102201010','210012031']
 const seg=mobile?8:13
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const k=+row[j][i],b=b0+.035+w*(i+.5),y=y0+h*j,s=h/.352
  q.wrap(a,b,[[y+.002*s,.044],[y+.018*s,.077],[y+.056*s,.101],[y+.106*s,.108],[y+.156*s,.099],[y+.194*s,.069],[y+.212*s,.049]],print('body'+k+(i*3+j*5)%2),0,seg,0xffffff,K.ware)
  q.wrap(a,b,[[y+.208*s,.049],[y+.221*s,.059],[y+.252*s,.063],[y+.276*s,.061]],print('head'),0,seg,0xffffff,K.ware)
  const t=[0x1f6b44,0xb5363a,0x164a3c,0xd9c9a0][k];q.lathe(a+.012,b,[[y+.274*s,.066],[y+.281*s,.074],[y+.298*s,.063],[y+.328*s,.070],[y+.343*s,.058],[y+.351*s,.047]],t,seg,K.glaze)
 }
 // 支えの細い線
 for(const y of [F2+1.05,F2+2.15])q.limb([a-.115,y,b0],[a-.115,y,b1],.004,.004,0x3a3d40,K.metal,4)
}
export function seats(q,print){
 const {mobile}=q
 tables.forEach((t,i)=>{table(q,t);if(t.kind==='black'){for(const [e,s]of [[-.38,1],[.38,1],[-.38,-1],[.38,-1]])q.at(t.a,t.b,t.turn,()=>setting(q,print,e,s*.22,F2+t.h,s>0?0:PI,i,true))}else q.at(t.a,t.b,t.turn,()=>setting(q,print,.02,-.06,F2+t.h,PI/2,i))})
 outTables.forEach((t)=>table(q,t))
 for(const s of [...chairs,...outChairs])q.at(s.a,s.b,s.face,()=>({stool,round,pale,arm})[s.kind](q))
}
function table(q,t){
 const {K}=q,y=F2,h=t.h
 q.at(t.a,t.b,t.turn,()=>{
  const dark=t.kind==='black',k=dark?0x1b1d21:t.kind.startsWith('terrace')?0xc79a63:c.oakL
  q.plank(-t.w/2,t.w/2,y+h-.035,y+h,-t.d/2,t.d/2,k,dark?K.board:K.oak)
  if(dark){for(const x of [-t.w/2+.22,t.w/2-.22])q.box(x-.05,x+.05,y,y+h-.035,-t.d/2+.14,t.d/2-.14,0x1b1d21,K.satin,'b');return}
  q.box(-.032,.032,y+.03,y+h-.035,-.032,.032,c.black,K.satin,'tb')
  // 四角錐の台座
  const r=.23,u=[[-r,-r],[r,-r],[r,r],[-r,r]];q.box(-r,r,y,y+.012,-r,r,c.black,K.satin,'b');for(let i=0;i<4;i++){const p=u[i],s=u[(i+1)%4];q.face([p[0],y+.012,p[1]],[s[0],y+.012,s[1]],[s[0]*.15,y+.085,s[1]*.15],[p[0]*.15,y+.085,p[1]*.15],c.black,K.satin)}
 })
}
// 席の一組。陶器の小さな水差し、黒い受け皿、グラス。
function setting(q,print,a,b,y,turn,i,plate){
 const {K,mobile}=q
 q.at(a,b,turn,()=>{
  if(plate){q.lathe(0,0,mobile?[[y+.001,.055],[y+.014,.092],[y+.007,.058],[y+.006,0]]:[[y+.001,.052],[y+.005,.056],[y+.0135,.090],[y+.0155,.0925],[y+.0145,.089],[y+.008,.062],[y+.006,.054],[y+.006,0]],0xefe9e0,mobile?11:22,K.glaze);q.box(.12,.15,y,y+.004,-.08,.10,c.silver,K.metal,'b')}
  else{q.wrap(-.10,.10,[[y,.026],[y+.030,.040],[y+.065,.036],[y+.085,.020],[y+.115,.022],[y+.125,.027]],print('pitcher'),-PI/2,mobile?7:12,0xffffff,K.ware);q.box(-.04,.16,y,y+.014,-.03,.05,0x1d1f22,K.satin,'b');q.box(-.02,.14,y+.014,y+.022,-.015,.035,0xe9e6df,0,'b')}
  q.cup(plate?-.13:.18,plate?.02:.13,[[y+.001,0],[y+.001,.027],[y+.006,.030],[y+.080,.034]],12)
 })
}
// 黒い高い椅子。背は低い弧。+x が背もたれ側。
function stool(q){
 const {K,mobile}=q,k=0x191b1e,y=F2,s=.74
 q.cushion(-.17,.17,y+s-.03,y+s,-.18,.18,.014,k,K.satin)
 for(const [x,z]of [[-.14,-.14],[-.14,.14],[.14,-.14],[.14,.14]])q.limb([x*1.25,y,z*1.25],[x,y+s-.02,z],.012,.014,k,K.satin,mobile?4:6)
 for(const [p,r]of [[[-.165,-.165],[-.165,.165]],[[-.165,.165],[.165,.165]],[[.165,.165],[.165,-.165]],[[.165,-.165],[-.165,-.165]]])q.limb([p[0],y+.24,p[1]],[r[0],y+.24,r[1]],.009,.009,k,K.satin,4)
 q.path([[.14,y+s-.02,-.17],[.175,y+s+.19,-.165],[.205,y+s+.215,0],[.175,y+s+.19,.165],[.14,y+s-.02,.17]],.015,k,K.satin,mobile?4:6)
}
// 奥の黒い丸背の椅子
function round(q){
 const {K,mobile}=q,k=0x191b1e,y=F2,s=.45,n=mobile?6:10
 q.lathe(0,0,[[y+s-.03,.21],[y+s-.012,.225],[y+s,.215],[y+s+.001,0]],k,mobile?9:16,K.satin)
 for(const [x,z]of [[-.17,-.16],[-.17,.16],[.15,-.17],[.15,.17]])q.limb([x*1.12,y,z*1.12],[x*1.05,y+(x>0?.70:s-.02),z*1.05],.015,.017,k,K.satin,mobile?4:6)
 const p=[];for(let i=0;i<=n;i++){const t=-PI*.62+PI*1.24*i/n;p.push([.03+.235*cos(t),y+.71+.02*cos(t),.255*sin(t)])}q.path(p,.022,k,K.satin,mobile?5:7)
}
// 奥の白木の椅子
function pale(q){
 const {K}=q,k=0xe2c795,y=F2,s=.45
 q.box(-.20,.20,y+s-.035,y+s,-.20,.20,k,K.oak);for(const z of [-.20,.165]){q.box(-.20,-.13,y,y+s-.035,z,z+.035,k,K.oak,'tb');q.box(.13,.20,y,y+.78,z,z+.035,k,K.oak,'b')}
 q.box(.155,.185,y+.62,y+.78,-.20,.20,k,K.oak)
}
// テラスの椅子。薄い木の座と背、黒い肘。
function arm(q){
 const {K,mobile}=q,k=0xd2ab72,y=F2,s=.45,d=c.black
 q.face([-.21,y+s,-.21],[-.21,y+s,.21],[.17,y+s-.02,.21],[.17,y+s-.02,-.21],k,K.oak);q.face([-.21,y+s-.012,-.21],[-.21,y+s-.012,.21],[.17,y+s-.032,.21],[.17,y+s-.032,-.21],k,K.oak);q.box(-.215,-.205,y+s-.012,y+s,-.21,.21,k,K.oak)
 q.face([.17,y+s-.02,-.19],[.17,y+s-.02,.19],[.245,y+.80,.17],[.245,y+.80,-.17],k,K.oak);q.face([.182,y+s-.02,-.19],[.182,y+s-.02,.19],[.257,y+.80,.17],[.257,y+.80,-.17],k,K.oak)
 for(const z of [-1,1])for(const x of [-.19,.17])q.limb([x*1.15,y,z*.235],[x,y+s-.02,z*.20],.011,.013,d,K.satin,mobile?4:6)
 const p=[],n=mobile?6:10;p.push([-.17,y+s,-.22]);for(let i=0;i<=n;i++){const t=-PI/2+PI*i/n;p.push([.05+.23*cos(t),y+.67+.10*cos(t),.27*sin(t)])}p.push([-.17,y+s,.22]);q.path(p,.013,d,K.satin,mobile?4:6)
}
