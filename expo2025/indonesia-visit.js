// C16。後棟の軸で記述。uは入口から右、dは船首向き。三次元の道を描画と判定で共用する。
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
const exhibits=[[-6.2,23.15,.54],[-4.95,23.35,.55],[-3.58,23.4,.48],[3.65,22,.57],[4.9,21.92,.56],[6.1,21.8,.5]]
const queue=[[.64,69.83],[3.39,69.74],[5.88,68.82],[8.39,67.96],[6.77,65.75],[4.12,66.79],[1.08,66.78],[2.09,64.84]]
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
   if(u>5.73&&d<17.54||u< -5.88&&d<16.8||u>1.99&&u<4.48&&d<16.98)return false
   if(d>22.28&&u> -2.71&&u<2.81||d>23.57&&u> -6.98)return false
   if(d>23.6&&u< -6.97&&u> -7.86||d>23.94&&u< -7.76)return false
   if(exhibits.some(([x,z,r])=>arc(u-x,d-z,r+.16))||tables.some(([x,z])=>arc(u-x,d-z,.86)))return false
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
 float warm=night,forestLight=smoothstep(.08,.84,on);
 vec3 copper=mix(vec3(.259,.067,1.05),vec3(1.13,.402,.071),warm);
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
  if(k==29.){
   // 横方向の小葉は一本の曲がった葉軸から出る。中央の軸は切り抜かない。
   float slot=fract((q.y-.074*margin+.032*margin*margin)*21.);
   if(margin>.047&&slot<.24+.39*margin)discard;
   c*=.68+.46*slot;
  }
  float vein=q.y-.144*margin+.047*margin*margin;
  float mid=1.-smoothstep(.012,.047,margin);
  float edge=smoothstep(.82,.99,margin);
  float veins=pow(.5+.5*cos(vein*178.),8.);
  c*=vec3(1.04,.94,1.09)*(.64+.38*q.y+.13*veins+.12*abs(n.z)+.19*mid-.17*margin);
  c+=vec3(.069,.086,.025)*mid+vec3(.008,.021,.009)*edge;
  c+=gloss*vec3(.084,.095,.052);
 }
 if(k==7.||k==8.||k==29.||k==31.||k==33.||k==34.){
  float fleck=cell(l*vec2(2.26,2.87)+vec2(y*1.7,-y*.78));
  float dapple=.48*cell(l*6.8+y*3.2)+.52*fleck;
  if(k==31.){
   float ridge=fract(y*19.6+.44*cell(l*13.+y*4.1)+.093*cell(l*47.+y*11.));
   float lip=smoothstep(.12,.54,ridge)*(1.-smoothstep(.66,.94,ridge));
   c*=vec3(1.23,1.37,1.43)*(.65+.52*lip+.23*cell(l*148.+y*6.));
  }
  if(k==33.){
   float pits=cell(l*16.+y*19.)+.49*cell(l*53.-y*63.);
   float seam=1.-smoothstep(.027,.119,abs(.59-pits));
   c=mix(c,vec3(.057,.105,.041),smoothstep(.5,.85,fleck)*.56);
   c*=.7+.55*pits-.14*seam;
   c+=vec3(.12,.16,.18)*gloss;
  }
  if(k==34.){
   float metal=cell(vec2(54.*(l.x+.19*sin(y*6.+l.y*3.)),y*9.+l.y*16.));
   c*=.42+.9*metal;
   c+=vec3(.39,.245,.144)*smoothstep(.69,.98,metal)*(.2+.8*abs(n.y))+.27*gloss;
  }
  float sky=smoothstep(.2,5.8,y);
  float sideLight=1.-.29*smoothstep(3.6,6.2,abs(l.x+.86));
  vec3 day=c*vec3(1.24,1.18,1.24)*(.83+.97*dapple+.79*sky)*sideLight;
  day+=vec3(.036,.043,.049)*(.53+sky)+gloss*.045;
  if(k==7.||k==29.)day+=vec3(.032,.042,.019)*smoothstep(.41,.76,dapple);
  // 木道の左右からの下照らし、滝と幹、奥の青紫。葉の間には暗部を残す。
  vec2 off=l-vec2(-2.38,43.84);
  float sprayGlow=exp(-.72*dot(off,off)-.33*abs(y-2.44));
  float cones=exp(-dot(l-vec2(-3.74,46.86),l-vec2(-3.74,46.86))/(.44+.17*y));
  cones+=exp(-dot(l-vec2(.26,48.13),l-vec2(.26,48.13))/(.51+.24*y));
  cones+=.9*exp(-dot(l-vec2(.27,43.58),l-vec2(.27,43.58))/(.29+.16*y));
  float spots=exp(-1.55*distance(l,vec2(-.38,47.55)))+exp(-1.6*distance(l,vec2(-3.4,44.56)))+exp(-1.54*distance(l,vec2(2.,42.23)));
  float backlight=smoothstep(.32,.7,dapple)*(.57+.67*abs(n.y));
  vec3 lights=copper*(cones*(.28+1.45*backlight)+sprayGlow*.81)+indigo*(.18+1.3*smoothstep(.12,3.82,l.x));
  vec3 dark=c*vec3(.094,.084,.14)+(.057+c*1.86)*lights*(.34+1.41*backlight);
  dark+=vec3(.94,1.,.49)*c*spots*(1.04+1.97*backlight);
  if(k==34.)dark+=copper*(gloss*.27+.085*abs(n.y));
  if(k==33.)dark*=.52;
  c=mix(day,dark,forestLight);
  light=.78+.2*abs(n.y)+.11*n.x;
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
   vec3 shine=mix(vec3(.24,.263,.32),copper,.57+.41*crown);
   float lit=.052+.83*crown+.24*bubbles+.124*sparkle;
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
  c=mix(vec3(.69,.78,.82),copper*1.09,forestLight)*(.42+.84*foam);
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
  vec3 outer=vec3(.63,.391,.151)*(.7+.53*thread)*sheen;
  if(k==10.){
   if(hole>.78)discard;
   c=vec3(.94,.55,.214)*(.72+.7*thread)+vec3(.49,.42,.26)*hole;
  }else{
   float d=min(distance(l,vec2(-6.62,18.71)),distance(l,vec2(4.87,19.71)));
   float glint=smoothstep(.49,.82,cell(l*2.+y*.51));
   vec3 inner=vec3(.046,.021,.009)+vec3(1.,.59,.22)*glint*glint;
   c=mix(outer,inner,hole)*(.72+.37*rim+.068*cos(y*57.));
   c+=vec3(.12,.075,.035)*smoothstep(1.26,2.52,d)+gloss*.12;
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
 if(k==16.){
  vec4 t=texture2D(signs,vec2(q.x,q.y*.66666667));if(t.a<.18)discard;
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
   c*=.62+.36*smoothstep(.44,1.51,y);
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
  c*=vec3(1.32,1.95,2.36)*(.74+.38*grain+.05*cos(q.x*169.));
  c*=mix(1.18,.5+.25*exp(-.19*y),on)*(.72+.28*smoothstep(0.,.145,y));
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
   c*=vec3(1.07,.956,.861)*(.86+.28*stripe);
   c+=vec3(.027,.024,.022)*smoothstep(.21,.6,y)*(.69+.48*stripe);
   if(l.y>22.3&&l.y<24.35&&abs(l.x)<2.54)c+=vec3(.075,.056,.035)*exp(-6.*abs(fract((y-1.12)/.48)-.79));
   if(l.y<16.56&&y>2.55)c+=vec3(.8,.437,.166)*exp(-2.6*abs(l.y-16.18)-3.32*abs(y-3.51));
   if(y>3.99)c+=vec3(.29,.179,.089)*(.25+.75*stripe);
   if(y<.13){
    float repeatX=abs(fract((l.x+.51)/2.+.5)-.5)*2.;
    float r=length(vec2(repeatX,min(abs(l.y-17.25),abs(l.y-21.))));
    c=mix(c,vec3(.72,.664,.577)*(.89+.14*cell(l*34.)),.66);
    c*=.67+.33*smoothstep(.22,1.14,r);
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
   c*=vec3(.98,1.18,1.51)*(.88-.38*edge+.2*flecks);
  }
  vec3 dark=c*(.08+mix(vec3(.056,.108,.87),vec3(1.08,.397,.126),warm)*lit*(.52+.69*flecks));
  dark+=vec3(1.,.855,.61)*pow(flecks,4.)*.19*lit;
  c=mix(c,dark,forestLight);
 }
 // 岩棚の下は薄い飛沫、天窓側は高い場所ほど散乱を強くする。
 if(l.y>39.5&&l.y<51.23&&abs(l.x+.6)<6.18&&y<8.8&&k!=16.){
  float len=length(P-cameraPosition);
  float fog=.27*exp(-.55*distance(l,vec2(-2.51,43.79))-.96*abs(y-1.48));
  fog+=.21*smoothstep(1.26,7.,y)*(1.-forestLight);
  fog*=smoothstep(.55,5.21,len);
  c=mix(c,mix(vec3(.68,.776,.8),copper*.66,forestLight),fog);
 }
 if(k==8.){
  float rough=cell(l*8.+y*11.)+.66*cell(l*22.-y*19.);
  c*=.43+.68*rough;
  c+=vec3(.024,.031,.019)*smoothstep(.39,.69,cell(l*1.8+y));
 }
 gl_FragColor=vec4(haze(max(vec3(0.),c*light),P),k==20.?.27+.41*pow(1.-abs(dot(view,n)),3.):1.);
}`
function atlas(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768
 const g=canvas.getContext('2d')
 g.textAlign='center';g.textBaseline='middle'
 g.shadowColor='white';g.shadowBlur=23;g.font='bold 190px Arial'
 g.fillStyle='white';for(let i=0;i<3;i++)g.fillText('Indonesia',512,118,924)
 g.shadowBlur=0;g.fillStyle='#b7a99a';g.fillText('Indonesia',512,118,924)
 g.font='bold 35px Arial';g.fillStyle='white'
 g.fillText('DWISULA MATARAM',256,288);g.fillText('KLEWANG',768,288)
 g.font='bold 17px sans-serif';g.fillText('クレワン',768,321)
 g.font='bold 27px Arial';g.fillStyle='#332821';g.fillText('BORNEAN ORANGUTAN',260,400);g.fillText('GRANOLA',763,400)
 g.font='bold 16px sans-serif';g.fillText('ボルネオオランウータン',260,427)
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
 for(let i=0;i<4;i++)g.fillRect(70,673+i*5,i%2?53:62,1)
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
  for(let n=0;n<3;n++){g.fillStyle=faded;g.fillRect(x+87+n*9,535,7,2)}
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
  for(let m=0;m<11;m++){
   g.fillStyle=m%2?'#b78a70':'#be967a'
   g.fillRect(x+8,596+3*m+(m>5?4:0),44-2*(m%4),1)
  }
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
  const u=col*.5,v=row===0?0:row===1?.511:.69,v2=row===0?.49:row===1?.665:.87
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
 disk(1.28,53.85,3.23,lo,0xcd9e72,2,48)
 // 舞台と斜面の間は湾曲する擁壁まで木床を続け、前庭で地盤に合わせる。
 const mouth=[[56.3,-.91,1.55],[56.75,-1.24,1.58],[57.45,-1.94,1.65],[58.04,-2.24,1.48],[58.85,-2.41,1.27],[59.35,-2.39,1.22],[59.83,-2.28,1.29],[60.43,-2,1.48],[60.91,-1.69,1.8],[61.24,-1.45,2.21],[61.95,-1.08,2.39],[62.65,-.83,2.69]]
 chain(mouth,([z,x,u],[d,a,b])=>{
  const y=z=>.008+.078*clamp((62.7-z)/4)
  F(0xc6a37e,[[x,y(z),z],[u,y(z),z],[b,y(d),d],[a,y(d),d]],1,1,1,[[x*6,z],[u*6,z],[b*6,d],[a*6,d]])
 })
 disk(1.28,53.85,3.23,3.052,cream,0,48)
 for(let i=0;i<3;i++)ring(1.28,53.85,3.02,1.15+i*.77,0xfff6e2,.04,4,52)
 // 会期の仮面列。目窪、額、鼻、唇、牙は同一面に印刷せず曲面へ。
 const mask=(p,a,s,i)=>{
  const offset=(x,y,z)=>[p[0]+s*(x*cos(a)-z*sin(a)),p[1]+s*y,p[2]+s*(-x*sin(a)-z*cos(a))]
  const c=pick([0xa7632e,0xca8545,0xb9814f,0x96522b,0xd49c5e])
  oval(p,s*.1,s*.135,s*.091,c)
  oval(offset(0,-.006,.088),s*.025,s*.045,s*.028,0xefaa69,0,4)
  for(const j of [-1,1]){
   oval(offset(.04*j,.025,.079),.024*s,.011*s,.012*s,0x331905,0,4)
   tube(offset(.015*j,.047,.086),offset(.075*j,.045+i%3*.009,.069),.013*s,c,0,4)
   if(i%6===0)tube(offset(.07*j,-.081,.077),offset(.095*j,.018,.132),.017*s,cream,0,4,.003)
  }
  tube(offset(-.045,-.065,.081),offset(.045,-.065,.081),s*(.009+i%4*.004),0x492012,0,5)
 }
 for(let j=0;j<4;j++)for(let i=0;i<16;i++){
  const a=.33+i*.138+.05*(j%2)+.026*sin(i*3.9+j)
  if((j===1||j===2)&&abs(a-1.43)<.71)continue
  const p=pole(1.28,53.85,a,maskR(a)-.056,.71+j*.62+rnd()*.173)
  mask(p,a,.84+rnd()*.47,i+j)
 }
 // 正面に向いた人の右手、円筒の内側に文字を分割して回す。
 for(let i=0;i<24;i++){
  const a=1.43+.62-i*1.24/24,b=a-1.24/24
  F(cream,[pole(1.28,53.85,a,maskR(a)-.184,1.98),pole(1.28,53.85,b,maskR(b)-.184,1.98),pole(1.28,53.85,b,maskR(b)-.184,1.12),pole(1.28,53.85,a,maskR(a)-.184,1.12)],16,1,1,[[i/24,0],[(i+1)/24,0],[(i+1)/24,.49],[i/24,.49]])
 }
 flush('待機列・仮面と入口')
 // 熱帯雨林。岩盤は実写の短い滝の背面、樹冠は上階回廊と木道の間に限定する。
 const leafColors=[0x438134,0x77a94a,0x245d2a,0x438640,0x8cba58,0x387451]
 function blade(p,a,len,width,rise,fall,c,k=7,detail=3){
  const curve=(t,d)=>{
   const w=width*(.025+Math.pow(sin(PI*t),.75))
   return [p[0]+sin(a)*len*t+d*cos(a)*w,p[1]+rise*t-fall*t*t-abs(d)*w*.24,p[2]+cos(a)*len*t-d*sin(a)*w]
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
  const w=len*(k===17?.267:.224)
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
    const t=.45+.55*rnd(),b=tip.map((v,k)=>p[k]+(v-p[k])*t)
    branch(b,w*(.31+rnd()*.397),a+j*2.4,7,crown)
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
 fall(-2.38,3.71,43.42,.17,-2.47,2.44,43.84,.35)
 fall(-2.42,2.47,43.83,.52,-2.32,.081,44.16,.66)
 fall(-3.15,2.36,43.69,.053,-3.39,.09,44.01,.079)
 fall(-1.91,2.28,43.69,.086,-1.81,.09,43.93,.13)
 disk(-2.6,43.93,1.13,.075,0x417774,9,32)
 for(let i=0;i<22;i++){
  const src=pole(-2.6,43.93,i*TAU/22,1.04+.052*sin(i*5.4),.004)
  rock(src,.195+.14*rnd(),.148+.33*rnd(),.23+.13*rnd())
  if(i%4===0)tuft(at(src,.27),.46,7)
 }
 for(const [x,y,z,size] of [[-2.41,2.49,43.86,.76],[-2.34,.17,44.12,.63],[-3.1,1.3,43.94,.26]]){
  for(let i=0;i<3;i++){
   const a=i*1.04
   const point=(s,t)=>[x+s*size*cos(a),y+size*t,z+s*size*sin(a)+.013*i]
   F(0xe4f4fc,[point(-1,-.34),point(1,-.34),point(1,.66),point(-1,.66)],30)
  }
 }
 // 会期の正面写真と横姿。スマトラトラの金属造形。木道側に顔を向けた伏せ姿で、銅色の細片を重ねる。
 const tiger=(x,y,z)=>[-2.68+x*.967-z*.254,y+.21*clamp((y-.51)*2.28),44.61+z*.967+x*.254]
 const bronze=0x6d5342,patina=0x565052
 const cast=(x,y,z,w,h,d,c=bronze)=>{
  const point=(i,j)=>tiger(x+w*sin(i)*cos(j),y+h*sin(j),z+d*cos(i)*cos(j))
  const n=w>.13?14:8
  for(let i=0;i<n;i++)for(let j=-3;j<3;j++){
   const a=i*TAU/n,b=(i+1)*TAU/n,u=j*PI/6,v=(j+1)*PI/6
   F(c,[point(a,u),point(b,u),point(b,v),point(a,v)],34)
  }
 }
 rock(tiger(-.081,.061,-.018),.85,.65,.38)
 cast(-.08,.848,0,.634,.264,.27,patina)
 cast(.24,.92,0,.368,.315,.293)
 cast(.53,.939,.071,.247,.235,.249,patina)
 cast(.658,.837,.166,.16,.119,.156,0x2b2627)
 for(const s of [-1,1]){
  cast(-.473,.72,.113*s,.236,.24,.146)
  cast(.219,.739,.176*s,.16,.19,.126)
  const paw=tiger(.56,.543,.326*s+.079)
  tube(tiger(.19,.76,.186*s),paw,.121,bronze,34,9,.082)
  cast(.593,.548,.326*s+.079,.132,.083,.092)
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
 for(let i=0;i<26;i++){
  const x=-.643+i*.042,w=.063+.215*Math.sqrt(max(.04,1-((x+.076)/.68)**2))
  const contour=t=>tiger(x+.033*sin(t*3+i),.846+w*cos(t)+.047*sin(3*x),w*sin(t))
  chain(sample(8,t=>contour(4.72*t-2.36)),(p,b)=>tube(p,b,.011,i%4===1?0xa66535:0x745040,34,3,.008))
 }
 for(let i=0;i<36;i++){
  const x=rnd()*1.29-.72
  const grass=t=>tiger(x+.14*sin(i+t*3),.29+.36*t+.14*sin(t*PI),.23+.11*cos(t*3+i))
  chain(sample(4,grass),(a,b)=>strip(a,b,.014,0x885431,34))
 }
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
 for(const [x,z,h,w] of [[-4.14,47.47,2.54,.97],[-3.82,49.19,2.14,.69],[-4.33,45.32,2.51,.79],[-4.68,43.88,3.4,.97],[-3.11,42.75,4.12,1.08],[-1.12,42.95,3.41,.89],[.806,43.11,2.89,.92],[1.58,42.91,1.87,.68],[4.64,41.98,3.04,.83],[1.83,48.29,3.22,1.04],[.29,47.51,2.55,.87],[.41,49.23,2.44,.701],[-.038,48.46,3.33,.61],[-3.53,49.16,2.7,.77]]){
  const base=[x,.03,z]
  for(let i=0;i<3;i++){
   const tip=pole(x,z,i*2.4,w*.29,h*(.46+.24*i))
   tube(base,tip,.041,0x715740,8,5,.015)
   shrub(tip,w,.84)
   tuft(tip,.63,5)
  }
 }
 for(const [x,z] of [[.14,47.13],[2.01,43.35],[-3.06,48.3]]){
  tube([x,.05,z-.019],[x,.964,z-.019],.021,coal)
  back(x-.22,z,x+.22,z,.9,1.21,coal);back(x-.19,z+.011,x+.19,z+.011,.94,1.18,cream)
  if(x===2.01)plaque([x-.19,0,z+.014],[x+.19,0,z+.014],1.08,1.16,2)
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
    const ang=a+2.4*j+.47*rnd(),l=h*(.37+.51*rnd()),w=l*(.16+.2*rnd()),lift=h*(.85+.79*rnd())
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
 for(const [x,z,h,span] of [[-1.04,43.85,1.93,1.24],[.53,48.63,1.51,.98],[4.68,41.22,1.51,.71],[-3.36,47.77,1.28,.75]]){
  const b=[x,.034,z],cap=[x-.09,h,z+.11]
  tube(b,cap,.043,0x819354,8,7,.025)
  for(let j=0;j<7;j++){
   const a=.64+j*2.4,l=span*(.88+.11*sin(j))*(x>4&&sin(a)<.12?.59:1),ang=1.97-.154*j
   const pt=t=>pole(cap[0],cap[2],a,l*t,h+l*t*(ang-.92*t))
   chain(sample(6,pt),(p,q)=>tube(p,q,.013,0x89a457,7,3,.009))
   for(let k=0;k<19;k++)for(const sign of [-1,1]){
    const t=.24+k*.038,r=l*(.32-.12*t+.065*sin(t*PI))
    const p=pt(t),right=a+sign*(1.14-.4*t)
    const q=pole(p[0],p[2],right,r,p[1]+(.28-.64*t)*r)
    const mid=pole(p[0],p[2],right,r*.54,p[1]+(.51-.33*t)*r)
    const offsets=[pole(mid[0],mid[2],right+PI/2,.018,mid[1]),pole(mid[0],mid[2],right-PI/2,.018,mid[1])]
    F(pick(j%3?foliage:fresh),[p,offsets[0],q,offsets[1]],7,1,1,[[0,0],[1,.46],[0,1],[-1,.46]])
   }
  }
 }
 for(const [x,z,h,a] of [[-.71,43.81,1.09,1.29],[-3.68,47.34,1.6,.81],[.42,48.05,1.91,.97],[4.72,42.01,1.38,1.78],[.9,41.95,1.84,1.11]]){
  const base=[x,.047,z]
  for(let i=0;i<6;i++){
   const yaw=a+2.4*i,b=pole(x,z,yaw,.162,h*(.72+.097*i))
   tube(base,b,.035,0x627332,8,4,.017)
   const l=(.62+.49*rnd())*(x>4&&sin(yaw)<.21?.59:1),v=.86+.45*rnd()
   blade(b,yaw,l,.151+.055*rnd(),v,.52+.51*rnd(),pick(fresh),7,7)
  }
 }
 // 下層の密度が特に大きい左右の茂みとヤシの根元。
 for(const [x,z,h] of [[-3.38,48.08,1.53],[-3.08,45.89,1.26],[-3.76,49.38,1.97],[.21,47.45,1.36],[1.2,47.67,1.87],[.96,43.42,1.21],[1.19,41.98,1.96],[.17,43.91,1.74],[-4.4,46.1,1.94],[2.2,47.47,1.53]]){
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
 seed=underSeed
 // 透光屋根。12187〜12192の勾配を保ち、母屋は棟から左右へ折る。
 const ridge=(t,u)=>[-.86-.12*t+u*(6.68-6.24*t),10.17+.04*t-.137*abs(u)*(1.-t),41.23+t*17.52-.05*u*(1.-t)]
 for(let j=0;j<=12;j++)for(const d of [-1,1])tube(ridge(j/12,0),ridge(j/12,d),.082,cream,0,4)
 for(let j=-5;j<=5;j++)tube(ridge(0,j*.2),ridge(1,j*.2),j%5===0?.078:.034,steel,0,4)
 // 回廊の天井に続く幕板と縦の見切り。

 flush('木道・擬岩と滝・植栽'+clumps+'群')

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
    slab(.676,.125,2.04,.127,coal)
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
    if(i>10)for(let j=0;j<3;j++)slab(.29-rnd()*.132,.009,2.074+.029*j,.131,cream)
    slab(.61,.157,.61,.135,0xdce1e6)
    for(let j=0;j<5;j++)slab(.49-rnd()*.11,.006,.635+.021*j,.14,0x78797e)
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
   const q=a.map((v,k)=>v+(l[k]-v)*.38)
   const end=b.map((v,k)=>v+(r[k]-v)*.38)
   wall(q,end,lo,hi-.18,0x826e56,3,4.8,3.85)
   tube(top(q,.06),top(q,hi-.16),.062,0x957255,3,4)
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
 floor(-5.68,15.39,11.38,9.1,hi,0xe9c69d,2)
 floor(-2.56,24.46,3.31,3.12,hi,0xd7b482,2)
 for(const x of [-2.56,.75])back(x,24.49,x,27.35,hi,7.98,0xc8a577,3,21,3)
 for(const s of [-1,1]){
  back(s*5.68,15.39,s*5.68,24.49,hi,8.31,honey,3,130,4)
  back(s*1.2,15.39,s*5.68,15.39,hi,8.31,honey,3,52,4)
 }
 back(-5.68,24.49,-2.56,24.49,hi,8.31,honey,3,38,4)
 back(.75,24.49,5.68,24.49,hi,8.31,honey,3,60,4)
 floor(-5.68,15.35,11.39,9.22,8.3,cream)
 for(let j=0;j<6;j++){
  const r=1.05+.71*j
  ring(-.5,19.74+.045*j,7.54+j*.119,r,0xfff1da,.04,4,48)
  chain(sample(48,t=>pole(-.5,19.74+.045*j,t*TAU,r,0)),(a,b)=>wall(a,b,7.56+.119*j,7.72+.119*j,0xe0bd93,3,5,.3))
 }
 const apex=[-.28,7.37,19.7],tri=sample(3,t=>pole(-.25,19.7,t*TAU,1.4,hi))
 chain(tri,(a,b,i)=>{
  tube(a,b,.047,honey,5);tube(a,apex,.048,amber,5)
  F(i===2?0x537a85:0x33455c,[a,b,apex],5)
 })
 for(let i=0;i<6;i++){
  const s=i>2?-1:1,z=17.39+i%3*2.31
  back(s*5.61,z-.73,s*5.61,z+.73,hi+.6,hi+2.89,[0x294365,0x60777c,0x314d5f][i%3],18)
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
 back(6.23,24.48,7.47,24.48,.81,2.87,coal)
 back(6.32,24.46,7.38,24.46,.92,2.78,0x79bada,18)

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
 back(8.02,18.78,6.78,18.78,lo,4.02,0x9a7a56,3,16,4)
 back(6.78,18.78,7.94,24.53,lo,4.02,0x9a7a56,3,76,4)
 back(-8.67,15.65,-8.67,22.93,lo,4.02,0xc9a782,3,91,4)
 back(-8.49,24.08,-8.03,24.53,lo,4.02,cream)
 back(-8.03,24.53,7.94,24.53,lo,4.02,0xba986e,3,200,4)
 back(-2.31,15.69,1.93,15.69,.64,3.08,coal)
 F(cream,[[-2.24,3.01,15.713],[1.86,3.01,15.713],[1.86,.71,15.713],[-2.24,.71,15.713]],16,1,1,[[0,1],[.478,1],[.478,1.499],[0,1.499]])
 for(const x of [-2.61,1.99])back(x,15.74,x+.2,15.74,2.43,2.96,coal)
 for(const x of [-4.87,-4.25]){
  back(x,15.684,x+.614,15.684,lo,2.53,0x775038,3,4,1)
  back(x+.17,15.698,x+.42,15.698,1.04,2.28,0x38291e,5)
 }
 // 飲食5424と照明事例。段ごとに一つ外へ広がる籐の輪と天井に向けて放射状に入る骨。
 for(const [x,z] of [[-6.62,18.71],[4.87,19.71]]){
  const radii=[.453,.508,.564,.611,.669,.72,.781,.976,1.298,1.65,2.06,2.46,2.84]
  const point=(a,r,y)=>{
   const u=x+r*sin(a),d=z+r*cos(a)
   return [max(-8.64,min(u,d<18.78?7.98:6.74+.202*(d-18.78))),y,d]
  }
  for(let j=0;j<radii.length;j++){
   const r=radii[j],y=lo+j*.301
   const profile=[[r-.041,y],[r,y+.048],[r+.023,y+.27],[radii[j+1]||r+.02,y+.301]]
   const cols=Math.round(TAU*r/.046)
   for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+1)/32
    for(let t=0;t<3;t++){
     const [r0,h0]=profile[t],[r1,h1]=profile[t+1]
     F(0xce9956,[point(a,r0,h0),point(b,r0,h0),point(b,r1,h1),point(a,r1,h1)],32,1,1,[[cols*i/32,h0*26],[cols*(i+1)/32,h0*26],[cols*(i+1)/32,h1*26],[cols*i/32,h1*26]])
    }
    if(j>=8&&i%4===0)tube(point(a,r-.018,y),point(a,profile[3][0],y+.305),.021,0x996c39,3,5)
    if(j)tube(point(a,r-.012,y),point(b,r-.012,y),.03,0xaa7939,3,4)
   }
  }
 }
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
  for(const a of [-1,1])for(const b of [-1,1])tube([x+.206*a,lo,z+.206*b],[x+.175*a,lo+.702,z+.175*b],.035,0xbc895b,3,6,.046)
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
  floor(-2.28,23.9,4.42,.36,y,honey,3)
  for(let i=0;i<13;i++){
   const x=-2.14+i*.334,h=.21+rnd()*.107
   cyl(x,24.07,.084,y,h,pick([cream,0xd9c69a,0x769a63,0xa46138]),0,7)
   cyl(x,24.07,.085,y+h*.27,h*.34,i%3?0xebddbf:0x586851,0,7)
   cyl(x,24.07,.072,y+h,.025,0xab8e5e,5,7)
  }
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
  const wrap=i>2?0xc4895e:0xb27958
  if(i===1||i===4){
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
  }else if(i===2||i===5){
   for(let j=0;j<4;j++){
    const w=y+.058*j,c=pick([0xaa6367,0x598b7e,0x38435b,wrap])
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
 for(const x of [3.2,-5.44]){
  const z=x>0?16.5:24.18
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
  const q=t=>pole(x,z,a,.03+.08*sin(t*5),y-t*l)
  tube(pole(1.28,53.85,a,3.71,y),q(0),.022,0x354621,17,3)
  tuft([x,y,z],.32,5,17)
  chain(sample(3,q),(u,v)=>tube(u,v,.014,0x2b4418,17,3))
  for(let j=0;j<10;j++){
   const b=q(j/10)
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
    floor(x-.23,z+s*w-.007,.46,.014,y+.104,0xc58e65,19)
    floor(x+s*.231-.008,z-w,.016,w*2,y+.104,0xc58e65,19)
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
   const hazeSeed=seed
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
   seed=hazeSeed
   tube(p,a,.019,0x473623,17,5,.004)
   for(let n=0;n<7;n++){
    const b=pole(a[0],a[2],2.4*n+j,.127+.049*rnd()+.056*cos(form+1.9*n),a[1]-.47*n/6+.063*sin(form*4+n))
    tube(a.map((v,k)=>v+(p[k]-v)*.56/hypot(...a.map((v,k)=>v-p[k]))),b,.009,0x493622,17,3,.004)
    const apex=pole(b[0],b[2],n*2.4,.05,b[1]+.174+rnd()*.17)
    tube(b,apex,.006,0x4f3721,17,3,.002)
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
   F(0xc6a27b,points,1,1,1,points.map(([x,,d])=>[x*6,d]))
  }
  for(const [x,z] of [[-9.33,61.9],[-1.68,63.38]]){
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
      base=mix(base,vec3(.809,.798,.744),.87)*(.943+.113*sampleGrit.x);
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
      if(idRim)base=mix(base,vec3(1.,.925,.775),1.-smoothstep(.016,.026,abs(P.y-.264)));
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
      float idLine=abs(P.y-.264);
      fixtures+=vec3(1.,.826,.59)*(2.71*(1.-smoothstep(.015,.022,idLine))+.2*exp(-17.*idLine));
    }
    if(idStock){
      float idGlow=exp(-.078*abs(P.y-4.2))*(.43+.53*smoothstep(36.,51.,idHull.y));
      fixtures+=idGlow*base*vec3(.59,.345,.171);
    }
    if(building==15.&&idHull.x< -8.1&&idHull.y>23.4&&idHull.y<48.8&&P.y<2.65){
      float idWash=exp(-1.82*abs(P.y-2.32))*(.54+.38*cos(idHull.y*9.21));
      fixtures+=base*vec3(.35,.309,.228)*idWash;
    }
 `)
 mat.fragmentShader=finish;mat.needsUpdate=true
 return ()=>{if(mat.fragmentShader===finish){mat.fragmentShader=original;mat.needsUpdate=true}}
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
 const restoreHull=hullFinish(base.material)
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
  index.needsUpdate=true;restoreHull?.();dispose(renderer)
 }}
}
