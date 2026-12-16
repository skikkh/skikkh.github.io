// 大屋根リング下。別に描く76〜77番の外側18台と、55番の格子一体型を含めない。
import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {contacts} from './contacts.js'
import {measuredSeats} from './ring-bench-positions.js'

// 各座面の周囲1.1mを含む4m格子。通り抜けの半径は既設の18台と共通。
const cells=new Map()
const cell=(x,z)=>Math.floor(x/4)+Math.floor(z/4)*512
for(const [x,z,a] of measuredSeats){
  const row=[x,z,Math.cos(a),Math.sin(a)]
  for(let i=Math.floor((x-1.12)/4);i<=Math.floor((x+1.12)/4);i++){
    for(let j=Math.floor((z-1.12)/4);j<=Math.floor((z+1.12)/4);j++){
      const key=i+j*512
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(row)
    }
  }
}
export function ringBenchBlocked(x,z){
  const r=x*x+z*z
  if(r<306*306||r>339*339)return false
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
  for(const [key,rows] of bands){
    const g=new T.Group()
    const a=(key+.5)*Math.PI/24
    g.position.set(322.5*Math.cos(a),0,322.5*Math.sin(a))
    root.add(g)
    const shade=contacts(g)
    const boards=new T.InstancedMesh(rounded,wood,rows.length*3)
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
    boards.computeBoundingSphere();legs.computeBoundingSphere()
    g.add(boards,legs)
    active.push([g,shade.add()])
  }
  return p=>{
    for(const [g,shade] of active){
      const dx=p.x-g.position.x,dz=p.z-g.position.z
      const d2=dx*dx+dz*dz+p.y*p.y
      g.visible=d2<156*156
      shade.visible=d2<107*107
    }
  }
}
