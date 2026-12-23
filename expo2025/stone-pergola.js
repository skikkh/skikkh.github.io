// 休憩所2「石のパーゴラ」。点群で取り出せた柱、曲梁、主な吊り列と切石。
// 外構の樹木判定でコンクリート柱そのものに立った幹は座標を指定して除く。
import * as T from './lib/three.module.min.js'
import {posts,beams,rows,collisions} from './measured-stone.js'
import {contacts} from './contacts.js'
import {mounted,glow,lit,pergolaLamps} from './pergola-light.js'
import {separate,thread,roughen,carryTone,stoneHead,stoneSurface,columnSurface,leafSurface,foliage,climbers,rods,washers,splices,lugs,collars,net} from './pergola-light-parts.js'
import {yard} from './pergola-light-yard.js'
const c=Math.cos(.574),s=Math.sin(.574)
export function pergolaTree(x,z){
  if(x< -247||x> -197||z< -314||z> -265)return false
  return collisions.some(([a,b])=>x===a&&z===b)
}
const meters=v=>new T.Vector3(...v).multiplyScalar(.001)
// 同一バッファを直接参照し、文字列や頂点の複製を残さない。
function sections(buffer){
  const dv=new DataView(buffer)
  if(dv.getUint32(0)!==0x53544e31)throw Error('石のパーゴラの形式')
  let at=24
  const arrays=[Uint16Array,Uint16Array,Uint16Array,Uint16Array,Int8Array].map((Type,i)=>{
    const n=dv.getUint32(4+4*i,true)
    const a=new Type(buffer,at,n/Type.BYTES_PER_ELEMENT)
    at+=n
    return a
  })
  if(at!==buffer.byteLength)throw Error('石のパーゴラの長さ')
  return arrays
}
function sweep(paths,section,mat,name,target){
  const verts=[],faces=[]
  for(const [radius,coords] of paths){
    const p=coords.map(meters)
    let n=new T.Vector3(0,1,0)
    for(let i=0;i<p.length;i++){
      const along=p[Math.min(i+1,p.length-1)].clone().sub(p[Math.max(0,i-1)]).normalize()
      n.addScaledVector(along,-n.dot(along)).normalize()
      const b=new T.Vector3().crossVectors(along,n)
      const offset=verts.length/3
      for(let k=0;k<section;k++){
        const a=k/section*Math.PI*2
        const v=p[i].clone().addScaledVector(n,Math.cos(a)*radius*.001).addScaledVector(b,Math.sin(a)*radius*.001)
        verts.push(v.x,v.y,v.z)
        if(i){
          const x=offset+k,y=offset+(k+1)%section
          faces.push(x-section,y-section,y,y,x,x-section)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setIndex(faces);g.computeVertexNormals()
  const mesh=new T.Mesh(g,mat)
  mesh.name=name
  target.add(mesh)
  return mesh
}
function uprights(g,own,ground){
  const geo=new T.CylinderGeometry(1,1,1,48)
  const foot=contacts(g)
  for(const j of [0,1]){
    const mat=j?own(9,[.8,.814,.801],{gleam:.09}):own(5,[.47,.457,.43],{surface:columnSurface})
    const parts=new T.InstancedMesh(geo,mat,posts.length)
    parts.name=j?'柱頭':'円柱'
    for(const [k,[x,z,r,elbow,cap,collar]] of posts.entries()){
      const radius=(j?collar:r)*.001
      let low=0
      for(let t=0;t<48;t++){
        const a=x*.001+radius*Math.cos(t*Math.PI/24),b=z*.001+radius*Math.sin(t*Math.PI/24)
        low=Math.min(low,ground(-238+c*a-s*b,-322+s*a+c*b))
      }
      const h=(j?cap-elbow:elbow)*.001-(j?0:low)
      const m=new T.Matrix4().makeScale(radius,h,radius)
      m.setPosition(.001*x,h/2+(j?elbow*.001:low),.001*z)
      parts.setMatrixAt(k,m)
      if(!j)foot(x*.001,z*.001,radius*1.36,radius*1.36,.49,0,.003,radius*.87)
    }
    g.add(parts)
  }
  foot.add()
}
export function stonePergola(scene,light,ground,buffer){
  const [positions,faces,meshPoints,growth,growthExtent]=sections(buffer)
  const lamps=mounted(ground),chunk=glow(lamps)
  // 会場の材質を複製し、この区画の夜の光だけを足した専用材質。
  const own=(kind,tint,options)=>lit(light.material(kind,null,tint),chunk,options)
  const g=new T.Group()
  g.name='休憩所2・石のパーゴラ'
  g.position.set(-238,0,-322)
  g.rotation.y=-.574
  scene.add(g)
  uprights(g,own,ground)
  const iron=own(9,[.817,.824,.8],{gleam:.09}),zinc=own(9,[.45,.455,.45],{gleam:.09})
  sweep(beams,24,iron,'曲梁',g)
  const stones=separate(positions,faces),{pipes,plates,wires}=thread(positions,faces,stones,rows)
  const cable=[rods(pipes,.0245,12,zinc,'吊り列・石の間の鋼管',true),rods(wires,.019,10,zinc,'吊り列・端の索'),lugs(wires,beams,iron),collars(posts,iron)]
  const metal=[washers(stones,zinc),...splices(plates,zinc)]
  const cover=net(meshPoints,light,chunk)
  const vines=foliage([[growth,growthExtent],climbers(posts,[2,3,5])],own(5,[.52,.66,.22],{leaf:true,surface:leafSurface}))
  // 頂点は測量値のまま mm の整数で持ち、表示だけを m に直す。
  const rock=new T.Mesh(roughen(positions,faces,stones),carryTone(own(5,[.71,.69,.65],{head:stoneHead,surface:stoneSurface,open:'vTone.w',stone:true})))
  rock.name='吊り石の実測外形'
  rock.scale.setScalar(.001)
  g.add(...cable,...metal,cover,vines,rock)
  const feet=yard(scene,ground,own),lamp=pergolaLamps(scene,light,ground,chunk,lamps)
  function block(x,z){
    if(x< -246||x> -197||z< -314||z> -265)return false
    const i=(x+238)*c+(z+322)*s,j=-(x+238)*s+(z+322)*c
    for(const [u,v,r] of posts){
      if((i-u*.001)**2+(j-v*.001)**2<(r*.001+.19)**2)return true
    }
    // 割石と腰掛けも人がすり抜けない。
    return feet.solid.some(([X,Z,a,b,l,w])=>{
      const u=x-X,v=z-Z
      return Math.abs(u*a+v*b)<l+.12&&Math.abs(v*a-u*b)<w+.12
    })
  }
  return {block,update(p){
    const d=Math.hypot(p.x+224,p.z+289,p.y*.72)
    g.visible=d<360
    for(const m of cable)m.visible=d<167
    for(const m of metal)m.visible=d<75
    cover.visible=d<80
    vines.visible=d<110
    feet.group.visible=d<190
    lamp.update(d)
  }}
}
