// サウジアラビア館の西の棟（31-2）の屋上。白い縁の内側にガラスの帯、その内側に黒い細い羽根板、帯の上に白い枠の天窓3つ。上の段は黒い立ち上がりに囲まれた灰色の床。
// 根拠: Wikimedia Commons〔ウィキメディア・コモンズ〕「Expo 2025 Australia Pavilion 20250831.jpg」（掬茶、2025-08-31 13:01、晴れ）と「Australia Pavilion20250716.jpg」（武田信徳、2025-07-16 14:12）、大阪市の2025年の空中写真。
// 位置は1枚目の立ち位置を棟の角7点から解き（ずれ約5画素＝約7cm）、屋上の面へ写した値。羽根板の間隔は数えて約0.19m。羽根板の色は区域Dが隣の棟で使った値（ext-d-saudi-stone.js）。
import {workbench} from './facility-kit.js'
const P0=[-97.21,-274.5],A=[-.79694,.60406],L=[.37559,.92679]
// 右の面に沿って a、左の面に沿って b 進んだ点
export const roofAt=(a,b)=>[P0[0]+A[0]*a+L[0]*b,P0[1]+A[1]*a+L[1]*b]
// 左右の面からの距離（s、t）を、沿う長さへ直す
const K=Math.abs(A[0]*L[1]-A[1]*L[0]),off=(s,t)=>roofAt(s/K,t/K)
export const glassEdge=[off(.8,.8),[-95.1,-267.4],[-95.8,-266.2],[-97.42,-265.85],[-99.15,-270.13],[-101.9,-269.81]]
export const slatEdge=[off(1.3,1.3),[-95.98,-267.8],[-96.2,-266.9],[-97.72,-266.6],[-99.15,-270.13],[-100.1,-270.02],[-99.95,-270.75]]
// 天窓 [左の面からの距離, 右の面からの距離, 長さの向き, 長さ, 幅]
export const vents=[[.98,4.35,L,2.35,.42],[2.15,1.02,A,1.6,.44],[3.95,1.02,A,1.15,.44]]
export const pit=[[-102.12,-269.14],[-99.57,-269.44],[-97.76,-264.99],[-100.09,-264.0]]
const SLAT=0x0f0c0a,WHITE=0xc6bbb6,GLASS=0x9db0b8,DECK=0x59606a
// 帯の線（法線 m、位置 w）が多角形の中を通る区間
const spans=(q,d,m,w)=>{const x=[];q.forEach((a,i)=>{const b=q[(i+1)%q.length],p=a[0]*m[0]+a[1]*m[1]-w,r=b[0]*m[0]+b[1]*m[1]-w;if((p>0)!==(r>0)){const t=p/(p-r);x.push((a[0]+(b[0]-a[0])*t)*d[0]+(a[1]+(b[1]-a[1])*t)*d[1])}});x.sort((a,b)=>a-b);const o=[];for(let i=0;i+1<x.length;i+=2)o.push([x[i],x[i+1]]);return o}
export function lines(q,d,pitch){const m=[-d[1],d[0]],v=q.map(p=>p[0]*m[0]+p[1]*m[1]),o=[];for(let w=Math.min(...v)+pitch*.5;w<Math.max(...v);w+=pitch)for(const [a,b]of spans(q,d,m,w))if(b-a>.06)o.push([[d[0]*a+m[0]*w,d[1]*a+m[1]*w],[d[0]*b+m[0]*w,d[1]*b+m[1]*w]]);return o}
export function saudiWestRoof(scene,light,ground){
 const kit=workbench(scene,light,'サウジアラビア館の西の棟の屋上',-99,-269,8,ground)
 kit.slab(glassEdge,9.545,9.565,GLASS,'普通')
 kit.slab(slatEdge,9.565,9.575,0x050505,'普通')
 for(const [a,b]of lines(slatEdge,A,.19))kit.strip(a,b,9.575,9.68,.045,SLAT,'普通')
 // ガラスの帯の桟
 for(const [a,b]of[[off(.8,.8),off(1.3,1.3)],[[-95.1,-267.4],[-95.98,-267.8]],[[-95.8,-266.2],[-96.2,-266.9]]])kit.strip(a,b,9.565,9.58,.05,WHITE,'普通')
 for(const [s,t,d,l,w]of vents){
  const c=off(t,s).map((v,i)=>v+d[i]*l/2),n=[-d[1],d[0]],e=(u,k)=>[c[0]+d[0]*u+n[0]*k,c[1]+d[1]*u+n[1]*k],h=.055
  for(const k of[-1,1])kit.strip(e(-l/2,k*(w-h)/2),e(l/2,k*(w-h)/2),9.565,9.68,h,WHITE,'普通')
  for(const k of[-1,0,1])kit.strip(e(k*(l-h)/2,-w/2),e(k*(l-h)/2,w/2),9.565,9.678,h,WHITE,'普通')
  kit.strip(e(-l/2+h,0),e(l/2-h,0),9.64,9.655,w-2*h,GLASS,'普通')
 }
 // 上の段。くぼみの立ち上がりは黒く、床は灰色で細い筋が通る。
 pit.forEach((a,i)=>{const b=pit[(i+1)%4];kit.strip(a,b,10.295,10.47,.03,0x121417,'普通')})
 for(const [a,b]of lines(pit,L,.30))kit.strip(a,b,10.29,10.302,.02,DECK-0x141414,'普通')
 const item=kit.end()
 return item
}
// 西の奥の植え床の角の前に立つ、黒い支柱の小さな案内板（A3の縦、上へ傾く）。3Dに無かった。
// 協会の360度実写 RL-in31 の方位21度から。立ち位置は区域Dの解いた (-91.8,-291.3)。板の幅と傾きは、写った2辺の長さがA3の縦横と合う値。
// 板の図と字は読めないので無地。色は未確認。
export const infoStand={at:[-95.87,-281.72],face:66.8*Math.PI/180,w:.297,s:.42,low:.81,high:1.153}
export function saudiInfo(scene,light,ground){
 const {at:[x,z],face,w,s,low,high}=infoStand,kit=workbench(scene,light,'サウジアラビア館の西の小さな案内板',x,z,2,ground),y=ground(x,z)
 const o=[Math.sin(face),-Math.cos(face)],r=[-o[1],o[0]],run=Math.sqrt(s*s-(high-low)**2),n=[o[0]*(high-low)/s,run/s,o[1]*(high-low)/s]
 // 板の面の点。a は幅、t は下から上（上ほど奥）、d は面から手前。
 const P=(a,t,d)=>[x+r[0]*a-o[0]*run*(t-.5)+n[0]*d,y+low+(high-low)*t+n[1]*d,z+r[1]*a-o[1]*run*(t-.5)+n[2]*d]
 const sheet=(a,m,d,e,c)=>{const q=[[-a,m],[a,m],[a,1-m],[-a,1-m]],v=[...q.map(k=>P(k[0],k[1],d)),...q.map(k=>P(k[0],k[1],e))]
  // 面ごとに点を分け、角を立てる
  const p=[],f=[];for(const k of [[4,5,6,7],[3,2,1,0],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){const i=p.length;p.push(...k.map(j=>v[j]));f.push(i,i+2,i+1,i,i+3,i+2)}
  kit.surface(p,f,c)}
 sheet(w/2,0,-.018,0,0x141516);sheet(w/2-.008,.02,0,.0015,0xb9bfbe)
 kit.pipe([x,y,z],[x,y+.055,z],.14,0x141516,'普通',28)
 kit.pipe([x,y+.05,z],[x,y+(low+high)/2-.02,z],.017,0x141516,'普通',14)
 return kit.end()
}
