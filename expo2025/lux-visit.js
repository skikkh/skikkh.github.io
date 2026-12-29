// 016 C02。平面は入口から奥へ d=-v、横は lux-frame.js の u。案内板と会期の点群を基準にする。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {texture,releaseTexture} from './data.js'
const world=(u,y,d)=>[192.891+.86015*u-.51004*d,y,-201.804+.51004*u+.86015*d]
const along=(x,z)=>.86015*(x-192.891)+.51004*(z+201.804)
const depth=(x,z)=>-.51004*(x-192.891)+.86015*(z+201.804)
const pi=Math.PI,tau=pi*2,{cos,sin,abs,min,max}=Math
// 入口の扉と五つの枠。協会全周33・41・49秒の三つの撮影点と躯体の壁から同時に解いた。扉の中心は順路板とも合う。
const DU=17.97,DW=1.08
const boxes=[
 // u,d,正面の向き（+dが0）、幅、奥行き、内装色、表示枠、画面の横位置・前への離れ・枠との向きの差
 [19.8,22.41,-1.3,3.3,1.4,0xe8a71b,0,.2,.32,-.16],
 [19.8,25.73,-1.845,3.39,1.4,0x1ca241,1,.6,.46,.16],
 [16.36,28.98,3.376,3.33,1.4,0x25aed6,2,-.3,.32,0],
 [13.03,28.92,2.83,3.21,1.4,0x9a5cba,6,-.7,.46,-.08],
 [13.59,22.58,.23,4.6,1.45,0xcb2429,4,-.98,.35,0]
]
const hub=[15.35,25.7,2.228]
const frontBeds=[[8.05,9.32,-12.56,-11.58],[6.49,11.08,-14.92,-13.91],[8.11,14.55,-17.36,-16.36],
 [6.45,14.54,-21.48,-19.63],[19.15,24.44,-9.23,-7.91],[16.6,20.45,-.88,1.25],[22.47,23.77,-6.5,4.91],[14.87,18.04,13.15,14.47],
 [10.27,14.54,-12.56,-11.58],[11.89,14.54,-14.92,-13.91],[8.33,14.64,-9.69,-9.14],[21.8,24.96,-16.13,-14.12],[20.93,23.86,-11.5,-9.92],[19.15,23.82,-7.23,-6.76]]
