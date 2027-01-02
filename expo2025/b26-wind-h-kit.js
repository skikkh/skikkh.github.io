// 好きやねん大阪 WEST SIDE（風の広場 H棟）の組立部品。形は店の座標（a, y, q）で受け取り、会場の座標へ置く。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
import {X,Z,A,B,F,front,toWorld} from './b26-wind-h-plan.js'
const {PI,cos,sin,hypot,min,max,abs,floor,round}=Math
// 面の種類。20番台は紙と板の印刷、30番台は光る面、40番台は切り抜き（41は光る文字）。
export const K={paint:0,metal:1,lamp:2,steel:3,wood:4,concrete:5,plaster:6,brick:7,deck:8,foil:9,lattice:10,rib:11,cloth:12,leaf:13,paper:14,plastic:15,stone:16,weave:17,frost:18,print:20,backing:21,lit:30,cut:40,neon:41}
export function kit(mobile){
 let P=[],UV=[],C=[],S=[],R=[],I=[],marks=[],raw=false
 const parts=[],panes=[],shade=[],prints=[],sets=[]
 let M=[0,0,1,0],seed=26
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const place=(a,q)=>[M[0]+a*M[2]-q*M[3],M[1]+a*M[3]+q*M[2]]
 // 家具などを、その場所の座標と向きで組む。
 function at(a,q,angle,fn){
  const prev=M,[u,v]=place(a,q),c=cos(angle),s=sin(angle)
  M=[u,v,prev[2]*c-prev[3]*s,prev[3]*c+prev[2]*s];fn();M=prev
 }
 const world=(a,q)=>raw?[a*A+q*B,a*B-q*A]:toWorld(a,q)
 function push(p,u,v,k,s,n){
  const [x,z]=world(...place(p[0],p[2]))
  P.push(x,p[1],z);UV.push(u,v);C.push(k>>16&255,k>>8&255,k&255);S.push(s)
  if(!n){R.push(0,0,0);return}
  const na=n[0]*M[2]-n[2]*M[3],nq=n[0]*M[3]+n[2]*M[2],l=hypot(na,n[1],nq)||1
  R.push(round(127*(na*A+nq*B)/l),round(127*n[1]/l),round(127*(na*B-nq*A)/l))
 }
 const len=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 // 点は [a, y, q]。uv を省くと実寸。
 function face(a,b,c,d,k,s=0,uv=null,ns=null){
  const n=P.length/3,p=d?[a,b,c,d]:[a,b,c]
  if(!uv){const w=len(a,b),h=d?len(a,d):len(b,c);uv=[[0,0],[w,0],[w,h],[0,h]]}
  p.forEach((o,i)=>push(o,uv[i][0],uv[i][1],Array.isArray(k)?k[i]:k,s,ns?.[i]))
  I.push(n,n+1,n+2);if(d)I.push(n,n+2,n+3)
 }
 const flat=(a0,a1,q0,q1,y,k,s=0,uv)=>face([a0,y,q0],[a1,y,q0],[a1,y,q1],[a0,y,q1],k,s,uv)
 // 縦の面。a と y を継ぎ目の基準にして、隣の面と模様をつなぐ。
 const wall=(a0,q0,a1,q1,y0,y1,k,s=0,uv)=>{
  const o=abs(a1-a0)>abs(q1-q0)?a0:q0,w=hypot(a1-a0,q1-q0)*(abs(a1-a0)>abs(q1-q0)?Math.sign(a1-a0):Math.sign(q1-q0)||1)
  face([a0,y0,q0],[a1,y0,q1],[a1,y1,q1],[a0,y1,q0],k,s,uv??[[o,y0],[o+w,y0],[o+w,y1],[o,y1]])
 }
 // open は省く面。t 上、b 下、n 手前、f 奥、l 左、r 右。
 function box(a0,a1,y0,y1,q0,q1,k,s=0,open=''){
  if(!open.includes('n'))wall(a0,q0,a1,q0,y0,y1,k,s)
  if(!open.includes('f'))wall(a1,q1,a0,q1,y0,y1,k,s)
  if(!open.includes('l'))wall(a0,q1,a0,q0,y0,y1,k,s)
  if(!open.includes('r'))wall(a1,q0,a1,q1,y0,y1,k,s)
  if(!open.includes('t'))flat(a0,a1,q0,q1,y1,k,s)
  if(!open.includes('b')&&y0>F+.005)flat(a0,a1,q0,q1,y0,k,s)
 }
 // 木の部材。繊維は一番長い向きへ通し、部材ごとに木目をずらす。
 function timber(a0,a1,y0,y1,q0,q1,k,s=K.wood,open=''){
  const d=[a1-a0,y1-y0,q1-q0],m=d.indexOf(max(...d)),o=rand()*40,p=rand()*9,lo=[a0,y0,q0],hi=[a1,y1,q1]
  const one=(i,j,f,v)=>{
   const e=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>{const r=[0,0,0];r[f]=v;r[i]=s?hi[i]:lo[i];r[j]=t?hi[j]:lo[j];return r}),g=i===m?i:j===m?j:i,c=g===i?j:i
   face(...e,k,s,e.map(r=>[r[c]-lo[c]+p,r[g]-lo[g]+o]))
  }
  if(!open.includes('n'))one(0,1,2,q0);if(!open.includes('f'))one(0,1,2,q1);if(!open.includes('l'))one(2,1,0,a0);if(!open.includes('r'))one(2,1,0,a1)
  if(!open.includes('t'))one(0,2,1,y1);if(!open.includes('b')&&y0>F+.005)one(0,2,1,y0)
 }
 // 縦の軸で回した形。profile は [y, 半径, 色?]。
 function lathe(a,q,profile,k,seg=12,s=0){
  if(mobile&&seg>9)seg=9
  const pt=([y,r],i)=>{const t=2*PI*i/seg;return [a+r*cos(t),y,q+r*sin(t)]}
  for(let j=1;j<profile.length;j++){
   const p=profile[j-1],e=profile[j],c=e[2]??k,y=e[0]-p[0],r=e[1]-p[1],l=hypot(y,r)||1,n=i=>{const t=2*PI*i/seg;return [y/l*cos(t),-r/l,y/l*sin(t)]}
   for(let i=0;i<seg;i++){
    const uv=[[i/seg,p[0]],[(i+1)/seg,p[0]],[(i+1)/seg,e[0]],[i/seg,e[0]]]
    if(e[1]<1e-5)face(pt(p,i),pt(p,i+1),pt(e,i),null,c,s,uv,[n(i),n(i+1),n(i+.5)])
    else if(p[1]<1e-5)face(pt(p,i),pt(e,i+1),pt(e,i),null,c,s,uv,[n(i+.5),n(i+1),n(i)])
    else face(pt(p,i),pt(p,i+1),pt(e,i+1),pt(e,i),c,s,uv,[n(i),n(i+1),n(i+1),n(i)])
   }
  }
 }
 // 2点を結ぶ棒。r1 を渡すと先を細くする。
 function rod(p,e,r,k,s=K.metal,seg=6,r1=r){
  const d=[0,1,2].map(i=>e[i]-p[i]),l=hypot(...d)||1,n=d.map(v=>v/l),h=abs(n[1])>.9?[1,0,0]:[0,1,0]
  let u=[n[1]*h[2]-n[2]*h[1],n[2]*h[0]-n[0]*h[2],n[0]*h[1]-n[1]*h[0]];const m=hypot(...u);u=u.map(v=>v/m)
  const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]
  const nr=i=>{const t=2*PI*(i+.5)/seg;return [0,1,2].map(j=>cos(t)*u[j]+sin(t)*w[j])},pt=(o,i,z)=>{const v=nr(i);return o.map((x,j)=>x+z*v[j])}
  for(let i=0;i<seg;i++)face(pt(p,i,r),pt(p,i+1,r),pt(e,i+1,r1),pt(e,i,r1),k,s,[[i/seg,0],[(i+1)/seg,0],[(i+1)/seg,l],[i/seg,l]],seg>4?[nr(i),nr(i+1),nr(i+1),nr(i)]:null)
 }
 // 折れ線に沿う管。
 const pipe=(list,r,k,s,seg)=>{for(let i=1;i<list.length;i++)rod(list[i-1],list[i],r,k,s,seg)}
 function pane(a0,q0,a1,q1,y0,y1){
  const e=[[a0,y0,q0],[a1,y0,q1],[a1,y1,q1],[a0,y1,q0]]
  for(const i of [0,1,2,0,2,3]){const p=e[i],[x,z]=world(...place(p[0],p[2]));panes.push(x,p[1],z)}
 }
 // 床に落ちる柔らかい影。
 function blob(a0,a1,q0,q1,e=.1,f=.34){
  shade.push({p:[[a0-e,q0-e,0,0],[a1+e,q0-e,1,0],[a1+e,q1+e,1,1],[a0-e,q1+e,0,1]].map(([a,q,s,t])=>[...world(...place(a,q)),s,t]),w:e*2/(a1-a0+2*e),h:e*2/(q1-q0+2*e),f})
 }
 // 印刷面。寸法と描き方を預かり、最後に1枚の画布へ詰める。
 function print(w,h,draw){const r={w:round(w),h:round(h),draw};prints.push(r);return r}
 function stamp(p,uv,r,s,k=0xffffff){
  const n=P.length/3;p.forEach((o,i)=>{push(o,uv[i][0],uv[i][1],k,s);marks.push([S.length-1,r])})
  I.push(n,n+1,n+2);if(p.length>3)I.push(n,n+2,n+3)
 }
 // p0 は見る人の左端、p1 は右端。
 const board=(p0,p1,y0,y1,r,s=K.print,k)=>stamp([[p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]]],[[0,0],[1,0],[1,1],[0,1]],r,s,k)
 const take=()=>{const o={P,UV,C,S,R,I,marks};P=[];UV=[];C=[];S=[];R=[];I=[];marks=[];return o}
 function emit(name){if(I.length)parts.push({name,...take()})}
 // 同じ形を並べる物。fn は原点まわりに組み、spots は [a, q, 向き, y, 色?]。
 function repeat(name,fn,spots){
  const keep=take(),prev=M;raw=true;M=[0,0,1,0];fn();raw=false;M=prev
  parts.push({name,...take(),spots});sets.push([name,spots.length]);({P,UV,C,S,R,I,marks}=keep)
 }
 const SIZE=2048
 function pack(){
  const scale=mobile?.5:1,canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE*scale
  const c=pen(canvas.getContext('2d'),letters);c.scale(scale,scale)
  const lines=[];let y=0
  for(const r of [...prints].sort((a,b)=>b.h-a.h)){
   const w=r.w+4,h=r.h+4
   let line=lines.find(o=>o.x+w<=SIZE&&o.h>=h)
   if(!line){if(y+h>SIZE)throw Error('好きやねん大阪の印刷面が画布に入りません');lines.push(line={x:0,y,h});y+=h}
   const x=line.x+2,v=line.y+2;line.x+=w
   c.save();c.beginPath();c.rect(x-2,v-2,r.w+4,r.h+4);c.clip();c.translate(x,v);r.draw(c,r.w,r.h);c.restore()
   r.at=[(x+.5)/SIZE,(r.w-1)/SIZE,1-(v+r.h-.5)/SIZE,(r.h-1)/SIZE]
  }
  return {canvas,used:y}
 }
 function finish(light){
  const {canvas,used}=pack()
  for(const o of parts)for(const [i,r] of o.marks){const [a,b,c,d]=r.at;o.UV[2*i]=a+b*o.UV[2*i];o.UV[2*i+1]=c+d*o.UV[2*i+1]}
  const paper=new T.CanvasTexture(canvas);paper.anisotropy=mobile?4:8;fixedPrint(paper)
  const own={reachM:{value:mobile?48:75}},all={...light.uniforms,paperM:{value:paper},...own}
  const skin=instanced=>new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:all,
   vertexShader:'attribute float finish;attribute vec3 smoothM;varying float finishM;varying vec3 roundM;\n'+vert.replace('U=uv;','U=uv;finishM=finish;roundM='+(instanced?'mat3(instanceMatrix)*smoothM;':'smoothM;')),fragmentShader:varying+air+surface})
  const mat=skin(false),matI=parts.some(o=>o.spots)?skin(true):null,list=[]
  const add=(m,name)=>{m.name='WEST SIDE '+name;m.userData.group=26;list.push(m);return m}
  for(const o of parts){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(o.P,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.UV,2))
   g.setAttribute('color',new T.Uint8BufferAttribute(o.C,3,true));g.setAttribute('finish',new T.Uint8BufferAttribute(o.S,1))
   g.setAttribute('smoothM',new T.Int8BufferAttribute(o.R,3,true));g.setIndex(o.I);g.computeBoundingSphere()
   if(!o.spots){add(new T.Mesh(g,mat),o.name);continue}
   const m=add(new T.InstancedMesh(g,matI,o.spots.length),o.name),e=new T.Matrix4(),p=new T.Vector3(),r=new T.Quaternion(),one=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0)
   o.spots.forEach(([a,q,t,y=0],i)=>{const [x,z]=toWorld(a,q);m.setMatrixAt(i,e.compose(p.set(x,y,z),r.setFromAxisAngle(up,t),one))})
   m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()
  }
  if(shade.length){
   const p=[],u=[],e=[],ix=[]
   for(const o of shade){const n=p.length/3;for(const [x,z,s,t] of o.p){p.push(x,F+.004,z);u.push(s,t);e.push(o.w,o.h,o.f)}ix.push(n,n+1,n+2,n,n+2,n+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('edgeM',new T.Float32BufferAttribute(e,3));g.setIndex(ix);g.computeBoundingSphere()
   add(new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms},
    vertexShader:'attribute vec3 edgeM;varying vec3 rimM;\n'+vert.replace('U=uv;','U=uv;rimM=edgeM;'),
    fragmentShader:varying+`uniform float captureFloor;varying vec3 rimM;
    void main(){if(P.y<captureFloor)discard;
     vec2 d=min(U,1.-U)/max(rimM.xy,vec2(.001));
     gl_FragColor=vec4(vec3(.05,.047,.045),smoothstep(0.,1.,d.x)*smoothstep(0.,1.,d.y)*rimM.z);}`})),'家具の接地影')
  }
  if(panes.length){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(panes,3));g.computeBoundingSphere()
   // 離れるほど濃くして、表示を切り替える距離では元の暗い窓と同じ見え方にする。
   const clearM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms,...own},vertexShader:vert,
    fragmentShader:varying+air+`uniform float captureFloor,reachM;
    void main(){if(P.y<captureFloor)discard;
     vec3 to=cameraPosition-P,n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(to);
     float f=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
     float street=step(0.,-dot(to.xz,vec2(${B.toFixed(5)},${(-A).toFixed(5)})));
     float day=(1.-night)*(1.-.6*dusk);
     vec3 mirrorM=mix(vec3(.05,.06,.09),vec3(.42,.47,.52),day);
     float veil=mix(.05,.16*day+.05,street)+.45*f;
     float far=smoothstep(.55,.94,length(to)/reachM);
     vec3 dark=vec3(.19,.19,.21)*mix(.34,1.,day);
     gl_FragColor=vec4(haze(mix(mirrorM,dark,far),P),mix(veil,1.,far));}`})
   clearM.forceSinglePass=true
   add(new T.Mesh(g,clearM),'硝子').renderOrder=2
  }
  return {list,used,sets,dispose(){paper.dispose()}}
 }
 return {F,K,mobile,rand,at,face,flat,wall,box,timber,lathe,rod,pipe,pane,blob,print,board,stamp,emit,repeat,finish,prints,parts}
}
// 店内は常時点灯。直線灯の列の明るさ、窓からの昼光、店の看板まわりの明るさを分ける。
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
 if(dot(roundM,roundM)>.25){vec3 r=normalize(roundM);n=dot(r,n)<0.?-r:r;}
 vec2 g=P.xz-vec2(${X.toFixed(5)},${Z.toFixed(5)});
 vec2 h=vec2(g.x*(${A})+g.y*${B},g.x*${B}-g.y*(${A}));
 vec2 m=vec2(n.x*(${A})+n.z*${B},n.x*${B}-n.z*(${A}));
 // 外の貼り紙の裏。店の内側からだけ見える。
 if(s==21.&&dot(v.xz,vec2(${B},${-A}))<0.)discard;
 vec3 base=col;
 float width=max(length(dFdx(U)),length(dFdy(U)));
 float fine=1.-smoothstep(.003,.03,width);
 float day=(1.-night)*(1.-.55*dusk);
 // 天井の直線灯。上向きの面が明るく、下面は床の照り返しを受ける。
 float lit=.80+.05*m.x-.05*m.y;
 lit=mix(mix(lit,.99,smoothstep(0.,.85,n.y)),.66,smoothstep(0.,.85,-n.y));
 lit*=1.-.14*(1.-smoothstep(0.,.5,P.y));
 lit*=mix(1.,.86,smoothstep(3.15,3.6,P.y));
 // カウンターの中は手元灯で明るい。
 float cook=smoothstep(${(front+.1).toFixed(2)},${(front+.45).toFixed(2)},h.y);
 lit=mix(lit,.90+.06*n.y,cook);
 vec3 light=vec3(1.,.985,.955)*lit;
 light+=vec3(.86,.93,1.)*day*.30*exp(-max(h.y,0.)*.42)*(.55+.45*max(0.,-m.y))*(1.-smoothstep(2.9,3.6,P.y));
 vec3 extra=vec3(0.);
 if(s==2.){gl_FragColor=vec4(haze(base*1.36,P),1.);return;}
 if(s==18.){
  // 高窓の乳白の板。
  vec3 glow=mix(vec3(.36,.36,.35),vec3(.94,.97,.98),day);
  gl_FragColor=vec4(haze(base*glow,P),1.);return;
 }
 if(s==14.){
  // 灯の入った提灯。骨の横筋と、下ほど明るい紙。
  float rib=abs(fract(U.y/.031)-.5)*2.;
  float core=pow(clamp(abs(dot(n,v)),0.,1.),1.3);
  base*=(.70+.52*core)*mix(1.,.90+.12*smoothstep(.0,.35,rib),fine);
  gl_FragColor=vec4(haze(base*1.12,P),1.);return;
 }
 if(s==1.||s==3.){
  vec3 r=reflect(-v,n);
  light*=.74+.32*abs(r.y)+.08*m.x;
  if(s==3.)light*=.94+.10*cloudM(vec2(P.y*120.,(h.x+h.y)*3.))*fine;
  extra=vec3(.12)*pow(max(0.,r.y),10.);
 }
 if(s==9.){
  // 銀色の断熱材。皺ごとに反射が変わる。
  vec2 w=vec2(h.x*7.+h.y*2.,P.y*9.+h.y*6.);
  float a=cloudM(w*1.7),b=cloudM(w*4.3+3.);
  vec3 q=normalize(n+.9*vec3(a-.5,b-.5,cloudM(w*2.9+7.)-.5));
  vec3 r=reflect(-v,q);
  base*=.52+.62*abs(r.y)+.34*pow(max(0.,-r.y),6.)+.22*(b-.5);
 }
 if(s==4.){
  vec2 w=U;
  float bend=.02*cloudM(vec2(w.x*3.,w.y*.8));
  float ring=cloudM(vec2((w.x+bend)*70.,w.y*1.4))*.55+cloudM(vec2((w.x+bend)*18.,w.y*.55))*.45;
  base*=.87+.25*ring;
 }
 if(s==5.){
  // 磨いたコンクリート床。薄い目地と、直線灯の映り込み。
  vec2 joint=abs(fract((h-vec2(2.4,3.07))/vec2(5.35,6.1)+.5)-.5)*vec2(5.35,6.1);
  float px=max(length(dFdx(h)),length(dFdy(h)));
  float gap=1.-smoothstep(.003,.006+px,min(joint.x,joint.y));
  base*=.93+.07*cloudM(h*.9)+.05*cloudM(h*3.7+5.)+.02*grainM(floor(h*150.))*fine;
  base*=1.-.38*gap;
  float glance=pow(1.-clamp(v.y,0.,1.),3.);
  float bar=0.;
  for(int i=0;i<4;i++){float c=2.13+2.5*float(i);float reach=3.05/max(v.y,.12);
   vec2 hit=h+reach*vec2(-(v.x*(${A})+v.z*${B}),-(v.x*${B}-v.z*(${A})));bar+=1.-smoothstep(.05,.62,abs(hit.y-c));}
  extra+=vec3(1.,.98,.94)*(bar*.10+.10*glance)*(.6+.4*cloudM(h*1.3+2.));
 }
 if(s==6.){
  // 左官風の灰色の板。板の継ぎ目は1.82m。
  base*=.94+.06*cloudM(vec2(U.x*1.1+P.y*.4,P.y*1.3))+.05*cloudM(vec2(U.x*6.,P.y*7.));
  float px=max(length(dFdx(U)),.0005);
  base*=1.-.16*(1.-smoothstep(.002,.004+px,abs(fract(U.x/1.82+.5)-.5)*1.82));
 }
 if(s==7.){
  vec2 b=U/vec2(.215,.072);float line=floor(b.y);b.x+=.5*mod(line,2.);
  vec2 e=min(fract(b),1.-fract(b))*vec2(.215,.072);
  float gap=smoothstep(.003,.007+width,min(e.x,e.y));
  base*=.84+.26*grainM(floor(b)+line*3.);
  base=mix(vec3(.62,.58,.49),base,gap);
 }
 if(s==8.){
  // 折板の屋根裏。山は a 方向へ0.2mごと。
  float w=fract(U.x/.2);
  float crest=smoothstep(.0,.12,w)*(1.-smoothstep(.48,.60,w));
  base*=mix(.74,1.04,crest)*(.96+.06*cloudM(U*2.));
 }
 if(s==10.){
  // 黒地に白い斜め格子の台。
  float px=width*1.2+.0008;
  float a=abs(fract((U.x/.36+U.y/.52))-.5),b=abs(fract((U.x/.36-U.y/.52))-.5);
  float w=min(a,b)*.296;
  base=mix(vec3(.80,.79,.76),base*(.92+.12*cloudM(U*30.)),smoothstep(.004,.004+px+.002,w));
 }
 if(s==11.){
  // 縦溝の板。
  float w=abs(fract(U.x/.038)-.5)*2.;
  base*=mix(.86,mix(.52,1.05,smoothstep(.12,.45,w)),1.-smoothstep(.008,.05,width));
 }
 if(s==12.)base*=.95+.05*cloudM(U*vec2(380.,380.))*fine;
 if(s==13.){
  float a=cloudM(P.xy*31.+P.z*17.);
  base*=.55+.8*a;
 }
 if(s==15.)extra=vec3(.035)*pow(max(0.,reflect(-v,n).y),6.);
 if(s==16.)base*=.90+.16*cloudM(U*vec2(24.,24.))+.06*grainM(floor(U*260.))*fine;
 if(s==17.){
  // 紐を編んだ椅子の背。
  vec2 w=vec2(U.x+U.y,U.x-U.y)/.052;
  vec2 e=abs(fract(w)-.5);
  if(max(e.x,e.y)<.36&&width<.05)discard;
  base*=.80+.3*max(e.x,e.y);
 }
 if(s>=20.){
  if(s==21.){base*=.86+.10*day;}
  else{
   vec4 ink=texture2D(paperM,U);
   if(s>=40.){if(ink.a<.5)discard;ink.rgb/=ink.a;}
   base*=ink.rgb;
   if(s>=30.&&s!=40.){gl_FragColor=vec4(haze(base*1.06,P),1.);return;}
  }
 }
 gl_FragColor=vec4(haze(max(base*light+extra,vec3(0.)),P),1.);
}`
