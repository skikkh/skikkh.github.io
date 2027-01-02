import {record,follow} from './ext-l-ink.js'
import {printCoverage} from './fine-pattern.js'
import {fixedPrint} from './static-memory.js'
// 主催番号は暫定。資料85照合.tsv参照。表示面は共通処理から渡す。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {pane} from './reflecting-pane.js'
export const guideCases=[
  [1,510.53834,-86.56363,.08416,.99645,'東案内所'],
  [3,294.56240,182.04510,.30287,-.95303,'南東ギャラリー'],
  [5,-102.03453,-118.32228,.95450,-.29820,'森西コモンズ'],
  [6,-245.33318,59.26429,-.71059,.70360,'木壁と自販機'],
  [10,-678.53054,-522.65737,-.817458,-.575988,'西北の傘'],
  [7,102.51,-89.41,.966,.2585,'コモンズA脇'],
  [14,306.874659,-107.604875,-.939106,.343627,'56番柱'],
  [16,-271.3314,-158.4229,.86524,.50136,'15番柱'],
  [8,-520.64725,-235.52880,-.84941,-.52773,'西口ガラス扉'],
  [13,319.80109,-59.27855,.98648,-.1639,'58番柱'],
  [17,-316.50348,56.61853,.98226,-.18754,'03番柱'],
  [18,251.1624,-245.0969,-.95792,-.28703,'北サービス施設']
]

// 幅・厚さ・高さ。37番、西北、56番は点群の側板と背板で計測。
// 56番は上端の測点外。ほかの同型を含め測れない寸法には代表値を使う。
const sizes={10:[.735,.219,2.12],14:[.740,.199,2.11],15:[.752,.206,2.107]}
const usual=[.740,.206,2.11]
export function caseHit(x,z,id,a,b,c,s){
  const u=x-a,v=z-b
  if(Math.abs(u)>1||Math.abs(v)>1)return false
  const [width,depth]=sizes[id]||usual
  return Math.hypot(Math.max(0,Math.abs(u*c+v*s)-width/2),Math.max(0,Math.abs(v*c-u*s)-depth/2))<.19
}
export function guideCasesBlocked(x,z){
  for(const row of guideCases)if(caseHit(x,z,row[0],row[1],row[2],row[3],row[4]))return true
  return false
}
export function addGuideCases(root,light,attachScreen,mobile){
  for(const site of guideCases)addCase(root,light,site,attachScreen,mobile)
}
const library=new WeakMap()
function stampMaterial(light){
  const stamp=document.createElement('canvas')
  stamp.width=248;stamp.height=216
  const ctx=record(stamp)
  ctx.fillStyle='#263444';ctx.font='italic 900 38px sans-serif'
  ctx.fillText('KEIRIN',48,38,164)
  ctx.strokeStyle='#216cb3';ctx.lineWidth=9
  for(const [u,v,a,b] of [[82,132,49,82],[183,100,34,53]]){
    ctx.beginPath();ctx.ellipse(u,v,a,b,.48,0,Math.PI*2);ctx.stroke()
  }
  const mark=new T.CanvasTexture(stamp)
  mark.anisotropy=4
  fixedPrint(mark)
  const print=printCoverage(follow(light.material(10,mark,[1.61,1.58,1.79]),mark),true)
  // 印刷と筐体の間隔は2mm。位置や傾きは変えず深度の丸めだけを補う。
  print.polygonOffset=true
  print.polygonOffsetUnits=-1
  print.polygonOffsetFactor=0
  return print
}
function housing(width,depth,height){
  const pos=[],col=[],norm=[],idx=[]
  function box(u,h,v,w,height,d,color){
    const g=new T.BoxGeometry(w,height,d)
    const p=g.attributes.position,n=g.attributes.normal,start=pos.length/3
    for(let i=0;i<p.count;i++){
      pos.push(u+p.getX(i),h+p.getY(i),v+p.getZ(i))
      norm.push(n.getX(i),n.getY(i),n.getZ(i))
      col.push(color>>16,color>>8&255,color&255)
    }
    for(const i of g.index.array)idx.push(i+start)
    g.dispose()
  }
  box(0,.009,0,width-.008,.018,depth-.004,0x83858b)
  box(0,(height+.018)/2,.004,width,height-.018,depth-.008,0xe9ecf4)
  box(0,.414,.004-depth/2,width,.792,.008,0xe9ecf4)
  box(0,(height+.810)/2,.004-depth/2,width-.002,height-.810,.008,0x10121b)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
  g.setIndex(idx)
  return g
}
export function addCase(root,light,[id,x,z,c,s,name],attachScreen,mobile){
  const size=sizes[id]||usual,[width,depth,height]=size
  let parts=library.get(light)
  if(!parts){
    parts={shell:light.material(0,null,[1.73,1.72,1.76],true),logo:stampMaterial(light),
      plate:new T.PlaneGeometry(.244,.209),shapes:new Map()}
    library.set(light,parts)
  }
  if(!parts.shapes.has(size))parts.shapes.set(size,housing(...size))
  const mesh=new T.Mesh(parts.shapes.get(size),parts.shell)
  mesh.name=name+'・縦型案内'
  mesh.position.set(x,0,z)
  mesh.rotation.y=-Math.atan2(s,c)
  root.add(mesh)
  // 公式記録521頁の55型。筐体と表示有効域を分け、正面をローカルの−Zに揃える。
  const w=.6849,h=1.2176,mid=(height+.810)/2,d=depth/2+.002
  if(id===1||id===8||id===10){
    // 123・925・304は暗い保護ガラス。映り込みを視線に追従させ、電源状態を推定しない。
    pane(root,root,light,[x+s*d,mid,z-c*d],Math.atan2(s,c)+Math.PI,w,h,mobile)
  }else attachScreen(mesh,id,light,w,h,mid,d)
  const logo=new T.Mesh(parts.plate,parts.logo)
  logo.position.set(-width/2+.178,.226,-d)
  logo.rotation.y=Math.PI
  mesh.add(logo)
  const shade=contacts(mesh)
  shade(0,0,width,depth,.48,0,.004,.12)
  shade.add()
}
