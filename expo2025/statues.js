import {buildVenueNormals} from './normal-fast.js'
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {batch} from './scenery.js'
const V=(...p)=>new T.Vector3(...p)
export async function surface(name){
  const data=await unpack(name)
  const [vertices,faces,color]=new Uint32Array(data,0,3)
  if(data.byteLength!==12+vertices*(6+3*color)+faces*6)throw Error('立体の形状情報が不正です')
  const buffer=new T.BufferGeometry()
  buffer.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(data,12,vertices*3),v=>v/2048),3))
  buffer.setIndex(new T.BufferAttribute(new Uint16Array(data,12+vertices*6,faces*3),1))
  if(color)buffer.setAttribute('color',new T.BufferAttribute(new Uint8Array(data,12+(vertices+faces)*6,vertices*3),3,true))
  buildVenueNormals(buffer)
  return buffer
}
export async function parvis(scene,light,ring){
  // 街路設備 4203 のうち、フランス館前の円筒形の代替形状だけを外す
  const proxy=ring.find(m=>m.userData.group===208)
  const geo=proxy.geometry
  if(geo.index.count!==10968)throw Error('群像の部材索引を更新してください')
  geo.setDrawRange(328*3,geo.index.count-328*3)
  const g=new T.Group()
  g.name='フランス館　前庭の群像'
  g.position.set(229.48,0,-22.4)
  g.rotation.y=T.MathUtils.degToRad(119.15)
  const ma=light.material(12,null,[.939,.928,.897])
  const figure=new T.Mesh(await surface('mercury'),ma)
  figure.name='メルクリウスとプシュケ'
  g.add(figure)
  const stone=batch(g,ma)
  const disk=batch(g,ma,new T.CylinderGeometry(.5,.5,1,64))
  const metal=light.material(10,null,[1,1,1])
  const stand=batch(g,metal,new T.CylinderGeometry(.5,.5,1,22))
  const tape=batch(g,light.material(5,null,[1,1,1]))
  stone(.045,.343,-.06,1.037,.686,1.044,0xeae9e6)
  stone(.045,.702,-.06,1.067,.032,1.074,0xe5e5e3)
  for(const [a,b,d,k] of [[.718,.749,.766,0xeae7df],[.749,.801,.717,0xf8f6ee],[.801,.833,.74,0xf6f3ed],[.833,.894,.694,0xebeae8],[.894,.935,.63,0xfaf9ef]]){
    disk(.033,(a+b)/2,.036,d,b-a,d,k)
  }
  for(const u of [-1.48,.02,1.52])for(const v of [-1.524,1.106]){
    stand(u,.02,v,.314,.04,.314,0x49494c)
    stand(u,.43,v,.048,.78,.048,0x343234)
    stand(u,.862,v,.079,.11,.079,0x282324)
    stand(u,.924,v,.084,.014,.084,0x363638)
  }
  for(const v of [-1.524,1.106])for(const u of [-.73,.77])tape(u,.877,v,1.426,.051,.008,0x8c1727)
  for(const u of [-1.48,1.52])tape(u,.877,-.209,.008,.051,2.559,0x901d2b)
  for(const add of [disk,stone,stand,tape])add.add()
  g.updateMatrixWorld()
  const pos=(...p)=>V(...p).applyMatrix4(g.matrixWorld).toArray()
  light.rig.line(pos(-.73,.412,1.12),pos(.74,.412,1.12),[1.867,1.687,1.351],4.81,.923,.02)
  scene.add(g)
}
export function plinthBlock(x,z){
  const u=x-229.48,v=z+22.4
  return Math.abs(-.487*u-.8734*v)<1.698&&Math.abs(.8734*u-.487*v+.209)<1.519
}
