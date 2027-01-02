import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {hallPosition} from './hall-p22-plan.js'
import {F1,F4,CEIL1,CEIL4,hall,landing,heidi,porthole,ball,atrium,ring,windows,room,cab,entry,counter,lamps} from './p22-cafe-plan.js'
import {shadeArea,castAt,noShade} from './p22-cafe-shade.js'
// 4階カフェの材質。U.x は材、U.y は場所（1 地上ホール、2 かご、3 踊り場、4 店内）。
// 膜は、2025年6月28日に貼られた青緑の日よけのある姿だけを再現する。日よけの前の透明一色の姿とは混ぜない。日よけは花弁の形で、間には透明な膜が残る。
const n=v=>v<0?`(${Number(v).toFixed(3)})`:Number(v).toFixed(3),v3=a=>`vec3(${a.map(n).join()})`,v2=a=>`vec2(${a.map(n).join()})`
const common=varying+air+`
uniform float captureFloor;
uniform vec4 lift;
const vec3 BC=${v3(ball.c)},AX=${v3(ring.axis)},UP=${v3(ring.up)};
const vec2 HOLE=${v2(atrium.c)};
const float BR=${n(ball.film)},CE=${n(CEIL4)},FL=${n(F4)};
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
vec3 local(vec3 p){vec2 q=p.xz-vec2(${n(hallPosition[0])},${n(hallPosition[2])});return vec3(dot(q,vec2(.667,.745)),p.y,dot(q,vec2(-.745,.667)));}
vec3 turn(vec3 a){return vec3(dot(a.xz,vec2(.667,.745)),a.y,dot(a.xz,vec2(-.745,.667)));}
float near(float x){return 1./(1.+x*x);}
`
// 日よけの花弁の模様。大小の円を並べ、重なった所は濃い葉形に、gap を引いて届かない所は透明な膜のままになる。返すのは 重なり・番号・花弁のある所。
const cloth=`
vec3 petals(vec2 p,float px,float gap){
  // 1段ごとに半分ずらして並べ、どの円も六つほどの隣と重ねる。大きさは場所でゆるく変える。
  p+=.34*(vec2(noise(p*.55+2.),noise(p*.55+31.))-.5)*2.;
  float a=9.,b=9.,id=0.,row=floor(p.y*1.1547);
  for(int j=-1;j<=1;j++){
    float r=row+float(j),sh=.5*mod(r,2.),col=floor(p.x-sh);
    for(int i=-1;i<=1;i++){
      vec2 c=vec2(col+float(i),r);float h=hash(c);
      vec2 o=vec2(c.x+.5+sh,(r+.5)/1.1547)+(vec2(h,hash(c+17.3))-.5)*.30;
      float d=length(p-o)-(.525+.135*hash(c+5.1)-gap);
      if(d<a){b=a;a=d;id=h;}else if(d<b)b=d;
    }
  }
  return vec3(1.-smoothstep(-px,px,b),id,1.-smoothstep(-px,px,a));
}
// 吹抜けの上の膜。灰色の丸い葉が、白い隙間を残して並ぶ。
vec2 leaves(vec2 p,float px){
  vec2 g=floor(p);float a=9.,b=9.,id=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec2 c=g+vec2(float(i),float(j));vec2 o=c+.5+(vec2(hash(c+3.7),hash(c+11.9))-.5)*.62;
    vec2 q=p-o;float t=hash(c+29.)*3.14;q=vec2(q.x*cos(t)+q.y*sin(t),q.y*cos(t)-q.x*sin(t))*vec2(1.12,.90);
    float d=length(q);if(d<a){b=a;a=d;id=hash(c+41.);}else if(d<b)b=d;
  }
  float w=.055+.04*id;
  return vec2(smoothstep(w-px,w+px,b-a)*(1.-smoothstep(.60-px,.60+px,a)),id);
}
// 球の向き d での膜。rgb は色、a は光を遮る割合。円窓の軸を極にして平らに開く。
vec4 film(vec3 d,float px,float on,vec3 ray){
  float ang=acos(clamp(dot(d,AX),-1.,1.));
  vec2 dir=vec2(d.x,dot(d,UP));float l=length(dir);
  vec2 p=dir/max(l,1.e-4)*ang*BR;
  float ph=abs(atan(dir.x,dir.y));
  bool top=ang>.52&&ph<.945;
  if(top){
    vec2 m=leaves(p*4.1,px*4.1);
    float wave=noise(p*vec2(2.1,.7)+3.)-.5;
    vec3 skyDay=mix(vec3(1.01,1.04,1.10),vec3(.88,.97,1.09),.5+.5*wave)*(.94+.10*dot(d,turn(sun)));
    vec3 leaf=mix(vec3(.545,.620,.750),vec3(.695,.765,.885),m.y)*(1.+.12*wave);
    vec3 day=mix(skyDay,leaf,m.x),dark=mix(vec3(.105,.120,.165),vec3(.215,.225,.245),m.x)*(1.+.3*wave);
    return vec4(mix(day,dark,on),.55*m.x);
  }
  // 日よけの花弁。上は重なりが密で、目の高さでは円窓の花弁の間が空き、横と下の膜は所々が空く。
  float tall=d.y*BR+BC.y-FL,side=smoothstep(.53,.60,ang),gap=mix(.31*smoothstep(1.62,1.02,tall)-.050*smoothstep(2.6,3.6,tall),.170-.13*smoothstep(2.9,3.7,tall),side);
  vec3 m=petals(p*4.35,px*4.35,gap);
  float low=smoothstep(.95,.10,tall),wave=noise(p*vec2(1.6,.9)+7.)-.5,fold=noise(p*vec2(9.,1.7))-.5;
  // 裾の近くに並ぶ草花の影絵。形は読めないので、小さな葉の密な重なりにとどめる。
  float bed=low*petals(p*11.+3.,px*11.,0.).x*step(.40,noise(p*3.1));
  vec3 lit=mix(vec3(.29,.62,.64),vec3(.50,.85,.88),sat(.52+.42*dot(d,turn(sun))+.38*wave));
  lit=mix(lit,vec3(.66,.92,.93),.28*smoothstep(.1,.45,fold));
  vec3 day=mix(lit,lit*vec3(.48,.725,.775),max(m.x,bed*.8)),dark=mix(vec3(.030,.105,.112),vec3(.052,.180,.186),m.x)*(1.+.5*fold);
  // 横と下の膜は、腰から目の高さで円窓より沈む。
  day*=1.-.17*side*smoothstep(2.1,1.3,tall);
  // 花弁の間は透明な膜だけで、外の明るさが見える。水平より上は明るい白、下は会場の緑がかった灰色（瑞席11・瑞訪05・瑞別02で読んだ色）。
  float bare=(1.-m.z)*(1.-bed);
  vec3 out4=mix(vec3(.43,.56,.505),vec3(.635,.800,.775),smoothstep(-.32,.08,ray.y))*(1.+.16*wave);
  day=mix(day,out4,bare);dark=mix(dark,vec3(.055,.070,.085),bare);
  return vec4(mix(day,dark,on),mix(.12,.60,max(m.x,bed*.8)));
}
// 日差しの筋。床や家具の一点から太陽へ戻り、最後に抜ける膜の模様で染める。
vec3 beamed(vec3 k,float blur){
  vec3 s=turn(sun);
  if(s.y<.05)return vec3(0.);
  vec3 o=k-BC;float b=dot(o,s),D=b*b-dot(o,o)+BR*BR;
  if(D<=0.)return vec3(0.);
  float t=sqrt(D)-b;if(t<=0.)return vec3(0.);
  vec3 q=k+s*t;
  if(k.y<CE){vec3 p=k+s*(CE-k.y)/s.y;if((CE-k.y)/s.y<t&&p.z<-9.65&&length(p.xz-HOLE)>${n(atrium.r)})return vec3(0.);}
  if((k.z+9.65)*(q.z+9.65)<0.){
    vec3 p=k+s*(-9.65-k.z)/s.z,r=p-BC;
    if(p.y>CE?p.x<1.27||p.x>6.30:dot(r,r)>BR*BR-.2)return vec3(0.);
  }
  if(q.z<-9.72&&q.y<15.)return vec3(0.);
  vec4 f=film(normalize(q-BC),blur,0.,s);
  bool top=dot(normalize(q-BC),AX)<.868&&f.b>f.r&&f.r>.45;
  return (top?vec3(.62,.57,.47):vec3(.17,.33,.29))*(1.-f.a);
}
`
const lampAt=[[2.6,-12.8],[5.3,-13.9],[8.3,-13.2],[8.7,-11.2],[1.4,-11.6],[4.4,-10.9]]
const opaque=common+shade+`
uniform sampler2D grain;
uniform sampler2D cafeShade;
${cloth}
// 遠くや斜めでは、画素の大きさに合う粗さの段を自分で選ぶ。分岐の中でも安定する。
vec4 shadeAt(vec2 p,float px){return textureLod(cafeShade,(p-${v2(shadeArea.slice(0,2))})/${v2(shadeArea.slice(2))},clamp(log2(max(px,.001)*float(textureSize(cafeShade,0).x)*${n(1/shadeArea[2])}),0.,4.));}
// 天井の明るさ。吹抜けの縁で最も明るく、離れるほど、また右の壁へ寄るほど沈む。壁との角は細く暗い。
float lid(vec2 p){
  float d=max(0.,length(p-HOLE)-${n(atrium.r)}),e=min(min(p.x-${n(room.u0)},${n(room.u1)}-p.x),p.y-${n(room.v0)});
  return 1./(1.+.115*d)*(1.-.26*exp(-max(0.,${n(room.u1)}-p.x)/1.3))*(1.-.24*exp(-max(0.,e)/.05));
}
vec3 roomLight(int at,vec3 k,vec3 m,float on){
  if(at==1){
    // 灯のほか、前面の縦材の間から昼の明かりが差す
    vec3 w=vec3(${n((hall.lit[0]+hall.lit[1])/2)},${n((hall.lit[2]+hall.lit[3])/2)},${n(hall.v1)})-k;float d=length(w);
    // 壁も扉も、目の高さより上ほど暗い（瑞訪03と瑞別01で、1.2mと2.4mの差が0.6〜0.8段）
    return (vec3(.86,.80,.80)*(.80+.16*m.y)+vec3(.62,.64,.66)*max(0.,dot(m,w/d))*near(d*.55)*(1.-on)
      +vec3(.30,.26,.24)*near(length(k.xz-vec2(-4.4,-10.9))*.62)*(.5+.5*abs(m.y)))*(1.08-.42*smoothstep(${n(F1+1.45)},${n(F1+2.85)},k.y));
  }
  if(at==2){float h=mod(k.y-FL+22.96,11.41);return vec3(1.02,.96,.93)*(.86+.12*m.y+.10*smoothstep(0.,2.2,h))*mix(.64+.40*smoothstep(.55,1.75,h),1.,abs(m.y));}
  if(at==3){
    vec3 slit=vec3(${n(landing.u1)},FL+.9,-10.72)-k;float d=length(slit),e=length(k.xz-vec2(-1.55,-10.0));
    return (vec3(.68,.62,.62)*(.80+.18*m.y)+vec3(.95,.90,.84)*near(e*1.25)*(.40+.62*exp(-(k.y-FL-1.5)*(k.y-FL-1.5)*3.3))*smoothstep(FL-2.,FL+.6,k.y))*(1.-.34*smoothstep(FL+1.1,FL+2.2,k.y))*(1.-(.10+.27*abs(m.z))*smoothstep(-1.9,-.75,k.x))
      +mix(vec3(.75,.95,.92),vec3(.75,.66,.52),on)*max(0.,dot(m,slit/d))*near(d*1.5)*.55;
  }
  // 係数は、9月の写真3枚（店の前寄り、右奥、左奥から）の同じ面の色を、同じ位置から計算した値と比べて決めた。
  float front=smoothstep(-11.9,-8.9,k.z),hole=length(k.xz-HOLE);
  float up=smoothstep(CE-.05,CE+.25,k.y),wellD=near(max(0.,hole-1.6)*.62);
  // 奥を向いた面には球の窓の明かりが直に届かない。前の右の壁は、瑞訪05で黄みを帯びて暗く、隅ほど沈む。
  float away=max(0.,-m.z);
  vec3 day=mix(vec3(.560,.610,.566),vec3(.550,.765,.758),front*(1.-(.80-.40*smoothstep(-9.3,-8.2,k.z))*away))*(.95+.05*m.y);
  day*=1.-away*(.20*smoothstep(-12.5,-9.5,k.z)-.20*smoothstep(-9.8,-8.6,k.z)+.30*smoothstep(9.85,10.35,k.x)*smoothstep(-11.,-10.1,k.z));
  day*=1.-.26*max(0.,m.z)*smoothstep(-15.2,-15.9,k.z)-.24*max(0.,-m.x)*smoothstep(9.6,10.4,k.x);
  // カウンターの厨房側は、向かいの窓と白い床の照り返しで明るい。厨房の床は作業台の陰で暗く、黄みを帯びる（瑞訪06）。
  day+=vec3(.165,.165,.165)*away*smoothstep(-12.3,-13.1,k.z)*(1.-smoothstep(6.2,7.4,k.x))*(1.-up);
  day*=mix(vec3(1.),vec3(.80,.755,.72),max(0.,m.y)*smoothstep(-13.9,-15.3,k.z)*(1.-smoothstep(5.8,6.8,k.x))*step(k.y,FL+.2));
  day=mix(day,mix(vec3(.780,.828,.798),vec3(.530,.805,.765),smoothstep(-9.70,-9.655,k.z))*(1.-.09*max(0.,-m.x)),up);
  day+=vec3(.105,.115,.105)*wellD*max(0.,.45+.55*m.y)*(1.-up);
  // 天井の面だけ
  float roof=smoothstep(.3,.9,-m.y)*(1.-up)*step(CE-.2,k.y),far=roof>0.?lid(k.xz):1.;
  day=mix(day,vec3(.725,.790,.735)*far,roof);
  vec3 toBall=vec3(BC.x,FL+1.9,-7.4)-k;float b=length(toBall);
  day+=vec3(.035,.105,.105)*(.25+.75*max(0.,dot(m,toBall/b)))*near(b*.34)*(1.-up*.6);
  ${windows.map(([a,b],i)=>`{vec3 w=vec3(${n((a+b)/2)},13.1,${n(room.v0)})-k;float d=length(w);day+=vec3(.68,.74,.82)*${n(i?.40:.24)}*max(0.,dot(m,w/d))*near(d*.62);}`).join('\n  ')}
  vec3 dark=vec3(.50,.45,.375)*(.86+.12*m.y);
  ${lampAt.map(([u,v])=>`{vec3 w=vec3(${n(u)},CE+.4,${n(v)})-k;float d=length(w);dark+=vec3(.42,.355,.26)*(.35+.65*max(0.,dot(m,w/d)))*near(d*.60);}`).join('')}
  dark=mix(dark,vec3(.40,.375,.33)*(1.15-.35*smoothstep(CE,CE+1.8,k.y)),up)*mix(1.,.55+.45*far,roof);
  return mix(day,dark,on);
}
// 光沢面に映る周りの明るさ
vec3 around(int at,vec3 k,vec3 ray,float on,float blur){
  if(at==1)return mix(vec3(.44,.03,.09),vec3(.62,.30,.30),smoothstep(.80,1.,ray.y));
  if(at==2)return mix(vec3(.42,.03,.08),vec3(.86,.62,.62),smoothstep(.35,.95,ray.y));
  if(at==3)return mix(vec3(.24,.02,.04),vec3(.70,.55,.50),smoothstep(.75,1.,ray.y));
  vec3 o=k-BC;float b=dot(o,ray),D=b*b-dot(o,o)+BR*BR;
  if(D>0.){
    vec3 q=k+ray*(sqrt(D)-b);bool open=q.z>-9.7;
    if(ray.y>.02&&k.y<CE){vec3 p=k+ray*(CE-k.y)/ray.y;open=p.z>-9.65||length(p.xz-HOLE)<${n(atrium.r)};if(!open&&q.z>-9.7&&q.y<CE)open=true;}
    if(open&&ray.y>-.05)return film(normalize(q-BC),blur,on,ray).rgb;
  }
  // 部屋を箱とみなし、当たった壁・床・天井の明るさを返す
  vec3 t=vec3(
    ((ray.x>0.?${n(room.u1)}:${n(room.u0)})-k.x)/(abs(ray.x)<.001?.001:ray.x),
    ((ray.y>0.?CE:FL)-k.y)/(abs(ray.y)<.001?.001:ray.y),
    ((ray.z>0.?${n(room.v1)}:${n(room.v0)})-k.z)/(abs(ray.z)<.001?.001:ray.z));
  t=max(t,vec3(0.));
  float far=min(t.x,min(t.y,t.z));vec3 h=k+ray*far,day=vec3(.42,.47,.44),dark=vec3(.36,.32,.265);
  if(t.y<=far){
    if(ray.y>0.){float c=lid(h.xz);day=vec3(.64,.70,.645)*c;dark=vec3(.40,.36,.30)*(.55+.45*c);}
    else{day=mix(vec3(.52,.59,.555),vec3(.55,.74,.72),smoothstep(-11.9,-8.9,h.z));dark=vec3(.42,.38,.315);}
  }else if(t.z<=far){
    if(ray.z<0.){
      float w=0.;day=vec3(.35,.40,.365);dark=vec3(.33,.295,.24);
      ${windows.map(([a,b])=>`w=max(w,step(${n(a)},h.x)*step(h.x,${n(b)}));`).join('')}
      w*=step(${n(12.41)},h.y);day=mix(day,vec3(.82,.88,.95),w);dark=mix(dark,vec3(.10,.12,.16),w);
    }
  }else if(ray.x>0.){
    float w=step(12.68,h.y)*step(h.y,13.49)*step(-13.17,h.z)*step(h.z,-11.38);
    day=mix(day,vec3(.18,.21,.235),w);dark=mix(dark,vec3(.12,.13,.14),w);
  }else day=vec3(.49,.555,.52);
  return mix(day,dark,on);
}
// つやのある赤い塗りに映る、明るい開口。地上は前面の縦材の隙間、4階は扉の細い窓。r は面の粗さ。
float span(float x,float a,float b,float w){return clamp(min(x+w,b)-max(x-w,a),0.,2.*w)/(2.*w);}
vec3 gleam(int at,vec3 k,vec3 ray,float cosine,float r,float on){
  float f=.04+(r>.03?.30:.96)*pow(1.-(r>.3?max(cosine,.34):cosine),5.);
  if(at==1&&ray.z>.02){
    float t=(${n(hall.v1)}-k.z)/ray.z,w=.004+r*max(0.,t);vec3 p=k+ray*t;
    float gap=mix(1.-.84*smoothstep(.20,.34,abs(fract(p.x/.129)-.5)),.76,smoothstep(.02,.07,w))*(1.-.85*(1.-smoothstep(.025+w,.045+w,abs(p.y-${n(hall.lit[4])})))/(1.+w*12.));
    return t<.05?vec3(0.):vec3(10.2,11.,11.2)*(1.-on)*f*gap*span(p.x,${n(hall.lit[0])},${n(hall.lit[1])},w)*span(p.y,${n(hall.lit[2])},${n(hall.lit[3]+.5)},w);
  }
  if(at==3&&ray.x>.02){
    float t=(${n(heidi.u)}-k.x)/ray.x,w=.004+r*max(0.,t);vec3 p=k+ray*t;
    return t<.02?vec3(0.):mix(vec3(9.6,10.,9.6),vec3(3.4,2.7,1.9),on)*f*span(p.z,${n(heidi.slit[0])},${n(heidi.slit[1])},w)*span(p.y,${n(F4+heidi.slit[2])},${n(F4+heidi.slit[3])},w*1.5);
  }
  return vec3(0.);
}
float seam(float x,float width){float w=fwidth(x)+.0001;return (1.-smoothstep(width*.32,width+w,abs(fract(x+.5)-.5)))*width/(width+w*.52);}
// 7つの棒で数字を出す。昇降機の橙の表示。
float digit(vec2 p,float d){
  int k=int(d+.5);float s=0.;
  vec2 q=p-vec2(.5,.5);
  bool a=k!=1&&k!=4,b=true,c=k!=2,e=k==2,f=k==4,g=k!=1;
  float w=.085;
  #define BAR(lit,mx,my,hx,hy) if(lit){vec2 r=abs(q-vec2(mx,my))-vec2(hx,hy);s=max(s,1.-smoothstep(0.,.03,max(r.x,r.y)));}
  BAR(a,0.,.36,.24,w*.5) BAR(b,.24,.18,w*.7,.18) BAR(c,.24,-.18,w*.7,.18) BAR(a,0.,-.36,.24,w*.5) BAR(e,-.24,-.18,w*.7,.18) BAR(f,-.24,.18,w*.7,.18) BAR(g,0.,0.,.24,w*.5)
  return s;
}
void main(){
  if(P.y<captureFloor)discard;
  int kind=int(U.x+.5),at=int(U.y+.5);
  vec3 k=local(P),eye=normalize(cameraPosition-P),nn=normalize(toolNormal);
  if(dot(nn,eye)<0.)nn=-nn;
  vec3 m=turn(nn),e=turn(eye);
  float on=max(night,smoothstep(.023,.79,after)),dist=distance(cameraPosition,P),edge=pow(1.-abs(dot(nn,eye)),4.);
  if(kind==${20}){
    // 上段に向き、下段に階。暗い窓の中だけが光る。
    vec2 q=vec2((U.x-20.)/.4,fract(U.y*.1)/.9);float which=floor(U.y*.1);vec3 c=vec3(.014,.012,.013);
    float hit=0.;
    if(which>1.5)hit=digit(q*vec2(1.25,1.1)-vec2(.12,.05),lift.x);
    else{
      hit=digit(vec2(q.x*1.3-.15,(q.y-.30)/.32),lift.x)*step(.30,q.y)*step(q.y,.62);
      if(abs(lift.y)>.5){vec2 r=vec2(q.x-.5,(q.y-.80)*3.2*sign(lift.y));hit=max(hit,step(abs(r.x),.10)*step(abs(r.y),.42)+step(0.,r.y)*step(abs(r.x),.42-r.y));}
    }
    gl_FragColor=vec4(haze(c+vec3(1.25,.42,.07)*min(1.,hit),P),1.);return;
  }
  if(kind==11){
    // 屋外の木の縦材。外装と同じ縦目・同じ受光で、扉を閉じたとき継ぎ目を目立たせない。
    float t=abs(nn.y)>.63?k.x+k.z:k.x,wall=1.-.281*seam(t/.129,.101),wood=texture2D(grain,vec2(t*1.85,k.y*.159)).r;
    float light=(on>.999?0.:lightAt(P,nn))*max(0.,dot(nn,sun)),level=.516+.133*nn.y+.436*light;
    vec3 base=mix(vec3(.966,.987,1.),vec3(1.01,.901,.756),dusk);
    vec3 day=vec3(.263,.221,.192)*base*level*wall*(.69+.623*wood),dark=vec3(.058,.048,.043)*wall;
    gl_FragColor=vec4(haze(mix(day,dark,on),P),1.);return;
  }
  vec3 light=roomLight(at,k,m,on),ray=reflect(-e,m);
  float px=length(fwidth(k))*.7,high=k.y-FL;
  // 床に落ちる影は家具の下と壁際で濃い。低い部材も、その場所の影を高さに応じて受ける。
  vec4 under=at==4&&high<.9&&kind!=2&&kind!=4&&kind!=18?shadeAt(k.xz,px):vec4(1.,0.,0.,0.);
  light*=kind==6?under.r:mix(1.,mix(under.r,1.,smoothstep(0.,.85,high)),.6);
  // 昼の色の片寄り。上の白い膜と横の青緑の膜の届き方が面ごとに違うぶんを、写真3枚（瑞訪05・07・08）で同じ向きに出た比で補う。
  if(at==4){
    vec3 hue=kind==5?vec3(1.12,.93,1.01):kind==6?mix(vec3(1.),vec3(1.16,.955,.965),smoothstep(-11.9,-8.9,k.z)):kind==0&&abs(m.y)<.3&&high<2.2?vec3(1.09,.970,.955):vec3(1.);
    // 椅子の殻の裏は、明るい床からの照り返しを受ける。脚の金属も写真3枚とも計算より明るい。
    if(kind==15)hue*=1.+.46*smoothstep(.25,.9,-m.y);
    if(kind==10)hue*=1.+.30*(1.-abs(m.y));
    if(kind==5)hue*=1.+.34*max(0.,-m.y);
    light*=mix(hue,vec3(1.),on);
  }
  vec3 c=col*light;
  // 直射は店内だけ。夜と曇りの時刻では消える。
  vec3 direct=vec3(0.);
  if(at==4&&on<.6&&kind!=2&&kind!=4&&kind!=18&&kind!=1&&kind!=14){
    float face=max(0.,dot(m,turn(sun)));
    if(face>.02)direct=beamed(k,.035+px)*face*(1.-on/.6)*mix(vec3(1.),vec3(1.,.80,.58),dusk)*.80;
    if(kind==6&&face>.02){
      // 天板と座面は日差しを通さない。それぞれの高さだけ太陽の側へ戻して、床の点の上にあるかを見る。
      vec3 s=turn(sun);vec2 slip=s.xz/max(.08,s.y);
      direct*=(1.-.92*shadeAt(k.xz+slip*${n(castAt[0])},px).g)*(1.-.92*shadeAt(k.xz+slip*${n(castAt[1])},px).b)*(1.-.80*shadeAt(k.xz+slip*${n(castAt[2])},px).a);
    }
  }
  if(kind==1)c=col*mix(at==4?.86:1.,1.12,on);
  else if(kind==2||kind==4){
    vec3 d=normalize(k-BC);
    if(kind==2&&dot(k-BC,AX)>3.985)discard;
    c=film(d,px,on,-e).rgb;
    // 張った膜の細い照り。夜は店内の灯が映る。
    vec3 half0=normalize(e+vec3(.1,.9,-.35));
    c+=mix(vec3(.16),vec3(.20,.17,.12),on)*pow(max(0.,dot(m,half0)),46.)+edge*.05;
  }else if(kind==5){
    // 管の丸み。見る人に向いた所が明るく、縁へ回るほど沈む。
    float front=max(0.,dot(m,e));
    c=col*light*(.81+.44*front*front)*(.96+.05*m.y)+col*direct*.8;c+=.07*pow(max(0.,dot(ray,normalize(vec3(.1,.9,.3)))),18.);
  }else if(kind==6){
    vec3 mirror=around(at,k,ray,on,.10);
    float fres=.055+.60*pow(1.-max(0.,dot(m,e)),4.);
    c=col*(light+direct*1.05)*(.985+.03*noise(k.xz*2.3));c=mix(c,mirror,fres);
  }else if(kind==7){
    c=col*(light+direct*1.1);c=mix(c,around(at,k,ray,on,.05),.05+.45*edge);c+=.16*pow(max(0.,dot(ray,normalize(vec3(.05,1.,.2)))),40.)*light;
    c+=gleam(at,k,ray,max(0.,dot(m,e)),.012,on);
  }else if(kind==8){
    float g=noise(vec2(k.x+k.z,k.y)*vec2(3.1,2.3))+.5*noise(vec2(k.x-k.z,k.y)*41.);
    c=col*light*(.94+.08*g)+col*direct;c+=light*.035*edge;c+=gleam(at,k,ray,max(0.,dot(m,e)),.36,on)*(at==1?.45:1.);
    // 盤と関係者用の扉の間は、灯で白っぽくなる。かごの壁は天井の灯の下だけ白っぽい（瑞訪03と瑞別01）
    if(at==1)c+=vec3(.035,.105,.085)*max(0.,m.z)*exp(-(k.x+3.45)*(k.x+3.45)*1.1)*(1.-smoothstep(${n(F1+1.1)},${n(F1+2.4)},k.y));
    if(at==2)c+=vec3(0.,.15,.10)*smoothstep(1.55,2.2,mod(k.y-FL+22.96,11.41));
  }else if(kind==9){
    float g=noise(k.xz*7.)*.5+noise(k.xz*23.)*.3+noise(k.xz*71.)*.2;
    c=col*light*(.80+.38*g);c=mix(c,around(at,k,ray,on,.1),.03+.30*edge);
    // 樹脂の床。芯の鋭い映り込みと、周りのにじみ（瑞訪04の細窓の映り方から）
    float face=max(0.,dot(m,e));c+=.28*gleam(at,k,ray,face,.012,on)+.62*gleam(at,k,ray,face,.05,on)+.95*gleam(at,k,ray,face,.30,on);
  }else if(kind==10){
    // 縦目のある金属
    float brush=.5+.5*noise(vec2((k.x+k.z)*260.,k.y*5.));
    c=mix(col*light*(.74+.12*brush),around(at,k,ray,on,.12),at==4?.55:mix(.42,.80,max(0.,m.y)))+.05*edge;
  }else if(kind==12)c=col*(light+.4)+around(at,k,ray,on,.1)*(.030+.16*edge);
  else if(kind==13)c=col*(light*1.05+direct*1.4)+.02;
  else if(kind==14){
    // 掛かっている大型画面。写真では暗く、向かいの明るさがぼけて映る。
    // 下から上へ明るくなる濃さと青みは、写真（瑞訪07）の画面の中を縦横に読んだ値。
    float g=noise(k.zy*vec2(1.6,4.)+vec2(0.,3.)),wave=smoothstep(12.75,13.40,k.y);
    c=mix(vec3(.150,.180,.200),vec3(.225,.265,.315),wave)*(.90+.20*g)*mix(1.,.45,on);c=mix(c,around(at,k,ray,on,.4),.04+.60*pow(1.-max(0.,dot(m,e)),5.));
  }else if(kind==15){
    c=col*(light+direct);c=mix(c,around(at,k,ray,on,.14),.035+.30*edge);
  }else if(kind==16){
    float g=noise(vec2(k.x*9.+k.z*7.,k.y*60.));c=col*(light+direct)*(.86+.22*g)*(.92+.11*m.y);
  }else if(kind==22){
    // 卓の天板。つやがあり、低い目線では向こうの膜や壁がそのまま映る（瑞訪05と08で、同じ卓の色が背景の色と揃う）。
    c=mix(col*(light+direct),around(at,k,ray,on,.06),.04+.92*pow(1.-max(0.,dot(m,e)),5.));
  }else if(kind==17){
    // 縦材ごしの外光
    float s=smoothstep(.20,.34,abs(fract(k.x/.129)-.5)),bar=1.-smoothstep(.025,.045,abs(k.y-${n(hall.lit[4])}));
    vec3 out3=mix(mix(vec3(.55,.62,.55),vec3(.90,.93,.96),smoothstep(.5,2.1,k.y)),vec3(.10,.085,.07),on);
    c=mix(vec3(.10,.055,.045),out3,(1.-s)*(1.-bar*.85));
  }else if(kind==18)c=mix(vec3(1.02,1.03,1.0),vec3(1.20,1.10,.90),on);
  else if(kind==19){
    float r=length(vec2(k.x-${n(porthole.u)},k.y-${n(F4+porthole.y)}))/${n(porthole.r)};
    c=mix(vec3(1.,1.02,1.0),vec3(.15,.19,.24),on)*(1.-.10*r*r);
  }else if(kind==21){
    // 押しボタン。押した階と、呼んだ側だけ橙に灯る。
    float lit=col.x<1.5?(col.x<.5?lift.z:lift.w):col.x<8.?step(abs(col.x-3.-(lift.y>.5?4.:lift.y<-.5?1.:-9.)),.3):0.;
    c=mix(vec3(.030,.030,.034)+.05*edge,vec3(1.15,.45,.08),lit*(col.x<1.5?.85:.55));
  }else c+=col*direct;
  gl_FragColor=vec4(haze(max(c,vec3(0.)),P),1.);
}`
// 後ろの窓と扉の細窓。景色は実際の会場をそのまま見せ、ガラスの映り込みだけ重ねる。
const clear=common+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=normalize(cameraPosition-P),nn=normalize(toolNormal);if(dot(nn,eye)<0.)nn=-nn;
  float on=max(night,smoothstep(.023,.79,after)),edge=pow(1.-abs(dot(nn,eye)),4.);
  // 膜に沿う鉄骨の影の帯。濃さは頂点の色で渡す。
  if(U.x>${n(31.5)}){gl_FragColor=vec4(haze(mix(vec3(.13,.27,.29),vec3(.010,.034,.038),on),P),col.x);return;}
  vec3 c=mix(vec3(.70,.82,.84),vec3(.40,.34,.26),on)*col;
  gl_FragColor=vec4(haze(c,P),.075+.42*edge+.05*on);
}`
const print=common+`
uniform sampler2D sheet;
void main(){
  if(P.y<captureFloor)discard;
  vec4 t=texture2D(sheet,U);
  if(t.a<.02)discard;
  float on=max(night,smoothstep(.023,.79,after));
  vec3 k=local(P);
  float level=k.y<4.?.86:k.x<-.2?.78:mix(.80,.72,on);
  gl_FragColor=vec4(haze(t.rgb*col*level,P),t.a);
}`
export function cafeLooks(light){
  const lift={value:new T.Vector4(1,0,0,0)}
  const make=(fragmentShader,extra={},more={})=>new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,fragmentShader,uniforms:{...light.uniforms,lift,...more},...extra})
  const thin={transparent:true,depthWrite:false,allowOverride:false,forceSinglePass:true}
  const blank=noShade(),shadeMap={value:blank}
  return {lift,shadeMap,blank,solid:make(opaque,{},{cafeShade:shadeMap}),clear:make(clear,thin),print:map=>make(print,thin,{sheet:{value:map}})}
}
export const shaders={opaque,clear,print}
