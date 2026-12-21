import {mapDetail} from './map-detail.js'
import {mapPrint} from './panel-print.js'
import {printedPanel} from './panel-print.js'
// Inochi-01、会期点群 06OC95980D。地図・名称標・幟と六灯の柱。
// 旗と照明は会期記録にあるこの位置だけ。樹木側の除外処理は植栽に集約。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {incandescent} from './fixtures.js'
import {parkDirectory} from './ring-directory.js'

const table=[-13.13,31.173,.285,1.762,.918]
const nameplate=[-15.38,27.411,.292,.912,.418]
const mast=[-14.796,30.494,.285]
const signs=[table,nameplate]
const pi=Math.PI
const point=(base,u,h,v)=>{
  const [x,z,a]=base,c=Math.cos(a),s=Math.sin(a)
  return new T.Vector3(x+c*u-s*v,h,z+s*u+c*v)
}
export function inochiFurnitureBlocked(x,z){
  if(x< -16.4||x> -11.6||z<26.3||z>32.5)return false
  if((x-mast[0])**2+(z-mast[1])**2<.336**2)return true
  for(const [i,j,a,w,d] of signs){
    const u=x-i,v=z-j,c=Math.cos(a),s=Math.sin(a)
    const dx=Math.max(0,Math.abs(u*c+v*s)-w/2)
    const dz=Math.max(0,Math.abs(v*c-u*s)-d/2)
    if(dx*dx+dz*dz<.19*.19)return true
  }
  return false
}

// 灯具中心の柱軸からの水平差、地上高、半径、軸長、発光面方位、水平からの俯角。
// 反射点に円筒を当てた値で、全てm・rad。照度、配光曲線、器具型式は不明。
const heads=[
  [.2381,.0909,7.553,.0651,.312,1.4966,1.1448],
  [.0959,-.2598,7.935,.0647,.335,-.5664,1.1004],
  [-.2656,-.0853,8.297,.0656,.341,-2.9544,1.0887],
  [-.0769,.2322,8.630,.0642,.339,2.6112,1.2518],
  [.2590,.0553,8.980,.0682,.331,.3676,1.2373],
  [.0556,-.2673,9.345,.0619,.370,-1.9981,1.1651]
]

