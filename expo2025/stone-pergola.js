// 休憩所2「石のパーゴラ」。点群で取り出せた柱、曲梁、主な吊り列と切石。
// 外構の樹木判定でコンクリート柱そのものに立った幹は座標を指定して除く。
import * as T from './lib/three.module.min.js'
import {posts,beams,rows,collisions} from './measured-stone.js'
import {contacts} from './contacts.js'
import {place,mounted,glow,lit,pergolaLamps} from './pergola-light.js'
import {chance,separate,thread,roughen,carryTone,stoneHead,stoneSurface,columnSurface,leafSurface,foliage,climbers,rods,washers,splices,lugs,collars,net} from './pergola-light-parts.js'
import {yard} from './pergola-light-yard.js'
const c=Math.cos(.574),s=Math.sin(.574)
// 車路側で足元まで下る石の列を、点群の樹木判定が木と取り違えていた8本。360度実写536と空中写真のどちらにも木は無い。
const columns=[[-229.92,-278.32],[-227.72,-278.34],[-226.72,-278.04],[-224.92,-277.86],[-223.81,-276.76],[-221.4,-273.98],[-217.78,-270.8],[-216.08,-270.61]]
// 土の峡谷の屋根と鉢の若い木を、幹の太い木と取り違えた5本（鉢の2本は、park-seats.js が根元を移した後の位置も）。実物の若木は ext-c-earth-planters.js が植える。
const canyon=[[-236.144,-265.186],[-237.334,-263.579],[-235.204,-258.692],[-233.276,-254.103],[-232.87,-253.106],[-233.7965,-253.6739],[-233.0984,-252.8536]]
export function pergolaTree(x,z){
  if(canyon.some(([a,b])=>Math.hypot(x-a,z-b)<.03))return true
  if(x< -247||x> -197||z< -314||z> -265)return false
  return collisions.some(([a,b])=>x===a&&z===b)||columns.some(([a,b])=>Math.hypot(x-a,z-b)<.02)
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
// 水際で足元に下る列。b12（道路側）と b14（水際側）の両方で判別できる8本だけを別に作る。
// [梁上の節点の列番号, 下端 i,j, b12 での下端・梁・石の中心の画素 y]。取付位置は推定。
const bankRows=[
  [22,39.24,32.10,574,310,[516,495,474,452,431,411,391,373]],
  [23,40.31,32.25,574,329,[513,494,475,456,437,418,399,381]],
  [24,41.41,32.52,575,344,[523,505,487,468,449,430,411,392]],
  [25,42.55,32.72,576,351,[519,500,481,461,441,423,404]],
  [26,43.81,32.97,579,355,[527,507,488,468,448,428,407]],
  [27,45.08,33.12,580,354,[532,511,490,468,447,426,406]],
  [28,46.25,33.38,582,348,[523,504,483,462,441,422,401]],
  [29,47.64,33.55,584,334,[510,493,475,459,440,422,404]]
]
// 車路側で足元に下る残りの列。360度実写536の高精細の切り出しで、梁の節点から石の列が通る線を読み、
// 空中写真に写る列の下端の線と交わる所を足元とした。[梁上の節点の列番号, 下端 i,j, 石の中心の位置（0=足元、1=梁）]。
// 節点20と21は柱の陰で読めないので作らない。
const laneRows=[
  [19,38.32,31.66,[.07,.124,.178,.232,.286,.34,.394,.448,.502,.556,.61,.664]],
  [18,37.77,31.62,[.07,.124,.178,.232,.286,.34,.394,.448,.502,.556,.61,.664]],
  [17,36.8,31.53,[.07,.132,.193,.255,.317,.378,.44,.502,.563,.625,.687]],
  [16,36.44,31.55,[.07,.135,.201,.266,.331,.396,.462,.527,.592,.658]],
  [15,35.01,31.67,[.07,.137,.204,.272,.339,.406,.473,.541,.608,.675]],
  [14,33.81,31.88,[.07,.14,.209,.279,.348,.418,.487,.557,.627,.696]],
  [13,32.95,32.05,[.07,.137,.204,.27,.337,.404,.471,.538,.605,.671]],
  [12,31.47,32.45,[.07,.14,.21,.28,.35,.42,.49,.56,.63,.7]],
  [11,30.4,32.76,[.07,.139,.207,.276,.345,.414,.482,.551,.62,.689]]
].map(([row,i,j,t])=>[row,i,j,1,0,t.map(v=>1-v)])
// 単独で特定できない割れ面は測量済みの石の形から近似。実測608個の配列には足さない。
function estimateStones(pos,faces,stones,paths){
  const xyz=[],indices=[]
  const samples=stones.filter(s=>!s.loose&&s.volume>.039&&s.volume<.071)
  let next=0
  for(const line of paths){
    const axis=new T.Vector3(...line.at(-1)).sub(new T.Vector3(...line[0])).normalize()
    for(let k=1;k<line.length-1;k++){
      const centre=new T.Vector3(...line[k])
      // 列端だけは隣の石の中心でなく取付点までの距離。両側の隙間分を残す。
      const pitch=Math.min(centre.distanceTo(new T.Vector3(...line[k-1]))*(k===1?2:1),
        centre.distanceTo(new T.Vector3(...line[k+1]))*(k===line.length-2?2:1))
      const s=samples[(next++*37)%samples.length],origin=new T.Vector3(...s.enter)
      const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(...s.axis),axis)
      const vertices=s.used.map(id=>new T.Vector3().fromArray(pos,id*3).sub(origin).applyQuaternion(rot))
      const along=vertices.map(v=>v.dot(axis)),min=Math.min(...along),max=Math.max(...along)
      const axial=Math.min(460,pitch-52)/(max-min)
      const wide=Math.min(1,310/Math.max(...vertices.map((v,t)=>Math.sqrt(Math.max(0,v.lengthSq()-along[t]**2)))))
      const map=new Map()
      vertices.forEach((v,t)=>{
        const z=(along[t]-(min+max)*.5)*axial
        v.addScaledVector(axis,-along[t]).multiplyScalar(wide).addScaledVector(axis,z).add(centre)
        map.set(s.used[t],xyz.length/3)
        xyz.push(...v.round().toArray())
      })
      for(const face of s.list)for(let d=0;d<3;d++)indices.push(map.get(faces[3*face+d]))
    }
  }
  const parts=separate(xyz,indices)
  thread(xyz,indices,parts,paths)
  const geometry=roughen(xyz,indices,parts)
  // roughen は各石の面を順に4分割する。実際の面に座金と鋼管を合わせ直す。
  let face=0
  for(const s of parts)s.list=Array.from({length:4*s.list.length},()=>face++)
  const links=thread(geometry.attributes.position,null,parts,paths)
  return {geometry,parts,links}
}
function bankStones(pos,faces,stones,ground){
  const blocked=[],guides=[],leaves=[],axes=[]
  const all=[...bankRows,...laneRows],paths=all.map(([row,i,j,bottom,top,marks])=>{
    const h=ground(...place(i,j))
    const low=new T.Vector3(i*1000,Math.max(0,h*1000-35),j*1000),high=new T.Vector3(...rows[row].at(-1))
    blocked.push([i,j,.23])
    const centres=marks.map(y=>{
      const p=low.clone().lerp(high,(bottom-y)/(bottom-top))
      if(p.y<2150)blocked.push([p.x*.001,p.z*.001,.46])
      return p.toArray()
    })
    return [low.toArray(),...centres,high.toArray()]
  })
  // b6・b14 で照らされる列間のつる。葉の密度、巻き方は概略。既設の葉と同じ材質・距離制御。
  for(let k=1;k<paths.length;k++){
    if(Math.abs(all[k][0]-all[k-1][0])>1)continue
    const mid=i=>new T.Vector3(...paths[k].at(i)).lerp(new T.Vector3(...paths[k-1].at(i)),.5)
    const start=mid(0),end=mid(-1),length=start.distanceTo(end)
    guides.push([start.toArray(),end.toArray()])
    for(let u=60,id=k*10003;u<length;u+=8+chance(id)*10,id+=8){
      const width=34+55*Math.sin(.002*u+k)**2,angle=u*.014+chance(id+1)*3
      const a=Math.cos(angle),b=Math.sin(angle),r=width*chance(id+2)
      const p=start.clone().lerp(end,u/length),size=13+chance(id+3)*11
      leaves.push(p.x+r*a,p.y,p.z+r*b)
      axes.push(size*.67*a,-size*.74,size*.67*b,-size*.81*b,0,size*.81*a)
    }
  }
  // 梁と一番上の石の間に茂るつる。実写536では節点13〜19と25〜29で向こうがほぼ見えない。
  for(let k=1;k<paths.length;k++){
    if(all[k][0]<13||all[k][0]>21&&all[k][0]<26||Math.abs(all[k][0]-all[k-1][0])>1)continue
    const [a,b]=[paths[k-1],paths[k]].map(p=>[new T.Vector3(...p[0]),new T.Vector3(...p.at(-1))])
    for(let q=0,id=700001+k*20011;q<900;q++,id+=7){
      const t=.97-.33*chance(id)**1.5,p=a[0].clone().lerp(a[1],t).lerp(b[0].clone().lerp(b[1],t),chance(id+1))
      const turn=chance(id+2)*6.283,ca=Math.cos(turn),sb=Math.sin(turn),size=22+chance(id+3)*20,off=(chance(id+4)-.5)*170
      leaves.push(p.x+off*ca,p.y+off*.6,p.z+off*sb)
      axes.push(size*.67*ca,-size*.74,size*.67*sb,-size*.81*sb,0,size*.81*ca)
    }
  }
  return {...estimateStones(pos,faces,stones,paths),blocked,guides,growth:[leaves,axes]}
}
// 東端の手前の列。b7 と昼の b2 で、節点7と8の間の約1.38mにも石が並ぶ。
// 元の鋼管はそのまま通し、間の3個と座金だけを別に取り付ける。
function eastStones(pos,faces,stones){
  const a=stones.find(s=>s.row===30&&s.node===7).leave,b=stones.find(s=>s.row===30&&s.node===8).enter
  const line=[0,.18,.51,.82,1].map(t=>a.map((v,i)=>v+(b[i]-v)*t))
  return estimateStones(pos,faces,stones,[line])
}
// 曲梁に巻き付くつるの留め紐。実写536で約0.5mおきに輪が見える。輪の太さは推定。
function ties(){
  const out=[]
  for(const [radius,q]of [beams[3],beams[5]]){
    const p=q.map(v=>new T.Vector3(...v));let run=300
    for(let i=1;i<p.length;i++){
      run+=p[i].distanceTo(p[i-1]);if(run<500)continue;run=0
      const along=p[i].clone().sub(p[i-1]).normalize(),n=new T.Vector3(0,1,0).addScaledVector(along,-along.y).normalize(),b=new T.Vector3().crossVectors(along,n),skew=(chance(i*31+radius)-.5)*160
      out.push([8,Array.from({length:17},(_,k)=>{const a=k/16*Math.PI*2;return p[i].clone().addScaledVector(n,Math.cos(a)*(radius+7)).addScaledVector(b,Math.sin(a)*(radius+7)).addScaledVector(along,skew*Math.cos(a)).toArray()})])
    }
  }
  return out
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
  sweep(ties(),6,zinc,'曲梁のつるの留め紐',g)
  const stones=separate(positions,faces),{pipes,plates,wires}=thread(positions,faces,stones,rows)
  const cable=[rods(pipes,.0245,12,zinc,'吊り列・石の間の鋼管',true),rods(wires,.019,10,zinc,'吊り列・端の索'),lugs(wires,beams,iron),collars(posts,iron)]
  const metal=[washers(stones,zinc),...splices(plates,zinc)]
  const cover=net(meshPoints,light,chunk)
  const bank=bankStones(positions,faces,stones,ground),east=eastStones(positions,faces,stones)
  const vines=foliage([[growth,growthExtent],climbers(posts,[2,3,5]),bank.growth],own(5,[.52,.66,.22],{leaf:true,surface:leafSurface}))
  // 頂点は測量値のまま mm の整数で持ち、表示だけを m に直す。
  const rock=new T.Mesh(roughen(positions,faces,stones),carryTone(own(5,[.71,.69,.65],{head:stoneHead,surface:stoneSurface,open:'vTone.w',stone:true})))
  rock.name='吊り石の実測外形'
  rock.scale.setScalar(.001)
  const side=new T.Mesh(bank.geometry,rock.material),front=new T.Mesh(east.geometry,rock.material)
  side.name='水際の斜めの吊り石・写真からの推定'
  side.scale.setScalar(.001)
  front.name='東端の吊り石・写真からの推定'
  front.scale.setScalar(.001)
  cable.push(rods(bank.links.pipes,.0245,12,zinc,'水際の吊り列・鋼管',true),
    rods(bank.guides,.003,6,zinc,'水際のつるの索'),
    rods(bank.links.wires,.019,10,zinc,'水際の吊り列・端の索'))
  const discs=washers(bank.parts,zinc),eastDiscs=washers(east.parts,zinc)
  discs.name='水際の吊り列・座金'
  eastDiscs.name='東端の推定石・座金'
  metal.push(discs,eastDiscs)
  g.add(...cable,...metal,cover,vines,rock,side,front)
  const feet=yard(scene,ground,own),lamp=pergolaLamps(scene,light,ground,chunk,lamps)
  // 屋外の発光面と床は night・after を点灯率 on にだけ使う。距離減衰はこの2面に限る。
  // 合成済みの on を night に渡すので、薄暮分をもう一度加えない。
  const lens=lamp.group.getObjectByName('植栽の投光器・発光面')
  const floor=lamp.group.getObjectByName('石のパーゴラ・床の光')
  for(const m of [lens,floor]){
    m.material.uniforms.night={value:0}
    m.material.uniforms.after={value:0}
  }
  function block(x,z){
    if(x< -246||x> -197||z< -314||z> -265)return false
    const i=(x+238)*c+(z+322)*s,j=-(x+238)*s+(z+322)*c
    for(const [u,v,r] of posts){
      if((i-u*.001)**2+(j-v*.001)**2<(r*.001+.19)**2)return true
    }
    if(j>29&&bank.blocked.some(([u,v,r])=>(i-u)**2+(j-v)**2<r*r))return true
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
    if(d<150){
      const {night,after}=light.uniforms
      const on=Math.max(night.value,T.MathUtils.smoothstep(after.value,.023,.79))
      // 共有の近接光が切れる89mから発光面を、床は表示終端の20m手前から弱める。
      lens.material.uniforms.night.value=on*(1-T.MathUtils.smoothstep(d,89,105))
      const bounce=on*(1-T.MathUtils.smoothstep(d,130,150))
      floor.material.uniforms.night.value=bounce
      if(bounce<.002)floor.visible=false // 床のシェーダーが全画素を捨てるときは描かない。
    }
  }}
}
