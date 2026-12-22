// NTTパビリオン館内の形を一つの頂点列へまとめる。座標は棟の中の (右u, 高さy, 下v)。
import * as T from './lib/three.module.min.js'
import {cellUV} from './hall-e03-print.js'

export const F=.03
// ntt.dat と同じ棟の芯と向き。[x,z,度,ox,oz,半幅,外壁の高さ]
const spec=[[394.55,-164.68,-5,.04,.43,8,6.84],[404.53,-187.29,19.65,.015,.08,9.75,8.43],[418.8,-166.01,38.85,1.52,1.22,8,4.86]]
export const wings=spec.map(([x,z,deg,ox,oz,h,H])=>{
  const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  return {c,s,x:x+ox*c-oz*s,z:z+ox*s+oz*c,h,H}
})
export const world=(f,u,v)=>[f.x+u*f.c-v*f.s,f.z+u*f.s+v*f.c]
export const local=(f,x,z)=>[(x-f.x)*f.c+(z-f.z)*f.s,(z-f.z)*f.c-(x-f.x)*f.s]
// 2点を結ぶ向きをu軸とする枠
export const along=([x,z],[X,Z])=>{
  const d=Math.hypot(X-x,Z-z)
  return {c:(X-x)/d,s:(Z-z)/d,x,z,length:d}
}
export const flat={c:1,s:0,x:0,z:0}

