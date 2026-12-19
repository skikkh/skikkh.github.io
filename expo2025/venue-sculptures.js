import {buildVenueNormals} from './normal-fast.js'
// 会期後半の静的な会場資料。座標は会場のX、Z、座標角（度）、外周の通行判定。
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {discardBuffer} from './static-memory.js'
const layouts=[
  ['風の広場・ねそべり（7月30日以後、二次創作）',-691.419,-526.471,-21.483,[[0,0,2.004,1.008]],13],
  ['調和の広場・三つの目',123.8,202.31,0,[[.86,-2.461,.9],[-3.076,-.6,.96],[-.372,3.325,.91]],9],
  ['コモンズD・三つの目',-192.89,49.9,0,[[.103,-2.601,.915],[2.843,.861,.87],[-1.419,1.615,.9]],9],
  ['団体休憩所前・目玉の遊具',-100.63,36.92,13.4,[],9],
  ['ウォータープラザ・文字の立体',-58.72,167.38,-163.7,[[0,0,2.014,1.06],[-2.44,.9,.193,.265],[2.44,.9,.193,.265]],10],
  ['東ゲート・赤と青',359.178,-131.972,-61.2,[[0,0,1.73,.56]],10],
  ['東ゲート・緑と青',383.22,-105.73,44.6,[[0,0,1.8,.56]],10],
  ['東ゲート・橙と黄',405.063,-129.959,-56.5,[[.257,0,1.769,.56]],10],
  ['東ゲート・水色と紫',443.1,-129.6,81.5,[[-.338,0,1.78,.56]],10],
].map(([name,x,z,angle,blocks,finish])=>{
  const a=T.MathUtils.degToRad(angle)
  return {name,x,z,a,c:Math.cos(a),s:Math.sin(a),blocks,finish}
})
export function sculptureAt(x,z){
  for(let j=0;j<layouts.length;j++){
    const spec=layouts[j],dx=x-spec.x,dz=z-spec.z
    if(Math.abs(dx)>6||Math.abs(dz)>6)continue
    const u=spec.c*dx+spec.s*dz,v=spec.c*dz-spec.s*dx
    if(j===3){if((u/4.715)**2+(v/2.738)**2<1)return true;continue}
    for(const [a,b,r,d] of spec.blocks){
      const du=Math.abs(u-a),dv=Math.abs(v-b)
      if(d===undefined?(du*du+dv*dv<(r+.19)**2):(du<r+.19&&dv<d+.19))return true
    }
  }
  return false
}
export async function venueSculptures(scene,light,ground){
  const buf=await unpack('venue-sculptures')
  const view=new DataView(buf)
  let offset=0
  const materials=new Map()
  const holder=new T.Group()
  holder.name='会期中の立体展示'
  for(const spec of layouts){
    const {name,x,z,a,finish}=spec
    if(offset+8>buf.byteLength)throw Error('展示データの不足 '+name)
    const nv=view.getUint32(offset,true),nf=view.getUint32(offset+4,true)
    offset+=8
    if(!nv||!nf||nv>=65536||offset+9*nv+6*nf>buf.byteLength)throw Error('展示データの長さ '+name)
    const geom=new T.BufferGeometry()
    const pts=Float32Array.from(new Int16Array(buf,offset,nv*3),t=>t/2048)
    offset+=6*nv
    geom.setAttribute('position',new T.BufferAttribute(pts,3))
    geom.setIndex(new T.BufferAttribute(new Uint16Array(buf,offset,nf*3).slice(),1))
    offset+=6*nf
    geom.setAttribute('color',new T.BufferAttribute(new Uint8Array(buf,offset,nv*3).slice(),3,true))
    offset+=nv*3+(nv&1)
    buildVenueNormals(geom)
    if(!materials.has(finish))materials.set(finish,light.material(finish,null,[1,1,1],true))
    geom.computeBoundingSphere()
    const mesh=new T.Mesh(geom,materials.get(finish))
    mesh.position.set(x,ground(x,z),z)
    mesh.rotation.y=-a
    mesh.name=name
    mesh.visible=false
    holder.add(mesh)
  }
  if(offset!==buf.byteLength)throw Error('展示データの件数')
  discardBuffer(buf)
  scene.add(holder)
  return p=>{
    for(let j=0;j<holder.children.length;j++){
      const child=holder.children[j]
      const range=118
      child.visible=child.position.distanceToSquared(p)<range*range
    }
  }
}
