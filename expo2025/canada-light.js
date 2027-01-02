// P19。既存の立体文字の正面輪郭を再利用し、重なっていたA・Dの内側を抜く。
import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
const letters=[[[[-2.9961,1.2147],[-2.9851,1.308],[-2.9684,1.3996],[-2.9297,1.4863],[-2.8798,1.5641],[-2.8133,1.6291],[-2.7358,1.6764],[-2.6416,1.7027],[-2.5475,1.7147],[-2.442,1.7051],[-2.3368,1.6805],[-2.2426,1.6298],[-2.165,1.5553],[-2.1152,1.4613],[-2.0986,1.3557],[-2.3093,1.3557],[-2.3204,1.3926],[-2.3368,1.4269],[-2.3702,1.4587],[-2.4146,1.4825],[-2.4755,1.4973],[-2.5418,1.5034],[-2.5971,1.4965],[-2.6472,1.482],[-2.6857,1.4603],[-2.7189,1.4281],[-2.7466,1.3865],[-2.7632,1.3364],[-2.7798,1.2747],[-2.7854,1.2147],[-2.7798,1.1546],[-2.7632,1.0929],[-2.7466,1.0428],[-2.7189,1.0012],[-2.6857,0.969],[-2.6469,0.9473],[-2.5971,0.9328],[-2.5418,0.9259],[-2.4755,0.932],[-2.4146,0.9468],[-2.368,0.9716],[-2.337,1.0024],[-2.3204,1.0368],[-2.3038,1.1156],[-2.0875,1.1156],[-2.1152,0.9681],[-2.165,0.874],[-2.2426,0.7996],[-2.3368,0.7488],[-2.4808,0.7147],[-2.5973,0.7147],[-2.7358,0.753],[-2.8133,0.8002],[-2.8798,0.8652],[-2.9297,0.943],[-2.9684,1.0297],[-2.9848,1.1213]]],[[[-2.0379,0.7147],[-1.6724,1.7147],[-1.4395,1.7147],[-1.0739,0.7147],[-1.3013,0.7147],[-1.3733,0.9214],[-1.7386,0.9214],[-1.8161,0.7147]],[[-1.6613,1.1314],[-1.5561,1.4166],[-1.5558,1.4166],[-1.4505,1.1314]]],[[[-0.9634,0.7147],[-0.9634,1.7147],[-0.7527,1.7147],[-0.3375,1.0934],[-0.3375,1.7147],[-0.1213,1.7147],[-0.1213,0.7147],[-0.3375,0.7147],[-0.7527,1.3361],[-0.7527,0.7147]]],[[[-0.044,0.7147],[0.3216,1.7147],[0.5545,1.7147],[0.92,0.7147],[0.6982,0.7147],[0.6207,0.9214],[0.2554,0.9214],[0.1778,0.7147]],[[0.3326,1.1314],[0.4379,1.4166],[0.4381,1.4166],[0.5434,1.1314]]],[[[1.0084,0.7147],[1.0084,1.7147],[1.4019,1.7147],[1.5293,1.6976],[1.6511,1.6477],[1.7564,1.5682],[1.8339,1.4646],[1.8893,1.344],[1.9004,1.2147],[1.8893,1.0852],[1.8339,0.9646],[1.7564,0.8611],[1.6511,0.7816],[1.5293,0.7317],[1.4019,0.7147]],[[1.241,0.9247],[1.241,1.5047],[1.3853,1.5047],[1.4739,1.493],[1.5456,1.4642],[1.6068,1.4185],[1.6508,1.3587],[1.6788,1.2892],[1.6899,1.2147],[1.6788,1.1401],[1.6511,1.0705],[1.6068,1.0109],[1.5459,0.9651],[1.4739,0.9363],[1.3853,0.9247]]],[[[1.9776,0.7147],[2.3432,1.7147],[2.5761,1.7147],[2.9417,0.7147],[2.7198,0.7147],[2.6423,0.9214],[2.277,0.9214],[2.2819,0.9248],[2.2766,0.9211],[2.1995,0.7147]],[[2.3543,1.1314],[2.4595,1.4166],[2.4598,1.4166],[2.565,1.1314]]]]
export function canadaName(ring,light){
 const src=ring.find(m=>m.userData.group===206)
 if(!src||src.geometry.index.count!==10714*3)return
 const g=src.geometry,p=g.attributes.position,a=g.index.array
 const old=[]
 for(let i=0;i<504;i++){
  if(i===94||i===95||i>=116&&i<=137)continue
  for(let k=3*i;k<3*i+3;k++){
   const j=a[k]
   if(p.getX(j)<244.8||p.getX(j)>248.86||p.getY(j)<.71||p.getY(j)>1.72||p.getZ(j)<145.13||p.getZ(j)>149.77)return
  }
  old.push(i*3)
 }
 const contours=letters.map(([l,...holes])=>{
  const points=r=>r.map(([x,y])=>new T.Vector2(x,y))
  const shape=new T.Shape(points(l))
  shape.holes=holes.map(r=>new T.Path(points(r)))
  return shape
 })
 const geo=new T.ExtrudeGeometry(contours,{depth:.186,bevelEnabled:true,bevelSize:.0025,bevelThickness:.003,bevelSegments:2})
 geo.translate(0,0,.003)
 geo.clearGroups()
 const uv=geo.attributes.uv,n=geo.attributes.normal
 for(let i=0;i<uv.count;i++)uv.setXY(i,n.getZ(i)>.999?1:0,geo.attributes.position.getZ(i)/.192)
 const mat=light.material(9)
 const shader=mat.fragmentShader
 mat.fragmentShader=shader.slice(0,shader.lastIndexOf('void main(){'))+`
 void main(){
   if(P.y<captureFloor)discard;
   vec3 v=normalize(cameraPosition-P);
   vec3 n=normalize(cross(dFdx(P),dFdy(P)));
   float on=max(night,smoothstep(.15,.8,after));
   vec2 p=vec2(dot(P.xz,vec2(.652725,-.757595))-49.436,P.y-.715)*27.;
   float w=clamp(length(fwidth(p))*.44,.02,1.);
   float dotLight=1.-smoothstep(.36-w,.36+w,length(fract(p)-.5));
   float flux=mix(.28+1.02*dotLight,.70,smoothstep(.16,.67,w));
   vec3 edge=vec3(.50,.045,.062)*(.46+.52*max(0.,dot(n,sun))-.21*on);
   // 文字の表面に近い小口だけに暖色の反射。背面は発光しない。
   edge+=vec3(.21,.123,.044)*on*pow(clamp(U.y,0.,1.),4.)*(1.-abs(dot(n,v)));
   // 明るい面と小口の境の細い見切り。発光面を側面に広げない。
   float lip19=smoothstep(.984,.995,U.y)*(1.-U.x);
   edge+=lip19*vec3(.16,.035,.04)*(.63+.37*max(0.,dot(n,sun)));
   // 昼は濃い赤の板に、消えた白い電球が並ぶ（歩行動画 LGA2JUZCGQ4 の20〜26秒）。電球の下に薄い影。
   float bulb19=mix(dotLight,.41,smoothstep(.16,.67,w));
   vec3 unlit=mix(vec3(.60,.036,.056),vec3(.97,.87,.83),bulb19)*(.70+.40*max(0.,dot(n,sun)));
   vec3 front=mix(unlit*(.86+.18*abs(dot(v,n))),vec3(1.48,1.23,.84)*flux,on);
   gl_FragColor=vec4(haze(mix(edge,front,U.x),P),1.);
 }`
 const name=new T.Mesh(geo,mat)
 name.position.set(246.85236,0,147.42793)
 name.rotation.y=Math.atan2(.757595,.652725)
 name.translateZ(-.096)
 name.name='P19 CANADA'
 for(const j of old)a[j+1]=a[j+2]=a[j]
 g.index.needsUpdate=true
 ring.push(name)
}
// 正面の上端4辺。端点は屋根面と立面の共有頂点。
export function canadaLight(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-56-0')
 if(!src||src.geometry.index.count!==46929*3)return
 const lines=[[46648,1,2],[46495,0,2],[46835,0,2],[46643,0,2]]
 const g=src.geometry,a=g.index.array,p=g.attributes.position,v=[],ix=[]
 for(const [face,i,j]of lines){
  const u=new T.Vector3().fromBufferAttribute(p,a[face*3+i]),w=new T.Vector3().fromBufferAttribute(p,a[face*3+j])
  if(u.y<6.5||w.y<6.5||u.z<129||w.z<129)return
  const d=w.clone().sub(u),L=d.length()
  const b=new T.BoxGeometry(L,.07,.07)
  b.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),d.normalize()))
  b.translate((u.x+w.x)/2,(u.y+w.y)/2,(u.z+w.z)/2)
  const offset=v.length/3
  for(const k of b.index.array)ix.push(offset+k)
  v.push(...b.attributes.position.array)
  b.dispose()
 }
 const e=new T.BufferGeometry()
 e.setAttribute('position',new T.Float32BufferAttribute(v,3));e.setIndex(ix)
 const mesh=new T.Mesh(e,incandescent(light,[.911,.972,1.],2.35,.8))
 mesh.name='P19 折板上端';mesh.userData.group=56
 meshes.push(mesh)
}
