// C11 館内の材質と照明。2025年7月7日の来場写真11枚を主に、2025年6月27日・9月7日・10月13日掲載の写真で色の幅を確認。
// 投光器の台数と光束は未公表。壁・床・展示物の写った色から、位置と広がりを近似している。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'

const common=varying+air+`
uniform float captureFloor;
vec2 spin(vec2 a){return vec2(-.99398867*a.x-.10948301*a.y,.10948301*a.x-.99398867*a.y);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);
}
float fb(vec2 p){return vn(p)*.53+vn(p*2.03+7.1)*.29+vn(p*4.1+3.7)*.18;}
float seam(float x,float w){
 float d=abs(fract(x+.5)-.5),a=fwidth(x);
 return (1.-smoothstep(w,w+a+.0001,d))*min(1.,w*3./(a+.0001));
}
// 7月7日12枚目の赤い題字の場面。上映の動きは再演しない。
vec3 screenTone(float z,float y){
 float u=clamp((-15.1-z)/9.,0.,1.),v=clamp(y/5.2,0.,1.);
 vec3 c=mix(vec3(1.,.31,.42),vec3(.86,.045,.16),smoothstep(.0,.95,u*.55+v*.35+.12*sin(u*4.+v*3.)));
 return mix(c,vec3(.70,.02,.13),.55*smoothstep(.35,.9,v-.3*u));
}
vec3 lamp(vec3 L,vec3 n,vec3 p,vec3 c,float r){
 vec3 d=p-L;float q=dot(d,d);
 return c*(.22+.78*max(0.,dot(n,d)/sqrt(q+.0001)))/(1.+q/(r*r));
}
// 船体の足元に並ぶ青い投光器。
float blueBar(vec3 L){
 float side=0.;
 if(L.z<-18.05)side=exp(-1.5*pow((fract((L.z+18.45)/2.2+.5)-.5)*2.2,2.));
 else if(L.z<-12.6)side=exp(-1.5*pow(L.z+16.9,2.))+.8*exp(-1.5*pow(L.z+14.2,2.));
 else side=exp(-1.3*pow(L.x-4.35,2.))+exp(-1.3*pow(L.x-2.3,2.));
 return side*exp(-.78*max(0.,L.y));
}
float dayDoor(){return (1.-max(night,after))*(1.-.45*dusk);}
bool inShop(vec3 L){return L.y<2.6&&((L.x>1.80&&L.z<-23.26)||(L.x>1.06&&L.z<-31.06));}
bool inCave(vec3 L){return L.y<2.62&&L.z<-30.9&&L.x>-1.55&&L.x<1.2;}
vec3 lightAt(vec3 L,vec3 n){
 float day=dayDoor();
 if(L.z>.02){
  // 庇の下の扉と踏み板。
  return mix(vec3(.31,.235,.22),vec3(.93,.93,.96),day)*(.82+.18*n.y);
 }
 if(inShop(L)){
  vec2 g=vec2((L.x-2.95)/1.45,(L.z+24.5)/1.75);
  vec2 c=fract(g+.5)-.5;
  float pool=exp(-5.5*dot(c,c));
  float down=max(n.y,0.),up=max(-n.y,0.),side=1.-abs(n.y);
  float t=.70+down*(.17+.13*pool)+side*(.075+.17*pool*smoothstep(.1,2.4,L.y))+up*.11;
  return vec3(1.02,.985,.915)*t;
 }
 if(inCave(L)){
  vec3 l=vec3(.64,.625,.585)*(.76+.24*n.y);
  l+=vec3(1.35,1.31,1.21)*(.35+.65*max(0.,dot(n,normalize(vec3(.42,.78,.46)))))*(.55*exp(-.9*pow(L.x-.35,2.)-.8*pow(L.y-1.7,2.)-1.6*pow(L.z+34.1,2.)));
  l+=vec3(.98,.95,.88)*exp(-1.15*pow(L.z+32.9,2.)-.55*pow(L.y-1.95,2.)-.25*pow(L.x+1.1,2.));
  l+=vec3(.04,.045,.42)*exp((L.z+31.)*1.35);
  return l;
 }
 float foyer=smoothstep(-13.2,-8.2,L.z),wall=1.-abs(n.y);
 vec3 l=mix(vec3(.17,.145,.20),vec3(.15,.14,.27),foyer);
 float upper=smoothstep(4.4,6.4,L.y);
 l*=1.-.42*upper;
 // 前室の白・青紫の投光。床は青、立ち面は紫へ寄る。
 l+=foyer*(1.-upper)*(vec3(.08,.12,.86)*max(n.y,0.)+vec3(.54,.52,.66)*wall*(.55+.45*max(n.x,0.))+vec3(.12,.09,.18)*max(n.z,0.));
 l+=lamp(L,n,vec3(-.03,1.855,-4.8),vec3(.34,.03,.04),1.25)*step(.97,distance(L,vec3(-.03,1.855,-4.8)));
 l+=lamp(L,n,vec3(.62,.10,-5.12),vec3(1.25,.98,.22),.42);
 // 織機と陶芸の作業灯。
 l+=lamp(L,n,vec3(-2.62,1.38,-6.33),vec3(1.75,1.22,.66),.42);
 l+=lamp(L,n,vec3(5.55,1.32,-10.45),vec3(3.3,3.15,2.85),.72);
 l+=foyer*(1.-upper)*wall*vec3(.72,.50,.52)*smoothstep(.4,4.5,L.x)*smoothstep(-6.,-10.,L.z);
 // 大型映像は幅のある光源。通路と向かいの船板に赤い光が回る。
 vec3 sp=vec3(-3.,clamp(L.y,.4,4.8),clamp(L.z,-24.1,-15.1));
 vec3 sd=sp-L;float sq=dot(sd,sd);
 l+=vec3(.80,.125,.215)*(.25+.75*max(0.,dot(n,sd)/sqrt(sq+.001)))/(1.+.11*sq)*step(-2.99,L.x);
 float near=L.z>-12.62?exp(-1.1*abs(L.z+12.45)):exp(-1.05*abs(L.x-(L.z<-18.?1.7:1.28)));
 if(L.x>.2&&L.z<-11.)l+=vec3(.025,.10,1.45)*blueBar(L)*near*(.4+.6*wall);
 if(n.y<-.5&&L.y>2.55&&L.y<3.&&L.x>1.05&&L.x<1.8)l+=vec3(.02,.13,1.2);
 // 屋根裏の青い照り返しと、左外壁の白い一灯。
 l+=vec3(.26,.24,.78)*smoothstep(6.95,7.05,L.y)*max(0.,-n.y);
 l+=vec3(1.5,1.55,1.4)*exp(-.8*pow(L.y-4.5,2.)-1.1*pow(L.z+27.6,2.))*step(L.x,-6.2);
 // 岩窟の暖色と、船体側から差す青。
 float rock=smoothstep(-25.2,-28.6,L.z);
 l+=rock*vec3(1.02,.88,.70)*(.24+.86*max(0.,dot(n,normalize(vec3(-.52,.62,.58)))));
 l+=rock*vec3(.05,.07,.62)*max(0.,n.x+.25*n.z)*(1.-smoothstep(2.8,4.4,L.y));
 // 上階奥の壁の白い照射。階上は公開範囲を確認できないため歩行対象外。
 if(L.z<-35.6&&L.y>3.){
  l+=vec3(2.6,2.7,2.35)*(exp(-1.1*pow(L.x+1.9,2.)-.8*pow(L.y-4.4,2.))+.7*exp(-1.3*pow(L.x-1.3,2.)-.9*pow(L.y-4.3,2.)));
 }
 if(L.y>4.85&&L.y<5.4&&n.y<-.5&&L.z<-11.)l+=vec3(1.02,.93,.61)*(.62+.38*exp(-.12*pow(L.z+15.4,2.)));
 // 昼だけ、開いた正面扉から外光が入る。
 l+=day*vec3(.82,.84,.90)*exp(.62*L.z)*exp(-.13*L.x*L.x)*(.25+.75*max(0.,n.y*.65+n.z*.55))*(1.-smoothstep(2.6,4.,L.y));
 return l;
}
`
const start=`
 if(P.y<captureFloor)discard;
 vec2 q=spin(P.xz-vec2(13.76433969,-295.21321106));
 vec3 L=vec3(q.x,P.y-.13,q.y);
 vec2 e=spin(cameraPosition.xz-vec2(13.76433969,-295.21321106));
 vec3 V=vec3(e.x,cameraPosition.y-.13,e.y)-L;
 float far=length(V);V/=far;
 vec2 m=spin(toolNormal.xz);
 vec3 n=normalize(vec3(m.x,toolNormal.y,m.y));
 if(dot(n,V)<0.)n=-n;
`
const surface=common+`
vec3 marble(vec2 p){
 vec2 q=vec2(.80*p.x-.60*p.y,.60*p.x+.80*p.y);
 float w=q.x*7.5+.55*fb(vec2(q.x*3.,q.y*2.2));
 float d=abs(fract(w)-.5)*2.;
 float vein=(1.-smoothstep(.015,.09,d))*smoothstep(.52,.74,vn(vec2(q.x*4.3,q.y*2.6)+3.));
 float d2=abs(fract(w*2.3+.4*vn(p*7.))-.5)*2.;
 vein+=.55*(1.-smoothstep(.02,.15,d2))*smoothstep(.55,.80,vn(vec2(q.x*9.,q.y*4.6)));
 float joint=max(seam(p.x/1.85,.0012),seam((p.y-1.83)/6.,.0004));
 return mix(vec3(.875,.862,.865),vec3(.60,.575,.60),clamp(vein,0.,1.)*.30)*(.965+.05*fb(p*.8))*(1.-.38*joint);
}
vec3 plank(vec2 p,vec3 tint,float board){
 float id=floor(p.y/board),r=h21(vec2(id,3.1));
 float g=fb(vec2(p.x*1.4+r*37.,p.y*34.))*.65+.35*vn(vec2(p.x*7.+r*11.,p.y*120.));
 float worn=smoothstep(.52,.80,fb(vec2(p.x*6.+r*19.,p.y*38.)));
 return tint*(.74+.34*g+.16*r)*(1.+.34*worn)*(1.-.62*seam(p.y/board,.022));
}
// 床の映り込み。球、三日月、円形表示、映像面、船体、岩窟を実際の位置で当てる。
vec3 mirror(vec3 o,vec3 r){
 vec3 c=vec3(.012,.012,.035);float T=60.;
 if(r.x<-.001){
  float t=(-3.-o.x)/r.x;vec3 q=o+r*t;
  if(q.z>-5.2&&q.z<-.1&&q.y<3.65){
   T=t;float k=distance(q.yz,vec2(1.87,-3.1));
   vec3 wall=mix(vec3(.05,.05,.16),vec3(.50,.47,.80),smoothstep(1.05,1.75,k));
   c=mix(c,wall,smoothstep(-5.2,-4.4,q.z)*smoothstep(3.65,1.2,q.y));
  }else if(q.z>-24.1&&q.z<-15.1&&q.y<5.2){T=t;c=screenTone(q.z,q.y)*.9;}
 }else if(r.x>.001&&o.z<-12.){
  float t=((o.z<-18.?1.72:1.3)-o.x)/r.x;vec3 q=o+r*t;
  if(t>0.&&q.y<3.4){T=t;c=vec3(.10,.045,.04)+vec3(.03,.12,1.3)*blueBar(q);}
 }
 if(r.z<-.001){
  if(o.z>-12.5){
   float t=(-12.5-o.z)/r.z;vec3 q=o+r*t;
   if(t<T&&q.x>1.4&&q.y<3.4){T=t;c=vec3(.07,.04,.05)+vec3(.03,.12,1.2)*blueBar(q);}
   t=(-8.-o.z)/r.z;q=o+r*t;
   if(t>0.&&t<T&&q.x>-3.3&&q.x<-.15&&q.y<4.25){T=t;c=mix(c,vec3(.17,.15,.27),smoothstep(-.15,-.9,q.x)*smoothstep(4.2,1.5,q.y));}
   t=(-4.8-o.z)/r.z;q=o+r*t;
   if(t>0.&&t<T){
    float a=distance(q.xy,vec2(.2,1.44)),b=distance(q.xy,vec2(.019,1.81));
    float on=smoothstep(1.50,1.32,a)*smoothstep(1.10,1.27,b);
    if(on>.0){T=t;c=mix(c,vec3(.70,.64,.80),on);}
   }
  }
  float t=(-29.9-o.z)/r.z;vec3 q=o+r*t;
  if(o.z<-8.&&t<T&&q.x<1.72&&q.x>-6.3&&q.y<4.6){T=t;c=mix(vec3(.72,.40,.20)*(.75+.3*vn(q.xy*2.3)),vec3(.03,.02,.035),smoothstep(1.4,4.5,q.y));c=mix(c,vec3(.52,.46,.36),smoothstep(-.45,-.2,q.x)*smoothstep(1.12,.87,q.x)*smoothstep(2.45,2.1,q.y));}
 }
 vec3 w=vec3(-.03,1.855,-4.8)-o;
 float s=dot(w,r);
 if(s>0.&&s<T+1.){
  float d=length(w-r*s);
  c=mix(c,vec3(.93,.06,.06),1.-smoothstep(.74,1.08,d));
 }
 return c;
}
void main(){`+start+`
 float kind=floor(U.x+.0005),f=clamp((U.x-kind-.03)/.9,0.,1.);
 vec3 base=col,glow=vec3(0.);
 float gloss=0.,rough=.5;
 vec2 w=vec2(L.x-L.z,L.y);
 if(kind<.5){
  base*=.985+.03*vn((abs(n.y)>.7?L.xz:w)*23.);
 }else if(kind<1.5){
  // 塗り床。青い照明を受けるが、塗料自体は淡い灰色。
  base*=.965+.05*fb(L.xz*2.3);gloss=.105;rough=.03;
 }else if(kind<2.5){
  base=marble(abs(n.x)>.93?vec2(L.z,L.y):vec2(L.x*1.2,L.y));gloss=.045;rough=.25;
 }else if(kind<3.5){
  base=plank(w,base,.145);gloss=.025;rough=.55;
  // 足元の投光器は板の凹凸を青く洗う。
  if(L.z<-12.){float bar=min(1.,blueBar(L));glow=vec3(.012,.050,.86)*(.18*bar+.82*bar*bar*bar)*(.55+.9*dot(base,vec3(.9)));}
 }else if(kind<4.5){
  base*=.95+.09*vn(w*11.);
 }else if(kind<5.5){
  // 岩肌。上から流れる縦筋、砂粒、横の層を重ねる。
  float a=fb(vec2(L.x*1.9+L.z*1.3,L.y*.55)),b=vn(vec2(L.x*21.+L.z*17.,L.y*17.)),k=fb(vec2(L.x*7.+L.z*5.,L.y*1.6));
  float sand=h21(floor(vec2(L.x+L.z*.7,L.y)*170.));
  float detail=1.-smoothstep(5.,14.,far);
  base*=.70+.30*a+.27*k+(.12*(b-.5)+.16*(sand-.5))*detail;
  n=normalize(n+detail*.23*vec3(b-.5,vn(vec2(L.y*19.,L.x*15.+L.z*13.))-.5,k-.5));
 }else if(kind<6.5){
  glow=base;base=vec3(0.);
 }else if(kind<7.5){
  // 赤い球。内側から照る斑と中央の継ぎ目。上に白紫の投光が映る。
  vec3 d=normalize(L-vec3(-.03,1.855,-4.8));
  vec2 g=vec2(atan(d.z,d.x)*3.7,d.y*4.9);
  float a=fb(g+.8*fb(g*1.7)),b=vn(vec2(atan(d.z,d.x)*31.,d.y*37.));
  float dark=smoothstep(.42,.86,a+.13*(b-.5));
  glow=mix(vec3(.95,.07,.085),vec3(.58,.016,.034),dark)*(.90+.16*b);
  glow+=vec3(.05,.03,.005)*smoothstep(.46,.28,a);
  glow*=1.-.27*exp(-pow((d.y-.06)/.045,2.))*(.6+.4*b);
  glow*=.70+.30*max(0.,dot(n,V));
  float hot=pow(max(0.,dot(reflect(-V,normalize(n+.10*(vec3(a,b,a)-.5))),normalize(vec3(-.28,.86,.42)))),9.);
  glow+=vec3(.42,.22,.62)*hot*(1.-.35*dark);
  base=vec3(.08,.01,.01);
 }else if(kind<8.5){
  // 三日月は樹脂の皺と銀紫のむら。下端の黄色い灯が透ける。
  float a=fb(L.xy*5.3+.7*fb(L.xy*9.)),b=fb(L.xy*19.+L.z*9.),c=vn(vec2(L.x*61.+L.y*23.,L.y*57.-L.x*17.));
  float fold=smoothstep(.52,.71,b)*.65+.35*smoothstep(.62,.86,c);
  base=mix(vec3(.80,.77,.84),vec3(.97,.94,.95),fold)*(.84+.24*a);
  glow=vec3(.17,.115,.05)*(.62+.45*smoothstep(.35,.75,a))*(.35+.65*smoothstep(2.1,.1,L.y));
  gloss=.08;rough=.3;
 }else if(kind<9.5){
  gloss=.22;rough=.35;
 }else if(kind<10.5){
  float x=abs(n.x)>.6?L.z:L.x,id=floor(x/.19);
  base*=(.68+.46*fb(vec2(x*33.+id*7.,L.y*1.1+h21(vec2(id,1.))*9.))+.22*h21(vec2(id,4.)))*(1.-.42*seam(x/.19,.009));
 }else if(kind<11.5){
  float x=abs(n.x)>.6?L.z:L.x;
  float panel=max(seam(x/1.22,.0022),seam((L.y-1.32)/9.,.0004));
  base*=(.83+.26*fb(vec2(x*1.5,L.y*47.))+.07*vn(vec2(x*3.,L.y*190.)))*(1.-.45*panel);gloss=.03;
 }else if(kind<12.5){
  base*=.95+.07*fb(L.xz*2.7)+.035*vn(L.xz*31.);gloss=.02;rough=.4;
 }else if(kind<13.5){
  glow=screenTone(L.z,L.y);base=vec3(0.);
 }else if(kind<14.5||(kind>17.5&&kind<18.5)){
  // モザイク硝子のランプ。色硝子の小片と目地。
  vec2 g=vec2(f*20.,U.y*9.);g.x+=.5*mod(floor(g.y),2.);
  vec2 c=floor(g);float r=h21(c+floor(col.r*97.)),k=mod(c.x+c.y*2.,5.);
  vec3 bit=k<1.?vec3(.93,.91,.85):k<2.?mix(col,vec3(.88,.62,.18),.6):col*(.72+.55*r);
  vec2 d=abs(fract(g)-.5);float a=max(fwidth(g.x),fwidth(g.y));
  float edge=smoothstep(.36,.45,max(d.x,d.y))*(1.-smoothstep(.5,1.6,a));
  base=bit*(1.-.68*edge);gloss=.10;
  if(kind>17.)glow=mix(bit,vec3(1.,.80,.48),.34)*(1.-.72*edge)*(.72+.5*sin(U.y*3.14));
 }else if(kind<15.5){
  // 陶器の釉。花弁の帯と縁線は焼き物の写真にある構成で、図柄一枚ずつの複写ではない。
  float a=f*6.2832,r=U.y;
  float petals=smoothstep(.12,.30,abs(sin(a*4.))*smoothstep(.0,.22,.5-abs(r-.5))-.36*abs(r-.52)*2.);
  float sprig=step(.63,vn(vec2(a*5.4,r*17.)));
  vec3 inkA=vec3(.10,.22,.58),inkB=vec3(.72,.12,.10);
  float on=step(.985,max(col.r,max(col.g,col.b)));
  base=mix(col,mix(inkA,inkB,step(.5,fract(a*.636+.25))),on*(.80*petals*sprig));
  base=mix(base,inkA,on*(1.-smoothstep(.02,.05,abs(r-.93)))*.85);
  gloss=.11;rough=.12;
 }else if(kind<16.5){
  // 銀色の折り目がある断熱ダクト。
  float a=vn(vec2(L.x*17.+L.y*23.,L.z*19.)),b=vn(vec2(L.z*43.+L.x*31.,L.y*37.));
  n=normalize(n+.65*(vec3(a,b,vn(L.xz*29.))-.5));gloss=.35;rough=.25;base*=.62+.8*pow(a,3.);
 }else if(kind<17.5){
  // 織物の細かな畝。
  base*=.90+.16*vn(w*61.)+.07*sin(w.x*210.)*(1.-smoothstep(.002,.012,fwidth(w.x)));
 }
 vec3 light=lightAt(L,n);
 float contact=1.-.34*exp(-6.*max(0.,L.y))*(1.-abs(n.y));
 vec3 result=base*light*contact+glow;
 float mu=max(0.,dot(n,V)),fres=pow(1.-mu,5.);
 if(kind>.5&&kind<1.5&&L.z<.02){
  vec3 r=reflect(-V,normalize(vec3(.010*(vn(L.xz*9.)-.5),1.,.010*(vn(L.zx*9.+4.)-.5))));
  // 展示物の足元の影。写真では三日月の下と什器の下だけが落ちる。
  float under=1.-.50*exp(-3.6*pow(max(0.,abs(L.x-.2)-.75),2.)-9.*pow(L.z+4.95,2.));
  result=result*under+(gloss+.62*pow(1.-mu,4.))*mirror(vec3(L.x,0.,L.z),r);
 }else if(gloss>0.){
  vec3 r=reflect(-V,n);
  vec3 env=lightAt(L,r)*mix(.42,.16,rough);
  if(inShop(L)){
   vec2 g=vec2((L.x+r.x*1.4-2.95)/1.45,(L.z+r.z*1.4+24.5)/1.75),c=fract(g+.5)-.5;
   env+=vec3(1.,.95,.84)*step(.2,r.y)*exp(-dot(c,c)*mix(130.,22.,rough))*(1.2-rough);
  }
  result+=(gloss+(1.-gloss)*fres*.45)*env;
 }
 gl_FragColor=vec4(haze(result,P),1.);
}`
const printed=common+`
uniform sampler2D map;
void main(){`+start+`
 vec4 t=texture2D(map,U);
 // 頂点色が1を超える面は自発光。残りは館内の照明を受ける。
 float self=step(1.5,col.r);
 vec3 tint=mix(col,col-1.,self);
 #ifdef INK
  if(t.a<.02)discard;
  vec3 result=tint*mix(lightAt(L,n),vec3(1.),self);
  gl_FragColor=vec4(haze(result,P),t.a);
 #else
  vec3 result=t.rgb*tint*mix(lightAt(L,n),vec3(1.),self);
  gl_FragColor=vec4(haze(result,P),1.);
 #endif
}`
export function surfaceMaterial(light){
 return new T.ShaderMaterial({uniforms:{...light.uniforms},vertexShader:vert,fragmentShader:surface,vertexColors:true,side:T.DoubleSide})
}
export function printMaterial(light,map,ink=false){
 const m=new T.ShaderMaterial({defines:ink?{INK:1}:{},uniforms:{...light.uniforms,map:{value:map}},vertexShader:vert,fragmentShader:printed,vertexColors:true,side:T.DoubleSide})
 if(ink){m.transparent=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2}
 return m
}
