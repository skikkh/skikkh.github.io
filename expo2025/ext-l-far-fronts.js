// 館の入口の部品にある館名（立体の字）は、館の近い形と一緒にしか出なかった。離れて見る形の時も、同じ字を出す。
// 表は、入口ごとに字を作る順で、字を前後へ動かす長さ（m）。0はそのまま。空きは出さない字
// （時刻で入れ替わる画面の字、高さ17cm未満の小さい字、台のない所に浮く字、離れた形の壁に深く隠れる字、
// 字でない山の形、白い幕ごと無いため濃い壁に紺で沈む「空飛ぶクルマステーション」）。
// 離れた形は庇や凹みが平らに省かれているので、その壁の面のすぐ前へ置く。動かす長さは離れた形の壁までを測って決めた。
import * as T from './lib/three.module.min.js'
const shift={
  'S02':[,0.061,0.053,0.057,,,,,,,,-0.757,,,,-0.305,-0.37,-0.745,-0.745,-0.745,-0.82,-0.794],
  'P04':[-0.321,-0.328,,,,,,-0.414,-0.426,-0.363,,,,,,0.448,0.455,0.449,0.449,,,,,],
  'P14':[,,,,-0.437,-0.407,0,0],
  'P13':[0,0,0,0,0,0,0,0],
  'W02':[,,,,,-0.16],
  'W09':[-0.2],
  'W11':[0,0,0,0]
}
const reach=230*230
export function farFront(s){
  const row=shift[s.key];if(!row)return
  const words=s.g.children.filter(m=>m.isMesh&&Array.isArray(m.material)&&m.material.length===2&&m.geometry.type==='ExtrudeGeometry')
  // 字の数が表と合わない時は、間違った所に置かないよう何も足さない。
  if(words.length!==row.length){console.warn('離れて見る館名の表を直してください '+s.key);return}
  const far=new T.Group();far.name='離れて見る館名　'+s.key;far.position.copy(s.g.position);far.rotation.copy(s.g.rotation);far.visible=false
  words.forEach((m,i)=>{
    if(row[i]===undefined)return
    const c=new T.Mesh(m.geometry,m.material);c.position.copy(m.position);c.rotation.copy(m.rotation);c.translateZ(row[i]);far.add(c)
  })
  s.g.parent.add(far)
  // 近い形が出ている時、遠すぎる時は隠す。
  s.farWords=(near,p)=>{far.visible=!near&&(p.x-far.position.x)**2+(p.z-far.position.z)**2<reach}
}
