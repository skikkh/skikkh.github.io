// C17。棟32の屋根面19312・19313の中心を原点にする。大屋根リング側が −z。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {levels,spots} from './india-light.js'
import {indiaFront} from './india-front.js'

const X=-161.69934845,Z=-216.758606,cos=.8825245,sin=.47026643
const decodeLevels=()=>levels.map(([tick,code])=>{
 const light=Float32Array.from(code.match(/../g),v=>(parseInt(v,16)/255)**2)
 return [tick*.01,light]
})

// 屋根内側の立ち上がりに一般外壁用の色変化が入らないようにする。
function innerRim(mesh){
 const m=mesh.material
 const key='fixtures=facadeLight(P,n,view,base,sampleGrit);'
 if(!m.fragmentShader.includes(key))throw Error('インド館の外壁照明の入力を確認')
 m.fragmentShader=m.fragmentShader.replace(key,`${key}
  vec2 offsetC17=P.xz-vec2(-161.69934845,-216.758606);
  vec2 axisC17=vec2(dot(offsetC17,vec2(.8825245,-.47026643)),dot(offsetC17,vec2(.47026643,.8825245)));
  vec2 dirC17=vec2(dot(view.xz,vec2(.8825245,-.47026643)),dot(view.xz,vec2(.47026643,.8825245)));
  bool edgeC17=abs(axisC17.x-.025)<10.418&&abs(axisC17.y)<21.744&&P.y>7.35;
  bool backC17=(abs(axisC17.x)>10.34&&axisC17.x*dirC17.x<0.)||
     (abs(axisC17.y)>21.7&&axisC17.y*dirC17.y<0.);
  if(P.y<9.16&&abs(axisC17.x)<12.5&&abs(axisC17.y)<23.05&&
     (edgeC17||(P.y>6.9&&backC17)))fixtures=vec3(.0);
 `)
 m.needsUpdate=true
}

