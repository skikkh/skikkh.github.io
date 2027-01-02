// B35-0 まねき食品　店内の組立部品。形と通行域を同じ座標で作る。
// 店の座標: u は正面へ向かって右、v は正面から外向き（店内は負の側へ深くなる）、y は会場の高さ。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
export const X=-48.117,Z=-156.751,A=.99625432,B=.08647161,F=.02
export const toWorld=(u,v)=>[X+u*A-v*B,Z+u*B+v*A]
export const toShop=(x,z)=>{const a=x-X,b=z-Z;return [a*A+b*B,b*A-a*B]}
const {PI,cos,sin,hypot,min,max,abs,floor,ceil,round}=Math
// 面の種類。20番台は紙と板の印刷、30番台は光る面、40番台は切り抜き。
export const K={paint:0,metal:1,lamp:2,steel:3,comb:4,wood:5,slab:6,brick:7,stucco:8,ply:9,sleeper:10,cloth:11,bamboo:15,print:20,lit:30,cut:40}
export function kit(mobile){
 let P=[],UV=[],C=[],S=[],R=[],I=[]
 const parts=[],panes=[],shade=[],stops=[],prints=[]
 let M=[0,0,1,0],seed=35
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const place=(a,b)=>[M[0]+a*M[2]+b*M[3],M[1]-a*M[3]+b*M[2]]
 // 家具などを、その場所の座標と向きで組む。
 function at(a,b,angle,fn){
  const prev=M,[u,v]=place(a,b),c=cos(angle),s=sin(angle)
  M=[u,v,prev[2]*c-prev[3]*s,prev[3]*c+prev[2]*s];fn();M=prev
 }
 function push(p,a,b,k,s,n){
  const [u,v]=place(p[0],p[2]),[x,z]=toWorld(u,v)
  P.push(x,p[1],z);UV.push(a,b);C.push(k>>16&255,k>>8&255,k&255);S.push(s)
  if(!n){R.push(0,0,0);return}
  const nu=n[0]*M[2]+n[2]*M[3],nv=n[2]*M[2]-n[0]*M[3],l=hypot(nu,n[1],nv)||1
  R.push(round(127*(nu*A-nv*B)/l),round(127*n[1]/l),round(127*(nu*B+nv*A)/l))
 }
 const len=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 function face(a,b,c,d,k,s=0,uv=null,ns=null){
  const n=P.length/3,q=d?[a,b,c,d]:[a,b,c]
  if(!uv){const w=len(a,b),h=d?len(a,d):len(b,c);uv=[[0,0],[w,0],[w,h],[0,h]]}
  q.forEach((p,i)=>push(p,uv[i][0],uv[i][1],Array.isArray(k)?k[i]:k,s,ns?.[i]))
  I.push(n,n+1,n+2);if(d)I.push(n,n+2,n+3)
 }
 const flat=(a0,a1,b0,b1,y,k,s=0,uv)=>face([a0,y,b0],[a1,y,b0],[a1,y,b1],[a0,y,b1],k,s,uv)
 const wall=(a0,b0,a1,b1,y0,y1,k,s=0,uv)=>face([a0,y0,b0],[a1,y0,b1],[a1,y1,b1],[a0,y1,b0],k,s,uv)
 function stop(a0,a1,b0,b1){
  const q=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(p=>place(...p)),us=q.map(p=>p[0]),vs=q.map(p=>p[1])
  stops.push([min(...us),max(...us),min(...vs),max(...vs)])
 }
 // 床に落ちる柔らかい影。
 function blob(a0,a1,b0,b1,e=.12,f=.36){
  shade.push({q:[[a0-e,b0-e,0,0],[a1+e,b0-e,1,0],[a1+e,b1+e,1,1],[a0-e,b1+e,0,1]].map(([a,b,s,t])=>[...toWorld(...place(a,b)),s,t]),w:e*2/(a1-a0+2*e),h:e*2/(b1-b0+2*e),f})
 }
 function box(a0,a1,y0,y1,b0,b1,k,s=0){
  wall(a0,b1,a1,b1,y0,y1,k,s);wall(a1,b0,a0,b0,y0,y1,k,s)
  wall(a0,b0,a0,b1,y0,y1,k,s);wall(a1,b1,a1,b0,y0,y1,k,s)
  flat(a0,a1,b0,b1,y1,k,s);if(y0>F+.005)flat(a0,a1,b0,b1,y0,k,s)
 }
 // 木の部材。繊維は一番長い向きへ通し、部材ごとに木目をずらす。
 function timber(a0,a1,y0,y1,b0,b1,k,s=K.wood){
  const d=[a1-a0,y1-y0,b1-b0],m=d.indexOf(max(...d)),o=rand()*40,p=rand()*9
  const side=(i,j,fixed,value)=>{
   const lo=[a0,y0,b0],hi=[a1,y1,b1],q=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>{const r=[0,0,0];r[fixed]=value;r[i]=s?hi[i]:lo[i];r[j]=t?hi[j]:lo[j];return r})
   const along=i===m?i:j===m?j:i,across=along===i?j:i
   face(...q,k,s,q.map(r=>[r[across]-lo[across]+p,r[along]-lo[along]+o]))
  }
  side(0,1,2,b0);side(0,1,2,b1);side(2,1,0,a0);side(2,1,0,a1);side(0,2,1,y1);if(y0>F+.005)side(0,2,1,y0)
 }
 // 下見板。1枚ずつ下端を手前へ出す。n は見える側への向き。
 function siding(a0,b0,a1,b1,y0,y1,n,k,pitch=.144){
  const w=hypot(a1-a0,b1-b0),q=(e,y,o)=>[e?a1+n[0]*o:a0+n[0]*o,y,e?b1+n[1]*o:b0+n[1]*o]
  for(let y=y0,i=0;y<y1-.004;y+=pitch,i++){
   const t=min(y1,y+pitch),o=rand()*50,p=i*.31
   face(q(0,y,.021),q(1,y,.021),q(1,t,.004),q(0,t,.004),k,K.wood,[[p,o],[p,o+w],[p+t-y,o+w],[p+t-y,o]])
   face(q(0,y,.021),q(1,y,.021),q(1,y,.0),q(0,y,.0),k,K.wood,[[p,o],[p,o+w],[p+.02,o+w],[p+.02,o]])
  }
 }
 function lathe(a,b,profile,k,seg=12,s=0){
  if(mobile&&seg>8)seg=8
  const pt=([y,r],i)=>{const t=2*PI*i/seg;return [a+r*cos(t),y,b+r*sin(t)]}
  for(let j=1;j<profile.length;j++){
   const p=profile[j-1],q=profile[j],c=q[2]??k,y=q[0]-p[0],r=q[1]-p[1],l=hypot(y,r)||1,n=i=>{const t=2*PI*i/seg;return [y/l*cos(t),-r/l,y/l*sin(t)]}
   for(let i=0;i<seg;i++){
    if(q[1]<1e-5)face(pt(p,i),pt(p,i+1),pt(q,i),null,c,s,null,[n(i),n(i+1),n(i+.5)])
    else if(p[1]<1e-5)face(pt(p,i),pt(q,i+1),pt(q,i),null,c,s,null,[n(i+.5),n(i+1),n(i)])
    else face(pt(p,i),pt(p,i+1),pt(q,i+1),pt(q,i),c,s,null,[n(i),n(i+1),n(i+1),n(i)])
   }
  }
 }
 // 2点を結ぶ丸棒。竹・配管・家具の脚。
 function rod(p,q,r,k,s=K.metal,seg=6){
  const d=[0,1,2].map(i=>q[i]-p[i]),l=hypot(...d)||1,n=d.map(v=>v/l),h=abs(n[1])>.9?[1,0,0]:[0,1,0]
  let u=[n[1]*h[2]-n[2]*h[1],n[2]*h[0]-n[0]*h[2],n[0]*h[1]-n[1]*h[0]];const m=hypot(...u);u=u.map(v=>v/m)
  const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],o=rand()*7
  const nr=i=>{const t=2*PI*i/seg;return [0,1,2].map(j=>cos(t)*u[j]+sin(t)*w[j])},pt=(e,i)=>{const v=nr(i);return e.map((x,j)=>x+r*v[j])}
  for(let i=0;i<seg;i++)face(pt(p,i),pt(p,i+1),pt(q,i+1),pt(q,i),k,s,[[i/seg,o],[(i+1)/seg,o],[(i+1)/seg,o+l],[i/seg,o+l]],seg>4?[nr(i),nr(i+1),nr(i+1),nr(i)]:null)
  for(const e of [p,q])if(r>.012)for(let i=1;i<seg-1;i++)face(pt(e,0),pt(e,i),pt(e,i+1),null,k,s)
 }
 // 壁に留めた円い曲げわっぱ。n は壁からの向き、t は見る人の右。
 function hoop(c,n,t,r,depth,k,ink){
  const seg=mobile?9:15,at=(i,q,o)=>{const e=2*PI*i/seg,x=q*cos(e),y=q*sin(e);return [c[0]+t[0]*x+n[0]*o,c[1]+y,c[2]+t[1]*x+n[1]*o]}
  const nr=(i,s)=>{const e=2*PI*i/seg;return [s*t[0]*cos(e),s*sin(e),s*t[1]*cos(e)]},inner=r-.006,rim=0xe9cf9f,uv=(i,q)=>{const e=2*PI*i/seg;return [i*.12,q]}
  for(let i=0;i<seg;i++){
   face(at(i,r,0),at(i+1,r,0),at(i+1,r,depth),at(i,r,depth),k,K.wood,[uv(i,0),uv(i+1,0),uv(i+1,depth),uv(i,depth)],[nr(i,1),nr(i+1,1),nr(i+1,1),nr(i,1)])
   face(at(i,inner,.006),at(i+1,inner,.006),at(i+1,inner,depth),at(i,inner,depth),k,K.wood,[uv(i,0),uv(i+1,0),uv(i+1,depth),uv(i,depth)],[nr(i,-1),nr(i+1,-1),nr(i+1,-1),nr(i,-1)])
   face(at(i,inner,depth),at(i+1,inner,depth),at(i+1,r,depth),at(i,r,depth),rim)
   if(!ink)face(at(0,0,.006),at(i,inner,.006),at(i+1,inner,.006),null,0xc7a672,K.wood)
  }
  if(ink){
   const at2=(x,y)=>[c[0]+t[0]*x+n[0]*.006,c[1]+y,c[2]+t[1]*x+n[1]*.006],map=(x,y)=>[ink.u0+(ink.u1-ink.u0)*(.5+x/inner/2),ink.v0+(ink.v1-ink.v0)*(.5+y/inner/2)]
   for(let i=0;i<seg;i++){const e=2*PI*i/seg,f=2*PI*(i+1)/seg,q=[[0,0],[inner*cos(e),inner*sin(e)],[inner*cos(f),inner*sin(f)]];stamp(q.map(v=>at2(...v)),q.map(v=>map(...v)),ink,K.print)}
  }
 }
 function pane(a0,b0,a1,b1,y0,y1){
  const q=[[a0,y0,b0],[a1,y0,b1],[a1,y1,b1],[a0,y1,b0]]
  for(const i of [0,1,2,0,2,3]){const p=q[i],[x,z]=toWorld(...place(p[0],p[2]));panes.push(x,p[1],z)}
 }
 const lid=(a0,a1,b0,b1,y)=>{for(const [a,b] of [[a0,b0],[a1,b0],[a1,b1],[a0,b0],[a1,b1],[a0,b1]]){const [x,z]=toWorld(...place(a,b));panes.push(x,y,z)}}
 // 印刷面。寸法と描き方を預かり、最後に1枚の画布へ詰める。
 function print(w,h,draw){const r={w,h,draw,u0:0,u1:1,v0:0,v1:1};prints.push(r);return r}
 const marks=[]
 function stamp(q,uv,r,s,k=0xffffff){
  const n=P.length/3;q.forEach((p,i)=>{push(p,uv[i][0],uv[i][1],k,s);marks.push([S.length-1,r,parts.length])})
  I.push(n,n+1,n+2);if(q.length>3)I.push(n,n+2,n+3)
 }
 // p0 は見る人の左端、p1 は右端。
 const board=(p0,p1,y0,y1,r,s=K.print,k)=>stamp([[p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]]],[[0,0],[1,0],[1,1],[0,1]],r,s,k)
 const top=(a0,a1,b0,b1,y,r,s=K.print,k)=>stamp([[a0,y,b1],[a1,y,b1],[a1,y,b0],[a0,y,b0]],[[0,0],[1,0],[1,1],[0,1]],r,s,k)
 function emit(name){
  if(!I.length)return
  parts.push({name,P,UV,C,S,R,I});P=[];UV=[];C=[];S=[];R=[];I=[]
 }
 const SIZE=2048
 function pack(){
  const scale=mobile?.5:1,canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE*scale
  const c=pen(canvas.getContext('2d'),letters);c.scale(scale,scale)
  const rows=[];let y=0
  for(const r of [...prints].sort((a,b)=>b.h-a.h)){
   const w=r.w+4,h=r.h+4
   let row=rows.find(o=>o.x+w<=SIZE&&o.h>=h)
   if(!row){if(y+h>SIZE)throw Error('まねき食品の印刷面が画布に入りません');rows.push(row={x:0,y,h});y+=h}
   const x=row.x+2,Y=row.y+2;row.x+=w
   c.save();c.beginPath();c.rect(x-2,Y-2,r.w+4,r.h+4);c.clip();c.translate(x,Y);r.draw(c,r.w,r.h);c.restore()
   r.at=[(x+.5)/SIZE,(r.w-1)/SIZE,1-(Y+r.h-.5)/SIZE,(r.h-1)/SIZE]
  }
  return {canvas,used:y}
 }
 function finish(light){
  const {canvas,used}=pack()
  for(const [i,r,n] of marks){const uv=parts[n].UV,[a,b,c,d]=r.at;uv[2*i]=a+b*uv[2*i];uv[2*i+1]=c+d*uv[2*i+1]}
  const paper=new T.CanvasTexture(canvas);paper.anisotropy=mobile?4:8;fixedPrint(paper)
  const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,paperM:{value:paper}},
   vertexShader:'attribute float finish;attribute vec3 smoothM;varying float finishM;varying vec3 roundM;\n'+vert.replace('U=uv;','U=uv;finishM=finish;roundM=smoothM;'),fragmentShader:varying+air+surface})
  const list=parts.map(o=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(o.P,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.UV,2))
   g.setAttribute('color',new T.Uint8BufferAttribute(o.C,3,true));g.setAttribute('finish',new T.Uint8BufferAttribute(o.S,1))
   g.setAttribute('smoothM',new T.Int8BufferAttribute(o.R,3,true));g.setIndex(o.I);g.computeBoundingSphere()
   const m=new T.Mesh(g,mat);m.name='B35-0 '+o.name;m.userData.group=35;return m
  })
  if(shade.length){
   const p=[],q=[],e=[],ix=[]
   for(const o of shade){const n=p.length/3;for(const [x,z,s,t] of o.q){p.push(x,F+.006,z);q.push(s,t);e.push(o.w,o.h,o.f)}ix.push(n,n+1,n+2,n,n+2,n+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(q,2));g.setAttribute('edgeM',new T.Float32BufferAttribute(e,3));g.setIndex(ix);g.computeBoundingSphere()
   const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms},
    vertexShader:'attribute vec3 edgeM;varying vec3 rimM;\n'+vert.replace('U=uv;','U=uv;rimM=edgeM;'),
    fragmentShader:varying+`uniform float captureFloor;varying vec3 rimM;
    void main(){if(P.y<captureFloor)discard;
     vec2 d=min(U,1.-U)/max(rimM.xy,vec2(.001));
     gl_FragColor=vec4(vec3(.05,.045,.05),smoothstep(0.,1.,d.x)*smoothstep(0.,1.,d.y)*rimM.z);}`}))
   m.name='B35-0 家具の接地影';m.userData.group=35;list.push(m)
  }
  if(panes.length){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(panes,3));g.computeBoundingSphere()
   const clear=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms},vertexShader:vert,
    fragmentShader:varying+air+`uniform float captureFloor;
    void main(){if(P.y<captureFloor)discard;
     vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
     float f=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
     gl_FragColor=vec4(haze(vec3(.86,.89,.88),P),.07+.42*f);}`})
   clear.forceSinglePass=true
   const m=new T.Mesh(g,clear);m.name='B35-0 透明の仕切り';m.userData.group=35;m.renderOrder=2;list.push(m)
  }
  return {list,used,dispose(){paper.dispose()}}
 }
 return {F,K,mobile,rand,at,face,flat,wall,stop,blob,box,timber,siding,lathe,rod,hoop,pane,lid,print,board,top,stamp,emit,finish,stops,prints}
}
// 店内は常時点灯。客席・入口・店先で明るさと色を分け、店先だけ昼夜に合わせる。
const surface=`
uniform float captureFloor;
uniform sampler2D paperM;
varying float finishM;varying vec3 roundM;
float grainM(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float cloudM(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grainM(i),grainM(i+vec2(1.,0.)),f.x),mix(grainM(i+vec2(0.,1.)),grainM(i+1.),f.x),f.y);}
void main(){
 if(P.y<captureFloor)discard;
 float s=floor(finishM+.5);
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 float rounded=step(.25,dot(roundM,roundM));
 if(rounded>.5){vec3 q=normalize(roundM);n=dot(q,n)<0.?-q:q;}
 vec2 g=P.xz-vec2(${X.toFixed(5)},${Z.toFixed(5)});
 vec2 h=vec2(g.x*${A}+g.y*${B},g.y*${A}-g.x*${B});
 vec2 m=vec2(n.x*${A}+n.z*${B},n.z*${A}-n.x*${B});
 vec3 base=col;
 float width=max(length(dFdx(U)),length(dFdy(U)));
 float fine=1.-smoothstep(.003,.03,width);
 float outside=smoothstep(5.46,5.6,h.y),front=smoothstep(3.4,3.62,h.y)*(1.-outside);
 float day=(1.-night)*(1.-.55*dusk);
 // 客席。天井からの灯を上向きの面が受け、梁の下面は床からの照り返しだけにする。
 float lit=.83+.05*m.x+.035*m.y;
 lit=mix(mix(lit,1.,smoothstep(0.,.85,n.y)),.72,smoothstep(0.,.85,-n.y));
 lit*=1.-.13*(1.-smoothstep(0.,.5,P.y));
 lit*=mix(1.,.93,smoothstep(3.3,3.9,P.y));
 vec3 lamp=vec3(1.,.982,.95);
 // 入口と持ち帰りの小部屋。電球色に、戸口からの外光を足す。
 vec3 warm=vec3(1.,.90,.76)*(.80+.10*n.y)+vec3(.94,.98,1.)*day*.26*smoothstep(3.5,5.5,h.y);
 // 日よけの下。昼は照り返し、夜は足元が沈み、灯の色だけが残る。
 float open=.70+.24*max(0.,n.y)+.07*m.y;
 vec3 porch=mix(vec3(1.,.88,.70)*(.40+.10*n.y),vec3(.97,.98,1.)*open,day);
 vec3 light=mix(mix(lamp*lit,warm,front),porch,outside);
 vec3 extra=vec3(0.);
 if(s==2.){gl_FragColor=vec4(haze(base*1.38,P),1.);return;}
 if(s==1.||s==3.){
  vec3 r=reflect(-v,n);
  light*=.72+.34*abs(r.y)+.10*m.x;
  if(s==3.)light*=.95+.08*cloudM(vec2(P.y*140.,(h.x+h.y)*3.))*fine;
  extra=vec3(.13)*pow(max(0.,r.y),10.)*(1.-outside*(1.-day));
 }
 if(s==4.){
  // 蜂の巣状の芯が見える板の小口。
  float cell=abs(fract(U.y/.011)-.5)*2.;
  base*=mix(.86,.56+.62*smoothstep(.25,.6,cell),fine);
 }
 if(s==5.||s==9.||s==10.){
  vec2 w=U;
  float slow=s==9.?.55:1.;
  float bend=.012*sin(w.y*2.1)+.02*cloudM(vec2(w.x*3.,w.y*.8));
  float ring=cloudM(vec2((w.x+bend)*72.*slow,w.y*1.4))*.55+cloudM(vec2((w.x+bend)*19.*slow,w.y*.55))*.45;
  base*=.86+.27*ring;
  // 節。升目ごとに有無と位置を変え、まわりだけ色を濃くする。
  vec2 step2=vec2(.115,.46),id=floor(w/step2),f=(fract(w/step2)-.5)*step2;
  float has=step(s==9.?.80:.72,grainM(id+3.1));
  vec2 off=(vec2(grainM(id+7.7),grainM(id+1.9))-.5)*vec2(.05,.26);
  float d=length((f-off)*vec2(1.,.62));
  float size=.006+.008*grainM(id+5.3);
  base=mix(base,base*vec3(.52,.36,.24),has*(1.-smoothstep(size*.55,size,d))*.85*(1.-smoothstep(.006,.03,width)));
  base*=1.-.10*has*(1.-smoothstep(size,size*2.6,d));
  if(s==10.){base*=.62+.62*cloudM(vec2(w.x*150.,w.y*3.));base*=1.-.55*smoothstep(.62,.8,cloudM(vec2(w.x*46.,w.y*1.3)))*fine;}
 }
 if(s==6.){
  // こて跡の残る床と、天井灯の柔らかい映り込み。
  vec2 q=h*vec2(.62,.62);q+=.9*vec2(cloudM(h*.5),cloudM(h*.5+9.));
  float sweep=cloudM(vec2(length(fract(q)-.5)*21.,floor(q.x)+3.*floor(q.y)));
  base*=.95+.055*sweep+.045*cloudM(h*1.7)+.018*grainM(floor(h*120.))*fine;
  float glance=pow(1.-clamp(v.y,0.,1.),3.);
  extra+=vec3(.95,.97,1.)*glance*.12*(.6+.4*cloudM(h*.8+2.));
 }
 if(s==7.){
  vec2 b=h/vec2(.2,.1);float line=floor(b.y);b.x+=.5*mod(line,2.);
  vec2 e=min(fract(b),1.-fract(b))*vec2(.2,.1);
  float gap=smoothstep(.002,.006+width,min(e.x,e.y));
  base*=.86+.24*grainM(floor(b)+line*3.)+.06*cloudM(h*31.);
  base=mix(vec3(.80,.74,.63),base,gap);
 }
 if(s==8.){
  base*=.955+.06*cloudM(vec2(h.x+h.y,P.y)*26.)+.03*grainM(floor(vec2(h.x+h.y,P.y)*170.))*fine;
  // 庇の上へ隠した灯が、甲冑の壁を下から照らす。
  if(h.x>1.3&&P.y>2.29)light=vec3(1.,.96,.83)*(.60+.62*exp(-1.65*(P.y-2.29)));
 }
 if(s==11.){base*=.965+.035*cloudM(U*vec2(420.,420.))*fine;light*=1.02;}
 if(s==15.){
  float node=abs(fract(U.y/.29)-.5)*.29;
  base*=.86+.18*cloudM(vec2(U.x*9.,U.y*2.));
  base*=1.-.34*(1.-smoothstep(.003,.009,node));
  if(h.x<0.&&h.y<0.&&P.y>2.6)light=vec3(1.,.97,.88)*1.06;
 }
 if(s>=20.){
  vec4 ink=texture2D(paperM,U);
  if(s>=40.){if(ink.a<.5)discard;ink.rgb/=ink.a;}
  base*=ink.rgb;
  if(s>=30.&&s<40.){gl_FragColor=vec4(haze(base*1.05,P),1.);return;}
 }
 gl_FragColor=vec4(haze(max(base*light+extra,vec3(0.)),P),1.);
}`
