// S04 の内装を少ない描画回数にまとめる部品。座標は a（右）、y（上）、d（奥）で受け取る。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {site} from './hall-s04-route.js'
export {T}
// 仕上げの番号。頂点の uv.x に入れ、uv.y は種類ごとの調整値に使う。
export const K={plain:0,plaster:1,stone:2,block:3,plank:4,screed:5,woven:6,veneer:7,straw:8,gold:9,bronze:10,glow:11,river:12,brown:13,moss:14,vault:15,bamboo:16,deck:17,cloth:18,sea:19,silver:20,hol:21,check:22}
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]]
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
const unit=p=>{const l=Math.hypot(...p)||1;return [p[0]/l,p[1]/l,p[2]/l]}
export function kit(){
 const pos=[],nor=[],col=[],uv=[],ix=[]
 function vertex(p,n,c,u,v){pos.push(p[0],p[1],-p[2]);nor.push(n[0],n[1],-n[2]);col.push(c[0],c[1],c[2]);uv.push(u,v);return pos.length/3-1}
 function face(kind,color,points,coords,param=0){
  const n=unit(cross(sub(points[1],points[0]),sub(points.at(-1),points[0])))
  const at=points.map((p,i)=>coords?vertex(p,n,color,...coords[i]):vertex(p,n,color,kind,param))
  for(let i=2;i<at.length;i++)ix.push(at[0],at[i-1],at[i])
 }
 function box(kind,color,a,y,d,w,h,t,yaw=0,param=0,pitch=0,roll=0){
  const c=Math.cos(yaw),s=Math.sin(yaw),e=Math.cos(pitch),f=Math.sin(pitch),g=Math.cos(roll),k=Math.sin(roll)
  const at=(i,j,l)=>{
   let x=i*w/2,z=j*h/2,v=l*t/2
   ;[x,z]=[x*g-z*k,x*k+z*g];[z,v]=[z*e-v*f,z*f+v*e]
   return [a+x*c+v*s,y+z,d-x*s+v*c]
  }
  const q=[[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[1,-1,-1],[1,-1,1],[1,1,1],[1,1,-1]],[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]]
  for(const f of q)face(kind,color,f.map(p=>at(...p)),null,param)
 }
 // 両端の座標で指定する箱。壁や棚のように端を合わせる部材に使う。
 const span=(kind,color,a0,y0,d0,a1,y1,d1,param=0)=>box(kind,color,(a0+a1)/2,(y0+y1)/2,(d0+d1)/2,Math.abs(a1-a0),Math.abs(y1-y0),Math.abs(d1-d0),0,param)
 function mesh(kind,color,rows,param=0,close=false){
  // 格子状の点列から滑らかな面を作る。
  const m=rows.length,n=rows[0].length,base=[]
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   const l=rows[i][close?(j+n-2)%(n-1):Math.max(0,j-1)],r=rows[i][close?(j+1)%(n-1):Math.min(n-1,j+1)]
   const o=rows[Math.max(0,i-1)][j],u=rows[Math.min(m-1,i+1)][j]
   base.push(vertex(rows[i][j],unit(cross(sub(r,l),sub(u,o))),Array.isArray(color[0])?color[i]:color,kind,param))
  }
  for(let i=0;i<m-1;i++)for(let j=0;j<n-1;j++){
   const a=i*n+j
   ix.push(base[a],base[a+1],base[a+n],base[a+1],base[a+n+1],base[a+n])
  }
 }
 // 回転体。profile は [半径, 高さ]。squash で d 方向をつぶす。
 function lathe(kind,color,at,profile,seg=16,squash=1,param=0,yaw=0,ripple=0,petals=0){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  mesh(kind,color,profile.map(([r,h])=>Array.from({length:seg+1},(_,j)=>{
   const t=2*Math.PI*j/seg,k=r*(1+ripple*Math.cos(petals*t)),x=k*Math.cos(t),z=k*squash*Math.sin(t)
   return [at[0]+x*c+z*s,at[1]+h,at[2]-x*s+z*c]
  })),param,true)
 }
 // 器や胴の断面を滑らかに補間する。角を立てたい部材は lathe を直接使う。
 const curve=(p,n=4)=>{const o=[];for(let i=0;i<p.length-1;i++)for(let j=0;j<n;j++){const t=j/n,a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];o.push([0,1].map(m=>{const v=.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t);return m?v:Math.max(.001,v)}))}o.push(p.at(-1));return o}
 const turned=(kind,color,at,profile,...rest)=>lathe(kind,color,at,curve(profile),...rest)
 // 折れ線に沿う管。半径は一定か点ごと。
 function tube(kind,color,path,r,seg=8,param=0){
  const rows=path.map((p,i)=>{
   const q=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]))
   const side=unit(cross(q,Math.abs(q[1])>.92?[1,0,0]:[0,1,0])),up=cross(side,q),k=Array.isArray(r)?r[i]:r
   return Array.from({length:seg+1},(_,j)=>{
    const t=2*Math.PI*j/seg,c=k*Math.cos(t),s=k*Math.sin(t)
    return [0,1,2].map(m=>p[m]+side[m]*c+up[m]*s)
   })
  })
  mesh(kind,color,rows,param,true)
 }
 function ball(kind,color,at,[w,h,t],seg=14,rows=9,param=0,yaw=0,pitch=0){
  const c=Math.cos(yaw),s=Math.sin(yaw),e=Math.cos(pitch),f=Math.sin(pitch)
  mesh(kind,color,Array.from({length:rows+1},(_,i)=>{
   const l=Math.PI*(i/rows-.5),r=Math.max(.0001,Math.cos(l)),y=Math.sin(l)
   return Array.from({length:seg+1},(_,j)=>{
    const o=2*Math.PI*j/seg
    let x=w*r*Math.cos(o),z=h*y,v=t*r*Math.sin(o)
    ;[z,v]=[z*e-v*f,z*f+v*e]
    return [at[0]+x*c+v*s,at[1]+z,at[2]-x*s+v*c]
   })
  }),param,true)
 }
 // 平面図形を高さ方向に立ち上げる。稲田の台と丸棚に使う。
 function prism(kind,color,outline,y0,y1,param=0,side=kind,tone=color){
  for(let i=0;i<outline.length;i++){
   const [a,b]=outline[i],[c,d]=outline[(i+1)%outline.length]
   face(side,tone,[[a,y0,b],[c,y0,d],[c,y1,d],[a,y1,b]],null,param)
  }
  const flat=outline.map(p=>new T.Vector2(...p))
  for(const y of [y0,y1])for(const t of T.ShapeUtils.triangulateShape(flat,[]))face(kind,color,t.map(i=>[outline[i][0],y,outline[i][1]]),null,param)
 }
 // 籐や藁の巻き。from 番目以降の三角形のうち指定の仕上げの面へ、面積に比例して弧を描く細い帯を寝かせる。
 // ball と tube の法線は内向きなので、反転して外側へ浮かせる。
 function fuzz(from,kind,tones,count,size,width,lift,random){
  const list=[],end=ix.length;let sum=0
  const at=i=>[pos[i*3],pos[i*3+1],-pos[i*3+2]],up=i=>[nor[i*3],nor[i*3+1],-nor[i*3+2]]
  for(let i=from;i<end;i+=3){
   if(uv[ix[i]*2]!==kind)continue
   const [p,q,r]=[0,1,2].map(j=>at(ix[i+j]));sum+=Math.hypot(...cross(sub(q,p),sub(r,p)));list.push([sum,i])
  }
  for(let c=0;c<count;c++){
   const goal=random()*sum;let l=0,h=list.length-1
   while(l<h){const m=l+h>>1;list[m][0]<goal?l=m+1:h=m}
   const i=list[l][1];let u=random(),v=random();if(u+v>1){u=1-u;v=1-v}
   const [p,q,r]=[0,1,2].map(j=>at(ix[i+j])),n=unit([0,1,2].map(m=>-up(ix[i])[m]*(1-u-v)-up(ix[i+1])[m]*u-up(ix[i+2])[m]*v)),o=[0,1,2].map(m=>p[m]+(q[m]-p[m])*u+(r[m]-p[m])*v)
   const t=random()*6.283,a=unit(cross(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0])),b=cross(n,a),x=[0,1,2].map(m=>a[m]*Math.cos(t)+b[m]*Math.sin(t)),y=cross(n,x),e=size*(.65+.7*random()),bend=(random()-.5)*1.5,s=.62+.6*random(),tone=tones.map(w=>w*s)
   const row=[-1,-.4,.4,1].map(k=>{const f=(1-k*k)*bend*e*.5,g=lift*(.35+(1-k*k));return [-1,1].map(j=>{const w=f+j*width*(1.1-.35*k*k)/2;return vertex([0,1,2].map(m=>o[m]+x[m]*k*e/2+y[m]*w+n[m]*g),unit([0,1,2].map(m=>n[m]+y[m]*j*.75)),tone,0,0)})})
   for(let k=0;k<3;k++)ix.push(row[k][0],row[k][1],row[k+1][1],row[k][0],row[k+1][1],row[k+1][0])
  }
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.computeBoundingSphere();g.computeBoundingBox()
  return g
 }
 return {face,box,span,mesh,lathe,turned,tube,ball,prism,fuzz,geometry,get size(){return ix.length/3}}
}
// 館内の光。画面・工芸棚の上向き下向きの灯・稲田の縁・行灯・寺院の空を、実写の見え方に合わせて足す。
const room=`
uniform float captureFloor,hallClock;
float grain(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float cloud(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
}
float fbm(vec2 p){return .53*cloud(p)+.27*cloud(p*2.07+7.1)+.14*cloud(p*4.3+3.7)+.06*cloud(p*8.9);}
vec3 toRoom(vec3 v){return vec3(${site.n[1]}*v.x-(${site.n[0]})*v.z,v.y,-(${site.n[0]})*v.x-(${site.n[1]})*v.z);}
vec3 place(vec3 p){return toRoom(p-vec3(${site.x},0.,${site.z}));}
// 背景の空は青空と夕空を往復する。昼の映像72秒と夜の映像18秒の二つの場面。
float skyTurn(){return smoothstep(-.35,.35,sin(hallClock*.052+1.2));}
vec3 irradiance(vec3 q,vec3 m){
 vec3 e=vec3(0.);
  float open=smoothstep(31.8,32.5,q.x);
 float shop=(1.-smoothstep(mix(7.07,6.7,open),mix(7.09,8.2,open),q.z))*smoothstep(29.02,29.2,q.x);
 float foyer=(1.-smoothstep(5.7,6.9,q.z))*(1.-smoothstep(28.98,29.2,q.x));
 float hall=smoothstep(5.7,7.4,q.z)*(1.-shop);
 float up=.5+.5*m.y;
 // 物販は白い天井灯と棚下灯で明るい。
 e+=shop*vec3(1.02,.96,.89)*(.52+.25*up+.12*abs(m.z)+.1*abs(m.x));
 // 入口の間は上から三つの集中灯。
 float pool=exp(-dot(q.xz-vec2(27.6,4.5),q.xz-vec2(27.6,4.5))*.34)+.85*exp(-dot(q.xz-vec2(24.7,4.4),q.xz-vec2(24.7,4.4))*.4)+.8*exp(-dot(q.xz-vec2(25.3,1.9),q.xz-vec2(25.3,1.9))*.42);
 e+=foyer*(vec3(.33,.325,.31)+vec3(.86,.83,.77)*pool*(.42+.58*max(m.y,abs(m.z)*.7)));
 // 会場側の扉から入る昼の光。
 float door=max(exp(-pow((q.x-27.73)/1.25,2.)),exp(-pow((q.x-30.45)/1.25,2.)));
 e+=(1.-max(night,after))*vec3(.86,.93,1.)*door*exp(-max(0.,q.z-1.9)*.62)*(.42+.4*up)*(1.-smoothstep(5.8,7.,q.z));
 e+=hall*vec3(.15,.148,.158);
 // 長い画面からの照り返し。
 float screen=smoothstep(5.8,7.6,q.z)*(1.-smoothstep(16.6,19.4,q.z))*(1.-shop);
 float reach=max(0.,q.x-24.62);
 e+=screen*vec3(.78,.69,.64)*exp(-reach*.42)*(.3+.7*max(0.,-m.x)+.18*max(0.,m.y));
 e+=screen*vec3(.62,.53,.41)*exp(-pow((q.x-26.2)/1.3,2.))*smoothstep(1.9,3.2,q.y);
 // 金色の工芸壁。棚ごとの下向き灯が壁に扇形を作る。
 float craft=smoothstep(33.1,34.5,q.x)*smoothstep(7.,8.,q.z)*(1.-smoothstep(19.4,21.2,q.z));
 float fan=0.;
 for(int i=0;i<6;i++){
  float c=i==0?18.2:i==1?16.05:i==2?13.85:i==3?11.85:i==4?9.25:7.7;
  float w=.24+.36*max(0.,3.4-q.y);
  fan+=exp(-pow((q.z-c)/w,2.))*smoothstep(3.5,3.05,q.y)*exp(-max(0.,3.1-q.y)*.46);
 }
 e+=craft*(vec3(.37,.315,.225)+vec3(.93,.79,.53)*fan*(.34+.66*max(0.,-m.x)+.4*max(0.,m.y)));
 e+=hall*vec3(.33,.28,.19)*exp(-pow((q.x-33.6)/1.5,2.))*smoothstep(7.2,8.4,q.z)*(1.-smoothstep(19.,21.,q.z))*(.6+.4*up);
 // 稲田の縁の線状灯。左右と前後の対称を使って最短の縁を求める。
 float x=abs(q.x-30.7),z=abs(q.z-13.7),inner=z<4.5?1.3:.9,outer=q.x<30.7?3.2:2.8;
 float s1=length(vec3(x-inner,max(0.,.6-z)+max(0.,z-6.7),q.y-.17));
 float s2=length(vec3(x-outer,max(0.,.6-z)+max(0.,z-6.7),q.y-.17));
 float s3=length(vec3(max(0.,inner-x)+max(0.,x-outer),z-.6,q.y-.17));
 float s4=length(vec3(max(0.,inner-x)+max(0.,x-outer),q.z-20.6,q.y-.17));
 e+=hall*vec3(1.,.8,.27)*(.021/(s1*s1+.03)+.018/(s2*s2+.03)+.018/(s3*s3+.03)+.018/(s4*s4+.03));
 // 稲田と石を上から照らす暖かい灯、床の青い投影の照り返し。
 float field=smoothstep(3.9,2.,x)*smoothstep(7.,8.6,q.z)*(1.-smoothstep(20.4,22.4,q.z));
 e+=field*vec3(.6,.57,.45)*(.42+.58*up)*(.76+.24*sin(q.z*1.9+.8));
 e+=field*vec3(.05,.095,.24)*exp(-max(0.,x-1.3)*1.7)*(.4+.6*max(0.,.6-.4*m.y))*exp(-q.y*.55);
 // 正面側の壁の行灯。
 vec3 lamp=q-vec3(clamp(q.x,27.75,31.85),clamp(q.y,2.5,4.35),7.95);
 e+=hall*vec3(1.02,1.05,1.02)/(1.+1.5*dot(lamp,lamp))*(1.-smoothstep(11.,15.,q.z));
 // 寺院への集中灯と空の色。
 float shrine=smoothstep(20.6,22.8,q.z);
 vec3 air=mix(vec3(.2,.3,.47),vec3(.42,.34,.22),skyTurn());
 e+=shrine*(air*(.34+.3*up)+vec3(.7,.64,.65)*exp(-pow((q.x-30.7)/3.6,2.))*(.24+.86*max(m.y,abs(m.z)*.6))*(.5+.5*smoothstep(4.2,.3,q.y)));
 // 天井裏は暗く、垂木の下端だけが読める。
 e*=mix(1.,.62,smoothstep(4.4,6.4,q.y)*hall);
 return e;
}
`
const finish=`
vec3 paint(float kind,float p,vec3 q,vec3 m,vec3 eye,inout vec3 glow,inout float gloss){
 vec3 c=col;
 vec2 w=abs(m.y)>.6?q.xz:abs(m.x)>.6?q.zy:q.xy;
 // 丸い部材は面の向きで投影を切り替えると継ぎ目が出るため、連続した斜めの投影を使う。
 vec2 o=vec2(q.x*.83+q.z*.71,q.y+.36*q.x-.42*q.z);
 if(kind<.5)return c;
 if(kind<1.5)return c*(.86+.24*fbm(w*1.35)+.05*grain(floor(w*170.)));
 if(kind<2.5){float f=fbm(o*2.6),k=smoothstep(.62,.72,fbm(o*7.+3.1));return c*(.72+.44*f)+k*vec3(.09,.086,.078);}
 if(kind<3.5){
  // 石積み。目地は立体の割りに加えて面ごとの縦目地を引く。
  float f=fbm(w*3.4+p*13.),pit=smoothstep(.6,.8,fbm(w*23.+p*5.));
  float damp=smoothstep(.55,.75,fbm(vec2(w.x*2.4,w.y*.7)+21.));
  c*=(.7+.56*f)*(1.-.24*pit);
  c=mix(c,c*vec3(.95,.66,.5),damp*.55);
  c=mix(c,vec3(.13,.2,.05),smoothstep(.56,.74,fbm(w*3.1+40.))*(.32+.68*max(0.,m.y))*.72);
  return c;
 }
 if(kind<4.5){
  // 灰褐色の木目床。長手は奥行き方向。
  vec2 b=vec2(q.x/.19,q.z/1.35);float r=floor(b.x);b.y+=grain(vec2(r,3.))*3.;
  float id=grain(vec2(r,floor(b.y)));
  float line=min(abs(fract(b.x)-.5),.5)*.19,edge=smoothstep(.0,.0035+fwidth(q.x)*.7,.095-line);
  float g=fbm(vec2(q.x*31.,q.z*1.9)+id*20.);
  gloss=.2;
  return c*(.63+.31*id+.4*g)*(.78+.22*edge);
 }
 if(kind<5.5){gloss=.13;return c*(.92+.13*fbm(w*2.3));}
 if(kind<6.5){
  // 竹の網代。幅 21mm の籤を斜めに二本ずつ飛ばして組む。
  vec2 g=vec2(w.x+w.y,w.y-w.x)*.7071/.021;vec2 i=floor(g),f=fract(g);
  float turn=step(2.,mod(i.x+i.y,4.));
  float s=turn>.5?f.x:f.y,t=turn>.5?f.y:f.x;
  float fine=1.-smoothstep(.25,.9,fwidth(g.x)+fwidth(g.y));
  float relief=.84+.27*sqrt(max(0.,1.-pow(2.*s-1.,2.)))-.12*smoothstep(.86,1.,t);
  float strand=.94+.1*sin(s*19.);
  gloss=.1;
  return c*mix(1.,relief*strand,fine)*(.9+.16*grain(i)*fine+.12*fbm(w*1.1));
 }
 if(kind<7.5){vec2 g=p>.5?w.yx:w;float f=fbm(vec2(g.x*2.2,g.y*41.));gloss=.09;return c*(.8+.36*f);}
 if(kind<8.5){
  // 藁と籐。細い材が重なる向きを二方向に置く。
  vec2 g=vec2(q.x+q.z*.7,q.y)*mix(420.,230.,p);
  float a=abs(sin(g.x+g.y*.5+5.*fbm(o*21.))),b=abs(sin(g.y*1.12-g.x*.45+6.*fbm(o*17.+9.)));
  float fine=1.-smoothstep(.6,2.2,fwidth(g.x)+fwidth(g.y));
  float v=max(a,b*.93);
  return c*mix(.8,.42+.66*pow(v,1.4),fine)*(.86+.28*fbm(o*9.));
 }
 if(kind<9.5||kind>19.5&&kind<20.5){
  vec3 r=reflect(-eye,m);float h=.5+.5*r.y;
  float chase=.86+.26*fbm(o*46.);gloss=.0;
  vec3 env=mix(vec3(.26,.23,.19),vec3(1.12,1.04,.88),smoothstep(.2,.95,h+.12*sin(r.x*4.+r.z*3.)));
  glow+=c*env*chase*.72;
  return c*.32*chase;
 }
 if(kind<10.5){
  vec3 r=reflect(-eye,m);
  float side=step(q.x,27.8)*smoothstep(-.1,-.75,r.x)*smoothstep(-.25,.1,r.y)*smoothstep(.62,.35,r.y);
  glow+=vec3(.36,.33,.29)*pow(max(0.,.5+.5*r.y),7.)*(.35+.65*p)+vec3(.075,.07,.064)*pow(1.-abs(dot(eye,m)),2.)+vec3(.24,.2,.18)*side;
  return c*(.82+.3*fbm(o*7.));
 }
 if(kind<11.5){glow+=c*(p>.0?p:1.)*(.72+.28*abs(dot(eye,m)));return vec3(0.);}
 if(kind<12.5){
  // 床へ落とした水面の投影。人影が通る場所以外は淡い縞が流れる。
  float t=hallClock*.17;
  vec2 g=q.xz+vec2(.12*sin(q.z*2.+t*3.),.1*cos(q.x*3.-t*2.));
  float wave=fbm(vec2(g.x*1.3-t,g.y*3.1+t*.7)),line=fbm(vec2(g.x*6.+2.*wave,g.y*21.-t*2.));
  float pale=smoothstep(.5,.72,fbm(g*.72+vec2(t*.5,-t*.32)));
  vec3 blue=mix(vec3(.17,.3,.74),vec3(.42,.55,.94),wave);
  blue=mix(blue,vec3(.7,.76,.98),pale*.7);
  blue+=vec3(.1,.13,.16)*smoothstep(.62,.8,line);
  glow+=blue*.86;
  return c*.12;
 }
 if(kind<13.5)return c*(.88+.18*fbm(w*1.1)+.04*grain(floor(w*150.)));
 if(kind<14.5)return c*(.5+.92*fbm(w*19.))*(.8+.32*grain(floor(w*70.)));
 if(kind<15.5){float f=fbm(vec2(w.x*.9,q.z*.62)*2.2);return c*(.54+.86*f);}
 if(kind<16.5){float ring=smoothstep(.016,.004,abs(fract(q.y/.31+p)-.5)*.31);return c*(.82+.26*fbm(vec2(q.x*60.+q.z*60.,q.y*3.)))*(1.-.42*ring);}
 if(kind<17.5){float r=abs(fract(q.z/.3)-.5)*2.;return c*(.55+.62*smoothstep(.22,.62,r));}
 if(kind<18.5){float s=sin(w.x*230.),v=sin(w.y*230.);float fine=1.-smoothstep(.3,1.4,fwidth(w.x)*230.);return c*(.86+.14*s*v*fine);}
 if(kind<19.5)return c*(.88+.2*fbm(w*2.4))+vec3(.05)*pow(max(0.,m.y),4.);
 if(kind<21.5){
  // 絣の絹。縦の帯と菱の連続だけを確認できた濃淡で示す。
  vec2 g=vec2(w.x*9.,w.y*7.);vec2 f=abs(fract(g)-.5);
  float dia=smoothstep(.12,.0,abs(f.x+f.y-.38)-.03),dot1=smoothstep(.1,.04,f.x+f.y);
  float band=smoothstep(.42,.47,abs(fract(w.x*2.3)-.5));
  return c*(.76+.2*band)+vec3(.12,.05,.035)*max(dia,dot1);
 }
 // 綿の格子布クロマー。
 vec2 g=floor(w/mix(.016,.034,fract(p)));
 float k=.5*(mod(g.x,2.)+mod(g.y,2.));
 return mix(vec3(.85,.82,.75),c,k);
}
`
export function surface(light,uniforms){
 return new T.ShaderMaterial({name:'S04 内装の仕上げ',vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms},fragmentShader:varying+air+room+finish+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=normalize(cameraPosition-P),n=normalize(toolNormal);
  if(dot(n,eye)<0.)n=-n;
  vec3 q=place(P),m=toRoom(n),e=toRoom(eye),glow=vec3(0.);
  float gloss=0.;
  vec3 base=paint(floor(U.x+.5),U.y,q,m,e,glow,gloss);
  vec3 lit=base*irradiance(q,m);
  if(gloss>0.){
   // 床に映る画面と空。鏡ではなく、粗い面の伸びた映り込み。
   vec3 r=reflect(-e,m);float f=pow(1.-max(0.,dot(e,m)),4.);
   if(m.y>.8){
    float hit=(24.62-q.x)/min(-.02,r.x),z=q.z+r.z*hit,h=r.y*hit;
    float seen=smoothstep(6.,8.,z)*(1.-smoothstep(15.8,17.8,z))*(1.-smoothstep(2.,3.6,h))*step(r.x,-.02)*step(6.4,q.z)*step(q.x,27.4);
    glow+=vec3(.5,.42,.42)*seen*gloss*(.35+1.7*f);
   }
   glow+=irradiance(q,vec3(0.,1.,0.))*gloss*f*.7;
  }
  gl_FragColor=vec4(haze(lit+glow,P),1.);
 }`})
}
// 描き起こした旗・影絵・掲示を貼る面。lit=0 は自発光、1 は館内の光を受ける紙や布。
export function printed(light,uniforms,map){
 return new T.ShaderMaterial({name:'S04 館内の掲示と画面',vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms,sheet:{value:map}},fragmentShader:varying+air+room+`
 uniform sampler2D sheet;
 void main(){
  if(P.y<captureFloor)discard;
  vec4 ink=texture2D(sheet,U);
  if(ink.a<.35)discard;
  vec3 eye=normalize(cameraPosition-P),n=normalize(toolNormal);
  if(dot(n,eye)<0.)n=-n;
  vec3 c=ink.rgb;
  vec3 self=c*col.g*(.8+.2*abs(dot(n,eye)));
  gl_FragColor=vec4(haze(mix(self,c*irradiance(place(P),toRoom(n))*1.08,col.r),P),1.);
 }`})
}
// ガラスと透明板。映り込みだけを薄く重ねる。
export function glazing(light,uniforms){
 const m=new T.ShaderMaterial({name:'S04 展示のガラス',vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...light.uniforms,...uniforms},fragmentShader:varying+air+room+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=normalize(cameraPosition-P),n=normalize(toolNormal);
  if(dot(n,eye)<0.)n=-n;
  float f=pow(1.-sat(dot(n,eye)),4.);
  vec3 r=toRoom(reflect(-eye,n)),q=place(P);
  float warm=smoothstep(.1,.7,r.x)*smoothstep(-.1,.3,r.y)*smoothstep(7.,8.,q.z);
  vec3 c=col*(.05+.3*irradiance(q,vec3(0.,1.,0.)))+vec3(.5,.36,.17)*warm;
  gl_FragColor=vec4(haze(c,P),clamp(U.y+.5*f+.06*warm,0.,.8));
 }`})
 m.forceSinglePass=true
 return m
}
// 投網。結び目の菱を面に描き、遠方は被覆率に置き換えてちらつかせない。
export function netting(light,uniforms){
 const m=new T.ShaderMaterial({name:'S04 投網',vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...light.uniforms,...uniforms},fragmentShader:varying+air+room+`
 float strand(float x){float w=max(.0005,fwidth(x)),a=.5-abs(fract(x)-.5);return mix(1.-smoothstep(.03,.03+w*.7,a),.085,smoothstep(.3,1.,w));}
 void main(){
  if(P.y<captureFloor)discard;
  float k=max(strand(U.x+U.y),strand(U.x-U.y));
  if(k<.02)discard;
  gl_FragColor=vec4(haze(col*(.3+.9*irradiance(place(P),vec3(0.,0.,1.))),P),k*.58);
 }`})
 m.forceSinglePass=true
 return m
}
// 寺院の後ろの空。夕景と青空、雲、遠い林の影を滑らかに描く。
export function heavens(light,uniforms){
 return new T.ShaderMaterial({name:'S04 寺院の空',vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms},fragmentShader:varying+air+room+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 q=place(P);float x=U.x,y=U.y;
  float turn=skyTurn(),drift=hallClock*.006;
  float puff=fbm(vec2(x*.62+drift,y*1.35)),wisp=fbm(vec2(x*.33-drift,y*3.6+4.));
  vec3 blue=mix(vec3(.21,.42,.74),vec3(.028,.115,.42),smoothstep(1.2,5.4,y));
  blue=mix(blue,vec3(.68,.79,.93),smoothstep(.47,.74,puff)*.86);
  vec3 gold=mix(vec3(.95,.55,.12),vec3(.68,.58,.24),smoothstep(1.4,5.,y));
  gold+=vec3(.6,.42,.1)*exp(-(pow((x-32.4)/1.1,2.)+pow((y-3.7)/.8,2.)));
  gold=mix(gold,vec3(1.05,.72,.29),smoothstep(.55,.72,wisp)*.6);
  float ray=smoothstep(.62,.95,sin((x-29.2)*7.+(y-4.)*3.4)*.5+.5)*smoothstep(2.6,4.6,y)*exp(-pow((x-29.3)/1.2,2.));
  gold+=vec3(.2,.16,.05)*ray;
  vec3 c=mix(blue,gold,turn);
  float ridge=1.55+.5*fbm(vec2(x*.9,2.))+.22*fbm(vec2(x*5.,9.));
  vec3 wood=mix(vec3(.018,.03,.022),vec3(.075,.046,.014),turn)*(.5+1.1*fbm(vec2(x,y)*7.));
  c=mix(wood,c,smoothstep(ridge-.12,ridge+.16,y));
  c*=smoothstep(5.75,5.5,y);
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
}
// 稲穂。根元の緑から先の黄金へ。上面の灯と縁の線状灯を同じ光で受ける。
export function grainField(light,uniforms){
 return new T.ShaderMaterial({name:'S04 稲穂',vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms},fragmentShader:varying+air+room+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 q=place(P);
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float depth=smoothstep(.1,.72,q.y);
  vec3 light0=irradiance(vec3(q.x,q.y,q.z),normalize(toRoom(n)+vec3(0.,1.1,0.)));
  gl_FragColor=vec4(haze(col*light0*(.42+1.12*depth),P),1.);
 }`})
}
