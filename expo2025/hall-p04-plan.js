// P04 ヨルダン館の平面。u=正面の通り芯に沿う距離（来場者から見て右が正）、d=正面の壁から奥への距離。単位m。
// 外周は建物データの断面、内部は会期の歩行映像（ModuleX 26〜199秒）と施工写真の見え方から置いた。根拠と誤差は調査/返却/根拠.md。
const O=[160.82603,-79.11242],N=[-.211898,-.9772918]
export const toWorld=(u,d)=>[O[0]+N[1]*u-N[0]*d,O[1]-N[0]*u-N[1]*d]
export const toHall=(x,z)=>{const a=x-O[0],b=z-O[1];return [N[1]*a-N[0]*b,-(N[0]*a+N[1]*b)]}
export const FL=.06,FL2=3.2,CEIL=2.78
export const shell={u0:49.14,u1:60.82,d0:.12,d1:25.95,top:6.92}
export const alcove={enter:[54.46,56.85],leave:[51.87,54.26],depth:2.08}
export const theatre={u:55,d:19.3,r:5.25,R:5.52,sand:4.35,top:2.98,dome:2.55}
const rad=Math.PI/180
export const polar=(deg,r)=>[theatre.u+r*Math.sin(deg*rad),theatre.d-r*Math.cos(deg*rad)]
// 正面側の並んだ二口。0度が正面方向、正が展示室側。奥の避難口は実写で存在だけを確認、方位は推定。
export const doors={enter:[4.2,17],leave:[-17,-4.2],escape:[-155,-143]}
export function smooth(points,n=8){
 const out=[]
 for(let i=0;i<points.length-1;i++){
  const p=points[Math.max(0,i-1)],a=points[i],b=points[i+1],q=points[Math.min(points.length-1,i+2)]
  for(let j=0;j<n;j++){
   const t=j/n
   out.push([0,1].map(k=>.5*(2*a[k]+(b[k]-p[k])*t+(2*p[k]-5*a[k]+4*b[k]-q[k])*t*t+(3*a[k]-p[k]-3*b[k]+q[k])*t**3)))
  }
 }
 out.push(points.at(-1));return out
}
export const mudA=smooth([[54.52,2.12],[54.76,2.6],[54.96,3.15],[55.02,3.9],[55,5.4],[54.94,7]],6)
export const mudB=smooth([[54.78,8.1],[54.95,8.55],[55.3,9.2],[55.72,9.85],[56.02,10.45]],6)
export const shelf={face:54.16,back:54.44,from:2.2,to:6.94}
export const ropeWall=smooth([[59.12,13.45],[59.42,12.5],[59.95,11.3],[60.12,10],[59.98,8.6],[60.05,7.1],[60.34,5.6],[60.46,4],[60.44,2.2],[60.38,1.1]],6)
export const ropeEnd=[[60.38,1.1],[60.1,.55],[59.2,.46],[57.2,.46]]
export const stones={from:3.25,to:6.55,off:.62}
export const bar=smooth([[50.95,4.3],[51.55,4.95],[52.03,5.8],[52.22,6.8],[52.16,7.65]],6)
export const sandBar=smooth([[52,8.35],[51.78,9.05],[51.38,9.65],[50.86,10.02]],6)
export const stair={u0:49.24,u1:50.36,low:10.35,high:5.55,n:18}
export const spa={u0:51.7,u1:58.3,d0:1.25,d1:5.25,door:[2.35,3.45],top:5.78}
export const landing={u0:49.24,u1:51.64,d0:1.12,d1:5.55}
export const tiers=[
 [[51.8,2.95],[51.35,3.02],[50.95,3.3],[50.72,3.75],[50.75,4.32]],
 [[51.8,2.2],[51.1,2.32],[50.45,2.72],[50.12,3.3],[50.1,4.32]],
 [[51.8,1.5],[50.9,1.62],[50,2.05],[49.62,2.75],[49.6,4.32]]
]
// 歩行を止める壁。視点の中心から20cm離す。閉じた什器は輪郭も線で持つ。
const loop=p=>p.map((a,i)=>[a,p[(i+1)%p.length]])
const path=p=>p.slice(1).map((b,i)=>[p[i],b])
const box=(u,d,U,D)=>loop([[u,d],[U,d],[U,D],[u,D]])
const arc=(from,to,r=theatre.r+.12)=>{const n=Math.ceil((to-from)/6);return path(Array.from({length:n+1},(_,i)=>polar(from+(to-from)*i/n,r)))}
export const partition=[[55.62,10.75],[55.02,13.78]]
const S=shell
export const walls=[
 ...box(S.u0,S.d0,S.u1,S.d1).slice(1),
 [[S.u0,.12],[51.87,.12]],[[56.85,.12],[S.u1,.12]],
 [[51.87,0],[51.87,2.08]],[[54.26,0],[54.26,2.08]],[[54.46,0],[54.46,2.08]],[[56.85,0],[56.85,2.08]],[[56.85,2.08],[56.85,.12]],
 [[54.26,2.08],[54.46,2.08]],
 ...path(mudA),[mudA.at(-1),[shelf.face,7]],[[shelf.face,7],[shelf.face,2.2]],[[shelf.face,2.2],[54.26,2.08]],
 ...path(mudB),[mudB.at(-1),partition[0]],[mudB[0],[54.38,8.12]],...path([[54.38,8.12],[54.52,8.9],[54.95,9.85],partition[0]]),partition,
 ...path(ropeWall),...path(ropeEnd),[ropeWall[0],[59.1,15.9]],
 ...path(tiers[0]),[tiers[0].at(-1),bar[0]],...path(bar),[bar.at(-1),sandBar[0]],...path(sandBar),
 [sandBar.at(-1),[50.44,10.02]],[[50.44,10.02],[50.44,5.4]],
 [[S.u0,12.05],[51.2,12.05]],[[51.2,12.05],[51.2,15.3]],
 ...arc(-180,doors.leave[0]),...arc(doors.leave[1],doors.enter[0]),...arc(doors.enter[1],180)
]
const tableU=d=>{for(let i=1;i<ropeWall.length;i++){const [a,b]=[ropeWall[i-1],ropeWall[i]];if((a[1]-d)*(b[1]-d)<=0)return a[0]+(b[0]-a[0])*(d-a[1])/(b[1]-a[1]||1)}return 60.2}
export const stoneLine=Array.from({length:12},(_,i)=>{const d=stones.from+(stones.to-stones.from)*i/11;return [tableU(d)-stones.off,d]})
walls.push(...path(stoneLine.map(([u,d])=>[u-.17,d])))
walls.push([[58.05,1.75],[60.4,1.75]],[[58.05,1.75],[58.05,.4]])
export const stools=[-24,-29,-34,-39,-44].map(a=>polar(a,6.02))
const seats=Array.from({length:4},(_,i)=>53.86+i*1.05)
export const loungers=seats
const upper=[
 ...loop([[49.24,1.12],[51.64,1.12],[51.64,2.35],[51.64,2.35]]).slice(0,2),
 [[51.7,3.45],[51.7,5.55]],[[51.7,5.55],[50.42,5.55]],[[49.24,1.12],[49.24,10.6]],[[50.42,5.55],[50.42,4.9]],
 [[51.7,1.25],[58.3,1.25]],[[58.3,1.25],[58.3,5.25]],[[58.3,5.25],[51.7,5.25]],
 ...box(51.78,3.55,52.18,5.2),
 ...box(seats[0]-.42,2.2,seats[3]+.42,4.35)
]
function near(list,u,d,r=.2){
 for(const [[a,b],[A,B]] of list){
  const x=A-a,y=B-b,t=Math.max(0,Math.min(1,((u-a)*x+(d-b)*y)/Math.max(1e-6,x*x+y*y)))
  if((u-a-t*x)**2+(d-b-t*y)**2<r*r)return true
 }
 return false
}
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t))
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function sandLevel(u,d){
 const r=Math.hypot(u-theatre.u,d-theatre.d)
 return FL+.012+.15*(1-sm(3.55,theatre.sand,r))
}
// 階段は実際の蹴上で返す。1段は17.4cmで、共通側の21cm制限より低い。
export function stairLevel(d){
 const rise=(FL2-FL)/stair.n,run=(stair.low-stair.high)/stair.n
 return Math.min(FL2,FL+rise*Math.max(0,Math.min(stair.n,Math.floor((stair.low-d)/run)+1)))
}
export function hallLevel(u,d,h=FL){
 if(u<48.9||u>61||d<-1.25||d>26.02||h>4.4||h<-1)return undefined
 const inEnter=u>54.68&&u<56.63,inLeave=u>52.09&&u<54.04
 if(d<.02){
  if(!inEnter&&!inLeave)return d<-.2?undefined:false
  return inEnter?0:mix(0,.08,(d+.42)/.4)
 }
 if(h>1.6||u>49.42&&u<50.2&&d>=stair.high&&d<stair.low+.02&&Math.abs(stairLevel(d)-h)<.32){
  if(u>49.42&&u<50.2&&d>=stair.high&&d<stair.low+.02)return stairLevel(d)
  if(h<=1.6)return false
  if(d>5.4&&!(u<50.25))return false
  if(near(upper,u,d,.19)||u>seats[0]-.42&&u<seats[3]+.42&&d>2.2&&d<4.35)return false
  if(u<51.7&&d>1.12&&d<=5.55&&u>49.24)return FL2
  if(u>=51.7&&u<58.3&&d>1.25&&d<5.25)return FL2
  return false
 }
 if(d<2.2){
  if(inEnter)return mix(0,FL,(d-1.3)/.8)
  if(inLeave)return mix(.08,FL,(d-1.9)/.25)
  if(d<2.08&&!(u>57.05))return false
 }
 if(near(walls,u,d,.2))return false
 for(const [a,b] of stools)if((u-a)**2+(d-b)**2<.16)return false
 // 客席、厨房、階段の下、楽屋側は立ち入らない。
 if(u<50.5&&d<10.37)return false
 if(d<4.4&&u<51.9&&inside(tiers[0].concat([[49.1,4.32],[49.1,.1],[51.8,.1]]),u,d))return false
 if(inside(bar.concat(sandBar,[[50.4,10.05],[50.4,4.2]]),u,d))return false
 if(inside(mudA.concat([[54.16,7],[54.16,2.1]]),u,d)||inside(mudB.concat([[54.95,9.85],[54.38,8.12]]),u,d))return false
 const r=Math.hypot(u-theatre.u,d-theatre.d)
 if(r<theatre.r)return r<theatre.sand?sandLevel(u,d):FL
 if(d>14.5||r<theatre.R+.12&&!(d<14.2))return false
 if(inside(ropeWall.concat(ropeEnd,[[57.2,0],[61,0],[61,15.9],[59.1,15.9]]),u,d))return false
 if(d>12&&u<51.2||d>13.4&&u>59)return false
 if(u>shell.u1||u<shell.u0)return false
 return FL
}
function inside(p,u,d){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>d)!==(p[j][1]>d)&&u<(p[j][0]-p[i][0])*(d-p[i][1])/(p[j][1]-p[i][1])+p[i][0])hit=!hit
 return hit
}
// 順路。屋外→展示室→脱靴→砂の円形劇場→売店→屋外。別経路は階段から死海スパ。
export const route=[
 [55.65,-5.2],[55.65,-1.6],[55.65,1.2],[55.95,2.75],[57.3,3.7],[58.6,5.2],[58.1,7.2],[57.6,9.4],[57.35,11.6],[56.25,12.9],[55.95,14.2],[55.8,16.6],[55,19.3],[54.2,16.6],[54,14.2],[53.85,12.7],[53.55,10.9],[53.35,9.2],[53.2,6.6],[53.15,4],[53.07,1.4],[53.07,-1.6],[53.4,-5.2]
]
export const spaRoute=[[53.55,10.9],[51.2,11.05],[49.82,11.05],[49.82,10.45],[49.82,7.8],[49.82,5.35],[50.55,4.3],[50.95,2.9],[52.3,2.9],[53,1.72],[57.6,1.72],[57.84,2.4],[57.84,4.2],[57.6,4.8]]
