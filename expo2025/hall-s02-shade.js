// S02 館内だけの材質。木、床の映り込み、手織り、三面の投影、透明板。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {frame,axis,hall,deck} from './hall-s02-plan.js'

const f=x=>{const s=String(+x.toFixed(6)),v=s.includes('.')?s:s+'.';return x<0?'('+v+')':v}
const common=`
uniform float captureFloor,sequence;
uniform vec3 screenGlow;
// 会場の仕上げは表示値を受け取る。館内は線形で照らし、出力時だけ表示値へ直す。
vec3 shown(vec3 c){return pow(max(c,vec3(0.)),vec3(.4545));}
float hash1(float p){return fract(sin(p*127.1)*43758.5453);}
float hash2(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float smoothNoise(vec2 p){
  vec2 i=floor(p),v=fract(p);v=v*v*(3.-2.*v);
  return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),v.x),mix(hash2(i+vec2(0.,1.)),hash2(i+1.),v.x),v.y);
}
float cloudy(vec2 p){
  float s=0.,k=.5;
  for(int i=0;i<4;i++){s+=k*smoothNoise(p);p=mat2(1.62,1.18,-1.18,1.62)*p+3.1;k*=.5;}
  return s;
}
vec3 toRoom(vec3 p){vec2 d=p.xz-vec2(${f(frame.x)},${f(frame.z)});return vec3(d.x*${f(frame.nz)}-d.y*${f(frame.nx)},p.y,d.x*${f(frame.nx)}+d.y*${f(frame.nz)});}
vec3 turnRoom(vec3 n){return vec3(n.x*${f(frame.nz)}-n.z*${f(frame.nx)},n.y,n.x*${f(frame.nx)}+n.z*${f(frame.nz)});}
vec2 onAxis(vec2 q){vec2 d=q-vec2(${f(axis.a)},${f(axis.c)});return vec2(d.x*${f(axis.sa)}+d.y*${f(axis.sc)},-d.x*${f(axis.sc)}+d.y*${f(axis.sa)});}
float dayShare(){return 1.-.94*max(night,smoothstep(.02,.8,after));}
// 三面の投影、壁際の橙の線灯、架構内の線灯、入口の外光を同じ式で各部材へ配る。
vec3 received(vec3 q,vec3 n){
  float rearward=smoothstep(-2.6,-5.2,q.z);
  float high=exp(-pow(max(0.,abs(q.y-2.8)-1.5)/1.5,2.));
  float dl=max(q.x-${f(hall.left)},0.),dr=max(${f(hall.right)}-q.x,0.),db=max(q.z-${f(hall.rear)},0.);
  vec2 st=onAxis(q.xz);
  float under=smoothstep(2.62,1.7,abs(st.y))*smoothstep(-.7,.5,st.x)*smoothstep(13.1,12.,st.x)*smoothstep(5.05,4.5,q.y);
  float open=1.-.62*under;
  vec3 e=vec3(.112,.108,.116);
  e+=screenGlow*open*high*rearward*(.74*sat(.36-.64*n.x)/(1.+.21*dl*dl)+.74*sat(.36+.64*n.x)/(1.+.21*dr*dr)+.66*sat(.36-.64*n.z)/(1.+.14*db*db));
  float low=max(0.,q.y-${f(deck)});
  float edge=min(min(dl,dr),db);
  e+=vec3(1.45,.67,.155)*rearward*exp(-edge*2.7-low*2.5);
  // 梁上の布で拡がる暖色。床へは弱く、上段の布と柱へ強く届く。
  e+=vec3(1.04,.79,.5)*under*(.42+.36*smoothstep(1.2,3.6,q.y)+.2*n.y);
  vec3 spot=vec3(6.25,5.7,-2.75)-q;
  float r2=dot(spot,spot);
  e+=vec3(1.5,1.24,.96)*sat(dot(n,spot)/sqrt(r2))*exp(-pow(max(0.,abs(st.y)-1.7)/1.2,2.))*smoothstep(4.6,1.7,st.x)*6.4/(3.+r2);
  // 前室の壁灯（赤い壁の解説文、左の掛け具）と、床版の縁の下の線灯。
  e+=vec3(.63,.55,.49)*sat(-n.z)*smoothstep(-3.6,-2.2,q.z)*exp(-pow((q.x-3.75)/2.1,2.)-pow((q.y-1.75)/1.5,2.));
  vec3 rack=q-vec3(1.05,2.3,-3.55);
  e+=vec3(1.1,.79,.56)*exp(-dot(rack,rack)*.85);
  vec3 stall=q-vec3(10.3,2.1,-3.3);
  e+=vec3(.5,.42,.33)*exp(-dot(stall,stall)*.55);
  float skirt=abs(abs(st.y)-2.66);
  e+=vec3(1.05,.52,.14)*exp(-skirt*5.-max(0.,q.y-.1)*7.)*smoothstep(-1.2,-.8,st.x)*smoothstep(2.9,2.3,st.x);
  float lane=smoothstep(4.5,5.4,q.x)*smoothstep(10.4,9.5,q.x);
  e+=dayShare()*vec3(1.05,1.12,1.18)*(lane*exp(min(0.,q.z+1.6)*.72)*(.36+.44*sat(n.z)+.2*sat(n.y)));
  return e;
}
// 投影は会期の場面を写し取らず、色面、水、湖と山、天文の四つを独自の静止画として描く。
const vec3 orange=vec3(.83,.125,.045),teal=vec3(.095,.28,.32),slate=vec3(.215,.3,.33),leaf=vec3(.125,.365,.03),earth=vec3(.16,.09,.058),straw=vec3(.67,.6,.12),wine=vec3(.3,.006,.022),plum=vec3(.34,.006,.13);
vec3 water(vec2 p){
  float lift=.5*cloudy(p*vec2(.21,.37)+vec2(2.,.4));
  float current=cloudy(vec2(p.x*.62+lift*2.1,p.y*2.5-p.x*.19));
  float streak=cloudy(vec2(p.x*5.1+lift*3.,p.y*.72));
  float fall=smoothstep(.43,.62,smoothNoise(vec2(p.x*.24+7.3,.4)));
  vec3 c=mix(vec3(.012,.105,.22),vec3(.075,.42,.46),smoothstep(.1,2.9,p.y+.8*current));
  c+=vec3(.41,.51,.52)*pow(sat(current*1.27),4.);
  vec3 foam=mix(vec3(.065,.31,.39),vec3(.77,.93,.96),smoothstep(.31,.67,streak*.82+.16*p.y/3.2));
  c=mix(c,foam,fall*smoothstep(.12,.85,p.y+.35*current));
  float crest=cloudy(vec2(p.x*3.7+lift*5.,p.y*9.-p.x*.8)),spray=cloudy(p*vec2(17.,11.)+lift*4.);
  c+=vec3(.31,.39,.4)*(1.-fall)*pow(sat(crest*1.5-.18),5.)*(.35+spray)*smoothstep(3.1,.6,p.y);
  c*=.83+.36*spray;
  c=mix(c,vec3(.83,.94,.95),fall*smoothstep(.7,.0,p.y)*smoothstep(.35,.62,current));
  return c;
}
float ridge(float x){return .5*smoothNoise(vec2(x*.31,.3))+.27*smoothNoise(vec2(x*.83,4.))+.14*smoothNoise(vec2(x*2.3,9.))+.06*smoothNoise(vec2(x*6.7,2.))+.03*smoothNoise(vec2(x*18.,5.));}
vec3 lake(vec2 p){
  float cloudShape=cloudy(vec2(p.x*.38,p.y*.83)+vec2(1.7,3.));
  vec3 c=mix(vec3(.55,.75,.9),vec3(.115,.31,.62),smoothstep(1.2,3.2,p.y));
  c=mix(c,vec3(.88,.92,.95),smoothstep(.45,.73,cloudShape));
  float far=1.05+1.75*ridge(p.x+4.),shore=.89;
  if(p.y<far){
    float face=cloudy(vec2(p.x*2.7+p.y*1.1,p.y*3.3-p.x*.5));
    float cover=smoothstep(.35,.62,face+.23*(p.y-1.5));
    c=mix(mix(vec3(.115,.16,.215),vec3(.27,.285,.3),face),vec3(.86,.92,.965),cover);
  }
  float hill=.72+.62*ridge(p.x*1.7+31.);
  if(p.y<hill){float grass=cloudy(p*vec2(5.1,8.));c=mix(vec3(.075,.15,.035),vec3(.31,.42,.105),grass);}
  if(p.y<shore&&p.y<hill-.12){
    float wave=smoothNoise(vec2(p.x*3.1,p.y*28.));
    c=mix(vec3(.045,.27,.33),vec3(.16,.52,.55),p.y)+.075*wave;
  }
  float bank=.18+.35*ridge(p.x*2.1+80.);
  if(p.y<bank)c=mix(vec3(.06,.115,.022),vec3(.28,.355,.07),cloudy(p*vec2(9.,15.)));
  return c;
}
vec3 stars(vec2 p){
  vec3 c=mix(vec3(.012,.01,.05),vec3(.21,.03,.26),smoothstep(.38,.7,cloudy(p*1.15)));
  c+=vec3(.9,.33,.55)*exp(-7.*dot(fract(p*.5)-.5,fract(p*.5)-.5))*.6;
  vec2 g=p*13.;float s=hash2(floor(g));
  return c+vec3(1.,.93,.85)*step(.9,s)*smoothstep(.19,.02,length(fract(g)-.5));
}
vec3 desert(vec2 p){
  float r=.9+.7*ridge(p.x*1.4+11.);
  return p.y>r?mix(vec3(.94,.72,.36),vec3(.13,.31,.62),smoothstep(r,3.2,p.y)):mix(vec3(.31,.135,.055),vec3(.66,.37,.17),cloudy(p*vec2(2.,5.)));
}
// 縦の帯と色面。境界は写真と同じく縦横だけで、斜めの切替は使わない。
vec3 tiles(vec2 p,float set){
  float column=floor(p.x/1.18),shift=.3*(hash1(column+set*17.)-.5);
  float x=p.x-column*1.18;
  float split=.67+shift,band=x<split?0.:1.,key=column*2.+band+set*91.;
  float wide=mix(split,1.18-split,band),lx=band<.5?x:x-split;
  float rows=2.+floor(hash1(key*1.9)*3.);
  float cell=floor(p.y/3.2*rows),pick=hash1(key*3.7+cell*13.1);
  vec2 q=vec2(p.x*.86+cell*7.,mod(p.y,3.2/rows)*(rows*.71));
  if(lx<.045&&hash1(key*7.)>.4)return vec3(.92,.94,.94);
  if(hash1(key*5.3)<.17&&wide<.72)return vec3(.86,.89,.895);
  if(set<.5){
    if(pick<.2)return water(q+vec2(3.,0.));
    if(pick<.33)return lake(q);
    if(pick<.44)return vec3(.9,.925,.925);
    if(pick<.56)return orange;if(pick<.66)return slate;if(pick<.76)return leaf;
    if(pick<.85)return teal;if(pick<.92)return earth;return straw;
  }
  if(pick<.2)return stars(q);if(pick<.35)return desert(q);
  if(pick<.48)return vec3(.88,.9,.9);if(pick<.62)return wine;if(pick<.74)return plum;
  if(pick<.83)return vec3(.71,.5,.035);if(pick<.92)return vec3(.115,.09,.21);return vec3(.72,.16,.035);
}
vec3 programme(vec2 p,float which){
  if(which<.5)return tiles(p,0.);
  if(which<1.5)return water(p);
  if(which<2.5)return lake(p);
  return tiles(p,1.);
}
vec3 projection(vec2 p){
  float a=floor(sequence),k=smoothstep(.9,1.,fract(sequence));
  vec3 c=programme(p,a);
  if(k>0.)c=mix(c,programme(p,mod(a+1.,4.)),k);
  return c;
}
// 床への映り込みは室内面との交点を求め、投影の低い空間周波数だけを使う。
vec3 mirrorOf(vec3 q,vec3 ray){
  vec3 inv=1./(ray+sign(ray)*1.e-4+step(abs(ray),vec3(1.e-6))*1.e-4);
  float side=(ray.x<0.?${f(hall.left)}-q.x:${f(hall.right)}-q.x)*inv.x,back=ray.z<0.?(${f(hall.rear)}-q.z)*inv.z:60.;
  float t=min(side,back);
  vec3 h=q+ray*t;
  float seen=smoothstep(.85,1.6,h.y)*smoothstep(4.85,4.,h.y)*smoothstep(${f(hall.screen+.5)},${f(hall.screen-.9)},h.z);
  float mark=side<back?h.z:h.x+40.;
  vec3 warm=vec3(1.35,.61,.13)*smoothstep(.34,.0,abs(h.y-.33))*smoothstep(-3.4,-4.4,h.z);
  return screenGlow*seen*(.74+.55*smoothNoise(vec2(mark*.8,h.y*.7)))+warm;
}
float knit(float x,float width){float p=fwidth(x)/width;return 1.-smoothstep(.35,.95,p);}
vec3 lumber(vec2 g,vec3 c,float block){
  float row=floor(g.y/block),h=hash1(row*1.31);
  float piece=floor((g.x+h*.61)/(.29+.37*hash1(row+4.))),tone=hash2(vec2(row,piece));
  float fade=knit(g.y,block);
  float fibre=smoothNoise(vec2(g.x*3.2+tone*31.,g.y*138.+tone*17.))-.5;
  c*=1.+fade*(.1*(tone-.5)+.15*fibre*knit(g.y,.02));
  c=mix(c,c*vec3(1.05,.96,.85),fade*(tone-.3)*.2);
  float seam=abs(fract(g.y/block)-.5);
  c*=1.-.07*fade*smoothstep(.475,.497,seam);
  vec2 k=vec2(g.x*1.27,g.y*3.4),cell=floor(k);
  float knot=length((fract(k)-.2-.6*vec2(hash2(cell+2.),hash2(cell+5.)))*vec2(.79,.294));
  return mix(c,c*vec3(.51,.33,.2),step(.8,hash2(cell))*(1.-smoothstep(.006,.015,knot))*knit(g.x,.04));
}
`
// 奥の壁の隠し扉は a 2.82〜3.8。投影の横座標は左前の角から測る。
const door0=hall.screen-hall.rear+2.82-hall.left
const parts={
  solid:`
  float kind=floor((U.x+50.)/100.);
  vec2 g=vec2(U.x-kind*100.,U.y);
  vec3 e=received(q,m),base=col;
  float gloss=.02;
  if(kind<.5)tint=base*e;
  else if(kind<1.5)tint=lumber(g,base,.062)*e;
  else if(kind<2.5)tint=base*e*.8+.05*pow(1.-abs(dot(n,eye)),4.);
  else if(kind<3.5)tint=base;
  else if(kind<4.5){
    float brush=.9+.13*smoothNoise(vec2(g.x*2.,g.y*310.));
    tint=base*brush*(e*.72+.22*mirrorOf(q,turnRoom(reflect(-eye,n))));
  }else if(kind<5.5){
    float cloth=.76+.42*cloudy(q.xz*.72+q.yy*.4);
    tint=base*(e*.55+.045)*cloth;
  }else if(kind<6.5)tint=base*e+.045*pow(1.-abs(dot(n,eye)),3.)*vec3(1.,.9,.86);
  else{
    vec3 ray=turnRoom(reflect(-eye,n));
    bool grey=kind>7.5;
    float fresnel=pow(1.-sat(dot(n,eye)),grey?3.1:3.6);
    // 灰色の樹脂床と、灯の近くだけ艶が出る木床を分ける。
    if(grey)base*=.94+.1*cloudy(q.xz*1.7);
    else base=lumber(g,base,.092);
    tint=base*e+mirrorOf(q,ray)*((grey?.045:.095)+(grey?.34:.56)*fresnel);
  }`,
  cloth:`
  float kind=floor((U.x+2.)/4.),x=U.x-kind*4.,y=U.y;
  vec3 base=col,ink=vec3(.026,.023,.03),pale=vec3(.6,.55,.46);
  if(kind<.5){}
  else if(kind<1.5){ // 白黒の短い横段
    float s=smoothstep(.42,.58,abs(fract(y/.021)-.5)*2.),d=knit(y,.021);
    base=mix((ink+pale)*.5,mix(ink,pale,s),d);
  }else if(kind<2.5){ // 地の中の格子菱
    float unit=.335,v=(fract(y/unit)-.5)*unit;
    vec2 p=vec2(x*.078,v);
    float body=step(abs(p.x)*1.7+abs(p.y),.118);
    vec2 l=vec2(p.x*1.7+p.y,p.x*1.7-p.y)/.047;
    vec2 e2=abs(fract(l)-.5);
    float grid=smoothstep(.31,.38,max(e2.x,e2.y));
    float d=knit(y,.05);
    float field=.5+.5*sin(y*820.+x*55.);
    vec3 ground2=mix(base,base*.67,field*.34*knit(y,.0077));
    vec3 lozenge=mix(ink,pale*1.12,grid);
    base=mix(mix(base,(ink+pale)*.5,.35),mix(ground2,lozenge,body),d);
    base=mix(base,mix(ink,pale,step(.5,fract(y/.021))),step(.83,abs(x))*knit(y,.021));
  }else if(kind<3.5){ // 菱が入れ子になる連続柄
    float v=abs(fract(y/.232)-.5)*.232,h=abs(x)*.092;
    float d=(h*1.12+v)/.0184,s=step(.5,fract(d));
    float core=step(h*1.12+v,.018);
    base=mix((ink+pale)*.5,mix(mix(ink,pale,s),ink,core),knit(y,.034));
  }else if(kind<4.5){ // 赤地の花と蔓
    float unit=.274,v=(fract(y/unit)-.5)*unit,w=x*.082;
    float flower=step(abs(w)*.92+abs(v)+.007*step(.5,fract(w/.016)),.068);
    float eye2=step(abs(w)+abs(v),.012);
    float stem=1.-smoothstep(.0035,.006,abs(w-.031*sin(y/unit*6.2832+1.57)));
    float leaf2=step(abs(abs(w)-.034)*.7+abs(abs(v)-.107+abs(w)*.32),.015);
    float a=max(max(flower*(1.-eye2),leaf2),stem*(1.-flower));
    base=mix(mix(base,ink,.36),mix(base,ink,a),knit(y,.045));
  }else if(kind<5.5){ // 小さな花の列
    float unit=.112,v=(fract(y/unit)-.5)*unit,w=abs(x)*.06;
    float a=max(step(abs(w-.021)*1.1+abs(abs(v)-.025),.017),step(w+abs(v),.012));
    base=mix(mix(base,ink,.42),mix(base,ink,a),knit(y,.03));
  }else if(kind<6.5){ // 暗い赤の山形
    float v=fract(y/.255);
    float s=step(.5,fract((y+.021*abs(fract(x*2.6)-.5)*2.)/.017))*step(.5,v);
    base=mix(base,base*.31,s*knit(y,.017)*.8);
  }else if(kind<7.5){ // 鍵形と階段菱
    float unit=.62,v=(fract(y/unit)-.5)*unit,w=x*.105;
    vec2 p=floor(vec2(w,v)/.0105)*.0105;
    float d=abs(p.x)*1.28+abs(p.y);
    float diamond=step(d,.128),inside2=step(d,.092)-step(d,.054)+step(d,.028);
    float angle=abs(abs(p.y)-.225-.55*p.x*sign(p.y));
    float key=step(angle,.014)+step(abs(angle-.05),.0115);
    float a=mix(step(.5,sat(key)),1.-sat(inside2),diamond);
    base=mix((ink+pale)*.52,mix(ink,pale,a),knit(y,.024));
    base=mix(base,mix(ink,pale,step(.5,fract(y/.021))),step(.84,abs(x))*knit(y,.021));
  }else if(kind<8.5){ // 細い杢糸
    float s=step(.47,fract(y/.0155+.21*sin(x*4.)));
    base=mix((ink+pale)*.47,mix(ink,pale*.92,s),knit(y,.0155));
  }else{ // 黄や緑を地にした黒い小菱
    float unit=.246,v=(fract(y/unit)-.5)*unit,w=x*.076;
    vec2 p=floor(vec2(w,v)/.0088)*.0088;
    float d=abs(p.x)+abs(p.y),a=step(d,.066)-step(d,.043)+step(d,.019);
    a=max(a,step(.5,fract(y/.0166))*step(.74,abs(x)));
    base=mix(mix(base,ink,.38),mix(base,ink,sat(a)),knit(y,.03));
  }
  // 横糸の畝と、縞の境に残る撚り。
  float rib=knit(y,.0078);
  base*=1.-.17*rib*(.5+.5*sin(y*805.))+.05*(smoothNoise(vec2(x*9.,y*57.))-.5);
  vec3 e=received(q,m);
  vec2 st=onAxis(q.xz);
  // 架構の内側の線灯が、屋根の折れごとに明るい溜まりを作る。
  float bay=abs(fract((st.x+.75)/3.)-.5)*3.;
  vec2 lamp=vec2(abs(abs(st.y)-1.02)*.95,(q.y-4.13)*1.05);
  float roof=smoothstep(3.42,3.75,q.y)*smoothstep(-.9,-.1,st.x);
  e=mix(e,e*.62,roof)+vec3(1.18,.93,.56)*roof*exp(-dot(lamp,lamp)*2.6-bay*bay*.7);
  float back=smoothstep(1.42,1.6,abs(st.y))*smoothstep(5.,4.,q.y);
  e+=vec3(.42,.36,.27)*back*sat(-m.y*.7+.3);
  tint=base*e;`,
  screen:`
  vec3 c=projection(U);
  float door=min(abs(U.x-${f(door0)}),abs(U.x-${f(door0+.98)})),top=abs(U.y-1.25);
  float line=min(door,U.x>${f(door0)}&&U.x<${f(door0+.98)}?top:9.);
  c*=1.-.8*(1.-smoothstep(.004,.004+max(fwidth(U.x),.004),line));
  float rim=min(U.y,3.2-U.y);
  tint=c*vec3(.84,.88,.9)*(1.+.12*smoothstep(0.,.8,rim))*(.93+.07*sat(dot(n,eye)));`
}
export function materials(light){
  const uniforms={...light.uniforms,sequence:{value:0},screenGlow:{value:new T.Vector3(.72,.8,.82)}}
  const list=[]
  const start=`
  void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
    if(dot(n,eye)<0.)n=-n;
    vec3 q=toRoom(P),m=turnRoom(n),tint=col;
  `
  const make=(body,extra={})=>{
    const {end='gl_FragColor=vec4(haze(shown(tint),P),1.);',head='',...rest}=extra
    const m=new T.ShaderMaterial({uniforms:{...uniforms,...rest.uniforms},vertexShader:vert,vertexColors:true,side:T.DoubleSide,
      transparent:!!rest.transparent,depthWrite:!rest.transparent,
      fragmentShader:varying+air+common+head+start+body+end+'}'})
    list.push(m);return m
  }
  return {uniforms,list,
    solid:()=>make(parts.solid),cloth:()=>make(parts.cloth),screen:()=>make(parts.screen),
    glass:()=>make('',{transparent:true,end:`
      float edge=pow(1.-abs(dot(n,eye)),3.);
      vec3 shine=mirrorOf(q,turnRoom(reflect(-eye,n)));
      float rim=max(smoothstep(.965,.99,abs(U.x)),smoothstep(.94,.985,abs(U.y)));
      gl_FragColor=vec4(haze(shown(vec3(.4,.46,.47)*received(q,m)*.5+shine*(.2+.5*edge)+rim*.16),P),.05+.36*edge+.33*rim);`}),
    print:map=>make('',{transparent:true,uniforms:{ink:{value:map}},head:'uniform sampler2D ink;',end:`
      vec4 mark=texture2D(ink,U);
      // col.g は投影の番組（番組番号+1を8で割った値）、col.b が1なら自発光。番組が違う間は字幕を出さない。
      float phase=mod(sequence-col.g*8.+1.5,4.)-.5;
      float live=col.g>.06?smoothstep(-.05,.0,phase)*(1.-smoothstep(.88,.94,phase)):1.;
      if(mark.a*live<.02)discard;
      vec3 dye=pow(mark.rgb,vec3(2.2));
      gl_FragColor=vec4(haze(shown(dye*(col.b>.5?vec3(1.04):received(q,m)+.06)),P),mark.a*live);`})
  }
}
