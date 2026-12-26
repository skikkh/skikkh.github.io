// P23 館内の部材をまとめる。各頂点に室内照明を焼き、材質は無地・版下・画面の3種だけにする。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {world} from './hall-p23-plan.js'
const pi=Math.PI
const norm=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]}
export const mul=(c,k)=>c.map(v=>v*k)

// 照明: 位置 [u,y,v]、色、届く半径、向きと絞り。部屋ごとに分け、遮る壁は床だけで調べる。
export function lighting(rooms){
 return (room,p,n)=>{
  const {ambient,lamps}=rooms[room]
  let r=ambient[0]*(1+.18*n[1]),g=ambient[1]*(1+.18*n[1]),b=ambient[2]*(1+.18*n[1])
  for(const l of lamps){
   const x=l.p[0]-p[0],y=l.p[1]-p[1],z=l.p[2]-p[2],d2=x*x+y*y+z*z
   if(d2>l.r*l.r*30)continue
   const d=Math.sqrt(d2)||1
   let k=(x*n[0]+y*n[1]+z*n[2])/d
   k=l.wrap?(k+l.wrap)/(1+l.wrap):k
   if(k<=0)continue
   k/=1+d2/(l.r*l.r)
   if(l.dir){
    const c=-(x*l.dir[0]+y*l.dir[1]+z*l.dir[2])/d
    const t=Math.max(0,Math.min(1,(c-l.edge)/(l.core-l.edge)))
    k*=t*t*(3-2*t)
   }
   r+=k*l.c[0];g+=k*l.c[1];b+=k*l.c[2]
  }
  // 灯のすぐ脇だけが飛ばないよう、受ける光に上限を置く。
  const m=Math.max(r,g,b),k=m>1.25?1.25/m:1
  return [r*k,g*k,b*k]
 }
}
export function aim(p,to,c,r,core=.93,edge=.7){return {p,c,r,dir:norm(to[0]-p[0],to[1]-p[1],to[2]-p[2]),core,edge}}

