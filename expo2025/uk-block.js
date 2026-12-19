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
 const q0=new T.Vector3(),q1=new T.Vector3()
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
   const q=q0.copy(l).lerp(r,X).lerp(q1.copy(L).lerp(R,X),Y)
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
 foyer(pts,uv,idx)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,side:T.DoubleSide,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  float on=max(night,smoothstep(.15,.8,after));
  // 粉体塗装の穿孔板。測量面の法線を使い、正反射を広い範囲に分散させる。
  vec3 panelNormal=normalize(cross(dFdx(P),dFdy(P)));
  if(U.x>1.5){
   float rim=abs(panelNormal.y);
   vec3 paint=mix(vec3(.349,.365,.404),vec3(.234,.251,.29),step(2.5,U.x));
   vec3 blue=mix(vec3(.045,.24,.73),vec3(.021,.123,.454),step(2.5,U.x));
   vec3 finish=U.x>3.5?vec3(.048,.061,.077):mix(paint,blue,on)*(.46+.54*rim);
   gl_FragColor=vec4(haze(finish,P),1.);
   return;
  }
  vec3 look=normalize(cameraPosition-P);
  float incidence=clamp(dot(sun,panelNormal),0.,1.);
  float grazing=1.-clamp(dot(look,panelNormal),0.,1.);
  float coat=.04+.96*pow(grazing,5.);
  float highlight=pow(max(0.,dot(reflect(-sun,panelNormal),look)),8.);
  float raised=smoothstep(.015,.098,U.y);
  vec3 day=vec3(.85,.847,.806)*(.69+.36*incidence)*mix(.8,1.,raised);
  day=mix(day,atmosphere(reflect(-look,panelNormal)),coat*.25);
  day+=vec3(.04)*incidence*highlight;
  vec3 nightPlate=mix(vec3(.616,.553,.502),vec3(.33,.316,.352),raised);
  // 英2・英4の静止時点。上段左の縦帯と斜めに上がる帯は奥壁に限定。
  vec3 back=mix(vec3(1.9,1.7,1.46),vec3(1.61,.23,.17),smoothstep(5.2,7.,P.y));
  back=mix(back,vec3(1.25,1.20,1.10),smoothstep(8.5,10.1,P.y));
  vec2 cell=vec2((dot(P.xz,vec2(.95863,.2847))+143.927)/.62,(13.939-P.y)/.63);
  float topArea=smoothstep(.0,.85,cell.y)*(1.-smoothstep(6.6,8.1,cell.y));
  float stripe=abs(cell.y+.50*cell.x-10.);
  float diagonal=(1.-smoothstep(.56,1.34,stripe))*smoothstep(5.5,7.,cell.x);
  float upright=smoothstep(.64,1.32,cell.x)*(1.-smoothstep(3.42,4.05,cell.x));
  float darkBlue=smoothstep(1.67,3.12,stripe)*smoothstep(5.,6.,cell.x)*(1.-smoothstep(17.,20.,cell.x));
  back=mix(back,vec3(.21,.28,.54),topArea*darkBlue);
  back=mix(back,vec3(1.61,.23,.17),topArea*max(diagonal,upright));
  // 孔幅が1画素を割る手前から、板と奥壁を同じ面積平均に寄せる。
  vec3 dx=dFdx(P),dy=dFdy(P);
  vec2 span=vec2(length(vec2(dot(dx,vec3(.95863,0.,.2847)),dot(dy,vec3(.95863,0.,.2847)))),length(vec2(dx.y,dy.y)));
  float distant=smoothstep(.5,1.5,max(span.x/.08184,span.y/.08316));
  vec3 panel=mix(day,nightPlate,on);
  vec3 inner=mix(vec3(.23,.212,.21),back,on);
  vec3 col=mix(panel,inner,mix(U.x,.156816,distant));
  gl_FragColor=vec4(haze(col,P),1.);
 }`})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='S22 正面折板';mesh.userData.group=71
 for(const i of removed)a[i+1]=a[i+2]=a[i]
 m.geometry.index.needsUpdate=true
 mesh.add(planterName(light))
 ukGlazing(meshes,m,light)
 meshes.push(mesh)
}

function foyer(A,U,J){
 // 英2の軒裏。中央の通りを挟む二面の段差。局所座標は28085・28091・28093・28094。
 const c=.95863,s=.2847,k=c*c+s*s
 const corner=(x,y,d)=>[(c*x-s*d)/k,y,(s*x+c*d)/k]
 function face(kind,...points){
  const j=A.length/3
  for(const v of points){A.push(...corner(...v));U.push(kind,v[1])}
  J.push(j,j+1,j+2,j,j+2,j+3)
 }
 function tile(l,r,f,b,y,kind){
  const bottom=[[l,y,b],[r,y,b],[r,y,f],[l,y,f]]
  face(kind,...bottom)
  if(y>3.11)return
  for(let i=0;i<4;i++){
   const a=bottom[i],q=bottom[(i+1)%4]
   face(kind,a,q,[q[0],3.143,q[2]],[a[0],3.143,a[2]])
  }
 }
 // 深さと色は静止画の比率。表示物と点灯タイミングは設定しない。
 for(const [x0,x1]of [[-133.48,-129.26],[-128.61,-124.33]]){
  const w=(x1-x0)/5
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const a=x0+i*w,b=149.978+j*1.26
   tile(a+.012,a+w-.012,b,b+1.237,3.117,3)
  }
 }
 tile(-129.255,-128.615,149.974,155.02,3.048,2)
 for(const [x,j]of [[-133.48,0],[-128.61,1]]){
  const pitch=j?.856:.844
  for(const [u,v]of (j?[[0,1],[1,2],[2,2],[2,3],[3,1],[4,0]]:[[0,2],[1,1],[1,2],[2,2],[3,0],[4,1]])){
   const a=x+u*pitch,b=149.978+v*1.26
   tile(a+.016,a+pitch-.016,b+.012,b+1.226,3.06,2)
  }
 }
 function quad(a,b,y,h,d,f){
  face(4,[a,y,d],[b,y,f],[b,h,f],[a,h,d])
 }
 // 27829・27830は二枚戸。文字をなぞらず、三方枠と召合せを手前に出す。
 for(const [a,b]of [[-130.079,-130.006],[-128.97,-128.907],[-127.873,-127.80]]){
  quad(a,b,.391,2.666,150.034,150.034)
  for(const x of [a,b])quad(x,x,.391,2.666,149.961,150.034)
 }
 // 英2。中央の二枚戸上の深い見付けと袖の見込み。
 quad(-130.079,-127.8,2.666,3.036,150.036,150.036)
 for(const x of [-130.079,-127.8])quad(x,x,2.666,3.036,149.961,150.036)
 for(const y of [2.666,3.036])face(4,[-130.079,y,149.961],[-127.8,y,149.961],[-127.8,y,150.036],[-130.079,y,150.036])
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

// 英0・1の折板直下の右端。暖色のガラス面と框。別の青い展示面は対象外。
function ukGlazing(meshes,m,light){
 const {index,attributes:{position:p}}=m.geometry,I=index.array
 const A=[],U=[],J=[],faces=[27792,27793,27794,27795,27796,27797,27825,27826]
 const c=.95863,s=.2847,k=c*c+s*s
 for(const j of faces)for(let i=j*3;i<j*3+3;i++){
  const x=p.getX(I[i]),z=p.getZ(I[i]),y=p.getY(I[i])
  if(Math.abs(c*z-s*x-155.036)>.004||c*x+s*z< -123.46||c*x+s*z> -113.97||y<.38||y>3.15)return
 }
 function quad(a,b,h,y,d,t,type){
  const start=A.length/3
  for(const [x,w,q] of [[a,h,d],[b,h,t],[b,y,t],[a,y,d]]){
   A.push((c*x-s*q)/k,w+m.position.y,(s*x+c*q)/k)
   U.push(type,w)
  }
  J.push(start,start+1,start+2,start,start+2,start+3)
 }
 const X=[-123.455,-120.105,-118.965,-117.825,-113.975]
 for(let j=0;j<X.length;j++){
  const u=X[j],w=j===2?.022:.041
  const a=u-(j===0?0:w),b=u+(j===4?0:w),top=j===2?2.669:3.149
  quad(a,b,.389,top,155.052,155.052,0)
  for(const x of [a,b])quad(x,x,.389,top,155.041,155.052,0)
 }
 for(const [a,b] of [[.389,.456],[2.63,2.708],[3.07,3.149]]){
  quad(X[0],X[4],a,b,155.057,155.057,0)
  for(const y of [a,b]){
   const j=A.length/3
   for(const x of [X[0],X[4]])for(const d of [155.041,155.057]){
    A.push((c*x-s*d)/k,y+m.position.y,(s*x+c*d)/k);U.push(0,y)
   }
   J.push(j,j+1,j+2,j+1,j+3,j+2)
  }
 }
 quad(X[0],X[4],.389,3.149,155.041,155.041,1)
 // 入口脇と中央戸。反射層の奥に元の壁・建具を保持する。
 quad(-134.252,-130.081,.392,3.036,149.969,149.969,2)
 quad(-127.795,-124.31,.392,3.036,149.969,149.969,2)
 quad(-130.006,-127.873,.392,2.666,149.969,149.969,3)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(A,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 geo.setIndex(J);geo.computeVertexNormals()
 const mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,side:T.DoubleSide,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 view=normalize(cameraPosition-P),r=reflect(-view,n);
  float on=max(night,smoothstep(.15,.8,after));
  vec3 metal=vec3(.058,.061,.064)*(.67+.36*n.y+.27*abs(dot(sun,n)))*(1.-on*.45);
  vec3 lightbox=mix(vec3(.086,.093,.107),vec3(.993,.767,.554)*(.65+.42*smoothstep(.48,2.5,U.y)),on);
  vec3 env=mix(vec3(.28,.271,.252)*(1.-on*.86),atmosphere(r),smoothstep(-.07,.21,r.y));
  vec3 glass=mix(lightbox,env,.22+.68*pow(1.-clamp(abs(dot(n,view)),0.,1.),4.));
  if(U.x>1.5){
   float door=step(2.5,U.x);
   float top=smoothstep(.45,2.79,U.y);
   vec3 bounce=mix(vec3(.076,.131,.618),vec3(.041,.183,.829),top);
   vec3 spill=mix(bounce,bounce*.42,door);
   gl_FragColor=vec4(haze(mix(env,spill,on),P),mix(.057+.082*door,.37+.19*top-.12*door,on));
  }else gl_FragColor=vec4(haze(mix(metal,glass,U.x),P),mix(1.,.17+.21*on,U.x));
 }`})
 // 透明部の先に元の店内面を保持し、枠だけは独立して深度を書き込む。
 const frame=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,fragmentShader:mat.fragmentShader,side:T.DoubleSide})
 frame.transparent=false;frame.depthWrite=true
 frame.addEventListener('dispose',()=>mat.dispose())
 geo.addGroup(0,J.length-24,0);geo.addGroup(J.length-24,24,1)
 const win=new T.Mesh(geo,[frame,mat])
 win.name='S22 右端のガラスと框';win.userData.group=71
 mat.forceSinglePass=true;meshes.push(win)
}
