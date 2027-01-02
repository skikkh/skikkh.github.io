// 三菱未来館の西の退場路。サンカクパークから下りた幅5.55mのスロープ（hall-e05）は、元の3Dでは地面で終わっていた。
// 協会の360度実写 153-3・153-4・154-0 では、下り切った所が高さ約0.48mの踊り場になり、3段下りて広場の溝蓋の手前の床へ出る。
// 段と手すりの端は、写真の角度と、大阪市の2025年の空中写真で合わせた。段の高さは写真からの計算値（誤差3cm前後）。
import {workbench} from './facility-kit.js'
import {world,ramp} from './hall-e05-plan.js'
const HIGH=ramp.base,RUN=8.2,TREAD=.35,WIDE=ramp.width
// t はスロープの下端から広場へ、w は東の縁から西へ。
export const walk=(t,w)=>{const a=ramp.length+t;return world(ramp.p[0]+ramp.d[0]*a+ramp.n[0]*w,ramp.p[1]+ramp.d[1]*a+ramp.n[1]*w)}
const O=walk(0,0),X=walk(1,0),Y=walk(0,1),dx=X[0]-O[0],dz=X[1]-O[1],nx=Y[0]-O[0],nz=Y[1]-O[1]
export function miraiStep(x,z){
 if(x<494||x>508||z< -33||z> -18)return null
 const a=x-O[0],b=z-O[1],t=a*dx+b*dz,w=a*nx+b*nz
 if(t<0||w<0||w>WIDE||t>RUN+2*TREAD)return null
 return t<=RUN?HIGH:HIGH*(t<=RUN+TREAD?2:1)/3
}
export const slab=[[RUN+2*TREAD-.05,-.18],[10.783,-.18],[13.385,WIDE+.12],[RUN+2*TREAD-.05,WIDE+.12]]
const rails=[-.09,WIDE+.09]
// 東側は、前庭から上がってくる坂（ext-i-mirai-fore.js）との間が開いている。
const OPEN=4.1
export const miraiRailBlocks=rails.map((w,i)=>({points:[walk(i?-.4:OPEN,w),walk(RUN+2*TREAD+.05,w)],h:1.1}))
export function miraiEntry(scene,light){
 const [cx,cz]=walk(5,WIDE/2),kit=workbench(scene,light,'三菱未来館の退場路の段と手すり',cx,cz,12,()=>0)
 const concrete=0x9fa3a8,riser=0x8d9196,pipe=0xd9dcdd,dark=0x23262a
 const face=(p,k)=>{
  // 上から見て反時計回りにそろえる
  const F=[],n=p.length;for(let i=2;i<n;i++)F.push(0,i-1,i);kit.surface(p,F,k)
 }
 const v=(t,w,y)=>{const [x,z]=walk(t,w);return [x,y,z]}
 const top=(t0,t1,w0,w1,y,k)=>face([v(t0,w0,y),v(t1,w0,y),v(t1,w1,y),v(t0,w1,y)],k)
 const front=(t,w0,w1,y0,y1,k)=>face([v(t,w0,y0),v(t,w1,y0),v(t,w1,y1),v(t,w0,y1)].reverse(),k)
 const side=(t0,t1,w,y0,y1,k,flip)=>{const q=[v(t0,w,y0),v(t1,w,y0),v(t1,w,y1),v(t0,w,y1)];face(flip?q:q.reverse(),k)}
 top(-.02,RUN,0,WIDE,HIGH,concrete)
 for(let i=0;i<3;i++){
  const y=HIGH*(3-i)/3,t=RUN+i*TREAD
  if(i)top(t-TREAD,t,0,WIDE,y,concrete)
  front(t,0,WIDE,y-HIGH/3-.01,y,riser)
  // 段鼻の細い影
  front(t+.003,0,WIDE,y-.012,y-.004,0x8f9294)
 }
 // 両脇の低い縁。段の外側では斜めに下がる。
 for(const [w0,w1,flip] of [[-.18,0,true],[WIDE,WIDE+.18,false]]){
  const curb=[[flip?OPEN:-.02,HIGH+.09],[RUN,HIGH+.09],[RUN+2*TREAD+.15,.14],[RUN+2*TREAD+.45,.14]]
  for(let i=1;i<curb.length;i++){
   const [a,h]=curb[i-1],[b,k]=curb[i]
   face([v(a,w0,h),v(b,w0,k),v(b,w1,k),v(a,w1,h)],concrete)
   for(const [w,f] of [[w0,true],[w1,false]]){const q=[v(a,w,-.02),v(b,w,-.02),v(b,w,k),v(a,w,h)];face(f?q:q.reverse(),riser)}
  }
  const end=RUN+2*TREAD+.45;front(end,w0,w1,-.02,.14,riser)
 }
 // 段の下から溝蓋までの、平らなコンクリートの床と、東の端の溝をふさぐ板。元は敷石が段の下まで続いていた。
 face(slab.map(([t,w])=>v(t,w,.013)),concrete)
 // 白い管の手すり。約0.95mごとの柱が横桟の外に立ち、段の所で折れて下がる。
 for(const w of rails){
  const from=w<0?OPEN:0,path=[[from,HIGH],[RUN,HIGH],[RUN+2*TREAD+.05,.02]]
  for(let i=0,n=w<0?4:8;i<=n;i++){const t=from+(RUN-from)*i/n;kit.pipe(v(t,w,HIGH),v(t,w,HIGH+1.13),.024,pipe,'普通',8)}
  kit.pipe(v(RUN+2*TREAD+.05,w,.02),v(RUN+2*TREAD+.05,w,1.02),.024,pipe,'普通',8)
  for(const h of [1.02,.56])for(let i=1;i<path.length;i++)kit.pipe(v(path[i-1][0],w,path[i-1][1]+h),v(path[i][0],w,path[i][1]+h),.021,pipe,'普通',8)
 }
 // 広場との境の、細い格子の溝蓋。
 const a=[501.34,.012,-31.635],b=v(13.473,WIDE+.05,.012),l=Math.hypot(b[0]-a[0],b[2]-a[2]),ux=(b[0]-a[0])/l,uz=(b[2]-a[2])/l
 for(const [o,q,k] of [[-.11,.11,0x5d6266]]){
  face([[a[0]-uz*o,.011,a[2]+ux*o],[b[0]-uz*o,.011,b[2]+ux*o],[b[0]-uz*q,.011,b[2]+ux*q],[a[0]-uz*q,.011,a[2]+ux*q]].reverse(),k)
 }
 for(const o of [-.1,-.06,-.02,.02,.06,.1])kit.box((a[0]+b[0])/2-uz*o,.016,(a[2]+b[2])/2+ux*o,l,.008,.012,Math.atan2(uz,ux),0xa4a9ad)
 // 砂の帯に埋めた丸い踏み石3枚
 for(const [x,z] of [[496.85,-27.68],[497.1,-27.24],[497.32,-26.78]])face(Array.from({length:18},(_,i)=>[x+.21*Math.sin(i*Math.PI/9),.012,z+.21*Math.cos(i*Math.PI/9)]),0x7d858c)
 // 踊り場の東の隅の黒い投光器2台
 for(const t of [RUN-.55,RUN-.95]){const [x,z]=walk(t,.32);kit.box(x,HIGH+.13,z,.3,.26,.24,Math.atan2(dz,dx),dark)}
 return kit.end()
}
