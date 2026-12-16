import {shellJoints} from './globe-surfaces.js'
import {westFinish} from './west-court.js'
import {uploadLighting} from './static-memory.js'
import {layered} from './volume-layers.js'
import {readModel} from './resources.js'
import {reflectedIris} from './irisLight.js'
import {areaRig,localLight} from './linear-light.js'
import {microSurface,reflectiveInterface,residualDrops} from './micro.js'
import {displayFilter,buildingInput,receiveLight,lighting} from './lighting.js'
import {wallLight} from './cascades.js'
import {timberShader} from './timber.js'
import {stains} from './wet.js'
import {dayCurve,cloudShader} from './weather.js'
import {heavens} from './mirage.js'
import * as T from './lib/three.module.min.js'
import {texture,voxel} from './data.js'
const v3=(...a)=>new T.Vector3(...a)
const wrap=value=>({value})
const varying=`
varying vec3 P;
varying vec2 U;
varying vec3 col;
varying vec3 toolNormal;
`
const vert=varying+buildingInput+`
#ifdef PRINT_ATLAS
attribute vec4 printUV;
#endif
void main(){
  `+receiveLight+`
  U=uv;
  #ifdef PRINT_ATLAS
  U=uv*printUV.zw+printUV.xy;
  #endif
  col=vec3(1.);
  vec4 world=vec4(position,1.);
  vec3 normalL=normal;
  #ifdef USE_INSTANCING
    world=instanceMatrix*world;
    mat3 frame=mat3(instanceMatrix);
    normalL=frame*(normal/max(vec3(.0000001),vec3(dot(frame[0],frame[0]),dot(frame[1],frame[1]),dot(frame[2],frame[2]))));
  #endif
  #ifdef USE_INSTANCING_COLOR
    col=instanceColor;
  #endif
  #ifdef USE_COLOR
    col*=color.rgb;
  #endif
  toolNormal=normalize(mat3(modelMatrix)*normalL+vec3(.000000001));
  world=modelMatrix*world;
  P=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const air=`
uniform vec3 sun;
uniform float dusk,night,fire,dream,rain,after,waterNight;
uniform vec3 spill;
uniform vec3 upperSky,middleSky,lowSky,beltSky;
uniform float droneSky;
uniform vec3 eventColor;
uniform sampler2D sky;
uniform float time;
float sat(float x){return clamp(x,0.,1.);}
vec3 atmosphere(vec3 ray){
  float az=atan(ray.z,ray.x)-atan(sun.z,sun.x);
  vec2 uv=vec2(az*.15915494+mix(.595,.59985,dusk),1.-asin(clamp(ray.y,-1.,1.))*.63662);
  vec3 c=textureLod(sky,vec2(uv.x+time*.000045,min(.998,uv.y)),0.).rgb;
  vec3 day=pow(c,vec3(1.22,1.09,.96))*vec3(.98,1.025,1.055);
  vec3 evening=pow(c,vec3(1.29,1.73,1.94))*vec3(1.12,.96,.91)+vec3(.045,.026,.1);
  c=mix(day,evening,dusk);
  float d=sat(dot(sun,ray));
  c+=vec3(1.,.73,.42)*dusk*(.32*pow(d,20.)+.54*pow(d,470.));
  if(night>.5){
    vec3 nightSky=vec3(.009,.019,.055)+c*vec3(.029,.04,.06);
    nightSky+=vec3(.122,.088,.075)*pow(1.-sat(ray.y),8.);
    nightSky+=eventColor*.077*pow(1.-sat(ray.y),3.);
    // 閉幕の観覧映像では空の青い被りが少ない。地平沿いの灯と実際の光点による照り返しは別に保つ。
    if(fire>.5)nightSky*=mix(vec3(.72,.60,.54),vec3(.31,.25,.175),smoothstep(.0,.32,ray.y));
    nightSky+=spill*vec3(.17,.14,.13)*pow(sat(dot(normalize(vec3(-.24,.24,1.)),ray)),5.);
    if(droneSky>.5){
      vec3 target=normalize(vec3(-.257,.302,1.));
      float concentration=pow(sat(dot(target,ray)),18.);
      float intensity=pow(sat(dot(target,ray)),3.);
      vec3 gradient=mix(lowSky,beltSky,smoothstep(.108,.278,ray.y));
      gradient=mix(gradient,middleSky,smoothstep(.25,.393,ray.y));
      float lobe=pow(sat(dot(target.xz,normalize(ray.xz+vec2(.00001,0.)))),13.);
      vec3 flightTint=mix(upperSky,gradient,max(concentration,lobe*(1.-smoothstep(.39,.629,ray.y))));
      nightSky=mix(nightSky,flightTint,intensity);
    }
    return nightSky*mix(vec3(1.),vec3(.57,.405,.229),waterNight);
  }
  return mix(c,mix(vec3(.79,.865,.957),vec3(.99,.74,.54),dusk),smoothstep(-.15,.025,-ray.y));
}
vec3 haze(vec3 c,vec3 p){
  vec3 delta=p-cameraPosition;
  float dist=length(delta);
  float glow=pow(sat(dot(normalize(delta),sun)),6.);
  vec3 fog=mix(vec3(.67,.805,.896),vec3(.578,.57,.702),dusk);
  fog+=glow*vec3(.184,.113,.065)*dusk;
  fog=mix(fog,vec3(.262,.345,.536),after);
  if(night>.5)fog=mix(vec3(.039,.065,.112),vec3(.123,.153,.282),dream*.84);
  else fog+=glow*vec3(.208,.122,.08)*(1.-after);
  float fogAmt=dist*(.00016+.00009*dusk)+max(0.,dist-885.)*.000677;
  fogAmt*=1.-.38*smoothstep(290.,1060.,cameraPosition.y+length(cameraPosition.xz)*.52);
  if(night>.5&&dist>875.)fogAmt*=.74;
  return mix(c,fog,1.-exp(-fogAmt));
}
`
const shade=`
uniform mat4 shadowTransform,nearTransform;
uniform sampler2D shadow,closeShadow;
uniform float coarse;
float visibility(sampler2D depth,vec3 v,float bias,float softness){
  float result=0.;
  vec2 unit=1./vec2(textureSize(depth,0));
  for(int i=0;i<8;i++){
    float r=float(i)+.5;
    vec2 offset=vec2(sin(r*2.4),cos(r*2.4))*sqrt(r)*softness*unit;
    result+=smoothstep(-.000025,.000025,texture2D(depth,v.xy+offset).r-v.z+bias);
  }
  return result*.125;
}
// 近くの壁で各サンプルの比較深度を受光面の傾きに合わせる。
// 同一面が浅い角度で自己遮蔽する格子や、手すり下の影の浮きを減らす。
float softContact(vec3 v,vec3 n,float incidence){
  vec2 screen=vec2(textureSize(closeShadow,0));
  vec2 at=v.xy*screen-.5,uv=fract(at);
  vec2 rightUp=vec2(dot(n,vec3(nearTransform[0][0],nearTransform[1][0],nearTransform[2][0])),
                    dot(n,vec3(nearTransform[0][1],nearTransform[1][1],nearTransform[2][1])))*38.;
  vec2 gradient=(76./269.9)*rightUp/(screen*max(.163,incidence));
  ivec2 base=ivec2(floor(at));
  float result=0.;
  for(int j=-1;j<=2;j++)for(int i=-1;i<=2;i++){
    vec2 offset=vec2(float(i),float(j))-uv;
    vec2 w=max(vec2(0.),min(vec2(1.),2.-abs(offset)));
    float a=texelFetch(closeShadow,base+ivec2(i,j),0).r;
    float delta=a-v.z-dot(gradient,offset);
    result+=w.x*w.y*smoothstep(-.000027,.000017,delta+.000035);
  }
  return result/9.;
}
float lightAt(vec3 p,vec3 n){
  float incidence=dot(n,sun);
  if(incidence<=0.)return 0.;
  vec3 v=(nearTransform*vec4(p+n*.0082,1.)).xyz*.5+.5;
  if(max(abs(v.x-.5),abs(v.y-.5))<.498&&v.z<1.&&v.z>0.){
    return softContact(v,n,incidence);
  }
  v=(shadowTransform*vec4(p+n*coarse,1.)).xyz*.5+.5;
  if(max(abs(v.x-.5),abs(v.y-.5))>.498)return 1.;
  return visibility(shadow,v,.00012,.46);
}`
const frag=varying+air+shade+`
uniform sampler2D tex,stone,grass,wood,island,ambient,grain,woodNormal,stoneNormal;
uniform highp sampler3D beamVolume,skyVolume,bounce;
uniform sampler2D wetMirror;
uniform mat4 wetProjection;
uniform float wetLevel,captureFloor;
vec4 radiance(vec3 point){
  vec3 at=vec3((point.xz+vec2(684.,456.))/vec2(1368.,864.),clamp((point.y-.47)/3.55+.5,.5,7.5)/24.);
  if(min(at.x,at.y)<0.||max(at.x,at.y)>1.)return vec4(.056);
  vec4 day=texture(bounce,at)*1.386,late=texture(bounce,at+vec3(0.,0.,1./3.))*1.386;
  return mix(day*day,late*late,dusk);
}
float skyAccess(vec3 p){
  float radius=length(p.xz);
  vec3 town=vec3((p.xz+vec2(648.,474.))/vec2(1248.,888.),p.y/30.);
  float city=texture(skyVolume,town).r;
  if(radius<300.||radius>346.)return city;
  vec3 ring=vec3(.5+atan(p.z,p.x)*.15915494,(radius-299.)/48.,p.y/24.);
  float local=texture(beamVolume,ring).r;
  return mix(city,local,1.-smoothstep(18.,23.,abs(radius-323.)));
}
vec3 surfaceNormal(sampler2D map,vec2 uv,vec3 n,vec3 view,float strength){
  vec3 dp1=dFdx(-view),dp2=dFdy(-view);
  vec2 a=dFdx(uv),b=dFdy(uv);
  vec3 right=cross(dp2,n),up=cross(n,dp1);
  vec3 S=right*a.x+up*b.x,T=right*a.y+up*b.y;
  vec2 m=texture2D(map,uv).xy*2.-1.;
  return normalize(n+strength*(S*m.x-T*m.y)*inversesqrt(max(1.e-12,max(dot(S,S),dot(T,T)))));
}

  `+reflectedIris+`
  // 06OC95982D の舗装境界。直交した壁面グリッドとは異なる敷地の折れ線に従う。
  float mirrorSite(vec2 p){
    float edge=1e3;
    edge=min(edge,dot(p-vec2(-40.211,139.957),vec2(0.824480,0.565892)));
    edge=min(edge,dot(p-vec2(-27.201,121.002),vec2(0.006177,0.999981)));
    edge=min(edge,dot(p-vec2(-17.326,120.941),vec2(-0.579152,0.815219)));
    edge=min(edge,dot(p-vec2(9.541,140.028),vec2(-0.935940,-0.352159)));
    edge=min(edge,dot(p-vec2(-3.989,175.987),vec2(0.465169,-0.885222)));
    edge=min(edge,dot(p-vec2(-19.038,168.079),vec2(0.798887,-0.601481)));
    return edge;
  }
