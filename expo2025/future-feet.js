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
 futureKerb(meshes,light)
}
// 253-2〜261-4。白い折面に沿う砕石の床と、1段上がる戸口。外装や建物の当たりは変更しない。
function futureKerb(meshes,light){
 const pos=[],idx=[]
 function edge(u,d,h){
   pos.push(-579.94689-.83082827*u-.55652887*d,h,-680.955632-.55652887*u+.83082827*d)
 }
 function row(d,h){
   const i=pos.length/3
   // 264-0/3と265-1。白管の下を通る縁を歩道側の実測線に寄せる。
   const toe=19.51-.065*Math.max(0,Math.min(1,(d-102.12)/5))
   edge(toe,d,-.018)
   edge(toe,d,h-.008)
   edge(toe+.008,d,h)
   // 白膜の戸前。縁から灰色の床まで約24mm上がる。砂利側の既設断面へ戻す。
   const entry=Math.abs(d-90.56)<.916
   // 実測の戸枠芯u22.34。厚さを引いた下枠の前縁u22.29まで。設備箱の手前で既設の奥行に戻す。
   const reach=Math.max(0,Math.min(1,(d-88.32)/.25,(92.25-d)/.41))
   const nose=.13*Math.max(0,Math.min(1,(d-87.23)/1.34,(94.21-d)/1.11))
   const shoulder=entry?19.605:toe+.178
   edge(shoulder-.008,d,h)
   edge(shoulder,d,h-.008)
   // d105以南の砂利は歩道と同高以下。既存地面を表にし、張り重ねない。
   const height=entry?h-.002:d>=105?0:h-.033
   edge(shoulder,d,height)
   edge(20.858+nose,d,entry?.148:height)
   const inside=d>=105?height:h+(.149-h)*reach
   edge(20.87+nose,d,inside)
   edge(21.72+.57*reach,d,inside)
   if(i)for(let j=i;j<i+(d>105?5:8);j++)idx.push(j-9,j+1,j,j-9,j-8,j+1)
 }
 for(const [d,h] of [[14.63,.002],[15,.235],[34,.27],[51,.27],[62,.219],[76,.164],
    [87.23,.148],[87.68,.1473],[88.32,.1463],[88.57,.1459],[89.28,.1448],[89.633,.125],[89.645,.125],[91.475,.125],[91.487,.125],
    [91.84,.136],[92.25,.1366],[93.1,.1321],[94.21,.126],[98,.105],[102.12,.09],[105,.049],
    [107,.052],[109,.064],[113,.074],[117,.070],[119,.053],[121,.032],[123,.040],[127,.036],[131,.040],[135,.045],[143,.052],[151,.063]])row(d,h)
 // 270-2、271-4、273-2。折れの内外は斜めに接ぎ、断面を共有。砂利は既存の地表。
 const slope=.18,scale=Math.hypot(1,slope)
 let prev=pos.length/3-9
 for(const [at,h] of [[19.445,.071],[45.17,.067],[45.78,.067]]){
   const i=pos.length/3
   for(const [offset,y] of [[0,-.018],[0,h-.008],[.008,h],[.17,h],[.178,h-.008],[.178,0]]){
     const u=at===19.445?at+offset:at===45.78?at-1.069*offset:at-.684*offset
     const d=at===45.78?160.71:157.7+slope*(u-19.445)-offset*scale
     edge(u,d,y)
   }
   for(let j=0;j<5;j++)idx.push(prev+j,i+j+1,i+j,prev+j,prev+j+1,i+j+1)
   prev=i
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setIndex(idx);geometry.computeVertexNormals()
 const rim=new T.Mesh(geometry,light.material(1))
 rim.name='L05 歩道際の白い縁と戸口';rim.userData.group=25
 meshes.push(rim)
}
