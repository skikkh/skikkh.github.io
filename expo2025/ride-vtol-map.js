import * as T from './lib/three.module.min.js'
import {coast,islandEnds} from './yume-coast.js'

// 会場本体と同じ正射の敷設範囲。写真の外側は北端と東埠頭の実際の面分割を写す。
// 画面は北を上に固定し、赤い機首と白い外縁だけを進行方向へ回転する。
const area=[-1312,-1536,3584,2560]
function margin(){
  const c=document.createElement('canvas')
  c.width=1792;c.height=1280
  const x=c.getContext('2d')
  x.setTransform(.5,0,0,.5,-area[0]/2,-area[1]/2)
  x.fillStyle='#21485d'
  x.fillRect(...area)
  function shape(poly){
    x.beginPath()
    for(const p of poly)x.lineTo(...p)
    x.closePath()
  }
  x.globalCompositeOperation='destination-out'
  shape(coast);x.fill()
  x.globalCompositeOperation='source-over'
  x.lineJoin='round';x.lineWidth=2
  islandEnds(null,null,(poly,col)=>{
    shape(poly)
    x.fillStyle=x.strokeStyle='#'+col.toString(16).padStart(6,'0')
    x.fill();x.stroke()
  })
  shape(coast);x.strokeStyle='#c6d6c5';x.lineWidth=2.5;x.stroke()
  x.beginPath();x.moveTo(-369.94,-1231.1);x.lineTo(-352.96,-1319.14);x.lineTo(236.94,-1207.04);x.stroke()
  const t=new T.CanvasTexture(c)
  t.flipY=false
  return t
}
const vertexShader=`
varying vec2 planeUV;
void main(){
  planeUV=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader=`
