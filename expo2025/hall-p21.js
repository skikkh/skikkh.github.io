// P21 コロンビア館の館内。A-12・A-14の通り芯を既存の外皮に合わせ、会期の来場写真で間仕切りと展示を置く。
// 局所座標は u（正面に向かって右）、y（高さ）、e（正面から奥）。X3=0、X4=3.64、Y2=5.62、Y3=20.18。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {prints,areas,atlasSize,tops} from './hall-p21-prints.js'

const O=[178.717804,153.810165],U=[.667382,.744715],E=[.744715,-.667382]
export const world=(u,e)=>[O[0]+u*U[0]+e*E[0],O[1]+u*U[1]+e*E[1]]
export const local=(x,z)=>{x-=O[0];z-=O[1];return [x*U[0]+z*U[1],x*E[0]+z*E[1]]}
const F=.08,pi=Math.PI,cos=Math.cos,sin=Math.sin
// 円柱列は144330.jpgの18本と鏡像三つの円から求めた中心と半径。
export const circle={u:-.45,e:14.3,r:2.45,n:18}
export const rings=[[7.25,12.35],[7.25,16.65]]
const stamp=[9.05,14.5]
export const gates=[[-2.688,-.96],[4.6,6.322]]
const mirrors={
 1:[{axis:0,v:-4.65,lo:5.7,hi:16.55,door:[14.2,15.6]}],
 2:[{axis:0,v:-4.5,lo:9.35,hi:20.05,door:[14.2,15.6]},{axis:1,v:20.05,lo:-4.5,hi:3.5}],
 3:[{axis:0,v:3.78,lo:9.35,hi:20.1,door:[17.85,19.05]},{axis:1,v:20.1,lo:5.46,hi:9.89},
  {axis:0,v:9.89,lo:9.35,hi:20.1},{axis:1,v:9.35,lo:3.78,hi:9.89,door:[3.92,5]}]
}
// 先に当たる鏡で切り抜き、二回の映り込みは隅と平行面だけを持つ。
function images(room,lean){
 const list=[{image:[1,0,1,0],pane:[0,0,1,0],opening:[0,0,0,0]}],M=mirrors[room]||[]
 const through=(m,[a,b,c,d])=>m.axis?[a,b,-c,2*m.v-d]:[-a,2*m.v-b,c,d]
 const add=(m,image,tint)=>list.push({image,pane:[m.axis+1,m.v,tint,0],opening:[m.lo,m.hi,...(m.door||[99,99])]})
 for(const m of M)add(m,through(m,[1,0,1,0]),.8)
 for(const m of M)for(const n of M)if(m!==n&&(!lean||room!==3||m.axis===n.axis))add(m,through(m,through(n,[1,0,1,0])),.64)
 return list
}
const vertex='attribute vec2 tag;attribute vec4 image,pane,opening;\nvarying vec3 L,N0,V,W0;varying vec2 S;varying vec4 mirrorPane,mirrorOpening;\n'+
`const vec2 ORG=vec2(${O}),UX=vec2(${U}),EX=vec2(${E});\n`+
vert.replace('vec4 world=vec4(position,1.);',`
  S=tag;mirrorPane=pane;mirrorOpening=opening;
  L=vec3(dot(position.xz-ORG,UX),position.y,dot(position.xz-ORG,EX));
  N0=vec3(dot(normal.xz,UX),normal.y,dot(normal.xz,EX));
  vec2 im=vec2(image.x*L.x+image.y,image.z*L.z+image.w);
  W0=vec3(im.x,L.y,im.y);
  vec2 cam=vec2(dot(cameraPosition.xz-ORG,UX),dot(cameraPosition.xz-ORG,EX));
  V=L-vec3(image.x*(cam.x-image.y),cameraPosition.y,image.z*(cam.y-image.w));
  vec4 world=vec4(ORG.x+im.x*UX.x+im.y*EX.x,L.y,ORG.y+im.x*UX.y+im.y*EX.y,1.);`)
 .replace('gl_Position=projectionMatrix*viewMatrix*world;',`gl_Position=projectionMatrix*viewMatrix*world;
  if(pane.x>.5){
    // 同じ画素に写る鏡面の深度へ寄せる。隣室と屋外の形に鏡像を割り込ませない。
    float s0=(pane.x<1.5?cam.x:cam.y)-pane.y,s=(pane.x<1.5?im.x:im.y)-pane.y;
    if(abs(s0)>.0001){float plane=gl_Position.z-projectionMatrix[3][2]*s/s0;
     gl_Position.z=plane+.025*(gl_Position.z-gl_Position.w)-.0125*(plane-gl_Position.w);}
  }`)
