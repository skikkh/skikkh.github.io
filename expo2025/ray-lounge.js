import * as T from './lib/three.module.min.js'
import {room,local as place} from './ray-plan.js'
// 床は建物の軸に沿う。東壁の測点（u=2.7〜3.7）まで広げ、旧い u=4.48 の壁の内側に残っていた段差を除く。
const floorPlan=room.map(q=>place(...q))

export function rayLoungeFloor(info,light){
 if(!info.raySeaTriangles)return null
 const points=floorPlan,positions=[]
 const point=([u,z])=>[u,4.586,z]
 for(let i=2;i<points.length;i++)positions.push(...point(points[0]),...point(points[i-1]),...point(points[i]))
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(positions.length/3).fill(info.venue),1));g.computeVertexNormals()
 const m=light.material(5,null,[.82,.70,.54],false,true,57);m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
  // 竣工写真1・2の市松。30cm角に5枚の小板を張り、隣り合う角で木目を直交させる。
  vec2 r75=P.xz-vec2(286.008,253.556);
  vec2 q75=vec2(dot(r75,vec2(-.88448605,.46656664)),dot(r75,vec2(-.46656664,-.88448605)));
  vec2 s75=vec2(q75.x*.998064+q75.y*.0621898,q75.y*.998064-q75.x*.0621898);
  vec2 tile75=floor(s75*3.3);float turn75=mod(tile75.x+tile75.y,2.);
  float plank75=mix(s75.x,s75.y,turn75)*16.5;float px75=max(.001,fwidth(plank75));
  float seam75=(1.-smoothstep(.02,.055+.4*px75,abs(fract(plank75+.5)-.5)))*(1.-smoothstep(.16,.6,px75));
  float patch75=fract(sin(dot(tile75,vec2(127.1,311.7)))*43758.5453);
  float grain75=sin(plank75*9.4+sin(mix(s75.y,s75.x,turn75)*4.)*.4)*(1.-smoothstep(.2,.8,px75));
  if(cameraPosition.y>=P.y){
   // 店内２。直交する寄木の小片単位で木目の向き、濃さ、反射の幅を変える。
   vec2 axis75=mix(s75.yx,s75,turn75);
   float board75=fract(sin(dot(floor(axis75*vec2(3.3,16.5)),vec2(11.07,42.48)))*1627.3);
   vec2 rayuv75=axis75*vec2(.34,1.9)+vec2(board75*.54,patch75*.91);
   vec3 oak75=texture2D(wood,rayuv75).rgb;
   float knot75=.74+.24*patch75+.31*board75+.27*(oak75.r-.5);
   float join75=fract(axis75.x*3.3+.5)-.5;
   float end75=1.-smoothstep(.004,.012+.26*fwidth(axis75.x),abs(join75));
   // 夜は室内灯の下にあるため、家具と同じ拡散光を受ける。
   result=mix(result,base*mix(vec3(1.09,.94,.79),vec3(.88,.71,.54),night),mix(.43,.86,night));
   float far75=smoothstep(.10,.45,px75);
   result*=vec3(1.04,.96,.90)*(.95+.02*grain75-.13*seam75-.10*end75*(1.-far75))*mix(knot75,.90+.10*turn75,far75*.8);
   // 地板の鏡像方向を実際の斜め連窓へ戻す。窓の外れで連続的に薄れ、視点に応じて移動する。
   vec3 refl75=reflect(-view,vec3(0.,1.,0.));
   vec2 slope75=vec2(dot(refl75.xz,vec2(-.88448605,.46656664)),dot(refl75.xz,vec2(-.46656664,-.88448605)));
   float d75=dot(q75,vec2(-.893,1.))+27.;
   float t75=d75/max(.045,.893*slope75.x-slope75.y);
   vec2 spot75=vec2(q75.x,P.y)+vec2(slope75.x,refl75.y)*t75;
   float entry75=smoothstep(20.23,21.07,spot75.x)*(1.-smoothstep(31.98,32.72,spot75.x));
   entry75*=smoothstep(5.15,6.18,spot75.y)*(1.-smoothstep(12.38,13.02,spot75.y));
   entry75*=1.-smoothstep(.0,9.,d75);
   // 窓と平行に近い向きでは映り込みを徐々に消し、床に縦の境目を出さない。
   entry75*=smoothstep(.05,.40,.893*slope75.x-slope75.y);
   float blur75=abs(fract((spot75.x-20.646)/1.215+.5)-.5);
   entry75*=.62+.38*smoothstep(.008,.21,blur75);
   result+=vec3(.172,.181,.198)*entry75*(1.-night*.91)*(.74+.44*oak75.g+.32*board75);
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
 const idx=g.index.array,p=g.attributes.position,poly=floorPlan,changes=[]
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
 const ix=g.index.array,p=g.attributes.position,poly=floorPlan,out=[]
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
