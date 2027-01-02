// セルビア館の前の一段高い赤茶の床。描く面と、歩く高さを同じ三角形から作る。
// 位置: 360度実写84（立ち位置 X-234.7 Z-135.4、目の高さ1.5m）と、リングの上から写した来場者の写真 2025-05-30（撮影者 Midoka2、立ち位置を14点で解いた物）を、
// 大阪市の2025年の空中写真に重ねて読んだ。誤差は約0.5m。段、斜面、点字の線の並びは来場者の写真 2025-09-30（《Writer Setagaya》）と実写84。
// 高さ: 実写84では0.28〜0.38m。扉から段なしで入れる床なので、館内の一階の床と同じ0.28mにした。
import * as T from './lib/three.module.min.js'
export const L=.28
// 床の材質を替えたので、同じ場所の以前の見え方（赤茶、滑らかな灰色）に画面の画素で合わせた値。色は変えていない（検査/見え方の比較.py）。
export const red=[.430,.181,.157],pale=[.70,.74,.79],grey=[.505,.535,.640],isle=[.401,.417,.481]
// 西の口: 左が斜面、右が2段の段。mouth は口の線、mid は斜面と段の境。
const M0=[-236.3,-168.7],M1=[-235.6,-166.6],P0=[-236.01,-167.85],go=(p,d,t)=>[p[0]+d[0]*t,p[1]+d[1]*t]
const along=[.823,-.568],rightDir=[.91,-.41],leftDir=[.74,-.67],run=3.7
const inward=p=>(p[0]-M0[0])*.949-(p[1]-M0[1])*.316
const S1=1.55,S2=1.95,C1=go(P0,along,S1/.96),C2=go(P0,along,S2/.96),R1=go(M1,rightDir,S1/.993),R2=go(M1,rightDir,S2/.993),top=go(P0,along,run/.96),side=go(M0,leftDir,run/.914)
const wallEnd=[-232.05,-172.55]
// 南の口: 弧を描く2段。foot が下の段の足元、nose が上の段の足元（右から左へ）。
export const foot=[[-224.55,-153.85],[-225.3,-153.7],[-226.1,-153.85],[-226.9,-154.35],[-227.45,-155.15],[-227.75,-156.2]]
export const nose=[[-224.25,-154.15],[-225.2,-154.05],[-225.95,-154.2],[-226.65,-154.65],[-227.15,-155.4],[-227.68,-156.55]]
// 床の広場側の縁（南の口の左から、西の口の右まで）
export const brim=[[-227.6,-157.9],[-227.85,-159.2],[-229.45,-161.4],[-231.2,-164.1],[-232.1,-165.5],[-232.65,-166.45],[-233.1,-167.1],[-233.6,-167.45]]
const east=[[-213,-150],[-216,-151.2],[-216.81,-151.43],[-221.26,-152.65],[-222,-153.7],[-222.9,-154.05]]
const back=[[-231.9,-172.7],[-229.6,-174.9],[-226.7,-176.3],[-224.7,-176.6],[-224.9,-173.9],[-227.6,-171.5],[-227.6,-169.5],[-224.9,-165.7],[-222.8,-164.6],[-222.6,-161],[-220.3,-158.2],[-216,-153.9],[-213.2,-152.3],[-213.2,-151.3],[-211.6,-150]]
export const deck=[...east,...nose,...brim,R2,C2,top,side,wallEnd,...back]
export const strip=[[-211.6,-150],[-210.3,-147.4],[-208.1,-143.8],[-209.7,-143.8],[-211.6,-147.2],[-213,-150]]
const fall=([,z])=>L*Math.min(1,Math.max(0,1-(z+150)/6.2))
// 広場へ下りるなめらかな灰色の斜面。inner が床の縁、outer が石畳との境。
const slopes=[
 {inner:[M1,R1,R2,...[...brim].reverse(),nose[5],foot[5]],low:[0,0],outer:[M1,[-235.45,-166],[-235.3,-165.4],[-235.05,-164.2],[-234.61,-163.19],[-233.6,-161.69],[-232.6,-160.2],[-231,-158.2],[-229.6,-156.9],[-228.6,-156.25],[-228.1,-156],foot[5]]},
 {inner:[foot[0],nose[0],[-222.9,-154.05],[-222,-153.7],[-221.26,-152.65]],outer:[foot[0],[-224.0,-153.4],[-223.2,-153.05],[-222.4,-152.65],[-221.7,-152.2]]}]
