// 協会 Inochi-35、点群 06OC95982D（灯柱候補2116）。単位m、角度rad。
import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {contacts} from './contacts.js'

const x=-30.006,z=175.336,angle=-1.2538
// 柱心からの差x,z、地上高、半径、長さ、下向きの方位角と俯角
const heads=[
  [-0.26456,-0.09674,7.57226,0.0642,0.33981,-2.23264,1.10992],
  [-0.09217,0.27269,7.94866,0.06627,0.32909,1.91264,1.04694],
  [0.25236,0.0615,8.26562,0.06201,0.34862,-0.45421,1.13733],
  [0.07065,-0.25828,8.63021,0.06739,0.34649,-1.22528,1.1456],
  [-0.27072,-0.06017,8.98753,0.0628,0.34173,2.93689,1.08428],
  [-0.06279,0.24811,9.30898,0.06886,0.33492,0.6144,1.17607]
]
// 9断面の高さ、布端までの長さ。各断面の6点はたわみ、点色の中央値。
const sections=[
  [2.863,0.775,[[0.122,127,128,135],[0.18,152,156,162],[0.255,111,114,133],[0.293,131,137,155],[0.315,155,164,174],[0.313,162,171,185]]],
  [3.03,0.774,[[0.118,123,126,133],[0.165,145,146,155],[0.234,89,109,139],[0.238,125,130,177],[0.271,164,150,192],[0.275,166,172,199]]],
  [3.22,0.778,[[0.095,103,109,118],[0.149,127,134,154],[0.205,82,107,137],[0.213,133,146,184],[0.226,170,159,196],[0.227,162,170,198]]],
  [3.42,0.782,[[0.067,92,99,115],[0.113,157,165,176],[0.16,158,182,199],[0.182,163,181,197],[0.189,176,188,204],[0.192,160,174,194]]],
  [3.62,0.801,[[0.031,87,100,116],[0.071,139,136,157],[0.103,141,146,173],[0.125,151,171,197],[0.137,140,174,201],[0.127,149,166,182]]],
  [3.83,0.816,[[0.017,82,106,123],[0.034,135,135,152],[0.066,147,143,164],[0.087,166,161,186],[0.095,172,170,196],[0.093,149,164,175]]],
  [4.02,0.808,[[0.01,111,118,135],[0.012,114,127,146],[0.035,156,159,168],[0.04,169,170,181],[0.043,171,171,192],[0.035,168,183,198]]],
  [4.2,0.839,[[-0.006,102,109,129],[-0.001,122,129,149],[0.003,128,138,159],[-0.0,127,139,161],[0.004,127,143,164],[0.001,133,155,179]]],
  [4.329,0.85,[[-0.013,81,90,112],[-0.007,103,116,134],[-0.008,118,127,144],[-0.011,115,126,144],[-0.016,111,127,146],[-0.024,111,134,162]]]
]