const fragment=varying+air+`
 uniform float captureFloor;
 uniform sampler2D printA,printB,cutouts;
 varying vec3 L,N0,V,W0;
 varying vec2 S;
 varying vec4 mirrorPane,mirrorOpening;
 // 印刷面は二枚。二枚目の範囲は横座標を2だけずらして持つ。
 vec4 ink(vec2 u){return mix(texture2D(printA,u),texture2D(printB,u-vec2(2.,0.)),step(1.5,u.x));}
 float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float soft(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+1.),f.x),f.y);
 }
 float rounded(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
 float line(float x,float w){float a=max(fwidth(x),.00001);return 1.-smoothstep(w-a,w+a,abs(x));}
 float near2(vec3 p,vec3 q,float r){vec3 d=(p-q)/r;return 1./(1.+dot(d,d));}
 // 格子の上に見える鋼製トラスと暗い屋根裏。
 float rafters(vec2 q){
  float a=line(mod(q.y+.91,1.82)-.91,.03);
  float z=abs(mod(q.x,1.82)-.91)-abs(mod(q.y,1.82)-.91);
  return max(a,line(z,.026)*.8);
 }
 vec3 grille(vec3 lamp){
  vec2 q=L.xz/.1,g=abs(fract(q)-.5),f=fwidth(q);
  vec2 slip=V.xz/max(.04,abs(V.y));
  vec2 e=floor(q)-floor(q+slip*.5);
  float bar=step(.44,max(g.x,g.y));
  float wall=min(1.,abs(e.x)+abs(e.y));
  vec3 above=vec3(.014,.015,.017)+vec3(.115,.118,.122)*rafters(L.xz+slip*1.9);
  vec3 rib=lamp*.085+vec3(.008),side=lamp*.13+vec3(.013);
  vec3 fine=mix(mix(above,side,wall),rib,bar);
  float closed=min(1.,(abs(slip.x)+abs(slip.y))*.5);
  vec3 mean=mix(mix(above,side,closed),rib,.22);
  return mix(fine,mean,smoothstep(.22,.7,max(f.x,f.y)));
 }
 vec3 butterflies(vec3 p){
  // 吊られた橙の樹脂板の近くだけ、白い切り絵へ暖色が回る。
  float a=near2(p,vec3(5.2,2.7,17.),.95)+near2(p,vec3(5.6,2.7,14.3),1.)+near2(p,vec3(8.5,2.7,14.4),.8)+near2(p,vec3(5.4,2.7,11.2),.9);
  return vec3(1.,.43,.075)*a;
 }
 vec3 lampAt(float room,vec3 p,vec3 n,float d){
  if(room<.5){
   float door=exp(-.36*max(0.,p.z))*(.35+.65*max(0.,-n.z)+.25*abs(n.y));
   vec3 day=vec3(.70,.69,.675)+vec3(.30,.33,.36)*door+vec3(.055)*n.y;
   vec3 track=vec3(1.,.83,.62)*(.13+.11*sin(p.x*2.1)*sin(p.z*1.7+.6));
   vec3 k=mix(day+track*.55,vec3(.76,.67,.56)+track,d);
   if(p.y>4.94)k*=.8;
   return k;
  }
  if(room<1.5){
   float g=exp(-.42*(p.x+7.5));
   float face=.62+.38*max(0.,-n.x)+.14*abs(n.y);
   float fall=.45+.55*smoothstep(5.3,7.2,p.z)*smoothstep(19.4,14.8,p.z);
   if(p.x<-7.515&&p.z>9.)return vec3(1.,.91,.80)*(.72+.24*max(0.,n.y)+.14*max(0.,n.x)+.12*smoothstep(.7,1.9,p.y));
   return vec3(.72,.82,.90)*(.19+.63*g*face)*fall+vec3(1.,.68,.42)*.16*near2(p,vec3(-6.6,.8,16.4),1.1);
  }
  if(room<2.5){
   float r=length(p.xz-vec2(-.45,14.3));
   vec3 k=vec3(.115,.115,.155)+vec3(.12,.17,.30)*(.25+.5*max(0.,.5+n.x*sign(.0-p.x)*.5));
   k+=vec3(.10,.20,.40)*near2(vec3(r,p.y,0.),vec3(1.2,.1,0.),1.2)*(.45+.55*abs(n.y));
   return k*.86;
  }
  if(room<3.5){
   vec3 c=vec3(7.25,2.75,p.z<14.5?12.35:16.65),w=normalize(c-p+vec3(.0001));
   float t=near2(p,c,1.05),low=near2(p,vec3(c.x,.9,c.z),1.45);
   float toward=.52+.48*max(0.,dot(n,w)),up=.55+.45*n.y;
   return vec3(.275,.262,.250)+vec3(.86,.93,1.)*t*.92*toward+vec3(1.,.97,.92)*low*(.20+.34*up)+butterflies(p)*.21;
  }
  float s=near2(p,vec3(8.1,2.1,7.83),1.7)*.62+near2(p,vec3(5.6,2.1,7.83),1.55)*.62+near2(p,vec3(2.8,2.1,7.),1.3)*.4;
  return vec3(.26,.24,.225)+vec3(1.,.90,.78)*s*1.25;
 }
 // 冬瓜和紙のような繊維の入った乳白板。
 float paper(vec2 q){
  float k=0.;
  for(int i=0;i<4;i++){
   float a=float(i)*.87+.3;vec2 v=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
   float n=soft(v*vec2(17.,96.)+vec2(float(i)*17.,3.)+1.6*soft(v*6.));
   k+=1.-smoothstep(.0,.16,abs(n-.5));
  }
  return k*.25;
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec2 eye=vec2(dot(cameraPosition.xz-vec2(${O}),vec2(${U})),dot(cameraPosition.xz-vec2(${O}),vec2(${E})));
  if(mirrorPane.x>.5){
   bool side=mirrorPane.x<1.5;
   float a=side?eye.x:eye.y,b=side?W0.x:W0.z;
   float t=(mirrorPane.y-a)/(b-a);
   if(t<0.||t>1.)discard;
   float q=side?mix(eye.y,W0.z,t):mix(eye.x,W0.x,t),y=mix(cameraPosition.y,W0.y,t);
   if(q<mirrorOpening.x||q>mirrorOpening.y||(q>mirrorOpening.z&&q<mirrorOpening.w&&y<2.44))discard;
  }
  float s=floor(S.x+.5),room=floor(S.y+.5),d=max(after,night);
  if(s==16.&&mirrorPane.x>.5)discard;
  vec3 n=normalize(N0+vec3(.0000001)),v=-normalize(V),base=col,color;
  vec3 lamp=lampAt(room,L,n,d);
  if(s==1.){base*=ink(U).rgb;color=base*lamp;}
  else if(s==2.)color=base*1.12;
  else if(s==3.)color=base*ink(U).rgb*(room<.5?1.15:.92);
  else if(s==4.){
   vec2 q=fract(U)-.5,c=floor(U);
   float k=rounded(q*.6,vec2(.288),.036),w=max(.0012,fwidth(k));
   float inside=1.-smoothstep(-w,w,k);
   vec3 glow=mix(vec3(.83,.915,.95),vec3(.93,.94,.92),.55*smoothstep(1.,5.,U.y));
   glow*=.83+.17*paper(U*.6+rnd(c)*7.)*(1.-smoothstep(.006,.03,fwidth(U.x)))+.03*rnd(c)+.05*(1.-dot(q,q)*3.);
   color=mix(vec3(.012,.011,.011),glow,inside);
  }
  else if(s==5.){
   float g=soft(U*vec2(2.1,61.)),h=soft(U*vec2(1.3,13.)+4.);
   color=base*(.86+.13*g+.12*h)*lamp;
  }
  else if(s==6.){
   // 折れ面ごとに縁を残して生き物の形を抜く。孔の奥は屋根裏の明暗。
   float edge=min(col.r,min(col.g,col.b)),w=max(.001,fwidth(edge));
   float solid=1.-smoothstep(.034-w,.034+w,edge);
   float a=texture2D(cutouts,U).r,aw=max(.06,fwidth(a));
   solid=max(solid,smoothstep(.5-aw,.5+aw,a));
   vec2 slip=V.xz/max(.08,abs(V.y));
   vec3 above=vec3(.020,.023,.028)+vec3(.20,.235,.27)*rafters(L.xz+slip*1.35)+vec3(.05,.065,.08)*soft((L.xz+slip*2.)*.7);
   vec3 face=vec3(.90,.90,.90)*lamp*(.98+.72*abs(n.x*.62+n.z*.78));
   color=mix(above,face,solid);
   color=mix(color,color*.72,line(edge,.004));
  }
  else if(s==7.){
   vec3 k=ink(U).rgb;
   color=k*lamp*(.87+.2*soft(L.xz*47.))*(.9+.18*soft(L.xz*3.1));
  }
  else if(s==8.){
   vec3 r=reflect(-v,n);
   color=base*lamp*(.62+.38*abs(n.y)+.2*pow(max(0.,r.y),3.))+vec3(.08)*pow(1.-abs(dot(n,v)),3.);
  }
  else if(s==9.){
   vec4 k=ink(U);
   if(k.a<.36)discard;
   k.rgb/=k.a;
   color=base*(k.rgb*1.05+.03)*(room==4.||room==1.?.98:1.12);
  }
  else if(s==10.){
   vec3 k=ink(U).rgb;
   float h=(L.y-.08)/3.12;
   float x=L.x>3.4?20.05-L.z:14.2-L.x,z=x*1.7+h*1.1;
   float shaft=pow(.5+.5*sin(z*2.3+sin(z*.71+time*.12)*1.7),4.)*(.5+.5*sin(z*5.7-time*.17));
   color=k*(.92+.13*sin(x*3.+time*.25)*sin(h*19.-time*.4))+vec3(.12,.42,.72)*shaft*smoothstep(.25,1.,h)*.42;
   color*=.93+.07*soft(vec2(x*96.,h*320.));
  }
  else if(s==11.){
   color=base*lamp*(.93+.08*soft(L.xz*5.)+.05*soft(L.xz*71.));
   if(room>.5&&room<1.5)color+=vec3(.19,.235,.26)*exp(-1.3*(L.x+7.5))*pow(1.-abs(v.y),1.5);
  }
  else if(s==12.)color=grille(lamp);
  else if(s==13.){
   float k=ink(U).r,w=max(.08,fwidth(k));
   vec3 paint=mix(vec3(.405,.385,.365),col,smoothstep(.5-w,.5+w,k));
   color=paint*lamp*(.965+.05*soft(L.xz*vec2(60.)+L.y*37.));
  }
  else if(s==14.){
   vec4 k=ink(U);
   if(k.a<.42)discard;
   color=room>.5&&col.r<.5?base*(.45+.55*max(0.,-n.x)):base*k.rgb/k.a*(room<.5?lamp*1.05:max(lamp,vec3(.42)));
  }
  else if(s==15.){
   // 投影の円、根元の灯り、暗い床。中心から見た方位で18本へ折り返す。
   vec2 q=L.xz-vec2(-.45,14.3);
   float r=length(q),a=atan(q.y,q.x);
   vec3 k=vec3(.25,.235,.24)*lamp*(.88+.2*soft(L.xz*31.));
   vec2 tile=vec2(.5)+q/4.62;
   float rag=2.21+.11*(soft(vec2(a*7.,2.))-.5)+.08*sin(a*18.);
   vec3 disk=texture2D(printB,vec2(mix(${'${DISK}'}.x,${'${DISK}'}.z,tile.x),mix(${'${DISK}'}.y,${'${DISK}'}.w,tile.y))).rgb;
   float wave=sin(q.x*7.+sin(q.y*5.+time*.6))*sin(q.y*8.-sin(q.x*4.-time*.5));
   k=mix(k,disk*(.93+.16*wave),1.-smoothstep(rag-.05,rag+.05,r));
   float m=mod(a,${(pi/9).toFixed(6)})-${(pi/18).toFixed(6)};
   vec2 c=r*vec2(cos(m),sin(m))-vec2(2.45,0.);
   k+=vec3(.36,.43,.62)*exp(-5.*dot(c,c)/.25)*.34*smoothstep(.1,.24,length(c));
   k*=.35+.65*smoothstep(.13,.23,length(c));
   color=k;
  }
  else if(s==16.){
   // 鏡像を描かない距離で見える暗い鏡面。
   color=vec3(.045,.05,.056)*(.6+.6*soft(U*.7))+lamp*.05;
  }
  else if(s==17.){
   vec4 k=ink(U);
   color=base*k.rgb*(lamp+vec3(.30,.29,.27));
  }
  else if(s==18.){
   // 縫い目のない厚手の布。折り目は形状と法線で出す。
   float f=.62+.38*abs(dot(n,normalize(vec3(.55,.15,.8))));
   color=base*lamp*f*(.94+.08*soft(U*vec2(160.,90.)));
  }
  else if(s==19.){
   vec3 r=reflect(-v,n);
   color=base*lamp*.9+vec3(.30)*pow(max(0.,dot(r,normalize(vec3(-.4,.8,-.3)))),22.);
  }
  else if(s==20.){
   float a=atan(n.z,n.x),rib=.5+.5*cos(a*32.),row=.5+.5*sin(L.y*330.);
   float fine=1.-smoothstep(.25,.9,max(fwidth(L.y)*52.,fwidth(n.x)*5.));
   color=base*mix(.80,.56+.30*rib+.20*row*(1.-rib*.6),fine)*(.88+.22*max(0.,-n.y));
  }
  else if(s==22.)color=base*lamp*(.35+1.05*soft(vec2(L.z*83.+L.x*31.,L.y*83.)))*(.8+.35*n.y);
  else if(s==21.)color=base*mix(1.12,.035,d);
  else color=base*lamp;
  if(mirrorPane.x>.5)color*=mirrorPane.z*vec3(.97,1.,.985);
  gl_FragColor=vec4(haze(color,P),1.);
 }`

