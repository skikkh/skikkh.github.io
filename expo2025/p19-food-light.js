// P19 右棟の店の材質。店内は暖色の投光器と、排気フードの下の白い蛍光灯、入口から差す外光で面ごとに照らす。
// 会場の画面出力はガンマ変換をしないため、色は表示値で置く。照らされた値は 2025-07-25 20:45 の写真の画素に合わせた。
import * as T from './lib/three.module.min.js'
import {air,wrap} from './light.js'
import {vertex} from './hall-p19-light.js'
import {prints} from './p19-food-print.js'
import {spots} from './p19-food-room.js'
import * as P from './p19-food-plan.js'
// 投光器の強さ。棚、境、受取台が最も明るい。
export const power=[.42,.36,.40,.92,1.0,1.15,.62]
// 床に落ちる什器の影 [s, v, 半幅s, 半幅v]。向きのある什器は外接する大きさより少し小さく取る。
const under=({s0,s1,v0,v1})=>[(s0+s1)/2,(v0+v1)/2,(s1-s0)/2,(v1-v0)/2],turned=o=>[...o.o,o.d[0]/2,o.d[1]/2]
export const rests=[under(P.counter),under({...P.barrier,s1:P.table.s1,v1:P.table.v1}),under(P.near),...P.racks.map(turned),turned(P.fridge),turned(P.shelf)]
// 分岐の中身。検査では同じ文をCPUで動かす。
export const body=`
uniform float captureFloor;
uniform sampler2D print;
uniform vec4 spot[${spots.length}];
uniform vec4 rest[${rests.length}];
const vec2 along=vec2(.757595,.652725);
const vec2 across=vec2(.652725,-.757595);
vec3 seat(vec3 p){return vec3(dot(p.xz,along),p.y,dot(p.xz,across));}
float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float grain(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1.,0.,0.)),f.x),mix(hash3(i+vec3(0.,1.,0.)),hash3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hash3(i+vec3(0.,0.,1.)),hash3(i+vec3(1.,0.,1.)),f.x),mix(hash3(i+vec3(0.,1.,1.)),hash3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);
}
// 三方向の皺を一度に引く。
vec3 crease(vec3 p){
  vec3 i=floor(p),f=fract(p),a=vec3(0.),h;f=f*f*(3.-2.*f);
  for(int j=0;j<8;j++){vec3 o=vec3(mod(float(j),2.),mod(floor(float(j)*.5),2.),floor(float(j)*.25)),g=mix(1.-f,f,o);h=fract((i+o)*vec3(.1031,.1030,.0973));h+=dot(h,h.yxz+33.33);a+=fract((h.xxy+h.yxx)*h.zyx)*g.x*g.y*g.z;}
  return a-.5;
}
// 客側の明かり。投光器は下向きの広い光、天井と壁の照り返しは上ほど弱い。
vec3 warm(vec3 q,vec3 n){
  vec3 sum=vec3(.70,.555,.415)*(.70+.16*n.y+.10*max(0.,n.x))*(1.-.045*max(0.,q.y-2.4));
  // 奥の壁の上を洗う光
  sum+=vec3(.19,.145,.09)*smoothstep(.6,.95,n.x)*smoothstep(2.5,3.1,q.y)*(1.-smoothstep(272.6,273.4,q.x));
  for(int i=0;i<${spots.length};i++){
    vec3 d=vec3(spot[i].x,spot[i].y+.02,spot[i].z)-q;float r=dot(d,d),l=sqrt(r);d/=l;
    float cone=smoothstep(.30,.86,d.y),face=max(0.,dot(n,d));
    sum+=vec3(1.,.83,.60)*spot[i].w*cone*(.10+.90*face)*2.7/(1.2+r);
  }
  return sum;
}
// 排気フードの下の蛍光灯。二本を一本の線として積む。
vec3 tube(vec3 q,vec3 n){
  float s=clamp(q.x,273.9,275.5);vec3 d=vec3(s,1.84,66.52)-q;float r=dot(d,d);d/=sqrt(r)+.001;
  float open=q.z>66.08?1.:1.-smoothstep(1.55,1.86,q.y);
  return vec3(.86,.96,1.06)*(.25+.75*max(0.,dot(n,d)))*.50/(.16+r)*open;
}
void main(){
  if(P.y<captureFloor)discard;
  int kind=int(I.x+.5);int zone=int(I.y+.5);
  float wide=max(fwidth(I.z),fwidth(I.w));
  if(kind==12){
    // 線と孔。棚板は長い孔、籠は細かい網、掛け具は5cmの格子。
    vec2 g=I.zw;bool open;
    if(g.x>3.5){g.x-=4.;open=fract(g.x/.028)<.40&&fract(g.y/.105)<.88;}
    else if(g.y>1.5){g.y-=2.;open=fract(g.x/.018)>.30&&fract(g.y/.018)>.30;}
    else open=fract(g.x/.05)>.12&&fract(g.y/.05)>.12;
    if(wide<.012){if(open)discard;}
    else if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5)discard;
  }
  vec3 paint=H;
  if(kind==5||kind==10||kind==11)paint=texture2D(print,I.zw).rgb;
  if(kind==10&&paint.r>.55)discard;
  vec3 view=normalize(cameraPosition-P),flatN=normalize(N);if(dot(flatN,view)<0.)flatN=-flatN;
  vec3 q=seat(P),n=vec3(dot(flatN.xz,along),flatN.y,dot(flatN.xz,across)),e=vec3(dot(view.xz,along),view.y,dot(view.xz,across));
  float lit=max(night,smoothstep(.15,.8,after));vec3 c;
  if(kind==4)c=paint*I.z;
  else if(kind==11)c=paint*1.04;
  else if(zone==2){
    // 屋外。昼は空と日、夕方からは建物の白い面の照り返し。
    vec3 day=mix(vec3(.98,1.,1.03),vec3(.96,.86,.86),dusk)*(.60+.24*max(0.,n.y))+mix(vec3(.30,.29,.26),vec3(.12,.07,.05),dusk)*max(0.,dot(flatN,sun))*(1.-lit);
    vec3 dark=vec3(.70,.63,.72)*(.68+.28*max(0.,n.y))+vec3(.62,.44,.26)*exp(-.42*length(q.xz-vec2(280.6,64.6)));
    c=paint*mix(day,dark,lit);
    if(kind==8||kind==7)c+=paint*.10*pow(1.-max(0.,dot(n,e)),3.)+vec3(.05)*pow(max(0.,dot(n,normalize(e+vec3(.3,.8,.1)))),24.);
  }else if(kind==9){
    // 開口を塞ぐ白い布。上の灯で上ほど明るく、昼は外光が透ける。
    float up=smoothstep(.2,2.9,q.y),fold=grain(vec3(q.x*7.,q.y*.8,1.));
    c=paint*mix(vec3(.60,.50,.42),vec3(.98,.80,.52),up)*(.88+.20*fold);c=mix(c+vec3(.30,.32,.34)*(.55+.45*up),c,lit);
  }else{
    vec3 light=warm(q,n);
    // 入口から差す外光。床と、入口を向く面に届く。
    float door=exp(-.62*length(q.xz-vec2(279.9,64.6)));
    light+=mix(vec3(.80,.88,.98),vec3(.10,.09,.12),lit)*door*(.35+.45*max(0.,n.x)+.30*max(0.,n.y))*.95;
    vec3 white=tube(q,n);
    if(zone==1)light=vec3(.34,.29,.24)+light*.10+white;else light+=white*.62;
    if(kind==2){
      // 黒いゴム床。什器の影、細かな粒、奥の注文台の映り込み。
      float shade=1.;
      for(int i=0;i<${rests.length};i++){vec2 o=max(vec2(0.),abs(q.xz-rest[i].xy)-rest[i].zw);shade*=1.-.55*exp(-dot(o,o)*16.);}
      float dust=grain(vec3(q.xz*26.,3.));paint*=.84+.32*dust;c=paint*light*shade*1.85;
      vec3 r=reflect(-e,vec3(0.,1.,0.));float f=pow(1.-max(0.,e.y),4.);
      if(r.x<-.02){float t=(273.8-q.x)/r.x,y=q.y+t*r.y,v=q.z+t*r.z;c+=vec3(.52,.36,.21)*f*1.0*step(0.,t)*(1.-smoothstep(.85,1.15,y))*smoothstep(62.1,62.4,v)*(1.-smoothstep(63.8,64.1,v))*shade;}
      c+=mix(vec3(.55,.62,.70),vec3(.30,.24,.18),lit)*f*.10*shade;
    }else if(kind==1){
      // 銀の被覆。細かな皺で明暗が割れる。
      float near=1.-smoothstep(.004,.012,wide*.5+length(fwidth(q))*.5);
      vec3 m=normalize(n+crease(q*vec3(17.,13.,17.))*.42+crease(q*vec3(61.,40.,61.))*1.5*near),r=reflect(-e,m);
      float below=1.-smoothstep(-.85,.55,r.y),above=smoothstep(.55,1.,r.y);
      c=paint*(vec3(.50,.385,.27)+vec3(.50,.42,.32)*below*(.60+.40*(1.-smoothstep(2.6,4.4,q.y)))+vec3(.42,.37,.29)*above)*(.86+.28*max(0.,m.x));
      for(int i=0;i<${spots.length};i++){vec3 d=vec3(spot[i].x,spot[i].y+.2,spot[i].z)-q;float l=dot(d,d);c+=vec3(1.,.90,.74)*pow(max(0.,dot(r,d/sqrt(l))),14.)*.55/(1.+.4*l);}
    }else{
      if(kind==6){
        // 木目。I.z は木目の向き、I.w は桟の番号。
        int axis=int(I.z+.5);vec3 a=axis==0?q.xyz:axis==1?q.zyx:q.yxz;
        float line=grain(vec3(a.x*2.6,a.y*64.,a.z*64.+I.w*5.)),fine=grain(vec3(a.x*9.,a.y*210.,a.z*210.));
        paint*=.80+.26*line+.12*fine;
        // 天板は幅35mmの集成材
        if(axis<2&&n.y>.7){float row=floor(a.z/.035),piece=floor(a.x/.42+hash3(vec3(row,3.,axis==0?1.:2.))*7.);paint*=.90+.20*hash3(vec3(row,piece,5.));}
      }
      c=paint*light;
      if(kind==7){
        // 鋼板。撫でた筋と、縁で強くなる映り込み。
        float brush=grain(vec3(q.x*(I.z>.5?90.:3.),q.y*(I.z>.5?3.:90.),q.z*24.));vec3 r=reflect(-e,n);float f=pow(1.-max(0.,dot(n,e)),3.);
        brush=mix(.5,brush,1.-smoothstep(.002,.008,length(fwidth(q))));c*=.90+.11*brush;c+=light*(.07+.30*f)*(.55+.45*r.y)*.55;
      }
      if(kind==8){vec3 h=normalize(e+vec3(.15,.95,.1));c+=light*.16*pow(max(0.,dot(n,h)),20.)+light*.05*pow(1.-max(0.,dot(n,e)),3.);}
      // 明るすぎる所は白へ寄せて、写真と同じ色の抜け方にする。
      if(kind==13){float f=pow(1.-max(0.,dot(n,e)),4.);c=c*.75+vec3(.62,.52,.40)*(.06+.40*f)+vec3(.50,.42,.30)*pow(max(0.,dot(n,normalize(e+vec3(.1,.9,.2)))),30.);}
    }
    float top=max(c.r,max(c.g,c.b)),over=max(0.,top-.78);
    c*=(min(top,.78)+.22*(1.-exp(-over/.22)))/max(top,.001);c=mix(c,vec3(max(c.r,max(c.g,c.b))),.42*(1.-exp(-over*1.5)));
  }
  gl_FragColor=vec4(haze(c,P),1.);
}`
const head=`
varying vec3 P,N,H;
varying vec4 I;`
export const fragment=head+air+body
export function surface(light,mobile){
 const blank=new T.DataTexture(new Uint8Array([190,180,170,255]),1,1,T.RGBAFormat);blank.needsUpdate=true
 let atlas=null
 const material=new T.ShaderMaterial({
  uniforms:{...light.uniforms,print:wrap(blank),spot:wrap(spots.map((p,j)=>new T.Vector4(p[0],p[1]+P.F,p[2],power[j]))),rest:wrap(rests.map(a=>new T.Vector4(...a)))},
  vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide
 })
 material.name='P19 右棟の店'
 return {
  material,
  // 掲示の図は、店が見える距離に近づいた時に一度だけ描く。
  ready(){if(atlas||!material)return;atlas=prints(mobile);if(atlas)material.uniforms.print.value=atlas},
  dispose(){material.dispose();atlas?.dispose();blank.dispose()}
 }
}
