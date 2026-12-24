// P19。館内の局所座標と、一つの描画にまとめる部材の組み立て。
// s は広場から奥(北西)へ減る長手、v は北東へ増える短手、y は高さ。壁の測量面と平行。
import * as T from './lib/three.module.min.js'
export const C=.757595,S=.652725
export const world=(s,v)=>[C*s+S*v,S*s-C*v]
export const local=(x,z)=>[C*x+S*z,S*x-C*z]

// 種別。シェーダーの分岐と対応する。
export const K={matte:0,ice:1,gloss:2,rib:3,lamp:4,print:5,water:6,earth:7,metal:8,paint:9}
// 照明の区画。屋根下、受付、水面の部屋、氷河、宇宙、撮影室。
export const Z={bay:0,desk:1,river:2,ice:3,space:4,photo:5}

export class Kit{
 constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.x=[]}
 get size(){return this.p.length/3}
 // 点は [s,y,v]
 vert(q,n,c,k,z,a=0,b=0){
  this.p.push(C*q[0]+S*q[2],q[1],S*q[0]-C*q[2])
  this.n.push(C*n[0]+S*n[2],n[1],S*n[0]-C*n[2])
  this.c.push(c[0],c[1],c[2]);this.i.push(k,z,a,b)
  return this.p.length/3-1
 }
 poly(points,c,k,z,uv){
  // 凹みのない多角形
  const [a,b]=points,d=points[points.length-1]
  const n=unit(cross(sub(b,a),sub(d,a))),o=points.map((q,j)=>this.vert(q,n,c,k,z,uv?uv[j][0]:0,uv?uv[j][1]:0))
  for(let j=2;j<o.length;j++)this.x.push(o[0],o[j-1],o[j])
 }
 // 平たい凹多角形（床の塗り分け）。輪郭は [s,v]
 flat(outline,y,c,k,z,a=0){
  const pts=outline.map(([s,v])=>new T.Vector2(s,v))
  const o=outline.map(([s,v])=>this.vert([s,y,v],[0,1,0],c,k,z,a,0))
  for(const f of T.ShapeUtils.triangulateShape(pts,[]))this.x.push(o[f[0]],o[f[1]],o[f[2]])
 }
 // 垂直の板。uv は左下、右上
 wall(a,b,y0,y1,c,k,z,uv){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=uv||[0,0,L,1]
  this.poly([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],c,k,z,[[t[0],t[1]],[t[2],t[1]],[t[2],t[3]],[t[0],t[3]]])
 }
 // 開口のある壁。holes は [始まり,終わり,上端]、壁の始点からの距離
 opened(a,b,y0,y1,holes,c,k,z){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),at=t=>[a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L]
  let from=0
  for(const [l,r,top] of [...holes].sort((p,q)=>p[0]-q[0])){
   if(l>from)this.wall(at(from),at(l),y0,y1,c,k,z,[from,0,l,1])
   this.wall(at(l),at(r),top,y1,c,k,z,[l,0,r,1])
   from=r
  }
  if(from<L)this.wall(at(from),at(L),y0,y1,c,k,z,[from,0,L,1])
 }
 // 直方体。center [s,y,v] size [s,y,v]。turn は鉛直軸まわり
 box(o,d,c,k,z,turn=0,a=0){
  const [u,h,w]=d.map(v=>v/2),ct=Math.cos(turn),st=Math.sin(turn)
  const q=(i,j,l)=>[o[0]+i*u*ct-l*w*st,o[1]+j*h,o[2]+i*u*st+l*w*ct]
  for(const f of [[[1,-1,-1],[1,-1,1],[1,1,1],[1,1,-1]],[[-1,-1,1],[-1,-1,-1],[-1,1,-1],[-1,1,1]],
   [[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]],[[-1,-1,1],[1,-1,1],[1,-1,-1],[-1,-1,-1]],
   [[-1,-1,1],[-1,1,1],[1,1,1],[1,-1,1]],[[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,-1]]])
   this.poly(f.map(e=>q(...e)),c,k,z,[[a,0],[a,0],[a,0],[a,0]])
 }
 // 二点を結ぶ丸棒
 rod(a,b,r,c,k,z,sides=6,glow=0){
  const d=unit(sub(b,a)),e=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],u=unit(cross(d,e)),w=cross(d,u),o=[]
  for(const q of [a,b])for(let j=0;j<sides;j++){
   const t=j/sides*Math.PI*2,n=add(mul(u,Math.cos(t)),mul(w,Math.sin(t)))
   o.push(this.vert(add(q,mul(n,r)),n,c,k,z,glow,0))
  }
  for(let j=0;j<sides;j++){const l=(j+1)%sides;this.x.push(o[j],o[l],o[l+sides],o[j],o[l+sides],o[j+sides])}
 }
 // 回転体の一部。profile は [半径,高さ]
 lathe([s,v],profile,c,k,z,n=48,from=0,to=Math.PI*2,uv){
  for(let j=1;j<profile.length;j++){
   const [r0,y0]=profile[j-1],[r1,y1]=profile[j],m=unit([y1-y0,r0-r1,0]),row=[]
   for(let i=0;i<=n;i++){
    const t=from+(to-from)*i/n,p=Math.cos(t),q=Math.sin(t),e=[m[0]*p,m[1],m[0]*q]
    const a=uv?uv[0]+(uv[2]-uv[0])*i/n:t
    row.push([this.vert([s+r0*p,y0,v+r0*q],e,c,k,z,a,uv?uv[1]:0),this.vert([s+r1*p,y1,v+r1*q],e,c,k,z,a,uv?uv[3]:1)])
   }
   for(let i=0;i<n;i++)this.x.push(row[i][0],row[i+1][0],row[i+1][1],row[i][0],row[i+1][1],row[i][1])
  }
 }
 // 格子面。f(i/n,j/m) は [s,y,v]。法線は隣から求める
 sheet(f,n,m,c,k,z,closed=false,info){
  const q=[],o=[]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)q.push(f(i/n,j/m))
  const g=(i,j)=>q[j*(n+1)+(closed?(i+n)%n:Math.max(0,Math.min(n,i)))]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const du=sub(g(i+1,j),g(i-1,j)),dv=sub(g(i,Math.min(m,j+1)),g(i,Math.max(0,j-1)))
   let e=cross(du,dv);if(Math.hypot(...e)<1e-9)e=[0,1,0]
   const w=info?info(i/n,j/m,g(i,j)):[i/n,j/m]
   o.push(this.vert(g(i,j),unit(e),c,k,z,w[0],w[1]))
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const a=o[j*(n+1)+i],b=o[j*(n+1)+i+1],d=o[(j+1)*(n+1)+i],e=o[(j+1)*(n+1)+i+1]
   this.x.push(a,b,e,a,e,d)
  }
 }
 geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
  g.setAttribute('tone',new T.Float32BufferAttribute(this.c,3))
  g.setAttribute('info',new T.Float32BufferAttribute(this.i,4))
  g.setIndex(this.size>65535?new T.Uint32BufferAttribute(this.x,1):new T.Uint16BufferAttribute(this.x,1))
  g.computeBoundingSphere();g.computeBoundingBox()
  return g
 }
}
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]}
export const rand=seed=>()=>{seed=Math.imul(seed^seed>>>15,2246822507)+0x9e3779b9|0;return ((seed^seed>>>13)>>>0)/4294967296}

