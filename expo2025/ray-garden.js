// E12の屋上と屋外通路。3-57-0 で一枚になった手摺と歩行面を分離する。
// 高さは06OC95993B/C・95994B/Cの反射、屋上平面、会期の階段・軒下の写真による。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {rays,steps,section,hill,foot,tilt,approach,along,bank,rows,firstPiers,innerPiers} from './ray-garden-way.js'

import {rayShell,rayShellFar,ledgeSeats} from './ext-h-ray-shell.js'
export function removeEnvelope(g,under,local,info){
 if(g.index.count!==10035||under.index.count!==2124)return
 const cut=[[],[]]
 for(const [n,G] of [g,under].entries()){
  const ix=G.index.array,p=G.attributes.position
  for(let j=0;j<ix.length;j+=3){
   if(ix[j]===ix[j+1]||ix[j]===ix[j+2])continue
   const a=[0,1,2].map(k=>local(p,ix[j+k]))
   const v=a.map(q=>q[2]-tilt*q[0]),u=a.map(q=>q[0]),h=a.map(q=>q[1])
   const lo=Math.min(...v),hi=Math.max(...v),left=Math.min(...u),right=Math.max(...u),bottom=Math.min(...h),top=Math.max(...h)
   if(hi<9.312)continue
   // 地上階の舞台・テラス、前面ガラス、中央階段を避ける。
   const end=left< -24.45&&right< -24.4&&lo>22.26&&top>2.5
   const fore=lo>18.91&&top>2.6&&(bottom>1.98||hi>19.94)
   const mid=lo>14.03&&hi>14.95&&top>=8.81&&bottom>6.62
   const crown=lo>8.94&&hi>10.3&&top>11.68&&bottom>9.42
   const screen=lo>14.23&&top>=9.48&&bottom>8.04
   if(fore||end||mid||crown||screen)cut[n].push(j)
  }
 }
 if(!cut[0].length||!cut[1].length)return
 for(const [n,G]of [g,under].entries()){
  const ix=G.index.array
  for(const j of cut[n])ix[j+1]=ix[j+2]=ix[j]
  G.index.needsUpdate=true
 }
 info.rayGarden=cut.map(r=>r.length)
}

// 床・羽目板・軒先・鋼材を一つの不透明形状にまとめ、菱網のみ別の透過面にする。
function batch(parent,light,info,net=false){
 const points=[],indices=[],tint=[],uv=[]
 const pt=(q,c,x,y)=>{
  points.push(q[0],q[1],q[2]+tilt*q[0])
  tint.push((c>>16)&255,(c>>8)&255,c&255)
  uv.push(x,y)
 }
 function quad(a,b,c,d,col,k=0,y=0,s=0){
  const i=points.length/3
  pt(a,col,k,y);pt(b,col,net?s:k,y);pt(c,col,net?s:k,net?d[1]-a[1]+y:y);pt(d,col,k,net?d[1]-a[1]+y:y)
  indices.push(i,i+1,i+2)
  if(c!==d&&(c[0]!==d[0]||c[1]!==d[1]||c[2]!==d[2]))indices.push(i+2,i+3,i)
 }
 function finish(){
  if(!points.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(new Uint8Array(tint),3,true))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(points.length/3).fill(info.venue),1))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  const m=light.material(0,null,[1,1,1],true,true,57)
  m.side=T.DoubleSide
  const mark='if(any(isnan(result))'
  if(m.fragmentShader){
   if(net){
    m.transparent=true;m.depthWrite=false
    m.fragmentShader=m.fragmentShader.replace(mark,`
  vec2 weave75=vec2(U.x+U.y,U.x-U.y)/.046;
  vec2 size75=max(fwidth(weave75),vec2(.0001));
  vec2 wire75=abs(fract(weave75+.5)-.5);
  vec2 cover75=clamp((.031-wire75)/size75+.5,0.,1.);
  cover75=mix(cover75,vec2(.062),smoothstep(vec2(.09),vec2(.71),size75));
  float net75=min(.72,1.-(1.-cover75.x)*(1.-cover75.y));
  result=mix(result,vec3(.14,.17,.185)*(.81-.71*night),.42);
  `+mark).replace('haze(result,P),0.,16.),1.);','haze(result,P),0.,16.),net75);')
   }else m.fragmentShader=m.fragmentShader.replace(mark,`
  vec2 center75=P.xz-vec2(286.008,253.556);
  vec2 rp75=vec2(dot(center75,vec2(-.88448605,.46656664)),dot(center75,vec2(-.46656664,-.88448605)));
  rp75.y-=.06235*rp75.x;
  vec2 texel75=max(fwidth(rp75),vec2(.001));
  float illum75=max(night,after);
  if(U.x>.5&&U.x<1.5){
    float strip75=rp75.x*8.;
    float joint75=abs(fract(strip75+.5)-.5);
    float wood75=fract(sin(floor(strip75)*17.149)*43758.5);
    float detail75=(1.-smoothstep(.04,.067+texel75.x*4.,joint75))*(1.-smoothstep(.035,.158,texel75.x));
    float stria75=sin(102.*strip75+.8*sin(rp75.y*2.6+wood75*44.))*(1.-smoothstep(.001,.009,texel75.x));
    result=(result+vec3(.134,.067,.027)*(.75+.29*illum75))*(.93+.15*wood75-.38*detail75+.029*stria75);
  }else if(U.x>1.5&&U.x<2.5){
    float reveal75=abs(fract((rp75.x+.34)/2.166+.5)-.5)*2.166;
    float joint75=(1.-smoothstep(.002,.004+texel75.x*.63,reveal75))*(1.-smoothstep(.012,.063,texel75.x));
    result=(result+.037*(1.-illum75))*(1.-joint75*.385);
    // 白い縁と灰色の壁。731-0と807-1のどちらでも、日陰の面が空と床の照り返しで明るい。
    result+=base*vec3(.30,.31,.33)*(1.-.85*direct)*(1.-illum75);
    result+=vec3(.063,.051,.036)*illum75;
  }else if(U.x>2.5&&U.x<3.5){
    float val75=.5+.5*abs(n.y);
    vec3 glint75=atmosphere(reflect(-view,n));
    result=mix(result,glint75*(.33-.21*illum75),.15)+(.023-.018*illum75)*val75;
  }else if(U.x>3.5&&U.x<4.5){
    result=mix(result,vec3(1.96,1.38,.795),.09+.90*illum75);
  }else if(U.x>4.5&&U.x<5.5){
    float step75=abs(fract((rp75.x+.343)/6.515+.5)-.5)*6.515;
    float joint75=(1.-smoothstep(.002,.004+texel75.x*.56,step75))*(1.-smoothstep(.018,.11,texel75.x));
    result*=1.-joint75*.25;
    float cast75=exp(-.51*pow(abs(mod(rp75.x+1.3,5.95)-2.975),2.)-2.3*abs(U.y));
    result+=vec3(.157,.11,.072)*illum75*(.22+cast75);
  }else if(U.x>5.5&&U.x<6.5){
    result+=base*vec3(.23,.131,.044)*illum75;
  }else if(U.x>6.5&&U.x<7.5){
    result+=base*vec3(.18,.13,.067)*illum75;
  }
  `+mark)
  }
  const mesh=new T.Mesh(g,m)
  mesh.name=net?'レイガーデン 手摺の菱形金網':'レイガーデン 屋上の道・二組の折返しと階段'
  attachDetail(parent,mesh)
 }
 return {quad,finish}
}

