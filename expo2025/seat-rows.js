import {hikariSeats,hikariBlocked} from './hikari-benches.js'
import {addGuideCases,guideCasesBlocked} from './guide-cases.js'
import {guideDisplay} from './guide-display.js'
// 大屋根リング 76〜77番柱間。77番柱脇が原点、x は外周方向。単位は m。
// 行は各ベンチの座面中心、長手の角度、全長。現地点群の最小二乗線から取る。
import {crossedAt} from './crossed-bamboo.js'
import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {parkSeats,parkSeatBlocked} from './park-seats.js'
import {ringBenchRows,ringBenchBlocked} from './ring-benches.js'
import {contacts} from './contacts.js'

import {chowaSeats,chowaBlocked} from './chowa-seats.js'

const seats=[
  [7.981,-13.467,-.005,1.78],[9.778,-13.466,.004,1.78],[11.679,-13.493,-.001,1.78],
  [8.079,-12.455,-.018,1.78],[9.868,-12.484,-.016,1.78],[11.664,-12.535,-.041,1.78],
  [8.055,-11.396,-.014,1.78],[9.856,-11.457,-.0146,1.78],[11.655,-11.465,-.014,1.78],
  [8.112,-10.02,-.031,1.78],[9.907,-10.08,-.044,1.78],[11.707,-10.152,-.049,1.78],
  [8.111,-9.035,-.039,1.78],[9.911,-9.107,-.043,1.78],[11.721,-9.188,-.039,1.78],
  [8.126,-7.955,-.017,1.78],[9.931,-7.977,-.002,1.78],[11.726,-7.982,-.008,1.78],
]
const along=228.129,cross=228.095,turn=Math.atan2(cross,along),u=Math.cos(turn),v=Math.sin(turn)
const width=.40,top=.44,depth=.09,gap=.006
const boards=(width-2*gap)/3
const inset=.08,leg=.046,stock=.011
export function seatBlocked(x,z){
  if(hikariBlocked(x,z)||guideCasesBlocked(x,z)||crossedAt(x,z)||chowaBlocked(x,z)||ringBenchBlocked(x,z)||parkSeatBlocked(x,z))return true
  if(x<220||x>251||z<214||z>240)return false
  const a=u*(x-along)+v*(z-cross),b=-v*(x-along)+u*(z-cross)
  for(const [i,j,t,w] of seats){
    const p=a-i,q=b-j
    if(Math.abs(q)>.83||Math.abs(p)>w/2+.25)continue
    const c=Math.cos(t),s=Math.sin(t)
    const dx=Math.max(0,Math.abs(p*c+q*s)-w/2)
    const dz=Math.max(0,Math.abs(q*c-p*s)-width/2)
    if(dx*dx+dz*dz<.19*.19)return true
  }
  return false
}
export function seatWood(light,tint){
  const wood=light.material(5,null,tint)
  // 長手を木目に揃える。板ごとの切り出し位置だけを変え、木口は別の面。
  wood.vertexShader=wood.vertexShader.replace('  U=uv;',`  U=vec2(position.x*.44,position.z*.52+.45+position.y*.46);
    #ifdef USE_INSTANCING
      U+=fract(vec2(float(gl_InstanceID)*.263,float(gl_InstanceID)*.176));
    #endif`)
  wood.fragmentShader=wood.fragmentShader.replace('if(U.x>8.){',`
    vec3 board=texture2D(wood,U).rgb;
    float grainTone=dot(board,vec3(.27,.62,.11));
    base*=.71+grainTone*.83;
    if(U.x>8.){`)
  return wood
}
export function stockMesh(group,geo,material,items,name){
  const m=new T.InstancedMesh(geo,material,items.length)
  const ob=new T.Object3D()
  for(const [j,a] of items.entries()){
    const [x,y,z,t,w,h,d]=a
    ob.position.set(x,y,z)
    ob.rotation.y=-t
    ob.scale.set(w,h,d)
    ob.updateMatrix()
    m.setMatrixAt(j,ob.matrix)
  }
  m.computeBoundingSphere()
  m.name=name
  group.add(m)
}
export function seatRows(scene,light,mobile,ground){
  const g=new T.Group()
  g.name='大屋根リング・76〜77番柱の木製ベンチ'
  g.position.set(along,0,cross)
  g.rotation.y=-turn
  const occlude=contacts(g)
  const timber=[],steel=[]
  const edge=.003
  const wood=seatWood(light,[1.,.854,.705])
  for(const [x,z,t,w] of seats){
    const c=Math.cos(t),s=Math.sin(t)
    const at=(a,y,b,l,h,d)=>[x+c*a-s*b,y,z+s*a+c*b,t,l,h,d]
    for(let k=-1;k<=1;k++)timber.push(at(0,top-depth/2,k*(boards+gap),w/1.78,1,1))
    for(const sign of [-1,1]){
      const a=(w*.5-inset)*sign
      const height=top-depth
      const span=width-.042
      for(const y of [stock/2,height-stock/2])steel.push(at(a,y,0,leg,stock,span))
      for(const k of [-1,1])steel.push(at(a,height/2,k*(span-stock)/2,leg,height-2*stock,stock))
      const [fx,,fz]=at(a,0,0)
      occlude(fx,fz,leg,span,.5,-t,.002,.075)
    }
    occlude(x,z,w-.1,width,.19,-t,.001,.32)
  }
  stockMesh(g,new RoundedBoxGeometry(1.78,depth,boards,2,edge),wood,timber,'座板と木口')
  stockMesh(g,new T.BoxGeometry(),light.material(5,null,[.117,.114,.119]),steel,'黒い角形の脚')
  occlude.add()
  scene.add(g)
  addGuideCases(scene,light,guideDisplay,mobile)
  const updateRingBenches=ringBenchRows(scene,light)
  const updateParkSeats=parkSeats(scene,light)
  const updateChowa=chowaSeats(scene,light,wood)
  const updateHikari=hikariSeats(scene,light,ground,wood)
  return p=>{updateHikari(p);updateChowa(p);updateRingBenches(p);updateParkSeats(p);g.visible=Math.hypot(p.x-243,p.z-228,p.y)<125}
}
