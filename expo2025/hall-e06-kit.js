// E06 ノモの国　館内の形状と材質。画像・外部素材は使わず、形と計算だけで描く。
import * as T from './lib/three.module.min.js'
import {X0,Z0,CU,CV} from './hall-e06-plan.js'
// 材質の種類。シェーダー内の番号と対応する。
export const K={matte:0,glow:1,oak:2,pondFloor:3,pondWall:4,forestFloor:5,valleyFloor:6,slat:7,skyFloor:8,skyWall:9,
 rock:10,net:11,perforated:12,bark:13,plaster:14,stone:15,tableMap:16,ink:17,leaf:18,coir:19,screen:20,lantern:21,crystal:22,
 fan:23,mycelium:24,carpet:25,paving:26,tableLight:27,moss:28,mist:29}
export function random(seed){
 let a=seed>>>0
 return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}
const V=(x,y,z)=>new T.Vector3(x,y,z)
// 点は [u,高さ,v]。この順は右手系なので外積の向きがそのまま使える。
export function builder(){
 const P=[],N=[],C=[],S=[],U=[],J=[]
 let room=0
 function put(p,n,c,s,t){
  P.push(X0-CU*p[0]-CV*p[2],p[1],Z0+CV*p[0]-CU*p[2])
  N.push(-CU*n[0]-CV*n[2],n[1],CV*n[0]-CU*n[2])
  C.push(c[0],c[1],c[2]);S.push(s[0],room,s[1]||0,s[2]||0);U.push(t?t[0]:0,t?t[1]:0)
  return P.length/3-1
 }
 function face(points,c,s,uv,n){
  if(!n){
   n=[0,0,0]
   for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])
   }
   const l=Math.hypot(...n)
   if(l<1e-9)return
   n=n.map(x=>x/l)
  }
  const j=points.map((p,i)=>put(p,n,c,s,uv?.[i]))
  for(let i=2;i<j.length;i++)J.push(j[0],j[i-1],j[i])
 }
 // 壁。模様の座標は床沿いの距離と高さ。
 function wall(a,b,y0,y1,c,s,t=0){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])
  face([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],c,s,[[t,y0],[t+l,y0],[t+l,y1],[t,y1]])
  return t+l
 }
 // 斜めの上端を持つ開口。holes は [始点,終点,始点側の高さ,終点側の高さ]。
 function holed(a,b,h,holes,c,s,depth=0,jamb=[.02,.02,.022]){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l
  const at=(d,y,r=0)=>[a[0]+x*d-z*r,y,a[1]+z*d+x*r]
  const part=(d,e,y0,y1,y2,y3)=>face([at(d,y0),at(e,y1),at(e,y2),at(d,y3)],c,s,[[d,y0],[e,y1],[e,y2],[d,y3]])
  let last=0
  for(const [d,e,g,f]of holes){
   if(d>last)part(last,d,0,0,h,h)
   part(d,e,g,f,h,h)
   if(depth){
    face([at(d,0),at(d,0,depth),at(d,g,depth),at(d,g)],jamb,[0])
    face([at(e,0),at(e,0,depth),at(e,f,depth),at(e,f)],jamb,[0])
    face([at(d,g),at(e,f),at(e,f,depth),at(d,g,depth)],jamb,[0])
   }
   last=e
  }
  if(l>last)part(last,l,0,0,h,h)
 }
 function flat(poly,y,c,s,down=false){
  const list=T.ShapeUtils.triangulateShape(poly.map(([a,b])=>new T.Vector2(a,b)),[])
  const j=poly.map(([a,b])=>put([a,y,b],[0,down?-1:1,0],c,s,[a,b]))
  for(const t of list)J.push(j[t[0]],j[t[1]],j[t[2]])
 }
 function box(u0,u1,y0,y1,v0,v1,c,s=[0]){turned([(u0+u1)/2,(v0+v1)/2],0,(u1-u0)/2,(v1-v0)/2,y0,y1,c,s)}
 function turned([a,b],t,l,w,y0,y1,c,s=[0],top=1){
  const x=Math.cos(t),z=Math.sin(t)
  const at=([p,q],k,y)=>[a+(x*p*l-z*q*w)*k,y,b+(z*p*l+x*q*w)*k]
  const f=[[-1,-1],[-1,1],[1,1],[1,-1]]
  for(let i=0;i<4;i++){
   const p=f[i],q=f[(i+1)%4],d=2*(i%2?l:w)
   face([at(p,1,y0),at(q,1,y0),at(q,top,y1),at(p,top,y1)],c,s,[[0,y0],[d,y0],[d,y1],[0,y1]])
  }
  face(f.map(p=>at(p,top,y1)),c,s,f.map(([p,q])=>[p*l*top,q*w*top]))
  face([...f].reverse().map(p=>at(p,1,y0)),c,s)
 }
 // 管。向きを順に運び、曲がりで捻れないようにする。r は数または位置の関数。
 function tube(path,r,c,s=[0],n=6,closed=false){
  const q=path.map(p=>V(...p)),m=q.length
  let side
  const rows=[]
  for(let i=0;i<m;i++){
   const d=(closed?q[(i+1)%m]:q[Math.min(i+1,m-1)]).clone().sub(closed?q[(i+m-1)%m]:q[Math.max(i-1,0)]).normalize()
   side=side||(Math.abs(d.y)>.8?V(1,0,0):V(0,1,0))
   side=side.clone().addScaledVector(d,-side.dot(d)).normalize()
   const up=d.clone().cross(side),R=typeof r==='function'?r(i/(m-1)):r,row=[]
   for(let k=0;k<=n;k++){
    const t=2*Math.PI*k/n,o=side.clone().multiplyScalar(Math.cos(t)).addScaledVector(up,Math.sin(t))
    row.push(put(q[i].clone().addScaledVector(o,R).toArray(),o.toArray(),c,s,[k/n,q[i].y]))
   }
   rows.push(row)
  }
  for(let i=0;i<(closed?m:m-1);i++)for(let k=0;k<n;k++){
   const a=rows[i],b=rows[(i+1)%m]
   J.push(a[k],b[k],a[k+1],a[k+1],b[k],b[k+1])
  }
 }
 function drum(u,v,y0,y1,r0,r1,c,s=[0],n=20,cap=true){
  const slope=(r0-r1)/(y1-y0),l=Math.hypot(1,slope),rows=[]
  for(let k=0;k<=n;k++){
   const t=2*Math.PI*k/n,x=Math.cos(t),z=Math.sin(t),m=[x/l,slope/l,z/l]
   rows.push([put([u+x*r0,y0,v+z*r0],m,c,s,[k/n,y0]),put([u+x*r1,y1,v+z*r1],m,c,s,[k/n,y1])])
  }
  for(let k=0;k<n;k++){const [a,b]=rows[k],[d,e]=rows[k+1];J.push(a,b,d,d,b,e)}
  if(cap&&r1>.001)disc(u,v,y1,r1,c,s,n)
 }
 function disc(u,v,y,r,c,s=[0],n=20,ru=r){
  const list=Array.from({length:n},(_,k)=>{const t=-2*Math.PI*k/n;return [Math.cos(t),Math.sin(t)]})
  face(list.map(([x,z])=>[u+x*ru,y,v+z*r]),c,s,list,[0,1,0])
 }
 function ring(u,v,y,r0,r1,c,s=[0],n=32,k0=1){
  for(let k=0;k<n;k++){
   const a=2*Math.PI*k/n,b=2*Math.PI*(k+1)/n
   const at=(r,t)=>[u+Math.cos(t)*r*k0,y,v+Math.sin(t)*r]
   face([at(r0,a),at(r1,a),at(r1,b),at(r0,b)],c,s,[[a,0],[a,1],[b,1],[b,0]],[0,1,0])
  }
 }
 function ball(u,y,v,r,c,s=[0],n=12,m=8,ry=r){
  const rows=[]
  for(let i=0;i<=m;i++){
   const f=Math.PI*i/m,row=[]
   for(let k=0;k<=n;k++){
    const t=2*Math.PI*k/n,x=Math.sin(f)*Math.cos(t),h=Math.cos(f),z=Math.sin(f)*Math.sin(t)
    row.push(put([u+x*r,y+h*ry,v+z*r],[x,h,z],c,s,[k/n,i/m]))
   }
   rows.push(row)
  }
  for(let i=0;i<m;i++)for(let k=0;k<n;k++){
   const a=rows[i],b=rows[i+1]
   if(i)J.push(a[k],a[k+1],b[k])
   if(i<m-1)J.push(a[k+1],b[k+1],b[k])
  }
 }
 function sheet(rows,c,s,uv){
  // 格子状の面。各点の法線は隣との差から求める。
  const h=rows.length,w=rows[0].length,at=(i,k)=>V(...rows[Math.max(0,Math.min(h-1,i))][Math.max(0,Math.min(w-1,k))])
  const id=rows.map((r,i)=>r.map((p,k)=>{
   const n=at(i,k+1).sub(at(i,k-1)).cross(at(i+1,k).sub(at(i-1,k)))
   if(n.lengthSq()<1e-14)n.set(0,1,0)
   return put(p,n.normalize().toArray(),c,s,uv?uv(i/(h-1),k/(w-1)):[k/(w-1),i/(h-1)])
  }))
  for(let i=1;i<h;i++)for(let k=1;k<w;k++)J.push(id[i-1][k-1],id[i-1][k],id[i][k-1],id[i-1][k],id[i][k],id[i][k-1])
 }
 function mesh(name,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('style',new T.Float32BufferAttribute(S,4))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(J);g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.name='ノモの国 館内 '+name;m.userData.group=46
  return m
 }
 return {face,wall,holed,flat,box,turned,tube,drum,disc,ring,ball,sheet,mesh,room(n){room=n},size:()=>J.length/3}
}
const vertexShader=`
attribute vec4 style;
varying vec3 W,C,L;
varying vec4 S;
varying vec2 st;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 W=p.xyz;C=color;S=style;st=uv;
 L=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const common=`