uniform sampler2D island;
uniform sampler2D edge;
uniform sampler2D symbols;
uniform vec4 extent;
uniform vec2 marker;
uniform vec2 heading;
uniform float night;
varying vec2 planeUV;
float arrow(vec2 p,float a){
  return 1.-smoothstep(-.015,.028,max(abs(p.x)+p.y*.406-.41-a,-p.y-abs(p.x)*.52-.29-a));
}
void main(){
  vec2 screenUV=vec2(planeUV.x,1.-planeUV.y);
  vec2 p=extent.xy+(screenUV-.5)*extent.zw;
  vec2 uv=vec2((p.x+1923.77)/3437.86,(p.y+1033.64)/1848.9);
  vec3 aerial=texture2D(island,clamp(uv,0.,1.)).rgb;
  vec4 border=texture2D(edge,(p-vec2(-1312.,-1536.))/vec2(3584.,2560.));
  vec4 labels=texture2D(symbols,screenUV);
  vec3 base=mix(aerial,border.rgb,border.a);
  base=clamp((base-.35)*1.15+.355,0.,1.);
  base=mix(base,labels.rgb,labels.a);
  vec2 diff=(p-marker)/extent.w;
  vec2 q=vec2(dot(diff,vec2(-heading.y,heading.x)),dot(diff,heading));
  q*=24.;
  vec3 outColor=mix(base,vec3(.035,.092,.13),arrow(q,.186));
  outColor=mix(outColor,vec3(.99,.994,1.),arrow(q,.115));
  outColor=mix(outColor,vec3(1.,.16,.024),arrow(q,0.));
  gl_FragColor=vec4(outColor*(1.-.23*night),1.);
}`

// 返却モデルの計器面を基準に、画面の中心と二軸を取得する。
function panel(model,id){
  const p=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3()
  if(id==='sd05'){
    // sd05-cabin.js 計器盤のガラス。消灯時の形状はそのまま、仮想飛行の面のみ0.6mm前に置く。
    const face=model.group.getObjectByName('室内_消えた画面')
    if(!face)throw Error('SD-05の計器面が見つかりません')
    up.set(.09,.3365,0).normalize();right.set(0,0,1)
    p.set(1.127,1.218,-.0035).addScaledVector(up,.2395)
    p.addScaledVector(new T.Vector3().crossVectors(right,up),.0128)
    p.applyMatrix4(face.matrixWorld)
    right.multiplyScalar(.312);up.multiplyScalar(.165)
  }else{
    const joby=id==='joby',panel=model.group.getObjectByName(joby?'画面_左':'画面')
    if(!panel||panel.geometry.attributes.position.count!==4)throw Error('機体の計器面が見つかりません')
    const at=i=>new T.Vector3().fromBufferAttribute(panel.geometry.attributes.position,i).applyMatrix4(panel.matrixWorld)
    const origin=at(0)
    right.copy(at(1)).sub(origin);up.copy(origin).sub(at(2))
    p.copy(origin).addScaledVector(right,joby?1110/1440:.5).addScaledVector(up,-.5)
    p.addScaledVector(new T.Vector3().crossVectors(right,up).normalize(),.00045)
    // Joby の左ディスプレイのうち右側660×660が地図。姿勢計やタッチパネルは既設を維持。
    if(joby){right.multiplyScalar(660/1440);up.multiplyScalar(660/900)}
  }
  return {p,right,up}
}
export function instrumentMap(world,model,id){
  model.group.updateMatrixWorld(true)
  const {p,right,up}=panel(model,id)
  const width=right.length(),height=up.length(),ratio=width/height
  const face=new T.Vector3().crossVectors(right,up).normalize()
  const sheet=new T.PlaneGeometry(width,height)
  sheet.applyMatrix4(new T.Matrix4().makeBasis(right.normalize(),up.normalize(),face).setPosition(p))
  const edge=margin(),mark=document.createElement('canvas')
  mark.width=Math.round(512*ratio);mark.height=512
  const symbols=new T.CanvasTexture(mark)
  symbols.flipY=false
  const u={island:world.light.uniforms.island,edge:{value:edge},symbols:{value:symbols},night:world.light.uniforms.night,
    marker:{value:new T.Vector2()},heading:{value:new T.Vector2()},extent:{value:new T.Vector4()}}
  const mat=new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const plate=new T.Mesh(sheet,mat)
  plate.name='仮想飛行　夢洲の正射と現在位置'
  model.group.add(plate)
  plate.visible=id!=='sd05'
  let zoom
  function setZoom(local){
    if(zoom===local)return
    zoom=local
    const w=local?ratio*1060:Math.max(3380,ratio*2430),h=w/ratio
    const scale=local?200:500
    u.extent.value.set(474,-260,w,h)
    const c=mark.getContext('2d')
    c.clearRect(0,0,mark.width,512)
    c.textAlign='center';c.textBaseline='middle';c.font='bold 24px Arial,sans-serif'
    c.fillStyle='rgba(6,20,36,.85)';c.beginPath();c.arc(mark.width-37,38,30,0,Math.PI*2);c.fill()
    c.fillStyle='white';c.fillText('N',mark.width-37,48)
    c.beginPath();c.moveTo(mark.width-37,12);c.lineTo(mark.width-29,32);c.lineTo(mark.width-37,29);c.lineTo(mark.width-45,32);c.fill()
    const l=scale*mark.width/w
    c.fillStyle='rgba(6,20,36,.8)';c.fillRect(23,436,l+23,51)
    c.fillStyle='white';c.fillText(scale+' m',34+l*.5,455)
    c.fillRect(34,475,l,3);c.fillRect(34,467,3,10);c.fillRect(31+l,467,3,10)
    symbols.needsUpdate=true
  }
  setZoom(false)
  function update({x,z,yaw,virtual}){
    plate.visible=id!=='sd05'||!!virtual
    u.marker.value.set(x,z)
    u.heading.value.set(Math.sin(yaw),-Math.cos(yaw))
    const a=u.extent.value
    if(zoom){
      a.x=x-Math.max(-a.z*.245,Math.min(a.z*.245,x))
      a.y=z-Math.max(-a.w*.27,Math.min(a.w*.27,z))
    }
  }
  // 計器面を正対して見る。カメラも機体と同じ軸で変換する。
  const eye=p.clone().addScaledVector(face,.31)
  return {update,setZoom,view:{eye:eye.toArray(),target:p.toArray(),angle:aspect=>Math.atan(Math.max(height,width/aspect)*(aspect>1.2?.67:.539)/.31)*360/Math.PI},
    dispose(){
      plate.removeFromParent()
      sheet.dispose();mat.dispose();edge.dispose();symbols.dispose()
      edge.image.width=edge.image.height=mark.width=mark.height=1
    }}
}
