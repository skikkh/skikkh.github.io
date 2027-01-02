// C16。後棟の軸で記述。uは入口から右、dは船首向き。三次元の道を描画と判定で共用する。
import {pen} from './outline-share.js'
let air,T,forest,slope,gallery
export function indonesiaPaths(three){
 T=three
 if(forest)return {forest,slope,gallery}
 setup()
 return {forest,slope,gallery}
}
const {sin,cos,atan2,hypot,abs,max,min,PI}=Math,TAU=2*PI
const xyz=(u,y,d)=>[-124.228-.88621*u-.46329*d,y,-194.357+.46329*u-.88621*d]
const local=(x,z)=>[-.88621*(x+124.228)+.46329*(z+194.357),-.46329*(x+124.228)-.88621*(z+194.357)]
const lo=.098,hi=4.29,cx=-.9,cz=33.2
const clamp=t=>min(1,max(0,t)),sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
const path=(pts,n,y)=>new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,y,z))).getSpacedPoints(n).map(p=>p.toArray())
const pole=(x,z,a,r,y)=>[x+sin(a)*r,y,z+cos(a)*r]
const polar=(a,r,y)=>pole(cx,cz,a,r,y)
const rise=t=>lo+2*clamp((t-.027)/.654)+(hi-lo-2)*clamp((t-.681)/.296)
function setup(){
 forest=path([[-.36,51.13],[-1.22,50.15],[-1.78,48.3],[-1.39,46.27],[.12,45.77],[2.31,46.04],[3.54,44.77],[3.43,42.9],[2.42,40.71],[1.4,38.63]],52,lo)
 slope=sample(106,t=>polar(-.24-4.54*t,7.49,rise(t)))
 gallery=path([[6.58,33.72],[7.25,34.86],[7.11,38.12],[6.48,41.5],[5.32,45.93],[3.93,50.3],[1.77,55.27],[.02,57.99],[-1.07,58.85],[-2.51,57.37],[-4.25,54.13],[-5.87,49.9],[-7.41,44.72],[-8.68,39.24],[-9.094,35.7],[-8.68,33.47],[-6.52,33.2]],102,hi)
}
const tables=[[-4.45,17.25],[-2.46,17.25],[-.45,17.25],[1.58,17.25],[-4.75,21],[-2.7,21],[-.58,21],[1.49,21]]
const exhibits=[[-6.2,23.15,.54],[-4.95,23.35,.55],[-3.58,23.4,.48]]
// 入替展示E（案内1）。u、d、半径、台の高さ、角の丸み（1で円）、下端の絞り。床の判定、台の造形、床の陰で共用する。
// 並びは飲食5427の写真左から、首飾り、皿と絞り布、扇子、手提げ、房付きの布、籠。奥行きは現行の室内に合わせて詰めた。
const rolling=[[6.7,22.2,.31,.86,.36,1],[6.72,22.95,.31,.98,1,.92],[5.2,23.1,.34,.66,1,.88],[5.3,21.85,.42,.5,1,.87],[3.72,22,.31,.68,.36,1],[3.24,22.88,.39,.92,1,.94]]
// 205の傘の支柱断面。傘の布面の重心から足元の中心へ合わせる。
const queue=[[.72,69.96],[3.51,69.98],[6.22,69.20],[8.70,68.27],[7.06,66.13],[4.23,67.10],[1.36,67.13],[2.13,64.99]]
const lamps=[[-12.79,31.04],[-13.04,37.92],[-13.35,44.86],[-13.61,51.82]]
const rows=[[[.76,68.35],[3.53,68.1],[6.85,67.21]],[[1.43,65.74],[3.83,65.48],[5.53,64.93]]]
const arc=(x,z,r)=>hypot(x,z)<r
function distance(x,z,u,d,a,b){
 const dx=a-u,dz=b-d,t=clamp(((x-u)*dx+(z-d)*dz)/(dx*dx+dz*dz))
 return hypot(x-u-t*dx,z-d-t*dz)
}
function walkLine(x,z,points,r){
 for(let i=1;i<points.length;i++){
  const [u,,d]=points[i-1],[a,,b]=points[i]
  if(abs(x-u)<r+1.1&&abs(z-d)<r+1.1&&distance(x,z,u,d,a,b)<r)return true
 }
 return false
}
const stairs=z=>lo+(hi-lo)*clamp((17.5-z)/6.5)
const wallD=z=>9.37-.013*max(0,z-33)**2
const maskR=a=>2.812+.308*clamp((a-.37)/.937)**1.38
const portal=(x,z)=>[(x+8.79)*.862-(z-23.475)*.507,(x+8.79)*.507+(z-23.475)*.862]
// 戻り歩きにも同じ床を使う。外郭を外れた所は会場の判定に返す。
export function indonesiaFloor(x,z,eye){
 if(x< -172||x> -112||z< -268||z> -187)return
 const [u,d]=local(x,z)
 if(d<2.69||d>72||u< -16||u>10)return
 if(u< -11.31){
  if(d>23.16&&d<55.85&&(abs(u+12.73+.03*d)<.49||lamps.some(([x,z])=>arc(u-x,d-z,.31))))return false
  return
 }
 const h=eye-1.67,X=u-cx,Z=d-cz,r=hypot(X,Z),a=atan2(X,Z)
 const at=y=>abs(h-y)<.31
 if(d>=56.31&&at(0)){
  if(queue.some(([x,z])=>arc(u-x,d-z,.26))||rows.some(row=>row.some(([x,z],i)=>i&&distance(u,d,...row[i-1],x,z)<.23)))return false
  if(u>-.9&&u<1.14&&d<62.7)return lo*clamp((62.7-d)/4)
  if(d<61.85&&u>=-.9&&u<1.55||d<57.9&&u>=-2.54&&u<1.6)return false
  return
 }
 if(d>61.85)return
 if((u>8.86||u< -10.58)&&d<22.5)return
 if(h<.31&&d>=18.96&&d<29){
  const line=7.24+.203*(d-19)
  if(u>line||d<22.88&&u< -line-1.83)return
 }
 if(d>25.96&&(u< -10.55||u>8.69))return
 if(d>11.14&&d<17.61&&u>6.04&&u<7.68&&at(stairs(d)))return stairs(d)
 if(abs(u)<.276&&d>6.61&&d<13.59&&at(hi-1.62*clamp((13.4-d)/6.72)))return hi-1.62*clamp((13.4-d)/6.72)
 if(at(hi)){
  if(d>32.34&&d<33.6&&u>7.16&&u<8.24)return false
  if(d>34&&d<34.69&&u< -6.08&&u> -7.15)return false
  if(d>=10.2&&d<11.5&&u>4.9&&u<7.68)return hi
  if(d>3.35&&d<14.96&&abs(u)<5.49){
   if(d<6.6&&abs(u)<4.98||d<13.45&&abs(u)<.36)return false
   if(d<13.47&&d>6.6&&abs(u)<4.89)return false
   return hi
  }
  if(d>=14.95&&d<15.75&&abs(u)<1.08)return hi
  if(d>=15.6&&d<=24.38&&u> -5.36&&u<5.34){
   if(abs(u)>3.71&&[17.39,19.7,22.01].some(c=>abs(d-c)<.79))return false
   if(arc(u,d-19.67,1.7)||arc(u-3,d-22.85,.99)||d<16.41&&abs(u)>1.5)return false
   return hi
  }
  if(d>24&&d<27.72&&abs(X)<1.13)return hi
  if(r<5.86)return r>3.76?hi:false
  if(d>=32&&walkLine(u,d,gallery,.82))return hi
 }
 if(r>6.46&&r<8.5){
  let q=-a
  if(q<-.15)q+=TAU
  if(q>.14&&q<4.87){
   const y=rise((q-.24)/4.54)
   if(at(y))return y
  }
 }
 if(at(lo)){
  if(d<26&&d>21.71&&u< -7.24){
   const [l,s]=portal(u,d)
   if(l<1.15&&l> -2.42&&abs(s)<.376)return lo*clamp((l+2.42)/2)
   if(l< -1.56||u< -10.54)return
  }
  if(d>15.94&&d<24.47&&u> -8.27&&u<6.54){
   if(u>5.73&&d<17.54||u< -5.88&&d<16.8)return false
   if(d>22.28&&u> -2.71&&u<2.81||d>23.57&&u> -6.98)return false
   if(d>23.6&&u< -6.97&&u> -7.86||d>23.94&&u< -7.76)return false
   if(exhibits.some(([x,z,r])=>arc(u-x,d-z,r+.16))||rolling.some(([x,z,r,,p])=>arc(u-x,d-z,r+(p<1?.24:.16)))||tables.some(([x,z])=>arc(u-x,d-z,.86)))return false
   if(arc(u+6.62,d-18.71,.92)||arc(u-4.87,d-19.71,.97))return false
   return lo
  }
  if(d>=17.54&&d<18.66&&u>=6.54&&u<7.68)return lo
  if(r<5.74||r<6.86&&r>=5.74&&(abs(a-.4)<.117||abs(a+.265)<.12))return lo
  if(d>=38&&walkLine(u,d,forest,.873))return lo
  if(d>=50.72){
   const a=atan2(u-1.28,d-53.85)
   if(arc(u-1.28,d-53.85,(a>.018?maskR(a):3.12)-.196))return lo
  }
  if(d>55.76&&d<56.4&&u>-.84&&u<1.14)return lo
  if(d>48&&(u< -7.97||u>6.08)||d>52&&(u< -2||u>4.58))return
 }
 if(d>58&&h<2)return
 if(d<19&&u< -8.93||d<19&&u>8.88||d>39&&abs(X)>wallD(d)+.67&&h<1)return
 return false
}

