// 092 ブルガリア館。入口の扉と外側の白い格子の奥にある窓。既存の格子や文字には触れない。
import * as T from './lib/three.module.min.js'
export function bulgariaSash(meshes,light){
 const name='S12 白い格子の奥の窓と扉'
 const base=meshes.find(m=>m.userData.label==='3-77-0')
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,uv,venue}}=base.geometry,I=index.array
 if(I.length!==8130*3)return
 const origin=-286.45,z=15.12,s=-.997132,c=.07565,k=c*c+s*s
 const ids=[8050,8051,8052,8053,8054,8055,8108,8109,8126,8127]
 const point=(i,j)=>{
  const k=I[i*3+j],x=p.getX(k)-origin,b=p.getZ(k)-z
  return [c*x-s*b,p.getY(k),s*x+c*b,uv.getX(k),uv.getY(k)]
 }
 for(const id of ids){
  if(I[id*3]===I[id*3+1])return
  for(let j=0;j<3;j++){
   const [x,y,d]=point(id,j)
   if(Math.abs(d+(id<8108?.0054:.308))>.002||x< -7.026||x>7.132||y<.268||y>6.645)return
  }
 }
 const P=[],U=[],J=[]
 // 元面の矩形を窓ごとに区切る。外周は元の合わせ位置とUVを保持。
 const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))
 function grid(A,B,D,xCuts,yCuts,recess){
  const xs=[A[0],...xCuts,B[0]],ys=[A[1],...yCuts,D[1]]
  const at=(u,y,w=0)=>{
   const a=mix(A,B,(u-A[0])/(B[0]-A[0]))
   const h=(y-A[1])/(D[1]-A[1])
   const v=a.map((x,i)=>x+h*(D[i]-A[i]))
   const d=v[2]-w
   return [origin+(c*v[0]+s*d)/k,v[1]+base.position.y,z+(-s*v[0]+c*d)/k,v[3],v[4]]
  }
  function quad(...corners){
   const j=P.length/3
   for(const [x,y,b,u,v]of corners){P.push(x,y,b);U.push(u,v)}
   J.push(j,j+1,j+2,j,j+2,j+3)
  }
  for(let j=1;j<ys.length;j++){
   const a=ys[j-1],b=ys[j]
   if(j%2){quad(at(xs[0],a),at(xs.at(-1),a),at(xs.at(-1),b),at(xs[0],b));continue}
   for(let i=1;i<xs.length;i++){
    const l=xs[i-1],r=xs[i],edge=[[l,a],[r,a],[r,b],[l,b]],face=edge.map(t=>at(...t))
    if(i%2){quad(...face);continue}
    const inset=edge.map(([u,y])=>at(u,y,recess))
    quad(...inset)
    for(let k=0;k<4;k++){const m=(k+1)%4;quad(face[k],face[m],inset[m],inset[k])}
   }
  }
 }
 const a=point(8051,0),b=point(8052,1),e=point(8051,2),f=point(8052,2)
 const cut=(x,r)=>mix(x,r,(e[1]-x[1])/(r[1]-x[1]))
 const l=cut(a,point(8054,1)),r=cut(b,point(8053,1))
 // 横材の上下は現地モデルの正射投影で読む。下3段のうち中央2列は入口用に空ける。
 const left=[-7.002,-5.45,-5.22,-3.65,-3.43,-1.86,-1.64,-.069]
 const right=[3.794,5.302,5.545,7.089]
 const low=[.414,1.183,1.3,2.063,2.186,2.946]
 grid(a,point(8051,1),l,left,low,.032)
 grid(point(8052,0),b,f,right,low,.032)
 grid(l,r,point(8054,1),[...left,.174,1.717,1.967,3.509,...right],[3.096,3.837,3.967,4.712,4.865,5.615,5.775,6.503],.032)
 // 扉は正面より約30cm奥。左右で元のUVが別の区画にある。
 for(const j of [8108,8126]){
  const L=point(j+1,2),R=point(j,0)
  grid(L,R,point(j,2),j===8108?[L[0]+.185,R[0]-.119]:[L[0]+.076,R[0]-.202],[.435,1.326,1.48,2.355],.027)
 }
 // 遠くでは幅3cmの見込みが細い縞になりやすい。窓面からの離れが増したら既存10面の表示に戻す。
 const close=J.length
 for(const i of ids)for(let j=0;j<3;j++){
  const k=I[i*3+j]
  J.push(P.length/3)
  P.push(p.getX(k),p.getY(k)+base.position.y,p.getZ(k));U.push(uv.getX(k),uv.getY(k))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue.getX(I[8051*3])),1))
 g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,base.material.uniforms.tex.value,undefined,false,true,77))
 g.setDrawRange(0,close)
 m.onBeforeRender=(_renderer,_scene,camera)=>{
  const eye=camera.matrixWorld.elements,x=eye[12]-origin,t=eye[14]-z
  const near=Math.hypot(Math.max(0,Math.abs(c*x-s*t)-7.13),s*x+c*t,Math.max(0,eye[13]-6.64))<7.5
  if(near)g.setDrawRange(0,close)
  else g.setDrawRange(close,ids.length*3)
 }
 m.name=name;m.userData.group=77
 for(const i of ids)I[i*3+1]=I[i*3+2]=I[i*3]
 index.needsUpdate=true;meshes.push(m)
}
