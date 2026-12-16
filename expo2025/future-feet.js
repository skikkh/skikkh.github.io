// 未来の都市。VR Kaze-25〜28 に写る白い折面の裾。奥の壁・入口の開口は既設を保持。
import * as T from './lib/three.module.min.js'
export function futureFeet(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-25-0')
 if(!base||meshes.some(m=>m.name==='L05 白い外装の裾'))return
 const {position:p,venue}=base.geometry.attributes,I=base.geometry.index.array
 if(I.length!==2649*3+3)return
 const P=[],V=[],C=[],J=[],remove=[]
 const X=-685.678,Z=-562.339,s=-.55374,b=.83269
 function point(x,y,z,inside=0){
  // 表の折れは点群の二辺から。角は二方向をつなぎ、出入口側は元の端点に戻す。
  const u=b*(x-X)-s*(z-Z),d=s*(x-X)+b*(z-Z)
  const front=Math.max(0,Math.min(1,1+d*.6)),side=Math.max(0,Math.min(1,1+u*.61))
  const drop=Math.max(0,1.16-y),h=drop*.48-inside
  const r=side*h*Math.min(1,(d+26.1)/2)
  const f=front*h*Math.min(1,(u+24.33)/2)
  return [x+b*r+s*f,y,z-s*r+b*f]
 }
 function emit(q,id,k){
  P.push(...q);V.push(id);C.push(k,k,k)
  return V.length-1
 }
 // 同区画に別棟もあるため、帯全体の高さと端部、面数が一致するときのみ置換。
 for(let j=2545*3;j<2650*3;j+=3){
  const tri=[]
  for(let k=0;k<3;k++){
   const i=I[j+k],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const u=b*(x-X)-s*(z-Z),d=s*(x-X)+b*(z-Z)
   if(y>1.165||u< -24.34||u>1.64||d>5.32||d< -26.06)return
   tri.push([x,y,z])
  }
  const id=venue.getX(I[j]),bottom=tri.filter(q=>q[1]<0)
  J.push(...tri.map(([x,y,z])=>emit(point(x,Math.max(y,.468),z),id,1)))
  if(bottom.length===2){
   const [a,c]=bottom.map(([x,,z])=>[x,.468,z])
   const i=emit(point(...a),id,.62),k=emit(point(...c),id,.62)
   const l=emit(point(...c,.058),id,.62),r=emit(point(...a,.058),id,.62)
   J.push(i,k,l,i,l,r)
  }
  remove.push(j)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geo.setAttribute('venue',new T.Uint8BufferAttribute(V,1));geo.setIndex(J)
 const item=new T.Mesh(geo,light.material(0,null,[.83,.83,.817],true,true,25))
 item.name='L05 白い外装の裾';item.userData.group=25
 for(const j of remove)I[j+1]=I[j+2]=I[j]
 base.geometry.index.needsUpdate=true
 meshes.push(item)
}
