// 西ゲート J棟の左端、神戸養蜂場カフェ（J-104）。位置、什器の並び、客が歩ける範囲だけを置く。
// three も画面も使わない。歩行の判定と b44-honey-*.js の形が同じ値を読む。
// a は店先から見て右、q は硝子の面から店内へ、y は上（すべてm）。右の境 a=-31.25 より先は隣の店で、ここでは扱わない。
export const at=[-627.42219,-218.80315,-.83168084,-.55525398]
export const toLocal=(X,Z)=>{const [x,z,a,b]=at;return [a*(X-x)+b*(Z-z),b*(X-x)-a*(Z-z)]}
export const toWorld=(u,q)=>{const [x,z,a,b]=at;return [x+a*u+b*q,z+b*u-a*q]}
export const eyeHeight=1.67,body=.19,floor=.03

// 店の外形。奥行きは既存の後ろの壁（外面 q=11.59、内面 11.456）の手前まで。
export const edge=-31.25,left=-47.93,right=-31.27,deep=11.42
// 硝子の割り。左端 -47.86 から 1.125m おき。戸は2枚分で、両側の硝子の内側へ引き込む。
export const pane=1.125,mullion=i=>-47.86+pane*i
export const door={c:-45.605,l:-46.61,r:-44.74,head:2.366}
// 厨房の台。左が持ち帰り、右が店内の注文口で、間（gap）は従業員の通り口。
// f=天板の前の縁、base=台の前板、plane=上の木の幕板。写真6枚を一緒に解いた値で、画面上の残りは平均1点前後。
export const counter={l:left,r:-38.7,f:6.72,base:6.98,k:7.5,top:1,gap:[-44,-43.35],plane:6.9,fascia:[2.1,2.9]}
// 品書き10枚（左端、間隔、幅、下、上）と、注文口の札2枚（左、右）
export const boards={l:-47.04,step:.77,w:.757,b:2.2,h:2.745},signs={take:[-46.88,-46.02],eat:[-41.72,-40.86],b:1.965,h:2.15}
export const back={q:11,h:2.35}
// 盆と箸箱の作業台、高い卓、ビールの売店と冷風機（管の張り出しまで塞ぐ）、席の案内の札
export const cart={l:-38.34,r:-37.86,f:6.28,k:7.46,top:.85}
export const high={l:-37.5,r:-32.55,f:3.82,k:4.6,top:1,rail:1.5}
export const stand={l:-43.66,r:-41.2,k:4.05,f:1.1,top:.83,cooler:[-44,-43.68,.55,1.05]}
export const notice=[-37.78,4.34]
// 左の壁ぎわ: 黒い什器、案内を貼った立て看板、分別の箱と台、六角形の付いた立て看板
export const leftSide=[left,-47.29,1.22,5.24]
// 持ち帰りの列を分ける柱と白い鎖
export const poles=[[-47.0,4.72],[-47.02,5.4],[-47.0,5.8],[-45.62,4.2],[-45.5,5.19],[-45.4,5.66]]
export const chains=[[0,1],[1,2],[3,4],[4,5]]
export const till=-46.45,eatIn=-41.3,pickup=-39.5

// 白い折り畳みの卓と椅子。卓は [芯a,芯q,向き]（向き0=長手がa、1=長手がq）、椅子は [芯a,芯q,向く角度]。
export const tableSize=[1.62,.6]
export const tables=[[-34.72,7.33,1],[-34.72,8.97,1],[-32.05,6.07,1],[-32.05,7.71,1],[-32.05,9.35,1],[-36.5,2.55,0],[-34.86,2.55,0]]
const PI=Math.PI,chairs=[]
// 角度0は +q を向く。+a を向く椅子は -90度、-a を向く椅子は +90度。
for(const q of [6,6.62,7.12,7.7,8.24,8.67,9.3])chairs.push([-35.55,q,-PI/2])
for(const q of [6.8,7.32,7.86,8.45,8.98,9.5])chairs.push([-34.2,q,PI/2])
for(const q of [7.16,7.7,8.26,8.8,9.34,9.88])chairs.push([-32.56,q,-PI/2],[-31.58,q,PI/2])
for(const q of [5.56,6.08,6.6])chairs.push([-32.56,q,-PI/2],[-31.58,q,PI/2])
for(const a of [-37.02,-36.5,-35.98,-35.38,-34.86,-34.34])chairs.push([a,2.06,0])
export {chairs}
export const chairSize=[.44,.46]

