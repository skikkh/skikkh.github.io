// P19 右棟の店の材質。店内は暖色の投光器と、排気フードの下の白い蛍光灯、入口から差す外光で面ごとに照らす。
// 会場の画面出力はガンマ変換をしないため、色は表示値で置く。照らされた値は 2025-07-25 20:45 の写真の画素に合わせた。
import * as T from './lib/three.module.min.js'
import {air,wrap} from './light.js'
import {vertex} from './hall-p19-light.js'
import {prints} from './p19-food-print.js'
import {spots} from './p19-food-room.js'
import {low,span} from './p19-food-shade.js'
import * as P from './p19-food-plan.js'
// 投光器の強さ。棚、境、受取台が最も明るい。最後の一灯は入口側から奥を向く面を照らす。
export const power=[.42,.36,.40,.92,1.0,1.10,2.6]
// 分岐の中身。検査では同じ文をCPUで動かす。
export const body=`
uniform float captureFloor;
uniform sampler2D print;
uniform vec4 spot[${spots.length}];
// 陰りの升目（p19-food-shade.js）。crowd は手元の細かい混み具合、reach は広い混み具合と投光器の光の残り。
uniform highp sampler3D crowd;
uniform highp sampler3D reach;
uniform float pace;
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
// 店内を包む箱の中の割合。面から離した点で引くので、平らな面そのものは暗くならない。
vec3 cell(vec3 p){return (p-vec3(${low.map(v=>v.toFixed(2))}))/vec3(${span.map(v=>v.toFixed(2))});}
// x は手元の空き、y は広い空き、z は投光器の光の残り。
vec3 room(vec3 q,vec3 n){
  vec3 a=cell(q+n*.17*pace);float near=texture(crowd,vec3(a.x,a.y*2.,a.z)).r*(1.-smoothstep(3.7,4.1,q.y));
  float far=texture(reach,cell(q+n*.42*pace)).r,seen=texture(reach,cell(q+n*.20*pace)).g;
  return vec3(exp(-.42*max(0.,near-.12)),exp(-.50*max(0.,far-.28)),.22+.78*seen);
}
// 客側の明かり。投光器は下向きの広い光、天井と壁の照り返しは上ほど弱い。
vec3 warm(vec3 q,vec3 n,vec3 gap){
  vec3 sum=vec3(.70,.555,.415)*(.70+.16*n.y+.22*max(0.,n.x))*(1.-.045*max(0.,q.y-2.4))*gap.x*gap.y;
  // 奥の壁の上を洗う光。高いほど、左ほど弱い。
  sum+=vec3(.25,.195,.12)*smoothstep(.6,.95,n.x)*smoothstep(2.5,3.1,q.y)*(1.-smoothstep(3.1,4.6,q.y))*(1.-smoothstep(272.6,273.4,q.x))*(smoothstep(60.4,63.4,q.z)*.8+.35*smoothstep(65.2,66.8,q.z));
  // 境の仕切りの正面を照らす光。s 275.4 の前後が一番明るく、入口側の端で落ちる。
  sum+=vec3(.46,.33,.19)*smoothstep(.6,.95,-n.z)*exp(-.42*(q.x-275.5)*(q.x-275.5))*(1.-smoothstep(1.2,2.4,q.y))*smoothstep(64.2,64.45,q.z)*(1.-smoothstep(64.62,64.8,q.z));
  // 右の壁の上の奥だけを照らす光
  sum+=vec3(.60,.48,.31)*smoothstep(.6,.95,-n.z)*smoothstep(2.4,3.5,q.y)*(1.-smoothstep(273.6,276.2,q.x));
  // 排気フードの前板と看板を手前から照らす光
  sum+=vec3(.12,.115,.09)*smoothstep(.6,.95,-n.z)*smoothstep(66.,66.06,q.z)*smoothstep(1.76,1.84,q.y)*(1.-smoothstep(2.22,2.4,q.y));
  vec3 all=vec3(0.);
  for(int i=0;i<${spots.length};i++){
    vec3 d=vec3(spot[i].x,spot[i].y+.02,spot[i].z)-q;float r=dot(d,d),l=sqrt(r);d/=l;
    float cone=smoothstep(.30,.86,d.y),face=max(0.,dot(n,d));
    all+=vec3(1.,.83,.60)*spot[i].w*cone*(.10+.90*face)*2.7/(1.2+r);
  }
  return sum+all*gap.z*sqrt(gap.x);
}
// 排気フードの下の蛍光灯。二本の管それぞれの一番近い点から照らす。
vec3 tube(vec3 q,vec3 n){
  float sum=0.;
  for(int i=0;i<2;i++){
    float o=float(i)*1.04;vec3 d=vec3(clamp(q.x,273.87+o,274.45+o),1.793,66.52)-q;float r=dot(d,d)+.004;d/=sqrt(r);
    sum+=(.30+max(0.,dot(n,d)))*.118/r;
  }
  // 灯の箱より上の覆いの内側へは照り返しだけが届く。覆いの前板より手前は、縁で切れた光だけが出る。
  float up=step(1.875,q.y)*step(66.13,q.z)*step(q.z,66.93),open=q.z>66.08?1.:1.-smoothstep(1.55,1.86,q.y);
  return vec3(.90,.97,1.04)*min(sum,2.2)*open*(1.-.75*up);
}
// 会場共通の最終処理（post.js の grade）は、明るい所を丸め、濃淡を強める。写真に合わせた色がそのまま画面に出るよう、逆向きの変換を先に掛ける。
vec3 develop(vec3 want){
  float knee=mix(.73,.638,night),top=max(want.r,max(want.g,want.b));vec3 rest=max(vec3(0.),want-.97);
  vec3 y=clamp((min(want,vec3(.97))-vec3(.004,.008,.023)-vec3(.011,.014,.026)*night*(1.-smoothstep(.03,.33,top)))/vec3(1.02,1.,.974),0.,1.),x=y;
  for(int i=0;i<2;i++)x-=(x*x*(3.-2.*x)*.46+x*.54-y)/(2.76*x*(1.-x)+.54);
  float grey=dot(x,vec3(.23,.67,.10));x=clamp(vec3(grey)+(x-grey)/1.063,0.,.93);
  vec3 over=max(vec3(0.),x-knee);
  return (min(x,vec3(knee))-(1.-knee)*log(1.-over/(1.-knee)))/mix(1.,.95,night)+rest;
}
void main(){
  if(P.y<captureFloor)discard;
  int kind=int(I.x+.5);int zone=int(I.y+.5);
  float wide=max(fwidth(I.z),fwidth(I.w));
  if(kind==12){
    // 金網。棚板と側面は18mm、菓子の掛け具は50mmの目。線が画素より細い所は、線の太さの割合だけ画素を残し、奥が透ける。
    // 寝かせて見る棚板は、目の奥行きが縮んで線が詰まり、白い面に近づく。
    vec2 g=I.zw,gap=vec2(.018),bar=vec2(.0036);
    if(g.x>3.5){g.x-=4.;bar=vec2(.0045);}else if(g.y>1.5){g.y-=2.;bar=vec2(.0050);}else{gap=vec2(.050);bar=vec2(.0050);}
    vec2 foot=max(vec2(fwidth(I.z),fwidth(I.w)),vec2(1e-5));
    bar=min(bar*foot/min(foot.x,foot.y),gap);
    vec2 line=max(bar,foot),off=abs(fract(g/gap+.5)-.5)*gap,far=smoothstep(vec2(.35),vec2(.60),foot/gap);
    vec2 on=mix(step(off,line*.5)*bar/line,bar/gap,far);
    vec2 a=mod(floor(gl_FragCoord.xy),4.),b=mod(a,2.),d=floor(a*.5);
    float turn=mod(b.x*2.+b.y*3.,4.)*4.+mod(d.x*2.+d.y*3.,4.);
    if(1.-(1.-on.x)*(1.-on.y)<(turn+.5)/16.)discard;
  }
  vec3 paint=H;
  if(kind==5||kind==10||kind==11)paint*=texture2D(print,I.zw).rgb;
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
    float up=clamp((q.y-.05)/2.45,0.,1.),fold=grain(vec3(q.x*7.,q.y*.8,1.)),worn=grain(q*vec3(10.,9.,10.))*.5+grain(q*27.)*.3+grain(q*70.)*.2;
    c=paint*mix(vec3(.29,.215,.17),vec3(.92,.745,.52),up)*(1.-.50*smoothstep(2.6,2.85,q.y))*(.88+.20*fold)*(.70+.60*worn);c=mix(c+vec3(.30,.32,.34)*(.55+.45*up),c,lit);
  }else{
    vec3 gap=room(q,n),light=warm(q,n,gap);
    // 入口から差す外光。床と、入口を向く面に届く。
    float door=exp(-.62*length(q.xz-vec2(279.9,64.6)));
    light+=mix(vec3(.80,.88,.98),vec3(.10,.09,.12),lit)*door*(.35+.45*max(0.,n.x)+.30*max(0.,n.y))*.95;
    vec3 white=tube(q,n);
    if(zone==1)light=vec3(.60,.565,.53)*gap.x*sqrt(gap.y)+light*.10+white;else light+=white*.62;
    if(kind==2){
      // 黒いゴム床。細かな粒と、奥の注文台の映り込み。
      float shade=.45+.55*gap.x;
      float dust=grain(vec3(q.xz*26.,3.)),speck=grain(vec3(q.xz*61.,7.)),worn=grain(vec3(q.xz*9.,11.));
      paint*=1.+.25*(dust-.5)+.12*(speck-.5)*(1.-smoothstep(.006,.016,length(fwidth(q.xz))))+.18*(worn-.5);
      // 奥ほど明るく、左の棚の際は投光器の影になる。境の仕切りの前は照り返しで明るい。
      c=paint*light*mix(2.85,1.66,smoothstep(274.1,276.0,q.x))*(1.-.33*exp(-9.*(q.z-63.32)*(q.z-63.32))*smoothstep(274.4,275.3,q.x))*(1.+.34*smoothstep(63.7,64.1,q.z)*smoothstep(274.6,275.4,q.x));
      vec3 r=reflect(-e,vec3(0.,1.,0.));float f=pow(1.-max(0.,e.y),4.);
      if(r.x<-.02){float t=(273.8-q.x)/r.x,y=q.y+t*r.y,v=q.z+t*r.z;c+=vec3(.52,.36,.21)*f*1.0*step(0.,t)*(1.-smoothstep(.85,1.15,y))*smoothstep(62.1,62.4,v)*(1.-smoothstep(63.8,64.1,v))*shade;}
      // 明るい境の仕切りは、すぐ手前の床ににじんで映る。
      if(r.z>.02){float t=(64.5-q.z)/r.z,y=q.y+t*r.y,s=q.x+t*r.x;c+=vec3(.86,.60,.33)*(.12+f)*step(0.,t)*exp(-1.5*t)*(1.-smoothstep(.75,1.05,y))*smoothstep(274.3,274.7,s)*(1.-smoothstep(277.1,277.6,s));}
      c+=mix(vec3(.55,.62,.70),vec3(.30,.24,.18),lit)*f*.10*shade;
    }else if(kind==1){
      // 銀の被覆。巻いた箔の折れが、灯と明るい壁と暗い屋根裏を交互に映す。
      float near=1.-smoothstep(.010,.030,wide*.5+length(fwidth(q))*.5);
      // I.z は管のまわり、I.w は管に沿う長さ。折れは管に沿って長い。大きな斑より、9mmほどの細かな皺を強く出す。写真では、手前の立上り（s 275.9 より手前）の皺が弱い。
      vec3 fold=crease(vec3(I.z*17.,I.w*7.5,1.)),fine=crease(vec3(I.z*110.,I.w*50.,5.)),m=normalize(n+fold*.6+fine*mix(.85,.30,smoothstep(275.6,275.9,q.x))*near),r=reflect(-e,m);
      float below=1.-smoothstep(-.9,.35,r.y),above=smoothstep(.35,.95,r.y),side=smoothstep(-.2,.9,r.x);
      c=paint*(vec3(.45,.335,.23)+vec3(.58,.48,.36)*below*(.62+.38*(1.-smoothstep(2.6,4.4,q.y)))+vec3(.24,.19,.13)*side)*(1.-.28*above)*(.55+.45*gap.y)*(.90+.22*max(0.,m.x));
      for(int i=0;i<${spots.length};i++){vec3 d=vec3(spot[i].x,spot[i].y+.1,spot[i].z)-q;float l=dot(d,d);c+=vec3(1.,.90,.74)*pow(max(0.,dot(r,d/sqrt(l))),40.)*3./(1.+.8*l);}
    }else{
      if(kind==6){
        // 木目。I.z は木目の向き、I.w は桟の番号。
        int axis=int(I.z+.5);vec3 a=axis==0?q.xyz:axis==1?q.zyx:q.yxz;
        float line=grain(vec3(a.x*2.6,a.y*64.,a.z*64.+I.w*5.)),fine=grain(vec3(a.x*9.,a.y*210.,a.z*210.));
        paint*=.80+.26*line+.12*fine;
        // 天板は幅35mmの集成材
        if(axis<2&&n.y>.7){float row=floor(a.z/.035),piece=floor(a.x/.42+hash3(vec3(row,3.,axis==0?1.:2.))*7.);paint*=.90+.20*hash3(vec3(row,piece,5.));}
      }
      if(kind>=13){
        // 菓子の袋と包み紙。揉んだ皺の明暗。
        float near=1.-smoothstep(.005,.016,length(fwidth(q)));vec3 bend=crease(q*31.)*1.25+crease(q*83.)*1.6*near;light*=1.42*max(.35,1.+dot(bend,vec3(.55,.80,.45)));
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
  gl_FragColor=vec4(haze(develop(c),P),1.);
}`
const head=`
varying vec3 P,N,H;
varying vec4 I;`
export const fragment=head+air+body
const cube=(data,[w,h,d],format)=>{const q=new T.Data3DTexture(data,w,h,d);q.format=format;q.minFilter=q.magFilter=T.LinearFilter;q.needsUpdate=true;return q}
export function surface(light,mobile){
 // 陰りを求めるまでは、どこも空いていて光が届くものとして描く。
 let open=[cube(new Uint8Array([0]),[1,1,1],T.RedFormat),cube(new Uint8Array([0,255]),[1,1,1],T.RGFormat)]
 const blank=new T.DataTexture(new Uint8Array([190,180,170,255]),1,1,T.RGBAFormat);blank.needsUpdate=true
 let atlas=null
 const material=new T.ShaderMaterial({
  uniforms:{...light.uniforms,print:wrap(blank),crowd:wrap(open[0]),reach:wrap(open[1]),pace:wrap(mobile?1.5:1),spot:wrap(spots.map((p,j)=>new T.Vector4(p[0],p[1]+P.F,p[2],power[j])))},
  vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide
 })
 material.name='P19 右棟の店'
 return {
  material,
  // 掲示の図は、店が見える距離に近づいた時に一度だけ描く。
  ready(){if(atlas||!material)return;atlas=prints(mobile);if(atlas)material.uniforms.print.value=atlas},
  shade({near,far}){const old=open;open=[cube(near.data,near.size,T.RedFormat),cube(far.data,far.size,T.RGFormat)];material.uniforms.crowd.value=open[0];material.uniforms.reach.value=open[1];material.uniformsNeedUpdate=true;for(const q of old)q.dispose()},
  dispose(){material.dispose();atlas?.dispose();blank.dispose();for(const q of open)q.dispose()}
 }
}
