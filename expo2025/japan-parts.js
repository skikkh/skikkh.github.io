import * as T from './lib/three.module.min.js'
import {vert,varying,air,shade} from './light.js'
export const C=[394.40,80.70],rad=Math.PI/180
export const plan=(u,v)=>[C[0]+(u-600)/7.5,C[1]+(v-424)/7.5]
export const at=(p,y)=>[p[0],y,p[1]]
export const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
export const step=(p,x,z,a=0)=>[p[0]+x*Math.cos(a)-z*Math.sin(a),p[1]+x*Math.sin(a)+z*Math.cos(a)]
export const polar=(r,a,p=C)=>step(p,r,0,a*rad)
export const bearing=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])
export const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
// 0 内装、1 CLT、2 屋外、3 金属、4 三和土、5 発光、6 波板、7 水鏡、8 投影、9 ガラス、
// 10 天井格子、11 木口、12 展示床、13 珪藻土、14 発光円盤、15 金網、16 透過光、17 箔、
// 18 培養管、19 鏡、20 分解槽、21 天井、22 機器、23 円卓、24 積層品、25 水滴、26 吹抜け、27 砂利、28 割栗石、29 合わせ鏡、30 分解中の器。
// 空の計算にある関数内変数名が、WGSL変換時にも残る。E10で使う材質だけ名前をそろえる。
const skyJP=air.replace(/\btarget\b/g,'jpSkyDirection')
export function japanBoardSky(material){
 if(skyJP!==air&&material.fragmentShader.includes(air)){
  material.fragmentShader=material.fragmentShader.replace(air,()=>skyJP)
 }
 // 継承した西側ガラス内のローカル変数もWGSLの予約語に重なる。
 material.fragmentShader=material.fragmentShader.replace(/\bref\b/g,'jpReflection')
}
const fragment=varying+skyJP+shade+`
uniform float captureFloor;
uniform sampler2D wood;
// 鏡面に写る奥の管束。各束の軸面と反射光線の交点を取り、傾きに合わせて管幅を補正する。
// 観察者の手前の178本は独立した立体。鏡の先の多重反射だけ近似。
float echoJP(vec2 hit,float span,float offsetJP,float rise,float low,float px){
 float x=mod(hit.x-offsetJP+span*.5,span)-span*.5;
 float y=hit.y-low-rise*x*x;
 float slopeJP=2.*rise*x;
 float period=.161+.023*slopeJP*slopeJP;
 float d=abs(fract(y/period)-.5)*period*inversesqrt(1.+slopeJP*slopeJP);
 float fade=smoothstep(-.02,.08,y)*(1.-smoothstep(1.61,2.21,y));
 float blur=clamp(px*.65,.003,.028);
 return fade*(1.-smoothstep(.011,.017+blur,d))*(1.-.27*smoothstep(.012,.039,px));
}
vec3 bioreactor(vec2 a,float h,vec3 ray,float px){
 vec2 dv=vec2(dot(ray.xz,vec2(.780869,.624695)),dot(ray.xz,vec2(-.624695,.780869)));
 float reach=(18.37-a.x)/max(.115,dv.x);
 float endY=h+ray.y*reach-1.65;
 float endZ=a.y+dv.y*reach;
 float farLight=smoothstep(.08,.58,dv.x)*exp(-.021*endZ*endZ-.086*endY*endY);
 float dz=max(.124,abs(dv.y));
 vec2 originJP=vec2(a.x,h),axisJP=vec2(dv.x,ray.y);
 vec2 p1=originJP+axisJP*(.493/dz);
 vec2 p2=originJP+axisJP*(2.994/dz);
 vec2 p3=originJP+axisJP*(1.43/max(.33,abs(ray.y)));
 float e1=echoJP(vec2(p1.x,abs(p1.y)),6.24,6.86,.337,.06,px);
 float e2=echoJP(vec2(p2.x,abs(p2.y)),6.63,4.65,.369,.38,px);
 float e3=echoJP(vec2(p3.x,abs(p3.y)),5.83,8.76,.412,.91,px);
 float weave=1.-(1.-.93*e1)*(1.-.74*e2)*(1.-.58*e3);
 vec3 dark=vec3(.019,.024,.038)+.064*max(.0,dv.x);
 vec3 mist=vec3(.69,.904,.51)*farLight+vec3(.083,.109,.078)*max(.0,dv.x);
 vec3 pipe=mix(vec3(.255,.339,.217),vec3(.114,.316,.118),farLight);
 return mix(dark+mist,pipe,weave);
}
// 水面から出た反射光線と板の端面・側面の交点。水盤だけで計算する。
float courtEdgeJP(vec2 p,vec2 v,vec2 a,vec2 b){
 vec2 e=b-a,d=a-p;
 float det=v.x*e.y-v.y*e.x;
 if(abs(det)<.000001)return 10000.;
 float t=(d.x*e.y-d.y*e.x)/det;
 float u=(d.x*v.y-d.y*v.x)/det;
 return t>.0&&u>=.0&&u<=1.?t:10000.;
}
// 木板の中心、回転角と四隅は3-46の60組を各板の座標に戻して平均。
vec2 courtSlatJP(vec2 p,vec2 v,float angle){
 vec2 u=vec2(cos(angle),sin(angle));
 vec2 w=vec2(-u.y,u.x);
 vec2 originJP=vec2(dot(p,u),dot(p,w)),rayJP=vec2(dot(v,u),dot(v,w));
 vec2 a=vec2(12.6894,.23203),b=vec2(13.05524,.48564);
 float edge=courtEdgeJP(originJP,rayJP,a,b);
 float leftJP=courtEdgeJP(originJP,rayJP,a,vec2(14.40991,.93807));
 float rightJP=courtEdgeJP(originJP,rayJP,b,vec2(14.71552,1.2618));
 float t=min(edge,min(leftJP,rightJP));
 return vec2(t,edge<=t?.8:leftJP<=t?.88:.72);
}
vec3 courtWoodJP(vec2 xy,float h,float tone,float side,float on){
 float panel=fract(atan(xy.y,xy.x)*9.549297);
 float deep=mix(.53,1.,smoothstep(.017,.8,panel));
 float direct=smoothstep(-.51,.77,-xy.x*.026+xy.y*.086);
 vec3 timber=vec3(.816,.646,.493)*tone*side;
 vec3 daylight=timber*(.43+.78*direct)*(.51+.49*deep)*(.78+.22*smoothstep(.0,.37,h));
 float spread=.057+.077*max(.0,h);
 float beam=exp(-pow(abs(panel-.65)/spread,2.));
 float lamp=mix(.51,1.09,deep)*exp(-.415*max(.0,h));
 vec3 copper=timber*vec3(.178,.108,.106)*deep+lamp*(vec3(.78,.39,.115)+beam*vec3(.66,.55,.356));
 return mix(daylight,copper,on);
}
// 6台のケース。現物の脚元にある発光帯と、台輪の接地陰をそれぞれの角度に合わせる。
vec2 caseLight(vec2 p,vec2 axis,float halfX){
 vec2 y=vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
 vec2 dist=max(vec2(0.),abs(y)-vec2(halfX,.49));
 float contact=exp(-6.45*length(dist));
 float illum=exp(-3.55*length(vec2(dist.x,y.y-.549)));
 return vec2(contact,illum);
}
// 2388秒の水跡に見える折返しをノズル番号と投滴の回数で近似。
// 滴下中と着地後の点を同じ時系列で参照。外周の回転は公式の5分/周。
float hitJP(float nozzle,float tick){
 float elbow=abs(mod(nozzle,18.)-9.);
 float phase=mod(tick+elbow,6.);
 return step(-.5,nozzle)*step(nozzle,107.5)*(1.-step(1.01,phase));
}
const float spinJP=.020943951;
const float cadenceJP=.89;
const float travelJP=.822526;
float hashJP(vec2 p){return fract(52.982*.1*fract(dot(p,vec2(.06711056,.00583715)))*10.);}
void main(){
 vec3 N=normalize(cross(dFdx(P),dFdy(P)));
 vec3 V=normalize(cameraPosition-P);
 float nv=min(abs(dot(N,V)),1.),on=max(night,smoothstep(.1,.9,after));
 vec3 c=col;
 float k=U.x, u=U.y;
 vec2 delta=P.xz-vec2(394.4,80.70);
 float r=length(delta);
 float angle=atan(delta.y,delta.x);
 // 長手方向を保ち、放射状に立てた隣の板で同じ節が並ぶのを避ける。
 float stave=floor(angle*9.5493);
 float offsetJ=hashJP(vec2(stave,46.));
 // 使用材 hinoki_planks の長手方向はテクスチャの x。両側の木目を縦にそろえる。
 vec2 timberUV=vec2(P.y*.126,u*.377)+offsetJ*vec2(.851,.347);
 vec2 gx=dFdx(timberUV),gy=dFdy(timberUV);
 float boardWidth=fwidth(u),azWidth=fwidth(angle)*104.;
 float diskWidth=fwidth(length(delta-vec2(19.733333,-5.2)));
 vec2 localShop=P.xz-vec2(333.101,106.993);
 vec2 shop=vec2(dot(localShop,vec2(.968416,.249341)),dot(localShop,vec2(-.249341,.968416)));
 vec2 wire=vec2(shop.x*10.,P.y*9.);
 wire=vec2(wire.x+wire.y,wire.x-wire.y);
 vec2 wireDx=fwidth(wire);
 vec2 deltaFarm=P.xz-vec2(369.33333,58.43333);
 vec2 farm=vec2(dot(deltaFarm,vec2(.780869,.624695)),dot(deltaFarm,vec2(-.624695,.780869)));
 float deg=degrees(angle);
 float tankRoom=smoothstep(81.,84.,deg)*(1.-smoothstep(129.86,131.,deg))*smoothstep(14.27,14.38,r)*(1.-smoothstep(35.72,36.61,r));
 float throat=min(distance(delta,vec2(30.26667,13.73333)),min(distance(delta,vec2(-32.8,6.66667)),distance(delta,vec2(3.46667,-33.06667))));
 float inside=smoothstep(14.26,14.76,r)*(1.-smoothstep(34.48,35.35,r));
 float lab=smoothstep(24.,32.,deg)*(1.-smoothstep(56.,67.,deg));
 float ceilingH=r>29.82?6.44:8.63;
 float surfaceY=2.085+1.3*sat((r-14.4)/9.3)*sat((34.85-r)/10.6);
 float above=P.y-surfaceY;
 float roughWidth=max(fwidth(P.x),fwidth(P.z));
 vec2 edgePx=fwidth(vec2(angle*42.3,r*.79));

 if(P.y<captureFloor)discard;
 float outer=smoothstep(34.,39.,r);
 float lit=.42+.58*max(dot(sun,N),0.);
 float rough=hashJP(floor(P.xz*280.))-.5;

 float rim=pow(1.-nv,3.);
 float light=mix(.84,1.,smoothstep(2.1,3.4,P.y));

 float slits=smoothstep(.825,.88,fract((angle-P.y*.013)*164.+r*.61));
 float roof=mix(.93,1.,slits);
 if(k<.5){
  float warm=.64+.21*N.y+.1*N.x-.087*N.z;
  float key=.89+.105*sin(dot(P.xz,vec2(.96,-1.23)))+.05*N.y;
  float floorShade=.66+.34*smoothstep(.0,.52,abs(above));
  float objectShade=1.-.23*smoothstep(.0,1.,abs(P.y-ceilingH)*.38);
  c*=mix(.76+N.y*.27,warm*key*floorShade,inside);
  c*=mix(.95,.66,on*(1.-inside));
  c*=mix(1.,.31+.16*smoothstep(.88,2.1,P.y),tankRoom);
  c+=inside*vec3(.061,.061,.069)*(.31+.69*rim)*objectShade;
  if(deg> -29.4&&deg< -10.8&&r>29.&&r<35.&&P.y>2.4){
   c*=mix(1.24,1.53,smoothstep(32.,34.,r));
  }
  if(r>27.45&&deg< -37.&&deg> -74.&&P.y<2.56){
   float lamp=.63+.37*cos((deg+48.)*1.18);
   c*=.65+lamp*.78;
   if(N.y>.91&&P.y<.2){
    vec2 posM=delta-vec2(14.356,-27.75);
    vec2 pM=vec2(dot(posM,vec2(.4595,-.8881)),dot(posM,vec2(.8881,.4595)));
    float base=min(distance(pM,vec2(-.654,-.944)),distance(pM,vec2(.844,.891)));
    float tableShadow=length(max(vec2(0.),abs(pM-vec2(.09,-5.1))-vec2(1.84,.31)));
    float machine=min(base-.53,tableShadow);
    c*=vec3(.859,.839,.833)*(.87+.23*rough)*(.35+.65*smoothstep(-.093,.563,machine));
    c*=.62+.38*smoothstep(.3,2.13,34.8-r);
    c*=.75+.45*smoothstep(.4,3.,r-27.5);
   }
  }
  if((shop.x<7.04&&shop.x>.08&&shop.y>.115&&shop.y<5.1)||(shop.x>8.025&&shop.x<14.38&&shop.y>.38&&shop.y<4.68)){
   float side=shop.x<7.04?min(shop.x,7.04-shop.x):min(shop.x-8.,14.459-shop.x);
   float tile=abs(fract((shop.x+shop.y)*1.44)-.5);
   float backWall=shop.x<7.04?4.62:4.01;
   float footprint=max(.0,min(side-.33,backWall-shop.y));
   float scale=1.-.47*exp(-5.24*footprint);
   if(P.y<.91){
    c*=scale*(.89+.06*rough+.08*cos(3.62*shop.y))*(1.-.06*smoothstep(.49,.5,tile));
   }else{
    float wash=.85+.15*cos((shop.x+.23)*6.);
    c*=1.041+.71*on;
    c+=vec3(.099,.086,.048)*wash*(.91+1.43*on)*smoothstep(.89,2.53,P.y);
   }
  }
 }else if(k<1.5||k>10.5&&k<11.5){
  vec3 w=textureGrad(wood,timberUV,gx,gy).rgb;
  float strip=abs(fract(u*8.19)-.5);
  float line=smoothstep(.463,.498,strip)*(1.-smoothstep(.011,.08,boardWidth));
  float lamina=hashJP(vec2(floor(8.19*u),stave))-.5;
  float patina=clamp(dot(w-vec3(.599,.465,.35),vec3(.82,.84,.28)),-.29,.26);
  c*=max(.35,1.+patina+lamina*.136)*(1.-.27*line)*light;
  float yard=1.-smoothstep(14.6,15.4,r);
  float ray=.58+.44*smoothstep(-.05,1.,dot(N,sun));
  float topShade=.51+.49*smoothstep(.0,1.47,abs(P.y-ceilingH));
  float footShade=.59+.41*smoothstep(.0,.54,abs(above));
  float corridor=mix(.84,.71+.28*cos(angle*46.5+r*1.33),inside);
  corridor=mix(corridor,.75+.24*cos(2.1*deg+.16*r),inside*lab);
  float wallGlow=.34+.66*smoothstep(.02,1.02,abs(above));
  c*=mix(ray*.98,corridor*wallGlow,inside)*mix(1.,footShade*topShade,inside);
  c*=mix(1.,.37+.43*exp(-.59*abs(P.y-2.76)),outer*on);
  c*=mix(1.,.27+.27*abs(sin(angle*55.)),tankRoom);
  if(deg> -146.&&deg< -135.&&r>27.71&&r<34.6)c*=.78+.21*cos(angle*249.9);
  if(yard>.0&&dot(N.xz,delta)<.0){
   float timberTone=max(.46,1.+patina+lamina*.136)*(1.-.27*line);
   float side=mix(.91,1.,smoothstep(12.6,14.28,r));
   c=mix(c,courtWoodJP(delta,P.y-2.085,timberTone,side,on),yard);
  }
  if(k>10.5)c*=.73;
 }else if(k<2.5){
  c*=mix(lit+.12,.22,on);
  if(shop.y<5.35&&shop.y>-.2&&shop.x>-.17&&shop.x<14.62&&P.y>.33){
   vec3 rv=reflect(-V,N);
   float cloud=.52+.48*sin(2.46*P.x+P.y*.375);
   float skyGlow=.32+.68*smoothstep(-.15,.41,rv.y+.16*cloud);
   c+=vec3(.11,.12,.131)*(.49+.51*skyGlow)*(1.-.74*on);
   c*=1.-.125*abs(sin(17.96*shop.x)*cos(shop.y));
  }
 }else if(k<3.5){
  if(P.y>6.24&&throat<6.39)discard;
  vec3 R=reflect(-V,N);
  float glint=pow(max(dot(R,sun),0.),36.);
  float bounceJP=.5+.5*cos(6.28*R.y+R.x);
  c=c*(.51+.33*abs(N.y)+.22*rim)+(.048+.41*glint+.107*bounceJP)*vec3(.91,.92,1.);
  c*=mix(1.,.44,on*(1.-inside))*mix(1.,.55+.36*bounceJP,inside);
  c*=mix(1.,.43,tankRoom);
 }else if(k<4.5){
  // 外周床に入り込む斜材の影。鋼材の配列と屋根高に合わせて投影し、三和土の目地を分ける。
  float d=abs(r-35.);
  float pavement=.942+.081*rough+.029*cos(2.21*P.x+P.z);
  // 斜めの梁と横桟を、各放射区間の実際の軒高から床へ投影する。
  vec2 pos=delta+sun.xz*(max(0.,u-P.y)/max(.164,sun.y));
  float azimuth=mod(degrees(atan(pos.y,pos.x))+360.,360.);
  vec2 interval=azimuth<33.?vec2(0.,33.):azimuth<141.?vec2(33.,140.):
    azimuth<191.?vec2(141.,191.):azimuth<240.?vec2(191.,240.):azimuth<307.?vec2(240.,307.):vec2(307.,360.);
  float bound=azimuth<33.||azimuth>307.?42.1:azimuth>191.&&azimuth<240.?45.4:azimuth<140.||azimuth>=240.?42.45:43.;
  float stepAngle=(interval.y-interval.x)/ceil(radians(interval.y-interval.x)*40./.91);
  float dist=length(pos);
  float radiusWeight=sat((bound-dist)/(bound-38.32));
  float offset=(azimuth-interval.x-2.8*radiusWeight)/stepAngle;
  float thin=abs(fract(offset+.5)-.5);
  float thick=abs(fract((azimuth-interval.x)/(3.*stepAngle)+.5)-.5);
  float beamDistance=min(thin*.913,thick*2.72);
  float joint=min(min(abs(dist-39.37),abs(dist-40.65)),abs(dist-bound+.44));
  float shadeLine=smoothstep(.019,.091+edgePx.x,min(beamDistance,joint));
  float roofShade=smoothstep(38.07,38.33,dist)*(1.-smoothstep(bound,bound+.19,dist))*step(2.41,u);
  float lightMask=mix(.45,.992,shadeLine)*(.63+.37*smoothstep(.1,2.04,d));
  float apron=smoothstep(.018,.075,abs(r-42.04));
  c*=mix(1.,lightMask*apron,roofShade)*pavement;
  float groove=abs(fract(r*.47)-.5);
  c*=1.-.11*smoothstep(.493,.5,groove)*(1.-smoothstep(.01,.05,edgePx.y));
  c*=mix(1.,.31,on);
  c+=on*vec3(.26,.149,.069)*(1.-smoothstep(.1,1.9,abs(r-36.14)));
  // 格子屋根は半径43m（南西側は45.4m）まで。その外の坂と踊場は空の下の一続きの土間で、板と手すりの影だけが落ちる。
  float cover=1.-smoothstep(-.1,.1,r-(deg>-169.&&deg<-120.?45.4:43.));
  vec3 open=c*mix(vec3(.45,.5,.58),vec3(1.21),lightAt(P,vec3(0.,1.,0.)))*(1.+.05*rough*(1.-smoothstep(.002,.02,fwidth(P.x)+fwidth(P.z))));
  c=mix(c,open,(1.-cover)*(1.-on));
 }else if(k<5.5){
  if(P.y>6.24&&throat<6.39)discard;
  c*=1.18+.23*on;
 }else if(k<6.5){
  // 開口付近の屋根裏は暗色。上から見下ろしたときの外装色は残す。
  if(V.y<0.)c*=.041+.069*smoothstep(5.77,7.4,throat);
  else c*=.94+.036*rough;
  float s=angle*104.;
  float rib=mix(1.,.78+.19*smoothstep(.02,.105,fract(s)),1.-smoothstep(.12,.53,azWidth));
  c*=rib*mix(.72+.61*abs(dot(N,sun)),.166,on);
 }else if(k<7.5){
  // 直径19m、水深10cm、底に敷石。視線の鏡像が円筒を横切る高さで木壁と空を分ける。
  vec3 v=reflect(-V,vec3(0.,1.,0.));
  float b=dot(delta,v.xz),d2=max(.00001,dot(v.xz,v.xz));
  float t=(-b+sqrt(max(0.,b*b+d2*(207.41-r*r))))/d2;
  vec2 hit=delta+v.xz*t;
  vec2 localJP=delta-vec2(.1603,-.11968);
  float first=floor(atan(hit.y,hit.x)*9.549297)*.104719755;
  float side=1.;
  for(int j=-2;j<=1;j++){
   vec2 testJP=courtSlatJP(localJP,v.xz,first+float(j)*.104719755);
   if(testJP.x<t){t=testJP.x;side=testJP.y;}
  }
  hit=delta+v.xz*t;
  float h=t*v.y-.026;
  float az=atan(hit.y,hit.x);
  float seed=hashJP(vec2(floor(az*9.549297),46.));
  vec2 uvJP=vec2(h*.126,fract(az*9.549297)*.387)+seed*vec2(.851,.347);
  vec3 texJP=textureLod(wood,uvJP,2.54).rgb;
  float tone=clamp(.56+texJP.g,.73,1.22);
  vec3 refl=courtWoodJP(hit,h,tone,side,on);
  refl=mix(refl,atmosphere(v)*.91,smoothstep(9.18,9.41,h));
  vec3 bottom=vec3(.085,.087,.099)*(.78+.56*hashJP(floor(P.xz*35.))+.16*rough);
  c=mix(bottom*mix(1.,.16,on),refl,.46+.497*pow(1.-nv,2.15));
 }else if(k<8.5){
  // 投影の濃淡は上下の同じ位置に戻す。粒子は接点で細く、周囲と端の面は暗く残す。
  float rise=abs(P.y-4.845);
  float capFade=1.-smoothstep(3.65,4.59,rise);
  float faceLight=pow(nv,.81)*capFade;
  float spiral=.72*sin(u*3.141593+rise*2.9-.27*time)+.27*cos(8.378*u-rise*3.31);
  float stream=smoothstep(-.06,.92,spiral)*(.54+.46*cos(rise*7.86-.47*time));
  vec2 uvv=vec2(u*55.,rise*41.-time*.69);
  float tiny=hashJP(floor(uvv));
  float particle=(1.-smoothstep(.0,.38,length(fract(uvv)-.5)))*smoothstep(.895,1.,tiny);
  c=vec3(.041,.042,.081)+vec3(.176,.164,.435)*faceLight;
  c+=vec3(.52,.637,.81)*(stream*.66+particle*.76)*faceLight;
  c+=vec3(.26,.31,.54)*particle*(.33+.67*capFade);
 }else if(k<9.5){
  vec3 rv=reflect(-V,N);
  float gleamJP=pow(max(0.,cos(15.*rv.x+8.*rv.z)),15.);
  c=mix(col,vec3(.73,.81,.84),.12+.64*rim)*mix(.95,.41,on*(1.-inside));
  c*=.94-.56*inside-.19*tankRoom;
  c+=.21*gleamJP*inside+.16*pow(max(dot(rv,sun),0.),18.);
  if(throat<3.71)c*=.174;
  if(shop.y>.04&&shop.y<5.16&&shop.x>.05&&shop.x<14.49){
   float glint=pow(max(.0,dot(rv,vec3(.53,.816,.23))),11.);
   c=vec3(.72,.78,.83)*(.32+rim+glint);
  }
  float opacityJP=.086+.36*rim+.039*gleamJP;
  // 水槽の前面。ガラス下側に灰色のドットが密集し、手摺の上で消えていく。
  if(r>24.644&&r<24.705&&deg>26.5&&deg<52.82&&above<1.6){
   vec2 site=vec2(angle*24.68,above);
   vec2 coordJP=site*14.8;
   float radiusJP=.068+.267*exp(-2.31*abs(above-.59))*(.46+.54*cos(site.x*3.1));
   float markJP=1.-smoothstep(radiusJP,radiusJP+.084,length(fract(coordJP)-.5));
   opacityJP+=.31*markJP*(1.-smoothstep(.016,.031,roughWidth));
   c=mix(c,vec3(.526,.553,.547),markJP);
  }
  gl_FragColor=vec4(haze(c,P),opacityJP);return;
 }else if(k<10.5){
  if(throat<6.39)discard;
  vec2 g=abs(fract(P.xz*vec2(2.48,2.48))-.5);
  float grid=max(g.x,g.y);
  if(grid<.469)discard;
  c*=.34+.17*smoothstep(2.,7.,throat);
 }else if(k<12.5){
  // プラント発酵室の折返し床。
  if(tankRoom>.01)c*=mix(1.,.25+.1*abs(cos(r*1.1)),tankRoom);
  if(throat<3.375)discard;
  float pool=1.-smoothstep(0.,.26,r-9.5);
  float direct=mix(.74,1.,smoothstep(0.,1.6,abs(r-14.)));
  float wallShadow=smoothstep(.0,.97,min(abs(r-34.72),abs(r-14.42)));
  float field=.88+.11*sin(.73*P.x-1.5*P.z)+.078*cos(1.8*P.x+P.z);
  c*=mix(.65,.46,on*(1.-inside))*(.98+.141*rough)*direct*(1.-.25*pool);
  c*=field*(.63+.37*wallShadow);
  if(farm.x>0.&&farm.x<18.38&&abs(farm.y)<1.842){
   float glowJP=exp(-2.87*farm.y*farm.y)*(.157+.61*smoothstep(5.,17.5,farm.x));
   vec3 echo=bioreactor(farm,0.,reflect(-V,N),roughWidth);
   vec3 walkJP=vec3(.035,.042,.056)+vec3(.434,.674,.28)*glowJP;
   c=mix(walkJP,echo,smoothstep(.927,.955,abs(farm.y)));
  }
  if(r<14.42){
   c*=mix(1.,.61,on);
   c+=vec3(.45,.268,.095)*on*exp(-1.35*abs(r-12.68));
  }
  if(deg< -142.&&deg> -171.&&r>28.)c+=vec3(.067,.098,.126)*wallShadow;
  if(tankRoom>.45){
   float edge=min(min(abs(r-19.11),abs(r-21.61)),min(abs(r-28.52),abs(r-30.96)));
   c+=vec3(.258,.195,.126)*exp(-8.59*edge);
  }
  float turntable=length(delta-vec2(19.733333,-5.2));
  c*=.43+.57*smoothstep(2.97,3.98,turntable);
  if(deg> -99.&&deg< -46.&&r<28.35){
   vec2 w0=caseLight(delta-vec2(-.133,-21.867),vec2(1.,0.),1.284);
   vec2 w1=caseLight(delta-vec2(2.,-16.267),vec2(.994522,.104529),1.284);
   vec2 w2=caseLight(delta-vec2(6.133,-20.267),vec2(.961262,.275637),1.284);
   vec2 w3=caseLight(delta-vec2(10.133,-15.067),vec2(.48481,-.87462),1.284);
   vec2 w4=caseLight(delta-vec2(5.6,-24.533),vec2(.984808,.173648),1.64);
   vec2 w5=caseLight(delta-vec2(14.,-21.067),vec2(.86603,.5),1.64);
   vec2 shine=max(max(max(w0,w1),max(w2,w3)),max(w4,w5));
   c*=1.31-.63*shine.x;
   c+=vec3(.653,.593,.496)*shine.y;
  }
  if(lab>.2&&r>22.8&&r<25.5)c+=vec3(.087,.106,.111)*exp(-2.*abs(r-24.22))*lab;
  // 4つの円卓の下端からの漏れ光。展示台の中心は図面角と壁面の内側への調整値。
  float a=atan(-delta.y,-delta.x);
  float b=clamp((a-.378)*9.15,0.,1.);
  float arc=.378+.1092*step(.5,b);
  float rr=r>31.62?33.23:30.01;
  float q=distance(-delta,vec2(cos(arc),sin(arc))*rr);
  c+=vec3(.58,.578,.46)*exp(-4.31*abs(q-.89));
  if(r>28.&&r<35.&&P.x>418.&&P.z<77.)c*=1.15+.47*on;
 }else if(k<13.5){
  // 直径6.2m、5分に1周。目地は同心のタイル。投滴の原プログラムは未入手。
  vec2 p=delta-vec2(19.733333,-5.2);
  float az=atan(p.y,p.x);
  float phase=az-time*spinJP;
  float d=length(p),band=floor(d/.51);
  float tileN=floor(6.283185*(band+.5)+.5);
  float seam=abs(fract(phase*tileN*.159155+.42*band)-.5);
  float groove=1.-smoothstep(0.,.005+diskWidth,abs(fract((d+.255)/.51)-.5));
  float joint=smoothstep(.487,.5,seam);
  float surface=.94+.104*hashJP(vec2(band,floor(phase*tileN*.159155+.42*band)))+.08*rough;
  vec2 rel=vec2(dot(p,vec2(.891568,-.452886)),dot(p,vec2(.452886,.891568)));
  float bright=exp(-.42*rel.y*rel.y-.108*(rel.x-1.51)*(rel.x-1.51));
  c=vec3(.851,.833,.861)*(.18+.81*bright)*surface*(1.-.21*groove-.16*joint);
  float since=mod(az+.47+6.283185,6.283185);
  float nozzle=floor((d-.018)/.0278+.5);
  float tick=floor((time-since/spinJP)/cadenceJP+.5);
  float age=time-tick*cadenceJP;
  vec2 offset=vec2(d-.018-nozzle*.0278,(age*spinJP-since)*d);
  float fade=1.-smoothstep(1.6,51.,age);
  float dotMask=1.-smoothstep(.006,.017+.47*diskWidth,length(offset));
  float wet=hitJP(nozzle,tick)*dotMask*fade*step(.0,age);
  c*=1.-.63*wet*(.39+.61*exp(-.19*age))*(1.-smoothstep(.014,.031,diskWidth));
 }else if(k<14.5){
  float pulse=.5+.5*sin(time*.88+.27*P.x+.53*P.z);
  c*=.74+.27*pulse+.31*pow(.5+.5*sin(time*1.49+u),2.);
 }else if(k<15.5){
  vec2 f=abs(fract(wire)-.5);
  if(min(f.x,f.y)>.041||max(wireDx.x,wireDx.y)>.44)discard;
  c*=mix(.72,.38,on);
 }else if(k<16.5){
  // 1533秒、発光面の縦の継ぎ目と床との見切り。実体の前に模様を重ねない。
  float halo=exp(-.11*farm.y*farm.y-.114*(P.y-4.026)*(P.y-4.026));
  float jointJP=abs(fract(farm.y*.79)-.5);
  float gapJP=1.-smoothstep(.0004,.002+min(.013,roughWidth),jointJP);
  c=mix(vec3(.184,.45,.109),vec3(.954,1.,.857),halo);
  c*=1.-.49*gapJP*(1.-smoothstep(.008,.021,roughWidth));
 }else if(k<17.5){
  // SLIMの多層断熱材。箔面の大きな折れは立体、細かいしわは照明の反射。
  vec3 foilDirection=reflect(-V,N);
  vec2 uv=vec2(P.x+P.z*.67,P.y-P.z*.74);
  float fold=sin(uv.x*126.+uv.y*173.+1.19*sin(uv.x*261.-uv.y*155.));
  float grain=hashJP(floor(uv*280.))-.5;
  float shine=.51+.47*abs(foilDirection.y)+.31*fold+.628*grain;
  c*=max(.27,shine);
  c+=vec3(1.,.923,.582)*smoothstep(1.064,1.36,shine);
 }
 else if(k<18.5){
  // 培養管。接写にある半透明の蛇腹とハイライト。
  float pulse=.89+.11*cos(P.y*318.+farm.x*242.+farm.y*215.);
  vec3 reflected=reflect(-V,N);
  float shine=pow(max(.0,dot(reflected,vec3(.71,.45,.54))),14.);
  float incident=.67+.24*abs(N.y)+.25*max(.0,dot(N,vec3(.78,.0,.625)));
  float back=.54+.24*smoothstep(.1,17.,farm.x);
  back*=.95+.13*cos(11.21*farm.y+1.6*farm.x);
  c=c*incident*back*mix(1.,pulse,1.-smoothstep(.002,.02,roughWidth));
  c+=vec3(.69,.795,.516)*(.197*rim+.51*shine+.029);
 }else if(k<19.5){
  c=bioreactor(farm,above,reflect(-V,N),roughWidth);
 }else if(k<20.5){
  // 分解槽の水、底からの光、側面の映り込み
  float displaced=above+.012*cos(P.x*23.+time)*cos(P.z*43.-time);
  float dist=abs(displaced-1.057);
  float shimmer=.72+.28*sin(time*.78+.67*P.z+8.*P.x)*sin(P.x*16.+P.z*4.);
  float glow=exp(-dist*3.5)*shimmer;
  float flow=u*13.;
  vec2 bubbles=vec2(flow,(P.y-time*(.081+.067*hashJP(vec2(floor(flow),35.))))*11.);
  vec2 bubbleCell=floor(bubbles);
  float seed=hashJP(bubbleCell);
  float sparkle=1.-smoothstep(.025,.084+clamp(roughWidth*7.,.02,.16),length(fract(bubbles)-vec2(.21+.57*seed,.5)));
  c=vec3(.029,.056,.084)+vec3(.249,.374,.388)*glow;
  c+=vec3(.113,.137,.116)*rim+sparkle*smoothstep(.59,.89,seed)*vec3(.47,.58,.604);
 }else if(k<21.5){
  if(V.y>0.&&N.y>.75||throat<6.39)discard;
  c*=.67+.22*abs(sin(r*2.04));
 }else if(k<22.5){
  vec3 rv=reflect(-V,N);
  float kick=pow(max(.0,dot(rv,vec3(.73,.48,-.48))),11.);
  c*=.54+.32*smoothstep(0.,.72,above)+.08*N.x+.16*N.z;
  c+=vec3(.17,.17,.164)*kick;
 }else if(k<23.5){
  float foot=exp(-2.35*abs(above-.095));
  float sheen=.27+.36*abs(N.x)+.18*N.z+.15*rim;
  c=c*sheen+vec3(.39,.389,.38)*foot;
 }else if(k<24.5){
  // 黄褐色の積層品と円筒金物。段は木目にせず、反射方向で変化させる。
  float stria=mix(1.,.91+.09*cos(P.y*976.),1.-smoothstep(.001,.013,roughWidth));
  float spec=pow(max(0.,dot(reflect(-V,N),vec3(-.424,.524,.739))),4.);
  float fill=.36+.49*abs(N.z)+.26*abs(N.x)+.079*sin(63.*P.y);
  c=c*stria*fill+vec3(.96,.81,.59)*(.42*spec+.24*rim);
  c*=1.-.59*tankRoom;
 }else if(k<25.5){
  float tick=ceil(time/cadenceJP);
  float elapsed=travelJP+time-tick*cadenceJP;
  float dropY=7.419-4.905*elapsed*elapsed;
  if(elapsed<0.||abs(P.y-dropY)>.009+.017*elapsed||hitJP(u,tick)<.5)discard;
  c=vec3(.777,.833,.918)*(.52+.48*rim);
 }else if(k<26.5){
  c*=.61+.21*nv;
 }else if(k<27.5){
  // 割栗石の列。奥側の細かい石の隙間を、前景の立体と区別して描く。
  vec2 grid=P.xz*16.;
  vec2 cell=floor(grid);
  vec2 jitter=vec2(hashJP(cell),hashJP(cell+vec2(173.,11.)));
  vec2 local=fract(grid)-.36-.23*jitter;
  float spacing=max(abs(local.y),abs(local.x)*.79+abs(local.y)*.41);
  c=vec3(.336,.323,.307)*(.63+.64*jitter.x)*(.54+.46*(1.-smoothstep(.32,.51,spacing)));
  c*=mix(.97,.21,on);
 }else if(k<28.5){
  // 石の割れた斜面に空の光を回す。垂直面と底は暗く、面ごとの稜を残す。
  float micron=hashJP(floor(P*113.).xy+floor(P.zy*83.))-.5;
  float scatter=.42+.47*abs(N.y)+.275*max(.0,dot(sun,N));
  float grainJP=.36*micron+.19*rough;
  c*=max(.19,scatter+grainJP*(1.-smoothstep(.006,.039,roughWidth)));
  float warmJP=exp(-.86*distance(P.xz,vec2(343.858,100.437)));
  c*=mix(vec3(.961,1.,1.037),vec3(.135,.13,.139)+warmJP*vec3(.312,.207,.106),on);
 }else if(k<29.5){
  // 壁面の両端は合わせ鏡。反射した視線上の発光面の列と薄暗い木壁を近似。
  vec3 reflected=reflect(-V,N);
  float d=clamp((P.y-2.073)/max(.015,-reflected.y),.0,46.);
  vec2 xy=delta+reflected.xz*d;
  float rMirror=length(xy);
  vec2 gridJP=vec2(rMirror,atan(xy.y,xy.x)*23.)*1.33;
  vec2 cell=floor(gridJP);
  float id=hashJP(cell);
  vec2 shift=vec2(id,hashJP(cell+vec2(21.,22.)))*.62+.19;
  float dotJP=length(fract(gridJP)-shift);
  float wave=.53+.27*cos(1.52*id+time*.8+.44*cell.y)+.16*sin(cell.x*.6-time);
  float discs=(1.-smoothstep(.122,.19+clamp(roughWidth,.0,.05),dotJP))*wave;
  float visible=smoothstep(14.5,16.,rMirror)*(1.-smoothstep(33.5,35.,rMirror))*smoothstep(.0,.052,-reflected.y);
  vec3 siding=vec3(.171,.119,.086)*(.61+.33*cos(r*5.21))*(1.-smoothstep(3.,7.56,P.y));
  vec3 ghost=vec3(.72,.76,.82)*discs*exp(-.062*d)+vec3(.095,.047,.023)*id;
  c=vec3(.029,.031,.043)+mix(siding,ghost,visible);
  c*=.81+.19*smoothstep(.004,.024,abs(fract(r*.92)-.5));
 }else{
  // 直径23 cmの五つの器。底径の変化と、発光して見える桜、枝の陰影。
  float stageJP=clamp(4.-floor((deg-30.82)/4.36),.0,4.);
  float highJP=clamp((P.y-4.8369245)/.13,.0,1.);
  vec2 uvJP=vec2(u,highJP)*vec2(2.08,2.8);
  float pick=hashJP(floor(uvJP));
  vec2 xy=fract(uvJP)-vec2(.34+.23*pick,.49);
  float phi=atan(xy.y,xy.x);
  float petal=.91+.19*cos(5.*phi);
  float span=(.096+.072*stageJP)*smoothstep(.18,.52,highJP);
  float hole=(1.-smoothstep(span*petal,span*petal+.059,length(xy)))*step(.92-.188*stageJP,pick);
  float stem=abs(highJP-(.46+.128*sin(2.33*u)+.044*cos(5.38*u)));
  float branchJP=(1.-smoothstep(.008,.026,stem))*smoothstep(1.83,4.,stageJP);
  float fill=.439+.58*highJP+.16*rim+.077*rough;
  c=mix(vec3(.727,.824,.867)*fill,vec3(1.083,1.12,1.156),hole);
  c*=1.-.694*branchJP;
 }
 if(k<5.5||k>9.5&&k<12.5){
  // 珪藻土の部屋。外側の木壁と陳列棚からの光を抑え、盤上の投光だけを残す。
  float inRoom=(1.-smoothstep(5.07,8.18,distance(delta,vec2(19.733333,-5.2))))*smoothstep(14.25,14.37,r);
  c*=1.-.862*inRoom;
  // 投影面の裏と前室は暗く、スロープ側へ向かって徐々に明るくなる。
  float bay=(1.-smoothstep(35.9,37.34,r))*smoothstep(1.78,2.2,P.y);
  float shade=mix(smoothstep(3.29,7.08,throat),smoothstep(5.61,10.56,throat),bay);
  c*=mix(.13,1.,shade);
  if(k>11.5)c+=vec3(.92,.82,.705)*exp(-6.64*abs(throat-3.46));
 }
 gl_FragColor=vec4(haze(c,P),1.);
}`

