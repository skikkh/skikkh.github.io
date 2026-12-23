import * as T from './lib/three.module.min.js'
import {builder} from './hall-x04-parts.js'
import {ORIGIN,TURN,LEVEL,ROOM,LAMP,DOOR,SLAB,STAGE,POST,SLIM} from './hall-x04-plan.js'

// 展示室の光を、箱の中の反射として画素ごとに解く。
// 床：LEDの上のハーフミラー。天井：LED。西と南：鏡。北と東：高さ6.03mまで合わせガラス、その上は鏡。
// 反射した光線は室内の面と、ガラス越しの回廊の近似だけを見る。隣室や屋外は計算に現れない。
const f=x=>{const s=String(+x.toFixed(6));return s.includes('.')||s.includes('e')?s:s+'.'}
export const SURFACE={floor:0,ceil:1,mirror:2,glass:3,slab:4,skirt:5,cube:6}
export const CUBE=.75

// 館内座標への変換と、反射用の外景を写すときに館内を消す処理。すべての材質で共用。
export const PLACE=`
uniform float captureFloor;
vec3 hall(vec3 p){
  vec2 a=vec2(p.x-(${f(ORIGIN[0])}),p.z-(${f(ORIGIN[1])}));
  return vec3(-${f(TURN[0])}*a.x+${f(TURN[1])}*a.y,p.y-${f(LEVEL)},-${f(TURN[1])}*a.x-${f(TURN[0])}*a.y);
}
`
export const NOISE=`
float hash(vec2 p){
  vec3 q=fract(vec3(p.x,p.y,p.x)*.1031);
  q+=dot(q,vec3(q.y,q.z,q.x)+33.33);
  return fract((q.x+q.y)*q.z);
}
`
// 鏡とガラスの一枚ごとの、わずかな傾きとたわみ。目地で像が食い違う。
const BEND=NOISE+`
vec2 warp(float a,float y,float id){
  float c=(a+${f(ROOM.half)})/${f(ROOM.cell)},i=floor(c),k=y>${f(ROOM.glass)}?7.:0.;
  float j=hash(vec2(i+id*13.,k+1.)),l=hash(vec2(i+id*13.,k+5.));
  return vec2((j-.5)*.0052+(c-i-.5)*(.0058+.004*l),(l-.5)*.0040+(fract(y/3.015)-.5)*.0024*(j-.2));
}
`
export const VERTEX=PLACE+`
attribute vec4 spec;
varying vec3 P;
varying vec3 L;
varying vec3 N;
varying vec3 tone;
varying vec4 kind;
varying vec2 U;
uniform mat4 place;
#ifdef LINKS
uniform mat4 links[LINKS];
#endif
#ifdef ECHO
uniform vec4 pane;
varying vec3 I;
`+BEND+`
#endif
void main(){
  mat4 own=place;
  #ifdef LINKS
  own=place*links[int(spec.w+.5)];
  #endif
  vec4 at=own*vec4(position,1.);
  L=at.xyz;
  N=mat3(own)*normal;
  tone=color;kind=spec;U=uv;
  vec4 world=modelMatrix*at;
  P=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
  #ifdef ECHO
  // 鏡に映る腕。鏡像の位置へ投影し、奥行きだけを鏡の面へ置く。前後の順は面の手前のごく薄い層で保つ。
  vec3 eye=hall(cameraPosition);
  float e=dot(pane.xyz,eye)-pane.w,s=dot(pane.xyz,L)-pane.w,t=e/max(e+s,.0001);
  vec3 image=L-2.*s*pane.xyz,on=mix(eye,image,t)-vec3(${f(ROOM.u)},0.,${f(ROOM.v)});
  if(abs(pane.y)<.5){
    // 面のたわみで像がずれる分を、壁の計算と同じ式で加える。
    bool ns=abs(pane.x)>.5;
    vec2 bend=warp(ns?on.z:on.x,on.y,ns?(pane.x<0.?1.:2.):(pane.z<0.?3.:4.));
    float slip=2.*s;
    image.y-=bend.y*slip;
    if(ns)image.z-=bend.x*slip;else image.x-=bend.x*slip;
  }
  I=image;
  vec4 far=projectionMatrix*viewMatrix*modelMatrix*vec4(image,1.),near=projectionMatrix*viewMatrix*modelMatrix*vec4(mix(eye,image,t*.994),1.);
  float a=near.z/near.w,b=far.z/far.w;
  gl_Position=e>.02?vec4(far.xy,(a+.0055*(b-a))*far.w,far.w):vec4(2.,2.,2.,1.);
  #endif
  // 外装の鏡膜は自分を隠して周囲を写す。その視点では館内も写さない。
  vec3 probe=cameraPosition-vec3(-31.56,4.19,158.43);
  if(dot(probe,probe)<.0004)gl_Position=vec4(2.,2.,2.,1.);
}`

// 線形の光を、既存の描画先が扱う表示寄りの値へ。強い光だけを緩やかに丸める。
export const FILM=`
vec3 film(vec3 c){
  c=pow(max(c,vec3(0.)),vec3(.4545));
  // .7までは変えず、LEDの白が飽和する手前でなだらかに頭打ちにする。
  vec3 over=max(c-.7,vec3(0.));
  return min(c,vec3(.7))+.3*(1.-exp(-over/.3));
}
`

