// X03 の材質。丘の上は会場の日射と大屋根の下の回り込み、丘の中は館内の灯と一周の映像だけで照らす。
import * as T from './lib/three.module.min.js'
import {air,shade} from './light.js'
import {OX,OZ,CU,SU} from './hall-x03-kit.js'
import {F0,F1,ring,gates,stage} from './hall-x03-plan.js'
import {floods} from './hall-x03-den.js'

const g=n=>{const s=String(+n.toFixed(5));return /[.e]/.test(s)?s:s+'.'}
const v3=(...a)=>`vec3(${a.map(g).join(',')})`

const vertex=`
attribute float kind;
varying vec3 P;varying vec2 U;varying vec3 col;varying vec3 toolNormal;varying float K;
void main(){
  U=uv;col=color;K=kind;
  toolNormal=mat3(modelMatrix)*normal;
  vec4 w=modelMatrix*vec4(position,1.);
  P=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const head=`
varying vec3 P;varying vec2 U;varying vec3 col;varying vec3 toolNormal;varying float K;
uniform float captureFloor;
const vec2 AU=vec2(${g(CU)},${g(SU)}),AV=vec2(${g(-SU)},${g(CU)});
vec3 local(vec3 p){vec2 d=p.xz-vec2(${g(OX)},${g(OZ)});return vec3(dot(d,AU),p.y,dot(d,AV));}
vec3 turnTo(vec3 n){return vec3(dot(n.xz,AU),n.y,dot(n.xz,AV));}
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);}
`

// 一周の映像。上が青緑、下が紫の水、差し込む光、漂うクラゲ、手描きの大きなクラゲと題字。
// 暗い場面では根のような枝と白いクラゲに替わる。会期写真の二つの場面を元にし、祭りの実写場面は含まない。
const sea=`
uniform sampler2D art;
uniform sampler2D roots;
uniform vec4 guest;
const float R=${g(ring.r)},TAU=6.2831853,PI=3.1415927;
float n1(float x){return fract(sin(x*91.345+4.1)*47453.5453);}
float wrapA(float a){return mod(a+PI,TAU)-PI;}
float deepScene(float t){float p=mod(t,96.);return smoothstep(54.,59.,p)*(1.-smoothstep(89.,95.,p));}
vec3 water(float a,float y,float t){
  vec3 c=mix(vec3(.30,.27,.46),vec3(.33,.34,.55),smoothstep(0.,.45,y));
  c=mix(c,vec3(.39,.50,.61),smoothstep(.4,.9,y));
  c=mix(c,vec3(.56,.76,.77),smoothstep(.9,1.,y));
  float s=a+(1.-y)*.05*sin(a*5.+t*.05);
  float r=pow(.5+.5*sin(s*34.+sin(s*11.+t*.11)*1.6+t*.06),7.)*.8+pow(.5+.5*sin(s*83.-t*.07+sin(s*27.)),9.)*.5;
  return c*(.93+.10*sin(s*61.+sin(s*17.)*2.))+vec3(.42,.52,.56)*r*smoothstep(.12,1.,y)*.36;
}
vec3 glowOf(float a,float t){
  float d=deepScene(t);
  vec3 c=mix(vec3(.37,.38,.56),vec3(.34,.44,.52),.5+.5*sin(a*3.+t*.1));
  return mix(c,vec3(.17,.26,.28),d);
}
float bell(vec2 q,float id,float t,float w,out float body){
  float d=length(q*vec2(1.,q.y>0.?1.08:2.6));
  float rim=1.-smoothstep(w*.5,w*1.5,abs(d-.9));
  body=1.-smoothstep(.9,.9+w,d);
  float a=atan(q.x,q.y+.55),n=3.+floor(n1(id)*4.);
  float rib=(1.-smoothstep(.04,.05+w,abs(fract(a*n*.8+.5)-.5)))*body;
  float band=(1.-smoothstep(w*.4,w*1.3,abs(d-.52)))*body;
  float tail=0.;
  for(int i=-2;i<3;i++){
    float f=float(i),x=f*.3+.09*sin(q.y*3.4+t*1.1+f+id);
    tail+=(1.-smoothstep(w*.25,w,abs(q.x-x)))*step(q.y,-.3)*smoothstep(-2.3,-.5,q.y)*step(.36,fract(q.y*4.2-t*.3+f*.37));
  }
  return max(max(rim,rib*.7),max(band*.6,tail*.55));
}
vec3 tintOf(float id){
  float h=n1(id*3.7);
  return h<.42?vec3(.95,.96,1.):h<.55?vec3(1.,.9,.45):h<.68?vec3(1.,.62,.68):h<.8?vec3(.55,.9,1.):h<.9?vec3(1.,.66,.36):vec3(.66,.95,.6);
}
// 端末の画素より細い線は濃さへ置き換え、遠くでもちらつかせない。
vec3 seaAt(float a,float y,float t,float px,bool fine){
  float d=deepScene(t),m=a*R,h=y*${g(ring.top-F0-.05)};
  vec3 c=water(a,y,t);
  if(d>.001){
    // 太い根と枝の絵を三周で一回り。ゆっくり揺らして流す。
    float lod=max(0.,log2(px*float(textureSize(roots,0).x)*3./(TAU*R)));
    vec2 s=vec2(a/TAU*3.+.006*sin(y*6.+t*.21+a*4.)+.004*t/TAU,1.-y+.008*sin(a*19.+t*.17));
    vec3 dark=textureLod(roots,s,lod).rgb;
    dark+=vec3(.75)*step(.9972,rnd(floor(vec2(m,h)*30.)))*(fine?1.:0.);
    c=mix(c,dark,d);
  }
  if(fine){
    float nx=96.,cx=a/TAU*nx;
    float ix=floor(cx),lane=mod(ix,nx),up=h/.49+t*(.012+.03*n1(lane+.5))+n1(lane)*9.;
    vec2 cell=vec2(lane,floor(up)),f=vec2(fract(cx),fract(up))-.5;
    float id=cell.x*1.71+cell.y*37.3;
    if(n1(id)<mix(.66,.60,d)){
      vec2 o=vec2(n1(id+.3)-.5,n1(id+.7)-.5)*.42;
      float size=mix(.052,.108,n1(id+1.9))*mix(1.,1.18,d),w=max(.05,px/size*1.3);
      vec2 q=(f-o)*vec2(TAU*R/nx,.49)/size;
      float r=(n1(id+2.7)-.5)*2.6+.25*sin(t*.4+id);
      q=mat2(cos(r),-sin(r),sin(r),cos(r))*q;q.x*=1.+.08*sin(t*1.8+id);
      float body,line=bell(q,id,t,w,body);
      vec3 ink=mix(tintOf(id),vec3(.94,1.,.98),d*.8);
      c=mix(c,c*.72+ink*.2,body*.55);
      c=mix(c,ink,clamp(line,0.,1.)*mix(1.,.55,smoothstep(.12,.5,w)));
    }
  }
  // 子どもの絵を元にした大きなクラゲ。前に立つと膨らむ。
  for(int i=0;i<11;i++){
    float k=float(i),ba=k*.5712+.10*sin(t*.06+k*2.1),bh=1.22+.4*sin(k*2.4+t*.13);
    float near=guest.z*exp(-pow(wrapA(ba-guest.x)*2.6,2.))*(1.-smoothstep(1.1,3.8,guest.y));
    float size=(.36+.22*n1(k+2.))*(1.+.7*near)*mix(1.,.86,d);
    vec2 q=vec2(wrapA(a-ba)*R,h-bh)/size;
    float r=.32*sin(k*1.7+t*.21);q=mat2(cos(r),-sin(r),sin(r),cos(r))*q;
    if(max(abs(q.x),abs(q.y))<1.){
      float n=d>.5?(mod(k,3.)<.5?5.:6.):mod(k,5.);
      vec2 uv=vec2((mod(n,4.)+q.x*.48+.5)/4.,(floor(n/4.)+.5-q.y*.48)/4.);
      vec4 s=textureLod(art,uv,max(0.,log2(px/size*123.)));
      float dots=fine?step(.93,rnd(floor((q+9.)*21.)))*(1.-smoothstep(.55,1.,length(q))):0.;
      c=mix(c,vec3(.95),dots*.6*(1.-d));
      c=mix(c,s.rgb,s.a*mix(1.,.8,d));
    }
  }
  // 題字は二か所。後半は次の題に替わる。
  float p=mod(t,96.),first=smoothstep(3.,6.,p)*(1.-smoothstep(38.,41.,p)),next=smoothstep(42.,45.,p)*(1.-smoothstep(53.,56.,p));
  for(int i=0;i<2;i++){
    vec2 q=vec2(wrapA(a-(i==0?2.36:5.18))*R/1.75,(h-1.3)/.43);
    if(max(abs(q.x),abs(q.y))<1.){
      float lod=max(0.,log2(px/1.75*512.));
      float s=textureLod(art,vec2(q.x*.5+.5,(first>0.?.625:.875)-q.y*.123),lod).a;
      c=mix(c,vec3(.93,.96,1.),s*max(first,next)*.86);
    }
  }
  return c;
}
`

const listenGLSL=`
vec3 listenLight(vec3 q,vec3 n){
  // 会期の体験では最後に真っ暗になる。歩けるよう、最も暗い時も二割を残す。
  float p=mod(time+22.,74.),dim=1.-.8*smoothstep(38.,54.,p)*(1.-smoothstep(66.,73.,p));
  vec3 sum=vec3(.040,.032,.070)*(1.+.5*n.y)+vec3(.165,.128,.215)*max(0.,n.y)*exp(-max(0.,q.y-.1)*1.6);
  vec4 f;vec3 to,l;float c,s;
${floods.map(([u,v,du,dv,w])=>{
    const m=Math.hypot(du,1,dv)
    return `  to=${v3(u,3.18,v)}-q;l=normalize(to);c=dot(-l,${v3(du/m,-1/m,dv/m)});s=smoothstep(.835,.885,c)*(.62+.38*smoothstep(.88,.98,c))+.085*smoothstep(.30,.86,c);
  sum+=vec3(.90,.715,1.05)*s*(max(0.,dot(n,l))*.92+.05)*${g(15*w)}/(2.1+dot(to,to));`}).join('\n')}
  return sum*dim;
}`

const common={side:T.DoubleSide,vertexColors:true,vertexShader:vertex}
export function denMaterial(light,art,roots,guest){
  return new T.ShaderMaterial({...common,uniforms:{...light.uniforms,art:{value:art},roots:{value:roots},guest},
    fragmentShader:head+air+sea+listenGLSL+`