export function japanParts(path){
 const buckets=[]
 let group=0,seed=56
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function section(i){group=i}
 function face(points,tint,kind=0,u=0,walk=false,uv=null){
  const id=uv?(kind===-1?9:8):kind===9?7:group
  const b=buckets[id]??={p:[],c:[],v:[],i:[]}
  const start=b.p.length/3
  for(let i=0;i<points.length;i++){
   b.p.push(...points[i])
   b.c.push((tint>>16)&255,(tint>>8)&255,tint&255)
   if(uv)b.v.push(...uv[i])
   else b.v.push(kind,Array.isArray(u)?u[i]:u)
  }
  for(let i=2;i<points.length;i++){
   b.i.push(start,start+i-1,start+i)
   if(walk)path.floor(points[0],points[i-1],points[i])
  }
 }
 // 四角い底の対角を振り、上端は高さの異なる二点を結ぶ割れ口にする。
 function rock(p,y,d,c){
  const a=random()*6.283185,b=.46+.32*random(),h=.31+.57*random()
  const s=.19+.53*random(),e=.16+.44*random()
  const q=(x,z,h)=>at(step(p,d*x,d*z,a),y+d*h)
  const A=q(-.88,-b,.01),B=q(.55+s*.59,-b*.93,-.047),D=q(-.56-e*.48,b*.86,-.051)
  const F=q(.87,b+.07,.041),G=q(-s,.132-e*.55,h),H=q(e,.33-.38*s,.29+.31*(1.-h))
  face([A,B,H,G],c,28)
  face([D,G,H,F],c,28)
  face([A,G,D],c,28)
  face([F,H,B],c,28)
 }
 function panel(p,q,b,t,c,k,off=0){
  const L=len(p,q)
  face([at(p,b),at(q,b),at(q,t),at(p,t)],c,k,[off,off+L,off+L,off])
 }
 function bar(p,q,w,b,t,c,k=0,block=false){
  const a=bearing(p,q),m=step(p,0,-w/2,a),n=step(q,0,-w/2,a),o=step(q,0,w/2,a),l=step(p,0,w/2,a)
  panel(m,n,b,t,c,k);panel(o,l,b,t,c,k);panel(n,o,b,t,c,k);panel(l,m,b,t,c,k)
  face([m,n,o,l].map(v=>at(v,t)),c,k)
  face([l,o,n,m].map(v=>at(v,b)),c,k)
  if(block)path.block(p,q,w/2)
 }
 function box(p,w,d,b,t,c,k=0,a=0,block=false){
  bar(step(p,-w/2,0,a),step(p,w/2,0,a),d,b,t,c,k,block)
 }
 function rod(p,q,w,c,k=3,n=5){
  const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],l=Math.hypot(dx,dy,dz)||1
  const a=Math.atan2(dz,dx),s=Math.sin(a),h=Math.cos(a)
  const ring=[]
  for(let i=0;i<n;i++){
   const angle=2*Math.PI*i/n,x=w*Math.cos(angle),y=w*Math.sin(angle)
   ring.push([-s*x-h*dy*y/l,y*(h*dx+s*dz)/l,h*x-s*dy*y/l])
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,add=(p,u)=>p.map((x,m)=>x+ring[u][m])
   face([add(p,i),add(p,j),add(q,j),add(q,i)],c,k)
  }
 }
 function turn(p,rings,c,k=0,n=18,caps=true){
  let prev
  for(const [y,r] of rings){
   const line=Array.from({length:n},(_,i)=>at(polar(r,360*i/n,p),y))
   if(prev){
    for(let i=0;i<n;i++){
     const j=(i+1)%n
     face([prev[i],prev[j],line[j],line[i]],c,k,[i/n*6,(i+1)/n*6,(i+1)/n*6,i/n*6])
    }
   }else if(caps)face(line,c,k)
   prev=line
  }
  if(caps)face(prev,c,k)
 }
 function cyl(p,r,b,t,c,k=0,n=12){turn(p,[[b,r],[t,r]],c,k,n)}
 function print(p,q,y,h,u,v,w,d){
  face([at(p,y),at(q,y),at(q,y+h),at(p,y+h)],0xffffff,0,0,false,
   [[u,v+d],[u+w,v+d],[u+w,v],[u,v]].map(([x,z])=>[x/2048,z/2304]))
 }
 function plantPrint(p,q,y,h,u,v,w,d){
  face([at(p,y),at(q,y),at(q,y+h),at(p,y+h)],0xffffff,-1,0,false,
   [[u,v+d],[u+w,v+d],[u+w,v],[u,v]].map(([x,z])=>[x/1536,z/928]))
 }
 function meshes(light,letters,plantLetters){
  const result=[]
  for(const [i,b] of buckets.entries()){
   if(!b)continue
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(b.c,3,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(b.v,2))
   g.setIndex(b.i);g.computeBoundingSphere()
   const glass=i===7
   const m=new T.ShaderMaterial({vertexColors:true,side:i>=8?T.FrontSide:T.DoubleSide,transparent:glass,
    depthWrite:!glass,uniforms:i>=8?{...light.uniforms,jpPrint:{value:i===8?letters:plantLetters},jpStart:{value:i===8?0:-1}}:light.uniforms,
    vertexShader:vert,fragmentShader:i<8?fragment:varying+skyJP+`
    uniform sampler2D jpPrint;
    uniform float jpStart;
    uniform float captureFloor;
    void main(){
     vec2 coord=U;
     bool screen=jpStart>=0.&&U.y>.4445&&U.y<.7222;
     if(screen){
      // 連続映像で隣接する表示を確認した時刻の中点。実際のループ長は不明。
      float elapsed=max(time-jpStart,0.);
      float index=step(1.75,elapsed)+step(5.,elapsed)+step(8.25,elapsed)+step(11.25,elapsed)+step(14.5,elapsed);
      coord.x+=index*.166015625;
     }
     vec4 tex=texture2D(jpPrint,coord);
     if(P.y<captureFloor||tex.a<.41)discard;
     float on=max(night,after);
     vec3 colorJP=tex.rgb*mix(.99,.83,on);
     if(screen){
      vec3 V=normalize(cameraPosition-P);
      float glint=.19*pow(1.-abs(V.z),2.);
      colorJP=tex.rgb*mix(.63,.96,on)+glint*vec3(.7,.86,.94);
     }
     gl_FragColor=vec4(haze(colorJP,P),1.);
    }`})
   m.forceSinglePass=true
   const mesh=new T.Mesh(g,m)
   mesh.name='E10 '+['屋根・外周','折返し通路','中庭と躯体','Plant','Farm','Factory','植栽と物販','ガラス','案内表示','分解槽の表示'][i]
   mesh.userData.group=46
   if(i===8)mesh.userData.label='japan-letter'
   if(i===9)mesh.userData.label='japan-plant-letter'
   result.push(mesh)
  }
  return result
 }
 return {face,panel,bar,box,rock,rod,turn,cyl,print,plantPrint,section,meshes,random,...path}
}
