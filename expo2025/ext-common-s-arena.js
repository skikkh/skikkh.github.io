// 円形の広場の北の門の両脇の低木と草の帯と、サウナの受付棟の屋上の植物。形と材質は会場の共通の手本を使い、色は決めない。
// 根拠: 公式VR 309-2・311-1・311-2・312-1（帯。低木の外側は約1mの短い芝）、287-3（屋上）。並びと種類は近似。
import * as T from './lib/three.module.min.js'
import {longTuft,turfTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {northSeats,northMargin} from './ext-arena-north.js'
const hash=(x,z,s)=>{const v=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return v-Math.floor(v)}
// 帯の株の位置と丈は ext-arena-north.js のまま。広がりだけ、共通の形の半径に合わせる。0=草、1=低木、2=短い芝。
export function arenaRows(sets,margin){
  const out=[[],[],[]]
  sets.forEach((list,k)=>{for(const [x,y,z,w,h,a]of list)out[k?1:0].push([x,y,z,w*(k?.8:.7),h,a,(k===2?.96:.86)+.16*hash(x,z,1),.95+.12*hash(x,z,2)])})
  for(const [x,y,z]of margin){const e=hash(x,z,3);out[2].push([x,y,z,.19+.05*e,.09+.07*hash(x,z,4),6.283*e,.90+.16*hash(x,z,1),.95+.12*hash(x,z,2)])}
  return out
}
// 屋上。u は棟の長手、v は内陸が正。床の高さは63件目の板の上（3.06m）。頂部の高さは区域Aの読み取り。
export const deckY=3.06,deck=(u,v)=>[-832.857+.5561434*u+.8310863*v,-416.516-.8310863*u+.5561434*v]
export function saunaRows(){
  const put=(u,v,w,h,a,y=deckY)=>{const [x,z]=deck(u,v);return [x,y,z,w,h,a,.92+.14*hash(u,v,1),.97+.08*hash(u,v,2)]}
  const slim=[2.7,2.05,1.7,1.3,.9,.35,-.4,-.8].map((v,i)=>put(-2.6,v,.145,1.56+.18*hash(i,3,5),i*1.7))
  const leafy=[-6,-5.5,-5,-4.5,-4,-3.5,-3].map((u,i)=>put(u,2.86,.27,1.2+.4*hash(i,7,5),i*2.3))
  return {bush:[...slim,...leafy],crown:[put(-2.6,-1.45,.30,.95,.6,deckY+.9)],stem:[put(-2.6,-1.45,.045,1.0,0)]}
}
// シュロの細い幹。色は低木の枝と同じ値。
function stem(){
  const g=new T.CylinderGeometry(.8,1,1,6,1,true).translate(0,.5,0),n=g.attributes.position.count
  g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:n},()=>[.30,.235,.15]).flat(),3));return g
}
export function arenaPlants(scene,material,skyView,mobile){
  let band=null,roof=null
  const m4=new T.Matrix4(),tint=new T.Color()
  const fill=(root,shape,rows,name)=>{
    const m=new T.InstancedMesh(shape,material,rows.length)
    rows.forEach(([x,y,z,w,h,a,v,hue],k)=>{const c=w*Math.cos(a),s=w*Math.sin(a);m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1);m.setMatrixAt(k,m4);m.setColorAt(k,tint.setRGB(v*hue,v,v*(2-hue)))})
    m.computeBoundingSphere();m.matrixAutoUpdate=false;m.name=name;root.add(m);return m
  }
  const buildBand=()=>{
    const far=[longTuft(false,true),shrubTuft(0),turfTuft(9)].map(skyView),near=[longTuft(true,true),shrubTuft(mobile?0:1),turfTuft()].map(skyView),out=[]
    arenaRows(northSeats.sets,northMargin(northSeats.ground,mobile)).forEach((rows,k)=>{
      // 約13mごとに分け、近い束だけ細かい形にする。
      const cut=new Map();for(const q of rows){const i=Math.floor(Math.atan2(q[2]+401.9,q[0]+752.03)/.16);cut.has(i)?cut.get(i).push(q):cut.set(i,[q])}
      for(const list of cut.values())out.push({m:fill(northSeats.root,far[k],list,'円形の広場の北・'+['草','低木','短い芝'][k]),far:far[k],near:near[k]})
    })
    return out
  }
  return p=>{
    if(northSeats?.root.visible){
      band??=buildBand()
      for(const {m,far,near}of band){const {center:c,radius:r}=m.boundingSphere,g=p.distanceTo(c)-r<(mobile?2:6)?near:far;if(m.geometry!==g)m.geometry=g}
    }
    const on=Math.hypot(p.x+835,p.z+415,p.y)<(mobile?38:70)
    if(on&&!roof){
      roof=new T.Group();roof.name='サウナの受付棟の屋上の植物';scene.add(roof);const q=saunaRows()
      fill(roof,skyView(shrubTuft(mobile?0:1)),q.bush,'針葉樹と低木');fill(roof,skyView(longTuft(true,true)),q.crown,'シュロの葉');fill(roof,skyView(stem()),q.stem,'シュロの幹')
    }
    if(roof)roof.visible=on
  }
}