const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const add=(a,v)=>[a[0]+v[0],a[1]+v[1],a[2]+v[2]]
const raised=(q,h)=>[q[0],q[1]+h,q[2]]
const silver=0xa0adb4,shadow=0x52616e,pale=0xe4e4df,ink=0x505662,walk=0xaeaba5,wood=0xaf754b
export function rayGarden(parent,light,info){
 if(!info.rayGarden)return
 const solid=batch(parent,light,info),mesh=batch(parent,light,info,true),{quad}=solid
 let state=5741
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)>>>8)/16777216
 function beam(a,b,width,depth,col,k=0,cap=false){
  const x=b[0]-a[0],z=b[2]-a[2],r=Math.hypot(x,z)
  if(r<1e-6){
   const [X,Y,Z]=a
   const q=[[X-width*.5,Y,Z-depth*.5],[X+width*.5,Y,Z-depth*.5],[X+width*.5,Y,Z+depth*.5],[X-width*.5,Y,Z+depth*.5]]
   const Q=q.map(p=>raised(p,b[1]-a[1]))
   for(let j=0;j<4;j++)quad(q[j],Q[j],Q[(j+1)%4],q[(j+1)%4],col,k)
   if(cap)quad(Q[0],Q[3],Q[2],Q[1],col,k)
   return
  }
  const s=[-z*width/(2*r),0,x*width/(2*r)],t=[-s[0],0,-s[2]]
  const q=[add(a,s),add(b,s),add(b,t),add(a,t)].map(p=>raised(p,depth*.5))
  const Q=q.map(p=>raised(p,-depth))
  quad(q[0],q[1],q[2],q[3],col,k)
  quad(Q[0],Q[3],Q[2],Q[1],col,k)
  for(let j=0;j<4;j+=cap?1:2)quad(q[j],Q[j],Q[(j+1)%4],q[(j+1)%4],col,k)
 }
 function rod(u,z,y,Y,r,color=silver,k=3,n=9){
  let prev=[u+r,y,z]
  for(let j=1;j<=n;j++){
   const t=j*2*Math.PI/n,p=[u+r*Math.cos(t),y,z+r*Math.sin(t)]
   quad(prev,raised(prev,Y-y),raised(p,Y-y),p,color,k)
   prev=p
  }
 }

 // 梁の下面を板張りとし、外周では白い縁と水切りの下端を立ち上げる。
 const y=(n,u)=>section(rays[n],u)
 function slab(a,b,c,d,th=.472,tone=walk,code=5){
  const q=[a,b,c,d],p=q.map(t=>raised(t,-th))
  quad(a,d,c,b,tone,code)
  quad(...p,wood,1)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   quad(q[i],q[j],p[j],p[i],pale,2)
  }
 }
 const val=(x,f)=>typeof f==='number'?f:f(x)
 function xs(start,end,line=[]){
  return [start,...line.map(p=>p[0]).filter(x=>x>start+.001&&x<end-.001),end]
 }
 function deck(n,a,b,v,V,th=.472){
  const knots=xs(a,b,rays[n])
  for(let j=1;j<knots.length;j++){
   const u=knots[j-1],U=knots[j],l=y(n,u),r=y(n,U)
   slab([u,l,val(u,v)],[U,r,val(U,v)],[U,r,val(U,V)],[u,l,val(u,V)],th)
  }
 }
 function rim(a,b,d=.155){
  const l=raised(a,(d-.583)*.5),r=raised(b,(d-.583)*.5)
  beam(l,r,.068,d+.583,pale,2,true)
  beam(raised(a,d+.003),raised(b,d+.003),.086,.021,0xbec1bf,3)
  beam(raised(a,-.601),raised(b,-.601),.052,.027,shadow)
 }
 function bar(a,b,t=.815,color=silver){beam(raised(a,t),raised(b,t),.043,.04,color,3,true)}
 function railing(a,b,h=1.165,secondary=true,wire=true){
  const len=Math.hypot(b[0]-a[0],b[2]-a[2])
  if(len<.03)return
  const n=Math.max(1,Math.round(len/1.533))
  // 落下防止の金網と鋼製の笠木。歩行側に一段低い握り棒。
  if(wire){
   mesh.quad(raised(a,.069),raised(b,.069),raised(b,h-.023),raised(a,h-.023),0x717b83,0,0,len)
   beam(raised(a,.078),raised(b,.078),.029,.028,shadow,3)
  }
  beam(raised(a,h),raised(b,h),.053,.046,silver,3,true)
  if(secondary)bar(a,b,Math.min(h-.23,.806),0x969fa2)
  for(let j=0;j<=n;j++){
   const q=lerp(a,b,j/n)
   beam(raised(q,-.026),raised(q,h),.039,.048,0x819098,3)
   beam(q,raised(q,.042),.101,.102,shadow,3,true)
  }
 }
 function fence(n,start,end,v,method=railing){
  const knots=xs(start,end,rays[n])
  for(let j=1;j<knots.length;j++){
   const a=knots[j-1],b=knots[j]
   method([a,y(n,a),v],[b,y(n,b),v])
  }
 }
 function patch(n,a,b,v,V){
  const l=y(n,a),r=y(n,b)
  slab([a,l,v],[b,r,v],[b,r,V],[a,l,V])
 }
 // 1。盛土から南西へ斜めに上がり、二列目の大きな折返しに入る。
 deck(0,-33.74,24.31,24.47,27.485)
 slab([24.31,5.283,24.47],[28.07,5.283,24.47],[25.03,5.283,27.485],[24.31,5.283,27.485])
 fence(0,-26.52,24.31,26.837)
 fence(0,-33.47,24.31,24.76)
 fence(0,-25.4,24.31,27.485,rim)
 fence(0,-25.4,24.31,24.493,rim)
 const q1=[24.31,5.283,26.837],q2=[24.77,5.283,26.837],q3=[27.21,5.283,24.334]
 railing(q1,q2);railing(q2,q3)
 rim([24.31,5.283,27.485],[25.03,5.283,27.485]);rim([25.03,5.283,27.485],[28.07,5.283,24.47])
 // 2。押縁で分離された復路の最初の上りは約1/20。
 deck(1,-36.34,31.31,21.86,24.47)
 deck(1,-36.34,31.31,19.59,21.86,.465)
 slab([31.31,y(1,31.31),19.59],[37.55,5.082,19.59],[31.48,y(1,31.48),24.47],[31.31,y(1,31.31),24.47])
 deck(2,-34.21,-11.45,19.59,21.855,.438)
 fence(1,-36.23,24.345,24.332)
 fence(1,27.21,31.325,24.332)
 fence(1,-34.21,11.68,21.868)
 fence(1,13.91,34.18,21.866)
 fence(1,-36.34,-24.69,24.483,rim)
 fence(1,27.99,31.48,24.483,rim)
 fence(1,13.87,36.82,19.882)
 fence(2,-34.21,-13.16,19.881)
 fence(2,-34.21,-11.45,21.841)
 fence(2,-34.21,-13.17,19.589,rim)
 const end2=[-36.23,7.353,19.88]
 railing([-36.23,7.353,24.332],end2);railing(end2,[-34.21,7.353,19.88])
 railing([-11.5,y(2,-11.5),21.84],[-11.5,y(2,-11.5),19.38])
 rim([-36.34,7.353,24.49],[-36.34,7.353,19.59])
 rim([31.48,y(1,31.48),24.47],[37.55,5.082,19.59])
 railing([31.325,y(1,31.31),24.332],[36.82,5.11,19.882])
 // 3。劇場上の平場は傾斜開始点の外。上の折返しも屋内から見えるので下面を張る。
 deck(3,-40.38,46.38,17.042,19.59)
 deck(3,-40.38,46.38,14.68,17.042,.466)
 deck(4,-13.17,25.65,14.69,17.037,.451)
 slab([46.38,y(3,46.38),14.68],[51.62,12.207,14.68],[46.38,y(3,46.38),19.59],[46.38,y(3,46.38),19.59])
 fence(3,-40.38,-13.17,19.596,rim)
 for(const [a,b]of [[-11.55,-1.54],[.252,46.38]])fence(3,a,b,19.614,rim)
 for(const [a,b] of [[-11.55,-1.54],[.252,46.09]])fence(3,a,b,19.374)
 fence(3,-13.11,25.6,17.05);fence(4,-13.11,25.61,17.033)
 fence(3,27.59,38.075,17.056);fence(3,40.05,48.55,17.056)
 fence(4,-11.55,25.63,14.887)
 fence(4,-11.5,25.61,14.666,rim)
 fence(3,40.12,51.0,14.888)
 railing([46.1,y(3,46.1),19.37],[50.98,12.16,14.887])
 rim([46.38,y(3,46.38),19.586],[51.62,12.207,14.68])
 railing([-13.112,8.43,19.88],[-13.112,8.43,17.05])
 // 4。南側の屋上に出る。先端の斜辺は海側と大屋根側で開きが異なる。
 deck(5,-13.58,47.34,9.622,14.681,.545)
 slab([47.34,y(5,47.34),9.622],[47.92,y(5,47.92),9.622],[53.43,17.746,14.681],[47.34,y(5,47.34),14.681],.545)
 fence(5,-13.2,47.55,9.911)
 fence(5,-11.53,24.38,14.267)
 fence(5,26.39,51.154,14.267)
 railing([47.533,y(5,47.533),9.911],[51.154,y(5,51.154),14.267])
 railing([-13.202,12.806,9.91],[-13.202,12.806,14.24])
 railing([-13.102,12.806,17.036],[-13.202,12.806,14.24])
 railing([-11.54,y(5,-11.54),14.27],[-11.54,y(4,-11.54),14.89])
 patch(5,-13.18,-11.45,14.681,14.69)
 fence(5,-13.58,47.92,9.628,rim)
 fence(5,-11.5,24.38,14.68,rim);fence(5,26.39,53.43,14.68,rim)
 rim([47.92,y(5,47.92),9.622],[53.43,17.746,14.681])
 // 直階段を経由する分岐。測量の踏面の段差と踊場を別に採った。
 for(const [j,s] of steps.entries()){
  const low=s[9],high=s[10]
  const land=(x,X,h,V=low,T=high)=>{
   slab([x,h,V],[X,h,V],[X,h,T],[x,h,T],.25)
   if(V===low)railing([x,h,V],[X,h,V])
   if(T===high)railing([x,h,T],[X,h,T])
  }
  const higher=s[0]-(j===0?1.9:2.06)
  const lower=s[3]+(j===0?2.15:1.96)
  land(higher,s[0],s[4],j===0?19.59:14.681,high)
  railing([higher,s[4],j===0?19.374:14.267],[higher,s[4],high])
  railing([s[0],s[4],j===0?19.374:14.267],[s[0],s[4],low])
  land(s[1],s[2],s[5])
  railing([lower,s[6],low],[lower,s[6],high])
  for(const [a,b,H,h,n] of [[s[0],s[1],s[4],s[5],s[7]],[s[2],s[3],s[5],s[6],s[8]]]){
   const dx=(b-a)/n,dh=(H-h)/n
   for(let i=0;i<n;i++){
    const l=a+i*dx,r=l+dx,Y=H-(i+1)*dh
    quad([l,Y,low],[l,Y,high],[r,Y,high],[r,Y,low],0xcbb397,5)
    quad([l,Y,low],[l,Y+dh,low],[l,Y+dh,high],[l,Y,high],0x919699,2)
    beam([l+.007,Y+dh,low],[l+.007,Y+dh,high],.037,.009,0x675a4d)
    for(const v of [low,high])quad([l,Y,v],[r,Y,v],[r,Y-.26,v],[l,Y-.26-dh,v],pale,2)
    for(const v of [low+.055,high-.055])beam([l+.04,Y+.008,v],[r-.03,Y+.008,v],.018,.012,0xffe6c1,4)
   }
   for(const v of [low,high]){
    beam([a,H-.155,v],[b,h-.155,v],.077,.32,pale,2)
    railing([a,H,v],[b,h,v])
   }
   quad([a,H-.26,low],[b,h-.26,low],[b,h-.26,high],[a,H-.26,high],0x525558)
  }
 }

 // 細い植樹桝。斜路に沿って高さを合わせ、葉先の向き・束の開きを振り分ける。
 const greens=[0x738743,0x8e9947,0x536a2c,0x718a43,0x687b36,0x8e9b51,0x96a745,0x4e6b3a,0xb7a654]
 function grass(u,z,H,t,broad=false){
  const n=broad?5:6,base=rand()*6.2832
  for(let j=0;j<n;j++){
   const a=base+j*2.4,K=t*(.4+rand()*.57),q=(.24+rand()*.48)*t
   const s=Math.sin(a),c=Math.cos(a),r=(broad?.056:.023)*(.54+rand()*.63)
   const x=u+c*.029,Z=z+s*.029, tip=[x+q*c-.12*K,H+K,Z+q*s]
   const m=[x+.36*q*c,H+K*.68,Z+.36*q*s]
   const color=greens[Math.floor(rand()*greens.length)]
   const p=[s*r,0,-c*r],l=[-s*r,0,c*r]
   if(broad||j%3===1){
    quad(add([x,H,Z],p),add([x,H,Z],l),add(m,l),add(m,p),color,6)
    quad(add(m,p),add(m,l),tip,tip,color,6)
   }else quad(add([x,H,Z],p),add([x,H,Z],l),tip,tip,color,6)
  }
 }
 function post(x,z,Y,h=.373){
  const a=[x,Y,z]
  beam(a,raised(a,.035),.151,.135,0x3d4141,3,true)
  rod(x,z,Y+.035,Y+h,.036,ink,3,6)
  rod(x,z,Y+h-.08,Y+h+.041,.047,0xffedc1,4,7)
  beam(raised(a,h+.036),raised(a,h+.064),.095,.095,ink,3,true)
 }
 function strip(n,a,b,v,V,height,lamps=false){
  const width=V-v,c=(v+V)*.5
  const knots=xs(a,b,rays[n])
  for(let j=1;j<knots.length;j++){
   const l=knots[j-1],r=knots[j],h=y(n,l),H=y(n,r)
   beam([l,h+.062,c],[r,H+.062,c],width,.136,0x645139,0,true)
   for(const t of [v,V])beam([l,h+.095,t],[r,H+.095,t],.021,.165,0x7b8787,3,true)
  }
  const m=Math.max(1,Math.floor((b-a)*Math.max(3.8,11.4*width)*(light.mobile?1:3.3)))
  for(let j=0;j<m;j++){
   const u=a+(b-a)*(j+.83*rand())/m,z=c+(rand()-.5)*width*.79
   const wave=.7+.165*Math.sin(u*1.52+c*5.54)+.17*Math.cos(.344*u+.6*c)
   grass(u,z,y(n,u)+.122,1.2*height*wave*(.72+.63*rand()),rand()<.4)
  }
  if(lamps)for(let u=a+1.14;u<b-.36;u+=5.93)post(u,c,y(n,u)+.12)
 }
 strip(0,-25.56,24.883,26.895,27.437,.49,true)
 strip(1,-36.165,24.286,24.388,24.81,.405,true)
 strip(1,27.92,30.9,24.388,24.81,.405)
 strip(2,-34.09,-13.235,19.641,19.822,.42,true)
 strip(3,-11.43,-1.62,19.429,19.756,.505)
 strip(3,.434,46.197,19.429,19.756,.495,true)
 strip(4,-11.446,25.599,14.714,14.838,.386,true)
 strip(5,-11.48,24.342,14.332,14.619,.391,true)
 strip(5,26.46,51.052,14.332,14.619,.382,true)
 strip(5,-13.07,47.5,9.686,9.859,.48,true)
 for(const [n,a,b,v,V] of [[0,-20,21,24.815,26.794],[1,-33.3,23.87,21.93,24.27],[3,-12,42,17.115,19.32],[5,-10,44,9.992,14.203]]){
  for(let u=a+.21;u<b;u+=11.36){
   const H=y(n,u)+.003
   quad([u-.11,y(n,u-.11)+.004,v],[u-.11,y(n,u-.11)+.004,V],[u+.11,y(n,u+.11)+.004,V],[u+.11,y(n,u+.11)+.004,v],0x9d9a95)
   for(const z of [v+.103,V-.103])beam([u-.05,H,z],[u+.05,H,z],.103,.006,0x8c8172,3)
  }
 }

