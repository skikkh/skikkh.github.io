// E12。第157回 壁位置.tsv の u,v 系。図面と模型の対応には数十cm単位のずれが残る。
export const centre=-21.55, deck=.028, upper=4.586
// 舞台の前縁。測点図（レイ客席の測点）で連なる縁の外側を 0.5〜1m ごとに読んだ値。頂点は u=-20.1、v=9.98、両端は v=4.65。
const rim=[[-37.3,4.65],[-31.2,4.65],[-29.8,5.05],[-28.5,5.9],[-27.25,6.95],[-26,7.95],[-24.75,8.65],[-23.75,9.12],[-22.75,9.55],[-21.75,9.80],[-20.75,9.95],[-19.75,9.97],[-18.75,9.84],[-17.75,9.54],[-16.75,9.06],[-15.75,8.32],[-14.75,7.5],[-13.75,6.62],[-12.6,5.75],[-11.3,5.05],[-10,4.68],[-4.8,4.65]]
export function apron(u){
 for(let i=1;i<rim.length;i++)if(u<=rim[i][0]){
  const [a,b]=rim[i-1],[A,B]=rim[i],t=Math.max(0,(u-a)/(A-a)),g=k=>{const [x,y]=rim[Math.max(0,k-1)],[X,Y]=rim[Math.min(rim.length-1,k+1)];return (Y-y)/(X-x)*(A-a)}
  const m=g(i-1),n=g(i),q=t*t,c=q*t
  return Math.max(4.65,(2*c-3*q+1)*b+(c-2*q+t)*m+(3*q-2*c)*B+(c-q)*n)
 }
 return 4.65
}
export const monitors=[]
for(const s of [-1,1])for(let j=0;j<2;j++){const u=centre+s*(4.14+2.5*j);monitors.push([u,apron(u)-(j?1.75:2.25),s*.32])}
export const lip=[]
for(let i=-2;i<=2;i++){
 const u=centre+i*2.55
 lip.push([u,apron(u)-.36,Math.atan((apron(u+.2)-apron(u-.2))/.4)])
}
export const stageSteps=[-36.53,-6.65]
// 客席後方の白柱。測点図で円弧が見える２本（v=19.45）。
// 06OC95993・94の床上0.31〜3.55mの円柱断面。上部は外装側の同軸へ接ぐ。
export const railPosts=[[-31.697,19.396],[-13.735,19.472]]
let seats
export function audience(){
 if(seats)return seats
 seats=[]
 // 中央の列は測点図の円弧（背が v=11.45 から 0.95m おき）、通路の位置と左右の傾きも同じ図から。
 // 脚数の配分は催事施設概要 p.10 の計画図。椅子は可動なので、会期中の一脚ごとの位置は確定できない。
 const put=(u,v,a)=>{if(v<17.95&&v>apron(u)+.62&&u>-36.1)seats.push([u,v,a])}
 for(let r=0;r<8;r++)for(let i=0;i<15;i++){const x=(i-7)*.50,y=x+.9;put(-22.05+x,11.27+r*.95-.024*(y-1.4)**2,Math.atan(-.048*(y-1.4)))}
 for(const [s,d0,v0,k,rows] of [[-1,5.45,9.05,.44,10],[1,4.55,10.72,.45,8]])for(let r=0;r<rows;r++)for(let i=0;i<11;i++){
  const d=d0+r*.13+i*.452;put(centre+s*d,v0+r*.95-k*i*.452,-s*Math.atan(k))}
 for(const [s,d0,v0,count] of [[-1,10.75,7.62,[5,9,11,10,10,9,9,8,7,6]],[1,9.95,8.35,[9,10,11,12,12,12,12,12,12,5]]])for(let r=0;r<10;r++)for(let i=0;i<count[r];i++){
  const d=d0+r*.27+i*.425;put(centre+s*d,v0+r*.95-.53*i*.425,-s*Math.atan(.53))}
 return seats
}
// 歩行時に全席を毎回走査しない。椅子が及ぶ0.5mごとの帯へ一度だけ登録する。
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
// ２階の家具と間仕切りは建物の軸 (a,b) で置く。a は海側へ、b は広場側へ正。u,z からは .0623 ラジアン回る。
// 平面図の画素から a=7+(940-x)/34.6、b=9.68-(y-285)/34.3。柱4本の測点とは0.1m以内、竣工写真1の柱とは0.3m以内。
export const tilt=.06223
const C=Math.cos(tilt),S=Math.sin(tilt)
export const plan=(u,z)=>[u*C+z*S,z*C-u*S]
export const local=(a,b)=>[a*C-b*S,a*S+b*C]
// 室内の外周。東壁、広場側のガラス、テラスへのガラス、海側の連窓、南の窓の順。
export const room=[[3.2,14.3],[22.7,14.3],[32.28,0],[20.05,-9.8],[3.2,-9.8]]
export const wallEast=3.38,wallNorth=14.25,wallSouth=-9.66
export const terraceAt=b=>22.75+(14.2-b)*.6703
export const seaAt=b=>32.28+Math.min(0,b)*1.2465
export const limit=b=>Math.min(terraceAt(b),seaAt(b))
// 卓 [a,b,幅,奥行,向き,種類]。種類 0木目の長卓 1木目の小卓 2窓際の濃灰 3ブース。椅子 [a,b,向き,種類]。
// 椅子の種類 0木枠と革帯 1丸い編み 3鉄板焼き 4鮓 5バー。
let dining
const benchRows=[[5.48,7.14,[6.65,5.88]],[4.34,5.11,[4.77]],[2.44,3.86,[3.53,2.75]],[.61,2.04,[1.63,.94]],[-.67,.14,[-.31]],[-2.66,-1.2,[-1.49,-2.3]]]
export function furniture(){
 if(dining)return dining
 const tables=[],chairs=[]
 const half=Math.PI/2
 // 東西に長い相席の卓４台。片側５脚。
 for(const b of [6.41,3.86,1.55,-1]){
  tables.push([22.51,b,3.78,.90,0,0])
  for(const a of [24,23.27,22.6,21.8,20.99])for(const s of [-1,1])chairs.push([a,b+.61*s,s>0?0:Math.PI,0])
 }
 // 長椅子に向かう小卓３列。柱に掛かる席だけ図のとおり詰める。
 for(const [a,d,seat] of [[13.08,-1,13.93],[15.97,1,15.12],[18.56,-1,19.41]])for(const [i,[b,B,at]] of benchRows.entries()){
  if(a<14&&i===1){tables.push([a,4.05,.9,.62,0,1]);chairs.push([seat,4.05,-half,0]);continue}
  tables.push([a,(b+B)/2,.9,B-b,0,1])
  for(const z of a<14&&i===2?[3.38,2.72]:at)chairs.push([seat,z,d*half,0])
 }
 // 広場側のブース３室と、その南の低い腰壁付きの長椅子。
 for(const [a,w] of [[21.58,.9],[19.95,.91],[17.5,1.2],[15.95,1.1],[13.46,.99],[11.85,.98]]){
  tables.push([a,13.16,w,1.02,0,3]);chairs.push([a,12.36,Math.PI,1])
 }
 for(const [a,A,at] of [[21.77,23.27,[22.9,22.15]],[20.58,21.35,[20.97]],[18.3,19.72,[19.35,18.67]],[15.24,16.86,[16.45,15.65]],[14.08,14.85,[14.46]],[12.17,13.7,[13.32,12.55]]]){
  tables.push([(a+A)/2,10.08,A-a,.86,0,1])
  for(const x of at)chairs.push([x,10.76,0,0])
 }
 // 海側の先端を向く４連の卓。
 tables.push([25.8,2.15,.92,3.72,0,1])
 for(const b of [3.41,2.55,1.66,.82])chairs.push([25.1,b,half,0])
 // 窓際。図の６組は建物軸の四角い卓を４脚が囲む。テラス側は２脚ずつ。
 for(const [a,b] of [[30.62,.12],[28.72,-1.28],[26.92,-2.8],[25.1,-4.24],[23.32,-5.66],[21.5,-7.1]]){
  tables.push([a,b,.86,.80,0,2])
  for(const [x,z,r] of [[.72,0,-half],[-.72,0,half],[0,.70,0],[0,-.70,Math.PI]])chairs.push([a+x,b+z,r,1])
 }
 const slant=Math.atan2(-1.492,1)
 for(const [a,b] of [[27.33,5.85],[28.62,3.95],[29.78,2.2]]){
  tables.push([a,b,.52,.52,slant,2])
  for(const s of [-1,1])chairs.push([a+.39*s,b-.58*s,s>0?slant-half:slant+half,1])
 }
 // 鉄板焼き。竣工写真5は端に２脚ずつ、客席側の長辺に４脚。
 for(const a of [8.95,9.95,10.95,11.95])chairs.push([a,-5.62,0,3])
 for(const b of [-6.65,-7.33]){chairs.push([12.63,b,-half,3]);chairs.push([8.27,b,half,3])}
 // 鮓。竣工写真4と平面。直線４、折れた先に４。
 for(const a of [16.6,15.92,15.24,14.56])chairs.push([a,-6.16,0,4])
 const back=Math.atan2(-.8,.6)
 for(const [a,b] of [[17.75,-6.62],[18.14,-7.13],[18.53,-7.64],[18.92,-8.15]])chairs.push([a,b,back,4])
 // バーの背付きハイスツール。通路側４、厨房側４。
 for(const a of [7.62,8.26,8.9,9.54])chairs.push([a,9.03,0,5])
 for(const b of [8.3,7.72,7.14,6.56])chairs.push([5.93,b,half,5])
 return dining={tables,chairs}
}
// 丸柱の芯。平面図の丸印、写真1で見通せる4本、点群で確認。
export const columns=[[7,9.68],[19.94,9.71],[24.9,9.8],[13.5,4.72],[26.36,4.72],[7,-.23],[20.06,-.23],[13.5,-5.06],[20.06,-7.75],[7,-7.72]]
// 立入れない什器の範囲 [a,A,b,B]
export const reception=[9.31,10.03,11.1,13.95],bar=[6.35,10.3,6.45,8.65]
export const buffet=[[6.42,8.16,-.09,4.43],[9.31,10.18,-.53,4.58],[4.4,5.27,-.96,6.33],[5.27,10.32,-2.86,-1.98],[3.5,5.27,-2.86,-2.3]]
export const benches=[[11.95,12.72,-2.86,7.3],[16.45,18.1,-2.86,7.3],[17.78,23.47,8.95,9.62],[11.83,17,8.95,9.62],[26.32,27.2,.1,3.6],[20.64,22.3,-3.45,-2.75]]
export const booths=[[22.46,19.05],[18.46,14.9],[14.3,10.84]]
export const island=[reception,bar,...buffet,...benches,[10.03,10.84,11.1,14.2],[14.3,14.9,12.2,14.2],[18.46,19.05,12.2,14.2],[3.3,6.19,11.28,14.3],[8.65,12.25,-9.6,-6.1],[5.3,7.87,-9.8,-4.4]]
for(const [w,e] of booths)island.push([e,w,13.62,14.2],[e,e+.45,12.45,14.2],[w-.45,w,12.45,14.2])
// 鮓の店内の竹の行灯
island.push([19.62,19.88,-7.31,-7.05])
// 海側・テラス側のガラスは旧来の u,v 式でも参照されるため、同じ線を換算して返す。
const line=(p,q)=>{const [u,z]=local(...p),[U,Z]=local(...q),v=z-.06235*u,V=Z-.06235*U;return x=>v+(x-u)*(V-v)/(U-u)}
export const terraceEdge=line([22.75,14.2],[32.1,.25])
export const waterEdge=u=>Math.max(-9.79,.83065*u-27)
export function nearTable(u,v,a,b,w,d,angle,margin){
 const c=Math.cos(angle),s=Math.sin(angle)
 return Math.abs((u-a)*c+(v-b)*s)<w*.5+margin&&Math.abs((v-b)*c-(u-a)*s)<d*.5+margin
}
// 専門店の箱。北面は通路に面し、鮓の先端は斜めに折れて海側の連窓へ取り付く（写真1の右端の割付と平面図の線が一致）。
export const shopNorth=-4.48,shopCorner=[17.9,-4.48],shopTip=[21.3,-8.79]
export const shopEast=5.36
export const doors=[[7.74,8.54],[13.96,14.86]]
export function counterWall(a,b){
 if(b>shopNorth+.2||a>21.4)return false
 const [x,z]=shopCorner,[X,Z]=shopTip
 if(Math.abs(b-shopNorth)<.2&&a>5.2&&a<x+.12&&!doors.some(([l,r])=>a>l+.1&&a<r-.1))return true
 if(a>x-.15&&a<X+.15){const n=Math.hypot(X-x,Z-z),d=((a-x)*(Z-z)-(b-z)*(X-x))/n;if(Math.abs(d)<.2)return true
  // 斜面の内側に置く空調機
  const t=((a-x)*(X-x)+(b-z)*(Z-z))/n;if(t>.65&&t<2.35&&d<0&&d>-.55)return true}
 if(Math.abs(a-13.2)<.2)return true
 // 客席から入れない厨房側
 if(a>13.2&&a<19.9&&b< -6.5){
  const inner=a<17.4?-6.65:-6.65-(a-17.4)*1.327
  return b<inner+.1&&b>-9.9
 }
 return a>7.8&&a<13.2&&b< -7.75
}
// 絨毯の外周。写真1の寄木の通路と灰紫の敷物の境は平面図の五角形と一致する。
export const rug=[[11.9,-2.86],[11.9,7.2],[24.63,7.2],[28.53,1.66],[20.3,-4.9],[18.7,-2.86]]
export const rugNorth=[[10.84,11.6],[10.84,14.2],[22.7,14.2],[25.65,9.8],[25.65,8.95],[11.9,8.95]]
const inside=(poly,a,b)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [x,z]=poly[i],[X,Z]=poly[j];if((z>b)!==(Z>b)&&a<(X-x)*(b-z)/(Z-z)+x)c=!c}return c}
export function roomFloor(a,b){
 if(b<shopNorth&&a>7.87&&counterInside(a,b))return upper+.008
 return inside(rug,a,b)||inside(rugNorth,a,b)?upper+.009:upper
}
function counterInside(a,b){return a<shopCorner[0]||a<shopCorner[0]+(shopNorth-b)*(shopTip[0]-shopCorner[0])/(shopNorth-shopTip[1])}

// 竣工写真2と出店者の「店内３」。S側の低く深い切欠きがN側へ薄く上がる。t は 0が南端。
export const displaySill=t=>.30+.02*t+.37*t*t
export const displayHead=t=>.63-.25*t+.42*t*t
export function displayRow(){
 return Array.from({length:30},(_,i)=>{
  const t=(i+.5)/30
  return [reception[0]+.10,upper+displaySill(t)+.004,reception[2]+.26+t*2.4,0]
 })
}
