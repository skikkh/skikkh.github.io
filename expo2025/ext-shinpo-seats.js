// 進歩の広場、コモンズEの前の片持ちの白い傘4張と木の長椅子28台。
// 島の2組は協会の360度実写 862・879・880（3地点、101点）を街灯と人工芝の縁を基準に一度に解いた。写真とのずれは中央値2.4画素、最大10.0画素。
// 植え床の5台ずつは 879-0・879-1 と 879-4・878-4、芝の西の5台と建物の前の3台は 862-1・862-2 から。
import {workbench} from './facility-kit.js'
import {sunned,benchRows,benchShade} from './ext-common-p-bench.js'
import {edgeParasols} from './ext-common-p-parasol.js'
import {coolBase} from './ext-f-cool-base.js'
const deg=Math.PI/180
// [X,Z,長手の角度（度）]。角材4本とU字の脚の型（862-4の小口と天面の溝3本で確認）。
export const shinpoBenches=[
 [-102.90,48.62,100],[-103.59,47.29,104],[-104.78,47.35,101],[-105.66,47.36,101.5],[-106.52,47.19,103],
 [-112.50,46.03,104],[-113.76,45.90,106],[-114.85,45.09,101.5],[-115.72,44.86,100],[-116.55,44.58,102.5],
 [-118.08,51.80,120.4],[-117.92,53.46,56.5],[-116.58,51.42,15.6],[-114.67,51.85,9.1],[-112.71,52.03,10.5],
 [-123.67,51.80,63],[-124.47,49.91,71.7],[-126.04,47.47,130.3],[-127.66,48.11,168.1],[-129.84,48.75,158.7],
 [-114.47,34.18,98.4],[-114.20,32.36,98.4],[-113.93,30.54,98.4],[-113.66,28.72,98.4],[-113.39,26.90,98.4],
 [-85.35,38.50,100.3],[-85.95,40.95,100.3],[-86.40,43.45,100.3]]
// [支柱X,Z,支柱から布の中心への角度（度）]。背中合わせに2本ずつ、重しは1本に2個、布の側だけに並ぶ。箱は座面より低く、島の西の1台は脚の間に箱が入る（879-0）。
export const shinpoParasols=[[-103.97,47.64,190],[-104.26,48.72,10],[-114.30,45.11,194.4],[-114.74,46.32,14.4]]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const shinpoBlocks=[...shinpoBenches.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44})),...shinpoParasols.map(([x,z,a])=>({points:box(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),a,.31,.56),h:.4}))]
// group は (X,Z) を原点とする。shade は contacts() の戻り値。
export function shinpoSeats(group,light,X,Z,ground,shade){
  const at=([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg]
  benchRows(group,light,shinpoBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'コモンズE前・木の長椅子',auto:true,open:true})
  edgeParasols(group,light,shinpoParasols.map(at),shinpoParasols.map(at),'コモンズE前・白い傘','half')
  for(const [x,z,a] of shinpoBenches)benchShade(shade,x,z,a*deg)
  for(const [x,z,a] of shinpoParasols)shade(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),.66,1.14,.37,-a*deg,.002,.14)
}
// ごみ箱の列の横の傘2張。878-3・878-4・879-4（2地点）を、上の長椅子を基準に解いた。
export const binParasols=[[-135.85,51.07,192.1],[-141.33,47.85,250.5]]
export const binBlocks=binParasols.map(([x,z,a])=>({points:box(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),a,.31,.56),h:.4}))
export function binShades(scene,light,ground){
  const X=-138.5,Z=49.5,set=workbench(scene,light,'コモンズE前のごみ箱の横の傘',X,Z,12,ground).end(),rows=binParasols.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg])
  edgeParasols(set.group,light,rows,rows,'ごみ箱の横・白い傘','half')
  return set
}
// 進歩の広場の西、植え床の北の縁に沿う長椅子3台。856-0・856-4（1地点2方向）で並びと間隔を解き、大阪市の2025年の空中写真の植え床の縁に合わせた。1mほどずれうる。
export const bedBenches=[[-244.98,46.34,-12],[-247.32,46.81,-14],[-250.3,47.79,-18]]
// 氷のクールスポットの芝を西から南へ囲む長椅子10台。協会の実写855と869（2地点）の立ち位置を、黄色い線と植え床の縁（大阪市の2025年の空中写真）から解き直して測った。2地点の差は最大0.9m、中央0.5mで、その間に置いた。東の端の2台はほぼ869だけが根拠。
export const islandBenches=[[-261.42,54.22,108.4],[-261.78,56.05,95.4],[-261.98,57.88,95.1],[-261.48,60,52],[-260.36,61.5,52],[-258.85,62.65,15],[-257.03,63.17,15],[-255.2,63.6,12],[-253.3,63.72,-8],[-251.4,63.4,-9]]
export const bedBlocks=[...bedBenches,...islandBenches].map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44}))
export function bedSeats(scene,light,ground){
  const X=-247.6,Z=47,set=workbench(scene,light,'進歩の広場の西の長椅子',X,Z,8,ground).end()
  benchRows(set.group,light,bedBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'進歩の広場の西・木の長椅子',auto:true,open:true})
  coolBase(scene,light,ground)
  const x0=-258,z0=59,ring=workbench(scene,light,'氷のクールスポットの芝を囲む長椅子',x0,z0,9,ground).end()
  benchRows(ring.group,light,islandBenches.map(([x,z,a])=>[x-x0,z-z0,a*deg,'K',sunned,ground(x,z)]),{name:'氷のクールスポットの芝・木の長椅子',auto:true,open:true})
  return set
}