// 土手と地上からの入口。斜路は路面と平行な二本の手摺、階段は左右に七段の手摺。
 const trace=(line,j,side)=>{
  const p=line[j],left=line[Math.max(0,j-1)],right=line[Math.min(j+1,line.length-1)]
  const bearing=(l,r)=>{const u=r[0]-l[0],v=r[1]-l[1],k=Math.hypot(u,v)||1;return [v/k,-u/k]}
  const l=bearing(j?left:p,j?p:right),r=bearing(j===line.length-1?left:p,j===line.length-1?p:right)
  const k=side/Math.max(.868,1+l[0]*r[0]+l[1]*r[1])
  return [p[0]+(l[0]+r[0])*k,p[2],p[1]+(l[1]+r[1])*k]
 }
 function shoulder(a,b,w=.054){
  beam(a,b,.107,.117,0xb9b79e,0,true)
  beam(raised(a,.837),raised(b,.837),w,w,silver,3,true)
  let length=Math.hypot(b[2]-a[2],b[0]-a[0])
  const n=Math.max(1,Math.ceil(length/1.86))
  for(let j=0;j<=n;j++){
   const q=lerp(a,b,j/n)
   rod(q[0],q[2],q[1],q[1]+.845,.021,0x838d90,3,6)
  }
 }
 for(const route of [approach,hill]){
  const L=route.length,up=route===hill
  for(let j=1;j<L;j++){
   const a=trace(route,j-1,-.982),b=trace(route,j,-.982),c=trace(route,j,.982),d=trace(route,j-1,.982)
   // 第一斜路にかかる部分は舗装を下で止め、交差部の二重面を避ける。
   slab(a,b,c,d,.196,0xafaca6,5)
   if(up){
    if(j>1&&j<L-2)shoulder(d,c)
    if(j===L-2)shoulder(d,lerp(d,c,.19))
    if(j>2&&j<L-2)shoulder(a,b)
    if(j===L-2)shoulder(a,lerp(a,b,.19))
   }else{
    if(j<L-1)shoulder(d,c)
    if(j<L-2&&j!==10)shoulder(a,b)
   }
   if(j%2===0)beam(raised(a,.003),raised(d,.003),.026,.004,0x978875)
  }
 }
 {
  const [x,z,X,Z,n,h]=foot,w=Math.hypot(X-x,Z-z)
  const p=(i,Y,s)=>[x+(X-x)*i/n+(Z-z)*s/w,Y,z+(Z-z)*i/n+(x-X)*s/w]
  slab(p(-1.76,.008,-.973),p(0,.008,-.973),p(0,.008,.973),p(-1.76,.008,.973),.083,0xaca9a3)
  for(let i=0;i<n;i++){
   const Y=(i+1)*h/n
   slab(p(i,Y,-.968),p(i+1,Y,-.968),p(i+1,Y,.968),p(i,Y,.968),.197,0xaca9a3)
   beam(p(i,Y+.005,-.95),p(i,Y+.005,.95),.039,.011,0x665b49)
  }
  for(const s of [-.96,.96])shoulder(p(0,.08,s),p(n,h+.04,s))
 }
 // 低い植込みを測量の外縁と路肩まで張り、実際に通る場所には葉を突き出さない。
 const ends=(u,k)=>section(bank.map(t=>[t[0],t[k]]),u)
 function surface(u,v,l,r){
  let dist=100,yH=0
  const sample=(a,b)=>{
   const [t]=along(u,v,a[0],a[1],b[0],b[1]),q=lerp(a,b,Math.min(1,Math.max(0,t)))
   const e=Math.hypot(u-q[0],v-q[1])
   if(e>=dist)return
   dist=e;yH=q[2]
  }
  for(const run of [approach,hill])for(let i=1;i<run.length;i++)sample(run[i-1],run[i])
  sample([foot[0],foot[1],0],[foot[2],foot[3],foot[5]])
  if(u< -8.78)sample([-32.94,25.932,2.316],[-11.29,25.932,1.45])
  if(u< -25.43)sample([-33.58,25.618,2.316],[-25.44,25.618,2.316])
  const rise=Math.max(0,dist-1)
  const fade=Math.min(1,Math.min(v-l,r-v)/Math.max(.53,rise+1.09))
  const e=(Math.sin(u*3.57+v)+Math.cos(v*4.47-u))*.022
  const h=dist<1.06?yH-.105:Math.max(.0,yH-.019+e-Math.max(0,rise*.189-.058))*Math.max(0,fade)-.054
  return [h,dist]
 }
 const nU=121,nV=38
 let prev
 for(let i=0;i<=nU;i++){
  const u=-38+50.06*i/nU,l=ends(u,1),r=ends(u,2)
  const line=[]
  for(let j=0;j<=nV;j++){
   const v=l+(r-l)*j/nV,[H,d]=surface(u,v,l,r)
   const q=[u,H,v]
   line.push(q)
   if(i&&j){
    const a=prev[j-1],b=prev[j],c=line[j-1]
    const tone=d<1.34?0x635939:rand()<.75?0x586129:0x68633a
    quad(a,b,q,c,tone,0)
    if(d>1.205&&d<6.55&&H>-.036&&rand()>.225&&!(u< -9.92&&v<27.45)){
     const h=.18+.31*rand()+.102*Math.sin(1.34*u+.347*v)
     grass(u,v,H-.029,h,rand()<.58)
    }
   }
  }
  prev=line
 }

