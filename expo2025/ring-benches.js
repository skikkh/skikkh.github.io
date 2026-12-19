// 大屋根リング下。別に描く76〜77番の外側18台と、55番の格子一体型を含めない。
import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {contacts} from './contacts.js'
import {fixedPrint} from './static-memory.js'
import {measuredSeats} from './ring-bench-positions.js'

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
for(const [x,z,a] of measuredSeats.concat(underLift)){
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
const info37=[58.5835,-330.5633,-.15866,.98733]
function terminal37(root,light){
  const [x,z,c,s]=info37
  const pos=[],col=[],norm=[],idx=[]
  function box(u,h,v,w,height,d,color){
    const g=new T.BoxGeometry(w,height,d)
    const p=g.attributes.position,n=g.attributes.normal,start=pos.length/3
    for(let i=0;i<p.count;i++){
      pos.push(u+p.getX(i),h+p.getY(i),v+p.getZ(i))
      norm.push(n.getX(i),n.getY(i),n.getZ(i))
      col.push(color>>16,color>>8&255,color&255)
    }
    for(const i of g.index.array)idx.push(i+start)
    g.dispose()
  }
  box(0,.009,0,.872,.018,.222,0x83858b)
  box(0,1.174,0,.87,2.312,.218,0xe9ecf4)
  box(0,1.615,-.116,.868,1.447,.016,0x10121b)
  box(-.437,1.645,0,.005,.247,.035,0xb9bdc2)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
  g.setIndex(idx)
  const mesh=new T.Mesh(g,light.material(0,null,[1.73,1.72,1.76],true))
  mesh.name='37番柱・縦型案内'
  mesh.position.set(x,0,z)
  mesh.rotation.y=-Math.atan2(s,c)
  root.add(mesh)
  // 実写651-1で確認した縦配分。上の小さな明部、中央の青紫の光と下の暗い帯。
  // 696-3の別の番組との時間関係が不明。映像を転載せず、未読の文字・二次元コードを生成しない。
  const page=document.createElement('canvas')
  page.width=288;page.height=512
  const b=page.getContext('2d')
  const fill=(c,y,h)=>{b.fillStyle=c;b.fillRect(0,y,288,h)}
  const lightbox=(x,y,r,center,edge)=>{
    const a=b.createRadialGradient(x,y,0,x,y,r)
    a.addColorStop(0,center);a.addColorStop(1,edge)
    return a
  }
  fill('#111324',0,512)
  fill(lightbox(202,138,193,'#5f6752','#152039'),0,165)
  fill(lightbox(110,102,103,'#473c56','rgba(12,16,48,0)'),0,165)
  for(const [a,y,r] of [[84,45,6],[56,100,4],[165,133,5]]){
    b.fillStyle='#817fcc';b.beginPath();b.arc(a,y,r,0,Math.PI*2);b.fill()
  }
  fill('#191823',165,5)
  fill(lightbox(136,248,186,'#6165ff','#2822d6'),170,172)
  fill(lightbox(42,318,114,'#3837ef','rgba(26,30,168,0)'),170,172)
  fill('#161927',342,170)
  fill('#32364b',346,5)
  fill('#5a6072',379,7)
  fill('#363c4c',393,4)
  fill('#393c4e',421,2)
  fill('#282f40',432,54)
  fill('#131423',487,25)
  const panel=new T.CanvasTexture(page)
  panel.anisotropy=innerWidth<800?4:8
  fixedPrint(panel)
  const face=light.material(11,panel,[1.06,1.03,1.03])
  const screen=new T.Mesh(new T.PlaneGeometry(.781,1.325),face)
  screen.position.set(0,1.616,-.125)
  screen.rotation.y=Math.PI
  mesh.add(screen)
  const stamp=document.createElement('canvas')
  stamp.width=248;stamp.height=216
  const ctx=stamp.getContext('2d')
  ctx.fillStyle='#263444';ctx.font='italic 900 38px sans-serif'
  ctx.fillText('KEIRIN',38,39,180)
  ctx.strokeStyle='#216cb3';ctx.lineWidth=9
  for(const [u,v,a,b] of [[82,132,49,82],[183,100,34,53]]){
    ctx.beginPath();ctx.ellipse(u,v,a,b,.48,0,Math.PI*2);ctx.stroke()
  }
  const mark=new T.CanvasTexture(stamp)
  mark.anisotropy=4;fixedPrint(mark)
  const logo=new T.Mesh(new T.PlaneGeometry(.286,.256),light.material(10,mark,[1.61,1.58,1.79]))
  logo.position.set(-.165,.255,-.111)
  logo.rotation.y=Math.PI
  mesh.add(logo)
  const shade=contacts(mesh)
  shade(0,0,.87,.22,.48,0,.004,.12)
  shade.add()
}

export function ringBenchBlocked(x,z){
  const [tx,tz,c37,s37]=info37,dx37=x-tx,dz37=z-tz
  if(Math.abs(dx37)<.8&&Math.abs(dz37)<.8){
    const u=Math.max(0,Math.abs(dx37*c37+dz37*s37)-.435)
    const v=Math.max(0,Math.abs(dz37*c37-dx37*s37)-.118)
    if(u*u+v*v<.19*.19)return true
  }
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
export function ringBenchRows(scene,light){
  const root=new T.Group()
  root.name='大屋根リング下・点群によるベンチ増設'
  scene.add(root)
  terminal37(root,light)
  const wood=light.material(5,null,[1,.854,.705])
  wood.vertexShader=wood.vertexShader.replace('  U=uv;',`  U=vec2(position.x*.44,position.z*.52+.45+position.y*.46);
    #ifdef USE_INSTANCING
      U+=fract(vec2(float(gl_InstanceID)*.263,float(gl_InstanceID)*.176));
    #endif`)
  wood.fragmentShader=wood.fragmentShader.replace('if(U.x>8.){',`
    vec3 board=texture2D(wood,U).rgb;
    float grainTone=dot(board,vec3(.27,.62,.11));
    base*=.71+grainTone*.83;
    if(U.x>8.){`)
  const iron=light.material(5,null,[.117,.114,.119])
  const boardWidth=(.4-.012)/3
  const rounded=new RoundedBoxGeometry(1.78,.09,boardWidth,1,.003)
  const box=new T.BoxGeometry()
  const o=new T.Object3D(),bands=new Map(),active=[]
  for(const row of measuredSeats){
    const key=Math.floor(Math.atan2(row[1],row[0])*24/Math.PI)
    if(!bands.has(key))bands.set(key,[])
    bands.get(key).push(row)
  }
  bands.set(null,underLift)
  for(const [key,rows] of bands){
    const g=new T.Group()
    const a=(key+.5)*Math.PI/24
    const local=rows===underLift
    if(local)g.position.set(200.95,0,210.63)
    else g.position.set(322.5*Math.cos(a),0,322.5*Math.sin(a))
    root.add(g)
    const shade=contacts(g)
    let plank=wood
    if(local){
      plank=light.material(5,null,[.932,.814,.876])
      plank.vertexShader=wood.vertexShader
      // 上り口の下。直射を遮り、明るい路面からの散乱光を座板に返す。
      plank.fragmentShader=wood.fragmentShader.replace('vec3 result=base*(light*occ+key*direct);',`
        float cover=(1.-after)*(.86+.14*max(n.y,0.));
        key*=1.-.814*cover;
        light+=vec3(.106,.13,.145)*(1.-direct)*cover;
        vec3 result=base*(light*occ+key*direct);`)
    }
    const boards=new T.InstancedMesh(rounded,plank,rows.length*3)
    const legs=new T.InstancedMesh(box,iron,rows.length*8)
    boards.name='座板';legs.name='角形の脚'
    let ib=0,il=0
    for(const [x,z,t] of rows){
      const c=Math.cos(t),s=Math.sin(t)
      const px=x-g.position.x,pz=z-g.position.z
      o.rotation.y=-t
      o.scale.set(1,1,1)
      for(let j=-1;j<=1;j++){
        const d=j*(boardWidth+.006)
        o.position.set(px-s*d,.395,pz+c*d)
        o.updateMatrix();boards.setMatrixAt(ib++,o.matrix)
      }
      for(const d of [-.81,.81]){
        const u=px+c*d,v=pz+s*d
        o.scale.set(.046,.011,.358)
        for(const y of [.0055,.3445]){
          o.position.set(u,y,v)
          o.updateMatrix();legs.setMatrixAt(il++,o.matrix)
        }
        o.scale.set(.046,.328,.011)
        for(const j of [-.1735,.1735]){
          o.position.set(u-s*j,.175,v+c*j)
          o.updateMatrix();legs.setMatrixAt(il++,o.matrix)
        }
        shade(u,v,.046,.358,.5,-t,.002,.075)
      }
      shade(px,pz,1.68,.40,.19,-t,.001,.32)
    }
    if(local){
      // 灰白色の座板のうち手前右の一台と奥の一台だけ木の褐色が強い。
      const brown=new T.Color(.857,.671,.515),russet=new T.Color(.906,.838,.782),neutral=new T.Color(1,1,1)
      for(let j=0;j<ib;j++)boards.setColorAt(j,j>=15&&j<18?brown:j>=12&&j<15?russet:neutral)
    }
    boards.computeBoundingSphere();legs.computeBoundingSphere()
    g.add(boards,legs)
    if(local)fittings(g,light,shade)
    active.push([g,shade.add(),local?92:156])
  }
  return p=>{
    for(const [g,shade,reach] of active){
      const dx=p.x-g.position.x,dz=p.z-g.position.z
      const d2=dx*dx+dz*dz+p.y*p.y
      g.visible=d2<reach*reach
      shade.visible=d2<107*107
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
