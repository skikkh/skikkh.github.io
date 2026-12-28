// 8月末と10月。outer-line の測量済み歩道端から車線を取る。単位 m、時間 s。
import * as T from './lib/three.module.min.js'
import {edges} from './outer-line.js'
export const A=(a,q)=>[-310.4-(2*a+3*q)/Math.sqrt(13),-294.4+(3*a-2*q)/Math.sqrt(13)]
export const V=(u,v)=>[-313.46-(2*u+v)/Math.sqrt(5),-289.77+(u-2*v)/Math.sqrt(5)]
export const W=(x,z)=>[-589.42-.83236*x+.55424*z,-286.1-.55424*x-.83236*z]
const clamp=t=>Math.max(0,Math.min(1,t))
const ease=t=>clamp(t)**2*(3-2*clamp(t))
const edge=(i,q)=>{
 const [x,z,b,d]=edges[i],r=q/Math.hypot(x-b,z-d)
 return [x+(x-b)*r,z+(z-d)*r]
}
const vec=([x,z,y=.018])=>new T.Vector3(x,y,z)
function path(points){
 const spline=new T.CatmullRomCurve3(points.map(vec))
 spline.arcLengthDivisions=(points.length-1)*36
 const length=spline.getLength()
 function at(s){
   const q=spline.getPointAt(clamp(s/length))
   q.y=Math.max(.018,q.y)
   return q
 }
 function along(s){return at(s+1.07).sub(at(s-1.07)).normalize()}
 const mark=i=>spline.getLengths()[36*(i<0?points.length+i:i)]
 return {length,at,along,mark}
}
// 旧線形は時刻・距離表の基準。下りの実際の位置だけを東広場の取付部に合わせる。
const bridge=[[715,363],[670,333],[604,287],[556,245],[532,202],[530,152],[544,107],
 [584,63],[626,12],[669,-41],[708,-89],[741,-131],[757,-155],[760,-179],[754,-202],[740,-223]]
const ramp=bridge.map(([x,z],i)=>[x,z,(i===0?.112:.018)+7.4*ease((i-6)/6)*(1-ease((i-13)/5))])
for(let i=0;i<=3;i++)ramp.push([...edge(i,5.72),.018+7.4*(1-ease((i+3)/5))])
// 9月27日6時15分の記録にある第1の開門待ちは、橋の外側の1列。
// 路面基準線から側壁寄りに1車線。10月の外周道路の分岐は従来のまま。
const outside=(first,waiting)=>{
 const pts=waiting?[]:ramp.slice()
 // 港の既存構造物を抜けてから左に寄せ、坂が始まる前に車線変更を終える。
 // 高低差のあるカーブでも道路の法線を追い、舗装の高さをその場で取る。
 if(waiting){
   const n=Math.ceil(clockRoad.length/6)
   for(let j=0;j<=n;j++){
     const s=clockRoad.length*j/n,v=clockRoad.at(s),d=clockRoad.along(s),k=3.66*ease((s-16)/138)/Math.hypot(d.x,d.z)
     pts.push([v.x+k*d.z,v.z-k*d.x,v.y])
   }
 }
 for(let i=4;i<=(first?80:59);i++){
   const q=first?5.72-(waiting?3.66-.2*ease((i-3)/5):3.46*ease((i-20)/12))+.84*ease((i-72)/8):5.72+3.5*ease((i-22)/11)
   pts.push(edge(i,q))
 }
 return pts
}
const approach=[W(-215,397),W(-215,415),W(-215,570),W(-215,750),
 W(-214,774),W(-206,790)]
const crossing=W(-191,790)
const north=[crossing,W(-181,790),W(-156,783),W(-130.9,757),W(-130.9,720),W(-130.9,665)]
const toFirst=[A(-47,3.13),A(-35,3.13),A(-20,3.13),A(-10,3.13),A(-2,3.13),
 V(2,3.9),V(11.16,2.7),V(19.13,2.7),V(27.13,2.7),V(35.13,2.7),V(43.08,2.7)]
const fromFirst=[V(48.4,4.7),V(52,11),V(57.1,19.8),V(54,26.9),V(46,27.2),V(4,27.2),
 V(-3,26.5),V(-8,21.6),V(-11.95,20.38),V(-15.55,21.88),V(-20.56,25.6),V(-30.98,31.55),V(-39.66,36.51)]
// 10月13日。時別来場台数と5:00～6:30の第2利用台数を制約にする。
export const lastDay={five:886,six:831,by630:1382,first:150,initial:105}
const secondBays=Array.from({length:16},(_,j)=>W(-130.9,530+8*j))
const fromSecond=[W(-130.9,515),W(-140,503),W(-169,498),W(-190,510),W(-193,555),W(-193,745),
 crossing,W(-191,800),W(-206,807),W(-221,795),W(-222,770),W(-222,570),W(-222,415),W(-222,397)]