const H=f(ROOM.half),CELL=f(ROOM.cell),TOP=f(ROOM.top),GLASS=f(ROOM.glass),AT=f(POST.at)
// 反射の色。竣工写真のモノリスの多重像から拾った。面を重ねるほど、わずかに暖色へ寄る。
const MIRROR='vec3(.880,.872,.846)',PANE='vec3(.588,.583,.565)',FILMED='vec3(.945,.955,.930)',CLEAR='vec3(.36,.40,.405)'
const box=(c,h)=>`block(o,v,vec3(${c.map(f)}),vec3(${h.map(f)}))`
export const BLACK=`
// 腕の黒い塗装。上下のLEDの明るさを鈍く返し、面の向きで稜線が見える。
vec3 paintBlack(vec3 at,vec3 n,vec3 ray,vec3 base){
  vec2 c=vec2(at.x-(${f(ROOM.u)}),at.z-(${f(ROOM.v)}));
  vec3 up=textureLod(ceilMap,clamp((c+vec2(n.x,n.z)*3.)/8.66+.5,0.,1.),7.).rgb*power.y;
  vec3 low=textureLod(floorMap,clamp((c+vec2(n.x,n.z)*4.)/8.61+.5,0.,1.),7.).rgb*power.x*.6+up*.22;
  vec3 lit=mix(low,up,.5+.5*n.y)*.8+.10*(up+low);
  vec3 r=reflect(ray,n),sheen=mix(low,up,smoothstep(-.35,.35,r.y));
  float g=.045+.50*pow(1.-min(1.,abs(dot(ray,n))),5.);
  return base*lit+sheen*g*.5;
}
`
export const TRACE=`
uniform sampler2D floorMap,ceilMap,sideMap,slabMap;
uniform vec4 slabPose;
uniform vec3 cubeAt;
uniform mat3 cubeTurn;
uniform vec4 arm[11];
uniform vec4 power;
uniform float porch;

float seam(float x,float thin,float soft){
  float a=abs(fract(x/${CELL}+.5)-.5)*${CELL};
  return (1.-smoothstep(thin*.5,thin*.5+soft*.8+.0004,a))*min(1.,1.4*thin/(soft+.0004));
}
// 床はLEDの上のハーフミラー。浅い角度ほど映り込みが勝ち、下のLEDは見えなくなる。
float skim(float y){
  float g=1.-min(1.,abs(y));
  return .52+.45*g*g*g*g*g;
}
vec3 floorLight(vec2 p,vec3 d,float w){
  vec2 h=vec2(d.x,d.z)/max(length(vec2(d.x,d.z)),.0001);
  float s=w/max(abs(d.y),.04);
  vec2 a=vec2(-h.y,h.x)*w,b=h*s;
  vec2 uv=p/${f(LAMP.floor*2)}+.5;
  vec3 c=textureGrad(floorMap,uv,a/${f(LAMP.floor*2)},b/${f(LAMP.floor*2)}).rgb;
  vec2 soft=abs(a)+abs(b);
  c*=1.-.86*max(seam(p.x+${H},.006,soft.x),seam(p.y+${H},.006,soft.y));
  float edge=max(abs(p.x),abs(p.y));
  c*=1.-smoothstep(${f(LAMP.floor)}-.002,${f(LAMP.floor)}+.002+max(soft.x,soft.y)*.5,edge);
  return c*power.x*(1.-skim(d.y))*2.083;
}
// 床の縁の黒い枠は映り込まない。
float floorEdge(vec2 p,float soft){
  return 1.-.96*smoothstep(${f(LAMP.floor)}-.002,${f(LAMP.floor)}+.002+soft*.5,max(abs(p.x),abs(p.y)));
}
vec3 ceilLight(vec2 p,vec3 d,float w){
  vec2 h=vec2(d.x,d.z)/max(length(vec2(d.x,d.z)),.0001);
  float s=w/max(abs(d.y),.04);
  vec2 a=vec2(-h.y,h.x)*w,b=h*s;
  vec2 uv=p/${f(LAMP.ceil*2)}+.5;
  vec3 c=textureGrad(ceilMap,uv,a/${f(LAMP.ceil*2)},b/${f(LAMP.ceil*2)}).rgb;
  vec2 soft=abs(a)+abs(b);
  c*=1.-.8*max(seam(p.x+${H},.004,soft.x),seam(p.y+${H},.004,soft.y));
  float edge=max(abs(p.x),abs(p.y));
  c*=1.-smoothstep(${f(LAMP.ceil)}-.002,${f(LAMP.ceil)}+.002+max(soft.x,soft.y)*.5,edge);
  // 腕を吊る天井の開口。
  vec2 q=abs(p-vec2(${f(POST.hole)}));
  c*=smoothstep(${f(POST.open)}-.004,${f(POST.open)}+.004+w,max(q.x,q.y));
  // LEDは真下より斜めの方がわずかに暗い。
  return c*power.y*(.80+.20*abs(d.y));
}
vec3 slabLight(vec2 p,float along,float w){
  vec2 uv=vec2(p.x/${f(SLAB.wide)}+.5,(p.y-${f(SLAB.low)})/${f(SLAB.high-SLAB.low)});
  vec3 c=textureGrad(slabMap,uv,vec2(w/max(along,.08),0.)/${f(SLAB.wide)},vec2(0.,w)/${f(SLAB.high-SLAB.low)}).rgb;
  vec2 rim=vec2(${f(SLAB.wide/2)}-abs(p.x),min(p.y-${f(SLAB.low)},${f(SLAB.high)}-p.y));
  return c*power.z*smoothstep(.004,.009+w,min(rim.x,rim.y));
}
// 回廊のLED面。北の壁の西端から北東の隅を回り、東の壁の南端まで一枚の帯として持つ。
vec3 sideLight(float s,float y,float w){
  vec2 uv=vec2(s,(y-2.21)/2.25);
  vec3 c=textureGrad(sideMap,uv,vec2(w/25.09,0.),vec2(0.,w/2.25)).rgb;
  vec2 rim=vec2(min(s,1.-s)*25.09,min(y-2.21,4.46-y));
  return c*power.w*smoothstep(-.004-w,.004+w,min(rim.x,rim.y));
}
// ガラスの向こう。LED面、ステージと階段の縁、暗い壁までを平面で解く。p は室の中心を原点とする。
vec3 beyond(vec3 p,vec3 d,float w,float cone,vec3 mist){
  bool east=abs(p.z)>abs(p.x);
  float go=max(.0001,east?-d.z:-d.x),side=east?p.x:p.z,run=east?d.x:d.z;
  float t=3.84/go,y=p.y+d.y*t,a=side+run*t;
  float near=p.y+d.y*2.41/go,bars=side+run*2.41/go;
  // ステージの縁の高さ。二つの階段は西と南の端へ向かって下がる。
  float deck=1.92*clamp((2.86-bars)/3.31,0.,1.);
  float s=east?.5+(a+8.245)/25.08:.5*(4.295-a)/12.55;
  w+=t*cone;
  // 艶のない濃紺の壁。展示の光が届いてもほとんど黒い。
  vec3 c=vec3(.0085,.0115,.0165)*mist*(.4+.6*smoothstep(.5,5.,y))*(near<deck?.45:1.);
  float open=smoothstep(deck+.05,deck+.09+w,near);
  c=mix(c,sideLight(s,y,w/max(go,.12)),open*step(2.2,y)*step(y,4.47)*step(0.,s)*step(s,1.));
  // 手すりの縦桟と笠木、柱。遠くでは平均の明るさになる。
  float rail=smoothstep(deck+.06,deck+.08,near)*(1.-smoothstep(deck+.79,deck+.81+w,near))*step(.02,deck);
  float fine=smoothstep(.05,.02,w);
  float bar=1.-smoothstep(.004,.006+w,abs(fract(bars*10.)-.5)*.1);
  c*=1.-rail*mix(.13,bar,fine)*.92;
  c*=1.-.9*smoothstep(.03+w,.01,abs(near-deck-.80))*step(.02,deck);
  vec2 post=abs(vec2(bars+.705,bars-2.095));
  float dark=1.-smoothstep(.1,.105+w,min(post.x,post.y));
  c*=1.-.95*dark*step(deck+.08,near);
  // V字の筋交い。
  float lean=abs(abs(bars-.65)-1.38*clamp((near-2.08)/2.07,0.,1.));
  c*=1.-.93*(1.-smoothstep(.065,.07+w,lean))*step(2.05,near)*step(near,4.15);
  c*=1.-.9*(1.-smoothstep(.2,.205+w,abs(near-4.35)));
  return c;
}
float capsule(vec3 o,vec3 d,vec3 a,vec3 b,float r){
  vec3 ba=b-a,oa=o-a;
  float A=dot(ba,ba),bd=dot(ba,d),bo=dot(ba,oa),od=dot(d,oa),oo=dot(oa,oa);
  float k=A-bd*bd,m=A*od-bo*bd,c=A*oo-bo*bo-r*r*A,h=m*m-k*c;
  if(h<0.)return 1000.;
  float t=(-m-sqrt(h))/max(k,.000001),y=bo+t*bd;
  if(y>0.&&y<A)return t>.0005?t:1000.;
  vec3 e=y<=0.?oa:o-b;
  m=dot(d,e);c=dot(e,e)-r*r;h=m*m-c;
  if(h<0.)return 1000.;
  t=-m-sqrt(h);
  return t>.0005?t:1000.;
}
float block(vec3 o,vec3 v,vec3 c,vec3 h){
  vec3 a=(c-o)/v,b=h/abs(v),lo=a-b,hi=a+b;
  float n=max(max(lo.x,lo.y),lo.z),m=min(min(hi.x,hi.y),hi.z);
  return n<m&&n>.0005?n:1000.;
}
// 天井から下がる腕。二度目以降の反射では、太さの違う棒の連なりで十分に区別できる。
float machine(vec3 o,vec3 d){
  // 先に全体を囲む球で外れる光線を捨てる。
  vec3 q=o-vec3(1.45,6.4,1.45);
  float b=dot(q,d),h=b*b-dot(q,q)+3.4;
  if(h<0.||(b>0.&&dot(q,q)>3.4))return 1000.;
  float t=capsule(o,d,arm[0].xyz,arm[1].xyz,arm[0].w);
  t=min(t,capsule(o,d,arm[1].xyz,arm[2].xyz,arm[1].w));
  t=min(t,capsule(o,d,arm[2].xyz,arm[3].xyz,arm[2].w));
  t=min(t,capsule(o,d,arm[3].xyz,arm[4].xyz,arm[3].w));
  t=min(t,capsule(o,d,arm[4].xyz,arm[5].xyz,arm[4].w));
  t=min(t,capsule(o,d,arm[5].xyz,arm[6].xyz,arm[5].w));
  t=min(t,capsule(o,d,arm[7].xyz,arm[8].xyz,arm[7].w));
  t=min(t,capsule(o,d,arm[9].xyz,arm[10].xyz,arm[9].w));
  return t;
}
// own：0なら最初の反射から腕を数える。1なら最初の一回だけ省く（形状から直接描いた鏡像を重ねるため）。
vec3 inside(vec3 o,vec3 d,float far,float cone,vec3 mist,int own){
  vec3 sum=vec3(0.),pass=vec3(1.);
  bool alive=true;
  vec2 mono=vec2(slabPose.x,slabPose.y);
  for(int i=0;i<STEPS;i++){
    vec3 v=vec3(abs(d.x)<.00001?.00001:d.x,abs(d.y)<.00001?.00001:d.y,abs(d.z)<.00001?.00001:d.z);
    float tx=((v.x>0.?${H}:-${H})-o.x)/v.x,tz=((v.z>0.?${H}:-${H})-o.z)/v.z;
    float ty=((v.y>0.?${TOP}:0.)-o.y)/v.y;
    float t=min(max(0.,min(tx,tz)),max(0.,ty));
    int hit=ty<=tx&&ty<=tz?(v.y>0.?1:0):(tx<tz?2:3);
    float high=max(o.y,o.y+v.y*t);
    // モノリス。
    vec3 a=vec3(mono.x*o.x+mono.y*o.z,o.y-${f(SLAB.high/2)},mono.x*o.z-mono.y*o.x);
    vec3 b=vec3(mono.x*v.x+mono.y*v.z,v.y,mono.x*v.z-mono.y*v.x);
    b=vec3(abs(b.x)<.00001?.00001:b.x,b.y,abs(b.z)<.00001?.00001:b.z);
    vec3 half_=vec3(${f(SLAB.wide/2)},${f(SLAB.high/2)},${f(SLAB.deep/2)});
    vec3 e=-a/b,g=half_/abs(b),lo=e-g,hi=e+g;
    float enter=max(max(lo.x,lo.y),lo.z),leave=min(min(hi.x,hi.y),hi.z);
    if(enter>.0005&&enter<leave&&enter<t){t=enter;hit=4;}
    // 宙のミラーキューブ。
    vec3 m=cubeTurn*(o-cubeAt),n=cubeTurn*v;
    n=vec3(abs(n.x)<.00001?.00001:n.x,abs(n.y)<.00001?.00001:n.y,abs(n.z)<.00001?.00001:n.z);
    vec3 e2=-m/n,g2=vec3(${f(CUBE)})/abs(n),lo2=e2-g2,hi2=e2+g2;
    float enter2=max(max(lo2.x,lo2.y),lo2.z),leave2=min(min(hi2.x,hi2.y),hi2.z);
    if(enter2>.0005&&enter2<leave2&&enter2<t){t=enter2;hit=5;}
    if(high>5.1&&(i>0||own==0)){
      float r=machine(o,v);
      if(r<t){t=r;hit=6;}
    }
    if(high>${f(POST.low)}){
      float r=${box([POST.at,(POST.low+POST.mid)/2,POST.at],[POST.cap,(POST.mid-POST.low)/2,POST.cap])};
      if(r<t){t=r;hit=7;}
      r=${box([POST.at,(POST.mid+POST.high)/2,POST.at],[POST.half,(POST.high-POST.mid)/2,POST.half])};
      if(r<t){t=r;hit=8;}
    }
    vec3 p=o+v*t;
    far+=t;
    float w=far*cone;
    if(hit==1){sum+=pass*ceilLight(vec2(p.x,p.z),v,w);alive=false;break;}
    if(hit==0){
      sum+=pass*floorLight(vec2(p.x,p.z),v,w);
      pass*=vec3(1.,.995,.975)*skim(v.y)*floorEdge(vec2(p.x,p.z),w/max(abs(v.y),.04));
      d=vec3(v.x,abs(v.y),v.z);
      o=vec3(p.x,.0002,p.z);
    }else if(hit==2||hit==3){
      bool ns=hit==2;
      float s=ns?p.z:p.x,side=ns?v.x:v.z;
      float soft=w/max(abs(side),.05);
      vec2 bend=warp(s,p.y,ns?(side>0.?1.:2.):(side>0.?3.:4.));
      float joint=seam(s+${H},.007,soft);
      vec3 keep=${MIRROR};
      if(side<0.){
        // ガラスの上端に載る細長い箱。下面は黒く、手前の面は鏡。
        float yb=p.y-v.y*${f(SLIM.deep)}/max(-side,.05);
        if(max(yb,p.y)>${f(SLIM.low)}&&min(yb,p.y)<${f(SLIM.high)}){
          float c=(s+${H})/${CELL},i0=floor(c);
          if(abs(c-i0-.5)<.48&&(ns?i0<.5||i0>4.5:i0>3.5)){
            if(yb<${f(SLIM.low)}){sum+=pass*mist*.03;alive=false;break;}
            keep*=.86;joint=0.;
          }
        }
        if(p.y<${GLASS}){
          // 合わせガラス。透けた回廊を足して、半分ほどを返す。
          sum+=pass*${CLEAR}*(1.-joint)*beyond(p,v,w,cone,mist);
          keep=${PANE};
        }
      }
      // 展示室の入口。開いた扉の間から、灯の付いた西の回廊の壁が見える。
      if(!ns&&side>0.&&abs(p.x-(${f(DOOR.room-ROOM.u)}))<.5&&p.y<${f(DOOR.roomTop)}){
        float y=p.y+v.y*2.4/max(v.z,.05);
        sum+=pass*(p.y>2.05-.2*v.y?vec3(.004):y>2.05?vec3(.42,.38,.35)*porch:vec3(.20,.175,.165)*porch*(.55+.45*smoothstep(-.2,1.9,y)));
        alive=false;break;
      }
      pass*=keep*(1.-.93*joint);
      pass*=1.-.93*(1.-smoothstep(.012,.014+soft,abs(p.y-${GLASS})))*min(1.,.03/(soft+.0001))*(side<0.?1.:0.);
      if(ns)d=vec3(-v.x,v.y+2.*bend.y*abs(v.x),v.z+2.*bend.x*abs(v.x));
      else d=vec3(v.x+2.*bend.x*abs(v.z),v.y+2.*bend.y*abs(v.z),-v.z);
      d=normalize(d);
      o=vec3(clamp(p.x,-${H}+.0002,${H}-.0002),p.y,clamp(p.z,-${H}+.0002,${H}-.0002));
    }else if(hit==4){
      vec3 q=a+b*t;
      if(lo.z>=lo.x&&lo.z>=lo.y&&q.y+${f(SLAB.high/2)}>${f(SLAB.low)}){
        sum+=pass*slabLight(vec2(q.x,q.y+${f(SLAB.high/2)}),abs(b.z),w);
        alive=false;break;
      }
      // 側面と下端の裾は暗い鏡。
      vec3 c=b;
      if(lo.z>=lo.x&&lo.z>=lo.y)c=vec3(b.x,b.y,-b.z);
      else if(lo.x>=lo.y)c=vec3(-b.x,b.y,b.z);
      else c=vec3(b.x,-b.y,b.z);
      pass*=lo.y>lo.x&&lo.y>lo.z?vec3(.12):vec3(.54,.54,.52);
      d=normalize(vec3(mono.x*c.x-mono.y*c.z,c.y,mono.y*c.x+mono.x*c.z));
      o=p+d*.001;
    }else if(hit==5){
      vec3 c=n;
      if(lo2.x>=lo2.y&&lo2.x>=lo2.z)c=vec3(-n.x,n.y,n.z);
      else if(lo2.y>=lo2.z)c=vec3(n.x,-n.y,n.z);
      else c=vec3(n.x,n.y,-n.z);
      pass*=${FILMED};
      d=normalize(c*cubeTurn);
      o=p+d*.001;
    }else if(hit==6){
      sum+=pass*mist*vec3(.0135,.0135,.0145);
      alive=false;break;
    }else{
      // 支柱と箱は鏡張り。箱の下面だけが黒い。
      if(hit==7&&v.y>0.&&p.y<${f(POST.low)}+.002){sum+=pass*mist*.012;alive=false;break;}
      vec3 c=abs(p-vec3(${AT},${f((POST.low+POST.mid)/2)},${AT}));
      if(p.y>${f(POST.mid)}-.002&&v.y<0.&&hit==7)d=vec3(v.x,-v.y,v.z);
      else if(c.x>c.z)d=vec3(-v.x,v.y,v.z);
      else d=vec3(v.x,v.y,-v.z);
      pass*=${MIRROR}*.94;
      o=p+d*.001;
    }
    if(max(pass.x,max(pass.y,pass.z))<.006){alive=false;break;}
  }
  if(alive){
    // 回数を使い切った光線は、折り返しを展開した式で一度に天井か床まで届かせる。
    float dy=abs(d.y)<.004?.004:d.y,t=((dy>0.?${TOP}:0.)-o.y)/dy;
    vec2 q=vec2(o.x,o.z)+vec2(d.x,d.z)*t,turns=floor((abs(q)+${H})/${f(ROOM.half*2)});
    pass*=pow(vec3(.714,.705,.675),vec3(min(14.,turns.x+turns.y)));
    vec2 p=${H}-abs(mod(q+${H},${f(ROOM.half*4)})-${f(ROOM.half*2)});
    far+=t;
    if(dy>0.)sum+=pass*ceilLight(p,d,far*cone);
    else sum+=pass*(floorLight(p,d,far*cone)+.25*mist);
  }
  return sum;
}
`

