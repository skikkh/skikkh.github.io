// リングサイドマーケットプレイス西の1階3店。D102 Kebab Lab、D103 K-Restaurant & Café、D105 魯園菜館。平面と歩行。
// 座標は market-west-visit-plan.js の [s,t]。躯体は PLATEAU LOD3、柱と戸の位置は協会の平面図、客席の奥行きは
// 店内写真の消失点からの推定（±1m）。D105 は図面では幅8.4mだが、既設の D104・D106 の間の実寸5.8mに納める。
import {F1,plan,pin,gap,kyo} from './market-west-visit-plan.js'
export const FRONT=-16.23,PITCH=17.86/18,mark=j=>-9.5+j*PITCH,CEIL=4.9
export const doors=[
  {name:'Kebab Lab',l:mark(4),m:mark(5),r:mark(6),t:FRONT},
  {name:'K-Restaurant & Café',l:mark(12),m:mark(13),r:mark(14),t:FRONT},
  {name:'魯園菜館',l:kyo.shut.l,m:kyo.shut.m,r:kyo.shut.r,t:kyo.front}
]
// 客席の範囲 [左,右,手前,奥]。奥は注文台の前縁。
export const kebab={l:-9.47,r:-.64,t:FRONT+.06,b:2.6,back:5.7,head:3.05,drop:2.49}
export const korea={l:-.5,r:8.28,t:FRONT+.06,b:2.7,back:6.1,head:3.05,drop:2.52}
export const roen={l:25.42,r:31.2,t:kyo.front+.06,b:7.0,back:9.0,jamb:26.4}
// 仕切り壁の線の柱。平面図の 5.4m 間隔。
export const posts=[[-.86,.15],[-.86,-10.6],[8.12,.15],[8.12,-10.6]]

// --- Kebab Lab。.71m 角の卓を2台つなぎ、両側に2脚ずつ。
export const kTables=[],kChairs=[]
for(let k=0;k<7;k++)for(const [i,s] of [-8.4,-6.4,-3.4,-1.62].entries()){
  const t=-13.9+k*2.2,c=(k*3+i*2)%5
  for(const [j,x] of [s-.356,s+.356].entries()){
    kTables.push([x,t,c===1||c===3&&j?1:0])
    for(const v of [-1,1])kChairs.push([x,t+v*.63,v*Math.PI/2,(k*5+i*3+j+(v>0?2:0))%7<3?0:1])
  }
}
export const tv={s:-1.55,t:.35,a:.5}

// --- K-Restaurant。木の天板の二人卓。左右の壁際は2台をつなぐ。
export const wTables=[],wChairs=[]
const pair=(s,t,n,i)=>{for(let j=0;j<n;j++){const x=s+(j-(n-1)/2)*.63;wTables.push([x,t]);for(const v of [-1,1])wChairs.push([x,t+v*.62,v*Math.PI/2,(i*3+j*2+(v>0?1:0))%5<3?1:0])}}
for(let k=0;k<7;k++){const t=-11.8+k*2;pair(.4,t,2,k);pair(1.92,t,1,k+1);pair(3.0,t,1,k+3)}
for(let k=0;k<5;k++){const t=-7.4+k*1.95;pair(5.05,t,1,k+2);pair(6.1,t,1,k);pair(7.45,t,2,k+4)}
export const high=[[5.75,-9.45],[5.92,-10.35]]
export const banners=[[-9,-7.95],[.35,1.4]]
export const frames=[-4.7,-2.8,-.95,.9]
export const pendants=[[.2,-10.8],[4.9,-10.8],[2.5,-6.7],[7.3,-6.7],[.2,-3],[4.9,-3],[2.5,1.0],[7.3,1.0]]
export const easel=[mark(10)+.5,-15.55]

// --- 魯園菜館。白い布の卓と曲げ木の椅子。
export const rTables=[],rChairs=[]
const cloth=(s,t,n,i)=>{for(let j=0;j<n;j++){const x=s+(j-(n-1)/2)*.76;rTables.push([x,t,(i+j)%3]);for(const v of [-1,1])rChairs.push([x,t+v*.68,v*Math.PI/2,(i+j+(v>0?1:0))%3?0:1])}}
for(const [i,t] of [-3.3,-1.35,1.6,3.6].entries())cloth(26.42,t,2,i)
for(const [i,t] of [-3.3,-1.35,.6,2.45].entries())cloth(30.28,t,2,i+1)
cloth(28.78,-1.0,1,2);cloth(28.78,.95,1,3)
export const column={s:26.07,t:.15}
export const robots=[[25.95,5.05],[25.95,5.85]]
// 奥の右の個室。入口の位置は写真で確かめられず、注文台側の壁に仮に置く。
export const den={l:27.95,r:31.2,t:3.7,b:7.35,h:2.62,gap:[3.86,4.74],table:[29.72,5.72,.86]}
export const denChairs=Array.from({length:10},(_,i)=>{const a=(i+.5)*Math.PI/5;return [den.table[0]+1.14*Math.cos(a),den.table[1]+1.14*Math.sin(a),a]})
export const till={l:26.45,r:27.9,d:.7}
export const plants=[[30.85,-4.95],[27.62,6.62],[25.85,-4.75]]
export const board=[27.62,-4.55]

