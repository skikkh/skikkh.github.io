// P19。館内の全部材を一つの材質で描く。会場の画面出力はガンマ変換をしないため、色は表示値で置く。
// 各室の明かりは、氷・水面・窓・外光の位置から面ごとに求める。
import * as T from './lib/three.module.min.js'
import {air,wrap} from './light.js'
import {bergs,creases} from './hall-p19-ice.js'
import {prints} from './hall-p19-print.js'
const head=`
varying vec3 P,N,H;
varying vec4 I;`
export const vertex=head+`
attribute vec3 tone;
attribute vec4 info;
void main(){
  P=(modelMatrix*vec4(position,1.)).xyz;N=normal;H=tone;I=info;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
// 水面を下から見た光の網。水面の膜、壁、床へ同じ位相で映す。
export const ripple=`
float net(vec2 p,float t){
  // 波面を四回ずらして光の集まる筋を求める。約5mごとに同じ模様へ戻る。
  vec2 a=mod(p,6.28319)-250.,i=a;float c=1.;
  for(int n=0;n<4;n++){
    float k=t*(1.-3.5/float(n+1));
    i=a+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));
    c+=1./length(vec2(a.x/(sin(i.x+k)*200.),a.y/(cos(i.y+k)*200.)));
  }
  c=1.17-pow(c*.25,1.4);
  return min(1.4,pow(abs(c),7.));
}`
// 撮影室の床で、什器の足元に落ちる柔らかい影 [s, v, 半幅s, 半幅v]
const rests=[[262,55.98,.66,.48],[263.35,55.9,.75,.36],[266.2,60.9,.36,.76],[260.05,55.95,.42,.36],[260.05,58.75,.42,.36],[262.4,62.05,.36,.42],[265,62.05,.36,.42],[266.45,58.3,.42,.36],[264.25,57,.16,.16]]
export function surface(light,mobile){
 const crease=creases(mobile?128:256),print=prints(mobile)
 const blank=print?null:new T.DataTexture(new Uint8Array([150,150,150,255]),1,1,T.RGBAFormat);if(blank)blank.needsUpdate=true
 const list=bergs.map(b=>new T.Vector4(b.s,b.v,(b.foot[0]+b.foot[1])*.5,b.h))
 const material=new T.ShaderMaterial({
  uniforms:{...light.uniforms,crease:wrap(crease),print:wrap(print||blank),berg:wrap(list),rest:wrap(rests.map(a=>new T.Vector4(...a)))},
  vertexShader:vertex,side:T.DoubleSide,
  fragmentShader:head+air+ripple+`