// 展示室の中の面。頂点色は使わず、種類の番号で反射の仕方を選ぶ。
export function roomMaterials(shared,mobile){
  const defines={STEPS:mobile?6:11}
  const head=`varying vec3 P;varying vec3 L;varying vec3 N;varying vec3 tone;varying vec4 kind;varying vec2 U;`+PLACE+BEND+FILM+TRACE+BLACK+`
// 天井と床の全体の明るさ。腕や回廊の壁が受ける光に使う。
vec3 glowOf(){
  return .5*(textureLod(ceilMap,vec2(.5),9.).rgb*power.y+textureLod(floorMap,vec2(.5),9.).rgb*power.x);
}
`
  const opaque=place=>new T.ShaderMaterial({
    defines,uniforms:{...shared,place:{value:place}},vertexColors:true,vertexShader:VERTEX,
    fragmentShader:head+`
    float cloth(vec2 p){
      vec2 i=floor(p),q=p-i;
      q=q*q*(3.-2.*q);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),q.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),q.x),q.y);
    }
    void main(){
      vec3 eye=hall(cameraPosition),ray=L-eye;
      float far=length(ray);
      ray/=max(far,.0001);
      // 画素一つ分の光線の開き。以後の細かさはすべてこの値と距離から決める。
      vec3 rx=dFdx(ray),ry=dFdy(ray);
      float cone=clamp(sqrt(.5*(dot(rx,rx)+dot(ry,ry))),.0002,.02);
      if(P.y<captureFloor)discard;
      vec3 p=L-vec3(${f(ROOM.u)},0.,${f(ROOM.v)}),d=ray,n=normalize(N);
      float w=far*cone;
      int k=int(kind.x+.5),own=0;
      vec3 mist=glowOf(),give=vec3(0.),keep=vec3(0.),o=p;
      if(k==0){
        give=floorLight(vec2(p.x,p.z),d,w);
        keep=vec3(1.,.995,.975)*skim(d.y)*floorEdge(vec2(p.x,p.z),w/max(abs(d.y),.04));
        d=vec3(d.x,abs(d.y),d.z);o.y=.0002;own=1;
      }else if(k==1){
        give=ceilLight(vec2(p.x,p.z),d,w);
        keep=vec3(.03);
        d=vec3(d.x,-abs(d.y),d.z);o.y-=.0002;
      }else if(k==2){
        bool ns=abs(n.x)>.5;
        float s=ns?p.z:p.x,side=ns?d.x:d.z,soft=w/max(abs(side),.05);
        vec2 bend=warp(s,p.y,ns?(side>0.?1.:2.):(side>0.?3.:4.));
        float joint=seam(s+${H},.007,soft);
        keep=${MIRROR}*(1.-.93*joint);
        d=reflect(d,n);
        if(ns)d.z+=2.*bend.x*abs(side);else d.x+=2.*bend.x*abs(side);
        d.y+=2.*bend.y*abs(side);
        d=normalize(d);o+=n*.0002;own=1;
      }else if(k==4){
        // 表裏ともLED。裏から見ても左右が反転しないよう面ごとに向きを変える。
        vec2 q=vec2(U.x,U.y);
        give=slabLight(q,abs(dot(d,n)),w);
        keep=vec3(.02);
        d=reflect(d,n);o+=n*.0005;
      }else if(k==8){
        give=mist*.010;
        d=reflect(d,n);o+=n*.0005;
      }else if(k==5||k==7){
        // 裾と側面、天井の支柱と箱。支柱の鏡は壁の鏡と同じ明るさ。
        keep=k==7?${MIRROR}*.94:kind.y>.5?vec3(.12):vec3(.54,.54,.52);
        // 裾の中央に付く小さな黒い機器。
        if(k==5&&kind.z>.5&&abs(U.x)<.055&&abs(U.y-.085)<.055)keep=vec3(.01);
        d=reflect(d,n);o+=n*.0005;
      }else{
        // 薄い膜を張った箱。縁は細い枠。ゆるいたわみに、細かなしわが重なる。
        vec2 q=U/${f(CUBE)},s=U*31.+kind.y*17.;
        float bend=sin(q.x*3.1+kind.y*2.)*cos(q.y*2.6-kind.y)*.0032,near=1.-smoothstep(.004,.02,w);
        vec2 crease=(vec2(cloth(s),cloth(s+41.))-.5)*.0075*near+(vec2(cloth(s*.31+7.),cloth(s*.31+23.))-.5)*.0055;
        vec3 along=normalize(vec3(n.y,n.z,-n.x)+.0001),cross_=cross(n,along);
        vec3 bent=normalize(n+along*(bend+crease.x)+cross_*(bend*.7+crease.y));
        keep=${FILMED};
        float rim=${f(CUBE)}-max(abs(U.x),abs(U.y));
        keep*=.14+.86*smoothstep(.004,.009+w,rim);
        // 膜を留める小さな鋲。四隅と辺の中央。
        vec2 pin=min(abs(abs(U)-vec2(${f(CUBE-.028)})),abs(U));
        float stud=length(vec2(pin.x,abs(abs(U.y)-${f(CUBE-.028)})));
        stud=min(stud,length(vec2(abs(abs(U.x)-${f(CUBE-.028)}),pin.y)));
        keep*=.25+.75*smoothstep(.007,.010+w,stud);
        d=reflect(d,bent);o+=n*.001;
      }
      vec3 c=give+keep*inside(o,d,far,cone,mist,own);
      gl_FragColor=vec4(film(c),1.);
    }`
  })
  // 二面の合わせガラス。室内からは室の反射、回廊からは回廊の反射を加え、背後を透かす。
  const glass=new T.ShaderMaterial({
    defines,uniforms:shared,vertexColors:true,vertexShader:VERTEX,side:T.DoubleSide,transparent:true,depthWrite:false,
    fragmentShader:head+`
    void main(){
      vec3 eye=hall(cameraPosition),ray=L-eye;
      float far=length(ray);
      ray/=max(far,.0001);
      vec3 rx=dFdx(ray),ry=dFdy(ray);
      float cone=clamp(sqrt(.5*(dot(rx,rx)+dot(ry,ry))),.0002,.02);
      if(P.y<captureFloor)discard;
      vec3 p=L-vec3(${f(ROOM.u)},0.,${f(ROOM.v)}),n=normalize(N);
      bool ns=abs(n.x)>.5;
      float w=far*cone,s=ns?p.z:p.x,side=ns?ray.x:ray.z,soft=w/max(abs(side),.05);
      float joint=seam(s+${H},.010,soft);
      vec3 mist=glowOf();
      float grazing=1.-min(1.,abs(side)),edge=grazing*grazing*grazing*grazing*grazing;
      vec3 c,back;
      if(side<0.){
        vec2 bend=warp(s,p.y,ns?2.:4.);
        vec3 d=ray;
        if(ns)d=vec3(-ray.x,ray.y+2.*bend.y*abs(ray.x),ray.z+2.*bend.x*abs(ray.x));
        else d=vec3(ray.x+2.*bend.x*abs(ray.z),ray.y+2.*bend.y*abs(ray.z),-ray.z);
        d=normalize(d);
        vec3 o=vec3(max(p.x,-${H}+.0002),p.y,max(p.z,-${H}+.0002));
        c=(${PANE}+.35*edge)*inside(o,d,far,cone,mist,1);
        back=beyond(p,ray,w,cone,mist);
      }else{
        // 回廊の側。外のLED面と暗い壁だけが薄く映る。
        vec3 d=ns?vec3(-ray.x,ray.y,ray.z):vec3(ray.x,ray.y,-ray.z);
        c=(vec3(.10,.11,.115)+.5*edge)*beyond(p,d,w,cone,mist);
        back=vec3(.18)*mist+.02;
      }
      float clear=mix(side<0.?.62:.86,.25,edge)*(1.-joint);
      c*=1.-.9*joint;
      // 描画先は表示寄りの値なので、透けた背景との和が線形の和に近づく透過率にする。
      float lit=dot(back,vec3(.2,.7,.1)),mine=dot(c,vec3(.2,.7,.1));
      float base=sqrt(lit*clear*clear+mine)-sqrt(mine);
      float pass=lit>.0001?clamp(base/sqrt(lit),clear*.06,clear):clear;
      gl_FragColor=vec4(film(c),pass);
    }`
  })
  glass.blending=T.CustomBlending
  glass.blendSrc=T.OneFactor;glass.blendDst=T.SrcAlphaFactor
  glass.blendSrcAlpha=T.ZeroFactor;glass.blendDstAlpha=T.OneFactor
  // 鏡・ガラス・床に一度だけ映る腕。形状をそのまま鏡像の位置へ描き、面の反射率と目地をかける。
  const echo=pane=>{
    const m=new T.ShaderMaterial({
      defines:{...defines,LINKS:5,ECHO:1},uniforms:{...shared,place:{value:new T.Matrix4()},pane:{value:pane}},vertexColors:true,vertexShader:VERTEX,side:T.BackSide,transparent:true,
      fragmentShader:'uniform vec4 pane;varying vec3 I;'+head+`
      void main(){
        vec3 eye=hall(cameraPosition),ray=I-eye;
        float far=length(ray);
        ray/=max(far,.0001);
        vec3 rx=dFdx(ray),ry=dFdy(ray);
        float cone=clamp(sqrt(.5*(dot(rx,rx)+dot(ry,ry))),.0002,.02);
        if(P.y<captureFloor)discard;
        float side=dot(pane.xyz,ray),t=(dot(pane.xyz,eye)-pane.w)/max(.0001,-side);
        vec3 p=eye+ray*t-vec3(${f(ROOM.u)},0.,${f(ROOM.v)});
        float w=t*cone;
        bool flat_=abs(pane.y)>.5,ns=abs(pane.x)>.5;
        float s=ns?p.z:p.x;
        // 面の外と、入口の開口、床の黒い縁には映らない。
        if(flat_?max(abs(p.x),abs(p.z))>${f(LAMP.floor)}:p.y<0.||p.y>${TOP}||abs(s)>${H})discard;
        if(!flat_&&!ns&&pane.z<0.&&abs(p.x-(${f(DOOR.room-ROOM.u)}))<.5&&p.y<${f(DOOR.roomTop)})discard;
        // 面から腕までの間に、箱やモノリスがあれば隠れる。
        vec3 q=L-vec3(${f(ROOM.u)},0.,${f(ROOM.v)}),v=q-p;
        float reach=length(v);
        v/=max(reach,.0001);
        v=vec3(abs(v.x)<.00001?.00001:v.x,abs(v.y)<.00001?.00001:v.y,abs(v.z)<.00001?.00001:v.z);
        vec3 a=cubeTurn*(p-cubeAt),b=cubeTurn*v;
        b=vec3(abs(b.x)<.00001?.00001:b.x,abs(b.y)<.00001?.00001:b.y,abs(b.z)<.00001?.00001:b.z);
        if(block(a,b,vec3(0.),vec3(${f(CUBE)}))<reach-.03)discard;
        a=vec3(slabPose.x*p.x+slabPose.y*p.z,p.y,slabPose.x*p.z-slabPose.y*p.x);
        b=vec3(slabPose.x*v.x+slabPose.y*v.z,v.y,slabPose.x*v.z-slabPose.y*v.x);
        b=vec3(abs(b.x)<.00001?.00001:b.x,b.y,abs(b.z)<.00001?.00001:b.z);
        if(block(a,b,vec3(0.,${f(SLAB.high/2)},0.),vec3(${f(SLAB.wide/2)},${f(SLAB.high/2)},${f(SLAB.deep/2)}))<reach-.03)discard;
        vec3 mist=glowOf(),c=paintBlack(L,normalize(N),v,tone);
        if(flat_)c=c*vec3(1.,.995,.975)*skim(ray.y)+floorLight(vec2(p.x,p.z),ray,w);
        else{
          float soft=w/max(abs(side),.05),joint=seam(s+${H},.007,soft);
          bool clear=(ns?pane.x>0.:pane.z>0.)&&p.y<${GLASS};
          c*=clear?${PANE}:${MIRROR};
          if(clear)c+=${CLEAR}*beyond(p,ray,w,cone,mist);
          c*=1.-.93*joint;
          if(ns?pane.x>0.:pane.z>0.)c*=1.-.93*(1.-smoothstep(.012,.014+soft,abs(p.y-${GLASS})))*min(1.,.03/(soft+.0001));
        }
        gl_FragColor=vec4(film(c),1.);
      }`
    })
    m.blending=T.NoBlending
    return m
  }
  return {opaque,glass,echo}
}
// 腕が映る五つの面。法線は室の内側、w は原点からの距離。
export const PANES=[[-1,0,0,-(ROOM.u+ROOM.half)],[0,0,-1,-(ROOM.v+ROOM.half)],[0,1,0,0],[1,0,0,ROOM.u-ROOM.half],[0,0,1,ROOM.v-ROOM.half]]

