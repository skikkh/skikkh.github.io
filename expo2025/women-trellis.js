// 通路側の折り紙状の架構。上端の折点を原形状から読み、奥行きと高さの反復を点群から取る。
import * as T from './lib/three.module.min.js'
export function womenTrellis(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 if(!base||meshes.some(m=>m.name==='E09 通路側の立体格子'))return
 const {position:p,venue}=base.geometry.attributes,I=base.geometry.index.array
 const cut=[],pins=new Map(),tops=[],P=[],C=[],J=[],V=[]
 for(let j=0;j<I.length;j+=3){
  const pts=[]
  let lo=20,hi=0
  for(let k=j;k<j+3;k++){
   const i=I[k],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(x<382.976||x>420.551||z<27.9||z>30.24)break
   lo=Math.min(lo,y);hi=Math.max(hi,y);pts.push([x,y,z])
  }
  if(pts.length!==3||lo>=0||hi<=8.3)continue
  cut.push(j)
  const cap=pts.filter(t=>t[1]>8)
  for(const q of cap)if(q[1]>8.48&&q[1]<8.9&&(q[2]>29.9||q[2]<29))pins.set(q[0],q)
  if(cap.length===2)tops.push(cap)
 }
 if(cut.length!==141||pins.size!==17)return
 const id=venue.getX(I[cut[0]]),A=[...pins.values()].sort((a,b)=>a[0]-b[0])
 const edges=new Set()
 function vertex(q,k){
  P.push(...q);C.push(k,k,k);V.push(id);return V.length-1
 }
 function pole(a,b,r=.019){
  const key=[a.join(','),b.join(',')].sort().join('/')
  if(edges.has(key))return
  edges.add(key)
  const d=new T.Vector3().fromArray(a).sub(new T.Vector3().fromArray(b)).normalize()
  const u=new T.Vector3().crossVectors(d,Math.abs(d.y)>.93?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
  const v=new T.Vector3().crossVectors(d,u)
  const first=V.length
  for(const f of [u,v,u.clone().negate(),v.clone().negate()]){
   for(const q of [a,b])vertex([q[0]+r*f.x,q[1]+r*f.y,q[2]+r*f.z],.82)
  }
  for(let j=0;j<8;j+=2){
   const i=first+j,k=first+(j+2)%8
   J.push(i,i+1,k,k,i+1,k+1)
  }
 }
 function wing(a,b,c){
  pole(a,b);pole(a,c);pole(b,c)
  // 三隅は枠に接続し、辺の中央のみわずかに控える。
  const center=a.map((x,i)=>(x+b[i]+c[i])/3)
  const ring=[]
  for(const [q,t]of [[a,b],[b,c],[c,a]]){
   ring.push(vertex(q,1),vertex(q.map((v,i)=>.465*(v+t[i])+.07*center[i]),1))
  }
  const [u,v,w,x,y,z]=ring
  J.push(u,v,z,v,w,x,x,y,z,v,x,z)
 }
 for(const [a,b]of tops)pole(a,b)
 // 計測の前列・後列を交互に使用。白い三角の境界は見付けからの近似。
 const heights=[.25,2.09,3.925,5.76,7.595]
 const rows=A.map(([x,h,z],i)=>{
  const levels=heights.map(y=>[x,y,z])
  levels.push(A[i])
  const ends=[]
  for(let k=0;k<5;k++){
   const a=levels[k],b=levels[k+1],y=(a[1]+b[1])*.5
   const l=[x-.96,y,z-.51],r=[x+.62,y,z-.574]
   const back=[x,y,z-.84]
   if(i>0){pole(a,l);pole(l,b);pole(l,back);if(k>0)wing(l,back,b)}
   if(i<16){pole(a,r);pole(r,b);pole(r,back);if(k<4)wing(r,back,a)}
   pole(a,back);pole(back,b)
   if(k&&i>0&&i<16)pole(ends[k-1][2],back,.022)
   ends.push([l,r,back])
  }
  pole([x,-.024,z-.84],ends[0][2],.034)
  pole([x,-.024,z],levels[0],.023)
  return {levels,ends}
 })
 for(let i=0;i<16;i++){
  const a=rows[i],b=rows[i+1]
  for(let k=0;k<5;k++){
   const r=a.ends[k][1],l=b.ends[k][0]
   pole(r,l)
   pole(a.levels[k],b.levels[k])
   if(k>0&&k<4)wing(r,l,i%2?b.levels[k+1]:a.levels[k])
   else pole(r,b.levels[k+1])
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geo.setAttribute('venue',new T.Uint8BufferAttribute(V,1));geo.setIndex(J)
 const item=new T.Mesh(geo,light.material(0,null,[.9,.889,.877],true,true,46))
 item.name='E09 通路側の立体格子';item.userData.group=46
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 base.geometry.index.needsUpdate=true;meshes.push(item)
}
