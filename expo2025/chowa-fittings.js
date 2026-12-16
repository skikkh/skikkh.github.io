// 協会 Chowa-25、Chowa-26、06OC95992A。調和の広場トイレ1前の支柱 G-5786。
import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {contacts} from './contacts.js'

const x=136.16023,z=175.61868,a=.7026
const c=Math.cos(a),s=Math.sin(a)
const heads=[
  [-0.20424,-0.18964,7.58151,0.05855,0.31892,-2.87756,1.05049],
  [-0.15998,0.20761,7.91983,0.05995,0.3218,1.2321,1.00993],
  [0.19512,0.12909,8.23905,0.06101,0.31109,-0.94314,1.13271],
  [0.15135,-0.20558,8.6093,0.06038,0.31045,-1.97525,1.05891],
  [-0.19486,-0.1337,8.95348,0.05953,0.29769,2.29888,1.0518],
  [-0.11571,0.16327,9.27177,0.06096,0.32909,0.16129,1.11321]
]
// 地上高、張り出し、上端の軸に沿う7地点のたわみ
const flag=[
  [2.79,0.739,0.031,0.158,0.216,0.18,0.184,0.2,0.224],
  [2.956,0.764,-0.037,0.169,0.239,0.303,0.367,0.386,0.314],
  [3.14,0.777,-0.008,0.115,0.18,0.243,0.291,0.311,0.257],
  [3.36,0.787,0.029,0.008,0.092,0.164,0.214,0.234,0.2],
  [3.57,0.795,0.026,0.027,0.001,0.078,0.139,0.169,0.135],
  [3.77,0.798,0.018,0.021,0.02,0.004,0.065,0.105,0.088],
  [3.96,0.818,0.011,0.012,0.008,0.007,0.005,0.037,0.028],
  [4.165,0.832,0.003,0.004,0.004,0.001,0.0,0.003,0.013],
  [4.31,0.852,0.004,0.002,-0.002,-0.002,-0.001,-0.001,0.001]
]

export function chowaBlocked(X,Z){
  if(Math.abs(X-x)>.61||Math.abs(Z-z)>.61)return false
  if((X-x)**2+(Z-z)**2<.333**2)return true
  // 地上1.20〜1.71mの箱を含め、既設と同じ歩行半径で判定。
  const u=(X-x)*c+(Z-z)*s,v=(Z-z)*c-(X-x)*s
  return Math.max(0,Math.abs(u-.270)-.113)**2+Math.max(0,Math.abs(v+.007)-.153)**2<.19**2
}