// 無地は U.x=-1-光沢。版下と画面は U が原図の座標。
// sky を渡すと、U.y の整数部に仕上げの種類、小数部に灯りに対する昼光の割合を納める。
export function kit(shade,sky){
 const pos=[],nor=[],col=[],tex=[],idx=[]
 let room='第1室',skin=0,share=0
 function vertex(p,n,c,t){
  if(sky&&t[0]<0)t=[t[0],skin+.04+.9*Math.min(1,share/4)]
  pos.push(...world(...p));nor.push((.674*n[0]-.739*n[2]),n[1],(.739*n[0]+.674*n[2]))
  col.push(...c);tex.push(...t)
  return pos.length/3-1
 }
 const tone=(p,n,c,glow)=>{
  share=0
  if(glow)return c
  const e=shade(room,p,n)
  if(sky){
   // 昼の合計が白く飛ばないよう、足す光は灯りの残りまでに抑える。
   const l=e[0]*.3+e[1]*.6+e[2]*.1
   share=Math.min(sky(room,p,n),Math.max(0,1.16-l))/l
  }
  return [c[0]*e[0],c[1]*e[1],c[2]*e[2]]
 }
 function quad(ps,n,c,{t,gloss=0,glow}={}){
  const a=pos.length/3
  ps.forEach((p,i)=>vertex(p,Array.isArray(n[0])?n[i]:n,tone(p,Array.isArray(n[0])?n[i]:n,Array.isArray(c[0])?c[i]:c,glow),t?t[i]:[-1-gloss,0]))
  for(let i=2;i<ps.length;i++)idx.push(a,a+i-1,a+i)
 }
 // 曲がった壁。s0〜s1 と y0〜y1 を頂点照明に足りる大きさへ分ける。lean は天端の前への出。
 function wall(path,y0,y1,c,o={}){
  const {s0=0,s1=path.length,step=.32,rise=.42,off=0,lean=0,rect,flip,gloss=0,glow}=o
  const nx=Math.max(1,Math.ceil((s1-s0)/step)),ny=Math.max(1,Math.ceil((y1-y0)/rise)),a=pos.length/3
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const f=i/nx,k=j/ny,y=y0+(y1-y0)*k
   const q=path.at(s0+(s1-s0)*f,off+lean*(typeof lean==='number'?y/4:0)),n=flip?mul(q.n,-1):q.n
   const p=[q.u,y,q.v],paint=typeof c==='function'?c(f,k,s0+(s1-s0)*f,y):c
   vertex(p,n,tone(p,n,paint,glow),rect?[rect[0]+(rect[2]-rect[0])*f,rect[1]+(rect[3]-rect[1])*k]:[-1-gloss,0])
   if(i&&j){
    const e=a+j*(nx+1)+i
    idx.push(e-nx-2,e-nx-1,e,e-nx-2,e,e-1)
   }
  }
 }
 // 壁の天端・下端の帯。
 function shelf(path,y,d0,d1,c,o={}){
  const {s0=0,s1=path.length,step=.32,down,gloss=0,glow}=o,n=[0,down?-1:1,0]
  const count=Math.max(1,Math.ceil((s1-s0)/step)),a=pos.length/3
  for(let i=0;i<=count;i++){
   const s=s0+(s1-s0)*i/count
   for(const d of [d0,d1]){const q=path.at(s,d),p=[q.u,y,q.v];vertex(p,n,tone(p,n,c,glow),[-1-gloss,0])}
   if(i){const e=a+i*2;idx.push(e-2,e-1,e+1,e-2,e+1,e)}
  }
 }
 // 壁面に沿う細い線。五線譜の線と輪郭を面の解像度に依存させない。
 function trace(path,points,width,c,off=.006){
  const a=pos.length/3
  points.forEach(([s,y],i)=>{
   const [p,q]=[points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)]]
   const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,x=-(q[1]-p[1])/l*width/2,z=(q[0]-p[0])/l*width/2
   for(const k of [-1,1]){
    const f=path.at(s+k*x,off),w=[f.u,y+k*z,f.v]
    vertex(w,f.n,tone(w,f.n,c),[-1,0])
   }
   if(i){const e=a+i*2;idx.push(e-2,e-1,e+1,e-2,e+1,e)}
  })
 }
 const turn=(a,x,z)=>[x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)]
 // 直方体。a は u から v への向き。c は6面共通、top は上面の色。
 function box(x,y,z,w,h,d,c,{a=0,gloss=0,glow,top}={}){
  const P=(i,j,k)=>{const [m,n]=turn(a,i*w/2,k*d/2);return [x+m,y+j*h/2,z+n]}
  const N=(i,j,k)=>{const [m,n]=turn(a,i,k);return [m,j,n]}
  for(const s of [-1,1]){
   quad([P(s,-1,-1),P(s,1,-1),P(s,1,1),P(s,-1,1)],N(s,0,0),c,{gloss,glow})
   quad([P(-1,-1,s),P(-1,1,s),P(1,1,s),P(1,-1,s)],N(0,0,s),c,{gloss,glow})
   quad([P(-1,s,-1),P(-1,s,1),P(1,s,1),P(1,s,-1)],N(0,s,0),s>0&&top||c,{gloss,glow})
  }
 }
 // 円柱と円錐台。両端の中心を結ぶ向きに置く。
 function rod(a,b,r,c,{r2=r,n=10,gloss=0,glow,caps=true}={}){
  const d=norm(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=Math.abs(d[1])>.9?[1,0,0]:[0,1,0]
  const e=norm(d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0])
  const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]]
  const start=pos.length/3
  for(let i=0;i<=n;i++){
   const t=i*2*pi/n,q=[0,1,2].map(j=>Math.cos(t)*e[j]+Math.sin(t)*f[j])
   for(const [m,w] of [[a,r],[b,r2]]){const p=[0,1,2].map(j=>m[j]+q[j]*w);vertex(p,q,tone(p,q,c,glow),[-1-gloss,0])}
   if(i){const k=start+i*2;idx.push(k-2,k-1,k+1,k-2,k+1,k)}
  }
  if(caps)for(const [m,w,s] of [[a,r,-1],[b,r2,1]]){
   if(w<.004)continue
   quad(Array.from({length:n},(_,i)=>{const t=i*2*pi/n;return [0,1,2].map(j=>m[j]+(Math.cos(t)*e[j]+Math.sin(t)*f[j])*w)}),mul(d,s),c,{gloss,glow})
  }
 }
 // 水平な板。外周は [u,v]。凹形も三角形へ分ける。
 function plate(poly,y,c,{down,gloss=0,glow,rect,holes=[]}={}){
  const list=poly.map(p=>new T.Vector2(...p)),n=[0,down?-1:1,0],a=pos.length/3
  let x0,y0,x1,y1
  if(rect){x0=Math.min(...poly.map(p=>p[0]));x1=Math.max(...poly.map(p=>p[0]));y0=Math.min(...poly.map(p=>p[1]));y1=Math.max(...poly.map(p=>p[1]))}
  for(const [u,v] of [poly,...holes].flat()){const p=[u,y,v];vertex(p,n,tone(p,n,c,glow),rect?[rect[0]+(rect[2]-rect[0])*(u-x0)/(x1-x0),rect[3]-(rect[3]-rect[1])*(v-y0)/(y1-y0)]:[-1-gloss,0])}
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(list,holes.map(h=>h.map(p=>new T.Vector2(...p)))))idx.push(a+i,a+j,a+k)
 }
 // 任意の平面座標を持つ厚板。map は [x,y,z] を館の [u,y,v] へ写す。
 function slab(poly,map,depth,c,{gloss=0,glow,face=c,back=c,faceUV}={}){
  const list=poly.map(p=>new T.Vector2(...p)),tris=T.ShapeUtils.triangulateShape(list,[])
  const o=map(0,0,0),dir=k=>{const q=map(...k);return norm(q[0]-o[0],q[1]-o[1],q[2]-o[2])}
  for(const s of [1,-1]){
   const n=dir([0,0,s]),a=pos.length/3
   for(const q of poly){const p=map(q[0],q[1],s>0?depth:0);vertex(p,n,tone(p,n,s>0?face:back,glow),s>0&&faceUV?faceUV(...q):[-1-gloss,0])}
   for(const [i,j,k] of tris)idx.push(a+i,a+j,a+k)
  }
  const sign=T.ShapeUtils.area(list)>0?1:-1
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length]
   quad([map(...p,0),map(...q,0),map(...q,depth),map(...p,depth)],dir([(q[1]-p[1])*sign,(p[0]-q[0])*sign,0]),c,{gloss,glow})
  }
 }
 return {
  quad,wall,shelf,trace,box,rod,plate,slab,turn,shade:(p,n)=>shade(room,p,n),
  in(name){room=name;return this},
  as(kind=0){skin=kind;return this},
  get count(){return idx.length/3},
  finish(name,material){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
   g.setIndex(idx);g.computeBoundingSphere()
   const mesh=new T.Mesh(g,material)
   mesh.name='P23 '+name;mesh.userData={group:52}
   return mesh
  }
 }
}
// 1.黒漆と床の反射だけを足した無地 2.赤・桃・黒の三色版 3.画面と蓋の絵
export function materials(light,print,screen){
 const base={vertexShader:vert,vertexColors:true,side:T.DoubleSide}
 const head=varying+air+`uniform float captureFloor;`
 const lamp=world(2.72,2.75,2.6).map(v=>v.toFixed(3)).join(',')
 const post=world(-4.45,5.2,-2.5).map(v=>v.toFixed(3)).join(',')
 const plain=new T.ShaderMaterial({...base,uniforms:light.uniforms,fragmentShader:head+`
  void main(){
   if(P.y<captureFloor)discard;
   vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
   if(dot(n,v)<0.)n=-n;
   float gloss=sat(-U.x-1.);
   float f=pow(1.-sat(dot(n,v)),4.);
   vec3 c=col*(1.+1.35*gloss*f);
   if(gloss>.001){
    vec3 r=reflect(-v,n);
    // 光源のある室内だけに映す。隣室の床へ壁越しの光を出さない。
    vec3 la=vec3(${lamp})-P,lb=vec3(${post})-P;
    float a=pow(sat(dot(r,normalize(la))),34.)*(1.-smoothstep(3.6,4.7,length(la))),b=pow(sat(dot(r,normalize(lb))),46.)*(1.-smoothstep(4.6,5.3,length(lb.xz)));
    c+=gloss*(.12+f)*(vec3(1.,.77,.46)*a*.72+vec3(.55,.63,.9)*b*.3+vec3(.035,.055,.105)*(.35+.65*sat(r.y+.25)));
   }
   gl_FragColor=vec4(haze(c,P),1.);
  }`})
 const ink=new T.ShaderMaterial({...base,transparent:true,forceSinglePass:true,depthWrite:false,uniforms:{...light.uniforms,hallPrint:{value:print}},fragmentShader:head+`
  uniform sampler2D hallPrint;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 m=texture2D(hallPrint,U).rgb;
   float a=max(m.r,max(m.g,m.b));
   if(a<.012)discard;
   vec3 c=(col*m.r+col*vec3(.985,.757,.823)*m.g+col*vec3(.075,.068,.075)*m.b)/(m.r+m.g+m.b);
   gl_FragColor=vec4(haze(c,P),a);
  }`})
 const image=new T.ShaderMaterial({...base,uniforms:{...light.uniforms,hallScreen:{value:screen}},fragmentShader:head+`
  uniform sampler2D hallScreen;
  void main(){
   if(P.y<captureFloor)discard;
   gl_FragColor=vec4(haze(col*texture2D(hallScreen,U).rgb,P),1.);
  }`})
 // 館の外へ開いた扉板だけは、会場の昼夜に合わせる。
 const yard=new T.ShaderMaterial({...base,uniforms:light.uniforms,fragmentShader:head+`
  void main(){
   if(P.y<captureFloor)discard;
   float late=max(night,smoothstep(.05,.88,after));
   vec3 n=normalize(toolNormal);if(dot(n,cameraPosition-P)<0.)n=-n;
   vec3 day=vec3(.46,.5,.56)+vec3(.62,.55,.45)*sat(dot(n,sun))*(1.-.6*dusk);
   gl_FragColor=vec4(haze(col*mix(day,vec3(.36,.29,.23),late),P),1.);
  }`})
 // 3階の仕上げ。1・2 寄木の板二方向 3 縦目の木 4 有孔の天井板 5 縦長のタイル 6 集成材の天板 7 布。
 // 昼は窓からの光を足し、夜は灯りだけにする。微分は分岐の前でまとめて取る。
 const cafe=new T.ShaderMaterial({...base,uniforms:light.uniforms,fragmentShader:head+`
  uniform sampler2D wood;
  float pick(vec2 k){return fract(sin(dot(k,vec2(12.9898,78.233)))*4375.545);}
  void main(){
   if(P.y<captureFloor)discard;
   vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
   if(dot(n,v)<0.)n=-n;
   vec2 o=P.xz-vec2(157.799,107.229);
   vec2 q=vec2(dot(o,vec2(.674,.739)),dot(o,vec2(-.739,.674)));
   float kind=floor(U.y+.002),share=max(0.,U.y-kind-.04)*4.4445,gloss=sat(-U.x-1.);
   float facing=abs(dot(n.xz,vec2(.674,.739))),flat1=step(.7,abs(n.y));
   float run=mix(q.x,q.y,step(.6,facing));
   vec2 slope=vec2(q.x+q.y,q.x-q.y)*.7071;
   vec2 g=mix(vec2(P.y,run),q,flat1);
   g=mix(g,slope,step(.5,kind)*step(kind,1.5));
   g=mix(g,slope.yx,step(1.5,kind)*step(kind,2.5));
   float grain=texture2D(wood,g*vec2(.31,1.7)).g;
   vec2 slot=q/vec2(.046,.0215),tile=vec2(run/.066,P.y/.205),strip=vec2(q.y/.043,q.x/.34);
   float fs=max(fwidth(slot.x),fwidth(slot.y)),ft=max(fwidth(tile.x),fwidth(tile.y)),fb=max(fwidth(strip.x),fwidth(strip.y)),fm=length(fwidth(q));
   vec3 c=col;
   if(kind>.5&&kind<3.5)c*=.74+.38*grain;
   else if(kind>3.5&&kind<4.5){
    vec2 a=abs(fract(q/.6)-.5),h=abs(fract(slot)-.5);
    float edge=max(a.x,a.y),inside=1.-step(.445,edge);
    float hole=(1.-smoothstep(.29,.37,h.x))*(1.-smoothstep(.14,.24,h.y));
    c*=1.-.66*inside*mix(.26,hole,1.-smoothstep(.3,.95,fs));
    c*=1.-.35*smoothstep(.4915,.496,edge)*(1.-smoothstep(.004,.02,fm));
   }else if(kind>4.5&&kind<5.5){
    vec2 a=abs(fract(tile)-.5);
    float joint=max(smoothstep(.455,.475,a.x),smoothstep(.484,.491,a.y))*(1.-smoothstep(.2,.8,ft));
    c*=(.86+.28*pick(floor(tile)))*(1.-.3*joint);
   }else if(kind>5.5&&kind<6.5){
    float row=floor(strip.x),tone=pick(vec2(row,floor(strip.y+.37*row)));
    c*=mix(1.,.87+.24*tone,1.-smoothstep(.25,.9,fb))*(.8+.28*grain);
   }else if(kind>6.5)c*=.95+.08*grain;
   float late=max(night,smoothstep(.05,.88,after)),f=pow(1.-sat(dot(n,v)),4.);
   vec3 day=(1.-late)*mix(vec3(.97,1.,1.05),vec3(1.12,.82,.62),dusk);
   c*=1.+share*day;
   if(gloss>.001){
    // 床と天板には、窓の並ぶ壁を面で映す。
    vec3 r=reflect(-v,n);
    float ru=dot(r.xz,vec2(.674,.739)),rv=dot(r.xz,vec2(-.739,.674)),t=(12.9-q.x)/max(.03,ru);
    vec2 hit=vec2(q.y+t*rv,P.y+t*r.y-5.5927);
    float span=max(max(1.-smoothstep(1.25,1.5,abs(hit.x-.185)),1.-smoothstep(1.66,1.92,abs(hit.x+3.41))),1.-smoothstep(1.25,1.5,abs(hit.x+7.015)));
    float seen=step(.03,ru)*step(q.x,12.9)*span*(1.-smoothstep(1.,1.25,abs(hit.y-1.73)));
    c+=gloss*(.05+.6*f)*seen*day*.8+gloss*f*vec3(.1,.075,.06);
   }
   gl_FragColor=vec4(haze(c,P),1.);
  }`})
 // 窓・引き戸・吊り下げたグラス。頂点の赤に濃さを納める。
 const pane=new T.ShaderMaterial({...base,uniforms:light.uniforms,transparent:true,depthWrite:false,forceSinglePass:true,fragmentShader:head+`
  void main(){
   if(P.y<captureFloor)discard;
   vec3 d=normalize(P-cameraPosition),n=normalize(toolNormal);
   float f=pow(1.-abs(dot(d,n)),4.);
   vec3 tint=mix(vec3(.3,.33,.34),atmosphere(reflect(d,n)),.55);
   gl_FragColor=vec4(haze(tint,P),col.r*(.1+.56*f));
  }`})
 return {plain,ink,image,yard,cafe,pane}
}
