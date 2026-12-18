// 第104回の近景面から外周・写真座標を引き継ぎ、建具ごとにガラスやシャッターを枠より奥へ納める。
import {portugalFront} from './portugal-front.js'
import * as T from './lib/three.module.min.js'

export function pavilionBays(key,meshes,light){
 if(key==='56'){
  bays(meshes,light,56,'P21 正面二口の欄間と金属枠',[
   [41817,[9,13,7,16],176.285,151.094,3.646,3.600,8],
   [[41779,41780,41834,41835,41836,41837,41838,41839],[9,14,6,15],181.147,156.521,3.646,3.600]
  ],(row,w,h)=>{
   row(0,.32)
   row(.32,2.758,[.088,.888,1.029,1.725,1.923,2.617,2.756,w-.088],.032)
   row(2.758,2.838)
   row(2.838,h-.098,[.088,.931,.989,2.657,2.715,w-.088],.029)
   row(h-.098,h)
  })
  bays(meshes,light,56,'P20 吊り綱の奥の窓台と縦枠',[
   [143,[4,2,1,0],189.18,169.991,4.575,3.067],
   [361,[5,0,2,1],201.77,182.114,5.499,3.027]
  ],(row,w,h,j)=>{
   row(0,.128)
   row(.128,h-.062,j?[.074,3.628,3.694,w-.085]:[.073,w-.076],j ? .058 : .027,j===1)
   row(h-.062,h)
  })
  portugalFront(meshes,light)
 }
 if(key==='52'){
  const corners=[4,2,1,0]
  bays(meshes,light,52,'P23 側面上段三組と下段四枚の窓',[
   [10691,corners,165.407,117.919,2.796,2.294],
   [10893,corners,170.724,113.065,2.795,2.294],
   [10956,corners,167.759,115.770,3.612,2.294],
   [10707,corners,166.232,117.167,1.566,1.583],
   [10841,corners,175.48,108.725,1.567,1.583],
   [10861,corners,170.795,113,1.567,1.583],
   [10950,corners,169.178,114.476,1.567,1.583]
  ],(row,w,h,j)=>{
   const a=j<3?.139:.154
   row(0,a)
   row(a,h-a,j<3?[a,w/2-.144,w/2+.144,w-a]:[a,w-a],.048)
   row(h-a,h)
  })
 }
 if(key==='53'){
  bays(meshes,light,53,'X03 坂下のシャッターと上の看板',[
   [367,[2,5,1,0],16.927,97.504,1.503,2.498]
  ],(row,w,h)=>{
   row(0,.026)
   row(.026,h-.448,[.032,w-.033],.024)
   row(h-.448,h)
  })
 }
}
function bays(meshes,light,group,name,panels,layout){
 const base=meshes.find(m=>m.userData.label==='3-'+group+'-0')
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,uv,venue}}=base.geometry,I=index.array
 const P=[],U=[],J=[],drop=[]
 function quad(...corners){
  const i=P.length/3
  for(const [x,y,z,u,v]of corners){
   P.push(x,y+base.position.y,z)
   U.push(u,v)
  }
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(const [j,[start,corners,x,z,width,height,count=2]]of panels.entries()){
  const ids=Array.isArray(start)?start:Array.from({length:count},(_,k)=>start+k)
  for(const id of ids){
   if(id*3+2>=I.length||I[id*3]===I[id*3+1])return
   drop.push(id*3)
  }
  const [a,b,d,e]=corners.map(k=>{
   const i=I[ids[Math.floor(k/3)]*3+k%3]
   return [p.getX(i),p.getY(i),p.getZ(i),uv.getX(i),uv.getY(i)]
  })
  const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz),h=d[1]-a[1]
  if(Math.hypot(a[0]-x,a[2]-z,w-width,h-height)>.003)return
  function at(u,v,r=0){
   const t=u/w,s=v/h
   const m=a.map((A,i)=>(A+(b[i]-A)*t)*(1-s)+(d[i]+(e[i]-d[i])*t)*s)
   m[0]+=dz*r/w;m[2]-=dx*r/w
   return m
  }
  function row(y,Y,divisions=[],depth=0,matchJamb=false){
   const xs=[0,...divisions,w]
   for(let k=1;k<xs.length;k++){
    const l=xs[k-1],r=xs[k],o=k%2?0:depth
    const A=at(l,y,o),B=at(r,y,o),C=at(r,Y,o),D=at(l,Y,o)
    // ポルトガル館右窓。ガラスと同色になっていた縦枠の正面に、同じ窓の右枠の材色を引く。
    if(matchJamb&&k===3){
     for(const q of [A,B,C,D])q[3]=at(q===A||q===D?w-.059:w-.009,y)[3]
    }
    quad(A,B,C,D)
    if(o){
     const L=at(l,y),R=at(r,y),F=at(r,Y),H=at(l,Y)
     quad(L,R,B,A);quad(R,F,C,B);quad(F,H,D,C);quad(H,L,A,D)
    }
   }
  }
  layout(row,w,h,j)
 }
 // 近接時だけ側面を描く。同じオブジェクトの遠方用索引には元の三角形だけを保持。
 const near=J.length
 for(const i of drop)for(let k=i;k<i+3;k++){
  const v=I[k]
  J.push(P.length/3)
  P.push(p.getX(v),p.getY(v)+base.position.y,p.getZ(v))
  U.push(uv.getX(v),uv.getY(v))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue.getX(I[drop[0]])),1))
 g.setIndex(J);g.computeVertexNormals();g.computeBoundingBox()
 const m=new T.Mesh(g,light.material(0,base.material.uniforms.tex.value,undefined,false,true,group))
 m.name=name;m.userData.group=group
 const eye=new T.Vector3()
 g.setDrawRange(0,near)
 m.onBeforeRender=(_renderer,_scene,camera)=>{
  eye.setFromMatrixPosition(camera.matrixWorld)
  if(g.boundingBox.distanceToPoint(eye)<9)g.setDrawRange(0,near)
  else g.setDrawRange(near,drop.length*3)
 }
 for(const i of drop)I[i+1]=I[i+2]=I[i]
 index.needsUpdate=true;meshes.push(m)
}