export function indiaRoof(scene,light){
 const group=new T.Group()
 group.position.set(X,0,Z)
 group.rotation.y=Math.atan2(sin,cos)
 group.name='C17 屋上'
 group.visible=false
 scene.add(group)
 indiaFront(group,light)
 const metal=light.material(10,null,[1,1,1])
 const put=batch(group,metal)
 // 点群の横断方向の部材と、消灯場面でも見える外周の枠。
 const y=8.8,near=-19.20,far=16.80
 // 17339〜17344の両側の傾いた面に合わせて横材の端も斜めにする。
 // 横材は斜めの両端を保ち、長辺の稜線に3mmの面取り。元の縦横寸法は維持。
 const section=new T.Shape()
 const dy=.003/.205,dz=.003/.159
 section.moveTo(-.5+dz,-.5)
 for(const [z,h] of [[.5-dz,-.5],[.5,-.5+dy],[.5,.5-dy],[.5-dz,.5],[-.5+dz,.5],[-.5,.5-dy],[-.5,-.5+dy]])section.lineTo(z,h)
 section.closePath()
 const beam=new T.ExtrudeGeometry(section,{depth:1,bevelEnabled:false})
 beam.translate(0,0,-.5);beam.rotateY(Math.PI/2)
 const corners=beam.getAttribute('position')
 for(let j=0;j<corners.count;j++){
  const h=y-.135+corners.getY(j)*.205
  corners.setX(j,corners.getX(j)<0?-7.54112-.257814*h:7.59198+.257693*h)
 }
 beam.computeVertexNormals()
 const cross=batch(group,metal,beam)
 for(const z of [near,0,18.60])cross(0,y-.135,z,1,.205,.159,0x414147)
 cross.add().name='横材'
 for(const x of [-8.064,8.064])put(x,y-.021,-.3,.128,.119,37.96,0x252733)
 put(0,y-.022,near-.05,16,.111,.10,0x343544)
 put(0,y-.022,far+.05,16,.111,.10,0x343544)
 put.add().name='屋上枠'
 const screen=light.material(9,null,[.091,.094,.121])
 screen.side=T.DoubleSide
 screen.forceSinglePass=true
 screen.transparent=true
 // 奥行きも書く。書かないと、仕上げの陰影が真下のトラスの形を拾い、表示面にぼやけた黒い帯が出る。
 screen.depthWrite=true
 const centres=Array.from({length:6},()=>new T.Vector4(0,0,1,1))
 const strength=Array.from({length:6},()=>new T.Vector3())
 screen.uniforms.focusC17={value:centres}
 screen.uniforms.colourC17={value:strength}
 const entry='void main(){'
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(!screen.vertexShader.includes(entry)||!screen.fragmentShader.includes(end))throw Error('インド館の表示面を確認')
 screen.vertexShader='attribute vec3 irradiance; varying vec3 roofLight;\n'+screen.vertexShader.replace(entry,entry+'roofLight=irradiance;')
 screen.fragmentShader='uniform vec4 focusC17[6]; uniform vec3 colourC17[6]; varying vec3 roofLight;\n'+screen.fragmentShader.replace(end,`
  // 実物の型番P55の間隔。遠方は画素の投影幅で均して縞を抑える。
  vec2 pitch=U*vec2(16.,36.)/.055;
  vec2 coverage=fwidth(pitch);
  float closeUp=1.-smoothstep(.115,.419,max(coverage.x,coverage.y));
  float line=1.-smoothstep(.19,.455,coverage.x);
  // 日中の屋上。元は真っ黒だった。夜と下から見た面は変えない。
  float dayC17=gl_FrontFacing?(1.-night)*(1.-after):0.;
  vec2 deckC17=abs(fract(vec2(U.x*2.,U.y*36./.9))-.5)*vec2(8.,.9),deckPx=max(fwidth(U)*vec2(16.,36.),vec2(.0005));
  float seamC17=mix(1.-smoothstep(.03,.03+deckPx.y,.45-deckC17.y),.07,smoothstep(.2,.7,deckPx.y));
  float ridgeC17=(1.-smoothstep(.10,.10+deckPx.x,abs(U.x-.5)*16.))*min(1.,.2/deckPx.x);
  // 細い表示板が並ぶ面なので、真上からは下の白い屋根が透けて淡く、リングの上のような浅い角度では板が重なって濃い灰色に見える（空中写真と、協会の360度実写RU-out21、RU-out22）。
  float slantC17=mix(.62,1.,smoothstep(.12,.85,abs(normalize(cameraPosition-P).y)));
  result*=1.+dayC17*slantC17*vec3(4.60,5.15,4.45)*(1.-.13*seamC17+.20*ridgeC17);
  vec3 estimate=roofLight;
  for(int j=0;j<6;j++){
   vec4 spot=focusC17[j];
   vec2 d=(U*vec2(16.,36.)-spot.xy)/spot.zw;
   vec3 cell=mix(roofLight,colourC17[j],exp(-2.*dot(d,d)));
   estimate=max(estimate,cell);
  }
  vec2 node=abs(fract(pitch)-.5);
  float disk=length(node);
  // 細い配線と素子の輪郭を投影幅で積分し、斜視の明滅を抑える。
  float aaC17=min(.12,.5*max(coverage.x,coverage.y));
  float diode=1.-smoothstep(.12-aaC17,.29+aaC17,disk);
  float wire=1.-smoothstep(.032-aaC17,.078+aaC17,min(node.x,node.y));
  float housing=1.-smoothstep(.25-aaC17,.31+aaC17,disk);
  float frameC17=max(housing,wire);
  result=mix(result,result*(.57+.26*wire+.94*housing),closeUp);
  float mesh=1.-line*.48*cos(6.2831853*pitch.x);
  float grid=mix(mesh,.18+5.3*diode,closeUp);
  // 合成側の入出力は表示用の色。領域の線形光量を戻してから白のピークを抑える。
  vec3 irradiated=gl_FrontFacing?sqrt(max(estimate,vec3(0.)))*grid*night:vec3(0.);
  float peakC17=max(irradiated.r,max(irradiated.g,irradiated.b));
  result+=irradiated*(.935/(1.+.122*peakC17*peakC17));
  ${end}
  gl_FragColor.a=mix(1.,frameC17,closeUp);
  `)
 // 4×6領域の色はそれぞれ中央の頂点に与える。境界で外へにじまないよう最外列を複製。
 const geo=new T.PlaneGeometry(16,36,5,7)
 const pos=geo.getAttribute('position'),uv=geo.getAttribute('uv')
 const cells=[],data=new T.BufferAttribute(new Float32Array(pos.count*3),3)
 for(let i=0;i<pos.count;i++){
  const col=i%6,row=Math.floor(i/6)
  const u=col===0?0:col===5?1:(col-.5)/4
  const v=row===0?0:row===7?1:(row-.5)/6
  pos.setXYZ(i,(.5-u)*16,y,far-v*36)
  uv.setXY(i,u,v)
  cells.push((Math.max(0,Math.min(5,row-1))*4+Math.max(0,Math.min(3,col-1)))*3)
 }
 geo.computeVertexNormals()
 geo.setAttribute('irradiance',data)
 const panel=new T.Mesh(geo,screen)
 panel.name='屋上のメッシュ表示面'
 group.add(panel)
 group.updateMatrixWorld(true)
 // 近い領域間だけ対応付ける。十分に離れた明部を横切る軌跡は作らない。
 let values,matches
 const pairSpots=()=>spots.map((frame,i)=>{
  const next=spots[i+1]||[]
  const pairs=[]
  for(const [j,a] of frame.entries())for(const [k,b] of next.entries()){
   const d=Math.hypot(a[0]-b[0],a[1]-b[1])
   const c=Math.hypot(a[4]-b[4],a[5]-b[5],a[6]-b[6])
   if(d<530&&c<100)pairs.push([d+3*c,j,k])
  }
  const used=new Set(),to=[]
  for(const [,j,k] of pairs.sort((a,b)=>a[0]-b[0])){
   if(to[j]||used.has(k))continue
   to[j]=next[k];used.add(k)
  }
  return to
 })
 const hold=new Set([2,3,5,9,10,13,15,16,21,22,23])
 const projection=new T.Matrix4(),frustum=new T.Frustum()
 let start,last=-1,previous=-1
 function update(camera,seconds){
  if(!group.visible)return
  const eye=camera.position
  const visible=eye.y>y&&light.uniforms.night.value>.5
  if(!visible)return
  if(start===undefined||seconds<start){
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(!frustum.intersectsObject(panel))return
   // 初回に屋上が夜の視野に入った時点でだけ、全標本と対応を一度展開する。
   values??=decodeLevels()
   matches??=pairSpots()
   start=seconds
  }
  const elapsed=Math.min(values.at(-1)[0],Math.max(0,seconds-start))
  if(last===elapsed)return
  last=elapsed
  // 収録された同一場面内のみ補間し、カットや暗転をまたぐ区間と末尾は保持する。
  let i=0
  while(i+1<values.length&&values[i+1][0]<=elapsed+.00001)i++
  const [at,a]=values[i],[bt,b]=values[i+1]||values[i]
  const cut=hold.has(i)
  const f=cut||at===bt?0:Math.max(0,(elapsed-at)/(bt-at))
  if(previous===i&&cut)return
  previous=i
  for(let j=0;j<6;j++){
   const source=spots[i][j]
   if(!source){strength[j].setScalar(0);continue}
   const target=matches[i][j]||source
   const step=k=>source[k]+f*(target[k]-source[k])
   centres[j].set(step(0)*.01,step(1)*.01,step(2)*.01,step(3)*.01)
   strength[j].set((step(4)/255)**2,(step(5)/255)**2,(step(6)/255)**2)
  }
  for(let j=0;j<cells.length;j++){
   const k=cells[j]
   for(let c=0;c<3;c++)data.array[3*j+c]=a[k+c]*(1-f)+b[k+c]*f
  }
  data.needsUpdate=true
 }
 function split(meshes){
  const mesh=meshes.find(m=>m.userData.label==='3-32-0')
  if(mesh?.geometry.index.count!==19670*3)throw Error('インド館の屋根を再計測')
  innerRim(mesh)
  group.visible=true
 }
 return {group,split,update}
}
