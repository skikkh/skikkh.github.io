import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {hallPosition,rooms,stands,hoops,shopWindow,tubes,picture,consoleArc} from './hall-p22-plan.js'
// U.x は材の番号、U.y は部屋の番号。1 Values、2 Vision、3 Anticipation、4 Joy、5 売店。
const n=v=>Number(v).toFixed(3)
const v3=a=>`vec3(${a.map(n).join()})`,v2=a=>`vec2(${a.map(n).join()})`
const common=varying+air+`
uniform float captureFloor;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
vec3 local(vec3 p){vec2 q=p.xz-vec2(${n(hallPosition[0])},${n(hallPosition[2])});return vec3(dot(q,vec2(.667,.745)),p.y,dot(q,vec2(-.745,.667)));}
vec3 turn(vec3 a){return vec3(dot(a.xz,vec2(.667,.745)),a.y,dot(a.xz,vec2(-.745,.667)));}
float near(float x){return 1./(1.+x*x);}
// 4色を順に受け渡す。t は0から4。
vec3 four(vec3 a,vec3 b,vec3 c,vec3 d,float t){
  float i=floor(t),f=smoothstep(.62,1.,fract(t));
  vec3 p=i<.5?a:i<1.5?b:i<2.5?c:d,q=i<.5?b:i<1.5?c:i<2.5?d:a;
  return mix(p,q,f);
}
// 切り絵の背面光。6月14日の写真は橙赤・青・白、別の来場写真は緑、設計者写真は淡い紫。
vec3 artTint(float h,float u){
  float t=fract(time/52.)*4.;
  vec3 low=four(vec3(.90,.92,1.),vec3(.66,.82,.93),vec3(.09,.80,.90),vec3(.37,.83,.43),t);
  vec3 mid=four(vec3(.84,.79,1.),vec3(1.,.26,.13),vec3(.13,.32,1.),vec3(.60,.93,.40),t);
  vec3 top=four(vec3(.72,.67,.98),vec3(1.,.55,.23),vec3(.44,.44,.97),vec3(.88,.92,.72),t);
  float s=h+.12*sin(u*1.7+1.);
  return mix(mix(low,mid,smoothstep(.08,.42,s)),top,smoothstep(.55,.96,s));
}
vec3 ledTint(float s){
  float t=fract(time/64.+s*.035)*4.;
  return four(vec3(.93,.95,1.),vec3(1.,.14,.09),vec3(.08,.42,1.),vec3(.62,.26,1.),t);
}
vec3 spectrum(float x){return .5+.5*cos(6.2832*(x+vec3(.0,.33,.67)));}
`
const opaque=common+`
uniform vec3 standAt[${stands.length}];
const vec3 porthole=${v3(shopWindow.at(3.1,0,0))},shopDoor=${v3([tubes.shop.a[0],1.25,tubes.shop.a[1]])};
// ④の円形画の側ほど金色が濃い。向かいの板の側は淡い黄。どちらも2025年6月14日の同じ来場者の写真
float gold(vec3 k){return smoothstep(-2.4,2.6,dot(k.xz-${v2([rooms.joy.c[0],rooms.joy.c[2]])},${v2([.62,-.785])}));}
vec3 center(int room,vec3 k){
  if(room==1)return ${v3(rooms.values.c)};
  if(room==2)return ${v3(rooms.vision.c)};
  if(room==4)return ${v3(rooms.joy.c)};
  if(room==5)return ${v3(rooms.shop.c)};
  return k.z<-2.54+.083*(k.x-5.)?${v3(rooms.future2.c)}:${v3(rooms.future.c)};
}
// 二重膜の部屋は外光で明るく、②③は遮光膜。昼夜で膜の明るさだけを変える。
vec3 roomLight(int room,vec3 k,vec3 m,float on){
  float up=.74+.26*m.y;
  if(room==1){
    float edge=length(k.xz-vec2(-5.554,5.867));
    vec3 art=artTint(.35,0.)*smoothstep(3.9,1.4,abs(edge-2.7))*smoothstep(3.6,.6,k.y);
    return vec3(.90,.82,.60)*up*mix(1.,.55,on)+art*.24;
  }
  if(room==4)return mix(vec3(.955,.925,.80),vec3(.99,.86,.50),gold(k))*up*mix(1.,.76,on);
  if(room==5){
    // 昼は黄色い膜の回り込みに、丸窓と戸口からの青みのある外光が乗る。夜は柱の上の球が照らす
    vec3 w=porthole-k,d=shopDoor-k;float a=length(w),b=length(d);
    vec3 day=vec3(.86,.755,.52)*(.60+.22*m.y)+vec3(.52,.57,.66)*(.12+max(0.,dot(m,w/a)))*near(a*.62)+vec3(.60,.63,.67)*(.10+max(0.,dot(m,d/b)))*near(b*.40);
    vec2 q=k.xz-${v2([rooms.shop.c[0],rooms.shop.c[2]])};float ring=length(q)-2.25,rise=2.30-k.y;
    vec3 lamp=vec3(1.,.83,.55)*(.50+.17*m.y)+vec3(.34,.27,.16)*near(length(vec2(ring,rise))*.95)*(.6+.4*m.y);
    return mix(day,lamp,on);
  }
  if(room==2){
    float d=length(k.xz-vec2(-3.7,-2.9));
    return vec3(.105,.115,.140)+ledTint(k.x*.2)*.150*(.6+.4*m.y)+vec3(.20,.28,.33)*near(d*.62)*(1.-smoothstep(.2,2.8,k.y));
  }
  vec3 sum=vec3(.098,.100,.112);
  for(int i=0;i<${stands.length};i++){
    vec2 q=k.xz-standAt[i].xy;
    float d=length(q)+max(0.,k.y-1.)*.8;
    sum+=(.35+.65*spectrum(standAt[i].z+atan(q.y,q.x)*.16))*.17*near(d*d*.75);
  }
  return sum+vec3(.23,.225,.215)*smoothstep(3.4,-8.,k.z)*(.55+.45*max(0.,-m.z));
}
float seams(vec3 d,float r){
  vec3 axis=normalize(vec3(.34,.42,.84)),e=normalize(cross(axis,vec3(0.,1.,0.))),f=cross(axis,e);
  float a=atan(dot(d,e),dot(d,f))*2.8648,s=sqrt(max(0.,1.-dot(d,axis)*dot(d,axis)))*r/2.8648;
  float x=abs(fract(a)-.5)*s;
  return 1.-smoothstep(.034,.045+fwidth(x),x);
}
vec3 membrane(vec3 k,vec3 m,int room,int code,bool front,float on,vec3 eye){
  int side=front?room:code;
  vec3 c=center(room,k),d=normalize(k-c);
  float r=length(k-c);
  if(side==2||side==3||side==0){
    float crease=.30+.62*noise(vec2(d.x*6.+d.y*2.1,d.z*6.-d.y*1.6))+.22*noise(vec2(d.x*17.-d.y*5.,d.z*17.+d.y*3.))+.10*noise(d.xy*vec2(31.,43.)+d.z*37.);
    vec3 base=vec3(.056,.058,.068)*(.62+.62*crease);
    float rim=pow(1.-abs(dot(m,eye)),3.);
    // 設計者写真では、遮光膜に青紫の広い光だまりが数か所できる
    float pool=smoothstep(.45,.80,noise(vec2(d.x*2.5+4.,d.z*2.5+d.y*2.2)));
    vec3 wash=side==2?ledTint(k.x*.2)*(.070+.170*pool)*(.55+.6*crease):vec3(0.);
    if(side==3){
      // 展示台の色板を抜けた光の四角い映り込み
      vec2 g=vec2(atan(d.z,d.x)*4.3,d.y*6.4+atan(d.z,d.x)*1.7),id=floor(g),q=fract(g);
      float cell=step(.72,hash(id+3.))*smoothstep(0.,.14,q.x)*smoothstep(1.,.80,q.x)*smoothstep(0.,.17,q.y)*smoothstep(1.,.78,q.y);
      wash+=spectrum(hash(id))*cell*.19*(.5+.5*crease);
    }
    return base+rim*.035+wash;
  }
  // 薄い黄みの膜。縫い目は茶色の帯。上と日の側ほど透ける。
  float day=.79+.15*d.y+.13*max(0.,dot(d,turn(sun)));
  vec3 tint=side==1?vec3(.955,.85,.49):side==5?vec3(.985,.795,.27):mix(vec3(.945,.905,.665),vec3(.975,.80,.27),gold(k));
  float cloth=noise(vec2(atan(d.z,d.x)*31.,d.y*47.))-.5,fold=noise(vec2(atan(d.z,d.x)*13.,d.y*3.))-.5;
  vec3 glow=tint*mix(day,.63+.10*d.y,on)*mix(vec3(1.),vec3(1.,.90,.72),on);
  glow*=1.+.022*cloth+.075*fold;
  glow=mix(glow,glow*vec3(.70,.61,.55),seams(d,r)*.86);
  if(side==1)glow=mix(glow,glow*(.7+.6*artTint(.7,0.)),.20);
  // 丸窓のまわりは、環の影でわずかに沈む
  if(side==5){float e=length(cross(k-porthole,normalize(porthole-c)));glow*=1.-.20*smoothstep(1.35,.86,e)*step(0.,dot(d,porthole-c));}
  return glow*(.88+.12*smoothstep(.0,1.7,k.y));
}
// 未来像の投影。実際の生成画像は写さず、丸い画面の密度・大きさ・色の散らばりだけを独自の絵で示す。
vec3 bubbles(vec2 p,float px){
  vec3 color=vec3(.020,.021,.028);
  for(int j=0;j<4;j++){
    float f=float(j),scale=7.6-1.55*f;
    vec2 q=p*scale+vec2(f*17.3+time*.006*(1.+f*.4),f*9.1),g=floor(q);
    vec3 hit=vec3(0.);float cover=0.;
    for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
      vec2 id=g+vec2(float(a),float(b));
      float h=hash(id+f*31.);
      vec2 at=id+.5+(vec2(hash(id+7.+f),hash(id+19.+f))-.5)*.62;
      float r=mix(.29,.56,h),d=length(q-at),w=max(px*scale,.02);
      float m=1.-smoothstep(r-w,r+w,d);
      if(j>0&&h<.26)m=0.;
      vec2 u=(q-at)/r;
      float hue=hash(id+43.+f);
      vec3 sky=mix(vec3(.74,.80,.80),spectrum(hue)*.62+.27,.30+.35*hue),ground=spectrum(hue+.37)*.42+.13;
      float line=-.12+.35*(hash(id+5.)-.5)+.10*sin(u.x*4.+h*9.);
      vec3 view=mix(ground,sky*(.78+.24*u.y),smoothstep(-.04,.04,u.y-line));
      // 奥の丘、丸い木立、建物を思わせる四角の重なり。独自の簡単な風景
      float hill=smoothstep(-.03,.03,line+.17+.13*sin(u.x*5.2+h*23.)-u.y)*smoothstep(-.04,.04,u.y-line);
      view=mix(view,mix(ground,sky,.55),hill);
      for(int s=0;s<3;s++){
        float fs=float(s),x=u.x-.42*(fs-1.)-.24*(hash(id+fs*11.)-.5),tall=.15+.17*hash(id+fs*5.+2.);
        float trunk=(1.-smoothstep(.014,.030,abs(x)))*step(line-.06,u.y)*step(u.y,line+tall),crown=1.-smoothstep(.115,.150,length(vec2(x,(u.y-line-tall)*.88)));
        float block=(1.-smoothstep(.080,.095,abs(x)))*step(line-.05,u.y)*step(u.y,line+tall+.05);
        vec3 leaf=mix(vec3(.14,.27,.20),spectrum(hue+.55+.1*fs)*.42+.14,.55);
        view=mix(view,h>.60?mix(sky,vec3(.36,.38,.42),.72):leaf,h>.60?block*.9:max(trunk,crown)*step(.22,h)*.92);
      }
      float dot1=1.-smoothstep(.17,.21,length(u-vec2(.62*sin(h*40.),-.55*cos(h*31.))));
      view=mix(view,mix(vec3(.88,.30,.19),vec3(.93,.72,.27),step(.5,hash(id+61.))),dot1);
      if(m>cover*.99){hit=mix(hit,view*(1.-.42*dot(u,u)*.6),m);cover=max(cover,m);}
    }
    color=mix(color,hit*(.62+.12*f),cover);
  }
  return color;
}
void main(){
  if(P.y<captureFloor)discard;
  int kind=int(U.x+.5),aux=int(U.y+.5),room=aux-(aux/10)*10;
  vec3 k=local(P),eye=normalize(cameraPosition-P),raw=normalize(toolNormal),nn=raw;
  bool front=dot(raw,eye)>0.;
  if(!front)nn=-nn;
  vec3 m=turn(nn),e=turn(eye);
  float on=max(night,smoothstep(.023,.79,after)),dist=distance(cameraPosition,P);
  vec3 light=roomLight(room,k,m,on),c=col*light;
  float edge=pow(1.-abs(dot(nn,eye)),4.);
  if(kind==1)c=col;
  else if(kind==2)c=membrane(k,m,room,aux/10,front,on,eye);
  else if(kind==4){
    float shine=pow(max(0.,dot(m,normalize(e+vec3(.2,.9,.1)))),24.);
    c+=light*(.18*shine+.10*edge);
  }else if(kind==5)c=mix(ledTint(col.x*5.),vec3(1.),step(.86,col.x)*.72+.16)*(.93+.07*sin(time*2.+col.x*50.));
  else if(kind==6){
    // 黒い水盤。球面の内側に並ぶ灯を反射方向で評価し、泡の消えた跡を細かな斑で示す。
    vec2 w=k.xz;
    float ripple=noise(w*3.1+time*.09)-.5,fine=noise(w*13.-time*.13)-.5;
    vec3 nw=normalize(vec3(.045*ripple+.018*fine,1.,.045*fine+.02*ripple)),ray=reflect(-e,nw);
    vec3 q=k-${v3(rooms.vision.c)};
    float b0=dot(q,ray),t0=-b0+sqrt(max(0.,b0*b0-dot(q,q)+${n(rooms.vision.r**2)}));
    vec3 d=normalize(q+t0*ray);
    float lines=0.;
    lines+=(1.-smoothstep(.010,.034,abs(dot(d,vec3(.2204,-.5411,.8116)))))*step(.5,fract(atan(d.x,d.y)*8.));
    lines+=(1.-smoothstep(.010,.034,abs(dot(d,vec3(.7639,.4019,.5049)))))*step(.5,fract(atan(d.z,d.x)*8.));
    lines+=(1.-smoothstep(.010,.034,abs(dot(d,vec3(.7476,-.6456,.1559)))))*step(.5,fract(atan(d.z,d.y)*8.));
    float fres=.06+.75*pow(1.-max(0.,dot(nw,e)),4.);
    float speck=step(.90,noise(w*21.))*step(.58,noise(w*2.7+4.))+.5*step(.94,noise(w*47.));
    c=vec3(.008,.011,.016)+ledTint(w.x*.2)*lines*fres*.95+speck*vec3(.21,.24,.27);
    ${hoops.map(([u,v])=>`c+=vec3(.17,.34,.40)*near(length(w-vec2(${n(u)},${n(v)}))*2.6)*(.55+.45*noise(w*9.));`).join('')}
  }else if(kind==7){
    float g=noise(k.xz*74.)*.62+noise(k.xz*31.)*.38;
    c=vec3(.052,.048,.044)*(.42+1.25*g*g)*(.55+light);
  }else if(kind==8){
    float g=noise(k.xz*48.);
    c=vec3(.052,.053,.058)*(.86+.2*g)+light*(.055+.18*edge);
    if(room==3){
      // 色板を抜けて床へ落ちる斜めの四角い光
      for(int i=0;i<${stands.length};i++){
        vec2 q=k.xz-standAt[i].xy;q=vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34);
        vec2 a=abs(q-vec2(.72+.15*sin(float(i)*2.),.12));
        float s=(1.-smoothstep(.32,.48,a.x))*(1.-smoothstep(.36,.60,a.y));
        c+=spectrum(standAt[i].z+q.x*.25)*s*.10;
      }
    }
  }else if(kind==9){
    float a=atan(k.z-5.867,k.x+5.554);
    c=artTint(sat((k.y-.95)/2.45),a*3.)*(.955+.045*sin(a*20.));
  }else if(kind==10){
    vec3 d=normalize(k-${v3(rooms.future2.c)});
    vec2 p=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)))*2.3;
    c=bubbles(p,length(fwidth(p)))*1.06;
  }else if(kind==11)c=col+light*.018+edge*.03;
  else if(kind==12){
    vec3 ray=reflect(-e,m);
    float s=.5+.5*ray.y;
    c=mix(vec3(.07,.075,.09),vec3(.86,.88,.91),smoothstep(.45,.95,s)*.8+.2*step(.86,fract(ray.x*2.3+ray.z*1.7)));
    c=mix(c,spectrum(k.y*.8+k.x*.6+k.z*.3+dot(m,e)*.3),.26)*(.55+light*.9);
  }else if(kind==13||kind==16){
    // 襞の付いた幕。13は黒、16は白
    float shade=.55+.55*abs(dot(m,normalize(vec3(.5,.35,.6))));
    c=col*shade*(kind==16?mix(mix(light*1.04,vec3(.86,.865,.895),.72),light*1.04,on):light*.65+.045);
  }else if(kind==14){
    float g=noise(vec2(k.x*5.+k.z*5.,k.y*96.))*.55+noise(vec2(k.x*17.,k.y*31.+k.z*13.))*.45;
    c=col*(.60+.78*g)*light;
  }else if(kind==15){
    float s=.5+.5*sin((k.y*1.+(k.x+k.z)*.55)*330.);
    c=col*(.66+.48*s)*light;
  }else if(kind==17){
    // 体験卓の3画面。左は問いと色の丸い選択肢、中央と右は大きさの揃って変わる円の並び
    vec2 q=k.xz-${v2([rooms.future2.c[0],rooms.future2.c[2]])};
    float f=(atan(q.y,q.x)-(${n(consoleArc.from)}))/${n(consoleArc.to-consoleArc.from)},id=f<.35?0.:f<.65?1.:2.;
    vec2 p=vec2((f-.2-.3*id)*${n((consoleArc.to-consoleArc.from)*3.92)},length(q)-${n(consoleArc.inner+.045)});
    // ガラス面に、向かいの投影の色がぼけて映る
    float cloud=noise(p*5.+vec2(id*7.,time*.05)),cloud2=noise(p*3.1-vec2(time*.04,id*3.));
    c=vec3(.012,.020,.026)+mix(vec3(.05,.16,.17),vec3(.10,.17,.10),cloud2)*cloud*cloud*(.25+2.2*p.y);
    float px=length(fwidth(p))*.8+.0004;
    if(id<.5){
      float disc=1.-smoothstep(.128-px,.128+px,length(p-vec2(-.15,.103)));
      c=mix(c,vec3(.010,.026,.034)+c*.35,disc);
      ${[[.03,.20,.42,.27,.64],[.115,.150,.13,.68,.60],[.145,.245,.20,.52,.90],[.228,.215,.80,.55,.33],[.238,.125,.46,.42,.74]].map(([x,y,...o])=>`c=mix(c,${v3(o)},.86*(1.-smoothstep(.0265-px,.0265+px,length(p-${v2([x,y])}))));`).join('')}
    }else{
      float u=(p.x+.63)/1.26,g=max(.10,1.16-u),A=-log(g)*20.,i=floor(A),gap=exp(-(i+.5)/20.)/20.*1.26,Y=p.y/gap+.5*mod(i,2.)+time*.02,j=floor(Y);
      vec2 o=vec2(A-i-.5,Y-j-.5);float r=length(o),w=px/gap,h=hash(vec2(i+id*31.,j)),hue=hash(vec2(j+7.,i+id*13.));
      vec3 view=mix(spectrum(hue+.4)*.30+.22,mix(vec3(.80,.84,.84),spectrum(hue)*.5+.42,.35),smoothstep(-.06,.06,o.y+.10*sin(o.x*9.+h*9.)));
      view=mix(view,h>.5?vec3(.84,.30,.20):vec3(.92,.72,.30),1.-smoothstep(.13,.17,length(o-.27*vec2(sin(h*40.),cos(h*31.)))));
      c=mix(c,view*.92,(1.-smoothstep(.43-w,.43+w,r))*step(.24,u)*step(gap*.2,p.y));
      // 並べ替えの丸い枠
      float s=length(p-vec2(-.44,.155));c+=vec3(.20,.24,.25)*(1.-smoothstep(px,px*2.5,abs(s-.034)));
    }
  }
  else if(kind==19){
    // 丸窓の屋外側の環。日なたと夜の庭の灯だけを受ける
    c=col*mix(vec3(.80,.815,.835)*(.70+.17*m.y+.13*max(0.,dot(nn,sun))),vec3(.27,.265,.26)*(.8+.2*m.y),on)+.05*edge;
  }else if(kind==26)c=col*mix(vec3(1.03,1.02,.99)*(.95+.05*m.y),vec3(.96,.88,.76),on);
  else if(kind==25)c=mix(col*(.93+.08*m.y),vec3(1.32,1.12,.80),on);
  else if(kind==18)c=mix(vec3(.83,.845,.85)*(.80+.17*m.y+.06*max(0.,dot(nn,sun))),vec3(.88,.79,.60)*(.86+.1*m.y),on);
  // 遠くの細線は明滅せず室内色へ寄せる
  if(kind==11)c=mix(c,artTint(.5,0.)*.16,smoothstep(15.,34.,dist)*.3);
  gl_FragColor=vec4(haze(max(c,vec3(0.)),P),1.);
}`

