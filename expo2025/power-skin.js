// 電力館。区画共有の立体から電力館の膜を分離。膜の割付は断面と写真による推定。
import {electricityVisit} from './electricity-visit.js'
import * as T from './lib/three.module.min.js'
export function powerSkin(meshes,light,renderer){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 if(!base||meshes.some(m=>m.name==='E08 銀色の膜'))return
 const {position:p,venue}=base.geometry.attributes,I=base.geometry.index.array
 const P=[],V=[],remove=[]
 for(let j=0;j<I.length;j+=3){
  let k=0,high=0
  for(;k<3;k++){
   const i=I[j+k],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(venue.getX(i)!==100||x<=349||x>=391||z<=-57||z>=-6||y<.08||y>18.09)break
   high=Math.max(high,y)
  }
  if(k!==3||high<4.5)continue
  for(let q=j;q<j+3;q++){
   const i=I[q];P.push(p.getX(i),p.getY(i),p.getZ(i));V.push(venue.getX(i))
  }
  remove.push(j)
 }
 if(remove.length!==517)return
 const geo=panels(P,V)
 const mat=light.material(0,null,[.53,.596,.695],false,true,46)
 // 共有照明・影と会場の時刻を引き継ぎ、写真に焼き付いた別時刻の陰を取り除く。
 mat.fragmentShader=mat.fragmentShader
  .replace('vec3 view=normalize(cameraPosition-P);','n=normalize(toolNormal)*sign(dot(n,toolNormal));vec3 view=normalize(cameraPosition-P);')
 .replace('float b=base.b-base.r;',`
    vec3 env=atmosphere(reflect(-view,n));
    float grazing=1.-sat(dot(n,view));
    base=mix(base,env,(.145+.177*grazing)*(1.-max(after,night)));
    gloss=.128;
    float b=0.;`)
 .replace('fixtures=facadeLight(P,n,view,base,sampleGrit);',`
     vec2 electricity=P.xz-vec2(369.945,-31.466);
     float faceSide=dot(electricity,vec2(-.90235,.431));
     float edgeU=dot(electricity,vec2(.431,.90235));
     float wash=exp(-max(0.,P.y-.09)*.858);
     float visibleEdge=max(smoothstep(1.1,2.3,-edgeU),1.-smoothstep(8.,14.,faceSide));
     fixtures=vec3(1.352,.786,.424)*wash*visibleEdge*(.78+.36*abs(n.x));
     fixtures+=vec3(.026,.092,.236)*(.28+1.3*abs(n.y)+.18*n.x+.097*n.z);
    `)
 mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
    if(U.x>.5){
     float reflection=.19+.19*pow(1.-abs(dot(n,view)),2.);
     result=U.x<1.5?vec3(.022,.034,.045)+result*vec3(.62,.79,.87)*reflection:result*.34;
     if(P.y>2.35&&U.x<1.5)result*=.43;
    }
    gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);`)
 const item=new T.Mesh(geo,mat);item.name='E08 銀色の膜';item.userData.group=46
 for(const j of remove)I[j+1]=I[j+2]=I[j]
 base.geometry.index.needsUpdate=true;meshes.push(item)
 electricityVisit(meshes,light,item,renderer)
}

// 実測モデルの緯線ごとに外周長を取り、竣工写真から読んだ交互のずれと面幅で
// 三角形を空間の垂直二等分面に沿って割る。写真の焼き込みを使わず、輪郭と開口を保持。
function panels(P,V){
 const vertex=i=>new T.Vector3().fromArray(P,i*3)
 const sections=new Map()
 for(let i=0;i<V.length;i++){
  const p=vertex(i),key=Math.round(p.y*10)
  if(!sections.has(key))sections.set(key,new Map())
  sections.get(key).set(p.x+':'+p.z,p)
 }
 const rows=[...sections.values()].filter(r=>r.size>=26).map(r=>[...r.values()]).sort((a,b)=>a[0].y-b[0].y)
 const average=pts=>pts.reduce((a,p)=>a.add(p),new T.Vector3()).multiplyScalar(1/pts.length)
 const sites=[]
 for(const [j,row] of rows.entries()){
  const c=average(row),angle=p=>Math.atan2(p.z-c.z,p.x-c.x)
  row.sort((a,b)=>angle(a)-angle(b))
  const arc=[0]
  for(let i=0;i<row.length;i++)arc.push(arc[i]+row[i].distanceTo(row[(i+1)%row.length]))
  const n=Math.max(5,Math.round(arc.at(-1)/(j<4?4.39:3.97)))
  for(let k=0;k<n;k++){
   const d=(k+(j%2)*.5)*arc.at(-1)/n
   const i=arc.findIndex(x=>x>d)-1
   const p=row[i].clone().lerp(row[(i+1)%row.length],(d-arc[i])/(arc[i+1]-arc[i]))
   if(j===0){p.y=1.26;p.lerp(c,.016);p.y=1.26}
   sites.push({p,norm:new T.Vector3(),polys:[]})
  }
 }
 // 沿う多角形を厳密に切断し、各片の面積を重みとして一枚の膜の反射方向を共通化。
 for(let i=0;i<V.length;i+=3){
  const triangle=[vertex(i),vertex(i+1),vertex(i+2)]
  const center=average(triangle),radius=Math.max(...triangle.map(p=>center.distanceTo(p)))
  let near=Infinity
  for(const s of sites){s.d=s.p.distanceTo(center);near=Math.min(near,s.d)}
  const candidates=sites.filter(s=>s.d<=near+2*radius+.001)
  const ab=triangle[1].clone().sub(triangle[0]),ac=triangle[2].clone().sub(triangle[0])
  const normal=ab.cross(ac).normalize()
  if(normal.dot(center.clone().sub(new T.Vector3(369.945,0,-31.466)))<0)normal.negate()
  for(const a of candidates){
   let polygon=triangle
   for(const b of candidates){
    if(b===a)continue
    const threshold=b.p.lengthSq()-a.p.lengthSq()
    const delta=b.p.clone().sub(a.p).multiplyScalar(2)
    const signed=p=>p.dot(delta)-threshold
    const next=[]
    for(let l=0;l<polygon.length;l++){
     const p=polygon[l],q=polygon[(l+1)%polygon.length],u=signed(p),v=signed(q)
     if(u<=0)next.push(p)
     if((u<=0)!==(v<=0))next.push(p.clone().lerp(q,u/(u-v)))
    }
    polygon=next
    if(polygon.length<3)break
   }
   if(polygon.length<3)continue
   let area=0
   for(let k=2;k<polygon.length;k++)area+=new T.Triangle(polygon[0],polygon[k-1],polygon[k]).getArea()
   if(area<1e-8)continue
   a.norm.addScaledVector(normal,area)
   a.polys.push(polygon)
  }
 }
 const points=[],normals=[],index=[],inset=[]
 for(const s of sites){
  s.norm.normalize()
  for(const face of s.polys)insetPanel(face,(poly,kind)=>{
   const offset=points.length/3
   for(const [i,p] of poly.entries()){
    points.push(p.x,p.y,p.z);inset.push(kind,0);normals.push(s.norm.x,s.norm.y,s.norm.z)
    if(i>=2)index.push(offset,offset+i-1,offset+i)
   }
  })
 }
 const g=new T.BufferGeometry()
 g.setAttribute('uv',new T.Float32BufferAttribute(inset,2))
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(points.length/3).fill(V[0]),1))
 g.setIndex(index);g.computeBoundingSphere()
 return g
}

// 非公開側は施工写真4と点群の角度別の暗部（調査/裏の展開.png）。
// 長軸からの楕円角、開口下端、上端。異なる高さの膜の輪郭を残し、鉄骨の奥へガラスを引く。
const aperture=[[-94,0,0],[-93.89,0,2.57],[-89,0,2.57],[-88.98,0,0],
 [-86.78,4.69,4.69],[-83.55,3.36,5.31],[-80.07,3.76,5.03],[-75.91,3.56,5.74],[-72.71,3.99,5.43],
 [-68.31,3.73,5.92],[-64.51,4.13,5.57],[-60.42,3.68,5.99],[-58.59,2.31,5.78],[-55.14,1.86,5.57],
 [-53.47,1.24,5.84],[-53.43,0,5.86],[-52.21,0,5.92],[-48.16,0,5.21],[-44.28,0,5.38],
 [-40.15,0,4.76],[-35.61,0,5.2],[-33.1,0,4.65],[-32.98,.31,4.5],[-31.42,.92,4.04],[-30.97,1.15,3.94],[-29,1.61,1.61]]
function insetPanel(poly,emit){
 const p=poly.map(v=>{
  const x=v.x-369.945,z=v.z+31.466
  return {v,a:Math.atan2((-.90235*x+.431*z)/18.78,(.431*x+.90235*z)/26.32)*180/Math.PI}
 })
 const min=Math.min(...p.map(q=>q.a)),max=Math.max(...p.map(q=>q.a))
 if(min> -29||max< -94||max-min>180||p.every(q=>q.v.y>6)){emit(poly,0);return}
 function clip(list,distance){
  const out=[]
  for(let k=0;k<list.length;k++){
   const u=list[k],v=list[(k+1)%list.length],a=distance(u),b=distance(v)
   if(a<=0)out.push(u)
   if((a<0&&b>0)||(a>0&&b<0)){
    const t=a/(a-b)
    out.push({v:u.v.clone().lerp(v.v,t),a:u.a+(v.a-u.a)*t})
   }
  }
  return out
 }
 const show=list=>{if(list.length>2)emit(list.map(q=>q.v),0)}
 const inward=v=>new T.Vector3(369.945+(v.x-369.945)*.938,v.y,-31.466+(v.z+31.466)*.938)
 if(min< -94)show(clip(p,q=>q.a+94))
 if(max> -29)show(clip(p,q=>-29-q.a))
 for(let i=0;i<aperture.length-1;i++){
  const [a,l,h]=aperture[i],[b,d,t]=aperture[i+1]
  if(min>=b||max<=a)continue
  const part=clip(clip(p,q=>a-q.a),q=>q.a-b)
  if(part.length<3)continue
  if(i===3){show(part);continue}
  const bottom=q=>q.v.y-(l+(d-l)*(q.a-a)/(b-a))
  const top=q=>h+(t-h)*(q.a-a)/(b-a)-q.v.y
  show(clip(part,bottom));show(clip(part,top))
  const recessed=clip(clip(part,q=>-bottom(q)),q=>-top(q))
  if(recessed.length<3)continue
  emit(recessed.map(q=>inward(q.v)),1)
  for(let j=0;j<recessed.length;j++){
   const u=recessed[j],v=recessed[(j+1)%recessed.length]
   if(Math.abs(bottom(u))+Math.abs(bottom(v))<1e-6||Math.abs(top(u))+Math.abs(top(v))<1e-6)
    emit([u.v,v.v,inward(v.v),inward(u.v)],2)
  }
 }
}
