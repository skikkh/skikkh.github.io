// C04 韓国館。第2室「荒廃した都市から、命の再生へ」、第3室、退館側の飲食・売場。
import * as T from './lib/three.module.min.js'
import {M,dice,noise,rough} from './hall-c04-parts.js'
import {plates} from './hall-c04-prints.js'
import {poster,islands} from './hall-c04-rooms.js'

const pi=Math.PI,tan=a=>Math.tan(a*pi/180),cos=a=>Math.cos(a*pi/180)
const grille=(m,x,z,y=.026,r=.112)=>m.disc(x,y,z,r,0x9a9c9c,M.vent,24)
function exitSign(m,x,y,z,yaw){m.at(x,y,z,yaw,m=>{m.box(0,0,.02,.29,.27,.05,0xb9c4bc);m.box(0,0,.047,.27,.25,.006,0xd9fff0,M.lamp,.92);m.box(-.045,-.005,.052,.07,.18,.004,0x06a25a,M.lamp,.8);m.box(.06,.02,.052,.05,.13,.004,0x06a25a,M.lamp,.8)})}

// 98〜102秒の撮影点から東壁へ引いた輪郭。左が奥（-z）。
const far=([a,e])=>{const r=a>0?180-a:180+a;return [-44.9+(a>0?-1:1)*3.5*tan(r),1.68+3.5/cos(r)*tan(e)]}
// 114秒、手前側の装置脇から見た同じ壁。
const near=([a,e])=>{const r=a-112;return [-37+2.69*tan(r),1.68+2.69/cos(r)*tan(e)]}
export const reliefs=[
  {seed:2,deep:.34,line:[[125.5,12],[127,19],[131,27],[137,33],[143,38],[150,42],[158,43.5],[163,44.5],[168,46],[175,45],[-179,44],[-176,41],[-175,38.5],[-170,38.5],[-171,35],[-175,30],[-168,29],[-160,28],[-153,25],[-148,22],[-144,17],[-140.5,13],[-139.5,9],[-142,4],[-146,.5],[-155,-1],[-164,-2],[-170,-6],[-176,-9],[-180,-9.5],[175,-9],[170,-7],[165,-2],[160,2],[155,5],[150,8],[140,9.5],[133,11]].map(far)},
  {seed:5,deep:.2,line:[[111,4],[111.5,12],[113.5,20],[117,25],[118,17],[117.5,8],[118,2],[116,-3],[113,-1]].map(far)},
  {seed:9,deep:.32,line:[[92,22],[96,25],[104,26],[110,25.5],[116,23.5],[121,22],[127,23.5],[133,26],[137,30],[143,33],[150,33.5],[155,30],[158,25],[157,18],[153,10],[150,2],[147,-5],[142,-9],[136,-12],[130,-13.5],[124,-11.5],[118,-9],[113,-4],[108,0],[104,4],[103,8],[98,12],[95,16]].map(near)},
  {seed:12,deep:.16,line:[[93,42],[94,47],[100,50],[108,52],[118,51.5],[127,49.5],[126,45],[118,40],[110,38],[100,39]].map(near)},
  {seed:15,deep:.1,line:[[67,39],[71,43],[76,44.5],[78,42.5],[73,39],[68,38]].map(near)}
]
const wallX=17.1
// 輪郭の内側を細かい格子で起こし、縁の格子点は輪郭線へ寄せる。
function relief(m,{seed,deep,line}){
  let length=0
  const at=[]
  line.forEach((p,i)=>{const q=line[(i+1)%line.length];at.push(length);length+=Math.hypot(q[0]-p[0],q[1]-p[1])})
  const n=Math.max(48,Math.min(150,Math.round(length/.11))),edge=[]
  for(let i=0;i<n;i++){
    const d=length*i/n
    let j=at.length-1
    while(at[j]>d)j--
    const p=line[j],q=line[(j+1)%line.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),t=(d-at[j])/l,w=.09*(noise(i,seed)-.5)
    edge.push([p[0]+(q[0]-p[0])*t+w,p[1]+(q[1]-p[1])*t+w*(noise(seed,i)>.5?1:-1)])
  }
  // 輪郭までの距離と、最も近い輪郭上の点
  const near=(z,y)=>{
    let best=1e9,u=z,v=y,inside=false
    for(let i=0;i<n;i++){
      const [a,b]=edge[i],[c,d]=edge[(i+1)%n],w=c-a,h=d-b,t=Math.max(0,Math.min(1,((z-a)*w+(y-b)*h)/(w*w+h*h+1e-9))),p=a+t*w,q=b+t*h,l=(z-p)**2+(y-q)**2
      if(l<best){best=l;u=p;v=q}
      if((b>y)!==(d>y)&&z<a+w*(y-b)/h)inside=!inside
    }
    return {d:Math.sqrt(best),z:u,y:v,inside}
  }
  const depth=(z,y,d)=>{
    const swell=rough(z*.8+seed,y*.8,seed),fold=1-Math.abs(2*rough(z*1.7+3,y*2.1,seed+5)-1),grit=rough(z*6.1,y*6.1,seed)
    return .035+deep*Math.min(1,d/.16)**.6*(.16+.95*Math.max(0,swell-.2)+.62*fold*fold)+.055*(grit-.4)*Math.min(1,d/.2)*Math.min(1,deep*4)
  }
  const size=.088,zs=edge.map(p=>p[0]),ys=edge.map(p=>p[1]),z0=Math.min(...zs)-size,y0=Math.min(...ys)-size,w=Math.ceil((Math.max(...zs)-z0)/size)+2,h=Math.ceil((Math.max(...ys)-y0)/size)+2,id=new Int32Array(w*h).fill(-1),core=new Uint8Array(w*h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    let z=z0+i*size+.03*(noise(i,j,seed)-.5),y=y0+j*size+.03*(noise(j,i,seed)-.5)
    const e=near(z,y);if(!e.inside&&e.d>size*1.3)continue
    let d=e.d
    if(!e.inside||e.d<size*.35){z=e.z;y=e.y;d=0}else core[j*w+i]=1
    // 面の向きは起伏の差分から求め、三角形の境目を見せない。
    const e1=.045,slope=(a,b)=>(depth(z+a*e1,y+b*e1,Math.max(0,near(z+a*e1,y+b*e1).d))-depth(z-a*e1,y-b*e1,Math.max(0,near(z-a*e1,y-b*e1).d)))/(2*e1)
    const u=d?slope(1,0):0,v=d?slope(0,1):0
    id[j*w+i]=m.vertex(d?wallX-depth(z,y,d):wallX,y,z,-1,-v*.62,-u*.62,0xc2beb8,M.plaster,1,z,y)
  }
  for(let j=0;j+1<h;j++)for(let i=0;i+1<w;i++){
    const q=[j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i];if(!q.some(k=>core[k]))continue
    const v=q.map(k=>id[k]).filter(k=>k>=0)
    if(v.length>2)for(let k=2;k<v.length;k++)m.i.push(v[0],v[k-1],v[k])
  }
  // 崩れた小片を面に埋める
  if(deep>.3){const f=dice(seed+40);let left=46;for(let i=0;i<400&&left;i++){const z=z0+f()*w*size,y=y0+f()*h*size,e=near(z,y);if(!e.inside||e.d<.16)continue;left--;const s=.1+.24*f()**2;m.boulder(wallX-depth(z,y,e.d),y,z,s*.7,s*(.5+.5*f()),s*(.8+.7*f()),seed+i,0xbdb9b3,{detail:1,rough:.3,yaw:f()*3,kind:M.plaster})}}
  return (z,y)=>wallX-depth(z,y,Math.max(.12,near(z,y).d))
}
// 埋もれた機器。写真で形の分かるもの（箱形の計算機、発動機、基板、小型受像機）だけを置く。
function relics(m,surface){
  const put=(i,z,y,draw,turn=0,tilt=0)=>m.at(surface[i](z,y)-.005,y,z,-pi/2,draw,tilt,turn)
  const first=m.m.length,ash=0x9f9b95,dust=0xb6b2ac
  const computer=m=>{m.box(0,0,0,.42,.44,.24,dust);m.box(0,.12,.13,.34,.06,.03,0x65645f);m.box(0,-.05,.125,.36,.2,.012,ash);for(let i=0;i<6;i++)m.box(-.12+i*.048,-.14,.128,.026,.05,.01,0x5b5a56)}
  const board=m=>{m.box(0,0,.02,.44,.36,.07,ash);for(let i=0;i<14;i++)m.box(-.17+(i%5)*.085,-.11+Math.floor(i/5)*.11,.075,.055,.07,.03+.03*noise(i,3),i%3?0x6a6964:dust);for(const y of [-.16,.16])m.rod([-.22,y,.05],[.22,y,.05],.014,0x63625e,M.paint,{sides:6})}
  const engine=m=>{m.box(0,0,0,.7,.19,.13,ash);for(let i=0;i<4;i++){m.at(-.24+i*.16,0,.075,0,m=>{for(let j=0;j<10;j++){const a=j/10*2*pi,b=(j+1)/10*2*pi;m.rod([.052*Math.cos(a),.052*Math.sin(a),0],[.052*Math.cos(b),.052*Math.sin(b),0],.012,dust,M.paint,{sides:5,caps:false})}});m.box(-.24+i*.16,-.115,.02,.05,.05,.12,0x65645f)}}
  const kettle=m=>{m.boulder(0,0,.05,.32,.27,.26,2,dust,{detail:2,rough:.05,kind:0});m.rod([0,.1,.08],[0,.2,.08],.05,ash,M.paint);m.rod([-.13,.03,.08],[-.26,.12,.08],.03,ash,M.paint)}
  const plank=m=>{m.box(0,0,.02,.78,.24,.09,ash);m.box(0,.02,.07,.7,.16,.02,0x73726d)}
  const receiver=blue=>m=>{m.box(0,0,.02,.38,.32,.22,0x2b2c2e);m.box(0,0,.135,.33,.27,.02,0x17181a);m.box(-.01,.005,.148,.27,.2,.004,blue?0x4f86d8:0xdfeeff,M.lamp,blue?.72:1);if(blue)m.box(.02,-.03,.151,.2,.04,.003,0xa7c9f5,M.lamp,.8)}
  put(0,-45.2,4.15,computer,.12);put(0,-46.3,4.2,m=>{m.box(0,0,0,.36,.26,.2,dust);m.rod([-.25,.1,.05],[.2,.2,.06],.05,ash,M.paint)},-.35)
  put(0,-44.5,4.35,kettle);put(0,-46.7,3.55,plank,.16);put(0,-47.55,3.62,plank,-.5);put(0,-44.35,2.75,board,.1);put(0,-44.0,3.08,board,-.55)
  put(0,-43.5,2.78,engine,.04);put(0,-42.45,2.06,receiver(true),-.05);put(0,-44.8,1.55,receiver(true),.72);put(0,-44.35,1.42,plank,.55)
  put(0,-45.35,2.95,m=>{for(let j=0;j<18;j++){const a=j/18*5.2,b=(j+1)/18*5.2;m.rod([.23*Math.cos(a),.3*Math.sin(a),.03],[.23*Math.cos(b),.3*Math.sin(b),.03],.017,dust,M.paint,{sides:5,caps:false})}})
  put(1,-51.7,2.0,receiver(false));put(2,-36.95,1.74,receiver(false),.03);put(2,-35.5,1.76,receiver(true),-.03)
  put(2,-37.05,2.42,m=>{for(let j=0;j<16;j++){const a=j/16*2*pi,b=(j+1)/16*2*pi;m.rod([.2*Math.cos(a),.2*Math.sin(a),.04],[.2*Math.cos(b),.2*Math.sin(b),.04],.022,ash,M.paint,{sides:5,caps:false})}});put(2,-35.85,2.42,computer,.7);put(2,-35.45,2.9,plank,.5)
  // 受像機の黒枠と光面以外は、岩肌と同じ灰をかぶった仕上げ
  for(let i=first;i<m.m.length;i+=3)if(m.m[i]===0&&m.c[i]>.3)m.m[i]=M.plaster
}
function horn(m,x,z,height,face,color){
  const c=Math.sin(face),s=Math.cos(face),p=(r,y)=>[x+c*r,y,z+s*r]
  m.rod(p(0,.02),p(0,height-.16),.027,color,M.metal,{sides:10,caps:false})
  m.boulder(x,height-.155,z,.07,.075,.07,4,color,{detail:1,rough:0,kind:M.metal})
  m.rod(p(0,height-.16),p(.12,height-.03),.028,color,M.metal,{sides:10,caps:false})
  m.at(...p(.12,height-.03),face,m=>m.at(0,0,0,0,m=>{
    m.lathe([[.03,0],[.036,.035],[.052,.08],[.082,.115],[.112,.135],[.118,.138],[.108,.134],[.076,.108],[.046,.07],[.02,.045],[0,.04]],color,M.metal,18)
    m.disc(0,.046,0,.032,0x0d0c0b,M.paint,12)
  },pi/2-.62))
}
function island(m,[x,z,rx,rz,turn],seed){
  const f=dice(seed),greens=[0x3f6a35,0x55813f,0x6d9a4b,0x2f5230,0x7f9f5d]
  m.at(x,0,z,turn,m=>{
    // 盛り土の上へ、中央ほど高く岩を積む
    m.boulder(0,.05,0,rx*1.72,.62,rz*1.72,seed,0x3b332a,{detail:3,rough:.2})
    for(let i=0;i<34;i++){
      const a=i*2.399,r=Math.sqrt((i+.5)/34),px=Math.cos(a)*r*rx*.93,pz=Math.sin(a)*r*rz*.93,s=.24+.34*f()
      m.boulder(px,.12+.4*(1-r*r)+.05*f(),pz,s*1.35,s*(.72+.3*f()),s,seed+i*1.7,[0x6b6a66,0x7b7a75,0x595854,0x84827b][i%4],{yaw:f()*6,rough:.3})
    }
    // 表面だけ白く残る割れたコンクリート板
    const plate=(px,py,pz,w,d,yaw,pitch,roll,s)=>m.at(px,py,pz,yaw,m=>m.slab([[-.5,-.36],[-.12,-.5],[.3,-.44],[.52,-.12],[.44,.3],[.1,.5],[-.36,.42],[-.55,.05]].map(([u,v],i)=>[u*w*(.9+.2*noise(i,s)),v*d*(.9+.2*noise(s,i))]),.17,0xfffaee,0xa09c94,s),pitch,roll)
    plate(rx*.55,.45,rz*.33,1.42,1.02,.3,.42,-.28,seed+1);plate(-rx*.6,.42,rz*.25,1.28,.94,-.5,.5,.3,seed+2);plate(.08,.70,-rz*.2,1.12,.78,.12,.3,-.05,seed+3)
    if(rx>1.9)plate(-.1,.36,rz*.68,1.1,.8,.1,.72,0,seed+4)
    // 苔、羊歯、草花
    for(let i=0;i<9;i++){const a=f()*6.28,r=.25+.62*f();m.boulder(Math.cos(a)*r*rx,.3+.34*(1-r),Math.sin(a)*r*rz,.42+.3*f(),.14,.34+.2*f(),seed+50+i,[0x4a5a26,0x5c6b2d,0x3c4d22][i%3],{rough:.5,kind:M.leaf,yaw:f()*3})}
    for(let i=0;i<26;i++){const a=f()*6.28,r=.32+.63*f();m.tuft(Math.cos(a)*r*rx,.2+.38*(1-r),Math.sin(a)*r*rz,.17,.2+.22*f(),17,greens,seed*31+i,.021)}
    for(let i=0;i<7;i++){const a=f()*6.28,r=.7+.25*f();m.tuft(Math.cos(a)*r*rx,.03,Math.sin(a)*r*rz,.08,.34+.18*f(),22,[0x4d6b3c,0x6c8450],seed*47+i,.006)}
    for(let i=0;i<30;i++){const a=f()*6.28,r=.1+.6*f(),px=Math.cos(a)*r*rx,pz=Math.sin(a)*r*rz,y=.52+.34*(1-r)+.18*f(),k=[0xe8b83a,0xf0e6cf,0xd9822e,0xe6d15e][i%4];m.rod([px,.3,pz],[px+.02,y,pz],.004,0x4e6b39,M.leaf,{sides:4,caps:false});for(let j=0;j<5;j++){const t=j*1.257;m.tri([px+.02,y,pz],[px+.02+.034*Math.cos(t),y+.012,pz+.034*Math.sin(t)],[px+.02+.034*Math.cos(t+.9),y+.012,pz+.034*Math.sin(t+.9)],k,M.leaf)}}
    m.at(.12,.83,rz*.12,-.12,m=>{m.box(0,0,0,.31,.25,.2,0x26282a);m.box(0,.005,.102,.23,.17,.006,0x3f93b8,M.lamp,.8);m.boulder(-.02,.02,.105,.12,.09,.012,3,0x5fc36a,{detail:1,rough:.2,kind:M.lamp})},-.3)
    const n=rx>1.9?10:8
    for(let i=0;i<n;i++){
      const a=i/n*2*pi+.16*(f()-.5)+.2,r=.8+.14*f(),px=Math.cos(a)*r*rx,pz=Math.sin(a)*r*rz
      horn(m,px,pz,[1.32,1.02,1.4,1.18,.98,1.36,1.1,1.42,1.06,1.26][i%10],Math.atan2(Math.cos(a)*rx,Math.sin(a)*rz)+.24*(f()-.5),[0x5a4a3c,0x6d4f3b,0x4a463d][i%3])
      m.boulder(px,.05,pz,.2,.14,.2,seed+90+i,0x8a877f)
    }
  })
  // 天井の放射状の装置。12本の腕の先から泡が落ちる。
  m.at(x,5.55,z,turn,m=>{
    m.box(0,.02,0,.58,.42,.58,0x9b9c9b,M.metal);for(const [u,v] of [[-.3,0],[.3,0],[0,-.3],[0,.3]])m.box(u,.02,v,u?.02:.4,.3,u?.4:.02,0x55585b,M.metal)
    for(const u of [-.3,.3])for(const v of [-.3,.3]){m.rod([u,-.24,v],[u,.4,v],.016,0xc3c5c5,M.metal,{sides:6});m.rod([u,.4,v],[u*1.4,3.2,v*1.4],.007,0x1b1c1e,M.metal,{sides:5,caps:false})}
    m.box(0,-.2,0,.42,.02,.42,0xdfeaff,M.lamp,1.15)
    for(let i=0;i<24;i++){const a=i/24*2*pi,b=(i+1)/24*2*pi;for(const r of [.5,.72])m.rod([r*Math.cos(a),.27,r*Math.sin(a)],[r*Math.cos(b),.27,r*Math.sin(b)],.011,0x9b9c9b,M.metal,{sides:5,caps:false})}
    for(let i=0;i<12;i++){const a=i/12*2*pi,c=Math.cos(a),s=Math.sin(a);m.rod([.26*c,.28,.26*s],[1.1*c,.2,1.1*s],.014,0xa8623c,M.metal,{sides:7});m.rod([1.1*c,.22,1.1*s],[1.1*c,.12,1.1*s],.022,0xa8623c,M.metal,{end:.05,sides:10})}
  })
}
function doubleDoor(m,x0,x1,z,out,color,h=2.28){
  const w=(x1-x0)/2
  for(const [x,s] of [[x0+.03,1],[x1-.03,-1]]){
    m.box(x,h/2,z+out*w/2,.045,h-.05,w-.03,color);const g=z+out*(w-.12)
    m.rod([x+s*.07,.72,g],[x+s*.07,1.32,g],.014,0x151618,M.metal);for(const y of [.78,1.26])m.rod([x,y,g],[x+s*.07,y,g],.009,0x151618,M.metal)
  }
  for(const x of [x0-.03,x1+.03])m.box(x,h/2+.02,z,.06,h+.04,.07,color);m.box((x0+x1)/2,h+.03,z,x1-x0+.12,.06,.07,color)
}
export function ruins(m,sign){
  const x0=7.3,x1=wallX,z0=-56,z1=-33.4,h=6.4,ink=0xdcd7cd
  m.floor(x0,x1,z0,z1,.02,0x8f8983,M.concrete)
  m.wall('x',x0,z0,z1,h,ink,1);m.wall('x',x1,z0,z1,h,ink,-1)
  m.wall('z',z1,x0,x1,h,ink,-1,[[7.7,9.55,2.3]],0,.16);m.wall('z',z0,x0,x1,h,ink,1,[[8.2,9.8,2.3]],0,.18)
  for(const [axis,at,a,b,s] of [['x',x0-.06,z0,z1,1],['x',x1+.06,z0,z1,-1],['z',z1+.06,x0,x1,-1],['z',z0-.06,x0,x1,1]])m.wall(axis,at,a-.07,b+.07,8.81,0x09090b,s,[],0,0,h-.02)
  m.ceiling(x0-.07,x1+.07,z0-.07,z1+.07,8.8,0x0a0a0d)
  // 露出した梁・丸ダクト・照明レール
  for(let i=0;i<8;i++){const z=z1-1.5-i*2.85;m.box(12.2,8.3,z,9.8,.3,.16,0x17171b,M.metal);for(let j=0;j<6;j++)m.rod([7.5+j*1.6,8.15,z],[8.3+j*1.6,7.65,z],.02,0x1b1b1f,M.metal,{sides:5,caps:false});m.rod([7.4,7.62,z],[17,7.62,z],.026,0x1b1b1f,M.metal,{sides:6})}
  for(const [x,r] of [[8.1,.2],[11.3,.13],[15.9,.24]])m.rod([x,7.9,z0+.1],[x,7.9,z1-.1],r,0x121216,M.metal,{sides:12})
  for(const x of [10.2,14.6])m.box(x,7.02,-44.7,.05,.05,21.8,0x1a1b1e,M.metal)
  const lampAt=(x,z,ax,az)=>{m.rod([x,6.98,z],[x,6.86,z],.02,0x141518,M.metal);m.rod([x-ax*.09,6.86,z-az*.09],[x+ax*.12,6.76,z+az*.12],.05,0x17181b,M.metal,{end:.062,sides:12});m.boulder(x+ax*.125,6.758,z+az*.125,.085,.085,.085,2,0xfff3dd,{detail:1,rough:0,kind:M.lamp})}
  for(let i=0;i<8;i++)lampAt(14.6,-35.2-i*2.72,1,0)
  for(let i=0;i<4;i++)lampAt(10.2,-37-i*4.6,-1,0)
  doubleDoor(m,7.74,9.51,z1+.02,-1,0xd5d0c5);doubleDoor(m,8.24,9.76,z0-.02,1,0xd5d0c5)
  exitSign(m,9.95,2.42,z1-.004,pi);exitSign(m,10.2,2.42,z0+.004,0);exitSign(m,x1-.004,2.6,-55.2,-pi/2)
  lockerBox(m,7.46,-34.95)
  for(const [z,y] of [[-34.35,1.36],[-45.15,1.25]])poster(sign,x0+.006,y,z,.46,.59,pi/2,plates.staff)
  const surface=reliefs.map(r=>relief(m,r));relics(m,surface)
  islands.forEach((p,i)=>island(m,p,11+i*7))
  for(const [a,e] of [[-19,33.5],[27,32],[-43,54.5],[55,47],[116,49],[150,33],[-129,58],[-160,35],[-127,24.5],[-102,29.5],[-73,29],[-50,24.2],[54,22.3],[75,25.8],[101,25.8],[123,22.2],[-37,19.2],[-113,17],[-64,17.2],[39,18.2],[65,16],[-27,16]]){const r=1.68/tan(e),x=13.6-r*cos(a),z=-44.9-r*Math.sin(a*pi/180);if(x>x0+.3&&x<x1-.3&&z>z0+.3&&z<z1-.3)grille(m,x,z)}
}
function lockerBox(m,x,z){m.box(x,.3,z,.26,.56,.26,0x111214,M.metal);m.box(x+.134,.42,z,.006,.08,.13,0xb3262a)}

