// C03 館内の組立。寸法の根拠: 外壁・床・窓=点群建物、内部=会期写真の比率(調査/返却/根拠.md)
import {Kit,plants,random,armchair,ribBench} from './hall-c03-kit.js'
import {rooms,polar,rad,low,mid,high,heightB,heightC,drum,ringScreen,table,screenWall,recess,exitDoor,upperEdge,windows,sofas,solids,bistro,lounge,stands,standYaw,panes,frontDoor,sideDoor,nameDoor,transoms,shopPanes,backWall,planter,bar,tables,stools,benches,goods,deck,deckTables,shades,boards,dresser,leaves,leaf} from './hall-c03-plan.js'
import {at,muralSpan} from './hall-c03-art.js'
const {A,B,C,D}=rooms
const wood=0xdcb184,pale=0xe4c193,birch=0xdcc4a0,black=0x1b1c1f,ink=0x101114,steel=0x35383c,soil=0x5a4636,greyB=0x85878a,darkFloor=0x4a4a4c,loam=0xf2dfcd
const face=(t)=>Math.atan2(-Math.cos(t*rad),-Math.sin(t*rad)) // 中心を向く
export function build(mobile){
 const kit=new Kit(),glass=new Kit(),green=plants(kit,1703,mobile?.68:1),rnd=random(9001)
 const P=(o,r,t,y)=>{const [x,z]=polar(o,r,t);return [x,y,z]}
 const post=(o,t,y0,y1,r=o.r-.2,w=.2,d=.28)=>{const [x,z]=polar(o,r,t);kit.box(1,wood,x,y0,z,d,y1-y0,w,-t*rad)}
 // 隣の円筒に入るまでの距離
 const reach=(o,t,others)=>{const u=Math.cos(t*rad),v=Math.sin(t*rad);let m=o.r;for(const q of others){const dx=o.x-q.x,dz=o.z-q.z,b=dx*u+dz*v,c=dx*dx+dz*dz-q.r*q.r,h=b*b-c;if(h>0){const e=-b-Math.sqrt(h);if(e>0&&e<m)m=e}}return m}
 const crossSeg=(t,[a,b],[c,d])=>{const u=Math.cos(t*rad),v=Math.sin(t*rad),x=a-B.x,z=b-B.z,p=c-a,q=d-b,k=u*-q+p*v;if(Math.abs(k)<1e-6)return 99;const r=(x*-q+p*z)/k,s=(u*z-v*x)/k;return r>0&&s>=-.02&&s<=1.02?r:99}

 // ── 床 ──
 kit.ring(18,0xffffff,B,4.7,8.85,-40,92,t=>heightB(t)-(t>70?.004:0),{step:3})
 kit.face(18,0xffffff,[[175.55,low+.002,-196.12],[177.75,low+.002,-196.89],[178.3,low+.002,-196.2],[177.2,low+.002,-194.9],[175.2,low+.002,-195.2]])
 kit.ring(3,0xb7ada0,C,0,C.r+1.3,0,360,t=>mid-.003,{step:6});kit.ring(3,0x18191d,C,0,drum.r0,0,360,mid+.003,{step:6})
 {const o=[[166.2,-187.9],[170.6,-187.6],[170.9,-185.2],[168.6,-184.6]].map(([x,z])=>[x,mid+.001,z]);kit.face(3,0xb7ada0,o)}
 kit.ring(3,0xb4aea6,C,drum.r1-.02,C.r,-32,166,t=>heightC(t)+.002,{step:3})
 kit.ring(3,darkFloor,C,drum.r1-.02,8.4,166,236,high-.004,{step:4})
 kit.ring(3,darkFloor,D,0,D.r,0,360,high,{step:6});kit.ring(3,0xbab7c6,D,0,t=>5.75+.35*Math.sin(t*rad*2+.5),0,360,high+.006,{step:5})
 kit.ring(3,darkFloor,A,0,t=>reach(A,t,[D]),0,360,high,{step:5})
 const upperR=t=>{
  if(t>-35.4&&t<86)return 4.74
  if(t<=-35.4&&t>-44)return Math.min(B.r,crossSeg(t,recess[0],recess[1]))
  if(t>=86&&t<=119.4)return Math.min(crossSeg(t,...upperEdge),B.r)
  return reach(B,t,[A,C,D])
 }
 kit.ring(3,greyB,B,0,upperR,-180,180,high+.001,{step:2});kit.ring(4,0xffffff,{x:168.25,z:-194.45},0,3.35,0,360,high+.007,{step:6})
 // 坂の端の点状鋲
 for(const [t,h]of [[-16,mid],[162,high]])for(let i=0;i<20;i++)for(let j=0;j<3;j++){const p=P(C,5.85+i*.066,t+j*.62,h+.012);kit.box(3,0xd9d5cd,p[0],p[1]-.008,p[2],.024,.008,.024,0)}

 // ── 壁・柱・窓 ──
 const wall=(k,c,o,a0,a1,y0,y1,opt={})=>kit.arc(k,c,o,o.r-(opt.inset??.11),a0,a1,y0,y1,{step:4,out:-1})
 const walls=(o,name,a0,a1,base,style)=>{
  const list=windows.filter(w=>w[0]===name&&w[1]>=a0-1&&w[2]<=a1+1).sort((a,b)=>a[1]-b[1]);let t=a0
  for(const w of list){style(t,w[1],base,()=>o.top);style(w[1],w[2],base,()=>w[7]);style(w[1],w[2],()=>w[8],()=>o.top);t=w[2]}
  style(t,a1,base,()=>o.top)
 }
 const hemp=o=>(a,b,y0,y1)=>{if(b-a>.05)wall(2,0xffffff,o,a,b,y0,y1)},dark=o=>(a,b,y0,y1)=>{if(b-a>.05)wall(0,0x323337,o,a,b,y0,y1)}
 const h0=()=>high
 walls(B,'B',-131.5,-93.5,h0,hemp(B));walls(B,'B',-93.5,-43.2,h0,dark(B));walls(B,'B',-22,57,t=>heightB(t)-.05,hemp(B))
 wall(8,0xffffff,B,57,70.5,t=>heightB(t),()=>B.top,{inset:.2});walls(B,'B',70.5,83.5,t=>heightB(t)-.05,hemp(B));walls(B,'B',141,164,h0,hemp(B))
 walls(C,'C',-31,162,t=>heightC(t)-.05,hemp(C));wall(2,0xffffff,C,-125,-105,h0,()=>C.top)
 walls(D,'D',-153,-115,h0,hemp(D));walls(D,'D',-41,-17,h0,hemp(D));walls(D,'D',55,103,h0,hemp(D));walls(D,'D',103,180,h0,dark(D));walls(D,'D',-180,-153,h0,dark(D))
 walls(A,'A',-180,-51,h0,hemp(A));walls(A,'A',-51,-19,h0,dark(A));walls(A,'A',51,71,h0,hemp(A));walls(A,'A',131,180,h0,hemp(A))
 const posts={
  B:[[-131,-123.3,-113.7,-103.1,-93.3],[-21.6,-11.7,-1.65,8.4,18.7,28.5,38.9,49,71.4,82.6],[142.5,153,163]],
  A:[[-175,-163.8,-152.5,-141.6,-129.8,-118.7,-106.2,-95.3,-84.6,-73,-61.3,-50.8],[52.5,61,70],[132.5,141,151.5,163,174]],
  C:[[-29.5,-18,-4.7,8,20.5,32.5,45.8,58.6,72.1,85.1,98.8,112.1,126,139,152,161.5],[-123.5,-116,-106]],D:[[-152,-139,-127,-116],[-39.5,-27,-18],[56,64,77]]
 }
 for(const [k,o]of Object.entries(rooms))for(const g of posts[k])for(const t of g)post(o,t,k==='B'&&t>-30&&t<90?heightB(t)-.05:k==='C'&&t>-40?heightC(t)-.05:high,o.top-.38)
 for(const [k,a,b,x0,z0,x1,z1,y0,y1]of windows){
  const door=k==='B'&&a===-112.8,L=Math.hypot(x1-x0,z1-z0),yaw=-Math.atan2(z1-z0,x1-x0),m=[(x0+x1)/2,(z0+z1)/2],n=Math.max(2,Math.round((y1-y0)/1.22))
  const rows=k==='A'?[y0,y1]:door?[5.78,y1]:Array.from({length:n+1},(_,i)=>y0+(y1-y0)*i/n)
  for(const y of rows)kit.box(0,steel,m[0],y-.03,m[1],L,.06,.09,yaw)
  for(const [x,z]of [[x0,z0],[x1,z1]])kit.box(0,steel,x,y0,z,.06,y1-y0,.1,yaw)
  const g0=door?5.78:y0;glass.face(0,0xffffff,[[x0,g0,z0],[x1,g0,z1],[x1,y1,z1],[x0,y1,z0]])
  // 窓の見込み
  const o=rooms[k],p=polar(o,o.r-.11,a),q=polar(o,o.r-.11,b),c=k==='B'&&a<-20&&a>-100?steel:wood
  kit.face(1,c,[[x0,y0,z0],[x0,y1,z0],[p[0],y1,p[1]],[p[0],y0,p[1]]]);kit.face(1,c,[[x1,y0,z1],[x1,y1,z1],[q[0],y1,q[1]],[q[0],y0,q[1]]])
  kit.face(1,c,[[x0,y1,z0],[x1,y1,z1],[q[0],y1,q[1]],[p[0],y1,p[1]]]);if(!door)kit.face(1,c,[[x0,y0,z0],[x1,y0,z1],[q[0],y0,q[1]],[p[0],y0,p[1]]])
  if(!mobile&&k!=='A'&&(b-a)>8&&a>0&&Math.round(a)%3===0)kit.rod(0,0x8a8d90,P(o,o.r-.17,a,y0),P(o,o.r-.17,b,y1),.012,.012,4)
 }

 // ── 天井と梁 ──
 const high2={B:[A,C,D],A:[D],C:[D],D:[]},pitch={B:10.2,A:11.1,C:13,D:12.6}
 for(const [k,o]of Object.entries(rooms)){
  const rs=k==='B'?2.86:2.82,hi=high2[k]
  kit.ring(1,pale,o,rs,t=>Math.max(rs,reach(o,t,hi)),0,360,o.top,{step:3,up:-1})
  for(let t=0;t<360-1;t+=pitch[k]){
   const a=polar(o,o.r-.12,t),b=polar(o,rs+.05,t+41);let s=0
   for(let i=0;i<=40;i++){const f=i/40,x=b[0]+(a[0]-b[0])*f,z=b[1]+(a[1]-b[1])*f;if(hi.some(q=>Math.hypot(x-q.x,z-q.z)<q.r))break;s=f}
   if(s<.12)continue
   const e=[b[0]+(a[0]-b[0])*s,o.top-.20,b[1]+(a[1]-b[1])*s]
   if((k==='A'&&s>.95||k==='D'&&s>.95||k==='B'||k==='C'))kit.beam(1,wood,[b[0],o.top-.20,b[1]],e,.13,.40)
  }
  const lift='CD'.includes(k)?.26:.84;kit.arc(6,birch,o,rs,0,360,o.top-.42,o.top+lift+.02,{step:6,out:-1});kit.arc(1,wood,o,rs+.06,0,360,o.top-.42,o.top,{step:6,out:1})
  kit.ring(k==='B'?26:0,k==='B'?0xffffff:ink,o,0,rs,0,360,o.top+lift,{step:10,up:-1})
 }
 // 開口の上の曲がり梁と小壁
 for(const [o,a0,a1,y]of [[A,-20,52,B.top],[C,-105,-30,B.top],[D,-115,-40,A.top],[D,-17,55,C.top]]){kit.wallRing(1,wood,o,o.r-.12,o.r+.08,a0,a1,y-.46,y+.02,{step:4});kit.arc(2,0xffffff,o,o.r-.1,a0,a1,y,o.top,{step:4,out:-1})}
 // 照明レールとスポット
 const spots=[[B,3.6,8],[B,6.3,13],[A,7.4,11],[C,6.5,13],[D,6.9,8]]
 for(const [o,r,n]of spots)for(let i=0;i<n;i++){
  const t=i/n*360+7;if((o===A||o===C)&&(o===C?t>170&&t<330:t>20&&t<150))continue;if(o===D&&!(t<60||t>240))continue
  if(o===B&&reach(B,t,[A,C])<r+.3)continue
  const a=P(o,r,t-9,o.top-.44),b=P(o,r,t+9,o.top-.44);kit.beam(0,ink,a,b,.035,.03)
  for(const s of [-5,4]){const p=P(o,r,t+s,o.top-.5);kit.rod(0,ink,p,[p[0],p[1]-.06,p[2]],.012,.012,5);kit.rod(0,ink,[p[0],p[1]-.05,p[2]],[p[0]+(rnd()-.5)*.1,p[1]-.24,p[2]+(rnd()-.5)*.1],.043,.043,8);kit.disc(10,[1,.93,.80],[p[0],p[1]-.236,p[2]],0,.034,{pitch:-Math.PI/2,uv:[1.25,0,1.25,1],n:8})}
 }

 // ── 入口の凹み ──
 const wa=(a,b,y0,y1,k,c,uv,off=.016)=>{const [x,z]=a,[u,v]=b,L=Math.hypot(u-x,v-z),nx=-(v-z)/L*off,nz=(u-x)/L*off;kit.face(k,c,[[x+nx,y0,z+nz],[u+nx,y0,v+nz],[u+nx,y1,v+nz],[x+nx,y1,z+nz]],uv)}
 {const [u0,v0,u1,v1]=at('welcome'),k=u0+(u1-u0)*.443,q=(a,b)=>[[a,v0],[b,v0],[b,v1],[a,v1]]
  wa(recess[2],recess[1],.965,5.445,11,ink,q(u0,k));wa(recess[1],recess[0],.965,5.445,11,ink,q(k,u1))}
 kit.face(5,0x66758c,[[176.55,.975,-199.86],[175.31,.975,-197.72],[175.58,.975,-196.13],[177.72,.975,-196.9],[178.1,.975,-197.4]])
 // 館内側は黒い壁
 {const q=recess.slice(0,3),o=[[176.42,-200.05],...q];for(let i=0;i<3;i++)wa(o[i],o[i+1],low,B.top,0,0x323337,null,.07)
  const [a,b]=[recess[2],recess[3]];wa(a,b,5.45,B.top,0,0x323337,null,.02);kit.face(0,0x232427,[[176.4,5.5,-199.8],[177.6,5.5,-198.6],[177.75,5.5,-196.9],[175.57,5.5,-196.11],[175.29,5.5,-197.72]])
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]),pt=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
  for(const f of [.012,.198,.901,.988]){const [x,z]=pt(f);kit.box(0,steel,x,low,z,.07,4.48,.1,yaw)}
  for(const y of [3.46,5.38])kit.box(0,steel,...[pt(.5)[0],y,pt(.5)[1]],L,.07,.1,yaw)
  glass.face(0,0xffffff,[[a[0],3.5,a[1]],[b[0],3.5,b[1]],[b[0],5.42,b[1]],[a[0],5.42,a[1]]]);for(const [f,g]of [[.012,.198],[.901,.988]]){const p=pt(f),q=pt(g);glass.face(0,0xffffff,[[p[0],low,p[1]],[q[0],low,q[1]],[q[0],3.46,q[1]],[p[0],3.46,p[1]]])}
  // 90度開いた戸。球の絵と三つの吹き出し
  const s=pt(.198),e=[s[0]-.16,s[1]-1.5],D0=(f,y)=>[s[0]+(e[0]-s[0])*f+.16,y,s[1]+(e[1]-s[1])*f],m=Math.atan2(s[0]-e[0],s[1]-e[1])
  for(const f of [0,.17,1]){const p=D0(f,0);kit.box(0,steel,p[0],low+.03,p[2],.06,2.42,.09,m)}for(const y of [low+.03,low+.95,3.36]){const p=D0(.5,y);kit.box(0,steel,p[0],y,p[2],.055,y>3?.09:.05,1.5,m)}
  const [u0,v0,u1,v1]=at('leaf'),leaf=[D0(.17,low+.1),D0(1,low+.1),D0(1,3.36),D0(.17,3.36)];glass.face(0,0xffffff,leaf);glass.face(2,0xffffff,leaf.map(p=>[p[0]+.012,p[1],p[2]]),[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
  kit.lathe(6,birch,175.98,low,-198.42,[[0,.40],[.86,.40]],24);kit.ring(0,0x4a2a26,{x:175.98,z:-198.42},0,.385,0,360,low+.80,{step:20})}

 // ── 入口からの坂。両側の植え床 ──
 const rail=(o,r,a0,a1,h,dy=.92)=>{for(let t=a0;t<a1-.1;t+=3){const e=Math.min(a1,t+3);kit.beam(1,wood,P(o,r,t,h(t)+dy),P(o,r,e,h(e)+dy),.075,.05)}for(let t=a0+4;t<a1;t+=12){const p=P(o,r,t,h(t)+dy);kit.beam(0,ink,[p[0],p[1]-.02,p[2]],P(o,r+(o===B&&r<6?-.09:.10),t,h(t)+dy-.12),.02,.02)}}
 const bed=(o,r0,r1,a0,a1,h,front,hgt=.80,opt={})=>{const f=front===r0?-1:1,base=.18
  kit.arc(9,0x2b2d30,o,front-f*.03,a0,a1,h,t=>h(t)+base,{step:4,out:f});kit.arc(6,birch,o,front,a0,a1,t=>h(t)+base,t=>h(t)+hgt,{step:4,out:f});kit.ring(6,0xc9a878,o,Math.min(front,front-f*.05),Math.max(front,front-f*.05),a0,a1,t=>h(t)+hgt,{step:4});kit.ring(0,soil,o,r0+.02,r1-.02,a0,a1,t=>h(t)+hgt-.06,{step:4})
  for(const t of [a0,a1])kit.face(6,birch,[P(o,r0,t,h(t)),P(o,r1,t,h(t)),P(o,r1,t,h(t)+hgt),P(o,r0,t,h(t)+hgt)])}
 const hb=t=>heightB(t),hc=()=>high
 bed(B,4.95,5.54,-14,84,hb,5.54);bed(B,7.80,8.76,-9,56,hb,7.80);rail(B,5.60,-14,84,hb);rail(B,7.76,-9,56,hb)
 kit.wallRing(25,loam,B,4.74,4.94,-35.5,86,t=>heightB(t)-.05,high+.62,{step:4,cap:1,capColor:wood})
 for(const [a,b,h]of [[polar(B,4.84,-35.5),[175.27,-197.66],high+.62],[...upperEdge,high+.62]])kit.beam(25,loam,[a[0],(low+h)/2,a[1]],[b[0],(low+h)/2,b[1]],.2,h-low+.1)
 // 上段の縁の植え床(中央側)
 bed(B,3.98,4.72,-34,84,hc,3.98,.86)
 for(let i=0,n=mobile?14:46;i<n;i++){const t=57.6+rnd()*12.4;green.hang(...P(B,B.r-.26,t,heightB(t)+.9+rnd()*5.2),.5+rnd()*.5,rnd()<.4?[.10,.34,.16]:[.16,.32,.09],5)}
 for(let t=-30;t<82;t+=mobile?9:4.6){const p=P(B,4.35+rnd()*.25,t,high+.8);t>20&&t<60?green.fig(...p,.9+rnd()*.8,undefined,16):green.tuft(...p,.34,.34);const q=P(B,4.98,t+1,high+.60);green.hang(...q,.55+rnd()*1.0,[.24,.36,.13],15)}
 for(let t=-33;t<84;t+=mobile?2.6:1.7)green.cover(...P(B,4.12+rnd()*.5,t,high+.80),.30,rnd()<.4?[.34,.52,.20]:[.20,.40,.15],5)
 for(let t=-10;t<84;t+=mobile?7:3.4){const p=P(B,5.24,t,heightB(t)+.75);rnd()<.42?green.broad(...p,.55+rnd()*.4,[.12,.28,.12],7):green.tuft(...p,.30,.32,[.16,.34,.13])}
 for(const t of [4,31,49,67])green.frond(...P(B,5.2,t,heightB(t)+.72),1.45,[.17,.35,.14],6)
 for(let t=-7;t<56;t+=mobile?9:4.4)green.tuft(...P(B,8.25,t,heightB(t)+.75),.42,.42,[.2,.4,.15]);for(const t of [47,53,63,68])green.broad(...P(B,8.15,t,heightB(t)+(t<57?.75:.05)),1.7,[.15,.34,.13],8)
 for(const [r,t,u,v]of [[5.25,-2,6.4,8],[5.2,26,6.5,14],[5.25,40,6.9,60],[8.2,2,7.4,14],[8.3,20,7.5,6],[8.2,38,6.9,50],[8.3,52,7.0,40],[7.95,64,6.6,75],[8.05,76,7.2,60],[5.2,72,6.6,82]]){const a=P(B,r,t,heightB(t)+.5),b=P(B,u,v,B.top-.15);kit.rod(20,t%4?0x8a8061:0x6f7550,a,b,.052,.040,8)}
 // 上るときに左下に見える丸い札「種から開花まで」
 {const o=(name,k,x,y,z,yaw,rx,ry,opt={})=>{const s=at(name);kit.plate(k,birch,[x,y,z],yaw,rx,{rx,ry,uv:s,power:2.45,thick:.028,...opt})}
  const p=P(B,5.30,33,heightB(33)+1.03);o('seed',11,p[0],p[1],p[2],face(33)+Math.PI,.34,.32,{pitch:.35,roll:.12});const l=P(B,8.02,-4,heightB(-4)+.99);kit.box(6,birch,l[0],l[1]-.06,l[2],.44,.05,1.15,4*rad);for(const f of [-1.6,-6.4]){const e=P(B,8.05,f,heightB(f));kit.box(1,wood,e[0],e[1],e[2],.05,.93,.05,0)}o('language',12,l[0],l[1]+.005,l[2],face(-4),.16,.2,{pitch:1.45,power:6,side:0,sideColor:ink,thick:.012})

  // ── C室 Dream Machine ──
  kit.arc(0,ink,C,drum.r0,drum.a0,drum.a1,mid,8.42,{step:4,out:-1})
  const U=t=>(muralSpan.a1-t)/(muralSpan.a1-muralSpan.a0),H=4.99
  kit.arc(13,0xffffff,C,drum.r1,muralSpan.a0,muralSpan.a1,t=>heightC(t)-.02,t=>heightC(t)+H,{step:3,uv:(t,v)=>[U(t),v]})
  kit.arc(0,0xc9c0b6,C,drum.r1,muralSpan.a0,muralSpan.a1,t=>heightC(t)+H,()=>Math.max(8.55),{step:4});kit.arc(0,0x25262b,C,drum.r1,muralSpan.a1,drum.a1,mid,8.55,{step:4});kit.arc(0,ink,C,drum.r1,drum.a0,muralSpan.a0,mid,8.55)
  for(const t of [drum.a0,drum.a1])kit.face(0,ink,[P(C,drum.r0,t,mid),P(C,drum.r1,t,mid),P(C,drum.r1,t,8.55),P(C,drum.r0,t,8.42)])
  kit.ring(0,ink,C,drum.r0,drum.r1,drum.a0,drum.a1,8.5)
  {const a=P(C,drum.r1,drum.a1,0),b=P(C,C.r-.1,255,0);kit.face(0,ink,[[a[0],mid,a[2]],[b[0],mid,b[2]],[b[0],8.6,b[2]],[a[0],8.6,a[2]]])}
  wall(2,0xffffff,{...C,r:C.r},-105,-74,()=>mid,()=>8.3);kit.arc(2,0xffffff,C,C.r+.06,-105,-74,high,8.0,{step:4,out:1});for(const t of [-104,-94,-84,-75])post(C,t,high,7.45,C.r+.13)
  for(let i=0;i<7;i++){
   const t=111+(i-3)*25.5,w=face(t),c=P(C,5.16,t,0),R=[Math.cos(w),-Math.sin(w)],b=1.06,h=.93,y0=mid+.80,y1=mid+3.98,q=(s,y,r)=>{const e=P(C,r,t,y);return [e[0]+R[0]*s,y,e[2]+R[1]*s]}
   const f=[q(-b,y0,4.98),q(b,y0,4.98),q(h,y1,5.10),q(-h,y1,5.10)];kit.face(14,0xffffff,f,[[i+.002,0],[i+.998,0],[i+.94,1],[i+.06,1]])
   for(let j=0;j<4;j++)kit.beam(0,0x24262b,f[j],f[(j+1)%4],.03,.05)
   const p=P(C,3.62,t,mid+.008),u=at('stand'),half=(u[0]+u[2])/2;kit.ring(10,[.86,.90,.94],{x:p[0],z:p[2]},.50,.525,0,360,mid+.011,{step:12});const s=i%2?[u[0],u[1],half,u[3]]:[half,u[1],u[2],u[3]],N=[Math.cos(t*rad),Math.sin(t*rad)],E=(a,b)=>[p[0]-N[0]*b+R[0]*a,mid+.012,p[2]-N[1]*b+R[1]*a];kit.face(12,0x18191d,[E(-.34,.36),E(.34,.36),E(.34,.20),E(-.34,.20)],[[s[0],s[1]],[s[2],s[1]],[s[2],s[3]],[s[0],s[3]]])
  }
  const front=t=>4.42-.62*Math.exp(-(((t-24)/8)**2))-.42*Math.exp(-(((t-200)/8)**2))+.05*Math.sin(t*.14)
  kit.ring(0,0x0b0c0f,C,front,4.98,20,204,mid+.93,{step:3});for(let t=20;t<204;t+=3){const a=P(C,front(t),t,mid),b=P(C,front(t+3),t+3,mid);kit.face(0,0x15161a,[[a[0],mid+.12,a[2]],[b[0],mid+.12,b[2]],[b[0],mid+.93,b[2]],[a[0],mid+.93,a[2]]]);kit.beam(10,[.72,.80,1.],[a[0],mid+.94,a[2]],[b[0],mid+.94,b[2]],.035,.03);kit.face(9,0x303236,[[a[0],mid,a[2]],[b[0],mid,b[2]],[b[0],mid+.12,b[2]],[a[0],mid+.12,a[2]]])}
  for(const [r,y0,y1]of [[2.35,5.95,7.0],[1.68,5.30,6.55]]){kit.wallRing(0,0x141518,C,r-.05,r,0,360,y0,y1,{step:8});kit.wallRing(0,0x3d5274,C,r-.055,r+.012,0,360,y0-.02,y0+.03,{step:8})}
  for(let i=0;i<9;i++){const t=i*40+12,p=P(C,1.12+.2*(i%2),t,4.98-.12*(i%3));kit.box(0,0x1b1d21,...p,.44,.24,.52,-t*rad);kit.box(0,0x33363b,p[0],p[1]-.03,p[2],.50,.03,.05,-t*rad);kit.rod(0,ink,[p[0],p[1]+.2,p[2]],P(C,1.12,t,7.5),.022,.022,5);const n=P(C,1.12+.2*(i%2)+.27,t,p[1]+.12);kit.disc(10,[.82,.90,1.],n,Math.atan2(Math.cos(t*rad),Math.sin(t*rad)),.05,{uv:[.9,0,.9,1],n:10})}
  rail(C,C.r-.2,-26,158,heightC,.90)
  {const p=P(C,drum.r1+.06,205,5.15),s=P(C,drum.r1+.10,214,4.55),w=t=>face(t)+Math.PI;o('economy',11,...p,w(205),.84,.66,{power:2.3,sideColor:0xe0b0a0});o('loops',11,...s,w(214),.62,.52,{power:2.3,sideColor:0xa9b8bd})}

  // ── D室 循環経済 ──
  kit.arc(15,0xffffff,D,screenWall.r,screenWall.a0,screenWall.a1,5.45,8.55,{step:3,out:-1,uv:(t,v)=>[(t-screenWall.a0)*rad*screenWall.r,v]})
  kit.arc(25,0xffffff,D,screenWall.r-.12,screenWall.a0,screenWall.a1,high+.26,5.36,{step:3,out:-1});kit.ring(0,0x777380,D,screenWall.r-.14,screenWall.r+.12,screenWall.a0,screenWall.a1,5.36,{step:4});kit.arc(10,[1.,.93,.45],D,screenWall.r-.03,screenWall.a0,screenWall.a1,5.37,5.43,{step:4,out:-1,uv:()=>[1.15,0]});kit.arc(0,0x54535c,D,screenWall.r-.10,screenWall.a0,screenWall.a1,high,high+.26,{step:4,out:-1})
  for(let t=73;t<215;t+=5){const p=P(D,screenWall.r-.115,t,high+.02);kit.box(9,0x3b3b44,...p,.02,.22,.50,-t*rad)}
  for(const [t,c]of [[screenWall.a0,0xd8d2c6],[screenWall.a1,0xa9a4ad]]){const p=P(D,screenWall.r+.12,t,high);kit.box(0,c,...p,.62,5.25,.16,-t*rad)}
  kit.arc(0,ink,D,screenWall.r+.16,screenWall.a0,screenWall.a1,high,8.9,{step:5})
  for(let i=0;i<56;i++){const t=i/56*360,a=P(table,.80,t,high+.02),b=P(table,1.20,t,high+.86);kit.beam(0,0xe6e4ea,a,b,.018,.10,[Math.cos(t*rad),0,Math.sin(t*rad)])}
  kit.lathe(0,0x2a2834,table.x,high,table.z,[[0,.70],[.85,1.05]],28);kit.lathe(0,0x0c0b12,table.x,high+.86,table.z,[[0,1.30],[.06,1.32]],44);kit.ring(17,0xffffff,table,0,1.32,0,360,high+.925,{step:8})
  kit.wallRing(0,0x17161d,D,1.98,2.08,0,360,8.62,9.05,{step:8});kit.ring(23,0xffffff,D,0,1.98,0,360,8.78,{step:10,up:-1})
  kit.ring(0,0xb6b2c0,D,2.42,t=>5.5+.5*Math.sin(t*rad*1.0+2.2),62,338,t=>8.98+.18*Math.sin(t*rad*2),{step:4,up:-1});kit.arc(0,0x4b4880,D,2.42,62,338,8.86,9.18,{step:5,out:-1})
  const S=[];for(let i=0;i<(mobile?46:78);i++){const f=Math.pow(rnd(),.75),y=5.15+f*3.25,a=rnd()*Math.PI*2,q=(.18+1.55*Math.pow(f,.7))*Math.sqrt(rnd()*.85+.15),r=.10+rnd()*rnd()*.19;S.push([table.x+Math.cos(a)*q,y,table.z+Math.sin(a)*q,r])}
  S.forEach(([x,y,z,r],i)=>{
   glass.blob(1,0xffffff,x,y,z,r,{n:mobile?12:18,m:mobile?8:11});kit.rod(0,0x0c0b10,[x,y+r,z],[x,8.76,z],.004,.004,3)
   if(r>.12){const [u0,v0,u1,v1]=at('lines'),c=i%12,cw=(u1-u0)/6,ch=(v1-v0)/2,u=u0+(c%6)*cw,v=v0+(c<6?ch:0),a=i*2.4,X=Math.cos(a)*r*.72,Z=Math.sin(a)*r*.72,h=r*.64;glass.face(2,i%3?[.62,.88,1]:[1,.62,.92],[[x-X,y-h,z-Z],[x+X,y-h,z+Z],[x+X,y+h,z+Z],[x-X,y+h,z-Z]],[[u,v],[u+cw,v],[u+cw,v+ch],[u,v+ch]])}
  })

  // ── A室 Circular Me ──
  const R=ringScreen,m=(y,r)=>[y-R.y0,r]
  kit.arc(16,0xffffff,R,R.r,0,360,R.y0,R.y1,{step:3,out:-1,uv:(t,v)=>[t/360+.5,v]})
  kit.lathe(0,0xb9b2b0,R.x,R.y0,R.z,[m(R.y0,R.r+.01),m(R.y0+.02,R.r+.10),m(6.25,4.62),m(6.75,5.02),m(7.4,5.42),m(8.1,5.72),m(8.9,5.86)],64)
  kit.ring(22,0xffffff,R,0,R.r,0,360,R.y1,{step:6,up:-1});kit.wallRing(0,ink,{x:R.x,z:R.z},1.46,1.52,0,360,7.62,7.70,{step:6});for(let i=0;i<3;i++){const p=P(R,1.49,i*120+20,7.7);kit.rod(0,ink,p,[p[0],R.y1,p[2]],.006,.006,3)}
  kit.ring(5,0xb4bbba,R,0,4.6,0,360,high+.008,{step:5});kit.arc(0,0xc9cdcd,R,4.61,0,360,high,high+.012,{step:5})
  const cloth=0xa5a39b
  for(const {a,b,r0,r1}of sofas){
   const sh=high+.41,top=high+.93,o2={step:5};kit.arc(21,cloth,R,r0,a,b,high+.05,sh,{...o2,out:-1});kit.ring(21,cloth,R,r0,r1-.42,a,b,sh,o2);kit.arc(21,cloth,R,r1-.42,a,b,sh,top,{...o2,out:-1,r2:r1-.20});kit.ring(21,cloth,R,r1-.20,r1,a,b,top,o2);kit.arc(21,cloth,R,r1,a,b,high+.05,top,o2);kit.arc(0,0x2c2d2f,R,r1-.05,a,b,high,high+.05,o2)
   for(const t of [a,b])kit.face(21,cloth,[P(R,r0,t,high+.05),P(R,r1,t,high+.05),P(R,r1,t,top),P(R,r1-.20,t,top),P(R,r1-.42,t,sh),P(R,r0,t,sh)])
   for(let i=1;i<4;i++){const t=a+(b-a)*i/4;kit.beam(0,0x5b6361,P(R,r0+.01,t,sh+.004),P(R,r1-.43,t,sh+.004),.008,.006);kit.beam(0,0x5b6361,P(R,r1+.004,t,high+.06),P(R,r1+.004,t,top),.008,.008)}
  }
  kit.lathe(21,cloth,R.x,high+.04,R.z,[[0,.95],[.34,.96],[.38,.93],[.385,0]],40);for(let i=0;i<8;i++)kit.beam(0,0x5b6361,[R.x,high+.43,R.z],P(R,.93,i*45+10,high+.428),.008,.004)
  const plush=(x,y,z,r,a,b,yaw)=>{const f=(d,p,q)=>p.map((v,i)=>v+(q[i]-v)*d);kit.blob(24,0xffffff,x,y+r*.9,z,r,{sy:.96,n:18,m:12,tint:d=>f(Math.max(0,Math.min(1,.5+.6*d[1]*.6+.4*d[0])),a,b),bump:d=>1+.05*Math.cos(3*Math.atan2(d[2],d[0]))*(d[1]<-.2?1:.3)});const n=(u,v)=>{const c=Math.cos(v),e=[Math.sin(yaw+u)*c,Math.sin(v),Math.cos(yaw+u)*c];return [x+e[0]*r*1.0,y+r*.9+e[1]*r*.97,z+e[2]*r*1.0]};for(const u of [-.3,.3])kit.blob(0,0x1c1e22,...n(u,.28),r*.09,{n:8,m:6});kit.blob(0,0x1c1e22,...n(0,.02),r*.11,{n:8,m:6,sy:.8});for(const u of [-.62,.62])kit.blob(24,0xe98d78,...n(u,.05),r*.13,{n:8,m:6})}
  plush(R.x-.28,high+.42,R.z+.12,.24,[.93,.80,.42],[.62,.82,.72],.4);plush(R.x+.26,high+.42,R.z-.05,.24,[.40,.55,.78],[.85,.86,.72],2.2);plush(...P(R,2.75,176,high+.41),.17,[.95,.78,.25],[.95,.62,.3],-1.2);plush(...P(R,2.8,268,high+.41),.13,[.85,.87,.9],[.8,.85,.86],0);plush(...P(R,2.7,80,high+.41),.25,[.55,.80,.78],[.65,.86,.82],3)
  for(const t of [-129.8,-106.2,-84.6,-61.3])kit.box(10,[.50,.93,1.],...P(A,A.r-.36,t,high+.05),.03,2.6,.05,-t*rad)
  for(const [ro,t,y]of [[A,-164,6.35],[C,150,5.55],[D,60,5.5]]){const p=P(ro,ro.r-.16,t,y),s=at('exitsign');kit.disc(12,0xffffff,p,face(t),.13,{rx:.15,ry:.085,uv:s,power:12,n:8})}

  // ── B室 上段 ──
  const N=(t,r,y)=>P(B,r,t,y)
  bed(B,7.50,8.72,-93,-46,hc,7.50,.93)
  const board=(name,k,t,r,y,rx,ry,opt)=>o(name,k,...N(t,r,y),face(t)+(opt?.turn||0),rx,ry,opt)
  {const s=at('rainbow'),p=N(-82.5,8.42,high+1.94),q=face(-82.5),X=[Math.cos(q),-Math.sin(q)],E=(a,b)=>[p[0]+X[0]*a,p[1]+b,p[2]+X[1]*a];glass.face(2,0xffffff,[E(-1.42,-1.15),E(1.42,-1.15),E(1.42,1.15),E(-1.42,1.15)],[[s[0],s[1]],[s[2],s[1]],[s[2],s[3]],[s[0],s[3]]])}
  board('bye',11,-89.6,8.30,high+2.72,.74,.55,{power:2.2});board('building',11,-51,8.05,high+1.42,.42,.40,{power:2.5});for(const s of [-.09,.09]){const p=N(-51+s*7,8.04,high+.86);kit.box(1,wood,...p,.05,.2,.04,.8)}
  // 円い木枠の画面。放射状の板は一枚ずつ段差を付ける
  const frame=(name,t,y,r,depth)=>{
   const R0=8.62-depth,q=face(t),c=N(t,R0,y),X=[Math.cos(q),0,-Math.sin(q)],Q=[Math.sin(q),0,Math.cos(q)],pt=(a,s,d)=>c.map((v,i)=>v+(X[i]*Math.cos(a)+(i===1?Math.sin(a):0))*s+Q[i]*d),n=40
   for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,k=(a+b)/2;kit.face(6,0xe0bb8b,[pt(a,.36*r/.62,.0),pt(a,r,.012),pt(b,r,.055),pt(b,.36*r/.62,.03)]);kit.face(6,0xba8f60,[pt(b,.36*r/.62,.03),pt(b,r,.055),pt(b,r,.012),pt(b,.36*r/.62,0)]);kit.face(6,i%5?0xc49a69:0xa77b4f,[pt(a,r-.01,.01),pt(b,r-.01,.01),pt(b,r-.01,-.34),pt(a,r-.01,-.34)])}
   const s=at(name),e=pt(0,0,.02);kit.disc(12,0xffffff,e,q,.335*r/.62,{uv:s,n:40});for(let i=0;i<40;i++){const a=i/40*Math.PI*2,b=(i+1)/40*Math.PI*2;kit.face(6,0xcf9a63,[pt(a,.335*r/.62,.03),pt(a,.385*r/.62,.05),pt(b,.385*r/.62,.05),pt(b,.335*r/.62,.03)])}
  }
  frame('round0',-70,high+2.42,.62,.62);frame('round1',-64.3,high+2.76,.62,.44);frame('round2',-68.3,high+1.62,.59,.42);frame('round3',-62.9,high+1.72,.61,.30);frame('round4',-57.2,high+3.14,.53,.52);frame('round5',-53.3,high+2.92,.53,.34)
  // 円盤で画面を回す台
  {const p=[173.05,high,-199.75];kit.box(0,0x24262a,...p,.27,.86,.2,.7);const s=face(-62);kit.plate(6,birch,[p[0]-.03,p[1]+1.0,p[2]+.07],s,.2,{pitch:.95,thick:.12,side:0,sideColor:0x222428});kit.disc(0,0x202227,[p[0]-.035,p[1]+1.006,p[2]+.078],s,.1,{pitch:.95})}
  // 返却の滑り台
  {const t=.14,c=[170.95,high,-200.75],E=(a,y,b)=>[c[0]+Math.cos(t)*a+Math.sin(t)*b,c[1]+y,c[2]-Math.sin(t)*a+Math.cos(t)*b];const w=.78,pk=0xee8a94
   kit.face(0,pk,[E(-w,1.02,.52),E(w,1.02,.52),E(w,.92,-.42),E(-w,.92,-.42)]);kit.face(0,pk,[E(-w,.80,.55),E(w,.80,.55),E(w,1.02,.52),E(-w,1.02,.52)]);kit.box(6,birch,...E(0,0,.02),w*2,.80,1.0,t);for(const y of [.30,.46])kit.box(0,0x6a5440,...E(0,y,.53),.9,.05,.02,t)
   for(const s of [-1,1])kit.face(6,birch,[E(s*w,.8,.52),E(s*w,1.02,.52),E(s*w,1.30,-.45),E(s*w,.8,-.45)]);kit.box(0,0x18130f,...E(0,.93,-.46),.42,.26,.04,t);kit.face(6,birch,[E(-w,1.34,-.44),E(w,1.34,-.44),E(w,1.22,-.95),E(-w,1.22,-.95)]);plush(...E(.05,.95,-.12),.055,[.93,.72,.85],[.95,.80,.88],t)}
  for(let t=-92;t<-46;t+=mobile?5:2.6)if(t<-88||t>-76)green.tuft(...N(t,7.72+rnd()*.35,high+.86),.36,.34,t%2?[.44,.6,.26]:[.28,.46,.16]);green.fig(...N(-75,7.9,high+.86),2.1,undefined,46);green.fig(...N(-48,8.2,high+.86),2.2,[.2,.42,.13],34);green.fig(...N(-92,7.9,high+.86),1.3,undefined,24)
  // 吊り下げの光の円盤と天井の植栽
  for(const [x,z,y,r,a]of [[165.9,-198.3,6.55,.92,0xd8c4e8],[170.4,-200.1,6.15,.72,0xe7d97a],[165.6,-190.2,6.5,.80,0xbfe6d4],[173.2,-188.6,6.35,.74,0xd9b8e2],[177.1,-189.8,6.75,.80,0xf0c2d8],[177.4,-193.6,6.05,.62,0xbfe3ae],[176.6,-196.1,6.2,.52,0xcdb7ea],[164.4,-194.2,6.1,.55,0xe8c477]]){
   kit.disc(19,a,[x,y,z],0,r,{pitch:-Math.PI/2,n:40});kit.wallRing(0,0x222326,{x,z},r-.01,r+.03,0,360,y-.01,y+.2,{step:12});for(let i=0;i<3;i++){const p=P({x,z},r*.8,i*120+15,y+.2);kit.rod(0,ink,p,[p[0],B.top-.1,p[2]],.005,.005,3)}
   for(let i=0,n=mobile?14:26;i<n;i++){const p=P({x,z},r+.04+rnd()*.13,i/n*360,y+.22+rnd()*.16);green.hang(...p,.30+rnd()*.28,i%5?[.22,.42,.13]:[.62,.55,.12],9)}}
  for(let i=0,n=mobile?36:84;i<n;i++){const p=P(B,2.76+rnd()*.42,i/n*360,B.top-.30-rnd()*.12);green.hang(...p,.45+rnd()*.5,i%7===3?[.60,.52,.14]:i%5===1?[.10,.52,.22]:[.24,.42,.14],15)}
  // 循環型エネルギー: 丸い植え床と二枚の札
  {const c={x:170.15,z:-195.7};kit.arc(6,birch,c,1.24,0,360,high,high+.44,{step:8});kit.ring(6,0xcfae7f,c,1.12,1.25,0,360,high+.44,{step:8});kit.ring(0,soil,c,0,1.14,0,360,high+.40,{step:12});green.palm(170.45,high+.4,-195.5,1.75,[.3,.5,.2]);for(let i=0;i<(mobile?7:15);i++){const p=P(c,.35+rnd()*.7,rnd()*360,high+.4);green.tuft(...p,.36,.36,[.16,.42,.14],26)}green.fig(170.3,high+.4,-196.25,1.15,[.24,.44,.14],30);green.fig(170.6,high+.4,-194.95,1.05,[.24,.44,.14],26)
   for(const [n,k,x,z,y,rx,ry]of [['energy',11,169.02,-195.95,1.22,.58,.60],['hydrogen',11,168.95,-195.42,.98,.40,.42]]){const p=at(n);kit.plate(k,birch,[x,high+y,z],-1.75,rx,{rx,ry,uv:p,power:2.35,roll:.12,thick:.03});for(const s of [-.09,.09])kit.box(1,wood,x+.05,high+.3,z+s,.045,y-.55,.045,0)}}
  // 台形の植え床
  {const [,x,z,w,d,a]=solids[2],q=(u,v,y)=>[x+Math.cos(a)*u+Math.sin(a)*v,high+y,z-Math.sin(a)*u+Math.cos(a)*v],F=[[-w/2,-d*.32],[w/2,-d/2],[w/2,d/2],[-w/2,d*.42]];F.forEach((p,i)=>{const n=F[(i+1)%4];kit.face(6,birch,[q(...p,.18),q(...n,.18),q(...n,.80),q(...p,.80)]);kit.face(9,0x2b2d30,[q(...p,0),q(...n,0),q(...n,.18),q(...p,.18)])});kit.face(0,soil,F.map(p=>q(...p,.76)));green.palm(...q(-.2,0,.76),1.75,[.3,.54,.17],12);green.palm(...q(.65,.05,.76),1.2,[.32,.55,.2],9);for(let i=0;i<7;i++)green.aloe(...q(-.95+i*.31,(i%2-.5)*.4,.76),.42)}
  // 都市模型と二面の映像
  {const [,x,z,w,d,a]=solids[3],q=(u,v,y)=>[x+Math.cos(a)*u+Math.sin(a)*v,high+y,z-Math.sin(a)*u+Math.cos(a)*v];kit.box(0,0x26272b,x,high+.86,z,w,.07,d,a);for(const u of [-1,0,1])for(const s of [-1,1]){kit.beam(1,pale,q(u*.95-.18,s*.42,0),q(u*.95+.1,s*.38,.86),.055,.055);kit.beam(1,pale,q(u*.95+.24,s*.42,0),q(u*.95-.04,s*.38,.86),.055,.055)}
   for(let i=0;i<(mobile?60:110);i++){const u=(rnd()-.5)*(w-.3),v=(rnd()-.5)*(d-.34),k=Math.exp(-((u+.35)**2*2.1+v*v*5)),h=.03+k*(.10+rnd()*.40)*(rnd()<.6?1:.4),s=.035+rnd()*.06;kit.box(0,0xeeeeec,...q(u,v,.93),s,h,s*(.8+rnd()*.7),a+(rnd()<.2?.5:0))}
   for(const s of [-1,1]){const p=q(.55,s*.66,1.04),y=s>0?.12:Math.PI+.12;kit.disc(12,0xffffff,p,y,.2,{rx:.15,ry:.105,pitch:.85,power:10,uv:at(s>0?'cityA':'cityB'),n:12});kit.disc(0,0x17181b,[p[0],p[1]-.012,p[2]],y,.2,{rx:.185,ry:.125,pitch:.85,power:8,n:12});for(const e of [-1,1]){const c=[p[0]+Math.cos(y)*e*.19,p[1],p[2]-Math.sin(y)*e*.19],f=[0,Math.cos(.85)*.13,-Math.sin(.85)*.13*Math.cos(y)];kit.rod(1,pale,[c[0],c[1]-f[1],c[2]-f[2]],[c[0],c[1]+f[1],c[2]+f[2]],.019,.019,7)}}
   const [,mx,mz,,ml]=solids[4];for(const [s,n]of [[-1,'cityA'],[1,'cityB']]){const c=[mx+.10,high+1.78,mz+s*.54];kit.disc(12,0xffffff,c,Math.PI/2-.0,.5,{rx:.50,ry:.33,power:40,uv:at(n),n:16});kit.box(0,0x17181b,mx+.05,c[1]-.37,c[2],.07,.74,1.06,0)}
   for(const s of [-1,0,1])kit.box(1,pale,mx-.03,high,mz+s*(ml/2-.05),.07,2.2,.07,0);for(const y of [.1,1.32,2.16])kit.box(1,pale,mx-.03,high+y,mz,.07,.07,ml,0)}
  // 素材の輪。十二の素材片
  {const c=[165.35,high+1.46,-189.12],q=(a,r,d=0)=>[c[0]-Math.cos(a)*r,c[1]+Math.sin(a)*r,c[2]-d],n=48,col=[0xd9d2c4,0x25262b,0xe9e4d8,0xb48a58,0x4c6a94,0x23304c,0x8f82b8,0xb9b2a4,0xc9d23a,0xe6c9c6,0xcdb48f,0x5a7aa6]
   for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,k=Math.floor(i/4);kit.face(k%5===3?21:0,col[k],[q(a,.72),q(b,.72),q(b,1.16),q(a,1.16)]);kit.face(6,0xd8b182,[q(a,1.16,.05),q(b,1.16,.05),q(b,1.27,.03),q(a,1.27,.03)]);kit.face(6,0xc79b69,[q(a,1.27,.03),q(b,1.27,.03),q(b,1.27,-.24),q(a,1.27,-.24)]);kit.face(6,0xd8b182,[q(a,.62,.05),q(b,.62,.05),q(b,.72,.04),q(a,.72,.04)]);kit.face(6,0xc79b69,[q(a,1.16,.05),q(b,1.16,.05),q(b,1.16,0),q(a,1.16,0)])}
   for(let i=0;i<12;i++){const a=i/12*Math.PI*2;kit.beam(0,0xefe9dd,q(a,.73,.006),q(a,1.15,.006),.012,.01)}kit.disc(0,0x14171b,q(0,0,.02),Math.PI,.62,{n:40});kit.disc(12,0x2c3a3c,q(0,0,.026),Math.PI,.52,{n:40,uv:at('mirror')});kit.disc(0,0x0c0d10,[c[0],c[1]+.57,c[2]-.05],Math.PI,.1,{rx:.10,ry:.026,power:6,n:12});for(const s of [-.7,.7])kit.box(6,birch,c[0]+s,high,c[2]+.06,.12,.36,.34,0)
   const bz=-188.62;kit.box(6,birch,165.1,high+.18,bz,4.1,.66,.05,0);kit.box(9,0x2b2d30,165.1,high,bz+.04,4.1,.18,.03,0);kit.face(0,soil,[[163.05,high+.8,bz],[167.15,high+.8,bz],[167.15,high+.8,-188.2],[163.05,high+.8,-188.2]]);for(let i=0;i<(mobile?6:12);i++)green.tuft(163.2+i*.34,high+.8,-188.43,.28,.32,[.24,.44,.16]);green.fig(163.6,high+.8,-188.45,1.9,[.17,.34,.12],38);green.palm(166.95,high+.8,-188.5,1.5,[.24,.5,.17],9)
   o('vision',11,163.9,high+2.35,-188.36,Math.PI,.92,.78,{power:2.25,sideColor:0xe0b7a6});o('harmony',11,163.15,high+1.62,-188.52,Math.PI,.52,.45,{power:2.3,sideColor:0xecc0b6})}
  // 水素のピンボール。縦の輪の内側が画面
  {const [,x,z,,,a]=solids[1],d=[Math.cos(a),-Math.sin(a)],s=[Math.sin(a),Math.cos(a)],c=[x-d[0]*.32,high+1.72,z-d[1]*.32],r=1.12,w=.31,q=(f,g,e)=>[c[0]+d[0]*Math.cos(f)*g+s[0]*e,c[1]+Math.sin(f)*g,c[2]+d[1]*Math.cos(f)*g+s[1]*e],f0=-2.25,f1=.98,n=26,[u0,v0,u1,v1]=at('pinball')
   for(let i=0;i<n;i++){const a0=f0+(f1-f0)*i/n,b0=f0+(f1-f0)*(i+1)/n,V=t=>v0+(v1-v0)*t;kit.face(i>1&&i<n-3?12:0,0x1c1c20,[q(a0,r,-w+.035),q(b0,r,-w+.035),q(b0,r,w-.035),q(a0,r,w-.035)],i>1&&i<n-3?[[u0,V((i-2)/(n-5))],[u0,V((i-1)/(n-5))],[u1,V((i-1)/(n-5))],[u1,V((i-2)/(n-5))]]:null)
    for(const e of [-1,1])kit.face(0,0x34353a,[q(a0,r-.055,w*e),q(b0,r-.055,w*e),q(b0,r+.20,w*e),q(a0,r+.20,w*e)]);for(const e of [-1,1])kit.face(0,0x26272b,[q(a0,r-.055,w*e),q(b0,r-.055,w*e),q(b0,r-.055,(w-.035)*e),q(a0,r-.055,(w-.035)*e)]);kit.face(0,0x222327,[q(a0,r+.2,-w),q(b0,r+.2,-w),q(b0,r+.2,w),q(a0,r+.2,w)])}
   for(const f of [f0,f1])kit.face(0,0x34353a,[q(f,r-.055,-w),q(f,r+.2,-w),q(f,r+.2,w),q(f,r-.055,w)])
   for(const f of [-.95,-.6,-.22,.18,.55])for(const e of [-1,1])kit.beam(1,pale,q(f,r+.02,(w+.03)*e),q(f,r+.62,(w+.03)*e),.055,.055);for(const e of [-1,1]){const t=q(-.95,r+.6,(w+.03)*e),b=q(.55,r+.62,(w+.03)*e);kit.beam(1,pale,[b[0],high,b[2]],b,.06,.06);for(const f of [-2.0,-1.55]){const p=q(f,r+.16,(w+.03)*e);kit.beam(1,pale,[p[0]-d[0]*.1,high,p[2]-d[1]*.1],p,.055,.055)}}
   const p=q(-2.12,r+.08,-w-.012);kit.disc(11,0x34353a,p,Math.atan2(-s[0],-s[1]),.09,{uv:at('marker')})}
  // 窓側の三連の映像と二台の操作台
  {const t=-15,p=N(t,4.2,high+1.42),s=at('triple');kit.disc(12,0xffffff,p,face(t),1,{rx:1.12,ry:.27,power:60,uv:s,n:16});const b=N(t,4.25,high+1.12);kit.box(0,0x25272b,...b,.05,.60,2.32,-t*rad)
   for(const [x,z,a,n]of [[172.55,-196.45,-.9,'cityA'],[172.95,-194.3,-1.5,'cityB']]){const yaw=face(a===-.9?-44:-4),R=[Math.cos(yaw),-Math.sin(yaw)],F=[Math.sin(yaw),Math.cos(yaw)],q=(u,v,y)=>[x+R[0]*u+F[0]*v,high+y,z+R[1]*u+F[1]*v];for(const u of [-.25,.25]){kit.beam(1,pale,q(u,.24,0),q(u,.17,.80),.045,.045);kit.beam(1,pale,q(u,-.24,0),q(u,-.2,1.05),.045,.045);kit.beam(1,pale,q(u,.24,.78),q(u,-.24,1.06),.045,.045);kit.beam(1,pale,q(u,.24,.02),q(u,-.24,.02),.045,.045)}for(const v of [[.24,.78],[-.24,1.06],[-.24,.02]])kit.beam(1,pale,q(-.25,...v),q(.25,...v),.045,.045);kit.disc(0,0x1d1f23,q(0,0,.94),yaw,.2,{rx:.235,ry:.25,pitch:1.03,power:14,n:12});kit.disc(12,0x23272b,q(0,.004,.95),yaw,.2,{rx:.18,ry:.12,pitch:1.03,power:14,n:12,uv:at('triple').map((v,i)=>i===2?at('triple')[0]+(at('triple')[2]-at('triple')[0])/3:v)})}}
 }
 // ── 出口 ──
 {const [a,b]=exitDoor,L=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);const e=[a[0]-.62,a[1]-1.10],m=Math.atan2(a[0]-e[0],a[1]-e[1]),Q=(f,y)=>[a[0]+(e[0]-a[0])*f,y,a[1]+(e[1]-a[1])*f]
  for(const f of [0,1]){const p=Q(f,0);kit.box(0,steel,p[0],high+.03,p[2],.06,2.32,.08,m)}for(const y of [high+.03,high+1.0,high+2.29]){const p=Q(.5,y);kit.box(0,steel,...p,.05,.07,Math.hypot(e[0]-a[0],e[1]-a[1]),m)}glass.face(0,0xffffff,[Q(0,high+.08),Q(1,high+.08),Q(1,high+2.3),Q(0,high+2.3)])
  kit.box(3,0x77797c,(a[0]+b[0])/2,high-.01,(a[1]+b[1])/2,L-.06,.016,.34,yaw)}
 return {kit,glass}
}
// ── 飲食「Oishii! Germany」と売店。展示室とは別の面群にし、視野の外では描かない ──
export function buildMeal(mobile){
 const kit=new Kit(),glass=new Kit(),green=plants(kit,2120,mobile?.6:1),rnd=random(2121)
 const o=bistro,y=o.y,top=o.top,honey=0xd6a566,oakTop=0xdcae70,slim=0xb98247,frame=0x6d716f,step=mobile?10:5
 const P=(r,t,h,c=o)=>{const [x,z]=polar(c,r,t);return [x,h,z]}
 const inward=(x,z,d)=>{const l=Math.hypot(o.x-x,o.z-z);return [x+(o.x-x)/l*d,z+(o.z-z)/l*d]}
 const angle=(x,z,c=o)=>Math.atan2(z-c.z,x-c.x)/rad
 // 床。売店側は舞台棟の円の中へ続く
 const shop=[...backWall,...Array.from({length:17},(_,i)=>polar(lounge,7.4,-13-i*8))]
 kit.poly(4,0xf6d9ae,shop,y-.005);kit.ring(4,0xf6d9ae,o,0,8.2,0,360,y,{step})
 kit.ring(4,0xd9d2c8,o,8.2,deck.r1,deck.a0,deck.a1,y,{step});kit.arc(1,0xa89880,o,deck.r1,deck.a0,deck.a1,-.03,y,{step})
 for(const t of [deck.a0,deck.a1])kit.face(1,0xa89880,[P(8.2,t,-.03),P(deck.r1,t,-.03),P(deck.r1,t,y),P(8.2,t,y)])
 // 窓の柱と小壁
 kit.arc(1,wood,o,8.05,-194.6,85.2,2.85,top,{step:mobile?10:5,out:-1})
 panes.forEach(([a,b,c,d],i)=>{
  const L=Math.hypot(c-a,d-b),yaw=-Math.atan2(d-b,c-a),[mx,mz]=inward((a+c)/2,(b+d)/2,.045),door=i===frontDoor
  const [nx,nz]=[mx-(a+c)/2,mz-(b+d)/2].map(v=>v/.045),q=(f,h,g=0)=>[a+(c-a)*f+nx*g,h,b+(d-b)*f+nz*g]
  for(const h of door?[2.25,2.55,2.85]:i===sideDoor?[y+.03,1.02,2.24,2.85]:[y+.03,2.2,2.85])kit.box(0,ink,mx,h-.035,mz,L,.07,.07,yaw)
  for(const f of [.02,.98,...(i===sideDoor?[.5]:[])]){const p=q(f,0,.045);kit.box(0,ink,p[0],y,p[2],.055,2.81,.07,yaw)}
  if(door)kit.box(1,wood,mx,2.27,mz,L-.1,.26,.1,yaw)
  if(door)for(const [e,f,g,h]of transoms)glass.face(0,0xffffff,[[e,2.55,f],[g,2.55,h],[g,2.85,h],[e,2.85,f]]);else glass.face(0,0xffffff,[q(0,y),q(1,y),q(1,2.85),q(0,2.85)])
  const slope={3:-1,12:-1,13:1,18:-1}[i];if(slope)kit.rod(0,ink,q(slope<0?.04:.96,2.8,.10),q(slope<0?.96:.04,y+.05,.10),.011,.011,4)
  const e=panes[i+1],x=e?(c+e[0])/2:c,z=e?(d+e[1])/2:d
  for(const [u,v]of i?[[x,z]]:[[a,b],[x,z]]){const [px,pz]=inward(u,v,.19);kit.box(1,wood,px,y,pz,.28,top-y,.2,-angle(u,v)*rad)}
 })
 for(const [a,b,c,d,e]of shopPanes){
  const L=Math.hypot(c-a,d-b),yaw=-Math.atan2(d-b,c-a),l=Math.hypot(lounge.x-(a+c)/2,lounge.z-(b+d)/2),n=[(lounge.x-(a+c)/2)/l,(lounge.z-(b+d)/2)/l],m=[(a+c)/2+n[0]*.045,(b+d)/2+n[1]*.045]
  for(const h of [y+.03,2.2,e])kit.box(0,ink,m[0],h-.035,m[1],L,.07,.07,yaw)
  for(const [x,z]of [[a,b],[c,d]]){kit.box(0,ink,x+n[0]*.045,y,z+n[1]*.045,.055,e-y,.07,yaw);if(L>1)kit.box(1,wood,x+n[0]*.2,y,z+n[1]*.2,.2,3.26,.28,yaw)}
  glass.face(0,0xffffff,[[a,y,b],[c,y,d],[c,e,d],[a,e,b]]);const f=(x,z,k)=>[x+n[0]*.04,k,z+n[1]*.04];kit.face(1,wood,[f(a,b,e),f(c,d,e),f(c,d,3.32),f(a,b,3.32)])
 }
 // 売店の奥の壁。上部の暗い帯に丸い吹出口
 const wallRun=[];backWall.slice(1).forEach(([c,d],i)=>{
  const [a,b]=backWall[i],L=Math.hypot(c-a,d-b),u=[(c-a)/L,(d-b)/L],n=[u[1],-u[0]],q=(s,h,g=0)=>[a+u[0]*s+n[0]*g,h,b+u[1]*s+n[1]*g]
  const panel=(s,e,l,h)=>kit.face(24,0x9b9994,[q(s,l),q(e,l),q(e,h),q(s,h)])
  if(i===2){
   const [s,e]=[.72,1.67],h=y+2.1,back=(v,k)=>q(v,k,-1.3);panel(0,s,y,3.3);panel(e,L,y,3.3);panel(s,e,h,3.3)
   for(const v of [s,e])kit.face(24,0xd9d6cf,[q(v,y),back(v,y),back(v,h),q(v,h)])
   kit.face(24,0xe6e3dc,[back(s,y),back(e,y),back(e,h),back(s,h)]);kit.face(3,0xb9b2a6,[q(s,y),q(e,y),back(e,y),back(s,y)]);kit.face(10,[1,.95,.86],[q(s,h),q(e,h),back(e,h),back(s,h)],Array(4).fill([.95,0]))
   for(const v of [s,e])kit.box(0,0x55565a,...q(v,y,.01),.05,2.13,.05,-Math.atan2(u[1],u[0]));kit.box(0,0x55565a,...q((s+e)/2,h,.01),e-s,.05,.05,-Math.atan2(u[1],u[0]))
  }else panel(0,L,y,3.3)
  kit.face(0,0x33302f,[q(0,2.42,.015),q(L,2.42,.015),q(L,2.92,.015),q(0,2.92,.015)]);kit.face(0,0x77716a,[q(0,2.65,.018),q(L,2.65,.018),q(L,2.69,.018),q(0,2.69,.018)])
  for(let s=.4;s<L-.2;s+=.8){const yaw=Math.atan2(n[0],n[1]);kit.disc(0,0xbab7b1,q(s,2.67,.022),yaw,.15,{n:mobile?10:18});kit.disc(0,0x4b4846,q(s,2.67,.03),yaw,.105,{n:mobile?10:18})}
  wallRun.push([a,b,c,d])
 })
 // 天井。斜めの梁が中央の筒へ巻き込む
 kit.poly(24,0xd9cfc0,shop,3.31,-1);kit.ring(6,honey,o,2.86,8.12,0,360,top,{step,up:-1})
 {const cut=t=>{const u=Math.cos(t*rad),v=Math.sin(t*rad);let r=6.2;for(const [a,b,c,d]of wallRun){const p=c-a,q=d-b,k=u*q-v*p,x=a-lounge.x,z=b-lounge.z;if(Math.abs(k)<1e-6)continue;const l=(x*q-z*p)/k,s=(x*v-z*u)/k;if(l>0&&s>=0&&s<=1)r=Math.min(r,l+.06)}return r}
  kit.ring(10,[1,.95,.85],lounge,cut,6.2,-134,-24,3.0,{step:mobile?8:4,up:-1});kit.arc(24,0xeae4da,lounge,6.2,-134,-24,2.98,3.31,{step:mobile?8:4})}
 kit.wallRing(1,wood,lounge,6.38,6.56,-116,-20,3.0,3.32,{step});kit.ring(1,wood,lounge,6.38,6.56,-116,-20,3.0,{step,up:-1})
 for(const [x,z]of stands)kit.box(1,wood,x,y,z,.5,3.0,.2,-standYaw*rad)
 for(let i=0,n=18;i<n;i++){
  const t=i/n*360+4;let r=7.98;while(r>4&&Math.hypot(P(r,t,0)[0]-lounge.x,P(r,t,0)[2]-lounge.z)<6.5)r-=.1
  const e=P(o.drum+.04,t+41,3.0),s=P(7.98,t,3.28),k=(7.98-r)/5.6,on=f=>s.map((v,j)=>v+(e[j]-v)*f);kit.beam(1,wood,on(k),e,.17,.66)
  // 隣の柱から主梁へ寄る短い梁
  const w=P(7.98,t-10,3.28);if(Math.hypot(w[0]-lounge.x,w[2]-lounge.z)>7.6&&k<.05)kit.beam(1,wood,w,on(.34),.13,.60)
 }
 // 筒は平らな板を18枚つないだ形
 for(let i=0;i<18;i++){const a=i*20,b=a+20,q=(r,t,h)=>P(r,t,h),c=[honey,0xcf9e5f,0xdbab6d][i%3];kit.face(6,c,[q(o.drum,b,2.67),q(o.drum,a,2.67),q(o.drum,a,4.0),q(o.drum,b,4.0)]);kit.face(6,honey,[q(o.drum+.08,a,2.67),q(o.drum+.08,b,2.67),q(o.drum+.08,b,top),q(o.drum+.08,a,top)]);kit.face(6,honey,[q(o.drum,a,2.67),q(o.drum,b,2.67),q(o.drum+.08,b,2.67),q(o.drum+.08,a,2.67)])}
 kit.ring(0,0x24211f,o,0,o.drum,0,360,3.97,{step:20,up:-1})
 for(let i=0,n=mobile?7:12;i<n;i++){
  const t=i/n*360+8,a=P(6.9,t,2.98),b=P(4.5,t+15,2.98);if(Math.hypot(a[0]-lounge.x,a[2]-lounge.z)<7.7)continue
  kit.beam(0,ink,a,b,.035,.03);for(const f of mobile?[.3]:[.12,.5,.88]){const p=a.map((v,j)=>v+(b[j]-v)*f),w=[p[0]+(rnd()-.5)*.09,p[1]-.23,p[2]+(rnd()-.5)*.09];kit.rod(0,ink,[p[0],p[1]-.05,p[2]],w,.038,.038,6);kit.disc(10,[1,.93,.80],[w[0],w[1]-.003,w[2]],0,.03,{pitch:-Math.PI/2,uv:[1.25,0,1.25,1],n:6})}
 }
 {const s=at('exitsign'),p=[163.55,2.52,-236.3];kit.disc(12,0xffffff,p,face(angle(p[0],p[2])),.13,{rx:.17,ry:.085,uv:s,power:12,n:8});kit.rod(0,ink,[p[0],2.6,p[2]],[p[0],2.92,p[2]],.008,.008,3)}
 // カウンター。縦桟は見える三面だけを作る
 const slat=(x,z,t,h0,h1,w=.036,d=.05)=>{const u=Math.cos(t),v=Math.sin(t),q=(i,j,h)=>[x+u*i-v*j,h,z+v*i+u*j];for(const [a,b]of [[[0,-w/2],[0,w/2]],[[-d,-w/2],[0,-w/2]],[[0,w/2],[-d,w/2]]])kit.face(1,slim,[q(...a,h0),q(...b,h0),q(...b,h1),q(...a,h1)])}
 const gap=mobile?.11:.07
 kit.wallRing(1,oakTop,o,bar.r0,bar.r1,bar.a0,bar.a1,1.01,bar.y,{step});kit.ring(1,slim,o,bar.r0,bar.r1,bar.a0,bar.a1,1.01,{step,up:-1})
 kit.arc(0,0x35241a,o,3.70,bar.a0,bar.a1,y,1.01,{step});kit.arc(1,slim,o,bar.r0+.03,bar.a0,bar.a1,y,1.01,{step,out:-1})
 for(let t=bar.a0+.4,s=gap/3.76/rad;t<bar.a1;t+=s)slat(...polar(o,3.77,t),t*rad,y,1.01)
 kit.face(1,oakTop,[P(bar.r0+.02,bar.a1-.1,y),P(3.80,bar.a1-.1,y),P(3.80,bar.a1-.1,1.01),P(bar.r0+.02,bar.a1-.1,1.01)])
 {const T=bar.tongue,n=T.length;let area=0;T.forEach(([a,b],i)=>{const [c,d]=T[(i+1)%n];area+=a*d-c*b});const g=area>0?1:-1
  kit.poly(1,oakTop,T,bar.y);kit.poly(1,slim,T,1.01,-1)
  T.forEach(([a,b],i)=>{
   const [c,d]=T[(i+1)%n],L=Math.hypot(c-a,d-b),u=[(c-a)/L,(d-b)/L],m=[u[1]*g,-u[0]*g];if(i===n-1)return
   kit.face(1,oakTop,[[a,1.01,b],[c,1.01,d],[c,bar.y,d],[a,bar.y,b]]);if(i===5)return
   const q=(s,k)=>[a+u[0]*s-m[0]*k,b+u[1]*s-m[1]*k],[e,f]=[q(0,.17),q(L,.17)];kit.face(0,0x35241a,[[e[0],y,e[1]],[f[0],y,f[1]],[f[0],1.01,f[1]],[e[0],1.01,e[1]]])
   for(let s=gap/2;s<L;s+=gap)slat(...q(s,.11),Math.atan2(m[1],m[0]),y,1.01)
  })}
 // 植栽台。縦桟の上から一枚板が帆のように巻き上がる
 {const c=planter,R=c.r,bump=(t,m,w)=>{const d=((t-m+540)%360)-180;return Math.exp(-((d/w)**2))},foot=t=>.52+.5*bump(t,20,60),side=t=>Math.abs(((t-45+540)%360)-180),chord=t=>side(t)<80?.43*Math.tan(side(t)*rad):9,rim=t=>side(t)<80?Math.min(1.18,.43/Math.cos(side(t)*rad)):1.18,crest=t=>.66+1.3*Math.exp(-((chord(t)/.72)**3))+.25*bump(t,0,50)
  const n=mobile?36:72,m=mobile?5:9,S=(t,f)=>{const [x,z]=polar(c,R+(rim(t)-R)*f**.62,t),h=foot(t);return [x,y+h+(crest(t)-h)*f**1.5,z]},base=kit.k.length,col=[.80,.55,.28]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n*360,f=j/m,p=S(t,f),a=S(t+2,f),b=S(t,Math.min(1,f+.05)),d=S(t,Math.max(0,f-.05)),u=a.map((v,e)=>v-p[e]),w=b.map((v,e)=>v-d[e]),k=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=-Math.hypot(...k)||1;kit.vertex(6,col,p,k.map(v=>v/l),[t*rad*R,p[1]])}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=base+i*(m+1)+j;kit.i.push(a,a+1,a+m+2,a,a+m+2,a+m+1)}
  kit.arc(0,0x35241a,c,R-.09,0,360,y,t=>y+foot(t),{step:mobile?15:7.5});for(let i=0,k=Math.round(R*2*Math.PI/gap);i<k;i++){const t=i/k*360;slat(...polar(c,R-.01,t),t*rad,y,y+foot(t)+.01)}
  kit.ring(5,soil,c,0,t=>Math.min(1.2,rim(t)+.32),0,360,y+.5,{step:15})
  const g=y+.48;green.umbrella(166.55,g,-229.66,2.4,[.17,.33,.12],13);green.umbrella(166.85,g,-229.4,1.85,[.15,.31,.12],10);green.umbrella(166.3,g,-230.0,1.7,[.19,.35,.13],9)
  for(const [x,z,h]of [[166.25,-229.2,.85],[166.15,-229.95,.8],[166.85,-230.35,.75],[166.6,-228.8,.7]]){green.broad(x,g,z,h,[.17,.38,.13],6);green.fig(x+.15,g,z+.1,h*1.1,[.18,.37,.13],9)}
  green.frond(166.45,g,-229.05,1.2,[.17,.36,.13],6);green.frond(167.1,g,-230.2,1.1,[.2,.4,.14],5);for(let i=0;i<9;i++){const [x,z]=polar(c,.95,100+i*27);green.cover(x,g,z,.4)}}
 // 客席
 const lite=mobile,set=([x,z,a,sides],c)=>{
  kit.box(1,c,x,y+.70,z,.72,.03,.72,-a*rad);kit.rod(0,0x17181a,[x,y+.02,z],[x,y+.70,z],.032,.032,5);kit.box(0,0x17181a,x,y+.002,z,.42,.018,.42,-a*rad)
  for(const k of sides){const t=(a+k*90)*rad;armchair(kit,x+Math.cos(t)*.62,y,z+Math.sin(t)*.62,t+Math.PI,{lite})}
 }
 tables.forEach(t=>set(t,0xc99255));deckTables.forEach(t=>set(t,0xc39a68));for(const [x,z,a]of stools)armchair(kit,x,y,z,(a+180)*rad,{high:true,lite,c:0x9a5f35})
 for(const l of benches)ribBench(kit,l,y,{pitch:mobile?.11:.062})
 // カウンターの上。商標の図は入れない
 {const h=bar.y,n=mobile?6:10,cup=(r,t,c,e=.11,w=.036)=>kit.lathe(0,c,...P(r,t,h),[[0,w*.8],[e,w]],n)
  for(const [x,z,k]of [[...polar(o,3.5,49),mobile?4:7],[...polar(o,3.52,40),1],[169.72,-228.42,1]])for(let i=0;i<k;i++)kit.lathe(0,0x1c1d1f,x,h+i*.021,z,[[0,0],[0,.17],[.018,.19],[.012,.17],[.01,0]],mobile?10:18)
  for(const [t,r]of [[136,3.6],[122,3.4],[74,3.66]]){cup(r,t,0xd8dcda,.13,.045);for(let i=0;i<6;i++){const a=P(r,t,h+.02),b=[a[0]+(rnd()-.5)*.07,h+.2+rnd()*.05,a[2]+(rnd()-.5)*.07];kit.rod(0,0xd6a85f,a,b,.004,.004,3)}}
  for(let i=0;i<(mobile?5:12);i++)cup(3.14+.1*(i%2),92+i*1.7,0xcfd6d8,.13,.03)
  {const t=76,a=P(3.3,t,h);kit.box(0,0x17181a,...a,.24,.36,.44,-t*rad);for(let i=-1;i<2;i++){const p=P(3.32,t+i*2.1,h+.36);kit.lathe(0,0x1f6b34,...p,[[0,.014],[.06,.016],[.11,.036],[.29,.036],[.30,0]],n)}}
  for(const [t,c]of [[60,0xc9675c],[54.5,0xdfe3e1]]){const p=P(3.3,t,h);kit.lathe(0,0xd8dcda,...p,[[0,.07],[.05,.07],[.06,.10],[.12,.112]],n);kit.lathe(0,c,p[0],h+.12,p[2],[[0,.112],[.12,.112],[.16,.09]],n);kit.lathe(0,0xc9cdcc,p[0],h+.28,p[2],[[0,.095],[.02,.095],[.03,0]],n)}
  // 盆の上のジョッキ
  for(const [x,z]of [[...polar(o,3.52,40)],[169.72,-228.42]])for(const [u,v]of [[-.05,.04],[.06,-.03]]){kit.lathe(0,0xb8701f,x+u,h+.02,z+v,[[0,.034],[.13,.040]],n);kit.lathe(0,0xf3efe4,x+u,h+.15,z+v,[[0,.040],[.03,.041],[.035,0]],n)}}
 // 売店の円い台。写真で読める商品だけを形にする
 const [tu,tv,tw,th]=at('price'),tag=(i,x,h,z,yaw)=>{const w=(tw-tu)/4,e=(th-tv)/2,u=tu+(i%4)*w,v=th-e-Math.floor(i/4)*e,R=[Math.cos(yaw),-Math.sin(yaw)],F=[Math.sin(yaw),Math.cos(yaw)],q=(a,b)=>[x+R[0]*a-F[0]*b*.3,h+b,z+R[1]*a-F[1]*b*.3];kit.face(11,0x1d3b2a,[q(-.05,0),q(.05,0),q(.05,.07),q(-.05,.07)],[[u,v],[u+w,v],[u+w,v+e],[u,v+e]])}
 const basket=(x,h,z,a,w=.34,d=.24,e=.13)=>{const u=Math.cos(a),v=Math.sin(a),q=(i,j,k,s=1)=>[x+u*i*w/2*s-v*j*d/2*s,k,z+v*i*w/2*s+u*j*d/2*s],C=[[-1,-1],[1,-1],[1,1],[-1,1]]
  C.forEach((p,i)=>{const r=C[(i+1)%4];kit.face(9,0xf1f1ed,[q(...p,h,.88),q(...r,h,.88),q(...r,h+e),q(...p,h+e)]);kit.beam(0,0xf4f4f1,q(...p,h+e),q(...r,h+e),.012,.02)});kit.face(0,0xe9e9e4,C.map(p=>q(...p,h+.004,.88)));return (i,j,k)=>q(i,j,h+k)}
 goods.forEach(([x,z,r],i)=>{
  const s=mobile?16:28;kit.lathe(1,0xd8b57e,x,y+.71,z,[[0,0],[0,r],[.035,r],[.035,0]],s);kit.lathe(1,0xcfaa74,x,y+.28,z,[[0,0],[0,r-.05],[.03,r-.05],[.03,0]],s)
  for(let j=0;j<4;j++){const a=(j*90+45)*rad,e=r-.10;kit.rod(1,0xb98b55,[x+Math.cos(a)*e,y,z+Math.sin(a)*e],[x+Math.cos(a)*e,y+.71,z+Math.sin(a)*e],.02,.02,5)}
  // 下の段は袋と箱
  for(let j=0;j<5;j++){const a=j*72*rad+i,e=r-.24,c=[0x1b1c1f,0xf0efea,0x1b1c1f,0xc8242b,0xe2b23c][j];if(j%2)kit.box(0,c,x+Math.cos(a)*e,y+.31,z+Math.sin(a)*e,.20,.12+.03*j,.15,-a);else kit.blob(21,c,x+Math.cos(a)*e,y+.41,z+Math.sin(a)*e,.12,{n:7,m:5,sy:.9})}
 })
 const h=y+.745
 // 柱に掛かる白いTシャツ(写真 05_025)。胸の文字は読めないため無地
 {const [x,z]=stands[1],a=standYaw*rad,u=[Math.cos(a),Math.sin(a)],n=[-u[1],u[0]],s=n[0]>0?1:-1,q=(i,k)=>[x+u[0]*i+n[0]*s*.115,k,z+u[1]*i+n[1]*s*.115];kit.face(21,0xeff0ee,[q(-.15,1.42),q(.15,1.42),q(.16,1.86),q(-.16,1.86)]);for(const e of [-1,1])kit.face(21,0xe6e8e6,[q(e*.15,1.70),q(e*.23,1.67),q(e*.24,1.76),q(e*.16,1.86)]);kit.beam(0,0x2a2b2d,q(-.14,1.875),q(.14,1.875),.012,.012)}
 {const [x,z]=goods[0],n=mobile?8:12,m=mobile?6:9,fur=0x8a4a1c,pad=0xb9713a,t=-150*rad,F=[Math.cos(t),Math.sin(t)],q=(f,s,u)=>[x+F[0]*f-F[1]*s,h+u,z+F[1]*f+F[0]*s],B=(c,p,r,sy=1,k=21)=>kit.blob(k,c,...p,r,{sy,n,m})
  B(0xe8eaea,q(0,0,.15),.125,1.15);B(fur,q(.01,0,.38),.125,.94);B(pad,q(.105,0,.345),.062,.8);B(0x4a2b1a,q(.155,0,.362),.026,.8)
  for(const s of [-1,1]){B(fur,q(-.01,s*.105,.475),.042);B(0xe8eaea,q(.03,s*.125,.19),.052,1.2);B(fur,q(.07,s*.145,.11),.045,1.2);B(fur,q(.13,s*.085,.055),.06,.9);B(pad,q(.185,s*.09,.06),.043,1.1);B(0x101012,q(.112,s*.04,.40),.011)}
  const yaw=Math.atan2(F[0],F[1]);{const p=q(.146,0,.165),w=(tw-tu)/4,e=(th-tv)/2;kit.disc(11,0xe8eaea,p,yaw,.045,{uv:[tu+3*w,tv,tu+4*w,tv+e],n:12,pitch:.12})}
  const L=basket(...[q(-.02,-.36,0)[0],h,q(-.02,-.36,0)[2]],t+.5,.32,.22),R=basket(...[q(-.02,.36,0)[0],h,q(-.02,.36,0)[2]],t-.5,.32,.22)
  for(let j=0;j<7;j++){const p=L(-.7+j*.23,.0,.05),w=R(-.7+j*.23,0,.05);kit.box(0,j%3===1?0x1d1e20:0xf3f3f0,...p,.022,.13,.17,-t-.5);kit.box(0,[0x1c1d1f,0xf3f3f0,0xc8242b,0xd7a77a,0xf3f3f0,0xe7b63a,0x1c1d1f][j],...w,.03,.11+.02*(j%3),.16,-t+.5)}}
 {const [x,z]=goods[1],yaw=Math.PI;for(const [dx,dz,l]of [[.38,-.05,.15],[.22,-.08,.19]]){kit.lathe(0,0xd5dcdc,x+dx,h,z+dz,[[0,.05],[.10,.058]],mobile?7:12);for(let j=0,m=mobile?9:18;j<m;j++){const a=j*2.4,e=.045*Math.sqrt(j/m),b=[x+dx+Math.cos(a)*e*1.7,h+l,z+dz+Math.sin(a)*e*1.7];kit.rod(0,l<.17?0xc49b63:[0x1b1c1f,0xc8242b,0xe7b63a][j%3],[x+dx+Math.cos(a)*e,h+.01,z+dz+Math.sin(a)*e],b,.004,.004,3);if(l>.17)kit.rod(0,0xf2f2ee,b,[b[0],b[1]+.015,b[2]],.005,.005,3)}}
  kit.box(1,0xc99255,x-.02,h,z+.20,.36,.03,.10,0);kit.box(0,0x17181a,x-.02,h+.03,z+.2,.44,.30,.02,0);for(const [u,v,w,e,c]of [[.16,.24,.10,.035,0x3b3d40],[.16,.19,.10,.035,0x3b3d40],[.16,.14,.10,.035,0x3b3d40],[.0,.16,.11,.10,0xe9e4d8],[-.13,.17,.05,.07,0xe7b63a],[-.15,.10,.05,.05,0xc8242b]])kit.box(0,c,x-.02+u,h+v,z+.182,w,e,.012,0)
  for(const [u,v,c,a]of [[-.02,-.13,0xbccad3,.1],[-.24,-.02,0xd2cfae,-.15]]){kit.box(0,c,x+u,h+.012,z+v,.17,.115,.012,a);kit.box(0,0xf3f3f0,x+u,h+.012,z+v+.012,.18,.125,.01,a)}
  ;[[0,.38,-.13],[1,.22,-.16],[2,-.02,-.34],[3,-.25,-.24],[4,-.2,.16]].forEach(([k,dx,dz])=>tag(k,x+dx,h,z+dz,yaw))}
 {const [x,z]=goods[2],yaw=Math.PI,q=basket(x-.18,h,z+.02,.2,.30,.24,.10);for(let j=0,m=mobile?6:12;j<m;j++){const p=q(j%2?.42:-.42,-.7+1.4*j/m,.02);kit.box(0,0xf1efe8,...p,.10,.17,.006,.2);kit.box(0,[0xe7b63a,0xc8242b,0x1b1c1f][j%3],p[0],p[1]+.01,p[2],.03,.20,.010,.2)}
  for(let j=0;j<4;j++)kit.box(21,j%2?0x232a45:0x1d2339,x+.2,h+j*.035,z+.03,.30-.01*j,.034,.26,.05*j);tag(5,x-.18,h,z-.2,yaw);tag(5,x+.2,h,z-.2,yaw)}
 // 東の両開き戸。会期写真と同じく開いたまま
 for(const l of leaves){const [a,b]=leaf(l),q=(f,k)=>[a[0]+(b[0]-a[0])*f,k,a[1]+(b[1]-a[1])*f];for(const f of [0,1])kit.beam(0,frame,q(f,y+.02),q(f,2.21),.07,.06);for(const [k,w]of [[y+.12,.2],[.94,.12],[2.16,.1]])kit.beam(0,frame,q(0,k),q(1,k),.055,w);kit.beam(0,0xb9bcbb,q(.04,1.02),q(.96,1.02),.10,.05);glass.face(0,0xffffff,[q(0,y+.1),q(1,y+.1),q(1,2.14),q(0,2.14)])}
 // 硝子の文字。外から読む向き
 {const [a,b,c,d]=panes[nameDoor],L=Math.hypot(c-a,d-b),u=[(a-c)/L,(b-d)/L],n=[(a+c)/2-o.x,(b+d)/2-o.z],l=Math.hypot(...n),q=(s,k)=>[(a+c)/2+u[0]*s+n[0]/l*.05,k,(b+d)/2+u[1]*s+n[1]/l*.05]
  const put=(name,w,k0,k1,dx=0)=>{const [u0,v0,u1,v1]=at(name);glass.face(2,0xffffff,[q(dx-w/2,k0),q(dx+w/2,k0),q(dx+w/2,k1),q(dx-w/2,k1)],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])}
  put('mealname',.98,2.24,2.82);put('mealtall',1.20,.12,1.76)}
 // 外の客席。日傘、立て看板、白い引出し台
 for(const [x,z]of shades){kit.lathe(21,0xe8ebec,x,y,z,[[2.14,1.42],[2.2,1.42],[2.72,.05],[2.78,0]],8);kit.rod(0,0xd3d5d4,[x,y,z],[x,y+2.7,z],.024,.024,6);kit.box(0,0x8c8e8f,x,y,z,.52,.07,.52,0)}
 boards.forEach(([x,z,a],i)=>{
  const n=[Math.cos(a*rad),Math.sin(a*rad)],r=[n[1],-n[0]],lean=.13,q=(s,k,f=0)=>[x+r[0]*s+n[0]*(f+.2-lean*k),y+k,z+r[1]*s+n[1]*(f+.2-lean*k)],back=(s,k)=>[x+r[0]*s-n[0]*(.2-lean*k),y+k,z+r[1]*s-n[1]*(.2-lean*k)]
  const quad=(k,c,s0,s1,h0,h1,f,uv)=>kit.face(k,c,[q(s0,h0,f),q(s1,h0,f),q(s1,h1,f),q(s0,h1,f)],uv&&[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]])
  quad(0,0xb7a36f,-.31,.31,.24,1.24,0);kit.face(0,0x2a2f3a,[back(-.31,.24),back(.31,.24),back(.31,1.24),back(-.31,1.24)]);for(const s of [-.24,.24]){kit.beam(0,0x1f3fa0,q(s,0),q(s,.25),.07,.03);kit.beam(0,0x1f3fa0,back(s,0),back(s,.25),.07,.03)}
  const s=at('mealboard'),cut=s[3]-(s[3]-s[1])*.36;if(i)quad(11,0x15171b,-.28,.28,.27,.88,.004,at('mealdish'));else quad(11,0x15171b,-.28,.28,.27,.88,.004,[s[0],s[1],s[2],cut]);quad(11,0x1f3fa0,-.28,.28,.88,1.21,.004,[s[0],cut,s[2],s[3]])})
 {const [x,z,a]=dresser;kit.box(0,0xe9e8e4,x,y,z,.42,.80,1.0,-a*rad);kit.box(0,0x1d1e20,x,y+.80,z,.46,.03,1.04,-a*rad);const n=[Math.cos(a*rad),Math.sin(a*rad)];for(const s of [-.25,.25])for(let j=0;j<3;j++)kit.box(0,0xf6f5f1,x+n[0]*.214-n[1]*s,y+.08+j*.24,z+n[1]*.214+n[0]*s,.012,.21,.45,-a*rad)}
 return {kit,glass}
}
// 外壁の窓を実際の開口にする。窓の外側の三角形だけを四辺で分け直し、位置・UV・棟番号は内挿する
export function openFacade(mesh){
 const g=mesh.geometry,names=Object.keys(g.attributes),index=g.index.array,p=g.attributes.position.array
 const holes=[],opening=(x0,z0,x1,z1,y0,y1)=>{const L=Math.hypot(x1-x0,z1-z0);holes.push({x0,z0,u:(x1-x0)/L,v:(z1-z0)/L,L,y0,y1})}
 for(const [,,,x0,z0,x1,z1,y0,y1]of windows)opening(x0,z0,x1,z1,y0,y1)
 const side=[[175.565,-196.111],[177.755,-196.893]]
 {const [[x,z],[c,d]]=side,L=Math.hypot(c-x,d-z);holes.push({x0:x,z0:z,u:(c-x)/L,v:(d-z)/L,L,y0:.95,y1:5.45,whole:true})}
 panes.forEach(([a,b,c,d],i)=>opening(a,b,c,d,-.03,i===frontDoor?2.24:2.85));for(const [a,b,c,d]of transoms)opening(a,b,c,d,2.55,2.85);for(const [a,b,c,d,e]of shopPanes)opening(a,b,c,d,-.03,e)
 const keep=[],extra=[],added=Object.fromEntries(names.map(n=>[n,[]]));let next=p.length/3,cut=0,area=0
 const value=(n,i)=>{const a=g.attributes[n],s=a.itemSize,o=[];for(let j=0;j<s;j++)o.push(a.array[i*s+j]);return o}
 const mix=(a,b,t)=>Object.fromEntries(names.map(n=>[n,a[n].map((v,i)=>n==='venue'?v:v+(b[n][i]-v)*t)]))
 const split=(poly,f)=>{const A=[],Z=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],u=f(a),v=f(b);(u>=0?A:Z).push(a);if(u===0&&v!==0)(u>=0?Z:A).push(a);if(u*v<0){const c=mix(a,b,u/(u-v));A.push(c);Z.push(c)}}return [A,Z]}
 for(let i=0;i<index.length;i+=3){
  const id=[index[i],index[i+1],index[i+2]],x=p[id[0]*3],z=p[id[0]*3+2]
  let polys=null
  if(x>145&&x<179&&z< -173.4&&z> -206.7||x>153&&x<177&&z< -220.9&&z> -239)for(const h of holes){
   if(Math.abs(x-h.x0)>3.2||Math.abs(z-h.z0)>3.2)continue
   const S=id.map(e=>{const dx=p[e*3]-h.x0,dz=p[e*3+2]-h.z0;return [dx*h.u+dz*h.v,Math.abs(dz*h.u-dx*h.v),p[e*3+1]]})
   if(S.some(s=>s[1]>.09)||Math.max(...S.map(s=>s[0]))<=.02||Math.min(...S.map(s=>s[0]))>=h.L-.02||Math.max(...S.map(s=>s[2]))<=h.y0+.02||Math.min(...S.map(s=>s[2]))>=h.y1-.02)continue
   polys??=[id.map(e=>Object.fromEntries(names.map(n=>[n,value(n,e)])))]
   const out=[],s=v=>(v.position[0]-h.x0)*h.u+(v.position[2]-h.z0)*h.v,edges=[v=>s(v),v=>h.L-s(v),v=>v.position[1]-h.y0,v=>h.y1-v.position[1]]
   for(let poly of polys){for(const e of edges){const [a,b]=split(poly,e);if(b.length>2)out.push(b);poly=a;if(poly.length<3)break}}
   polys=out
  }
  if(!polys){keep.push(...id);continue}
  cut++
  for(const poly of polys){for(const v of poly)for(const n of names)added[n].push(...v[n]);for(let j=2;j<poly.length;j++)extra.push(next,next+j-1,next+j);next+=poly.length}
 }
 if(!cut)throw Error('C03 外壁の窓が見つかりません')
 const out=g.clone()
 for(const n of names){const a=g.attributes[n],array=new a.array.constructor(a.array.length+added[n].length);array.set(a.array);array.set(added[n],a.array.length);out.setAttribute(n,new a.constructor(array,a.itemSize,a.normalized))}
 out.setIndex(new g.index.constructor(next>65535?new Uint32Array([...keep,...extra]):new Uint16Array([...keep,...extra]),1))
 out.boundingSphere=g.boundingSphere?.clone()||null;if(!out.boundingSphere)out.computeBoundingSphere()
 mesh.geometry=out;g.dispose()
 return {cut,triangles:(keep.length+extra.length)/3}
}