const M=.24,N=.19
// 近くの家具だけを調べる升目。
const table=()=>{const m=new Map(),cell=(s,t)=>Math.floor(s)+','+Math.floor(t);return {
  put(s,t,w,d=0){for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=cell(s+i,t+j);(m.get(k)??m.set(k,[]).get(k)).push([s,t,w,d])}},
  // d が 0 なら半径 w の円、それ以外は幅 w・奥行 d の箱。
  hit(s,t){for(const [a,b,w,d] of m.get(cell(s,t))??[])if(d?Math.abs(s-a)<w/2+N&&Math.abs(t-b)<d/2+N:(s-a)**2+(t-b)**2<(w+.13)**2)return true;return false}}}
const near=table()
for(const [s,t] of kTables)near.put(s,t,.71,.71)
for(const [s,t] of wTables)near.put(s,t,.62,.7)
for(const [s,t] of rTables)near.put(s,t,.75,.8)
// 椅子の背は座の後ろへ張り出す。円の中心を背の側へ寄せる。
for(const [q,d,w] of [[kChairs,.07,.24],[rChairs,.05,.23],[wChairs,.06,.23],[denChairs,.05,.26]])for(const [s,t,a] of q)near.put(s+d*Math.cos(a),t+d*Math.sin(a),w)
for(const [s,t] of high)near.put(s,t,.37)
for(const [s,t] of robots)near.put(s,t,.3)
for(const [s,t] of plants)near.put(s,t,.24)
for(const [s,t] of posts)near.put(s,t,.34,.34)
near.put(easel[0],easel[1],.62,.5);near.put(board[0],board[1],.5,.45);near.put(column.s,column.t,.44,.44);near.put(mark(10)+.3,-14.75,.5,.5)
near.put(den.table[0],den.table[1],den.table[2])
near.put(mark(10)+.5,FRONT+.36,.98,.1);near.put(roen.l+.24,6.75,.44,.72)
const box=(l,r,a,b,s,t,m=N)=>s>l-m&&s<r+m&&t>a-m&&t<b+m
const rect=(o,s,t)=>s>o.l+M&&s<o.r-M&&t>o.t+M&&t<o.b-M
// 開いた戸は店内側へ直角。
const leaves=(d,s,t,l=.93)=>[d.l,d.r].some(q=>gap([q,d.t],[q,d.t+l],s,t)<.2)
const open=(d,s)=>s>d.l+.21&&s<d.r-.21
// 戸口の線から見た扱い。範囲外 undefined、戸口の前は地面、建具の線は戸の幅だけ通す。
function gate(d,s,t){
  const u=t-d.t
  if(u<-M-.06)return u>-1.9&&open(d,s)?0:undefined
  if(u<M+.06)return open(d,s)?F1:false
  return null
}
function west(s,t){
  const [a,b]=doors,d=s<mark(9)?a:b,o=s<mark(9)?kebab:korea,g=gate(d,s,t)
  if(g!==null)return g
  if(!rect(o,s,t)||leaves(d,s,t)||near.hit(s,t))return false
  return F1
}
function east(s,t){
  const d=doors[2]
  // 26.4 より西の手前は D104 の折返し。
  if(s<roen.jamb&&t<roen.t)return
  const g=gate(d,s,t)
  if(g!==null)return g
  if(!rect(roen,s,t)||leaves(d,s,t)||near.hit(s,t))return false
  // 個室の壁。入口の切れ目だけを通す。
  const {l,r,t:a,b,gap:[p,q]}=den
  if(box(l,r,a,a+.08,s,t))return false
  if(Math.abs(s-l-.04)<.04+N&&t>a-N&&t<b+N&&!(t>p+.16&&t<q-.16))return false
  if(box(l,r,b-.08,b,s,t))return false
  return F1
}
// 目の高さから1階だけを選ぶ。2階と外階段、他の店は undefined のまま返す。
export function access(x,z,eye){
  const h=eye-1.67
  if(!(h>-.6&&h<.9))return
  const [s,t]=plan(x,z)
  if(t<-18.2||t>12.62)return
  if(s>-9.56&&s<8.42)return west(s,t)
  if(s>25.36&&s<31.25&&t>roen.t-2)return east(s,t)
}
// どの店の中か。描画の切り替えに使う。
export const within=(s,y,t)=>y<0||y>4.95?'':t>FRONT&&t<kebab.back+.2?(s>-9.56&&s<mark(9)?'ケ':s>=mark(9)&&s<8.42?'韓':s>25.36&&s<31.25&&t>kyo.front?'魯':''):s>25.36&&s<31.25&&t>kyo.front&&t<roen.back?'魯':''
export {F1,pin}
