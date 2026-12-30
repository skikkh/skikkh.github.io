// トルコ館脇の2台の材質と明かり。昼は会場と同じ日差しと影、夜は車内の灯の漏れ方を2025年7月20日公開の夕方の動画に合わせた。
// 灯具の型番と光束は未公表。写った明るさの比から近似している。
import * as T from './lib/three.module.min.js'
import {air,vert,varying,shade} from './light.js'
import {left,right,place} from './c11-truck-plan.js'

const n=v=>{const s=(+v).toFixed(4);return s.includes('.')?s:s+'.'}
const frame=car=>`vec4(${n(car.at[0])},${n(car.at[1])},${n(Math.cos(car.yaw))},${n(Math.sin(car.yaw))})`
// 光の置き場所。[車の座標]→館の局所座標
const spot=(car,x,y,z)=>{const [a,b]=place(car,x,z);return `vec3(${n(a)},${n(y)},${n(b)})`}

// 共通の影の計算をそのまま使い、名前だけ分ける。
const common=varying+air+shade.replace(/\blightAt\b/g,'sunAt')+`
uniform float captureFloor;
vec2 spin(vec2 a){return vec2(-.99398867*a.x-.10948301*a.y,.10948301*a.x-.99398867*a.y);}
vec2 unspin(vec2 a){return vec2(-.99398867*a.x+.10948301*a.y,-.10948301*a.x-.99398867*a.y);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);
}
float powerOn(){return max(night,after);}
vec2 inCar(vec2 p,vec4 car){p-=car.xy;return vec2(p.x*car.z-p.y*car.w,p.x*car.w+p.y*car.z);}
vec3 bulb(vec3 at,vec3 L,vec3 n,vec3 c,float reach){
 vec3 d=at-L;float q=dot(d,d);
 return c*(.30+.70*max(0.,dot(n,d)/sqrt(q+.0001)))/(1.+q/(reach*reach));
}
// 車内。左は白い蛍光灯、右は電球色の小さな灯。昼は窓からの空の明かりが加わる。
vec3 cabin(vec3 L,vec3 n){
 float day=1.-powerOn();
 if(L.x<0.){
  vec3 l=vec3(.27,.28,.275)+bulb(${spot(left,-.62,2.27,-1.08)},L,n,vec3(.80,.83,.80),1.15);
  return l+day*vec3(.16,.17,.18)*(1.-dusk*.6);
 }
 vec3 l=vec3(.115,.082,.046);float dim=mix(.58,1.,max(powerOn(),dusk*.6));
 l+=bulb(${spot(right,.62,2.30,-.42)},L,n,vec3(1.02,.70,.33),.80);
 l+=bulb(${spot(right,1.42,2.30,-1.02)},L,n,vec3(.92,.62,.28),.72);
 return l*dim+day*vec3(.10,.115,.13)*(1.-dusk*.6);
}
// 開いた窓から外へ漏れる明かり。昼は空の明るさに埋もれる。
vec3 leak(vec3 L,vec3 n){
 float on=mix(.10,1.,max(dusk*.45,powerOn()));
 vec3 a=bulb(${spot(left,.10,1.95,-.63)},L,n,vec3(.52,.54,.52),.95)*step(-.02,inCar(L.xz,${frame(left)}).x)*step(L.x,-1.);
 vec3 b=bulb(${spot(right,-.10,1.95,-.83)},L,n,vec3(.70,.48,.225),.95);
 b*=step(0.,L.x)*step(inCar(L.xz,${frame(right)}).x,.02);
 // 右の車の窓枠の見込みは、車内の灯を内側から受ける。
 if(L.x>0.&&L.y>1.38){
  vec2 k=inCar(L.xz,${frame(right)});float deep=min(k.x,min(-k.y,k.y+${n(right.wide)}));
  b+=(bulb(${spot(right,.62,2.30,-.42)},L,n,vec3(.82,.56,.265),.80)+bulb(${spot(right,1.42,2.30,-1.02)},L,n,vec3(.74,.50,.225),.72))*smoothstep(.002,.05,deep);
 }
 return (a+b)*on;
}
// 屋外の面が受ける光。会場の外壁と同じ空・照り返し・日差しの配分。
vec3 outside(vec3 L,vec3 n,vec3 N){
 vec3 sky=mix(vec3(.448,.554,.614),vec3(.344,.395,.574),dusk);
 sky=mix(sky,vec3(.124,.191,.336),after);
 vec3 l=sky+n.y*vec3(.13,.125,.105)+vec3(.167,.081,.027)*sat(-n.y);
 l+=vec3(.163,.151,.132)*(1.-after);
 // 館の黒い壁と赤い格子に囲まれて、壁側と奥ほど空が見えない。
 float open=mix(.64,1.,smoothstep(-.7,.5,n.z+.35*n.y))*mix(.80,1.,smoothstep(.2,2.6,L.z));
 l+=vec3(.150,.146,.138)*(1.-abs(n.y))*(1.-after);
 l*=open;
 l=mix(l,l*vec3(.114,.146,.219)*.6+vec3(.130,.117,.110)*(.75+.25*n.z),night);
 float q=dot(N,sun);
 vec3 key=mix(vec3(.596,.507,.411),vec3(.98,.67,.307),dusk)*(1.-after*.96)*(1.-night)*vec3(1.279,1.221,1.139);
 if(q>0.&&night<.5&&after<.98)l+=key*sunAt(P,N)*mix(q,sqrt(q),.492);
 return l+leak(L,n);
}
// 塗装に映る周り。空、館の黒い壁、手前の赤い管の列を実際の位置で当てる。
vec3 around(vec3 L,vec3 r){
 vec2 w=unspin(r.xz);
 vec3 up=atmosphere(vec3(w.x,max(r.y,.02),w.y));
 vec3 low=mix(vec3(.40,.41,.42),vec3(.036,.038,.045),powerOn());
 vec3 c=mix(low,up,smoothstep(-.06,.05,r.y));
 if(r.z<-.02){
  float t=-L.z/r.z;vec2 h=vec2(L.x+t*r.x,L.y+t*r.y);
  float wall=step(abs(h.x),6.37)*step(h.y,7.3)*step(0.,h.y);
  c=mix(c,mix(vec3(.040,.038,.044),vec3(.012,.012,.016),powerOn()),wall);
 }else if(L.z<2.72&&r.z>.02){
  float t=(2.84-L.z)/r.z,x=L.x+t*r.x,y=L.y+t*r.y;
  float a=max(fwidth(x)*6.25,.02),d=abs(fract(x*6.25)-.5);
  float bar=mix(1.-smoothstep(.20-a,.20+a,d),.42,smoothstep(.25,1.,a));
  float hung=smoothstep(.9,2.2,y)*step(y,8.)*step(2.,abs(x))*step(abs(x),8.3);
  c=mix(c,vec3(.36,.045,.075)*mix(1.,.16,powerOn()),bar*hung);
 }
 return c;
}
`
const start=`
 if(P.y<captureFloor)discard;
 vec2 q=spin(P.xz-vec2(13.76433969,-295.21321106));
 vec3 L=vec3(q.x,P.y,q.y);
 vec3 V=normalize(cameraPosition-P),N=normalize(toolNormal);
 if(dot(N,V)<0.)N=-N;
 vec2 m=spin(N.xz);
 vec3 n=vec3(m.x,N.y,m.y);
`
// 0赤い塗装 1白い塗装 2アルミ 3黒い樹脂とゴム 4運転席の暗いガラス 5灯火の樹脂 6車内の面 7車内の鋼 8光る面 9めっき 10紙と樹脂の箱
const surface=common+`
void main(){`+start+`
 float kind=floor(U.x),f=fract(U.x);
 vec3 base=col,extra=vec3(0.);
 float gloss=.04,rough=.5;
 if(kind<.5){gloss=.085;rough=.04;base*=.985+.03*vn(L.xy*2.3+L.zz);}
 else if(kind<1.5){gloss=.035;rough=.3;}
 else if(kind<2.5){gloss=.22;rough=.55;base*=.93+.10*vn(vec2(L.x*7.+L.z*5.,L.y*190.));}
 else if(kind<3.5){gloss=.022;rough=.8;base*=.92+.14*vn(L.xz*41.+L.yy*37.);}
 else if(kind<4.5){gloss=.075;rough=.0;}
 else if(kind<5.5){gloss=.055;rough=.1;base*=.88+.20*step(.5,fract(L.y*62.));}
 else if(kind<6.5){gloss=.03;rough=.4;}
 else if(kind<7.5){gloss=.34;rough=.3;base*=.94+.09*vn(vec2(L.x*160.,L.z*9.));}
 else if(kind>8.5&&kind<9.5){gloss=.42;rough=.15;}
 bool within=kind>5.5&&kind<7.5;
 vec3 light=within?cabin(L,n):outside(L,n,N);
 // 地面に近い下回りほど暗い。
 if(!within)light*=1.-.42*exp(-3.4*max(0.,L.y))*(1.-.5*abs(n.y));
 if(kind>7.5&&kind<8.5){gl_FragColor=vec4(haze(col*mix(.92,1.,powerOn()),P),1.);return;}
 float mu=max(0.,dot(N,V)),fres=pow(1.-mu,5.);
 vec2 v=spin(V.xz);
 vec3 r=reflect(-vec3(v.x,V.y,v.y),n);
 vec3 env=within?cabin(L,r)*.62:mix(around(L,r),light*.8,rough);
 vec3 result=base*light+(gloss+(1.-gloss)*fres*(1.-.6*rough)*.55)*env*(kind>1.5&&kind<2.5||kind>8.5&&kind<9.5||kind>6.5&&kind<7.5?col+.15:vec3(1.));
 // 塗装の日差しの照り。
 if(!within&&night<.5&&gloss>.04){
  vec3 h=normalize(sun+V);float k=max(0.,dot(N,h));
  if(k>.96&&dot(N,sun)>0.)result+=vec3(1.,.93,.80)*pow(k,mix(900.,120.,rough))*(1.-after)*1.2*sunAt(P,N);
 }
 gl_FragColor=vec4(haze(result,P),1.);
}`
const printed=common+`
uniform sampler2D map;
void main(){`+start+`
 vec4 t=texture2D(map,U);
 // 頂点色の赤が1を超える面は車内の灯を受ける掲示。
 float indoor=step(1.5,col.r);
 vec3 light=indoor>.5?cabin(L,n)*.55+outside(L,n,N)*.45:outside(L,n,N);
 vec3 tint=mix(col,col-1.,indoor);
 #ifdef INK
  if(t.a<.02)discard;
  gl_FragColor=vec4(haze(t.rgb*tint*light,P),t.a);
 #else
  gl_FragColor=vec4(haze(t.rgb*tint*light+.03*light,P),1.);
 #endif
}`
// 足元。昼は車体の下の暗がり、夜は窓から落ちる明かり。色は足し、影は掛ける。
const ground=common+`
void main(){
 if(P.y<captureFloor)discard;
 vec2 q=spin(P.xz-vec2(13.76433969,-295.21321106));
 vec3 L=vec3(q.x,0.,q.y);
 vec2 e=L.x<0.?inCar(L.xz,${frame(left)}):inCar(L.xz,${frame(right)});
 vec2 size=L.x<0.?vec2(${n(3.24)},${n(left.wide)}):vec2(${n(right.long)},${n(right.wide)});
 vec2 c=L.x<0.?vec2(-size.x*.5,-size.y*.5):vec2(size.x*.5,-size.y*.5);
 vec2 d=abs(e-c)-size*.5;
 float away=length(max(d,vec2(0.)))+min(max(d.x,d.y),0.);
 float dark=.62*(1.-smoothstep(-.34,.42,away));
 // 台座の丸い影。
 dark=max(dark,.42*(1.-smoothstep(.0,.07,length(L.xz-vec2(-4.77,2.70))-.13)));
 // 明かりは窓の前から2.5mで消し、面の端を見せない。
 float reach=distance(L.xz,L.x<0.?vec2(-4.45,1.80):vec2(4.32,1.76));
 vec3 lit=leak(L,vec3(0.,1.,0.))*powerOn()*vec3(.52,.51,.50)*(1.-smoothstep(.7,2.5,reach));
 float a=dark*U.y;
 gl_FragColor=vec4(lit*U.y*(1.-a),a);
}`
export function materials(light,map){
 const make=(fragmentShader,extra={},defines={})=>new T.ShaderMaterial({defines,uniforms:{...light.uniforms,...extra},vertexShader:vert,fragmentShader,vertexColors:true,side:T.DoubleSide})
 const solid=make(surface),sheet=make(printed,{map:{value:map}}),ink=make(printed,{map:{value:map}},{INK:1}),foot=make(ground)
 for(const m of [ink,foot]){m.transparent=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2}
 foot.premultipliedAlpha=true
 return {solid,sheet,ink,foot}
}
