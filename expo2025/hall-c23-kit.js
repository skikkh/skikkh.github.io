// C23 コモンズ-B　館内の組立部品。形・印刷面・通行域を同じ座標で作る。
// 館の座標: x は正面西端から東へ、z は正面の壁芯から外向き（館内は負）、y は会場の高さ。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
export const F=.02,W=72.6,D=43.3
export const origin=[-168.12694,-133.28406,.996685,.081366]
export const toWorld=(x,z)=>[origin[0]+x*origin[2]-z*origin[3],origin[1]+x*origin[3]+z*origin[2]]
export const toHall=(X,Z)=>{const a=X-origin[0],b=Z-origin[1];return [a*origin[2]+b*origin[3],b*origin[2]-a*origin[3]]}
const {PI,cos,sin,hypot,min,max,abs,floor,ceil,round}=Math
// 面の種類。10番台は床と布地、20番台は印刷、30番台は表示器、40番台は切り文字。
export const K={paint:0,metal:1,lamp:2,wood:5,carpet:7,polish:8,deck:9,turf:10,lit:13,bamboo:15,slat:16,weave:18,thatch:19,cloth:12,leaf:14,carve:17,plank:11}
const SHEETS=4,CELL=.1,X0=-1,Z0=-44,NX=750,NZ=460
export function kit(mobile){
 let P=[],UV=[],C=[],S=[],R=[],I=[]
 const parts=[],glass=[],shade=[],stops=[],sheets=[]
 let M=[0,0,1,0,0,-1]
 let seed=23
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const hall=(a,b)=>[M[0]+a*M[2]+b*M[4],M[1]+a*M[3]+b*M[5]]
 // a は見る人の右、b は奥。入れ子の座標で各区画を組む。
 function at(a,b,angle,fn){
  const prev=M,[x,z]=hall(a,b),c=cos(angle),s=sin(angle)
  M=[x,z,c*M[2]+s*M[4],c*M[3]+s*M[5],c*M[4]-s*M[2],c*M[5]-s*M[3]]
  fn();M=prev
 }
 function frame(m,fn){const prev=M;M=m;fn();M=prev}
 function push(p,u,v,k,s,n){
  const [x,z]=hall(p[0],p[2]),[X,Z]=toWorld(x,z)
  P.push(X,p[1],Z);UV.push(u,v);C.push(k>>16&255,k>>8&255,k&255);S.push(s)
  if(!n){R.push(0,0,0);return}
  const a=n[0]*M[2]+n[2]*M[4],b=n[0]*M[3]+n[2]*M[5],l=hypot(a,n[1],b)||1
  R.push(round(127*(a*origin[2]-b*origin[3])/l),round(127*n[1]/l),round(127*(a*origin[3]+b*origin[2])/l))
 }
 const len=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 function face(a,b,c,d,k,s=0,uv=null,ns=null){
  const n=P.length/3,q=d?[a,b,c,d]:[a,b,c]
  if(!uv){const u=len(a,b),v=d?len(a,d):len(b,c);uv=[[0,0],[u,0],[u,v],[0,v]]}
  q.forEach((p,i)=>push(p,uv[i][0],uv[i][1],k,s,ns?.[i]))
  I.push(n,n+1,n+2);if(d)I.push(n,n+2,n+3)
 }
 function stop(a0,a1,b0,b1){stops.push([[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(p=>hall(...p)))}
 function ring(a,b,r){stops.push({c:hall(a,b),r})}
 function blob(a0,a1,b0,b1,e=.2,f=.42){
  const q=[[a0-e,b0-e,0,0],[a1+e,b0-e,1,0],[a1+e,b1+e,1,1],[a0-e,b1+e,0,1]].map(([a,b,u,v])=>[...toWorld(...hall(a,b)),u,v])
  shade.push({q,w:e/(a1-a0+2*e),h:e/(b1-b0+2*e),f})
 }
 function flat(a0,a1,b0,b1,y,k,s=0,uv){face([a0,y,b0],[a1,y,b0],[a1,y,b1],[a0,y,b1],k,s,uv)}
 function box(a0,a1,y0,y1,b0,b1,k,s=0,free=false){
  if(a0>a1)[a0,a1]=[a1,a0]
  if(b0>b1)[b0,b1]=[b1,b0]
  face([a0,y0,b0],[a1,y0,b0],[a1,y1,b0],[a0,y1,b0],k,s)
  face([a1,y0,b1],[a0,y0,b1],[a0,y1,b1],[a1,y1,b1],k,s)
  face([a0,y0,b1],[a0,y0,b0],[a0,y1,b0],[a0,y1,b1],k,s)
  face([a1,y0,b0],[a1,y0,b1],[a1,y1,b1],[a1,y1,b0],k,s)
  flat(a0,a1,b0,b1,y1,k,s)
  if(y0>F+.02)flat(a0,a1,b0,b1,y0,k,s)
  if(!free&&y0<1.45&&y1>F+.2){stop(a0,a1,b0,b1);if(y0<F+.05&&y1-y0<2.6&&a1-a0<7&&b1-b0<7)blob(a0,a1,b0,b1)}
 }
 // 上から照らされる壁。uv は端からの長さと上端からの下がり。
 function wall(a0,b0,a1,b1,y0,y1,k,s=K.lit){
  const w=hypot(a1-a0,b1-b0),h=y1-y0
  face([a0,y0,b0],[a1,y0,b1],[a1,y1,b1],[a0,y1,b0],k,s,[[0,h],[w,h],[w,0],[0,0]])
 }
 function poly(points,y,k,s=0){
  const c=points.reduce((v,p)=>[v[0]+p[0]/points.length,v[1]+p[1]/points.length],[0,0]),n=P.length/3
  push([c[0],y,c[1]],c[0],c[1],k,s)
  for(const p of points)push([p[0],y,p[1]],p[0],p[1],k,s)
  points.forEach((_,i)=>I.push(n,n+1+i,n+1+(i+1)%points.length))
 }
 // 回転体。折れの浅い所だけ法線をつなぎ、平らな天面と角は残す。
 function lathe(a,b,profile,k,seg=10,s=0,ratio=1){
  if(mobile&&seg>7)seg=max(6,floor(seg*.75))
  const d=profile.slice(1).map((p,i)=>{const y=p[0]-profile[i][0],r=p[1]-profile[i][1],l=hypot(y,r)||1;return [y/l,-r/l]})
  const mix=(i,j)=>{const p=d[i],q=d[j];return q&&p[0]*q[0]+p[1]*q[1]>.5?[p[0]+q[0],p[1]+q[1]]:p}
  const ring=([y,r])=>Array.from({length:seg},(_,i)=>{const t=2*PI*i/seg;return [a+r*cos(t),y,b+r*ratio*sin(t)]})
  let old=ring(profile[0])
  for(let j=1;j<profile.length;j++){
   const [,r,c=k]=profile[j],now=ring(profile[j]),lo=mix(j-1,j-2),hi=mix(j-1,j),n=(q,i)=>{const t=2*PI*i/seg;return [q[0]*cos(t),q[1],q[0]*sin(t)/ratio]}
   for(let i=0;i<seg;i++){
    const m=(i+1)%seg
    if(r<1e-5)face(old[i],old[m],now[i],null,c,s,null,[n(lo,i),n(lo,m),n(hi,i+.5)])
    else if(profile[j-1][1]<1e-5)face(old[i],now[m],now[i],null,c,s,null,[n(lo,i+.5),n(hi,m),n(hi,i)])
    else face(old[i],old[m],now[m],now[i],c,s,null,[n(lo,i),n(lo,m),n(hi,m),n(hi,i)])
   }
   old=now
  }
 }
 // 曲がりのつながった管。首・鼻・枝に使い、両端は丸く閉じる。
 function tube(points,radii,k,s=0,seg=9,ratio=1){
  if(mobile)seg=max(6,floor(seg*.75))
  const pts=[],rs=[],steps=mobile?2:3,n=points.length,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
  for(let i=0;i<n-1;i++)for(let j=0;j<steps;j++){const q=[max(0,i-1),i,i+1,min(n-1,i+2)],t=j/steps;pts.push([0,1,2].map(a=>cr(...q.map(e=>points[e][a]),t)));rs.push(max(.002,cr(...q.map(e=>radii[e]),t)))}
  pts.push(points[n-1]);rs.push(radii[n-1])
  const unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const dir=i=>unit([0,1,2].map(a=>pts[min(pts.length-1,i+1)][a]-pts[max(0,i-1)][a]))
  let u=null;const rows=[]
  pts.forEach((p,i)=>{
   const d=dir(i);if(!u)u=abs(d[0])>.9?[0,1,0]:[1,0,0]
   const e=u[0]*d[0]+u[1]*d[1]+u[2]*d[2];u=unit(u.map((x,a)=>x-e*d[a]));const w=cross(d,u)
   const put=(o,r,f,g)=>rows.push(Array.from({length:seg},(_,j)=>{const t=2*PI*j/seg,v=u.map((x,a)=>cos(t)*x+sin(t)*w[a]*ratio);return {p:v.map((x,a)=>p[a]+o*d[a]+r*x),n:v.map((x,a)=>f*x+g*d[a])}}))
   if(i===0){put(-rs[0]*.6,rs[0]*.02,.1,-1);put(-rs[0]*.38,rs[0]*.68,.7,-.7)}
   put(0,rs[i],1,0)
   if(i===pts.length-1){put(rs[i]*.38,rs[i]*.68,.7,.7);put(rs[i]*.6,rs[i]*.02,.1,1)}
  })
  let v=0;for(let i=1;i<rows.length;i++){const h=.02+len(rows[i][0].p,rows[i-1][0].p);for(let j=0;j<seg;j++){const m=(j+1)%seg,q=[rows[i-1][j],rows[i-1][m],rows[i][m],rows[i][j]],w=6.28*rs[0]/seg;face(...q.map(o=>o.p),k,s,[[j*w,v],[(j+1)*w,v],[(j+1)*w,v+h],[j*w,v+h]],q.map(o=>o.n))}v+=h}
 }
 function ball(a,y,b,ra,ry,rb,k,s=0,seg=9){
  const rows=seg>8?6:4,q=[]
  for(let i=0;i<=rows;i++){const t=-PI/2+PI*i/rows;q.push([y+ry*sin(t),max(0,ra*cos(t))])}
  q[0][1]=0;q[rows][1]=0
  lathe(a,b,q,k,seg,s,rb/ra)
 }
 // 向きのある先細りの棒。人台、動物、枝に使う。
 function limb(p,q,r0,r1,k,s=0,seg=6){
  const d=[0,1,2].map(i=>q[i]-p[i]),l=hypot(...d)||1,n=d.map(v=>v/l)
  const h=abs(n[1])>.9?[1,0,0]:[0,1,0]
  let u=[n[1]*h[2]-n[2]*h[1],n[2]*h[0]-n[0]*h[2],n[0]*h[1]-n[1]*h[0]];const m=hypot(...u);u=u.map(v=>v/m)
  const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]
  const at=(o,r,i)=>{const t=2*PI*i/seg;return [0,1,2].map(j=>o[j]+r*(cos(t)*u[j]+sin(t)*w[j]))}
  const nr=i=>{const t=2*PI*i/seg;return [0,1,2].map(j=>cos(t)*u[j]+sin(t)*w[j])}
  for(let i=0;i<seg;i++)face(at(p,r0,i),at(p,r0,i+1),at(q,r1,i+1),at(q,r1,i),k,s,null,seg>4?[nr(i),nr(i+1),nr(i+1),nr(i)]:null)
  for(const [o,r]of [[p,r0],[q,r1]])if(r>.012)for(let i=1;i<seg-1;i++)face(at(o,r,0),at(o,r,i),at(o,r,i+1),null,k,s)
 }
 const rod=(p,q,w,k,s=K.metal)=>limb(p,q,w*.6,w*.6,k,s,4)
 function pane(a0,a1,y0,y1,b0,b1,lid=true){
  const add=(...v)=>{for(const i of [0,1,2,0,2,3]){const p=v[i],[X,Z]=toWorld(...hall(p[0],p[2]));glass.push(X,p[1],Z)}}
  add([a0,y0,b0],[a1,y0,b0],[a1,y1,b0],[a0,y1,b0])
  if(b1===undefined)return
  add([a0,y0,b1],[a1,y0,b1],[a1,y1,b1],[a0,y1,b1])
  add([a0,y0,b0],[a0,y0,b1],[a0,y1,b1],[a0,y1,b0])
  add([a1,y0,b0],[a1,y0,b1],[a1,y1,b1],[a1,y1,b0])
  if(lid)add([a0,y1,b0],[a1,y1,b0],[a1,y1,b1],[a0,y1,b1])
 }
 // 印刷面。番号だけを面へ持たせ、全部そろってから高さ順に画布へ詰める。
 const size=2048,scale=mobile?.5:1,prints=[],e0=1.5
 function print(w,h,draw,keep=false){
  const area=w*h,r={i:prints.length/1000,w,h,draw,k:keep||area<6e4?1:area<15e4?.86:.76,u0:0,u1:1,v0:0,v1:1}
  prints.push(r);return r
 }
 function pack(){
  let s,row
  for(const r of [...prints].sort((a,b)=>b.h*b.k-a.h*a.k)){
   const w=ceil(r.w*r.k),h=ceil(r.h*r.k)
   row=null
   for(const o of sheets)for(const q of o.rows)if(!row&&q.x+w<=size&&q.h>=h)row=q
   if(!row){
    s=sheets.find(o=>o.y+h<=size)
    if(!s){
     const canvas=document.createElement('canvas');canvas.width=canvas.height=size*scale
     const ctx=pen(canvas.getContext('2d'),letters);ctx.scale(scale,scale)
     sheets.push(s={canvas,ctx,y:0,rows:[],i:sheets.length})
    }
    s.rows.push(row={s,x:0,y:s.y,h});s.y+=h
   }
   const {ctx,i}=row.s,x=row.x,y=row.y
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y);ctx.scale(w/r.w,h/r.h);r.draw(ctx,r.w,r.h);ctx.restore()
   row.x+=w;r.page=i;r.at=[(x+e0)/size,(w-2*e0)/size,1-(y+h-e0)/size,(h-2*e0)/size]
  }
 }
 // p0 は見る人の左端、p1 は右端。screen は自発光の表示面。
 function board(p0,p1,y0,y1,r,screen=false,k=0xffffff){
  face([p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]],k,(screen?30:20)+r.i,[[r.u0,r.v0],[r.u1,r.v0],[r.u1,r.v1],[r.u0,r.v1]])
 }
 function top(a0,a1,b0,b1,y,r,k=0xffffff){
  face([a0,y,b0],[a1,y,b0],[a1,y,b1],[a0,y,b1],k,20+r.i,[[r.u0,r.v0],[r.u1,r.v0],[r.u1,r.v1],[r.u0,r.v1]])
 }
 function emit(name){
  if(!I.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(C,3,true))
  g.setAttribute('finish',new T.Uint8BufferAttribute(S,1));g.setAttribute('smoothB',new T.Int8BufferAttribute(R,3,true))
  g.setIndex(I);g.computeBoundingSphere()
  const marks=[];S.forEach((s,i)=>{if(s>=20)marks.push(i,round((s%10)*1000))})
  parts.push([name,g,marks]);P=[];UV=[];C=[];S=[];R=[];I=[]
 }
 function finish(light){
  pack()
  for(const [,g,marks]of parts){
   const u=g.attributes.uv.array,f=g.attributes.finish.array
   for(let i=0;i<marks.length;i+=2){const n=marks[i],r=prints[marks[i+1]],[a,b,c,d]=r.at;u[2*n]=a+b*u[2*n];u[2*n+1]=c+d*u[2*n+1];f[n]=floor(f[n]/10)*10+r.page}
  }
  const maps=sheets.map(({canvas})=>{const t=new T.CanvasTexture(canvas);t.anisotropy=mobile?4:8;fixedPrint(t);return t})
  while(maps.length<SHEETS)maps.push(maps[0])
  const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,
   uniforms:{...light.uniforms,...Object.fromEntries(maps.map((t,i)=>['paperB'+i,{value:t}]))},
   vertexShader:'attribute float finish;attribute vec3 smoothB;varying float finishB;varying vec3 roundB;\n'+vert.replace('U=uv;','U=uv;finishB=finish;roundB=smoothB;'),fragmentShader:varying+air+surface})
  const list=parts.map(([name,g])=>{const m=new T.Mesh(g,mat);m.name='C23 '+name;m.userData.group=35;return m})
  if(shade.length){
   const p=[],u=[],m=[],ix=[]
   for(const {q,w,h,f}of shade){
    const n=p.length/3
    for(const [X,Z,a,b]of q){p.push(X,F+.009,Z);u.push(a,b);m.push(w,h,f)}
    ix.push(n,n+1,n+2,n,n+2,n+3)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
   g.setAttribute('edgeB',new T.Float32BufferAttribute(m,3));g.setIndex(ix);g.computeBoundingSphere()
   const soft=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms},
    vertexShader:'attribute vec3 edgeB;varying vec3 edgeC;\n'+vert.replace('U=uv;','U=uv;edgeC=edgeB;'),
    fragmentShader:varying+`uniform float captureFloor;varying vec3 edgeC;
    void main(){if(P.y<captureFloor)discard;
     vec2 d=min(U,1.-U)/max(edgeC.xy,vec2(.001));
     float a=smoothstep(0.,1.15,d.x)*smoothstep(0.,1.15,d.y);
     gl_FragColor=vec4(vec3(.035,.036,.042),a*edgeC.z);}`})
   const s=new T.Mesh(g,soft);s.name='C23 什器の接地影';s.userData.group=35;list.push(s)
  }
  if(glass.length){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(glass,3));g.computeBoundingSphere()
   const clear=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms},vertexShader:vert,
    fragmentShader:varying+air+`uniform float captureFloor;
    void main(){if(P.y<captureFloor)discard;
     vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P),r=reflect(-v,n);
     float f=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
     vec3 c=mix(vec3(.50,.52,.53),vec3(.92,.93,.92),smoothstep(.55,.95,abs(r.y)));
     gl_FragColor=vec4(haze(c,P),.075+.5*f);}`})
   clear.forceSinglePass=true
   const m=new T.Mesh(g,clear);m.name='C23 展示台の透明板';m.userData.group=35;m.renderOrder=2;list.push(m)
  }
  return {list,dispose(){for(const t of new Set(maps))t.dispose()}}
 }
 // 体の半径を含めて10cm格子へ。開いた範囲だけを通す。
 function access(rooms,radius=.2){
  const grid=new Uint8Array(NX*NZ).fill(1)
  const each=(x0,x1,z0,z1,fn)=>{
   for(let j=max(0,floor((z0-Z0)/CELL));j<=min(NZ-1,ceil((z1-Z0)/CELL));j++)
    for(let i=max(0,floor((x0-X0)/CELL));i<=min(NX-1,ceil((x1-X0)/CELL));i++)fn(X0+i*CELL,Z0+j*CELL,j*NX+i)
  }
  for(const [x0,x1,z0,z1]of rooms)each(x0,x1,z0,z1,(x,z,n)=>{if(x>=x0-1e-6&&x<=x1+1e-6&&z>=z0-1e-6&&z<=z1+1e-6)grid[n]=0})
  for(const s of stops){
   if(s.r){const [x,z]=s.c,r=s.r+radius;each(x-r,x+r,z-r,z+r,(u,v,n)=>{if(hypot(u-x,v-z)<r)grid[n]=1});continue}
   const xs=s.map(p=>p[0]),zs=s.map(p=>p[1]),r=radius
   const area=s.reduce((a,p,i)=>{const q=s[(i+1)%4];return a+p[0]*q[1]-q[0]*p[1]},0),o=area>0?1:-1
   each(min(...xs)-r,max(...xs)+r,min(...zs)-r,max(...zs)+r,(x,z,n)=>{
    let inside=true,d=9
    for(let i=0;i<4;i++){
     const p=s[i],q=s[(i+1)%4],ex=q[0]-p[0],ez=q[1]-p[1],l=ex*ex+ez*ez||1e-9
     if(o*(ex*(z-p[1])-ez*(x-p[0]))<0)inside=false
     const t=min(1,max(0,((x-p[0])*ex+(z-p[1])*ez)/l));d=min(d,hypot(x-p[0]-t*ex,z-p[1]-t*ez))
    }
    if(inside||d<r)grid[n]=1
   })
  }
  return {grid,NX,NZ,CELL,X0,Z0,free(x,z){
   const i=Math.round((x-X0)/CELL),j=Math.round((z-Z0)/CELL)
   return i>=0&&j>=0&&i<NX&&j<NZ&&!grid[j*NX+i]
  }}
 }
 return {F,K,mobile,rand,hall,at,frame,face,stop,ring,blob,flat,box,wall,poly,lathe,tube,ball,limb,rod,pane,print,board,top,emit,finish,access,stops,parts,sheets}
}
// 館内は常時点灯。上向きの面、壁のスポット、床への照明の映り込みを分ける。
const surface=`
uniform float captureFloor;
uniform sampler2D ${Array.from({length:SHEETS},(_,i)=>'paperB'+i).join(',')};
varying float finishB;varying vec3 roundB;
float grainB(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float cloudB(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grainB(i),grainB(i+vec2(1.,0.)),f.x),mix(grainB(i+vec2(0.,1.)),grainB(i+1.),f.x),f.y);}
void main(){
 if(P.y<captureFloor)discard;
 float s=floor(finishB+.5);
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 // 丸い物だけ滑らかな法線へ置き換える。
 float rounded=step(.25,dot(roundB,roundB));
 if(rounded>.5){vec3 q=normalize(roundB);n=dot(q,n)<0.?-q:q;}
 vec2 g=P.xz-vec2(${origin[0].toFixed(5)},${origin[1].toFixed(5)});
 vec2 h=vec2(g.x*${origin[2]}+g.y*${origin[3]},g.y*${origin[2]}-g.x*${origin[3]});
 vec2 m=vec2(n.x*${origin[2]}+n.z*${origin[3]},n.z*${origin[2]}-n.x*${origin[3]});
 vec3 base=col;
 float width=max(length(dFdx(U)),length(dFdy(U)));
 float fine=1.-smoothstep(.004,.03,width);
 // 列照明3.6m×5.4mの平均配光。向きの差だけを残す。
 float lit=.80+.045*m.x+.03*m.y;
 lit=mix(mix(lit,.97,smoothstep(0.,.85,n.y)),.52,smoothstep(0.,.85,-n.y));
 if(rounded>.5)lit+=.07*m.x+.05*m.y-.20*pow(1.-clamp(abs(dot(n,v)),0.,1.),2.);
 lit*=1.-.17*(1.-smoothstep(0.,.42,P.y));
 lit*=mix(1.,.62,smoothstep(3.1,5.4,P.y));
 vec3 extra=vec3(0.);
 if(s==1.){
  vec3 r=reflect(-v,n);
  lit=.55+.38*abs(r.y)+.1*m.x;
  extra=vec3(.16)*pow(max(0.,r.y),12.);
 }
 if(s==2.){gl_FragColor=vec4(haze(base*1.42,P),1.);return;}
 if(s==5.||s==11.){
  vec2 w=s==11.?vec2(U.y,U.x):U;
  float board=floor(w.x/.145),row=grainB(vec2(board,3.));
  float fibre=cloudB(vec2(w.x*88.,w.y*2.3+row*40.))*.55+cloudB(vec2(w.x*21.,w.y*.8+row*9.))*.45;
  float seam=smoothstep(0.,.012+width,abs(fract(w.x/.145+.5)-.5)*.145);
  base*=(.80+.18*row+.24*(fibre-.5))*(s==11.?.72+.28*seam:1.);
 }
 if(s==7.){base*=.90+fine*.26*(grainB(floor(h*210.))-.42);lit*=.93;}
 if(s==10.){base*=.70+.55*cloudB(h*38.)*(.55+.45*grainB(floor(h*160.)));lit*=.92;}
 if(s==12.)base*=.90+.1*cloudB(U*vec2(34.,5.))+fine*.05*grainB(floor(U*420.));
 if(s==14.)base*=.72+.5*cloudB(U*31.+P.xz*3.);
 if(s==15.){
  float a=fract(U.x/.078),node=abs(fract(U.y/.46+.37*floor(U.x/.078))-.5);
  base*=.56+.52*sqrt(max(0.,1.-pow(2.*a-1.,2.)));
  base*=1.-.32*(1.-smoothstep(.008,.026,node*.46));
 }
 if(s==16.){float a=fract(U.x/.10);base*=.46+.58*smoothstep(.12,.24,a);base*=.9+.18*cloudB(vec2(U.x*70.,U.y*2.));}
 if(s==17.){
  vec2 q=U*vec2(3.7,3.7);
  float a=sin(q.x*6.28+2.*sin(q.y*6.28))*sin(q.y*6.28+1.6*sin(q.x*3.14));
  float ribs=smoothstep(.05,.16,abs(fract(U.y/.27)-.5));
  base*=(.62+.55*smoothstep(-.12,.2,a))*(.8+.2*ribs);
 }
 if(s==18.){vec2 q=U/.021;float a=step(.5,fract(.5*(floor(q.x)+floor(q.y))));base*=mix(.86,.68+.42*mix(abs(sin(q.x*3.14159)),abs(sin(q.y*3.14159)),a),fine);}
 if(s==19.)base*=.55+.72*cloudB(vec2(U.x*62.,U.y*7.))*(.6+.6*cloudB(U*vec2(19.,24.)));
 if(s==9.){lit=.60+.23*abs(n.y);base*=.86+.24*cloudB(h*vec2(2.1,.7))+.05*grainB(floor(h*30.));}
 if(s==13.){
  // 1.3m間隔の壁付けスポット。
  float du=(fract(U.x/1.3+.5)-.5)*1.3,cone=.24+.34*U.y;
  lit+=.36*exp(-du*du/(cone*cone))*exp(-.62*U.y)*smoothstep(.02,.34,U.y)-.05;
  base*=.992+.016*grainB(floor(U*90.))*fine;
 }
 float page=-1.;
 if(s>=20.)page=mod(s,10.);
 if(page>=0.){
  vec4 ink=vec4(1.);
${Array.from({length:SHEETS},(_,i)=>`  if(page==${i}.)ink=texture2D(paperB${i},U);`).join('\n')}
  // 40番台は切り文字。透明な縁の暗い色を持ち込まない。
  if(s>=40.){if(ink.a<.5)discard;ink.rgb/=ink.a;}
  base*=ink.rgb;
  if(s>=30.&&s<40.){gl_FragColor=vec4(haze(base*1.06,P),1.);return;}
  lit+=.08;
 }
 if(s==8.){
  // 研磨床。天井の棒状灯を同じ配置で映す。
  vec3 r=reflect(-v,n);
  float t=(6.05-P.y)/max(.08,r.y);
  vec2 rh=vec2(r.x*${origin[2]}+r.z*${origin[3]},r.z*${origin[2]}-r.x*${origin[3]});
  vec2 q=h+rh*t,o=vec2((fract(q.x/3.6)-.5)*3.6,(fract(q.y/5.4)-.5)*5.4);
  float soft=.13+.024*t;
  float bar=exp(-o.x*o.x/(soft*soft*3.))*(1.-smoothstep(1.2-soft,1.2+2.*soft,abs(o.y)));
  float f=.06+.60*pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
  base*=.985+.03*cloudB(h*.7)+.012*grainB(floor(h*70.))*fine;
  // 低い天井の奥室には、主室の灯を映さない。
  bar*=smoothstep(-36.8,-36.4,h.y);
  extra+=vec3(.95,.97,1.)*bar*f*1.15/(1.+.05*t)-vec3(.10)*f;
 }
 vec3 c=base*lit*vec3(1.,.985,.955)+extra;
 gl_FragColor=vec4(haze(max(c,vec3(0.)),P),1.);
}`
