// W04 都市模型「ウエルネススマートシティ」。長径24m・短径15m（出展者公式）。
// 主要物の位置は大光電機の2方向の写真（2階から東、1階北東から西）を交差させて求めた。
// 1階からの実写で見える環、塔、集合住宅、競技場、住宅列を優先し、台裏と死角の街区は推定。
import * as T from './lib/three.module.min.js'
import {K} from './hall-w04-kit.js'
import {world,table} from './hall-w04-plan.js'
const [A,B]=table,G=.83,tau=Math.PI*2
const at=(r,a)=>[A*r*Math.cos(a),B*r*Math.sin(a)]
const chrome=0xb9b4aa,ivory=0xd8d2c2,pale=0xece9df
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296}}
export const rings=[[-4.7,0,4.1,0],[4.3,0,4.1,0]]
const track=a=>[9.3*Math.cos(a),5.5*Math.sin(a)]
const lane=a=>at(.83,a)
// 住宅を置かない区域 [x,y,半径]
const keep=[[-1.4,5.2,1.75],[-3.9,5.7,.7],[-10.1,-.7,2.1],[3.6,-5.3,1.1],[9.3,-2.3,.85],[9.4,1.9,.75],[6.7,-4.8,.8],[5.4,4.7,.6],[6.5,4.3,.6],[-7.4,4.55,.85],[-2.0,-5.3,.5],[11.1,-.9,1.2]]
const coast=a=>{
  const w=(c,k)=>{const d=Math.atan2(Math.sin(a-c),Math.cos(a-c))/k;return Math.exp(-d*d)}
  return .888-.24*w(Math.PI*1.0,.40)-.15*w(-.12,.16)+.045*w(2.02,.2)
}
export function city(b,mobile){
  const rand=rng(9143),trees=[],people=[]
  const band=(r,s,h,col,k=0,p=0,from=0,to=1,n=128)=>{
    for(let i=0;i<n;i++){const a=(from+(to-from)*i/n)*tau,e=(from+(to-from)*(i+1)/n)*tau,q=(t,u)=>{const [x,y]=at(t,u);return [x,h,y]};b.quad(q(r,a),q(r,e),q(s,e),q(s,a),col,k,p)}
  }
  const belt=(r,l,h,col,k,p,n=96)=>{for(let i=0;i<n;i++){const a=i/n*tau,e=(i+1)/n*tau,[x,y]=at(r,a),[u,v]=at(r,e);b.quad([x,l,y],[u,l,v],[u,h,v],[x,h,y],col,k,p)}}
  const strip=(p,q,w,col,h=G+.006,k=K.road)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1,u=-y/l*w/2,v=x/l*w/2;b.quad([p[0]+u,h,p[1]+v],[q[0]+u,h,q[1]+v],[q[0]-u,h,q[1]-v],[p[0]-u,h,p[1]-v],col,k)}
  // 台。蹴込みの緑がかった間接光、灰色の羽目板と目地、生成りの縁。
  belt(.972,0,.075,0x2a2b2b,0,0);belt(.985,.055,.075,0xdcf3b4,K.glow,.95)
  belt(1,.075,.745,0x8b8d90,0,0);band(1,.985,.075,0x55585a)
  belt(1.004,.745,.80,0xcabfa9,0,0);band(1.004,.972,.80,0xd2c7b1);belt(.972,.785,.80,0xb7ad99)
  for(let i=0;i<40;i++){const [x,y]=at(1.0006,i/40*tau),[u,v]=at(1.0006,(i/40+.0004)*tau);b.quad([x,.08,y],[u,.08,v],[u,.742,v],[x,.742,y],0x4c4e50)}
  band(.972,0,.787,0x687b98,K.water,0,0,1,96)
  const rim=Array.from({length:144},(_,i)=>at(coast(i/144*tau),i/144*tau))
  b.poly(rim,G,0x65793a,K.land)
  rim.forEach((p,i)=>{const q=rim[(i+1)%144];b.quad([p[0],.787,p[1]],[q[0],.787,q[1]],[q[0],G,q[1]],[p[0],G,p[1]],ivory)})
  for(let i=0;i<144;i++){const a=i/144*tau,e=(i+1)/144*tau,q=(t,u)=>{const [x,y]=at(coast(u)-t,u);return [x,G+.004,y]};b.quad(q(.001,a),q(.001,e),q(.014,e),q(.014,a),ivory,K.road)}
  // 住宅列の間の道と放射路、環の中の十字路。白い歩道を一段下に敷く。
  const loop=(f,w,col,h,n=128)=>{for(let i=0;i<n;i++)strip(f(i/n*tau),f((i+1.03)/n*tau),w,col,h)}
  loop(lane,.27,0xc9c4b8,G+.005);loop(lane,.17,0x77736c,G+.008)
  const inner=a=>at(.655,a);loop(inner,.34,0xc9c4b8,G+.005);loop(inner,.23,0x77736c,G+.008)
  const road=(p,q,w=.22)=>{strip(p,q,w+.11,0xc9c4b8,G+.005);strip(p,q,w,0x77736c,G+.009);const n=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/.22);for(let i=1;i<n;i+=1){const u=i/n,x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u,d=[(q[0]-p[0])/n*.36,(q[1]-p[1])/n*.36];strip([x,y],[x+d[0],y+d[1]],.012,0xe5e2d6,G+.012)}}
  for(const a of [.42,.98,1.36,2.36,3.86,4.3,4.95,5.5,6.02])road(at(.655,a),at(.82,a),.17)
  for(const [cx,cy,R] of rings)for(const t of [.33,.33+Math.PI/2]){const c=Math.cos(t),s=Math.sin(t);road([cx-c*(R+.6),cy-s*(R+.6)],[cx+c*(R+.6),cy+s*(R+.6)],.26)}
  road([-.2,-4.6],[-.2,4.6],.26);road([-9.2,2.6],[-2.2,-4.6],.2)
  // 広場と曲線の園路。写真では芝の区画を白い細道が弧で区切る。個々の線形は推定。
  for(let i=0;i<(mobile?26:44);i++){const [cx]=rings[i%2],a=rand()*tau,r=.7+2.6*rand(),x=cx+r*Math.cos(a),y=r*Math.sin(a),R=.5+.75*rand(),f=rand()*tau,w=1.6+2.4*rand(),n=12;for(let k=0;k<n;k++){const q=t=>[x+R*Math.cos(f+w*t/n),y+R*Math.sin(f+w*t/n)];strip(q(k),q(k+1.06),i%3?.055:.085,i%4?0xe3ddcd:0xc3bcab,G+.0065)}}
  for(let i=0;i<(mobile?14:24);i++){const a=i/24*tau+rand()*.15,[x,y]=at(.70,a),[u,v]=at(.78,a+.05+.08*rand());strip([x,y],[u,v],.06,0xe3ddcd,G+.0065)}
  const disc=(x,y,r,col,h=G+.011,k=K.road)=>b.poly(Array.from({length:22},(_,i)=>[x+r*Math.cos(i/22*tau),y+r*Math.sin(i/22*tau)]),h,col,k)
  for(const [x,y,r,c] of [[-4.7,0,.62,0xb5aa92],[-4.7,0,.34,0xd8cfb9],[4.3,0,1.7,0xd6d0c1],[4.3,0,1.35,0xbcb6a8],[-6.4,2.1,.4,0xcfc7b2],[-2.7,-1.7,.42,0xcfc7b2],[1.0,-3.2,.5,0xcfc7b2],[.9,3.1,.44,0xcfc7b2],[6.9,-1.9,.46,0xcfc7b2],[-7.2,-2.2,.38,0xcfc7b2]])disc(x,y,r,c,G+.011+.002*(r<.5))
  // 遊具の色面。2階からの写真で環の南に見える朱・黄・水色の円。
  for(const [x,y,r,c] of [[-4.9,4.85,.21,0xd45a2c],[-4.62,4.7,.14,0xe5b23c],[-5.05,4.55,.12,0x57a7a2],[-4.35,4.96,.12,0xc23b31],[-4.55,4.4,.1,0x6bb2c4],[-5.32,4.8,.1,0xd98a3a]]){disc(x,y,r,c,G+.016);b.cyl(x,y,G,G+.05+r*.3,r*.3,r*.22,c,0,0,8)}
  // 高架の軌道と脚
  b.sweep(Array.from({length:120},(_,i)=>{const [x,y]=track(i/120*tau);return [x,G+.30,y]}),[[0,-.03,0xd9d7d0],[.075,-.02,0xd9d7d0],[.085,.02,0xe6e3da],[-.085,.02,0xb9b8b2],[-.075,-.02,0xd9d7d0],[0,-.03,0xd9d7d0]],true,false)
  for(let i=0;i<44;i++){const [x,y]=track(i/44*tau);b.cyl(x,y,G,G+.275,.018,.026,0xd9d7d0,0,0,6,false)}
  // 住宅。外周に沿う二列。屋根の太陽光、二階建ての窓、生垣。
  const roofs=[0x3c4149,0x2f353f,0x55504c,0xb9b1a4],walls=[0xded5c4,0xcbbfa9,0xe8e1d3,0x9a8d7f,0xd5c7b2]
  const open=(x,y,m=0)=>!keep.some(([a,c,r])=>Math.hypot(x-a,y-c)<r+m)
  function home(x,y,a,i){
    const c=Math.cos(a),s=Math.sin(a),w=.23+.05*rand(),d=.17+.03*rand(),h=.155+.03*rand(),t=(u,v)=>[x+u*c-v*s,y+u*s+v*c]
    const col=walls[Math.floor(rand()*5)],roof=roofs[Math.floor(rand()*4)]
    b.box(x,y,G,G+h,w,d,col,0,0,a,15)
    const p=(u,v,e)=>{const [q,z]=t(u,v);return [q,G+e,z]}
    if(i%3){
      const e=.07;b.quad(p(-w*.55,-d*.6,h-.012),p(w*.55,-d*.6,h-.012),p(w*.55,0,h+e),p(-w*.55,0,h+e),roof);b.quad(p(-w*.55,d*.6,h-.012),p(w*.55,d*.6,h-.012),p(w*.55,0,h+e),p(-w*.55,0,h+e),roof)
      for(const q of [-.5,.5])b.quad(p(w*q,-d/2,h),p(w*q,d/2,h),p(w*q,0,h+e*.94),p(w*q,0,h+e*.94),col)
      b.quad(p(-w*.3,-d*.46,h+.012),p(w*.3,-d*.46,h+.012),p(w*.3,-d*.12,h+.055),p(-w*.3,-d*.12,h+.055),0x18233c)
    }else{
      b.box(x,y,G+h,G+h+.014,w*1.03,d*1.05,roof===0xb9b1a4?0x8c867c:0xd8d1c3,0,0,a,31)
      const [q,z]=t(-w*.12,0);b.box(q,z,G+h+.02,G+h+.027,w*.52,d*.6,0x18233c,0,0,a,31)
    }
    const amber=[0xffc779,0xffd899,0xffba62][i%3]
    for(const v of [-1,1])for(const e of [.045,.112])for(const u of [-.3,.02,.31]){if(rand()<.24)continue;const o=v*(d/2+.0015),m=.021;b.quad(p(u*w-m,o,e-.017),p(u*w+m,o,e-.017),p(u*w+m,o,e+.02),p(u*w-m,o,e+.02),amber,K.window,.92)}
    for(const u of [-1,1]){const o=u*(w/2+.0015);b.quad(p(o,-.03,.09),p(o,.03,.09),p(o,.03,.13),p(o,-.03,.13),amber,K.window,.8)}
    const [gx,gy]=t(w*.72,0);b.box(gx,gy,G,G+.03,.02,d*1.1,0x3f5a24,K.land,0,a,31)
  }
  let n=0
  for(const [r,step,off] of [[.862,.335,0],[.797,.35,.5]]){
    let a=off*.04;while(a<tau){const [x,y]=at(r,a),l=Math.hypot(A*r*Math.sin(a),B*r*Math.cos(a))
      const edge=coast(a)-r
      if(open(x,y)&&edge>.018&&n%11!==9)home(x,y,Math.atan2(B*r*Math.cos(a),-A*r*Math.sin(a)),n)
      if(open(x,y,-.1)&&edge>.018){const [u,v]=at(r+(r>.83?-.019:.016),a+step*.5/l);trees.push([u,v,.12+.09*rand(),0])}
      n++;a+=step/l}
  }
  // 集合住宅。縦の界壁、各階のベランダ、屋上の塔屋。光る基壇。
  function flats(x,y,a,units,floors){
    const w=units*.165,d=.30,e=.088,h=floors*e,c=Math.cos(a),s=Math.sin(a),t=(u,v)=>[x+u*c-v*s,y+u*s+v*c],p=(u,v,z)=>{const [q,j]=t(u,v);return [q,G+z,j]}
    b.box(x,y,G,G+.05,w+.2,d+.2,0xbfd6e0,K.glow,.34,a,31)
    b.box(x,y,G+.05,G+.05+h,w,d,0xcfc6b2,0,0,a,31)
    for(let f=0;f<floors;f++){
      const z=.05+f*e
      for(const v of [-1,1]){b.box(...t(0,v*(d/2+.017)),G+z,G+z+.026,w,.034,0xe2dac8,0,0,a,31)
        for(let u=0;u<units;u++){const m=(u+.5-units/2)*.165,o=v*(d/2+.002);b.quad(p(m-.056,o,z+.03),p(m+.056,o,z+.03),p(m+.056,o,z+.082),p(m-.056,o,z+.082),(u*7+f*3)%5?0xffcf8c:0x3a3530,K.window,.95)}}
      for(const u of [-1,1]){const o=u*(w/2+.002);b.quad(p(o,-.05,z+.03),p(o,.05,z+.03),p(o,.05,z+.08),p(o,-.05,z+.08),0xffcf8c,K.window,.7)}
    }
    for(let u=0;u<=units;u++)for(const v of [-1,1])b.box(...t((u-units/2)*.165,v*(d/2+.02)),G+.05,G+.05+h+.03,u%2?.012:.03,.042,u%2?0xdcd3c0:0x4b443d,0,0,a,15)
    for(let u=0;u<units;u+=1){b.box(...t((u+.5-units/2)*.165,.05),G+.05+h,G+.11+h,.12,.13,0xd5ccb9,0,0,a,31);b.box(...t((u+.5-units/2)*.165,.05),G+.11+h,G+.115+h,.09,.1,0x26352a,0,0,a,16)}
  }
  flats(-7.4,4.55,.35,7,8);flats(9.3,-2.3,.62,6,5);flats(6.85,-4.55,1.13,3,5);flats(6.55,-5.12,1.13,3,5);flats(5.4,4.7,-.3,4,7);flats(6.5,4.3,-.35,4,7);flats(9.4,1.9,.35,5,6);flats(-7.9,-4.0,-.75,5,6)
  // 双子の環。鏡面の胴、外側の色の線、上面の緑と菱形の発電板。
  const green=0x74892f,section=[[0,-.30,0x57564f,K.chrome],[.30,-.29,0x8f8b80,K.chrome],[.50,-.17,chrome,K.chrome],[.578,-.018,0xffffff,K.strip,1.15],[.578,.018,chrome,K.chrome],[.52,.16,chrome,K.chrome],[.37,.27,0xa9a498,K.chrome],[.25,.30,green,K.land],[-.29,.30,0xa9a498,K.chrome],[-.43,.24,chrome,K.chrome],[-.54,.08,chrome,K.chrome],[-.54,-.08,0x8f8b80,K.chrome],[-.40,-.22,0x57564f,K.chrome],[0,-.30,0x57564f,K.chrome]]
  const H=2.36,gem=(x,y,a,z=H+.335)=>{
    const c=Math.cos(a),s=Math.sin(a),p=(u,v,h)=>[x+u*c-v*s,h,y+u*s+v*c]
    const q=[[.235,0],[0,.255],[-.235,0],[0,-.255]],i=q.map(v=>v.map(e=>e*.76))
    for(let k=0;k<4;k++){const j=(k+1)%4;b.quad(p(...q[k],z-.03),p(...q[j],z-.03),p(...q[j],z+.015),p(...q[k],z+.015),0x211d1a);b.quad(p(...q[k],z+.015),p(...q[j],z+.015),p(...i[j],z+.03),p(...i[k],z+.03),0x2b2521)}
    b.quad(...i.map(v=>p(...v,z+.026)),0x39403c,K.chrome)
  }
  const seg=mobile?72:112
  for(const [x,y,R] of rings){
    b.sweep(Array.from({length:seg},(_,i)=>{const a=i/seg*tau;return [x+R*Math.cos(a),H,y+R*Math.sin(a)]}),section)
    for(let i=0;i<44;i++){const a=i/44*tau;gem(x+(R-.02)*Math.cos(a),y+(R-.02)*Math.sin(a),a);const e=a+tau/88;for(const o of [-.17,.15])b.box(x+(R+o)*Math.cos(e),y+(R+o)*Math.sin(e),H+.29,H+.345,.11,.13,0x55751f,K.land,0,e,31)}
  }
  // 二つの環を渡すS字の帯。写真で緑の帯が一方の環から他方へ続く部分。
  const link=Array.from({length:25},(_,i)=>{const t=i/24,s=1-t,p=[[-2.06,-3.14],[1.15,-2.2],[-1.55,2.2],[1.66,3.14]],w=[s*s*s,3*s*s*t,3*s*t*t,t*t*t];return [w.reduce((v,k,j)=>v+k*p[j][0],0),H+.012*Math.sin(t*Math.PI),w.reduce((v,k,j)=>v+k*p[j][1],0)]})
  b.sweep(link,section,false)
  for(let i=3;i<22;i+=2){const p=link[i],q=link[i+1];gem(p[0],p[2],Math.atan2(q[2]-p[2],q[0]-p[0])+Math.PI/2,H+.35)}
  // 菱格子の橋脚。上で外へ開き、展望の床を添える。
  for(const [x,y,R] of rings)for(const o of x<0?[.628,1.885,3.142,4.398,5.655]:[0,1.257,2.513,3.77,5.027]){
    const px=x+R*Math.cos(o),py=y+R*Math.sin(o),rr=[[G,.35],[G+.5,.315],[1.48,.315],[1.74,.37],[1.92,.5],[2.08,.72]]
    for(let i=1;i<rr.length;i++)b.cyl(px,py,rr[i-1][0],rr[i][0],rr[i-1][1],rr[i][1],i<4?0x9a968c:0x8c877c,i<4?K.lattice:K.chrome,G+.08,14,false)
    b.cyl(px,py,G,G+.02,.44,.44,ivory,0,0,16)
    const c=Math.cos(o),s=Math.sin(o),e=R+.78;b.box(x+e*c,y+e*s,2.0,2.03,.52,.62,0x3a3a3b,0,0,o,63)
    for(let k=0;k<6;k++){b.rod([x+(e-.22)*c-(k-2.5)*.1*s,2.04,y+(e-.22)*s+(k-2.5)*.1*c],[x+(e-.42)*c-(k-2.5)*.1*s,2.42,y+(e-.42)*s+(k-2.5)*.1*c],.006,0x9d9b95,0,0,4)}
  }
  // 木組みの二塔。通し柱と細い横桟、上へ開く組物、屋上の囲い。
  function timber(x,y,a){
    const c=Math.cos(a),s=Math.sin(a),t=(u,v)=>[x+u*c-v*s,y+u*s+v*c],m=.56,w=0xd99a5e,dark=0xbd7c48,top=G+2.62
    b.box(x,y,G,top+.5,1.06,1.06,0xffd9a6,K.window,2.35,a,15)
    const bar=(u,v,l,h,i,j,col=w)=>b.box(...t(u,v),l,h,i,j,col,K.wood,0,a,31)
    for(let i=0;i<16;i++){const u=-m+i*(2*m/15);for(const k of [-1,1]){bar(u,k*m,G,top+.1,.021,.045,i%5?w:dark);bar(k*m,u,G,top+.1,.045,.021,i%5?w:dark)}}
    for(let f=1;f<27;f++){const h=G+f*.098,p=f%5===0?.05:.012;for(const k of [-1,1]){bar(0,k*(m-.012),h,h+.02,2*m+p*2,.03,f%5?w:dark);bar(k*(m-.012),0,h,h+.02,.03,2*m+p*2,f%5?w:dark)}}
    for(let k=0;k<8;k++){
      const h=top-.02+k*.066,e=.575+.026*k+.0012*k*k,o=k%2
      for(let i=0;i<14;i++){const u=(i-6.5)/6.5*(e-.03);for(const z of [-1,1]){const l=.17+.008*k,q=z*(e-l/2+.03+.02*((i*5+k)%3));if(o)bar(u,q,h,h+.03,.026,l);else bar(q,u,h,h+.03,l,.026)}}
      for(const z of [-1,1]){bar(0,z*e*.93,h+.03,h+.048,2*e,.026,dark);bar(z*e*.93,0,h+.03,h+.048,.026,2*e,dark)}
    }
    const roof=top+.52;for(let i=0;i<30;i++)bar((i-14.5)*.058,0,roof,roof+.02,.03,1.72)
    for(let i=0;i<15;i++){const u=(i-7)*.0775;for(const z of [-1,1]){bar(u,z*.555,roof,roof+.33,.022,.05);bar(z*.555,u,roof,roof+.33,.05,.022)}}
    b.box(x,y,roof+.02,roof+.24,.92,.92,0x6d6152,0,0,a,31)
    b.box(x,y,G,G+.03,1.5,1.5,0xcfc8b8,K.road,0,a,31)
  }
  timber(-5.36,-.68,.20);timber(-4.0,1.37,.20)
  // 東の環の中の弧状の塔。二重の細い弧と、横縞に光る内側の塔。
  function leaf(x,y,h,w,a,lean=0,slim=.34){
    const c=Math.cos(a),s=Math.sin(a),p=(u,v,z)=>[x+u*c-(v+lean*z)*s,G+z,y+u*s+(v+lean*z)*c]
    const curve=(o,k)=>Array.from({length:25},(_,i)=>{const t=(i-12)/12;return p(w/2*k*t*(1-.12*(1-Math.abs(t))),o,h*k*(1-Math.pow(Math.abs(t),2.5)))})
    const l=curve(-.09,1),r=curve(.09,1),i=curve(0,.93)
    for(let j=1;j<25;j++){b.rod(l[j-1],l[j],.021,pale,0,0,6);b.rod(r[j-1],r[j],.021,pale,0,0,6);b.rod(i[j-1],i[j],.011,pale,0,0,4);if(j%2)b.rod(l[j],r[j],.008,pale,0,0,4)}
    const m=9;for(let j=0;j<m;j++){const u=j/m,v=(j+1)/m,k=t=>w*slim*Math.pow(1-t*.94,.58),[X,,Y]=p(0,0,h*.88*(u+v)/2);b.cyl(X,Y,G+h*.88*u,G+h*.88*v,k(u),k(v),0xe8f2fb,K.slat,.78,16,j===m-1,.72)}
  }
  leaf(4.4,.45,3.1,1.2,.5,-.03);leaf(4.5,2.05,2.9,1.1,1.1,.04);leaf(3.7,-.75,1.75,.82,.95,.06,.40);leaf(5.35,-.7,1.5,.72,-.3,-.05,.40)
  b.cyl(4.3,.45,G,G+.05,1.95,1.85,0xd5d0c4,0,0,40);b.cyl(4.3,-.05,G+.05,G+.2,.62,.5,0xdfeaf2,K.slat,.7,24)
  // 競技場。金属の殻と、縦の桟の入るガラス。外周の歩廊。
  {const [x,y]=[-1.4,5.2],a=.25;disc(x,y,1.62,ivory,G+.012);b.dome(x,y,G+.02,1.36,1.02,.66,0xaaa798,0,0,30,8,.02,.62,a);b.dome(x,y,G+.02,1.34,1.0,.645,0x5d7a45,K.window,.5,20,8,.62,1.02,a)
    for(let i=0;i<19;i++){const u=(.62+.40*i/18)*tau,c=Math.cos(a),s=Math.sin(a);let q;for(let j=0;j<=8;j++){const v=j/8*1.5,X=1.36*Math.cos(u)*Math.cos(v),Y=1.02*Math.sin(u)*Math.cos(v),e=[x+X*c-Y*s,G+.025+.66*Math.sin(v),y+X*s+Y*c];if(q)b.rod(q,e,.008,0xdcd8cc,0,0,4);q=e}}
    b.cyl(x,y,G+.665,G+.70,.21,.17,0x8d8a80,0,0,18);b.cyl(x,y,G+.701,G+.703,.12,.12,0x15181b,0,0,14)
    for(let i=0;i<30;i++){const u=i/30*tau;trees.push([x+1.72*Math.cos(u),y+1.5*Math.sin(u),.15+.05*rand(),0]);people.push([x+1.5*Math.cos(u*1.7),y+1.28*Math.sin(u*1.7)])}}
  // 白い縦ひれの塔。裾が広がり、斜めに切った頂部。
  {const [x,y]=[-3.9,5.7];for(let i=0;i<30;i++){const u=i/30*tau,c=Math.cos(u),s=Math.sin(u),z=[[.40,0],[.31,.17],[.255,.5],[.245,.95],[.285,1.36+.11*c]];for(let j=1;j<z.length;j++)b.rod([x+z[j-1][0]*c,G+z[j-1][1],y+z[j-1][0]*s],[x+z[j][0]*c,G+z[j][1],y+z[j][0]*s],.012,0xf0eee6,0,0,4)}
    b.cyl(x,y,G,G+1.28,.23,.22,0xe2f0ef,K.slat,.62,18);b.cyl(x,y,G+1.281,G+1.285,.21,.21,0x1d3a2b,0,0,18);b.cyl(x,y,G,G+.03,.52,.50,0xdceaf0,K.glow,.45,24)}
  // 西の入江の発電ドームと、周りの円い蓮葉。
  {const [x,y]=[-10.1,-.7],z=.80;b.dome(x,y,z+.02,1.3,1.12,.30,0x123527,K.chrome,0,28,5)
    for(let i=0;i<26;i++){const u=i/26*tau;let q;for(let j=0;j<=5;j++){const v=j/5*1.52,e=[x+1.305*Math.cos(u)*Math.cos(v),z+.024+.30*Math.sin(v),y+1.125*Math.sin(u)*Math.cos(v)];if(q)b.rod(q,e,.0045,0x9fb7a6,0,0,3);q=e}}
    for(const k of [.35,.62,.84]){let q;for(let i=0;i<=30;i++){const u=i/30*tau,e=[x+1.305*k*Math.cos(u),z+.024+.30*Math.sqrt(1-k*k),y+1.125*k*Math.sin(u)];if(q)b.rod(q,e,.004,0x9fb7a6,0,0,3);q=e}}
    b.cyl(x,y,z-.012,z+.02,1.42,1.36,0x2b2f2c,0,0,36,true,1.03)
    for(let i=0;i<17;i++){const u=i/17*tau+.1,r=i%2?.17:.23,X=x+1.62*Math.cos(u),Y=y+1.42*Math.sin(u);if((X/A)**2+(Y/B)**2>.92)continue;b.cyl(X,Y,z-.012,z+.012,r,r,0x20302a,0,0,16);b.cyl(X,Y,z+.012,z+.014,r*.74,r*.74,i%3?0x2f5579:0x8f9a2e,0,0,14)}}
  // 曲面ガラスの大きな低層、白い角塔、円盤形の低層、宙に浮く球。
  b.cyl(3.6,-5.3,G,G+.36,.50,.50,0xdceefb,K.slat,.72,40,false,1.6);b.cyl(3.6,-5.3,G+.36,G+.39,.53,.53,0xb9bdb9,0,0,40,true,1.6)
  for(let i=0;i<12;i++)b.rod([2.88+i*.131,G+.39,-5.3-.46*Math.sqrt(Math.max(0,1-((i*.131-.72)/.8)**2))],[2.88+i*.131,G+.39,-5.3+.46*Math.sqrt(Math.max(0,1-((i*.131-.72)/.8)**2))],.011,0xd8d6ce,0,0,4)
  b.box(-2.0,-5.3,G,G+.85,.36,.36,0xdcebf8,K.slat,.8,.5,31)
  for(const [x,y,r] of [[-7.0,2.75,.34],[-2.45,-2.3,.32],[8.2,1.2,.52],[1.0,3.9,.36],[.95,-3.9,.38],[-2.1,3.2,.34]]){b.cyl(x,y,G,G+.075,r*.6,r*.6,0xe3f0f6,K.slat,.7,20);b.cyl(x,y,G+.075,G+.11,r,r*.96,pale,0,0,26);b.cyl(x,y,G+.11,G+.19,r*.42,r*.36,pale,0,0,18)}
  for(const [x,y,w,d,a] of [[-7.9,.35,1.15,.46,.33],[-3.0,-3.05,1.0,.5,.33],[-3.1,3.0,.9,.45,-.4],[7.0,-2.9,1.1,.42,.7],[1.9,-2.0,.7,.4,.33]]){b.box(x,y,G,G+.17,w,d,0xe6f0f4,K.slat,.7,a,15);b.box(x,y,G+.17,G+.2,w+.12,d+.12,0xcfcabd,0,0,a,63);b.cyl(x,y,G+.2,G+.205,d*.34,d*.34,0x4a5458,0,0,18,true,1.5)}
  b.dome(-1.62,1.08,1.72,.215,.215,.215,0xb7ab93,K.chrome,0,22,9);b.dome(-1.62,1.08,1.72,.215,.215,-.215,0xb7ab93,K.chrome,0,22,9)
  b.rod([-1.44,1.72,1.3],[-1.15,1.86,2.0],.045,0x7a766d,K.chrome,0,8);b.box(-1.28,1.72,1.83,1.86,.5,.26,0x3a3a3b,0,0,1.15,63)
  // 植栽。写真の針葉樹の並木、環の間の林、桜と紅葉の群れ。
  const plant=(x,y,h,k)=>{if((x/A)**2+(y/B)**2>.70&&!open(x,y,-.2))return;trees.push([x,y,h,k])}
  for(let i=0;i<(mobile?60:115);i++)plant(.55+(rand()-.5)*1.7,4.75+(rand()-.5)*1.1,.17+.12*rand(),0)
  for(let i=0;i<(mobile?190:520);i++){const a=rand()*tau,r=.12+.52*Math.sqrt(rand()),[x,y]=at(r,a);if(rings.some(([u,v,R])=>Math.abs(Math.hypot(x-u,y-v)-R)<.5)||[[-5.36,-.68],[-4.0,1.37]].some(([u,v])=>Math.hypot(x-u,y-v)<.85)||Math.hypot(x-4.3,y)<2)continue;plant(x,y,.13+.13*rand(),0)}
  for(let i=0;i<70;i++){const a=i/70*tau,r=2.05+.35*rand();trees.push([4.3+r*Math.cos(a),r*Math.sin(a),.12+.07*rand(),a<1.25||a>5.2?1:a>2.3&&a<3.7?2:0])}
  for(let i=0;i<100;i++){const a=i/100*tau,[x,y]=at(.685,a);trees.push([x,y,.14+.08*rand(),0])}
  for(let i=0;i<(mobile?120:260);i++){const a=rand()*tau,r=rand()<.5?.875:.655+.02*rand(),[x,y]=at(Math.min(r,coast(a)-.008),a);people.push([x,y])}
  // 船と燈台の無い桟橋。入江と外周の水面。
  for(const [r,a,k,l] of [[.93,.86,0,.26],[.925,2.55,1,.3],[.93,4.15,1,.2],[.925,5.2,0,.2],[.86,-.12,1,.28],[.935,1.6,0,.16]]){const [x,y]=at(r,a),t=Math.atan2(B*Math.cos(a),-A*Math.sin(a));b.box(x,y,.79,.82,l,.075,k?0xe8e3d8:0x7a3d2a,0,0,t,31);b.box(x,y,.82,.855,l*.42,.05,k?0x2e3338:0xe2ddd0,0,0,t,31)}
  for(let i=0;i<4;i++){const [x,y]=at(.80,-.12);b.box(x+.05,y-.45+i*.3,.789,.791,.5,.02,0xd8b43c,0,0,0,16)}
  return {trees,people,track,lane}
}
// 植栽と人は一つの低い形を並べる。種別 0 針葉、1 紅葉、2 桜。
export function groves({trees,people},make){
  const cone=(l,h,r,n,out,col)=>{for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;out.push([[r*Math.cos(a),l,r*Math.sin(a)],[r*Math.cos(b),l,r*Math.sin(b)],[0,h,0],col])}}
  const build=faces=>{const P=[],N=[],C=[],U=[];for(const [a,b,c,k] of faces){const u=new T.Vector3(...b).sub(new T.Vector3(...a)),v=new T.Vector3(...c).sub(new T.Vector3(...a)),n=v.cross(u).normalize();for(const p of [a,b,c]){P.push(...p);N.push(n.x,Math.abs(n.y)+.2,n.z);C.push(...k);U.push(0,0)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g}
  const leaf=[];cone(0,.22,.05,4,leaf,[.32,.2,.12]);cone(.14,.52,.26,7,leaf,[.9,.9,.9]);cone(.36,.78,.21,7,leaf,[1,1,1]);cone(.58,1,.14,7,leaf,[1.1,1.1,1.1])
  const body=[];cone(0,1,.2,4,body,[1,1,1])
  const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3(),c=new T.Color()
  const set=(list,g,f)=>{const o=new T.InstancedMesh(g,make(),list.length);list.forEach((t,i)=>{f(t,i);m.compose(v,q,s);o.setMatrixAt(i,m);o.setColorAt(i,c)});o.computeBoundingSphere();return o}
  const a=set(trees,build(leaf),([x,y,h,k],i)=>{v.set(...world(x,G,y));q.setFromEuler(e.set(0,i*2.4,0));const w=k?1.75:1;s.set(h*w,h*(k?.72:1),h*w);const d=.8+.4*((i*37%17)/17);if(k===1)c.setRGB(.62*d,.20*d,.09*d);else if(k===2)c.setRGB(.70*d,.42*d,.45*d);else c.setRGB(.095*d,.17*d,.075*d)})
  const p=set(people,build(body),([x,y],i)=>{v.set(...world(x,G+.004,y));q.identity();s.set(.036,.036,.036);c.set([0xc2402f,0xe9e3d6,0x31415f,0xd3a54a,0x23262b,0x6d8b9f][i%6])})
  return [a,p]
}
