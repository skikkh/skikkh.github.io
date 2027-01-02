// B25-2 グランドフードコート。形・印刷面・照り返しを同じ座標で組み立てる部品。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
import {F,origin,toWorld,toFront,turn,hall,left,back,counter,tubes,squares,facade} from './b25-grand-plan.js'
const {PI,cos,sin,hypot,min,max,abs,ceil,round,exp}=Math
// 面の種類。20 は印刷、30 は自発光の表示面、40 は切り抜き。
export const K={paint:0,metal:1,lamp:2,wood:3,screed:4,plastic:5,hedge:6,deck:7,carton:8,mat:9,lantern:10,tile:11,vinyl:5,outside:12}
const step=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const lamps=[...tubes.map(([s,t,y])=>[s,-t,y,1]),...squares.map(([s,t,y])=>[s,-t,y,1.5])]
const S=sin(turn),C=cos(turn)
// 店内の配光。白い直管と角形の灯、提供台の線状の灯、光る品書き、窓の昼光を頂点ごとに求める。
export function lightAt(x,y,z,n){
 const t=-z,[nx,ny,nz]=n,[a,q]=toFront(x,t)
 const kitchen=x<left.s-.1||t>back.t+.1&&x<back.s1,rear=x>8.45&&t>16.72||t>25.1
 let room=kitchen?.62:rear?.50:.58
 room*=1+.16*max(0,ny)-.34*max(0,-ny)
 room*=1-(kitchen||rear?.82:.34)*step(kitchen||rear?2.5:2.9,kitchen||rear?3.6:5.0,y)
 // 庇の下の外側と、灯の届きにくい台の前板
 if(q<.06)room*=.42
 else if(y<counter.under&&!kitchen&&(x<left.s+counter.over+.02&&t>left.t0&&nx>.7||t>back.t-counter.over-.02&&nz>.7))room*=.74
 if(ny>.4&&y<2){
  let sum=0
  for(const [u,v,w,k]of lamps){const h=w-y,d=(x-u)**2+(z-v)**2;if(d<30)sum+=k*h*h/(d+h*h)**2}
  room+=1.05*sum*ny
 }
 // 台の上の線状の灯
 let led=0
 const line=(px,pz,fx,fz)=>{
  const dx=px-x,dy=counter.led-y,dz=pz-z,d=hypot(dx,dy,dz)||1
  if(d>4)return
  const face=max(.12,(nx*dx+ny*dy+nz*dz)/d),ahead=dx*fx+dz*fz<.02?1:.45
  led=max(led,min(1,.40/max(.34,d))*face*exp(-d/1.9)*ahead*(y>counter.menu0?.25:1))
 }
 line(left.s+.03,-min(left.t1,max(left.t0,t)),1,0)
 line(min(back.s1,max(back.s0,x)),-back.t+.03,0,1)
 // 光る品書き
 let menu=0
 const glow=(px,pz,fx,fz)=>{
  const dx=px-x,dy=2.4-y,dz=pz-z,d=hypot(dx,dy,dz)||1
  if(d>5||dx*fx+dz*fz>.01)return
  menu=max(menu,.42*exp(-d/1.7)*max(.12,(nx*dx+ny*dy+nz*dz)/d))
 }
 for(const [,u,v]of left.menus)glow(left.s,-min(v,max(u,t)),1,0)
 for(const [,u,v]of back.menus)glow(min(v,max(u,x)),-back.t,0,1)
 // 窓。正面は庇の下、右はその先の空から。
 const low=1-.45*step(2.4,4.8,y)
 const front=q>-.1&&a>facade.glass-1.5?exp(-max(0,q)/3.6)*(.16+.30*max(0,nx*S+nz*C)+.12*max(0,ny))*low:0
 const side=t<hall.glassEnd+2&&t>7?exp(-max(0,hall.right-x)/3.6)*(.22+.46*max(0,nx)+.14*max(0,ny))*low:0
 return [min(1,room),min(1,led),min(1,menu),min(1,max(front,side)+.3*min(front,side))]
}
export function kit(mobile){
 let P=[],UV=[],C=[],S=[],R=[],L=[],I=[],marks=[]
 const parts=[],panes=[],prints=[]
 let M=[0,0,1,0,0,1],base=0
 let seed=252
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const place=(a,b)=>[M[0]+a*M[2]+b*M[4],M[1]+a*M[3]+b*M[5]]
 // a は手前から見て右、b は手前。区画ごとに原点と向きを置く。
 function at(a,b,angle,fn){
  const prev=M,[x,z]=place(a,b),c=cos(angle),s=sin(angle)
  M=[x,z,c*M[2]+s*M[4],c*M[3]+s*M[5],c*M[4]-s*M[2],c*M[5]-s*M[3]]
  fn();M=prev
 }
 function frame(m,fn){const prev=M;M=m;fn();M=prev}
 const turn=n=>[n[0]*M[2]+n[2]*M[4],n[1],n[0]*M[3]+n[2]*M[5]]
 function push(p,u,v,k,s,n,soft){
  const [x,z]=place(p[0],p[2]),y=p[1]+base,[X,Z]=toWorld(x,z),q=turn(n)
  P.push(X,y,Z);UV.push(u,v);C.push(k>>16&255,k>>8&255,k&255);S.push(s)
  for(const e of lightAt(x,y,z,q))L.push(round(255*e))
  if(soft){const l=hypot(...q)||1;R.push(round(127*(q[0]*origin[2]-q[2]*origin[3])/l),round(127*q[1]/l),round(127*(q[0]*origin[3]+q[2]*origin[2])/l))}
  else R.push(0,0,0)
 }
 const len=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 const flatNormal=(a,b,c)=>{const u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1;return n.map(e=>e/l)}
 function face(a,b,c,d,k,s=0,uv=null,ns=null){
  const n=P.length/3,q=d?[a,b,c,d]:[a,b,c]
  if(!uv){const u=len(a,b),v=d?len(a,d):len(b,c);uv=[[0,0],[u,0],[u,v],[0,v]]}
  const f=ns?null:flatNormal(a,b,c)
  q.forEach((p,i)=>push(p,uv[i][0],uv[i][1],k,s,ns?.[i]||f,!!ns))
  I.push(n,n+1,n+2);if(d)I.push(n,n+2,n+3)
 }
 // 上向き（up=1）か下向きの水平面。cell を渡すと光の変化に合わせて割る。
 function flat(a0,a1,b0,b1,y,k,s=0,up=1,cell=0){
  const nx=cell?max(1,round((a1-a0)/cell)):1,nz=cell?max(1,round((b1-b0)/cell)):1,n=P.length/3
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const a=a0+(a1-a0)*i/nx,b=b0+(b1-b0)*j/nz;push([a,y,b],a-a0,b-b0,k,s,[0,up,0])}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const m=n+j*(nx+1)+i;up>0?I.push(m,m+nx+1,m+nx+2,m,m+nx+2,m+1):I.push(m,m+nx+2,m+nx+1,m,m+1,m+nx+2)}
 }
 // 垂直な面。p0 から p1 は見る側から見て左から右。
 function wall(p0,p1,y0,y1,k,s=0,cell=0){
  const w=hypot(p1[0]-p0[0],p1[1]-p0[1]),nx=cell?max(1,round(w/cell)):1,ny=cell?max(1,round((y1-y0)/cell)):1,n=P.length/3
  const f=[-(p1[1]-p0[1])/w,0,(p1[0]-p0[0])/w]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const t=i/nx,y=y0+(y1-y0)*j/ny;push([p0[0]+(p1[0]-p0[0])*t,y,p0[1]+(p1[1]-p0[1])*t],w*t,y-y0,k,s,f)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const m=n+j*(nx+1)+i;I.push(m,m+1,m+nx+2,m,m+nx+2,m+nx+1)}
 }
 // 木目は長い辺に沿わせる。
 function box(a0,a1,y0,y1,b0,b1,k,s=0,open=''){
  if(a0>a1)[a0,a1]=[a1,a0]
  if(b0>b1)[b0,b1]=[b1,b0]
  const w=a1-a0,h=y1-y0,d=b1-b0,tall=h>w&&h>d
  const g=(a,b,c,e,u,v)=>face(a,b,c,e,k,s,tall?[[0,0],[0,u],[v,u],[v,0]]:u>=v?[[0,0],[u,0],[u,v],[0,v]]:[[0,0],[0,u],[v,u],[v,0]])
  if(!open.includes('s'))g([a0,y0,b1],[a1,y0,b1],[a1,y1,b1],[a0,y1,b1],w,h)
  if(!open.includes('n'))g([a1,y0,b0],[a0,y0,b0],[a0,y1,b0],[a1,y1,b0],w,h)
  if(!open.includes('e'))g([a1,y0,b1],[a1,y0,b0],[a1,y1,b0],[a1,y1,b1],d,h)
  if(!open.includes('w'))g([a0,y0,b0],[a0,y0,b1],[a0,y1,b1],[a0,y1,b0],d,h)
  if(!open.includes('t'))g([a0,y1,b1],[a1,y1,b1],[a1,y1,b0],[a0,y1,b0],w,d)
  if(!open.includes('b'))g([a0,y0,b0],[a1,y0,b0],[a1,y0,b1],[a0,y0,b1],w,d)
 }
 // 角を丸めた革張りの座面・背もたれ。
 function cushion(a0,a1,y0,y1,b0,b1,r,k,s=K.vinyl){
  if(a0>a1)[a0,a1]=[a1,a0]
  if(b0>b1)[b0,b1]=[b1,b0]
  if(mobile)return box(a0,a1,y0,y1,b0,b1,k,s,'b')
  const X=[a0,a0+r,a1-r,a1],Y=[y0,y0+r,y1-r,y1],Z=[b0,b0+r,b1-r,b1],lo=[a0+r,y0+r,b0+r],hi=[a1-r,y1-r,b1-r]
  const nrm=p=>{const n=p.map((v,i)=>v-min(hi[i],max(lo[i],v)));return hypot(...n)>1e-6?n:[0,1,0]}
  const at3=(i,j,l)=>{const p=[X[i],Y[j],Z[l]];const e=[i%3===0,j%3===0,l%3===0].filter(Boolean).length;if(e<2)return p;const c=p.map((v,m)=>min(hi[m],max(lo[m],v))),d=p.map((v,m)=>v-c[m]),t=r/hypot(...d);return c.map((v,m)=>v+d[m]*t)}
  const sheet=(f)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)];if(q.some((p,m)=>len(p,q[(m+1)%4])<1e-5&&len(p,q[(m+2)%4])<1e-5))continue
   face(...q,k,s,q.map(p=>[p[0]+p[2],p[1]]),q.map(nrm))}}
  sheet((i,j)=>at3(i,j,3));sheet((i,j)=>at3(3-i,j,0));sheet((i,j)=>at3(3,j,3-i));sheet((i,j)=>at3(0,j,i));sheet((i,j)=>at3(i,3,3-j))
 }
 // 回転体。[高さ, 半径, 色?]
 function lathe(a,b,profile,k,seg=8,s=0){
  if(mobile)seg=max(5,ceil(seg*.7))
  const n=P.length/3,d=profile.map((p,i)=>{const q=profile[max(0,i-1)],r=profile[min(profile.length-1,i+1)],y=r[0]-q[0],e=r[1]-q[1],l=hypot(y,e)||1;return [y/l,-e/l]})
  profile.forEach(([y,r,c=k],j)=>{for(let i=0;i<=seg;i++){const t=2*PI*i/seg;push([a+r*cos(t),y,b+r*sin(t)],i/seg,j/(profile.length-1),c,s,[d[j][0]*cos(t),d[j][1],d[j][0]*sin(t)],true)}})
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<seg;i++){const m=n+j*(seg+1)+i;I.push(m,m+seg+1,m+seg+2,m,m+seg+2,m+1)}
 }
 function limb(p,q,r0,r1,k,s=0,seg=6){
  const d=[0,1,2].map(i=>q[i]-p[i]),l=hypot(...d)||1,n=d.map(v=>v/l),h=abs(n[1])>.9?[1,0,0]:[0,1,0]
  let u=[n[1]*h[2]-n[2]*h[1],n[2]*h[0]-n[0]*h[2],n[0]*h[1]-n[1]*h[0]];const m=hypot(...u);u=u.map(v=>v/m)
  const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],o=P.length/3
  for(const [c,r,v]of [[p,r0,0],[q,r1,l]])for(let i=0;i<=seg;i++){const t=2*PI*i/seg,e=[0,1,2].map(j=>cos(t)*u[j]+sin(t)*w[j]);push(c.map((x,j)=>x+r*e[j]),i/seg*.2,v,k,s,e,true)}
  for(let i=0;i<seg;i++)I.push(o+i,o+i+1,o+seg+2+i,o+i,o+seg+2+i,o+seg+1+i)
 }
 const path=(pts,r,k,s=K.metal,seg=6)=>{for(let i=1;i<pts.length;i++)limb(pts[i-1],pts[i],r,r,k,s,seg)}
 function pane(a,b,c,d,kind=0){for(const p of [a,b,c,a,c,d]){const [X,Z]=toWorld(...place(p[0],p[2]));panes.push(X,p[1]+base,Z,kind)}}
 const glassWall=(x0,z0,x1,z1,y0,y1,kind=0)=>pane([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],kind)
 // 印刷面。同じ絵は番号を共有し、最後に1枚の画布へ詰める。
 const size=2048,scale=mobile?.5:1
 let sheet
 function print(w,h,draw,k=1){const r={w,h,draw,k};prints.push(r);return r}
 function board(p0,p1,y0,y1,r,s=20,k=0xffffff,u0=0,u1=1){
  const o=P.length/3
  face([p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]],k,s,[[u0,0],[u1,0],[u1,1],[u0,1]])
  marks.push([o,4,r])
 }
 function top(a0,a1,b0,b1,y,r,s=20){
  const o=P.length/3
  face([a0,y,b1],[a1,y,b1],[a1,y,b0],[a0,y,b0],0xffffff,s,[[0,0],[1,0],[1,1],[0,1]]);marks.push([o,4,r])
 }
 function tilted(a,b,c,d,r,s=20,k=0xffffff){const o=P.length/3;face(a,b,c,d,k,s,[[0,0],[1,0],[1,1],[0,1]]);marks.push([o,4,r])}
 function pack(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size*scale
  const ctx=pen(canvas.getContext('2d'),letters);ctx.scale(scale,scale)
  // 上端の輪郭を覚えて、最も低く置ける所から詰める。
  let line=[{x:0,y:0,w:size}],used=0
  for(const r of [...prints].sort((a,b)=>b.h*b.k-a.h*a.k||b.w*b.k-a.w*a.k)){
   const w=ceil(r.w*r.k)+4,h=ceil(r.h*r.k)+4
   let best=null
   for(let i=0;i<line.length;i++){
    const x=line[i].x;if(x+w>size)break
    let y=0;for(let j=i,rest=w;rest>0;j++){y=max(y,line[j].y);rest-=line[j].w}
    if(y+h<=size&&(!best||y<best.y))best={x,y}
   }
   if(!best)throw Error('B25-2 の印刷面が1枚に収まりません')
   const {x,y}=best,next=[]
   for(const q of line){const e=q.x+q.w;if(e<=x||q.x>=x+w){next.push(q);continue}if(q.x<x)next.push({x:q.x,y:q.y,w:x-q.x});if(e>x+w)next.push({x:x+w,y:q.y,w:e-x-w})}
   next.push({x,y:y+h,w});line=next.sort((a,b)=>a.x-b.x);used=max(used,y+h)
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x+2,y+2);ctx.scale((w-4)/r.w,(h-4)/r.h);r.draw(ctx,r.w,r.h);ctx.restore()
   const e=.75;r.at=[(x+2+e)/size,(w-4-2*e)/size,1-(y+h-2-e)/size,(h-4-2*e)/size]
  }
  sheet=new T.CanvasTexture(canvas);sheet.anisotropy=mobile?4:8;fixedPrint(sheet)
  return used
 }
 function emit(name,move=null){
  if(!I.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(C,3,true));g.setAttribute('finishS',new T.Uint8BufferAttribute(S,1))
  g.setAttribute('roundS',new T.Int8BufferAttribute(R,3,true));g.setAttribute('lampS',new T.Uint8BufferAttribute(L,4,true))
  g.setIndex(I);g.computeBoundingSphere()
  parts.push({name,g,marks,move});P=[];UV=[];C=[];S=[];R=[];L=[];I=[];marks=[]
 }
 function emitGlass(name,move=null){
  if(!panes.length)return
  const n=panes.length/4,p=new Float32Array(n*3),k=new Float32Array(n)
  for(let i=0;i<n;i++){p.set(panes.slice(4*i,4*i+3),3*i);k[i]=panes[4*i+3]}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('paneS',new T.BufferAttribute(k,1));g.computeBoundingSphere()
  parts.push({name,g,glass:true,move});panes.length=0
 }
 function finish(light){
  const used=pack()
  for(const {g,marks}of parts)if(marks){const u=g.attributes.uv.array;for(const [o,n,r]of marks){const [a,b,c,d]=r.at;for(let i=o;i<o+n;i++){u[2*i]=a+b*u[2*i];u[2*i+1]=c+d*u[2*i+1]}}}
  const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,paperS:{value:sheet}},
   vertexShader:'attribute float finishS;attribute vec3 roundS;attribute vec4 lampS;varying float finishV;varying vec3 roundV;varying vec4 lampV;\n'+vert.replace('U=uv;','U=uv;finishV=finishS;roundV=roundS;lampV=lampS;'),
   fragmentShader:varying+air+surface})
  const clear=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms},
   vertexShader:'attribute float paneS;varying float paneV;\n'+vert.replace('U=uv;','U=uv;paneV=paneS;'),fragmentShader:varying+air+glazing})
  clear.forceSinglePass=true
  const list=parts.map(({name,g,glass,move})=>{const m=new T.Mesh(g,glass?clear:mat);m.name='B25-2 '+name;m.userData.group=25;if(glass)m.renderOrder=2;m.userData.move=move;return m})
  return {list,used,sheet,dispose(){sheet.dispose()}}
 }
 return {K,F,mobile,rand,at,frame,face,flat,wall,box,cushion,lathe,limb,path,pane,glassWall,print,board,top,tilted,emit,emitGlass,finish,parts,prints,lift(y){base=y}}
}
const grain=`
float hashS(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float cloudS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hashS(i),hashS(i+vec2(1.,0.)),f.x),mix(hashS(i+vec2(0.,1.)),hashS(i+1.),f.x),f.y);}
`
const glazing=`
uniform float captureFloor;varying float paneV;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 float f=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 float day=(1.-night)*(1.-.7*after);
 // 0 窓と戸、1 冷蔵の棚
 vec3 tint=mix(vec3(.30,.33,.33)*(.25+.75*day),vec3(.32,.35,.36),paneV);
 gl_FragColor=vec4(haze(tint,P),.05+.34*f);
}`
const surface=grain+`
uniform float captureFloor;uniform sampler2D paperS;
varying float finishV;varying vec3 roundV;varying vec4 lampV;
void main(){
 if(P.y<captureFloor)discard;
 float s=floor(finishV+.5);
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 if(dot(roundV,roundV)>.2){vec3 q=normalize(roundV);n=dot(q,v)<-.15?-q:q;}
 vec2 g=P.xz-vec2(${origin[0].toFixed(5)},${origin[1].toFixed(5)});
 vec2 h=vec2(g.x*${origin[2].toFixed(7)}+g.y*${origin[3].toFixed(7)},g.y*${origin[2].toFixed(7)}-g.x*${origin[3].toFixed(7)});
 vec3 base=col;
 float near=1.-smoothstep(.004,.03,max(length(dFdx(P)),length(dFdy(P))));
 float fine=1.-smoothstep(.003,.024,max(length(dFdx(U)),length(dFdy(U))));
 float day=(1.-night)*(1.-.45*dusk)*(1.-.75*after);
 vec4 l=lampV;
 vec3 lit=vec3(1.17,1.17,1.12)*l.x+vec3(1.20,1.22,1.24)*l.y+vec3(1.25,1.02,.62)*l.z+vec3(1.10,1.16,1.22)*l.w*day;
 vec3 extra=vec3(0.),r=reflect(-v,n);
 float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 if(s==2.){gl_FragColor=vec4(haze(base*1.5,P),1.);return;}
 // 右側のガラスの外。写真に写らないので、空と地面の明るさだけを置く。
 if(s==12.){float u=smoothstep(.3,1.7,P.y);gl_FragColor=vec4(haze(mix(vec3(.46,.45,.42),vec3(.74,.80,.84),u)*(.03+.97*day),P),1.);return;}
 if(s==1.){extra=lit*(.16+.45*rim)*smoothstep(-.3,.9,r.y);lit*=.82;}
 if(s==3.){
  // 赤みのある集成材。細い板を継いだ目と、薄い艶。
  float line=floor(U.y/.075),row=hashS(vec2(line,7.)),part=floor(U.x/.62+row*3.);
  float fibre=cloudS(vec2(U.x*2.4+row*30.+part*5.,U.y*76.))*.6+cloudS(vec2(U.x*.8+row*9.,U.y*22.))*.4;
  base*=.84+.20*hashS(vec2(part,line+3.))*mix(.5,1.,near)+.22*(fibre-.5)*mix(.4,1.,fine);
  extra=lit*(.035+.20*rim);
 }
 if(s==4.){
  // 磨いたコンクリートの床。まだらな色むらと、灯の縦に伸びた映り込み。
  float a=cloudS(h*.42),b=cloudS(h*1.9+7.),c=cloudS(h*9.+3.),d=hashS(floor(h*230.));
  base*=.80+.24*a+.12*b+.06*c+.05*(d-.5)*near;
  base=mix(base,base*vec3(1.05,1.,.90),smoothstep(.45,.8,b));
  float gloss=smoothstep(.25,.95,r.y)*.10+.55*rim;
  extra=(lit*.30+vec3(.10,.10,.095))*gloss*(.55+.6*cloudS(h*vec2(3.,.7)));
 }
 if(s==5.)extra=lit*(.04+.16*rim+.10*pow(max(0.,r.y),8.));
 if(s==6.){
  // 人工の葉を敷き詰めた壁。
  float a=cloudS(U*26.),b=cloudS(U*61.+5.),c=cloudS(U*7.);
  float leaf=mix(.42,.30+.95*a*b+.35*smoothstep(.62,.9,b),mix(.35,1.,near));
  base*=leaf*(.72+.5*c);
  lit*=.62;
 }
 if(s==7.){
  // 折板の天井。山と谷。
  float q=abs(fract(U.x/.33)-.5)*2.;
  base*=mix(.80,.58+.46*smoothstep(.25,.62,q),mix(.4,1.,near));
 }
 if(s==8.)base*=.88+.16*cloudS(U*9.)+.05*sin(U.y*820.)*fine;
 if(s==9.){
  float q=fract(U.x/.028);
  base*=.62+.55*hashS(floor(U*210.))*near+.30*smoothstep(.2,.5,q)*(1.-smoothstep(.7,.95,q))*near;
 }
 if(s==10.){
  // 提灯。横の骨と、薄く灯った胴。
  float rib=.90+.10*abs(sin(U.y*47.1));
  gl_FragColor=vec4(haze(base*(lit*.62+vec3(.34,.33,.30))*mix(1.,rib,near),P),1.);return;
 }
 if(s==11.){vec2 e=abs(fract(U/vec2(.9,.6))-.5);base*=1.-.10*near*smoothstep(.490,.498,max(e.x,e.y));extra=lit*.04*rim;}
 if(s>=20.){
  vec4 ink=texture2D(paperS,U);
  if(s>=40.){if(ink.a<.42)discard;ink.rgb/=max(ink.a,.01);}
  base*=ink.rgb;
  if(s>=30.&&s<40.){gl_FragColor=vec4(haze(base*1.10+vec3(.03)*rim,P),1.);return;}
  lit*=1.05;
 }
 gl_FragColor=vec4(haze(max(base*lit+extra,vec3(0.)),P),1.);
}`
