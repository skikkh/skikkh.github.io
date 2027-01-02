// 大屋根リング下。別に描く76〜77番の外側18台と、55番の格子一体型を含めない。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {addCase,caseHit} from './guide-cases.js'
import {guideDisplay} from './guide-display.js'
import {measuredSeats,aisleSeats,stopSeats} from './ring-bench-positions.js'
import {sunned,benchRows,benchShade} from './ext-common-p-bench.js'

// 南東側。エスカレーター下は計測日と協会の撮影日で腰掛けの並びが異なる。
// 協会18-3の8台を使う。18-2でも左端を確認。常設の給水台は点群の断面。
const underLift=[
  [203.72928,212.88427,2.38755],
  [203.00982,211.67261,2.39916],
  [201.55289,213.02937,2.41177],
  [202.63553,210.3929,3.97333],
  [200.48777,211.5277,3.97523],
  [200.53783,207.61109,3.95419],
  [199.73834,209.40285,2.40052],
  [198.92206,208.86207,2.42377]
]
const heading=.827123,C=Math.cos(heading),S=Math.sin(heading)
const x0=190.920773,z0=199.733012
const cones=[[15.558,-.08],[10.555,2.22]]
const end=[10.16,2.31]
function fittingsBlocked(x,z){
  const u=(x-x0)*C+(z-z0)*S,v=(z-z0)*C-(x-x0)*S
  if(Math.hypot(u-Math.max(14.786,Math.min(15.168,u)),v)<.374)return true
  for(const [a,b] of cones)if(Math.hypot(Math.max(0,Math.abs(u-a)-.181),Math.max(0,Math.abs(v-b)-.181))<.19)return true
  return Math.hypot(Math.max(0,Math.abs(u-end[0])-.106),Math.max(0,Math.abs(v-end[1])-.106))<.19
}

// 各座面の周囲1.1mを含む4m格子。通り抜けの半径は既設の18台と共通。
const cells=new Map()
const cell=(x,z)=>Math.floor(x/4)+Math.floor(z/4)*512
for(const [x,z,a] of measuredSeats.concat(aisleSeats,underLift,stopSeats)){
  const row=[x,z,Math.cos(a),Math.sin(a)]
  for(let i=Math.floor((x-1.12)/4);i<=Math.floor((x+1.12)/4);i++){
    for(let j=Math.floor((z-1.12)/4);j<=Math.floor((z+1.12)/4);j++){
      const key=i+j*512
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(row)
    }
  }
}
// 37番柱・公式RL-out28とRL-mid82、会期点群06OC95784E。表示は確認した正面のみ。
const info37=[15,58.588284,-330.580646,-.170784,.985308,'37番柱']