vec3 ringLight(vec3 q,vec3 n){
  // 近い側と向かい側の映像、床の照り返し、天井の弱い白色灯。
  vec2 c=q.xz-${`vec2(${g(ring.u)},${g(ring.v)})`};float r=length(c);vec2 o=c/max(r,.001);
  float a=atan(c.y,c.x),dn=max(.3,R-r),df=R+r;
  vec3 near=glowOf(a,time),opposite=glowOf(a+PI,time);
  float f=(.35+.65*max(0.,dot(n,normalize(vec3(o.x*dn,1.35-q.y,o.y*dn)))))/(1.+dn*.55);
  float b=(.35+.65*max(0.,dot(n,normalize(vec3(-o.x*df,1.35-q.y,-o.y*df)))))/(1.+df*.3);
  float house=1.-.22*deepScene(time);
  return near*f*1.05+opposite*b*.95+vec3(.46,.44,.42)*house*(.42+.3*abs(n.y));
}
vec3 wayLight(vec3 q,vec3 n){
  float day=mix(1.,.12,max(night,after))*mix(1.,.55,dusk),open=exp(-max(0.,q.z+16.4)*.62);
  vec3 L=vec3(.05,.053,.068)+vec3(.86,.92,1.)*day*open*(.24+.76*max(0.,dot(n,normalize(vec3(0.,.35,-1.)))));
  for(int i=0;i<3;i++){
    vec3 to=(i==0?vec3(2.5,2.68,-15.):i==1?vec3(2.5,2.68,-12.4):vec3(1.8,2.68,-9.2))-q;
    vec3 l=normalize(to);L+=vec3(1.,.9,.76)*max(0.,dot(n,l))*smoothstep(.62,.92,l.y)*1.5/(1.+dot(to,to));
  }
  return L+glowOf(-1.5,time)*exp(-max(0.,-6.7-q.z)*.8)*(.3+.5*max(0.,n.z));
}
vec3 shopLight(vec3 q,vec3 n){
  float day=mix(1.,.1,max(night,after))*mix(1.,.55,dusk),open=exp(-max(0.,q.z+16.4)*.9);
  vec3 L=vec3(.33,.34,.37)*(.8+.2*n.y)+vec3(.85,.9,1.)*day*open*(.2+.6*max(0.,dot(n,normalize(vec3(0.,.4,-1.)))));
  for(int i=0;i<3;i++){
    vec3 to=vec3(1.1,2.66,-15.6+.6*float(i))-q,l=normalize(to);
    L+=vec3(1.,.93,.8)*max(0.,dot(n,l))*smoothstep(.45,.9,dot(-l,normalize(vec3(.16,-1.,.12))))*1.7/(.6+dot(to,to));
  }
  return L;
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 N=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(N,eye)<0.)N=-N;
  vec3 q=local(P),n=normalize(turnTo(N)),e=turnTo(eye);
  int code=int(K+.5),zone=code/20,s=code-zone*20;
  vec3 base=col;float gloss=0.,power=30.;
  float far=length(cameraPosition-P),detail=1.-smoothstep(3.,11.,far);
  if(s==1){
    // 皮。浅いしわと、使い込んだ艶。
    float w=soft(U*vec2(3.,5.))+.4*soft(U*vec2(19.,37.));
    n=normalize(n+vec3(soft(U*vec2(4.,7.)+3.)-.5,0.,soft(U*vec2(4.,7.)+9.)-.5)*.13*detail);
    base*=.88+.17*w;gloss=.34;power=14.;
  }else if(s==2){
    float worn=soft(q.xz*1.7)*.5+soft(q.xz*6.1)*.3+soft(q.xz*23.)*.2;
    base*=.86+.24*worn;
    if(zone==0){
      vec2 j=abs(fract(q.xz/1.82+vec2(.31,.17))-.5)*1.82,w=fwidth(q.xz)+.0022;
      vec2 line=1.-smoothstep(vec2(.0022),vec2(.0022)+w,.91-j);
      base=mix(base,vec3(.62,.62,.74),max(line.x,line.y)*.16*min(1.,.012/max(w.x,w.y)));
      // 塗り床のむらと、靴の擦れ跡。
      base*=.90+.22*smoothstep(.35,.75,soft(q.xz*vec2(.9,.55)+4.))+.05*smoothstep(.75,.95,soft(q.xz*vec2(2.1,17.)));
      gloss=.30;power=16.;
    }else if(zone==2||zone==4)gloss=.1;
  }else if(s==4){
    float grain=sin(U.y*170.+3.*sin(U.x*5.+U.y*31.))*.5+.5;
    base*=.90+.14*mix(.5,grain,detail);
  }else if(s==5){gloss=.55;power=42.;}
  else if(s==6){gloss=.2;power=12.;}
  else if(s==8){gloss=.5;power=60.;}
  else if(s==9){gloss=.7;power=70.;}
  vec3 L=zone==0?listenLight(q,n):zone==1?ringLight(q,n):zone==2?wayLight(q,n):zone==3?vec3(.80,.77,.72)*(.66+.34*max(0.,n.y))+.10:shopLight(q,n);
  vec3 c=base*L;
  // 光源と映像の映り込み。
  vec3 ref=reflect(-e,n);
  if(zone==0)c+=gloss*vec3(.80,.75,1.)*pow(max(0.,ref.y),power)*L*.9;
  else if(zone==3)c+=gloss*vec3(.55,.53,.5)*pow(.5+.5*ref.y,3.)*.35;
  else c+=gloss*L*pow(max(0.,ref.y*.5+.5),power*.3)*.5;
  if(zone==1&&(s==2||s==8)&&n.y>.9){
    vec2 o=q.xz-${`vec2(${g(ring.u)},${g(ring.v)})`};
    float A=dot(ref.xz,ref.xz)+1e-5,B=dot(o,ref.xz),C=dot(o,o)-R*R;
    float run=(-B+sqrt(max(0.,B*B-A*C)))/A,h=q.y+run*ref.y;
    vec2 hit=o+ref.xz*run;float a=atan(hit.y,hit.x);
    float y=(h-${g(F0+.05)})/${g(ring.top-F0-.05)},blur=.10+.05*run;
    float seen=smoothstep(-blur,blur,y)*(1.-smoothstep(1.-blur*.5,1.+blur*.5,y));
    float fres=.07+.62*pow(1.-max(0.,dot(n,e)),3.4);
    vec3 m=mix(water(a,clamp(y,0.,1.),time),vec3(.13,.20,.22),deepScene(time));
    c+=m*seen*fres*(.82+.36*soft(q.xz*vec2(3.1,2.7)))*(s==8?.5:1.);
    float rim=length(q.xz-${`vec2(${g(stage.u)},${g(stage.v)})`})-${g(stage.r)};
    if(s==2&&rim>-.05)c+=vec3(1.,.90,.74)*(.62*exp(-rim*13.)+.10*exp(-rim*2.6));
  }
  if(s==3){
    c=base*(zone==0?mix(.35,1.05,clamp(L.r*3.+.3,0.,1.)):zone==1?.72:1.04);
  }else if(s==7)c=base*1.12;
  else if(zone==1&&s==9){
    float a=atan(P.z,P.x);c=base*(.55+.6*pow(.5+.5*sin(q.y*70.+time*3.),2.))+vec3(.02,.05,.06);
  }
  else if(zone==1&&s==10){
    // 立体映像器。青い光の中に、白い点で描いた三体のクラゲが漂う。どの向きからも正面に像が見える。
    vec2 axis=P.xz-normalize(N.xz+vec2(1e-5))*.125,front=normalize(cameraPosition.xz-axis+vec2(1e-5));
    vec2 w=vec2(dot(P.xz-axis,vec2(front.y,-front.x))/.125,(q.y-${g(F0+stage.h+1.17)})/.1425-1.);
    float px=max(length(fwidth(w)),.004),ink=0.,sum=0.;
    for(int i=0;i<3;i++){
      float k=float(i),a=(i==0?1.75:i==1?.72:-1.72)+.12*sin(time*.5+k*2.);
      vec2 o=i==0?vec2(-.34,.40):i==1?vec2(-.28,-.36):vec2(.52,-.12);
      vec2 m=(w-o-.05*vec2(sin(time*.31+k*2.1),cos(time*.27+k)))/(i==0?.36:.27);
      m=mat2(cos(a),-sin(a),sin(a),cos(a))*m;m.y*=.72;
      float body,l=bell(m,k+3.,time,max(.09,px*4.),body);
      vec2 cell=m*vec2(13.,11.);float spot=1.-smoothstep(.20,.42,length(fract(cell)-.5)),blurry=smoothstep(.25,.9,length(fwidth(cell)));
      ink=max(ink,max(l,body*.62)*mix(spot,.30,blurry));sum+=body*.5+l*.2;
    }
    if(abs(n.y)>.7)ink=0.;
    c=vec3(.012,.034,.125)*(1.1-.35*abs(w.y))+vec3(.03,.11,.34)*min(1.,sum)*.5+vec3(.86,.95,1.)*ink;
  }
  if(zone==2||zone==4)c=haze(c,P);
  gl_FragColor=vec4(c,1.);
}`})
}

export function seaMaterial(light,art,roots,guest){
  const near=[gates.out,gates.in,gates.back].map(a=>`wrapA(a-${a<0?`(${g(a)})`:g(a)})`)
  return new T.ShaderMaterial({...common,uniforms:{...light.uniforms,art:{value:art},roots:{value:roots},guest},
    fragmentShader:head+air+sea+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 q=local(P);vec2 c=q.xz-${`vec2(${g(ring.u)},${g(ring.v)})`};
  float a=atan(c.y,c.x),y=clamp((P.y-${g(F0+.05)})/${g(ring.top-F0-.05)},0.,1.);
  float px=length(vec2(length(fwidth(c)),fwidth(P.y)))*.7;
  float gate=min(min(abs(${near[0]}),abs(${near[1]})),abs(${near[2]}))-${g(gates.half)};
  float veil=1.;
  if(gate<0.){
    // 開口は映像を受ける細い紐の暖簾。近くでは紐の間が透ける。
    float s=a*R/.024,id=floor(s),sway=.16*sin(time*.7+id*.9)*(1.-y),w=fwidth(s);
    float t=abs(fract(s+sway)-.5);
    if(w<.7){if(t>.31)discard;veil=.92-.6*smoothstep(.12,.31,t);}else veil=.62;
  }
  vec3 tone=seaAt(a,y,time,px,true)*veil;
  // 投影の継ぎ目と、上端のわずかな漏れ光。
  tone*=.97+.03*sin(a*11.);
  gl_FragColor=vec4(tone*1.06,1.);
}`})
}