varying vec3 W,C,L;
varying vec4 S;
varying vec2 st;
uniform float time,night,after,captureFloor;
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hash2(vec2 p){return vec2(hash(p),hash(p+17.31));}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
// 不揃いな多角形。x は隣との境までの近さ、y は区画ごとの乱数。
vec2 cells(vec2 p,float loose){
 vec2 i=floor(p),f=fract(p);
 float a=9.,b=9.,id=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  vec2 g=vec2(float(x),float(y)),c=i+g;
  vec2 d=g+.5+vec2(.5*mod(c.y,2.)-.25,0.)+loose*(hash2(c)-.5)-f;
  float e=length(d);
  if(e<a){b=a;a=e;id=hash(c+3.7);}else if(e<b)b=e;
 }
 return vec2(b-a,id);
}
vec2 planOf(vec3 p){
 vec2 d=p.xz-vec2(${X0},${Z0});
 return vec2(${CV}*d.y-${CU}*d.x,-${CV}*d.x-${CU}*d.y);
}
float away(vec2 q,vec2 c,float r){vec2 d=(q-c)/r;return exp(-dot(d,d));}
float line(float d,float w){float f=max(fwidth(d),.0001);return 1.-smoothstep(w,w+1.3*f,abs(d));}
`
const list=(a,k=2)=>a.map(x=>Number(x).toFixed(k)).join(',')
// 展示の明かりは配置の表から式へ展開し、床と周囲の面が同じ位置・色で受ける。
export function materials(light,print,lamps){
 const {time,night,after,captureFloor}=light.uniforms
 const uniforms={time,night,after,captureFloor,print:{value:print}}
 const sum=rows=>rows.map(([u,v,r,c])=>`g+=vec3(${list(c,3)})*away(q,vec2(${list([u,v])}),${list([r])});`).join('\n ')
 const solid=new T.ShaderMaterial({name:'ノモの国 館内',uniforms,vertexColors:true,side:T.DoubleSide,vertexShader,fragmentShader:common+`
