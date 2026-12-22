// NTTパビリオンの映像面と館内の光。来場映像で確認した場面を式で描き、写真・動画は持たない。
// 人物は肖像を避け、顔のない輪郭だけにする。長さの単位はすべてm。
import * as T from './lib/three.module.min.js'
import {air,varying,vert,wrap} from './light.js'
import {cellUV,sheet} from './hall-e03-print.js'

const n=v=>{const s=String(+v.toFixed(6));return /[.e]/.test(s)?s:s+'.'}
const cell=name=>'vec4('+cellUV(name).map(n).join(',')+')'
// 映像の番号と順番。[番号, 秒, 部屋へ回る光の色, 床と天井の線の明るさ]
// 順序は来場4K映像の章・10秒刻みのコマから。待ち時間の長い場面は短くし、実写人物だけの区間は除いている。
export const shows={
  1:[[1,12,[.20,.21,.26],0],[2,8,[.10,.10,.11],0],[3,26,[.16,.19,.24],0],[4,16,[.27,.30,.36],0],[5,10,[.28,.28,.30],0],[6,18,[.40,.26,.52],0],[7,10,[.34,.28,.36],0],[1,8,[.20,.21,.26],0],[8,18,[.26,.28,.29],0]],
  2:[[2,12,[.26,.25,.21],.1],[1,12,[.13,.13,.12],0],[3,12,[.20,.30,.36],.12],[4,22,[.42,.43,.42],1],[5,46,[.17,.24,.62],.55],[6,14,[.20,.26,.55],.4],[7,12,[.12,.12,.12],.2],[9,6,[.20,.23,.30],.35]],
  3:[[1,30,[.60,.58,.66],0],[6,12,[.52,.50,.58],0],[2,26,[.54,.53,.60],0],[3,20,[.30,.30,.31],0],[4,14,[.10,.26,.60],0],[5,22,[.30,.31,.32],0]]
}
const common=`
uniform sampler2D printE03;
uniform vec3 stageA,stageB,stageC;
uniform vec3 glowA,glowB,glowC;
uniform float lines;
float eRnd(vec2 p){
  vec3 q=fract(vec3(p.x,p.y,p.x)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float eSoft(vec2 p){
  vec2 i=floor(p);
  vec2 f=fract(p);
  f=f*f*(3.-2.*f);
  float a=mix(eRnd(i),eRnd(i+vec2(1.,0.)),f.x);
  float b=mix(eRnd(i+vec2(0.,1.)),eRnd(i+vec2(1.,1.)),f.x);
  return mix(a,b,f.y);
}
float eCloud(vec2 p){
  return .52*eSoft(p)+.27*eSoft(p*2.07+9.1)+.14*eSoft(p*4.3+3.7)+.07*eSoft(p*8.9+1.9);
}
// 線幅wの中心線。画素pxより細い線は濃さを落としてちらつきを抑える。
float eLine(float d,float w,float px){
  return (1.-smoothstep(w,w+px,abs(d)))*min(1.,(w*2.+px*.35)/(px+.0001));
}
float eInk(vec2 q,vec2 centre,float width,vec4 cell,float px){
  float ratio=cell.w*${n(sheet[1])}/(cell.z*${n(sheet[0])});
  vec2 r=(q-centre)/vec2(width,width*ratio)+.5;
  if(r.x<.0||r.y<.0||r.x>1.||r.y>1.)return 0.;
  float lod=log2(max(1.,px*cell.z*${n(sheet[0])}/width));
  return textureLod(printE03,cell.xy+r*cell.zw,min(lod,4.)).r;
}
// 縦書きに90度回した札
float eTag(vec2 q,vec2 centre,float height,vec4 cell,float px){
  return eInk(vec2(q.y-centre.y,centre.x-q.x),vec2(0.,0.),height,cell,px);
}
float eCap(vec2 p,vec2 a,vec2 b,float r){
  vec2 d=b-a;
  float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);
  return length(p-a-d*h)-r;
}
float eFill(float d,float px){return 1.-smoothstep(-px*.5,px*.5+.002,d);}
// 岩肌とも樹影とも見える無彩の粒の流れ
vec3 eRock(vec2 q,float t,float px){
  vec2 w=q+vec2(eCloud(q*.7+2.),eCloud(q*.7+17.))*1.3;
  float big=smoothstep(.40,.74,eCloud(w*.62+vec2(t*.012,0.)));
  float strand=eSoft(vec2(w.x*7.+w.y*3.,w.y*2.2)*2.)*eSoft(vec2(w.y*9.-w.x*4.,w.x*2.4+t*.05)*1.7);
  float grit=smoothstep(.62,.99,eRnd(floor(q*46.)+floor(t*2.)))*step(px,.03);
  float v=big*(.13+1.05*strand+.32*grit)+.035;
  return v*vec3(.83,.86,1.);
}
`
const film1=`
vec3 eFilmA(vec2 q,float px){
  float mode=stageA.x,t=stageA.y;
  float a=abs(q.x);
  vec3 c=vec3(.012,.012,.017);
  if(mode<1.5){
    c+=eRock(q,t,px)*smoothstep(.2,3.4,a+abs(q.y-1.9)*.8);
    float logo=eInk(q,vec2(0.,1.98),2.9,${cell('film')},px);
    float name=eInk(q,vec2(0.,1.30),1.06,${cell('powered')},px);
    c+=vec3(.50,.52,.62)*exp(-q.x*q.x*.34-(q.y-1.9)*(q.y-1.9)*1.1)*.24;
    c=mix(c,vec3(1.,1.,.98),max(logo,name));
  }else if(mode<2.5){
    float body=eInk(q,vec2(0.,1.95),2.95,${cell('zone1')},px);
    c=mix(c,vec3(1.,.985,.94),body*smoothstep(0.,1.6,t));
  }else if(mode<3.5){
    // 角から外側へ、活版印刷からスマートフォンまでの年表と、間を結ぶ糸。左右の壁で同じ。
    float k=clamp(floor((a-2.7)/1.6+.5),0.,5.);
    float x=2.7+1.6*k;
    vec4 tag=k<.5?${cell('tag0')}:k<1.5?${cell('tag1')}:k<2.5?${cell('tag2')}:k<3.5?${cell('tag3')}:k<4.5?${cell('tag4')}:${cell('tag5')};
    vec4 year=k<.5?${cell('year0')}:k<1.5?${cell('year1')}:k<2.5?${cell('year2')}:k<3.5?${cell('year3')}:k<4.5?${cell('year4')}:${cell('year5')};
    vec2 turned=vec2(q.x,q.y);
    float side=q.x<0.?-1.:1.;
    float ink=eTag(turned,vec2(side*x,2.80),1.24,tag,px)+eTag(turned,vec2(side*x,1.80),.38,year,px);
    ink+=eTag(turned,vec2(side*1.18,2.62),1.24,${cell('tag6')},px)+eTag(turned,vec2(side*1.18,1.72),.54,${cell('year6')},px);
    float core=length(vec2(a-x,q.y-2.10));
    float dots=eFill(core-.034,px)+.35*exp(-core*core*90.);
    float col0=length(vec2(a-1.18,fract((q.y-2.1)/.46+.5)*.46-.23));
    float col1=length(vec2(a-.42,fract((q.y-2.1)/.46+.5)*.46-.23));
    dots+=(eFill(min(col0,col1)-.017,px)+.3*exp(-min(col0*col0,col1*col1)*420.))*step(.4,q.y);
    c+=vec3(.95,.97,1.)*min(1.,ink+dots);
    float g=floor((a-2.7)/1.6);
    if(g>-.5&&g<4.5){
      float u=fract((a-2.7)/1.6);
      float env=sin(u*3.14159);
      float veil=0.;
      for(int i=0;i<13;i++){
        float f=float(i);
        float r=eRnd(vec2(f+3.,g*7.+1.));
        float low=.17*env*sin(u*(5.+r*3.)+f*.54+t*(.5+.2*r));
        float high=(.42+.52*eRnd(vec2(g+4.,side+5.)))*pow(env,1.4)*(.45+.62*r)*(1.+.13*sin(t*.7+f*.4))+.07*env*sin(u*9.+f+t);
        float y=2.10+(f<6.5?low:high);
        float slope=.35+env*.9;
        veil+=eLine((q.y-y)/sqrt(1.+slope*slope),.0028,px);
      }
      c+=vec3(.66,.72,.79)*min(1.2,veil*.62);
    }
  }else if(mode<4.5){
    // 上下に分かれて流れる銀の波
    float w=q.y+.62*(eCloud(vec2(q.x*.33+t*.06,q.y*.4))-.5)*2.+.16*sin(q.x*.8+t*.23);
    float band=max(smoothstep(.26,1.25,w-2.2),smoothstep(.10,1.05,1.75-w));
    float fold=eCloud(vec2(q.x*.42-t*.05,w*2.1));
    float hair=pow(.5+.5*sin(w*52.+fold*26.+q.x*1.3),6.);
    float broad=pow(.5+.5*sin(w*8.+fold*13.),4.);
    c+=band*(vec3(.80,.88,1.)*(.55*hair*broad+.52*broad*fold+.07));
  }else if(mode<5.5){
    float r=length((q-vec2(0.,1.9))*vec2(.86,1.));
    float warp=eCloud(vec2(atan(q.y-1.9,q.x)*2.+4.,r*.7))*1.7;
    float ring=pow(.5+.5*sin(r*20.-t*1.4+warp*3.),3.);
    float cut=pow(.5+.5*sin(r*57.+warp*9.),4.);
    c+=vec3(.67,.70,.73)*(ring*(.32+.44*cut))*smoothstep(.02,.26,r)*(1.-smoothstep(5.,11.,r)*.6);
    c+=vec3(.95)*exp(-r*r*46.);
  }else if(mode<6.5){
    vec2 w=q+1.1*vec2(eCloud(q*.8+t*.04),eCloud(q*.8+12.-t*.03));
    float one=1.-abs(2.*eSoft(w*vec2(2.2,2.8)+t*.05)-1.);
    float two=1.-abs(2.*eSoft(w*vec2(5.1,4.6)-t*.04)-1.);
    float thread=pow(one,7.)+.8*pow(two,8.);
    float hue=smoothstep(.36,.66,eCloud(w*.9+5.));
    vec3 dye=mix(vec3(.24,.58,.86),vec3(.88,.18,.56),hue);
    c+=dye*(.16+1.05*thread)+vec3(.8,.72,.95)*pow(one*two,9.)*.9;
  }else if(mode<7.5){
    vec2 d=q-vec2(0.,1.9);
    float r=length(d);
    float ray=atan(d.y,d.x);
    float spoke=pow(eSoft(vec2(ray*46.,r*.6-t*1.6)),3.)+pow(eSoft(vec2(ray*17.+3.,r*1.1-t*2.2)),4.);
    vec3 tint=mix(vec3(.72,.86,.92),vec3(.92,.55,.68),step(.55,eSoft(vec2(ray*31.,2.))));
    c+=tint*spoke*smoothstep(.12,1.6,r)*1.5+vec3(.62,.62,.68)*exp(-r*r*2.1)*eSoft(d*21.);
  }else{
    c+=eRock(q*1.1+4.,t,px)*vec3(.95,1.03,1.)*1.1*smoothstep(.5,2.1,length(q-vec2(0.,1.95)));
    float guide=eInk(q,vec2(0.,2.02),1.46,${cell('go2')},px);
    c+=vec3(.36,.42,.42)*exp(-q.x*q.x*1.4-(q.y-2.)*(q.y-2.)*2.)*.2;
    c=mix(c,vec3(1.),guide*(.80+.20*sin(t*2.6)));
  }
  return c*stageA.z;
}
`
// ZONE2。湾曲したLED面の弧長x・高さy。奥の舞台は画面の向こう11mの視点から投影して組む。
const film2=`
vec4 eDancer(vec2 p,float t,float id){
  if(abs(p.x)>.72||p.y<-.05||p.y>1.95)return vec4(0.);
  float beat=t*3.4+id*1.9;
  float sway=.045*sin(beat);
  float px=.008;
  vec2 b=p-vec2(sway,0.);
  float knee=.07*sin(beat*.5+id);
  float leg=min(eCap(p,vec2(-.11-knee*.5,.06),vec2(-.06+sway,.80),.042),eCap(p,vec2(.12+knee,.06),vec2(.06+sway,.80),.042));
  float boot=leg;
  float hem=mix(.225,.115,smoothstep(.72,1.02,b.y));
  float dress=max(abs(b.x)-mix(hem,.145,smoothstep(1.02,1.3,b.y)),abs(b.y-1.02)-.31);
  float lift=.5+.5*sin(beat*.5+id*2.1);
  vec2 left=vec2(-.42-.08*lift,1.05+.62*lift);
  vec2 right=vec2(.40+.10*(1.-lift),1.02+.55*(1.-lift));
  float arm=min(eCap(b,vec2(-.13,1.27),left,.035),eCap(b,vec2(.13,1.27),right,.035));
  float hand=min(length(b-left),length(b-right))-.045;
  float head=length((b-vec2(0.,1.45))*vec2(1.12,1.))-.088;
  float hair=max(length((b-vec2(0.,1.45))*vec2(1.,.92))-.108,-(b.y-1.385));
  float hat=length((b-vec2(.03,1.565+.18*(b.x-.03)))*vec2(.52,1.6))-.075;
  vec3 teal=vec3(.17,.53,.58)*(.72+.42*smoothstep(-.2,.2,b.x));
  vec4 o=vec4(0.);
  o=mix(o,vec4(.75,.60,.53,1.),eFill(leg,px));
  o=mix(o,vec4(.90,.92,.92,1.),eFill(boot,px)*step(p.y,.24));
  o=mix(o,vec4(teal,1.),eFill(min(arm,dress),px));
  o=mix(o,vec4(teal*.60,1.),eFill(dress,px)*(.5+.5*cos(b.x*92.))*step(b.y,.96));
  o=mix(o,vec4(.77,.62,.55,1.),max(eFill(hand,px),eFill(head,px)));
  o=mix(o,vec4(.10,.075,.075,1.),eFill(hair,px)*(1.-eFill(head+.018,px)*step(b.y,1.49)));
  o=mix(o,vec4(teal*1.16,1.),eFill(hat,px));
  return o;
}
// 舞台の床。奥行zと横位置Xへ戻し、線の太さは距離に応じて画素で支える。
float eDeck(vec2 q,float eye,float pitch,float broad,float front,float back,float px){
  float k=11.;
  float drop=eye-q.y;
  if(drop<.02)return 0.;
  float z=eye*k/drop;
  float X=q.x*z/k;
  if(abs(X)>broad||z<front||z>back)return 0.;
  float fx=px*z/k;
  float fz=min(2.,z*z/(eye*k)*px);
  float gx=abs(fract(X/pitch+.5)-.5)*pitch;
  float gz=abs(fract(z/pitch+.5)-.5)*pitch;
  return max(eLine(gx,.021,fx),eLine(gz,.021,fz));
}
vec3 eTroupe(vec3 c,vec2 q,float t,float depth){
  float k=11./(11.+depth);
  for(int i=0;i<3;i++){
    float f=float(i)-1.;
    float zoom=k*(i==1?.93:1.);
    vec2 foot=vec2((f*1.42+.16*sin(t*.4+f))*zoom,1.6-1.6*zoom);
    vec4 d=eDancer((q-foot)/zoom,t,f+2.);
    c=mix(c,d.rgb,d.a);
  }
  return c;
}
vec3 eFilmB(vec2 q,float px){
  float mode=stageB.x,t=stageB.y;
  vec3 c=vec3(.010,.011,.015);
  if(mode<1.5){
    float body=eInk(q,vec2(0.,2.55),6.4,${cell('zone2')},px);
    c=mix(c,vec3(1.,.97,.86),body*smoothstep(0.,1.6,t));
  }else if(mode<2.5){
    // 白い枠が奥へ重なる導入。中央には観覧席のカメラ像が出る。人は点の列だけで示す。
    float d=max(abs(q.x)/6.75,abs(q.y-2.42)/2.22);
    float ring=fract(d*21.-t*.35);
    c+=vec3(.93,.89,.76)*eLine((ring-.5)/21.*2.3,.011,px)*step(.63,d);
    if(d<.62){
      c=vec3(.018,.036,.10)+vec3(.02,.06,.20)*exp(-dot(q-vec2(-.8,2.6),q-vec2(-.8,2.6))*.18);
      vec2 g=q*1.7;
      vec2 id=floor(g);
      vec2 at=fract(g)-.5-vec2(eRnd(id)-.5,eRnd(id+7.)-.5)*.5;
      float seat=step(.38,eRnd(id+3.))*step(q.y,2.75);
      c+=vec3(.13,.27,.55)*seat*(eFill(length(at*vec2(1.,1.15)-vec2(0.,.12))-.11,px*2.)+.6*eFill(length(at*vec2(.7,1.4)+vec2(0.,.24))-.17,px*2.));
      c+=vec3(.7,.8,1.)*seat*eFill(length(at-vec2(.0,.12))-.016,px*2.);
    }
  }else if(mode<3.5){
    c=mix(vec3(.012,.075,.10),vec3(.02,.028,.045),smoothstep(0.,4.7,q.y));
    for(int i=0;i<2;i++){
      float f=float(i);
      vec2 g=(q+vec2(t*(.05+.03*f),t*.03))*(2.1+2.7*f);
      vec2 id=floor(g);
      float r=eRnd(id+f*31.);
      vec2 at=fract(g)-.5-vec2(eRnd(id+5.)-.5,eRnd(id+11.)-.5)*.7;
      float size=.035+.12*r*r;
      c+=vec3(.95,.55,.40)*step(.44,r)*(1.-smoothstep(size*.75,size+px*2.,length(at)))*(.25+.7*eRnd(id+17.));
    }
    float beam=pow(eSoft(vec2(q.x*7.,t*.12)),13.)*smoothstep(.2,1.2,q.y);
    c+=vec3(.90,.93,.70)*beam;
    float word=eInk(q,vec2(.1,2.55),4.4,${cell('expo')},px);
    c=mix(c,vec3(1.,.94,.82),word*smoothstep(.5,2.2,t));
  }else if(mode<4.5){
    // 白い格子の部屋。床・天井・側面を奥へ延ばす。
    float k=11.;
    vec3 ray=vec3(q.x,q.y-1.9,k);
    float tx=6.2/max(.001,abs(ray.x));
    float ty=ray.y>0.?2.75/max(.001,ray.y):1.9/max(.001,-ray.y);
    float tz=26./k;
    float m=min(tz,min(tx,ty));
    vec3 hit=ray*m;
    float w=px*m*1.2;
    float gx=abs(fract(hit.x/1.24+.5)-.5)*1.24;
    float gy=abs(fract((hit.y+1.9)/1.1625+.5)-.5)*1.1625;
    float gz=abs(fract(hit.z/1.375+.5)-.5)*1.375;
    float wz=w*(1.+m*1.6);
    float g=m==tx?max(eLine(gy,.028,w),eLine(gz,.028,wz)):m==ty?max(eLine(gx,.028,w),eLine(gz,.028,wz)):max(eLine(gx,.028,w),eLine(gy,.028,w));
    c+=vec3(.97,.98,.95)*g*(m==tz?.0:1.)*exp(-(m-1.)*.42);
    c=eTroupe(c,q,t,2.2);
  }else if(mode<6.5){
    // 青い舞台。床の格子、両脇の灯具、弧を描く構造材と破片。
    float cold=.5+.5*sin(t*.11);
    vec3 key=mix(vec3(.03,.18,.62),vec3(.20,.08,.55),cold);
    c+=key*(.10+.42*pow(sat(q.y/4.7),2.2))*(.55+.6*eCloud(q*vec2(.5,.8)+t*.03));
    if(mode<5.5){
      float arch=q.y-3.62-.034*q.x*q.x+.05*sin(q.x*2.);
      c+=vec3(.55,.70,.95)*eLine(arch,.012,px)+vec3(.32,.42,.70)*eLine(arch-.23,.008,px);
      float web=abs(fract(q.x*.9+.5)-.5)*1.1-abs(arch-.115)*.9;
      c+=vec3(.30,.44,.74)*eLine(web,.008,px)*step(abs(arch-.115),.115);
      vec2 g=vec2(q.x*.8+floor(q.y*2.)*.37,q.y*2.);
      vec2 id=floor(g);
      vec2 at=fract(g)-.5;
      float r=eRnd(id+2.);
      float chip=eCap(at,vec2(-.34,(r-.5)*.5),vec2(.30,(eRnd(id+9.)-.5)*.6),.004);
      c+=vec3(.42,.58,.86)*eLine(chip,.004,px*1.4)*step(.52,r)*smoothstep(2.6,4.2,abs(q.x))*step(.5,q.y);
    }else{
      for(int i=0;i<13;i++){
        float f=float(i);
        float z=.55+.75*eRnd(vec2(f,3.));
        vec2 at=vec2((eRnd(vec2(f,1.))-.5)*12.6,1.1+2.9*eRnd(vec2(f,2.)));
        if(abs(at.x)<1.9)at.x+=at.x<0.?-2.:2.;
        vec2 r=abs(q-at)-vec2(.80,.40)*z;
        float box=max(r.x,r.y);
        if(box<0.){
          c=vec3(.045,.07,.26)*z;
          c+=vec3(.95)*eInk(q,at,1.2*z,${cell('logo')},px)+vec3(.35,.46,.9)*eLine(box,.012,px);
        }
      }
    }
    float deck=eDeck(q,1.6,.72,3.96,11.15,20.5,px);
    c=mix(c,vec3(.012,.016,.05),step(q.y,1.6*(1.-11./20.5))*step(abs(q.x)*(1.6/max(.02,1.6-q.y)),3.96)*step(1.6*(1.-11./11.15),q.y));
    c+=mix(vec3(.50,.66,1.),vec3(.98),.35)*deck;
    for(int i=0;i<2;i++){
      float side=float(i)*2.-1.;
      float d=length((q-vec2(side*3.35,1.62))*vec2(.8,1.));
      c+=vec3(.62,.70,1.)*(exp(-d*d*42.)*1.7+exp(-d*2.2)*.24);
    }
    float shaft=pow(sat(cos(q.x*1.55+(q.y-5.)*.16*sin(t*.35))),26.);
    c+=key*shaft*smoothstep(1.,4.7,q.y)*1.1;
    c=eTroupe(c,q,t,1.1);
  }else if(mode<7.5){
    float guide=eInk(q,vec2(2.9,2.42),2.0,${cell('go3')},px);
    c=mix(c,vec3(.98,.93,.78),guide);
  }else{
    // 開演前後。暗い面に格子の線だけがうっすら残る。
    float g=max(eLine(abs(fract(q.x/1.375+.5)-.5)*1.375,.010,px),eLine(abs(fract((q.y-.15)/1.15+.5)-.5)*1.15,.010,px));
    c+=vec3(.25,.28,.32)*g;
  }
  return c*stageB.z;
}
`
const film3=`
// 顔のない来場者の輪郭。服の色と姿勢だけを変える。
vec4 eGuest(vec2 p,float id,float t,float px){
  if(abs(p.x)>.62||p.y<0.||p.y>1.86)return vec4(0.);
  float high=.93+.09*eRnd(vec2(id,7.));
  p.y/=high;
  float wide=.18+.045*eRnd(vec2(id,2.));
  float legs=min(eCap(p,vec2(-.09,.07),vec2(-.075,.86),.072),eCap(p,vec2(.09,.07),vec2(.075,.86),.072));
  float torso=max(abs(p.x)-wide*mix(.94,1.,smoothstep(.85,1.3,p.y)),abs(p.y-1.13)-.29);
  torso=min(torso,eCap(p,vec2(-wide*.62,1.36),vec2(wide*.62,1.36),.075));
  float raise=step(.72,eRnd(vec2(id,5.)));
  vec2 hand=mix(vec2(wide+.10,.78),vec2(wide+.26,1.52),raise);
  float arms=min(eCap(p,vec2(-wide,1.34),vec2(-wide-.09,.78),.045),eCap(p,vec2(wide,1.34),hand,.045));
  float head=length((p-vec2(0.,1.60))*vec2(1.22,1.))-.125;
  float hair=max(length((p-vec2(0.,1.625))*vec2(1.12,1.))-.140,-(p.y-1.60)*1.1);
  float hue=eRnd(vec2(id,3.));
  vec3 top=hue<.22?vec3(.86,.85,.82):hue<.44?vec3(.16,.17,.21):hue<.62?vec3(.31,.42,.62):hue<.8?vec3(.62,.60,.57):vec3(.55,.26,.27);
  vec3 low=eRnd(vec2(id,4.))<.55?vec3(.15,.16,.20):vec3(.42,.39,.35);
  vec4 o=vec4(0.);
  o=mix(o,vec4(low,1.),eFill(legs,px));
  o=mix(o,vec4(.88,.88,.87,1.),eFill(legs,px)*step(p.y,.09));
  o=mix(o,vec4(top*(.86+.2*smoothstep(-.2,.2,p.x)),1.),eFill(min(torso,arms),px));
  o=mix(o,vec4(.70,.58,.51,1.),max(eFill(head,px),eFill(length(p-hand)-.05,px)));
  o=mix(o,vec4(.17,.14,.13,1.),eFill(hair,px)*step(1.55,p.y));
  return o;
}
float eDigit(vec2 q,vec2 at,float value,float px){
  vec4 strip=${cell('digits')};
  vec4 one=vec4(strip.x+strip.z*value/11.071,strip.y,strip.z/11.071,strip.w);
  return eInk(q,at,.58,one,px);
}
vec3 ePanels(vec2 q,float px,float t,float bend){
  vec3 wall=vec3(.105,.103,.117);
  float pitch=1.52;
  float id=floor(q.x/pitch+.5);
  vec2 p=vec2(q.x-id*pitch,q.y-.42);
  vec2 w=p;
  if(bend>0.){
    float grow=bend*smoothstep(0.,1.,eRnd(vec2(id,9.))+bend*.6);
    w.x+=grow*.15*sin(p.y*7.+t*.8+id)*eCloud(p*2.4+id+t*.15);
    w.y+=grow*.34*(eCloud(vec2(p.x*9.,id+t*.10))-.5)*smoothstep(1.3,.1,p.y);
  }
  float edge=max(abs(w.x)-.69,abs(w.y-1.30)-1.30);
  float drip=bend*.26*pow(eSoft(vec2(p.x*9.+id*5.,3.)),2.)*step(p.y,.4);
  vec3 c=mix(wall,vec3(.70,.67,.755)*(.86+.18*smoothstep(-.7,.6,p.x)),eFill(edge+drip,px));
  vec2 f=w-vec2(0.,.10);
  vec4 shade=eGuest(f+vec2(.13,-.015),id,t,.10);
  c*=1.-.26*shade.a;
  vec4 guest=eGuest(f,id,t,px);
  return mix(c,guest.rgb,guest.a);
}
vec3 eFilmC(vec2 q,float px){
  float mode=stageC.x,t=stageC.y;
  vec3 c;
  if(mode<1.5||mode>5.5){
    c=ePanels(q,px,t,0.);
    if(mode<1.5){
      // 案内の残り時間。壁に沿って大きく横断する。
      float rest=max(0.,100.-t);
      float s=floor(rest);
      float h=floor(fract(rest)*100.);
      float x=q.x-fract(t*.013)*18.+9.;
      vec2 r=vec2(x,q.y);
      float v=eDigit(r,vec2(-3.4,1.72),0.,px)+eDigit(r,vec2(-2.4,1.72),floor(s/60.),px)+eDigit(r,vec2(-1.6,1.72),10.,px);
      float sec=mod(s,60.);
      v+=eDigit(r,vec2(-.7,1.72),floor(sec/10.),px)+eDigit(r,vec2(.3,1.72),mod(sec,10.),px)+eDigit(r,vec2(1.1,1.72),10.,px);
      v+=eDigit(r,vec2(2.0,1.72),floor(h/10.),px)+eDigit(r,vec2(3.0,1.72),mod(h,10.),px);
      c=mix(c,vec3(1.),min(1.,v)*.92);
    }else{
      float body=eInk(q,vec2(0.,1.98),7.6,${cell('zone3')},px);
      c=mix(c*.62,vec3(1.),body*smoothstep(0.,1.4,t));
    }
  }else if(mode<2.5){
    c=ePanels(q,px,t,smoothstep(0.,16.,t));
    for(int i=0;i<9;i++){
      float f=float(i);
      vec2 at=vec2((eRnd(vec2(f,1.))-.5)*30.,.4+3.*eRnd(vec2(f,2.)));
      float r=.35+1.9*eRnd(vec2(f,3.))+.2*sin(t*.3+f);
      c+=vec3(.62,.62,.66)*eLine(length(q-at)-r,.004,px)*smoothstep(2.,6.,t);
    }
  }else if(mode<3.5){
    // 白黒の線と粒
    c=vec3(.03);
    float grit=smoothstep(.56,.76,eCloud(q*1.3+3.))*smoothstep(.46,.86,eSoft(q*13.));
    c+=vec3(.60)*grit;
    for(int i=0;i<15;i++){
      float f=float(i);
      float ang=3.14159*eRnd(vec2(f,4.));
      float off=(eRnd(vec2(f,5.))-.5)*22.;
      float d=(q.x-off)*sin(ang)-(q.y-1.8)*cos(ang);
      c+=vec3(.52,.52,.53)*eLine(d+.1*sin(t*.2+f),.0045,px);
    }
    vec2 hub=q-vec2(-4.6,1.7);
    float spin=atan(hub.y,hub.x);
    c+=vec3(.50)*pow(eSoft(vec2(spin*24.,2.)),3.)*smoothstep(2.4,.1,length(hub));
    float word=eInk(q,vec2(1.3,2.0),6.2,${cell('us')},px);
    c=mix(c,vec3(.98),word*smoothstep(8.,10.,t));
  }else if(mode<4.5){
    vec2 w=q*.62+vec2(eCloud(q*.5+t*.05),eCloud(q*.5+7.-t*.04))*2.1;
    float a=1.-abs(2.*eSoft(w*1.3)-1.);
    float b=eCloud(w*1.1+4.);
    c=vec3(.006,.035,.21)+vec3(.02,.17,.66)*b*b*1.5+vec3(.30,.66,.95)*pow(a,7.)*(.35+b);
  }else{
    // 声の波形。細い棒の列が横へ流れる。
    c=mix(vec3(.105,.125,.118),vec3(.20,.205,.215),smoothstep(2.6,3.6,q.y));
    float pitch=.165;
    float id=floor(q.x/pitch);
    float amp=.05+.95*pow(eSoft(vec2(id*.16-t*1.1,2.)),3.)*(.5+.5*eSoft(vec2(id*.9,t*3.)));
    float bar=max(abs(fract(q.x/pitch)-.5)*pitch-.027,abs(q.y-1.85)-amp);
    c=mix(c,vec3(.93,.95,.93),eFill(bar,px));
    float pop=eFill(bar+.012,px)*step(.80,eRnd(vec2(id,6.)));
    c=mix(c,vec3(.30,.83,.88),pop);
  }
  return c*stageC.z;
}
`
const rooms=`
uniform float captureFloor;
uniform float thickness;
vec2 eTurn(vec2 p,vec2 at,vec2 r,vec2 o){
  p-=at;
  return vec2(dot(p,r),dot(p,vec2(-r.y,r.x)))-o;
}
vec2 inA(vec3 p){return eTurn(p.xz,vec2(394.55,-164.68),vec2(.996194698,-.087155743),vec2(.04,.43));}
vec2 inB(vec3 p){return eTurn(p.xz,vec2(404.53,-187.29),vec2(.941764,.336273),vec2(.015,.08));}
vec2 inC(vec3 p){return eTurn(p.xz,vec2(418.8,-166.01),vec2(.778791,.627284),vec2(1.52,1.22));}
vec2 dirA(vec3 n){return vec2(dot(n.xz,vec2(.996194698,-.087155743)),dot(n.xz,vec2(.087155743,.996194698)));}
vec2 dirB(vec3 n){return vec2(dot(n.xz,vec2(.941764,.336273)),dot(n.xz,vec2(-.336273,.941764)));}
vec2 dirC(vec3 n){return vec2(dot(n.xz,vec2(.778791,.627284)),dot(n.xz,vec2(-.627284,.778791)));}

// 黒い床に映る画面。視線を折り返し、幕の面との交点で同じ映像を引く。
vec3 mirrorA(vec3 R,vec2 p){
  vec2 d=dirA(R);
  float a=d.x>.001?(7.33-p.x)/d.x:99.;
  float b=d.y>.001?(7.33-p.y)/d.y:99.;
  float m=min(a,b);
  float y=R.y*m;
  if(m>40.||y<.2||y>3.6)return glowA*.05;
  float s=a<b?-(.628+6.55-p.y-d.y*m):(.628+6.55-p.x-d.x*m);
  if(abs(s)>11.7)return glowA*.04;
  return eFilmA(vec2(s,y),.045);
}
vec3 mirrorB(vec3 R,vec2 p){
  vec2 d=dirB(R);
  vec2 o=p-vec2(-1.35,7.8);
  float a=dot(d,d);
  float b=dot(o,d);
  float h=b*b-a*(dot(o,o)-166.41);
  if(h<0.||a<.0001)return vec3(0.);
  float m=(-b+sqrt(h))/a;
  vec2 q=o+d*m;
  float y=R.y*m;
  float ang=atan(q.x,-q.y);
  if(abs(ang)>.5415||y<.15||y>4.75)return glowB*.03;
  return eFilmB(vec2(ang*12.9,y),.05);
}
vec3 lightA(vec3 n,vec2 p,float h){
  if(p.x<-4.7||p.y<-4.65){
    // 入口側の通路と出口前室。天井の線形灯が壁を淡い紫に洗う。
    float run=p.y<-4.65&&p.x>-4.5?p.x:p.y;
    float pool=.62+.38*cos(run*2.62);
    float wash=.30+.55*exp(-abs(h-2.0)*.8)*pool+.22*sat(n.y);
    return vec3(.72,.68,.92)*(wash*1.38+.16);
  }
  vec2 m=dirA(n);
  float dE=7.35-p.x;
  float dS=7.35-p.y;
  vec3 e=glowA*((.34+.66*sat(m.x+.25))/(1.+.05*dE*dE)+(.34+.66*sat(m.y+.25))/(1.+.05*dS*dS))*2.0;
  vec2 c=p-vec2(1.6,1.7);
  e+=vec3(.50,.55,.66)*exp(-dot(c,c)*.105)*(.16+.84*sat(n.y))*smoothstep(4.6,3.2,h);
  return e+vec3(.062,.064,.080);
}
vec3 lightB(vec3 n,vec2 p,float h){
  vec2 m=dirB(n);
  float r=length(p-vec2(-1.35,1.2));
  float d=max(.3,p.y+4.9);
  vec3 e=glowB*(.36+.64*sat(-m.y+.35))/(1.+.018*d*d)*1.7;
  vec2 c=p-vec2(-1.35,3.2);
  e+=vec3(.30,.34,.40)*exp(-dot(c,c)*.05)*(.2+.8*sat(n.y))*(1.-.75*step(.2,stageB.x)*step(stageB.x,7.5));
  if(r>7.8)e+=vec3(.24,.22,.27)*(.5+.5*exp(-abs(h-2.1)));
  return e+vec3(.052,.052,.066);
}
vec3 lightC(vec3 n,vec2 p,float h){
  vec2 m=dirC(n);
  float w=1./(1.+.06*(p.x+7.4)*(p.x+7.4));
  float e=1./(1.+.06*(p.x-7.4)*(p.x-7.4));
  float s=1./(1.+.06*(p.y-7.4)*(p.y-7.4));
  vec3 L=glowC*((.35+.65*sat(-m.x+.2))*w+(.35+.65*sat(m.x+.2))*e+(.35+.65*sat(m.y+.2))*s)*.86;
  // 撮影用の白い壁と正面の面光源
  float booth=exp(-.22*(p.y+1.2)*(p.y+1.2))*smoothstep(4.4,2.6,abs(p.x));
  L+=vec3(.62,.60,.66)*booth*(.35+.65*sat(-m.y+.35));
  if(p.y<-3.1)L+=vec3(.42,.41,.47)*(.42+.5*exp(-abs(h-2.2)*.9));
  return L+vec3(.052,.052,.062);
}
`
const main=`
void main(){
  if(P.y<captureFloor)discard;
  float code=floor(U.x*.01);
  float s=U.x-code*100.-50.;
  float zone=floor(code*.05+.001);
  float type=code-zone*20.;
  // 版面の縮小段階は画面上の傾きから。斜めから読む掲示もにじませない。
  vec2 slopeX=dFdx(U)*vec2(.025,1.);
  vec2 slopeY=dFdy(U)*vec2(.025,1.);
  vec3 V=normalize(cameraPosition-P);
  vec3 N=normalize(toolNormal);
  if(dot(V,N)<0.)N=-N;
  float dark=max(night,smoothstep(.1,.93,after));
  float px=max(.0004,length(P-cameraPosition)*pxAngle/max(.16,abs(dot(V,N))));
  vec2 a=inA(P);
  vec2 b=inB(P);
  vec2 d=inC(P);
  float h=P.y-.03;
  float fresnel=pow(1.-sat(dot(V,N)),5.);
  vec3 L=zone<1.5?lightA(N,a,h):zone<2.5?lightB(N,b,h):zone<3.5?lightC(N,d,h):vec3(0.);
  if(zone>3.5&&zone<4.5){
    // 棟間の幕屋。昼は白い布越しの外光、夜は低い灯り。
    L=mix(vec3(.80,.82,.84)*(.66+.34*sat(N.y)),vec3(.50,.47,.42)*(.62+.38*sat(N.y)),dark);
  }else if(zone>4.5){
    L=mix(vec3(.50,.53,.58)+vec3(.52,.49,.44)*sat(dot(N,sun))*(1.-.7*rain),vec3(.17,.165,.17)+vec3(.12,.10,.07)*exp(-.6*h),dark);
  }
  if(zone>4.5){
    // 電話の箱の天井灯。夜は中だけが暖かく照らされる。
    vec2 q=eTurn(P.xz,vec2(422.59,-177.05),vec2(.98423,-.17688),vec2(3.06,1.27));
    float side=abs(q.x)<.46?0.:sign(q.x);
    q.x-=side*.92;
    q=vec2(q.x*.98769-q.y*side*.15643,q.x*side*.15643+q.y*.98769);
    float up=h-(side<-.5?.78:.98);
    if(abs(q.x)<.222&&q.y>-.2&&q.y<.204&&up>.02&&up<.785)L+=vec3(1.05,.80,.46)*(.40+.42*smoothstep(0.,.78,up))*mix(.16,1.,dark);
  }
  // 開いた扉の周りだけ、外の光が差し込む。
  float open=zone<1.5?1.-smoothstep(-7.9,-7.12,a.y):zone<2.5?max(smoothstep(9.3,9.8,b.y),smoothstep(8.45,9.6,b.x)*step(4.8,b.y)):zone<3.5?max((1.-smoothstep(-7.95,-7.2,d.x))*step(d.y,-5.2),(1.-smoothstep(-7.95,-7.2,d.y))*step(5.4,d.x)):0.;
  L=mix(L,mix(vec3(.66,.68,.70),vec3(.21,.195,.19),dark)*(.72+.28*abs(N.y)),open*.85);
  vec3 c=col*L;
  if(type<.5){
    float grain=eSoft(P.xz*37.+P.yy*vec2(41.,29.));
    c*=.95+.10*grain;
    c+=L*fresnel*.05;
  }else if(type<1.5){
    c=zone<1.5?eFilmA(vec2(s,U.y),px):zone<2.5?eFilmB(vec2(s,U.y),px):eFilmC(vec2(s,U.y),px);
  }else if(type<2.5){
    vec3 R=reflect(-V,N);
    vec2 f=zone<1.5?a:zone<2.5?b:d;
    float grain=eSoft(P.xz*23.)*.6+eSoft(P.xz*71.)*.4;
    c*=.90+.20*grain;
    float seam=0.;
    if(zone<1.5&&a.x>-4.6&&a.y>-4.6){
      vec2 rough=(vec2(eSoft(P.xz*5.),eSoft(P.xz*5.+19.))-.5)*.012;
      R.xz+=rough;
      c+=mirrorA(R,a)*(.17+.70*fresnel);
    }else if(zone>1.5&&zone<2.5){
      vec2 tile=abs(fract((b-vec2(-1.35,-1.94))/1.375+.5)-.5)*1.375;
      float front=1.-smoothstep(9.36,9.46,length(b-vec2(-1.35,-7.53)));
      seam=max(eLine(tile.x,.011,px),eLine(tile.y,.011,px));
      c+=mirrorB(R,b)*mix(.05+.32*fresnel,.15+.74*fresnel,front);
      c=mix(c,mix(c*.25,vec3(.92,.93,1.),lines),seam*front);
    }else if(zone>2.5){
      c+=glowC*(.03+.26*fresnel);
    }else{
      vec2 slab=abs(fract(f/vec2(.6,.6)+.5)-.5)*.6;
      c*=1.-.30*max(eLine(slab.x,.0025,px),eLine(slab.y,.0025,px));
      c+=vec3(.36,.34,.52)*fresnel*.30;
    }
  }else if(type<3.5){
    c=col;
  }else if(type<4.5){
    // 板や紙の印字。スポットを受ける白文字。
    vec4 q=textureGrad(printE03,vec2(s*.025,U.y),slopeX,slopeY);
    c=mix(c,vec3(.94,.93,.96)*(zone<1.5?vec3(.86,.86,1.):vec3(1.))*max(.42,min(1.,dot(L,vec3(.55)))),q.r);
  }else if(type<5.5){
    vec4 q=textureGrad(printE03,vec2(s*.025,U.y),slopeX,slopeY);
    c=q.rgb*col*(zone>4.5?mix(.92,.80,dark):.92);
  }else if(type<6.5){
    vec3 R=reflect(-V,N);
    float glint=pow(sat(.5+.5*R.y),3.);
    c=c*.72+L*(.10+.34*glint+.5*fresnel)*mix(vec3(1.),col,.6);
  }else if(type<7.5){
    // 展示ケースの中。真上やや前から琥珀色の絞ったスポット。
    vec2 q=dirA(N);
    float key=sat(N.y*.82+.30)+.34*sat(-max(q.x,q.y)*.9+.1);
    c=col*(vec3(1.10,.80,.40)*key*1.08+L*.5)+vec3(.9,.66,.32)*pow(sat(dot(reflect(-V,N),normalize(vec3(-.3,.93,-.2)))),22.)*.38;
  }else if(type<8.5){
    // 天井際の帯。大小の抜きから、発光する小窓が見える。
    vec2 g=vec2(s*2.1,U.y*4.6);
    vec2 id=floor(g);
    float r=eRnd(id+3.);
    vec2 at=abs(fract(g)-.5-vec2(eRnd(id+5.)-.5,eRnd(id+8.)-.5)*.22);
    vec2 size=vec2(.20+.22*eRnd(id+1.),.22+.2*r);
    float hole=step(.30,r)*eFill(max(at.x-size.x,at.y-size.y)*.3,px);
    float on=stageA.x>2.5&&stageA.x<4.5?1.:stageA.x<1.5?step(.82,eRnd(id+floor(time*.25))):0.;
    vec3 pane=mix(vec3(.93,.80,.62),vec3(.70,.82,.90),eRnd(id+13.))*(.55+.5*eSoft(fract(g)*5.+id*3.));
    c=mix(c+vec3(.022,.022,.027),mix(vec3(.010),pane,on),hole);
  }else if(type<9.5){
    // 白い布の縦ひだ
    // 位相は世界座標から取り、面の割り方で途切れないようにする。
    vec2 run=abs(N.y)>.5?(P.x<408.?vec2(.942,.335):vec2(.335,-.942)):normalize(vec2(-N.z,N.x));
    float fold=.5+.5*sin(dot(P.xz,run)*41.9);
    c*=.80+.26*fold;
    c+=L*.05*fold;
  }else if(type<10.5){
    // 灰色の平板舗装。濃淡の違う板を混ぜる。
    vec2 g=mat2(.996,.087,-.087,.996)*P.xz/vec2(.60,.30);
    g.x+=.5*mod(floor(g.y),2.);
    vec2 id=floor(g);
    vec2 e=abs(fract(g)-.5);
    float tone=eRnd(id);
    c*=(tone>.86?1.55:.84+.22*tone)*(.90+.20*eSoft(P.xz*64.));
    c*=1.-.42*max(eLine((.5-e.x)*.60,.003,px),eLine((.5-e.y)*.30,.003,px));
  }else if(type<11.5){
    c=mix(col*.055+L*.05,vec3(1.,.99,.95),lines*.96);
  }else if(type<12.5){
    // 屋外の塗装板
    c*=.965+.07*eSoft(P.xz*3.+P.yy*vec2(1.3,.7));
    vec3 sheen=atmosphere(reflect(-V,N));
    c+=sheen*fresnel*.22*(1.-dark*.7);
  }else if(type<13.5){
    // 電話機や樹脂の艶
    vec3 R=reflect(-V,N);
    float hot=pow(sat(dot(R,normalize(vec3(.22,.90,.36)))),34.);
    c=c+L*(hot*.55+fresnel*.22);
  }else{
    c=col*(.30+.70*lines)+vec3(.10,.10,.12)*(1.-lines);
  }
  gl_FragColor=vec4(haze(max(c,vec3(0.)),P),1.);
}
`
const pane=`
void main(){
  if(P.y<captureFloor)discard;
  float code=floor(U.x*.01);
  float s=U.x-code*100.-50.;
  float zone=floor(code*.05+.001);
  float type=code-zone*20.;
  vec3 V=normalize(cameraPosition-P);
  vec3 N=normalize(toolNormal);
  if(dot(V,N)<0.)N=-N;
  float px=max(.0004,length(P-cameraPosition)*pxAngle/max(.16,abs(dot(V,N))));
  float f=pow(1.-sat(dot(V,N)),4.);
  float dark=max(night,smoothstep(.1,.93,after));
  vec3 c;
  float alpha;
  if(type<.5){
    vec3 around=zone<1.5?glowA*1.5+vec3(.10,.08,.05):zone<3.5?glowC:mix(atmosphere(reflect(-V,N)),vec3(.12,.12,.13),dark);
    c=around*(.55+.45*f)+vec3(.03);
    alpha=.055+.55*f;
  }else if(type<1.5){
    // アクリルの小口
    c=col*(.35+dot(glowA,vec3(.7)))+vec3(.12,.10,.07);
    alpha=.42;
  }else{
    // 吊り下げの透過LED。細かな灯具の列と、撮影案内の文字。
    vec2 g=vec2(s,U.y);
    vec2 cell=abs(fract(g/vec2(.13,.13)+.5)-.5)*.13;
    float dot0=eFill(length(cell)-.006,px)*min(1.,.02/px);
    float bar=eLine(abs(fract(g.x/.65+.5)-.5)*.65,.006,px);
    float body=stageC.x<1.5?eInk(g,vec2(0.,2.79),3.95,${cell('scan')},px)*step(0.,dot(V.xz,vec2(.627284,-.778791))):0.;
    c=vec3(.055,.055,.062)+vec3(.30)*dot0+vec3(.05)*bar;
    c=mix(c,vec3(.84,.95,.80),body);
    alpha=max(.40+.18*f,max(body,max(dot0*.8,bar*.7)));
  }
  gl_FragColor=vec4(haze(c,P),alpha);
}
`
// 露出・霧は共有の式を通す。pxAngleは1画素の角度で、文字と細線の段階選択に使う。
export function materials(light){
  const own={
    printE03:wrap(null),stageA:wrap(new T.Vector3(1,0,1)),stageB:wrap(new T.Vector3(9,0,1)),stageC:wrap(new T.Vector3(1,0,1)),
    glowA:wrap(new T.Vector3(.2,.2,.26)),glowB:wrap(new T.Vector3(.2,.23,.3)),glowC:wrap(new T.Vector3(.6,.58,.66)),
    lines:wrap(0),pxAngle:wrap(.0011)
  }
  const options={uniforms:{...light.uniforms,...own},vertexShader:vert,vertexColors:true,side:T.DoubleSide,allowOverride:false}
  const head=varying+air+'uniform float pxAngle;'+common
  // 既に共有断片で宣言済みの変数は重ねない。
  const declared=(source,...names)=>names.reduce((s,k)=>new RegExp('uniform float[^;]*\\b'+k+'\\b').test(air)?s.replace('uniform float '+k+';\n',''):s,source)
  const solid=new T.ShaderMaterial({...options,fragmentShader:head+film1+film2+film3+declared(rooms,'thickness','captureFloor')+main})
  const clear=new T.ShaderMaterial({...options,transparent:true,depthWrite:false,fragmentShader:head+declared(rooms.slice(0,rooms.indexOf('vec2 eTurn')),'thickness','captureFloor')+pane})
  clear.forceSinglePass=true
  return {own,solid,clear}
}