export function inochiFurniture(scene,light,nav,batch){
  const group=new T.Group()
  group.name='いのちパーク北側の案内設備'
  scene.add(group)
  const mat=light.material(5,null,[1,1,1]),shade=contacts(group)
  const block=batch(group,mat),tube=batch(group,mat,new T.CylinderGeometry(.5,.5,1,24))
  const lens=batch(group,incandescent(light,[1,.791,.551],1.56,.32),new T.CylinderGeometry(.5,.5,1,24))
  // 発光面の背面に回り込む近距離の自己照射を柱上部と灯具筐体では除く。
  const cutBack=m=>{
    m.fragmentShader=m.fragmentShader.replace('vec3 nearLight=nearFixtures(', 'vec3 nearLight=(1.-smoothstep(4.6,7.1,P.y))*nearFixtures(')
    return m
  }
  cutBack(mat)
  const ink=0x21212a,steel=0x272936
  const pts=[],uv=[],faces=[]
  function quad(corners,[x,y,w,h]){
    const j=pts.length/3
    for(const p of corners)pts.push(p.x,p.y,p.z)
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      uv.push((x+2+u*(w-4))/2048,1-(y+2+(1-v)*(h-4))/2048)
    }
    faces.push(j,j+1,j+2,j,j+2,j+3)
  }
  for(const base of signs){
    const [x,z,a,w,d]=base,isMap=base===table,top=isMap?2.374:3.254
    const ledge=isMap ? .306 : .278
    const rows=[[0,0,896,1024],[896,0,448,1024],[0,1024,896,1024],[896,1024,448,1024]]
    block(x,ledge*.5,z,w-.094,ledge,d-.077,0x2c2f37,-a)
    block(x,ledge+.009,z,w+.004,.018,d+.004,ink,-a)
    block(x,(top+ledge-.004)*.5,z,w,top-ledge-.04,d,ink,-a)
    block(x,top-.011,z,w+.01,.022,d+.01,0x1d1e22,-a)
    shade(x,z,w-.085,d-.067,.47,-a,.0015,.24)
    for(let k=0;k<4;k++){
      const n=k*pi*.5,c=Math.cos(n),s=Math.sin(n)
      const len=(k%2?d:w)*.5-.016,v=(k%2?w:d)*.5+.0014
      const q=(u,y)=>point(base,c*u-s*v,y,s*u+c*v)
      const h=ledge+.028
      quad([q(-len,h),q(len,h),q(len,top-.028),q(-len,top-.028)],
        isMap?rows[k]:k%2?[1782,4,250,1016]:[1344,0,448,1460])
    }
  }

  // テーパー柱。地面から20 cm刻みの水平断面の反射点で半径を測定。
  const [x,z,a]=mast
  const profile=[[0,0],[.146,0],[.146,.3],[.125,2.3],[.108,4.5],[.094,6.3],[.085,8.3],[.077,9.97],[.077,10.002],[0,10.002]]
  const shaft=new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),36),cutBack(light.material(5,null,[.202,.221,.28])))
  shaft.name='六灯の支柱'
  shaft.position.set(x,0,z)
  group.add(shaft)
  block(x,.0018,z,.398,.0036,.398,0x4b4b50,-a)
  shade(x,z,.301,.301,.53,-a,.0042,.17)
  const p=(u,h,v=0)=>point(mast,u,h,v)
  for(const [h,diameter,t] of [[4.415,.241,.042],[4.676,.253,.057],[4.77,.223,.023]]){
    tube(x,h,z,diameter,t,diameter,steel)
  }
  for(const k of [-1,1]){
    tube.bar(p(.103*k,4.68,.016),p(.261*k,4.68,.049),.027,steel)
    tube.bar(p(.235*k,4.68,.05),p(.287*k,4.68,.061),.053,steel)
  }
  tube.bar(p(-.101,4.424),p(-.875,4.424),.022,steel)
  for(const u of [-.817,-.164])tube.bar(p(u,4.426),p(u,4.343,.015),.011,0x7c7c84)
  // 風で下部の位置がずれた測量時点の姿。裏の透けは同じ布の裏から見る。
  const levels=[[2.795,.128],[3.12,.114],[3.61,.091],[4.13,.022],[4.354,.015]]
  for(let j=0;j<levels.length-1;j++){
    const [lo,b]=levels[j],[hi,e]=levels[j+1]
    const fy=y=>1460+564*(4.354-y)/(4.354-2.795)
    quad([p(-.846,lo,b),p(-.114,lo,b),p(-.114,hi,e),p(-.846,hi,e)],
      [1344,fy(hi),282,fy(lo)-fy(hi)])
  }
  tube.bar(p(-.85,2.795,.128),p(-.097,2.795,.128),.013,steel)
  tube.bar(p(-.098,2.795,.128),p(-.071,2.795,.089),.012,steel)
  // 同じ会場の広場照明と同じ調光。明るさは既存の場内照明の係数を6灯に分配した近似。
  for(const [dx,dz,h,r,length,yaw,down] of heads){
    const dir=new T.Vector3(Math.cos(yaw)*Math.cos(down),-Math.sin(down),Math.sin(yaw)*Math.cos(down))
    const center=new T.Vector3(x+dx,h,z+dz)
    const at=d=>center.clone().addScaledVector(dir,d)
    const mount=at(-.038),out=at(length*.5)
    tube.bar(new T.Vector3(x,mount.y,z),mount,.028,steel)
    tube.bar(at(-length*.5),out,2*r,0x505564)
    tube.bar(at(length*.5-.026),out,2.06*r,0x252834)
    lens.bar(out,at(length*.5+.005),1.73*r,0xfffcf6)
    const power=h*h*.637/6
    light.rig.line(out.toArray(),at(length*.5+.025).toArray(),[power,power*.791,power*.551],h*2.103,.833,.978,dir.toArray())
  }
  block.add().name='案内設備の角枠と台座'
  tube.add().name='筒型灯具と取付金具'
  lens.add().name='下向きの六つの発光面'
  shade.add()

  const print=mapPrint(nav,sample=>frame=>parkDirectory(sample,frame))()
  const paper=printedPanel(light,5,print)
  paper.side=T.DoubleSide
  paper.fragmentShader=paper.fragmentShader.replace('vec3 base=tint*col;','vec3 base=texture2D(tex,U).rgb;')
    .replace('gl_FragColor=vec4(clamp(haze(result,P)',`
      if(U.x<.65625||U.y>.2871)result=mix(result,max(result,base*.86),.85*power);
      gl_FragColor=vec4(clamp(haze(result,P)`)
  const panels=new T.BufferGeometry()
  panels.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  panels.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  panels.setIndex(faces)
  panels.computeVertexNormals()
  const art=new T.Mesh(panels,paper)
  art.name='周辺図と全体図・左右の案内マーク・名称標・幟'
  group.add(art)
  const readMap=mapDetail(art,light,print,4)
  return eye=>{
    readMap(eye)
    const d=(x-eye.x)**2+(z-eye.z)**2
    group.visible=d<148**2&&eye.y<65
    art.visible=d<93**2
  }
}
