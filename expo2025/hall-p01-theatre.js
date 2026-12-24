// 楕円III。大きな曲面の映像、二つの円い舞台、頭上の灯具。生演奏の回と朝の自由観覧で共通の設備だけを置く。
import {FLOOR,three,two,arcs,kind} from './hall-p01-kit.js'
const black=[.016,.016,.018],stageTop=[.090,.094,.100],side=[.040,.041,.045]
// 画面の高さは、来場写真(wood.jp P1200616・IMG_5522)の床際と人の背丈から換算。
const LOW=FLOOR+1.15,HIGH=FLOOR+4.38
// 西の扉の南脇から南の弧を通り、東の間仕切りの手前まで。
const t0=three.angle(246.45,-119.25),t1=three.angle(260.35,-120.75)
export function screenSpan(){
 const tau=2*Math.PI
 // 楕円の角度は南回りで増減するため、東端から西端まで正の向きに揃える。
 const forward=(((t1-t0)%tau)+tau)%tau,mid=three.at(t0+forward/2)
 return mid[1]>-118?{t0,t1:t0+forward,y0:LOW,y1:HIGH}:{t0:t1,t1:t1+tau-forward,y0:LOW,y1:HIGH}
}
// 円い舞台。手前は低い円盤に三日月形の段、奥は二段の円盤。
const front={x:253.15,z:-115.35,r:1.22},rear={x:249.75,z:-113.15,r:1.12}
const benches=[[251.6,-111.05],[254.2,-111.0],[256.6,-112.0],[258.3,-114.0]].map(([x,z])=>{
 const t=three.angle(x,z),a=three.at(t-.02),b=three.at(t+.02)
 return {x,z,w:1.55,d:.36,yaw:Math.atan2(-(b[1]-a[1]),b[0]-a[0])}
})
export const theatreBlocks=[
 {x:front.x,z:front.z,r:[front.r,front.r]},{x:rear.x,z:rear.z,r:[rear.r,rear.r]},...benches
]
export const theatreLamps=[
 {p:[252.3,5.0,-113.9],t:[253.15,.3,-115.35],inner:9,outer:20,c:[8.5,8.9,9.8]},
 {p:[250.7,5.0,-114.8],t:[249.75,.4,-113.15],inner:9,outer:19,c:[7.4,7.9,9.2]},
 {p:[255.3,5.0,-116.3],t:[255.6,.1,-118.2],inner:10,outer:26,c:[5.4,5.2,5.0]},
 {p:[250.4,5.0,-117.3],t:[248.6,.1,-119.4],inner:10,outer:26,c:[4.2,4.1,4.0]},
 {p:[254.6,5.3,-118.6],t:[253.2,2.2,-121.0],inner:16,outer:44,c:[6.2,5.8,5.2]},
 {p:[257.6,5.0,-116.0],t:[258.2,.1,-118.8],inner:10,outer:26,c:[4.2,4.1,4.0]}
]
export function theatre(k,print,{top}){
 const {t0:a,t1:b}=screenSpan(),steps=112,line=[],along=[]
 for(let i=0;i<=steps;i++){line.push(three.at(a+(b-a)*i/steps,.42));along.push(i/steps)}
 for(let i=1;i<=steps;i++){
  const [p,q]=[line[i-1],line[i]]
  k.face([[p[0],LOW,p[1]],[q[0],LOW,q[1]],[q[0],HIGH,q[1]],[p[0],HIGH,p[1]]],[1,1,1],kind.screen,[along[i-1],along[i],along[i],along[i-1]])
 }
 // 画面の小口と下の見切り
 const back=Array.from({length:steps+1},(_,i)=>three.at(a+(b-a)*i/steps,.32)),at=(l,y)=>l.map(p=>[p[0],y,p[1]])
 for(const y of [LOW,HIGH])k.ribbon(at(line,y),at(back,y),[.022,.022,.024])
 for(const i of [0,steps])k.face([[line[i][0],LOW,line[i][1]],[back[i][0],LOW,back[i][1]],[back[i][0],HIGH,back[i][1]],[line[i][0],HIGH,line[i][1]]],[.03,.03,.032])
 const plinth=Array.from({length:steps+1},(_,i)=>three.at(a+(b-a)*i/steps,.335))
 for(let i=1;i<=steps;i++)k.face([[plinth[i-1][0],FLOOR,plinth[i-1][1]],[plinth[i][0],FLOOR,plinth[i][1]],[plinth[i][0],FLOOR+.11,plinth[i][1]],[plinth[i-1][0],FLOOR+.11,plinth[i-1][1]]],[.030,.030,.033])
 // 舞台。円盤の縁は薄く、下は少し引っ込んだ黒い台。
 const slab=(x,z,r,y,h)=>k.lathe([x,y,z],[[r-.07,0],[r-.07,h-.045],[r,h-.045],[r,h-.004],[r-.006,h],[0,h]],(f)=>f>.55?stageTop:side,kind.matte,72)
 slab(front.x,front.z,front.r,FLOOR,.19)
 {
  // 三日月形の上段。外周は下段と同心、内側の縁を大きな円で切り欠く。
  const outer=[],inner=[],n=34,y0=FLOOR+.19,y1=FLOOR+.40,dir=-2.55
  for(let i=0;i<=n;i++){
   const f=i/n*2-1,t=dir+f*1.62,r=front.r-.14
   outer.push([front.x+r*Math.cos(t),front.z+r*Math.sin(t)])
   const w=Math.cos(f*Math.PI/2),e=1.62*f,rr=(front.r-.14)*Math.cos(1.62)/Math.max(.12,Math.cos(e))
   const u=[front.x+(front.r-.14)*Math.cos(dir+e),front.z+(front.r-.14)*Math.sin(dir+e)]
   // 弦から内側へ緩く反る縁
   const chord=[front.x+(front.r-.14)*(Math.cos(dir)*Math.cos(1.62)-Math.sin(dir)*Math.sin(1.62)*f),front.z+(front.r-.14)*(Math.sin(dir)*Math.cos(1.62)+Math.cos(dir)*Math.sin(1.62)*f)]
   inner.push([chord[0]+Math.cos(dir)*.30*w,chord[1]+Math.sin(dir)*.30*w])
  }
  const lift=(l,y)=>l.map(p=>[p[0],y,p[1]])
  k.ribbon(lift(outer,y1),lift(inner,y1),stageTop);k.ribbon(lift(outer,y1-.045),lift(outer,y1),side);k.ribbon(lift(inner,y1-.045),lift(inner,y1),side)
  k.ribbon(lift(outer,y1-.045),lift(inner,y1-.045),black);k.ribbon(lift(outer.map(p=>[p[0]*.94+front.x*.06,p[1]*.94+front.z*.06]),y0),lift(outer.map(p=>[p[0]*.94+front.x*.06,p[1]*.94+front.z*.06]),y1-.045),black)
  k.ribbon(lift(inner,y0),lift(inner,y1-.045),black)
 }
 slab(rear.x,rear.z,rear.r,FLOOR,.17);slab(rear.x,rear.z,rear.r-.10,FLOOR+.17,.11);slab(rear.x+.05,rear.z-.03,rear.r-.24,FLOOR+.28,.17)
 // 映像を背に置かれた低い長椅子
 for(const b of benches){
  k.box([b.x,FLOOR+.43,b.z],[b.w,.045,b.d],[.035,.035,.038],0,b.yaw)
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw)
  for(const u of [-.68,.68])for(const v of [-.13,.13])k.box([b.x+c*u+s*v,FLOOR+.205,b.z-s*u+c*v],[.032,.41,.032],[.04,.04,.043],kind.metal,b.yaw)
  for(const u of [-.68,.68])k.box([b.x+c*u,FLOOR+.13,b.z-s*u],[.026,.026,.26],[.04,.04,.043],kind.metal,b.yaw)
 }
 // 画面の上端に沿う灯具用の配管を二重に。灯体と投影機の数は写真で見える範囲。
 for(const [inset,y] of [[1.15,4.98],[1.95,5.12]]){
  const ring=Array.from({length:61},(_,i)=>three.at(a+(b-a)*i/60,inset)).filter(p=>two.gap(...p)>.5)
  k.tube(ring.map(p=>[p[0],y,p[1]]),[.024,.024],[.040,.040,.043],kind.metal,7)
  for(let i=3;i<ring.length-2;i+=7)k.tube([[ring[i][0],y,ring[i][1]],[ring[i][0],top,ring[i][1]]],[.010,.010],[.03,.03,.032],kind.metal,5)
 }
 for(let i=0;i<15;i++){
  const t=a+(b-a)*(i+.6)/15.4,inset=i%2?1.15:1.95,y=i%2?4.98:5.12,p=three.at(t,inset)
  if(two.gap(...p)<.6)continue
  const aim=[three.x+(i%3-1)*1.4,FLOOR,three.z+(i%4-1.5)*1.3],d=[aim[0]-p[0],aim[1]-y,aim[2]-p[1]],l=Math.hypot(...d),n=d.map(v=>v/l)
  const q=s=>[p[0]+n[0]*s,y-.20+n[1]*s,p[1]+n[2]*s]
  k.box([p[0],y-.07,p[1]],[.17,.10,.13],[.024,.024,.027],kind.metal,t)
  k.tube([q(-.07),q(.13)],[.082,.092],[.026,.026,.029],kind.metal,14)
  k.disc(q(.132),n,.076,i%4===1?[2.6,2.45,2.05]:[.33,.34,.36],kind.glow,20)
 }
 for(const f of [.22,.40,.60,.79]){
  const t=a+(b-a)*f,p=three.at(t,2.75),yaw=-t
  k.box([p[0],5.18,p[1]],[.52,.20,.44],[.21,.21,.215],0,yaw);k.tube([[p[0],5.28,p[1]],[p[0],top,p[1]]],[.025,.025],[.03,.03,.033],kind.metal,8)
  const e=three.at(t,2.50);k.disc([e[0],5.17,e[1]],[e[0]-p[0],0,e[1]-p[1]],.062,[.10,.12,.17],kind.glaze,20)
 }
 // 出口の誘導灯と、階段室のガラス越しの明かり。段裏と同じ淡い色が見える。
 print.sign([247.42,2.98,-121.02],[.962,0,.272],.42)
 const pane=arcs(two,-.12,(x,z)=>x>254.95&&x<256.20&&z>-123)[0],deep=arcs(two,.02,(x,z)=>x>254.95&&x<256.20&&z>-123)[0]
 k.ribbon(pane.map(p=>[p[0],4.02,p[1]-.02+.05]),pane.map(p=>[p[0],5.92,p[1]-.02+.05]),[.68,.40,.15],kind.glow)
 for(const p of [pane[0],pane.at(-1)])k.box([p[0],4.97,p[1]+.05],[.07,1.98,.09],[.020,.018,.017],kind.timber)
 for(const y of [3.98,5.95,4.95])k.ribbon(pane.map(p=>[p[0],y-.03,p[1]+.09]),pane.map(p=>[p[0],y+.03,p[1]+.09]),[.020,.018,.017])
 // 作品の解説板。二つの舞台の写真(2025年8月6日)で壁際に立つ一枚。
 print.panel('film',{x:257.55,y:1.42,z:-120.72},[-.05,.10,1],.62,.90)
 return deep
}
