// 風の広場マーケットプレイスD（会場25-2）のトイレの目印（WC02、L75）。北西の壁の左端の、男女の大きな板と、その下の案内板。
// 協会の実写270と271の2地点から、それぞれ撮影位置を解いて測った（板の角の差は5cm以内）。a は正面のガラスの左端から右へのm。
// 下の案内板の中身は、近づくと ext-w-toilet-board.js の facilityGuide が重なる。離れて見る時は黒い板と白い札だけ。
// 図の輪郭は、同じ型の板をウォータープラザの店舗棟（ext-w-market-entry.js、実写871）で写し取った物。
import * as T from './lib/three.module.min.js'
import {man,woman,heads} from './ext-w-market-entry.js'
export const mark={board:[-6.05,-4.885,1.70,2.90],map:[-5.64,-4.885,1.16,1.69],note:[-5.071,-4.89,1.494,1.686],woman:-5.245,foot:1.848,scale:.00217}
const plate=[.038,.036,.043],cream=[.86,.87,.88]
export function grandMark(layer,front){
  const {board,map,note,woman:mid,foot,scale:k}=mark,q=.052
  front.box(layer,plate,...board,0,.034);front.box(layer,plate,...map,0,.030);front.box(layer,cream,...note,.030,.040)
  const at=([x,y])=>front.at(mid+(x-676)*k,foot+(1580-y)*k,q)
  const disc=([x,y])=>Array.from({length:24},(_,i)=>[x+30*Math.cos(i*Math.PI/12),y+30*Math.sin(i*Math.PI/12)])
  for(const list of [man,woman,...heads.map(disc)])for(const t of T.ShapeUtils.triangulateShape(list.map(p=>new T.Vector2(...p)),[]))layer.put(t.map(i=>at(list[i])),front.nw,cream)
}