export function installHall({meshes,light,mobile,terrainMap}){
 const sheet=prints(mobile)
 const made=[],glass=[],blocks=[]
 let P=[],N=[],C=[],G=[],X=[],I=[],room=0
 const tile=(name,flip=false)=>{
  const [side,x,y,w,h]=areas[name],k=1/atlasSize
  const z=side==='B'?2:0,u0=z+(x+.7)*k,u1=z+(x+w-.7)*k,v0=1-(y+h-.7)*k,v1=1-(y+.7)*k
  return flip?[u1,v0,u0,v1]:[u0,v0,u1,v1]
 }
 const [du0,dv0,du1,dv1]=tile('disk')
 const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,
  uniforms:{...light.uniforms,printA:{value:sheet.A},printB:{value:sheet.B},cutouts:{value:sheet.C}},
  vertexShader:vertex,fragmentShader:fragment.replaceAll('${DISK}',`vec4(${[du0-2,dv0,du1-2,dv1].map(v=>v.toFixed(6))})`)})
 // ---- 面と基本形 ----
 function face(a,b,c,d,k,style=0,o={}){
  const i=P.length/3,q=d?[a,b,c,d]:[a,b,c]
  const p=a.map((v,j)=>b[j]-v),r=a.map((v,j)=>(d||c)[j]-v)
  let n=[p[1]*r[2]-p[2]*r[1],p[2]*r[0]-p[0]*r[2],p[0]*r[1]-p[1]*r[0]]
  const l=Math.hypot(...n)||1;n=n.map(v=>v/l)
  if(o.n&&n[0]*o.n[0]+n[1]*o.n[1]+n[2]*o.n[2]<0)n=n.map(v=>-v)
  const flat=o.area&&(Array.isArray(o.area)?o.area:tile(o.area))
  for(const [j,[u,y,e]]of q.entries()){
   const [x,z]=world(u,e),m=o.ns?o.ns[j]:n
   P.push(x,y,z);N.push(m[0]*U[0]+m[2]*E[0],m[1],m[0]*U[1]+m[2]*E[1])
   if(o.uv)X.push(...o.uv[j])
   else if(flat)X.push(j===0||j===3?flat[0]:flat[2],j<2?flat[1]:flat[3])
   else X.push(Math.abs(n[0])>.7?e:u,Math.abs(n[1])>.7?e:y)
   const t=o.ks?o.ks[j]:k
   C.push(t>>16&255,t>>8&255,t&255);G.push(style,room)
  }
  I.push(i,i+1,i+2);if(d)I.push(i,i+2,i+3)
 }
 // 面を開口で割る。axis 0 は u=v の壁、1 は e=v の壁、2 は y=v の床。
 function sheetAt(axis,v,a0,a1,b0,b1,holes,sign,k,style=0,uv=null){
  const as=[a0,a1],bs=[b0,b1]
  for(const h of holes){as.push(h[0],h[1]);bs.push(h[2],h[3])}
  const cut=(t,l,r)=>[...new Set(t.filter(q=>q>=l&&q<=r))].sort((p,q)=>p-q)
  const A=cut(as,a0,a1),B=cut(bs,b0,b1),pt=(a,b)=>axis===0?[v,b,a]:axis===1?[a,b,v]:[a,v,b]
  const n=axis===0?[sign,0,0]:axis===1?[0,0,sign]:[0,sign,0]
  for(let j=1;j<B.length;j++){
   let start=null
   for(let i=1;i<=A.length;i++){
    const ok=i<A.length&&!holes.some(h=>(A[i-1]+A[i])/2>h[0]&&(A[i-1]+A[i])/2<h[1]&&(B[j-1]+B[j])/2>h[2]&&(B[j-1]+B[j])/2<h[3])
    if(ok&&start===null)start=A[i-1]
    if(!ok&&start!==null){
     const c=[[start,B[j-1]],[A[i-1],B[j-1]],[A[i-1],B[j]],[start,B[j]]]
     face(...c.map(([a,b])=>pt(a,b)),k,style,{n,uv:uv?c.map(([a,b])=>uv(a,b)):null});start=null
    }
   }
  }
 }
 function box(a,b,y,t,c,d,k,style=0,skip=''){
  if(!skip.includes('e'))sheetAt(1,c,a,b,y,t,[],-1,k,style)
  if(!skip.includes('E'))sheetAt(1,d,a,b,y,t,[],1,k,style)
  if(!skip.includes('u'))sheetAt(0,a,c,d,y,t,[],-1,k,style)
  if(!skip.includes('U'))sheetAt(0,b,c,d,y,t,[],1,k,style)
  if(!skip.includes('t'))sheetAt(2,t,a,b,c,d,[],1,k,style)
  if(!skip.includes('b'))sheetAt(2,y,a,b,c,d,[],-1,k,style)
 }
 function lathe(u,e,profile,k,seg=12,style=0,o={}){
  if(mobile&&seg>7)seg=Math.max(6,Math.round(seg*.7))
  const at=(r,y,i)=>{const a=2*pi*i/seg;return [u+r*cos(a),y,e+r*sin(a)*(o.flat||1)]}
  for(let j=1;j<profile.length;j++){
   const [y,r,c=k]=profile[j-1],[t,q]=profile[j],l=Math.hypot(t-y,q-r)||1,up=(r-q)/l,out=(t-y)/l
   for(let i=0;i<seg;i++){
    const a=2*pi*i/seg,b=2*pi*(i+1)/seg,na=[cos(a)*out,up,sin(a)*out],nb=[cos(b)*out,up,sin(b)*out]
    if(q<.0001)face(at(r,y,i),at(r,y,i+1),[u,t,e],null,c,style,{ns:[na,nb,na]})
    else if(r<.0001)face([u,y,e],at(q,t,i+1),at(q,t,i),null,c,style,{ns:[na,nb,na]})
    else face(at(r,y,i),at(r,y,i+1),at(q,t,i+1),at(q,t,i),c,style,{ns:[na,nb,nb,na]})
   }
  }
 }
 const post=(u,e,y,t,r,k,seg=8,style=0)=>lathe(u,e,[[y,r],[t,r],[t,0]],k,seg,style)
 function rod(a,b,w,k,style=0,h=w){
  const v=b.map((q,i)=>q-a[i]),l=Math.hypot(...v);if(l<.0001)return
  const d=v.map(q=>q/l);let s=Math.abs(d[1])>.96?[1,0,0]:[d[2],0,-d[0]];const m=Math.hypot(...s);s=s.map(q=>q/m)
  const t=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]]
  const at=(p,i,j)=>p.map((q,x)=>q+s[x]*i*w*.5+t[x]*j*h*.5)
  for(const [i,j,p,q]of [[1,-1,1,1],[-1,1,-1,-1],[1,1,-1,1],[-1,-1,1,-1]])
   face(at(a,i,j),at(b,i,j),at(b,p,q),at(a,p,q),k,style,{n:s.map((g,x)=>g*(i+p)+t[x]*(j+q))})
 }
 const ball=(u,y,e,r,k,seg=8,h=r,style=0)=>lathe(u,e,[[y-h,0],[y-h*.7,r*.7],[y,r],[y+h*.7,r*.7],[y+h,0]],k,seg,style)
 const pane=(a,b,c,d)=>{for(const q of [a,b,c,a,c,d]){const [x,z]=world(q[0],q[2]);glass.push(x,q[1],z)}}
 // 吊った樹脂の蝶。左右の羽根は約0.3rad上げ、胴の台座と吊り線を付ける。
 function butterfly(u,y,e,a,size=.13,k=0xffffff,top=3.2,lift=.32){
  const c=cos(a),s=sin(a),[l,b,r,t]=tile('wing')
  const at=(x,h,z)=>[u+x*c-z*s,y+h,e+x*s+z*c]
  for(const m of [-1,1]){
   const w=size*cos(lift)*m,h=size*sin(lift)
   face(at(0,0,-size*.78),at(w,h,-size*.78),at(w,h,size*.78),at(0,0,size*.78),k,9,{n:[0,1,0],uv:[[l,b],[r,b],[r,t],[l,t]]})
  }
  rod(at(0,.004,-size*.42),at(0,.004,size*.46),.013,0xd9a233,2)
  rod([u,y+.01,e],[u,top,e],.0028,0x9a9a96)
 }
 // 折り目のある幕。中央の通り口を残し、裾を床から離す。
 function drape(axis,v,a,b,y,t,k,folds,depth=.045,pull=0){
  const n=folds*4;let old
  for(let i=0;i<=n;i++){
   const q=i/n,w=depth*sin(q*folds*2*pi),row=[]
   for(const [h,s]of [[t,0],[y+(t-y)*.45,pull*.8],[y,pull]]){
    const x=a+(b-a)*(q*(1-Math.abs(s))+(s<0?Math.abs(s):0))
    row.push(axis===0?[v+w,h,x]:[x,h,v+w])
   }
   if(old)for(let j=0;j<2;j++){
    const slope=cos((q-.5/n)*folds*2*pi)*.85
    face(old[j+1],row[j+1],row[j],old[j],k,18,{n:axis===0?[1,.05,-slope]:[-slope,.05,1]})
   }
   old=row
  }
 }
 function emit(name,mirrored=0){
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(X,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(C,3,true))
  g.setAttribute('tag',new T.Uint8BufferAttribute(G,2))
  g.setIndex(I)
  const list=images(mirrored,mobile)
  for(const key of ['image','pane','opening'])
   g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(list.flatMap(v=>v[key])),4))
  g.instanceCount=1;g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name='P21 '+name;m.userData.group=56
  m.userData.p21={room,count:list.length}
  made.push(m);P=[];N=[];C=[];G=[];X=[];I=[]
 }
 let seed=2025
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const stop=(a,b,c,d)=>blocks.push([a,b,c,d])

 // ==== 0　ホール、物販、軽食 ====
 room=0
 const white=0xe9e7e2,dark=0x25272a,steel=0xa7abad,H=4.9
 sheetAt(2,F,-8.07,9.89,0,5.7,[],1,0xb4b6b4,11)
 const doorA=[-7.15,-5.05,F,2.5],doorB=[1.6,3.5,F,2.5]
 sheetAt(0,-8.07,.28,5.56,F,H,[[2.62,4.73,4.28,4.79]],1,white)
 sheetAt(0,9.89,.28,5.56,F,H,[[2.62,4.73,4.28,4.79]],-1,white)
 sheetAt(1,.28,-8.07,9.89,F,H,[[-3.646,0,F,3.677],[3.643,7.289,F,3.677]],1,white)
 sheetAt(1,5.56,-8.07,9.89,F,H,[doorA,doorB,[-7.45,-4.95,4.2,H],[1.5,3.55,4.2,H]],-1,white)
 for(const [l,r]of [[-3.646,0],[3.643,7.289]]){
  sheetAt(0,l,0,.28,F,3.677,[],1,0xdedcd6);sheetAt(0,r,0,.28,F,3.677,[],-1,0xdedcd6)
  sheetAt(2,3.677,l,r,0,.28,[],-1,0xdedcd6)
 }
 for(const [l,r]of [[-7.15,-5.05],[1.6,3.5]]){
  sheetAt(0,l,5.56,5.7,F,2.5,[],1,0xdad8d2);sheetAt(0,r,5.56,5.7,F,2.5,[],-1,0xdad8d2);sheetAt(2,2.5,l,r,5.56,5.7,[],-1,0xdad8d2)
 }
 for(const [a,b]of [[-7.45,-4.95],[1.5,3.55]]){
  sheetAt(1,7.2,a-.6,b+.6,4.0,6.6,[],-1,0x17191b);sheetAt(2,4.19,a-.6,b+.6,5.56,7.2,[],1,0x17191b);sheetAt(2,6.6,a-.6,b+.6,5.56,7.2,[],-1,0x17191b)
  for(const u of [a-.6,b+.6])sheetAt(0,u,5.56,7.2,4.19,6.6,[],u<a?1:-1,0x17191b)
  for(const y of [4.4,4.86]){rod([a-.5,y,6.3],[b+.5,y,6.3],.06,steel,8);rod([a-.4,y,5.7],[b+.4,y,7.1],.045,steel,8)}
  for(const u of [a,b])for(const y of [4.2,H])rod([a,y,5.63],[b,y,5.63],.14,0xe2e0db)
 }
 // 天井近くの引違い排煙窓。昼は空、夜は暗い面が見える。
 for(const [u,n]of [[-8.07,-1],[9.89,1]]){
  const x=u+n*.13
  for(const [a,b]of [[2.62,3.675],[3.675,4.73]]){
   sheetAt(0,x,a+.045,b-.045,4.32,4.75,[],-n,0xe9f3fb,21)
   for(const [c,d,y,t]of [[a,a+.045,4.28,4.79],[b-.045,b,4.28,4.79],[a,b,4.28,4.32],[a,b,4.75,4.79]])box(Math.min(x,x-n*.05),Math.max(x,x-n*.05),y,t,c,d,0xb9bdbf)
  }
  sheetAt(2,4.28,Math.min(u,x),Math.max(u,x),2.62,4.73,[],1,white);sheetAt(2,4.79,Math.min(u,x),Math.max(u,x),2.62,4.73,[],-1,white)
  sheetAt(0,u,.28,5.56,H,n<0?7.02:5.95,[],-n,dark)
 }
 for(const e of [.28,5.56])face([-8.07,H,e],[9.89,H,e],[9.89,5.93,e],[-8.07,7.02,e],dark,0,{n:[0,0,e<1?1:-1]})
 face([-8.07,7.02,.28],[9.89,5.93,.28],[9.89,5.93,5.56],[-8.07,7.02,5.56],0x34373b,0,{n:[0,-1,0]})
 // 断面図の1.82m間隔のトラス。上弦は5/100の片流れに合わせる。
 const topY=u=>7.02-(u+8.07)*.0607
 for(const e of [1.98,3.8]){
  rod([-8.07,4.98,e],[9.89,4.98,e],.075,steel,8);rod([-8.07,topY(-8.07)-.07,e],[9.89,topY(9.89)-.07,e],.075,steel,8)
  for(let i=0;i<10;i++){
   const a=-8.07+1.796*i,m=a+.898
   rod([a,4.98,e],[m,topY(m)-.07,e],.052,steel,8);rod([m,topY(m)-.07,e],[a+1.796,4.98,e],.052,steel,8)
  }
 }
 for(let i=0;i<5;i++){
  const a=-8.07+3.592*i,b=a+3.592
  for(const [c,d]of [[.28,1.98],[1.98,3.8],[3.8,5.56]]){
   rod([a,4.99,c],[b,4.99,d],.045,steel,8);rod([a,4.99,d],[b,4.99,c],.045,steel,8)
  }
  rod([a,4.98,.28],[a,4.98,5.56],.07,steel,8)
 }
 box(3.55,3.73,4.56,H,.28,5.56,0xe2e0db)
 // 黒いライティングレールと筒形スポット。
 for(const e of [1.25,4.35]){
  rod([-7.2,4.62,e],[9.2,4.62,e],.034,0x17181a)
  for(let u=-6.7;u<9;u+=1.55){
   const t=e<3?.5:-.5
   rod([u,4.61,e],[u,4.52,e],.018,0x17181a);rod([u-.02,4.53,e],[u+.05,4.33,e+t*.18],.082,0x191a1c)
   face([u+.02,4.327,e+t*.18-.04],[u+.09,4.327,e+t*.18-.04],[u+.09,4.327,e+t*.18+.04],[u+.02,4.327,e+t*.18+.04],0xffe4b5,2,{n:[0,-1,0]})
  }
 }
 for(const u of [-7.2,3.1,9.2])rod([u,4.62,1.25],[u,4.62,4.35],.034,0x17181a)
 face([-8.064,F,.3],[-8.064,F,5.555],[-8.064,3.85,5.555],[-8.064,3.85,.3],0xffffff,1,{n:[1,0,0],area:'mural'})
 // 入場口の右の縦形モニター。右端と放映内容は写真に写らず、枠の見える高さだけを合わせる。
 box(-4.86,-3.38,1.0,3.25,5.49,5.56,0xe4e3e0,0,'E');face([-4.79,1.07,5.486],[-3.45,1.07,5.486],[-3.45,3.18,5.486],[-4.79,3.18,5.486],0x0c1210,2,{n:[0,0,-1]})
 // 幕。入場側の左の布に日本語、右に英語。出口側にもEXITの印字。
 for(const [[l,r],a,b]of [[doorA,'enterJa','enterEn'],[doorB,'exitEn','exitJa']]){
  drape(1,5.63,l,l+.80,F+.03,2.47,0x15161a,5);drape(1,5.63,r-.80,r,F+.03,2.47,0x15161a,5)
  face([l+.18,1.2,5.555],[l+.75,1.2,5.555],[l+.75,1.62,5.555],[l+.18,1.62,5.555],0xffffff,14,{n:[0,0,-1],area:a})
  face([r-.75,1.2,5.555],[r-.18,1.2,5.555],[r-.18,1.62,5.555],[r-.75,1.62,5.555],0xffffff,14,{n:[0,0,-1],area:b})
 }
 // 正面二口。固定ガラスの下枠と縦枠、外へ開いた両開き戸。
 const metal=0xb9bfc1
 for(const [l,r]of gates){
  const a=l-.958,b=a+3.646
  for(const [c,d]of [[a,l],[r,b]]){
   box(c,d,.077,.397,-.03,.05,metal);pane([c+.06,.397,.01],[d-.06,.397,.01],[d-.06,2.835,.01],[c+.06,2.835,.01])
  }
  box(l-.07,l,.077,2.84,-.03,.05,metal);box(r,r+.07,.077,2.84,-.03,.05,metal)
  for(const [c,d]of [[.088,.931],[.989,2.657],[2.715,3.558]])pane([a+c,2.915,.01],[a+d,2.915,.01],[a+d,3.58,.01],[a+c,3.58,.01])
  box(l,r,.05,.085,-.06,.28,0x8e9394,8)
  for(const u of [l+.02,r-.02]){
   for(const [c,d,y,t]of [[-.88,-.80,.1,2.8],[-.1,-.02,.1,2.8],[-.88,-.02,.1,.4],[-.88,-.02,2.72,2.8]])box(u-.02,u+.02,y,t,c,d,metal)
   pane([u,.4,-.8],[u,.4,-.1],[u,2.72,-.1],[u,2.72,-.8])
   rod([u+.04,.95,-.74],[u+.04,1.45,-.74],.028,0x6f7577,8)
  }
 }
 face([-1.99,3.86,.285],[-1.66,3.86,.285],[-1.66,4.03,.285],[-1.99,4.03,.285],0xffffff,3,{n:[0,0,1],area:tile('exitSign',true)})
 // 行列側と売場を分ける木の棚。写真で数えられる11列6段と天板上の籠。
 const oak=0xc9a273,su=.35,sd=.36,se0=.42,cw=.418,ch=.37,cols=11
 for(let i=0;i<=cols;i++)box(su,su+sd,F,F+6*ch+.03,se0+i*cw-.014,se0+i*cw+.014,oak,5,'b')
 for(let j=0;j<=6;j++)box(su,su+sd,F+j*ch,F+j*ch+.028,se0,se0+cols*cw,oak,5)
 stop(su-.18,su+sd+.18,.28,5.56)
 const wares=[0xb68a4e,0x33251d,0xd8b777,0x8a2a3c,0x2f6b4b,0x1f3a78,0xc65322,0x6c3d86]
 function basket(u,y,e,r,h,k,l){lathe(u,e,[[y,r*.78],[y+h*.5,r],[y+h*.84,r*.92,l],[y+h,r*.86],[y+h*.9,r*.7,0x2c211a],[y+h*.9,0,0x2c211a]],k,10,5)}
 function bust(u,y,e,h){lathe(u,e,[[y,.045],[y+h*.2,.03],[y+h*.42,.082],[y+h*.7,.07],[y+h*.86,.03],[y+h,.028],[y+h,0]],0x17181b,8,0,{flat:.7});for(let i=0;i<7;i++){const a=pi*(i/6);ball(u-.078,y+h*(.72-.3*sin(a)),e+.055*cos(a),.0085,0xd6a53a,5)}}
 function chiva(u,y,e,k){box(u-.05,u+.05,y+.03,y+.085,e-.12,e+.12,k);box(u-.05,u+.05,y+.085,y+.14,e-.08,e+.12,0xf0d23a);box(u-.052,u+.052,y+.14,y+.155,e-.085,e+.125,0xd63a2a);for(const z of [-.075,.08])for(const x of [-.05,.05])rod([u+x-.008,y+.03,e+z],[u+x+.008,y+.03,e+z],.05,0x1b1b1c);for(let i=0;i<4;i++)ball(u,y+.175,e-.05+.045*i,.024,wares[(i*3+2)%8],5)}
 function handbag(u,y,e,w,h,k,l){box(u-.06,u+.06,y,y+h,e-w/2,e+w/2,k,5);for(let i=1;i<4;i++)box(u-.063,u+.063,y+h*i/4-.012,y+h*i/4+.012,e-w/2,e+w/2,l,5,'bt');for(let i=0;i<6;i++){const a=pi*i/6,b=pi*(i+1)/6;rod([u,y+h+.09*sin(a),e+w*.3*cos(a)],[u,y+h+.09*sin(b),e+w*.3*cos(b)],.012,0x3b2418)}}
 // 棚の商品は写真の段ごとの種別（籠、模型の乗合バス、首飾り台、皿、布）を保ち、個数は概数。
 for(let i=0;i<cols;i++)for(let j=0;j<6;j++){
  const y=F+j*ch+.029,e=se0+(i+.5)*cw,k=wares[(i*5+j*3)%8],l=wares[(i*3+j*5+2)%8],u=su+sd*.5
  if(j===0)(i%3?basket(u,y,e,.13,.1+.05*(i%2),k,l):[0,1,2,3].forEach(q=>lathe(u,e,[[y+q*.022,.09],[y+q*.022+.02,.15],[y+q*.022+.018,0]],[k,l,0xe6dcc6,0x2e5f83][q],12,5)))
  else if(j===1)(i%2?basket(u,y,e,.12,.13,l,k):handbag(u,y,e,.24,.17,l,0xe9ddc0))
  else if(j===2){if(i%4===1)box(u-.012,u+.012,y,y+.28,e-.095,e+.095,0x2a1e2a);else basket(u,y,e,.125,.12,k,0xf0ce5c)}
  else if(j===3)(i%3===2?bust(u,y,e,.26):chiva(u,y,e,k))
  else if(j===4)(i<7&&i>1?bust(u,y,e,.29):i%2?handbag(u,y,e,.26,.2,k,l):chiva(u,y,e,0x2e9b45))
  else (i>7?handbag(u,y,e,.29,.2,[0x1b2340,0x181717,0xb7873c][i%3],0xece6d8):basket(u,y,e,.1,.24,[0x7d2b35,0xcaa062][i%2],0xe6d2a4))
 }
 for(let i=0;i<10;i++){
  const e=se0+.25+i*.475,y=F+6*ch+.03,u=su+sd*.5
  if(i>7)handbag(u,y,e,.33,.3,[0x4a2b1c,0xcfa564][i%2],0xb8762e)
  else if(i===3||i===2||i===6)face([u-.03,y+.02,e-.17],[u-.03,y+.02,e+.17],[u+.03,y+.36,e+.17],[u+.03,y+.36,e-.17],0xffffff,17,{n:[-1,.2,0],area:'plate'+(i===6?0:i-1)})
  else basket(u,y,e,.15,i%2?.32:.15,[0xd2b26e,0xe2d3ae,0x9c4038,0xd2b26e][i%4],0x3b2a1e)
 }
 // 正面壁に掛けた帽子。9月の写真の並び、仮面と吊った布。
 const hat=(u,y,r,kind)=>{
  const [l,b,q,t]=tile('hat'+kind),m=[(l+q)/2,(b+t)/2],seg=mobile?12:18,at=(s,h,i)=>{const a=2*pi*i/seg;return [[u+r*s*cos(a),y+r*s*sin(a)*.94,.29+h],[m[0]+(q-l)*.5*s*cos(a),m[1]+(t-b)*.5*s*sin(a)]]}
  for(const [s,h,w,g]of [[1,.02,.45,.035],[.45,.035,.36,.13],[.36,.13,.001,.12]])for(let i=0;i<seg;i++){
   const v=[at(s,h,i),at(s,h,i+1),at(w,g,i+1),at(w,g,i)]
   face(...v.map(z=>z[0]),0xffffff,17,{n:[0,0,1],uv:v.map(z=>z[1])})
  }
 }
 for(const [u,y,r,k]of [[2.92,3.02,.13,1],[2.5,3.02,.13,1],[2.08,2.98,.13,1],[2.72,2.78,.18,0],[2.24,2.79,.19,0],[1.93,2.82,.17,0],[2.93,2.52,.14,1],[2.46,2.54,.17,2],[2.09,2.52,.15,2],[2.7,2.28,.17,3],[2.29,2.25,.17,3],[1.93,2.27,.16,1],[2.46,2.02,.17,2],[2.06,1.98,.21,1]])hat(u,y,r,k)
 lathe(2.95,.35,[[1.78,.03],[1.9,.075],[2.04,.095],[2.1,.05],[2.12,0]],0x191d3a,8,0,{flat:.6})
 for(const m of [-1,1]){rod([2.95+m*.07,2.05,.35],[2.95+m*.19,2.08,.36],.04,0x20233c);rod([2.95+m*.19,2.08,.36],[2.95+m*.2,2.2,.36],.03,0xe8e2d4);ball(2.95+m*.05,1.99,.41,.018,0xd9402c,6)}
 for(let i=0;i<5;i++)drape(1,.36,1.5-i*.11,1.6-i*.11,1.55,2.95,[0xc93a25,0xe8b53b,0x9b8f7d,0xcfc5b5,0x8c4a3a][i],1,.03)
 // 売場側の白い陳列台と会計台。
 box(1.35,3.05,F,.93,1.2,1.72,0xe6e4df);box(1.35,3.05,.93,.955,1.18,1.74,oak,5);stop(1.15,3.25,.28,1.94)
 for(let i=0;i<9;i++){const u=1.48+i*.175;box(u,u+.12,.955,.965,1.32,1.62,[0x274b7a,0x2d8b7a,0xc4a064][i%3]);rod([u+.06,.965,1.4],[u+.06,1.08,1.4],.01,0xd0a040,8)}
 // 軽食側。中央から奥の扉、排煙窓、棚、二つの切文字看板は153251.jpgの壁寸法に合わせる。
 const cu=7.3
 box(cu,cu+.62,F,1.08,.62,4.72,0xecebe8);box(cu-.03,cu+.65,1.08,1.12,.6,4.74,0xdedbd4);stop(cu-.24,9.89,.28,5.56)
 sheetAt(0,9.88,3.8,4.7,F,2.08,[],-1,0xd9d5cd);for(const [a,b,y,t]of [[3.75,3.8,F,2.13],[4.7,4.75,F,2.13],[3.75,4.75,2.08,2.13]])box(9.84,9.89,y,t,a,b,0xe8e5df)
 post(9.82,3.89,1.0,1.08,.018,steel,6,8)
 for(const [a,b,name]of [[3.19,4.97,'lechona'],[1.23,2.3,'coffeeMenu']]){
  const y=name==='lechona'?2.33:2.22,t=name==='lechona'?2.74:2.92
  if(name!=='lechona')box(9.82,9.88,y-.05,t+.05,a-.05,b+.05,0x111214)
  face([9.815,y,b],[9.815,y,a],[9.815,t,a],[9.815,t,b],0xffffff,name==='lechona'?1:3,{n:[-1,0,0],area:name})
 }
 for(const [e0,e1,y]of [[2.38,3.02,2.72],[2.38,3.02,2.18],[.44,1.14,2.66],[.46,1.14,2.13]]){
  box(9.62,9.89,y-.035,y,e0,e1,0x6a4830,5)
  for(let i=0;i<4;i++){const e=e0+.09+i*.155;if(y<2.3&&e0<1&&i>0)continue;box(9.68,9.79,y,y+(y>2.6?.17:.23),e-.055,e+.055,y>2.6?(e0<1?0xb52a25:0x3a2927):[0xc8261f,0xc8261f,0x1f7d80,0x1f7d80][i]);box(9.675,9.68,y+.05,y+.12,e-.045,e+.045,0xf1ece2,0,'EUbt')}
 }
 box(9.8,9.88,1.74,2.04,2.62,2.94,0xcfccc4);for(let i=0;i<5;i++)box(9.795,9.8,1.78+i*.05,1.8+i*.05,2.65,2.91,0x8f8c86,0,'EUbt')
 // 二枚の黒い横板と、重ねた白い筆記体。
 // 153251.jpgと235035.jpgを同時に合わせた幅。奥行は7.3〜8.4の範囲までしか絞れず、中ほどを採る。
 const sg=7.7
 for(const [a,b,name,y,t,e0,e1]of [[3.3,4.97,'palenke',2.58,3.167,3.3,4.966],[.85,3.14,'juan',2.592,3.33,.837,3.13]]){
  box(sg-.02,sg+.02,2.66,2.97,a,b,0x101113)
  for(const [u,k]of [[sg-.1,0xffffff],[sg-.075,0x0b0b0c],[sg-.055,0x0b0b0c]])face([u,y,e1],[u,y,e0],[u,t,e0],[u,t,e1],k,14,{n:[-1,0,0],area:name})
 }
 for(const e of [1.18,2.79,3.56,4.6])rod([sg,2.97,e],[sg,4.9,e],.035,0x17181a)
 rod([sg,4.02,.8],[sg,4.02,5.05],.045,steel,8);rod([sg+.75,4.04,.8],[sg+.75,4.04,5.05],.045,steel,8)
 // 籐の釣鐘形ペンダント10灯。
 for(const [row,ee]of [[0,[4.8,3.99,3.2,2.39,1.59]],[1,[4.37,3.52,2.72,1.93,1.13]]])for(const [i,e]of ee.entries()){
  const u=sg+row*.75,y=[[3.16,3.22,3.07,3.2,3.14],[3.13,3.16,3.05,3.12,3.08]][row][i],h=4.02+row*.02
  rod([u,y+.42,e],[u,h,e],.01,0x17181a);post(u,e,h-.1,h,.035,0x17181a)
  lathe(u,e,[[y,.185,0xffb850],[y+.08,.228,0xf29a3a],[y+.17,.226,0xe2892f],[y+.26,.165,0xcf7c2c],[y+.33,.085,0xbd6f28],[y+.40,.06,0xb06a28],[y+.43,.066,0xb06a28],[y+.43,0]],0xe58f35,18,20)
  lathe(u,e,[[y+.02,.18],[y+.02,0]],0xf5b85e,12,2);ball(u,y+.11,e,.05,0xfff3d0,7,.07,2)
 }
 // 台上の機器と食品。機械の細部は写る範囲の大きさと色で置く。
 box(cu+.06,cu+.5,1.12,1.6,.95,1.75,0xb9bdc0,8);box(cu+.02,cu+.06,1.3,1.42,1.02,1.68,0x2b2d30);for(const e of [1.15,1.35,1.55])rod([cu-.02,1.24,e],[cu+.05,1.27,e],.045,0x1a1a1b)
 post(cu+.3,2.02,1.12,1.42,.06,0x202123,10);post(cu+.3,2.02,1.42,1.6,.075,0x6b4a35,10)
 box(cu+.06,cu+.46,1.12,1.19,2.55,3.6,0x8d6844,5);for(let i=0;i<9;i++)ball(cu+.17+.13*(i%2),1.24,2.66+i*.105,.055,[0xd9a94e,0xc98733,0xe2bd72][i%3],7,.035)
 for(const e of [2.3,2.42])box(cu+.1,cu+.22,1.12,1.38,e-.05,e+.05,0xcf241f)
 for(const e of [3.72,3.8])lathe(cu+.2,e,[[1.12,.045],[1.55,.045],[1.55,0]],0xc9a571,8,5)
 box(8.9,9.75,F,1.9,4.75,5.5,0xaeb2b4,8);box(8.88,8.9,1.05,1.75,4.82,5.42,0x232528);box(9.25,9.86,F,.92,.4,3.6,0xc4c7c8,8)
 box(cu+.04,cu+.5,1.12,1.52,4.12,4.66,0xcfd3d4,8);for(let i=0;i<6;i++)ball(cu+.12+.14*(i%3),1.57,4.24+.2*(i>2?1:0),.05,0xd8a050,7,.03)
 // 奥壁の縦長の品書きと製造表示。正面右壁の赤い企業標識。
 box(5.95,6.65,1.4,3.4,5.52,5.56,0x0b0d12);face([5.95,1.4,5.516],[6.65,1.4,5.516],[6.65,3.4,5.516],[5.95,3.4,5.516],0xffffff,1,{n:[0,0,-1],area:'menu'})
 box(6.85,7.4,1.95,2.48,5.52,5.56,0x0b0d12);face([6.85,1.95,5.516],[7.4,1.95,5.516],[7.4,2.48,5.516],[6.85,2.48,5.516],0xffffff,1,{n:[0,0,-1],area:'maker'})
 box(7.62,8.42,2.75,3.55,.28,.34,0xb23a50);face([8.42,2.75,.344],[7.62,2.75,.344],[7.62,3.55,.344],[8.42,3.55,.344],0xffffff,1,{n:[0,0,1],area:'juanLogo'})
 // 行列の仕切り。入口から左奥の幕へ向かう側と飲食の列。
 const poles=[[-3.95,1.15],[-3.95,2.55],[-3.95,3.95],[6.15,4.75],[4.85,4.75]]
 for(const [u,e]of poles){post(u,e,F,F+.03,.16,0x3a3c3f,12);post(u,e,F+.03,1.02,.028,0xb7babc,8,8);stop(u-.2,u+.2,e-.2,e+.2)}
 for(const [a,b]of [[0,1],[1,2],[3,4]]){const [u,e]=poles[a],[x,z]=poles[b];face([u,.86,e],[x,.86,z],[x,.92,z],[u,.92,e],0x24356e)}
 stop(-4.12,-3.78,1.15,3.95);stop(4.85,6.15,4.6,4.9)
 emit('ホールと売店')

 // ==== 1　白い光の壁の通路 ====
 room=1
 const top=3.2,lu=-7.5,l0=5.7,cell=.6
 sheetAt(2,F,-7.52,-4.5,5.7,16.6,[],1,0x4b4d50,11)
 const niches=[[6.3,8.1,.7,2.5],[9.9,11.1,.7,1.9],[12.9,14.7,.7,1.9]]
 sheetAt(0,lu,l0,l0+18*cell,.1,3.1,niches,1,0xffffff,4,(e,y)=>[(e-l0)/cell,(y-.1)/cell])
 box(lu-.02,lu+.004,3.1,top,l0,16.55,0x111112);box(lu-.02,lu+.004,F,.1,l0,16.55,0x111112)
 sheetAt(1,5.72,-7.52,-4.65,F,top,[doorA],1,0x6e6c69);sheetAt(1,16.55,-7.52,-4.65,F,top,[],-1,0x827e78)
 sheetAt(2,top,-7.52,-4.65,5.7,16.6,[],-1,0xffffff,12)
 for(const [i,[a,b,y,t]]of niches.entries()){
  const back=lu-(i?.72:.42),k=i?0xe8dccb:0x9dbdb6
  const glow=i?0:2
  sheetAt(0,back,a,b,y,t,[],1,k,glow)
  sheetAt(1,a,back,lu,y,t,[],1,k,glow);sheetAt(1,b,back,lu,y,t,[],-1,k,glow)
  sheetAt(2,y,back,lu,a,b,[],1,i?0xf3ebdd:k,i?2:glow);sheetAt(2,t,back,lu,a,b,[],-1,k,glow)
  for(const [c,d,g,h]of [[a-.012,a+.018,y-.012,t+.012],[b-.018,b+.012,y-.012,t+.012],[a,b,y-.012,y+.018],[a,b,t-.018,t+.012]])box(lu-.012,lu+.012,g,h,c,d,0x0f0f10)
  for(const [e,q]of [[a,1],[b,-1]])for(const [h,r]of [[y,1],[t,-1]]){
   const R=.085,arc=j=>[lu+.013,h+r*R*(1-cos(pi/2*j/4)),e+q*R*(1-sin(pi/2*j/4))]
   for(let j=0;j<4;j++)face([lu+.013,h,e],arc(j),arc(j+1),null,0x0f0f10,0,{n:[1,0,0]})
  }
  if(i)pane([lu-.004,y,a],[lu-.004,y,b],[lu-.004,t,b],[lu-.004,t,a])
 }
 face([-7.915,.7,6.3],[-7.915,.7,8.1],[-7.915,2.5,8.1],[-7.915,2.5,6.3],0xffffff,3,{n:[1,0,0],area:'coast'})
 face([-8.214,.7,9.9],[-8.214,.7,11.1],[-8.214,1.9,11.1],[-8.214,1.9,9.9],0xffffff,3,{n:[1,0,0],area:'solitude'})
 face([-8.214,.7,12.9],[-8.214,.7,14.7],[-8.214,1.9,14.7],[-8.214,1.9,12.9],0xffffff,3,{n:[1,0,0],area:'marquez'})
 // ガラス側へ印刷した見出し。奥の面と影の位置がずれる。
 face([lu-.01,1.5,9.93],[lu-.01,1.5,10.83],[lu-.01,1.87,10.83],[lu-.01,1.87,9.93],0xffffff,14,{n:[1,0,0],area:'solitudeTitle'})
 face([lu-.01,1.36,12.95],[lu-.01,1.36,14.0],[lu-.01,1.87,14.0],[lu-.01,1.87,12.95],0xffffff,14,{n:[1,0,0],area:'marquezTitle'})
 // 書籍二冊とアクリル台。
 for(const [e,name,y]of [[10.42,'bookEs',.84],[10.84,'bookJa',.95]]){
  for(const z of [e-.13,e+.13])box(-7.82,-7.6,.7,y,z-.004,z+.004,0xcfd9da)
  box(-7.82,-7.6,y,y+.006,e-.13,e+.13,0xdce6e7)
  face([-7.62,y+.01,e-.08],[-7.62,y+.01,e+.08],[-7.72,y+.235,e+.08],[-7.72,y+.235,e-.08],0xffffff,1,{n:[1,.4,0],area:name})
  box(-7.76,-7.725,y+.01,y+.235,e-.08,e+.08,0xd8cfb8)
 }
 // スミス・コロナ型の卓上機と、革張りの箱。
 box(-7.88,-7.56,.7,.93,13.36,13.8,0x7a6a52);box(-7.886,-7.554,.86,.875,13.354,13.806,0x3a322a);rod([-7.555,.79,13.53],[-7.555,.79,13.64],.028,0x24201c)
 for(const z of [14.05,14.52])box(-7.9,-7.56,.7,.82,z-.005,z+.005,0xd5dfe0);box(-7.9,-7.56,.82,.828,14.05,14.52,0xdfe8e9)
 {
  const b=.828,k=0xa1937a
  face([-7.58,b,14.1],[-7.58,b,14.47],[-7.72,b+.075,14.47],[-7.72,b+.075,14.1],k,19,{n:[.5,.9,0]})
  box(-7.86,-7.72,b,b+.13,14.1,14.47,k,19);rod([-7.8,b+.17,14.05],[-7.8,b+.17,14.52],.045,0x3c3833);rod([-7.8,b+.2,14.08],[-7.8,b+.2,14.49],.02,0xd8d3c4)
  for(let r=0;r<4;r++)for(let i=0;i<11;i++)lathe(-7.6-r*.026,14.13+i*.029+r*.007,[[b+.02+r*.014,.009],[b+.032+r*.014,.0095],[b+.033+r*.014,0]],0xe9e2cf,6)
 }
 for(const [a,b]of [[9.9,11.1],[12.9,14.7]])for(let e=a+.25;e<b;e+=.32){post(-7.7,e,1.83,1.9,.028,0x111112,8);box(-7.8,-7.74,1.893,1.899,e-.06,e+.06,0xfff0cc,2)}
 for(const [u,k]of [[lu+.03,0xffffff],[lu+.022,0x3a57b8],[lu+.012,0x2c4496]])face([u,2.66,6.36],[u,2.66,10.2],[u,3.028,10.2],[u,3.028,6.36],k,14,{n:[1,0,0],area:'country'})
 sheetAt(0,-4.58,5.7,16.55,F,top,[[14.2,15.6,F,2.44]],-1,0xffffff,16)
 box(-4.665,-4.485,F,2.44,14.17,14.2,0x121213);box(-4.665,-4.485,F,2.44,15.6,15.63,0x121213);box(-4.665,-4.485,2.44,2.47,14.17,15.63,0x121213)
 for(let i=0;i<(mobile?22:36);i++){
  const e=6.2+rand()*10,a=rand()
  butterfly(-6.1+.9*Math.sin(e*.55)+.75*(a-.5),2.1+.72*rand(),e,rand()*6.28,.085+.05*rand(),e<11.5?0xffffff:0xe8d27a,top)
 }
 for(let e=7.4;e<16;e+=2.1){post(-5.35,e,2.98,3.2,.04,0x141415);lathe(-5.35,e,[[2.979,.03],[2.979,0]],0xffdcae,8,2)}
 emit('光壁の通路',1)

 // ==== 2　五感の展示室 ====
 room=2
 const hole=[17.9,19,F,2.42]
 sheetAt(2,F,-4.5,3.5,9.35,20.05,[],1,0xffffff,15)
 {const [l,b,r,t]=tile('sea'),x=q=>l+(r-l)*q/18.7,y=h=>b+(t-b)*(h-F)/(top-F)
  sheetAt(0,3.5,9.35,20.05,F,top,[hole],-1,0xffffff,10,(e,h)=>[x(20.05-e),y(h)])
  sheetAt(1,9.35,-4.5,3.5,F,top,[],1,0xffffff,10,(u,h)=>[x(14.2-u),y(h)])
 }
 sheetAt(2,top,-4.5,3.5,9.35,20.05,[],-1,0xffffff,12)
 sheetAt(0,-4.57,9.35,20.15,F,top,[[14.2,15.6,F,2.44]],1,0xffffff,16);sheetAt(1,20.15,-4.57,3.6,F,top,[],-1,0xffffff,16)
 box(-4.5,-4.47,F,F+.03,9.35,14.2,0x09090a);box(-4.5,-4.47,F,F+.03,15.6,20.05,0x09090a);box(-4.5,3.5,F,F+.03,20.02,20.05,0x09090a)
 // 円筒の台。外側へ下がる斜めの天端、三本おきの間に光る輪を付けた六本ごとの柱。
 const {u:qu,e:qe,r:qr,n:qn}=circle
 for(let i=0;i<qn;i++){
  const a=2*pi*(i+.5)/qn,u=qu+qr*cos(a),e=qe+qr*sin(a),r=.14,lit=i%6===2,seg=mobile?14:20,k=.4
  lathe(u,e,[[F,r],[.86,r]],0xd9d7da,seg,0)
  lathe(u,e,[[.855,r+.0015],[.865,r+.0015]],0x74747a,seg,0)
  if(lit)lathe(u,e,[[.875,r],[.875,r+(mobile?.009:.004)],[.9,r+(mobile?.009:.004)],[.9,r]],0xffffff,seg,2)
  const rim=[],spot=tile('top'+tops[i]),m=[(spot[0]+spot[2])/2,(spot[1]+spot[3])/2],w=[(spot[2]-spot[0])/2,(spot[3]-spot[1])/2]
  const h=x=>1.03-(x*k*.36+r*k)
  for(let j=0;j<=seg;j++){
   const b=2*pi*j/seg,x=r*cos(b),z=r*sin(b)
   // 天端の上は円の内側。札の半月は外の来場者側へ向ける。
   rim.push([[u+x*cos(a)-z*sin(a),h(x)-x*.24,e+x*sin(a)+z*cos(a)],[m[0]+w[0]*sin(b)*.97,m[1]-w[1]*cos(b)*.97],[cos(a+b),0,sin(a+b)]])
  }
  for(let j=0;j<seg;j++){
   const A=rim[j],B=rim[j+1],lo=q=>[q[0][0],.86,q[0][2]]
   face(lo(A),lo(B),B[0],A[0],0xdddbde,0,{ns:[A[2],B[2],B[2],A[2]]})
   face([u,h(0),e],A[0],B[0],null,0xffffff,17,{n:[0,1,0],uv:[m,A[1],B[1]]})
  }
  blocks.push([u,e,.27])
 }
 for(const [a,b,p]of [[14.02,14.42,.1],[15.38,15.78,-.1]])drape(0,-4.36,a,b,F+.16,2.52,0x77757a,4,.05,p)
 rod([-4.36,2.53,13.98],[-4.36,2.53,15.82],.03,0x232326)
 box(3.5,3.64,F,2.42,17.87,17.9,0x1c1c1e);box(3.5,3.64,F,2.42,19,19.03,0x1c1c1e);box(3.5,3.64,2.42,2.45,17.87,19.03,0x1c1c1e)
 face([3.485,2.63,18.63],[3.485,2.63,18.27],[3.485,2.81,18.27],[3.485,2.81,18.63],0xffffff,3,{n:[-1,0,0],area:'exitSign'})
 for(const [u,e]of [[-2.4,11.8],[1.6,12.2],[1.4,16.6],[-2.5,16.9]]){box(u-.2,u+.2,2.93,3.08,e-.16,e+.16,0x0e0e10);rod([u,3.08,e],[u,3.2,e],.03,0x0e0e10);lathe(u+.21,e,[[2.98,.03],[3.02,.03],[3.02,0]],0x9cc4ff,8,2)}
 for(let i=0;i<(mobile?26:46);i++){
  const a=rand()*6.28,r=1+2.6*Math.sqrt(rand())
  butterfly(qu+.2+r*cos(a),2.55+.5*rand(),qe+.2+r*sin(a)*1.25,rand()*6.28,.075+.04*rand(),0xffffff,top)
 }
 emit('五感の展示室',2)

 // ==== 3　生物多様性の部屋 ====
 room=3
 const b0=3.78,b1=9.89,c0=9.35,c1=20.1
 {const [l,b,r,t]=tile('floor')
  sheetAt(2,F,3.5,b1,9.2,c1+.02,[],1,0xffffff,7,(u,e)=>[l+(r-l)*Math.max(0,(u-b0)/(b1-b0)),b+(t-b)*Math.min(1,Math.max(0,(e-c0)/(c1-c0)))])}
 // 折った白い切り絵。格子を崩し、支柱の上は高く、間を低くする。
 const nu=mobile?4:5,ne=mobile?7:9,grid=[]
 for(let j=0;j<=ne;j++)for(let i=0;i<=nu;i++){
  let u=b0+(b1-b0)*i/nu,e=c0+(c1-c0)*j/ne
  if(i&&i<nu)u+=(rand()-.5)*.62;if(j&&j<ne)e+=(rand()-.5)*.62
  const crown=Math.min(...rings.map(([x,z])=>Math.hypot(u-x,e-z)))
  grid.push([u,2.78+.34*rand()+.36*Math.max(0,1-crown/1.5)+((i+j)%2?.2:0),e])
 }
 for(let j=0;j<ne;j++)for(let i=0;i<nu;i++){
  const q=j*(nu+1)+i,A=grid[q],B=grid[q+1],D=grid[q+nu+1],E1=grid[q+nu+2]
  for(const t of (i+j)%2?[[A,B,D],[B,E1,D]]:[[A,B,E1],[A,E1,D]]){
   const a=rand()*6.28,x=rand(),z=rand(),k=.44
   face(...t,null,0,6,{n:[0,-1,0],ks:[0xff0000,0x00ff00,0x0000ff],uv:t.map(([u,,e])=>[x+k*(u*cos(a)-e*sin(a)),z+k*(u*sin(a)+e*cos(a))])})
  }
 }
 for(const [i,[x,z]]of rings.entries()){
  // 下の輪から外へ開く白い羽根板。側面の奥行きを残す。
  const blades=14
  lathe(x,z,[[F,.36],[F+.035,.36],[F+.035,.3],[F,.3]],0xd6d8da,24,0)
  for(let j=0;j<blades;j++){
   const a=2*pi*(j+.5)/blades,c=cos(a),s=sin(a);let old
   for(const [y,r,w]of [[F+.03,.33,.034],[.9,.35,.037],[1.6,.42,.046],[2.2,.56,.062],[2.75,.80,.086],[3.08,1.04,.104]]){
    const row=[-1,1].flatMap(m=>[[x+r*c-m*w*s,y,z+r*s+m*w*c],[x+(r+.055)*c-m*w*s,y,z+(r+.055)*s+m*w*c]])
    if(old){
     face(old[0],old[2],row[2],row[0],0xf4f5f6,0,{n:[-c,.2,-s]});face(old[1],old[3],row[3],row[1],0xf4f5f6,0,{n:[c,-.2,s]})
     face(old[0],old[1],row[1],row[0],0xe4e7ea,0,{n:[s,0,-c]});face(old[2],old[3],row[3],row[2],0xe4e7ea,0,{n:[-s,0,c]})
    }
    old=row
   }
  }
  for(let j=0;j<10;j++){const a=2*pi*j/10+.2;rod([x+.14*cos(a),F+.03,z+.14*sin(a)],[x+.27*cos(a),2.95,z+.27*sin(a)],.014,0xe9ecee)}
  lathe(x,z,[[2.5,.05],[2.6,.05],[2.6,0]],0xf5fbff,10,2)
  // 切れ目へ長方形の台を差し込む環状台。入口側の列へ正面を向ける。
  const face0=pi,gap=.62,seg=mobile?24:40,ri=1.07,ro=1.47,h=.83,strip=tile('species')
  for(let j=0;j<seg;j++){
   const p=j/seg,q=(j+1)/seg,a=face0+gap/2+p*(2*pi-gap),b=face0+gap/2+q*(2*pi-gap)
   const at=(r,t,y)=>[x+r*cos(t),y,z+r*sin(t)],mu=t=>strip[0]+(strip[2]-strip[0])*t
   face(at(ro,a,h),at(ro,b,h),at(ri,b,h),at(ri,a,h),0xf3f2ef,0,{n:[0,1,0]})
   if(j>2&&j<seg-3)face(at(ro-.04,a,h+.003),at(ro-.04,b,h+.003),at(ri+.05,b,h+.003),at(ri+.05,a,h+.003),0xffffff,1,{n:[0,1,0],uv:[[mu(p),strip[1]],[mu(q),strip[1]],[mu(q),strip[3]],[mu(p),strip[3]]]})
   face(at(ro,a,h-.09),at(ro,b,h-.09),at(ro,b,h),at(ro,a,h),0xe9e8e5,0,{n:[cos(a),0,sin(a)]})
   face(at(ri,a,h-.09),at(ri,b,h-.09),at(ri,b,h),at(ri,a,h),0xdedddb,0,{n:[-cos(a),0,-sin(a)]})
   face(at(ro,a,h-.09),at(ro,b,h-.09),at(ri,b,h-.09),at(ri,a,h-.09),0x9d9b98,0,{n:[0,-1,0]})
  }
  for(let j=0;j<11;j++){
   const a=face0+gap/2+.1+j/10*(2*pi-gap-.2),c=cos(a),s=sin(a)
   for(const m of [-.018,.018])face([x+1.1*c-m*s,h-.08,z+1.1*s+m*c],[x+1.45*c-m*s,h-.08,z+1.45*s+m*c],[x+1.37*c-m*s,F,z+1.37*s+m*c],[x+1.31*c-m*s,F,z+1.31*s+m*c],0xeceae7,0,{n:[-s*Math.sign(m),0,c*Math.sign(m)]})
   face([x+1.45*c+.018*s,h-.08,z+1.45*s-.018*c],[x+1.45*c-.018*s,h-.08,z+1.45*s+.018*c],[x+1.37*c-.018*s,F,z+1.37*s+.018*c],[x+1.37*c+.018*s,F,z+1.37*s-.018*c],0xeceae7,0,{n:[c,0,s]})
  }
  // 種数の盤。円い写真の部分は厚みのある円盤にする。
  const bu=x-1.62
  box(bu,bu+.62,h-.03,h+.05,z-.62,z+.62,0xf2f1ee);for(const e of [z-.5,z+.5])box(bu+.12,bu+.5,F,h-.03,e-.02,e+.02,0xe4e3e0)
  const board=tile('species'+i)
  face([bu,h+.052,z+.62],[bu,h+.052,z-.62],[bu+.62,h+.052,z-.62],[bu+.62,h+.052,z+.62],0xffffff,1,{n:[0,1,0],area:board})
  if(!i)for(const [px,py,r]of areas.discs){
   const e=z+.62-1.24*px,u=bu+.62*(1-py),sg=16,x0=board[0]+(board[2]-board[0])*px,y0=board[3]-(board[3]-board[1])*py
   lathe(u,e,[[h+.052,r],[h+.066,r]],0xe4e2de,sg,0)
   for(let j=0;j<sg;j++){
    const a=2*pi*j/sg,b=2*pi*(j+1)/sg,uv=t=>[x0-r*sin(t)/1.24*(board[2]-board[0]),y0+r*cos(t)/.62*(board[3]-board[1])]
    face([u,h+.0665,e],[u+r*cos(a),h+.0665,e+r*sin(a)],[u+r*cos(b),h+.0665,e+r*sin(b)],null,0xffffff,1,{n:[0,1,0],uv:[[x0,y0],uv(a),uv(b)]})
   }
  }
  // 環の奥側の二面の操作画面。
  for(const [m,name]of [[-.62,'touchA'],[.62,'touchB']]){
   const a=m,c=cos(a),s=sin(a),R=1.27,at=(r,t,y)=>[x+(R+r)*c-t*s,y,z+(R+r)*s+t*c]
   face(at(.17,-.27,h+.006),at(.17,.27,h+.006),at(-.17,.27,h+.018),at(-.17,-.27,h+.018),0x101114,0,{n:[0,1,0]})
   face(at(.155,-.255,h+.01),at(.155,.255,h+.01),at(-.155,.255,h+.021),at(-.155,-.255,h+.021),0xffffff,3,{n:[0,1,0],area:name})
  }
  blocks.push([x,z,1.6]);stop(bu-.2,bu+.6,z-.82,z+.82)
 }
 // 涙形の押印台と案内。二台目は写真の奥に見える高い白台。
 {
  const [x,z]=stamp,out=[]
  for(let i=0;i<=20;i++){const a=2*pi*i/20;out.push([x+.33*cos(a)*(1-.28*sin(a)),z+.52*sin(a)])}
  for(let i=0;i<20;i++){const [a,b]=out[i],[c,d]=out[i+1],k=.62
   face([x,.9,z],[a,.9,b],[c,.9,d],null,0xf3f2ef,0,{n:[0,1,0]});face([a,.86,b],[c,.86,d],[c,.9,d],[a,.9,b],0xe9e8e4,0,{n:[a-x,0,b-z]})
   face([x+(a-x)*k,F,z+(b-z)*k],[x+(c-x)*k,F,z+(d-z)*k],[c,.86,d],[a,.86,b],0xe4e2de,0,{n:[a-x,-.2,b-z]})}
  face([x-.17,.905,z+.3],[x-.17,.905,z-.08],[x+.12,.905,z-.08],[x+.12,.905,z+.3],0x2389b4,0,{n:[0,1,0]})
  face([x+.13,.9,z-.03],[x+.13,.9,z-.33],[x+.17,1.33,z-.33],[x+.17,1.33,z-.03],0xffffff,1,{n:[-1,.1,0],area:'stampSign'})
  post(x+.02,z-.18,.9,.96,.045,0xb52338,10);post(x+.02,z-.18,.96,1.03,.022,0xb52338,8);ball(x+.02,1.045,z-.18,.03,0xb52338)
  stop(x-.55,b1,z-.75,z+.75)
 }
 // Y3通りの両開き扉。W1600、X4通りの際。床際の細い隙間も残す。
 sheetAt(1,c1-.012,b0,5.46,F,2.62,[],-1,0xb0aca5)
 for(const [a,b]of [[3.84,4.63],[4.64,5.42]]){box(a,b,F+.02,2.2,c1-.05,c1-.014,0xc7c2b8,0,'E')}
 for(const u of [4.52,4.75]){post(u,c1-.075,1.02,1.05,.022,steel,8,8);rod([u,1.035,c1-.09],[u+(u<4.6?-.1:.1),1.035,c1-.09],.018,steel,8)}
 for(const u of [3.86,5.4])for(const y of [.35,1.15,1.95])box(u-.012,u+.012,y,y+.11,c1-.06,c1-.045,0x8f8c86)
 // 前室から緑や青の光が漏れる白枠と、左右に開いた灰色の布。
 box(3.62,3.96,F,2.46,17.81,17.85,0xd9d7d2);box(3.62,3.96,F,2.46,19.05,19.09,0xd9d7d2);box(3.62,3.96,2.42,2.46,17.81,19.09,0xd9d7d2)
 for(const [a,b,p]of [[17.86,18.12,.25],[18.78,19.04,-.25]])drape(0,3.9,a,b,F+.2,2.4,0xaaa6a2,3,.035,p)
 for(const [x,p]of [[b0-.1,1],[b1+.11,-1]])sheetAt(0,x,c0-.1,c1+.1,F,3.6,p>0?[[17.85,19.05,F,2.44]]:[],p,0xffffff,16)
 sheetAt(1,c1+.1,5.46,b1+.11,F,3.6,[],-1,0xffffff,16);sheetAt(1,c0-.08,b0-.1,b1+.11,F,3.6,[[3.92,5,F,2.44]],1,0xffffff,16)
 box(3.89,3.92,F,2.44,9.17,9.37,0xcfcdc8);box(5,5.03,F,2.44,9.17,9.37,0xcfcdc8);box(3.89,5.03,2.44,2.47,9.17,9.37,0xcfcdc8)
 for(const [a,b,u]of [[c0,17.81,b0],[c0,c1,b1]])box(Math.min(u,u+.015),u+.02,F,F+.02,a,b,0x0a0a0b)
 for(let i=0;i<(mobile?26:46);i++){
  const [u,e]=[[5.2,17],[5.6,14.3],[8.5,14.4],[5.4,11.2]][i%4]
  butterfly(u+(rand()-.5)*1.3,2.28+.5*rand(),e+(rand()-.5)*1.7,rand()*6.28,.07+.035*rand(),0xffffff,2.95)
 }
 emit('生物多様性の部屋',3)

 // ==== 4　文字と木の扉の廊下 ====
 room=4
 const grey=0x67625d,p0=9.32
 sheetAt(2,F,1.25,9.89,5.7,9.2,[],1,grey,11);sheetAt(2,top,1.25,9.89,5.7,9.2,[],-1,0xffffff,12)
 sheetAt(1,9.18,1.25,9.89,F,top,[[3.92,5,F,2.44]],-1,grey);sheetAt(1,6.48,3.64,9.89,F,top,[],1,grey);sheetAt(0,3.64,5.72,6.48,F,top,[],-1,grey)
 sheetAt(1,5.72,1.25,3.64,F,top,[doorB],1,grey);sheetAt(0,1.25,5.72,9.18,F,top,[],1,grey);sheetAt(0,p0+.42,6.48,9.18,F,top,[],-1,0x4a4643)
 // 左壁、床、右壁へ一続きに折れる文字。奥の五列が黄、手前が紺。
 {const [l,b,r,t]=tile('wrap'),full=2*3.0+2.7,x=q=>l+(r-l)*q/full
  for(let i=0;i<10;i++){
   const c=8.95-i*.515,a=c-.232,d=c+.232,k=i<5?0xe2951c:0x1c2f6b
   const put=(pts,q0,q1,n)=>face(...pts,k,13,{n,uv:[[x(q0),t],[x(q0),b],[x(q1),b],[x(q1),t]]})
   if(a>5.05)put([[d,3.08,9.175],[a,3.08,9.175],[a,F,9.175],[d,F,9.175]],0,3,[0,0,-1])
   if(a>3.7)put([[d,F+.003,9.18],[a,F+.003,9.18],[a,F+.003,6.48],[d,F+.003,6.48]],3,5.7,[0,1,0])
   if(a>3.7)put([[d,F,6.485],[a,F,6.485],[a,3.08,6.485],[d,3.08,6.485]],5.7,8.7,[0,0,1])
  }
 }
 // 石造風の門、鋲打ちの両開き扉、縦長の映像面。
 const stone=0xa58f7c,mid=7.83
 for(const m of [-1,1]){
  box(p0-.02,p0+.36,F,2.02,mid+m*.72-.1,mid+m*.72+.1,stone);box(p0-.06,p0+.36,1.9,2.02,mid+m*.72-.14,mid+m*.72+.14,0xb29c88)
  const a=mid+m*.66,b=mid+m*1.24,z0=Math.min(a,b),z1=Math.max(a,b)
  box(p0-.12,p0-.06,F+.03,1.92,z0,z1,0x4a2a20,5)
  for(let i=1;i<5;i++)box(p0-.123,p0-.119,F+.03,1.92,z0+(z1-z0)*i/5-.004,z0+(z1-z0)*i/5+.004,0x25130e,5,'EUbt')
  for(let i=0;i<3;i++)for(let j=0;j<6;j++)lathe(p0-.13,z0+.1+(z1-z0-.2)*i/2,[[.27+j*.3-.022,0],[.27+j*.3-.012,.02],[.27+j*.3+.012,.02],[.27+j*.3+.022,0]],0x6b4a3a,6,19)
 }
 for(const [y,t,w,d]of [[2.02,2.2,.92,.02],[2.2,2.27,1.0,-.06],[2.27,2.36,.96,-.03],[2.36,2.44,1.08,-.13],[2.44,2.5,1.14,-.17]])box(p0+d,p0+.36,y,t,mid-w,mid+w,[0x9b8573,0xb39d89,0xa48e7b,0xb39d89,0xc0ab97][Math.round(y*7)%5])
 face([p0-.045,2.02,mid-.11],[p0-.045,2.02,mid+.11],[p0-.07,2.36,mid+.14],[p0-.07,2.36,mid-.14],0xb8a28e,0,{n:[-1,0,0]})
 box(p0-.05,p0+.36,F,F+.06,mid-.66,mid+.66,0x8a7767)
 face([p0+.1,F+.06,mid+.62],[p0+.1,F+.06,mid-.62],[p0+.1,2.02,mid-.62],[p0+.1,2.02,mid+.62],0xffffff,3,{n:[-1,0,0],area:'portal'})
 // 門を囲む造花。青い紫陽花、赤と桃の薔薇、向日葵、紫の球、葉の割合を分ける。
 const petals=[0x2d4fb5,0x6f8fd0,0xc21f34,0xb52050,0xe0607a,0xe7a718,0x9a7cc4,0xb9bfd6,0xd2392c]
 const crowd=mobile?170:330
 for(let i=0;i<crowd;i++){
  const t=rand();let e,y
  if(t<.56){e=6.5+2.66*rand();y=2.52+.42*rand()}else{e=rand()<.5?6.5+.22*rand():9.16-.22*rand();y=1.95+.7*rand()}
  const k=petals[Math.floor(rand()*petals.length)],r=.036+.036*rand(),u=p0-.04+.15*rand()
  if(k===0xe7a718){
   lathe(u-.02,e,[[y-.012,0],[y,r*.55],[y+.012,0]],0x3a2115,6,0)
   for(let j=0;j<9;j++){const a=2*pi*j/9;face([u,y,e],[u-.015,y+r*1.5*sin(a-.2),e+r*1.5*cos(a-.2)],[u-.015,y+r*1.5*sin(a+.2),e+r*1.5*cos(a+.2)],null,k,0,{n:[-1,.2,0]})}
  }else{
   ball(u,y,e,r,k,7,r*.9,22)
   for(let j=0;j<5;j++){const a=rand()*6.28,b=rand()*1.2;const c=[u-r*cos(b)*.95,y+r*sin(b)*sin(a)*.95,e+r*sin(b)*cos(a)*.95],w=r*.42;face([c[0],c[1]-w,c[2]-w],[c[0]-.006,c[1]-w,c[2]+w],[c[0]-.004,c[1]+w,c[2]+w],[c[0]+.004,c[1]+w,c[2]-w],k,22,{n:[-1,.4,0]})}
  }
  if(i%4===0){const a=rand()*6.28;face([u+.03,y,e],[u-.02,y+.05*sin(a+.4),e+.05*cos(a+.4)],[u-.03,y+.14*sin(a),e+.14*cos(a)],[u-.02,y+.05*sin(a-.4),e+.05*cos(a-.4)],0x2c5a32,0,{n:[-1,.2,0]})}
 }
 sheetAt(0,p0+.12,6.48,9.18,1.86,2.98,[],-1,0x2b3a2a)
 for(let i=0;i<(mobile?14:24);i++)butterfly(8.9-4.3*rand(),1.95+.85*rand(),6.75+1.35*rand(),rand()*6.28,.08+.04*rand(),i%3?0xffe07a:0xffffff,top)
 for(const u of [8.1,6.7,5.4,2.8]){post(u,7.83,3.05,3.2,.045,0x101011);rod([u,3.06,7.83],[u+.08,2.92,7.83],.09,0x151516);lathe(u+.09,7.83,[[2.9,.034],[2.9,0]],0xfff0d2,8,2)}
 face([1.262,2.6,7.62],[1.262,2.6,7.98],[1.262,2.78,7.98],[1.262,2.78,7.62],0xffffff,3,{n:[1,0,0],area:'exitSign'})
 emit('文字の廊下と木の扉')

 // ---- 既設建具の閉じた面だけを開ける。棟の本体と隣館の索引は変更しない。 ----
 const bay=meshes.find(m=>m.name==='P21 正面二口の欄間と金属枠')
 if(bay){
  const g=bay.geometry,p=g.attributes.position,idx=g.index.array,near=g.drawRange.count
  for(let i=0;i<Math.min(near,idx.length);i+=3){
   let u=0,y=0;for(let j=0;j<3;j++){const q=local(p.getX(idx[i+j]),p.getZ(idx[i+j]));u+=q[0]/3;y+=p.getY(idx[i+j])/3}
   const x=u-(u<1.8?gates[0][0]:gates[1][0])+.958,h=y-.077
   const low=h<.319,leaf=h>.319&&h<2.757&&x>.889&&x<2.757,side=h>.319&&h<2.757&&(x>.089&&x<.887||x>2.758&&x<3.557)
   const over=h>2.839&&h<3.501&&(x>.089&&x<.93||x>.99&&x<2.656||x>2.716&&x<3.557)
   if(low||leaf||side||over)idx[i+1]=idx[i+2]=idx[i]
  }
  g.index.needsUpdate=true;g.setDrawRange(0,near);bay.onBeforeRender=()=>{}
 }
 {
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(glass,3))
  const n=new Float32Array(glass.length);for(let i=1;i<n.length;i+=3)n[i]=1
  g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(glass.length/3*2),2))
  g.setIndex(Array.from({length:glass.length/3},(_,i)=>i));g.computeBoundingSphere()
  const film=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{...light.uniforms},vertexShader:vert,
   fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(cross(dFdx(P),dFdy(P))),e=normalize(cameraPosition-P),r=reflect(-e,n);
    float f=pow(1.-abs(dot(n,e)),4.),d=max(night,after);
    vec3 c=mix(vec3(.24,.25,.25),atmosphere(r),smoothstep(-.05,.3,r.y))*mix(.8,.55,d);
    gl_FragColor=vec4(haze(c,P),.055+.42*f);
   }`})
  film.forceSinglePass=true
  const m=new T.Mesh(g,film);m.name='P21 建具と展示窓のガラス';m.userData.group=56;made.push(m)
 }
 meshes.push(...made)
 // ---- 通行。壁と展示から体の半幅を引いた範囲だけを床として返す。 ----
 const outside=(u,e)=>{const [x,z]=world(u,e);return terrainMap?.ground?.(x,z)??0}
 return {
  floor(x,z,eye){return level(...local(x,z),eye,blocks,outside)},
  update(camera){
   const [u,e]=local(camera.position.x,camera.position.z),r=roomAt(u,e,camera.position.y)
   const seen={0:[0,1,4],1:[0,1,2],2:[1,2,3],3:[2,3,4],4:[0,3,4]}[r]
   for(const m of made){
    const q=m.userData.p21;if(!q)continue
    const on=q.room===r&&q.count>1
    m.visible=seen.includes(q.room);m.geometry.instanceCount=on?q.count:1;m.frustumCulled=!on
   }
  },
  dispose(){for(const t of [sheet.A,sheet.B,sheet.C]){t.dispose();if(t.image)t.image.width=t.image.height=1}}
 }
}
// 0 ホールと屋外、1 光壁、2 五感、3 生物多様性、4 文字の廊下。
export function roomAt(u,e,y=1.7){
 if(y>3.4||y<-.5||e<5.63||e>20.2||u< -8.1||u>9.9)return 0
 if(u< -4.57)return 1
 if(u<3.64&&e>9.3)return 2
 if(e>9.27)return 3
 return u>1.2?4:0
}
const zones=[
 [-7.8,.13,.42,5.4],[.9,7.05,.42,5.4],[-6.75,-5.45,5.35,6],[-7.26,-4.88,5.95,16.32],[-5,-4.2,14.46,15.34],
 [-4.27,3.27,9.6,19.82],[3.2,4.05,18.13,18.77],[4,9.66,9.58,19.86],[4.12,4.8,8.8,9.7],[1.48,9.02,6.71,8.95],[2.0,3.12,5.35,6.8]
]
const inner=[[1.85,3.42,5.95,6.8]]
export function level(u,e,eye,blocks,outside){
 if(u< -8.36||u>10.18||e< -3.6||e>28.55)return
 const lane=gates.find(([a,b])=>u>a+.13&&u<b-.13)
 if(e<=.43){
  // 正面の外は立体のある帯だけを受け持ち、扉の幅の外は会場の通行判定へ返す。
  if(lane&&e>-3.6){
   const g=outside(u,e),y=e>-.05?F:e<-1?g:g+(F-g)*(e+1)/.95
   return eye===undefined||Math.abs(eye-1.67-y)<.9?y:undefined
  }
  return e>-.35?(eye!==undefined&&eye>5?undefined:false):undefined
 }
 if(eye!==undefined&&(eye>4.4||eye<.6))return
 if(e>20.2&&(u< -8.2||u>10))return
 let ok=false
 for(const [a,b,c,d]of zones)if(u>=a&&u<=b&&e>=c&&e<=d){ok=true;break}
 if(!ok)for(const [a,b,c,d]of inner)if(u>=a&&u<=b&&e>=c&&e<=d){ok=true;break}
 if(!ok)return false
 for(const q of blocks)if(q.length===3?(u-q[0])**2+(e-q[1])**2<q[2]*q[2]:u>q[0]&&u<q[1]&&e>q[2]&&e<q[3])return false
 return F
}
