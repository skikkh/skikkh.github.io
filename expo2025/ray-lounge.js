import * as T from './lib/three.module.min.js'
// 設計平面を階段上端と海側測定面に仮対応。床境界は近似。

export function rayLoungeFloor(info,light){
 if(!info.raySeaTriangles)return null
 const points=[[4.48,14.52],[22.58,15.65],[32.29,1.84],[20.71,-8.52],[4.48,-9.53]],positions=[]
 const point=([u,z])=>[u,4.586,z]
 for(let i=2;i<points.length;i++)positions.push(...point(points[0]),...point(points[i-1]),...point(points[i]))
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(positions.length/3).fill(info.venue),1));g.computeVertexNormals()
 const m=light.material(5,null,[.82,.70,.54],false,true,57);m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
  // 写真に見える寄木の方向と、ブロックごとの小さな差。寸法・境界は未実測。
  vec2 r75=P.xz-vec2(286.008,253.556);
  vec2 q75=vec2(dot(r75,vec2(-.88448605,.46656664)),dot(r75,vec2(-.46656664,-.88448605)));
  vec2 tile75=floor(q75*1.4);float turn75=mod(tile75.x+tile75.y,2.);
  float plank75=mix(q75.x,q75.y,turn75)*7.;float px75=max(.001,fwidth(plank75));
  float seam75=(1.-smoothstep(.045,.10+.4*px75,abs(fract(plank75+.5)-.5)))*(1.-smoothstep(.22,.8,px75));
  float patch75=fract(sin(dot(tile75,vec2(127.1,311.7)))*43758.5453);
  float grain75=sin(plank75*9.4+sin(mix(q75.y,q75.x,turn75)*4.)*.4)*(1.-smoothstep(.2,.8,px75));
  if(cameraPosition.y>=P.y){
   result*=1.-.17*seam75;result*=.94+.12*patch75+.025*grain75;
   result=mix(result,base*mix(vec3(1.18,1.08,.94),vec3(.47,.35,.25),night),.35);
  }else{
   // 下面は寄木ではなく、実写に見える平行の木板。板幅は写真からの近似。
   float board75=q75.x*6.;float width75=max(.001,fwidth(board75));
   float gap75=(1.-smoothstep(.035,.08+.4*width75,abs(fract(board75+.5)-.5)))*(1.-smoothstep(.2,.8,width75));
   float shade75=fract(sin(floor(board75)*43.17)*18317.17);
   result*=.93+.10*shade75-.16*gap75;
  }
  if(any(isnan(result))`)
 const mesh=new T.Mesh(g,m);mesh.name='E12 ラウンジの床 補修';return mesh
}

// 断面図の床高4.58mより上に侵入した既存水平面を、ラウンジ床の内側だけ切り抜く。
export function rayLoungeSlab({meshes,local,face}){
 const g=meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===708*3)?.geometry;if(!g)return
 const idx=g.index.array,p=g.attributes.position,poly=[[4.48,14.52],[22.58,15.65],[32.29,1.84],[20.71,-8.52],[4.48,-9.53]],changes=[]
 function clip(poly,test){
  const inner=[],outer=[]
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],x=test(a),y=test(b)
   ;(x>=0?inner:outer).push(a)
   if(x*y<0){const q=a.map((v,k)=>v+(b[k]-v)*x/(x-y));inner.push(q);outer.push(q)}
  }return [inner,outer]
 }
 function area(poly){let n=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];n+=a[0]*b[2]-b[0]*a[2]}return Math.abs(n/2)}
 for(let j=0;j<idx.length;j+=3){
  const tri=[0,1,2].map(k=>local(p,idx[j+k]));if(!tri.every(q=>Math.abs(q[1]-5.125)<.025))continue
  let inside=tri;const outside=[]
  for(let i=0;i<poly.length;i++){
   if(inside.length<3)break
   const a=poly[i],b=poly[(i+1)%poly.length],test=q=>-((b[0]-a[0])*(q[2]-a[1])-(b[1]-a[1])*(q[0]-a[0]))
   const [x,y]=clip(inside,test);inside=x;if(y.length>=3&&area(y)>.001)outside.push(y)
  }
  if(inside.length>=3&&area(inside)>.001)changes.push([j,outside])
 }
 if(changes.length!==2)return
 for(const [j,outside] of changes){
  for(const part of outside)for(let i=2;i<part.length;i++)face(part[0],part[i-1],part[i],0xb9b9b4)
  idx[j+1]=idx[j+2]=idx[j]
 }
 // 同じ旧面の縦の小口が、仕上げ床の上に0.54m突き出している部分だけ除く。
 const j=60*3,tri=[0,1,2].map(k=>local(p,idx[j+k]))
 if(tri.some(q=>q[1]<0)&&tri.some(q=>Math.abs(q[1]-5.125)<.025)){
  let inside=tri;const outside=[]
  for(let i=0;i<poly.length;i++){
   if(inside.length<3)break
   const a=poly[i],b=poly[(i+1)%poly.length],test=q=>-((b[0]-a[0])*(q[2]-a[1])-(b[1]-a[1])*(q[0]-a[0]))
   const [x,y]=clip(inside,test);inside=x;if(y.length>=3)outside.push(y)
  }
  if(inside.length>=3){const [x,y]=clip(inside,q=>q[1]-4.586);inside=x;if(y.length>=3)outside.push(y)}
  if(inside.length>=3){for(const part of outside)for(let i=2;i<part.length;i++)face(part[0],part[i-1],part[i],0xb9b9b4);idx[j+1]=idx[j+2]=idx[j]}
 }
 g.index.needsUpdate=true
}

// 会期内観に見える連続窓の下端と隣面の縦枠。位置・断面は元の枠と写真からの近似。
export function raySeaFrames({quad,info}){
 if(!info.raySeaTriangles)return
 const pale=0xc2c5c3
 function facade(u,y){return [u,y,.893*u-27]}
 for(const u of [20.64,21.84,23.03,24.25,25.50,26.32,27.76,29.02,30.23,31.49,32.36]){
  const a=facade(u-.035,4.586),b=facade(u+.035,4.586),c=facade(u+.035,5.73),d=facade(u-.035,5.73);quad(a,b,c,d,pale)
 }
 if(info.rayGroundCurtain){
  for(const u of [26.55,27.70,28.85,30.00,31.15,32.30])quad(facade(u-.035,0),facade(u+.035,0),facade(u+.035,4.586),facade(u-.035,4.586),pale)
  for(const y of [.05,3.18,4.55])quad(facade(26.53,y-.035),facade(32.36,y-.035),facade(32.36,y+.035),facade(26.53,y+.035),pale)
 }
 function side(z,y){return [32.36-.042*(z-1.89),y,z]}
 for(let z=1.89;z<10.75;z+=1.47)quad(side(z-.035,5.73),side(z+.035,5.73),side(z+.035,12.9),side(z-.035,12.9),pale)
 for(const y of [5.73,9.32,12.9])quad(side(1.89,y-.035),side(10.73,y-.035),side(10.73,y+.035),side(1.89,y+.035),pale)
}

// 元モデルの屋根下面の三角形を、上階室内の推定境界に限定して覆う補修。
export function rayCeilingCollect({meshes,local,info}){
 const g=meshes.find(m=>m.userData.label==='3-57-0')?.geometry
 if(!g?.index||g.index.count!==10035)return
 const ix=g.index.array,p=g.attributes.position,poly=[[4.48,14.52],[22.58,15.65],[32.29,1.84],[20.71,-8.52],[4.48,-9.53]],out=[]
 for(const tri of [1487,1490,1521,1522]){
  let points=[0,1,2].map(k=>local(p,ix[tri*3+k]));if(points.some(q=>q[1]<12.9||q[1]>16.5))return
  for(let i=0;i<poly.length&&points.length>=3;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],test=q=>-((b[0]-a[0])*(q[2]-a[1])-(b[1]-a[1])*(q[0]-a[0])),next=[]
   for(let j=0;j<points.length;j++){
    const u=points[j],v=points[(j+1)%points.length],x=test(u),y=test(v)
    if(x>=0)next.push(u)
    if(x*y<0)next.push(u.map((n,k)=>n+(v[k]-n)*x/(x-y)))
   }points=next
  }
  for(let j=2;j<points.length;j++)for(const q of [points[0],points[j-1],points[j]])out.push(q[0],q[1]-.035,q[2])
 }
 info.rayCeilingTriangles=out
}
export function rayCeiling(info,light){
 const a=info.rayCeilingTriangles;if(!a?.length)return null
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(a.length/3).fill(info.venue),1));g.computeVertexNormals()
 const m=light.material(5,null,[.75,.56,.36],false,true,57);m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
  vec2 r76=P.xz-vec2(286.008,253.556);
  vec2 q76=vec2(dot(r76,vec2(-.88448605,.46656664)),dot(r76,vec2(-.46656664,-.88448605)));
  float b76=q76.x*6.;float w76=max(.001,fwidth(b76));
  float seam76=(1.-smoothstep(.035,.085+.4*w76,abs(fract(b76+.5)-.5)))*(1.-smoothstep(.2,.8,w76));
  float shade76=fract(sin(floor(b76)*43.17)*18317.17);
  result*=.90+.16*shade76-.20*seam76;
  if(any(isnan(result))`)
 const mesh=new T.Mesh(g,m);mesh.name='E12 ラウンジ木天井 補修';return mesh
}
