import * as T from './lib/three.module.min.js'
import {cabin,skin} from './ride-vtol-cabin.js'
import {detail} from './ride-vtol-detail.js'
import {rotors,spinGroup} from './ride-vtol-rotors.js'

const tau=2*Math.PI
// 機体の曲面に沿った印刷。実写の画素は使わない。
function prints(){
  const sheet=document.createElement('canvas')
  sheet.width=2048;sheet.height=1024
  const ctx=sheet.getContext('2d')
  ctx.scale(2,2)
  // 7/31 左側面、8/18 左後方。機体に合わせた手描きの色面で、版下とは異なる。
  const mark=(c,x,y,r)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
  const curve=(c,p,...points)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(...p)
    for(const v of points)ctx.bezierCurveTo(...v)
    ctx.fill()
  }
  const navy='#152763',red='#cb0030',cobalt='#033fb6'
  ctx.fillStyle=navy
  ctx.font='700 83px Arial,sans-serif'
  ctx.fillText('SKYDRIVE',158,108,458)
  curve(navy,[32,83],[22,10,121,4,144,55],[114,24,47,12,32,83])
  curve(navy,[143,66],[165,153,51,151,31,101],[53,136,135,143,143,66])
  curve(navy,[54,124],[89,98,67,51,114,32],[83,61,101,103,54,124])
  curve(navy,[55,87],[47,60,72,47,92,53],[66,55,52,78,55,87])
  curve(navy,[122,69],[133,91,110,108,87,102],[110,99,122,86,122,69])
  ctx.fillStyle='#fff'
  ctx.font='700 91px Arial,sans-serif'
  ctx.fillText('JX0187',12,245,391)
  // 既存の convenience-seven.js の myaku（歩行形、5つの視線と白いハイライト）と
  // service-info-east.js の cutout の色面を、JX0187 の左扉に印刷された姿勢に合わせる。
  // 写真で比較したのは 7/31 左真横と8/18 左後方。顔の左右、上げた足、尾を別の輪郭にする。
  ctx.save();ctx.translate(811,218)
  const sky='#0756bd',shadow='#0c3097',deepRed='#980023',cream='#fffcf5'
  curve(shadow,[-38,54],[-75,76,-102,60,-116,66],[-130,50,-144,62,-142,76],[-143,101,-125,89,-112,90],[-69,96,-56,88,-29,76])
  curve(cobalt,[-41,62],[-69,79,-101,65,-118,70],[-135,55,-145,74,-134,83],[-110,86,-68,98,-40,75])
  curve(shadow,[19,73],[37,108,62,94,83,113],[99,122,100,108,111,112],[137,119,137,91,118,90],[109,78,102,88,91,88],[63,81,44,62,24,55])
  curve(cobalt,[28,75],[66,108,79,90,98,105],[116,104,127,113,126,99],[129,88,111,93,110,87],[85,89,49,69,25,59])
  mark(deepRed,-83,155,23);mark(red,-83,152,19)
  curve(shadow,[-34,156],[-68,156,-95,192,-118,180],[-140,185,-143,207,-127,212],[-115,216,-107,208,-95,208],[-75,214,-47,212,-30,188])
  curve(cobalt,[-44,158],[-76,167,-82,187,-102,187],[-130,168,-145,205,-125,210],[-118,214,-108,202,-98,204],[-76,210,-63,209,-51,198])
  curve(shadow,[-53,180],[-56,204,-43,212,-53,229],[-62,240,-48,251,-28,252],[-3,255,4,245,-4,234],[-8,224,-8,207,-4,202],[-4,189,-28,182,-53,180])
  curve(cobalt,[-43,173],[-46,195,-36,211,-46,229],[-56,247,-35,248,-19,248],[2,249,-5,233,-10,232],[-15,213,-2,188,-17,176])
  curve(shadow,[7,58],[-51,82,-76,144,-72,184],[-67,207,-25,210,-1,193],[22,172,18,135,32,102],[44,68,23,59,7,58])
  curve(cobalt,[0,60],[-55,102,-55,120,-69,167],[-80,207,-23,204,-7,190],[16,175,9,139,27,110],[37,86,20,60,0,60])
  curve(sky,[-49,133],[-32,119,-30,110,-11,106],[-29,118,-38,128,-49,133])
  mark(deepRed,0,0,99)
  const spots=[[38,-94,24],[-16,-77,30],[-58,-63,32],[-88,-32,30],[-99,7,28],[-86,46,29],[-47,79,34],[-4,78,26],[33,82,29],[70,64,26],[99,32,34],[96,-17,29],[71,-53,31]]
  for(const [x,y,r] of spots)mark(deepRed,x,y+3,r)
  for(const [x,y,r] of spots)mark(red,x,y,r-1)
  curve(cobalt,[-76,-32],[-58,-51,-46,-49,-22,-42],[-4,-36,14,-57,31,-44],[60,-37,72,-22,66,-8],[54,8,65,19,46,26],[23,32,20,51,7,52],[-15,55,-20,39,-39,34],[-69,26,-60,9,-65,-4],[-78,-11,-85,-23,-76,-32])
  curve(sky,[-56,-31],[-38,-46,-26,-22,3,-31],[29,-44,44,-29,54,-18],[27,-30,-20,-12,-56,-31])
  curve(cream,[-20,-17],[1,-8,18,-6,40,-10],[23,16,12,27,1,26],[-14,24,-18,8,-20,-17])
  for(const [x,y,r,dx,dy] of [[36,-92,13,-2,0],[-19,-66,15,2,2],[-97,8,12,3,1],[-46,78,19,3,3],[99,31,16,2,1]]){
    mark(cream,x,y,r);mark('#154385',x+dx,y+dy,.515*r)
    mark('#fbfcff',x+dx-.17*r,y+dy-.183*r,.126*r)
  }
  ctx.restore()
  ctx.fillStyle='#172036';ctx.font='600 44px Arial,sans-serif'
  ctx.fillText('©Expo 2025',7,315,278)
  for(const [x,y,r] of spots)mark(red,469+x*.63,362+y*.71,r*.65)
  for(const [x,y] of [[31,-92],[-20,-62],[-95,11],[-46,79],[99,37]]){
    mark('#fff',469+x*.63,362+y*.71,8)
    mark(navy,470+x*.63,362+y*.71,3.7)
  }
  ctx.font='bold 26px Arial,sans-serif';ctx.fillStyle='#283053'
  ctx.fillText('EXPO',431,473);ctx.fillText('2025',439,501)
  // 模型の案内画面。トラベル Watch 27〜30秒。地図は配布せず、表示域を色と曲線で描く。
  function poly(c,p,...q){
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(...p)
    for(const v of q)ctx.lineTo(...v)
    ctx.fill()
  }
  poly('#a6d9ed',[0,328],[369,328],[369,512],[0,512])
  for(const [x,y,w,h] of [[15,395,70,46],[58,358,84,29],[125,389,38,28],[106,423,33,31],[80,453,71,23],[227,416,42,70],[259,378,91,42],[277,430,81,72],[316,337,50,32]]){
    poly('#cadfdb',[x,y+h*.42],[x+w*.7,y],[x+w,y+h*.53],[x+w*.29,y+h])
    for(let k=1;k<=4;k++){
      const v=y+5+k*h/7
      ctx.strokeStyle='#e8eee8';ctx.lineWidth=1
      ctx.beginPath();ctx.moveTo(x+.3*w,v);ctx.lineTo(x+.75*w,v-h*.15);ctx.stroke()
    }
  }
  curve('#368fd5',[185,486],[178,416,228,404,294,357],[250,397,183,407,193,486])
  mark('#2460b4',190,484,5)
  mark('#2378bf',296,353,6);mark('#ebf9ff',296,353,3)
  poly('#207abd',[291,357],[301,357],[296,363])
  poly('#247fc2',[123,328],[248,328],[231,352],[141,352])
  ctx.fillStyle='#f4fcff';ctx.font='bold 11px Arial,sans-serif';ctx.fillText('STATION PORT',147,341,83)
  ctx.font='bold 7px Arial,sans-serif';ctx.fillText('ETA  – –',175,349,37)
  poly('#162331',[140,512],[154,497],[217,497],[231,512])
  ctx.fillStyle='#eefbff';ctx.font='bold 10px Arial,sans-serif';ctx.fillText('SKYDRIVE',160,508,54)
  poly('#f4f9fa',[13,340],[37,340],[37,423],[13,423])
  poly('#3882bd',[13,342],[37,342],[37,368],[13,368])
  poly('#e6eeef',[306,399],[365,399],[365,480],[306,480])
  poly('#3988bc',[306,402],[319,402],[319,421],[306,421])
  for(const y of [431,453])poly('#afbbc0',[308,y],[364,y],[364,y+1],[308,y+1])
  // 模型座面の背の上部の小さいロゴ。
  ctx.fillStyle=navy;ctx.font='bold 32px Arial,sans-serif';ctx.fillText('SKYDRIVE',346,220,179)
  const map=new T.CanvasTexture(sheet)
  map.anisotropy=4
  return map
}
function decal(mat,side,door){
  const xyz=[],uv=[],index=[]
  function panel(a,b,y0,y1,u,v,w,h,tail=false){
    const cols=tail?2:28,rows=tail?2:16
    for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
      const f=i/cols,g=j/rows,z=a+(b-a)*f,y=y0+(y1-y0)*g
      const n=xyz.length/3
      xyz.push(side*(tail===2?-2.028:tail?2.08:skin(z,y)+(door?.012:y<.9&&z>.75?.022:.013)),y,z)
      uv.push((u+w*(side===-1?f:1-f))/1024,1-(v+g*h)/512)
      if(i&&j)index.push(n-rows-2,n-rows-1,n,n-rows-2,n,n-1)
    }
  }
  if(door)panel(-.633,.315,1.934,.743,662,90,301,393)
  else{
    panel(.708,1.902,1.569,1.198,9,0,619,155)
    panel(.813,1.509,.888,.678,0,161,331,96)
    panel(.347,.685,.862,.778,0,266,296,67)
    // 左側面から見える手前の外面と奥の内面。両方の表記を正立させる。
    for(const face of [1,2])panel(4.527,4.768,1.963,1.608,379,274,181,237,face)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  return new T.Mesh(geo,mat)
}
function mockLabels(mat){
  const xyz=[],uv=[],idx=[]
  function surface(points,u,v,w,h){
    const start=xyz.length/3
    for(let i=0;i<4;i++){
      xyz.push(...points[i])
      uv.push((u+[0,1,1,0][i]*w)/1024,1-(v+[0,0,1,1][i]*h)/512)
    }
    idx.push(start,start+1,start+2,start,start+2,start+3)
  }
  const display=(x,h)=>[x,1.155+h,-1.353-h*.131]
  surface([display(-.216,.112),display(.216,.112),display(.216,-.112),display(-.216,-.112)],2,330,365,180)
  for(const [x,z] of [[0,-.521],[-.324,.523],[.324,.523]]){
    const at=(side,h)=>[x+side*.058,1.683+h,z+.249+h*.043]
    surface([at(1,.014),at(-1,.014),at(-1,-.014),at(1,-.014)],343,190,187,38)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  return new T.Mesh(g,mat)
}
export function aircraft(world){
  const {scene,light}=world
  const root=new T.Group(),hinge=new T.Group()
  root.name='空飛ぶクルマ　SKYDRIVE SD-05　JX0187'
  hinge.name='左扉'
  hinge.position.set(-.704,2.03,0)
  root.add(hinge)
  const opaque=light.material(10,null,[1,1,1],true)
  const glass=new T.ShaderMaterial({
    uniforms:{night:light.uniforms.night,sun:light.uniforms.sun,after:light.uniforms.after},
    transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    vertexShader:`varying vec3 p,n;
    void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;n=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:`uniform float night,after;uniform vec3 sun;varying vec3 p,n;
    void main(){
      vec3 d=normalize(p-cameraPosition),r=reflect(d,normalize(n));
      float rim=pow(1.-abs(dot(d,normalize(n))),3.);
      float glint=pow(max(0.,dot(r,sun)),130.);
      float inside=1.-smoothstep(1.5,2.8,distance(cameraPosition,p));
      float day=1.-max(night,after*.85);
      vec3 sky=mix(vec3(.027,.048,.077),vec3(.45,.64,.84),smoothstep(-.13,.9,r.y));
      gl_FragColor=vec4((.2+.8*day)*sky+day*glint, mix(.69,.055,inside)+rim*.26);
    }`
  })
  const {group,heads}=detail(opaque)
  root.add(group)
  const shapes=cabin(),arms=rotors(),pieces={}
  function attach(mesh,name,door=false){
    mesh.name=name
    if(door){mesh.position.copy(hinge.position).negate();hinge.add(mesh)}
    else root.add(mesh)
    return mesh
  }
  for(const [key,label] of Object.entries({instruments:'2026年東京の試験機を参考にした計器',body:'胴体とスキッド',door:'左扉の外板',glass:'前面と側面の窓',window:'左扉の窓',seats:'実機の青い前席',mock:'展示模型を参考にした白い三席と計器'})){
    pieces[key]=attach(new T.Mesh(shapes[key],key==='glass'||key==='window'?glass:opaque),label,key==='door'||key==='window')
  }
  attach(new T.Mesh(arms.frame,opaque),'放射状の腕・モーター・尾翼')
  const blur=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
  const {blades,spin}=spinGroup(arms.blade,blur)
  root.add(blades)
  const film=new T.MeshBasicMaterial({transparent:true,map:prints(),alphaTest:.1,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const labels=attach(mockLabels(film),'模型画面と座面の社名')
  labels.renderOrder=2
  const decals=[]
  for(const s of [-1,1])for(const door of [false,true]){
    const print=attach(decal(film,s,door),door?'扉面の印刷':'社名と登録記号',door&&s===-1)
    print.renderOrder=2
    decals.push(print)
  }
  // 広域影は焼き直さない。暗い機影が離陸位置に残らないよう可動物を静的な影から外す。
  const cutout=new T.MeshBasicMaterial({visible:false}),masks=[]
  root.traverse(m=>{
    if(m.isMesh)masks.push({m,mat:m.material,cutout})
  })
  light.cutouts.push(...masks)
  scene.add(root)
  root.visible=false
  let doorAngle=0
  function pose({x,y,z,yaw,bank=0,nod=0,rate=0,open=false,inside=false,mock=false,reference=false},dt){
    root.visible=true
    pieces.seats.visible=!mock
    pieces.mock.visible=mock
    labels.visible=mock
    pieces.instruments.visible=reference
    root.position.set(x,y,z)
    group.visible=inside||world.camera.position.distanceToSquared(root.position)<26*26
    root.rotation.set(nod,-yaw,bank,'YXZ')
    const travel=dt*1.55
    doorAngle+=Math.max(-travel,Math.min(travel,(open?1.52:0)-doorAngle))
    hinge.rotation.z=-doorAngle
    for(const m of decals)m.visible=!inside
    const k=1-.73*Math.max(light.uniforms.night.value,light.uniforms.after.value)
    film.color.setScalar(k)
    blur.color.setScalar(k)
    spin(dt,rate)
    root.updateMatrixWorld(true)
  }
  function dispose(){
    root.removeFromParent()
    for(const entry of masks){
      const i=light.cutouts.indexOf(entry)
      if(i>=0)light.cutouts.splice(i,1)
    }
    root.traverse(m=>m.geometry?.dispose())
    blades.dispose();heads.dispose();film.map.dispose()
    for(const m of [film,opaque,blur,cutout,glass])m.dispose()
  }
  return {root,pose,dispose}
}
