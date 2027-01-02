// 北東のサービス施設の前、車路の開いた扉（service-lanes.js の GATE50）に掛かる「←」付きの男女の板（WC34-E45、担当W）。
// 協会の360度実写690（yaw 74.5、pitch -4.6、横の画角9度）で測った。扉の枠の高さ1.072mと中桟までの長さを物差しにした。
// 扉の8.8cm手前に固定の網が並ぶので、板は網のさらに手前に出す（実写では板の前に網の線が写らない）。
// 男女の形は、同じ型の板をウォータープラザの店舗棟（ext-w-market-entry.js）で写し取った物。
import * as T from './lib/three.module.min.js'
import {guideBoard} from './ext-w-guide-maps.js'
import {man,woman,heads} from './ext-w-market-entry.js'
export const laneSignSize=[698,785]
// d0・d1 は支点から扉に沿うm、lo・hi は扉の足元からのm。
export const laneSignAt={d0:.51,d1:1.489,lo:.072,hi:1.176}
const INK='#f3f5f9',PLATE='#25272e'
export function laneSign(p){
  p.box(0,0,...laneSignSize,PLATE)
  p.line(INK,29,'M210 388H52');p.line(INK,29,'M107 316L38 388L107 458')
  const k=1.2275,mid=x=>x<590?332+(x-483.5)*k:558+(x-676.5)*k,at=([x,y])=>[mid(x),638-(1580-y)*k]
  for(const g of [man,woman])p.shape(INK,'M'+g.map(v=>at(v).map(n=>n.toFixed(1)).join(' ')).join('L')+'Z')
  for(const h of heads){const [x,y]=at(h);p.oval(x,y,37,37,INK)}
}
// point(d,h,n) は扉に沿う位置。n は店の側（手前）への出。
export function hangLaneSign(light,point){
  const {d0,d1,lo,hi}=laneSignAt,q=n=>[[d1,lo],[d0,lo],[d0,hi],[d1,hi]].map(([d,h])=>point(d,h,n))
  const front=guideBoard(light,q(.115),laneSignSize,laneSign,'車路の扉のトイレの板')
  // 裏と縁。厚さ6mmの黒い板。
  const F=q(.1145),B=q(.1085),P=[],J=[]
  for(const s of [[B[1],B[0],B[3],B[2]],[F[0],B[0],B[1],F[1]],[F[1],B[1],B[2],F[2]],[F[2],B[2],B[3],F[3]],[F[3],B[3],B[0],F[0]]]){const i=P.length/3;P.push(...s.flat());J.push(i,i+1,i+2,i,i+2,i+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Array(P.length).fill(1),3));g.setIndex(J);g.computeVertexNormals()
  const back=new T.Mesh(g,light.material(5,null,[.034,.036,.044]));back.material.side=T.DoubleSide;back.name='車路の扉のトイレの板の裏'
  const o=new T.Group();o.name='車路の扉のトイレの札';o.add(front,back);return o
}