export function ringBenchBlocked(x,z){
  if(caseHit(x,z,...info37))return true
  const r=x*x+z*z
  if(r<306*306||r>339*339){
    if(x<194||x>206||z<205||z>216)return false
    if(fittingsBlocked(x,z))return true
  }
  const near=cells.get(cell(x,z))
  if(!near)return false
  for(const [cx,cz,c,s] of near){
    const u=x-cx,v=z-cz
    const long=Math.max(0,Math.abs(u*c+v*s)-.89)
    const side=Math.max(0,Math.abs(v*c-u*s)-.2)
    if(long*long+side*side<.19*.19)return true
  }
  return false
}
// 角材4本とU字の脚の型（K）を実写で確かめた並び。[始まりの角度,終わりの角度,内側の半径,外側の半径]。
// ほかは3本の型（C）。うち外周の約30の並びは実写で確認、残りは会期中の写真が無く未確認。
// 182.12〜184.54の内周、185.5〜188と192.9〜199.6の外周は、動画 tZYTiXJGEng（2025年10月21日）の93〜101秒、104〜118秒、147〜177秒で確認。
const fourBars=[[49.88,51.03,316,322],[245.96,247.04,0,322],[341.91,344.5,0,322],[345.73,348.29,0,322],[353.24,355.87,0,322],[14.43,15.6,322,400],[19.96,20.47,322,400],[169.26,169.85,322,400],[180.27,180.83,322,400],[181.9,184.7,0,322],[182.12,184.54,322,400],[185.5,188,322,400],[190.09,191.89,322,400],[192.9,199.6,322,400],[244.54,246.98,322,400],[260.9,261.68,322,400],[273.94,275.08,322,400],[314.4,315.59,322,400],[353.36,355.77,322,400],[357.13,359.58,322,400]]
export function ringType(x,z){
  const a=(Math.atan2(z,x)*180/Math.PI+360)%360,r=Math.hypot(x,z)
  return fourBars.some(([from,to,near,far])=>a>=from&&a<=to&&r>near&&r<far)?'K':'C'
}
// 協会18-3の上り口。手前右の一台と奥の一台だけ褐色が強く、残りは灰白色。
// エスカレーター下の8台は屋外。日なたで黄色く光らないよう、屋外の杉の共通の色に台ごとの差を掛ける。
const underTone=i=>(i===5?[.86,.78,.70]:i===4?[.93,.90,.88]:[.97,.98,1.0]).map((v,k)=>v*sunned[k])
// 513-2・514-3は明るい木肌。513-3・514-2と514-1で柱の内側の色を分ける。
const stopTones=[[.97,.94,.84],[1,1,.95],[.98,1.01,1.02]]
// 並びの端の長椅子まで18m以内なら、ねじや面取りのある形にする。
const reachOf=(g,rows)=>18+Math.max(...rows.map(([x,z])=>Math.hypot(x-g.position.x,z-g.position.z)))
export function ringBenchRows(scene,light){
  const root=new T.Group()
  root.name='大屋根リング下・点群によるベンチ増設'
  scene.add(root)
  addCase(root,light,info37,guideDisplay)
  const bands=new Map(),active=[]
  for(const row of measuredSeats.concat(aisleSeats)){
    const key=Math.floor(Math.atan2(row[1],row[0])*24/Math.PI)
    if(!bands.has(key))bands.set(key,[])
    bands.get(key).push(row)
  }
  bands.set(null,underLift)
  bands.set('stop',stopSeats)
  for(const [key,rows] of bands){
    const g=new T.Group()
    const local=rows===underLift,stop=rows===stopSeats
    if(local)g.position.set(200.95,0,210.63)
    else if(stop)g.position.set(206,0,245)
    else{
      const a=(key+.5)*Math.PI/24
      g.position.set(322.5*Math.cos(a),0,322.5*Math.sin(a))
    }
    root.add(g)
    const shade=contacts(g)
    // 上り口の下。直射を遮り、明るい路面からの散乱光を座板に返す。
    // 停留所の紫がかった光は、昼の太陽の色を直す前の打ち消しで、座面を桃色にしていた。ほかのリング下と同じ共通の光（ringSky）にそろえた。
    const sky='vec3(.106,.13,.145)'
    const extra=local?`
        float cover=(1.-after)*(.86+.14*max(n.y,0.));
        key*=1.-.814*cover;
        light+=${sky}*(1.-direct)*cover;
        vec3 result=base*(light*occ+key*direct);`:null
    const near=benchRows(g,light,rows.map((row,i)=>{
      const [x,z,t]=row
      benchShade(shade,x-g.position.x,z-g.position.z,t)
      return [x-g.position.x,z-g.position.z,t,local||stop?'C':row[3]||ringType(x,z),local?underTone(i):stop?stopTones[row[3]]:null]
    }),{extra,open:local,name:'大屋根リング下・木の長椅子'})
    if(stop){
      // 協会514-2。用途の分からない円は、元の舗装の粒と脚の影を残して明暗だけを再現する。
      const r=.3403,edge=.0001,side=2*(r-edge)
      const patch=contacts(g,new T.CircleGeometry(.5,72))
      patch(203.8045-g.position.x,245.649-g.position.z,side,side,.458,0,0,edge)
      const disk=patch.add()
      disk.name='リング東停留所・長椅子下の円'
      disk.renderOrder=-8
    }
    if(local)fittings(g,light,shade)
    active.push([g,shade.add(),local?92:156,near,reachOf(g,rows)])
  }
  return p=>{
    for(const [g,shade,reach,near,size] of active){
      const dx=p.x-g.position.x,dz=p.z-g.position.z
      const d2=dx*dx+dz*dz+p.y*p.y
      g.visible=d2<reach*reach
      shade.visible=d2<107*107
      if(g.visible)near(d2<size*size)
    }
  }
}

