// 静けさの森の北の食事場所。協会の360度実写 370-0・4、362-0・4、368-4 の大きな白い日よけと、木の長い卓と腰掛け。
// 位置と向きと大きさは大阪市の2025年の空中写真（1画素約0.4m）から。誤差は0.5m前後。高さは370-0・4の傘3張から軒2.5m、頂部3.6m（±0.1m）。
// 卓の列は日よけの縁から見える分と写真の並びからの推定。奥の販売車とコンテナの店、閉じた日よけ、ごみ箱は含めない。
import {workbench} from './facility-kit.js'
import {tableParts} from './ext-common-p-table.js'
import {parasols,sideParasols,leafReach} from './ext-common-p-parasol.js'
// 中心X, 中心Z, 一辺, 向き（度）, 黒い骨の小型
export const groveShades=[[7.3,-178.3,5.2,5],[15.05,-180.3,4.8,3],[20.85,-179.8,5,3.5],[13.9,-173,4.9,-10.5],[21.85,-172.75,4.95,2.5],[28.55,-176.2,2.7,-35,1]]
const deg=Math.PI/180
const turn=([x,z,,a])=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return (u,v)=>[x+u*c-v*s,z+u*s+v*c]}
// 小型は片持ち。支柱は布の東の隅の外。
const reach=.98*leafReach,poleOf=q=>q[4]?turn(q)(reach,-reach):[q[0],q[1]]
// 卓の列: 中心, 長さ, 向き
const rows=[]
for(const q of groveShades)if(!q[4]){const at=turn(q);for(const v of [-1.15,.62,2.3])rows.push([...at(0,v),3.72,q[3]])}
rows.push([8.4,-172.9,3.72,2],[29.5,-172.2,3.72,-28],[30.7,-170.1,1.86,-28])
export const groveBlocks=[
 ...rows.map(([x,z,l,a])=>{const at=turn([x,z,0,a]),h=l/2,w=.62;return {points:[[-h,-w],[h,-w],[h,w],[-h,w],[-h,-w]].map(p=>at(...p)),h:.74}}),
 ...groveShades.map(q=>{const [x,z]=poleOf(q),h=q[4]?.57:.52,at=turn([x,z,0,q[3]]);return {points:[[-h,-h],[h,-h],[h,h],[-h,h],[-h,-h]].map(p=>at(...p)),h:q[4]?.24:.14}})]
export function groveDining(scene,light,ground){
 const kit=workbench(scene,light,'静けさの森の北の日よけと卓',18,-176,24,ground)
 // 卓と合板の二人掛け。362-4・370-0 で北の店先と同じ型と確認。卓は長さ1.26を続けて並べる。
 const desks=[],stools=[]
 for(const [x,z,l,a]of rows){
  const at=turn([x,z,0,a]),n=Math.round(l/1.28),y=ground(x,z)
  for(let i=0;i<n;i++){
   const m=(i-(n-1)/2)*1.28,[u,v]=at(m,0)
   desks.push([u-18,y,v+176,(a+90)*deg])
   for(const s of [-1,1]){const [p,q]=at(m,s*.68);stools.push([p-18,y,q+176,(a+(s>0?180:0))*deg])}
  }
 }
 const set=kit.end()
 const pose=q=>{const [x,z]=poleOf(q);return [x-18,ground(x,z),z+176,q[3]*deg]}
 parasols(set.group,light,'white',groveShades.filter(q=>!q[4]).map(q=>[...pose(q),q[2]/4.9,1.04]),'静けさの森の北・白い柱の傘')
 sideParasols(set.group,light,groveShades.filter(q=>q[4]).map(q=>[...pose(q),[3],.98]),'静けさの森の北・片持ちの傘')
 tableParts(set.group,light,'desk',desks,'静けさの森の北・木の卓');tableParts(set.group,light,'stool',stools,'静けさの森の北・合板の二人掛け')
 return set
}
