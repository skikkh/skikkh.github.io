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
function create(light,m,near){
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
 if(near)for(const list of maltaLetters){
  const path=new T.ShapePath()
  for(const [cmd,...p]of list){
   const a=p.map(x=>x*.0001)
   if(cmd==='M')path.moveTo(...a)
   if(cmd==='L')path.lineTo(...a)
   if(cmd==='C')path.bezierCurveTo(...a)
   if(cmd==='Q')path.quadraticCurveTo(...a)
   if(cmd==='Z')path.currentPath.closePath()
  }
  const sign=path.subPaths.reduce((s,p)=>s+T.ShapeUtils.area(p.getPoints(6)),0)
  for(const shape of path.toShapes(sign>0)){
   const {shape:loop,holes}=shape.extractPoints(6)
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
   uv.push(100,j<12778?2:1)
  }
 }
 maltaBasin(m,near,vertex,idx)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeBoundingSphere()
 const mat=light.material(9,null,[1,1,1])
 // 近くの文字だけを4深度単位手前に寄せる。遠方の同一画素で下地との順番が入れ替わるのを防ぐ。
 mat.vertexShader=mat.vertexShader.replace('gl_Position=projectionMatrix*viewMatrix*world;',
  'gl_Position=projectionMatrix*viewMatrix*world; if(uv.x>30.&&uv.x<90.) gl_Position.z-=4.768372e-7*gl_Position.w;')
 const start=mat.fragmentShader.lastIndexOf('void main(){')
 if(start<0)throw Error('マルタ館の発光材を初期化できません')
 mat.fragmentShader=mat.fragmentShader.slice(0,start)+relief+basinFinish+`
 void main(){
  if(P.y<captureFloor)discard;
  vec2 screen=U;
  float aa=clamp(.54*length(fwidth(screen)),.0006,.15);
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 view=normalize(cameraPosition-P);
  float evening=max(night,smoothstep(.21,.81,after));
  float shade=clamp(abs(dot(n,view)),.0,1.);
  vec3 outputMd;
  if(screen.x>105.){
    outputMd=maltaSurface(screen.y,n,view,evening);
  }else if(screen.x>90.){
    float depth=dot(P.xz-vec2(38.89,171.96),vec2(-.2867,.958));
    float opening=smoothstep(-.87,1.233,depth);
    vec3 flashed=vec3(.278,.212,.179)*(.49+.5*evening)*smoothstep(.46,1.12,depth);
    outputMd=vec3(.068,.066,.078)*(.53+.47*opening)+flashed*.36;
    if(depth>1.23)outputMd+=vec3(.047,.054,.071)*(1.-evening);
    if(n.y>.7)outputMd+=vec3(.136,.118,.096)*opening;
  }else{
    bool letter=screen.x>30.;
    vec3 colour=letter?vec3(1.36,1.33,1.29):gateMd(screen,aa);
    float gain=(.81+.19*shade)*mix(.911,.989,evening);
    vec3 glass=vec3(.079,.105,.134)*(.083+.83*pow(1.-shade,3.))*(1.-evening);
    outputMd=colour*gain+glass;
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
export function maltaDisplay(meshes,light,near){
 const src=meshes.find(m=>m.userData.group===60&&m.userData.label===(near?'3-60-0':'2-2-0'))
 if(!src||src.geometry.index.count!==(near?13315:2057)*3)return
 const mesh=create(light,src,near)
 const a=src.geometry.index.array
 for(const i of (near?[...front,12776,12777,...jamb,...replaceMalta]:Array.from({length:20},(_,k)=>2006+k)))a[i*3+1]=a[i*3+2]=a[i*3]
 src.geometry.index.needsUpdate=true
 meshes.push(mesh)
}
