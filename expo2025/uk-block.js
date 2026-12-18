// S22。正面の折板を実形状から取り出し、各面の傾きと背後の空間を保って9つずつ抜く。
import {buildPart,along} from './wind-forms.js'
import {inscription} from './front-letters.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export function ukBlock(meshes,light){
 const m=meshes.find(m=>m.userData.label==='3-71-0')
 if(!m||m.geometry.index.count!==28095*3)return
 const a=m.geometry.index.array,p=m.geometry.attributes.position
 const u=v=>.95863*v.x+.2847*v.z,d=v=>-.2847*v.x+.95863*v.z
 const point=i=>new T.Vector3().fromBufferAttribute(p,a[i])
 const pts=[],idx=[],uv=[],removed=[]
 const shape=new T.Shape([new T.Vector2(0,0),new T.Vector2(0,1),new T.Vector2(1,1),new T.Vector2(1,0)])
 // 資料の正対面で中心間は見付幅の約3割、開口幅は約13%。
 for(const x of [.2,.5,.8])for(const y of [.2,.5,.8]){
  const path=new T.Path(),r=.066
  path.moveTo(x-r,y-r);path.lineTo(x+r,y-r);path.lineTo(x+r,y+r);path.lineTo(x-r,y+r)
  path.closePath();shape.holes.push(path)
 }
 const plate=new T.ShapeGeometry(shape),s=plate.attributes.position
 for(let face=15892;face<=26857;face++){
  const first=face*3
  const v=point(first)
  if(d(v)<155.3||d(v)>155.85||u(v)<-144||u(v)>-114)continue
  const vs=[v,point(first+1),point(first+2)]
  const n=new T.Vector3().crossVectors(vs[1].clone().sub(v),vs[2].clone().sub(v)).normalize()
  if(d(n)<.996)continue
  for(let k=3;k<6;k++){
   const w=point(first+k)
   if(!vs.some(q=>q.distanceTo(w)<.001))vs.push(w)
  }
  if(vs.length!==4)continue
  vs.sort((a,b)=>a.y-b.y)
  const order=(a,b)=>u(a)-u(b)
  const [l,r]=vs.slice(0,2).sort(order),[L,R]=vs.slice(2).sort(order)
  if(Math.abs(l.distanceTo(r)-.62)>.004||Math.abs(L.distanceTo(R)-.62)>.004||
     Math.abs(l.y+.63-L.y)>.004||Math.abs(r.y+.63-R.y)>.004||Math.abs(u(l)-u(L))>.003||
     Math.abs(u(r)-u(R))>.003||Math.abs(l.y-r.y)>.004||l.y<3.2||L.y>14)continue
  const off=pts.length/3
  for(let j=0;j<s.count;j++){
   const X=s.getX(j),Y=s.getY(j)
   const q=l.clone().lerp(r,X).lerp(L.clone().lerp(R,X),Y)
   pts.push(q.x,q.y,q.z);uv.push(0,d(q)-155.39)
  }
  for(const j of plate.index.array)idx.push(j+off)
  removed.push(first,first+3);face++
 }
 plate.dispose()
 if(removed.length!==1438)return
 // 元の奥壁。前面からの距離は下段で約350mm、上段の張出し部では約740mm。
 // 元データは外面と裏面が同じ位置にある。上端と下端を切り分けて重なりを残さない。
 const patch=(polygon,level,above)=>{
  const poly=[]
  for(let j=0;j<polygon.length;j++){
   const l=polygon[j],r=polygon[(j+1)%polygon.length],L=(l.y>level)===above,R=(r.y>level)===above
   if(L)poly.push(l)
   if(L!==R)poly.push(l.clone().lerp(r,(level-l.y)/(r.y-l.y)))
  }
  for(let i=2;i<poly.length;i++)for(const q of [poly[0],poly[i-1],poly[i]]){
   idx.push(pts.length/3);pts.push(q.x,q.y,q.z);uv.push(1,0)
  }
 }
 for(const f of [27862,27865,27869,27871,27872,27875,27877,27878,27883,27884]){
  const poly=[0,1,2].map(i=>point(f*3+i))
  if(poly.some(q=>Math.abs(d(q)-155.04)>.018))return
  patch(poly,3.229,false)
  removed.push(f*3)
 }
 for(let f=25294;f<=25297;f++){
  for(let j=0;j<3;j++){
   const q=point(3*f+j)
   if(Math.abs(d(q)-155.04)>.018)return
   idx.push(pts.length/3);pts.push(q.x,q.y,q.z);uv.push(1,0)
  }
  removed.push(f*3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,side:T.DoubleSide,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  float on=max(night,smoothstep(.15,.8,after));
  float incidence=clamp(dot(sun,vec3(-.285,0.,.959)),0.,1.);
  float raised=smoothstep(.015,.098,U.y);
  vec3 day=vec3(.85,.847,.806)*(.69+.36*incidence)*mix(.8,1.,raised);
  vec3 nightPlate=mix(vec3(.616,.553,.502),vec3(.33,.316,.352),raised);
  // 当日写真の静止時点。下から白・赤・白に移る範囲だけを奥壁に残す。
  vec3 back=mix(vec3(1.9,1.7,1.46),vec3(1.61,.23,.17),smoothstep(5.2,7.,P.y));
  back=mix(back,vec3(1.25,1.20,1.10),smoothstep(8.5,10.1,P.y));
  float distant=smoothstep(32.,87.,distance(P,cameraPosition));
  vec3 panel=mix(day,nightPlate,on);
  vec3 inner=mix(vec3(.23,.212,.21),back,on);
  vec3 col=mix(panel,inner,mix(U.x,.157,distant));
  gl_FragColor=vec4(haze(col,P),1.);
 }`})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='S22 正面折板';mesh.userData.group=71
 for(const i of removed)a[i+1]=a[i+2]=a[i]
 m.geometry.index.needsUpdate=true
 mesh.add(planterName(light))
 meshes.push(mesh)
}

// 公式889-2。木枠の上端から離した二段の白い文字。左から英字を上、和文を下に読む。
// ポイントは外周の実測線。字厚と書体・夜の輝度は厳密な測定値ではない。
const labels=new WeakMap()
function planterName(light){
 if(!labels.has(light)){
  const part=buildPart()
  const width=Math.hypot(2.372,.756)
  const dx=2.372/width,dz=.756/width
  for(const [i,s,y,w,h]of [[0,.464,.598,1.591,.257],[1,.46,.218,1.597,.236]]){
   inscription(part,i,(u,v,relief)=>{
    const t=s+w*u,depth=.003+.031*relief
    const [a,b]=along(-176.251+t*dx-depth*dz,122.659+t*dz+depth*dx)
    return [a,b,y+h*v]
   },0xeceef4,0x8992a0)
  }
  const sign=part.mesh(light.material(5,null,[1,1,1],true),'英国館・植えますの二段の館名')
  labels.set(light,sign)
 }
 return labels.get(light).clone(false)
}