export function deckMaterial(light,tiles){
  return new T.ShaderMaterial({...common,uniforms:{...light.uniforms,tiles:{value:tiles}},
    fragmentShader:head+air+shade+`
uniform sampler2D tiles;
// 絵の一つずつ。輪郭だけの絵、塗った絵、十字の入る絵を、向きと大きさを変えて散らす。
vec4 doodle(vec2 p,float size,float share){
  vec2 c=p/size,i=floor(c),f=fract(c)-.5;float w=max(.035,length(fwidth(c))*.8),h=rnd(i),t=rnd(i+7.3),e=rnd(i+2.9)*6.283;
  vec2 o=f-vec2(rnd(i+1.7)-.5,rnd(i+3.1)-.5)*.40;o=mat2(cos(e),-sin(e),sin(e),cos(e))*o;o.y*=1.+.9*rnd(i+4.4);
  float a=atan(o.y,o.x),r=length(o),edge=.12+.17*rnd(i+5.)+.04*sin(a*(2.+floor(t*5.))+h*20.);
  float fill=1.-smoothstep(edge-w,edge+w*.5,r),line=1.-smoothstep(0.,w,abs(r-edge)-.012),cut=(1.-smoothstep(0.,w,abs(o.x+.05*sin(o.y*20.))-.010))*fill,k=rnd(i+8.8);
  float mark=k<.42?max(line,cut):k<.72?line:fill*.8;
  vec3 ink=t<.2?vec3(.80,.24,.20):t<.36?vec3(.20,.36,.66):t<.5?vec3(.20,.52,.34):t<.62?vec3(.90,.62,.20):t<.74?vec3(.50,.30,.58):t<.86?vec3(.20,.56,.66):t<.93?vec3(.86,.46,.56):vec3(.22,.22,.24);
  return vec4(ink,h<share?mark*(1.-.75*smoothstep(.2,.8,w)):0.);
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 N=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(N,eye)<0.)N=-N;
  vec3 q=local(P);int s=int(K+.5);
  float far=length(cameraPosition-P),detail=1.-smoothstep(3.5,13.,far);
  vec3 base=col;float gloss=0.,power=40.,glow=0.,through=0.;
  if(s==1){
    // タイル。U は素材上のタイル番地。目地は画素より細くなる前に色へ溶かす。
    base=texture2D(tiles,U/vec2(1024.,360.)).rgb;
    vec2 cell=fract(U),w=fwidth(U),m=min(cell,1.-cell);
    float k=max(w.x,w.y),fade=1.-smoothstep(.22,.75,k);
    float joint=(1.-smoothstep(.055,.075+k,min(m.x,m.y)))*fade;
    base*=1.+fade*(.14*rnd(floor(U))-.07);
    base=mix(base,vec3(.80,.785,.745),joint*.86);
    gloss=.30*fade*(1.-joint);power=90.;
  }else if(s==2){gloss=.5;power=9.;}
  else if(s==3){
    float grain=.5+.5*sin(U.y*150.+4.*sin(U.x*6.+U.y*19.));
    base*=.89+.16*mix(.5,grain,detail);
  }else if(s==4){gloss=.75;power=130.;}
  else if(s==5)glow=1.;
  else if(s==6){
    // 組み紐。太い撚りと毛羽。
    float b=.5+.5*sin(U.y*62.+U.x*46.);
    base=mix(base,base.brg*.8+vec3(.10,.09,.07),step(.52,fract(U.y*8.5+U.x*7.))*mix(.25,.6,detail));
    base*=mix(.86,.58+.62*b,detail)*(.9+.22*rnd(floor(U*vec2(90.,120.))));
  }else if(s==7){
    // 再生素材を漉いた薄い板。色むらが透ける。
    float n=soft(U*17.)*.5+soft(U*41.)*.3+soft(U*7.+4.)*.4;
    base=mix(base*.80,min(vec3(1.),base*1.22+.05),n);through=.55;
  }else if(s==8){
    // 白い塗装に散らした子どもの絵。個々の絵柄は判読できないため、色と大きさの散らばりを写す。
    vec4 a=doodle(U+.13,.120,.20),b=doodle(U*mat2(.96,.28,-.28,.96)+3.7,.068,.34);
    base=mix(base,b.rgb,b.a*.8);base=mix(base,a.rgb,a.a*.86);gloss=.5;power=120.;
  }else if(s==9){gloss=.55;power=34.;}
  else if(s==10){
    // 三角の発光面。赤い面と、青白い縁の光がゆっくり移る。
    float f=sin(q.x*5.2+time*.62)+sin(q.y*5.8-time*.47)+sin(q.z*4.9+time*.33);
    float spark=.75+.5*rnd(floor(U*vec2(150.)));
    vec3 lit=vec3(.95,.10,.16)*spark;
    float red=smoothstep(.25,.38,f),line=1.-smoothstep(.0,.16,abs(f-.2));
    base=mix(base*(.8+.3*spark),lit*1.15,red*.9);base=mix(base,vec3(.62,.70,1.)*1.25*spark,line*.85);
    glow=max(red*.55,line*.8);
  }else if(s==11){
    // 色板を挟んだ合板の削り出し。U.x は縁からの距離で、線は縁ほど密に、中ほどで広く並ぶ。
    float r=max(0.,U.x+.007*sin(U.y*3.+1.)+.005*sin(U.y*7.+2.)),k=r*66./(1.+r*4.2),b=fract(k),w=fwidth(k),fine=.5+.5*sin(r*620.);
    float id=mod(floor(k)*2.+floor(U.y/7.),5.);
    vec3 ink=id<1.?vec3(.76,.27,.19):id<2.?vec3(.90,.73,.26):id<3.?vec3(.24,.46,.60):id<4.?vec3(.80,.49,.27):vec3(.64,.42,.25);
    base*=mix(.95,.88+.16*fine,detail);
    base=mix(base,ink,(1.-smoothstep(.12,.16+w,abs(b-.5)))*mix(.20,.82,1.-smoothstep(.3,1.2,w)));gloss=.32;power=70.;
  }else if(s==12){
    // 踏み固めた明るい土。細かな砂粒と、色の濃いむら。
    float n=soft(P.xz*.9)*.34+soft(P.xz*3.7)*.26+soft(P.xz*17.)*.22+soft(P.xz*61.)*.18*detail;base*=.80+.38*n;
  }else if(s==13){
    // 格子の骨に貼った古紙。細い文字の濃淡だけを残す。
    vec2 c=U*vec2(5.5,6.),m=abs(fract(c)-.5);float w=max(fwidth(c.x),fwidth(c.y));
    float rib=smoothstep(.455-w,.49,max(m.x,m.y));
    float letters=step(.42,rnd(floor(U*vec2(120.,58.))))*detail;
    base*=.88+.16*soft(U*3.+2.)-.13*letters;base=mix(base,vec3(.42,.36,.30),rib*.75);through=.18;
  }else if(s==14){gloss=.8;power=120.;through=.35;}
  else if(s==16){
    float grain=.5+.5*sin(U.x*95.+3.*sin(U.y*2.3+U.x*13.)+5.*soft(U*vec2(9.,1.3)));
    base*=.93+.10*mix(.5,grain,detail);gloss=.12;
  }else if(s==17){
    // 塗り残しのある古材の寄せ張り。幅 0.1 m の板を、長さを変えて継ぐ。青と緑の塗りが所々で剥げる。
    float row=floor(U.x/.1),len=.32+.26*rnd(vec2(row,3.)),y=U.y+.5*rnd(vec2(row,7.));vec2 id=vec2(row,floor(y/len));
    vec2 f=vec2(fract(U.x/.1)*.1,fract(y/len)*len),m=min(f,vec2(.1,len)-f);float t=rnd(id+1.3),w=max(fwidth(U.x),fwidth(U.y));
    float grain=.5+.5*sin(U.x*300.+3.*sin(U.y*9.+t*20.)+5.*soft(U*vec2(40.,6.)+id));
    vec3 bare=mix(vec3(.52,.34,.18),vec3(.76,.56,.33),rnd(id+4.)),paint=t<.15?vec3(.24,.45,.24):t<.27?vec3(.20,.40,.47):vec3(.44,.56,.24);
    base=col*mix(bare,paint,step(t,.36)*smoothstep(.34,.44,soft(U*vec2(13.,7.)+id*3.))*.9)*(.88+.18*mix(.5,grain,detail));
    base*=1.-.5*(1.-smoothstep(.0012,.0032+w,min(m.x,m.y)))*min(1.,.006/max(w,.001));gloss=.32;power=60.;
  }else if(s==18){
    // 漉いた長い紙と来場者の書き込み。絡んだ糸とインクの濃淡に留め、文字の形は描かない。
    float a=soft(U*17.)*3.,b=soft(U*23.+5.)*3.,wa=fwidth(a)+.05,wb=fwidth(b)+.05,hue=soft(U*3.1+2.);
    float line=max(1.-smoothstep(.02,.02+wa,abs(fract(a)-.5)),1.-smoothstep(.02,.02+wb,abs(fract(b)-.5)))*min(1.,.16/max(wa,wb));
    base*=.90+.14*soft(U*31.);
    base=mix(base,hue<.42?vec3(.30,.52,.72):hue<.6?vec3(.42,.66,.52):vec3(.93,.93,.91),line*.7);
    vec2 g=vec2(U.x*13.,(U.y+.02)/.052);float row=floor(g.y),trace=smoothstep(.34,.52,soft(vec2(g.x,row*7.)))*(1.-smoothstep(.16,.42,abs(fract(g.y)-.5)))*(.45+.55*soft(U*vec2(58.,40.)));
    base=mix(base,rnd(vec2(row,2.))<.55?vec3(.20,.21,.27):vec3(.62,.26,.32),trace*.42*detail);through=.25;
  }
  // 北面の外側は空、丘の上は白い膜屋根の下。
  float roof=smoothstep(-16.6,-13.4,q.z)*step(3.3,q.y),deepIn=smoothstep(-16.45,-15.3,q.z)*step(q.y,3.1);
  float direct=lightAt(P,N)*max(0.,dot(N,sun)),sky=smoothstep(-.7,1.,N.y);
  vec3 amb=mix(vec3(.94,.97,1.)*(.56+.24*sky),vec3(.600,.566,.508)+vec3(.335,.322,.288)*sky,roof);
  amb*=1.-.86*deepIn;
  vec3 day=base*(amb+mix(vec3(.477,.422,.355),vec3(.36,.32,.25),roof)*direct+through*vec3(.30,.29,.27));
  float hi=pow(max(0.,dot(N,normalize(eye+sun))),power);
  day+=vec3(1.,.95,.86)*hi*gloss*direct*.7;
  vec3 up=normalize(vec3(.32,.86,-.42));
  if(s==2){
    // 光沢のある青い布。ひだの面ごとに白い膜屋根を縦に映す。
    float face=abs(dot(N,eye)),sheen=pow(max(0.,dot(N,normalize(eye+vec3(.55,.5,-.6)))),6.)+.5*pow(max(0.,dot(N,normalize(eye+vec3(-.7,.35,.4)))),11.);
    sheen=.62*sheen+.55*pow(face,5.)*(.35+.9*soft(U*vec2(2.1,.6)+4.));
    day*=.62+.50*soft(U*vec2(1.3,.35)+N.xz*2.);
    day+=vec3(.165,.235,.285)*sheen*(1.-.7*deepIn);
  }else day+=vec3(.86,.87,.86)*gloss*(.03+.38*pow(1.-max(0.,dot(N,eye)),4.)+.18*pow(max(0.,dot(N,normalize(eye+up))),power))*(1.-.8*deepIn);
  vec3 dim=base*mix(vec3(.115,.135,.182)*(.65+sky*.65),vec3(.13,.145,.20)+vec3(.82,.42,.30)*(.24+.30*smoothstep(4.,6.6,P.y)+.12*max(0.,-N.y)),roof);
  dim+=base*through*vec3(.32,.20,.11)+vec3(.45,.40,.34)*gloss*.10*pow(max(0.,dot(N,normalize(eye+up))),power);
  // 北面の口からこぼれる灯。
  if(q.z<-15.4&&q.y<3.3)dim+=base*vec3(.34,.31,.27)*exp(-pow((q.x-.5)*.55,2.))*exp(-abs(q.y-1.1)*.5)*.55;
  float dark=max(night,after);
  if(s==15){
    // 大屋根の膜の内側。日を透かして乳白色に光り、夜は木組みの灯を受ける。
    float n=.93+.07*soft(P.xz*.31)+.03*soft(P.xz*vec2(1.1,.2));
    day=base*n*(.94+.08*max(0.,dot(vec3(-N.x,-N.y,-N.z),sun)));
    // 夜は写真の一場面を写す。高い所は北寄りが黄、南寄りが桃、裾は青、木の上は白桃。切り替わりの周期は確認できない。
    float high=smoothstep(6.6,9.6,P.y),core=exp(-dot(q.xz,q.xz)/15.),patchy=.72+.5*soft(P.xz*.23+3.);
    vec3 warm=mix(vec3(.62,.45,.10),vec3(.64,.17,.44),smoothstep(-4.5,4.5,q.z+1.6*sin(q.x*.5)));
    dim=base*n*(mix(vec3(.075,.17,.36),warm,high)*patchy+vec3(.46,.33,.36)*core);
  }else if(s==5){day=base*1.04;dim=base*vec3(1.05,.99,.90);}
  else if(s==13){
    // 海月の傘は内側から一色に灯る。赤は館の設計者の夜景と、8月11日の夜の写真に写る色。
    vec2 c=U*vec2(5.5,6.),m=abs(fract(c)-.5);float rib=smoothstep(.45,.49,max(m.x,m.y));
    float swirl=1.-smoothstep(.03,.12+fwidth(U.x)*4.,abs(soft(U*vec2(1.7,2.3)+1.)-.5));
    dim+=vec3(.86,.055,.05)*(.62+.38*soft(U*2.3))*(1.-.6*rib)*(.45+.55*max(0.,dot(N,eye)))+vec3(.30,.10,.08)*swirl*.6*(1.-rib);
  }else if(s==10){day=mix(day,base,glow);dim=mix(dim,base,min(1.,glow*1.25));}
  gl_FragColor=vec4(haze(mix(day,dim,dark),P),1.);
}`})
}

