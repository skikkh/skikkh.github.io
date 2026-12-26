// C03 館内の素材・照明・映像。共通の air(時刻・霞)だけを使い、ほかの棟の材質は変えない。
import {air,varying,vert} from './light.js'
import {rooms,ringScreen,bistro,lounge} from './hall-c03-plan.js'
const v2=o=>`vec2(${o.x.toFixed(3)},${o.z.toFixed(3)})`
export const vertexShader='attribute float kind;varying float part;\n'+vert.replace('U=uv;','U=uv;part=kind;')
export const fragmentShader=varying+air+`
uniform float captureFloor;
uniform sampler2D signs,scenes,mural;
varying float part;
const vec2 cB=${v2(rooms.B)},cA=${v2(rooms.A)},cC=${v2(rooms.C)},cD=${v2(rooms.D)},cR=${v2(ringScreen)},cE=${v2(bistro)},cS=${v2(lounge)};
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+7.)*.28+noise(p*4.3+3.)*.17;}
float edge(float d){float w=max(fwidth(d),.0008);return 1.-smoothstep(-w,w,d);}
float ell(vec2 p,vec4 e,float a){vec2 q=p-e.xy;q=vec2(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a));return (length(q/e.zw)-1.)*min(e.z,e.w);}
vec4 sheet(sampler2D t,vec2 uv){return texture2D(t,uv);}
float stars(vec2 p,float s,float t){
 vec2 c=floor(p*s),f=fract(p*s);float h=hash(c);
 vec2 o=.2+.6*vec2(hash(c+3.1),hash(c+8.7));float w=max(fwidth(p.x*s),.04);
 return step(.62,h)*(1.-smoothstep(.06,.06+w,length(f-o)))*(.55+.45*sin(time*.7+h*40.))*clamp(1.4-w*2.4,0.,1.);
}
// 循環経済の曲面映像。U.x=弧の長さm、U.y=下端からの割合。写真 GERPAV_C2_1041 の配置
vec3 stream(vec2 q){
 float L=${(6.35*(215-72)*Math.PI/180).toFixed(3)},x=q.x/L,y=q.y;
 vec3 c=mix(vec3(.10,.075,.36),vec3(.13,.13,.55),smoothstep(.15,.95,x))*(.85+.3*y);
 float t=time*.035;
 float a=.93-1.62*x+1.18*x*x,b=.70-1.1*x+.93*x*x;
 for(int i=0;i<4;i++){
  float k=float(i),d=y-(i<2?a:b)-.05*sin(x*9.+k*2.1+t*3.)+.045*(k-1.5);
  vec3 h=i<2?vec3(.98,.22,.50):vec3(.42,.24,.98);
  h=mix(h,vec3(.20,.40,1.),smoothstep(.5,.92,x));
  c+=h*(.62*exp(-abs(d)*34.)+.26*exp(-abs(d)*8.5));
 }
 c+=vec3(.75,.82,1.)*stars(q*vec2(1.,3.1),5.5,time);
 for(int i=0;i<18;i++){
  float k=float(i);vec2 o=vec2(hash(vec2(k,1.3))*L,hash(vec2(k,5.7))*3.1+.05*sin(time*.21+k));
  float r=.055+.075*hash(vec2(k,9.1)),d=abs(length(q*vec2(1.,3.1)-o)-r)-.004;
  c+=vec3(.30,.60,1.)*edge(d)*.75;
 }
 vec4 w=sheet(scenes,vec2(clamp(x,0.,1.),(12.+y*500.)/2048.));
 return mix(c,vec3(1.),w.a*step(y,.99)*step(.01,y));
}
// Circular Me の輪の映像。確認できた三場面(物、雲、緑の円)。切替の間隔は推定
vec3 loop360(float a,float y){
 float s=mod(time,96.)/32.,f=smoothstep(.93,1.,fract(s));int i=int(floor(s));
 vec3 c=vec3(0.);
 for(int j=0;j<2;j++){
  int m=(i+j)%3;float w=j==0?1.-f:f;if(w<.002)continue;vec3 v;
  if(m==0){vec4 o=sheet(scenes,vec2(fract(a*2.+time*.0012),(544.+y*496.)/2048.));v=mix(mix(vec3(.50,.74,.85),vec3(.56,.80,.91),y),o.rgb,o.a);}
  else if(m==1){float n=fbm(vec2(abs(fract(a*2.)-.5)*13.,y*3.4)+vec2(time*.012,0.));v=mix(vec3(.17,.47,.76),vec3(.93,.98,1.),smoothstep(.34,.72,n));}
  else{
   v=mix(vec3(.05,.27,.62),vec3(.35,.82,.86),smoothstep(.0,1.,.5+.5*sin(a*25.1)+.25*(y-.5)));
   for(int l=0;l<3;l++){float g=float(l),z=26.+g*19.;vec2 p=vec2(a*z,y*z*.083+g*3.),id=floor(p);id.x=mod(id.x,z);
    float h=hash(id+g*17.),r=.14+.34*h;vec2 e=fract(p)-.5-(vec2(hash(id+2.),hash(id+6.))-.5)*.35;
    v=mix(v,mix(vec3(.02,.30,.09),vec3(.13,.80,.27),hash(id+9.)),step(.42,h)*(1.-smoothstep(r-.03,r,length(e))));}
  }
  c+=v*w;
 }
 return c;
}
vec3 dreamWall(vec2 q){
 // 七面。上は濃紺、地平に粒子の街、選択の円は版面側
 float pane=floor(q.x),u=fract(q.x);vec2 p=vec2(q.x*2.05,q.y*3.05);
 vec3 c=mix(vec3(.19,.22,.29),vec3(.03,.10,.36),smoothstep(.12,.86,q.y));
 float hor=.50+.05*sin(p.x*.9),n=fbm(vec2(p.x*2.1,q.y*21.)+time*.02);
 float band=exp(-pow((q.y-hor)*5.2,2.));
 vec2 g=floor(p*44.);float h=hash(g+floor(time*.8+hash(g)*7.)*.13);
 float mass=smoothstep(.45,.78,n);
 vec3 dots=mix(vec3(.32,.62,.92),mix(vec3(.93,.61,.28),mix(vec3(.93,.24,.26),vec3(.36,.78,.42),step(.5,noise(p*1.9+31.))),step(.52,noise(p*2.3+5.))),step(.44,noise(p*1.3+11.)));
 c+=dots*band*mass*(step(.55,h)*.85+.12);
 c+=vec3(.78,.88,1.)*stars(p,7.,time)*(.55+.45*q.y);
 vec4 t=sheet(scenes,vec2((mod(pane,4.)+clamp(u,.004,.996))/4.,(1062.+floor(pane/4.)*492.+q.y*488.)/2048.));
 return mix(c,t.rgb,t.a);
}
vec3 stage(vec3 p,vec3 r,bool ring){
 // 鏡の中。円筒の映像、床、輪のソファを解析的に求める
 vec2 c=ring?cR:cD;float R=ring?${ringScreen.r.toFixed(2)}:6.35,lo=ring?${ringScreen.y0.toFixed(2)}:5.45,hi=ring?${ringScreen.y1.toFixed(2)}:8.55;
 vec2 o=p.xz-c;float A=dot(r.xz,r.xz),B=dot(o,r.xz),C=dot(o,o)-R*R,t=(-B+sqrt(max(0.,B*B-A*C)))/max(A,1e-5);
 float y=p.y+r.y*t;
 if(y>lo&&y<hi){vec2 h=o+r.xz*t;float a=atan(h.y,h.x);
  if(ring)return loop360(a/6.2831853+.5,(y-lo)/(hi-lo))*.86;
  float d=a*57.29578;if(d<0.)d+=360.;if(d>72.&&d<215.)return stream(vec2((d-72.)*.0174533*6.35,(y-lo)/(hi-lo)))*.8;
  return vec3(.055,.045,.12);}
 if(r.y>0.)return vec3(.05,.045,.10);
 float tf=(3.4-p.y)/min(r.y,-.001);vec2 h=o+r.xz*tf;float d=length(h);
 if(!ring)return mix(vec3(.34,.31,.60),vec3(.03,.02,.10),step(d,1.32));
 float a=atan(h.y,h.x)*57.29578;if(a<0.)a+=360.;
 bool gap=(a>30.&&a<52.)||(a>122.&&a<142.)||(a>212.&&a<232.)||(a>302.&&a<322.);
 vec3 floorC=d<4.6?vec3(.52,.56,.57):vec3(.17,.17,.18);
 if(d<.95)floorC=vec3(.47,.50,.50);
 if(d>2.3&&d<3.42&&!gap)floorC=vec3(.44,.47,.47)*(.86+.14*step(d,3.0));
 return floorC*.8;
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 V=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,V)<0.)n=-n;
 float power=max(after,night),day=1.-.90*power,facing=sat(dot(n,V)),rim=pow(1.-facing,4.);
 int k=int(part+.5);vec3 c=col;float gloss=0.;
 float near=1.-smoothstep(5.,16.,distance(P,cameraPosition)),px=length(fwidth(P)); // px: 1画素の実寸m。細かい目は画素より小さくなる前に消す
 if(k==1){
  float g=fbm(vec2(U.x*1.3,U.y*34.));vec2 kn=vec2(U.x*1.9,U.y*5.);float knot=smoothstep(.90,.96,noise(kn+hash(floor(kn))*3.));
  c*=.90+.17*g;c=mix(c,c*vec3(.56,.42,.31),knot*.7);c*=1.-.10*edge(abs(fract(U.y/.04+.5)-.5)*.04-.0006)*near;
 }else if(k==2){
  // 麻と土の壁板。下は土の左官、上は粗い麻のコンクリート(写真 C1_1011, C3_1646)
  float y=U.y,h=floor((y-.35)/1.62),id=hash(vec2(floor(U.x/1.6),h));bool raw=mod(h,3.)>1.||id>.72;
  float g=raw?mix(.5,noise(U*62.)*.6+noise(U*145.)*.4,1.-smoothstep(.006,.022,px)):fbm(U*vec2(3.1,4.4));
  c=raw?mix(vec3(.67,.575,.50),vec3(.87,.79,.70),g):mix(vec3(.715,.65,.58),vec3(.83,.775,.71),g);
  c=mix(c,vec3(.62,.46,.31),.32*smoothstep(.60,.80,fbm(U*1.9+id*9.))*step(.5,id));
  c*=1.-.32*edge(abs(fract((y-.35)/1.62+.5)-.5)*1.62-.004);
 }else if(k==3){c*=.965+.05*fbm(P.xz*2.7);gloss=.10;
 }else if(k==4){
  vec2 q=mat2(.966,-.259,.259,.966)*P.xz;float w=.18,r=floor(q.y/w),x=q.x/1.9+hash(vec2(r,2.));
  c=mix(vec3(.80,.66,.48),vec3(.89,.78,.61),hash(vec2(floor(x),r)))*(.93+.11*fbm(vec2(q.x*2.2,q.y*38.)))*col;
  c*=1.-.24*max(edge(abs(fract(q.y/w+.5)-.5)*w-.0012),edge(abs(fract(x+.5)-.5)*1.9-.0012));gloss=.07;
 }else if(k==5){c*=.86+.22*fbm(P.xz*5.)*1.05+.10*(noise(P.xz*170.)-.5)*(1.-smoothstep(.002,.008,px));
 }else if(k==6){c*=.93+.11*fbm(vec2(U.x*3.2,U.y*13.))+.02*sin(U.x*21.+6.*noise(U*2.));
 }else if(k==7){
  // 葉。U.x は中央脈からの幅、U.y は根元からの割合。房は1で小葉一段
  float m=floor((U.x+2.)/4.),q=U.x-m*4.,w=abs(q),y=U.y;
  if(m>1.5){
   float h=hash(vec2(floor(y),step(0.,q))+floor(col.g*97.)),v=fract(y)-.5-(w-.5)*.45+(h-.5)*.30,r=(.32+.14*h)*sqrt(max(0.,1.-pow((w-.54)/.46,2.)));
   if(abs(v)>r&&w>.05)discard;c*=.72+.56*h;
  }else{
   float r=m>.5?max(.05,sqrt(max(0.,1.-pow((y-.58)/.42,2.)))):max(.06,2.6*sqrt(max(0.,y))*(1.-y));
   if(w>r)discard;c*=1.+.16*(1.-smoothstep(.02,.09,w));c*=1.+.10*near*(1.-smoothstep(.0,.10,abs(fract((y-w*.22)*8.)-.5)));
  }
  float s=.68+.34*abs(n.y);c*=s+.35*pow(sat(dot(-V,normalize(vec3(.1,.9,.2)))),2.);
 }else if(k==8){
  float a=noise(U*5.),b=noise(U*vec2(24.,19.)),d=noise(U*vec2(71.,63.));
  c=mix(vec3(.05,.10,.035),mix(vec3(.17,.29,.07),vec3(.09,.36,.16),smoothstep(.42,.7,a)),.25+.75*b*d*1.7);
 }else if(k==9){vec2 q=abs(fract(U/.021+.5)-.5);float o=smoothstep(.30,.36,length(q));c=mix(vec3(.012),c,mix(.55,o,1.-smoothstep(.004,.012,px)));
 }else if(k==11){vec4 s=sheet(signs,U);c=mix(col,s.rgb,s.a);
 }else if(k==13){c=sheet(mural,U).rgb;
 }else if(k==18){
  // 入口の坂。淡い生成りに灰茶・灰緑の楕円(写真 ENT_0503)
  c=vec3(.735,.735,.635);vec2 cell=floor(P.xz/1.02);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 o=cell+vec2(float(i),float(j));float h=hash(o+4.),g=hash(o+19.);
   if(h<.16)continue;vec2 s=(.17+.34*h)*vec2(1.25,.78);float d=ell(P.xz,vec4((o+.5+.34*(vec2(g,hash(o+31.))-.5))*1.02,s),g*2.3);
   c=mix(c,g<.52?vec3(.545,.49,.45):vec3(.585,.61,.49),edge(d));}
  c*=.985+.07*(noise(P.xz*120.)-.5)*(1.-smoothstep(.003,.011,px));
 }else if(k==20){c*=.86+.18*noise(vec2(U.x*9.,U.y*1.6));c=mix(c,c*vec3(.62,.62,.55),edge(abs(fract(U.y/.34)-.5)*.34-.010));gloss=.12;
 }else if(k==21){vec2 q=fract(U*150.)-.5;c*=.93+.10*fbm(U*7.)+.09*(q.x*q.y*4.)*(1.-smoothstep(.0012,.0034,px));
 }else if(k==25){float s=fbm(vec2(U.x*2.6,U.y*7.));c=mix(vec3(.60,.585,.60),vec3(.80,.785,.80),s)*(1.-.10*smoothstep(.62,.8,noise(vec2(U.x*3.,U.y*22.))))*col;
 }
 // 室ごとの光。昼は天窓と高窓、夜は同じ照明器具だけ残る
 float dB=distance(P.xz,cB),dA=distance(P.xz,cA),dC=distance(P.xz,cC),dD=distance(P.xz,cD),dR=distance(P.xz,cR);
 float up=.5+.5*n.y;vec3 warm=vec3(1.,.90,.75),amb=mix(warm*.56,vec3(.93,.945,.95),day)*(.72+.22*up);
 // 天窓の下ほど明るい。下段の坂は庇の陰
 amb*=.80+.34*exp(-dB*dB*.055);amb+=warm*.115;
 float lens=smoothstep(8.6,7.0,dB);amb*=mix(1.,.90,lens*step(P.y,3.3));
 float inC=(1.-smoothstep(5.36,5.6,dC))*step(1.,P.y);
 amb=mix(amb,vec3(.105,.125,.19)*(.55+.45*up)+vec3(.05,.085,.17)*exp(-abs(P.y-3.)*.5),inC);
 float inD=1.-smoothstep(5.9,7.35,dD);vec3 vio=vec3(.54,.49,.80)*(.62+.30*up)+vec3(.10,.03,.09)*up+vec3(.13)*day*(1.-smoothstep(2.,6.5,distance(P.xz,cD+vec2(5.6,2.6))));
 amb=mix(amb,vio,inD);
 float inA=1.-smoothstep(4.6,8.0,dR);vec3 pale=mix(vec3(.60,.70,.75),vec3(.86,.93,.97),exp(-dR*.24))*(.62+.30*up);
 float win=smoothstep(-198.,-206.,P.z)*day;pale+=vec3(.12)*win;
 amb=mix(amb,pale*(P.y>8.4||(P.y>5.2&&dR>4.5)?.92:1.),inA*step(3.2,P.y));
 // 坂は高窓の光
 float cor=smoothstep(5.62,5.8,dC)*(1.-smoothstep(7.3,7.6,dC))*step(P.z,-172.)*step(dB,40.)*step(8.4,dB)*step(7.2,dD);
 amb=mix(amb,mix(warm*.62,vec3(1.,.965,.92),day)*(.78+.17*up),cor);
 // 地上の飲食・売店。昼は窓際ほど明るく、夜は室内の灯だけ。外の床へは窓明かりが少し漏れる
 if(P.z<-219.&&P.y<4.5){
  float q=distance(P.xz,cE),s=distance(P.xz,cS);
  if(q<8.2||s<7.6)amb=mix(warm*.66,mix(vec3(.80,.72,.61),vec3(.99,.96,.91),smoothstep(3.2,8.,q)),day)*(.70+.30*up);
  else amb=mix(vec3(.085,.10,.135)+warm*.34*exp(-(q-8.2)*.75),vec3(.95,.965,.98)*(P.y<2.?.86:1.),day)*(.70+.30*up);
 }
 float sun1=sat(dot(n,normalize(vec3(-.4,.86,.32))));
 vec3 lit=c*amb*(.90+.20*sun1*day);
 lit*=1.-.13*step(k==3||k==4||k==5||k==18?1.:0.,.5)*exp(-abs(P.y-(P.y<3.35&&dB<8.8?1.2:3.4))*5.);
 if(gloss>0.){vec3 R=reflect(-V,n);lit+=(vec3(.70,.74,.78)*day*.75+warm*.18)*gloss*(.35+2.6*rim)*mix(1.,.35,inC)*mix(vec3(1.),vec3(.62,.55,1.2),inD);}
 vec3 e=lit;
 if(k==10)e=col*U.x;
 else if(k==12){vec4 s=sheet(signs,U);e=mix(col,s.rgb,s.a)*1.06+.03*rim;}
 else if(k==14)e=dreamWall(U)*1.06;
 else if(k==15)e=stream(U)*1.02;
 else if(k==16){e=loop360(U.x,U.y)*1.03;e*=1.-.7*max(edge(abs(U.y-.335)*2.35-.008),edge(abs(U.y-.67)*2.35-.008));}
 else if(k==13)e=lit*1.16;
 else if(k==17){
  // 黒い硝子の卓。上の映像と球を映す
  vec3 R=reflect(-V,n);e=vec3(.012,.010,.028)+stage(P,R,false)*(.05+.55*rim);
  vec2 q=P.xz-cD;vec2 g=q*vec2(1.7,1.7);e+=vec3(.55,.16,.72)*.55*exp(-abs(q.y+.5*sin(q.x*2.4+time*.08))*3.4)+vec3(.10,.16,.62)*.5*exp(-length(q-vec2(.4,.3))*1.6)+vec3(.8,.86,1.)*stars(q,9.,time)*.7;
 }else if(k==19){
  // 天井の光の円盤。二色の緩い移り(写真ごとに色が違うため円盤単位)
  e=mix(col,vec3(.95,.90,.98),.25+.35*sat(.5+.7*(U.y-.5)))*mix(1.10,1.0,day);
 }else if(k==22)e=stage(P,reflect(-V,n),true)*.94+vec3(.02);
 else if(k==23)e=stage(P,reflect(-V,n),false)*.92;
 else if(k==24)e=c*(amb*.88+.14)+.05*rim;
 else if(k==26)e=mix(vec3(.13,.15,.20),mix(vec3(.93,.965,1.),vec3(1.,.82,.66),dusk*.6),day)*(.95+.05*noise(U*2.));
 gl_FragColor=vec4(haze(max(e,vec3(0.)),P),1.);
}`
// 硝子と透明な球。中の線画は版面
export const glassShader=varying+air+`
uniform float captureFloor;uniform sampler2D signs;varying float part;
void main(){
 if(P.y<captureFloor)discard;
 vec3 V=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,V)<0.)n=-n;
 float f=pow(1.-sat(dot(n,V)),3.),power=max(after,night);
 if(part<.5){
  vec3 r=reflect(-V,n);vec3 s=mix(vec3(.30,.33,.34),atmosphere(r),smoothstep(-.1,.2,r.y))*mix(.9,.35,power);
  bool room=distance(cameraPosition.xz,vec2(161.,-190.))<15.||cameraPosition.y<3.&&(distance(cameraPosition.xz,${v2(bistro)})<8.1||distance(cameraPosition.xz,${v2(lounge)})<7.4);
  gl_FragColor=vec4(haze(mix(s,vec3(.10,.13,.14),.35),P),(room?.05:.13)+(room?.30:.62)*f);return;
 }
 if(part<1.5){
  float e=smoothstep(.32,.98,1.-sat(dot(n,V)));vec3 c=mix(vec3(.45,.36,.80),vec3(.80,.74,1.),e);
  c+=.55*pow(sat(dot(reflect(-V,n),normalize(vec3(.3,.8,-.2)))),26.);
  gl_FragColor=vec4(haze(c,P),.05+.62*e*e);return;
 }
 vec4 s=texture2D(signs,U);if(s.a<.02)discard;
 gl_FragColor=vec4(haze(s.rgb*col*mix(1.06,.74,power),P),s.a);
}`
