// 進歩の広場の東の「トイレ」の白い案内塔。板は ext-common-q-shore-cabinet.js の zoneTower をもう1台置く。
// 元は会場の看板をまとめた網の中の、字のぼけた紺色の箱だった。そこだけ畳む。
// 位置と向きは、元の箱の6つの縁を2方向から解いた値。協会の360度実写887（方位325）、885（22）、870（137）の方位の交点と約0.3mで合う。
// 字と印の寸法は887の切出しから（1画素約3mm）。両面とも同じ中身（887と870が反対の面を写す）。
// 地図の中の字、地図の上の1行は、どの写真でも読めないので空けた。地図は色の分かれ方だけ。
import {outline} from './ext-l-ink.js'
import {shoreCabinets} from './ext-common-q-shore-cabinet.js'
const C=[-218.284,83.925],A=2.716,D=.418,W=.912,TOP=3.254,H=2.976
const n=[Math.sin(A),-Math.cos(A)]
shoreCabinets.push([C[0]+n[0]*D/2,C[1]+n[1]*D/2,A,'zoneTower'])
// ウォータープラザの案内塔（同じ板）。位置と向きは協会の360度実写888の、板の四隅の方位と高さから解いた。
export const water=[-199.594,129.249,0.3523]
shoreCabinets.push([...water,'zoneTower'])
export function dropOldTower(meshes){
  const m=meshes.find(m=>m.userData.group===103&&m.userData.label==='signs'),p=m?.geometry?.attributes.position,I=m?.geometry?.index
  if(!p?.array||!I?.array)return 0
  // 元の箱の上端は、網の座標で高さ4.09m
  const near=i=>[C,water].some(c=>Math.hypot(p.getX(i)-c[0],p.getZ(i)-c[1])<.85)&&p.getY(i)<4.6;let count=0
  for(let k=0;k<I.count;k+=3){const a=I.getX(k),b=I.getX(k+1),c=I.getX(k+2);if(a!==b&&near(a)&&near(b)&&near(c)){I.setX(k+1,a);I.setX(k+2,a);count++}}
  if(count)I.needsUpdate=true
  return count
}
const map=c=>{
  outline(c,'M112 1662H803V2385H112Z','#d5dfea')
  outline(c,'M330 1720Q300 1900 340 2060Q380 2260 400 2385H470Q440 2220 420 2060Q400 1900 440 1720Z','#f1f3f2')
  outline(c,'M440 1752Q560 1722 800 1742V2350Q600 2330 470 2290Q400 2010 440 1752Z','#e9c7ab')
  outline(c,'M530 2200H680V2275H530Z','#c9404f')
}
const words=({down,side,toilet})=>p=>{toilet(p.c,422,330,173);down(p,'トイレ',498,585,163,155);side(p,'Toilets',299,592,907,92);map(p.c)}
export const towerFace=(s,tools)=>{const r=[-n[1]*-s,n[0]*-s],o=s*(D/2+.0085);return {at:[C[0]+n[0]*o-r[0]*W/2,TOP,C[1]+n[1]*o-r[1]*W/2],right:[r[0]*W,0,r[1]*W],down:[0,-H,0],size:[912,2976],draw:words(tools)}}
