// ウォータープラザマーケットプレイス東（M棟）の平面。協会の営業参加店舗資料集「M棟(1F)」2024.05.13、「M棟(2F)」2024.01.20 と
// 断面図 2023.11.30 の柱芯・壁・階段を、単位 m の図面座標 (u,v) のまま置く。u は X7 外面へ、v は Y1 外面から Y5 へ。
// 既存の外形は図面より横 0.75%、縦 1.55% 大きいので、会場へ移すときだけその比で合わせる。
const ex=[.82913,-.55905],ey=[-.55905,-.82913],base=[181.6087,236.2090],su=1.0075,sv=1.0155
export const WIDE=47.1168
export function toWorld(u,v){
 const a=(u-WIDE)*su,b=v*sv
 return [base[0]+ex[0]*a+ey[0]*b,base[1]+ex[1]*a+ey[1]*b]
}
export function toPlan(x,z){
 const a=x-base[0],b=z-base[1]
 return [WIDE+(ex[0]*a+ex[1]*b)/su,(ey[0]*a+ey[1]*b)/sv]
}
export const frame={ex,ey,base,su,sv}
// 1FL は既存の店（M-103）と同じ .03。断面図の階高 4,150 で 2FL は既存テラス床と一致する。
export const F1=.03,F2=4.18
export const X=[0,5.4418,12.6418,19.8418,27.0418,32.4418,39.6418,46.8418],Y=[0,.275,8.675,14.975,23.975,31.8]
// 外壁の角。既存外形の頂点を図面座標へ戻した値。
export const P1=toPlan(163.3944,209.1954),P2=toPlan(181.6087,236.2090),P3=toPlan(156.0954,253.3526),P4=toPlan(130.6408,245.4899),P5=toPlan(137.9722,220.6433),PB=toPlan(135.8750,227.7506)
export const RIM=P1[1] // Y5 の外面
// 階段1。蹴上 26 段（14＋12）、踏面 .30。図面の段線の位置。
export const stair={u0:43.12,u1:44.80,u2:44.98,u3:46.69,start:30.122,pitch:.3,first:14,second:12,back:24.316,rise:(F2-F1)/26}
stair.land=stair.start-(stair.first-1)*stair.pitch       // 踊り場の先端
stair.up=stair.land+.29                                  // 二本目の一段目
stair.top=stair.up+(stair.second-1)*stair.pitch          // 2階床の先端
stair.mid=F1+stair.first*stair.rise
stair.well=30.27                                         // 吹抜けの Y5 側の縁
export const lift={u0:39.6,u1:42.99,v0:23.72,v1:27.13,door:41.263,half:.55}
// 1階の共用通路と2階の共用通路
export const west1=37.42,west2=37.815
export const core={eps:27.07,wc:[22.24,23.74],south:14.7,line:8.675}
export const service={u0:19.62,u1:27.30,v1:3.93}         // 階段2（従業員・避難用）
// 外から入る自動扉。壁の始点から扉中心まで、幅
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
export function wallFrame(a,b){
 const [ax,az]=toWorld(...a),[bx,bz]=toWorld(...b),l=Math.hypot(bx-ax,bz-az)
 return {a,b,length:l,at:s=>lerp(a,b,s/l)}
}
export const walls={C:wallFrame(P1,P5),B:wallFrame(P5,P4),A:wallFrame(P4,P3),X7:wallFrame(P2,P1),Y5:wallFrame(P1,PB)}
// 既存外形にある扉の位置（壁の始点からの距離 m）
export const doors={main:{wall:'C',at:5.11,half:1.15},food:{wall:'C',at:23.43,half:1.0},foodB:{wall:'B',at:2.895,half:1.0},mare:{wall:'B',at:16.485,half:1.0},
 shop:{wall:'X7',at:7.37,half:1.0},east:{wall:'Y5',at:16.61,half:1.0},west:{wall:'Y5',at:25.56,half:1.0}}