const lamps=[[14.2,16.91],[14.19,14.37],[6.72,14.37],[8.4,16.94],[14.2,12.05],[19.7,8.5]]
const shades=[[18.75,-8.23],[18.75,-11.52]]
const seats=[[9.79,12.05],[11.425,14.39]]
const cx=1.25,cz=26.91,level=.135
// 奥壁の地図の国形。協会全周153秒を壁の正面へ戻した図の座標。印字と浮き彫りで共用する。
const country=[[712,330],[725,328],[740,322],[752,335],[765,342],[778,332],[792,338],[797,365],[798,400],[806,420],[808,455],[820,485],[842,505],[855,530],[865,550],[890,562],[900,578],[918,572],[940,590],[975,607],[998,600],[992,630],[985,665],[970,690],[955,715],[945,750],[930,775],[922,800],[922,830],[925,865],[905,858],[880,842],[855,832],[825,838],[815,852],[798,868],[775,875],[742,880],[730,855],[712,845],[680,850],[665,835],[655,818],[672,800],[680,770],[695,745],[690,715],[672,700],[655,680],[650,655],[625,625],[615,600],[622,565],[608,548],[625,520],[635,490],[652,470],[660,435],[672,405],[680,380],[705,365]]
const drape=0x171523,black=0x10101a,frame=0x2c2930,metal=0x565564,white=0xfff8ed
// 第3幕の網。協会全周129秒（腰掛けの後ろ）と137〜177秒（網の上）の二つの撮影点から、縁・隅・地図・幕の角度を
// 連立して一辺5.8mとした。順路板の奥壁と内壁の位置とも合う。縁は周囲の床とほぼ同じ高さ。
// 網は投影壁の際まで張られ、残る二辺は鳩目から外へ布が続く。
const NL=-1.42,NA=11.4,NS=5.8,NR=NL+NS,ND=NA+NS,lip=.2
const netX=i=>NL+NS*i/144,netZ=i=>NA+NS*i/144
const benches=[11,13.62,16.2]
function netHeight(u,d){
 const x=pi*(u-NL)/NS,z=pi*(d-NA)/NS
 return lip-.06*sin(x)*sin(z)-.012*(sin(3*x)*sin(3*z))**2
}
// 乗り口から荷重が移るにつれ、足元の高さと網の頂点を同じ量だけ沈める。
function depression(u,d){
 return .03*min(1,max(0,1.23*min(u-NL,NR-u,d-NA,ND-d)))
}
// 限られた開口だけを nav の建物占有セルに優先する。中庭の店や客席は別の判定。
export function luxLevel(x,z){
 if(x<172||x>227||z< -224||z> -161)return null
 const u=along(x,z),d=depth(x,z)
 const inBox=(l,r,a,b)=>u>=l&&u<=r&&d>=a&&d<=b
 if(!inBox(-3,25,-22,32.2))return null
 if(frontBeds.some(([l,r,a,b],i)=>i!==3&&inBox(l-.09,r+.09,a-.09,b+.09)))return false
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
 if(inBox(DU-.82,DU+.82,19.68,20.54))return level
 if(inBox(10.75,21.21,14.54,20.122)){
  // 通路から−u側の扉口をくぐり、投影面の前の小部屋へ入る。
  if(inBox(11.34,14.82,15.06,19.85)||inBox(14.8,15.38,18.32,19.56)||inBox(15.32,20.5,15.06,19.75))return level
  return false
 }
 if(inBox(8.56,11.45,23.79,25.19))return level
 if(inBox(10.75,22.03,20.12,31.17)){
  if(!inBox(11.34,21.47,20.53,30.6))return false
  // 扉板は第1幕側へ開く。両脇の板を除いた中央を通る。
  if(d<21.36&&abs(abs(u-DU)-DW)<.24)return false
  for(const [a,b,t,w,h,,,m,g] of boxes){
   const dx=u-a,dz=d-b,l=cos(t)*dx-sin(t)*dz,f=sin(t)*dx+cos(t)*dz
   if(abs(l)<w*.5+.24&&f> -h-.28&&f<.24||abs(l-m)<.7&&abs(f-g)<.3)return false
  }
  const hx=u-hub[0],hz=d-hub[1]
  if(abs(cos(hub[2])*hx-sin(hub[2])*hz)<.7&&abs(sin(hub[2])*hx+cos(hub[2])*hz)<.31)return false
  return level
 }
 if(inBox(7.21,8.78,18.01,22.46)||inBox(5.47,8.78,18.04,19.35))return level
 if(inBox(-2.89,9.33,21.72,32.14)){
  if(!inBox(1.54,8.68,22.34,31.52)||Math.hypot(u-cx,d-cz)<3.45)return false
  return level
 }
 if(inBox(-2.93,9.1,5.81,21.73)){
  if(d<6.54||u< -2.25||u>7.01||d>19.42)return false
  if(u>6.56&&d>17.39&&(d<17.98||d>19.35))return false
  if(d<8.77){
   if(u<.49||u>5.13&&d<6.68)return false
   return level
  }
  // 地図の前を抜けて投影壁の裏を回り、内壁の端から出口の部屋へ。順路板の折れ方に合わせる。
  if(d<9.2)return u>5.16?level:false
  if(d<10.93)return level
  if(u<NL+.12&&d<ND+.2)return u<NL-.28?level:false
  if(d<NA+.12)return u>NR+.2?level:false
  if(u>4.78&&u<5.42&&benches.some(a=>d>a-.09&&d<a+1.24))return false
  const out=max(u-NR,d-ND)
  if(out>0)return level+(lip+.012-level)*min(1,max(0,(.67-out)/.11))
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
float standGap(vec2 p,vec3 b){
 vec2 q=p-b.xy;
 float s=sin(b.z),e=cos(b.z);
 return length(max(abs(vec2(dot(q,vec2(e,-s)),dot(q,vec2(s,e))))-vec2(.49,.09),vec2(0.)));
}
float frontGap(vec2 p,vec4 b){
 vec2 q=p-b.xy;
 float s=sin(b.z),e=cos(b.z);
 return length(vec2(max(0.,abs(dot(q,vec2(e,-s)))-b.w),dot(q,vec2(s,e))));
}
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
// 網の下は約1.8m低い床の表示面まで空いている。地面より上に置いた薄い窓で視線を延ばし、
// 床、下へ続く二つの投影壁、鋼材の見える残り二辺のどこへ届くかを解く。
// 表示画像は協会全周の撮影点から見下ろした展開なので、届いた点をその撮影点へ戻して引く。
vec3 pit(vec3 ray,vec2 p,float y,float phase,float shotIndex,bool photo){
 vec2 q=vec2(dot(ray.xz,vec2(.86015,.51004)),dot(ray.xz,vec2(-.51004,.86015)));
 q+=step(abs(q),vec2(.00001))*.00002;
 vec2 side=(vec2(-1.42,11.4)+5.8*step(0.,q)-p)/q;
 float t=min(side.x,side.y),base=(y+1.536)/max(-ray.y,.0001);
 bool bed=base<t;
 vec3 X=vec3(p+q*min(t,base),y+ray.y*min(t,base));
 vec2 tile=(X.xy-vec2(-1.42,11.4))/5.8;
 bool screen=bed||(side.x<side.y?q.x<0.:q.y<0.);
 vec3 c=mix(vec3(.77,.85,1.),vec3(.41,.62,.95),bed?.3:0.);
 if(photo){
  vec3 e=X-vec3(2.75,15.57,1.009);
  vec2 uv=.892+.221*e.xy/max(-e.z,.06);
  // 撮影機材に隠れた真下だけは、周りの色を折り返して埋める。
  vec2 o=-abs(uv-vec2(.955,.95));
  float m=length(o);
  if(m<.18)o*=(.36-m)/max(m,.02);
  vec2 low=vec2(.955,.95)+o;
  c=mix(vec3(.11,.105,.12),overhead(shotIndex,screen?low:vec2(.62,.6),false),loaded);
  if(!bed&&screen){
   float across=side.x<side.y?-tile.y:tile.x;
   vec3 edge=texture2D(faces,wallUV(shotIndex,vec2(across,.012))).rgb;
   c=mix(c,edge,loaded*(1.-smoothstep(-.02,.09,min(uv.x,uv.y))));
  }
 }else if(phase>37.){
  // 170〜174秒は左の壁から赤、右の壁から青が床まで続く。175秒と177秒は隅寄りの床だけが光り、178秒は消える。
  vec3 red=vec3(1.,.032,.132),blue=vec3(.015,.42,1.);
  float parting=smoothstep(-.07,.07,tile.x-tile.y);
  if(phase<46.)c=vec3(.028,.027,.063)+(phase>=43.?.73:.27*exp(-6.*abs(tile.x-tile.y)))*mix(red,blue,parting);
  else{
   vec2 at=tile-vec2(.21);
   float spot=exp(-11.*dot(at,at))*(1.-smoothstep(48.4,49.,phase));
   c=vec3(.016,.014,.026)+.92*spot*(phase<47.5?red:mix(blue,red,parting));
  }
 }
 if(!screen){
  float s=side.x<side.y?X.y:X.x,h=.2-X.z;
  float beam=max(line(h-.32,.062),line(h-.54,.062));
  float column=line(abs(fract((s+(side.x<side.y?.14:.86))/1.73)-.5)-.5,.028);
  float hatch=side.x<side.y?max(abs(s-15.08)-.26,abs(h-.79)-.13):max(abs(s-1.18)-.28,abs(h-.8)-.13);
  vec3 steel=vec3(.052,.047,.054)+.15*c;
  steel*=.8+.95*max(beam,.6*column);
  steel*=1.-.5*(1.-smoothstep(-.012,.004,hatch));
  return steel*(.68+.32*smoothstep(1.76,.2,h));
 }
 if(bed){
  // 発光素子とモジュール境。遠い箇所では高周波成分のみを落とす。
  vec2 led=tile*896.;
  float lod=1.-smoothstep(.24,.77,max(fwidth(led.x),fwidth(led.y)));
  c*=1.+lod*.134*(cos(6.283185*led.x)+cos(6.283185*led.y));
  if(phase>=31.75&&phase<=37.)c+=vec3(.92,.79,.89)*(star(tile,54.)+star(tile,96.));
  vec2 join=abs(fract(tile*12.+.5)-.5);
  c*=1.-.185*(1.-smoothstep(.001,.008,min(join.x,join.y)));
 }
 return c*(bed?.93:.86);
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
   if(p.y>25.51&&p.x>9.14&&p.x<10.954){
    c+=vec3(.27,.189,.049)*(.64+.44*max(0.,n.y));
    on*=.061;
   }
   c+=vec3(.042,.068,.014)*max(0.,dot(-n,sun));
   c*=.8+.23*smoothstep(.04,.22,y);
   c+=vec3(.036,.077,.024)*smoothstep(.046,.164,y);
  }
  if(k==2&&y<.06&&n.y>.88&&on<.96)c*=.59+.41*lightAt(P,vec3(0.,1.,0.));
  c=mix(c,c*vec3(.24,.246,.35)+vec3(.085,.056,.021)*exp(-3.7*y),on);
  if(k==19){
   vec3 R=reflect(-v,n);
   c=mix(c.bgr,c,.39);
   c+=vec3(.022,.032,.039)*smoothstep(.18,1.,y)+vec3(.026,.039,.099)*on;
   c+=vec3(.08,.083,.092)*(.57+.41*f)*smoothstep(-.35,.39,R.y)*(1.-on);
  }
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
  float fold=.51+.29*sin(108.*(p.x+p.y))+.094*sin(232.*(p.x+p.y));
  c*=.60+.46*fold;
  c+=.02*f;
  if(p.y>21.8&&p.x<9.2){
   float pool=pow(max(0.,cos((p.x-1.25)*2.21)),4.)*(1.-smoothstep(.7,3.15,abs(y-3.2)));
   vec3 wash=mix(vec3(.012,.042,.092),vec3(.116,.018,.049),pulse);
   c+=(wash+.024*lightBand)*(.37+.63*dim)*(.41+.36*pool)*smoothstep(.03,1.87,y);
   c*=.79+.21*fold;
  }
  if(p.y>19.5&&p.y<19.9&&p.x<1.66){
   // 地図の国形の縁から、−u側の幕へ青い光が回り込む。153秒は弱く、177秒と会期1562〜1572秒は強い。
   float phase=mod(time-129.,52.);
   float near=length(vec2(max(0.,1.23-p.x)*1.5,max(0.,abs(y-2.5)-.75)*.8));
   c+=vec3(.012,.07,.42)*exp(-2.*near)*(phase>43.?1.:.22)*fold;
  }
 }else if(k==49){
  // 奥壁の地図。上映中は投影の反射で灰色に見え、間の時間は縁の赤と青だけが残る。
  float phase=mod(time-129.,52.);
  float gleam=phase<37.?1.:.16;
  c=texture2D(ink,U).rgb*(.66+.34*gleam);
  c+=vec3(.082,.088,.104)*gleam*(.35+.65*smoothstep(4.3,2.2,y))*(.72+.28*f);
 }else if(k==5||k==20){
  c=texture2D(ink,U).rgb*(k==5?mix(.92,.44,on):1.);
  if(k==5){
   vec3 R=reflect(-v,n);
   c+=atmosphere(R)*(.05+.19*f)*(.34+.66*smoothstep(-.25,.22,R.y));
  }
 }else if(k==6){
  c=mix(c,texture2D(faces,vec2(U.x*.6875,U.y*.4)).rgb,loaded);
  c*=.879+.047*f;
  c+=vec3(.019,.016,.011)*f;
 }else if(k==7){
  // 協会全周89,97秒の白い軌跡と下方の橙色の二段、113秒のハート、121秒の小点。
  // a は鏡側を折り返す。各タイルの間に実際の隙間があるので外周を二重に消さない。
  vec2 j=abs(U-.5);
  vec2 h=vec2(a*2.07,y-3.49);
  float orbit=clock*.48;
  float twinkle=star(h,4.8)+.6*star(h,11.);
  float hot=smoothstep(5.9,7.4,clock)*(1.-smoothstep(13.,16.,clock));
  float act=1.-smoothstep(14.,16.,clock);
  float turn=h.x+.21*sin(orbit);
  vec2 loc=vec2(turn,h.y+.33-.25*sin(orbit*.8));
  float oval=length(vec2(.766*loc.x,1.77*(loc.y-.223*loc.x)));
  float stroke=length(vec2(.81*loc.x,1.29*(loc.y+.158*loc.x)));
  float crest=sin(4.3*loc.y-.61*turn+.2*orbit);
  float field=exp(-.31*turn*turn-.73*h.y*h.y);
  vec3 lit=mix(vec3(.021,.124,.62),vec3(.89,.002,.058),hot);
  c=vec3(.005,.003,.013)+lit*(.062+field*(.68+.098*crest));
  c+=mix(vec3(.39,.068,.79),vec3(.56,.043,.034),hot)*exp(-2.18*dot(loc,loc));
  c+=vec3(1.85,1.16,1.46)*(line(oval-1.04,.091)+.71*line(stroke-1.09,.104))*smoothstep(-1.41,-.97,h.y);
  c+=vec3(.016,.39,.84)*line(oval-.952,.038);
  c+=vec3(1.4,.18,.02)*exp(-23.*dot(loc,loc));
  c+=vec3(.93,.56,.82)*twinkle*(.33+.67*field);
  vec2 x0=h-vec2(.61+.119*sin(orbit),.665);
  vec2 lob=abs(x0)-.066;
  float logo=length(vec2(lob.x+lob.y,(lob.x-lob.y)*1.81));
  c+=vec3(1.55,1.41,1.66)*line(logo,.112);
  c+=vec3(.22,.17,.26)*exp(-14.*dot(x0,x0));
  float latitude=h.y+1.337;
  c=mix(c,vec3(.17,.014,.029),hot*(1.-smoothstep(.31,.45,abs(latitude))));
  c+=hot*(vec3(1.52,.21,.01)*line(latitude,.397)+vec3(.58,.71,.266)*line(latitude-.137,.211));
  c*=act;
  if(clock>=16.&&clock<23.)c=vec3(.008,.006,.013);
  if(clock>=23.&&clock<31.){
   vec2 t=(h+vec2(0.,.329))*vec2(.67,.59);
   float heart=(abs(t.x)<.48&&t.y<.49&&t.y>abs(t.x)*1.44-.661&&abs(t.x)>.68*t.y)?1.:0.;
   vec3 hue=mix(vec3(1.17,.281,.01),vec3(.012,.82,1.25),step(0.,t.x));
   c=mix(vec3(.011,.009,.028),hue,heart);
   c+=vec3(.36,.251,.46)*exp(-2.5*dot(t,t))+.59*vec3(.77,.27,.52)*line(length(t)-.61,.279);
  }else if(clock>=31.){
   float q=hash(floor(vec2(a*5.73,(h.y+3.)*2.66)));
   c=vec3(.008,.006,.018)+step(.24,q)*mix(blue,vec3(1.,.0,.31),q)*1.73*line(length(j),.13+q*.096);
  }
  c*=.99+.031*sin(U.y*113.);
  c=mix(c,vec3(.008,.006,.011),smoothstep(.48,.50,max(j.x,j.y)));
 }else if(k==8){
  // 低い天井に映る足元の線。赤と水色の2本ずつの束と外縁の灯具の像。
  float sector=a*9.+.029*sin(r*28.+a*6.)+.04*sin(r*36.-.7*time);
  float l=abs(sin(2.*sector+.074*sin(sector*4.)));
  float bank=smoothstep(-.1,.1,cos(sector+.77));
  vec3 hue=mix(vec3(.021,.695,1.),vec3(.926,.021,.138),bank);
  float spread=line(l,.186);
  float wash=exp(-4.*l);
  c=vec3(.024,.017,.034)+hue*(.06+.43*wash+.59*spread);
  c+=vec3(.131,.192,.234)*spread;
  c*=smoothstep(.31,1.07,r)*(.98-.67*smoothstep(3.37,4.91,r));
  c+=hue*.53*line(sin(a*12.),.42)*line(r-4.33,.31);
  c+=vec3(.061,.033,.051)*line(r-4.51,.21);
  c*=.72+.28*fade;
  if(r>4.66)c*=.092;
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
    c+=max(vec3(0.),texture2D(ink,vec2(.575+.368*t.x,.036+.096*t.y)).rgb-.26)*1.36;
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
    c=mix(c,texture2D(faces,uv,-.257).rgb,loaded);
    vec2 raster=h*vec2(1200.,923.);
    float contrast=1.-smoothstep(.17,.462,max(fwidth(raster.x),fwidth(raster.y)));
    c*=1.+.047*contrast*(cos(6.283185*raster.x)+cos(6.283185*raster.y));
   }else if(y>1.)c=mix(c,overhead(shotIndex,(p-vec2(-1.42,11.4))/5.8,true),loaded);
   else c=pit(-v,p,y,phase,shotIndex,true);
  }else{
   c=vec3(.028,.027,.063);
   if(k==9){
    vec2 uv=vec2(h.x,h.y-.55);
    vec3 hue=mix(red,blue,step(0.,h.x));
    // 全周168〜175秒。中央のハートと周囲の小さな反復、赤青二色、タイトル。
    float size=.044+.062*smoothstep(38.,41.,phase)+.35*smoothstep(41.,42.5,phase);
    c+=(phase<46.?.64:.035)*hue*exp(-length(uv)/size);
    if(phase<43.&&abs(uv.x)<size&&uv.y<.83*size&&uv.y>abs(uv.x)*1.35-1.15*size&&abs(uv.x)>.54*uv.y)c=hue*1.54;
    if(phase>41.35&&phase<43.&&length(uv)>.46){
     vec2 repeatUV=fract(h*vec2(7.,5.))-.5;
     if(abs(repeatUV.x)<.336&&repeatUV.y<.29&&repeatUV.y>abs(repeatUV.x)*1.35-.39&&abs(repeatUV.x)>.54*repeatUV.y)
      c+=mix(red,blue,step(0.,repeatUV.x));
    }
    if(phase>=43.&&phase<46.)c=hue;
    if(phase>=46.&&abs(h.x)<.71&&abs(h.y-.57)<.14){
     vec2 t=vec2((h.x+.71)/1.42,(h.y-.43)/.28);
     c+=max(vec3(0.),texture2D(ink,vec2(.037+.354*t.x,.004+.107*t.y)).rgb-vec3(.03,.034,.078));
    }
   }
  }
  if(k==9)c*=col;
  if(k==22&&y<1.&&(phase<6.7||phase>37.))c=pit(-v,p,y,phase,0.,false);
 }else if(k==29){
  float stitch=abs(fract(U.x*67.)-.5);
  float seam=1.-smoothstep(.002,.004,abs(U.y+.046));
  float phase=mod(time-129.,52.);
  float t=U.x+.023*sin(12.*U.x)+.021*U.y;
  float stria=pow(max(0.,cos(69.*t+4.*sin(7.*t)+U.y*14.)),5.);
  float folds=pow(max(0.,cos(48.*t+U.y*8.1+2.6*sin(13.*t))),5.);
  float light=.69+.16*f+.12*dot(n,v)-stria*.21-.19*folds;
  float wash=.39+.28*smoothstep(30.,32.,phase);
  c=vec3(.059,.052,.069)*light;
  vec3 tint=mix(vec3(.239,.04,.093),vec3(.042,.096,.256),smoothstep(1.,4.,p.x));
  if(phase<30.)tint=phase>13.7&&phase<16.6?vec3(.26,.117,.034):vec3(.114,.139,.173);
  c+=tint*wash*light*(.51+.74*f+.16*folds);
  c+=seam*(.043+.15*step(.22,stitch));
 }else if(k==11){
  float pool=line(r-3.967,1.054)*pow(max(0.,cos(9.*a)),3.);
  float spec=line(sin(a*13.+.13*hash(floor(p*239.))),.4);
  float ao=.29+.71*smoothstep(2.94,3.73,r);
  float sheen=.31+.69*exp(-abs(r-3.27));
  c*=ao*vec3(.64,.62,.76);
  c+=vec3(.386,.27,.152)*pool*.63+lightBand*(.04+.043*spec)*(.52+.48*dim)*sheen;
  c+=mix(vec3(.021,.035,.082),vec3(.101,.016,.053),pulse)*sheen;
  c+=red*.137*pulse*exp(-.62*abs(r-3.74));
 }else if(k==12){
  c*=.66+.31*f;
  c+=mix(vec3(.076,.09,.124),vec3(.25,.047,.14),on)*(.35+.65*smoothstep(.37,3.4,y));
 }else if(k==13){
  float dt=time-pressed.z;
  bool tap=dt>=0.&&dt<1.35&&distance(p,pressed.xy)<.44;
  vec2 h=U-(tap?touchUV:vec2(.5,-.015));
  vec2 o=h*vec2(1.71,1.);
  float d=length(o);
  float angle=atan(o.x,o.y);
  vec3 base=mix(vec3(.057,.761,.993),vec3(.992,.119,.24),smoothstep(-.74,.71,h.x+.146*h.y));
  c=base*.96+vec3(.092,.109,.113)*smoothstep(.41,.92,h.y);
  c+=vec3(.217,.142,.262)*exp(-6.4*abs(o.x));
  float ring=tap?.07+.93*dt:.558+.126*sin(time*1.4);
  float halo=exp(-27.*(d-ring)*(d-ring));
  c*=.19+.81*smoothstep(ring-.14,ring+.279,d);
  c+=vec3(.86,.831,.756)*halo*(.68+.34*sin(time*.824));
  float dotX=angle*18.,dotY=d*12.;
  float mark=length(fract(vec2(dotX,dotY))-.5);
  c+=vec3(.851,.894,.984)*(1.-smoothstep(.061,.149,mark))*line(d-ring-.124,.199);
  c+=vec3(.284,.031,.128)*line(angle-.23*sin(.79*time),.11)*(1.-smoothstep(.07,.309,d));
  if(clock>=16.&&clock<23.&&!tap)c=vec3(.213,.302,.486)+.144*exp(-5.*length(U-.5));
  if(clock>=23.&&!tap){
   vec2 t=U-.5;
   c=vec3(.156,.22,.37)+vec3(.078,.119,.198)*(1.-U.x);
   if(clock<31.){
    vec2 heart=vec2(t.x*1.73,t.y-.069);
    vec2 b=vec2(abs(heart.x)-.082,heart.y);
    c+=vec3(.75,.819,1.12)*exp(-56.*dot(t+vec2(0.,.056),t+vec2(0.,.056)));
    c+=mix(red,blue,step(0.,t.x))*.567*exp(-24.*dot(t,t));
    if(length(b*vec2(1.36,.87))<.118||abs(heart.x)<.141&&heart.y<.007&&heart.y>abs(heart.x)-.148)c=mix(red,blue,step(0.,t.x))*1.38;
   }else if(abs(t.x)<.061&&t.y<.092&&t.y>-.09&&t.x>-.066+.361*(t.y+.092))c=vec3(.116,.84,1.);
  }
  if(!tap&&(clock<5.||clock>=23.)&&abs(U.x-.5)<.272&&abs(U.y-.5)>.353){
   float row=(clock<5.?0.:clock<31.?2.:4.)+step(U.y,.5);
   vec2 pt=vec2((U.x-.228)/.544,(U.y>.5?1.-U.y:.147-U.y)/.147);
   vec2 xy=vec2(934.+pt.x*222.,1341.+31.*row+pt.y*27.7);
   c+=texture2D(ink,vec2(xy.x/2048.,1.-xy.y/1536.)).rgb;
  }
 }else if(k==14){
  c=vec3(.029,.025,.037)+vec3(.054,.061,.077)*f;
  c+=lightBand*.034*dim+.014*hash(floor(p*233.));
  c+=vec3(.281,.006,.001)*exp(-33.*length(vec2(U.x-.5,U.y-.181)));
  c+=vec3(.103,.079,.045)*pow(max(0.,cos(a*9.)),11.)*dim;
 }else if(k==32){
  c*=.51+.39*max(n.y,.0)+.19*f;
  c+=mix(vec3(.016,.031,.076),vec3(.092,.014,.032),pulse)*(.25+.74*f)*dim;
  c+=.06*max(n.y,.0)*line(r-3.8,.44);
 }else if(k==15){
  // 縦画面の脚元の影と、五つの枠の正面からこぼれる色。位置は形状と同じ表から作る。
  float gap=standGap(p,vec3(${hub.map(v=>v.toFixed(3))}));
  ${boxes.map(([u,d,t,,,,,m,g,r])=>`gap=min(gap,standGap(p,vec3(${[u+cos(t)*m+sin(t)*g,d-sin(t)*m+cos(t)*g,t+r].map(v=>v.toFixed(3))})));`).join('\n  ')}
  vec2 lit=p-vec2(15.1,23.75),far=p-vec2(17.6,24.7);
  c=vec3(.112,.1,.117)+vec3(.236,.196,.16)*exp(-.62*dot(lit,lit))+vec3(.12,.1,.085)*exp(-.3*dot(far,far));
  ${boxes.map(([u,d,t,w],i)=>`c+=vec3(${['.14,.078,.008','.018,.078,.026','.014,.068,.098','.067,.03,.088','.13,.018,.011'][i]})*exp(-2.1*frontGap(p,vec4(${[u,d,t,w/2].map(v=>v.toFixed(3))})));`).join('\n  ')}
  c*=.26+.74*smoothstep(.01,.36,gap);
  c*=.923+.15*hash(floor(p*463.));
 }else if(k==43){
  float up=max(n.y,0.);
  float a=.65+.28*up+.123*dot(n,normalize(vec3(.83,.31,.023)))+.105*f;
  if(y>3.73){
   float cone=pow(max(0.,dot(n,normalize(vec3(.56,-.68,.27)))),4.);
   a=.19+.49*cone+.136*f;
   c+=vec3(.095,.078,.064)*cone;
  }else if(y>.26&&p.y>20.3){
   float side=1.-smoothstep(.414,.695,y);
   a+=.27*smoothstep(.57,3.48,y)+.21*up-.176*side;
   c+=vec3(.224,.112,.033)*exp(-1.76*length(vec3(p-vec2(15.25,21.76),y-2.25)));
  }
  c*=a*(.976+.043*hash(floor(vec2(p.x+p.y,y)*288.)));
 }else if(k==18){
  // 協会全周1秒。扉の合わせ目に重なる赤と青の丸い光（直径約0.6m）。開いた扉板は第1幕の照明を受ける。
  vec2 h=vec2(17.97-p.x,y-1.69);
  c=vec3(.052,.061,.055)*(1.-.3*smoothstep(1.,3.,length(h)));
  vec2 a1=h-vec2(-.11,.03),a2=h-vec2(.13,.05),a3=h-vec2(.03,-.06);
  c+=vec3(.95,.03,.14)*exp(-34.*dot(a1,a1))+vec3(.03,.55,.85)*exp(-34.*dot(a2,a2))+vec3(.8,.75,.7)*exp(-62.*dot(a3,a3));
  if(p.y>20.16)c=vec3(.6,.55,.49)*(.72+.28*smoothstep(.1,2.4,y))*(.93+.07*f);
 }else if(k==30){
  float light=.68+.41*max(0.,dot(n,sun))+.092*f;
  vec3 R=reflect(-v,n);
  float grain=.984+.03*hash(floor(225.*vec2(y,p.x+p.y)));
  float joint=smoothstep(.866,1.,U.y);
  float t=p.x+p.y;
  float mural=exp(-.87*abs(y-2.37));
  float stripe=pow(max(0.,cos(3.48*t+R.x*6.3)),6.)*mural;
  c=vec3(.306,.314,.337)*grain*light*(1.-.26*joint)*(.7+.3*smoothstep(.021,.592,y));
  c+=vec3(.129,.141,.157)*smoothstep(-.73,.192,R.y)*(.89+.36*f);
  c+=vec3(.163,.146,.136)*stripe*(.76+.51*sin(11.28*y+.05*sin(16.*t)));
  c+=vec3(.034,.032,.029)*sin(14.*t+R.x*6.)*mural;
  c+=vec3(.013,.011,.009)*sin(198.*t+.37*y)*(1.-smoothstep(.006,.035,fwidth(t)));
  c=mix(c,c*vec3(.244,.293,.474)+vec3(.022,.026,.045)+vec3(.141,.085,.031)*exp(-4.1*y),on);
  if(p.y>25.5&&p.x>9.14&&p.x<10.95){
   c+=vec3(.326,.244,.12)*exp(-.67*abs(y-1.47));
   c+=vec3(.244,.178,.094)*stripe;
  }
 }else if(k==45){
  c*=.166+1.04*on;
 }else if(k==44){
  // 暗幕、ネットに面する腰掛けと床へ、投影の時刻に従って光を戻す。
  float phase=mod(time-129.,52.);
  float a=exp(-.78*length(max(abs(p-vec2(1.48,14.3))-vec2(2.9),vec2(0.))));
  float light=.45+.19*abs(n.y)+.23*max(n.y,0.)+.22*f;
  vec3 spill=vec3(.137,.163,.199);
  if(phase>13.7&&phase<16.6)spill=vec3(.192,.094,.056);
  if(phase>30.)spill=mix(vec3(.21,.038,.094),vec3(.046,.068,.179),smoothstep(-1.1,4.2,p.x));
  if(phase>46.)spill*=.21;
  c*=light*(.818+.133*hash(floor((y<.16?p:vec2(p.x+p.y,y))*157.)));
  c+=a*spill*light*(.34+.65*f);
  if(y<.16){
   c*=.54+.42*smoothstep(.04,.8,19.8-p.y);
   // 腰掛けの後ろの通路には、天井の灯具から暖かい色が落ちる。
   if(p.x>5.1)c+=vec3(.075,.044,.019)*exp(-1.7*(p.x-5.9)*(p.x-5.9))*(.6+.4*cos(3.45*(p.y-13.6)));
   // 129秒と177秒。内壁の端の先に、出口の部屋の暖色に照らされた床が見える。
   if(p.y<8.9)c+=vec3(.36,.245,.105)*exp(-.21*dot(p-vec2(3.6,7.6),p-vec2(3.6,7.6)));
  }else if(p.y<8.89&&p.y>6.2)c+=vec3(.052,.041,.027)*(1.-smoothstep(2.4,4.2,y));
 }else if(k==36){
  vec2 t=vec2(p.x-10.024,y-.178);
  vec3 ref=mix(vec3(.073,.206,.517),vec3(.227,.324,.41),f);
  float halo=exp(-3.2*dot(t,t));
  float film=exp(-8.2*pow(abs(t.x-.48),1.08))*exp(-5.*abs(t.y-1.36+t.x*.78));
  gl_FragColor=vec4(ref+halo*vec3(.723,.481,.16)+film*vec3(.13,.461,.87),.058+.182*f+.22*halo+.34*film);
  return;
 }else if(k==41){
  float b=exp(-1.11*abs(p.x-10.73));
  c*=.41+.3*max(n.y,0.);
  c+=vec3(.028,.18,.651)*b*(.46+.52*exp(-abs(y-2.13)));
  c+=vec3(.192,.01,.065)*(1.-b)*smoothstep(1.,2.57,y);
 }else if(k==42){
  c*=.76+.14*f;
 }else if(k==37||k==38||k==39){
  float inner=step(24.,p.y);
  float grain=hash(floor(P.xy*244.)+floor(P.z*236.));
  float key=.53+.31*max(0.,n.y)+.201*max(dot(n,sun),0.);
  c*=key*(.94+.09*grain);
  c*=.71+.29*smoothstep(.05,.33,y);
  if(k==38){
   c+=vec3(.085,.127,.16)*(.45+f)+vec3(.46)*pow(max(0.,reflect(-v,n).y),15.);
  }else if(k==39){
   c*=.76+.32*grain-.35*step(.83,hash(floor(P.xz*313.)+floor(y*277.)));
  }
  c=mix(c,c*vec3(.27,.29,.39)+vec3(.096,.064,.032)*exp(-1.8*y),on*(1.-inner));
  c+=vec3(.52,.32,.105)*inner*(.34+.58*max(0.,n.z));
  c=haze(c,P);
 }else if(k==28){
  vec3 R=reflect(-v,n);
  c=mix(vec3(.089,.096,.132),vec3(.023,.027,.061),on);
  c+=atmosphere(R)*(.062+.23*f)*(.65+.29*R.y);
 }else if(k==25){
  // 光線をガラスの鏡像側から戻し、ピンの背板・側壁・レーン・案内を同じ寸法で映す。
  vec3 ray=reflect(-v,n);
  vec2 r=vec2(dot(ray.xz,vec2(.86015,.51004)),dot(ray.xz,vec2(-.51004,.86015)));
  vec3 ref=mix(vec3(.12,.13,.147),vec3(.026,.036,.061),on)+.129*atmosphere(ray);
  float alpha=.185+.43*f;
  if(p.x>8.93&&p.y<6.074){
   ref=vec3(.038,.049,.067)*(.77+.24*sin(68.*p.y))+.069*ref;
   alpha=.71+.19*f;
   if(y<.56){
    float t=(8.97-p.x)/min(r.x,-.0001),d=p.y+r.y*t,b=y+ray.y*t;
    if(d>2.04&&d<4.59&&b>.135&&b<.51&&fract((b-.148)/.099)<.566)ref=vec3(.48,.363,.272);
   }
  }
  if(r.y>.001){
   float t=(10.866-p.y)/r.y;
   vec2 q=vec2(p.x-8.26,y)+t*vec2(r.x,ray.y);
   if(abs(q.x)<.888&&q.y>=2.31&&q.y<2.967){
    ref=vec3(.071,.058,.061);
    vec2 w=vec2(.5-q.x/1.426,(q.y-2.444)/.357);
    if(max(abs(w.x-.5),abs(w.y-.5))<.499)
      ref=texture2D(ink,vec2((1460.+579.*w.x)/2048.,1.-(1261.-117.*w.y)/1536.)).rgb;
    alpha=.62+.29*f;
   }else if(abs(q.x)<.869&&q.y>=.132&&q.y<2.31){
    float u=(17.43-p.y)/r.y;
    vec2 end=vec2(p.x-8.26,y)+u*vec2(r.x,ray.y);
    float bottom=(y-.18)/max(.0001,-ray.y);
    float side=(.82-abs(q.x)*sign(q.x*r.x))/max(.0001,abs(r.x))+t;
    ref=vec3(.98,.61,.185);
    if(bottom<min(side,u)){
     float a=abs(p.x+r.x*bottom-8.26);
     ref=a<.32?vec3(.93,.651,.333):vec3(.169,.122,.102);
    }else if(side<u){
     float b=y+side*ray.y;
     ref*=.94+.131*sin(side*6.9);
     if(b<.48)ref=vec3(.279,.202,.138);
    }else if(abs(end.x)<.62&&end.y<1.427){
     ref=vec3(.09,.061,.05);
     if(abs(end.y-1.11)<.316){
      float edge=abs(end.x)/.45+abs(end.y-1.11)/.265;
      ref+=vec3(.85,.536,.286)*line(edge-1.,.095);
     }
     if(end.y>.179&&end.y<.572&&abs(end.x)<.489){
      float dx=abs(fract(end.x/.207+.5)-.5);
      if(dx<mix(.282,.125,smoothstep(.308,.515,end.y)))ref=vec3(.96,.849,.624);
     }
    }
    alpha=.68+.23*f;
   }
  }
  gl_FragColor=vec4(ref,alpha);return;
 }else if(k==46){
  c=texture2D(ink,U).rgb*vec3(.778,.744,.728);
  c+=vec3(.028,.023,.017)*hash(floor(vec2(p.y+y,p.x)*348.));
  c*=1.-.54*on;
 }else if(k==47){
  float plank=cos(93.*(p.x+y)+.37*sin(5.49*p.y)+.7*sin(14.*y));
  c*=.569+.237*max(n.y,0.)+.041*plank+.054*hash(floor(vec2(y+p.x,p.y)*289.))+.099*f;
  c*=.86+.134*smoothstep(.139,.302,y);
  c*=1.-.56*on;
  if(p.y>4.)c+=vec3(.121,.081,.052)*smoothstep(4.,9.,p.y);
 }else if(k==48){
  c*=.56+.109*f+.133*max(0.,n.y)+.187*hash(floor(p*237.));
  if(p.y>2.55)c*=.57+.43*smoothstep(.023,.2,abs(abs(p.x-8.257)-.326));
  c*=1.-.55*on;
 }else if(k==26){
  vec3 R=reflect(-v,n);
  c*=.204+.451*max(n.y,0.)+.079*f+.052*hash(floor(vec2(y+p.x,p.y)*457.));
  c*=1.-.36*on;
  c+=vec3(.91,.41,.32)*pow(max(0.,dot(R,normalize(vec3(-.32,.83,.25)))),18.);
 }else if(k==21){
  float lamp=exp(-1.6*abs(mod(p.y+.2,2.22)-1.11));
  vec2 wood=vec2(p.x+y,p.y);
  float board=floor((wood.x-.021)/.103);
  float off=hash(vec2(board,7.31));
  float start=(wood.y+1.8*off)/1.16;
  float tr=abs(fract(start+.5)-.5);
  c*=.843+.234*hash(vec2(board,floor(start)));
  c*=.721+.279*smoothstep(.0,.007,tr);
  float g=wood.x*186.+.481*sin(5.8*wood.y)+1.13*sin(1.753*wood.y+wood.x*36.);
  float grain=sin(g)*.67+.29*sin(g*3.)+.237*sin(.347*g+wood.y);
  c*=.56+.091*lamp+.029*hash(floor(p*180.))+.04*grain;
  c+=vec3(.262,.115,.014)*smoothstep(5.2,10.5,p.y);
  if(n.y>.52){
   float dx=p.x-8.257;
   float reflected=exp(-6.9*abs(dx-.116*cos(p.y*.327)))*exp(-.45*abs(p.y-8.66));
   c+=vec3(.422,.248,.14)*reflected;
  }
  c+=vec3(.47,.32,.122)*smoothstep(6.2,13.,p.y)*(.52+.29*lamp);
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
 // 全周153秒を壁の正面へ戻した図（図の単位は1m=300）。欧州の海岸線、はみ出す国の形、地方境、中央のハート。
 // 地名は同じ図と会期1570・1572秒で読めたものだけ。
 g.save();g.translate(1094,0);g.scale(.955,.955);g.translate(-85,-50)
 g.fillStyle='#17161c';g.fillRect(85,50,740,1160)
 const coast=[
  [[195,165],[208,155],[222,165],[230,185],[250,183],[270,192],[287,195],[289,218],[280,235],[258,240],[240,246],[215,243],[195,232],[181,212],[192,202],[182,187],[195,183],[190,170],[195,165]],
  [[809,142],[806,122],[790,118],[780,106],[770,122],[760,106],[748,125],[730,138],[715,158],[690,172],[676,178],[670,205],[655,215],[655,235],[640,250],[634,285],[618,312],[590,335],[570,355],[545,372],[522,378],[516,410],[524,450],[512,462],[522,492],[550,500],[575,488],[590,462],[598,452],[604,480],[608,530],[612,548]],
  [[730,325],[738,300],[736,275],[752,265],[775,270],[777,292],[765,315],[758,335]],
  [[420,415],[427,404],[424,428],[420,415]],[[325,462],[338,447],[335,465],[325,462]],[[327,482],[337,478],[333,492],[327,482]],
  [[345,470],[360,456],[388,458],[380,478],[398,488],[384,510],[372,530],[388,548],[400,590],[402,630],[425,640],[428,660],[408,685],[412,694],[370,690],[330,688],[283,692],[310,675],[338,662],[318,652],[303,640],[330,632],[328,615],[355,607],[352,565],[330,558],[342,535],[328,500],[345,470]],
  [[318,560],[310,590],[298,622],[262,628],[218,630],[212,605],[236,590],[234,555],[270,548],[280,533],[305,536],[318,560]],
  [[329,577],[334,571],[338,577],[333,582],[329,577]],[[560,520],[590,510],[588,525],[562,535],[560,520]],
  [[552,640],[548,600],[546,545],[580,532],[588,555],[572,578],[576,605],[552,640],[520,632],[497,640],[490,660],[465,668],[458,690],[420,700],[395,733],[370,730],[345,718],[342,738],[318,742],[283,742],[290,755],[325,775],[338,825],[320,885],[298,897],[240,885],[185,857],[152,870],[155,900],[140,935],[118,985],[120,1010],[112,1038],[145,1048],[180,1092],[195,1080],[265,1085],[300,1060],[322,1045],[325,1015],[355,985],[405,955],[412,925],[430,915],[465,932],[485,935],[525,900],[552,902],[558,925],[590,962],[630,995],[660,1015],[682,1040],[682,1078],[690,1085],[705,1050],[708,1018],[738,1028],[740,1015],[690,985],[660,965],[632,920],[607,905],[605,870],[635,862],[645,890],[690,925],[765,975],[765,1020],[800,1045],[803,1065],[825,1062]],
  [[825,1062],[808,1070],[820,1110],[825,1112]],
  [[535,950],[545,965],[535,988],[523,970],[535,950]],[[515,1003],[540,990],[545,1010],[535,1055],[515,1050],[510,1020],[515,1003]],
  [[605,1085],[640,1080],[675,1082],[668,1120],[640,1115],[605,1092],[605,1085]],
  [[382,1025],[398,1018],[405,1026],[392,1033],[382,1025]],[[348,1045],[358,1038],[360,1044],[348,1045]],[[420,1020],[427,1020],[424,1024],[420,1020]],
  [[120,1210],[118,1180],[130,1155],[160,1140],[162,1115],[180,1105],[200,1130],[270,1143],[310,1125],[350,1110],[415,1103],[480,1110],[540,1103],[565,1100],[560,1120],[572,1150],[578,1190],[590,1208]]]
 for(const pts of coast)path(pts,'#c9c6cf',1.9)
 for(const pts of [[[498,712],[610,555]],[[513,757],[662,838]]])path(pts,'#e3e0e6',1.9)
 const ring=[...country,country[0]]
 g.save();g.beginPath();g.rect(85,50,740,1160);g.clip()
 for(const [i,c] of ['#ff2b2b','#2b62ff'].entries()){
  g.shadowBlur=46*res;g.shadowColor=c
  g.save();g.beginPath();g.rect(i?777:85,50,i?300:692,1160);g.clip()
  for(let k=0;k<2;k++)path(ring,c,7)
  g.restore()
 }
 g.shadowBlur=0;g.restore()
 path(ring,'#f4f1f2',5);g.fillStyle='#1d1a1c';g.fill();path(ring,'#f4f1f2',5)
 for(const pts of [
  [[618,606],[640,622],[655,605],[690,615],[700,600],[685,575],[700,563],[720,572],[745,580],[775,610],[800,622],[815,600],[835,580],[860,572],[862,552]],
  [[800,622],[812,650],[830,665],[835,695],[870,700],[888,715],[885,685],[900,665],[930,658],[935,648],[950,662],[985,658]],
  [[888,715],[890,740],[885,765],[903,775],[880,780],[860,800],[855,832]],
  [[697,745],[715,790],[735,797],[765,785],[800,795],[825,800],[830,825],[845,813],[858,818],[855,832]],
  [[782,735],[790,725],[812,728],[835,735],[842,755],[820,765],[803,795],[785,775],[782,735]]
 ])path(pts,'#e9e6e8',2.2)
 g.textAlign='center'
 for(const [jp,en,x,y] of [['エイスレック','Éislek',730,474],['グットランド','Guttland',740,668],['ミュラータール','Mullerthal',875,612],['モーゼル','Moselle',919,711],['ルクセンブルク','Luxembourg',809,751],['ミネット','Minett',760,819]]){
  text(jp,x,y,13,'#f1eef0');text(en,x,y+18,13,'#f1eef0')
 }
 g.textAlign='left'
 g.beginPath();g.moveTo(454,702);g.lineTo(540,702);g.lineTo(538,730);g.lineTo(512,760);g.lineTo(484,760);g.lineTo(456,730);g.closePath();g.fillStyle='#0d2a2c';g.fill()
 for(const [c,pts] of [['#ff2f5e',[[462,714],[472,708],[488,708],[499,717],[509,754],[486,756],[464,735]]],['#8fe9ff',[[499,717],[515,709],[533,709],[530,734],[509,754]]]]){
  g.fillStyle=c;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.fill()
 }
 g.restore()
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
 // 協会89、113、121秒。上端と下端の明るい印字を行ごとに保持。
 g.fillStyle='#000';g.fillRect(921,1337,248,193)
 g.fillStyle='white'
 const traces=['0000000000000000000000000000000000000000000000000001801c00800c00800801800800801800c01801800003801c01c83c83c83883c03c03c03c03c0388380380380380380380380380380380380380380380380b80b80b80180380180180380180180180100000000000000',
  '000000000000000000000000000000300300000300300380200300300300300300300000200200200000200600200200600600600200300000200300200600200200200000600600600200600600600600000300300600600000600600600600300700700600000000000000000000',
  '000000000000000000000000180180100180100780fc0fc0fc0fc0fc07c0fc0fc0fc0cc04c03807c0fc07c0780380b80fc0dc07c0780d80fc0fc0fc0fc0f80f80f80d80fc07c0180f80f80fc0f80380180fc0c00c00e00e00f80fc0f80f80900000000f80380000000000000000000',
  '',
  '0000000000000000000000000000000000000000000000000000000000000788f8df8df8df09d09809f09f09f01f01e09e09e09e09e09e0be0be0be0be0be0be0be0be0be0be03e03c01c08c0800000000000000000000000000000000000000000000000000000000000000000000',
  '00000000000000000000000000000000000000000000000000000010010070078070070078070070070070071c73c73c73c73c73cf3cf3cf3cf3cf3cf3cf3cf3cf3cf3cf3cf3cf3cf34f30700f00700700700700700700700500500000000000000000000000000000000000000000']
 for(const [i,v]of traces.entries()){
  for(let j=0;j<v.length;j+=3){
   const t=parseInt(v.slice(j,j+3),16)
   for(let k=0;k<12;k++)if(t&(1<<k))g.fillRect(934+j,1341+31*i+2.31*k,3.08,2.37)
  }
 }
 text('TOGETHER WE MADE IT!',938,1456,20,'white',214)
 // 全周185秒。返球口の小さい赤い紋章、紙の印字跡。
 function plate(x,y,h,bitfield,color){
  const data=atob(bitfield)
  g.fillStyle=color
  for(let i=0;i<data.length;i++)for(let j=0;j<8;j++){
   const k=i*8+j
   if(data.charCodeAt(i)&(128>>j))g.fillRect(x+k%96,y+h*Math.floor(k/96),1.09,h+.09)
  }
 }
 g.fillStyle='#e4bc95';g.fillRect(1110,1281,258,52)
 text('EXPO OSAKA 25',1236,1317,17,'#412a23',124)
 plate(1124,1285,.526,'AAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgAAAAAAAAABgAAAAAAAIAAAAAABhgAAA7+BYAAAAAB4rgAAAR//YAAAAABtvQAAAE/+4AAAAAAZk4AAAEAn4AAAAAAYAwAAAIAAIAAAAAAYBgAAAAABAAB8gACYBAAAGALzQAHgPGCQDAAgAYLRAAOAAGAYCAABg8AAAAYHgEAGCAAAgAAAwARhwEAGDAA6AAAAEBmAYCACBAA2TwAAMBsAYDADBhwEGCAAYDYALBADAwAAAgAAACZABBACAIAAHgAgACQABhABgMAAPAAAHCQBNhABABAAIAAACGQAA4ABABgAYAAAAGT4czABgAAAYAAACCDBOQAAwAIAAAAAOCYDCQAA4DMAAAAAQDIkgwAAYDwAAAAAQBAEkgAAIDAAAAAAwBhmNgAAEMAAAAAIwAwsRAAAA4CAAAAMgAAI2AgABgGAAAAEgAAIEAgAANgBgAAEAACAAAgAAzgAuAAEAQBAgAwABmEAuAAAAAAjAAwAAmQAwACBAAE5QAgAAgwAAAAMQABYAAgAAhgADD8MQADAAAAAAGABgM8AAAAACAMwAAABgAAEAAAATAjAMAIhgAAAAAEAZgjA4AAwAAAAAAEAMgADAAG0AAAAAAGAGQACACE3AAAAAACQCYgAIidfgAAAAACACYwYZGeZgAAAAAAADYQ53OwAEAAAAAAwCYAf/CAAEAAAAAA4CYAAAAAAAAAAAAAAGQAAAACQAAAAAeAIMwAAAAAQAAAAAWAM5gAAAQAAAAPwAAAIxAAAAAAAAgAYAAAYDAAAAAAAwAAYAAgAMAAAAJ4CAAAIAA+5wAAAAfAAAAAMAAIKAAAAAZAAAAAMAAMIAQAAATCAAAAKAAEAAAAAASAAAAAeAA0AgAiAAKAAAgAYAAewAABgAKAMAwAYAAAQAAAAASAcAQAIAAMMAAAAA+AI/wAIAAAMAAAAAeAD/wAOAAGDgAAAAEAHAAAIYAH5wAAAAAAMAAAGYBgAUAAIAYGAAAAAMAAAEAD4AwBiAAAAAAAD8AB2BgQGAAABN8ABOAPGOAYyAAABvngDDADAAAEwAAAD4AgAfADgAAQAAAAAABgGaAHwgGeAAAAAAHAT4AA5kH0QAAAAAGAZgAABsuAAACAAAGA3AAAAA8AAAAAAHmBgAAAAA4iAAAABn8PAEAACAAAAAAADgADgQAQAAAAAAAAD4DZAAAAAAAAAAAAD4HgAAGAAAAAAEAAABgAAAA','#933d30')
 g.fillStyle='#d8e1f1';g.fillRect(1379,1281,114,53)
 plate(1388,1286,.739,'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABGOIY5jgEYAAAQzMDHAAY4zDEYAY55ycjAYQ94RnAAA854ycPDf84AAAAAAW54z3PGMAAAAAAAAWY5xiAAAAAAAAAAAeYhAAAAAAAAAgAAAMAAAAAABCA5xgAAAAAAAAACP/E5xgAAAAAAAAAHMfkxxAAAAAAAwDjnAAxxhAAAAAAB4TyBgQxwgAAAAAAB4xmDOcAAAAAAAAAB8znmGAAAAAAAAAAB4DBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA5J4AAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYcAAAAAAAAAAAAjGf8AAAAAAAAAAH//mf+AAAAAAACDP///mMAAAAAACMf/PvwBAAAAAAAAP8//HAAAAAAAAMBf/44AAAAAAAAAAPz/84AAAAAACAAh/nz+AAAAAAAf+AA//nwAAAAAID+f4AAP5AAAAAAA8/+fAAAAAAAAAEH/8/8AAAAAAAAADPn/swAAAAAAAAAx/HmAAAAAAAAgGD/x8AAAAAAAAAAxHz+wAAAAAAAAADD','#3d4459')
 text('ATTENTION',1410,1294,8,'#283046',51)
 text('ATTENTION',1410,1314,8,'#283046',51)
 // RL-in17 と RL-in18。既設の案内用の未使用部分に、前庭の縦幕を横置きして共用。
 for(let n=0;n<2;n++){
  g.save()
  g.translate(1504+267*n+252,1272)
  g.rotate(Math.PI/2)
  g.fillStyle='#f8f6ef';g.fillRect(-3,-3,65,258)
  g.textAlign='center'
  text('LUXEMBOURG',29,18,8,'#34415a',50)
  g.fillStyle='#da4051';g.fillRect(16,11,2,6)
  text(n?'ようこそ':'出口専用',29,51,11,'#31394b',50)
  text(n?'WELCOME':'EXIT ONLY',29,70,10,'#31394b',49)
  const blue=['#3686bf','#75b1c8','#cc3b4c','#4a648f']
  for(let row=0;row<21;row++)for(let i=0;i<9;i++){
   if(row<6&&((row*7+i*5)%9>row+2))continue
   const x=4+i*6.2+(row%2?1.7:0),y=91+row*7.45,t=(row*5+i*3+i*row)%7
   g.fillStyle=blue[t%4]
   g.beginPath();g.moveTo(x-2.2,y+1);g.lineTo(x-.3,y-2.7);g.lineTo(x+2.1,y-.5);g.lineTo(x+.2,y+3);g.fill()
  }
  g.restore()
 }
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
 // 手元の接写（世界のモネ、2025年6月20日掲載）では太い菱目の裏に細かな逆向きの網。
 // 48分割の柔らかい面を本体より10mm下に張る。締め綱が先に隠さないよう描画順を先頭にする。
 const faces=J.length
 for(let j=0;j<=48;j++)for(let i=0;i<=48;i++){
  const x=netX(3*i),d=netZ(3*j),n=P.length/3
  P.push(...world(x,netHeight(x,d)-.01,d))
  U.push(5+i/48,j/48)
  if(j&&i)J.push(n-50,n-49,n,n-50,n,n-1)
 }
 const under=J.splice(faces)
 J.unshift(...under)
 // 仕切り綱へ回した二重の結び。交点側へ向けて先端を絞る。
 for(const row of [48,96])for(let j=2;j<144;j+=2)for(const turn of [0,1]){
  if(turn&&(j===48||j===96))continue
  const x=netX(turn?row:j),z=netZ(turn?j:row)
  const h=netHeight(x,z)+.006
  const at=(a,b,y)=>world(x+(turn?b:a),h+y,z+(turn?a:b))
  for(let i=0;i<=14;i++){
   const angle=i*pi/6-Math.PI*.57
   const offset=.00166*(i-7),rad=.0185-.001*Math.cos(i*.43)
   const n=P.length/3
   for(const e of [-1,1]){
    P.push(...at(offset+.0041*e,rad*sin(angle),rad*cos(angle)))
    U.push(7+.5*e,i)
   }
   if(i)J.push(n-2,n-1,n,n-1,n+1,n)
  }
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
    vec2 margin=min(center-vec2(-1.42,11.4),vec2(4.38,17.2)-center);
    float travel=min(loadAt.z,.0369*max(0.,min(margin.x,margin.y)));
    c.y-=travel*exp(-1.82*dot(delta,delta));
    if(type>4.5){
     point=c;
     fiber=type<6.25?vec4(uv.x-5.,uv.y,0.,-1.):vec4((uv.x-7.)*2.,0.,uv.y,-2.);
     gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);
     return;
    }
    vec3 transverse=normalize(cross(axis,cameraPosition-c));
    float px=clamp(-2.*(viewMatrix*vec4(c,1.)).z/(projectionMatrix[1][1]*pixelHeight),.00005,.08);
    float radius=type>2.5?.0148:.00372;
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
    if(fiber.w<0.){
     if(fiber.w< -1.5){
      float winding=sin(6.283185*(fiber.z*.7+fiber.x*.44));
      gl_FragColor=vec4(vec3(.049,.041,.064)+.049*(1.-abs(fiber.x))+.014*winding,1.);
      return;
     }
     // 近くでは細目の輪郭、遠くでは画素の中で糸の占める長さを使う。
     vec2 m=fiber.xy*vec2(606.,609.);
     vec2 px=max(fwidth(m),vec2(.005));
     vec2 wave=.064*sin(6.283185*m.yx)*(1.-smoothstep(.1,.55,px.yx));
     vec2 edge=abs(fract(m+wave+.5)-.5);
     vec2 cov=clamp((min(edge+.5*px,.058)-max(edge-.5*px,-.058))/px,0.,1.);
     cov=mix(cov,vec2(.116),smoothstep(.42,1.,px));
     float alpha=.91*(1.-(1.-cov.x)*(1.-cov.y));
     gl_FragColor=vec4(.044,.036,.051,alpha);
     return;
    }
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
  if(!k&&name==='プレショーと五色の部屋')k=43
  if(!k&&name==='ネットと四面の映像')k=44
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
 const clump=[0x486225,0x527531,0x7e8d45,0x43593c,0x819560]
 const evergreen=[0x2a4833,0x52673a,0x254229,0x52603b,0x384931]
 const bark=0x997550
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
 // 屋外の歓迎・出口専用の幕。点群の白い反射と協会全周で確認した向き。黒帯は通路を開ける。
 for(const [i,x,z,dx,dz] of [[0,6.76,-22.08,.954,.299],[1,19.96,-18.65,.892,.453]]){
  const p=(u,y,q=0)=>[x+dx*u+dz*q,y,z+dz*u-dx*q]
  const u=i?.311:-.311
  pipe(p(u,.021),p(u,2.086),.0165,0x929696,2,8)
  pipe(p(u,.027),p(u,.101),.049,0x727477,2,8,.023)
  pipe(p(u,2.045),p(-u*.94,2.045),.012,0x989c9b,2)
  for(let j=-2;j<3;j++)pipe(p(j*.103,1.971),p(j*.103,2.05),.009,0xd3d2c7,2,4)
  const v0=1-1272/1536,v1=1-1330/1536,t=1504+i*267
  const edge=(q,f)=>p((.47-.024*(1-f))*(q-.5),.342+f*1.643,.012+.031*(1-f)+.012*sin(q*6.28))
  for(let j=0;j<5;j++){
   const a=j/5,b=(j+1)/5,lo=(t+a*252)/2048,hi=(t+b*252)/2048
   Q(edge(1,a),edge(0,a),edge(0,b),edge(1,b),white,5,[lo,v0,lo,v1,hi,v1,hi,v0])
  }
 }
 // 足元の円盤、細い柱と巻き取り筒。出入口の白い帯には横切るベルトを置かない。
 for(const xy of [[[6.68,-22.39],[8.18,-22.02],[8.54,-21.93],[10.43,-21.47],[12.33,-20.99],[14.21,-20.49]],
  [[19.16,-19.13],[20.41,-18.77]]]){
  for(let j=0;j<xy.length;j++){
   const [x,z]=xy[j]
   post(x,.022,z,.024,.163,black,2,12,.129)
   post(x,.046,z,.807,.025,black,2,8)
   post(x,.853,z,.096,.042,black,2,8)
   if(!j||j===2)continue
   const [ax,az]=xy[j-1]
   Q([ax,.88,az],[x,.88,z],[x,.93,z],[ax,.93,az],black,2)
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
  if(lo<.2){
   B((l+r)/2,-.015,d,r-l,.122,.09,0x242329,19)
   B((l+r)/2,.083,d-.065,r-l,.026,.04,0xffb66a,45)
  }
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
 const dim=0x0d0d12
 flat(11,20.9,14.65,20.19,level,0x1a1a20)
 ceiling(11.04,20.88,14.72,20.18,4.44)
 B(11.09,0,17.43,.14,4.42,5.45,dim,4)
 B(20.84,0,17.43,.14,4.42,5.45,dim,4)
 gap(11,20.96,14.73,12.36,14.6,4.46,dim,4)
 // 投影面の側は扉の合わせ目だけが見える。枠は第1幕の側に付く。
 for(const [l,r] of [[10.99,DU-DW],[DU+DW,21.87]])B((l+r)/2,0,20.12,r-l,5.87,.105,black)
 B(DU,2.55,20.12,2*DW,3.32,.105,black)
 for(const s of [-1,1])B(DU+s*(DW+.03),level,20.2,.07,2.5,.07,frame)
 B(DU,2.55,20.2,2*DW+.13,.07,.07,frame)
 // 写真5-4と順路板。扉を中心にした小部屋を幕で囲み、−u側の投影面寄りに入口の扉がある。
 B(15.07,level,16.45,.09,3.27,3.34,dim,4)
 B(15.07,level,19.92,.09,3.27,.28,dim,4)
 B(15.07,2.86,18.95,.09,.55,1.66,dim,4)
 B(15.07,3.43,17.43,.05,1.01,5.4,black)
 for(const d of [18.12,19.78])B(15.07,level,d,.14,2.73,.06,frame)
 B(15.07,2.83,18.95,.14,.06,1.72,frame)
 for(const u of [15.15,20.74])pipe([u,3.43,14.87],[u,3.43,20.03],.017,0x9b9ca0,0,5)
 pipe([15.15,3.43,14.86],[20.74,3.43,14.86],.017,0x9b9ca0,0,5)
 // 投影面は幅5.64m、床から天端まで3.27m。閉扉時は両開きの継ぎ目を投影がまたぐ。
 for(const [l,r] of [[15.15,DU-DW],[DU+DW,20.79]])Q([l,.14,20.057],[r,.14,20.057],[r,3.41,20.057],[l,3.41,20.057],white,18)
 Q([DU-DW,2.55,20.057],[DU+DW,2.55,20.057],[DU+DW,3.41,20.057],[DU-DW,3.41,20.057],white,18)
 // 写真5-4の天井。螺旋管、下面の明るい吊り機器、左右の拡声器、+uから見て手前の投影機。
 pipe([19.95,4.13,14.9],[19.95,4.13,18.84],.14,0x74777b,0,12)
 pipe([19.45,4.2,14.9],[19.45,4.2,18.84],.1,0x6b6e72,0,12)
 pipe([15.75,4.06,14.9],[15.75,4.06,19.9],.16,0x74777b,0,12)
 pipe([15.75,4.14,18.84],[20.6,4.14,18.84],.105,0x787b7f,0,12)
 B(DU,3.98,19.42,.6,.42,.54,0x17161b)
 flat(DU-.27,DU+.27,19.18,19.66,3.974,0x9b9d9e)
 for(const u of [19.14,17.14]){B(u,3.72,19.35,.27,.5,.3,0x15151a);post(u,4.21,19.35,.23,.014,metal,0,5)}
 B(16.3,3.86,17.4,.64,.26,.82,0x1b1b20);B(16.3,3.9,17.82,.5,.17,.02,0x33333a)
 for(const s of [-1,1])post(16.3+s*.26,4.11,17.4,.33,.013,metal,0,5)
 B(20.73,3.52,15.2,.07,.34,.34,0x24403a);B(20.692,3.54,15.2,.014,.3,.3,0x74f5bd,1)

 flat(10.98,21.85,20.15,30.97,level,0x34303b,15)
 ceiling(10.97,21.82,20.18,30.94,5.96)
 B(21.71,.08,25.59,.13,5.94,10.89,drape,4)
 B(16.39,.08,30.84,10.86,5.94,.14,drape,4)
 basis=[10.94,0,-pi/2];gap(20.12,31,0,23.46,25.49,6.44,drape,4);basis=null
 for(const [a,b] of [[[21.62,20.24],[21.62,30.74]],[[11.06,30.74],[21.62,30.74]],[[11.06,20.24],[11.06,30.74]],[[11.06,20.24],[21.62,20.24]]])pipe([a[0],4.3,a[1]],[b[0],4.3,b[1]],.017,0x77787c,0,5)
 // 協会全周49秒。緑と青の枠の間にある側扉の室内側、赤い丸い灯、避難口の表示。
 B(21.61,level,28.479,.05,2.6,.93,0x1a1a1f)
 for(const d of [27.99,28.97])B(21.6,level,d,.08,2.66,.05,0x35353b)
 B(21.6,2.79,28.479,.08,.05,1.03,0x35353b)
 pipe([21.56,1.13,28.1],[21.56,1.13,28.24],.012,metal,0,5)
 B(21.61,1.16,29.24,.05,.18,.12,0x202025)
 for(let i=0;i<12;i++){const q=j=>[21.578,1.25+.042*sin(j*tau/12),29.24+.042*cos(j*tau/12)];pipe(q(i),q(i+1),.007,0xff2a18,1,4)}
 B(21.6,4.5,28.5,.09,.34,.34,0x24403a);B(21.55,4.52,28.5,.014,.3,.3,0x74f5bd,1)
 function screen(id,back){
  B(0,level,0,.98,2,.18,0x141318)
  for(const [i,m] of [[id,1],[back,-1]]){
   if(i==null)continue
   const l=(i%4+.006)/4,r=l+.247,a=Math.floor(i/4)*.5+.002,b=a+.495
   const p=(dx,y)=>[m*dx,y,.093*m]
   Q(p(-.464,.435),p(.464,.435),p(.464,2.085),p(-.464,2.085),0x455163,6,[l,b,r,b,r,a,l,a])
  }
 }
 // 断面が長方形の棒を、正面を向く面の上で (x0,y0) から (x1,y1) へ渡す。
 function bar(x0,y0,x1,y1,w,z0,z1,c,k=0){
  const s=w/2/Math.hypot(x1-x0,y1-y0),a=-(y1-y0)*s,b=(x1-x0)*s
  const e=[[x0+a,y0+b],[x0-a,y0-b],[x1-a,y1-b],[x1+a,y1+b]]
  Q(...e.map(([x,y])=>[x,y,z1]),c,k)
  e.forEach(([x,y],i)=>{const [u,v]=e[(i+1)%4];Q([x,y,z0],[x,y,z1],[u,v,z1],[u,v,z0],c,k)})
 }
 function disc(x,y,z,a,b,h,c,k=0,n=16){
  const p=(i,t)=>[x+a*cos(i*tau/n),t,z+b*sin(i*tau/n)]
  for(let i=0;i<n;i+=2)Q([x,y+h,z],p(i,y+h),p(i+1,y+h),p(i+2,y+h),c,k)
  for(let i=0;i<n;i++)Q(p(i,y),p(i+1,y),p(i+1,y+h),p(i,y+h),c,k)
 }
 const run=(pts,r,c,k=0,m=4)=>{for(let i=1;i<pts.length;i++)pipe(pts[i-1],pts[i],r,c,k,m)}
 const before=seed
 for(const [idx,[u,d,t,w,h,c,id,mx,mz,yaw]] of boxes.entries()){
  const home=[u,d,t],sub=(x,z,a=0)=>[u+cos(t)*x+sin(t)*z,d-sin(t)*x+cos(t)*z,t+a]
  // 枠の外寸高さ3.16m、脚0.12m。前縁の木口の内側を光の線が一周する。
  const l=w/2,lo=.255,hi=3.415,fl=.385,ce=3.285,li=l-.12,bk=-h+.05,tint=[0xffe6a8,0xe6ffd4,0xeaf8ff,0xfbeaff,0xfff0e6][idx]
  basis=home
  for(const j of [-1,1]){
   B(j*(l-.065),lo,-.09,.13,hi-lo,.18,0xbd8653,16)
   B(j*(l-.012),lo,-h/2-.09,.024,hi-lo,h-.18,0xa9783f,16)
   for(let i=0;i<3;i++)B(j*(l+.02),lo,-.23-i*(h-.27)/2,.05,hi-lo,.05,0xcfa066,16)
   for(let i=0;i<7;i++)B(j*(l+.018),lo+i*(hi-lo-.05)/6,-h/2-.09,.04,.05,h-.2,0xcfa066,16)
   B(j*(li+.01),fl,-h/2-.02,.02,ce-fl,h-.06,c)
   B(j*(li-.045),fl+.04,-.2,.022,ce-fl-.08,.022,tint,1)
  }
  for(const y of [lo,hi-.13])B(0,y,-.09,w-.26,.13,.18,0xca976a,16)
  B(0,hi-.03,-h/2,w,.03,h,0xb98a55,16)
  for(const y of [fl-.02,ce])B(0,y,-h/2-.1,2*li,.02,h-.22,c)
  B(0,fl,-h+.025,2*li,ce-fl,.05,c)
  for(let i=0;i<4;i++)for(const z of [-.12,-h+.15])B((i/3-.5)*(w-.3),level,z,.09,.125,.11,0xad7242,16)
  B(0,ce-.045,-.2,2*li-.06,.022,.022,tint,1)
  B(0,fl+.008,-.2,2*li-.06,.018,.022,idx===1?0xd9ee6a:tint,1)
  B(0,ce-.045,-.38,2*li-.5,.024,.034,black)
  for(let i=0;i<4;i++){const x=(i-1.5)*(2*li-.9)/3;pipe([x,ce-.04,-.38],[x+.02,ce-.15,-.43],.021,0x3a393d,0,7)}
  basis=sub(mx,mz,yaw);screen(id);basis=home
  if(idx===0){
   // 空間1・8と会期770秒。横桟と、その上下で山と谷に交わる斜め桟、左壁の三角の枠。
   const mid=1.7
   B(0,mid-.03,bk+.025,2*li,.06,.05,c)
   for(const [a,b,p,q,e,z] of [[-.62,mid,.11,3.2,.085,.07],[.84,mid,.11,3.2,.085,.066],[-.62,mid,.11,.45,.085,.058],[.84,mid,.11,.45,.085,.062],[-.62,mid,-1.36,3.22,.04,.034],[-.62,mid,-1.36,.42,.04,.034]])bar(a,b,p,q,e,bk,bk+z,c)
   Q([-1.5,1.74,bk+.02],[-.68,1.74,bk+.02],[-1.4,3.16,bk+.02],[-1.5,3.16,bk+.02],0xf0b02a)
   for(const [z,y] of [[-.68,1.02],[-.42,2.22]]){
    basis=sub(-li+.002,z,pi/2)
    bar(-.26,y,0,y+.68,.055,0,.05,c);bar(.26,y,0,y+.68,.055,0,.05,c);bar(-.29,y,.29,y,.055,0,.046,c)
   }
   basis=home
   const sz=-.61,tones=[0xf2bd2e,0xe0a01c,0xd8b24c,0xc7951f]
   for(const x of [.595,1.485])B(x,fl,sz,.045,2.26,.36,0xefb629)
   for(let j=0;j<6;j++){
    const y=fl+j*.443
    B(1.04,y,sz,.85,.04,.36,0xf4bf33)
    let x=.63
    while(j<5&&x<1.42){
     const e=.02+rand()*.03,q=.22+rand()*.12,s=rand()>.72?(.05+rand()*.05)*(rand()>.5?1:-1):0
     if(rand()>.07)bar(x+max(0,-s),y+.04,x+max(0,s),y+.04+q,e,sz-.14,sz+.02+rand()*.11,tones[rand()*4|0])
     x+=e+abs(s)+.003
    }
   }
   // 会期770秒の貝殻形の椅子と、白い楕円卓、黄色い本。
   basis=sub(-.78,-.74,.38)
   const ring=(i,s)=>{
    const a=i*tau/14,b=max(0,min(1,(.3-cos(a))/1.2)),e=b*b*(3-2*b)
    return s===0?[0,fl+.39,0]:s===1?[.3*sin(a),fl+.375,.27*cos(a)]:s===2?[.43*sin(a),fl+.45,.36*cos(a)]:[(.45+.03*e)*sin(a),fl+.47+.4*e,.37*cos(a)-.06*e]
   }
   for(let i=0;i<14;i++)for(let s=0;s<3;s++)Q(ring(i,s),ring(i+1,s),ring(i+1,s+1),ring(i,s+1),s===2?0xa3154f:0xb51a58)
   for(const x of [-1,1])for(const z of [-1,1])pipe([.2*x,fl+.39,.17*z],[.33*x,fl,.29*z],.011,0xb9bcc2,0,5)
   basis=home
   disc(-1.05,fl+.6,-.42,.36,.25,.02,0xf4f1ea)
   post(-1.05,fl,-.42,.6,.022,0xe4e2dd,0,8);disc(-1.05,fl,-.42,.21,.21,.014,0xf4f1ea)
   basis=sub(-1.1,-.42,-.3);B(0,fl+.62,0,.27,.045,.19,0xf0c23a);basis=home
  }else if(idx===1){
   // 空間1・8。左寄りの幹から分かれ、先を切った枝と天井へ届く枝。背面の細い縦の蔓、床の樹皮片。
   const G=(x,y,z)=>[-.5+x,fl+y,-.78+z],limb=(pts,r)=>{
    for(let i=1;i<pts.length;i++)pipe(pts[i-1],pts[i],r[i-1],0x7d5b3d,0,8,r[i])
    const [x,y,z]=pts[pts.length-1],e=r[r.length-1]
    if(y<ce-.06)disc(x,y-.003,z,e,e,.006,0xb08a5e,0,8)
   }
   limb([G(0,0,0),G(-.02,.5,.01),G(.01,1.06,0)],[.14,.105,.1])
   limb([G(0,.98,0),G(-.22,1.62,.05),G(-.62,2.5,.12),G(-.69,2.88,.14)],[.055,.045,.034,.03])
   limb([G(0,1.02,-.02),G(-.15,1.7,-.06),G(-.21,2.76,-.1)],[.075,.068,.06])
   limb([G(-.14,1.72,-.06),G(-.03,2.82,-.02)],[.045,.036])
   limb([G(.03,1,0),G(.2,1.65,-.05),G(.38,2.7,-.12)],[.078,.07,.06])
   limb([G(.05,1,.03),G(.5,1.72,.08),G(.98,2.42,.1),G(1.16,2.88,.1)],[.065,.055,.045,.036])
   limb([G(.42,1.6,.07),G(.62,2.1,0),G(.86,2.68,-.06)],[.035,.028,.02])
   limb([G(-.03,.36,.03),G(-.26,.7,.1),G(-.43,.96,.14)],[.035,.026,.018])
   for(const x of [-.2,.12,.42,.74,1.02])run(Array.from({length:8},(_,j)=>[x+.05*sin(j*.95+x*7),fl+j*(ce-fl)/7,bk+.018]),.013,0x145224)
   B(0,fl,-h/2-.06,2*li-.02,.045,h-.32,0x6b4526)
   for(let i=0;i<340;i++){
    const x=(rand()-.5)*3,z=-.27-rand()*(h-.42),y=fl+.052+.075*Math.exp(-1.1*((x+.5)**2+(z+.75)**2)),e=.05+rand()*.07,a=rand()*tau,p=cos(a)*e,q=sin(a)*e
    Q([x,y,z],[x+p,y+rand()*.03,z+q],[x+p-q*.5,y+.022,z+q+p*.5],[x-q*.5,y+rand()*.02,z+p*.5],[0x85592e,0xa67a45,0x6d4424][i%3])
   }
  }else if(idx===2){
   // 空間8・施工1と協会49秒。角の丸い輪郭線が五重に回り、中央で二本の線が交わる。左に穴あきの座席二脚。
   const D=0x1f86b4,arc=(x,y,r,a,b)=>Array.from({length:5},(_,i)=>{const q=a+(b-a)*i/4;return [x+r*cos(q),y+r*sin(q)]})
   for(let i=0;i<5;i++){
    const a=1.16+.042*i,y=2.96+.036*i,r=.24+.03*i,e=.17+.02*i
    for(const s of [-1,1])run([[0,y],...arc(a-r,y-r,r,pi/2,0),...arc(a-e,1.16,e,0,-pi/2)].map(([x,v])=>[s*x,v,bk+.018]),.012,D)
   }
   for(const s of [-1,1]){
    run(arc(1.17,2.52,.18,pi/2,pi*1.5).map(([x,v])=>[s*x,v,bk+.07]),.019,0x45bfe2,0,6)
    run(Array.from({length:11},(_,j)=>[s*.3*cos(pi*j*.075),2.96-j*.22,bk+.022]),.015,D)
   }
   basis=sub(-.88,-.98,.22)
   disc(0,fl,0,.63,.36,.3,0x2cb0d8,0,20)
   for(const x of [-.24,.24]){
    B(x,fl+.4,.02,.44,.04,.42,0x8d9398)
    const back=(a,y,z=0)=>[x+a,fl+y,-.19-.19*(y-.44)+z]
    Q(back(-.22,.44),back(.22,.44),back(.22,.98),back(-.22,.98),0x969ca1)
    Q(back(-.22,.44,-.03),back(.22,.44,-.03),back(.22,1.15,-.03),back(-.22,1.15,-.03),0x7b8186)
    Q(back(-.21,.98,.004),back(.21,.98,.004),back(.21,1.14,.004),back(-.21,1.14,.004),0x8fdcf5,1)
    B(x,fl+.3,0,.08,.1,.2,metal)
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
     const a=-.17+i*.068,y=.51+j*.075,z=-.12+j*.055
     Q(back(a-.016,y,.004),back(a+.016,y,.004),back(a+.016,y+.034,.004),back(a-.016,y+.034,.004),0x2b3035)
     if(j<5)Q([x+a-.016,fl+.442,z],[x+a+.016,fl+.442,z],[x+a+.016,fl+.442,z+.03],[x+a-.016,fl+.442,z+.03],0x2b3035)
    }
   }
   basis=home
   run([[-.3,fl,-.6],[-.3,fl+.6,-.6],[-.32,fl+.82,-.68],[-.35,fl+.88,-.98]],.016,0xc9ced2,0,7)
  }else if(idx===3){
   // 会期674秒と空間8。框戸の吊り戸棚と下台、扉を開けた冷蔵庫、交差脚の卓と白い花。
   const dk=0x7d4699,door=(x,y,z,e,q)=>{
    for(const s of [-1,1])B(x+s*(e/2-.035),y,z,.07,q,.026,c)
    for(const v of [y,y+q-.07])B(x,v,z,e-.14,.07,.026,c)
   }
   B(-.4,1.6,bk+.06,1.54,.98,.12,dk)
   for(const x of [-.777,-.023])door(x,1.625,bk+.13,.73,.93)
   B(-.55,fl,bk+.24,1.8,.93,.46,dk);B(-.55,1.315,bk+.255,1.84,.045,.51,c)
   for(let i=0;i<3;i++)door(-1.145+i*.595,fl+.06,bk+.48,.57,.83)
   const fx=.77,fz=bk+.25
   B(fx,fl,fz,.7,.92,.5,0x55575d);B(fx,1.305,bk+.02,.66,.84,.03,0x9da0a4,1)
   for(const x of [.435,1.105])B(x,1.305,fz,.03,.86,.5,0xb4b7bf)
   B(fx,2.15,fz,.7,.035,.5,0x55575d)
   for(let j=0;j<3;j++){B(fx,fl+.02+j*.3,bk+.505,.67,.285,.02,0x74767c);B(fx,fl+.285+j*.3,bk+.517,.6,.012,.012,0x2f3035)}
   const food=[0xd8742a,0xc23a35,0xdfc34b,0x8fb04a,0xe9e4da,0x7a2f58]
   for(let j=0;j<4;j++){
    if(j)B(fx,1.305+j*.21,fz,.63,.01,.42,0xd5dbe1)
    for(let m=0;m<4;m++)if((j+m)%4!==1){const x=.53+m*.155,y=1.315+j*.21;m%2?post(x,y,fz+.05,.075+rand()*.07,.036,food[(j*2+m)%6],0,7):B(x,y,fz+.04,.11,.06+rand()*.06,.1,food[(j+m*2)%6])}
   }
   B(1.145,1.305,bk+.82,.045,.86,.6,0xc6c9cf)
   for(let j=0;j<3;j++){
    B(1.08,1.33+j*.28,bk+.82,.085,.05,.56,0xe4e8ed)
    for(let m=0;m<4;m++)post(1.08,1.36+j*.28,bk+.61+m*.14,.13+rand()*.08,.03,[0x2f4a2c,0xe8e4da,0x9b2f2c,0xd3b04c][(j+m)%4],0,7,.018)
   }
   B(.12,fl+.68,-.52,.76,.05,.56,c)
   for(const z of [-.74,-.33])for(const s of [-1,1])bar(.12-s*.3,fl,.12+s*.28,fl+.69,.07,z-(s>0?.055:0),z+(s>0?0:.055),dk)
   post(.02,fl+.73,-.45,.13,.028,0xe8e4ea,0,8,.02)
   for(let i=0;i<7;i++){const a=i*2.4,r=.02+.011*i;post(.02+r*cos(a),fl+.88+.02*(i%3),-.45+r*sin(a),.045,.026,0xf6f3ee,0,5,.012)}
  }else{
   // 空間2・施工1と会期792秒。大小の板が壁と天井に重なる。左にピアノ、右奥は腰壁と長椅子、右端に街灯。
   const reds=[0xb81f2a,0xc9252c,0xd62a2c,0xa91c28],pick=()=>reds[rand()*4|0],span=(x,e,m)=>max(-m+e/2,min(m-e/2,x))
   for(let i=0;i<9;i++)for(let j=0;j<6;j++){
    const e=.44+rand()*.2,q=.42+rand()*.2,x=span(-1.94+i*.485+(rand()-.5)*.14,e,li),y=max(fl,min(ce-q,fl+j*.48+(rand()-.5)*.12)),z=.02+rand()*.09
    if(x>-.02&&y<1.52||x>-1.4&&x<.1&&y<1.05)continue
    B(x,y,bk+z/2,e,q,z,pick())
   }
   for(const s of [-1,1]){
    basis=sub(s*(li-.002),-h/2-.03,-s*pi/2)
    for(let i=0;i<3;i++)for(let j=s>0?2:0;j<6;j++){
     const e=.4+rand()*.12,q=.42+rand()*.2,z=.02+rand()*.07
     B(span((i-1)*.4+(rand()-.5)*.08,e,.59),max(s>0?1.56:fl,min(ce-q,fl+j*.48+(rand()-.5)*.12)),z/2,e,q,z,pick())
    }
   }
   basis=home
   for(let i=0;i<9;i++)for(let j=0;j<2;j++){const e=.42+rand()*.2,z=.02+rand()*.08;B(span(-1.94+i*.485+(rand()-.5)*.12,e,li),ce-z,-.66-j*.45,e,z,.4+rand()*.12,pick())}
   B(1.09,fl,bk+.02,2.16,1.15,.04,0xc4262e);B(1.09,1.53,bk+.085,2.16,.032,.17,0xd62a2c)
   B(1.02,fl+.42,bk+.23,1.78,.05,.4,0xd62a2c)
   for(const x of [.2,1.02,1.84])B(x,fl,bk+.23,.05,.42,.34,0xb81f2a)
   B(2.07,fl,-.72,.2,1.15,1.02,0xdd3f3a)
   const px=-.62,pz=bk+.2
   B(px,fl,pz,1.46,1.22,.34,0x17110f);B(px,fl+1.22,pz+.015,1.5,.03,.4,0x1f1715)
   B(px,fl+.62,bk+.5,1.42,.1,.28,0x1b1412);B(px,fl+.74,bk+.395,1.36,.16,.05,0x120d0c)
   for(const s of [-1,1]){B(px+s*.695,fl+.62,bk+.5,.05,.19,.28,0x1b1412);B(px+s*.68,fl,bk+.58,.06,.62,.07,0x1b1412)}
   flat(px-.65,px+.65,bk+.43,bk+.62,fl+.727,0xeeebe3)
   for(let j=1;j<52;j++)flat(px-.65+j*.025-.001,px-.65+j*.025+.001,bk+.43,bk+.62,fl+.728,0x3c3a38)
   for(let j=0;j<51;j++)if(j%7!==2&&j%7!==6)B(px-.625+j*.025,fl+.727,bk+.485,.013,.014,.11,black)
   B(.63,fl+.68,-.58,1.42,.06,.5,0xe23a34)
   for(const j of [-1,1])for(const m of [-1,1])pipe([.63+j*.58,fl,-.58-m*.23],[.63+j*.5,fl+.69,-.58+m*.2],.042,0xe23a34,0,4)
   const lx=1.8,lz=-.42
   post(lx,fl,lz,1.74,.038,black,0,10);post(lx,fl,lz,.36,.115,0x1a1a1f,0,8,.052);disc(lx,fl,lz,.13,.13,.05,0x1a1a1f,0,8);disc(lx,fl+.36,lz,.066,.066,.04,0x1a1a1f,0,8)
   post(lx,fl+1.74,lz,.2,.078,0xffd794,1,6,.125);post(lx,fl+1.95,lz,.13,.15,black,0,6,.018);post(lx,fl+2.08,lz,.055,.013,black,0,5)
   for(let i=0;i<6;i++){const a=i*tau/6;pipe([lx+.082*cos(a),fl+1.735,lz+.082*sin(a)],[lx+.132*cos(a),fl+1.95,lz+.132*sin(a)],.009,black,0,4)}
  }
 }
 // 後に続く植栽などの乱数を、起点と同じ並びへ戻す。
 seed=before;for(let i=0;i<822;i++)rand()
 basis=hub;screen(3,5);basis=null

 // 展示施工写真。折板の上に重なる露出配管とラック。黒い吊金具から個別の灯具が下がる。
 for(let j=0;j<43;j++){
  const x=11.084+.249*j
  B(x,5.89,25.494,.103,.067,10.55,0x554e50)
 }
 for(const z of [20.48,23.74,27.13,30.51]){
  for(const y of [5.24,5.63])B(16.39,y,z,10.44,.038,.178,0x2d292b)
  B(16.39,5.25,z,10.44,.41,.04,0x28262a)
 }
 for(const s of [-1,1]){
  const x=16.36+s*2.19
  pipe([x,4.88,21.19],[x,4.88,29.48],.193,0x423c40,0,14)
  for(let j=0;j<10;j++){
   const z=21.52+j*.847
   pipe([x,4.88,z-.014],[x,4.88,z+.014],.205,0x61595a,0,14)
   if(!(j%2))for(const e of [-1,1])post(x+e*.177,4.792,z,1.166,.013,metal)
  }
  for(const d of [-1,1]){
   const z=d>0?29.48:21.19
   const vertex=(a,b)=>[x+s*(.524-(.524+.194*cos(b))*cos(a)),4.88+.194*sin(b),z+d*(.524+.194*cos(b))*sin(a)]
   for(let j=0;j<7;j++)for(let i=0;i<14;i++){
    const a=j*pi/14,b=i*pi/7
    Q(vertex(a,b),vertex(a,b+pi/7),vertex(a+pi/14,b+pi/7),vertex(a+pi/14,b),0x423c40)
   }
   pipe([x+s*.523,4.88,z+d*.524],[x+s*2.97,4.88,z+d*.524],.194,0x433c40,0,14)
  }
  const u=16.36+s*.86
  for(const e of [-1,1])B(u+.155*e,5.04,25.46,.028,.131,10.62,frame)
  for(let j=0;j<36;j++)B(u,5.035,20.36+j*.291,.313,.027,.018,metal)
  for(let j=0;j<3;j++)pipe([u-.093*j+.094,5.077,20.34],[u-.093*j+.094,5.077,30.78],.037,black)
  for(let i=0;i<4;i++)post(u,5.087,20.48+3.34*i,.871,.024,black)
 }
 for(const x of [13.35,16.32,19.52]){
  B(x,4.524,25.38,.082,.071,9.28,0x191719)
  for(let i=0;i<4;i++){
   const z=21.72+i*2.44
   post(x,4.561,z,1.393,.019,0x211e22)
   post(x,4.384,z,.156,.038,black)
   post(x,4.088,z,.297,.112,0x1d191e,0,12,.099)
   post(x,4.067,z,.028,.115,0x474046,0,12)
   post(x,4.068,z,.016,.088,0xe5c69a,1,12,0)
  }
 }
 // 壁に沿う横長の照明
 for(const s of [-1,1])for(let i=0;i<5;i++){
  const x=16.09+(i-2)*1.434,z=25.55+s*4.866
  B(x,3.872,z+s*.234,.041,.053,.503,0x232125)
  B(x,3.846,z,1.067,.052,.152,0x3e3a39)
  B(x,3.865,z-.091*s,.943,.182,.07,0x242028)
  for(const k of [-1,1])B(x+.494*k,3.837,z,.047,.213,.413,0x27232b)
  B(x,3.841,z-.094*s,.89,.012,.018,0xb8a780,0)
 }
 // 7-19。第1幕と第2幕の間から見た小庭と二列のガラスマーク。
 // 両側の幅と雨受けの位置は timber と 3-11-0 の座標。
 footing(10.074,29.968)
 B(10.037,.008,28.301,1.777,.069,5.52,0x55422a,37)
 for(let i=0;i<6;i++){
  const y=.091+i*.894
  for(const side of [-1,1])panel(false,10.026+side*.878,-side,25.53,30.96,y,y+.894,25.79+(i%2)*.91,.388,1.813)
 }
 const saveSeed=seed
 for(let i=0;i<56;i++){
  const u=9.355+rand()*1.336,z=25.743+rand()*5.12
  if(Math.hypot(u-10.074,z-29.968)>.728)grass(u,.074,z,.147,.194+rand()*.142,mobile?9:16,clump)
 }
 for(const [x,z,w,h]of [[9.48,26.74,.264,.36],[10.39,27.02,.336,.43],[9.55,28.66,.355,.474],[10.57,28.77,.238,.32]])bush(x,.108,z,w,h,evergreen)
 sapling(10.51,30.59,2.265,.29,clump)
 seed=saveSeed
 for(let k=0;k<2;k++){
  const x=9.57+.915*k
  post(x,.075,28.85,.083,.066,frame,0,8)
  post(x,.158,28.85,.015,.063,0xffdd8d,1,8,0)
 }
 // ガラスの白い小印は写真で確認できた6列2段。両翼を分ける。
 for(let i=0;i<6;i++)for(const y of [.796,1.429]){
  const x=9.343+i*.272
  for(const s of [-1,1]){
   const p=(a,b)=>[x+s*a,y+b,25.461]
   Q(p(.003,-.056),p(.065,.006),p(.065,.049),p(.036,.049),0xcdd2e4,42)
   Q(p(.003,-.056),p(.036,.049),p(.003,.019),p(.003,-.056),0xcdd2e4,42)
  }
 }
 for(const side of [-1,1]){
  B(10.025+side*.858,.125,25.462,.054,2.365,.061,frame,32)
  B(10.037+side*.727,2.445,24.459,.061,.097,1.87,black)
  B(10.037+side*.727,2.424,24.459,.032,.025,1.856,side===1?0x17a8ff:0xfb1854,1)
  for(const i of [0,1,2,3,4])B(10.035+side*.888,.14,23.508+i*.038,.036,2.338,.023,0x27326e,41)
 }
 B(10.026,.112,25.47,1.827,.051,.071,frame,32)
 B(10.026,2.444,25.47,1.827,.055,.05,frame,32)
 B(10.02,2.515,24.438,.678,.029,.51,0x373743,41)
 post(9.258,2.366,25.354,.178,.073,0x92a8bc,41,10)
 post(9.258,2.321,25.354,.051,.048,0x121223,0,10,.064)
 for(const j of [-1,1])for(let i=0;i<8;i++){
  const d=24.49+j*(.735+.029*i)
  B(9.181+.008*sin(i*1.64),.151,d,.054,2.39,.019,0x091741,41)
  B(9.15,.15,d,.038,2.39,.029,0x081331,41)
 }
 part('球体の映像と操作卓')
 // 公式VR 81〜121秒。奥の反射分を鏡の裏へ対称に置き、実際に歩けるのは手前のみ。
 flat(-2.61,9.14,22.01,31.92,level,0x231c2a,11)
 flat(-2.61,9.14,22.01,31.92,6.18,black,8)
 B(-2.5,0,26.95,.12,6.26,9.93,drape,4)
 B(3.25,0,31.8,11.72,6.26,.11,drape,4)
 gap(-2.67,9.08,22.05,6.99,8.93,6.29,drape,4)
 basis=[9.107,0,-pi/2];gap(21.96,31.97,0,23.46,25.49,7.31,drape,4);basis=null
 // ACT1 → ACT2 の渡り。両棟間の上明かりを残す。
 flat(8.96,11.05,23.44,25.52,level,0x1b2854,41)
 B(10.03,2.54,24.48,1.96,.157,2.17,black)
 for(const j of [-1,1]){
  if(j<0)B(10.02,.078,24.48+j*1.019,1.88,.43,.083,metal)
  B(10.02,2.483,24.48+j*.64,1.89,.028,.032,frame,32)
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
   pipe(pt(i,5.501,4.26),pt(i,5.487,4.252),.134,0x171522,0,9,0)
  }
 }
 for(let i=0;i<36;i++){
  const path=(j,r)=>[cx+cos((i+j)*tau/36)*r,.166+1.254*(1-r/2.662)**3,cz+sin((i+j)*tau/36)*r]
  for(let j=0;j<10;j++){
   const a=j*.234+.32,b=a+.234
   Q(path(0,a),path(0,b),path(1,b),path(1,a),0x20212d)
   Q(path(.457,a),path(.457,b),path(.552,b),path(.552,a),i%4<2?0x23b9ff:0xff2859,1)
  }
 }
 for(let i=0;i<24;i++){
  const a=(i+.5)*tau/24
  basis=[cx+sin(a)*2.811,cz+cos(a)*2.811,a]
  for(const x of [-.338,.338])B(x,level,0,.051,.022,.559,0x15141a,32)
  for(const x of [-.338,.338])B(x,.135,0,.024,.761,.546,0x1f1b24,32)
  B(0,.284,0,.693,.032,.063,0x38313a,32)
  B(0,.871,0,.681,.033,.59,0x1c1723,32)
  // 89秒の左右の画面の四隅から推定した傾きと横長の比率。タップ面は実際の表示四角形。
  const slope=.606
  const q=(x,z,dy=0)=>[x,1.138-z*slope+dy,z]
  const width=z=>(z+2.811)*.1284
  const span=(z,h=0)=>[q(-width(z),z,h),q(width(z),z,h)]
  const cap=(at,bt)=>Q(...span(at),...span(bt).reverse(),0x222026,14)
  cap(.334,-.32)
  for(const z of [-.32,.334])Q(...span(z),...span(z,-.04).reverse(),0x1a1920,32)
  for(const s of [-1,1]){
   const edge=z=>q(s*width(z),z)
   Q(edge(.334),edge(-.32),[s*width(-.32),.889,-.32],[s*width(.334),.889,.334],0x211b20,32)
  }
  Q(q(-.211,.151,.01),q(.211,.151,.01),q(.211,-.056,.01),q(-.211,-.056,.01),white,13)
  B(0,1.278,-.294,.055,.159,.035,metal)
  B(0,1.39,-.287,.199,.122,.048,black)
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
 // 来場記7-13と施工記録5-1。吊り下げた投光器、灯体のヨークと通電線。
 for(let i=0;i<18;i++){
  const a=i*tau/18
  const pt=(t,r,y)=>[cx+cos(a)*r-sin(a)*t,y,cz+sin(a)*r+cos(a)*t]
  pipe(pt(-.142,4.467,5.762),pt(.142,4.467,5.762),.019,0x151821,0,5)
  for(const side of [-1,1])pipe(pt(.14*side,4.467,5.766),pt(.14*side,4.345,5.602),.015,0x201e28,0,5)
  pipe(pt(.113,4.47,5.88),pt(.132,4.49,5.49),.008,0x11101a,0,4)
  pipe(pt(.132,4.49,5.49),pt(.035,4.333,5.57),.009,0x11101a,0,4)
  pipe(pt(0,4.25,5.491),pt(0,4.222,5.437),.158,black,0,10,.133)
  pipe(pt(0,4.222,5.437),pt(0,4.221,5.43),.052,0xffedc5,1,10,0)
 }
 // 上半分の横架材、柱の間の黒い吸音面、縦長の設備パネル。
 for(const s of [-1,1]){
  const z=cz+4.764*s
  B(3.28,2.83,z-.088*s,11.43,.15,.106,0x292835,32)
  for(let i=0;i<6;i++){
   const x=-1.448+i*1.885
   B(x,3.04,z-.053*s,1.769,1.02,.084,0x242630,32)
   B(x+.61,3.04,z-.117*s,.101,1.05,.136,0x13151c,32)
   B(x,4.065,z-.11*s,1.792,.038,.085,0x464452,32)
  }
  for(const x of [3,7.46])B(x,4.201,z-.14*s,.224,.111,.076,0x8bffe0,1)
 }
 // 胴の細い赤・青のラインを外周までつなぐ。露出した下のフレームとタッチパネルの留め。
 for(let i=0;i<24;i++){
  const a=(i+.5)*tau/24
  basis=[cx+sin(a)*2.811,cz+cos(a)*2.811,a]
  const front=(x,z,dy)=>[x,1.138-z*.606+dy,z]
  const near=(l,b,r,t,y,c,k)=>Q(front(l,b,y),front(r,b,y),front(r,t,y),front(l,t,y),c,k)
  near(-.227,.169,.227,-.075,.005,0x08080a,0)
  for(const x of [-.225,.225])near(x-.002,.163,x+.002,-.073,.007,0x45424e,32)
  // 手前の赤い押しボタンと光を拾う肩。卓面の法線に向ける。
  const at=y=>front(0,.216+y*.517,y*1.169)
  const body=(y,z,r,t,c,k)=>pipe(at(y),at(z),r,c,k,12,t)
  body(-.001,.009,.041,.039,0x1a1015,32)
  body(.009,.023,.034,.032,0xcd0013,1)
  body(.023,.027,.032,.024,0xf31819,1)
  body(.027,.03,.024,.012,0xff4709,1)
  body(.03,.031,.012,0,0xffbe51,1)
  B(0,.479,.141,.692,.033,.033,0x292630,32)
  for(const k of [-1,1]){
   B(k*.338,.144,.29,.041,.807,.043,0x1b1521,32)
   B(k*.338,.879,.29,.05,.038,.043,metal,32)
  }
 }
 basis=null
 part('ネットと四面の映像')
 // 協会全周129・137・153・177秒、空間5〜7、施工3・4、会期1562〜1582秒、順路板。
 // 網の縁は周囲の床とほぼ同じ高さ。床の表示面は網より約1.8m低く、窓の面から視線を延ばして描く。
 const L=NL,R=NR,A=NA,D=ND,Y=.29,H=4.49
 for(const [l,r,a,b] of [[-2.59,7.32,6.16,A-.09],[-2.59,7.32,D,20.05],[-2.59,L-.09,A-.09,D],[R,7.32,A-.09,D]])flat(l,r,a,b,level,0x1c1a24)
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
 // 投影壁の裏と上の黒い枠。L側は建物の壁との間が通路になる。
 B(L-.062,level,(A+D)/2,.09,H-level+.13,NS+.13,black)
 B((L+R)/2,level,A-.062,NS+.13,H-level+.13,.09,black)
 B((L+R)/2,H-.02,D+.022,NS+.1,.15,.05,0x16141b)
 B(R+.022,H-.02,(A+D)/2,.05,.15,NS+.1,0x16141b)
 for(const [x,d] of [[L+.02,D+.024],[R+.024,A+.02]])B(x,.06,d,.05,H-.05,.05,0x16141b)
 Q([L,Y,D],[L,Y,A],[L,H,A],[L,H,D],white,9,[-1,0,0,0,0,1,-1,1])
 Q([L,Y,A],[R,Y,A],[R,H,A],[L,H,A],white,9,[0,0,1,0,1,1,0,1])
 Q([L,H,A],[R,H,A],[R,H,D],[L,H,D],0xb0a9cc,22,[0,0,1,0,0,1,-1,1])
 Q([L,.055,A],[R,.055,A],[R,.055,D],[L,.055,D],0x967789,22,[0,0,1,0,0,1,-1,1])
 // 投影壁の下端の黒い見切り。129秒と153秒の角度から、網の約9cm上から約14cm下まで続く縦の面。
 B(L+.022,.06,(A+D)/2,.045,Y-.06,NS,0x100e15)
 B((L+R)/2,.06,A+.022,NS,Y-.06,.045,0x100e15)
 for(const s of [0,1]){
  const at=s?(u,y,t)=>[u,y,D+t]:(u,y,t)=>[R+t,y,u]
  const a=s?L:A,b=s?R:D
  Q(at(a,.055,0),at(b,.055,0),at(b,lip,0),at(a,lip,0),0x4d454c)
  // 網を張る縁。鳩目の並ぶ折り返しから、外の床へ幅約0.66mの布が続く。
  const cloth=[[-.014,-.016],[-.004,.008],[.05,.013],[.36,.017],[.6,.013],[.652,-.006],[.668,level-lip]]
  for(let i=1;i<cloth.length;i++){
   const [t,y]=cloth[i-1],[v,h]=cloth[i],p=a-(s?.06:.04),q=b+(s?.668:0)
   Q(at(p,lip+y,t),at(q,lip+y,t),at(q,lip+h,v),at(p,lip+h,v),0x3c3541,29,[0,t-.096,q-p,t-.096,q-p,v-.096,0,v-.096])
  }
  // 153秒の並びから鳩目は約10.5cmおき。輪と、網の端を引く紐。
  for(let i=0;i<57;i++){
   const u=a+(i+.5)*NS/57,ring=(j,r)=>at(u+r*cos(j*pi/3),lip+.0145,.024+r*sin(j*pi/3))
   for(let j=0;j<6;j++)Q(ring(j,.0085),ring(j+1,.0085),ring(j+1,.0155),ring(j,.0155),0xa7a2ab)
   for(const k of [-1,1])pipe(at(u,lip+.013,.018),at(u+k*.03,lip-.006,-.05),.0036,black,0,3)
  }
  for(const i of [48,96]){
   const u=(s?netX:netZ)(i)
   for(const k of [-.007,.007])pipe(at(u+k,lip+.018,.012),at(u+k,lip+.02,.21),.0037,0x514451,0,4)
  }
 }
 pipe([R,lip+.018,D],[R+.61,lip+.02,D+.61],.006,0x433942)
 // 網の端を留める所に並ぶ、光の漏れる細い隙間。
 for(let i=0;i<34;i++){
  const s=.12+i*.166
  Q([L+.046,lip+.012,A+s],[L+.046,lip+.012,A+s+.085],[L+.046,lip+.019,A+s+.085],[L+.046,lip+.019,A+s],0x4c5260,1)
  Q([L+s,lip+.012,A+.046],[L+s+.085,lip+.012,A+.046],[L+s+.085,lip+.019,A+.046],[L+s,lip+.019,A+.046],0x4c5260,1)
 }
 // 腰掛けはR側に並ぶ三基。薄い座面が布の上へ張り出し、背の縦板が通路の床に立つ。下板は布に載る。座面の先だけ金属が光る。
 for(const a of benches){
  const z=a+.575
  B(5.1,.56,z,.42,.06,1.15,0x19161d)
  B(4.886,.575,z,.012,.034,1.15,0x8d8690)
  B(5.28,level,z,.05,.43,1.15,0x26232b)
  B(5.08,lip+.016,z,.36,.03,1.13,black)
  for(const d of [a+.05,a+1.1]){
   B(5.21,lip+.04,d,.09,.33,.09,black)
   Q([5.17,.56,d],[5,.56,d],[5.17,.44,d],[5.17,.44,d],black)
  }
 }
 // 奥壁の地図。板は幅2.47m・高さ3.86m、国の形は板から浮き、−u側へ約0.55mはみ出す。
 // 線は153秒を壁の正面へ戻した図から採った。1m=300単位、左端u=4.38、上端y=4.37。
 const wallU=x=>4.38-x/300,wallY=y=>4.37-y/300
 const mapUV=([x,y])=>[(1094+(x-85)*.955)/2048,1-(y-50)*.955/1536]
 const chart=(pts,d,k)=>Q(...pts.map(([x,y])=>[wallU(x),wallY(y),d]),white,k,pts.flatMap(mapUV))
 B(2.863,wallY(1210),19.765,2.467,3.867,.07,0x1b191f)
 chart([[85,1210],[825,1210],[825,50],[85,50]],19.728,49)
 const outline=country.map(([x,y])=>new T.Vector2(x,y)),center=outline.reduce((s,p)=>s.add(p),new T.Vector2()).divideScalar(outline.length)
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[]))chart([country[a],country[b],country[c],country[c]],19.64,49)
 for(let i=0;i<country.length;i++){
  const p=country[i],q=country[(i+1)%country.length],warm=(p[0]+q[0])/2<center.x
  Q([wallU(p[0]),wallY(p[1]),19.645],[wallU(q[0]),wallY(q[1]),19.645],[wallU(q[0]),wallY(q[1]),19.7],[wallU(p[0]),wallY(p[1]),19.7],warm?0xa8182a:0x1a46a8,1)
 }
 for(const x of [438,449])pipe([wallU(x),wallY(1208),19.75],[wallU(x)+.02,.28,19.78],.006,0xb9b5bd,0,4)
 B(2.73,level,19.8,4.8,.09,.03,0x2b2830)
 B(2.73,level+.09,19.795,4.8,.008,.036,0x8b8792)
 // 灯具の高さと並びは129秒と153秒の二つの向きの交点。地図側に二つ、腰掛けの上に四つ。
 B(1.5,4.21,17.66,6.2,.05,.06,0x27242b)
 for(const u of [-1.4,.6,2.5,4.5])post(u,4.25,17.66,1.58,.014,0x211e27,0,6)
 for(const u of [-.36,3.24]){
  const v=u<0?1:-1
  for(const t of [-1,1])pipe([u+t*.094,4.22,17.66],[u+t*.094,4.02,17.666],.014,metal)
  pipe([u-.094,4.2,17.66],[u+.094,4.2,17.66],.014,metal)
  pipe([u-v*.048,4.15,17.59],[u+v*.053,3.9,17.72],.091,0x27222b,0,12,.108)
  pipe([u+v*.053,3.9,17.72],[u+v*.057,3.882,17.728],.109,0x4b4654,0,12,.09)
  pipe([u+v*.057,3.882,17.728],[u+v*.055,3.885,17.727],.086,0xffc58a,1,12,0)
 }
 B(5.84,4.36,14.4,.06,.05,7.2,0x27242b)
 for(const d of [11,13.2,15.4,17.6])post(5.84,4.4,d,1.43,.014,0x211e27,0,6)
 for(const d of [11.64,13.6,15.4,17.12]){
  post(5.84,4.2,d,.17,.024,0x2f2c34)
  pipe([5.87,4.24,d],[5.79,4.03,d],.066,0x3a353e,0,10,.084)
  pipe([5.789,4.028,d],[5.791,4.03,d],.072,0xffb466,1,10,0)
 }
 // 129秒を上に向けて見える、R側の幕の上の横材、太い風管、細い配管、横梁、白い丸い感知器。
 B(7.11,3.82,13.2,.13,.24,13.2,0x3b414c)
 pipe([6.05,5.2,9.05],[6.05,5.2,19.78],.19,0x2a2629,0,12)
 for(const [i,u] of [6.42,6.55,6.69,6.86].entries())pipe([u,5.42+.05*(i%2),9.05],[u,5.42+.05*(i%2),19.78],.018,0x2f2b2f,0,4)
 for(let i=0;i<6;i++)B(5.7,5.5,9.9+i*1.86,3,.3,.12,0x2d2526)
 post(6.39,5.4,15,.09,.1,0xd8d5dc,0,12)
 // 避難口の表示は、−u側の通路の上で奥壁に付く正方形。129秒と153秒の幅と高さの比から向きを決めた。
 B(-1.45,4.55,19.76,.34,.34,.09,0x24403a)
 B(-1.45,4.57,19.708,.3,.3,.014,0x74f5bd,1)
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
 // 協会全周185秒の下半分。手前はカーペット、レーンは一本の帯、返球口側だけに高い側板。
 B(8.256,.018,9.765,1.794,.116,15.5,0x302d2c,16)
 flat(7.361,9.151,2.011,17.48,.136,0x353335,48)
 for(const s of [-1,1]){
  B(8.256+s*.832,.13,9.765,.122,.013,15.5,frame)
  for(const k of [-1,1]){
   const x=8.256+s*(.326+.049*k)
   B(x,.136,8.384,.018,.026,11.64,0x181517)
   pipe([x,.161,2.567],[x,.161,14.19],.009,0x28262a,0,7)
  }
  B(8.256+s*.851,.131,14.235,.067,2.321,6.61,0xd4ac81,21)
  B(8.256+s*.813,2.15,14.235,.08,.186,6.57,0xb88756,21)
  for(let i=0;i<6;i++)B(8.256+s*.822,1.944,11.3+i*1.09,.047,.41,.05,0xae845b,21)
 }
 // 走路は板ごとに木目と継ぎを変える。投球位置の手前には色の違う助走面が続く。
 for(let i=-2;i<=2;i++)B(8.256+i*.103,.139,8.086,.102,.039,11.059,i%2?0xc99b65:0xdcb07f,21)
 flat(7.998,8.514,2.014,2.557,.176,0x887d71,48)
 // 赤白青の二本の綱と木製ピン形の支柱。
 for(const side of [-1,1]){
  const x=8.257+side*.451
  const profile=[[.137,.026],[.149,.03],[.231,.029],[.249,.026],[.271,.016],[.302,.014],[.319,.021],[.342,.02],[.352,.012],[.356,.001]]
  for(let i=1;i<profile.length;i++){
   const [y,r]=profile[i-1],[t,q]=profile[i]
   post(x,y,2.561,t-y,r,0xd3ad89,47,9,q)
  }
  for(const k of [-1,1])post(x,.332+.012*k,2.561,.006,.022,side>0?0x346ca6:0xc32427,47,9)
 }
 for(const k of [-1,1]){
  const dot=i=>[7.807+.05*i,.323+.012*k-.036*sin(pi*i/18),2.561+.013*sin(pi*i/18)]
  for(let i=0;i<18;i++)pipe(dot(i),dot(i+1),.0044,i<7?0xc32232:i<12?0xe6dbd1:0x3e6190,47,5)
 }
 B(7.496,.138,8.178,.069,.654,9.095,0xbe9875,47)
 B(7.496,.784,8.178,.239,.034,9.095,0xe6c4a3,47)
 // 曲線の側板、切欠きの黒い内張り、手前と奥の丸い肩。
 const u0=7.361,u1=7.674
 B(7.517,.137,2.104,.313,.686,.192,0xd7b38d,47)
 B(7.517,.138,2.933,.307,.341,1.563,0x130e14,48)
 B(7.385,.458,2.925,.045,.335,1.556,0x261820,48)
 B(7.378,.135,2.919,.022,.671,1.679,0xbe9872,47)
 B(7.396,.786,2.927,.067,.035,1.683,0xe0bb99,47)
 for(let j=0;j<=28;j++){
  const edge=i=>{
   const h=i/29
   return [2.194+1.477*h,.486+.311*(Math.exp(-42.*h)+Math.exp(-10.*(1.-h)))]
  }
  const [a,y]=edge(j),[b,t]=edge(j+1)
  Q([u1,.137,a],[u1,.137,b],[u1,t,b],[u1,y,a],0xd0a780,47)
  Q([u1,y,a],[u1,t,b],[u1-.027,t,b],[u1-.027,y,a],0xf1cfa1,47)
  Q([u1-.027,.137,a],[u1-.027,y,a],[u1-.027,t,b],[u1-.027,.137,b],0x312327,48)
  pipe([u1,y,a],[u1,t,b],.0057,0xe3bc93,47,5)
  const g=(s,d)=>[7.412,d,s]
  Q(g(a,y),g(b,t),g(b,.799),g(a,.799),0x130f17,48)
 }
 // 球を囲うのは側面の奥板。開口側から5個見える。
 for(const j of [0,1,2,3,4]){
  const z=2.494+.221*j
  const at=(i,b)=>[7.531+.106*sin(b*pi/9)*sin(i*tau/16),.584+.106*cos(b*pi/9),z+.106*sin(b*pi/9)*cos(i*tau/16)]
  for(let i=0;i<16;i++)for(let b=0;b<9;b++)Q(at(i,b),at(i+1,b),at(i+1,b+1),at(i,b+1),j===1?0x483538:0xb9142b,26)
 }
 for(const ix of [0,1]){
  const x=ix?u1:u0
  B(x,.137,2.11,.015,.674,.203,0xe3c5a2,47)
 }
 sign(7.511,.595,2.001,.231,.058,-1,0,[1235,1295,1360,1324],46)
 sign(7.511,.293,2.001,.233,.248,-1,0,[1123,1284,1221,1328],46)
 pipe([7.641,.461,2.008],[7.641,.461,1.996],.017,0x56382a,47,7,.007)
 Q([7.566,.825,2.068],[7.553,.825,2.186],[7.415,.825,2.171],[7.428,.825,2.054],white,46,[1380/2048,1-1332/1536,1491/2048,1-1332/1536,1491/2048,1-1283/1536,1380/2048,1-1283/1536])
 for(const side of [-1,1])B(7.497,.824,2.117+side*.061,.128,.003,.004,0xadb0b8,47)
 // ガラス下端で折り返す低い木の柵と接合板。
 for(const j of [0,1,2,3])B(8.995,.148+j*.099,3.306,.036,.056,2.536,0xe5c197,47)
 for(let j=0;j<6;j++){
  const z=2.09+j*.479
  B(8.963,.137,z,.034,.373,.056,0xe3c39f,47)
  B(9.024,.137,z,.022,.365,.054,0x856548,47)
  for(const y of [.186,.467])pipe([8.95,y,z],[8.94,y,z],.0077,metal,47,6,.002)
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
 function grass(x,y,d,w,h,count,colors){
  for(let i=0;i<count;i++){
   const s=rand()*tau,r=w*Math.sqrt(rand()),t=tau*rand(),a=cos(t),b=sin(t)
   const u=x+r*sin(s),v=d+r*cos(s),H=h*(.45+.65*rand()),e=.009+rand()*.018
   Q([u-b*e,y,v+a*e],[u+b*e,y,v-a*e],[u+H*.48*a,y+H,v+H*.48*b],[u+H*.18*a,y+H*.72,v+H*.18*b],colors[i%colors.length],17)
  }
 }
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
 for(const [i,[l,r,a,b]] of frontBeds.entries()){
  if(i===3){
   // 環状通路側の前列は seedbed の外構が遠近とも担当する。後続の株の並びを保存。
   for(let u=l+.097;u<r;u+=.215)for(let v=a+.087;v<b;v+=.229)
    if(min(.116,u-l-.021,r-u-.021,v-a-.021,b-v-.021)>.033)
     for(let k=0;k<(mobile?5:9)*5;k++)rand()
   continue
  }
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
 for(const [a,b] of [[-11.54,-9.14],[-13.84,-12.63],[-16.32,-14.9],[-18.88,-17.42]])flat(6.47,14.54,a,b,.029,0xbebdb8,3)
 flat(4.50048,6.45,-21.63,-18.88,.029,0xbebdb8,3)
 flat(4.5,6.47,-18.88,-9.14,.029,0xbebdb8,3)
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
 flat(14.54,18.944,-19.275,-9.02,.029,0xbebdb8,3)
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
 // 写真0-38の鋼線、ねじ棒、割りピンと栗石。timber の下端径と位置を使う。
 // 3.317,2.277 の中庭分は店舗担当。入口2本とガラスの奥1本に限定。
 function footing(x,z){
  const radial=(r,a,y)=>[x+cos(a)*r,y,z+sin(a)*r]
  const rim=.538
  for(let i=0;i<32;i++){
   const a=i*tau/32,b=(i+1)*tau/32
   const wall=(r,y,s,h,color,k)=>Q(radial(r,a,y),radial(r,b,y),radial(s,b,h),radial(s,a,h),color,k)
   wall(rim,.024,rim,.423,0xc5bba9,37)
   wall(rim,.423,.532,.431,0xd6cdbc,37)
   wall(.532,.431,.458,.431,0xe0d6c7,37)
   wall(.458,.431,.453,.418,0xc2b49b,37)
   wall(.453,.418,.453,.351,0x756a5e,37)
   wall(.453,.353,.048,.353,0x272529,37)
   wall(.266,.808,.266,.855,0xd6d2c2,38)
   if(i%2===0)pipe(radial(.262,a,.833),radial(.271,a,.833),.0048,0x666572,38,5)
  }
  // 正面の開口に見える4本の緊張材。写真では奥の1本は中央軸と重なる。
  for(let j=0;j<4;j++){
   const a=.58+j*pi/2,u=radial(.224,a,.814),v=radial(.091,a,.559)
   pipe(u,v,.006,0x5a5660,38,6)
   pipe(v,radial(.124,a,.633),.011,0x898989,38,6)
   pipe(radial(.053,a,.529),radial(.097,a,.564),.016,0x68656a,38,6)
   pipe(radial(.082,a+.22,.548),radial(.083,a-.26,.548),.011,0xa2a2a2,38,6)
  }
  post(x,.351,z,.458,.051,0x53535a,38,12)
  post(x,.475,z,.107,.07,0x67676a,38,12)
  for(const y of [.448,.467,.561,.588,.602,.776,.806])post(x,y,z,.013,.067,0x888686,38,8)
  for(let k=0;k<14;k++)post(x,.61+k*.011,z,.004,.054,0x939399,38,8)
  // 不整形の石。中を空けて縁の内側に納める。
  let seed=21
  const unit=()=>((seed=seed*16807%2147483647)/2147483647)
  for(const [num,r]of [[7,.121],[13,.235],[20,.366]])for(let i=0;i<num;i++){
   const a=i*tau/num+2*r,off=r+.017*unit()
   const [u,,v]=radial(off,a,0),color=[0x525057,0x7a746b,0x908c83,0x42424c,0xada596][i%5]
   const ring=Array.from({length:6},(_,j)=>{
    const q=a+j*tau/6,s=.042+unit()*.022
    return [u+s*cos(q),.369+unit()*.014,v+s*sin(q)]
   })
   const peak=[u+.018*(unit()-.5),.392+unit()*.031,v+.02*(unit()-.5)]
   for(let j=0;j<6;j++){
    const m=ring[j],n=ring[(j+1)%6]
    Q([m[0],.352,m[2]],m,n,[n[0],.352,n[2]],color,39)
    Q(m,peak,peak,n,color,39)
   }
  }
 }
 footing(19.735,.237)
 footing(16.462,13.664)
 // 協会VR 1〜33秒と41秒、会期522秒。両開きの扉は第1幕側へ開く。開きは距離で決め、戻る時も通れるようにする。
 for(const side of [-1,1]){
  part(side<0?'プレショー扉右':'プレショー扉左')
  const x=DU+side*DW,r=DU+side*.004
  B((x+r)/2,.142,20.105,DW-.006,2.39,.06,0x5f5f63,43)
  Q([x,.143,20.07],[r,.143,20.07],[r,2.53,20.07],[x,2.53,20.07],white,18)
  const g=r+side*.075
  pipe([g,.68,20.19],[g,1.48,20.19],.013,0x29292d,43,6)
  for(const y of [.76,1.4])pipe([g,y,20.13],[g,y,20.19],.009,0x29292d,43,5)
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
 Q([9.16,.153,25.474],[10.9,.153,25.474],[10.9,2.472,25.474],[9.16,2.472,25.474],white,36)
 for(const [x,a,b] of [[9.084,.163,10.942],[7.412,6.135,10.94]]){
  const y=x>8?.139:.816
  Q([x,y,a],[x,y,b],[x,3.48,b],[x,3.48,a],white,25)
 }
 part('プレショー入口の扉')
 const glazing=parts[parts.length-1]
 glazing.material.transparent=true;glazing.material.depthWrite=false
 B(14.985,.142,18.95,.045,2.69,1.7,0x6c6f75,43)
 B(14.95,1,19.6,.03,.3,.03,metal,43)
 part('')
 const slide=parts[parts.length-1]
 const cords=woven(light)
 parts.push(cords)
 const hinges=[-1,1].map((side,i)=>{
  const leaf=parts[6+i],pivot=new T.Vector3(...world(DU+side*DW,0,20.1))
  leaf.geometry.translate(-pivot.x,0,-pivot.z)
  leaf.position.copy(pivot)
  return (u,d,visible)=>{
   leaf.visible=visible
   const r=Math.hypot(u-DU,d-20.1),a=max(0,min(1,d>20.3?(4.4-r)/1.6:(2.9-r)/1.4))
   leaf.rotation.y=side*a*a*(3-2*a)*1.562
  }
 })
 // 小部屋の入口の灰色の扉。近づく間だけ幕の裏へ引き込む。引き込みの方式は写真から分からず、通行のための推定。
 hinges.push((u,d,visible)=>{
  slide.visible=visible
  const a=max(0,min(1,(2.7-Math.hypot(u-15.07,d-18.95))/1.1)),s=-1.62*a*a*(3-2*a)
  slide.position.set(-.51004*s,0,.86015*s)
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
   for(const move of detail.hinges)move(u,d,one.visible)
   two.visible=(d>14||d>8.8&&u>5.1)&&u<17&&pos.y<8
   three.visible=d> -4&&d<28&&u<16&&pos.y<8
   detail.cords.visible=u> -2.55&&u<7.25&&d>6.16&&d<19.98&&pos.y<5.86
   if(detail.cords.visible)detail.cords.material.uniforms.loadAt.value.set(pos.x,pos.z,pos.y<2.62?depression(u,d):0)
   bowling.visible=d> -9&&d<21&&u<19&&pos.y<8
   detail.glazing.visible=bowling.visible||u>7.68&&u<13.4&&d>22.5&&d<25.9&&pos.y<3.31
  }
 }
}