uniform sampler2D print;
vec3 forestGlow(vec2 q){vec3 g=vec3(0.);
 ${sum(lamps.forest)}
 return g;}
vec3 valleyGlow(vec2 q){vec3 g=vec3(0.);
 ${sum(lamps.valley)}
 return g;}
vec3 earthGlow(vec2 q){vec3 g=vec3(0.);
 ${sum(lamps.earth)}
 return g;}
// 映像室の床。渦巻く線、中心の輪、外側の放射線。現地写真の一場面を式で近似。
vec3 skyFloor(vec2 q){
 vec2 d=q-vec2(31.706,-13.927);
 float r=length(d),t=atan(d.y,d.x),k=time*.18;
 vec3 c=mix(vec3(.085,.075,.31),vec3(.16,.13,.42),noise(q*.55+k));
 float arm=fract((t+1.9*log(r+.35)-k*1.7)/6.283185*7.);
 float fade=smoothstep(.2,.7,r)*(1.-smoothstep(3.6,5.6,r));
 float w=max(.012,.018/max(r,.3));
 float swirl=line(arm-.5,w*2.2)+.55*line(fract(arm+.17)-.5,w)+.45*line(fract(arm+.74)-.5,w);
 c+=vec3(.93,1.,.74)*swirl*fade*1.15;
 c+=vec3(.95,.98,1.)*(1.-smoothstep(.3,.9,r))*.85;
 for(int i=0;i<3;i++){
  float a=float(i),R=1.55+1.32*a;
  c+=mix(vec3(.3,.9,1.),vec3(1.,.42,.78),.5+.5*sin(a*2.+k))*line(r-R,.012)*.65;
 }
 float burst=line(fract(t/6.283185*46.)-.5,.055)*smoothstep(4.25,4.5,r)*(1.-smoothstep(5.1,5.3,r));
 c+=mix(vec3(1.,.9,.38),vec3(.4,1.,.8),step(.5,hash(vec2(floor(t*1.6),2.))))*burst*step(.4,hash(vec2(floor(t*1.6),7.)))*.75;
 vec2 g=q*2.3+vec2(k,-k*.6),id=floor(g);
 float spark=1.-smoothstep(.02,.09,length(fract(g)-.2-.6*hash2(id)));
 return c+vec3(.9,.95,1.)*spark*step(.45,hash(id+4.))*.7;
}
// 360度の壁。縦の光、草地の線、水平に流れる光。
vec3 skyWall(vec2 s){
 float t=time;
 float bay=floor(s.x/1.18),f=fract(s.x/1.18);
 vec3 c=mix(vec3(.075,.125,.66),vec3(.2,.27,.93),smoothstep(.3,3.9,s.y));
 float ray=noise(vec2(s.x*2.4+.8*sin(t*.09),.0))*noise(vec2(s.x*.67-t*.07,3.));
 c+=vec3(.29,.5,1.)*smoothstep(.22,.74,ray)*(.35+.65*smoothstep(.2,3.,s.y));
 c+=vec3(.8,.92,1.)*smoothstep(.56,.8,ray)*.9;
 float land=.98+.2*noise(vec2(s.x*.7,1.));
 float grass=step(s.y,land-.28+.42*noise(vec2(s.x*17.,2.)));
 c=mix(c,vec3(.1,.34,.62),grass*.7*smoothstep(0.,.5,s.y));
 for(int i=0;i<4;i++){
  float a=float(i),y=1.35+.55*a+.24*sin(s.x*.31+a*2.1+t*.16)+.07*sin(s.x*1.3-t*.4+a);
  c+=vec3(.75,.93,1.)*line(s.y-y,.006)*(.34+.5*noise(vec2(s.x*.6+t*.35,a)));
 }
 vec2 g=vec2(s.x*.9,s.y*1.2-t*.11),id=floor(g);
 c+=vec3(1.,.98,.86)*(1.-smoothstep(.015,.06,length(fract(g)-.2-.6*hash2(id))))*step(.62,hash(id));
 // 白い縦長の板の継ぎ目。隣り合う板は僅かに傾き、明るさが変わる。
 c*=.86+.2*hash(vec2(bay,3.));
 return c*(1.-.8*line(min(f,1.-f)*1.18,.007));
}
void main(){
 if(W.y<captureFloor)discard;
 vec3 V=normalize(cameraPosition-W),n=normalize(L);
 if(dot(n,V)<0.)n=-n;
 vec2 q=planOf(W);
 float k=floor(S.x+.5),room=floor(S.y+.5),far=distance(cameraPosition,W),y=W.y;
 float dark=max(night,after),rim=pow(1.-abs(dot(n,V)),3.);
 vec3 base=C,result=vec3(0.),env=vec3(0.),spec=vec3(0.);
 float down=.5+.5*n.y;
 // 0前室 1池 2森 3谷 4空 5返却 6大地
 if(room<.5){
  env=vec3(.055,.058,.066)+vec3(.62,.6,.56)*(1.-.93*dark)*away(q,vec2(-10.3,-13.9),2.1)*(.4+.6*down);
  env+=vec3(.35,.24,.14)*dark*away(q,vec2(-10.3,-13.9),1.7);
 }else if(room<1.5){
  env=vec3(.012,.013,.03)+vec3(.05,.08,.42)*exp(-y*.85)*(.55+.45*max(0.,-n.y));
 }else if(room<2.5){
  env=vec3(.019,.019,.034)+forestGlow(q)*exp(-abs(y-.55)*.8)*(.45+.35*abs(n.y));
  env+=vec3(.21,.2,.265)*(.35+.65*down)*(1.-smoothstep(6.5,10.5,q.x));
 }else if(room<3.5){
  env=vec3(.016,.017,.02)+valleyGlow(q)*exp(-abs(y-1.35)*.55)*.75;
  float top=smoothstep(1.2,4.8,y);
  env+=vec3(.2,.205,.215)*(.09+.62*top)*(.3+.7*noise(q*.8+2.));
 }else if(room<4.5){
  env=vec3(.13,.145,.34)*(.8+.3*down)*(1.-smoothstep(4.2,5.6,y)*.86);
 }else if(room<5.5){
  env=vec3(.71,.73,.75)*(.72+.28*down)*(.86+.2*smoothstep(0.,2.6,y));
 }else{
  // 葉の形の影と、植え込みを照らす明るい所を分ける。
  float leaf=smoothstep(.38,.66,noise(q*1.45+vec2(y*.7,.3*y)))*smoothstep(.32,.6,noise(q*3.1-y));
  env=vec3(.31,.295,.275)*(.62+.38*down)*(.72+.5*leaf);
  env*=mix(1.,.48,smoothstep(-6.05,-5.45,q.y));
  env+=earthGlow(q)*(.4+.6*down)*(1.-.45*smoothstep(1.7,3.4,y));
  env+=vec3(.9,.92,1.)*(1.-.95*dark)*(away(q,vec2(16.5,-4.9),1.5)+away(q,vec2(11.9,-3.6),1.5))*.65;
 }
 if(k<.5){result=base*env;spec=env*rim*.12;}
 else if(k<1.5){result=base*(1.+S.z);}
 else if(k<2.5){
  // 黒く塗った楢の突板。木目は縦。
  float g=noise(vec2(st.x*38.,st.y*1.6+S.w*9.))*.55+noise(vec2(st.x*120.,st.y*5.))*.3;
  base*=.78+.46*g*(1.-smoothstep(9.,17.,far));
  result=base*env;spec=env*(.05+.42*rim);
 }else if(k<3.5){
  // 池。同心の光の線と、流れる光の粒。中心は写真の暗い水面。
  vec2 c=q-vec2(-3.3,-11.32);
  float r=length(c*vec2(1.,1.12)),a=atan(c.y,c.x),t=time;
  float wob=.14*sin(a*3.+t*.23)+.08*sin(a*5.-t*.31);
  result=vec3(.006,.008,.055)+vec3(.018,.02,.32)*noise(q*.7+vec2(t*.07,0.));
  result+=vec3(.01,.13,.16)*(1.-smoothstep(.5,1.05,r+wob));
  for(int i=0;i<4;i++){
   float R=1.02+.36*float(i)+wob*(1.+.35*float(i));
   result+=mix(vec3(.72,.75,1.),vec3(.62,.3,1.),float(i)*.3)*(line(r-R,.011)*1.35+.18*exp(-abs(r-R)*21.));
  }
  for(int j=0;j<2;j++){
   vec2 g=q*(j==0?5.2:9.)+vec2(t*.21,-t*.13)*(1.+float(j)),id=floor(g);
   float d=length(fract(g)-.18-.64*hash2(id));
   result+=mix(vec3(1.,.5,.82),vec3(.62,.86,1.),hash(id+2.))*(1.-smoothstep(.03,.12+fwidth(g.x),d))*step(.36,hash(id+9.))*smoothstep(1.7,2.7,r+.5*noise(q))*1.1;
  }
 }else if(k<4.5){
  float panel=line(fract(st.x/1.82+.5)-.5,.004);
  vec2 g=vec2(st.x*4.2,st.y*4.2-time*.05),id=floor(g);
  float d=length(fract(g)-.2-.6*hash2(id));
  float low=1.-smoothstep(.5,2.4,st.y);
  result=base*(env+.02)*(1.-.7*panel);
  result+=vec3(.42,.6,1.)*(1.-smoothstep(.03,.09,d))*step(.68,hash(id+3.))*low*.6;
  float wave=noise(vec2(st.x*.8+time*.05,st.y*2.6+1.4*noise(vec2(st.x*1.3,time*.09))));
  result+=vec3(.02,.03,.34)*smoothstep(.5,.72,wave)*low;
 }else if(k<5.5){
  // 白い石片は周縁で疎らになり、黒い床へ移る。平面図の点描の境と写真の目地。
  vec2 c=cells(q*8.1,.52);
  float a=dot(q-vec2(-4.79,-21.15),vec2(.8432,-.5377)),b=dot(q-vec2(-4.79,-21.15),vec2(.529,.848));
  float e=dot(q-vec2(2.54,-9.22),vec2(-.5243,-.8516)),m=min(min(a,b),min(e,min(q.y+26.2,9.6-q.x)));
  float white=step(c.y,smoothstep(.12,1.55,m+.5*(noise(q*.9)-.5)));
  vec3 tile=mix(vec3(.018,.018,.021),vec3(.63,.62,.61)*(.78+.34*hash(vec2(c.y*91.,2.))),white);
  float seam=smoothstep(.02,.055+fwidth(q.x)*8.,c.x);
  base=tile*mix(.42,1.,seam);
  vec3 g=forestGlow(q);
  float spot=away(q,vec2(3.6,-18.8),3.1)*.55+away(q,vec2(5.8,-15.4),2.4)*.4;
  // 木の照明が床に落とす輪と葉の影。
  vec2 h=q-vec2(6.1,-19.1);float R=length(h);
  float halo=smoothstep(.09,.02,abs(R-1.28))+.7*smoothstep(.12,.03,abs(R-1.9))*step(.42,noise(vec2(atan(h.y,h.x)*4.,1.)));
  result=base*(vec3(.05,.047,.075)+g*1.15+vec3(.55,.52,.6)*(spot+.5*halo));
  spec=g*pow(rim,1.)*.24;
 }else if(k<6.5){
  vec2 c=cells(q*1.75,.86);
  float seam=1.-smoothstep(.012,.024+fwidth(q.x)*2.,c.x);
  vec3 g=valleyGlow(q);
  result=vec3(.021,.022,.025)*(1.+4.*env)+vec3(.31,.32,.33)*seam*(.1+.75*g+.18*noise(q*.7));
  result+=g*(.035+.34*rim)*(.7+.5*noise(q*7.));
 }else if(k<7.5){
  // 滝の下は黒い水切り格子。二本の淡い道が中央の扉へ合流する。
  float x=clamp((q.x-19.6)/3.1,0.,1.),c=abs(q.y+15.607);
  float mid=mix(2.55,.52,x),road=1.-smoothstep(.62,.66,abs(c-mid));
  float slot=line(fract(q.x/.052)-.5,.16)*(1.-smoothstep(4.,11.,far));
  float beam=pow(.5+.5*sin(q.y*2.9+1.2*sin(q.x)),5.);
  base=mix(vec3(.03)*(1.-.6*slot),vec3(.27,.275,.29),road);
  result=base*(vec3(.1,.105,.12)+vec3(.95,1.,1.08)*beam*exp(-abs(q.x-20.4)*.75));
  // 橙、紫、緑の三つの光の群れ。粒は写真の楕円形。
  vec2 g=q*vec2(13.,9.)+vec2(time*.16,0.),id=floor(g);
  float grain=1.-smoothstep(.2,.42,length((fract(g)-.5-.3*(hash2(id)-.5))*vec2(1.,1.3)));
  float drift=.35*sin(time*.21);
  vec3 swarm=vec3(1.,.36,.04)*away(q,vec2(20.7,-12.9+drift),.72)+vec3(.55,.2,1.)*away(q,vec2(20.5,-15.2-drift),.5)+vec3(.1,.95,.6)*away(q,vec2(20.8,-17.3+drift),.7);
  result+=swarm*grain*step(.25,hash(id+5.))*(.55+.6*hash(id+8.))*(1.-.4*slot);
 }else if(k<8.5){result=skyFloor(q);spec=vec3(.1,.14,.35)*rim*.5;}
 else if(k<9.5)result=skyWall(st);
 else if(k<10.5){
  // 発光する岩。樹脂の横筋を残し、頂部のかざす面を明るくする。
  float t=time*.35+S.z*6.283;
  vec3 low=mix(vec3(.05,.27,.92),vec3(.5,.13,.95),.5+.5*sin(t)),hi=mix(vec3(.1,.78,.95),vec3(.36,.95,.72),.5+.5*sin(t*.73+1.7));
  float h=clamp(st.y,0.,1.);
  vec3 c=mix(low,hi,smoothstep(.15,.95,h+.22*noise(st*3.+t)));
  c=mix(c,vec3(1.,.32,.82),.55*smoothstep(.5,.8,noise(st*2.1-t*.4)));
  float rib=.5+.5*sin(W.y*420.);
  float fine=1.-smoothstep(1.4,4.2,far);
  result=c*(.32+.5*h)*(1.+.24*(rib-.5)*fine)+vec3(.55,.62,.75)*rim*.26;
 }else if(k<11.5){
  // 葉の網。細い枠の間は抜けている。
  vec2 c=cells(st*vec2(S.z,S.w),.8);
  if(c.x>.17+fwidth(st.x)*S.z*.25)discard;
  result=base*(env+vec3(.24,.225,.27))*(.7+.4*down);
 }else if(k<12.5){
  // 大地の天井。大小の有機的な孔。1.8mごとの枠は抜かない。
  vec2 c=cells(q*1.55+.35*vec2(noise(q*.9),noise(q*.9+7.)),.92);
  vec2 e=abs(fract(q/1.82)-.5);
  float frame=step(.478,max(e.x,e.y));
  if(frame<.5&&c.x>.19)discard;
  float lit=noise(q*.75+3.);
  result=base*(vec3(.36,.35,.33)+vec3(.8,.74,.6)*smoothstep(.62,.86,lit));
 }else if(k<13.5){
  float a=st.x*6.283185;
  float g=noise(vec2(a*7.,y*2.2+S.z*7.))*.6+noise(vec2(a*21.,y*5.))*.4;
  vec3 wood=mix(vec3(.075,.038,.02),vec3(.33,.19,.105),g);
  float white=smoothstep(-.42,.3,y-S.w+.55*(noise(vec2(a*9.,y*2.))-.5));
  base=mix(wood,vec3(.66,.65,.63)*(.75+.35*g),white);
  result=base*(env*1.15+.03);
 }else if(k<14.5){
  float g=noise(st*vec2(150.,150.));
  float seam=line(fract(st.x/2.73+.5)-.5,.0014);
  result=base*env*(.965+.07*g*(1.-smoothstep(2.,8.,far)))*(1.-.3*seam);
 }else if(k<15.5){
  float v=noise(q*1.1)*.5+noise(q*3.7)*.3+noise(q*24.)*.12;
  vec2 e=abs(fract(q/vec2(1.82,.91))-.5);
  base*=.83+.24*v;
  result=base*env*1.22*(1.-.12*step(.4965,max(e.x,e.y))*(1.-smoothstep(4.,12.,far)));
  spec=env*rim*.16;
 }else if(k<16.5){
  // 投影机の卓。海に浮かぶ緑の島と、8の字に流れる光。写真の一場面を式で近似。
  vec2 p=st;
  float n=noise(p*3.1+2.)*.65+noise(p*7.3)*.35;
  vec3 c=mix(vec3(.015,.05,.55),vec3(.04,.24,.9),noise(p*4.+time*.1));
  c=mix(c,mix(vec3(.05,.37,.16),vec3(.45,.72,.2),noise(p*19.)),smoothstep(.51,.56,n));
  c=mix(c,vec3(.85,.9,.95),smoothstep(.72,.78,n)*.8);
  float s=.0,best=9.;
  for(int i=0;i<18;i++){
   s=float(i)*.349066+time*.02;
   vec2 e=vec2(.62*sin(s),.5*sin(2.*s));
   best=min(best,length(p-e));
  }
  c+=vec3(.75,.93,1.)*(.95*exp(-best*best*150.)+.35*exp(-best*7.));
  result=c*1.05;
 }else if(k<17.5){
  vec4 ink=texture2D(print,st);ink.rgb*=ink.rgb;
  if(S.z<.5){if(ink.a<.35)discard;result=ink.rgb*(env+.12);}
  else if(S.z<1.5)result=ink.rgb*env*1.05;
  else {if(ink.a<.3)discard;result=ink.rgb*S.w;}
 }else if(k<18.5){
  float vein=line(st.x-.5,.018);
  base*=.72+.4*noise(st*vec2(5.,16.)+S.z*8.);
  result=base*(env*1.35+.02)*(1.+.3*vein)+base*vec3(.4,.55,.18)*max(0.,-dot(normalize(L),V))*.12;
 }else if(k<19.5){
  float g=noise(q*vec2(61.,13.))*.5+noise(q.yx*vec2(74.,17.)+4.)*.5;
  result=mix(vec3(.12,.045,.018),vec3(.5,.24,.1),g)*env*1.2;
 }else if(k<20.5){
  // 展示板の豆形の画面。色と建物の段だけを写真から近似し、読めない表示は描かない。
  vec3 sky=mix(vec3(.5,.93,1.),vec3(.12,.52,.95),st.y),paint=C;
  float mode=S.z;
  float roof=.34+.33*hash(vec2(floor(st.x*7.),mode));
  vec3 city=mix(paint,vec3(.08,.18,.75),step(.5,hash(vec2(floor(st.x*7.),4.))));
  float window=step(.3,fract(st.x*21.))*step(.35,fract(st.y*15.));
  vec3 a=mix(sky,city*(.75+.35*window),step(st.y,roof));
  a=mix(a,vec3(.2,.78,.24),step(st.y,.17+.04*sin(st.x*17.)));
  float band=fract(st.y*3.2+.1);
  vec3 b=mix(vec3(1.,.93,.7),paint,step(.82,band))+vec3(.35,.13,0.)*(1.-smoothstep(.07,.1,length(vec2(fract(st.x*3.)-.5,band-.4)*vec2(.6,1.))));
  result=(mode<2.5?a:b)*1.15;
 }else if(k<21.5){
  // 多面体の行灯。細かな網の布と内部の光源。
  float mesh=1.-smoothstep(1.,3.,far);
  float weave=.5+.5*sin(st.x*380.)*sin(st.y*380.);
  float core=pow(max(0.,dot(n,V)),7.);
  vec3 c=mix(vec3(.35,.72,1.),vec3(.95,.42,.92),.5+.5*sin(time*.3+S.z*6.28));
  c=mix(c,vec3(.92,.96,1.),step(.62,S.z));
  result=c*(.5+1.05*core)*(1.-.24*weave*mesh);
 }else if(k<22.5){
  float a=dot(n,vec3(.41,.77,.49)),b=pow(max(0.,dot(reflect(-V,n),vec3(.1,.95,.2))),18.);
  vec3 c=.5+.5*cos(6.283*(vec3(.05,.38,.68)+a*1.3+dot(n,V)*.7));
  result=c*(.2+.55*rim)+vec3(1.)*b*.9+vec3(.05,.12,.2);
 }else if(k<23.5){result=base*(env*1.3+.05)+env*rim*.8;}
 else if(k<24.5){
  float g=noise(W.xz*9.+y*7.)*.6+noise(W.zx*31.+y*22.)*.4;
  result=mix(vec3(.4,.27,.2),vec3(.8,.67,.55),g)*(vec3(.3,.26,.27)+vec3(.55,.38,.5)*exp(-abs(y-.55)*2.4)+.25*smoothstep(1.3,2.4,y));
 }else if(k<25.5){
  float g=noise(q*83.)*.6+noise(q*31.)*.4;
  result=base*env*(.83+.28*g);
 }else if(k<26.5){
  // 凹みの外部床。周囲と同じ小割のブロック。昼の明かりは空から、夜は壁の灯具から受ける。
  vec2 p=q/vec2(.2,.1);p.x+=.5*mod(floor(p.y),2.);
  vec2 e=abs(fract(p)-.5),w=fwidth(p);
  float seam=max(smoothstep(.46-w.x,.49,e.x),smoothstep(.43-w.y,.47,e.y))*(1.-smoothstep(.3,.9,max(w.x,w.y)));
  base=mix(vec3(.3,.27,.245),vec3(.45,.4,.35),hash(floor(p)))*(1.-.4*seam);
  result=base*mix(vec3(.62,.64,.68),vec3(.27,.19,.12),dark);
 }else if(k<27.5){
  // 結晶を置く円卓の発光面。縁を明るくする。
  float r=length(st);
  result=base*(.46+.75*smoothstep(.72,.98,r));
 }else if(k<28.5){
  vec2 c=cells(st*22.,.9);
  result=mix(vec3(.02,.09,.025),vec3(.2,.52,.13),c.y)*(.5+.6*smoothstep(0.,.3,c.x))*1.1;
 }else{
  // ドームの霧の円卓。青緑の光の中で、暗い所を残してゆっくり渦を巻く。
  float r=length(st),a=atan(st.y,st.x)+1.7*r-time*.1;
  float fog=noise(vec2(cos(a),sin(a))*r*2.4+time*.06+5.)*.65+noise(st*5.5+vec2(-time*.1,time*.07))*.35;
  result=mix(vec3(.003,.035,.085),vec3(.045,.6,.86),smoothstep(.32,.72,fog))*(1.-.3*smoothstep(.6,1.,r));
 }
 // 近くの光る展示が周囲へ落とす弱い映り込み。
 result+=spec;
 gl_FragColor=vec4(clamp(result,0.,12.),1.);
}`})
 // 霧、薄い光、透明な表示面。奥行きには書き込まない。
 const clear=new T.ShaderMaterial({name:'ノモの国 館内の霧と光',uniforms,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,vertexShader,fragmentShader:common+`