// 外壁の三角形に開口を切る。共有メッシュの他館の面には触れず、指定した面だけを残片へ置き換える。
// face は面番号、hole は局所座標 (s,y) または (v,y) の凸多角形。
export function pierce(mesh,cuts){
 const g=mesh.geometry,index=g.index.array,names=Object.keys(g.attributes),extra=[],drop=[]
 const read=j=>{const o={};for(const k of names){const a=g.attributes[k];o[k]=Array.from({length:a.itemSize},(_,e)=>a.array[j*a.itemSize+e])}return o}
 const mix=(a,b,t)=>{const o={};for(const k of names)o[k]=g.attributes[k].array instanceof Float32Array?a[k].map((v,e)=>v+(b[k][e]-v)*t):a[k];return o}
 const byFace=new Map()
 for(const c of cuts){if(!byFace.has(c.face))byFace.set(c.face,[]);byFace.get(c.face).push(c)}
 for(const [face,list] of byFace){
  // 一つの面に複数の開口がある場合も、残った凸片を順に切る。
  let pieces=[[0,1,2].map(k=>read(index[face*3+k]))]
  for(const {hole,axis} of list){
   const flat=o=>{const [x,y,z]=o.position,[s,v]=local(x,z);return [axis==='s'?s:v,y]}
   let sign=0;for(let j=0;j<hole.length;j++){const a=hole[j],b=hole[(j+1)%hole.length];sign+=a[0]*b[1]-a[1]*b[0]}
   const left=[]
   for(let inside of pieces){
    for(let j=0;j<hole.length&&inside.length>2;j++){
     const a=hole[j],b=hole[(j+1)%hole.length],side=o=>{const [u,w]=flat(o);return ((b[0]-a[0])*(w-a[1])-(b[1]-a[1])*(u-a[0]))*Math.sign(sign)}
     const keep=[],out=[]
     for(let i=0;i<inside.length;i++){
      const p=inside[i],q=inside[(i+1)%inside.length],m=side(p),n=side(q)
      if(m>=0)keep.push(p);if(m<=0)out.push(p)
      if(m*n<0){const e=mix(p,q,m/(m-n));keep.push(e);out.push(e)}
     }
     if(out.length>2)left.push(out)
     inside=keep
    }
   }
   pieces=left
  }
  drop.push(face)
  for(const o of pieces)for(let i=2;i<o.length;i++)extra.push(o[0],o[i-1],o[i])
 }
 const count=g.attributes.position.count,total=count+extra.length
 for(const k of names){
  const a=g.attributes[k],array=new a.array.constructor(total*a.itemSize);array.set(a.array)
  extra.forEach((o,j)=>array.set(o[k],(count+j)*a.itemSize))
  const next=new T.BufferAttribute(array,a.itemSize,a.normalized);if(a.gpuType)next.gpuType=a.gpuType
  g.setAttribute(k,next)
 }
 const list=new (total>65535?Uint32Array:Uint16Array)(index.length+extra.length);list.set(index)
 for(const f of drop)list[f*3+1]=list[f*3+2]=list[f*3]
 for(let j=0;j<extra.length;j++)list[index.length+j]=count+j
 g.setIndex(new T.BufferAttribute(list,1))
 return extra.length/3
}
export function hide(mesh,faces){
 const a=mesh.geometry.index
 for(const f of faces)a.array[f*3+1]=a.array[f*3+2]=a.array[f*3]
 a.needsUpdate=true
}
