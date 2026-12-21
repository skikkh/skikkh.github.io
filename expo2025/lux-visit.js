// 016 C02。平面は入口から奥へ d=-v、横は lux-frame.js の u。案内板と会期の点群を基準にする。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {texture,releaseTexture} from './data.js'
const world=(u,y,d)=>[192.891+.86015*u-.51004*d,y,-201.804+.51004*u+.86015*d]
const along=(x,z)=>.86015*(x-192.891)+.51004*(z+201.804)
const depth=(x,z)=>-.51004*(x-192.891)+.86015*(z+201.804)
const pi=Math.PI,tau=pi*2,{cos,sin,abs,min,max}=Math
const boxes=[
 // u,d,正面の向き（+dが0）、幅、奥行き、内装色、表示枠
 [19.62,22.91,-pi/2,3.47,1.75,0xe49a17,0],
 [19.59,26.51,-pi/2-.075,3.46,1.77,0x1ca241,1],
 [17.74,28.88,pi+.12,3.31,1.75,0x16b5d8,2],
 [14.27,28.96,pi-.14,3.36,1.68,0xb077ac,6],
 [13.36,22.16,.024,3.92,1.66,0xd32428,4]
]
const frontBeds=[[8.05,9.32,-12.56,-11.58],[6.49,11.08,-14.92,-13.91],[8.11,14.55,-17.36,-16.36],
 [6.45,14.54,-21.48,-19.63],[19.15,24.44,-9.23,-7.91],[16.6,20.45,-.88,1.25],[22.47,23.77,-6.5,4.91],[14.87,18.04,13.15,14.47],
 [10.27,14.54,-12.56,-11.58],[11.89,14.54,-14.92,-13.91],[8.33,14.64,-9.69,-9.14],[21.8,24.96,-16.13,-14.12],[20.93,23.86,-11.5,-9.92],[19.15,23.82,-7.23,-6.76]]