// 客が入れる床の外形
export const room=[[left,.12],[right,.12],[right,back.q],[-38.62,back.q],[-38.62,counter.f],[left,counter.f]]
const box=(l,r,f,k)=>[l,r,f,k]
export const stops=[
 box(stand.l,stand.r,.06,stand.k),box(-44,-43.6,.36,1.06),box(-44.21,-44,.6,.75),box(...leftSide),box(cart.l,cart.r,cart.f,cart.k),box(high.l,high.r,high.f,high.k),box(notice[0]-.15,notice[0]+.15,notice[1]-.15,notice[1]+.15),
 ...tables.map(([a,q,t])=>{const [w,d]=t?[tableSize[1],tableSize[0]]:tableSize;return box(a-w/2,a+w/2,q-d/2,q+d/2)}),
 ...chairs.map(([a,q,r])=>{const [w,d]=chairSize,s=Math.abs(Math.sin(r))>.5;return s?box(a-d/2,a+d/2,q-w/2,q+w/2):box(a-w/2,a+w/2,q-d/2,q+d/2)}),
 // 左の壁の柱形と報知器、幕板の左端から下がるマンゴーの飾り
 box(left,-47.84,5.62,5.95),box(left,-47.84,6.1,6.36),box(left,-47.5,6.59,6.72),
 // 右の壁と、壁ぎわの椅子の間は人が入れない細い隙間
 box(-31.4,right,5.3,10.2)
]
function inside(list,x,d){
 let hit=false
 for(let i=0,j=list.length-1;i<list.length;j=i++){
  const [a,b]=list[i],[c,e]=list[j]
  if((b>d)!==(e>d)&&x<(c-a)*(d-b)/(e-b)+a)hit=!hit
 }
 return hit
}
// 外形はすべて座標軸に平行なので、身幅の分だけ離れているかは四方の点で分かる。
const clear=(a,q)=>inside(room,a-body,q-body)&&inside(room,a+body,q-body)&&inside(room,a-body,q+body)&&inside(room,a+body,q+body)
// 柱の台座と、柱の間の鎖
function roped(a,q){
 if(a>-44.9||a<-47.4||q<3.9||q>6.2)return false
 if(poles.some(([x,d])=>(a-x)**2+(q-d)**2<.07))return true
 return chains.some(([i,j])=>{const [x,d]=poles[i],u=poles[j][0]-x,v=poles[j][1]-d,t=Math.min(1,Math.max(0,((a-x)*u+(q-d)*v)/(u*u+v*v)));return (a-x-t*u)**2+(q-d-t*v)**2<.036})
}
const gate=door.r-door.l,mid=(door.l+door.r)/2
export const inDoor=a=>Math.abs(a-mid)<gate/2-body-.02
/* 歩ける範囲。true=通れる、false=通れない、undefined=この店は関与しない（会場の判定に任せる）。
 open: 戸と硝子が開いて店内が付いているか。閉じている間は戸の面を通さず、店内の床だけは残す。 */
export function way(a,q,open=true){
 if(a<left-.25||a>edge||q> deep+.17||q<=-1.12)return
 if(q<=.34){
  if(inDoor(a))return open?true:q>-.35?false:undefined
  return q>-.3?false:undefined
 }
 // 敷居を越えてすぐは戸の両脇の柱だけが相手。店内の外形の手前の辺は数えない。
 if(!(inDoor(a)&&q<.6)&&!clear(a,q))return false
 for(const [l,r,f,k] of stops)if(a>l-body&&a<r+body&&q>f-body&&q<k+body)return false
 return !roped(a,q)
}
// 床の高さ。舗装から敷居まで 50cm かけて3cm上がり、店内は平ら。
export const height=q=>q> -.62?floor*Math.min(1,(q+.62)/.5):0

// 点検と案内に使う道順。戸から持ち帰りの口、店内の口、受け取り、客席の奥、高い卓の両側、窓ぎわ、戸へ戻る。
export const route={
 outside:[door.c,-2],threshold:[door.c,0],mat:[door.c,.75],lane:[-46.3,3.7],order:[till,6.3],turn:[-45.0,6.24],eat:[eatIn,6.3],pickup:[pickup,6.3],bend:[-38.75,5.7],aisle:[-36.75,5.5],
 seats:[-36.5,8.4],end:[-36.4,10.6],inner:[-33.38,10.6],innerFront:[-33.38,5.0],high:[-35.4,5.0],round:[-32.2,4.92],side:[-31.9,3.6],windowEnd:[-32.4,1.2],window:[-38.4,1.2],front:[-39.6,4.9],lead:[-44.4,4.9]
}
