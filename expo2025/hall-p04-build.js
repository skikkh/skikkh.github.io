// P04 の立体。局所座標 [u,y,d] で組み、頂点は会場座標で書き出す。写真で見える順に作る。
import * as T from './lib/three.module.min.js'
import {toWorld,FL,FL2,CEIL,shell,alcove,theatre,polar,doors,smooth,mudA,mudB,shelf,ropeWall,ropeEnd,stoneLine,bar,sandBar,stair,spa,landing,tiers,partition,stools,loungers,sandLevel} from './hall-p04-plan.js'
import {K} from './hall-p04-skin.js'
import {SIZE,cells,words,wordCell} from './hall-p04-print.js'
const tau=2*Math.PI,hex=c=>[c>>16&255,c>>8&255,c&255]
const add=(a,b,t=1)=>[a[0]+t*b[0],a[1]+t*b[1],a[2]+t*b[2]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const wood=0xb9793d,pale=0xd4a266,mud=0xffffff,ink=0x17130f,steel=0x2a2522,brass=0xc79a4b,ledc=0xffb851
export function kit(){
 const P=[],U=[],C=[],I=[]
 function v(p,uv,rgb,k){const [x,z]=toWorld(p[0],p[2]);P.push(x,p[1],z);U.push(uv[0],uv[1]);C.push(...rgb,k);return P.length/3-1}
 const uv4=[[0,0],[1,0],[1,1],[0,1]]
 function quad(a,b,c,d,col,k=0,uv=uv4){const h=hex(col),j=v(a,uv[0],h,k);v(b,uv[1],h,k);v(c,uv[2],h,k);v(d,uv[3],h,k);I.push(j,j+1,j+2,j,j+2,j+3)}
 function tri(a,b,c,col,k=0,uv=uv4){const h=hex(col),j=v(a,uv[0],h,k);v(b,uv[1],h,k);v(c,uv[2],h,k);I.push(j,j+1,j+2)}
 // 6面の箱。uvは長手方向を木目に合わせる。
 function prism(o,x,y,z,col,k=0){
  const s=[x,y,z],l=s.map(q=>Math.hypot(...q)),at=(i,j,m)=>add(add(add(o,x,i/2),y,j/2),z,m/2)
  for(let a=0;a<3;a++){
   const b=(a+1)%3,c=(a+2)%3,flip=l[c]>l[b]
   for(const q of [-1,1]){
    const p=(i,j)=>{const w=[0,0,0];w[a]=q;w[b]=i;w[c]=j;return at(...w)}
    const g=(i,j)=>flip?[(j+1)*l[c]/2+q,(i+1)*l[b]/2+a*.37]:[(i+1)*l[b]/2+q,(j+1)*l[c]/2+a*.37]
    quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),col,k,[g(-1,-1),g(1,-1),g(1,1),g(-1,1)])
   }
  }
 }
 const box=(u,y,d,w,h,l,col=wood,k=0,a=0)=>{const c=Math.cos(a),s=Math.sin(a);prism([u,y,d],[w*c,0,w*s],[0,h,0],[-l*s,0,l*c],col,k)}
 const slab=(u,U0,y,Y,d,D,col,k=0)=>box((u+U0)/2,(y+Y)/2,(d+D)/2,U0-u,Y-y,D-d,col,k)
 function basis(a,b){const n=unit(add(b,a,-1)),x=unit(cross(n,Math.abs(n[1])>.98?[1,0,0]:[0,1,0]));return [x,cross(n,x),n]}
 function beam(a,b,w,h,col,k=0){const [x,y]=basis(a,b);prism(add(a,add(b,a,-1),.5),add(b,a,-1),x.map(q=>q*w),y.map(q=>q*h),col,k)}
 function rod(a,b,r,col,k=0,n=6,R=r,cap=true){
  const [x,y]=basis(a,b),h=hex(col),L=Math.hypot(...add(b,a,-1)),j=P.length/3
  for(let i=0;i<=n;i++){const t=tau*i/n,q=add(x.map(m=>m*Math.cos(t)),y,Math.sin(t));v(add(a,q,r),[i/n,0],h,k);v(add(b,q,R),[i/n,L],h,k)}
  for(let i=0;i<n;i++){const s=j+2*i;I.push(s,s+2,s+3,s,s+3,s+1)}
  if(cap)for(const [o,q,e] of [[a,r,0],[b,R,1]])if(q>.004){const c=v(o,[.5,.5],h,k);for(let i=0;i<n;i++)I.push(c,j+2*i+e,j+2*i+2+e)}
 }
 // 回転体。[半径,高さ]の列。uvを横に一周、縦は高さ比。
 function lathe(o,pts,col,k=0,n=12,cell){
  const h=hex(col),j=P.length/3,m=pts.length,y0=pts[0][1],H=pts.at(-1)[1]-y0||1
  for(const [r,y] of pts)for(let i=0;i<=n;i++){const t=tau*i/n,f=(y-y0)/H;v([o[0]+r*Math.cos(t),o[1]+y,o[2]+r*Math.sin(t)],cell?[(cell[0]+cell[2]*i/n)/SIZE,(cell[1]+cell[3]*(1-f))/SIZE]:[i/n,y],h,k)}
  for(let a=0;a<m-1;a++)for(let i=0;i<n;i++){const s=j+a*(n+1)+i;I.push(s,s+1,s+n+2,s,s+n+2,s+n+1)}
 }
 const ball=(o,r,col,k=0,n=8,m=5)=>lathe(o,Array.from({length:m+1},(_,i)=>[r*Math.sin(Math.PI*i/m)+.0005,-r*Math.cos(Math.PI*i/m)]),col,k,n)
 // 平面曲線に沿う立ち面。uvは[道のり,高さ]
 function strip(path,y,Y,col,k=0,s0=0,vlow,vhigh){
  let s=s0
  const at=(f,i,s)=>typeof f==='function'?f(s,i):f
  for(let i=1;i<path.length;i++){
   const [a,b]=[path[i-1],path[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=s+l
   const p=at(y,i-1,s),q=at(y,i,t),m=at(Y,i-1,s),n=at(Y,i,t)
   quad([a[0],p,a[1]],[b[0],q,b[1]],[b[0],n,b[1]],[a[0],m,a[1]],col,k,[[s,vlow??p],[t,vlow??q],[t,vhigh??n],[s,vhigh??m]])
   s=t
  }
  return s
 }
 function flat(poly,y,col,k=0){
  const f=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[]),h=hex(col),j=P.length/3
  for(const p of poly)v([p[0],y,p[1]],p,h,k)
  for(const q of f)I.push(...q.map(i=>i+j))
 }
 const region=(cell,flip)=>{const [x,y,w,h]=cell,a=x/SIZE,b=(x+w)/SIZE,c=y/SIZE,d=(y+h)/SIZE;return flip?[[b,d],[a,d],[a,c],[b,c]]:[[a,d],[b,d],[b,c],[a,c]]}
 // a→b が見る人から見て左下→右下。
 const sign=(a,b,h,cell,col=0xffffff,k=K.print)=>quad(a,b,add(b,[0,h,0]),add(a,[0,h,0]),col,k,region(cell))
 function mesh(mat,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('finish',new T.Uint8BufferAttribute(C,4))
  g.setIndex(I);g.computeBoundingSphere();g.computeBoundingBox()
  const m=new T.Mesh(g,mat);m.name='P04　'+name;return m
 }
 return {v,quad,tri,prism,box,slab,beam,rod,lathe,ball,strip,flat,sign,mesh,region,link:list=>{for(const t of list)I.push(...t)},count:()=>[P.length/3,I.length/3]}
}
const offset=(path,w)=>path.map((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return [p[0]-y/l*w,p[1]+x/l*w]})
const lengths=path=>{let s=0;return path.map((p,i)=>i?s+=Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1]):0)}
function along(path,s){const L=lengths(path);let i=1;while(i<path.length-1&&L[i]<s)i++;const t=(s-L[i-1])/(L[i]-L[i-1]),a=path[i-1],b=path[i],l=L[i]-L[i-1];return {p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],t:[(b[0]-a[0])/l,(b[1]-a[1])/l]}}
const rng=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
// 左官壁。窓の四辺を抜き、それぞれの奥に向きの違う縦型の画面を納める。
function mudWall(m,path,holes,s0,back){
 const {quad,sign,strip}=m,L=lengths(path),total=L.at(-1),top=CEIL
 const cutS=[...new Set([0,total,...L,...holes.flatMap(h=>[h.s-h.w/2,h.s+h.w/2])].map(x=>+x.toFixed(4)))].sort((a,b)=>a-b)
 const cutY=[...new Set([.13,top,.7,1.3,1.8,2.3,...holes.flatMap(h=>[h.y-h.h/2,h.y+h.h/2])].map(x=>+x.toFixed(4)))].sort((a,b)=>a-b)
 const at=(s,y,w=0)=>{const {p,t}=along(path,s);return [p[0]+t[1]*-w,y,p[1]+t[0]*w]}
 for(let i=1;i<cutS.length;i++)for(let j=1;j<cutY.length;j++){
  const a=cutS[i-1],b=cutS[i],y=cutY[j-1],Y=cutY[j]
  if(holes.some(h=>(a+b)/2>h.s-h.w/2&&(a+b)/2<h.s+h.w/2&&(y+Y)/2>h.y-h.h/2&&(y+Y)/2<h.y+h.h/2))continue
  quad(at(a,y),at(b,y),at(b,Y),at(a,Y),mud,K.mud,[[a+s0,y],[b+s0,y],[b+s0,Y],[a+s0,Y]])
 }
 for(const h of holes){
  const a=h.s-h.w/2,b=h.s+h.w/2,y=h.y-h.h/2,Y=h.y+h.h/2,l=h.deep[0],r=h.deep[1],q=[[a+s0,y],[b+s0,y],[b+s0,Y],[a+s0,Y]],tone=0xd8c4bd
  quad(at(a,y),at(b,y),at(b,y,r),at(a,y,l),tone,K.mud,[[a+s0,1.95],[b+s0,1.95],[b+s0,2.05],[a+s0,2.05]])
  quad(at(a,Y),at(b,Y),at(b,Y,r),at(a,Y,l),0x8a736b,K.mud,q);quad(at(a,y),at(a,Y),at(a,Y,l),at(a,y,l),0xa88d84,K.mud,q);quad(at(b,y),at(b,Y),at(b,Y,r),at(b,y,r),tone,K.mud,q)
  const A=at(a+.012,y+.014,l-.004),B=at(b-.012,y+.014,r-.004)
  // 展示室側から見て正面方向が左、奥が右。
  sign(A,B,h.h-.028,cells[h.cell],0xffffff,K.screen)
 }
 // 足元は壁より奥へ引いた目地に灯を入れ、壁を浮かせる。
 const inner=offset(path,.09)
 strip(inner,FL,.14,ledc,K.lamp);strip(path,.128,.132,0x3a1c10,0)
 for(let i=1;i<path.length;i++)quad([path[i-1][0],.13,path[i-1][1]],[path[i][0],.13,path[i][1]],[inner[i][0],.13,inner[i][1]],[inner[i-1][0],.13,inner[i-1][1]],0x633017,0)
}
function envelope(m){
 const {quad,slab,box,strip,flat,rod}=m,{u0,u1,d0,d1,top}=shell,blk=0x3b3531
 // 床、外周、上部。開口のある正面の壁は二つの扉口を避けて分ける。
 for(let i=0;i<8;i++)for(let j=0;j<11;j++){const a=u0+(u1-u0)*i/8,b=u0+(u1-u0)*(i+1)/8,c=2.08+(14.4-2.08)*j/11,d=2.08+(14.4-2.08)*(j+1)/11;quad([a,FL,c],[b,FL,c],[b,FL,d],[a,FL,d],0xffffff,K.floor)}
 for(const [a,b] of [[u0,51.86],[56.86,u1]])quad([a,FL,d0],[b,FL,d0],[b,FL,2.08],[a,FL,2.08],0xffffff,K.floor)
 for(let i=0;i<8;i++)quad([u0+(u1-u0)*i/8,FL-.004,14.4],[u0+(u1-u0)*(i+1)/8,FL-.004,14.4],[u0+(u1-u0)*(i+1)/8,FL-.004,d1],[u0+(u1-u0)*i/8,FL-.004,d1],0xffffff,K.floor)
 for(const [a,b] of [alcove.enter,alcove.leave]){
  const y=a>54?.012:.082
  quad([a,y,-.02],[b,y,-.02],[b,y===.012?FL+.004:y,2.1],[a,y===.012?FL+.004:y,2.1],0x55504a,K.mat)
  if(a<54)quad([a,.004,-.42],[b,.004,-.42],[b,.082,-.02],[a,.082,-.02],0x6b665e,K.mat)
  quad([a,y+.006,.35],[b,y+.006,.35],[b,y+.012,1.4],[a,y+.012,1.4],0x2a2725,K.mat)
  // 扉前後の黄色い点字鋲と排水の見切り
  for(let i=0;i<20;i++)for(let j=0;j<3;j++)rod([a+.37+i*.088,FL+.001,2.44+j*.072],[a+.37+i*.088,FL+.009,2.44+j*.072],.017,0xd7a427,K.matte,6,.013)
  slab(a+.05,b-.05,FL+.004,FL+.013,2.03,2.13,0x8f9294,K.metal)
 }
 quad([u0,-.02,d0],[u0,-.02,d1],[u0,top,d1],[u0,top,d0],0x6a4228,0)
 quad([u1,-.02,d0],[u1,-.02,d1],[u1,top,d1],[u1,top,d0],0x1b1816,K.black)
 quad([u0,-.02,d1],[u1,-.02,d1],[u1,top,d1],[u0,top,d1],blk,K.black)
 quad([u0,top,d0],[u1,top,d0],[u1,top,d1],[u0,top,d1],0x4a3c30,K.black)
 // 正面側の内壁。左隅は段床と二階で共用する杉板。
 quad([u0,0,d0],[51.86,0,d0],[51.86,top,d0],[u0,top,d0],0xc58a4b,K.wood,[[0,0],[0,2.7],[7,2.7],[7,0]])
 quad([51.86,2.99,d0],[u1,2.99,d0],[u1,top,d0],[51.86,top,d0],0x3a302a,0)
 quad([56.86,0,d0],[u1,0,d0],[u1,3,d0],[56.86,3,d0],0x6b3a20,0)
 for(const [u,k] of [[51.85,0xa4512a],[54.27,0x4b3a33],[54.45,0x4b3a33],[56.87,0x3c2a22]])quad([u,0,d0],[u,0,2.1],[u,3.02,2.1],[u,3.02,d0],k,0)
 slab(54.26,54.46,FL,3.02,2.05,2.12,0x3a3430,0)
 quad([51.8,2.965,d0],[56.9,2.965,d0],[56.9,2.965,2.1],[51.8,2.965,2.1],0x5c5f62,0)
 for(const [a,b] of [alcove.enter,alcove.leave]){
  slab(a,b,2.42,3,2.06,2.14,0x191614,K.black)
  slab(a+.72,b-.72,2.43,2.55,1.93,2.06,0x15120f,0)
  // 外開きの扉。両側へ畳み、入口左の扉だけに三か国語の挨拶が入る。
  for(const s of [-1,1]){
   const u=s<0?a+.075:b-.075
   slab(u-.03,u+.03,.10,2.40,.92,2.03,0x5d6065,0)
   m.beam([u-s*.075,.96,1.03],[u-s*.075,1.31,1.03],.045,.018,0xb9b3a4,K.metal)
   for(const y of [.32,1.21,2.13])rod([u-s*.04,y-.05,2.02],[u-s*.04,y+.05,2.02],.013,0x9b9a94,K.metal)
  }
 }
 m.sign([54.572,1.07,1.02],[54.572,1.07,1.94],.75,cells.door)
 m.sign([54.148,.88,1.94],[54.148,.88,1.05],1.15,cells.menu)
 // 背後の壁。円形劇場の左は楽屋と階段下、右は黒幕の設備側。
 quad([u0,0,12.05],[51.2,0,12.05],[51.2,top,12.05],[u0,top,12.05],0x573314,0)
 quad([51.2,0,12.05],[51.2,0,15.35],[51.2,top,15.35],[51.2,top,12.05],0x472a13,0)
 quad([59.1,0,13.4],[59.1,0,15.85],[59.1,top,15.85],[59.1,top,13.4],0x2a2522,K.black)
 // 壁の端から羊毛の壁掛けの裏へ折り返し、円筒画面の裏が見えるすき間を塞ぐ。
 quad([58.88,0,15.58],[59.1,0,15.85],[59.1,2.9,15.85],[58.88,2.9,15.58],0x2a2522,K.black)
 quad([59.1,0,13.42],[u1,0,13.42],[u1,top,13.42],[59.1,top,13.42],0x2a2522,K.black)
}
function ceilings(m){
 const {quad,slab,box,flat,strip,rod,lathe,beam}=m
 // 左官壁側だけに掛かる光沢天井。展示室の縁は大きく波打ち、その先は黒い吹抜け。
 const edge=smooth([[57.35,.2],[57.35,2.4],[57.15,4.6],[56.75,7],[56.35,9.2],[55.9,10.9],[55.3,12.2],[53.6,12.95],[51.2,13.05]],5)
 const hole=smooth([[51.86,3.05],[51.3,3.32],[50.7,3.7],[50.45,4.1]],5)
 flat([[51.87,2.1],...hole,[50.45,10.38],[49.2,10.42],[49.2,12.04],[51.2,12.04],...[...edge].reverse().filter(p=>p[1]>2.1),[57.35,2.1]],CEIL,0xffffff,K.mirror)
 strip(edge,CEIL,CEIL+.24,0x2a211b,0)
 quad([51.87,CEIL+.004,2.1],[57.35,CEIL+.004,2.1],[57.35,3.05,2.1],[51.87,3.05,2.1],0x1c1816,0)
 // 段床の上。杉の天板と塗り壁の輪が中心へ向かって一段ずつ上がる。
 const c=[50.4,1.35],arc=(r,n=34,e=0)=>Array.from({length:n+1},(_,i)=>{const t=tau*i/n;return [Math.max(49.15+e,Math.min(51.84-e,c[0]+r*Math.sin(t))),Math.max(1.13+e,Math.min(4.1-e,c[1]-r*Math.cos(t)))]})
 const ring=(r,R,y,col,k)=>{const a=arc(r),b=arc(R);for(let i=1;i<a.length;i++)quad([a[i-1][0],y,a[i-1][1]],[a[i][0],y,a[i][1]],[b[i][0],y,b[i][1]],[b[i-1][0],y,b[i-1][1]],col,k,[a[i-1],a[i],b[i],b[i-1]].map(p=>[p[1],p[0]]))}
 for(const [r,R,y] of [[0,.62,3.12],[.62,1.32,3.05],[1.32,2.08,2.97],[2.08,3.4,2.88]])ring(r+.13,R,y,pale,K.wood)
 for(const [r,y] of [[.62,2.98],[1.32,2.9],[2.08,2.81]]){ring(r,r+.13,y,0xc77e45,K.coat);strip(arc(r+.135,34,.012),y+.004,y+.03,ledc,K.lamp);strip(arc(r,34,.004),y,y+.12,0xb06a35,K.coat);strip(arc(r+.13,34,.008),y+.032,y+.1,0xb06a35,K.coat)}
 // 埋込灯、空調の黒枠、非常口灯。
 for(const [u,d] of [[55.7,2.9],[55.75,4],[55.75,5.1],[55.7,6.2],[55.5,7.6],[55.75,8.9],[56.15,9.9],[53.2,3.4],[53.3,5.3],[53.3,7.2],[53.4,9.2],[52.7,11.3],[54.5,3.1],[54.5,4.6],[54.5,6.1],[54.3,11.7]]){rod([u,CEIL-.006,d],[u,CEIL+.01,d],.052,0xb9b2a5,K.metal,12);rod([u,CEIL-.008,d],[u,CEIL-.004,d],.027,0xffd9a0,K.lamp,10)}
 for(const [u,d,w] of [[56.35,4.7,.46],[53.35,8.1,.5],[54.1,9.6,.4],[51.4,4.75,.4]]){for(const s of [-1,1]){box(u+s*w/2,CEIL-.008,d,.035,.03,w+.035,0x120f0d);box(u,CEIL-.008,d+s*w/2,w,.03,.035,0x120f0d)}box(u,CEIL-.001,d,w,.01,w,0x241d19,K.black)}
 for(const [u,d] of [[56.35,6.4],[52.3,9.7]]){rod([u,CEIL-.012,d],[u,CEIL,d],.13,0xb1a99a,0,18)}
 for(const [u,d,a] of [[55.65,2.72,1],[53.07,2.72,-1]]){beam([u-.17,CEIL-.03,d],[u-.17,CEIL-.2,d],.012,.012,0x222222);box(u,CEIL-.2,d,.42,.22,.05,0x14865a);m.sign([u+.2,CEIL-.3,d+.027],[u-.2,CEIL-.3,d+.027],.2,cells.exit)}
 // 羊毛の壁掛けの上に下がる銀色の蛇腹管
 {const w=[];for(let i=0;i<=22;i++)w.push([.105+.012*(i%2),i*.045]);lathe([57.75,3.55,14.3],w,0xb5afa4,K.metal,10);rod([57.75,4.54,14.3],[58.55,4.72,14.0],.11,0xa8a297,K.metal,10)}
 // 吹抜け側の架構。黒い布、角ダクト、映写機、昼色の小さな光点。手前は二階のスパが張り出すので、その外側に収める。
 const from=d=>d<5.9?58.5:57.2
 for(let i=0;i<6;i++){const d=1.3+2.2*i;beam([from(d),5.15-.02*i,d],[60.8,5.15-.02*i,d],.12,.22,0x171412,K.black)}
 for(let i=0;i<5;i++){const d=1.4+2.4*i,u=from(d);quad([u,4.7,d],[60.75,4.7,d],[60.75,4.45,d+1.2],[u,4.45,d+1.2],0x25201e,K.black);quad([u,4.45,d+1.2],[60.75,4.45,d+1.2],[60.75,4.7,d+2.4],[u,4.7,d+2.4],0x25201e,K.black)}
 rod([58.78,4.15,.6],[58.78,4.15,13],.17,0x2d2927,K.black,10);beam([58.6,3.35,.4],[58.6,3.35,12.6],.06,.06,0x0e0d0c)
 for(const d of [3,4.9,6.8,8.7]){box(58.62,3.12,d,.34,.17,.46,0x1b1a19);rod([58.8,3.1,d+.1],[58.87,3.08,d+.1],.045,0x9ccaff,K.lamp,10);rod([58.6,3.2,d],[58.6,3.36,d],.02,0x141211)}
 for(const d of [2.1,4.1,5.8,7.7,9.6,11.4]){rod([58.62,3.3,d],[58.7,3.12,d],.035,0x181513,0,8);rod([58.7,3.12,d],[58.705,3.11,d],.028,0xffdf9e,K.lamp,8)}
}
// 縄は一本ずつ、水平の織面は波打つ帯。扉側の隅では細くなり、直交する壁へ回り込む。
export function band(s,total){
 const g=(a,b)=>{const t=Math.max(0,Math.min(1,(s-a)/(b-a)));return t*t*(3-2*t)}
 const mid=1.34-.09*g(.6,2.1)+.78*g(2.4,6.9)-.62*g(8.8,total)+.10*Math.sin(s*1.05)*g(1,3)*(1-g(9.5,12))
 const wide=.36+.94*g(2,6.6)-.92*g(9.1,12.2)
 return [mid,wide]
}
function strata(m,room){
 const {strip,rod,box,quad,beam,lathe,ball}=m,r=rng(77)
 const path=[...ropeWall,...ropeEnd],L=lengths(path),total=L.at(-1),n=Math.floor(total/.19)
 // 背壁と、投影の抜け影を受ける下地
 const wall=offset(path,.24),lo=(s)=>{const [y,w]=band(s,12.8);return [y-w*.5-.47,w]}
 for(let i=0;i<60;i++){
  const a=total*i/60,b=total*(i+1)/60,A=along(wall,Math.min(a,lengths(wall).at(-1)-.001)).p,B=along(wall,Math.min(b,lengths(wall).at(-1)-.001)).p
  const [p,w]=lo(a),[q,x]=lo(b),v=(y,p,w)=>(y-p)/w+.5
  quad([A[0],FL,A[1]],[B[0],FL,B[1]],[B[0],3.62,B[1]],[A[0],3.62,A[1]],0xffffff,K.back,[[a,v(FL,p,w)],[b,v(FL,q,x)],[b,v(3.62,q,x)],[a,v(3.62,p,w)]])
 }
 // 黒い台。壁の外へ15cm出し、内側に暖色の床灯を通す。
 const face=offset(path,-.13);strip(face,FL,.2,0x15110f,0)
 for(let i=1;i<path.length;i++)quad([face[i-1][0],.2,face[i-1][1]],[face[i][0],.2,face[i][1]],[wall[i][0],.2,wall[i][1]],[wall[i-1][0],.2,wall[i-1][1]],0x19130f,0)
 strip(offset(path,.13),.201,.232,ledc,K.lamp)
 const M=88
 for(let i=0;i<M;i++){
  const a=total*i/M,b=total*(i+1)/M,A=along(path,a).p,B=along(path,Math.min(b,total-.001)).p,[p,w]=band(a,12.8),[q,x]=band(b,12.8)
  quad([A[0],p-w/2,A[1]],[B[0],q-x/2,B[1]],[B[0],q+x/2,B[1]],[A[0],p+w/2,A[1]],0xffffff,K.weave,[[a,0],[b,0],[b,1],[a,1]])
 }
 const rail=offset(path,.05)
 for(let i=1;i<rail.length;i++)rod([rail[i-1][0],3.2,rail[i-1][1]],[rail[i][0],3.2,rail[i][1]],.021,0x4d3a29,K.metal,6,.021,false)
 for(let i=0;i<=n;i++){
  const {p,t}=along(path,Math.min(total-.002,.02+i*total/n)),q=[p[0]-t[1]*.012*(i%2?1:-1),p[1]+t[0]*.012*(i%2?1:-1)]
  rod([q[0],.2,q[1]],[q[0],3.18,q[1]],.0105,0xd5b98b,K.rope,5,.0105,false)
  rod([q[0],3.14,q[1]],[q[0],3.25,q[1]],.024,0xd9c39c,K.rope,5,.017);rod([q[0],3.22,q[1]],[q[0]+(r()-.5)*.05,3.33,q[1]+(r()-.5)*.05],.013,0xd9c39c,K.rope,4,.006)
 }
 // 投影された語。帯の中央線に沿わせて一語ずつ曲げる。
 const put=[[3.3,.60,.36,3],[4.5,.36,.42,4],[5.2,.86,.36,1],[6,.62,.34,2],[6.9,.90,.34,0],[7.2,.34,.40,7],[8.1,.62,.34,11],[8.6,.86,.36,5],[9.1,.30,.40,8],[9.9,.58,.32,6],[10.5,.80,.24,9],[4,.20,.30,10]]
 for(const [s,t,w,i] of put){
  const [x,y,W,H]=wordCell(i,0),h=w*2*H/W,k=6
  for(let j=0;j<k;j++){
   const a=s-w+2*w*j/k,b=s-w+2*w*(j+1)/k,A=along(offset(path,-.022),a).p,B=along(offset(path,-.022),b).p,[p,c]=band(a,12.8),[q,e]=band(b,12.8)
   const f=(p+(t-.5)*c),g=(q+(t-.5)*e),z=o=>(x+W*(o/k))/SIZE,v0=(y+H)/SIZE,v1=y/SIZE
   quad([A[0],f-h/2,A[1]],[B[0],g-h/2,B[1]],[B[0],g+h/2,B[1]],[A[0],f+h/2,A[1]],0xffffff,K.word,[[z(j),v0],[z(j+1),v0],[z(j+1),v1],[z(j),v1]])
  }
 }
 // 音石の台。細い鉄脚、21枚の燧石、集音の小さなマイクと撥。
 for(let i=1;i<stoneLine.length;i++){
  const [a,b]=[stoneLine[i-1],stoneLine[i]]
  for(const s of [-.13,.13])beam([a[0]+s,.735,a[1]],[b[0]+s,.735,b[1]],.022,.034,0x14110f,K.metal)
  if(i%2){for(const s of [-1,1])for(const e of [0,.24])rod([a[0]+s*.13,.73,a[1]+e],[a[0]+s*.19,FL,a[1]+.02+e*.8],.0085,0x14110f,K.metal,6);for(const s of [-1,1])rod([a[0]+s*.19,FL+.012,a[1]+.02],[a[0]+s*.19,FL+.012,a[1]+.212],.0085,0x14110f,K.metal,6)}
 }
 const curve=smooth(stoneLine,3)
 for(let i=0;i<21;i++){
  const {p}=along(curve,.08+i*.158),w=.105+.026*r(),l=.30+.09*r(),y=.768,q=(r()-.5)*.16,k=[0x4d382b,0x5f4632,0x3f2f27,0x6d523c][i%4]
  const top=[],low=[];for(let j=0;j<8;j++){const t=tau*j/8,f=.83+.24*r(),x=Math.cos(t)*l/2*f,z=Math.sin(t)*w/2*f;low.push([p[0]+x+z*q,y,p[1]+z-x*q]);top.push([p[0]+x*.86+z*q,y+.027+.017*r(),p[1]+z*.8-x*q])}
  for(let j=0;j<8;j++){const o=(j+1)%8;quad(low[j],low[o],top[o],top[j],k,K.grain);m.tri(top[0],top[j],top[o],k,K.grain)}
  if(i%3===1){rod([p[0]+.17,.75,p[1]],[p[0]+.185,.89,p[1]+.01],.004,0x111111,0,5);rod([p[0]+.185,.88,p[1]+.01],[p[0]+.13,.905,p[1]+.005],.009,0x0f0f0f,0,6)}
 }
 for(const s of [.7,1.8,2.9]){const {p}=along(curve,s);rod([p[0]-.10,.815,p[1]-.02],[p[0]-.16,.825,p[1]+.27],.006,0xc79a62,K.wood,5);ball([p[0]-.10,.817,p[1]-.02],.019,0x3a2418,0,7,4)}
 // 扉側の隅。赤い敷物の上に毛糸の錘、真鍮の珈琲器、砂の盆、木の臼。
 quad([58.25,FL+.008,.72],[60.05,FL+.008,.72],[60.05,FL+.008,1.62],[58.25,FL+.008,1.62],0x8d1f1d,K.cloth)
 for(let i=0;i<9;i++)quad([58.25+i*.2,FL+.0105,.72],[58.3+i*.2,FL+.0105,.72],[58.3+i*.2,FL+.0105,1.62],[58.25+i*.2,FL+.0105,1.62],i%2?0x211917:0xe2cda5,K.cloth)
 const yarn=(u,d,h,w,k,y=FL)=>{lathe([u,y,d],[[.001,0],[w,.005],[w*1.05,h*.2],[w*.97,h*.94],[w*.38,h],[w*.34,h*.97],[.001,h*.97]],k,K.cloth,12)}
 for(const [u,d,h,w,k] of [[58.35,.74,.25,.13,0x3b2f2b],[58.66,.68,.3,.12,0xb7623a],[59.02,.66,.27,.12,0xd9b98a],[59.36,.65,.24,.13,0xe6d9bd],[59.7,.66,.27,.12,0x3c3a35],[60.02,.8,.3,.13,0x7a3726],[60.1,1.12,.25,.13,0x49523d],[58.2,1.06,.27,.14,0x5a3123],[58.3,1.42,.23,.13,0xe5d6b7],[60.08,1.42,.22,.12,0xcfae7c]])yarn(u,d,h,w,k)
 yarn(58.52,.9,.2,.12,0x2f2624,FL+.0);yarn(59.9,1,.21,.11,0xd37b3e)
 const pot=(u,d,s,y=FL)=>{lathe([u,y,d],[[.001,0],[.085,.004],[.105,.05],[.10,.11],[.06,.18],[.052,.22],[.078,.25],[.066,.265],[.03,.30],[.014,.325],[.018,.345],[.001,.37]].map(p=>p.map(q=>q*s)),brass,K.metal,14);rod([u-.06*s,y+.2*s,d],[u-.2*s,y+.25*s,d],.022*s,brass,K.metal,6,.007*s);const h=[[.055,.225],[.125,.21],[.13,.13],[.098,.075]];for(let i=1;i<4;i++)rod([u+h[i-1][0]*s,y+h[i-1][1]*s,d],[u+h[i][0]*s,y+h[i][1]*s,d],.009*s,brass,K.metal,6)}
 pot(58.75,.72,1.05,FL+.3);pot(59.02,.98,.78);pot(59.62,.86,.72);pot(59.82,1.32,.62);pot(58.72,1.4,.6)
 box(59.27,FL+.09,1.2,.74,.18,.42,brass,K.metal);box(59.2,FL+.185,1.2,.56,.012,.35,0xb0592a,K.grain);for(const s of [-1,1])for(const e of [-1,1])lathe([59.27+s*.35,FL+.18,1.2+e*.2],[[.02,0],[.028,.02],[.012,.05],[.02,.07],[.001,.09]],brass,K.metal,8)
 for(const [u,d] of [[58.52,1.24],[60.0,1.62]]){lathe([u,FL,d],[[.001,0],[.13,.01],[.10,.07],[.115,.13],[.085,.19],[.11,.24],[.09,.25],[.001,.25]],0x2b1a14,K.metal,14);lathe([u,FL+.24,d],[[.028,0],[.022,.24],[.034,.29],[.024,.33],[.026,.5],[.036,.55],[.001,.59]],0x21140f,K.metal,8)}
 rod([57.72,FL,.8],[57.72,FL+.34,.8],.19,0x211b18,0,14,.21)
 for(let i=0;i<16;i++){const a=i*2.4,h=.7+r()*.7,u=57.72+Math.cos(a)*.27*r(),d=.8+Math.sin(a)*.24*r();rod([57.72,FL+.3,.8],[u,h,d],.007,0x5d4a31,0,4,.003);for(let j=0;j<16;j++){const q=[u+(r()-.5)*.38,h+(r()-.4)*.42,d+(r()-.5)*.3];m.tri(q,add(q,[.045*(r()-.5),.03,.03*(r()-.5)]),add(q,[.045*(r()-.5),-.03,.045*(r()-.5)]),[0x65744d,0x7c8a60,0x4e5c3d][j%3],0)}}
}
function gap(m){
 const {box,rod,strip,quad,beam}=m,r=rng(31)
 // 二枚の左官壁の間に垂れる紐。奥に売店の灯と丸太が透ける。
 const [a,b]=[mudA.at(-1),mudB[0]]
 beam([a[0]-.1,CEIL-.02,a[1]],[b[0]-.1,CEIL-.02,b[1]],.05,.05,0x4a3522)
 for(let i=0;i<86;i++){const t=(i+.5)/86,u=a[0]-.1+(b[0]-a[0])*t+(i%3-1)*.025,d=a[1]+.02+(b[1]-a[1]-.04)*t;rod([u,FL+.05+.06*r(),d+.01*r()],[u,CEIL-.03,d],.0042,[0xcdb083,0xb9986a,0xe0c89d][i%3],K.string,3,.0042,false)}
 for(const p of [[mudA.at(-1),[shelf.face,7]],[[54.38,8.12],mudB[0]]])strip(p,FL,CEIL,0xd4bcb2,K.mud,3)
 strip(smooth([[54.38,8.12],[54.52,8.9],[54.95,9.85],partition[0]],4),FL,CEIL,0x9b8379,K.mud,1)
 strip([mudB.at(-1),partition[0]],FL,CEIL,0x7a5d53,K.mud,3)
 // 劇場の二口を分ける黒い仕切り。上は光沢面に入替えの案内、下は展示室と売店の両側から使う、奥へ抜けた靴箱。
 // 段は映像の明部を持ち上げて数えた約20cm間隔。列の幅は斜めからの写りによる推定。
 const [p,q]=partition,at=(t,w=0)=>[p[0]+(q[0]-p[0])*t+.982*w,p[1]+(q[1]-p[1])*t+.19*w],T0=.05,T1=.95,low=.08,high=1.62,rows=8,cols=8
 for(const s of [-.15,.15]){const a=at(0,s),b=at(1,s);quad([a[0],high,a[1]],[b[0],high,b[1]],[b[0],3.6,b[1]],[a[0],3.6,a[1]],0x171412,K.black)}
 for(const t of [T0/2,1-T0/2]){const [u,d]=at(t);box(u,(FL+high)/2,d,.3,high-FL,T0*3.09,0x171412,K.black,.19)}
 for(let j=0;j<=rows;j++){const y=low+(high-low)*j/rows,a=at(T0),b=at(T1);beam([a[0],y,a[1]],[b[0],y,b[1]],.3,.018,0x211c1b,K.metal)}
 for(let i=1;i<cols;i++){const [u,d]=at(T0+(T1-T0)*i/cols);box(u,(low+high)/2,d,.29,high-low,.016,0x211c1b,K.metal,.19)}
 {const a=at(.40,.156),b=at(.81,.156);m.sign([a[0],1.68,a[1]],[b[0],1.68,b[1]],.217,cells.notice)}
 // 靴を脱ぐ場所の敷物。展示室側は麻色、売店側は畳の緑を帯びる。
 m.flat([[55.24,13.66],[56.6,13.98],[56.95,12.2],[55.62,11.75]],FL+.007,0xa08f72,K.mat)
 m.flat([[54.86,13.66],[53.4,13.98],[53.2,12.3],[55.15,11.8]],FL+.007,0x8a8d6e,K.mat)
}
function cinema(m,small){
 const {quad,strip,rod,box,beam,v,flat,lathe,ball,tri}=m,{u,d,r,R,top,dome,sand}=theatre,rad=Math.PI/180
 const open=a=>Object.values(doors).some(([p,q])=>a>p&&a<q)
 const marks=[...new Set([...Array.from({length:121},(_,i)=>-180+i*3),...Object.values(doors).flat()])].sort((a,b)=>a-b)
 for(let i=1;i<marks.length;i++){
  const a=marks[i-1],b=marks[i],c=(a+b)/2,[A,B]=[polar(a,r),polar(b,r)],o=open(c),y0=o?2.42:.14
  // 円筒形の画面。出入口の上だけは画面を残し、口には透ける紐を掛ける。
  quad([A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],top,B[1]],[A[0],top,A[1]],0xffffff,K.desert,[[a*rad,y0],[b*rad,y0],[b*rad,top],[a*rad,top]])
  if(!o)quad([A[0],FL,A[1]],[B[0],FL,B[1]],[B[0],.14,B[1]],[A[0],.14,A[1]],0x0b0b0d,0)
  // 床の黒い輪、画面の上の設備天井、星空の円い縁
  const C=polar(a,sand),D=polar(b,sand);quad([A[0],FL+.004,A[1]],[B[0],FL+.004,B[1]],[D[0],FL+.004,D[1]],[C[0],FL+.004,C[1]],0x12161c,K.metal)
  const X=polar(a,dome),Y=polar(b,dome);quad([A[0],top,A[1]],[B[0],top,B[1]],[Y[0],top+.03,Y[1]],[X[0],top+.03,X[1]],0x191a1f,K.black)
  quad([X[0],top+.03,X[1]],[Y[0],top+.03,Y[1]],[Y[0],top+.36,Y[1]],[X[0],top+.36,X[1]],0x0e0f14,K.black)
  const N=6,z=(t,g)=>{const w=dome*Math.sin(t*Math.PI/2),q=polar(g,w);return [[q[0],top+.36+1.15*Math.cos(t*Math.PI/2),q[1]],[q[0]-u,q[1]-d]]}
  for(let j=0;j<N;j++){const k=[z(j/N,a),z(j/N,b),z((j+1)/N,b),z((j+1)/N,a)];quad(...k.map(e=>e[0]),0xffffff,K.dome,k.map(e=>e[1]))}
 }
 // 円天井の外殻。展示室や売店の上から、星空の裏が光って見えないように暗く覆う。
 lathe([u,top,d],[[dome*1.05,.04],[dome*1.05,.42],...[.3,.6,.85].map(t=>[dome*1.05*Math.cos(t*Math.PI/2),.42+1.23*Math.sin(t*Math.PI/2)]),[.001,1.65]],0x0c0d12,K.black,24)
 // 赤い砂。縁は低く、中央は来場者が座る緩い起伏。足跡は材質側の細かな陰影。
 const nr=small?16:24,na=small?60:96,start=m.count()[0],h=[182,76,38]
 for(let i=0;i<=nr;i++)for(let j=0;j<na;j++){const t=i/nr,w=sand*Math.sqrt(t),a=360*j/na,[x,z]=polar(a,w),y=sandLevel(x,z)+(.016*Math.sin(x*4.1+z*2.3)+.012*Math.sin(x*7.7-z*6.1))*Math.min(1,(1-t)*6);v([x,i===nr?FL+.006:y,z],[x,z],h,K.sand)}
 const tr=[];for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const a=start+i*na+j,b=start+i*na+(j+1)%na;tr.push([a,b,b+na],[a,b+na,a+na])}
 m.link(tr)
 // 出入口の砂留めマット、幕、薄い紐
 for(const [name,[a,b]] of Object.entries(doors)){
  const P=[polar(a,r+.3),polar(b,r+.3),polar(b,3.72),polar(a,3.72)],lv=name==='escape'?0:1
  if(lv)for(let i=0;i<6;i++){const f=t=>[P[0],P[1],P[2],P[3]].map((p,k)=>{const q=k<2?P[k]:P[k],o=k===0||k===3?[P[0],P[3]]:[P[1],P[2]];return [o[0][0]+(o[1][0]-o[0][0])*t,o[0][1]+(o[1][1]-o[0][1])*t]});const A=f(i/6),B=f((i+1)/6),y=p=>Math.max(FL,sandLevel(...p))+.012;quad([A[0][0],y(A[0]),A[0][1]],[A[1][0],y(A[1]),A[1][1]],[B[1][0],y(B[1]),B[1][1]],[B[0][0],y(B[0]),B[0][1]],0xb29a78,K.mat)}
  const n=small?46:74;for(let i=0;i<n;i++){const g=a+(b-a)*(i+.5)/n,p=polar(g,r-.05-.03*(i%3));rod([p[0],FL+.09,p[1]],[p[0],2.46,p[1]],.0036,0xa7b3c9,K.string,3,.0036,false)}
  for(const s of [a,b]){const p=polar(s,r+.02),q=polar(s,R+.12);quad([p[0],FL,p[1]],[q[0],FL,q[1]],[q[0],3,q[1]],[p[0],3,p[1]],0x18151c,K.black);for(let j=0;j<5;j++){const w=polar(s+(s===a?1:-1)*(.35+j*.4),r+.13+(j%2)*.05);if(lv)rod([w[0],FL+.03,w[1]],[w[0],2.6,w[1]],.036,0x1b1626,K.black,6,.036,false)}}
  const A=polar(a,r+.07),B=polar(b,r+.07);beam([A[0],2.44,A[1]],[B[0],2.44,B[1]],.12,.05,0x101014)
  if(!lv){const e=polar((a+b)/2,r-.09),f=polar((a+b)/2-1.6,r-.09),g=polar((a+b)/2+1.6,r-.09);m.sign([g[0],2.52,g[1]],[f[0],2.52,f[1]],.15,cells.exit);const C=polar(a,r+.5),D=polar(b,r+.5);quad([C[0],FL,C[1]],[D[0],FL,D[1]],[D[0],2.5,D[1]],[C[0],2.5,C[1]],0xffffff,K.desert,[[a*rad,FL],[b*rad,FL],[b*rad,2.5],[a*rad,2.5]])}
 }
 // 輪の天井に付く映写機、丸灯、首振り灯。数は写真に写る間隔からの復元。
 for(let i=0;i<12;i++){const a=15+i*30,p=polar(a,4.35),q=polar(a,4.18);box(p[0],top-.06,p[1],.2,.12,.26,0x121317,0,a*rad);if(i%3===0){rod([q[0],top-.07,q[1]],[q[0]+.02,top-.12,q[1]],.045,0x7fc4ff,K.lamp,8)}const o=polar(a+14,3.35);rod([o[0],top-.045,o[1]],[o[0],top+.03,o[1]],.045,0x1b1a1b,0,10);rod([o[0],top-.05,o[1]],[o[0],top-.044,o[1]],.026,0xffc873,K.lamp,8)}
 for(const a of [42,138,222,318]){const p=polar(a,3.02);rod([p[0],top+.03,p[1]],[p[0],top-.11,p[1]],.05,0x0f1013,0,8);const q=polar(a,2.86);rod([p[0],top-.11,p[1]],[q[0],top-.23,q[1]],.08,0x15161a,0,10,.092);rod([q[0],top-.232,q[1]],[q[0],top-.236,q[1]],.066,0x9ad2ff,K.lamp,12)}
 for(const a of [8,98,188,278]){const p=polar(a,3.9);for(let j=0;j<6;j++)box(p[0]+(j-2.5)*.05,top-.004,p[1],.022,.012,.3,0x08090a)}
 // 外側。売店へ向く半分は杉の丸太、展示室側は黒い羊毛の壁掛けと、上から覗く丸太の頭。
 const rr=rng(9),logs=(from,to,low,tall)=>{let a=from;while(a<to){const w=.052+.024*rr(),step=(w*2-.004)/(R+.04)/rad;const p=polar(a+step/2,R+.03);if(!open(a+step/2)){const y=tall?tall(rr):6.6;rod([p[0],low,p[1]],[p[0]+(rr()-.5)*.02,y,p[1]],w,[0xb98a56,0xc89a63,0xa67846,0xd0a771,0x9d7042][Math.floor(rr()*5)],K.log,small?6:9,w*.97)}a+=step}}
 logs(-50,doors.leave[0],FL)
 logs(doors.leave[1],doors.enter[0],2.5,()=>3.2)
 logs(doors.leave[0],doors.leave[1],FL)
 logs(doors.enter[1]+.3,47,2.72,q=>2.92+q()*.55)
 strip(Array.from({length:12},(_,i)=>polar(-50+i*3,R+.115)),2.62,2.67,0x1c1a18,K.metal)
 const cloth=Array.from({length:25},(_,i)=>{const a=doors.enter[1]+.6+i*1.18;return polar(a,R+.1+.02*Math.sin(a*1.9)+.012*Math.sin(a*4.7))})
 strip(cloth,FL+.06,2.78,0xffffff,K.felt)
 strip(cloth,2.78,2.81,0x1b1612,0)
 // 画面の裏が見えないよう、二口の間、両脇の外側、丸太の裏を黒い面で塞ぐ
 for(const [g,h] of [[doors.leave[1]-.1,doors.enter[0]+.1],[doors.enter[1]-.1,doors.enter[1]+3],[-50,doors.leave[0]+.1]])strip(Array.from({length:9},(_,i)=>polar(g+(h-g)*i/8,r+.18)),FL,3.3,0x161214,K.black)
 for(const [a,b] of [doors.enter,doors.leave]){const A=polar(a,R),B=polar(b,R);quad([A[0],2.5,A[1]],[B[0],2.5,B[1]],[B[0],3.3,B[1]],[A[0],3.3,A[1]],0x161214,K.black)}
 // 丸太沿いの丸椅子
 for(const [x,z] of stools){rod([x,.46,z],[x,.492,z],.165,0xd9ab6c,K.wood,18);for(let i=0;i<4;i++){const t=tau*(i+.5)/4;rod([x+.115*Math.cos(t),.46,z+.115*Math.sin(t)],[x+.17*Math.cos(t),FL,z+.17*Math.sin(t)],.011,0xe4e0d8,0,6)}}
}
// 売店。壁の裏の木棚、曲面の塗り腰壁、厨房、段床と階段までが一つの部屋に続く。
function shop(m,room,glass,small){
 const {box,slab,quad,beam,rod,strip,flat,lathe,ball,tri,sign}=m,r=rng(512)
 const s=shelf,red=0x9a4a33
 quad([s.back,.9,s.from],[s.back,.9,s.to],[s.back,CEIL,s.to],[s.back,CEIL,s.from],0x9b3e2a,K.coat,[[0,2],[4.7,2],[4.7,2.9],[0,2.9]])
 for(let i=0;i<6;i++){const w=(s.to-s.from)/6,d=s.from+w*i;quad([s.face,.2,d+.008],[s.face,.2,d+w-.008],[s.face,.86,d+w-.008],[s.face,.86,d+.008],0xc77dff,K.coat,[[d,1.5],[d+w,1.5],[d+w,2.16],[d,2.16]])}
 slab(s.face+.012,s.back,.14,.9,s.from,s.to,0x3b1d13,0);slab(s.face+.07,s.back,FL,.16,s.from,s.to,0x1a1210,0);slab(s.face+.064,s.face+.072,FL+.01,.12,s.from,s.to,ledc,K.lamp)
 slab(s.face-.03,s.back,.875,.925,s.from,s.to,pale,K.wood)
 for(const y of [1.35,1.78,2.2,2.58]){slab(s.face-.005,s.back,y-.022,y+.022,s.from,s.to,wood,K.wood);slab(s.back-.02,s.back-.012,y-.05,y-.03,s.from+.04,s.to-.04,ledc,K.lamp)}
 for(const d of [s.from+.02,s.to-.02])slab(s.face-.01,s.back,.9,CEIL,d-.02,d+.02,0x8c3f2a,0)
 // 商品。動画で判別できた塩の化粧箱、菓子箱、らくだ、砂絵瓶、籠、クーフィーヤだけを置く。
 const f=s.face+.14
 const crate=(d,y,w,h,k,cell)=>{box(f,y+h/2,d,.13,h,w,k,0);if(cell)sign([f-.067,y+.004,d+w/2-.004],[f-.067,y+.004,d-w/2+.004],h-.008,cell)}
 for(let i=0;i<8;i++)for(let j=0;j<2;j++)crate(3.2+i*.115,1.372+j*.17,.105,.165,i%5===3?0xc9692c:0x3c3258,cells.box)
 for(let i=0;i<9;i++)for(let j=0;j<3;j++)crate(4.35+i*.135,1.372+j*.082,.125,.078,[0xb7b0a6,0x9fa6a2,0xc9c3b4][(i+j)%3])
 for(let i=0;i<7;i++)for(let j=0;j<2;j++)crate(5.85+i*.135,1.372+j*.12,.125,.115,0xeee8dc,cells.tea)
 for(let i=0;i<8;i++){crate(2.42+i*.085,.925,.075,.2,0x3a2a62);if(i<5)crate(2.45+i*.13,1.372,.12,.1,0xe1ac25)}
 for(let i=0;i<7;i++){const d=5.05+i*.12;prismPack(f-.04,.925,d)}
 function prismPack(u,y,d){m.prism([u,y+.085,d],[.045,0,0],[.045,.165,0],[0,0,.11],0x8b9a95,K.cloth)}
 const camel=(u,y,d,k,h=1)=>{const w=0xd9bb8c,q=(a,b,c)=>[u+c*h,y+b*h,d+a*h];m.lathe(q(0,.075,0),[[.001,-.03],[.034,-.018],[.044,.004],[.03,.03],[.001,.052]].map(p=>p.map(x=>x*h)),w,K.wood,9);ball(q(-.045,.075,0),.03*h,w,K.wood,7,4);ball(q(.045,.077,0),.03*h,w,K.wood,7,4);for(const a of [-.055,.055])for(const c of [-.016,.016])rod(q(a,.065,c),q(a,0,c),.0085*h,w,K.wood,5,.007*h);rod(q(.065,.085,0),q(.098,.145,0),.013*h,w,K.wood,6,.01*h);rod(q(.092,.142,0),q(.128,.138,0),.013*h,w,K.wood,6,.008*h);box(u,y+.108*h,d,.074*h,.022*h,.075*h,k,K.cloth);for(const c of [-1,1])box(u+c*.036*h,y+.085*h,d,.006*h,.05*h,.066*h,k,K.cloth)}
 for(let i=0;i<13;i++)camel(f+.0,1.802,3.35+i*.215,[0xb0202a,0xe0d5c0,0x2b2b2b,0xc8671f][i%4],[1,.85,1.1,.95][i%4])
 for(let i=0;i<5;i++)camel(f,.925,6+i*.18,[0x8d1f28,0xe5d7ba][i%2],.95)
 const bottle=(u,y,d,h=1)=>{lathe([u,y,d],[[.012,0],[.034,.002],[.039,.02],[.037,.052],[.022,.078]].map(p=>p.map(q=>q*h)),0xffffff,K.bottle,small?7:10,cells.bottle);lathe([u,y+.078*h,d],[[.022,0],[.014,.012],[.013,.034],[.021,.042],[.001,.043]].map(p=>p.map(q=>q*h)),0xe8e2d4,K.metal,small?6:9)}
 for(let i=0;i<11;i++)bottle(f,1.802,2.42+i*.082,1.25)
 for(let i=0;i<9;i++){bottle(f,2.222,2.5+i*.11,1.5)}
 const basket=(d,y,k,w=.12)=>{lathe([f,y,d],[[.001,0],[w*.72,.002],[w,.075],[w*1.05,.085],[w*.94,.082],[w*.7,.02],[.001,.02]],0xb27d3f,K.cloth,14);for(let i=0;i<5;i++)box(f+(i%3-1)*.05,y+.075,d+(i-2)*.035,.07,.05,.04,k[i%k.length],K.cloth,i*.5)}
 basket(3.35,.925,[0x3a5b49,0xd9b13c,0xb8302a]);basket(3.65,.925,[0x5a6da5,0xeee3d1]);basket(3.95,.925,[0x883441,0xe5d6b8]);basket(4.25,.925,[0xdac59b,0x2e4b41]);basket(5.4,2.222,[0xe6d6b9]);basket(6.2,2.6,[0xc8a165],.15)
 for(let i=0;i<4;i++)m.quad([f-.07,2.222+i*.035,4.1],[f-.07,2.222+i*.035,4.5],[f-.07,2.255+i*.035,4.5],[f-.07,2.255+i*.035,4.1],0xffffff,K.print,m.region(cells.cloth))
 box(f,2.29,4.3,.13,.135,.4,0xd9b5b0,K.cloth)
 for(const [d,y,k] of [[3.7,2.222,0x24467a],[3.98,2.222,0x355a8e],[5.9,2.222,0x24467a],[6.4,2.222,0x4c2f61],[2.6,2.602,0x2b2824],[4.9,2.602,0x24467a]])box(f+.02,y+.09,d,.05,.18,.21,k)
 // カウンター。二基に分かれ、間の低い黒扉から厨房へ入る。
 const counter=(path,s0)=>{
  const back=offset(path,.46),lip=offset(path,-.05),h=.985
  strip(path,FL+.0,h-.055,0xe3b63a,K.coat,s0);strip(back,FL,h-.05,0x2b221d,0)
  strip(offset(path,-.016),h-.082,h-.054,ledc,K.lamp)
  for(let i=1;i<path.length;i++){const a=lip[i-1],b=lip[i],c=back[i],d=back[i-1];for(const y of [h,h-.05])quad([a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[d[0],y,d[1]],0xc68a4d,K.wood,[[a[1],a[0]],[b[1],b[0]],[c[1],c[0]],[d[1],d[0]]]);quad([a[0],h-.05,a[1]],[b[0],h-.05,b[1]],[b[0],h,b[1]],[a[0],h,a[1]],0xb67b42,K.wood)}
  for(const i of [0,path.length-1])quad([path[i][0],FL,path[i][1]],[back[i][0],FL,back[i][1]],[back[i][0],h,back[i][1]],[path[i][0],h,path[i][1]],0x1a1614,0)
 }
 counter(bar,0);counter(sandBar,4)
 {const a=bar.at(-1),b=sandBar[0];box(a[0]-.02,.6,a[1]+.045,.62,1.0,.04,0x16120f);box(b[0]-.05,.6,b[1]-.045,.56,1.0,.04,0x16120f);beam([a[0]-.42,.55,a[1]+.06],[b[0]-.42,.55,b[1]-.06],.03,.86,0x1b1714)}
 // 厨房側。黒い柱、作業台、冷蔵庫の扉、抽出器。
 for(const d of [4.52,7.95,10.2])box(50.5,1.75,d,.17,3.4,.17,0x15110f,K.metal)
 slab(50.62,51.12,FL,.86,5.1,7.7,0x6e655a,K.metal);slab(50.6,51.14,.86,.9,5.06,7.74,0x2a2522,K.metal)
 for(let i=0;i<5;i++){slab(51.12,51.135,.16,.8,5.14+i*.51,5.61+i*.51,0x8c8274,K.metal);box(51.145,.68,5.37+i*.51,.02,.03,.2,0x1c1815,K.metal)}
 box(50.85,1.09,5.55,.36,.38,.5,0x1f1b19,K.metal);box(51.03,1.13,5.55,.03,.2,.34,0x8c8274,K.metal);for(let i=0;i<5;i++)lathe([50.75,.9,6.3+i*.13],[[.025,0],[.036,.1],[.034,.1],[.022,.01]],0xe9dcc4,0,9)
 box(51.35,1.03,4.88,.2,.09,.22,0x1b1a1a);m.prism([51.33,1.17,4.87],[.21,0,.06],[.05,.17,0],[-.004,.004,.012],0x14181d)
 // 砂絵の実演台。色砂の陶鉢、瓶の列、赤い格子布、読めた札。
 const pan=(u,d,w,y,k)=>{lathe([u,y,d],[[w*.6,0],[w*.72,.005],[w,.12],[w*1.03,.135],[w*.94,.132],[w*.9,.1]],0x9c5a3d,K.coat,18);lathe([u,y+.095,d],[[w*.91,0],[w*.55,.017],[.001,.028]],k,K.grain,18)}
 const on=(path,s,w)=>{const {p,t}=along(path,s);return [p[0]-t[1]*w,p[1]+t[0]*w]}
 for(const [s1,w,z,y,k] of [[.32,.27,.15,.985,0xe04b41],[.66,.31,.16,.985,0x3f86c7],[1.02,.27,.15,.985,0xf2c93a],[1.38,.31,.15,.985,0xeee7d9],[1.72,.27,.14,.985,0x4f9f4e],[.82,.33,.13,1.12,0xd55b89]]){const [u,d]=on(sandBar,s1,w);pan(u,d,z,y,k)}
 for(let i=0;i<20;i++){const [u,d]=on(sandBar,.08+i*.096,.035+.05*(i%2));bottle(u,.987,d,1.35)}
 for(let i=0;i<13;i++){const [u,d]=on(bar,2.55+i*.085,.05+.055*(i%2));bottle(u,.987,d,1.35)}
 {const [u,d]=on(bar,2.38,.12);m.prism([u,1.09,d],[.02,0,.15],[-.035,.2,0],[.004,0,0],0xefeae0);sign([u+.02,.99,d-.075],[u+.02,.99,d+.075],.195,cells.card)
  const a=[1.62,1.95].map(s=>[on(sandBar,s,.0),on(sandBar,s,.4)]);quad([a[0][0][0],.989,a[0][0][1]],[a[1][0][0],.989,a[1][0][1]],[a[1][1][0],.989,a[1][1][1]],[a[0][1][0],.989,a[0][1][1]],0xffffff,K.print,m.region(cells.cloth))}
 // 吊り灯。高さは施工写真の並びに合わせ、滑車を挟む長い線で吊る。
 for(const [q,w,y] of [[.35,.2,1.86],[.9,.2,1.81],[1.55,.18,1.97],[2.2,.2,1.80],[2.85,.18,1.99],[3.4,.2,1.86]]){
  const [u,d]=on(bar,Math.min(q,3.62),w)
  rod([u,y+.17,d],[u,CEIL+.02,d],.004,0x8f8a80,0,5,.004,false);ball([u,y+.72+.12*Math.sin(q*3),d],.052,0x1c1715,0,10,6);rod([u,y+.13,d],[u,y+.19,d],.026,0x2d2621,K.metal,8,.018);rod([u,y+.045,d],[u,y+.13,d],.012,0x57442b,K.metal,6);ball([u,y+.015,d],.026,0xffd98c,K.lamp,8,5)
  glass.lathe([u,y,d],[[.036,-.115],[.082,-.098],[.092,-.045],[.092,.045],[.074,.098],[.032,.128]],0xe9b65f,K.glass,small?12:18)
 }
 // 階段と砂絵台の間を仕切る紐。二段に吊り、上段は二階の吹抜けまで届く。
 beam([50.62,CEIL,8.1],[50.62,CEIL,10.45],.05,.06,0x2a211a)
 const N=small?100:170;for(let i=0;i<N;i++){const d=8.12+2.3*(i+.5)/N;rod([50.62+(i%3-1)*.022,FL+.03+.05*r(),d],[50.62+(i%3-1)*.022,4.75,d],.0046,[0xb69868,0x8d7450,0xd0b689][i%3],K.string,3,.0046,false)}
 for(let i=0;i<(small?50:84);i++){const d=4.7+3.2*(i+.5)/(small?50:84);rod([50.45,Math.max(2.3,FL2-(d-5.55)*.654-.1),d],[50.45,4.6,d],.0042,0x241c17,K.string,3,.0042,false)}
}
function seating(m,small){
 const {box,slab,quad,strip,flat,rod,lathe,ball,tri}=m,r=rng(808),h=[.49,.91,1.33]
 const corner=[[49.15,4.32],[49.15,.13],[51.84,.13]]
 tiers.forEach((p,i)=>{
  const path=smooth(p,6),y=h[i],from=i?h[i-1]:FL
  strip(path,from,y-.045,[0xefb51b,0xefb536,0xefb551][i],K.coat,i*2.3);strip(offset(path,-.012),y-.074,y-.046,ledc,K.lamp)
  const lip=offset(path,-.035);strip(lip,y-.045,y,0xc08044,K.wood)
  const next=tiers[i+1]?smooth(tiers[i+1],6):null
  flat(next?[...lip,...[...next].reverse()]:[...lip,...corner],y,0xd29a58,K.wood)
 })
 quad([49.15,FL,4.33],[50.75,FL,4.33],[50.75,1.33,4.33],[49.15,1.33,4.33],0x9d51ff,K.coat);quad([49.16,1.33,.13],[49.16,1.33,4.4],[49.16,2.9,4.4],[49.16,2.9,.13],0x8c4329,0);quad([49.15,1.33,4.4],[50.42,1.33,4.4],[50.42,2.95,4.4],[49.15,2.95,4.4],0x7a3a25,0)
 // 扉寄りの小さな踏み段
 for(const [y,d,l] of [[.275,2.78,.42],[.70,2.04,.36]]){slab(51.42,51.84,y-.21,y-.04,d-l/2,d+l/2,0xa75aff,K.coat);slab(51.40,51.84,y-.04,y,d-l/2-.02,d+l/2+.02,pale,K.wood)}
 const pad=(u,d,y)=>{const n=small?3:6;for(let i=0;i<n;i++)lathe([u,y+.004,d],[[.17*(i+1)/n-.029,.022],[.17*(i+1)/n-.014,.034],[.17*(i+1)/n,.018],[.17*(i+1)/n,0]],0xc5a56d,K.cloth,20)}
 for(const [u,d,i] of [[50.86,2.88,0],[50.55,3.28,0],[50.42,3.8,0],[51.2,2.62,0],[50.35,2.32,1],[49.98,2.85,1],[49.86,3.6,1],[50.85,1.98,1],[49.42,3.2,2],[50.65,1.3,2]])pad(u,d,h[i])
 // 段床の奥の鉢植え
 rod([49.75,1.33,1.15],[49.75,1.55,1.15],.115,0x18130f,0,14,.145);for(let i=0;i<(small?24:42);i++){const a=i*2.399,l=.16+r()*.34,p=[49.75+Math.cos(a)*l*.72,1.75+r()*.72,1.15+Math.sin(a)*l*.72];rod([49.75,1.53,1.15],p,.006,0x5c4227,0,4,.0025,false);for(let j=0;j<(small?7:11);j++){const q=add(p,[(r()-.5)*.27,(r()-.5)*.24,(r()-.5)*.27]);tri(q,add(q,[.05*(r()-.5),.022,.05*(r()-.5)]),add(q,[.05*(r()-.5),-.024,.05*(r()-.5)]),[0x69703a,0x858a48,0x525d30][j%3],0)}}
 // 羊毛の玉。二階の手摺の向こうから段床の上まで、同じ糸が吹抜けを通る。
 for(let i=0;i<13;i++)for(let j=0;j<2;j++){const u=49.62+i*.128+j*.05,d=.42+j*.24,low=2.05+.36*Math.sin(i*.5+.3)+.28*r();rod([u,low,d],[u,5.95,d],.0045,0xd9c9a8,K.string,3,.0045,false);for(let y=low;y<5.7;y+=.24+.26*r())ball([u,y,d],.026+.010*r(),0xe6dcc5,K.cloth,small?6:8,small?4:5)}
}
function upstairs(m,glass,small){
 const {box,slab,quad,beam,rod,strip,lathe,ball,sign}=m,{u0,u1,low,high,n}=stair,rise=(FL2-FL)/n,run=(low-high)/n,cu=(u0+u1)/2,r=rng(23)
 for(let i=0;i<n;i++){
  const y=FL+(i+1)*rise,d=low-(i+1)*run
  slab(u0,u1,y-.045,y,d-.012,d+run+.02,0xd59a57,K.wood);quad([u0,y-rise,d+run],[u1,y-rise,d+run],[u1,y-.045,d+run],[u0,y-.045,d+run],0xc98b4a,K.wood,[[0,y],[1.1,y],[1.1,y+.15],[0,y+.15]])
  slab(u0+.02,u1-.02,y-.006,y+.004,d+run-.015,d+run+.018,0x241a13,0)
 }
 // 黒い鋼板の裏面と側桁。売店からは斜めの黒い面として見える。
 quad([u0,FL-.1,low+.1],[u1,FL-.1,low+.1],[u1,FL2-.32,high-.05],[u0,FL2-.32,high-.05],0x15110f,K.black)
 for(const u of [u1+.02,u0+.02])beam([u,FL+.03,low+.08],[u,FL2-.02,high],.04,.36,0x14100e,K.metal)
 // 左の木の手摺は縄を斜めに張り、右壁は二段の丸手摺と角材の支柱。
 const top=t=>[u1-.02,FL+.94+(FL2-FL)*t,low+(high-low)*t]
 beam(top(0),top(1),.07,.045,pale,K.wood);beam(add(top(0),[0,-.034,0]),add(top(1),[0,-.034,0]),.02,.01,ledc,K.lamp)
 for(let i=0;i<=n;i++){const a=top(i/n),b=add(top(Math.min(1,(i+.55)/n)),[0,-.9,0]);rod(a,b,.0065,0x43301f,K.rope,5,.0065,false);if(i%3===0)box(a[0],a[1]-.46,a[2],.028,.92,.028,0x1a1512,K.metal);if(i<n)rod(add(top((i+1)/n),[0,0,0]),add(top((i+.45)/n),[0,-.9,0]),.0065,0x43301f,K.rope,5,.0065,false)}
 for(let i=0;i<=10;i++){const p=top(i/10);box(u0+.05,p[1]-.28,p[2],.055,1.05,.075,0x8c5a30,K.wood)}
 for(const y of [0,-.32])rod(add(top(0),[u0+.12-u1+.02,y,0]),add(top(1),[u0+.12-u1+.02,y,0]),.022,0xb8834a,K.wood,8)
 // 階段の上り口の脇、砂絵の台の端に立つ黒い案内板。文は来場写真、寸法と位置は写真に写る台と階段からの推定。
 {const u=50.74,d=10.5;box(u,FL+.01,d-.02,.3,.02,.26,0x121213,K.metal);rod([u,FL+.02,d-.02],[u,.98,d-.02],.014,0x121213,K.metal,8);box(u,1.13,d-.012,.45,.312,.018,0x1d1d1f,K.metal);sign([u+.213,.982,d],[u-.213,.982,d],.296,cells.spa)}
 // 二階の床と踊り場。奥に羊毛の玉、左に死海スパの硝子戸。
 const L=landing,s=spa
 slab(L.u0-.09,L.u1+.06,FL2-.2,FL2,L.d0,L.d1,0x5a4c3f,K.mat);slab(51.7,58.42,FL2-.198,FL2,s.d0-.1,5.6,0xddd8cd,K.white)
 slab(51.7,58.42,2.985,FL2-.2,.2,5.7,0x1b1714,K.black)
 quad([51.76,FL2+.004,s.d0],[s.u1,FL2+.004,s.d0],[s.u1,FL2+.004,s.d1],[51.76,FL2+.004,s.d1],0xe6e1d6,K.white)
 for(let i=0;i<17;i++)for(let j=0;j<4;j++)rod([49.4+i*.057,FL2,5.2+j*.057],[49.4+i*.057,FL2+.006,5.2+j*.057],.014,0xe0b12c,K.matte,6,.011)
 const rail=(a,b)=>{beam(add(a,[0,.94,0]),add(b,[0,.94,0]),.07,.045,pale,K.wood);const l=Math.hypot(...add(b,a,-1)),k=Math.round(l/.17);for(let i=0;i<=k;i++){const p=add(a,add(b,a,-1),i/k),q=add(a,add(b,a,-1),Math.min(1,(i+.5)/k));rod(add(p,[0,.92,0]),add(q,[0,.03,0]),.0055,0x16110e,K.metal,5);if(i)rod(add(p,[0,.92,0]),add(a,add(add(b,a,-1),[0,0,0]),(i-.5)/k).map((x,j)=>j===1?x+.03:x),.0055,0x16110e,K.metal,5)}for(const p of [a,b])box(p[0],p[1]+.47,p[2],.035,.94,.035,0x16110e,K.metal)}
 rail([49.3,FL2,1.14],[51.62,FL2,1.14]);rail([u1+.02,FL2,5.55],[51.6,FL2,5.55])
 // スパの黒い建具。開いた扉は手前へ畳む。
 const h=2.42,iron=0x171412
 for(const d of [s.d0,2.3,3.5,4.4,5.5])box(s.u0,FL2+h/2,d,.05,h,.05,iron,K.metal)
 for(const y of [FL2+.02,FL2+h])beam([s.u0,y,y<4?3.5:s.d0],[s.u0,y,5.5],.05,.05,iron,K.metal);beam([s.u0,FL2+.02,s.d0],[s.u0,FL2+.02,2.3],.05,.05,iron,K.metal)
 slab(s.u0-.03,s.u0+.03,FL2+h,s.top+.3,s.d0,5.6,0x2a241f,K.black)
 for(const [a,b] of [[s.d0+.03,2.27],[3.53,4.37],[4.43,5.47]])glass.quad([s.u0,FL2+.05,a],[s.u0,FL2+.05,b],[s.u0,FL2+h-.03,b],[s.u0,FL2+h-.03,a],0xa9b8b7,K.glass,[[2,2],[2,2],[2,2],[2,2]])
 {const a=[s.u0-.02,2.32],b=[s.u0-.86,1.55];for(const p of [a,b])box(p[0],FL2+h/2,p[1],.045,h-.04,.045,iron,K.metal);for(const y of [.05,h-.03])beam([a[0],FL2+y,a[1]],[b[0],FL2+y,b[1]],.045,.05,iron,K.metal);glass.quad([a[0],FL2+.07,a[1]],[b[0],FL2+.07,b[1]],[b[0],FL2+h-.05,b[1]],[a[0],FL2+h-.05,a[1]],0xa9b8b7,K.glass,[[2,2],[2,2],[2,2],[2,2]])}
 // 白い室内。奥は塩色の鱗タイル、左の壁いっぱいに死海の静止した景色。
 const W=0xece8df
 quad([s.u0,s.top,s.d0],[s.u1,s.top,s.d0],[s.u1,s.top,s.d1],[s.u0,s.top,s.d1],W,K.white)
 quad([s.u1-.09,FL2+.09,s.d0+.12],[s.u1-.09,FL2+.09,s.d1-.1],[s.u1-.09,s.top-.1,s.d1-.1],[s.u1-.09,s.top-.1,s.d0+.12],0xffffff,K.scale,[[0,0],[3.8,0],[3.8,2.4],[0,2.4]])
 slab(s.u1-.02,s.u1+.02,FL2,s.top,s.d0,s.d1,W,K.white);slab(s.u1-.12,s.u1-.1,FL2+.01,FL2+.05,s.d0+.12,s.d1-.1,0xffe6bd,K.lamp)
 quad([s.u0,FL2,s.d1],[s.u1,FL2,s.d1],[s.u1,s.top,s.d1],[s.u0,s.top,s.d1],W,K.white)
 quad([52.35,FL2+.06,s.d1-.02],[s.u1-.09,FL2+.06,s.d1-.02],[s.u1-.09,s.top-.02,s.d1-.02],[52.35,s.top-.02,s.d1-.02],0xffffff,K.sea,[[0,0],[5.86,0],[5.86,2.5],[0,2.5]].map(p=>[p[0]*.62,p[1]]))
 // 正面側の壁に彫り込んだ棚。上段は光、下段は小さな物入れ。
 const cut=[53.6,57.4];for(const [a,b,y,Y] of [[s.u0,cut[0],FL2,s.top],[cut[1],s.u1,FL2,s.top],[cut[0],cut[1],FL2,FL2+.16],[cut[0],cut[1],FL2+.84,FL2+1.0],[cut[0],cut[1],FL2+2,s.top]])quad([a,y,s.d0],[b,y,s.d0],[b,Y,s.d0],[a,Y,s.d0],W,K.white)
 quad([cut[0],FL2+.1,s.d0-.36],[cut[1],FL2+.1,s.d0-.36],[cut[1],FL2+2.05,s.d0-.36],[cut[0],FL2+2.05,s.d0-.36],0xd8c8ad,K.white)
 for(const u of cut)quad([u,FL2+.1,s.d0],[u,FL2+.1,s.d0-.36],[u,FL2+2.05,s.d0-.36],[u,FL2+2.05,s.d0],W,K.white)
 for(const y of [.16,.84,1,2])slab(cut[0],cut[1],FL2+y-(y>.9&&y<1.5?.0:.02),FL2+y+.02,s.d0-.36,s.d0+.0,y===1?pale:W,y===1?K.wood:K.white)
 slab(cut[0]+.05,cut[1]-.05,FL2+1.955,FL2+1.98,s.d0-.32,s.d0-.29,0xffedcf,K.lamp);slab(cut[0],cut[1],FL2+1.42,FL2+1.435,s.d0-.34,s.d0-.06,0xc9d2cf,K.metal);slab(cut[0],cut[1],FL2+1.70,FL2+1.715,s.d0-.34,s.d0-.06,0xc9d2cf,K.metal)
 for(let i=1;i<8;i++)slab(cut[0]+i*.475-.011,cut[0]+i*.475+.011,FL2+.16,FL2+.84,s.d0-.36,s.d0,W,K.white)
 for(let i=0;i<11;i++){const u=54+i*.29,y=FL2+(i%3===0?1.02:i%3===1?1.44:1.72);if(i%4===3){for(let j=0;j<3;j++)box(u,y+.03+j*.055,s.d0-.2,.24,.05,.2,0xe9e0cf,K.cloth)}else{rod([u,y,s.d0-.2],[u,y+.1,s.d0-.2],.034,[0xd9d1bf,0x6f8279,0xc9b07b][i%3],0,10);rod([u,y+.1,s.d0-.2],[u,y+.125,s.d0-.2],.027,0xbfa36a,K.metal,8)}}
 // 入口右の白い靴棚
 slab(51.78,51.8,FL2,FL2+2.1,3.55,5.2,W,K.white);slab(52.12,52.14,FL2,FL2+2.1,5.18,5.2,W,K.white)
 for(let i=0;i<7;i++)slab(51.79,52.14,FL2+.04+i*.34,FL2+.062+i*.34,3.55,5.2,W,K.white);for(const d of [3.55,4.37,5.19])slab(51.79,52.14,FL2,FL2+2.1,d-.011,d+.011,W,K.white)
 // 四脚の寝椅子と足台。背は扉側、足は景色へ向く。
 const cloth=0xa79c88
 for(const u of loungers){
  const y=FL2
  for(const q of [-.27,.27]){beam([u+q,y+.05,2.32],[u+q,y+.09,3.18],.045,.055,0xb98549,K.wood);beam([u+q,y+.08,2.62],[u+q,y+.27,2.72],.045,.05,0xb98549,K.wood)}
  // 詰め物で膨らんだ布。角を丸めた塊の表面に、縫い目へ寄る皺の分だけ凹みを付ける。
  const pad=(a,b,t,w=.72,k=cloth)=>{
   const dir=add(b,a,-1),up=unit(cross([1,0,0],dir)).map(q=>-q),o=add(a,dir,.5),nu=small?10:18,nv=small?6:9,e=.52,h=hex(k),S=(x,q)=>Math.sign(x)*Math.abs(x)**q,j=m.count()[0],f=[]
   for(let y=0;y<=nv;y++)for(let x=0;x<=nu;x++){const A=Math.PI*(y/nv-.5),B=tau*x/nu,c=S(Math.cos(A),e),g=c*S(Math.cos(B),e),l=c*S(Math.sin(B),e),n=S(Math.sin(A),.85)*(1-.07*Math.sin(x*2.6+u*5)*c);m.v(add(add(add(o,[1,0,0],g*w*.5),dir,l*.54),up,n*t*.62),[x/nu*2.2,y/nv*.6],h,K.cloth);if(y<nv&&x<nu){const p=j+y*(nu+1)+x;f.push([p,p+1,p+nu+2],[p,p+nu+2,p+nu+1])}}
   m.link(f)
  }
  pad([u,y+.36,3.14],[u,y+.32,2.56],.21);pad([u,y+.36,2.60],[u,y+.86,2.33],.22);pad([u,y+.82,2.35],[u,y+1.10,2.22],.20,.66)
  for(const q of [[.16,.52,2.67,.26],[-.12,.55,2.61,.3]])m.lathe([u+q[0],y+q[1],q[2]],[[.001,-.05],[q[3]*.42,-.03],[q[3]*.52,0],[q[3]*.4,.05],[.001,.07]],q[0]>0?0xd8c786:0xece4d3,K.cloth,10)
  for(const q of [-.2,.2])for(const e of [-.15,.15])rod([u+q*.9,y+.27,3.86+e],[u+q*1.1,y,3.86+e*1.25],.019,0xc08b4e,K.wood,6,.015)
  pad([u,y+.33,4.12],[u,y+.33,3.62],.11,.58)
 }
 // 映像の足元に置いた塩の塊
 for(let i=0;i<(small?16:28);i++){const u=52.5+i*5.4/(small?16:28)+r()*.12;ball([u,FL2+.035,4.98+r()*.13],.05+.055*r(),0xf4f0e6,K.white,6,4)}
 // 二階の上部。黒い鉄骨と金属屋根の裏が階段から見える。
 for(let i=0;i<13;i++)quad([49.15,6.45,1+i*.8],[51.6,6.45,1+i*.8],[51.6,6.37,1.4+i*.8],[49.15,6.37,1.4+i*.8],0x9a8464,0),quad([49.15,6.37,1.4+i*.8],[51.6,6.37,1.4+i*.8],[51.6,6.45,1.8+i*.8],[49.15,6.45,1.8+i*.8],0x7e6b50,0)
 for(let i=0;i<5;i++)beam([49.15,6.05,1.4+i*2.2],[51.7,6.05,1.4+i*2.2],.12,.2,0x1b1613,K.metal);for(const u of [49.8,51.1])beam([u,5.92,.4],[u,5.92,10.6],.04,.04,0x15110f,K.metal)
 for(const [u,d] of [[49.8,1.2],[51.1,1.2],[49.8,3.2],[51.1,3.6],[49.8,6],[51.1,7.4],[49.8,9]]){rod([u,5.9,d],[u,5.74,d-.05],.034,0x14110f,0,8);rod([u,5.74,d-.05],[u,5.735,d-.052],.028,0xffd28e,K.lamp,8)}
 // 二階売店側の黒い仕上げ。円形劇場上部とは隔てる。
 quad([51.7,FL2-.2,5.615],[58.42,FL2-.2,5.615],[58.42,6.5,5.615],[51.7,6.5,5.615],0x1b1715,K.black);quad([58.435,2.98,.2],[58.435,2.98,5.6],[58.435,6.5,5.6],[58.435,6.5,.2],0x1b1715,K.black);quad([51.72,3.3,5.6],[51.72,3.3,12],[51.72,6.6,12],[51.72,6.6,5.6],0x1b1715,K.black)
 quad([51.2,CEIL+.1,12.04],[60.8,CEIL+.8,12.9],[60.8,6.6,12.9],[51.2,6.6,12.04],0x181412,K.black)
}
export function build(small){
 const m=kit(),glass=kit()
 mudWall(m,mudA,[{s:.95,y:1.93,w:.36,h:.70,deep:[.24,.1],cell:'welcome'},{s:1.86,y:1.70,w:.38,h:.66,deep:[.08,.2],cell:'amman'},{s:2.80,y:.98,w:.39,h:.70,deep:[.2,.1],cell:'salt'},{s:3.32,y:1.96,w:.39,h:.67,deep:[.1,.21],cell:'ajloun'},{s:3.98,y:.98,w:.37,h:.70,deep:[.1,.2],cell:'jerash'}],0)
 mudWall(m,mudB,[{s:1.05,y:1.76,w:.34,h:.66,deep:[.17,.1],cell:'petra'},{s:1.86,y:1.13,w:.37,h:.70,deep:[.1,.17],cell:'ghazal'}],1.1)
 envelope(m);ceilings(m);strata(m);gap(m);cinema(m,small);shop(m,m,glass,small);seating(m,small);upstairs(m,glass,small)
 return {m,glass}
}