// 版面。K 0 は丘の上の紙と板、1 は光る面、2 は丘の中の壁に映した文字、3 は売店内。
export function printMaterial(light,sheet){
  return new T.ShaderMaterial({...common,transparent:false,uniforms:{...light.uniforms,sheet:{value:sheet}},
    fragmentShader:head+air+shade+`
uniform sampler2D sheet;
void main(){
  if(P.y<captureFloor)discard;
  vec4 t=texture2D(sheet,U);
  if(t.a<.5)discard;
  vec3 N=normalize(toolNormal),eye=normalize(cameraPosition-P);if(dot(N,eye)<0.)N=-N;
  int s=int(K+.5);vec3 base=t.rgb*col,q=local(P),c;
  float dark=max(night,after);
  if(s==0){
    float direct=lightAt(P,N)*max(0.,dot(N,sun)),sky=smoothstep(-.7,1.,N.y);
    float roof=step(3.3,q.y);
    vec3 day=base*(mix(vec3(.94,.97,1.)*.70,vec3(.70,.69,.665)+vec3(.2)*sky,roof)+vec3(.36,.33,.27)*direct);
    c=mix(day,base*vec3(.40,.31,.24),dark);
  }else if(s==1)c=base*mix(1.02,.98,dark);
  else if(s==2)c=base*.86;
  else c=base*vec3(.58,.58,.60);
  gl_FragColor=vec4(s==2?c:haze(c,P),1.);
}`})
}

export function glassMaterial(light){
  const m=new T.ShaderMaterial({...common,transparent:true,depthWrite:false,uniforms:{...light.uniforms},
    fragmentShader:head+air+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 N=normalize(toolNormal),eye=normalize(cameraPosition-P);
  float f=pow(1.-abs(dot(N,eye)),3.);
  float dusky=P.y>3.6?mix(1.,.34,max(night,after)):1.;
  gl_FragColor=vec4(col*mix(.75,1.,f)*dusky,.055+.42*f);
}`})
  m.forceSinglePass=true
  return m
}
export {F1}