// 頂点の第3パラメータで床、木、葉、編目、映写、光源を同じ描画単位にまとめる。
const source=`
varying vec3 paint,place,ink;
uniform float captureFloor;
uniform sampler2D signs;
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float cell(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 vec3 P=place;if(P.y<captureFloor)discard;
 vec3 view=normalize(cameraPosition-P),n=normalize(cross(dFdx(P),dFdy(P)));
 vec2 q=ink.xy,d=P.xz-vec2(-124.228,-194.357);
 vec2 l=vec2(dot(d,vec2(-.88621,.46329)),dot(d,vec2(-.46329,-.88621)));
 float k=floor(ink.z+.5),on=max(after,night),y=P.y;
 float gloss=pow(max(0.,dot(reflect(-view,n),normalize(vec3(.4,1.,.5)))),24.);
 vec3 c=paint*paint;
 float light=.69+.27*n.y+.09*n.x-.07*n.z;
 if(k==1.||k==2.||k==3.||k==24.){
  vec2 p=k==2.?l*vec2(6.,.42):k==24.?vec2(q.y*6.3,q.x*.131):q;
  float groove=abs(fract(p.x)-.5);
  float grid=smoothstep(.457,.494,groove);
  float s=p.x*15.+sin(p.y*2.+p.x)*.34;
  float grain=cell(vec2(s,p.y*2.5))-.5;
  c*=.98+.14*grain+.13*(hash(vec2(floor(p.x),1.))-.5)-(k==1.||k==24.?.58:.27)*grid;
  c+=gloss*.09;
 }
 if(k==4.){c=c*1.58+vec3(.06,.03,.01);light=1.;}
 if(k==5.){c*=.47+.48*max(0.,n.y)+.12*n.x;c+=atmosphere(reflect(-view,n))*.18+gloss*.53;}
 // 大光電機の同一画角で確認した二つの投光。薄暮と夜の表示を利用し、演出周期は作らない。
 float warm=smoothstep(.18,.92,night),forestLight=smoothstep(.08,.84,on);
 vec3 copper=mix(vec3(.259,.067,1.05),vec3(.996,.491,.143),warm);
 vec3 indigo=mix(vec3(.039,.116,.98),vec3(.35,.087,.028),warm);
 if(k==38.||k==39.){
  float s=clamp(q.y,0.,1.);
  float profile=pow(max(0.,sin(3.14159265*s)),.71)*(1.-.39*s);
  float curve=.083*sin(s*5.4)*sin(3.14159*s);
  if(abs(q.x-curve)>profile)discard;
  q.x=(q.x-curve)/max(.031,profile);
  k=k==38.?7.:17.;
 }
 if(k==7.||k==6.||k==29.){
  float margin=abs(q.x);
  float curl=cell(l*13.+vec2(y*9.,y*14.));
  if(k==7.&&margin>.79&&margin>.98+.041*cos(48.*q.y)+.084*(curl-.54))discard;
  if(k==29.){
   // 横方向の小葉は一本の曲がった葉軸から出る。中央の軸は切り抜かない。
   float slot=fract((q.y-.074*margin+.032*margin*margin)*21.);
   if(margin>.047&&slot<.24+.39*margin)discard;
   c*=.68+.46*slot;
  }
  if(k==7.&&l.x>-.27&&l.x<1.04&&l.y>47.98&&l.y<49.42&&y<1.41){
   float flecks=cell(l*47.+vec2(y*38.,y*67.));
   float pale=smoothstep(.48,.843,flecks+.327*(1.-margin)-.246*margin);
   c=mix(c,vec3(.371,.486,.211),.746*pale);
  }
  float vein=q.y-.144*margin+.047*margin*margin;
  float mid=1.-smoothstep(.012,.047,margin);
  float edge=smoothstep(.82,.99,margin);
  float veins=pow(.5+.5*cos(vein*178.),8.);
  c*=vec3(1.04,.94,1.09)*(.64+.38*q.y+.13*veins+.12*abs(n.z)+.19*mid-.17*margin);
  c+=vec3(.069,.086,.025)*mid+vec3(.008,.021,.009)*edge;
  float veins2=pow(max(0.,cos(94.*vein+.83*curl)),7.);
  c*=vec3(1.01,.947,1.09)*(.761+.36*curl+.14*veins2);
  c+=gloss*vec3(.084,.095,.052);
 }
 if(k==7.||k==8.||k==29.||k==31.||k==33.||k==34.){
  float fleck=cell(l*vec2(2.26,2.87)+vec2(y*1.7,-y*.78));
  float dapple=.48*cell(l*6.8+y*3.2)+.52*fleck;
  if(k==31.){
   float ridge=fract(y*19.6+.44*cell(l*13.+y*4.1)+.093*cell(l*47.+y*11.));
   float lip=smoothstep(.12,.54,ridge)*(1.-smoothstep(.66,.94,ridge));
   float fiber=cell(l*136.+y*3.6);
   c*=vec3(.782,.918,1.08)*(.57+.349*lip+.49*fiber+.19*cell(l*252.-y*14.));
  }
  if(k==33.){
   float pits=cell(l*16.+y*19.)+.49*cell(l*53.-y*63.);
   float seam=1.-smoothstep(.027,.119,abs(.59-pits));
   c=mix(c,vec3(.057,.105,.041),smoothstep(.5,.85,fleck)*.56);
   float crag=cell(vec2(3.91*l.x+y*1.17,4.08*y+3.15*l.y));
   float film=exp(-1.24*abs(l.x+2.37)-.65*abs(l.y-43.63));
   c*=.69+.43*pits-.16*seam+.41*crag-.22*film;
   c+=vec3(.064,.071,.058)*smoothstep(.57,.91,crag);
   c+=vec3(.12,.16,.18)*gloss;
  }
  if(k==34.){
   // 銅・真鍮の線状の稜と暗い谷。作品集78–79頁と正面接写。
   float ridge=sin(137.*l.x+44.*l.y+5.67*sin(y*19.+l.y*15.)+1.9*cell(l*37.+y*15.));
   float seam=cell(vec2(85.*l.x+14.*sin(y*3.9),y*44.+l.y*21.));
   float polished=smoothstep(.41,.93,ridge)*(.13+.87*seam);
   float sheen=smoothstep(.32,.89,abs(n.y*.82+.36*n.z+.11*n.x));
   float oxide=.5+.5*sin(31.*l.x+sin(12.*y)+l.y*3.);
   c=mix(c,vec3(.193,.207,.214),.254*oxide)*(.376+.77*seam);
   c+=vec3(.19,.206,.219)*sheen*(.31+.8*seam);
   c+=vec3(.36,.265,.201)*polished*(.23+.782*abs(n.y))+vec3(.23,.28,.34)*gloss;
  }
  float sky=smoothstep(.2,5.8,y);
  float sideLight=1.-.29*smoothstep(3.6,6.2,abs(l.x+.86));
  float leaf=k==7.||k==29.?1.:0.;
  vec3 material=mix(c,vec3(dot(c,vec3(.24,.61,.15))),leaf*.211);
  float openSky=smoothstep(.3,4.,y)*(.52+.48*smoothstep(.23,.68,fleck));
  float cavity=smoothstep(.08,1.64,y)*.37+.63;
  vec3 day=material*vec3(1.13,1.09,1.128)*(.69+.77*dapple+1.27*sky)*sideLight*cavity;
  day+=vec3(.05,.063,.072)*(.31+openSky)+gloss*.083;
  day+=vec3(.149,.158,.113)*leaf*smoothstep(.57,.86,dapple)*(.51+.56*sky);
  // 施工写真の滝直下、左の低い白スポットと枝、右の群青、幹の斜光。
  vec2 off=l-vec2(-2.38,43.84);
  float sprayGlow=exp(-.51*dot(off,off)-.68*abs(y-2.65));
  float left=exp(-.69*distance(l,vec2(-3.63,46.52))-.142*abs(y-2.47));
  float farBank=exp(-.63*distance(l,vec2(-3.38,44.18))-.42*abs(y-3.8));
  float side=exp(-.94*distance(l,vec2(.11,47.85))-.314*abs(y-3.27));
  float trunk=exp(-1.27*distance(l,vec2(.25,43.65))-.2*abs(y-2.83));
  float backlight=smoothstep(.23,.78,dapple)*(.53+.63*abs(n.y));
  float spots=exp(-1.4*distance(l,vec2(-3.37,46.96))-1.22*abs(y-2.72))
     +exp(-1.71*distance(l,vec2(-3.3,44.56))-.93*abs(y-1.34))+.46*exp(-1.48*distance(l,vec2(1.71,42.23)));
  vec3 pink=mix(vec3(.9,.225,1.26),vec3(1.36,.693,.178),warm);
  vec3 lights=copper*(1.31*sprayGlow+.98*trunk+1.22*farBank)+pink*(1.42*left+.62*farBank);
  lights+=indigo*(.12+1.23*side+.55*smoothstep(-1.,3.82,l.x));
  vec3 dark=material*vec3(.166,.14,.213)+(.042+material*1.34)*lights*(.432+1.88*backlight);
  dark+=vec3(1.,.953,.647)*(.093+material*2.26)*spots*(.67+2.43*backlight);
  if(k==34.){
   dark+=copper*(gloss*.181+.12*abs(n.y))+.018;
   day+=c*(.37+.915*max(n.y,0.))+.091*max(0.,n.y);
  }
  if(k==33.)dark*=.696;
  float edgeFlood=exp(-2.36*distance(l,vec2(5.18,43.47))-.56*abs(y-1.36));
  day+=material*edgeFlood*1.28;
  dark+=material*edgeFlood*.57;
  c=mix(day,dark,forestLight);
  light=.78+.2*abs(n.y)+.11*n.x;
 }
 // 手編みの房は撚りのある細い筋、白い彫刻は天井スポット側に光沢を出す。
 if(k==40.||k==41.||k==42.){
  float t=cell(l*83.+y*6.2);
  if(k==40.)c*=.38+.88*t+.24*cell(l*97.+y*158.);
  if(k==41.){
   c*=vec3(.843,.855,.885);
   c+=.129*gloss+.034*smoothstep(-.38,.62,n.y);
  }
  if(k==42.)c*=.77+.36*t;
  vec3 key=mix(vec3(.96,.94,.91),mix(indigo,copper,clamp(.5+.62*n.y,0.,1.)),.44*forestLight);
  c*=key*(.68+.72*smoothstep(.34,2.42,y));
  light=.84+.27*n.y-.1*n.x;
 }
 if(k==43.){
  float fiber=cell(l*151.+y*73.);
  vec3 tint=mix(vec3(.963,.901,.897),mix(vec3(.683,.487,1.16),vec3(1.2,.559,.412),warm),forestLight*.67);
  c*=tint*(.61+.47*fiber);
  if(l.x< -2.8){
   float screenShadow=cell(l*4.52+y*3.4);
   c*=vec3(.873,.926,1.03)*(.47+.85*screenShadow);
   c+=vec3(.14,.053,.016)*(.27+screenShadow);
  }
  light=.872;
 }
 if(k==9.){
  // 水平面と滝の鉛直面を分け、滝壺の波紋は下の落水点から広がる。
  if(y<.081){
   float r=length((l-vec2(-2.41,44.09))*vec2(.77,1.31));
   float a=cell(l*21.+time*.48);
   float waves=.5+.5*cos(r*83.+a*4.-time*8.);
   float foam=smoothstep(.51,.88,a+.38*(1.-smoothstep(.09,.8,r)));
   c=vec3(.027,.083,.071)+vec3(.25,.32,.296)*foam+.071*waves+.18*gloss;
   c*=mix(vec3(1.),.1+copper*.72,forestLight);
  }else{
   float dx=l.x+.012*sin(y*12.+time*4.+l.x*16.)+.014*cell(vec2(l.x*18.,y*5.+time*3.));
   float stream=cell(vec2(dx*42.,y*1.83+time*3.7));
   float fine=cell(vec2(dx*174.,y*9.+time*12.));
   float breakup=cell(vec2(dx*18.,y*13.+time*17.));
   float rim=1.-smoothstep(.68,.99,abs(q.x));
   float bubbles=1.-smoothstep(.02,.39,min(abs(y-.11),abs(y-2.46)));
   float layer=stream*.61+fine*.51+.14*breakup+.22*bubbles+.12*rim;
   float crown=1.-smoothstep(.03,.34,abs(y-2.46));
   if(layer<.726+.22*(1.-rim)+.073*sin(l.x*23.)-.085*crown)discard;
   float sparkle=pow(fine,4.)+.36*bubbles;
   c=(vec3(.081,.117,.118)+vec3(.385,.435,.415)*sparkle+.299*pow(stream,3.))*(.49+breakup);
   vec3 shine=mix(vec3(.42,.436,.475),copper,.47+.37*crown);
   shine+=vec3(.09,.04,.014)*(1.-rim);
   float lit=.155+.31*crown+.179*bubbles+.17*sparkle+.223*smoothstep(2.26,3.11,y);
   c=mix(c,shine*lit*(.52+sparkle)*layer+vec3(.014,.013,.017),forestLight);
   light=1.;
  }
 }
 if(k==30.){
  vec2 uv=q*2.-1.;
  float wave=cell(vec2(uv.x*22.,uv.y*27.+time*9.));
  float foam=cell(vec2(uv.x*149.,uv.y*96.+time*41.));
  float falloff=length(uv);
  if(foam+.42*wave<.72+.53*falloff)discard;
  c=mix(vec3(.69,.78,.82),mix(copper,vec3(.53,.51,.43),.29),forestLight)*(.28+.58*foam);
  light=1.;
 }
 if(k==10.||k==32.){
  // 六つ目編み。編み目が1画素より小さくなると穴を平均した色へ寄せる。
  vec2 uv=q*(k==32.?vec2(1.,1.18):vec2(1.32,1.11));
  vec2 grid=fract(vec2(uv.x+.5*floor(uv.y),uv.y))-.5;
  float r=max(abs(grid.x),dot(abs(grid),vec2(.5,.79)));
  float lod=smoothstep(.19,.77,max(fwidth(uv.x),fwidth(uv.y)));
  float hole=mix(1.-smoothstep(.185,.26,r),.19,lod);
  float weft=.59+.27*cos(6.283*(uv.x+.5*uv.y))+.14*cos(6.283*(uv.x-.5*uv.y));
  float thread=mix(weft,.58,lod);
  float sheen=.72+.28*abs(n.y)+.21*n.x;
  float rim=smoothstep(0.,.14,min(fract(q.y*.032),1.-fract(q.y*.032)));
  float fiber=cell(vec2(uv.x*11.,uv.y*3.31));
  float braid=.5+.5*cos(6.283185*(uv.y+.12*cos(uv.x*12.56)));
  vec3 outer=vec3(.769,.636,.423)*(.713+.195*thread+.119*fiber+.183*braid)*(.79+.306*sheen);
  if(k==10.){
   if(hole>.78)discard;
   c=vec3(.94,.811,.621)*(.924+.53*thread)+vec3(.91,.831,.663)*hole;
  }else{
   float d=min(distance(l,vec2(-6.62,18.71)),distance(l,vec2(4.87,19.71)));
   float glint=smoothstep(.49,.82,cell(l*2.+y*.51));
   vec3 inner=vec3(.028,.016,.008)+vec3(.47,.332,.147)*glint*glint;
   float lip=smoothstep(.036,.13,fract((y-.098)/.301));
   float edge=smoothstep(.904,.997,fract((y-.098)/.301));
   c=mix(outer,inner,hole)*(.86+.14*rim+.041*cos(y*57.))*(.83+.2*lip-.29*edge);
   c+=vec3(.068,.053,.037)*smoothstep(1.26,2.52,d)+gloss*.074;
  }
  light=1.;
 }
 if(k==11.){
  vec2 p=abs(fract(q)-.5);float r=p.x+p.y;
  float thread=step(.46,r)*step(r,.53)+step(length(p),.137)+step(abs(p.x-p.y),.023)*step(.26,r);
  c=mix(c,vec3(.94,.61,.282),thread*.79);c*=.9+.1*cos(q.y*123.);
 }
 if(k==12.||k==13.){
  float depth=k==12.?clamp(y/3.78,0.,1.):0.;
  vec2 p=k==12.?vec2(q.x*66.,y*2.):l*1.22;
  float v=cell(p*.71)+.43*cell(p*2.6)+.21*cell(p*6.3);
  float side=k==12.?.48+.43*cos(q.x*44.+sin(q.x*25.)):1.;
  float reef=1.-smoothstep(.02,.1,depth-.24-v*.48*side);
  c=mix(vec3(.018,.12,.27),vec3(.044,.68,1.08),depth*depth);
  float shell=.57*cell(18.*p)+.43*cell(11.1*p);
  vec3 tint=mix(vec3(.56,.217,.42),vec3(.61,.488,.261),smoothstep(.45,.72,cell(p*2.9)));
  vec3 coral=mix(vec3(.027,.057,.074),tint,smoothstep(.43,1.06,shell*v));
  c=mix(c,coral,reef*.93);
  c+=.072*pow(1.-abs(cell(2.*p+vec2(.08*time,0.))-.5),14.);light=1.;
 }
 if(k==12.||k==13.){
  // 明るい木道から暗室へ踏み込む際の明順応の差。開口内に仕切りは立てない。
  vec2 entryEye=cameraPosition.xz-vec2(-124.228,-194.357);
  float walkIn=dot(entryEye,vec2(-.46329,-.88621));
  float adapt=smoothstep(37.17,39.73,walkIn);
  c*=mix(1.,.119,adapt);
 }
 if(k==14.){
  vec2 p=l-vec2(-.9,33.2);
  float r=length(p),v=cell(p*1.7)+.37*cell(p*5.)+.14*cell(p*18.);
  float street=smoothstep(.94,1.,cos(44.*r+v*13.));
  float ks=atan(p.x,p.y);
  float halo=smoothstep(.79,.98,cos(ks*132.))*smoothstep(.74,.92,cos(r*9.));
  float town=(.13+street*.63+hash(floor(p*65.))*.81)*smoothstep(.45,1.11,v)*(1.-smoothstep(1.8,3.45,r));
  c=vec3(.004,.018,.077)+vec3(.009,.91,1.23)*(town+.54*halo);
  light=1.;
 }
 if(k==15.){
  float sky=smoothstep(.31,.4+.07*sin(q.x*7.),q.y);
  c=mix(vec3(.96,.48,.16),vec3(.047,.224,.38),smoothstep(.28,.89,q.y));
  c+=vec3(1.,.85,.39)*exp(-54.*distance(q,vec2(.59,.39)));
  c*=mix(.31+cell(q*vec2(14.,184.))*.72,1.,sky);light=1.;
 }
 if(k==23.){
  // 施工1-06 の上半周の山稜と青空。
  vec2 uv=(l-vec2(-.9,33.2))*.45;
  float w=cell(uv)+.32*cell(uv*2.73)+.21*cell(uv*7.);
  float high=smoothstep(5.6+w*.53,5.7+w*.53,y);
  float cloud=cell(uv*2.+y)+.26*cell(uv*11.+y*4.);
  vec3 skyLight=mix(vec3(.047,.22,.45),vec3(.67,.75,.83),smoothstep(.43,.94,cloud));
  c=mix(vec3(.016,.063,.038)*(.45+w*1.32),skyLight,high);
  c*=smoothstep(4.89,5.17,y)*(1.-smoothstep(7.09,7.24,y));light=1.;
 }
 // 入替展示の一角。44は木床、45は細い縦溝の木壁、46は黒い木目板、47は布や小物、48は濃淡のある布。
 if(k==44.){
  vec2 b=vec2(l.x*.82,l.y*6.7);
  float fine=smoothstep(.12,.8,max(fwidth(b.x),fwidth(b.y)));
  float row=floor(b.y);b.x+=hash(vec2(row,3.));
  float tone=hash(vec2(floor(b.x),row)),grain=cell(vec2(l.x*5.+tone*31.,l.y*74.));
  float seam=max(smoothstep(.474,.497,abs(fract(b.y)-.5)),smoothstep(.491,.499,abs(fract(b.x)-.5)));
  c*=.98+.12*(tone-.5)+(.15*(grain-.5)-.29*seam)*(1.-fine);
  float ao=9.;
  ${rolling.map(([x,z,r])=>`ao=min(ao,distance(l,vec2(${x.toFixed(2)},${z.toFixed(2)}))-${r.toFixed(2)});`).join('')}
  c*=.43+.57*smoothstep(-.09,.33,ao);
  light=.95;
 }
 if(k==45.){
  float f=abs(fract(q.x)-.5),wide=smoothstep(.3,.95,fwidth(q.x));
  c*=mix(1.05-.61*smoothstep(.26,.5,f),.86,wide);
  c*=.94+.09*cell(vec2(floor(q.x)*.37,y*2.1))+.05*smoothstep(1.,3.6,y);
  light=max(light,.84);
 }
 if(k==46.){
  float grain=cell(vec2((l.x+l.y)*3.,(y*1.7+l.y-l.x)*57.));
  c*=.89+.22*grain;c+=vec3(.012,.012,.014)*max(n.y,0.)+gloss*.018;
  light=max(light,.8);
 }
 if(k==47.||k==48.){
  if(k==48.){
   // 柄は濃淡の散らしだけで、個々の図案は写していない。
   float spots=.62*cell(q*vec2(19.,17.))+.38*cell(q*vec2(47.,43.));
   c=mix(c,vec3(.61,.585,.53),.6*smoothstep(.49,.63,spots));
  }
  c*=.92+.15*cell(q*vec2(71.,83.));
  light=max(light,.82);
 }
 if(k==16.){
  vec4 t=texture2D(signs,vec2(q.x,q.y*.44444444));if(t.a<.18)discard;
  c=t.rgb*t.rgb;light=1.;
 }
 if(k==37.){
  vec2 tile=fract(q);
  float f=mod(floor(q.x)+floor(q.y),2.)<1.?tile.x:tile.y;
  float band=1.-smoothstep(.38,.498,abs(f-.5));
  c=vec3(.073,.057,.048)*(.56+.63*band+.18*cos(f*18.84));
 }
 if(k==36.){
  float stone=cell(l*99.)+.33*cell(l*166.);
  c*=vec3(.91,.938,.862)*(.47+stone);
  c*=mix(1.,.22,on);
 }
 if(k==17.){
  light=max(.78,light);
  c=c*mix(1.24+.62*max(dot(n,sun),0.),.3+.22*max(n.y,0.),on)+vec3(.018,.035,.012)*(1.-.63*on);
  if(l.x< -11.4){
   float cone=exp(-2.1*abs(mod(l.y-31.06+3.45,6.9)-3.45)-1.5*abs(y-.56));
   c*=.57+.406*smoothstep(.44,1.51,y);
   c=mix(c,vec3(dot(c,vec3(.269,.628,.103))),.199);
   c+=vec3(.29,.166,.068)*cone*on;
  }else{
   c+=vec3(.133,.091,.035)*on*exp(-abs(y-3.2)*.75)*smoothstep(49.,55.,l.y);
   c*=vec3(.84,1.26,.93)*(.84+.53*smoothstep(2.93,4.29,y));
  }
 }
 if(k==18.){
  float p=length(q*2.-1.);c*=.6+.76*(1.-smoothstep(.05,1.,p));
 }
 if(k==19.){
  float grain=cell(vec2(q.x*5.,y*83.))+.37*cell(q*vec2(2.,36.));
  c*=vec3(1.16,1.58,1.83)*(.628+.37*grain+.043*cos(q.x*169.));
  float gap=abs(fract((y-.003)/.107)-.5);
  c*=mix(1.02,.362+.247*exp(-.19*y),on)*(.69+.31*smoothstep(0.,.139,y));
  c*=1.-.44*smoothstep(.434,.5,gap)*step(y,.423);
 }
 if(k==28.){
  vec2 edge=min(q,1.-q);
  float rim=1.-smoothstep(.011,.031,min(edge.x,edge.y*2.5));
  c=mix(vec3(.065,.094,.137),vec3(.53,.55,.554),rim);
  c+=atmosphere(reflect(-view,n))*.087+gloss*.067;
  c*=mix(1.,.17,on);
 }
 if(k==25.){
  float v=smoothstep(.0,.34,y-4.29);
  c=mix(vec3(.13,.19,.21),vec3(.44,.519,.508),v);
  c+=vec3(.37,.242,.063)*(1.-smoothstep(.03,.23,abs(4.87-y)));
  c+=gloss*.154;
 }
 if(k==26.){
  vec2 w=q*5.;
  w.x+=step(.5,fract(.5*w.y))*.5;
  float arcs=length(vec2(fract(w.x)-.5,fract(w.y)));
  c=mix(vec3(.986,.66,.185),vec3(.316,.071,.017),.72*smoothstep(.39,.62,cos(arcs*27.)));
 }
 if(k==27.){
  vec2 w=l*12.+vec2(y*2.,y*13.);
  w.x+=step(.5,fract(.5*w.y))*.5;
  float arcs=length(vec2(fract(w.x)-.5,fract(w.y)));
  c=mix(vec3(.04,.41,.25),vec3(.019,.09,.27),smoothstep(.26,.5,arcs));
  c=mix(c,vec3(.89,.58,.123),1.-smoothstep(.18,.25,arcs));
 }
 if(k==21.)c*=mix(1.13,.46,on)*(.67+.5*cell(l*92.)+.13*cell(l*16.));
 if(k==22.){c=mix(c,vec3(1.71,1.69,1.61),on);light=.95;}
 if(k==20.){
  vec3 spec=atmosphere(reflect(-view,n));
  c=mix(c,spec,.33);c*=mix(.92,.33,on);light=1.;
 }
 // 光源に近い側の照度。壁のスポットと低い幅木からの間接光。
 vec2 axis=l-vec2(-.9,33.2);
 float dist=length(axis);
 // 投影範囲は円室の内壁側。森からの見上げやデッキからの見下ろしには外面を返す。
 if(k==12.||k==23.){
  vec2 dir=vec2(dot(view.xz,vec2(-.88621,.46329)),dot(view.xz,vec2(-.46329,-.88621)));
  if(dot(axis,dir)>0.){
   float bands=smoothstep(.417,.47,abs(fract(atan(axis.x,axis.y)*34.)-.5));
   c=mix(vec3(.061,.069,.055),vec3(.46,.361,.263),smoothstep(3.79,4.47,y));
   c*=(.95-.4*bands+.12*cell(l*vec2(79.,.2)+y*.7))*(1.-.81*on);
   light=.73;
  }
 }
 if(k==0.||k==1.||k==2.||k==3.||k==5.||k==18.){
  if(dist>6.09&&dist<8.95&&l.y<41.95){
   float ar=mod(-atan(axis.x,axis.y)+6.28319,6.28319);
   float pos=(ar-.24)/4.54;
   if(pos>=-.025&&pos<1.){
    float ground=.098+2.*sat((pos-.027)/.654)+2.192*sat((pos-.681)/.296);
    float dy=y-ground;
    float nearest=(fract((106.*pos-2.)*.2+.5)-.5)*1.85;
    float spot=exp(-nearest*nearest*6.8);
    if(dy>=-.076&&dy<2.79){
     c*=vec3(1.,.97,.924)*(.69+.33*spot);
     c+=vec3(.24,.235,.226)*spot*exp(-3.6*pow(abs(dy-2.17),2.))+.023*exp(-dy*2.6);
    }
   }
  }
  if(l.x>=5.819&&l.x<=8.04&&l.y>11.5&&l.y<17.52){
   float spot=exp(-.92*abs(l.x-6.89)-.51*abs(l.y-17.39)-.55*abs(y-4.));
   c*=vec3(.87,.866,.84)*(.85+spot*.94);
  }
  if(l.y>15.45&&l.y<24.53&&y<4.11&&abs(l.x)<8.66){
   float stripe=exp(-1.2*abs(l.y-19.2));
   float ao=min(distance(l,vec2(-6.62,18.71)),distance(l,vec2(4.87,19.71)));
   c*=vec3(1.07,1.046,1.014)*(.96+.163*stripe);
   light=max(light,.79);
   if(k==3.&&y<1.26&&l.y>16.25&&l.y<21.91&&ao>.86){
    // 淡い木口と柾目。丸卓の天板は笠木と違い、年輪の同心円を描かない。
    float wood=.52*cell(l*vec2(91.,2.3))+.48*cell(l*vec2(51.,4.4));
    c=vec3(.817,.673,.483)*(.777+.295*wood);
    c*=.77+.24*smoothstep(.12,.92,y);
    light=.81+.18*max(n.y,0.);
   }
   if(k==0.&&y>.501&&y<.585&&l.y>16.25&&l.y<21.91&&ao>.86){
    c=vec3(.324,.307,.279)*(.87+.24*cell(l*188.));
   }
   if(y>3.93)c=mix(c,vec3(.878,.824,.731),.6);
   if(l.y>23.68&&l.y<24.49&&abs(l.x)<.88&&y>1.08&&y<2.46)c+=vec3(.27,.262,.25);

   c+=vec3(.027,.024,.022)*smoothstep(.21,.6,y)*(.69+.48*stripe);
   if(l.y>22.3&&l.y<24.35&&abs(l.x)<2.54)c+=vec3(.075,.056,.035)*exp(-6.*abs(fract((y-1.12)/.48)-.79));
   if(l.y<16.56&&y>2.55)c+=vec3(.8,.437,.166)*exp(-2.6*abs(l.y-16.18)-3.32*abs(y-3.51));
   if(y>3.99)c+=vec3(.29,.179,.089)*(.25+.75*stripe);
   if(y<.13){
    float repeatX=abs(fract((l.x+.51)/2.+.5)-.5)*2.;
    float r=length(vec2(repeatX,min(abs(l.y-17.25),abs(l.y-21.))));
    c=mix(c,vec3(.876,.816,.718)*(.943+.081*cell(l*34.)),.84);
    float legs=length(vec2(abs(repeatX-.19),abs(min(abs(l.y-17.25),abs(l.y-21.))-.19)));
    c*=.74+.26*smoothstep(.018,.216,legs);
    c*=.855+.145*smoothstep(.027,.356,abs(r-.637));
    c*=.721+.279*smoothstep(.22,1.14,r);
    c*=.34+.66*smoothstep(.45,1.13,ao);
   }
  }
  if(l.y>39.1&&l.y<60.4&&y>4.13&&y<8.23){
   float spots=pow(.5+.5*cos(l.y*2.56),3.);
   c*=mix(vec3(.99,1.,1.04),vec3(1.02,.787,.56),on)*(.87+.16*spots);
   if(k==18.)c*=vec3(.62,.8,1.58);
   if(k==1.&&abs(y-4.29)<.02){
    c*=vec3(.9,.898,.859)*mix(.91,.5,on);
    c+=vec3(.39,.29,.168)*spots*(.42+.58*on);
   }
  }
 }
 if(k==24.||((k==3.||k==5.)&&l.y>38.37&&l.y<51.5&&y<1.36)){
  float leaves=.47*cell(l*3.21)+.32*cell(l*10.11)+.21*cell(l*27.);
  float flecks=smoothstep(.37,.74,leaves);
  float lit=exp(-.71*distance(l,vec2(-1.03,50.5)))+exp(-.63*distance(l,vec2(-1.86,46.82)))+exp(-.59*distance(l,vec2(2.55,45.84)));
  if(k==24.){
   float edge=1.-smoothstep(.08,.99,min(q.x,13.56-q.x));
   c*=vec3(.916,1.17,1.566)*(.973-.296*edge+.109*flecks);
   float knots=cell(vec2(q.x*.28,66.*q.y+sin(q.x*.81)));
   c*=.903+.193*knots;
  }
  // 板張りは青成分の反射が弱い。施工例の青い照り返しと白い光だまりを分ける。
  float pool=exp(-dot((l-vec2(-1.75,47.02))*vec2(1.92,1.4),(l-vec2(-1.75,47.02))*vec2(1.92,1.4)));
  float leafPatch=smoothstep(.45,.61,.77*cell(l*4.2)+.23*cell(l*15.1));
  vec3 board=mix(vec3(.047,.234,.989),vec3(.94,.19,.053),warm);
  vec3 dark=c*(.089+mix(vec3(.154,.331,1.2),vec3(.98,.49,.214),warm)*lit*(.51+.384*flecks));
  dark+=board*(.059+.196*lit)*(.72+.25*flecks)*(k==24.?1.:.36);
  dark+=vec3(.887,.717,.481)*pool*(.156+1.06*leafPatch);
  if(k!=24.)dark+=(.036+c)*vec3(.89,.814,.632)*(.64*leafPatch+.072)*lit;
  c=mix(c,dark,forestLight);
 }
 // 岩棚の下は薄い飛沫、天窓側は高い場所ほど散乱を強くする。
 if(l.y>39.5&&l.y<51.23&&abs(l.x+.6)<6.18&&y<8.8&&k!=16.){
  float len=length(P-cameraPosition);
  float fog=.254*exp(-.67*distance(l,vec2(-2.51,43.79))-1.06*abs(y-1.48));
  float vapor=cell(vec2(l.x*2.31+time*.076,y*2.42-time*.12)+l.y*.71);
  fog+=(.17+.39*vapor)*exp(-1.146*distance(l,vec2(-2.47,43.88))-2.74*abs(y-.82));
  fog+=.21*smoothstep(1.26,7.,y)*(1.-forestLight);
  fog*=smoothstep(.55,5.21,len);
  c=mix(c,mix(vec3(.75,.807,.836),mix(copper,vec3(.416,.46,.546),.47)*.5,forestLight),fog);
 }
 if(k==8.){
  float rough=cell(l*8.+y*11.)+.66*cell(l*22.-y*19.);
  c*=.43+.68*rough;
  c+=vec3(.024,.031,.019)*smoothstep(.39,.69,cell(l*1.8+y));
 }
 gl_FragColor=vec4(haze(max(vec3(0.),c*light),P),k==20.?.27+.41*pow(1.-abs(dot(view,n)),3.):1.);
}`
function atlas(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1152
 const g=pen(canvas.getContext('2d'))
 g.textAlign='center';g.textBaseline='middle'
 g.shadowColor='white';g.shadowBlur=23;g.font='bold 190px Arial'
 g.fillStyle='white';for(let i=0;i<3;i++)g.fillText('Indonesia',512,118,924)
 g.shadowBlur=0;g.fillStyle='#b7a99a';g.fillText('Indonesia',512,118,924)
 g.font='bold 35px Arial';g.fillStyle='white'
 g.fillText('DWISULA MATARAM',256,288);g.fillText('KLEWANG',768,288)
 g.font='bold 17px sans-serif';g.fillText('クレワン',768,321)
 g.font='bold 27px Arial';g.fillStyle='#332821';g.fillText('BORNEAN ORANGUTAN',260,400);g.fillText('GRANOLA',763,400)
 g.font='bold 16px sans-serif';g.fillText('ボルネオオランウータン',260,427)
 // 肖像の坂の入口の題。会期中の写真（右壁、最初の肖像の手前、右ぞろえの3行）。
 g.textAlign='right';g.fillStyle='#efe6e1'
 g.font='bold 18px sans-serif';g.fillText('ヌサンタラの素顔',185,457,146)
 g.font='bold 21px Arial';g.fillText('NUSANTARA',185,479,122);g.font='bold 15px Arial';g.fillText('FACES OF',58,481,57)
 g.font='bold 14px Arial';g.fillText('BY DAVY LINGGAR',185,499,124)
 g.textAlign='center'
 // 刀の陳列箱の札。来場者の写真4枚（2025年）。並ぶ順は写真の順からの推定。
 for(const [i,l] of [['RENCONG','','ACEH','レンチョン'],['MANDAU','','KALIMANTAN','カリマンタン'],['TOLÖGU','(BALATO)','NORTH SUMATRA','トロエグ'],['BETHOK','(KERIS BETOK)','JAVA','クリス・ベトック']].entries()){
  const x=256+512*(i%2),y=768+172*(i>>1),s=l[1]?0:12;g.fillStyle='white'
  g.font='bold 52px Arial';g.fillText(l[0],x,y+36+s);g.font='bold 27px Arial';if(l[1])g.fillText(l[1],x,y+76)
  g.font='bold 25px Arial';g.fillText(l[2],x,y+(l[1]?106:84)+s*.5);g.font='bold 30px sans-serif';g.fillText(l[3],x,y+(l[1]?140:124)+s*.5)
 }
 // 飲食5428の大型表示。左右の小さなロゴと注記は形と行位置のみ。
 g.fillStyle='#ebf2fa';g.fillRect(0,512,490,256)
 for(const [x,y,w,c] of [[235,636,46,'#2797cb'],[199,605,29,'#965a34'],[254,581,38,'#864932'],[229,602,22,'#f8e397']]){
  for(let i=0;i<7;i++){
   g.fillStyle=c;const a=i*TAU/7
   g.beginPath();g.ellipse(x+w*.63*cos(a),y+w*.63*sin(a),w*.49,w*.18,a,0,TAU);g.fill()
  }
 }
 g.font='16px monospace';g.fillStyle='#29354b'
 g.fillText('THRIVING',104,641);g.fillText('IN HARMONY',363,641)
 g.font='10px Arial';g.fillText('NATURE. CULTURE. FUTURE.',370,697)
 for(const x of [29,405,446]){g.fillStyle='#bc795a';g.fillRect(x,544,13,6)}
 /* 読めない行。文字に見せかけないため描かない（未確認） */
 // 8月の卓上案内。説明の細字は行と濃淡で残し、読み取れた部分を組む。既存の文字画像の右下を共用。
 const inkText=(s,x,y,sz,w,c,bold=true)=>{
  g.font=(bold?'bold ':'')+sz+'px Arial, sans-serif';g.fillStyle=c;g.fillText(s,x,y,w)
 }
 const dot=(x,y,a,b,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,h,0,TAU);g.fill()}
 const russet='#914134',faded='#c3a087'
 for(const [j,dish] of ['Bakso Kuah','Sate Ayam','Nasi Rendang','ブラックコーヒー'].entries()){
  const x=513+j*128
  g.fillStyle='#f2dfcb';g.fillRect(x,521,126,183)
  g.fillStyle='#ead3b9';g.fillRect(x+(j===3?1:67),522,56,181)
  dot(x+81,536,3,3,0,'#b74a46')
  /* 読めない行。文字に見せかけないため描かない（未確認） */
  if(j===3){
   inkText(dish,x+85,562,7,72,'#49382d')
   inkText('Black Coffee',x+83,573,5,58,'#49382d')
   dot(x+26,577,11,16,0,'#c69b7d');dot(x+26,566,13,6,0,'#e3b287');dot(x+26,566,11,4,0,'#613e30')
   inkText('¥550',x+66,589,8,29,russet);inkText('¥650',x+101,589,8,29,russet)
   inkText('ソスロ紅茶ボトル 350ml',x+85,620,6,74,'#49382d')
   inkText('¥650',x+75,649,8,28,russet)
   g.fillStyle='#b36343';g.fillRect(x+24,619,5,13)
   dot(x+27,642,6,17,0,'#9c422d');dot(x+27,640,6,7,0,'#486685')
   continue
  }
  inkText('WAROENG',x+32,555,10,52,russet)
  inkText('INDONESIA PAVILION CAFE',x+34,562,4.4,57,russet)
  inkText('インドネシア館カフェ',x+27,568,4.6,46,russet)
  inkText(dish,x+35,587,10,60,russet)
  dot(x+98,586,18,18,0,russet)
  inkText(['¥1,650','¥1,500','¥2,600'][j],x+98,585,8,30,'#ffead7')
  /* 読めない行。文字に見せかけないため描かない（未確認） */
  for(let i=0;i<(j===0?4:3);i++)dot(x+14+i*11,650,3.9,3.9,0,russet)
  if(j===0){
   dot(x+86,634,38,42,0,'#443537');dot(x+87,634,35,38,0,'#bd9059')
   for(let t=0;t<14;t++)dot(x+87+23*sin(t*2),632+22*cos(t*1.6),4,2,t,t%2?'#eece81':'#7b953c')
   for(const [u,v] of [[88,620],[107,627],[93,641],[107,650]])dot(x+u,v,8,8,0,'#da997a')
   dot(x+68,642,11,27,-.44,'#f3d0a2')
  }else if(j===1){
   dot(x+88,628,37,23,-.47,'#ce915d')
   for(let t=0;t<3;t++){
    dot(x+86,619+9*t,35,.78,-.45,'#f8d78f')
    dot(x+102,613+9*t,19,4,-.45,t%2?'#713325':'#96422a')
   }
   dot(x+71,616,10,5,-.22,'#7d993c');dot(x+68,622,9,6,0,'#ca5441')
  }else{
   dot(x+88,640,31,42,.42,'#dfba9d')
   dot(x+82,623,14,16,.42,'#fcf4eb');dot(x+102,653,9,18,.53,'#683727')
   dot(x+108,629,8,9,0,'#98a042');dot(x+77,656,6,9,.41,'#c45c32')
  }
  for(let n=0;n<174;n++){
   const a=2.4*n,r=Math.sqrt((n+.5)/174),u=r*cos(a),v=r*sin(a)
   if(j===0){
    dot(x+87+33*u,634+34*v,.62+sin(n*.7)**2,.88,a,n%3?'#f0c593':'#977049')
   }else if(j===1){
    const w=n%3
    dot(x+99+18*u,614+w*9+3*v-8*u,1.51,.99,a,n%4===1?'#cf945c':n%3===0?'#784533':'#a85834')
   }else if(n%2)dot(x+82+13*u,623+14*v,1.22,.71,a,n%3?'#fffaf0':'#e8d7bd')
   else dot(x+102+9*u,653+15*v-4*u,1.83,1.44,a,n%4?'#89553e':'#512f25')
  }
  g.fillStyle=russet;g.fillRect(x+9,689,18,2)
 }
 const t=new T.CanvasTexture(canvas);t.flipY=false;t.anisotropy=4
 return t
}
function makeParts(scene,light,mobile){
 const parts=[],texture=atlas()
 const vertexShader=`
 attribute vec3 inkIn;
 varying vec3 paint,place,ink;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  paint=color;ink=inkIn;place=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
 }`
 const material=new T.ShaderMaterial({uniforms:{...light.uniforms,signs:{value:texture}},vertexColors:true,side:T.DoubleSide,vertexShader,fragmentShader:air+source})
 const glass=new T.ShaderMaterial({uniforms:material.uniforms,vertexColors:true,side:T.DoubleSide,vertexShader,fragmentShader:air+source,transparent:true,depthWrite:false})
 glass.forceSinglePass=true
 let pos=[],colors=[],uv=[],idx=[]
 // 木道の端で葉先と岩が肩や顔に入らないよう、手すりの外側へ緩やかに曲げる。
 const bedEdge=forest.slice(1).map(([x,,z],i)=>{
  const [u,,v]=forest[i],dx=x-u,dz=z-v
  return {u,v,dx,dz,scale:1/(dx*dx+dz*dz)}
 })
 function pathEdge([x,y,z]){
  if(y>2.49||y<-.024||z<38.1||z>52.44)return [x,y,z]
  let r2=1.26*1.26,h=0,g=0
  for(let i=0;i<bedEdge.length;i++){
   const e=bedEdge[i],a=x-e.u,b=z-e.v
   if(abs(a)>1.62||abs(b)>1.62)continue
   const t=clamp((a*e.dx+b*e.dz)*e.scale)
   const u=a-e.dx*t,v=b-e.dz*t,d=u*u+v*v
   if(d<r2){r2=d;h=u;g=v}
  }
  if(r2>=1.26*1.26)return [x,y,z]
  const r=Math.sqrt(r2),t=clamp((2.49-y)/.36),dr=(1.025+.235*(r/1.26)**4-r)*t/max(.001,r)
  return [x+h*dr,y,z+g*dr]
 }
 function face(c,points,k=0,w=1,h=1,coords){
  if(k===7||k===8||k===29||k===33||k===38)points=points.map(pathEdge)
  if((k===7||k===8||k===29||k===33||k===38)&&points.some(v=>v[1]<3.09&&v[2]>50.4&&hypot(v[0]-1.28,v[2]-53.85)<3.195))return
  const start=pos.length/3
  for(let i=0;i<points.length;i++){
   pos.push(...xyz(...points[i]));colors.push(c>>16,(c>>8)&255,c&255)
   uv.push(...(coords?coords[i]:[i===1||i===2?w:0,i>=2?h:0]),k)
   if(i>=2)idx.push(start,start+i-1,start+i)
  }
 }
 function flush(title,isGlass=false){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  geo.setAttribute('inkIn',new T.Float32BufferAttribute(uv,3))
  geo.setIndex(idx);geo.computeBoundingSphere()
  const m=new T.Mesh(geo,isGlass?glass:material)
  m.name='C16 '+title;m.userData.group=31
  parts.push(m);scene.add(m);pos=[];colors=[];uv=[];idx=[]
 }
 function dispose(renderer){
  renderer?.releaseDetails?.(parts)
  for(const m of parts){m.removeFromParent();m.geometry.dispose()}
  material.dispose();glass.dispose();texture.dispose()
 }
 return {face,flush,dispose,parts}
}
function build(scene,light,mobile,base,sign){
 const {face:F,flush,parts,dispose}=makeParts(scene,light,mobile)
 const cream=0xf1e9dc,honey=0xcb985e,amber=0xffe2ad,timber=0xbc8459,coal=0x26232b,steel=0xaeb9bd
 let seed=72
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(rnd()*a.length)]
 // 携帯では小葉を間引いても、後の鉢・主幹・照明などをずらさない。
 const skip=count=>{for(let i=0;i<count;i++)rnd()}
 const at=(p,h)=>[p[0],p[1]+h,p[2]],top=(p,h)=>[p[0],h,p[2]]
 const floor=(x,z,w,d,y,c,k=0)=>F(c,[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]],k,w*5,d)
 const wall=(p,b,y,h,c,k=0,w=1,v=1)=>F(c,[top(p,y),top(b,y),top(b,h),top(p,h)],k,w,v)
 const back=(x,z,u,d,y,h,c,k,w,v)=>wall([x,0,z],[u,0,d],y,h,c,k,w,v)
 const strip=(a,b,r,c,k=0)=>{
  const dx=b[0]-a[0],dz=b[2]-a[2],q=r/max(.0001,hypot(dx,dz))
  const point=(p,t)=>[p[0]-t*q*dz,p[1],p[2]+t*q*dx]
  F(c,[point(a,-1),point(a,1),point(b,1),point(b,-1)],k,2*r*6,hypot(dx,dz))
 }
 function tube(a,b,r,c,k=0,n=5,R=r){
  const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1],l=hypot(dx,dz),L=hypot(l,dy)
  if(!L)return
  const co=l?dx/l:1,si=l?dz/l:0
  const edge=(p,f,t)=>[p[0]+f*(cos(t)*si-sin(t)*co*dy/L),p[1]+f*sin(t)*l/L,p[2]+f*(-cos(t)*co-sin(t)*si*dy/L)]
  for(let j=0;j<n;j++){
   const t=TAU*j/n,u=TAU*(j+1)/n
   F(c,[edge(a,r,t),edge(a,r,u),edge(b,R,u),edge(b,R,t)],k,TAU*r*16/n,L*15)
  }
 }
 const disk=(x,z,r,y,c,k=0,n=28)=>{for(let i=0;i<n;i++)F(c,[[x,y,z],pole(x,z,TAU*i/n,r,y),pole(x,z,TAU*(i+1)/n,r,y)],k)}
 function cyl(x,z,r,y,h,c,k=0,n=14,R=r){
  tube([x,y,z],[x,y+h,z],r,c,k,n,R);disk(x,z,R,y+h,c,k,n)
 }
 const chain=(ps,f)=>{for(let i=1;i<ps.length;i++)f(ps[i-1],ps[i],i)}
 const ring=(x,z,y,r,c,w,k,n=40)=>chain(sample(n,t=>pole(x,z,t*TAU,r,y)),(a,b)=>tube(a,b,w,c,k,4))
 function ribbon(ps,w,k,c,rail=0){
  const side=(p,i,s)=>{
   const a=ps[max(0,i-1)],b=ps[min(ps.length-1,i+1)],t=atan2(b[0]-a[0],b[2]-a[2])
   return [p[0]+s*w*cos(t),p[1],p[2]-s*w*sin(t)]
  }
  const L=ps.map((p,i)=>side(p,i,-1)),R=ps.map((p,i)=>side(p,i,1))
  // 舳先の曲率半径より床幅の半分が大きい。ガラスの内周を先端で交差させない。
  if(rail===2)L.splice(44,11,...[[-.06,56.29],[-.234,56.59],[-.391,56.78],[-.576,56.936],[-.79,57.036],[-1.034,57.072],[-1.28,57.039],[-1.49,56.94],[-1.681,56.78],[-1.84,56.58],[-1.948,56.27]].map(([x,z])=>[x,hi,z]))
  chain(ps,(a,b,i)=>{
   const coords=rail===1?[[0,(i-1)*.31],[2*w*6,(i-1)*.31],[2*w*6,i*.31],[0,i*.31]]:null
   F(c,[L[i-1],R[i-1],R[i],L[i]],rail===1?24:k,2*w*6,.45,coords)
   for(const s of [L,R]){
    const m=s[i-1],n=s[i]
    F(0x715139,[m,n,at(n,-.18),at(m,-.18)])
    if(!rail)continue
    tube(at(m,1.05),at(n,1.05),rail===1?.029:.041,rail===2?0xd5ae76:0xc09c77,3,6)
    if(rail===1){
     tube(at(m,.56),at(n,.56),.012,0xe5e3d7,5,4)
     tube(at(m,.14),at(n,.14),.012,0xe5e3d7,5,4)
    }else if(s===L){
     F(0x92b5b2,[m,n,at(n,.59),at(m,.59)],25)
     tube(at(m,.62),at(n,.62),.019,steel,5,4)
    }
    if(i%3===1)tube(m,at(m,1.05),rail===1?.017:.023,rail===1?0xe8e6db:steel,5,5)
   }
  })
  return [L,R]
 }
 function plaque(a,b,y,h,row,col=0){
  const u=col*.5,v=row===0?0:row===1?.511:row===2?.69:1.5+(row-3)*.3359375,v2=row===0?.49:row===1?.665:row===2?.87:v+.334
  F(0xffffff,[top(a,h),top(b,h),top(b,y),top(a,y)],16,1,1,[[u,v],[u+(row?.5:1),v],[u+(row?.5:1),v2],[u,v2]])
 }
 function oval([x,y,z],w,h,d,c,k=0,n=6){
  const pt=(i,j)=>[x+w*cos(j)*sin(i),y+h*sin(j),z+d*cos(j)*cos(i)]
  for(let i=0;i<n;i++)for(let j=-1;j<=1;j++){
   const a=i*TAU/n,b=a+TAU/n,u=j*1.047-.5236,v=u+1.047
   F(c,[pt(a,u),pt(b,u),pt(b,v),pt(a,v)],k)
  }
 }

 // 前庭と円室。外壁の面からの距離を取って、回り込む白い照明と吊り緑を付ける。
 const gate=[[-1.13,56.46],[1.6,56.69]]
 for(const [x,z] of gate)tube([x,0,z],[x,3.08,z],.051,cream,4,8)
 back(-1.13,56.46,1.6,56.69,2.83,3.11,cream)
 for(const row of rows){
  for(const [x,z] of row){cyl(x,z,.172,0,.038,coal,5);cyl(x,z,.034,.038,.9,0x222227);cyl(x,z,.066,.908,.112,coal)}
  chain(row,([x,z],[u,d])=>back(x,z,u,d,.853,.917,coal))
 }
 for(const [a,b] of [[.053,3.31],[4.1,5.49]])chain(sample(32,t=>pole(1.28,53.85,a+(b-a)*t,maskR(a+(b-a)*t),lo)),(p,q)=>wall(p,q,lo,3.04,cream))
 disk(1.28,53.85,3.23,lo,0xb0826a,2,48)
 // 舞台と斜面の間は湾曲する擁壁まで木床を続け、前庭で地盤に合わせる。
 const mouth=[[56.3,-.91,1.55],[56.75,-1.24,1.58],[57.45,-1.94,1.65],[58.04,-2.24,1.48],[58.85,-2.41,1.27],[59.35,-2.39,1.22],[59.83,-2.28,1.29],[60.43,-2,1.48],[60.91,-1.69,1.8],[61.24,-1.45,2.21],[61.95,-1.08,2.39],[62.65,-.83,2.69]]
 chain(mouth,([z,x,u],[d,a,b])=>{
  const y=z=>.008+.078*clamp((62.7-z)/4)
  F(0xc6a37e,[[x,y(z),z],[u,y(z),z],[b,y(d),d],[a,y(d),d]],1,1,1,[[x*6,z],[u*6,z],[b*6,d],[a*6,d]])
 })
 disk(1.28,53.85,3.23,3.052,cream,0,48)
 for(let i=0;i<3;i++)ring(1.28,53.85,3.02,1.15+i*.77,0xbcb29e,.05,4,52)
 // 協会の360°映像5秒に写る66面。画角（水平100°）から円室の壁へ投影した角度・高さ・幅・丈と、耳や角の種類、木の明暗。
 // 写真の外側と個々の彫りは未確認のため置かない。
 const masks=[[2.474,2.475,0.15,0.171,0,1],[2.372,2.29,0.15,0.198,0,1],[2.256,2.473,0.173,0.17,2,1],[2.159,2.329,0.245,0.228,1,2],[2.033,2.479,0.166,0.218,0,1],[1.933,2.283,0.164,0.173,4,2],[1.812,2.505,0.161,0.207,0,0],[1.708,2.265,0.167,0.24,0,0],[1.593,2.421,0.172,0.23,0,1],[1.593,1.998,0.157,0.215,0,2],[1.501,2.222,0.173,0.173,0,2],[1.36,2.472,0.172,0.201,0,0],[1.381,2.019,0.187,0.244,0,0],[1.258,2.216,0.168,0.17,2,0],[1.143,2.486,0.27,0.235,3,1],[1.13,1.911,0.228,0.262,3,1],[1.052,2.207,0.181,0.189,0,1],[0.915,2.46,0.166,0.218,0,0],[0.922,2.012,0.167,0.206,0,2],[0.802,2.193,0.151,0.218,0,2],[0.704,2.381,0.205,0.228,3,0],[0.59,2.18,0.153,0.168,0,1],[0.485,2.015,0.153,0.212,0,1],[0.485,2.386,0.262,0.222,1,1],[0.375,2.153,0.264,0.224,1,1],[2.476,2.023,0.185,0.285,2,1],[2.602,1.761,0.141,0.2,0,1],[2.035,1.986,0.224,0.256,3,1],[1.937,1.804,0.328,0.253,1,1],[1.807,1.911,0.337,0.277,1,1],[2.372,1.76,0.274,0.229,1,2],[2.259,1.596,0.297,0.249,1,1],[2.167,1.711,0.169,0.251,0,0],[1.489,1.746,0.317,0.26,1,1],[1.269,1.72,0.281,0.227,1,2],[0.816,1.75,0.306,0.232,1,0],[0.705,1.547,0.176,0.206,0,1],[0.59,1.764,0.263,0.221,1,1],[0.377,1.717,0.319,0.268,1,1],[2.487,1.434,0.216,0.216,1,1],[2.359,1.186,0.161,0.221,0,1],[2.161,1.206,0.159,0.216,0,0],[0.696,1.163,0.281,0.261,1,1],[0.538,1.375,0.166,0.212,0,1],[0.387,1.335,0.16,0.227,0,1],[2.589,0.974,0.214,0.262,1,1],[2.258,0.697,0.173,0.249,0,1],[2.035,0.784,0.165,0.179,0,2],[1.82,0.69,0.187,0.234,0,1],[1.931,0.457,0.228,0.253,1,1],[1.661,0.665,0.169,0.199,0,2],[1.593,0.85,0.172,0.23,0,0],[1.498,0.484,0.173,0.231,0,1],[1.353,0.685,0.186,0.244,0,1],[1.251,0.466,0.182,0.241,0,0],[1.141,0.748,0.189,0.235,0,0],[1.052,0.446,0.168,0.229,0,0],[0.907,0.716,0.212,0.268,1,1],[0.823,0.499,0.176,0.233,0,2],[0.601,0.966,0.164,0.223,0,1],[0.479,0.994,0.159,0.22,0,1],[0.598,0.571,0.206,0.18,0,1],[0.383,0.551,0.152,0.244,0,1],[2.159,0.58,0.17,0.18,0,1],[2.371,0.553,0.166,0.25,0,3],[2.6,0.581,0.164,0.258,0,1]]
 const mask=(a,y0,w,h,kind,tone)=>{
  const [x0,,z0]=pole(1.28,53.85,a,maskR(a)-.004,0),A=cos(a),B=sin(a),c=[0xb98468,0xca9073,0xdcb08e,0x8a6358][tone]
  const at3=(x,y,z)=>[x0-x*A-z*B,y0+y,z0+x*B-z*A],W=w*(kind===1?.31:kind===3?.43:.5),H=h*(kind===2?.4:kind===3?.42:.5),D=.5*W+.03,n=mobile?4:6
  const drop=kind===2?-.1*h:kind===3?-.08*h:0
  if(kind===4){ // 笠形の小さな面
   tube(at3(0,-.5*h,.03),at3(0,.1*h,.045),.16*w,c,0,5)
   for(let i=0;i<6;i++)F(c,[at3(-.5*w*cos(i*PI/6),.1*h,.02+.09*sin(i*PI/6)),at3(-.5*w*cos((i+1)*PI/6),.1*h,.02+.09*sin((i+1)*PI/6)),at3(0,.5*h,.03)])
   return
  }
  // 額・頬・顎で幅と厚みを変えた木彫りの顔
  const rows=[[1,.42,.2],[.8,.8,.62],[.38,1,.86],[.06,.98,.8],[-.34,.92,.98],[-.72,.66,.86],[-1,.3,.3]]
  const spot=([y,k,d],t)=>at3(W*k*sin(t),drop+H*y,.012+D*d*cos(t))
  chain(rows,(p,q)=>{for(let i=0;i<n;i++){const t=-PI/2+PI*i/n,u=t+PI/n;F(c,[spot(p,t),spot(p,u),spot(q,u),spot(q,t)])}})
  // 彫りは曲面の深さを求めて、その表面へ載せる
  const on=(x,y,out=.004)=>{
   let i=1;while(i<rows.length-1&&rows[i][0]>y)i++
   const [ya,ka,da]=rows[i-1],[yb,kb,db]=rows[i],t=(ya-y)/(ya-yb),k=ka+(kb-ka)*t,d=da+(db-da)*t
   return at3(W*x,drop+H*y,.012+out+D*d*Math.sqrt(max(0,1-(x/k)**2)))
  }
  const nose=on(0,-.2,.024+.1*D),root=on(0,.24,.006),lip=open=>on(0,open,.006),dark=0x6b4034
  for(const s of [-1,1]){
   const side=on(s*.24,-.27,.006)
   F(c,[root,nose,side]);F(dark,[nose,side,lip(-.31)])
   F(0x54322a,[on(s*.2,.0),on(s*.62,.05),on(s*.58,.2),on(s*.22,.15)])
   F(c,[on(s*.27,.05,.009),on(s*.54,.08,.009),on(s*.5,.15,.009),on(s*.29,.13,.009)])
   tube(on(s*.14,kind?.24:.31,.007),on(s*.7,kind?.42:.28,.005),.075*W,c,0,4)
   F(c,[on(s*.34,-.12,.014),on(s*.72,-.1,.004),on(s*.6,-.42,.003),on(s*.34,-.4,.008)])
   if(kind===1){ // 横へ広がる耳と房
    const out=.5*w
    for(const [u,v,q] of [[.62,.42,.8],[.95,.1,1],[.7,-.36,.72]])F(tone===2?0xd4a37f:0xb27c60,[at3(s*W*.86,drop+(v+.3)*H*.8,.03),at3(s*out*u,drop+(v+.22)*H,.075),at3(s*out*q,drop+v*H,.05),at3(s*W*.84,drop+(v-.2)*H*.8,.02)])
   }
   if(kind===2)tube(at3(s*.55*W,drop+.72*H,.045),at3(s*.92*W,.56*h,.03),.17*W,c,0,5,.004)
   if(kind===3)for(const q of [.25,.62,.95])tube(at3(s*q*.75*W,drop+.7*H,.04),at3(s*q*.55*w,(.52-.12*q)*h,.03),.07*W,c,0,4,.004)
  }
  // 口。大きく開いた面は歯を見せる
  const open=kind===1||kind===3||tone===2,v=open?-.74:-.62
  F(0x4a2820,[on(-.42,-.52,.005),on(0,-.5,.007),on(.42,-.52,.005),on(.3,v,.005),on(-.3,v,.005)])
  tube(on(-.44,-.5,.006),on(0,-.46,.009),.05*W,c,0,4);tube(on(0,-.46,.009),on(.44,-.5,.006),.05*W,c,0,4)
  if(open)F(0xd9b48e,[on(-.3,-.55,.01),on(.3,-.55,.01),on(.27,-.62,.01),on(-.27,-.62,.01)])
 }
 // 後ろの鉢と葉の乱数の並びは、前の版の仮面が使った回数だけ進めて保つ。
 for(let j=0;j<4;j++)for(let i=0;i<16;i++)if(!((j===1||j===2)&&abs(.33+i*.138+.05*(j%2)+.026*sin(i*3.9+j)-1.43)<.71))skip(3)
 for(const m of masks)mask(...m)
 // 文字は同じ映像の幅（中心から左.60・右.69rad）と大文字の丈.61mに合わせる。
 for(let i=0;i<24;i++){
  const a=1.43+.742-i*1.484/24,b=a-1.484/24
  F(cream,[pole(1.28,53.85,a,maskR(a)-.184,1.85),pole(1.28,53.85,b,maskR(b)-.184,1.85),pole(1.28,53.85,b,maskR(b)-.184,.78),pole(1.28,53.85,a,maskR(a)-.184,.78)],16,1,1,[[i/24,0],[(i+1)/24,0],[(i+1)/24,.49],[i/24,.49]])
 }
 flush('待機列・仮面と入口')
 // 熱帯雨林。岩盤は実写の短い滝の背面、樹冠は上階回廊と木道の間に限定する。
 const leafColors=[0x438134,0x77a94a,0x245d2a,0x438640,0x8cba58,0x387451]
 function blade(p,a,len,width,rise,fall,c,k=7,detail=3){
  const curve=(t,d)=>{
   const w=width*(.024+Math.pow(max(.0,sin(PI*t)),.66))*(1-.31*t)
   const yaw=a+.164*sin(a*4.+5.3*p[1])*t*t
   const curl=.63*sin(a*13.+p[0])*w*t
   return [p[0]+sin(yaw)*len*t+d*cos(yaw)*w,p[1]+rise*t-fall*t*t-abs(d)*w*.31+d*curl,p[2]+cos(yaw)*len*t-d*sin(yaw)*w]
  }
  for(let i=0;i<detail;i++){
   const t=i/detail,b=(i+1)/detail
   for(const j of [-1,1])F(c,[curve(t,0),curve(t,j),curve(b,j),curve(b,0)],k,1,1,[[0,t],[j,t],[j,b],[0,b]])
  }
 }
 const tuft=(p,h,count,k=7,colors=leafColors)=>{
  for(let j=0;j<count;j++){
   const v=rnd(),w=rnd()
   blade(p,j*2.4+w,h*(.38+.55*v),h*(.065+w*.117),h*(.79+.55*w),h*(.25+.7*v),pick(colors),k,h>.7?3:2)
  }
 }
 // 細枝の小葉は、太い葉と異なる長さ、角度、曲がりを付けて樹冠の隙間を残す。
 function branch(p,len,a,k,hues){
  const w=len*(k===17?.229:.194)
  const tilt=sin(a*4.17+p[1]*46.7+p[0]*7.1)
  const rise=k===17?.33+.73*tilt:.056+.49*tilt
  const pt=(t,s)=>[p[0]+sin(a)*t*len+cos(a)*w*s,p[1]+len*t*rise+s*w*(.58*cos(6.*a)+t*.29),p[2]+cos(a)*t*len-sin(a)*w*s]
  F(pick(hues),[pt(0,-1),pt(0,1),pt(1,1),pt(1,-1)],k===17?39:38,1,1,[[-1,0],[1,0],[1,1],[-1,1]])
 }
 const crown=[0x345d36,0x43742c,0x477c31,0x77a74e,0x336a44]
 function shrub(p,w,h){
  for(let i=0;i<5;i++){
   const a=i*2.4+rnd(),tip=pole(p[0],p[2],a,w*(.26+.68*rnd()),p[1]+h*(.36+.5*rnd()))
   tube(p,tip,.016,0x685438,8,3,.005)
   for(let j=0;j<(mobile?7:13);j++){
    const t=.29+.71*rnd(),b=tip.map((v,k)=>p[k]+(v-p[k])*t)
    branch(b,w*(.258+rnd()*.34),a+j*2.4,7,crown)
   }
   if(mobile)skip(18)
  }
 }
 function palm(p,h,r,span){
  const [x,y,z]=p
  for(let i=0;i<14;i++){
   const t=i/14
   tube(at(p,h*t),at(p,h*(t+1/14)),r*(1.21-.46*t),i%2?0x997b57:0x947455,31,11,r*(1.164-.46*t))
  }
  if(x===.28){
   // 尼崎市の会期写真と805秒。長い柄の端で葉が折れ、細かい裂片が垂れる。
   const count=mobile?13:19
   for(let j=0;j<count;j++){
    const a=2.4*j,l=span*(.37+.19*rnd()),v=j/19
    const end=pole(x,z,a,l,y+h+.91-v*1.77)
    tube(at(p,h),end,.033,0x826f46,8,4,.022)
    for(let i=-12;i<=12;i++){
     const t=i/12,angle=a+t*.936
     const len=(.97+.19*cos(j*13+i*79))*(1-.18*abs(t))
     const q=(s,side)=>{
      const width=(1-s**5)*s*.073+.002
      const d=len*s*(.82-.22*s)
      return pole(end[0]+side*width*cos(angle),end[2]-side*width*sin(angle),angle,d,end[1]+len*s*(.96-v*.96-.54*abs(t)-(.41+.74*v)*s*s)+.021*side)
     }
     for(let m=0;m<3;m++)F([0x49714d,0x78936f,0x538146,0x405d4b][(j+i+12)%4],[q(m/3,-1),q(m/3,1),q((m+1)/3,1),q((m+1)/3,-1)],7,1,1,[[-1,m/3],[1,m/3],[1,(m+1)/3],[-1,(m+1)/3]])
    }
    skip(26)
   }
   if(mobile)skip(6*27)
   return
  }
  for(let j=0;j<(mobile?11:15);j++){
   const a=j*2.4,l=span*(.7+.36*rnd()),v=rnd()
   const frond=t=>pole(x,z,a,l*t,y+h+l*((.49+v)*t-1.09*t*t))
   const count=mobile?6:10
   chain(sample(6,frond),(a,b)=>tube(a,b,.014,0x769044,7,3))
   for(let i=1;i<=count;i++){
    const t=i/(count+1)
    for(const s of [-1,1])blade(frond(t),a+s*(.78+.33*rnd()),l*(.24+.12*sin(t*PI))*(1-t*.64),l*.022,l*.08,l*(.15+.09*rnd()),pick(leafColors),7,2)
   }
   if(mobile)skip(24)
  }
  if(mobile)skip(4*62)
 }
 function tree(p,h,r,span,k=8){
  let a=p
  for(let i=0;i<5;i++){
   const b=pole(p[0],p[2],i*1.4,.045*h,p[1]+(i+1)*h*.18)
   tube(a,b,r*(1-.16*i),0x796246,k,6,r*(.9-.16*i))
   if(i>1)for(let j=0;j<3;j++){
    const tip=pole(b[0],b[2],i+j*2.1,span*(.36+.46*rnd()),b[1]+h*(.05+.11*rnd()))
    tube(b,tip,r*.38,0x756447,k,4,r*.09)
    tuft(tip,span*.4,mobile?5:7,k===8?7:k)
    if(mobile)skip(6)
    shrub(tip,span*.48,span*.64)
   }
   a=b
  }
 }
 function rock(p,w,h,d){
  const rad=sample(8,()=>.81+.34*rnd()),color=pick([0x586056,0x5c6258,0x73786b,0x41473e])
  const v=(i,j)=>[p[0]+w*rad[i%8]*sin(i*PI/4)*[.94,1,.68,.02][j],p[1]+h*([0,.45,.86,1][j]+.05*cos(i+j)),p[2]+d*rad[i%8]*cos(i*PI/4)*[.94,1,.68,.02][j]]
  for(let i=0;i<8;i++)for(let j=0;j<3;j++)F(color,[v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1)],33)
 }
 floor(-5.83,39.56,11.02,10.01,.025,0x233324,8)
 floor(-5.47,49.57,9.67,1.02,.025,0x233324,8)
 floor(-5.47,50.59,4.04,.73,.025,0x233324,8)
 ribbon(forest,1.13,1,0xd49665,1)
 for(let i=0;i<14;i++){
  const x=-4.36+(i%7)*.621
  rock([x,-.21,42.6+Math.sin(i)*.18],.65,3.58+1.48*rnd(),.87)
  for(let j=0;j<4;j++){
   const h=.42+j*.88
   rock([x,h,42.97+sin(i*3+j)*.18],.47+.22*rnd(),.84+.53*rnd(),.39+.26*rnd())
  }
  if(i%3===1||i===0)tuft([x,3.49+.22*rnd(),43.31],.61,11)
 }
 // 326・363秒。上段から岩棚に落ちて広がり、縁を越える筋と岩に沿う細流に分かれる。
 const cascadeSeed=seed
 for(const [x,z,y,w,h,d] of [[-2.55,43.31,1.1,1.01,1.36,.62],[-2.64,43.44,1.92,.89,.55,.49],[-3.12,43.55,.024,.69,1.43,.54],[-1.64,43.54,.017,.34,1.38,.41],[-2.41,43.19,3.32,.48,.52,.38]]){
  rock([x,y,z],w,h,d)
 }
 function fall(x,y,z,width,X,Y,Z,spread){
  for(let i=0;i<11;i++)for(let j=0;j<7;j++){
   const pt=(v,u)=>{
    const s=u/5.5-1,t=v/7
    return [x+(X-x)*t+s*(width+(spread-width)*t)+.022*sin(7.*t+13.*s),y+(Y-y)*t*t+.013*sin(5*s),z+(Z-z)*t+.033*cos(7*s+t*2)-.12*s*s]
   }
   F(0x9eb4ae,[pt(j,i),pt(j,i+1),pt(j+1,i+1),pt(j+1,i)],9,1,1,[[i/5.5-1,j/7],[(i+1)/5.5-1,j/7],[(i+1)/5.5-1,(j+1)/7],[i/5.5-1,(j+1)/7]])
  }
 }
 fall(-2.36,3.99,43.39,.093,-2.49,2.44,43.947,.23)
 fall(-2.49,3.96,43.37,.044,-2.59,2.46,43.905,.074)
 fall(-2.61,2.471,43.907,.191,-2.71,.081,44.13,.238)
 fall(-2.28,2.442,43.86,.122,-2.24,.084,44.065,.191)
 fall(-2.047,2.403,43.829,.052,-2.12,.081,44.073,.078)
 fall(-3.15,2.36,43.69,.053,-3.39,.09,44.01,.079)
 fall(-1.91,2.28,43.69,.086,-1.81,.09,43.93,.13)
 disk(-2.6,43.93,1.13,.075,0x417774,9,32)
 for(let i=0;i<22;i++){
  const src=pole(-2.6,43.93,i*TAU/22,1.04+.052*sin(i*5.4),.004)
  rock(src,.195+.14*rnd(),.148+.33*rnd(),.23+.13*rnd())
  if(i%4===0)tuft(at(src,.27),.46,7)
 }
 for(const [x,y,z,size] of [[-2.48,2.49,43.911,.43],[-2.34,.17,44.12,.63],[-3.1,1.3,43.94,.26]]){
  for(let i=0;i<3;i++){
   const a=i*1.04
   const point=(s,t)=>[x+s*size*cos(a),y+size*t,z+s*size*sin(a)+.013*i]
   F(0xe4f4fc,[point(-1,-.34),point(1,-.34),point(1,.66),point(-1,.66)],30)
  }
 }
 // 政府記録集78–79頁 The Young Tiger II、銅・真鍮、185×74×80cm。
 // 下の台を独立させ、身を低くして前脚を伸ばした像の長辺を岩棚とほぼ平行にする。
 const tiger=(x,y,z)=>[-2.413+1.115*x*.99015-z*.141,.846+(y-.465)*.994,44.394+z*.99015*1.007+x*.1561]
 const bronze=0x73604d,patina=0x535765
 const cast=(x,y,z,w,h,d,c=bronze)=>{
  const point=(i,j)=>tiger(x+w*sin(i)*cos(j),y+h*sin(j),z+d*cos(i)*cos(j))
  const n=w>.13?14:8
  for(let i=0;i<n;i++)for(let j=-3;j<3;j++){
   const a=i*TAU/n,b=(i+1)*TAU/n,u=j*PI/6,v=(j+1)*PI/6
   F(c,[point(a,u),point(b,u),point(b,v),point(a,v)],34)
  }
 }
 rock([-2.494,.015,44.407],1.029,.932,.434)
 // 岩棚と爪の間の薄い金属台。頭と前脚が下の岩に埋まらない高さを取る。
 const ledge=(t,r)=>tiger(-.002+.807*r*cos(t),.449+.011*sin(t*4.),.011+.332*r*sin(t))
 for(let i=0;i<27;i++){
  const a=i*TAU/27,b=a+TAU/27
  F(0x60514a,[ledge(a,0),ledge(a,1),ledge(b,1)],34)
  F(0x473932,[ledge(a,1),ledge(b,1),at(ledge(b,1),-.079),at(ledge(a,1),-.079)],33)
 }
 cast(-.08,.848,0,.634,.264,.27,patina)
 cast(.24,.92,0,.368,.315,.293)
 cast(.513,.978,.076,.264,.235,.252,patina)
 cast(.662,.814,.165,.157,.068,.117,0x211e1c)
 cast(.625,.765,.164,.155,.041,.128,0x735442)
 cast(.678,.724,.159,.091,.037,.089,0x937354)
 for(const s of [-1,1]){
  cast(-.473,.72,.113*s,.236,.24,.146)
  cast(.219,.739,.176*s,.16,.19,.126)
  const paw=tiger(.59,.543,.275*s+.011)
  tube(tiger(.19,.76,.186*s),paw,.121,bronze,34,9,.082)
  cast(.593,.548,.275*s+.011,.132,.083,.092)
  for(let j=0;j<8;j++){
   const pt=t=>tiger(.209+t*.401+.074*sin(PI*t),.738-t*.212+.048*cos(t*TAU*1.6+j*.066),s*(.221+.087*sin(t*2.14))+.03*cos(j*.655))
   chain(sample(6,pt),(p,q)=>tube(p,q,.012,j%3===0?0x95624a:0x6d655e,34,4,.006))
  }
  for(let j=-2;j<=2;j++){
   cast(.683+.011*cos(j),.531,.275*s+.013+j*.029,.059,.057,.028,0x58422f)
  }
  cast(.464,1.125,.16*s+.058,.079,.09,.067)
  cast(.47,1.142,.181*s+.058,.051,.048,.047,0x382b22)
  cast(.708-.052*s,.974,.122*s+.154,.054,.032,.038,0x211d15)
  cast(.723-.047*s,.974,.123*s+.167,.018,.018,.021,0x9e7839)
  tube(tiger(.758-.041*s,.874,.171+s*.066),tiger(.748-.041*s,.779,.178+s*.061),.017,0xaaaa9a,34,6,.003)
  cast(.688-.048*s,1.019,.116*s+.149,.067,.032,.047)
  cast(.72-.037*s,.887,.074*s+.177,.094,.064,.079)
  for(let i=0;i<4;i++)tube(tiger(.723,.9-i*.014,.177+s*.058),tiger(.566,.858-i*.019,.136+s*.193),.006,0xbd8153,34,3,.002)
 }
 cast(.784,.925,.214,.052,.033,.056,0x33271c)
 // 眼の上の隆起、金属片を重ねた頬、根元まで反る肩の稜線。
 for(const s of [-1,1]){
  for(let i=0;i<9;i++){
   const cheek=t=>tiger(.685-.254*t-.031*s,.882+i*.025-.141*t+.049*sin(t*3.15),.093+s*(.158+.092*sin(t*3)-.05*t))
   chain(sample(4,cheek),(a,b)=>tube(a,b,.012,0x937458,34,4,.009))
  }
  for(let i=0;i<12;i++){
   const brow=t=>tiger(.338+.014*i+.031*sin(t*7.+i*1.83),.689+.445*t,s*(.248+.092*sin(t*3.41)-t*.073))
   chain(sample(6,brow),(a,b)=>tube(a,b,.012,i%3?0x956a42:0x544740,34,3,.006))
  }
 }
 for(let i=0;i<26;i++){
  const x=-.643+i*.042,w=.063+.215*Math.sqrt(max(.04,1-((x+.076)/.68)**2))
  const contour=t=>tiger(x+.033*sin(t*3+i),.846+w*cos(t)+.047*sin(3*x),w*sin(t))
  chain(sample(8,t=>contour(4.72*t-2.36)),(p,b)=>tube(p,b,.011,i%4===1?0xa66535:0x745040,34,3,.008))
 }
 for(let i=0;i<36;i++){
  const x=rnd()*1.29-.72
  const grass=t=>tiger(x+.14*sin(i+t*3),.43+.19*t+.12*sin(t*PI),.23+.11*cos(t*3+i))
  chain(sample(4,grass),(a,b)=>strip(a,b,.014,0x885431,34))
 }
 // どこでもGOの木道の写真。トラの尾の側に縦長の案内がある。
 tube([-3.39,.051,44.679],[-3.39,1.118,44.679],.014,0x594634,5,6)
 back(-3.551,44.7,-3.223,44.7,.924,1.362,0xe4ddd0)
 for(let j=0;j<2;j++){
  for(let i=0;i<15;i++){
   const x=-3.528+j*.146,h=1.254-.015*i
   back(x,44.705,x+.103+.021*sin(i*15.7+j),44.705,h,h+.004,0x847866)
  }
 }
 for(let j=0;j<8;j++)back(-3.511+j*.032,44.705,-3.492+j*.032,44.705,1.306,1.322-j%2*.01,0x615640)
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)if((i*13+j*17)%3)back(-3.298+i*.009,44.708,-3.29+i*.009,44.708,1.29+j*.01,1.298+j*.01,0x483f35)
 seed=cascadeSeed
 skip(10+16*11)
 // 取材で確認された鉢を岩の中に納める。協会18秒と95秒、4K 326、415、1554秒を対応。
 const trunks=[[-3.99,46.21,7.41,.18,2.16,0],[.24,48.12,6.58,.17,1.65,1],[.28,43.41,7.58,.184,1.98,1],[-4.74,43.3,5.71,.17,1.8,0],[4.78,41.21,6.56,.14,1.45,1],[2.91,47.97,4.92,.126,.74,0],[-3.53,50.17,4.62,.096,1.12,1]]
 for(const [x,z,h,r,w,isPalm] of trunks){
  cyl(x,z,r*2.2,.028,.54,0x423b31,0,9,r*2.95)
  rock([x,.013,z],r*5.72,.8,r*5.23)
  ;(isPalm?palm:tree)([x,.41,z],h,r,w)
  tuft([x,.59,z],1.22,12)
 }
 let clumps=0
 for(let i=0;i<310;i++){
  const x=-5.49+10.3*rnd(),z=40.36+10.93*rnd()
  if(walkLine(x,z,forest,1.39)||arc(x+2.6,z-43.93,1.25)||walkLine(x,z,slope,1.57)||hypot(x-cx,z-cz)<6.42||z>50.13&&x> -1.73)continue
  const near=walkLine(x,z,forest,2.21),height=(near?.36:.63)+rnd()*(near?.7:1.46)
  const h=min(height,5.75-x)
  if(i%4===1)rock([x,.02,z],.34+rnd()*.44,.41+rnd()*.55,.42)
  tuft([x,.031,z],h,mobile?5:9,7,i%9===0?[0x7e2633,0x963243,0x661d35]:leafColors)
  if(mobile)skip(12)
  if(i%12===1){
   tube([x,.04,z],[x,h+.28,z],.014,0x779349,7,4)
   for(let j=0;j<7;j++)blade([x,h+.28,z],j*.91,.125,.057,.096,.034,0xe193ed)
  }
  clumps++
 }
 // 木道の外に下層と樹冠をつなぐ小枝を足し、滝の上と左右は隠し切らない。
 for(const [x,z,h,w] of [[-4.14,47.47,2.54,.97],[-3.82,49.19,2.14,.69],[-4.33,45.32,2.51,.79],[-4.68,43.88,3.4,.97],[-3.11,42.75,4.12,1.08],[-1.12,42.95,3.41,.89],[.806,43.11,2.89,.92],[.665,42.872,1.375,.441],[4.64,41.98,3.04,.83],[1.83,48.74,3.22,1.04],[.29,47.51,2.55,.87],[.41,49.23,2.44,.701],[-.038,48.46,3.33,.61],[-3.53,49.16,2.7,.77]]){
  const base=[x,.03,z]
  for(let i=0;i<3;i++){
   const tip=pole(x,z,i*2.4,w*.29,h*(.46+.24*i))
   tube(base,tip,.041,0x715740,8,5,.015)
   shrub(tip,w,.84)
   tuft(tip,.63,5)
  }
 }
 for(const [x,z] of [[.14,47.13],[1.78,42.763],[-3.06,48.3]]){
  if(x===1.78){
   const pos=(u,d)=>[x+.31*u+.95*d,0,z-.95*u+.31*d]
   tube([x,.014,z],[x,1.12,z],.018,coal)
   wall(pos(-.213,0),pos(.213,0),.946,1.451,coal)
   wall(pos(-.195,.007),pos(.195,.007),.97,1.433,cream)
   plaque(pos(-.187,.012),pos(.187,.012),1.311,1.402,2)
   // 説明の本文は読めないため、線で代用しない（未確認）。
   continue
  }
  tube([x,.05,z-.019],[x,.964,z-.019],.021,coal)
  back(x-.22,z,x+.22,z,.9,1.21,coal);back(x-.19,z+.011,x+.19,z+.011,.94,1.18,cream)
  for(let j=0;j<5;j++)back(x-.154,z+.016,x+.067-.04*(j%3),z+.016,.964+j*.017,.968+j*.017,0x636873)
  for(let i=0;i<4;i++)for(let j=0;j<5;j++)if((i*7+j*11)%3)back(x+.088+j*.013,z+.016,x+.1+j*.013,z+.016,.978+i*.014,.989+i*.014,coal)
 }
 // 協会写真には枝の下の糸状の下がり、広い葉と低い紫の小花が写る。
 for(const [x,z,y] of [[-3.88,46.14,3.62],[-3.53,50.16,3.14],[.32,43.46,3.37]]){
  const right=x<0?1:-1
  tube([x,y-.47,z],[x+right*.26,y,z+.18],.029,0x76664c,8,5,.008)
  for(let i=0;i<(mobile?9:18);i++){
   const a=i*2.4,h=.73+.64*cos(i*7.56)**2
   const pt=t=>[x+right*.26+.1*cos(a)+.033*sin(14*t+a),y-h*t,z+.18+.13*sin(a)+.021*cos(t*12+a)]
   chain(sample(7,pt),(a,b)=>F(0x88a562,[a,b,[b[0]+.009,b[1],b[2]+.01],[a[0]+.009,a[1],a[2]+.01]],7))
  }
 }
 for(const [x,z,s] of [[-.86,43.53,-1],[.06,47.94,1],[.88,41.74,1],[-3.45,47.74,-1],[-3.1,49.8,-1]]){
  for(let i=0;i<5;i++){
   const a=i*1.16,b=pole(x,z,a,.21,.91+.37*sin(i))
   tube([x,.04,z],b,.014,0x638746,7,4)
   const dir=s===1?1.33:-1.33
   blade(b,dir+cos(i*1.68),1.16-i*.07,.191,.89+.29*sin(i),.61+.55*cos(i*1.21),i%2?0x6ca541:0x549445,7,6)
  }
 }
 // 4K 326/415秒。滝の手前の丸い文字盤、鳥、弧状の色帯と市松の台。
 for(const [x,z,r,h] of [[-.27,44.07,.277,1.91],[-.38,44.06,.153,1.245],[.98,44.13,.214,1.77]]){
  tube([x,.3,z],[x,h,z],.018,0xe1d29d,5)
  for(const [i,c] of [0x9ed832,0xfee68a,0xd7802a,0x05947b,0x173455].entries()){
   const w=r*[1,.91,.73,.47,.31][i]
   const p=[x,h+.029*i,z+.019*i]
   tube(p,[x,p[1],p[2]+.018],w,c,0,20)
   const pts=sample(32,t=>[cos(t*TAU),sin(t*TAU)])
   F(c,pts.map(([a,b])=>[x+w*a,p[1]+w*b,p[2]+.019]),i===2?26:0,1,1,pts)
  }
  for(const t of [-1.56,.63,1.17])tube([x,h+.1,z+.107],[x+r*.79*cos(t),h+.1+r*.79*sin(t),z+.107],.007,coal)
 }
 for(const [x,z,y] of [[.39,44.21,1.35],[1.18,44.24,.99]]){
  tube([x,.16,z],[x,y,z],.045,0xeaa12f)
  for(let j=0;j<5;j++)for(let i=0;i<3;i++)floor(x-.285+.114*j,z-.168+i*.114,.114,.114,y,(j+i)%2?0x30252a:cream)
  const colors=[0xffd116,0xd83955,0x59dfa5,0xee6749,0x1c8e99,0x43b858]
  for(let j=0;j<6;j++){
   const r=.074+j*.036
   const v=(t,r)=>[x+r*cos(t),y+.02+r*sin(t),z]
   for(let i=0;i<16;i++){
    const t=i*PI/16,b=(i+1)*PI/16
    const arc=[v(t,r),v(t,r+.035),v(b,r+.035),v(b,r)]
    F(colors[j],arc)
    F(colors[j],[arc[1],arc[2],[arc[2][0],arc[2][1],z-.085],[arc[1][0],arc[1][1],z-.085]])
   }
  }
  back(x-.207,z-.012,x-.129,z-.012,y+.162,y+.431,0xb4346c)
  back(x-.132,z-.015,x+.013,z-.015,y+.376,y+.431,0x126db1)
  back(x-.286,z+.169,x+.285,z+.169,y-.061,y,0xffbf11)
  oval([x+.213,y+.127,z-.042],.169,.215,.086,0x147267,27)
  oval([x+.264,y+.417,z],.091,.088,.081,0xffc976,0,10)
  tube([x+.338,y+.42,z],[x+.457,y+.42,z],.041,0x11b9aa,0,6,.003)
  tube([x+.239,y+.167,z-.041],[x+.261,y+.392,z],.03,0x1b9075,0,7)
  if(x>1)for(const s of [-1,1]){
   const u=x-.169,v=z+s*.096
   tube([u,y,v],[u,y+.088,v],.044,0xe0cfb2,5,8,.009)
   tube([u,y+.088,v],[u,y+.174,v],.009,0xc8ced6,5,8,.043)
   cyl(u,v,.038,y+.174,.012,0xce9047,5,8)
   oval([u,y+.206,v],.011,.023,.012,0xd59c63)
  }
 }
 // 葉腋に付く紫の花房と葉の長い着生株。
 for(const [x,z,y] of [[-3.34,46.52,2.08],[.36,48.4,2.36],[.3,43.02,2.93],[4.48,41.44,2.4]]){
  const tree=trunks.find(([u,v])=>hypot(u-x,v-z)<.84)
  if(tree)tube([tree[0],y-.15,tree[1]],[x,y,z],.052,0x5d4d2f,8,5,.027)
  tuft([x,y,z],.56,10)
  tube([x,y,z],[x+.16,y+.64,z],.007,0x6d913a)
  for(let i=0;i<6;i++){
   const u=x+.13+sin(i*2.45)*.07,h=y+.38+i*.065
   for(let j=0;j<5;j++){
    const a=j*TAU/5
    F(i%2===0?0xab40bc:0x8725ab,[[u,h,z],[u+.061*cos(a-.46),h+.061*sin(a-.46),z+.021],[u+.086*cos(a),h+.086*sin(a),z+.014],[u+.06*cos(a+.46),h+.06*sin(a+.46),z+.019]],7)
   }
   oval([u,h,z+.022],.014,.017,.009,0xffd477,0,4)
  }
 }
 // 手すり沿いの小葉、幅広の根出葉と細かい羽片のあるシダ。実写は樹幹下から木道の縁まで葉が重なる。
 const underSeed=seed
 const foliage=[0x386542,0x336539,0x6e933a,0x517e38,0x306047,0x507145,0x30553a]
 const fresh=[0x6f9c37,0x8eac39,0x669a31,0x598938]
 const rooted=(x,z)=>!walkLine(x,z,forest,1.125)&&!walkLine(x,z,slope,1.71)&&hypot(x-cx,z-cz)>6.48&&x> -5.38&&x<4.94&&z<50.49&&z>40.39&&hypot(x+2.56,z-43.91)>1.22&&hypot(x-1.28,z-53.85)>3.39
 // 低い株は木道の左右に沿わせ木道と鉢の中には立てない。
 for(let i=2;i<forest.length-2;i++)for(const s of [-1,1]){
  const [x,,z]=forest[i],a=atan2(forest[i+1][0]-forest[i-1][0],forest[i+1][2]-forest[i-1][2])+s*PI/2
  for(let row=0;row<2;row++){
   const [u,,v]=pole(x,z,a+.045*cos(i*53+s),1.27+.41*row+.09*rnd(),0)
   if(!rooted(u,v))continue
   const p=[u,.039,v],h=(.33+.29*rnd())*(row?1.56:1.02)
   for(let j=0;j<7;j++){
    const ang=a+2.4*j+.47*rnd(),l=h*(.37+.51*rnd()),w=l*(.17+.19*rnd()),lift=h*(1.13+.89*rnd())
    const fern=(j+i+row)%4===0,c=pick(fern?fresh:foliage)
    if(mobile&&j>3)continue
    blade(p,ang,l,w,lift,lift*(.62+.23*cos(ang)),c,fern?29:7,fern?3:2)
   }
   for(let j=0;j<5;j++)branch(at(p,.038),.16+.14*rnd(),a+j,7,foliage)
  }
 }
 // 岩上のシダと縁から垂れ下がる丸い小葉。落水する中央を避ける。
 for(const [x,y,z,len] of [[-3.84,2.26,43.57,.57],[-1.48,1.43,43.58,.71],[-1.41,3.08,43.39,.42],[-4.03,1.24,43.5,.42],[-3.26,3.84,43.34,.5],[-.96,.79,43.45,.72]]){
  for(let j=0;j<9;j++)blade([x,y,z],-1.36+2.72*j/8,.22+.41*rnd(),.105,.57*rnd()+.19,.65,pick(foliage),29,4)
  for(let j=0;j<5;j++){
   const vine=t=>[x+.13*sin(j*4)+.067*cos(6*t+j),y-len*t*(.54+.38*sin(j*1.7)),z+.16*sin(2.27*t)+.065]
   chain(sample(4,vine),(a,b)=>tube(a,b,.005,0x505c26,8,3))
   for(let k=0;k<10;k++)branch(vine(k/10),.086+.059*rnd(),k*2.41,7,foliage)
  }
 }
 // 尼崎市の写真では滝の右手前に若い羽状葉が一株、バナナ状の大葉がその根元に重なる。
 for(const [x,z,h,span] of [[-1.04,43.85,1.93,1.24],[.53,48.63,1.51,.98],[4.68,41.22,1.51,.71],[-3.65,47.72,.85,.68]]){
  const b=[x,.034,z],cap=[x-.09,h,z+.11]
  tube(b,cap,.043,0x819354,8,7,.025)
  for(let j=0;j<7;j++){
   const a=.64+j*2.4,l=span*(.88+.11*sin(j))*(x>4&&sin(a)<.12?.59:1),ang=1.97-.154*j
   const pt=t=>pole(cap[0],cap[2],a,l*t,h+l*t*(ang-.92*t))
   chain(sample(6,pt),(p,q)=>tube(p,q,.013,0x89a457,7,3,.009))
   for(let k=0;k<19;k++)for(const sign of [-1,1]){
    const t=.24+k*.038,r=l*(.33-.12*t+.061*sin(t*PI))*(.92+.16*sin(k*.87)**2)
    const p=pt(t),right=a+sign*(1.14-.4*t)
    const q=pole(p[0],p[2],right,r,p[1]+(.18-.64*t+.139*cos(k*17.3))*r)
    const mid=pole(p[0],p[2],right,r*.54,p[1]+(.51-.33*t)*r)
    const offsets=[pole(mid[0],mid[2],right+PI/2,.011,mid[1]),pole(mid[0],mid[2],right-PI/2,.011,mid[1])]
    F(pick(j%3?foliage:fresh),[p,offsets[0],q,offsets[1]],7,1,1,[[0,0],[1,.46],[0,1],[-1,.46]])
   }
  }
 }
 for(const [x,z,h,a] of [[-.71,43.81,1.09,1.29],[-3.994,47.26,1.38,.81],[.42,48.05,1.91,.97],[4.72,42.01,1.38,1.78],[.9,41.95,1.84,1.11]]){
  const base=[x,.047,z]
  for(let i=0;i<6;i++){
   const yaw=a+2.4*i,b=pole(x,z,yaw,.162,h*(.72+.097*i))
   tube(base,b,.035,0x627332,8,4,.017)
   const l=(.62+.49*rnd())*(x>4&&sin(yaw)<.21?.59:1),v=.86+.45*rnd()
   blade(b,yaw,l,.151+.055*rnd(),v,.52+.51*rnd(),pick(fresh),7,7)
  }
 }
 // 下層の密度が特に大きい左右の茂みとヤシの根元。
 for(const [x,z,h] of [[-3.68,48.12,.841],[-3.08,45.89,1.26],[-3.76,49.38,1.97],[.21,47.45,1.36],[.96,48.19,1.87],[.96,43.42,1.21],[.811,41.651,1.121],[.17,43.91,1.74],[-4.4,46.1,1.94],[2.2,47.47,1.53]]){
  for(let j=0;j<3;j++){
   const b=pole(x,z,j*2.4,.27,.04),cap=at(b,h*(.42+.29*j))
   tube(b,cap,.016,0x51482e,8,3,.007)
   for(let i=0;i<17;i++){
    const p=at(b,(cap[1]-.04)*(.17+.048*i))
    const c=pick(foliage),r=.22+.29*rnd()
    if(!mobile||i%2)blade(p,i*2.4+j,r,.094,.24+.5*r,.31+.21*r,c,i%6===1?29:7,3)
   }
  }
 }
 // 来場写真F2-05、F5-06。岩棚両端の茂み、岩から伸びる草と側枝。
 for(const [x,z,h] of [[-3.73,43.03,3.74],[-3.65,43.2,3.57],[-3.34,43.19,4.22],[-1.41,43.19,3.83],[-.99,43.22,3.79],[-.44,43.19,4.005]]){
  const from=[x,h-.68,z],b=[x+.09,h+.31,z+.054]
  tube(from,b,.018,0x564528,8,3,.007)
  for(let i=0;i<7;i++){
   const a=i*2.399+x,e=pole(x,z,a,.37+.14*rnd(),h+.23+.66*rnd())
   tube(b,e,.006,0x74684b,8,3,.001)
   for(let j=0;j<11;j++){
    const p=b.map((t,k)=>t+(e[k]-t)*(.27+.073*j))
    branch(p,.146+.114*rnd(),a+2.37*j,7,crown)
   }
  }
 }
 // 足元の低い投光器と細い羽片。木道両側の光が当たる部分と縁をそろえる。
 for(const [x,z] of [[-3.32,46.81],[-3.41,44.98],[-.51,44.52],[.04,47.51]]){
  const p=[x,.064,z],q=at(p,.48),tip=pole(x,z,1.3+x,.12,.718)
  tube(p,q,.019,0x25231d,5,6);tube(q,tip,.06,0x292724,5,8,.084)
  tube(tip,at(tip,.012),.067,0xfff9d3,4,8,.055)
  for(let i=0;i<7;i++){
   const a=2.39*i+x,v=.34+.24*rnd()
   blade(at(p,.19),a,v,.076+.069*rnd(),.95,.646,pick(foliage),29,4)
  }
 }
 // 4K 326秒と来場者の木道からの見上げ。主幹より細い気根・絡む蔓、着生株の下の葉。
 for(const [x,z,y] of [[-3.96,46.19,3.31],[-3.55,50.13,2.53],[.29,48.15,3.59],[4.56,41.32,2.7],[-.08,43.41,2.89]]){
  for(let i=0;i<11;i++){
   const a=i*2.4,root=t=>pole(x,z,a+1.57*t+.24*sin(13*t+i),.18+.091*cos(t*10+i),y-(1.38+.98*cos(i*2.7)**2)*t)
   chain(sample(7,root),(p,q)=>tube(p,q,.004+.002*(i%3),i%3?0x765a3b:0x826548,8,3,.005))
   const b=root(.33)
   for(let j=0;j<6;j++)branch(b,.14+.23*rnd(),a+1.21*j,7,crown)
  }
 }
 // 右岸の幹と岩の間に葉が重なる。前景のシダの奥に細い枝を分ける。
 for(const [x,z,h] of [[-4.08,46.05,3.96],[-3.91,48.61,3.57],[-4.01,44.83,3.13],[-.402,43.65,1.41],[1.03,42.98,1.62],[.49,47.5,2.86],[.73,48.32,3.101],[2.59,47.74,2.86],[4.79,44.95,2.53],[-3.94,45.23,4.82]]){
  const foot=[x,.031,z],b=at(foot,h*.72)
  tube(foot,b,.024,0x615039,8,4,.012)
  for(let i=0;i<8;i++){
   const a=2.399*i+z,e=pole(x,z,a,.296+.36*rnd(),h*(.77+.4*rnd()))
   tube(b,e,.01,0x584937,8,3,.005)
   for(let j=0;j<6;j++){
    const p=b.map((t,k)=>t+(e[k]-t)*(.29+.14*j)),d=a+.42*sin(j*3.6)+j%2*1.97
    const node=pole(p[0],p[2],d,.18,p[1]+.146*sin(j*3.2))
    tube(p,node,.0037,0x604828,8,3,.002)
    for(let u=0;u<6;u++){
     const r=.107+.131*rnd()
     if(mobile&&u===4){skip(1);continue}
     branch(p.map((t,k)=>t+(node[k]-t)*(.19+.16*u)),r,d+1.29*cos(u*3.14),7,crown)
    }
   }
  }
 }
 // 来場者接写 G0-14〜17。分岐した細幹に掛けた鉢、葉先から伸びた巻きひげと捕虫袋。
 const epiphyte=[-3.46,2.126,49.027]
 tube([-3.65,.029,49.16],epiphyte,.064,0x986e45,8,7,.036)
 for(const d of [-1,1]){
  const tip=[-3.31,2.73,49.03+d*.37]
  tube(at(epiphyte,-.46),tip,.041,0xaf774a,8,6,.026)
  tuft(tip,.51,7)
 }
 oval(epiphyte,.232,.152,.186,0x493120,8,11)
 for(let j=0;j<8;j++){
  const p=at(epiphyte,.106),a=2.4*j
  blade(p,a,.356,.086,.31,.558,0x659249,29,5)
 }
 for(let i=0;i<5;i++){
  const x=-3.21+.041*sin(i*2.4),z=48.776+.129*i,h=1.67+.142*sin(3.87*i),v=.88+.22*cos(i*1.82)
  const strand=t=>[x-.156+.277*t+.033*sin(PI*t),2.23+(h-.124*v-2.23)*t,z+(49.03-z)*(.71-.71*t)]
  chain(sample(6,strand),(a,b)=>tube(a,b,.0036,0x868f26,7,4))
  const tip=[x,h-.119*v,z]
  tube(strand(1),tip,.004,0x91962a,7,4)
  const profile=[[-.12,.004],[-.107,.041],[-.063,.057],[-.018,.05],[.043,.034],[.088,.026],[.11,.031],[.112,.037],[.122,.033],[.118,.022],[.078,.017]]
  const urn=(j,t)=>{
   const [dy,r]=profile[j]
   return [x+v*(r*sin(t)+.021*cos(24*dy)),h+v*(dy-.63*max(dy,0)*sin(t)*.27),z+v*r*cos(t)]
  }
  for(let j=0;j<profile.length-1;j++)for(let f=0;f<10;f++){
   const a=TAU*f/10,b=a+TAU/10
   const c=j>=8?0x52371b:j>=6?0x9e5229:j>=4&&i!==2?0xd1a359:j>=3?0xa4ac32:0x87962a
   F(c,[urn(j,a),urn(j,b),urn(j+1,b),urn(j+1,a)],42)
  }
  blade(urn(8,-1.57),1.57,.069,.032,.068,.037,0xad8532,7,4)
 }
 // G1-10。木道から没入室への長方形の開口。暗い見込みと庇の上の割肌。
 const cliff=(u,h,r=6.31)=>[cx+sin(.4)*r+cos(.4)*u,h,cz+cos(.4)*r-sin(.4)*u]
 const jamb=1.108
 for(const s of [-1,1]){
  wall(cliff(jamb*s,0,5.86),cliff(jamb*s,0,6.42),.02,2.75,0x292a2b)
  wall(cliff(jamb*s,0),cliff(s*2.45,0,5.78),.025,4.255,0x505150,33)
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
   const p=cliff(s*(1.484+.623*j+.08*sin(i)),.48*i-.08,6.35-j*.42)
   rock(p,.47,.63+.24*rnd(),.367)
  }
 }
 F(0x292a2b,[cliff(-jamb,2.69,5.82),cliff(jamb,2.69,5.82),cliff(jamb,2.69,6.46),cliff(-jamb,2.69,6.46)])
 wall(cliff(-jamb,0),cliff(jamb,0),2.68,4.251,0x414346,33)
 for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
  rock(cliff(.54*i+.15*cos(j*3.1),2.694+j*.441,6.39+.04*sin(i)),.483,.71+.16*rnd(),.355)
 }
 const leftPalm=cliff(-1.56,0,7.09)
 tube(leftPalm,at(leftPalm,4.34),.094,0x78563a,31,9,.055)
 for(let i=0;i<10;i++){
  const a=2.4*i,pt=t=>pole(leftPalm[0],leftPalm[2],a,t*1.32,4.21+1.46*t-1.826*t*t)
  chain(sample(9,pt),(p,q,j)=>{
   tube(p,q,.019,0x446632,8,3,.014)
   for(const side of [-1,1])blade(q,a+side*1.14,.379-.015*j,.044,.061,.266,pick(crown),7,2)
  })
 }
 for(let j=0;j<6;j++){
  const p=at(leftPalm,2.69+j*.087)
  blade(p,j*2.41,.48,.044,.25,.622,0x529133)
  for(let f=0;f<5;f++)oval(pole(p[0],p[2],f*1.257,.05,p[1]+.016*sin(f)),.049,.044,.047,0xb346a5,40,4)
 }
 // 協会VR23秒と来場者 F2-06・G1-07、糸とビーズの鳥。木道の外側からコムダへ続く。
 const bird=(u,y,r)=>[1.72-u,y+.394,47.721-r]
 tube(bird(0,-.37,0),bird(0,1.12,0),.043,0x453c34,8)
 for(const s of [-1,1]){
  tube(bird(s*.29,.33,0),bird(s*.37,1.52,.036),.013,0x504535,8,5)
  tube(bird(s*.37,1.52,.036),bird(0,1.66,.011),.011,0x54483f,8,5)
 }
 const bead=(u,h,r,w,H,d,c)=>oval(bird(u,h,r),w,H,d,c,40,6)
 bead(0,1.695,0,.182,.209,.198,0xe5aa19)
 bead(0,1.497,0,.279,.173,.221,0xd89514)
 for(let j=0;j<6;j++)for(let i=0;i<10;i++){
  const a=i*TAU/10+j*.31,r=.178-.009*j+.022*cos(j*.62)
  oval(bird(sin(a)*r,1.493+j*.067,cos(a)*r),.056,.061,.055,(i+j)%3?0xe7aa25:0xf8c230,40,5)
 }
 for(const s of [-1,1]){
  bead(s*.124,1.784,.14,.021,.023,.022,0x212221)
  bead(s*.125,1.789,.158,.005,.007,.006,cream)
 }
 for(let i=0;i<2;i++){
  const h=1.754-.145*i
  bead(-.021,h,.19,.086,.082,.06,0x241d26)
  tube(bird(-.021,h,.216),bird(-.104,h-.064,.357),.061,0xc8cbd7,41,10,.014)
 }
 for(let i=0;i<24;i++){
  const a=i*2.39,r=.076*Math.sqrt(i/36)
  tube(bird(sin(a)*r,1.543,.203+r*cos(a)),bird(sin(a)*r,1.317+.07*sin(a),.295+.02*cos(a)),.012,i%2?0x1c533e:0x046547,40,4,.018)
 }
 for(let j=0;j<4;j++)for(let i=0;i<22;i++){
  const a=i*TAU/22+j*.17,r=.32+.032*j
  bead(sin(a)*r,1.404-j*.073-.045*cos(a),cos(a)*r*.73,.062,.064,.06,pick([0x503130,0x724632,0x683b31,0x492827,0x613d32]))
 }
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){
  const a=i*TAU/9+j*.36,r=.14-j*.053
  const center=bird(.264+.1*sin(a),1.34+.102*cos(a),.286+.018*j)
  const petal=(s,t)=>[center[0]+r*t*sin(a)+s*.053*cos(a),center[1]+r*t*cos(a)-s*.053*sin(a),center[2]+.037*sin(PI*t)+t*.021]
  F(j?0xf39499:0xc84268,[petal(0,-.47),petal(1,.42),petal(.45,.91),petal(-.44,.91),petal(-1,.42)],40)
 }
 bead(.264,1.34,.349,.061,.058,.037,0xf6b42b)
 // 前の乳白色、側面から後ろの茶橙色を分け、裾の違う細い束を垂らす。
 for(let i=0;i<108;i++){
  const a=i*2.4,r=.24+.127*rnd(),length=.925+.182*rnd()
  const pt=(t,s)=>bird((r+.061*t)*sin(a)+.012*sin(21*t+i)+s*.019*cos(a),1.177-length*t,(r+.062*t)*cos(a)*.705-s*.019*sin(a))
  const col=cos(a)>.58?pick([0xe6ccb4,0xdbc6bf,0xffecd7,0xf8eae2]):pick([0xdb7621,0xeda234,0xbe651c])
  for(let j=0;j<6;j++)F(col,[pt(j/6,-1),pt(j/6,1),pt((j+1)/6,1),pt((j+1)/6,-1)],40)
 }
 // G1-08、F2-08。白い作品は岩の上で顎を上げ、スポットを受ける。
 const reptile=(u,y,r)=>[5.209-r*.915-u*.404,y+.637,43.46-r*.404+u*.915]
 const shell=0xd5d6d1,pearl=0xb8bbb6
 const body=(u,y,r,w,h,d,c=shell)=>oval(reptile(u,y,r),d,h,w,c,41,8)
 const sections=(v,c,n=16)=>{
  const edge=([yc,u,r,w,d],a)=>reptile(u+w*cos(a),yc,r+d*sin(a))
  chain(v,(a,b)=>{
   for(let i=0;i<n;i++){
    const t=i*TAU/n,h=t+TAU/n
    F(c,[edge(a,t),edge(a,h),edge(b,h),edge(b,t)],41)
   }
  })
 }
 rock([5.206,.015,43.476],.632,.801,.732)
 // 肩から顎の下へ続く一体の外形、手前の腹板の淡い分割線。
 const skin=[[.129,0,-.047,.107,.096],[.192,0,-.051,.206,.185],[.341,0,-.059,.298,.277],[.516,0,-.064,.35,.319],[.716,0,-.026,.336,.301],[.875,0,-.004,.313,.277],[1.009,0,.017,.258,.244],[1.175,0,.053,.229,.213],[1.373,0,.091,.203,.198],[1.474,0,.112,.193,.202],[1.566,0,.098,.165,.153],[1.737,0,.143,.141,.126],[1.849,0,.177,.126,.125],[1.907,0,.195,.099,.097],[1.939,0,.194,.008,.008]]
 sections(skin,shell,20)
 for(let i=-3;i<=3;i++){
  const a=PI*.5-.351*i
  const points=skin.slice(1,10).map(([h,u,r,w,b])=>reptile(w*cos(a),h,r+(b+.002)*sin(a)))
  chain(points,(p,q)=>tube(p,q,.0042,0xb8b8ad,41,3))
 }
 // 上下の唇を側面に沿って反らせ、口の奥を濃くする。
 const jaw=(upper,c,dy,w)=>{
  const pt=(t,a)=>{
   const r=.131+.373*t,base=upper?1.795+.049*sin(t*3.49)-.118*t:1.487+.061*sin(t*2.1)
   return reptile((.125-.036*t)*cos(a),base+dy+(.087-.042*t)*w*sin(a),r)
  }
  for(let j=0;j<9;j++)for(let i=0;i<14;i++){
   const a=i*TAU/14,b=a+TAU/14,t=j/9,z=(j+1)/9
   F(c,[pt(t,a),pt(t,b),pt(z,b),pt(z,a)],41)
  }
  F(c,sample(14,t=>pt(1,t*TAU)),41)
 }
 jaw(true,0x42484a,-.058,.63);jaw(false,0x545754,.046,.5)
 jaw(true,shell,0,1.07);jaw(false,0xdadbd4,0,.99)
 body(0,1.681,.489,.082,.037,.043)
 body(0,1.541,.489,.091,.042,.047)
 for(const s of [-1,1]){
  body(.095*s,1.86,.222,.051,.057,.042,pearl)
  body(.116*s,1.872,.241,.016,.014,.017,0x414741)
  body(.12*s,1.878,.26,.006,.004,.006,cream)
  body(.148*s,1.658,.146,.027,.064,.031,0x606661)
  const arm=[[.133,.357*s,.231,.114,.119],[.246,.364*s,.241,.146,.155],[.461,.392*s,.182,.131,.149],[.577,.424*s,.093,.103,.132],[.739,.354*s,.046,.11,.143],[.902,.268*s,.026,.14,.158],[1.036,.211*s,-.04,.071,.107]]
  sections(arm,pearl,12)
  for(let j=0;j<4;j++){
   const u=(.266+j*.066)*s
   sections([[.037,u,.348,.012,.018],[.066,u,.329,.034,.047],[.167,u,.307,.042,.067],[.225,u,.289,.034,.062]],0xc0c3bb,8)
  }
  chain(arm,([y,u,r,w,d],[h,X,R,W,D],j)=>{
   for(let i=-1;i<2;i++){
    const a=1.52+.665*i+.142*cos(j*2.34)
    const rad=.026+.011*sin(j*2.82+i)
    body((u+X+(w+W)*cos(a))*.5,(y+h)*.5+.018*i,(r+R+(d+D)*sin(a))*.5,rad,rad,.009,0xa2a49e)
   }
  })
 }
 for(let i=0;i<7;i++)tuft(pole(5.21,43.47,i*2.4,.532,.378),.37,6,29)
 // 作品の横に立つ解説。細い行・見出しの跡のみで本文は補わない。
 function exhibitLabel(p,a){
  const panel=(u,v,d=0)=>[p[0]+cos(a)*u+sin(a)*(v*.28+d),p[1]+v,p[2]-sin(a)*u+cos(a)*(v*.28+d)]
  const row=(l,r,b,h,c,d)=>F(c,[panel(l,b,d),panel(r,b,d),panel(r,h,d),panel(l,h,d)],42)
  tube(top(p,.025),p,.014,0x373934,5,6)
  row(-.145,.145,-.18,.18,0x433e37,0);row(-.133,.133,-.17,.17,0xe2dcd1,.004)
  /* 読めない行。文字に見せかけないため描かない（未確認） */
 }
 exhibitLabel([4.907,1.214,42.954],-1.48)
 exhibitLabel([1.296,1.251,47.422],3.1416)
 // G1-08 奥に木、円柱、顔に当たる天井スポット。床下が見えないよう既存外壁の内側まで植込みを延ばす。
 const ground=[[5.19,40.26],[6.95,40.26],[6.85,44.35],[5.48,49.55],[5.19,49.55]]
 F(0x202c22,ground.map(([x,z])=>[x,.024,z]),8)
 floor(1.42,38.93,3.77,.64,.023,0x242b24,8)
 floor(5.19,38.64,2.19,1.63,.022,0x252b22,8)
 for(const [x,z] of [[5.633,43.988],[3.57,48.02]]){
  cyl(x,z,.223,.018,4.183,0x68655e,33,18)
 }
 // 木道外側の天井と植栽の奥の暗い面。木道内側に向けて切り欠く。
 for(const [a,b] of [[[4.69,39.8],[4.62,42.7]],[[4.62,42.7],[4.14,45.92]],[[4.14,45.92],[2.96,47.33]]]){
  const xz=([x,z],i)=>[x+i,4.063,z]
  F(0xb3ad9e,[xz(a,0),xz(b,0),xz(b,1.78),xz(a,1.78)])
  wall(xz(a,1.69),xz(b,1.69),.027,4.053,0x242d24,8)
 }
 for(const [x,z] of [[5.083,43.546],[1.642,47.517]]){
  if(x<3){
   // F2-06 の天井は背後の円室に接して折れ、丸い吹出口が鳥の上に見える。
   F(0xbcb4af,[[.832,4.063,47.16],[2.97,4.063,47.16],[3.92,4.063,50.62],[.832,4.063,50.62]])
   back(.832,47.16,2.97,47.16,4.063,4.415,0xe3e0d2)
   back(.832,47.16,.832,50.62,4.063,4.415,0xd9d1bd)
   F(0xbcb5a9,[[.832,4.415,47.16],[2.97,4.415,47.16],[3.92,4.415,50.62],[.832,4.415,50.62]])
   for(let i=0;i<3;i++){
    const p=[1.162+i*.725,4.234,47.154]
    tube(p,[p[0],p[1],47.121],.133,0x928f83,5,14,.113)
    const round=t=>[p[0]+.109*sin(t),p[1]+.109*cos(t),47.119]
    F(0x242421,sample(14,t=>round(t*TAU)),42)
   }
  }
  cyl(x,z,.112,4.013,.051,0x302c25,5)
  disk(x,z,.071,4.011,0xfffdec,4,12)
 }
 for(const [x,z,h,w] of [[5.735,43.69,3.59,.419],[5.43,42.88,3.37,.42],[5.45,44.11,3.23,.441],[5.74,42.05,3.38,.46],[5.55,44.94,3.51,.45],[3.96,46.71,3.37,.54],[2.29,48.41,3.42,.422],[1.39,48.25,3.29,.46],[3.94,40.13,2.86,.431],[4.39,39.89,3.92,.532],[.42,40.49,2.65,.62],[.21,41.13,3.42,.583]]){
  const vine=t=>[x+w*.226*sin(t*17+z),.023+t*h,z+w*.327*cos(t*15)]
  chain(sample(11,vine),(p,q,j)=>{
   tube(p,q,.012,0x584933,8,3)
   for(let i=0;i<4;i++){
    const a=i*2.4+j*.83,l=w*(.58+.36*rnd())
    blade(q,a,l,.12*l+.05,.076+l*.75,l*1.153,pick(foliage),29,2)
   }
  })
  if(h<3.8)shrub(vine(.64),w,.81)
 }
 // G0-14。垂直に絡み付く根と斑入りの下葉。
 for(let i=0;i<18;i++){
  const pt=t=>pole(.24,48.12,i*2.39+2.16*t+.39*sin(11*t+i),.247+.09*sin(8*t+i),.13+3.27*t)
  chain(sample(12,pt),(a,b)=>tube(a,b,.026,i%3?0x83583b:0x5b382c,8,4,.021))
 }
 // 支柱に載る彩色影絵。各部分の縁、透かし、筋、嵌めた模様は写真から読める輪郭の近似。
 const goldInk=0xf2bc4c,redInk=0xb32630,brownInk=0x743322
 function screenArt(x,z,y,a){
  const Q=(u,v,r=.0)=>[x+u*cos(a)+r*sin(a),y+v,z-u*sin(a)+r*cos(a)]
  function band(p,c,d=0){
   const edge=([u,v,w],s)=>Q(u+s*w,v,d+.008*sin(3*u+v))
   chain(p,(a,b)=>F(c,[edge(a,-1),edge(a,1),edge(b,1),edge(b,-1)],43))
  }
  function mark(u,h,w,v,d,c,r=0,n=10){
   const point=t=>Q(u+cos(r)*cos(t)*w-sin(r)*sin(t)*v,h+sin(r)*cos(t)*w+cos(r)*sin(t)*v,d)
   F(c,Array.from({length:n},(_,i)=>point(TAU*i/n)),43)
  }
  function stem(a,b,c,r=.012,d=.039){tube(Q(...a,d),Q(...b,d),r,c,43,5)}
  const ink=[goldInk,0x9d1928,0x4e9ea6,0xe59074,0xe7e3bf]
  function floral(u,v,l,a){
   const bend=t=>[u+l*sin(a)*t+.036*cos(a)*sin(t*4),v+l*cos(a)*t-.036*sin(a)*sin(t*4)]
   chain(sample(6,bend),(p,q,i)=>{
    const col=ink[i%5],tilt=-a+(i%2?-.753:.753)
    stem(p,q,goldInk,.003,.023)
    mark(...q,.016,.044,.026,col,tilt,7)
    mark(...q,.005,.038,.027,0x57212a,tilt,5)
   })
  }
  return {Q,band,mark,stem,floral}
 }
 // Nasirun、Wayang Orangutan、226×122cm。枝から下がる腕、脚の朱の透かしと中央の支持棒。
 {
  const {Q,mark,stem,band,floral}=screenArt(1.529,42.053,.723,1.24)
  stem([0,-.696],[0,2.206],0x956838,.012,.068)
  band([[0,.012,.012],[0,.264,.166],[.02,.591,.191],[.081,1.017,.156],[.086,1.348,.24],[.122,1.561,.14],[.124,1.757,.115],[.125,1.839,.032]],brownInk)
  for(const s of [-1,1]){
   band([[s*.216,.241,.133],[s*.211,.413,.128],[s*.152,.675,.121],[s*.151,1.054,.107],[s*.088,1.22,.098]],brownInk)
   band([[s*.212,1.25,.025],[s*.28,1.366,.151],[s*.367,1.548,.126],[s*.409,1.711,.087],[s*.368,1.922,.084],[s*.413,2.094,.075],[s*.399,2.192,.037]],brownInk)
   for(let i=0;i<9;i++){
    const h=1.324+.08*i
    stem([s*.357,h],[s*(.446+.087*rnd()),h-.085],0x793621,.007)
    for(let j=0;j<2;j++)stem([s*.161,h-.88],[s*(.256+.071*rnd()),h-.967+j*.024],0x673320,.005)
   }
   for(let i=0;i<3;i++)floral(s*.202,.29+.381*i,.192,s*.288)
   floral(s*.311,1.394,.227,s*.31)
   floral(s*.412,1.7,.247,-s*.218)
   for(let i=0;i<4;i++){
    const w=.075+.03*i
    const curl=t=>[s*(.164+w*t*cos(5.73*t)),.17+.02*i+w*t*sin(5.73*t)]
    chain(sample(14,curl),(a,b)=>stem(a,b,i%2?0xcd3c2a:0xb6221c,.014))
   }
  }
  stem([-.593,2.09],[.542,2.036],0x74341c,.052,-.015)
  for(let i=0;i<11;i++)mark(-.53+.106*i,2.085+.065*cos(i*2.83),.037,.119,.014,i%3?0x9d7434:0x6d5521,.47*sin(i*1.97))
  mark(.107,1.663,.102,.121,.035,0xd68b49)
  mark(.11,1.614,.087,.051,.04,0xf4b36c)
  for(const s of [-1,1]){
   mark(.11+s*.041,1.697,.032,.028,.043,0xedd3a5)
   mark(.11+s*.041,1.697,.012,.012,.048,0x23191a)
  }
  mark(.113,1.598,.046,.01,.049,redInk)
  mark(.113,1.103,.082,.119,.045,0xeebe5d,.56)
  mark(.132,1.201,.046,.047,.046,0x32251a)
  floral(.027,.653,.317,-.31)
 }
 // G0-17 と G1-05。橙のゾウは捕虫袋の横、脚の下に黒と金の台、細い支柱が渡る。
 {
  const {Q,mark,stem,band,floral}=screenArt(-3.567,48.181,.874,1.022)
  const ochre=0xd9853b
  for(const s of [-1,1]){
   stem([s*.366,-.847],[s*.366,1.294],0x8f5024,.017,.056)
   band([[s*.414,.163,.093],[s*.434,.294,.066],[s*.411,.753,.101],[s*.393,.932,.138]],ochre)
  }
  band([[-.107,.574,.39],[-.088,.724,.509],[-.079,1.015,.564],[-.054,1.265,.487],[.15,1.38,.223],[.18,1.416,.128]],ochre)
  band([[.847,.334,.013],[.81,.416,.047],[.644,.629,.071],[.591,.866,.079],[.539,1.113,.146],[.483,1.274,.112],[.392,1.311,.064]],ochre)
  band([[.039,.014,.66],[.036,.101,.69],[.028,.142,.655],[.033,.177,.377]],0x331720)
  for(const h of [.021,.156])stem([-.628,h],[.672,h],goldInk,.007)
  stem([-.649,1.015],[.593,1.015],0xc8a65a,.007,.049)
  for(let i=0;i<14;i++){
   const u=-.593+.089*i
   mark(u,.08,.012,.035,.044,i%2?0xf5ab48:0xe2e9b6,i%2?-.761:.76)
   const a=i*2.4
   floral(u,.735+.158*(1.+cos(a)),.089+.11*cos(a*.463)**2,.67*sin(a))
   if(i<12)floral(u+.035,1.093+.04*sin(a),.102+.073*rnd(),-.584*cos(a*2.87))
  }
  for(let i=0;i<6;i++)floral(i%2?.39:-.417,.239+.16*i,.136+.039*cos(i),.42*cos(i*2.41))
  // 丸い黒縁の花と青い葉、縦の朱の炎形。
  for(const [u,v,r] of [[-.322,.843,.065],[-.082,.788,.048],[.336,1.144,.058],[.214,1.296,.046]]){
   for(let i=0;i<7;i++){
    const a=i*TAU/7
    mark(u+r*cos(a),v+r*sin(a),.02,.041,.034,i%2?0xb03925:0xb93232,PI/2+a,7)
   }
   mark(u,v,.026,.026,.035,0xfde5a3)
  }
  for(let i=0;i<5;i++){
   const a=i*.67-.9
   mark(.374+.064*sin(a),.747+.066*cos(a),.019,.115,.031,i%2?0xc73b2c:0xf74e1a,-a,8)
  }
  mark(.604,1.072,.025,.023,.032,0x2a2324)
  mark(.605,1.075,.009,.009,.036,cream)
  mark(.598,.799,.021,.142,.036,0xf3d9ad,.973)
  mark(.477,.981,.114,.072,.035,redInk,-.51)
  for(let i=0;i<9;i++)mark(.49+.075*sin(i*2.4),.986+.053*cos(i*2.4),.012,.031,.04,goldInk,i*2.4)
 }
 // G1-08・G1-10。コムダの後ろの葉と、岩肌の縁に回り込む下草。
 for(const [x,z,h] of [[5.426,43.99,3.18],[5.37,44.42,3.14],[5.18,44.82,3.56],[5.04,42.71,3.011],[4.84,41.85,2.05],[3.608,39.447,3.319],[4.06,39.52,2.304],[.532,40.02,1.935],[-4.38,49.63,3.23],[-4.62,48.11,2.876]]){
  const pt=t=>[x+.068*cos(17*t),.032+t*h,z+.069*sin(15*t)]
  chain(sample(9,pt),(p,q,j)=>{
   tube(p,q,.011,0x575032,8,3,.009)
   for(let i=0;i<4;i++){
    const a=j*2.39+i*1.57,l=.271+.118*rnd()
    blade(q,a,l,.104,.113+l*.39,l*1.124,pick(foliage),i===0?29:7,3)
   }
  })
  tuft(pt(.033),.803,9)
 }
 // 足元から立ち上がる粗い岩と薄い石肌の断面。上階の空間は遮らない。
 for(let i=-1;i<=1;i++){
  const side=cliff(2.713+i*.403,-.039,6.033)
  rock(side,.592,2.84+.74*rnd(),.491)
 }
 const rimFoot=cliff(2.704,-.02,6.19)
 for(let i=0;i<4;i++)tuft(pole(rimFoot[0],rimFoot[2],i*2.37,.443,.74),.867,10)
 // G0-17、F2-05。細幹は袋の後ろに通す。岩の両脇には小さな葉が張り出す。
 for(let j=0;j<3;j++){
  const x=-3.194-.088*j,z=47.459+.124*j
  const a=[x,.038,z],b=at(a,1.23)
  tube(a,b,.034,0x796040,8,5,.026)
  for(let i=0;i<3;i++){
   const e=pole(x,z,i*2.39+j,.437,2.41+.398*i)
   tube(b,e,.023,0x765438,8,4,.007)
   for(let m=0;m<8;m++){
    const pt=b.map((v,k)=>v+(e[k]-v)*(.465+.076*m))
    blade(pt,m*2.399,.186,.038,.121,.114,pick(crown),7,2)
   }
  }
  tuft(at(a,.568),.726,8)
 }
 for(const [x,y,z] of [[-3.328,1.071,43.983],[-3.458,.446,44.515],[-1.568,.872,43.953],[-1.711,1.28,43.877],[-2.944,2.353,43.701],[-1.915,2.327,43.541]]){
  for(let i=0;i<12;i++){
   const a=(i-6)*.213,extend=.269+.128*rnd(),fall=.24+.301*rnd()
   const curve=t=>pole(x,z-.163,a,t*extend,y+t*.373-t*t*fall*1.33)
   chain(sample(5,curve),(p,q)=>tube(p,q,.003,0x487439,7,3,.002))
   for(let j=0;j<7;j++){
    const v=curve(.238+.117*j)
    for(const side of [-1,1])branch(v,.098-.004*j,a+side*1.23,7,crown)
   }
  }
 }
 seed=underSeed
 // 透光屋根。12187〜12192の勾配を保ち、母屋は棟から左右へ折る。
 const ridge=(t,u)=>[-.86-.12*t+u*(6.68-6.24*t),10.17+.04*t-.137*abs(u)*(1.-t),41.23+t*17.52-.05*u*(1.-t)]
 for(let j=0;j<=12;j++)for(const d of [-1,1])tube(ridge(j/12,0),ridge(j/12,d),.082,cream,0,4)
 for(let j=-5;j<=5;j++)tube(ridge(0,j*.2),ridge(1,j*.2),j%5===0?.078:.034,steel,0,4)
 // 回廊の天井に続く幕板と縦の見切り。

 flush('木道・擬岩と滝・植栽'+clumps+'群')

 // F5-02とF2-05。岩の背後に見える縦リブと折れ曲がる上縁。
 for(let i=-15;i<=15;i++){
  const a=i*.0403
  const fold=(d,r,y)=>polar(a+d,r,y)
  const col=0xddc9ac
  const shape=(d,r,y)=>[fold(d,r,y),fold(-d,r,y)]
  for(const side of [-1,1]){
   const u=side*.008
   F(col,[fold(u,6.15,4.31),fold(u,6.281,4.31),fold(u,6.281,7.958),fold(u,6.15,8.144)],3)
   F(col,[fold(u,6.281,7.958),fold(u,6.15,8.144),fold(u,5.79,8.151),fold(u,5.79,8.08)],3)
  }
  F(0xbba98a,[...shape(.02035,6.172,4.31),...shape(-.02035,6.172,8.057)],3,1,5)
  F(0xead6b8,[...shape(.008,6.281,4.31),...shape(-.008,6.281,7.958)],3,1,5)
  F(0xddc9ac,[...shape(.008,6.281,7.958),...shape(-.008,5.79,8.08)],3)
 }
 // 没入室と螺旋通路。投映は協会32秒の海中、未来展示は映像2020秒の青い都市模型を参照した静止構図。
 const circle=sample(112,t=>TAU*t-PI)
 // 斜めの出入口は円周に接する木床と重なる。両階の継ぎ目を少し下げて張る。
 for(const t of [.4,-.265]){
  const reach=t>0?6.93:7.87
  F(0xb68e6c,[polar(t-.146,5.82,lo-.007),polar(t+.146,5.82,lo-.007),polar(t+.146,reach,lo-.007),polar(t-.146,reach,lo-.007)],1,10,2)
 }
 floor(5.31,33.16,2.57,1.64,hi-.009,0xd0a579,1)
 floor(-1.13,50.37,1.53,1.37,lo-.007,0xc99976,1)
 disk(cx,cz,5.98,lo-.002,0x80bccb,13,84)
 disk(cx,cz,6,3.93,0x11121a,0,64)
 disk(cx,cz,6.17,hi-.003,0x152033,0,80)
 disk(cx,cz,6.21,8.12,0x090c16,0,60)
 cyl(cx,cz,3.52,hi,.37,0x121931,0,60)
 disk(cx,cz,3.45,hi+.38,0x447eff,14,82)
 ring(cx,cz,hi+.044,3.55,0x2889ff,.042,4,72)
 chain(circle,(a,b,i)=>{
  const t=(a+b)*.5
  const bottom=abs(t-.4)<.18||abs(t+.265)<.174?2.75:lo
  const pa=polar(a,5.97,bottom),pb=polar(b,5.97,bottom)
  F(cream,[pa,pb,top(pb,3.93),top(pa,3.93)],12,1,1,[[a/TAU,0],[b/TAU,0],[b/TAU,1],[a/TAU,1]])
  wall(polar(a,6,3.92),polar(b,6,3.92),3.926,hi,0x473d34)
  const open=abs(t+1.57)<.2||abs(t)>2.89
  wall(polar(a,6.13,hi),polar(b,6.13,hi),open?7.22:hi,8.15,0x172343,23)
  if(i%4===1){
   const q=polar(a,5.42,7.87),m=polar(a+.13,2.03,7.95)
   tube(m,q,.014,0x418efa,4,4);tube(polar(a-.24,.8,8),m,.014,0x418efa,4,4)
   tube(polar(a,5.43,3.93),polar(a,5.29,3.65),.092,coal)
  }
 })
 const [inner,outer]=ribbon(slope,1.229,1,0xd3a47d)
 for(const [j,side] of [outer,inner].entries())chain(side,(a,b,i)=>{
  // 降り口へつながる右舷で開く。上階の橋の直下は天井を橋の下面に留める。
  const ceiling=p=>p[1]<2.4?min(p[1]+2.95,hi-.072):p[1]+2.75
  if(j===1&&i<=5)return
  if(i<105)F(0x171419,[a,b,top(b,ceiling(b)),top(a,ceiling(a))])
  if(!j)return
  tube(at(a,.89),at(b,.89),.038,0xcb966d,0,5)
  if(i%4===0)tube(at(a,.89),at(a,.72),.022,steel,5,4)
 })
 chain(slope,(p,q,i)=>{
  const a=outer[i-1],b=outer[i],u=inner[i-1],v=inner[i]
  const cover=i=>i[1]<2.4?min(i[1]+2.95,hi-.072):i[1]+2.75
  if(i<104)F(0x88624b,[top(a,cover(a)),top(b,cover(b)),top(v,cover(v)),top(u,cover(u))])
  if(i%5!==2||i>99||i<5)return
  const t=-.24-4.54*i/106,y=p[1]
  for(const s of [-1,1]){
   if(i===7&&s<0){
    // 題は平らな1面で、曲がった壁に中央を触れさせる。
    const e=.69/6.3,m=-.24-4.54*7.7/106,a=polar(m-e,6.357,0),b=polar(m+e,6.357,0)
    F(0xffffff,[top(a,y+2.17),top(b,y+2.17),top(b,y+1.695),top(a,y+1.695)],16,1,1,[[0,.873],[.18164,.873],[.18164,.998],[0,.998]])
    continue
   }
   const r=7.49+s*1.19,post=(dt,dy,dx=.0)=>polar(t+dt/r,r-s*dx,y+dy)
   const sign=(w,h,Y,c,dx,k)=>wall(post(-w/2,0,dx),post(w/2,0,dx),y+Y,y+Y+h,c,k)
   sign(.558,.804,1.25,0x0d0c0c,.021)
   sign(.521,.763,1.27,0x505059,.028,18)
   // 肖像の明暗、帽子と肩の輪郭。個人の同定は未了。
   let layer=.04
   const piece=(pts,c)=>{
    layer+=.002
    F(c,pts.map(([x,h])=>post(x,h,layer)))
   }
   piece([[-.242,1.28],[-.226,1.42],[0,1.57],[.23,1.44],[.24,1.28]],0x25242c)
   piece([[-.107,1.81],[-.092,1.59],[0,1.51],[.114,1.62],[.108,1.83]],0xeee6db)
   piece([[0,1.51],[.114,1.62],[.108,1.83],[-.036,1.78]],0x948b80)
   piece([[-.156,1.78],[-.107,1.93],[.084,1.972],[.176,1.8]],i%3?0xd9d5c8:0x222229)
   piece([[-.092,1.488],[-.038,1.536],[0,1.485],[.062,1.543],[.114,1.47],[.062,1.34]],0xaca8a2)
   for(const side of [-1,1]){
    const k=side*.054
    piece([[k-.033,1.714],[k,1.73],[k+.033,1.719],[k+.012,1.696]],0x514c49)
    piece([[side*.024,1.479],[side*.117,1.503],[side*.08,1.432]],0x555251)
   }
   piece([[-.012,1.698],[.021,1.65],[-.013,1.64]],0x746d67)
   piece([[-.054,1.608],[.04,1.61],[0,1.594]],0x706861)
   tube(post(0,cover(p)-y-.014,.38),post(0,cover(p)-y-.165,.24),.052,coal)
   disk(...[post(0,0,.24)[0],post(0,0,.24)[2],.041,cover(p)-.17,amber,4,8])
  }
 })
 flush('海中映像と肖像の坂・未来展示')
 const [bal,side]=ribbon(gallery,1.08,1,0xdcb281,2)
 const cases=[]
 chain(gallery,(a,b,i)=>{
  const l=bal[i-1],r=bal[i],u=side[i-1],v=side[i]
  F(0xc2986e,[top(l,7.765),top(r,7.765),top(v,7.765),top(u,7.765)],1,1,.51)
  if(u[2]>=52.2&&u[2]<55.48){
   wall(u,v,hi,7.76,cream,3,2.7,3.4)
   tube(at(u,.069),at(v,.069),.026,amber,4,4)
  }else if(u[2]>=55.48&&i%3===0){
   tube(u,top(u,7.76),.058,cream,0,5)
  }
  if(u[2]<52.2&&i<97){
   wall(u,v,hi,7.76,cream,3,2.7,3.4)
   tube(at(u,.069),at(v,.069),.026,amber,4,4)
   if(i%4===2&&i>3&&i<94){
    const dx=b[0]-a[0],dz=b[2]-a[2],t=atan2(dx,dz)
    const point=(x,y,s)=>[u[0]+x*sin(t)-s*cos(t),hi+y,u[2]+x*cos(t)+s*sin(t)]
    const slab=(w,h,y,s,c,k=0)=>wall(point(-w/2,0,s),point(w/2,0,s),hi+y,hi+y+h,c,k)
    slab(.83,1.96,.47,.093,0x312e31)
    slab(.748,1.75,.56,.102,0x9daac1,18)
    slab(.693,.024,2.28,.117,0xe8f5ff,4)
    const named=[14,18,22,26].indexOf(i)
    slab(.676,named<0?.125:.232,2.04,.127,coal)
    if(named>=0)plaque(point(-.312,0,.131),point(.312,0,.131),hi+2.051,hi+2.261,3+(named>>1),named%2)
    if(i===6)plaque(point(-.312,0,.131),point(.312,0,.131),hi+2.053,hi+2.169,1,0)
    if(i===10)plaque(point(-.312,0,.131),point(.312,0,.131),hi+2.053,hi+2.169,1,1)
    slab(.704,.018,.82,.13,0xdff7ff,4)
    for(const s of [-1,1]){
     const tip=x=>point(s*(.102+.027*cos(x*5+i*.182)),.86+x*1.06,.142)
     if(i===6){
      tube(point(.086,.84,.14),point(.086,1.62,.14),.018,0x543221,0,6)
      for(const t of [-1,1]){
       const start=point(.086,1.62,.14),end=point(.086+t*.055,1.87,.14)
       tube(start,end,.013,steel,5,4,.004)
       tube(point(-.101,.97,.14),point(-.101+t*.043,1.27,.14),.018,timber,3,5)
      }
      break
     }
     if(i===10){
      const handle=point(s*.086,1.81,.142)
      tube(handle,point(s*.072,1.923,.14),.027,coal,5,6)
      tube(point(s*.072,1.923,.14),point(s*.01,1.925,.14),.036,0x826955,5,5)
      const blade=(t,r)=>point(s*(.086+.073*t*t+r),1.81-.95*t,.142)
      for(let j=0;j<12;j++){
       const b=j/12,a=(j+1)/12,w=s<0?.034:.024,c=s<0?(j%2?0x403629:0x756041):0x857669
       F(c,[blade(a,-w),blade(a,w),blade(b,w),blade(b,-w)],5)
      }
      continue
     }
     chain(sample(8,tip),(a,b,j)=>tube(a,b,j<7?.024:.043,s===1?0x875b38:0x5d626d,5,5))
     tube(tip(.78),point(.17*s,1.74,.14),.012,amber,5)
    }
    // 題と本文の読めない札は、線で代用しない（未確認）。乱数の順は前の版と同じに保つ。
    if(i>10)for(let j=0;j<3;j++)rnd()
    slab(.61,.157,.61,.135,0xdce1e6)
    for(let j=0;j<5;j++)rnd()
    cases.push(i)
   }
  }
  if(i%5===0)disk(b[0],b[2],.076,7.739,0xffefd5,4,9)
 })
 for(const [a,b] of [[[-4.92,0,55.78],[-.98,0,62.56]],[[-.98,0,62.56],[3.25,0,55.38]]]){
  const p=[cx,hi-.014,53.21]
  F(0xd7ab79,[top(a,p[1]),top(b,p[1]),p],2)
  F(0xb78359,[top(a,7.77),top(b,7.77),top(p,7.77)],2)
 }
 for(let i=2;i<bal.length-3;i++){
  const a=bal[i-1],b=bal[i],l=side[i-1],r=side[i]
  wall(a,b,hi-.19,hi-.03,0xd2be99,3,3,1)
  wall(a,b,7.75,8.13,cream)
  F(0x8e7350,[top(a,hi-.18),top(b,hi-.18),top(r,hi-.18),top(l,hi-.18)],3)
  if(a[2]>41.6&&a[2]<50.18&&b[2]<50.18){
   // F5-02、F2-22。回廊の下の丸い吹出口、天井の黒いレールと投光器。
   const sign=a[0]<cx?1:-1
   const atWall=(t,dx,y)=>[a[0]+t*(b[0]-a[0])+sign*dx,y,a[2]+t*(b[2]-a[2])]
   wall(a,b,3.731,4.112,0xe8e1d0)
   if(i%2===0){
    const q=atWall(.52,.012,3.915)
    tube(atWall(.52,-.034,3.915),q,.129,0x564f42,5,16,.136)
    const ring=(a,r,offset)=>[q[0]+sign*offset,q[1]+r*sin(a),q[2]+r*cos(a)]
    for(let j=0;j<14;j++){
     const a=j*TAU/14,b=(j+1)*TAU/14
     F(0xd6cec0,[ring(a,.135,0),ring(b,.135,0),ring(b,.102,.021),ring(a,.102,.021)],5)
     F(0x171619,[ring(a,.102,.021),ring(b,.102,.021),ring(0,0,.019)])
    }
   }
   if(i%6===2){
    tube(atWall(-.04,-.243,7.674),atWall(1,-.243,7.674),.026,coal,0,4)
    for(const t of [.147,.46,.782]){
     const from=atWall(t,-.241,7.681),to=atWall(t,-.106,7.511)
     tube(from,to,.051,coal,0,8,.072)
     tube(to,atWall(t,-.1,7.493),.064,0xfff5d6,4,8)
    }
   }
   const q=a.map((v,k)=>v+(l[k]-v)*.611)
   const end=b.map((v,k)=>v+(r[k]-v)*.611)
   wall(q,end,.024,hi-.18,0x39403a,8,4.8,3.85)
   tube(top(q,.06),top(q,hi-.16),.066,0x4c5147,33,6)
  }
  if(i%2===0&&a[2]>41.36&&a[2]<51.52){
   const t=(a[2]-41.23)/17.52
   const r=ridge(t,a[0]<-.9?-1:1)
   tube(top(l,7.76),top(l,9.47),.096,0xa06e43,3,4)
   tube(top(l,9.47),r,.094,0xbb8159,3,4)
  }
 }
 flush('ガラス越しの回廊と陳列ケース'+cases.length+'組')
 for(const [a,b] of [[[-4.92,0,55.78],[-.98,0,62.56]],[[-.98,0,62.56],[3.25,0,55.38]]])wall(a,b,4.274,7.775,0x6495ad,20)
 chain(bal,(a,b)=>F(0xb0cccd,[at(a,.6),at(b,.6),at(b,1.024),at(a,1.024)],20))
 if(base.geometry.attributes?.position){
  const g=base.geometry,p=g.attributes.position
  for(let i=12187;i<=12192;i++)F(0x9caeaa,[0,1,2].map(j=>{
   const m=g.index.getX(i*3+j),[x,z]=local(p.getX(m),p.getZ(m))
   return [x,p.getY(m),z]
  }),20)
 }
 flush('舳先のガラスと吹抜けの柵',true)

 // 布の展示台。棚から垂れる一枚を折れ線に沿ってつなぎ、天井の光の輪は奥へ小さくずらす。
 floor(-5.68,15.39,11.38,9.1,hi,0xd9c5b6,2)
 floor(-2.56,24.46,3.31,3.12,hi,0xd7b482,2)
 for(const x of [-2.56,.75])back(x,24.49,x,27.35,hi,7.98,0xc8a577,3,21,3)
 for(const s of [-1,1]){
  back(s*5.68,15.39,s*5.68,24.49,hi,8.31,0xfff0e6)
  back(s*1.2,15.39,s*5.68,15.39,hi,8.31,0xc49c8c)
 }
 back(-5.68,24.49,-2.56,24.49,hi,8.31,0xfff0e6)
 back(.75,24.49,5.68,24.49,hi,8.31,0xfff0e6)
 floor(-5.68,15.35,11.39,9.22,8.3,0x938d89,4)
 for(let j=0;j<6;j++){
  const r=1.05+.71*j
  ring(-.5,19.74+.045*j,7.54+j*.119,r,0xfff1da,.04,4,48)
  chain(sample(48,t=>pole(-.5,19.74+.045*j,t*TAU,r,0)),(a,b)=>wall(a,b,7.56+.119*j,7.72+.119*j,0xf2ddd0))
 }
 // 三角錐の各面を中点で四つに分け、灰青・濃灰・黄の布を張り、木の細枠と空いた面を残す。頂部は約2.7m。
 const apex=[-.28,hi+2.7,19.7],tri=sample(3,t=>pole(-.25,19.7,t*TAU,1.4,hi)),half=(a,b)=>a.map((v,i)=>(v+b[i])/2)
 chain(tri,(a,b,i)=>{
  const m=half(a,b),p=half(a,apex),q=half(b,apex)
  for(const [u,v] of [[a,b],[a,apex],[m,p],[p,q],[q,m]])tube(u,v,.026,0xc8a678,3,5)
  F([0xa9b1b7,0x99a2aa,0xb4b7b5][i-1],[p,q,apex]);F([0x59616c,0x9a9fa1,0xd8bd84][i-1],[a,m,p]);if(i!==2)F([0x8b939b,0,0xc9b78e][i-1],[p,m,q])
 })
 for(let i=0;i<6;i++){
  const s=i>2?-1:1,z=17.39+i%3*2.31
  back(s*5.66,z-.69,s*5.66,z+.69,hi,hi+3.6,0xc49c8c)
  back(s*5.61,z+.685,s*5.61,z+1.625,hi+1.05,hi+3,[0x294365,0x60777c,0x314d5f][i%3],18)
  for(const j of [.685,1.625])back(s*5.63,z+j-.02,s*5.63,z+j+.02,hi+1.03,hi+3.02,coal)
  for(const j of [-1,1])tube([s*4.69,hi,z+j*.56],[s*4.69,hi+2.62,z+j*.56],.031,honey,5)
  tube([s*4.69,hi+2.61,z-.56],[s*4.69,hi+2.61,z+.56],.032,honey,5)
  const drape=[[4.69,2.61],[4.68,2.18],[4.68,1.39],[4.62,1.1],[4.23,.79],[4.03,.62],[3.98,.14]]
  chain(drape,([x,y],[u,v])=>F([0x724542,0x835739,0x394359,0x513741][i%4],[[s*x,hi+y,z-.46],[s*x,hi+y,z+.46],[s*u,hi+v,z+.46],[s*u,hi+v,z-.46]],11,6,6*hypot(x-u,y-v)))
 }
 for(let i=0;i<40;i++){
  const p=pole(3,22.85,i*.089,1,hi)
  cyl(p[0],p[2],.059,hi,.46,honey,3,5)
 }
 // 客席は両脇と中央通路を空ける。
 const stage=hi-1.62
 floor(-5.8,3,11.6,12.4,stage,0x292531)
 floor(-5.8,13.4,11.6,2,hi,0x292531)
 for(const x of [-5.8,4.68]){
  floor(x,3,1.12,10.4,hi,0x292531)
  const b=x<0?x+1.12:x
  back(b,3,b,13.4,stage,hi,0x372f36)
 }
 for(let j=0;j<18;j++){
  const z=6.68+j*6.72/18,y=stage+j*.09
  floor(-.48,z,.96,6.72/18,y,0x3a3435)
  back(-.48,z+6.72/18,.48,z+6.72/18,y,y+.09,0xb79971)
  back(-.48,z+.004,.48,z+.004,y-.012,y,0xfff4df,4)
 }
 floor(-5.8,3,11.6,12.4,11.45,0x0e1016)
 for(const s of [-1,1]){
  if(s<0)back(-5.8,3,-5.8,15.4,hi,11.45,0x17151c)
  else {
   back(5.8,3,5.8,10,hi,11.45,0x17151c)
   back(5.8,11.51,5.8,15.4,hi,11.45,0x17151c)
   back(5.8,10,5.8,11.51,7.14,11.45,0x17151c)
  }
  back(1.2*s,15.36,5.8*s,15.36,hi,11.45,0x1a1518)
 }
 back(-5.8,3,5.8,3,stage,11.45,0x151319)
 back(-5.32,3.04,5.32,3.04,stage+.47,stage+6.39,cream,15)
 for(let j=0;j<9;j++){
  const z=6.68+j*6.72/9,y=stage+.37+j*.189
  for(const s of [-1,1]){
   const x=s===1?.48:-4.68
   floor(x,z,4.2,6.72/9,y,0xb7a899,3)
   back(x,z,x+4.2,z,stage,y,0x5d4331,3,16,.33)
   back(x,z-.006,x+4.2,z,y-.068,y-.046,0xffedc3,4)
   back(x,z+6.72/9,x+4.2,z+6.72/9,stage,y,0x373339)
   for(const t of [x,x+4.2])back(t,z,t,z+6.72/9,stage,y,0x6b4e3a)
  }
  for(let i=0;i<5;i++)disk(-4.4+i*2.2,z,.045,11.428,0x737987,4,6)
 }
 flush('織物と階段客席')
 // 下降階段、木の手摺と吊り籠。壁面の影絵人形は輪郭の確認できる範囲。
 floor(5.6,9.86,2.42,1.14,hi,0x957255,2)
 back(5.6,9.86,8.03,9.86,hi,8.4,cream)
 back(8.03,9.86,8.03,17.52,lo,8.4,cream)
 back(5.826,11.51,5.826,17.53,lo,8.4,cream)
 for(let j=0;j<26;j++){
  const z=11+j*.25,y=stairs(z)
  floor(5.81,z,2.23,.25,y,0xb48961,2)
  back(5.81,z+.25,8.03,z+.25,y-.163,y,coal)
  back(5.81,z+.252,8.03,z+.252,y-.026,y,amber,4)
  if(j%3===0&&j>0){
   const t=y+1.34
   const cut=(a,b,d=0)=>[7.936+d,t+b,z+a],c=j%2?0x73432c:0x593b29
   const silhouette=(points,color,k=0)=>F(color,points.map(([a,b])=>cut(a,b)),k,3,2)
   tube(cut(0,-.62,.018),cut(0,.34,.018),.01,coal)
   silhouette([[-.16,-.25],[-.174,-.14],[-.052,.01],[.057,-.01],[.165,-.215]],c,11)
   silhouette([[-.052,.01],[-.103,.157],[.014,.207],[.092,.151],[.057,-.01]],c)
   silhouette([[-.033,.187],[-.077,.29],[.074,.274],[.079,.213],[.031,.165]],0xaf7741)
   silhouette([[.049,.25],[.16,.211],[.071,.212]],0xaf7741)
   silhouette([[-.077,.29],[-.135,.34],[-.103,.449+j%2*.05],[.086,.26]],c,11)
   tube(cut(.044,.243,-.008),cut(.051,.242,-.008),.007,coal)
   for(const s of [-1,1]){
    const elbow=cut(.166*s,.049),hand=cut(.209*s+.046,-.045+.103*s*(j%2))
    tube(cut(.062*s,.148),elbow,.024,c,0,5,.015)
    tube(elbow,hand,.015,c)
    tube(hand,at(hand,-.46),.007,coal)
    tube(cut(.069*s,-.218),cut(.113*s,-.34),.019,c)
    tube(cut(.113*s,-.34),cut(.113*s+.065,-.34),.014,c)
   }
  }
 }
 tube([5.92,hi+.91,11.44],[5.92,lo+.86,17.67],.038,honey,3,6)
 back(5.79,14.21,8.04,14.21,5.1,8.31,cream)
 back(6.19,14.195,7.65,14.195,5.33,6.17,0x914424,11,9,5)
 back(5.79,17.52,8.04,17.52,2.55,8.31,cream)
 back(6.65,17.49,7.22,17.49,3.18,4.05,0xb57442,11,6,7)
 // 協会の360°映像175秒。縦長の画面は階段を下りた正面の白い壁にある。入替展示の奥の壁には写らない。
 back(6.79,18.768,7.99,18.768,.81,2.87,coal)
 back(6.86,18.756,7.92,18.756,.92,2.78,0x79bada,18)

 floor(5.81,10.1,2.2,7.3,8.35,cream)
 function pendant(x,z,y,ceiling,r){
  tube([x,ceiling,z],[x,y,z],.007,coal,0,3)
  oval([x,y,z],r*.32,r*.52,r*.32,0xffe7ab,4)
  for(let i=0;i<4;i++){
   const shape=[.49,.92,1,.77,.4]
   tube([x,y+r*(i*.64-1.28),z],[x,y+r*((i+1)*.64-1.28),z],r*shape[i],0xbe8146,10,10,r*shape[i+1])
  }
  disk(x,z,r*.47,y-r*1.283,0xffe9bc,4,12)
 }
 for(let j=0;j<10;j++)pendant(6.4+.92*rnd(),12.7+j*.45,6.92+rnd()*.75,8.35,.19+.135*rnd())
 flush('影絵の階段')
 // 飲食室。外側の二列の卓と黒いカウンター、編み上げた支柱と連続する天井照明。
 // 階段直下で船体が一度狭くなる。外壁の段と同じ位置で飲食室の幅を折る。
 floor(-8.68,15.65,14.48,8.88,lo,0xd3c0ab,2)
 floor(5.8,15.65,2.23,3.13,lo,0xd3c0ab,2)
 floor(-8.68,15.65,14.48,8.88,4.02,cream)
 floor(5.8,17.52,2.23,1.26,4.02,cream)
 for(const y of [lo,4.02])F(y===lo?0xd3c0ab:cream,[[5.8,y,18.78],[6.78,y,18.78],[7.94,y,24.53],[5.8,y,24.53]],y===lo?2:0)
 back(-8.67,15.65,5.8,15.65,lo,4.02,0xb99572,3,190,4)
 back(8.02,17.53,8.02,18.78,lo,4.02,0x9a7a56,3,16,4)
 back(8.02,18.78,6.78,18.78,lo,4.02,cream)
 back(-8.67,15.65,-8.67,22.93,lo,4.02,0xc9a782,3,91,4)
 back(-8.49,24.08,-8.03,24.53,lo,4.02,cream)
 // 右奥の u2.7 から先と外壁の斜めの面は、入替展示の一角として下で張る。
 back(-8.03,24.53,2.7,24.53,lo,4.02,0xba986e,3,134.377,4)
 back(-2.31,15.69,1.93,15.69,.64,3.08,coal)
 F(cream,[[-2.24,3.01,15.713],[1.86,3.01,15.713],[1.86,.71,15.713],[-2.24,.71,15.713]],16,1,1,[[0,1],[.478,1],[.478,1.499],[0,1.499]])
 for(const x of [-2.61,1.99])back(x,15.74,x+.2,15.74,2.43,2.96,coal)
 for(const x of [-4.87,-4.25]){
  back(x,15.684,x+.614,15.684,lo,2.53,0x775038,3,4,1)
  back(x+.17,15.698,x+.42,15.698,1.04,2.28,0x38291e,5)
 }
 // 飲食5424と照明事例。段ごとに一つ外へ広がる籐の輪と天井に向けて放射状に入る骨。
 for(const [x,z] of [[-6.62,18.71],[4.87,19.71]]){
  const radii=[.453,.508,.564,.611,.669,.72,.781,.971,1.228,1.537,1.931,2.308,2.715]
  const point=(a,r,y)=>{
   const u=x+r*sin(a),d=z+r*cos(a)
   return [max(-8.64,min(u,d<18.78?7.98:6.74+.202*(d-18.78))),y,d]
  }
  for(let j=0;j<radii.length;j++){
   const r=radii[j],y=lo+j*.301
   const profile=[[r-.041,y],[r,y+.048],[r+.023,y+.27],[radii[j+1]||r+.02,y+.301]]
   const cols=Math.round(TAU*r/.023)
   for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+1)/32
    for(let t=0;t<3;t++){
     const [r0,h0]=profile[t],[r1,h1]=profile[t+1]
     F(0xce9956,[point(a,r0,h0),point(b,r0,h0),point(b,r1,h1),point(a,r1,h1)],32,1,1,[[cols*i/32,h0*41],[cols*(i+1)/32,h0*41],[cols*(i+1)/32,h1*41],[cols*i/32,h1*41]])
    }
    if(j>=8&&i%4===0)tube(point(a,r-.018,y),point(a,profile[3][0],y+.305),.011,0xb5956b,3,5)
    if(j)tube(point(a,r-.012,y),point(b,r-.012,y),.017,0xcaa572,3,4)
   }
  }
 }
 // 客席写真の映像上の籐の帯、細い間接光と壁面の見切り。
 back(-8.65,15.69,5.78,15.69,3.108,3.91,0xd1b582,32,514,34)
 back(-8.65,15.712,5.78,15.712,3.91,3.939,0xfff2d8,4)
 back(-8.66,15.681,5.77,15.681,lo,.19,0xe5ded0)
 // 静止写真で照合した映像側の籠と天井の細灯。柱に向かう範囲の照明は柱の外へ寄せる。
 for(let i=0;i<24;i++)pendant(-4.13+i*.306,16.19+.19*sin(i*2.4),3.06+rnd()*.56,4.03,.153+.119*rnd())
 for(const z of [17.54,21.42])for(let j=0;j<8;j++){
  const x=-4.17+j*1.04
  if(hypot(x-4.87,z-19.71)<2.92||hypot(x+6.62,z-18.71)<2.92)continue
  cyl(x,z,.064,3.994,.024,0x786448,5,9)
  disk(x,z,.049,3.992,0xfff7e6,4,9)
 }
 for(let i=0;i<4;i++)chain(sample(28,t=>[-3.14+6.28*t,3.806+i*.043,22.77+.31*i+.41*cos(t*PI)]),(a,b)=>tube(a,b,.097,0xfff7ee,4,8))
 for(const [i,[x,z]] of tables.entries()){
  cyl(x,z,.467,lo+.712,.052,0xd9b384,3,24)
  cyl(x,z,.357,lo+.652,.061,0xbf965e,3,16)
  // F5-13。丸卓は一本脚と十字脚、天板は木口を一段下げる。
  cyl(x,z,.073,lo+.052,.606,0xc7a574,3,12)
  for(const a of [-1,1])for(const b of [-1,1])tube([x+.252*a,lo+.034,z+.252*b],[x,lo+.061,z],.041,0xb9986c,3,4,.061)
  const seats=i===0||i===4?[0,PI/2,PI]:[0,PI/2,PI,1.5*PI]
  for(const ang of seats){
   const s=sin(ang),c=cos(ang)
   const pt=(u,y,v)=>[x+s*(v+.601)+c*u,lo+y,z+c*(v+.601)-s*u]
   // 茶灰色の布張り角丸座面。後脚から木の曲面の背へつなげる。
   for(const a of [-1,1])for(const b of [-1,1])tube(pt(.178*a,0,.183*b),pt(.143*a,.424,.144*b),.021,honey,3,5,.028)
   const cushion=(a,y,r)=>pt(r*Math.sign(cos(a))*Math.pow(abs(cos(a)),.61),y,r*Math.sign(sin(a))*Math.pow(abs(sin(a)),.61))
   for(let j=0;j<12;j++){
    const a=TAU*j/12,b=TAU*(j+1)/12
    F(0x70675d,[pt(0,.473,0),cushion(a,.461,.204),cushion(b,.461,.204)])
    F(0x53473e,[cushion(a,.409,.2),cushion(b,.409,.2),cushion(b,.461,.204),cushion(a,.461,.204)])
   }
   for(const j of [-1,1])tube(pt(.174*j,.412,.143),pt(.19*j,.797,.202),.022,honey,3,6)
   const bend=(t,y,r=0)=>pt(t*.219,y,.229-.062*t*t+r)
   for(let j=0;j<6;j++){
    const t=j/3-1,u=t+1/3
    for(const r of [-.017,.017])F(0xd1a575,[bend(t,.704,r),bend(u,.704,r),bend(u,.819,r),bend(t,.819,r)],3,.5,.2)
    F(0xdbb583,[bend(t,.819,-.017),bend(u,.819,-.017),bend(u,.819,.017),bend(t,.819,.017)],3)
   }
  }
 }
 back(-2.45,22.54,2.6,22.54,lo,1.1,coal,37,103,21)
 floor(-2.45,22.54,5.05,1.88,1.1,coal,5)
 back(-2.56,24.27,2.69,24.27,lo,3.42,0x2c2521,3,35,2)
 // 会期の黒い店台の細い照明、木の天板と展示窓の仕切り。
 for(const x of [-2.28,-.79,.68,2.14])back(x,23.82,x,24.27,1.16,3.21,0x423629,3)
 for(const x of [-2.408,2.52])tube([x,1.1,22.55],[x,3.38,22.55],.042,coal,3,5)
 for(let j=0;j<4;j++)back(-2.28,23.875,2.15,23.875,1.595+.48*j,1.614+.48*j,0xffe9ba,4)
 back(-2.46,22.511,2.61,22.511,1.04,1.112,0x846850,3,50,1)
 for(const x of [-2.46,2.55])back(x,22.54,x,24.31,lo,3.42,coal)
 floor(-2.48,22.37,5.14,1.98,3.41,coal)
 for(let j=0;j<4;j++){
  const y=1.16+j*.48
  if(j<3){
   floor(-2.28,23.9,1.343,.36,y,honey,3)
   floor(.94,23.9,1.2,.36,y,honey,3)
  }else floor(-2.28,23.9,4.42,.36,y,honey,3)
  for(let i=0;i<13;i++){
   const x=-2.14+i*.334,h=.17+rnd()*.119
   if(abs(x)<.87&&j<3){skip(1);continue}
   cyl(x,24.07,.084,y,h,pick([cream,0xd9c69a,0x769a63,0xa46138]),0,7)
   cyl(x,24.07,.085,y+h*.27,h*.34,i%3?0xebddbf:0x586851,0,7)
   cyl(x,24.07,.072,y+h,.025,0xab8e5e,5,7)
  }
 }
 // 8月撮影の四枚の後方は白く抜け、トレーと青い箱の列が見える。
 back(-.929,23.721,.939,23.721,1.11,2.631,0xf2f1ee,0)
 for(const x of [-.933,.945])back(x,23.713,x,24.25,1.11,2.63,0xd7d0bf,5)
 for(let j=0;j<3;j++){
  const x=-.325+.133*j
  back(x,23.614,x+.116,23.614,1.112,1.516,0x39436c,3)
  for(let i=0;i<4;i++)back(x+.023,23.613,x+.083-.004*i,23.613,1.403+i*.017,1.406+i*.017,0xb29b6e)
 }
 // 黒い台と、左右の高い二枚、中央の低い二枚。通路側から読める向きにそろえる。
 for(let j=0;j<4;j++){
  const x=.535-.276*j,h=1.12+(j===0||j===3?.064:0),d=22.62+.031*cos(j*2.1)
  const u=(514+j*128)/1024
  back(x-.134,d,x+.134,d,1.1,h,0x372a24)
  floor(x-.134,d-.014,.268,.166,h,0x352823)
  back(x-.134,d-.011,x+.134,d-.011,h,h+.386,0xb9ac95,5)
  F(0xffffff,[[x+.13,h+.38,d-.014],[x-.13,h+.38,d-.014],[x-.13,h+.006,d-.014],[x+.13,h+.006,d-.014]],16,1,1,[[u,522/512],[u+124/1024,522/512],[u+124/1024,703/512],[u,703/512]])
 }
 for(let j=0;j<6;j++)cyl(-1.89+j*.43,22.87,.121,1.1,.053,cream)
 for(const [i,[x,z,r]] of exhibits.entries()){
  const y=lo+.58+.11*(i%3)
  cyl(x,z,r,lo,y-lo,coal,0,22)
  if(i===1){
   const corners=[[x-.29,y+.024,z-.17],[x+.29,y+.024,z-.17],[x+.29,y+.024,z+.17],[x-.29,y+.024,z+.17]]
   F(0x79913b,corners,21)
   for(let j=0;j<2;j++){
    const u=x+.27*(j-.5)
    cyl(u,z+.034,.089,y+.024,.221,cream,0,12)
    cyl(u,z+.034,.091,y+.244,.013,0xc8a358,5,12)
    plaque([u+.074,0,z-.06],[u-.074,0,z-.06],y+.099,y+.175,2,1)
   }
   for(let j=0;j<3;j++){
    floor(x-.233+.16*j,z-.30,.119,.18,y+.057,0xf3e9d4)
    floor(x-.233+.16*j,z-.30,.119,.048,y+.058,0x498f80)
   }
  }else if(i===2){
   for(let j=0;j<4;j++){
    const w=y+.058*j,c=pick([0xaa6367,0x598b7e,0x38435b,0xb27958])
    floor(x-.224,z-.131,.448,.293,w+.056,c,11)
    back(x-.224,z-.131,x+.224,z-.131,w,w+.056,c,11,5,1)
    for(const s of [-1,1])back(x+s*.224,z-.131,x+s*.224,z+.162,w,w+.056,c,11,4,1)
   }
  }else for(let j=0;j<6;j++){
   const [u,,d]=pole(x,z,TAU*j/6,r*.53,y)
   cyl(u,d,.074,y,.126,0x573925,5,10)
   cyl(u,d,.077,y+.125,.018,0xc8a358,5,10)
   cyl(u,d,.075,y+.029,.054,0xf1d39c,0,10)
  }
 }
 // 白い服の掛け台は5427の写る入替展示へ移した。映像側の壁には同じ物の写真がない。
 // 移した台と服が使っていた乱数を進め、後ろの品物と鉢の並びを保つ。
 skip(9)
 for(const x of [-5.44]){
  const z=24.18
  for(const u of [x-.99,x+.99])tube([u,lo,z],[u,2.14,z],.026,coal)
  tube([x-1,2.14,z],[x+1,2.14,z],.025,coal)
  for(let i=0;i<5;i++){
   const u=x-.74+i*.36
   tube([u,2.14,z],[u,1.97,z],.011,steel,5)
   const c=pick([cream,coal,0x303653,0xa9754b])
   const shirt=(d,h,l=0)=>[u+d*.56+l*.829,h,z+d*.829-l*.56]
   for(const s of [-1,1]){
    tube(shirt(0,1.996),shirt(s*.274,1.863),.013,0x362522)
    F(c,[shirt(s*.06,1.948),shirt(s*.265,1.89),shirt(s*.344,1.708),shirt(s*.213,1.65)],0)
    F(c,[shirt(s*.224,1.681),shirt(s*.265,1.89),shirt(s*.059,1.948),shirt(0,1.893),shirt(0,1.687,.04)],0)
    F(c,[shirt(s*.224,1.681),shirt(0,1.687,.04),shirt(0,1.21,.03),shirt(s*.21,1.212)],0)
    tube(shirt(s*.06,1.95),shirt(0,1.89),.009,c)
   }
   if(i%2===0)for(let j=0;j<3;j++)tube(shirt(-.042,1.794-j*.021,.055),shirt(.068-j*.012,1.794-j*.021,.055),.004,0x9e917e,0,3)
  }
 }
 // 案内1のE、入替展示。右の階段を下りた側の外壁に大画面のくぼみがあり、奥に掛け台が二つ並ぶ。
 // 固定の造作は飲食5427（2025年5月21日撮影）、F5-11・12（4月21日撮影）、G1-22、追補5-04、散策映像3951秒に共通する物に限る。
 // 品物は5427の一回分だけを置く。手前の自転車は同じ時期の別角度がなく、向きも置かれ方も裏付けられないので作らない。
 {
  const rib=0xcfb286,skirt=0xe9e5dc,black=0x2c2a2c,lid=0x4c4c55,paper=0xf4f1ea,few=mobile?.6:1
  const box=(x,z,w,d,y,h,c,k=47)=>{
   back(x,z,x+w,z,y,y+h,c,k);back(x,z+d,x+w,z+d,y,y+h,c,k)
   for(const u of [x,x+w])back(u,z,u,z+d,y,y+h,c,k)
   floor(x,z,w,d,y+h,c,k)
  }
  // 縦溝は1mあたり28本。曲面でも溝の幅がそろうよう、沿った長さを渡す。
  const ribs=(ps,y,h)=>{
   let s=0
   chain(ps,(a,b)=>{
    const e=s+28*hypot(b[0]-a[0],b[2]-a[2])
    F(rib,[top(a,y),top(b,y),top(b,h),top(a,h)],45,1,1,[[s,0],[e,0],[e,1],[s,1]]);s=e
   })
  }
  const foot=ps=>chain(ps,(a,b)=>wall(a,b,lo,lo+.085,skirt,47,0,0))
  // 白い床へふくらむ木床の縁。外壁と黒い店台の間だけに張る。
  const rim=u=>u<2.56?21.32+1.18*(1-Math.sqrt(max(0,1-((2.56-u)/.66)**2))):21.35-.045*(u-3.4)**2
  for(const [a,b,far] of [[1.9,2.56,22.55],[2.56,7.93,24.53]]){
   const near=u=>[u,lo+.008,min(far,max(rim(u),18.78+(u-6.78)*4.957))]
   chain(sample(a<2?8:20,t=>a+(b-a)*t),(u,v)=>F(0xdcbd96,[near(u),near(v),[v,lo+.008,far],[u,lo+.008,far]],44))
  }
  floor(4.4,21.5,.2,.2,lo+.012,steel,5);floor(4.415,21.515,.17,.17,lo+.016,0xd7b98d,47)
  ribs([[2.7,0,24.53],[7.94,0,24.53]],lo,4.02);foot([[3.62,0,24.515],[7.92,0,24.515]])
  ribs([[6.78,0,18.78],[7.94,0,24.53]],lo,4.02)
  const pillar=r=>sample(12,t=>pole(3.2,24.53,PI/2+PI*t,r,0))
  ribs(pillar(.42),lo,4.02);foot(pillar(.432))
  // 外壁に沿う大画面のくぼみ。腰壁と庇は中ほどが張り出し、両端で壁に戻る。庇の上端は籐の傘の下で止める。
  const along=(s,o)=>[6.78+.19775*s-.98024*o,0,18.78+.98024*s+.19775*o]
  const bay=sample(mobile?16:26,t=>[along(.43+4.79*t,.02),along(.43+4.79*t,.02+.46*max(0,sin(PI*t))**.8)])
  const front=bay.map(v=>v[1])
  foot(front);ribs(front,lo+.085,1);ribs(front,2.47,3.08)
  chain(bay,([a,p],[b,q])=>{
   for(const [y,c,k] of [[1.03,black,46],[2.34,black,46],[3.08,rib,47]])F(c,[top(a,y),top(b,y),top(q,y),top(p,y)],k)
   wall(p,q,1,1.03,black,46);wall(p,q,2.34,2.47,black,46);wall(a,b,1.03,2.34,0x242326,46)
  })
  chain(bay.slice(1,-1).map(([a,p])=>[a[0]+(p[0]-a[0])*.88,2.326,a[2]+(p[2]-a[2])*.88]),(a,b)=>tube(a,b,.012,0xfff6e4,4,4))
  // 映像の中身は日によって違う。5427、追補5-04、3941秒に共通する青い発光だけにする。
  wall(along(1.85,.07),along(3.95,.07),1.07,2.26,0x131316,46)
  for(const s of [1.85,3.95])wall(along(s,.02),along(s,.07),1.07,2.26,0x131316,46)
  wall(along(1.87,.085),along(3.93,.085),1.09,2.24,0x5b93e4,18)
  // 奥の壁の点検口の目地と、掛け台の後ろの低い黒い仕切り。
  for(const x of [5.02,5.68])back(x,24.52,x+.008,24.52,lo+.085,2.2,0x8d6f4a,47,0,0)
  back(5.02,24.52,5.688,24.52,2.192,2.2,0x8d6f4a,47,0,0)
  box(5,24.3,2.82,.16,lo,1.17,black,46)

  // 台。上面は縁より一回り内側に細い溝、足元は奥へ引く。
  for(const [x,z,r,h,p,s] of rolling){
   const n=mobile?20:28,y=lo+h
   const lip=(i,m,y)=>{const a=TAU*i/n,u=sin(a),v=cos(a);return [x+r*m*Math.sign(u)*abs(u)**p,y,z+r*m*Math.sign(v)*abs(v)**p]}
   const band=(i,m,a,M,b,c)=>F(c,[lip(i,m,a),lip(i+1,m,a),lip(i+1,M,b),lip(i,M,b)],46)
   for(let i=0;i<n;i++){
    band(i,s*.95,lo,s*.95,lo+.05,0x1b1a1c);band(i,s,lo+.05,1,y,black)
    band(i,1,y,.935,y,lid);band(i,.935,y,.912,y,0x151517)
    F(lid,[[x,y,z],lip(i,.912,y),lip(i+1,.912,y)],46)
   }
  }
  // 白い札は位置と大きさだけ。文字とQRは読めないので入れない。
  const card=(x,z,y,w=.052,h=.074)=>F(paper,[[x+w/2,y,z],[x-w/2,y,z],[x-w/2,y+h,z+.02],[x+w/2,y+h,z+.02]],47,0,0)
  const loft=(x,z,rows,c,k=47,n=12,su=.2,sv=1)=>chain(rows,([y,a,b],[h,A,B])=>{
   for(let i=0;i<n;i++){
    const s=TAU*i/n,t=TAU*(i+1)/n
    F(c,[[x+a*sin(s),y,z+b*cos(s)],[x+a*sin(t),y,z+b*cos(t)],[x+A*sin(t),h,z+B*cos(t)],[x+A*sin(s),h,z+B*cos(s)]],k,1,1,[[s*su,y*sv],[t*su,y*sv],[t*su,h*sv],[s*su,h*sv]])
   }
  })
  const arch=(x,y,z,w,h,r,c,k=47)=>chain(sample(9,t=>[x+w*cos(PI*t),y+h*sin(PI*t),z]),(a,b)=>tube(a,b,r,c,k,4))
  const tops=rolling.map(v=>lo+v[3])
  // 紺の胸像に掛けた首飾り二つ、水色の小箱。
  {
   const y=tops[0]
   for(const x of [6.82,6.58]){
    loft(x,22.28,[[y,.078,.066],[y+.1,.086,.07],[y+.17,.036,.034],[y+.235,.032,.031],[y+.24,0,0]],0x27324f)
    chain(sample(mobile?8:14,t=>[x+.064*sin(TAU*t),y+.125+.065*cos(TAU*t),22.252+.058*cos(TAU*t)]),(a,b)=>tube(a,b,.006,0xc9c6bd,5,4))
    oval([x,y+.052,22.19],.017,.014,.008,0xd6d2c6,5)
   }
   box(6.43,22.02,.09,.075,y,.032,0x7fc4bf);back(6.43,22.095,6.52,22.115,y+.032,y+.1,0x7fc4bf,47)
   box(6.72,21.98,.2,.11,y,.025,0x5b4030,48)
   card(6.66,22.05,y);card(6.55,21.97,y,.09,.012);card(6.88,22.13,y+.026)
  }
  // 絞り染めの布を掛けた台と、生成りの皿二枚。
  {
   const [x,z,r]=rolling[1],y=tops[1]+.006,n=mobile?16:26
   for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n,hem=a=>y-.33-.07*sin(a*3+.8)-.025*sin(a*11),out=a=>r*(1.07+.035*sin(a*9))
    F(0x786059,[[x,y,z],pole(x,z,a,r*1.03,y),pole(x,z,b,r*1.03,y)],48,1,1,[[0,0],[a,.3],[b,.3]])
    F(0x786059,[pole(x,z,a,r*1.03,y),pole(x,z,b,r*1.03,y),pole(x,z,b,out(b),hem(b)),pole(x,z,a,out(a),hem(a))],48,1,1,[[a,.3],[b,.3],[b,.42],[a,.42]])
   }
   const plate=(r,d)=>sample(18,t=>[6.79+r*cos(TAU*t),y+.155+r*sin(TAU*t),23.1-d+.3*r*sin(TAU*t)])
   F(0xdccb9f,plate(.15,0),47,0,0);F(0xcfbb8c,plate(.112,.006),47,0,0)
   loft(6.55,22.92,[[y,.11,.11],[y+.026,.142,.142],[y+.018,.12,.12],[y+.014,0,0]],0xd8c698,47,16)
   card(6.62,23.05,y+.02)
  }
  // 扇子と小物。
  {
   const y=tops[2],spoke=(i,r)=>{const a=-1.4+.2*i;return [5.25+r*sin(a),y+.085+r*cos(a),23.08+(i%2)*.009]}
   for(let i=0;i<14;i++)for(const [r,R,c] of [[.04,.075,0x6d5031],[.075,.145,i%3?0x34402f:0x4a4330],[.145,.165,0x7d5c37]])F(c,[spoke(i,r),spoke(i+1,r),spoke(i+1,R),spoke(i,R)],47)
   tube([5.25,y,23.1],[5.25,y+.09,23.09],.008,0x59402a,47,4)
   box(5.2,22.87,.2,.13,y,.028,0x1d1b1e,46);back(5.2,22.868,5.4,22.868,y+.02,y+.028,0xa62a2f,47,0,0)
   loft(5.05,23.08,[[y,.07,.045],[y+.06,.08,.052],[y+.11,.045,.02],[y+.115,0,0]],0x7b5237)
   card(5.3,22.82,y,.09,.03);card(5.1,22.9,y)
  }
  // 茶の編み手提げと、口を閉じた小袋三つ。
  {
   const y=tops[3]
   loft(5.32,22,[[y,.17,.07],[y+.05,.205,.086],[y+.13,.19,.076],[y+.2,.13,.042],[y+.228,.088,.012]],0x5e442b,48,16,.13)
   for(const d of [-.022,.022])arch(5.32,y+.205,22+d,.085,.13,.01,0x4d3622)
   for(const [x,d,c] of [[5.54,21.67,0xa1988b],[5.31,21.61,0x8c847b],[5.08,21.75,0xd8b4b1]])loft(x,d,[[y,.1,.055],[y+.02,.118,.066],[y+.042,.062,.026],[y+.046,0,0]],c,48,10)
   card(5.23,21.84,y,.06,.085);card(5.03,21.63,y,.06,.085);card(5.17,21.52,y,.075,.01)
  }
  // 桃色の細かな縞の肩掛け。白と灰の縁、裾の赤い筋と撚り房。
  {
   const [x,z,r]=rolling[4],y=tops[4]+.008,f=z-r-.014
   for(const [a,b,c] of [[-.22,-.165,0xe6ddd0],[-.165,-.147,0x8d8a80],[-.147,.147,0xbd8d8a],[.147,.165,0x8d8a80],[.165,.22,0xe6ddd0]]){
    F(c,[[x+a,y,z+.19],[x+b,y,z+.19],[x+b,y,f],[x+a,y,f]],47,b-a,.5)
    back(x+a,f,x+b,f,y-.31,y,c,47,b-a,.31)
   }
   for(const [d,h] of [[.2,.012],[.226,.006],[.243,.006]])back(x-.22,f-.003,x+.22,f-.003,y-d-h,y-d,0x8f3f45,47,0,0)
   for(let i=0;i<30*few;i++){
    const u=x-.215+.43*i/(30*few-1),e=y-.4-.022*sin(i*2.3),w=.0045/few
    F(i%4?0xc79a95:0xe6ddd0,[[u-w,y-.31,f],[u+w,y-.31,f],[u+w+.006*sin(i*1.7),e,f-.006],[u-w+.006*sin(i*1.7),e,f-.006]],47,0,0)
   }
   box(x-.21,f+.02,.42,.13,y+.002,.022,0xd2aaa3);box(x-.16,z+.02,.32,.17,y+.002,.052,0xb28a57)
   for(const u of [.13,0,-.13])card(x+u,z-.02,y+.026,.062,.086)
  }
  // 三枚の房付き布の上に、持ち手の立つ丸い編み籠。
  {
   const [x,z,r]=rolling[5],y=tops[5]+.006
   for(const [i,[c,drop]] of [[0xcdcfba,.24],[0x957a5e,.15],[0xb5583d,.17],[0xa68c6a,.13]].entries()){
    const p=t=>PI-1.05+.5*(i+t),R=r*1.018
    for(let j=0;j<4;j++){
     const a=p(j/4),b=p(j/4+.25)
     F(c,[[x,y,z],pole(x,z,a,R,y),pole(x,z,b,R,y)],48,1,1,[[i,0],[i+a*r,.4],[i+b*r,.4]])
     F(c,[pole(x,z,a,R,y),pole(x,z,b,R,y),pole(x,z,b,R+.006,y-drop),pole(x,z,a,R+.006,y-drop)],48,1,1,[[i+a*r,.4],[i+b*r,.4],[i+b*r,.4+drop],[i+a*r,.4+drop]])
    }
    for(let j=0;j<11*few;j++){
     const a=p((j+.5)/(11*few)),q=.0055/few/r
     F(c,[pole(x,z,a-q,R+.006,y-drop),pole(x,z,a+q,R+.006,y-drop),pole(x,z,a+q,R+.011,y-drop-.075-.014*sin(j*2.1)),pole(x,z,a-q,R+.011,y-drop-.075-.014*sin(j*2.1))],47,0,0)
    }
   }
   loft(3.16,22.96,[[y+.004,.09,.07],[y+.05,.175,.13],[y+.1,.205,.15],[y+.15,.175,.13],[y+.19,.1,.072],[y+.192,.07,.05]],0xce9956,32,18,7.8,41)
   arch(3.16,y+.185,22.96,.095,.19,.006,0xd8c493)
   card(3.32,22.7,y,.06,.085)
  }

  // 黒い透かし彫りの掛け台。x は見る人の右、b は手前。柱頭は挽き物、笠木の上に渦と葉。
  const frame=(x,z,yaw)=>{
   const C=cos(yaw),S=sin(yaw),P=(a,y,b=0)=>[x-a*C+b*S,lo+y,z-b*C-a*S]
   const bar=(a,b,r,n=4,R=r)=>tube(a,b,r,black,46,n,R)
   for(const s of [-.575,.575]){
    bar(P(s,.05),P(s,1.86),.022)
    chain([[1.86,.027],[1.9,.014],[1.95,.026],[1.99,.012],[2.02,.012],[2.05,.027]],([y,r],[h,R])=>bar(P(s,y),P(s,h),r,6,R))
    for(const b of [-.2,.2])bar(P(s,.025,b),P(s,.1),.02,4,.034)
   }
   bar(P(-.575,1.79),P(.575,1.79),.034);bar(P(-.575,1.65),P(.575,1.65),.009,5);bar(P(-.575,.2),P(.575,.2),.026)
   for(const s of [-1,1]){
    for(const [c,w,h] of [[.12,.082,.1],[.265,.062,.068]])chain(sample(mobile?6:9,t=>P(s*(c-w*cos(PI*t)),1.815+h*sin(PI*t))),(a,b)=>bar(a,b,.016))
    F(black,[[.32,1.815],[.45,1.815],[.38,1.852],[.315,1.885]].map(([a,y])=>P(s*a,y)),46)
    F(black,[[.185,1.895],[.262,1.875],[.268,1.95],[.226,1.93]].map(([a,y])=>P(s*a,y)),46)
   }
   F(black,[[-.05,1.815],[.05,1.815],[.064,1.915],[0,1.975],[-.064,1.915]].map(([a,y])=>P(a,y)),46)
   F(paper,[P(.4,1.775,.036),P(.47,1.775,.036),P(.47,1.805,.036),P(.4,1.805,.036)],47,0,0)
   return P
  }
  // 左の掛け台は布三枚。濃い鶯色の点模様、淡い桃色、短い青。
  {
   const P=frame(6.05,24,0)
   for(const [a,b,end,c,k] of [[-.53,-.2,.47,0x5e563f,47],[-.17,.12,.52,0xcdbab0,48],[.13,.46,.98,0x5a79aa,48]]){
    const x=i=>a+(b-a)*i/5,y=j=>1.66-(1.66-end)*j/4,p=(i,j)=>P(x(i),y(j),.013+.011*sin(i*2.1+a*9)*min(1,j/2))
    for(let i=0;i<5;i++)for(let j=0;j<4;j++)F(c,[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],k,1,1,[[x(i)+1,y(j)],[x(i+1)+1,y(j)],[x(i+1)+1,y(j+1)],[x(i)+1,y(j+1)]])
    F(c,[P(a,1.66,-.013),P(b,1.66,-.013),P(b,end+.22,-.02),P(a,end+.22,-.02)],k,b-a,1.2)
   }
   F(0x8b805f,[P(-.53,.52,.03),P(-.2,.52,.03),P(-.2,.76,.03),P(-.53,.76,.03)],48,.33,.24)
   for(let i=0;i<3;i++)for(let j=0;j<6;j++){
    const x=-.465+.1*i,y=1.56-.125*j
    F(0xd9d3be,[P(x-.011,y,.032),P(x,y+.013,.032),P(x+.011,y,.032),P(x,y-.013,.032)],47,0,0)
   }
  }
  // 右の掛け台は白い服九着。肩線を竿に対して斜めに掛け、長い五着、短い三着、茶の一着の順。
  {
   const P=frame(4.3,24,.12)
   for(const [i,c] of [0xf3eee1,0xf1ede3,0xefece5,0xf2eee6,0xeee9e4,0xe6e3ea,0xe8e6ea,0xe0dcdc,0x8a6a4b].entries()){
    const x=-.47+.117*i,hem=i<5?.2+.02*(i%3):i===8?.54:.64,k=i>4?48:47
    const g=(w,y,n=0)=>P(x-.45*w+.89*n,y,.89*w+.45*n)
    const cut=[[1.505,.05],[1.46,.165],[1.27,.17],[hem,i<5?.225:.19]]
    chain(cut,([y,w],[h,W])=>{
     for(const n of [-.03,.03])F(c,[g(-w,y,n),g(w,y,n),g(W,h,n),g(-W,h,n)],k,.4,y-h)
     for(const s of [-1,1])F(c,[g(s*w,y,-.03),g(s*w,y,.03),g(s*W,h,.03),g(s*W,h,-.03)],k,.06,y-h)
    })
    for(const s of [-1,1]){
     F(c,[g(s*.16,1.46),g(s*.285,1.3),g(s*.225,1.245),g(s*.165,1.33)],k,.12,.2)
     tube(g(s*.15,1.468),g(0,1.53),.009,0xd9b478,47,4)
    }
    tube(P(x,1.53),P(x,1.655),.004,steel,5,3)
   }
  }
 }
 const e1=[-9.08,lo,22.99],e2=[-8.5,lo,23.96]
 for(const a of [e1,e2])tube(a,top(a,2.77),.042,steel,5)
 wall(e1,e2,2.42,2.78,cream)
 ribbon([[-8.19,lo,23.121],[-8.79,lo,23.475],[-10.48,.021,24.47]],.557,2,0xead9c6)
 // 販売棚の折り布、前面が開いた黒い棚と間接光。
 for(const x of [-7.65,-4.29]){
  back(x,24.39,x+1.54,24.39,lo,3.32,coal)
  for(const j of [x,x+1.54])back(j,23.89,j,24.39,lo,3.32,coal)
  for(let j=0;j<4;j++){
   const h=.71+j*.62
   floor(x,23.89,1.54,.5,h,coal)
   back(x,23.9,x+1.54,23.9,h-.023,h,amber,4)
   for(let i=0;i<3;i++){
    const y=h+.019,a=x+.085+i*.455,c=pick([0xb74d43,0x609386,0xe8d48d,0xab5a40])
    floor(a,23.94,.39,.365,y+.117,c,11)
    back(a,23.94,a+.39,23.94,y,y+.12,c,11,5,1.5)
   }
  }
 }
 flush('飲食・工芸品・退出扉')

 // 右の巻き込みの植栽は既存の擁壁に沿わせる。UV面の芝と別の位置にある下垂葉。
 const stems=sample(39,t=>pole(1.28,53.85,.226+1.27*t,3.92,3.986))
 for(const [x,y,z] of stems){
  const a=atan2(x-1.28,z-53.85),l=.62+.62*rnd()+.27*sin(a*8)**2
  const q=t=>pole(x,z,a+.018*sin(t*6.+a*49.),.03+.094*sin(t*5),y-t*l)
  tube(pole(1.28,53.85,a,3.71,y),q(0),.022,0x354621,17,3)
  tuft([x,y,z],.32,5,17)
  chain(sample(3,q),(u,v)=>tube(u,v,.014,0x2b4418,17,3))
  for(let j=0;j<10;j++){
   const b=q(j/10)
   const oldSeed=seed
   for(let k=0;k<4;k++)branch(b,.067+.084*rnd(),a+.54+2.4*k,17,crown)
   seed=oldSeed
   for(const d of [-1,1])blade(b,a+d*(.6+rnd()),.119,.049+rnd()*.042,.043,.19+rnd()*.079,pick([0x325b2a,0x285021,0x234c1f,0x497737]),17,2)
  }
 }
 // 丸八テント70511_7。下垂葉の後ろで細長い葉の枝が上向きに出る。
 const sproutSeed=seed
 for(const a of [.421,.719,1.21]){
  const [x,y,z]=pole(1.28,53.85,a,3.71,3.986)
  for(let i=0;i<4;i++){
   const tip=pole(x,z,a+.72*i,.074+.03*i,y+.13+.11*i+.11*sin(a*11+i*2))
   tube([x,y,z],tip,.009,0x7f6f48,17,4)
   for(let j=0;j<9;j++)blade(tip,j*2.4,.21+rnd()*.12,.017,.17+rnd()*.21,.52,pick(foliage),17,3)
  }
 }
 seed=sproutSeed
 for(const [x,z,y] of [[-4.08,55.93,.035],[-3.75,55.12,.04],[-3.3,55.39,.035]]){
  cyl(x,z,.22,y,.46,0x755937,3,12,.32)
  tuft([x,y+.46,z],1.26,18,17)
 }
 flush('入口の下垂葉と足元')
 // 実測の出口側の鉢列。会場既設の2本（-10.82,50.23 / -10.57,48.67）には触れない。
 // 近い箱は長方形と正方形が交じる。根元を見せ、枝ごとに小葉の高さと傾きを変える。
 let j=0,d=23.42
 while(d<55.12){
  const count=[1,1,3,1,2,1,3,2][j%8],w=(.027+.433*count)/2
  const z=d+w,x=-12.73-.03*z
  const target=[1.8,1.8,1.8,1.95,1.65,1.5,1.65,1.8,1.65,1.65,1.65,1.65,1.5,1.65,1.65,1.5,1.5][Math.floor((z-22)/2)]
  for(let j=0;j<4;j++){
   const y=.003+j*.107
   for(const s of [-1,1]){
    back(x+s*.231,z-w,x+s*.231,z+w,y,y+.104,0xaa7650,19,w*2,.2)
    back(x-.231,z+s*w,x+.231,z+s*w,y,y+.104,0x9c694c,19,.46,.1)
    floor(x-.23,z+s*w-.007,.46,.014,y+.104,0xa47754,19)
    floor(x+s*.231-.008,z-w,.016,w*2,y+.104,0xa47754,19)
   }
  }
  floor(x-.225,z-w,.45,2*w,.404,0x744737,36)
  // 鉢の合間から見える砂利。箱の足元の帯だけで止める。
  floor(x-.265,z-w,.64,2*w+.036,.012,0x85817c,36)
  for(const side of [-1,1]){
   back(x+side*.214,z-w,x+side*.214,z+w,.394,.428,0x8b6144,19)
   back(x-.213,z+side*(w-.016),x+.213,z+side*(w-.016),.394,.428,0x8b6144,19)
  }
  for(let index=0;index<count;index++){
   const h=(target||1.53)-.58-rnd()*.22
   const p=[x+.038*cos(index*2),.402,d+w*(2*index+1)/count],a=pole(p[0],p[2],index*2.4+j,.071,.42+h)
   const form=(index+j*3)%7
   const twigSeed=seed
   for(let n=0;n<3;n++){
    const s=2.4*n+j*.41,t=.08+n*.154
    const from=p.map((v,i)=>v+(a[i]-v)*t)
    const b=pole(p[0],p[2],s,.145+.102*rnd(),p[1]+(.43+.135*n)*h)
    tube(from,b,.011,0x503324,17,4,.003)
    const tip=pole(b[0],b[2],s,.069,b[1]+.18)
    tube(b,tip,.007,0x59402b,17,3,.002)
    for(let z=0;z<7;z++){
     const at=b.map((v,k)=>v+(tip[k]-v)*z/6)
     branch(at,.076+.075*rnd(),s+z*2.4,17,crown)
    }
   }
   seed=twigSeed
   tube(p,a,.019,0x473623,17,5,.004)
   for(let i=0;i<4;i++){
    const t=TAU*i/4+form
    tube(at(p,.044),pole(p[0],p[2],t,.068,.401),.011,0x593f27,17,3,.004)
   }
   for(let n=0;n<7;n++){
    const b=pole(a[0],a[2],2.4*n+j,.127+.049*rnd()+.056*cos(form+1.9*n),a[1]-.47*n/6+.063*sin(form*4+n))
    tube(a.map((v,k)=>v+(p[k]-v)*.56/hypot(...a.map((v,k)=>v-p[k]))),b,.009,0x493622,17,3,.004)
    const apex=pole(b[0],b[2],n*2.4,.05,b[1]+.174+rnd()*.17)
    tube(b,apex,.006,0x4f3721,17,3,.002)
    const tipSeed=seed
    for(let k=0;k<2;k++){
     const angle=n*2.4+1.88*k+.75*cos(j*2.7)
     const pt=b.map((v,h)=>v+(apex[h]-v)*(.33+.31*k))
     const tip=pole(pt[0],pt[2],angle,.146+.065*cos(n*3.+k),pt[1]+.047+.124*sin(j+n+k))
     tube(pt,tip,.0037,0x54382b,17,3,.002)
     for(let i=0;i<8;i++){
      const leaf=pt.map((v,h)=>v+(tip[h]-v)*(.09+.13*i))
      if(mobile&&i%2){skip(2);continue}
      branch(leaf,.066+.061*rnd(),angle+1.19*cos(i*3.14),17,crown)
     }
    }
    seed=tipSeed
    for(let i=0;i<(mobile?7:14);i++){
     const pt=b.map((v,j)=>v+(apex[j]-v)*(i%5)*.25)
     branch(pt,(.094+rnd()*.087)*(form===1?.83:1.),i*2.4+n,17,crown)
    }
    if(mobile)skip(14)
    if(form===1||form===2){
     for(let r=0;r<6;r++){
      const a=2.4*r,pt=pole(b[0],b[2],a,.122+.03*cos(r),b[1]+.084+.13*sin(2*r))
      F(0x345d36,[pole(b[0],b[2],a+1.5,.017,b[1]),pole(b[0],b[2],a-1.5,.017,b[1]),pt],17)
     }
    }
   }
  }
  d+=2*w+.038+.038*rnd()
  j++
 }
 // 1673秒の足元、点群で0.45〜0.60mまで白の強い柱状の点が連なる4箇所。
 for(const [x,z] of lamps){
  for(const [y,h,r,c,k] of [[0,.023,.122,0x60594e,5],[.023,.442,.103,0x928a7f,5],[.442,.578,.101,0xfff3c2,22],[.578,.592,.108,0x978e80,5]]){
   for(const s of [-1,1]){
    back(x+r*s,z-r,x+r*s,z+r,y,h,c,k)
    back(x-r,z+r*s,x+r,z+r*s,y,h,c,k)
   }
   floor(x-r,z-r,r*2,r*2,h,c,k)
  }
 }
 flush('退出路の鉢植え')
 // 前庭の曲がる緑の範囲は外形メッシュのUV島と測点（右斜面高さ0.3〜3.3m）。縁石を覆わない。
 if(base.geometry.attributes?.position){
  const g=base.geometry,p=g.attributes.position
  const get=(i,h=0)=>{
   const j=g.index.getX(i),[x,z]=local(p.getX(j),p.getZ(j))
   return [x,p.getY(j)+h,z]
  }
  for(const [first,last] of [[11867,11927],[12156,12186],[11280,11283],[11285,11285],[11287,11287],[11289,11290],[11291,11291],[11294,11295],[11297,11300]])for(let i=first;i<=last;i++){
   const a=get(3*i,.018),b=get(3*i+1,.018),c=get(3*i+2,.018)
   F(0x678331,[a,b,c],21)
   const area=abs((a[0]-c[0])*(b[2]-c[2])-(b[0]-c[0])*(a[2]-c[2]))
   for(let j=0;j<area*(mobile?4:10);j++){
    const u=rnd(),v=rnd()*(1-u),p=a.map((x,k)=>x+u*(b[k]-x)+v*(c[k]-x))
    F(pick([0x71832a,0x7c9637,0x547c20]),[p,at(pole(p[0],p[2],rnd()*TAU,.021,p[1]),.035),[p[0]+.017,p[1],p[2]]],17)
   }
  }
  // 正射51357380の7列。形状に備わる14面を使い、屋根の勾配を維持。
  for(const start of [10431,10855,10899,10974,11117,11342,11402]){
   const ps=sample(5,(_,i)=>get(3*start+i,.016))
   const u=ps.map(([x,,z])=>x+.015*z),d=ps.map(([x,,z])=>z+.008*x)
   const coords=ps.map((_,i)=>[(u[i]-min(...u))/(max(...u)-min(...u)),(d[i]-min(...d))/(max(...d)-min(...d))])
   for(const n of [0,3])F(0x3c5365,ps.slice(n,n+3),28,1,1,coords.slice(n,n+3))
  }
  // 舞台の35面。旗竿と躯体の段は保持し、水平面だけに板の割りと木目を重ねる。
  for(let i=10486;i<=10520;i++){
   const points=[0,1,2].map(j=>get(3*i+j,.009))
   F(0xb4a29f,points,1,1,1,points.map(([x,,d])=>[x*6,d]))
  }
  for(const [x,z] of [[-9.61,64.91],[-1.59,65.15]]){
   cyl(x,z,.163,.784,.09,0x27252b,5,10)
   cyl(x,z,.141,.875,1.89,0x2c2826,0,8)
   cyl(x,z,.142,2.765,.022,0x665c56,5,8)
  }
  for(const [x,z] of [[-8.82,61.02],[-7.53,59.95],[-5.68,59.47],[-3.56,60.04],[-2.55,60.84]]){
   cyl(x,z,.073,.784,.078,coal,0,8)
   disk(x,z,.062,.863,amber,22,8)
  }
  // 4025、4151秒の舞台の旗。巻き込んだ状態のまま竿に沿って下げる。
  const fold=(i,j)=>{
   const u=i/14,v=j/10,amp=u*(.097+.19*v)
   return [-5.47+.058+amp*(1.09+.58*sin(u*14+v)),7.51-v*.879-u*1.18,63.84+amp*cos(u*14+v)-.11*v]
  }
  for(let i=0;i<14;i++)for(let j=0;j<10;j++)F(j<5?0xde2632:0xf6f1e5,[fold(i,j),fold(i+1,j),fold(i+1,j+1),fold(i,j+1)],17)
  // 4025秒、施工7-00、測点の緑2条。d70.5より先は測点が途切れるので延長しない。
  for(const [i,line] of [
   [[-11.87,58],[-12.79,59],[-13.2,60],[-13.53,61],[-13.8,62],[-13.93,63],[-13.96,64],[-13.86,65],[-13.66,66],[-13.32,67],[-12.84,68],[-12.18,69],[-11.31,70],[-10.83,70.5]],
   [[-11.39,58.5],[-11.58,59.25],[-11.79,60],[-12.14,61],[-12.42,62],[-12.58,63],[-12.62,64],[-12.49,65],[-12.29,66],[-11.78,67],[-11.2,68],[-10.28,69],[-9.05,70],[-8.14,70.5]]
  ].entries()){
   chain(path(line,70,.014),(a,b)=>strip(a,b,i===1&&a[2]>66.7?.143:.094,0x647f31,21))
  }
  // 退出路から見上げる灯具。桟の下面の三角形を取り出し、その中点列に沿わせる。
  const feet=[]
  for(let i=0;i<10375;i++){
   const j=3*i,p=get(j)
   if(p[1]>3.11||p[0]>-7||p[2]<24||p[2]>51)continue
   const a=get(j+1),b=get(j+2)
   if(max(a[1],b[1],p[1])>3.17||min(a[1],b[1],p[1])<2.39)continue
   const dy=abs((b[0]-p[0])*(a[2]-p[2])-(a[0]-p[0])*(b[2]-p[2]))
   if(dy<.145)continue
   feet.push(p.map((n,k)=>(n+a[k]+b[k])/3))
  }
  feet.sort((a,b)=>a[2]-b[2])
  let last
  for(const p of feet){
   if(last&&p[2]-last[2]<.51)continue
   const axis=at(p,-.176)
   tube(p,axis,.02,steel,5,4)
   if(last&&p[2]-last[2]<1.03)tube(at(last,-.176),axis,.027,steel,5,5)
   const tip=[axis[0]-.082,axis[1]-.105,axis[2]]
   tube(axis,tip,.071,0x58575c,5,7,.092)
   tube(tip,at(tip,-.022),.083,0xbeb694,5,7,.062)
   disk(tip[0],tip[2],.065,tip[1]-.021,0xd5c4ab,17,6)
   last=p
  }
  flush('舳先の芝・見切りと灯具')
 }
 // 既存の文字は内側が全面充填されている。測点と同じ位置・幅で抜き文字にする。支柱と横桟は再使用。
 if(sign){
  const front=(x,y,h=0)=>[x,y,71.304-.089*x+h]
  const strokes=[
   [[3.09,.3],[3.09,1.16]],[[3.37,.3],[3.37,1.115],[3.86,.35],[3.86,1.16]],
   [[4.1,.35],[4.1,1.108],[4.39,1.108],[4.52,1.062],[4.576,.96],[4.576,.49],[4.525,.397],[4.4,.35],[4.1,.35]],
   [[4.99,1.119],[5.414,.733],[4.99,.336],[4.592,.733],[4.99,1.119]],
   [[5.574,.3],[5.574,1.115],[6.081,.35],[6.081,1.16]],
   [[6.825,1.107],[6.33,1.107],[6.33,.35],[6.828,.35]],
   [[7.596,1.11],[7.207,1.11],[7.108,1.064],[7.07,.951],[7.07,.879],[7.109,.817],[7.195,.786],[7.452,.709],[7.532,.667],[7.566,.6],[7.566,.465],[7.527,.394],[7.46,.35],[7.049,.35]],
   [[7.86,.3],[7.86,1.16]],[[8.12,.311],[8.397,1.111],[8.509,1.111],[8.818,.311]]
  ]
  const scale=x=>3+(x-3)*1.13
  for(const line of strokes)chain(line,([ax,ay],[bx,by])=>{
   const x=scale(ax),u=scale(bx),a=atan2(by-ay,u-x),X=sin(a),Y=cos(a)
   const edge=(r,h,v)=>[front(x-r*X-v*Y,ay+r*Y-v*X,h),front(u-r*X+v*Y,by+r*Y+v*X,h),front(u+r*X+v*Y,by-r*Y+v*X,h),front(x+r*X-v*Y,ay-r*Y-v*X,h)]
   const l=edge(.081,0,.016),b=edge(.081,-.19,.016)
   F(0x99572a,l,19);F(0xa06435,b,19)
   for(let i=0;i<4;i++){const n=(i+1)%4;F(0x90542e,[l[i],b[i],b[n],l[n]],19)}
   F(0xfff6df,edge(.055,.006,.01),22)
  })
  for(const x of [4.99,6.494,8.47]){
   const vs=(r,h)=>[[0,r],[r,0],[0,-r],[-r,0]].map(([dx,dy])=>front(scale(x)+dx,.733+dy,h))
   F(0x864219,vs(.143,.011),19);F(0xfff5dc,vs(.109,.015),22)
  }
  flush('INDONESIAの切り抜きと発光')
 }
 return {parts,dispose}
}