export const stage={x0:1.35,x1:19.5,z0:-80.7,z1:-56.35,x:10.4,z:-66.4}
export const seats=[]
{
  const f=dice(23)
  for(const s of [-1,1])[.95,1.95,2.9,3.8,4.7,5.6].forEach((d,i)=>seats.push([stage.x+s*d,stage.z-.2+.12*(f()-.5),.33,(i+(s>0))%3===1?1:0,f()*6.3]))
  for(const s of [-1,1])[.55,1.5,2.45,3.4,4.35,5.2,6.05].forEach((d,i)=>seats.push([stage.x+s*d+.12*(f()-.5),stage.z+.92+.14*(f()-.5),.34,(i+(s<0))%3?1:0,f()*6.3]))
}
export function theatre(m){
  const {x0,x1,z0,z1,x,z}=stage,h=8,ink=0x6a6c6e
  m.floor(x0,x1,z0,z1,.02,0x68675f,M.carpet);m.floor(x-7.1,x+7,z+2.15,z1-1.05,.024,0xb7aea3,M.concrete)
  m.wall('x',x0,z0,z1,h,ink,1);m.wall('x',x1,z0,z1,h,ink,-1);m.wall('z',z0,x0,x1,h,ink,1)
  m.wall('z',z1,x0,x1,h,ink,-1,[[3.4,5.3,2.36],[8.2,9.8,2.3]],0,.2)
  for(const [axis,at,a,b,s] of [['x',x0-.05,z0,z1,1],['x',x1+.05,z0,z1,-1],['z',z0-.05,x0,x1,1],['z',z1+.05,x0,x1,-1]])m.wall(axis,at,a-.06,b+.06,9.11,0x08080a,s,[],0,0,h-.02)
  m.ceiling(x0-.06,x1+.06,z0-.06,z1+.06,9.1,0x08080a)
  for(let i=0;i<8;i++)m.box(x,8.75,z1-1.6-i*3.05,x1-x0,.26,.14,0x131316,M.metal)
  for(const u of [-6,-2,2,6])m.rod([x+u,8.45,z0+.3],[x+u,8.45,z1-.3],.03,0x151518,M.metal,{sides:6})
  for(const [u,v,s] of [[-5.2,4.4,.13],[5,4.4,.13],[-3.1,-4.8,.045],[3.6,-4.8,.045],[-6.4,-1,.05],[6.4,-1,.05]]){m.rod([x+u,8.42,z+v],[x+u,8.2,z+v],s*.8,0x131417,M.metal,{end:s,sides:12});m.at(x+u,8.195,z+v,0,m=>m.disc(0,0,0,s*.86,0xfff0dc,M.lamp,14,1.5))}
  for(const u of [-3.4,3.3])m.box(x+u,8.1,z-5.4,.72,.3,.56,0x1c1d20,M.metal)
  // 着席範囲を示す黄色い線
  m.box(x+.1,.027,z-.85,13.6,.006,.055,0xe0a31f)
  for(const u of [-6.7,6.9])m.box(x+u,.027,z+2.05,.04,.006,5.8,0xd3a53a)
  seats.forEach(([u,v,r,blue,a])=>m.at(u,.02,v,a,m=>{const k=blue?0x1b2338:0x1e1f1f;m.lathe([[.02,.105],[r*.42,.098],[r*.78,.085],[r*.96,.052],[r,.03],[r*.94,.004]],k,M.carpet,20);for(let i=0;i<5;i++)m.rod([.04*Math.cos(i*1.3),.1,.04*Math.sin(i*1.3)],[r*.7*Math.cos(i*1.3+.4),.087,r*.7*Math.sin(i*1.3+.4)],.007,blue?0x26304a:0x2a2b2b,M.carpet,{sides:4,caps:false});m.box(r*.62,.093,0,.028,.006,.16,0xe9ecef);m.box(r*.62,.0965,.018,.02,.004,.035,0x3aa7d8)}))
  const f=dice(5);for(let i=0;i<13;i++)m.box(x-6.1+i*1.0,.047,z+2.0+.1*(f()-.5),.56,.055,.5,0xa99a88,M.carpet,1,.5*(f()-.5))
  m.box(x+.05,.047,z-.12,.6,.05,.52,0xa99a88,M.carpet,1,.03)
  // 折りたたみ椅子の列
  const chair=(u,v,a)=>m.at(u,.02,v,a,m=>{const k=0x17181a;m.box(0,.44,.02,.42,.03,.38,k);m.box(0,.74,-.23,.4,.16,.025,k,0,1,0,-.12);m.box(0,.61,-.215,.38,.035,.02,k);for(const s of [-1,1]){m.rod([s*.21,.02,.25],[s*.19,.84,-.24],.011,k,M.metal,{sides:6});m.rod([s*.2,.02,-.26],[s*.2,.44,.17],.011,k,M.metal,{sides:6})}m.rod([-.21,.03,.24],[.21,.03,.24],.01,k,M.metal,{sides:6});m.rod([-.2,.03,-.25],[.2,.03,-.25],.01,k,M.metal,{sides:6})})
  for(let i=0;i<9;i++)chair(12.75+i*.76,z1-.42,pi+.02*(i%3-1))
  for(let i=0;i<3;i++)chair(6.0+i*.62,z1-.4,pi);chair(2.55,z1-.42,pi+.1)
  // 自動演奏ピアノ。正面左、鍵盤は客席側。
  m.at(4.75,.02,-76.1,.05,m=>{
    const k=0x101114;m.box(0,.62,-.12,1.5,1.22,.3,k,M.metal);m.box(0,1.245,-.1,1.54,.035,.36,k,M.metal);m.box(0,.68,.14,1.5,.1,.36,k,M.metal)
    for(const s of [-1,1]){m.box(s*.73,.36,.2,.06,.68,.3,k,M.metal);m.box(s*.73,.04,.2,.09,.06,.44,k,M.metal)}
    m.box(0,.735,.19,1.3,.018,.16,0xe9e6de);for(let i=0;i<52;i++){if(i)m.box(-.65+i*.025,.746,.19,.0016,.002,.16,0x8b8881);if([0,2,3,5,6].includes(i%7)&&i<51)m.box(-.625+i*.025,.752,.15,.013,.014,.095,0x111214)}
    m.box(0,1.03,.045,1.06,.02,.05,k,M.metal);m.box(-.02,1.18,.06,.3,.36,.012,0xece9e0,M.paint,1,0,-.14);m.rod([-.6,.775,.06],[.6,.775,.06],.005,0xf6ead0,M.lamp,{gain:.6})
    for(const s of [-.13,0,.13])m.box(s,.09,.1,.04,.015,.14,0xb79a55,M.metal)
  })
  // 退館口の戸、上の送風機、消火栓
  doubleDoor(m,3.44,5.26,z1+.02,-1,0xcfcac0,2.32);m.rod([3.3,2.86,z1-.13],[5.45,2.86,z1-.13],.1,0x1c1d1f,M.metal,{sides:14});exitSign(m,4.35,2.56,z1-.06,pi);exitSign(m,x1-.004,2.35,z1-1.1,-pi/2)
  m.box(3.02,1.6,z1-.03,.3,.5,.05,0xb9b3a5);m.box(2.52,1.58,z1-.03,.5,.42,.05,0xb9b3a5);m.box(3.02,1.62,z1-.06,.14,.14,.01,0xc22a2f)
  doubleDoor(m,8.24,9.76,z1-.02,-1,0xd5d0c5)
  for(const [a,e] of [[-84,41.5],[79,38.5],[-34,26],[33,25],[1,30],[-1,17.2],[-20,16.3],[53,18.7],[-12,11.8],[12,11.6],[-155,17],[-140,15],[-126,12.4],[159,17.5],[128,12]]){const r=1.43/tan(e);grille(m,x+r*Math.sin(a*pi/180),z-r*cos(a),.027)}
}

