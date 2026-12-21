import {mapDetail} from './map-detail.js'
import {mapPrint} from './panel-print.js'
import {printedPanel} from './panel-print.js'
// 光の広場の全体図、周辺図と名称標。会期の案内筐体は歩行判定にも共用する。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {hikariDirectory} from './ring-directory.js'

const table=[251.594915,-86.962892,1.183201,1.762403,.907445]
const nameplate=[249.738705,-79.638780,.995427,.920289,.420492]
const signs=[table,nameplate]
const pi=Math.PI
const point=(base,u,h,v)=>{
  const [x,z,a]=base,c=Math.cos(a),s=Math.sin(a)
  return new T.Vector3(x+c*u-s*v,h,z+s*u+c*v)
}
export function eastSignsBlocked(x,z){
  if(x<248.6||x>252.9||z< -88.4||z> -78.5)return false
  for(const [i,j,a,w,d] of signs){
    const u=x-i,v=z-j,c=Math.cos(a),s=Math.sin(a)
    const dx=Math.max(0,Math.abs(u*c+v*s)-w/2)
    const dz=Math.max(0,Math.abs(v*c-u*s)-d/2)
    if(dx*dx+dz*dz<.19*.19)return true
  }
  return false
}

export function eastSigns(scene,light,nav,batch){
  const group=new T.Group()
  group.name='光の広場の案内'
  scene.add(group)
  const block=batch(group,light.material(5,null,[1,1,1])),shade=contacts(group)
  const ink=0x22242c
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
    const [x,z,a,w,d]=base,isMap=base===table,top=isMap?2.400:3.308
    const ledge=isMap ? .295 : .312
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
        isMap?rows[k]:k%2?[1798,4,240,1016]:[1344,0,448,1460])
    }
  }
  // 軸線+v側のみ。上向きに進むと右。案内面と同じ材質の余白を使う。
  const slope=[265.157262,-78.182396,-.29309]
  const q=(x,y,z=2.171)=>point(slope,x,y,z)
  const edge=.36,top=edge+433*5.34/678
  quad([q(4.45,edge),q(9.79,edge),q(9.79,top),q(4.45,top)],[1352,1488,682,437])
  quad([q(9.974,1.373,2.178),q(10.276,1.373,2.178),q(10.276,1.675,2.178),q(9.974,1.675,2.178)],[1803,1092,237,237])
  block.add().name='案内設備の角枠と台座'
  shade.add()

  const print=mapPrint(nav,sample=>frame=>hikariDirectory(sample,frame))()
  const paper=printedPanel(light,5,print)
  paper.side=T.DoubleSide
  paper.fragmentShader=paper.fragmentShader.replace('vec3 base=tint*col;','vec4 printed=texture2D(tex,U); if(printed.a<.53)discard; vec3 base=printed.rgb;')
    .replace('gl_FragColor=vec4(clamp(haze(result,P)',`
      if(U.x<.65625||U.y>.497)result=mix(result,max(result,base*.86),.85*power);
      else result=max(result,base*vec3(.38,.38,.48)*power);
      gl_FragColor=vec4(clamp(haze(result,P)`)
  const panels=new T.BufferGeometry()
  panels.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  panels.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  panels.setIndex(faces)
  panels.computeVertexNormals()
  const art=new T.Mesh(panels,paper)
  art.name='光の広場の地図と名称'
  group.add(art)
  const readMap=mapDetail(art,light,print,10)
  const [x,z]=table
  return eye=>{
    readMap(eye)
    const d=(x-eye.x)**2+(z-eye.z)**2
    // 地図と同じ描画にまとめた昇降路の図柄を、反対側の回廊からも残す。
    group.visible=d<160**2&&eye.y<65
  }
}