const clear=common+`
void main(){
  if(P.y<captureFloor)discard;
  int kind=int(U.x+.5);
  vec3 k=local(P),eye=normalize(cameraPosition-P),nn=normalize(toolNormal);
  if(dot(nn,eye)<0.)nn=-nn;
  float f=abs(dot(nn,eye)),edge=pow(1.-f,3.);
  vec3 c=col;float a=.2;
  if(kind==20){
    // 二色性の色板。見る角度で青・紫から橙・黄へ移る
    // 会期写真では、下の段ほど底の灯で明るく、色が濃い
    c=pow(spectrum(col.x+f*.34+k.y*.21),vec3(1.45))*vec3(1.08,.98,.98)*mix(1.12,.66,smoothstep(.15,1.05,k.y))+.035;
    a=.34+.36*edge;
  }else if(kind==21){c=vec3(.70,.80,.84)*(.35+.8*edge);a=.055+.30*edge;}
  else if(kind==22){
    float ring=pow(1.-f,5.),spin=time*.10+col.x*17.;
    vec3 q=nn*mat3(cos(spin),0.,sin(spin),0.,1.,0.,-sin(spin),0.,cos(spin));
    float l1=1.-smoothstep(.010,.032,abs(noise(q.xy*2.7+col.x*9.)-.5)),l2=1.-smoothstep(.008,.026,abs(noise(q.zy*3.4+col.x*5.)-.5));
    vec2 cell=vec2(atan(q.y,q.x)*17.,f*13.),id=floor(cell);
    float spark=step(.80,hash(id+col.x*77.))*(1.-smoothstep(.10,.34,length(fract(cell)-.5)))*smoothstep(.75,.05,f);
    c=spectrum(col.x+f*1.7+q.y*.4)*(.30*ring+.74*(l1+l2)*.72)+spark*(spectrum(hash(id)+.1)*.7+.42)+ledTint(col.x*8.)*ring*.24;
    a=sat(.028+.40*ring+.62*(l1+l2)*.5+spark*.9);
  }else if(kind==24){
    // 丸窓に張った乳白の膜。写真では外の形はほとんど写らず、青みのある明るさだけが届く
    float on=max(night,smoothstep(.023,.79,after));vec3 out3=${v3(shopWindow.n)},ax=${v3(shopWindow.t)},ay=${v3(shopWindow.up)},rel=k-${v3(shopWindow.at(3.2,0,0))};
    vec2 p=vec2(dot(rel,ax),dot(rel,ay));vec3 e=turn(eye),mm=turn(nn);bool inside=dot(e,out3)<0.;
    float fold=noise(vec2(p.x*7.+p.y*1.3,p.y*1.6+3.))-.5,fine=noise(vec2(p.x*23.-p.y*4.,p.y*3.))-.5,rim=smoothstep(.50,.80,length(p));
    if(inside){
      vec3 day=vec3(.80,.83,.90)*(.96+.07*p.y+.05*fold+.025*fine-.07*rim);
      vec3 dark=vec3(.105,.130,.175)*(1.+.25*fold)+vec3(.34,.25,.12)*(.10+.42*edge);
      c=mix(day,dark,on);a=mix(.80,.52,on)+.12*rim;
    }else{
      vec3 ray=reflect(-eye,nn);float shine=smoothstep(.62,.80,noise(vec2(p.x*2.6+.8*p.y,p.y*.9+1.7))),spec=pow(max(0.,dot(normalize(ray),sun)),40.);
      vec3 day=vec3(.80,.80,.835)*(.90+.10*mm.y+.05*fold)+.10*shine+.30*spec+.10*edge*atmosphere(ray);
      vec3 dark=vec3(1.02,.77,.41)*(.60+.13*fold-.12*rim)+edge*vec3(.05,.07,.10);
      c=mix(day,dark,on);a=mix(.90,.58,on)+.10*edge;
    }
    a=min(a,.97);
  }else if(kind==23){
    float m=noise(k.xz*1.6+vec2(time*.06,-time*.04))*noise(k.xz*3.7-time*.05);
    c=ledTint(k.x)*.36+vec3(.20,.23,.25);a=.30*smoothstep(.16,.62,m)*col.x;
  }
  gl_FragColor=vec4(haze(c,P),a);
}`
const halo=common+`
void main(){
  if(P.y<captureFloor)discard;
  float r=dot(U,U);
  vec3 c=col.x<-.5?mix(ledTint(col.y*9.),vec3(1.),step(.86,col.y)*.7):col;
  gl_FragColor=vec4(c*max(0.,exp(-r*4.6)-.0101),1.);
}`
const print=common+`
uniform sampler2D sheet;
void main(){
  if(P.y<captureFloor)discard;
  vec4 t=texture2D(sheet,U);
  if(t.a<.02)discard;
  float on=max(night,smoothstep(.023,.79,after));
  gl_FragColor=vec4(haze(t.rgb*col*mix(1.,.86,on),P),t.a);
}`

export function looks(light){
  const at=stands.map((s,i)=>new T.Vector3(...s.p,i*.37))
  const base={vertexShader:vert,vertexColors:true,side:T.DoubleSide}
  const make=(fragmentShader,extra={},more={})=>new T.ShaderMaterial({...base,fragmentShader,uniforms:{...light.uniforms,...more},...extra})
  const thin={transparent:true,depthWrite:false,allowOverride:false,forceSinglePass:true}
  return {
    solid:make(opaque,{},{standAt:{value:at}}),
    clear:make(clear,thin),
    bubble:make(clear,{...thin,vertexColors:false}),
    halo:make(halo,{...thin,blending:T.AdditiveBlending}),
    print:map=>make(print,thin,{sheet:{value:map}})
  }
}
