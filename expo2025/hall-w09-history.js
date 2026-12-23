// 入口、生命進化の樹、いのちの歴史、ネオアトム誕生の映写室。
import {ringPoint,FLOOR,conch,inConch,inTunnel,T0,tunnel,tree,railing,walls,span} from './hall-w09-plan.js'
import {raise,portal,ammonite,ammolite,limb,seeded,spotlight,vault,sector,roof,clamp,mix,yawOf,fin} from './hall-w09-build.js'
import {rect,ratio,words} from './hall-w09-type.js'
const pi=Math.PI,tau=2*pi,conchYaw=Math.atan2(.38800335,-.92165796),alongT=[tunnel.d[0],tunnel.d[1]],acrossT=[tunnel.n[0],tunnel.n[1]]
const tunnelYaw=Math.atan2(alongT[1],alongT[0])
// 入口棟の断面。conch.js の外形と同じ測点を内張りと骨組の基準にする。
const ribs=[[-14.353,4.691,8.421,-7.96,6.25,-11.494,-9.739,-9.661],[-12.454,3.723,9.967,-5.931,6.74,-11.84,-9.104,-8.824],[-10.184,2.853,12.16,-3.242,6.793,-12.418,-8.315,-8.152],[-8.012,1.473,13.613,-1.09,6.442,-13.126,-7.614,-7.446],[-6.127,-.169,14.223,-.532,5.56,-13.963,-7.229,-6.784],[-4.143,-.929,14.589,-.37,5.983,-14.45,-6.692,-6.321],[-2.077,-1.31,14.73,-.485,6.54,-15.204,-6.102,-6.22],[.038,-.99,14.493,-.787,6.812,-15.823,-5.845,-6.8],[1.973,.024,14.326,-1.134,7.194,-16.08,-5.328,-7.912],[3.887,1.572,14.065,-1.226,8.362,-15.748,-5.048,-8.364],[6.122,3.996,13.524,-1.118,9.313,-14.148,-4.836,-8.62],[8.097,6.197,13.252,-1.217,10.358,-12.267,-4.638,-8.009],[9.958,8.389,13.206,-1.21,10.948,-9.473,-4.416,-6.159]]
function skin(x,t,inset){
  let i=1;while(i<ribs.length-1&&ribs[i][0]<x)i++
  const a=ribs[Math.max(0,i-2)],b=ribs[i-1],e=ribs[i],d=ribs[Math.min(ribs.length-1,i+1)],w=e[0]-b[0],q=clamp((x-b[0])/w),g=1-q
  const [,lo,hi,front,ridge,back,crown,sole]=b.map((v,k)=>mix(v,e[k],q*q*(3-2*q))+w*q*g*(g*(e[k]-a[k])/(e[0]-a[0])-q*(d[k]-b[k])/(d[0]-b[0])))
  const s=Math.sin(t),c=Math.cos(t),p=c>0?front:back,h=mix((lo+hi)/2,ridge,Math.max(0,c)),mid=(crown+sole)/2
  const y=h+(s>0?hi-h:h-lo)*s,z=mid+(p-mid)*Math.abs(c)**.877+s*(crown-sole)/2,l=Math.hypot(y-6.6,z+7.4)||1
  const m=(p,q,v)=>{const t=clamp((v-p)/(q-p));return t*t*(3-2*t)},tilt=.182*m(-16.91,-13.27,x)*(1-m(-5.8,1.247,x))*(y-6.222)
  return [x-tilt,y-(y-6.6)/l*inset,z-(z+7.4)/l*inset]
}
// 内張りが床と交わる線。床板を外形の外へ出さない。
const inner=(x,t)=>{const y=skin(x,t,0)[1];return skin(x,t,.38*clamp((y+.35)/2.6,.12,1))}
function footprint(){
  const front=[],back=[]
  for(let x=-9.6;x<=7;x+=.3){
    const line=Array.from({length:73},(_,i)=>inner(x,pi+i*pi/72)),low=line.map((p,i)=>p[1]<FLOOR?i:-1).filter(i=>i>=0);if(!low.length)continue
    const cross=(a,b)=>{const t=(FLOOR-a[1])/(b[1]-a[1]||1);return [mix(a[0],b[0],t),mix(a[2],b[2],t)]}
    back.push(cross(line[Math.max(0,low[0]-1)],line[low[0]]));front.push(cross(line[Math.min(72,low.at(-1)+1)],line[low.at(-1)]))
  }
  return [...front,...back.reverse()].map(p=>conch(...p))
}
export function history({M,G,low}){
  const [tr,tu,bi,out]=[M.tree,M.tunnel,M.birth,M.outside]
  vestibule(tr)
  // 玄関の額縁の丸い角の後ろ。外からは貝の外皮と同じ白に見せる。
  out.at(...[conch(0,0)[0],0,conch(0,0)[1]],conchYaw);for(const s of [-1,1])out.face([[s*2.3,4.3,-.6],[s*3.2,4.3,-.6],[s*3.2,5.4,-.6],[s*2.3,5.4,-.6]],[.83,.82,.8]);out.world()
  evolution(tr,low)
  corridor(tu,G,out)
  birth(bi,M,out,low)
  shoulder(M,out)
}
function vestibule(M){
  const black=0x17161a,rose=[.83,.56,.6]
  raise('vestL',[M,black],[M,black],{hi:3.52});raise('vestR',[M,black],[M,black],{hi:3.52});raise('vestBack',[M,0x2b1115],[M,black],{hi:3.52})
  M.plate([conch(-2.7,-1.35),conch(2.7,-1.35),conch(2.7,-4.05),conch(-2.7,-4.05)],3.44,0x101013,0,true)
  M.at(...[conch(0,0)[0],0,conch(0,0)[1]],conchYaw)
  for(let i=0;i<5;i++)M.box(0,3.38,-1.7-i*.52,5.1,.05,.05,0x25252a,5)
  const hood=[.1,.075,.09]
  M.face([[-3.27,5.42,-1.5],[3.27,5.42,-1.5],[3.27,5.42,-4.03],[-3.27,5.42,-4.03]],hood);M.face([[-2.66,3.5,-4.03],[2.66,3.5,-4.03],[2.66,5.42,-4.03],[-2.66,5.42,-4.03]],hood)
  for(const s of [-1,1]){M.face([[s*3.27,0,-1.5],[s*3.27,0,-4.03],[s*3.27,5.42,-4.03],[s*3.27,5.42,-1.5]],hood);M.face([[s*3.27,0,-4.03],[s*2.6,0,-4.03],[s*2.6,5.42,-4.03],[s*3.27,5.42,-4.03]],hood)}
  M.world()
  // 樹の部屋へ抜ける桃白色の枠。
  portal(M,conch(-2.58,-4.0),conch(.12,-4.0),3.06,.62,.5,-1,rose)
  // 赤い光の当たる解説板。題字だけ判読できた。
  const right=[-.92165796,.38800335],[x,z]=conch(1.36,-4.075)
  M.sign(x,1.72,z,[-right[0],-right[1]],1.62,2.36,rect('life'))
  const [a,b]=conch(1.36,-4.6);spotlight(M,a,3.5,b,conchYaw,.9)
}
function evolution(M,low){
  const rand=seeded(4129),seg=low?28:44
  M.plate(footprint(),FLOOR,0x1d1a1c,fin.floor)
  M.plate([conch(-2.6,.95),conch(2.6,.95),conch(2.6,-4.2),conch(-2.6,-4.2)],FLOOR+.004,0x222126,fin.floor)
  M.at(conch(0,0)[0],0,conch(0,0)[1],conchYaw)
  const {u,v,r}=tree,at=(a,rad)=>[u+rad*Math.cos(a),v+rad*Math.sin(a)]
  // 光る床。八角形のガラスと縁の金物。
  const oct=Array.from({length:8},(_,i)=>at(-i*pi/4+pi/8,tree.glass))
  M.face(oct.map(p=>[p[0],FLOOR+.018,p[1]]),0xffffff,fin.rootglass)
  oct.forEach((p,i)=>{const q=oct[(i+1)%8];M.bar([p[0],FLOOR+.02,p[1]],[q[0],FLOOR+.02,q[1]],.022,0x545157,5,5)})
  // 台円錐の幹。西へ開いた口から、内側に積み重なる地層が見える。
  const R=y=>mix(r,.86,Math.pow(clamp(y/8.1),.82)),half=.72,H=8.1
  const outer=(a,b,rad,k,f,n)=>M.grid(n,30,(s,t)=>{const h=FLOOR+t*H,q=mix(a,b,s),w=rad(h);return [u+w*Math.cos(q),h,v+w*Math.sin(q)]},k,f)
  outer(half,tau-half,R,[.76,.085,.045],fin.ember,seg)
  outer(half,tau-half,h=>R(h)-.34,0xffffff,fin.strata,seg)
  for(const s of [half,tau-half]){
    M.grid(1,30,(a,t)=>{const h=FLOOR+t*H,w=R(h)-.34*a;return [u+w*Math.cos(s),h,v+w*Math.sin(s)]},[.33,.035,.03],fin.bark)
    M.grid(4,30,(a,t)=>{const h=FLOOR+t*H,w=R(h)+.13*Math.sin(a*pi),q=s+(s<pi?1:-1)*(-.03+.15*a);return [u+w*Math.cos(q),h,v+w*Math.sin(q)]},[.36,.04,.035],fin.bark)
  }
  for(let j=0;j<=9;j++){const y=FLOOR+.12+j*H/9.3;M.grid(seg,1,(s,t)=>{const q=mix(half+.1,tau-half-.1,s),w=R(y)+.028;return [u+w*Math.cos(q),y+t*.055,v+w*Math.sin(q)]},[.19,.02,.018],5)}
  // 化石層とケーブル層の凹凸。発光線は二本。
  for(let i=0;i<(low?26:58);i++){
    const y=.95+rand()*1.16,q=mix(half+.12,tau-half-.12,rand()),w=R(y)-.37,s=.05+.09*rand()
    const [x,z]=at(q,w);ammonite(M,conch(x,z)[0],y,conch(x,z)[1],s,conchYaw+q-pi/2,(rand()-.5)*.5,0,[.62,.55,.44],1.7,.42,20)
    M.at(conch(0,0)[0],0,conch(0,0)[1],conchYaw)
  }
  for(const [y,k,q]of [[2.17,[1,.94,.8],.021],[3.42,[.035,.033,.04],.04],[3.52,[.035,.033,.04],.036],[3.62,[.04,.035,.04],.03]]){
    M.grid(seg,6,(s,t)=>{const a=mix(half+.02,tau-half-.02,s),w=R(y)-.365+q*Math.cos(t*tau),h=y+q*Math.sin(t*tau)+.02*Math.sin(a*9);return [u+w*Math.cos(a),h,v+w*Math.sin(a)]},k,y<3?fin.glow:fin.cable)
  }
  for(let i=0;i<(low?36:90);i++){const y=6.07+rand()*.68,a=mix(half+.08,tau-half-.08,rand()),w=R(y)-.39,s=.034+.03*rand(),[x,z]=at(a,w);M.orb(x,y,z,s,s,s,[0xdedbd2,0x3d58b4,0xe08a3a,0xb7bcc4,0x7d3f8d][i%5],5,7,5)}
  // 判読できた語を幹の板へ置く。
  const lay=[[1.5,1.25,.86],[2.55,1.6,.78],[3.35,1.18,.62],[4.6,1.52,.6],[4.0,2.35,.84],[1.95,2.5,.5],[5.2,1.05,.45]]
  words.forEach((t,i)=>{const [a,y,w]=lay[i],e=R(y)+.035,[x,z]=at(a,e);M.sign(x,y,z,[Math.sin(a),-Math.cos(a)],w,w*ratio('word'+i),rect('word'+i),[.9,.2,.13],fin.lit,-.13)})
  // 赤い枝。天井の骨組まで伸び、一部は歴史の部屋の口へ垂れる。
  const limit=(p,q)=>{
    const dx=p[0]-u,dz=p[2]-v,l=Math.hypot(dx,dz)
    if(l>5.1){p[0]=u+dx*5.1/l;p[2]=v+dz*5.1/l;q[0]*=.2;q[2]*=.2}
    if(p[1]<3.95){p[1]=3.95;q[1]=.15}
    if(p[1]>11.6){p[1]=11.6;q[1]=-.1}
  }
  const n=low?9:15
  for(let i=0;i<n;i++){
    const a=i*tau/n+.13*(rand()-.5),y=6.9+(i%3)*.52,w=R(y)*.86,[x,z]=at(a,w)
    limb(M,[x,y,z],[Math.cos(a)*1.1,i%4===0?-.34:.34,Math.sin(a)*1.1],3.9+rand()*2.3,.21+.08*rand(),low?1:2,rand,{k:i%2?[.7,.1,.07]:[.62,.075,.055],rise:i%4===0?-.02:.11,limit,seg:low?6:9})
  }
  M.cord([[u,7.3,v],[u+.3,8.4,v-.2],[u-.2,9.7,v+.3],[u+.4,11,v]],t=>.72-.42*t,[.6,.08,.06],fin.bark,10,18)
  // 球継手の骨組と黒い内張り。
  const nx=low?7:10,nt=low?14:20,node=(i,j,e)=>skin(mix(-9.4,7.4,i/nx),(j+(i%2)*.5)/nt*tau,e),rail=p=>Math.hypot((p[0]+2.1)/(p[0]<-2.1?3.02:3.48),(p[2]+7.35)/4.15)<1.04,allow=p=>p[1]>.35&&!(p[1]<2.3&&rail(p))&&!(p[1]<5.5&&Math.abs(p[0])<3.35&&p[2]>-4.4)&&!closing(p)
  M.grid(72,44,(a,b)=>inner(mix(-10.1,8,b),a*tau),[.17,.13,.17],fin.membrane,(a,b)=>[a*22,b*8],true,(a,b,c,d)=>[a,b,c,d].some(p=>p[1]>-.4))
  for(const e of [-10.05,7.95])M.face(Array.from({length:24},(_,j)=>skin(e,j/24*tau,.39)),[.09,.075,.09],fin.membrane)
  for(let i=0;i<=nx;i++)for(let j=0;j<nt;j++){
    const p=node(i,j,.72);if(!allow(p))continue
    M.orb(...p,.085,.085,.085,[.45,.38,.41],5,7,5)
    const s=i%2?1:0
    for(const q of [node(i,j+1,.72),...(i<nx?[node(i+1,j+s,.72),node(i+1,j+s-1,.72)]:[])])if(allow(q))M.bar(p,q,.042,[.43,.35,.39],5,low?4:6)
  }
  // 横に渡る大梁。
  for(const [a,b]of [[[-7.6,8.6,-4.1],[5.2,9.6,-9.8]],[[-8.0,8.9,-10.5],[5.6,9.3,-5.2]]]){
    const h=[0,.62,0];for(const o of [0,1])M.bar([a[0],a[1]+h[1]*o,a[2]],[b[0],b[1]+h[1]*o,b[2]],.09,[.42,.36,.4],5,8)
    for(let i=0;i<14;i++){const t=i/14,q=(i+1)/14,o=i%2;M.bar([mix(a[0],b[0],t),mix(a[1],b[1],t)+.62*o,mix(a[2],b[2],t)],[mix(a[0],b[0],q),mix(a[1],b[1],q)+.62*(1-o),mix(a[2],b[2],q)],.035,[.42,.36,.4],5,5)}
  }
  M.world()
  // 外周の手すり。
  let last
  for(const [x,z,i]of railing){
    M.bar([x,FLOOR,z],[x,1.12,z],.013,0x9b2c2c,5,5)
    if(last&&i-last[2]===1){
      for(const y of [.16,1.12])M.bar([last[0],y,last[1]],[x,y,z],y>1?.026:.016,0x9b2c2c,5,6)
      for(const t of [.25,.5,.75])M.bar([mix(last[0],x,t),.16,mix(last[1],z,t)],[mix(last[0],x,t),1.12,mix(last[1],z,t)],.008,0x9b2c2c,5,4)
    }
    last=[x,z,i]
  }
  for(let i=0;i<9;i++){const a=i*tau/9,[x,z]=conch(u+3.7*Math.cos(a),v+3.7*Math.sin(a));spotlight(M,x,6.1+(i%2)*.6,z,a+conchYaw,-.55)}
}
// 入口棟の内張りに空ける歴史の部屋の口。
function closing(p){const [s,n]=inTunnel(...conch(p[0],p[2]));return s>-7&&Math.abs(n)<3.2&&p[1]<4.75}
function corridor(M,G,out){
  const black=0x141318,rose=[.86,.62,.66],{from,to}=tunnel,h=tunnel.height
  raise('tunnelW',[M,black],[out,0x1c1d20],{hi:h+.12});raise('tunnelE',[out,0x1c1d20],[M,black],{hi:h+.12})
  const roofed=[T0(from,-2.82),T0(from,2.82),T0(to,2.82),T0(to,-2.82)]
  out.plate(roofed,h+.24,0x1d1e21);M.plate(roofed,h+.1,0x0c0c0f,0,true);M.plate([T0(from-.9,-2.9),T0(from-.9,2.9),T0(to+.2,2.9),T0(to+.2,-2.9)],FLOOR+.006,0x19181c,fin.floor)
  // 巻貝の下端が床から離れる区間を、外からも内からも黒い腰壁で閉じる。
  const belly=[];for(let x=-10;x<3;x+=.16)for(let i=0;i<=56;i++)belly.push(skin(x,pi+i*pi/56,0))
  const under=(x,z)=>{const [u,v]=inConch(x,z);let y=4.3,d=.3;for(const p of belly){const e=Math.hypot(p[0]-u,p[2]-v);if(e<d){d=e;y=p[1]}}return y}
  for(const e of [-1,1])for(const [m,n]of [[M,2.775],[out,2.805]]){
    let h=Array.from({length:25},(_,i)=>clamp(under(...T0(mix(-8.2,from,i/24),n*e))+.42,.06,4.29));for(let k=0;k<4;k++)h=h.map((y,i)=>.25*(h[i-1]??y)+.5*y+.25*(h[i+1]??y))
    for(let i=1;i<25;i++){const a=T0(mix(-8.2,from,(i-1)/24),n*e),b=T0(mix(-8.2,from,i/24),n*e);m.face([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],h[i],b[1]],[a[0],h[i-1],a[1]]],0x17161a)}
  }
  M.plate([T0(-8.2,-2.82),T0(-8.2,2.82),T0(from,2.82),T0(from,-2.82)],FLOOR+.005,0x1b181b,fin.floor)
  portal(M,T0(from,-2.42),T0(from,2.42),3.62,.72,.78,-1,rose,{c:.72})
  // 天井の下地と器具。
  for(let i=0;i<=9;i++){const s=mix(from+.3,to-.3,i/9);M.bar([T0(s,-2.4)[0],3.86,T0(s,-2.4)[1]],[T0(s,2.4)[0],3.86,T0(s,2.4)[1]],.028,0x2b2b31,5,5)}
  for(const n of [-1.5,0,1.5]){M.bar([T0(from,n)[0],3.8,T0(from,n)[1]],[T0(to,n)[0],3.8,T0(to,n)[1]],.03,0x303038,5,5);for(let i=0;i<4;i++){const [x,z]=T0(-3+i*2.75,n);spotlight(M,x,3.62,z,tunnelYaw+(n>0?pi/2:-pi/2),.8)}}
  // 右側だけ、床から天井へ反る木目の壁。
  M.grid(20,10,(u,v)=>{const s=mix(from+.35,to-.15,u),n=-2.46+.28*Math.pow(v,2.6)+.06*Math.sin(u*5),[x,z]=T0(s,n);return [x,FLOOR+v*3.74,z]},[.42,.31,.235],fin.wood,(u,v)=>[u*12,v*3.7])
  shelf(M,G)
  // 三台の立方体ケース。世界最大級の一点を含むアンモライト三点。
  const cases=[[-1.75,-1.12,.35,.4,-.42],[.25,-1.2,.25,.95,-.22],[2.15,-1.28,.31,.2,-.5]]
  cases.forEach(([s,n,r,turn,lean],i)=>{
    const [x,z]=T0(s,n),y=1.02
    M.box(x,FLOOR+.46,z,.92,.92,.92,0x111014,0,tunnelYaw);M.box(x,.99,z,.96,.03,.96,0x26242a,5,tunnelYaw)
    glass(G,x,y,z,.86,.88,.86,tunnelYaw);M.box(x,1.9,z,.92,.05,.92,0x1b1a1e,5,tunnelYaw)
    for(const [a,b]of [[-.36,-.36],[.36,-.36],[.36,.36],[-.36,.36]]){const [p,q]=T0(s+a,n+b);M.orb(p,1.86,q,.024,.014,.024,[.93,.82,1],fin.glow,8,4)}
    ammolite(M,x,y+r*.9+(i===1?.13:.02),z,r,tunnelYaw+turn+pi*.86,lean,i===1?.5:.24)
    if(i===1)for(let j=0;j<4;j++){const a=j*pi/2+.5;M.cord([[x+.2*Math.cos(a),y+.005,z+.2*Math.sin(a)],[x+.23*Math.cos(a),y+.12,z+.23*Math.sin(a)],[x+.13*Math.cos(a),y+.24,z+.13*Math.sin(a)]],t=>.03-.015*t,[.86,.64,.24],5,7,8)}
    else M.cord([[x-.16,y,z],[x,y+.05,z+.04],[x+.16,y,z]],.018,0x26262c,5,6,8)
  })
  // 解説文。全文を判読。ケースの間の木目壁へ、写真と同じ黒い板で留める。
  const [x,z]=T0(1.2,-2.2);M.at(x,1.62,z,tunnelYaw);M.box(0,0,.006,1.12,1.02,.016,0x0b0909);for(const a of [-.52,.52])M.orb(a,.46,-.01,.017,.017,.012,[.72,.26,.85],5,8,5);M.world()
  M.sign(x-acrossT[0]*-.008,1.62,z-acrossT[1]*-.008,[-alongT[0],-alongT[1]],1.12,1.018,rect('ammonite'),[.92,.86,.82],fin.lit)
  // 奥左の独立展示台二つ。
  for(const [s,i]of [[5.15,0],[6.75,1]]){
    const [a,b]=T0(s,2.06);M.box(a,.56,b,.62,1,.62,0x17161b,0,tunnelYaw);glass(G,a,1.07,b,.56,.6,.56,tunnelYaw)
    ammonite(M,a,1.32,b,.19,tunnelYaw+.4+i,-.3,i?fin.fossil:0,[.58,.5,.42],2.4,.45,44);spotlight(M,a,3.6,b,tunnelYaw,1.2)
  }
  // 突き当たりの額絵と矢印。
  const [e,g]=T0(to-.15,-1.72);M.box(e,1.72,g,1.12,1.52,.06,0x3b2a1f,fin.wood,tunnelYaw+pi/2);M.sign(e-alongT[0]*.04,1.72,g-alongT[1]*.04,[-acrossT[0],-acrossT[1]],.96,1.36,[0,0,1,1],[.72,.68,.7],fin.vessel)
  const [k,l]=T0(from+.36,2.48);M.sign(k,2.58,l,alongT,.3,.3,rect('arrow'),0xffffff,fin.lit)
  raise('tunnelEnd',[M,0x1a181d],null,{hi:h+.12,edge:rose})
}
const glass=(G,x,y,z,w,h,d,turn=0,k=[.42,.45,.5],a=.075)=>G.box(x,y+h/2,z,w,h,d,k,a,turn)
function shelf(M,G){
  const [x,z]=T0(.15,2.19),nx=9,ny=5,w=4.5,h=2.55,rand=seeded(77)
  M.at(x,FLOOR,z,tunnelYaw)
  M.box(0,.12,0,w,.24,.46,0x121015);M.box(0,1.52,-.2,w-.02,h,.02,[.8,.75,.9],fin.shelf)
  for(let i=0;i<=nx;i++)M.box(-w/2+i*w/nx,1.52,0,.012,h,.42,[.55,.46,.82],5)
  for(let j=0;j<=ny;j++)M.box(0,.25+j*h/ny,0,w,.014,.42,[.62,.5,.88],5)
  M.world()
  // 棚の一升ごとに形の違う化石・鉱物を据える。
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const s=.15-w/2+(i+.5)*w/nx,[a,b]=T0(s,2.12),y=FLOOR+.26+j*h/ny,k=(i*3+j*5)%7,c=[[.63,.52,.42],[.78,.7,.58],[.46,.36,.34],[.7,.35,.3],[.5,.53,.62]][(i+j*2)%5]
    if(k<3)ammonite(M,a,y+.13,b,.095+.028*rand(),tunnelYaw+rand()-.5,-.25,k?0:fin.fossil,c,2.2,.46,30)
    else if(k===3){M.at(a,y,b,rand());M.lathe(0,0,[[.1,0],[.13,.05],[.09,.11],[.035,.2],[0,.25]],c,fin.bark,7);M.world()}
    else if(k===4)for(let q=0;q<4;q++){const t=q*1.7+rand();M.bar([a+.02*Math.cos(t),y,b+.02*Math.sin(t)],[a+.1*Math.cos(t),y+.13+.1*rand(),b+.07*Math.sin(t)],.026,[.78,.7,.9],5,5,.008)}
    else if(k===5){M.box(a,y+.02,b,.3,.03,.2,[.4,.37,.36],fin.bark,tunnelYaw);for(let q=0;q<7;q++)M.bar([a-.1+q*.032,y+.045,b-.05],[a-.09+q*.03,y+.045,b+.06],.008,c,0,4)}
    else M.orb(a,y+.1,b,.11,.1,.085,c,fin.bark,10,7)
  }
}
function birth(M,all,out,low){
  const pink=[.86,.72,.85],wall=[.8,.68,.79]
  M.plate([[-383.5,-120.4],[-366.6,-133.2],[-365.6,-129],[-365.7,-125],[-366.8,-118],[-369.6,-108.8],[-373,-112.4],[-383,-112.2]],FLOOR+.003,0x2b272d,fin.floor)
  vault(M,pink,[[322.75,65],...sector(65,73)],(x,z)=>Math.hypot(x+393.6,z+113.7)>10.9&&(x+383.7)*.5993+(z+120.5)*.8005>-.02,{fine:low?.8:1.2,each:4})
  raise('birthNE',null,[M,wall]);raise('screen1',null,[M,wall]);raise('birthE',null,[M,wall])
  raise('birthW',[out,0x1b1c1f],[M,0x232228],{hi:4.3})
  tunnelMouth(M,out)
  // 大画面。色と構図の印象だけを静止画で残し、音声と登場人物は再演しない。
  screen(M,walls.screen1.poly[0],walls.screen1.poly[1],.2,2.72,6.95,3.91,fin.space)
  const y=2.55,x0=-380.6,x1=-375.1,z0=-112.36
  M.box((x0+x1)/2,y,z0,x1-x0+.34,3.42,.09,[.74,.62,.73]);M.box((x0+x1)/2,y,z0-.05,x1-x0+.06,3.16,.03,0x0b0b0e);M.sign((x0+x1)/2,y,z0-.075,[-1,0],x1-x0,(x1-x0)*.5625,rect('welcome'),0xffffff,fin.lit)
  for(const x of [x0-.42,x1+.42]){M.box(x,2.5,z0-.06,.32,.62,.24,0x22222a,5);M.box(x,2.5,z0-.19,.26,.54,.01,0x101014)}
  for(const s of [-3.95,3.95]){const [p,q]=mid(walls.screen1.poly,s);M.box(p-.33,2.4,q,.24,.66,.34,0x22222a,5)}
  // 端末三台。
  for(const [x,z,t]of [[-374.15,-114.25,-.3],[-375.05,-113.85,-.24],[-375.95,-113.6,-.18]]){
    M.at(x,FLOOR,z,pi+t);M.box(0,.03,0,.5,.06,.46,0xd9d7de);M.box(0,.52,-.04,.34,.98,.24,0xeceaf0);M.at(x,1.16,z,pi+t,0,-.42);M.box(0,0,0,.46,.62,.06,0xe9e7ee);M.sign(0,.02,.034,[1,0],.38,.5,[0,0,1,1],[.75,.8,.95],fin.dream);M.world()
  }
  // 出口側の半円開口。奥は暗い廊下。
  raise('arch1',[all.dark,0x20222d],[M,wall],{edge:0x8f7a8d})
  raise('screen2',[all.hall,[.5,.55,.68]],[M,wall]);
  // 膜の留め具と小さな丸照明。
  for(let i=0;i<9;i++){const x=-380+i*1.35,z=-117.2-1.7*Math.sin(i*1.3),h=roof(x,z)-.62;if(h>5)M.orb(x,h,z,.11,.04,.11,[1,.93,.96],fin.glow,12,5)}
  // 待機位置を示す低い仕切り。床の線と柱だけを置き、映写を遮らない。
  for(let i=0;i<4;i++){const z=-125.2+i*1.7,x=-369.35;M.drum(x,FLOOR,z,.13,.025,0x24242a,5,14);M.bar([x,FLOOR,z],[x,.92,z],.022,0x34343c,5,8);if(i<3)M.box(x,.86,z+.85,.012,.05,1.66,0x1b1b22)}
}
const mid=([a,b],s)=>{const l=span(a,b),t=.5+s/l;return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
function screen(M,a,b,off,y,w,h,f){
  const l=span(a,b),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]],c=[(a[0]+b[0])/2+n[0]*(off+.02),(a[1]+b[1])/2+n[1]*(off+.02)],t=yawOf(a,b)
  M.box(c[0],y,c[1],w+.36,h+.36,.1,[.78,.65,.77],0,t);M.box(c[0]+n[0]*.05,y,c[1]+n[1]*.05,w+.05,h+.05,.03,0x0a0a0d,0,t)
  M.sign(c[0]+n[0]*.075,y,c[1]+n[1]*.075,u,w,h,[0,0,1,1],0xffffff,f)
  M.box(c[0]+n[0]*.2,FLOOR+.24,c[1]+n[1]*.2,w+.3,.48,.42,0x211f26,0,t)
}
// 入口棟と展示棟の継ぎ目。粗い外形の面を、実写にある縦桟と大窓の黒い壁へ描き直す。
const line=[[0,2.4],[1.2,5.9],[3,9.5],[6,10.25],[12,10.3],[15,10.25],[17.25,8.5],[18.75,7.3],[21,4.9],[21.9,3.2]]
export const mouth={o:[-383.7,-120.5],d:[.8005,-.5993],n:[.5993,.8005],length:21.9,height:a=>{let i=1;while(i<line.length-1&&line[i][0]<a)i++;const p=line[i-1],q=line[i];return mix(p[1],q[1],clamp((a-p[0])/(q[0]-p[0])))}}
// 黒い壁の右肩の上に残る、低い殻と高い殻の段差を膜で閉じる。
function shoulder(M,out){
  const row=[[-1.55,5.1,8.5],[-1.2,4.85,9.25],[-.6,3.5,9.95],[-.02,2.25,10.3],[.6,4.0,10.6],[1.2,5.75,10.7],[1.8,6.95,10.8],[2.4,8.15,10.9],[3,9.35,10.95],[4.6,9.75,11],[6.2,10.1,10.95]]
  // 低い殻より上に出るリング壁の内側の面も、外から見える側だけ白い膜で覆う。
  const arc=[[-41,3.6,9.6],[-37,4.6,10],[-33,6.2,10.2],[-30,6.7,10.4]].map(([d,l,h])=>[...ringPoint(d,10.98),l,h]);for(let i=1;i<4;i++){const [a,b,l,h]=arc[i-1],[c,d,g,t]=arc[i];out.face([[a,l,b],[c,g,d],[c,t,d],[a,h,b]],[.83,.82,.8])}
  const at=(a,b,y)=>[mouth.o[0]+mouth.d[0]*a+mouth.n[0]*b,y,mouth.o[1]+mouth.d[1]*a+mouth.n[1]*b]
  for(let i=1;i<row.length;i++){const [a,l,h]=row[i-1],[b,g,t]=row[i],inner=i<4?M.hall:M.birth;out.face([at(a,-.1,l),at(b,-.1,g),at(b,-.1,t),at(a,-.1,h)],[.83,.82,.8]);inner.face([at(a,0,l),at(b,0,g),at(b,0,t),at(a,0,h)],i<4?[.56,.62,.76]:[.8,.68,.79])}
}
function tunnelMouth(M,out){
  const at=(a,b=0)=>[mouth.o[0]+mouth.d[0]*a+mouth.n[0]*b,mouth.o[1]+mouth.d[1]*a+mouth.n[1]*b],n=44,yaw=Math.atan2(mouth.d[1],mouth.d[0])
  const cut=a=>{const [,q]=inTunnel(...at(a));return Math.abs(q)<2.83?4.29:0}
  const edges=[...new Set([...Array.from({length:n+1},(_,i)=>mouth.length*i/n),...split()])].sort((a,b)=>a-b)
  function split(){const f=a=>inTunnel(...at(a))[1],s=f(1)-f(0),z=f(0);return [(-2.82-z)/s,(2.82-z)/s]}
  for(let i=1;i<edges.length;i++){
    const a=edges[i-1],b=edges[i];if(b-a<.001)continue
    const lo=cut((a+b)/2),h=mouth.height(a),g=mouth.height(b)
    for(const [m,o,k,f]of [[out,-.06,[.075,.078,.085],5],[M,.06,[.12,.115,.13],5]]){const p=at(a,o),q=at(b,o);m.face([[p[0],lo,p[1]],[q[0],lo,q[1]],[q[0],g,q[1]],[p[0],h,p[1]]],k,f,[[a,lo],[b,lo],[b,g],[a,h]])}
  }
  for(let i=0;i<=17;i++){
    const a=.5+i*1.225,h=mouth.height(a)-.08,lo=cut(a),p=at(a,-.14),q=at(a,.17);out.box(p[0],(h+lo)/2,p[1],.09,h-lo,.16,0x33353a,5,yaw);M.box(q[0],(h+lo)/2,q[1],.1,h-lo,.2,0x4a4850,5,yaw)
  }
  for(const y of [4.42,6.4,8.4]){
    let a0=0;while(mouth.height(a0)<y+.2&&a0<10)a0+=.2;let a1=mouth.length;while(mouth.height(a1)<y+.2)a1-=.2
    const c=at((a0+a1)/2,.2),e=at((a0+a1)/2,-.15);M.box(c[0],y,c[1],a1-a0,.22,.24,y<5?0x9b8a95:0x504e57,5,yaw);out.box(e[0],y,e[1],a1-a0,.09,.15,0x33353a,5,yaw)
    // 桟の間の黒いガラス。
    for(let i=0;i<17;i++){const a=1.11+i*1.225,h=Math.min(1.72,mouth.height(a)-y-.45);if(a<a0+.6||a>a1-.6||h<.4)continue;const w=at(a,.09);M.sign(w[0],y+.17+h/2,w[1],[-mouth.d[0],-mouth.d[1]],1.08,h,[0,0,1,1],0xffffff,fin.window)}
  }
  // 歴史の部屋から出る側の桃白の枠と梁型。
  portal(M,T0(tunnel.to+.12,-1.0),T0(tunnel.to+.12,2.3),2.95,.36,.3,1,[.86,.7,.78],{c:.3})
  const [x,z]=T0(tunnel.to-.1,0);M.box(x,3.9,z,.5,.95,5.6,[.83,.69,.78],0,tunnelYaw)
}
