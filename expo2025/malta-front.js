// 078 / P37。凹面の上端、足元と開口の接触位置を保ちながら弧上で光を連続させる。
import * as T from './lib/three.module.min.js'
import {maltaBasin,basinFinish,replaceMalta} from './malta-basin.js'
import {dayRelief as relief,maltaDay} from './malta-day.js'
import {maltaLetters} from './malta-type.js'
const front=[12781,12782,12847,12848,12849,12850,12878,12879,12880,12881,12892,12893,12913,12914,12983,12984,12987,12988,13001,13002]
const jamb=[12785,12786,12787,12788,12799,12800,12851,12852,12856,12857,12868,12869,12870,12871,12872,12873,12885,12886,12887,12917,12918,12919,12920,12921,12922,12923,12924,12925,12926,12927,12928]
const c=.958/(.958**2+.2867**2),s=-.2867/(.958**2+.2867**2)
const fit=[[-9.432,2.698],[-7.655,1.628],[-5.731,.844],[-3.708,.366],[-2.887,.303],[-1.638,.206],[-.389,.304],[.434,.367],[2.454,.846],[4.378,1.630],[6.16,2.704]]
const distant=[[-9.588,2.333],[-7.924,1.392],[-5.773,.507],[-3.45,-.017],[-3.069,-.05],[-1.894,-.151],[-.757,-.057],[0,.005],[2.169,.149],[3.801,1.117],[6.122,2.507]]
const R=13.4274,ox=-1.6405
const arc=x=>Math.asin((x-ox)/R)*R
// 東側の欄間2枚だけ。窓の位置は不透明な枠と同じ glazing から受け取る。
function maltaTransom(light,corners){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(corners,3))
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(16),2))
 geo.setIndex([0,1,2,2,3,0,4,5,6,6,7,4])
 geo.computeBoundingSphere()
 const mat=light.material(9)
 mat.transparent=true
 mat.forceSinglePass=true
 mat.depthWrite=false
 const start=mat.fragmentShader.lastIndexOf('void main(){')
 if(start<0)throw Error('マルタ館の欄間を初期化できません')
 mat.fragmentShader=mat.fragmentShader.slice(0,start)+`
 void main(){
   vec3 n=vec3(.958,0.,.2867);
   vec3 v=normalize(cameraPosition-P);
   vec3 ray=reflect(-v,normalize(n));
   float facing=abs(dot(v,n));
   float f=pow(1.-sat(facing),4.);
   float z=dot(P.xz-vec2(38.89,171.96),vec2(-.2867,.958));
   float edge=min(.47325-abs(abs(z+2.0875)-.55025),min(P.y-2.304,3.307-P.y));
   float aa=clamp(.5*fwidth(edge),.0005,.05);
   if(P.y<captureFloor)discard;
   float seal=1.-smoothstep(.013-aa,.013+aa,edge);
   float day37=1.-max(night,smoothstep(.21,.81,after));
   vec3 sky=atmosphere(normalize(vec3(ray.x,abs(ray.y),ray.z)));
   vec3 env=mix(vec3(.205,.18,.15)*(.16+.67*day37),sky,smoothstep(-.1,.45,ray.y));
   vec3 c=mix(vec3(.092,.132,.131)*(.24+.76*day37),env,.33+.47*f);
   // 内装の天井は奥側で2.95m、正面寄りで3.17m。上の空隙は暗く遮る。
   float head=smoothstep(-.02,.0,P.y-(z< -2.8?2.95:3.17));
   float mask=max(head,seal);
   float alpha=mix(.19+.55*f,1.,mask);
   c=mix(c,vec3(.032,.039,.041)*(.33+day37)+env*f*.24,mask);
   gl_FragColor=vec4(haze(c,P),alpha);
 }`
 const mesh=new T.Mesh(geo,mat)
 mesh.name='P37 テラスの欄間'
 mesh.renderOrder=2
 mesh.userData.group=60
 return mesh
}
function create(light,m,near,panes){
 const xyz=[],uv=[],idx=[]
 const pairs=near?fit:distant,H=near?6.418:6.48,L=near?4.871:4.855
 function vertex(x,y,z,t,v){
  xyz.push(38.89+c*x+s*z,y,171.96-s*x+c*z)
  uv.push(t,v)
  return xyz.length/3-1
 }
 function distance(i,f){
  const x=T.MathUtils.lerp(pairs[i][0],pairs[i+1][0],f)
  return near?arc(x):T.MathUtils.lerp(arc(fit[i][0]),arc(fit[i+1][0]),f)
 }
 function at(i,f,y,off=0){
  const [x0,z0]=pairs[i],[x1,z1]=pairs[i+1]
  const d=distance(i,f),x=T.MathUtils.lerp(x0,x1,f)
  const z=T.MathUtils.lerp(z0,z1,f)
  // 計測円と弦の差は最大約4cm。旧上端と開口端をずらさない。
  const sag=near?Math.hypot(x1-x0,z1-z0)**2*f*(1.-f)/(2*R):0
  const r=off-sag
  return vertex(x-Math.sin(d/R)*r,y,z+Math.cos(d/R)*r,off?d+50:d,y)
 }
 for(let i=0;i<pairs.length-1;i++){
  const bottom=i===4||i===5?L:near?.953:-.09
  let prior
  const n=near?12:1
  for(let j=0;j<=n;j++){
   const a=at(i,j/n,bottom),b=at(i,j/n,H)
   if(prior)idx.push(prior[0],a,b,prior[0],b,prior[1])
   prior=[a,b]
  }
  if(near){
   for(const y of [bottom,H]){
    let last
    for(let j=0;j<=n;j++){
     const x=T.MathUtils.lerp(fit[i][0],fit[i+1][0],j/n),z=T.MathUtils.lerp(fit[i][1],fit[i+1][1],j/n)
     const a=at(i,j/n,y),b=vertex(x,y,z,100,1)
     // ふさぎは非発光。発光面の座標を共有しない。
     uv[2*a]=100;uv[2*a+1]=1
     if(last)idx.push(last[0],a,b,last[0],b,last[1])
     last=[a,b]
    }
   }
  }
 }
 // 実写で判読できる左上の5字だけを配置。
 const steps37=near?6:2
 for(const list of maltaLetters){
  const path=new T.ShapePath()
  for(const [cmd,...p]of list){
   const a=p.map(x=>x*.0001)
   if(cmd==='M')path.moveTo(...a)
   if(cmd==='L')path.lineTo(...a)
   if(cmd==='C')path.bezierCurveTo(...a)
   if(cmd==='Q')path.quadraticCurveTo(...a)
   if(cmd==='Z')path.currentPath.closePath()
  }
  const sign=path.subPaths.reduce((s,p)=>s+T.ShapeUtils.area(p.getPoints(steps37)),0)
  for(const shape of path.toShapes(sign>0)){
   const {shape:loop,holes}=shape.extractPoints(steps37)
   const tris=T.ShapeUtils.triangulateShape(loop,holes),offset=xyz.length/3
   for(const ring of [loop,...holes])for(const q of ring){
    const x=ox+R*Math.sin(q.x/R)
    at(0,(x-fit[0][0])/(fit[1][0]-fit[0][0]),q.y,.003)
   }
   for(const t of tris)idx.push(...t.map(v=>v+offset))
  }
 }
 if(near){
  const geo=m.geometry,{array:a}=geo.index,p=geo.attributes.position.array
  for(const j of jamb)for(let l=0;l<3;l++){
   const o=3*a[j*3+l]
   idx.push(xyz.length/3);xyz.push(p[o],p[o+1],p[o+2])
   uv.push(100,j===12927||j===12928?2:1)
  }
 }
 maltaBasin(m,near,vertex,idx,points=>{
   for(const [u,y,v] of points)panes.push(38.89+c*u+s*v,y,171.96-s*u+c*v)
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeBoundingSphere()
 const mat=light.material(9,null,[1,1,1])
 // 文字だけを4深度単位手前に寄せる。遠方の同一画素で下地との順番が入れ替わるのを防ぐ。
 mat.vertexShader=mat.vertexShader.replace('gl_Position=projectionMatrix*viewMatrix*world;',
  'gl_Position=projectionMatrix*viewMatrix*world; if(uv.x>30.&&uv.x<90.) gl_Position.z-=4.768372e-7*gl_Position.w;')
 const start=mat.fragmentShader.lastIndexOf('void main(){')
 if(start<0)throw Error('マルタ館の発光材を初期化できません')
 mat.fragmentShader=mat.fragmentShader.slice(0,start)+relief+basinFinish+`
 void main(){
  vec2 screen=U;
  float aa=clamp(.54*length(fwidth(screen)),.0006,.15);
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 view=normalize(cameraPosition-P);
  float evening=max(night,smoothstep(.21,.81,after));
  float shade=clamp(abs(dot(n,view)),.0,1.);
  vec2 mdFloor=mat2(.958,-.2867,.2867,.958)*(P.xz-vec2(38.89,171.96));
  vec3 footprint37=fwidth(vec3(mdFloor,P.y));
  float mdWidth=clamp(.55*length(footprint37.xy),.0005,.093);
  if(P.y<captureFloor)discard;
  vec3 outputMd;
  if(screen.x>105.){
    outputMd=maltaSurface(screen.y,n,view,evening,footprint37);
  }else if(screen.x>90.){
    float depth=mdFloor.y;
    float opening=smoothstep(-.87,1.233,depth);
    if(screen.y>1.5){
      // 7.5秒・9秒の敷居。既設の床だけを使い、館内側の点字タイルとは重ねない。
      float x=abs(mdFloor.x+1.639);
      vec2 p=vec2(x,depth);
      float strip=1.-smoothstep(.147-mdWidth,.147+mdWidth,x);
      float bar=min(abs(depth-.15),abs(depth-1.08));
      float transverse=(1.-smoothstep(.15-mdWidth,.15+mdWidth,bar))*
                       (1.-smoothstep(.899-mdWidth,.899+mdWidth,x));
      float ribs=seamMd((fract(x/.075)-.5)*.075,.011,mdWidth)*strip;
      float grid=seamMd(.30-abs(mod(p.x,.60)-.30),.003,mdWidth)
                +seamMd(.15-abs(mod(p.y,.30)-.15),.002,mdWidth);
      vec3 stone=vec3(.69,.502,.316)*(1.-.27*grid);
      vec3 guide=vec3(.501,.574,.571)*(1.-.13*ribs*(1.-transverse));
      outputMd=mix(stone,guide,max(transverse,strip*step(.15,depth)))*
               mix(vec3(.46,.40,.33),vec3(.92-.74*evening),opening);
    }else{
      float face37=smoothstep(.978,.999,abs(dot(n.xz,vec2(-.2867,.958))))*step(1.22,depth);
      vec3 daylight=vec3(.048,.053,.067)*(.25+.73*opening);
      vec3 spill37=vec3(.048,.033,.022)*(1.-opening)*(.53+.34*evening);
      outputMd=daylight*(1.-.68*evening)+spill37;
      outputMd+=vec3(.057,.063,.072)*face37*(1.-.74*evening);
    }
  }else{
    bool letter=screen.x>30.;
    float title=maltaTitle(evening);
    if(letter&&title<.001)discard;
    vec2 st37=letter?screen-vec2(50.,0.):screen;
    vec3 colour=letter&&title>.999?vec3(1.36,1.33,1.29):gateMd(st37,aa);
    if(letter&&title<=.999)colour=mix(colour,vec3(1.36,1.33,1.29),title);
    float gain=(.81+.19*shade)*mix(.911,.989,evening);
    // 正面は発光表示。空の反射は低く、映像面の上下端だけを切る。
    float edge=min(6.418-screen.y,screen.y-.953);
    float rim=1.-.33*seamMd(edge,.012,aa);
    vec3 sheen=vec3(.052,.062,.075)*(.065+.51*pow(1.-shade,3.))*(1.-evening);
    outputMd=colour*gain*rim+sheen;
    if(screen.y<.92)outputMd=vec3(.029,.035,.049);
  }
  gl_FragColor=vec4(clamp(haze(outputMd,P),0.,16.),1.);
 }`
 const mesh=new T.Mesh(geo,mat)
 maltaDay(mesh,light)
 mesh.name='P37 マルタの曲面'
 mesh.userData.group=60
 return mesh
}
export function maltaDisplay(meshes,light,near,distant){
 if(meshes.some(m=>m.name==='P37 マルタの曲面'))return
 const src=meshes.find(m=>m.userData.group===60&&m.userData.label===(near?'3-60-0':'2-2-0'))
 if(!src||src.geometry.index.count!==(near?13315:2057)*3)return
 const panes=[]
 const mesh=create(light,src,near,panes)
 // 同じ表示プログラムを遠近で共有し、切替の最初の一枚で準備待ちになるのを防ぐ。
 const permanent=near&&distant?.find(o=>o.name===mesh.name)
 if(permanent){
  const own=mesh.material
  mesh.material=permanent.material
  // 区画を返す時は、常駐する遠景の材質を一緒に破棄しない。
  meshes.maltaDetach=()=>{mesh.material=own}
 }
 const a=src.geometry.index.array
 for(const i of (near?[...front,12776,12777,...jamb,...replaceMalta]:Array.from({length:20},(_,k)=>2006+k)))a[i*3+1]=a[i*3+2]=a[i*3]
 src.geometry.index.needsUpdate=true
 meshes.push(mesh)
 if(panes.length===24){
  const transom=maltaTransom(light,panes)
  // 館内と開いた戸のガラスは上端2.08m・順3。欄間は下端2.304m。
  // 両者が重ならない高さで順を入れ替え、高い視点では欄間を後に合成する。
  meshes.maltaTransomOrder=y=>{transom.renderOrder=y>2.2?4:2}
  meshes.push(transom)
 }
}