// 客席背後の段状の腰掛け。中央で少しふくらみ東端で巻き込む五段を、独立した弦に分割。
 function benchPoint(j,k,h){
  const [u,v]=rows[j],a=rows[Math.max(j-1,0)],b=rows[Math.min(j+1,rows.length-1)]
  const x=b[0]-a[0],z=b[1]-a[1],d=k*.606/Math.hypot(x,z)
  return [u-z*d,h,v+x*d]
 }
 for(let j=1;j<rows.length;j++){
  const old=j-1
  for(let i=0;i<5;i++){
   const H=(i+1)*.458
   const a=benchPoint(old,i,H),b=benchPoint(j,i,H),c=benchPoint(j,i+1,H),d=benchPoint(old,i+1,H)
   const tone=i%2?0xb79675:0xc4a17a
   quad(a,d,c,b,tone,7)
   quad(a,b,raised(b,-.479),raised(a,-.479),0x977962,7)
   beam(raised(a,-.013),raised(b,-.013),.035,.048,0xb8a286,7)
   if(j===1)quad(a,raised(a,-H),raised(d,-H),d,0x604f40)
   if(j===rows.length-1)quad(b,c,raised(c,-H),raised(b,-H),0x604f40)
   if(i===4){
    quad(d,raised(d,-H),raised(c,-H),c,0x907151,7)
    quad(d,[d[0],H,Math.max(d[2],25.42)],[c[0],H,Math.max(c[2],25.42)],c,0x736442)
   }
   if(j>4&&j<20&&i<4){
    for(let k=0;k<3;k++){
     const q=lerp(a,d,(k+1)*.25),p=lerp(b,c,(k+1)*.25)
     beam(raised(q,.001),raised(p,.001),.011,.003,0x735b43)
    }
   }
  }
 }

