// オーストラリア館（31群、31-4）の南の壁と大屋根。元はどちらも引き伸ばした写真を貼った面だった。
// 屋根: 大阪市の2025年の空中写真（1画素約0.4m）。白い膜が四つに分かれ、間に灰色の溝が三本、棟の長手に約3.1m間隔の細い継ぎ目がある。溝の深さは推定。
// 南の壁: 元の写真（30cmに約10画素）から、継ぎ目、三つの扉、庭の開口、搬入口の位置を読んだ。この面の写真は1点だけで、色は東西の壁とそろえた（未確認）。
// 開口の奥行きと、庭の壁の絵の細部は写真で読めない。葉の大きな絵と黄色い花、手前の植え込みという構成だけを写した。
import {part,registerPart} from './ext-c-one.js'
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
const W=[-136.3,-258.0],WE=[-106.1,-189.1],E=[-103.0,-254.7],EE=[-73.0,-186.4]
const topW=[[0,15.8],[25,12.85],[34.5,11.7],[50.1,10.9],[75.23,9.65]],topE=[[0,13.8],[18.2,11.7],[37.3,10.75],[58.6,9.72],[74.6,10.56]]
const LW=Math.hypot(WE[0]-W[0],WE[1]-W[1]),LE=Math.hypot(EE[0]-E[0],EE[1]-E[1])
const rise=(t,u)=>{for(let i=1;i<t.length;i++){const [p,y]=t[i-1],[q,z]=t[i];if(u<=q||i===t.length-1)return y+(z-y)*(Math.max(p,Math.min(q,u))-p)/(q-p)}}
const west=u=>[W[0]+(WE[0]-W[0])*u/LW,W[1]+(WE[1]-W[1])*u/LW],east=u=>[E[0]+(EE[0]-E[0])*u/LE,E[1]+(EE[1]-E[1])*u/LE]
// 溝の中心線。[西の壁の北端からの距離, 東の壁の北端からの距離]
export const gutters=[[32.4,17.0],[52.7,37.2],[73.5,58.3]]
export const south={a:WE,b:EE,top:[9.65,10.56],seams:[4.43,8.37,12.45,16.53,20.6,24.7,29.3],rows:[3.26,6.83],
 holes:[[2.49,3.77,0,3.15,'扉'],[6.28,7.56,0,3.15,'扉'],[10.1,11.4,0,3.15,'扉'],[12.5,24.62,1.23,6.17,'庭'],[24.78,29.17,0,6.76,'搬入口']]}
