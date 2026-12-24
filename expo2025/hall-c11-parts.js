// C11 トルコ館の館内専用。面を一つの形状へまとめる小さな組み立て器。
// 座標は turkiye.js と同じ館の局所系。正面中央が原点、入って右がx、屋外がz。yだけは館内の床が0。
import * as T from './lib/three.module.min.js'

export const X=13.76433969,Z=-295.21321106,C=-.99398867,S=.10948301,F=.13
export const toLocal=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
export const toWorld=(x,z)=>[X+x*C+z*S,Z-x*S+z*C]
const rgb=h=>Array.isArray(h)?h:[(h>>16)/255,((h>>8)&255)/255,(h&255)/255]

export class Parts{
 // fineは曲面の分割の細かさ。携帯では周方向を粗くする。
 constructor(fine=1){this.fine=fine;this.p=[];this.n=[];this.c=[];this.u=[];this.j=[];this.m=[0,0,0,1,0]}
 // 什器は自分の足元を原点に描き、置き場所と向きをここで与える。
 at(x,y,z,yaw,draw){
  const old=this.m,[a,b,d,c,s]=old
  const k=Math.cos(yaw),l=Math.sin(yaw)
  this.m=[a+x*c+z*s,b+y,d-x*s+z*c,c*k-s*l,s*k+c*l]
  draw(this);this.m=old
 }
 put(p,n,c,u,v){
  const [a,b,d,k,l]=this.m
  this.p.push(a+p[0]*k+p[2]*l,b+p[1]+F,d-p[0]*l+p[2]*k)
  this.n.push(n[0]*k+n[2]*l,n[1],-n[0]*l+n[2]*k)
  this.c.push(c[0],c[1],c[2]);this.u.push(u,v)
  return this.p.length/3-1
 }
 // kind は材質の番号。小数部に模様用の横位置を入れる。
 poly(pts,kind,col,fv){
  const c=rgb(col)
  // 角が重なる多角形では、向きの決まる最初の三点を使う。
  let n=[0,0,0]
  for(let i=1;i<pts.length&&Math.hypot(...n)<1e-9;i++)n=cross(pts[i],pts[i-1],pts[(i+1)%pts.length])
  if(Math.hypot(...n)<1e-9)return
  n=unit(n)
  const base=pts.map((p,i)=>this.put(p,n,c,kind+.03+.9*(fv?.[i]?.[0]??0),fv?.[i]?.[1]??0))
  for(let i=2;i<base.length;i++)this.j.push(base[0],base[i-1],base[i])
 }
 // 印刷面。uvは画集の座標をそのまま使う。
 print(pts,[u0,v0,u1,v1],col){
  const c=rgb(col),n=unit(cross(pts[1],pts[0],pts[2]))
  const q=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
  const b=pts.map((p,i)=>this.put(p,n,c,...q[i]))
  this.j.push(b[0],b[1],b[2],b[0],b[2],b[3])
 }
 // 向かって左下の角と幅・高さで置く。正面はローカルの+z。
 card(x,y,z,w,h,r,col,tilt=0){
  const t=Math.sin(tilt)*h,g=Math.cos(tilt)*h
  this.print([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+g,z-t],[x-w/2,y+g,z-t]],r,col)
 }
 box(x0,x1,y0,y1,z0,z1,kind,col,skip=''){
  const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y0,z1],d=[x0,y0,z1],e=[x0,y1,z0],f=[x1,y1,z0],g=[x1,y1,z1],h=[x0,y1,z1]
  const s={b:[a,b,c,d],t:[h,g,f,e],n:[b,a,e,f],s:[d,c,g,h],w:[a,d,h,e],e:[c,b,f,g]}
  for(const k in s)if(!skip.includes(k))this.poly(s[k],kind,col,[[0,0],[1,0],[1,1],[0,1]])
 }
 // 滑らかな曲面。fn(u,v)が点を返す。wrapは周方向の継ぎ目の法線を合わせる。
 grid(nu,nv,fn,kind,col,{wrap=false,skip}={}){
  const pts=[],N=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){pts.push(fn(i/nu,j/nv,i,j));N.push([0,0,0])}
  const id=(i,j)=>i+j*(nu+1),tri=[]
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
   if(skip?.(i,j))continue
   for(const t of [[id(i,j),id(i+1,j),id(i+1,j+1)],[id(i,j),id(i+1,j+1),id(i,j+1)]]){
    const n=cross(pts[t[1]],pts[t[0]],pts[t[2]])
    if(Math.hypot(...n)<1e-10)continue
    tri.push(t)
    for(const k of t)for(let a=0;a<3;a++)N[k][a]+=n[a]
   }
  }
  if(wrap)for(let j=0;j<=nv;j++){
   const a=N[id(0,j)],b=N[id(nu,j)]
   for(let k=0;k<3;k++)a[k]=b[k]=a[k]+b[k]
  }
  const c=typeof col==='function'?null:rgb(col),map=new Map()
  for(const t of tri)for(const k of t){
   if(!map.has(k)){
    const i=k%(nu+1),j=(k-i)/(nu+1)
    map.set(k,this.put(pts[k],unit(N[k]),c||rgb(col(i/nu,j/nv,pts[k])),kind+.03+.9*i/nu,j/nv))
   }
   this.j.push(map.get(k))
  }
  return pts
 }
 // 縦軸の回転体。profileは[半径,高さ]の並び。
 lathe(profile,kind,col,seg=14,x=0,y=0,z=0){
  seg=Math.max(6,Math.round(seg*this.fine))
  this.grid(seg,profile.length-1,(u,v,i,j)=>{
   const a=u*Math.PI*2,[r,h]=profile[j]
   return [x+Math.cos(a)*r,y+h,z+Math.sin(a)*r]
  },kind,col,{wrap:true})
 }
 // 正面(+z)を向く輪。奥行きz0からz1へ、半径r0からr1へ。
 ring(x,y,z0,z1,r0,r1,kind,col,seg=28){
  this.grid(seg,1,(u,v)=>{
   const a=u*Math.PI*2,r=v?r1:r0
   return [x+Math.cos(a)*r,y+Math.sin(a)*r,v?z1:z0]
  },kind,col,{wrap:true})
 }
 ball(x,y,z,rx,ry,rz,kind,col,seg=14,rows=9,warp){
  this.grid(seg,rows,(u,v)=>{
   const a=u*Math.PI*2,b=(v-.5)*Math.PI,q=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)]
   const k=warp?warp(...q):1
   return [x+q[0]*rx*k,y+q[1]*ry*k,z+q[2]*rz*k]
  },kind,col,{wrap:true})
 }
 tube(a,b,r,kind,col,seg=8,r1=r,cap=false){
  const d=unit(b.map((v,i)=>v-a[i])),e=unit(cross([0,0,0],d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),g=cross([0,0,0],d,e)
  const at=(q,k,t)=>q.map((v,i)=>v+(e[i]*Math.cos(t)+g[i]*Math.sin(t))*k)
  this.grid(seg,1,(u,v)=>at(v?b:a,v?r1:r,u*Math.PI*2),kind,col,{wrap:true})
  if(cap)for(const [q,k] of [[a,r],[b,r1]])this.poly(Array.from({length:seg},(_,i)=>at(q,k,i*2*Math.PI/seg)),kind,col)
 }
 path(points,r,kind,col,seg=8){for(let i=1;i<points.length;i++)this.tube(points[i-1],points[i],r,kind,col,seg)}
 // 平面の折れ線に沿う帯。dは折れ線の左側へ出る寸法。
 ribbon(line,d0,d1,y0,y1,kind,col,sides='otb'){
  const N=line.map((p,i)=>{
   const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)
   return [z/l,-x/l]
  })
  const q=(i,d,y)=>[line[i][0]+N[i][0]*d,y,line[i][1]+N[i][1]*d]
  for(let i=1;i<line.length;i++){
   if(sides.includes('o'))this.poly([q(i-1,d1,y0),q(i,d1,y0),q(i,d1,y1),q(i-1,d1,y1)],kind,col)
   if(sides.includes('t'))this.poly([q(i-1,d0,y1),q(i-1,d1,y1),q(i,d1,y1),q(i,d0,y1)],kind,col)
   if(sides.includes('b'))this.poly([q(i-1,d0,y0),q(i,d0,y0),q(i,d1,y0),q(i-1,d1,y0)],kind,col)
  }
 }
 // three.js の既製形状を取り込む。
 geo(g,matrix,kind,col){
  const s=g.index?g.toNonIndexed():g,p=s.attributes.position,n=s.attributes.normal
  const v=new T.Vector3(),w=new T.Vector3(),k=new T.Matrix3().getNormalMatrix(matrix),c=rgb(col)
  const at=i=>v.fromBufferAttribute(p,i).applyMatrix4(matrix).toArray()
  for(let i=0;i<p.count;i+=3){
   const t=[at(i),at(i+1),at(i+2)],flat=cross(t[0],t[1],t[2])
   if(Math.hypot(...flat)<1e-9)continue
   for(let a=0;a<3;a++){
    w.fromBufferAttribute(n,i+a).applyMatrix3(k)
    this.j.push(this.put(t[a],w.length()>.1?w.normalize().toArray():unit(flat),c,kind+.03,0))
   }
  }
  if(s!==g)s.dispose()
  g.dispose()
 }
 mesh(name,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2))
  g.setIndex(this.p.length/3>65535?new T.Uint32BufferAttribute(this.j,1):new T.Uint16BufferAttribute(this.j,1))
  g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.name='C11 '+name;m.userData.group=5
  m.position.set(X,0,Z);m.rotation.y=Math.atan2(S,C)
  m.updateMatrix();m.updateMatrixWorld(true)
  this.p=this.n=this.c=this.u=this.j=null
  return m
 }
}
function cross(o,a,b){
 const x=a[0]-o[0],y=a[1]-o[1],z=a[2]-o[2],u=b[0]-o[0],v=b[1]-o[1],w=b[2]-o[2]
 return [y*w-z*v,z*u-x*w,x*v-y*u]
}
function unit(a){const l=Math.hypot(...a)||1;return a.map(v=>v/l)}

// 岩肌の起伏。同じ値を毎回返すので、読み直しても形は変わらない。
export function noise(x,y,z=0){
 const h=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)}
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),e=t=>t*t*(3-2*t)
 const a=e(x-i),b=e(y-j),c=e(z-k),m=(p,q,t)=>p+(q-p)*t
 const plane=l=>m(m(h(i,j,l),h(i+1,j,l),a),m(h(i,j+1,l),h(i+1,j+1,l),a),b)
 return m(plane(k),plane(k+1),c)*2-1
}