// 大梁の足元を見上げたときの白い化粧梁と木の天井、支持柱と天井内の細い黒い目地。
 function strut(n,x,v,V,d=.472){
  const h=y(n,x)-d
  beam([x,h-.075,v],[x,h-.075,V],.145,.164,0xe1dacf,2,true)
  beam([x-.114,h-.013,v],[x-.114,h-.013,V],.03,.035,0x665649)
 }
 for(let j=0;j<39;j++){
  const x=5.61+2.166*(j-14)
  if(x>=-25.4&&x<27.26)strut(0,x,24.5,Math.min(27.456,52.47-x))
  if(x>=-36.17&&x<36.79)strut(1,x,19.62,Math.min(24.45,19.56+(37.55-x)*.805))
  if(x<46.37)strut(3,x,14.706,19.58)
  if(x>=-13.17&&x<47.54)strut(5,x,9.628,14.676,.545)
 }
 for(const [u,v] of firstPiers){
  const h=y(1,u)-.468
  rod(u,v,.01,h,.174,0xced0ca,2,14)
  rod(u,v,h-.315,h,.218,0xc2bfb5,3,14)
  rod(u,v,.01,.14,.206,shadow,3,12)
  if(u> -25.48&&u<24){
   const q=y(0,u)-.472
   rod(u,v,q-.285,q,.225,0xc9c2b3,2,12)
   beam([u,q-.206,v-.014],[u,q-.044,26.857],.204,.138,0xd4d0ca,2,true)
  }
 }
 for(const [u,v,h] of innerPiers){
  const top=y(3,u)-.476
  rod(u,v,h,top,.171,0xd4d2c7,2,14)
  rod(u,v,top-.287,top,.211,0xc6c6c0,2,14)
  if(u> -36.21&&u<36.24){
   const m=y(1,u)-.475
   rod(u,v,m-.26,m,.2,0xb5aca0,2,14)
   for(const s of [-1,1])beam([u,m-1.093,v],[u+s*.561,m-.057,v+.36],.096,.128,0xceccc8,2,true)
  }
 }
 for(const [u,v] of [[-12.29,14.831],[-8.375,14.747],[-3.91,14.698],[2.1,14.549],[6.04,14.531],[9.43,14.587],[12.549,14.592],[16.885,14.68],[21.617,14.715],[25.4,14.704],[31.695,14.62],[36.784,14.75],[45.072,14.745]]){
  const low=y(3,u)-.205,high=y(5,u)-.518
  rod(u,v,low,high,.151,0xcecec4,2,14)
  rod(u,v,high-.293,high,.18,0xbebfb6,2,14)
 }
 // 西端の劇場上方へ回り込む屋根。南の吹抜けと干渉する海側の屋根は原位置を保持。
 const west=x=>12.806+(x+13.58)*.074
 slab([-39.29,west(-39.29),9.62],[-13.58,west(-13.58),9.62],[-13.58,west(-13.58),14.68],[-40.92,west(-40.92),14.68],.55,0xaeaba5)
 for(const v of [9.665,14.653]){
  const x=v<10?-39.27:-40.84
  rim([x,west(x),v],[-13.56,west(-13.56),v])
  for(let j=0;j<114;j++){
   const u=x+rand()*(-13.56-x)
   grass(u,v<10?v+.15+rand()*.236:v-.14-rand()*.32,west(u)+.023,.26+.275*rand())
  }
 }
 rim([-39.29,west(-39.29),9.62],[-40.92,west(-40.92),14.68])
 rayShell({quad,beam,grass,y,mobile:light.mobile})
 solid.finish();mesh.finish()
}

