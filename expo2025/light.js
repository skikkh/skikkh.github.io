import {eastWalkFields,woodsPaving} from './woods-paving.js'
import {futureAmbient,futureBounce,futureFlags,futureGround,futureNight,futurePaving,futurePavingRows} from './future-paving.js'
import {surfaceCache} from './surface-part.js'
import {shellJoints} from './globe-surfaces.js'
import {westFinish} from './west-court.js'
import {uploadLighting} from './static-memory.js'
import {layered} from './volume-layers.js'
import {seaFloor} from './ext-sea-passage.js'
import {readModel,calm,modelSignal} from './resources.js'
import {reflectedIris} from './irisLight.js'
import {areaRig,localLight} from './linear-light.js'
import {plazaGround,plazaPaving,plazaRows} from './ext-east-plaza.js'
import {nomoPaving} from './ext-i-nomo-floor.js'
import {microSurface,reflectiveInterface,residualDrops} from './micro.js'
import {displayFilter,buildingInput,receiveLight,lighting} from './lighting.js'
import {wallLight} from './cascades.js'
import {saunaRims} from './ext-sauna-shore.js'
import {timberShader} from './timber.js'
import {blackHallGLSL} from './ext-h-black-hall.js'
import {rayShellGLSL} from './ext-h-ray-shell.js'
import {austriaGLSL} from './ext-h-austria.js'
import {restHallGLSL} from './ext-h-rest-hall.js'
import {empoweringGLSL} from './ext-h-empowering.js'
import {canadaRearGLSL} from './ext-h-canada-rear.js'
import {stains} from './wet.js'
import {dayCurve,cloudShader,cloudClock} from './weather.js'
import {savingPaving} from './ext-saving-paving.js'
import {forestPaving} from './ext-d-forest-paving.js'
import {heavens} from './mirage.js'
import {westFloor,westLines,westRow} from './ext-west-floor.js'
import * as T from './lib/three.module.min.js'
import {texture,voxel} from './data.js'
import {hikariNorth} from './ext-hikari-north.js'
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
uniform float thickness;
vec3 haze(vec3 c,vec3 p){
  if(thickness<.01)return c;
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
// 特定の館だけの塗りに付ける条件。書き足しのある外壁の式では区画の番号が定数なので、当たらない館の式から塗りごと落ちる。
// 番号の無い面（-1）と、起動時に形が空の区画64は、これまでどおり位置で判断する。
// 区画は、面の外接の範囲が塗りの位置の範囲から6m以内にある物を全部入れる。館を足したり動かしたりしたら見直す。
const spot=(...groups)=>'(venueGroup<0||venueGroup==64||'+groups.map(g=>'venueGroup=='+g).join('||')+')'
const surfaceFragment=(paving,film=false,street=paving,forest=false)=>varying+air+shade+`
uniform sampler2D tex,stone,grass,wood,island,ambient,grain,woodNormal,stoneNormal;
uniform highp sampler3D beamVolume,skyVolume,bounce;
uniform sampler2D wetMirror;
uniform mat4 wetProjection;
uniform float wetLevel,captureFloor;
vec4 radiance(vec3 point){
  vec3 at=vec3((point.xz+vec2(684.,456.))/vec2(1368.,864.),clamp((point.y-.47)/3.55+.5,.5,7.5)/24.);
  if(min(at.x,at.y)<0.||max(at.x,at.y)>1.)return vec4(.056);
  vec4 day=texture(bounce,at)*1.386,late=texture(bounce,at+vec3(0.,0.,1./3.))*1.386;
  // 照り返しの表は x=-684、z=-456 で終わり、床に明るさの段が出ていた。手前30mで表の外の一定値へつなぐ。
  float tableEdge=min(smoothstep(0.,30.,point.x+684.),mix(1.,smoothstep(0.,30.,point.z+456.),smoothstep(540.,580.,-point.x)));
  if(tableEdge<1.)return mix(vec4(.056),mix(day*day,late*late,dusk),tableEdge);
  return mix(day*day,late*late,dusk);
}
float skyTable(vec3 p){
  float radius=length(p.xz);
  vec3 town=vec3((p.xz+vec2(648.,474.))/vec2(1248.,888.),p.y/30.);
  float city=texture(skyVolume,town).r;
  // 空の明るさの表は x=-648、z=-474 で終わる。外では端の升の値（建物の影は0.13〜0.35）が帯のように伸び、
  // 何も無い所に影が出ていた。表の外は、開けた場所の値へつなぐ（表の中の開けた升は0.94〜0.97）。
  float beyondWest=smoothstep(.0,3.,max(-648.-p.x,min(-474.-p.z,-540.-p.x)));
  city=mix(city,mix(.90,.97,smoothstep(.3,4.,p.y)),beyondWest);
  if(radius<300.||radius>346.)return city;
  vec3 ring=vec3(.5+atan(p.z,p.x)*.15915494,(radius-299.)/48.,p.y/24.);
  float local=texture(beamVolume,ring).r;
  return mix(city,local,1.-smoothstep(18.,23.,abs(radius-323.)));
}
// 空の明るさの表は X600・Z414 で終わる。その外では端の升（倉庫の陰）が帯になって伸びるので、開けた場所の値へつなぐ。
float skyAccess(vec3 p){
  float outside=max(smoothstep(600.,603.,p.x)*smoothstep(60.,90.,p.z),smoothstep(414.,417.,p.z)*smoothstep(390.,420.,p.x));
  return outside<=0.?skyTable(p):mix(skyTable(p),mix(.90,.97,smoothstep(.3,4.,p.y)),outside);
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
    // 224-0・1・4、225-1。北西の黒い敷材と広場の明度境を22断面から求めた。
    edge=min(edge,dot(p-vec2(-39.565776,140.81401),vec2(0.849144,0.528161)));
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
const int venueGroup=-1;
#else
uniform int kind;
const int venueGroup=-1;
#endif
uniform vec3 koreaFlux[3];
uniform float spectacle,flying;
uniform vec3 letterGate[5];
uniform vec3 archLight[17],quay[8];
uniform vec4 quayCrest[11];
uniform float innerWash[64];
uniform bool mapped,measuredWest;
`+localLight+reflectiveInterface+residualDrops+stains+blackHallGLSL+rayShellGLSL+austriaGLSL+restHallGLSL+canadaRearGLSL+`
// 屋上の床の段が見える方位（度）と高さ、斜路の下で植え床が無い方位。方位は-180〜180。
bool within(float a,float b,float c){return a>b&&a<c;}
bool roofStep(float h,float a){
  if(h>12.36&&h<12.58)return within(a,59.3,99.2)||within(a,112.6,119.)||within(a,131.3,135.6)||within(a,146.4,154.4)||within(a,-178.6,-172.2)||within(a,-151.1,-146.3)||within(a,-133.,-118.)||within(a,-108.3,-98.3)||within(a,-83.1,-76.7)||within(a,-56.,-51.6);
  return h>12.&&h<12.32&&within(a,43.,48.4)||h>11.75&&h<12.1&&within(a,-26.1,-18.9);
}
// 斜路は下の端（半径314.4mまで）から1度ごとにgだけ外へ離れる。その外側の縁まで。
bool below(float a,float low,float top,float g,float r){return (a-low)*(a-top)<0.&&r<314.4+g*abs(a-low);}
// 高い歩廊の真下の帯（柱板の前の端から奥行き2.6m）。dは低い端からの度数、gは1度ごとに外へ離れる量、cはその曲がり。
bool strip(float a,float low,float top,float g,float c,float r){float d=abs(a-low),e=312.+g*d-c*d*d;return (a-low)*(a-top)<0.&&r>e&&r<e+2.6;}
bool underDeck(float a,float r){return strip(a,37.,59.4,.58,.0072,r)||strip(a,111.,91.,.45,0.,r)||strip(a,160.,138.,.645,0.,r)||strip(a,171.,195.,.605,0.,r)||strip(a,-189.,-165.,.605,0.,r)||strip(a,-162.,-137.2,.545,0.,r)||strip(a,-111.8,-137.2,.545,0.,r);}
bool underRamp(float a,float r){return below(a,37.,43.2,.52,r)||below(a,111.,105.7,.58,r)||below(a,160.,155.8,.65,r)||below(a,171.5,175.6,.6,r)||below(a,-162.,-151.1,.52,r)||below(a,-111.8,-117.8,.53,r)||below(a,-34.8,-37.4,1.05,r);}
`+timberShader+microSurface+empoweringGLSL+lighting+wallLight+displayFilter()+`

#ifdef PAVING
${paving&&!film?woodsPaving:''}int eastCourt(ivec2 cell){
  if(cell.x<0||cell.x>=192||cell.y<0||cell.y>=256)return 0;
  vec4 word=texelFetch(lightList,ivec2(cell.y*4+cell.x/48,textureSize(lightList,0).y-2),0);
  return (int(word[(cell.x/12)&3])>>((cell.x%12)*2))&3;
}
float courseCode(int x,int y){
  int key=y*1344+x+248;
  int n=key/3;
  int value=int(texelFetch(lightList,ivec2(n&1023,n>>10),0).w);
  return float((value>>(8*(key-3*n)))&255);
}
#endif
${paving&&!film&&!forest?futureGround+plazaGround+westLines:'float gateFloor(vec2 p){return 0.;}'}
#ifdef PAVING
// 進歩の広場の通りは骨材アスファルト。877-0、879-2、895-1で粒が見え、大阪市の2025年の空中写真でもなめらかな床より暗い。
// 東の境は X-108（水辺）、X-55（館の東端）、X-46（北の通り）。値は北側の店先と同じ。
float streetTone=1.;
#define walkFine (walkFine*streetTone)
#endif
void main(){
  if(P.y<captureFloor)discard;
  #ifdef PAVING
    float futureSmooth=0.;
    {
      float east=P.z<60.?-46.:P.z<100.?-55.:P.z<142.4?-107.:-66.615-.2917*P.z;
      streetTone=1.-.14*(1.-smoothstep(-.15,.15,P.x-east))*smoothstep(21.85,22.15,P.z)*(1.-smoothstep(311.,312.,length(P.xz)));
    }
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
${paving&&!film?`  float eastTrack=0.,hallFinish=0.,hallSoffit=0.,earthWear=0.,windBed=0.,underRing=0.;
  vec3 windGlow=vec3(0.);
  bool japanSlope=U.x< -.99&&U.x> -1.01&&U.y< -.99&&U.y> -1.01&&P.x>=342.99&&P.x<428.51&&P.z>=31.11&&P.z<48.41;
`:''}  float occ=1.;
  float gloss=.025;
  float vitrified=.47;
${paving&&!film&&!forest?futureFlags:''}${paving&&!film?'  float marketSky=0.,northDining=0.,northApron=0.;':''}  float chowa=0.,kaze=0.,workStone=0.,workPale=0.;
  vec3 base=tint*col;
  vec3 sampleGrit=texture2D(grain,P.xz*.39+P.yy*vec2(.2,.31)).rgb;
  vec3 tile=vec3(.214+sampleGrit.r*.719);
  #ifdef PAVING
  {
    vec2 uv=vec2((P.x+1923.77)/3437.86,(P.z+1033.64)/1848.9);
    vec3 ortho=texture2D(island,uv).rgb;
    vec2 road=mat2(.96,-.28,.28,.96)*P.xz;
    // 材質の照合に同じ解像度を使い、表示距離で撮影時の屋根・影を混ぜない。
    vec3 parcel=textureLod(island,uv,0.).rgb;
    float green=smoothstep(.022,.056,parcel.g-parcel.r)*smoothstep(.0,.05,parcel.g-parcel.b*.96);
    float inside=1.-smoothstep(370.,545.,r);
    // 東口の内側は外周道路と上屋の区切りまで続く。広場内に個別の調査範囲の色を残さない。
    if(P.x>325.&&P.z<57.&&P.z> -267.){
      vec2 localGate=gateUV(P.xz,true);
      float northEdge=max(-243.,-.811*(P.x-463.)-183.);
      float southEdge=min(48.,-1.23*(P.x-540.)-27.);
      if(P.z>northEdge&&P.z<southEdge&&localGate.y<0.)inside=1.;
    }
    // 149-0〜4・150-2。店舗列の東の通りは、南の停留所と車路の境まで同じ灰色の舗装。
    if(P.x>452.&&P.x<527.&&P.z>40.&&P.z<70.)inside=1.;
    // 団体休憩所と東ゲート西棟の間。床は広場から続く同じ舗装で、下地の写真の芝の色を出さない（132番、空中写真）。
    if(P.x>452.&&P.x<476.&&P.z> -194.&&P.z< -176.){inside=1.;green=0.;}
    // 団体休憩所の西の通り。置場の柵から休憩所の床まで（159〜161番の床の真上図、空中写真）。
    if(P.x>444.5&&P.z> -232.&&P.z< -168.){float lane=P.x+.41*(P.z+203.);if(lane>449.7&&lane<460.){inside=1.;green=0.;}}
    // wear.webp 全画素の成分別平均を差し引く。同じ敷材の平均が使う成分で変わらないようにする。
    const vec3 meanWear=vec3(.46555,.54802,.71501);
    // 進歩07といのちの未来の上空。2.56m周期の汚れだけを投影幅に応じて平均化。
    // 舗装区画・実測した小割・黄帯・照明を距離で消さない。
    float wearFade=.0;
    if(!mapped&&!measuredWest&&abs(P.y)<.012){
      vec2 h=abs(P.xz-vec2(-142.,-6.))-vec2(36.,54.);
      vec2 l=abs(P.xz-vec2(14.,56.))-vec2(39.,29.);
      float zone=1.-smoothstep(.0,12.,min(max(h.x,h.y),max(l.x,l.y)));
      vec2 footprint=fwidth(P.xz);
      wearFade=zone*smoothstep(.035,.133,max(footprint.x,footprint.y));
      sampleGrit=mix(sampleGrit,meanWear,wearFade);
    }
    vec3 gritDelta=sampleGrit-meanWear;
    // 共通の歩行面。調査した範囲の端で粒の分布や色を切り替えない。
    vec3 plaza=walkFine*(1.+.158*gritDelta.g);
    float ringway=smoothstep(304.,307.,r)*(1.-smoothstep(338.,340.,r));
    // 172-3、173-3 のフランス館前から光の広場を横切る細粒面、観覧席前の同じ仕上げ。
    // 領域指定は粒の解像度だけに使う。側溝や植栽の輪郭はそれぞれの実測線を使う。
    float walkRise=.0;
    if(!mapped&&!measuredWest&&abs(P.y)<.27){
      vec2 east=abs(P.xz-vec2(255.,-29.))-vec2(44.,49.);
      vec2 south=abs(P.xz-vec2(-88.,151.))-vec2(36.,24.);
      walkRise=1.-smoothstep(.0,13.,min(max(east.x,east.y),max(south.x,south.y)));
    }
    vec3 walkChip=plaza;
    // 協会の360度実写 33・37・172・875 ほか。会場内の舗装は、離れても細かな粒の面で、雲のような起伏はない。
    // フランス館前だけだった細粒の仕上げを、同じ舗装の全体へ広げる。
    if(!mapped&&!measuredWest&&abs(P.y)<.27)walkRise=max(walkRise,1.-green);
    if(walkRise>.0){
      float grainWidth=length(fwidth(P.xz));
      float nearGrain=1.-smoothstep(.005,.033,grainWidth);
      float specks=noise2(road*146.1)+.43*noise2(road*272.4);
      float flecks=texture2D(grain,P.xz*.93).g-.54802;
      // 約1.4cmの骨材の粒は数mまで残す。周期2.6mの大きな濃淡は、離れるほど弱める。
      walkChip=walkFine*(1.+mix(.06,.15,nearGrain)*gritDelta.r+.15*flecks*(1.-smoothstep(.018,.077,grainWidth))+.42*nearGrain*specks+.11*noise2(road*73.)*(1.-smoothstep(.012,.055,grainWidth)));
      plaza=mix(plaza,walkChip,walkRise*inside);
    }
    // 光の広場。200-2/3の青い面からリングへ。植え込みと遊具の立体には触れない。
    // 197と200から169・170へ。誘導線の両側に連続した細粒面。見切りは半径方向の1画素で処理。
    float playReach=0.,playEdge=302.56;
    float playAA=clamp(.5*fwidth(r),.00045,.071);
    if(P.x>231.5&&P.x<307.&&P.z> -65.&&P.z<52.&&abs(P.y)<.263){
      float wall=14.47+.292*(P.x-261.);
      float side=295.55-.292*(P.z-24.);
      float end=49.62+.292*(P.x-290.);
      float west=max(231.5,min(248.1,239.4+P.z*.87));
      float north=P.x>279.?-64.8:-49.;
      // 壁下を回す範囲。植栽と建物の立体・影に変更なし。
      playReach=step(west,P.x)*step(north,P.z)*max(step(P.z,wall),step(side,P.x)*step(P.z,end));
      playEdge+=.045*smoothstep(-38.,-29.,P.z)+.16*smoothstep(-9.,-.5,P.z)-.07*smoothstep(8.,14.,P.z)-.14*smoothstep(42.,46.,P.z);
      ringway=max(ringway,playReach*smoothstep(-playAA,playAA,r-playEdge));
    }
    // 466〜471から475〜512へ。柱と同心の細粒面で小割を止め、西は既存デッキまで。
    float eastRim=0.;
    // 光の広場の地表は昇降路前だけ起伏あり。既存の広場と同じ高さ制限を使う。
    bool eastApron=P.x>276.&&P.z> -65.&&P.z< -30.&&abs(P.y)<.263;
    if(!mapped&&!measuredWest&&(abs(P.y)<.068||eastApron)&&P.z<216.&&r>302.2&&r<310.){
      float transverse=(P.x<0.?189.+.292*P.x-playAA:213.4+.28*(r-302.6))-P.z;
      float rim=(P.x<0.||P.z< -64.8)?302.57:P.z<52.?playEdge:302.555+
        .116*smoothstep(52.,68.,P.z)-.095*smoothstep(82.,92.,P.z);
      eastRim=smoothstep(-playAA,playAA,min(r-rim,transverse));
      ringway=max(ringway,eastRim);
      // 細粒面と道路用の破断線が重ならないようにする。点字帯と側溝は別の形状。
      futureSmooth=max(futureSmooth,eastRim);
    }
${paving&&!film&&!forest?`    // RL-out22〜34。店舗前の外縁と売店前の狭い帯。柱際の既設側溝は別にある。
    float marketRim=0.,marketWidth=0.;
    // 店舗側は白い庇とコンクリートからの拡散光が続く。格子から外へ13cmで光を切らない。
    if(P.z< -187.&&r>329.&&r<359.&&abs(P.y)<.08&&!mapped&&!measuredWest){
      float along=340.4*P.x/r;
      float rim=along>65.75&&along<108.?340.66:340.40;
      northDining=smoothstep(-67.,-48.,along)*(1.-smoothstep(254.,275.,along))
           *smoothstep(329.,338.,r)*(1.-smoothstep(349.,359.,r))*(1.-green);
      northApron=smoothstep(rim-.036,rim+.035,r);
      // 702-1、701-0。水栓台の下だけ茶色い細粒面。
      if(along> -61.6&&along< -57.2&&r>340.45&&r<342.95){
        vec2 q=P.xz-vec2(-59.593,-336.443);
        vec2 e=vec2(.984673,-.174412);
        vec2 d=abs(vec2(dot(q,e),dot(q,vec2(e.y,-e.x))))-vec2(2.035,1.10);
        float pad=1.-smoothstep(-playAA,playAA,max(d.x,d.y));
        ringway=max(ringway,pad);
        futureSmooth=max(futureSmooth,pad);
        northApron*=1.-pad;
      }
    }
    if(P.z< -141.504&&r>338.&&r<341.06&&abs(P.y)<.08&&!mapped&&!measuredWest){
      float along=340.4*P.x/r;
      if(along> -54.8&&along<270.5){
        bool stall=along>65.75&&along<108.;
        marketRim=stall?340.66:along<255.?340.40:340.60;
        marketWidth=along<255.?(stall?.21:.50):0.;
        ringway=max(ringway,1.-smoothstep(-playAA,playAA,r-marketRim));
      }else if(along<= -54.8){
        // 702～714。北の客席端から西広場の小割まで。格子は既設の柱側だけ。
        // 703番と709番の前は、砂色の細粒面が溝蓋の内側の縁に接する。
        float promenade=1.-smoothstep(-playAA,playAA,r-(along> -98.2&&along< -68.5?340.52:along> -246.3&&along< -219.3?340.6:340.4));
        ringway=max(ringway,promenade);
        futureSmooth=max(futureSmooth,promenade);
      }else{
        // 689〜686。関西館の前から東も、砂色の細粒面は側溝の外側の縁（半径340.6）まで続く。
        float beside=1.-smoothstep(-playAA,playAA,r-340.6);
        ringway=max(ringway,beside);
        futureSmooth=max(futureSmooth,beside);
      }
    }
    // 686〜682、605、603。東の方位65〜93度も、敷石の縁まで砂色の細粒面が続く。
    // Z-34で切ると一続きの床に直線の境が出る。Z18から南は下の「リング外縁の細粒面」が受け持つ。
    if(P.x>0.&&P.z>= -141.504&&P.z<18.&&r>338.&&r<341.06&&abs(P.y)<.08&&!mapped&&!measuredWest){
      float beside=1.-smoothstep(-playAA,playAA,r-340.6);
      ringway=max(ringway,beside);
      futureSmooth=max(futureSmooth,beside);
    }
    // 705-1・4、706-0・1・4、707-2。待機列の灰色面は隣の両階段と、青い坂・花壇の手前まで。
    if(P.z< -280.&&P.x< -125.&&P.x> -188.&&r>340.3&&r<350.&&abs(P.y)<.08&&!mapped&&!measuredWest){
      float ends=min(dot(P.xz,vec2(.8474,-.530955)),dot(P.xz,vec2(-.927641,.373474)));
      vec2 q=P.xz+vec2(162.26,333.41);
      float u=dot(q,vec2(.873544,-.486746));
      float back=dot(q,vec2(.486746,.873544))-21.955-max(.0155*(u+6.96),.0611*(u+6.96));
      float court=smoothstep(-playAA,playAA,min(ends,back))*(1.-green);
      plaza=mix(plaza,vec3(plaza.g),.85*court);
      futureSmooth=max(futureSmooth,court);
    }
`:''}    if(ringway>.1){
      // 細粒の舗装。大判タイルの見た目と法線はここで切り替える。
      vec2 deck=vec2(atan(P.z,P.x)*322.6,r);
      vec3 fines=texture2D(grain,road*.291).rgb;
      vec3 pebble=texture2D(grain,road*.871).rgb;
      float line=abs(fract((r-307.02)/7.2+.5)-.5);
      float wear=smoothstep(.12,.98,fines.r+.225*pebble.r+.08*sin(deck.x*.27));
      vec3 warmGrey=ringFine*(.95+.073*wear);
      float aggregate=clamp(pebble.r-.42,-.15,.244);
      vec3 strip=warmGrey*(.786+.45*aggregate+.16*fines.g+.25*sampleGrit.b);
      // 543・531。リング下も同じ細粒面。大きなむらを弱め、近くでは粒を分ける。
      float ringPix=length(fwidth(P.xz));
      strip=mix(strip,ringFine*(1.+.15*gritDelta.g+.36*noise2(P.xz*143.)*(1.-smoothstep(.005,.033,ringPix))),.72);
      // 469-2手前。粗い骨材の代わりに、細かな粒を近くでだけ分離。
      if(eastRim>0.){
        float part=eastRim*(1.-smoothstep(307.30,309.8,r));
        float fleck=noise2(P.xz*143.)*(1.-smoothstep(.004,.022,playAA));
        strip=mix(strip,ringFine*(1.+.228*gritDelta.g+.467*fleck),part);
      }
      plaza=mix(plaza,strip*(.927+.073*smoothstep(.0,.0025,line)),ringway);
      green*=1.-ringway;
    }
    vec3 lawn=texture2D(grass,P.xz*.19).rgb*vec3(.78,1.26,.68);
    green*=1.-smoothstep(0.,.23,max(0.,parcel.g-.28));
${forest?`    // 森北の歩道3か所。361-2・350-4・368-2、06OC95882D/E。植え床の外で空撮由来の芝色だけを弱める。
    if(green>0.&&abs(P.y)<.012&&P.x>22.&&P.x<51.&&P.z> -158.&&P.z< -141.){
      float x=P.x,z=P.z;
      float west=40.82+clamp(2.*(z+152.22),0.,.4)+clamp(2.*(z+151.42),0.,.4)+clamp(2.*(z+150.62),0.,.4);
      float avenue=min(min(x-west,43.52-x),min(z+154.45,-150.05-z));
      float turn=z+144.;
      float curve=min(48.14+.94*turn,47.91+.54*turn);
      float rim=min(49.22,max(curve,47.23+turn));
      float south=min(min(x-rim,50.72+.36*min(turn,0.)-x),min(z+146.16,-141.20-z));
      float bank=min(-154.49,-155.52+max(.77*(25.3-x),1.28*(x-25.47)));
      float stones=-157.08+.56*max(x-25.48,0.);
      float fork=min(min(x-22.86,27.39-x),min(z-stones,bank-z));
      float walk=max(avenue,max(south,fork));
      green*=1.-smoothstep(0.,.10,walk);
    }
`:''}    plaza=mix(plaza,lawn,green);

    // 46-1、47-2、895-1。両端の階段から腰掛けの後ろまで細粒面が続く。
    float endRun=dot(P.xz-vec2(-61.,184.188),vec2(1.,.292))*.95991394642;
    float endDepth=.96*(202.+.292*P.x-P.z);
    bool sideWalk=abs(P.y)<.08&&endDepth> -5.73&&endDepth<12.55
      &&((endRun>=-177.8&&endRun<=-147.15)||(endRun>=157.6&&endRun<=186.94));
    // 水辺の岸に木の床は無い（協会の360度実写894・46-0〜4、2025年の空中写真、会場の測量点群）。リングの東の外の歩道も舗装（実写669、空中写真）。
    float footpath=0.,leafCover=0.;${paving&&!film?`
    vec3 woodland=woodsFinish(P);`:''}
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
      // 立体の下草が届かない距離では、落葉の茶色を下草の緑で覆う。大阪市の空中写真と公式VR 360・369で、森の地面は下草に覆われている。
      loam=mix(loam,vec3(.196,.246,.138)*(.72+.42*dust.g+.20*stoneGrit.g),.86*smoothstep(16.,38.,dist));
      vec3 track=vec3(.844,.71,.618)*(.789+.21*dust.r+.265*clamp(stoneGrit.r,.295,.75));
      float stepCut=abs(fract((P.x*.314-P.z*.812)*.53)-.5);
      track*=.939+.061*smoothstep(.0,.012,stepCut);
      vec3 terrazzo=vec3(.693,.682,.667)*(.714+.362*dust.r+.315*stoneGrit.r);
      vec3 lining=mix(terrazzo,loam,smoothstep(.03,.71,leafCover));
      plaza=mix(plaza,mix(lining,track,footpath),survey.b);${paving&&!film?`
      plaza=mix(plaza,loam,woodland.g*(1.-max(leafCover,footpath)));`:''}
      if(length(P.xz-vec2(10.61,-103.85))<9.46)plaza=vec3(.061,.090,.063);
    }
    float blend=inside;
    blend=max(blend,ringway);
    float scalePx=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
    // 島外周。航空写真には撮影時の車、影、白い資材も焼き込まれている。
    // 広域の舗装色だけを残し、来場者の視点では区画ごとの粒と地面の色を使う。
    // 広場、測量した植床、バス乗り場、敷き分けなどの個別処理はこの後も有効。
    vec3 outer=ortho*1.05;
    if(blend<1.&&abs(P.y)<.055){
      vec3 areaColor=textureLod(island,uv,4.).rgb;
      float luma=dot(areaColor,vec3(.23,.68,.09));
      vec3 aggregate=mix(vec3(.425,.444,.462),vec3(.578,.594,.604),smoothstep(.222,.762,luma));
      // 外周材。wear は RGB 全成分に撮影元の割れと合成目地が入る。
      // 独立した粗骨材・細粒・締固めの濃淡を、見分けられる距離でだけ描く。
      float fine=1.-smoothstep(.004,.020,scalePx);
      float pebble=1.-smoothstep(.013,.043,scalePx);
      float tone=1.-smoothstep(.058,.182,scalePx);
      float granules=.0;
      if(fine>.0)granules=.36*fine*noise2(road*138.7);
      if(pebble>.0)granules+=.137*pebble*noise2(road*48.26);
      if(tone>.0)granules+=.051*tone*noise2(road*9.91);
      float stone=clamp(granules,-.162,.167);
      sampleGrit=mix(sampleGrit,meanWear+vec3(stone*.48,stone*.45,stone*.33),1.-blend);
      gritDelta=sampleGrit-meanWear;
      vec3 groundTone=aggregate*(1.+stone);
      // 施工区画と緑地のまとまりは上空からも維持。個々の影色や屋根の白は落とす。
      float earth=smoothstep(.009,.058,areaColor.r-areaColor.b);
      float turf=smoothstep(.012,.06,areaColor.g-max(areaColor.r,areaColor.b*.96));
      groundTone=mix(groundTone,groundTone*vec3(1.054,1.,.915),earth);
      groundTone=mix(groundTone,lawn,turf);
      float farLand=smoothstep(93.,374.,max(cameraPosition.y,dist*.57));
      outer=mix(groundTone,outer,.018+.982*farLand);
    }
    base=mix(outer,plaza,blend);
${paving&&!film?`    // RL-out09〜11。リング外縁の細粒面。Z16.3より北では61番の境を含め変更しない。
    float eastDrain=0.;
${forest?'':`    if(!mapped&&P.x>277.&&P.z>16.3&&P.z<196.&&r>333.7&&(r<406.&&abs(P.y)<.08||japanSlope)){
      float delta=r-340.55;
      // 676-1・4。接線に直交する灰色の溝と白い境石が交わる位置。
      float turn=dot(vec2(-.32045131,.94726499),P.xz);
      // E11-01・RL-out06/07。窓口の先で白い縁が終わり、二色が直接接する。
      float endStone=dot(vec2(-.5012129,.8653240),P.xz);
      float support=smoothstep(16.3,18.89,P.z)*(1.-smoothstep(.0,8.7,endStone));
      float hall=smoothstep(.0,.047,turn);
      float aa=clamp(.48*fwidth(r),.00055,.06);
      float inner=1.-smoothstep(-aa,aa,delta);
      float track=smoothstep(333.7,337.72,r)*support;
      // 679-1から679-0へ回り込む縁。縁石の端と坂の北西角は同じZではない。
      float bedEnd=31.47279+.02371*clamp(343.-P.x,0.,3.68);
      float bedAA=clamp(.5*fwidth(P.z),.001,.04);
      float edgeGround=smoothstep(bedEnd-bedAA,bedEnd+bedAA,P.z);
      // 日本館前。677-0・1、678-0・4。境は同心円でなく壁際の砂利で終わる。
      float frontArc=54.7978-length(P.xz-vec2(393.69002,80.50956));
      vec2 arcPixel=fwidth(P.xz);
      float ashWidth=clamp(.53*max(arcPixel.x,arcPixel.y),.0007,.074);
      float frontLimit=frontArc-1.18;
      if(P.z<58.1){
        float xlim=P.z<48.4?350.8: P.z<53.6?348.88-.15*(P.z-50.):
          P.z<56.52?350.2-.54*(P.z-54.52):P.z<57.49?344.45+4.34*(P.z-56.52):344.94;
        frontLimit=P.x-xlim;
      }else if(P.z>100.84){
        float xlim=P.z<101.99?344.04+1.27*(P.z-100.84):350.1+.376*(P.z-101.99);
        frontLimit=P.x-xlim;
      }
      float outer=edgeGround*(1.-smoothstep(-ashWidth,ashWidth,frontLimit))*(1.-green);
      float japan=smoothstep(28.4,31.45,P.z)*(1.-smoothstep(102.,109.,P.z));
      // 87-2/3/4、675-0。壁画側の暗い通路と北側の淡色舗装の間。植樹床・建物内は含めない。
      vec2 wall=P.xz-vec2(298.7117,177.9034);
      float u=dot(wall,vec2(.95859533,.28477183));
      float v=dot(wall,vec2(-.28477183,.95859533));
      float acrossWall=clamp(.48*fwidth(v),.001,.12);
      // 外側に延びた広場の北縁は円の半径方向と約2.1度ずれる。
      float hallFront=smoothstep(-72.85-acrossWall,-72.85+acrossWall,v);
      float crossingLimit=outer;
      hallFront*=1.-smoothstep(-5.05-acrossWall,-5.05+acrossWall,v);
      hallFront*=1.-smoothstep(51.8,52.5,u);
      // E11-02・03・06。軒下の実測境。扉と袖壁の投影に沿い、建物内は外す。
      float apronArc=length(P.xz-vec2(381.038,161.339))-37.856;
      float arcAA=clamp(.5*fwidth(apronArc),.001,.085);
      float apronZone=0.;
      if(P.x>341.&&P.x<366.&&P.z>128.24&&P.z<179.4){
        float north=362.4-P.x+.6*(P.z-128.53);
        float south=178.86-P.z-.41*(P.x-347.57);
        float gap=min(north,south);
        float d=clamp(P.z-156.,0.,16.);
        float returnX=343.781+d*(.035+d*(.0236+.000263*d));
        float side=mix(1.,1.-smoothstep(returnX-.025,returnX+.055,P.x),smoothstep(156.23,156.46,P.z)*(1.-smoothstep(171.8,172.1,P.z)));
        apronZone=smoothstep(-arcAA,arcAA,gap)*side*smoothstep(-6.16,-6.07,apronArc);
      }
      hallFront*=max(apronZone,smoothstep(33.15,33.64,length(P.xz-vec2(377.948,160.738))));
      float sector=smoothstep(345.,347.,r);
      hall=mix(hall,max(hall,hallFront),sector);
      outer=mix(outer,hallFront,hall);
      // 境石以南も広場は継続。リング側は元の敷材のまま。
      track=mix(track,1.,hallFront*hall*step(340.55,r));
      if(japanSlope)outer=1.;
      float route=track*mix(outer,1.,inner);
      float crossAA=clamp(.48*fwidth(turn),.00055,.06);
      float slit=(1.-smoothstep(.039-aa,.039+aa,abs(delta)))*(1.-smoothstep(-crossAA,crossAA,turn));
      float across=(1.-smoothstep(.036-crossAA,.036+crossAA,abs(turn)))*step(.079,delta);
      float stone=(1.-smoothstep(.065-aa,.065+aa,abs(delta-.033)))*smoothstep(-crossAA,crossAA,turn)*(1.-smoothstep(-crossAA,crossAA,endStone));
      vec3 speck=texture2D(grain,road*.83).rgb;
      float closeUp=1.-smoothstep(.002,.015,aa);
      float chip=noise2(P.xz*128.7)+.49*noise2(P.xz*241.3);
      float wave=.859+.328*speck.r+.162*(speck.g-.5)+.307*chip*closeUp;
      vec3 grey=walkFine*(.80+.19*speck.r+.10*(speck.g-.5)+.34*(chip-.745)*closeUp);
      vec3 ochre=ringFine*wave;
      vec3 coating=mix(grey,ochre,inner);
      bool stoneBand=P.z>58.05&&P.z<100.89&&frontArc> -.126&&frontArc<1.27;
      float stoneEdge=frontArc;
      // 日本館優先入口。散策18.50、23.12、25.55秒。端柱2本の間は舗装のまま通す。
      if(P.x>343.&&P.x<355.4&&P.z>44.&&P.z<60.8){
        float gateSide=dot(P.xz-vec2(348.55,53.55),vec2(.882,.47));
        float timberBed=min(min(frontArc+.05,P.x-347.82),min(2.10-frontArc,-.14-gateSide));
        timberBed=min(timberBed,min(P.z-44.92,53.58-P.z));
        // 銀の受付の長辺と平行な見切り。曲がり角から既存の円弧に戻す。
        vec2 desk=mat2(.91672,-.39953,.39953,.91672)*(P.xz-vec2(346.82,56.76));
        float deskBed=max(desk.y+.18,min(gateSide-2.04,desk.y+3.54));
        deskBed=min(deskBed,min(2.47-desk.y,3.03-desk.x));
        deskBed=min(deskBed,mix(desk.x+2.40,frontArc,smoothstep(56.,58.,P.z)));
        float entryBed=max(timberBed,deskBed);
        // 受付前の細粒面を長辺まで延長。従来のZ56.52で地の舗装が途切れないようにする。
        float deskApron=min(min(desk.x+1.,2.46-desk.x),min(desk.y+1.91,.04-desk.y));
        route=max(route,smoothstep(-ashWidth,ashWidth,max(entryBed,deskApron)));
        if(entryBed> -.126){
          stoneEdge=stoneBand?max(stoneEdge,entryBed):entryBed;
          stoneBand=true;
        }
      }
      if(stoneBand){
        // 06OC95990C・91C。石の粒径は678-0の見かけ、見切りは208断面の輝度変化を使用。
        // 678-0。斜めの画素では奥行きが一石分になっても、横にはまだ数画素ある。
        // 既存の石の軸・大きさと木壁際の位置を維持し、画素の長い方向を積分する。
        vec2 vx=dFdx(P.xz),vy=dFdy(P.xz);
        vec2 span=dot(vx,vx)>dot(vy,vy)?vx:vy;
        float major=max(.0001,length(span));
        float minor=abs(vx.x*vy.y-vx.y*vy.x)/major;
        float gritStep=(1.-smoothstep(.026,.084,minor))*(1.-smoothstep(.112,.43,major));
        float edgeAA=clamp(.53*fwidth(stoneEdge),.0007,.074);
        float gravelSide=smoothstep(-edgeAA,edgeAA,stoneEdge+.041*noise2(P.xz*22.)*gritStep);
        float bright=1.;
        if(gritStep>.0){
          float elongated=smoothstep(.024,.083,major);
          int taps=elongated>0.?3:1;
          for(int k=0;k<taps;k++){
            vec2 samplePoint=P.xz+span*(k==0?0.:k==1?-.326:.326);
            vec2 stones=mat2(.814,.581,-.581,.814)*(samplePoint-vec2(340.,81.))/vec2(.108,.091);
            stones+=vec2(noise2(samplePoint*3.25),noise2(samplePoint.yx*4.65))*.36;
            float nearest=8.,nextHit=8.,tone=.5,slope=0.;
            vec2 nearCell=floor(stones+.5);
            for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
              vec2 key=nearCell+vec2(float(i),float(j));
              vec2 delta=stones-key-.92*(vec2(woodSeed(key),woodSeed(key+47.))-.5);
              float w=woodSeed(key+9.);
              float dist=dot(delta,delta)*(.84+.32*w);
              if(dist<nearest){
                nextHit=nearest;nearest=dist;tone=w;
                slope=dot(delta,vec2(-.21,.28))-.38*dist;
              }else nextHit=min(nextHit,dist);
            }
            float gap=1.-smoothstep(.003,.084,nextHit-nearest);
            float weight=k==0?1.-.64*elongated:.32*elongated;
            bright+=gritStep*weight*(.89*(tone-.46)+slope+.113-.60*gap);
          }
        }
        vec3 brokenStone=vec3(.385,.391,.414)*max(.22,bright)*(.85+.295*speck.r);
        coating=mix(coating,brokenStone,gravelSide);
      }
      if(japanSlope&&P.x>416.){
        // 06OC95990D。車路の斜めの切替と4本の白線。高さと建物の影は元のまま。
        vec2 j=P.xz-vec2(420.,36.);
        float q=dot(j,vec2(.84458860,.53541582));
        float t=dot(j,vec2(-.53541582,.84458860));
        float border=q-.00178*t-.24070;
        float foot=clamp(.52*fwidth(q),.001,.098);
        float street=smoothstep(-foot,foot,border);
        float line=min(abs(q-1.7642+.0169*t)-.0555,abs(q-2.1255+.0002*t)-.0481);
        line=min(line,min(abs(q-4.9013+.0312*t)-.0567,abs(q-7.6709+.0600*t)-.0622));
        float ink=1.-smoothstep(-foot,foot,line);
        coating=mix(coating,mix(vec3(.146,.146,.163),vec3(.665,.672,.711),ink)*wave,street);
      }
      if(apronZone>0.){
        // 境の細い明線。広場側の粒を軒下まで引き込まない。
        float flatSide=1.-smoothstep(-arcAA,arcAA,apronArc);
        float rim=1.-smoothstep(.032-arcAA,.032+arcAA,abs(apronArc));
        float smoothGrain=1.+.155*(wave-1.14);
        vec3 plain=walkFine*smoothGrain;
        vec3 join=mix(coating,plain,flatSide);
        join=mix(join,vec3(.711,.745,.782)*smoothGrain,rim);
        coating=mix(coating,join,apronZone);
        // C扉からB扉の間。軒の先端は明線より約1m外。直射成分のみを弱める。
        hallSoffit=apronZone*(1.-smoothstep(.13,2.73,apronArc))*(1.-smoothstep(154.9,157.45,P.z));
      }
      // 平行な暗い開口と細い縦桟。溝底の深さ、製品と横桟のピッチは未確認。
      float edge=abs(fract((across>0.?turn:delta)*47.+.5)-.5);
      float rail=(1.-smoothstep(0.,.105+aa*47.,edge))*(1.-smoothstep(.003,.014,aa));
      vec3 band=mix(vec3(.187,.222,.250),vec3(.471,.521,.576),rail);
      // 溝の外縁を薄くし、実測幅の中で暗い部分だけ後退させる。
      float oblique=smoothstep(.004,.016,aa);
      band=mix(band,vec3(.637,.646,.688),japan*(.074+.44*oblique+.445*smoothstep(.019,.039,abs(delta))));
      eastDrain=step(31.56,P.z)*max(slit,across*crossingLimit)*support;
      // 674-2/4・675-1～4。既存の排水帯57、58の間で溝が視認できる範囲。
      // 中央の機器形状は未特定。隠れた撮影点直下と既存の立体区間は触らない。
      float channel=0.;
      if((P.z>122.772&&P.z<133.54)||(P.z>136.325&&P.z<155.14)||(P.z>158.36&&P.z<160.985)){
        float centre=337.856+.044*smoothstep(154.,158.36,P.z);
        channel=1.-smoothstep(.047-aa,.047+aa,abs(r-centre));
      }
      hallFinish=route*hall*step(340.65,r);
      eastTrack=route;
      base=mix(base,coating,route);
      // 看板の外側の踏み跡と浅い見切り。植樹床の内側と芝は別の面。
      if(delta>.117&&P.x<343.01&&P.z>25.15&&P.z<31.62){
        float wear=smoothstep(25.15,26.33,P.z)*(1.-smoothstep(342.15,343.,P.x));
        float edge=max(1.-smoothstep(.929,1.074,delta),smoothstep(30.2,30.52,P.z));
        float rim=1.-smoothstep(.017-bedAA,.017+bedAA,abs(P.z-bedEnd+.018));
        vec3 earth=vec3(.871,.731,.695)*(1.+.31*smoothstep(30.18,31.02,P.z))*(.869+.35*speck.g+.223*(speck.b-.5)+.27*chip*closeUp);
        base=mix(base,mix(earth,vec3(.509,.487,.508),rim),wear*edge*(1.-edgeGround));
        earthWear=wear*edge*(1.-edgeGround);
        footpath=max(footpath,earthWear);
      }
      base=mix(base,vec3(.944,.962,1.)*wave,stone*support);
      base=mix(base,band,eastDrain*(1.-.53*smoothstep(.014,.053,across>0.?crossAA:aa)));
      base=mix(base,vec3(.460,.533,.603)*wave,channel);
      eastDrain=max(eastDrain,channel);
      ringway=max(ringway,track*inner);
      footpath=max(footpath,route*(1.-inner));
      // 87-3と06OC95993C/D。通路と白い縁のみ。白帯より奥の緑地と二つの切れ目は触らない。
      if(u>7.5&&u<52.&&v> -5.05-acrossWall&&v< -2.65+acrossWall){
        float passage=smoothstep(-5.05-acrossWall,-5.05+acrossWall,v);
        float pale=smoothstep(-3.15-acrossWall,-3.15+acrossWall,v);
        passage*=1.-smoothstep(-2.65-acrossWall,-2.65+acrossWall,v);
        vec3 face=mix(vec3(.345,.341,.353),vec3(.807,.822,.882),pale);
        base=mix(base,face*wave,passage);
        footpath=max(footpath,passage);
        eastDrain=max(eastDrain,pale*passage);
      }
    }`}

`:''}    if(P.x< -291.&&P.x> -366.&&P.z< -184.&&P.z> -254.){
      vec2 dd=P.xz-vec2(-320.,-255.);
      vec2 site=vec2(dot(dd,vec2(.832845,.553505)),dot(dd,vec2(-.553505,.832845)));
      float front=dot(site-vec2(-9.255,46.274),vec2(.46938,.882994));
      float edge=site.x-13.902;
      float y=site.y;
      if(site.x> -10.613&&front<12.3&&P.x< -300.4&&y>7.324&&max(edge,front)>-1.758){
        vec2 v=vec2(dot(site,vec2(.882994,-.46938)),front);
        vec2 q=vec2(v.x/.438,v.y/.223);
        // 段ごとの半枚ずらしが隣の画素との差に加わらないようにする。
        vec2 aa=min(vec2(.433),fwidth(q)*.49);
        q.x+=.5*mod(floor(q.y),2.);
        vec2 id=floor(q);
        float h=fract(17.31*fract(dot(id,vec2(.06127,.138989)))*fract(.1119*id.x+.6691*id.y));
        float lig=mod(id.x+.5*id.y,4.);
        float lightTile=step(3.4,lig)*step(2.9,mod(id.y,4.));
        // 960-2・3、943-3と空中写真。赤茶の石に、生成りの石が三つの区画だけで横縞に並ぶ。帯の位置は空中写真の列ごとの明るさから。
        vec3 terracotta=mix(vec3(.605,.450,.420),vec3(.715,.555,.510),h);
        terracotta=mix(terracotta,vec3(.690,.510,.425),.6*step(.62,fract(h*7.3)));
        vec3 creamStone=mix(vec3(.800,.705,.635),vec3(.880,.800,.740),fract(h*5.1));
        float rowY=(id.y+.5)*.223,cream=lightTile;
        if(v.x< -25.4)cream=max(cream,max(max(step(abs(rowY-2.4),.92),step(abs(rowY-5.05),.56)),max(step(abs(rowY-6.2),.23),max(step(abs(rowY-8.),.45),step(abs(rowY-9.55),.45)))));
        else if(v.x> -20.4&&v.x< -17.6)cream=max(cream,step(abs(rowY-10.4),.45));
        else if(v.x> -8.2&&v.x<6.1)cream=max(cream,max(step(-5.2,v.x)*max(max(step(abs(rowY-2.55),.45),step(abs(rowY-4.8),.56)),step(abs(rowY-6.05),.23)),step(v.x,1.)*step(abs(rowY-9.55),.45)));
        else if(v.x>7.6&&v.x<14.6)cream=max(cream,max(max(step(abs(rowY-4.75),.45),step(abs(rowY-5.75),.23)),max(step(abs(rowY-7.85),.4),step(abs(rowY-9.2),.34))));
        terracotta=mix(terracotta,creamStone,cream);
        float whiteZone=1.-smoothstep(2.36,2.47,max(edge,front));
        terracotta=mix(terracotta,vec3(.861,.849,.812),whiteZone);
        // 広場との境の白い縁石。960-3・4。
        terracotta=mix(terracotta,vec3(.84,.835,.82),smoothstep(-.012,.012,front-12.12));
        vec2 edgeDist=abs(fract(q+.5)-.5);
        vec2 grout=vec2(.005,.010);
        vec2 halfPixel=max(aa,vec2(.001)),halfLine=max(grout,halfPixel);
        vec2 gap=(1.-smoothstep(halfLine-halfPixel,halfLine+halfPixel,edgeDist))*(grout/halfLine);
        float seam=1.-.236*max(gap.x,gap.y)*(1.-smoothstep(.1,.346,aa.y));
        vec3 aggregate=texture2D(grain,v*.729).rgb;
        base=terracotta*seam*(.81+.35*aggregate.g+.104*h);
        green=0.;
      }
    }
    // 230-2〜235-3付近。目地法線は会場X軸から16.26度。各列の目地補正と端部を個別に読む。
    float courseMix=0.;
${paving&&!film&&!forest?`    // 224-4、225-1。植込み前の小割と黒い敷材の北角。柵の辺を受枠脇の斜辺まで延ばす。
    float mirrorCorner=-1.;
    if(abs(P.x+23.)<6.&&abs(P.z-119.)<3.&&!mapped&&!measuredWest&&abs(P.y)<.01){
      float fence=dot(P.xz-vec2(-39.565776,140.81401),vec2(.849144,.528161));
      mirrorCorner=min(fence,dot(P.xz-vec2(-24.44564,116.5048),vec2(-.577798,.81618)));
    }
`:''}    // 228-1・4、227-1。図上20測点の折れ。水盤の西辺から斜面の裾まで。
    float futureEdge=-2.114-.02159*clamp(P.z-65.55,0.,3.6984)-.29055*max(0.,P.z-69.2484);
    // 229-4→0→1。通り庭の際を北西の水盤から入口前へ。
    // 227-4。折れの手前は左の細粒面と小割で同じ縁を使う。白い鎖の脚の所で折り返す。
    float bend227=smoothstep(81.52,83.42,P.z)*(1.-smoothstep(85.43,85.81,P.z));
    futureEdge-=.165*bend227;
    if(P.z<65.55)futureEdge=-1.532-.0195*(P.z-45.)+.39*max(41.79-P.z,.0)-.181275*clamp((P.z-57.22)/8.33,.0,1.);
${forest?'':`    if(!mapped&&!measuredWest&&(P.x> -96.||P.x> -115.&&P.z>142.&&P.z<170.)&&(P.x< -2.||(P.x<.14&&P.z<65.55))&&P.z<184.&&(P.z>124.||(P.z>73.35&&P.x> -58.6)||(P.x> -25.&&P.z>36.12)||(P.x> -12.&&P.z>28.)||(P.x> -56.5&&P.x< -5.2&&P.z>26.8))){
      vec2 coord=(road-vec2(-36.,130.))/vec2(.07524,.3);
      // 水辺の広場の西の端（893）。境は敷石の向きと平行。割付の表より西は、表の列を繰り返して目地の段違いを続ける。
      float plazaWest=min(road.x+63.95,165.+.275*(P.x+113.9)-P.z);
      bool plazaOut=coord.x< -247.;if(plazaOut)coord.x=mod(coord.x+247.,1300.)-247.;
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
      // 222-4、224-1・4、225-0～2、226-1。日時計の前と植穴の間へ同一列の目地をつなぐ。
      // 旧表の北端より先に各タイルの濃淡は未収録。列の端の明度を帯状に引き延ばさない。
      if(P.z<=124.)courseMix=0.;
      bool plazaEdge=P.x< -96.||(P.z>142.&&P.z<170.&&road.x< -48.2);
      if(plazaOut)courseMix=0.;
      if(plazaEdge){float k=clamp(.5*fwidth(plazaWest),.001,.09);courseMix=max(courseMix,smoothstep(-k,k,plazaWest));if(onGrid<.0)level=0.;}
      float rimNorth=0.,soilNorth=0.,slot=1.,dialFace=0.,paleGap=0.;
      if(P.z<132.&&P.x> -58.6){
        // 222-1・4。西側は平場の排水蓋手前と斜路の裾で緩く折れる。
        float west=56.755+.039*clamp(P.z-109.51,0.,4.);
        west+=.268*clamp(.296*(P.z-113.51),0.,1.)+.956*clamp(.164*(P.z-116.89),0.,1.);
        // 207～210。西列の外の黄土面と小割の境。06OC95981Cの横断に合わせる。
        float westExit=55.97+.026*clamp(P.z-76.,0.,22.);
        westExit=mix(westExit,56.3,smoothstep(101.5,105.6,P.z));
        west=mix(westExit,west,smoothstep(106.,109.51,P.z));
        // 225-4、226-1・4、227-1・4。北の折点からの距離と、東の斜面までの距離。
        vec2 off=P.xz-vec2(-7.952,84.776);
        float along=dot(off,vec2(-.52264961,.85254759));
        float outwards=dot(off,vec2(.85254759,.52264961));
        float east=1.081+.49*clamp(along-2.64,0.,1.);
        east+=1.33*clamp((along-3.64)/2.6,0.,1.)+.3*clamp((along-6.24)/2.55,0.,1.);
        east-=2.15*clamp((along-9.)/8.4,0.,1.);
        // クラゲ館の白い鎖の下。226-4→0→1の小割端。外側の明るい細粒部と植生を分ける。
        float strip=smoothstep(5.76,6.22,along)*(1.-smoothstep(17.17,17.88,along));
        float pavingBank=along<9.74?(along<7.55?2.91+.21729323*max(0.,along-6.22):3.199-.02694064*(along-7.55)):
          along<12.68?(along<10.82?3.14-.07037037*(along-9.74):3.064-.18387097*(along-10.82)):
          along<15.92?2.722-.36574074*(along-12.68):
          along<16.5?1.537-.3137931*(along-15.92):1.355-.13731343*min(.67,along-16.5);
        east=mix(east,pavingBank,strip);
        float shoulder=mix(futureEdge-P.x,east-outwards,smoothstep(85.30,85.38,P.z));
        if(strip>0.&&abs(shoulder)<.64){
          float width=along<8.66?(along<7.45?.197-.0124*(along-6.24):.182+.10083*(along-7.45)):
            along<10.83?(along<9.66?.304-.055*(along-8.66):.249-.171795*(along-9.66)):
            along<12.7?.048-.00909*(along-10.83):along<14.3?(along<13.5?.031+.08125*(along-12.7):.096-.04125*(along-13.5)):
            along<15.42?.063+.09821*(along-14.3):along<16.6?.173-.01864*(along-15.42):max(.061,.151-.15517*(along-16.6));
          paleGap=strip*smoothstep(-.039,.039,shoulder+width);
        }
        // 225-0の日時計を回る斜めの見切りから鏡の北端にかけて。斜面と広場を分ける。
        float returnEdge=.82666*(P.z-111.13-.68*(P.x+23.));
        float turnBack=min(returnEdge,-13.82-P.x);
        shoulder=max(shoulder,min(turnBack,121.15-P.z));
        shoulder=mix(shoulder,47.87-.622*P.z-P.x,smoothstep(120.45,121.,P.z));
        float aa=clamp(.47*max(fwidth(outwards),fwidth(P.x)),.001,.09);
        float edge=min(P.x+west,shoulder);
        float north=smoothstep(36.12,38.21,P.z)*(1.-smoothstep(129.,132.,P.z));
        // 229-2・3と228-0。広場は専用の楕円床、外の小割は楕円の外周まで連続。
        float westLimit=mix(-15.,-24.85,smoothstep(37.4,42.35,P.z));
        westLimit=mix(westLimit,-27.,smoothstep(85.,95.,P.z));
        float area=max(smoothstep(73.36,76.58,P.z),smoothstep(westLimit,westLimit+2.,P.x));
        // 既設の植樹面を保ち、空白の西側だけを延ばす。
        area*=1.-leafCover*(1.-smoothstep(96.,99.8,P.z))*(1.-smoothstep(westLimit,westLimit+2.,P.x));
        if(P.z<77.&&P.z>69.9){
          float below=P.z-71.39-.245*(P.x+53.);
          area=max(area,smoothstep(-aa,aa,below)*smoothstep(-55.68-aa,-55.68+aa,P.x));
        }
        float stones=area*north*smoothstep(-aa,aa,edge)*(1.-green);
        // 201～206。西の誘導列とEARTH MARTの軒下、側道の折れ。楕円の内側はinochi.jsの別材。
        if(P.z<81.2&&P.x< -5.2&&P.x> -56.5){
          float x=P.x,z=P.z;
          float mart=.85258*(x+37.692)+.5226*(z-35.604);
          float approach=z-35.604+.25933*(x+37.692);
          float bend=z-30.85-.49*(x+19.36);
          float northLimit=smoothstep(-6.53,-3.48,x< -19.36?approach:bend);
          float westSide=z<52.231?mart+.807:z<54.42?x+48.83+.72*(z-52.231):
            z<65.99?x+50.406+.302*(z-54.42):x+53.90+.078*clamp(z-65.99,0.,4.24);
          float k=clamp(.51*fwidth(westSide),.001,.092);
          float apron=smoothstep(-k,k,westSide)*northLimit;
          float trace=(1.-smoothstep(76.6,81.2,z))*(1.-smoothstep(-9.1,-5.2,x));
          stones=max(stones,apron*trace*(1.-max(green,leafCover)));
        }
        // 229-4。北西角で誘導列と一緒に折れる。北側の植込みと水際の外で小割を連続させる。
        if(P.x> -12.&&P.z<41.){
          float bend=P.z-30.85-.49*(P.x+19.36);
          float rim=P.z-33.45+.097*P.x;
          float span=min(P.x+12.,min(bend+5.91,rim+max(.0,-.41*P.x)));
          float end=1.-smoothstep(-1.66,.14,P.x);
          stones=max(stones,smoothstep(.0,1.23,span)*end*(1.-max(green,leafCover)));
        }
        // 距離21〜28mで黄帯の東1.0〜1.1mに暗い線。蓋本体は別担当。
        rimNorth=smoothstep(21.5,21.84,along)*(1.-smoothstep(27.28,28.,along))*(1.-smoothstep(.034-aa,.034+aa,abs(outwards-1.046)));
        // 芝や土の坂の下に露出する既存タイルの法線を切る。斜面自体と植え込みには入れない。

        float northShoulder=smoothstep(2.82,3.75,along)*(1.-smoothstep(29.9,30.56,along));
        float aroundDial=smoothstep(109.,110.42,P.z)*smoothstep(-23.14,-22.98,P.x)*(1.-smoothstep(-19.71,-19.13,P.x))*(1.-smoothstep(.38,1.89,-returnEdge));
        soilNorth=max(northShoulder,aroundDial)*(1.-smoothstep(.63,1.45,-shoulder))*(1.-smoothstep(-aa,aa,shoulder));
        // 227-3・4。白い鎖の足元から折れの外側に続く淡い礫。小割を覆わない。
        float bendBed=smoothstep(-.075,.06,along)*(1.-smoothstep(2.29,3.24,along))*(1.-smoothstep(.36,.65,-shoulder));
        paleGap=max(paleGap,bendBed);
        soilNorth=max(soilNorth,bendBed*(1.-smoothstep(-aa,aa,shoulder)));
        float returnSlit=smoothstep(-23.06,-22.89,P.x)*(1.-smoothstep(-20.2,-19.95,P.x));
        rimNorth=max(rimNorth,returnSlit*(1.-smoothstep(.034-aa,.034+aa,abs(returnEdge))));
        // 225-0・4。06OC95981Dの外縁。器の下も同じ舗装の角に合わせ、台座際の土から外縁の疎な芝までを連続させる。
        if(P.x> -23.7&&P.x< -18.13&&P.z>104.23&&P.z<113.66){
          float turnD=outwards-1.05-.04*clamp((25.7-along)*.36,0.,1.);
          float across=returnEdge+.053;
          float outer=min(turnD,-across);
          float zone=smoothstep(104.23,105.13,P.z)*(1.-smoothstep(-20.19,-18.13,P.x));
          float limit=clamp(.46*fwidth(outer),.001,.055);
          slot=outer;dialFace=zone;
          float margin=smoothstep(-limit,limit,outer);
          stones=mix(stones,1.-margin,zone);
          soilNorth=mix(soilNorth,margin,zone);
          float slit=1.-smoothstep(.041-limit,.041+limit,abs(outer));
          rimNorth=mix(rimNorth,slit,zone);
        }
        if(onGrid<.0)level=0.;
        courseMix=max(courseMix,stones);
      }
      // トイレ7のまわりの広場。採録の抜けた所も、同じ割付の敷石を植え床と土間の縁まで続ける（晴れの昼の動画2本と空中写真）。
      if(P.x> -90.&&P.x< -16.&&P.z>135.){
        float x=P.x,z=P.z;
        float in7=min(min(z-135.7+.463*(x+55.9),z-141.4+.243*(x+68.2)),min(z-135.7-.338*(x+55.9),z-140.9-.945*(x+40.5)));
        in7=min(in7,min(178.8-z-.845*(x+26.3),-26.3-.222*(z-178.8)-x));
        float fill7=smoothstep(.0,.12,in7)*smoothstep(-90.,-86.,x)*(1.-max(green,leafCover));
        if(level<.5)level=1.+floor(9.*fract(sin(dot(floor(coord),vec2(13.152,41.623)))*1379.176));
        courseMix=max(courseMix,fill7);
      }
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
      // 226-2・3、228-0、229-1～4。小割の目地が広く黒ずむ箇所と粒状舗装を分ける。
      float apronWest=smoothstep(41.2,44.3,P.z)*(1.-smoothstep(74.6,79.8,P.z))*smoothstep(-16.8,-12.65,P.x);
      float apronPark=smoothstep(85.4,88.72,P.z)*(1.-smoothstep(98.5,101.6,P.z))*smoothstep(-22.6,-19.4,P.x)*(1.-smoothstep(-14.26,-11.93,P.x));
      // 226-4・1。鎖沿いの帯の両脇で実測した小割に、大判用のひび割れを重ねない。
      vec2 delta226=P.xz-vec2(-7.952,84.776);
      float s226=dot(delta226,vec2(-.52264961,.85254759));
      float d226=dot(delta226,vec2(.85254759,.52264961));
      float paving226=smoothstep(2.55,3.93,s226)*(1.-smoothstep(18.5,20.62,s226))*(1.-smoothstep(2.18,3.23,abs(d226)));
      seam*=1.-.53*apronWest-max(.31*apronPark,.335*paving226);
      float detail=1.-smoothstep(.011,.064,aa.x);
      float tone=1.+(level-5.)*.039*step(.5,level)*detail;
      // 211-2～216-1で端部まで明暗差のある小割。採録した濃淡は後段で優先。
      float parkEast=smoothstep(-22.65,-19.4,P.x)*(1.-smoothstep(-9.5,-5.45,P.x));
      parkEast*=smoothstep(40.8,46.5,P.z)*(1.-smoothstep(88.4,94.0,P.z));
      // 1行に192枚×256段。各色成分に12枚ずつ、暗・中・明を実写の周囲差によって指定。
      // 225-1・4、228-1。採録対象を除いて姿勢を推定し、実写と測点で明暗の向きが同じ106枚。
      if(P.z>42.&&P.z<114.3&&P.x> -24.&&P.x< -1.&&detail>.0){
        int sx=j-512,sy=int(floor(coord.y))+304;
        if(sx>=0&&sx<192&&sy>=0&&sy<256){
          vec4 marks=texelFetch(lightList,ivec2(sy*4+sx/48,textureSize(lightList,0).y-1),0);
          int code=(int(marks[(sx/12)&3])>>((sx%12)*2))&3;
          tone+=float(code==3?-1:code)*.053*detail;
          if(code!=0)parkEast=0.;
        }
      }
      float grit=mix(texture2D(grain,road*1.14).r,meanWear.r,wearFade);

      // 外側の小割にも目地に合わせて濃淡。各片の明度は未収録のため分布のみ。
      float parkWalk=(1.-smoothstep(76.6,81.2,P.z))*(1.-smoothstep(-19.5,-14.7,P.x));
      float southWalk=smoothstep(73.36,76.58,P.z)*(1.-smoothstep(95.4,100.8,P.z))*(1.-smoothstep(-26.4,-22.65,P.x));
      parkWalk=max(parkWalk,southWalk);
      // 201-2/3/4。個々の小割の差だけを残す。
      float mapNorth=smoothstep(-22.75,-17.7,P.x)*(1.-smoothstep(-10.2,-6.1,P.x))*(1.-smoothstep(39.25,42.1,P.z));
      if(plazaEdge)parkWalk=1.;
      if(parkWalk+mapNorth+parkEast>.0){
        float nTile=noise2(floor(coord)*.873);
        tone+=detail*.171*max(parkWalk,max(mapNorth,parkEast))*nTile;
      }
      // 231・232を含め同じ割付の目地と点群で採った明暗のみ使用。
      vec3 finish=walkBlock*tone*(.784+.146*sampleGrit.r+.322*grit);
      // 229-1・4。小割の平均色を目地・凹凸から分け、上空で目地が細くなっても地色を残す。
      float westPool=smoothstep(-23.,-12.4,P.x)*smoothstep(31.,35.,P.z)*(1.-smoothstep(68.,77.,P.z));
      finish*=mix(vec3(1.),vec3(1.045,1.023,1.044),westPool);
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
                    s< -2.2?vec2(-2.88,-2.63):s<-.56?vec2(-1.83,-.845):
                    // 1985の脇。236-0、237-3とも長さ384mm。敷石と中央の暗線の接触だけを復元。
                    s<.38?vec2(-.2785,.1055):s<2.1?vec2(.649,1.61):s<4.?vec2(2.59,3.57):vec2(4.64,5.);
        float w=clamp(aa.x+.007208*aa.y,.0008,.12);
        float dark=(1.-smoothstep(max(.0,.019-w),.019+w,abs(d)))*min(1.,.019/w);
        float cap=1.-smoothstep(-aa.y,aa.y,max(limits.x-s,s-limits.y));
        finish*=1.-.525*cap*dark;
      }
      vec2 bevel=sign(gap)*seam*(1.-seam)*.66*detail*courseMix;
${paving&&!film&&!forest?`      bevel*=1.-smoothstep(-aa.x,aa.x,mirrorCorner);
`:''}      n=normalize(n-vec3(.96*bevel.x-.28*bevel.y,0.,.28*bevel.x+.96*bevel.y));
      base=mix(base,finish*(1.-.49*max(seam.x,seam.y)),courseMix);
      float turn=(1.-smoothstep(73.4,78.85,P.z))*courseMix;
      float row227=smoothstep(-3.43,-1.89,s226)*(1.-smoothstep(1.49,2.81,s226));
      row227*=smoothstep(.13,.39,d226)*courseMix;
      float northPath=plazaEdge?0.:parkWalk*courseMix;
      futureSmooth=max(max(turn,northPath),max(apronPark,max(paving226,row227))*courseMix);
      vec3 soil=vec3(.429,.342,.292)*(.72+.34*grit+.23*sampleGrit.g);
      if(paleGap>0.){
        float scale=1.-smoothstep(.003,.026,max(aa.x,aa.y));
        // 227-4の淡い礫。noise2は中心がすでに0で、近づいても平均輝度が落ちないようにする。
        float grain227=noise2(road*85.);
        float fleck=(s226<3.5?.58*grain227:grain227-.5)*scale;
        vec3 gravel=vec3(.592,.562,.559)*(.777+.224*grit+.235*sampleGrit.g+.93*fleck);
        soil=mix(soil,gravel,paleGap);
      }
      base=mix(base,soil,soilNorth);
      courseMix=max(courseMix,soilNorth);
      vec3 rimStone=vec3(.192,.194,.215)*(.85+.32*grit);
      if(dialFace>0.){
        float fine=clamp(.45*fwidth(slot),.0006,.044);
        float groove=abs(fract(slot/.022+.5)-.5)*.022;
        float web=mix(.24,1.-smoothstep(.0028-fine,.0028+fine,groove),1.-smoothstep(.004,.011,fine));
        rimStone=mix(vec3(.121,.129,.139),vec3(.548,.558,.569),web);
        // 土と草が連続し、角では土が広い。下地のタイル目地を切る。
        float grassEdge=1.-smoothstep(108.16,109.14,P.z+.31*(P.x+21.)+.13*(sampleGrit.g-.5));
        vec3 earth=vec3(.433,.412,.438)*(.664+.26*sampleGrit.r+.42*grit+.182*noise2(P.xz*128.));
        vec3 sod=vec3(.164,.232,.077)*(.63+.75*grit+.32*sampleGrit.g);
        vec2 localDial=P.xz-vec2(-21.232,110.809);
        float band=length(localDial);
        if(band<1.44){
          float strand=.084*(grit-.5)+.071*(sampleGrit.r-.5);
          float area=1.-smoothstep(.98,1.42,band);
          float skirt=1.-smoothstep(.401,.481,band+strand);
          float west=1.-smoothstep(-1.22,-.897,localDial.x-.29*abs(localDial.y)+strand);
          grassEdge=mix(grassEdge,max(skirt,west),area);
          earth=mix(earth,vec3(.313,.273,.224)*(.71+.405*grit+.262*sampleGrit.g+.18*noise2(P.xz*94.)),area);
          earth*=.84+.16*smoothstep(.34,.948,band);
        }
        base=mix(base,mix(earth,sod,grassEdge),soilNorth*dialFace);
        futureSmooth=max(futureSmooth,max(soilNorth,rimNorth));
      }
      base=mix(base,rimStone,rimNorth);
      base=mix(base,vec3(.408,.349,.318)*(.47+.73*grit+.41*sampleGrit.r),court);
      courseMix+=court;
    }
    if(!mapped&&!measuredWest&&P.y<.075&&P.x> -2.16&&P.x<4.7&&P.z>39.21&&P.z<61.08){
      // 西口の黒い小割。縦に半枚ずつずらし、際に既存の排水溝を通す。
      float x=P.x,z=P.z;
      float b=x-futureEdge,w=clamp(.46*fwidth(b),.001,.062);
      float lip=smoothstep(-w,w,b)*(1.-smoothstep(4.45,4.7,x));
      // 229-4・0、229-1の水端まで同じ目地のまま続ける。
      float ramp=min(z-44.583-.231*x,56.474-.12*x-z);
      float strip=max(ramp,1.276-b);
      lip*=smoothstep(-w,w,strip)*smoothstep(39.21,39.54,z);
      vec2 local=mat2(.9998,-.0195,.0195,.9998)*(P.xz-vec2(-1.593,50.20))/.157;
      local.y+=.5*mod(floor(local.x),2.);
      vec2 gap=abs(fract(local+.5)-.5)*.157;
      vec2 aa=clamp(.079*fwidth(local),vec2(.0006),vec2(.087));
      vec2 joint=(1.-smoothstep(max(vec2(.0),.0019-aa),.0019+aa,gap))*min(vec2(1.),.0019/aa);
      float tone=dot(fract(floor(local)*vec2(.371,.911)),vec2(.084,.147));
      vec3 dark=vec3(.159,.179,.228)*(.731+tone+.39*sampleGrit.r);
      dark+=vec3(.169,.177,.165)*max(joint.x,joint.y);
      vec3 bank=vec3(.286,.288,.299)*(.78+.39*sampleGrit.r);
      vec3 stone=mix(bank,dark,smoothstep(-w,w,ramp));
      float drain=1.-smoothstep(.041-w,.041+w,b);
      stone=mix(stone,vec3(.083,.083,.092),drain);
      base=mix(base,stone,lip);
      futureSmooth=max(futureSmooth,lip);
      courseMix=max(courseMix,lip);
    }
    if(!mapped&&!measuredWest&&P.y<.075&&P.x> -7.14&&P.x<15.824&&P.z>61.08&&P.z<88.8){
      // 228-1・2の水際の外。斜めの水盤の辺と、左折後の東の辺で仕上げを止める。
      float x=P.x,z=P.z;
      // 水盤西南角では斜めの辺から東側へ折れる。南は226-4・227-4に続く斜面の裾。
      float pool=max(.686*(z-65.7-1.06*(x+2.114)),.971*(z-69.47-.244*x));
      float border=x-futureEdge;
      float side=min(border,pool);
      float aa=clamp(.47*fwidth(side),.001,.08);
      float outer=smoothstep(-aa,aa,side)*(1.-max(green,leafCover));
      outer*=1.-smoothstep(15.59,15.824,x); // 6-1/2。次の路面が十分に立ち上がるまで下地の目地を隠す。
      float bank=85.63+.289*(x+6.);
      outer*=1.-smoothstep(bank-.08,bank+.08,z);
      outer*=1.-smoothstep(80.54,81.59,z)*smoothstep(2.82,4.16,x);
      float pebbles=clamp(noise2(road*158.)+.37*noise2(road*284.),-.61,.75);
      vec3 finish=walkFine*(1.+.215*gritDelta.r+.376*pebbles*(1.-smoothstep(.007,.036,length(fwidth(road)))));
      // 228-1・2で見える水際の細い暗灰色。水盤本体は変更しない。
      // 228-1・2。新しい水面の外周まで灰色の縁石。水面の下まで余白をとり、裸のタイルを残さない。
      float rim=min(border,max(1.51+pool,1.35-border));
      float curb=smoothstep(-aa,aa,rim)*(1.-smoothstep(-aa,aa,pool))*(1.-smoothstep(12.78,15.824,x));
      base=mix(base,vec3(.290,.284,.289)*(.78+.39*sampleGrit.r+.132*pebbles),curb);
      float nearBend=bend227*(1.-smoothstep(.23,.93,border));
      finish+=nearBend*vec3(.075*pebbles);
      // 228-1・2の細粒舗装。小割から先の青い反射を少し抑え、隣の区画と同じ境界で渡す。
      float bankTone=(1.-smoothstep(80.1,84.5,z))*smoothstep(-5.1,-2.6,x);
      finish*=mix(vec3(1.),vec3(1.019),bankTone);
      base=mix(base,finish,outer);
      // 228-2。渡りは水盤に向かう斜めの縁で止まり、開口の前で暗くなる。
      vec2 fromPool=P.xz-vec2(8.65,70.65);
      float u=dot(fromPool,vec2(.97236,.23349)),v=dot(fromPool,vec2(.23349,-.97236));
      float end=min(v+.86,5.71-v);
      float stepEdge=min(u+.075-.21922*v,3.551+.12924*v-u);
      float entry=smoothstep(-aa,aa,min(end,stepEdge));
      vec3 walkStone=walkFine*(1.+.37*gritDelta.r+.11*pebbles);
      base=mix(base,walkStone*(1.-.41*smoothstep(2.14,2.59,v)),entry);
      futureSmooth=max(futureSmooth,max(entry,max(curb,outer)));
      footpath=max(footpath,outer);
      courseMix=max(courseMix,futureSmooth);
    }`}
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
${paving?`      vec2 q=road/vec2(.07524,.3);
      q.y+=mod(floor(q.x),4.)*.25;
      // 368-0〜4・362-1/2。給水器から森へ続く敷材。小口は同じ列の目地で止める。
      if(x>18.&&P.z> -166.5&&P.z< -153.){
        vec2 center=road+(.5-fract(q))*vec2(.07524,.3);
        vec2 cell=mat2(.96,.28,-.28,.96)*center;
        float z=cell.y;
        float dz=clamp(z+161.12,-2.6,2.6);
        float west=28.92-.295*dz*dz;
        float side=max(32.25-.88*(z+159.85),32.26+1.65*(z+158.85));
        float strip=min(min(cell.x-west,side-cell.x),min(z+166.25,-157.-z));
        float bank=-154.18-.23*max(.0,cell.x-30.);
        float crossPath=min(bank-z,z+158.82-.26*max(.0,cell.x-32.));
        float wing=min(z+166.23,min(-161.66-z-.28*(cell.x-34.15),cell.x-31.69));
        float turn=max(strip,max(crossPath,wing));
        float extent=smoothstep(.0,2.85,min(x-18.,37.95-x));
        float contact=step(-163.64,z)*step(z,-158.05)*smoothstep(.0,1.23,min(x-24.8,36.8-x));
        float joint=mix(smoothstep(-.31,.36,turn),step(.0,turn),contact);
        insideWalk=max(insideWalk,joint*extent);
        float width=mix(.248,.149,smoothstep(29.1,31.8,x));
        float gravel=contact*(1.-smoothstep(width-.071,width+.103,-turn))*(1.-insideWalk);
        float fleck=texture2D(grain,road*3.78).r;
        vec3 chip=vec3(.478,.457,.481)*(.343+fleck*1.12+sampleGrit.b*.25);
        base=mix(base,chip,gravel*(1.-max(green,footpath)));
      }
      courseMix=insideWalk*(1.-max(max(leafCover,green),footpath));`:`      courseMix=insideWalk*(1.-max(max(leafCover,green),footpath));
      vec2 q=road/vec2(.07524,.3);
      q.y+=mod(floor(q.x),4.)*.25;`}
      vec2 gap=(fract(q+.5)-.5)*vec2(.07524,.3);
      vec2 aa=max(vec2(.0001),.54*fwidth(road));
      vec2 seam=(1.-smoothstep(max(vec2(0.),.0012-aa),.0021+aa,abs(gap)))*min(vec2(1.),.0022/aa);
      float detail=1.-smoothstep(.012,.061,aa.x);
      float tone=1.+(woodSeed(floor(q))-.5)*.213*detail;
      float grit=texture2D(grain,road*1.14).r;
      vec3 cool=walkBlock;
      vec3 block=cool*tone*(.784+.146*sampleGrit.r+.322*grit);
      vec2 bevel=sign(gap)*seam*(1.-seam)*.58*detail*courseMix;
      n=normalize(n-vec3(.96*bevel.x-.28*bevel.y,0.,.28*bevel.x+.96*bevel.y));
      base=mix(base,block*(1.-.49*max(seam.x,seam.y)),courseMix);
    }
    float darkApron=0.;
${paving&&!film&&!forest?`    if(abs(P.x+15.)<29.&&abs(P.z-147.5)<31.5){
      float edge=max(mirrorSite(P.xz),mirrorCorner);`:`    if(abs(P.x+15.)<29.&&abs(P.z-149.)<30.){
      float edge=mirrorSite(P.xz);`}
      float aa=clamp(fwidth(edge),.001,.14);
      darkApron=smoothstep(-aa,aa,edge);
      float rim=1.-smoothstep(.025,.034+aa,abs(edge+.06));
      vec3 noise=texture2D(grain,road*.847).rgb;
      vec3 fines=texture2D(grain,road*1.923).rgb;
      vec3 basalt=vec3(.178,.181,.192)*(.53+noise.r*.71+fines.b*.33);
      // 柵越しの黒い粒状舗装で見える明るい砕石。目地のない区間のみ。
      float gritFace=${paving&&!film&&!forest?'':'smoothstep(120.93,121.05,P.z)*'}(1.-smoothstep(126.7,137.53,P.z))*smoothstep(-37.1,-34.6,P.x)*(1.-smoothstep(-26.43,-18.74,P.x));
      float pixelSize=length(fwidth(P.xz));
      float pebbles=noise2(P.xz*151.)+.48*noise2(P.xz*281.);
      float tiny=gritFace*(1.-smoothstep(.006,.026,pixelSize));
      basalt*=mix(vec3(1.),vec3(2.008,1.968,2.049),gritFace)*(1.+tiny*.79*pebbles);
      futureSmooth=max(futureSmooth,darkApron*gritFace);
      float stones=smoothstep(.61,.835,noise.r)*smoothstep(.51,.65,fines.r);
      basalt+=.117*stones;
      float whiteLine=(1.-smoothstep(.067,.098+aa,abs(dot(P.xz-vec2(-23.91,155.65),vec2(.93,.367)))))*smoothstep(151.65,152.11,P.z);
      basalt=mix(basalt,vec3(.62,.63,.586)*(.499+noise.g),whiteLine);
      courseMix*=1.-darkApron;
      base=mix(base,basalt,darkApron);
      // 224-0・1・4。外柵の脚の下は幅約19cmの格子。入口の反対側へは回さない。
      vec2 org=P.xz-vec2(-39.565776,140.81401);
      float run=dot(org,vec2(.528161,-.849144));
      float width=dot(org,vec2(.849144,.528161))+.105;
      float sw=clamp(fwidth(run),.0002,.11),dw=clamp(fwidth(width)*.5,.0005,.093);
      float front=smoothstep(1.62,1.96,run)*(1.-smoothstep(23.21,23.32,run));
      float channel=front*(1.-smoothstep(.096-dw,.096+dw,abs(width)));
      base*=1.-rim*.41*(1.-channel);
      if(channel>0.){
        float grid=abs(fract((run-1.96)/.01345+.5)-.5)*.01345;
        float bars=mix(.393,1.-smoothstep(.00264-sw*.45,.00264+sw*.45,grid),1.-smoothstep(.0035,.012,sw));
        float carrier=abs(fract(width/.051+.5)-.5)*.051;
        float rail=1.-smoothstep(.002-dw,.002+dw,carrier);
        float frame=smoothstep(.0705-dw,.0705+dw,abs(width));
        float pattern=max(frame,max(rail,bars));
        vec3 hole=vec3(.288,.296,.307);
        vec3 silver=vec3(.848,.866,.912)*(.89+.247*fines.r);
        base=mix(base,mix(hole,silver,pattern),channel);
        courseMix=max(courseMix,channel);
        futureSmooth=max(futureSmooth,channel);
      }
    }
    // 調和の広場・トイレ1の前。30-0〜4と31-1の粒状面、06OC95992Aの通路の抜けに沿う。
${forest?'':`    if(!mapped&&!measuredWest&&P.y<.08&&P.x>102.&&P.x<181.&&P.z>90.&&P.z<202.){
      float north=max(101.7+.72*(P.x-116.),129.+1.18*(P.x-152.));
      float south=min(201.,196.-.25*(P.x-128.));
      float opening=max(P.x-127.8,max(129.4+.93*(P.x-116.)-P.z,P.z-167.6+(P.x-128.)));
      float side=min(P.x-102.,181.-P.x);
      float gap=min(min(P.z-north,south-P.z),opening);
      // 調査範囲は近接したときの粒の解像度にだけ使う。
      chowa=smoothstep(-.3,2.1,gap)*smoothstep(.0,9.,side)*(1.-green);
      float pixel=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
      float grit=noise2(P.xz*129.3)+.52*noise2(P.xz*269.7);
      float grainAmount=1.-smoothstep(.006,.027,pixel);
      vec3 mineral=walkFine*(1.+.082*gritDelta.b+.39*grit*grainAmount);
      base=mix(base,mineral,chowa);
    }
    // 35-0〜4、45-2/3。みずべの舗装は調和の広場から連続。06OC95983E・06OC95993A、スタジオ前の切替で止める。
    if(!mapped&&!measuredWest&&P.y<.08&&P.x>89.&&P.x<141.&&P.z>176.&&P.z<218.){
      float edge=min(min(P.x-89.,141.-P.x),min(P.z-176.,218.-P.z));
      float north=P.z-194.28+.259*(P.x-96.);
      float arc=length(P.xz-vec2(109.11,218.41))-10.27;
      float stepWest=209.08-.675*(P.x-107.11);
      float stepEast=max(207.96+.94*(P.x-115.77),208.25-.069*(P.x-111.));
      float studio=mix(max(stepWest,209.08+.226*(P.x-107.11)),stepEast,smoothstep(108.17,111.38,P.x));
      float outside=mix(studio-P.z,arc,smoothstep(7.,10.,abs(P.x-109.11)));
      float apron=smoothstep(.0,6.1,edge)*smoothstep(-2.75,.24,north)*smoothstep(-.08,.24,outside)*(1.-green);
      float pix=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
      float grit=noise2(P.xz*129.3)+.52*noise2(P.xz*269.7);
      vec3 stoneInk=walkFine*(1.+.082*gritDelta.b+.536*grit*(1.-smoothstep(.006,.027,pix)));
      // 帯南側の黒線は35-4と35-0の実測5本だけ。溝の構造・深さは未同定。
      vec2 line=mat2(-.963,-.270,.270,-.963)*(P.xz-vec2(112.961,200.283));
      float u=line.x;
      float mid=u<1.44?.494:(u<3.33?2.423:(u<5.27?4.352:(u<7.07?6.216:8.015)));
      float halfSpan=u<3.33?.491:(u<5.27?.459:(u<7.07?.447:.412));
      float aa=clamp(.5*fwidth(line.y),.001,.12);
      float ink=(1.-smoothstep(max(.0,.0107-aa),.0107+aa,abs(line.y)))*min(1.,.0107/aa);
      ink*=1.-smoothstep(halfSpan-.003,halfSpan+.006+min(.02,aa),abs(u-mid));
      base=mix(base,stoneInk*(1.-.82*ink),apron);
      chowa=max(chowa,apron);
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
      vec3 ash=walkFine*(1.+.136*gritDelta.r+.239*grit*(1.-smoothstep(.008,.029,pix)));
      base=mix(base,ash,kaze);
    }`}
    float roadEntry=0.;
    if(P.x>423.&&P.z<31.)base=wavePaving(P,base,true,roadEntry);
    // 西のD列手前。乗降場の床が始まる線まで、広場の斜辺を切らない。
    if(P.z< -128.&&(P.x< -421.||P.x< -404.&&P.z> -321.&&P.z< -282.&&gateUV(P.xz,false).y<=121.64))base=wavePaving(P,base,false,roadEntry);
    float gateSlot=0.,gateRows=0.;
${paving&&!film&&!forest?plazaPaving+nomoPaving:'    float plazaStone=0.,plazaShade=1.;'}
    // 東案内所。113-0〜3・123-0〜4の円周側は細粒。門側は106-2/4の短冊。
    // X298 でテラスを切らず、奥の曲線と斜めの通路に届く範囲も判定する。
${forest?'':`    if(!mapped&&abs(P.y)<.08&&P.x<624.&&P.z> -245.&&P.z< -46.&&
       (P.x>298.||P.x>285.8&&P.z> -194.&&P.z< -168.)){
      vec2 q=mat2(.96,-.28,.28,.96)*(P.xz-vec2(500.,-85.6));
      float x=q.x,y=q.y;
      float arc=x< -26.99?-1.89-.498*(x+26.99):
         x< -24.61?-3.36-.618*(x+24.61):
         x< -22.18?-4.67-.539*(x+22.18):
         x< -19.67?-8.49-1.522*(x+19.67):
         x< -18.46?-12.785-3.55*(x+18.46):
         x<19.24?mix(-12.785,-10.84,(x+18.46)/37.70):-10.84+.527*(x-19.24);
      float nearEdge=clamp(.72*fwidth(y-arc),.002,.15);
      float rock=smoothstep(-nearEdge,nearEdge,y-arc);
      float extent=min(min(x+44.8,46.4-x),min(y+36.8,30.2-y));
      float south=30.2-.005*x*x;
      vec2 gate=gateUV(P.xz,true)*vec2(1.,-1.);
      float entry=min(min(gate.x-14.,59.4-gate.x),min(gate.y-17.,62.-gate.y));
      rock*=1.-smoothstep(26.,32.,x);
      float apron=max(smoothstep(.0,3.4,entry),smoothstep(.0,4.8,extent)*smoothstep(.0,3.12,south-y))*(1.-green);
      // 東口106〜109。黒線の前後に75×300の同じ列が通る。既存の案内所に座標系をそろえる。
      float edgeDist=gate.y-(38.706+.001*gate.x);
      // 108-3/4。上屋端の細粒面から案内所の既存列まで同じ格子を通す。
      // 108-4・109-4。−56.14の誘導の先も−68まで暗線を測定。東通路側は既存割付に接続。
      float back=max(-32.-y,51.-gate.y);
      float observed=min(min(gate.x+68.,51.-gate.x),min(gate.y-14.51,back));
      float rowAA=clamp(.52*fwidth(observed),.0005,.15);
      float field=smoothstep(-rowAA,rowAA,observed)*(1.-green);
      apron=max(apron,field);
      gateRows=apron*(1.-rock)*step(.0,51.-gate.x);
      float pix=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
      float grit=noise2(P.xz*143.)*(1.-smoothstep(.006,.03,pix));
      vec3 grainMat=walkFine*(1.+.105*gritDelta.b+.26*grit);
      // 118-2・120-1/2/3。北の短冊は案内所の小割と同じ向き。植込みから離れる2か所で折れる。
      float branch=0.;
      float gritEdge=0.;
      float stonePitch=sqrt(max(.000001,length(dFdx(P.xz))*length(dFdy(P.xz))));
      if(x< -22.18&&P.z> -124.&&P.z< -55.){
        float eastX=P.x,eastZ=P.z;
        float leftWall=eastX-(455.33+.092*(eastZ+80.));
        float start=x< -36.18?3.156-.94*(x+36.18):
            x< -34.26?1.471-.8776*(x+34.26):
            x< -30.82?.415-.307*(x+30.82):
            x< -26.68?-1.792-.533*(x+26.68):
            x< -24.046?-3.503-.6496*(x+24.046):-4.67-.6254*(x+22.18);
        float north=min(y-start,leftWall);
        float terminus=-71.27+.436*(eastX-465.33)-eastZ;
        float contact=min(north,terminus);
        float taperAA=clamp(.52*fwidth(contact),.0008,.14);
        float isFine=smoothstep(-taperAA,taperAA,contact);
        // 北端から118の折れの外まで、既存の同じ75.3mmの列を延ばす。
        float scope=min(min(y+32.,26.4-y),min(eastX-448.2,-22.18-x));
        float aEdge=clamp(.52*fwidth(scope),.0008,.14);
        branch=smoothstep(-aEdge,aEdge,scope);
        rock=mix(rock,isFine,branch);
        apron=max(apron,branch*(1.-green));
        vec3 pathBase=walkFine*(1.+.098*gritDelta.g+.417*grit);
        // 118-2・120-3。日陰は既存の照明に任せ、灰色の通路と小割は同じ光源で比較。
        grainMat=mix(grainMat,pathBase,branch);
        // 119-4・119-0。縦型脇の白い小石の外周は双方から読める折れを優先。
        if(eastX>455.&&eastX<474.&&eastZ> -88.&&eastZ< -72.){
          float distEast=100.;
          if(eastX>467.&&eastZ< -74.67&&eastZ> -79.56){
            float face=eastZ< -78.59?467.99-1.777*(eastZ+78.59):
               eastZ< -77.20?467.45-.38849*(eastZ+77.20):
               eastZ< -76.22?467.945+.5051*(eastZ+76.22):
               eastZ< -75.45?467.74-.26623*(eastZ+75.45):467.74+.856*(eastZ+75.45);
            float top=eastX<469.11?-79.22:-79.22+.127*(eastX-469.11);
            top=max(top,-78.81+.789*(eastX-471.89));
            distEast=max(face-eastX,top-eastZ);
            distEast=max(distEast,max(eastX-472.83,eastZ+74.84));
          }
          // 西北の角。119-1/2の2方向。腰掛下で白い粒が途切れる区間は延長しない。
          if(eastX>455.29&&eastX<460.02&&eastZ< -79.87){
            float end=eastX<457.80?-80.23+.198*(eastX-457.80):
              eastX<459.4?-80.23-.18*(eastX-457.8):-80.518-.765*(eastX-459.4);
            distEast=max(eastZ-end,max(455.32-eastX,eastX-459.92));
          }
          // 西南の外縁。119-1・118-2。手前の脚は別形状。
          if(eastX>455.24&&eastX<462.68&&eastZ> -78.45){
            float tip=eastX<460.29?-78.15-.24*(eastX-460.29):
                eastX<461.72?-78.15+1.049*(eastX-460.29):-76.65+.347*(eastX-461.72);
            distEast=max(tip-eastZ,max(455.53-eastX,eastX-462.61));
          }
          float sandAA=clamp(.50*fwidth(distEast),.0009,.068);
          // 石の外周だけを指定。内側は現行の土の立ち上がりで隠す。地表は1面のまま。
          float jitter=.017*(woodSeed(floor(P.xz*37.))-.5)*(1.-smoothstep(.006,.028,pix));
          gritEdge=smoothstep(-sandAA,sandAA,jitter-distEast)*(1.-smoothstep(.82-sandAA,.82+sandAA,-distEast))*isFine;
          if(gritEdge>0.){
            // 砕石の間に残る暗い隙間。粒の粗さは画素幅で抑える。
            vec2 pebble=(P.xz-vec2(468.,-79.))*mat2(.828,.561,-.561,.828)/vec2(.031,.028);
            float closest=9.,nextOne=9.,seed=.5,relief=0.;
            float fineStone=1.-smoothstep(.006,.031,stonePitch);
            if(fineStone>0.){
              for(int j=0;j<2;j++)for(int k=0;k<2;k++){
                vec2 delta=vec2(float(j),float(k));
                vec2 key=floor(pebble)+delta;
                vec2 jittered=fract(pebble)-delta-.638*(vec2(woodSeed(key),woodSeed(key+17.))-.5);
                float dd=dot(jittered,jittered);
                if(dd<closest){
                  nextOne=closest;closest=dd;seed=woodSeed(key+29.);
                  relief=.19*jittered.x-.13*jittered.y;
                }else nextOne=min(nextOne,dd);
              }
            }
            float crack=1.-smoothstep(.016,.164,nextOne-closest);
            float shade=1.+fineStone*(.737*(seed-.5)+relief+.062-.49*crack);
            grainMat=mix(grainMat,vec3(.416,.423,.518)*shade*(.89+.236*sampleGrit.r),gritEdge);
          }
        }
      }
      // 113-0・113-2、123-2・123-4で見通せる断続線のみ。絵を横切らせない。
      float along=x<0.?y+6.94:y>0.?y-1.51:y+4.895;
      float side=x<0.?x+19.92+.009*y:x-19.21+.039*y;
      float lit=x<0.?max(min(y+14.04,-6.48-y),min(y+1.152,-.113-y)):-1.;
      float dash=x<0.&&y> -2.?.0:abs(mod(along+1.06,2.12)-1.06);
      float aa=clamp(.5*fwidth(side),.001,.14);
      float ink=(1.-smoothstep(max(.0,.017-aa),.017+aa,abs(side)))*min(1.,.017/aa);
      ink*=smoothstep(-.023,.023,min(lit,.511-dash));
      // 144-2〜4、117-0〜4、116-3/4、118-1。案内所の同じ列を像の前まで通す。
      // 従来の像の範囲と誘導線40・75・76の内側。線の外の材料境は未特定。
      float monument=min(min(P.x-389.,433.-P.x),min(P.z+134.,-79.-P.z));
      float north=P.z+117.788+.037875*(P.x-348.31);
      float linkSouth=min(-74.731-.158904*(P.x-383.176),-81.95-.173973*(P.x-428.606))-P.z;
      float between=min(min(P.x-409.8,449.-P.x),min(north,linkSouth));
      float edgeAA=clamp(.5*fwidth(between),.0006,.07);
      float link=max(smoothstep(.0,4.14,monument),smoothstep(-edgeAA,edgeAA,between))*(1.-green);
      // 東044・045、162・163。反射色の主周期74〜76mm、法線16〜17°。東口と割付を共用する。
      // 原点をスギ外壁端に戻し、灰色の待機列の2辺と地模様の切替を1本の線で接続。
      float cedarLane=0.,cedarSlot=0.;
      vec2 cedarPixel=fwidth(P.xz);
      if(P.x>372.&&P.x<454.&&P.z> -92.&&P.z< -48.){
        vec2 uz=mat2(-.989506,-.144492,.144492,-.989506)*(P.xz-vec2(434.418,-59.655));
        float feather=clamp(max(cedarPixel.x,cedarPixel.y)*.43,.001,.124);
        float openSide=max(uz.y-9.985,-4.-uz.x);
        float bounds=min(min(uz.x+18.,57.88-uz.x),min(uz.y+2.97,26.-uz.y));
        cedarLane=smoothstep(-feather,feather,openSide)*smoothstep(.0,2.52,bounds);
        cedarLane*=1.-smoothstep(.015,.18,max(leafCover,green));
        // 138-4。測量の暗線は約2mごとに途切れる。位置と切れ目を元に、画素幅で面積を平均。
        float gap=abs(uz.y-18.012+.01618*uz.x);
        float alongSlot=abs(mod(uz.x+.78,2.)-1.);
        cedarSlot=cedarLane*(1.-smoothstep(.469-feather,.469+feather,alongSlot));
        cedarSlot*=(1.-smoothstep(.021-feather,.021+feather,gap))*min(1.,.021/feather);
        link=max(link,cedarLane);
      }
      // 145-1〜148-4。東口の長目地を同じ原点で通す。146-3/4のベンチ脇は細粒へ切り替える。
      vec2 hallDelta=P.xz-vec2(433.9426,-141.5494);
      vec2 hall=mat2(.95843,.28534,.28534,-.95843)*hallDelta;
      // 687〜682。敷石の縁は側溝の外側およそ2.5m、半径340.6。
      float rim=length(P.xz)-340.6;
      float eX=P.x;
      float eZ=P.z;
      float borderZ=eX<368.87?-139.29+.1291*(eX-368.87):-139.29-.0704*(eX-368.87);
      float seam=eX<354.?min(-134.39,-141.21-.436*(eX-354.)):
        eX<380.65?borderZ:eX<388.?-140.12+1.27*(eX-380.65):-130.79+.146*(eX-388.);
      float galleryEdge=eX<367.?-168.32+.184*(eX-358.):eX<384.?-165.22+.478*(eX-367.):
        eX<405.?-157.1+.025*(eX-384.):-156.575+.206*(eX-405.);
      float apronWest=min(min(rim,eZ-galleryEdge),min(442.-eX,seam-eZ));
      // 147・148の植え込みと丁字を経て、既存の像と東案内に接続。
      float apronEast=min(min(eX-387.99,468.28-.301*(eZ+142.)-eX),
                          min(eZ+152.78-.123*(eX-431.),-119.65-.037875*(eX-398.)-eZ));
      // 158-0/3、159-1/3。列柵側は誘導の芯から約86cmで小割が終わる。
      float canteen=min(min(hall.y-28.65,55.93-hall.y),min(hall.x+6.52,.86-hall.x));
      float lane=min(min(hall.y-6.74,30.15-hall.y),min(hall.x+6.25,4.28-hall.x));
      float joinRows=max(max(apronWest,apronEast),max(lane,canteen));
      float rowWidth=clamp(.5*fwidth(joinRows),.0006,.14);
      float entryRows=smoothstep(-rowWidth,rowWidth,joinRows)*(1.-green);
      // 自販機の奥は小割ではない。上屋の影と人・柵・植え込みを舗装の色に含めない。
      float streetEdge=min(min(hall.y-28.65,98.2-hall.y),min(hall.x+6.52,8.3-hall.x));
      float southPart=min(min(eX-353.9,388.-eX),min(eZ-seam,-125.4-eZ));
      float mineral=max(streetEdge,southPart);
      float fineWidth=clamp(.5*fwidth(mineral),.0006,.14);
      float rowFine=smoothstep(-fineWidth,fineWidth,mineral)*(1.-green);
      apron=max(apron,rowFine);
      rock=max(rock,rowFine);
      link=max(link,entryRows);
      // 148-4・115-0/1/2・110-3。木の囲いの下から案内の縁で、長手目地と細粒が接する。
      float lipEast=eX<446.70?-139.395+.784*(eX-446.70):
        eX<453.62?-137.23+.313*(eX-453.62):
        eX<458.85?-137.23-.184*(eX-453.62):
        eX<463.96?-138.19232-.372*(eX-458.85):
        -140.09324-.559*(eX-463.96);
      float northCut=lipEast-eZ;
      float acrossGate=gate.x+67.995;
      float westRun=min(eX-461.,-121.-eZ);
      float toBoard=min(westRun,min(gate.y-38.70,acrossGate+3.4));
      float roadHalf=min(westRun,min(eZ-lipEast,gate.y-38.7));
      float borderEast=clamp(.5*fwidth(northCut),.0006,.14);
      float hoodEast=clamp(.5*fwidth(roadHalf),.0006,.14);
      link=max(link,smoothstep(-hoodEast,hoodEast,roadHalf)*(1.-green));
      float behind=min(northCut,max(apronEast,toBoard));
      // 148・158の床の真上図。通路の敷石の東の縁は1本の緩い曲線で、その西は館の前まで全部敷石。
      if(eZ> -161.9&&eZ< -140.2&&eX>428.&&eX<446.){
        float lipT=(eZ+151.)/11.;
        float lipWalk=eX-442.-(-.2112+lipT*(2.1431+lipT*(1.3515+lipT*(-5.4195+lipT*(3.6232+lipT*(4.5035-lipT*2.3754))))));
        behind=eX<444.6?lipWalk:max(behind,lipWalk);
        borderEast=clamp(.5*fwidth(lipWalk),.0006,.14);
      }
      float alongGrain=smoothstep(-borderEast,borderEast,behind)*(1.-green);
      link*=1.-alongGrain;
      apron=max(apron,alongGrain);
      rock=max(rock,alongGrain);
      // 110-0、110-4の円の両側。短冊が斜めに切れ、110-1の白い柱の外で直線に戻る。
      float boardLip=gate.y<59.002?-49.373+.228*(59.002-gate.y):
        gate.y<65.94?-49.373+.379*(gate.y-59.002):
        gate.y<70.21?-46.7435-.033*(gate.y-65.94):-46.8844;
      float boardZone=min(min(gate.x-boardLip,-39.30-gate.x),min(gate.y-53.38,74.29-gate.y));
      float edgeBoard=clamp(.5*fwidth(boardZone),.0006,.14);
      float northFine=smoothstep(-edgeBoard,edgeBoard,boardZone)*(1.-green);
      apron=max(apron,northFine);
      link*=1.-northFine;
      rock=max(rock,northFine);
      // XD HALL の列。中央はHDfB-tkHlHw 35・39秒、折れは3秒と壁角、反対側は会期前の内覧と点群。
      float drawnLip=0.,slotXD=0.,jointXD=0.;
      if(eX<344.&&eZ< -150.){
        vec2 strip=mat2(.28497956,.95853359,-.95853359,.28497956)*(P.xz-vec2(304.537257,-173.419919));
        float s=strip.x,t=strip.y;
        float roll=t+.9738-.000925*s;
        // 南西端の張り出し、中央の白い舗装、正面までの回り込み。
        float side=min(s+.42,2.72-t);
        float wide=min(s-42.83,11.93-t);
        float apronEdge=max(min(min(side,76.43-s),t+1.875),
                            min(min(wide,76.43-s),t+1.875));
        float toe=t+1.875+.185*step(21.29,s);
        // リボーンテラス。通路側は既存の見切りに合流。車の斜壁と反対側の色境、奥は外縁測点の折れと弧。
        float wallEnd=(22.842+.76675*t-s)*.7936;
        float openEdge=max(s+.13,(s-1.69987-.78878*t)*.7852);
        float back=14.87417+1.02425*s+.16973*max(.0,s);
        if(s>2.9){
          float across=min(s,8.84)-5.85535;
          back=15.94921+sqrt(14.43916-across*across);
        }
        float market=min(min(openEdge,wallEnd),min(-roll,t+back));
        float wing=max(market,min(min(66.7-s,s+.13),min(-roll,toe)));
        float stop=roll;
        float regular=min(apronEdge,max(stop,s-66.7));
        float turning=min(min(76.43-s,s-66.7),min(t+4.14,11.93-t));
        float patchXD=max(regular,turning);
        // 壁手前の左右で素材を切り替える。300mmの帯の両側は各75mmの灰。
        // 57秒の水盤側の弧は保持。43～46秒に見える細粒の端を、40・41秒の直線につなぐ。
        float startPool=min(s-8.40438,0.);
        float endPool=max(26.185643-s,0.);
        float bend=s<21.31396?.37605683*max(s-18.26994,0.):
          2.39136-.043*max(31.438645-s,0.)-.034182906*endPool*endPool;
        float turnLine=9.73829-sqrt(max(.01,88.5415131-startPool*startPool))+bend;
        float over=min(min(s+.42,42.83-s),min(t-turnLine,6.45-t));
        float reach=clamp(.52*fwidth(patchXD),.00065,.12);
        float border=clamp(.52*fwidth(wing),.00065,.12);
        float outer=clamp(.52*fwidth(over),.00065,.12);
        float band=smoothstep(-reach,reach,patchXD)*(1.-green);
        float brown=smoothstep(-border,border,wing)*(1.-green);
        float fine=smoothstep(-outer,outer,over)*(1.-green);
        if(P.x<=298.){apron=0.;link=0.;rock=0.;}
        apron=max(apron,max(band,max(brown,fine)));
        // 通りの白い膜と壁に面する足元のみ。光の減衰は素材と独立。
        float corridor=smoothstep(.2,7.,s)*(1.-smoothstep(34.5,42.8,s));
${paving&&!film?'        marketSky=corridor*(1.-smoothstep(4.1,6.7,abs(t-.29)))*(1.-green);':''}
        link=mix(max(link,band),0.,max(brown,fine));
        rock=max(rock,max(brown,fine));
        // 壁側の赤茶の粒と金属蓋。濃い部分は見切りと縦の口だけ、陰影は既存の光源から。
        vec3 fill=vec3(.453,.294,.222)*(1.+.21*gritDelta.r+.58*grit);
        // 同じ露出の隣り合う小割と白い粒状面。日陰の境を除いた5窓の比は1.13〜1.20。
        // HDfB-tkHlHw 44.845〜47.180。角の手前に粗い茶、仕切りから先は平滑な茶。
        float smoothEnd=22.21145-s+.85659*max(t+1.,-1.33);
        float afMarket=clamp(.5*fwidth(smoothEnd),.0005,.10);
        float smoothFloor=smoothstep(-afMarket,afMarket,smoothEnd);
        // 同じ明るさにある粗い部分と平滑部の色を分け、目地と粒の見え方を保つ。
        fill*=1.+vec3(-.084,.33,1.045)*corridor;
        fill=mix(fill,vec3(.424,.388,.417)*(1.+.045*gritDelta.r+.094*grit),smoothFloor);
        grainMat=mix(grainMat*(1.+.14*fine),fill,brown);
        float aa=clamp(.50*fwidth(roll),.0005,.10);
        float alongXD=min(s-.18,66.54-s);
        float af=clamp(.50*fwidth(s),.0005,.10);
        // 散策39・57秒。継ぎ目の見える区間を測った。白い舗装の内側だけに限定。
        float at=clamp(.50*fwidth(t),.0005,.10);
        float offset,limit;
        if(s>6.9&&s<8.3&&t>.2&&t<2.6||s>31.&&s<32.&&t>2.6&&t<4.6){
          if(s>31.){
            offset=s-(31.477844+.081474*(t-2.72));
            limit=min(t-2.72,4.452-t);
          }else if(t>1.2){
            offset=s-(7.644917-.009282*(t-1.19667));
            limit=min(t-1.60725,2.34405-t);
          }else{
            offset=s-(7.557095-.089554*(t-1.19667));
            limit=min(t-.38596,.72610-t);
          }
          // 近景の判読幅は39秒の約9mm。57秒も線の明暗を積分した値は同程度。
          float cover=max(0.,min(offset+af,.0044)-max(offset-af,-.0044))/(2.*af);
          grainMat*=1.-.445*cover*smoothstep(-at,at,limit)*fine;
        }
${paving&&!film?`        // 木館側の目地。46.046、44.845、41.275秒の各交点から木館まで。細粒の内側で止める。
        if(s>22.2&&s<28.5&&t>1.6&&t<5.1){
          vec3 d=s-(vec3(22.4101,25.3186,28.2685)+vec3(-.0007,.0141,.0166)*(t-3.25)
            -vec3(0.,.025*max(t-3.7,0.),.024*max(3.1-t,0.)));
          vec3 cut=max(vec3(0.),min(d+af,.0044)-max(d-af,-.0044))/(2.*af);
          vec3 ends=smoothstep(vec3(-at),vec3(at),vec3(4.53,4.96,4.51)-t);
          grainMat*=1.-dot(cut*ends,vec3(.30,.465,.49))*fine;
        }else if(s>16.1&&s<20.1&&t>.15&&t<5.3){
          // 47.180～50.017秒。木館の角へ向かう線と水盤側に残る斜めの横目地。
          float b=t-2.;
          vec2 d=s-(vec2(19.617248,16.709165)+b*(vec2(.062488,.150797)-b*vec2(.003835,.004493)));
          vec2 cut=max(vec2(0.),min(d+af,.0044)-max(d-af,-.0044))/(2.*af);
          vec2 ends=smoothstep(vec2(-at),vec2(at),vec2(4.702,5.13)-t);
          grainMat*=1.-dot(cut*ends,vec2(.392,.425))*fine;
        }else if(s>10.6&&s<14.2&&t>.25&&t<4.9){
          // 53.120～55.989秒。白い枠と水盤の間を横切る線。もう一方は誘導の縁から水際へ。
          bool fromFrame=s>12.;
          float r=s-(fromFrame?13.96805+.00871*(t-2.):10.81399+.00990*(t-2.)-.049*max(t-2.34,0.));
          float edge=fromFrame?min(t-1.282,4.77-t):3.019-t;
          float strip=max(0.,min(r+af,.0044)-max(r-af,-.0044))/(2.*af);
          grainMat*=1.-.346*strip*smoothstep(-at,at,edge)*fine;
        }else if(s>4.35&&s<4.76&&t>1.02&&t<3.1){
          // 58.225・59.459秒、曲線から水際へ伸びる一本。
          float d=s-(4.552+.008*(t-2.));
          float cut=max(0.,min(d+af,.0044)-max(d-af,-.0044))/(2.*af);
          grainMat*=1.-.36*cut*smoothstep(-at,at,2.963-t)*fine;
        }
`:''}        float litXD=smoothstep(-af,af,alongXD)*(1.-green);
        float distXD=abs(roll-.334);
        float seamXD=abs(mod(s-.457+.30,.60)-.30);
        slotXD=(1.-smoothstep(.010-aa,.010+aa,distXD))*min(1.,.010/aa)*litXD;
        drawnLip=(1.-smoothstep(.023-aa,.023+aa,distXD))*min(1.,.023/aa)*litXD;
        float trimXD=(1.-smoothstep(.004-aa,.004+aa,abs(roll)))*min(1.,.004/aa);
        float barXD=(1.-smoothstep(.004-af,.004+af,seamXD))*min(1.,.004/af);
        jointXD=max(trimXD,barXD*smoothstep(-aa,aa,min(roll,.334-roll)))*litXD;
        if(s> -1.25&&t<12.4)q=strip.yx*vec2(1.,-1.);
      }
      apron=max(apron,link);
      rock*=1.-link;
      // 細粒の表面が至近距離で小割の上まで出ないよう、案内所側と像の反射を共用。
      gateRows=max(gateRows,max(link,branch*(1.-rock)*(1.-green)));
      vec2 span=vec2(.0753,.30);
      vec2 cell=q/span;
      cell.y+=mod(floor(cell.x),4.)*.25;
      vec2 distToJoint=(fract(cell+.5)-.5)*span;
      vec2 spread=max(fwidth(q)*.52,vec2(.0001));
      // 目地の厚さは従来の1.5〜2.4mmの半幅の平均。1画素内の全ての目地を短辺と長辺それぞれで積分。
      vec2 c0=(distToJoint-spread+.00195)/span,c1=(distToJoint+spread+.00195)/span;
      vec2 line=clamp(((floor(c1)-floor(c0))*.0039+
         min(fract(c1)*span,vec2(.0039))-min(fract(c0)*span,vec2(.0039)))/(2.*spread),.0,1.);
      float mortar=line.x+line.y-line.x*line.y;
      const float mortarMean=1.-(1.-.0039/.0753)*(1.-.0039/.30);
      float varFade=1.-smoothstep(.018,.079,spread.x);
      float varStone=(woodSeed(floor(cell))-.5)*.225*varFade;
      vec3 block=walkBlock*(1.+varStone+.156*gritDelta.g)*((1.-.295*mortar)/(1.-.295*mortarMean));
      // 106-0/2・108-4。溝両側の粒は細かく、東の長目地が揃う。
      float slotAA=clamp(.5*fwidth(edgeDist),.00065,.14);
      vec3 eastTone=walkBlock;
      block=mix(block,eastTone*(1.+1.02*varStone+.114*gritDelta.g+.106*grit)*((1.-.373*mortar)/(1.-.373*mortarMean)),gateRows);
      // 案内所の周り。敷石となめらかな床の境は、床の実写の真上図（122・125・126・128・165）と合う ext-east-plaza.js の表に従う。
      if(P.x>484.&&P.x<532.&&P.z> -109.&&P.z< -47.)rock=mix(rock,1.-plazaStone,smoothstep(0.,1.,min(min(P.x-484.,532.-P.x),min(P.z+109.,-47.-P.z))));
      if(P.x>463.&&P.x<496.&&P.z> -54.&&P.z< -41.)rock=max(rock,1.-plazaStone);
      if(P.x>530.&&P.x<539.&&P.z> -64.&&P.z< -44.)rock=1.-plazaStone;
      if(P.x>534.&&P.x<557.&&P.z> -78.&&P.z< -56.)rock=max(rock,1.-plazaStone);
      // 東ゲート西棟の貸出所と郵便局の前（132番の床の真上図、空中写真）。細い敷石の帯（表）までは目地のない床で、広場の床から色も続く。
      if(P.x>444.&&P.x<500.&&P.z> -215.&&P.z< -139.){float yard=P.z> -166.?1.-plazaStone:(1.-smoothstep(490.6,491.2,P.x))*smoothstep(-.03,.03,P.x-447.2-.272*max(0.,-182.4-P.z)+.05*max(0.,-189.3-P.z)+.07*max(0.,P.z+182.4)+.24*max(0.,P.z+180.2));rock=max(rock,yard);apron*=1.-yard;yard*=smoothstep(0.,3.,min(min(P.x-444.+3.*step(P.z,-166.),500.-P.x),min(P.z+215.,-139.-P.z)));base=mix(base,grainMat,yard);}
      // 公式ストアの北西、植え込みの角から店の前まで（105番と106番の床の真上図）。
      if(P.x>549.&&P.x<570.&&P.z> -94.&&P.z< -66.){rock=max(rock,1.-plazaStone);apron*=plazaStone;}
      // 東ゲートの大屋根の下。広場のなめらかな床と同じ粒の床が、柱の列の手前から改札の奥まで続く（94・97・98番）。
      {float hall=gateFloor(P.xz);rock=max(rock,hall);gateRows*=1.-hall;apron*=1.-hall;base=mix(base,grainMat,hall);}
      // 137-2付近は淡い地色の中に濃い短冊が交じる。奥の目地には元の面積平均を適用。
      block*=(1.+.59*cedarLane*varStone)*(1.-.68*cedarSlot);
      block*=plazaShade;
      base=mix(base,mix(block,grainMat,rock)*(1.-.86*ink),apron);
      base=mix(base,vec3(.39,.404,.431),drawnLip);
      base=mix(base,vec3(.161,.162,.173),max(slotXD,jointXD));
      chowa=max(chowa,apron);
      // 148-2・158-3。NTT前は屋台の通路より短辺が広い約300角。軸と位相は二方向の明暗境から。
      if(P.x>375.&&P.x<440.&&P.z> -201.&&P.z< -139.){
        vec2 xy=mat2(3.1802608,-.9509724,.9489229,3.1893234)*(P.xz-vec2(407.,-166.))+vec2(96.09061,156.35891);
        vec2 aaCourt=clamp(fwidth(xy)*.51,vec2(.0004),vec2(.5));
        vec2 posCourt=fract(xy)-.5;
        vec2 deltaCourt=.5-abs(posCourt);
        vec2 grout=(1.-smoothstep(max(vec2(.0),.006-aaCourt),.009+aaCourt,deltaCourt))*min(vec2(1.),.008/aaCourt);
        float joint=max(grout.x,grout.y);
        vec2 ratio=deltaCourt/aaCourt;
        vec2 axis=ratio.x<ratio.y?vec2(sign(posCourt.x),0.):vec2(0.,sign(posCourt.y));
        float side=1.-smoothstep(-1.,1.,min(ratio.x,ratio.y));
        ivec2 where=ivec2(floor(xy));
        int mark=eastCourt(where);
        int other=side>0.?eastCourt(where+ivec2(axis)):mark;
        if(mark+other!=0){
          float stoneFlag=mix(mark==0?.0:1.,other==0?.0:1.,side);
          float lawnPart=mix(mark==3?1.:.0,other==3?1.:.0,side);
          float shine=mix(mark==2?1.:.0,other==2?1.:.0,side);
          vec3 slab=eastTone*(.908+.275*shine+.144*gritDelta.g+.11*grit)*(1.-.25*joint);
          base=base*(1.-stoneFlag)+slab*(stoneFlag-lawnPart)+lawn*vec3(.92,.78,1.)*lawnPart; // 芝の升だけ黄緑が強かったので、隣の草の束の色へ寄せる
          green=mix(green,.0,stoneFlag)+lawnPart;
          gateRows=max(gateRows,stoneFlag);
          chowa=max(chowa,stoneFlag);
        }
      }
      // 06OC96802A・03Aの横断、106-0/2、107-4、108-4、109-1。金属の細い縁と平行な暗部。
      float widthAA=slotAA;
      float alongAA=clamp(.5*fwidth(gate.x),.00065,.060);
      float crossDist=abs(edgeDist);
      gateSlot=(1.-smoothstep(.032-widthAA,.032+widthAA,crossDist))*min(1.,.032/widthAA)*field;
      if(gateSlot>0.){
        float shade;
        if(gate.x>= -10.437&&gate.x<= -2.416){
          // 東口内側。5月23日 131.76～135.22秒。外幅は既存の64mm。暗部と並行する3列を分離。
          float detail=1.-smoothstep(.0032,.009,widthAA);
          float edgeInset=.0011*detail;
          float face=1.-smoothstep(.0275-widthAA,.0295+widthAA,crossDist+edgeInset);
          float sideBar=min(crossDist,abs(crossDist-.0144));
          float opening=1.-smoothstep(max(.0,.0027-widthAA),.0027+widthAA,sideBar);
          float phase=abs(fract(gate.x/.084+.5)-.5)*.084;
          float rib=smoothstep(max(.0,.010-alongAA),.010+alongAA,phase);
          float hole=opening*min(1.,.0027/widthAA)*rib;
          float core=mix(.22*face,hole,detail);
          shade=mix(.515,.224,face)-.169*core;
        }else{
          float sideBar=abs(crossDist-.011);
          float core=(1.-smoothstep(.007-widthAA,.007+widthAA,sideBar))*min(1.,.007/widthAA);
          float face=1.-smoothstep(.0275-widthAA,.0295+widthAA,crossDist);
          shade=mix(.457,.256,face)-.148*core;
        }
        float reflectEast=smoothstep(.29,.91,dot(-view.xz,vec2(.77591,.63085)));
        shade+=.182*reflectEast*(1.-after);
        vec3 rim=vec3(.361,.351,.353)*(.884+.243*sampleGrit.r);
        vec3 finish=rim*(shade/.342);
        base=mix(base,finish,gateSlot);
        float bevel=sign(edgeDist)*.22*gateSlot*(1.-gateSlot)*(1.-smoothstep(.001,.012,widthAA));
        n=normalize(n+vec3(.63085,0.,-.77591)*bevel);
      }
    }
    // 静けさの森東側とアリーナ南。250329_054・183、01-02。長目地の法線は約17.5度、33.5度。
    if(!mapped&&abs(P.y)<.08){
      bool music=P.x< -660.&&P.x> -704.&&P.z> -371.&&P.z< -309.;
      bool leaves=P.x>123.&&P.x<184.&&P.z> -111.&&P.z< -68.;
      bool blue=P.x> -142.&&P.x< -98.&&P.z> -136.&&P.z< -100.;
      bool rock=P.x> -255.&&P.x< -206.&&P.z>71.&&P.z<120.;
      // 公式928〜943。店舗、樹間、PASONA前、球体前は像の前と連続する長手約122度の小割。
      bool westStatue=!measuredWest&&P.x> -558.&&P.x< -265.&&P.z> -246.&&P.z< -132.&&r>338.;
      bool statue=westStatue;
      if(music||leaves||blue||rock||statue){
        vec2 delta=P.xz-(westStatue?vec2(-352.,-165.):music?vec2(-684.23,-340.44):leaves?vec2(151.55,-93.8):blue?vec2(-117.5,-123.56):vec2(-227.,96.));
        float x=delta.x,z=delta.y;
        float weight=0.;
        if(statue){
          // 北辺は店舗の折れ、芝の弧、木床の順。南辺は業務路、館の張出しと縞の手前で切る。
          float h=P.x+400.;
          float north=h< -97.?-221.+.61*(h+97.):h< -92.?-221.-1.35*(h+97.):
                      h< -74.?-227.75+.61*(h+92.):h< -57.?-216.77+.09*(h+74.):
                      // 東棟2の前は左の塀、正面の壁、右の塀まで同じ細粒面。963-2・3、964-2・3。
                      h< -42.65?-215.19-1.496*(h+56.7):h< -11.?-236.21+.667*(h+42.65):h<1.47?-215.06+.548*(h+11.):
                      h<7.?-204.431+.449*(h-1.):h<24.?-201.737+.067*(h-7.):
                      h<29.?-200.598-.201*(h-24.):h<35.53?-201.603-1.305*(h-29.):h<99.6?-210.32+.0983*(h-35.53):
                      h<102.?-207.627+.148*(h-88.3):h<109.3?-205.6+.253*(h-102.):
                      // ドームの南の水盤の前は、敷石が岸の砕石（ext-c-dome-shore.js）の下まで続く。547、545と2025年の空中写真。
                      h<125.28?-203.:-203.-1.1757*(h-125.28);
          float south=h< -20.?-170.+.154*(h+20.):h< -4.?-170.+1.388*(h+20.):
                      h<17.?-147.792-.342*(h+4.):h<38.?-154.974+.278*(h-17.):h<54.?-149.136+.477*(h-38.):-141.504;
          // よしもと館前の小割は緑白の舗装の始端（局所 z=-18.08）で止める。
          if(h>=54.&&h<89.)south=max(south,min(-132.,-123.63+(.29599942*(P.x+340.44)-18.08)/.95518812));
          weight=min(min(gateUV(P.xz,false).x-86.,r-${paving&&!film&&!forest?'340.4':'339.'}),min(P.z-north,south-P.z));${paving&&!film&&!forest?`
          // West-17・18、06OC95872D。停留所の自販機の裏から長椅子を経て東の乗降口へ。
          // 西の低柵は westStopApron、折返しは westBusSection の74～77。色と目地は広場の同じ座標で連続させる。
          vec2 stopDelta=P.xz+vec2(415.82,150.17);
          float fence=.184466*stopDelta.x-stopDelta.y;
          float opening=stopDelta.x+.40767*stopDelta.y;
          float busRim=max(P.x+416.99-.66001*(P.z+147.30),P.x+414.3223-.43114*(P.z+143.2581));
          busRim=max(busRim,P.x+413.0435-.26355*(P.z+140.292));
          float kerb=max(fence,min(opening,busRim));
          // 柵の西の設備区画とPASONA前の明色の舗装は除く。後者は写真と反射から推定した見切り。
          float entryLimit=min(min(P.x+428.35,P.z+172.2),-147.792-1.25*(P.x+404.)-P.z);
          weight=max(weight,min(kerb,entryLimit));`:''}
        }else if(music){
          float crossAxis=x+.143*z;
          weight=min(min(crossAxis+9.45,12.84-crossAxis),min(z+24.7,24.5-z));
        }else if(leaves){
          float north=z-.092*x;
          weight=min(min(x+24.6,24.-x),min(north+10.03,17.5-north));
        }else if(blue)weight=min(min(x+18.,17.-x),min(z+6.9,15.64-z));
        else weight=min(min(21.+x,16.-x),min(z+12.32,18.5-z));
        float stay=1.-max(green,leafCover);
        float edgePixel=clamp(.5*fwidth(weight),.001,.25);
        float fade=statue?smoothstep(-edgePixel,edgePixel,weight)*stay:smoothstep(.0,4.14,weight*stay);
        float px=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float grainReady=1.-smoothstep(.007,.024,px);
        vec3 fresh;
        if(leaves||music||statue){
          vec2 axis=westStatue?vec2(.8463,.5327):music?vec2(.8341,.5516):vec2(.9537,.3007);
          vec2 coord=vec2(dot(delta,axis),dot(delta,vec2(-axis.y,axis.x)));
          vec2 unit=vec2(.07525,.30);
          vec2 q=coord/unit;
          q.y+=music||statue?.5*mod(floor(q.x),2.):.25*mod(floor(q.x),4.);
          vec2 width=max(vec2(.0002),.515*fwidth(coord));
          vec2 seam=abs((fract(q+.5)-.5)*unit);
          vec2 mark=(1.-smoothstep(max(vec2(0.),.00145-width),.00235+width,seam))*min(vec2(1.),.00242/width);
          float detail=1.-smoothstep(.019,.061,width.x);
          float seed=woodSeed(floor(q));
          float ripple=texture2D(grain,P.xz*1.36).r-.46555;
          vec3 tint=walkBlock;
          if(statue){
            tint+=detail*.33*(seed<.19?vec3(.13,.125,.096):seed<.58?vec3(.015,.009,-.007):vec3(-.112,-.101,-.086));
            // 1枚ずつが画素より細かくなる距離でも、4枚×4枚の濃淡を残す。938-3・939-1。
            tint+=(1.-detail)*(1.-smoothstep(.09,.28,width.x))*.27*(woodSeed(floor(coord/vec2(.301,1.2))+vec2(71.,13.))-.5)*vec3(.242,.226,.182)*1.6;
          }else if(music)tint+=detail*(seed<.24?vec3(.118,.154,.14):seed<.58?vec3(.037,.039,.038):vec3(-.053,-.071,-.092));
          else tint*=(1.+(seed-.5)*.284*detail);
          fresh=tint*(1.+.267*ripple)*(1.-.436*max(mark.x,mark.y));
          if(statue){
            // 近くで見える御影石の粒。936・937。
            fresh*=1.+.20*(noise2(coord*310.)+.5*noise2(coord*690.)-.75)*(1.-smoothstep(.0012,.0065,width.x));
            // 二つの植え床の間は淡い石が多い。932-1・2、933-0・4と空中写真。
            float court=min(min(P.x+433.,-171.5-P.z<0.?9.:-1.),min(-409.-P.x-.27*(P.z+168.),-150.-P.z));
            fresh*=1.+.055*smoothstep(-1.2,1.2,court);
          }
          if(statue){
            // 深い黒線と斜行する線。0.1m点群の暗部中心と932-0/933-1。黄帯や車道へ延長しない。
            float slotA=P.z-.094522*P.x+163.4663;
            float slotB=(P.x+.644047*P.z+522.5541)*.8408;
            float run=max(abs(slotA)-.056,abs(P.x+437.4)-65.6);
            float diagonal=max(abs(slotB)-.045,abs(P.z+185.56)-15.07);
            float gap=min(run,diagonal);
            // 964-2/3、963-2。傘の足元は見切りの奥だけ細粒になる。東西の細い黒線が下端。
            // 右の塀の前は、見切り線と細粒面の間に幅約3.8mの小割の帯が入る。963-2・3、964-3。
            float apronBack=mix(slotA,max(slotA,P.z-.0355*P.x+190.71),smoothstep(-436.,-428.,P.x));
            float apronWest=min(min(P.x+467.5,-398.5-P.x),-apronBack);
            float lip=max(.001,.5*fwidth(apronWest));
            fresh=mix(fresh,walkFine*(1.+.172*ripple),smoothstep(-lip,lip,apronWest));
            float aa=max(.001,.5*(run<diagonal?fwidth(slotA):fwidth(slotB)));
            fresh*=1.-.894*(1.-smoothstep(-aa,aa,gap))*min(1.,.067/aa);
          }
          if(leaves){
            // 丸蓋の反対、ベンチ側で小割が終わる。弧の手前3区間が制作写真に写る。
            float band=1.04+.618*(x+4.)+.135*max(x+4.,0.)*max(x+4.,0.);
            float edge=smoothstep(-px-.006,px+.006,z-band);
            fresh=mix(fresh,walkFine*(1.+.183*ripple),edge);
          }
        }else{
          // 883-2/3と885-0/4の青灰粒面。西の青い矢印の下は、250329_087の明るい粒面。
          float grit=noise2(P.xz*151.7)+.52*noise2(P.xz*239.4);
          vec3 hue=walkFine;
          fresh=hue*(.97+.063*sampleGrit.r+(blue?.145:.48)*grit*grainReady);
          if(rock){
            vec2 u=P.xz-vec2(-229.572,97.90);
            float along=dot(u,vec2(.414,.91)),side=dot(u,vec2(.91,-.414));
            float d=abs(mod(along+1.,2.)-1.);
            float aa=clamp(.5*fwidth(side),.001,.125);
            float ink=(1.-smoothstep(max(.0,.014-aa),.014+aa,abs(side)))*min(1.,.014/aa);
            fresh*=1.-.738*ink*smoothstep(.0,.042,min(.523-d,min(1.0-along,along+4.51)));
          }
        }
        base=mix(base,fresh,fade);
        chowa=max(chowa,fade);
        workStone=statue?.221*step(.001,fade):blue?.083:rock?.637:.21;
        workPale=fade*(statue?.7:rock?.21:music?1.22:1.04);
      }
    }`}
${paving&&!film&&!forest?`    // 西門内側。944〜959、965〜970。上屋の端から店舗まで、案内の灰色と黒い断続線。
    float gateMark=1.;
    if(!mapped&&P.y<.22&&P.y> -.075&&P.x> -755.&&P.x< -512.&&P.z> -362.&&P.z< -160.){
      vec2 m=gateUV(P.xz,false)*vec2(1.,-1.);
      float t=m.x,d=m.y;
      float outer=min(76.8,76.8-.54*max(0.,t-54.5));
      // 944-0,3,4、965-3。店舗の出隅から西へ回り込む小割。北側は既存の音符側の小割とつなぐ。
      float corner=t< -104.4?87.65:outer;
      float mouth=20.45+.0014*t;
      if(t< -93.8){
        float way=max(2.6,20.32+1.21*(t+93.8));
        mouth=max(way,min(33.5,33.5-2.5*(t+122.5)));
      }
      float apron=min(min(t+136.,86.-t),min(d-mouth,corner-d));
      vec2 px=clamp(fwidth(m)*.54,vec2(.0003),vec2(.33));
      float edge=max(px.x,px.y);
      float mask=smoothstep(-edge,edge,apron)*(1.-max(leafCover,green));
      if(mask>.0){
        vec2 size=vec2(.0746,.2997);
        vec2 row=(m+vec2(5.,-20.5))/size;
        row.y+=.5*mod(floor(row.x),2.);
        vec2 gap=abs(fract(row+.5)-.5)*size;
        vec2 seam=(1.-smoothstep(max(vec2(0.),.0013-px),.0023+px,gap))*min(vec2(1.),.0021/px);
        float grit=texture2D(grain,m*.93).r;
        float tone=.42*(woodSeed(floor(row))-.5)*(1.-smoothstep(.012,.063,px.x));
        vec3 face=walkBlock*(1.+tone)*(.79+.14*sampleGrit.r+.30*grit)*(1.-.46*max(seam.x,seam.y));
        // 965-2,3、966-2、958-0。濃色から淡色になる位置を、列の単位で変える。
        float border=t< -100.?40.+.16*(t+100.):t< -84.?40.-.15*(t+100.):t< -68.?37.6+.6*(t+84.):
          t< -56.?47.2+.6167*(t+68.):t< -40.?54.6-.3875*(t+56.):t< -31.?48.4-.644*(t+40.):
          t< -18.?42.6+.38*(t+31.):t<16.?47.54-.302*(t+18.):t<28.?37.27-.089*(t-16.):
          t<44.?36.2+.523*(t-28.):t<61.?44.57-.143*(t-44.):42.14+.73*(t-61.);
        // 濃淡は敷石単位で選ぶ。遠隔では画素に入る石の平均。異材の見切りは別。
        float ratio=clamp(.5+(d-border)/9.,0.,1.);
        float selectPale=step(woodSeed(floor(row)+vec2(17.,7.)),ratio);
        float portion=mix(selectPale,ratio,smoothstep(.014,.056,px.x));
        face*=1.+vec3(.181,.144,.071)*portion;
        // 957-0、2、3。案内柱側の細粒は折れを挟んで植え込みに接する。
        if(d>37.&&d<53.&&t>9.&&t<39.){
          float north=t<16.?39.4+.268*(16.-t):t<21.?39.4-.27*(t-16.):t<24.5?38.05+.04*(t-21.):
            t<30.6?38.19+.419*(t-24.5):t<33.32?40.746+.645*(t-30.6):42.5+1.02*(t-33.32);
          float strip=min(min(d-north,51.5-.46*abs(t-24.)-d),min(t-11.5,37.85-t));
          vec3 pebble=walkFine*(1.+.16*(grit-.48)+.317*noise2(P.xz*213.)*(1.-smoothstep(.005,.021,edge)));
          face=mix(face,pebble,smoothstep(-edge,edge,strip));
        }
        float toe=abs(d-20.45-.0014*t);
        float lip=(1.-smoothstep(.031-px.y,.031+px.y,toe))*min(1.,.031/px.y)*step(abs(t),73.);
        base=mix(base,face,mask);
        base*=1.-.68*lip;
        gateMark=1.-.68*lip;
        chowa=max(chowa,mask);
        workStone=mix(workStone,.221,mask);
      }
    }
`:''}    if(measuredWest){
    `+westFinish+`
    }
    // 101-0/102-0、970-3。下地と同じ割を文字にも使用。
    bool wordEast=P.x>527.&&P.x<554.&&P.z> -139.&&P.z< -110.;
    bool wordWest=P.x< -588.&&P.x> -618.&&P.z> -281.&&P.z< -249.;
    float wordTone=0.;
    if((wordEast||wordWest)&&P.y<.26){
      vec2 q=gateUV(P.xz,wordEast)*vec2(1.,-1.)-(wordEast?vec2(2.,28.3):vec2(.21,25.04));
      float reach=1.-smoothstep(6.,12.,abs(q.x));
      wordTone=reach*(1.-smoothstep(2.4,7.,abs(q.y)));

    }
    // 主催12-01/02。柵際の明るい粒面。横断路と駅舎側の別材はそのまま。
    if(!mapped&&abs(P.y)<.08&&roadEntry>.01&&P.z< -148.&&abs(P.x)>478.){
      bool east=P.x>0.;
      vec2 uvFlag=gateUV(P.xz,east);
      float span=east?min(min(uvFlag.x+65.,26.-uvFlag.x),min(uvFlag.y-34.,104.-uvFlag.y))
                     :min(min(uvFlag.x+17.,80.-uvFlag.x),min(uvFlag.y-37.,99.-uvFlag.y));
      float fade=smoothstep(.0,9.,span)*roadEntry;
      if(fade>0.){
        float px=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float stone=noise2(P.xz*165.)+.61*noise2(P.xz*286.);
        vec3 hue=walkFine;
        vec3 coat=hue*(1.+.091*gritDelta.g+(east?.769:1.146)*stone*(1.-smoothstep(.006,.026,px)));
        base=mix(base,coat,fade);
        chowa=max(chowa,fade);
        workStone=east?.67:.789;
        workPale=.72*fade;
      }
    }
    // 513〜516・635・659・661。停留所とマーケットの淡褐色の床。共通色に近接の粒を加える。
    if(ringway>0.&&!mapped&&abs(P.y)<.08&&(P.z< -258.||P.x>188.&&P.z>204.)){
      vec2 d=P.xz;
      bool station=d.y>0.,east=d.x>80.;
      vec2 axis=station?vec2(-.7604,.6495):east?vec2(.8455,.534):vec2(.9993,-.0381);
      vec2 origin=station?vec2(213.4,239.4):east?vec2(171.1,-285.9):vec2(-12.8,-331.9);
      float lateral=dot(d-origin,axis);
      float span=(station?21.:18.)-abs(lateral);
      if(span>0.){
        float w=smoothstep(0.,7.25,span)*ringway*(1.-green);

        float px=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float detail=1.-smoothstep(.004,.034,px);
        float ripple=texture2D(grain,P.xz*1.36).r-.46555;
        float sand=noise2(P.xz*139.)+.57*noise2(P.xz*285.);
        vec3 tone=ringFine;
        // 44番柱。637-2・3と5月23日の往路。手前の黄赤の増幅を外し、際の影は照明に従う。
        float path=east&&!station?1.-smoothstep(-2.,5.,lateral):0.;

        vec3 mixStone=tone*(1.+.16*ripple+(station?.49:mix(.347,.533,path))*detail*sand);
        base=mix(base,mixStone,w);
        chowa=max(chowa,w);
        workStone=.734;
        workPale=w*${film?'(station?.97:.896)':'(station?.408:.304+(.21-.304)*path)'};
      }
    }
${paving&&!film&&!forest?westFloor:''}
    // 竹屋根のある両脇。中央の階段・誘導帯・植栽を避け、灰色の細粒仕上げに戻す。
${paving&&!film&&!forest?seaFloor:''}
    float quayRun=.96*P.x+.28*P.z;
    float quayDepth=.96*(202.+.292*P.x-P.z);
    float quayWalk=smoothstep(.0,.42,min(quayDepth-2.94,17.31-quayDepth))
      *smoothstep(.0,.46,max(min(quayRun+154.3,-56.45-quayRun),min(quayRun-39.1,148.2-quayRun)))
      *(1.-max(green,leafCover))*(1.-footpath);
    if(sideWalk&&n.y>.92)quayWalk=max(quayWalk,(endDepth<.5?1.:1.-max(green,leafCover))*(1.-footpath));
    if(quayWalk>.0){
      vec3 terrazzo=mix(walkFine*(1.+.19*gritDelta.r+.206*(texture2D(grain,P.xz*.87).r-.46555)),walkChip,walkRise);
      base=mix(base,terrazzo,quayWalk);
    }
    // 240〜245 の水辺棟に挟まれた広場。敷石の割付は段床側の仕上げに続ける。
    // 240-3、241-2/3、242-4、243-2/3。通路上面から陸側まで目地を通す。
    bool quayTop=P.y>.003&&P.y<.036&&n.y>.92&&quayDepth> -4.5&&quayDepth<3.2;
    if(quayRun> -46.252&&quayRun<26.53&&(quayTop||(quayDepth>1.4&&quayDepth<18.83&&green<.1&&leafCover<.1&&footpath<.1))){
      vec2 delta=P.xz-vec2(-61.,184.188);
      vec2 st=vec2(delta.x+.292*delta.y,.292*delta.x-delta.y)*.95991394642;
      vec2 cell=st/vec2(.0775,.30);
      cell.y+=fract(sin(floor(cell.x)*13.152)*1379.176);
      float hash=fract(sin(dot(floor(cell),vec2(13.152,41.623)))*1379.176);
      vec2 gap=abs(fract(cell+.5)-.5)*vec2(.0775,.30);
      vec2 spread=max(.52*fwidth(st),vec2(.0001));
      // 240～244。長短の目地を画素内の占有率で評価。遠方は同じ割付の平均へ戻す。
      vec2 meanLine=.004/vec2(.0775,.30);
      vec2 seam=max(vec2(0.),min(gap+spread,.002)-max(gap-spread,-.002))/(2.*spread);
      seam=mix(seam,meanLine,smoothstep(vec2(.018,.068),vec2(.03875,.15),spread));
      float paver=1.+.268*(hash-.5)*(1.-smoothstep(.012,.065,spread.x));
      vec2 joint=1.-.447*seam;
      vec2 stock=1.-.447*meanLine;
      float paving=paver*(joint.x*joint.y)/(stock.x*stock.y);
      float apron=max(1.-smoothstep(12.4,12.6,st.y),1.-smoothstep(14.69,15.04,abs(st.x+2.86)));
      apron=max(apron,(1.-smoothstep(-35.,-31.2,st.x))*(1.-smoothstep(13.13,13.68,st.y)));
      apron*=1.-smoothstep(18.1,18.8,st.y);
      // 242-2、243-2、244-3の陸側の小割。
      vec3 shoreStone=walkBlock;
      base=mix(base,shoreStone*(.917+.151*sampleGrit.r)*paving,apron);
    }
    // 208-4。柱の西、06OC95981Cの暗い円。細い目地は外輪まで。
    if(!mapped&&!measuredWest&&abs(P.y)<.075&&abs(P.x+46.3695)<.61&&abs(P.z-84.035)<.61){
      vec2 point=P.xz-vec2(-46.3695,84.035);
      float r=length(point);
      float blur=clamp(.5*fwidth(r),.00065,.148);
      float edge=1.-smoothstep(.457-blur,.457+blur,r);
      float disc=1.-smoothstep(.333-blur,.333+blur,r);
      float detail=1.-smoothstep(.003,.017,blur);
      float grit=noise2(point*55.)+.42*noise2(point*136.);
      vec3 rim=walkBlock*(.942+.13*grit*detail);
      float cut=abs(r-.454);
      rim*=1.-.26*max(.0,min(cut+blur,.004)-max(cut-blur,-.004))/(2.*blur);
      vec3 inner=vec3(.249,.258,.296)*(.993+.25*grit*detail+.082*(sampleGrit.r-.48));
      base=mix(base,mix(rim,inner,disc),edge);
    }
    // 242-2・3。手すりの角、06OC95982Cの暗い円。目地を外枠で止める。
    if(!mapped&&!measuredWest&&abs(P.y)<.075&&abs(P.x+61.4592)<.61&&abs(P.z-179.5698)<.61){
      vec2 point=P.xz-vec2(-61.4592,179.5698);
      float r=length(point);
      float blur=clamp(.5*fwidth(r),.00065,.148);
      float edge=1.-smoothstep(.443-blur,.443+blur,r);
      float disc=1.-smoothstep(.313-blur,.313+blur,r);
      float detail=1.-smoothstep(.003,.017,blur);
      float grit=noise2(point*55.)+.42*noise2(point*136.);
      vec3 rim=walkBlock*(.974+.13*grit*detail);
      float cut=abs(r-.439);
      rim*=1.-.26*max(.0,min(cut+blur,.004)-max(cut-blur,-.004))/(2.*blur);
      // 中央左右で29〜30mm、端で約39〜44mmの変化。文字や製品模様は未特定。
      vec2 grainAxis=vec2(.932,.362);
      vec2 crossAxis=vec2(-.362,.932);
      float width=min(blur,.032);
      float shade=noise2(vec2(dot(point,grainAxis)*33.,dot(point,crossAxis)*12.));
      shade*=1.-smoothstep(.005,.019,width);
      vec3 inner=vec3(.331,.325,.358)*(.993+.12*grit*detail+.257*shade+.094*(sampleGrit.r-.48));
      base=mix(base,mix(rim,inner,disc),edge);
    }
    vitrified=(1.-max(leafCover,green))*(1.-.46*footpath)*(1.-darkApron*.62);
    float o=texture2D(ambient,P.xz/1638.4+.5).r;
    occ=(1.-o*.478)*(1.-ringway*.056);
${paving&&!film?`    // 内周に接する細粒面のみ。床の材料・印刷・上階・別の敷材は変えない。
    if(!mapped&&abs(P.y)<.08)underRing=ringway*(1.-max(max(green,leafCover),max(earthWear,eastTrack)));
`:''}    vec2 dp=max(abs(dFdx(P.xz)),abs(dFdy(P.xz)));
${paving&&!film&&!forest?`    // 692-2、695-0、698-0、701-2。灰の客席と茶の通路の間の両縁と桟。細線は遠くで平均化。
    if(northDining>0.){
      // RL-out22〜33。実写と集計点群どちらでも、客席の灰色は通路の茶よりわずかに暗い。
      float grey=northApron*northDining*(1.-max(leafCover,footpath));
      base*=mix(vec3(1.),vec3(1.),grey);
      futureSmooth=max(futureSmooth,grey);
    }
    // 690-0、691-0、692-1、693-0。北の店先から休憩棟の両脇、関西パビリオンの西まで続く、骨材の見える灰色の舗装。
    // 空中写真では、なめらかな床の188に対して160前後。東は関西パビリオンの西の壁の線まで。
    if(!mapped&&!measuredWest&&P.z< -207.&&P.x> -67.&&abs(P.y)<.08&&r>340.3){
      float reach=smoothstep(-playAA,playAA,min(r-340.42-marketWidth,270.5-.303*(P.z+207.5)-P.x))*smoothstep(-67.,-60.,P.x)
        *(1.-max(green,max(leafCover,footpath)));
      float near=1.-smoothstep(.006,.030,playAA),mid=1.-smoothstep(.02,.11,playAA);
      float chip=noise2(P.xz*97.)-.5,clump=noise2(P.xz*31.+7.)-.5,cloud=noise2(P.xz*.37)-.5;
      base*=1.+reach*(-.14+.27*chip*near+.12*clump*mid+.035*cloud);
      // 空中写真、689番（曇り）、施工記録の写真では敷石より青みのある灰色、春の動画ではほぼ無彩色。その間を採り、赤と青の比だけを合わせた。
      base*=mix(vec3(1.),vec3(.955,1.,1.03),reach);
      northDining=max(northDining,reach);northApron=max(northApron,reach);
    }
    if(marketWidth>0.){
      float u=r-marketRim;
      float edge=min(u,marketWidth-u);
      if(edge> -playAA){
        float mask=smoothstep(-playAA,playAA,edge);
        float lip=1.-smoothstep(.036-playAA,.036+playAA,edge);
        float bars=abs(fract((u-.036)/.021+.5)-.5);
        float grid=(.5-smoothstep(.12,.38,bars))*(1.-smoothstep(.003,.011,playAA));
        float ribs=abs(fract((u-.5*marketWidth)/.096+.5)-.5);
        float joint=(1.-smoothstep(.021,.064+playAA/.096,ribs))*(1.-smoothstep(.008,.04,playAA));
        float crossBar=0.;
        float cell=max(dp.x,dp.y);
        if(cell<.026){
          float arc=340.6*atan(P.x,-P.z);
          float wire=abs(fract(arc/.046+.5)-.5);
          crossBar=(1.-smoothstep(.04,.19,wire)-.23)*(1.-smoothstep(.006,.026,cell));
        }
        if(marketWidth>.3){
          // 実写690・691。円を横切る細い桟12.5mmごと、円に沿う棒4本が10cmごと、1枚1.0m、両側の受け枠43mm。
          float arc=340.6*atan(P.x,-P.z),fine=max(dp.x,dp.y);
          lip=1.-smoothstep(.043-playAA,.043+playAA,edge);
          float rod=abs(fract((u-.5*marketWidth)*10.)-.5)*.1,seam=abs(fract(arc)-.5);
          grid=(smoothstep(.20,.34,abs(fract(arc*80.)-.5))-.44)*(1.-smoothstep(.002,.007,fine));
          joint=(1.-smoothstep(.0025,.0035+playAA,rod))*.0035/(.0035+.35*playAA)+(1.-smoothstep(.004,.005+playAA,seam))*.005/(.005+.35*playAA);
          joint=min(joint,1.)*.8;
          crossBar=0.;
        }
        // 広い格子の明るさは、協会の実写690・691と来場者の写真（2025年8月、快晴）で、隣の細粒面との比がそろった値。青みは、砂色の面との比と、灰色の舗装との比の両方で合わせた。
        vec3 metal=(marketWidth>.3?vec3(.527,.556,.575):vec3(.340,.360,.372))*(1.+grid*(marketWidth>.3?1.25:.77)+joint*.34+crossBar*.24);
        base=mix(base,mix(metal,marketWidth>.3?vec3(.69,.722,.75):vec3(.69,.722,.75),lip),mask);
        eastDrain=max(eastDrain,mask);
        futureSmooth=max(futureSmooth,mask);
      }
    }
`:''}${film?`      // 370-0/2・制作写真22,29,34,47。印刷面に舗装の骨材や亀裂を描かず、目地だけを弱く残す。
      float pixel=max(dp.x,dp.y);
      float close=1.-smoothstep(.0015,.0075,pixel);
      float cloud=noise2(P.xz*14.2)*.042+(sampleGrit.r-.5)*.065;
      float grainInk=noise2(P.xz*273.)*.075+noise2(P.xz*101.)*.032;
      vec3 plane=normalize(cross(dFdx(P),dFdy(P)));
      n=normalize(mix(plane,n,.16));
      float printStock=luma(base);
      float through=P.y>9.?0.:.065*(printStock-.56);
      // 木床の上は木目を写し込まず、見える粒も小さい。露出の違いは残す。
      float rough=P.y>9.?.19:workPale>0.?.54:mix(.61,1.,max(chowa,kaze));
      base=col*(1.002+through+rough*(cloud+grainInk*close));
      if(wordTone>.0){
        // 視線が浅いほど空が白く返る。東の赤には下地の目地に沿う褪色がある。
        float glance=1.-smoothstep(.19,.65,abs(view.y));
        float fade=wordEast?.031+.408*glance:.074+.384*glance;
        float red=step(.2,col.r-col.g);
        if(wordEast){
          float rub=smoothstep(.567,.773,printStock+.066*cloud);
          fade+=.375*red*rub;
          base*=1.+.665*(printStock-.527);
        }
        vec3 wordLight=wordEast?vec3(.908,.814,1.):vec3(1.,.887,1.);
        base=mix(base,wordLight,wordTone*fade*(1.-after)*mix(.355,1.,red));
      }
      // 同じバスが制作08と07-03の正対で赤、513-2と514-2の水面を向いた斜視では桃色。
      if(P.z>243.&&P.z<258.&&P.x>203.&&P.x<221.&&ringway>.1&&P.y<.08){
        float glance=1.-smoothstep(.22,.59,abs(view.y));
        float coast=smoothstep(.13,.9,dot(-view.xz,vec2(.65,.76)));
        float haze=glance*(.164+.607*coast)*(1.-after);
        base=mix(base,vec3(.846,.839,1.),haze);
      }
      // 北東の白い花の中心・赤い顔。輪郭の白に映り込みが重なるのは遠くを見通す方向。
      if(P.x>157.&&P.x<188.&&P.z< -266.&&P.z> -301.&&P.y<.08&&ringway>.1){
        float edge=1.-smoothstep(.17,.432,abs(view.y));
        base=mix(base,vec3(.804,.831,1.),.418*edge*(1.-after));
      }
      if(workPale>0.&&col.b>col.r+.5&&abs(P.x)>320.&&abs(P.x)<445.)base.b*=1.31;
      gloss=.039;`:`    // 広場奥の敷き分けはカメラ距離で切らない。既存の各区画条件を含む外枠で早期に分岐。
${paving&&!film&&!forest?`
      // 東ゲートマーケットプレイス、協会VR 155-0・156-1/2。二方向からの逆投影で長い目地の間隔74〜74.4mm。
      // 案内所の敷材と通しで割る。屋根の直下でも点字ブロックと原地盤の高さは変えない。
      // 東の公式店は点字広場が正面レールの上端（26 mm）へ続く。建物内部は従来どおり field で分ける。
      if(!mapped&&!measuredWest&&abs(P.y)<.027&&P.x>534.&&P.x<600.&&P.z> -88.&&P.z< -27.){
        vec2 nearEast=P.xz-vec2(581.536,-41.62);
        vec2 aisle=mat2(-.6340814,-.7732663,.7732663,-.6340814)*nearEast;
        float x=aisle.x,z=aisle.y;
        // ガラス面と裏側の通路の位置で切り、建物の床仕上げには重ねない。
        float depth=min(z-25.56,35.8-z);
        float channel=min(min(x+8.975,7.17-x),z-7.53);
        float eastRow=min(min(x+.94,7.17-x),z+11.15);
        float opening=min(min(x-7.13,26.39-x),z-14.707);
        float field=min(min(x+21.,27.75-x),min(35.8-z,max(max(channel,eastRow),max(opening,depth))));
        vec2 g=mat2(.96,-.28,.28,.96)*(P.xz-vec2(500.,-85.6));
        vec2 dd=max(fwidth(g)*.50,vec2(.0002));
        float outer=smoothstep(-21.,-18.55,x)*(1.-smoothstep(26.36,27.75,x))*(1.-smoothstep(32.35,35.8,z));
        float edgeAA=min(.171,max(.002,max(dd.x,dd.y)));
        float cover=outer*smoothstep(-edgeAA,edgeAA,field);
        if(cover>0.){
          vec2 stepEast=vec2(.0753,.30);
          vec2 cell=g/stepEast;
          cell.y+=mod(floor(cell.x),4.)*.25;
          vec2 delta=(fract(cell+.5)-.5)*stepEast+.0019;
          vec2 a=(delta-dd)/stepEast,b=(delta+dd)/stepEast;
          vec2 grout=clamp(((floor(b)-floor(a))*.0038+min(fract(b)*stepEast,vec2(.0038))-min(fract(a)*stepEast,vec2(.0038)))/(2.*dd),.0,1.);
          float seam=grout.x+grout.y-grout.x*grout.y;
          float keep=1.-smoothstep(.012,.066,dd.x);
          float shade=woodSeed(floor(cell));
          float pale=smoothstep(.842,.938,shade);
          float variance=(.151*(woodSeed(floor(cell)+5.6)-.50)+.198*pale-.022)*keep;
          float chipGrain=noise2(g*141.)*(1.-smoothstep(.004,.019,max(dd.x,dd.y)));
          vec3 smallBlock=walkBlock*1.02*(1.+variance+.217*gritDelta.g+.153*chipGrain)*(1.-.343*seam);
          float strip=min(max(max(abs(x+7.167)-.107,z-26.3),7.79-z),abs(z-28.723+.004*x)-.238);
          float lip=1.-smoothstep(-edgeAA,edgeAA,strip);
          float line=1.-smoothstep(.003,.011+edgeAA,abs(fract(g.x*5.45+.5)-.5)*.183);
          smallBlock=mix(smallBlock,vec3(.380,.392,.408)*(.93+.12*sampleGrit.b-.115*line),lip);
          base=mix(base,smallBlock,cover);
          gateRows=max(gateRows,cover);
        }
      }
`:""}    bool westDistrict=P.x> -677.&&P.x< -562.&&P.z> -749.&&P.z< -547.;
    bool innerDistrict=P.x> -139.&&P.x<303.&&P.z> -125.4&&P.z<225.;
    bool windSouth=P.x> -730.&&P.x< -662.&&P.z> -589.&&P.z< -536.;
    // 西門〜球体前は視点を上げても路面の処理をカメラからの球面で切らない。
    bool westStreet=(P.x> -566.&&P.x< -260.&&P.z> -256.&&P.z< -112.)||(P.x> -755.&&P.x< -512.&&P.z> -362.&&P.z< -160.)||(P.x> -740.&&P.x< -395.&&P.z> -536.&&P.z< -160.);
    if(dist<95.||innerDistrict||westDistrict||windSouth||westStreet){
      float apron=abs(P.x)>421.?gatePavement(P,P.x>0.):0.;
      n=surfaceNormal(stoneNormal,road*1.364,n,cameraPosition-P,(.28-.191*ringway)*(1.-max(walkRise,max(playReach,eastRim)))*(1.-.842*apron)*(1.-roadEntry)*(1.-courseMix)*(1.-chowa-kaze)*(1.-smoothstep(34.,95.,dist)));
      float chip=.148+.193*footpath+.066*ringway;
      chip=mix(chip,.31,walkRise*(1.-max(footpath,max(courseMix,ringway))));
      vitrified=mix(vitrified,.101,walkRise*(1.-max(footpath,max(courseMix,ringway))));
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
      if(workStone>0.)chip=mix(chip,workStone,chowa);
${paving&&!film?`      chip=mix(chip,.485,eastTrack)*(1.-eastDrain);
      if(earthWear>0.)n=normalize(mix(n,vec3(.0,1.,.0),earthWear*.967));
      // 270-0/1/2/4、271-0/1/2。植込みの外側の砕石と、膜の縁まで続く細粒面。
${forest?'':`      if(windSouth&&!mapped&&!measuredWest&&abs(P.y)<.087){
        vec2 point=P.xz+vec2(579.94689,680.955632);
        float u=dot(point,vec2(-.83082827,-.55652887)),d=dot(point,vec2(-.55652887,.83082827));
        if(d>134.96&&d<180.02&&u>9.46&&u<57.3){
          float aa=clamp(.54*max(dp.x,dp.y),.0009,.16);
          float rim=d<154.57?(d<146.219?(d<145.55?(15.8480+0.2520947*(d-142.8050)):(16.5400+0.0179372*(d-145.5500))):(d<148.921?(16.5520-0.3800888*(d-146.2190)):(d<153.154?(15.5250+0.2622254*(d-148.9210)):(16.6350-0.0812147*(d-153.1540))))):(d<158.35?(d<157.268?(16.5200-0.3317272*(d-154.5700)):(15.6250-0.4112754*(d-157.2680))):(d<162.866?(15.1800+0.1640833*(d-158.3500)):(d<165.94?(15.9210-0.6070267*(d-162.8660)):(14.0550-1.1151961*(d-165.9400)))));
          // 樹列の北端と南端。点群の植込みの色が始まる側で止める。
          if(d<142.805)rim=d<140.5?13.70:d<141.7?13.70+1.3083*(d-140.5):15.27+.523*(d-141.7);
          if(d>167.98)rim=max(10.857,11.78-1.115*(d-167.98));
          float lateral=u-rim;
          float width=.258+.043*(1.-smoothstep(145.,147.,d))+.028*smoothstep(151.,154.,d)+.084*smoothstep(165.8,166.1,d);
          float band=1.-smoothstep(-aa,aa,max(max(140.5-d,d-169.0),max(lateral,-width-lateral)));
          // 同じ灰色の通りの奥まで。一つ前の区間と同じ敷材・見切り断面を使う。
          float crossToe=(157.70+.18*(u-19.445)-d)*.98418;
          float returnToe=(45.17-u+.3772*(162.3305-d))*.9356;
          float lip=min(u-19.445,min(crossToe,returnToe));
          // 269-3/4、271～273。柱脚の交点を通る4m目地。奥は暗線、右は屋根際、三角の植込みは除く。
          vec2 distMat=vec2(u-19.445,d-157.70);
          vec2 grid=mat2(.984333,-.176320,.176320,.984333)*distMat+vec2(.538,-1.816);
          // 植込みの先は点群でA35.5まで。両端の隅を実測区間で折り返す。
          float garden=min(min(grid.x-15.49,36.29-grid.x),min(grid.y-12.024,179.35-d));
          garden=min(garden,min(2.12*(grid.x-15.47)+12.43-grid.y,grid.y-12.98+1.65*(grid.x-15.49)));
          float upper=min(max(u-21.75,135.17-d),max(max(crossToe-2.24,19.445-u),u-45.78));
          upper=min(upper,max(45.68-u,160.49-d));
          float boundLeft=max(-width-lateral,10.857-u);
          float bounds=max(max(boundLeft,upper),max(max(d-179.781,u-56.916),garden));
          float lane=(1.-smoothstep(-aa,aa,bounds))*(1.-smoothstep(.02,.28,max(leafCover,green)));
          if(lane>0.){
            float fine=1.-smoothstep(.008,.028,aa);
            float grain=noise2(point*137.6)+.31*noise2(point*65.3);
            vec3 gray=walkFine*(1.+.136*gritDelta.r+.239*grain*fine);
            // 曲がりの赤みは石の混合色。日照や木陰は照明の段で扱う。
            vec3 gravel=vec3(.553,.512,.466)*(1.+.175*gritDelta.g);
            if(band>0.&&aa<.025){
              vec4 stone=cobble(point*1.14);
              float relief=(.74+.62*stone.y)*smoothstep(-.056,.034,stone.w);
              gravel*=1.062+(.52*(relief-.714)+.147*grain)*(1.-smoothstep(.006,.025,aa));
            }
            if(grid.x>-.65&&d>157.56){
              // 黒い線の実写半値幅は画素を含む。方向の違いを別々に積分する。
              vec2 slab=abs(fract(grid/4.00868+.5)-.5)*4.00868;
              float cut=min(max(slab.x,2.-grid.x),max(slab.y,2.-grid.y));
              float line=max(.0,min(cut+aa,.0068)-max(cut-aa,-.0068))/(2.*aa);
              gray*=1.-.535*line*smoothstep(-.42,-.22,grid.x);
            }
            float borderLine=min(abs(d-179.781),d>169.0?abs(u-10.857):1.);
            float slot=max(.0,min(borderLine+aa,.034)-max(borderLine-aa,-.034))/(2.*aa);
            gray*=1.-.64*slot;
            float white=smoothstep(-aa,aa,lip);
            if(white>0.){
              float pebble=1.;
              if(aa<.026&&lip>.16){
                vec4 rock=cobble(point*1.11);
                float fleck=.477+(.409+.343*rock.y)*smoothstep(-.052,.045,rock.w);
                pebble=mix(1.06+.42*(fleck-1.),1.,smoothstep(.009,.026,aa));
              }
              float along=lip==crossToe?(u-19.445)*1.01607+157.70:d;
              float seam=abs(fract((along-89.801)/.305+.5)-.5)*.305;
              float gap=(1.-smoothstep(.001,.006+aa,seam))*min(1.,.006/aa);
              // 247-1〜249-4・270-2・3・271-4。黄色い日差しを打ち消していた青みを外す。縁石は淡い灰色、砕石は白。
              vec3 border=vec3(.772,.768,.755)*(1.+.088*grain*fine-.42*gap);
              vec3 pale=vec3(.985,.975,.955)*(1.+.181*grain*fine)*pebble;
              gray=mix(gray,mix(border,pale,smoothstep(.178-aa,.178+aa,lip)),white);
            }
            // 通路の外に道路用の亀裂を出さず、植込み側では既設の地表を保つ。
            futureSmooth=max(futureSmooth,lane);
            // 既存の白膜から路面に戻る光の計算を折れの先にも通す。
            float skyReturn=1.-smoothstep(.24,13.56,max(.0,-lip));
            windBed=max(windBed,lane*skyReturn*(1.-band)*smoothstep(.35,.85,n.y));
            base=mix(base,gray,lane);
            base=mix(base,gravel,band*(1.-smoothstep(.02,.28,max(leafCover,green))));
            chip=mix(chip,.126,lane);
            vitrified=mix(vitrified,.114,lane);
            n=normalize(mix(n,vec3(0.,1.,0.),lane*.92*smoothstep(.45,.81,n.y)));
          }
        }
      }
      // 246〜252。格納庫の壁から海側の曲がりまで。柵内の黒い舗装、側溝、粒状歩道、建物際の順。
      if(!mapped&&!measuredWest&&P.x< -562.&&P.x> -669.&&P.z< -640.&&P.z> -749.&&abs(P.y)<.08){
        vec2 loc=P.xz+vec2(579.94689,680.955632);
        float u=dot(loc,vec2(-.83082827,-.55652887)),d=dot(loc,vec2(-.55652887,.83082827));
        float px=clamp(.67*max(dp.x,dp.y),.0011,.19);
        float fence=2.596+.0026*u;
        // 246-0～249-2。点群106断面の黒と灰の境。端部の板で既存の折れへ戻る。
        float run=clamp(min(u-4.37,56.27-u)*2.,0.,1.);
        fence+=run*(2.389546+.0041582*u-fence);
        float ramp=max(max(18.98-u,u-32.28),max(8.87-d,d-14.59));
        float nearWall=max(max(32.28-u,u-54.55),max(7.63-d,d-14.6));
        float side=max(max(54.45-u,u-56.72),14.27-d);
        float bed=length(vec2((u-13.86)*.89,d-13.25))-2.475;
        float garden=min(bed,max(abs(u-13.86)-2.78,13.25-d));
        float frontage=max(2.98-u,u-67.84);
        float north=max(frontage,max(fence-d,d-(u<18.98?17.38:14.57)));
        float south=max(max(54.46-u,u-67.84),12.21-d);
        float limit=min(north,south);
        float approach=1.-smoothstep(-px,px,max(limit,-garden));
        approach*=1.-smoothstep(40.8,44.6,d);
        if(d>14.5&&u<19.)approach*=1.-smoothstep(14.5,17.36,d);
        float apron=max(max(-.29-u,u-68.28),max(-30.5-d,d-fence));
        float inset=max(max(2.66-u,u-3.18),max(2.36-d,d-14.62));
        float dark=max(1.-smoothstep(-px,px,min(apron,max(max(.12-u,u-2.77),max(-.1-d,d-8.0)))),1.-smoothstep(-px,px,inset));
        dark*=smoothstep(-30.44,-26.4,d);
        float field=max(dark,approach);
        // 駐機面と側溝の共有辺。色はdarkで渡し、下地の被覆は歩道の両端だけでぼかす。
        if(abs(d-fence)<px)field=max(field,1.-smoothstep(-px,px,frontage));
        if(field>0.){
          float fine=1.-smoothstep(.005,.024,px);
          float grit=noise2(loc*174.3)+.414*noise2(loc*61.4);
          float dust=.897+.124*sampleGrit.r+.056*sampleGrit.b;
          float wall=1.-smoothstep(-px,px,min(min(nearWall,ramp),side));
          float cut=1.-smoothstep(-px,px,abs(d-fence-.54)-.54);
          cut*=1.-smoothstep(56.93,57.14,u);
          float moduleU=(u-3.277136)/2.004347;
          float edgeU=abs(fract(moduleU+.5)-.5)*2.004347;
          float seam=abs(fract(4.*moduleU+.5)-.5)*.501087;
          float across=d-fence-.54;
          float joint=(1.-smoothstep(.0,.007+px,seam))*min(1.,.006/px);
          float paired=min(.501087-edgeU,.49-abs(across));
          float outline=(1.-smoothstep(.001,.005+px,abs(paired)))*min(1.,.0045/px);
          joint=max(joint*(1.-smoothstep(.49-px,.49+px,abs(across))),outline);
          vec3 mass=walkFine*(dust+.214*grit*fine);
          vec3 slab=vec3(.832,.827,.814)*(dust+.096*grit*fine);
          float pitch=u>54.46?d-14.46:u-32.28;
          float s=abs(fract(pitch/2.+.5)-.5)*2.;
          float line=(1.-smoothstep(.0,.009+px,s))*min(1.,.008/px);
          mass=mix(mass,slab*(1.-.177*line),wall);
          mass=mix(mass,vec3(.748,.744,.732)*dust*(1.-.275*joint),cut);
          // 同じ側帯の10か所。2枚組の片側に入り、左・右で異なる。格子の外枠と床の継ぎ目を共有。
          if(cut>0.){
            float center=u<6.?3.04:3.277136+2.004347*(floor((u-6.)/10.021737)*5.+(mod(u-6.,10.021737)<5.3?2.875:5.125));
            float delta=u-center;
            float cover=max(abs(delta)-.246,abs(across)-.492);
            float frame=1.-smoothstep(-px,px,cover);
            if(frame>0.){
              // 247-1・248-1は3列。横桟の間隔は約100mm。列内の細い桟の幅と本数は近似。
              float group=abs(fract(delta/.14+.5)-.5)*.14;
              float lengthwise=abs(fract(across/.098)-.5)*.098;
              float lath=abs(fract((delta+.07)/.0175)-.5)*.0175;
              float hole=1.-smoothstep(-px,px,max(max(group-.058,abs(delta)-.198),lengthwise-.041));
              float channel=1.-smoothstep(.003,.007+px,lath);
              channel=mix(channel,.574,smoothstep(.003,.0088,px));
              hole=mix(hole,.55,smoothstep(.012,.052,px));
              float brightness=.39+.502*(1.-channel*hole);
              mass=mix(mass,vec3(.728,.735,.735)*brightness*dust,frame);
            }
          }
          vec3 pitchBlack=vec3(.268,.262,.262)*(dust+.64*grit*fine);
          // 06OC95663Eほか、二つの円の内外を個別に当てる。中央の広場側の白い文字をここで重ねない。
          bool west=u>30.76;
          float radius=length(vec2(u,d)-(west?vec2(43.1964,-16.0681):vec2(18.3283,-16.1336)));
          float white=1.-smoothstep(.149-px,.149+px,abs(radius-(west?6.3413:6.3547)));
          float orange=(1.-smoothstep(.067-px,.067+px,abs(radius-(west?9.2403:9.259))))*min(1.,.11/px);
          pitchBlack=mix(pitchBlack,vec3(.728,.745,.813)*dust,white);
          pitchBlack=mix(pitchBlack,vec3(.88,.53,.17)*dust,orange);
          float tip=max(max(57.18-u,u-68.28),max(.82-.425*(u-57.18)-d,d-fence+.28));
          pitchBlack=mix(pitchBlack,slab,1.-smoothstep(-px,px,tip));
          base=mix(base,mix(mass,pitchBlack,dark),field);
          n=normalize(mix(n,vec3(.0,1.,.0),field*.929));
          chip=mix(chip,mix(.24,.093,max(wall,dark)),field);
          vitrified=mix(vitrified,.128,field);
          futureSmooth=max(futureSmooth,field);
        }
      }
      // Kaze-08〜17。格納庫側の既存の歩道から続く灰色の粒状路面。立体・植樹面と同じ位置に板を重ねない。
      if(!mapped&&!measuredWest&&P.x> -677.&&P.x< -581.&&P.z> -683.&&P.z< -547.&&(abs(P.y)<.281||
         (P.y>=.281&&P.y<.46&&P.x> -644.&&P.x< -626.&&P.z> -607.))){
        vec2 loc=P.xz+vec2(579.94689,680.955632);
        float u=dot(loc,vec2(-.83082827,-.55652887)),d=dot(loc,vec2(-.55652887,.83082827));
        float px=clamp(.67*max(dp.x,dp.y),.0011,.19);
        float edgeWind=max(max(-6.9-u,u-22.92),max(14.48-d,d-104.8));
        // 8月15日の像とガラス戸の足元。写真から照射範囲を近似。膜には弱い色を返す。
        if(d>79.&&d<103.&&u>3.&&u<23.){
          vec2 ray=vec2((u-13.96)*.116,(d-93.31)*.142);
          float lamp=pow(max(0.,1.-dot(ray,ray)),1.42);
          float footing=1.-smoothstep(.48,2.68,distance(vec2((u-14.1)*1.36,d-93.54),vec2(0.)));
          float shade=1.-.66*footing;
          float frame=(1.-smoothstep(1.95,5.22,abs(d-90.14)))*smoothstep(14.,21.4,u);
          float edgeLit=(1.-smoothstep(.1,4.86,abs(u-20.18)))*smoothstep(79.,85.,d)*(1.-smoothstep(97.,103.,d));
          windGlow=vec3(.848,.592,.396)*lamp*shade+vec3(.789,.596,.404)*frame+vec3(.413,.299,.393)*edgeLit;
          windGlow*=1.-smoothstep(22.35,22.97,u);
        }
        float field=(1.-smoothstep(-px,px,edgeWind))*(1.-smoothstep(101.86,104.74,d));
        // 262-1、263〜267。開口から黄土の縁、白膜下の砂利へ。路面作品の区画は既存のまま。
        if(d>101.85){
          float entry=smoothstep(-5.27,-3.5,u)*(1.-smoothstep(8.62,10.55,u));
          // 263-3・264-1/2。植え込み2か所は実測の外端で除く。作品の既存仕上げを保持。
          float northBed=length(vec2((u-14.7)*.399,(d-103.2)*.166));
          float nextBed=length(vec2((u-14.38-.154*(d-118.))* .367,(d-118.5)*.185));
          float lane=smoothstep(-1.3,.2,u)*(1.-smoothstep(20.99,21.56,u));
          lane*=smoothstep(.92,1.06,min(northBed,nextBed));
          lane*=1.-smoothstep(135.,135.34,d);
          float walk=smoothstep(-3.32,-1.75,u)*(1.-smoothstep(8.12,8.53,u));
          walk*=1.-smoothstep(155.2,157.91,d);
          walk=max(walk,(1.-smoothstep(137.6,140.5,d))*smoothstep(.65,1.22,u)*(1.-smoothstep(12.,13.,u)));
          field=max(field,max(entry*(1.-smoothstep(112.6,114.95,d)),max(lane,walk)));
          field*=1.-kaze*smoothstep(116.,118.,d)*(1.-smoothstep(17.8,18.64,u));
        }
        if(u<3.18)field*=smoothstep(14.61,16.5,d);
        // 北のトイレ3棟の前は壁の足元まで同じ舗装。ぼやけた植栽の表で元の茶色い地面が透けるのを防ぐ。254-0・1、動画5cysqVELsW8の28秒。
        field*=1.-smoothstep(.02,.28,max(leafCover,green))*(d>22.&&d<46.&&u> -8.&&u<7.6?0.:1.);
        if(field>0.){
          float fine=1.-smoothstep(.004,.028,px);
          float grit=noise2(loc*153.)+.37*noise2(loc*54.7);
          float dust=.897+.124*sampleGrit.r+.056*sampleGrit.b;
          vec3 mass=walkFine*(dust+.337*grit*fine);
          // 259-0/4、262-1。木の壁側の薄茶の歩道は灰色との見切りから。
          float endSand=4.81+.046*smoothstep(101.49,102.55,d)+.215*smoothstep(116.,127.,d);
          float canvas=1.-smoothstep(-px,px,max(u-endSand,max(87.70-d,d-136.67)));
          if(canvas>0.){
            vec3 sand=vec3(.572,.540,.529)*(dust+.139*grit*fine);
            // 259-0/4。赤褐色の粗い区画、砂状の区画、列柵前の淡茶。仮設の網や支柱は別。
            if(d<94.12){
              float rag=noise2(loc*8.1);
              float rough=1.-smoothstep(90.17-px,90.36+px,d+.13*rag);
              // 262-0と259-0。淡茶の端の褐色の帯。砂がかぶった側は明瞭な直線にならない。
              float rim=1.-smoothstep(93.9-px,93.9+px,d);
              float strip=smoothstep(93.49-px,93.67+px,d+.091*rag)*smoothstep(1.24,1.46,u);
              vec3 ochre=vec3(.659,.546,.535)*(dust+.12*rag+.49*grit*fine);
              float chipShade=1.+.23*rag+.36*grit*fine;
              if(px<.039&&rough+strip>0.){
                vec4 bit=cobble(vec2(u*1.21,d*.78));
                chipShade+=((.68+.56*bit.y)*smoothstep(-.052,.043,bit.w)-.79)*(1.-smoothstep(.009,.039,px));
              }
              vec3 fill=mix(ochre,vec3(.389,.299,.346)*chipShade,rough);
              sand=mix(sand,mix(fill,vec3(.469,.337,.32)*chipShade,strip),rim);
            }
            // 263-1。通りに直角に走る細い目地。d方向約57mm。長手周期は概算。
            if(d>104.&&d<116.12&&px<.031){
              float row=(d-116.)/.057;
              vec2 coord=vec2((u-endSand)/.269+.5*mod(floor(row),2.),row);
              vec2 joint=abs(fract(coord+.5)-.5)*vec2(.269,.057);
              float line=(1.-smoothstep(.0006,.0025+px,min(joint.x,joint.y)))*min(1.,.004/px);
              float strength=smoothstep(104.,106.5,d)*(1.-smoothstep(.009,.031,px));
              sand*=1.+strength*(.112*noise2(floor(coord)*1.51)-.43*line);
            }
            // 263-2、266-3/4。黄土の細粒と小片。敷材に投影された列柵の影は含めない。
            if(d>115.8){
              float rag=noise2(loc*8.1);
              float ochre=smoothstep(115.97-px,116.11+px,d+.08*rag);
              sand=mix(sand,vec3(.530,.487,.460)*(dust+.104*rag+.32*grit*fine),ochre);
            }
            // 263-1の淡茶。既設の開口で色を接続。
            sand*=1.-.074*smoothstep(104.,108.,d)*(1.-smoothstep(115.88,116.16,d));
            mass=mix(mass,sand,canvas);
          }
          // 254-0と258-3、入口ごとに円弧の実測値が異なる。板の長手は街路とほぼ直角。
          float small=length(vec2(u+.3464,d-30.0659))-3.545;
          float large=max(length(vec2(u+8.5882,d-62.7769))-13.7071,54.91-d);
          float deck=1.-smoothstep(-px,px,min(small,large));
          if(deck>0.){
            // 正射化した板目の周期は北側147mm、南側155mm前後。開口の支柱や植込みは別。
            float pitch=d<40.?.147:.155;
            float row=d/pitch;
            float gap=1.-smoothstep(.001,.0035+px,abs(fract(row+.5)-.5)*pitch);
            float joint=gap*min(1.,.004/px);
            float board=noise2(vec2(u*.058,floor(row)*1.73));
            float grain=sampleGrit.g-.5;
            // 254-0と254-1。北は正面の白い膜を望む端まで、板面の赤みと一枚ごとの明暗差が小さい。
            vec3 finish=d<40.?vec3(.303,.302,.306):vec3(.304,.285,.324);
            float variation=d<40.?.123:.24;
            mass=mix(mass,finish*(.965+variation*board+.11*grain*fine-.53*joint),deck);
          }
          // 255-0/1。蛇籠の足元から主線へ出る暗い石。点群での円弧と実写の外周を照合。蓋を描き込まない。
          vec2 cone=vec2(u-4.3222,d-49.6543);
          if(dot(cone,cone)<4.84){
            float clast=noise2(loc*11.3);
            float extent=length(cone)-1.9838+.036*clast;
            float rock=1.-smoothstep(-px,px,extent);
            float grain=noise2(vec2(u+d,u-d)*30.1);
            if(px<.033){
              vec4 stone=cobble(loc*.51);
              grain+=((.87+stone.y*.62)*smoothstep(-.064,.04,stone.w)-.73)*(1.-smoothstep(.01,.033,px));
            }
            vec3 dark=vec3(.301,.303,.339)*(.942+(.57*clast+.4*grain+.237*grit)*fine);
            mass=mix(mass,dark,rock);
          }
          // 253-1/2、257-1、260-2/3、261-4。白い砕石と長い縁、扉へ寄る小割、戸口の濃い床。
          float toe=19.51-.065*clamp((d-102.12)/5.,0.,1.);
          float shoulder=smoothstep(toe-px,toe+px,u);
          if(shoulder>0.){
            windBed=shoulder*field*smoothstep(.4,.89,n.y);
            // 260-2と261-4。管の切れ目の間に幅6枚、奥行き4枚と端の小割。外壁に接する両脇は既設範囲を維持。
            float door=abs(d-90.56);
            float entrance=1.-smoothstep(.915-px,.915+px,door);
            float threshold=1.-smoothstep(3.49-px,3.49+px,abs(d-90.72));
            float curb=1.-smoothstep(toe+.174-px,toe+.174+px,u+.079*entrance);
            float seam=abs(fract((d-(door<.915?89.645:89.801))/.305+.5)-.5)*.305;
            float joint=(1.-smoothstep(.001,.006+px,seam))*min(1.,.006/px);
            vec3 kerb=vec3(.772,.768,.755)*(dust+.082*grit*fine-.42*joint);
            // 253-2、261-3。砕石にかかる光と暗い隙間。路面から上がる一段の側面は別の明度にする。
            float stone=1.;
            if(px<.025&&curb<.999&&entrance<.999){
              vec4 peb=cobble(loc*1.11);
              float bit=.477+(.409+.343*peb.y)*smoothstep(-.052,.045,peb.w);
              stone=mix(1.06+.42*(bit-1.),1.,smoothstep(.009,.025,px));
            }
            float upright=1.-smoothstep(.22,.78,n.y);
            windBed+=field*curb*upright*2.09;
            shoulder=max(shoulder,upright*curb);
            vec3 gravel=vec3(.985,.975,.955)*(dust+.181*grit*fine)*stone;
            vec3 apron=mix(gravel,kerb,curb);
            vec2 grid=abs(fract((vec2(u-21.,d-90.56))/.305+.5)-.5)*.305;
            float edge=(1.-smoothstep(.001,.005+px,min(grid.x,grid.y)))*min(1.,.005/px);
            apron=mix(apron,vec3(.774,.771,.84)*(dust-.276*edge+.078*grit*fine),entrance*(1.-curb));
            apron=mix(apron,vec3(.484,.456,.515)*(dust+.093*grit*fine),threshold*smoothstep(21.-px,21.+px,u));
            mass=mix(mass,apron,shoulder);
          }
          // 259-1/2/3、262-0/1。誘導帯の両側で種類が異なる。灰色の床面で直接刻む。
          if(d>84.47&&d<96.14&&u>7.3&&u<11.57){
            float au=clamp(.5*fwidth(u),.0005,.19),ad=clamp(.5*fwidth(d),.0005,.19);
            if(u>10.4){
              // 06OC95674A・3A。二つの角枠と6区間。途切れている場所をつながない。
              float dd=min(min(abs(d-85.5975)-.845,abs(d-87.6)-.5075),
                       min(min(abs(d-89.605)-.5025,abs(d-91.6075)-.515),min(abs(d-93.595)-.4975,abs(d-95.53)-.3525)));
              float ax=d<86.85?10.9625:d<88.6?10.9525:d<90.6?10.9475:10.9425;
              float dx=abs(u-ax);
              float cover=clamp((min(dx+au,.0455)-max(dx-au,-.0455))/(2.*au),0.,1.)*(1.-smoothstep(-ad,ad,dd));
              float axEnd=d<90.?10.972:10.952;
              float edge=max(abs(u-axEnd)-.346,min(abs(d-85.097),abs(d-95.53))-.348);
              float sm=max(au,ad);
              float rim=clamp((min(edge+sm,.005)-max(edge-sm,-.005))/(2.*sm),0.,1.);
              mass=mix(mass,vec3(.146,.138,.149)*dust,rim);
              float rails=1.-smoothstep(.001,.004+au,abs(dx-.014));
              rails*=min(1.,.003/au);
              mass=mix(mass,vec3(.073,.071,.080)*(.92+.16*grit*fine)+.121*rails,cover);
            }else if(u<8.69&&d>92.86&&d<94.21){
              // 262-0の太い横桟7本。細桟は投影後1画素未満で面積平均に戻す。
              vec2 e=vec2(u-8.022,d-93.548);
              float sm=max(au,ad);
              float edge=max(abs(e.x),abs(e.y));
              float surround=1.-smoothstep(.459-sm,.459+sm,edge);
              mass=mix(mass,vec3(.524,.447,.393)*(dust+.185*grit*fine),surround);
              float plate=1.-smoothstep(.363-sm,.363+sm,edge);
              float rods=abs(fract(e.y/.0151+.5)-.5)*.0151;
              float longBar=clamp((min(rods+ad,.0029)-max(rods-ad,-.0029))/(2.*ad),0.,1.);
              longBar=mix(longBar,.3841,smoothstep(.003,.00755,ad));
              float bars=abs(fract(e.x/.101+.5)-.5)*.101;
              float crossBar=clamp((min(bars+au,.0059)-max(bars-au,-.0059))/(2.*au),0.,1.);
              crossBar=mix(crossBar,.1168,smoothstep(.026,.05,au));
              float closed=max(crossBar,longBar);
              closed=mix(closed,.21,smoothstep(.35-sm,.35+sm,edge));
              mass=mix(mass,mix(vec3(.108,.121,.135),vec3(.636,.651,.639),closed),plate);
            }
          }
          mass*=1.-.081*smoothstep(104.,108.,d)*(1.-max(canvas,shoulder));
          base=mix(base,mass,field);
          n=normalize(mix(n,vec3(.0,1.,.0),field*.945*smoothstep(.4,.89,n.y)));
          chip=mix(chip,mix(.209,.092,max(deck,shoulder)),field);
          vitrified=mix(vitrified,mix(.105,.295,deck),field);
          futureSmooth=max(futureSmooth,field);
        }
      }`}
${paving&&!film&&!forest?hikariNorth:'      float northShade=1.;'}
      // 181-0〜4、182-0〜4。コモンズ側の小割と案内台前で折れる粒状舗装。端は俯瞰の測線。
      if(woodland.r>0.||woodland.b>0.||(P.x>85.5&&P.x<122.5&&P.z> -105.&&P.z< -70.8&&P.y<.093)){
        float x=P.x,z=P.z;
        float west=1.-smoothstep(99.86,102.87,x);
        float useRoad=smoothstep(85.5,90.6,x)*smoothstep(-105.,-103.52,z)*(1.-smoothstep(-74.89,-70.8,z));
        useRoad*=1.-smoothstep(115.19,122.5,x);
        useRoad*=1.-smoothstep(.024,.093,P.y);
        useRoad*=1.-smoothstep(.02,.28,max(leafCover,green));
        float endZ=-87.07+.165*(x-108.);
        float westArm=west;
        float reach=westArm+(1.-westArm)*(1.-smoothstep(endZ-1.16,endZ+.19,z));
        useRoad*=reach;
        float joinRoad=woodland.r*(1.-max(leafCover,footpath));
        useRoad=max(useRoad,joinRoad);
        if(useRoad>.0){
          float px=clamp(.62*max(dp.x,dp.y),.0009,.074);
          float fine=1.-smoothstep(.003,.018,px);
          float grain=noise2(P.xz*131.)*fine;
          vec2 e=z< -87.8?vec2(.95882,.28401):vec2(.98325,.18224);
          vec2 uv=vec2(dot(P.xz,e)/.078,dot(P.xz,vec2(-e.y,e.x))/.311);
          uv.y+=.25*mod(floor(uv.x)*3.,4.);
          vec2 seam=abs(fract(uv+.5)-.5)*vec2(.078,.311);
          float div=(1.-smoothstep(.0016-px,.0016+px,min(seam.x,seam.y)))*min(1.,.005/px);
          float key=fract(39.871*fract(dot(floor(uv),vec2(.081941,.033784))));
          vec3 unit=walkBlock*(.885+.111*key+.114*sampleGrit.r+.137*grain)*(1.-.30*div);
          if(joinRoad>0.)unit=woodsUnit(unit,floor(uv),px,div,joinRoad*(1.-smoothstep(85.5,90.6,x)));
          float path=x<100.699?-88.791-.694*(x-98.605):x<104.951?-90.244-.379*(x-100.699):x<107.183?-91.855-.0932*(x-104.951):-92.063-.446*(x-107.183);
          float coarse=smoothstep(path-px,path+px,z)*smoothstep(98.41,98.65,x)*(1.-smoothstep(110.42,111.95,x));
          coarse*=1.-smoothstep(-89.22,-88.48,z);
          vec3 stone=walkFine*(1.+.187*gritDelta.r+.097*gritDelta.b+.468*grain);
          vec3 finish=mix(unit,stone,coarse);
          base=mix(base,finish*(1.+rain*.12),useRoad);
          chip=mix(chip,mix(.067,.37,coarse),useRoad);
          vitrified=mix(vitrified,.128,useRoad);
          futureSmooth=max(futureSmooth,useRoad);
        }
        if(woodland.b>0.){
          float cover=woodland.b*(1.-max(leafCover,footpath));
          base=mix(base,woodsPebbles(P.xz,max(dp.x,dp.y),woodland.g),cover);
          chip*=1.-cover;
          vitrified=mix(vitrified,.046,cover);
        }
      }
      // 188-0/2、189-0/4、190-2/3。分岐から木格子前へ。実測範囲の端は周囲に戻す。
${forest?'':`      if(P.x>203.2&&P.x<298.7&&P.z> -125.4&&P.z< -81.2&&P.y<.091){
        vec2 p=P.xz-vec2(214.94,-94.1);
        float x=P.x,z=P.z;
        float s=dot(p,vec2(.947588,-.319496)),d=dot(p,vec2(.319496,.947588));
        float north=x<216.?-101.8-.208*(x-210.):x<225.?-103.048-.496*(x-216.):
          x<244.?-107.512-.062*(x-225.):-108.69+.104*(x-244.);
        float south=x<218.?-83.16+.07*(x-218.):x<235.?-83.16-.269*(x-218.):
          x<251.?-87.733-.046*(x-235.):-88.469-.25*(x-251.);
        // 190-0/1から191-0/1。木格子の裾の砂利と小割。上部の樹木と照明は動かさない。
        float garden=z-north;
        if(x>242.6){
          float a=max((z+107.38+.073*(x-247.))*.997,(z+108.11+.251*(x-257.))*.97);
          a=max(a,(z+108.863+.343*(x-260.))*.946);
          a=max(a,(z+111.264+.675*(x-267.))*.829);
          a=max(a,(z+113.289+1.263*(x-270.))*.621);
          a=max(a,(x-272.2+.386*(z+116.068))*.933);
          a=max(a,(x-273.47+.119*(z+119.358))*.993);
          a=max(a,x-273.88-.21*(z+122.8));
          garden=mix(garden,a,smoothstep(242.6,246.16,x));
          south=mix(south,-85.4+.152*(x-267.),smoothstep(251.53,266.39,x));
          // 193-0、3、4の実写の境。地図の脇、手前の角、木の衝立前で向きが変わる。
          if(x>248.3&&x<269.3){
            float join=smoothstep(248.3,251.04,x)*(1.-smoothstep(266.13,269.3,x));
            float edge=x<253.26?-88.55+.422*(x-253.26):x<255.47?-88.55+.286*(x-253.26):
              x<257.4?-87.918:x<259.96?-87.918+.224*(x-257.4):-87.345-.034*(x-259.96);
            south=mix(south,edge+1.02,join);
          }
        }
        float hedge=smoothstep(245.,248.,x);
        float spread=smoothstep(-1.35,.78,south-z)*smoothstep(203.2,207.31,x);
        spread*=smoothstep(-125.4,-123.53,z)*(1.-smoothstep(-82.34,-81.2,z));
        spread*=mix(smoothstep(-1.35,.78,garden),smoothstep(-3.21,-2.07,garden),hedge);
        // 191-2。既設の表土はbanks.jsのまま。リング直下は最初の柱列に戻す。
        if(x>260.1&&z< -109.97)spread*=smoothstep(-.611,-.284,garden);
        spread*=1.-smoothstep(305.92,308.01,r);
        spread*=(1.-smoothstep(.028,.091,P.y))*(1.-smoothstep(.028,.269,max(leafCover,green)));
        if(spread>.0){
          // 15方向の短辺の周期。角度は断続する排水線と異なる。
          float px=clamp(.62*max(dp.x,dp.y),.0009,.074);
          vec2 e=vec2(.9563,.2924);
          vec2 uv=vec2(dot(p,e)/.077,dot(p,vec2(-e.y,e.x))/.309);
          uv.y+=.25*mod(floor(uv.x)*3.,4.);
          vec2 seam=abs(fract(uv+.5)-.5)*vec2(.077,.309);
          float joint=(1.-smoothstep(.0016-px,.0016+px,min(seam.x,seam.y)))*min(1.,.0048/px);
          float grain=noise2(P.xz*127.)*(1.-smoothstep(.003,.018,px));
          vec2 id=floor(uv);
          float key=fract(47.34*fract(dot(id,vec2(.06711,.005837))+.0237*mod(id.x*id.y,19.)));
          vec3 unit=walkBlock*(.81+.256*key+(.5-key)*.048*smoothstep(255.,267.,x)+.134*sampleGrit.r+.153*grain)*(1.-.371*joint);
          unit*=northShade;
          // 分岐直下と灯柱前で読める格子の割込み。遮蔽で追えない中間は足さない。
          float gap=2.,crossing=2.;
          if(s> -7.2&&s<16.14){
            gap=s<1.?abs(s-.072)-.522:min(abs(s-6.197)-.488,abs(s-8.128)-.502);
            if(s< -1.0)gap=min(abs(s+2.046)-.534,abs(s+4.62)-.533);
            if(s>9.1)gap=min(abs(s-10.043)-.516,min(abs(s-12.061)-.506,min(abs(s-14.028)-.494,abs(s-15.568)-.244)));
            crossing=d-mix(.957,.903,smoothstep(1.,5.5,s));
          }else if(s>36.88&&s<48.5){
            gap=min(abs(s-42.143)-.482,abs(s-40.113)-.502);
            if(s<39.2)gap=abs(s-38.134)-.488;
            if(s>43.)gap=min(abs(s-44.023)-.462,min(abs(s-45.913)-.458,abs(s-47.916)-.461));
            crossing=d-9.301;
          }else if(s>22.8&&s<24.1){
            gap=abs(s-23.432)-.426;
            crossing=d-9.264;
          }
          if(gap<px&&abs(crossing)<px+.021){
            float strip=(1.-smoothstep(-px,px,max(gap,abs(crossing)-.019)))*min(1.,.032/px);
            float bars=smoothstep(.27,.48,abs(fract(crossing*77.)-.5))*(1.-smoothstep(.002,.011,px));
            unit*=1.-strip*(.539-.319*bars);
          }
          if(x>245.){
            float gravel=hedge*(1.-smoothstep(-px,px,garden));
            float grit=noise2(P.xz*65.);
            vec3 stone=vec3(.593,.493,.474)*(.697+.348*sampleGrit.r+.201*grit+.516*grain);
            unit=mix(unit,stone,gravel);
            // 191-2・192-3。3本の放射断面で赤青差が変わる半径302.5〜302.7m。
            float walk=smoothstep(-px,px,r-302.57);
            // 191-2から470-3へ向かう同じ細粒の通路。灰色の灯影は日照に従う。
            vec3 roadTone=ringFine*(.875+.173*sampleGrit.g+.057*grit+.24*grain);
            unit=mix(unit,roadTone,walk);
          }
          base=mix(base,unit*(1.+rain*.118),spread);
          chip=mix(chip,.068,spread);
          vitrified=mix(vitrified,.159,spread);
          futureSmooth=max(futureSmooth,spread);
        }
      }
      // 217-0・4、218-1。茅葺の外構。樽の列と入口を基準に長辺を通路側へ向ける。
      if(P.x> -73.5&&P.x< -39.6&&P.z>37.1&&P.z<54.6&&abs(P.y)<.071){
        vec2 q=P.xz-vec2(-53.232033,47.4823);
        vec2 st=vec2(.526975*q.x-.849881*q.y,.849881*q.x+.526975*q.y);
        float x=P.x,z=P.z,mart=.85258*(x+37.692)+.5226*(z-35.604);
        float stop=z<52.231?mart+.807:x+48.83+.72*(z-52.231);
        float side=min(-stop,54.42+.235*(x+50.406)-z);
        float aa=clamp(.51*max(dp.x,dp.y),.001,.092);
        float apron=smoothstep(-aa,aa,side)*max(smoothstep(-.093,.015,st.y),smoothstep(48.22,48.46,z-.235*(x+50.406)));
        apron*=smoothstep(-73.45,-70.38,x)*smoothstep(37.12,38.77,z);
        apron*=1.-smoothstep(.018,.18,max(green,leafCover));
        if(apron>.0){
          vec2 cell=(st-vec2(1.74,.08))/vec2(.15,.30);
          float key=fract(sin(dot(floor(cell),vec2(13.152,41.623)))*1379.176);
          vec2 gap=abs(fract(cell+.5)-.5)*vec2(.15,.30);
          vec2 spread=max(.52*fwidth(st),vec2(.0001));
          vec2 seam=(1.-smoothstep(max(vec2(0.),.00175-spread),.0024+spread,gap))*min(vec2(1.),.0025/spread);
          float tone=.918+.154*sampleGrit.r+.117*(key-.5)*(1.-smoothstep(.025,.092,aa))-.43*max(seam.x,seam.y);
          base=mix(base,vec3(.563,.524,.55)*tone,apron);
          chip=mix(chip,.077,apron);
          vitrified=mix(vitrified,.155,apron);
          // 217-0・1。既存の散乱光を軒下にも。日向と夜間は加算しない。
          workPale=max(workPale,.792*apron);
          futureSmooth=max(futureSmooth,apron);
        }
      }
${paving&&!film&&!forest?savingPaving:''}
${paving&&!film?forestPaving:''}
      // 204-2・205-3・206-3。茅葺の南の細粒面と小割との見切り。06OC95980C・981C。
      if(P.x< -49.8&&P.x> -75.3&&P.z>48.37&&P.z<72.0&&abs(P.y)<.071){
        vec2 side=P.xz-vec2(-50.406,54.42);
        float north=side.y-.235*side.x;
        float east=-side.x-.302*min(11.57,side.y)-.078*max(.0,side.y-11.57);
        float south=71.644+.245*(P.x+53.)-P.z;
        float aa=clamp(.52*max(dp.x,dp.y),.001,.077);
        float part=smoothstep(-aa,aa,min(east,min(north,south)))*smoothstep(-75.3,-72.43,P.x);
        part*=1.-smoothstep(.018,.184,max(leafCover,green));
        float grit=noise2(P.xz*132.)-.5;
        vec3 gray=walkFine*(1.+.205*gritDelta.r+.232*grit*(1.-smoothstep(.004,.027,aa)));
        base=mix(base,gray*(1.+rain*.078),part);
        chip=mix(chip,.091,part);
        vitrified=mix(vitrified,.129,part);
        futureSmooth=max(futureSmooth,part);
      }
      // X06。219-0・220-1・221-0の真砂土。北端は二段折れ、東は通りに沿って南へ少し開く。
      if(P.x> -78.1&&P.x< -55.16&&P.z>65.1&&P.z<103.67&&abs(P.y)<.071){
        float x=P.x,z=P.z;
        float halfW=.214;
        float east=-55.742-.0265*(z-73.)-x;
        float north=(z-69.821-.245*(x+60.57))*.9713;
        float south=102.668+.021*(x+57.)-z;
        float reach=x+60.57;
        float kink=(z-69.821-1.82*reach)*.4815;
        float inner=(z-71.642-.245*(x+59.57))*.9713;
        float across=max(inner,min(kink,north));
        float side=min(east,min(north,south));
        float aa=clamp(.47*max(dp.x,dp.y),.001,.081);
        float blend=smoothstep(-aa,aa,side+halfW)*smoothstep(-78.07,-75.3,x);
        blend*=1.-smoothstep(.018,.18,max(leafCover,green));
        if(blend>.0){
          float grit=(noise2(P.xz*103.3)-.5)*(1.-smoothstep(.003,.038,aa));
          float speck=(noise2(P.xz*17.9)-.5)*(1.-smoothstep(.019,.15,aa));
          vec3 soil=vec3(.699,.647,.688)*(.885+.22*sampleGrit.r+.142*grit+.051*speck);
          float channel=min(min(east,south),across);
          float along=channel==east?z:channel==south?x:across==kink?.4815*(x+1.82*z):.9713*(x+.245*z);
          float drain=abs(channel)-halfW;
          // 北東の直交端。二枚組脇の切り欠き。蓋の模様や個別器具は別管理。
          float branch=x+56.72+.245*(z-70.76);
          float fin=max(abs(branch)-(north<.67?.339:.235),max(-north,inner));
          if(fin<drain){
            drain=fin;
            channel=branch;
            along=north;
          }
          float edge=1.-smoothstep(-aa,aa,drain);
          float rim=smoothstep(-.028-aa,-.021+aa,drain);
          float bar=1.-smoothstep(.004,.010+aa,abs(fract(channel/.104+.5)-.5)*.104);
          float slit=1.-smoothstep(.002,.005+aa,abs(fract(along/.023)-.5)*.023);
          float strip=.91+.23*bar*(1.-smoothstep(.005,.033,aa))+(.49-slit)*.32*(1.-smoothstep(.002,.013,aa));
          vec3 border=vec3(.520,.553,.626)*(strip+.152*rim);
          base=mix(base,mix(soil,border,edge)*(1.+rain*.084),blend);
          chip=mix(chip,.062,blend);
          vitrified=mix(vitrified,.032+.53*edge,blend);
          workPale=max(workPale,.908*blend*(1.-.65*edge));
          futureSmooth=max(futureSmooth,blend);
        }
      }
      // 193-0/2/3/4 と194。小割から目地のない粒面へ。断続する暗線は2つの画角群で追える範囲。
      // east-stage.jsの最初の路面は+260mmまで同じ舗装。客席、段鼻、木床、弾性舗装は別材質。
      if(P.x>231.5&&P.x<303.&&P.z> -92.14&&P.z<52.&&P.y<.263){
        float x=P.x,z=P.z;
        float px=clamp(.58*max(dp.x,dp.y),.0011,.063);
        float edge=x<253.26?-88.55+.422*(x-253.26):x<255.47?-88.55+.286*(x-253.26):
          x<257.4?-87.918:x<259.96?-87.918+.224*(x-257.4):-87.345-.034*(x-259.96);
        float apron=smoothstep(-px,px,z-edge);
        // 194-1/2/3・195-0/1/2。テント、丸い屋根、地図の前まで。画面の陰を地面に重ねない。
        float reach=smoothstep(-87.28,-79.95,z);
        float hold=smoothstep(mix(244.2,231.5,reach),mix(249.93,237.9,reach),x);
        hold*=(1.-smoothstep(mix(267.45,277.1,reach),mix(273.1,283.6,reach),x));
        // 195と196。客席横からテントの背面へ。同じ粒面の見える範囲を南へつなぐ。
        float southEnd=smoothstep(236.2,246.18,x)*(1.-smoothstep(275.8,282.1,x));
        hold*=(1.-smoothstep(-60.28+13.78*southEnd,-52.36+10.79*southEnd,z))*smoothstep(-92.14,-91.18,z);
        // 197の柱間から198の青いコーン、199の案内、200の遊具の切り欠きまで。
        float walk=playReach*(1.-smoothstep(-playAA,playAA,r-playEdge));
        // 197-2、468-1から469-1/2。木の衝立の側で列の敷石が折れ、昇降路の下の小割に接続。
        float northRow=0.;
        if(!mapped&&!measuredWest&&z< -61.9&&x>276.&&(P.y<.068||eastApron)){
          float inner=299.18+.114*clamp(-z-62.,0.,7.)-.39*max(0.,-z-69.);
          float openEdge=min(r-inner,302.57-r);
          northRow=smoothstep(-px,px,min(openEdge,-61.95-z));
        }
        hold=max(max(hold,walk),northRow);
        // 197-2の小割とリングの細粒面は同じ半径で止める。
        if(x<252.||z< -76.)hold*=1.-smoothstep(.022,.078,P.y);
        hold*=1.-smoothstep(.019,.197,max(leafCover,green));
        if(hold>.0){
          vec2 local=P.xz-vec2(262.7714,-89.3657);
          float s=dot(local,vec2(-.25573,.96679));
          float off=dot(local,vec2(.96679,.25573));
          // 195-1と195-4の間。06OC95893B、94Bの反射強度で14番を含む3〜17番を確認。
          float line=0.;
          if(s>5.){
            vec2 q=P.xz-vec2(262.9138,-89.35454);
            s=dot(q,vec2(-.285863,.958271));
            off=dot(q,vec2(.958271,.285863));
            if(s<34.61&&abs(off)<px+.03){
              float distanceAlong=abs(s-2.00051*floor(s/2.00051+.5))-.49;
              line=(1.-smoothstep(-px,px,max(distanceAlong,abs(off)-.0275)))*min(1.,.03/px);
            }
          }else if(s> -2.53&&abs(off)<px+.022){
            float distanceAlong=abs(s-1.9881*floor(s/1.9881+.5))-.492;
            line=(1.-smoothstep(-px,px,max(distanceAlong,abs(off)-.017)))*min(1.,.025/px);
          }
          if(apron+line>0.){
            float pebble=noise2(P.xz*174.)-.5;
            vec3 unit=walkFine*(1.+.211*gritDelta.r+.343*pebble*(1.-smoothstep(.004,.021,px)));
            // 197-2/3/4の敷き分け。影の明暗とは分離し、既存の接地面の材質を変える。
            float a=road.x,b=road.y;
            float cut=263.012-.074*min(b+133.56,0.)+.126*clamp(b+133.56,0.,4.75)+.46*max(b+128.81,0.);
            // 影と夕方の色は照明から得る。青い弾性舗装とは別の細粒面。
            unit=mix(unit,walkChip,walkRise);
            float corner=clamp((a-267.)*.125,0.,1.);
            float finish=-119.169+2.219*corner*corner;
            float stop=max(cut-a,b-finish);
            float pavers=max(northRow,1.-smoothstep(-px,px,stop));
            if(pavers>.0){
              vec2 tile=road/vec2(.07524,.300);
              tile.y+=fract(floor(tile.x)*.5);
              vec2 gap=abs(fract(tile+.5)-.5)*vec2(.07524,.300);
              vec2 w=max(fwidth(road)*.53,vec2(.0003));
              vec2 joint=(1.-smoothstep(max(vec2(0.),.0012-w),.0021+w,gap))*min(vec2(1.),.0022/w);
              float tone=(P.x>270.&&P.z> -84.&&P.z< -30.?1.18:1.)*(1.+.29*(noise2(floor(tile)*.857)-.5)*(1.-smoothstep(.013,.061,w.x)));
              vec3 block=walkBlock*tone*(1.+.39*gritDelta.r)*(1.-.535*max(joint.x,joint.y));
              unit=mix(unit,block,pavers);
            }
            // 197-4と200-2の断続溝。パラソル列の下で見えない区間は延長しない。
            if(abs(a-262.69)<.28&&(b< -120.78||b> -110.22)){
              float t=b< -120.78?b+129.635:b+109.447;
              float dc=a-262.765+.00655*(b+129.635);
              float ds=abs(t-1.986*floor(t/1.986+.5))-.49;
              float clip=max(-.51-t,t-(b< -120.78?8.445:7.685));
              line=max(line,(1.-smoothstep(-px,px,max(max(ds,clip),abs(dc)-.0175)))*min(1.,.025/px));
            }
            vec3 face=mix(base,unit*(1.+rain*.095),apron);
            face*=1.-line*(.581+.132*sampleGrit.g);
            base=mix(base,face,hold);
            chip=mix(chip,mix(.105,.31,walkRise*(1.-pavers)),hold*apron);
            vitrified=mix(vitrified,.101,hold*apron);
            futureSmooth=max(futureSmooth,hold*apron);
          }
        }
      }
      // 183-2/3/4、184-2。ヨルダン館向かいで折れる白い砂利の外端。樹床の高さは変えない。
      // 185-0・4、186-1・2。竹の座面をまたいで曲がる小割と粒面。白い縁は南の裾だけに限る。
      bool atPeru=P.x>=121.45&&P.x<165.74&&P.z> -99.47&&P.z< -72.75;
      if(((P.x>96.95&&P.x<121.45&&P.z> -89.51&&P.z< -73.1)||atPeru)&&P.y<.12){
        float x=P.x,z=P.z;
        vec2 line=x<101.7700+clamp((z+80.1950)*(-0.8297518),-.34,.34)?vec2(-80.8050+(0.3910256)*(x-100.2100),0.931331):
          x<102.7100+clamp((z+78.6900)*(-0.7035913),-.34,.34)?vec2(-80.1950+(1.6010638)*(x-101.7700),0.529746):
          x<104.7000+clamp((z+78.2580)*(0.1110472),-.34,.34)?vec2(-78.6900+(0.2170854)*(x-102.7100),0.977238):
          x<106.3400+clamp((z+79.0200)*(0.1351810),-.34,.34)?vec2(-78.2580+(-0.4646341)*(x-104.7000),0.906888):
          x<107.8480+clamp((z+78.7670)*(0.1438456),-.34,.34)?vec2(-79.0200+(0.1677719)*(x-106.3400),0.986217):
          x<111.2200+clamp((z+80.4040)*(0.3549683),-.34,.34)?vec2(-78.7670+(-0.4854686)*(x-107.8480),0.899595):
          x<113.4300+clamp((z+80.9220)*(0.2357782),-.34,.34)?vec2(-80.4040+(-0.2343891)*(x-111.2200),0.973613):
          vec2(-80.9220+(-0.2371681)*(x-113.4300),0.973009);
        float side=(z-line.x)*line.y;
        // 184-3。角から北側へ曲がる帯。地面は0.1m格子と正面の両端を照合。
        float span=smoothstep(99.95,100.54,x)*(1.-smoothstep(120.31,121.45,x));
        float back=0.;
        if(x>115.24||z< -82.33){
          float east=x<116.19?-81.351-.293*(x-115.24):x<118.?-81.629+.114*(x-116.19):-81.423-.517*(x-118.);
          float north=x<117.27?-86.132:x<118.19?-86.132+.709*(x-117.27):-85.48+.369*(x-118.19);
          float end=x-119.913-.047*(z+83.51);
          float corner=max((north-z)*(1.-.184*smoothstep(117.03,117.47,x)+.122*smoothstep(117.97,118.41,x)),end);
          back=(1.-smoothstep(-84.06,-83.22,z));
          if(x>115.24)side=mix(side,max((z-east)*(.961-.073*smoothstep(117.73,118.31,x)),corner),smoothstep(115.24,115.64,x));
          span*=smoothstep(-87.9,-87.22,z);
          span*=mix(1.,smoothstep(115.92,116.48,x),back);
        }
        // 182-0・1の西側と181-3・2の案内から腰掛けまで。旧南側の計測線に接続。
        bool backEdge=x<116.48&&(x<100.54||z< -83.22);
        if(backEdge){
          float rim=x<101.98?-88.947+.19*(x-98.465):
            x<107.1?-88.279+.195*(x-101.98):
            x<111.4?-87.28+.204*(x-107.1):-86.403+.05658*(x-111.4);
          float west=max((98.465-.314*(z+88.947)-x)*.954,
                         (97.37+.626*(z+85.46)-x)*.848);
          float up=max(west,(rim-z)*.982);
          float joinZ=-80.805+.3910256*(x-100.21);
          float outSide=max(up,(z-joinZ)*.931331);
          float seq=smoothstep(115.98,116.48,x);
          if(z> -83.22)seq=smoothstep(100.17,100.54,x);
          side=mix(outSide,side,seq);
          span=mix(1.,span,seq)*(1.-smoothstep(.04,.358,side));
        }
        if(atPeru){
          // 06OC95883E・93A。地表の緑が途切れる位置と実写の折れから。内側の植栽は保持。
          float lip=x<123.65?-85.936-.065*(x-123.05):
            x<126.54?-85.975-.382*(x-123.65):
            x<130.42?-87.079-.205*(x-126.54):
            x<134.59?-87.874+.53*(x-130.42):
            x<135.78?-85.664+.096*(x-134.59):
            x<142.06?-85.55-.136*(x-135.78):-86.404-.234*(x-142.06);
          // 186-2。折れの手前は土側からの離れを反射格子に合わせる。東端では外形の確度が下がる。
          lip-=.138*smoothstep(133.01,134.18,x)*(1.-smoothstep(138.41,141.62,x));
          float tip=122.747-.146*(z+86.5)-x;
          side=max((z-lip)*.974,tip);
          // 186-4・0。白い縁が幅を狭め、足元灯の先で曲がる。植込みを越える道は幕の前まで。
          // 187-2。足元灯から北の折れと、コモンズA前の蓋を挟む小割。実測のある範囲で戻す。
          float endEast=x-149.487+1.154*clamp(z+89.019,0.,.866)+.321*min(0.,z+89.019);
          float turn=max(endEast*mix(.952,.655,smoothstep(-89.137,-88.901,z)),-90.892+.10*(x-150.09)-z);
          if(x>145.3)side=max(side,mix(x-149.681+.57*clamp(z+88.86,0.,.77),turn,smoothstep(145.3,147.11,x)));
          span=smoothstep(121.45,122.15,x)*(1.-smoothstep(163.81,165.74,x));
          span*=mix(smoothstep(-89.7,-88.28,z),smoothstep(-99.47,-97.9,z),smoothstep(145.55,147.42,x));
          if(x<122.56)side=max(side,z+86.29);
        }
        float px=clamp(.62*max(dp.x,dp.y),.0009,.074);
        float band=atPeru?mix(.302,.237,smoothstep(131.,135.,x)):mix(.317,.357,smoothstep(108.3,111.5,x));
        // 184-3・185-2。左右の測線から離れる中間で旧舗装に戻らないよう、同じ粒面をつなぐ。
        float through=0.;
        if(x>119.94&&x<122.44){
          through=smoothstep(119.94,120.31,x)*(1.-smoothstep(122.15,122.44,x));
          through*=smoothstep(-87.19,-86.13,z)*(1.-smoothstep(-81.38,-80.62,z));
          span=mix(span,1.,through);
        }
        if(backEdge){
          float width=mix(.237,.19,smoothstep(-85.42,-84.28,z));
          width=mix(width,.305,1.-smoothstep(-88.58,-87.49,z));
          float blend=max(smoothstep(115.45,116.48,x),smoothstep(-81.76,-80.81,z));
          band=mix(width,band,blend);
        }
        float d=side+band;
        float fade=span*(1.-smoothstep(.044,.12,P.y));
        // 土に戻る側は舗装が露出する低部だけ。植栽の密度・草丈・根元には変更を加えない。
        float borderFade=1.-smoothstep(.045,.42,max(leafCover,green));
        float soil=smoothstep(-.027,.022,-d);
        float contact=1.-smoothstep(.657,1.06,-d);
        fade*=contact*mix(1.,borderFade,soil)*(1.-smoothstep(-74.68,-73.1,z));
        if(!backEdge&&x<115.24&&z< -82.33)fade*=smoothstep(-83.39,-82.33,z);
        if(fade>0.){
          float joint=1.-smoothstep(-px,px,side);
          float fine=1.-smoothstep(.003,.018,px);
          float grain=noise2(P.xz*131.)*fine;
          // 両側の小割。長辺の向きを183-2と183-4の横目地から別々に取る。
          vec2 e=x<105.33?vec2(.93789,.34694):vec2(.9799,.19947);
          if(atPeru)e=vec2(.95372,.3007);
          vec2 cm=vec2(dot(P.xz,e)/.078,dot(P.xz,vec2(-e.y,e.x))/.311);
          cm.y+=.25*mod(floor(cm.x)*3.,4.);
          vec2 seam=abs(fract(cm+.5)-.5)*vec2(.078,.311);
          float div=(1.-smoothstep(.0016-px,.0016+px,min(seam.x,seam.y)))*min(1.,.005/px);
          float key=fract(57.38*fract(dot(floor(cm),vec2(.06711,.005837))));
          vec3 unit=walkBlock*(.804+.173*key+.19*sampleGrit.r+.18*grain)*(1.-.49*div);
          // 183-4。粒状の歩道と小割の間。反対側の続きは画面外。
          float stop=x<109.47?-77.14+.403*(x-107.49):-76.34-.148*(x-109.47);
          float grey=smoothstep(105.5,106.07,x)*max(step(116.,x),1.-smoothstep(stop-px,stop+px,z));
          float nearGate=(1.-smoothstep(109.4,111.1,x));
          float lane=1.-smoothstep(mix(1.78,3.98,nearGate),mix(3.19,5.90,nearGate),side);
          float onPath=fade*max(lane,through);
          vec3 course=walkFine*(1.+.193*gritDelta.r+.086*gritDelta.b+.46*grain);
          if(atPeru){
            float arc=x<129.258?-79.031-.223*(x-129.258):
              x<130.981?-79.031-.351*(x-129.258):
              x<132.85?-79.636-.519*(x-130.981):-80.606-.79*(x-132.85);
            float bend=z> -83.24?135.092-.307*(z+82.15):135.427-.687*(z+83.24);
            float jointLine=max((z-arc)*.844,(x-bend)*.917);
            grey=1.-smoothstep(-px,px,jointLine);
            float tent=clamp(.214*(x-144.),0.,2.91);
            onPath=fade*(1.-smoothstep(-76.91-tent,-74.65-tent,z))*(1.-smoothstep(.052,.31,max(leafCover,green)));
            vec2 cell=floor(cm);
            float tile=fract(47.341*fract(dot(cell,vec2(.057913,.072719))+.0339*mod(cell.x*cell.y,17.)));
            unit=walkBlock*(1.+.267*(tile-.5)+.172*gritDelta.r+.16*grain)*(1.-.38*div);
            course=walkFine*(1.+.146*gritDelta.r+.067*gritDelta.b+.421*grain);
            unit*=1.-.226*(1.-smoothstep(.002,.002+px,abs(jointLine)))*min(1.,.006/px);
            // 186-4。幕の下から日向へ同じ小割が続く。照明と影は敷材を決めた後に計算。
            if(x>145.4&&z< -81.63){
              // 187-3・4。細い暗線と反射。太い柱の影を路面に固定しない。蓋と路面サインは別描画。
              if(x>153.06&&x<163.92){
                float gap=x<154.034?abs(x-153.404)-.266:x<155.903?abs(x-154.928)-.499:
                  x<157.976?abs(x-156.938)-.574:x<160.04?abs(x-158.983)-.547:
                  x<162.038?abs(x-161.012)-.489:abs(x-163.177)-.618;
                float edge=x<155.903?-89.396+.116*(x-153.163):-88.99+.109*(x-156.365);
                float groove=(1.-smoothstep(-px,px,max(gap,abs(z-edge)-.019)))*min(1.,.030/px);
                unit*=1.-groove*mix(.571,.109,smoothstep(155.37,157.12,x));
              }
            }
          }
          vec3 material=mix(unit,course,grey);
          if(side<px+.032){
            // 骨材の角・陰と細い内外の見切り。描画素より小さい距離では平均色へ移行。
            vec2 uv=P.xz*vec2(32.3,35.7);
            vec2 anchor=floor(uv),part=uv-anchor;
            float near2=2.,next2=2.,tone=.45;
            vec2 offset=vec2(0.);
            if(fine>.01){
              for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
                vec2 k=vec2(float(i),float(j));
                float seed=fract(dot(anchor+k,vec2(.06711056,.00583715)));
                vec2 r=.106+.788*fract(seed*vec2(51.8241,103.122));
                vec2 delta=part-(k+r);
                float sq=dot(delta,delta);
                if(sq<near2){next2=near2;near2=sq;tone=r.x;offset=delta;}
                else next2=min(next2,sq);
              }
            }
            float gap=sqrt(next2)-sqrt(near2);
            float pebble=smoothstep(.009,.124,gap);
            float speck=fine*(pebble*(.537+.533*tone)-.655);
            vec3 rock=vec3(.526,.525,.583)*(.839+.24*sampleGrit.b+.27*grain+speck);
            if(atPeru)rock*=mix(vec3(.856,.827,.788),vec3(1.04,.974,.916),smoothstep(147.52,149.22,x));
            if(backEdge)rock*=mix(vec3(.811,.843,.926),vec3(1.),max(smoothstep(-81.9,-80.81,z),smoothstep(115.65,116.48,x)));
            float outline=1.-smoothstep(.006-px,.006+px,min(abs(side),abs(d)));
            n=normalize(n+vec3(offset.x,0.,offset.y)*(.54*pebble*joint*onPath*fine*(1.-soil)));
            material=mix(material,rock,joint);
            vec3 earth=(atPeru?vec3(.25,.201,.176):vec3(.277,.231,.217))*(.733+.441*sampleGrit.b+.281*grain);
            material=mix(material,earth,soil);
            material*=1.-.535*outline*min(1.,.012/px);
          }
          vitrified=mix(vitrified,mix(.128,.363,soil),onPath);
          // 雨が降ると暗くなる骨材。環境の照り返しは既存の wetFinish を使う。
          material*=1.+rain*(.142-.084*joint)*(1.-soil);
          base=mix(base,material,onPath);
          chip=mix(chip,mix(.067,.369,grey)*(1.-joint),onPath);
          futureSmooth=max(futureSmooth,onPath);
        }
      }
      // クラゲ館北の入口。19-4・19-0の白い点の列とゴム製のクラゲガイド、06OC95981Dの色境に接する園路。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x> -6.7&&P.x<8.2&&P.z>81.2&&P.z<90.5){
        float x=P.x,z=P.z,aa=clamp(.74*max(dp.x,dp.y),.001,.083);
        float across=(z-86.13539-.240696*(x+3.))*.97223;
        float front=smoothstep(-aa,aa,across);
        float field=smoothstep(-6.7,-5.1,x)*(1.-smoothstep(5.7,8.2,x));
        field*=smoothstep(82.4,84.2,z)*(1.-smoothstep(89.3,90.5,z));
        field*=(1.-smoothstep(1.48,1.83,across))*(1.-max(green,leafCover));
        field*=max(1.-smoothstep(.16,.57,-across),smoothstep(-3.1,-1.7,x)*smoothstep(82.4,85.6,z));
        if(field>.0001){
          float ramp=smoothstep(-aa,aa,min(x+4.59+.263*(z-85.76),-x-.548-.946*(z-86.917)));
          vec2 fromSign=P.xz-vec2(-.567,87.618);
          float bed=(1.-smoothstep(.884-aa,.884+aa,length(fromSign*vec2(.944,1.042))))*(1.-ramp);
          vec3 granular=walkFine*(1.+.174*gritDelta.b+.222*noise2(P.xz*128.)*(1.-smoothstep(.005,.03,aa)));
          vec3 smoothPath=vec3(.515,.506,.554)*(.965+.07*sampleGrit.b);
          vec3 guideBed=vec3(.427,.386,.388)*(.925+.154*sampleGrit.r+.251*noise2(P.xz*37.));
          float wi=0.;
          if(x> -1.67&&x<.49&&z>86.75&&z<88.6){
            // 白い点は2方向から逆投影、10×5個。誘導マットは実写と点群で対応した10枚だけ個別に配置。
            vec2 dc=P.xz-vec2(-1.096655,87.222991);
            vec2 v=vec2(dot(dc,vec2(-0.715125,0.698997)),dot(dc,vec2(-0.698997,-0.715125)));
            vec2 spacing=vec2(0.056078,0.058902);
            vec2 cell=clamp(floor(v/spacing+vec2(5.,2.5))-vec2(4.5,2.),vec2(-4.5,-2.),vec2(4.5,2.));
            vec2 delta=v-cell*spacing;
            float dome=length(delta);
            wi=(1.-smoothstep(.0115-aa,.0115+aa,dome))*min(1.,.012/aa);
            if(wi>.001){
              vec2 offset=vec2(-0.715125*delta.x-0.698997*delta.y,0.698997*delta.x-0.715125*delta.y);
              n=normalize(n+vec3(offset.x,0.,offset.y)*wi*(45.*(1.-smoothstep(.004,.015,aa))));
              smoothPath=mix(smoothPath,vec3(.648,.626,.638),wi);
            }
            if(bed>0.){
              vec2 mark,lane;
              float inset=1.;
              mark=vec2(x-(0.0163),z-87.8224); lane=vec2(0.83381,-0.55205);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0413,0.0317),0.))-0.0517);
              mark=vec2(x-(-0.0733),z-87.6367); lane=vec2(0.03870,-0.99925);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0608,0.0260),0.))-0.0425);
              mark=vec2(x-(0.0682),z-87.4724); lane=vec2(0.44837,0.89385);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0550,0.0270),0.))-0.0441);
              mark=vec2(x-(-0.1419),z-87.3749); lane=vec2(0.57950,0.81497);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0567,0.0255),0.))-0.0416);
              mark=vec2(x-(-0.1151),z-87.1268); lane=vec2(0.75869,0.65145);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0564,0.0264),0.))-0.0431);
              mark=vec2(x-(-0.3667),z-87.2185); lane=vec2(0.80520,0.59301);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0604,0.0318),0.))-0.0519);
              mark=vec2(x-(-0.4608),z-87.0047); lane=vec2(0.99047,0.13775);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0579,0.0285),0.))-0.0464);
              mark=vec2(x-(-0.6314),z-87.1940); lane=vec2(0.98721,-0.15943);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0547,0.0311),0.))-0.0508);
              mark=vec2(x-(-0.9890),z-87.9088); lane=vec2(0.88769,0.46044);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0426,0.0277),0.))-0.0453);
              mark=vec2(x-(-1.0716),z-87.6952); lane=vec2(0.83915,0.54390);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0558,0.0245),0.))-0.0399);
              float rim=1.-smoothstep(-aa,aa,inset);
              guideBed=mix(guideBed,mix(vec3(.213,.243,.312),vec3(.140,.168,.226),smoothstep(.73,.96,-x))*(.903+.185*sampleGrit.g),rim);
              guideBed*=1.-.256*(1.-smoothstep(.002-aa,.002+aa,abs(inset)))*min(1.,.004/aa);
            }
          }
          float path=max(ramp,bed);
          vec3 apron=mix(smoothPath,guideBed,bed);
          vec3 gravel=vec3(.392,.382,.399)*(.692+.546*sampleGrit.g+.352*noise2(P.xz*55.));
          vec3 finish=mix(granular,mix(gravel,apron,path),front);
          base=mix(base,finish,field);
          n=normalize(mix(n,vec3(0.,1.,0.),field*(1.-wi)*.858));
          chip=mix(chip,mix(.314,mix(.481,.086,path),front)*(1.-wi),field);
          futureSmooth=max(futureSmooth,field);
          workPale=max(workPale,.303*field);
        }
      }
      // 10-0/4、11-0〜4、12-2〜4。クウェートの明るい縁からブラジルの前の横断へ。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>78.&&P.x<157.&&P.z>87.&&P.z<151.5){
        float x=P.x,z=P.z,aa=clamp(.74*max(dp.x,dp.y),.0012,.103);
        float west=clamp((x-78.)/7.86,0.,1.);
        float lip=z-80.25-.24624*(x-45.)+.097;
        float north=x<94.34?lip:z-92.303-.338*(x-94.34)-.339*max(0.,x-113.52);
        float south=115.84+.283*(x-94.83)+.187*max(0.,x-99.95);
        // 12-1・13-1/2。団体休憩所と黒い囲いの間から赤い席、売店の前へ。
        // 14-1/2/3、逆向き15-2。広場から売店の見切り、折れから隣棟の手前まで。
        float lip23=(144.73325+.842664*(z-122.)-x)*.764701-.219915*max(0.,z-131.28);
        float along23=z-.644387*min(0.,lip23);
        float seam23=smoothstep(118.15,119.89,along23)*(1.-smoothstep(132.43,133.24,along23));
        // 手前の縁は連続。奥は低い点の明暗と欠測域から、入口と売店を別々に制限。
        float extent23=mix(7.6,5.7,smoothstep(122.6,124.9,along23));
        extent23=mix(extent23,2.84,smoothstep(124.9,126.22,along23));
        extent23-=1.32*smoothstep(127.5,129.58,along23);
        extent23+=1.77*smoothstep(129.98,131.32,along23);
        float floor23=seam23*(1.-smoothstep(.624*extent23,extent23,-lip23));
        float inside23=smoothstep(-.08,.04,-lip23);
        if(x>126.){
          float u=(x-108.367+.316*(z-97.464))*.953525;
          float fence=max((132.64312-.400425*(z-105.)-x)*.92834,
                          (z-104.95112-.760764*(x-132.5))*.79586);
          float stall=142.-x+.18*clamp(118.-z,0.,5.)+.53*max(0.,z-118.);
          float entry=min(fence,min(u-22.48,z-99.17));
          stall=mix(stall,lip23,smoothstep(117.92,118.52,z));
          north=min(stall,max(north,entry));
          // 13-3。植樹帯の内側を除き、調査した誘導芯と周辺の見える範囲で止める。
          float run=113.155+.74043*(x-126.397)+.46086*max(0.,x-137.97)+.4115*max(0.,x-148.258);
          south=max(min(south,131.43),mix(south,run+5.94,smoothstep(130.78,138.,x)));
        }
        // 入口側は実測できた切り替わり、奥は既存の植樹帯と建物手前まで。
        float field=smoothstep(-aa,aa,north)*(1.-max(green,leafCover));
        field*=1.-smoothstep(south-1.43,south+.24,z);
        if(z>=130.)field*=smoothstep(126.,129.9,x);
        field*=smoothstep(0.,1.,west)*(1.-smoothstep(152.68,155.,x));
        field=max(field,floor23*inside23*(1.-max(green,leafCover)));
        if(field>.0001){
          vec2 axis=vec2(x+.24*z,z-.24*x)*.9723873;
          float change=1.+.28*gritDelta.b+.394*noise2(axis*119.)*(1.-smoothstep(.006,.025,aa));
          // 11-0と反対側、12-2〜4を共通の配合で合わせる。西の通路に連続させる。
          vec3 mixStone=walkFine;
          vec3 stone=mixStone*change;
          // 白線は横断の両端。点群の反射点を別々に近似。中央の黄土の誘導帯は実形状。
          float westLine=abs(x-105.6713+1.15156*(z-106.))*.65566;
          float eastLine=abs(x-117.49055+1.16711*(z-106.))*.65066;
          float westEnd=max(100.29-z,z-112.28);
          float eastEnd=max(104.95-z,z-118.75);
          float side=min(max(westLine-.080,westEnd),max(eastLine-.076,eastEnd));
          float line=(1.-smoothstep(-aa,aa,side))*min(1.,.115/aa);
          stone=mix(stone,vec3(.558,.603,.721)*(.919+.158*sampleGrit.g),line);
          float dark23=seam23*(1.-smoothstep(-aa,aa,lip23));
          float band23=seam23*(1.-smoothstep(-aa,aa,abs(lip23)-.0715));
          stone*=mix(vec3(1.),vec3(.362,.412,.448),dark23);
          stone=mix(stone,vec3(.546,.547,.597)*(.93+.14*sampleGrit.b),band23);
          base=mix(base,stone,field);
          chip=mix(chip,mix(.388-.281*line,.139,max(dark23,band23)),field);
          futureSmooth=max(futureSmooth,field);
        }
      }
      // 20-0〜4。クラゲ館の北面を19と21の通路へ接続。外階段・植栽・敷居より内側は別。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>4.65&&P.x<32.6&&P.z>80.5&&P.z<107.){
        float x=P.x,z=P.z,px=clamp(.68*max(dp.x,dp.y),.001,.094);
        float field=smoothstep(4.65,6.65,x)*(1.-smoothstep(32.1,32.6,x));
        field*=smoothstep(80.65,83.52,z)*(1.-max(green,leafCover));
        vec2 front=vec2(x-17.,z-96.95);
        float stepOut=dot(front,vec2(.284,-.959));
        float across=dot(front,vec2(.959,.284));
        float edge=stepOut;
        if(x<13.2){
          // 西の斜面の丸みに従う。20-2、20-1で白い砂利が見える範囲。
          float flank=12.992-.131*max(0.,94.04-z)-.153*pow(max(0.,93.59-z),2.);
          float arc=min(90.37+.90*max(0.,x-11.),89.62+.235*(x-9.55)+.58*smoothstep(9.78,11.21,x));
          edge=min(stepOut,max(arc-z,(x-flank)*.88));
        }else if(x>19.62){
          float bend=97.82-.194*clamp(x-20.55,0.,7.82);
          // 20-0/4の階段裾。立体の奥で止め、側面に白い三角が出ないよう下地を通す。
          float stair=bend;
          edge=stair-z;
          edge=max(edge,min(x-28.89,105.689+.2952*(x-28.689)-z));
        }
        field*=smoothstep(-.09-px,-.012+px,edge);
        if(field>.0001){
          float grit=noise2(P.xz*124.)*(1.-smoothstep(.006,.027,px));
          float joint=(z-89.54898-.232287*(x-10.))*.9741;
          float line=smoothstep(8.12,8.55,x)*(1.-smoothstep(15.38,15.86,x));
          float fine=line*smoothstep(-px,px,joint);
          vec3 court=walkFine;
          vec3 finish=court*(1.+.218*gritDelta.b+.267*grit);
          finish=mix(finish,court*vec3(.926,.959,.981)*(.968+.064*sampleGrit.b+.134*grit),fine);
          finish*=1.-.182*line*(1.-smoothstep(.009-px,.009+px,abs(joint)))*min(1.,.01/px);
          float rim=(1.-smoothstep(.15-px,.15+px,edge))*smoothstep(8.72,10.23,x)*(1.-smoothstep(13.01,13.2,x));
          finish=mix(finish,vec3(.461,.416,.384)*(.604+.792*sampleGrit.r+.417*noise2(P.xz*47.)),rim);
          // 閉じた売店と両開口の前の二列。投影の間隔は0.560m、奥行と切れ端は近似。
          if(x>13.03&&x<19.83&&stepOut<1.1){
            float face=min(across+3.938,2.593-across);
            float depth=.773-.031*across;
            float curb=smoothstep(-px,px,min(face,depth-stepOut));
            float course=depth-stepOut;
            float sideCut=abs(fract((across-1.474)/.55954+.5)-.5)*.55954;
            float seam=min(abs(course),min(abs(course-.328),sideCut));
            vec3 stone=vec3(.416,.443,.495)*(.952+.092*sampleGrit.r+.084*grit);
            stone*=1.-.396*(1.-smoothstep(.007-px,.007+px,seam))*min(1.,.009/px);
            finish=mix(finish,stone,curb);
          }
          n=normalize(mix(n,vec3(0.,1.,0.),field*.887));
          // 北面下で空と周囲の舗装から受ける散乱光。直射と夜間の照明には掛けない。
          float northWall=smoothstep(9.97,13.12,x)*(1.-smoothstep(19.55,23.82,x));
          workPale=max(workPale,field*northWall*(1.-smoothstep(2.84,6.21,stepOut))*1.055);
          base=mix(base,finish,field);
          chip=mix(chip,mix(.331,.554,rim),field);
          futureSmooth=max(futureSmooth,field);
        }
      }
      // 6-1/2/3、7-2/3/4の誘導帯の脇。樹木や販売車の直射の影を残して明るい周辺からの反射を加える。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>2.14&&P.x<30.2&&P.z>72.4&&P.z<83.9){
        float off=P.z-78.014-(P.x-15.824)*(P.x<15.824?.227963:.213671);
        float span=smoothstep(2.146,4.37,P.x)*(1.-smoothstep(22.63,25.75,P.x))*(1.-smoothstep(.87,2.12,abs(off)));
        workPale=max(workPale,.872*span*(1.-max(green,leafCover)));
      }
      // 15-2〜4。前庭の白い見切りから16-0〜4の粒状面と入口へ。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>149.&&P.x<189.&&P.z>132.4&&P.z<185.){
        float x=P.x,z=P.z,px=clamp(max(dp.x,dp.y)*.74,.0015,.087);
        float kerb=154.69431+.629105*(z-135.)+.246*max(z-143.58,0.);
        kerb=min(kerb,164.1+.923*(z-148.08)+1.9*max(148.08-z,0.));
        float border=(kerb-x)*mix(.84645,.7525,smoothstep(143.51,143.65,z));
        float road=148.032+1.50144*(x-156.907)+.11135*min(0.,x-156.907);
        float overlap=smoothstep(149.,152.68,x);
        float span=overlap*(1.-smoothstep(182.5,188.5,x))*(1.-smoothstep(177.1,184.87,z));
        span*=smoothstep(132.43,133.24,z)*(1.-smoothstep(5.85,9.24,z-road));
        float edge=(1.-smoothstep(147.35,148.21,z))*smoothstep(132.43,133.24,z);
        vec2 at=P.xz-vec2(172.,156.8);
        vec2 uv=vec2(dot(at,vec2(.668,.744)),dot(at,vec2(.744,-.668)));
        float entry=uv.y-.056-.021*uv.x;
        float front=mix(border,-entry,smoothstep(147.5,151.6,z));
        float weight=smoothstep(-px,px,front);
        float board=153.21252+.52875*(z-131.486)+.44233*max(z-135.22116,0.)+.46805*max(z-137.87784,0.);
        // 15-4の板端は列柱の裏から奥へ斜めに引く。材番22の外にだけつなぐ。
        float apronEnd=1.-smoothstep(-px,px,z-138.49-.251*(x-157.));
        float limitBoard=1.-smoothstep(board-.003,board-.001,x);
        float extra=limitBoard*(1.-smoothstep(139.01,139.10,z));
        float white=(1.-smoothstep(.063-px,.063+px,abs(border)))*edge;
        // 15-4 板が終わった直後も帯の内側は低い暗部。既存の植樹面と板は残す。
        float inlet=smoothstep(.032,.067,-border)*(1.-smoothstep(.556,.983,-border));
        inlet*=limitBoard*(1.-smoothstep(142.54,144.47,z));
        // 先に暗部と板の被覆を合成し、重なる角で元の明るい地面を出さない。
        float infill=max(extra,inlet)*(1.-smoothstep(-.006,0.,border));
        float local=max(weight,max(infill,white));
        float outside=1.-max(green,leafCover);
        float path=span*local*outside;
        if(path>.0001){
          float grainy=1.+.28*gritDelta.b+.37*noise2(P.xz*119.)*(1.-smoothstep(.006,.025,px));
          vec3 mineral=walkFine*grainy;
          if(infill>0.&&border<0.){
            // 小球脇の板間だけ。既存の材番22に達したところで終了。
            float key=dot(P.xz-vec2(155.208,135.65),vec2(.772,.635));
            float seam=abs(fract(key/.131+.5)-.5)*.131;
            float joint=1.-smoothstep(.0025-px,.0025+px,seam);
            vec3 wood=vec3(.208,.202,.232)*(.89+.25*sampleGrit.r)*(1.-joint*.38);
            mineral=mix(vec3(.161,.146,.160)*grainy,wood,smoothstep(-.045,.045,key));
          }
          if(infill>0.)mineral=mix(vec3(.174,.166,.18)*grainy,mineral,apronEnd);
          float joint=abs(fract((z-135.23)/.426+.5)-.5)*.426;
          vec3 edgeStone=mix(vec3(.488,.527,.684),vec3(.468,.481,.617),smoothstep(137.1,139.2,z))*(.91+.18*sampleGrit.b)*(1.-.33*(1.-smoothstep(.002-px,.002+px,joint)));
          base=mix(base,mix(mineral,edgeStone,white),path);
          chip=mix(chip,mix(.388,.146,max(infill,white)),path);
          futureSmooth=max(futureSmooth,path);
        }
        // 16-3、16-4、16-0。入口の敷き分け。傘や案内の裏は白い挿し石を補わない。
        float bound=min(min(uv.x+5.42-.14*uv.y,11.55-uv.x),min(entry,6.6-uv.y));
        float plaza=smoothstep(-px,px,bound)*outside;
        if(plaza>.0001){
          vec2 q=uv-vec2(.167,.54);
          vec2 small=vec2(q.x+.021*q.y,q.y-.021*q.x);
          vec2 tile=small/vec2(.106,.213);
          float tone=noise2(floor(tile)+vec2(8.5,19.4));
          float joints=min(.106*abs(fract(tile.x+.5)-.5),.213*abs(fract(tile.y+.5)-.5));
          float split=1.-smoothstep(.002-px,.002+px,joints);
          vec3 stone=vec3(.337,.353,.416)*(.942+.12*sampleGrit.g+.16*tone)*(1.-.19*split);
          const vec2 inserts[56]=vec2[56](
            vec2(8.623,5.227),vec2(7.847,5.313),vec2(9.182,3.576),vec2(5.414,5.728),vec2(7.756,3.914),
            vec2(6.678,4.307),vec2(9.034,2.566),vec2(4.839,5.102),vec2(5.480,4.640),vec2(6.120,3.964),
            vec2(8.029,2.855),vec2(9.554,1.043),vec2(5.036,3.949),vec2(6.209,3.200),vec2(8.108,1.886),
            vec2(7.265,2.104),vec2(9.112,0.459),vec2(4.369,3.474),vec2(7.635,1.196),vec2(4.900,2.729),
            vec2(5.744,2.045),vec2(6.360,1.382),vec2(5.206,1.704),vec2(3.173,2.920),vec2(3.922,2.149),
            vec2(5.626,0.843),vec2(-0.841,5.470),vec2(-0.410,5.258),vec2(3.069,1.925),vec2(4.442,0.711),
            vec2(4.969,0.399),vec2(-0.292,4.059),vec2(3.378,1.149),vec2(0.587,2.927),vec2(-0.282,2.893),
            vec2(0.810,1.813),vec2(0.596,1.356),vec2(0.924,0.824),vec2(-0.265,1.563),vec2(-4.678,4.006),
            vec2(-4.759,3.397),vec2(-4.733,2.524),vec2(-4.224,2.683),vec2(-1.814,4.498),vec2(-4.294,2.095),
            vec2(-5.125,1.223),vec2(-3.455,1.898),vec2(-4.573,0.689),vec2(-3.613,0.545),vec2(-2.598,1.274),
            vec2(-2.886,0.697),vec2(-2.453,0.261),vec2(-0.884,0.217),vec2(10.123,0.869),vec2(6.900,0.844),
            vec2(6.539,2.582));
          float gap=1.;
          for(int k=0;k<56;k++){
            vec2 d=abs(uv-inserts[k]);
            gap=min(gap,max(d.x-.053,d.y-.105));
          }
          float inlay=1.-smoothstep(-px,px,gap);
          stone=mix(stone,vec3(.598,.636,.748)*(.93+.14*sampleGrit.g),inlay);
          float crossbar=max(abs(small.x)-.49,abs(small.y)-.15);
          // 16-4の横断63本。明るい帯の芯、縦の濃淡。隆起は未測。
          float line=q.x-.0043+.00721*q.y;
          float guide=max(abs(line)-.1647,max(.15-small.y,small.y-6.15));
          float start=max(abs(small.x)-.058,max(-.352-small.y,small.y+.15));
          float guideMix=1.-smoothstep(-px,px,min(start,min(crossbar,guide)));
          float rib=(1.-smoothstep(.009-px,.009+px,abs(fract(line/.082+.5)-.5)*.082))*(1.-smoothstep(-px,px,guide));
          stone=mix(stone,vec3(.458,.525,.670)*(.94+.12*sampleGrit.g)*(1.-.082*rib),guideMix);
          base=mix(base,stone,plaza);
          chip=mix(chip,.148,plaza);
          futureSmooth=max(futureSmooth,plaza);
        }
      }
      // 国際機関前。21-0〜4、22-0〜4、23・24と25の機関棟手前は灰色の連続面。
      // 3-60-0、3-60-2の壁の北側。西の斜面と植込みの中、P28前庭と誘導列を除く。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>30.28&&P.x<87.12&&P.z>82.14&&P.z<123.1){
        float x=P.x,z=P.z;
        float north=(z-80.25-.24*(x-45.))*.972387;
        float wall=105.689+.2952*(x-28.689)-.308*smoothstep(37.2,52.02,x);
        float field=smoothstep(30.28,32.1,x)*(1.-smoothstep(84.42,87.12,x));
        field*=smoothstep(6.44,8.18,north)*(1.-smoothstep(wall-.105,wall+.012,z))*(1.-max(green,leafCover));
        if(field>.0001){
          float aa=clamp(.71*max(dp.x,dp.y),.001,.09);
          float grain=noise2(P.xz*124.)*(1.-smoothstep(.006,.027,aa));
          vec3 surface=walkFine*(1.+.218*gritDelta.b+.267*grain);
          // 21-0足元と22-0の丸蓋の奥。両方向に出る切れ目2本のみ。幅は濃淡の半値から近似。
          if(x>40.21&&x<43.48&&z>89.31&&z<90.87){
            float axis=.97018*(z-89.88902-.249851*(x-41.));
            float px=clamp(.64*max(dp.x,dp.y),.001,.13);
            float section=min(abs(x-40.902)-.468,abs(x-42.775)-.491);
            float seam=(1.-smoothstep(-px,px,max(section,abs(axis)-.015)))*min(1.,.021/px);
            surface*=1.-mix(.667,.263,smoothstep(41.51,42.12,x))*seam;
          }
          n=normalize(mix(n,vec3(0.,1.,0.),field*.887));
          base=mix(base,surface,field);
          chip=mix(chip,.331,field);
          futureSmooth=max(futureSmooth,field);
        }
      }
      // 中国館 8-1/2・9-2/3。手前の白粒の列を基準に東西の異なる斜辺、開口下まで。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>12.75&&P.x<92.&&P.z>53.&&P.z<102.){
        vec2 q=P.xz-vec2(45.,80.25);
        vec2 uv28=vec2(q.x+.24*q.y,q.y-.24*q.x)*.9723873;
        float u28=uv28.x,v28=uv28.y;
        float along=v28-.002*u28+.01474;
        float sides=min(u28+9.774+.05643*v28,20.326-.07208*v28-u28);
        float north=v28+19.79-.075*u28;
        // 西の階段への折れと東の植えます。背後の館内には回り込まない。
        north=max(north,v28+23.31-abs(u28-.21)*.789);
        float aa=clamp(max(dp.x,dp.y)*.74,.0012,.098);
        float inside28=smoothstep(-aa,aa,min(north,sides));
        float entry28=inside28*(1.-smoothstep(.073-aa,.073+aa,along));
        // 7-2の水際外の通路から8・9を通り、10-2/3の明色床の手前まで。
        // 06OC95981D/Eで淡色と灰色の切替は東寄りほど南へずれる。
        float curb28=along-.0039*clamp(u28-20.33,0.,24.);
        float front28=smoothstep(-aa,aa,curb28);
        float south28=9.24-.71*smoothstep(4.,10.,u28)*(1.-smoothstep(18.,22.,u28));
        front28*=1.-smoothstep(south28-.24,south28+.84,v28);
        front28*=smoothstep(12.78,15.824,P.x)*(1.-smoothstep(43.25,46.53,u28));
        front28*=1.-max(green,leafCover);
        float area28=max(front28,entry28);
        if(area28>.0001){
          vec2 ray28=uv28-vec2(14.731,-38.378);
          float rr=length(ray28);
          vec2 joint=vec2((atan(ray28.x,ray28.y)+.31795)/.02196,(rr-39.296)/1.0376);
          vec2 edge28=fract(joint+.5)-.5;
          vec2 gap28=edge28*vec2(.02196*rr,1.0376);
          float joint28=(1.-smoothstep(.005-aa,.005+aa,min(abs(gap28.x),abs(gap28.y))))*min(1.,.007/aa)*(1.-smoothstep(3.,9.,-v28));
          float slope=1.-smoothstep(.137,.59,abs(view.y));
          vec2 cell=floor(joint+.5);
          float shade=woodSeed(cell)-.5;
          float change=(sampleGrit.r-.5)*.124+noise2(uv28*3.15)*.084+shade*.089;
          float wear28=smoothstep(.16,.36,noise2(uv28*24.)+.38*noise2(uv28*5.));
          vec3 panel=vec3(.148,.142,.154)*(1.+change+.079*wear28);
          // 斜視での空の返り。天候と日没に応じて弱め、人や旗の影は描き込まない。
          panel+=vec3(.111,.116,.15)*slope*(1.-max(after,night))*(.97+.34*shade);
          panel*=1.-.443*joint28;
          vec2 side28=vec2(ray28.y,-ray28.x)/rr;
          vec2 bevel28=mix(ray28/rr,side28,step(abs(gap28.x),abs(gap28.y)));
          float turn=abs(gap28.x)<abs(gap28.y)?sign(gap28.x):sign(gap28.y);
          vec2 cut=bevel28*turn*.123*joint28;
          n=normalize(n+vec3(cut.x-.24*cut.y,.0,cut.y+.24*cut.x)*entry28);
          float d=abs(along);
          float lip=(1.-smoothstep(.076-aa,.076+aa,d))*inside28;
          float flecks=(1.-smoothstep(.037-aa,.037+aa,d))*inside28*min(1.,.061/aa);
          float pebble=.528;
          if(flecks>.005&&aa<.025){
            vec4 granule=cobble(uv28*1.42);
            float chip28=.179+(.432+.27*granule.y)*smoothstep(-.048,.048,granule.w);
            pebble=mix(chip28,.528,smoothstep(.003,.025,aa));
          }
          vec3 grey28=walkFine*(1.+.28*gritDelta.b+.394*noise2(uv28*119.)*(1.-smoothstep(.006,.025,aa)));
          // 西隣の水盤沿いから連続する明灰色。21の誘導列と重なる手前で元に戻す。
          float poolWalk=(1.-smoothstep(26.,32.,P.x))*(1.-smoothstep(80.1,84.5,P.z));
          grey28*=mix(vec3(1.),vec3(1.019),poolWalk);
          vec3 mouth=mix(vec3(.124,.123,.129),vec3(.323,.332,.361),smoothstep(.042,.071,d));
          // 21-0・4、機関館前から見た黄列両側の舗装。別の縁材は未同定。地色の青みだけを弱める。
          if(P.x>28.8&&P.x<50.2){
            float width=abs((P.z-81.19-(P.x-30.688)*(P.x<30.688?.213671:.253965))*.97);
            float tint=smoothstep(28.8,33.4,P.x)*(1.-smoothstep(45.1,50.2,P.x));
            tint*=1.-smoothstep(.32,1.86,width);
            grey28+=vec3(.031,-.008,-.042)*tint;
          }
          base=mix(base,grey28,front28);
          base=mix(base,panel,entry28);
          base=mix(base,mouth,lip);
          base=mix(base,vec3(.988,.983,1.)*pebble,flecks);
          gloss=mix(gloss,.112+.051*slope,entry28*(1.-lip));
          chip=mix(chip,.388,front28)*(1.-entry28);
          futureSmooth=max(futureSmooth,area28);
          vitrified=mix(vitrified,.893,entry28);
          // 9-4、10-0/2/4。クウェート前の誘導芯を基準に列のテープ、白い矢印と青緑の折れを分離。
          if(u28>22.76&&u28<43.25&&v28>.41&&v28<4.81){
            float u=u28, d=4.43438+.0131632*u-v28;
            float west=clamp((u-26.6)/6.6,0.,1.);
            float east=clamp((u-33.2)/9.8,0.,1.);
            float south=1.291+.022*west-(.015+.070*east)*east;
            float north=3.19+.04*west+.051*east+.082*clamp((26.76-u)/1.66,0.,1.);
            float edge=min(max(abs(d-south),max(25.235-u,u-42.944)+.025),
                           max(abs(d-north),max(25.100-u,u-43.066)+.025));
            // 中列は東端の折返しを確定できず、10-2で確認できた範囲だけ。
            edge=min(edge,max(abs(d-2.266),max(26.68-u,u-37.88)+.025));
            float tape=1.-smoothstep(.025-aa,.025+aa,edge);
            float white=0.;
            if((u>33.23&&u<34.63)||(u>37.&&u<38.12)){
              bool nearArrow=u>37.;
              vec4 mark=nearArrow?(d<1.32?vec4(37.181,.844,1.,.40):vec4(37.878,1.823,-1.,.29)):
                (d<1.32?vec4(33.500,.885,1.,.406):d<2.27?vec4(34.392,1.779,-1.,.353):
                 d<3.24?vec4(33.902,2.762,1.,.478):vec4(33.819,3.853,-1.,.322));
              float a=(u-mark.x)*mark.z,b=abs(d-mark.y);
              float shaft=max(max(-a,a-mark.w),b-.025);
              float head=max(max(-.014-a,a-.093),abs(b-.93*a)-.028);
              float arrow=1.-smoothstep(-aa,aa,min(shaft,head));
              if(nearArrow)tape=max(tape,arrow);else white=arrow;
            }
            if(u>41.78&&u<42.85){
              // 10-4に写る向きの異なる二つの矢。10-0は南に残る短いテープ。
              vec2 a=vec2(2.443-d,u-42.600);
              vec2 b=vec2(u-41.952,d-2.812);
              float x=min(max(abs(a.x-.116)-.122,abs(a.y)-.024),max(abs(a.x-.245)-.024,abs(a.y+.10)-.10));
              float y=min(max(abs(b.x-.107)-.107,abs(b.y)-.024),max(abs(b.x-.215)-.024,abs(b.y+.059)-.070));
              float l=max(max(-.012-a.x,a.x-.086),abs(abs(a.y)-a.x*.96)-.027);
              float h=max(max(-.01-b.x,b.x-.088),abs(abs(b.y)-b.x*.98)-.027);
              float end=max(abs(u-42.666)-.021,abs(d-.637)-.187);
              tape=max(tape,1.-smoothstep(-aa,aa,min(end,min(min(x,y),min(l,h)))));
            }
            float wear=min(1.,.054/aa)*front28;
            // 緑に寄りすぎない青緑。テープの表面に浅い角度の空が映る。
            float skyTape=(1.-smoothstep(.23,.64,abs(view.y)))*(1.-max(after,night));
            vec3 strip=vec3(.314,.518,.633)+skyTape*vec3(.143,.055,.172);
            vec3 stripe=mix(strip,vec3(.715,.711,.885),white);
            float cover=max(tape,white)*wear;
            base=mix(base,stripe*(.938+.116*sampleGrit.b),cover);
            chip*=1.-cover*.76;
          }
        }
        // 7-0〜2。水際側の二列と通路側の二列は千鳥。灰色の帯が東の角で折れる。
        if(u28< -9.38&&u28> -33.45&&v28<.29&&v28> -11.57){
          float southLip=v28+.7225065-.00084965*u28;
          float eastLip=u28+11.9154946+.09852584*v28-.064*max(0.,-6.65-v28);
          float angleLip=max(southLip,eastLip);
          float land=smoothstep(-33.45,-31.78,u28)*smoothstep(-11.57,-8.72,v28);
          float margin=(1.-smoothstep(-.052-aa,-.052+aa,sides))*(1.-smoothstep(-.034-aa,-.034+aa,curb28))*land;
          float path=margin*smoothstep(.65,.94,angleLip);
          float structure=land*(1.-smoothstep(.794-aa,.794+aa,angleLip))*smoothstep(-.045-aa,-.045+aa,angleLip);
          vec3 walk=vec3(.227,.231,.247)*(.853+.301*sampleGrit.b);
          base=mix(base,walk,path);
          if(structure>.001){
            float axis=southLip>eastLip?u28+23.9:v28+1.1;
            float d=angleLip-.422;
            float lane=d<.0?d/.1575:d/.166;
            float row=floor(lane);
            float shift=fract(.5*row);
            vec2 course=vec2((axis-.071)/.163+shift,lane);
            vec2 edge=(.5-abs(fract(course)-.5))*.163;
            float line=(1.-smoothstep(.003-aa,.003+aa,min(edge.x,edge.y)))*min(1.,.005/aa);
            float facing=1.-smoothstep(.12,.57,abs(view.y));
            float slope=1.-smoothstep(-aa,aa,d);
            float brightness=.91+.18*sampleGrit.r;
            vec3 stone=mix(vec3(.124,.133,.164),vec3(.234,.246,.276),slope)*brightness;
            // 7-0の横からの光と7-2の斜めの照り。岸に沿って見たときだけ空の光を戻す。
            float rimView=clamp(-dot(view.xz,vec2(.97239,.23337)),0.,1.);
            vec3 gleam=vec3(.185,.19,.229)+vec3(.158,.143,.134)*rimView;
            stone+=gleam*facing*(1.-max(night,after));
            // 浅い視線で見える磨き面と溝の縁。斜光が強い箇所で反射を重複加算しない。
            float reflected=smoothstep(.56,.72,rimView)*smoothstep(.075,.435,facing)*(1.-max(night,after));
            vec3 blueSky=gleam*vec3(1.,1.144,1.428)*reflected;
            stone+=blueSky*(.766-.50*facing)*(1.-slope);
            stone+=mix(.115,-.093,slope)*line;
            float slot=1.-smoothstep(.027-aa,.027+aa,abs(angleLip-.759));
            float seam=1.-smoothstep(.005-aa,.005+aa,min(abs(angleLip-.727),abs(d)));
            float mesh=.034*step(.004,abs(fract((axis+angleLip)*46.)-.5)*.018)*(1.-smoothstep(.002,.011,aa));
            stone=mix(stone,vec3(.098,.094,.106)+mesh+.29*gleam*facing+blueSky*(1.07-.355*facing),slot);
            stone+=vec3(.157,.165,.183)*seam*min(1.,.008/aa);
            vec2 across=southLip>eastLip?vec2(-.23337,.97239):vec2(.945,.329);
            n=normalize(n-vec3(across.x,0.,across.y)*(.129*slope*structure));
            base=mix(base,stone,structure);
            gloss=mix(gloss,.053+.084*slope,structure);
            vitrified=mix(vitrified,.38+.30*slope,structure*(1.-slot));
          }
          float bank=max(path,structure);
          chip=mix(chip,.223,bank);
          futureSmooth=max(futureSmooth,bank);
        }
      }
      // ポルトガル館前。17・18の敷き分けとリング側の色の境。植栽と既設床を除く。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>179.&&P.x<231.&&P.z>164.&&P.z<225.){
        float x=P.x,z=P.z,d=x-z,r=length(P.xz),aa=clamp(.74*max(dp.x,dp.y),.0012,.109);
        float edge=min((d-15.89-.026*(.5*(x+z)-192.))*.707107,198.48+.015*(x-214.8)-z);
        float reach=smoothstep(179.,184.1,x)*smoothstep(164.,171.,z)*smoothstep(-18.,-13.,d);
        if(x<186.&&z<173.){
          vec2 a=P.xz-vec2(172.,156.8);
          vec2 uv=vec2(dot(a,vec2(.668,.744)),dot(a,vec2(.744,-.668)));
          reach*=smoothstep(11.67,13.32,uv.x);
        }
        reach*=(1.-smoothstep(3.,5.3,edge))*(1.-smoothstep(225.5,231.,x))*(1.-smoothstep(304.8,307.1,r));
        reach*=(1.-max(green,leafCover))*(1.-smoothstep(221.,225.,z));
        if(reach>.0001){
          float apron=smoothstep(-aa,aa,edge);
          float ring=smoothstep(-aa,aa,r-302.57);
          float fleck=1.+.28*gritDelta.b+.35*noise2(P.xz*119.)*(1.-smoothstep(.006,.025,aa));
          vec3 floor20=mix(walkFine,walkBlock,apron);
          floor20=mix(floor20,ringFine,ring);
          floor20*=mix(fleck,.43*fleck+.57,apron);
          // 西寄りの2本だけ。ほかは実写17・18・33番に合わせて ext-common-q-lid-spots.js に置く。
          if(d>1.82&&d<2.85){
            float s=(x+z-380.)*.707107,cut=2.;
            cut=min(cut,max(abs(s-(-8.2824))-0.4146,abs(d-2.2521)*.707107));
            cut=min(cut,max(abs(s-(-10.2215))-0.3619,abs(d-2.1735)*.707107));
            float dark=(1.-smoothstep(.016-aa,.016+aa,cut))*min(1.,.028/aa);
            floor20*=1.-.773*dark;
          }
          // 18-2・3。エスカレーターの下とリングの境。遮られた直射の代わりに明るい敷材の反射と散乱を受ける。
          vec2 offset=P.xz-vec2(190.920773,199.733012);
          float rise=dot(offset,vec2(.677,.736));
          float side=dot(offset,vec2(-.736,.677));
          float openSide=smoothstep(-17.,-11.,side)*(1.-smoothstep(2.8,8.6,side));
          float under=smoothstep(4.,12.,rise)*(1.-smoothstep(26.,31.,rise));
          workPale=max(workPale,reach*under*openSide*mix(.847,.525,ring));
          base=mix(base,floor20,reach);
          chip=mix(chip,mix(.322,.138,apron),reach);
          futureSmooth=max(futureSmooth,reach);
        }
      }
      // 11-0・11-4。ブラジル前、北の建物と道路の間。折返しの白線と山形の方向は個別に採寸。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>93.&&P.x<135.&&P.z>79.&&P.z<111.){
        vec2 p26=P.xz-vec2(108.367,97.464);
        vec2 uv26=vec2(p26.x+.316*p26.y,p26.y-.316*p26.x)*.953525;
        float u=uv26.x,v=uv26.y,aa=clamp(.74*max(dp.x,dp.y),.0012,.109);
        float lip=.42+.013*u-v;
        // 11-0・12-0/1。団体休憩所の前。奥行きの折れの両側は壁の測点を別々に使う。
        float north=P.z-92.303-.338*(P.x-94.34)-.339*max(0.,P.x-113.52);
        float west=v+12.92-max(0.,u-4.19)*1.73;
        float shelter=u<19.33?v+6.56-.077*(u-15.):v+7.81-.071*(u-20.);
        float top=u<5.87?west:u<12.58?v+11.0:u<14.12?v+6.48:shelter;
        float reach=max(lip,(.35-north)*.84);
        float field=smoothstep(-aa,aa,min(reach,top))*smoothstep(-13.85,-12.88,u)*(1.-smoothstep(22.67,23.08,u));
        if(u>5.87&&u<12.58)field*=smoothstep(-11.,-8.91,v);
        field*=1.-max(green,leafCover);
        if(field>.0001){
          vec3 mat26=walkFine;
          vec3 floor26=mat26*(1.+.268*gritDelta.b+.344*noise2(uv26*133.)*(1.-smoothstep(.004,.019,aa)));
          float paint=0.;
          if(u>.47&&u<5.8&&v<-.27){
            bool left=u<2.201,mid=!left&&u<4.115;
            float axis=left?1.24:mid?3.16:5.07;
            float du=abs(u-axis),dir=mid?-1.:1.;
            vec2 peaks=left?vec2(-2.61,-7.32):mid?vec2(-4.29,-9.09):vec2(-1.45,-6.23);
            float turn=(v-(v>(peaks.x+peaks.y)*.5?peaks.x:peaks.y))*dir;
            float offset=abs(turn-du);
            float chevron=max(du-.554,min(offset,abs(offset-.34))*.707107-.068);
            float slot=min(turn+.56,1.046-turn);
            float stroke=max(du-(left?.065:.070),max(slot,max((left?-11.01:mid?-11.25:-9.35)-v,v+(mid||left?.51:1.04))));
            float front=max(abs(v+.51)-.068,max(1.175-u,u-3.23));
            float rear=max(abs(v+11.25)-.068,max(3.09-u,u-4.39));
            float dist=min(min(stroke,chevron),min(front,rear));
            paint=(1.-smoothstep(-aa,aa,dist))*min(1.,.126/aa);
          }
          // ブラジル西戸。協会正面写真と11-3・4で確認。点群3区間の山の間隔336～339mm。
          if(u> -9.72&&u< -8.32&&v> -11.83&&v< -.79){
            float ax=abs(u+9.01925);
            float cycle=-v-.98731*ax-.00663;
            // 一画素がまたぐ山の範囲を積分する。斜めからも山の隙間を残す。
            float footprint=max(.0009,.5*length(vec2(dFdx(cycle),dFdy(cycle))));
            vec2 ends=clamp(vec2(cycle-footprint,cycle+footprint),.846220,11.677836);
            vec2 periodIndex=ends/.338488+.5;
            vec2 covered=floor(periodIndex)*.23384+clamp(fract(periodIndex)*.338488-.052324,.0,.23384);
            float width=clamp(.49*fwidth(u),.00085,.088);
            float mask=1.-smoothstep(-width,width,max(ax-.55895,-11.70-v));
            paint=mask*clamp((covered.y-covered.x)/(2.*footprint),.0,1.);
          }
          floor26=mix(floor26,vec3(.618,.672,.762)*(.933+.134*sampleGrit.b),paint);
          base=mix(base,floor26,field);
          chip=mix(chip,.212-.126*paint,field);
          futureSmooth=max(futureSmooth,field);
        }
      }`}
`:''}${paving&&!film&&forest?forestPaving:''}
      chip*=1.-max(leafCover,green);
      if(mapped)chip*=.37+.61*footpath;
      chip=max(chip,mix(.654,.31,walkRise)*quayWalk);
      chip=mix(chip,.083,max(gateRows,plazaStone))*(1.-gateSlot);
      if(P.y<.08||mapped)washAggregate(base,n,P.xz,chip,max(dp.x,dp.y),rain);
    }`}
${paving&&!film&&!forest?`    // 進歩07の地上。UENOA竣工写真C01/C02、859〜861、06OC95884B/C・95980B/C。
    // 敷地の境は距離に依存させない。建物67の斜面は別材、ここは地表だけ。
    if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x> -176.&&P.x< -108.&&P.z> -59.&&P.z<46.){
      float x=P.x,z=P.z;
      float aa=clamp(.67*max(dp.x,dp.y),.0009,.19);
      // 北の搬入路。二本の淡色の帯とその間の灰色。個別車両と建物の落影は残さない。
      float rear=z+50.24-.089*(x+135.);
      float reach=smoothstep(-165.,-155.,x)*(1.-smoothstep(-117.,-108.,x));
      float lane=reach*smoothstep(-4.3,-2.5,rear)*(1.-smoothstep(6.75,8.65,rear));
      float edge=min(abs(rear),abs(rear-5.69));
      float lightBand=(1.-smoothstep(.253-aa,.253+aa,edge))*smoothstep(-155.,-147.,x);
      // コモンズEと西の赤い棟へ抜ける側道。入口周辺の表面は暗いひび割れを含まない。
      float east=x+134.69+.060*(z-32.);
      float west=x+155.04+.025*(z-32.);
      float side=max(min(east+.85,4.8-east),min(west+1.51,1.55-west));
      float path=smoothstep(-.75,.34,side)*smoothstep(4.1,6.5,rear)*(1.-smoothstep(32.,35.,z));
      float front=33.47+.025*(x+145.);
      float promenade=smoothstep(-176.,-166.,x)*(1.-smoothstep(-119.,-111.,x));
      promenade*=smoothstep(-1.2,1.,z-front+clamp(east,0.,8.))*(1.-smoothstep(40.1,46.,z));
      // 正面、二つの園路の立上りと左の脇道。溝と立上りの形状は植樹床と建築側で扱う。
      float curve=z<17.9?-150.61+1.41*(17.9-z):z<23.?-150.61+.377*(z-17.9):-148.69+.434*(z-23.);
      float rise=(1.18+.073*clamp(z-23.,0.,6.))-abs(x-curve);
      rise=min(rise,z-14.6);
      float right=min(x+143.18-.70*smoothstep(22.7,26.2,z),
        -140.0+3.72*smoothstep(20.,24.,z)-.207*max(z-25.,0.)-x);
      float garden=max(rise,min(z-18.7,right));
      garden=max(garden,min(z-26.48,-152.9+.57*clamp(z-27.,0.,1.25)-x));
      garden=max(garden,z-31.94);
      garden=max(garden,min(z-29.4,1.59-abs(x+144.94)));
      float court=smoothstep(-aa,aa,min(min(west,-east),min(garden,front-z)));
      // 植込みの下や坂の始端で露出する平面も同じ下地。敷地内だけ、東西の隣棟へ越えない。
      float apron=smoothstep(-aa,aa,min(min(west,-east),front-z))*smoothstep(14.7,22.,z);
      court=max(court,apron*.91);
      float useFloor=max(max(lane,path),max(max(court,apron),promenade))*(1.-max(green,leafCover));
      if(useFloor>.0){
        vec3 material=mix(vec3(.459,.463,.489),mix(vec3(.266,.273,.292),vec3(.404,.401,.414),lightBand),lane);
        // 859〜861正面の一般路は側道より明るい灰色。園路の切替線で止める。
        material=mix(material,vec3(.511,.507,.540),promenade);
        material=mix(material,vec3(.59,.548,.521),court);
        float grit=.217*gritDelta.g+.34*noise2(P.xz*53.)*(1.-smoothstep(.005,.026,aa));
        base=mix(base,material*(1.+grit),useFloor);
        n=normalize(mix(n,vec3(0.,1.,0.),useFloor));
        futureSmooth=max(futureSmooth,useFloor);
        washAggregate(base,n,P.xz,useFloor*(1.-lane)*.82,max(dp.x,dp.y),rain);
      }
    }
    // いのちの未来。06OC95980D/E の植栽際と平行な明色帯、東側の小径。
    // 北路の明暗には膜の日陰が重なる。撮影時の影は再現せず、同じ基色に現時刻の陰影を掛ける。
    if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x> -.9&&P.x<50.&&P.z>28.&&P.z<75.){
      float x=P.x,z=P.z;
      float aa=clamp(.65*max(dp.x,dp.y),.001,.17);
      float north=z-33.45+.097*x;
      float east=x-44.45+.24*(z-40.);
      float start=smoothstep(-.82,3.24,x);
      float lane=start*smoothstep(-.18-aa,-.18+aa,north)*(1.-smoothstep(1.26,2.84,east));
      lane*=1.-smoothstep(5.52,6.12,north);
      float joint=abs(north-3.07);
      float strip=(1.-smoothstep(.155-aa,.155+aa,joint))*smoothstep(7.6,13.4,x);
      float rim=1.-smoothstep(.34-aa,.34+aa,north);
      float jointEdge=1.-smoothstep(.054-aa,.054+aa,abs(north+.105));
      float eastWalk=smoothstep(34.,37.3,z)*(1.-smoothstep(66.,72.,z));
      eastWalk*=smoothstep(-1.5,-.59,east)*(1.-smoothstep(1.41,2.09,east));
      float area=max(lane,eastWalk)*(1.-max(green,leafCover));
      if(area>.0){
        vec3 mat=mix(vec3(.425,.433,.463),vec3(.555,.538,.543),max(rim,strip)*lane);
        mat*=1.-.52*lane*jointEdge*min(1.,.061/aa);
        float fleck=.18*gritDelta.g+.21*noise2(P.xz*42.)*(1.-smoothstep(.007,.023,aa));
        base=mix(base,mat*(1.+fleck),area);
        n=normalize(mix(n,vec3(0.,1.,0.),area));
        futureSmooth=max(futureSmooth,area);
      }
    }
    // イタリア館。503-4、504-0・4、盛夏04・05・08。敷地脇の道路と台座は元の仕上げを保つ。
    if(!mapped&&!measuredWest&&abs(P.y)<.068&&P.x< -244.&&P.x> -304.&&P.z> -89.&&P.z< -31.){
      vec2 q=P.xz+vec2(244.877,55.3731);
      float u=dot(q,vec2(-.2847362,.9586059)),d=dot(q,vec2(-.9586059,-.2847362));
      float side=min(20.69,20.39+.038*max(0.,d-24.));
      float court=max(d-37.48,min(u-13.34,d-16.93));
      float bound=min(min(u+16.51,side-u),min(court,302.53-r));
      float aa=clamp(max(dp.x,dp.y)*.61,.0008,.21);
      float weight=smoothstep(-aa,aa,bound)*(1.-max(green,leafCover));
      if(weight>0.){
        futureSmooth=max(futureSmooth,weight);
        float seam=abs(d-47.30);
        float line=1.-smoothstep(.057-aa,.057+aa,seam);
        float fleck=(1.-smoothstep(.004,.019,aa))*(noise2(P.xz*176.)-.5);
        vec3 warm=vec3(.535,.495,.465)*(1.+.086*fleck);
        base=mix(base,warm*(1.-.45*line*min(1.,.057/aa)),weight);
        n=normalize(mix(n,vec3(0.,1.,0.),weight));
      }
    }
`+futurePaving:''}  }
  #elif !defined(FACADES)
  if(kind==2){
    vec3 photo=U.x<1.5?texture2D(tex,U).rgb:vec3(0.);
    vec2 local=vec2(atan(P.z,P.x)*322.,r);
    float h=P.y;
    bool top=h>10.8&&n.y>.61,beamTop=false;
    // 屋上の斜面より約1m以上低い平らな面は、床や草ではなく梁の上の面。屋上の草と防水シートの塗りを掛けず、木のままにする。
    // 斜面の切片は ext-r-edging.js の136区分を、北の下がりと北東の盛り上がりの2つで近似（平らな面での誤差は約0.3m）。
    // 屋根と同じ傾きで半径の方向へ登る斜めの梁も同じ。斜路と階段は円周の方向へ登るので当たらない。
    bool level=n.y>.985;
    if(top&&(level||dot(n.xz,P.xz)< -.25*r)&&r>314.83&&U.x<1.5){
      float part=fract(atan(P.x,-P.z)/6.2831853+1.)*136.-.5;
      float under=.3485*r-97.29-.93*(1.-clamp(min(part,136.-part)/21.,0.,1.))+3.1*max(0.,1.-abs(part-28.1)/5.8)-h;
      // 斜面を抜ける通路の床（高さ約12〜13m）は、写真が緑か、外側で木の茶色の所だけを梁とみなす。
      if(under>(level&&r>322.?1.:1.4)&&(h>13.1||h<11.9||photo.g>photo.r*.95&&photo.r<.59||r>322.&&photo.r>photo.g*1.18)){top=false;beamTop=true;photo=vec3(0.);}
    }
    if(top && U.x<1.5){
      base=photo;
      // 離れて見た草。空中写真では床板の2〜5割の明るさ（協会の360度実写752-2では約2.5割）で、黄緑に光らない。
      float tuft=texture2D(grain,local*vec2(.53,.21)).g*.6+texture2D(grain,local.yx*vec2(.097,.17)).g*.4,farGrass=smoothstep(36.,60.,dist);
      vec3 meadow=vec3(.205,.255,.105)*(.45+1.1*smoothstep(.3,.7,tuft));
      if(photo.g>photo.r*.95 && photo.r<.59 && r>314.0)
      {
        // 斜面の植え分け。空中写真の色で、丈の高い草、低く暗い株、枯れ色の帯に分ける。
        vec3 blade=texture2D(grass,local*.27).rgb,leaf=texture2D(grass,local.yx*.83+.37).rgb;
        float lush=smoothstep(.006,.034,photo.g-(photo.r+photo.b)*.5),dry=smoothstep(.012,.04,photo.r-photo.b);
        // 低い株の帯は、株の間に黒い土が見える（784-0、752-2、834-1）。
        float soil=smoothstep(.40,.62,texture2D(grain,local*.31).g+.35*(texture2D(grain,local.yx*.083).g-.5));
        base=mix(mix(leaf*vec3(.60,.80,.52),vec3(.105,.088,.078)*(.75+.5*leaf.g),.72*soil),blade*vec3(.66,1.02,.55),lush);
        base=mix(base,blade*vec3(.74,.82,.47),dry);
        // 株の立つ範囲は葉の陰で暗い。株を描かない遠くは、葉先の明るい黄緑と陰の粒に見せる。
        float far=.5+.5*smoothstep(36.,60.,dist);
        base=mix(base*.66,mix(base*(.45+1.1*smoothstep(.3,.7,tuft)),meadow,.75),far);
      }
      // 通路の外縁。731-0、752-2、784-0の実写では、床と植栽の間に細い灰色の縁がまっすぐ通る。
      bool deckSide=photo.r>.7&&photo.b<photo.r*.86;
      bool curb=r>=314.83&&r<315.02&&!deckSide&&photo.r>.42;
      bool verge=r>=315.02&&r<316.6&&!deckSide;
      if(verge&&photo.r>.45)base=mix(texture2D(grass,local*.27).rgb*vec3(.60,.92,.52),meadow,farGrass);
      if(curb)base=vec3(.50,.505,.51)*(.90+.18*texture2D(grain,local*.21).g);
      // 斜面を抜ける通路の壁ぎわ（44番のトイレ、方位328.95〜329.4度。北東の57.1度と東の93.1度の左右約4m）。測量の抜けが白く残っていた所も草にする。
      else if(photo.r>.42&&r>314.83&&r<322.&&(abs(atan(P.x,-P.z)+.5381)<.0040||abs(atan(P.x,-P.z)-.9964)<.012||abs(atan(P.x,-P.z)-1.6252)<.012))base=meadow;
      else if(photo.r>.7&&!verge){
        // 832-1・2、784-0、822-2。二つの草地の間は白い防水の面、東と南東は外側の木の通路と乾いた草。
        float whiteSheet=smoothstep(.86,.93,photo.b/photo.r)*step(314.83,r);
        vec3 outerDeck=texture2D(wood,vec2((r-310.)*.195,local.x*(1296./(322.*6.283185307)))).rgb;
        outerDeck=(.335+.405*mix(vec3(dot(outerDeck,vec3(.32,.51,.17))),outerDeck,.30))*vec3(1.087,1.060,.998);
        vec3 drySlope=texture2D(grass,local*.27).rgb*vec3(1.02,.98,.62);
                // 防水シート。協会の360度実写（821-1、850-4）では青みのある白、昼の動画2本（vpPcCDuBP5g、PJ9Ier-RM2I）では無彩色の白。その間に置く。約2mごとに継ぎ目が斜面の上下へ通る。
        float lap=abs(fract(local.x*.5)-.5)*2.,lapWide=.014+dist*.0011;
        vec3 sheet=vec3(.568,.600,.642)*(.95+.10*texture2D(grain,local*.043).g);
        sheet*=1.-.17*(1.-smoothstep(lapWide*.5,lapWide,lap))*min(1.,.03/lapWide+.25)*exp(-dist*.012);
        base=mix(mix(outerDeck,drySlope,smoothstep(328.5,330.,r)),sheet,whiteSheet);
      }
      float east=atan(P.x,-P.z);
      // 741-3、742-4、743-0。東の芝は、灰色の縁をはさまず床板に直に接する。
      if(r>=314.83&&east>1.035&&east<1.576){
        // 740〜742、815〜818。東の方位59.3〜90.3度は、上の通路の両側とも短く刈った芝。防水の面は無い。
        if(r>321.35&&r<325.8){
          vec2 deck=vec2((r-310.)*.195,local.x*(1296./(322.*6.283185307)));
          vec3 stock=texture2D(wood,deck).rgb;
          base=(.335+.405*mix(vec3(dot(stock,vec3(.32,.51,.17))),stock,.30))*vec3(1.087,1.060,.998);
        }else{
          float worn=texture2D(grain,local*.019).g*.65+texture2D(grain,local.yx*.071).g*.35;
          // 空中写真では、両端の幅約11mと16mが踏まれて明るい。360度実写にはっきりした境は無いので淡くする。
          float path=step(325.8,r)*(smoothstep(1.052,1.060,east)*(1.-smoothstep(1.087,1.095,east))+smoothstep(1.507,1.515,east));
          // 葉と枯れ葉の細かい凹凸。離れると平均へ寄せ、ちらつかせない。
          float fine=1.-smoothstep(14.,42.,dist),stub=texture2D(grass,local*.61).g+fine*(noise2(P.xz*7.3)*.34+noise2(P.zx*19.)*.40*(1.-smoothstep(6.,20.,dist)));
          base=mix(vec3(.225,.290,.150),vec3(.365,.350,.250),clamp(smoothstep(.36,.64,worn)*.85+path*.3,0.,1.))*max(.16,.45+1.25*stub);
          // 張った芝の継ぎ目。816〜818では約1mおきに、緑の濃い細い筋が通路と平行に通る。
          float sod=abs(fract((r+.10*texture2D(grain,local*.11).g)/.98)-.5)*2.;
          base=mix(base,vec3(.24,.35,.15)*(.6+.9*stub),smoothstep(.90,.99,sod)*.34*fine*smoothstep(.40,.60,texture2D(grain,local*.047).g));
          // 743-0。内側の斜面の方位62度より北は緑の濃い芝で、縄を境に南は枯れた芝。空中写真の外側は方位60.4度が境。
          base*=mix(vec3(1.),vec3(.78,.98,.76),1.-smoothstep(0.,.004,east-(r<321.4?1.083:1.054)));
        }
      }else if(r>=314.83&&r<321.&&h<13.1&&underRamp(degrees(east),r)){
        // 734、750、768、786、792。斜路の下の植え床が無い所は、通路と同じ板の床が奥まで続く。
        vec3 stock=texture2D(wood,vec2((r-310.)*.195,local.x*(1296./(322.*6.283185307)))).rgb;
        base=(.335+.405*mix(vec3(dot(stock,vec3(.32,.51,.17))),stock,.30))*vec3(1.087,1.060,.998);
      }else if(n.y<.985&&underDeck(degrees(east),r)){
        // 735、736、787、792、800。高い歩廊の真下に草は無く、白い防水シートが日陰に続く。北東の750だけは板張り。
        if(east>.6&&east<1.05){
          vec3 stock=texture2D(wood,vec2((r-310.)*.195,local.x*(1296./(322.*6.283185307)))).rgb;
          base=(.335+.405*mix(vec3(dot(stock,vec3(.32,.51,.17))),stock,.30))*vec3(1.087,1.060,.998);
        }else base=vec3(.568,.600,.642)*(.95+.10*texture2D(grain,local*.043).g);
        base*=.55;// 真上約2mの床板が空をふさぐ分
      }else if(r>322.&&photo.r>photo.g*1.18&&(east>.621&&east<.653||east< -1.874&&east> -1.916))base=meadow;
      if(r<314.83){
        // RU-in13・65・73。外側も植栽前の手すりの足元まで同じ横張り。
        if(r<307.85)base=tile*1.58;
        else{
          // RU-in の通路では板目が誘導帯を横切る。13枚の木目画像を一周で整数回にする。
          vec2 deck=vec2((r-310.)*.195,local.x*(1296./(322.*6.283185307)));
          vec3 stock=texture2D(wood,deck).rgb;
          float luma=dot(stock,vec3(.32,.51,.17));
          // 741-0（日なたと日陰）、754-2・785-0（曇り）。昇降口前の板と同じ灰色で、境目を出さない。
          base=(.335+.405*mix(vec3(luma),stock,.30))*vec3(1.087,1.060,.998);
          if(dist<45.)n=surfaceNormal(woodNormal,deck,n,cameraPosition-P,.27);
        }
      }
    }else{
      // 梁の上の面は、長さの方向に木目を通す。
      vec2 grainDir=U.x>1.5?U:beamTop?vec2(2.+mod((local.x+local.y)*.203,4.),h*.27):vec2(h*.193,(local.x+local.y)*.27);
      base=glulam(grainDir,local,P,n,dist);
      // 木柱が仕上げ面に直接接する。下端の土はねと濡れは色だけにとどめる。
      base*=1.-.048*exp(-4.2*max(.0,h));
      // 741-3、742-4、750、764、777、787、794。芝の際と張り出した植え床の手前の床は平ら。測量の誤差で残る高さ10cmの段の側面を、床板と同じ色にする。
      if(r>312.&&r<315.1&&roofStep(h,degrees(atan(P.x,-P.z)))){
        vec3 stock=texture2D(wood,vec2((r-310.)*.195,local.x*(1296./(322.*6.283185307)))).rgb;
        base=(.335+.405*mix(vec3(dot(stock,vec3(.32,.51,.17))),stock,.30))*vec3(1.087,1.060,.998);
      }
      // 膜の屋根の裏（569、631、645、663番）。模様の無い白い布で、上からの光が透けて木より明るい。
      bool veil=photo.r>.77&&photo.g>.77;
      if(veil)base=vec3(.750,.813,.712)*(.97+.06*texture2D(grain,local*.11).g);
      occ=(.91+.09*smoothstep(0.,.8,h))*(veil&&n.y<-.8&&h>12.?1.85:1.);
    }
    gloss=.045;
  }else if(kind==3){
    base=texture2D(wood,vec2(P.x+P.z,P.y)*.38).rgb*tint;
  }else
  #endif
  if(kind==0){
    if(mapped)base=texture2D(tex,U).rgb;
    if(length(base)<.058)base=vec3(.16,.18,.2);
    // シンガポール館の球。832-1の実写は鮮やかな赤。元の画像は淡い桃色で、明るい所の反射まで写っていた。
    if(${spot(76,77)}&&mapped&&P.y>.5&&P.x> -301.&&P.x< -280.&&P.z> -15.&&P.z<6.&&distance(P.xz,vec2(-290.4,-4.2))<10.3&&base.r>base.g*1.12&&base.r>base.b*1.12&&base.g>.30)
      base=vec3(.66,.115,.125)*(.62+.52*dot(base,vec3(.3,.5,.2)));
    if(mapped&&n.y>.9&&P.y>5.5){
      // 館の屋根。元の画像の濃淡は大阪市の2025年の空中写真と合うが、日なたでは濃い灰色の屋根が白い屋根と見分けにくい。白い屋根は変えない。黄みのある草の屋根や木の床も変えない。
      float roofTone=dot(base,vec3(.3,.5,.2));
      // コモンズBと隣の小さな棟。空中写真と北側の半分は白い折板。
      float whiteRoof=step(-162.,P.x)*step(P.x,-104.)*step(-100.,P.z)*step(P.z,-49.)*(1.-smoothstep(.50,.66,roofTone));
      base=mix(base*(1.-.42*smoothstep(-.012,.03,base.b-base.r)*smoothstep(.14,.26,roofTone)*(1.-smoothstep(.56,.78,roofTone))),vec3(.90,.925,.935)*(.965+.05*smoothstep(.30,.42,abs(fract(P.x*.55+P.z*.045)-.5))),whiteRoof);
    }
    // カナダ館の外壁。歩行動画 LGA2JUZCGQ4 の20秒と協会の360度実写 566-3・4 では、つやのない白い折れ板。元の画像には影と空の青黒さが写り込んでいた。開口の暗い所は変えない。
    if(${spot(1,11,13,14,47,56,57)}&&mapped&&abs(n.y)<.72&&P.y>.1&&P.x>200.&&P.x<262.){
      vec2 iceberg=mat2(.765,-.643,.643,.765)*(P.xz-vec2(221.,102.));
      if(iceberg.x> -.3&&iceberg.x<51.&&iceberg.y> -1.&&iceberg.y<34.){
        float shell56=dot(base,vec3(.3,.5,.2));
        // 広場に向いた面は、元の写真の濃淡を使わず塗り直す（稜線の黒いにじみも消える）。
        bool mouth=P.z>143.4&&P.z<151.6&&P.y<5.4||P.z>134.4&&P.z<140.6&&P.y<8.8;
        float fresh=n.x>.45?(mouth?0.:1.):smoothstep(3.6,4.2,P.y); // 離れて見る形では開口が絵なので、開口の範囲だけ暗さを残す
        base=mix(base,vec3(.86,.875,.90)*(.95+.09*mix(smoothstep(.15,.65,shell56),.9,fresh)),max(fresh,smoothstep(.10,.19,shell56)));
      }
    }
    // EXPOホール手前の黒い棟（55-1）。写真を使わず、折板と黒い横張りの板で塗り直す。
    if(${spot(46,55,57)}&&P.x>285.&&P.x<352.&&P.z>172.&&P.z<214.&&P.y<8.7)base=hall55(P,n,base,dist,mapped);
    if(${spot(46,55,57)}&&mapped&&P.x>225.&&P.x<347.&&P.z>210.&&P.z<277.)base=shell57(P,n,base,dist);
    if(${spot(52)}&&mapped&&P.x>122.&&P.x<146.&&P.z>66.&&P.z<101.)base=rest52(P,n,base,dist);
    if(${spot(52,56)}&&mapped&&P.x>146.&&P.x<179.&&P.z>86.&&P.z<122.)base=aust52(P,n,base,dist);
    if(${spot(47,52,56)}&&mapped&&P.x>181.&&P.x<259.&&P.z>80.&&P.z<153.5)base=rear56(P,n,base,dist);
    if(${spot(47,56)}&&mapped&&P.x>221.&&P.x<285.&&P.z>45.&&P.z<84.)base=sail47(P,n,base,dist);
    // 中央南東の館の屋根。大阪市の2025年の空中写真と、リング上の360度実写 736-3・737-4 から。白い無地に見えた面へ折板の山を入れ、えび茶の屋根は実物の濃さへ。
    if(${spot(12,14,19,47,48,52,56,60)}&&mapped&&n.y>.85&&P.y>4.&&P.x>95.&&P.x<300.&&P.z> -90.&&P.z<120.){
      vec4 seam=vec4(0.);
      if(P.x>252.&&P.z>10.&&P.z<54.)seam=vec4(.958,.285,.5,.10);
      else if(P.x>172.&&P.x<240.&&P.z>2.&&P.z<56.&&abs(dot(P.xz-vec2(204.1,28.8),vec2(.540,.842)))<12.4)seam=vec4(.848,-.530,.5,.10);
      else if(P.x<168.&&P.z<-38.)seam=vec4(.976,-.218,.5,.10);
      if(seam.z>0.&&dot(base,vec3(.3,.5,.2))>.42){
        float fold=dot(P.xz,seam.xy)/seam.z,blur=fwidth(fold);
        float ridge=smoothstep(.30-blur,.42+blur,abs(fract(fold)-.5));
        base=mix(vec3(.57,.587,.602),base*vec3(.62,.64,.655),.18)*(1.03-seam.w*.9*mix(ridge,.35,smoothstep(.14,.32,blur)));
      }
      // フランス館の屋上緑化。乾いた黄みの緑
      if(seam.z==0.&&P.x>150.&&P.x<232.&&P.z> -48.&&P.z<40.&&P.y>9.&&base.g>base.b*1.02&&dot(base,vec3(.3,.5,.2))<.62)base*=vec3(.84,.82,.78);
      if(P.x>140.&&P.x<182.&&P.z>78.&&base.r>base.b*1.18&&base.r>base.g*1.18)base*=vec3(1.);
    }
    base=pow(base,vec3(.93))*vec3(1.02,1.025,1.025);
    // ベルギー館の外壁。協会の360度実写 81-3・82-4・84-3 では、上が半透明の乳白色、足元が白い板。元の画像には夕方の青い影が写り込んでいた。
    // 館名の文字（画像の隅の一升）、窓と扉の暗い所は変えない。
    if(${spot(38,40)}&&mapped&&abs(n.y)<.5&&P.y>.1&&P.y<12.6){
      vec2 h=P.xz-vec2(-257.44,-105.8);
      vec2 k=vec2(h.x*.958+h.y*.287,h.x*.287-h.y*.958);
      if(abs(k.x)<16.&&k.y> -25.5&&k.y<17.6&&!(U.x>.028&&U.x<.0655&&U.y>.966)){
        float shade40=dot(base,vec3(.3,.5,.2));
        float skin=smoothstep(.012,.05,max(base.b,base.g)-base.r)*smoothstep(.13,.22,shade40);
        skin=max(skin,smoothstep(.10,.17,shade40)*(1.-smoothstep(4.2,4.7,P.y)));
        base=mix(base,vec3(.87,.888,.912)*(.91+.16*smoothstep(.15,.65,shade40)),skin);
      }
    }
    #ifdef FACADES
    // クラゲ館西の芝。Inochi-25、26。区画53の西斜面の外壁番号は78。斜面の緑の部分だけ。日時計の台座を除く。
    if(venueGroup==53&&building==78.&&P.x< -8.45&&P.x> -21.32&&P.z>93.06&&P.z<110.1&&P.y<1.98&&
       base.g>base.b+.081&&base.g>base.r+.021&&distance(P.xz,vec2(-21.232,110.809))>1.18){
      vec2 p=P.xz;
      float boundary=min(min(p.x+21.32,-8.45-p.x),min(p.y-93.06,110.1-p.y));
      float rim=smoothstep(.0,.59,boundary)*(1.-smoothstep(1.54,1.98,P.y));
      vec2 tilt=vec2(1.04,.56)*P.y;
      vec3 cut=texture2D(grass,p*.74+tilt*.47).rgb;
      float strands=texture2D(grain,vec2(.86*p.x+.53*p.y,.86*p.y-.53*p.x)+tilt*.99).r;
      float north=1.-smoothstep(104.7,106.3,p.y);
      float lush=1.-smoothstep(.44,1.24,length((p-vec2(-19.84,108.28))*vec2(1.03,.62))+.31*(strands-.49));
      float tuft=1.-smoothstep(.26,.86,length((p-vec2(-16.52,107.34))*vec2(1.14,.51)));
      vec3 lawn=mix(vec3(.376,.39,.207),vec3(.203,.322,.068),max(lush,tuft));
      lawn+=north*vec3(.011,.016,.008);
      lawn*=clamp(.94+1.16*(cut.g-.365)+.93*(strands-.5)+.46*(sampleGrit.r-.5),.49,1.42);
      base=mix(base,lawn,rim*.90);
    }
    if(building==12.)base=ceramics(P,n,base,sampleGrit);
    if(mapped&&venueGroup==47){
      if(building==52.)base=drape47(P,n,base,dist);
      else if(building==53.)base=fest47(P,n,base,dist);
      else if(building==54.)base=station47(P,n,base,dist);
      else if(building==58.)base=eaves47(P,n,base,dist);
    }
    // 西側の低い棟の屋根。大阪市の2025年の空中写真では濃い灰色の折板で、日なたでは白い屋根と見分けにくかった。白と茶の屋根は変えない。
    if(n.y>.9&&P.y>3.3&&P.y<=5.5&&P.x< -434.&&P.z> -512.&&P.z< -150.&&(venueGroup==26||venueGroup==44||venueGroup==27)){
      float lowTone=dot(base,vec3(.3,.5,.2));
      float greyRoof=smoothstep(.10,.20,lowTone)*(1.-smoothstep(.62,.76,lowTone))*(1.-smoothstep(.07,.15,max(abs(base.r-base.g),abs(base.g-base.b))));
      base=mix(base,lowTone*vec3(.735,.775,.825),greyRoof);
    }
    // 円形の広場の南の黒い棟（トイレと更衣室）。338-1・339-3・340-2 はつや消しの黒い角波。元の画像の青いぼけを使わない。
    if(mapped&&venueGroup==44&&abs(n.y)<.5&&P.x> -760.&&P.x< -699.5&&P.z> -370.&&P.z< -292.){
      float ribAt=dot(P.xz,normalize(vec2(-n.z,n.x)))/.12,ribWide=fwidth(ribAt);
      base=vec3(.070,.071,.074)*(1.-.34*smoothstep(.44,.56,abs(fract(ribAt)-.5)*2.)*(1.-smoothstep(.25,.6,ribWide)));
    }
    if(${spot(4)}&&building==4.){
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
    #ifdef FACADES
    // 西の端の棟の屋根に貼られていた、ぼやけた空中写真をやめる。近景、遠景、外形だけの表示に同じ式が効く。
    // 濃い灰色と白の折板は約0.5mと約0.45m間隔の山、海側と広場の白い膜は継ぎ目のない布。色は大阪市の2025年の空中写真から。
    // 西ゲートの西端の2棟で、別の部品の壁に覆われず残る面。
    if(mapped&&venueGroup==44&&P.x< -560.&&P.z> -300.&&(P.x> -709.||P.z> -291.)&&P.y>3.3&&abs(n.y)<.5){
      vec2 gateOut=vec2(.5538,-.8327);
      // 広場側の庇の上に出る壁は、下の壁と同じ黒い縦の折板。へりの内側だけ屋根の灰色。
      if(dot(n.xz,gateOut)>.7&&dot(P.xz,gateOut)>-167.){float fold=dot(P.xz,vec2(.8327,.5538))/.182;base=vec3(.24,.245,.262)*mix(.72+.28*smoothstep(.12,.3,abs(fract(fold)-.5)),.92,smoothstep(.25,.7,fwidth(fold)));}
      else base=vec3(.338,.343,.348);
    }
    if(mapped&&P.x< -560.&&P.y>2.3&&abs(n.y)>.75&&venueGroup>=25&&(venueGroup<=27||venueGroup==44)){
      vec2 westAxis=vec2(dot(P.xz,vec2(.8327,.5538)),dot(P.xz,vec2(-.5538,.8327)));
      bool westHall=venueGroup==25&&P.x> -675.&&P.z> -571.;
      bool westSheet=venueGroup==25&&!westHall||venueGroup==27&&P.z< -425.;
      bool westDome=venueGroup==44&&P.x< -709.&&P.x> -731.&&P.z> -317.&&P.z< -291.;
      bool westSmall=venueGroup==27&&!westSheet&&(P.y<4.3&&P.x< -825.&&P.z< -404.||P.x< -846.);
      if(!westDome&&!westSmall){
        float soil=noise2(P.xz*.23)*.6+noise2(P.xz*1.3)*.4;
        if(westSheet)base=vec3(.872,.868,.856)*(1.+.035*soil+.012*noise2(P.xz*41.)*(1.-smoothstep(.01,.05,fwidth(P.x)+fwidth(P.z))));
        else if(n.y>0.){
          bool pale=venueGroup==44&&P.x> -690.&&P.z< -300.||venueGroup==26&&westAxis.x> -736.;
          bool alongX=venueGroup==25||venueGroup==44&&P.z> -300.||venueGroup==26&&westAxis.x< -777.5;
          float pitch=pale?.45:.5,ribAt=(alongX?westAxis.x:westAxis.y)/pitch,ribWide=fwidth(ribAt);
          // 山の頂の明るい帯と、両脇の斜面。細かすぎる距離では平均の明るさへ戻す。
          float wave=abs(fract(ribAt)-.5)*2.,crest=smoothstep(.52,.64,wave),flank=smoothstep(.30,.44,wave)*(1.-crest);
          float rib=mix(1.+.10*(crest-.42)-.24*(flank-.13),1.,smoothstep(.22,.62,ribWide));
          vec3 tone=pale?vec3(.80,.795,.782):venueGroup==27||venueGroup==44&&P.x< -700.&&P.z< -300.?vec3(.232,.236,.242):P.y<3.62?vec3(.215,.219,.225):vec3(.338,.343,.348);
          base=tone*rib*(1.+(pale?.10:.07)*soil);
        }
      }
    }
    #endif
    float b=base.b-base.r;
    float glass=smoothstep(.015,.115,b)*(1.-abs(n.y));
    gloss+=glass*.25;
    base=mix(base,atmosphere(reflect(-view,n)),glass*.21);
    base*=.94+tile*.165;
${saunaRims}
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
  // 屋根のまだら。空の明るさの表は1升が1.25〜1.5mで、屋根のすぐ上は屋根自身の入った升にかかり、所々だけ暗く沈む（レイガーデンで0.30〜0.89）。
  // 屋根は2.6m上の升で読み、全体の明るさは元の平均に合わせる（.8倍）。館内と、開けた丘と、大屋根リングの帯は元のまま。
  if(n.y>.7&&P.y>3.&&ambientLight>.1&&ambientLight<.95&&abs(length(P.xz)-323.)>25.)ambientLight=mix(ambientLight,.8*skyAccess(P+vec3(0.,2.6,0.)),smoothstep(.7,.85,n.y)*smoothstep(3.,4.5,P.y)*smoothstep(.1,.28,ambientLight)*(1.-smoothstep(.87,.95,ambientLight)));
  #if defined(PAVING) || defined(KAZE_GUIDE)
  // 254。skyVolumeの範囲外でZ−474mの端の値を参照するため、足元だけ点群からの天空光を補う。
  if(!mapped&&P.x> -629.&&P.x< -582.&&P.z> -682.&&P.z< -636.&&abs(P.y)<.066){
    vec2 qWind=P.xz+vec2(579.94689,680.955632);
    float uWind=dot(qWind,vec2(-.83082827,-.55652887));
    float dWind=dot(qWind,vec2(-.55652887,.83082827));
    float reach=smoothstep(15.,21.,dWind)*(1.-smoothstep(37.,48.,dWind));
    reach*=smoothstep(-.15,2.6,uWind)*(1.-smoothstep(10.,17.,uWind));
    float openWalk=mix(.68,.787,smoothstep(2.,5.4,uWind))-.098*smoothstep(33.,42.,dWind);
    ambientLight+=max(0.,openWalk-ambientLight)*reach*(1.-after)*(1.-.66*dusk);
  }
  #endif
  vec3 washed=base;
  float iceWall=0.;
${paving&&!film&&!forest?futureAmbient:''}  if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);
  // フェスティバル・ステーションの斜路と階段は、苔のない新しいコンクリート（171-3）。
  if(P.y<.8&&P.x>227.&&P.x<253.){
    vec2 ramp=vec2(dot(P.xz-vec2(187.005,53.128),vec2(.84179,-.5398)),dot(P.xz-vec2(187.005,53.128),vec2(.5398,.84179)));
    if(ramp.x>61.&&ramp.x<72.3&&ramp.y> -12.7&&ramp.y<2.4)base=washed;
  }
  if(!mapped&&P.y<3.6&&P.x>220.&&P.x<253.){
    vec2 porch=vec2(dot(P.xz-vec2(187.005,53.128),vec2(.84179,-.5398)),dot(P.xz-vec2(187.005,53.128),vec2(.5398,.84179)));
    if((porch.x>57.8&&porch.x<61.6&&porch.y> -14.8&&porch.y< -7.6)||(porch.x>60.4&&porch.x<67.7&&porch.y>2.&&porch.y<5.6))base=washed;
  }
  // カナダ館の壁は塗り替えたばかりの白。雨だれと足元の苔を弱める。
  if(${spot(1,11,13,14,47,56,57)}&&kind==0&&P.x>200.&&P.x<262.){
    vec2 iceberg=mat2(.765,-.643,.643,.765)*(P.xz-vec2(221.,102.));
    if(iceberg.x> -.3&&iceberg.x<51.&&iceberg.y> -1.&&iceberg.y<34.){
      base=mix(base,washed,.82);
      // 開口の天井は明るいベージュ。元の画像の黒い影を抜く。
      if(n.y<-.35&&P.y>2.5)base=max(base,vec3(.66,.63,.57));
      iceWall=smoothstep(.45,.75,dot(base,vec3(.3,.5,.2)))*step(.1,P.y)*step(abs(n.y),.72);
      // 塗り込めた板の継ぎ目。動画の拡大で横と縦にうっすら読める。割り付けは2.4m×3.6mの推定。
      // 面の向きの揺れで線がちぎれないよう、館の軸のうち壁に沿う方で割る。
      vec2 plate=vec2((abs(dot(n.xz,vec2(.765,.643)))>abs(dot(n.xz,vec2(-.643,.765)))?iceberg.y:iceberg.x)/3.6,P.y/2.4);
      vec2 thin=max(fwidth(plate),vec2(.0016,.0024));
      vec2 joint=1.-smoothstep(thin*.6,thin*1.6,abs(fract(plate+.5)-.5));
      float fadeOut=1.-smoothstep(.02,.10,max(thin.x,thin.y));
      base*=1.-iceWall*(.036*max(joint.x,joint.y)*fadeOut+.022*(fract(sin(dot(floor(plate+.5),vec2(12.99,78.23)))*43758.5)-.5));
    }
  }
  vec4 bounceLight=radiance(P+n*1.46);
${paving&&!film&&!forest?futureBounce:''}  float rimPower=(kind==2||kind==1&&abs(r-323.)<18.)?1.:kind==5?1.-smoothstep(19.,23.,abs(r-323.)):0.;
  if(kind==1&&!mapped&&abs(P.y)<.08&&abs(r-341.)<1.)rimPower=1.-smoothstep(340.,342.,r);
  if(kind==5&&P.x>285.&&P.x<352.&&P.z>172.&&P.z<214.&&P.y<8.7)base=hall55(P,n,base,dist,false);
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
  if(rimPower>0.)light+=rimPower*mix(vec3(.316,.294,.297),vec3(.102,.073,.061),after)*(1.-ambientLight)${paving&&!film?`*(1.-max(earthWear,eastTrack*step(340.55,r)))*(1.-northDining*(1.-after)*(1.-dusk))`:''};
  vec3 key=mix(vec3(.596,.507,.411),vec3(.98,.67,.307),dusk)*(1.-after*.96);
  float direct=vis*mix(lambert,sqrt(lambert),.492);
  light*=.789+.191*ambientLight;
  // 白い床と白い壁どうしの照り返し。実写では日陰の壁も明るい白に見える。
  light+=iceWall*vec3(.40,.375,.355)*ambientLight*(1.-.8*direct)*(1.-after)*(1.-.6*dusk);
  // 灰色の札で測ると、昼の日なただけ 赤1.14:緑1:青0.83 に寄っていた。昼は白に近い光、夕方は元の色。
  key*=mix(vec3(1.138,1.221,1.469),vec3(1.279,1.221,1.139),dusk*dusk*dusk);
  // 屋根を上から見ると、照り返しの粗さのむらが2.56mおきに繰り返し、にじんだ模様に見える。画素が粗くなるほど平均へ寄せる。
  vec2 roofStep=fwidth(P.xz);
  float grainRough=.34+.36*(n.y>.7&&P.y>2.5?mix(sampleGrit.g,.548,smoothstep(.010,.040,max(roofStep.x,roofStep.y))):sampleGrit.g);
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
${film?`  // 路面印刷に限る。通常の敷材に作品調査域の明暗を重ねない。
  if(workPale>0.)light+=vec3(.631,.546,.43)*workPale*(1.-vis)*(1.-after)*(1.-dusk*.59);
`:''}  float coat=(kind==0?1.25:kind==2?.64:kind==5?1.51:.26);
${paving&&!film?`  // 白い膜からの拡散反射を受ける足元。夜と直射下では照り返しを加えない。
  light+=vec3(.287,.29,.291)*windBed*(1.-direct)*(1.-after)*(1.-dusk*.7);
  // 513・514・516、635・637・659・661。屋根裏の遮光と路面の遮蔽が重なるので、
  // 木架構から床に戻る光は、天空の見え方を使って抑え過ぎないようにする。
  if(underRing>0.){
    float day=underRing*(1.-after)*(1.-dusk*.7);
    float roof=1.-smoothstep(.09,.94,ambientLight);
    // 暗部の順序を保つ。直射を除く赤の入射量に対する傾きは最小でも .31。
    float side=.033+.69*max(.0,.657-light.r*occ);
    light+=vec3(1.,.823,.708)*day*roof*(1.-direct)*side/max(.45,occ);
  }
  if(eastTrack>0.){
    vec3 bouncedWalk=mix(vec3(.254,.252,.307),vec3(.307,.267,.376),step(340.55,r));
    // 674-1・87-4。案内所側は暖色側に比べ、直射光の反射が小さい。
    bouncedWalk+=vec3(.102,.117,.063)*hallFinish;
    // 明るいタイル向けの照り返しを細粒面から外す。木陰、夜間は対象外。
    float matte=hallFinish*(1.-after)*(1.-dusk*.63);
    // 直射に移る時に増える反射を、なくなる散乱光よりやや強く保つ。
    key*=mix(1.,.87,matte);
    key*=1.-.485*hallSoffit*matte;
    coat*=1.-.71*matte;
    light+=bouncedWalk*eastTrack*(1.-direct)*(1.-after)*(1.-dusk*.63);
    // 外周の明るい細粒敷材。677-2と678-4で日中の間接光を校正、夜と他の舗装は不変。
    vec3 skyGain=mix(vec3(.316,.319,.353),vec3(.80,.755,.50),step(340.55,r));
    // 674-1・675-4と87-4。ホール前の濃い敷材を日陰と直射の同じ法線で比較。
    skyGain=mix(skyGain,mix(vec3(.26,.265,.275),vec3(.11,.115,.125),vis),hallFinish);
    float returnLight=eastTrack*(1.-after)*(1.-dusk)*(.94-.14*direct);
    light*=1.+skyGain*returnLight;
  }
  light+=earthWear*vec3(.079,.072,.067)*(1.-ambientLight)*(1.-after);
  if(northDining>0.){
    float spread=northDining*(1.-dusk)*(1.-after)*(1.-rain*.74);
    vec3 diffuse=mix(vec3(.775,.731,.71),vec3(.776,.765,.707),northApron);
    light+=diffuse*spread*(1.-.79*direct)*(.69+.31*ambientLight);
  }
  light+=vec3(1.074,.99,.631)*marketSky*(1.-dusk)*(1.-after)*(1.-night)*(1.-rain*.68);
`:''}  vec3 result=base*(light*occ+key*direct);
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
${paving&&!film&&!forest?futureNight:''}    vec3 fixtures=vec3(0.);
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
${street?`      // 夜のモザンビーク館とコモンズA、マレーシア館。立面から舗装と誘導面に届く光のみ。
      if(P.y<.059&&P.z< -75.&&P.z> -110.&&n.y>.05&&P.x>139.&&P.x<246.){
        float x=P.x,z=P.z;
        float foot=smoothstep(.05,.72,n.y)*(1.-smoothstep(.022,.059,P.y));
        if(x<168.){
          float south=-78.5-.229*(x-150.)-z;
          float north=z+99.53-.095*(x-151.);
          float a=peak(south*.214)*smoothstep(-.17,.84,south)*(1.-smoothstep(8.1,13.4,south));
          float b=peak(north*.184)*smoothstep(-.12,.84,north)*(1.-smoothstep(10.3,14.47,north));
          a*=smoothstep(139.,145.14,x)*(1.-smoothstep(160.4,163.88,x));
          b*=smoothstep(142.4,148.34,x)*(1.-smoothstep(164.61,168.,x));
          fixtures+=foot*base*(a*vec3(.928,.689,.39)+b*vec3(.685,.473,.252));
        }else if(x>215.){
          float lip=z+106.921+.128*(x-227.);
          float e=smoothstep(215.,224.1,x)*(1.-smoothstep(237.61,246.,x));
          e*=smoothstep(-.22,.89,lip)*peak(lip*.142)*(1.-smoothstep(13.74,18.,lip));
          fixtures+=foot*base*e*vec3(.826,.617,.321);
        }
      }
`:''}      if(P.x>423.&&P.z<31.)fixtures+=gateGround(P,n,base,view,true);
      if(P.z< -128.&&(P.x< -421.||P.x< -404.&&P.z> -321.&&P.z< -282.&&gateUV(P.xz,false).y<=121.64))fixtures+=gateGround(P,n,base,view,false);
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
        // 上向きのライン照明。木天井の中央を暗転させず、実写と同様に軒先を抑える。
        vec2 arm=east?vec2(-8.58,8.55):vec2(-7.42,8.58);
        vec2 gap=vec2(gate.y)-arm;
        float lineGlow=peak(gap.x*.205)+peak(gap.y*.205);
        fixtures=incandescentWood*(.54+.33*lineGlow+.11*row-.14*rim)*sat(-n.y);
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
${paving&&!film?`    fixtures+=windGlow*base*max(.0,n.y);
`:''}    float inter=level*(.74+.26*level);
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
    // 広場の施工目地と溝は位置を測ったものを使用。車道用の破断線を一般歩道に散らさない。
${film?`    // 「三つの目」の床はつやの無いゴム。フィルムの印刷のように建物を映さない。
    if(min(distance(P.xz,vec2(-192.89,49.9))-7.3,distance(P.xz,vec2(123.8,202.31))-5.9)<0.)vitrified=.05;
`:''}    result=wetFinish(result,P,n,view,ambientLight,kind==2,vis,dist,vitrified,${film?'1.':paving?'max(1.-asphaltZone(P.xz),max(futureSmooth,max(eastTrack,chowa+kaze)))':'chowa+kaze'});
  }
  #if defined(PAVING)
  ${paving&&!film?`// P28 正面。鏡像の文字面へ届く光線だけ、雨で平滑になった面の赤の反射を保つ。
  if(kind==1&&!mapped&&abs(P.y)<.012&&P.x>49.&&P.x<61.&&P.z>78.8&&P.z<84.16&&
     P.z<80.149+.2421*(P.x-45.)&&captureFloor< -19.&&abs(wetLevel)<.08&&power>.01){
    vec2 axis28=vec2(-.3168,.94849);
    float facing28=dot(view.xz,axis28);
    float depth28=dot(P.xz-vec2(53.003,79.554),axis28);
    float run28=depth28/max(facing28,.075);
    float signX=P.x-run28*view.x;
    float signY=run28*view.y+.024;
    float latin=max(abs(signX-54.3425)-1.3395,abs(signY-.314)-.266);
    float han=max(abs(signX-56.2275)-.4555,abs(signY-1.06)-.87);
    float mask28=(1.-smoothstep(.039,.197,min(latin,han)))*smoothstep(.13,.29,facing28)*smoothstep(.013,.114,depth28);
    if(mask28>.001){
      vec4 q28=wetProjection*vec4(P.x,wetLevel,P.z,1.);
      vec2 tex28=q28.xy*.5/max(.001,q28.w)+.5;
      vec2 rim28=min(tex28,1.-tex28);
      mask28*=smoothstep(.0,.057,min(rim28.x,rim28.y))*step(.001,q28.w);
      vec2 texel28=1./vec2(textureSize(wetMirror,0));
      vec2 rough28=vec2(noise2(P.xz*63.),noise2(P.xz*133.));
      tex28+=texel28*rough28*vec2(2.51,5.26);
      // 立体と遮蔽物を既存の鏡像から再利用。赤く発光する画素がなければ色を発生させない。
      vec3 light28=textureLod(wetMirror,tex28,mix(1.45,.57,rain)).rgb;
      vec2 blur28=vec2(.0,texel28.y*3.72);
      light28=light28*.65+.175*(textureLod(wetMirror,tex28-blur28,1.63).rgb+textureLod(wetMirror,tex28+blur28,1.63).rgb);
      float red28=max(.0,light28.r-1.48*max(light28.g,light28.b));
      red28*=smoothstep(.19,.54,light28.r)*smoothstep(.042,.264,red28);
      float sheen28=mask28*power*mix(.244,.517,rain)*(.869+.51*rough28.x+.54*rough28.y);
      float reflected=min(1.17,red28)*smoothstep(.19,.94,red28)*sheen28*(1.-.69*smoothstep(.35,.91,view.y));
      result.r=max(result.r,reflected);
    }
  }
`:''}
  #endif
  #ifdef FACADES
  if(building==77.)result=wetWall(result,n,view,base,power,dist);
  #endif
  if(any(isnan(result))||any(isinf(result)))result=max(base*.41,vec3(.027));
  #ifdef LUMINOUS_SHELL
`+shellJoints+`
  #endif
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);
  #ifdef FACADES
  // X02の簡略面。流下が読み取れる間だけ、黒い外壁に近景と同じ履歴用の印を付ける。
  if(building==77.&&P.y>.1&&P.y<11.94&&abs(n.y)<.54&&dist<96.)
    gl_FragColor.a=.125;
  #endif
}`
const frag=surfaceFragment(false)
export async function sunlight(renderer,scene,terrainSource,mobile,lightweight=false,finish=''){
  const cutouts=[]
  // 地形と測量表だけを先に受け取る。光の立体データと地表の画像は、形状の組み立てでは中身を参照しない。
  const [optData,course,future,terrain]=await Promise.all([readModel('model/optics.bin','arrayBuffer'),readModel('model/signature-course.dat','gzip'),readModel('model/future-paving.dat','gzip'),terrainSource])
  if(course.byteLength!==1344*171)throw Error('シグネチャーゾーンの測量表のサイズが違います')
  const sun=v3(-.88,1.18,.49).normalize()
  const optics=new T.DataTexture(new Float32Array(optData),4,256,T.RGBAFormat,T.FloatType)
  optics.needsUpdate=true
  // 226、228、229。測れた敷材の明暗だけを2ビットで保持。未記録は元のまま。
  const tones=new Uint8Array(12288),cells=atob("ugIDuwID5wIN6gIzFAPAFQMDFgMXFwMQGgMwGwMzRQPwRgPXRwNMSgPAdQMwdgPUdwM0eAMDewPAfAMNpQMwpgMQpwMzqAMdrAME1QM81gMz1wNz2AMF2wPw3AMBBQQwBgQUBwR9CAQxCQQDCwQwDAREDQQBNgQ3NwR9OARUOQQDPAQwZAQwZQQDZgQUZwRNaARwaQQQbAQ8jwTDkAQBlQQQlgQBmAQPnAQwnQTEvQQwwwQwxARDxQTHxgQFyQTAzATAzQRA7QQw7gTw7wRD8AQw8QRf8gQT8wQw9AQP9QQz9gQ0+ATA+gQM/QRV/gQVHwUMIAXDIQUcIgX/IwUzJQUMLQVDLgUDSwUwTAUUTQUQTgUBTwUPUAXwUQU8UgUDUwUwVAU8VQXPewXAfAUEfQVDfgU8gAUzggUxgwUPhAX/qgU8qwXBrAX1rQU8rgUBrwUzsAUxsQUMswUH2QUD2gU82wUB3AUD3gUM3wVx4AX94QX84gXA4wVwCAbACQYTCgYPCwYBDAZDDQYDDgbDDwYMEQbBEgbANwbAOAYBOQYROgZ8OwbBPAYEPQYzPgYDPwb/QQZBZwbBaAbBaQYEagYwbAZEbQYwbgbRcAbwcQYDlgYElwYwmAbAmQYQmgbwmwYBnAYwnQZAngYTnwYEoAbzxQYEyAYwyQZBygYMzAYFzQYzzgY89QYQ9wZV+QYR+gYw+wYM/AYM/QYB/gYM/wYwAAcDAQczAgcBAwcDIwdAJgdMJwcUKAdAKgcDKwfALAcDLQcVLgcULwfwMAcXMQdPMwcDWgdAWwdAXAcPXQc8Xwf0YQcPYgf8YwcwZAcwiQcEigcxiwcRjAcTjQfBjgfAjwcTkAcRkQdPkgcwkwdAugd8uwfBvAdPvQcxvgfBvwc/wAccwQcwwgcDxAcMxQcwzgcM0AfA0QcT6wfA7QcB7wcQ8AfM8QcQ8gcT8wcP9Af99Qcw9gcD+wcN/Af8/QcD/gc9AQgVAggMHwgxIAj9IQjQIgjDIwgEJAg/JQjQJggwJwgwKgjAKwjELQgDLggNMgjPTghATwgEUAgQUQjxUghMUwhDVAgHVQgDVggTVwh8WgjAWwjAXAjQXQgQXggBYQjAYggDYwgDgQhFggjAgwgPhAhPhQg/hghzhwhAiAh8iQgBiwgEjAgcjQg/jggwjwgQkQhAkggQrgjwsAgwsQjAsggQswjDtAgPtgjMtwgQuAjMuQgxuggDuwgEvAgfvQj8vggzvwgEwggx4AgM4Qgw4ggQ4whD5QjQ5ghM5wjD6Ah86Qjx6ggD6wjA7Ag97QgM7whB8wgBEAkMEQnwEgncEwk0FAlUFQnTFwk/GAlcGQkDHQkEHglAHwk8IwkMJAkMQQlAQgnBQwkBRAk8RQkTRgnMRwlwSAkMSQncTAnwTQkQTglzTwnDUAkDUwkxVAk8cwlQdAkQdQkDdwlQeAkDeQkQfAnAfQnAfwn3gAkQgwlAhAlEognAownQpAkQpQkNpwkMqAlwqQkcrQkDrwkwsAkMtAkEtQkB0wnA1AnA1QnQ1gkN1wn02Akd2QkM3QkD3gkx3wkw4AkD4wnA5AlT5QkMBQrMBgpABwoDCApNCQoDDgrAEAoDEQoTFApDFQoDNgrEOQowPgozQQrDZgoMZwpEaAoxaQoQbwoBlwpwyAoQ+QoMoxAwzhAwzxAQ0RAD0hAD0xAD1BAQ1RAB1xAE/xAQBBFACBEDLxEFMBEUMREwNBFDNREBNhEDYRHwZREHkhFAlREQlhEUxBEQxRFQxhEU9REB9hFQJhIEhBJMhxIwiBIPtBIQtRINthI8txLMuBIBuhIMuxID5BIM5RI85hIN5xIw6BIw6xIDExPAFBMMFRPDFhMDFxPHGBMNGRMwGhMwQxNwRBPDRxMDSBMMShMNdBPQdRMDdhPwdxNzeBMzeRMMehMMpBPApRMPphMwqRPAqhMD1RMw1xMw2RMQAxQzBRQwBhQ0BxTwCRTMMxQ8NhQNNxQQOBT8ORQPYhRAYxRMZBTAZRTzZhTTaBQ9aRTEkhTAkxQDlBQwlRQ8lxQwmBQxmRTTwhTAwxQzxBQ0xRTAxhQMxxQ8yBQDyRTH8hQM8xQT9BTw9RTB9hQP9xRw+BTA+RQwIhUMIxUxJBUDJRUDJhXzJxVQKBUPUhUDUxUBVBUDVRUMVhXAghUcgxUMhBXXhRUDhhXDhxUDshUMsxU8tBUMtRVP4hUz4xXD5BUDERYMEhYMExbDQRYcQhbAIR4wUh7DUx4wgR4/gh5Agx4DsB7AsR4csh4Dsx4ctB4NtR484R5A4h7P4x5c5B5A5R4M5h4PEB/EER9PEh/UEx8MFB8wFR80QB/MQR/MQh/AQx8DRB/wRR8HRh/Mbh8wcB8EcR90ch9Qcx8zdB/AdR8Hdh8MeR8Ueh8wnR/Anh8Dnx8woB9QoR8Eoh/Mox/0pR8wph9DqR8Mqx8/yx/wzB8Qzh/A0B/z0R//1B8z1R8w1h8D2B/A2R/D2h/P2x8D3B88+x/w/B9Q/h/0/x8PACAMASD8AiAxAyAwBCAwBSD9CSBwCiADDCADDSAMDiADKCAwKSAEKiDBKyDALSAMLiD8LyAPMCDDMSAQMiAwNSDPNiABOSDNOiADOyDAPCBDPSBMPyAEWCDxWSAEWiDAXCDwXiBMXyDDYCDHYSAMYiDPYyDDZCAzZSBAaCDPaSBwaiADayDAbSBwbiBHhiAwiCAMiSABiiB/jCDxjiBfjyDAkCADkSDDkiAPmCDwmSDDmiDAnCDcnSAEniANnyAwtCADtSAztiANuCAwuiADuyAwvCBxviDAvyAMwCDcwSB9wiABwyAQxCAzxyAwyCDDySA9yiDAyyDEzCBAzSDAziAPzyAP5CAD5SDM5iAf5yD86CAw6SDw6yDQ7CAD7SDT7iAD7yA/8CDA8SB88iAz8yAz9CAw9SAD9yAE+CAw+SAP+iBA+yAz/CAD/SDN/iAM/yADEiEwFCFMFSEcFiEwFyEHGSHcGiEMGyHwHCEHHSHDIiE/IyHXJCE9JyEDKCE8KSF8KiEEKyE8LCEwLSEMLiFEQCETQSEMQiHwQyENRCHwRSHBRiHQRyEPSSE/SiEMSyEfTCFcTSHMTiHAVCEPViHwWCEUWSF0WiHPXSHAXiEwbyHzcSE/ciHAcyENdCHEdSENdiHUeCFAeSEMeiEDeyEzfCETfSEDhiE0hyEQiCHDiSHAiiEDiyEwjCHAniHwnyHAoCEDoSEMoiF9oyHMpCHPpSEDpiHzpyEDqCEcqSHxqiENqyHMrCEDtyFMuCHAuSHDuiEFuyHPvCHMvSEPzCHAzSHAzyHA0iE80yHA1CF81SHM1iHA1yEx2CHN2SHP6SHA6yFA7CFA/CHA/SEE/iE8/yEVASIMAiLPAyIDBCLcBSI0BiLAByJBCCIPGyIPKyIwLCIMLSJALiLwLyLDMCL9MSLEMiJPMyIMNCLDNSINSiIwSyIDXyIcYSLFYiJTZCLAeiI0jyIQkCI8kSIUkiJwkyI8lSJ/liIPlyIMqiIDwCIMwSLwwiI/wyI8xCLdxSJ0xiIDxyI0yCIP2SLM2iJP8CJM8SLw8iJM8yLM9CL19SIX9iIM9yLN+SIBCiMQISMUIiMUIyPwJCP3JSPfJiNAJyP3KCMDKSMxOCPAOSMDUSMEUiMQVCPcVSPMViN8VyNRWCMPWSM/WiMDaCMMgSNEgiM8hCMQhSN8hiP0hyMRiCMHiSMViiMBmCPAmSPMsSNAsiM8syPAtCNDtSN8tiPMtyMRuCMEuSM9ySMw4iNM4yPA5CMP5SNA5iPc5yMc6SMP6iNwEiRwEyQUFCQMFyQfGCQQGSQwGiTMQiTASCTcSSQMSiTPTSQwTiQMUiQweCQ9eSQzeiQNeyTAfCQNfSQwfiQ9fyQwgiT9gyQBhCRxhSQMhiQMqCQwqSTMqiQBqyTQrCQ0rSQEriQPryQDsSQwsiQMsyQDtCTNtSRPtiRctyQD2CQQ2iQ33CTw3SRA3iQN3yQB4yRz5CQ/5STN5iTA5yQDCSUNCiUDDCUXDSV8DiU3ESUwEiUEEyXMFCUcFSXDOSUMOiUPOyXAPCVNPSUMQSUMQiVEQyUzaSUQaiU/ayUwbCX3bSU8cSUwciUQcyXPdCXNmSX0miUBmyXwnCUQnSV8oCX0oSUPoiUPoyXwySXHyiUByyUQzCVTzSUc0CUN0SV90iUD+CUd+SXE+yUQ/CVAASYdAiYDKCbdKSYdKyYQLCbMLSYDLybAMCYDMSZAMiYDVyYMWCYxWyZAXCZAXybAYSYzhybMiCY0iSYQjybAkCYwkSYDuCYBuSYDuyZAvybApCdA1CdAMygENCgBNihMYyjAZCgTZSgBZihAlihQmigDwyjDxSgwxigExygD8ygQ9CgD9SgD9ijBIykEJCkDJSkQKCkEUykUVCkwVikDgykw5ClAdioBxC4Bxi4Dxy4UyC4w9C7A9S7A9i4M+C4M+S4F+i4BJS8UJi8QJy8MKS8wKi8FKy8MVi8EWC/AXC8EhS8Uhi8DjC8BtS/Auy/DvC8TvS8T")
  for(let i=0;i<cells.length;i+=3)tones[cells.charCodeAt(i)+256*cells.charCodeAt(i+1)]=cells.charCodeAt(i+2)
  // NTT。1=灰色、2=白、3=芝の升。0は既存の面を維持。会期実写と敷材ごとの測点から。
  const fields=new Uint8Array(24576)
  const runs=atob("AP8AAP8AAP8AAP8AAP8AAP8AAP8AAP8AAP8AAP8AAP8AAP8AAP8AAAUAUAEALgBUAQAuAFUBACgAQFBZQFVAVQApAEBVVVEAA1UAKQBAAANVZVVVACkAQAAGVQApAEAABFVZVQApAEBVVgAEVQApAEBVZQAEVQApAEAAA1WVZVUAKQBAVVVWAANVACkAQAAGVQApAEAAA1WVVVYAKQBAAAZVACkAQJVVZQADVQApAEBZVVaVVVkAKgBVWVWmVVUAKgBVVVkAA1UAKgBllQAEVQAqAFVZAARVACoAAAVVFQAqAJVlAANVFQAqAAADVVlVFQAqAFWVAANVFQAqAFVVlVVVFQAqAAADVWVVFQAqAFVVVlVVFgAqAJVVVVlZFQAqAFVZZVVVFQAqAFZVVZVVFQAqAFVVVlaVFQAqAFVZAANVGQAeAGAACwBaVVVZWRUAHgBlGQAKAFRVWVVVFQAdAFBVaQUACQBQZVWVVRUAHABAVaVWVQAJAEBVVVZVFQAcAFSlpVWVFQAJAAAEVRUAGwBAAAZVBQAIAFVlVVYVABsAVJkABFWpFQAIAFRVWZUVABoAQKUAA1WVlqUVAAgAUAADVRUAGgBlZVWVAAVVAAgAQFVVWRUAGQCgVVVZAAVVZQAJAFVWVQUAGQAABVVZZVZlVgAJAFllVQYAGABUaQAJVQEACABUVVUFABcAQFVWlVVVWQADVWVlAgAIAFBVVQUAFQBAAAEAUVVZVVVZAANVWVVVAQAIAECVVQUADgBAAAUAQFBBVWVVWVYAA1VlVVVWBQAIAEBVZQUADgBAAAUAVVVUAAdVWVZVZVYGAAkAVVUFABQAVRVApWVZVZUABFVWVVkKAAkAVFYFABQAVQUAAQBUZVWVAAhVFQAJAFCVBQAUAFQVAAIAVVlWZQADVVZVWVUlAAkAQFUVABQAVFUAAgBQAANVlWVVZVVVWRUACQBAWVUAFABkVQADAFRZlVVVWgAFVQAKAFVVFQATAFWVAAMAQFVVWVkABVVWAAoAVFVVEQAEABAAAQBUAAwAVQAEAFQAB1VZVQAKAFAAA1UAAwBAAANVAVCRVkQFQAACABQAAgAUAAUAAAZVlVVVAQAJAIAAA1UBAAIAVFVlVUVUAARVUAVBVQEABwBQVVZlAARVVgEACQBAWWVVAQACAFAADVUACQBVlQADVVlWVQEACQCQAANVBQACAFQAClVlVVUACQBAAAdVBQAJAFBZVVUlAAIAAARVVgAHVVZVAQAJAFQABVVZBQAJAFBlAANVAAIAUAALVZVVBQEACABAAAVVlQUACQBQAANVkQUAAQBAUFEAB1VWVZVWVQAKAFBVVZlVqRUACQBAVVVFQBUAAwBAAAdVZQAEVQALAAAEVakVAAkAUFVVAQABAFUQAAMAVlZmAAZVVlVVAAsAVFVVlWYVAAkAVFVVAAEAQFUVAAIAQAAEVVkABFVWVVUACwBQVVVlVVkACQAAA1UBAAEAVVUAAgBQVWVZlWVWVWUAA1UVAAsAQJVVVlVVAAgAQAADVQACAFUVAAIAQAAEVVYABlUGAAsAQFVVZVlVAAgAQFVaVQFAVRUAAgBQVVVWVgAHVQUADAAABVUACABAlapVBVBVVQACAFRBVZVWAARVpVVVBQAMAFBFZVUVAAgAUFmpVVVlVVURAAEAVAABAFWlVVWVAANVVlYFAA0AAVlZBQAIAFAAB1UFAAEAFQABAFCqAAhVAQAOAFRZAQAIAFRWAAZVAUBVAAEAQFZVZQAGVQEADgBVVgUACABUAAdVAQABAFUAAgBV1V1V1QAEVQAOAERVVRUACABkVlaVVpVVVQEAAQBUAAIAVWVdmdZdAANVAA4AkFVVBQAIAKVWVVVpVVVlBQABAFABAAEAVVX/3f9XVVUVAA4AVFVVBQABAAgABgBVVmVVVVlVVQEAAQAUAQABAFVZ/f//V1VVBQAOAFVWVQEAAQAMAAYAVZVVVaVVVlUBAAMAQFXV+f7/V1VVAQAOAAADVQEAAQAPAAUAQAAGVWUFAAUAV1Xt//8AA1UFAA0AQFlVVQEAAQAPAAUAQFVVWVVVlRUABgBkVdX//wADVQUADgBZVVUAAgAPAAUAQFVlAANVVgEABgBUVfr3/wADVQEADgBUFVUAAQDABwAFAEBVVWVVVRUABwBUVdn/f1dVWgEADgBVBVQB8AEABQBAAANVVlUBAAcAUFa5//tfVVUADwBVAVAF/AcABQBQVZVVVQUACABAVdb/X1dVVQAOAEBVBVRV/A8ABQBQVVVlVQEACQBlVf//AANVAA4AQFUFVV3/BQAFAFAABFUACgBU1f79VlUVAA4AgFUBVd3/DwAFAFAABFUACgBUVX9/VVUVAA4AUFUAAQBU9/8HAAUAUAAEVQAKAFRZ9v9VVQUADgBUVQFQ9e8HAAUAUFVVlRUACgBVVblfVVUFAA4AVFUFQPX/BQAFAFAAA1UACwBVVll/VVYBAA4AVFUNUP2PBQAFAFRVVQIACwBUVVlXVVUADwBZVQFA/3wFAAUAVGUVAAwAWAAEVRUADwBVVQABAFD/XwUABQBUVQEADABQlVVdVQUADgBAZcUAAQDA/7sFAAUAVBUADQBAVlVWVQUADgBAVQEAAQDwf6MGAAUAVAUADgAABFUVAA4AQFUAAgD0/18FAAUAVAEADgBUAANVBQAOAFBVAAIA9f9XCgAFAFQFAA4AVAADVRUADgBQFQABAEz936gJAAUAVQUADgBUVlVVBQAOAFAlAAEAUP9/VgkABQBVFQAOAAADVVYVAA4AVBUAAQBA/99mCQAFAFkVAA4AVVkAA1UADgBVVQABAMD/dWYJAAUAVRUADgCUAARVBQANAFXVAAEAwP//VgUABQBVVQAOAFAAA1VlVQANAFVVAAEA8P9/agkABQBUVQAOAFRZAARVFQALAEBVVQHc/99aBQAFAFVVAA4AQFVlAARVAQUACQCAVVUM9P93VQUABQBVVQEADgAABlVlFQAJAFBlNQABAPD/l2cFAAUAVFUBAA4AlAAHVQAJAFBVDQABAP//fWoFAAUAVFUFAA4AAAhVAQAIAJBVAQABAPz//2oFAAUAVFUFAA0AQAAIVQUBAAcAWFUAAgD//3daBQAFAFBVGQAOAKVVVZUABVUBAAcAWCUAAgD8/79VBQAFAFBVFQAOAFVVWQADVVZVVQUABwBZFQACAPf/d0UFAAUAQFUVAA4AUAADVRVVVVZVFQEBAAUAZVkAAQDA9/9dVQEABgBVVQAOAEAAA1UFBFRVVWVlBQAFAFXVAQABAP3/f1UBAAYAVFUADwBVZVUBAAMAVFVVFQUAAwBAVVYAAgD/f5dVAQAGAFRVAA8AAANVAQAEAAAEVQADAECVFQABAMD//11VAAcAUJUBAA4AAANVBQAEAJRVZVUBAAIAUFUXAAEA0P//1wUABwBQVQEADgBUVVUXAAQAUFVZVQUAAgBUlVUAAQDT//9fBwAHAFBVAQAOAAADVX4ABABUAARVAAIAVFlVA0D//90BAAcAUFUFAA0AQAADVd8fAwACAEBRZVVVBgABAFRWXQMAAQD//98DAAcAQFUFAA4AVVZVfXUFAAMAQFlVVVYAAQClVtUAAQDA/39fAwAIAFUFAA4AVFWV538XUAEAAgBUAANVRWVVVQABAMD//98BAAgAZRUADgBQVVXl/f/1fwMAAQBAldVVVWVWFQABANAAA/8OAAgAVRUADgBUVZXd/X//VQUAAgBQVVWVVVV1AAEA/P//XwcABgAQAAEAVVUADgBV1VVV1f7/fzUAAgBAVZVWVVV9Ef3//70GAAgAVFUBAAwAYAADValV1f3/XwADAFVlaVVVdVX1//9/AwAIAFRVAQALAEAABlVBVf//AQACAJRWAAVV/f9/9wEACACUVQUACwBUAAVVFQABAFVV/xcAAgAABVVdV/3/3/cDAAgAUFUBAAoAUFVVZQADVQACAFBV/X8BQFcABFV1Xf3/338BAAgAQFUFAAoAAAZVFQACAEBVVf8PUPWVAAVV/f/XnwEABgBAAAEAUFUFAAkAVAADVZVVVQEAAwBVVXUXVBUDAANVVFX///X/AQAGAEAAAQBQVRUACABAlaUAA1WZFQAEAFBVVX9VBQABAHCVFdDVdVf1fQEACABAVRUACABUVVlVlVWVAAUAQFVV310BAAEAQBUAAQBA1f9X/X8BAAgAUFVVAAcAUFWVVZZZVQUABgBVVf1fAAMAAwACANXff/13AgAGAEAAAQBAVVUABwAABFVlVVUDAAYAVFXVfwEAAgABAAIAfP9VVZUCAAgAQFVZAQAEAARUlVYABFUcAAcAQFVVdwUEAAEADQACAPB9VVWlAgAIAEBVVQEAAwAQVVVpaVVVXR0ACQBVVf1XFUAPAAIAQF9VVWkBAAkAVVUBAAMAVgAEVQABANVXBQAJAFRV1f9d0A8AAwBXVlVaAQAJAFVlBQACAEBVVf1bFQABAFRVFQAJAEBVVf1/9R8AAwAEQqVWAQAHABBAWVUFAAIAUFXV//8PAAEAUBUBAAoAAANV/fc/ABAAUFVZFgACAFRV9f/1BQABAFQFAAsAUP9/ddU/ABAAcAADVQABAFBVVf83XBUAAQDVAQALAED///f/3wAQAEBZVVVBVVX1/wdQVUBVDQAMAPkAA/8fABAAQFWVAARV/18BQFX9/wANAFR///8NABAAUJVVlVVV/f9dBVD1/z8ADQBAd///AQAQAFQABVXffw0VXN3/AwAOAOZ1fwARAMAABVX7XwFUdVUfAA8A9NcPABIAVFVWVV/91QABAND9/wMADwBAUAIAEgBQVZXVWz0EAAEA0F8PABEAQAATAEBVVdVpAQACAPT/ACYAUFZVVWUAAwD/DwAmAFQAA1UdAAIAwN8AJwBVWVVVBQACAPwNACcAZFVZFQQAAgD9ACgAQFZVAQACAMADACkAVVUAAwA/ACoAlBUAAgBQAwAqAEBVAAIABAAsAFUBUAEALAB09/UALQDAfQ0ALgD/AC8APAD/AAD/AAD/AAD/AAD/AAA5AA==")
  let pos=0
  for(let i=0;i<runs.length;){
    const u=runs.charCodeAt(i++)
    if(u)fields[pos++]=u
    else{
      const n=runs.charCodeAt(i++)
      fields.fill(runs.charCodeAt(i++),pos,pos+n)
      pos+=n
    }
  }
  if(pos!==12288)throw Error('NTT前の地表記録の長さが違います')
  fields.set(tones,12288)
  const rig=areaRig(mobile,new Uint8Array(course),eastWalkFields(fields),westRow(plazaRows(futurePavingRows(new Uint8Array(future)))))
  const uniforms={...rig.uniforms,waterNight:wrap(0),upperSky:wrap(v3()),middleSky:wrap(v3()),lowSky:wrap(v3()),beltSky:wrap(v3()),droneSky:wrap(0),quayCrest:wrap(new Float32Array(44)),quay:wrap(Array.from({length:8},()=>v3())),archLight:wrap(Array.from({length:17},()=>v3())),letterGate:wrap(Array.from({length:5},()=>v3())),innerWash:wrap(new Float32Array(64)),koreaFlux:wrap([v3(),v3(),v3()]),hornSignal:wrap(Array.from({length:6},()=>new T.Vector4(0,0,0,0))),optics:wrap(optics),rain:wrap(0),after:wrap(0),wetLevel:wrap(0),captureFloor:wrap(-200),wetProjection:wrap(new T.Matrix4()),wetMirror:wrap(null),bounce:wrap(null),skyReady:wrap(0),cloud:wrap(null),cirrus:wrap(null),vapor:wrap(null),thickness:wrap(0),tourNight:wrap(0),spectacle:wrap(0),flying:wrap(0),stars:wrap(null),curtain:wrap(null),moon:wrap(null),fire:wrap(0),dream:wrap(0),spill:wrap(v3()),beamVolume:wrap(null),skyVolume:wrap(null),stoneNormal:wrap(null),woodNormal:wrap(null),sun:wrap(sun),night:wrap(0),eventColor:wrap(v3(.47,.28,.84)),dusk:wrap(0),time:wrap(0),sky:wrap(null),ambient:wrap(terrain.ao),wood:wrap(null),grass:wrap(null),stone:wrap(null),grain:wrap(null),island:wrap(null),coarse:wrap(mobile?1.25:.6)}
  // 組み立てと並行して受け取り、最初の描画の前に settle で待ち合わせる。入れ物は全材質で共有しているので後から入れても届く。
  // 携帯の通常表示では、昼夕・夜の結合と天空光の展開だけを重ねない。画像と小さい立体は並行のまま。
  const compact=mobile&&lightweight
  let sky,working
  function checkLighting(){
    if(modelSignal.aborted)throw new DOMException('照明の準備を中断しました','AbortError')
  }
  async function volume(key,...args){
    const t=await voxel(...args)
    checkLighting()
    if(key==='vapor')t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping
    if(lightweight)uploadLighting(renderer,t)
    uniforms[key].value=t
  }
  async function surface(key,name,repeat=true){
    const t=await texture(name,repeat,modelSignal)
    checkLighting()
    if(key==='sky'){t.wrapS=T.RepeatWrapping;t.needsUpdate=true;sky=t}
    if(lightweight)renderer.initTexture(t)
    uniforms[key].value=t
  }
  function start(){
    if(working)return
    const bounce=volume('bounce','bounce',456,288,24)
    const skyVolume=()=>volume('skyVolume','skyLight',832,592,24)
    working=Promise.all([bounce,surface('grain','wear'),surface('island','island',false),compact?bounce.then(skyVolume):skyVolume(),
      surface('stoneNormal','stoneNormal'),volume('vapor','vapor',96,96,96),volume('beamVolume','beam',2048,48,32),surface('stone','concrete_pavement_02'),
      surface('grass','grass_ground'),surface('sky','sky1',false),surface('wood','hinoki_planks'),surface('woodNormal','woodNormal')])
    // 失敗は settle を待つ側でだけ確定する。
    working.catch(()=>{})
  }
  // 照明一覧の更新は毎回新しいテクスチャを作る。転送済みの表だけを返し、再構築用の測量表は残す。
  function updateRig(p){
    const previous=uniforms.lightList.value
    rig.update(p)
    const list=uniforms.lightList.value
    if(compact&&list!==previous)uploadLighting(renderer,list)
  }
  calm().then(start)
  function settle(){
    start()
    // 常設灯の登録が終わったので、初回の影を描く前に照明一覧を作る。
    if(compact&&!modelSignal.aborted)updateRig()
    return working
  }
  if(!lightweight)await settle()
  const weatherLayers=cloudClock(T)
  const dome=new T.Mesh(new T.SphereGeometry(5100,40,25),new T.ShaderMaterial({uniforms:{...uniforms,...weatherLayers.uniforms},side:T.BackSide,depthWrite:false,defines:{CLOUD_STEPS:mobile?20:34},vertexShader:vert,fragmentShader:varying+air+layered(cloudShader)+heavens+`
  void main(){vec3 d=normalize(P-cameraPosition);gl_FragColor=vec4(dreamSky(d,daylightSky(d,atmosphere(d))),1.);}`}))
  dome.renderOrder=-100
  scene.add(dome)
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide})
  // 初回広域影のリンクだけを先行。実シーンの親、材質、表示状態は変えない。
  function prepareShadow(){
    const batch={children:[]},seen=new Set()
    const add=(m,material)=>{
      const proxy=Object.create(m)
      proxy.material=material
      batch.children.push(proxy)
    }
    batch.traverse=batch.traverseVisible=visit=>{for(const m of batch.children)visit(m)}
    const masks=new Map(cutouts.map(item=>[item.m,item.cutout]))
    scene.traverseVisible(m=>{
      if(!m.isMesh||m===dome)return
      const mat=masks.get(m)||m.material
      if(!mat?.visible)return
      if(mat.allowOverride===false){
        if(mat.defines?.SPRAYS||m.name==='銀幕遠景'||m.name==='ETFE 外周とアトリウム'){
          if(!seen.has(mat)){seen.add(mat);add(m,mat)}
        }
        return
      }
      const a=m.geometry.attributes
      const key=(m.isInstancedMesh?1:0)+(m.instanceColor?2:0)+(a.normal?4:0)
      if(!seen.has(key)){seen.add(key);add(m,depth)}
    })
    const target=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(wideTarget)
      renderer.compile(batch,wideCamera,scene)
    }finally{renderer.setRenderTarget(target)}
  }
  let wideTarget,wideCamera
  // 画面と影には描画先の制限も掛かる。データだけのテクスチャとは分けて一度だけ取得する。
  const gl=renderer.isWebGLRenderer?renderer.getContext():null
  const textureEdge=gl?renderer.capabilities.maxTextureSize:renderer.device.limits.maxTextureDimension2D
  const targetEdge=gl?Math.min(textureEdge,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),...gl.getParameter(gl.MAX_VIEWPORT_DIMS)):textureEdge
  const maps=[mobile?2048:4096,mobile?1024:2048].map((requested,i)=>{
    const size=Math.min(requested,targetEdge)
    // 参照するのは深度だけ。付随する未使用の色面は1成分で足りる。
    const fb=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthTexture:new T.DepthTexture(size,size)})
    fb.depthTexture.type=T.UnsignedIntType
    const half=i?38:621,cam=new T.OrthographicCamera(-half,half,half,-half,.1,i?270:2100)
    if(!i){wideTarget=fb;wideCamera=cam}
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
      // 陰影を読む印刷と網は影の書き込み中に描かない。
      // WebGLでは作成中の深度自体が画像になる。専用の材質が同じ画像を読むのを防ぎ、
      // 広域と近距離それぞれの描画が終わった時点で元の参照を戻す。
      const map=uniforms[i?'closeShadow':'shadow'],prior=map.value
      if(gl)map.value=null
      shadowPasses++
      try{renderer.render(scene,cam)}
      finally{
        shadowPasses--
        if(gl)map.value=prior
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
  // 舗装用の5万字超の枝は一般材と外壁では常に無効。プログラムごとのWebKitへの転送前に一度だけ外す。
  // 誘導路・印刷フィルムの材質は下で別に組み立てる。実際の舗装の式と選択条件は変更しない。
  const ordinary=mobile&&renderer.isWebGLRenderer?frag.replace(
    /#ifdef PAVING\s*\{[^#]+#elif !defined\(FACADES\)/,'#ifndef FACADES'
  ):frag
  const common=layered(ordinary)
  // 追加の森の舗装は、建物や頂点色付きの路面絵と分ける。
  const pavingShader=layered(surfaceFragment(true))
  const paintedWalk=layered(surfaceFragment(false,false,true))
  const tag='    base=pow(base,vec3(.93))*vec3(1.02,1.025,1.025);'
  const facadeShader=common.replace(tag,tag+'\n'+finish)
  function variant(){
    if(this.fragmentShader===common||this.defines?.PAVING)return ''
    // 書き足した外壁の式は区画ごとに分かれるので、区画の番号も定数にして、ほかの区画の枝を落とす
    if(this.defines?.FACADES)return this.fragmentShader===facadeShader||!Number.isInteger(this.uniforms.venueGroup?.value)?'':'group'+this.uniforms.venueGroup.value
    const kind=this.uniforms.kind?.value
    return Number.isInteger(kind)?'kind'+kind:''
  }
  const takeSurface=surfaceCache()
  let filmShader
  function specialize(shader){
    if(this.defines?.SIGN_FILM)shader.fragmentShader=filmShader??=layered(surfaceFragment(true,true))
    if(variant.call(this))shader.fragmentShader=this.defines?.FACADES?shader.fragmentShader.replace('uniform int venueGroup;','const int venueGroup='+this.uniforms.venueGroup.value+';'):shader.fragmentShader.replace('uniform int kind;', 'const int kind='+this.uniforms.kind.value+';')
    if(renderer.isWebGLRenderer)shader.fragmentShader=takeSurface(shader.fragmentShader,this.defines)
  }
  function material(kind,tex=null,tint=[.78,.75,.7],vertexColors=false,facades=false,group=-1){
    const mat=new T.ShaderMaterial({defines:facades?{FACADES:1,LUMINOUS_SHELL:1}:kind===1?{PAVING:1}:{},uniforms:{...uniforms,kind:wrap(kind),tex:wrap(tex),mapped:wrap(!!tex),measuredWest:wrap(false),tint:wrap(v3(...tint))},vertexShader:vert,fragmentShader:facades?facadeShader:kind===1?(vertexColors?paintedWalk:pavingShader):common,side:T.DoubleSide,vertexColors})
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
  const wide=v3()
  function update(p,sec,distant){
    uniforms.time.value=sec
    updateRig(p)
    dome.position.copy(p)
    // 橋の影が近影範囲で切れないよう島の外周では既存の広域影を移す。
    // 会場内の基準点は固定。復路に余裕を取り、境目を往復しても毎歩描き直さない。
    const r2=p.x*p.x+p.z*p.z
    if(r2>850*850||((wide.x||wide.z)&&r2>785*785)){
      const x=p.x-wide.x,z=p.z-wide.z
      if(x*x+z*z>440*440){
        wide.set(Math.round(p.x/360)*360,0,Math.round(p.z/360)*360)
        dirty=true
      }
    }else if(wide.x||wide.z){
      wide.set(0,0,0)
      dirty=true
    }
    if(dirty)maps[0](wide)
    if(dirty||near.distanceTo(p)>22){
      near.copy(p)
      maps[1](v3(p.x,6,p.z),distant)
    }
    dirty=false
  }
  // 空の画像は横だけ繰り返す。携帯では画像ごとの展開中に転送を済ませ、次の画像を開く前に元を返す。
  function wrapSky(t){
    if(t.wrapS!==T.RepeatWrapping){t.wrapS=T.RepeatWrapping;t.needsUpdate=true}
  }
  function uploadSky(t){
    checkLighting()
    wrapSky(t)
    // 縮小用キャンバスは画像側で解放される。原寸で届く月などだけをここで扱う。
    if(!t.onUpdate&&t.image?.removeAttribute)t.onUpdate=()=>{
      t.onUpdate=null
      t.image.removeAttribute('src')
    }
    renderer.initTexture(t)
  }
  const skyImage=name=>texture(name,false,modelSignal,compact?uploadSky:undefined)
  let cloudPromise=null
  async function loadCloud(){
    if(uniforms.skyReady.value)return
    // 巻雲の到着まで立体の展開元を保持しない。片方だけ失敗した場合も成功した側を再利用する。
    if(!cloudPromise)cloudPromise=voxel('cloud',128,128,252).then(t=>{
      checkLighting()
      if(lightweight)uploadLighting(renderer,t)
      return t
    }).catch(e=>{cloudPromise=null;throw e})
    const [cloud,cirrus]=await Promise.all([cloudPromise,skyImage('sky3')])
    checkLighting()
    wrapSky(cirrus)
    uniforms.cloud.value=cloud;uniforms.cirrus.value=cirrus
    uniforms.skyReady.value=1
  }
  let clock=0,hour=12,wet=false,currentShow=null,previous=-100,evening=null
  const sceneTime=()=>currentShow==='blue'?15:currentShow==='day'?12:hour
  let chosenDream=0
  function sunlightAt(h,water){
    hour=h;wet=water
    const actual=sceneTime()
    const curve=dayCurve(actual)
    if(evening)uniforms.sky.value=curve.dusk>.56?evening:sky
    const isDark=curve.night||uniforms.dream.value>.5
    uniforms.tourNight.value=Number(isDark)
    uniforms.night.value=currentShow?Number(currentShow!=='day'&&currentShow!=='blue'):uniforms.tourNight.value
    uniforms.after.value=uniforms.night.value?0:curve.after
    uniforms.dusk.value=curve.dusk
    uniforms.rain.value=Number(water)
    sun.set(...curve.dir).normalize()
    weatherLayers.update(actual,water)
    if(Math.abs(actual-previous)>.063){
      dirty=true;previous=actual
    }
  }
  async function setTime(h=12,water=false,magic=false,advance=false){
    const token=++clock
    const curve=dayCurve(h)
    // 時間を進める場合は早朝から昼、夕焼けへと移る前に空と雲を用意しておく。
    const [late]=await Promise.all([advance||curve.dusk>.56?evening||skyImage('sky2'):null,
      // 夜の静止時は雲を読まない。時間再生は昼間の表示にも備える。
      (advance||!curve.night)&&!magic?loadCloud():null,magic?loadStars():null])
    checkLighting()
    if(token!==clock)return
    if(late){
      evening=late
      wrapSky(late)
    }
    chosenDream=Number(magic)
    uniforms.dream.value=currentShow==='blue'?0:chosenDream
    sunlightAt(h,water)
  }
  function show(id){
    uniforms.waterNight.value=id==='night'?1:0
    uniforms.dream.value=id==='blue'?0:chosenDream
    currentShow=id
    sunlightAt(hour,wet)
  }
  async function loadStars(){
    if(uniforms.stars.value)return
    const names=['stars','moon','curtain']
    const packed=await Promise.all(names.map(skyImage))
    checkLighting()
    packed.forEach((t,i)=>{
      wrapSky(t)
      uniforms[names[i]].value=t
    })
  }
  // 静けさの森の16区画専用。区分図を常用。範囲はX−66〜86、Z−166〜−34。重なる85.5mからの東端の式は残す。
  function forestFloor(channel){
    const tile=material(1,channel)
    if(tile.uniforms.mapped.value)tile.fragmentShader=layered(surfaceFragment(true,false,true,true))
      .replace('uniform bool mapped,measuredWest;', 'const bool mapped=true,measuredWest=false;')
    return tile
  }
  return {textureEdge,targetEdge,prepareShadow,uniforms,rig,material,forestFloor,update,settle,cutouts,setTime,show,sunlightAt,
    cloudShape(name){
      const chosen=weatherLayers.select(name)
      weatherLayers.update(sceneTime(),wet)
      return chosen
    },refresh(){dirty=true},
    get sceneHour(){return hour},
    nearChanged(){near.set(999,0,0)},
    get closing(){return hour>=20.999&&!currentShow&&!uniforms.dream.value},
    setSky(mode){return setTime(mode==='night'?20:mode==='rain'?17.94:hour,mode==='rain',mode==='dream')},
    setDusk(on){return setTime(on?17.4:12,false)}
  }
}
export {shade,air,vert,varying,wrap}

// 色面を描く時にだけ使う。材質を記録し続けず、通常の表示・非表示の切替も残す。
let shadowPasses=0
export function colorPassOnly(material){
  let enabled=material.visible
  Object.defineProperty(material,'visible',{enumerable:true,configurable:true,
    get(){return enabled&&shadowPasses===0},
    set(next){enabled=next}})
  return material
}