export function chowaFittings(scene,light,nav,batch){
  const group=new T.Group()
  group.name='調和の広場・トイレ1前'
  scene.add(group)
  const y0=nav.ground(x,z)
  const shade=contacts(group)
  shade(x,z,.295,.295,.47,-a,y0+.002,.159)
  shade.add()
  const painted=rgb=>{
    const material=light.material(5,null,rgb)
    material.fragmentShader=material.fragmentShader.replace('if((kind==9||kind==10','if((kind==5||kind==9||kind==10').replace('vec3 nearLight=nearFixtures(', 'vec3 nearLight=(1.-smoothstep(4.6,7.1,P.y))*nearFixtures(')
    // 共通の苔・雨だれが水平曲面で縞になる。塗装面には地面付近の減光だけを適用。
    material.fragmentShader=material.fragmentShader.replace('base=weathered(base,n,P,dist,sampleGrit);','base*=1.-.072*exp(-2.8*P.y);')
    return material
  }
  const material=painted([1,1,1])
  const box=batch(group,material)
  const tube=batch(group,material,new T.CylinderGeometry(.5,.5,1,20))
  const lens=batch(group,incandescent(light,[1,.791,.551],1.56,.32),new T.CylinderGeometry(.5,.5,1,16))
  const point=(h,u=0,v=0)=>new T.Vector3(x+.007747*h+c*u-s*v,y0+h,z+.004516*h+s*u+c*v)
  const steel=0x30333d
  const profile=[[0,0],[.143,0],[.1345,1.1],[.125,2.1],[.118,3.1],[.1083,4.1],[.0969,5.1],[.0884,6.1],[.0812,7.1],[.0729,8.1],[.061,9.982],[0,9.982]]
  const body=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32)
  const pos=body.attributes.position
  for(let i=0;i<pos.count;i++){
    const h=pos.getY(i)
    pos.setXYZ(i,pos.getX(i)+.007747*h,h,pos.getZ(i)+.004516*h)
  }
  const shaft=new T.Mesh(body,painted([.226,.233,.27]))
  shaft.name='調和の広場・六灯'
  shaft.position.set(x,y0,z)
  group.add(shaft)
  const aux=point(1.455,.257,-.004)
  box(aux.x,aux.y,aux.z,.214,.50,.306,0x343640,-a)
  // 30-0、30-4で読める青・水色と白抜きの大きい領域を作図。
  const clothPos=[],uv=[],index=[]
  const print=`
    vec2 t=U*vec2(.72,1.52);
    float w=clamp(length(fwidth(t))*.55,.0008,.16);
    vec3 base=mix(vec3(.30,.68,.94),vec3(.03,.71,.805),smoothstep(.16,.53,t.x));
    base=mix(vec3(.91,.96,.99),base,smoothstep(.25-w,.25+w,distance(t,vec2(.189,1.58))));
    base=mix(vec3(.95,.972,.993),base,smoothstep(.39-w,.39+w,distance(t,vec2(.724,.648))));
    base=mix(vec3(.039,.357,.75),base,smoothstep(.384-w,.384+w,distance(t,vec2(.154,.34))));
    base=mix(vec3(.044,.302,.636),base,smoothstep(.14-w,.14+w,distance(t,vec2(.50,.408))));
    base=mix(vec3(.094,.397,.633),base,smoothstep(.094-w,.094+w,distance(t,vec2(.602,1.203))));`
  for(let i=0;i<flag.length;i++){
    const [y,w,...dv]=flag[i]
    for(let j=0;j<7;j++){
      const p=point(y,-(.13+(w-.13)*j/6),-dv[j])
      const n=clothPos.length/3
      clothPos.push(p.x,p.y,p.z)
      uv.push(j/6,(y-2.79)/1.52)
      if(i&&j)index.push(n-8,n-7,n,n-8,n,n-1)
    }
  }
  const sample=(i,j)=>new T.Vector3().fromArray(clothPos,3*(7*i+j))
  const skin=new T.BufferGeometry()
  skin.setAttribute('position',new T.Float32BufferAttribute(clothPos,3))
  skin.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  skin.setIndex(index)
  skin.computeVertexNormals()
  const cloth=painted([1,1,1])
  cloth.side=T.DoubleSide
  cloth.fragmentShader=cloth.fragmentShader.replace('vec3 base=tint*col;',print)
  const banner=new T.Mesh(skin,cloth)
  banner.name='調和の広場・幟'
  group.add(banner)
  for(const y of [4.396,4.63]){
    const p=point(y)
    tube(p.x,p.y,p.z,.251,.054,.251,steel)
  }
  for(const dir of [-1,1]){
    tube.bar(point(4.63,0,dir*.10),point(4.63,dir*.033,dir*.272),.034,steel)
    tube.bar(point(4.63,dir*.031,dir*.233),point(4.63,dir*.04,dir*.316),.083,steel)
  }
  tube.bar(point(4.396,-.098),point(4.396,-.88),.023,steel)
  for(const j of [0,6])tube.bar(sample(8,j),point(4.396,-.13-.72*j/6),.011,steel)
  for(let j=0;j<6;j++)tube.bar(sample(0,j),sample(0,j+1),.012,steel)
  for(const [dx,dz,h,r,length,angle,down] of heads){
    const dir=new T.Vector3(Math.cos(angle)*Math.cos(down),-Math.sin(down),Math.sin(angle)*Math.cos(down))
    const center=point(h).add(new T.Vector3(dx,0,dz))
    const at=t=>center.clone().addScaledVector(dir,t)
    const mount=at(-.038),end=at(length*.5)
    tube.bar(point(mount.y-y0),mount,.028,steel)
    tube.bar(at(-length*.5),end,2*r,0x555965)
    tube.bar(at(length*.5-.026),end,2.06*r,0x272a33)
    lens.bar(end,at(length*.5+.005),1.73*r,0xfffcf6)
    // 南側と同じ夜間の表示係数。実測した配光・照度は未入手。
    const power=h*h*.637/6
    light.rig.line(end.toArray(),at(length*.5+.025).toArray(),[power,power*.791,power*.551],h*2.103,.833,.978,dir.toArray())
  }
  box.add().name='調和の広場・側箱'
  tube.add().name='調和の広場・灯具と金物'
  lens.add().name='調和の広場・発光面'
  return eye=>{
    group.visible=(eye.x-x)**2+(eye.z-z)**2<151**2&&eye.y<67
  }
}
