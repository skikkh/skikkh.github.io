// 太陽光発電所（大阪ひかりの森）の南東の縁。幹線の路肩と金網のあいだに続く、丈のある草と低木の帯。
// 根拠: 大阪市の2025年の空中写真 51357380。敷地の縁の線に沿った1m升ごとに、緑の升、濃い茂みの升、裸地・道・舗装の升を読んだ。内側の明るい砂利の管理道は、写真のとおり空けてある。
// 1株ずつの位置、丈、向きは描画近似で、種類は未確認。立ち入れない所で、リングの上などから離れて見る。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {scrubFar} from './ext-west-scrub.js'
import {siteRows,siteEdge} from './ext-b-solar-ground.js'
// 敷地の縁（ext-b-solar-ground.js の siteEdge の南東の辺）
export const from=[-183,-533.5],to=[-277,-392]
// 縁の線の外4mから内側8mまでの12列。数=続く升の数、x=置かない、g=草、s=濃い茂み。
export const outside=4
export const cover=['79xg77xg11x',
 '30xg138x',
 '8xg2x2g7xg30x7gx2gx7g3xg7x2g5x4gx5g2x4gx5gx2g2xg2x3g3x3g2x2g2x6gxg4xg9x8g7x',
 '4x29g3x6gx125gx',
 '3x165gx',
 '2x154gs12g',
 '2x140gsg4s7g3s11g',
 '2x4g20x143g',
 '2x4g22x3g17x2g5x4g6x3g14xgxgxgx26gxg3x50g',
 '2x4g14x32g6xg2xgx4g17xgxgx6g10x2g4xg7x51g',
 '2x4g14x4g4x5g5xgx12g9x2gx2gxg18x2gxgx3g7xgx5g2x3gx6gx45gx2g',
 '2x4g37x2g3xg90xg3xg2x19g2x2g']
const spread=t=>t.replace(/(\d*)([xgs])/g,(_,n,c)=>c.repeat(+n||1))
// 幹線の路肩（区域Cの測った線）より外と、線を測っていない Z-445 より北の外側には置かない。
export const kerb=[[-240,-440],[-269,-400]]
export const beyond=(x,z)=>{const [a,b]=kerb,l=Math.hypot(b[0]-a[0],b[1]-a[1]);return ((x-a[0])*(b[1]-a[1])-(z-a[1])*(b[0]-a[0]))/l}
// 株の列 [x, y, z, 幅, 丈, 向き, 明るさ, 色味, 低木か]
export function vergeRows(mobile){
  let s=52361;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
  const map=cover.map(spread),l=Math.hypot(to[0]-from[0],to[1]-from[1]),u=(to[0]-from[0])/l,v=(to[1]-from[1])/l,rows=[],old=siteRows(1),had=[]
  for(let k=0;k<old.length;k+=8)if(old[k]>-300&&old[k]<-170&&old[k+1]>-545&&old[k+1]<-380)had.push([old[k],old[k+1]])
  map.forEach((line,k)=>{for(let j=0;j<line.length;j++){
    const a=j+.5+(r()-.5)*.7,b=k-outside+.5+(r()-.5)*.6,e=r(),f=r(),g=r(),bush=line[j]==='s'||line[j]==='g'&&r()<.12
    if(line[j]==='x'||mobile&&(j+k)%2)continue
    const x=from[0]+u*a-v*b,z=from[1]+v*a+u*b
    if(b<.35&&(z<-443||beyond(x,z)>-.55||z>-394.5)||had.some(([i,j])=>Math.hypot(i-x,j-z)<.8))continue
    rows.push([x,-.02,z,(bush?.52+.18*e:.52+.18*e)*(mobile?1.35:1),bush?.85+.5*f:.50+.38*f,6.2831853*g,(bush?.66:.72)+.20*e,.90+.12*f,+bush])
  }})
  return rows
}
// 束の一番近い所までの距離で [細かい形, 描かない（高い所から）, 描かない（地上から）]
export const vergeReach=[70,700,260]
export function solarVerge(scene,material,skyView,mobile){
  let sets
  return p=>{
    if(Math.hypot(p.x+230,p.z+463)>vergeReach[1]+90){if(sets)for(const {m} of sets)m.visible=false;return}
    if(!sets){
      const base=[longTuft(false),shrubTuft(0)],coarse=base.map((g,i)=>skyView(scrubFar(g,i))),near=base.map(g=>skyView(g)),m4=new T.Matrix4(),tint=new T.Color(),tiles=new Map()
      for(const q of vergeRows(mobile)){const id=2*Math.floor((q[2]+534)/72)+q[8];if(!tiles.has(id))tiles.set(id,[]);tiles.get(id).push(q)}
      sets=[...tiles].map(([id,list])=>{
        const m=new T.InstancedMesh(coarse[id&1],material,list.length);m.name='太陽光の敷地の南東の縁・'+(id&1?'低木':'草')
        list.forEach(([x,y,z,w,h,a,v,hue],i)=>{const c=w*Math.cos(a),d=w*Math.sin(a);m4.set(c,0,-d,x,0,h,0,y,d,0,c,z,0,0,0,1);m.setMatrixAt(i,m4);m.setColorAt(i,tint.setRGB(v*hue,v,v*(2-hue)))})
        m.computeBoundingSphere();m.matrixAutoUpdate=false;m.castShadow=m.receiveShadow=false;scene.add(m);return {m,near:near[id&1],coarse:coarse[id&1]}
      })
    }
    for(const {m,near,coarse} of sets){
      const c=m.boundingSphere.center,d=Math.max(0,Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z)-m.boundingSphere.radius)
      m.visible=d<(p.y>6?vergeReach[1]:vergeReach[2]);const g=d<vergeReach[0]&&!mobile?near:coarse;if(m.geometry!==g)m.geometry=g
    }
  }
}
