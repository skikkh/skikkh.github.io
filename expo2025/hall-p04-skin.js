// P04 の材質。finish の4成分目で、左官、織物、丸太、砂、上映面などを一つの材に描き分ける。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
export const K={matte:0,wood:1,mud:2,coat:3,lamp:4,screen:5,print:6,floor:7,metal:8,rope:9,weave:10,felt:11,log:12,desert:13,dome:14,sand:15,mirror:16,black:17,white:18,scale:19,sea:20,cloth:21,string:22,back:23,mat:24,glass:25,word:26,bottle:27,grain:28}
const common=air+`
 uniform float captureFloor,strike04;
 uniform sampler2D ink04;
 varying vec3 P;
 varying vec2 W;
 varying vec4 F;
 float sq04(float x){return x*x;}
 float hash04(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.13);}
 float noise04(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash04(i),hash04(i+vec2(1.,0.)),f.x),mix(hash04(i+vec2(0.,1.)),hash04(i+vec2(1.,1.)),f.x),f.y);}
 float fbm04(vec2 p){return .5*noise04(p)+.27*noise04(p*2.03+7.1)+.15*noise04(p*4.1+3.7)+.08*noise04(p*8.3+1.9);}
 // 地層の三つの境。左の扉側から右へ下端が上がる（施工写真の実測比）。
 vec3 beds04(float s){return vec3(1.77+.035*sin(s*2.1+.6)+.03*noise04(vec2(s*5.,2.)),.76+.105*s+.05*sin(s*1.7+.4)+.025*noise04(vec2(s*7.,9.)),max(-.2,(s-1.25)*.215+.045*sin(s*1.35)));}
 float relief04(vec2 p){
  vec3 b=beds04(p.x);
  float g=(noise04(p*83.)-.5)*.0032;
  if(p.y>b.x)return .011+g*.65;
  if(p.y>b.y){
   // 鏝で縦に引いた筋と、横に短く千切れた不揃いな欠け。
   float stroke=noise04(vec2(p.x*31.+1.4*noise04(p*4.),p.y*3.7));
   float chip=smoothstep(.63,.76,noise04(vec2(p.x*21.+2.2*noise04(p*8.),p.y*61.)))*smoothstep(.30,.62,noise04(p*vec2(4.3,6.1)+3.));
   return .0015+.0048*smoothstep(.30,.66,stroke)-.0085*chip+g*1.5;
  }
  if(p.y>b.z){
   float t=(p.y-b.z)/max(.1,b.y-b.z);
   float wave=t*9.3+.75*noise04(vec2(p.x*1.35,t*2.7))+.22*noise04(vec2(p.x*5.7,t*9.));
   return .017*pow(1.-abs(fract(wave)*2.-1.),3.2)-.004+g;
  }
  return .004+g*1.2;
 }
 vec3 tone04(vec2 p){
  vec3 b=beds04(p.x);
  float lamp=exp(-sq04((fract(p.x/1.08+.24)-.5)*2.35));
  float top=smoothstep(1.25,2.55,p.y);
  vec3 c=mix(vec3(.30,.082,.043),vec3(.56,.17,.062),smoothstep(.05,1.7,p.y));
  if(p.y>b.x)c=vec3(.655,.226,.075);
  c=mix(c,vec3(1.03,.405,.083),top*(.35+.65*lamp)*(1.-.68*smoothstep(2.60,2.77,p.y)));
  if(p.y<b.z)c*=.86;
  return c+vec3(.62,.32,.075)*exp(-max(0.,p.y-.05)*8.5)*.42;
 }
 float line04(float x,float w){float a=abs(fract(x+.5)-.5),d=max(.0005,fwidth(x));return clamp((w-a)/d+.5,0.,1.)*min(1.,2.*w/d);}
 vec3 weave04(float t){
  // 上から暗紫、藤、青、紺、青、藤、暗紫。会期中に最も多く写る投影の配色。
  vec3 c=vec3(.095,.032,.105);
  c=mix(c,vec3(.31,.145,.56),smoothstep(.085,.13,t));
  c=mix(c,vec3(.50,.40,.91),smoothstep(.20,.24,t));
  c=mix(c,vec3(.085,.17,.83),smoothstep(.325,.35,t));
  c=mix(c,vec3(.014,.011,.047),smoothstep(.405,.425,t));
  c=mix(c,vec3(.11,.26,1.02),smoothstep(.55,.57,t));
  c=mix(c,vec3(.46,.43,.94),smoothstep(.70,.735,t));
  c=mix(c,vec3(.23,.095,.46),smoothstep(.80,.84,t));
  return mix(c,vec3(.085,.027,.10),smoothstep(.915,.95,t));
 }
 float peaks04(float a,float n){
  float v=.31*noise04(vec2(a*1.7+n,n))+.23*noise04(vec2(a*4.1,n+4.))+.08*noise04(vec2(a*13.,n+8.))+.032*noise04(vec2(a*39.,n+2.));
  return v*(.42+.93*smoothstep(.35,.7,noise04(vec2(a*.92+n*3.,11.))));
 }
 float stars04(vec2 p){
  vec2 i=floor(p),f=fract(p)-.5;float h=hash04(i);
  vec2 o=vec2(hash04(i+7.),hash04(i+19.))*.7-.35;
  float w=max(.055,length(fwidth(p))*.6);
  return step(.80,h)*(.25+.75*hash04(i+3.))*exp(-dot(f-o,f-o)/(w*w))*min(1.,.0062/(w*w));
 }
 vec3 night04(float a,float y){
  float t=clamp((y-.25)/2.72,0.,1.);
  vec3 c=mix(vec3(.055,.34,.90),vec3(.008,.063,.50),pow(t,.72));
  float beam=pow(max(0.,.5+.5*cos(a*8.)),5.);
  c+=vec3(.11,.25,.36)*beam*exp(-sq04((y-1.22)*1.45));
  c+=vec3(.72,.88,1.)*(stars04(vec2(a*48.,y*9.))+.7*stars04(vec2(a*91.+3.,y*17.4)))*smoothstep(.85,1.3,y);
  float seam=smoothstep(2.45,3.1416,a),far=.62+mix(peaks04(a+4.3,3.),peaks04(a-1.9832,3.),seam),near=.47+1.32*mix(peaks04(a,1.),peaks04(a-6.2832,1.),seam);
  float e=max(.004,fwidth(y));
  c=mix(c,vec3(.034,.185,.55)*(.85+.4*noise04(vec2(a*21.,y*8.))),1.-smoothstep(far-e,far+e,y));
  float strata=.62+.52*noise04(vec2(a*17.,y*23.))+.27*noise04(vec2(a*63.,y*11.));
  c=mix(c,vec3(.022,.092,.31)*strata,1.-smoothstep(near-e,near+e,y));
  float ground=.43+.035*mix(noise04(vec2(a*3.,5.)),noise04(vec2(a*3.-18.85,5.)),seam);
  return mix(c,vec3(.082,.36,.86)*(.76+.3*noise04(vec2(a*9.,y*31.))),1.-smoothstep(ground-e,ground+.03+e,y));
 }
 vec4 print04(vec2 uv){return texture2D(ink04,uv);}
 // 光沢のある天井。写り込む相手を壁、棚、織物、丸太の解析形に限り、その場で交点を求める。
 vec3 reflect04(vec3 q,vec3 r){
  float best=30.;vec3 c=vec3(.018,.012,.010);
  vec3 h;float t;
  bool room=q.x>54.6;
  if(room&&r.x<-.001){t=(55.-q.x)/r.x;h=q+r*t;if(t>0.&&t<best&&h.y>0.&&h.z>2.1&&h.z<7.){best=t;c=tone04(vec2(h.z-1.95,h.y));}
   t=(54.95+.62*(q.z-8.7)-q.x)/(r.x-.62*r.z);h=q+r*t;if(t>0.&&t<best&&h.y>0.&&h.z>8.1&&h.z<10.4){best=t;c=tone04(vec2((h.z-8.1)*1.25+.2,h.y));}}
  if(room&&r.x>.001){t=(60.1-q.x)/r.x;h=q+r*t;if(t>0.&&t<best&&h.y>0.&&h.z>.5&&h.z<13.){best=t;float m=1.78-.55*smoothstep(6.,12.,h.z)-.3*(1.-smoothstep(1.4,3.6,h.z));float d=(h.y-m)/1.05+.5;c=d>0.&&d<1.?weave04(d)*.8:vec3(.42,.19,.055)*exp(-h.y*.75);}}
  if(!room&&r.x>.001){t=(54.2-q.x)/r.x;h=q+r*t;if(t>0.&&t<best&&h.y>0.&&h.z>2.2&&h.z<6.95){best=t;float s=fract((h.y-.93)/.43);c=mix(vec3(.31,.07,.035),vec3(.56,.31,.13),h.y>.9?smoothstep(.86,.93,s):.2);c*=.55+.35*noise04(h.zy*vec2(9.,13.));c+=vec3(.9,.62,.27)*exp(-h.y*13.);}}
  if(!room&&r.x<-.001){t=(52.1-q.x)/r.x;h=q+r*t;if(q.x>52.1&&t>0.&&t<best&&h.y>0.&&h.y<1.&&h.z>4.4&&h.z<9.8){best=t;c=vec3(.52,.26,.09)*(.4+h.y)+vec3(1.,.67,.22)*exp(-sq04((h.y-.93)*17.));}}
  vec2 o=q.xz-vec2(55.,19.3);float a=dot(r.xz,r.xz),b=dot(o,r.xz),k=b*b-a*(dot(o,o)-30.8);
  if(a>.0001&&k>0.){t=(-b-sqrt(k))/a;h=q+r*t;if(t>0.&&t<best&&h.y>0.){float w=atan(h.x-55.,19.3-h.z);if(w<-.3)c=vec3(.50,.29,.12)*(.42+.58*abs(sin(w*21.)))*(.35+.4*h.y);else if(w>.3)c=mix(vec3(.022,.016,.012),vec3(.66,.52,.29),exp(-sq04((h.y-1.36)*7.)));else c=vec3(.012,.02,.06);}}
  return c;
 }
`
export function skin(light,ink,strike,glass=false){
 const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,depthWrite:!glass,
  uniforms:{...light.uniforms,ink04:{value:ink},strike04:strike},
  vertexShader:`
   attribute vec4 finish;
   varying vec3 P;varying vec2 W;varying vec4 F;
   void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;W=uv;F=finish;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:common+`
  void main(){
   if(P.y<captureFloor)discard;
   vec2 o=P.xz-vec2(160.82603,-79.11242);
   vec3 Q=vec3(dot(o,vec2(-.9772918,.211898)),P.y,dot(o,vec2(.211898,.9772918)));
   vec3 G=cross(dFdx(P),dFdy(P)),V=normalize(cameraPosition-P);G/=max(length(G),1e-14);
   if(dot(G,V)<0.)G=-G;
   vec3 N=vec3(dot(G.xz,vec2(-.9772918,.211898)),G.y,dot(G.xz,vec2(.211898,.9772918)));
   vec3 E=vec3(dot(V.xz,vec2(-.9772918,.211898)),V.y,dot(V.xz,vec2(.211898,.9772918)));
   float k=floor(F.w+.5),e=max(night,smoothstep(.12,.89,after)),day=1.-e;
   vec3 base=F.rgb/255.,c=base;
   float r=length(Q.xz-vec2(55.,19.3));
   bool cinema=r<5.4&&Q.y<4.8,upper=Q.y>3.16&&Q.z<7.;
   bool bath=Q.x>51.68&&Q.y>3.16&&Q.z<5.4&&Q.z>.85;
   // 区画ごとの基調。展示室は低い位置の間接光、円形劇場は青い天空と橙の床灯。
   vec3 L=vec3(.62,.40,.205)*(.66+.22*N.y+.10*N.x);
   if(Q.x>54.97+step(8.,Q.z)*clamp((13.8-Q.z)*.2,0.,.62)&&!cinema)L=vec3(.46,.29,.165)*(.68+.26*N.y);
   if(cinema)L=mix(vec3(.085,.16,.47),vec3(.95,.42,.17),smoothstep(.45,.98,N.y)*(1.-smoothstep(1.4,5.,length(Q.xz-vec2(56.1,18.2))))*.72);
   else if(bath)L=vec3(.93,.90,.84)*(.80+.13*N.y+.07*N.z);
   else if(upper)L=vec3(.55,.35,.17)*(.60+.24*N.y);
   float porch=smoothstep(-.4,1.1,Q.z)*exp(-max(0.,Q.z-2.05)*.62)*step(Q.y,3.);
   porch*=max((1.-smoothstep(.7,1.55,abs(Q.x-55.65))),(1.-smoothstep(.7,1.55,abs(Q.x-53.07))));
   L+=vec3(.60,.64,.66)*porch*day*.72;
   if(Q.z<2.09&&Q.z>-2.&&Q.y<3.04&&Q.x>51.83&&Q.x<56.9)L=mix(vec3(.33,.27,.20),vec3(.60,.62,.63),day)*(.72+.3*N.y);
   float gleam=pow(max(0.,1.-abs(dot(N,E))),4.),alpha=1.;
   vec2 face=abs(N.y)>.7?Q.xz:abs(N.x)>abs(N.z)?Q.zy:Q.xy;
   if(k<.5){c=base*L*(.94+.12*noise04(face*47.));}
   else if(k==1.){
    float g=noise04(vec2(W.x*1.7+3.*noise04(W*vec2(.9,7.)),W.y*46.))*.55+.45*noise04(W*vec2(3.1,133.));
    float seam=line04(W.y/.118,.012);
    c=base*L*(.79+.36*g)*(1.-.33*seam)+vec3(.13,.075,.026)*gleam;
   }else if(k==2.){
    float px=max(fwidth(W.x),fwidth(W.y)),fine=1.-smoothstep(.006,.034,px),q=max(.0045,px*.7);
    float a=relief04(W+vec2(0.,q)),b=relief04(W-vec2(0.,q)),m=relief04(W-vec2(q,0.));
    float slope=(a-b)/(2.*q),turn=(relief04(W)-m)/q;
    c=tone04(W)*base*1.12*clamp(1.-(1.55*slope+.42*turn)*mix(.35,1.,fine),.23,2.1);
    c+=vec3(.42,.43,.42)*porch*day*.26;
   }else if(k==3.){
    // 什器の腰壁。水平の層と一本の淡い帯が緩く傾く。
    float y=W.y,s=W.x,b=y-(.43-.055*s+.022*sin(s*1.6));
    c=mix(vec3(.50,.265,.155),vec3(.60,.345,.20),smoothstep(-.02,.02,b));
    c=mix(c,vec3(.42,.215,.135),smoothstep(.235,.25,b));
    c=mix(c,vec3(.72,.655,.41),(1.-smoothstep(.019,.026,abs(b)))*step(.5,base.r));
    c*=mix(vec3(1.),vec3(base.rg,base.r*.62)*1.35,.55);
    float grit=.68+.50*noise04(W*vec2(57.,83.))+.17*(noise04(W*171.)-.5);
    c*=grit*(L*1.25+.10);
    // 青の値は笠木の下の灯の高さ(m)÷4。灯から下へ照り返しが弱まる。
    float drop=max(0.,base.b*4.-y);c+=c*vec3(2.7,2.35,.95)*(.62*exp(-drop*11.)+.38*exp(-drop*3.4));
   }else if(k==4.)c=base*(base.b>.86?1.65:2.35);
   else if(k==5.){c=print04(W).rgb;c=c*c*1.16+.022;c*=.80+.20*abs(dot(N,E));}
   else if(k==6.){vec4 t=print04(W);if(t.a<.3)discard;c=t.rgb*t.rgb*(L*1.6+.06)*base;}
   else if(k==7.){
    float n=fbm04(Q.xz*3.1),tile=line04(Q.x/.9,.0022)+line04(Q.z/.9+.5*floor(Q.x/.9),.0022);
    c=vec3(.105,.095,.085)*(.75+.5*n)*(1.-.32*tile)*(L*2.1);
    // 左官壁の足元灯、カウンター灯、入口からの光を床面の近傍に返す。
    float wall=abs(Q.x-55.03-.62*max(0.,Q.z-8.1)*step(8.,Q.z));
    c+=vec3(.95,.60,.20)*(.34*exp(-wall*4.7)*step(2.1,Q.z)*(1.-smoothstep(9.9,10.9,Q.z))*step(54.9,Q.x)+.33*exp(-abs(Q.x-53.98)*5.2)*step(2.2,Q.z)*(1.-smoothstep(6.5,7.6,Q.z)));
    c+=vec3(.27,.28,.29)*gleam*(.3+day*porch);
   }else if(k==8.)c=base*(L*.95+.05)+vec3(.78,.62,.40)*gleam*.42+base*pow(max(0.,dot(reflect(-E,N),normalize(vec3(.2,.9,-.3)))),14.)*.9;
   else if(k==9.){float s=sin(W.y*180.+W.x*6.283);float q=1.-smoothstep(.2,1.3,fwidth(W.y*180.)*.5);c=base*(L*.9+vec3(.36,.215,.07)*exp(-Q.y*.8))*(.86+.26*s*q);}
   else if(k==10.){
    float t=W.y,s=W.x,yarn=noise04(vec2(s*5.3+floor(t*61.)*.37,t*122.)),q=1.-smoothstep(.45,1.5,fwidth(t*122.));
    float edge=smoothstep(.0,.13,t)*(1.-smoothstep(.87,1.,t));
    if(q>.12&&yarn<mix(.37,.225,edge))discard;
    c=weave04(t)*(.72+.52*mix(.5,yarn,q))*(.93+.07*sin(s*33.));
    float ray=exp(-sq04((t-.462+.05*sin(s*.9))*130.))+.7*exp(-sq04((t-.735+.03*sin(s*1.3+1.))*110.));
    c+=vec3(.68,.78,1.)*ray*(.35+.65*strike04)*smoothstep(1.,3.,s)*(1.-smoothstep(10.,13.,s));
    float lit=(1.-smoothstep(10.9,12.6,s)),tone=dot(weave04(t),vec3(.32,.42,.26));c=mix(vec3(.80,.50,.22)*(.10+.95*tone)*(.7+.5*yarn),c,lit);c*=.35+.65*smoothstep(.4,2.6,s);
    c*=1.-.36*line04(s/.19,.052);
   }else if(k==11.){
    // 焼いた羊毛を留めた黒い天幕。二本の淡い帯は繊維の毛先で上下に散る。
    float s=W.x,y=W.y+.05*sin(s*2.3)+.03*sin(s*5.1+1.),f=noise04(vec2(s*91.,y*7.))*.075;
    float a=smoothstep(1.225-f,1.255,y)*(1.-smoothstep(1.345,1.36+f*.4,y)),b=smoothstep(1.41-f*.4,1.425,y)*(1.-smoothstep(1.515,1.54+f*1.3,y));
    float hair=.66+.45*noise04(vec2(s*133.,y*19.));
    float hang=.80+.24*noise04(vec2(s*2.1,y*.8))+.14*(noise04(vec2(s*170.,y*170.))-.5);
    float spot=exp(-sq04((fract(s/.78)-.5)*2.7))*smoothstep(.1,2.1,y);
    c=vec3(.052,.041,.029)*hang*(.55+.95*spot);
    c=mix(c,vec3(.93,.74,.42)*hair*(.62+.45*spot),clamp(a+b,0.,1.));
    c*=1.-.35*line04((y-2.06)/9.,.0007)-.35*line04((y-.79)/9.,.0007);
   }else if(k==12.){
    float g=noise04(vec2(W.x*37.,W.y*2.1))*.6+.4*noise04(vec2(W.x*91.,W.y*5.7)),knot=smoothstep(.79,.93,noise04(vec2(W.x*6.7+3.,W.y*2.9)));
    float wash=.46+.75*exp(-sq04((fract(Q.x*.73)-.5)*2.))*smoothstep(.0,2.7,Q.y);
    c=base*(.63+.52*g)*(1.-.45*knot)*(L*1.02+vec3(.34,.21,.082)*wash)*(.62+.38*abs(dot(N,E)));
   }else if(k==13.){c=night04(W.x,W.y)*.96;c*=mix(.94,1.,step(.0,W.y));}
   else if(k==14.){
    vec2 p=W;float d=length(p);
    c=mix(vec3(.012,.028,.41),vec3(.055,.045,.27),smoothstep(-.4,.9,p.x*.7+p.y*.4+.3*noise04(p*1.7)));
    c+=vec3(.76,.86,1.)*(stars04(p*13.)+.6*stars04(p*27.+4.));
    float m=length(p-vec2(-.62,-1.92));
    c+=vec3(.05,.20,.72)*exp(-m*m*1.7);
    c=mix(c,vec3(1.20,1.17,1.08)*(.70+.42*noise04(p*15.)),1.-smoothstep(.185,.20,m));
    c*=1.-.45*smoothstep(1.9,2.55,d);
   }else if(k==15.){
    vec2 p=Q.xz;float q=1.-smoothstep(.02,.12,fwidth(p.x)+fwidth(p.y));
    float h=fbm04(p*4.7)+.32*noise04(p*13.),a=fbm04((p+vec2(.03,0.))*4.7)+.32*noise04((p+vec2(.03,0.))*13.),b=fbm04((p+vec2(0.,.03))*4.7)+.32*noise04((p+vec2(0.,.03))*13.);
    float facing=clamp(1.+((h-a)*3.4+(h-b)*2.6)*mix(.35,1.,q),.36,1.75);
    float warm=(1.-smoothstep(.9,4.9,length(p-vec2(56.4,18.))));
    c=vec3(.70,.212,.074)*facing*(.17+.76*warm)+vec3(.055,.014,.15)*pow(1.-warm,1.6)*facing;
    c*=.95+.13*noise04(p*121.)*q;
   }else if(k==16.){
    vec3 d=reflect(-E,vec3(0.,-1.,0.));
    vec3 v=reflect04(Q,d);
    float seam=line04(Q.x/1.82,.0011)+line04(Q.z/1.82+.27,.0011);
    c=v*(.40+.34*gleam)+vec3(.022,.014,.009)+vec3(.06,.055,.05)*seam;
   }else if(k==17.)c=base*(L*.5+.04)*(.8+.35*noise04(face*vec2(3.,2.)));
   else if(k==18.){c=base*(bath?L:L*1.15);if(bath)c+=vec3(.25,.19,.10)*exp(-abs(Q.y-5.42)*3.)*step(Q.z,1.9);}
   else if(k==19.){
    vec2 p=vec2(W.x/.052,W.y/.045);p.x+=.5*mod(floor(p.y),2.);vec2 f=fract(p)-vec2(.5,1.);
    float d=length(f*vec2(1.,.86)),q=1.-smoothstep(.3,1.,fwidth(p.y));
    float glow=exp(-(Q.y-3.24)*1.35);
    c=vec3(.80,.78,.73)*(.82+.13*q*(1.-smoothstep(.18,.62,d))-.22*q*smoothstep(.45,.54,d))+vec3(.42,.31,.16)*glow;
   }else if(k==20.){
    // 死海の遠浅。遠い岸、乳青の水、前景に積もる塩の三層だけを静止画として描く。
    vec2 p=W;float shore=.16+.27*p.x+.09*noise04(vec2(p.x*4.,3.))+.04*noise04(vec2(p.x*17.,8.));
    vec3 sky04=mix(vec3(.74,.86,.94),vec3(.40,.60,.86),smoothstep(1.72,2.5,p.y+.12*fbm04(p*vec2(1.2,5.))));
    vec3 sea=mix(vec3(.43,.79,.78),vec3(.33,.62,.75),smoothstep(.8,1.55,p.y))*(.95+.10*noise04(vec2(p.x*5.,p.y*47.)));
    float hill=1.665+.075*noise04(vec2(p.x*2.1,2.))+.02*noise04(vec2(p.x*9.,4.));
    c=mix(sea,vec3(.56,.62,.72),smoothstep(1.545,1.56,p.y));c=mix(c,sky04,smoothstep(hill,hill+.012,p.y));
    float lump=fbm04(p*vec2(5.,11.)+vec2(p.y*5.,0.)),lum=fbm04(p*vec2(5.,11.)+vec2(p.y*5.+.13,.22));
    c=mix(vec3(.90,.895,.86)*(.84+1.35*(lump-lum)+.16*lump),c,smoothstep(shore-.02,shore+.03,p.y));
    c*=.94;
   }else if(k==21.)c=base*L*(.77+.32*noise04(W*71.)+.10*noise04(W*vec2(9.,7.)));
   else if(k==22.){c=base*(L*1.02+vec3(.30,.185,.07)*(.35+.65*sq04(max(0.,cos(Q.z*4.2+Q.x*3.1))))*smoothstep(.2,2.5,Q.y))*(.80+.28*hash04(vec2(floor(Q.z*61.),floor(Q.x*61.))));if(cinema)c=mix(vec3(.05,.24,.72),night04(atan(Q.x-55.,19.3-Q.z),Q.y),.6)*.72;}
   else if(k==23.){
    float glow=exp(-Q.y*.92);c=mix(vec3(.17,.060,.020),vec3(1.02,.56,.17),glow)*(.94+.07*noise04(face*90.));
    c*=.94+.06*sin(W.x*33.);
    if(Q.z<1.4){vec2 o=vec2(Q.x-58.75,Q.y-1.15);c+=vec3(.72,.44,.17)*exp(-dot(o*vec2(1.2,1.),o*vec2(1.2,1.))*1.5)*(1.-smoothstep(.8,1.4,Q.z));}
    // 投影が織目を抜け、壁の一段低い位置に淡い影として落ちる。
    float m=W.y;float shadow=smoothstep(.05,.2,m)*(1.-smoothstep(.85,1.,m))*step(.46,noise04(vec2(W.x*6.,m*83.)));
    c=mix(c,vec3(.43,.27,.69),shadow*.32*smoothstep(1.,4.,W.x)*(1.-smoothstep(9.,12.5,W.x)));
    c+=vec3(.92,.35,.09)*strike04*exp(-sq04((Q.y-.75)*1.7))*.16;
   }else if(k==24.)c=base*(L*1.15+.03)*(.85+.24*noise04(Q.xz*140.));
   else if(k==26.){vec2 q=W;vec4 a=print04(q),b=print04(q+vec2(.25,0.));float m=mix(a.a,b.a,strike04);if(m<.35)discard;c=vec3(.95,.96,1.)*1.22;}
   else if(k==27.){vec4 t=print04(W);c=t.rgb*t.rgb*(L*1.65+.05)+vec3(.55,.45,.31)*gleam;}
   else if(k==28.)c=base*(L*1.5+.03)*(.80+.36*noise04(Q.xz*237.));
   else if(k==25.){
    c=base*(.22+L*.25)+vec3(.95,.74,.42)*gleam*.5;alpha=.13+.62*gleam;
    if(base.r>.8&&base.b<.5){c=mix(base*vec3(.62,.42,.24),vec3(1.65,1.05,.42),exp(-dot(W,W)*7.))+vec3(.9,.7,.4)*gleam;alpha=.34+.42*gleam;}
   }
   gl_FragColor=vec4(haze(clamp(c,0.,12.),P),alpha);
  }`})
 return mat
}