// 床・天井・鏡の壁。入口の開口は西の壁だけを切り欠く。
export function roomShell(){
  const b=builder(),{quad}=b,o=k=>({c:[1,1,1],k}),{u,v,half:h,top,glass}=ROOM
  const u0=u-h,u1=u+h,v0=v-h,v1=v+h,p=DOOR.room-DOOR.roomWidth/2,q=DOOR.room+DOOR.roomWidth/2,y=DOOR.roomTop
  quad([u0,0,v1],[u1,0,v1],[u1,0,v0],[u0,0,v0],o(SURFACE.floor))
  quad([u0,top,v0],[u1,top,v0],[u1,top,v1],[u0,top,v1],o(SURFACE.ceil))
  const m=o(SURFACE.mirror)
  quad([u1,0,v0],[u1,0,v1],[u1,top,v1],[u1,top,v0],m)
  quad([p,0,v1],[u0,0,v1],[u0,top,v1],[p,top,v1],m)
  quad([u1,0,v1],[q,0,v1],[q,top,v1],[u1,top,v1],m)
  quad([q,y,v1],[p,y,v1],[p,top,v1],[q,top,v1],m)
  quad([u0,glass,v1],[u0,glass,v0],[u0,top,v0],[u0,top,v1],m)
  quad([u0,glass,v0],[u1,glass,v0],[u1,top,v0],[u0,top,v0],m)
  // 開いた扉の、閉じると鏡の壁になる面。
  const w=DOOR.leaf,a=DOOR.room-.5-.061,c=DOOR.room+.5+.061
  quad([a,.012,v1-w],[a,.012,v1],[a,y-.012,v1],[a,y-.012,v1-w],m)
  quad([c,.012,v1],[c,.012,v1-w],[c,y-.012,v1-w],[c,y-.012,v1],m)
  return b.geometry()
}
export function panes(){
  const {u,v,half:h,glass}=ROOM,u0=u-h,u1=u+h,v0=v-h,v1=v+h
  return ['north','east'].map(side=>{
    const b=builder(),o={c:[1,1,1],k:SURFACE.glass}
    if(side==='north')b.quad([u0,.02,v1],[u0,.02,v0],[u0,glass,v0],[u0,glass,v1],o)
    else b.quad([u0,.02,v0],[u1,.02,v0],[u1,glass,v0],[u0,glass,v0],o)
    return b.geometry()
  })
}
// 中央のモノリス。両面がLED、側面と裾は暗い鏡。原点は床の中心。
export function slabShape(){
  const b=builder(),{quad}=b,a=SLAB.wide/2,d=SLAB.deep/2,lo=SLAB.low,hi=SLAB.high
  const led={c:[1,1,1],k:SURFACE.slab},skirt={c:[1,1,1],k:SURFACE.skirt,w:1},side={c:[1,1,1],k:SURFACE.skirt},top={...side,z:1}
  quad([-a,lo,d],[a,lo,d],[a,hi,d],[-a,hi,d],led,[-a,lo]);quad([a,lo,-d],[-a,lo,-d],[-a,hi,-d],[a,hi,-d],led,[-a,lo])
  quad([-a,.004,d],[a,.004,d],[a,lo,d],[-a,lo,d],skirt,[-a,0]);quad([a,.004,-d],[-a,.004,-d],[-a,lo,-d],[a,lo,-d],skirt,[-a,0])
  quad([a,.004,d],[a,.004,-d],[a,hi,-d],[a,hi,d],side,[-d,0]);quad([-a,.004,-d],[-a,.004,d],[-a,hi,d],[-a,hi,-d],side,[-d,0])
  quad([-a,hi,d],[a,hi,d],[a,hi,-d],[-a,hi,-d],top,[-a,-d])
  // 裏の絵は、表を透かして見たように左右が入れ替わる。
  const g=b.geometry(),q=g.attributes.uv
  for(let i=4;i<8;i++)q.setX(i,-q.getX(i))
  return g
}
export function cubeShape(){
  const b=builder(),{quad}=b,a=CUBE,o=z=>({c:[1,1,1],k:SURFACE.cube,z})
  quad([-a,-a,a],[a,-a,a],[a,a,a],[-a,a,a],o(0),[-a,-a]);quad([a,-a,-a],[-a,-a,-a],[-a,a,-a],[a,a,-a],o(1),[-a,-a])
  quad([a,-a,a],[a,-a,-a],[a,a,-a],[a,a,a],o(2),[-a,-a]);quad([-a,-a,-a],[-a,-a,a],[-a,a,a],[-a,a,-a],o(3),[-a,-a])
  quad([-a,a,a],[a,a,a],[a,a,-a],[-a,a,-a],o(4),[-a,-a]);quad([-a,-a,-a],[a,-a,-a],[a,-a,a],[-a,-a,a],o(5),[-a,-a])
  return b.geometry()
}
export const ROOM_BOUNDS={stage:STAGE.high}
