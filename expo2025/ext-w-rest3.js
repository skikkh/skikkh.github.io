// 休憩所3（F52）の屋根と外装。設計者の立面図・平面図・写真と、TOTOの納入事例の写真（別のカメラ）の両方で確かめた物だけを足す。
// u,v は男性棟の半円の中心から測ったm。v=0が半円の直径、-v側が半円、+v側が共用個室。
import * as T from './lib/three.module.min.js'
import {man,woman,heads} from './ext-w-white-details.js'
const R=2.471,TOP=u=>4.684-.5*u
const BLACK=0x242326,YELLOW=0xc3a53c,GREEN=0x4c8a69,SILVER=0xb4b8bb,LILAC=0xc8b4ce,POST=0xdedae1
// 曲がった屋根の輪郭。測量点群の軒の線。前半が森側、後半が個室側。
const NORTH=[[49.92,-58.8],[50.25,-58.61],[50.61,-58.46],[51.47,-58.24],[52.23,-58.15],[53.08,-58.21],[53.63,-58.29],[54.43,-58.5],[55.38,-58.87],[55.88,-59.15],[56.48,-59.63],[57.37,-60.38],[58.4,-61.14],[59.49,-61.67],[60.92,-62.21],[61.92,-62.53],[63.08,-62.71],[64.41,-62.81],[65.61,-62.77],[66.68,-62.6],[68,-62.27],[68.45,-62.1]]
const SOUTH=[[49.16,-57.52],[49.51,-57.3],[50.24,-57.02],[51.15,-56.78],[52.08,-56.67],[53.08,-56.74],[54.01,-56.89],[54.93,-57.12],[55.83,-57.47],[56.69,-57.97],[57.47,-58.58],[58.29,-59.27],[59.21,-59.84],[60.04,-60.33],[61.06,-60.72],[62.08,-61.01],[63.21,-61.19],[64.27,-61.27],[65.37,-61.2],[66.36,-61.09],[67.45,-60.84],[67.9,-60.66]]
// 屋根の柱7本。5本は点群、先端の2本は平面図を5本に合わせて求めた位置（合わせのずれは最大3cm）。
export const browPosts=[[50.61,-57.53],[53.16,-57.29],[55.60,-58.01],[57.89,-59.72],[59.89,-60.83],[63.18,-61.77],[66.59,-61.62]]
export const browOutline=[...NORTH,...SOUTH.slice().reverse()]
// 離れて見る形では、この屋根が地面まで続く写真の壁になっていた。屋根の輪郭の中の面だけを外す。
export function underBrow(x,y,z){
 if(x<48.8||x>68.8||z<-63.1||z>-56.3||y<.2||y>3.75)return false
 let inside=false
 for(let i=0,j=browOutline.length-1;i<browOutline.length;j=i++){
  const [a,b]=browOutline[i],[c,d]=browOutline[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
  const l=(c-a)**2+(d-b)**2,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/l))
  if((x-a-t*(c-a))**2+(z-b-t*(d-b))**2<.0144)return true
 }
 return inside
}
const path=L=>{const s=[0];for(let i=1;i<L.length;i++)s.push(s[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));return t=>{const d=t*s.at(-1);let i=1;while(i<s.length-1&&s[i]<d)i++;const f=(d-s[i-1])/(s[i]-s[i-1]);return L[i].map((v,k)=>L[i-1][k]+(v-L[i-1][k])*f)}}
// 1枚の四角。outは表が向く方向。
function sheet(kit,p,col,kind,out){
 const a=p[1].map((v,k)=>v-p[0][k]),b=p[2].map((v,k)=>v-p[0][k])
 const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const flip=n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0,f=p.length===3?[0,1,2]:[0,1,2,0,2,3]
 kit.surface(p,flip?f.slice().reverse():f,col,kind)
}
export function brow(kit){
 const N=path(NORTH),S=path(SOUTH),n=56,low=3.335,high=3.365,at=(p,y)=>[p[0],y,p[1]],mid=(p,q,t)=>p.map((v,k)=>v+(q[k]-v)*t),lay='藤色の屋根'
 for(let i=0;i<n;i++){
  const a=N(i/n),b=N((i+1)/n),c=S((i+1)/n),d=S(i/n)
  sheet(kit,[at(a,high),at(b,high),at(c,high),at(d,high)],LILAC,lay,[0,1,0]);sheet(kit,[at(a,low),at(b,low),at(c,low),at(d,low)],LILAC,lay,[0,-1,0])
  const o=[a[0]-d[0],0,a[1]-d[1]]
  sheet(kit,[at(a,low),at(b,low),at(b,high),at(a,high)],LILAC,lay,o);sheet(kit,[at(d,low),at(c,low),at(c,high),at(d,high)],LILAC,lay,o.map(v=>-v))
  // 上面の中央を通る背骨。
  kit.strip(mid(a,d,.5),mid(b,c,.5),high,high+.13,.05,LILAC,lay)
 }
 for(const t of [0,1]){const a=N(t),d=S(t),p=N(t?1-1/n:1/n);sheet(kit,[at(a,low),at(d,low),at(d,high),at(a,high)],LILAC,lay,[a[0]-p[0],0,a[1]-p[1]])}
 // 背骨から両縁へ低くなる三角の補強。
 for(let i=1;i<27;i++){
  const a=N(i/27),d=S(i/27),m=mid(a,d,.5),u=[N(i/27+.004)[0]-a[0],0,N(i/27+.004)[1]-a[1]]
  for(const e of [a,d]){const q=mid(m,e,.86);for(const s of [1,-1])sheet(kit,[at(m,high),at(q,high),at(m,high+.12)],LILAC,lay,u.map(v=>v*s))}
 }
 for(const p of browPosts){
  kit.pipe(at(p,0),at(p,low),.055,POST);kit.pipe(at(p,low-.012),at(p,low),.11,POST,'普通',16)
  kit.collide([p[0]-.002,p[1]],[p[0]+.002,p[1]],.11)
 }
}
export const yellowEdge=a=>2.96*(1+Math.cos(a)) // 黄と、黒・銀の境の高さ。立面図の円弧。
export function mensShell(kit,loc){
 const {to,pipe}=kit,W=(u,v,y)=>{const [x,z]=to(loc(u,v));return [x,y,z]},n=64,r=R+.075,O=W(0,0,0)
 const dir=(u,v)=>{const p=W(u,v,0);return p.map((q,k)=>q-O[k])}
 for(let i=0;i<n;i++){
  const a=i/n*Math.PI,b=(i+1)/n*Math.PI,P=(t,y)=>W(-r*Math.cos(t),-r*Math.sin(t),y),m=(a+b)/2,o=dir(-Math.cos(m),-Math.sin(m))
  const ya=Math.min(TOP(-R*Math.cos(a)),yellowEdge(a)),yb=Math.min(TOP(-R*Math.cos(b)),yellowEdge(b)),ta=TOP(-R*Math.cos(a))+.03,tb=TOP(-R*Math.cos(b))+.03
  sheet(kit,[P(a,0),P(b,0),P(b,yb),P(a,ya)],m<Math.PI/2?BLACK:SILVER,'波板',o)
  sheet(kit,[P(a,ya),P(b,yb),P(b,tb),P(a,ta)],YELLOW,'波板',o)
 }
 // 半円の屋根。骨の上に載る半透明の波板。
 for(let i=0;i<16;i++){
  const a=i/16*Math.PI,b=(i+1)/16*Math.PI,q=t=>[-R*Math.cos(t),-R*Math.sin(t)],[u,v]=q(a),[s,t]=q(b)
  for(const [d,o]of [[.055,1],[.045,-1]])sheet(kit,[W(u,0,TOP(u)+d),W(s,0,TOP(s)+d),W(s,t,TOP(s)+d),W(u,v,TOP(u)+d)],0xe2e6e8,'採光面',[0,o,0])
 }
 // 直径から入口側へ下りる急な面。左端は約2.45mまで下り、右端はゆるい。左の三角は開いたまま。
 const eave=i=>[-2.49+i*.637,1.17+i*.095,2.45+i*.106],ridge=i=>-R+i*R/4
 for(let i=0;i<8;i++){
  const u=ridge(i),s=ridge(i+1),e=eave(i),f=eave(i+1)
  for(const [d,o]of [[.02,1],[.01,-1]])sheet(kit,[W(u,0,TOP(u)+d),W(s,0,TOP(s)+d),W(f[0],f[1],f[2]+d),W(e[0],e[1],e[2]+d)],0xe2e6e8,'採光面',[0,o,0])
  for(const o of [1,-1])sheet(kit,[W(e[0],e[1],2.34),W(f[0],f[1],2.34),W(f[0],f[1],f[2]),W(e[0],e[1],e[2])],0xd5dadc,'採光面',dir(0,o))
  pipe(W(...e),W(...f),.034,0xe0dede);pipe(W(u,0,TOP(u)-.02),W(...e),.035,0xe0dede)
 }
 pipe(W(...eave(8)),W(R,0,TOP(R)),.035,0xe0dede)
 // 入口の左の壁。通路側は黒い波板、部屋の側は銀。
 const A=[-R,.07],F=[-.97,.07]
 sheet(kit,[W(...A,0),W(...F,0),W(...F,TOP(F[0])),W(...A,TOP(A[0]))],BLACK,'波板',dir(0,1))
 sheet(kit,[W(A[0],-.07,2.34),W(F[0],-.07,2.34),W(F[0],-.07,TOP(F[0])),W(A[0],-.07,TOP(A[0]))],SILVER,'波板',dir(0,-1))
 sheet(kit,[W(F[0],-.07,0),W(F[0],.07,0),W(F[0],.07,TOP(F[0])),W(F[0],-.07,TOP(F[0]))],BLACK,'普通',dir(1,0))
 // 手洗いの上の四分の一円の庇。
 const c=[-.1,1.87],q=[];for(let i=0;i<=20;i++){const t=i/20*Math.PI/2;q.push([c[0]-2.45*Math.sin(t),c[1]+2.45*Math.cos(t)])}
 kit.slab([c,...q].map(([u,v])=>to(loc(u,v))),2.80,2.835,0xaeb3b6,'鋼板')
 for(let i=2;i<20;i+=3){const p=to(loc(...c)),e=to(loc(...q[i]));kit.strip(p,e,2.835,2.875,.03,0xb9bdc0,'鋼板')}
}
// 共用個室の外壁。緑の三角が左上から右下へ切れ、残りが黒。立面図の寸法。
export function sharedWall(kit,loc){
 const W=(u,v,y)=>{const [x,z]=kit.to(loc(u,v));return [x,y,z]},v=4.70,o=W(0,1,0).map((q,k)=>q-W(0,0,0)[k])
 sheet(kit,[W(-.2,v,0),W(2.24,v,0),W(-.2,v,2.80)],GREEN,'波板',o)
 sheet(kit,[W(2.24,v,0),W(4.96,v,0),W(4.96,v,2.80),W(-.2,v,2.80)],BLACK,'波板',o)
}
// 女性棟の手洗い側の妻。緑の面の左下を円弧で残す。backが奥、frontが扉側。
export function womenEnd(kit,back,front,out){
 const p=(t,y)=>[back[0]+(front[0]-back[0])*t+out[0]*.062,y,back[1]+(front[1]-back[1])*t+out[1]*.062],o=[out[0],0,out[1]]
 const top=t=>2.43+.43*t,n=20
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,y=t=>1.62*(1-Math.sqrt(1-(1-t)**2));sheet(kit,[p(a,y(a)),p(b,y(b)),p(b,top(b)),p(a,top(a))],GREEN,'波板',o)}
}
// 測量の時に付いた厚さ3cmの平らな板。藤色の屋根と、同じ柱7本の上で重なるので外す。
export function oldBrow(ring){
 const g=ring.find(m=>m.userData.group===210)?.geometry
 if(!g)return 0
 const p=g.attributes.position,I=g.index.array,on=i=>p.getY(i)>3.6&&p.getY(i)<3.65&&p.getX(i)>49&&p.getX(i)<68.6&&p.getZ(i)>-62.7&&p.getZ(i)<-56.4
 let n=0
 for(let i=0;i<I.length;i+=3)if(on(I[i])&&on(I[i+1])&&on(I[i+2])){I[i+1]=I[i+2]=I[i];n++}
 g.index.needsUpdate=true
 return n
}
// 平らな図形を、三角形に分けて壁の前へ置く。
function fill(kit,list,place,out,col){
 const tri=T.ShapeUtils.triangulateShape(list.map(p=>new T.Vector2(...p)),[]),v=list.map(place)
 for(const t of tri)sheet(kit,t.map(i=>v[i]),col,'普通',out)
}
const ring=(x,y,r,n=32)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*Math.PI*2/n),y+r*Math.sin(i*Math.PI*2/n)])
const bar=([a,b],[c,d],w)=>{const l=Math.hypot(c-a,d-b),p=-(d-b)/l*w/2,q=(c-a)/l*w/2;return [[a+p,b+q],[c+p,d+q],[c-p,d-q],[a-p,b-q]]}
const WHITE=0xe3e6e4
// 入口まわり。TOTO 2590の写真3枚と平面図から。どの面も -u の側（歩道）を向き、向かって右が +v。
export function entrances(kit,loc){
 const {to,pipe}=kit,W=(u,v,y)=>{const [x,z]=to(loc(u,v));return [x,y,z]},O=W(0,0,0),dir=(u,v)=>W(u,v,0).map((q,k)=>q-O[k])
 const face=dir(-1,0),side=dir(0,1),H=2.80,flat=(u,a,b,y0,y1,col)=>sheet(kit,[W(u,a,y0),W(u,b,y0),W(u,b,y1),W(u,a,y1)],col,'波板',face)
 // 男性側。黄が左上から右下へ膨らんで切れ、残りが銀。
 const u=-2.566,a=1.10,b=2.155,n=28,edge=t=>H*(1-t**2.2)**(1/2.2)
 for(let i=0;i<n;i++){
  const s=i/n,t=(i+1)/n,v=a+(b-a)*s,w=a+(b-a)*t,p=edge(s),q=edge(t)
  sheet(kit,[W(u,v,0),W(u,w,0),W(u,w,q),W(u,v,p)],YELLOW,'波板',face)
  sheet(kit,[W(u,v,p),W(u,w,q),W(u,w,H),W(u,v,H)],SILVER,'波板',face)
 }
 sheet(kit,[W(u,b,0),W(-1.33,b,0),W(-1.33,b,H),W(u,b,H)],SILVER,'波板',side)
 const at=([x,y])=>W(u-.014,a+(x-434)/133,(258-y)/133)
 fill(kit,ring(475,110,14.5),at,face,WHITE)
 fill(kit,[[449,252],[449,138],[453,130],[462,126],[468,127],[474,134],[476,165],[490,176],[488,186],[474,180],[474,252],[463,252],[463,190],[460,190],[460,252]],at,face,WHITE)
 fill(kit,[[524,152],[558,152],[558,252],[508,252],[507,236],[514,236],[524,232],[530,222],[530,168],[524,166]],at,face,WHITE)
 const P=[[471,188],[484,190],[497,196],[508,206],[517,219],[522,232]]
 for(let i=1;i<P.length;i++){const m=P[i].map((q,k)=>P[i-1][k]+(q-P[i-1][k])*.62);fill(kit,bar(P[i-1],m,4),at,face,WHITE)}
 // 縦樋。角の右側の面に沿って下り、上で軒へ曲がる。
 const d=[-2.43,2.225]
 pipe(W(...d,.05),W(...d,2.60),.036,0xb9bdc0);pipe(W(...d,2.60),W(d[0]+.09,d[1]-.03,2.78),.036,0xb9bdc0)
 for(const y of [.55,1.55,2.45])pipe(W(...d,y-.015),W(...d,y+.015),.043,0xa9adb0)
 // 手洗いの壁。
 flat(-1.332,b,3.475,0,H,SILVER)
 sheet(kit,[W(-1.332,3.476,0),W(-1.208,3.476,0),W(-1.208,3.476,H),W(-1.332,3.476,H)],SILVER,'普通',side)
 // 共用側。戸口の右の緑の壁に、女性と男性。
 flat(-.206,3.17,4.70,0,H,GREEN)
 const k=1.11/415,mark=(f,c,v)=>{const g=([x,y])=>W(-.221,v+(x-c)*k,.005+(1580-y)*k),j=f===man?0:1;fill(kit,f,g,face,WHITE);fill(kit,ring(...heads[j],36),g,face,WHITE)}
 mark(woman,676,3.84);mark(man,483,4.38)
 // 緑に塗られた丸い換気口と、角の黒いカメラ。
 pipe(W(-.206,4.21,1.33),W(-.25,4.21,1.33),.085,0x5c9a78,'普通',24)
 pipe(W(.12,4.70,2.33),W(.12,4.80,2.31),.018,0x1f1f22);pipe(W(.05,4.80,2.30),W(.22,4.84,2.33),.036,0x1f1f22,'普通',14)
 // 身繕いの棚。
 kit.slab([[-1.215,1.39],[-.195,1.39],[-.195,1.66],[-1.215,1.66]].map(q=>to(loc(...q))),.895,.925,GREEN,'普通')
}
// 車いす用の2室の入口。壁の両端は平面図と試写の角から測り、扉はTOTO 2590の写真の比で置く。
export function careDoors(kit,a,b){
 const {pt,shift,plank,surface,to}=kit,at=(s,y,o)=>pt(shift(a,b,o,s),y),S=at(0,0,0),E=at(0,0,1),out=E.map((q,k)=>q-S[k])
 const q=(s0,s1,y0,y1,o,col,mat)=>sheet(kit,[at(s0,y0,o),at(s1,y0,o),at(s1,y1,o),at(s0,y1,o)],col,mat,out)
 const L=-.88,Z=3.87,H=2.78,D=[[.20,1.225],[1.41,2.45]],top=2.065,sill=.086
 plank(shift(a,b,0,L),shift(a,b,0,Z),BLACK,.104,H-.01,null,true)
 q(L,.17,.13,H,.062,BLACK,'波板');q(1.255,1.38,.13,H,.062,BLACK,'波板');q(2.48,Z,.13,H,.062,BLACK,'波板')
 for(const [s,t]of D)q(s-.03,t+.03,top+.03,H,.062,BLACK,'波板')
 for(const [s,t]of [[L,.17],[1.255,1.38],[2.48,Z]])plank(shift(a,b,.05,s),shift(a,b,.05,t),0x1d1c1f,.09,.13,null)
 plank(shift(a,b,.052,L),shift(a,b,.052,Z),0x2f2e31,.05,H+.012,H-.02)
 D.forEach(([s,t],i)=>{
  for(const [m,n]of [[s-.03,s],[t,t+.03]])plank(shift(a,b,.06,m),shift(a,b,.06,n),0x1b1a1d,.075,top+.03,.0)
  plank(shift(a,b,.06,s),shift(a,b,.06,t),0x1b1a1d,.075,top+.03,top)
  plank(shift(a,b,.09,s+.02),shift(a,b,.09,t-.02),0xb8b4aa,.02,top+.012,top-.004)
  plank(shift(a,b,.07,s),shift(a,b,.07,t),0x9a8f82,.09,sill-.006,sill-.03)
  plank(shift(a,b,.066,s),shift(a,b,.066,t),0x2d2a2f,.036,top,sill)
  const h=i?s+.046:t-.055,c=(i?s+.41:t-.42)
  kit.pipe(at(h,.68,.13),at(h,1.24,.13),.014,0xb9b6b0);for(const y of [.71,1.21])kit.pipe(at(h,y,.08),at(h,y,.13),.01,0xb9b6b0)
  kit.pipe(at(h,.566,.08),at(h,.566,.1),.02,0xb9b6b0,'普通',16)
  // 図記号。写真の画素（1px=3.08mm）から。中心は x=588。
  const g=([x,y])=>at(c+(x-588)*.00308,(618-y)*.00308,.089),f=l=>fill(kit,l,g,out,0xc4cad4)
  f(ring(566,100,13));const go=(w,...p)=>{for(let j=1;j<p.length;j++)f(bar(p[j-1],p[j],w));for(const e of p.slice(1,-1))f(ring(...e,w/2,14))}
  go(13,[561,113],[566,177],[611,177],[638,224],[661,213]);go(9,[565,152],[604,152])
  go(10,...Array.from({length:23},(_,j)=>{const r=(-118-j*220/22)*Math.PI/180;return [574+46*Math.cos(r),195+46*Math.sin(r)]}))
  f(ring(586,334,23));f([[533,487],[529,398],[534,382],[545,371],[562,364],[611,364],[628,371],[639,382],[643,398],[639,487]])
  const e=([x,y])=>at(c+(x-588)*.00308,(618-y)*.00308,.0915);for(const l of [bar([586,451],[620,451],11),bar([603,434],[603,468],11)])fill(kit,l,e,out,0x2d2a2f)
 })
 // 丸い換気口、四角い小さな灯、排気のフード、角のカメラ。
 for(const s of [-.37,3.17])kit.pipe(at(s,1.33,.05),at(s,1.33,.1),.056,0x232225,'普通',20)
 for(const s of [-.04,2.69])plank(shift(a,b,.085,s-.038),shift(a,b,.085,s+.038),0xd9dadb,.05,2.115,1.985)
 plank(shift(a,b,.1,3.56),shift(a,b,.1,3.69),0x1b1a1d,.09,.59,.39)
 kit.pipe(at(-.80,2.34,.06),at(-.80,2.34,.13),.035,0x55565a,'普通',14);kit.pipe(at(-.84,2.31,.15),at(-.70,2.29,.2),.04,0x55565a,'普通',14)
}