export function inside(ring,u,v){
 let hit=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j]
  if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export function gap(ring,u,v,open){
 let r=99
 for(let i=0;i<ring.length;i++){
  if(open?.includes(i))continue
  const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length],p=c-a,q=d-b
  const t=Math.min(1,Math.max(0,((u-a)*p+(v-b)*q)/(p*p+q*q)))
  r=Math.min(r,Math.hypot(u-a-t*p,v-b-t*q))
 }
 return r
}
// 2階の客席。厨房と階段2を除いた形。テラスはY5の壁の外側。
export const court=[[west2,RIM],[west2,core.south],[west2,core.line+1.1],[west2-1.1,core.line+1.1],[service.u0,core.line+1.1],[service.u0,0],P3,P4,PB]
export const terrace=[P1,PB,P5]
export const body=.2
// 注文口。客席側の台の前縁を結ぶ（図面の厨房想定エリアの線）。
export const counterDepth=1.1
// 柱。四角 300 角、外周は丸。図面の柱位置。
export const pillars=[]
for(const i of [2,3,4,5,6])for(const j of [2,3,4])pillars.push([X[i],Y[j]])
export const rounds=[[X[1],24.5],[X[2],30.4],[4.85,Y[3]],[10.05,Y[2]],[.4,20.35],[16.9,.3]]
export const terracePosts=[[X[3]+.05,36.35],[X[4],35.15],[X[5],34.25],[X[6],33.1]]
// ---- 席 ----------------------------------------------------------------------
// 会期中の写真では、4人掛けの木目の天板を v 方向へつなぎ、列の間を通路にする。
// 1席ずつの位置は写真から測れないため、公式の席数（総席数550）と写真の列の間隔から割り付けた。
export const tableSize=[.7,1.2],pitch=[2.2,1.25]
export const tables=[]
const lane=(u,v)=>v>28.9||v>27.2&&u>29.4&&u<34.6||v<core.line+4.0&&u>service.u0-1||u>west2-3.4||Math.abs(v-20.35)<.8||Math.abs(v-25.1)<.62||Math.abs(v-16.6)<.62||Math.abs(v-13.7)<.62&&u<service.u0+1||u>service.u0-1.2&&v<core.line+4
for(let i=0;i<16;i++)for(let j=0;j<26;j++){
 const u=2.1+i*pitch[0],v=1.2+j*pitch[1]
 if(lane(u,v))continue
 const corners=[[-.85,-.62],[.85,-.62],[.85,.62],[-.85,.62]].map(([a,b])=>[u+a,v+b])
 if(!corners.every(p=>inside(court,...p)&&gap(court,...p)>.16))continue
 if([...pillars,...rounds].some(([a,b])=>Math.abs(a-u)<.35+.24&&Math.abs(b-v)<.6+.22))continue
 tables.push([u,v])
}
export const chairs=[]
for(const [u,v] of tables)for(const s of [-1,1])for(const t of [-.3,.3]){
 const p=[u+s*.56,v+t,s]
 if([...pillars,...rounds].some(([a,b])=>Math.hypot(a-p[0],b-p[1])<.42))continue
 chairs.push(p)
}
// テラス席。来場写真ではガラス手すり沿いに小さな卓が並ぶ。
export const terraceTables=[18.1,21.6,23.7,25.5,28.9,30.8].map(u=>[u,P1[1]+(P5[1]-P1[1])*(u-P1[0])/(P5[0]-P1[0])-.95])
// 置き看板・売場。[u,v,半幅u,半幅v]
export const stands=[
 [38.35,30.95,.26,.5],          // 階段を上った正面の献立
 [35.6,24.8,.5,.28],[35.6,18.2,.28,.62],
 [33.4,29.95,.34,.3]           // 飲料の看板
]
// 飲料・クレープの売場。窓側の壁沿い（来場写真 2025-08-29）。
export const kiosk={u0:23.4,u1:29.0,v0:30.1,v1:30.75}
export const freezer=[31.9,29.9,.9,.42]

