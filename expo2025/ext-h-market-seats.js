// ウォータープラザマーケットプレイス東の正面の食事場所。白い柱の傘8張、柱を囲む木の長椅子、木の卓と合板の二人掛け。3Dに無かった物。
// 傘の位置と向きは大阪市の2025年の空中写真（会期中、8張とも開いている）から。中心の誤差は約0.3m。
// 椅子の囲み方は協会の360度実写41-0、卓の並びは33-1から。立ち位置は壁の大きな絵の四隅から解いた。
// どちらの実写も会期の後で、傘は空中写真より2〜6m動いている。卓の数と細かい位置は、33-1の並びからの推定。
import {workbench} from './facility-kit.js'
import {benchRows,sunned} from './ext-common-p-bench.js'
import {tableParts} from './ext-common-p-table.js'
import {parasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180,X0=178,Z0=214
// 中心X, 中心Z, 向き（度）, 柱の周り（1=長椅子4台、2=卓4台、0=傘だけ。南の1張の下は、空中写真では見えず、実写では灰色の設備の箱がある）
const shades=[[173.66,201.66,54.6,1],[176.66,205.88,54.6,1],[179.66,210.09,54.6,1],[169.49,204.56,54.6,2],[172.49,208.78,54.6,2],[175.49,212.99,54.6,2],[180.25,220.6,53,1],[186,228.65,53,0]]
const turn=(x,z,a)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return (u,v)=>[x+u*c-v*s,z+u*s+v*c]}
const seats=[],desks=[],stools=[],blocks=[]
for(const [x,z,a,kind]of shades){
 const at=turn(x,z,a);blocks.push([x,z,a,.52,.52])
 // 長椅子は風車の形に、少しずつずらして四角く囲む。
 if(kind===1)for(let i=0;i<4;i++){const p=turn(x,z,a+90*i)(.25,1.42);seats.push([...p,a+90*i]);blocks.push([...p,a+90*i,.89,.2])}
 if(kind===2)for(const v of [-1.5,1.5]){blocks.push([...at(0,v),a,1.28,.62]);for(const u of [-.64,.64]){
  desks.push([...at(u,v),a+90]);stools.push([...at(u,v-.72),a],[...at(u,v+.72),a+180])}}
}
blocks.push([180.28,233.85,56,.82,.3]) // 壁際の設備の箱
export function marketSeatBlocked(x,z){
 if(x<165||x>190||z<197||z>236)return false
 for(const [X,Z,a,h,w]of blocks){const c=Math.cos(a*deg),s=Math.sin(a*deg),p=x-X,q=z-Z;if(Math.abs(p*c+q*s)<h+.2&&Math.abs(q*c-p*s)<w+.2)return true}
 return false
}
export function marketSeats(scene,light,ground){
 const set=workbench(scene,light,'市場の正面の傘と卓',X0,Z0,24,ground).end(),spot=([x,z,a])=>[x-X0,ground(x,z),z-Z0,a*deg]
 benchRows(set.group,light,seats.map(([x,z,a])=>[x-X0,z-Z0,a*deg,'C',sunned,ground(x,z)]),{name:'市場の正面・木の長椅子',auto:true,open:true})
 parasols(set.group,light,'tall',shades.map(spot),'市場の正面・白い柱の高い傘')
 tableParts(set.group,light,'desk',desks.map(spot),'市場の正面・木の卓');tableParts(set.group,light,'stool',stools.map(spot),'市場の正面・合板の二人掛け')
}