const flat=h=>()=>h
export function pieces(island){
 return [
  {ring:deck,holes:[island],tone:red,h:flat(L)},{ring:island,tone:isle,h:flat(L)},{ring:strip,tone:red,h:fall},
  {ring:[M0,P0,top,side],tone:red,h:p=>L*Math.min(1,Math.max(0,inward(p)/run))},
  {ring:[P0,M1,R1,C1],tone:red,h:flat(.004)},{ring:[C1,R1,R2,C2],tone:red,h:flat(L/2)},
  {ring:[...foot,...[...nose].reverse()],tone:red,h:flat(L/2)}]
}
// 二つの折れ線の間を、長さの割合で結んで張る。
function between(a,b){
 const len=l=>{const s=[0];for(let i=1;i<l.length;i++)s.push(s[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));return s.map(v=>v/s.at(-1))}
 const s=len(a),t=len(b),R=[];let i=0,j=0
 while(i<a.length-1||j<b.length-1){
  if(j>=b.length-1||(i<a.length-1&&s[i+1]<=t[j+1])){R.push([a[i],a[i+1],b[j]]);i++}else{R.push([a[i],b[j+1],b[j]]);j++}
 }
 return R
}
export function triangles(island){
 const R=[],put=(p,q,r,tone)=>{const up=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]);if(Math.abs(up)>1e-5)R.push({t:up>0?[p,q,r]:[p,r,q],tone})}
 for(const {ring,holes=[],tone,h}of pieces(island)){
  const all=[...ring,...holes.flat()].map(p=>[p[0],h(p),p[1]])
  for(const f of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),holes.map(o=>o.map(p=>new T.Vector2(...p)))))put(...f.map(i=>all[i]),tone)
 }
 const rise=p=>[M1,foot[0],foot[5]].includes(p)?0:p===R1?.004:p===R2?L/2:L
 for(const {inner,outer}of slopes){
  const at=p=>[p[0],inner.includes(p)?rise(p):0,p[1]]
  for(const f of between(inner,outer))put(...f.map(at),grey)
 }
 return R
}
// 段の蹴上げと、床の横の立ち上がり [始点, 終点, 下, 上, 色]
export function risers(){
 const R=[],row=(l,a,b,c=red)=>{for(let i=1;i<l.length;i++)R.push([l[i-1],l[i],a,b,c])}
 row([C1,R1],[0,0],[L/2,L/2]);row([C2,R2],[L/2,L/2],[L,L]);row(foot,[0,0],[L/2,L/2]);row(nose,[L/2,L/2],[L,L])
 const y=p=>L*Math.min(1,inward(p)/run)
 row([P0,C1],[0,0],[0,y(C1)]);row([C1,C2],[L/2,L/2],[y(C1),y(C2)]);row([C2,top],[y(C2),L],[L,L])
 row([M0,side],[0,0],[0,L],pale);row([side,wallEnd],[0,0],[L,L],pale)
 for(const [i,j]of[[0,1],[1,2],[3,4],[4,5]])R.push([strip[i],strip[j],[0,0],[fall(strip[i]),fall(strip[j])],red])
 row(east.slice(0,4),[0,0],[L,L])
 return R
}
let cache
// 歩く高さ。範囲の外は undefined。
export function terraceLevel(x,z,island){
 if(x<-236.4||x>-208||z<-176.7||z>-143.7)return
 cache??=triangles(island).map(({t})=>t)
 let best
 for(const [a,b,c]of cache){
  const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]),u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d,w=1-u-v
  if(u<-1e-6||v<-1e-6||w<-1e-6)continue
  const y=u*a[1]+v*b[1]+w*c[1];if(best===undefined||y>best)best=y
 }
 return best
}
export const west={M0,M1,P0,C1,C2,R1,R2,top,side,along,inward,run,wallEnd,rightDir,leftDir,go}