import {loungeSteps,loungePoint,width75} from './ray-steps.js'

// 075。地上60cmの底板と、斜路を地面まで引き延ばした遠景だけを置換する。
// 区画の既存2メッシュを使う。取消時も退場時も world の lo/hi 切替だけで足りる。
export function rayDistant(lo){
 const floor=lo.find(o=>o.userData.group===57&&o.userData.label==='')
 const shell=lo.find(o=>o.userData.group===57&&o.userData.label==='2-2-0')
 const base=floor?.geometry,g=shell?.geometry
 if(base?.index?.count!==141||g?.index?.count!==1569||
    base.attributes.position.count!==49||g.attributes.position.count!==713)return
 const A=.88448605,B=.46656664,p=g.attributes.position,ix=g.index.array
 // 海側の既存の面とUVは保持。正面側の庇・階段・斜路は一枚の板に戻さない。
 const keep=[],v=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)-286.008,z=p.getZ(i)-253.556
  v.push(-B*x-A*z-tilt*(-A*x+B*z))
 }
 for(let i=0;i<ix.length;i+=3){
  const a=ix[i],b=ix[i+1],c=ix[i+2]
  const rear=Math.max(v[a],v[b],v[c])<10.14
  const crest=Math.min(v[a],v[b],v[c])>=9.6&&Math.min(p.getY(a),p.getY(b),p.getY(c))>=13.1
  if(rear&&!crest)keep.push(a,b,c)
 }
 // 頂点や並びが変わったら、片方だけを落とさず元の一組を残す。
 if(keep.length!==144*3||v[ix[360*3]]<27||v[ix[362*3]]<27)return
 const pos=[],colors=[],indices=[]
 const white=0xe4e4df,metal=silver,stone=walk,timber=wood,shade=shadow
 // [u,v,高さ] は ray-garden-way の歩行座標。
 function quad(a,b,c,d,col){
  const i=pos.length/3
  for(const [u,v,h] of [a,b,c,d]){
   const w=v+u*tilt
   pos.push(286.008-A*u-B*w,h,253.556+B*u-A*w)
   colors.push(col>>16,col>>8&255,col&255)
  }
  indices.push(i,i+1,i+2)
  if(c!==d)indices.push(i+2,i+3,i)
 }
 const lift=([u,v,h],y)=>[u,v,h+y]
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
 function band(a,b,bottom,top,color){
  quad(lift(a,bottom),lift(b,bottom),lift(b,top),lift(a,top),color)
 }
 function pier(u,v,h,H,r=.174,n=8,col=0xced0ca){
  const q=i=>[u+r*Math.cos(i*2*Math.PI/n),v+r*Math.sin(i*2*Math.PI/n),h]
  for(let i=0;i<n;i++)band(q(i),q(i+1),0,H-h,col)
 }
 function rail(a,b,h=1.165,spacing=1.533,tone=metal){
  band(a,b,h-.034,h+.022,tone)
  const count=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/spacing))
  for(let i=0;i<count;i++){
   const q=mix(a,b,i/count)
   band([q[0]-.021,q[1]-.012,q[2]],[q[0]+.021,q[1]+.012,q[2]],0,h-.034,tone)
  }
 }
 function slab(a,b,c,d,th=.472,col=stone,join=0){
  quad(a,b,c,d,col)
  const C=lift(c,-th)
  quad(lift(a,-th),lift(b,-th),C,c===d?C:lift(d,-th),timber)
  if(!(join&1))band(a,b,-th,0,white)
  if(c!==d&&!(join&2))band(d,c,-th,0,white)
 }
 const y=(n,u)=>section(rays[n],u)
 function span(n,start,end,inside,outside,th=.472,join=0){
  const line=rays[n],cuts=[start,...line.map(q=>q[0]).filter(u=>u>start&&u<end),end]
  for(let i=1;i<cuts.length;i++){
   const l=cuts[i-1],r=cuts[i],a=y(n,l),b=y(n,r)
   slab([l,inside,a],[r,inside,b],[r,outside,b],[l,outside,a],th,stone,join)
  }
 }
 function fence(n,a,b,v,edge=false){
  let start=[a,v,y(n,a)]
  for(const [x,h] of [...rays[n],[b,y(n,b)]]){
   if(x<=a||x>b||x===start[0])continue
   const next=[x,v,h]
   if(edge){
    band(start,next,-.583,.155,white)
    band(start,next,-.614,-.583,shade)
   }else rail(start,next)
   start=next
  }
 }
 // 屋上の往復路。転回部は通路の奥まで延ばし、横断する所では柵を切る。
 span(0,-33.74,24.31,24.47,27.485)
 slab([24.31,24.47,5.283],[28.07,24.47,5.283],[25.03,27.485,5.283],[24.31,27.485,5.283])
 // 下段の終わりは勾配の違う斜路が段鼻に重なる。階段幅だけ踏み面を優先する。
 // join=1 は内側、2 は外側を隣の床と接続し、小口を二重に張らない。
 function returnPath(n,left,right,inside,outside,s,depth){
  const a=s[3],b=a+depth,H=s[6]
  span(n,left,s[0],inside,outside,.472,2)
  span(n,b,right,inside,outside,.472,2)
  // 斜路の上に階段がある範囲は、下端の一段を除いて軒裏を続ける。
  const last=a-(a-s[2])/s[8]
  const start=s[0],h=y(n,start)
  slab([start,inside,h],[last,inside,H-.225],[last,outside,H-.225],[start,outside,h])
  slab([a,inside,H],[b,inside,H],[b,outside,H],[a,outside,H])
 }
 span(1,-36.34,31.31,21.86,24.47,.472,1)
 returnPath(1,-36.34,31.31,19.59,21.86,steps[0],2.15)
 slab([31.31,19.59,y(1,31.31)],[37.55,19.59,5.082],[31.48,24.47,5.082],[31.31,24.47,y(1,31.31)])
 // 次の折返しの横断部分は歩行高さが切り替わる位置まで上側の床を延ばす。
 span(2,-34.21,-13.17,19.59,21.855,.438)
 span(2,-13.17,-11.45,20.09,21.855,.438,1)
 span(3,-13.17,-11.45,19.59,20.005,.438,3)
 // この幅は往路と復路のどちらの高さも通るため、床を一枚の緩い勾配でつなぐ。
 for(let i=0;i<4;i++){
  const a=-13.17+i*.43,b=a+.43
  slab([a,20.005,y(3,a)],[b,20.005,y(3,b)],[b,20.09,y(2,b)],[a,20.09,y(2,a)],.438,stone,3)
 }
 span(3,-40.38,46.38,17.042,19.59,.472,1)
 returnPath(3,-40.38,46.38,14.68,17.042,steps[1],1.96)
 const tip=[46.38,19.59,y(3,46.38)]
 slab([46.38,14.68,y(3,46.38)],[51.62,14.68,12.207],tip,tip)
 span(4,-13.17,25.65,14.681,17.037,.451)
 span(5,-13.58,47.34,9.622,14.681,.545)
 slab([47.34,9.622,y(5,47.34)],[47.92,9.622,y(5,47.92)],[53.43,14.681,17.746],[47.34,14.681,y(5,47.34)],.545)
 slab([-39.29,9.62,10.903],[-13.58,9.62,12.806],[-13.58,14.68,12.806],[-40.92,14.68,10.783],.55)
 rayShellFar(quad,y);ledgeSeats.shell=shell
 fence(0,-25.4,24.31,27.485,true)
 fence(0,-26.52,24.31,26.837);fence(0,-33.47,24.31,24.76)
 rail([24.31,26.837,5.283],[24.77,26.837,5.283]);rail([24.77,26.837,5.283],[27.21,24.334,5.283])
 fence(1,-36.23,24.345,24.332);fence(1,27.21,31.325,24.332)
 fence(1,-34.21,11.68,21.868);fence(1,13.91,34.18,21.866)
 fence(2,-34.21,-13.16,19.881)
 rail([-36.23,19.88,7.353],[-36.23,24.332,7.353])
 rail([31.325,24.332,y(1,31.31)],[36.82,19.882,5.11])
 for(const [a,b] of [[-11.55,-1.54],[.36,46.09]])fence(3,a,b,19.374)
 fence(3,-13.11,25.6,17.05);fence(3,27.59,38.075,17.056);fence(3,40.05,48.55,17.056)
 fence(4,-11.55,25.61,14.887);fence(5,-13.2,47.55,9.911)
 fence(5,-11.53,24.38,14.267);fence(5,26.39,51.154,14.267)
 // 軒下を通す。柱と梁は近景の芯、梁下と外側の鼻隠しを分ける。
 for(const [u,v] of firstPiers)pier(u,v,.01,y(1,u)-.468)
 for(const [u,v,h] of innerPiers)pier(u,v,h,y(3,u)-.476,.171)
 for(let i=-14;i<=10;i++){
  const u=5.61+2.166*i,h=y(0,u)-.472
  const end=Math.min(27.456,52.47-u)
  if(end<=24.5)continue
  for(const x of [u-.073,u+.073])band([x,24.5,h],[x,end,h],-.157,0,white)
  quad([u-.073,24.5,h-.157],[u-.073,end,h-.157],[u+.073,end,h-.157],[u+.073,24.5,h-.157],white)
 }
 // 段板の上面と両側、裏側の段差。始端の蹴上げと踏み面の高さは歩行用の表を使う。
 function tread(a,b,c,d,dh,tone,front=0x919699){
  slab(a,b,c,d,.218,tone)
  band(a,d,-dh,0,front)
  band(a,d,-dh-.218,-.218,timber)
 }
 // ラウンジの外階段。幅が変わるので、左右とも各段の側端を参照。
 function side(t,j,h){
  const [u,,w]=loungePoint(width75(t,j),h,t)
  return [u,w-u*tilt,h]
 }
 for(const [t,T,h,H] of loungeSteps){
  tread(side(t,1,H),side(T,1,H),side(T,2,H),side(t,2,H),H-h,0xdddad2,0xcac2b7)
 }
 for(const j of [1,2]){
  const railLine=[[3.13,0],[-.5,1.671],[-2.978,2.811],[-5.021,2.811],[-8.101,4.583],[-9.08,4.583]]
  for(let i=1;i<railLine.length;i++){
   const [t,h]=railLine[i-1],[T,H]=railLine[i]
   rail(side(t,j,h),side(T,j,H),1.055,.56,0xdddad2)
  }
 }
 const [px,,pw]=loungePoint(-1.772,0,.966)
 pier(px,pw-px*tilt,-.02,6.04,.204)
 // 上端の戸口までの屋外の踊り場。ガラス戸・室内・家具は詳細側だけ。
 const landing=(x,z)=>[x*Math.cos(.06223)-z*Math.sin(.06223),z/Math.cos(.06223),4.586]
 slab(side(-9.08,1,4.586),landing(7,14.25),landing(9.554488,14.25),side(-9.08,2,4.586),.24)
 // ギャラリー側の連窓と柱。奥まった面の方立だけを残す。
 for(const [u,v,r] of [[12.553,14.618,.196],[16.953,14.646,.196],[21.458,14.659,.196],[25.409,14.672,.206],[31.722,14.672,.206]])pier(u,v,-.023,4.51,r)
 for(const u of [12.58,12.89,13.69,15.17,16.72,18.22,19.72,21.26,22.72,24.21,25.67,27.15,28.71,30.21,31.88])
  band([u-.035,14.415,0],[u+.035,14.415,0],0,4.51,metal)
 // E13の正面は開いている戸の幅に下枠を渡さない。
 for(const h of [2.09,3.93])band([12.58,14.43,h],[31.88,14.43,h],0,.07,metal)
 for(const [u,U] of [[12.58,15.22],[16.67,31.88]])band([u,14.43,0],[U,14.43,0],0,.07,metal)
 // 半開放部と上段に板を渡さない。通行判定が窓面を横切る下階は方立だけを残す。
 for(const u of [.20,3.93,7.65])band([u-.16,18.8,0],[u+.16,18.8,0],-.023,4.11,0x717478)
 band([.04,18.8,0],[7.49,18.8,0],4.11,5.55,0x717478)
 band([7.81,18.8,0],[12.58,18.8,0],-.023,2.648,shade)
 // 屋上の二組の階段と中間の踊り場。
 for(const [j,s] of steps.entries()){
  const l=s[9],r=s[10],high=s[0]-(j===0?1.9:2.06),v=j===0?19.59:14.681
  slab([high,v,s[4]],[s[0],v,s[4]],[s[0],r,s[4]],[high,r,s[4]],.25)
  slab([s[1],l,s[5]],[s[2],l,s[5]],[s[2],r,s[5]],[s[1],r,s[5]],.25)
  for(const [a,b,H,h,n] of [[s[0],s[1],s[4],s[5],s[7]],[s[2],s[3],s[5],s[6],s[8]]]){
   for(let i=0;i<n;i++){
    const x=a+(b-a)*i/n,X=a+(b-a)*(i+1)/n,Y=H+(h-H)*(i+1)/n
    tread([x,l,Y],[X,l,Y],[X,r,Y],[x,r,Y],(h-H)/n,stone)
   }
   for(const V of [l,r])rail([a,V,H],[b,V,h])
  }
  for(const V of [l,r])rail([s[1],V,s[5]],[s[2],V,s[5]])
 }
 // 広場の七段、土手から斜路に合流する道。草葉や照明を作らず、歩ける幅を残す。
 const [x,z,X,Z,n,h]=foot,len=Math.hypot(X-x,Z-z)
 const f=(i,s,y)=>[x+(X-x)*i/n+(Z-z)*s/len,z+(Z-z)*i/n+(x-X)*s/len,y]
 for(let i=0;i<n;i++){
  const H=(i+1)*h/n
  tread(f(i,-.968,H),f(i+1,-.968,H),f(i+1,.968,H),f(i,.968,H),h/n,0xc4af92)
 }
 for(const s of [-.96,.96])rail(f(0,s,.08),f(n,s,h+.04),.837)
 for(const line of [hill,approach]){
  function edge(i,k){
   const a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)],q=line[i]
   const u=b[0]-a[0],v=b[1]-a[1],d=k*.982/Math.hypot(u,v)
   return [q[0]+d*v,q[1]-d*u,q[2]]
  }
  for(let i=1;i<line.length;i++){
   const a=edge(i-1,-1),b=edge(i,-1),c=edge(i,1),d=edge(i-1,1)
   slab(a,b,c,d,.196)
   if(i<line.length-2&&(line===hill?i>2:i!==10))rail(a,b,.837)
   if(i<line.length-1&&(line===approach||i>1))rail(d,c,.837)
  }
 }
 // 無地の底の材質を、既存の頂点色付き外壁と同じ構成で使用。追加の画像を要求しない。
 const geo=new T.BufferGeometry(),count=pos.length/3
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2),2))
 geo.setAttribute('venue',new T.BufferAttribute(new Uint8Array(count).fill(base.attributes.venue.getX(0)),1))
 geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 geo.setIndex(indices)
 geo.computeBoundingSphere()
 // 取り除いた底板につながっていた海側の外壁の裾だけ地面へ下ろす。
 for(const i of keep)if(Math.abs(p.getY(i)-.6035)<.0011)p.setY(i,-.02)
 g.setIndex(keep)
 g.computeBoundingSphere()
 floor.geometry=geo
 floor.material.vertexColors=true
 floor.material.uniforms.tint.value.set(1,1,1)
 base.dispose()
}