void main(){
 if(W.y<captureFloor)discard;
 float k=floor(S.x+.5),t=time;
 vec3 V=normalize(cameraPosition-W),n=normalize(L);
 float facing=abs(dot(n,V));
 vec3 c=C;float a=0.;
 if(k<.5){
  // 滝。上端の細い列から落ち、下ほど広がって薄くなる。
  float x=st.x,y=st.y,fall=y+t*(1.1+.25*S.z);
  float drift=.18*sin(y*1.4+t*.7+S.z*3.)*(3.5-y)*.3;
  float jets=pow(.5+.5*cos((x+drift)*6.283185/.62),2.6);
  float puff=noise(vec2((x+drift)*3.3,fall*1.7+S.z*9.))*.65+noise(vec2((x-drift)*9.,fall*4.1))*.35;
  float ramp=smoothstep(0.,.7,y)*(1.-smoothstep(3.42,3.5,y));
  a=(.13+.62*jets*smoothstep(.2,3.4,y))*smoothstep(.22,.82,puff)*ramp;
  // 蝶の色を受ける所だけ淡く染まる。
  float tone=noise(vec2(x*.5+t*.05,S.z*4.));
  c=mix(vec3(.88,.94,1.05),mix(vec3(.45,.95,.5),vec3(.75,.42,1.),smoothstep(.42,.6,tone)),.36*smoothstep(.5,.75,noise(vec2(x*.8-t*.06,y*.7))));
  c*=.85+1.25*jets*smoothstep(1.,3.4,y);
 }else if(k<1.5){
  // 渦輪の霧。直径1.3mの輪が降り、広がりながら消える。
  float puff=noise(vec2(st.x*9.+S.z*5.,st.y*3.5-t*.9))*.6+noise(vec2(st.x*23.,st.y*8.-t*1.7))*.4;
  a=smoothstep(.3,.78,puff)*sin(3.14159*clamp(st.y,0.,1.))*.5*(.4+.6*facing);
 }else if(k<2.5){
  a=S.z*pow(facing,1.6)*pow(1.-st.y,1.7);
 }else if(k<3.5){
  // 透明有機EL。黒い所は透け、文字は別の面で描く。
  vec2 e=abs(st*2.-1.);float r=pow(pow(e.x,5.)+pow(e.y,5.),.2);
  float edge=1.-smoothstep(.93,1.,r);
  if(r>1.)discard;
  float glow=noise(st*vec2(2.2,3.)+vec2(0.,-t*.09)+S.z*5.);
  c=mix(vec3(.02,.03,.62),mix(vec3(.05,.55,1.),vec3(.85,.14,.86),smoothstep(.4,.7,noise(st*2.+S.z*8.))),smoothstep(.48,.72,glow));
  c+=vec3(.5,.75,1.)*smoothstep(.78,1.,r);
  a=edge*(.42+.35*smoothstep(.45,.7,glow));
 }else if(k<4.5){
  // 水槽の筒と泡。
  vec2 g=vec2(st.x*13.,st.y*6.-t*.8),id=floor(g);
  float bubble=1.-smoothstep(.05,.14,length(fract(g)-.2-.6*fract(hash2(id))));
  c=C+vec3(.8,1.,.95)*bubble*step(.55,hash(id));
  a=.5+.4*(1.-facing);
 }else if(k<5.5){
  // ガラス。
  a=S.z+.45*pow(1.-facing,3.);
  float strip=step(.36,fract(st.y*34.));
  if(S.w>.5){a*=.5+.7*strip;c*=.75+.5*noise(st*vec2(3.,40.));}
 }else{
  // ドームの卓から立つ霧。
  float puff=noise(vec2(st.x*6.+S.z,st.y*2.5-t*.35));
  a=smoothstep(.38,.8,puff)*(1.-st.y)*.35;
 }
 gl_FragColor=vec4(c,clamp(a,0.,.95));
}`})
 return {solid,clear}
}
export const M={fall:0,vortex:1,beam:2,oled:3,tank:4,glass:5,steam:6}
export {T}