uniform vec3 tint;
#ifdef FACADES
uniform int venueGroup;
const int kind=0;
#elif defined(PAVING)
const int kind=1;
#else
uniform int kind;
#endif
uniform vec3 koreaFlux[3];
uniform float spectacle,flying;
uniform vec3 letterGate[5];
uniform vec3 archLight[17],quay[8];
uniform vec4 quayCrest[11];
uniform float innerWash[64];
uniform bool mapped,measuredWest;
`+localLight+reflectiveInterface+residualDrops+stains+timberShader+microSurface+lighting+wallLight+displayFilter()+`

#ifdef PAVING
float courseCode(int x,int y){
  int key=y*1344+x+248;
  int n=key/3;
  int value=int(texelFetch(lightList,ivec2(n&1023,n>>10),0).w);
  return float((value>>(8*(key-3*n)))&255);
}
#endif
void main(){
  if(P.y<captureFloor)discard;
  #ifdef PAVING
    if(captureFloor> -19.&&abs(captureFloor-wetLevel)<.005)discard;
  #endif
  #ifdef FACADES
    if(building==51.&&frontLED(P,normalize(cross(dFdx(P),dFdy(P))).xz))discard;
    if((building==117.&&P.y>8.68)||(building==131.&&P.y>7.594))discard;
  #endif
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  if((kind==9||kind==10||kind==11||kind==12||kind==13||kind==14)&&abs(dot(toolNormal,n))>.62)n=normalize(toolNormal)*sign(dot(toolNormal,n));
  vec3 view=normalize(cameraPosition-P);
  float dist=distance(P,cameraPosition);
  float r=length(P.xz);
  float occ=1.;
  float gloss=.025;
  float vitrified=.47;
  float chowa=0.,kaze=0.;
  vec3 base=tint*col;
  vec3 sampleGrit=texture2D(grain,P.xz*.39+P.yy*vec2(.2,.31)).rgb;
  vec3 tile=vec3(.214+sampleGrit.r*.719);
  #ifdef PAVING
  {
    vec2 uv=vec2((P.x+1923.77)/3437.86,(P.z+1033.64)/1848.9);
    vec3 ortho=texture2D(island,uv).rgb;
    vec2 road=mat2(.96,-.28,.28,.96)*P.xz;
    vec3 pave=texture2D(stone,road*.204).rgb;
    float green=smoothstep(.022,.056,ortho.g-ortho.r)*smoothstep(.0,.05,ortho.g-ortho.b*.96);
    float inside=1.-smoothstep(370.,545.,r);
    vec3 plaza=pave*vec3(1.29,1.37,1.5);
    float ringway=smoothstep(304.,307.,r)*(1.-smoothstep(338.,340.,r));
    if(ringway>.1){
      // 細粒の舗装。大判タイルの見た目と法線はここで切り替える。
      vec2 deck=vec2(atan(P.z,P.x)*322.6,r);
      vec3 fines=texture2D(grain,road*.291).rgb;
      vec3 pebble=texture2D(grain,road*.871).rgb;
      float line=abs(fract((r-307.02)/7.2+.5)-.5);
      float wear=smoothstep(.12,.98,fines.r+.225*pebble.r+.08*sin(deck.x*.27));
      vec3 warmGrey=vec3(.914,.815,.759)*(.91+.093*wear);
      float aggregate=clamp(pebble.r-.42,-.15,.244);
      vec3 strip=warmGrey*(.881+.45*aggregate+.16*fines.g+.25*sampleGrit.b);
      plaza=mix(plaza,strip*(.927+.073*smoothstep(.0,.0025,line)),ringway);
      green*=1.-ringway;
    }
    vec3 lawn=texture2D(grass,P.xz*.19).rgb*vec3(.78,1.26,.68);
    green*=1.-smoothstep(0.,.23,max(0.,ortho.g-.28));
    plaza=mix(plaza,lawn,green);
    float border=abs(fract(road.x/4.)-.5);
    plaza*=mix(.972+.028*smoothstep(.0,.012,border),1.,ringway);
    if(abs(P.z-.292*P.x-195.)<6. && !(P.x>200. && r>305. && r<344.)){
      plaza=mix(plaza,texture2D(wood,road*.13).rgb*vec3(1.32,1.37,1.4),.72);
    }
    float footpath=0.,leafCover=0.;
    if(mapped){
      vec4 survey=texture2D(tex,U);
      leafCover=survey.r;
      footpath=survey.g;
      float damp=clamp((survey.a*255.-4.)/248.,0.,1.);
      // 砕石を洗い出した路面と薄茶色の道。築山では落葉、湿った土、細かな下草が混ざる。
      vec3 dust=texture2D(grain,road*.543).rgb;
      vec3 stoneGrit=texture2D(grain,road*.893).rgb;
      vec3 bank=texture2D(grass,P.xz*.269).rgb*vec3(1.18,1.05,.904);
      vec3 leaves=mix(vec3(.329,.273,.161),vec3(.205,.284,.159),smoothstep(.26,.83,dust.b));
      vec3 loam=mix(leaves*.93,bank,.567)*(.788+.36*dust.g+.191*stoneGrit.g);
      vec3 track=vec3(.844,.71,.618)*(.789+.21*dust.r+.265*clamp(stoneGrit.r,.295,.75));
      float stepCut=abs(fract((P.x*.314-P.z*.812)*.53)-.5);
      track*=.939+.061*smoothstep(.0,.012,stepCut);
      vec3 terrazzo=vec3(.693,.682,.667)*(.714+.362*dust.r+.315*stoneGrit.r);
      vec3 lining=mix(terrazzo,loam,smoothstep(.03,.71,leafCover));
      plaza=mix(plaza,mix(lining,track,footpath),survey.b);
      if(length(P.xz-vec2(10.61,-103.85))<9.46)plaza=vec3(.061,.090,.063);
    }
    float blend=inside*(1.-smoothstep(120.,760.,dist)*.47);
    blend=max(blend,ringway);
    base=mix(ortho*1.05,plaza,blend);
    if(P.x< -291.&&P.x> -366.&&P.z< -184.&&P.z> -254.){
      vec2 dd=P.xz-vec2(-320.,-255.);
      vec2 site=vec2(dot(dd,vec2(.832845,.553505)),dot(dd,vec2(-.553505,.832845)));
      float front=dot(site-vec2(-9.255,46.274),vec2(.46938,.882994));
      float edge=site.x-13.902;
      float y=site.y;
      if(site.x> -10.613&&front<9.751&&edge<21.096&&y>7.324&&max(edge,front)>-1.758){
        vec2 v=vec2(dot(site,vec2(.882994,-.46938)),front);
        vec2 q=vec2(v.x/.438,v.y/.223);
        q.x+=.5*mod(floor(q.y),2.);
        vec2 id=floor(q);
        float h=fract(17.31*fract(dot(id,vec2(.06127,.138989)))*fract(.1119*id.x+.6691*id.y));
        float lig=mod(id.x+.5*id.y,4.);
        float lightTile=step(3.4,lig)*step(2.9,mod(id.y,4.));
        float reg=step(4.81,front)+step(19.,y)*step(4.73,edge);
        vec3 terracotta=mix(vec3(.638,.475,.347),vec3(.818,.693,.547),.19+.231*h);
        float v2=floor(v.y*1.096)+floor(v.x*.16);
        if(reg>.5&&mod(v2*3.71,6.)>3.472)terracotta=mix(terracotta,vec3(.944,.813,.629),.759);
        terracotta+=.158*lightTile;
        float whiteZone=1.-smoothstep(2.36,2.47,max(edge,front));
        terracotta=mix(terracotta,vec3(.861,.849,.812),whiteZone);
        vec2 aa=min(vec2(.433),fwidth(q)*.49);
        vec2 gap=smoothstep(vec2(.004),aa+.015,abs(fract(q)-.5));
        float seam=1.-.236*(1.-min(gap.x,gap.y))*(1.-smoothstep(.1,.346,aa.y));
        vec3 aggregate=texture2D(grain,v*.729).rgb;
        base=terracotta*seam*(.81+.35*aggregate.g+.104*h);
        green=0.;
      }
    }
    // 230-2〜235-3付近。目地法線は会場X軸から16.26度。各列の目地補正と端部を個別に読む。
    float courseMix=0.;
    if(!mapped&&!measuredWest&&P.x> -96.&&P.x< -2.&&P.z>124.&&P.z<184.){
      vec2 coord=(road-vec2(-36.,130.))/vec2(.07524,.3);
      int i=clamp(int(floor(coord.x)),-248,1094);
      vec2 pos=vec2(courseCode(i,0),courseCode(i+1,0));
      coord.x-=(mix(pos.x,pos.y,fract(coord.x))-128.)/128.;
      int j=clamp(int(floor(coord.x)),-248,1095);
      float endCode=courseCode(j,1);
      coord.y-=(endCode-128.)/252.;
      int row=clamp(int(floor(coord.y))+2,2,170);
      float data=courseCode(j,row);
      float level=mod(data,16.);
      float onGrid=min(min(coord.x+248.,1096.-coord.x),min(coord.y,169.-coord.y));
      courseMix=floor(data/16.)/15.*step(.0,onGrid);
      // X14の円形部。2025年点群の境界113断面を使い、周囲の歩行面と一続きにする。
      float court=0.;
      if(P.x< -62.&&P.x> -82.&&P.z>149.&&P.z<169.){
        float delta=length(P.xz-vec2(-72.121,159.025))-9.321;
        float aa=clamp(fwidth(delta),.001,.10);
        court=1.-smoothstep(-aa,aa,delta);
        courseMix*=1.-court;
      }
      vec2 gap=(fract(coord+.5)-.5)*vec2(.07524,.30);
      vec2 aa=max(.0001*vec2(1.),.54*fwidth(road));
      vec2 seam=(1.-smoothstep(max(vec2(0.),.0012-aa),.0021+aa,abs(gap)))*min(vec2(1.),.0022/aa);
      seam.y*=step(.5,endCode);
      float detail=1.-smoothstep(.011,.064,aa.x);
      float tone=1.+(level-5.)*.039*step(.5,level)*detail;
      float grit=texture2D(grain,road*1.14).r;
      // 231-0・2・4、232-1。白棟の北と動的平衡館前は帯の外も明るく青みを帯びる。
      float plazaShade=smoothstep(.0,4.5,min(min(P.x+85.,-37.-P.x),min(P.z-125.,151.-P.z)));
      vec3 pale=vec3(.664,.676,.789)+vec3(.071,.071,.094)*(1.-smoothstep(-75.,-67.,P.x));
      vec3 finish=mix(vec3(.626,.638,.711),pale,plazaShade)*tone*(.784+.146*sampleGrit.r+.322*grit);
      // あゆみ。公式236-0と237-2/3。年号の列は東から南西へ明度と色味が変わる。
      if(P.x> -61.&&P.x< -50.&&P.z>148.&&P.z<164.&&abs(P.y)<.012){
        vec2 loc=road-vec2(-9.8056,165.1308);
        float wt=1.-smoothstep(.66,1.,max(abs(P.x+55.5)/5.5,abs(P.z-156.)/8.));
        float east=smoothstep(-58.7,-52.9,P.x);
        float south=smoothstep(154.6,160.4,P.z);
        vec3 dim=mix(vec3(-.005,-.026,-.008),vec3(-.108,-.101,-.059),east);
        dim+=south*vec3(.048,.030,.018);
        dim+=(1.-smoothstep(153.28,154.9,P.z))*vec3(.069,.066,.057);
        dim+=smoothstep(157.6,160.3,P.z)*(1.-smoothstep(-58.7,-55.9,P.x))*vec3(.030,.033,.047);
        finish*=1.+wt*(dim+.174*(grit-.5)+.126*(sampleGrit.r-.5));
        // 06OC95982C低反射帯と実写。金属枠は除き、短区間は確認できた部分だけ。
        float s=loc.y;
        float d=loc.x-1.039884+.007208*s;
        vec2 limits=s< -5.35?vec2(-6.85,-5.86):s< -3.43?vec2(-4.82,-3.87):
                    s< -2.2?vec2(-2.88,-2.63):s<.0?vec2(-1.83,-.845):
                    s<2.1?vec2(.649,1.61):s<4.?vec2(2.59,3.57):vec2(4.64,5.);
        float w=clamp(aa.x+.007208*aa.y,.0008,.12);
        float dark=(1.-smoothstep(max(.0,.019-w),.019+w,abs(d)))*min(1.,.019/w);
        float cap=1.-smoothstep(-aa.y,aa.y,max(limits.x-s,s-limits.y));
        finish*=1.-.525*cap*dark;
      }
      vec2 bevel=sign(gap)*seam*(1.-seam)*.66*detail*courseMix;
      n=normalize(n-vec3(.96*bevel.x-.28*bevel.y,0.,.28*bevel.x+.96*bevel.y));
      base=mix(base,finish*(1.-(.49+.13*plazaShade)*max(seam.x,seam.y)),courseMix);
      base=mix(base,vec3(.408,.349,.318)*(.47+.73*grit+.41*sampleGrit.r),court);
      courseMix+=court;
    }
    // 森北。370-0・370-2のコップ列、362-1へ抜ける舗装。植込みの内側と南の土道は除く。
    if(!measuredWest&&P.y<.075&&P.x> -18.&&P.x<38.&&P.z> -175.&&P.z< -141.){
      float x=P.x;
      float inner=x<4.?min(-149.73-.35*x,-151.4-.96*x):
                  x<13.?-155.24-.94*(x-4.):
                  max(-163.7-.176*(x-13.),-165.58+.284*(x-24.));
      float outer=min(-158.68-.54*x,-160.3-1.1*x);
      float south=min(P.z-outer,5.-x);
      float north=min(min(x-1.55,max(x-3.91,-167.7-P.z)),P.z+172.49-.055*(x-3.));
      float fence=min(min(x+17.95,37.81-x),P.z+173.1);
      float edge=min(inner-P.z,max(south,north));
      float insideWalk=smoothstep(-.52,.37,edge)*smoothstep(.0,3.9,fence);
      courseMix=insideWalk*(1.-max(max(leafCover,green),footpath));
      vec2 q=road/vec2(.07524,.3);
      q.y+=mod(floor(q.x),4.)*.25;
      vec2 gap=(fract(q+.5)-.5)*vec2(.07524,.3);
      vec2 aa=max(vec2(.0001),.54*fwidth(road));
      vec2 seam=(1.-smoothstep(max(vec2(0.),.0012-aa),.0021+aa,abs(gap)))*min(vec2(1.),.0022/aa);
      float detail=1.-smoothstep(.012,.061,aa.x);
      float tone=1.+(woodSeed(floor(q))-.5)*.213*detail;
      float grit=texture2D(grain,road*1.14).r;
      // 森際は観測された内縁からの距離に応じて彩度と明度を抑える。
      vec3 cool=mix(vec3(.459,.491,.606),vec3(.481,.505,.624),smoothstep(6.,11.,x));
      float verge=(1.-smoothstep(1.67,3.56,inner-P.z))*(1.-smoothstep(8.,13.,x));
      vec3 block=mix(cool,vec3(.405,.447,.563),verge)*tone*(.784+.146*sampleGrit.r+.322*grit);
      vec2 bevel=sign(gap)*seam*(1.-seam)*.58*detail*courseMix;
      n=normalize(n-vec3(.96*bevel.x-.28*bevel.y,0.,.28*bevel.x+.96*bevel.y));
      base=mix(base,block*(1.-.49*max(seam.x,seam.y)),courseMix);
    }
    float darkApron=0.;
    if(abs(P.x+15.)<29.&&abs(P.z-149.)<30.){
      float edge=mirrorSite(P.xz);
      float aa=clamp(fwidth(edge),.001,.14);
      darkApron=smoothstep(-aa,aa,edge);
      float rim=1.-smoothstep(.025,.034+aa,abs(edge+.06));
      vec3 noise=texture2D(grain,road*.847).rgb;
      vec3 fines=texture2D(grain,road*1.923).rgb;
      vec3 basalt=vec3(.178,.181,.192)*(.53+noise.r*.71+fines.b*.33);
      float stones=smoothstep(.61,.835,noise.r)*smoothstep(.51,.65,fines.r);
      basalt+=.117*stones;
      float whiteLine=(1.-smoothstep(.067,.098+aa,abs(dot(P.xz-vec2(-23.91,155.65),vec2(.93,.367)))))*smoothstep(151.65,152.11,P.z);
      basalt=mix(basalt,vec3(.62,.63,.586)*(.499+noise.g),whiteLine);
      courseMix*=1.-darkApron;
      base=mix(base,basalt,darkApron);
      base*=1.-rim*.41;
    }
    // 調和の広場・トイレ1の前。30-0〜4と31-1の粒状面、06OC95992Aの通路の抜けに沿う。
    if(!mapped&&!measuredWest&&P.y<.08&&P.x>102.&&P.x<181.&&P.z>90.&&P.z<202.){
      float north=max(101.7+.72*(P.x-116.),129.+1.18*(P.x-152.));
      float south=min(201.,196.-.25*(P.x-128.));
      float opening=max(P.x-127.8,max(129.4+.93*(P.x-116.)-P.z,P.z-167.6+(P.x-128.)));
      float side=min(P.x-102.,181.-P.x);
      float gap=min(min(P.z-north,south-P.z),opening);
      // 視野端は敷材の切替位置が不明。広場の中に直線の境界を作らない。
      chowa=smoothstep(-.3,2.1,gap)*smoothstep(.0,9.,side)*(1.-green);
      float pixel=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
      float grit=noise2(P.xz*129.3)+.52*noise2(P.xz*269.7);
      float grainAmount=1.-smoothstep(.006,.027,pixel);
      vec3 mineral=vec3(.453,.497,.588)*(.946+.082*sampleGrit.b+.39*grit*grainAmount);
      base=mix(base,mineral,chowa);
    }
    // 西ゲート北西。265-2/3・266-1の北列と269-0/1/2の南列。植樹帯を挟み敷材が続く範囲。
    if(!mapped&&!measuredWest&&P.x> -716.&&P.x< -640.&&P.z> -606.&&P.z< -516.&&P.y<.22){
      vec2 uv=mat2(.833146,-.553053,.553053,.833146)*(P.xz-vec2(-678.55,-562.64));
      vec2 gap=uv.y<0.?min(uv-vec2(-4.9,-30.7),vec2(11.1,-12.5)-uv):
                        min(uv-vec2(-12.2,13.9),vec2(15.4,32.2)-uv);
      float end=min(gap.x,gap.y);
      // 南北の植込みの外端。点群色で舗装と区別できる所を除く。
      float bed=min(length((uv-vec2(2.72,-6.35))/vec2(3.05,6.55)),
                    length((uv-vec2(3.73,7.62))/vec2(3.59,8.13)));
      bed=min(bed,length((uv-vec2(1.78,-32.96))/vec2(2.76,4.53)));
      kaze=smoothstep(-1.95,1.95,end)*smoothstep(.91,1.15,bed)*(1.-green);
      float pix=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
      float grit=noise2(P.xz*143.7)+.37*noise2(P.xz*65.9);
      vec3 ash=vec3(.617,.647,.777)*(.923+.136*sampleGrit.r+.239*grit*(1.-smoothstep(.008,.029,pix)));
      base=mix(base,ash,kaze);
    }
    float roadEntry=0.;
    if(P.x>423.&&P.z<31.)base=wavePaving(P,base,true,roadEntry);
    if(P.x< -421.&&P.z< -128.)base=wavePaving(P,base,false,roadEntry);
    if(measuredWest){
    `+westFinish+`
    }
    vitrified=(1.-max(leafCover,green))*(1.-.46*footpath)*(1.-darkApron*.62);
    float o=texture2D(ambient,P.xz/1638.4+.5).r;
    occ=(1.-o*.478)*(1.-ringway*.056);
    vec2 dp=max(abs(dFdx(P.xz)),abs(dFdy(P.xz)));
    if(dist<95.){
      float fine=max(max(darkApron,ringway),footpath);
      float apron=abs(P.x)>421.?gatePavement(P,P.x>0.):0.;
      fine=max(fine,apron);
      n=surfaceNormal(stoneNormal,road*(.204+fine*1.16),n,cameraPosition-P,(.56-.28*fine-.191*ringway)*(1.-.842*apron)*(1.-roadEntry)*(1.-courseMix)*(1.-chowa-kaze)*(1.-smoothstep(34.,95.,dist)));
      float chip=.148+.193*footpath+.066*ringway;
      if(apron>.01){
        vec2 face=gateUV(P.xz,P.x>0.);
        float center=1.-smoothstep(-.019,.019,abs(face.y-(P.x>0.?.87:.14))-(P.x>0.?15.38:16.14));
        chip=mix(chip,.068+.515*center,apron);
      }
      // 開口の広場側は実写で骨材が粗い。一般部との切替を入口の座標に合わせる。
      if(P.x>706.&&P.x<719.&&P.z< -224.&&P.z> -242.){
        vec2 lip=gateUV(P.xz,true);
        chip+=.49*(1.-smoothstep(4.0,4.54,abs(lip.x-66.)))*smoothstep(162.,165.7,lip.y)*(1.-smoothstep(166.94,167.26,lip.y));
      }
      chip=mix(chip,.658,chowa+kaze);
      chip*=1.-max(leafCover,green);
      if(mapped)chip*=.37+.61*footpath;
      if(P.y<.08||mapped)washAggregate(base,n,P.xz,chip,max(dp.x,dp.y),rain);
    }
  }
  #elif !defined(FACADES)
  if(kind==2){
    vec3 photo=U.x<1.5?texture2D(tex,U).rgb:vec3(0.);
    vec2 local=vec2(atan(P.z,P.x)*322.,r);
    float h=P.y;
    bool top=h>10.8&&n.y>.61;
    if(top && U.x<1.5){
      base=photo;
      if(photo.g>photo.r*.95 && photo.r<.59 && r>314.0)
        base=texture2D(grass,local*.27).rgb*vec3(.69,1.06,.61);
      if(photo.r>.7)base=texture2D(stone,local*.21).rgb*1.32;
      if(r<314.7){
        if(r>313.7||r<307.85)base=tile*1.58;
        else{
          // RU-in の通路では板目が誘導帯を横切る。13枚の木目画像を一周で整数回にする。
          vec2 deck=vec2((r-310.)*.195,local.x*(1296./(322.*6.283185307)));
          vec3 stock=texture2D(wood,deck).rgb;
          float luma=dot(stock,vec3(.32,.51,.17));
          base=(.167+.657*mix(vec3(luma),stock,.239))*vec3(.979,1.081,1.244);
          if(dist<45.)n=surfaceNormal(woodNormal,deck,n,cameraPosition-P,.44);
        }
      }
    }else{
      vec2 grainDir=U.x>1.5?U:vec2(h*.193,(local.x+local.y)*.27);
      base=glulam(grainDir,local,P,n,dist);
      // 木柱が仕上げ面に直接接する。下端の土はねと濡れは色だけにとどめる。
      base*=1.-.048*exp(-4.2*max(.0,h));
      if(photo.r>.77&&photo.g>.77)base=vec3(.95,.93,.9)*(.7+tile*.68);
      occ=.91+.09*smoothstep(0.,.8,h);
    }
    gloss=.045;
  }else if(kind==3){
    base=texture2D(wood,vec2(P.x+P.z,P.y)*.38).rgb*tint;
  }else
  #endif
  if(kind==0){
    if(mapped)base=texture2D(tex,U).rgb;
    if(length(base)<.058)base=vec3(.16,.18,.2);
    base=pow(base,vec3(.93))*vec3(1.02,1.025,1.025);
    #ifdef FACADES
    if(building==12.)base=ceramics(P,n,base,sampleGrit);
    if(building==4.){
      vec2 q=P.xz-vec2(160.42825,-244.49483);
      vec2 k=vec2(dot(q,vec2(-.8676232,-.4972223)),dot(q,vec2(.4972223,-.8676232)));
      bool signBoard=(k.x<.12&&k.y> -10.264&&k.y< -3.55)
           || (k.x>26.883&&k.y> -11.248&&k.y< -4.48)
           || (k.y< -81.90&&k.x<23.641&&k.x>16.792);
      if(signBoard&&P.y>9.017&&P.y<10.882)base=vec3(.813,.816,.793);
      if((k.x>.0&&k.x<.13||k.x<27.067&&k.x>26.934)&&P.y>1.5){
        float edgeK=spacing(k.y+.48,2.);
        float crossK=spacing(P.y-.55,1.);
        float latticeK=max(1.-smoothstep(.012,.037+fwidth(k.y),edgeK),1.-smoothstep(.009,.021+fwidth(P.y),crossK));
        base*=1.-.201*latticeK*(1.-smoothstep(.03,.146,length(fwidth(P))));
      }
    }
    #endif
    float b=base.b-base.r;
    float glass=smoothstep(.015,.115,b)*(1.-abs(n.y));
    gloss+=glass*.25;
    base=mix(base,atmosphere(reflect(-view,n)),glass*.21);
    base*=.94+tile*.165;
    occ*=.73+.27*smoothstep(.0,2.4,P.y);
  }
  // 231-0/1・230-2の舗装と誘導帯を横切る継ぎ目。06OC95982Cで端を取れた部分のみ。
  if(kind==1&&!mapped&&abs(P.y)<.012&&P.x> -83.53&&P.x< -66.69&&P.z>143.35&&P.z<148.67){
    vec4 ends=
      P.x>-68.193?vec4(-66.817,143.4868,-67.6917,143.7813):
      P.x>-70.048?vec4(-68.6944,144.0639,-69.5458,144.3252):
      P.x>-71.894?vec4(-70.5496,144.6371,-71.4745,144.9079):
      P.x>-76.942?vec4(-72.3127,145.1791,-73.3541,145.4938):
      P.x>-82.036?vec4(-80.5293,147.658,-81.415,147.9469):
             vec4(-82.6572,148.308,-83.3971,148.5571);
    vec2 v=ends.zw-ends.xy;
    vec2 dp=P.xz-ends.xy;
    float len=length(v);
    vec2 at=vec2(dot(dp,v),dot(dp,vec2(-v.y,v.x)))/len;
    vec2 aa=clamp(.54*fwidth(at),vec2(.0008),vec2(.12));
    float cut=P.x> -68.?.03:P.x> -70.?.020:.023;
    float cap=1.-smoothstep(-aa.x,aa.x,max(-at.x,at.x-len));
    float seam=(1.-smoothstep(max(.0,cut-aa.y),cut+aa.y,abs(at.y)))*min(1.,cut/aa.y);
    base*=1.-seam*cap*(P.x> -68.?.34:.58);
  }
  float ambientLight=skyAccess(P+n*.71);
  if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);
  vec4 bounceLight=radiance(P+n*1.46);
  float rimPower=1.-smoothstep(6.,21.,abs(r-323.));
  if(kind==5){
    gloss=.14;
    base*=.89+tile*.237;
    if(U.x>8.){
      // いのちの未来の水盤に据えられた濃色の石
      float dust=texture2D(grain,vec2(P.x+P.z*.296,P.z+P.y)*1.25).r;
      base=vec3(.098,.093,.092)*(.38+1.83*dust);
      gloss=.237;
    }
  }
  if(kind==13){base=pow(max(base,vec3(.001)),vec3(1.197));gloss=.137;}
  if(kind==15){
    vec2 uv=P.y<.944?vec2(U.x*.746,U.y*.448):vec2(U.y*.643,U.x*.236);
    vec3 maple=texture2D(wood,uv).rgb;
    base=vec3(.961,.807,.602)*(.632+.614*dot(maple,vec3(.22,.665,.115)));
    gloss=.07;
  }
  if(kind==8){base=gateBoards(P,n,dist);gloss=.018;}
  if(kind==10||kind==11){
    if(mapped){
      vec4 printLayer=texture2D(tex,U);
      if(printLayer.a<.46)discard;
      base*=printLayer.rgb;
    }
    gloss=kind==10?.153:.077;
    occ*=.63+.37*smoothstep(.0,.43,P.y);
  }
  if(kind==9){
    base*=.962+.073*sampleGrit.r;
    gloss=.168;
    occ*=.7+.30*smoothstep(.0,.35,P.y);
  }
  float lambert=sat(dot(n,sun));
  float vis=lightAt(P,n);
  vec3 light=mix(vec3(.448,.554,.614),vec3(.344,.395,.574),dusk);
  light=mix(light,vec3(.124,.191,.336),after);
  light+=n.y*vec3(.13,.125,.105)+vec3(.167,.081,.027)*sat(-n.y);
  light*=mix(vec3(.69,.621,.569),vec3(1.082,1.073,1.056),ambientLight);
  vec3 bounced=sqrt(max(vec3(.0),bounceLight.rgb))*mix(vec3(.332,.315,.271),vec3(.581,.356,.21),dusk);
  light+=bounced*(.78+.44*(1.-ambientLight))*(1.-after*.89);
  if(kind==2||kind==1&&abs(r-323.)<18.)light+=mix(vec3(.316,.294,.297),vec3(.102,.073,.061),after)*(1.-ambientLight);
  vec3 key=mix(vec3(.596,.507,.411),vec3(.98,.67,.307),dusk)*(1.-after*.96);
  float direct=vis*mix(lambert,sqrt(lambert),.492);
  light*=.789+.191*ambientLight;
  key*=vec3(1.279,1.221,1.139);
  float grainRough=.34+.36*sampleGrit.g;
  vec3 halfway=normalize(view+sun);
  float nh=sat(dot(n,halfway));
  float vh=sat(dot(view,halfway));
  float rough2=pow(grainRough,4.);
  float nd=nh*nh*(rough2-1.)+1.;
  float fresnel=.041+.959*pow(1.-vh,5.);
  float spec=fresnel*rough2/(3.14159*nd*nd+.0001);
  if(kind>=8&&kind<=11)light+=vec3(.163,.151,.132)*(1.-after);
  if((kind==1||kind==9)&&abs(P.x)>421.){
    vec2 uv=gateUV(P.xz,P.x>0.);
    vec2 distTo=abs(uv)-vec2(P.x>0.?59.55:73.,P.x>0.?14.51:16.);
    float apron=1.-smoothstep(.0,2.81,length(max(vec2(.0),distTo)));
    float scatter=apron*(1.-direct)*(1.-after);
    light+=mix(vec3(.326,.319,.297),vec3(.221,.159,.108),dusk)*scatter*(kind==1?.922:.53);
    if(kind==1)occ=mix(occ,.913,apron*.87);
  }
  float coat=(kind==0?1.25:kind==2?.64:kind==5?1.51:.26);
  vec3 result=base*(light*occ+key*direct);
  result+=key*direct*(gloss*pow(nh,36.)+min(1.13,spec*coat));
  if(kind==4)result=base;
  if(kind==7){
    float floor=fract(P.y*.184);
    float stretch=fract((P.x+P.z)*.125);
    float bay=smoothstep(.33,.36,floor)*(1.-smoothstep(.76,.8,floor))*step(.08,stretch);
    result*=.89+.11*smoothstep(.0,.19,fract((P.x+P.z)*.652));
    result=mix(result,result*vec3(.268,.34,.42),bay*(1.-abs(n.y)));
  }
  if(kind==6){
    float cladding=smoothstep(.28,.36,fract(P.y*.31));
    float glass=smoothstep(.16,.23,fract((P.x+P.z)*.43));
    result=mix(result,result*vec3(.38,.52,.67),cladding*glass*.92*(1.-abs(n.y)));
  }
  if(kind==2&&P.y<11.)result*=vec3(1.106,1.075,1.032)*(1.-.093*sat((P.y-4.)/8.));
  // 空からの光に、日没後の灯具による照度と反射を加える。
  float power=duration();
  if(power>.0001){
    float level=power*(.848+.152*night);
    vec3 skyLight=base*mix(vec3(.114,.146,.219),vec3(.175,.219,.317),dream*.677);
    skyLight*=.32+.584*ambientLight+.18*n.y;
    skyLight*=1.-waterNight*.61*smoothstep(188.,218.,P.z-.292*P.x);
    if(kind==4)skyLight*=.63;
    skyLight+=spill*base*(.163+.156*sat(n.z));
    result=mix(result,skyLight,max(night,smoothstep(.74,1.,after)*.87));
    vec3 reflected=fillLight(P,n,base)*occ*vec3(.815,.832,.865);
    vec3 fixtures=vec3(0.);
    if(kind==0){
      #ifdef FACADES
        fixtures=facadeLight(P,n,view,base,sampleGrit);
      #else
        if(distance(P.xz,vec2(-77.88,229.48))<10.){
          vec2 axis=vec2(.95994,.28019);
          vec2 xy=P.xz-vec2(-77.88,229.48);
          float side=abs(dot(xy,axis)),h=P.y+1.12;
          float cone=peak((side-6.974)*.652)*peak((h-3.25)*.102);
          float tablet=peak((h-16.)*.746)*peak(side*.137);
          float reveal=abs(dot(n.xz,axis));
          vec3 cool=vec3(.769,.914,.962)*(.499+.47*cone+.209*tablet+.092*reveal);
          cool+=vec3(.065,.14,.166)*peak((h-1.76)*.34);
          cool*=.68+.37*smoothstep(.0,.42,h);
          float band=abs(h-15.285);
          cool+=vec3(.72,.97,1.1)*peak(band*9.6)*step(side,5.879);
          float gx=dot(xy,axis);
          float l=h>15.57?12.+clamp(2.+gx*.293,0.,3.999):
            (gx<0.?0.:6.)+clamp(h/2.82-.5,0.,4.999);
          vec3 activeGate=mix(archLight[int(l)],archLight[int(l)+1],fract(l));
          activeGate*=.874+.142*reveal;
          if(flying>.5){
            float j=clamp(2.-dot(xy,axis)*.244,0.,3.999);
            activeGate=mix(letterGate[int(j)],letterGate[int(j)+1],fract(j));
            activeGate*=.956+.066*cone+.094*reveal;
          }
          fixtures=(fire>.5||spectacle<.5)?cool+spill*.136+vec3(.016,.116,.354)*dream:activeGate;
        }else fixtures=base*incandescent*(.108+.258*peak((P.y-1.3)*.54));
      #endif
    }else if(kind==1){
      if(abs(r-322.48)<26.)fixtures=timberLight(P,n,view,base,r,1);
      if(P.x>423.&&P.z<31.)fixtures+=gateGround(P,n,base,view,true);
      if(P.x< -421.&&P.z< -128.)fixtures+=gateGround(P,n,base,view,false);
      if(mapped){
        vec4 survey=texture2D(tex,U);
        float path=clamp((survey.a*255.-2.)/246.,0.,1.);
        fixtures+=base*amber*path*2.78;
        fixtures+=survey.b*base*(vec3(.053,.084,.107)+dream*vec3(.009,.108,.13));
      }
      float waterside=1.-smoothstep(3.,12.,abs(P.z-P.x*.292-184.));
      fixtures+=waterside*base*(.202*amber+.398*spectacle*eventColor);
    }else if(kind==2||kind==5){
      if(abs(r-322.48)<18.)fixtures=timberLight(P,n,view,base,r,kind);
      else fixtures+=base*incandescent*.139*peak((P.y-.57)*1.34);
    }else if(kind==8||kind==9){
      bool east=P.x>0.;
      vec2 gate=gateUV(P.xz,east);
      float rim=1.-smoothstep(0.,5.9,abs(abs(gate.y)-(east?14.55:16.)));
      float row=peak(spacing(gate.x-(east?2.04:0.),east?4.:3.945)*.51);
      float focus=peak((abs(gate.y)-10.)*.257);
      if(kind==8){
        vec3 incandescentWood=vec3(1.28,1.04,.8)*base;
        fixtures=incandescentWood*(.529+.274*rim+.57*rim*rim+.214*row+.217*focus)*sat(-n.y);
      }else fixtures=base*mix(incandescent,ivory,.47)*(.50+.35*rim+.33*row*focus);
    }else if(kind==6||kind==7){
      float window=fract(P.y*.306);
      float line=fract((P.x+P.z)*.411);
      vec2 spot=floor(vec2((P.x+P.z)*.411,P.y*.306));
      float random=fract(41.783*fract(spot.x*.196+spot.y*.029)*fract(spot.x*.0037+spot.y*.055));
      float windows=step(.31,window)*step(.16,line)*step(.31,random)*(1.-abs(n.y));
      fixtures=mix(vec3(.46,.724,1.),incandescent,random)*windows*(.336+random*.706);
    }

    #ifndef FACADES
    if(kind==1&&abs(P.x+15.)<29.&&abs(P.z-149.)<30.){
      fixtures+=forecourt(P,n,view,base)*smoothstep(-.24,.19,mirrorSite(P.xz));
    }
    #endif
    float inter=level*(.74+.26*level);
    result=rgbLight(result,inter*rgbLight(reflected,fixtures));
  }
  if(barCount>0&&dist<89.&&kind!=4&&kind!=6&&kind!=7){
    float level=power*(.848+.152*night);
    float inter=level*(.74+.26*level);
    vec3 nearLight=nearFixtures(P,n,view,base,sat(gloss*3.13),inter);
    result=rgbLight(result,nearLight*(1.-smoothstep(57.,89.,dist)));
  }
  if(kind==13){
    // 曲面上の顔料層と透明塗膜を分離する。小さな光沢点の背後に空と地面の広い反射を残す。
    vec3 reflected=reflect(-view,n);
    float grazing=.034+.93*pow(1.-sat(dot(view,n)),5.);
    float glint=pow(sat(dot(reflected,sun)),354.);
    vec3 skyPart=atmosphere(normalize(reflected))*mix(.67,.14,power);
    vec3 pavement=vec3(.338,.294,.235)*mix(.65,.188,power);
    vec3 coat=mix(pavement,skyPart,smoothstep(-.06,.11,reflected.y));
    float baseAO=smoothstep(0.,.221,P.y-(P.x>0.?1.032:.54));
    vec3 ambient=vec3(.155,.171,.199)*sat(n.y+.79)*(.93-.63*power);
    vec3 sky=vec3(.088,.155,.251)*power;
    vec3 gate=vec3(.278,.143,.08)*sat(dot(n,normalize(vec3(.536*sign(P.x),.37,.316))))*power;
    float turn=pow(1.-sat(dot(n,view)),3.);
    result=result*(.68+.32*baseAO)+base*(ambient+sky+gate);
    result+=vec3(.296,.461,.676)*turn*(.18+.158*max(0.,n.y))*power;
    result+=vec3(.269,.292,.361)*(.186+.65*sat(n.y))*pow(sat(dot(reflected,normalize(vec3(.74,.635,-.43)))),32.);
    result=mix(result,coat,.672*grazing);
    result+=key*vis*glint*3.84+coat*.068;
  }
  if(kind==14){
    vec3 alb=tint*col;
    float grazing=pow(1.-sat(dot(n,view)),4.);
    float hemi=.82+.18*n.y;
    result+=alb*(vec3(.086,.081,.089)*(1.-after)+vec3(.094,.087,.085)*power)*hemi;
    result+=vec3(.022,.025,.028)*grazing;
  }
  if(kind==12){
    float wrapLight=.54+.46*dot(n,normalize(vec3(-.42,.73,.54)));
    float edge=pow(1.-sat(dot(n,view)),3.);
    vec3 diffuse=base*(vec3(.196,.163,.154)+vec3(.196,.167,.127)*wrapLight);
    result+=diffuse*(.59+.339*power+.135*tile.g)+vec3(.074,.081,.102)*edge;
  }
  if(kind==10){
    float trough=smoothstep(.19,.76,P.y)*(1.-smoothstep(.95,1.74,P.y));
    result+=base*power*vec3(.164,.185,.221)*(.63+.68*trough);
  }
  if(kind==11){
    float wrapLight=.45+.55*max(.0,dot(n,normalize(vec3(-.217,.81,.492))));
    float edge=.52+.48*pow(sat(dot(n,view)),.46);
    result=result*.369+base*vec3(1.076,1.159,1.267)*wrapLight*edge*(.88+.42*power);
    result+=vec3(.234,.264,.301)*pow(1.-sat(dot(n,view)),4.)*sat(n.y+.57);
  }
  if((kind==9||kind==10)&&dist<31.){
    float metal=1.-smoothstep(.029,.13,max(abs(base.r-base.g),abs(base.g-base.b)));
    result+=brushedRail(n,view,P,base,vis*(1.-after))*metal*(kind==10?1.56:.87)*(1.-smoothstep(9.,31.,dist));
  }
  // 三つの発光区画から受ける光を立体角で減衰させる。正面側だけに届かせる。
  if(abs(P.x-148.691)<40.&&abs(P.z+251.22)<34.&&P.y<21.){
    vec2 axisK=vec2(.4972223,-.8676232),tanK=vec2(axisK.y,-axisK.x);
    vec2 d=P.xz-vec2(148.693,-251.22);
    float z=dot(d,axisK),x=dot(d,tanK);
    if(z>.0&&z<28.){
      vec3 waterK=vec3(0.);
      for(int j=0;j<3;j++){
        float w=x-(float(j)-1.)*9.017;
        vec2 to=-w*tanK-z*axisK;
        vec3 L=vec3(to.x,6.448-P.y,to.y);
        float r=dot(L,L)+16.;
        waterK+=koreaFlux[j]*(z+1.)*max(0.,dot(L,n)+1.8)*46./(r*r);
      }
      result+=waterK*(1.-smoothstep(14.,28.,z))*mix(.21,1.,power)*(.145+base*.923);
    }
  }
  if(kind==1||(kind==2&&n.y>.72&&P.y>11.45&&r<316.)){
    result=wetFinish(result,P,n,view,ambientLight,kind==2,vis,dist,vitrified,chowa+kaze);
  }
  #ifdef FACADES
  if(building==77.)result=wetWall(result,n,view,base,power,dist);
  #endif
  if(any(isnan(result))||any(isinf(result)))result=max(base*.41,vec3(.027));
  #ifdef LUMINOUS_SHELL
