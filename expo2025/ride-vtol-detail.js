// 接写のための追加部品。2025/8/18 の左扉と7/31側面で読める列の位置とピッチを優先。
// 実物の規格、頭のドライブ形状、不可視部の個数は未確認。右面は左面の反転。
import * as T from './lib/three.module.min.js'
import {skin} from './ride-vtol-cabin.js'
import {part} from './ride-vtol-parts.js'
import {hubs} from './ride-vtol-rotors.js'

export function detail(opaque){
  const fix=[],joins=part()
  const rubber=0x111827,metal=0xb3b5b8,black=0x0c1120
  function stud(x,y,z,dir,r,c=metal){fix.push({x,y,z,dir,r,c})}
  for(const s of [-1,1]){
    const side=[s,0,0],at=(z,y,t=.002)=>[s*(skin(z,y)+t),y,z]
    const dot=(z,y,r=.0046,c=metal)=>stud(...at(z,y),side,r,c)
    const along=(z1,y1,z2,y2,n,c=metal)=>{
      for(let i=0;i<n;i++){
        const f=i/(n-1)
        dot(z1+(z2-z1)*f,y1+(y2-y1)*f,.0048,c)
      }
    }
    // 窓上の二段、開口後端の二列、後部の白い外皮の上下。
    along(.341,1.314,.341,1.96,19);along(.376,1.312,.376,1.958,19)
    along(.826,1.471,.826,1.96,13)
    along(.358,1.963,1.155,1.964,17)
    along(.389,2.042,1.109,2.031,12)
    along(.383,1.169,1.689,1.176,28,0xd3d8db)
    along(1.274,1.194,1.274,1.936,17,0xd9dee1)
    along(1.307,1.196,1.307,1.95,17,0xd9dee1)
    along(.461,1.392,.807,1.409,10)
    dot(1.009,1.796,.026,0x363d4a);dot(1.14,1.792,.01,black)
    dot(1.019,.946,.012,metal)
    // 黒い側板の小窓。背後の濃色のシールと、その周囲の小さな丸い留め具。
    const corners=[[.486,1.797],[.513,1.839],[.699,1.841],[.751,1.799],[.747,1.566],[.701,1.511],[.509,1.522],[.478,1.582],[.486,1.797]]
    joins.bend(corners.map(([z,y])=>at(z,y,.002)),.012,rubber,48)
    for(let i=1;i<corners.length;i++){
      const [a,b]=corners[i-1],[c,d]=corners[i],n=Math.ceil(Math.hypot(a-c,b-d)/.066)
      for(let j=0;j<n;j++)stud(...at(a+(c-a)*j/n,b+(d-b)*j/n,.014),side,.005)
    }
    // 下面の細い突起、左扉のヒンジから伸びる支持具。
    for(const [z,y,end] of [[.656,.327,.173],[.952,.402,.241],[1.273,.515,.263],[1.51,.614,.238],[-1.364,.456,.241]]){
      joins.beam([.278*s,y,z],[.278*s,end,z],.0036,0x5a6069,.0017,6)
    }
    joins.beam([.656*s,1.521,.311],[.638*s,1.948,.309],.009,rubber)
    joins.beam([.638*s,1.92,.309],[.629*s,2.034,.304],.012,metal)
    for(const z of [-.555,.809]){
      stud(s*.675,.47,z,side,.017)
      stud(s*1.043,.048,z+.075,side,.013)
    }
  }
  // モーター下の金属製の継手ペアと弛む黒い配線。軸上の留め具は回転部側に持たせる。
  for(const [x,y,z] of hubs){
    const inward=-Math.sign(x)
    for(const s of [-1,1]){
      const dx=x+.221*inward,dz=z+s*.036
      joins.beam([dx,y-.194,dz],[dx,y-.231,dz],.014,metal,.011,8)
      joins.bend([[dx,y-.222,dz],[dx,y-.288,dz],[x+.155*inward,y-.318,dz],[x+.066*inward,y-.245,dz]],.006,black,12)
      stud(dx,y-.178,z+s*.086,[0,0,s],.0086)
    }
    // 側壁の放熱形状と上面の放射状の溝。溝数は拡大写真の見かけによる。
    for(let j=0;j<96;j++){
      const a=j*Math.PI/48
      const point=(r,h,t=0)=>[x+r*Math.sin(a+t),y-h,z+r*Math.cos(a+t)]
      joins.loft([[point(.069,.044),point(.07,.041,.01),point(.069,.044,.022)],
        [point(.133,.051),point(.137,.049,.01),point(.133,.051,.022)],
        [point(.133,.136),point(.137,.136,.01),point(.133,.136,.022)]],j%3===0?0xb2adb1:0xdedbd6)
    }
  }
  // 同形の丸頭を1回で描画。座金の見える輪郭を含める。
  const unit=part()
  unit.beam([0,-.154,0],[0,.11,0],1.16,0x697181,1.14,12)
  unit.beam([0,.1,0],[0,.394,0],.968,0xf6f8ff,.689,12)
  const heads=new T.InstancedMesh(unit.finish(),opaque,fix.length)
  const up=new T.Vector3(0,1,0),matrix=new T.Matrix4(),q=new T.Quaternion()
  fix.forEach(({x,y,z,dir,r,c},i)=>{
    q.setFromUnitVectors(up,new T.Vector3(...dir))
    heads.setMatrixAt(i,matrix.compose(new T.Vector3(x,y,z),q,new T.Vector3(r,r,r)))
    heads.setColorAt(i,new T.Color().setRGB((c>>16)/255,(c>>8&255)/255,(c&255)/255))
  })
  heads.name='窓枠・外板・脚・継手の留め具'
  const close=new T.Mesh(joins.finish(),opaque)
  close.name='小窓シール・配線・継手・放熱フィン'
  const group=new T.Group()
  group.name='近接時の部材'
  group.add(close,heads)
  return {group,heads}
}
