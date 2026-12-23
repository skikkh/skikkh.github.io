// X05 いのち動的平衡館 館内の光と質感。光源はクラスラ、足元の間接光、青い膜、解説スクリーンの4種だけ。
// 明るさは公開写真3方向(入口・北・西)の同じ位置の色と比べて決めた。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {FL,CX,CZ,R,DESK,deskSets} from './hall-x05-plan.js'
export const num=v=>{const s=String(+v.toFixed(4));return /[.e]/.test(s)?s:s+'.'}
const vec=(...a)=>`vec3(${a.map(num).join()})`
export const noise=`
 float grain(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.)),f.x),f.y);}
`
const rig=()=>`
 uniform float captureFloor,show,film,beat,sea;
 const vec3 heart=${vec(CX,FL,CZ)};
 const vec3 pale=vec3(.75,.73,1.);
 ${noise}
 // クラスラ。円柱の手前の面を高さ3段の光源として扱う。
 vec3 cluster(vec3 p,vec3 n){
  vec2 q=heart.xz-p.xz;float d=max(length(q),.01),e=0.;
  q*=max(.06,1.-3.2/d);
  for(int i=0;i<3;i++){
   vec3 l=vec3(q.x,heart.y+.95+.85*float(i)-p.y,q.y);
   e+=sat((dot(n,normalize(l))+.2)/1.2)/(1.+.3*dot(l,l));
  }
  return pale*e*show;
 }
 // 青い膜。北へ傾いた内面から、入口側と天井裏へ回る。
 vec3 azure(vec3 p,vec3 n){
  float e=0.;
  for(int i=0;i<3;i++){
   vec3 l=(i==0?vec3(-75.4,6.5,121.7):i==1?vec3(-73.6,4.2,120.7):vec3(-71.1,2.7,119.5))-p;
   float d=dot(l,l);l/=sqrt(d+.01);
   e+=(i==0?1.5:1.)*sat((dot(n,l)+.35)/1.35)*sat(.28+dot(l,vec3(-.18,.72,.66)))/(1.+.2*d);
  }
  return vec3(.004,.09,1.)*e*sea;
 }
 vec3 projector(vec3 p,vec3 n){
  vec3 l=vec3(-70.5,${num(FL+2.3)},122.1)-p;float d=dot(l,l);l/=sqrt(d+.01);
  return vec3(.92,.94,1.)*film*sat((dot(n,l)+.25)/1.25)*sat(-l.z+.12)/(1.+.13*d);
 }
 // 触覚体験の台を上から照らす、席ごとの小さな暖色の光
 vec3 bench(vec3 p,vec3 n){
  if(p.z>118.1||p.x>-80.4||p.x< -87.6||p.y<${num(FL+DESK-.2)})return vec3(0.);
  float e=0.;
  for(int i=0;i<4;i++){vec2 d=p.xz-(i==0?${seats[0]}:i==1?${seats[1]}:i==2?${seats[2]}:${seats[3]});e+=exp(-dot(d,d)*6.);}
  return vec3(1.,.9,.74)*e*(.3+.7*sat(n.y));
 }
 // 床と天井の膜に映るクラスラ。反射の向きが円柱へ当たる高さを求め、粗い面ほど縦に長くにじませる。
 vec3 mirrored(vec3 v,vec3 n,float rough,float even){
  vec3 r=reflect(v,n);vec2 o=P.xz-heart.xz;
  float a=max(dot(r.xz,r.xz),.0001),b=dot(o,r.xz),q=b*b-a*(dot(o,o)-20.);
  if(q<0.)return vec3(0.);
  float t=(-b-sqrt(q))/a;if(t<0.)t=(-b+sqrt(q))/a;if(t<0.)return vec3(0.);
  float h=P.y+r.y*t-heart.y,blur=.22+rough*t;
  vec2 hit=o+r.xz*t;float turn=atan(hit.y,hit.x);
  float body=smoothstep(.45-blur,.45+blur,h)*(1.-smoothstep(2.6-blur,2.6+blur,h))*smoothstep(0.,11.,q/a);
  float streak=.12+1.75*smoothstep(.16,.86,soft(vec2(turn*2.1+4.,beat*.05)))*(.6+.8*soft(vec2(turn*7.,h/(.5+blur)+beat*.09)));
  return pale*body*mix(streak,.85,even)*show;
 }
`
const seats=deskSets().map(({p,n,u})=>'vec2('+[0,1].map(k=>num(p[k]+n[k]*.3+u[k]*.08)).join()+')')
export function lamps(light){return {...light.uniforms,show:{value:1},film:{value:0},beat:{value:0},sea:{value:1}}}
export function roomMaterial(uniforms){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms,fragmentShader:varying+air+rig()+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),v=P-cameraPosition;float far=length(v);v/=far;
  if(dot(n,v)>0.)n=-n;
  int kind=int(floor(U.x+.5));
  if(kind==5){gl_FragColor=vec4(haze(col*(1.2+.12*soft(P.xz*3.)),P),1.);return;}
  vec3 albedo=col,extra=vec3(0.);float gloss=0.,rough=.3,detail=1.-smoothstep(5.,16.,far);
  vec3 lamp=vec3(.96,1.,.8);vec2 o=P.xz-heart.xz;
  if(kind==1){
   // 土間コンクリート。こて斑と細かい骨材、弱いつや。
   float broad=soft(P.xz*.55)*.6+soft(P.xz*1.9+7.)*.4,fine=soft(P.xz*23.)*.5+grain(floor(P.xz*260.))*.5;
   albedo*=.72+.5*broad+detail*(.22*fine-.11);
   n=normalize(n+detail*.012*vec3(soft(P.xz*5.)-.5,0.,soft(P.zx*5.+3.)-.5));
   // 足元の間接光。縁石は円なのでここで距離を求める。
   float ring=length(o)-${num(R.kerb)},d=ring>-.08?max(ring,0.):9.,e=max(U.y,0.);
   float spill=exp(-d*12.)+exp(-d*3.4)*.13+step(-.08,U.y)*(exp(-e*12.)+exp(-e*3.4)*.13);
   extra+=lamp*spill*(.72+.36*broad);
   gloss=2.5*(.8+.4*broad);rough=.34;
  }else if(kind==2){
   float mark=soft(vec2(P.x+P.z,P.y)*2.3)*.6+soft(vec2(P.x-P.z,P.y)*11.)*.4;
   albedo*=.86+.3*mark;extra+=albedo*lamp*.12*exp(-max(U.y,0.)*2.6);
  }else if(kind==3){
   // 重い幕。ひだは不揃いの間隔で、凹みほど暗い。
   float w=U.y*4.1+1.3*soft(vec2(U.y*.7,1.)),fold=.5+.5*sin(w*6.2831853);
   albedo*=.35+.9*fold*fold;
  }else if(kind==4){
   // 膜の内面。つやのある裏地に、クラスラの明るい所がぼやけた斑になって映る。
   extra+=mirrored(v,normalize(mix(n,vec3(0.,-1.,0.),.5)+.03*vec3(soft(P.xz*.9)-.5,0.,soft(P.zx*.9+4.)-.5)),.085,0.)*.32+vec3(.0075,.0085,.0072)*(.35+soft(P.xz*.5));
   albedo*=.12;gloss=.2;rough=.6;
  }else if(kind==6){gloss=.75;rough=.22;
  }else if(kind==7){
   // こて跡の残る滑らかな斜面に、細かい粒
   vec2 q=P.xz*46.+P.y*21.;float h=soft(q)+.5*soft(q*2.3),k=soft(q+vec2(.5,0.))+.5*soft(q*2.3+vec2(1.1,0.)),m=soft(q+vec2(0.,.5))+.5*soft(q*2.3+vec2(0.,1.1));
   vec2 g=P.xz*1.25;float wide=soft(g),x=soft(g+vec2(.2,0.)),z=soft(g+vec2(0.,.2));
   n=normalize(n+.3*(1.-smoothstep(3.,9.,far))*vec3(h-k,0.,h-m)+.9*vec3(wide-x,0.,wide-z));albedo*=.7+.6*wide;gloss=.5;rough=.9;
  }else if(kind==8){
   // 台座の天面。真上の光で青白く、見る向きに筋状の映り込みが伸びる。
   float r=length(o),turn=atan(v.z,v.x);
   extra+=albedo*pale*show*(.29+.46*soft(vec2(turn*26.,dot(P.xz,normalize(v.xz))*.4+beat*.06)))*mix(.3,1.,smoothstep(3.6,4.5,r));
   albedo*=.3;gloss=1.1;rough=.1;
  }else if(kind==9){
   albedo*=.6+.8*soft(vec2(P.x*3.+P.z*5.,P.y*9.));
  }else if(kind==11){
   // 膜の縁を包む青い袖。引きつれたしわが縁に沿って並ぶ。
   extra+=vec3(.004,.035,.3)*sea*(.25+.9*soft(vec2(P.x*1.7+P.y*2.3,P.z*2.6))*soft(vec2(P.x*9.-P.y*7.,P.z*13.)));
  }else if(kind==10){extra+=albedo*vec3(1.,.95,.86)*(3.4*exp(-U.y*7.)+.7);}
  vec3 tint=albedo*(vec3(.005,.005,.008)+3.2*cluster(P,n)+1.5*azure(P,n)+5.2*projector(P,n)+.62*bench(P,n))+extra;
  if(gloss>0.){
   float face=1.-sat(-dot(v,n)),fresnel=.035+.42*face*face*face*face;
   if(kind!=7&&kind!=4)tint+=gloss*fresnel*mirrored(v,n,rough,kind==1?.35:.6);
   vec3 l=normalize(vec3(-73.8,4.6,120.9)-P);
   tint+=gloss*fresnel*sea*vec3(.004,.1,.62)*pow(sat(dot(reflect(v,n),l)),mix(26.,7.,rough))*.5;
  }
  gl_FragColor=vec4(haze(tint,P),1.);
 }`})
}
// 青い膜の内面。フェルト状の細かい布目と緩い濃淡、上の縁から下の縁へ渡る細い継ぎ目。
export function seaMaterial(uniforms){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms,fragmentShader:varying+air+rig()+`
 void main(){
  if(P.y<captureFloor)discard;
  float s=U.x,t=U.y,far=length(P-cameraPosition),near=1.-smoothstep(5.,17.,far);
  vec2 q=vec2(s*10.6,t*2.9);
  float cloud=soft(q*vec2(1.5,.8)+3.)*.42+soft(q*vec2(4.6,2.1))*.36+soft(q*vec2(9.,5.)+8.)*.22;
  float felt=soft(q*31.)*.5+soft(q*68.+5.)*.5;
  float tone=.5+(cloud-.5)*.8+.2*(soft(q*17.+2.)-.5)+near*(.36*(felt-.5)+.5*(soft(q*131.)-.5));
  vec3 c=mix(vec3(.05,.33,.79),vec3(.29,.67,.95),smoothstep(.08,.92,tone));
  // 縫い目は縁へ向かって扇状に流れ、点線のように光る
  float w=s*15.+.55*t,line=abs(fract(w)-.5),wide=fwidth(w)*.7+.011;
  c+=vec3(.3,.42,.44)*smoothstep(wide,0.,.5-line)*(.3+.7*soft(q*vec2(9.,44.)));
  c*=.86+.14*smoothstep(0.,.07,t)*smoothstep(0.,.05,1.-t);
  gl_FragColor=vec4(haze(c*sea,P),1.);
 }`})
}
// 戸口の黒い遮光幕。左右の幕が戸枠の側へたぐり寄せられて開く。
// position=閉じた位置、uv=(枠からの割合, 高さの割合)、side=枠側の端(x,z)と戸の番号。
export function curtainMaterial(uniforms){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:`attribute vec3 side;uniform vec2 opened;varying vec3 P,toolNormal,col;varying vec2 U;
 void main(){
  U=uv;float k=side.z<.5?opened.x:opened.y;vec3 p=position;
  p.xz=mix(p.xz,side.xy,k*.88);
  float w=uv.x*56.;p.xz+=normal.xz*(.02+.05*k)*sin(w)*(1.-.4*uv.y);
  vec2 along=vec2(normal.z,-normal.x);toolNormal=normalize(vec3(normal.x,0.,normal.z)-vec3(along.x,0.,along.y)*cos(w)*(.5+.4*k));
  P=p;col=vec3(1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:varying+air+rig()+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal);if(dot(n,P-cameraPosition)>0.)n=-n;
  vec3 tint=vec3(.02,.02,.023)*(vec3(.03)+3.2*cluster(P,n)+1.5*azure(P,n))*(.8+.4*soft(P.xz*30.));
  gl_FragColor=vec4(haze(tint,P),1.);
 }`})
}
