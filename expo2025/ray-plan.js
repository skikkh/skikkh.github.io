// E12。第157回 壁位置.tsv の u,v 系。図面と模型の対応には数十cm単位のずれが残る。
export const centre=-21.55, deck=.028, upper=4.586
export function apron(u){
 const s=Math.min(1,Math.abs(u-centre)/10.3)
 return 3.18+5.3*Math.pow(1-s*s,1.62)
}
export const monitors=[]
for(const s of [-1,1])for(let j=0;j<2;j++)monitors.push([centre+s*(4.14+2.5*j),j?4.64:6.04,s*.32])
export const lip=[]
for(let i=-2;i<=2;i++){
 const u=centre+i*2.55
 lip.push([u,apron(u)-.34,-.291*i])
}
export const stageSteps=[-36.53,-6.65]
export const railPosts=[-34.63,-26.95,-11.42,-5.76]
let seats
export function audience(){
 if(seats)return seats
 seats=[]
 // 催事施設概要 p.10 の平面。中央と両翼を各通路で分割。
 // 端の短い列、車椅子用の余白は計画図から。可動椅子一脚ごとの会期位置は不明。
 for(let r=0;r<9;r++){
  const count=11+Math.floor(r/3)
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*.478
   seats.push([centre+x,10.15+r*.966-.013*x*x,Math.atan(-.026*x)])
  }
  for(const side of [-1,1]){
   const n=r===8?4:count
   for(let i=0;i<n;i++){
    const d=3.50+r*.067+(r===8?3.94:0)+i*.463
    seats.push([centre+side*d,9.92+r*.969-.255*(d-3.5)-.009*(d-5.5)**2,-side*.269])
   }
  }
 }
 for(const side of [-1,1])for(let r=0;r<10;r++){
  const n=side<0?[11,11,11,10,9,8,7,6,5,4][r]:[10,11,11,11,12,12,12,12,12,12][r]
  for(let i=0;i<n;i++){
   const d=9.47+r*.245+i*.425
   seats.push([centre+side*d,7.68+r*.924-.52*i*.425,-side*.485])
  }
 }
 return seats
}
// 歩行時に503席を毎回走査しない。椅子が及ぶ0.5mごとの帯へ一度だけ登録する。
let rows
export function chairAt(u,v){
 if(v<4.8||v>18.42)return false
 if(!rows){
  rows=Array.from({length:38},()=>[])
  for(const seat of audience()){
   for(let j=Math.floor((seat[1]-.334)*2);j<=Math.floor((seat[1]+.334)*2);j++)rows[j].push(seat)
  }
 }
 return rows[Math.floor(v*2)].some(([a,b])=>Math.abs(a-u)<.35&&Math.abs(b-v)<.334)
}
// 天板と椅子の向き（ラジアン）、範囲は通行判定でも共用する。
let dining
export function furniture(){
 if(dining)return dining
 const tables=[],chairs=[]
 for(const u of [12.75,15.56,18.38]){
  tables.push([u,2.73,.91,7.16,0])
  for(let j=0;j<9;j++)for(const side of [-1,1])
   chairs.push([u+.79*side,-.43+j*.79,-side*Math.PI/2,0])
 }
 for(const v of [6.62,4.18,1.74,-.70]){
  tables.push([22.53,v,2.45,.85,0])
  for(const x of [-.68,.68])for(const side of [-1,1])
   chairs.push([22.53+x,v+.72*side,side===1?0:Math.PI,0])
 }
 // 海側の小卓と丸い編み椅子。海に沿う斜辺と平行。
 const angle=Math.atan(.83065),c=Math.cos(angle),s=Math.sin(angle)
 for(let k=0;k<6;k++){
  const u=22.36+1.652*k,v=.83065*u-27+1.88
  tables.push([u,v,.88,1.15,angle])
  for(const side of [-1,1])for(const d of [-.317,.317])
   chairs.push([u+c*.79*side-s*d,v+s*.79*side+c*d,angle-side*Math.PI/2,1])
 }
 // 窓と反対の長椅子の前の小卓
 for(const side of [-1,1])for(let j=0;j<5;j++){
  const u=13.83+j*1.55,v=side<0?9.776:12.713
  tables.push([u,v,1.194,.682,0])
  for(const dx of [-.306,.306])chairs.push([u+dx,v-side*.603,side<0?0:Math.PI,2])
 }
 // ７月の営業資料。鉄板焼きと鮓はそれぞれカウンター沿いと返しに椅子。
 for(const [u,type] of [[10.15,3],[16.65,4]]){
  for(let i=0;i<6;i++)chairs.push([u+(i-2.5)*.656,-6.487,0,type])
  for(let j=0;j<2;j++)chairs.push([u+2.462,-7.36-.681*j,-Math.PI/2,type])
 }
 return dining={tables,chairs}
}
export const columns=[[10.1,7.65],[19.84,7.65],[25.55,2.4],[19.84,-4.35],[10.1,-4.35]]
export const island=[[9.2,10.96,1.05,7.1],[13.22,20.72,8.65,9.38],[12,21.62,13.12,14.21],[4.49,6.96,-9.74,-4.98],[7.91,12.27,-8.295,-6.96],[14.41,18.77,-8.295,-6.96]]
export const terraceEdge=u=>14.24-(u-22.58)*1.486
export const waterEdge=u=>Math.max(-9.79,.83065*u-27)
export function nearTable(u,v,a,b,w,d,angle,margin){
 const c=Math.cos(angle),s=Math.sin(angle)
 return Math.abs((u-a)*c+(v-b)*s)<w*.5+margin&&Math.abs((v-b)*c-(u-a)*s)<d*.5+margin
}
// カウンター専門店と客席の間の建具。鮓の角のみ斜めに納める。
export function counterWall(u,v){
 if(v> -4.66||u>20.96)return false
 if(Math.abs(v+4.94)<.257&&u<19.24&&!(u>7.264&&u<8.18||u>13.996&&u<14.889))return true
 if(Math.abs(u-13.39)<.203||u<7.134)return true
 if(u>19.1&&Math.abs(v+4.94+1.64*(u-19.24))<.38)return true
 if(v< -7.0&&Math.abs(u-20.53)<.22)return true
 return false
}

export const rug=[[11.06,-1.79],[11.06,7.56],[23.9,7.56],[26.98,2.34],[22.89,-2.24]]
export function roomFloor(u,v){
 if(v< -4.976&&u>=7.01&&u<20.53)return upper+.007
 if(u<11.06||u>26.98||v< -2.24||v>7.56)return upper
 for(let i=0;i<rug.length;i++){
  const [x,z]=rug[i],[X,Z]=rug[(i+1)%rug.length]
  if((X-x)*(v-z)>(Z-z)*(u-x))return upper
 }
 return upper+.011
}

// 出店者の「店内３」。受付側の窪みの下端と、そこに並ぶ瓶の相対位置。
export const displaySill=t=>.298+.137*(2*t-1)**2+.124*t
export function displayRow(){
 return Array.from({length:30},(_,i)=>{
  const t=(i+.5)/30
  return [10.904,upper+displaySill(t),5.886-t*3.65,0]
 })
}