const D=[(WE[0]-W[0])/LW,(WE[1]-W[1])/LW],span=[E[0]-W[0],E[1]-W[1]],wide=D[0]*span[1]-D[1]*span[0],slip=span[0]*D[0]+span[1]*D[1]
const roofY=(x,z)=>{const a=x-W[0],b=z-W[1],s=(D[0]*b-D[1]*a)/wide,u=a*D[0]+b*D[1]-s*slip;return s<-.02||s>1.02||u<-.6||u>LW+.6?null:rise(topW,u)*(1-s)+rise(topE,u*LE/LW)*s}
const SL=Math.hypot(EE[0]-WE[0],EE[1]-WE[1]),SD=[(EE[0]-WE[0])/SL,(EE[1]-WE[1])/SL]
// 元の写真の面を外す。近景と、離れて見る軽い形の両方。
export function australiaCut(meshes){
 let done=0
 for(const m of meshes){
  if(!['3-31-0','2-1-0'].includes(m.userData.label)||m.userData.group!==31||m.userData.australiaCut)continue
  const p=m.geometry?.attributes?.position,ix=m.geometry?.index;if(!p?.array||!ix?.array)continue
  m.userData.australiaCut=true;const I=ix.array;let n=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const v=[0,1,2].map(k=>[p.getX(I[i+k])+m.position.x,p.getY(I[i+k])+m.position.y,p.getZ(I[i+k])+m.position.z]),e=v[1].map((q,j)=>q-v[0][j]),f=v[2].map((q,j)=>q-v[0][j])
   const N=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...N)||1
   const wall=v.every(q=>{const a=q[0]-WE[0],b=q[2]-WE[1],u=a*SD[0]+b*SD[1],o=-a*SD[1]+b*SD[0];return u>-.2&&u<SL+.2&&Math.abs(o)<.16})&&Math.abs(N[1])<.3*l
   const roof=Math.abs(N[1])>.5*l&&v.every(q=>{const y=roofY(q[0],q[2]);return y!==null&&Math.abs(q[1]-y)<.75})
   if(wall||roof){I[i+1]=I[i+2]=I[i];n++}
  }
  if(n)ix.needsUpdate=true;done+=n
 }
 return done
}
// 舞台の足元と斜路の側面に残る写真の面を、継ぎ目のある黒い化粧板にする。形はそのまま。
// 舞台の絵、内膜、床は元の材質の式が描いているので触らない。
export function australiaFront(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-31-0'&&m.userData.group===31);if(!base?.geometry?.index?.array||base.userData.australiaFront)return 0
 base.userData.australiaFront=true
 const p=base.geometry.attributes.position,I=base.geometry.index.array,ex=[-.99433920747,-.10625133529],fx=[.10625133529,-.99433920747],q0=base.position,P=[],C=[]
 let n=0
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1])continue
  const v=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])]),w=v.map(q=>{const a=q[0]+q0.x+102.96172333,b=q[2]+q0.z+254.71366882;return [a*ex[0]+b*ex[1],a*fx[0]+b*fx[1],q[1]+q0.y]})
  if(!w.every(([u,o,y])=>u>-.4&&u<34.2&&o>-14&&o<5&&y<16.1))continue
  const e=v[1].map((q,j)=>q-v[0][j]),f=v[2].map((q,j)=>q-v[0][j]),N=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...N);if(l<1e-9)continue
  if(!w.every(q=>q[2]<1.4)||w.every(q=>q[2]<.06))continue
  const c=[.020,.022,.026]
  for(const q of v){P.push(...q);C.push(...c)}
  I[i+1]=I[i+2]=I[i];n++
 }
 if(!n)return 0
 base.geometry.index.needsUpdate=true
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(Array.from({length:n*3},(_,i)=>i));g.computeVertexNormals()
 const mat=part(light.material(5,null,[1,1,1],true),'舞台');mat.side=T.DoubleSide
 const m=new T.Mesh(g,mat);m.name='オーストラリア館の舞台まわり';base.add(m);return n
}
const chance=s=>()=>(s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0,((s^s>>>14)>>>0)/4294967296)
registerPart('舞台',`
      float boardPx=max(fwidth(P.y),.0004),boardGap=(.5-abs(fract(P.y/.6)-.5))*.6;
      base*=(.93+.10*sampleGrit.r)*(1.-.35*step(P.y,1.4)*clamp((.004+.5*boardPx-boardGap)/boardPx,0.,1.));gloss=.05;`)
