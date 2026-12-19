// P38。17・18・17区間の正面側。各区間はガラス2枚、隣り合う区間で共有する方立は1本。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const [bands,lights]=[[[293, 0, 204, 587, 218, 641, 381, 321, 175, 549, 345, 19, 210, 672, 149, 547, 111], [674, 282, 651, 391, 605, 579, 311, 99, 317, 307, 467, 155, 225, 613, 589, 157, 687, 67], [287, 595, 45, 523, 212, 591, 133, 135, 670, 479, 297, 430, 481, 597, 660, 349, 410]], [[811, 0], [812, 0], [813, 0], [833, 1], [835, 1], [822, 1], [821, 1], [767, 1], [824, 2], [826, 1], [828, 1], [814, 0], [815, 0], [816, 0], [762, 1], [778, 2], [777, 0], [775, 2], [774, 0], [862, 2], [861, 1], [863, 1], [866, 2], [868, 1], [793, 0], [794, 1], [860, 1], [881, 2], [790, 1]]]
export function czechGlass(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-60-1')
 if(!src||src.geometry.index.count!==5126*3)return
 const g=src.geometry,p=g.attributes.position,a=g.index.array
 const point=i=>new T.Vector3().fromBufferAttribute(p,a[i])
 const pos=[],uv=[],idx=[],removed=[]
 const middle=(l,r)=>l.clone().lerp(r,.5)
 function bar(l,r,w,h,id,tangent){
  const length=l.distanceTo(r)
  if(length<.05)return
  const axis=r.clone().sub(l).normalize()
  // 縦方立の見付を回廊の各区間に沿わせる。
  const across=tangent?tangent.clone().addScaledVector(axis,-axis.dot(tangent)).normalize():new T.Vector3(-axis.z,0,axis.x).normalize()
  const up=new T.Vector3().crossVectors(axis,across).normalize()
  // 回廊の方立は角に細い小口を設け、光るバーの断面は維持。
  if(id===1&&tangent){
   const sx=w/2,sy=h/2,t=.003
   const rim=[[-sx+t,-sy],[sx-t,-sy],[sx,-sy+t],[sx,sy-t],[sx-t,sy],[-sx+t,sy],[-sx,sy-t],[-sx,-sy+t]]
   const first=pos.length/3
   for(const center of [l,r])for(const [x,y] of rim){
    pos.push(...center.clone().addScaledVector(across,x).addScaledVector(up,y).toArray())
    uv.push(id,0)
   }
   for(let i=0;i<8;i++){
    const j=first+i,k=first+(i+1)%8
    idx.push(j,k,k+8,j,k+8,j+8)
   }
   for(let i=1;i<7;i++)idx.push(first,first+i+1,first+i,first+8,first+8+i,first+9+i)
   return
  }
  const off=pos.length/3
  for(const center of [l,r])for(const [x,y]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   pos.push(...center.clone().addScaledVector(across,x*w/2).addScaledVector(up,y*h/2).toArray())
   uv.push(id,0)
  }
  for(let i=0;i<4;i++){
   const j=off+i,k=off+(i+1)%4
   idx.push(j,k,k+4,j,k+4,j+4)
  }
  idx.push(off,off+2,off+1,off,off+3,off+2,off+4,off+5,off+6,off+4,off+6,off+7)
 }
 for(const band of bands)for(const face of band){
  const verts=[]
  for(let j=0;j<6;j++){
   const v=point(face*3+j)
   if(!verts.some(x=>x.distanceTo(v)<.001))verts.push(v)
  }
  if(verts.length!==4)return
  verts.sort((v,w)=>v.x-w.x)
  const low=(a,b)=>a.y-b.y
  const [l,L]=verts.slice(0,2).sort(low),[r,R]=verts.slice(2).sort(low)
  if(l.distanceTo(r)<2||l.distanceTo(r)>2.7||l.y<2||L.y>12.7)return
  const m=middle(l,r),M=middle(L,R)
  for(const [i,j,k,h]of [[l,m,M,L],[m,r,R,M]]){
   const n=pos.length/3
   pos.push(...i.toArray(),...j.toArray(),...k.toArray(),...h.toArray())
   uv.push(0,0,.4,0,.4,1,0,1);idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  const tangent=r.clone().sub(l)
  bar(l,L,.058,.058,1,tangent);bar(m,M,.048,.048,1,tangent)
  if(face===band.at(-1))bar(r,R,.058,.058,1,tangent)
  bar(l,r,.046,.042,1);bar(L,R,.046,.042,1)
  removed.push(face*3,face*3+3)
 }
 // 上下の回廊と軒裏を結ぶ実際の共有辺に限定。
 for(const [f,i]of lights){
  const l=point(3*f+i),r=point(3*f+(i+1)%3)
  if(l.distanceTo(r)>2.91||Math.abs(l.y-r.y)>.08)return
  l.y-=.018;r.y-=.018
  bar(l.clone().lerp(r,.026),r.clone().lerp(l,.026),.060,.037,2)
 }
 // 光源側からの距離を保持し、張り出した木の軒裏を同じ位置で張り直す。
 const strips=lights.map(([f,i])=>[point(3*f+i),point(3*f+(i+1)%3)])
 for(const face of [762, 763, 767, 768, 774, 775, 776, 777, 778, 779, 790, 791, 793, 794, 804, 812, 813, 814, 815, 816, 818, 819, 820, 821, 822, 823, 824, 825, 826, 827, 828, 829, 830, 831, 832, 833, 834, 835, 836, 837, 838, 859, 860, 861, 862, 863, 864, 865, 866, 867, 868, 869, 870, 871, 872, 873, 874, 881, 882, 883]){
  const corners=[0,1,2].map(i=>point(face*3+i))
  for(const v of corners){
   const near=Math.min(...strips.map(([s,t])=>v.distanceTo(new T.Line3(s,t).closestPointToPoint(v,true,new T.Vector3()))))
   if(near>3)return
   idx.push(pos.length/3);pos.push(v.x,v.y,v.z);uv.push(3,near)
  }
  removed.push(face*3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx)
 const mat=new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,vertexShader:vert,
 fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  float on=max(night,smoothstep(.16,.8,after));
  float sunlit=max(0.,dot(n,sun)),edge=pow(1.-abs(dot(v,n)),3.);
  vec3 c;
  if(U.x>2.5){
   vec3 timber=vec3(.54,.376,.248);
   c=timber*mix(.74,.91,on)+vec3(.14,.113,.063)*max(0.,1.-U.y*2.)*on;
  }
  else if(U.x>1.5)c=vec3(1.,.871,.678)*mix(1.26,2.7,on);
  else if(U.x>.5)c=vec3(.347,.385,.382)*(.56+.39*sunlit+.19*edge-.22*on);
  else{
   float grad=smoothstep(.01,.28,U.y)*(1.-smoothstep(.8,.99,U.y));
   vec3 refl=atmosphere(reflect(-v,n));
   vec3 day=mix(vec3(.38,.51,.50),vec3(.627,.725,.673),sunlit)*(.82+.12*grad);
   vec3 lit=mix(vec3(.415,.505,.464),vec3(.914,.866,.747),smoothstep(4.,10.,P.y))*(.84+.18*grad);
   // 正射窓134の両端と下枠、チェコ夜の軒裏の線灯の反射。窓端の暗さは画面解像度で減衰。
   float side38=min(U.x,.4-U.x)*2.5;
   float seam38=1.-smoothstep(.005,.026+fwidth(U.x)*2.5,side38);
   float lintel38=smoothstep(.78,.99,U.y);
   float sill38=1.-smoothstep(.01,.063,U.y);
   vec3 pane38=mix(day,lit,on)*(1.-.14*seam38-.17*lintel38-.09*sill38);
   vec3 glow38=vec3(.31,.257,.189)*on*exp(-U.x*17.)*smoothstep(.36,.97,U.y);
   c=mix(pane38,refl,.16+.28*edge)+glow38;
  }
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
 const obj=new T.Mesh(geo,mat)
 obj.name='P38 回廊正面';obj.userData.group=60
 for(const j of removed)a[j+1]=a[j+2]=a[j]
 g.index.needsUpdate=true
 meshes.push(obj)
}
