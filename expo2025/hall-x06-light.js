// X06 館内の配光と投影。色は公式展示画像、報道写真（2025年4月）、会期映像の同じ場面から採る。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {O,UA,UB,theatre,anima,windowRoom} from './hall-x06-plan.js'
const f=v=>Number(v).toFixed(5),v2=a=>`vec2(${f(a[0])},${f(a[1])})`
export const common=`
uniform float captureFloor;
vec2 planAt(vec3 p){vec2 d=p.xz-${v2(O)};return vec2(dot(d,${v2(UA)}),dot(d,${v2(UB)}));}
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),t=fract(p);t=t*t*(3.-2.*t);return mix(mix(hash(i),hash(i+vec2(1.,0.)),t.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),t.x),t.y);}
float cloudy(vec2 p){return noise(p)*.5+noise(p*2.13+7.)*.27+noise(p*4.31+3.)*.15+noise(p*8.7)*.08;}
float dayLevel(){return mix(1.,.055,max(night,after))*mix(1.,.62,dusk);}
`
const vectors='uniform sampler2D printA,printB;uniform vec4 cave,steps,globe,logo,mask0;uniform float show;uniform vec3 mood;\n'
// ANIMA!の投影。t は会期の歩行映像の経過秒（±10秒）。70秒未満は待機中。
const projection=`
// 縦長の折れ線。四辺のうち幾つかだけを光らせ、閉じた枠が並ばないようにする。
float outline(vec2 p,vec2 h,float w,float k){
 vec2 a=abs(abs(p)-h),l=1.-smoothstep(vec2(w*.5),vec2(w),a),in_=step(abs(p),h+w);
 float side=p.x<0.?step(.3,fract(k*7.3)):step(.42,fract(k*13.7)),cap=p.y<0.?step(.62,fract(k*29.1)):step(.38,fract(k*19.9));
 return max(l.x*in_.y*side,l.y*in_.x*cap);
}
float wires(vec2 p,float t){
 float s=0.,aa=max(fwidth(p.x),fwidth(p.y));
 for(int i=0;i<3;i++){
  float n=float(i),k=.55+.52*n;
  vec2 size=k*vec2(.78,1.55),q=p/size+vec2(n*3.7,n*1.9),c=floor(q),g=(fract(q)-.5)*size;
  float h=hash(c+n*9.),w=max(.009+.006*n,aa*1.1);
  float on=smoothstep(.4,.56,h+.12*sin(t*.31+h*40.));
  s+=outline(g,size*vec2(.18+.28*hash(c+2.),.2+.28*hash(c+5.)),w,hash(c+n+17.))*on*(.3+.7*hash(c+23.));
 }
 float column=floor(p.x*.93+.17),v=abs(fract(p.x*.93+.17)-.5)/.93;s+=(1.-smoothstep(.006,.011+aa,v))*.5*step(.45,hash(vec2(column,4.)));
 // 斜めに横切る淡い帯
 float d=p.x*.62-p.y*.78,m=floor(d/1.9);s+=(1.-smoothstep(.02,.03+aa,abs(d-(m+.5)*1.9)))*.42*step(.62,hash(vec2(m,floor((p.x*.78+p.y*.62)/1.3))));
 float dust=smoothstep(.985,1.,hash(floor(p*58.)+floor(t*1.7)));
 return s*.82+dust*.8;
}
vec3 spectrum(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}
float gaze(vec2 p,float open){
 float lid=.31*open*(1.-p.x*p.x/.55),e=abs(p.y)-lid,r=length(p);
 float rim=(1.-smoothstep(.02,.045,abs(e)))*step(abs(p.x),.76);
 float a=atan(p.y,p.x),iris=step(r,.255)*step(e,0.)*(.35+.65*step(.42,fract(a*4.6+sin(a*7.)*.3)));
 iris*=step(.095,r);float lash=(1.-smoothstep(.0,.03,abs(fract(p.x*7.)-.5)*.14))*step(0.,e)*step(e,.1)*step(0.,p.y)*step(abs(p.x),.6);
 return max(max(rim,iris),max(lash,step(r,.04)));
}
float eyes(vec2 p,float t,float k){vec2 q=p/k,c=floor(q),g=(fract(q)-.5)*1.7;float h=hash(c);return gaze(g,.35+.65*smoothstep(.03,.12,abs(fract(t*.19+h)-.5)))*step(.32,h);}
vec3 cells(vec2 p,float t,float k){
 vec2 q=p*k,c=floor(q);float best=9.,id=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),h=vec2(hash(c+o),hash(c+o+31.));vec2 v=o+.5+.42*sin(t*.55+6.28*h)-fract(q);v.y*=.74;float d=length(v);if(d<best){best=d;id=h.x;}}
 vec3 hue=mix(vec3(.13,.2,1.),mix(vec3(.05,.86,.62),vec3(1.,.13,.62),step(.55,fract(id*7.))),step(.36,id));
 return hue*((1.-smoothstep(.26,.36,best))*(.35+.65*smoothstep(.1,.22,best))+.35*(1.-smoothstep(.5,.62,best))*smoothstep(.44,.5,best));
}
float branch(vec2 p){float n=noise(p*1.4)+.5*noise(p*3.1+4.);return pow(1.-abs(fract(n*1.35)*2.-1.),13.);}
float streaks(vec2 p,float t,float k){float c=floor(p.x*k),h=hash(vec2(c,3.)),x=abs(fract(p.x*k)-.5);return (1.-smoothstep(.05,.16,x))*smoothstep(.25,1.,h)*(.35+.65*smoothstep(.2,1.,fract(p.y*.34+t*(.25+h*.4)+h*9.)));}
vec3 masks(vec2 p,float t,float k){
 vec2 q=p/k;q.y+=.12*sin(t*1.9+floor(q.x)*2.1);vec2 c=floor(q),g=fract(q);float h=hash(c+7.);
 float s=.72+.28*hash(c+3.);g=(g-.5)/s+.5;if(max(abs(g.x-.5),abs(g.y-.5))>.49)return vec3(0.);
 float n=floor(h*7.99),row=floor(n*.5),col=n-row*2.;vec2 base=mask0.xy+vec2(col*170./2048.,-row*160./2048.);
 return texture2D(printB,base+g*(mask0.zw-mask0.xy)).rgb;
}
float during(float t,float a,float b){return smoothstep(a-1.5,a+1.5,t)*(1.-smoothstep(b-1.5,b+1.5,t));}
vec3 picture(vec2 p,float t){
 if(t<0.)return vec3(.62,.72,.92)*wires(p,0.)*.4;
 if(t<71.)return vec3(.62,.72,.92)*wires(p,t)*(1.-smoothstep(66.,70.,t));
 vec3 c=vec3(0.);
 if(t<386.)c+=vec3(.92)*eyes(p+vec2(0.,.2*sin(t)),t,.52)*during(t,370.,386.);
 if(t>383.&&t<402.)c+=vec3(1.)*eyes(p+vec2(.4,-.55),t,2.6)*during(t,386.,400.);
 if(t>400.&&t<437.)c+=vec3(.95,.06,.02)*branch(p*2.1+t*.02)*during(t,404.,434.)*.8;
 if(t>432.&&t<452.)c+=mix(vec3(.05,.35,1.),vec3(.36,.75,1.),hash(floor(p.yy*17.)))*streaks(vec2(p.y+p.x*.22,p.x*.4),t,8.)*during(t,435.,450.);
 if(t>456.&&t<482.){float a=abs(p.x*.8)+abs(p.y-2.1)*.55;c+=(vec3(.42,.08,1.)*streaks(p,t,9.)+vec3(.95,.12,.6)*(1.-smoothstep(.02,.06,abs(fract(a*2.2-t*.5)-.5)))+vec3(.12,.2,1.)*streaks(vec2(p.y+abs(p.x)*.5,p.x),t,5.))*during(t,459.,480.);}
 if(t>477.&&t<554.)c+=(cells(p,t,1.7+smoothstep(500.,540.,t)*2.)+vec3(.05,.05,.3)*cloudy(p*2.+t*.1))*during(t,480.,550.);
 if(t>556.&&t<604.)c+=(vec3(.62,.012,.006)*(.35+.65*cloudy(p*1.6+vec2(0.,t*.15)))*during(t,560.,582.)+vec3(1.,.14,.06)*branch(p*1.7+vec2(3.,t*.03)))*during(t,560.,600.);
 if(t>602.&&t<634.)c+=masks(p+vec2(0.,.3),t,1.15)*step(.62,hash(floor((p+vec2(0.,.3))/1.15)))*during(t,606.,630.);
 if(t>627.&&t<724.)c+=(masks(p,t,.62)+masks(p+vec2(.3,.2),t,1.35)*.8+vec3(.02,.32,.2)*streaks(p,t,3.))*during(t,631.,720.);
 if(t>717.&&t<737.)c+=vec3(.1,.95,.62)*streaks(p,t,4.6)*during(t,720.,734.);
 if(t>731.&&t<747.)c+=vec3(1.,.77,.32)*smoothstep(.93,.99,hash(floor(p*23.)+floor(t*3.)))*during(t,734.,745.);
 if(t>742.&&t<767.)c+=mix(vec3(.3,.12,.7),vec3(.16,.42,1.),smoothstep(752.,756.,t))*streaks(p,t,11.)*during(t,745.,764.);
 if(t>761.&&t<788.)c+=(mix(vec3(.15,.85,.12),vec3(.95,.5,.08),smoothstep(.4,.62,cloudy(p*1.3+t*.07)))*(.2+.8*branch(p*1.25+t*.04))+vec3(.06,.42,.16)*cloudy(p*2.)*smoothstep(772.,776.,t))*during(t,764.,785.);
 if(t>782.&&t<798.)c+=mix(vec3(1.,.38,.05),vec3(.2,.18,1.),smoothstep(.42,.6,cloudy(p*1.1+4.)))*(.35+.8*cloudy(p*vec2(6.,1.6)+t*.4))*during(t,785.,796.);
 if(t>790.){vec2 g=vec2(fract(p.x/3.1+.5),(p.y-1.15)/1.28);if(g.y>0.&&g.y<1.)c+=vec3(.95)*texture2D(printB,logo.xy+g*(logo.zw-logo.xy)).r*smoothstep(793.,797.,t);}
 return c;
}
float houseLight(float t){return t<0.?1.:t<71.?1.-smoothstep(64.,70.,t):smoothstep(802.,812.,t);}
`
export function opaqueMaterial(light,shared){
 return new T.ShaderMaterial({vertexShader:vert,uniforms:{...light.uniforms,...shared},side:T.DoubleSide,vertexColors:true,fragmentShader:varying+air+common+vectors+projection+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 eye=normalize(cameraPosition-P),n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,eye)<0.)n=-n;
 vec2 q=planAt(P);
 float day=dayLevel();
 vec3 base=col;
 if(U.x>=2.)base*=texture2D(printB,vec2(U.x-2.,U.y)).rgb;
 else if(U.x>=0.)base*=texture2D(printA,U).rgb;
 bool lit=U.x<-1.5&&U.x>-2.5||U.x>=0.&&max(col.r,max(col.g,col.b))>1.02;
 bool shiny=U.x<-2.5&&U.x>-3.5||U.x<-8.5;
 float grain=noise(q*61.+P.y*37.);
 vec3 c;
 // 毎コマ動く投影の面。X02の落水と同じく透明度で後処理へ伝え、前のコマを混ぜる量を抑える。
 float moving=0.;
 vec2 rel=q-${v2(theatre.c)};float r=length(rel);
 vec2 an=q-${v2(anima.c)};an=vec2(an.x+an.y,an.y-an.x)*.70710678;
 vec2 wn=q-${v2(windowRoom.c)};wn=vec2(dot(wn,${v2(windowRoom.f)}),dot(wn,${v2(windowRoom.e)}));
 if(r<6.06&&P.y<4.72){
  // 照明卓の三つの場面。壁の赤紫と床の青、全体の青、装着説明時の白。
  float h=sat(P.y/4.6),ceilingPart=step(.5,-n.y)*step(4.4,P.y),flat_=smoothstep(.6,.9,n.y);
  float angle=atan(rel.y,rel.x);
  vec3 pink=mix(mix(vec3(.63,.23,.6),vec3(1.,.36,.42),smoothstep(.12,.55,h)),vec3(.78,.25,.52),smoothstep(.7,1.,h));
  pink*=.82+.18*cos(angle*2.+.6);
  pink=mix(pink,mix(vec3(.035,.025,.96),vec3(.43,.15,.6),smoothstep(1.7,5.3,r)),flat_*step(P.y,.3));
  pink=mix(pink,mix(vec3(.38,.17,.72),vec3(.56,.23,.62),smoothstep(1.,5.8,r)),ceilingPart);
  vec3 blue=mix(vec3(.2,.21,.98),vec3(.37,.38,1.05),smoothstep(.12,.5,h)*(1.-smoothstep(.75,1.,h)));
  blue=mix(blue,mix(vec3(.01,.012,1.05),vec3(.2,.2,.75),smoothstep(2.,5.4,r)),flat_*step(P.y,.3));blue=mix(blue,vec3(.22,.2,.93),ceilingPart);
  vec3 plain=vec3(.86,.875,.9)*(.74+.26*smoothstep(.0,.42,h)*(1.-.45*smoothstep(.6,1.,h)));plain*=mix(1.,.8,flat_*(1.-smoothstep(2.,5.5,r)));
  vec3 wash=pink*mood.x+blue*mood.y+plain*mood.z;
  float shape=.72+.28*abs(dot(n,normalize(vec3(.35,.82,.25))));
  if(P.y>.3&&P.y<1.2&&r<5.99)wash*=shape;
  // 棚の下と座の下の落ち影
  float under=smoothstep(4.6,5.06,r)*flat_*step(P.y,.1);wash*=1.-.33*under;
  c=base*wash*1.12;
  if(P.y<.1&&n.y>.5)c*=.93+.13*step(.86,hash(floor(q*58.)))+.05*grain;
  // 投影の線画は壁を一周。床の中央に球、周囲に足跡。
  if(mood.x>.02&&r>5.98&&P.y>2.1&&P.y<3.86){
   vec2 g=vec2(fract(angle*.1591549*1.+.13+time*.0006),(P.y-2.1)/1.76);
   // 反復と縁の継ぎ目では隣の版面が混じるため、手前で消す。
   vec2 f=min(g,1.-g);float inner=smoothstep(.002,.006,f.x)*smoothstep(.01,.04,f.y);
   c+=vec3(1.,.66,.68)*inner*texture2D(printB,cave.xy+g*(cave.zw-cave.xy)).r*mood.x*.62;
  }
  if(mood.x>.02&&P.y<.12&&n.y>.5){
   if(r<1.12)c+=vec3(.33,.72,1.25)*(1.-smoothstep(1.06,1.11,r))*texture2D(printB,globe.xy+(rel/2.3+.5)*(globe.zw-globe.xy)).r*mood.x;
   else if(r<4.5){float w=fract((angle+time*.004)*.9549297);vec2 g=vec2(w,(r-1.5)/2.9);if(g.y>0.&&g.y<1.)c+=vec3(1.08,.5,.78)*smoothstep(.012,.03,min(g.x,1.-g.x))*smoothstep(.01,.04,min(g.y,1.-g.y))*texture2D(printB,steps.xy+g*(steps.zw-steps.xy)).r*mood.x*.82;}
  }
  moving=step(.02,mood.x)*max(step(5.98,r)*step(2.05,P.y)*step(P.y,3.9),step(P.y,.12)*step(r,4.5)*step(.5,n.y));
  if(U.x< -4.5&&U.x> -5.5)c=mix(vec3(.12,.2,1.9),vec3(1.7,1.8,1.9),mood.z)*(.55+.45*sat(dot(eye,normalize(vec3(-rel.x,0.,-rel.y)))+.6));
  else if(shiny)c=base*wash*(.5+.7*pow(1.-abs(dot(n,eye)),2.));
 }else if(max(abs(an.x),abs(an.y))<4.46&&P.y<5.95){
  float house=houseLight(show),edge=max(abs(an.x),abs(an.y));
  float pathLight=0.;
  if(edge>3.1){float s=abs(an.x)>abs(an.y)?an.y:an.x;pathLight=.32+.68*pow(.5+.5*cos(s*2.05),1.6);}
  vec3 warm=vec3(1.05,.79,.5)*pathLight*house*(P.y<.2?1.2:.42*exp(-abs(P.y-.3)));
  vec2 uv=n.y>.5?an:vec2(abs(an.x)>abs(an.y)?an.y:an.x,P.y);
  vec3 lightOn=picture(uv,show);
  vec3 bounced=vec3(.012,.014,.02)+picture(floor(an*.6)+vec2(.3,2.1),show)*.012;
  float take=n.y>.5&&P.y<.2?(edge<3.12?.62:.3):.34;if(P.y>4.8)take=.05;
  c=base*(warm+bounced*2.)+lightOn*take*(.25+base*2.2);
  moving=step(P.y,4.8);
  if(U.x< -6.5&&U.x> -7.5)c=base*(show<0.||show<70.?1.:.85)*pow(sat(dot(eye,normalize(vec3(0.,-1.,0.)))+.35),2.);
  if(U.x< -7.5&&U.x> -8.5)c=base*house;
 }else if(max(abs(wn.x),abs(wn.y))<2.53&&P.y<4.6){
  // 映像面の赤い光と、大窓から入る外光。
  float s=mod(time,270.),on=smoothstep(8.,11.,s);
  vec3 from=vec3(wn.x,P.y-2.35,wn.y+1.82);float d=length(from);
  vec3 emit=mix(vec3(.05,.045,.055),mix(vec3(.8,.47,.2),vec3(.8,.2,.13),smoothstep(74.,80.,s)),on);emit=mix(emit,vec3(.17,.18,.34),smoothstep(147.,152.,s));
  float take=1.9/(1.+d*d*.2)*(.35+.65*sat(1.-abs(n.y)*.3));
  float outside=day*(.3+.95*smoothstep(-1.9,2.5,wn.y)*(1.-smoothstep(.2,4.5,P.y))*(.45+.55*sat(n.y)));
  float doorGlow=day*.4*exp(-1.9*length(vec2(wn.x+2.2,wn.y-1.25)))*step(P.y,2.4);
  c=base*(emit*take*.72+vec3(.88,.96,1.04)*(outside+doorGlow)+vec3(.065,.055,.04));
 }else if(q.x> -21.05&&q.y<15.6||q.x> -14.6&&q.x< -12.3&&q.y>23.&&q.y<25.95){
  // 劇場の二つの前室
  float n1=length(q-vec2(-19.8,12.2)),n2=length(q-vec2(-13.4,24.9)),n3=length(q-vec2(-20.45,14.3));
  float lamp=1.05/(1.+min(n1,min(n2,n3))*.75)*(.5+.5*smoothstep(0.,2.6,P.y)+.25*n.y);
  float door=day*.85*exp(-1.25*min(length(q-vec2(-21.,12.2)),length(q-vec2(-13.3,25.8))));
  c=base*(vec3(1.05,.98,.86)*lamp+vec3(.93,.98,1.04)*door);
 }else if(q.y<20.1&&(q.x+q.y< -18.5&&q.x< -36.4&&q.x> -40.45&&q.x-q.y> -58.7||q.y<14.8&&q.x< -25.3)){
  float left=step(q.x,-34.),d=left>.5?min(min(length(q-vec2(-38.9,17.6)),length(q-vec2(-38.2,18.3))),min(length(q-vec2(-39.2,18.5)),length(q-vec2(-38.5,19.1)))):min(length(q-vec2(-27.1,12.9)),length(q-vec2(-26.5,13.4)));
  float lamp=(left>.5?1.12:.75)/(1.+d*.7)*(.45+.55*smoothstep(-.1,2.3,P.y)+.35*sat(n.y));
  float door=day*.8*exp(-1.35*length(q-(left>.5?vec2(-37.7,19.25):vec2(-25.7,13.85))));
  c=base*(vec3(1.08,.97,.79)*lamp+vec3(.93,.98,1.04)*door);
 }else{
  // 屋根の下の開いた箱。開口に近いほど外光が入り、奥は展示灯が受け持つ。
  bool closed=q.x< -25.1&&q.x> -28.3&&q.y<26.3||q.x> -22.2&&q.x< -18.5&&q.y<26.6;
  bool tent=q.x> -4.9;
  float open=closed?0.:1.;
  float up=.62+.3*n.y+.14*dot(n,sun);
  float sky_=day*(closed?.17+.62*smoothstep(-.9,1.35,q.x< -24.?(q.x+26.785)*.977-(q.y-24.735)*.213:(q.x+20.35)*-.73+(q.y-24.74)*.684):tent?.98:.72);
  if(closed&&P.y>2.1)sky_*=.35;
  float lamp=tent?.05:closed?.78*(1.-smoothstep(.3,2.6,abs(P.y-1.1))):.5+.25*open*(1.-day);
  if(!closed&&!tent)lamp*=mix(.36,.8,max(night,after));
  c=base*(vec3(.96,.985,1.02)*sky_*up+vec3(1.05,.98,.87)*lamp*(.66+.34*n.y));
  if(tent)c+=base*vec3(.5,.68,.72)*.12*max(night,after);
 }
 if(shiny&&!(r<6.06&&P.y<4.72)){
  vec3 b=reflect(-eye,n);
  float band=.5+.5*sin(b.y*5.+b.x*3.1),soft=pow(sat(dot(b,normalize(vec3(.3,.85,.4)))),5.);
  c=base*(c/max(base,vec3(.02))*.34+vec3(.86,.9,.95)*(.13+.42*band*band+.95*soft)*(.35+.65*day));
  if(U.x< -8.5)c=base*(.3+.24*n.y+.85*band*band*sat(.7+b.y)+1.6*soft+.4*pow(1.-abs(dot(n,eye)),3.));
  else if(U.x> -3.5)c*=.94+.1*noise(vec2(P.y*3.,q.x*160.));
 }
 if(U.x< -5.5&&U.x> -6.5){vec2 k=abs(n.y)>.75?q:vec2(dot(P.xz,normalize(vec2(-n.z,n.x)+1e-5)),P.y);float s=cloudy(k*27.)*.6+cloudy(k*5.)*.5;c*=.86+.27*s;c*=1.-.07*smoothstep(.6,.86,noise(k*95.));}
 if(lit)c=base*(U.x>=0.?.98:1.);
 gl_FragColor=vec4(haze(c,P),1.-.86*moving);
}`})
}
// 色は通常の重ね方のまま、画面の透明度だけを下げて「動く画素」の印を残す。
export const veiled={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}
export function filmMaterial(light,shared){
 return new T.ShaderMaterial({vertexShader:vert,uniforms:{...light.uniforms,...shared},side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,blendEquation:T.AddEquation,
 fragmentShader:varying+air+common+vectors+projection+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 eye=normalize(cameraPosition-P);
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));float grazing=1.-abs(dot(n,eye));
 float weave=.86+.14*sin(U.x*620.);
 vec2 p=vec2(U.x+col.r*2.2,U.y);
 // 布の弛みで投影の線がわずかに揺れる。
 p.x+=.017*sin(U.y*4.1+U.x*2.+time*.6);p.y+=.02*sin(U.x*5.+time*.43);
 float house=houseLight(show);
 vec3 c=picture(p,show)*col.g*weave;
 // 天井の丸い灯が幕の上部へ落とす、下へ広がる暖色の形。
 float turn=(U.x+col.r*.6)/2.35,s=(fract(turn)-.5)*2.35,h=(U.y-3.05-.5*hash(vec2(floor(turn),6.)))/.8,cone=smoothstep(0.,.1,h+s*s*1.6)*(1.-smoothstep(.5,1.,h))*(1.-smoothstep(.1-.06*h,.21-.09*h,abs(s)))*step(.4,hash(vec2(floor(turn),3.)));
 c+=vec3(.92,.57,.27)*cone*house*.46*col.r;
 float veil=.035+.13*pow(grazing,3.);
 c+=vec3(.03,.036,.045)*veil*3.;
 // 幕が何枚も重なる所で白く飛ばないよう、明るい像ほど後ろの幕を隠す。
 float lum=max(c.r,max(c.g,c.b));c/=1.+.5*lum;
 gl_FragColor=vec4(c,veil+min(.6,lum*.42));
}`})
}
export function glassMaterial(light){
 return new T.ShaderMaterial({vertexShader:vert,uniforms:{...light.uniforms},side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,fragmentShader:varying+air+common+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 eye=normalize(cameraPosition-P),n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,eye)<0.)n=-n;
 float fres=.04+.96*pow(1.-sat(dot(n,eye)),5.),day=dayLevel();
 vec3 b=reflect(-eye,n);
 if(U.x< -3.5){
  // 大窓。外からは昼に空と広場が強く映り、館内からは淡い色硝子として抜ける。
  vec2 q=planAt(P),w=planAt(cameraPosition)-${v2(windowRoom.c)};
  float outside=step(2.5,dot(w,${v2(windowRoom.e)}));
  // 映り込みは空、広場の並木、舗装の三層。並木の上端は不ぞろいにして、地平線の直線を見せない。
  float tree=.05+.13*cloudy(vec2(atan(b.x,b.z)*6.,2.));
  vec3 mirror=mix(vec3(.27,.255,.235),vec3(.19,.2,.2),smoothstep(-.3,-.03,b.y))*day;
  mirror=mix(mirror,vec3(.075,.1,.085)*(.7+.6*noise(vec2(atan(b.x,b.z)*60.,b.y*50.)))*day,smoothstep(-.05,.0,b.y));
  mirror=mix(mirror,atmosphere(normalize(vec3(b.x,max(b.y,.03),b.z)))*.62,smoothstep(tree-.025,tree+.03,b.y));
  float a=mix(.13,mix(.64,.1,max(night,after)),outside)+fres*.6;
  gl_FragColor=vec4(haze(mix(vec3(.02,.032,.04)*day,mirror,sat(fres*1.6+outside*.44)),P),sat(a));return;
 }
 float line_=pow(sat(1.-abs(b.y-.52)*3.4),7.)+.6*pow(sat(1.-abs(b.x+.2)*3.),9.);
 vec3 c=col*(.25+.5*day)+vec3(.8,.9,.93)*(fres*.55+line_*.4)*(.42+.58*day);
 gl_FragColor=vec4(haze(c,P),sat(.055+fres*.6+line_*.24+col.r*.13));
}`})
}
export function screenMaterial(light,shared,clock,title,sheet,plates){
 return new T.ShaderMaterial({vertexShader:vert,uniforms:{...light.uniforms,printB:shared.printB,clockFace:{value:clock},title:{value:title},sheet:{value:sheet},plates:{value:plates}},side:T.DoubleSide,vertexColors:true,fragmentShader:varying+air+common+`