registerPart('白い板',`base*=(.95+.07*sampleGrit.r);base*=1.-.05*smoothstep(.42,.7,texture2D(grain,vec2((P.x+P.z*.2)*.19,P.y*.021)).g);gloss=.05;`)
registerPart('屋根の膜',`base*=.965+.035*sampleGrit.r;base*=1.-.05*smoothstep(.45,.75,texture2D(grain,P.xz*.031).g);gloss=.06;`)
registerPart('溝',`base*=.80+.28*texture2D(grain,P.xz*.21).r;gloss=.03;`)
registerPart('庭の壁',`base*=.93+.11*texture2D(grain,vec2((P.x+P.z)*.35,P.y*.35)).r;gloss=.03;`)
registerPart('葉の絵',`base*=.80+.34*texture2D(grain,vec2((P.x+P.z)*1.3,P.y*.45)).r;gloss=.02;`)
export function australiaBack(scene,light,ground){
 const kit=workbench(scene,light,'オーストラリア館の南の壁と大屋根',-104,-222,60,ground),r=chance(3104)
 // 大屋根
 const mix=(a,b,s)=>a.map((v,i)=>v+(b[i]-v)*s),point=(u,e,s,h)=>{const a=west(u),b=east(e),q=mix(a,b,s);return [q[0],rise(topW,u)*(1-s)+rise(topE,e)*s+h,q[1]]}
 const sheet=(A,B,n,h,color,kind)=>{ // A,B は [西,東] の距離。A から B までを張る。
  const P=[],F=[],m=11;for(let j=0;j<=n;j++)for(let i=0;i<=m;i++)P.push(point(A[0]+(B[0]-A[0])*j/n,A[1]+(B[1]-A[1])*j/n,i/m,h))
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=j*(m+1)+i;F.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)}
  kit.surface(P,F,color,kind)
 }
 const half=.65,edge=[[0,0],...gutters,[LW,LE]]
 for(let k=0;k<4;k++){
  const A=k?edge[k].map(v=>v+half):edge[k],B=k<3?edge[k+1].map(v=>v-half):edge[k+1]
  sheet(A,B,12,.05,0xf1f2ef,'屋根の膜')
  // 棟の長手の継ぎ目
  for(let i=1;i<10;i++){const s=i/10,n=6;for(let j=0;j<n;j++){const f=t=>point(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,s,.055);kit.pipe(f(j/n),f((j+1)/n),.022,0xdfe2e0,'普通',6)}}
 }
 for(const g of gutters){
  const A=g.map(v=>v-half),B=g.map(v=>v+half);sheet(A,B,1,-.42,0x9d9c95,'溝')
  for(const [e,s]of [[A,1],[B,-1]]){const P=[],F=[];for(let i=0;i<=11;i++)P.push(point(e[0],e[1],i/11,.05),point(e[0],e[1],i/11,-.42));for(let i=0;i<11;i++){const a=i*2;F.push(...(s>0?[a,a+1,a+2,a+2,a+1,a+3]:[a,a+2,a+1,a+2,a+3,a+1]))}kit.surface(P,F,0xc9cac5,'溝')
   for(let i=0;i<11;i++)kit.pipe(point(e[0],e[1],i/11,.06),point(e[0],e[1],(i+1)/11,.06),.05,0xd9dbd8,'普通',8)}
  for(const s of [0,1]){const p=point(A[0],A[1],s,0),q=point(B[0],B[1],s,0);kit.strip([p[0],p[2]],[q[0],q[2]],Math.min(p[1],q[1])-.45,Math.min(p[1],q[1])+.05,.08,0xd5d7d4)}
 }
 // 南の壁
 const at=(u,o)=>[WE[0]+SD[0]*u-SD[1]*o,WE[1]+SD[1]*u+SD[0]*o],line=(l,q,b,t,o,d,c,k)=>{if(q>l+.002&&t>b+.002)kit.strip(at(l,o),at(q,o),b,t,d,c,k)},side=(u,o,p,b,t,w,c,k)=>kit.strip(at(u,o),at(u,p),b,t,w,c,k)
 const top=u=>south.top[0]+(south.top[1]-south.top[0])*u/SL,H=south.holes,white=0xdbe2ec,joint=0xeceeec,black=0x20272b
 const cuts=[...new Set([0,SL,...H.flatMap(h=>[h[0],h[1]]),...south.seams])].filter(u=>u<=SL).sort((a,b)=>a-b)
 for(let i=1;i<cuts.length;i++){
  const l=cuts[i-1],q=cuts[i],m=(l+q)/2;let y=-.02;for(const h of H)if(h[0]<m&&m<h[1]){line(l,q,y,h[2],0,.08,white,'白い板');y=h[3]}
  line(l,q,y,Math.min(top(l),top(q))+.03,0,.08,white,'白い板')
 }
 const clear=(a,b,at2,flip)=>{ // 開口を避けた区間
  let list=[[a,b]];for(const h of H){const [lo,hi,from,to]=flip?[h[2],h[3],h[0],h[1]]:[h[0],h[1],h[2],h[3]];if(at2<from-.02||at2>to+.02)continue;list=list.flatMap(([p,q])=>[[p,Math.min(q,lo)],[Math.max(p,hi),q]].filter(([x,y])=>y-x>.02))}return list}
 for(const u of south.seams)for(const [b,t]of clear(0,top(u),u,true))line(u-.045,u+.045,b,t,.06,.045,joint)
 for(const y of south.rows)for(const [l,q]of clear(0,SL,y,false))line(l,q,y-.045,y+.045,.058,.04,joint)
 for(let i=0;i<8;i++){const l=SL*i/8,q=SL*(i+1)/8,a=at(l,.04),b=at(q,.04);kit.pipe([a[0],top(l)+.04,a[1]],[b[0],top(q)+.04,b[1]],.06,0xc9cecf,'普通',10)}
 for(const u of [0,SL])line(u-.07,u+.07,0,top(u),.04,.13,0xd3d7d7);line(0,SL,-.02,.10,.055,.04,0xaab0ae)
 // 三つの扉。黒い枠のガラス。中は暗く、写真では読めない。
 for(const [l,q,b,t,k]of H){
  if(k!=='扉')continue
  line(l,l+.06,b,t,.02,.13,black);line(q-.06,q,b,t,.02,.13,black);line(l,q,t-.07,t,.02,.13,black);line(l,q,b,b+.10,.02,.10,black);line(l+.06,q-.06,2.22,2.28,.02,.09,black)
  line(l+.06,q-.06,b+.1,t-.07,-.02,.02,0x2c363d,'ガラス');const p=at(q-.16,.10);kit.pipe([p[0],.85,p[1]],[p[0],1.45,p[1]],.014,0xc4c9ca,'鋼板',10);line(l-.02,q+.02,0,.02,.18,.3,0x8d908e)
 }
 // 庭の開口。白い腰壁の奥に植え込み、三方の壁に葉の大きな絵。
 {const [l,q,b,t]=H[3],back=-5
  line(l-.05,l,b,t+.33,.03,.14,black);line(l-.05,q,t,t+.05,.03,.14,black);line(l,q,t+.05,t+.33,.08,.16,0xf0f0ec);line(l,q,b-.05,b+.02,.0,.30,0xb9bfc0)
  for(const u of [16.53,20.6]){const p=at(u,-.02);kit.pipe([p[0],b,p[1]],[p[0],t,p[1]],.03,black,'普通',10)}
  line(l,q,0,t+.3,back-.05,.10,0x9b9a90,'庭の壁');side(l-.05,.0,back,0,t+.3,.10,0xb3b2a8,'庭の壁');side(q+.05,.0,back,0,t+.3,.10,0xc2c2b4,'庭の壁')
  const c=[at(l,0),at(q,0),at(q,back),at(l,back)];kit.slab(c,t,t+.1,0x575b60);kit.slab(c,-.02,.03,0x6f6d66)
  const face=[(x,y,e)=>{const p=at(l+x,back+.004+e);return [p[0],y,p[1]]},(x,y,e)=>{const p=at(l+.004+e,back+x);return [p[0],y,p[1]]},(x,y,e)=>{const p=at(q-.004-e,-x);return [p[0],y,p[1]]}],size=[q-l,-back,-back]
  const leaf=(f,x,y,len,ang,wide2,color,e)=>{const n=6,P=[],F=[],c1=Math.cos(ang),s1=Math.sin(ang);for(let i=0;i<=n;i++){const s=i/n,w=wide2*Math.sin(Math.PI*Math.min(1,.08+s*.92))*(1-.35*s),bend=len*.12*s*s;for(const g of [1,-1]){const a=len*s,o=g*w-bend;P.push(face[f](Math.max(.02,Math.min(size[f]-.02,x+a*c1-o*s1)),Math.max(.05,Math.min(t-.03,y+a*s1+o*c1)),e))}}
   for(let i=0;i<n;i++){const v=i*2;F.push(v,v+1,v+2,v+1,v+3,v+2)}kit.surface(P,F,color,'葉の絵')}
  const greens=[0x1e2f31,0x24393a,0x2c4238,0x18262c,0x35493a]
  let e=0;for(let f=0;f<3;f++){const n=f?9:19;for(let i=0;i<n;i++){const x=size[f]*(i+.2+.6*r())/n,y=.5+2.1*r(),fan=4+Math.floor(r()*4),lean=.6+1.9*r();for(let k=0;k<fan;k++)leaf(f,x,y,1.7+2.2*r(),lean+(k-fan/2)*.23,.09+.13*r(),greens[Math.floor(r()*5)],e+=.00012)}
   for(let i=0;i<n*2;i++){const x=size[f]*r(),y=1.3+2.7*r(),co=[0xb08c2c,0xc29a2e,0xa87324][Math.floor(r()*3)];for(let k=0;k<9;k++)leaf(f,Math.max(.1,x+.55*(r()-.5)),y+.7*(r()-.5),.13+.14*r(),6.28*r(),.05+.04*r(),co,e+=.00012)}}
  // 植え込み。種類は未確認。
  const P=[],F=[],col=[];line(l,q,.0,1.02,-1.7,.08,0x77746a);{const g=[at(l,-.2),at(q,-.2),at(q,-1.7),at(l,-1.7)];kit.slab(g,.9,.98,0x463b30)}
  for(let i=0;i<620;i++){const u=l+.1+(q-l-.2)*r(),o=-.3-1.25*r(),a=6.283*r(),tall=.45+.85*r(),out=.10+.28*r(),w=.022+.04*r(),p=at(u,o),x=Math.cos(a),z=Math.sin(a),h=.97,k=[0x4d6a30,0x3f5b2c,0x64793a,0x2f4826,0x7a4a35][Math.min(4,Math.floor(r()*4.35))],g=(s,m)=>[p[0]+x*out*s*s-z*w*m*Math.sin(Math.PI*(.1+.9*s)),h+tall*(s-.12*s*s),p[1]+z*out*s*s+x*w*m*Math.sin(Math.PI*(.1+.9*s))]
   const Q=[g(0,1),g(0,-1),g(.4,1),g(.4,-1),g(.75,1),g(.75,-1),g(1,0)];kit.surface(Q,[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6],k,'植え込み')}
 }
 // 搬入口。暗い枠、奥に白い小部屋と、その上の柵、鋼の階段、黄色い車止め。
 {const [l,q,b,t]=H[4],back=-5.5,steel=0x3a464e
  line(l,l+.11,b,t,.03,.16,black);line(q-.11,q,b,t,.03,.16,black);line(l,q,t-.11,t,.03,.16,black);line(l+.11,q-.11,t-.52,t-.11,-.12,.26,0xd9dcdb)
  line(l,q,0,t+.1,back-.05,.10,0xb7b2a4,'庭の壁');side(l-.03,-.05,back,0,t+.1,.06,0xb0b0aa,'庭の壁');side(q+.05,-.05,back,0,t+.1,.10,0xc4c0b2,'庭の壁')
  const c=[at(l,0),at(q,0),at(q,back),at(l,back)];kit.slab(c,t,t+.1,0x72767a);kit.slab(c,-.02,.03,0x9b9c98)
  const R=27.35;line(l,R,.03,2.75,-3.35,.10,0xdfe1e0,'白い板');side(R-.05,-3.35,back,.03,2.75,.10,0xd3d6d5,'白い板');kit.slab([at(l,-3.3),at(R,-3.3),at(R,back),at(l,back)],2.75,2.87,0xaeb3b4)
  line(25.95,26.85,.03,2.12,-3.28,.05,0xc9cdcd);line(25.92,25.95,.03,2.15,-3.27,.07,0x8d9599);line(26.85,26.88,.03,2.15,-3.27,.07,0x8d9599);line(26.70,26.74,.98,1.12,-3.23,.05,steel);line(25.45,25.65,1.35,1.62,-3.27,.06,steel)
  for(let u=l+.12;u<R;u+=.42)line(u-.013,u+.013,2.87,3.95,-3.4,.026,steel);for(const y of [3.4,3.93])line(l,R,y-.02,y+.02,-3.4,.04,steel)
  for(const u of [26.4,27.95]){const p=at(u,-2.9);kit.pipe([p[0],.03,p[1]],[p[0],t,p[1]],.075,steel,'普通',14)}
  for(let i=0;i<13;i++){const y=2.75-(i+1)*.2,o=-3.45,u=R+.02+i*.115;kit.slab([at(u,o),at(u+.20,o),at(u+.20,o-1),at(u,o-1)],y,y+.035,0x6d787e)}
  for(const o of [-3.42,-4.48]){const f=(s,h)=>{const p=at(R+1.55*s,o);return [p[0],2.75-2.65*s+h,p[1]]};kit.pipe(f(0,.0),f(1,.0),.07,steel,'普通',8);kit.pipe(f(0,1),f(1,1),.022,steel,'普通',8);for(let i=0;i<=5;i++)kit.pipe(f(i/5,0),f(i/5,1),.016,steel,'普通',8)}
  for(const [u,o]of [[25.2,-.75],[26.75,-2.3]]){const p=at(u,o);kit.pipe([p[0],.03,p[1]],[p[0],.92,p[1]],.06,0xd99a1c,'普通',16)}
 }
 const item=kit.end()
 for(const m of item.group.children){
  if(['白い板','屋根の膜','溝','庭の壁','葉の絵','ガラス'].includes(m.name))part(m.material,m.name)
  if(m.name==='植え込み'||m.name==='葉の絵')m.material.side=T.DoubleSide
 }
 return item
}
