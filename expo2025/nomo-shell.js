// ノモの国。西面だけ。GBRC 2025年10月号 p.35-36 図2・3・5、会場の点群と外形を併用。
import * as T from './lib/three.module.min.js'
export function nomoShell(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 if(!base||meshes.some(m=>m.name==='E06 西面の曲げ鋼管'))return
 const {position:p,venue}=base.geometry.attributes,I=base.geometry.index.array
 const cut=[],lo=new Map(),hi=new Map(),P=[],C=[],V=[],J=[]
 for(let j=0;j<I.length;j+=3){
  const tri=[]
  for(let k=j;k<j+3;k++){
   const i=I[k],u=p.getZ(i)+20,y=p.getY(i),d=478-p.getX(i)
   if(u<10.63||u>48.13||d< -7.42||d>.15||y<.89||y>12.35)break
   tri.push([u,y,d])
  }
  if(tri.length!==3||Math.max(...tri.map(a=>a[1]))<8.3)continue
  if(tri.some(a=>a[1]>1.03&&a[1]<8.3))continue
  if(!tri.some(a=>a[1]<1.03)&&!tri.some(a=>Math.abs(a[0]-21.298)<.002))continue
  cut.push(j)
  for(const a of tri)if(Math.abs(a[0]-21.298)>.002)(a[1]<1.03?lo:hi).set(a[0],a)
 }
 if(cut.length!==20||lo.size!==10||hi.size!==10)return
 // 外装の内側はほぼ同じ輪郭を500mm下げた別の全面。右3枚は外側と同一のメッシュ内。
 const back=meshes.find(m=>m.userData.group===46&&m.userData.label==='')
 if(!back)return
 const rear=[],anchors=cut.map(j=>[I[j],I[j+1],I[j+2]])
 for(const source of [back,base]){
  const g=source.geometry,a=g.attributes.position,indices=g.index.array
  for(let j=0;j<indices.length;j+=3){
   const face=[]
   for(let k=0;k<3;k++){
    const i=indices[j+k],x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    if(x<477.84||x>485.43||z< -9.38||z>28.14||y<.38||y>11.86)break
    face.push([x,y,z])
   }
   if(face.length===3&&anchors.some(tri=>face.every(([x,y,z])=>tri.some(v=>
     Math.abs(p.getX(v)-x)<.007&&Math.abs(p.getY(v)-y-.5)<.005&&Math.abs(p.getZ(v)-z)<.005))))rear.push([indices,j])
  }
 }
 if(rear.length!==20)return
 const id=venue.getX(I[cut[0]])
 const sort=m=>[...m.values()].sort((a,b)=>a[0]-b[0])
 const bot=sort(lo),top=sort(hi)
 function along(q,t){
  const u=q[0][0]+(q.at(-1)[0]-q[0][0])*t
  let j=1
  while(j+1<q.length&&q[j][0]<u)j++
  const a=q[j-1],b=q[j],f=(u-a[0])/(b[0]-a[0])
  return a.map((v,k)=>v+(b[k]-v)*f)
 }
 function arch(w,t,fold=0){
  const a=along(bot,w),b=along(top,w)
  return new T.Vector3(478-a[2]-(b[2]-a[2])*Math.pow(t,1.62)+.82*Math.pow(Math.max(0,Math.sin(Math.PI*t)),1.85)-fold,
   a[1]+(b[1]-a[1])*t,a[0]+(b[0]-a[0])*t-20)
 }
 const widths=[]
 for(const [n,h]of [[5,1.095],[2,1.238],[4,1.4],[4,1.238],[4,1.095],[4,1.238],[4,1.4],[4,1.238]])
  for(let j=0;j<n;j++)widths.push(h)
 const total=widths.reduce((a,b)=>a+b,0)
 // 点群の色差で支持のある範囲だけ膜を掛ける。風の位相は未同定。
 const sheets=[
  '..............r.r.r.r...r.r....',
  '...s.....ss..s.s.sss.....sr..r.',
  'ssssssssss.s.ss..rss.s...s.s.s.',
  'ssss.sssssss.s..s.srs.rs..s..s.',
  'ssss.sssssssss..s.ss...ssssssss',
  'ss...sssssss.rrs......sssss.sss',
  '.........r..............ss....s',
  '..............s...s............']
 const metal=[.428,.443,.478]
 function emit(point,color){
  P.push(point.x,point.y,point.z);C.push(...color);V.push(id)
  return V.length-1
 }
 // 正面は滴形、平面は8の字。上下の接点を共有し、隣列との接点では折れを反転。
 const half=[[0,1,0],[.175,.838,.019],[.326,.667,.074],[.45,.485,.151],[.5,.31,.254],[.468,.163,.391],[.361,.061,.471],[.201,.012,.353],[0,0,0]]
 let left=0
 for(let col=0;col<widths.length;col++){
  const size=widths[col],f=size/total,mid=left+f*.5
  for(let row=0;row<8;row++){
   const points=[]
   for(let i=0;i<16;i++){
    const [x,y,d]=half[i<=8?i:16-i],s=i>8?-1:1
    points.push(arch(mid+s*x*f,(row+(row%2?1-y:y))/8,d*s*size*(col%2?-1:1)))
   }
   const origin=V.length,r=size>1.3?.0243:.01905
   for(let i=0;i<16;i++){
    const t=points[(i+1)%16].clone().sub(points[(i+15)%16]).normalize()
    const a=t.clone().cross(new T.Vector3(1,0,0)).normalize()
    const b=t.clone().cross(a)
    for(const e of [a,b,a.clone().negate(),b.clone().negate()])emit(points[i].clone().addScaledVector(e,r),metal)
    for(let k=0;k<4;k++){
     const j=origin+i*4,l=origin+(i+1)%16*4,h=(k+1)%4
     J.push(j+k,l+k,j+h,j+h,l+k,l+h)
    }
   }
   const type=sheets[row][col]
   if(type!=='.'){
    const color=type==='r'?[.796,.419,.492]:[.691,.728,.793]
    const center=arch(mid,(row+.5)/8,-.08)
    const start=emit(center,color)
    for(let h=0;h<16;h++)emit(points[h].clone().lerp(center,h%4?.057:0),color)
    for(let k=0;k<16;k++)J.push(start,start+1+k,start+1+(k+1)%16)
   }
  }
  left+=f
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geo.setAttribute('venue',new T.Uint8BufferAttribute(V,1));geo.setIndex(J)
 const item=new T.Mesh(geo,light.material(0,null,[1,1,1],true,true,46))
 item.name='E06 西面の曲げ鋼管';item.userData.group=46
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 for(const [a,j]of rear)a[j+1]=a[j+2]=a[j]
 back.geometry.index.needsUpdate=true
 base.geometry.index.needsUpdate=true;meshes.push(item)
}