const lamps=[[14.2,16.91],[14.19,14.37],[6.72,14.37],[8.4,16.94],[14.2,12.05],[19.7,8.5]]
const shades=[[18.75,-8.23],[18.75,-11.52]]
const seats=[[9.79,12.05],[11.425,14.39]]
const cx=1.25,cz=26.91,level=.135
const drape=0x171523,black=0x10101a,frame=0x2c2930,metal=0x565564,white=0xfff8ed
const netX=i=>-2.065+6.83*i/144,netZ=i=>9.515+6.86*i/144
function netHeight(u,d){
 const x=pi*(u-netX(0))/6.83,z=pi*(d-netZ(0))/6.86
 return .448-.086*sin(x)*sin(z)-.018*(sin(3*x)*sin(3*z))**2
}
// 乗り口から荷重が移るにつれ、足元の高さと網の頂点を同じ量だけ沈める。
function depression(u,d){
 return .041*min(1,max(0,1.23*min(u-netX(0),netX(144)-u,d-netZ(0),netZ(144)-d)))
}
// 限られた開口だけを nav の建物占有セルに優先する。中庭の店や客席は別の判定。
export function luxLevel(x,z){
 if(x<172||x>227||z< -224||z> -161)return null
 const u=along(x,z),d=depth(x,z)
 const inBox=(l,r,a,b)=>u>=l&&u<=r&&d>=a&&d<=b
 if(!inBox(-3,25,-22,32.2))return null
 if(frontBeds.some(([l,r,a,b])=>inBox(l-.09,r+.09,a-.09,b+.09)))return false
 if(inBox(16.78,17.23,-13.67,-7.11)||shades.some(([a,b])=>Math.hypot(u-a,d-b)<.49))return false
 if(seats.some(([a,b])=>abs(u-a)<.481&&abs(d+b)<.69))return false
 if(inBox(10.72,21.15,14.38,14.86)&&abs(u-13.475)>.845)return false
 if(inBox(14.65,23.95,-9.04,14.61)){
  if(inBox(14.95,17.22,-7.36,-6.89)||inBox(14.95,17.22,-6.04,-5.6))return false
  if(inBox(18.91,23.04,-6.71,-2.63)||inBox(19.24,22.46,3.48,12.98))return false
  if(d<11.26&&u<(d>-.32?17.62:d> -4.72?16.72:14.94))return false
  if(u>22.47)return null
  return .036
 }
 if(inBox(11.02,14.68,11.03,14.63)){
  if(u<11.26||d<11.28)return false
  return .036+.099*max(0,min(1,(d-13.29)/1.34))
 }
 if(inBox(7.12,9.4,1.91,17.82))return false
 if(inBox(.48,1.77,5.8,6.68))return min(level,max(0,(d-5.8)*.31))
 if(inBox(12.63,14.32,14.55,15.14))return level
 if(inBox(15.32,16.99,19.68,20.54)){
  if(d>20.28&&abs(u-16.155)>.69)return false
  return level
 }
 if(inBox(10.75,21.21,14.54,20.122)){
  if(d>18.79&&(abs(u-15.1)<.31||abs(u-17.21)<.31))return false
  if(inBox(11.34,20.57,15.06,19.75))return level
  return false
 }
 if(inBox(8.56,11.45,23.79,25.19))return level
 if(inBox(10.75,22.03,20.12,31.17)){
  if(!inBox(11.34,21.47,20.53,30.6))return false
  for(const [a,b,t,w,h] of boxes){
   const dx=u-a,dz=d-b,l=cos(t)*dx-sin(t)*dz,f=sin(t)*dx+cos(t)*dz
   if(abs(l)<w*.5+.24&&f> -h-.28&&f<.24||abs(l)<.74&&abs(f-.27)<.34)return false
  }
  if(abs(u-15.92)<.79&&abs(d-25.8)<.44)return false
  return level
 }
 if(inBox(7.21,8.78,18.01,22.46)||inBox(5.47,8.78,18.04,19.35))return level
 if(inBox(-2.89,9.33,21.72,32.14)){
  if(!inBox(1.54,8.68,22.34,31.52)||Math.hypot(u-cx,d-cz)<3.45)return false
  return level
 }
 if(inBox(-2.93,9.1,5.81,21.73)){
  if(d<6.54||u< -2.27||u>7.01||d>19.65)return false
  if(u>6.56&&d>17.39&&(d<17.98||d>19.35))return false
  if(d>9.41&&d<17.19&&u< -1.9)return false
  if(d<8.77){
   if(u<.49||u>5.13&&d<6.68)return false
   return level
  }
  if(d<9.67&&u<5.36||d>16.58&&u<5.43)return false
  if(u>4.92){
   if(d<17.3&&u<5.27&&!(d>10&&d<15.79))return false
   if(d>10&&d<15.79)return level+.31*min(1,max(0,(5.59-u)/.67))
   return level
  }
  if(d>16.46)return u< -1.9?false:.41
  return netHeight(u,d)-depression(u,d)
 }
 return null
}
const surface=()=>varying+air+shade+`
uniform float captureFloor;
uniform sampler2D ink,faces;
uniform float loaded;
uniform vec3 pressed;
uniform vec2 touchUV;
varying float finish;
float hash(vec2 p){vec3 k=fract(p.xyx*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}
float line(float d,float r){return 1.-smoothstep(r*.57,r,abs(d));}
float star(vec2 uv,float scale){
 vec2 m=uv*scale;
 vec2 s=floor(m);
 float q=hash(s);
 return smoothstep(.55,.99,q)*line(length(fract(m)-vec2(hash(s+11.),hash(s+24.))),.025+.123*q);
}
// 協会の全周記録。137・145・153・161秒と、場面の間の147・150・160秒。
// 投影面ごとの2画素の内側に納め、隣の場面の色を拾わない。
vec2 wallUV(float shot,vec2 h){
 vec2 uv=clamp(vec2(.5+.5*h.x,1.-h.y),0.,1.);
 vec2 pixel=shot<3.5?
  vec2(2.+mod(shot,2.)*1024.,1218.+floor(shot*.5)*608.)+uv*vec2(1020.,604.):
  vec2(2.+(shot-4.)*682.,2434.)+uv*vec2(676.,416.);
 return pixel/vec2(2048.,3040.);
}
vec3 overhead(float shot,vec2 uv,bool upper){
 vec2 t=clamp(uv,.0,1.),pixel;
 if(shot<3.5){
  pixel=vec2(1408.,0.)+vec2(mod(shot,2.)*320.,floor(shot*.5)*608.);
  pixel+=upper?vec2(2.,2.)+t*vec2(316.,380.):vec2(2.,386.)+t*vec2(316.,220.);
 }else pixel=vec2((shot-4.)*682.+(upper?2.:342.),2854.)+t*vec2(336.,184.);
 return texture2D(faces,pixel/vec2(2048.,3040.)).rgb;
}
void main(){
 if(P.y<captureFloor)discard;
 vec2 dp=P.xz-vec2(192.891,-201.804);
 vec2 p=vec2(dot(dp,vec2(.86015,.51004)),dot(dp,vec2(-.51004,.86015)));
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 float on=max(night,smoothstep(.15,.8,after));
 float f=pow(1.-abs(dot(n,v)),3.);
 vec3 c=col;
 int k=int(finish+.5);
 float y=P.y;
 vec2 delta=p-vec2(1.25,26.91);
 float r=length(delta),a=atan(delta.y,abs(delta.x)+.0001);
 float clock=mod(time-89.,40.);
 // 協会VR 89、97、105、113、121秒。実際の映像の数場面に限定。
 float pulse=smoothstep(6.,8.,clock)*(1.-smoothstep(14.,16.,clock));
 float dim=1.-.82*smoothstep(14.,16.,clock)*(1.-smoothstep(31.,34.,clock));
 float fade=1.-.83*smoothstep(34.,36.,clock)*(1.-smoothstep(38.,40.,clock));
 vec3 red=vec3(1.,.032,.132),blue=vec3(.015,.42,1.);
 vec3 lightBand=mix(blue,red,.5+.5*sin(15.*a+1.3));
 if(k==0||k==16){
  c*=.62+.24*n.y+.17*dot(n,normalize(vec3(.8,.45,.32)))+.13*f;
  if(k==16)c*=.96+.04*sin(y*340.+sin(36.*(p.x+p.y)));
  c*=.73+.27*smoothstep(.135,.54,y);
 }else if(k==1){
  c*=1.6;
 }else if(k==2||k==3||k==17||k==19){
  float lum=.65+.34*max(0.,dot(n,sun))+.18*f;
  if(k==3){
   vec2 cell=p*vec2(8.,4.);
   cell.y+=.5*mod(floor(cell.x),2.);
   vec2 seam=abs(fract(cell)-.5);
   float stone=hash(floor(cell));
   lum*=.75+.326*stone+.07*hash(floor(170.*p));
   if(on<.98){
    float sunlit=lightAt(P,vec3(0.,1.,0.));
    c*=mix(vec3(.53,.6,.71),vec3(1.),sunlit);
   }
   float wall=min(abs(p.x-17.37),abs(p.x-19.17));
   if(p.y>3.5&&p.y<11.)lum*=.7+.3*smoothstep(.03,.65,wall);
   lum*=1.-.26*smoothstep(.475,.499,max(seam.x,seam.y));
  }
  c*=lum;
  if(k==17){
   c+=vec3(.042,.068,.014)*max(0.,dot(-n,sun));
   c*=.8+.23*smoothstep(.04,.22,y);
   c+=vec3(.036,.077,.024)*smoothstep(.046,.164,y);
  }
  if(k==2&&y<.06&&n.y>.88&&on<.96)c*=.59+.41*lightAt(P,vec3(0.,1.,0.));
  c=mix(c,c*vec3(.24,.246,.35)+vec3(.085,.056,.021)*exp(-3.7*y),on);
  if(k==19)c+=vec3(.055,.098,.125)*smoothstep(.18,1.,y)+vec3(.026,.045,.12)*on;
  if(k==3||k==19)c+=on*vec3(.045,.071,.18)*exp(-.055*abs(p.y));
  if(on>.01){
   vec2 g=vec2(abs(p.x-14.2),abs(p.y+14.37));
   float nearest=min(length(g),min(length(g-vec2(0.,2.54)),length(p-vec2(8.4,-16.94))));
   nearest=min(nearest,min(length(p-vec2(6.72,-14.37)),length(p-vec2(19.7,-8.5))));
   c+=vec3(.54,.437,.222)*on*exp(-1.46*nearest);
  }
  c=haze(c,P);
 }else if(k==27){
  vec2 stone=p*26.;
  float shift=hash(floor(stone));
  float dust=hash(floor(stone*3.));
  c*=.68+.48*shift+.16*dust-.14*smoothstep(.39,.5,length(fract(stone)-.5));
  if(on<.98)c*=.57+.43*lightAt(P,vec3(0.,1.,0.));
  c*=mix(vec3(1.),vec3(.27,.29,.42),on);
 }else if(k==24){
  c=mix(c,mix(vec3(.071,.108,.224),vec3(.487,.017,.176),(1.-smoothstep(1.7,11.,p.x))*(1.-smoothstep(4.,12.,p.y))),on);
 }else if(k==23){
  c=mix(vec3(.62,.65,.55),vec3(2.3,1.89,.91),on);
 }else if(k==4){
  c*=.7+.17*sin(46.*(p.x+p.y))+.13*sin(88.*(p.x+p.y));
  c+=.02*f;
  if(p.y>21.8&&p.x<9.2){
   float pool=pow(max(0.,cos((p.x-1.25)*2.21)),4.)*(1.-smoothstep(.7,3.15,abs(y-3.2)));
   c+=(vec3(.121,.009,.038)+.051*lightBand)*(.17+.83*dim)*(.62+pool);
  }
 }else if(k==5||k==20){
  c=texture2D(ink,U).rgb*(k==5?mix(.92,.44,on):1.);
  if(k==5){
   vec3 R=reflect(-v,n);
   c+=atmosphere(R)*(.05+.19*f)*(.34+.66*smoothstep(-.25,.22,R.y));
  }
 }else if(k==6){
  c=mix(c,texture2D(faces,vec2(U.x*.6875,U.y*.4)).rgb,loaded);
  c*=1.04;
 }else if(k==7){
  vec2 j=abs(U-.5);
  float bezel=smoothstep(.47,.49,max(j.x,j.y));
  vec2 h=vec2(a*1.98,y-3.45);
  float wave=length(h+vec2(0.,.26*sin(3.*h.x+.44*time)));
  c=mix(blue,red,smoothstep(-1.65,1.52,h.y+sin(h.x*2.+clock*.31)));
  c=(.34+.43*sin(wave*2.1)+.39*pulse)*c;
  c+=vec3(1.6,.94,1.2)*line(wave-1.21-.27*sin(clock*.74),.21);
  c+=vec3(1.31,.535,.24)*pulse*line(h.y+1.2,.56)+star(h,6.)*.74;
  c+=pulse*vec3(.44,.126,.003)*line(h.y+1.32,.13);
  // 97秒は橙色の緯線、105秒で消灯、113秒の赤青のハートを経て小さい光へ変わる。
  if(clock>=16.&&clock<23.)c=vec3(.027,.011,.037);
  if(clock>=23.&&clock<31.){
   vec2 t=h*vec2(.64,.56);
   float lit=(abs(t.x)<.48&&t.y<.49&&t.y>abs(t.x)*1.44-.661&&abs(t.x)>.68*t.y)?1.:0.;
   c=mix(vec3(.031,.017,.067),mix(vec3(1.1,.34,.05),vec3(.087,.84,1.36),step(0.,t.x))+.54,lit);
   c+=vec3(.58,.34,.69)*exp(-1.73*dot(t,t));
  }else if(clock>=31.){
   c=vec3(.021,.01,.033)+lightBand*1.74*line(length(j),.25)*step(.24,hash(floor(vec2(a*6.,y*2.))));
  }
  c*=fade;
  c=mix(c,vec3(.027,.018,.027),bezel);
 }else if(k==8){
  float angle=a*14.5+.27*sin(7.*r+.7*time)+.17*hash(floor(p*75.));
  float spread=line(sin(angle),.4);
  vec3 hue=mix(red,blue,step(0.,cos(angle)));
  c=(.19+.71*spread)*hue+.92*vec3(.78,.64,.68)*line(sin(angle),.135);
  c+=vec3(.132,.021,.04)*pulse;
  c*=max(.0,min(1.,1.42-.191*r))*fade*(.18+.82*dim);
  if(r>4.68)c=vec3(.033,.015,.026);
 }else if(k==9||k==22){
  vec2 h=U;
  float glow=.65+.32*sin(8.*h.x+sin(7.*h.y))+.12*sin(21.*h.y+h.x*5.);
  vec3 gal=mix(red,blue,smoothstep(-1.1,.9,h.x));
  c=gal*(.39+.44*glow)+vec3(.08,.003,.13);
  c+=vec3(.56,.47,.54)*glow*glow*.66;
  c+=vec3(1.3,1.08,1.44)*(star(h,62.)+star(h,147.));
  // 協会記録の第三幕で確認した場面順。映像本編の代わりに区切りごとの投影を使う。
  float phase=mod(time-129.,52.);
  if(phase<6.7){
   c=mix(vec3(.77,.85,1.),vec3(.06,.47,1.),h.y);
   if(k==9&&h.x<-.18&&h.x>-.81&&abs(h.y-.53)<.109){
    vec2 t=vec2((h.x+.81)/.63,(h.y-.421)/.218);
    c+=texture2D(ink,vec2(.575+.368*t.x,.036+.096*t.y)).rgb;
   }
  }else if(phase<=37.){
   float shotIndex=0.;
   if(phase>=13.7)shotIndex=1.;
   if(phase>=16.6)shotIndex=4.;
   if(phase>=19.65)shotIndex=5.;
   if(phase>=23.15)shotIndex=2.;
   if(phase>=30.)shotIndex=6.;
   if(phase>=31.75)shotIndex=3.;
   if(k==9){
    vec2 uv=wallUV(shotIndex,h);
    c=mix(c,texture2D(faces,uv).rgb,loaded);
   }else{
    vec2 uv=(p-vec2(-2.16,9.42))/vec2(7.02,7.05);
    c=mix(c,overhead(shotIndex,uv,y>1.),loaded);
    if(y<1.){
     // 施工写真の床に続く暗い像と星の反射。網越しに見た二壁の位置を視線から解く。
     vec2 toward=vec2(dot(v.xz,vec2(.86015,.51004)),dot(v.xz,vec2(-.51004,.86015)));
     vec2 travel=(p-vec2(-2.16,9.42))/max(toward,vec2(.00001));
     float s=min(travel.x,travel.y);
     vec2 hit=(p-s*toward-vec2(-2.16,9.42))/vec2(7.02,7.05);
     float across=travel.x<travel.y?-hit.y:hit.x;
     float height=s*abs(v.y)/5.378;
     vec2 mirror=wallUV(shotIndex,vec2(across,height));
     float blend=(1.-smoothstep(.9,1.,abs(across)))*(1.-smoothstep(.91,1.,height));
     c=mix(c,texture2D(faces,mirror).rgb,loaded*blend*(.19+.42*f));
    }
   }
  }else{
   c=vec3(.028,.027,.063);
   if(k==9){
    vec2 uv=vec2(h.x,h.y-.55);
    vec3 hue=mix(red,blue,step(0.,h.x));
    // 全周168〜175秒。中央のハートと周囲の小さな反復、赤青二色、タイトル。
    float size=.044+.062*smoothstep(38.,41.,phase)+.35*smoothstep(41.,42.5,phase);
    c+=.64*hue*exp(-length(uv)/size);
    if(phase<43.&&abs(uv.x)<size&&uv.y<.83*size&&uv.y>abs(uv.x)*1.35-1.15*size&&abs(uv.x)>.54*uv.y)c=hue*1.54;
    if(phase>41.35&&phase<43.&&length(uv)>.46){
     vec2 repeatUV=fract(h*vec2(7.,5.))-.5;
     if(abs(repeatUV.x)<.336&&repeatUV.y<.29&&repeatUV.y>abs(repeatUV.x)*1.35-.39&&abs(repeatUV.x)>.54*repeatUV.y)
      c+=mix(red,blue,step(0.,repeatUV.x));
    }
    if(phase>=43.&&phase<46.)c=hue;
    if(phase>=46.&&abs(h.x)<.71&&abs(h.y-.57)<.14){
     vec2 t=vec2((h.x+.71)/1.42,(h.y-.43)/.28);
     c+=texture2D(ink,vec2(.037+.354*t.x,.004+.107*t.y)).rgb;
    }
   }else if(y<1.){
    vec2 t=(p-vec2(-2.16,9.42))/vec2(7.02,7.05);
    float power=phase>=43.&&phase<46.?.73:.27*exp(-6.*abs(t.x-t.y));
    c+=power*mix(red,blue,smoothstep(-.07,.07,t.x-t.y));
   }
  }
  if(k==9)c*=col;
  if(k==22&&y<1.){
   // 照明の点とモジュール境。遠い箇所では発光素子の高周波成分のみを落とす。
   vec2 tile=(p-vec2(-2.16,9.42))/vec2(7.02,7.05);
   vec2 led=tile*896.;
   float lod=1.-smoothstep(.24,.77,max(fwidth(led.x),fwidth(led.y)));
   c*=1.+lod*.134*(cos(6.283185*led.x)+cos(6.283185*led.y));
   if(phase>=31.75&&phase<=37.)c+=vec3(.92,.79,.89)*(star(tile,54.)+star(tile,96.));
   vec2 join=abs(fract(tile*14.+.5)-.5);
   c*=1.-.185*(1.-smoothstep(.001,.008,min(join.x,join.y)));
  }
 }else if(k==29){
  float stitch=abs(fract(U.x*67.)-.5);
  float seam=1.-smoothstep(.002,.004,abs(U.y+.046));
  float wave=7.*sin(U.x*11.)+sin(U.x*4.)*U.y*55.;
  float wrinkle=sin(wave+U.x*83.)*.042+sin(U.x*34.-U.y*7.)*.048;
  c*=.59+wrinkle+.27*f+.15*dot(n,v);
  c+=mix(vec3(.22,.04,.07),vec3(.024,.112,.252),smoothstep(1.,4.,p.x))*(.41+.27*sin(wave+27.*U.x)+f);
  c+=seam*(.058+.22*step(.22,stitch));
 }else if(k==11){
  float pool=line(r-3.75,.92)*pow(max(0.,cos(12.*a)),2.);
  float spec=line(sin(a*13.+.13*hash(floor(p*239.))),.4);
  c+=vec3(.39,.28,.17)*pool+lightBand*(.06+.091*spec)*dim*fade*exp(-.6*abs(r-3.21));
  c+=red*.137*pulse*exp(-.62*abs(r-3.74));
 }else if(k==12){
  c*=.66+.31*f;
  c+=mix(vec3(.076,.09,.124),vec3(.25,.047,.14),on)*(.35+.65*smoothstep(.37,3.4,y));
 }else if(k==13){
  float dt=time-pressed.z;
  bool tap=dt>=0.&&dt<1.35&&distance(p,pressed.xy)<.467;
  vec2 h=U-(tap?touchUV:vec2(.5,-.15));
  c=mix(blue,red,smoothstep(-.38,.38,h.x+.23*h.y))*.82;
  c+=.78*line(length(h)-(tap?.08+.85*dt:.44+.18*sin(1.44*time)),.23);
  c+=.79*line(sin(atan(h.x,h.y)*60.),.43)*line(length(h)-.61,.04);
  c+=.31*line(sin(atan(h.x,h.y)*60.),.44)*line(sin(length(h)*47.),.15);
  c+=vec3(.32,.37,.26)*smoothstep(.21,.74,length(h));
 }else if(k==14){
  c+=vec3(.08,.12,.22)*f+lightBand*.15*dim;
 }else if(k==15){
  c+=vec3(.12,.094,.078)*exp(-.26*dot(p-vec2(16.1,24.85),p-vec2(16.1,24.85)));
  c+=vec3(.09,.044,.001)*exp(-.91*abs(p.x-19.12))+.082*vec3(.4,.64,.87)*exp(-abs(p.y-28.52));
 }else if(k==18){
  vec2 h=vec2((16.1575-p.x)/9.64,(y-1.82)/4.11);
  c=vec3(.052,.061,.062)+exp(-58.*dot(h,h))*mix(red,blue,smoothstep(-.077,.077,h.x));
  vec2 g=abs(h);
  if(g.x<.071&&h.y<.067&&h.y>g.x*1.23-.091&&g.x>.6*h.y)c=mix(red,blue,step(0.,h.x))*1.38;
 }else if(k==30){
  float light=.71+.43*max(0.,dot(n,sun))+.09*f;
  float gap=1.-smoothstep(.0,.104,1.-U.y);
  float grain=.978+.04*hash(floor(185.*vec2(y,p.x+p.y)));
  c*=grain*light*(1.-.25*gap)*(.74+.26*smoothstep(.09,.55,y));
  c+=vec3(.016,.053,.067)*smoothstep(.02,.78,y);
  c=mix(c,c*vec3(.28,.32,.56)+vec3(.024,.037,.059)+vec3(.141,.085,.031)*exp(-4.1*y),on);
 }else if(k==28){
  vec3 R=reflect(-v,n);
  c=mix(vec3(.089,.096,.132),vec3(.023,.027,.061),on);
  c+=atmosphere(R)*(.062+.23*f)*(.65+.29*R.y);
 }else if(k==25){
  vec3 R=reflect(-v,n);
  vec3 ref=atmosphere(R)*.34+mix(vec3(.081,.125,.161),vec3(.026,.051,.134),on);
  gl_FragColor=vec4(ref,.117+.45*f);return;
 }else if(k==26){
  vec3 R=reflect(-v,n);
  c*=.45+.44*max(n.y,0.);
  c+=vec3(.91,.41,.32)*pow(max(0.,dot(R,normalize(vec3(-.32,.83,.25)))),18.);
 }else if(k==21){
  float lamp=exp(-1.6*abs(mod(p.y+.2,2.22)-1.11));
  c*=.39+.08*lamp+.023*hash(floor(p*180.));
  c+=vec3(.79,.42,.125)*smoothstep(6.2,13.,p.y)*(.52+.25*lamp);
  if(n.y>.5)c+=vec3(.27,.189,.06)*exp(-8.*abs(p.x-8.26))*smoothstep(5.,12.,p.y);
 }
 gl_FragColor=vec4(max(c,vec3(0.)),1.);
}`

