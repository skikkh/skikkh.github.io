// P02 マレーシア館の館内座標と通行。右がu、奥（北）から手前（南）がv。単位m。
// 設計者公表の1階・2階平面（1画素0.0411126m）を既存外殻の角5点へ合わせた。残差は最大0.08m。
// 1階図の画素(617,342)、2階図の画素(609,272)を原点とする。
export const Y1=.06,Y2=4.94,RISE=(Y2-Y1)/32
const turn=5.1157541*Math.PI/180
export const COS=Math.cos(turn),SIN=Math.sin(turn),OX=197.3225,OZ=-145.7026
export const toLocal=(x,z)=>[(x-OX)*COS+(z-OZ)*SIN,(z-OZ)*COS-(x-OX)*SIN]
export const toWorld=(u,v)=>[OX+u*COS-v*SIN,OZ+u*SIN+v*COS]
const mix=(a,b,t)=>a+(b-a)*t
// 吹き抜け。階段2は東端から北・西・南を回る。a,b は内側の手摺、A,B は外側の壁。
export const VOID={u:28.86,v:12.33,a:5.24,b:2.65,A:7.2,B:4.75}
export const DRUM={A:8.55,B:5.3}
export const ring=(k,t)=>{
 const f=-t*Math.PI/180
 return [VOID.u+mix(VOID.a,VOID.A,k)*Math.cos(f),VOID.v+mix(VOID.b,VOID.B,k)*Math.sin(f)]
}
function spread(from,to,n){
 // 踏面の奥行きが揃うよう、中央の線の長さで等分する。
 const m=240,run=[0]
 let last=ring(.5,from)
 for(let i=1;i<=m;i++){
  const p=ring(.5,mix(from,to,i/m));run.push(run[i-1]+Math.hypot(p[0]-last[0],p[1]-last[1]));last=p
 }
 const out=[from]
 for(let j=1,i=0;j<n;j++){
  const target=run[m]*j/n
  while(run[i+1]<target)i++
  out.push(mix(from,to,(i+(target-run[i])/(run[i+1]-run[i]))/m))
 }
 return [...out,to]
}
// 角度は東を0とし北回りの度数。中間の踊り場は西端。
export const upper=spread(23,163,16),lower=spread(197,339,16)
export const treads=[]
for(let i=0;i<16;i++)treads.push([upper[i],upper[i+1],Y2-(i+1)*RISE])
treads.push([163,197,Y2-16*RISE])
for(let i=0;i<16;i++)treads.push([lower[i],lower[i+1],Y2-(17+i)*RISE])
export function around(u,v){
 const x=u-VOID.u,z=v-VOID.v
 let lo=-1,hi=2
 for(let i=0;i<26;i++){
  const k=(lo+hi)/2,a=mix(VOID.a,VOID.A,k),b=mix(VOID.b,VOID.B,k)
  if((x/a)**2+(z/b)**2>1)lo=k;else hi=k
 }
 const a=mix(VOID.a,VOID.A,lo),b=mix(VOID.b,VOID.B,lo)
 return [lo,((Math.atan2(-z/b,x/a)*180/Math.PI)+360)%360]
}
// 2階の床が吹き抜けの東側へ張り出す縁。平面図の円弧を読んだ点列（v,u）。
export const lip=[[11.3,33.68],[12.4,34.15],[13.6,34.28],[14.8,33.5],[16,31.9],[16.6,30.9],[17.02,29.9]]
export function lipAt(v){
 if(v<=lip[0][0])return 0
 for(let i=1;i<lip.length;i++)if(v<=lip[i][0]){
  const [a,p]=lip[i-1],[b,q]=lip[i]
  return mix(p,q,(v-a)/(b-a))
 }
 return 99
}
// 既存の外階段の段鼻。北側端u,v・南側端u,v・その段の高さ。b13の踏面から読んだ値。
export const outside=[
 [35.99,26.12,32.5,29.63,.228],[35.54,25.73,32.2,29.09,.378],[35.08,25.34,31.9,28.55,.527],[34.63,24.95,31.6,28,.677],
 [34.17,24.56,31.29,27.47,.827],[33.72,24.17,30.93,26.98,.977],[33.26,23.78,30.56,26.5,1.127],[32.81,23.39,30.14,26.07,1.277],
 [32.32,23.03,29.71,25.66,1.427],[31.8,22.71,29.24,25.29,1.577],[31.28,22.38,28.74,24.94,1.727],[30.76,22.06,28.21,24.63,1.877],
 [30.24,21.73,27.65,24.34,2.027],[29.72,21.41,27.04,24.11,2.177],[29.2,21.09,26.42,23.89,2.327],[28.61,20.84,25.74,23.72,2.477],
 [23.25,20.83,23.25,23.59,2.631],[22.65,20.83,22.64,23.64,2.785],[22.05,20.83,22.04,23.69,2.939],[21.45,20.83,21.45,23.76,3.093],
 [20.85,21,20.84,23.84,3.247],[20.25,21.2,20.24,23.93,3.401],[19.65,21.39,19.64,24.03,3.555],[19.05,21.59,19.04,24.15,3.709],
 [18.45,21.79,18.45,24.27,3.863],[17.85,21.99,17.84,24.43,4.017],[17.25,22.19,17.24,24.58,4.172],[16.64,22.38,16.64,24.76,4.325],
 [16.05,22.58,16.04,24.94,4.479],[15.44,22.78,15.44,25.15,4.634],[14.85,22.98,14.84,25.36,4.788],[14.23,23.18,14.23,25.59,4.94]
]
// 進歩の道。半円筒の中心・半幅・起拱の高さと、斜めに切れた両側の口。
export const PASSAGE={v:5.05,r:1.85,spring:2.05,entry:v=>13.9+.449*(v-7),exit:v=>21.6-.9*(v-7)}
// 1階のガラス面。来場者の出入口は平面図の赤い印2か所。
export const GLAZING={a:[6.7,25.66],b:[21.35,20.83],c:[28.8,20.84],top:2.75}
export const frontV=u=>u<21.35?25.66-.32969*(u-6.7):u<28.8?20.835:u<32.61?20.84+.6247*(u-28.8):u<38.96?23.22+.8583*(u-32.61):u<43.78?28.68:28.68-(u-43.78)
export const DOORS=[8.43,12.25]
export const ENTRY2={from:7.73,to:12.38,door:[8.95,11.1],v:22.6,top:7.62}
// 壁は造形と歩行の両方で使う。[u0,v0,u1,v1,下端,上端,厚み,色,仕上げ]。高さは各階の床から。
const dark=0x3a3b41,ink=0x343849,white=0xe9e5dd,tan=0x54433d
export const walls2=[
 [.5,7.55,10.44,7.55,0,5.1,.16,dark,0],[10.44,2.5,10.44,7.63,0,5.1,.16,dark,0],[10.4,2.5,28.6,2.5,0,5.1,.16,dark,0],
 [.5,7.55,.5,22.4,0,5.1,.16,dark,0],[.5,22.38,7.73,22.38,0,5.1,.16,dark,0],[12.38,22.38,13.5,22.38,0,5.1,.16,dark,0],
 [13.5,7.03,13.5,22.54,0,4,.2,dark,0],[13.5,7.12,21.62,7.12,0,5.1,.14,dark,0],
 [28.55,2.5,28.55,7.6,0,5.1,.16,dark,0],[35.42,10.52,46.3,10.52,0,5.1,.16,ink,0],
 [13.6,22.64,21.3,20.42,0,5.1,.16,ink,0],[21.25,20.42,28.7,20.42,0,5.1,.16,ink,0],[28.65,20.4,32.35,22.72,0,5.1,.16,ink,0],
 [32.35,22.72,38.8,28.25,0,5.1,.16,ink,0],[38.8,28.25,43.6,28.25,0,5.1,.16,ink,0],[43.6,28.25,46.3,25.6,0,5.1,.16,ink,0],
 [46.3,10.5,46.3,25.6,0,5.1,.16,ink,0],[36.6,17.2,36.6,22.9,0,4,.18,ink,0],[38.72,17.5,43.1,17.5,0,4.2,.18,ink,0]
]
export const walls1=[
 [.62,14.5,.62,20,0,4.56,.16,tan,0],[.6,20,6.65,20,0,4.56,.16,tan,0],[6.65,20,6.65,25.5,0,4.56,.16,tan,0],
 [.6,11.8,.6,14.5,0,4.56,.16,tan,0],[.6,11.8,6.7,11.8,0,4.56,.16,tan,0],[6.7,9.55,6.7,11.88,0,4.56,.16,tan,0],
 [6.7,9.55,19.6,9.55,0,4.56,.16,tan,0],[19.6,7,19.6,9.6,0,4.56,.16,tan,0],[19.6,7,22.82,7,0,4.56,.16,tan,0],[22.82,7,22.82,9.35,0,4.56,.16,tan,0],
 [28.4,17.55,36.7,17.55,0,4.56,.16,dark,0],[38.9,17.55,43.1,17.55,0,4.56,.16,dark,0],[36.55,17.55,36.55,20.1,0,4.56,.16,dark,0],[36.55,22.9,36.55,26.5,0,4.56,.16,dark,0],
 [28.7,20.62,32.35,22.82,0,4.56,.16,dark,0],[32.35,22.82,38.8,28.3,0,4.56,.16,dark,0],[38.8,28.3,43.6,28.3,0,4.56,.16,dark,0],[43.6,28.3,46.3,25.65,0,4.56,.16,dark,0],
 [46.3,17.55,46.3,25.65,0,4.56,.16,dark,0],[35.42,10.68,46.3,10.68,0,4.56,.16,white,0],[46.3,10.7,46.3,14.1,0,4.56,.16,white,0],
 [35.5,14.12,36.62,14.12,0,4.56,.16,white,0],[36.62,14.1,36.62,17.6,0,4.56,.16,white,0]
]
// 2階入口の自動扉の両脇にある固定ガラス
const fixed2=[[7.73,22.45,8.95,22.45,0,0,.1],[11.1,22.45,12.38,22.45,0,0,.1]]
export const columns2=[[6.29,20.3],[21.3,7.35],[21.3,10.3],[21.3,14.3],[21.3,20.12],[28.86,20.12],[36.3,14.3],[36.4,17.3]]
export const columns1=[[13.85,14.35],[13.85,22.75],[21.35,20.25],[28.86,20.3],[6.4,14.4],[13.85,9.35]]
// 家具・展示の占有範囲 [u0,v0,u1,v1]
export const things2=[
 [4.2,12.3,8.4,16.3],[.5,8,2.05,22.3],[12.15,8.7,13.5,22.3],
 [2.05,9.3,3.25,11.2],[2.05,12.6,3.15,14.4],[2.05,16.1,3.3,18.4],[11.05,10.1,12.15,12.5],[11,14.1,12.15,16],[11,17,12.15,18.9],[11.45,20,12.1,21.1],
 [38.95,20.05,44.25,25.15],[43.1,14.05,46.3,17.6]
]
export const things1=[
 [6.7,9.55,18.6,11.95],[.6,11.8,6.6,14.5],[14.3,14.3,14.95,19.15],[16.4,14.15,17.5,18.25],[17.5,15.4,18.3,18.25],[18.3,16.9,19.45,18.25],
 [18.75,13.3,19.45,14.6],[19.1,14.6,20,15.7],[19.6,15.7,20.5,16.75],[15.75,20.35,18.6,21.65],[17.8,19.85,20.5,20.65],[21.75,19.55,24.65,20.05],
 [2.35,16.7,4.2,17.95],[43.1,14.05,46.3,17.6],[32.5,14.12,36.6,17.6]
]
export const tables=[]
for(const u of [8.9,10.8,12.7])for(const v of [14.8,17.2,19.6])tables.push([u,v])
for(const [u,v] of tables)things1.push([u-.62,v-.95,u+.62,v+.95])
// 湾曲した壁。2階の技術展示の映像壁と、1階の持続可能性の映像面。
// 2階の壁は、柱と南壁から撮影位置を逆算した施工写真2・5の足元の線で決めた。南西は半径4.85mの円弧、北は施工写真1の画面の方向。
export const techWall=[[15.1,8.2],[15.1,9.3],[15,10.3],[14.78,11.3],[14.42,12.3],[14,13.2]]
for(let i=0;i<=16;i++){const t=(188-i*4.95-i*.6)*Math.PI/180;techWall.push([18.5+4.85*Math.cos(t),14.8+4.85*Math.sin(t)])}
techWall.push([19.1,19.83],[20.6,20.17],[21.4,20.3])
const techEdge=v=>{for(let i=1;i<techWall.length;i++){const [a,p]=techWall[i-1],[c,q]=techWall[i];if(v<=q)return a+(c-a)*(v-p)/(q-p)}return 21.4}
// 柱に添えて立つ、縁の光る金属の板 [u,v,u,v,下,上,厚み]
export const fins=[[20.56,10.41,20.66,10.84,0,4.4,.09],[19.63,13.69,20.06,13.76,0,4.4,.09],[21.17,15.92,21.56,15.71,0,4.4,.09],[20.14,18.89,20.32,19.06,0,3.5,.09]]
export const theatre=[]
for(let i=0;i<=30;i++){
 const f=i/30*Math.PI/2
 theatre.push([38.1+7.75*Math.max(0,Math.cos(f))**.86,18.25+9.45*Math.sin(f)**.86])
}
const region2=[[.5,7.55],[10.44,7.55],[10.44,2.5],[28.55,2.5],[28.55,10.52],[46.3,10.52],[46.3,25.6],[43.6,28.25],[38.8,28.25],[32.35,22.72],[28.68,20.42],[21.3,20.42],[13.56,22.65],[13.56,22.38],[.5,22.38]]
const region1=[[.62,14.5],[6.7,14.5],[6.7,9.55],[19.6,9.55],[19.6,7],[22.82,7],[22.82,7.5],[35.45,7.5],[35.45,10.68],[46.3,10.68],[46.3,25.65],[43.6,28.3],[38.8,28.3],[32.35,22.82],[28.7,20.72],[21.35,20.83],[6.7,25.66],[6.7,20],[.62,20]]
const terrace=[[.35,22.95],[13.25,22.95],[13.3,23.72],[14.3,23.4],[14.3,28.2],[2.95,28.2],[.35,25.7]]
// 建物の外周。来場者区画でない裏方の室もここまでは壁として扱う。
const shell=[[0,0],[46.68,0],[46.68,25.78],[43.78,28.68],[38.96,28.67],[32.61,23.22],[28.8,20.84],[21.35,20.83],[6.7,25.66],[6.7,26.17],[3.29,26.17],[3.29,23.14],[0,23.14]]
export {region1,region2,terrace}
function within(poly,u,v){
 let r=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)r=!r
 }
 return r
}
function away(u,v,a,b,c,d){
 const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/(x*x+y*y)))
 return Math.hypot(u-a-t*x,v-b-t*y)
}
const near=(list,u,v,pad)=>list.some(w=>away(u,v,w[0],w[1],w[2],w[3])<w[6]/2+pad)
const boxed=(list,u,v,pad)=>list.some(([a,b,c,d])=>u>a-pad&&u<c+pad&&v>b-pad&&v<d+pad)
const beside=(line,u,v,pad)=>line.some((p,i)=>i&&away(u,v,...line[i-1],...p)<pad)
const square=([a,b])=>[a-.32,b-.32,a+.32,b+.32]
const posts2=columns2.map(square),posts1=columns1.map(square),PAD=.24
// 一段目の天端は会場の舗装から0.228m。蹴上0.15mの設計に合わせ、階段下の舗装を緩く擦り付ける。
export const APRON={reach:1.9,rise:.078}
function outer(u,v){
 // 段の両脇は手摺の内側だけ。
 for(let i=0;i<outside.length-1;i++){
  const [a,b,c,d,h]=outside[i],[e,f,g,k]=outside[i+1]
  if(within([[mix(a,c,.075),mix(b,d,.075)],[mix(a,c,.925),mix(b,d,.925)],[mix(e,g,.925),mix(f,k,.925)],[mix(e,g,.075),mix(f,k,.075)]],u,v))return h
 }
}
export function second(u,v){
 // 展示入口の自動扉だけが外の踊り場へ抜ける。
 if(u>9.12&&u<10.93&&v>21.9&&v<23.05)return true
 if(!within(region2,u,v))return false
 const [k,t]=around(u,v)
 if(k<1.05){
  // 東側は床が張り出す。それ以外の縁は手摺の外。
  if(t>=23&&t<=285)return false
  if(k<.06||(v>11.3&&u<lipAt(v)+PAD))return false
 }
 if(near(walls2,u,v,PAD)||near(fixed2,u,v,PAD)||boxed(posts2,u,v,PAD)||boxed(things2,u,v,PAD))return false
 // 進歩の道は筒の内側だけ、両口の外は開放。
 if(v<7.05){
  const tube=u>PASSAGE.entry(v)-.05&&u<PASSAGE.exit(v)+.05
  if(tube&&Math.abs(v-PASSAGE.v)>PASSAGE.r-.3)return false
  if(v<PASSAGE.v-PASSAGE.r&&Math.min(Math.abs(u-PASSAGE.entry(v)),Math.abs(u-PASSAGE.exit(v)))<.35)return false
 }
 if(near(fins,u,v,PAD)||u<21.4&&u>13.5&&v>8.2&&(u<techEdge(v)||beside(techWall,u,v,.36)))return false
 return true
}
export function first(u,v){
 const line=(v-frontV(u))*(u<21.35?.9497:1)
 // ガラス面の出入口2か所。扉は会期中の開いた状態。
 if(DOORS.some(d=>Math.abs(u-d)<.72)&&Math.abs(line)<.6)return true
 if(line>-.3||!within(region1,u,v))return false
 const [k,t]=around(u,v)
 if(k<1.03){
  // 樹の台座と赤い綱、下側の階段の下は入れない。東の開口から吹き抜けの床へ入る。
  if(((u-VOID.u)/2.95)**2+((v-VOID.v)/2.25)**2<1||(t>140&&t<338.5))return false
  return k<.94||(v>10.95&&v<13.85)
 }
 if(u<VOID.u&&((u-VOID.u)/8.3)**2+((v-VOID.v)/5.27)**2<1.06)return false
 if(u>=VOID.u&&u<35.45&&v<17.6)return false
 if(near(walls1,u,v,PAD)||boxed(posts1,u,v,PAD)||boxed(things1,u,v,PAD))return false
 if(u>36.6&&v>17.6){
  if(beside(theatre,u,v,.45))return false
  if(u>38.1&&v>18.25&&((u-38.1)/7.75)**(2/.86)+((v-18.25)/9.45)**(2/.86)>1)return false
 }
 return true
}
export function stairs(u,v){
 const [k,t]=around(u,v)
 if(k<.1||k>.92||t<23||t>339)return
 for(const [a,b,h] of treads)if(t>=a&&t<=b)return h
}
// 戻り値: 数値=床、false=壁や什器、undefined=この館の範囲外。eye は目の高さ（床+1.67m）。
export function level(x,z,eye){
 if(!(x>192&&x<247&&z>-148&&z<-109))return
 const [u,v]=toLocal(x,z),foot=eye-1.67
 let best,gap=.75
 const offer=h=>{const d=Math.abs(h-foot);if(d<gap){gap=d;best=h}}
 const out=outer(u,v)
 if(out!==undefined)offer(out)
 if(foot>3.6&&within(terrace,u,v)&&!boxed([[3.05,22.3,6.95,26.45]],u,v,.05))offer(Y2)
 const s=stairs(u,v)
 if(s!==undefined)offer(s)
 if(foot>4&&second(u,v))offer(Y2)
 if(foot<1.2){
  const line=v-frontV(u)
  if(first(u,v))offer(line>.05?0:Y1)
  // 前庭の格子はガラス面と階段の脇を太く塞ぐため、建物から2m余りだけ実際の舗装へ戻す。
  if(u>6.95&&u<19.2&&line>.3&&line<2.45)offer(0)
  const n=(u-34.245)*.7092+(v-27.875)*.705,w=(u-34.245)*.705-(v-27.875)*.7092
  if(n>=0&&n<APRON.reach&&Math.abs(w)<2.05)offer(APRON.rise*(1-n/APRON.reach))
 }
 if(best!==undefined)return best
 if(within(shell,u,v))return false
 // 階段や踊り場の上から縁を越えて落ちない。
 if(foot>.5&&u>-.6&&u<37&&v>19.5&&v<30.5)return false
}
