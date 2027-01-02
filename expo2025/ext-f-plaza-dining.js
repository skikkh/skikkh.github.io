// 進歩の広場の西の食事場所。上りの動く階段の両脇と、オランダ館の南の通りに並ぶ白い柱の傘、木の卓、合板の二人掛け、木の長椅子。3Dに無かった物。
// 傘の位置は大阪市の2025年の空中写真（9本のうち7本が開いて写る）。卓と腰掛けは、協会の360度実写 854、868、871 の立ち位置を、
// 動く階段の支柱と傘の位置から解き、床と平行な面に写して読んだ（誤差は横約30cm。西の奥の卓は約1m）。傘の台座と重なる卓は、誤差の範囲で台座の横へ寄せた。閉場後の実写では傘は閉じている。
import {workbench} from './facility-kit.js'
import {benchRows,sunned} from './ext-common-p-bench.js'
import {tableParts} from './ext-common-p-table.js'
import {parasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180,X0=-287,Z0=70
// 中心X, 中心Z, 向き（度）
const shades=[[-280.2,54.8,-12],[-285.6,55.85,-12],[-290.9,57,-12],[-296.15,58.1,-12],[-294.65,65.2,-12],[-282.63,78.5,-14],[-287.95,79.8,-14],[-280.93,84.98,-10],[-287,86.1,-10]]
// 卓: 中心X, 中心Z, 並べる数, 向き, 腰掛け（北, 南, 東の端）
const tables=[[-284.38,55.62,1,-12,1,1,1],[-287.05,56.3,1,-12,1,1,0],[-292.2,57.3,1,-12,1,1,0],[-295.7,63.88,1,-12,1,1,0],
 [-281.45,78.1,1,-18,1,1,1],[-283.98,78.8,1,-18,1,1,0],[-286.7,79.5,1,-14,1,1,0],[-289.2,80.1,1,-14,1,1,0],[-282.85,81.5,2,-12,1,1,1],
 [-282.17,84.12,1,-10,1,1,0],[-279.85,83.75,1,-9,1,1,1],[-285.1,84.95,1,-8,1,1,0],[-276.95,80.3,2,76,1,1,0]]
// 木の長椅子。動く階段の下の手前。
const bench=[-280.45,80.85,76]
const turn=(x,z,a)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return (u,v)=>[x+u*c-v*s,z+u*s+v*c]}
const ring=(at,a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b],[-a,-b]].map(p=>at(...p))
export const plazaDiningBlocks=[
 ...tables.map(([x,z,n,a])=>({points:ring(turn(x,z,a),.64*n,.62),h:.74})),
 ...shades.map(([x,z,a])=>({points:ring(turn(x,z,a),.52,.52),h:.14})),
 {points:ring(turn(...bench),.89,.2),h:.44}]
export function plazaDining(scene,light,ground){
 const kit=workbench(scene,light,'進歩の広場の西の傘と卓',X0,Z0,26,ground),desks=[],stools=[]
 const put=(list,x,z,a)=>list.push([x-X0,ground(x,z),z-Z0,a*deg])
 for(const [x,z,n,a,north,south,east]of tables){
  const at=turn(x,z,a)
  for(let i=0;i<n;i++){
   const m=(i-(n-1)/2)*1.28;put(desks,...at(m,0),a+90)
   if(north)put(stools,...at(m,-.72),a);if(south)put(stools,...at(m,.72),a+180)
  }
  if(east)put(stools,...at(n*.64+.42,0),a+90)
 }
 const set=kit.end()
 benchRows(set.group,light,[[bench[0]-X0,bench[1]-Z0,bench[2]*deg,'C',sunned,ground(bench[0],bench[1])]],{name:'進歩の広場の西・木の長椅子',auto:true,open:true})
 parasols(set.group,light,'white',shades.map(([x,z,a])=>[x-X0,ground(x,z),z-Z0,a*deg,1,1.12]),'進歩の広場の西・白い柱の傘')
 tableParts(set.group,light,'desk',desks,'進歩の広場の西・木の卓');tableParts(set.group,light,'stool',stools,'進歩の広場の西・合板の二人掛け')
 return set
}