// ---- 歩ける床 -----------------------------------------------------------------
const near=(u,v,[a,b],h)=>Math.abs(u-a)<h&&Math.abs(v-b)<h
const box=(u,v,a,b,c,d)=>u>a&&u<b&&v>c&&v<d
export function doorSide(name,x,z){
 const d=doors[name],w=walls[d.wall],[ax,az]=toWorld(...w.a),[bx,bz]=toWorld(...w.b),p=(bx-ax)/w.length,q=(bz-az)/w.length
 // s は壁沿い、t は室内へ向かう距離。壁は P2→P1→P5→P4→P3 の順に回るので、室内は常に正。
 const s=(x-ax)*p+(z-az)*q,t=(x-ax)*q-(z-az)*p
 return [s-d.at,t]
}
function stairHeight(u,v){
 const s=stair
 if(u>s.u0&&u<s.u1+.09){
  if(v>s.start)return F1
  if(v>s.land)return F1+s.rise*(1+Math.floor((s.start-v)/s.pitch+1e-6))
 }
 if(u>=s.u1+.09&&u<s.u3&&v>s.up-1e-6){
  if(v>s.top)return F2
  return s.mid+s.rise*(1+Math.floor((v-s.up)/s.pitch+1e-6))
 }
 return s.mid
}
// 目の高さから階を選ぶ。false は立てない場所、undefined は会場の既存判定。
export function level(x,z,eye,ground=0){
 const [u,v]=toPlan(x,z)
 if(u<-2||u>WIDE+2.4||v<-2||v>P5[1]+3.2)return
 const feet=eye-1.67
 // --- 階段。上下の二本が隣り合うので、手すりと側壁で横移動を止める。
 const s=stair
 if(v<s.start+.02&&v>s.back&&u>s.u0-.12&&u<s.u3+.4&&feet<F2-.03||v<=s.top&&v>s.back&&u>s.u0-.12&&u<s.u3+.4&&feet>F2-.6){
  const lower=u<(s.u1+s.u2)/2,y=stairHeight(u,v)
  const free=v<s.land-.05?u>s.u0+body&&u<s.u3-body&&v>s.back+body:lower?u>s.u0+body&&u<s.u1-body*.6:u>s.u2+body*.6&&u<s.u3-body
  if(free&&Math.abs(y-feet)<.42)return y
  if(feet<F2-.35||!(lower&&feet>F2-.35))return false
 }
 if(feet>F2-.75){
  // --- 2階
  if(feet>F2+2.6)return
  if(inside(terrace,u,v)){
   const door=['east','west'].some(n=>{const [a,t]=doorSide(n,x,z);return Math.abs(a)<doors[n].half-body&&t>-.5})
   if(door)return F2
   // ガラス手すりの内側だけ。Y5 の壁からも身幅を空ける。
   if(v<RIM+body+.08||gap(terrace,u,v,[0])<body+.62)return false
   if(terracePosts.some(p=>near(u,v,p,.15+body)))return false
   if(terraceTables.some(([a,b])=>Math.abs(u-a)<.72+body*.6&&Math.abs(v-b)<.32+body))return false
   return F2
  }
  // 共用通路2。吹抜けの手すりは .1、昇降機と設備室の外は壁。
  if(u>west2-.3&&u<P1[0]&&v>core.eps&&v<RIM){
   if(['east'].some(n=>{const [a,t]=doorSide(n,x,z);return Math.abs(a)<doors[n].half-body&&t<.6}))return F2
   if(v>RIM-body-.1)return false
   if(u>P1[0]-body-.12)return false
   if(v<s.well+body&&v>s.back&&u>s.u0-.1-body&&u<s.u2+.02)return false
   if(v<=s.top)return u>s.u0-.1-body?false:v>lift.v1+body?F2:false
   if(u<lift.u1+body&&v<lift.v1+body)return false
   if(box(u,v,stands[0][0]-stands[0][2]-body,stands[0][0]+stands[0][2]+body,stands[0][1]-stands[0][3]-body,stands[0][1]+stands[0][3]+body))return false
   return F2
  }
  // トイレ前の通路は扉の手前まで
  if(u>=west2-.3&&u<41.6&&v>core.wc[0]+body&&v<core.wc[1]-body)return F2
  if(!inside(court,u,v))return inside([P1,P2,P3,P4,P5],u,v)?false:undefined
  if(['east','west'].some(n=>{const [a,t]=doorSide(n,x,z);return Math.abs(a)<doors[n].half-body&&t<.6}))return F2
  const mouth=u>west2-.35&&(v>core.eps+body||v>core.wc[0]+body&&v<core.wc[1]-body)
  if(!mouth&&gap(court,u,v)<body+.06)return false
  if(mouth&&v>RIM-body-.06)return false
  if(pillars.some(p=>near(u,v,p,.15+body))||rounds.some(([a,b])=>Math.hypot(u-a,v-b)<.16+body))return false
  if(v<core.line+1.1&&u>service.u0-body)return false
  for(const [a,b] of tables)if(Math.abs(u-a)<tableSize[0]/2+body*.75&&Math.abs(v-b)<tableSize[1]/2+body*.75)return false
  for(const [a,b] of chairs)if(Math.abs(u-a)<.2+body*.6&&Math.abs(v-b)<.2+body*.6)return false
  if(box(u,v,kiosk.u0-body,kiosk.u1+body,kiosk.v0-body,RIM))return false
  for(const [a,b,c,d] of [...stands.slice(1),freezer])if(box(u,v,a-c-body,a+c+body,b-d-body,b+d+body))return false
  return F2
 }
 // --- 1階の共用通路
 const [a,t]=doorSide('main',x,z)
 if(Math.abs(a)<doors.main.half-body&&t>-1.12&&t<.55)return t<-.62?ground:ground+(F1-ground)*Math.min(1,(t+.62)/.5)
 if(u>west1&&u<P1[0]&&v>lift.v0){
  const deep=insideDepth(u,v)
  if(deep<0)return
  if(deep<body+.12||u<west1+body||u>P1[0]-body-.1)return false
  if(v<lift.v1+body&&u>lift.u0-body-.1&&u<lift.u1+body+.1)return false
  if(v<28.0&&u>38.6-body)return u>lift.u1+.1&&v>s.start?F1:false
  if(v<26.4)return false
  if(u>s.u0-.12-body&&v<s.start)return false
  if(u>s.u1-body*.6&&v<s.well+body+.05)return false
  if(near(u,v,[X[6],32.95],.15+body)||near(u,v,[X[7],Y[5]],.15+body))return false
  return F1
 }
}
// C 面から室内側への距離
export function insideDepth(u,v){
 const [ax,ay]=P1,[bx,by]=P5,l=Math.hypot(bx-ax,by-ay)
 return ((bx-ax)*(v-ay)-(by-ay)*(u-ax))/l
}