const lobby={x:7.53,z:-5.4,a:3.67,b:3.18}
export const curve=[]
for(let i=0;i<=16;i++){const t=pi-i/16*pi;curve.push([lobby.x+lobby.a*Math.cos(t),lobby.z+lobby.b*Math.sin(t)])}
function goods(m,x,y,z,w,depth,seed){
  const f=dice(seed),kind=Math.floor(f()*6);let u=-w/2+.06
  while(u<w/2-.08){
    const k=[0xe9e4d8,0x8c2730,0x2b3b5c,0xc9a24b,0x2f5a4b,0xd87d8a,0x3c3431,0xb7c7d4][Math.floor(f()*8)],s=.07+.1*f(),h=.05+.15*f()
    if(kind===0&&f()>.3){m.at(x+u+s*.6,y+.01,z,0,m=>{for(let i=0;i<8;i++){const a=i/8*pi,b=(i+1)/8*pi;m.tri([0,.01,0],[.11*Math.cos(a),.01+.11*Math.sin(a),.01*(i%2)],[.11*Math.cos(b),.01+.11*Math.sin(b),.01*((i+1)%2)],i%3?k:0xf0e8d6)}});u+=.24;continue}
    if(kind===1){m.box(x+u+.1,y+.11,z,.2,.2,.09,k);m.rod([x+u+.04,y+.2,z],[x+u+.1,y+.3,z],.008,0x3a2b22,M.paint,{sides:5});m.rod([x+u+.1,y+.3,z],[x+u+.16,y+.2,z],.008,0x3a2b22,M.paint,{sides:5});u+=.27;continue}
    m.box(x+u+s/2,y+h/2,z+(f()-.5)*depth*.3,s,h,depth*(.35+.35*f()),k);if(f()>.55)m.box(x+u+s/2,y+h*.55,z+depth*.3,s*.7,h*.34,.004,0xf1ece0);u+=s+.03+.07*f()
  }
}
function shelf(m,x,z,yaw,seed,w=1.12){
  const wood=0x4a3528,brass=0xb18a3e
  m.at(x,.03,z,yaw,m=>{
    m.box(0,.3,.02,w,.54,.44,wood,M.wood);m.box(0,.58,.02,w+.03,.03,.47,0x553d2e,M.wood);m.box(0,.3,.243,.008,.46,.004,0x2a1d16)
    for(const s of [-1,1])for(let i=0;i<3;i++)m.box(s*.07+(i-1)*.022,.36+.012*Math.cos(i*2),.248,.028,.02,.008,brass,M.metal)
    for(const s of [-1,1])for(const d of [-.13,.13])m.box(s*(w/2-.05),1.42,d,.04,1.68,.04,wood,M.wood)
    for(const [i,y] of [.96,1.34,1.72,2.08].entries()){m.box(0,y,0,w-.02,.024,.3,0x553d2e,M.wood);for(const s of [-1,1])m.box(s*(w/2-.05),y-.03,.165,.05,.03,.03,brass,M.metal);goods(m,0,y+.014,0,w-.2,.22,seed*13+i)}
    m.box(0,2.27,.13,w,.04,.04,wood,M.wood);m.box(0,2.27,-.13,w,.04,.04,wood,M.wood);goods(m,0,.597,.03,w-.1,.34,seed*17+5)
  })
}
function display(m,x,z,yaw,w,d,seed){
  m.at(x,.03,z,yaw,m=>{const wood=0x4a3528;m.box(0,.42,0,w-.12,.5,d-.12,wood,M.wood);m.box(0,.69,0,w,.04,d,0x553d2e,M.wood);m.box(0,.12,0,w,.045,d,wood,M.wood);for(const s of [-1,1])for(const t of [-1,1])m.box(s*(w/2-.04),.36,t*(d/2-.04),.06,.7,.06,wood,M.wood);for(const s of [-1,1]){m.box(s*(w/2-.12),.86,-.12,.025,.3,.025,0xb18a3e,M.metal);goods(m,0,.712,s*d*.28,w-.3,.2,seed+s)}m.box(0,1.0,-.12,w-.2,.022,.26,0x553d2e,M.wood);goods(m,0,1.015,-.12,w-.35,.18,seed+9);for(const s of [-1,1])for(let i=0;i<3;i++)m.box(s*.3+(i-1)*.026,.46,d/2-.052,.03,.022,.01,0xb18a3e,M.metal)})
}
function plasticChair(m,x,z,yaw){
  m.at(x,.02,z,yaw,m=>{const k=0xe9e9e6;m.box(0,.42,.02,.44,.03,.42,k);for(const s of [-1,1]){m.rod([s*.21,.0,.2],[s*.23,.62,.17],.02,k,0,{sides:6});m.rod([s*.2,0,-.22],[s*.22,.62,-.17],.02,k,0,{sides:6});m.box(s*.24,.635,0,.055,.025,.44,k)}
    for(let i=0;i<7;i++)m.rod([-.18+i*.06,.43,-.18],[-.2+i*.067,.86-.05*Math.abs(i-3)*.5,-.27],.012,k,0,{sides:5});for(let i=0;i<8;i++){const a=-1+i*.25,b=a+.25;m.rod([a*.23,.87-.08*a*a,-.275+.05*a*a],[b*.23,.87-.08*b*b,-.275+.05*b*b],.021,k,0,{sides:6})}for(const s of [-1,1])m.rod([s*.23,.79,-.23],[s*.24,.63,-.17],.02,k,0,{sides:6})})
}
export const terrace=[[5.75,-36.4],[5.65,-39.0],[5.8,-41.7],[5.7,-44.4],[5.75,-47.1]]
export const tables=[];for(let i=0;i<10;i++){tables.push([1.98,-30.2+i*1.95]);tables.push([3.4,-30.2+i*1.95])}
export function west(m,sign){
  const stone=0xb7afa1,paint=0xdcdcd8
  // 第3室の出口から店先まで。鏡面に近い灰色壁と、奥行方向に並ぶ線状照明。
  m.floor(.12,7.12,-56.1,-32.9,.02,stone,M.tile)
  m.wall('x',7.1,-56.08,-32.9,9.12,0x8b8f93,-1,[],M.mirror);m.wall('z',-56.08,1.26,7.1,9.12,0x8b8f93,1,[[3.4,5.3,2.36]],M.mirror)
  m.ceiling(1.25,7.1,-56.08,-33,9.1,0x90959a)
  for(let i=0;i<6;i++)m.box(1.75+i*.92,9.075,-44.6,.055,.03,22.9,0xf6faff,M.lamp,1.35)
  for(let i=0;i<24;i++)m.box(4.18,9.09,-55.6+i*.97,5.8,.012,.02,0x5d6266)
  m.box(7.085,.09,-44.5,.02,.14,23.1,0x3b3d40,M.metal)
  for(const [x,z] of terrace){
    m.at(x,.02,z,0,m=>{m.lathe([[.02,.72],[.5,.72],[.52,.705],[.5,.69],[.05,.685]],0xf0f0ed,0,28);for(let i=0;i<4;i++){const a=i*pi/2+.785;m.rod([.28*Math.cos(a),.7,.28*Math.sin(a)],[.36*Math.cos(a),0,.36*Math.sin(a)],.024,0xe9e9e6,0,{sides:7})}m.rod([0,.69,0],[0,.5,0],.03,0xe9e9e6,0)})
    for(let i=0;i<4;i++){const a=i*pi/2+.4;plasticChair(m,x+.78*Math.sin(a),z+.78*Math.cos(a),a+pi)}
  }
  // 記念スタンプの黒布台と案内
  m.box(6.3,.4,-51.6,.72,.76,1.3,0x17181c,M.carpet);m.box(6.3,.79,-51.6,.76,.02,1.36,0x1b1c21,M.carpet);m.rod([6.25,.8,-51.9],[6.25,.9,-51.9],.035,0x2a5a98);m.box(6.25,.82,-51.45,.22,.03,.16,0x2c2d31);m.box(6.42,.98,-51.6,.02,.32,.24,0xe9e7e0,0,1,0,0,.18)
  // 店先（写真の外から左:チキン、右:K-FOOD）
  const Z=-32.95,F=(x,w,h,rect,y)=>poster(sign,x,y,Z-.052,w,h,pi,rect)
  F(6.62,.93,2.36,plates.chicken,1.22);F(5.67,1.0,2.36,plates.burger,1.22);F(1.71,.94,2.36,plates.food,1.22);F(2.7,.98,.97,plates.meal,.54)
  poster(sign,2.7,1.72,Z-.03,.9,.943,pi,plates.sticker)
  m.box(4.2,1.24,-32.86,5.96,.001,.001,paint)
  for(const [x,w] of [[6.62,.96],[5.67,1.02],[1.71,.97]])m.box(x,1.22,Z,w,2.4,.09,paint)
  m.box(2.7,.54,Z,1.0,1.0,.09,paint);m.box(4.15,2.72,Z+.02,5.96,.56,.16,paint);m.box(4.15,3.02,Z+.06,6.1,.12,.3,0xe8e8e5)
  poster(sign,3.98,2.76,Z-.07,4.35,.435,pi,plates.title);for(let i=0;i<5;i++)m.box(4.15,2.45+i*.022,Z-.045,4.6,.008,.02,0x9fa19f,M.metal)
  for(const x of [7.09,6.14,5.16,3.2,2.2,1.22])m.box(x,1.24,Z,.05,2.48,.12,0xe3e4e1);m.box(4.17,.028,Z,1.95,.016,.14,0x8d8f90,M.metal);m.box(2.7,2.4,Z,1.0,.06,.1,0xe3e4e1)
  for(let i=0;i<10;i++)for(let j=0;j<3;j++)m.disc(3.75+i*.09,.026,-33.35-j*.09,.014,0x77756f,0,6)

  // 飲食区画。床は奥から売場まで同じ石目板。
  m.floor(1.2,7.1,-32.86,-8.35,.03,stone,M.tile);m.floor(3.9,11.12,-14.04,-5.4,.032,stone,M.tile)
  const centre=m.vertex(lobby.x,.032,lobby.z,0,1,0,stone,M.tile,1,lobby.x,lobby.z)
  curve.forEach(([x,z],i)=>{const u=lobby.x+(x-lobby.x)*.985,v=lobby.z+(z-lobby.z)*.985;m.vertex(u,.032,v,0,1,0,stone,M.tile,1,u,v);if(i)m.i.push(centre,centre+i,centre+1+i)})
  m.wall('x',7.05,-32.86,-14.1,3.05,0xe2e1dc,-1);m.wall('z',-14.05,7.05,11.15,3.05,0xe6e5e0,1)
  // 入口脇の丸い白壁と縦の暖色灯
  m.at(6.35,.03,-31.05,0,m=>m.lathe([[.86,0],[.86,2.7]],0xe5e1d6,0,40));m.at(6.35,.03,-31.05,0,m=>m.lathe([[.868,0],[.868,.1]],0x8b7b67,M.wood,40));m.box(5.545,1.4,-31.45,.03,2.6,.07,0xffbf45,M.lamp,1.35);m.box(6.35,2.76,-31.05,1.74,.06,1.74,0xdedbd2)
  // GAMARO の受渡し台。弧の天板、濃色の腰板、庇と内照文字。
  const bow=(r,y0,y1,k,kind)=>{const p=t=>[7.05-r*Math.sin(t),-27.9+r*1.28*Math.cos(t)];for(let i=0;i<18;i++){const a=p(i/18*pi),b=p((i+1)/18*pi);m.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],k,kind,1,[i*.2,y0,i*.2+.2,y0,i*.2+.2,y1,i*.2,y1]);m.tri([7.05,y1,-27.9],[a[0],y1,a[1]],[b[0],y1,b[1]],k,kind);m.tri([7.05,y0,-27.9],[b[0],y0,b[1]],[a[0],y0,a[1]],k,kind)}}
  bow(1.12,.03,.98,0x4b443e,M.wood);bow(1.22,.98,1.03,0x55504a,M.wood);bow(1.3,2.3,2.62,0x4d4a48,M.metal);bow(1.1,2.62,2.74,0x5b5856,M.metal)
  poster(sign,5.735,2.42,-27.9,1.7,.26,-pi/2,plates.gamaro,1.2);m.box(5.79,2.42,-27.9,.09,.3,1.76,0x14253f,M.metal);m.box(6.05,1.66,-26.62,.05,1.22,.05,0xffc667,M.lamp,1.2)
  m.box(6.75,1.9,-27.9,.05,.75,2.1,0xf3e8d0,M.lamp,.55);m.box(6.35,1.1,-27.35,.34,.13,.26,0x8d2a22);m.box(6.3,1.12,-28.5,.42,.16,.3,0x9ea0a0,M.metal)
  // 奥の受渡し口、返却口と厨房内
  for(const [z,l] of [[-22.6,4.2],[-17.6,2.7]]){m.box(6.62,.55,z,.8,1.03,l,0xe6e3da);m.box(6.6,1.085,z,.88,.045,l+.08,0xd9d4c8);m.box(6.24,.12,z,.05,.18,l,0x4b4b49);m.box(7.02,1.86,z,.05,1.2,l-.3,0x3c3f43,M.metal);m.box(6.98,2.52,z,.08,.12,l-.2,0xfff0cf,M.lamp,.8);const f=dice(Math.round(-z));for(let i=0;i<8;i++)m.box(6.75,1.16+.03*f(),z-l/2+.35+i*(l-.7)/7,.22,.1+.12*f(),.18,[0xc2c5c5,0xe9e8e3,0xa83431,0x7d8486][i%4],i%2?M.metal:0)}
  poster(sign,5.35,2.36,-24.55,.86,.35,pi,plates.drink);poster(sign,5.72,2.32,-18.95,.58,.232,pi,plates.back)
  for(const [x,z,w] of [[5.35,-24.54,.86],[5.72,-18.94,.58]]){m.box(x,2.34,z+.012,w,.34,.018,0xc8102a);for(const s of [-1,1])m.rod([x+s*w*.4,2.5,z+.01],[x+s*w*.4,3.02,z+.01],.005,0xd6d6d2,M.metal,{sides:4})}
  // 注文端末（入口右）
  m.box(3.0,1.12,-31.35,.92,2.1,.16,0x101114,M.metal);poster(sign,3.0,1.98,-31.434,.8,.15,pi,plates.order,.9);for(let i=0;i<48;i++)m.box(2.66+(i%6)*.136,.62+Math.floor(i/6)*.155,-31.436,.118,.135,.006,[0x2468b0,0x4b8fd0,0x8a3040,0x3aa0a8][(i*7+Math.floor(i/6))%4],M.lamp,.62)
  // 二人・四人掛けの卓。白い天板と木口、白脚、木の椅子。
  for(const [x,z] of tables){
    m.box(x,.755,z,1.12,.03,.7,0xf1f0ec);m.box(x,.73,z,1.13,.022,.71,0xb98f5c,M.wood);for(const s of [-1,1])for(const t of [-1,1])m.box(x+s*.5,.375,z+t*.3,.04,.69,.04,0xe8e8e4)
    for(const t of [-1,1])m.at(x+(t>0?.12:-.1),.03,z+t*.56,t>0?pi:0,m=>{const k=0x7a4a2c;m.box(0,.44,0,.42,.05,.4,0x2f3230,M.carpet);for(const s of [-1,1]){m.rod([s*.18,.0,.17],[s*.17,.44,.15],.017,k,M.wood,{sides:6});m.rod([s*.19,0,-.19],[s*.18,.8,-.2],.017,k,M.wood,{sides:6})}m.box(0,.75,-.2,.44,.11,.028,k,M.wood);m.box(0,.4,.16,.36,.04,.02,k,M.wood)})
  }
  // 白い鉄骨、ガラス屋根下の空調機とレール照明
  for(let i=0;i<9;i++){const z=-32.2+i*3.0;m.box(4.15,2.9,z,5.9,.28,.13,paint);if(z>-32.5&&z<-9)m.rod([1.52,.03,z],[1.52,2.85,z],.11,0xe6e6e3,0,{sides:16})}
  for(const x of [1.32,4.1,7.0])m.box(x,3.0,-20.6,.11,.16,24.4,paint)
  for(let i=0;i<4;i++)m.box(9.1,2.9,-13.2+i*2.6,4.1,.28,.13,paint);for(const x of [7.2,9.2,11.0])m.box(x,3.0,-9.4,.11,.16,9.2,paint)
  for(let i=1;i<16;i+=2){const [x,z]=curve[i];m.rod([lobby.x,2.96,lobby.z],[x,2.96,z],.055,paint,0,{sides:6})}
  for(const [x,z] of [[3.6,-27.4],[3.6,-16.6],[8.6,-9.6]]){m.box(x,2.74,z,.84,.26,.84,0xa5a9ab,M.metal);m.box(x,2.595,z,.96,.035,.96,0xe4e3dd);m.box(x,2.575,z,.52,.008,.52,0xc7c6c0,M.slat);for(let i=0;i<4;i++)m.box(x+(i<2?(i?.36:-.36):0),2.574,z+(i>1?(i>2?.36:-.36):0),i<2?.05:.56,.008,i<2?.56:.05,0x6d6f70);for(const s of [-1,1])m.rod([x+s*.36,2.86,z],[x+s*.36,3.05,z],.01,0x8f9293,M.metal,{sides:5})}
  const track=(x,z0,z1,n)=>{m.box(x,2.74,(z0+z1)/2,.035,.03,Math.abs(z1-z0),0xe8e8e5);for(let i=0;i<n;i++){const z=z0+(z1-z0)*(i+.5)/n;m.rod([x,2.72,z],[x,2.66,z],.012,0xe8e8e5,0,{sides:5});m.rod([x-.03,2.67,z],[x+.07,2.56,z+.05],.038,0xe8e8e5,0,{sides:10});m.boulder(x+.073,2.557,z+.052,.055,.055,.055,3,0xfff2da,{detail:1,rough:0,kind:M.lamp})}}
  track(4.9,-31.6,-9.6,16);track(2.7,-31.6,-9.6,10);track(9.9,-13.6,-5.6,7);track(8.0,-13.6,-4.2,7);track(6.1,-8.2,-4.4,3)

  // 売場：窓際の背の高い棚、弧に沿う棚、中央台、会計台
  for(let i=0;i<7;i++)shelf(m,10.79,-13.3+i*1.17,-pi/2,30+i)
  for(let i=0;i<6;i++){const t=.42+i*.41,x=lobby.x+(lobby.a-.42)*Math.cos(t),z=lobby.z+(lobby.b-.4)*Math.sin(t);shelf(m,x,z,Math.atan2(-Math.cos(t)*lobby.b,-Math.sin(t)*lobby.a),50+i,1.02)}
  display(m,8.05,-6.55,.12,1.9,.86,70);display(m,8.95,-12.1,pi/2,1.15,.62,81);display(m,7.62,-10.0,pi/2,1.7,.62,86);display(m,7.62,-12.0,pi/2,1.5,.62,93)
  m.box(7.22,.68,-10.9,.09,1.3,3.6,0xe9e8e3)
  m.at(5.35,.03,-8.75,.0,m=>{m.box(0,.46,0,1.6,.9,.74,0x45322a,M.wood);m.box(0,.93,0,1.7,.045,.82,0x513a2f,M.wood);for(const s of [-1,1]){m.box(s*.79,.46,.38,.02,.86,.015,0xb18a3e,M.metal)}m.box(.35,.99,-.05,.34,.02,.24,0xd9dadb,M.metal);m.box(.35,1.1,.08,.34,.22,.012,0x22262b,M.metal,1,0,.2);for(let i=0;i<3;i++)m.box(-.55+i*.15,1.04,.18,.13,.2,.16,i%2?0xe56a24:0x3b2a25);for(let i=0;i<6;i++){m.rod([-.02+(i%3)*.075,.95,.2+.08*Math.floor(i/3)],[-.02+(i%3)*.075,1.13,.2+.08*Math.floor(i/3)],.03,0xb7681e,0,{sides:9});m.rod([-.02+(i%3)*.075,1.13,.2+.08*Math.floor(i/3)],[-.02+(i%3)*.075,1.17,.2+.08*Math.floor(i/3)],.016,0xe7e6e0,0,{sides:8})}m.box(-.2,1.04,-.24,.22,.18,.2,0x26292d,M.metal)})
  m.box(3.99,1.5,-8.62,.09,2.42,2.04,0x101114,M.metal);poster(sign,4.042,1.5,-8.62,1.94,2.22,pi/2,plates.award,.88)
  stanchion(m,4.6,-7.45);stanchion(m,4.62,-5.55)
  // 奥壁の小物掛けと額
  for(let i=0;i<15;i++){const u=9.35+(i%5)*.29,v=1.32+Math.floor(i/5)*.31;m.box(u,v,-14.035,.21,.25,.025,[0x23262c,0xa52a33,0xe5e0d3,0x2b4d3c,0xb5273b][(i*3+Math.floor(i/5))%5]);m.box(u,v+.02,-14.02,.12,.1,.004,0xe8d9b4)}
  m.box(7.95,1.86,-14.03,.9,.6,.03,0x2a2420);m.box(7.95,1.86,-14.012,.8,.5,.006,0xe9e3d6);for(let i=0;i<12;i++)m.box(7.72+(i%4)*.155,1.72+Math.floor(i/4)*.14,-14.006,.15,.13,.004,[0x9a2f2c,0xd3b98c,0x6d7a55,0xb7553e,0xe2d5bb][(i*2+Math.floor(i/4))%5])
}
function stanchion(m,x,z){m.rod([x,.03,z],[x,.06,z],.155,0x18191b,M.metal,{sides:14});m.rod([x,.05,z],[x,.96,z],.027,0x1b1c1e,M.metal,{sides:8})}

