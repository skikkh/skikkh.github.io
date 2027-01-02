// レイガーデン（57-0）の前庭。リングとの間の灰色の舗装を、実物の明るい生成りがかった灰色の床へ直す。
// 根拠: 大阪市の2025年の空中写真（145・142・134、隣の構内の舗装 121・134・142）と、協会の360度実写 671-0・671-1（夕方、地上）。
// 縁の線は空中写真から読んだ。誤差は0.5m前後。リング側は縁石の線（ext-h-ring-south.js）に合わせた。軒の下の内側の端は推定で、671-1では大階段とガラスの前まで同じ床が続く。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
const court=[[257.11,223.51],[255.55,225.3],[253.97,227.07],[252.38,228.84],[250.77,230.6],[249.16,232.34],[247.53,234.08],[245.89,235.8],[246.3,236.8],[247,239],[247.6,242.6],[250,250.5],[286.6,235.6],[283.5,226.2],[281,224.5],[278.5,223.9],[275.5,224.6],[272,225.9],[268.6,226.2],[265.5,225.6],[262.5,225.3],[259.5,225.8]]
// フランス館の前のコンクリートの台。縁は大阪市の空中写真（X217〜237、Z-32〜-5）、色は空中写真と360度実写172-4で、隣の舗装との明るさの比から。
const apron=[[216.6,-28.4],[226.3,-32.2],[237.2,-9.4],[227.6,-5.2]]
export function rayCourt(scene,light,ground){
 slab(scene,light,ground,court,[.535,.526,.517],'レイガーデンの前庭の床');slab(scene,light,ground,apron,[.66,.655,.655],'フランス館の前の台')
}
function slab(scene,light,ground,court,tone,name){
 const P=court.flatMap(([x,z])=>[x,Math.max(0,ground(x,z)||0)+.012,z]),J=[]
 for(const [a,b,d]of T.ShapeUtils.triangulateShape(court.map(p=>new T.Vector2(...p)),[])){
  const [p,q,r]=[court[a],court[b],court[d]]
  J.push(a,...((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0?[b,d]:[d,b]))
 }
 const g=new T.BufferGeometry(),n=court.length,fill=v=>new T.Float32BufferAttribute(Array.from({length:n},()=>v).flat(),v.length)
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',fill([0,1,0]));g.setAttribute('color',fill(tone))
 g.setAttribute('uv',new T.Float32BufferAttribute(court.flatMap(([x,z])=>[11+x*.001,z]),2));g.setIndex(J)
 const m=accessMaterials(light).pavement
 // 細かい骨材を金ごてで押さえた床。升ごとの乱数で粒を作り、遠くでは平均へ戻す。
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    vec2 fine=mat2(.906,.423,-.423,.906)*P.xz/.011;float df=max(fwidth(fine.x),fwidth(fine.y));
    base*=1.+.16*(fract(sin(dot(floor(fine),vec2(12.9898,78.233)))*43758.5453)-.5)*(1.-smoothstep(.5,2.4,df));
    base*=1.+.045*sin(P.x*.31+1.7*sin(P.z*.19))*sin(P.z*.27+1.3*sin(P.x*.23));`)
 m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const o=new T.Mesh(g,m);o.name=name;scene.add(o)
}
