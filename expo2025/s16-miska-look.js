// S16-1 ミシュカ キッチン&バー。接地と隅の陰、灯の映り込み、外の短冊を抜ける日、材質の陰影。
import * as T from './lib/three.module.min.js'
import {air,shade,varying} from './light.js'
import {origin,G,F2,T0,ceilings} from './s16-miska-plan.js'
const {PI,min,max,abs,hypot,atan,sqrt,round,floor}=Math
// 陰の絵の範囲（店の座標）。r 2階の床、g 2階の高い壁の際、b 卓や台の上、a 地上の床。
export const field={a0:-7.95,b0:-10,w:10,d:32.4}
// 面の際の暗さ。高さ h の物から d 離れ、幅 s に見える時に、空間の半分のうち隠れる割合。
const near=(d,h,s)=>.5*(1-d/sqrt(d*d+h*h))*(2/PI)*atan(s/(2*max(d,.004)))
export const besideWall=1-near(.05,.55,4)
// 水平な板が、その下の点の空をふさぐ割合（長方形の形態係数）。
const quarter=(x,y)=>{const p=sqrt(1+x*x),q=sqrt(1+y*y);return (x/p*atan(y/p)+y/q*atan(x/q))/(2*PI)}
const roof=(x0,x1,y0,y1,z)=>quarter(x1/z,y1/z)-quarter(x0/z,y1/z)-quarter(x1/z,y0/z)+quarter(x0/z,y0/z)
// things は組み立てながら控えた物の足元。front の面（壁）は、見える側だけを暗くする。lamps は天井の線状の灯 [a,b,長さ,高さ]。
export function contact(things,lamps,mobile){
 const cell=mobile?.05:.025,W=round(field.w/cell),H=round(field.d/cell),N=W*H,map=[0,1,2,3].map(()=>new Float32Array(N).fill(1))
 // 長方形（中心 x,z、向き ux,uz、半幅 p,q）から reach までの点を回る。
 const around=(t,reach,fn,C=cell,w=W,h=H)=>{
  const ex=abs(t.ux)*t.p+abs(t.uz)*t.q+reach,ez=abs(t.uz)*t.p+abs(t.ux)*t.q+reach
  const i0=max(0,floor((t.x-ex-field.a0)/C)),i1=min(w-1,floor((t.x+ex-field.a0)/C)),j0=max(0,floor((t.z-ez-field.b0)/C)),j1=min(h-1,floor((t.z+ez-field.b0)/C))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=field.a0+(i+.5)*C-t.x,z=field.b0+(j+.5)*C-t.z;fn(j*w+i,x*t.ux+z*t.uz,z*t.ux-x*t.uz)}
 }
 const stand=(t,m,h,reach)=>around(t,reach,(n,u,v)=>{
  if(t.front&&v<-.03)return
  const du=max(0,abs(u)-t.p),dv=max(0,abs(v)-t.q),d=hypot(du,dv);if(d>=reach)return
  const s=2*(du>dv?t.q:t.p),k=1-(d/reach)**2;map[m][n]*=1-near(d,h,max(s,.01))*k
 })
 for(const t of things){
  if(t.k==='on')stand(t,2,min(t.h,.22),.24)
  else if(t.k==='ground')stand(t,3,min(t.h,.55),t.thin?.26:.75)
  else if(t.k==='stand'){stand(t,0,min(t.h,.55),t.thin?.26:.75);if(t.h>2)stand(t,1,.55,.75)}
 }
 // 天井の線状の灯から見て、卓と座面が隠す床。灯を長さの方向に刻み、板の影を床へ延ばす。縁の柔らかい影なので、倍の粗さで求める。
 const C=2*cell,w=W/2,h=H/2,slabs=things.filter(t=>t.k==='slab'),mark=new Int32Array(w*h),lost=new Float32Array(w*h),all=new Float32Array(w*h),below=new Float32Array(w*h).fill(1);let id=0
 for(const t of slabs)around(t,t.h*1.25,(n,u,v)=>{below[n]*=1-roof(-t.p-u,t.p-u,-t.q-v,t.q-v,t.h)*.9},C,w,h)
 const share=(d2,y)=>{const e=d2+y*y;return y*y/(e*e)}
 for(const [a,b,l,y]of lamps){
  const Y=y-F2
  around({x:a,z:b,ux:1,uz:0,p:l/2,q:0},3.2,(n,u,v)=>{const d=max(0,abs(u)-l/2);all[n]+=l*share(d*d+v*v,Y)},C,w,h)
  for(const e of [-.36,0,.36]){
   const x=a+l*e;id++
   for(const t of slabs){
    if(hypot(t.x-x,t.z-b)>2.8)continue
    const k=Y/(Y-t.h);around({x:x+(t.x-x)*k,z:b+(t.z-b)*k,ux:t.ux,uz:t.uz,p:t.p*k,q:t.q*k},0,(n,u,v)=>{
     if(mark[n]===id||abs(u)>t.p*k||abs(v)>t.q*k)return
     mark[n]=id;const i=n%w,c=field.a0+(i+.5)*C-x,g=field.b0+((n-i)/w+.5)*C-b;lost[n]+=l/3*share(c*c+g*g,Y)
    },C,w,h)
   }
  }
 }
 for(let n=0;n<w*h;n++)if(all[n])below[n]*=1-min(.62,.62*lost[n]/(all[n]+.09))
 const soft=(i,j)=>{const x=max(0,min(w-1.001,i/2-.25)),y=max(0,min(h-1.001,j/2-.25)),a=x|0,b=y|0,u=x-a,v=y-b,n=b*w+a;return (below[n]*(1-u)+below[n+1]*u)*(1-v)+(below[n+w]*(1-u)+below[n+w+1]*u)*v}
 const data=new Uint8Array(4*N)
 for(let n=0;n<N;n++){
  const r=map[0][n]*soft(n%W,(n/W)|0)
  data[4*n]=round(255*r);for(let m=1;m<4;m++)data[4*n+m]=round(255*map[m][n])
 }
 const t=new T.DataTexture(data,W,H,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=mobile?2:4;t.name='S16-1 接地の陰';t.needsUpdate=true
 return t
}
const n5=v=>v.toFixed(5),n7=v=>v.toFixed(7),f2=n5(F2),g0=n5(G)
const local=`
vec2 homeS(vec2 w){vec2 g=w-vec2(${n5(origin[0])},${n5(origin[1])});return vec2(g.x*${n7(origin[2])}+g.y*${n7(origin[3])},g.y*${n7(origin[2])}-g.x*${n7(origin[3])});}
vec2 turnS(vec2 w){return vec2(w.x*${n7(origin[2])}+w.y*${n7(origin[3])},w.y*${n7(origin[2])}-w.x*${n7(origin[3])});}
// 映り込む周り。zone 0 店内（桟の天井と線状の灯、西の窓）、1 白い階段室、2 外。blur は面の粗さ。
vec3 roomS(vec3 p,vec3 d,float blur,float zone,float day){
 if(zone>1.5)return mix(vec3(.20,.19,.16),vec3(.62,.74,.88),smoothstep(-.12,.35,d.y))*day+vec3(.020,.022,.034);
 if(zone>.5)return vec3(.92,.87,.78)*mix(.30,.60,smoothstep(-.6,.5,d.y));
 bool rear=p.z<-2.9;
 float high=rear?${n5(ceilings.rear-F2)}:${n5(ceilings.main-F2)},rise=high-p.y;
 vec3 c=mix(vec3(.105,.090,.066),vec3(.30,.205,.120),smoothstep(-.4,.4,d.y));
 float west=smoothstep(.12,.70,-d.x)*(1.-smoothstep(.40,.80,abs(d.y)));
 c=mix(c,vec3(.78,.90,1.02)*day+vec3(.010,.012,.018),.85*west);
 if(d.y>.04&&rise>.05){
  float run=rise/d.y,wide=.026+blur*min(run,6.);
  vec2 q=p.xz+d.xz*run;
  float step1=rear?1.6:1.62,along=q.y-(rear?-4.6:14.1);
  vec2 e=vec2(max(0.,abs(q.x+(rear?3.1:3.05))-.66),(fract(along/step1+.5)-.5)*step1);
  float on=rear?step(-8.7,q.y)*step(q.y,-3.7):step(-2.3,q.y)*step(q.y,15.);
  c+=vec3(2.3,2.07,1.72)*on*exp(-dot(e,e)/(wide*wide))*min(1.,.055/wide);
 }
 return c;
}
`
const grain=`
float hashS(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float cloudS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hashS(i),hashS(i+vec2(1.,0.)),f.x),mix(hashS(i+vec2(0.,1.)),hashS(i+1.),f.x),f.y);}
`
export const glazing=varying+air+local+`
uniform float captureFloor;varying float paneV;varying vec3 roundV;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 if(dot(roundV,roundV)>.2)n=normalize(roundV);
 if(dot(n,v)<0.)n=-n;
 float f=pow(1.-clamp(dot(n,v),0.,1.),4.);
 float day=(1.-night)*(1.-.7*after);
 // 0 窓、1 手すりの硝子、2 曇りガラス、3 硝子の器
 if(paneV>1.5&&paneV<2.5){gl_FragColor=vec4(haze(vec3(.66,.64,.52)*(.42+.40*day),P),.93);return;}
 vec2 h=homeS(P.xz),e=homeS(cameraPosition.xz);
 vec3 r=reflect(-v,n),d=vec3(turnS(r.xz).x,r.y,turnS(r.xz).y);
 bool outside=cameraPosition.y<${f2}||e.y>18.7+.1325*(-2.8-e.x)||e.y>14.9&&e.x<-5.8+.1325*(e.y-14.9);
 vec3 mirror=roomS(vec3(h.x,P.y-${f2},h.y),d,.012,outside?2.:0.,day);
 if(paneV>2.5){
  // 薄い硝子の器。縁ほど厚く見え、灯と窓が映る。
  float edge=pow(1.-clamp(dot(n,v),0.,1.),2.2),a=.09+.50*edge;
  vec3 body=mix(vec3(.36,.39,.38),vec3(.62,.66,.65),edge)*(.42+.48*day);
  gl_FragColor=vec4(haze(body+mirror*(.10+.75*f),P),min(.86,a+.35*f*dot(mirror,vec3(.33))));return;
 }
 vec3 tint=mix(vec3(.26,.30,.32)*(.22+.78*day),vec3(.36,.40,.41)*(.3+.7*day),paneV);
 float clear=mix(.05,.09,paneV),back=.07+.70*f,a=clear+back*(1.-clear);
 gl_FragColor=vec4(haze((tint*clear+mirror*back)/a,P),a);
}`
const inField=`vec2((h.x-(${n5(field.a0)}))/${n5(field.w)},(h.y-(${n5(field.b0)}))/${n5(field.d)})`
export const surface=varying+air+shade+local+grain+`
uniform float captureFloor;uniform sampler2D paperS,shadeS;
varying float finishV;varying vec3 roundV;varying vec4 lampV;
void main(){
 if(P.y<captureFloor)discard;
 float s=floor(finishV+.5);
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 if(dot(roundV,roundV)>.2){vec3 q=normalize(roundV);n=dot(q,v)<-.15?-q:q;}
 vec2 h=homeS(P.xz),sideways=turnS(n.xz);
 float up=P.y-${f2};
 vec4 shut=texture2D(shadeS,${inField}),by;
 {vec2 h2=h;h=h2+sideways*.05;by=texture2D(shadeS,${inField});h=h2;}
 vec3 base=col;
 float near=1.-smoothstep(.004,.03,max(length(dFdx(P)),length(dFdy(P))));
 float fine=1.-smoothstep(.002,.018,max(length(dFdx(U)),length(dFdy(U))));
 float day=(1.-night)*(1.-.45*dusk)*(1.-.75*after);
 vec4 l=lampV;
 if(s==2.){gl_FragColor=vec4(haze(base*1.5,P),1.);return;}
 // 戸の外。写真に写らないので、空と地面の明るさだけを置く。
 if(s==12.){float u=smoothstep(.3,1.9,U.y);gl_FragColor=vec4(haze(mix(vec3(.40,.42,.36),vec3(.72,.80,.86),u)*(.03+.97*day),P),1.);return;}
 // 物が床や卓に接する所、壁どうしの隅、床と天井の際の陰。灯と空の回り込みだけを弱め、直射日光は別に見る。
 bool upper=up>-.1;
 float y0=upper?up:P.y-${g0},high=h.y<-2.9?${n5(ceilings.rear-F2)}:${n5(ceilings.main-F2)},dark=1.;
 if(n.y>.6){
  if(y0<.03)dark=upper?shut.r:shut.a;
  else if((s==3.||s==16.)&&y0>.4&&y0<1.35)dark=shut.b;
 }else if(n.y<-.6)dark=y0<1.4?.58:upper?mix(1.,shut.g,.7):1.;
 else{
  dark=upper?mix(1.,min(1.,by.g/${n5(besideWall)}),.7):1.;
  dark*=mix(mix(1.,upper?by.r:by.a,.62),1.,smoothstep(.06,.75,y0));
  if(l.x>l.y)dark*=mix(.88,1.,smoothstep(0.,.38,abs(high-y0)));
 }
 // 階段。踏み面の奥と、蹴込みの下の隅。
 if(s==15.)dark=mix(.56,1.,smoothstep(0.,.17,U.y));
 bool ground=up<-.9;
 bool open=ground?l.w>.2:h.y>18.7+.1325*(-2.8-h.x)||h.y>14.9&&h.x<-5.8+.1325*(h.y-14.9);
 vec3 lit=(vec3(1.11,1.02,.88)*l.x*(1.+.24*(1.-day))+vec3(1.20,1.12,.98)*l.y+vec3(1.16,1.16,1.08)*l.z+vec3(1.06,1.12,1.18)*l.w*day*(open?.86:1.))*dark*(open?1.:1.05);
 // 会場の太陽の影の地図で、外の短冊と庇を抜けた日だけを落とす。
 float gate=smoothstep(.05,.12,l.w)*day*(1.-.85*rain),beam=0.;
 if(gate>.004){
  // 遠くの粗い影の地図では短冊の細い筋が斑になる。店内は、その距離だけ平均の割合へ移す。
  float away=open?0.:smoothstep(25.,34.,distance(cameraPosition.xz,P.xz));
  beam=mix(away<1.?lightAt(P,n):0.,.30,away)*sat(dot(n,sun))*gate*(open?1.:.86);
 }
 lit+=mix(vec3(.98,.87,.70),vec3(.92,.53,.28),dusk)*beam*(open?.86:1.);
 // 窓際の明るい所が白く飛ばないよう、強い光だけをゆるく抑える。
 float glare=max(lit.r,lit.g);if((open||ground)&&max(base.r,max(base.g,base.b))<.125)base*=1.+.62*(1.-smoothstep(.45,.95,glare));lit/=1.+(l.x>l.y&&!open?.62*max(0.,glare-.92):.40*max(0.,glare-1.05));
 vec3 extra=vec3(0.),r=reflect(-v,n);
 float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 vec2 rl=turnS(r.xz);vec3 d=vec3(rl.x,r.y,rl.y),spot=vec3(h.x,up,h.y);
 float zone=open?2.:(ground||l.y>max(l.x,l.z))?1.:0.;
 if(s==0.){
  // 塗り壁。ローラーのごく浅いむら。
  base*=1.+.045*(cloudS(U*52.+P.y)-.5)*near+.020*(cloudS(U*2.3)-.5);
 }
 if(s==1.){extra=roomS(spot,d,.05,zone,day)*mix(base*.95,vec3(1.),rim)*mix(.55,1.,dark);lit*=.48;}
 if(s==11.){
  // 磨き筋のあるステンレス
  float a=cloudS(vec2(U.x*1.3,U.y*240.)),b=smoothstep(-.6,.9,r.y);
  base*=.80+.20*a*fine;extra=roomS(spot,d,.13,zone,day)*mix(base*.80,vec3(1.),rim)*mix(.6,1.,dark);lit*=.62;
 }
 if(s==3.){
  // 柾目に近いオーク。細かな導管と、広い板の色むら。
  float line=floor(U.y/.14),row=hashS(vec2(line,7.)),part=floor(U.x/1.25+row*3.);
  float fibre=cloudS(vec2(U.x*3.1+row*30.+part*5.,U.y*150.))*.62+cloudS(vec2(U.x*.7+row*9.,U.y*30.))*.38;
  base*=.90+.10*hashS(vec2(part,line+3.))+.24*(fibre-.5)*mix(.35,1.,fine);
  extra=roomS(spot,d,.10,zone,day)*(.035+.34*rim)*dark;
 }
 if(s==4.||s==15.){
  // 織物調の床材。灰緑の横糸と生成りの縦糸。
  float a=hashS(floor(vec2(h.x*14.,h.y*260.))),b=hashS(floor(vec2(h.x*330.,h.y*26.))),c=cloudS(h*3.1);
  base*=.90+.13*c+(.26*(a-.5)+.18*(b-.5))*near;
  extra=lit*.05*rim;
 }
 if(s==5.||s==16.)extra=roomS(spot,d,.085,zone,day)*(.045+.42*rim)*mix(.5,1.,dark);
 if(s==6.||s==14.){
  // 杉の縦羽目（14 は軒天の長い板）。板ごとの色と節、継ぎ目の陰。
  vec2 q=U;float w=s==6.?.105:.12,line=floor(q.x/w),t=hashS(vec2(line,11.));
  float fibre=cloudS(vec2(q.x*62.+t*20.,q.y*1.7+t*9.))*.6+cloudS(vec2(q.x*150.,q.y*4.+t*5.))*.4;
  vec2 k=vec2(q.x/w,q.y/.62+t*7.),e=fract(k)-.5;float knot=step(.72,hashS(floor(k)+5.))*(1.-smoothstep(.02,.10,length((e-vec2(hashS(floor(k))-.5,.2)*.5)*vec2(.55,3.2))));
  base*=.80+.30*t+.30*(fibre-.5)*mix(.4,1.,fine)-.42*knot*fine;
  float edge=abs(fract(q.x/w)-.5);base*=(1.-.62*smoothstep(.455,.49,edge)*mix(.45,1.,fine))*(1.+.10*smoothstep(.42,.45,edge)*fine);
  if(s==14.)extra=lit*.06*rim;
 }
 if(s==7.){
  // 木の細い桟を並べた天井。桟と黒い目地。
  // 目地は溝として扱い、斜めから見ると隣の桟の側面が見える。溝の深さ20mmは見た目からの仮定。
  float q=fract(U.y/.062),t=hashS(vec2(floor(U.y/.062),2.));
  float gap=smoothstep(.72,.76,q)*(1.-smoothstep(.94,.98,q));
  float lean=-turnS(v.xz).y/max(.05,-v.y),reach=(lean>0.?.96-q:q-.74)*.062/max(.001,abs(lean));
  float flank=1.-smoothstep(.10,1.,max(0.,reach)/.020);
  gap*=mix(1.,.45,flank*step(0.,-v.y));
  float fibre=cloudS(vec2(U.x*3.+t*40.,U.y*210.));
  base*=mix(.80,(.86+.18*t+.16*(fibre-.5))*(1.-.92*gap)*(1.+.10*smoothstep(.66,.71,q)*(1.-smoothstep(.71,.74,q))),mix(.25,1.,near));
 }
 if(s==8.){
  // 小石を洗い出した舗装
  vec2 c=floor(h*92.);float a=hashS(c),b=cloudS(h*30.);
  base*=mix(1.,.62+.62*a,near)*(.90+.18*b);
  if(a>.86)base*=mix(vec3(1.),vec3(1.25,1.0,.78),near);
 }
 if(s==9.){float q=fract(U.x/.022);base*=mix(.7,.28+1.05*smoothstep(.28,.42,q)*(1.-smoothstep(.82,.95,q)),near);}
 if(s==10.){
  vec2 q=fract(U/.06)-.5;float d=length(q);
  float a=(1.-smoothstep(.22,.30,d))*near;
  base*=mix(1.,.86,step(.30,d));base=mix(base,min(base*2.1,vec3(.80,.78,.74)),a);extra+=lit*a*(.06+.22*smoothstep(-.2,.3,q.y));
 }
 if(s==13.)extra=roomS(spot,d,.018,zone,day)*(.055+.62*rim)*mix(.6,1.,dark);
 if(s>=20.){
  vec4 ink=texture2D(paperS,U);
  if(s>=40.){if(ink.a<.40)discard;ink.rgb/=max(ink.a,.01);}
  base*=ink.rgb;
  if(s>=30.&&s<40.){gl_FragColor=vec4(haze(base*1.10+vec3(.03)*rim,P),1.);return;}
  if(s==20.)extra=lit*.04*rim;
  // 釉をかけた陶器の絵
  if(s==22.)extra=roomS(spot,d,.022,zone,day)*(.050+.55*rim)*mix(.6,1.,dark);
 }
 gl_FragColor=vec4(haze(max(base*lit+extra,vec3(0.)),P),1.);
}`