// ガラスと方立。外殻の不透明な窓面を抜いた場所へ、同じ線に沿って戻す。
export function glazing(m,g){
  const paint=0xd3d5d2,pane=(a,b,y0,y1)=>g.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],0xd5e6e6)
  const post=(x,z,w=.055,d=.09)=>m.box(x,1.37,z,w,2.7,d,paint)
  const run=(a,b,n,first=true)=>{for(let i=0;i<n;i++){const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],u=p(i/n),v=p((i+1)/n);pane(u,v,.05,2.7);if(i||first)post(...u,Math.abs(b[0]-a[0])<.1?.09:.05,Math.abs(b[0]-a[0])<.1?.05:.09)};const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(const y of [.05,2.7])m.box((a[0]+b[0])/2,y,(a[1]+b[1])/2,l,.05,.08,paint,0,1,Math.atan2(-(b[1]-a[1]),b[0]-a[0]))}
  run([1.2,-32.8],[1.2,-8.35],24);run([1.2,-8.33],[3.87,-8.33],3);run([11.17,-14.05],[11.17,-5.4],9)
  for(let i=1;i<curve.length;i++)run(curve[i-1],curve[i],1)
  // 売場から正面左の軒下へ出る扉
  run([3.87,-8.33],[3.87,-7.25],1);run([3.87,-5.72],[3.87,-5.4],1,false);m.box(3.87,2.52,-6.48,.09,.1,1.6,paint);for(const z of [-7.25,-5.72])post(3.87,z,.1,.07)
  pane([3.8,-8.3],[3.8,-7.3],.06,2.42);m.box(3.87,.034,-6.48,.12,.012,1.5,0x8d8f90,M.metal)
  // 店先の引戸と、GAMARO の案内を貼った固定窓
  pane([3.22,-32.93],[2.22,-32.93],1.04,2.38);pane([3.2,-32.84],[2.24,-32.84],.05,2.4)
  // 正面入口、外へ開いた二枚
  pane([23.31,-14.06],[23.31,-13.0],.05,2.34);pane([25.4,-14.06],[25.4,-13.0],.05,2.34)
  // 屋根
  for(let i=0;i<8;i++)g.quad([1.25,3.09,-32.8+i*3.06],[7.05,3.09,-32.8+i*3.06],[7.05,3.09,-29.8+i*3.06],[1.25,3.09,-29.8+i*3.06],0xe9f0ee)
  for(let i=0;i<4;i++)g.quad([7.1,3.09,-14+i*2.17],[11.1,3.09,-14+i*2.17],[11.1,3.09,-11.88+i*2.17],[7.1,3.09,-11.88+i*2.17],0xe9f0ee)
  for(let i=1;i<curve.length;i++)g.tri([lobby.x,3.09,lobby.z],[curve[i-1][0],3.09,curve[i-1][1]],[curve[i][0],3.09,curve[i][1]],0xe9f0ee)
}