export const junction=[[-159,-457],[-181,-465],[-192,-477]]
const clockRoad=path(ramp)
// gate-approach.js の culvert と同じ局所座標、DEMの両縁、三角形の対角線。
// ここでは高さの参照のみ。舗装・桁・両端の柵は東広場が描く。
const angle=Math.atan2(.63085,.77591),cos=Math.cos(angle),sin=Math.sin(angle)
const east=(t,q,y)=>new T.Vector3(556.63-cos*t+sin*q,y,-147.41-sin*t-cos*q)
const local=p=>[-cos*(p.x-556.63)-sin*(p.z+147.41),sin*(p.x-556.63)-cos*(p.z+147.41)]
const front=[[-110.4,6.56,173.8],[-102.4,6.1,176.8],[-96.9,5.7,178.1],[-85.8,5.12,179.7],
 [-74.9,4.3,180.68],[-65.1,3.2,180.68],[-48.5,1.9,180.68],[-41.4,1.3,180.68],[-29.5,1.1,180.68],[-19.3,.9,180.68],[-13.9,.8,180.68]]
const rear=[[-110.4,7.2,196.4],[-102.6,6.6,197.2],[-91.5,5.6,197.6],[-77.3,4.5,196.9],[-71.7,4.1,196.7],
 [-57.4,2.8,196.8],[-39.6,1.8,196.7],[-32.9,1.4,196.6],[-16.8,.5,196.5],[-11,.2,196.4]]
const mix=(a,b,k)=>a+(b-a)*k
function side(list,t){
 const i=list.findIndex(([x],j)=>j&&x>=t)
 const [x,y,q]=list[i-1],[u,v,w]=list[i],k=(t-x)/(u-x)
 return [mix(q,w,k),mix(y,v,k)]
}
const start=front[0][0],end=front.at(-1)[0]
const rows=[...new Set([...front,...rear].map(p=>p[0]))].filter(t=>t<=end).sort((a,b)=>a-b)
 .map(t=>[t,...side(front,t),...side(rear,t)])