`+shellJoints+`
  #endif
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);
}`
export async function sunlight(renderer,scene,terrainSource,mobile,lightweight=false,finish=''){
  const cutouts=[]
  const [optData,bounce,vapor,beam,skyLight,stoneN,woodN,sky,wood,stone,grass,grain,island,course,terrain]=await Promise.all([readModel('model/optics.bin','arrayBuffer'),voxel('bounce',456,288,24),voxel('vapor',96,96,96),voxel('beam',2048,48,32),voxel('skyLight',832,592,24),texture('stoneNormal',true),texture('woodNormal',true),texture('sky1'),texture('hinoki_planks',true),texture('concrete_pavement_02',true),texture('grass_ground',true),texture('wear',true),texture('island'),readModel('model/signature-course.dat','gzip'),terrainSource])
  if(course.byteLength!==1344*171)throw Error('シグネチャーゾーンの測量表のサイズが違います')
  vapor.wrapS=vapor.wrapT=vapor.wrapR=T.RepeatWrapping
  if(lightweight)uploadLighting(renderer,bounce,vapor,beam,skyLight)
  sky.wrapS=T.RepeatWrapping;sky.needsUpdate=true
  function uploadSurfaces(){
    for(const t of [stoneN,woodN,sky,wood,stone,grass,grain,island])renderer.initTexture(t)
  }
  const sun=v3(-.88,1.18,.49).normalize()
  const optics=new T.DataTexture(new Float32Array(optData),4,256,T.RGBAFormat,T.FloatType)
  optics.needsUpdate=true
  const rig=areaRig(mobile,new Uint8Array(course))
  const uniforms={...rig.uniforms,waterNight:wrap(0),upperSky:wrap(v3()),middleSky:wrap(v3()),lowSky:wrap(v3()),beltSky:wrap(v3()),droneSky:wrap(0),quayCrest:wrap(new Float32Array(44)),quay:wrap(Array.from({length:8},()=>v3())),archLight:wrap(Array.from({length:17},()=>v3())),letterGate:wrap(Array.from({length:5},()=>v3())),innerWash:wrap(new Float32Array(64)),koreaFlux:wrap([v3(),v3(),v3()]),hornSignal:wrap(Array.from({length:6},()=>new T.Vector4(0,0,0,0))),optics:wrap(optics),rain:wrap(0),after:wrap(0),wetLevel:wrap(0),captureFloor:wrap(-200),wetProjection:wrap(new T.Matrix4()),wetMirror:wrap(null),bounce:wrap(bounce),skyReady:wrap(0),cloud:wrap(null),cirrus:wrap(null),vapor:wrap(vapor),thickness:wrap(1),tourNight:wrap(0),spectacle:wrap(0),flying:wrap(0),stars:wrap(null),curtain:wrap(null),moon:wrap(null),fire:wrap(0),dream:wrap(0),spill:wrap(v3()),beamVolume:wrap(beam),skyVolume:wrap(skyLight),stoneNormal:wrap(stoneN),woodNormal:wrap(woodN),sun:wrap(sun),night:wrap(0),eventColor:wrap(v3(.47,.28,.84)),dusk:wrap(0),time:wrap(0),sky:wrap(sky),ambient:wrap(terrain.ao),wood:wrap(wood),grass:wrap(grass),stone:wrap(stone),grain:wrap(grain),island:wrap(island),coarse:wrap(mobile?.42:.22)}
  const dome=new T.Mesh(new T.SphereGeometry(5100,40,25),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,defines:{CLOUD_STEPS:mobile?20:34},vertexShader:vert,fragmentShader:varying+air+layered(cloudShader)+heavens+`
  void main(){vec3 d=normalize(P-cameraPosition);gl_FragColor=vec4(dreamSky(d,daylightSky(d,atmosphere(d))),1.);}`}))
  dome.renderOrder=-100
  scene.add(dome)
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide})
  const maps=[mobile?2048:4096,mobile?1024:2048].map((size,i)=>{
    // 参照するのは深度だけ。付随する未使用の色面は1成分で足りる。
    const fb=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthTexture:new T.DepthTexture(size,size)})
    fb.depthTexture.type=T.UnsignedIntType
    const half=i?38:621,cam=new T.OrthographicCamera(-half,half,half,-half,.1,i?270:2100)
    const transform=new T.Matrix4()
    uniforms[i?'closeShadow':'shadow']=wrap(fb.depthTexture)
    uniforms[i?'nearTransform':'shadowTransform']=wrap(transform)
    return function(center,distant){
      cam.position.copy(center).addScaledVector(sun,i?130:1000)
      cam.lookAt(center)
      cam.updateMatrixWorld()
      transform.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
      renderer.setRenderTarget(fb)
      scene.overrideMaterial=depth
      dome.visible=false
      for(const item of cutouts)item.m.material=item.cutout
      // 近影の箱は中心から最大約150m。半径800m以内では1kmより遠い対岸群は入らない。
      const skip=i&&distant?.visible&&center.x*center.x+center.z*center.z<800*800
      if(skip)distant.visible=false
      try{renderer.render(scene,cam)}
      finally{
        if(skip)distant.visible=true
        for(const item of cutouts)item.m.material=item.mat
        dome.visible=true
        scene.overrideMaterial=null
        renderer.setRenderTarget(null)
      }
    }
  })
  // 通常の材質は同じプログラムを共有する。専用の描画を追加した材質だけ、
  // 生成時に決まる種別を定数化し、床や木組みなど不要な分岐を省く。
  const common=layered(frag)
  const tag='    base=pow(base,vec3(.93))*vec3(1.02,1.025,1.025);'
  const facadeShader=common.replace(tag,tag+'\n'+finish)
  function variant(){
    if(this.fragmentShader===common||this.defines?.FACADES||this.defines?.PAVING)return ''
    const kind=this.uniforms.kind?.value
    return Number.isInteger(kind)?'kind'+kind:''
  }
  function specialize(shader){
    if(variant.call(this))shader.fragmentShader=shader.fragmentShader.replace('uniform int kind;', 'const int kind='+this.uniforms.kind.value+';')
  }
  function material(kind,tex=null,tint=[.78,.75,.7],vertexColors=false,facades=false,group=-1){
    const mat=new T.ShaderMaterial({defines:facades?{FACADES:1,LUMINOUS_SHELL:1}:kind===1?{PAVING:1}:{},uniforms:{...uniforms,kind:wrap(kind),tex:wrap(tex),mapped:wrap(!!tex),measuredWest:wrap(false),tint:wrap(v3(...tint))},vertexShader:vert,fragmentShader:facades?facadeShader:common,side:T.DoubleSide,vertexColors})
    if(facades){
      mat.uniforms.venueGroup=wrap(group)
      mat.uniforms.shellMode=wrap(0)
      mat.defaultAttributeValues.onShell=[0]
    }
    mat.customProgramCacheKey=variant
    mat.onBeforeCompile=specialize
    return mat
  }
  let dirty=true,near=v3(999,0,0)
  function update(p,sec,distant){
    uniforms.time.value=sec
    rig.update(p)
    dome.position.copy(p)
    if(dirty)maps[0](v3())
    if(dirty||near.distanceTo(p)>22){
      near.copy(p)
      maps[1](v3(p.x,6,p.z),distant)
    }
    dirty=false
  }
  let cloudPromise=null
  async function loadCloud(){
    if(!cloudPromise)cloudPromise=Promise.all([voxel('cloud',640,88,80),texture('sky3')]).then(([cloud,cirrus])=>{
      cirrus.wrapS=T.RepeatWrapping;cirrus.needsUpdate=true
      if(lightweight)uploadLighting(renderer,cloud)
      uniforms.cloud.value=cloud;uniforms.cirrus.value=cirrus
      uniforms.skyReady.value=1
    }).catch(e=>{cloudPromise=null;throw e})
    return cloudPromise
  }
  let clock=0,hour=12,wet=false,currentShow=null,previous=-100,evening=null
  function sunlightAt(h,water){
    hour=h;wet=water
    const actual=currentShow==='day'?12:hour
    const curve=dayCurve(actual)
    if(evening)uniforms.sky.value=curve.dusk>.56?evening:sky
    const isDark=curve.night||uniforms.dream.value>.5
    uniforms.tourNight.value=Number(isDark)
    uniforms.night.value=currentShow?Number(currentShow!=='day'):uniforms.tourNight.value
    uniforms.after.value=uniforms.night.value?0:curve.after
    uniforms.dusk.value=curve.dusk
    uniforms.rain.value=Number(water)
    sun.set(...curve.dir).normalize()
    if(Math.abs(actual-previous)>.063){
      dirty=true;previous=actual
    }
  }
  async function setTime(h=12,water=false,magic=false,advance=false){
    const token=++clock
    const curve=dayCurve(h)
    // 時間を進める場合は早朝から昼、夕焼けへと移る前に空と雲を用意しておく。
    const [late]=await Promise.all([advance||curve.dusk>.56?texture('sky2'):null,
      (advance||water||curve.dusk>.008)&&!magic?loadCloud():null,magic?loadStars():null])
    if(token!==clock)return
    if(late){
      evening=late
      if(late.wrapS!==T.RepeatWrapping){late.wrapS=T.RepeatWrapping;late.needsUpdate=true}
    }
    uniforms.dream.value=Number(magic)
    sunlightAt(h,water)
  }
  function show(id){uniforms.waterNight.value=id==='night'?1:0;currentShow=id;sunlightAt(hour,wet)}
  async function loadStars(){
    const names=['stars','moon','curtain']
    const packed=await Promise.all(names.map(n=>texture(n)))
    packed.forEach((t,i)=>{
      if(t.wrapS!==T.RepeatWrapping){t.wrapS=T.RepeatWrapping;t.needsUpdate=true}
      uniforms[names[i]].value=t
    })
  }
  return {uniforms,rig,material,update,uploadSurfaces,cutouts,setTime,show,sunlightAt,refresh(){dirty=true},
    setSky(mode){return setTime(mode==='night'?20:mode==='rain'?17.94:hour,mode==='rain',mode==='dream')},
    setDusk(on){return setTime(on?17.4:12,false)}
  }
}
export {shade,air,vert,varying,wrap}
