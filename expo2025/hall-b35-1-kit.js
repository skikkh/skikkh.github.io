// B35-1 スシロー未来型万博店。形・印刷面・照り返しを同じ座標で組み立てる部品。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
import {foliage,cluster} from './hall-b35-1-print.js'
import {F,origin,toWorld,lanes,rows,boothZ,nook,windowX,front,north,south,screenZ} from './hall-b35-1-plan.js'
const {PI,cos,sin,hypot,min,max,abs,floor,ceil,round,exp}=Math
// 面の種類。20 は印刷、30 は自発光の表示面、40 は切り抜き、50 は光る切り抜き。
export const K={paint:0,metal:1,lamp:2,wood:3,post:4,vinyl:5,hide:6,cork:7,stone:8,leaf:9,moss:10,ceiling:11,sea:12,belt:13,slat:14,mat:15,wave:16,cup:17,night:18}
const step=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// 店内の配光。白熱色・レーンの桃色・LEDの青・窓の昼光を頂点ごとに求める。
export function lightAt(x,y,z,n){
 const [nx,ny,nz]=n,dining=z<screenZ
 let warm=dining?.52:.44
 warm*=1+.30*max(0,ny)-.42*max(0,-ny)
 warm*=1-.55*step(2.7,4.9,y)
 if(dining&&y<2.4){
  let pool=0
  for(const r of rows){const c=(r.x0+r.x1)/2-.08*r.aisle,k=round((z-north)/1.737+.5);if(k>0&&k<8)pool=max(pool,exp(-((x-c)**2/.42+(z-boothZ(k))**2/.17)))}
  warm+=pool*step(.25,.7,y)*(.14+.34*max(0,ny))
  if(y<F+.05)warm+=.10*(.5+.5*cos((z-north)*3.617))
 }
 let pink=0
 if(z>north-.1&&z<south+.7&&y<2.1)for(const l of lanes){
  const dx=l.x-x,dy=y-(F+1.02),d=hypot(dx,dy),q=hypot(dx,dy)||1
  const face=max(.22,(nx*dx-ny*dy)/q)
  pink=max(pink,1.05*exp(-((d/.62)**2))*face)
 }
 let blue=0
 if(z>screenZ-.4){
  const p=[nook.x0+.55-x,F+1.5-y,(nook.z0+nook.z1)/2-z],d=hypot(...p)||1
  blue=.95*exp(-((d/2.25)**2))*max(.3,(nx*p[0]+ny*p[1]+nz*p[2])/d+.35)
 }
 const side=z<11.45&&x>1?exp(-(windowX+.2-x)/1.9)*(.30+.70*max(0,nx))*(1-.35*step(3.9,5,y)):0
 const face=x>-2.3&&z>5?exp(-(front-z)/2.3)*(.34+.66*max(0,nz)):0
 return [min(1,warm),min(1,pink),min(1,blue),min(1,max(side,face))]
}
export function kit(mobile){
 let P=[],UV=[],C=[],S=[],R=[],L=[],I=[],marks=[]
 const parts=[],panes=[],prints=[]
 let M=[0,0,1,0,0,1],base=0
 let seed=351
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
 // 中央で折れた葉。d は葉先の向き、n は表の向き。
 function leaf(p,d,n,w,k){
  const l=hypot(...d)||1,e=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]],m=hypot(...e)||1
  const mid=.42,lift=.10*l,side=t=>[0,1,2].map(i=>p[i]+d[i]*mid+e[i]/m*w*t+n[i]*lift)
  const o=P.length/3,tip=[0,1,2].map(i=>p[i]+d[i]-n[i]*lift*.6),q=[p,side(-.5),tip,side(.5)]
  q.forEach((v,i)=>push(v,[.5,0,.5,1][i],[0,.42,1,.42][i],k,K.leaf,n))
  I.push(o,o+1,o+2,o,o+2,o+3)
 }
 function pane(a,b,c,d,kind=0){for(const p of [a,b,c,a,c,d]){const [X,Z]=toWorld(...place(p[0],p[2]));panes.push(X,p[1]+base,Z,kind)}}
 const glassWall=(x0,z0,x1,z1,y0,y1,kind=0)=>pane([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],kind)
 // 印刷面。同じ絵は番号を共有し、最後に1枚の画布へ詰める。
 const size=2048,scale=mobile?.5:1
 let sheet
 function print(w,h,draw,k=1){const r={w,h,draw,k};prints.push(r);return r}
 // 葉の房は客席と入口側で同じ2種類を使う。
 let sprigs
 const sprig=()=>sprigs||=[0,1].map(i=>print(200,420,foliage(i)))
 let clusters
 const clump=()=>clusters||=[0,1].map(i=>print(300,300,cluster(i)))
 function board(p0,p1,y0,y1,r,s=20,k=0xffffff){
  const o=P.length/3
  face([p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]],k,s,[[0,0],[1,0],[1,1],[0,1]])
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
   if(!best)throw Error('B35-1 の印刷面が1枚に収まりません')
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
  const list=parts.map(({name,g,glass,move})=>{const m=new T.Mesh(g,glass?clear:mat);m.name='B35-1 '+name;m.userData.group=35;if(glass)m.renderOrder=2;m.userData.move=move;return m})
  return {list,used,sheet,dispose(){sheet.dispose()}}
 }
 return {K,F,mobile,rand,at,frame,face,flat,wall,box,cushion,lathe,limb,path,leaf,pane,glassWall,print,sprig,clump,board,top,tilted,emit,emitGlass,finish,parts,prints,lift(y){base=y}}
}
const glazing=`
uniform float captureFloor;varying float paneV;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 vec2 c=vec2(cameraPosition.x-(${origin[0].toFixed(4)}),cameraPosition.z-(${origin[1].toFixed(4)}));
 vec2 q=vec2(c.x*${origin[2]}+c.y*${origin[3]},c.y*${origin[2]}-c.x*${origin[3]});
 // 外から見たときだけ空と広場を映す。店内からは素通しに近い。
 float outer=1.-step(-7.6,q.x)*step(q.x,7.6)*step(-14.2,q.y)*step(q.y,13.6);
 float f=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 vec3 r=reflect(-v,n);
 vec3 scene=mix(vec3(.21,.23,.20)*(1.-.92*night),atmosphere(r),smoothstep(-.03,.10,r.y));
 float day=(1.-night)*(1.-.7*after);
 // 0 外のガラス、1 店内の間仕切り、2 くもり板
 float outside=1.-step(.5,paneV),smoke=step(1.5,paneV);
 vec3 inner=mix(vec3(.30,.31,.29),vec3(.10,.085,.095),smoke);
 vec3 tint=mix(inner,scene,outside*outer);
 float a=mix(.05+.30*f+.50*smoke,mix(.06+.20*f,.10+.24*day+.52*f,outer),outside);
 gl_FragColor=vec4(haze(tint,P),a);
}`
const surface=`
uniform float captureFloor;uniform sampler2D paperS;
varying float finishV;varying vec3 roundV;varying vec4 lampV;
float hashS(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float cloudS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hashS(i),hashS(i+vec2(1.,0.)),f.x),mix(hashS(i+vec2(0.,1.)),hashS(i+1.),f.x),f.y);}
void main(){
 if(P.y<captureFloor)discard;
 float s=floor(finishV+.5);
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 if(dot(roundV,roundV)>.2){vec3 q=normalize(roundV);n=dot(q,v)<-.15?-q:q;}
 vec2 g=P.xz-vec2(${origin[0].toFixed(5)},${origin[1].toFixed(5)});
 vec2 h=vec2(g.x*${origin[2]}+g.y*${origin[3]},g.y*${origin[2]}-g.x*${origin[3]});
 vec3 base=col;
 float width=max(length(dFdx(U)),length(dFdy(U))),fine=1.-smoothstep(.003,.024,width);
 float near=1.-smoothstep(.004,.03,max(length(dFdx(P)),length(dFdy(P))));
 float day=(1.-night)*(1.-.45*dusk)*(1.-.75*after);
 vec4 l=lampV;
 vec3 lit=vec3(1.24,1.06,.84)*l.x+vec3(1.18,.60,.58)*l.y+vec3(.13,.45,1.10)*l.z+vec3(1.02,1.05,1.06)*l.w*day;
 vec3 extra=vec3(0.);
 vec3 r=reflect(-v,n);
 float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 // 10=苔と下地、9=葉
 if(s==2.){gl_FragColor=vec4(haze(base*1.55,P),1.);return;}
 // 夜だけ光る足元灯と軒の灯
 if(s==18.){gl_FragColor=vec4(haze(base*mix(.34,1.6,night),P),1.);return;}
 if(s==17.){
  // 提灯。縦の襞と、下から見た明るい口。
  float rib=.86+.14*abs(sin(U.x*75.4));
  vec3 c=base*mix(1.62,1.18,smoothstep(.25,1.,U.y))*mix(1.,rib,near);
  gl_FragColor=vec4(haze(c,P),1.);return;
 }
 if(s==1.){extra=lit*(.18+.5*rim)*smoothstep(-.3,.9,r.y);lit*=.8;}
 if(s==3.||s==4.){
  float line=floor(U.y/(s==4.?.4:.18)),row=hashS(vec2(line,7.));
  float fibre=cloudS(vec2(U.x*2.2+row*30.,U.y*(s==4.?46.:72.)))*.6+cloudS(vec2(U.x*.7+row*9.,U.y*19.))*.4;
  float ring=.5+.5*sin(26.*cloudS(vec2(U.x*.55+row*5.,U.y*5.5+row*3.)));
  base*=.90+.10*row+(s==4.?.26:.15)*(fibre-.5)*mix(.5,1.,fine)-(s==4.?.10:.05)*ring*mix(.4,1.,fine);
  extra=lit*.05*rim;
 }
 if(s==5.||s==6.){
  float cloud=cloudS(P.xz*13.+P.y*11.);
  base*=(s==5.?.90:.78)+(s==5.?.16:.36)*cloud+fine*.05*(hashS(floor(P.xy*900.))-.5);
  extra=lit*(s==5.?.045:.10)*(rim+pow(max(0.,r.y),6.)*.6);
 }
 if(s==7.){
  // コルクの床。粒の欠けた模様と 0.46m の割付け。
  float chip=cloudS(h*17.)*.6+cloudS(h*39.+4.)*.4,flake=smoothstep(.60,.74,cloudS(h*vec2(23.,31.)+9.));
  vec2 tile=vec2(h.x/.46,h.y/.46);
  base*=.80+.10*hashS(floor(tile))+.26*(chip-.4)+.20*flake*near;
  vec2 e=abs(fract(tile)-.5);base*=1.-.10*near*smoothstep(.488,.498,max(e.x,e.y));
  extra=lit*.05*(rim*2.+pow(max(0.,r.y),3.)*.2);
 }
 if(s==8.){
  // 入口の石目の床。0.9×0.45m を半枚ずらして敷く。
  float line=floor(h.y/.45);vec2 tile=vec2(h.x/.9+.5*mod(line,2.),h.y/.45);
  float blot=cloudS(h*2.3+floor(tile)*7.)*.6+cloudS(h*9.)*.4;
  base*=.62+.72*blot*(.86+.2*hashS(floor(tile)+3.));
  vec2 e=(.5-abs(fract(tile)-.5))*vec2(.9,.45);
  base*=1.-.35*near*(1.-smoothstep(.0015,.005,min(e.x,e.y)));
  extra=vec3(.12,.36,.85)*l.z*(.12+.9*rim)+lit*.10*rim;
 }
 if(s==9.){
  float vein=abs(U.x-.5);
  base*=.72+.42*U.y+.12*smoothstep(.0,.06,vein)*fine;
  lit*=.80+.35*abs(n.y);extra=base*vec3(.22,.24,.05)*l.x;
 }
 if(s==10.){
  float a=cloudS(U*5.3),b=cloudS(U*21.),c=cloudS(U*63.);
  base*=.38+.75*a*b+.42*c*mix(.4,1.,near);
  base=mix(base,base*vec3(1.35,1.18,.62),smoothstep(.55,.8,cloudS(U*2.1+5.)));
 }
 if(s==11.)lit*=.72;
 if(s==12.){
  // 三面のLED。映像作品は写さず、青い海中の明暗だけを静止して示す。
  float w1=.5+.5*sin(U.x*1.55+.9*sin(U.x*.62+1.3)),y=U.y;
  float e1=(y-.62-.62*w1)/.20,e2=(y-2.05+.70*w1)/.26,e3=(y-1.55-.35*sin(U.x*1.1+2.))/.5;
  float band=exp(-e1*e1)+.8*exp(-e2*e2)+.45*exp(-e3*e3);
  vec3 c=mix(vec3(.018,.085,.46),vec3(.05,.44,.98),clamp(band*.72+.16*cloudS(U*vec2(1.2,2.4)),0.,1.));
  c+=vec3(.12,.42,.40)*pow(clamp(band,0.,1.),3.);
  float pw=max(length(dFdx(U)),length(dFdy(U)))/.0125;
  vec2 dotp=fract(U/.0125)-.5;
  float led=mix(1.45*(1.-smoothstep(.20,.42,length(dotp))),.62,smoothstep(.25,.7,pw));
  gl_FragColor=vec4(haze(c*(.35+1.05*led),P),1.);return;
 }
 if(s==13.){
  float roll=mix(1.,.90+.10*abs(sin(U.x*78.5)),near);
  gl_FragColor=vec4(haze(base*roll*vec3(1.22,.98,1.04),P),1.);return;
 }
 if(s==14.){
  // 木製ブラインド。昼は羽根の隙間が明るい。
  float q=fract(U.y/.05),gap=smoothstep(.80,.92,q)*mix(.55,1.,near);
  base*=.70+.42*smoothstep(0.,.7,q);
  base*=1.-.25*near*(1.-smoothstep(.006,.014,abs(fract(U.x/.58)-.5)*.58));
  lit+=vec3(.85,.80,.70)*gap*day*.75-lit*gap*.35*(1.-day);
 }
 if(s==15.)base*=.72+.5*hashS(floor(h*170.))*near+.2*(1.-near);
 if(s==16.){
  // 木目の濃淡が波形に重なる壁。
  float y=U.y+.16*sin(U.x*1.25+.6)+.05*sin(U.x*3.1);
  float a=fract(y/.62);base*=mix(.78,1.05,smoothstep(0.,.95,a))*(.96+.08*cloudS(vec2(U.x*3.,U.y*70.)));
 }
 if(s>=20.){
  vec4 ink=texture2D(paperS,U);
  if(s>=40.){if(ink.a<.42)discard;ink.rgb/=max(ink.a,.01);}
  base*=ink.rgb;
  if(s>=30.&&s<40.){gl_FragColor=vec4(haze(base*1.12+vec3(.03)*rim,P),1.);return;}
  if(s>=50.){gl_FragColor=vec4(haze(base*mix(.92,1.35,night),P),1.);return;}
  lit*=1.06;
 }
 gl_FragColor=vec4(haze(max(base*lit+extra,vec3(0.)),P),1.);
}`