// 上り口の細部を一つの描画にまとめる。受け皿の窪みと排水口は表面の形で表現。
function fittings(group,light,shade){
  const pos=[],col=[],norm=[],idx=[]
  function join(g,u,h,v,tone){
    const at=pos.length/3
    const {position:p,normal:n}=g.attributes
    for(let i=0;i<p.count;i++){
      pos.push(p.getX(i)+u,p.getY(i)+h,p.getZ(i)+v)
      norm.push(n.getX(i),n.getY(i),n.getZ(i))
      col.push(tone>>16,tone>>8&255,tone&255)
    }
    for(const i of g.index.array)idx.push(i+at)
    g.dispose()
  }
  const box=(x,y,z,w,h,d,k)=>join(new T.BoxGeometry(w,h,d),x,y,z,k)
  const rod=(x,z,r,y,Y,k,R=r,n=16)=>join(new T.CylinderGeometry(R,r,Y-y,n),x,(Y+y)*.5,z,k)
  const mid=14.81,steel=0xb5b3b7,rim=0xdfdfe1
  box(14.94,.005,0,.852,.01,.552,0x77797b)
  for(let j=0;j<7;j++)box(15.048+j*.04,.011,0,.019,.002,.384,0x363941)
  rod(mid,0,.128,.01,.046,0x686970)
  rod(mid,0,.105,.042,.659,steel,.105,24)
  box(14.985,.668,0,.399,.051,.151,0x85878d)
  for(const u of [14.793,15.165]){
    join(new T.LatheGeometry([[.001,.64],[.074,.643],[.145,.671],[.179,.709],[.182,.76],[.174,.773],[.161,.76],[.157,.725],[.107,.697],[.017,.678]].map(([r,y])=>new T.Vector2(r,y)),24),u,0,0,0xe9e5e3)
    rod(u,0,.024,.674,.683,0x4c5058)
    const side=u<15?-1:1,x=u+side*.112
    rod(x,0,.034,.69,.786,0xbcbec4)
    rod(x,0,.023,.786,.844,rim)
    rod(x,0,.028,.84,.863,0x696e77)
    join(new T.CylinderGeometry(.015,.016,.081,10).rotateZ(-side*.965),x-side*.024,.842,0,rim)
  }
  for(const [i,[u,v]] of cones.entries()){
    box(u,.019,v,.362,.038,.362,0x2a2830)
    const color=i?0x1d7198:0xaa373d
    for(const [a,b,k] of [[.038,.195,color],[.195,.275,0xe4e4e8],[.275,.387,color],[.387,.469,0xe4e4e8],[.469,.715,i?color:0xe3e1e5]]){
      rod(u,v,.145-.166*a,a,b,k,.145-.166*b)
    }
  }
  box(end[0],.337,end[1],.212,.674,.212,0x424451)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
  g.setIndex(idx)
  const m=new T.Mesh(g,light.material(5,null,[1.23,1.19,1.24],true))
  m.name='南東の上り口・二つの水受けと足元'
  m.rotation.y=-heading
  m.position.set(x0-group.position.x,0,z0-group.position.z)
  m.updateMatrix();m.matrixAutoUpdate=false
  group.add(m)
  for(const [u,v,w,d] of [[14.94,0,.85,.55],[...cones[0],.36,.36],[...cones[1],.36,.36],[...end,.21,.21]]){
    shade(m.position.x+C*u-S*v,m.position.z+S*u+C*v,w,d,.46,-heading,.003,.15)
  }
}
