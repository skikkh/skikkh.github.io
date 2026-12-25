// S21 の館内光。舞台の投影、段の足元灯、展示のスポット、食堂の窓明かりを一つの材質で計算する。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {axis,stair,edge,deckEnd,upper} from './hall-s21-plan.js'

const f=v=>Number(v).toFixed(5)
const varyings=`
varying vec3 P,col,toolNormal;
varying vec2 U;
varying float M;`
const vertexShader=varyings+`
attribute float mark;
void main(){
 U=uv;M=mark;col=color;
 toolNormal=normalize(mat3(modelMatrix)*normal+vec3(1e-9));
 vec4 w=modelMatrix*vec4(position,1.);
 P=w.xyz;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
// 灯の位置 (a,高さ,b)、照らす先、半径、色。着物、金属彫刻3、卓上の彫刻、工芸卓、作業卓2、岩塩、壁画、1階奥の展示の順。
const spots=[
 [[21.2,6.3,10.6],[23.2,4.1,11.2],1.25,[1.9,1.62,1.24]],
 [[21.3,6.2,12.7],[23.2,4.4,12.8],.9,[2.2,1.85,1.4]],
 [[21.3,6.2,13.9],[23.2,4.3,13.95],.95,[2.2,1.85,1.4]],
 [[21.3,6.2,15.1],[23.2,4.5,15.2],.9,[2.2,1.85,1.4]],
 [[21.2,6.0,16.9],[23.2,4.4,17.05],1.3,[2.0,1.7,1.3]],
 [[21.0,6.2,8.2],[22.8,4.0,8.2],1.5,[2.1,1.75,1.3]],
 [[20.2,6.3,5.6],[20.5,3.9,3.95],1.4,[2.0,1.6,1.15]],
 [[22.2,6.3,5.6],[22.7,3.9,3.5],1.3,[2.0,1.6,1.15]],
 [[17.4,6.4,15.9],[18.2,4.3,17.5],1.7,[1.7,1.35,1.0]],
 [[11.6,7.0,16.0],[11.5,3.3,18.4],2.1,[.9,.78,.66]],
 [[13.4,2.9,4.6],[13.4,1.3,5.75],3.4,[.62,.46,.56]]
]
const v=a=>`vec3(${a.map(f).join()})`
const spotCode=spots.map(([s,t,r,c])=>`spot(l,L,n,${v(s)},${v(t)},${f(r)},${v(c)});`).join('\n ')

const body=`
uniform float captureFloor;
uniform sampler2D prints;
const vec2 origin=vec2(${f(axis.ox)},${f(axis.oz)}),along=vec2(${f(axis.ax)},${f(axis.az)}),over=vec2(${f(axis.az)},${f(-axis.ax)});
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),t=fract(p);t*=t*(3.-2.*t);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),t.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),t.x),t.y);}
float cloud(vec2 p){return noise(p)*.53+noise(p*2.07+7.1)*.27+noise(p*4.3+3.7)*.14+noise(p*8.9)*.06;}
// 細い線は画素より細くなるほど薄くし、遠くで太い帯にしない。
float line(float d,float w){float aa=fwidth(d)+1e-4;return (1.-smoothstep(w,w+aa,abs(d)))*min(1.,2.2*w/aa+.1);}
// 独自に描いた静止場面。カルパチアの丘の牧草地、針葉樹、道沿いの家。実際の上映映像は用いない。
float road(float y){return .655+.075*sin((y-.30)*9.5)-.25*max(0.,.42-y);}
float woods(vec2 q){
 float left=smoothstep(-.05,.06,q.y-.40-q.x*1.15)*smoothstep(.50,.38,q.x);
 float right=smoothstep(-.03,.05,q.x-.80-.30*q.y)*smoothstep(.64,.50,q.y);
 vec2 m=(q-vec2(.46,.10))/vec2(.055,.13);
 float ridge=smoothstep(.0,.05,q.y-.74-.05*sin(q.x*9.+1.));
 return max(max(left,right),max(ridge,1.-smoothstep(.6,1.1,length(m))))+(noise(q*vec2(15.,8.))-.5)*.75;
}
vec3 scene(vec2 p){
 float x=p.x/15.1,y=p.y/5.6;
 float far=.90+.05*sin(x*7.+1.2)+.035*noise(vec2(x*13.,2.)),near=.84+.05*sin(x*5.3+3.6)+.03*noise(vec2(x*21.,7.));
 vec3 c=mix(vec3(.42,.60,.80),vec3(.16,.32,.62),smoothstep(.90,1.02,y));
 c=mix(c,vec3(.055,.13,.30)*(.8+.5*noise(vec2(x*40.,y*30.))),1.-smoothstep(far-.004,far+.004,y));
 c=mix(c,vec3(.028,.080,.105)*(.7+.7*noise(vec2(x*90.,y*44.))),1.-smoothstep(near-.004,near+.004,y));
 // 牧草地。丘の起伏と刈り跡、等高線に沿う細い踏み跡。
 float hill=.79+.03*sin(x*6.+.6),relief=cloud(vec2(x*4.2+y,y*6.5-x*1.3)),fine=noise(vec2(x*70.,y*46.+x*20.));
 float slope=y+.07*sin(x*8.+.5)+.03*sin(x*19.);
 vec3 grass=mix(vec3(.075,.150,.026),vec3(.330,.400,.085),smoothstep(.25,.78,relief));
 grass=mix(grass,vec3(.36,.33,.12),.55*smoothstep(.56,.80,noise(vec2(x*8.+3.,y*7.))));
 grass*=.90+.10*sin(slope*150.)+.20*(fine-.5);
 grass*=1.-.30*line(fract(slope*6.3)-.5,.020);
 c=mix(c,grass,1.-smoothstep(hill-.004,hill+.004,y));
 float wide=.0032+.0055*(1.-y);
 c=mix(c,vec3(.50,.46,.42)*(.85+.3*fine),(1.-smoothstep(wide*.75,wide,abs(x-road(y))))*(1.-smoothstep(.70,.74,y)));
 // 道の両側の家。壁、切妻の屋根、落ち影を m 単位で置く。
 for(int i=0;i<11;i++){
  float k=float(i),v=.17+.053*k,side=mod(k,2.)<.5?-1.:1.,z=(.62-.44*v)*(.75+.5*hash(vec2(k,2.)));
  vec2 d=(vec2(x,y)-vec2(road(v)+side*(.030+.055*hash(vec2(k,7.))),v))*vec2(15.1,5.6)/z;
  c*=1.-.45*step(abs(d.x-.18),.62)*step(abs(d.y+.05),.09);
  c=mix(c,vec3(.60,.56,.53)*(.8+.35*step(d.x,.1)),step(abs(d.x),.52)*step(abs(d.y-.15),.17));
  c=mix(c,vec3(.05,.05,.06),step(abs(fract(d.x*3.4)-.5),.16)*step(abs(d.x),.46)*step(abs(d.y-.17),.055));
  vec3 roof=hash(vec2(k,5.))<.45?vec3(.25,.085,.070):hash(vec2(k,6.))<.5?vec3(.13,.25,.42):vec3(.27,.26,.28);
  c=mix(c,roof*(1.1-.5*d.y),step(0.,d.y-.30)*step(d.y,.60)*step(abs(d.x),.62-.42*(d.y-.30)));
 }
 // 木立は奥の列から順に重ねる。針葉樹と丸い広葉樹を混ぜる。
 float row=floor(y/.030);
 for(int j=0;j<4;j++)for(int i=0;i<2;i++){
  float r=row-float(j),base=(r+.5)*.030,w=.0125+.006*(1.-base),cell=floor(x/w+.5*mod(r,2.))+float(i)-.5+.5;
  cell-=step(.5,fract(x/w+.5*mod(r,2.)))<.5?1.:0.;
  float h=hash(vec2(cell,r)),at=(cell+.5-.5*mod(r,2.)+.55*(h-.5))*w,foot=base+.018*(hash(vec2(r,cell))-.5);
  if(foot>.80||woods(vec2(at,foot))<.30+.42*h||abs(at-road(foot))<.013)continue;
  float tall=(.050+.050*(1.-foot))*(.65+.6*hash(vec2(cell+3.,r))),t=(y-foot)/tall,u=(x-at)/w;
  if(t<0.||t>1.)continue;
  bool leafy=hash(vec2(cell,r+8.))>.45+.6*step(.5,at);
  float edge=leafy?.62*sqrt(max(0.,1.-pow(abs(t*2.-1.),2.4))):.56*(1.-t)*(.72+.40*fract(t*5.+h));
  if(abs(u)>edge)continue;
  vec3 dark=leafy?vec3(.030,.072,.018):vec3(.010,.034,.024),lit=leafy?vec3(.115,.200,.040):vec3(.042,.105,.050);
  vec3 leaf=mix(dark,lit,clamp(.35+.55*u/max(edge,.05)+.5*(t-.4)+.5*(noise(vec2(x*420.,y*190.))-.5),0.,1.));
  c=mix(leaf,vec3(.10,.19,.30),smoothstep(.45,1.,y)*.35);
 }
 // 投影の淡い膜。暗い所も壁の白で少し浮く。
 return c*1.05+vec3(.030,.026,.046);
}
// 側面の投影。藤色の地に、水色と青の帯が同心の弧を描く切り紙風の図。10月3日の背面壁。
vec3 motif(vec2 p,float size){
 vec2 q=(p-vec2(size*.42,2.45))/2.75;
 q=mat2(.93,-.37,.37,.93)*q;
 float arch=length(q*vec2(1.,q.y>0.?1.:.62)+vec2(0.,.10)),sway=q.x+.28*sin(q.y*2.4+.6);
 float d=mix(abs(sway)*1.05,arch,smoothstep(-.25,.25,q.y))*5.0+.22*noise(p*1.3)+.05*noise(p*9.);
 float ring=floor(d),f=fract(d),aa=min(.2,fwidth(d));
 vec3 ground=mix(vec3(.150,.140,.56),vec3(.27,.25,.70),smoothstep(0.,5.,p.y+1.6*noise(p*.4)));
 if(ring>4.5||length(q*vec2(.86,.92))>1.02)return ground;
 vec3 band=ring<.5?vec3(.030,.055,.34):ring<1.5?vec3(.055,.21,.70):ring<2.5?vec3(.095,.50,.78):ring<3.5?vec3(.060,.30,.78):vec3(.11,.55,.80);
 band*=.92+.16*noise(p*vec2(3.,7.));
 if(mod(ring,2.)>.5)band=mix(band,vec3(.33,.42,.055),smoothstep(.55-aa,.55+aa,f));
 vec3 gap=ground*mix(.30,.95,smoothstep(.62,.98,f));
 return mix(band,gap,smoothstep(.64-aa,.64+aa,f));
}
void spot(inout vec3 l,vec3 L,vec3 n,vec3 s,vec3 t,float r,vec3 c){
 vec3 d=s-L,aim=normalize(t-s);float k=dot(-d,aim);if(k<=0.)return;
 float o=length(-d-aim*k)/(r*k/length(t-s));
 l+=.78*c*max(0.,dot(n,normalize(d)))*exp(-1.4*min(o*o*o,40.));
}
vec3 indoors(vec3 L,vec3 n,float day){
 float cafe=smoothstep(20.2,21.2,L.x)*(1.-smoothstep(2.65,2.95,L.y))+smoothstep(${f(deckEnd-.1)},${f(deckEnd+.3)},L.x)*step(2.65,L.y);
 cafe=min(1.,cafe);
 float down=max(0.,n.y),stage=exp(-max(0.,L.x-1.)*.115);
 vec3 hall=vec3(.188,.160,.166)+vec3(.060,.040,.032)*down;
 hall+=vec3(.085,.052,.026)*down*smoothstep(7.,11.,L.x);
 // スクリーンと側面投影から返る光。
 hall+=vec3(.185,.175,.235)*stage*(.42+.58*max(0.,-n.x));
 hall+=vec3(.05,.075,.21)*(exp(-abs(L.z-4.8)*.7)*max(0.,.35-n.z)+exp(-abs(18.2-L.z)*.7)*max(0.,.35+n.z))*exp(-max(0.,L.x-10.)*.2);
 hall*=mix(1.,.82,smoothstep(16.,19.,L.x)*step(2.9,L.y));
 vec3 l=hall;
 ${spotCode}
 // 段の足元灯。両階段の一段おき、左右交互。
 if(L.x>${f(stair.a-.8)}&&L.x<${f(edge+.2)}&&L.y<${f(upper+.3)}){
  float s=(L.x-${f(stair.a)})/${f(stair.tread)};
  for(int i=0;i<2;i++){
   float k=2.*floor((s+1.)*.5+float(i))-1.;
   if(k<0.||k>18.)continue;
   float turn=mod((k+1.)*.5,2.);
   for(int j=0;j<2;j++){
    float at=j==0?mix(6.52,7.28,turn):mix(15.35,16.12,turn);
    vec3 e=vec3(${f(stair.a-.06)}+k*${f(stair.tread)},.12+k*${f(stair.rise)},at)-L;
    l+=vec3(1.35,.80,.34)*exp(-9.*dot(e,e));
   }
  }
 }
 vec3 bistro=vec3(.36,.31,.255)+vec3(.23,.19,.14)*down;
 float near=exp(-max(0.,28.7-L.x)*.17);
 bistro+=mix(vec3(.05,.045,.05),vec3(.78,.83,.88),day)*near*(.35+.65*max(0.,n.x))*smoothstep(4.,8.5,L.z);
 return mix(l,bistro,cafe);
}
void main(){
 if(P.y<captureFloor)discard;
 vec2 d=P.xz-origin;
 vec3 L=vec3(dot(d,along),P.y,dot(d,over));
 vec3 g=normalize(toolNormal),eye=normalize(cameraPosition-P);
 if(dot(g,eye)<0.)g=-g;
 vec3 n=vec3(dot(g.xz,along),g.y,dot(g.xz,over)),e=vec3(dot(eye.xz,along),eye.y,dot(eye.xz,over));
 float on=max(night,smoothstep(.15,.8,after)),day=1.-on;
 int k=int(M+.5);
 vec3 c=col,tone;
 float gloss=0.;
 float away=distance(cameraPosition,P);
 if(k==3||k==10||k==14){
  tone=c;
  if(k==10)tone*=texture2D(prints,U).rgb*1.15;
  if(k==14)tone=mix(vec3(.022,.026,.036),mix(vec3(.95,.99,1.04),vec3(.62,.70,.66),1.-smoothstep(.4,2.6,L.y)),day)*c;
 }else if(k==4){
  tone=scene(vec2(L.z-3.3,L.y-.12));
  // 館のロゴは左上。版面の位置は10月3日の実写。
  vec2 q=vec2((L.z-3.62)/1.18,(5.02-L.y)/1.30);
  if(min(q.x,q.y)>0.&&max(q.x,q.y)<1.)tone=mix(tone,vec3(.80,.86,.94),texture2D(prints,mix(vec2(.70313,.376),vec2(.84961,.52246),q)).r);
  tone*=.86;
 }else if(k==5){
  tone=motif(U,c.r*10.)*.92;
 }else{
  if(k==1||k==15){
   float across=k==1?L.x:U.y*.9,run=k==1?L.z:U.x*1.7,row=floor(across/.118);
   float shift=hash(vec2(row,3.));
   float seam=line(abs(fract(across/.118)-.5)-.5,.012),butt=line(abs(fract(run/1.82+shift)-.5)-.5,.0010);
   float grain=noise(vec2(run*2.3+row*7.,across*92.))*.55+noise(vec2(run*9.,across*170.+row))*.45;
   c*=.86+.17*hash(vec2(row,floor(run/1.82+shift)))+.26*(grain-.5);
   if(k==1){c*=1.-.40*max(seam,butt)*(1.-smoothstep(9.,24.,away));gloss=.36;}else gloss=.12;
  }else if(k==2){
   float run=abs(n.x)>.7?L.z:L.x,row=floor((L.y-.02)/.91);
   float grain=noise(vec2(run*1.35,L.y*74.))*.6+noise(vec2(run*5.+3.,L.y*190.))*.4;
   float joint=max(line(abs(fract((L.y-.02)/.91)-.5)-.5,.0022),line(abs(fract(run/2.73+.5*mod(row,2.))-.5)-.5,.0008));
   c*=(.78+.46*grain)*(1.-.5*joint*(1.-smoothstep(7.,20.,away)));gloss=.05;
  }else if(k==6){
   float run=abs(n.x)>.7?L.z:L.x,w=run*8.7+.8*sin(run*2.3)+.3*sin(L.y*.9+run);
   float fold=.5+.5*sin(w);
   c*=.30+.62*fold*fold;n=normalize(n+vec3(0.,0.,.75*cos(w)));
  }else if(k==7){
   c*=texture2D(prints,U).rgb;
  }else if(k==16){
   // 窓際の幕に印刷された樹林。幹の並びと葉の明暗だけを描き分ける。
   float x=U.x*5.,y=U.y,stem=0.;
   for(int i=0;i<3;i++){
    float s=1.6+float(i)*1.37,q=x*s+float(i)*3.1+.05*sin(y*2.+float(i)),r=floor(q);
    stem=max(stem,(1.-smoothstep(.05,.13,abs(fract(q)-.5+.55*(hash(vec2(r,float(i)))-.5))))*(.55+.45*hash(vec2(r,9.))));
   }
   vec3 leaf=mix(vec3(.10,.12,.045),vec3(.52,.47,.20),cloud(vec2(x*3.,y*3.4)));
   c=mix(leaf,vec3(.055,.045,.035),stem*.86)*(1.+.8*day*smoothstep(27.,28.6,L.x));
  }else if(k==12){
   vec2 q=vec2(U.x*46.,L.y*34.);q.x+=.5*mod(floor(q.y),2.)+.3*noise(q*.6);q.y+=.35*noise(q*.7+4.);
   vec2 t=abs(fract(q)-.5);
   c*=1.-.26*smoothstep(.39,.49,max(t.x,t.y));
   n=normalize(n+.22*vec3(hash(floor(q))-.5,hash(floor(q)+3.)-.5,hash(floor(q)+8.)-.5));
  }else if(k==13){
   c*=.62+.75*cloud(vec2(L.x+L.z,L.y)*31.);
   n=normalize(n+.5*vec3(hash(floor(L.xz*58.))-.5,hash(floor(L.yz*58.))-.5,hash(floor(L.xy*58.))-.5));gloss=.3;
  }else if(k==8)gloss=.55;
  else if(k==9)gloss=.42;
  tone=c*indoors(L,n,day);
  if(k==1&&L.x<7.6&&L.y<.1){
   // 床際の灯体の映り込みと、首振り灯が床へ落とす葉形の光。10月3日の舞台。
   vec3 r=reflect(-e,n);
   if(r.x<-.02){
    vec3 hit=L+r*((.7-L.x)/r.x),b=exp(-pow(abs(hit.z-vec3(8.13,11.67,15.27))/.13,vec3(2.)));
    tone+=exp(-hit.y*1.5)*(b.x*vec3(.03,.05,.95)+b.y*vec3(.62,.50,.30)+b.z*vec3(.66,.04,.05))*.42*step(.7,L.x);
   }
   vec2 q=L.xz-vec2(3.4,13.3);float d=length(q*vec2(1.,.8)),t=atan(q.y,q.x+1e-5);
   float leaf=smoothstep(.62,.80,sin(t*5.+d*1.3+1.1))*smoothstep(.75,1.05,d)*(1.-smoothstep(2.3,3.,d))*smoothstep(-.5,.4,q.x+.4);
   tone+=(c*1.1+vec3(.085,.078,.070))*leaf*(.55+.45*noise(q*1.7));
  }
  if(k==11){
   // 透かし彫りの卵。帯・円花・菱の実際の並びを単純な線で描き、内側の灯を通す。
   float x=U.x*6.,h=U.y;vec2 q=vec2(fract(x)-.5,(h-.5)*2.35);
   float r=length(q*vec2(1.,1.08));
   float ink=max(line(r-.36,.018),line(r-.29,.012));
   ink=max(ink,line(abs(q.x)+abs(q.y)-.13,.018));ink=max(ink,line(abs(q.x)+abs(q.y)-.065,.012));
   ink=max(ink,step(.31,r)*step(r,.35)*step(.5,fract(atan(q.y,q.x+1e-5)*2.8648)));
   ink=max(ink,line(abs(fract(x+.5)-.5)-.045-.02*sin(h*92.),.012));
   float ring=min(abs(h-.23),abs(h-.77));
   ink=max(ink,line(ring,.006));ink=max(ink,line(ring-.028-.009*sin(x*37.7),.005));
   ink=max(ink,step(.27,abs(h-.5))*step(.62,fract(x*5.+h*9.))*step(abs(h-.5),.37));
   tone=mix(vec3(1.55,1.24,.62),vec3(.20,.12,.035),ink*.82)*c*(.72+.28*abs(dot(n,e)));
  }
  if(gloss>0.){
   vec3 r=reflect(-e,n);float fres=pow(1.-clamp(dot(n,e),0.,1.),4.);
   vec3 env=vec3(.035,.031,.032);
   if(r.x<-.02){
    vec3 hit=L+r*((.3-L.x)/r.x);
    if(hit.y>.1&&hit.y<5.6&&hit.z>3.3&&hit.z<18.4&&L.x<21.)env=mix(vec3(.105,.130,.070),vec3(.080,.130,.230),smoothstep(1.,5.4,hit.y))*(.75+.5*noise(hit.zy*.8));
   }
   if(r.y>.3)env+=vec3(.30,.26,.20)*pow(noise((L.xz+r.xz/r.y*(6.-L.y))*.9),7.);
   if(L.x>21.&&L.y<2.7&&r.x>.05){
    vec3 hit=L+r*((28.7-L.x)/r.x);
    if(hit.y<6.&&hit.z>7.8&&hit.z<14.8)env=mix(vec3(.03),vec3(.80,.85,.9),day);
   }
   tone+=env*gloss*(.10+.90*fres)*(k==9?1.8*(c+.15):vec3(1.));
  }
 }
 if(any(isnan(tone))||any(isinf(tone)))tone=vec3(.02);
 // ここまでは線形の明るさ。会場の描画は画面の値をそのまま合成するため、最後に変換する。
 gl_FragColor=vec4(haze(pow(max(tone,0.),vec3(1./2.2)),P),1.);
}`

export function shading(light,prints){
 const uniforms={...light.uniforms,prints:{value:prints}}
 const solid=new T.ShaderMaterial({vertexShader,vertexColors:true,side:T.DoubleSide,uniforms,fragmentShader:varyings+air+body})
 const glass=new T.ShaderMaterial({vertexShader,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms},transparent:true,depthWrite:false,
  fragmentShader:varyings+air+`
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
   float f=pow(1.-abs(dot(n,eye)),4.);
   gl_FragColor=vec4(col*(.10+.25*f),.055+.32*f);
  }`})
 for(const m of [solid,glass])m.forceSinglePass=true
 return {solid,glass}
}