export function kit(){
  const xyz=[],nor=[],rgb=[],uv=[],ids=[]
  let f=flat,zone=5,base=0
  const A=new T.Vector3(),B=new T.Vector3()
  const pt=([u,y,v])=>[f.x+u*f.c-v*f.s,y+base,f.z+u*f.s+v*f.c]
  function put(p,m,c,a,b){
    xyz.push(...p);nor.push(...m);rgb.push(c>>16&255,c>>8&255,c&255);uv.push(a,b)
    return xyz.length/3-1
  }
  const code=type=>(zone*20+type)*100+50
  // 4点の面。st は映像・印字だけに付ける。
  function quad(a,b,c,d,ink,type=0,st=null){
    const p=[a,b,c,d].map(pt)
    A.set(p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]);B.set(p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]);A.cross(B)
    if(A.lengthSq()<1e-14){B.set(p[3][0]-p[0][0],p[3][1]-p[0][1],p[3][2]-p[0][2]);A.set(p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]).cross(B)}
    A.normalize()
    const m=[A.x,A.y,A.z],k=code(type)
    const i=p.map((q,j)=>put(q,m,ink,k+(st?st[j][0]:0),st?st[j][1]:0))
    ids.push(i[0],i[1],i[2],i[0],i[2],i[3])
  }
  function box(u,U,y,Y,v,V,ink,type=0,skip=''){
    const q=(a,b,c)=>[a?U:u,b?Y:y,c?V:v]
    if(!skip.includes('下'))quad(q(0,0,0),q(1,0,0),q(1,0,1),q(0,0,1),ink,type)
    if(!skip.includes('上'))quad(q(0,1,0),q(0,1,1),q(1,1,1),q(1,1,0),ink,type)
    quad(q(0,0,0),q(0,1,0),q(1,1,0),q(1,0,0),ink,type)
    quad(q(0,0,1),q(1,0,1),q(1,1,1),q(0,1,1),ink,type)
    quad(q(0,0,0),q(0,0,1),q(0,1,1),q(0,1,0),ink,type)
    quad(q(1,0,0),q(1,1,0),q(1,1,1),q(1,0,1),ink,type)
  }
  const plate=(u,U,v,V,y,ink,type=0)=>quad([u,y,v],[U,y,v],[U,y,V],[u,y,V],ink,type)
  // 滑らかな法線を持つ管。点列を順に結ぶ。
  function tube(points,r,ink,type=6,n=8,cap=true){
    const P=points.map(q=>new T.Vector3(...pt(q))),k=code(type)
    let prior=null
    const rings=P.map((p,i)=>{
      const t=(P[i+1]||p).clone().sub(P[i-1]||p).normalize()
      const e=prior?prior.clone().addScaledVector(t,-prior.dot(t)).normalize():new T.Vector3(Math.abs(t.y)>.9?1:0,Math.abs(t.y)>.9?0:1,0).cross(t).normalize()
      prior=e
      const g=t.clone().cross(e),R=Array.isArray(r)?r[i]:r
      return Array.from({length:n},(_,j)=>{
        const a=j/n*Math.PI*2,m=e.clone().multiplyScalar(Math.cos(a)).addScaledVector(g,Math.sin(a))
        return put([p.x+m.x*R,p.y+m.y*R,p.z+m.z*R],m.toArray(),ink,k,0)
      })
    })
    for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
      const q=(j+1)%n,a=rings[i-1],b=rings[i]
      ids.push(a[j],b[j],b[q],a[j],b[q],a[q])
    }
    if(cap)for(const ring of [rings[0],rings.at(-1)])for(let j=1;j<n-1;j++)ids.push(ring[0],ring[j],ring[j+1])
  }
  const bar=(a,b,r,ink,type=6,n=6)=>tube([a,b],r,ink,type,n)
  // 縦軸まわりの回転体。段は [高さ, 半径]。
  function lathe([u,y,v],steps,ink,type=0,n=14){
    const k=code(type)
    let last=null
    steps.forEach(([h,r],i)=>{
      const [h0,r0]=steps[Math.max(0,i-1)],[h1,r1]=steps[Math.min(steps.length-1,i+1)]
      const w=Math.hypot(h1-h0,r1-r0)||1,ny=-(r1-r0)/w,nr=(h1-h0)/w
      const ring=Array.from({length:n},(_,j)=>{
        const a=j/n*Math.PI*2,m=[Math.cos(a),Math.sin(a)]
        const N=[(m[0]*f.c-m[1]*f.s)*nr,ny,(m[0]*f.s+m[1]*f.c)*nr]
        return put(pt([u+m[0]*r,y+h,v+m[1]*r]),N,ink,k,0)
      })
      if(last)for(let j=0;j<n;j++){const q=(j+1)%n;ids.push(last[j],ring[j],ring[q],last[j],ring[q],last[q])}
      last=ring
    })
  }
  const disc=(u,y,v,r,ink,type=0,n=16)=>{for(let j=0;j<n;j++){const a=j/n*2*Math.PI,b=(j+1)/n*2*Math.PI;quad([u,y,v],[u+r*Math.cos(a),y,v+r*Math.sin(a)],[u+r*Math.cos(b),y,v+r*Math.sin(b)],[u,y,v],ink,type)}}
  // 角の丸い板状の筐体。電話機や盤に使う。uが幅、yが高さ、vが奥行。
  function rounded(u,U,y,Y,v,V,r,ink,type=13,n=4,open=false){
    const path=[]
    for(const [cx,cy,a]of [[U-r,Y-r,0],[u+r,Y-r,1],[u+r,y+r,2],[U-r,y+r,3]])
      for(let i=0;i<=n;i++){const t=(a+i/n)*Math.PI/2;path.push([cx+r*Math.cos(t),cy+r*Math.sin(t),Math.cos(t),Math.sin(t)])}
    const k=code(type),turn=(a,b)=>[a*f.c,b,a*f.s]
    path.forEach((p,i)=>{
      const q=path[(i+1)%path.length]
      const m=turn(p[2],p[3]),w=turn(q[2],q[3])
      const a=put(pt([p[0],p[1],v]),m,ink,k,0),b=put(pt([q[0],q[1],v]),w,ink,k,0),c=put(pt([q[0],q[1],V]),w,ink,k,0),d=put(pt([p[0],p[1],V]),m,ink,k,0)
      ids.push(a,b,c,a,c,d)
    })
    if(!open)for(const d of [v,V])for(let i=1;i<path.length-1;i++)quad([path[0][0],path[0][1],d],[path[i][0],path[i][1],d],[path[i+1][0],path[i+1][1],d],[path[0][0],path[0][1],d],ink,type)
  }
  // 印字。a→bが文字の進む向き、dが左上から下向きの相手。
  function print(name,topLeft,topRight,bottomRight,bottomLeft,ink=0xffffff,type=5){
    const [x,y,w,h]=cellUV(name)
    quad(topLeft,topRight,bottomRight,bottomLeft,ink,type,[[x*40,y+h],[(x+w)*40,y+h],[(x+w)*40,y],[x*40,y]])
  }
  function within(frame,z,run,up=0){
    const old=[f,zone,base];f=frame;zone=z;base=up
    run();[f,zone,base]=old
  }
  // 現在の枠の中で、点(u,v)を原点に回した小さな枠
  function turned(u,v,deg,run,y=0){
    const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
    const [x,z]=world(f,u,v)
    within({x,z,c:f.c*c-f.s*s,s:f.s*c+f.c*s},zone,run,base+y)
  }
  function mesh(material,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(xyz.length/3>65535?new T.Uint32BufferAttribute(ids,1):new T.Uint16BufferAttribute(ids,1))
    g.computeBoundingSphere()
    const m=new T.Mesh(g,material);m.name=name
    return m
  }
  return {quad,box,plate,tube,bar,lathe,disc,rounded,print,within,turned,mesh,code,get count(){return ids.length/3},data:{xyz,nor,rgb,uv,ids}}
}