// 船体は3-31-2の元の法線・テクスチャと会場の陰影を生かす。既設の角ガラスと館名の処理も保持。
function hullFinish(mat){
 const original=mat?.fragmentShader
 const tint='if(building==12.)base=ceramics(P,n,base,sampleGrit);'
 const light='fixtures=facadeLight(P,n,view,base,sampleGrit);'
 if(!mat?.defines?.FACADES||!original?.includes(tint)||!original.includes(light))return
 const sides=`
    vec2 idPos=P.xz+vec2(124.228,194.357);
    vec2 idHull=vec2(dot(idPos,vec2(-.88621,.46329)),dot(idPos,vec2(-.46329,-.88621)));
    float idSpan=abs(idHull.x+.9);
    bool idStern=building==15.&&P.y>3.31&&idHull.y<2.66&&abs(n.y)<.44;
    bool idStock=building==15.&&P.y>2.465&&idHull.y>1.95&&idHull.y<56.1&&idSpan>3.21&&abs(n.y)<.74&&base.r>base.b+.116;
    bool idRoof=building==15.&&idHull.y<19.08&&P.y>12.01&&abs(n.y)>.97&&abs(idHull.x)<8.78;
    bool idFence=building==15.&&idHull.y< -.008&&P.y<3.19&&abs(idHull.x)<6.81;
    bool idUpright=building==15.&&P.y<2.57&&abs(n.y)<.33;
    bool idSide=idUpright&&idHull.x< -7.72&&idHull.y>26.24&&idHull.y<48.21;
    bool idSlab=idUpright&&idHull.y>49.94&&idHull.x>1.19&&distance(idHull,vec2(1.28,53.85))>4.08;
    bool idRamp=idUpright&&idHull.x< -.59&&idHull.x> -2.46&&idHull.y>56.53&&idHull.y<63.3;
    bool idRim=(idSlab&&idHull.y>57.95||idRamp)&&P.y<.76;`
 const finish=original.replace(tint,tint+sides+`
    if(idRoof){
      // 屋根の色は ext-c-indonesia-roof.js の淡い灰色のまま。ここで黄みを重ねると、近づいた時だけ屋根がクリーム色に変わっていた。
      gloss=.047;
    }
    if(idFence||idStern){
      // 背面の測点に見える縦の濃淡を、下の囲いと上部の縦材で分ける。
      float idAcross=idHull.x+.23*idHull.y;
      float idFold=cos(6.28319*(idAcross*3.75));
      float idShade=idFence?.72+.105*idFold:.902+.125*n.x-.046*n.z;
      vec3 idW=texture2D(wood,vec2(P.y*.151,idAcross*.28)).rgb;
      vec3 idTint=idFence?vec3(.56,.413,.316):vec3(.689,.516,.393);
      base=mix(base,idTint,.925)*idShade*(.842+.33*idW.g);
      base*=.71+.29*smoothstep(.01,.23,P.y);
      gloss=.041;
    }
    if(idSide||idSlab||idRamp){
      float idJoint=smoothstep(.484,.499,abs(fract(idHull.y*.714)-.5));
      vec3 idShade=idSide?vec3(.66,.651,.622):vec3(.888,.879,.85);
      float idDirt=smoothstep(.0,.25,P.y);
      base=mix(base,idShade,.96)*(.79+.2*idDirt+.06*(sampleGrit.g-.5));
      if(idSide)base*=1.-.078*idJoint;
      if(idRim)base=mix(base,vec3(1.,.925,.775),1.-smoothstep(.016,.026,abs(P.y-.555)));
      gloss=.095;
    }
    if(idStock){
      vec2 idUV=vec2(.303*P.y+.18*idSpan,.16*idHull.y+.094*idSpan);
      vec3 idTexture=texture2D(wood,idUV).rgb;
      float idFade=1.-smoothstep(14.,45.,dist);
      base*=vec3(1.02,1.019,.974)*(1.+idFade*.46*(idTexture.g-.485));
      gloss+=.056*idFade;
    }
 `).replace(light,light+sides+`
    if(idRim){
      float idLine=abs(P.y-.555);
      fixtures+=vec3(1.,.826,.59)*(2.71*(1.-smoothstep(.015,.022,idLine))+.2*exp(-17.*idLine));
    }
    if(building==15.&&idHull.y>53.45&&idHull.y<64.78&&P.y<4.27){
      float idFront=exp(-.273*abs(idHull.y-59.36));
      float idGreen=exp(-.66*abs(idHull.x-3.21)-.55*abs(P.y-2.87));
      fixtures+=base*(idFront*vec3(.439,.417,.371)+idGreen*vec3(.25,.145,.321));
    }
    if(idStock){
      float idGlow=exp(-.078*abs(P.y-4.2))*(.43+.53*smoothstep(36.,51.,idHull.y));
      float idTip=smoothstep(38.,51.,idHull.y)*.53;
      fixtures+=idGlow*base*vec3(.63,.391,.221);
      fixtures+=base*idTip*(vec3(.55,.431,.271)+vec3(.118,.071,.135)*smoothstep(8.,15.,P.y));

    }
    if(building==15.&&idHull.x< -8.1&&idHull.y>23.4&&idHull.y<48.8&&P.y<2.65){
      float idWash=exp(-1.82*abs(P.y-2.32))*(.54+.38*cos(idHull.y*9.21));
      fixtures+=base*vec3(.35,.309,.228)*idWash;
    }
 `)
 mat.fragmentShader=finish;mat.needsUpdate=true
 return ()=>{if(mat.fragmentShader===finish){mat.fragmentShader=original;mat.needsUpdate=true}}
}
// 大光電機 main01 と来場写真 G2-04。区画205の8基だけ、既存の膜の下面と柱を照らす。
// 箱にかかるのは8×516面。他館とは共有するため追加した文字列だけを離脱時に外す。
function indonesiaShadeLight(scene){
 // east-stage.js は遠方の旧面を初期組立で間引く。頂点数は変わらない。
 const shades=scene.children.find(o=>o.userData?.group===205&&o.geometry?.attributes?.position?.count===51185)
 const material=shades?.material,shader=material?.fragmentShader
 const mark='else fixtures+=base*incandescent*.139*peak((P.y-.57)*1.34);'
 if(!shader?.includes(mark)||shader.includes('idParasol'))return
 const change=`
      if(kind==5&&P.y>-.1&&P.y<4.22){
        vec2 idDelta=P.xz+vec2(124.228,194.357);
        vec2 idParasol=vec2(dot(idDelta,vec2(-.88621,.46329)),dot(idDelta,vec2(-.46329,-.88621)));
        if(idParasol.x>-.87&&idParasol.x<10.17&&idParasol.y>63.35&&idParasol.y<70.35){
          float idFabric=smoothstep(2.55,2.93,P.y)*smoothstep(.27,.79,abs(n.y));
          float idEdge=exp(-3.7*abs(P.y-3.09));
          float idBeam=.48+.34*smoothstep(63.5,69.5,idParasol.y)+.19*n.x;
          fixtures+=base*mix(vec3(.711,.495,.348),vec3(1.81,1.52,1.18),idFabric)*(idBeam+.62*idEdge);
          fixtures+=vec3(.201,.112,.048)*idEdge*max(0.,-n.y);
        }
      }`
 material.fragmentShader=shader.replace(mark,mark+change)
 material.needsUpdate=true
 return ()=>{
  if(!material.fragmentShader.includes(change))return
  material.fragmentShader=material.fragmentShader.replace(change,'')
  material.needsUpdate=true
 }
}
// 建物の面全体をマスクしない。円室の奥4節、側扉、舳先と天窓のガラスの三角形だけを退避する。
export function indonesiaVisit(scene,light,mobile,base,renderer,three,atmosphere){
 indonesiaPaths(three);air=atmosphere
 const index=base?.geometry.index
 if(!index||index.count!==12271*3)return
 const aperture=[10950,10951,10694,10695,11018,11019,11077,11078,11639,11640,11278,11279,11469,11470,12187,12188,12189,12190,12191,12192]
 const previous=aperture.map(i=>index.array.slice(3*i,3*i+3))
 const letter=scene.children.find(m=>m.userData.group===206&&m.geometry?.index?.count===10714*3)
 const sign=letter?.geometry.index
 const signPoints=letter?.geometry.attributes.position
 const ownSign=sign?.array&&[7484,7850,8218,8731].every(i=>{
  const j=sign.getX(i*3),[x,z]=local(signPoints.getX(j),signPoints.getZ(j))
  return x>2.93&&x<9.69&&z>70.17&&z<71.09
 })
 const original=ownSign?sign.array.slice(7484*3,8732*3):null
 const {dispose,parts}=build(scene,light,mobile,base,original)
 const restoreHull=hullFinish(base.material),restoreIndonesiaShade=indonesiaShadeLight(scene)
 if(original){
  const pos=signPoints
  for(let i=7484*3;i<8732*3;i+=3){
   if(Math.min(pos.getY(sign.array[i]),pos.getY(sign.array[i+1]),pos.getY(sign.array[i+2]))<.286)continue
   sign.array.fill(0,i,i+3)
  }
  sign.needsUpdate=true
 }
 for(const i of aperture)index.array.fill(0,3*i,3*i+3)
 index.needsUpdate=true
 return {level:indonesiaFloor,parts,release(){
  for(const [i,id] of aperture.entries())index.array.set(previous[i],3*id)
  if(original){sign.array.set(original,7484*3);sign.needsUpdate=true}
  index.needsUpdate=true;restoreHull?.();restoreIndonesiaShade?.();dispose(renderer)
 }}
}
