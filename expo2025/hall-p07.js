// P07 空飛ぶクルマステーションの館内。再現時期は2025年8月1日以降（丸紅の展示は実物大のVX4客室）。
// 建物番号19は4館の共用棟。この館の範囲（正面左端から12.4〜24.3m、奥行26m）だけに部材と床を足し、既存の面は変えない。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {ORIGIN,AXIS,M,builder,skydrive,flank,HULL_AT,world,local} from './hall-p07-craft.js'
import {SIZE,MURAL,PRINT,muralArt,printArt} from './hall-p07-prints.js'
import {firstPrint} from './panel-print.js'
// 高さは世界座標。扉の沓摺り0.076mが既存、台と段は写真の段数からの推定。
export const LEVEL={floor:.076,stage:.676,landing:1.276,cabin:.126}
const L0=12.42,R0=24.28,FRONT=-2.2,BACK=-25.9,TOP=7.16
const DOORS=[[16.7078,2.3978],[19.3323,2.3947]],HEAD=2.995
const SCREEN={l:16.2,r:23.2,back:-17.5,front:-25.5,top:4.776}
const JAL={l:14.62,r:23.95,v:-15.6,b:.42,t:5.24}
const vertex=`
attribute vec3 tone;
attribute float part;
varying vec3 P,N,C;
varying vec2 U;
varying float K;
void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 P=w.xyz;N=mat3(modelMatrix)*normal;C=tone;U=uv;K=part;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const shared=`
varying vec3 P,N,C;
varying vec2 U;
varying float K;
uniform float captureFloor;
vec3 site(vec3 p){
 vec2 d=p.xz-vec2(${ORIGIN[0]},${ORIGIN[1]});
 return vec3(dot(d,vec2(${AXIS[1]},${-AXIS[0]})),p.y,dot(d,vec2(${AXIS[0]},${AXIS[1]})));
}
vec3 turn(vec3 n){return vec3(dot(n.xz,vec2(${AXIS[1]},${-AXIS[0]})),n.y,dot(n.xz,vec2(${AXIS[0]},${AXIS[1]})));}
// 機体の色分け。q は（機首方向, 台からの高さ）。0白 1黒 2ガラス 3開口
float zone(vec2 q,float side){
 float pillar=mix(1.5,.84,sat((q.y-.7)/1.3));
 float sill=.7+.02*sin(q.x*3.);
 if(q.x>-.4&&q.x<pillar&&q.y>sill&&q.y<1.99){
  vec2 e=vec2(min(q.x+.4,pillar-q.x),min(q.y-sill,1.99-q.y));
  float r=.13;float corner=length(max(vec2(r)-e,0.));
  if(corner>r)return 0.;
  if(min(e.x,e.y)<.035||corner>r-.035)return 1.;
  if(side>0.)return 3.;
  return (abs(q.x-.34)<.045||q.y<1.0||e.x<.09||e.y<.07)?0.:2.;
 }
 if(q.x>=pillar){
  float roof=2.03-.17*pow(sat((q.x-.8)/2.1),1.6)*4.;
  if(q.y>max(roof,1.62)&&q.x<1.35)return 0.;
  if(q.y>1.0&&q.y<1.24&&q.x>1.98)return 1.;
  if(q.y<.6+.05*sin(q.x))return q.x>1.7?1.:0.;
  if(q.x<pillar+.12&&q.y>.62)return 0.;
  if(q.x<pillar+.145||abs(q.y-.62)<.025)return 1.;
  if(q.y<1.0&&q.x<1.92+.35*(q.y-.6))return 0.;
  return 2.;
 }
 float back=sat((-.42-q.x)/1.3);
 if(q.x<-.42&&q.x>-1.72&&q.y<2.03&&q.y>1.2+.83*pow(back,1.7)){
  if(q.x<-.5&&q.x>-1.12&&q.y>1.34+.35*pow(sat((-.6-q.x)/.5),2.)&&q.y<1.93)return 2.;
  return 1.;
 }
 float under=mix(.44,1.5,pow(sat((-1.2-q.x)/1.8),1.15));
 if(q.x<-1.05&&q.y<under)return 1.;
 return 0.;
}
`
const solid=air+shared+`
uniform sampler2D mural,prints;
float grain(vec2 p){return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453);}
float noise2d(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.,1.)),f.x),f.y);
}
float cloudy(vec2 p){
 float s=0.,a=.5;
 for(int i=0;i<5;i++){s+=a*noise2d(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}
 return s;
}
float puff(float x,float y,float w,float h){return exp(-x*x/(w*w)-y*y/(h*h));}
// シアターの4面。中央の目の高さから見た一続きの空と海を、正面・左右・床に投影する静止の場面。
vec3 flight(vec3 L){
 vec3 r=normalize(L-vec3(19.7,1.85,-21.3));
 float flat2=max(.02,length(r.xz)),e=r.y/flat2,a=atan(r.x,-r.z);
 vec3 c;
 if(e>0.){
  c=mix(vec3(.52,.82,.97),vec3(.08,.47,.89),smoothstep(0.,.8,e));
  vec2 q=vec2(a*2.9+1.7,e*3.7);
  float bank=puff(a+.28,e-.52,.62,.27)+.62*puff(a-1.22,e-.72,.36,.2)+.5*puff(a+1.75,e-.4,.42,.13);
  float d=smoothstep(.50,.62,cloudy(q*1.7)*.66+bank*.44);
  float lift=cloudy(q*1.6+vec2(.12,.34));
  c=mix(c,mix(vec3(.72,.81,.92),vec3(1.02,1.01,1.),smoothstep(.3,.62,lift)),d*.95);
  c=mix(c,vec3(.77,.89,.97),.55*exp(-e*13.));
  c+=.05*smoothstep(.55,.8,cloudy(vec2(a*1.1,e*7.)));
 }else{
  float k=-e;
  c=mix(vec3(.34,.68,.92),vec3(.03,.30,.70),smoothstep(0.,.42,k));
  c=mix(c,vec3(.02,.20,.55),smoothstep(.4,2.6,k));
  vec2 w=r.xz/max(.04,-r.y);
  c+=vec3(.05,.08,.10)*(cloudy(w*vec2(1.3,4.2))-.5)*smoothstep(.02,.4,k);
 }
 return c;
}
float lampsAt(vec3 L,vec3 n,vec3 V,float shine,out float glint){
 float s=0.;glint=0.;
 for(int i=0;i<9;i++){
  vec3 q=i<3?vec3(14.8+3.4*float(i),6.05,-4.1):i<6?vec3(14.8+3.4*float(i-3),6.05,-8.7):vec3(14.8+3.4*float(i-6),6.05,-13.1);
  vec3 d=q-L;float z=dot(d,d);d*=inversesqrt(z);
  s+=max(0.,dot(n,d))*5.6/(6.+z);
  if(shine>0.)glint+=pow(max(0.,dot(reflect(-V,n),d)),shine);
 }
 return s;
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 L=site(P),V=turn(normalize(cameraPosition-P)),n=normalize(turn(N));
 if(dot(n,V)<0.)n=-n;
 int k=int(K+.5);
 float day=1.-max(night,after),dist=distance(P,cameraPosition),glint=0.;
 bool rear=L.z<-15.78,theatre=L.z<-17.42,outside=L.z>-2.12;
 float shine=k==1?70.:k==2?38.:k==11?70.:0.;
 vec3 lit;
 if(theatre)lit=vec3(.20,.33,.50)*(.62+.3*n.y)+vec3(.10,.17,.25)*max(0.,-n.z);
 else if(rear)lit=vec3(.50,.49,.47)*(.72+.28*n.y)*(k==5?1.75:1.);
 else if(outside)lit=mix(vec3(.50,.42,.34),vec3(.80,.84,.90),day)*(.70+.22*n.y+.18*max(0.,n.z));
 else{
  float s=lampsAt(L,n,V,shine,glint);
  lit=vec3(1.,.985,.955)*(s+.33+.07*n.y);
  // 開いた扉から入る外光。床と扉寄りの面だけを明るくする。
  for(int i=0;i<2;i++){vec3 d=vec3(17.9+2.62*float(i),1.6,-2.1)-L;float z=dot(d,d);lit+=vec3(.95,1.,1.08)*(day*.95+.10)*max(0.,dot(n,d*inversesqrt(z))+.12)/(1.+z*.42);}
  // 客室展示の中は天井の間接灯だけ。
  if(L.x>22.5&&L.z<-10.86&&L.z>-15.1&&L.y<2.36)lit=vec3(1.02,.99,.94)*(.62+.26*n.y+.10*max(0.,-n.x))+vec3(.16,.21,.27)*max(0.,n.x)*(1.-smoothstep(22.6,24.2,L.x));
 }
 vec3 c=C;
 vec3 R=reflect(-V,n);
 // 左の壁画と奥の映像壁の映り込み
 vec3 glow=theatre||rear||outside?vec3(0.):(vec3(.16,.27,.66)*smoothstep(.15,.85,-R.x)+vec3(.16,.27,.34)*smoothstep(.35,.95,-R.z))*(1.-smoothstep(.05,.6,abs(R.y)));
 float rim=pow(1.-sat(dot(n,V)),4.);
 float room=theatre?.30:.05+.42*smoothstep(.35,.95,R.y)*(.55+.45*smoothstep(-.2,.6,sin(R.x*17./max(.2,R.y))))+.10*smoothstep(.15,.0,abs(R.y-.04));
 if(k==3)c=C;
 else if(k==4)c=texture2D(mural,U).rgb*(lit*.92+.10);
 else if(k==5||k==6){
  vec4 t=texture2D(prints,U);if(t.a<.4)discard;
  c=k==5?t.rgb*(lit*.96+.08):t.rgb*1.04;
 }
 else if(k==7){c=texture2D(mural,U).rgb*1.04;}
 else if(k==8){
  float g=noise2d(L.xz*1.3)*.5+noise2d(L.xz*5.1)*.3+noise2d(L.xz*41.)*.2*(1.-smoothstep(4.,14.,dist));
  c=C*(.90+.20*(g-.25))*lit;
  // 3m間隔の床の目地
  vec2 j=abs(fract(L.xz/vec2(3.,3.))-.5)*3.;float w=max(fwidth(L.x),fwidth(L.z));
  c*=1.-.28*(1.-smoothstep(.004,.004+w,1.5-max(j.x,j.y)));
  c+=.10*rim*room;
 }
 else if(k==9)c=C*lit*(.86+.28*noise2d(L.xz*96.)*(1.-smoothstep(2.,9.,dist)));
 else if(k==10){
  // 折板の山谷。ひだの向きは正面と平行。
  float w=fwidth(L.x*3.1),t=fract(L.x*3.1),r=smoothstep(.0,.12,t)*(1.-smoothstep(.44,.56,t));
  r=mix(r,.5,smoothstep(.25,.8,w));
  c=C*(.55+.62*r)*(lit*.62+.14);
 }
 else if(k==11){
  float z=zone(U,C.r-.5);
  if(z>1.5)discard;
  vec3 paint=z<.5?vec3(.90,.91,.93):vec3(.045,.05,.075);
  if(!gl_FrontFacing&&U.x>-2.)paint=vec3(.80,.755,.67)*.8;
  c=paint*(lit*.80+.24)+(z<.5?.20:.34)*room*(.35+rim)+glint*(z<.5?.38:.30)+glow*(.12+.5*rim);
 }
 else if(k==12)c=flight(L)*(L.y<.2?.80:1.02);
 else{
  c=C*lit;
  if(k==1)c+=.18*room*(.4+rim)+glint*.34+glow*(.10+.5*rim);
  if(k==2)c=C*(lit*.42+room*1.25+.05)+.22*rim*room+glint*.42+glow*.62;
 }
 gl_FragColor=vec4(haze(c,P),1.);
}`
const pane=air+shared+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 V=turn(normalize(cameraPosition-P)),n=normalize(turn(N));if(dot(n,V)<0.)n=-n;
 if(K>10.5){float z=zone(U,C.r-.5);if(z<1.5||z>2.5)discard;}
 vec3 R=reflect(-V,n);float f=pow(1.-sat(dot(n,V)),4.);
 float lamp=smoothstep(.90,.985,R.y)*.35+.16*smoothstep(.25,.95,R.y)*smoothstep(-.1,.7,sin(R.x*13.));
 vec3 c=mix(vec3(.055,.065,.095),vec3(.72,.79,.90),.16+lamp+.4*f);
 gl_FragColor=vec4(haze(c,P),.17+.42*f+.36*lamp);
}`
// 版の作画は最初に描かれる直前まで待つ。初期取得と起動時間は増えない。
function plate(material,name,make){
 const tex=new T.CanvasTexture(null);tex.flipY=false;tex.anisotropy=4
 material.uniforms[name]={value:tex};firstPrint(material,tex,make);return tex
}
const flat=0x17181b,black=0x202125,grey=0x3a3c42,steel=0x85888e,chrome=0xb9bdc4
function shell(B){
 const {quad,box,tube,sheet}=B
 const wall=(a,b,lo,hi,k=flat)=>quad(M.matte,k,[a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],hi,b[1]],[a[0],hi,a[1]])
 // 床。既存の基礎より上、沓摺りと同じ高さ。シアターの床は映像面。
 const F=LEVEL.floor,ground=0x94938e
 quad(M.floor,ground,[L0,F,FRONT],[R0,F,FRONT],[R0,F,-17.42],[L0,F,-17.42])
 for(const [s,w]of DOORS)quad(M.floor,ground,[s,F+.003,-2.02],[s+w,F+.003,-2.02],[s+w,F+.003,FRONT],[s,F+.003,FRONT])
 // 両隣との間仕切り、奥、扉まわりの内壁
 wall([L0,FRONT],[L0,BACK],F,TOP);wall([R0,BACK],[R0,FRONT],F,TOP);wall([L0,BACK],[R0,BACK],F,TOP)
 const [a,b]=DOORS;for(const [x,y]of [[L0,a[0]],[a[0]+a[1],b[0]],[b[0]+b[1],R0]])wall([y,FRONT],[x,FRONT],F,HEAD);wall([R0,FRONT],[L0,FRONT],HEAD,TOP)
 for(const [s,w]of DOORS){
  for(const x of [s,s+w])wall([x,FRONT],[x,-2.02],F,HEAD,grey);quad(M.matte,grey,[s,HEAD,FRONT],[s+w,HEAD,FRONT],[s+w,HEAD,-2.02],[s,HEAD,-2.02])
  // 外へ90度に開いた両開き戸。閉鎖時の戸と同じ幅。蝶番、落し込み引手、自閉装置。
  for(const e of [-1,1]){
   const x=e<0?s+.112:s+w-.112
   box(M.matte,0x565a62,x,1.53,-1.46,.066,2.86,1.12);box(M.metal,0x666c78,x-e*.036,.17,-1.46,.004,.09,1.1)
   for(const h of [.29,1.42,2.7])tube(M.metal,0x858d96,[x-e*.03,h-.06,-2.03],[x-e*.03,h+.06,-2.03],.014,.014,6)
   box(M.metal,0x737e88,x-e*.038,1.11,-.99,.008,.212,.108);box(M.matte,0x1b1d22,x-e*.043,1.11,-.99,.004,.18,.082)
   box(M.metal,0x494c53,x-e*.06,2.82,-1.86,.06,.075,.26);tube(M.metal,0x494c53,[x-e*.06,2.86,-1.8],[x-e*.32,2.9,-2.08],.012,.012,6)
  }
 }
 // 天井。折板の屋根裏、主梁、母屋、筋違い、左壁沿いの角ダクト。
 quad(M.deck,[.60,.62,.60],[L0,TOP,FRONT],[R0,TOP,FRONT],[R0,TOP,BACK],[L0,TOP,BACK])
 for(const x of [15.6,19.19,22.8]){box(M.matte,0x2a2c31,x,6.92,-14.05,.012,.42,23.6,0,0,'FB');for(const y of [6.71,7.13])box(M.matte,0x33353b,x,y,-14.05,.2,.014,23.6,0,0,'FB')}
 for(let i=0;i<19;i++)box(M.matte,0x3b3d43,(L0+R0)/2,7.08,-2.9-i*1.25,R0-L0,.1,.055,0,0,'RL')
 for(let i=0;i<3;i++){const v=-2.6-i*4.4;for(const [p,q]of [[15.6,19.19],[19.19,22.8]])for(const [m,o]of [[p,q],[q,p]])tube(M.metal,0x6c6f75,[m,6.8,v],[o,6.8,v-4.4],.011,.011,5,false)}
 box(M.matte,0x303237,13.42,6.18,-9.1,.86,.62,13.4);for(let i=0;i<7;i++)box(M.metal,0x4b4d53,13.42,6.18,-3-i*2.03,.89,.65,.035);for(const v of [-5,-9.4,-13.6])box(M.matte,0x17181b,13.87,6.1,v,.02,.26,.46)
 // 天吊りの空調機、投光器、配線
 for(const [u,v]of [[20.55,-6.1],[17.2,-3.4],[21.3,-11.7],[16.9,-12.5]]){box(M.matte,0xc9ccce,u,6.33,v,.95,.1,.95);box(M.matte,0x9b9fa3,u,6.276,v,.5,.012,.5);for(const [s,t]of [[-.33,0],[.33,0],[0,-.33],[0,.33]])box(M.matte,0x4d5054,u+s,6.274,v+t,s?.06:.56,.012,s?.56:.06);for(const s of [-1,1])tube(M.metal,0x777a80,[u+s*.4,6.38,v],[u+s*.4,7.1,v],.008,.008,5,false)}
 for(let j=0;j<3;j++){box(M.matte,0x111214,18.2,6.43,-4.1-j*4.55,8.6,.035,.035);for(let i=0;i<3;i++){const u=14.8+3.4*i,v=-4.1-j*4.55;tube(M.matte,0x141518,[u,6.41,v],[u,6.29,v],.014,.014,6);tube(M.matte,0x17181b,[u,6.3,v],[u,6.12,v],.062,.075,12);tube(M.glow,[1.7,1.68,1.6],[u,6.121,v],[u,6.117,v],.058,.058,12)}}
}
// 左壁の SkyDrive 壁画、機体の台と乗降段、周りの表示
function stage(B,glass){
 const {quad,box,tube,sheet}=B,F=LEVEL.floor,S=LEVEL.stage
 sheet(M.mural,MURAL.sky,SIZE,[1,1,1],[L0+.02,.7,-2.95],[L0+.02,.7,-14.35],[L0+.02,5.4,-14.35],[L0+.02,5.4,-2.95])
 quad(M.carpet,0x3c3b3d,[L0,S,-4.9],[21,S,-4.9],[21,S,-13],[L0,S,-13]);quad(M.matte,black,[L0,F,-4.9],[21,F,-4.9],[21,S,-4.9],[L0,S,-4.9]);quad(M.matte,black,[21,F,-4.9],[21,F,-13],[21,S,-13],[21,S,-4.9]);quad(M.matte,black,[21,F,-13],[L0,F,-13],[L0,S,-13],[21,S,-13])
 for(let i=0;i<13;i++)box(M.matte,i%2?0x1a1a1b:0xe0a81c,18.68+i*.17,S+.012,-4.915,.17,.034,.05)
 const step=(u,v,w,d,lo,hi)=>{box(M.matte,0x1d1e21,u,(lo+hi)/2-.008,v,w,hi-lo-.016,d,0,0,'T');box(M.carpet,0x39393b,u,hi-.008,v,w,.016,d)}
 step(17.9,-4.76,1.2,.28,F,.476);step(17.9,-4.48,1.2,.28,F,.276)
 // 台の奥の段は左壁の方へ下りる
 step(17.4,-13.43,1,.86,F,S);step(16.75,-13.43,.3,.86,F,.476);step(16.45,-13.43,.3,.86,F,.276)
 // 乗降口の踊り場と前後の段
 step(19.5,-8.5,1.1,1.6,S,LEVEL.landing);for(const [v,h]of [[-7.56,1.076],[-7.28,.876],[-9.44,1.076],[-9.72,.876]])step(19.5,v,1.1,.28,S,h)
 for(const [v,h]of [[-7.13,.79],[-7.41,.99],[-7.69,1.19]])box(M.matte,0xd9b51c,19.72,h,v,.2,.035,.008)
 const rail=(pts,posts)=>{for(let i=1;i<pts.length;i++)tube(M.metal,0x26272b,pts[i-1],pts[i],.021,.021,8);for(const [p,y]of posts)tube(M.metal,0x26272b,p,[p[0],y,p[2]],.019,.019,8)}
 const H=.92,D=LEVEL.landing
 for(const u of [18.98,20.02])rail([[u,.876+H,-7.2],[u,D+H,-7.75],[u,D+H,-8.05]],[[[u,.876,-7.2],.876+H],[[u,D,-7.98],D+H]])
 for(const u of [18.98,20.02])rail([[u,D+H,-8.95],[u,D+H,-9.25],[u,.876+H,-9.8]],[[[u,D,-9.02],D+H],[[u,.876,-9.8],.876+H]])
 rail([[20.02,D+H,-8.05],[20.02,D+H,-8.95]],[])
 rail([[17.26,.276+H,-4.4],[17.26,S+H,-4.95],[17.26,S+H,-5.35]],[[[17.26,.276,-4.4],.276+H],[[17.26,S,-5.3],S+H]])
 rail([[17.92,S+H,-13.88],[16.92,S+H,-13.88],[16.32,.276+H,-13.88]],[[[17.88,S,-13.88],S+H],[[17.4,S,-13.88],S+H],[[16.92,S,-13.88],S+H],[[16.62,.476,-13.88],.476+H+.1],[[16.32,.276,-13.88],.276+H]]);rail([[16.3,S+H,-13.02],[13,S+H,-13.02]],[16.3,15.2,14.1,13].map(u=>[[u,S,-13.02],S+H]))
 skydrive(B,glass)
 // 左舷の社名
 {const [x,y,w,h]=PRINT.logo,n=12;for(let i=0;i<n;i++)for(let j=0;j<3;j++){const f=q=>-.62-1.62*q,g=(q,t)=>1.13+.3*t+.05*q,q0=i/n,q1=(i+1)/n,t0=j/3,t1=(j+1)/3,at=(q,t)=>[HULL_AT.u+flank(f(q),g(q,t),1,.006),HULL_AT.y+g(q,t),HULL_AT.v+f(q)],uv=(q,t)=>[(x+w*q)/SIZE,(y+h*(1-t))/SIZE];quad(M.print,[1,1,1],at(q0,t0),at(q1,t0),at(q1,t1),at(q0,t1),[uv(q0,t0),uv(q1,t0),uv(q1,t1),uv(q0,t1)])}}
 sheet(M.print,PRINT.badge,SIZE,[1,1,1],[17.9,S+1.0,-5.965],[18.1,S+1.0,-5.965],[18.1,S+1.2,-5.985],[17.9,S+1.2,-5.985])
 // 台上の問答の立て札と小型画面
 box(M.matte,0x141518,18,S+.33,-5.62,.72,.5,.022,0,-.1);sheet(M.print,PRINT.faqJ,SIZE,[1,1,1],[17.65,S+.09,-5.583],[18.35,S+.09,-5.583],[18.35,S+.571,-5.631],[17.65,S+.571,-5.631]);tube(M.matte,0xe8e8e8,[17.86,S+.02,-5.5],[18.14,S+.02,-5.5],.012,.012,6);for(const u of [17.86,18.14])tube(M.matte,0xe8e8e8,[u,S+.02,-5.5],[u,S+.1,-5.64],.012,.012,6)
 box(M.matte,0x101113,20.48,S+.42,-6.52,.94,.56,.05);sheet(M.screen,PRINT.flight,SIZE,[1,1,1],[20.03,S+.16,-6.492],[20.93,S+.16,-6.492],[20.93,S+.68,-6.492],[20.03,S+.68,-6.492]);box(M.metal,0xb5b8bd,20.48,S+.012,-6.5,.36,.024,.2);box(M.metal,0xb5b8bd,20.48,S+.08,-6.54,.05,.14,.03)
 // 台の右縁の柵と問答の板（通路に向く）
 for(const [i,v]of [-6.6,-8.6,-10.6].entries()){
  for(const [lo,hi]of [[.12,1.0]])for(const e of [-.5,.5])tube(M.metal,chrome,[21.16,lo,v+e],[21.16,hi,v+e],.016,.016,8)
  for(const h of [.2,1.0])tube(M.metal,chrome,[21.16,h,v-.5],[21.16,h,v+.5],.016,.016,8);for(const e of [-.42,.42])box(M.metal,0x8a8d93,21.17,F+.015,v+e,.3,.03,.04)
  box(M.matte,0x141518,21.19,.93,v,.018,.5,.72);sheet(M.print,i%2?PRINT.faqE:PRINT.faqJ,SIZE,[1,1,1],[21.201,.69,v+.35],[21.201,.69,v-.35],[21.201,1.17,v-.35],[21.201,1.17,v+.35])
 }
}
const posts=(B,pts,k,h=.92)=>{pts.forEach(([u,v],i)=>{B.tube(M.metal,chrome,[u,LEVEL.floor,v],[u,LEVEL.floor+.022,v],.16,.15,16);B.tube(M.metal,chrome,[u,LEVEL.floor,v],[u,h,v],.026,.026,10);B.tube(M.matte,0x17181b,[u,h-.02,v],[u,h+.05,v],.034,.03,10);if(i&&k){const [a,b]=pts[i-1];B.quad(M.matte,k,[a,h-.03,b],[u,h-.03,v],[u,h+.022,v],[a,h+.022,b])}})}
// JAL の映像壁と、その裏から入る通路
function jal(B){
 const {quad,box,tube,sheet}=B,F=LEVEL.floor,{l,r,v,b,t}=JAL,m=(l+r)/2
 box(M.matte,flat,m,(F+5.42)/2,v-.16,r-l+.16,5.42-F,.28);box(M.matte,flat,(r+.08+R0)/2,(F+TOP)/2,v-.16,R0-r-.08,TOP-F,.28)
 sheet(M.projection,MURAL.city,SIZE,[1,1,1],[l+.05,b+.05,v+.004],[r-.05,b+.05,v+.004],[r-.05,t-.05,v+.004],[l+.05,t-.05,v+.004])
 for(const [x,y,w,h]of [[m,b+.02,r-l,.045],[m,t-.02,r-l,.045],[l+.02,(b+t)/2,.045,t-b],[r-.02,(b+t)/2,.045,t-b]])quad(M.glow,[1.55,1.57,1.6],[x-w/2,y-h/2,v+.012],[x+w/2,y-h/2,v+.012],[x+w/2,y+h/2,v+.012],[x-w/2,y+h/2,v+.012])
 for(const u of [17.3,20.4]){tube(M.matte,0xf2f2f2,[u-.2,.26,v+.004],[u+.2,.26,v+.004],.012,.012,6);for(const s of [-1,1])tube(M.matte,0xf2f2f2,[u-.2,.26,v+.004],[u-.1,.26+s*.07,v+.004],.012,.012,6)}
 posts(B,[[15.7,-15.12],[17.8,-15.12],[19.9,-15.12],[21.9,-15.12]],0xb3202c);for(const u of [16.8,18.9,20.9]){quad(M.matte,0xf2f1ec,[u-.15,.69,-15.108],[u+.15,.69,-15.108],[u+.15,.9,-15.108],[u-.15,.9,-15.108])}
 // 入口側の壁。縦書きの Entrance、案内画面、三枚の掲示と手すり。
 const w=-17.3
 for(const [a,c]of [[L0,16.7],[18.1,R0]])box(M.matte,0x2b2b2f,(a+c)/2,(F+TOP)/2,w-.08,c-a,TOP-F,.16);box(M.matte,0x2b2b2f,17.4,(2.36+TOP)/2,w-.08,1.4,TOP-2.36,.16)
 const poster=(name,u,y,W,H,k=M.print,d=.022)=>{box(M.matte,k===M.screen?0x0c0d0f:0xe9e9e9,u,y,w+d/2,W+(k===M.screen?.05:0),H+(k===M.screen?.05:0),d,0,0,'B');sheet(k,PRINT[name],SIZE,[1,1,1],[u-W/2,y-H/2,w+d+.002],[u+W/2,y-H/2,w+d+.002],[u+W/2,y+H/2,w+d+.002],[u-W/2,y+H/2,w+d+.002])}
 sheet(M.print,PRINT.entrance,SIZE,[1,1,1],[12.5,2.75,w+.006],[12.94,2.75,w+.006],[12.94,4.86,w+.006],[12.5,4.86,w+.006])
 poster('paper',12.82,1.62,.21,.295,M.print,.004);poster('sora',13.78,2.62,1.22,.69,M.screen,.07);poster('archer',13.52,1.56,.55,1.16);poster('soracle',14.42,1.5,.5,.71);poster('about',15.22,1.52,.4,.565)
 tube(M.metal,0xa9adb3,[13.15,.86,w+.085],[16.35,.86,w+.085],.019,.019,10);for(let u=13.35;u<16.3;u+=.72){tube(M.metal,0xa9adb3,[u,.84,w+.085],[u,.8,w+.005],.009,.009,6);tube(M.metal,0xa9adb3,[u,.8,w],[u,.8,w+.012],.035,.035,10)}
 for(let i=0;i<5;i++)tube(M.glow,[1.5,1.42,1.25],[13.4+i*2.3,3.02,-16.5],[13.4+i*2.3,3.012,-16.5],.045,.045,10);for(let i=0;i<5;i++)tube(M.matte,0x17181b,[13.4+i*2.3,3.16,-16.5],[13.4+i*2.3,3.02,-16.5],.06,.06,12);box(M.matte,0x111214,18.35,3.18,-16.5,11.4,.04,.04)
 // 受付の机と彩色用の端末。机は映像60秒、端末は来場写真。置き場所の組合せは推定。
 box(M.matte,0x1d1e22,13.3,.79,-13.62,1.1,.04,.5);for(const a of [-.5,.5])for(const c of [-.2,.2])box(M.metal,0x2a2b30,13.3+a,.43,-13.62+c,.03,.7,.03)
 box(M.matte,0x24262a,13.32,.826,-13.62,.33,.03,.25);sheet(M.screen,PRINT.tablet,SIZE,[1,1,1],[13.185,.843,-13.535],[13.455,.843,-13.535],[13.455,.843,-13.695],[13.185,.843,-13.695])
}
// 幅7m・高さ4.7m・奥行8mの4面シアター。後ろは暗い壁、上は機材の骨組み。
function theatre(B){
 const {quad,box,tube}=B,F=LEVEL.floor+.004,{l,r,back,front,top}=SCREEN,m=(l+r)/2,k=M.flight,w=[1,1,1]
 quad(k,w,[l,F,front],[r,F,front],[r,top,front],[l,top,front]);quad(k,w,[l,F,back],[l,F,front],[l,top,front],[l,top,back]);quad(k,w,[r,F,front],[r,F,back],[r,top,back],[r,top,front]);quad(k,w,[l,F,back],[r,F,back],[r,F,front],[l,F,front])
 for(const [a,c]of [[l,16.7],[18.1,r]])quad(M.matte,flat,[c,F,back],[a,F,back],[a,TOP,back],[c,TOP,back]);quad(M.matte,flat,[18.1,2.36,back],[16.7,2.36,back],[16.7,TOP,back],[18.1,TOP,back])
 for(const x of [16.7,18.1])quad(M.matte,0x101114,[x,F,back],[x,F,-17.3],[x,2.36,-17.3],[x,2.36,back]);quad(M.matte,0x101114,[16.7,2.36,back],[18.1,2.36,back],[18.1,2.36,-17.3],[16.7,2.36,-17.3])
 quad(M.floor,0x3a3b40,[16.7,F,-17.3],[18.1,F,-17.3],[18.1,F,back],[16.7,F,back])
 // 引き分けた遮光幕
 for(const [a,s]of [[16.72,1],[18.08,-1]])for(let i=0;i<6;i++)tube(M.matte,0x0f1013,[a+s*(.02+i*.026),F,-17.42+(i%2)*.03],[a+s*(.02+i*.026),2.34,-17.42+(i%2)*.03],.024,.024,7,false)
 // 映像面の上は暗い壁
 quad(M.matte,flat,[l,top,front],[r,top,front],[r,TOP,front],[l,TOP,front]);quad(M.matte,flat,[l,top,back],[l,top,front],[l,TOP,front],[l,TOP,back]);quad(M.matte,flat,[r,top,front],[r,top,back],[r,TOP,back],[r,TOP,front])
 // 四角の骨組み。上下弦と斜材。
 const truss=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(d/.45),g=(t,y,s)=>{const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,nx=-(b[1]-a[1])/d*s,nz=(b[0]-a[0])/d*s;return [x+nx,y,z+nz]}
  for(const y of [5.02,5.34])for(const s of [-.15,.15])tube(M.metal,0x34363b,g(0,y,s),g(1,y,s),.022,.022,6,false)
  for(let i=0;i<n;i++)for(const s of [-.15,.15])tube(M.metal,0x34363b,g(i/n,i%2?5.02:5.34,s),g((i+1)/n,i%2?5.34:5.02,s),.011,.011,5,false)}
 for(const v of [-18.1,-20,-22,-24,-25.1])truss([l+.1,v],[r-.1,v]);for(const u of [l+.3,m-1.2,m+1.2,r-.3])truss([u,back-.1],[u,front+.1])
 for(const [u,v,s]of [[17.7,-19.3,0],[21.7,-19.3,0],[17.9,-22.9,1],[21.5,-22.9,1],[19.7,-20.8,2]]){box(M.matte,0x121317,u,4.86,v,.56,.24,.46);tube(M.metal,0x25262b,[u,4.84,v+(s?.23:-.23)],[u,4.8,v+(s?.36:-.36)],.075,.07,12);box(M.matte,0x1a1b1f,u,5,v,.1,.12,.5)}
 for(const [u,v]of [[18.6,-21.6],[20.8,-21.1],[19.7,-23.4]]){tube(M.matte,0x101114,[u,4.98,v],[u+.05,4.74,v+.06],.09,.08,12);tube(M.glow,u<19?[.35,.62,1.5]:[.9,1,1.25],[u+.05,4.738,v+.06],[u+.052,4.73,v+.062],.07,.07,12)}
 // 来場者が塗った機体。面から3cm浮かせた薄い形で、配色は写真に写った例。
 const fly=(o,x,y,s,body,wing,tail)=>{const g=(a,b,e=.03)=>[0,1,2].map(i=>o[i]+x[i]*a*s+y[i]*b*s+cross(x,y,i)*e),flat4=(q,...p)=>quad(M.glow,q,...p.map(([a,b,e])=>g(a,b,e))),ink=[.07,.09,.18]
  flat4(body,[-.52,-.02],[.1,-.13],[.12,.09],[-.5,.04]);flat4(body,[.1,-.13],[.42,-.05],[.36,.06],[.12,.09]);flat4(ink,[.2,-.06,.034],[.42,-.05,.034],[.34,.055,.034],[.16,.075,.034])
  flat4(tail,[-.5,-.02],[-.4,.02],[-.6,.27],[-.7,.27]);flat4(wing,[-.18,.1,.036],[.22,.15,.036],[.2,.2,.036],[-.2,.15,.036])
  for(let i=0;i<4;i++){const a=-.2+i*.15,b=.17+i*.012;flat4(body,[a,b-.02,.04],[a+.12,b-.02,.04],[a+.12,b+.025,.04],[a,b+.025,.04]);for(let j=0;j<3;j++){const t=j*tau3+.4+i,c=Math.cos(t)*.035,d=Math.sin(t)*.11;flat4(ink,[a+.12,b,.044],[a+.13+c-.008,b+d,.044],[a+.13+c+.008,b+d,.044],[a+.135,b,.044])}}}
 const red=[.92,.16,.30],white=[.93,.95,.98],blue=[.16,.33,.86],pink=[.93,.13,.47],gold=[.95,.66,.16],green=[.2,.72,.4],violet=[.48,.18,.76]
 const X=[1,0,0],Y=[0,1,0],toL=[0,0,-1],toR=[0,0,1]
 for(const [u,y,s,...k]of [[18.1,3.35,.75,red,red,red],[21.7,2.7,.42,white,blue,blue],[20.4,2.15,.26,pink,pink,gold],[17.2,2.2,.2,white,white,red]])fly([u,y,front],X,Y,s,...k)
 for(const [v,y,s,...k]of [[-19.6,2.6,.5,white,[.6,.7,.8],red],[-22.6,2.1,.3,gold,gold,blue]])fly([l,y,v],toL,Y,s,...k)
 for(const [v,y,s,...k]of [[-21.4,2.35,2.1,violet,pink,[.45,.88,.93]],[-24.1,3.5,.6,red,white,red],[-19,2.05,.28,green,gold,green]])fly([r,y,v],toR,Y,s,...k)
}
const tau3=Math.PI*2/3
const cross=(x,y,i)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]][i]
// 丸紅・Vertical の実物大客室。右壁を背に、対面の4席、窓の映像、操作画面と充電器。
function cabin(B){
 const {quad,box,tube,sheet}=B,F=LEVEL.floor,x=22.47,shellK=0x2b2c31,inner=0x17181b,H=2.5
 box(M.matte,shellK,23.36,(F+H)/2,-14.61,1.82,H-F,1.18);box(M.matte,shellK,23.36,(F+H)/2,-10.98,1.82,H-F,.28);box(M.matte,shellK,23.36,2.36,-12.6,1.82,.36,3)
 tube(M.matte,shellK,[x,H-.02,-15.2],[x,H-.02,-10.84],.05,.05,8);box(M.carpet,0x47484c,23.34,F+.025,-12.57,1.8,.05,2.96)
 quad(M.matte,inner,[24.2,F,-14.02],[24.2,F,-11.12],[24.2,2.2,-11.12],[24.2,2.2,-14.02])
 // 天井の浅い折上げと間接灯
 tube(M.glow,[.90,.89,.86],[23.3,2.178,-12.57],[23.3,2.15,-12.57],.8,.78,28);box(M.glow,[1.5,1.28,.95],22.56,2.168,-12.57,.045,.02,2.1)
 // 窓の映像は中央の縦桟で2面に分かれる
 box(M.matte,0x0a0b0d,24.17,1.44,-12.57,.05,.98,2.74);sheet(M.screen,PRINT.windows,SIZE,[1,1,1],[24.14,1.02,-13.86],[24.14,1.02,-11.28],[24.14,1.86,-11.28],[24.14,1.86,-13.86]);box(M.matte,0x0a0b0d,24.13,1.44,-12.57,.012,.86,.03);box(M.matte,0x222328,24.12,.78,-12.57,.03,.1,.16)
 for(const e of [-1,1]){
  const z=-12.57+e*1.45,to=-e
  // 袖板は背から座面へ段になる
  for(const [y,h,d,o]of [[.62,1.0,.78,.39],[1.3,.42,.36,.18],[1.66,.42,.2,.1]])box(M.matte,0xaaa7a1,22.56,y,z+to*o,.06,h,d)
  for(const u of [22.93,23.62]){
   box(M.matte,0x1a1b1f,u,.36,z+to*.36,.62,.46,.66);box(M.matte,0x1c1d21,u,1.15,z+to*.07,.66,1.7,.13)
   for(const s of [-1,1]){tube(M.matte,0x1c1d21,[u+s*.31,.64,z+to*.18],[u+s*.31,1.66,z+to*.13],.045,.04,8);tube(M.matte,0x1c1d21,[u+s*.28,.62,z+to*.16],[u+s*.28,.62,z+to*.66],.055,.055,8)}
   const cream=0xe2dfd8,U=[to,0,0]
   B.pad(M.matte,cream,[u,1.52,z+to*.135],U,[0,1,0],.54,.18,.085);B.pad(M.matte,cream,[u,1.1,z+to*.135],U,[0,1,0],.52,.46,.1,4,3);B.pad(M.matte,cream,[u,.6,z+to*.42],[1,0,0],[0,0,-1],.42,.44,.075,3,3)
  }
  box(M.matte,0x26272b,23.275,.78,z+to*.4,.07,.12,.56)
 }
 // 正面。左の袖に縦長の操作画面、白い充電器と掛けたケーブル、上に社名。
 box(M.matte,0x08090a,x-.02,1.5,-14.61,.05,1.5,.86);sheet(M.screen,PRINT.kiosk,SIZE,[1,1,1],[x-.047,.8,-15],[x-.047,.8,-14.22],[x-.047,2.19,-14.22],[x-.047,2.19,-15])
 box(M.gloss,0xeeeeee,x-.05,.52,-14.42,.09,.3,.2);tube(M.matte,0x17181b,[x-.1,.55,-14.42],[x-.09,.55,-14.42],.045,.045,14)
 box(M.matte,0x101114,x-.05,1.1,-15.13,.08,.3,.08);{const p=t=>[x-.06-.03*Math.sin(t*Math.PI),.98-.62*Math.sin(t*Math.PI)-.5*t,-15.13+.71*t];for(let i=0;i<10;i++)tube(M.matte,0x15161a,p(i/10),p((i+1)/10),.017,.017,7,false)}
 sheet(M.print,PRINT.vertical,SIZE,[1,1,1],[x-.012,2.27,-13.4],[x-.012,2.27,-12],[x-.012,2.48,-12],[x-.012,2.48,-13.4])
}
// ANA×Joby の展示。右壁の4面の画面、手前の題字と諸元、奥側の所要時間の面。
function ana(B){
 const {quad,box,tube,sheet}=B,F=LEVEL.floor,H=2.92,u=23.6
 const pale=[.66,.72,.84],mid=[.46,.53,.75],deep=[.30,.36,.62]
 const panel=(a,b)=>{quad(M.matte,[deep,deep,mid,mid],[a[0],F,a[1]],[b[0],F,b[1]],[b[0],1.25,b[1]],[a[0],1.25,a[1]]);quad(M.matte,[mid,mid,pale,pale],[a[0],1.25,a[1]],[b[0],1.25,b[1]],[b[0],H,b[1]],[a[0],H,a[1]])}
 panel([u,-7.42],[u,-2.78]);panel([u,-2.78],[21.98,-2.78]);panel([21.98,-2.78],[21.98,-2.24]);panel([22.88,-7.42],[u,-7.42])
 quad(M.matte,pale,[u,H,-7.42],[u,H,-2.78],[R0,H,-2.78],[R0,H,-7.42]);quad(M.matte,pale,[21.98,H,-2.78],[R0,H,-2.78],[R0,H,-2.24],[21.98,H,-2.24])
 box(M.matte,mid,23.56,(F+H)/2,-7.5,1.38,H-F,.14);sheet(M.print,PRINT.lines,SIZE,[1,1,1],[23.25,F,-7.572],[22.87,F,-7.572],[22.87,H,-7.572],[23.25,H,-7.572]);quad(M.matte,[mid,mid,pale,pale],[24.25,F,-7.572],[23.25,F,-7.572],[23.25,H,-7.572],[24.25,H,-7.572]);box(M.matte,[.33,.37,.62],23.72,1.2,-7.59,.98,2.1,.03);sheet(M.print,PRINT.kix,SIZE,[1,1,1],[24.21,.15,-7.607],[23.23,.15,-7.607],[23.23,2.25,-7.607],[24.21,2.25,-7.607])
 // 2×2面の画面
 {const [x,y,w,h]=PRINT.video,z0=-6.72,z1=-4.18,y0=1.02,y1=2.45,g=.014
  box(M.matte,0x08090a,u-.045,(y0+y1)/2,(z0+z1)/2,.09,y1-y0+.05,z1-z0+.05)
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){const a=z0+(z1-z0)*i/2+g/2,b=z0+(z1-z0)*(i+1)/2-g/2,c=y0+(y1-y0)*j/2+g/2,d=y0+(y1-y0)*(j+1)/2-g/2;sheet(M.screen,[x+w*i/2,y+h*(1-j)/2,w/2,h/2],SIZE,[1,1,1],[u-.094,c,a],[u-.094,c,b],[u-.094,d,b],[u-.094,d,a])}
 }
 sheet(M.print,PRINT.brands,SIZE,[1,1,1],[u-.006,.62,-6.25],[u-.006,.62,-4.65],[u-.006,.933,-4.65],[u-.006,.933,-6.25])
 // 題字の面と、見開きの諸元
 sheet(M.print,PRINT.ana,SIZE,[1,1,1],[u-.02,F+.02,-2.785],[22,F+.02,-2.785],[22,H-.02,-2.785],[u-.02,H-.02,-2.785])
 for(const [name,a,b,c,d]of [['specA',23.42,-3.02,22.76,-2.92],['specB',22.76,-2.92,22.12,-3.1]]){sheet(M.print,PRINT[name],SIZE,[1,1,1],[a,.62,b],[c,.62,d],[c,1.88,d],[a,1.88,b]);quad(M.matte,0xd8dade,[a,F,b],[c,F,d],[c,.62,d],[a,.62,b]);quad(M.matte,0xe6e7ea,[a,1.88,b],[c,1.88,d],[c,1.88,-2.79],[a,1.88,-2.79])}
 for(const [a,b]of [[23.42,-3.02],[22.12,-3.1]])quad(M.matte,0xd8dade,[a,F,b],[a,F,-2.79],[a,1.88,-2.79],[a,1.88,b])
 tube(M.metal,0xa7aab0,[22.74,F,-3.28],[22.74,.95,-3.28],.012,.012,8);tube(M.metal,0xa7aab0,[22.74,F,-3.28],[22.74,F+.015,-3.28],.13,.13,16);sheet(M.print,PRINT.planned,SIZE,[1,1,1],[22.9,.92,-3.3],[22.58,.92,-3.3],[22.58,1.24,-3.26],[22.9,1.24,-3.26])
 // 奥の黒い幕
 for(let i=0;i<26;i++)tube(M.matte,0x131418,[24.2-(i%2)*.05,F,-7.72-i*.105],[24.2-(i%2)*.05,3.3,-7.72-i*.105],.05,.05,7,false)
 // 扉の上の映像面と避難口の表示、出口の立て札
 box(M.matte,0x0b0c0e,20.95,4.72,FRONT-.04,4.06,2.3,.08);sheet(M.screen,PRINT.port,SIZE,[1,1,1],[22.93,3.62,FRONT-.085],[18.97,3.62,FRONT-.085],[18.97,5.82,FRONT-.085],[22.93,5.82,FRONT-.085])
 box(M.matte,0xd9dcd8,19.55,3.2,FRONT-.06,.52,.27,.1);sheet(M.screen,PRINT.escape,SIZE,[1,1,1],[19.79,3.075,FRONT-.113],[19.31,3.075,FRONT-.113],[19.31,3.325,FRONT-.113],[19.79,3.325,FRONT-.113])
 tube(M.metal,0x9a9da3,[21.86,F,-2.42],[21.86,1,-2.42],.012,.012,8);tube(M.metal,0x4b4d53,[21.86,F,-2.42],[21.86,F+.02,-2.42],.13,.13,16);box(M.matte,0xf4f4f2,21.86,1.15,-2.42,.22,.31,.012);sheet(M.print,PRINT.exit,SIZE,[1,1,1],[21.965,1.005,-2.43],[21.755,1.005,-2.43],[21.755,1.29,-2.43],[21.965,1.29,-2.43])
}
// ── 歩行 ── 各域は壁・什器から0.2m以上を引いた範囲。段は一段0.2m。
const F=LEVEL.floor,S=LEVEL.stage
export const WAYS=[
 [16.99,18.82,-2.46,0,F],[19.61,21.44,-2.46,0,F],
 // 段と踊り場（重なる場合は先を優先）
 [17.46,18.42,-4.62,-4.34,.276],[17.46,18.42,-4.93,-4.62,.476],
 [16.85,17.76,-13.7,-12.94,S],[16.58,16.85,-13.7,-13.18,.476],[16.3,16.58,-13.7,-13.18,.276],
 [19.16,19.84,-7.42,-7.14,.876],[19.16,19.84,-7.7,-7.42,1.076],[19.16,19.84,-9.3,-7.7,LEVEL.landing],[19.16,19.84,-9.58,-9.3,1.076],[19.16,19.84,-9.86,-9.58,.876],
 // 台の上（体験者の通り道）
 [17.46,20.8,-5.42,-4.92,S],[18.58,20.8,-6.24,-5.42,S],[18.9,19.88,-7.03,-6.24,S],[20.24,20.8,-12.8,-6.8,S],[18.95,20.8,-7.03,-6.8,S],[19.16,19.84,-7.14,-7.03,S],[19.16,19.84,-9.98,-9.86,S],[19.16,20.8,-10.22,-9.96,S],[16.95,20.8,-12.96,-12.32,S],
 // 平土間
 [12.65,21.6,-4.2,-2.42,F],[17.46,18.42,-4.34,-4.2,F],[12.65,17.05,-4.72,-4.2,F],[18.72,21.72,-4.72,-4.2,F],[21.42,22.5,-7.28,-3.44,F],[21.42,23.3,-7.2,-3.44,F],[21.2,21.82,-5.9,-2.76,F],[21.42,22.66,-7.76,-7.2,F],
 [21.42,23.95,-10.62,-7.76,F],[21.42,22.24,-14.95,-10.62,F],[22.24,23.76,-12.94,-12.2,LEVEL.cabin],
 [14.1,22.24,-14.9,-14.1,F],[12.65,16.3,-14.9,-14.05,F],[14.05,16.3,-13.72,-13.22,F],[14.05,16.16,-14.05,-13.72,F],
 [12.65,14.38,-17.02,-14.9,F],[12.65,24.06,-17.02,-16.1,F],
 [17.05,17.75,-17.75,-17.02,F],[16.42,22.98,-25.28,-17.72,F]
]
export function hallFloor(x,z,eye,ground){
 const [u,v]=local(x,z)
 if(u<L0||u>R0||v>1.3||v<BACK)return
 if(v>0){
  // 庇の下。既存の格子が扉前まで塞ぐ範囲だけを通す。
  if(u<16.78||u>21.2||(v<.55&&u>21.1))return
  return ground?ground(x,z):0
 }
 if(v>-2.2&&(u<16.5||u>21.95))return
 let near=false
 for(const [a,b,c,d,h]of WAYS)if(u>=a&&u<=b&&v>=c&&v<=d){
  if(!Number.isFinite(eye)||Math.abs(eye-1.67-h)<.212)return h
  near=true
 }
 // 目の高さと合わない段は、実際の高さを返して共通側の段差判定に任せる。
 if(near)for(const [a,b,c,d,h]of WAYS)if(u>=a&&u<=b&&v>=c&&v<=d)return h
 return false
}
// 共用棟の建具（一括描画）にある、この館の閉じた扉2組だけを開いた扉に差し替える。解放時に戻す。
export function openDoors(scene){
 const group=scene?.getObjectByName('庇と入口　P04');if(!group)return null
 const saved=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3()
 for(const mesh of group.children){
  if(!mesh.isInstancedMesh||!mesh.instanceMatrix?.array)continue
  let hit=false
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m);m.decompose(p,q,s)
   const door=DOORS.find(([a,w])=>p.x>a+.08&&p.x<a+w-.08);if(!door||p.z<-2.42||p.z>-1.94||p.y>2.94)continue
   // 沓摺りと上枠は幅いっぱい。両脇の縦枠は中心が範囲外。
   if(s.x>door[1]-.02&&(p.y<.03||p.y>2.88))continue
   saved.push([mesh,i,m.clone()]);mesh.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0).setPosition(p));hit=true
  }
  if(hit)mesh.instanceMatrix.needsUpdate=true
 }
 return {count:saved.length,restore(){const touched=new Set();for(const [mesh,i,a]of saved){if(!mesh.instanceMatrix?.array)continue;mesh.setMatrixAt(i,a);touched.add(mesh)}for(const mesh of touched)mesh.instanceMatrix.needsUpdate=true;saved.length=0}}
}
export function installHall({meshes,light,mobile,terrainMap}){
 const make=(fragmentShader,more)=>new T.ShaderMaterial({uniforms:{...light.uniforms},vertexShader:vertex,fragmentShader,side:T.DoubleSide,...more})
 const paint=make(solid),clear=make(pane,{transparent:true,depthWrite:false,forceSinglePass:true})
 const art=[plate(paint,'mural',()=>muralArt(mobile?.5:1)),plate(paint,'prints',printArt)]
 const B=builder(),G=builder()
 shell(B);stage(B,G);jal(B);theatre(B);cabin(B);ana(B)
 const room=B.mesh('P07 空飛ぶクルマステーション館内',paint),glass=G.mesh('P07 SD-05の窓',clear);glass.renderOrder=3
 meshes.push(room,glass)
 let doors=null,done=false
 return {
  floor:(x,z,eye)=>hallFloor(x,z,eye,terrainMap?.ground),
  update(){if(!doors&&!done&&room.parent)doors=openDoors(room.parent)},
  dispose(){done=true;doors?.restore();doors=null;for(const tex of art){const i=tex.image;tex.dispose();if(i?.getContext)i.width=i.height=1}}
 }
}
export {world,local}
