// P19 右棟の店。材質の種別と、縦桟・被覆管・開口のある面など、この店だけで使う組み立て。
import * as T from './lib/three.module.min.js'
import {Kit,sub,cross,unit,rand} from './hall-p19-kit.js'
// p19-food-light.js の分岐と対応する。
export const Q={matte:0,foil:1,floor:2,lamp:4,print:5,wood:6,steel:7,metal:8,cloth:9,decal:10,screen:11,wire:12,glass:13,paper:14}
// 明かりの区画。客側の店内、排気フードの下、屋外。
export const A={room:0,hood:1,yard:2}
// 木目の向き
export const G={s:0,v:1,y:2}
export {rand}

// カエデと輪。中心からの比で書いた輪郭。
const leafLine=[[0,-1],[.19,-.63],[.42,-.74],[.33,-.24],[.6,-.5],[.67,-.37],[.95,-.42],[.85,-.1],[.95,0],[.51,.36],[.56,.53],[.06,.47],[.08,1],[-.08,1],[-.06,.47],[-.56,.53],[-.51,.36],[-.95,0],[-.85,-.1],[-.95,-.42],[-.67,-.37],[-.6,-.5],[-.33,-.24],[-.42,-.74],[-.19,-.63]]
export const leaf=leafLine
const leafFaces=(()=>{const p=leafLine.map(([a,b])=>new T.Vector2(a,-b));return T.ShapeUtils.triangulateShape(p,[]).map(f=>f.map(j=>[p[j].x,p[j].y]))})()
// 赤い丸い印。[横,高さ] の凸片の並び。
export function badge([x,y],r,parts=32){
 const o=leafFaces.map(f=>f.map(([a,b])=>[x+a*r*.72,y+.03*r+b*r*.70]))
 for(let j=0;j<parts;j++){const a=j/parts*Math.PI*2,b=(j+1)/parts*Math.PI*2,m=r*.89;o.push([[x+m*Math.cos(a),y+m*Math.sin(a)],[x+r*Math.cos(a),y+r*Math.sin(a)],[x+r*Math.cos(b),y+r*Math.sin(b)],[x+m*Math.cos(b),y+m*Math.sin(b)]])}
 return o
}
// 縦の帯で凸多角形を切る。
function strip(p,l,r){
 for(const [edge,sign] of [[l,1],[r,-1]]){
  const o=[];for(let j=0;j<p.length;j++){const a=p[j],b=p[(j+1)%p.length],m=(a[0]-edge)*sign,n=(b[0]-edge)*sign;if(m>=0)o.push(a);if(m*n<0){const t=m/(m-n);o.push([edge,a[1]+(b[1]-a[1])*t])}}
  p=o;if(p.length<3)return null
 }
 return p
}
export class Shop extends Kit{
 // 縦桟の面。a,b は [s,v]、表は a から b へ向かって左。桟ごとの濃淡と、桟の上に塗った印を実寸で置く。
 slats(a,b,y0,y1,{pitch=.036,width=.021,depth=.018,tones,seed=1,z=A.room,back=[.11,.062,.04],marks=[],holes=[],sides=true,shade=.62,decal=null}){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-d[1],d[0]],next=rand(seed),at=(t,y,o)=>[a[0]+d[0]*t+n[0]*o,y,a[1]+d[1]*t+n[1]*o]
  const board=(l,r,p,q)=>this.poly([at(l,p,0),at(r,p,0),at(r,q,0),at(l,q,0)],back,Q.matte,z)
  let from=0;for(const [l,r,top] of holes){if(l>from)board(from,l,y0,y1);board(l,r,top,y1);from=r}if(from<L)board(from,L,y0,y1)
  const count=Math.floor(L/pitch)
  for(let j=0;j<count;j++){
   const l=(j+.5)*L/count-width/2,r=l+width,c=tones[next()*tones.length|0],e=.9+.2*next(),tone=c.map(q=>q*e)
   let low=y0;for(const [p,q,top] of holes)if(r>p&&l<q)low=top
   if(low>=y1)continue
   this.poly([at(l,low,depth),at(r,low,depth),at(r,y1,depth),at(l,y1,depth)],tone,Q.wood,z,[[G.y,j],[G.y,j],[G.y,j],[G.y,j]])
   if(sides){const dark=tone.map(q=>q*shade);for(const x of [l,r])this.poly([at(x,low,0),at(x,low,depth),at(x,y1,depth),at(x,y1,0)],dark,Q.matte,z)}
   for(const m of marks)for(const f of m.faces){const q=strip(f,l,r);if(q)this.poly(q.map(([t,y])=>at(t,y,depth+.0015)),m.color,Q.matte,z)}
   if(decal&&r>decal.x0&&l<decal.x1){
    const p=Math.max(l,decal.x0),q=Math.min(r,decal.x1),u=t=>decal.uv[0]+(decal.uv[2]-decal.uv[0])*(t-decal.x0)/(decal.x1-decal.x0)
    this.poly([at(p,decal.y0,depth+.0015),at(q,decal.y0,depth+.0015),at(q,decal.y1,depth+.0015),at(p,decal.y1,depth+.0015)],[1,1,1],Q.decal,z,[[u(p),decal.uv[1]],[u(q),decal.uv[1]],[u(q),decal.uv[3]],[u(p),decal.uv[3]]])
   }
  }
 }
 // 開口のある傾いた面。place は [横,高さ] から [s,y,v] への対応。
 plate(outline,holes,place,c,k,z,info){
  const v=l=>l.map(([a,b])=>new T.Vector2(a,b)),pts=v(outline),cut=holes.map(v)
  if(T.ShapeUtils.isClockWise(pts))pts.reverse();for(const h of cut)if(!T.ShapeUtils.isClockWise(h))h.reverse()
  const all=[...pts,...cut.flat()],faces=T.ShapeUtils.triangulateShape(pts,cut),q=all.map(p=>place(p.x,p.y)),n=unit(cross(sub(q[faces[0][1]],q[faces[0][0]]),sub(q[faces[0][2]],q[faces[0][0]])))
  // 窓の布だけは平面でないため、隣接三角形の面積で重み付けした法線を使う。
  const normals=k===Q.cloth?q.map(()=>[0,0,0]):null
  if(normals)for(const f of faces){
   const [a,b,d]=f.map(i=>q[i]),v=cross(sub(b,a),sub(d,a))
   for(const i of f)for(let j=0;j<3;j++)normals[i][j]+=v[j]
  }
  const o=q.map((p,j)=>{const w=info?info(all[j].x,all[j].y):[0,0];return this.vert(p,normals?unit(normals[j]):n,c,k,z,w[0],w[1])})
  for(const f of faces)this.x.push(o[f[0]],o[f[1]],o[f[2]])
 }
 // 二点を結ぶ角材。w は水平の幅、h は成。
 beam(a,b,w,h,c,k,z,g=0){
  const d=unit(sub(b,a)),e=Math.abs(d[1])>.98?[1,0,0]:unit(cross(d,[0,1,0])),u=cross(e,d),q=(p,i,j)=>p.map((v,m)=>v+e[m]*i*w/2+u[m]*j*h/2),r=[[-1,-1],[1,-1],[1,1],[-1,1]],t=Array(4).fill([g,0])
  for(let j=0;j<4;j++){const m=r[j],n=r[(j+1)%4];this.poly([q(a,...m),q(a,...n),q(b,...n),q(b,...m)],c,k,z,t)}
  this.poly([q(a,-1,1),q(a,1,1),q(a,1,-1),q(a,-1,-1)],c,k,z,t);this.poly([q(b,-1,-1),q(b,1,-1),q(b,1,1),q(b,-1,1)],c,k,z,t)
 }
 // 縁を面取りした板。天板や鋼の台の、指の当たる縁に光の筋を作る。大きさと位置は box と同じ。
 board(o,d,c,k,z,turn=0,g=0,edge=.005,shade=1){
  // 注文台の木口の下端を暗くし、既存の厚みを頂点色で表す。
  const lower=shade===1?c:c.map(v=>v*shade)
  const [U,Y,W]=d.map(v=>v/2),ct=Math.cos(turn),st=Math.sin(turn),t=edge,up=[0,1,0]
  const face=p=>{
   const at=p.map(([q])=>[o[0]+q[0]*ct-q[2]*st,o[1]+q[1],o[2]+q[0]*st+q[2]*ct]),n=p.map(([,m])=>[m[0]*ct-m[2]*st,m[1],m[0]*st+m[2]*ct]),f=cross(sub(at[1],at[0]),sub(at[2],at[0])),same=f[0]*(n[0][0]+n[2][0])+f[1]*(n[0][1]+n[2][1])+f[2]*(n[0][2]+n[2][2])>0
   const v=at.map((q,m)=>this.vert(q,n[m],p[m][0][1]===-Y?lower:c,k,z,g,0));for(let m=2;m<v.length;m++)this.x.push(v[0],...(same?[v[m],v[m-1]]:[v[m-1],v[m]]))
  }
  const ring=[[1,1],[-1,1],[-1,-1],[1,-1]]
  face(ring.map(([i,l])=>[[i*(U-t),Y,l*(W-t)],up]));face(ring.map(([i,l])=>[[i*U,-Y,l*W],[0,-1,0]]))
  ring.forEach(([i,l],j)=>{
   // j 番目の角から次の角までの側面と面取り。角は三角で閉じる。
   const [a,b]=ring[(j+1)%4],n=i===a?[i,0,0]:[0,0,l],low=(p,r)=>i===a?[i*U,Y-t,r*(W-t)]:[p*(U-t),Y-t,l*W],hi=(p,r)=>[p*(U-t),Y,r*(W-t)]
   face([[[i*U,-Y,l*W],n],[[a*U,-Y,b*W],n],[low(a,b),n],[low(i,l),n]]);face([[low(i,l),n],[low(a,b),n],[hi(a,b),up],[hi(i,l),up]])
   const e=[i*U,Y-t,l*(W-t)],f=[i*(U-t),Y-t,l*W],h=hi(i,l),x=[i,0,0],y=[0,0,l],m=unit([i,0,l]);face([[e,x],[f,y],[h,up]]);face([[[i*U,-Y,l*W],m],[e,x],[f,y]])
  })
 }
 // 折れ点を丸めた管。crumple は被覆の皺で膨らむ割合。
 tube(points,r,c,k,z,{sides=12,step=.12,crumple=0,seed=3,sharp=.35}={}){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'catmullrom',sharp),length=curve.getLength(),m=Math.max(2,Math.round(length/step)),frame=curve.computeFrenetFrames(m,false),next=rand(seed),wave=[]
  for(let j=0;j<=m;j++){const row=[];for(let i=0;i<sides;i++)row.push(1+crumple*(next()-.5));wave.push(row)}
  const p=[];for(let j=0;j<=m;j++)p.push(curve.getPointAt(j/m))
  this.sheet((i,j)=>{const a=Math.round(j*m),e=Math.round(i*sides)%sides,t=e/sides*Math.PI*2,q=r*wave[a][e],u=Math.cos(t)*q,w=Math.sin(t)*q,x=frame.normals[a],y=frame.binormals[a];return [p[a].x+x.x*u+y.x*w,p[a].y+x.y*u+y.y*w,p[a].z+x.z*u+y.z*w]},sides,m,c,k,z,true,(i,j)=>[i*Math.PI*2*r,j*length])
 }
 // 膨らんだ袋。面の向きは turn、傾きは lean。
 bag([s,y,v],[w,h,d],c,z,turn=0,lean=0,n=4){
  const ct=Math.cos(turn),st=Math.sin(turn)
  for(const e of [-1,1])this.sheet((i,j)=>{const a=(i-.5)*w*(1-.10*Math.sin(Math.PI*j)),b=j*h,o=e*d/2*Math.sin(Math.PI*i)**.7*Math.sin(Math.PI*(.06+.90*j))**.6+(j-.5)*h*lean,x=o;return [s+a*ct-x*st,y+b,v+a*st+x*ct]},n,n,c,Q.paper,z)
 }
 // 上の開いた木箱
 crate(o,[l,h,w],c,z,turn=0,hole=true){
  const t=.012,ct=Math.cos(turn),st=Math.sin(turn),at=(a,b)=>[o[0]+a*ct-b*st,o[1],o[2]+a*st+b*ct]
  const put=(a,y,b,d,q=c,g=G.v)=>{const p=at(a,b);this.box([p[0],o[1]+y,p[2]],d,q,Q.wood,z,turn,g)}
  put(0,t/2,0,[l,t,w]);for(const e of [-1,1]){put(e*(l-t)/2,h/2,0,[t,h,w],c,G.v);put(0,h/2,e*(w-t)/2,[l-2*t,h,t],c,G.s)}
  if(hole)for(const e of [-1,1]){const p=at(e*(l/2+.0015),0);this.box([p[0],o[1]+h*.66,p[2]],[.002,.028,w*.28],[.16,.10,.055],Q.matte,z,turn)}
 }
}
