// P02 の室内の光と仕上げ。区画ごとの明るさ、黒い床の映り込み、投影の色を一つの材質で描く。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
const vertexShader=`
attribute vec4 finish;
varying vec3 P,Q,E;
varying vec4 F;
varying vec2 S;
void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  P=world.xyz;Q=position;F=finish;S=uv;
  vec3 c=cameraPosition-modelMatrix[3].xyz;
  E=vec3(dot(c,modelMatrix[0].xyz),dot(c,modelMatrix[1].xyz),dot(c,modelMatrix[2].xyz));
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const common=`
uniform float captureFloor,solid;
uniform sampler2D grain,wood,p02;
uniform vec2 bars[12];
uniform vec4 upright[5];
varying vec3 P,Q,E;
varying vec4 F;
varying vec2 S;
const vec2 HUB=vec2(28.86,12.33);
float hash2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float entryU(float v){return 13.9+.449*(v-7.);}
float exitU(float v){return 21.6-.9*(v-7.);}
float frontAt(float u){return u<21.35?25.66-.32969*(u-6.7):20.84;}
float inside(vec2 p,vec2 a,vec2 b,float s){vec2 d=smoothstep(a-s,a+s,p)*(1.-smoothstep(b-s,b+s,p));return d.x*d.y;}
// 印刷面の一部を、反射用にぼかして読む。r は左・上・幅・高さ（原稿2048四方）。
vec3 blurred(vec4 r,vec2 p,float level){return textureLod(p02,vec2(r.x+clamp(p.x,.01,.99)*r.z,2048.-r.y-(1.-clamp(p.y,.01,.99))*r.w)/2048.,level).rgb;}
float tubeZone(vec2 p){return step(3.1,p.y)*step(p.y,7.05)*step(entryU(p.y),p.x)*step(p.x,exitU(p.y));}
// 床から見上げた先にある光の帯・画面・樹。
vec3 mirrored(vec3 q,vec3 d,float rough){
  float len=max(.001,length(d.xz)),rise=abs(d.y)/len;
  vec2 h=d.xz/len;
  vec3 c=vec3(0.);
  bool city=q.x>36.6&&q.z>17.6;
  for(int i=0;i<12;i++){
    vec2 w=bars[i]-q.xz;
    float along=dot(w,h),miss=abs(w.x*h.y-w.y*h.x),spread=.03+rough*max(along,0.);
    float use=city==(i>9)?1.:0.;
    c+=use*step(0.,along)*(1.-smoothstep(3.7,4.5,along*rise))*exp(-miss*miss/(spread*spread))*vec3(.46,.66,1.25)*min(1.,.16/spread);
  }
  if(!city&&d.z>.0001){
    float t=(20.29-q.z)/d.z;vec2 hit=vec2(q.x+d.x*t,abs(d.y)*t);
    float x=fract((28.6-hit.x)/2.307);
    c+=blurred(vec4(1404.,304.,640.,125.),vec2(x,(hit.y-1.1)/1.3),4.)*inside(hit,vec2(21.68,1.1),vec2(28.6,2.4),.22)*1.1;
  }
  if(!city)for(int i=0;i<5;i++){
    vec4 s=upright[i];float k=dot(h,s.zw),t=dot(s.xy-q.xz,s.zw)/(abs(k)<.001?.001:k);
    vec2 at=q.xz+h*t-s.xy;float a=dot(at,vec2(-s.w,s.z)),y=t*rise;
    c+=step(0.,t)*step(k,-.02)*blurred(vec4(1404.+128.*(4.-float(i)),558.,128.,322.),vec2(.5-a/.94,(y-.77)/1.8),4.)*inside(vec2(a,y),vec2(-.45,.76),vec2(.45,2.56),.14)*1.1;
  }
  if(!city){
    vec2 w=(HUB-q.xz)/vec2(8.5,5.25),g=h/vec2(8.5,5.25);float gl=length(g);g/=gl;
    float along=dot(w,g),miss=length(w-g*along),y=max(0.,along-sqrt(max(0.,1.-miss*miss)))/gl*rise;
    c+=step(1.,length(w))*step(0.,along)*(1.-smoothstep(.78,1.,miss))*smoothstep(.15,1.2,y)*(1.-smoothstep(2.8,4.,y))*vec3(1.05,.88,.68);
  }
  return c;
}
vec3 tunnelGlow(vec3 q,vec3 d){
  if(d.z>-.0001)return vec3(0.);
  float t=(3.2-q.z)/d.z;vec2 hit=vec2(q.x+d.x*t,abs(d.y)*t);
  float s=hit.y<2.05?hit.y:2.05+1.85*asin(min(1.,(hit.y-2.05)/1.85));
  return blurred(vec4(0.,0.,1400.,556.),vec2((hit.x-12.1)/13.,s/4.956),3.5)*inside(hit,vec2(12.6,.02),vec2(24.6,3.6),.25);
}
// 区画と高さで変わる室内の照度
vec3 room(vec3 q,vec3 n,float e){
  vec2 w=(q.xz-HUB)/vec2(8.5,5.27);
  bool up=q.y>4.9;
  float oval=length(w),facing=.9+.1*n.y;
  float well=length((q.xz-HUB)/vec2(7.34,4.88));
  // 2階では手摺の内側と円環の内だけが明るい
  if(well<1.||oval<1.&&q.y>8.06){
    float high=smoothstep(0.,9.8,q.y);
    return mix(vec3(.86,.855,.845),vec3(1.05,1.045,1.035),high)*mix(vec3(1.),vec3(.95,.81,.64),.12+.88*e)*(.87+.13*abs(n.y)+.07*n.x-.05*n.z);
  }
  if(up){
    float h=q.y-4.94;
    // 2階の踊り場は屋根の下の外気。昼は空の明るさ、夜は暖かい灯。
    if(q.x<14.&&q.z>22.75)return mix(vec3(.74,.76,.78),vec3(.50,.42,.32),e)*facing;
    if(q.x<13.55&&q.z>7.5){
      float side=min(q.x-1.4,12.6-q.x),shops=exp(-max(0.,side-.3)*1.05)*smoothstep(-.4,.7,h)*(1.-.72*smoothstep(2.9,3.7,h))*step(7.9,q.z);
      float wall=exp(-max(0.,q.z-7.6)*1.25)*(1.-smoothstep(3.1,4.2,h));
      float model=inside(q.xz,vec2(4.42,12.5),vec2(8.16,16.08),.08)*step(.84,h)*step(h,1.95);
      vec3 c=vec3(.47,.455,.435)*mix(1.,.66,smoothstep(3.3,4.4,h));
      c+=vec3(.86,.69,.46)*shops+vec3(.66,.63,.60)*wall*step(q.x,8.5)+vec3(.24,.22,.2)*wall+vec3(.62,.64,.62)*model;
      c+=vec3(.05,.07,.09)*exp(-abs(h-3.1)*1.2)*exp(-max(0.,distance(q.xz,vec2(6.29,14.3))-1.5)*.5);
      return c*facing;
    }
    if(q.z<7.6&&q.x<26.){
      float t=tubeZone(q.xz);
      vec3 c=vec3(.19,.20,.215)*(1.-.4*smoothstep(3.,4.6,h));
      return mix(c,vec3(.24,.36,.42)+vec3(.12,.17,.19)*max(0.,-n.z),t)*facing;
    }
    vec3 c=vec3(.155,.17,.29)*mix(1.,.7,smoothstep(3.2,4.6,h));
    for(int i=0;i<12;i++){float d=distance(q.xz,bars[i]);c+=vec3(.20,.30,.86)*exp(-d*.8)*(1.-smoothstep(3.6,4.7,h));}
    c+=vec3(.52,.44,.34)*exp(-max(0.,well-1.)*7.)*(1.-smoothstep(2.6,3.6,h));
    if(q.x>36.7&&q.z>17.6){
      c+=vec3(.05,.10,.14)*exp(-max(0.,distance(q.xz,vec2(41.6,22.6))-2.5)*.7)*exp(-abs(h-.9)*.6);
      c+=vec3(.18,.18,.19)*exp(-(q.z-17.6)*1.7)*step(q.x,43.1);
    }
    if(q.z>19.)c+=vec3(.13,.12,.17)*exp(-(20.4-q.z)*.9)*inside(q.xz,vec2(21.6,19.),vec2(28.6,20.5),.6);
    return c*facing;
  }
  if(q.z>17.6&&q.x>36.6){
    float t=exp(-max(0.,8.6-length(vec2(q.x-38.1,q.z-18.25)))*.17);
    vec3 c=mix(vec3(.36,.24,.62),vec3(.20,.74,.50),smoothstep(38.,44.,q.x+.4*q.z-8.))*(.5+.8*t);
    c+=vec3(.56,.60,.56)*exp(-(q.z-17.6)*2.1)*inside(vec2(q.x,q.y),vec2(39.2,.7),vec2(42.6,2.5),.4);
    return c*facing*mix(1.,.45,smoothstep(3.4,4.5,q.y));
  }
  if(q.x>35.3)return vec3(.60,.575,.54)*facing;
  if(q.x>28.7){
    // 通路の壁の絵を上から洗う灯
    float south=(q.x-28.7)*.516-(q.z-20.62)*.857,lit=smoothstep(.2,.8,q.y)*(1.-smoothstep(2.5,3.1,q.y));
    vec3 c=vec3(.31,.29,.28)*(facing+.3*exp(-abs(fract(q.x*.55)-.5)*4.)*step(q.y,3.));
    return c+vec3(.44,.41,.36)*lit*(exp(-max(0.,q.z-17.62)*2.2)*step(30.6,q.x)+exp(-max(0.,south-.08)*2.2)*step(q.x,32.5));
  }
  float glassy=exp(-max(0.,frontAt(q.x)-q.z)*.3);
  vec3 cafe=vec3(.67,.565,.455)*mix(1.,.46,smoothstep(3.85,4.5,q.y));
  cafe+=vec3(.33,.38,.42)*glassy*(1.-e)*(1.-.5*smoothstep(2.8,4.4,q.y));
  cafe+=vec3(.36,.28,.19)*inside(q.xz,vec2(6.7,9.5),vec2(18.7,12.1),.3)*smoothstep(.7,1.3,q.y)*(1.-smoothstep(2.4,2.7,q.y));
  return cafe*facing;
}
float strand(float x,float half_,float px){float w=max(half_,px);return (1.-smoothstep(w*.75,w*1.25,abs(fract(x+.5)-.5)))*min(1.,half_/w);}
void main(){
  if(P.y<captureFloor)discard;
  vec3 N=normalize(cross(dFdx(Q),dFdy(Q))),D=normalize(Q-E);
  float e=max(night,smoothstep(.12,.89,after)),k=floor(F.w+.5),dist=length(Q-E),px=dist*.0011;
  vec3 base=F.rgb/255.;
  vec2 face=abs(N.y)>.6?Q.xz:abs(N.x)>abs(N.z)?Q.zy:Q.xy;
  vec3 grit=texture2D(grain,face*.83).rgb,slow=texture2D(grain,face*.11+.37).rgb;
  vec3 light=room(Q,N,e),colour=base*light;
  float opacity=1.;
  float facing=1.-abs(dot(N,D)),fres=pow(facing,4.);
`
const opaque=`
  if(k==1.){
    vec2 v=abs(N.y)>.6?Q.xz:vec2(face.x,face.y*2.);
    vec3 plank=texture2D(wood,v.yx*vec2(.31,.93)).rgb;
    colour*=.62+.62*plank+.12*(grit.r-.5);
    colour+=light*.10*fres;
  }else if(k==2.){
    colour=base*1.34;
  }else if(k==3.){
    vec3 ink=texture2D(p02,S).rgb*base;
    colour=ink*max(light,vec3(.66,.655,.64));
  }else if(k==4.){
    vec3 ink=texture2D(p02,S).rgb*base;
    float drift=.97+.03*sin(time*.6+Q.x*.7+Q.y);
    colour=pow(ink,vec3(1.04))*1.16*drift;
  }else if(k==5.){
    bool up=Q.y>4.9;
    vec3 R=vec3(D.x+(grit.r-.5)*.035,abs(D.y),D.z+(grit.g-.5)*.035);
    float gloss=.15+.78*pow(1.-abs(D.y),3.);
    if(up){
      float tube=tubeZone(Q.xz);
      bool west=Q.z>7.5?Q.x<13.5:Q.x<entryU(Q.z);
      if(west){
        base=vec3(.53,.50,.465)*(.80+.28*slow.r+.13*grit.g);
        vec2 g=abs(fract(Q.xz/vec2(3.6,3.6)+vec2(.2,.35))-.5);
        base*=1.-.22*strand(Q.x/3.6+.2,.0016,px/3.6)-.22*strand(Q.z/3.6+.35,.0016,px/3.6);
        float pool=0.;for(int i=0;i<4;i++)pool+=exp(-1.1*dot(Q.xz-vec2(9.8,9.3+3.6*float(i)),Q.xz-vec2(9.8,9.3+3.6*float(i))));
        colour=base*(light*1.12+vec3(.34,.31,.27)*pool);
        // 円筒映像と模型の明かりが磨いた床に伸びる
        vec2 w=vec2(6.29,14.3)-Q.xz;float along=dot(w,normalize(R.xz)),miss=length(w-normalize(R.xz)*along),y=along*R.y/max(.001,length(R.xz));
        colour+=gloss*.42*step(0.,along)*(1.-smoothstep(1.1,1.8,miss))*inside(vec2(y,.5),vec2(2.3,0.),vec2(4.,1.),.4)*vec3(.62,.68,.63);
        colour+=gloss*.24*vec3(.9,.66,.4)*exp(-max(0.,min(Q.x-2.,12.2-Q.x))*.5);
        if(Q.z<7.6)colour+=vec3(.05,.10,.12)*smoothstep(10.4,14.,Q.x);
      }else{
        float dark=1.;
        if(tube>.5){
          vec2 cell=floor(Q.xz/vec2(.42,.3));
          float mixing=smoothstep(14.6,20.6,Q.x);
          dark=step(hash2(cell),mixing*1.12-.05);
        }
        vec3 pale=vec3(.36,.45,.47)*(.78+.3*slow.g+.1*grit.r);
        vec3 deep=vec3(.030,.033,.043)*(.8+.5*slow.r);
        base=mix(pale,deep,dark);
        colour=base*light*mix(1.3,1.9,dark);
        vec3 seen=mirrored(Q,R,.018+.02*grit.b);
        if(Q.x>11.&&Q.x<25.8&&Q.z<9.5)seen+=tunnelGlow(Q,R);
        colour+=seen*gloss*mix(.42,1.,dark);
        float oval=length((Q.xz-HUB)/vec2(8.55,6.3));
        float ringLine=0.;
        for(int i=0;i<3;i++)ringLine+=1.-smoothstep(.0013,.0013+px*.16,abs(oval-1.1-.27*float(i)));
        ringLine*=min(1.,.008/max(.004,px))*(1.-tube)*step(Q.z,20.3)*step(Q.x,36.4);
        colour+=ringLine*vec3(.34,.38,.46);
      }
    }else{
      if(length((Q.xz-HUB)/vec2(7.5,4.95))<1.)base=vec3(.66,.645,.62)*(.80+.24*slow.r+.09*grit.g);
      else if(Q.x>36.6&&Q.z>17.6)base=vec3(.20,.215,.225)*(.8+.3*slow.g);
      else if(Q.x>28.7)base=vec3(.42,.40,.385)*(.82+.25*slow.r);
      else base=vec3(.60,.545,.485)*(.80+.19*slow.r+.22*grit.r);
      colour=base*light;
      if(Q.x>36.6&&Q.z>17.6){
        // 湾曲画面の緑と空色が床へ広がる
        vec2 w=Q.xz-vec2(38.1,18.25);float d=8.6-length(w),t=atan(w.y,w.x)/1.5708;
        colour+=blurred(vec4(0.,560.,1400.,320.),vec2(t,.22+.3*gloss),6.)*exp(-max(d,0.)*.30)*(.24+.55*gloss);
      }
    }
  }else if(k==7.){
    colour*=.955+.05*slow.r+.045*grit.g;
    colour*=1.-.10*exp(-abs(Q.y-(Q.y>4.9?4.94:.06))*3.);
  }else if(k==8.){
    float band=.5+.5*N.y;
    colour=base*(light*(.62+.42*band)+.07)+light*(.30*fres+.12*pow(max(0.,N.y),6.));
  }else if(k==9.){
    float along=Q.x*1.9+hash2(floor(vec2(Q.z*3.1,Q.y*2.)))*7.;
    float node=1.-smoothstep(.012,.03,abs(fract(along)-.5));
    bool tree=length((Q.xz-HUB)/vec2(5.2,3.6))<1.&&Q.x>23.;
    colour*=.88+.22*grit.r-(tree?0.:.27*node);
    if(tree){
      float d=length(Q.xz-HUB),core=1.-smoothstep(.62,1.12,d);
      float gap=smoothstep(.35,-.2,dot(normalize(vec3(Q.x-HUB.x,0.,Q.z-HUB.y)),N*sign(dot(N,-D))));
      colour=colour*.86+base*mix(vec3(.52,.39,.27),vec3(.62,.38,.21),e)*(.06+.52*core+.24*gap)*(1.-smoothstep(6.4,7.4,Q.y));
    }
  }else if(k==10.){
    colour*=.86+.24*grit.r;
  }else if(k>20.5){
    // 調和の樹の葉。太い色糸を互い違いに編み、間に細い生成りの糸を通す。縁の外は糸の端だけを残す。
    vec2 w=(S-.5)*2.36,cell=w*6.5;
    float wide=.93*(1.-pow(max(0.,abs(w.x+.1)-.12)/.98,1.7)),over=max(abs(w.y)-wide,abs(w.x)-.94);
    float s=px/.075,bold=max(.17,s*.5),thin=max(.045,s*.4);
    bool warp=abs(fract(cell.x)-.5)<bold,weft=abs(fract(cell.y)-.5)<bold;
    bool finer=min(abs(fract(cell.x+.5)-.5),abs(fract(cell.y+.5)-.5))<thin;
    bool rim=over<=0.&&over>-.045;
    if(over>.13)discard;
    if(over>0.&&!(abs(w.y)>wide?warp:weft))discard;
    if(over<=0.&&!rim&&!warp&&!weft&&!finer)discard;
    vec3 second=k<21.5?vec3(.25,.42,.66):k<22.5?vec3(.80,.70,.30):k<23.5?vec3(.82,.42,.30):vec3(.42,.58,.32);
    bool top=mod(floor(cell.x)+floor(cell.y),2.)<.5;
    base=warp&&(top||!weft)||rim?base:weft?mix(second,vec3(.86,.81,.69),.45):vec3(.90,.86,.76);
    colour=base*light*(.90+.16*grit.r)+base*vec3(.26,.24,.20)*(.4+.6*abs(D.y))*mix(1.,.75,e);
  }else if(k==11.){
    // 無彩色の模型へ落ちる投影。面ごとの明暗は残し、色だけをゆっくり替える。
    float phase=time*.07;
    float tone=.42+.40*max(0.,N.y*sign(dot(N,-D)))+.20*abs(N.x)+.08*abs(N.z);
    vec2 g=Q.xz-vec2(41.55,22.2);
    float sweep=smoothstep(-.35,.35,sin(phase+g.x*.55-g.y*.35)),violet=smoothstep(.1,.7,sin(phase*.7+length(g)*1.4+1.2));
    vec3 cast_=mix(vec3(.10,.46,.63),vec3(.13,.24,.30),sweep);
    cast_=mix(cast_,vec3(.60,.33,.78),violet*.75);
    float street=min(min(abs(abs(Q.z-(24.1-.42*sin((Q.x-39.)*.8)))-.045),abs(abs((Q.x-43.)*.7+(Q.z-22.4)*.7)-.035)),abs(length(Q.xz-vec2(41.5,22.3))-1.55));
    if(Q.y<5.735){tone*=.55;cast_=mix(cast_,vec3(.72,.86,.92),.85*(1.-smoothstep(.014,.024,street)));}
    float spot=hash2(floor(Q.xz*7.));
    if(Q.y<5.80)cast_+=step(.93,spot)*vec3(.55,.20+.5*fract(spot*37.),.12)*smoothstep(1.9,.6,length(g+vec2(.4,-.5)));
    cast_=mix(cast_,vec3(.80,.86,.92),.34*smoothstep(5.80,5.95,Q.y));
    colour=base*cast_*tone*2.7;
    if(base.r-base.b>.4)colour=vec3(.95,1.,.16)*(.55+.7*tone);
    else if(base.r>.93&&base.b<.95)colour=mix(colour,vec3(.86,.92,.28)*(.35+.75*tone),.8);
  }else if(k==14.){
    if(base.r>.55&&base.g<.3){
      float a=atan(fract(Q.x*3.)-.5,fract(Q.z*3.)-.5);
      float lace=max(strand((Q.y*1.4+a*.5)*6.,.10,0.),strand((Q.y*1.4-a*.5)*6.,.10,0.));
      colour=base*(.50+.45*lace)+vec3(.78,.26,.22)*(1.-lace)*(.32+.55*pow(abs(dot(N,D)),2.));
    }else if(Q.y>6.9){
      // 進歩の道の曲面に映る籠目の光
      float a=atan(Q.y-6.99,Q.z-5.05),u=Q.x*2.1,px2=px*2.4;
      float line=max(strand(u+a*3.1+.3*sin(a*2.6),.085,px2),strand(u-a*3.1-.3*sin(a*2.6),.085,px2));
      colour+=line*vec3(.085,.19,.235)*(.55+.45*sin(a*2.));
      colour+=vec3(.02,.045,.06);
    }else{
      float line=max(strand(Q.x*3.1+Q.y*1.75,.1,px*3.),strand(Q.x*3.1-Q.y*1.75,.1,px*3.));
      colour+=line*vec3(.085,.115,.205)+vec3(.012,.016,.034);
    }
  }else if(k==18.){
    if(S.x+S.y>0.)base=texture2D(p02,S).rgb;
    float fold_=.86+.17*sin((Q.x+Q.z)*38.)*step(abs(N.y),.4);
    colour=base*max(light,vec3(.2))*(.84+.26*grit.r)*(S.x+S.y>0.?1.:fold_);
  }else if(k==20.){
    vec3 day=mix(vec3(.80,.93,1.02),atmosphere(vec3(.12,.98,.1))*1.2,.45);
    colour=mix(day*1.18,vec3(.035,.05,.10),e);
  }else{
    colour*=.93+.12*slow.r+.05*(grit.r-.5);
  }
  float lift_=Q.y>4.9?Q.y-4.94:Q.y-.06;
  if(k!=2.&&k!=4.&&k!=5.&&k!=11.&&k!=20.)colour*=1.-.17*exp(-max(0.,lift_)*7.);
`
const clear=`
  if(k==12.){
    bool outdoors=E.z>frontAt(E.x)+.1&&E.y<30.;
    vec3 back=outdoors?atmosphere(reflect(normalize(P-cameraPosition),normalize(cross(dFdx(P),dFdy(P))+vec3(1.e-6)))):light*.55+.05;
    colour=mix(back*.8,vec3(.045,.05,.055),solid*.8);
    opacity=mix(.055+.46*fres,.93,solid);
  }else if(k==13.){
    float arc=atan((Q.z-HUB.y)*1.62,Q.x-HUB.x)*5.9,w=px*9.;
    float net=max(strand((arc+Q.y*.55)*9.,.022,w),strand((arc-Q.y*.55)*9.,.022,w));
    colour=light*vec3(.86,.87,.87)*.95;
    opacity=net*.95;
    if(opacity<.012)discard;
  }else{
    vec4 ink=texture2D(p02,S);
    if(ink.a<.02)discard;
    colour=ink.rgb/max(.05,ink.a)*.95;
    opacity=min(1.,ink.a*1.2);
  }
`
export function finishes(light,ink,bars,upright,glass=false){
 const uniforms={...light.uniforms,p02:{value:ink},solid:{value:0},bars:{value:bars},upright:{value:upright}}
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,depthWrite:!glass,uniforms,vertexShader,
  fragmentShader:air+common+(glass?clear:opaque)+'  gl_FragColor=vec4(haze(max(colour,vec3(0.)),P),opacity);\n}'})
}