uniform sampler2D printB,clockFace,sheet;uniform vec4 title,plates[4];
vec3 plate(vec4 r,vec2 p,float turn,float zoom){
 vec2 g=vec2(p.x*cos(turn)-p.y*sin(turn),p.x*sin(turn)+p.y*cos(turn))/zoom*.5+.5,f=min(g,1.-g);
 return texture2D(sheet,r.xy+clamp(g,0.,1.)*(r.zw-r.xy)).rgb*smoothstep(0.,.02,min(f.x,f.y));
}
// 24時間分の太陽。171Å（橙）から304Å（赤）へ。黒点群の形は再構成で、観測画像そのものではない。
void main(){
 if(P.y<captureFloor)discard;
 vec3 eye=normalize(cameraPosition-P);
 float s=mod(time,270.);vec2 p=(U-.5)*2.;vec3 c=vec3(.017,.016,.02);
 float intro=1.-smoothstep(7.5,9.,s);
 if(intro>0.){vec2 g=vec2(p.x*.72+.5,p.y*2.3+.5);if(min(g.x,g.y)>0.&&max(g.x,g.y)<1.)c+=vec3(.86,.8,.9)*texture2D(printB,title.xy+g*(title.zw-title.xy)).r*intro;}
 float r=length(p),R=.83,on=smoothstep(8.,11.,s)*(1.-smoothstep(147.,150.,s)),red=smoothstep(74.,80.,s);
 vec3 low=mix(vec3(.38,.12,.008),vec3(.34,.008,.004),red),mid=mix(vec3(.98,.47,.05),vec3(.95,.07,.02),red),high=mix(vec3(1.35,1.03,.42),vec3(1.4,.72,.28),red);
 float spin=(s-10.)*.0016;
 if(r<R){
  float z=sqrt(R*R-r*r);vec3 v=vec3(p,z)/R;
  float lon=atan(v.x,v.z)+spin,lat=asin(clamp(v.y,-1.,1.));vec2 q=vec2(lon*1.15,lat);
  float n=cloudy(q*7.+vec2(0.,s*.012)),fine=cloudy(q*26.+n*3.+s*.02),fil=pow(1.-abs(noise(q*5.+n*2.2)*2.-1.),6.);
  float spots=0.;
  // 2025年6月24日21時の写真で明るい位置。経度・緯度・大きさ。
  vec3 field[7]=vec3[7](vec3(-1.12,.16,.13),vec3(-1.02,-.13,.09),vec3(-.52,-.33,.13),vec3(.06,-.31,.15),vec3(.3,-.36,.07),vec3(1.05,.3,.14),vec3(.92,-.18,.08));
  for(int i=0;i<7;i++){vec3 o=field[i];vec2 d=(vec2(lon-.1,lat)-o.xy)*vec2(1.,1.35);float l=length(d)/o.z,w=noise(vec2(atan(d.y,d.x)*4.+float(i)*9.,l*5.-s*.06));spots+=exp(-l*l*1.3)*smoothstep(.34,.86,w*.6+fine*.55)*1.7+exp(-l*l*3.)*.22;}
  float limb=pow(sat(1.-z/R),2.2);
  c=mix(low,mid,sat(-.02+n*.58+fine*.36-.34*fil+limb*.75));c=mix(c,high,sat(spots+smoothstep(.66,.84,n*.6+fine*.52)*.3));
  c*=.72+.3*sat(z/R*1.4);c=mix(c,c*on,1.);
 }else{
  float a=atan(p.y,p.x),d=(r-R)/.17,ray=.55+.45*noise(vec2(a*17.,r*4.+s*.01));
  c+=mid*exp(-d*4.4)*.62*ray*on;
 }
 // 画面中ほどに重なる観測時刻
 vec2 g=vec2(p.x/1.5+.5,(p.y+.02)/.19+.5);if(on>.01&&min(g.x,g.y)>0.&&max(g.x,g.y)<1.)c=mix(c,vec3(.98,.95,1.08),texture2D(clockFace,g).r*.86*on);
 vec2 dots=abs(fract(U*vec2(1050.))-.5);float near_=1.-smoothstep(.25,.7,max(fwidth(U.x),fwidth(U.y))*1050.);c*=mix(1.,.62+.75*(1.-smoothstep(.24,.46,max(dots.x,dots.y))),near_);
 c*=mix(.62,1.,pow(sat(abs(dot(eye,vec3(${f(UA[0]*windowRoom.e[0]+UB[0]*windowRoom.e[1])},0.,${f(UA[1]*windowRoom.e[0]+UB[1]*windowRoom.e[1])})))),.6));
 // 太陽の後に「夢洲の海の多様性」「いのちが生まれる7日間」。番組の順と長さは推定。
 if(s>150.){
  float a=smoothstep(150.,152.,s)*(1.-smoothstep(158.,160.,s)),b=smoothstep(159.,162.,s)*(1.-smoothstep(206.,209.,s)),d=smoothstep(210.,212.,s)*(1.-smoothstep(218.,220.,s)),e=smoothstep(219.,222.,s)*(1.-smoothstep(266.,269.,s));
  vec3 cell=plate(plates[1],p,(s-184.)*.006+.02*sin(s*.5),.92+.0016*(s-160.));
  c=plate(plates[0],p,0.,1.)*a+(cell*vec3(.62,.64,.8)+vec3(.17,.16,.145)*(1.-sat(max(cell.r,cell.b)*1.7)))*b+plate(plates[2],p,0.,1.)*d+plate(plates[3],p+vec2(0.,.01*sin(s*.8)),0.,1.02+.0012*(s-220.))*e*vec3(.55,.52,.72);
 }
 // 昼は大窓の外光で黒が灰色に浮く。
 c+=vec3(.125,.121,.118)*dayLevel()*(.75+.25*U.y);
 // 番組の替わり目だけ、前の画面を後処理に残さない。
 float swap=max(max(step(s,14.),step(265.,s)),max(step(72.,s)*step(s,82.),max(step(146.,s)*step(s,164.),step(205.,s)*step(s,225.))));
 gl_FragColor=vec4(haze(c*1.12,P),1.-.86*swap);
}`})
}
export function gogglesMaterial(light){
 return new T.ShaderMaterial({uniforms:{...light.uniforms,fade:{value:0}},transparent:true,depthWrite:false,...veiled,vertexShader:`
