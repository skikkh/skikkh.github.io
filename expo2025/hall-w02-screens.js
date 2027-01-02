// W02 TECH WORLD 館内の材と映像面。
// 映像の内容は会期映像で確認した場面の色・構図・動きだけを手続きで描き直す。元の映像・音・写真は含めない。
import * as T from './lib/three.module.min.js'
import {air,varying} from './light.js'
export const LAMPS=12
const vertex=varying+`
attribute vec2 kind;
varying vec2 K;
varying vec3 L;
varying vec3 NL;
#ifdef SWAY
attribute vec2 seat;
#endif
uniform float clock;
void main(){
  U=uv;K=kind;col=color.rgb;
  vec4 p=vec4(position,1.);
  vec3 n=normal;
  #ifdef SWAY
  // 花の端末。揃った傾きと、位相がずれた波を交互に見せる。
  float phase=mix(seat.x*6.2832,seat.y*2.7,.5+.5*sin(clock*.17));
  float a=.27*sin(clock*1.15+phase)*step(.5,K.y);
  if(K.y>.5){
    float s=sin(a),c=cos(a);
    vec3 q=p.xyz-vec3(0.,.30,0.);
    p.xyz=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z)+vec3(0.,.30,0.);
    n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);
  }
  U=vec2(U.x+floor(seat.x*64.),U.y+floor(seat.y*8.)*2.);
  #endif
  #ifdef USE_INSTANCING
  p=instanceMatrix*p;
  n=mat3(instanceMatrix)*n;
  #endif
  #ifdef USE_INSTANCING_COLOR
  col*=instanceColor;
  #endif
  #ifdef FLY
  // 蛍の光点。斜路の中を不規則に行き来する。
  float w=seatless(instanceMatrix[3].xyz);
  #endif
  L=p.xyz;NL=normalize(n+vec3(.0000001));
  vec4 q=modelMatrix*p;
  P=q.xyz;
  toolNormal=normalize(mat3(modelMatrix)*n+vec3(.0000001));
  gl_Position=projectionMatrix*viewMatrix*q;
}`.replace(/  #ifdef FLY[\s\S]*?#endif\n/,'')
const noise=`
uniform float clock;
varying vec2 K;
varying vec3 L;
varying vec3 NL;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return .5*n2(p)+.25*n2(p*2.03+7.1)+.125*n2(p*4.01+3.7)+.0625*n2(p*8.1+1.3);}
float sq(float x){return x*x;}
float bar(float x,float w,float px){return (1.-smoothstep(w,w+px,abs(x)))*min(1.,w/max(px,.00001)*2.);}
// 四枚の翅を持つ蝶。q は中心が原点、翅幅およそ1。
float wing(vec2 q,float flap){
 q.x=abs(q.x)/max(.25,flap);
 float a=length((q-vec2(.24,.13))*vec2(1.,1.25))-.225;
 float b=length((q-vec2(.17,-.17))*vec2(1.15,1.))-.155;
 return 1.-smoothstep(-.015,.02,min(a,b));
}
float petal(vec2 q,float n,float r){
 float a=atan(q.y,q.x),l=length(q);
 return 1.-smoothstep(r*.82,r,l/(.55+.45*abs(cos(a*n*.5))));
}
`
const out=`
 if(any(isnan(c)))c=vec3(0.);
 gl_FragColor=vec4(clamp(haze(c,P),0.,12.),1.);
}`
const base=varying+air+noise+`
uniform vec4 lamp[${LAMPS}],aim[${LAMPS}];
uniform vec3 flux[${LAMPS}];
uniform vec3 ambient,tint,outside;
uniform vec4 cloth,cloth2;
uniform sampler2D atlas;
void main(){
 vec3 n=normalize(toolNormal),view=normalize(cameraPosition-P);
 if(dot(n,view)<0.)n=-n;
 float k=floor(K.x+.5),param=K.y;
 vec3 b=col,glow=vec3(0.);
 float gloss=.03,rough=.6;
 vec2 w=abs(NL.y)>.7?L.xz:vec2(abs(NL.x)>.7?L.z:L.x,L.y);
 float px=max(.0004,length(fwidth(w)));
 if(k==1.){glow=col*param;b=vec3(0.);}
 else if(k==2.){gloss=.55;rough=param;}
 else if(k==3.){
  float g=fbm(w*1.7)+.3*n2(w*21.);b*=.86+.2*g;gloss=param;rough=.32;
 }else if(k==4.){
  // 絵画室の鱗状の壁。横に波打つ小片を段ごとにずらし、下縁の影で重なりを出す。
  float y=L.y*20.+.9*n2(vec2(w.x*1.7,L.y*1.1))+.34*sin(w.x*3.7+L.y*1.9);
  float row=floor(y),f=fract(y);
  float x=w.x*31.+row*.47+.6*n2(vec2(w.x*5.,row));
  float d=h1(vec2(floor(x),row)),fine=1.-smoothstep(.006,.03,px);
  float lip=smoothstep(.0,.30,f)*(1.-.30*smoothstep(.72,1.,f));
  b*=(.72+.36*mix(.5,d,fine))*mix(1.,mix(.18,1.,lip),1.-smoothstep(.02,.05,px));
  n=normalize(n+vec3(0.,.5*(.5-f),0.)*(1.-smoothstep(.02,.05,px)));
  // 絵の間に落ちる赤い灯。
  float s=(w.x-param)/2.35,q=(fract(s+.5)-.5)*2.35;
  glow+=vec3(.60,.17,.17)*b*2.5*exp(-q*q*6.5-sq((L.y-10.3)*1.15));
 }else if(k==5.){vec4 t=texture2D(atlas,U);b=mix(col,t.rgb,t.a);gloss=.05;}
 else if(k==6.){vec4 t=texture2D(atlas,U);b*=1.-t.a;glow=t.rgb*t.a*param;}
 else if(k==17.){vec4 t=texture2D(atlas,U);b=vec3(0.);glow=mix(col*.55,t.rgb*param,t.a);}
 else if(k==7.){
  // 青い斜路の壁。上の灯具から等間隔に落ちる光溜まり。
  float q=(fract(w.x/2.6)-.5)*2.6,h=L.y-param;
  b*=.9+.12*n2(w*6.);
  glow+=vec3(.006,.045,.95)*(.12+.24*(1.-smoothstep(.4,3.2,h)));
  glow+=vec3(.07,.30,1.35)*exp(-q*q*2.7-sq((h-2.05)*1.05));
 }else if(k==8.){
  // 白灰の壁板。目地と、上下を縁取る青い光。
  float q=(fract(w.x/1.21)-.5)*1.21,h=L.y-param;
  b*=1.-.5*bar(abs(q)-.605,.004,px);
  glow+=vec3(.012,.05,.92)*(1.1*(1.-smoothstep(.22,.34,h))+.25*exp(-h*1.1)+.42*exp(-sq((h-2.72)*3.)));
 }else if(k==9.){
  // 有孔板の青い帯
  vec2 g=fract(w/.05)-.5;float hole=1.-smoothstep(.2,.32,length(g));
  glow=vec3(.01,.055,.8)*mix(1.,.22,hole*(1.-smoothstep(.01,.03,px)));
 }else if(k==10.){
  // 吊られた円盤の下面。斜めの格子が青緑に光る。
  vec2 r=mat2(.809,-.588,.588,.809)*w;
  vec2 g=abs(fract(r/.31)-.5)*.31;
  float line=max(bar(.155-g.x,.006,px),bar(.155-g.y,.006,px));
  glow=vec3(.13,.62,1.25)*line*1.35+vec3(.16,.18,.21)+vec3(.12,.02,.07)*n2(w*1.3)+vec3(.0,.08,.05)*n2(w*1.7+9.);
 }else if(k==11.){
  // 黒い板壁の縦目地
  float q=(fract(w.x/1.05)-.5)*1.05;b*=1.-.75*bar(abs(q)-.525,.004,px);gloss=.09;
 }else if(k==12.){
  float r=fbm(w*vec2(.55,.9));b*=.35+1.5*r;n=normalize(n+vec3(.4,.6,.4)*(r-.45));glow=tint*b*.55*(1.-smoothstep(1.,8.5,L.y));
 }else if(k==13.){
  // 半透明の布の帯。色は場面ごとに一様で、木肌の場面だけ山ごとに変わる(z1t5DKdIqQ0 2:00-7:00)。
  float f=.80+.20*n2(vec2(U.x*5.,L.y*3.)),id=h1(vec2(floor(U.x*.5),floor(U.y*.5)+3.));
  vec3 other=id<.30?cloth.rgb:id<.55?cloth2.rgb:id<.78?cloth.brg:cloth2.gbr;
  float shade=.42+.30*abs(n.y+.2)+.28*pow(1.-abs(dot(n,view)),2.);
  glow=mix(cloth.rgb,other,cloth2.w)*cloth.w*f*shade*(.72+.28*smoothstep(8.6,6.6,L.y))*param;
 }else if(k==14.){
  // 蘭の背景の林。白黒の幹と枝の濃淡。
  float t=0.;
  for(int i=0;i<3;i++){float s=3.1+float(i)*2.7,x=w.x*s+float(i)*4.7;float id=floor(x);
   float c0=.5+.28*(h1(vec2(id,float(i)))-.5)+.05*sin(L.y*2.3+id);t=max(t,(1.-smoothstep(.05,.13,abs(fract(x)-c0)))*(.9-.22*float(i)));}
  float leaf=fbm(w*vec2(7.,9.))*smoothstep(11.6,13.3,L.y)+.5*fbm(w*17.);
  b=vec3(.11+.42*leaf)*(1.-.88*t);gloss=.0;
 }else if(k==15.){
  // ウエハー。格子状のチップと虹色の回折。
  vec2 g=fract(U*vec2(17.,17.));float grid=max(step(g.x,.08),step(g.y,.08));
  float a=dot(normalize(view+reflect(-view,n)),vec3(.6,.4,.7))*5.+U.x*2.6;
  vec3 rain=.5+.5*cos(6.2832*(a+vec3(0.,.33,.67)));
  b=mix(col,rain,param)*(1.-.45*grid);gloss=.35;rough=.22;glow=rain*param*.09;
 }else if(k==16.){
  // エスカレーター踏板の溝
  float q=fract(w.x/.009+.0);b*=.62+.38*smoothstep(.2,.5,q)*(1.-smoothstep(.004,.012,px));gloss=.2;rough=.4;
 }else if(k==18.){
  // 斜路の先の壁画。薄茶の地に青緑の街並みと段を重ねた塔の輪郭だけを置く。細部は未確認。
  float y=L.y-8.85,top=.30;
  for(int i=0;i<2;i++){float g=w.x*(2.3+1.1*float(i))+float(i)*.37;top=max(top,(.42+.62*h1(vec2(floor(g),float(i)+3.)))*step(.05,fract(g)));}
  float q=abs(w.x-11.35),half0=y<1.72?.13+.055*fract(y*5.2):.014;
  float d=max(step(y,top),step(q,half0)*step(y,2.05)),line=max(bar(y-top,.006,px),bar(q-half0,.005,px)*step(y,2.05));
  b=mix(col*(.92+.12*n2(w*7.)),vec3(.13,.36,.36),d*.62);b=mix(b,vec3(.07,.25,.27),line*.8);glow=b*.10;
 }else if(k==19.){
  // 乗降口の手前の点状の帯
  vec2 g=(fract(w/.055)-.5)*.055;float d=1.-smoothstep(.0115,.0135+px,length(g)),near=1.-smoothstep(.012,.03,px);
  b=mix(col,col*mix(.55,1.35,d),near);gloss=.08;
 }else if(k==20.){
  // 端末室の壁。横に流れる細い波線の印刷。
  float y=L.y+.055*sin(w.x*1.9)+.028*sin(w.x*4.3+1.),q=(fract(y/.085)-.5)*.085,h=L.y-param;
  b=mix(col,vec3(.17,.21,.34),bar(q,.0017,px)*smoothstep(.45,.8,h)*(1.-smoothstep(2.1,2.5,h)));
 }else if(k==21.){
  // 下から照らされた白い壁
  glow=col*param*(.28+.72*U.y*U.y)*(.93+.14*n2(w*5.));
 }
 vec3 c=b*ambient*(.78+.22*n.y)+b*outside*(1.-night)*smoothstep(9.,22.5,L.z)*(1.-.45*after);
 vec3 r=reflect(-view,n);
 for(int i=0;i<${LAMPS};i++){
  vec3 d=lamp[i].xyz-P;float l=max(.001,length(d));d/=l;
  float fall=sat(1.-l/max(.01,lamp[i].w));fall*=fall;
  float cone=aim[i].w<-.5?1.:smoothstep(aim[i].w,mix(aim[i].w,1.,.62),dot(-d,aim[i].xyz));
  c+=flux[i]*fall*cone*(b*sat(dot(n,d)*.88+.12)+gloss*pow(sat(dot(r,d)),mix(90.,9.,rough))*1.4);
 }
 float edge=pow(1.-sat(dot(n,view)),4.);
 if(k==2.){
  // 磨いた金属。上下と左右の暗い室内を細長く映す。
  float s=.5+.5*sin(r.y*9.+r.x*5.+L.y*.7);
  c+=b*(ambient*1.6+tint*.10)*(.25+.75*s*s);
 }
 if(k==3.)c+=(ambient*.5+tint*.12)*edge*param*2.;
 c+=glow;`+out
// --- 幹の円筒投影。場面の順は z1t5DKdIqQ0 2:00〜7:00。
export const LIFE_SCENES=8,LIFE_SPAN=15
const life=varying+air+noise+`
vec3 bark(vec2 q,float gold){
 float p=q.x*22.,id=floor(p),f=fract(p);
 float g=fbm(vec2(q.x*90.,q.y*5.+id*3.));
 vec3 c=mix(vec3(.075,.05,.042),vec3(.46,.31,.17),g*g*1.5*gold+.16*h1(vec2(id,2.)));
 c=mix(c,vec3(.62,.44,.12),.55*smoothstep(.56,.72,n2(q*vec2(17.,6.)+3.)));
 return c*(.35+.65*smoothstep(0.,.13,f)*(1.-smoothstep(.9,1.,f)));
}
vec3 frame(float s,vec2 q){
 float t=clock;vec3 c=vec3(0.);
 if(s<.5){ // 氷の峰
  float x=(fract(q.x*3.)-.5),r=.93-abs(x)*2.3-.13*n2(vec2(q.x*31.,1.));
  float fold=.5+.5*sin(x*46.+q.y*8.+2.*n2(q*vec2(22.,5.)));
  c=mix(vec3(.004,.03,.10),mix(vec3(.02,.17,.42),vec3(.27,.72,.86),fold*sat(1.15-q.y)),smoothstep(-.01,.03,r-q.y));
  c+=vec3(.6,.9,1.)*step(.994,h1(floor(vec2(q.x*160.,q.y*70.+t*1.3))))*.6;
 }else if(s<1.5){ // 樹根の間の森
  c=bark(q,1.)*1.15;float x=fract(q.x*3.)-.5;
  float hole=1.-smoothstep(.17,.2,abs(x)+.10*q.y*q.y*3.);c=mix(c,vec3(.012,.016,.018),hole*(1.-smoothstep(.55,.72,q.y)));
  float g=.17+.14*n2(vec2(q.x*24.,2.))+.05*sin(q.x*170.+sin(t+q.x*30.));
  c=mix(c,mix(vec3(.02,.17,.05),vec3(.26,.62,.12),n2(q*vec2(150.,40.))),(1.-smoothstep(-.02,.02,q.y-g)));
 }else if(s<2.5){ // 木肌に群れる青緑の蝶
  c=bark(q,1.15);
  vec2 g=q*vec2(16.,7.5)+vec2(0.,.35*step(1.,mod(floor(q.x*16.),2.)));vec2 id=floor(g),f=fract(g)-.5;
  if(h1(id+3.)>.28){float m=.62+.38*sin(t*3.+h1(id)*20.);float a=6.28*h1(id+9.);f=mat2(cos(a*.12),-sin(a*.12),sin(a*.12),cos(a*.12))*f;
   float o=wing(f*.88,m),i=wing(f*1.09,m);c=mix(c,vec3(.018,.030,.040),o);c=mix(c,mix(vec3(.10,.50,.47),vec3(.42,.86,.74),smoothstep(.05,.42,length(f))),i);c=mix(c,vec3(.02),(1.-smoothstep(.018,.03,abs(f.x)))*step(abs(f.y),.17));}
 }else if(s<3.5){ // 月に届く杉
  c=mix(vec3(.42,.80,.92),vec3(.05,.24,.60),smoothstep(.1,1.,q.y));
  float x=(fract(q.x*2.)-.5)*3.2;vec2 m=vec2(x,(q.y-.83)*1.45);
  c+=vec3(.55,.62,.6)*(1.-smoothstep(.14,.15,length(m)))+vec3(.2,.3,.34)*exp(-dot(m,m)*16.);
  float tr=1.-smoothstep(.0,.012,abs(x-.03*sin(q.y*9.))-(.055-.036*q.y));
  float crown=0.;for(int i=0;i<7;i++){float y=.36+.07*float(i),d=.33-.032*float(i);vec2 z=vec2((x-d*.55*(mod(float(i),2.)*2.-1.))/d,(q.y-y)/.038);crown=max(crown,1.-smoothstep(.75,1.1,length(z)+.5*n2(q*vec2(90.,60.))));}
  c=mix(c,vec3(.22,.21,.16),tr*step(q.y,.82));c=mix(c,vec3(.045,.25,.19),crown);
  float g=.12+.11*n2(vec2(q.x*30.,5.));c=mix(c,vec3(.03,.22,.17)*(.5+n2(q*vec2(120.,60.))),(1.-smoothstep(-.02,.02,q.y-g)));
 }else if(s<4.5){ // 青い雨状の信号
  float x=q.x*95.,id=floor(x);float y=q.y*1.7+t*(.16+.3*h1(vec2(id,1.)))+h1(vec2(id,4.));
  c=vec3(.004,.012,.045)+vec3(.05,.27,1.05)*pow(fract(y),5.)*step(.35,h1(vec2(id,floor(y))))*(1.-smoothstep(.2,.45,abs(fract(x)-.5)));
 }else if(s<5.5){ // 色の升目
  vec2 id=floor(q*vec2(64.,28.));float v=h1(id+floor(t*.55+h1(id)*3.)),z=n2(id*.13+t*.1);
  c=mix(vec3(.02,.19,.62),vec3(.16,.62,.88),v);c=mix(c,vec3(.42,.78,.16),step(.58,z)*step(.3,v));c=mix(c,vec3(.93,.86,.35),step(.93,v));
 }else if(s<6.5){ // 二重らせん
  c=vec3(.02,.03,.032)+vec3(.02,.10,.12)*q.y;float x=(fract(q.x*2.)-.5)*3.2;
  for(int i=0;i<2;i++){float a=.17*sin(q.y*15.+t*.9+3.1416*float(i));c+=vec3(.12,1.,.38)*(.0045/(abs(x-a)+.004));}
  float y=q.y*22.;float r=.17*abs(sin(floor(y)/22.*15.+t*.9));c+=vec3(.06,.55,.42)*step(abs(x),r)*bar(fract(y)-.5,.08,.05);
 }else{ // 光る布と花野
  float band=fract(q.y*1.35-q.x*3.+t*.02);c=mix(vec3(.83,.66,.24),vec3(.45,.64,.13),n2(q*vec2(19.,9.)));
  c=mix(c,vec3(.10,.56,.80),smoothstep(.0,.03,band-.62)*(1.-smoothstep(.86,.89,band))*smoothstep(.35,.5,q.y));
  vec2 g=q*vec2(44.,19.);vec2 id=floor(g),f=fract(g)-.5;float on=step(q.y,.40+.09*n2(vec2(q.x*20.,3.)));
  vec3 fl=h1(id)>.55?vec3(.93,.12,.55):h1(id+2.)>.5?vec3(.52,.16,.85):vec3(.95,.52,.13);
  c=mix(c,vec3(.05,.21,.05),on);c=mix(c,fl,on*petal(f+.42*(vec2(h1(id+5.),h1(id+6.))-.5),5.,.25+.18*h1(id+8.)));
 }
 return c;
}
void main(){
 vec2 q=U;float t=clock/${LIFE_SPAN}.;float s=mod(floor(t),${LIFE_SCENES}.),f=smoothstep(.88,1.,fract(t));
 vec3 c;
 #ifdef SWAY
 // 端末の画面。円筒の場面に合わせた色と、蝶・花・葉の図。
 vec2 cell=floor(vec2(U.x,U.y*.5)),v=vec2(fract(U.x),fract(U.y*.5)*2.);
 if(K.x<.5){c=col*(.02+.05*sat(toolNormal.y));}
 else{
  float id=h1(cell),s1=s;
  vec3 a=s1<.5?vec3(.01,.07,.16):s1<1.5?vec3(.16,.55,.12):s1<2.5?mix(vec3(.62,.63,.66),vec3(.62,.13,.10),step(.6,id)):s1<3.5?vec3(.10,.50,.34):s1<4.5?vec3(.05,.20,.24):s1<5.5?vec3(.13,.24,.30):s1<6.5?vec3(.30,.72,.42):vec3(.02);
  float beat=.55+.45*sin(clock*.8+cell.x*.37+cell.y);
  vec2 e=(v-vec2(.5,.5))*vec2(.62,1.);
  c=a*(.4+.75*beat);
  float ico=id>.5?wing(e*2.1,.7+.3*sin(clock*3.+id*9.)):petal(e,5.,.27);
  c=mix(c,s1<.5?vec3(.05,.28,.5):id>.5?vec3(.05,.38,.62):vec3(.95,.85,.30),ico*.85);
  if(s1>6.5){
   // 終わりの場面は暗い地に丸い花(z1t5DKdIqQ0 6:50)。
   float l=length(e);vec3 h=id<.5?vec3(.86,.86,.80):id<.7?vec3(.80,.22,.50):id<.85?vec3(.88,.62,.14):vec3(.45,.68,.20);
   c=mix(vec3(.012,.020,.020),h*(.8+.2*cos(atan(e.y,e.x)*9.))*(.55+.45*beat),1.-smoothstep(.27,.30,l));
   c=mix(c,vec3(.70,.50,.10)*(.6+.4*beat),1.-smoothstep(.06,.08,l));
  }
 }
 #else
 c=frame(s,q);if(f>0.)c=mix(c,frame(mod(s+1.,${LIFE_SCENES}.),q),f);
 c*=.94*(.86+.14*sat(dot(normalize(toolNormal),normalize(cameraPosition-P))));
 #endif`+out
// --- 自然劇場の楕円スクリーン。z1t5DKdIqQ0 7:40〜12:20。
const nature=varying+air+noise+`
float crag(vec2 p){float a=.5,v=0.;for(int i=0;i<5;i++){float n=1.-abs(2.*n2(p)-1.);v+=a*n*n;p=mat2(1.62,1.17,-1.17,1.62)*p+3.1;a*=.5;}return v;}
vec3 view(float s,vec2 q){
 float t=clock;float x=q.x*9.;vec3 c;
 if(s<.5){ // 灰の星屑と等高の光の波
  c=vec3(.085,.09,.095)*(1.2-q.y*.5);
  for(int i=0;i<3;i++){float k=float(i);float y=.22+.11*k+.13*fbm(vec2(x*.8+k*3.+t*.03,k))+.05*sin(x*1.6+k*2.+t*.2);c+=vec3(.42,.44,.40)*(.0032/(abs(q.y-y)+.004));}
  vec2 g=vec2(x*26.+t*.4,q.y*62.);vec2 id=floor(g);c+=vec3(.75)*step(.90,h1(id))*(1.-smoothstep(.12,.34,length(fract(g)-.5)));
 }else if(s<1.5){ // 夕陽を受けた稜線
  c=mix(vec3(.93,.52,.20),vec3(.13,.28,.47),smoothstep(.34,.95,q.y));
  vec2 m0=vec2(q.x*41.,q.y*3.5);float r=1.05+1.35*crag(vec2(m0.x*.17,1.))+.42*crag(vec2(m0.x*.9,4.)),d=r-m0.y;
  vec2 e=vec2(m0.x*.62+m0.y*.22,m0.y*.55);float h=crag(e*1.3),h2=crag(e*1.3+vec2(.035,.02));
  float lit=sat(.42+(h-h2)*13.),snow=smoothstep(.0,.9,m0.y-.7);
  vec3 m=mix(vec3(.045,.05,.075),vec3(1.02,.70,.30),lit*(.35+.65*h));m=mix(vec3(.035,.065,.025)*(.5+1.6*h)+vec3(.20,.16,.05)*lit*h,m,snow);
  c=mix(c,m,smoothstep(0.,.03,d));
 }else if(s<2.5){ // 霧
  c=mix(vec3(.36,.42,.31),vec3(.62,.60,.63),q.y)*(.8+.35*fbm(vec2(x*.7-t*.05,q.y*2.)));
 }else if(s<3.5){ // 星の軌跡と湖を囲む等高線
  vec2 o=vec2(x-5.6,(q.y-1.25)*3.);float l=length(o);c=vec3(.03,.045,.21)+vec3(.55,.58,.9)*pow(n2(vec2(l*17.,atan(o.y,o.x)*1.4+t*.03)),9.);
  float r=.38+.20*fbm(vec2(x*.75,8.));float d=r-q.y;vec2 p=vec2(x-5.2,(q.y-.17)*8.);float e=length(p*vec2(1.,1.4));
  vec3 g=vec3(.015,.045,.012)+vec3(.52,.80,.27)*pow(.5+.5*sin(e*13.-2.*fbm(vec2(x*2.,q.y*7.))*6.),5.)*(.35+.65*exp(-e*.42));
  g=mix(g,vec3(.02,.04,.16)+vec3(.5,.55,.8)*pow(n2(vec2(e*30.,2.)),8.),1.-smoothstep(.5,.55,e));c=mix(c,g,smoothstep(0.,.012,d));
 }else if(s<4.5){ // 放射する青い粒
  vec2 o=vec2(mod(x,4.5)-2.25,(q.y-.5)*1.5);float a=atan(o.y,o.x),l=length(o);
  c=vec3(.01,.08,.32)+vec3(.12,.52,1.)*pow(n2(vec2(a*34.,l*4.-t*1.7)),4.)*2.1+vec3(.3,.6,.9)*exp(-l*4.)*.4;
 }else if(s<5.5){ // 砕ける水
  float a=fbm(vec2(x*1.3+t*.06,q.y*2.3-t*.12)),b=fbm(vec2(x*2.1-t*.05,q.y*4.+a*3.));
  c=vec3(.004,.05,.40)+vec3(.09,.55,1.05)*pow(1.-abs(2.*b-.95),6.)+vec3(.6,.85,.95)*pow(1.-abs(2.*a-.92),16.)*.75;
 }else{ // 木立
  c=mix(vec3(.10,.19,.06),vec3(.72,.80,.73),smoothstep(.25,.9,q.y)*(.5+.6*n2(vec2(x*2.,q.y*5.))));
  c=mix(c,vec3(.07,.22,.04)*(.5+1.2*n2(vec2(x*31.,q.y*47.))),smoothstep(.44,.62,fbm(vec2(x*4.+.04*sin(t*.7),q.y*7.))));
  for(int i=0;i<2;i++){float g=x*(1.6+1.9*float(i))+float(i)*2.3,id=floor(g);float w0=.055+.09*h1(vec2(id,2.));float d=abs(fract(g)-.3-.4*h1(vec2(id,5.))-.02*sin(q.y*5.+id));
   vec3 b=vec3(.10,.085,.065)*(.5+1.1*n2(vec2(g*24.,q.y*20.)));c=mix(b,c,smoothstep(w0,w0+.012,d));}
  c=mix(c,vec3(.12,.17,.05)*(.6+n2(vec2(x*40.,q.y*60.))),(1.-smoothstep(.10,.17,q.y)));
 }
 return c;
}
void main(){
 float t=clock/14.;float s=mod(floor(t),7.),f=smoothstep(.85,1.,fract(t));
 vec3 c=view(s,U);if(f>0.)c=mix(c,view(mod(s+1.,7.),U),f);
 c*=.95;`+out
// --- 未来劇場 13×2.4m。前半は手をかざす回路の升、後半は映像、最後に館名。
const future=varying+air+noise+`
uniform sampler2D atlas;
vec3 cells(vec2 m){
 vec3 c=vec3(0.);float k=1.;vec2 big=floor(m/vec2(.3,.3));
 float sub=h1(big)>.45?3.:h1(big+4.)>.5?2.:1.;vec2 g=m/(.3/sub),id=floor(g),f=fract(g);
 float v=h1(id+big*7.);vec2 z=f*(5.+floor(v*7.));vec2 zi=floor(z);
 float ic=.25+.75*step(.42,h1(zi+id*3.))*step(.1,fract(z.x))*step(.14,fract(z.y));
 float a=n2(m*.42+vec2(clock*.06,0.)),b=n2(m*.5+vec2(9.,clock*.05));
 vec3 hue=mix(vec3(.03,.17,.62),vec3(.72,.10,.72),smoothstep(.46,.66,a));hue=mix(hue,vec3(.10,.70,.22),smoothstep(.52,.70,b));hue=mix(hue,vec3(.06,.66,.80),smoothstep(.54,.74,n2(m*.38+21.)));
 // 触れた位置から広がる明るさ。来館者の位置は取得せず、自動で巡回する。
 vec2 hand=vec2(6.5+4.7*sin(clock*.31),1.2+.5*sin(clock*.53));float touch=exp(-dot(m-hand,m-hand)*1.6);
 c=hue*ic*(.30+1.25*v*v)*(.95+2.2*touch);
 c+=vec3(.75,.85,.9)*step(.972,h1(id+floor(clock*.8+v*4.)))*(.4+.8*touch);
 vec2 e=min(fract(m/.3),1.-fract(m/.3))*.3;float px=max(.0006,length(fwidth(m)));
 c+=vec3(.17,.21,.27)*max(bar(e.x,.0022,px),bar(e.y,.0022,px));
 return c;
}
vec3 film(float s,vec2 m){
 vec3 c=vec3(0.);float x=m.x,y=m.y/2.4;
 if(s<.5){ // 湖と針葉樹
  c=mix(vec3(.62,.82,.93),vec3(.24,.55,.86),y);float snow=.72+.18*fbm(vec2(x*1.1,3.));
  c=mix(c,mix(vec3(.30,.40,.50),vec3(.92,.95,.98),step(.42,fbm(vec2(x*3.,y*9.)))),smoothstep(0.,.01,snow-y));
  float tr=.34+.05*n2(vec2(x*1.4,1.)),g=x*3.6,id=floor(g),h=tr+.30*h1(vec2(id,1.)),d=abs(fract(g)-.5);
  c=mix(c,vec3(.02,.17,.12)*(.6+.9*n2(vec2(x*30.,y*30.))),smoothstep(0.,.015,(h-y)*.72-d*.33*(1.+.4*sin(y*90.))));
  c=mix(c,vec3(.03,.13,.10),step(y,tr)*step(.24,y));c=mix(c,vec3(.03,.42,.56)+vec3(.12,.2,.2)*n2(vec2(x*2.,y*60.+clock)),(1.-smoothstep(.24,.245,y)));
 }else if(s<1.5){ // 基板状の青い都市網
  vec2 p=vec2(x*.93+m.y*.45,m.y*1.1-x*.21);vec2 g=abs(fract(p*1.9)-.5),h=abs(fract(p*7.6+h1(floor(p*1.9)))-.5);
  c=vec3(.002,.012,.06)+vec3(.02,.25,.95)*(.012/(.5-max(g.x,g.y)+.012))*.55+vec3(.02,.16,.55)*step(.45,max(h.x,h.y))*step(.45,h1(floor(p*1.9)+2.));
  for(int i=0;i<5;i++){float a=float(i)*.52+.15;vec2 o=m-vec2(7.,1.1);float r=length(o-vec2(cos(a),sin(a)*.8)*2.);c+=vec3(.25,.65,1.)*(.010/(abs(r-2.)+.012))*smoothstep(-.4,.2,o.y+.3);}
 }else if(s<2.5){ // 地球と星
  c=vec3(.75)*step(.991,h1(floor(m*46.)));vec2 o=(m-vec2(5.3,1.28))/.82;float l=length(o);
  if(l<1.){float z=sqrt(1.-l*l);vec2 q=vec2(atan(o.x,z)*1.2+clock*.03,asin(o.y));float land=smoothstep(.45,.49,fbm(q*2.7+4.));
   c=mix(vec3(.015,.10,.42),mix(vec3(.10,.30,.08),vec3(.55,.38,.17),n2(q*6.)),land);c=mix(c,vec3(.85),smoothstep(.5,.66,fbm(q*3.6+vec2(9.,clock*.01))));c*=sat(dot(vec3(o,z),normalize(vec3(-.6,.5,.7))))*1.25+.02;}
  c+=vec3(.06,.25,.8)*exp(-abs(l-1.)*13.)*.5;
 }else{ // 赤と青の光点の奥行きと館名
  vec2 o=(m-vec2(6.5,1.25))*vec2(.5,1.);float l=max(.03,max(abs(o.x)*.62,abs(o.y)));float z=.55/l+clock*.35;
  float side=abs(o.x)*.62>abs(o.y)?o.y/l:o.x*.62/l;
  vec2 g=vec2(side*15.,z*7.);vec2 id=floor(g);float v=h1(id);float dotv=1.-smoothstep(.10,.33,length(fract(g)-.5));
  c=vec3(.004,.012,.05)+mix(vec3(.02,.27,1.25),vec3(1.2,.07,.10),step(.56,v))*dotv*step(.35,h1(id+2.))*(.25+1.6*smoothstep(.05,.9,l));
  c+=vec3(.02,.16,.55)*pow(abs(sin(side*47.)),14.)*.45*smoothstep(.12,.7,l)+vec3(1.,.5,.5)*.05/(length(m-vec2(6.45,1.95))+.09);
  vec2 q=(m-vec2(3.35,.33))/vec2(6.3,1.55);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture2D(atlas,vec2(q.x*.5,.5-q.y*.246+.0));c=mix(c,t.rgb*1.15,t.a);}
 }
 return c;
}
void main(){
 vec2 m=U*vec2(13.,2.4);float t=mod(clock,132.);vec3 c;
 if(t<56.)c=cells(m);else{float r=(t-56.)/19.,s=min(3.,floor(r)),f=s<3.?smoothstep(.9,1.,fract(r)):0.;c=film(s,m);if(f>0.)c=mix(c,film(min(3.,s+1.),m),f);}
 c*=.98;`+out
// --- 地形卓・壁の表示器・端末・絵画・透明表示器を一つの処理で分ける。
const panel=varying+air+noise+`
uniform sampler2D atlas;
void main(){
 vec2 q=U;vec3 c=vec3(0.);float k=floor(K.x+.5);float al=1.;
 if(k==0.){ // 地形卓。等高線と色相が中央から移る。
  vec2 p=(q-.5)*vec2(2.84,1.56);float h=1.05*exp(-dot(p-vec2(.12,.05),p-vec2(.12,.05))*1.7)+.32*fbm(p*2.3+3.);
  float px=max(.002,fwidth(h*19.));float line=bar(fract(h*19.)-.5,.16,px);
  float g=h+.28*sin(clock*.23);vec3 hue=mix(vec3(.015,.10,.95),vec3(.02,.85,.80),smoothstep(.12,.45,g));hue=mix(hue,vec3(.12,.95,.18),smoothstep(.42,.72,g));hue=mix(hue,vec3(1.,.04,.62),smoothstep(.72,1.12,g));
  c=hue*(.13+1.15*line);
 }else if(k==1.){ // 受付の青い表示。円環と斜線だけを確認できた。
  vec2 p=(q-vec2(.70,.52))*vec2(1.4,1.);c=vec3(.012,.03,.42)+vec3(.02,.06,.25)*q.y;
  c+=vec3(.55,.75,1.)*(bar(length(p)-.23,.012,.006)+bar(dot(p,vec2(.86,-.5)),.008,.006)*step(length(p),.31));
 }else if(k==2.){ // 橙と青を背にした二つの峰
  c=mix(vec3(.02,.06,.55),vec3(.85,.24,.10),(1.-smoothstep(.2,.62,q.x)));float a=.78-abs(q.x-.36)*2.4,b=.60-abs(q.x-.66)*2.3;
  c=mix(c,vec3(.22,.60,.88),smoothstep(0.,.01,b-q.y));c=mix(c,vec3(.88,.92,.97),smoothstep(0.,.01,a-q.y));
 }else if(k==3.){ // 個人の結果を読む端末
  float id=K.y,t=mod(clock+id*7.3,60.);float y=q.y;
  vec3 a=mix(vec3(.02,.27,.82),vec3(.80,.86,.98),smoothstep(.22,.55,y));
  for(int i=0;i<3;i++){float w0=.27-.055*float(i)+.018*sin(q.x*6.+clock*.7+float(i)*1.7+id);a=mix(a,vec3(.45,.82,.98),bar(y-w0,.0035,.004));}
  float r=length((q-vec2(.5,.165))*vec2(.5625,1.));a=mix(a,vec3(.96),1.-smoothstep(.052,.056,r));a=mix(a,vec3(.13,.24,.36),(1.-smoothstep(.030,.033,abs(q.x-.5)*.6+abs(y-.165)*1.5)));
  vec3 b=mix(vec3(.02,.55,.62),vec3(.72,.93,.92),smoothstep(.18,.40,y));float gx=q.x*22.,gi=floor(gx);
  float amp=.05+.05*h1(vec2(gi,id))+.27*exp(-sq((q.x-.76)*15.))+.06*exp(-sq((q.x-.32)*12.));
  b=mix(b,vec3(.03,.45,.62),step(.47,y)*step(y,.47+amp)*step(.12,q.x)*step(q.x,.88)*step(.25,fract(gx)));b=mix(b,vec3(.35,.72,.74),bar(y-.468,.002,.002)*step(.12,q.x)*step(q.x,.88));
  c=mix(a,b,smoothstep(38.,39.,t)*(1.-smoothstep(58.,59.,t)))*.92;
 }else if(k==4.){ // 二枚の絵の間を、絵具の濃淡に沿って移る。
  float id=K.y,t=clock/17.+id*.37;float s=floor(t),f=fract(t);
  float a=mod(id+s,8.),b=mod(id+s+1.,8.);vec2 z=vec2(q.x*.94+.03,(1.-q.y)*.96+.02);
  vec2 wob=.006*vec2(sin(clock*.9+q.y*17.),cos(clock*.7+q.x*13.));
  vec3 A=texture2D(atlas,(vec2(mod(a,4.),floor(a/4.))+z+wob)/vec2(4.,2.)).rgb,B=texture2D(atlas,(vec2(mod(b,4.),floor(b/4.))+z+wob)/vec2(4.,2.)).rgb;
  float brush=fbm(q*vec2(7.,12.)+id*5.)*1.05;c=mix(A,B,smoothstep(brush-.06,brush+.06,smoothstep(.70,1.,f)));
  c*=1.02+.07*(n2(q*vec2(260.,420.))-.5);
 }else if(k==6.){ // 軽食の献立画面。淡い水色の地だけを確認でき、読めない画面には品名を描かない。
  c=mix(vec3(.40,.74,.80),vec3(.60,.88,.91),q.y)*(.94+.06*smoothstep(0.,.08,min(q.x,1.-q.x)));
 }else if(k==7.){ // 読めた献立。K.y は明るさ
  c=texture2D(atlas,q).rgb*K.y;
 }else{ // 透明表示器の蝶と金の粒
  al=.10;c=vec3(.05,.055,.06);
  for(int i=0;i<5;i++){float j=float(i);vec2 o=vec2(.5+.40*sin(clock*(.13+.03*j)+j*2.1),.55+.33*sin(clock*(.19+.02*j)+j*1.3));vec2 d=(q-o)*vec2(1.77,1.)*7.5;
   float w0=wing(d,.35+.65*abs(sin(clock*5.+j)));vec3 h=j<2.?vec3(1.,.93,.74):j<4.?vec3(1.,.70,.82):vec3(.65,.92,1.);c=mix(c,h*1.25,w0);al=max(al,w0*.95);
   for(int m=0;m<4;m++){vec2 e=q-o-vec2(.03*sin(j*5.+float(m)*2.2+clock),-.02-.035*float(m));float s=1.-smoothstep(.002,.006,length(e*vec2(1.77,1.)));c+=vec3(1.,.72,.13)*s;al=max(al,s);}}
 }
 if(any(isnan(c)))c=vec3(0.);
 gl_FragColor=vec4(clamp(haze(c,P),0.,12.),al);
}`
const glass=varying+air+noise+`
void main(){
 vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);float e=pow(1.-abs(dot(n,v)),3.);
 gl_FragColor=vec4(haze(col*(.5+.5*e)+vec3(.05)*e,P),K.y+.38*e);
}`
const fly=varying+air+noise+`
void main(){
 float a=.35+.65*pow(.5+.5*sin(clock*(1.2+K.y*0.)+col.b*70.),2.);
 gl_FragColor=vec4(vec3(.95,1.05,.16)*a*1.9,1.);
}`
// --- 生命劇場の光の筋。K.x: 0=樹冠の縁から下りる筋 1=壁際から幹へ向かう筋 2=壁の灯 3=筋が床に落ちた光 4=昇降機前の光
const beam=varying+air+noise+`
uniform vec3 fall,rise,rim,pool;
void main(){
 vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
 float k=floor(K.x+.5),r=length(U-.5)*2.;vec3 c;
 if(k<1.5){
  float e=abs(dot(n,v));
  c=(k<.5?fall:rise)*.8*e*e*(.30+.70*U.y)*smoothstep(0.,.05,U.y)*(.62+.7*fbm(vec2(L.x+L.z,L.y-clock*.09)*.8))*smoothstep(.3,1.6,length(cameraPosition-P));
 }else if(k<2.5)c=rim*(.42*exp(-r*r*7.)+2.6*exp(-r*r*110.))*(1.-smoothstep(.8,1.,r));
 else c=(k<3.5?fall*.8:pool)*(1.-smoothstep(.30,1.,r));
 if(any(isnan(c)))c=vec3(0.);
 gl_FragColor=vec4(clamp(c,0.,8.),1.);
}`
// --- 自然劇場の床から上がる霧と、床の小さな四角い光。場面の番号は nature と同じ時計で求める。
const mist=varying+air+noise+`
void main(){
 float t=clock/14.,s=mod(floor(t),7.),f=fract(t),a=0.;vec3 c=vec3(0.);
 if(K.x<.5){
  float on=s<.5?0.:s<1.5?smoothstep(.50,.90,f):s<2.5?1.:s<3.5?1.-smoothstep(0.,.35,f):s<4.5?.45*smoothstep(0.,.2,f)*(1.-smoothstep(.7,1.,f)):0.;
  float x=abs(U.x-.5)*2.,w0=.42+.50*U.y;
  float d=fbm(vec2((L.x+L.z)*1.6+K.y,L.y*1.5-clock*.30))+.35*fbm(vec2((L.x-L.z)*3.1,L.y*3.4-clock*.55+K.y));
  a=on*.62*(1.-smoothstep(w0*.35,w0,x))*(1.-smoothstep(.18,1.,U.y))*smoothstep(.22,.72,d+.30*(1.-U.y))*smoothstep(.35,1.7,length(cameraPosition-P));
  vec3 A=vec3(.50,.47,.30),B=vec3(.46,.52,.46);
  c=s<1.5?mix(A,B,smoothstep(.85,1.,f)):s<3.5?B:vec3(.10,.32,.62);
 }else{
  float on=s<1.5?1.:s<2.5?1.-smoothstep(.8,1.,f):s>5.5?smoothstep(.9,1.,f):0.;
  vec2 e=abs(U-.5)*2.;float r=max(e.x,e.y);
  c=vec3(1.30,1.36,1.32);a=on*max(1.-smoothstep(.34,.42,r),.16*exp(-r*r*3.)*(1.-smoothstep(.7,1.,r)));
 }
 if(any(isnan(c)))c=vec3(0.);
 gl_FragColor=vec4(c,clamp(a,0.,1.));
}`
const sources={base,life,nature,future,panel,glass,fly,beam,mist}
// 場面ごとの布の色(rgb,強さ)と第二の色(rgb,山ごとの混ぜ方)、壁の色、光の筋。z1t5DKdIqQ0 2:00-7:00 の静止画から読んだ目安。
export const lifeLook=[
 {wall:[.02,.10,.24],cloth:[.10,.30,.78,1.0],other:[.10,.30,.78,0],fall:[0,0,0],rise:[0,0,0],rim:[.10,.35,1.6]},
 {wall:[.19,.13,.24],cloth:[.80,.64,.68,.9],other:[.80,.64,.68,0],fall:[0,0,0],rise:[0,0,0],rim:[.20,.20,.22]},
 {wall:[.10,.33,.16],cloth:[.55,.72,.18,1.0],other:[.80,.35,.55,1],fall:[0,0,0],rise:[0,0,0],rim:[.50,.70,.20]},
 {wall:[.26,.17,.36],cloth:[.78,.75,.66,1.0],other:[.78,.75,.66,0],fall:[.30,.34,.42],rise:[0,0,0],rim:[.30,.30,.32]},
 {wall:[.03,.06,.24],cloth:[.17,.15,.22,.8],other:[.17,.15,.22,0],fall:[0,0,0],rise:[0,0,0],rim:[1.5,1.6,1.8]},
 {wall:[.15,.13,.40],cloth:[.50,.47,.78,1.0],other:[.50,.47,.78,0],fall:[.34,.42,.60],rise:[.10,.20,.60],rim:[.12,.36,1.5]},
 {wall:[.07,.26,.14],cloth:[.24,.18,.19,.8],other:[.24,.18,.19,0],fall:[.45,.42,.10],rise:[0,0,0],rim:[.40,.40,.40]},
 {wall:[.42,.27,.24],cloth:[.84,.68,.68,1.0],other:[.84,.68,.68,0],fall:[.50,.50,.52],rise:[.55,.52,.50],rim:[.44,.42,.36]}
]
export function screen(name,uniforms,more={}){
 const {defines={},...rest}=more
 return new T.ShaderMaterial({name:'W02 '+name,defines,uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:sources[name],...rest})
}
