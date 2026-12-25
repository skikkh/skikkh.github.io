// P31　国際赤十字・赤新月運動館の館内。registration.js と同じ局所座標（右 x、上 y、広場側 z、単位 m）。
// 平面は公式俯瞰図と会期の実写2組を、点群で位置の分かる開口・投稿端末・奥壁に合わせて逆算した。
// 根拠・誤差・未確定は第167回 調査/返却/親への報告.md を参照。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {prints,P as ART,S as CAST} from './hall-p31-prints.js'
const X0=84.76431,Z0=121.28131,C=-.9590849,S=.2831188,pi=Math.PI
const local=(X,Z)=>[C*(X-X0)-S*(Z-Z0),S*(X-X0)+C*(Z-Z0)]
export const world=(x,z)=>[X0+C*x+S*z,Z0-S*x+C*z]
const F=.024,back=-14.24,left=9.98,right=21.84,rear=-26.3
// 肖像壁＝投稿面の芯。端末列と同じ約8度の傾き。奥端の投稿面側 x=14.07、奥行1mにつき .143。
const tilt=.143,norm=Math.hypot(1,tilt),wallLength=8.95
const postX=z=>14.07+tilt*(z-back),castX=z=>13.77+tilt*(z-back)
// 旗と活動紹介の壁。直線のあと、玄関側で半径1.02 mの曲面になる。
const flagX=z=>21.75-.083*(z-back),flagTilt=.083,flagRun=7.9,bend=1.02
const bendZ=back+flagRun/Math.hypot(1,flagTilt),bendX=flagX(bendZ)-bend
// 点群で測れた投稿端末3台。4台目は写真に写る一台を同じ間隔で延長（位置は推定）。
const posts=[[17.74,-6.69],[17.449,-8.689],[17.158,-10.69],[16.867,-12.69]]
const dome={x:15.905,y:2.05,z:-20.1,r:4.79,a:.1745}
const door={l:10.38,r:12.07,h:2.05},exit={l:17.8,r:19.8,h:2.62}
const seats=[]
for(let j=0;j<4;j++)for(let i=0;i<(j%2?7:6);i++){
 const n=j%2?7:6,u=(i-(n-1)/2)*.98
 seats.push([dome.x+u,-21.95+j*1.28+.034*u*u*(j<2?1:.7),-.09*u])
}
const black=0x211f1e,wall=0xece9ea,red=0xcb1f2d,steel=0x17181b,board=0x64615f,box0=0xdcdcdf,pipe=0x0f1012,lamp=0xfff3df
// 面の仕上げ番号
const MAT=0,METAL=1,GLOSS=2,PALE=3,PRINT=4,SCREEN=5,LIGHT=6,CLOTH=7,TERRAZZO=8,SKY=9,CASTWALL=10,DECK=12
// 区画。1 日常の部屋 2 シアター 3 投稿と活動紹介 4 ショップ 5 天井
const LAMPS={
 1:[[10.72,3.92,-12.72,10.75,2.2,-14.3,18,36,2.3,2.15,1.95],[11.16,3.92,-12.72,11.2,2.2,-14.3,18,36,2.3,2.15,1.95],[11.56,3.92,-12.72,11.5,2.2,-14.3,18,36,2.3,2.15,1.95],[12.02,3.92,-12.72,12.1,2.2,-14.3,18,36,2.3,2.15,1.95],
  [14.4,3.9,-3.0,14.3,1.2,-4.7,26,46,4.6,4.0,3.2],[11.5,4.1,-3.9,11.3,0,-4.7,26,52,4.4,4.2,3.9]],
 3:[...[-13.2,-11.7,-10.2,-8.9,-7.7,-6.5].map((z,i)=>[18.95-.03*i,4.35,z+.2,flagX(z),1.55,z,22,44,4.3,4.15,3.95]),
  ...[[19.3,-12.6],[18.6,-10.2],[18.7,-7.8],[17.6,-5.7]].map(([x,z])=>[x-.2,4.45,z+.4,x,0,z,15,36,6.6,6.4,6.2])],
 4:[[20.0,4.1,-3.7,21.4,1.4,-2.9,28,52,3.6,3.5,3.35],[19.9,4.1,-3.2,19.9,1.3,-1.4,30,54,4.0,3.9,3.75],[20.2,4.2,-3.0,20.3,0,-3.7,24,46,4.4,4.3,4.2]]
}
const glsl=v=>'vec3('+v.map(n=>n.toFixed(4)).join()+')'
const beams=zone=>LAMPS[zone].map(([x,y,z,a,b,c,i,o,r,g,k])=>{
 const d=[a-x,b-y,c-z],n=Math.hypot(...d)
 return ' e+=beam(q,n,'+glsl([x,y,z])+','+glsl(d.map(t=>t/n))+','+Math.cos(i*pi/180).toFixed(4)+','+Math.cos(o*pi/180).toFixed(4)+','+glsl([r,g,k])+');'
}).join('\n')
const across=[-1/norm,0,tilt/norm],along=[tilt/norm,0,1/norm]
const common=varying+air+`
uniform float captureFloor;
uniform sampler2D boardMap,castMap,postMap;
varying vec2 kindP;
float speck(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
vec3 inside(vec3 p){vec2 h=p.xz-vec2(84.76431,121.28131);return vec3(dot(h,vec2(-.9590849,-.2831188)),p.y,dot(h,vec2(.2831188,-.9590849)));}
vec3 turn(vec3 d){return vec3(dot(d.xz,vec2(-.9590849,-.2831188)),d.y,dot(d.xz,vec2(.2831188,-.9590849)));}
vec3 beam(vec3 q,vec3 n,vec3 s,vec3 d,float inner,float outer,vec3 k){
 vec3 l=s-q;float r=dot(l,l);l*=inversesqrt(r);
 return k*smoothstep(outer,inner,-dot(l,d))*max(0.,dot(n,l))/(r+.5);
}
// 映像面の一部を小さな面光源とみなす。
vec3 pane(vec3 q,vec3 n,vec3 s,vec3 face,vec3 k){
 vec3 l=s-q;float r=dot(l,l);l*=inversesqrt(r);
 return k*max(0.,.16+.84*dot(n,l))*max(0.,-dot(face,l))/(r+1.7);
}
const vec3 castFace=${glsl(across)};
const vec3 castRun=${glsl(along)};
vec3 castAt(float u,float y){return vec3(13.77,y,-14.24)+castRun*u;}
vec3 postAt(float u,float y){return vec3(14.07,y,-14.24)+castRun*u;}
vec3 lightAt(vec3 q,vec3 n,float zone){
 vec3 e;
 if(zone<1.5){
  e=vec3(.12,.119,.124)+.03*n.y;
  if(q.z<-4.86){
   for(int i=0;i<3;i++)e+=pane(q,n,castAt(1.5+3.*float(i),2.1),castFace,vec3(1.7,1.76,2.02));
  }else e+=vec3(.12,.105,.088);
${beams(1)}
 }else if(zone<2.5){
  // 天球からの青い照り返し。客席は影絵になるが、通路の段差と椅子は見分けられる明るさを残す。
  vec3 l=vec3(15.905,5.4,-23.2)-q;
  e=vec3(.10,.103,.135)+vec3(.20,.225,.42)*pow(max(0.,.22+.78*dot(n,normalize(l))),1.35);
 }else if(zone<3.5){
  e=vec3(.285,.28,.282)+.04*n.y;
  for(int i=0;i<3;i++)e+=pane(q,n,postAt(1.5+3.*float(i),1.9),-castFace,vec3(1.15,1.06,1.42));
${beams(3)}
 }else if(zone<4.5){
  e=vec3(.33,.325,.32)+.04*n.y;
${beams(4)}
 }else{
  // 露出天井。肖像の部屋の上だけは白い鉄骨と屋根が見え、他は暗く沈む。
  float open=(1.-smoothstep(13.6,16.2,q.x-.143*(q.z+14.24)))*smoothstep(-14.4,-13.6,q.z);
  e=mix(vec3(.17,.168,.164),vec3(.40,.395,.38),open)*(.72+.28*abs(n.y));
  if(q.z<-14.4)e=vec3(.05,.052,.06);
 }
 return e;
}
`
const solid=common+`
float hash(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
// 独自の静止表現。夜空と、そこで交わる二本の赤い線。会場映像と人物は使わない。
vec3 night2(vec3 d){
 vec3 axis=vec3(0.,.9848,-.1736),front=vec3(0.,-.1736,-.9848);
 float h=dot(d,axis),px=max(.0008,length(fwidth(d)));
 vec3 c=mix(vec3(.075,.10,.335),vec3(.045,.045,.125),smoothstep(-.02,.55,h));
 c+=vec3(.05,.03,.10)*smoothstep(.25,1.,dot(d,normalize(front+vec3(.5,.7,0.))));
 for(int j=0;j<2;j++){
  float m=j==0?19.:58.;
  vec3 g=d*m,cell=floor(g);
  float r=hash(cell+float(j)*17.);
  vec3 s=normalize(cell+.12+.76*vec3(hash(cell+3.1),hash(cell+7.7),hash(cell+11.3)));
  float size=(j==0?.0031:.0014)*(.45+1.2*fract(r*17.));
  float w=max(size,px*.72);
  float a=exp(-dot(d-s,d-s)/(w*w))*(size*size)/(w*w);
  c+=mix(vec3(.62,.7,1.),vec3(1.,.97,.92),hash(cell+5.))*a*step(j==0?.80:.72,r)*(j==0?1.5:1.);
 }
 for(int j=0;j<2;j++){
  vec3 pole=j==0?normalize(vec3(.79,-.36,-.34)):normalize(vec3(-.055,.90,.43));
  float a=abs(dot(d,pole)+(j==0?.045:.02));
  float w=.0045;
  c=mix(c,vec3(.98,.075,.12),clamp((w-a)/px+.5,0.,1.));
  c+=vec3(.19,.01,.03)*exp(-a*a*3900.);
 }
 return c;
}
void main(){
 if(P.y<captureFloor)discard;
 float style=floor(kindP.x+.5),zone=floor(kindP.y+.5);
 vec3 v=turn(normalize(cameraPosition-P)),n=normalize(turn(toolNormal)),q=inside(P);
 float front=dot(n,v);
 if(front<0.)n=-n;
 vec3 base=col,color;
 vec3 e=lightAt(q,n,zone);
 float nv=max(.02,dot(n,v));
 if(style==4.||style==5.){
  vec4 ink=texture2D(boardMap,U);
  base=base*(1.-ink.a)+ink.rgb;
 }
 if(style==5.){color=base*(.72+.28*nv);}
 else if(style==6.){color=base*(1.12+.6*nv);}
 else if(style==11.){color=texture2D(postMap,U).rgb*vec3(.90,.905,.985)*(.80+.16*nv);}
 else if(style==10.){
  // 暗い下地に映った同じ映像。幕より沈む。
  vec3 image=texture2D(castMap,U).rgb;
  color=base*(e*.55+image*vec3(.98,1.0,1.08));
 }else if(style==9.){
  vec3 d=(q-vec3(${dome.x},${dome.y},${dome.z}))/${dome.r};
  color=dot(v,-d)>0.?night2(normalize(d)):vec3(.02,.021,.025);
 }else{
  if(style==8.){
   vec2 s=abs(n.x)>.6?q.zy:abs(n.y)>.6?q.xz:q.xy;
   float near=1.-smoothstep(.0012,.0052,max(fwidth(s.x),fwidth(s.y)));
   float t=speck(floor(s*330.)),b=speck(floor(s*151.)+7.);
   base*=1.+near*(.55*step(.965,t)*2.2-.24*step(t,.13)+.42*step(.98,b)*2.);
  }
  if(style==7.)base*=.9+.1*speck(floor(vec2((q.x+q.z)*260.,q.y*260.)));
  if(style==12.)base*=.80+.20*smoothstep(-.35,.55,cos(q.x*31.416));
  if(style==3.){
   // 床材の継目。写真で追える間隔から、幅2 mm・約1.8 m割り。
   float g=abs(fract((q.x-.143*q.z)/1.82)-.5)*1.82,w=max(.0011,fwidth(g));
   base*=1.-.10*clamp((.0011-g)/w+.5,0.,1.);
   vec2 p;float s=0.;
${posts.map(([x,z])=>`   p=(q.xz-vec2(${(x-.03).toFixed(3)},${z.toFixed(3)}))/vec2(.19,.25);s+=exp(-dot(p,p));`).join('\n')}
   e*=1.-.44*min(1.,s);
  }
  if(abs(n.y)<.4)e*=mix(.72,1.,smoothstep(0.,.42,q.y));
  color=base*e;
  if(style==2.||style==3.){
   // 床に映る映像面。壁の平面と反射光線の交点を取り、離れるほど縦に暈ける。導入壁と黒壁の手前には映さない。
   vec3 r=reflect(-v,n);
   vec3 face=style==2.?castFace:-castFace,o=style==2.?castAt(0.,0.):postAt(0.,0.);
   float t=dot(o-q,face)/min(-.0001,dot(r,face));
   if(dot(r,face)<0.&&t>0.){
    vec3 h=q+r*t;
    float u=dot(h-o,castRun),soft=.06+.05*t;
    float mask=smoothstep(-soft,soft,u)*smoothstep(-soft,soft,8.95-u)*smoothstep(.05-soft,.05+soft,h.y)*smoothstep(-soft,soft,3.5-h.y)*(1.-smoothstep(-5.15,-4.8,q.z));
    vec2 uv=vec2(u/8.95,clamp(h.y/3.55,0.,1.));
    vec3 image=style==2.?textureLod(castMap,vec2(uv.x,.4548+.5452*uv.y),3.2+min(2.6,t*.45)).rgb*vec3(.60,.63,.74)
     :textureLod(postMap,vec2(1.-uv.x,uv.y),4.4+min(2.,t*.3)).rgb*.62;
    float f=style==2.?.055+.72*pow(1.-nv,3.2):.02+.30*pow(1.-nv,3.6);
    color=mix(color,image,f*mask);
   }
   if(style==2.)color+=vec3(.05,.052,.058)*pow(1.-nv,4.);
  }
  if(style==1.){
   vec3 r=reflect(-v,n);
   color+=e*(.07+.32*pow(1.-nv,4.))*(.45+.55*smoothstep(-.2,.9,r.y));
  }
 }
 if(any(isnan(color)))color=vec3(0.);
 gl_FragColor=vec4(haze(color,P),1.);
}`
// 紗の幕。縁の縫い代と織り目、背後が少し透ける。投影の行・線は幕ごとの奥行きでずれる。
const veil=common+`
varying vec2 castUV;
void main(){
 if(P.y<captureFloor)discard;
 vec3 face=texture2D(castMap,U).rgb,image=texture2D(castMap,castUV).rgb;
 vec3 q=inside(P),v=turn(normalize(cameraPosition-P));
 float px=max(fwidth(q.y),fwidth(q.z)),weave=(1.-smoothstep(.0006,.0022,px))*.07*(speck(floor(vec2(q.z*760.,q.y*760.)))-.5);
 float hem=kindP.x;
 vec3 color=mix(vec3(.92),face,.80)*(image*vec3(.94,.955,1.03)+.03)*(1.+weave);
 color*=1.-.13*hem;
 float a=mix(.86,.97,hem)*mix(1.,.84,max(0.,1.-abs(dot(v,castFace))*2.2));
 gl_FragColor=vec4(haze(color,P),a);
}`
const paneGlass=common+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 v=turn(normalize(cameraPosition-P)),n=normalize(turn(toolNormal)),q=inside(P);
 if(dot(n,v)<0.)n=-n;
 float f=.03+.72*pow(1.-max(0.,dot(n,v)),4.6);
 vec3 r=reflect(-v,n);
 vec3 tint=vec3(.50,.49,.51)*(.3+.7*smoothstep(-.35,.25,r.y))+vec3(.22,.17,.27)*max(0.,dot(r,-castFace)*-1.);
 float a=f;
 if(kindP.x>.5){float k=texture2D(boardMap,U).a;tint=mix(tint,vec3(1.),k);a=max(f,min(1.,k*1.15));}
 gl_FragColor=vec4(haze(tint,P),a);
}`
const shade2='attribute vec2 kindA;varying vec2 kindP;\n'+vert.replace('U=uv;','U=uv;kindP=kindA;')
const veilVertex='attribute vec2 kindA,castA;varying vec2 kindP,castUV;\n'+vert.replace('U=uv;','U=uv;kindP=kindA;castUV=castA;')
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],minus=(a,b)=>a.map((v,i)=>v-b[i])
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const art=([x,y,w,h],H=2048)=>[(x+1)/2048,1-(y+h-1)/H,(x+w-1)/2048,1-(y+1)/H]
// 部材をまとめる。枠 f(u,y,w) は壁に沿う長さ・高さ・手前への距離を局所座標に移す。
function builder(){
 const pos=[],nor=[],uv=[],rgb=[],kind=[],idx=[]
 let f=(x,y,z)=>[x,y,z],zone=1
 const real=(a,b,c)=>{const n=cross(minus(b,a),minus(c,a));return Math.hypot(...n)>2e-9}
 const o={
  zone(z){zone=z;return o},
  frame(fn,run){const old=f;f=fn;run();f=old},
  // 向かって右へ u、手前へ w の平面
  plane(x,z,dx,dz,run){const l=Math.hypot(dx,dz),a=dx/l,b=dz/l;o.frame((u,y,w)=>[x+a*u-b*w,y,z+b*u+a*w],run)},
  tri(a,b,c,k,s=0,t,ns){
   const p=[a,b,c].map(v=>f(...v)),n=ns||[0,1,2].map(()=>unit(cross(minus(p[1],p[0]),minus(p[2],p[0])))),j=pos.length/3
   p.forEach((v,i)=>{pos.push(...v);nor.push(...n[i]);uv.push(...(t?t[i]:[0,0]));rgb.push(k>>16,k>>8&255,k&255);kind.push(s,zone)})
   if(real(p[0],p[1],p[2]))idx.push(j,j+1,j+2)
  },
  quad(a,b,c,d,k,s=0,r,ns){
   const p=[a,b,c,d].map(v=>f(...v)),e=ns?null:unit(cross(minus(p[2],p[0]),minus(p[3],p[1]))),j=pos.length/3
   p.forEach((v,i)=>{pos.push(...v);nor.push(...(ns?ns[i]:e));rgb.push(k>>16,k>>8&255,k&255);kind.push(s,zone);uv.push(...(r?[r[i===1||i===2?2:0],r[i>1?3:1]]:[0,0]))})
   if(real(p[0],p[1],p[2]))idx.push(j,j+1,j+2)
   if(real(p[0],p[2],p[3]))idx.push(j,j+2,j+3)
  },
  face(u0,u1,y0,y1,w,k,s=0,r,n=1){
   for(let i=0;i<n;i++){
    const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n
    const t=r&&[r[0]+(r[2]-r[0])*i/n,r[1],r[0]+(r[2]-r[0])*(i+1)/n,r[3]]
    o.quad([a,y0,w],[b,y0,w],[b,y1,w],[a,y1,w],k,s,t)
   }
  },
  box(u0,u1,y0,y1,w0,w1,k,s=0,skip=''){
   if(!skip.includes('f'))o.face(u0,u1,y0,y1,w1,k,s)
   if(!skip.includes('b'))o.quad([u1,y0,w0],[u0,y0,w0],[u0,y1,w0],[u1,y1,w0],k,s)
   if(!skip.includes('l'))o.quad([u0,y0,w0],[u0,y0,w1],[u0,y1,w1],[u0,y1,w0],k,s)
   if(!skip.includes('r'))o.quad([u1,y0,w1],[u1,y0,w0],[u1,y1,w0],[u1,y1,w1],k,s)
   if(!skip.includes('t'))o.quad([u0,y1,w1],[u1,y1,w1],[u1,y1,w0],[u0,y1,w0],k,s)
   if(!skip.includes('d'))o.quad([u0,y0,w0],[u1,y0,w0],[u1,y0,w1],[u0,y0,w1],k,s)
  },
  rod(a,b,r,k,s=METAL,n=4){
   const d=unit(minus(b,a)),p=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),t=cross(d,p),ring=[]
   for(let i=0;i<=n;i++){const c=2*pi*(i+.5)/n;ring.push(p.map((v,j)=>v*Math.cos(c)+t[j]*Math.sin(c)))}
   for(let i=0;i<n;i++){
    const g=(q,m)=>q.map((v,j)=>v+m[j]*r)
    o.quad(g(a,ring[i]),g(a,ring[i+1]),g(b,ring[i+1]),g(b,ring[i]),k,s)
   }
  },
  can(a,b,r,k,s=METAL,n=10,lens){
   o.rod(a,b,r,k,s,n)
   const d=unit(minus(b,a)),p=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),t=cross(d,p)
   for(const [c,col,st]of [[a,k,s],[b,lens||k,lens?LIGHT:s]])for(let i=0;i<n;i++){
    const at=j=>{const h=2*pi*(j+.5)/n;return c.map((v,m)=>v+r*(p[m]*Math.cos(h)+t[m]*Math.sin(h)))}
    o.tri(c,at(i),at(i+1),col,st)
   }
  },
  polygon(points,y,k,s){
   const v=points.map(p=>new T.Vector2(...p))
   for(const t of T.ShapeUtils.triangulateShape(v,[]))o.tri(...t.map(i=>[points[i][0],y,points[i][1]]),k,s)
  },
  // 折れ線をならして、実線・破線・点線の貼り物にする。
  trail(points,width,k,mode='solid',put=(a,b)=>[a,b,.004]){
   const curve=new T.SplineCurve(points.map(p=>new T.Vector2(...p))),L=curve.getLength()
   const at=d=>{const t=Math.min(1,Math.max(0,d/L)),p=curve.getPointAt(t),g=curve.getTangentAt(t);return [p.x,p.y,-g.y,g.x]}
   const strip=(a,b,n)=>{
    for(let i=0;i<n;i++){
     const p=at(a+(b-a)*i/n),q=at(a+(b-a)*(i+1)/n),h=width/2
     o.quad(put(p[0]-p[2]*h,p[1]-p[3]*h),put(q[0]-q[2]*h,q[1]-q[3]*h),put(q[0]+q[2]*h,q[1]+q[3]*h),put(p[0]+p[2]*h,p[1]+p[3]*h),k)
    }
   }
   if(mode==='solid')strip(0,L,Math.max(2,Math.ceil(L/.12)))
   else if(mode==='dash')for(let d=0;d<L-.03;d+=width*4.6)strip(d,Math.min(L,d+width*2.9),1)
   else for(let d=width;d<L;d+=width*1.95){
    const [x,y]=at(d),r=width*.52
    for(let i=0;i<8;i++)o.tri(put(x,y),put(x+r*Math.cos(i*pi/4),y+r*Math.sin(i*pi/4)),put(x+r*Math.cos((i+1)*pi/4),y+r*Math.sin((i+1)*pi/4)),k)
   }
  },
  mesh(material,name,extra){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
   g.setAttribute('kindA',new T.Float32BufferAttribute(kind,2))
   if(extra)g.setAttribute('castA',new T.Float32BufferAttribute(extra,2))
   g.setIndex(idx);g.computeBoundingSphere()
   const m=new T.Mesh(g,material)
   m.name='P31 '+name;m.userData.group=60
   m.matrixAutoUpdate=false
   return m
  }
 }
 return o
}
const base=new T.Matrix4().set(C,0,S,X0, 0,1,0,0, -S,0,C,Z0, 0,0,0,1)
const flagAt=(s,y,w)=>{
 if(s<=flagRun){const l=Math.hypot(1,flagTilt),z=back+s/l;return [flagX(z)-w/l,y,z-flagTilt*w/l]}
 const a=(s-flagRun)/bend+flagTilt
 return [bendX+(bend-w)*Math.cos(a),y,bendZ+(bend-w)*Math.sin(a)]
}
const flagEnd=flagRun+bend*(pi/2-flagTilt)
const roofY=z=>6.86+.0325*(z+26.77)
function shell(b){
 // 床。入口側と肖像の部屋は黒い艶、投稿の部屋とショップは白。
 b.zone(1).polygon([[left,-1.0],[12.98,-1.0],[12.98,-2.58],[15.72,-2.58],[15.72,-5.2],[15.21,-5.2],[13.92,back],[left,back]],F,0x24252a,GLOSS)
 b.zone(3).polygon([[15.98,-2.58],[18.83,-2.58],[18.83,-4.85],[21.84,-4.85],[21.84,back],[13.92,back],[15.21,-5.2],[16.02,-5.2]],F,0xb9b9bd,PALE)
 b.polygon([[15.62,-4.79],[16.02,-4.79],[16.02,-5.2],[15.62,-5.2]],F,0xb9b9bd,PALE)
 b.zone(4).polygon([[18.83,-1.05],[21.84,-1.05],[21.84,-4.85],[18.83,-4.85]],F,0xc9c9cb,PALE)
 b.zone(2).polygon([[left,back],[right,back],[right,rear],[left,rear]],F,0x1b1b1f,MAT)
 // 外周。隣の館と共有する大屋根の下を、黒い下地壁で区切る。
 const top=7.9,sides=[[1,left,-1.02,back,1],[2,left,back,rear,1],[4,right,-1.02,-4.85,-1],[3,right,-4.85,back,-1],[2,right,back,rear,-1]]
 for(const [zone,x,z0,z1]of sides)b.zone(zone).quad([x,0,z0],[x,0,z1],[x,top,z1],[x,top,z0],zone===1?0x4a4a4c:black)
 b.zone(2).quad([left,0,rear],[right,0,rear],[right,top,rear],[left,top,rear],black)
 // 正面側は2つの開口の上と左右だけ。
 b.zone(1).quad([left,0,-1.02],[12.96,0,-1.02],[12.96,top,-1.02],[left,top,-1.02],black)
 b.zone(1).quad([12.96,3.47,-2.7],[15.84,3.47,-2.7],[15.84,top,-2.7],[12.96,top,-2.7],black)
 b.zone(3).quad([15.84,3.96,-2.7],[18.83,3.96,-2.7],[18.83,top,-2.7],[15.84,top,-2.7],black)
 b.zone(4).quad([18.83,0,-1.02],[21.84,0,-1.02],[21.84,top,-1.02],[18.83,top,-1.02],black)
 b.zone(1).quad([12.962,0,-1.0],[12.962,0,-2.72],[12.962,top,-2.72],[12.962,top,-1.0],black)
 b.zone(4).quad([18.832,0,-1.0],[18.832,0,-4.80],[18.832,top,-4.80],[18.832,top,-1.0],black)
 // 入口と出口の間の壁。投稿の部屋から見た出口まわりの黒壁。
 b.zone(1).box(15.66,16.02,0,4,-4.79,-2.62,black,MAT,'rd')
 b.zone(3).box(15.05,16.09,0,4.3,-4.93,-4.79,black)
 b.box(16.02,18.86,3.14,4.3,-4.93,-4.79,black)
 b.box(18.775,19.12,0,4.3,-4.93,-4.79,black)
 // 導入の白壁。既存の左開口の奥壁を小口と裏まで延ばす。
 b.zone(1).box(12.96,13.036,F,3.435,-4.86,-4.7,wall,MAT,'d')
 b.box(13.036,15.75,F,3.435,-4.86,-4.757,0xb9b6b5,MAT,'fd')
 b.box(12.96,15.7,F,.075,-4.7,-4.69,0x77787c,MAT,'bd')
 // シアター前の黒壁。両開きの扉と、右奥の退場口を抜く。
 const h=5.7
 for(const [z0,z1,w,out]of [[1,left,door.l,0],[1,door.r,13.9,0],[3,13.9,exit.l,0],[3,exit.r,right,0]])
  {b.zone(z0).face(z1,w,0,h,back,z0===1?0x3b3b3e:0x1f2023);b.zone(2).face(z1,w,0,h,back-.1,black)}
 b.zone(1).face(door.l,door.r,door.h,h,back,0x3b3b3e);b.zone(2).face(door.l,door.r,door.h,h,back-.1,black)
 b.zone(3).face(exit.l,exit.r,exit.h,h,back,0x1f2023);b.zone(2).face(exit.l,exit.r,exit.h,h,back-.1,black)
 for(const [d,z]of [[door,1],[exit,3]]){
  b.zone(z).box(d.l,d.l+.035,0,d.h,back-.1,back+.012,0x2c2d30,METAL,'d');b.box(d.r-.035,d.r,0,d.h,back-.1,back+.012,0x2c2d30,METAL,'d')
  b.box(d.l,d.r,d.h-.035,d.h,back-.1,back+.012,0x2c2d30,METAL)
 }
 // 肖像壁。左面が映像の下地、右面が投稿のスクリーン。
 b.zone(1).plane(castX(back),back,tilt,1,()=>{
  b.face(0,wallLength,F+.03,3.55,0,0x595c66,CASTWALL,[0,.4548,1,1],1)
  b.face(0,wallLength,0,F+.03,.002,0x101114)
 })
 const L=wallLength/norm,ex=castX(back+L),ez=back+L,px=postX(back+L)
 b.zone(3).quad([px,0,ez],[ex,0,ez],[ex,3.55,ez],[px,3.55,ez],black)
 b.quad([castX(back),3.55,back],[ex,3.55,ez],[px,3.55,ez],[postX(back),3.55,back],black)
 b.plane(px,ez,-tilt,-1,()=>{
  b.face(0,wallLength,.07,3.52,.004,0xffffff,11,[0,0,1,1])
  b.face(0,wallLength,0,.07,.003,0x2a2a2f);b.face(0,wallLength,3.52,3.55,.003,0x9d9ca4)
 })
 // 旗のケースを抜いた活動紹介の壁。
 b.frame(flagAt,()=>{
  const n=18,a=2.35,c=3.83,y0=.93,y1=2.3
  const part=(s,t,p,q,m)=>b.face(s,t,p,q,0,wall,MAT,null,m)
  part(0,a,F,3,3);part(a,c,F,y0,2);part(a,c,y1,3,2);part(c,flagRun,F,3,4);part(flagRun,flagEnd,F,3,n)
  b.face(0,flagRun,F,.085,.006,0xd3d2d3,MAT,null,4);b.face(flagRun,flagEnd,F,.085,.006,0xd3d2d3,MAT,null,n)
  for(let i=0;i<24;i++){const s=flagEnd*i/24,t=flagEnd*(i+1)/24;b.quad([s,3,0],[t,3,0],[t,3,-.13],[s,3,-.13],0xc7c5c6)}
  b.quad([flagEnd,F,0],[flagEnd,F,-.13],[flagEnd,3,-.13],[flagEnd,3,0],0xd9d6d6)
  b.face(flagRun,flagEnd,F,3,-.13,black,MAT,null,n)
 })
 // ショップと活動紹介壁の間、壁裏の見え掛かり。
 b.zone(4).quad([20.0,0,-5.2],[right,0,-5.2],[right,3,-5.2],[20.0,3,-5.2],black)
 // 既存の一枚屋根の内側。折板の下面だけを張る。
 b.zone(5).quad([left,roofY(-1),-1],[right,roofY(-1),-1],[right,roofY(rear),rear],[left,roofY(rear),rear],0xd6d5d0,DECK)
}
function curtain(b,zone,a,c,h,k=0x24252a,waves=.17,amp=.045){
 const L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.ceil(L/waves*5),dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,v=[]
 for(let i=0;i<=n;i++){const s=L*i/n,w=amp*Math.sin(s/waves*2*pi);v.push([a[0]+dx*s-dz*w,a[1]+dz*s+dx*w,s])}
 const nor=v.map((_,i)=>{const p=v[Math.max(0,i-1)],q=v[Math.min(n,i+1)];return unit([-(q[1]-p[1]),0,q[0]-p[0]])})
 b.zone(zone)
 for(let i=0;i<n;i++)b.quad([v[i][0],F+.01,v[i][1]],[v[i+1][0],F+.01,v[i+1][1]],[v[i+1][0],h,v[i+1][1]],[v[i][0],h,v[i][1]],k,CLOTH,null,[nor[i],nor[i+1],nor[i+1],nor[i]])
}
function entry(b){
 curtain(b,1,[left+.02,-2.82],[12.95,-2.82],3.38,0x2b2c33,.21,.05)
 // シアターの壁文字と赤い三本の線。扉の柱を基準に、来場写真から実寸へ直した。
 b.zone(1).frame((x,y,w)=>[x,y,back+w],()=>{
  b.face(10.80,11.63,2.345,2.545,.004,0x3b3b3e,PRINT,art(ART.cross));b.face(10.66,11.77,2.125,2.325,.004,0x3b3b3e,PRINT,art(ART.theater))
  b.trail([[10.33,2.15],[10.58,2.47],[11.04,2.95],[11.76,3.48],[12.53,3.84],[13.02,4.07],[13.5,4.56],[13.86,5.2]],.034,red)
  b.trail([[10.0,2.8],[10.37,2.58],[10.82,2.42]],.021,red);b.trail([[11.70,2.21],[11.84,2.15],[11.92,2.05]],.019,red)
  for(const y of [.36,1.10,1.84])b.box(door.r-.018,door.r+.018,y-.05,y+.05,.012,.024,0xb4b5b8,METAL)
 })
 b.face(left,13.8,F,.06,back+.006,0x9b9ca0,METAL)
}
// 幕。[左端,右端,下端,上端,手前層か]。公式写真の壁四隅から正面図へ直した14枚。
export const scrims=[
 [.12,1.40,1.96,3.38,0],[1.26,2.84,1.76,3.32,1],[2.45,3.94,1.74,3.30,0],[3.52,5.11,1.76,3.30,1],[4.84,6.20,2.04,3.39,0],[5.98,7.60,1.60,3.20,1],[7.14,8.83,1.88,3.46,0],
 [.02,1.23,.63,2.04,0],[1.21,2.55,.54,1.86,1],[2.35,3.76,.31,1.73,0],[3.54,4.96,.40,1.75,1],[4.88,6.18,.66,2.03,0],[6.20,7.56,.50,1.60,1],[7.37,8.84,.38,1.87,0]]
function veils(b,solidBuild){
 const extra=[],order=scrims.map((v,i)=>[...v,i]).sort((p,q)=>p[4]-q[4])
 const put=(u0,u1,y0,y1,w,r,hem,shift)=>{
  b.face(u0,u1,y0,y1,w,0xffffff,hem,r)
  for(const [u,y]of [[u0,y0],[u1,y0],[u1,y1],[u0,y1]])extra.push((u+shift)/wallLength,.4548+.5452*Math.min(1,Math.max(0,y/3.55)))
 }
 b.zone(1).plane(castX(back),back,tilt,1,()=>{
  for(const [u0,u1,y0,y1,layer,i]of order){
   const w=layer?.23:.11,r=art(CAST.portrait(i),1504),dv=(r[3]-r[1])/(y1-y0),shift=layer?.012:.005
   put(u0,u1,y0+.045,y1-.035,w,[r[0],r[1]+.045*dv,r[2],r[3]-.035*dv],0,shift)
   put(u0,u1,y0,y0+.045,w,[r[0],r[1],r[2],r[1]+.045*dv],1,shift);put(u0,u1,y1-.035,y1,w,[r[0],r[3]-.035*dv,r[2],r[3]],1,shift)
  }
 })
 solidBuild.zone(1).plane(castX(back),back,tilt,1,()=>{
  for(const [u0,u1,y0,y1,layer]of scrims){
   const w=layer?.23:.11,far=layer?.055:.03
   // 投影の光が幕の左下へ落とす影。
   solidBuild.face(u0-far,u1-far,y0-far*1.1,y1-far,layer?.005:.0065,0x4a4c55,MAT)
   solidBuild.rod([u0+.004,y0+.008,w-.014],[u1-.004,y0+.008,w-.014],.009,0x55565d,METAL,6)
   solidBuild.rod([u0+.004,y1-.01,w-.012],[u1-.004,y1-.01,w-.012],.009,0xc9cad2,METAL,6)
   for(const u of [u0+.14,u1-.14])solidBuild.rod([u,y1,w-.012],[u,3.93,w-.012],.0016,0x3a3b40)
  }
 })
 return extra
}
function overhead(b,mobile){
 b.zone(5)
 const R=(a,c,r,k,n=4)=>b.rod(a,c,r,k,METAL,n),clear=v=>Math.hypot(v[0]-dome.x,v[1]-dome.y,v[2]-dome.z)>dome.r+.34
 const beam=(a,c,r,k)=>{
  if(a[2]>back)return R(a,c,r,k)
  const at=t=>a.map((v,i)=>v+(c[i]-v)*t)
  let from=0
  for(let i=1;i<=24;i++){const open=clear(at(i/24))&&clear(at((i-1)/24));if(!open||i===24){if((open?i:i-1)>from)R(at(from/24),at((open?i:i-1)/24),r,k);from=i}}
 }
 // 白い鉄骨：大梁の弦材・束・筋かい。屋根勾配に沿わせる。
 for(let z=-3.4;z>-26;z-=3.75){
  const y=roofY(z)
  beam([left,y-.13,z],[right,y-.13,z],.052,0xcfcdc7);beam([left,y-.86,z],[right,y-.86,z],.044,0xcfcdc7)
  const n=mobile?6:10,w=(right-left)/n
  for(let i=0;i<n;i++)beam([left+w*i,y-(i%2?.13:.86),z],[left+w*(i+1),y-(i%2?.86:.13),z],.024,0xc4c2bd)
 }
 for(let x=11;x<21.6;x+=1.72)R([x,roofY(-1.2)-.06,-1.2],[x,roofY(-26)-.06,-26],.03,0xc9c7c1)
 if(!mobile)for(let z=-3.4;z>-13;z-=3.75)for(const x of [11.4,14.2,17.0,19.6]){
  const y=roofY(z)
  R([x,y-.8,z],[x+1.3,y-.16,z-3.7],.0065,0xd8d6d0);R([x+1.3,y-.8,z],[x,y-.16,z-3.7],.0065,0xd8d6d0)
 }
 // 肖像壁に沿う二本の黒い角パイプ、部屋を渡る横材、壁上端からの束。
 b.plane(castX(back),back,tilt,1,()=>{
  for(const [w,y]of [[.10,3.95],[.33,3.95],[.62,4.06]])b.box(.1,wallLength-.1,y-.03,y+.03,w-.03,w+.03,pipe,METAL)
  for(const u of [.35,3.2,6.1,8.7])b.box(u-.03,u+.03,3.55,3.94,-.18,-.12,pipe,METAL)
 })
 for(const z of [-12.72,-9.9,-7.1]){
  b.box(left,castX(z),4.02,4.09,z-.035,z+.035,pipe,METAL)
  b.box(castX(z)+.1,right,4.50,4.57,z-.035,z+.035,pipe,METAL)
  for(const x of [10.4,12.9,16.6,19.4])R([x,4.06,z],[x,roofY(z)-.8,z],.012,0x24252a)
 }
 // 投稿の部屋の配灯レールと、写真に写る空調吹出し・投影機・風管。
 for(const x of [18.95,16.9])b.box(x-.02,x+.02,4.42,4.46,-13.7,-5.2,pipe,METAL)
 b.zone(3)
 for(const z of [-7.05,-5.05]){
  b.box(19.65,21.1,4.76,5.24,z-.45,z+.45,0xf2f0ec,MAT);b.box(19.7,21.05,4.70,4.76,z-.4,z+.4,0xdcdad5,MAT)
  for(const x of [19.93,20.375,20.82]){b.can([x,5.0,z-.43],[x,5.0,z-.475],.13,0x55554f,METAL,12);b.can([x,5.0,z-.47],[x,5.0,z-.481],.10,0x0c0c0d,MAT,12)}
 }
 b.zone(5)
 for(const [x,z]of [[17.15,-11.4],[17.75,-7.4]]){
  b.box(x-.23,x+.23,4.62,4.82,z-.3,z+.3,0x141518,METAL);b.box(x-.03,x+.03,4.82,5.8,z-.03,z+.03,pipe,METAL)
  b.can([x-.22,4.71,z+.05],[x-.28,4.70,z+.05],.05,0x101114,METAL,10,0xdfe2ff)
 }
 R([17.9,5.45,-5.2],[17.9,5.62,-13.9],.17,0x8a8a88,mobile?8:14);R([16.8,5.2,-5.2],[20.9,5.2,-5.2],.05,0x6a6a68,8)
 for(const u of [18.15,18.3])R([u,5.1,-4.9],[u,5.25,-13.6],.024,0xbdb7a2,6)
 // スポット。照射先は LAMPS と同じ点を向く。
 for(const zone of [1,3,4])for(const [x,y,z,a,c,d]of LAMPS[zone]){
  const v=unit([a-x,c-y,d-z]),e=[x+v[0]*.15,y+v[1]*.15,z+v[2]*.15]
  b.can([x,y,z],e,.034,0x16171a,METAL,8,lamp);R([x,y+.02,z],[x,y+.16,z],.01,0x16171a)
 }
}
function theater(b,mobile){
 // 天球。前方へ約10度傾けた半球。内側だけに静止画、外側は黒い面。
 const {x,y,z,r,a}=dome,s=Math.sin(a),c=Math.cos(a),A=[1,0,0],B=[0,-s,-c],N=[0,c,-s]
 const at=(t,p,R=r)=>[x,y,z].map((o,i)=>o+R*(Math.cos(p)*(Math.cos(t)*A[i]+Math.sin(t)*B[i])+Math.sin(p)*N[i]))
 const nn=(t,p)=>unit(minus([x,y,z],at(t,p)))
 b.zone(2)
 const m=mobile?36:56,h=mobile?9:14
 for(let i=0;i<m;i++)for(let j=0;j<h;j++){
  const t=2*pi*i/m,u=2*pi*(i+1)/m,p=pi/2*j/h,q=pi/2*(j+1)/h
  b.quad(at(t,p),at(u,p),at(u,q),at(t,q),0x05060a,SKY,null,[nn(t,p),nn(u,p),nn(u,q),nn(t,q)])
 }
 // 裾の三角トラス。
 const k=0x2a2b30,n=mobile?36:60
 const ring=(t,i)=>{const R=r+[.05,.31,.18][i],o=at(t,0,R),d=[-.03,-.03,-.27][i];return o.map((v,q)=>v+N[q]*d)}
 for(let i=0;i<n;i++){
  const t=2*pi*i/n,u=2*pi*(i+1)/n
  for(let j=0;j<3;j++){b.rod(ring(t,j),ring(u,j),.024,k);b.rod(ring(t,j),ring(i%2?t:u,(j+1)%3),.011,k)}
 }
 // 支柱と投影機。柱の本数は公式の内観図、灯体は客席後方から写る二灯に合わせた。
 for(const t of [.04,1.02,2.12,3.10,-.72,-2.42]){
  const p=at(t,0,r+.18),h2=p[1]-.3
  for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]])b.rod([p[0]+i*.13,F,p[2]+j*.13],[p[0]+i*.13,h2,p[2]+j*.13],.022,k)
  for(let v=F+.12,q=0;v<h2-.3;v+=.3,q++)for(const j of [-1,1]){
   const f=q%2?1:-1
   b.rod([p[0]-f*.13,v,p[2]+j*.13],[p[0]+f*.13,v+.3,p[2]+j*.13],.009,k);b.rod([p[0]+j*.13,v,p[2]-f*.13],[p[0]+j*.13,v+.3,p[2]+f*.13],.009,k)
  }
  b.box(p[0]-.24,p[0]+.24,F,F+.02,p[2]-.24,p[2]+.24,0x222327,METAL)
  if(t>0){
   const d=unit([x-p[0],0,z-p[2]]),e=[p[0]+d[0]*.36,h2-.24,p[2]+d[2]*.36]
   b.box(e[0]-.21,e[0]+.21,e[1]-.08,e[1]+.08,e[2]-.17,e[2]+.17,0x111215,METAL)
   b.can([e[0]+d[0]*.19,e[1],e[2]+d[2]*.19],[e[0]+d[0]*.25,e[1]+.015,e[2]+d[2]*.25],.042,0x0e0f12,METAL,10,t<1||t>3?0xe9efff:0)
  }
 }
 // 黒幕の周壁。
 curtain(b,2,[left+.09,back-.3],[left+.09,rear+.1],4.4,0x1d1d21,.26,.05);curtain(b,2,[right-.09,back-.3],[right-.09,rear+.1],4.4,0x1d1d21,.26,.05)
 curtain(b,2,[left+.1,rear+.1],[right-.1,rear+.1],4.4,0x1d1d21,.26,.05)
 // 包み込む背の客席。橇形の細い脚。
 for(const [u,v,turn]of seats){
  const co=Math.cos(turn),si=Math.sin(turn),g=(p,q,w)=>[u+p*co+w*si,q,v-p*si+w*co]
  b.frame((p,q,w)=>g(p,q,w),()=>{
   const M=mobile?8:12,shellAt=(i,t)=>{
    const e=(-128+256*i/M)*pi/180,lift=.10+.36*Math.pow(Math.cos(e/2),1.7),R=.255+.115*t
    return [Math.sin(e)*R*1.03,.40+lift*t-.03*(1-t),Math.cos(e)*R]
   }
   for(let i=0;i<M;i++){
    for(const [t,w]of [[0,.5],[.5,1]])b.quad(shellAt(i,t),shellAt(i+1,t),shellAt(i+1,w),shellAt(i,w),0x45434a,CLOTH)
    b.tri([0,.385,-.02],shellAt(i,0),shellAt(i+1,0),0x3c3b41,CLOTH)
   }
   b.tri([0,.385,-.02],shellAt(0,0),[-.19,.385,-.30],0x3c3b41,CLOTH);b.tri([0,.385,-.02],[.19,.385,-.30],shellAt(M,0),0x3c3b41,CLOTH);b.tri([0,.385,-.02],[-.19,.385,-.30],[.19,.385,-.30],0x3c3b41,CLOTH)
   for(const e of [-1,1]){
    b.rod([e*.24,F+.012,-.27],[e*.24,F+.012,.27],.0085,0x2a2a2e);b.rod([e*.24,F+.012,-.27],[e*.17,.37,-.16],.0085,0x2a2a2e);b.rod([e*.24,F+.012,.27],[e*.17,.38,.15],.0085,0x2a2a2e)
   }
  })
 }
}
function flag(b,glass){
 const a=2.35,c=3.83,y0=.93,y1=2.3,d=-.24,cloth=0x6f756c
 b.zone(3).frame(flagAt,()=>{
  b.face(a,c,y0,y1,d,cloth,CLOTH)
  b.quad([a,y0,d],[a,y0,0],[a,y1,0],[a,y1,d],0x878b80,CLOTH);b.quad([c,y0,0],[c,y0,d],[c,y1,d],[c,y1,0],0x878b80,CLOTH)
  b.quad([a,y1,0],[c,y1,0],[c,y1,d],[a,y1,d],0x595d55,CLOTH);b.quad([a,y0,d],[c,y0,d],[c,y0,0],[a,y0,0],0x7b7f76,CLOTH)
  // 解説の傾いた台。
  b.quad([a+.03,y0+.03,-.03],[c-.03,y0+.03,-.03],[c-.03,y0+.13,d+.03],[a+.03,y0+.13,d+.03],0x6f726a,PRINT,art(ART.caption))
  for(const [u,v,p,q]of [[a-.035,a,y0-.035,y1+.035],[c,c+.035,y0-.035,y1+.035],[a,c,y0-.035,y0],[a,c,y1,y1+.035]])b.box(u,v,p,q,-.01,.018,0xe4e4e6,MAT)
  for(const u of [3.0,3.16])b.can([u,y1-.004,-.15],[u,y1-.014,-.15],.017,0xe8e6de,METAL,10,lamp)
  // 旗。上の写真の輪郭を追い、右の裂けた縁は一本ずつ細い布にする。
  const n=1.48/745,X=p=>a+(p-172)*n,Y=q=>y1-(q-100)*(1.37/692),wave=(p,q)=>d+.028+.012*Math.sin(p*.021+q*.008)+.007*Math.sin(q*.03)
  const rows=[[200,277,585],[214,275,590],[245,274,583],[290,273,592],[304,273,640],[330,273,650],[362,273,612],[380,273,668],[400,272,676],[436,272,660],[452,272,644],[486,272,622],[520,271,634],[560,270,632],[584,268,626],[598,274,612]]
  // 布の起伏に沿う法線。面ごとの明暗の縞を作らない。
  const drape=(p,q)=>{const at=(u,v)=>flagAt(X(u),Y(v),wave(u,v)),o=at(p,q);return unit(cross(minus(at(p+3,q),o),minus(at(p,q-3),o)))}
  const edge=q=>{let i=0;while(i<rows.length-2&&rows[i+1][0]<q)i++;const [s,l,r]=rows[i],[t,m,o]=rows[i+1],f=(q-s)/(t-s);return [l+(m-l)*f,r+(o-r)*f]}
  const isRed=(p,q)=>(p>=528&&p<=597&&q>=290&&q<=515)||(p>=450&&p<=682&&q>=366&&q<=435)
  const ys=[200,214,245,268,290,304,330,348,366,380,400,418,435,452,486,515,535,560,584,598]
  for(let j=1;j<ys.length;j++){
   const q0=ys[j-1],q1=ys[j],mid=(q0+q1)/2,[l0,r0]=edge(q0),[l1,r1]=edge(q1)
   const cuts=[...new Set([l0,320,370,410,450,490,528,562,597,625,r0])].filter(p=>p>=l0&&p<=r0).sort((s,t)=>s-t)
   for(let i=1;i<cuts.length;i++){
    const u=cuts[i-1],v=cuts[i],at=(p,q)=>{
     const k=p===l0?(q===q1?l1:l0):p===r0?(q===q1?r1:r0):Math.min(p,q===q1?r1:r0)
     return [k,q]
    }
    const c4=[at(u,q1),at(v,q1),at(v,q0),at(u,q0)]
    b.quad(...c4.map(([p,q])=>[X(p),Y(q),wave(p,q)]),isRed((u+v)/2,mid)?0xb72a3a:0xe2d9c3,CLOTH,null,c4.map(([p,q])=>drape(p,q)))
   }
  }
  for(let i=0;i<46;i++){
   const q=206+i*8.5,[,r]=edge(q),L=10+24*Math.abs(Math.sin(i*2.7)*Math.cos(i*1.1)),dy=9*Math.sin(i*4.1)
   b.rod([X(r-4),Y(q),wave(r,q)],[X(r+L),Y(q+dy),wave(r,q)+.004],.0014,isRed(r,q)?0xb23342:0xd5cbb4,CLOTH,3)
  }
  for(const [p,q,u,v]of [[282,200,244,166],[272,592,232,626]])b.rod([X(p),Y(q),d+.03],[X(u),Y(v),d+.022],.006,0xc0b69d,CLOTH,6)
  // 前面ガラスの白文字が背面に落とす影は、文字と同じ版を暗くして置く（位置は写真の正面視）。
  glass.zone(3).frame(flagAt,()=>{
   glass.face(a,c,y0,y1,.002,0xffffff,0)
   glass.face(X(793),X(881),Y(560),Y(190),.0035,0xffffff,1,art(ART.quote));glass.face(X(690),X(896),Y(607),Y(576),.0035,0xffffff,1,art(ART.power))
  })
 })
}
function activity(b){
 b.zone(3).frame(flagAt,()=>{
  const w=.0035,T0=wall
  b.face(4.45,5.71,2.31,2.66,w,T0,PRINT,art(ART.title),2);b.face(5.78,7.03,2.44,2.648,w,T0,PRINT,art(ART.titleEn),2)
  const us=[4.45,5.34,6.20,7.02]
  for(let i=0;i<8;i++){const u=us[i%4],y=i<4?1.31:.42;b.face(u,u+.83,y,y+.80,w,T0,PRINT,art(ART.block(i)),i%4===3?6:3)}
  b.face(8.32,8.80,.95,1.78,w,T0,PRINT,art(ART.list),6)
  // 壁の赤い線。来場写真を壁面の寸法へ直した通過点。
  const on=(u,y)=>[u,y,.0022]
  b.trail([[.05,1.70],[.8,1.77],[1.6,1.85],[2.31,1.93]],.030,red,'solid',on)
  b.trail([[3.87,2.09],[4.13,2.07],[4.62,2.0],[5.11,1.81],[5.45,1.64],[6.04,1.38],[6.4,1.21],[7.1,.91],[7.4,.84],[8.4,.68],[flagEnd,.62]],.034,red,'solid',on)
  b.trail([[5.05,2.98],[4.46,2.42],[3.87,1.70]],.026,red,'solid',on);b.trail([[3.15,.90],[2.83,.42],[2.55,.03]],.026,red,'solid',on)
  b.trail([[8.2,1.9],[7.68,1.51],[7.4,1.28],[7.29,.94],[7.15,.53],[7.2,.04]],.021,red,'solid',on)
  b.trail([[8.2,2.05],[8.6,2.32],[9.05,2.55],[flagEnd,2.68]],.021,red,'solid',on);b.trail([[8.75,.05],[8.86,.5],[9.0,.74]],.026,red,'solid',on)
  b.trail([[.35,.21],[1.2,.29],[1.92,.40],[2.28,.46],[2.52,.50],[2.81,.52],[3.16,.53],[3.6,.47],[4.16,.35],[4.74,.18],[5.1,.04]],.036,red,'dot',on)
  b.trail([[4.01,2.99],[4.52,2.89],[5.2,2.81],[6.09,2.84],[7.05,2.98]],.017,red,'dash',on);b.trail([[8.55,2.98],[8.8,2.6],[9.0,2.1]],.022,red,'dash',on)
  b.trail([[9.17,.86],[9.2,.45],[9.18,.04]],.022,red,'dash',on)
 })
 // 曲面の端の縦型サイネージ。
 const p=flagAt(8.80,0,0),q=flagAt(9.46,0,0)
 b.plane(p[0],p[2],q[0]-p[0],q[2]-p[2],()=>{b.box(-.02,.68,.87,2.05,.02,.085,0x0c0d11,METAL);b.face(-.01,.67,.88,2.04,.087,0xffffff,SCREEN,art(ART.tv))})
 // 床の線。写真の床面への逆投影点。
 const ground=(x,z)=>[x,F+.0015,z],R=(v,w,m)=>b.trail(v,w,red,m,ground)
 R([[21.52,-11.66],[21.22,-11.88],[20.85,-12.02],[20.31,-12.2],[19.62,-12.37],[18.6,-12.5],[17.4,-13.1],[16.7,-14.1]],.034)
 R([[20.42,-14.1],[20.39,-12.71],[20.31,-12.2],[20.16,-11.78],[19.99,-11.0],[19.44,-10.0],[18.08,-8.93],[16.33,-8.28],[15.06,-7.95]],.026)
 R([[19.45,-5.5],[19.68,-6.59],[20.0,-7.63],[20.0,-8.84],[19.75,-9.48],[19.22,-10.2],[18.46,-10.51],[17.37,-10.51],[16.18,-10.35],[14.8,-10.13]],.028,'dash')
 R([[21.05,-9.3],[20.56,-9.27],[19.29,-8.65],[18.12,-7.89],[17.2,-6.6]],.014,'dash')
 R([[17.0,-9.6],[16.94,-10.2],[16.91,-10.82],[16.9,-11.42],[16.8,-11.95],[16.2,-13.2],[15.4,-14.1]],.026)
}
function terminals(b){
 b.zone(3)
 for(const [x,z]of posts){
  const w=.185,body=0xe0ded8
  // 天板は投稿面側が高い。支柱は板状で、来場者側の面に赤い線が降りる。
  b.box(x-.10,x+.05,F,.93,z-.15,z+.15,body,METAL,'td')
  const lo=[x+.06,.925],hi=[x-.27,1.035],t=.035
  b.quad([lo[0],lo[1],z+w],[lo[0],lo[1],z-w],[hi[0],hi[1],z-w],[hi[0],hi[1],z+w],0xe6e4de,METAL)
  b.quad([lo[0],lo[1]-t,z-w],[lo[0],lo[1]-t,z+w],[hi[0],hi[1]-t,z+w],[hi[0],hi[1]-t,z-w],0xb5b3ad,METAL)
  b.quad([lo[0],lo[1]-t,z+w],[lo[0],lo[1]-t,z-w],[lo[0],lo[1],z-w],[lo[0],lo[1],z+w],body,METAL)
  b.quad([hi[0],hi[1]-t,z-w],[hi[0],hi[1]-t,z+w],[hi[0],hi[1],z+w],[hi[0],hi[1],z-w],body,METAL)
  for(const s of [-1,1])b.quad([lo[0],lo[1]-t,z+s*w],[hi[0],hi[1]-t,z+s*w],[hi[0],hi[1],z+s*w],[lo[0],lo[1],z+s*w],body,METAL)
  const on=(k,s,h=.002)=>{const f=k/.33;return [lo[0]+(hi[0]-lo[0])*f,lo[1]+(hi[1]-lo[1])*f+h,z-s]}
  b.quad(on(.035,-.146),on(.035,.146),on(.255,.146),on(.255,-.146),0x0d0d10,METAL)
  b.quad(on(.042,-.139,.003),on(.042,.139,.003),on(.248,.139,.003),on(.248,-.139,.003),0xffffff,SCREEN,art(ART.tablet))
  b.quad(on(0,-.013),on(0,.013),on(.034,.013),on(.034,-.013),red)
  b.quad([x+.0512,F,z+.013],[x+.0512,F,z-.013],[x+.0512,.90,z-.013],[x+.0512,.90,z+.013],red)
  b.rod(on(.283,-.09,.012),on(.29,.08,.012),.005,0xf4f4f2,METAL,6);b.rod(on(.29,.08,.012),on(.275,.16,.006),.0022,0xeeeeec,METAL,4)
  // 感染対策用具の白い籠。網目は桟として組む。
  const cx=x-.02,cz=z+.36,W=.17,D=.13,H=.21
  b.box(cx-W,cx+W,F,F+.012,cz-D,cz+D,0xe6e6e4)
  for(const s of [-1,1]){
   for(let i=0;i<=6;i++){const y=F+.015+H*i/6,g=.86+.14*i/6;b.rod([cx-W*g,y,cz+s*D*g],[cx+W*g,y,cz+s*D*g],.004,0xeeeeec,MAT);b.rod([cx+s*W*g,y,cz-D*g],[cx+s*W*g,y,cz+D*g],.004,0xeeeeec,MAT)}
   for(let i=-3;i<=3;i++){b.rod([cx+W*.86*i/3,F,cz+s*D*.86],[cx+W*i/3,F+H,cz+s*D],.004,0xeeeeec,MAT);if(Math.abs(i)<3)b.rod([cx+s*W*.86,F,cz+D*.86*i/3],[cx+s*W,F+H,cz+D*i/3],.004,0xeeeeec,MAT)}
  }
 }
 // 出口上の誘導灯。
 b.box(16.32,16.72,3.36,3.56,-4.96,-4.93,0xdfe6e0,METAL)
 b.quad([16.72,3.36,-4.962],[16.32,3.36,-4.962],[16.32,3.56,-4.962],[16.72,3.56,-4.962],0xffffff,SCREEN,art(ART.exit))
}
function shop(b,mobile){
 b.zone(4)
 const row=.335,foot=.07,top=2.75,depth=.35
 const line=(v,m,w)=>[v,m,w]
 // 一つの棚壁。cols 列の格子、棚段として抜く範囲 open=[列0,列1,段0,段1]。箱の前面に赤い線を渡す。
 function rack(x,z,dx,dz,cols,pitch,open,lines,letters){
  b.plane(x,z,dx,dz,()=>{
   const W=cols*pitch,t=.018,front=depth
   const free=(i,j)=>open&&i>=open[0]&&i<open[1]&&j>=open[2]&&j<open[3]
   b.face(0,W,0,top,.012,0x504e4b,TERRAZZO);b.box(0,W,0,foot,.012,front-.02,board,TERRAZZO,'bd')
   for(let i=0;i<=cols;i++){
    const u=i*pitch
    if(open&&i>open[0]&&i<open[1]){b.box(u-t,u+t,foot,foot+open[2]*row,.012,front,board,TERRAZZO,'bd');b.box(u-t,u+t,foot+open[3]*row,top,.012,front,board,TERRAZZO,'bd')}
    else b.box(u-t,u+t,0,top,.012,front,board,TERRAZZO,'bd')
   }
   for(let j=0;j<=8;j++){
    const y=foot+j*row
    if(open&&j>open[2]&&j<open[3]){if(open[0]>0)b.box(0,open[0]*pitch,y-t,y+t,.012,front,board,TERRAZZO,'b');if(open[1]<cols)b.box(open[1]*pitch,W,y-t,y+t,.012,front,board,TERRAZZO,'b')}
    else b.box(0,W,y-t,y+t,.012,front,board,TERRAZZO,'b')
   }
   for(let i=0;i<cols;i++)for(let j=0;j<8;j++){
    if(free(i,j))continue
    const u=(i+.5)*pitch,y=foot+(j+.5)*row,w=pitch/2-t-.006,h=row/2-t-.006,f=front-.03
    b.face(u-w,u+w,y-h,y+h,f,box0)
    // 樹脂の取っ手。長円の座と奥まった指掛け。
    const r=.021,yy=y+h-.042
    for(const [ww,hh,k,e]of [[.062,r,0xf6f6f4,.004],[.046,.0095,0x8d8d92,.0055]]){
     const m=mobile?4:8,pts=[]
     for(let q=0;q<=m;q++){const c=-pi/2+pi*q/m;pts.push([u+ww-hh+hh*Math.cos(c),yy+hh*Math.sin(c)])}
     for(let q=0;q<=m;q++){const c=pi/2+pi*q/m;pts.push([u-ww+hh+hh*Math.cos(c),yy+hh*Math.sin(c)])}
     for(let q=1;q<pts.length-1;q++)b.tri([...pts[0],f+e],[...pts[q],f+e],[...pts[q+1],f+e],k)
    }
   }
   const on=(u,y)=>[u,y,front-.0275]
   for(const [v,m,w]of lines)b.trail(v,w,red,m,on)
   // 線は箱の面だけに載る。枠の前へは出さない。
   letters?.forEach((i,k)=>{const u=(i+.5)*pitch,y=foot+5.5*row;b.face(u-.078,u+.078,y-.125,y+.058,front-.027,box0,PRINT,art(ART.shop(k)))})
  })
 }
 // 物販の長い棚（奥→玄関側へ8列）、SHOP の面、背面の棚。
 rack(21.78,-4.85,0,1,8,.425,[0,6,2,5],[
  line([[.05,2.28],[.8,2.36],[1.35,2.42],[2.1,2.33],[2.9,2.05],[3.38,1.78]],'solid',.026),line([[1.2,2.72],[1.75,2.3],[2.2,1.86]],'solid',.018),line([[2.6,1.62],[3.0,1.42],[3.38,1.32]],'dash',.019),line([[.28,.70],[.62,.55],[1.0,.42],[1.4,.32],[2.0,.22]],'dot',.026),line([[3.0,.7],[3.12,.1]],'solid',.012)])
 rack(21.42,-1.1,-1,0,6,.43,null,[
  line([[.02,1.86],[.24,1.80]],'solid',.024),line([[.42,2.72],[.95,2.35],[1.22,1.85],[1.36,1.2],[1.38,.6]],'solid',.02),line([[1.95,1.95],[2.3,1.99],[2.56,2.04]],'solid',.024),line([[.02,1.27],[.7,1.20],[1.4,1.24],[2.0,1.42],[2.56,1.66]],'dash',.024),line([[2.0,.5],[2.4,.42]],'dot',.024)],[0,1,2,3])
 rack(20.12,-5.2,1,0,3,.43,[0,3,2,6],[line([[.05,2.6],[.6,2.45],[1.28,2.3]],'solid',.024),line([[.05,.36],[.7,.46],[1.28,.62]],'solid',.02)])
 // 長い棚の中段。奥板の前に2段と商品。
 b.plane(21.78,-4.85,0,1,()=>{
  const back0=.014,W=6*.425
  b.box(.02,1.28,1.08,1.105,back0,.31,board,TERRAZZO);b.box(.02,1.28,1.40,1.425,back0,.29,board,TERRAZZO);b.box(1.28,2.06,1.23,1.255,back0,.29,board,TERRAZZO)
  const y=.76
  b.face(.20,.48,1.43,1.62,.12,0xffffff,PRINT,art(ART.koto))
  for(let i=0;i<4;i++){b.box(.64+i*.095,.72+i*.095,1.425,1.60,.08,.17,0xd8d2c2);b.box(.655+i*.095,.705+i*.095,1.45,1.57,.17,.172,0x6e6a61)}
  for(let i=0;i<5;i++)b.box(.07+i*.1,.16+i*.1,1.105,1.17,.06,.22,i%2?0xe7ded0:0xf1efe9)
  b.box(.62,1.05,1.105,1.15,.05,.24,0xc9a779);for(let i=0;i<7;i++)b.box(.64+i*.057,.68+i*.057,1.13,1.20,.07,.22,[0xf0ead9,0xe9dcd0,0xdfe3dc][i%3])
  for(let i=0;i<3;i++)b.face(1.36+i*.12,1.46+i*.12,1.26,1.40,.13+i*.01,0xffffff,PRINT,art(ART.book(i)))
  for(let i=0;i<12;i++)b.rod([1.80+.012*i,1.255,.1+.02*(i%3)],[1.79+.0135*i,1.41,.09+.03*(i%3)],.004,[0xd9c7a2,0xb23a3e,0xe9e4d9][i%3],MAT)
  for(let i=0;i<4;i++){
   const u=.12+i*.15
   b.frame((p,q,w)=>[21.78-w,q,-4.85+p],()=>{for(let j=0;j<8;j++){const c=j*pi/4,d=(j+1)*pi/4,r=.05,s=.062;b.quad([u+r*Math.cos(c),y,.2+r*Math.sin(c)],[u+r*Math.cos(d),y,.2+r*Math.sin(d)],[u+s*Math.cos(d),y+.05,.2+s*Math.sin(d)],[u+s*Math.cos(c),y+.05,.2+s*Math.sin(c)],0x1d1d1f)}
    for(let j=0;j<4;j++)b.box(u-.04+j*.02,u-.025+j*.02,y+.01,y+.095,.17,.23,[0xf3f1ec,0xe4d8cd,0xd6dde0][(i+j)%3])})
  }
  for(let i=0;i<5;i++)b.box(1.55,1.82,y+i*.02,y+.017+i*.02,.07,.29,i%2?0xf2f2f2:0xe8e8ea)
  for(let i=0;i<9;i++)b.rod([1.10+.017*i,y,.12],[1.10+.017*i,y+.15,.115],.005,[0xc84a45,0xe5e0d2,0x7a8a92][i%3],MAT)
  for(let i=0;i<5;i++){const u=.13+i*.31;b.face(u,u+.082,y,y+.056,.325,0xffffff,PRINT,art(ART.card(i+1)))}
  // 吊った白いTシャツ。前面の線画は一筆の灰線だけ。
  const cx=2.30,sy=1.60
  for(let i=0;i<5;i++){
   const w=.10+i*.026,k=i===4?0xf4f4f5:0x2a2a2d
   const v=[[-.075,0],[-.17,-.035],[-.25,-.17],[-.18,-.21],[-.15,-.15],[-.155,-.58],[.155,-.58],[.15,-.15],[.18,-.21],[.25,-.17],[.17,-.035],[.075,0],[0,-.045]]
   for(const t of T.ShapeUtils.triangulateShape(v.map(p=>new T.Vector2(...p)),[]))b.tri(...t.map(j=>[cx+v[j][0],sy+v[j][1],w]),k,CLOTH)
   b.rod([cx-.1,sy+.0,w],[cx,sy+.045,w],.004,0xb6b7ba);b.rod([cx,sy+.045,w],[cx+.1,sy,w],.004,0xb6b7ba)
  }
  b.trail([[cx-.09,sy-.22],[cx-.02,sy-.19],[cx+.05,sy-.24],[cx+.1,sy-.2]],.004,0x77777b,'solid',(p,q)=>[p,q,.206])
  b.rod([2.10,1.68,.15],[2.5,1.68,.15],.008,0x9a9b9f)
 })
 // 背面棚の商品。キャラクター商品は形と柄を確認できる資料が足りないため置かない。
 b.plane(20.12,-5.2,1,0,()=>{
  for(const y of [1.10,1.45,1.80]){b.box(.02,1.27,y-.0125,y+.0125,.014,.31,board,TERRAZZO)}
  for(let i=0;i<9;i++){b.box(.08+.125*i,.18+.125*i,1.1125,1.19,.06,.2,0xf0f0ef);b.box(.085+.125*i,.175+.125*i,1.19,1.262,.07,.19,0xe6e6e8)}
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)b.box(.08+.23*i,.27+.23*i,.76+j*.028,.785+j*.028,.06,.29,[0x7f9dc0,0xe9e6e0,0x5f7ba4][(i+j)%3])
  for(let i=0;i<4;i++)b.face(.12+.3*i,.202+.3*i,.76,.816,.325,0xffffff,PRINT,art(ART.card(i)))
 })
 // 会計台と跳ね上げの板、2台の端末。
 b.box(19.55,21.42,F,.93,-2.86,-2.36,board,TERRAZZO,'d');b.box(19.52,21.42,.93,.965,-2.88,-2.33,0x6d6a68,TERRAZZO)
 b.box(18.85,19.52,.925,.955,-2.80,-2.42,0x6d6a68,TERRAZZO)
 for(const z of [-2.75,-2.47]){b.rod([19.54,.62,z],[19.0,.915,z],.011,0x121316);b.rod([19.54,.88,z],[18.95,.915,z],.009,0x121316)}
 for(const u of [20.05,20.95]){
  b.box(u-.09,u+.09,.965,.985,-2.66,-2.48,0x16171a,METAL);b.box(u-.012,u+.012,.98,1.08,-2.59,-2.565,0x16171a,METAL)
  b.quad([u-.14,1.06,-2.66],[u+.14,1.06,-2.66],[u+.14,1.23,-2.53],[u-.14,1.23,-2.53],0x0c0d10,METAL)
  b.quad([u+.14,1.06,-2.645],[u-.14,1.06,-2.645],[u-.14,1.23,-2.515],[u+.14,1.23,-2.515],0x26282d,METAL)
  b.box(u-.27,u-.17,.965,1.03,-2.72,-2.55,0x1b1c1f,METAL);b.box(u+.18,u+.27,.965,.995,-2.74,-2.58,0xdadada,METAL)
 }
}
function leaves(material){
 return [-1,1].map(side=>{
  const b=builder(),w=(door.r-door.l)/2-.038
  b.zone(1).box(side<0?0:-w,side<0?w:0,F+.012,door.h-.037,-.045,0,0x3f3f42)
  const u=side<0?w-.07:-w+.07
  b.rod([u,.92,.045],[u,1.22,.045],.012,0xa4a5a8,METAL,6);for(const y of [.94,1.2])b.rod([u,y,0],[u,y,.045],.008,0xa4a5a8,METAL,4)
  const m=b.mesh(material,'シアターの扉'+(side<0?'　左':'　右'))
  m.userData.side=side
  return m
 })
}
// 退場口の黒い幕。右端を原点に作り、近づくと右へ寄せる（幕の形式は推定）。
function drape(material){
 const b=builder()
 curtain(b,3,[exit.l-exit.r-.2,0],[0,0],exit.h+.08,0x2b2b30,.2,.045)
 return b.mesh(material,'退場口の幕')
}
// 通れる範囲。壁・什器から体の半幅ぶんを離す。屋外格子が塞ぐ2つの開口だけは庇の下まで受け持つ。
const gap=.23
export function room(x,z){
 const span=(a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d
 if(z>-2.72)return span(13.44,15.31,-2.72,.25)||span(16.50,18.36,-2.72,.25)
 // 入口から左へ折れる通路と、導入壁の左端を回り込む肖像の部屋。
 if(span(13.30,15.27,-2.98,-2.7))return true
 if(span(10.22,15.27,-4.46,-2.98)&&!(x<13.2&&z>-3.1))return true
 if(z>back+gap&&z<=-4.46&&x>=10.22&&x<=castX(z)-.27-gap)return !(x>12.73&&z>-5.09)&&!(z<-13.37&&(x>12.0-.12||x<10.45+.12)&&(x<10.45+.12||x<12.25+.1))
 if(span(door.l+.21,door.r-.21,back-.36,back+gap+.02))return true
 // シアター。客席と支柱の外を回る。
 if(z<back-.32&&z>rear+.42&&x>left+.36&&x<right-.36){
  if(x>12.55&&x<19.26&&z<-17.2&&z>-22.75)return false
  for(const [px,pz]of domePosts)if(Math.abs(x-px)<.24+gap*.8&&Math.abs(z-pz)<.24+gap*.8)return false
  return true
 }
 if(span(exit.l+.23,exit.r-.62,back-.36,back+gap+.12))return true
 // 投稿と活動紹介の部屋。
 if(z>back+gap&&z<-5.16){
  if(x<postX(z)+gap||x>right)return false
  if(z<=bendZ?x>flagX(z)-gap:x>bendX&&Math.hypot(x-bendX,z-bendZ)>bend-gap)return false
  if(z>bendZ&&x>19.72&&z>-5.62)return false
  for(const [u,v]of posts)if(x>u-.27-.17&&x<u+.06+.17&&z>v-.185-.17&&z<v+.50+.17)return false
  return true
 }
 // 黒壁の二つの抜け。右が出口、左がショップ。
 if(span(16.34,18.52,-5.17,-2.7))return true
 if(span(19.33,19.72,-5.3,-4.55))return true
 return span(19.07,21.18,-4.62,-3.1)
}
const domePosts=[.04,1.02,2.12,3.10,-.72,-2.42].map(t=>{const r=dome.r+.18;return [dome.x+r*Math.cos(t),dome.z-Math.cos(dome.a)*r*Math.sin(t)]})
export function floor(X,Z,eye){
 const dx=X-X0,dz=Z-Z0
 if(dx*dx+dz*dz>1200||eye>3)return
 const [x,z]=local(X,Z)
 if(x<9.9||x>21.92||z<-26.42||z>.25)return
 if(z>-.93)return room(x,z)?.012:undefined
 return room(x,z)?(z>-2.6?.012+.012*Math.min(1,(-.93-z)/1.5):F):false
}
// 館内を開いたあと不要になる、外から覗くためだけの仮の面。既存の外装には手を入れない。
const stand=['右開口の床と反射','右開口から見える支柱と籠']
const temporary=[[12.997,1.7295,-3.7055],[14.3734,3.455,-3.7155],[14.3734,.012,-3.7255],[18.44,1.97,-14.265],[18.44,3.94,-9.504],[15.469,1.97,-9.504],[21.411,1.97,-9.504],[15.97,1.972,-4.789],[20.0725,1.972,-4.789]]
function reopen(facade){
 const undo=[],zero=new T.Matrix4().makeScale(0,0,0),m=new T.Matrix4(),p=new T.Vector3()
 for(const c of facade.children){
  if(stand.includes(c.name)&&c.visible){c.visible=false;undo.push(()=>{c.visible=true})}
  if(c.name!=='外装'||!c.isInstancedMesh||!c.instanceMatrix.array)continue
  const found=[]
  for(let i=0;i<c.count;i++){
   c.getMatrixAt(i,m);p.setFromMatrixPosition(m)
   if(temporary.some(([x,y,z])=>Math.abs(p.x-x)<.004&&Math.abs(p.y-y)<.004&&Math.abs(p.z-z)<.004))found.push([i,m.clone()])
  }
  for(const [i]of found)c.setMatrixAt(i,zero)
  c.instanceMatrix.needsUpdate=true
  undo.push(()=>{for(const [i,k]of found)c.setMatrixAt(i,k);c.instanceMatrix.needsUpdate=true})
  undo.count=found.length
 }
 return undo
}
export function installHall({meshes,light,mobile}){
 const art2=prints(mobile),shared={...light.uniforms,boardMap:{value:art2.board},castMap:{value:art2.cast},postMap:{value:art2.post}}
 const material=(vertexShader,fragmentShader,glass)=>new T.ShaderMaterial({uniforms:shared,vertexShader,fragmentShader,side:T.DoubleSide,vertexColors:true,...(glass?{transparent:true,depthWrite:false,forceSinglePass:true}:{})})
 const paint=material(shade2,solid)
 const body=builder(),detail=builder(),cloth=builder(),pane=builder()
 shell(body);entry(detail);const castUV=veils(cloth,detail);overhead(detail,mobile);theater(detail,mobile);flag(detail,pane);activity(detail);terminals(detail);shop(detail,mobile)
 const parts=[body.mesh(paint,'館内の床・壁・屋根裏'),detail.mesh(paint,'館内の展示と什器'),...leaves(paint),drape(paint)]
 const veilMesh=cloth.mesh(material(veilVertex,veil,true),'肖像の紗幕',castUV),glassMesh=pane.mesh(material(shade2,paneGlass,true),'旗のケースのガラス')
 veilMesh.renderOrder=2;glassMesh.renderOrder=3
 parts.push(veilMesh,glassMesh)
 for(const m of parts){m.matrix.copy(base);m.matrixWorldNeedsUpdate=true;meshes.push(m)}
 const doors=parts.filter(m=>m.userData.side),veiled=parts.find(m=>m.name.endsWith('退場口の幕')),fine=[parts[1],veilMesh,glassMesh]
 let undo=null,angle=-1
 const swing=new T.Matrix4()
 function pose(a){
  if(Math.abs(a-angle)<.0004)return
  angle=a
  for(const m of doors){
   const s=m.userData.side,c=Math.cos(a),n=Math.sin(a)*s
   // 肖像の部屋側へ開く。蝶番は両脇の枠。
   swing.set(c,0,n,s<0?door.l+.037:door.r-.037, 0,1,0,0, -n,0,c,back+.01, 0,0,0,1)
   m.matrix.multiplyMatrices(base,swing);m.matrixWorldNeedsUpdate=true
  }
 }
 let drawn=-1
 function draw(t){
  if(Math.abs(t-drawn)<.0004)return
  drawn=t
  swing.set(1-.72*t,0,0,exit.r+.1, 0,1,0,0, 0,0,1,back+.11, 0,0,0,1)
  veiled.matrix.multiplyMatrices(base,swing);veiled.matrixWorldNeedsUpdate=true
 }
 pose(0);draw(0)
 return {
  floor,
  update(camera){
   if(!undo){
    const facade=parts[0].parent?.getObjectByName('国際赤十字・赤新月運動館　外装')
    if(facade)undo=reopen(facade)
   }
   const [x,z]=local(camera.position.x,camera.position.z)
   const near=Math.hypot(x-15.9,Math.max(0,z+2.6,-26.3-z))<46&&camera.position.y<28
   for(const m of fine)m.visible=near
   const opening=u=>{const t=Math.min(1,Math.max(0,(4.3-Math.hypot(x-u,z-back))/1.6));return t*t*(3-2*t)}
   pose(1.62*opening((door.l+door.r)/2));draw(opening((exit.l+exit.r)/2))
  },
  dispose(){
   undo?.forEach(f=>f());undo=null
   for(const t of Object.values(art2))t.dispose()
  }
 }
}