// 擁壁端から外周の測線4まで。歩道の縁石より車道側で外周舗装 Y=.010 に降ろす。
export const foot=[end,-10,-6,-2,1]
export const bend=678,join=744
export const breaks=rows.map(([t])=>join+(t-start)*(clockRoad.length-join)/(end-start))
const last=rows.at(-1),curbEnd=180.85
for(const t of foot.slice(1)){
 const k=(t-end)/(1-end),f=(1-k)*(1-k*k)
 rows.push([t,mix(curbEnd,181.01,k),mix(.01,last[2],f),mix(last[3],196.47,k),mix(.01,last[4],f)])
}
function section(t){
 const i=rows.findIndex(([x],j)=>j&&x>=t)
 const [x,left,low,r,v]=rows[i-1],[X,L,H,R,V]=rows[i],k=(t-x)/(X-x)
 const l=x===end?curbEnd:left,h=x===end?mix(low,v,(l-left)/(r-left)):low
 const a=mix(l,L,k),b=mix(r,R,k),diagonal=mix(l,R,k)
 const height=q=>q<=diagonal?mix(h,H,k)+(q-a)*(V-H)/(R-L):mix(v,V,k)+(q-b)*(v-h)/(r-l)
 return {a,b,height}
}
// 弧の出口を取付部の全幅に合わせる。縦断・平面とも両端の接線を用いる。
const entry=clockRoad.at(bend),heading=clockRoad.along(bend)
const across=new T.Vector3(-heading.z,0,heading.x).normalize()
function curve(d,list){
 const a=entry.clone().addScaledVector(across,d),[t,h,q]=list[0],[u,v,w]=list[1]
 const b=east(t,q,h),c=a.clone().addScaledVector(heading,25)
 const e=east(t-16,q-16*(w-q)/(u-t),h-16*(v-h)/(u-t))
 return new T.CubicBezierCurve3(a,c,e,b)
}
const near=curve(-5.72,front),far=curve(9.28,rear)
export function bridgeFrame(s){
 if(s<join){
   const k=(s-bend)/(join-bend),a=near.getPointAt(k),b=far.getPointAt(k)
   return (d,h=0)=>{const p=a.clone().lerp(b,(d+5.72)/15);p.y+=h;return p.toArray()}
 }
 const t=mix(start,end,clamp((s-join)/(clockRoad.length-join)))
 const {a,b,height}=section(t)
 return (d,h=0)=>{
   const q=mix(a,b,(d+5.72)/15)
   return east(t,q,height(q)+h).toArray()
 }
}
export function footFrame(t){
 // 末端は近似した局所断面で丸めず、outer-walk の測線4をそのまま共用。
 if(t===foot.at(-1))return (k,h=0)=>{const [x,z]=edge(4,15.5*k);return [x,.01+h,z]}
 const {a,b,height}=section(t)
 return (k,h=0)=>{
   const q=mix(t===end?curbEnd:a,b,k)
   return east(t,q,height(q)+h).toArray()
 }
}
function onBridge(p){
 const raw=p.at,d=p.full?-3.66:0,initial=mix(front[0][2],rear[0][2],(d+5.72)/15)
 // 外側の待機列は進入弧の距離が異なる。切替点だけ旧曲線上で合わせる。
 let from=bend
 if(p.full)for(let i=0;i<4;i++)from+=entry.clone().sub(raw(from)).dot(heading)
 const at=s=>{
   if(s<=from||s>=860)return raw(s)
   if(s<join){
     const u=(s-from)/(join-from)
     return new T.Vector3(...bridgeFrame(mix(bend,join,u))(d))
   }
   const old=raw(s),[x,z]=local(old)
   if(x>1){old.y=mix(.01,old.y,ease((x-1)/3));return old}
   // 弧の先で旧線が北側の柵を横切る。折点で車体が振れないよう車線を滑らかに戻す。
   const k=ease((s-787)/22),t=mix(start+(s-join),x,k)
   const q=mix(mix(initial,186.55+d,1-(1-clamp((t-start)/30))**2),z,k)
   const y=section(t).height(q)
   if(k===1){old.y=y;return old}
   return east(t,q,y)
 }
 p.at=at
 p.along=s=>at(s+1.07).sub(at(s-1.07)).normalize()
 return p
}
export const road=onBridge({...clockRoad})
export const branch=path([edge(59,9.22),...junction,...approach])
function make(first,full=null){
 const start=outside(first,full)
 const route=first?[...start,...toFirst,...(full||fromFirst)]:
  [...start,...junction,...approach,...north,...secondBays.slice().reverse(),...fromSecond]
 const p=path(route),i=first?start.length:bridge.length+5
 p.gate=p.mark(i)
 p.bays=full?[10,9,8,7,6,5,-1,-2,-3,-4,-5].map(j=>p.mark(start.length+toFirst.length+j)):Array.from({length:first?5:secondBays.length},(_,j)=>p.mark(-(first?fromFirst:fromSecond).length-1-j))
 p.full=!!full
 p.open=full?6.5:first?6.75:5
 p.first=first
 p.count=full?281:first?lastDay.first:lastDay.five+lastDay.six-lastDay.first
 // 走行時間を距離に変換する表。分岐、回転部で減速する。
 const n=Math.ceil(p.length),dur=[0]
 for(let s=1;s<=n;s++){
   const k=p.along(s+3).distanceTo(p.along(s-3))/6
   const limit=first?3.15+4.7*ease((p.gate-5-s)/95):
    3.25+4.6*ease((p.bays[0]-230-s)/80)+3*ease((s-p.bays[0]-265)/80)
   dur.push(dur[s-1]+1/Math.min(limit,Math.sqrt(1.75/Math.max(k,.001))))
 }
 p.time=d=>{const s=Math.min(n-1,Math.max(0,Math.floor(d)));return dur[s]+(d-s)*(dur[s+1]-dur[s])}
 p.dist=t=>{
   let a=0,b=n
   while(b>a+1){const m=(a+b)>>1;if(dur[m]<t)a=m;else b=m}
   return a+(t-dur[a])/(dur[b]-dur[a])
 }
 // 先頭からの出発差。1組ずつ前の車が出庫する時間を確保し、端数組も間を空ける。
 const runs=[],size=p.bays.length
 function fill(n,begin,end,pause){
   const step=(end-begin-pause*Math.ceil(n/size))/n
   for(let k=0;k<n;k++)runs.push({bay:k%size,offset:begin+step*k+pause*Math.floor(k/size)})
 }
 if(full)fill(p.count,0,1360,15)
 else if(first)fill(p.count,0,865,15)
 else{
   // :00～次の正時を降車開始で数える。各窓の最初の組は境界の7秒後。
   const lead=p.time(p.bays[0])-p.time(p.gate-5.8)+6.5+15.1+2
   fill(lastDay.five,0,3607-lead,16)
   fill(lastDay.by630-lastDay.five,3607-lead,5407-lead,16)
   fill(p.count-lastDay.by630,5407-lead,6300-lead,16)
 }
 // 第2北端で出庫動線が進入車線を横切る。降車後の復路直線で通過時刻を調整。
 if(!first){
   const out=p.time(p.mark(route.lastIndexOf(crossing)))
   const duration=out-p.time(p.mark(route.indexOf(crossing)))+12.5+1.7
   let next=0,previous=-Infinity
   p.adjustFrom=p.time(p.bays[0])+15
   p.adjustFor=out-p.adjustFrom-8
   for(const run of runs){
     const target=run.offset+duration
     let pass=Math.max(target,previous+2.1)
     while(next<runs.length&&runs[next].offset<pass+1.25){
       pass=Math.max(pass,runs[next].offset+1.25)
       next++
     }
     run.delay=pass-target
     previous=pass
   }
 }
 p.runs=runs
 p.gateTime=p.time(p.gate)
 p.endTime=p.time(p.length)-p.gateTime+48+Math.max(...runs.map(r=>r.delay??0))
 p.waitSlots=full?p.count:first?0:Math.ceil(p.gate/6.15)+1
 return onBridge(p)
}
// 時間を飛ばしても、描画対象の前後だけを二分探索で拾う。
export function active(p,sec){
 const beyond=t=>{
   let l=0,h=p.count
   while(l<h){const m=(l+h)>>1;if(p.runs[m].offset>t)h=m;else l=m+1}
   return l
 }
 return [beyond(sec-p.endTime),Math.max(p.waitSlots,beyond(sec+p.gateTime+10))]
}
// 8月末から9月の前倒し運用。列の長さ、台数、停車秒数は再現値。
// 第1の降車帯を過ぎた車は場内を回り込み、上屋側の6枠も使う。
let prior
export function summerRoute(){
 if(prior)return prior
 const upper=[45.55,37.975,29.455,20.98,12.405,3.93].map(u=>V(u,30.8))
 const p=make(true,[...fromFirst.slice(0,3),V(56.55,25.27),V(52.1,29.53),...upper,
    V(-1.32,29.3),V(-5.98,23.44),...fromFirst.slice(8)])
 return prior=p
}
export const first=make(true),second=make(false)
export const gates=[second,first]
export const opening=t=>ease(t/3.6)
const rampTime=(t,r)=>t<=0?0:t<r?t*t/(2*r):t-r/2
// 指定時刻だけで再構成。到着前、発進波、中間停止、降車、出庫を巻き戻せる。
export function position(p,i,sec){
 const {bay:j,offset}=p.runs[i],base=p.time(p.bays[j]),gate=p.gateTime
 let time
 if(p.full){
   const stop=p.time(p.gate-5.8-i*6.15)
   // 朝6時15分に橋の坂まで列が延びる。列の伸び方と台数は近似。
   const arrive=-2340+i*5.25
   const depart=sec-4.4-offset+p.time(p.gate-5.8)-stop
   time=stop-rampTime(arrive-sec,5)+rampTime(depart,5)
 }else if(p.first){
   // 開くまで門前に溜めない。先頭も走行中で、開門完了後に通過。
   time=gate+sec-5.5-offset
 }else{
   const wait=p.time(p.gate-5.8-i*6.15)
   const arrive=i<lastDay.initial?-2500+i*22:34+(i-lastDay.initial)*3
   const t=sec-4-offset+p.time(p.gate-5.8)-wait
   time=wait-rampTime(arrive-sec,5)+rampTime(t,5)
   // 右車線の前詰め。全車が同時に止まらないように、同じ区間で順次制動。
   const hold=gate+103-j*1.04
   time=hold-rampTime(hold-time+2.1,4.2)+rampTime(time-hold-13,4.2)
 }
 const elapsed=time-base
 const dwell=12.5
 time=base-rampTime(1.7-elapsed,3.4)+rampTime(elapsed-dwell,3.4)
 if(!p.first&&time>p.adjustFrom)time-=p.runs[i].delay*ease((time-p.adjustFrom)/p.adjustFor)
 const s=p.dist(time)
 if(s<2.5||s>p.length-2.5)return null
 const door=ease((elapsed-2)/1.55)*(1-ease((elapsed-dwell+2)/1.5))
 return {s,door,elapsed}
}
export function sample(p,i,sec,visible){
 const a=position(p,i,sec)
 if(!a)return null
 const point=p.at(a.s)
 // 画角外では車速・制動・向きの再計算も不要。時刻から直接戻せる。
 if(visible&&!visible(point))return null
 const speed=((position(p,i,sec+.1)?.s??a.s)-(position(p,i,sec-.1)?.s??a.s))*5
 return {...a,speed,brake:speed<.4||(position(p,i,sec+.7)?.s??a.s)<a.s+speed*.7-.08,
   point,dir:p.along(a.s)}
}