// 案内と壁面図。会期の案内板、swce1j6JWPc 254、296、308秒と協会VRを参照。
function captions(mobile){
 const sheet=document.createElement('canvas'),res=mobile?.75:1
 sheet.width=2048*res;sheet.height=1536*res
 const g=sheet.getContext('2d')
 g.scale(res,res)
 g.fillStyle='#393941';g.fillRect(0,0,2048,1536)
 function text(s,x,y,h,color='white',limit=2048){
  g.fillStyle=color;g.font='600 '+h+'px "Hiragino Sans",Arial,sans-serif';g.fillText(s,x,y,limit)
 }
 function path(points,color='#fff',width=3){
  g.beginPath()
  for(const [x,y] of points)g.lineTo(x,y)
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 text('ルクセンブルクパビリオン',44,82,32)
 text('LUXEMBOURG PAVILION',94,135,34)
 // swce1j6JWPc 254秒。点字痕.py で記録した輝点。判読できない文字は転記せず跡を残す。
 const dots=atob('HAUeBiIGJAYoBioGOAY7Bj4GQAZEBkYGVgZhB2YHbgcoCSoJMAk2CUEJXglmCmkKbAp0CiQNKg0uDTANOg08DUcNUg1WDVgNYg1kDXIOdA4SGBgYHhg0GToZVxlZGVwZXhliGWgZdBp5GowakhqaGqAaphu0G7cbvBvIGxgcJhwxHTQdNx1CHVQdVx1fHWoedB56HnwejB6QHpgemx6eHqgftB+3H8QfyB/KHxQgICAkICYgPSFAIUIhWiFeIWUhdCF6IYohjSGeIaQisiK0IsoiGSwkLCosMiw+LUctSi1YLV4tYC11Lnguei6MLo4uly6qLrAuuS6+LsouzC7QLtIuIS8kLyovLC8wLzgvPDBIMFAwVjBsMHYweDB7MYMxjDGOMZIxlDGaMaAxrjKwMrQytjK/Mswy0jIWMxozHDMlMyczNjQ4NDw0SjRONFA0XDRhNGQ0bDR2NXg1gjWENYw1mDWaNZ42sDa8Ns02Dj8QPxQ/HD8iPyw/PT8yQEhATkBUQFpAYEBiQHlBf0GIQZBBn0GqQqxCskK7QsBCw0LIQhRDFkMgQyJDJkMoQzRERkRJRExEUURURFdEXERiRGZFaEV4RXpFfUWORZBFlkWgRaJFpUatRrBGx0bJRs5GDEcPRxFHIkcuRz5IQEhMSE9IUkhaSF1IY0hoSXpJfkmOSZZJoEmiSatJsEnESchJzUkMUxJTFlMcUx5ULVQvVDNUNVQ4VDtUSlRMVFBUUlRWVVhVaFVuVXNVflWAVYRVhlWKVYxVllaeVqZWrla+VsNW0FYKVgxWEFYWVhxWzlYYVx5XJFcwVzlXO1dBV0dXUldeWHBYdFh2WHxYgViMWZZZnFmeWaRZp1mtWa9ZtVnEWQpazFrPWtFa3FoYWxxbJFs2WzxbP1tCW0tcTVxZXFxcalxuXHRcgFyHXJZdmF2cXahdql2tXbVd0F4LZw1nFmcZZxxnLmc0ZzZoQmhIaFJoZmhkaWppb2l1aXdpEWsUaxdrHWslay5sMWw2bEBsRmxIbE5sYG1kbWZtam1ybXhte219bQtvDm8abyNwMXBDcEZwVHFkcWxxcHFycXhxfnEYfCB8JHwqfDZ9Pn1EfUh9XH1ffWJ9bn5xfnx+fn6Ifo5+lH4afx5/JH8qfyaANoA8gD6AQoBEgEiAUIBagGKBaIFsgXKBdIGFgYqBkIGUgZqBnIIYgx6DJoQ2hDiEPIRChEqEToRihW6FdIWAhomGkYadhhyQIpAlkCuQNJE9kUORT5FVkW+ScpJ1knqShJKGkpaSnJKekpiTGpQglC6VMpVAlUSVRpVMllCWUpZelnCWc5Z5lnyXjZeSl5aXmJeel6KXpJccmSKZKJkymT6ZQJlEmVKZWJlcmV6ZYplumnCagpqFmoiai5qNmpaanpqkmii7Lrs6vDy8RrxSvFS8WLwkwC7AN8A9wE/BU8FVwVnBIsMlwyjDPcNHxErETcRQxCrQLNA80ULRSNFa0lzSYtJs0njSftKE0obSitOM0ybVKtUy1TjVPtVC1kjWStZO1lDWVtZd1mDWbdd113vXfteB14rXkNeT1yzaMNoy2j/aSNpP2lHaXdth223bcNt525HblNsl5yfnK+co6zLrNOsm7w==')
 g.fillStyle='#929297'
 for(let k=0;k<dots.length;k+=2)g.fillRect(349+.944*dots.charCodeAt(k),125+.48*dots.charCodeAt(k+1),1.36,1.12)
 text('開館時間  月〜日 9:00〜21:00',45,202,13)
 text('Opening Hours: Mon – Sun 9 – 21 h',95,226,13,'white',214)
 ;['パビリオンの見学は、メインテーマを紹介する','プリショーから始まります。その後、3つの','アクトを通して、ルクセンブルクを形作る人々、','アイデア、風景を知ることができます。','楽しいひとときをお過ごしください。'].forEach((s,i)=>text(s,44,263+17*i,13,'white',254))
 ;['Your visit at the Pavilion starts with','a preshow that will introduce you to','the main theme. Afterwards, there','are three acts in which you will get','to know the people, innovations, and','landscapes that shape Luxembourg.','We wish you a pleasant visit.'].forEach((s,i)=>text(s,96,352+17*i,13,'white',201))
 text('ここからの待ち時間は60分です。',43,493,13,'white',197)
 text('From this point, your waiting',94,518,13,'white',159);text('time is 60 minutes.',94,536,13)
 // 会期の順路板。原画1200×801の角、扉の切れ目、矢印を別々に拾う。
 g.save();g.scale(1.246,1.267);g.translate(-198,-106)
 path([[488,335],[928,354],[1036,597],[418,604],[488,335]],'#fff',2)
 for(const pts of [
  [[580,358],[610,358],[610,389],[580,389],[580,358]],
  [[671,364],[748,365],[748,388]],[[728,365],[728,384],[671,384],[671,364]],
  [[816,393],[816,367],[906,368],[906,460],[876,460],[876,481]],
  [[816,375],[769,375],[769,428],[796,428]],[[816,411],[816,460],[856,460]],
  [[816,460],[733,460],[733,407],[639,407],[639,432]],[[639,453],[639,476],[837,476],[837,461]],
  [[637,414],[599,414],[599,468],[639,468]],[[598,430],[557,430],[557,484],[604,484],[604,542],[572,542],[572,484]],
  [[552,522],[530,522],[530,569],[571,569],[571,583],[636,583],[636,563],[573,563],[573,549]],
  [[596,564],[596,582]],[[693,549],[693,496],[835,496],[835,520]],
  [[835,528],[835,581],[976,580],[974,480],[852,480]],[[915,480],[917,580]],
  [[814,514],[814,582],[693,582],[693,559],[714,559],[714,514]],[[714,559],[714,581]]
 ])path(pts,'white',4)
 const tour=[[474,400],[619,400],[619,365],[657,365],[657,393],[742,393],[742,442],[805,442],[805,402],[832,402],[863,432],[863,470],[844,470],[844,502],[876,502],[876,529],[824,529],[824,505],[799,505],[799,566],[729,566],[729,506],[704,506],[704,549],[680,549],[680,510],[613,510],[613,554],[566,554],[566,509],[516,509]]
 g.setLineDash([2,2]);path(tour,'white',2);path([[437,620],[463,620]],'white',2);g.setLineDash([])
 for(let i=1;i<tour.length;i++){
  const [x,y]=tour[i-1],[u,v]=tour[i]
  if(Math.hypot(u-x,v-y)<26)continue
  g.save();g.translate((u+x)*.5,(v+y)*.5);g.rotate(Math.atan2(v-y,u-x));path([[-1,-2],[2,0],[-1,2]],'white',1.5);g.restore()
 }
 for(const [jp,en,x,y] of [['現在地','YOU ARE HERE',559,399],['プリショー','PRESHOW',772,385],['アクト 1','ACT 1',857,395],['アクト 2','ACT 2',862,546],['アクト 3','ACT 3',748,535],['フードコート','FOOD COURT',621,529],['ショップ','SHOP',534,544],['トイレ','TOILET',574,578],['ツアー','TOUR',432,636],['現在地','YOUR LOCATION',506,636]]){
  text(jp,x,y,7);text(en,x+5,y+10,7)
 }
 for(const [x,y] of [[589,395],[522,619]]){
  g.beginPath();g.arc(x,y,4,0,tau);g.strokeStyle='white';g.lineWidth=1;g.stroke()
  g.beginPath();g.arc(x,y,2,0,tau);g.fill()
 }
 g.restore()
 // 題字は上段の型枠、統計は下段左右の別の面。中央の縦材を空ける。
 g.fillStyle='#23323c';g.fillRect(0,779,1085,551)
 for(const x of [14,511,565,1055]){
  g.fillStyle=x===14||x===565?'#246991':'#8f2243';g.fillRect(x,894,7,438)
 }
 g.fillStyle='#141f28';g.fillRect(0,886,1085,8)
 text('ルクセンブルクの基本情報',235,829,21)
 text('FACTS & FIGURES ABOUT LUXEMBOURG',58,866,22,'white',446)
 text('国籍',51,952,15);text('NATIONALITIES',57,978,16);text('人口',282,938,15);text('POPULATION',306,965,19);text('>675 000',272,1002,35)
 text('人口の47.3%が外国籍',44,1008,10);text('約180の国籍が共存',44,1023,10)
 text('47.3% foreigners',54,1043,10);text('180 nationalities',54,1057,10)
 for(let i=0;i<6;i++){
  const x=196+47*i
  g.beginPath();g.arc(x,1043,7,0,tau);g.moveTo(x-8,1055);g.lineTo(x-10,1082);g.lineTo(x-6,1083);g.lineTo(x-6,1106);g.lineTo(x+5,1106);g.lineTo(x+5,1083);g.lineTo(x+10,1082);g.lineTo(x+8,1055);g.closePath()
  if(i<3)g.fill();else{g.strokeStyle='#fff';g.lineWidth=1.72;g.stroke()}
 }
 text('3',256,1206,58);text('つの公用語',295,1174,18);text('OFFICIAL LANGUAGES',295,1206,17,'white',205)
 text('国民が話す平均言語数：3.6言語',255,1251,13,'white',244)
 text('On average, 3.6 different languages spoken',269,1278,11,'white',228);text('per resident',267,1293,12)
 ;['ルクセンブルク語','フランス語','ドイツ語'].forEach((t,i)=>{
  const x=[101,189,189][i],y=[1184,1153,1246][i]
  g.fillStyle='#fff';g.beginPath();g.ellipse(x,y,46,37,0,0,tau);g.fill()
  path([[x-16,y+28],[x-24,y+46],[x-5,y+35]],'#fff',2);g.fill()
  text(t,x-33,y,8,'#27303a');text(['LUXEMBOURGISH','FRENCH','GERMAN'][i],x-30,y+12,7,'#27303a')
 })
 g.beginPath();g.arc(57,1246,8,0,tau);g.fillStyle='white';g.fill()
 path([[49,1260],[65,1260],[71,1303],[44,1303],[49,1260]],'#fff',2);g.fill()
 path([[581,1218],[637,1177],[686,1184],[714,1139],[749,1164],[741,1202],[775,1224],[749,1276],[667,1268],[644,1236],[581,1218]],'#ddddde',1.4)
 g.setLineDash([4,5]);path([[739,1190],[867,959]],'white',1);g.setLineDash([])
 path([[853,1155],[925,1256]],'#e6e7ee',1)
 text('位置',595,959,16);text('LOCATION',611,987,21)
 text('ヨーロッパの中心にあり、ドイツ、ベルギー、',591,1021,10,'white',174)
 text('フランスと隣接。パリからは高速鉄道で2時間',591,1036,10,'white',174)
 text('In the heart of Europe, neighbouring Germany,',607,1060,9,'white',174)
 text('Belgium, and France, just a 2-hours high-speed',607,1074,9,'white',174)
 text('train ride away from Paris',607,1088,9,'white',174)
 text('面積',905,962,18);text('SIZE',909,988,20);text('2 586 KM²',895,1020,26)
 text('神奈川県とほぼ同じ',894,1056,13);text('Similar to Kanagawa prefecture',903,1081,10,'white',146);text('首都',924,1277,14);text('CAPITAL',932,1297,13)
 text('57 KM',819,936,13);text('82 KM',761,1146,14)
 path([[796,941],[890,941]]);path([[797,955],[797,1212]])
 const border=[[.39,.01],[.48,.08],[.6,.07],[.59,.19],[.76,.33],[.73,.38],[.86,.45],[1,.48],[.89,.59],[.84,.66],[.88,.76],[.75,.88],[.67,.84],[.53,.91],[.42,.89],[.27,.97],[.1,.92],[.16,.81],[.07,.7],[.12,.61],[0,.52],[.08,.37],[.18,.32],[.17,.26],[.28,.19],[.28,.09],[.39,.01]]
 path(border.map(([x,y])=>[805+x*91,957+y*249]),'white',1);g.fill()
 g.beginPath();g.arc(853,1155,7,0,tau);g.fillStyle='#243743';g.fill();g.stroke()
 g.fillStyle='#080817';g.fillRect(1088,0,960,1110)
 // 全周153秒の地図。隣接国、国土の拡大図、地方境と光る現在位置を分離する。
 g.save();g.translate(1094,0);g.scale(3.6,2.32);g.translate(-93,0)
 for(const pts of [
  [[99,474],[108,447],[118,429],[129,443],[148,446],[158,437],[193,425],[236,426],[240,473]],
  [[122,304],[131,300],[163,321],[169,312],[175,291],[173,264],[160,248],[172,240],[190,246],[204,227],[211,225],[224,201],[233,207],[237,169],[247,162],[244,187],[264,198]],
  [[122,304],[116,335],[105,366],[106,388],[117,401],[123,421],[132,413],[148,418],[165,394],[175,362],[192,356],[194,331],[217,339],[227,324],[235,326],[249,360],[268,392],[267,413],[252,416],[264,430],[274,416],[280,385],[266,371],[247,326],[252,306],[273,348],[290,361],[291,391],[312,423]],
  [[228,348],[224,368],[232,365],[228,348]],[[223,375],[221,397],[227,402],[233,374],[223,375]],
  [[160,223],[177,212],[168,201],[184,180],[174,153],[180,124],[195,130],[185,144],[194,158],[197,194],[205,205],[198,221],[160,223]],
  [[143,192],[151,170],[155,159],[166,156],[173,166],[162,195],[143,192]],
  [[144,12],[152,6],[169,12],[168,35],[152,33],[144,12]],
  [[297,2],[285,1],[276,13],[262,38],[251,72],[229,99],[226,138],[234,149],[256,125],[277,95],[283,63],[293,59],[287,88]],
  [[282,316],[275,292],[253,260],[216,242],[255,142]]
 ])path(pts,'#777488',.54)
 const land=[[282,78],[294,86],[296,115],[303,143],[312,162],[317,180],[331,193],[344,200],[346,224],[339,240],[333,261],[330,283],[332,308],[317,296],[308,299],[298,315],[285,316],[279,301],[266,296],[263,278],[271,243],[264,226],[260,204],[251,200],[250,174],[253,146],[262,136],[263,116],[269,97],[276,95],[282,78]]
 g.shadowBlur=27
 for(let i=0;i<2;i++){
  const clr=i?'#ff2155':'#276fff'
  g.shadowColor=clr;path(land.slice(i?16:0,i?31:17),clr,2.6)
 }
 g.shadowBlur=0;path(land,'#eee',.8)
 for(const pts of [[[258,199],[272,177],[291,201],[307,187],[316,181]],[[292,201],[303,218],[306,236],[321,239],[328,231],[345,225]],[[322,240],[322,269],[314,285],[316,297]],[[268,264],[276,278],[298,271],[309,293]]])path(pts,'#92939d',.54)
 g.restore()
 for(const [jp,en,x,y] of [['エスリング','Éislek',1719,311],['','Guttland',1714,513],['','Mullerthal',1822,452],['ルクセンブルク','Luxembourg',1768,595],['','Minett',1758,669]]){
  text(jp,x,y,11,'#cac5ca');text(en,x+6,y+15,11,'#cac5ca')
 }
 for(const i of [-1,1]){
  g.fillStyle=i<0?'#f4324f':'#2cbdff';g.beginPath();g.moveTo(1540,603);g.lineTo(1540+i*32,573);g.lineTo(1540+i*32,548);g.lineTo(1540+i*17,548);g.lineTo(1540,565);g.fill()
 }
 text('出口',1161,1192,35);text('EXIT',1161,1232,38);text('❯❯❯',1314,1227,50)
 text('ボウリングのボールを取って、',1490,1169,21)
 text('1ラウンド遊んでみましょう！',1490,1195,21)
 text('GRAB A BOWLING BALL',1611,1223,21);text('AND PLAY A ROUND!',1611,1247,21)
 g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(1564,1226,23,0,tau);g.stroke()
 for(let i=0;i<3;i++)path([[1503+i*9,1217+i*9],[1542,1217+i*9]],'#fff',2)
 g.fillStyle='#060712';g.fillRect(0,1340,900,196)
 g.shadowBlur=16;g.shadowColor='#33abff';text('ドキ',106,1483,115,'#68ddff')
 g.shadowColor='#ff3954';text('ドキ',487,1483,115,'#ff8b91');g.shadowBlur=0
 text('ルクセンブルクでの一日',1217,1396,48);text('ONE DAY IN LUXEMBOURG',1217,1454,40)
 const tex=new T.CanvasTexture(sheet);tex.anisotropy=4
 if(mobile)tex.onUpdate=()=>{tex.onUpdate=null;sheet.width=sheet.height=1}
 return tex
}

// STDM の見上げと上空。既設の二重膜の表裏それぞれと放射方向の交線を採る。
// 稜線の細かな合流位置は写真からの近似。三角形の外へ直線を伸ばさない。
function seams(roof,Q){
 const g=roof?.geometry
 if(g?.index?.count!==8722*3)return
 const p=g.attributes.position,idx=g.index.array
 const hubs=[[8.92,24.49],[1.8,28.44],[14.82,27.87],[2.34,19.91],[14.88,17.98],[11.54,.21],[9.42,10.75],[17.2,7.23],
  [2.03,-3.83],[2.35,7.28],[16.29,-4.32],[3.317,2.277],[19.734,.24],[16.64,13.52],[9.89,29.8],[8.73,17.25],[9.16,-6.24]]
 const rays=Array.from({length:6},(_,i)=>[cos(pi*i/6),sin(pi*i/6)])
 const stations=new Map()
 function vertex(i){
  if(!stations.has(i)){
   const x=p.getX(i),z=p.getZ(i)
   stations.set(i,[along(x,z),p.getY(i),depth(x,z)])
  }
  return stations.get(i)
 }
 for(let j=0;j<idx.length;j+=3){
  const A=vertex(idx[j]),B=vertex(idx[j+1]),C=vertex(idx[j+2])
  const vx=B[0]-A[0],vz=B[2]-A[2],wx=C[0]-A[0],wz=C[2]-A[2]
  const normal=vz*wx-vx*wz
  if(abs(normal)<.002)continue
  const x=A[0]+(vx+wx)/3,d=A[2]+(vz+wz)/3
  let r=1e6,l=0,h=0
  for(const [u,v] of hubs){
   const f=(u-x)**2+(v-d)**2
   if(f<r){r=f;l=u;h=v}
  }
  if(r<.32)continue
  const rise=normal>0?.009:-.009
  const ax=A[0]-l,az=A[2]-h
  for(const [a,b] of rays){
   const sa=b*ax-a*az,sb=sa+b*vx-a*vz,sc=sa+b*wx-a*wz
   if((sa>=0&&sb>=0&&sc>=0)||(sa<0&&sb<0&&sc<0))continue
   const points=[]
   function edge(L,R,f,g){
    if((f<0)===(g<0))return
    const t=f/(f-g)
    points.push([L[0]+t*(R[0]-L[0]),L[1]+t*(R[1]-L[1])+rise,L[2]+t*(R[2]-L[2])])
   }
   edge(A,B,sa,sb);edge(B,C,sb,sc);edge(C,A,sc,sa)
   const shift=([u,y,v],m)=>[u+b*m,y,v-a*m]
   const [L,R]=points
   Q(shift(L,.014),shift(R,.014),shift(R,-.014),shift(L,-.014),0x94928b,24)
  }
 }
}

// 展示設計者 DSC01890 の中央区画を透視補正。二方向に各23〜24周期、縦横三つずつ。
// 交点ごとに上下を反転した二組の綱。投影面とは別の高さを通り、両端は縁の鳩目に結ぶ。
function woven(light){
 const N=144,P=[],U=[],J=[]
 function strand(type,a,b,at){
  for(let i=a;i<=b;i++){
   const [x,z]=at(i),n=P.length/3
   const y=netHeight(x,z)+(type>2?.006:(i%2===type%2?-.0035:.0035))
   const c=world(x,y,z)
   P.push(...c,...c)
   U.push(-type,i,type,i)
   if(i>a)J.push(n-2,n-1,n,n-1,n+1,n)
  }
 }
 for(const type of [1,2])for(let j=-142;j<=142;j+=2){
  strand(type,max(0,-j),min(N,N-j),i=>[netX(i),netZ(type===1?i+j:N-i-j)])
 }
 // 太い仕切り綱の上に細い留め糸が一目おきに回り込む。
 for(const i of [48,96]){
  strand(3,0,N,j=>[netX(j),netZ(i)])
  strand(4,0,N,j=>[netX(i),netZ(j)])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setIndex(J)
 const mat=new T.ShaderMaterial({
  uniforms:{captureFloor:light.uniforms.captureFloor,loadAt:{value:new T.Vector3()},pixelHeight:{value:1}},
  side:T.DoubleSide,transparent:true,depthWrite:false,
  // 網目が遠近で消えないよう、各綱の幅に画素の半径を加えてから被覆率を求める。
  vertexShader:`
   uniform vec3 loadAt;
   uniform float pixelHeight;
   varying vec4 fiber;
   varying vec3 point;
   void main(){
    vec3 c=position;
    vec2 delta=c.xz-loadAt.xy;
    float type=abs(uv.x);
    float dx=type==4.?0.:1.;
    float dz=type==1.?1.:(type==2.?-1.:(type==3.?0.:1.));
    vec3 axis=normalize(vec3(.86015*dx-.51004*dz,0.,.51004*dx+.86015*dz));
    vec2 q=c.xz-vec2(192.891,-201.804);
    vec2 center=vec2(dot(q,vec2(.86015,.51004)),dot(q,vec2(-.51004,.86015)));
    vec2 margin=min(center-vec2(-2.065,9.515),vec2(4.765,16.375)-center);
    float travel=min(loadAt.z,.05043*max(0.,min(margin.x,margin.y)));
    c.y-=travel*exp(-1.82*dot(delta,delta));
    vec3 transverse=normalize(cross(axis,cameraPosition-c));
    float px=clamp(-2.*(viewMatrix*vec4(c,1.)).z/(projectionMatrix[1][1]*pixelHeight),.00005,.08);
    float radius=type>2.5?.014:.00365;
    float offset=sign(uv.x)*(radius*1.7+.78*px);
    point=c+transverse*offset;
    fiber=vec4(offset,radius,uv.y,px);
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
   }`,
  fragmentShader:`
   uniform float captureFloor;
   varying vec4 fiber;
   varying vec3 point;
   void main(){
    if(point.y<captureFloor)discard;
    float x=fiber.x,stepNo=fiber.z;
    bool mainCord=fiber.y>.008;
    float turn=abs(fract(stepNo*(mainCord?.5:1.)+.5)-.5);
    float knot=1.-smoothstep(.043,.143,turn);
    float r=fiber.y*(1.+(mainCord?.24:.53)*knot);
    float px=max(.81*fiber.w,length(vec2(dFdx(x),dFdy(x))));
    float alpha=clamp((min(r,x+.5*px)-max(-r,x-.5*px))/px,0.,1.);
    float s=clamp(x/r,-1.,1.);
    float phase=stepNo*(mainCord?4.:6.)+s*.42;
    float twill=sin(6.283185*phase)*(1.-smoothstep(.19,.55,fwidth(phase)));
    float rim=smoothstep(.37,.96,abs(s));
    float gleam=.043*pow(max(0.,1.-abs(s+.48)),5.)+.018*twill+.031*knot;
    if(mainCord)gleam+=.036*abs(sin(turn*59.))*knot;
    vec3 tint=mix(vec3(.86,.25,.46),vec3(.19,.52,.91),smoothstep(185.,190.,point.x));
    vec3 c=vec3(.041,.028,.056)+gleam+(.097*rim+.021)*tint;
    gl_FragColor=vec4(c,alpha);
   }`
 })
 mat.forceSinglePass=true
 const mesh=new T.Mesh(g,mat)
 mesh.name='C02 網床の編み綱';mesh.userData.group=11
 mesh.onBeforeRender=r=>{mat.uniforms.pixelHeight.value=r.getRenderTarget()?.height||r.domElement.height}
 return mesh
}

function build(light,mobile,trees,roof){
 const ink=captions(mobile),frag=surface(),uniforms={...light.uniforms,ink:{value:ink},faces:{value:ink},loaded:{value:0},pressed:{value:new T.Vector3(0,0,-50)},touchUV:{value:new T.Vector2()}}
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexColors:true,
  vertexShader:'attribute float kind; varying float finish;\n'+vert.replace('U=uv;', 'U=uv;finish=kind;'),fragmentShader:frag})
 const file=mobile?'m-lux-visit':'lux-visit'
 const req=texture(file)
 let alive=true
 req.then(t=>{
  if(!alive)return
  if(mobile&&!t.onUpdate&&t.image?.removeAttribute)t.onUpdate=()=>{
   t.onUpdate=null;t.image.removeAttribute('src')
  }
  t.anisotropy=mobile?4:8
  uniforms.faces.value=t;uniforms.loaded.value=1
 },e=>{if(alive)console.warn('C02 映像面',e)})
 mat.addEventListener('dispose',()=>{if(alive){alive=false;ink.dispose();releaseTexture(file,req)}})
 const parts=[]
 let P=[],C=[],U=[],K=[],J=[],name='',basis=null,seed=902
 const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 function part(next){
  if(P.length){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   geo.setAttribute('color',new T.Uint8BufferAttribute(C,3,true))
   geo.setAttribute('kind',new T.Uint8BufferAttribute(K,1))
   geo.setIndex(J)
   const m=new T.Mesh(geo,parts.length?new T.ShaderMaterial({uniforms,vertexShader:mat.vertexShader,fragmentShader:frag,side:T.DoubleSide,vertexColors:true}):mat)
   m.material.uniforms=uniforms
   m.name='C02 '+name;m.userData.group=11;parts.push(m)
   P=[];C=[];U=[];K=[];J=[]
  }
  name=next
 }
 function Q(a,b,c,d,color,k=0,coords=[0,0,1,0,1,1,0,1]){
  const start=K.length
  for(let [x,y,z] of [a,b,c,d]){
   if(basis){
    const [u,v,t]=basis
    ;[x,z]=[u+cos(t)*x+sin(t)*z,v-sin(t)*x+cos(t)*z]
   }
   P.push(...world(x,y,z));K.push(k);C.push(color>>16&255,color>>8&255,color&255)
  }
  U.push(...coords);J.push(start,start+1,start+2,start,start+2,start+3)
 }
 // 箱の高さ基準は下端、幅・奥行き基準は中央。
 function B(x,y,z,w,h,d,c,k=0){
  if(w<=0||d<=0||h<=0)return
  const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h
  Q([l,y,b],[r,y,b],[r,t,b],[l,t,b],c,k)
  Q([r,y,a],[l,y,a],[l,t,a],[r,t,a],c,k)
  Q([l,y,a],[l,y,b],[l,t,b],[l,t,a],c,k)
  Q([r,y,b],[r,y,a],[r,t,a],[r,t,b],c,k)
  Q([l,t,b],[r,t,b],[r,t,a],[l,t,a],c,k)
  Q([l,y,a],[r,y,a],[r,y,b],[l,y,b],c,k)
 }
 function flat(l,r,a,b,y,c,k=0){
  Q([l,y,b],[r,y,b],[r,y,a],[l,y,a],c,k)
 }
 function sign(x,y,z,w,h,dx,dz,rect,k=5){
  const [l,a,r,b]=rect.map((q,i)=>q/(i%2?1536:2048))
  const v=(u,t)=>[x+u*dx,y+t,z+u*dz]
  Q(v(-w/2,0),v(w/2,0),v(w/2,h),v(-w/2,h),white,k,[l,1-b,r,1-b,r,1-a,l,1-a])
 }
 function pipe(a,b,r,c,k=0,m=6,top=r){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(p).normalize()
  const u=dir.clone().cross(abs(dir.y)<.86?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize(),v=dir.clone().cross(u)
  function at(b,j,s){return b.clone().addScaledVector(u,cos(j*tau/m)*s).addScaledVector(v,sin(j*tau/m)*s).toArray()}
  for(let i=0;i<m;i++)Q(at(p,i,r),at(p,i+1,r),at(q,i+1,top),at(q,i,top),c,k)
 }
 function post(x,y,d,h,r,c,k=0,n=8,t=r){pipe([x,y,d],[x,y+h,d],r,c,k,n,t)}
 function gap(l,r,d,a,b,t,c,k=0){
  for(const [x,u] of [[l,a],[b,r]])B((x+u)/2,0,d,u-x,t,.105,c,k)
  B((a+b)/2,2.55,d,b-a,t-2.55,.105,c,k)
  for(const x of [a,b])B(x,.1,d,.075,2.47,.18,frame)
  B((a+b)/2,2.52,d,b-a,.085,.18,frame)
 }
 function ceiling(l,r,a,b,h){
  flat(l,r,a,b,h,0x17151a)
  for(let i=a+.31;i<b;i+=1.12)B((l+r)/2,h-.19,i,r-l,.19,.085,frame)
  for(let x=l+.8;x<r;x+=2.65){
   B(x,h-.28,(a+b)/2,.041,.075,b-a,metal)
   for(let d=a+.65;d<b;d+=2.5){
    post(x,h-.49,d,.22,.08,frame)
    post(x,h-.503,d,.013,.065,0xb09063,1,8,0)
   }
  }
 }

 // PLATEAU 3-11-0 の壁ごとの横桟と、交互に半幅ずれて回る赤・青の取付帯。
 // 値は壁割り.py で各面のUVを建物の座標に戻して求めた。扉と高窓を除いた区間だけ張る。
 function panel(axis,plane,side,a,b,y,h,redAt,blueOffset,pitch,hardware=true){
  const at=(u,z,off)=>axis?[u,z,plane+side*off]:[plane+side*off,z,u]
  function face(l,r,offset,c,style){
   Q(at(l,y,offset),at(r,y,offset),at(r,h,offset),at(l,h,offset),c,style)
  }
  function rail(u,v,z,height,offset,width,c){
   B(...at((u+v)*.5,z,offset),axis?v-u:width,height,axis?width:v-u,c,2)
  }
  face(a,b,.01,0x43556b,30)
  for(let r=redAt-pitch;r<b+.5;r+=pitch){
   for(const [p,c] of [[r,0x98394d],[r+blueOffset,0x326cb4]]){
    if(p<a+.022||p>b-.022)continue
    face(p-.019,p+.019,.016,c,2)
    face(p+.019,p+.026,.016,0x242f44,2)
   }
   if(hardware)for(const s of [r,r+pitch/2]){
    if(s<a+.045||s>b-.045)continue
    rail(s-.037,s+.037,h-.04,.076,.046,.026,frame)
    rail(s-.013,s+.013,h-.012,.024,.062,.012,metal)
   }
  }
  if(hardware)rail(a,b,h-.021,.042,.023,.026,frame)
 }
 part('案内と待機列')
 // 面1351、5903。二つの案内板の後ろまで回り込む。
 for(let i=0;i<7;i++){
  const k=i%2
  panel(false,17.371,1,.09,10.97,.035+.911*i,.035+.911*(i+1),.756+.892*k,-.405,1.801)
  if(i<4)panel(false,19.153,-1,-6.493,-2.879,.087+.895*i,.087+.895*(i+1),-6.07+.813*k,.357,1.866)
 }

 // 小棟 u=19.152 の西面。20秒の公式空撮で向かいの壁との関係を確認。
 B(19.113,1.06,-4.7,.095,1.05,1.58,frame,19)
 sign(19.06,1.075,-4.7,1.545,1.018,0,1,[2,0,1085,765])
 for(const z of [-5.14,-4.29])for(const y of [1.025,2.08])B(19.058,y,z,.05,.063,.092,frame,2)
 // 基本情報は +u面。+uから見ると画面右は-d。
 B(17.458,1.03,5.54,.033,1.57,3.66,0x253040,19)
 sign(17.48,1.041,5.54,3.633,1.531,0,-1,[2,786,1079,1325])
 for(const d of [3.71,5.53,7.35])B(17.49,1.03,d,.028,1.25,.027,frame,2)
 for(const d of [4.08,5.175,5.94,6.987])for(const y of [1.021,2.254])B(17.51,y,d,.054,.068,.111,frame,2)
 for(const [a,b,d] of [[15.15,16.99,-7.12],[15.12,16.99,-5.82]]){
  for(let i=0;i<3;i++){
   const x=a+(b-a)*i*.5
   post(x,.029,d,.056,.167,black,2,12,.078);post(x,.084,d,.83,.028,black,2)
   post(x,.88,d,.103,.048,black,2)
   if(i)B(x-(b-a)/4,.91,d,(b-a)/2,.048,.012,black,2)
  }
 }
 // 会期映像192・206・236・242秒。待機列を区切る帯、通路の脇の可動式の日傘。
 for(const z of [-9.23,-11.34,-13.45]){
  post(16.99,.029,z,.063,.169,black,2,12,.083)
  post(16.99,.091,z,.814,.028,black,2)
  post(16.99,.888,z,.093,.048,black,2)
  B(16.99,.91,z+1.055,.012,.051,2.11,black,2)
 }
 for(const [x,z] of shades){
  post(x,.029,z,.103,.321,frame,2,16,.288)
  post(x,.132,z,2.467,.022,0x7a7970,2)
  post(x,2.598,z,.091,.049,0xc7c6bc,2,8,.005)
  const edge=(i,r,y)=>[x+r*cos(tau*i/8),y,z+r*sin(tau*i/8)]
  for(let i=0;i<8;i++){
   Q(edge(i,.039,2.604),edge(i,1.36,2.235),edge(i+1,1.36,2.235),edge(i+1,.039,2.604),0xe7e6df,2)
   pipe([x,2.572,z],edge(i,1.36,2.22),.011,frame,2,4)
   pipe([x,2.208,z],edge(i,.624,2.412),.012,metal,2,4)
  }
 }
 function siding(l,r,d,h,lo=.075){
  const n=Math.round((h-lo)/.895)
  for(let i=0;i<n;i++){
   const y=lo+i*(h-lo)/n,dy=(h-lo)/n
   B((l+r)/2,y,d,r-l,dy,.092,0x455363,19)
   B((l+r)/2,y,d-.065,r-l,.044,.06,0x2a303a,2)
   for(let x=l+.2+.895*(i%2);x<r-.023;x+=1.79){
    for(const [off,c] of [[0,0x954459],[.4,0x486eac]])if(x+off<r-.02)B(x+off,y+.045,d-.055,.038,dy-.048,.014,c,2)
    B(x,y-.02,d-.09,.084,.09,.06,frame,2)
   }
  }
  if(lo<.2)B((l+r)/2,.083,d-.065,r-l,.049,.04,0xffb66a,1)
 }
 for(const [l,r,d,h,a,b] of [[10.94,20.975,14.63,4.654,12.36,14.6],[-2.699,7.349,6.085,6.41,.18,2.02]]){
  siding(l,a,d,h);siding(b,r,d,h);siding(a,b,d,h,2.55)
  for(const x of [a,b])B(x,.08,d,.077,2.52,.23,frame)
  B((a+b)*.5,2.51,d,b-a,.074,.24,black)
 }
 // 舗装の張り方向は20秒。点群で敷居高さに至る部分のみ傾斜。
 flat(14.7,18.98,-9.02,-4.47,.036,0xbebcb4,3)
 flat(16.49,22.29,-2.81,3.61,.036,0xbebcb4,3)
 flat(16.49,18.98,-4.47,-2.81,.036,0xbebcb4,3)
 flat(17.42,19.43,3.61,11.08,.036,0xbebcb4,3)
 flat(11,19.43,11.08,13.29,.036,0xbebcb4,3)
 flat(14.62,20.81,13.29,14.56,.036,0xbebcb4,3)
 Q([11,.036,13.29],[14.62,.036,13.29],[14.62,level,14.7],[11,level,14.7],0xbebcb4,3)
 Q([.18,.01,5.8],[2.02,.01,5.8],[2.02,level,6.21],[.18,level,6.21],0xb4b0a6,3)
 part('プレショーと五色の部屋')
 flat(11,20.9,14.65,20.19,level,0x282737)
 ceiling(11.04,20.88,14.72,20.18,4.44)
 B(11.09,0,17.43,.14,4.42,5.45,drape,4)
 B(20.84,0,17.43,.14,4.42,5.45,drape,4)
 gap(11,20.96,14.73,12.36,14.6,4.46,drape,4)
 gap(10.99,21.87,20.12,15.035,17.28,5.87,black)
 // 閉扉時は両開きの継ぎ目を投影がまたぐ。
 for(const [l,r] of [[11.16,15.035],[17.28,20.8]]){
  const a=(20.8-l)/9.64,b=(20.8-r)/9.64
  Q([l,.14,20.057],[r,.14,20.057],[r,4.25,20.057],[l,4.25,20.057],white,18,[a,0,b,0,b,1,a,1])
 }
 Q([15.035,2.6,20.057],[17.28,2.6,20.057],[17.28,4.25,20.057],[15.035,4.25,20.057],white,18,[.6,.599,.365,.599,.365,1,.6,1])

 flat(10.98,21.85,20.15,30.97,level,0x34303b,15)
 ceiling(10.97,21.82,20.18,30.94,5.96)
 B(21.71,.08,25.59,.13,5.94,10.89,drape,4)
 B(16.39,.08,30.84,10.86,5.94,.14,drape,4)
 basis=[10.94,0,-pi/2];gap(20.12,31,0,23.46,25.49,6.44,drape,4);basis=null
 function screen(x,z,id,back){
  B(x,level,z,1.053,2.36,.166,black)
  for(const [i,m] of [[id,1],[back,-1]]){
   if(i==null)continue
   const l=(i%4+.006)/4,r=l+.247,a=Math.floor(i/4)*.5+.002,b=a+.495
   const p=(dx,y)=>[x+m*dx,y,z+.086*m]
   Q(p(-.488,.695),p(.488,.695),p(.488,2.437),p(-.488,2.437),0x455163,6,[l,b,r,b,r,a,l,a])
  }
 }
 for(const [idx,[x,z,t,w,h,c,id]] of boxes.entries()){
  basis=[x,z,t]
  const l=w/2,b=.305,top=3.53
  for(const j of [-1,1]){
   for(const a of [-.195,-h+.2])B(j*(l-.13),level,a,.071,.186,.092,0xad7242,16)
   B(l*j,b,-h/2,.113,top-b,h,0xbd8653,16)
   B((l-.062)*j,b,-h/2,.024,top-b-.075,h-.04,c)
   B((l-.08)*j,b,-.043,.019,top-b-.04,.028,0xffd4a7,1)
  }
  for(const y of [b,top])B(0,y,-h/2,w,.105,h,0xca976a,16)
  for(const y of [b+.108,top-.016])B(0,y,-h/2,w-.15,.012,h-.01,c)
  B(0,b,-h,w-.11,top-b,.09,c)
  B(0,top-.062,-.083,w-.13,.026,.05,0xffe5bf,1)
  for(let i=0;i<5;i++)post((i-2)*.56,top-.13,-.12,.06,.023,metal)
  screen(0,.278,id)
  if(idx===0){
   B(.826,.42,-1.405,1.01,2.47,.38,0xc88a0b)
   for(let j=0;j<5;j++){
    const y=.44+j*.49
    B(.83,y,-1.18,1.075,.049,.45,0xffcd34)
    for(let m=0;m<12;m++){
     const u=.376+m*.083
     B(u,y+.049,-1.134,.066,.27+rand()*.156,.216+rand()*.05,m%2?0xe6ab24:0xfac53d)
    }
   }
   for(const t of [-1,1]){
    B(.83+t*.51,.42,-1.17,.063,2.47,.45,0xf1ba31)
    pipe([-.58,3.25,-h+.072],[-.58+.94*t,1.84,-h+.072],.04,0xebbf3b)
   }
   B(-.56,1.82,-h+.066,1.9,.066,.08,0xe7b228)
   for(let j=0;j<4;j++){
    const a=pi*.5*j+.785
    pipe([-.77,.43,-.84],[-.77,.79,-.84],.015,metal)
    pipe([-.77+.39*cos(a),.42,-.84+.39*sin(a)],[-.77,.76,-.84],.014,metal)
   }
   post(-.77,.79,-.84,.115,.374,0xa91b3e,0,18,.023)
   for(let j=0;j<14;j++){
    const edge=(i,y)=>[-.77+.419*cos(-pi*i/14),y,-.84+.391*sin(-pi*i/14)]
    Q(edge(j,.83),edge(j+1,.83),edge(j+1,1.31),edge(j,1.31),0xdb194f)
   }
   post(-1.28,.42,-.37,.57,.024,white)
   post(-1.28,.99,-.37,.026,.305,white,0,16,0)
   B(-1.27,1.016,-.42,.19,.034,.128,0xf0af33)
  }else if(idx===1){
   for(let i=0;i<290;i++){
    const x=(rand()-.5)*3.13,z=-rand()*(h-.22)-.1
    Q([x,.44,z],[x+.112,.45,z-.03],[x+.089,.477,z+.047],[x,.45,z+.075],i%2?0x85592e:0xbd934e)
   }
   pipe([-.38,.42,-.94],[-.5,1.88,-1.02],.11,0x745138,0,9,.073)
   for(let j=0;j<7;j++)pipe([-.45,1.27+rand()*.42,-.98],[-1.43+j*.407,3.45,-1.42+.63*rand()],.048,0x7d5943,0,6,.023)
  }else if(idx===2){
   for(let j=0;j<6;j++){
    const a=-1.45+j*.065
    pipe([a,.43,-h+.16],[a,2.64,-h+.16],.018,0x1e719a)
    pipe([a,2.64,-h+.16],[a+.32,3.17,-h+.16],.018,0x1e719a)
    pipe([a+.32,3.17,-h+.16],[1.45,3.17,-h+.16],.018,0x1e719a)
   }
   for(const u of [-.94,-.36]){
    B(u,.44,-1.23,.08,.34,.12,metal)
    B(u,.78,-1.22,.53,.06,.56,0x668a9d)
    B(u,.84,-1.452,.51,.69,.052,0x779ba8)
    for(let j=0;j<12;j++)B(u-.22+j*.04,.858,-1.418,.009,.43,.01,0x1f576b)
    B(u,1.31,-1.416,.507,.22,.01,0x8adfff,1)
   }
  }else if(idx===3){
   for(const x of [-1.13,0])B(x,1.62,-1.565,.047,1.13,.051,0x71305b)
   for(const y of [1.61,2.74])B(-.56,y,-1.565,1.18,.043,.05,0x71305b)
   B(1.031,.44,-1.26,.898,1.02,.69,0x4f2b47)
   B(1.031,1.465,-1.49,.88,1.21,.198,0xe2e3fc,1)
   B(1.51,1.456,-1.05,.079,1.22,.975,white)
   for(let j=0;j<4;j++){
    B(1.03,1.49+j*.28,-1.207,.878,.033,.47,0xb7b1bf)
    for(let m=0;m<3;m++)post(.76+m*.236,1.53+j*.28,-1.21,.11+rand()*.086,.071,[0xb92835,0xc1af46,0x89a253][(j+m)%3])
   }
   for(const j of [-1,1])pipe([-.34-.31*j,.42,-.68],[-.34+.31*j,1.14,-.68],.054,c)
   B(-.34,1.12,-.68,1.01,.073,.48,c)
  }else{
   for(let j=0;j<6;j++)for(let m=0;m<8;m++)B(-1.62+m*.463,.51+j*.465,-h+.073,.44,.431,.043+rand()*.104,rand()>.4?0xb6202b:0xe42523)
   B(-.92,.418,-1.21,1.45,1.137,.503,0x201517)
   B(-.92,1.065,-.88,1.434,.09,.332,black)
   for(let j=0;j<52;j++){
    B(-1.586+j*.026,1.152,-.842,.024,.024,.192,white)
    if(j%7!==2&&j%7!==6)B(-1.572+j*.026,1.179,-.873,.012,.027,.116,black)
   }
   for(const j of [-1,1])for(const m of [-1,1])pipe([.47+j*.634,.42,-.8-m*.22],[.47+j*.45,1.11,-.8+m*.22],.057,0xf13731)
   B(.47,1.07,-.8,1.44,.084,.53,0xf03734)
   post(1.61,.42,-.51,2.06,.047,black);post(1.61,.42,-.51,.39,.124,frame,0,8,.06)
   post(1.61,2.48,-.51,.226,.093,0xffd794,1,5,.151);post(1.61,2.706,-.51,.114,.176,black,0,6,.016)
  }
 }
 basis=[15.92,25.8,pi-.26];screen(0,0,3,5);basis=null

 part('球体の映像と操作卓')
 // 公式VR 81〜121秒。奥の反射分を鏡の裏へ対称に置き、実際に歩けるのは手前のみ。
 flat(-2.61,9.14,22.01,31.92,level,0x231c2a,11)
 flat(-2.61,9.14,22.01,31.92,6.18,black,8)
 B(-2.5,0,26.95,.12,6.26,9.93,drape,4)
 B(3.25,0,31.8,11.72,6.26,.11,drape,4)
 gap(-2.67,9.08,22.05,6.99,8.93,6.29,drape,4)
 basis=[9.107,0,-pi/2];gap(21.96,31.97,0,23.46,25.49,7.31,drape,4);basis=null
 // ACT1 → ACT2 の渡り。両棟間の上明かりを残す。
 flat(8.96,11.05,23.44,25.52,level,0x222031)
 B(10.03,2.54,24.48,1.96,.157,2.17,black)
 for(const j of [-1,1]){
  B(10.02,.078,24.48+j*1.019,1.88,.43,.083,metal)
  B(10.02,2.48,24.48+j*.64,1.89,.029,.034,0x308ac6,1)
  for(const i of [9.16,10.91]){
   B(i,.121,24.48+j*.998,.076,2.44,.081,frame)
   for(let k=0;k<9;k++)B(i,.14,24.48+j*(.829+k*.018),.08,2.38,.016,0x282434,4)
  }
 }
 for(const j of [-1,1]){
  const z=cz+4.76*j
  for(let y=3.11;y<6.26;y+=1.31){
   B(3.27,y,z,11.45,.034,.19,metal)
   for(let i=0;i<6;i++)B(-2.26+1.96*i,y,z,.076,1.31,.104,frame)
  }
  B(cx,level,z-j*.12,.045,5.86,.058,frame)
  for(const x of [3,7.46])B(x,2.66,z-j*.084,.286,.126,.069,0x6bffc8,1)
 }
 const sphere=(i,j,r)=>{
  const a=i*tau/36,b=(j-6)*pi/15
  return [cx+r*cos(b)*cos(a),3.45+r*sin(b),cz+r*cos(b)*sin(a)]
 }
 for(let i=0;i<36;i++)for(let j=0;j<12;j++){
  const p=(a,b,r)=>sphere(i+a,j+b,r)
  Q(p(0,0,2.18),p(1,0,2.18),p(1,1,2.18),p(0,1,2.18),0x100e17)
  const cell=[[.052,.059],[.948,.059],[.948,.941],[.052,.941]]
  Q(...cell.map(([x,y])=>p(x,y,2.229)),white,7)
  for(const k of [0,3]){
   const a=cell[k],b=cell[(k+1)%4]
   Q(p(...a,2.18),p(...b,2.18),p(...b,2.229),p(...a,2.229),frame)
  }
 }
 post(cx,5.488,cz,.726,.54,black,0,24)
 // STDMの球体の上の環状トラスと外周の投光器。
 for(let i=0;i<36;i++){
  const pt=(j,y,r)=>[cx+r*cos(j*tau/36),y,cz+r*sin(j*tau/36)]
  for(const r of [4.37,4.62])pipe(pt(i,5.902,r),pt(i+1,5.902,r),.038,metal)
  pipe(pt(i,5.902,4.37),pt(i+1,5.902,4.62),.021,metal)
  if(i%2===0){
   pipe(pt(i,6.163,4.49),pt(i,5.54,4.49),.027,frame)
   pipe(pt(i,5.828,4.42),pt(i,5.5,4.26),.126,frame,0,9,.163)
   pipe(pt(i,5.501,4.26),pt(i,5.487,4.252),.134,i%4?0xdd6670:0xcbdeff,1,9,0)
  }
 }
 for(let i=0;i<36;i++){
  const path=(j,r)=>[cx+cos((i+j)*tau/36)*r,.166+1.254*(1-r/2.662)**3,cz+sin((i+j)*tau/36)*r]
  for(let j=0;j<10;j++){
   const a=j*.234+.32,b=a+.234
   Q(path(0,a),path(0,b),path(1,b),path(1,a),0x20212d)
   Q(path(.47,a),path(.47,b),path(.54,b),path(.54,a),i%2?0x3288ff:0xff335c,1)
  }
 }
 for(let i=0;i<24;i++){
  const a=(i+.5)*tau/24
  basis=[cx+sin(a)*2.811,cz+cos(a)*2.811,a]
  B(0,level,0,.736,.055,.589,frame)
  for(const x of [-.353,.353])B(x,.19,0,.022,.854,.546,0x302a36)
  B(0,.284,0,.693,.042,.081,metal)
  B(0,.975,0,.723,.066,.59,0x343347)
  const q=(x,z,dy=0)=>[x,1.138-z*.281+dy,z]
  Q(q(-.356,.353),q(.356,.353),q(.356,-.316),q(-.356,-.316),0x3f3444,14)
  Q(q(-.171,.211,.009),q(.171,.211,.009),q(.171,-.196,.009),q(-.171,-.196,.009),white,13)
  post(0,1.066,.269,.028,.032,0xff3415,1,10,.016)
  for(const x of [-.353,.353])Q(q(x,.351),q(x,-.317),[x,1.023,-.317],[x,1.023,.351],frame)
  B(0,1.143,-.304,.04,.182,.035,metal)
  B(0,1.29,-.307,.173,.09,.046,black)
 }
 basis=null
 // 隅の短い青赤の線灯の下で折れて次室へ。
 flat(7.14,9.04,17.69,22.14,level,0x211e28)
 flat(7.14,9.04,17.69,22.14,2.63,0x211e28)
 B(9,.13,19.91,.09,2.57,4.52,drape,4)
 B(7.93,.13,17.69,2.22,2.51,.09,drape,4)
 B(6.953,.13,20.8,.098,2.55,2.39,drape,4)
 B(7.965,2.565,19.11,1.66,.055,.036,0xff2c46,1)
 B(8.335,2.565,21.146,.051,.055,1.61,0x398dfb,1)
 part('ネットと四面の映像')
 // 施工写真3、協会VR 129〜177秒。ネットと床LEDを別の高さで保持。
 flat(-2.59,7.32,6.16,20.05,level,0x1c1a24)
 flat(-2.59,7.32,6.16,20.05,5.83,black)
 B(-2.49,0,13.07,.16,5.89,13.8,drape,4)
 B(7.224,0,11.93,.13,5.89,11.54,drape,4)
 B(7.224,2.62,18.85,.13,3.22,2.38,drape,4)
 gap(-2.638,7.31,6.195,.18,2.02,5.86,drape,4)
 B(2.26,0,19.88,9.86,5.83,.12,drape,4)
 B(1.23,0,8.95,7.44,5.85,.118,drape,4)
 B(-1.15,0,7.57,1.897,5.82,2.84,black)
 // swce1j6JWPc 1580〜1582秒。通路突当たり左の扉とその右の出口表示。
 B(.012,.14,7.56,.316,3.14,2.67,0x35303a)
 B(.211,.14,8.063,.084,2.35,1.17,black)
 B(.258,.14,8.063,.032,2.22,1.098,0x434047)
 B(.316,1.102,7.76,.118,.046,.237,metal)
 B(.298,1.173,7.689,.076,.117,.073,black)
 sign(.183,1.322,6.92,.804,.332,0,-1,[1104,1139,1437,1272],20)
 B(1.095,2.625,6.35,.398,.134,.077,0x77f5c6,1)
 B(6.065,2.61,19.74,.31,.109,.04,0x63fca3,1)
 const L=-2.16,R=4.86,A=9.42,D=16.47,Y=.179,H=5.557
 B(1.435,.01,17.122,7.49,5.67,.075,black)
 sign(2.16,.537,17.074,4.04,4.24,-1,0,[1089,0,2047,1110],20)
 for(const z of [A,D])B(1.35,.151,z,7.19,.308,.17,0x282030)
 for(const x of [L,R])B(x,.151,12.945,.171,.303,7.26,0x231d2b)
 Q([L,Y,D],[L,Y,A],[L,H,A],[L,H,D],white,9,[-1,0,0,0,0,1,-1,1])
 Q([L,Y,A],[R,Y,A],[R,H,A],[L,H,A],white,9,[0,0,1,0,1,1,0,1])
 for(const y of [Y,H]){
  Q([L,y,A],[R,y,A],[R,y,D],[L,y,D],y===Y?0x967789:0xb0a9cc,22,[0,0,1,0,0,1,-1,1])
 }
 // 映像側は細い縁と金物、乗り口側は継ぎ目に沿って丸くふくらんだ布張りの保護材。
 for(let side=0;side<4;side++){
  const across=side%2===0,pad=side>=2
  const sign=pad?1:-1,at=(s,y,t)=>across?[s,y,(pad?D:A)+sign*t]:[(pad?R:L)+sign*t,y,s]
  const a=across?L:A,b=across?R:D,coord=across?netX:netZ
  const edge=pad?.253:.002
  const profile=pad?[[-.096,.391],[-.093,.448],[-.074,.46],[-.057,.459],[-.052,.467],[-.037,.466],[-.032,.459],[.097,.473],[.217,.463],[.253,.438],[.253,.318]]:[[-.096,.381],[-.096,.432],[-.077,.448],[-.038,.456],[edge,.452]]
  for(let i=0;i<profile.length-1;i++){
   const [t,y]=profile[i],[v,h]=profile[i+1]
   const lo=across?a:(a+.094),hi=across?b+edge:b-.096
   Q(at(lo,y,t),at(hi,y,t),at(hi,h,v),at(lo,h,v),pad?0x3c3541:0x191625,pad?29:0,[0,t,hi-lo,t,hi-lo,v,0,v])
  }
  for(let i=0;i<=144;i+=2){
   const s=coord(i)
   // 折り返した端糸と露出する鳩目の軸
   pipe(at(s-.021,.447,-.069),at(s+.021,.447,-.069),.0074,metal,0,5)
   for(const k of [-1,1])pipe(at(s+k*.003,.445,-.102),at(s+k*.013,.452,-.069),.0049,black,0,4)
  }
 }
 // DSC01362 と施工写真。薄い座面が縁の上に張り出し、奥の脚と下端がコの字になる。
 for(const x of [-1.36,3.41]){
  B(x,.138,16.844,.94,.05,.403,black)
  B(x,.162,17.022,.94,.431,.047,black)
  B(x,.552,16.799,.94,.047,.482,0x312b33)
  B(x,.594,16.799,.921,.008,.465,0x3b343d)
  for(const k of [-1,1]){
   const a=x+.407*k
   Q([a,.498,16.998],[a,.552,16.898],[a,.552,16.998],[a,.5,16.998],black)
  }
  pipe([x-.461,.584,16.558],[x+.461,.584,16.558],.008,0x565060,0,7)
 }
 part('ケーレブンのレーン')
 // 面6017と5885、ガラス越しの側壁。ガラスの間に露出する小金具。
 for(let i=0;i<7;i++){
  const a=.033+.907*i,b=a+.907
  panel(false,9.17,-1,.094,10.97,a,b,1.32-.864*(i%2),.408,1.807)
  panel(false,7.35,1,6.088,10.97,a,b,6.755+.806*(i%2),-.386,1.643)
 }
 for(const s of [-1,1])for(let i=0;i<=11;i++){
  const d=.647+i*.895
  if(s<0&&d<6.1)continue
  for(const y of [1.025,2.78,3.427]){
   B(8.25+s*.8,y,d,.065,.082,.084,frame)
   pipe([8.25+s*.77,y+.041,d],[8.25+s*.747,y+.041,d],.021,metal,0,6)
  }
 }

 // 幅1.82mの外壁間。協会VR185秒、swce1j6JWPc 1590秒。
 B(8.256,.02,9.765,1.794,.112,15.5,0x60422a,16)
 for(const s of [-1,1]){
  B(8.256+s*.832,.13,9.765,.122,.06,15.5,frame)
  B(8.256+s*.463,.136,9.765,.221,.04,15.5,0x3b3236)
  B(8.256+s*.773,.173,7.37,.069,.616,10.7,0xc8a571,16)
  if(s>0)B(8.256+s*.773,.772,7.37,.21,.061,10.7,0xe8cbad,16)
  else B(7.51,.772,8.314,.307,.061,8.81,0xe8cbad,16)
  B(8.256+s*.851,.131,14.235,.067,2.321,6.61,0xd4ac81,21)
  B(8.256+s*.813,2.15,14.235,.08,.186,6.57,0xb88756,21)
  for(let i=0;i<6;i++)B(8.256+s*.822,1.944,11.3+i*1.09,.047,.41,.05,0xae845b,21)
 }
 for(let i=-2;i<=2;i++)B(8.256+i*.103,.14,7.816,.101,.041,11.6,i%2?0xca9a63:0xe8b673,21)
 // 185秒の全周像。正面から見て右側がボール戻し、左は木枠。
 B(7.51,.47,3.015,.309,.073,1.99,black)
 for(const side of [-1,1])B(7.51+side*.144,.52,3.015,.028,.296,1.99,0xd5b18b,16)
 B(7.51,.496,2.019,.294,.32,.038,0xd5b18b,16)
 for(const z of [2.28,2.51]){
  const at=(i,j)=>[7.51+.108*sin(j*pi/8)*sin(i*tau/12),.652+.108*cos(j*pi/8),z+.108*sin(j*pi/8)*cos(i*tau/12)]
  for(let i=0;i<12;i++)for(let j=0;j<8;j++)Q(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),0xcd1734,26)
 }
 for(const j of [0,1,2]){
  B(8.908,.186+.181*j,2.88,.064,.119,1.44,0xc2a074,16)
  B(8.87,.176,2.21+j*.667,.057,.59,.126,0xab875f,16)
 }
 // 柱の屋外側の赤い機器と金物。小さい印字は識別できた位置だけに留める。
 B(7.15,.162,5.99,.38,2.02,.12,frame,19)
 B(7.15,1.27,5.909,.233,.27,.05,0xb31228,2)
 B(7.15,1.42,5.878,.184,.034,.006,0xffb3a4,2)
 pipe([7.15,1.744,5.91],[7.15,1.744,5.85],.081,0xf02729,1,12,.013)
 for(const z of [6.034,6.195])B(7.327,.243,z,.038,1.95,.036,metal,2)
 // 既存の横壁がある d=10.973 は暗い下がり壁。奥の照明とピンまで見通す。
 B(8.26,2.31,10.973,1.824,3.234,.099,frame,19)
 B(8.26,2.31,10.908,1.824,.637,.062,black)
 sign(8.26,2.444,10.865,1.426,.357,-1,0,[1460,1144,2039,1261],20)
 B(8.26,2.312,14.244,1.81,.087,6.535,0xad8556,21)
 for(const z of [11.8,14.11,16.24]){
  post(8.26,2.282,z,.03,.068,0xe3cdb5,21,9)
  post(8.26,2.276,z,.005,.047,0xffc87d,1,9,0)
 }
 B(8.26,.11,17.524,1.81,2.201,.061,0xd7a274,21)
 B(8.26,.2,17.456,1.282,.598,.047,black)
 B(8.26,.801,17.45,1.129,.626,.072,0x241c1c)
 for(const sign of [-1,1])for(const t of [-1,1]){
  pipe([8.26,1.108+sign*.259,17.399],[8.26+t*.43,1.108,17.399],.009,0xcda36d,1,4)
 }
 for(const t of [-1,1]){
  Q([8.26,.183,13.59],[8.26+.26*t,.183,13.59],[8.26+.517*t,.183,17.423],[8.26,.183,17.423],0xd5a160,21)
 }
 for(let x=-1;x<=1;x++)for(let d=-1;d<=1;d++){
  const a=8.26+.207*(x+d),b=16.825+.207*(x-d)
  post(a,.185,b,.221,.058,white,0,8,.036)
  post(a,.406,b,.071,.036,white,0,8,.022)
  post(a,.477,b,.052,.022,white,0,8,.046)
  post(a,.529,b,.037,.046,white,0,8,.011)
  pipe([8.26+(x+d)*.135,1.113+.082*(x-d),17.408],[8.26+(x+d)*.135,1.113+.082*(x-d),17.39],.021,0xcfb186,1,6,.007)
 }
 for(let i=0;i<13;i++){
  B(9.094,.81,.2+i*.895,.079,2.68,.067,metal)
  if(i<6)B(7.406,.81,6.254+i*.895,.079,2.68,.067,metal)
 }
 for(const j of [1.04,2.8,3.45]){
  B(9.094,j,5.527,.085,.059,10.72,metal)
  B(7.406,j,8.53,.08,.059,4.81,metal)
 }

 part('前庭と膜下の植栽')
 // 外列は grove の幹と樹冠を使い、点群の帯に限って土・低草・支柱を作る。
 const bark=0x997550
 function grass(x,y,d,w,h,count,colors){
  for(let i=0;i<count;i++){
   const s=rand()*tau,r=w*Math.sqrt(rand()),t=tau*rand(),a=cos(t),b=sin(t)
   const u=x+r*sin(s),v=d+r*cos(s),H=h*(.45+.65*rand()),e=.009+rand()*.018
   Q([u-b*e,y,v+a*e],[u+b*e,y,v-a*e],[u+H*.48*a,y+H,v+H*.48*b],[u+H*.18*a,y+H*.72,v+H*.18*b],colors[i%colors.length],17)
  }
 }
 const clump=[0x486225,0x527531,0x7e8d45,0x43593c,0x819560]
 function bush(x,y,z,w,h,colors){
  // 小枝で葉の房をつなぐ。上部の房は木の枝から、低木は土面から出る。
  const root=y<.19?.049:y+.224
  for(let j=0;j<7;j++){
   const a=j*2.39996
   pipe([x,root,z],[x+w*.61*cos(a),y+h*(.49+.052*j),z+w*.61*sin(a)],.009,0x5f5034,2,3,.003)
  }
  const count=y<.19?(mobile?264:485):(mobile?136:250)
  for(let i=0;i<count;i++){
   const a=rand()*tau,t=rand(),r=Math.sqrt(1-t*t)*(.66+rand()*.34)
   const u=x+cos(a)*w*r,d=z+sin(a)*w*r,l=y+h*t,b=tau*rand(),e=.037+rand()*.047
   const dx=e*cos(b),dz=e*sin(b),rise=e*(.42+.56*t)
   Q([u-dx,l,d-dz],[u+.467*dz,l+rise*.63,d-.467*dx],[u+dx,l+rise,d+dz],[u-.467*dz,l+rise*.41,d+.467*dx],colors[i%colors.length],17)
  }
 }
 function sapling(x,d,h,w,c){
  pipe([x,.045,d],[x+.058,h*.77,d+.032],.052,bark,2,7,.022)
  for(let i=0;i<9;i++){
   const t=i*2.4,a=(i+1)/10,H=h*(.3+a*.67),r=w*(1-a)*.72
   const u=x+cos(t)*r,z=d+sin(t)*r
   pipe([x+.021,H*.66,d+.018],[u,H,z],.021,bark,2,5,.007)
   bush(u,H-.23,z,w*.45,.35,c)
  }
 }
 function brace(x,d,r,foot=.11){
  for(const side of [-1,1]){
   pipe([x+side*r,.035,d],[x+side*r*.52,1.27,d+.081],.04,bark,2,6)
   pipe([x+side*r,.035,d+foot],[x,1.28,d-.18],.024,bark,2)
  }
  pipe([x-r*.71,1.14,d+.096],[x+r*.71,1.14,d+.096],.041,0x906f51,2)
 }
 const evergreen=[0x2a4833,0x52673a,0x254229,0x52603b,0x384931]
 for(const [i,[l,r,a,b]] of frontBeds.entries()){
  const w=r-l,h=b-a,x=(l+r)*.5,z=(a+b)*.5
  B(x,-.004,z,w,.058,h,0x6d5137,2)
  for(const side of [-1,1]){
   B(x,.041,z+side*(h*.5-.014),w,.027,.03,0x826e53,2)
   B(x+side*(w*.5-.02),.041,z,.033,.027,h,0x826e53,2)
  }
  for(let u=l+.097;u<r;u+=.215)for(let v=a+.087;v<b;v+=.229){
   if(i===5&&Math.hypot(u-19.734,v-.24)<.62||i===7&&Math.hypot(u-16.46,v-13.66)<.6)continue
   const pad=min(.116,u-l-.021,r-u-.021,v-a-.021,b-v-.021)
   if(pad>.033)grass(u,.054,v,pad,i<4||i>7?.128:.154,mobile?5:9,clump)
  }
  if(i<5||i===8||i===9||i>10){
   for(const [X,Z] of trees){
    const u=along(X,Z),d=depth(X,Z)
    if(u<=l||u>=r||d<=a||d>=b)continue
    // 先端の植え桝で幹が側縁に寄る部分は、支柱の足元を舗装に出さず長手に納める。
    if(min(u-l,r-u)<.3&&min(d-a,b-d)>.49){
     basis=[u,d,pi*.5];brace(0,0,.41);basis=null
    }else brace(u,d,min(.41,u-l-.068,r-u-.068),min(.11,b-d-.072))
   }
  }
 }
 // 低い地被で囲んだ外列。7.23〜7.91mと9.23〜9.92mは植え桝の間の砂利。
 for(const [a,b] of [[-7.91,-7.23],[-9.92,-9.23]])flat(19.15,24.44,a,b,.035,0x827e79,27)
 flat(19.15,20.93,-11.5,-9.92,.035,0x827e79,27)
 flat(23.86,24.44,-11.5,-9.92,.035,0x827e79,27)
 for(const [a,b] of [[-11.54,-9.14],[-13.84,-12.63],[-16.32,-14.9],[-19.63,-17.42]])flat(6.47,14.54,a,b,.029,0xbebdb8,3)
 flat(4.5,6.47,-19.63,-9.14,.029,0xbebdb8,3)
 flat(6.47,8.11,-17.42,-16.32,.029,0xbebdb8,3)
 flat(6.47,8.05,-12.63,-11.54,.029,0xbebdb8,3)
 for(const [x,v] of lamps){
  post(x,.04,-v,.713,.072,frame,2,10)
  post(x,.753,-v,.046,.072,white,23,10)
  post(x,.799,-v,.018,.075,metal,2,10,.001)
 }
 // 点群の0.3〜0.45mの列。STDM 写真60の木口と株元の間にある腰掛け。
 for(const [x,v] of seats){
  B(x,.003,-v,.526,.05,.976,0xa88262,2)
  for(let i=0;i<3;i++){
   const z=-v+.289*(i-1)
   post(x,.053,z,.361,.146,0xcca985,2,15)
   post(x,.414,z,.005,.146,0xe1c298,2,15,0)
   for(let j=0;j<4;j++)post(x,.12+j*.08,z,.009,.148,0xa98865,2,15)
  }
 }
 for(const [l,r] of [[6.78,9.04],[9.04,19.36]]){
  B(17.64,.035,-(l+r)*.5,.31,.015,r-l,0xe5decc,2)
  for(const u of [-.08,0,.08])B(17.64+u,.05,-(l+r)*.5,.034,.008,r-l,0xece7d4,2)
 }
 flat(14.54,18.944,-19.33,-9.02,.029,0xbebdb8,3)
 B(16.684,.011,-2.41,.327,.044,3.11,0x796144,2)
 for(let d=-3.84;d<-.94;d+=.113)grass(16.71,.055,d,.081,.137,12,clump)
 // V3JPE9muGLM 20秒。白い雨受け(19.735,0.237)は既存。地被と点字の方向転換。
 bush(17.66,.097,-.41,.454,.49,evergreen)
 bush(18.75,.103,.182,.371,.415,evergreen)
 sapling(18.293,.021,1.8,.355,[0x738131,0x9d9d2c,0xb5a74b,0x758032])
 for(let i=0;i<65;i++){
  const x=16.84+rand()*3.39,d=rand()*1.83-.73
  if(Math.hypot(x-19.74,d-.24)>.63)grass(x,.054,d,.12,.152,4,[0xe2c76b,0xd4c8a0,0x87a24e,0x8f492b])
 }
 for(const [x,d] of [[15.43,13.83],[17.48,13.66],[22.98,1.55],[22.97,-.45],[22.94,-2.8]])bush(x,.158,d,.36,.476,evergreen)
 // 待機列の曲がり角、swce1j6JWPc 312秒の葉先。外周の高い反応には幹を確認できず。
 sapling(17.39,13.8,2.08,.532,evergreen)
 B(17.64,.037,-4.29,.309,.013,4.97,0xe0daca,2)
 for(let i=-1;i<=1;i++)B(17.64+i*.08,.05,-4.29,.037,.009,4.97,0xece6d4,2)
 B(17.64,.037,-1.65,.598,.013,.594,0xe1dbc8,2)
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)post(17.37+i*.06,.049,-1.918+j*.06,.011,.014,0xece6d4,2,5,.011)
 // 協会VR 1〜33秒。扉の開きは距離で決め、入室してから戻る時も通れるようにする。
 for(const side of [-1,1]){
  part(side<0?'プレショー扉右':'プレショー扉左')
  const x=16.1575+side*1.119,r=x-side*1.115
  B((x+r)/2,.142,20.105,1.115,2.371,.086,0x757074)
  Q([x,.143,20.057],[r,.143,20.057],[r,2.51,20.057],[x,2.51,20.057],white,18)
 }
 part('膜の重ね継ぎ')
 seams(roof,Q)
 part('側扉と背面の高窓')
 for(let i=0;i<7;i++){
  const row=i%2,y=i?.113+.897*i:.01,h=.113+.897*(i+1)
  const side=(a,b)=>panel(false,21.885,1,a,b,y,h,20.868+.872*row,-.415,1.783,false)
  const back=(a,b)=>panel(true,31.003,1,a,b,y,h,12.08-.831*row,.414,1.813,false)
  if(i<3){side(20.121,28.002);side(28.956,31.002)}
  else side(20.121,31.002)
  if(i===5){back(10.943,12.971);back(19.861,21.885)}
  else back(10.943,21.885)
 }
 // 6050/51。白い印字跡の輪郭は原図の明部だけを採寸。文字として補わない。
 B(21.894,.125,28.479,.014,2.646,.913,0x354151,2)
 const mark=[[28.601,1.6],[28.598,1.58],[28.587,1.568],[28.546,1.564],[28.485,1.518],[28.371,1.514],[28.348,1.521],
  [28.335,1.537],[28.335,1.55],[28.346,1.566],[28.367,1.575],[28.451,1.575],[28.503,1.623],[28.58,1.623]]
 const inkAt=i=>[21.905,mark[i][1],mark[i][0]]
 for(let i=0;i<6;i++)Q(inkAt(i),inkAt(i+1),inkAt(12-i),inkAt(13-i),0xb9c4c9,2)
 for(const y of [.33,1.29,2.53])post(21.934,y,28.933,.125,.013,metal,2)

 for(const d of [28.002,28.956])B(21.907,.116,d,.046,2.684,.043,frame,2)
 B(21.904,2.753,28.479,.054,.047,1.003,frame,2)
 B(21.946,.022,28.479,.127,.105,1.011,metal,2)
 B(21.923,.98,28.093,.041,.214,.074,frame,2)
 B(21.957,1.12,28.093,.063,.024,.021,metal,2)
 B(21.983,1.12,28.162,.021,.024,.157,metal,2)
 // 5881/82の連窓。原画像の四枚割りと取付帯を既存の色帯に合わせる。
 for(let k=0;k<=4;k++)B(12.971+1.7225*k,4.59,31.042,.091,.864,.08,frame,2)
 for(let k=0;k<4;k++){
  const x=13.83225+1.7225*k
  Q([x-.823,4.644,31.023],[x+.823,4.644,31.023],[x+.823,5.393,31.023],[x-.823,5.393,31.023],white,28)
  for(const y of [4.643,5.397])B(x,y,31.051,1.669,.037,.1,metal,2)
  for(const i of [-1,1])B(x+.792*i,4.67,31.052,.044,.727,.058,frame,2)
 }
 B(16.416,4.561,31.087,6.963,.054,.165,metal,2)
 for(let row=1;row<=7;row++){
  const y=.113+row*.897
  const rim=(a,b)=>{
   B(21.906,y,(a+b)/2,.048,.044,b-a,frame,2)
   for(let z=20.347;z<b-.028;z+=.895)if(z>a+.028)B(21.951,y-.023,z,.046,.08,.072,metal,2)
  }
  if(row<3){rim(20.127,27.979);rim(28.978,31.01)}
  else rim(20.127,31.01)
  B(16.412,y,31.027,10.94,.044,.051,frame,2)
  for(let x=11.177;x<21.84;x+=.895)B(x,y-.023,31.073,.072,.08,.046,metal,2)
 }
 part('レーンのガラス')
 const facade=parts[parts.length-1]
 for(const [x,a,b] of [[9.084,.163,10.942],[7.412,6.135,10.94]]){
  Q([x,.82,a],[x,.82,b],[x,3.48,b],[x,3.48,a],white,25)
 }
 part('')
 const glazing=parts[parts.length-1]
 glazing.material.transparent=true;glazing.material.depthWrite=false
 const cords=woven(light)
 parts.push(cords)
 const hinges=[-1,1].map((side,i)=>{
  const leaf=parts[6+i],pivot=new T.Vector3(...world(16.1575+side*1.119,0,20.1))
  leaf.geometry.translate(-pivot.x,0,-pivot.z)
  leaf.position.copy(pivot)
  return (d,visible)=>{
   leaf.visible=visible
   const a=max(0,min(1,(d-16.38)/2.07))
   leaf.rotation.y=-side*a*a*(3-2*a)*1.562
  }
 })
 // 指の位置から広がる波紋のみ（V3JPE9muGLM 44秒）。歩行タップは端末の表示領域外で維持。
 function touch(camera,ndc){
  const target=parts[2],{x,z}=camera.position
  if(!target.visible||Math.hypot(along(x,z)-cx,depth(x,z)-cz)>5.6)return false
  const ray=new T.Raycaster()
  ray.setFromCamera(ndc,camera);ray.far=2.25
  const hit=ray.intersectObject(target,false)[0]
  if(!hit||target.geometry.attributes.kind.getX(hit.face.a)!==13)return false
  uniforms.pressed.value.set(along(hit.point.x,hit.point.z),depth(hit.point.x,hit.point.z),uniforms.time.value)
  uniforms.touchUV.value.copy(hit.uv)
  return true
 }
 return {parts,req,touch,hinges,glazing,facade,cords}
}