export function southLampBlocked(u,v){
  return (u-x)**2+(v-z)**2<.339**2
}
export function southLamp(scene,light,batch){
  const group=new T.Group()
  group.name='いのちパーク南・トイレ標脇の六灯'
  scene.add(group)
  const shade=contacts(group)
  shade(x,z,.307,.307,.48,-angle,.002,.15)
  shade.add()
  const cut=m=>{
    m.fragmentShader=m.fragmentShader.replace('vec3 nearLight=nearFixtures(', 'vec3 nearLight=(1.-smoothstep(4.6,7.1,P.y))*nearFixtures(')
    return m
  }
  // 全区画の標本。上端は高い側の99.95百分位。幟は動くため一時点の断面を維持。
  const profile=[[0,0],[.149,0],[.149,.3],[.143,.8],[.137,1.5],[.124,2.9],[.110,4.5],[.093,6.3],[.083,7.5],[.075,8.9],[.062,9.94],[.062,9.964],[0,9.964]]
  const body=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32)
  const pos=body.getAttribute('position')
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i)
    pos.setX(i,pos.getX(i)-.00552*y)
    pos.setZ(i,pos.getZ(i)+.00791*y)
  }
  const shaft=new T.Mesh(body,cut(light.material(5,null,[.214,.227,.275])))
  shaft.name='高さ9.964mの支柱'
  shaft.position.set(x,0,z)
  group.add(shaft)
  const mat=cut(light.material(5,null,[1,1,1]))
  const tube=batch(group,mat,new T.CylinderGeometry(.5,.5,1,20))
  const lens=batch(group,incandescent(light,[1,.791,.551],1.56,.32),new T.CylinderGeometry(.5,.5,1,20))
  function point(y,u=0,v=0){
    return new T.Vector3(x-.00552*y+Math.cos(angle)*u-Math.sin(angle)*v,y,z+.00791*y+Math.sin(angle)*u+Math.cos(angle)*v)
  }
  const steel=0x282934
  for(const y of [4.421,4.663]){
    const p=point(y)
    tube(p.x,y,p.z,.244,.056,.244,steel)
  }
  for(const j of [-1,1]){
    tube.bar(point(4.66,0,.10*j),point(4.66,-.05,.27*j),.025,steel)
    tube.bar(point(4.66,-.05,.235*j),point(4.66,-.05,.287*j),.05,steel)
  }
  tube.bar(point(4.42,.09),point(4.42,.87,-.025),.025,steel)
  const coords=[],colors=[],index=[],points=[]
  for(const [k,[y,width,samples]] of sections.entries()){
    for(const [j,[d,r,g,b]] of samples.entries()){
      const p=point(y,.13+(width-.13)*j/5,d)
      points.push(p)
      coords.push(p.x,p.y,p.z)
      // 235-3の上部と比較。撮影時の日陰の色を材質へ補正し白飛びを抑える。
      colors.push(Math.min(.975,r/157),Math.min(.975,g/178),Math.min(.99,b/186))
      const i=6*k+j
      if(j&&k)index.push(i-7,i-6,i,i-7,i,i-1)
    }
  }
  for(let i=1;i<6;i++)tube.bar(points[i-1],points[i],.012,steel)
  tube.bar(points[48],point(4.42,.13,-.002),.011,steel)
  tube.bar(points[53],point(4.42,.85,-.025),.011,steel)
  // 234-2・235-3と06OC95982Dにある中段の三つの箱。用途と発光は未確認。
  // 幟軸系のu,v、高さ、向き、俯角、奥行・幅・高さの半分。
  const cases=[
    [-.0442,-.2907,5.4139,-2.0236,.1945,.0864,.0587,.1924],
    [.2608,-.0711,5.415,-.5122,.2155,.0761,.0689,.1761],
    [.0331,.3042,5.4057,1.3688,.1408,.0922,.0549,.184]
  ]
  const unit=new T.BoxGeometry(2,2,2)
  function housing(u,v,h,a,b,d,w,t,face,edge){
    const first=coords.length/3
    const c=Math.cos(a),s=Math.sin(a)
    const attr=unit.getAttribute('position')
    for(let j=0;j<attr.count;j++){
      const across=-w*attr.getX(j),up=t*attr.getY(j),out=d*attr.getZ(j)
      const p=up*Math.sin(b)+out*Math.cos(b)
      const q=point(h+up*Math.cos(b)-out*Math.sin(b),u+c*p-s*across,v+s*p+c*across)
      coords.push(q.x,q.y,q.z)
      colors.push(...(unit.attributes.normal.getZ(j)>.9?face:edge))
    }
    for(const i of unit.index.array)index.push(first+i)
  }
  const dark=[.219,.235,.281]
  for(const [u,v,h,a,b,d,w,t]of cases){
    housing(u,v,h,a,b,d,w,t,[.282,.309,.368],dark)
    const rot=Math.atan2(v,u),r=(Math.hypot(u,v)-d+.11)/2
    housing(Math.cos(rot)*r,Math.sin(rot)*r,h,rot,0,r-.094,.031,.112,dark,dark)
  }
  unit.dispose()
  const skin=new T.BufferGeometry()
  skin.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  skin.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  skin.setIndex(index)
  skin.computeVertexNormals()
  // 幟のたわみは隣接する面に連続させ、表裏の法線をそろえる。
  const cloth=light.material(5,null,[1,1,1],true)
  cloth.fragmentShader=cloth.fragmentShader.replace('if((kind==9||kind==10', 'if((kind==5||kind==9||kind==10')
  const flag=new T.Mesh(skin,cloth)
  flag.name='南の幟と中段の箱'
  group.add(flag)
  for(const [dx,dz,h,r,length,az,down] of heads){
    const dir=new T.Vector3(Math.cos(az)*Math.cos(down),-Math.sin(down),Math.sin(az)*Math.cos(down))
    const center=point(h).add(new T.Vector3(dx,0,dz))
    const at=s=>center.clone().addScaledVector(dir,s)
    const mount=at(-.038),out=at(length*.5)
    tube.bar(point(mount.y),mount,.028,steel)
    tube.bar(at(-length*.5),out,2*r,0x505564)
    tube.bar(at(length*.5-.026),out,2.06*r,0x252834)
    lens.bar(out,at(length*.5+.005),1.73*r,0xfffcf6)
    const power=h*h*.637/6
    light.rig.line(out.toArray(),at(length*.5+.025).toArray(),[power,power*.791,power*.551],h*2.103,.833,.978,dir.toArray())
  }
  tube.add().name='灯具と支持金物'
  lens.add().name='南の六灯の発光面'
  return eye=>{
    group.visible=(eye.x-x)**2+(eye.z-z)**2<151**2&&eye.y<67
  }
}