uniform float captureFloor;
uniform sampler2D crease,print;
uniform vec4 berg[${bergs.length}],rest[${rests.length}];
const vec2 along=vec2(.757595,.652725),across=vec2(.652725,-.757595);
vec2 seat(vec2 p){return vec2(dot(p,along),dot(p,across));}
vec3 tealIce(float y,float h){
  // 接地部は青緑、膝より上で淡い青、上部は白。
  vec3 c=mix(vec3(.12,.60,.50),vec3(.58,.87,.92),smoothstep(.03,.36,y));
  return mix(c,vec3(.93,.935,.955),smoothstep(.26,.52+.46*min(1.,h*.5),y));
}
// 氷の内部照明が床と壁へこぼれる量
vec3 spillIce(vec3 p,vec2 q,vec3 n){
  vec3 sum=vec3(0.);vec2 m=vec2(dot(n.xz,along),dot(n.xz,across));
  for(int i=0;i<${bergs.length};i++){
    vec2 d=berg[i].xy-q;float r=length(d)+.001,e=max(0.,r-berg[i].z);
    float f=.30+.70*max(0.,dot(m,d/r)+.25*max(0.,-n.y));
    float up=1.-smoothstep(berg[i].w*.7,berg[i].w+3.5,p.y);
    sum+=mix(vec3(.10,.60,.50),vec3(.66,.70,.80),smoothstep(.1,1.5,p.y))*f*(.25+.75*up)*berg[i].w/(1.8+e*e*1.35);
  }
  return sum;
}
// 黒い床の映り込み。氷を接地円柱とみなして反射方向をたどる。
vec3 mirror(vec2 q,vec3 r){
  vec2 d=vec2(dot(r.xz,along),dot(r.xz,across));float l=max(.02,length(d));d/=l;float rise=r.y/l;vec3 c=vec3(0.);float cover=0.;
  for(int i=0;i<${bergs.length};i++){
    vec2 o=berg[i].xy-q;float t=dot(o,d);if(t<.05)continue;
    float miss=length(o-d*t),hit=max(.02,t-berg[i].z*.82),y=hit*rise,blur=.10+.10*hit;
    float a=(1.-smoothstep(berg[i].z-blur,berg[i].z+blur,miss))*(1.-smoothstep(berg[i].w*.72-blur,berg[i].w+blur,y))*(1.-cover);
    c+=tealIce(y+.07,berg[i].w)*a*1.05/(1.+hit*.20);cover+=a*.9;
  }
  return c;
}
void main(){
  if(P.y<captureFloor)discard;
  int kind=int(I.x+.5),zone=int(I.y+.5);
  vec3 e=normalize(cameraPosition-P),n=normalize(N);if(dot(n,e)<0.)n=-n;
  vec2 q=seat(P.xz);vec3 base=H,c;float lit=max(night,smoothstep(.15,.8,after));
  if(kind==1){
    // 皺は三方向から投影し、柱でも伸びない。
    vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;
    vec3 a=texture2D(crease,P.zy*.31).xyz,b=texture2D(crease,P.xz*.31).xyz,d=texture2D(crease,P.xy*.31).xyz;
    vec3 a2=texture2D(crease,P.zy*1.07).xyz,d2=texture2D(crease,P.xy*1.07).xyz;
    vec3 bump=(vec3(0.,a.y-.5,a.x-.5)*w.x+vec3(b.x-.5,0.,b.y-.5)*w.y+vec3(d.x-.5,d.y-.5,0.)*w.z)*1.5+(vec3(0.,a2.y-.5,a2.x-.5)*w.x+vec3(d2.x-.5,d2.y-.5,0.)*w.z)*.6;
    vec3 m=normalize(n+bump);float fold=a.z*w.x+b.z*w.y+d.z*w.z;
    c=tealIce(P.y,I.w);
    // 布の厚みで内側の光が薄れる谷と、上から当たる弱い光。
    float wide=texture2D(crease,P.xy*.083+P.zz*.061).z,shade=.76+.25*dot(m,normalize(vec3(.42,.62,-.30)))+.10*dot(m,e);
    c*=shade*(1.-.20*smoothstep(.52,.84,fold))*(1.-.15*smoothstep(.55,.80,texture2D(crease,P.zy*1.07).z*w.x+texture2D(crease,P.xy*1.07).z*w.z));
    c*=mix(vec3(1.05),vec3(.78,.80,.93),(.46+.54*I.z)*smoothstep(.40,.72,wide+.22*fold-.08)*smoothstep(.1,.7,P.y));
    // 割れ面ごとに白と薄紫が分かれる。
    c*=mix(vec3(1.),vec3(.76,.79,.95),.72*(1.-smoothstep(-.50,.30,dot(n,normalize(vec3(.42,.35,-.62)))))*smoothstep(.35,1.1,P.y));
    c*=1.-.35*(1.-smoothstep(.0,.05,P.y-.035));
  }else if(kind==4){
    // 発光面。z成分が3を超える面は掲示の絵を光らせる。
    c=I.z>3.?texture2D(print,vec2(I.z-4.,I.w)).rgb*(zone==0?.95:1.1):base*I.z;
  }else if(kind==6){
    // 実写の膜は地が暗い青緑、筋が灰みの淡緑。端へ向かって沈む。
    vec2 p=q*vec2(1.15,1.7);float s=net(p,time*.5),dim=.5+.5*sin(q.x*.9+1.7*sin(q.y*1.1+time*.05)+time*.03),far=(1.-smoothstep(2.2,8.6,length((q-vec2(242.,49.5))*vec2(1.,1.7))));
    c=(vec3(.075,.13,.10)+vec3(.66,.82,.69)*s+vec3(.10,.155,.12)*dim)*(.30+.78*far);
    // 氷の下面のような暗い抜け
    vec2 h=(q-vec2(241.2+.5*sin(time*.04),49.8))/vec2(1.55,.62);h+=.16*vec2(sin(h.y*7.+1.),sin(h.x*9.));float k=smoothstep(.85,1.12,length(h));
    h=(q-vec2(245.4,51.2+.3*sin(time*.05)))/vec2(1.1,.42);h+=.18*vec2(sin(h.y*8.),sin(h.x*7.+2.));k*=smoothstep(.85,1.15,length(h));
    c*=mix(.07,1.,k);
  }else if(kind==7){
    // 窓の下の地球。雪の尾根が細かく走る昼の面と、緑のオーロラの夜の面を写真で確認。切替の間隔は推定。
    vec2 p=(q-vec2(255.7,61.9))*.62+vec2(time*.006,time*.003);
    float a=texture2D(crease,p*.36).z,b=texture2D(crease,p*1.5+.3).z,d=texture2D(crease,p*4.1+.7).z;
    float ridge=smoothstep(.36,.72,a*.36+b*.30+d*.34);
    vec3 day=mix(vec3(.10,.19,.45),vec3(.84,.90,.98),ridge);
    float wave=.5+.5*sin(p.x*4.+2.6*sin(p.y*3.+a*2.)+time*.05);
    vec3 dark=vec3(.012,.075,.17)+vec3(.09,.78,.40)*pow(max(0.,wave),3.)*(.35+.65*b)+vec3(.03,.22,.42)*(1.-wave)+vec3(.8,.72,.5)*step(1.12,d)*.5;
    float turn=smoothstep(.42,.58,.5+.5*sin(time*.07));
    c=mix(day*1.02,dark*1.12,turn);
  }else{
    if(kind==5)base=texture2D(print,I.zw).rgb*H;
    if(kind==3){float x=fract(I.z/.19),edge=max(.02,fwidth(I.z/.19));float r=smoothstep(.1,.1+edge,x)-smoothstep(.55,.55+edge,x);base*=mix(mix(.55,1.25,r),.9,smoothstep(.3,.9,edge));}
    if(kind==9){float g=texture2D(crease,P.xz*2.1).z,f=texture2D(crease,P.xz*.23).z;base*=.90+.13*g-.05*f;}
    vec3 L,drip=vec3(0.);
    if(zone==0){
      // 屋根下。広場の開口に近い床ほど明るく、奥は柔らかく暗い。
      float open=smoothstep(249.,274.,q.x),sky=.5+.5*n.y;
      vec3 day=mix(vec3(.76,.75,.72),vec3(1.,1.01,1.03),open)*(.72+.20*sky+.14*max(0.,dot(n.xz,along)));
      // 屋根の膜は昼の光を通す。
      if(P.y>5.&&n.y<-.2)day*=1.42;
      day=mix(day,day*vec3(1.03,.86,.76),dusk*.7);
      vec3 lamp=vec3(.95,.87,.75)*(.40+.32*(1.-smoothstep(1.,7.,P.y)))*(.72+.28*max(0.,n.y+.3))*mix(1.,.72,open);
      L=mix(day,lamp,lit);
    }else if(zone==1){
      L=vec3(1.,.88,.72)*(.50+.40*max(0.,n.y)+.20*abs(n.x))*(1.1-.10*P.y)+vec3(.55,.58,.60)*mix(1.,.35,lit)*exp(-1.1*max(0.,248.2-q.x))*.55;
    }else if(zone==2){
      L=vec3(.34,.50,.44)+vec3(.62,1.02,.84)*.62*(1.-smoothstep(1.2,4.4,P.y))*(.4+.6*max(0.,n.y));
      vec2 p=abs(n.y)>.5?q*vec2(1.1,1.6):vec2((abs(dot(n.xz,along))>.6?q.y:q.x)*1.9+P.y*.22,P.y*.30);
      drip=vec3(.27,.37,.30)*net(p,time*.5)*(abs(n.y)>.5?.55:(1.-smoothstep(1.6,3.9,P.y)))*(.35+.65*(1.-smoothstep(2.,7.,length((q-vec2(241.5,49.5))*vec2(1.,1.3)))));
      L+=vec3(.34,.27,.80)*exp(-1.5*length(q-vec2(235.7,53.1)))*1.4+vec3(.8,.66,.5)*exp(-1.6*max(0.,q.y-45.8))*(1.-smoothstep(0.,3.1,abs(q.x-235.95)))*.7;
    }else if(zone==3){
      L=vec3(.32,.32,.335)+vec3(.9,.82,2.)*exp(-1.5*length(q-vec2(235.6,54.5)))*step(q.y,55.36)+spillIce(P,q,n)*(kind==3?.55:kind==0?.34:1.05);
    }else if(zone==4){
      vec2 d=q-vec2(255.7,61.9);float r=length(d);
      float under=exp(-2.6*max(0.,r-1.86))*step(1.5,r)*(1.-smoothstep(.2,.75,P.y));
      L=vec3(.34,.345,.37)+vec3(1.,.80,.56)*under*3.6+vec3(.42,.58,.92)*exp(-.42*r)*(.4+.6*max(0.,dot(n,normalize(vec3(-d.x,.0001,-d.y)))))*.9;
      if(kind==5)L=mix(vec3(1.05,.92,.68),vec3(.62,.63,.62),smoothstep(.5,.72,P.y));
      L+=vec3(.95,.93,.88)*exp(-1.7*max(0.,258.8-q.x))*(1.-smoothstep(.4,1.8,abs(q.y-60.3)))*.5;
    }else{
      // 撮影室。上のスポットと、出口から差す舞台前の外光。
      L=vec3(.93,.93,.925)*(.70+.18*max(0.,n.y)+.12*(1.-smoothstep(1.6,4.2,P.y)));
      for(int i=0;i<4;i++){vec2 o=i==0?vec2(260.6,60.8):i==1?vec2(262.4,58.2):i==2?vec2(264.4,60.8):vec2(266.,58.2);float r=length(q-o);L+=vec3(.98,.95,.90)*.17*exp(-r*r*.30)*(.4+.6*max(0.,n.y));}
      if(n.y>.5&&P.y<.06){float dark=1.;for(int i=0;i<${rests.length};i++){vec2 o=max(vec2(0.),abs(q-rest[i].xy)-rest[i].zw);dark*=1.-.46*exp(-dot(o,o)*22.);}L*=dark;}
      L+=mix(vec3(.9,.94,1.),vec3(.55,.42,.30),lit)*mix(.9,.35,lit)*exp(-1.3*length((q-vec2(265.2,54.9))*vec2(.9,.62)));
    }
    c=base*L+drip;
    if(kind==2){
      vec3 r=reflect(-e,n);float f=pow(max(0.,1.-max(0.,dot(n,e))),4.);
      if(zone==3&&n.y>.5){float g=texture2D(crease,P.xz*.7).z-.55;r=normalize(r+vec3(g*.03,0.,g*.03));c+=mirror(q,r)*(.24+.66*f);}
      if(zone==5)c+=vec3(.5,.51,.52)*f*.30;
      if(zone==4&&n.y>.5){float r0=length(q-vec2(255.7,61.9));c+=vec3(1.,.80,.56)*.10*exp(-2.2*abs(r0-2.05));}
      if(zone==2)c+=vec3(.10,.30,.25)*net((q+r.zx*1.6)*1.35,time*.55)*f*.7;
    }
    if(kind==8){vec3 h=normalize(e+vec3(.2,.9,.25));c+=L*.13*pow(max(0.,dot(n,h)),18.)+L*.035*pow(max(0.,1.-max(0.,dot(n,e))),3.);}
  }
  gl_FragColor=vec4(haze(c,P),1.);
}`})
 material.name='P19 内装'
 return {material,dispose(){crease.dispose();print?.dispose();blank?.dispose()}}
}