uniform float time,fade;varying vec3 P,N,L;
void main(){
 vec3 v=normalize(position);
 float w=.026*sin(v.x*5.+time*1.3)+.022*sin(v.y*6.3-time*1.1+v.z*3.)+.014*sin(v.z*11.+time*1.9);
 vec3 q=position*(.4+.6*smoothstep(0.,1.,fade))*(1.+w);L=v;
 vec4 world=modelMatrix*vec4(q,1.);P=world.xyz;N=normalize(v-.35*vec3(.026*5.*cos(v.x*5.+time*1.3),.022*6.3*cos(v.y*6.3-time*1.1+v.z*3.),.014*11.*cos(v.z*11.+time*1.9)));
 gl_Position=projectionMatrix*viewMatrix*world;
}`,fragmentShader:`varying vec3 P,N,L;uniform float fade;`+air+common+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 eye=normalize(cameraPosition-P),n=normalize(N);if(dot(n,eye)<0.)n=-n;
 float rim=pow(1.-sat(dot(n,eye)),2.2);vec3 b=reflect(-eye,n),t=refract(-eye,n,.75);
 float caustic=pow(sat(1.-abs(sin(t.x*9.+time*.7)+sin(t.y*8.-time*.5)+sin(t.z*7.))*.8),3.);
 float shine=pow(sat(dot(b,normalize(vec3(.3,.86,.2)))),42.)+pow(sat(dot(b,normalize(vec3(-.5,.74,-.3)))),80.);
 vec3 c=mix(vec3(.02,.36,.72),vec3(.18,.88,1.06),sat(rim+.35*caustic+.24*t.y+.2))+vec3(.9,1.,1.)*(shine*1.3+rim*.38);
 gl_FragColor=vec4(c,sat(.5+rim*.5+shine)*fade);
}`})
}
