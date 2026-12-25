// 砂の部屋。協会55・62・71秒、LAVA RH3219_0012、展示設計5・7、施工会社13、協会紹介6、BeWunder 2/3、散策219・257・267秒。
// 部屋の内法と通行の範囲は従来どおり。卓・天蓋・台・籠・地図・配管の形は上の写真を重ねて採った。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {turn,parts27,x0,z0} from './kuwait-parts.js'
import {kuwaitWay} from './kuwait-path.js'
const shade=[.2,.18,.17,1],dark=[.029,.03,.048,3],pipe=[.64,.2,.15,4]
const place=(u,y,d)=>[x0+u*.95252088-d*.30447328,y,z0+u*.30447328+d*.95252088]
// 通行側を実測の配置へ直したときだけ、扉・球・投影台もそれに従う。今の通行範囲では従来の位置に置く。
export function plan27(){
 const way=(u,d)=>{const p=place(u,0,d);return kuwaitWay(p[0],p[2])}
 return {
  door:way(-8.72,-8.4)===true?-9.13:-11.19,
  ball:way(-6.72,-2.8)===false?[-6.72,-2.8,-1,0]:[-8.23,-5.04,-.7071,.7071],
  bird:way(-12.2,-12.8)===false
 }
}
// 卓の外周。南北に長く、西側の中ほどより南がくびれた豆形。周長で等分し、札の字幅が場所で変わらないようにする。
const heart=[-7.41,-14.81]
const outline=(()=>{
 const n=240,p=[],l=[0]
 for(let i=0;i<=n;i++){
  const a=turn*i/n,z=1.59*Math.sin(a)
  let x=.88*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.86
  if(x<0)x*=1-.44*Math.exp(-(((z-.2)/.46)**2))
  p.push([heart[0]+x,heart[1]+z])
  if(i)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 }
 const at=s=>{
  s=(s-Math.floor(s))*l[n]
  let a=0,b=n
  while(b-a>1){const m=a+b>>1;if(l[m]>s)b=m;else a=m}
  const t=(s-l[a])/(l[b]-l[a])
  return [p[a][0]+(p[b][0]-p[a][0])*t,p[a][1]+(p[b][1]-p[a][1])*t]
 }
 return {length:l[n],at,near:(x,z)=>{let k=0,m=9;p.forEach(([u,v],i)=>{const d=Math.hypot(u-x,v-z);if(d<m){m=d;k=i}});return l[k]/l[n]}}
})()
function rim(s,out,h){
 const [x,z]=outline.at(s),[a,b]=outline.at(s-.006),[c,d]=outline.at(s+.006),l=Math.hypot(c-a,d-b)
 return [x+(d-b)/l*out,h,z-(c-a)/l*out]
}
// 傾いた帯の上の位置。w=0が砂側の上端、1が外の下端。
const band=(s,w,lift=0)=>rim(s,-.115+.115*w+.86*lift,.936-.166*w+.5*lift)
const spot={stone:outline.near(-7.74,-16.26),boat:outline.near(-8.04,-14.98),column:outline.near(-8.17,-13.86),jar:outline.near(-7.42,-13.2),statue:outline.near(-6.58,-14.1),comb:outline.near(-6.6,-15.45)}
const label=(s,u,v)=>band(s-(u-.5)*1.17/outline.length,.14+.74*v,.004)
// 展示解説は角度1.16の周りが舟、2.32の周りが女性像。高さは.84が上端、.604が下端。
export function sandEdge27(t,r,h){
 const boat=t<1.74
 return label(boat?spot.boat:spot.statue,.5-(t-(boat?1.16:2.32))/.966,(.84-h)/.236)
}
// LAVA 0012 の北壁と協会55秒の切出しを、西の隅と丸囲みのクウェートで重ねた座標。
const wallA=(u,v)=>[-13.3+u/208.8,3.68-v/208.8]
const wallB=(u,v)=>[-9.85+u/150.8,5.58-v/150.8]
const wallC=(u,v)=>[-11.264+(u-361)*.01279,2.804-(v-234)*.01279]
const westC=(u,v)=>wallC(375+u/7,185+v/7),eastC=(u,v)=>wallC(465+u/6,180+v/6)
const pairs=(f,s)=>s.trim().split(/\s+/).map(q=>f(...q.split(',').map(Number)))
export function sand27(meshes,light,base){
 const {box,grid,beam,ball,face,finish}=parts27(meshes,light,base),plan=plan27()
 const mix=(a,b,t)=>a+(b-a)*t,bump=(x,a,w)=>Math.exp(-(((x-a)/w)**2))
 box(shade,-7.07,.018,-14.5,12.54,.038,12.15)
 box(dark,-7.07,5.83,-14.5,12.54,.14,12.15)
 box(shade,-13.27,2.89,-14.56,.12,5.86,12.19)
 box(shade,-.9,2.88,-13.14,.14,5.8,9.46)
 // 真珠側の壁。箔はあちらの面だけで、こちらは塗り壁と両開きの枠。
 const left=plan.door-1.22,right=plan.door+1.22
 for(const [a,b,h,t]of [[-13.27,left,0,5.76],[right,-.84,0,5.76],[left,right,2.66,5.76]])box(shade,(a+b)/2,(h+t)/2,-8.53,b-a,t-h,.066)
 for(const x of [left,right])box([.25,.225,.215,1],x,1.35,-8.575,.075,2.7,.035)
 box([.25,.225,.215,1],plan.door,2.69,-8.575,2.51,.07,.035)
 // 両側の壁を中心に同心の弧で垂れる布。壁に近いほど低く、間は黒い天井。東は中心が南寄りで、南の壁に当たる所で切れる。
 for(const side of [1,-1])for(let k=0;k<16;k++){
  const cx=side>0?-13.2:-.98,cz=side>0?-12.5:-11.4,a=5.75-k*.34,n=(side>0?6.2:7.2)-k*(side>0?.13:.16),s=(side>0?6.4:6)-k*.1,low=4.5-k*.15,top=Math.min(5.74,low+1.12)
  const end=Math.asin(Math.min(1,(-8.6-cz)/s))
  const tone=.94+.06*Math.sin(k*2.4+side)
  const drape=(t,f,push=0)=>{
   const q=-Math.PI/2+t*(end+Math.PI/2),wave=.06*Math.sin(q*6.2+k*.9+side)+.034*Math.sin(q*14+k*2.1)
   const r=1+(wave*(1.2-f)+.05*Math.sin(f*3.1)+push)/a
   return [cx+side*a*r*Math.max(0,Math.cos(q))**.82,mix(low+.075*Math.sin(q*8.3+k*1.7)+.035*Math.sin(q*21+k*2.9)+.24*(1-Math.cos(q))*(k<5?1:.35),top,f),Math.min(-8.6,cz+(q<0?n:s)*Math.sin(q)*r),f]
  }
  grid([tone,tone*.985,tone*.96,2],24,2,(t,f)=>drape(t,f))
  // 布の裏に沿う点の光。
  if(k%3===1){
   let l=0,last
   grid([.78,.9,1,12],24,1,(t,f,i)=>{
    const p=drape(t,.8,.016)
    if(i===0)l=0;else l+=Math.hypot(p[0]-last[0],p[2]-last[2])
    last=p
    return [p[0],p[1]-.018+.036*f,p[2],l]
   })
  }
 }
 // 布の間の桟、投光器、投影機、音響。
 for(const x of [-7.5,-6.7])beam(dark,[x,5.5,-20.4],[x,5.5,-8.7],.028,5)
 for(const z of [-18.6,-16.4,-14.2,-12,-9.8])beam(dark,[-8.6,5.42,z],[-5.6,5.42,z],.024,5)
 function lamp(x,y,z,tilt=0){
  beam(dark,[x,5.6,z],[x,y+.12,z],.012,4)
  beam(dark,[x,y+.13,z-tilt*.4],[x,y-.09,z+tilt*.6],.06,8,.074)
  grid([1,.9,.8,5],8,1,(t,f)=>[x+.058*f*Math.cos(turn*t),y-.094,z+tilt*.6+.058*f*Math.sin(turn*t)])
 }
 for(const [x,z]of [[-7.1,-17.2],[-6.95,-15.3],[-7.25,-13.1],[-7.05,-10.9]])lamp(x,4.86,z,.05)
 box(dark,-7.18,4.72,-12.05,.36,.74,.3)
 beam(dark,[-8.75,5.7,-18.1],[-8.75,4.62,-18.1],.03,6)
 box([.25,.27,.31,3],-8.75,4.5,-18.1,.62,.17,.42)
 box([.12,.13,.15,3],-8.75,4.385,-18.1,.56,.07,.37)
 ball([1,.83,.6,5],-8.58,4.47,-18.32,.05,.05,.014,9,5)
 // 卓。くびれた台座、椀形の胴、傾いた札の帯、内側の縁と砂。
 const bowl=[[.66,.036],[.625,.075],[.61,.15],[.64,.23],[.74,.34],[.86,.475],[.955,.62],[.985,.735]]
 grid([.25,.222,.21,1],60,bowl.length-1,(t,f,i,j)=>{
  const [k,h]=bowl[j],[x,z]=outline.at(t)
  return [heart[0]+(x-heart[0])*k,h,heart[1]+(z-heart[1])*k]
 })
 grid([.19,.17,.165,1],60,1,(t,f)=>rim(t,-.012+.012*f,.735+.022*f))
 // 帯は札の地色へ滑らかにつなぐ。舟は青灰、女性像は赤橙の投光。
 const glow=(s,a)=>{let d=Math.abs(s-a);d=Math.min(d,1-d);const q=Math.max(0,Math.min(1,(.17-d)/.075));return q*q*(3-2*q)}
 grid([.43,.31,.37,13],72,1,(t,f)=>[...band(t,f),glow(t,spot.statue)-glow(t,spot.boat)])
 grid([.86,.6,.42,1],60,1,(t,f)=>f?band(t,0):rim(t,-.135,.8))
 const relief=(x,z,r)=>.822+(.05*Math.sin(2.7*x+1.4*z)*Math.sin(3.6*z-1.1*x)+.028*Math.sin(7.3*x+5*z)+.1*bump(x+7.32,0,.27)*bump(z+15.28,0,.3)+.066*bump(x+7.1,0,.25)*bump(z+13.9,0,.33))*Math.min(1,(1-r)*4)
 grid([1,.897,.68,6],56,9,(t,r)=>{
  const [x,,z]=rim(t,-.137,0),u=mix(heart[0]+.12,x,r),v=mix(heart[1],z,r)
  return [u,relief(u,v,r),v]
 })
 // 造作の台。前縁の平面線(進行方向の右が奥)、張り出して下がくびれる断面、壁へ起き上がる背。
 const section=[[.05,.036],[.1,.09],[.17,.27],[.175,.5],[.115,.7],[.03,.83],[0,.895],[.018,.955],[.085,.995]]
 function counter(path,n,height,back,top,rows){
  const curve=new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z)))
  const front=(t,inset)=>{
   const p=curve.getPoint(t),d=curve.getTangent(t)
   return [p.x+d.z*inset,p.z-d.x*inset]
  }
  grid(shade,n,section.length-1,(t,f,i,j)=>{const [x,z]=front(t,section[j][0]);return [x,section[j][1]*height,z]})
  grid(shade,n,rows.length-1,(t,_f,_i,j)=>{
   const f=rows[j]
   const [x,z]=front(t,.085),[u,v]=back(t),a=mix(x,u,f),b=mix(z,v,f)
   return [a,top(a,b,f),b]
  })
  return (t,j)=>{const [x,z]=front(t,section[j][0]-.004);return [x,section[j][1]*height,z]}
 }
 // 点検口の継ぎ目。
 const hatch=(at,a,b)=>{
  const line=[[a,7],[a,6],[a,5],[a,4],[a,3],[a,2],[a,1],[b,1],[b,2],[b,3],[b,4],[b,5],[b,6],[b,7]].map(([t,j])=>at(t,Math.min(j,6)))
  for(let i=1;i<line.length;i++)beam(dark,line[i-1],line[i],.0045,4)
 }
 // 三つの環の台。
 const ringTable=counter([[-.97,-17.2],[-1.75,-17],[-2.42,-16.45],[-2.85,-15.5],[-3.03,-14],[-3.1,-12.2],[-3.1,-10.6],[-2.86,-9.6],[-2.2,-8.98],[-.97,-8.8]],44,1.012,t=>[-.965,mix(-17.05,-8.9,t)],
  (x,z,f)=>1.007+(.09+.62*bump(z,-9.75,1.25)+.17*bump(z,-16.8,.7))*Math.max(0,(f-.93)/.07)**1.5+.3*bump(z,-9.1,.55)*f,[0,.4,.75,.9,.93,.965,1])
 hatch(ringTable,.44,.56)
 for(let i=0;i<3;i++){
  const z=-11.41-i*1.92,col=[[.09,.46,.86],[.62,.08,.3],[.74,.44,.07]][i]
  grid([1,.93,.74,5],36,1,(t,h)=>[-1.98+(.655+.065*h)*Math.cos(turn*t),1.0125,z+(.655+.065*h)*Math.sin(turn*t)])
  grid([...col,7],36,1,(t,h)=>[-1.98+.656*h*Math.cos(turn*t),1.0115,z+.656*h*Math.sin(turn*t)])
  // 受話器は北手前に一つ。丸い受け、上の広い胴、巻いた線。
  const x=-2.72,d=z-.47
  beam(dark,[x,1.008,d],[x,1.022,d],.076,12);grid(dark,12,1,(t,f)=>[x+.076*f*Math.cos(turn*t),1.0225,d+.076*f*Math.sin(turn*t)])
  beam(dark,[x,1.024,d],[x+.012,1.112,d],.046,10,.059);ball([.055,.057,.075,3],x+.012,1.112,d,.059,.014,.059,10,4)
  let last
  for(let j=0;j<=6;j++){
   const t=j/6,p=[x+.05+.17*t,1.095+.05*Math.sin(Math.PI*t)-.087*t*t,d+.03*t]
   if(last)beam([.07,.074,.09,3],last,p,.0105,4)
   last=p
  }
  ball([.16,.16,.17,3],...last,.017,.006,.017,6,2)
  // 南手前の二つの丸い釦。左が格子の球、右が鳥の印。
  for(const j of [0,1])grid([.84,.8,.7,14],16,2,(t,h)=>{const r=h>.5?1:h*2,y=h>.75?1.008:1.0215;return [-2.8+.03*j+.052*r*Math.cos(turn*t),y,z+.24+.135*j+.052*r*Math.sin(turn*t),j]})
 }
 for(const [a,b]of [[[-.52,-.13],[.52,-.13]],[[-.52,-.13],[-.4,.07]],[[.52,-.13],[.4,.07]],[[-.4,.07],[.4,.07]],...[-.34,-.17,0,.17,.34].map(u=>[[u,-.13],[u*.86,.07]]),[[-.4,.07],[-.2,.12]],[[-.2,.12],[.2,.12]],[[.2,.12],[.4,.07]]]){
  const at=([u,v])=>[-1.98+v*1.15,1.0135,-15.25+u*.72],p=at(a),q=at(b),l=Math.hypot(q[0]-p[0],q[2]-p[2]),n=[(q[2]-p[2])/l*.006,(p[0]-q[0])/l*.006]
  face([1,.93,.62,5],[p[0]+n[0],p[1],p[2]+n[1]],[q[0]+n[0],q[1],q[2]+n[1]],[q[0]-n[0],q[1],q[2]-n[1]],[p[0]-n[0],p[1],p[2]-n[1]])
 }
 // 交易の籠の台。背が砂丘形に起き、右端は丸く壁へ戻る。
 const trade=counter([[-13.2,-19.5],[-12.5,-19.24],[-11.4,-19.03],[-10,-18.96],[-8.6,-18.98],[-7.4,-19.08],[-6.5,-19.32],[-5.95,-19.74],[-5.8,-20.15],[-5.82,-20.5]],44,.86,t=>[mix(-13.2,-6.0,t),-20.49],
  (x,z,f)=>.856+(.05+.4*bump(x,-9.3,1.45)+.34*bump(x,-12.96,.34)+.06*bump(x,-7,1))*Math.max(0,(f-.52)/.48)**1.35,[0,.3,.52,.64,.76,.88,1])
 hatch(trade,.52,.6)
 const lids=[[.66,.09,.05],[.86,.55,.07],[.16,.4,.1],[.37,.12,.31],[.11,.36,.3],[.72,.27,.4],[.72,.13,.05]]
 const weave=[[.118,0],[.148,.04],[.157,.09],[.149,.135],[.137,.162],[.121,.16]]
 for(let i=0;i<7;i++){
  const x=-10.65+i*.525,z=-19.47,y=.857
  grid([.72,.55,.33,11],18,5,(t,f,k,j)=>[x+weave[j][0]*Math.cos(turn*t),y+weave[j][1],z+weave[j][0]*Math.sin(turn*t),t])
  grid([.8,.7,.62,1],18,2,(t,f)=>[x+(.122-.122*f)*Math.cos(turn*t),y+.16-.05*Math.min(1,f*2)+.007*Math.sin(t*47)*(1-f),z+(.122-.122*f)*Math.sin(turn*t)])
  if(i===0)ball([.33,.1,.045,15],x,y+.112,z,.104,.017,.104,14,4)
  // 開いた蓋は東脇に立てかける。
  const n=[.78,.626],c=[x+.232,y+.097]
  const lid=(r,h,t)=>[c[0]+n[0]*h-n[1]*r*Math.cos(turn*t),c[1]+n[1]*h+n[0]*r*Math.cos(turn*t),z+.02+r*Math.sin(turn*t)]
  const cone=[[0,-.008],[.146,-.008],[.152,.004],[.142,.014],[.07,.03],[.012,.047]]
  grid([...lids[i],11],18,5,(t,f,k,j)=>[...lid(cone[j][0],cone[j][1],t),t])
  ball([...lids[i],1],...lid(0,.063,0),.019,.019,.012,8,5)
  // 前に添えた扇形の札。文字は判読できない。
  const card=[]
  for(let j=0;j<=5;j++)card.push([x+.215*Math.sin(.15+j*.13),y+.004,z+.215*Math.cos(.15+j*.13)])
  for(let j=5;j>=0;j--)card.push([x+.3*Math.sin(.15+j*.13),y+.004,z+.3*Math.cos(.15+j*.13)])
  for(let j=0;j<5;j++)face([.62,.54,.5,1],card[j],card[j+1],card[10-j],card[11-j])
  lamp(x,4.42,-18.75,-.06)
 }
 // 配管と主弁。床へ下りる端柱、鍔と締め具、輪の把手。71秒と55秒の奥。
 const v=-18.05,h=.9
 const flange=(p,q,r=.088)=>{
  const d=q.map((e,i)=>e-p[i]),l=Math.hypot(...d),n=d.map(e=>e/l),u=Math.abs(n[1])>.9?[1,0,0]:[0,1,0],w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]
  beam(pipe,p,q,r,12)
  for(const e of [p,q])grid(pipe,12,1,(t,f)=>e.map((o,i)=>o+(u[i]*Math.cos(turn*t)+w[i]*Math.sin(turn*t))*r*f))
  for(let j=0;j<6;j++){const o=[0,1,2].map(i=>(u[i]*Math.cos(turn*j/6)+w[i]*Math.sin(turn*j/6))*r*.74);beam(pipe,p.map((e,i)=>e+o[i]-n[i]*.011),q.map((e,i)=>e+o[i]+n[i]*.011),.0095,4)}
 }
 for(const [a,b]of [[-.72,1.07],[1.44,3.25]]){
  const end=a<0?a:b,go=a<0?1:-1
  beam(pipe,[a<0?a+.12:a,h,v],[a<0?b:b-.12,h,v],.058,10)
  let last=[end+go*.12,h,v]
  for(let j=1;j<=4;j++){const t=j*Math.PI/8,p=[end+go*.12*(1-Math.sin(t)),h-.12*(1-Math.cos(t)),v];beam(pipe,last,p,.058,10);last=p}
  beam(pipe,last,[end,.05,v],.058,10);flange([end,.037,v],[end,.062,v],.11)
  flange([end+go*.2,h,v],[end+go*.235,h,v])
 }
 for(const x of [-.28,.5,2.05,2.78]){
  beam(pipe,[x,h,v+.17],[x,h,v-.13],.047,9)
  flange([x,h,v-.12],[x,h,v-.15]);flange([x,h,v-.165],[x,h,v-.195])
  beam(pipe,[x,h,v-.195],[x,h,v-.29],.052,9,.034)
  beam([.36,.34,.3,4],[x,h,v-.29],[x,h,v-.375],.014,6)
  const green=[.2,.23,.16,4],hub=[x,h,v-.35]
  grid(green,16,4,(t,w)=>[x+(.13+.0125*Math.cos(turn*w))*Math.sin(turn*t),h+(.13+.0125*Math.cos(turn*w))*Math.cos(turn*t),v-.35+.0125*Math.sin(turn*w)])
  for(let j=0;j<4;j++)beam(green,hub,[x+.13*Math.cos(turn*j/4+.5),h+.13*Math.sin(turn*j/4+.5),v-.35],.0085,4)
 }
 beam(pipe,[1.256,.036,-17.99],[1.256,1.1,-17.99],.205,20)
 grid(pipe,20,1,(t,f)=>[1.256+.205*f*Math.cos(turn*t),1.1,-17.99+.205*f*Math.sin(turn*t)])
 flange([1.256,1.1,-17.99],[1.256,1.135,-17.99],.13);beam(pipe,[1.256,1.13,-17.99],[1.256,1.21,-17.99],.075,12)
 beam(pipe,[1.256,1.2,-17.99],[1.256,1.45,-17.99],.142,8);grid(pipe,8,1,(t,f)=>[1.256+.142*f*Math.cos(turn*t),1.45,-17.99+.142*f*Math.sin(turn*t)])
 flange([1.256,1.45,-17.99],[1.256,1.49,-17.99],.1);beam(pipe,[1.256,1.49,-17.99],[1.256,1.6,-17.99],.05,6)
 for(const s of [-1,1]){beam(pipe,[1.256+s*.12,1.325,-17.99],[1.256+s*.24,1.325,-17.99],.052,10);flange([1.256+s*.23,1.325,-17.99],[1.256+s*.265,1.325,-17.99],.1)}
 beam(pipe,[1.256,1.325,-18.1],[1.256,1.325,-18.22],.052,10);flange([1.256,1.325,-18.21],[1.256,1.325,-18.245],.1)
 // 赤い壁の足元に寄せた砂丘形の裾。
 grid([.4,.13,.1,8],30,6,(t,f)=>{
  const x=mix(-.95,5.55,t),y=(.5+.56*bump(x,1.5,1.35)+.2*bump(x,4.6,.9))*(1-f)**1.55
  return [x,.036+y,-17.588-.44*Math.sin(f*Math.PI/2)]
 })
 // 北西の両開き扉と誘導灯。
 box([.038,.582,.456,5],-13.175,2.49,-18.636,.03,.17,.34)
 box([.42,.37,.36,3],-13.19,2.49,-18.636,.04,.23,.56)
 box([.25,.2,.19,1],-13.19,1.16,-18.636,.034,2.32,1.62)
 for(const s of [-1,1]){
  box(dark,-13.171,1.16,-18.636+s*.815,.012,2.32,.016)
  box(dark,-13.166,1.03,-18.636+s*.085,.03,.16,.045)
  beam([.1,.1,.11,3],[-13.135,1.06,-18.636+s*.085],[-13.135,1.06,-18.636+s*.21],.011,5)
 }
 box(dark,-13.171,1.16,-18.636,.012,2.32,.012);box(dark,-13.171,2.325,-18.636,.012,.016,1.64)
 // 北壁。地図、砂漠の地平、出口脇の暗い戸口、映像室へ続く空と草地。
 const north=-20.497,wallpaper=(a,b,k)=>grid([.3,.1,.08,k],1,1,(t,f)=>[mix(a,b,t),5.76*f,north])
 box(shade,-7.11,2.87,-20.58,12.47,5.86,.146);box([.433,.181,.172,8],2.26,2.65,-20.58,6.95,5.42,.143)
 wallpaper(-13.2,-.05,10);wallpaper(-.05,5.68,9)
 box([.012,.012,.02,3],-.58,1.06,north+.01,.86,2.12,.02)
 // 分割した三角形の単色面。
 const tile=(color,points,d=.006)=>{
  const p=points.map(([x,y])=>new T.Vector2(x,y))
  if(T.ShapeUtils.isClockWise(p))p.reverse()
  for(const f of T.ShapeUtils.triangulateShape(p,[]))face(color,...f.map(k=>[p[k].x,p[k].y,north+d]))
 }
 const land=[.375,.13,.115,16],sea=[.11,.036,.036,16]
 tile(land,pairs(wallA,'262,142 300,135 345,128 358,150 385,156 430,166 470,170 505,180 515,215 535,250 552,287 562,301 602,294 590,330 560,365 530,400 540,440 531,468 365,468 350,430 353,380 325,340 290,335 245,331 215,305 195,270 192,235 205,205 225,180 245,155'))
 tile(land,[...pairs(wallA,'240,135 243,82 285,80 300,55 270,20 255,-60 262,-205 700,-212 1080,-205'),...pairs(wallB,'190,165 240,172 300,150 345,178 420,186 470,196 515,214 520,236 475,234 440,247 412,242 402,262 385,290 372,308 370,284 398,240 352,248 310,262 288,290 303,306 292,340'),...pairs(wallA,'1143,40 1130,75 1100,95 1071,113 1080,146 1061,151 1050,125 1026,120 1008,117 1012,141 1038,165 1034,200 1000,225 965,240 946,238 952,285 926,312 905,290 896,306 912,342 900,336 885,290 868,262 848,231 820,240 785,270 765,320 745,290 735,235 700,228 650,210 620,205 598,190 583,175 598,205 622,224 642,211 655,235 620,270 566,296 550,270 526,225 509,186 513,150 501,136 465,129 430,118 424,104 440,98 520,101 546,97 530,70 495,73 480,64 455,80 430,95 415,109 404,124 385,101 372,75 370,90 386,116 378,121 355,80 330,95 318,105 298,112 282,130 262,138')])
 for(const s of ['1085,166 1115,150 1140,125 1146,100 1157,101 1141,142 1110,166 1090,181','1150,74 1177,86 1155,100','871,335 900,361 931,396 915,393 885,361','951,376 985,335 1012,334 1000,371 978,392 955,388','1016,259 1029,256 1034,291 1056,326 1040,331 1024,300','1111,381 1141,378 1216,401 1190,408 1150,400','777,309 789,325 782,334 774,322','1018,216 1027,211 1024,231 1017,229','25,376 62,379 84,401 70,440 48,467 25,467'])tile(land,pairs(wallA,s))
 tile(sea,pairs(wallA,'580,65 612,60 618,80 605,100 620,130 598,133 588,110 577,86'),.009)
 const country=(color,f,s)=>tile([...color,5],pairs(f,s),.011)
 country([.2,.085,.5],westC,'280,155 330,165 340,225 430,215 475,190 530,200 550,240 548,330 580,385 575,420 530,430 485,405 440,405 400,385 365,345 335,320 310,280 290,210')
 country([.12,.42,.33],westC,'530,475 505,440 480,430 470,500 415,520 425,562 470,555 510,510')
 country([.56,.35,.07],westC,'330,560 345,535 415,525 420,570 400,585 335,612')
 country([.54,.11,.27],westC,'75,855 110,870 105,920 150,955 205,950 215,985 222,1010 160,1022 130,1000 80,970 52,915')
 country([.06,.21,.63],eastC,'95,262 165,265 175,310 205,350 305,388 320,375 395,370 425,350 428,362 395,385 365,440 350,410 318,395 305,440 295,475 240,510 205,545 200,590 163,640 140,600 118,550 95,455 45,440 40,415 70,400 55,355 110,320')
 country([.21,.04,.53],eastC,'85,180 180,165 185,110 275,55 330,90 335,118 415,155 560,160 620,130 625,112 700,95 725,72 685,68 735,0 820,0 835,35 910,65 895,105 860,115 865,135 770,200 735,185 700,210 710,230 755,238 715,265 745,330 735,375 690,430 600,465 545,430 480,450 455,440 432,375 410,345 300,375 195,335 165,275 125,250 125,215')
 for(const s of ['850,295 875,285 890,268 930,268 960,225 985,185 1003,205 995,265 935,290 875,300 860,330','1000,115 1045,150 985,170'])country([.47,.03,.33],eastC,s)
 // 航路。折れ線を細い帯でつなぐ。
 const route=(color,points)=>{
  const p=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)),false,'centripetal'),n=points.length*3
  grid([...color,5],n,1,(t,f)=>{const a=p.getPoint(t),d=p.getTangent(t),w=(f-.5)*.0125;return [a.x-d.y*w,a.y+d.x*w,north+.014]})
 }
 route([.6,.36,.33],pairs(westC,'340,345 303,410 300,540'))
 route([.3,.42,.86],pairs(westC,'350,350 410,400 480,408 620,490 700,570 760,595'))
 route([.43,.12,.47],[...pairs(westC,'350,350 480,420 610,520 680,660 760,750 850,755 950,700 1050,668'),...pairs(eastC,'440,655 520,690 582,655 592,570 690,435')])
 route([.35,.19,.62],[...pairs(westC,'350,350 480,424 620,540 700,710 850,797 1040,730'),...pairs(eastC,'440,680 540,720 606,640 640,550 700,490 890,430 930,300')])
 route([.55,.33,.36],pairs(westC,'550,480 540,530 480,620 440,690 380,770 220,920'))
 route([.42,.3,.6],pairs(westC,'365,325 490,325 505,290 470,250 410,230'))
 const seal=(p,r,color)=>grid([...color,17],14,2,(t,f)=>[p[0]+r*f*Math.cos(turn*t),p[1]+r*f*Math.sin(turn*t),north+.017,f])
 for(const [f,x,y,c]of [[westC,382,180,[.27,.25,.33]],[westC,435,475,[.45,.62,.56]],[westC,290,590,[.45,.33,.32]],[westC,160,905,[.5,.52,.35]],[eastC,170,497,[.3,.52,.62]],[eastC,663,364,[.5,.32,.35]],[eastC,927,201,[.12,.5,.72]]])seal(f(x,y),f===westC?.099:.088,c)
 // 丸囲みのクウェートと、地図上の本来の位置。
 const kuwait='-16,20 -6,2 1,0 9,0 10,5 13,3 16,9 13,12 9,8 3,13 11,14 16,27 -1,29 -5,21',centre=wallA(425,183)
 grid(sea,36,1,(t,f)=>[centre[0]+.352*f*Math.cos(turn*t),centre[1]+.352*f*Math.sin(turn*t),north+.012])
 grid([.5,.2,.17,16],36,1,(t,f)=>[centre[0]+(.35+.013*f)*Math.cos(turn*t),centre[1]+(.35+.013*f)*Math.sin(turn*t),north+.015])
 tile([.47,.17,.15,16],pairs((u,w)=>[centre[0]+(u-.5)*.0158,centre[1]-(w-14.8)*.0158],kuwait),.015)
 const home=wallA(582,181)
 grid(sea,16,1,(t,f)=>[home[0]+.046*f*Math.cos(turn*t),home[1]+.046*f*Math.sin(turn*t),north+.015])
 tile([.5,.2,.17,16],pairs((u,w)=>[home[0]+u*.002,home[1]-(w-14.8)*.002],kuwait),.018)
 // 配管の通路と、その先の映像壁。
 box([.387,.202,.163,8],2.27,2.61,-17.51,6.45,5.27,.152)
 box(shade,2.41,.011,-19.13,6.86,.05,3.24)
 box(dark,2.39,5.52,-19.14,6.87,.142,3.51)
 box([.862,.795,.684,9],5.765,2.681,-19.35,.161,5.32,3.69)
 grid([.039,.048,.092,3],24,1,(t,f)=>[5.664,f*(1.845+.704*Math.sqrt(Math.max(0,1-(2*t-1)**2))),-20.292+t*1.409])
 grid([.839,.669,.473,5],24,1,(t,f)=>[5.633,1.845+(.706+.099*f)*Math.sin(t*3.141593),-19.585+(.706+.099*f)*Math.cos(t*3.141593)])
 for(const v of [-20.34,-18.83])box([.839,.669,.473,5],5.624,.94,v,.055,1.88,.096)
 if(plan.bird)counter([[-13.2,-9.25],[-12.7,-9.5],[-12.25,-10.05],[-11.98,-10.8],[-11.78,-11.9],[-11.72,-13.2],[-11.8,-14.5],[-12.12,-15.6],[-12.7,-16.35],[-13.2,-16.75]],40,.9,t=>[-13.2,mix(-9.4,-16.6,t)],
   (x,z,f)=>.895+(.24+.46*bump(z,-15.4,.95)+.5*bump(z,-10.4,1.25))*Math.max(0,(f-.64)/.36)**1.4,[0,.35,.64,.73,.82,.91,1])
 print27(meshes,light,base,plan.bird)
 finish('砂の投影台と膜・交易品と三つの環',24,sandlight)
}
const sandlight=`
 vec2 a27=vec2(x+7.41,z+14.81);
 // 55秒。北は朱、南は青紫。部屋の奥行きで移り、境は台の上を斜めに横切る。
 float cool27=smoothstep(-2.1,3.1,a27.y+.22*a27.x);
 vec3 wash27=mix(vec3(1.08,.2,.105),vec3(.15,.19,1.12),cool27);
 float plum27=cool27*(1.-cool27)*4.;
 wash27+=vec3(.05,.02,.13)*plum27;
 float near27=length(cameraPosition-P);
 float grit27=grain27(floor(vec2(x+y*.7,z-y*.6)*150.))*(1.-smoothstep(1.5,6.5,near27))+.5*smoothstep(1.5,6.5,near27);
 if(k<1.5){
  float up27=step(.6,abs(N.y));
  // 布の隙間を抜けた光の筋。壁では縦、床では奥行きに沿う。
  float ray27=.5+.5*sin(mix(1.7*(x+z)+.55*y,2.1*x+.5*z,up27)*2.6+1.3*sin(.9*z-.6*y));
  float level27=(.42+.26*diffuse+.1*glint)*mix(.86,1.1,ray27)*(.86+.28*grit27);
  level27*=mix(1.,.5,smoothstep(2.6,5.2,y));
  // 卓の砂、環、籠の灯から近くの面へ返る光。
  float table27=exp(-2.1*max(0.,length(a27*vec2(1.35,.82))-1.25))*step(y,1.6);
  rgb=col*(wash27*2.5+.36)*level27+vec3(.2,.105,.05)*table27*col*4.;
  if(y<.06&&x>-.9)rgb=col*vec3(2.1,.42,.24)*(.5+.4*grit27)+vec3(.62,.17,.05)*(exp(-5.*dot(vec2(x+.28,z+18.9),vec2(x+.28,z+18.9)))+exp(-5.*dot(vec2(x-.5,z+18.9),vec2(x-.5,z+18.9)))+exp(-5.*dot(vec2(x-2.05,z+18.9),vec2(x-2.05,z+18.9))));
  float slot27=(x+10.65)/.525,basket27=length(vec2((fract(slot27+.5)-.5)*.525,z+19.47));
  if(y>.8&&y<1.1&&z< -19.&&slot27>-.5&&slot27<6.5)rgb+=vec3(.72,.42,.25)*exp(-42.*basket27*basket27)*(.4+col);
  if(x>-3.3&&y>.99&&y<1.02)rgb+=vec3(.16,.15,.12)*exp(-14.*abs(length(vec2(x+1.98,mod(z+16.21,1.92)-.96))-.69));
 }
 else if(k<2.5){
  // 薄い布は裏からも光り、下端ほど明るい。
  float thread27=.94+.06*sin(atan(z+(x<-7.1?12.5:11.4),x+(x<-7.1?13.2:.98))*90.+4.*y);
  float lit27=.5+.34*(1.-U.y)+.26*abs(dot(N,normalize(vec3(.4,.3,.7))));
  rgb=col*(wash27*.92+vec3(.07,.055,.075))*lit27*thread27+vec3(.09,.16,.3)*U.y*U.y*U.y*cool27;
 }
 else if(k<3.5)rgb=col*(1.+.5*glint);
 else if(k<4.5)rgb=col*(vec3(1.05,.62,.55)*(.34+.72*diffuse)+vec3(.35,.16,.12)*glint)+vec3(.07,.012,.006);
 else if(k<5.5)rgb=col*1.52;
 else if(k<6.5){
  // 砂。低い所は橙、高い所は白藤。葉の重なる株と、その長い影を投影で落とす。
  float grain0=grain27(floor(a27*300.));
  float high27=smoothstep(.845,.93,y);
  vec3 dune27=mix(vec3(.86,.44,.25),vec3(.95,.72,.4),smoothstep(.77,.85,y+.02*sin(5.*a27.x+3.*a27.y)));
  dune27=mix(dune27,vec3(.83,.79,.98),high27*.85);
  for(int layer=0;layer<2;layer++){
   vec2 grid27=(a27+(layer==0?vec2(.16,-.1):vec2(0.)))*1.9;
   vec2 id27=floor(grid27);
   float seed27=grain27(id27+.17);
   vec2 leaf27=fract(grid27)-.5-.2*vec2(sin(seed27*19.),cos(seed27*31.));
   float radius27=length(leaf27),phi27=atan(leaf27.y,leaf27.x)+seed27*6.;
   float blade27=.13+.16*pow(abs(cos(3.5*phi27)),.7)*(.8+.2*sin(9.*phi27));
   float palm27=(1.-smoothstep(blade27-.035,blade27,radius27))*step(.5,seed27);
   if(layer==0)dune27=mix(dune27,dune27*vec3(.69,.42,.4),palm27*.8);
   else dune27=mix(dune27,mix(vec3(.18,.33,.42),vec3(.55,.68,.72),smoothstep(0.,.22,radius27)*(.55+.45*cos(7.*phi27))),palm27*.9);
  }
  float edge27=smoothstep(.0,.05,y-.79);
  rgb=dune27*(.72+.34*diffuse)*mix(.7,1.,edge27)+.07*(grain0-.5);
 }else if(k<7.5){
  float r27=length(vec2(x+1.98,mod(z+16.21,1.92)-.96));
  rgb=col*(1.16-.62*smoothstep(.2,.66,r27))+vec3(.06,.05,.045)*exp(-5.*r27)+.03*(grit27-.5);
 }else if(k<8.5)rgb=col*(.44+.15*min(y,3.4)+.3*diffuse)*(.9+.2*grit27)*mix(1.,.55,smoothstep(3.2,5.2,y));
 else if(k<9.5){
  rgb=mix(vec3(.284,.492,.165),mix(vec3(.952,.766,.557),vec3(.131,.569,.961),smoothstep(1.8,3.9,y)),smoothstep(.56,1.68,y));
  float leaf27=atan(y-2.685,z+18.2);
  float fan27=length(vec2(y-2.685,z+18.2))-.76*abs(sin(6.*leaf27));
  if(fan27<0.)rgb=vec3(.269,.455,.088);
  if(abs(z+18.2)<.063&&y<2.67)rgb=vec3(.478,.372,.215);
 }else if(k<10.5){
  // 上は黒く沈み、地平の近くが赤い。右半分は砂丘と集落。
  vec3 sky27=mix(vec3(.27,.075,.058),vec3(.075,.028,.036),smoothstep(1.1,3.9,y));
  float sand27=smoothstep(-7.1,-5.1,x);
  float peak27=(x+3.62)/.62,ridge27=1.44+.33*exp(-peak27*peak27)+.05*sin(1.9*x)+.018*sin(7.*x);
  vec3 ground27=mix(vec3(.3,.066,.042),vec3(.4,.12,.075),smoothstep(.2,1.45,y))*(.84+.3*grain27(floor(vec2(x*16.,y*46.))));
  rgb=mix(sky27,mix(sky27*1.25,ground27,1.-smoothstep(ridge27-.02,ridge27+.02,y)),sand27);
  // 地平の集落、細い塔、手前の低木、右端の木。
  float block27=floor(x*8.),house27=1.27+.17*grain27(vec2(block27,3.))*step(.25,grain27(vec2(block27,8.)));
  if(x>-4.55&&x<-1.95&&y>1.17&&y<house27)rgb=vec3(.105,.03,.03);
  if(abs(x+2.77)<.011&&y>1.2&&y<1.84)rgb=vec3(.12,.036,.034);
  float twig27=grain27(floor(vec2(x*42.,y*42.)));
  float tree27=length(vec2((x+1.42)/.36,(y-1.5)/.85));
  if(tree27<.72+.42*twig27&&x<-1.02)rgb=mix(rgb,vec3(.045,.018,.022),.82);
  float bush27=length(vec2((fract(x*1.35)-.5)/1.7,(y-1.13)*2.6));
  if(x>-4.7&&x<-1.9&&bush27<.1+.14*twig27)rgb*=.45;
  rgb*=mix(1.,.2,smoothstep(3.6,4.64,y));
 }else if(k<11.5){
  // 巻いた草の列と、斜めにかがる目。
  float coil27=.5+.5*cos(y*330.),stitch27=.5+.5*cos(U.y*226.+step(.5,fract(y*52.))*3.14);
  float show27=1.-smoothstep(1.6,4.5,near27);
  rgb=col*mix(.8,.5+.42*coil27+.22*stitch27,show27)*(wash27*.55+vec3(.75,.6,.5))*(.5+.6*diffuse);
 }else if(k<12.5){
  float bead27=abs(fract(U.y*15.)-.5);
  rgb=col*1.5*(1.-smoothstep(.1,.3,bead27));
  if(bead27>.3)discard;
 }else if(k<13.5)rgb=mix(mix(col,vec3(.62,.7,.89),max(0.,-U.y)),vec3(.808,.353,.208),max(0.,U.y))*(.97+.06*grit27);
 else if(k<14.5){
  // 左は格子の球、右は鳥の印。周りの札と同じ彫りの線。
  vec2 key27=vec2(z-(floor((z+16.21)/1.92)*1.92-15.25)-.24-.135*U.y,x+2.8-.03*U.y)/.052;
  float disk27=length(key27),mark27=9.;
  if(U.y<.5)mark27=min(min(abs(disk27-.6),min(abs(key27.x),abs(key27.y))+step(.6,disk27)),min(abs(abs(key27.y)-.32),abs(abs(key27.x)/max(.05,sqrt(max(0.,1.-key27.y*key27.y/.36)))-.33))+step(.6,disk27));
  else mark27=abs(key27.y-.22*abs(sin(3.*key27.x))+.08)+step(.52,abs(key27.x));
  rgb=col*(wash27*.35+vec3(.62,.58,.55))*(.75+.25*diffuse)*mix(1.,.42,1.-smoothstep(.03,.09,mark27));
 }else if(k<15.5)rgb=col*(.5+1.2*grain27(floor(vec2(x,z)*70.)))*vec3(1.3,1.,.9);
 else if(k<16.5)rgb=col*(.78+.1*sin(y*3.))*mix(1.,.2,smoothstep(3.6,4.64,y));
 else{
  float chip27=grain27(floor(vec2(x*46.,y*46.)));
  rgb=col*(.55+1.1*chip27)*mix(1.,.5,smoothstep(.86,1.,U.y));
 }
`
// 判読できた文字と、投影で照らす札。1枚の1024×512。西の投影台を置くときだけ下に段を足す。
function print27(meshes,light,base,bird){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=bird?1024:512
 const ctx=canvas.getContext('2d'),P=[],U=[],J=[]
 const text=(s,x,y,size,w,bold)=>{ctx.font=(bold?'bold ':'')+size+'px sans-serif';ctx.fillText(s,x,y,w)}
 const panel=(x,y,w,h,f,n=1)=>{
  for(let j=0;j<=n;j++)for(const v of [0,1]){
   P.push(...place(...f(j/n,v)));U.push((x+w*j/n)/1024,1-(y+h*v)/canvas.height)
   const i=P.length/3-1
   if(v&&j)J.push(i-3,i-2,i-1,i-1,i-2,i)
  }
 }
 const wall=(x,y,w,h,[u,v],size)=>panel(x,y,w,h,(s,t)=>[u+(s-.5)*size,v-(t-.5)*size*h/w,-20.476])
 ctx.textAlign='center'
 // LAVA 0012。アラビア語の末尾の一語は字形が崩れて読めず、墨の長さだけ置く。
 ctx.fillStyle='#d9e24e'
 text('ANCIENT TRADE ROUTES – OPEN A LID TO EXPLORE!',300,20,17,320)
 text('古代の交易ルート － 蓋を開けて探検してみてください！',300,51,25,590,true)
 text('مسارات التجارة القديمة – افتح الغطاء واكتشف',326,80,18,232)
 for(const [x,w]of [[146,15],[165,9],[177,20]])ctx.fillRect(x,74,w,4)
 wall(0,0,600,90,wallA(815,417),1.8)
 for(const [i,[en,ja,ar,x,y]]of [
  ['KUWAIT','クウェート','الكويت',...westC(205,357)],['IRAN','イラン','إيران',...westC(505,133)],['YEMEN','イエメン','اليمن',...westC(183,612)],['OMAN','オマーン','عُمان',...westC(522,582)],
  ['TANZANIA','タンザニア','تنزانيا',...westC(296,970)],['INDIA','インド','الهند',...eastC(157,397)],['CHINA','中国','الصين',...eastC(569,319)],['JAPAN','日本','اليابان',...eastC(1035,280)]].entries()){
  const u=64+128*i
  ctx.fillStyle='#e4dde6'
  text(en,u,112,15,112,true);text(ja,u,134,18,116,true);text(ar,u,156,17,112,true)
  wall(128*i,96,128,68,[x,y],.262)
 }
 ctx.fillStyle='#fff4d8';text('HOSPITALITY',150,192,25,250,true)
 panel(20,170,260,30,(s,t)=>{const a=(s-.5)*.92,r=.848-.092*t;return [-1.98+r*Math.cos(a),1.0145,-13.33+r*Math.sin(a)]},10)
 // 残る四枚の札。北西の碑、南西の柱頭、南端の壺、北東の縞のある出土品。読めた見出しだけ文字にし、ほかは行の位置と濃淡。
 const figure={
  stone:'M25 47 L43 6 L55 5 L45 38 L50 44 L47 50 L18 50 L19 45 Z',
  column:'M18 14 L49 14 L45 23 L43 33 L51 40 L49 48 L17 45 L21 37 L26 32 L23 22 Z',
  jar:'M31 7 L43 7 L42 14 Q52 21 49 31 Q45 44 37 50 L30 50 Q21 43 19 31 Q19 21 30 14 Z',
  comb:'M20 12 L48 12 L48 47 L20 47 Z'
 }
 for(const [i,name]of Object.keys(figure).entries()){
  ctx.save();ctx.translate(512*(i%2),206+66*(i>>1))
  ctx.fillStyle='#c6cbdc';ctx.beginPath();ctx.arc(34,28,26,0,turn);ctx.fill()
  ctx.fillStyle='#27242f';ctx.fill(new Path2D(figure[name]))
  if(name==='comb'){ctx.fillStyle='#c6cbdc';for(let j=0;j<3;j++)ctx.fillRect(26+j*7,12,3,35)}
  ctx.fillStyle='#262430'
  if(name==='stone'){
   ctx.textAlign='left';text('Ikaros stone',82,17,14,96,true)
   text('イカロスの',238,17,14,72,true);ctx.fillRect(311,6,13,12)
   ctx.textAlign='right';text('حجر إيكاروس',488,17,14,90,true);ctx.textAlign='center'
  }
  ctx.globalAlpha=.62
  for(const [x,w]of [[82,122],[238,122],[384,104]]){
   if(name!=='stone')ctx.fillRect(x===384?x+w*.45:x,8,w*.55,6)
   ctx.fillRect(x===384?x+w*.6:x,21,w*.4,3)
   for(let j=0;j<3;j++)ctx.fillRect(x===384&&j===2?x+w*.4:x,31+j*7,w*(j===2?.6:1),2.2)
  }
  ctx.restore()
  panel(512*(i%2),206+66*(i>>1),500,57,(s,t)=>label(spot[name],s,t),16)
 }
 // 環の見出し。北は読めた全文、南は末尾の語だけ読めるので手前は字幅の線。受話器の手前の二行も線で残す。
 ctx.fillStyle='#ffd64a';text('A DESERT HOME',430,192,25,250,true)
 panel(300,170,260,30,(s,t)=>{const a=(s-.5)*.92,r=.848-.092*t;return [-1.98+r*Math.cos(a),1.0145,-15.25+r*Math.sin(a)]},10)
 ctx.fillStyle='#a9dcff';text('SKY',790,192,25,60,true)
 ctx.globalAlpha=.8;for(const [x,w]of [[590,62],[660,8],[676,78]])ctx.fillRect(x,176,w,14)
 ctx.globalAlpha=1
 panel(580,170,260,30,(s,t)=>{const a=(s-.5)*.92,r=.848-.092*t;return [-1.98+r*Math.cos(a),1.0145,-11.41+r*Math.sin(a)]},10)
 ctx.fillStyle='#fff3dc';for(const [x,y,w]of [[866,176,26],[896,176,20],[870,188,16],[890,188,26]])ctx.fillRect(x,y,w,7)
 for(let i=0;i<3;i++)panel(860,170,64,30,(s,t)=>[-2.835-.062*t,1.0085,-11.41-i*1.92-.52+.13*s])
 if(bird)habitat27(ctx,text,panel)
 const map=new T.CanvasTexture(canvas),geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 geo.setIndex(J);geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere()
 const mat=new T.ShaderMaterial({uniforms:{...light.uniforms,script27:{value:map}},vertexShader:vert,transparent:true,depthWrite:false,side:T.DoubleSide,fragmentShader:varying+air+`
  uniform sampler2D script27;
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec4 mark27=texture2D(script27,U);
   if(mark27.a<.02)discard;
   gl_FragColor=vec4(haze(mark27.rgb*.86,P),mark27.a);
  }`})
 mat.addEventListener('dispose',()=>map.dispose())
 const m=new T.Mesh(geo,mat),eye=new T.Vector3(),count=J.length
 m.name='P27 交易地図と札の文字';m.userData.group=52;m.position.copy(base.position)
 m.onBeforeRender=(_r,_s,camera)=>{eye.setFromMatrixPosition(camera.matrixWorld);geo.setDrawRange(0,geo.boundingBox.distanceToPoint(eye)<16?count:0)}
 meshes.push(m)
}
// 西の投影台。散策263・267・272秒の五つの木の釦、円弧の帯と、クウェートの地図。動物の絵は入れない。
function habitat27(ctx,text,panel){
 ctx.save()
 ctx.translate(-512,350);ctx.beginPath();ctx.ellipse(768,340,252,164,0,0,turn);ctx.clip()
 ctx.fillStyle='#d9cfae';ctx.fillRect(512,170,512,342)
 ctx.fillStyle='#d9a23a';ctx.fill(new Path2D('M640 250 L735 176 L840 186 L838 232 L905 262 L960 330 L842 322 L760 300 Z'))
 ctx.fillStyle='#4aa3bb';ctx.fill(new Path2D('M838 170 L1024 170 L1024 372 L968 332 L905 262 L838 232 Z'))
 for(const [x,y]of [[640,352],[768,366],[896,352]]){
  ctx.fillStyle='#e6dec6';ctx.beginPath();ctx.arc(x,y+42,74,0,turn);ctx.fill()
  ctx.strokeStyle='#5c5442';ctx.lineWidth=2;for(const r of [74,67]){ctx.beginPath();ctx.arc(x,y+42,r,0,turn);ctx.stroke()}
  ctx.fillStyle='#29323f';ctx.beginPath();ctx.ellipse(x,y,31,20,0,0,turn);ctx.fill()
 }
 for(const [i,color]of ['#b98a76','#e09a5e','#bcc25a','#79c4a0','#8fb4c4'].entries()){
  const x=664+52*i,y=472
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,15,0,turn);ctx.fill()
  ctx.strokeStyle='#5d4c39';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,11,0,turn);ctx.stroke()
 }
 ctx.restore()
 // 台の前縁に沿わせる。西を見る人から左が南。
 panel(0,520,512,342,(s,t)=>[-12.92+1.02*t,.9035,-11.75-2.7*s],8)
}
