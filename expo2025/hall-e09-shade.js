// E09 館内の陰影。灯りの減衰は頂点色へ焼き、鏡・映像・天窓の日差しだけを画素で求める。
// 映像は人物や作品の複写ではなく、位置・大きさ・色の印象だけを残した静止の図形。
import {vert,varying,air} from './light.js'
import {film,gate,ma,well,table,hand,facets,handOpen,splitN} from './hall-e09-plan.js'
export {vert}
const f=v=>{const t=String(+v.toFixed(5));return /[.e]/.test(t)?t:t+'.'}
const v2=a=>`vec2(${f(a[0])},${f(a[1])})`
// uv.x = 種別*64+8+横座標。横座標は -8〜55m。
export const K={matte:0,glow:1,wood:2,gloss:3,plaster:4,black:5,hand:6,handTop:7,print:8,film:9,doors:10,water:11,maFloor:12,linen:13,wetland:14,gravel:15,lacquer:16,glass:17,outside:18,metal:19,handFloor:20,steps:21,filmFloor:22,dusk:23}
export const V={pane:1,fog:2,white:3,ink:4,case:5}
const common=varying+air+`
uniform sampler2D grain,print09;
uniform float gate09;
const vec2 axis09=vec2(.99998772,.00495498);
vec3 room(vec3 p){vec2 q=p.xz-vec2(382.98,30.13);return vec3(axis09.x*q.x-axis09.y*q.y,p.y+.714,axis09.y*q.x+axis09.x*q.y);}
vec3 turn(vec3 v){return vec3(axis09.x*v.x-axis09.y*v.z,v.y,axis09.y*v.x+axis09.x*v.z);}
float hash1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float smooth1(float x){float i=floor(x),k=x-i;k=k*k*(3.-2.*k);return mix(hash1(i),hash1(i+1.),k);}
float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float smooth2(vec2 p){vec2 i=floor(p),k=p-i;k=k*k*(3.-2.*k);return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),k.x),mix(hash2(i+vec2(0.,1.)),hash2(i+1.),k.x),k.y);}
float cloud2(vec2 p){return .55*smooth2(p)+.3*smooth2(p*2.13+7.1)+.15*smooth2(p*4.7+3.3);}
float disc(vec2 p,vec2 r){return length(p/r);}
`
export const fragment=()=>common+`
// 天窓の筒と上庭の屋根の楕円を通る太陽の光だけを床と卓へ落とす。
float shaft(vec3 p){
 vec3 s=turn(sun);
 if(s.y<.08)return 0.;
 float a=1.;
 for(int i=0;i<2;i++){
  float h=i==0?3.12:4.36;
  vec2 q=p.xz+s.xz*(h-p.y)/s.y-${v2(well.c)};
  q=vec2(${f(Math.cos(well.r))}*q.x+${f(Math.sin(well.r))}*q.y,-${f(Math.sin(well.r))}*q.x+${f(Math.cos(well.r))}*q.y);
  a*=1.-smoothstep(.93,1.03,disc(q,vec2(${f(well.a-.17)},${f(well.b-.17)})));
 }
 vec2 q=p.xz+s.xz*(8.2-p.y)/s.y-vec2(19.94688,-9.65798);
 q=vec2(.99639*q.x+.08488*q.y,-.08488*q.x+.99639*q.y);
 return a*(1.-smoothstep(.97,1.02,disc(q,vec2(7.954,3.026))))*(1.-dusk*.8)*(1.-night);
}
vec3 skylight(vec3 p,vec3 n){
 vec3 l=vec3(${f(well.c[0])},3.3,${f(well.c[1])})-p;
 float r=dot(l,l);l/=sqrt(r);
 float day=(1.-night)*(1.-.62*dusk);
 float tube=smoothstep(3.12,3.2,p.y);
 if(tube>0.)return vec3(1.45,1.6,1.72)*day*(.45+.55*smoothstep(3.1,4.3,p.y));
 return vec3(.8,.9,1.)*4.4*day*max(0.,l.y)*max(.12,dot(n,l))/(1.6+r)+vec3(3.2,2.9,2.45)*shaft(p)*max(0.,dot(n,turn(sun)));
}
// 立像。輪郭と衣服の明暗だけで、顔立ちは描かない。
vec4 person(vec2 q,float id){
 float x=abs(q.x),y=q.y;
 float body=0.,wide=.17;
 if(id<.5)wide=mix(.13,.27,(1.-smoothstep(1.12,1.46,y)))-.05*(1.-smoothstep(.34,.62,y));
 else wide=mix(.12,.215,(1.-smoothstep(1.36,1.47,y)))-.05*(1.-smoothstep(1.02,1.3,y))*smoothstep(.6,1.0,y);
 if(y<(id<.5?.36:.86))wide=.15;
 body=(1.-smoothstep(wide-.012,wide+.008,x))*step(0.,y)*step(y,1.49);
 if(y<.84&&id>.5||y<.36)body*=smoothstep(.004,.014,x+.03*(1.-smoothstep(.3,.84,y))-.004);
 float neck=(1.-smoothstep(.044,.052,x))*step(1.44,y)*step(y,1.56);
 float head=1.-smoothstep(.96,1.03,disc(q-vec2(0.,1.605),vec2(.077,.108)));
 float hair=1.-smoothstep(.96,1.03,disc(q-vec2(0.,id<.5?1.615:1.63),id<.5?vec2(.112,.118):id<1.5?vec2(.098,.112):vec2(.094,.105)));
 if(id>1.5)hair=max(hair,(1.-smoothstep(.10,.112,x))*step(1.22,y)*step(y,1.62));
 float fold=.78+.16*sin(q.x*58.+3.*sin(y*5.+id))*(1.-smoothstep(.2,1.4,y))+.11*sin(q.x*17.);
 float cover=max(max(body,neck),max(head,hair));
 vec3 c=vec3(0.);
 vec3 cloth=vec3(.93,.945,.96)*fold*(1.-.34*smoothstep(.09,.22,x));
 float skin=id>.5&&id<1.5?.12:.46;
 c=mix(c,vec3(id>.5&&id<1.5?.82:.028),hair);
 c=mix(c,vec3(skin)*(.8+1.6*max(0.,.05-x)),neck);
 c=mix(c,cloth,body);
 if(id>.5&&id<1.5)c=mix(c,vec3(.03),body*(1.-smoothstep(.02,.03,x-.11*smoothstep(1.02,1.5,y)))*step(1.02,y));
 float face=1.-smoothstep(.94,1.02,disc(q-vec2(0.,id<.5?1.587:1.592),vec2(.069,.088)));
 c=mix(c,vec3(skin)*(.78+.5*(1.-smoothstep(-.05,.07,q.x))),face*(id>1.5||id<.5?step(y,1.655):step(y,1.648)));
 float hands=1.-smoothstep(.9,1.1,disc(q-vec2(0.,id<.5?1.04:.98),vec2(.062,.03)));
 if(id<.5||id>1.5)c=mix(c,vec3(.42),hands);
 return vec4(c,cover);
}
// 壁に映る来場者の影。
float crowd(float s,float y){
 float m=0.;
 for(int i=-1;i<2;i++){
  float k=floor(s/.41)+float(i),h=1.33+.33*hash1(k),x=s-(k+.5+.42*(hash1(k+9.)-.5))*.41;
  float w=.165+.035*hash1(k+4.);
  m=max(m,1.-smoothstep(.8,1.25,disc(vec2(x,y-h),vec2(.105,.135))));
  m=max(m,(1.-smoothstep(w-.03,w+.045,abs(x)+.10*smoothstep(h-.3,h-.12,y)))*(1.-smoothstep(h-.17,h-.08,y)));
 }
 return m*step(.23,hash1(floor(s/2.6)+2.));
}
// 最終室。20面の鏡のうち14面に、虹色の帯・人影・手を入れる楕円の穴。
vec3 strand(float id,float x,float y){
 float v=y*2.1+id*4.7+time*.05;
 float n=smooth1(v*1.7),m=smooth1(v*5.3+11.);
 vec3 hue=.5+.5*cos(6.2832*(vec3(.02,.36,.69)+.62*n+.19*m+id*.137));
 hue=mix(hue*hue*1.25,vec3(1.05,.16,.10),.38*smooth1(id*3.1+v*.6));
 hue=mix(vec3(dot(hue,vec3(.36,.42,.22))),hue,.68);hue.g=min(hue.g,.12+.74*max(hue.r,hue.b));hue=mix(hue,vec3(1.12,1.04,1.02),.62*smoothstep(.62,.9,smooth1(v*3.7+9.+id)));
 return hue*(.14+.86*smoothstep(.26,.86,smooth1(v*2.6+31.)))*(.93+.07*sin(y*430.));
}
vec3 facet(vec2 q,float y,out float m,out vec2 nrm){
 vec2 e=(q-${v2(hand.c)})/vec2(${f(hand.a)},${f(hand.b)});
 float t=atan(e.y,e.x),step09=6.2831853/${f(facets)};
 float k=floor(t/step09+.5),a=t-k*step09,mid=k*step09,id=mod(k+${f(facets)},${f(facets)});
 float r=length(vec2(${f(hand.a)}*sin(t),${f(hand.b)}*cos(t))),x=a*r,half09=step09*.5*r;
 nrm=normalize(-vec2(cos(mid)/${f(hand.a)},sin(mid)/${f(hand.b)}));
 m=.74;
 float post=1.-smoothstep(.016,.026,half09-abs(x));
 post=max(post,1.-smoothstep(.013,.021,abs(y-2.12)));
 vec3 metal=vec3(.33,.36,.41)*(.55+.45*sin(x*70.+y*.6));
 bool open=(abs(id-${f(handOpen[0])})<.5||abs(id-${f(handOpen[1])})<.5)&&y<2.12;
 if(open){m=0.;return mix(abs(id-${f(handOpen[1])})<.5?vec3(.42,.33,.22):vec3(.055,.04,.036),metal,post);}
 vec3 c=vec3(0.);
 bool plain=id>8.5&&id<11.5||id>1.5&&id<4.5;
 if(!plain){
  float strip=1.-smoothstep(.215,.255,abs(x));
  float fade=smoothstep(.12,.7,y);
  c=strand(id,x,y)*strip*fade*(y>1.8?.95:.34);
  float hole=1.03+.36*hash1(id+5.),hy=y-hole;
  vec2 w=vec2(x+.02,y-.03-.09*(hash1(id)-.5));
  float torso=(1.-smoothstep(.150,.166,abs(w.x)+.10*smoothstep(1.26,1.46,w.y)))*(1.-smoothstep(1.44,1.47,w.y))*smoothstep(.2,.8,w.y);
  float head=1.-smoothstep(.95,1.05,disc(w-vec2(0.,1.60),vec2(.072,.102)));
  float hair=1.-smoothstep(.95,1.05,disc(w-vec2(0.,1.615+.012*hash1(id+2.)),vec2(.088+.018*hash1(id+8.),.112)));
  vec3 dress=mix(vec3(.93,.90,.88),.5+.5*cos(6.283*(vec3(0.,.33,.6)+hash1(id+7.))),.44*hash1(id+3.));
  c=mix(c,vec3(.05,.04,.045)+.05*c,hair*.9);
  c=mix(c,dress*(.78+.18*sin(w.x*43.+w.y*4.)),torso*.93);
  c=mix(c,vec3(.72,.52,.42)*(.55+.5*hash1(id+6.)),head*step(w.y,1.655));
  float rim=disc(vec2(x,hy),vec2(.128,.188));
  if(rim<1.13){
   m=.2;
   float foil=.5+.5*sin(x*61.+4.*sin(hy*37.+id)+hy*22.);
   c=rim>1.?vec3(.46,.49,.53)*(.7+.5*sin(atan(hy,x)*2.+1.)):vec3(.012,.014,.017)+vec3(.55,.6,.66)*pow(foil,7.)*(1.-smoothstep(.2,.95,rim))*step(0.,x+.06);
  }
 }
 c=mix(c,metal,post);m=mix(m,.22,post);
 return c;
}
vec3 mirrors(vec3 p,vec3 r,float w){
 vec3 sum=vec3(0.);
 for(int i=0;i<4;i++){
  vec2 q=(p.xz-${v2(hand.c)})/vec2(${f(hand.a)},${f(hand.b)}),e=r.xz/vec2(${f(hand.a)},${f(hand.b)});
  float A=max(.00001,dot(e,e)),B=dot(q,e),D=dot(q,q)-1.;
  float wall=(-B+sqrt(max(0.,B*B-A*D)))/A;
  float flat09=r.y<-.0001?-p.y/r.y:r.y>.0001?(3.12-p.y)/r.y:1e4;
  if(flat09<wall){
   p+=r*flat09;
   if(r.y<0.){sum+=w*vec3(.062,.064,.069)*(1.-.35*dot(q,q));break;}
   r.y=-r.y;w*=.62;
  }else{
   p+=r*wall;float m;vec2 n;
   sum+=w*facet(p.xz,p.y,m,n);w*=m;
   r.xz-=2.*dot(r.xz,n)*n;p.xz+=n*.004;
  }
  if(w<.03)break;
 }
 return sum;
}
// 左の道。向かい合う黒い鏡に縦の灯りが何度も映る。
vec3 corridor(vec3 p,vec3 r,float w,float trail,float pixel){
 vec3 sum=vec3(0.);
 for(int i=0;i<5;i++){
  float z=r.z<0.?-15.55:${f(splitN[1])};
  float side=abs(r.z)<.0001?1e4:(z-p.z)/r.z;
  float flat09=r.y<-.0001?-p.y/r.y:r.y>.0001?(2.95-p.y)/r.y:1e4;
  if(min(side,flat09)>38.)break;
  trail+=min(side,flat09);
  float soft=.004+.75*pixel*trail/max(.16,abs(r.z));
  if(flat09<side){p+=r*flat09;w*=r.y<0.?.2:.38;r.y=-r.y;}
  else{
   p+=r*side;
   float u=mod(p.x-(z<-14.?2.42:2.99),1.15)-.575;
   float lamp=(1.-smoothstep(max(0.,.021-soft),.021+soft,abs(u)))*min(1.,.03/soft)*step(.12,p.y)*step(p.y,2.42);
   float seam=1.-smoothstep(.004,.012,abs(p.y-2.45));
   sum+=w*(vec3(1.25,1.29,1.34)*lamp+vec3(.02,.021,.024)*(1.-seam)+vec3(.05,.052,.055)*exp(-abs(u)*9.));
   w*=.72;r.z=-r.z;
  }
  if(w<.03)break;
 }
 return sum;
}
void main(){
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(cameraPosition-P);
 float pixel=length(dFdx(eye))+.00001;
 if(dot(n,eye)<0.)n=-n;
 vec3 L=room(P),N=turn(n),E=turn(eye),rgb=col;
 float kind=floor(U.x/64.+.0001),s=U.x-kind*64.-8.,t=U.y;
 float dist=length(cameraPosition-P),fine=1.-smoothstep(4.,16.,dist);
 float fres=pow(1.-clamp(dot(n,eye),0.,1.),5.);
 vec3 page=texture2D(print09,vec2(s/32.,t)).rgb;
 vec2 flat2=abs(N.y)>.6?L.xz:vec2(abs(N.x)>abs(N.z)?L.z:L.x,L.y);
 float mote=cloud2(flat2*1.9)-.5,speck=(smooth2(flat2*61.)-.5)*fine;
 // 天窓の光と鏡の反射は重いので、材質ごとに呼ばず一度だけ求める。
 bool wet=kind>10.5&&kind<11.5;vec3 daylight=vec3(0.),ray=vec3(0.),start=L;float echo=0.;
 if(kind>3.5&&kind<4.5||kind>10.5&&kind<12.5||kind>14.5&&kind<15.5)daylight=skylight(L,wet?vec3(0.,1.,0.):N);
 if(kind<.5)rgb*=1.+.05*mote+.035*speck;
 else if(kind<1.5)rgb=col;
 else if(kind<2.5){
  float line=smooth2(vec2(s*92.,t*2.1))-.5,broad=smooth2(vec2(s*13.,t*.45))-.5;
  rgb*=1.+.11*line*fine+.09*broad;
 }else if(kind<3.5){
  rgb*=1.+.24*mote+.05*speck;
  rgb+=col*fres*1.4;
 }else if(kind<4.5||kind>11.5&&kind<12.5){
  vec3 tone=kind<4.5?vec3(.50,.43,.345):vec3(.47,.44,.395);
  rgb*=1.+.17*mote+.13*speck;
  rgb+=tone*daylight*(1.+.14*mote);
 }else if(kind<5.5){
  vec3 M=abs(N.y)>.9?vec3(0.,sign(N.y),0.):abs(N.z)>.97?vec3(0.,0.,sign(N.z)):N;
  rgb=col+corridor(L+M*.003,reflect(-E,M),abs(M.y)>.5?.3:.74,dist,pixel)*(.88+.12*fres);
 }else if(kind<6.5){
  float m;vec2 facing;
  rgb=facet(L.xz,L.y,m,facing);
  vec3 inward=vec3(facing.x,0.,facing.y);
  start+=inward*.004;ray=reflect(-E,inward);echo=m;
 }else if(kind<7.5){rgb=vec3(.017,.018,.021);start.y-=.004;ray=reflect(-E,vec3(0.,-1.,0.));echo=.6;}
 else if(kind<8.5){
  float scan=.97+.03*sin(L.y*1100.)*fine;
  rgb=page*page*col*scan;
 }else if(kind<9.5){
  float top=exp(-max(0.,2.93-t)/.19),foot=exp(-t/.12);
  vec3 dark=vec3(.013,.016,.021)+vec3(.95,.93,.87)*(.95*top+.62*foot)+vec3(.02,.025,.034)*(1.-smoothstep(1.2,2.6,t));
  float near=.5+.5*cos(clamp(s*.33,-3.14,3.14));
  vec3 violet=vec3(.205,.208,.285)*(.40+.95*near*smoothstep(-.4,1.9,t))*(1.-.62*crowd(s+20.,t));
  rgb=mix(dark,violet,gate09)*(1.+.12*speck);
 }else if(kind<10.5){
  float k=floor(s/4.),x=s-k*4.-2.,shift=abs(x)-gate09*.94;
  if(shift<0.)discard;
  vec2 q=vec2(sign(x)*shift,t);
  vec4 a=person(q*vec2(1.,1.)*.93+vec2(0.,.0),k);
  rgb=mix(vec3(.006,.007,.009),a.rgb*1.06,a.a);
  float edge09=disc(vec2(x,t-${f(gate.mid)}),vec2(${f(gate.half)},${f(gate.rise)}));
  rgb*=1.-.8*smoothstep(.955,.985,edge09);
  rgb*=.3+.7*smoothstep(.002,.007,shift);
 }else if(kind<11.5){
  // 水を張った卓。壁の縦の灯りと天窓を映す。
  float ripple=(smooth2(L.xz*7.+time*.21)-.5)*.016;
  vec3 r=reflect(-E,normalize(vec3(ripple,1.,-ripple)));
  vec2 q=(L.xz-${v2(ma.c)})/vec2(${f(ma.a)},${f(ma.b)}),e=r.xz/vec2(${f(ma.a)},${f(ma.b)});
  float A=max(.0001,dot(e,e)),B=dot(q,e),wall=(-B+sqrt(max(0.,B*B-A*(dot(q,q)-1.))))/A;
  vec3 hit=L+r*wall;
  float ang=atan((hit.z+11.02)/${f(ma.b)},(hit.x-16.16)/${f(ma.a)}),cell=fract(ang/.34906585+.5)*1.14;
  vec3 view=vec3(.10,.074,.048)+vec3(1.05,.70,.38)*exp(-cell/.13);
  if(hit.y>2.72){
   vec3 top=L+r*(3.15-L.y)/max(.05,r.y);vec2 g=top.xz-${v2(well.c)};
   g=vec2(${f(Math.cos(well.r))}*g.x+${f(Math.sin(well.r))}*g.y,-${f(Math.sin(well.r))}*g.x+${f(Math.cos(well.r))}*g.y);
   view=mix(vec3(.085,.062,.042),atmosphere(vec3(axis09.x*r.x+axis09.y*r.z,r.y,axis09.x*r.z-axis09.y*r.x))*.95,1.-smoothstep(.96,1.04,disc(g,vec2(${f(well.a-.17)},${f(well.b-.17)}))));
  }
  rgb=vec3(.020,.023,.027)*(1.+.9*mote)+view*(.11+.8*fres)+vec3(.15,.155,.165)*(1.+.7*mote)*daylight;
 }else if(kind<13.5){
  float weave=(sin(s*900.)*sin(t*900.))*.05*(1.-smoothstep(1.2,3.6,dist));
  rgb*=1.+.10*(smooth2(vec2(s*8.,t*120.))-.5)*fine+.07*(smooth2(vec2(s*150.,t*4.))-.5)*fine+weave+.06*mote;
 }else if(kind<14.5){
  // 湿地を上から見た映像の色と流れ。実際の映像は写さない。
  vec2 q=vec2(s,t);float land=cloud2(q*2.6+vec2(.7,2.1*cloud2(q*1.7))),ray=.5+.5*sin(q.x*2.6+q.y*3.4+3.*cloud2(q*2.));
  rgb=mix(vec3(.035,.36,.52),vec3(.10,.50,.60),ray);
  rgb=mix(rgb,mix(vec3(.30,.36,.05),vec3(.58,.60,.12),cloud2(q*9.)),smoothstep(.45,.50,land));
  rgb=mix(rgb,vec3(.40,.33,.19),.7*(1.-smoothstep(-.62,-.1,q.y))*(1.-smoothstep(.46,.5,land)));
  rgb=mix(vec3(dot(rgb,vec3(.3,.5,.2))),rgb,.72)*.84*col;
 }else if(kind<15.5){
  vec2 q=L.xz*34.,c=floor(q);float peb=(1.-smoothstep(.1,.62,length(fract(q)-.5-.24*(vec2(hash2(c),hash2(c+3.))-.5))));
  rgb*=.5+.95*peb*(.55+.8*hash2(c+8.));rgb+=vec3(.07,.055,.04)*daylight;
 }else if(kind<16.5){
  rgb*=1.+.05*speck;
  rgb+=vec3(.62,.05,.035)*fres*.8+col*.35*pow(max(0.,1.-abs(fract(s*1.52)-.5)*2.),6.);
 }else if(kind<17.5){
  // 受付の鏡。白い室内と天井際の灯りを映す。
  vec3 r=reflect(-E,N),lo=vec3(-13.3,0.,-12.3),hi=vec3(-7.1,2.98,-4.55);
  vec3 a=max(vec3(.0),(mix(lo,hi,step(vec3(0.),r))-L)/(r+vec3(.00001)*(step(vec3(0.),r)*2.-1.)));
  float k=min(a.x,min(a.y,a.z));vec3 h=L+r*k;
  rgb=k==a.y?(r.y>0.?vec3(.60,.60,.59):vec3(.55,.55,.545)):vec3(.63,.625,.61)+vec3(.62,.61,.58)*exp(-(2.9-h.y)/.2);
  if(k==a.z&&r.z>0.&&h.x>-10.&&h.x<-8.4&&h.y<2.3)rgb=vec3(.30,.285,.25);
  if(k==a.x&&r.x>0.&&abs(h.z+10.2)<.65&&h.y<2.3)rgb=vec3(.035);
  rgb*=vec3(.80,.86,.85);
 }else if(kind<18.5||kind>20.5&&kind<21.5){
  // 階段まわり。庭と通り庭から入る外光、夜は壁のくぼみと足元の灯り。
  float open=clamp(U.y,0.,1.);
  vec3 day=col*(vec3(.61,.645,.69)*(.86+.14*N.y)*(.50+.86*open));
  vec3 lamp=col*(vec3(.17,.155,.135)+vec3(.55,.51,.455)*(.35+.65*(1.-smoothstep(0.,3.4,abs(L.y-2.1)))));
  rgb=mix(day+col*vec3(.17,.12,.07),lamp,max(night,dusk*.72));
  rgb*=1.+(kind<18.5?.15:.09)*mote+.2*speck;
 }else if(kind<19.5)rgb*=.84+.3*smooth2(vec2(L.y*3.,s*160.))+.9*fres;
 else if(kind<20.5){
  rgb=vec3(.066,.068,.073)*(1.+.22*mote);
  start.y+=.004;ray=reflect(-E,normalize(vec3(.006*speck,1.,.006*mote)));echo=.07+.5*fres;
 }else if(kind<22.5){
  vec2 q=(L.xz-${v2(film.c)})/vec2(${f(film.a)},${f(film.b)});
  float rim=1.-length(q);
  vec3 dark=vec3(.026,.03,.035)*(1.+.4*mote)+vec3(.62,.61,.57)*exp(-rim*3.9/.34)*.5;
  vec3 open=vec3(.115,.112,.15)*(1.+.4*mote);
  for(int i=0;i<3;i++){
   float g=float(i)-1.;vec2 c=vec2(g==0.?1.7:.82,-10.2+3.25*g);
   vec2 d=L.xz-c;float ahead=max(0.,-d.x);
   vec3 tint=i==0?vec3(.48,.47,.54):i==1?vec3(.86,.012,.02):vec3(.98,.56,.17);
   float beam=exp(-d.y*d.y/(.22+.55*ahead*ahead))*exp(-ahead*.62);
   open+=tint*beam*.62;dark+=vec3(.20,.21,.22)*beam*.75;
  }
  rgb=mix(dark,open,gate09)*(1.+.5*fres);
 }else{
  // 道の展示。立ち上がる路面の先に映る夕空。
  float g=clamp(t,0.,1.),q=cloud2(vec2(s*1.3,t*2.4)+vec2(time*.012,0.));
  rgb=mix(vec3(1.25,.76,.12),vec3(.88,.84,.71),smoothstep(.12,.55,g+.35*(q-.5)));
  rgb=mix(rgb,vec3(.20,.27,.56),smoothstep(.5,1.,g+.5*(q-.5)))*col;
 }
 if(echo>0.)rgb+=mirrors(start,ray,echo);
 gl_FragColor=vec4(haze(max(vec3(0.),rgb),P),1.);
}`
export const clearFragment=()=>common+`
void main(){
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 vec3 L=room(P);
 float kind=floor(U.x/64.+.0001),s=U.x-kind*64.-8.,t=U.y;
 float fres=pow(1.-clamp(dot(n,eye),0.,1.),5.);
 vec3 rgb=col;float a=1.,ink=texture2D(print09,vec2(s/32.,t)).r;
 if(kind<1.5){rgb=mix(vec3(.60,.73,.69),atmosphere(reflect(-eye,n)),.3+.6*fres);a=.07+.75*fres;}
 else if(kind<2.5){
  // 右の道の戸口から床を這う霧。
  vec2 c=L.xz-vec2(.82,-6.95);
  float reach=disc(c-vec2(-.35,.25),vec2(2.7,2.0));
  float q=cloud2(L.xz*1.35+vec2(time*.055,-time*.04)+L.y*2.4);
  float h=.12+.62*q*(1.-reach);
  a=.42*(1.-smoothstep(.15,1.,reach))*(1.-smoothstep(h-.12,h+.12,L.y))*smoothstep(.18,.6,q+.25*(1.-reach))*gate09;
  rgb=mix(vec3(.50,.42,.40),vec3(1.06,.72,.36),exp(-dot(c,c)*.42))*(.62+.55*q);
  if(a<.004)discard;
 }else if(kind<4.5){
  a=smoothstep(.25,.72,ink);
  if(kind<3.5)a*=1.-gate09;
  if(a<.01)discard;
 }else{rgb=vec3(.72,.78,.79);a=.035+.4*fres;}
 gl_FragColor=vec4(haze(rgb,P),a);
}`