// 既存躯体は遠くでは閉じたまま使う。外扉と渡りの両端、レーンの下がり壁だけを差し替える。
export function luxVisit(meshes,scene,renderer,light,mobile,trees,ring){
 const host=meshes.find(m=>m.userData.label==='3-11-0')
 // 同じ区画の中庭窓が後ろに面を足す。元の面数以上で、対象の10面を個別に照合する。
 if(!host?.geometry.index||host.geometry.index.count<7097*3||meshes.luxUpdate)return
 const g=host.geometry,p=g.attributes.position,I=g.index.array,cuts=[]
 const expected=[8606,8607,8608,8607,8609,8608,8758,8759,8538,8759,8540,8538,
  8754,8755,8756,8755,8757,8756,8626,8706,8627,8708,8706,8626,8644,8645,8646,8644,8646,8647]
 let cursor=0
 for(const [start,axis,value] of [[5930,depth,14.63],[6048,depth,6.085],[6044,along,10.94],[6005,along,9.107],[5954,depth,10.973]]){
  for(let j=start*3;j<(start+2)*3;j++){
   const k=I[j]
   if(k!==expected[cursor++]||k>=p.count||abs(axis(p.getX(k),p.getZ(k))-value)>.009)return
   if(j%3)cuts.push([j,k])
  }
 }
 let detail=null
 meshes.luxUpdate=pos=>{
  const u=along(pos.x,pos.z),d=depth(pos.x,pos.z)
  const range=Math.hypot(max(0,-2.7-u,u-23),max(0,-22-d,d-32),max(0,pos.y-8))
  if(!detail&&range<(mobile?16:23)){
   detail=build(light,mobile,trees,ring?.find(m=>m.name==='C02 屋根膜'))
   for(const [i] of cuts)I[i]=I[i-i%3]
   g.index.needsUpdate=true
   meshes.push(...detail.parts);scene.add(...detail.parts)
   meshes.luxLevel=luxLevel
   meshes.luxReady=detail.req;meshes.luxTouch=detail.touch
  }else if(detail&&range>(mobile?21:31)){
   for(const [i,k] of cuts)I[i]=k
   g.index.needsUpdate=true
   renderer.releaseDetails?.(detail.parts)
   for(const m of detail.parts){
    const i=meshes.indexOf(m)
    if(i!==-1)meshes.splice(i,1)
    m.removeFromParent();m.geometry.dispose();m.material.dispose()
   }
   detail=null;meshes.luxLevel=meshes.luxReady=meshes.luxTouch=null
  }
  if(detail){
   const [out,one,two,three,bowling,plants]=detail.parts
   if(detail.parts[8]!==detail.facade)detail.parts[8].visible=pos.y>4||d<15||u>19||u< -2
   detail.facade.visible=d>30.92||u>21.79||pos.y>6
   plants.visible=d<17||u>19||pos.y>6
   out.visible=d<21||pos.y>6
   one.visible=d>7&&d<37&&u>4&&pos.y<8
   for(const move of detail.hinges)move(d,one.visible)
   two.visible=d>14&&u<17&&pos.y<8
   three.visible=d> -4&&d<28&&u<16&&pos.y<8
   detail.cords.visible=u> -2.55&&u<7.25&&d>6.16&&d<19.98&&pos.y<5.86
   if(detail.cords.visible)detail.cords.material.uniforms.loadAt.value.set(pos.x,pos.z,pos.y<2.62?depression(u,d):0)
   detail.glazing.visible=bowling.visible=d> -9&&d<21&&u<19&&pos.y<8
  }
 }
}
