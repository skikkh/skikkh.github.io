import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {patterns} from './flag-shapes.js'

// 避難経路図の右を x、下を z とする。外装の原点を共有し中央の引戸から出入りする。
const angle=Math.atan2(-.29822,.95450)+Math.PI*.75,C=Math.cos(angle),S=Math.sin(angle)
const active=new WeakMap(),pi=Math.PI,tau=2*pi,clamp=t=>Math.max(0,Math.min(1,t))
const [F,G,H]=[.145,5.982,10.897]
const span=(a,b,t)=>a+(b-a)*t
function inside(x,z,ring){
 let yes=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[u,v]=ring[j]
  if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
 }
 return yes
}
function segment(x,z,a,b,u,v){
 const p=u-a,q=v-b,t=clamp(((x-a)*p+(z-b)*q)/Math.max(1e-9,p*p+q*q))
 return (x-a-p*t)**2+(z-b-q*t)**2
}
// 区画の外は会場の判定を継続。上階・階段は同じ平面位置でも歩行中の目の高さで選ぶ。
export function turkmenLevel(scene,x,z,eye){
 if(x<61||x>118||z<144||z>208)return
 const model=active.get(scene)
 if(!model)return
 const a=x-89.41,b=z-174.56
 return model.level(C*a-S*b,S*a+C*b,eye-1.67)
}

export function turkmenVisit(scene,light,mobile,uniform){
 let model
 return (camera,seconds)=>{
  const {x,y,z}=camera.position
  const near=(x-89.41)**2+(z-174.56)**2+(y-6)**2
  if(model&&near>66**2){
   active.delete(scene)
   uniform.value=0
   model.release()
   model=null
  }
  if(!model&&near<56**2){
   model=buildTurkmen(scene,light,mobile)
   active.set(scene,model)
   uniform.value=1
  }
  if(model)model.update(camera.position,seconds)
 }
}

const vert=`
attribute vec3 ink;
attribute float surface;
varying vec3 P,Q,A;
varying vec2 U;
flat out int finish;
void main(){
 Q=position;
 A=ink;
 U=uv;
 finish=int(surface+.5);
 vec4 world=modelMatrix*vec4(position,1.);
 P=world.xyz;
 gl_Position=projectionMatrix*viewMatrix*world;
}`
const frag=air+`
varying vec3 P,Q,A;
varying vec2 U;
flat in int finish;
uniform sampler2D texts,grain,baseShadows;
uniform float captureFloor,clock35;
float band(float a,float size){
 return 1.-smoothstep(size,size+max(fwidth(a),.0001),abs(a));
}
float edge(float x){return abs(fract(x+.5)-.5);}
float diamond(vec2 p){return edge(p.x)+edge(p.y);}
float star(vec2 p){p=abs(p);return max(max(p.x,p.y),(p.x+p.y)*.7071);}
// 茶席14、内覧13、訪問19。段付きの菱形、小紋、黒い縁取りと多重の耳。
vec3 weave(vec2 uv,vec3 base){
 vec2 p=uv*vec2(4.12,4.52);
 vec2 q=fract(p)-.5;
 float w=max(fwidth(p.x),fwidth(p.y));
 vec2 v=abs(q);
 float outer35=max(max(v.x*.94,v.y*1.08),(v.x+v.y)*.697);
 float small=abs(v.x+v.y-.76);
 float teeth=abs(fract((max(v.x,v.y)+min(v.x,v.y)*.36)*14.)-.5);
 vec3 ink35=vec3(.026,.012,.021),cream35=vec3(.805,.659,.427);
 vec3 deep=mix(ink35,base,.36);
 vec3 c=base*(.936+.102*step(0.,q.x*q.y));
 c=mix(c,ink35,.862*band(outer35-.301,.049));
 c=mix(c,cream35,.78*band(outer35-.314,.008));
 c=mix(c,deep,.817*band(outer35-.214,.048));
 c=mix(c,cream35,.824*band(outer35-.215,.012));
 c=mix(c,mix(cream35,vec3(.103,.212,.184),step(0.,q.x*q.y)),.879*band(outer35-.154,.041));
 c=mix(c,ink35,.84*band(outer35-.10,.019));
 c=mix(c,vec3(.889,.519,.126),.892*band(v.x+v.y,.047));
 c=mix(c,ink35,band(small,.049));
 c=mix(c,cream35,.81*band(small,.009));
 c=mix(c,cream35,.72*band(abs(v.x-v.y),.014)*band(outer35-.413,.057));
 c=mix(c,deep,.845*band(teeth,.073)*band(outer35-.268,.079));
 float warp=sin(uv.x*906.068)*sin(uv.y*792.065);
 c*=1.+.17*warp*(1.-smoothstep(.011,.032,w));
 return mix(c,base*.724+vec3(.046,.021,.015),smoothstep(.086,.782,w));
}
vec3 carpet35(vec2 p,vec3 a){
 vec2 q=min(p,1.-p);
 float rim=min(q.x,q.y*1.45);
 float along=q.x<q.y*1.45?p.y*26.:p.x*18.;
 vec3 c=weave(p*vec2(1.086,1.912),a);
 vec3 red35=vec3(.188,.009,.024);
 vec3 trim35=mix(red35,vec3(.031,.019,.026),band(rim-.077,.037));
 float bud35=edge(along)+abs(rim-.077)*9.;
 trim35=mix(trim35,vec3(.642,.473,.293),band(bud35-.294,.052));
 trim35=mix(trim35,vec3(.592,.258,.084),band(edge(32.*rim),.092));
 return mix(c,trim35,1.-smoothstep(.118,.124,rim));
}
vec3 patch35(vec2 p){
 vec2 a=vec2(p.x*6.5,p.y*7.);
 vec2 b=vec2(a.x+a.y,a.x-a.y);
 vec2 tile=floor(b);
 float t=fract(sin(dot(tile,vec2(11.32,47.5)))*4567.147);
 vec3 col=t<.21?vec3(.006,.151,.179):t<.437?vec3(.463,.053,.046):t<.558?vec3(.148,.035,.084):t<.719?vec3(.044,.036,.057):t<.865?vec3(.716,.497,.207):vec3(.743,.641,.462);
 col*=1.-.504*band(min(edge(b.x),edge(b.y)),.024);
 vec2 q=abs(p-.5);
 return mix(col,carpet35(p,vec3(.195,.013,.025)),smoothstep(.365,.369,max(q.x,q.y*.91)));
}
vec3 atlas35(float id,vec2 p){
 vec2 loc=(vec2(mod(id,4.),5.-floor(id/4.))+clamp(p,vec2(.006),vec2(.994)))/vec2(4.,6.);
 vec3 c=texture2D(texts,loc).rgb;
 return c*(.475+.525*c);
}
vec3 screen(vec2 uv){
 float t=mod(clock35,214.25),y=uv.y,id=mod(floor(uv.x),4.);
 vec2 p=vec2(fract(uv.x),y);
 vec3 cream=vec3(1.,.94,.82),gold=vec3(.94,.49,.117);
 if(t<2.27){
  if(id<.5||id==2.)return atlas35(id==2.?10.:11.,p);
  return atlas35(14.,vec2(p.x,.5+.5*y));
 }
 if(t>=145.85&&t<151.56){
  // 左右の織物が中央から開く（MNvkKGCMy9s、145.85〜151.56秒）。
  float slide=smoothstep(148.13,151.56,t),x=uv.x-3.5;
  float movement=x-slide*sign(x)*.91;
  if(abs(x)<slide*.91)return atlas35(7.,vec2(.5+.5*x,y));
  vec2 q=vec2(movement+.5,y);
  float border=min(min(edge(q.x),y),1.-y);
  vec3 base=mod(floor(q.x),2.)==0.?vec3(.31,.009,.053):vec3(.68,.16,.105);
  vec3 rug=weave(q*vec2(.81,1.46),base);
  if(border<.101)rug=weave(q*vec2(1.88,3.18),vec3(.21,.015,.043));
  if(border<.018||abs(border-.1)<.009)rug=cream*.86;
  return rug;
 }
 if(t>=24.02&&t<=44.39){
  vec2 q=vec2(fract(uv.x*1.54+.051*t),y+.052*cos(uv.x*3.1+t));
  vec3 emerald=vec3(.006,.18,.114)+.37*gold*band(edge(star(p-.5)*4.),.017);
  vec2 a=vec2(q.x,(q.y-.19-.083*abs(q.x-.5))/.403);
  if(a.y<0.||a.y>1.||a.x<.066||a.x>.933)return emerald;
  return mix(cream,atlas35(13.,a),.38+.373*cos(q.x*6.283))*(.81+.18*sin(a.x*3.14));
 }
 if(t>=12.49&&t<24.02||t>=63.77&&t<70.65)return atlas35(12.,p);
 if(t>=151.56&&t<166.51)return atlas35(7.,p);
 if(t>=98.10&&t<109.51||t>=198.29)return atlas35(13.,p);
 // 馬と草原（協会写真、会期映像140.15・143.58秒）。他の場面は観測した静止図柄で代用。
 if(y<.095||y>.905)return weave(vec2(uv.x,y)*2.06,vec3(.028,.265,.277));
 if(t>=109.51&&t<138.||t>=181.24&&t<198.29){
  if(id==0.||id==2.)return weave(uv*vec2(.862,2.),vec3(.42,.013,.016));
 }
 // 画面ごとに小さな馬を繰り返さず、犬・天幕・馬・花を一続きにする。
 vec2 pano=vec2(fract((uv.x-3.5)/4.52+.5),(y-.095)/.81);
 vec3 h=texture2D(texts,vec2(.001+.998*pano.x,(1.005+.99*pano.y)/6.)).rgb;
 return h*(.578+.422*h);
}
void main(){
 if(P.y<captureFloor)discard;
 int f=finish;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=normalize(cameraPosition-P);
 float dark=max(night,smoothstep(.08,.96,after));
 vec3 c=A,ray=reflect(-eye,n);
 vec2 uv=U;
 float gloss=0.;
 if(f>=32&&f<48){
   vec2 label35=vec2(gl_FrontFacing?U.x:1.-U.x,U.y);
   c=atlas35(float(f-32),f==34?vec2(label35.x,.75*label35.y):label35);
   if(f==34){
    if(c.b<.55)discard;
    c=vec3(1.55,1.45,1.37);
   }
   if(f==32&&c.b>.536)discard;
 }else if(f==25){
   // 入口上の金色の欄間、シール材と細い反射。
   float stripe=band(uv.y-.122,.013)+band(uv.y-.668,.013);
   float glow=.192*band(uv.y-.491-.058*sin(uv.x*1.914),.027);
   c=vec3(.705,.491,.152)*(.754+.174*uv.y+glow+.238*stripe);
   c+=vec3(.093,.082,.018)*band(edge(uv.x/1.389),.021);
   gloss=.31;
 }else if(f==26){
   // 受付脇の発光面。都市景の手前に白・青・緑の環。環内の細字は未判読。
   vec2 p=vec2(uv.x-.46,(uv.y-.53)*3.25);
   float r=length(p);
   c=mix(vec3(.053,.335,.628),vec3(.12,.689,.962),uv.y);
   c+=.058*sin(uv.y*31.);
   if(uv.y<.393){
    vec2 q=vec2(uv.x*11.,uv.y*71.);
    c=mix(vec3(.102,.335,.149),vec3(.94,.938,.91),step(uv.y,.282+.096*cos(floor(q.x)*2.1)));
    c*=1.-.47*band(edge(q.y),.16)*step(.19,fract(q.x));
   }
   if(r<.475){
    float a=atan(p.y,p.x);
    c=mix(vec3(.046,.574,.227),vec3(.113,.576,.863),step(.28,r));
    c=mix(c,vec3(.901,.967,.977),sat(band(r-.417,.014)+band(r-.469,.012)+band(r-.299,.013)));
    c+=vec3(.361,.296,.264)*band(edge(a*12.7324),.163)*band(r-.363,.028);
    c=mix(c,vec3(.036,.283,.554),step(abs(p.x),.141)*step(abs(p.y+.026),.149));
    c+=.21*band(edge(p.x*16.),.084)*step(r,.142);
   }
 }else if(f==27){
   // 会場写真29。掲示の輪郭、禁止の図記号と下部の印字跡。判読不能な文言は作らない。
   vec2 p=vec2(uv.x-.5,(uv.y-.643)*1.43);
   float ring=length(p);
   vec3 maroon=vec3(.409,.088,.076);
   float line=band(ring-.334,.021)+band(p.x+p.y,.026)*step(ring,.334);
   line+=step(abs(p.x-.01),.102)*step(abs(p.y-.003),.073);
   line+=step(-.25,p.x)*step(p.x,-.063)*band(p.y-.018,.037);
   line+=band(min(edge(uv.x),edge(uv.y)),.036);
   float plate=step(uv.y,.259);
   c=mix(vec3(.974,.921,.809),maroon,sat(line+plate));
   c+=.31*plate*band(edge(uv.y*17.),.115)*step(.092,uv.x)*step(uv.x,.897)*step(.058,uv.y);
 }else if(f==1){
   c*=.985+.015*sin(uv.x*177.+2.*sin(uv.y*5.));
   gloss=.085;
 }else if(f==2){
   c*=.67+.17*n.y+.29*pow(1.-abs(dot(n,eye)),2.);
   gloss=.43;
 }else if(f==28){
   c=carpet35(uv,c);
 }else if(f==29){
   c=patch35(uv);
 }else if(f==30){
   vec2 r=uv*vec2(12.,7.);
   float ikat=edge(r.x+.314*sin(3.14*r.y));
   c=mix(c,vec3(.15,.018,.049),.901*band(ikat,.123));
   c*=.79+.19*sin(r.x*25.);
   c=mix(c,vec3(.093,.019,.011),step(.43,edge(uv.y+.5)));
 }else if(f==31){
   // 衣装廊下の斜め格子、透かし穴、細い化粧目地。
   vec2 r=Q.xz*vec2(1.1,1.23);
   vec2 d=vec2(r.x+r.y,r.x-r.y);
   float joint=min(edge(d.x),edge(d.y));
   float punch=length(fract(d*7.)-.5);
   float line35=max(band(joint-.05,.013),band(diamond(d)-.541,.017));
   c*=.875+.118*sin(Q.z*82.+3.*sin(Q.x*11.));
   c*=1.-.812*sat(line35+band(punch,.147)+band(joint,.018));
   c+=vec3(.119,.07,.031)*band(joint-.084,.014);
 }else if(f==52||f==53){
   // 黒いビロードの飾り台。銀の細環、列状の飾り板と垂れ飾り。皿には同心の金線。
   vec2 p=uv-.5;
   float tier=step(.5,A.r);
   float bib=p.y+.143-1.57*p.x*p.x;
   float r=length(p*vec2(1.36,1.113))-tier*.063;
   float a=atan(p.x,p.y+.083);
   float spoke=edge(a*2.54648);
   float link35=band(bib-.382,.023)+band(bib-.34,.01);
   float outer=band(r-.26,.026)+.6*band(r-.19,.01)+band(r-.125,.031);
   float medallion=band(spoke-.19,.14)*band(r-.195,.088)+band(r,.084);
   float fringe=band(edge(p.x*16.),.212)*step(-.32,bib)*step(bib,-.166)*step(abs(p.x),.214);
   float shine=.544+.251*sin(93.*r-5.*eye.y)+.317*band(spoke,.172);
   vec3 metal=mix(vec3(.896,.818,.661),vec3(.965,.639,.197),tier);
   if(f==52){
    c=vec3(.008,.009,.011)*(.686+.319*abs(p.x));
    c=mix(c,shine*metal,sat(link35+outer+medallion+fringe));
    c=mix(c,vec3(.409,.014,.008),sat(band(r,.044)+band(spoke,.112)*band(r-.194,.029)));
   }else{
    r=length(p)*2.;
    c=mix(c,metal,sat(band(r-.946,.051)+band(r-.718,.024)+band(r-.589,.033)+band(edge(a*2.864),.299)*band(r-.81,.075)));
    c=mix(c,mix(metal,vec3(.044,.094,.136),band(spoke,.21)),band(star(p)-.18,.066));
    c*=.883+.134*cos(31.*r);
   }
 }else if(f==54){
   float r=length(uv-.5);
   vec2 p=vec2(uv.x*1.43,uv.y*1.354);
   c=mix(c,weave(p,c),1.-smoothstep(.218,.311,r));
   c*=1.-.784*band(min(edge(uv.x),edge(uv.y))-.016,.01);
 }else if(f==55){
   // 売店の照明と照明の間に、上下の切れない四方対称の紋を一列だけ通す。
   vec2 q=abs(vec2(fract(uv.x)-.5,(uv.y-.255)*2.21));
   vec2 p=vec2(q.x+q.y,abs(q.x-q.y));
   float d=abs(max(p.x-.246,p.y-.081));
   float knot=band(d,.012)*step(.019,p.y)+band(p.x-.122,.013)*step(p.y,.088);
   knot+=band(p.x-.311,.012)*step(.064,p.y)*step(p.y,.117);
   c*=1.-.724*sat(knot);
 }else if(f==61||f==62){
   // 食堂13・夕食34。同じ支柱の上で、昼の開傘と夜の収納状態を分ける。
   if((f==61&&dark>.65)||(f==62&&dark<=.65))discard;
   c*=.812+.186*abs(n.y)+.133*max(.0,dot(n,sun));
   if(A.r>.3)c+=vec3(.184,.094,.016)*band(edge(uv.x),.014);
 }else if(f==63){
   vec2 q=vec2(uv.x*6.6,uv.y*3.9);
   c=mix(c,vec3(.886,.574,.234),band(edge(q.x+q.y*1.07),.08)*band(edge(q.x-q.y*1.07),.15));
   c=mix(c,vec3(.412,.211,.063),band(edge(uv.x*7.),.065)*band(abs(uv.x-.5)-.12,.147));
 }else if(f==56){
   float joint=edge((Q.y-5.982)*13.21);
   float lace=diamond(uv*vec2(22.,7.));
   c*=1.-.398*band(joint,.021);
   if(Q.y<6.33)c=mix(c,vec3(.73,.524,.231),.632*band(lace-.451,.06));
 }else if(f==58){
   vec2 p=uv-.5;
   c*=1.-.517*band(edge(uv.y*12.),.158)*step(abs(p.x),.401)*step(abs(p.y),.31);
   c=mix(c,vec3(.51,.29,.143),.621*band(p.y-.358,.019));
 }else if(f==50){
   vec2 r=vec2(uv.x,uv.y*2.476);
   vec2 d=abs(fract(r)-.5);
   float motif=star(d);
   float stitch=band(motif-.373,.024)+band(motif-.218,.025)+band(d.x+d.y-.113,.043);
   c=mix(c,vec3(.528,.295,.081),sat(.62*stitch+.57*band(edge(r.y)-.082,.018)));
 }else if(f==51){
   float x=Q.x+4.86,y=Q.z+3.182;
   float r=length(vec2(x,y));
   float w=abs(x+.134*y+1.364*sin(y*.551))+.824*cos(.965*y);
   float d=min(5.414-w,6.702-r);
   c=mix(vec3(.592,.407,.233),c,smoothstep(-.02,.02,d));
   c*=1.-.224*band(d,.018);
   c+=.113*exp(-1.362*abs(d));
   c*=1.-.043*band(min(edge(Q.x/1.21),edge(Q.z/1.21)),.002);
   gloss=.065;
 }else if(f==48){
   vec2 p=uv*vec2(7.,10.);
   float d=diamond(p);
   c=mix(c,vec3(.876,.53,.224),.54*band(d-.452,.043));
   c=mix(c,vec3(.06,.012,.017),.81*band(d-.397,.035));
   c*=.65+.315*step(.031,edge(p.x));
 }else if(f==49){
   vec2 r=uv*vec2(9.45,5.4);
   float d=star(fract(r)-.5);
   vec3 k=mix(vec3(.277,.067,.025),vec3(.893,.58,.244),band(d-.276,.036));
   c=mix(c,k,band(d-.32,.135));
   c*=1.-.669*band(d,.112);
 }else if(f==3){
   c=weave(uv,c);
 }else if(f==4||f==5){
   vec2 orient35=f==5?Q.xz:vec2(Q.x+Q.z,Q.z-Q.x)*.707107;
   vec2 p=abs(fract(orient35/(f==5?1.1:.606)+.5)-.5);
   if(f==5)c=mix(c,vec3(.53,.37,.21),.86*band(min(p.x,p.y),.044));
   else c*=1.-.207*band(min(p.x,p.y),.055);
   c=mix(c,f==5?vec3(.27,.043,.018):vec3(.59,.167,.036),band(max(p.x,p.y),f==5?.044:.078));
   c*=1.-.16*band(min(p.x,p.y),.0017);
   if(f==4&&Q.x> -8.63&&Q.x<7.45&&Q.z>2.55){
    float outer35=abs(Q.z-3.772);
    float braid35=abs(outer35-1.016);
    vec2 braidUV=vec2(Q.x*6.7,braid35*7.2);
    if(braid35<.088)c=mix(vec3(.896,.79,.61),vec3(.463,.277,.091),band(diamond(braidUV)-.487,.078));
   }
   gloss=.145;
 }else if(f==6){
   float b=edge(uv.y/1.04);
   float symbol=band(diamond(uv*vec2(4.4,6.))-.43,.071)*band(b,.049);
   c*=1.-vec3(.33,.60,.62)*sat(band(b-.096,.003)+band(b-.15,.005)+symbol);
 }else if(f==7){
   float d=star(vec2(uv.x-.5,fract(uv.y*3.)-.5));
   c*=1.-.36*sat(band(d-.233,.009)+band(d-.159,.007)+band(abs(uv.x-.5)-.48,.006)+band(edge(uv.y*3.)-.03,.009));
 }else if(f==8){
   c*=1.-.126*band(diamond(uv*9.)-.5,.018);
   c*=.96+.04*sin(uv.y*100.);
 }else if(f==9||f==19){
   if(f==19){
    vec2 a=Q.xz+vec2(3.55,3.7);
    vec2 d=mat2(-.464059,.885804,-.885804,-.464059)*ray.xz;
    float b=dot(a,d),l=max(.0001,dot(d,d));
    float dist=(-b+sqrt(max(.0,b*b+l*(27.984-dot(a,a)))))/l;
    vec2 q=a+d*dist;
    uv=vec2(mod(atan(q.y,q.x)+1.691,6.2831853)*1.529+1.5,(4.964+ray.y*dist)/5.135);
   }
   c=uv.y>0.?screen(uv)*(f==19?.64:1.):vec3(.042,.108,.016);
 }else if(f==10){
   // 球面LED。Unilumin映像 79.17秒の雲と陸のコントラスト、会場写真29の細かい素子。
   vec3 q=normalize(Q-vec3(-4.86,6.984,-3.182));
   vec2 p=vec2(q.x-.411*q.y,q.y-.727*q.z)+.372*vec2(sin(q.z*7.173+q.y),sin(q.x*6.67-q.z));
   float g=texture2D(grain,p*.68).r,gr=texture2D(grain,p*1.67).b;
   float outline=sin(q.y*5.9+q.z*3.)*.42+cos(5.9*q.x+q.z*9.6)*.17+sin(q.x*21.+q.z*14.)*.08;
   float land=smoothstep(.23,.31,outline+.353*g+.166*gr);
   float bank=sin(4.73*p.x+sin(12.*p.y)*.38)+.59*cos(p.y*6.9+.44*cos(p.x*17.));
   float mist=smoothstep(.249,.82,.24*bank+.49*gr+.477*g+.104*sin(q.z*36.+q.x*43.));
   c=mix(vec3(.165,.246,.518),mix(vec3(.258,.233,.132),vec3(.224,.322,.149),gr),land);
   c=mix(c,vec3(.874,.882,.95),mist*.697)*(.712+.288*smoothstep(-.92,.4,q.y));
   c+=vec3(.073,.082,.147)*pow(max(.0,1.-abs(dot(n,eye))),2.);
   vec2 led=uv*vec2(320.,160.);
   c*=1.-.42*band(min(edge(led.x),edge(led.y)),.06)*(1.-smoothstep(.28,.76,fwidth(led.y)));
   gloss=.104;
 }else if(f==23){
   // 背後の透過表示。薄い隙間越しに展示台の奥行きを残す。
   vec2 p=uv*vec2(34.,9.);
   vec2 f=fract(p)-.5;
   float r=length(f+.124*sin(floor(p.y)*4.));
   float field35=texture2D(grain,uv*vec2(.918,1.329)).r;
   float glitter=texture2D(grain,uv*vec2(12.718,3.311)).g;
   vec3 fruit=mix(vec3(.612,.052,.091),vec3(.098,.464,.376),step(.7,uv.x));
   if(uv.x<.265)fruit=vec3(.835,.769,.497);
   c=mix(vec3(.173,.256,.167),fruit*(1.-r*.783)+.27*max(0.,.95-length(f+.144)*4.),1.-smoothstep(.42,.51,r));
   c=mix(c,vec3(.667,.683,.647),.27);
   c=mix(c,vec3(.139,.243,.151),smoothstep(.527,.759,field35)*.87);
   c+=vec3(.84,.79,.62)*smoothstep(.689,.814,glitter);
 }else if(f==24){
   vec2 p=vec2(gl_FrontFacing?fract(uv.x):1.-fract(uv.x),uv.y);
   c=atlas35(2.,vec2(p.x,.786+p.y*.204));
   if(p.y<.044||p.y>.959)c=vec3(.605,.895,.757);
 }else if(f==11||f==59||f==60){
   // 内覧15の煉瓦の記念建築と内覧12・協会05の市街、訪問15の織物。
   vec2 p=clamp(uv,.0,1.);
   if(f==60){
    vec2 tile=vec2(5.6*p.x,4.2*p.y);
    vec2 panel=fract(tile);
    float j=fract(sin(dot(floor(tile),vec2(71.49,21.82)))*1847.323);
    vec3 dye=j<.276?vec3(.052,.198,.472):j<.433?vec3(.843,.466,.131):vec3(.636,.012,.081);
    c=mix(patch35(p),carpet35(panel,dye),.667);
    c*=.916+.192*sin(p.x*46.+sin(p.y*5.38));
   }else{
    vec2 loc=vec2(p.x*.496+.002+step(58.5,float(f))*.5,(.008+.984*p.y)/6.);
    c=texture2D(texts,loc).rgb;
    c*=.391+.609*c;
   }
   float led=1.-smoothstep(.176,.69,fwidth(p.y)*186.);
   c*=1.-.336*led*band(min(edge(p.y*186.),edge(p.x*355.)),.065);
   c+=vec3(.052,.061,.082)*pow(1.-abs(dot(eye,n)),2.);
 }else if(f==12){
   c*=.8+.2*step(.19,diamond(uv*5.));
 }else if(f==13){
   float h=dot(floor(U*294.),vec2(122.13,32.94));
   c*=.78+.29*fract(sin(h)*43758.5);
   if(Q.y>6.54&&Q.y<6.58){
    vec2 a=Q.xz+vec2(4.86,3.182);
    vec2 b=vec2(.76754*a.x-.641*a.y,.641*a.x+.76754*a.y);
    float flowers=min(length(b-vec2(.223,1.011)),length(b-vec2(-.426,1.168)));
    float stalk=min(length(b-vec2(.086,.822)),length(b-vec2(-.377,.934)));
    float thick=length(b-vec2(-.099,1.225));
    float cushion=max(exp(-9.*flowers),exp(-12.*stalk));
    float diffuse=max(exp(-7.86*thick),max(cushion,1.-smoothstep(.367,.87,length(b))));
    c=vec3(.584,.488,.403)*(.841+.324*fract(sin(h)*43758.5))*(1.-.61*diffuse);
    c*=.985+.147*(texture2D(grain,Q.xz*3.33).b-.5);
   }
 }else if(f==18){
   vec2 p=vec2(Q.x*.975+Q.z*.223,Q.z*.975-Q.x*.223);
   c*=1.-.18*band(min(edge(p.x/.608),edge(p.y/.604)),.002);
   c*=.959+.04*sin(p.x*177.+sin(p.y*63.));
 }else if(f==20){
   vec2 p=vec2(uv.x+uv.y,uv.x-uv.y)*8.;
   vec2 d=vec2(edge(p.x),edge(p.y));
   c=mix(c,vec3(.982,.81,.57),.88*sat(band(max(d.x,d.y)-.22,.045)+band(d.x+d.y,.108)));
   c*=1.-.38*band(max(d.x,d.y)-.46,.021);
 }else if(f==21){
   vec2 p=vec2(Q.z*2.426,(Q.y-11.403)*2.426);
   float d=diamond(p);
   c*=1.-.244*band(d-.372,.027)-.114*band(d-.426,.016);
   c+=.137*band(d-.32,.023);
 }else if(f==64){
   vec2 p=vec2(Q.z+.912*Q.x,Q.x-Q.z*.34);
   float v=texture2D(grain,p*.673).g;
   float c35=texture2D(grain,p*2.813).r;
   float vein=edge(4.126*p.x+v*1.668+.413*sin(p.y*12.761)+.51*c35);
   c*=.874+.161*c35+.075*v-.279*band(vein,.059)-.086*band(vein-.124,.021);
   gloss=.14;
 }else if(f==65){
   c*=.765+.209*abs(n.y)+.038*sin(Q.y*152.);
   c+=vec3(.21,.253,.28)*pow(sat(dot(n,normalize(vec3(-.872,.313,.172)))),17.);
   gloss=.18;
 }else if(f==14){
   float stem=abs(uv.x-.5);
   float vein=band(edge((uv.y-.7*stem)*9.),.074)*step(.031,stem);
   float vein35=band(stem,.011);
   c*=.581+.477*smoothstep(.01,.429,uv.y);
   c*=.823+.23*abs(n.y)+.241*texture2D(grain,Q.xz*4.).g;
   c+=vec3(.111,.131,.042)*(.399*vein+vein35);
   if(Q.y>6.62&&Q.y<6.911)c+=vec3(.039,.064,.056);
   gloss=.044;
 }
 float lightDot=dot(normalize(vec3(-.22,.84,.47)),n);
 float glint=pow(sat(dot(ray,normalize(vec3(-.41,.78,.43)))),25.);
 float ext=(Q.y>10.84&&(Q.z< -8.55||Q.x>9.64||Q.x>4.01&&Q.z>5.7))||(Q.x< -13.&&Q.y<4.8&&Q.x< -14.96-.24*Q.z)?1.:0.;
 vec3 room=vec3(.804,.775,.743)*(.89+.271*lightDot+.184*abs(n.y));
 vec2 grains=vec2(Q.x+.423*Q.z,Q.y+.66*Q.z);
 float speck=texture2D(grain,grains*.68).r-.45;
 float texel=fract(sin(dot(floor(gl_FragCoord.xy),vec2(13.631,53.52)))*15389.125)-.5;
 if(Q.y<5.82&&Q.x< -8.91&&Q.z> -8.44){
  float dist35=abs(Q.z+5.08);
  room+=vec3(.089,.07,.054)*exp(-dist35*.43);
 }
 if(Q.y>5.9&&Q.y<10.7){
  room+=vec3(.04,.104,.207)*smoothstep(7.96,10.2,Q.y);
 }
 float h=Q.y<5.97?Q.y-.145:Q.y<10.88?Q.y-5.982:Q.y-10.897;
 room*=.81+.19*smoothstep(.0,.56,h+.38*abs(n.y));
 // 同じ室内を夜間の露出で白く飛ばさない。テラスと前庭の光は別に扱う。
 room*=.941-.177*dark;
 vec3 ao=texture2D(baseShadows,(Q.xz+vec2(17.,20.))/32.).rgb;
 float nearFloor35=Q.y<5.97?ao.r:Q.y<10.88?ao.g:ao.b;
 float contact35=1.-.52*nearFloor35*(1.-smoothstep(.018,.166,h))*step(-.084,h);
 float radial=length(Q.xz+vec2(4.86,3.182));
 if(Q.y>5.82&&Q.y<10.878){
  float led35=exp(-abs(radial-3.66)*.94);
  room+=vec3(.234,.215,.178)*led35+vec3(.036,.061,.117)*smoothstep(3.3,5.1,radial);
  room*=.886+.114*smoothstep(.0,.96,10.54-Q.y);
 }
 if(Q.y>10.84){
  float isle=abs(Q.z-3.73);
  float spot=exp(-4.72*edge((Q.x+10.96)/.986)*edge((Q.x+10.96)/.986));
  float wash=exp(-1.8*abs(isle-1.15))*spot;
  room+=vec3(.38,.292,.144)*wash*step(-9.,Q.x);
  float pendants=exp(-.825*min(length(Q.xz+vec2(13.5,.991)),min(length(Q.xz+vec2(12.577,2.762)),length(Q.xz-vec2(-11.79,1.84)))));
  room+=vec3(.651,.418,.208)*pendants;
  room+=vec3(.361,.264,.179)*exp(-.595*length(Q.xz-vec2(-12.133,4.19)));
  room+=vec3(.259,.251,.187)*exp(-abs(Q.z+7.27)*.553)*(1.-dark);
 }
 if(Q.y<5.82){
  float pool=exp(-.253*length(Q.xz+vec2(10.1,5.054)));
  room+=pool*vec3(.142,.137,.119);
  float shelf=length(Q.xz+vec2(8.32,11.91));
  room+=vec3(.432,.348,.231)*exp(-2.74*abs(shelf-4.13))*exp(-1.67*edge((Q.y-.812)/.483));
 }
 vec3 day=vec3(.66,.74,.83)+vec3(.7,.638,.563)*max(0.,dot(sun,n));
 vec3 outside=mix(day,vec3(.186,.167,.164)+vec3(.64,.48,.301)*exp(-abs(Q.z+8.6)*.218),dark);
 if(Q.y>10.84&&Q.z< -8.43){
   float spill=exp(-abs(Q.z+9.362)*.253);
   float cone=exp(-length(Q.xz+vec2(5.434,12.699))*.572);
   outside+=dark*(vec3(.343,.326,.301)+vec3(.587,.481,.331)*spill+vec3(.312,.236,.199)*cone);
 }
 if(Q.y<4.)outside+=dark*vec3(.515,.391,.26)*exp(-length(Q.xz+vec2(13.7,5.1))*.374);
 if(f==5){
  float canopy=min(length(Q.xz+vec2(5.997,13.276)),length(Q.xz+vec2(4.574,10.957)));
  c*=1.-.292*(1.-smoothstep(.41,1.26,canopy))*(1.-dark);
 }
 if(f==5||f==18)ext=1.;
 if(f==15)c*=mix(room,outside,ext);
 else if(f==22){
  vec3 matte=vec3(.64,.53,.31)*(.74+.2*abs(n.y)+.24*max(0.,dot(n,sun)))+vec3(.12,.105,.06)*pow(1.-abs(dot(n,eye)),3.);
  c=mix(matte,matte*vec3(.80,.74,.60),dark);
 }
 else if(f==16||f==9||f==19||f==11||f==59||f==60||f==10||f==23||f==24)c*=1.088-.224*dark;
 else{
  // 内装の拡散反射。黄銅の細枠ではエッジに光を拾う。
  if(f!=14&&f!=13&&f!=20&&f!=3&&f<28)c=mix(c,sqrt(max(c,vec3(0.))),.376);
  if(f==1||f==6||f==8||f==2||f==22||f==7){
   float fiber=sin(185.*grains.x+7.5*sin(3.12*grains.y)+2.2*speck);
   c*=.992+.058*speck+.025*fiber*(1.-smoothstep(.003,.021,fwidth(grains.x)));
  }
  c=c*mix(room,outside,ext)+gloss*(.165+glint+.233*pow(1.-sat(dot(eye,n)),3.))*vec3(1.,.91,.69);
 }
 if((f==61||f==62)&&A.r>.3)c+=vec3(.246,.198,.021);
 if(f==17){
   c=mix(c,atmosphere(ray),.21+.65*pow(1.-abs(dot(eye,n)),2.));
 }
 if(h>=-.03&&h<.39)c*=contact35;
 if(h>=-.02&&h<.063&&n.y>.93&&f!=13){
   // 天井や光帯の弱い照り返し。テラス床では回り込む外光だけを残す。
   float shine35=exp(-1.21*length(Q.xz+ray.xz*1.75+vec2(10.83,4.96)));
   if(Q.y>5.91&&Q.y<10.7)shine35=exp(-1.81*abs(length(Q.xz+ray.xz*2.4+vec2(4.86,3.182))-3.55));
   c+=vec3(.238,.213,.189)*shine35*contact35;
 }
 c*=1.+.029*texel;
 gl_FragColor=vec4(c,1.);
}`


// 館内の印字と展示の図柄。写真や動画を読み込まない。
function signs(){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=1536
 const ctx=canvas.getContext('2d')
 function cell(i,color){
  ctx.setTransform(1,0,0,1,i%4*256,Math.floor(i/4)*256)
  ctx.fillStyle=color;ctx.fillRect(0,0,256,256)
 }
 function line(s,y,size,ink='#513521',font='serif'){
  ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='bold '+size+'px '+font
  ctx.fillText(s,128,y,232)
 }
 function shape(col,...points){
  ctx.fillStyle=col;ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.closePath();ctx.fill()
 }
 function dot(x,y,a,b,col){
  ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,tau);ctx.fillStyle=col;ctx.fill()
 }
 const white='#fffde9',red='#9e3439',brown='#755327'
 cell(0,'#f9f3e8')
 line('WELCOME TO',113,64);line('TURKMENISTAN',204,64)
 cell(1,'#6e1b25')
 for(let j=0;j<12;j++)for(let i=0;i<12;i++){
  const x=8+i*22+(j%2)*10,y=6+22*j
  shape('#a04c41',[x-8,y],[x,y+6],[x+8,y],[x,y-6])
  dot(x,y,4,2,'#e3c095')
 }
 shape('#171420',[32,256],[38,168],[104,142],[151,142],[223,168],[231,256])
 shape('#e5c8b9',[101,114],[156,114],[159,155],[127,177],[98,150])
 shape(white,[88,144],[106,131],[128,149],[150,131],[169,143],[161,194],[123,217],[95,187])
 shape('#302531',[113,152],[131,146],[143,152],[135,165],[151,236],[125,248],[106,234],[122,166])
 shape('#28242c',[41,165],[90,139],[109,238],[126,256],[73,256],[74,201],[64,186],[78,175])
 shape('#242029',[166,141],[215,162],[180,176],[195,189],[154,244])
 dot(183,166,3,2,'#c5983b')
 for(const x of [84,172])dot(x,88,7,12,'#d3a080')
 dot(128,78,45,54,'#d09774')
 dot(128,62,46,40,'#211c21')
 shape('#f0c6ab',[87,76],[92,51],[142,46],[159,50],[169,77],[165,108],[147,125],[128,131],[108,125],[92,111])
 for(const x of [110,146]){
  dot(x,74,13,2.8,'#594238')
  dot(x,82,10,2.68,'#f2e6d7')
  dot(x,82,3.4,3.18,'#38282a')
  dot(x+1,81,1,1,'#f6eadb')
 }
 shape('#d99b82',[129,81],[135,99],[122,97])
 dot(128,110,13,1.55,'#ac6457');dot(128,114,8,1,'#d48874')
 cell(2,'#d2b08e');line('GIFT SHOP',202,126,white,'sans-serif')
 ctx.fillStyle='#37bc82';ctx.fillRect(0,0,256,58)
 line('TURKMENISTAN',41,28,white,'serif')
 cell(3,'#f6f4ed')
 ctx.fillStyle='#78ba46';ctx.fillRect(0,0,256,50)
 line('TURKMENISTAN',31,20,white,'sans-serif')
 for(let i=0;i<7;i++){
  const x=103+i*9,y=77-i
  dot(x,y,2.5+.34*i,2.5+.34*i,'#326d5b')
  dot(x,y+11+i,3+.171*i,6+i,'#67a33d')
  for(let j=-1;j<=1;j+=2)shape('#60a540',[x+j*3,y+12],[x+j,y+22+i],[x+j*3,y+21+i])
 }
 line('トルクメニスタン館への列',139,24,red)
 line('Line for the Turkmenistan Pavilion',165,17,'#3b8758','sans-serif')
 line('予約不要です',210,18);line('No reservation required',232,14)
 cell(4,'#efdcbe')
 // レジ03。朱の縁、二列と下三段の料理。反射で読めない本文は改行と印刷の濃淡だけ残す。
 ctx.save();ctx.scale(1/3,1/2.25)
 for(const x of [27,741]){
  ctx.fillStyle='#c5724c';ctx.fillRect(x+(x<200?27:-27),0,2,576)
  for(let i=0;i<46;i++)dot(x+(x<200?33:-33),12*i+6,2.2,2.4,'#b55b38')
  for(let j=0;j<20;j++){
   const z=j*30
   shape('#ca7755',[x-19,z],[x-11,z],[x+6,z+14],[x-11,z+30],[x-19,z+30],[x-1,z+14])
   shape('#c77d56',[x+19,z],[x+11,z],[x-6,z+14],[x+11,z+30],[x+19,z+30],[x+1,z+14])
  }
 }
 const menu35=[
  ['ドリンク','Drinks'],['グリーンティー / ブラックティ','Green Tea / Black Tea','Cup 300円　Pot 1000円','Cup ¥300　 Pot ¥1000'],
  ['ブラックコーヒー','Black Coffee','ホット／アイス　450円','hot / cold  ¥450'],['ラテ','Latte','ホット／アイス　650円','hot / cold  ¥650'],
  ['ザクロジュース','Pomegranate Juice','700円','¥700'],['チャル（伝統的なヨーグルトドリンク）','Çal (Traditional Yogurt drink)','800円','¥800'],
  ['伝統的な祝祭のペストリー','Traditional Festive Pastries'],['ピシメ','Pişme','900円','¥900'],['シェク・シェキ','Şek-Şeki','1200円','¥1200'],
  ['シェクシェキ添えアイスクリーム','Ice cream with Şek-Şeki','1300円','¥1300']
 ]
 for(const [i,rows] of menu35.entries()){
  for(const j of [0,1]){
   const x=111+297*j,y=[48,79,116,153,190,226,276,307,394,481][i]
   ctx.textAlign='left';ctx.font=rows[2]?'bold 15px sans-serif':'bold 17px sans-serif';ctx.fillStyle=rows[2]?'#271816':'#a34934'
   ctx.fillText(rows[j],x,y,i>6?174:240)
   if(rows[2]){
    ctx.font=i>6?'bold 14px sans-serif':'bold 12px sans-serif'
    ctx.fillText(rows[2+j],x+(i>6?198:0),i>6?y:y+16,i>6?48:225)
   }else ctx.fillRect(x+(i?227:74),y-6,i?28:171,1.2)
   if(i>6){
    for(let k=0;k<(i===7?2:3);k++){
     for(let m=0;m<23-k*3;m++)ctx.fillRect(x+m*7,y+10+k*7,5+(m*7+k)%2,1.8+(m*5+k)%3)
    }
    const px=x+216,py=y+35
    ctx.fillStyle='#704333';ctx.fillRect(px-26,py-26,52,52)
    if(i!==7)dot(px,py,25,21,i===8?'#c69657':'#ebe3d5')
    for(let k=0;k<25;k++)dot(px+(k*11%37)-18,py+(k*13%30)-14,i===7?7:4,i===7?4:3,k%2?'#925027':'#dda563')
   }
  }
 }
 ctx.restore()
 cell(5,'#bb9960')
 for(const [i,s] of ['③  Restaurant','レストラン','Terrace  テラス','②  Exhibition Area','展示エリア','①  Immersion Room','没入型ルーム','Gift Shop  ギフトショップ','Restroom  トイレ'].entries())line(s,28+i*25,17,white,'sans-serif')
 cell(6,'#e9dcb9')
 ctx.textAlign='left';ctx.fillStyle='#242121';ctx.font='bold 11px sans-serif'
 ctx.fillText('避難経路図',11,23);ctx.fillText('EVACUATION ROUTE MAP',11,39);ctx.font='bold 18px sans-serif';ctx.fillText('2F',224,27)
 // ロビー掲示の写真（階段08）。避難案内としては使用しない。
 shape('#443d32',[60,207],[55,187],[69,140],[71,81],[84,63],[105,57],[121,62],[201,192],[199,217],[78,216])
 shape('#c7b99b',[63,204],[57,187],[72,140],[73,83],[86,65],[104,60],[120,65],[199,192],[197,214],[78,213])
 shape('#f1e5bc',[64,201],[59,188],[63,169],[76,171],[89,76],[104,73],[132,115],[129,158],[142,165],[147,143],[158,130],[164,142],[153,153],[152,211],[134,211],[135,183],[92,181],[84,207])
 for(const [x,y] of [[101,151],[105,139],[111,150]])dot(x,y,5,6,'#957f65')
 dot(105,147,5,5,'#4e534a');dot(145,184,3,3,red)
 ctx.fillStyle=red;ctx.fillRect(150,178,21,11);ctx.fillRect(32,220,81,11)
 ctx.fillStyle=white;ctx.font='5px sans-serif';ctx.fillText('現在地',152,183);ctx.fillText('You are here',151,188,19)
 for(let i=0;i<45;i++){
  const x=i<22?144-i*2.27:i<38?94-(i-22)*1.79:66+i-38
  const y=i<22?171:i<38?171+(i-22)*1.12:189+(i-38)*2.44
  dot(x,y,.7,.7,red)
 }
 // 撮影台の犬の織物。額・裾・山並みと三頭の毛色は日記29。
 cell(7,'#f1d6b4')
 for(let i=0;i<22;i++)for(const j of [6,249]){
  const x=6+i*11.6
  for(const [u,v] of [[x,j],[j,x]]){
   shape('#93362a',[u-6,v],[u,v-5],[u+6,v],[u,v+5]);dot(u,v,2,1,'#dcbc77')
  }
 }
 ctx.fillStyle='#b0cfd3';ctx.fillRect(13,13,230,230)
 for(let i=0;i<20;i++){
  const x=13+i*11,y=39+6*Math.sin(2*i)
  shape('#1d5047',[x,y],[x+12,y-7],[x+20,64],[x,67])
 }
 for(let j=0;j<28;j++)for(let i=0;i<30;i++){
  const x=18+i*7.56,y=51+j*6.86+Math.sin(i*5.653)*4
  dot(x,y,5.41,6.31,[['#466d22','#718c29','#b8b749'],['#173e22','#2b6524','#37571e'],['#729124','#959632','#566e1b']][j<7?0:j<15?1:2][(i*31+j*8)%3])
 }
 for(let i=0;i<170;i++)dot(15+(i*43)%224,156+(i*29)%83,2.5,1.42,i%3?'#ac1b15':'#fff8de')
 function sheepdog(x,y,q,reverse,sit){
  ctx.save();ctx.translate(x,y);ctx.scale(reverse?-q:q,q)
  const coat='#f2d8bc',patch='#8c4728',chest=sit?'#76402a':coat
  dot(0,0,37,24,chest);dot(22,-9,16,23,coat);dot(29,-29,14,17,coat)
  dot(29,-36,12,6,patch);dot(20,-31,4,8,patch);dot(37,-32,4,7,patch)
  dot(35,-27,7,8,'#ecd1b1');dot(39,-25,4,3,'#38241d')
  dot(28,-32,1.6,2,'#2d1d23')
  if(sit){
   dot(-23,13,18,23,patch);dot(-37,29,8,7,patch)
  }else{
   dot(-29,-17,8,9,patch);dot(-9,-10,5,9,patch);dot(-4,1,6,9,patch)
   dot(-34,-21,4,13,coat)
  }
  for(const i of sit?[15,25]:[-32,-21,15,25]){
   const a=i<0?-4:0
   shape(coat,[i-4,4],[i+4,4],[i+3+a,36],[i+a-4,36]);dot(i+a+2,36,5,2,coat)
  }
  ctx.restore()
 }
 sheepdog(75,170,1.32,false,false);sheepdog(212,181,.73,true,false);sheepdog(169,192,.80,true,true)
 // 1.13秒、左右の告知と白いアーチ。時刻を特定できない挿絵は描かない。
 for(const side of [true,false]){
  cell(side?10:11,'#fef9e8')
  shape('#074479',[13,244],[13,91],[26,55],[76,36],[128,18],[191,42],[237,64],[243,90],[243,244])
  for(let j=0;j<30;j++)for(let i=0;i<11;i++){
   const x=19+i*21,y=52+j*6
   if((i+j)%3===1&&y>93-Math.min(i,10-i)*8)dot(x,y,2,2,'#265581')
  }
  for(let j=0;j<12;j++){
   const x=j*23
   shape('#147da2',[x,234],[x+10,224],[x+19,234],[x+10,244])
  }
  dot(128,93,43,35,side?'#009b61':white)
  dot(128,93,38,32,'#3386ac')
  dot(128,93,35,30,side?'#298547':'#50779f')
  for(let i=0;i<27;i++)dot(128+28*Math.cos(i*tau/27),93+24*Math.sin(i*tau/27),1.8,1.8,white)
  line(side?'ショー開始まで':'The show starts in',154,18,white,'sans-serif')
  for(let j=0;j<42;j++)dot(128+42*Math.cos(j*tau/42),193+28*Math.sin(j*tau/42),1.48,2.05,'#e4cb9e')
  line('01',202,23,white,'sans-serif')
 }
 cell(9,'#eadac2')
 ctx.fillStyle='#79ac3e';ctx.fillRect(0,0,256,57)
 line('TURKMENISTAN',32,15,white,'sans-serif')
 line('レストランご利用の方のみテラスに入れます。',85,15)
 line('ご了承ください。',107,13)
 line('Only restaurant customers are allowed to',166,14);line('enter the terrace.',186,14);line('Thank you for your understanding',206,13)
 // 会場22・24。撮影コーナーの三品の札。棚に未確認の価格を転記しない。
 cell(8,'#fcf8f1')
 for(const [i,[en,jp,price]] of [['Turkmen keteni','ケテニドレス','20 500円'],['Turkmen gupba','グプバ','92 500円'],['Turkmen kurte','クルテ','125 000円']].entries()){
  const x=43+i*84
  ctx.fillStyle='#4e3c2e';ctx.font='bold 11px sans-serif';ctx.fillText(en,x,22,78)
  ctx.font='12px sans-serif';ctx.fillText(price,x,181,78);ctx.fillText(jp,x,209,77)
  if(i===0)shape(red,[x-8,51],[x-20,69],[x-21,115],[x-15,86],[x-22,155],[x+18,155],[x+14,89],[x+19,115],[x+19,69],[x+8,51])
  if(i===1){
   dot(x,78,19,24,brown);for(let j=-2;j<=2;j++)for(let k=0;k<9;k++)dot(x+j*6,91+k*7,1.4,3.5,brown)
  }
  if(i===2){
   shape('#562f22',[x-4,54],[x+13,68],[x+18,147],[x-8,154],[x-4,111],[x-16,132],[x-13,71])
   for(let j=0;j<6;j++)dot(x+3,68+14*j,4,5,'#e3af76')
  }
 }

 cell(12,'#f6f2e7')
 for(let i=0;i<24;i++){
  const x=6+i*11,y=110+20*Math.sin(i*.41)
  shape('#b4863b',[x,181],[x,y],[x+6,y-3],[x+8,179])
 }
 shape('#bd9445',[32,40],[71,56],[83,38],[96,53],[128,52],[150,72],[156,87],[195,88],[209,101],[237,111],[204,118],[193,141],[163,122],[131,130],[112,105],[63,98],[39,111],[45,87])
 for(let j=0;j<5;j++)for(let x=2;x<255;x++)dot(x,185+j*11+9*Math.sin(x*.03),1,1.8,brown)
 cell(13,'#3a5086')
 for(let i=0;i<20;i++)dot(i*16,188+6*Math.sin(i*4),21,15,'#6d9139')
 for(let i=0;i<8;i++){ctx.fillStyle='#ebd9a2';ctx.fillRect(11+i*32,104+(i%3)*9,19,77)}
 line('TURKMENISTAN',63,23,white)
 // 14番の上半分に正面アーチ、下半分に草原の馬を描く。
 cell(14,'#fbf7eb')
 for(let i=0;i<24;i++)for(let j=0;j<11;j++){
  const x=i*11,y=j*13
  if(y<120)shape('#a0926e',[x-3,y],[x,y-3],[x+3,y],[x,y+3])
 }
 shape('#104473',[9,115],[12,62],[19,46],[39,32],[87,21],[127,6],[167,21],[217,32],[237,45],[245,64],[247,116])
 const sand='#dba44d',dark='#96582a'
 for(let i=0;i<86;i++)dot(35+(i*43)%180,37+(i*151)%81,.58,.5,'#7799b1')
 shape(sand,[95,119],[101,106],[112,96],[116,65],[130,65],[139,97],[149,105],[154,119])
 shape('#f6e6b3',[111,100],[116,66],[120,66],[118,100])
 shape(sand,[123,70],[99,48],[106,39],[118,47],[130,39],[149,42],[141,49],[133,69])
 shape(dark,[123,61],[95,45],[110,57],[119,56])
 shape(dark,[124,61],[149,42],[139,56],[129,57])
 dot(62,68,9,6,sand)
 shape(sand,[38,113],[54,75],[67,75],[90,88],[95,118])
 shape(dark,[55,85],[45,117],[62,113])
 for(const h of [0,1]){
  const x=h?158:192
  dot(x,81,18,6,sand)
  shape(sand,[x+8,82],[x+19,65],[x+24,66],[x+17,86])
  for(const j of [-14,-8,11,15])shape(sand,[x+j,83],[x+j+4,82],[x+j+2,104])
 }
 line('WELCOME TO THE TURKMENISTAN PAVILION',9,7,brown)
 for(let i=0;i<17;i++){
  const x=i*16
  shape('#32667a',[x,122],[x+8,116],[x+16,122],[x+8,128])
 }
 // 協会04、上映記録140.15秒。薄雲・山襞・草地・馬と犬・手前の花。
 // 既存の図柄と同じテクスチャへ、接近時に一度だけ描く。
 if(typeof Path2D!=='undefined'){
  let seed35=93
  const rand35=()=>((seed35=Math.imul(seed35,1664525)+1013904223>>>0)/4294967296)
  const grad=(a,b,...cols)=>{
   const g=ctx.createLinearGradient(0,a,0,b)
   cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c))
   return g
  }
  const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function panel(x,y,w){
   ctx.save()
   ctx.setTransform(1,0,0,1,x,y)
   ctx.beginPath();ctx.rect(0,0,w,256);ctx.clip()
  }
  function path(c,d){ctx.fillStyle=c;ctx.fill(new Path2D(d))}
  panel(0,1024,1024)
  fill(0,0,1024,256,grad(0,151,'#078acc','#48d5ff','#ffffff'))
  for(let i=0;i<92;i++){
   const x=rand35()*1024,y=rand35()*93
   for(let j=0;j<5;j++)dot(x+j*6,y+rand35()*8,10+rand35()*39,2+rand35()*9,'rgba(255,255,255,.137)')
  }
  for(let i=0;i<6;i++){
   let a=91+i*13
   const col=['#badeeb','#8dbfcb','#78b4b1','#539e94','#367756','#348642'][i]
   for(let x=0;x<1024;x++){
    const slope=17*Math.cos(x*.017+i*1.31)+8*Math.sin(x*.042+i*5.2)
    a=a*.897+.103*(89+i*13+slope)+(rand35()-.5)*(9-i*1.39)
    fill(x,a,1.25,190-a,col)
    if(i<3){
     const slope35=Math.sin(x*.069+1.3*i)+.5*Math.cos(.144*x)
     fill(x,a,1.25,(1.203+rand35()*.611+Math.max(.0,slope35)*4.48)*(2.873-i),'#ddebe7')
    }
   }
  }
  fill(0,173,1024,89,grad(163,256,'#319046','#126330','#143427'))
  for(let j=0;j<42;j++){
   const x=rand35()*1024,y=151+rand35()*24
   dot(x,y,rand35()*65+8,3+rand35()*12,j%2?'#469527':'#328934')
  }
  for(let i=0;i<2200;i++){
   const x=rand35()*1024,y=152+rand35()*104
   fill(x,y,1+rand35()*6,.5+rand35()*1.8,['#4a9515','#abbb42','#05864c','#257147','#2c6736'][i%5])
  }
  for(const [x,y,r] of [[143,137,1.1],[830,137,.579]]){
   ctx.save();ctx.translate(x,y);ctx.scale(r,r)
   dot(0,15,61,26,grad(-9,22,'#f1fde9','#cb8f66','#fbd994'))
   fill(-61,14,122,33,grad(14,47,'#e59553','#601b13'))
   for(let j=-29;j<=29;j++)fill(j*2,17,1,26,'#d7a562')
   fill(-61,24,122,6,'#983327');fill(-12,13,24,34,'#44291c')
   fill(-9,19,17,28,'#211d1b');fill(-10,-13,20,6,'#72421e')
   ctx.restore()
  }
  for(const [x,y,a,c,rev] of [[958,144,.709,'#8b3917',1],[499,134,.973,'#813211',1],[563,143,1.11,'#bb6a21',-1],[71,168,.72,'#a9541f',-1]]){
   ctx.save();ctx.translate(x,y);ctx.scale(a*rev,a)
   dot(1,64,56,4,'rgba(14,26,7,.56)')
   path('#321518','M-21 -5 Q-38 -17 -38 11 Q-36 40 -52 45 Q-36 48 -33 26 L-28 2 Z')
   path('#5e2718','M-21 8 L-31 33 L-32 63 L-24 63 L-25 57 L-22 35 L-5 6 M13 4 L21 34 L19 62 L26 62 L24 34 L26 5')
   path(grad(-13,18,'#fff1b1',c,'#722b0c'),'M-31 6 Q-33 -16 -11 -12 Q14 -7 21 -25 L30 -51 L40 -49 Q33 -31 32 -7 Q32 17 11 14 Q1 18 -13 14 Z')
   path(grad(-37,-16,c,'#9c470d'),'M24 -29 Q25 -55 32 -54 L30 -64 L36 -56 L42 -61 L41 -54 L55 -39 Q58 -31 50 -32 L38 -36 L31 -16 L21 -7 Z')
   path('#321518','M31 -55 Q18 -45 15 -21 L24 -34 L22 -25 L34 -54 Z M51 -37 L55 -39 L56 -35 Q53 -30 50 -34 Z')
   path(c,'M-31 1 Q-31 15 -21 26 L-17 33 L-16 56 L-14 61 L-9 61 L-11 54 L-10 32 L-13 28 L-8 10 Z M18 7 L19 30 L10 55 L12 61 L16 61 L16 55 L25 32 L30 2 Z')
   dot(42,-48,1.7,1.24,'#1a1b19')
   dot(-18,-1,7,9,'rgba(255,213,130,.35)')
   for(const x of [-29,-11,14,23])dot(x,62,3.8,2.2,'#311b15')
   ctx.restore()
  }
  sheepdog(362,181,.72,false,false);sheepdog(682,203,.783,true,true)
  for(let i=0;i<477;i++){
   const x=rand35()*1024,y=165+rand35()*94,r=.51+(y-162)*.061
   if(y<205&&x>325&&x<751)continue
   dot(x,y,r,r*.63,i%6?'#c92322':'#fff4b9')
   dot(x-r*.37,y-r*.17,.51*r,r*.37,i%6?'#ff4b49':'#f4c026')
  }
  for(let j=0;j<6;j++)dot(492+21*Math.cos(j*1.047),246+15*Math.sin(j*1.047),19,18,j%2?'#da101e':'#f11825')
  dot(492,245,11,9,'#381316');ctx.restore()
  panel(0,1280,512)
  fill(0,0,512,256,grad(0,168,'#7bdeff','#d8f4ff','#eeffff'))
  for(let i=0;i<27;i++)dot(rand35()*512,rand35()*111,75,7,'#ffffff42')
  fill(0,178,512,78,grad(168,254,'#638451','#284537','#344943'))
  for(let j=0;j<2;j++)for(let i=0;i<11;i++){
   const x=-27+i*54+j*16,y=62+rand35()*46+53*j
   const c=j?'#145848':'#4f8da2'
   fill(x,y,56,193-y,j?'#f6eedb':'#dfe7ec')
   fill(x+41,y,13,182-y,j?'#b7c4bf':'#a9c5ce')
   fill(x-2,y-4,58,4,'#faffe9')
   for(let l=1;l<11&&y+l*11<173;l++)for(let k=0;k<6;k++)fill(x+2+k*7,y+11*l,4.71,6,c)
   if(i%3===1){
    dot(x+22,y-8,17,14,grad(y-23,y-1,'#fee779','#cc8d2b','#936525'))
    fill(x,y-9,44,8,'#fbf7df')
    fill(x+20,y-32,1,11,'#c3923d')
   }
  }
  for(let i=0;i<124;i++)dot(rand35()*512,181+rand35()*21,2+rand35()*8,6+rand35()*13,i%2?'#217a3b':'#3a9942')
  fill(0,199,512,57,grad(195,256,'#b4b8ae','#718797'))
  for(let i=0;i<14;i++)fill(i*38,231,15,2,'#dde9ea')
  ctx.restore()
  panel(512,1280,512)
  fill(0,0,512,256,grad(0,256,'#a5c5de','#a68378','#efdfd3'))
  for(let j=0;j<346;j++){
   const x=rand35()*512,y=41+rand35()*182
   fill(x,y,rand35()*32,rand35()*7,'#49383147')
   fill(x,y,rand35()*34,1,'#eed2c384')
  }
  shape('#d8c9c5',[156,56],[343,56],[451,245],[55,245])
  shape('#554548',[172,120],[335,128],[336,187],[156,236],[117,200])
  dot(255,65,65,61,grad(6,82,'#9a6751','#71352b'))
  for(let j=-8;j<=8;j++)fill(255+j*7,29,1,54,'#955947')
  fill(171,62,169,102,grad(56,165,'#905642','#592e27'))
  for(let j=0;j<8;j++){
   fill(169+j*23,62,7,104,'#572c29')
   fill(169+j*23,62,2,104,'#ac6954')
  }
  fill(215,32,81,137,grad(32,174,'#985647','#64261c'))
  fill(221,37,69,132,'#63312e')
  path('#9a5d53','M225 166 L225 84 Q226 64 256 48 Q286 64 286 84 L286 166 Z')
  path('#371f25','M230 166 L230 91 Q230 67 256 55 Q282 67 282 91 L282 166 Z')
  fill(248,116,18,51,'#161522')
  for(let j=0;j<34;j++){
   const x=rand35()*116,y=71+rand35()*126
   for(const u of [x,512-x])dot(u,y,4,6,'#56503c')
  }
  ctx.restore()
 }
 cell(15,'#00843d')
 // 広場と同じ国旗の輪郭。tm の命令はすべて変形なしのパス。
 ctx.scale(256/640,256/480)
 if(typeof Path2D!=='undefined')for(const [,path,fill,stroke,w,rule,join] of patterns.tm[1]){
  const pen=new Path2D(path)
  if(fill!=='none'){ctx.fillStyle=fill;ctx.fill(pen,rule)}
  if(stroke!=='none'){ctx.strokeStyle=stroke;ctx.lineJoin=join;ctx.lineWidth=w;ctx.stroke(pen)}
 }
 const texture=new T.CanvasTexture(canvas)
 texture.anisotropy=2
 return texture
}

// 足元の陰は柱と脚、基壇、棚、椅子の生成位置から描く。館内用の1枚に階別で格納。
function floorTones35(mobile){
 const size=mobile?256:384,scale=size/32
 const data=new Uint8Array(size*size*4)
 const tex=new T.DataTexture(data,size,size,T.RGBAFormat)
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 function shape(x,y,z,w,h,theta=0,soft=.27,strength=160){
  const floor=y<5.97?0:y<10.88?1:2
  const height=y-(floor===0?F:floor===1?G:H)
  if(height<-.17||height>1.21)return
  const c=Math.cos(theta),s=Math.sin(theta),a=Math.abs(c),b=Math.abs(s)
  const rx=w*.5*scale,rz=h*.5*scale
  const sx=(x+17)*scale-.5,sz=(z+20)*scale-.5
  const blur=(soft+Math.max(0,height)*.43)*scale
  const xw=a*rx+b*rz+blur,zw=b*rx+a*rz+blur
  const strength0=strength/(1+Math.max(0,height)*1.521)
  const x1=Math.min(size-1,Math.ceil(sx+xw)),z1=Math.min(size-1,Math.ceil(sz+zw))
  for(let v=Math.max(0,Math.floor(sz-zw));v<=z1;v++)for(let u=Math.max(0,Math.floor(sx-xw));u<=x1;u++){
   const dx=Math.max(0,Math.abs((u-sx)*c+(v-sz)*s)-rx)
   const dz=Math.max(0,Math.abs((v-sz)*c-(u-sx)*s)-rz)
   const core=1.-(dx*dx+dz*dz)/(blur*blur)
   const j=(v*size+u)*4+floor
   if(core>0)data[j]=Math.max(data[j],strength0*core*core*core)
  }
 }
 return {tex,shape}
}

function buildTurkmen(scene,light,mobile){
 const root=new T.Group()
 root.name='P35 見学'
 root.rotation.y=angle;root.position.set(89.41,0,174.56)
 const shadow35=floorTones35(mobile),texts=signs(),clock35={value:0},baseShadows={value:shadow35.tex}
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,fragmentShader:frag,
  uniforms:{...light.uniforms,clock35,baseShadows,texts:{value:texts}}})
 const ivory=0xfaf6ed,oak=0xdba977,wood=0xb28057,brass=0xe1b75e,red=0xa92332,green=0x126043,coal=0x31292a,white=0xfffffb,blue=0x3b6db7
 let seed=35
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let xyz=[],colors=[],uv=[],types=[],indices=[]
 function batch(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('ink',new T.Uint8BufferAttribute(colors,3,true))
  g.setAttribute('surface',new T.Uint8BufferAttribute(types,1))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,mat)
  mesh.name='P35 '+name;root.add(mesh)
  xyz=[];colors=[];uv=[];types=[];indices=[]
  return mesh
 }
 function push(p,c,k,u,v){
  xyz.push(...p);uv.push(u,v);types.push(k)
  for(const l of [16,8,0])colors.push(Math.round(255*((c>>l&255)/255)**2))
 }
 function quad(a,b,d,e,c,k=0,w=1,h=1,u=0,v=0){
  const j=types.length
  push(a,c,k,u,v);push(b,c,k,u+w,v);push(d,c,k,u+w,v+h);push(e,c,k,u,v+h)
  indices.push(j,j+1,j+2,j,j+2,j+3)
 }
 function plane(x,z,u,v,y,h,c,k=0,w=1,l=1,t=0){
  quad([x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z],c,k,w,l,t)
 }
 const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
 function local(x,z,theta,u,v){
  return [x+Math.cos(theta)*u-Math.sin(theta)*v,z+Math.sin(theta)*u+Math.cos(theta)*v]
 }
 function placard(x,y,z,w,h,a,k){
  const [x1,z1]=local(x,z,a,-w/2,0),[x2,z2]=local(x,z,a,w/2,0)
  plane(x1,z1,x2,z2,y-h/2,h,white,32+k)
 }
 function box(x,y,z,w,h,d,c,k=0,theta=0){
  if(h>.044&&w*d>.003)shadow35.shape(x,y-h/2,z,w,d,theta,.197,188)
  const i=types.length
  for(let j=0;j<2;j++)for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const [px,pz]=local(x,z,theta,a*w/2,b*d/2)
   push([px,y+(j-.5)*h,pz],c,k,(a+1)*w*.5,(b+1)*d*.5)
  }
  indices.push(i,i+1,i+2,i,i+2,i+3,i+4,i+5,i+6,i+4,i+6,i+7)
  for(let j=0;j<4;j++){
   const a=i+j,b=i+(j+1)%4
   if(k===3||k===6||k===8||k===1||k===20){
    const p=xyz.slice(a*3,a*3+3),q=xyz.slice(b*3,b*3+3)
    plane(p[0],p[2],q[0],q[2],y-h/2,h,c,k,j%2?d:w,h)
   }else indices.push(a,b,b+4,a,b+4,a+4)
  }
 }
 function beam(a,b,y,h,w,c,k=0){
  box((a[0]+b[0])/2,y,(a[1]+b[1])/2,dist(a,b),h,w,c,k,Math.atan2(b[1]-a[1],b[0]-a[0]))
 }
 const rodAxis35=new T.Vector3(),rodNormal35=new T.Vector3(),rodBinormal35=new T.Vector3()
 function rod(a,b,r,c,k=0,n=6,top=r){
  // 細い房・糸・カップのみ断面を減らす。柱や手すり、丸テーブルの外形には触れない。
  if(mobile&&r<.093&&top<.093)n=Math.min(n,r<.011?3:r<.034?4:7)
  const low35=a[1]<b[1]?a:b
  if(r>.011&&Math.abs(a[1]-b[1])>.136)shadow35.shape(low35[0],low35[1],low35[2],r*1.38,r*1.38,0,.159+r*.59,224)
  const D=rodAxis35.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
  const N=rodNormal35.set(0,1,0)
  if(Math.abs(D.y)>.96)N.set(1,0,0)
  N.cross(D).normalize()
  const B=rodBinormal35.crossVectors(D,N),i=types.length
  for(let j=0;j<=n;j++){
   const t=tau*j/n,x=Math.cos(t),z=Math.sin(t)
   for(const p of [a,b]){
    const s=p===a?r:top
    push([p[0]+s*(N.x*x+B.x*z),p[1]+s*(N.y*x+B.y*z),p[2]+s*(N.z*x+B.z*z)],c,k,r*t,p===a?0:1)
   }
   const h=i+2*j
   if(j)indices.push(h-2,h-1,h,h+1,h-1,h)
   if(j>1&&j<n&&(!mobile||r>.014||top>.014))indices.push(i,h-2,h,i+1,h-1,h+1)
  }
 }
 function cyl(x,y,z,r,h,c,k=0,n=16,t=r){
  rod([x,y-h/2,z],[x,y+h/2,z],r,c,k,n,t)
 }
 function oval(x,y,z,w,h,d,c,k=0,n=10,m=6){
  if(mobile&&Math.max(w,d,h)<.101){n=Math.min(n,5);m=Math.min(m,3)}
  for(let j=0;j<=m;j++){
   const a=pi*(j/m-.5)
   for(let i=0;i<=n;i++){
    const t=i*tau/n,q=types.length
    push([x+w*Math.cos(t)*Math.cos(a),y+h*Math.sin(a),z+d*Math.sin(t)*Math.cos(a)],c,k,i/n,j/m)
    if(i&&j&&j<m)indices.push(q,q-1,q-n-1)
    if(i&&j>1)indices.push(q-1,q-n-1,q-n-2)
   }
  }
 }
 function slab(loop,y,c,k=0,holes=[]){
  const vec=pts=>pts.map(([x,z])=>new T.Vector2(x,z))
  const start=types.length
  for(const [x,z] of loop.concat(...holes))push([x,y,z],c,k,x,z)
  for(const tr of T.ShapeUtils.triangulateShape(vec(loop),holes.map(vec)))indices.push(start+tr[0],start+tr[1],start+tr[2])
 }
 function circle(x,z,r,a=0,b=tau,n=36){
  return Array.from({length:n+1},(_,j)=>local(x,z,span(a,b,j/n),r,0))
 }
 function link(p,fn){for(let i=1;i<p.length;i++)fn(p[i-1],p[i],i-1)}
 function band(p,y,h,c,k=0,w=1){
  let u=0
  link(p,(a,b)=>{const l=dist(a,b)*w;plane(...a,...b,y,h,c,k,l,h,u);u+=l})
 }
 function strip(p,y,r,c,k=0){
  link(p,(a,b)=>beam(a,b,y,r,r,c,k))
 }

 const stop=[[],[],[]]
 let levelIndex=0
 function fence(a,b,r=.16){stop[levelIndex].push([...a,...b,r*r])}
 function solid(x,z,r){fence([x,z],[x,z],r+.15)}
 function wall(chain,y,h,c,k=6,w=.1){
  link(chain,(a,b)=>{beam(a,b,y+h*.5,h,w,c,k);fence(a,b,.143+w/2)})
 }
 function blocked(x,z,f){
  for(const [a,b,u,v,r] of stop[f])if(segment(x,z,a,b,u,v)<r)return true
  return false
 }
 // 葉の基部は幹に合わせ、中心に稜を立てる。低い葉ほど先を下げる。
 function blade(x,y,z,t,l,b,h,dy,c){
  const [u,v]=local(x,z,t,l,0),[m,n]=local(x,z,t,l*.49,0)
  const [x1,z1]=local(m,n,t,0,-b),[x2,z2]=local(m,n,t,0,b)
  const k=types.length
  for(const [a,d,e,f,g] of [[x,y,z,.5,0],[x1,y+h,z1,0,.54],[m,y+h+b*.31,n,.5,.54],[x2,y+h,z2,1,.54],[u,y+dy,v,.5,1]])push([a,d,e],c,14,f,g)
  indices.push(k,k+1,k+2,k,k+2,k+3,k+1,k+2,k+4,k+2,k+3,k+4)
 }
 function leaves(x,y,z,r,c,n){
  for(let j=0;j<n;j++){
   const t=j*2.399,q=j/n,l=r*(.38+rnd()*.65)
   blade(x,y,z,t,l,r*(.096+rnd()*.074),l*(.48-q*.52),l*(.65-q*1.17),c[j%c.length])
  }
 }
 function pot(x,y,z,h=1.8,flowers=false){
  const r=h*.112
  shadow35.shape(x,y,z,r,r,0,.301,184)
  solid(x,z,r*1.84)
  cyl(x,y+.016,z,r*.9,.032,0x80552e,2,18,.963*r)
  cyl(x,y+.11*h,z,.63*r,.22*h,0xb97841,1,18,r)
  cyl(x,y+.215*h,z,r*1.012,.024,0x8a5134,1,18)
  cyl(x,y+.225*h,z,r*1.012,.012,0xe5ad67,2,18)
  cyl(x,y+.231*h,z,r,.023*h,brass,2,12,r*.87)
  cyl(x,y+.244*h,z,.85*r,.012,0x493723)
  for(let j=0;j<5;j++){
   const [a,b]=local(x,z,j*tau/5,r*(.78+.19*(j%3)),0)
   const tip=y+h*(.7+.19*(j%3)/2)
   rod([x,y+.24*h,z],[a,tip,b],.016,0x554422,0,5,.006)
   for(const side of [-1,1]){
    const [u,v]=local(a,b,.8*side+j*2.4,.077,0)
    const height=tip-.082-.033*side
    rod([span(x,a,.684),span(y+h*.24,tip,.684),span(z,b,.684)],[u,height,v],.006,0x655629,1,4,.003)
    for(let k=0;k<(mobile?3:5);k++)blade(u,height,v,k*2.4,.115,.023,.035,.029-.025*k,k%2?0x597b22:0x4d6b28)
   }
   leaves(a,tip,b,r*1.31,[0x315d28,0x467731,0x62982f,0x38622a],mobile?15:23)
   for(const k of [.68,.84])leaves(span(x,a,k),span(y+h*.24,tip,k),span(z,b,k),r,[0x285428,0x4d812c],mobile?6:11)
   if(flowers)oval(a,tip+.11,b,.083,.122,.087,[0xf1dae2,white,0x7854a8][j%3],0,6,4)
  }
 }


 const lower=[[-15.11,-.92],[-15.97,.23],[-16.54,1.73],[-16.5,3.52],[-15.8,5.08],[-14.48,6.6],[-12.38,7.45],[15.38,7.28],[16.32,5.57],[15.7,3.95],[-3.79,-15.79],[-5.83,-17.13],[-7.92,-17.61],[-10.08,-17.14],[-12.12,-15.57],[-13.07,-13.49],[-13.32,-11.72],[-13.07,-9.48],[-13.14,-7.336],[-14.276,-2.727]]
 // 端部の開口と真鍮色の額縁。左右の固定窓と退避した戸袋は別々。
 const glass=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
  uniforms:{night:light.uniforms.night,after:light.uniforms.after},
  vertexShader:'varying vec3 W;void main(){vec4 p=modelMatrix*vec4(position,1.);W=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform float night,after;varying vec3 W;
void main(){
 vec3 n=normalize(cross(dFdx(W),dFdy(W))),eye=normalize(cameraPosition-W);
 if(dot(n,eye)<0.)n=-n;
 vec3 ray=reflect(-eye,n);
 float dark=max(night,smoothstep(.08,.96,after)),slant=pow(1.-abs(dot(n,eye)),3.);
 // 向かいの空、地物の帯、足元の床を金の膜がまとめて映す。
 float sky=smoothstep(-.02,.16,ray.y+.035*sin(ray.x*9.+ray.z*5.)),floorPart=1.-smoothstep(-.3,-.03,ray.y);
 vec3 mirror=vec3(.27,.205,.03)+vec3(.45,.40,.075)*sky+vec3(.30,.24,.06)*floorPart;
 vec3 c=mix(mirror,vec3(.16,.115,.016)+.10*mirror,dark);
 gl_FragColor=vec4(c,mix(.63+.27*slant,.46+.3*slant,dark));
}`})
 glass.name='P35 金の反射膜'
 function pane(a,b,y,h){
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  const mesh=new T.Mesh(new T.PlaneGeometry(dist(a,b),h),glass)
  mesh.name='P35 金色ガラス';mesh.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0])
  mesh.position.set(x,y+h*.5,z)
  root.add(mesh)
 }
 function door(p,i,j,y,h){
  for(let q=0;q<p.length;q++){
   const a=p[q]
   cyl(a[0],y+h/2,a[1],.054,h,brass,22,8)
   if(!j&&q>1&&q<6){
    cyl(a[0],y+h+.371,a[1],.027,.742,brass,22,8)
    cyl(a[0]-.033,y+h/2,a[1],.015,h,brass,2,5)
   }
   if(!q)continue
   const b=p[q-1]
   beam(a,b,y+h,.118,.135,brass,22)
   if(q===i)continue
   pane(a,b,y,h);fence(a,b)
   beam(a,b,y+.06,.083,.083,brass,22)
   if(j)beam(a,b,y+h*.72,.034,.044,brass,2)
  }
 }
 const front=[[-13.088,-9.511],[-13.115,-8.42],[-13.142,-7.336],[-13.41,-6.246],[-13.963,-3.999],[-14.276,-2.727],[-14.69,-1.83],[-15.102,-.916]]
 door(front,4,false,F,2.61)
 band(front,2.78,.766,0xd3bb72,25)
 for(const y of [2.929,3.392])strip(front.slice(2,6),y,.025,brass,2)
 for(const [u,v] of [[-.827,-.05],[.827,-.05]]){
  const [x,z]=local(-13.687,-5.122,1.812,u,v)
  cyl(x,3.16,z,.026,.772,brass,22,8)
 }
 box(-13.79,2.76,-5.151,.219,.089,.116,white,1,1.812)
 box(-13.862,2.762,-5.164,.167,.061,.091,coal,1,1.812)
 for(const v of [-5.81,-4.43]){
  const x=-14.1-(v+5.12)*.239
  cyl(x,3.468,v,.117,.061,brass,2,12)
  cyl(x,3.425,v,.082,.021,white,16)
 }
 for(const [x,z] of [front[3],front[4]]){
  rod([x-.051,.9,z],[x-.051,1.63,z],.023,brass,2)
 }
 slab(lower,F,0xf3f0e8,1)
 slab(lower,5.72,ivory,0,[[[5.93,5.209],[13.4,5.209],[13.4,7.223],[5.93,7.223]]])
 // 浅い敷居。片側へ建物固有の判定を伸ばさない。
 quad([-13.41,F,-6.246],[-13.963,F,-3.999],[-15.02,.028,-4.26],[-14.463,.028,-6.507],ivory,1)
 for(const [x,z,u,v] of [[-13.41,-6.246,-14.463,-6.507],[-13.963,-3.999,-15.02,-4.26]]){
  quad([x,F,z],[u,.028,v],[u,.008,v],[x,.008,z],0xc1b7a1,1)
 }
 plane(-15.02,-4.26,-14.463,-6.507,.008,.02,0xb9b39f,1)
 beam(front[3],front[4],F+.003,.006,.054,brass,2)
 // 1wVoA_qUuzA 58–64秒、協会の正面写真。無植栽の舗装上に列の端を置く。
 // 06OC95983E を含む点群の9.44〜10.23 m層の列と、4Kの整列札。
 const rails=[]
 const paths=[
  [[-18.72,-15.51],[-19.02,-13.67],[-20.23,-9.51],[-20.72,-5.97],[-21.8,.36],[-21.82,1.55],[-20.09,1.94],[-19.36,.68],[-18.28,-3.5],[-17.56,-7.5],[-16.72,-12.5],[-15.91,-16.52]],
  [[-20.57,-.5],[-19.39,-5.99],[-18.65,-10.03],[-17.73,-14.5],[-16.91,-18.45],[-15.56,-19.03],[-14.23,-17.91],[-14.91,-13.78],[-13.81,-13.48]],
  [[-15.61,-9.95],[-15.96,-7.7],[-15.85,-6.52],[-14.94,-5.83]],
  [[-16.39,-3.11],[-15.19,-3.547],[-14.361,-3.184]]
 ]
 function post35(x,z,clip){
  cyl(x,.027,z,.157,.034,coal,2,14,.133)
  cyl(x,.477,z,.026,.91,clip?0xc0bfc1:coal,2,7)
  cyl(x,.941,z,.046,.097,coal,2,8)
 }
 for(const path of paths){
  const clip=path===paths[3]
  post35(...path[0],clip)
  link(path,(a,b)=>{
   rails.push([a,b])
   const n=Math.ceil(dist(a,b)/2.41)
   for(let j=1;j<=n;j++)post35(span(a[0],b[0],j/n),span(a[1],b[1],j/n),clip)
   beam(a,b,.926,.058,.015,clip?0xb22a38:coal)
  })
 }
 cyl(-21.049,.623,-7.78,.026,1.24,brass,2)
 cyl(-21.049,.026,-7.78,.218,.038,coal)
 box(-21.049,1.25,-7.78,.8,.61,.051,0xcdcbbe,2,pi/2)
 placard(-21.082,1.25,-7.78,.742,.54,pi/2,3)
 // 白馬から正面へ。点群で路面の色が切り替わる線に沿う。
 const apron=[[-18.54,-17.88],[-16.17,-19.14],[-13.84,-16.19],[-13.77,-14.13],[-14.02,-10.9],[-13.142,-8.414],[-13.122,-7.336],[-13.4,-6.246],[-13.95,-3.999],[-14.25,-2.727],[-14.687,-1.82],[-15.77,-.613],[-16.974,1.18],[-18.01,3.66],[-23.13,2.5],[-21.87,-2.49],[-19.92,-11.54]]
 slab(apron,.009,0xe2d6bf,18)
 link([apron.at(-1),...apron.slice(0,2)],(a,b)=>beam(a,b,.012,.008,.097,0x9b978d,2))
 link(apron.slice(-4),(a,b)=>beam(a,b,.012,.008,.097,0x9b978d,2))
 batch('入口・固定窓と列')
 // 1階。受付の背面、明るい縁と冠状に吊られた照明。
 const ring=circle(-11.21,-4.91,1.49)
 strip(ring,4.83,.08,white,16)
 cyl(-11.21,4.89,-4.91,1.45,.126,brass,2,42)
 for(let j=0;j<6;j++)for(let i=0;i<6;i++){
  const x=-11.9+i*.28,z=-5.6+j*.28,h=4.13-.145*Math.cos(i*.54+j*.52)
  rod([x,h,z],[x,4.85,z],.004,oak,2,3)
  oval(x,h,z,.065,.082,.065,white,16,6,4)
 }
 const backdrop=[[-13.14,-8.4],[-11.89,-8.58],[-10.46,-8.35],[-9.24,-7.41],[-8.86,-6.55],[-8.86,-3.51]]
 // 左側は売店からの戻り口を残す。
 wall(backdrop.slice(2),F,5.51,0xdebf9c)
 for(let j=1;j<=5;j++){
  // 受付の脇の壁の細い点灯線。壁と同じ中心線の中に埋めず、室内側へ出す。
  strip(backdrop.slice(2).map(([x,z])=>[x-.064,z+.06]),.48+j*.799,.021,white,16)
 }
 wall([backdrop[0],backdrop[1]],F,5.51,0xdebf9c)
 const return35=[[-8.64,-1.373],[-9.72,-.624],[-12.693,-.464],[-14.97,-.923]]
 wall(return35,F,5.51,0xead3ac)
 for(let k=0;k<5;k++)strip(return35.map(([x,z])=>[x-.018,z-.069]),1.12+.798*k,.024,white,16)
 box(-8.955,2.56,-5.05,.117,4.83,3.28,brass,2)
 plane(-9.025,-6.58,-9.025,-3.52,F,4.68,0xdad6be,8,3.06,4.68)
 box(-9.07,3.477,-5.06,.067,1.41,1.06,brass,2)
 placard(-9.11,3.48,-5.06,.965,1.32,pi/2,1)
 placard(-9.043,2.204,-5.06,2.01,.63,pi/2,0)
 const portal35=[-.62,.62].map(r=>local(-9.956,-7.877,1.04,r,0))
 plane(...portal35[0],...portal35[1],.455,4.01,white,26)
 for(const pt of portal35)cyl(pt[0],2.46,pt[1],.039,4.084,brass,2,7)
 fence(local(-9.956,-7.877,1.04,-.62,0),local(-9.956,-7.877,1.04,.62,0),.193)
 for(const y of [.545,.951,1.108]){
  oval(-9.53,y,-5.05,.483,y<.6?.034:.042,1.13,white,y<1?0:16,24,4)
  cyl(-9.53,y-.022,-5.05,.411,.064,white,1)
 }
 for(let i=0;i<2;i++){
  const r=i?.397:.465
  for(let j=0;j<12;j++){
   const a=pi*(.5+j/12),b=pi*(.5+(j+1)/12)
   plane(-9.53+r*Math.cos(a),-5.05+1.1*Math.sin(a),-9.53+r*Math.cos(b),-5.05+1.1*Math.sin(b),F+i*.637,i?.348:.64,i?white:0xb28059,i?1:6)
  }
 }
 fence([-9.7,-6.14],[-9.7,-3.96],.49)
 cyl(-10.24,.52,-6.42,.416,.75,ivory,1,24)
 cyl(-10.24,.62,-6.42,.423,.27,oak,6,24)
 solid(-10.24,-6.42,.42)
 for(const z of [-6.58,-3.52])pot(-9.455,F,z,1.66)
 // スクリーンの外周と一体の出入口。房のあるカーテンを中央へ絞る。
 for(const side of [-1,1])for(let i=0;i<15;i++){
  const z=-2.444+side*(.68+i*.028)
  rod([-8.795,4.76,z],[-8.823,2.03,-2.444+side*(.88+i*.018)],.019,i%3?0x452225:brass,0,4)
  rod([-8.823,2.03,-2.444+side*(.88+i*.018)],[-8.79,F,z],.019,i%3?0x452225:brass,0,4)
 }
 for(const z of [-3.39,-1.496])solid(-8.806,z,.209)
 const cx=-3.55,cz=-3.7,R=5.362
 const arc=(r,a,b,n)=>circle(cx,cz,r,a,b,n)
 const carpet=arc(R+.065,0,tau,60)
 slab(carpet,F+.018,0x7d9b36,13)
 for(const [a,b] of [[-1.691,2.731],[3.134,4.165]]){
  const line=arc(R,a,b,Math.ceil(14*(b-a)))
  wall(line,F,5.42,0xe5d8bf,0)
  const surface=arc(R-.072,a,b,line.length-1)
  let u=1.5+(a+1.691)*(R-.072)/3.46
  link(surface,(p,q)=>{
   const w=dist(p,q)/3.46
   plane(...p,...q,F+.041,5.135,white,9,w,1,u);u+=w
  })
  strip(surface,F+.059,.067,coal)
  strip(surface,5.306,.064,coal)
 }
 // 黒枠で分かれた反射天井
 for(let i=-4;i<=4;i++){
  const h=Math.sqrt(5.28**2-(1.09*i)**2)
  box(cx+1.09*i,5.058,cz,.075,.12,2*h,0x16161b)
  box(cx,5.052,cz+1.09*i,2*h,.12,.073,0x171621)
 }
 const mirror=arc(R-.06,0,tau,44)
 slab(mirror,5.15,0x46718f,19);strip(mirror,5.02,.088,coal)
 for(let i=0;i<14;i++){
  const [x,z]=local(cx,cz,i*tau/14,4.85,0)
  cyl(x,4.975,z,.095,.24,coal,2,8)
 }
 const corridor=[[-6.17,-14.85],[-3.86,-14.62],[4.9,-5.67],[7.74,-2.79]]
 wall(corridor,F,5.323,0xd8b894,1)
 link(corridor,(a,b)=>{
  const n=Math.ceil(dist(a,b)/1.12)
  for(let i=0;i<n;i++){
   const p=[span(a[0],b[0],i/n)-.078,span(a[1],b[1],i/n)+.068]
   const q=[span(a[0],b[0],(i+1)/n)-.078,span(a[1],b[1],(i+1)/n)+.068]
   plane(...p,...q,F,4.63,0xd8c29f,7)
   cyl(p[0],2.55,p[1],.021,4.8,white,16,5)
   rod([p[0],4.95,p[1]],[p[0]-.51,5.33,p[1]+.51],.023,white,16,5)
  }
 })
 const goldMap=arc(R+.086,-1.36,-.091,18)
 link(goldMap,(p,q,j)=>plane(...p,...q,F+.25,4.83,ivory,44,1/18,1,j/18))
 // 売店の棚と商品、撮影台の織物、両側の鉢。
 function horse(x,y,z,s,c,theta=0){
  function pt(a,b,d){
   const [u,v]=local(x,z,theta,s*a,s*d)
   return [u,y+s*b,v]
  }
  rod(pt(-.106,.193,0),pt(.104,.2,0),.067*s,c,2,8,.058*s)
  for(const u of [-.094,.092])oval(...pt(u,.193,0),.056*s,.067*s,.054*s,c,2,7,4)
  rod(pt(-.091,.203,0),pt(-.144,.321,0),s*.054,c,2,7,s*.028)
  rod(pt(-.137,.329,0),pt(-.21,.283,0),s*.031,c,2,6,s*.018)
  for(const d of [-.022,.022]){
   rod(pt(-.15,.335,d),pt(-.155,.374,d),.012*s,c,1,4,.002*s)
   for(const a of [-.09,.09]){
    const knee=pt(a+d+(a<0?-.01:.031),.098,d)
    rod(pt(a,.16,d),knee,.021*s,c,2,5,.009*s)
    rod(knee,pt(a+d*1.82,.008,d),.008*s,c,2,4,.012*s)
   }
  }
  rod(pt(.124,.217,0),pt(.174,.139,0),.019*s,c,1,5,.025*s)
  rod(pt(.174,.142,0),pt(.193,.035,0),.025*s,c,1,5,.005*s)
 }
 // 内覧10・15の段に立つ黒い飾り台。首を絞り、手前に張った胸元を銀細工で覆う。
 function necklace35(x,z,base,t,s,gold){
  const pos=(u,h,v)=>{
   const [a,b]=local(x,z,t,u*s,v*s)
   return [a,base+s*h,b]
  }
  box(x,base+.013*s,z,.234*s,.026*s,.142*s,coal,1,t)
  const row=[[.059,.021,.035], [.083,.114,.087],[.158,.326,.087],[.078,.377,.012],[.074,.416,.008]]
  link(row,([w,y,v],[W,Y,V])=>{
   const pt=(a,h,b,i)=>pos(a*i,h,b-.084*i*i)
   for(let i=-1;i<.99;i+=.5){
    quad(pt(w,y,v,i),pt(w,y,v,i+.5),pt(W,Y,V,i+.5),pt(W,Y,V,i),gold?brass:coal,52,.25,(Y-y)*2.461,(i+1)*.5,y*2.461)
   }
   for(const d of [-1,1])quad(pt(w,y,v,d),pt(W,Y,V,d),pos(d*W,Y,-.083),pos(d*w,y,-.083),0x141315)
   quad(pos(-w,y,-.083),pos(w,y,-.083),pos(W,Y,-.083),pos(-W,Y,-.083),0x18171a)
  })
  box(x,base+.413*s,z,.15*s,.008*s,.089*s,0x161416,0,t)
 }
 function crock35(x,z,y,r,c){
  cyl(x,y+.42*r,z,.39*r,.84*r,c,2,10,.73*r)
  cyl(x,y+1.124*r,z,.73*r,.568*r,c,2,10,.309*r)
  cyl(x,y+1.616*r,z,.311*r,.416*r,c,2,10,.353*r)
  for(const [h,w] of [[.156,.48],[.858,.742],[1.797,.401]])cyl(x,y+h*r,z,w*r,.067*r,brass,2,10)
 }
 function plate35(x,z,y,t,r,c){
  const v=(u,b)=>{
   const [a,d]=local(x,z,t,u,-b*.2)
   return [a,y+b+r,d]
  }
  for(let j=0;j<18;j++){
   const a=tau*j/18,b=tau*(j+1)/18
   const ctr=types.length
   push(v(0,0),c,53,.5,.5)
   for(const t of [a,b])push(v(r*Math.cos(t),r*Math.sin(t)),c,53,.5+.5*Math.cos(t),.5+.5*Math.sin(t))
   indices.push(ctr,ctr+1,ctr+2)
  }
  box(x,y+.026,z,r*1.13,.049,r*.712,coal,0,t)
 }
 // 訪問22。連続した木目の蹴込み、曲面の棚板と照明。中央手前の低い島に織物を広げる。
 const circleshop=r=>circle(-8.32,-11.91,r,pi*.87,pi*1.692,26)
 const shop=circleshop(4.57)
 wall(shop,F,5.327,0xc6a584,1)
 band(circleshop(3.969),F,.642,0xc6a584,1)
 for(let j=0;j<3;j++){
  const y=.812+.483*j
  link(circleshop(4.245),(a,b,i)=>{
   beam(a,b,y,.065,.593,0xd4b693,1)
   const t=Math.atan2(b[1]-a[1],b[0]-a[0])
   const [x,z]=local((a[0]+b[0])/2,(a[1]+b[1])/2,t,0,.051)
   const base=y+.033
   const c=[0x823534,0x283e52,0x28574a,0xe7be64,0x613e50][(i+j*3)%5]
   if(j===1&&i>=2&&i<=7){
    necklace35(x,z,base,t,.921,i%3===2)
    const [u,v]=local(x,z,t,0,.143)
    box(u,base+.018,v,.216,.036,.102,0x7b182b,1,t)
    cyl(u,base+.046,v,.048,.021,brass,2,9)
   }else if(j===2&&i%3===0||j===1&&i===15)horse(x,base,z,i===15?1.09:.84,i===15?brass:ivory,t)
   else if(j===2&&i%3===1||j===0&&i>12)plate35(x,z,base,t,j===2?.188:.098,c)
   else if(i%4===2||j===1&&i>17){
    box(x,base+.154,z,.279,.308,.072,wood,1,t)
    const [u,v]=local(x,z,t,0,.037)
    plane(...local(u,v,t,-.119,0),...local(u,v,t,.119,0),base+.024,.261,c,28)
   }else crock35(x,z,base,.118+(i%4)*.029,c)
   if(!j){
    fence(a,b,.51)
    const [u,v]=local(x,z,t,0,.27)
    shadow35.shape(u,F,v,.513,.12,t,.226,237)
   }
  })
  band(circleshop(3.931),y-.024,.018,white,16)
 }
 for(const h of [2.105,2.748,3.422,4.104])band(circleshop(4.505),h,.021,white,16)
 for(const h of [2.169,3.51])band(circleshop(4.509),h,.51,0xc9a688,55,1.293)
 placard(-8.49,3.06,-16.201,2.04,.459,0,2)
 const aisle35=(r)=>circle(-8.32,-11.91,r,pi*1.037,pi*1.459,21)
 const table35=aisle35(2.914)
 const ends35=aisle35(2.211)
 const base35=table35.concat([...ends35].reverse(),[table35[0]])
 slab(base35,F+.496,0xe3c69f,1)
 band(base35,F,.494,0xc9a27f,1)
 band(base35,F+.469,.034,white,16)
 link(aisle35(2.562),(a,b)=>{
  fence(a,b,.532)
  shadow35.shape(a[0],F,a[1],.886,.683,Math.atan2(b[1]-a[1],b[0]-a[0]),.24,233)
 })
 for(const [i,c] of [[3,0x781929],[7,0x1b2a59],[11,0xb12134]]){
  const angle=Math.atan2(ends35[i+1][1]-ends35[i][1],ends35[i+1][0]-ends35[i][0])
  const [a,b]=table35[i],[u,v]=ends35[i]
  const pt=(x,z,w,h)=>{
   const [p,q]=local(x,z,angle,w,.041)
   return [p,h,q]
  }
  quad(pt(a,b,-.271,F+.509),pt(a,b,.271,F+.509),pt(u,v,.271,F+.509),pt(u,v,-.271,F+.509),c,28,1,.649)
  quad(pt(u,v,-.271,F+.509),pt(u,v,.271,F+.509),pt(u,v,.224,F+.157),pt(u,v,-.224,F+.246),c,28,1,.351,0,.649)
  for(let j=-8;j<=8;j++){
   const h=F+.2015-.0445*j/8
   rod(pt(u,v,.028*j,h),pt(u,v,.028*j,h-.073),.0043,c,1,3)
  }
 }
 for(let i=15;i<21;i+=3){
  const [x,z]=aisle35(2.564)[i]
  oval(x,F+.587,z,.193,.126,.164,ivory,13,10,5)
  for(let j=0;j<28;j++){
   const [u,v]=local(x,z,tau*j/28,.154,0)
   rod([x,F+.696,z],[u,F+.51+.048*Math.sin(17*j),v],.032,ivory,13,4,.011)
  }
 }

 function dress35(x,z,y,theta,color,cap,head){
  const point=(a,b,d)=>{const [u,v]=local(x,z,theta,a,d);return [u,y+b,v]}
  cyl(x,y+.033,z,.235,.066,wood,1,10)
  for(const [h,k,r,t] of [[.08,.997,.246,.139],[1.077,.294,.139,.184],[1.371,.108,.184,.071]]){
   cyl(x,y+h+k/2,z,r,k,color,1,18,t)
  }
  for(let j=0;j<14;j++){
   const a=j*tau/14
   const p=point(Math.cos(a)*.246,.079,Math.sin(a)*.246)
   const q=point(Math.cos(a)*.134,1.082,Math.sin(a)*.134)
   rod(p,q,.009,color,1,4,.003)
  }
  for(const side of [-1,1]){
   const a=point(side*.165,1.371,0),b=point(side*.236,.836,.018)
   rod(a,b,.078,color,1,8,.069);rod(b,point(side*.236,.801,.018),.07,cap,3,8)
   oval(...point(side*.239,.763,.024),.026,.057,.038,head,1,6,4)
   rod(point(side*.11,1.431,.114),point(side*.025,1.128,.157),.024,cap,3,6)
   rod(point(side*.025,1.128,.157),point(side*.041,.195,.243),.013,cap,3,5)
  }
  cyl(x,y+1.495,z,.064,.135,head,1,7)
  oval(x,y+1.618,z,.097,.136,.102,head)
  cyl(x,y+1.713,z,.118,.098,cap,3,12,.101)
  cyl(x,y+1.775,z,.099,.051,brass,2,10,.035)
  for(const side of [-1,1])for(let i=0;i<5;i++){
   const a=point(side*.104,1.705,i*.027-.038)
   const b=point(side*(.131+i*.011),1.34-i*.051,i*.019+.031)
   rod(a,b,.006,brass,2,4)
  }
  solid(x,z,.283)
 }
 dress35(-7.218,-14.841,F,.41,0xba2536,0xbf9742,0xf2e4c8)
 const robeSign=[-7.694,-14.382]
 cyl(robeSign[0],F+.536,robeSign[1],.016,1.072,coal,2,6)
 box(robeSign[0],F+1.065,robeSign[1],.532,.399,.042,ivory,1,.423)
 placard(robeSign[0]-.012,F+1.065,robeSign[1]+.023,.494,.369,.423,8)
 solid(...robeSign,.229)
 const slats=[[-6.2,-14.9],[-5.73,-12.48]]
 wall(slats,F,4.92,ivory,1)
 for(let j=0;j<43;j++){
  const z=-14.91+j*.082
  box(-6.3+j*.007,2.297,z,.089,4.28,.06,j%2?wood:ivory,1)
 }
 fence([-6.322,-14.887],[-6.288,-12.12],.438)
 plane(-6.49,-14.33,-6.49,-12.19,.47,2.245,0x91623e,3,2,2.4)
 box(-7.38,F+.023,-13.27,1.78,.044,2.51,red,3)
 for(const z of [-14.57,-11.93])pot(-6.63,F,z,1.65)
 const dg=[-5.97,-11.442]
 box(...[dg[0],F+.722,dg[1]],1.866,1.444,.085,brass,2,1.47)
 placard(dg[0]-.049,F+.722,dg[1]+.005,1.764,1.342,1.47,7)
 for(const i of [-1,1]){
  const [a,b]=local(...dg,1.47,.875*i,0)
  rod([a,F+.876,b],[a+.225,F,b],.027,wood,1,5)
 }
 fence([-5.966,-12.38],[-5.77,-10.52],.21)
 const public1=batch('受付・没入型ルーム・店舗・通路')


 // 階段室。黒い段鼻、黄の注意帯、木手すりと両側の連続した壁。
 const lowMid=(F+G)*.5
 const runs=[
  [[6.11,-3.82],[11.34,1.41],F,lowMid,17],
  [[11.65,6.25],[6.12,6.25],lowMid,G,17],
  [[2.91,6.25],[-1.55,6.25],G,(G+H)*.5,14],
  [[-4.08,6.25],[-9.63,6.25],(G+H)*.5,H,14]
 ]
 function steps([a,b,start,end,n],index){
  const d=dist(a,b),theta=Math.atan2(b[1]-a[1],b[0]-a[0]),rise=(end-start)/n
  const at=(u,v)=>local(...a,theta,u,v)
  for(let j=0;j<n;j++){
   const [x,z]=at((j+.5)*d/n,0),y=start+(j+1)*rise
   box(x,y-rise/2,z,d/n+.00002,rise,1.83,0x8a8581,1,theta)
   const [p,q]=at(j*d/n+.026,0)
   box(p,y-.014,q,.047,.035,1.827,0x221e1a,2,theta)
  }
  for(const side of [-1,1]){
   const p=at(0,side*.902),q=at(d,side*.902)
   const wallTop=index<2?G+2.7:index===2?H-.19:H+2.88
   quad([p[0],start-.16,p[1]],[q[0],end-.16,q[1]],[q[0],wallTop,q[1]],[p[0],wallTop,p[1]],0xfff7e8,0)
   const [x,z]=at(0,side*.803),[u,v]=at(d,side*.803)
   rod([x,start+.99,z],[u,end+.99,v],.034,wood,1,8)
   for(let i=1;i<n;i+=4){
    const [px,pz]=at(d*i/n,side*.803)
    cyl(px,start+i*rise+.87,pz,.014,.249,brass,2,5)
   }
  }
  for(const t of [0,1]){
   const [x,z]=at(t?d+.25:-.25,0)
   box(x,(t?end:start)+.008,z,.284,.015,1.62,0xe2ae31,8,theta)
  }
 }
 runs.forEach(steps)
 // 踊り場を含む階段上の白い天井と照明。上部の灰色の裏面を見せない。
 box(9.845,G+2.641,6.25,7.529,.101,1.821,ivory)
 box(4.528,G+3.547,6.25,3.301,.116,1.84,ivory)
 box(-.67,H-.226,6.25,7.214,.086,1.83,ivory)
 box(-6.846,H+2.854,6.25,5.589,.078,1.838,ivory)
 for(const [x,y] of [[-8.9,H+2.798],[-6.62,H+2.798],[-1.27,H-.289],[4.41,G+3.463],[6.94,G+2.57],[9.42,G+2.57],[12.14,G+2.57]]){
  cyl(x,y,6.25,.101,.034,white,16,10)
 }
 const roll=[[10.67,2.08],[12.01,.74],[13.57,2.34],[13.57,7.16],[11.65,7.16],[11.65,5.34],[10.67,4.65]]
 slab(roll,lowMid,0xa89d8a)
 slab(roll,lowMid+3.586,ivory)
 band(roll.slice(1,5),lowMid,3.58,ivory)
 band(roll.slice(5).concat([roll[0]]),lowMid,3.58,ivory)
 box(-2.815,(G+H)*.5-.07,6.25,2.53,.14,1.817,0x927f6b,1)
 for(const z of [5.35,7.15]){
  box(-2.815,G+3.046,z,2.535,4.22,.045,ivory)
  box(-2.815,(G+H)*.5+.99,z,2.536,.058,.051,wood,1)
 }
 const midLanding=[[2.909,5.35],[6.123,5.35],[6.123,7.15],[2.909,7.15]]
 slab(midLanding,G,0xbcb1a4)
 plane(2.91,7.15,6.12,7.15,G,3.55,ivory)
 // 1階の扉・2基のエレベーターと近くの花。昇降は階段を使う。
 function lift(x,z,a,y){
  const at=(u,v)=>local(x,z,a,u,v)
  for(const j of [-1,1]){
   const [p,q]=at(j*1.22,0)
   box(p,y+1.337,q,1.87,2.675,.234,brass,2,a)
   for(const s of [-1,1]){
    const [u,v]=at(j*1.22+s*.336,.128)
    box(u,y+1.094,v,.665,2.18,.039,0xb6915b,6,a)
   }
   const [u,v]=at(j*1.22,.169)
   box(u,y+2.205,v,1.385,.039,.072,0xffdf88,16,a)
   box(u,y+2.409,v,.54,.267,.055,coal,17,a)
   const [m,n]=at(j*.349,.151)
   box(m,y+1.19,n,.128,.713,.046,0x615846,2,a)
   const [w,l]=at(j*1.22,.425)
   box(w,y+.013,l,.76,.026,.298,0xeac442,8,a)
  }
  const [p,q]=at(0,.165)
  placard(p,y+1.505,q,.514,1.397,a,5)
  fence(at(-2.218,0),at(2.218,0),.32)
 }
 wall([[6.746,-4.456],[7.65,-3.56]],F,4.92,ivory)
 wall([[5.46,-3.165],[4.41,-2.1],[4.41,3.64]],F,5.13,0xead8bf)
 lift(4.31,.424,pi/2,F)
 pot(3.93, F,3.08,1.73,true)
 batch('階段室とエレベーター')
 levelIndex=1
 const gallery=[[-13.66,.45],[-13.61,1.45],[-13.405,2.36],[-12.43,4.56],[-11.91,5.25],[-11.26,5.9],[-9.4,6.75],[-9.1,3.96],[3.762,3.96],[3.762,5.39],[5.736,5.39],[5.736,.49],[6.96,-1.47],[6.37,-3.12],[4.2,-.62],[3.346,-.6],[3.346,-5.36],[-4.92,-14.84],[-8.72,-15.56],[-11.32,-14.72],[-12.25,-7.46]]
 slab(gallery,G,0xf8eedc,51)
 slab(gallery,10.459,ivory)
 link(gallery.slice(0,6),(a,b)=>fence(a,b,.289))
 fence([5.48,-3.197],[6.499,-2.17],.222)
 band(gallery.slice(0,6),G,3.81,0x896535,17)
 wall(gallery.slice(5,10),G,4.45,ivory)
 wall(gallery.slice(10).concat([gallery[0]]),G,4.46,0xf8ecda)
 lift(5.747,2.524,pi/2,G)
 placard(5.5,G+1.41,.952,.504,.369,pi/2,6)
 // 中央展示。三葉形の白い段積み花壇、地球の球面と、その後方の湾曲した透明表示。
 const gx=-4.86,gz=-3.182
 function trefoil(r){
  return Array.from({length:55},(_,i)=>{
   const t=tau*i/54
   return local(gx,gz,t,r*(1+.176*Math.cos(t*3-.66)),0)
  })
 }
 const beds=trefoil(1.47)
 for(const [x,z] of beds)shadow35.shape(x,G,z,.17,.17,0,.387,193)
 slab(beds,G+.575,0xd5bb8d,13)
 band(beds,G,.597,white)
 for(let j=0;j<4;j++)strip(trefoil(1.48),G+.113+j*.144,.012,brass,2)
 const lip35=trefoil(1.331)
 link(beds,([x,z],[u,v],i)=>{
  const [a,b]=lip35[i],[p,q]=lip35[i+1]
  quad([x,G+.598,z],[u,G+.598,v],[p,G+.598,q],[a,G+.598,b],white)
 })
 slab(circle(gx,gz,3.266,0,tau,47),G+.004,0xe6d0ad,1)
 link(beds,(a,b)=>fence(a,b,.187))
 solid(gx,gz,1.22)
 oval(gx,G+1.002,gz,.714,.714,.714,white,10,32,18)
 // 会期写真「会場28・29」。明るい砂地を残し、手前の一群は葉と花の形を描き分ける。
 const sand=G+.575
 for(let j=0;j<26;j++){
  const t=j*2.4,r=.841+(.375+.246*Math.cos(t*3-.66))*rnd()
  if(t%tau>.23&&t%tau<1.45)continue
  const [x,z]=local(gx,gz,t,r,0)
  const h=sand+(.072+.148*rnd())*(j%5===0?2.94:.72)
  cyl(x,(h+sand)*.5,z,.009,h-sand,0x47712f,0,4)
  leaves(x,h,z,.141,[0x275b2f,0x5b8531,0x74a538,0x749341],mobile?6:10)
  for(let i=0;i<(mobile?3:6);i++){
   const t=j*2.4+i*1.92
   const [u,v]=local(x,z,t,.059+.008*(i%4),0)
   const high=h-.017+.052*Math.sin(i*1.49)
   rod([x,(h+sand)*.5,z],[u,high,v],.003,0x6f793a,0,3,.0019)
   for(let k=0;k<4;k++)blade(u,high,v,t+k*1.671,.049,.009,.023,.012+k*.007,k%2?0x48642f:0x85a33c)
  }
  if(j%4===0)oval(x,h+.034,z,.022,.036,.022,j%8?0xf8c342:0xe87386,0,5,3)
 }
 const atBed=(a,b)=>local(gx,gz,.875,b,-a)
 const [sx,sz]=atBed(-.099,1.225)
 for(let i=0;i<13;i++)blade(sx,sand+.014,sz,i*2.4,.212-i*.007,.077,.051+i*.005,.018+.011*i,[0x80b68c,0x7fa88a,0x559576][i%3])
 for(let j=0;j<6;j++){
  const [a,b]=local(sx,sz,j*2.39,.048,0)
  const h=sand+.117+j*.012
  rod([sx,sand,sz],[a,h,b],.008,green,0,4)
  for(let k=0;k<5;k++){
   const [p,q]=local(a,b,k*tau/5,.016,0)
   oval(p,h,q,.012,.009,.012,0xce646d,0,4,3)
  }
 }
 // 白・黄の頭花。柄の長短を変えて葉の陰にも花を残す。
 for(const [u,v,bud] of [[.223,1.011,false],[-.426,1.168,true]]){
  const [x,z]=atBed(u,v)
  for(let j=0;j<9;j++){
   const t=j*2.4,[u,v]=local(x,z,t,.039+.104*rnd(),0)
   const h=sand+.143+.179*rnd()
   rod([x,sand,z],[u,h,v],.005,bud?0x858834:0x4e8436,0,4)
   blade((x+u)/2,(sand+h)/2,(z+v)/2,t,.092,.027,.041,.017,0x7a9a3d)
   if(!bud)for(let i=0;i<11;i++){
    const a=i*tau/11
    const [a1,b1]=local(u,v,a,.046,-.013),[a2,b2]=local(u,v,a,.049,.013)
    const base=types.length
    push([u,h,v],0xfffae5,0,0,0);push([a1,h-.01,b1],0xfffae5,0,1,0);push([a2,h-.01,b2],0xfffae5,0,1,1)
    indices.push(base,base+1,base+2)
   }
   oval(u,h,v,bud?.013:.027,bud?.021:.015,bud?.013:.027,bud?0xeabf49:0xffdd35,0,7,3)
  }
 }
 for(const [u,v,h,b] of [[.086,.822,.718,.038],[-.377,.934,.509,.012]]){
  const [x,z]=atBed(u,v)
  cyl(x,sand+h/2,z,b,h,0x638231,0,6,b*.68)
  for(let j=0;j<19;j++){
   const t=j*2.4,r=b>.02?.151:.082,l=h*(.12+.718*j/19)
   blade(x,sand+l,z,t,r,r*.28,.071,.045,j%2?0x487b25:0x7fa132)
  }
  for(let i=0;i<15;i++){
   const t=i*2.4,r=.119*Math.sqrt(i/15)
   const [a,c]=local(x,z,t,r,0),y=sand+h+.079-r*.66
   rod([x,sand+h-.123,z],[a,y,c],.005,0x6b8125,0,4)
   if(b>.02){
    for(let m=0;m<(mobile?3:6);m++){
     const [p,q]=local(a,c,m*2.4,.031,0)
     oval(p,y+.009*Math.sin(m),q,.028,.028,.029,m%2?0x8d992c:0xb0b528,0,5,3)
    }
   }else oval(a,y,c,.018,.026,.019,i%2?0x76872a:0x899528,0,5,3)
  }
 }
 // 砂面の手前、厚い葉を広げた株と注意札の間の小さな実生。
 const [shootX,shootZ]=atBed(.189,1.259)
 rod([shootX,sand,shootZ],[shootX+.012,sand+.158,shootZ],.006,0x654033,0,5)
 for(let j=0;j<6;j++)blade(shootX+j*.002,sand+.046+j*.019,shootZ,j*2.49,.069,.021,.014,.004+j*.006,0x508856)
 const [noticeX,noticeZ]=atBed(.366,1.234)
 const aa=local(noticeX,noticeZ,-.875,-.063,0),bb=local(noticeX,noticeZ,-.875,.063,0)
 box(noticeX,sand+.005,noticeZ,.139,.01,.055,brass,2,-.875)
 plane(...aa,...bb,sand+.009,.189,white,27)
 for(const t of [.18,1.38,3.02,4.41,5.562]){
  const [x,z]=local(gx,gz,t,1.61,0)
  // 台座は三葉の外周に沿って位置を調整。弧状の脚が砂地や白縁を貫通しないようにする。
  const delta=Math.max(.0,1.47*(1+.176*Math.cos(t*3-.66))+.112-1.61)
  for(let j=0;j<6;j++){
   const side=(i,dx,dz)=>{
    const k=i/6
    const offset=delta*Math.min(1,3*(1-k))+.044*Math.sin(k*pi)
    const [u,v]=local(x,z,t,offset+dx,dz)
    return [u,G+.913*k,v]
   }
   for(const [i,r] of [[1,1],[1,-1],[-1,-1],[-1,1]]){
    quad(side(j,i*.039,r*.079),side(j,-r*.039,i*.079),side(j+1,-r*.039,i*.079),side(j+1,i*.039,r*.079),white,1)
   }
  }
  if(delta>.13){
   const [a,b]=local(x,z,t,delta,0)
   solid(a,b,.112)
  }
  for(const [w,d,h,c,k] of [[.364,.493,.914,white,0],[.312,.441,.923,0x25323f,17],[.045,.441,.93,0x137953,2]]){
   const shift=k===2?-.137:0
   const point=(u,v)=>{
    const [a,b]=local(x,z,t,u+shift,v)
    return [a,G+h-(u+shift)*.42,b]
   }
   quad(point(-w/2,-d/2),point(w/2,-d/2),point(w/2,d/2),point(-w/2,d/2),c,k)
  }
  solid(x,z,.261)
 }
 const scr=circle(gx,gz,3.125,2.168,4.319,32)
 // 透明スクリーンは奥の透ける横縞と縦の継ぎ目。台座は弧の下端から立ち上げる。
 band(scr,G,1.075,ivory,6)
 for(let j=0;j<7;j++)strip(scr,G+.14+j*.149,.014,brass,2)
 for(let j=0;j<9;j++){
  const [x,z]=local(gx,gz,span(2.168,4.319,j/8),3.125,0)
  cyl(x,G+2.599,z,.009,3.085,0xbdd2d4,16,4)
 }
 for(let j=0;j<59;j++){
  const y=G+1.094+(j/59)*2.991
  link(scr,([x,z],[u,v],i)=>quad([x,y,z],[u,y,v],[u,y+.037,v],[x,y+.037,z],0x60964a,23,1/32,1/59,i/32,j/59))
 }
 link(scr,(a,b)=>fence(a,b))
 for(const [x,z] of [scr[0],scr.at(-1),[gx+2.65,gz-1.793],[gx+1.95,gz+2.74]]){
  cyl(x,G+1.998,z,.193,4,white,1,16)
  cyl(x,G+3.83,z,.192,.31,brass,2,16,.34)
  solid(x,z,.219)
 }
 // 訪問14、内覧12。円形の庇とその上を巡る波状の金色の掘り込み。展示台の形に沿う。
 function reveal35(inner,outer,y,c,k=0){
  link(inner,([x,z],[a,b],j)=>{
   const [u,v]=outer[j],[r,t]=outer[j+1]
   quad([x,y,z],[a,y,b],[r,y,t],[u,y,v],c,k)
  })
 }
 const halo35=r=>circle(gx,gz,r,0,tau,mobile?48:72)
 for(const [r,R,y,c,k] of [[2.376,2.427,4.147,white,16],[2.427,2.852,4.298,0xb88a48,2],[2.85,2.897,4.147,white,16],[2.897,3.381,3.943,ivory,1],[3.382,3.42,3.936,brass,2],[3.42,3.997,4.191,ivory,0],[3.997,4.026,4.19,white,16]]){
  reveal35(halo35(r),halo35(R),G+y,c,k)
 }
 for(const r of [2.416,2.87])band(halo35(r),G+(r<2.5?4.14:3.94),r<2.5?.162:.36,ivory,1)
 band(halo35(3.415),G+3.938,.409,ivory,50,2.33)
 const bend35=[[-10.69,2.83],[-9.92,-2.36],[-9.12,-5.54],[-9.17,-9.84],[-8.41,-12.298],[-6.28,-12.73],[-2.49,-9.15],[.829,-5.68],[.902,-2.71],[1.872,-.58],[1.58,2.55]]
 const curve35=new T.CatmullRomCurve3(bend35.map(([x,z])=>new T.Vector3(x,0,z)))
 function sweep35(delta){
  const path=curve35
  return Array.from({length:73},(_,j)=>{
   const a=path.getPoint(j/72),v=path.getTangent(j/72)
   return [a.x-v.z*delta,a.z+v.x*delta]
  })
 }
 const l35=sweep35(-.365),r35=sweep35(.365)
 reveal35(l35,r35,G+4.432,0xb78742,2)
 band(l35,G+4.113,.319,0x9f7039,1)
 band(r35,G+4.113,.319,0x9f7039,1)
 for(const m of [-1,1]){
  reveal35(sweep35(.364*m),sweep35(.403*m),G+4.098,0xf5ffff,16)
  reveal35(sweep35(.403*m),sweep35(1.034*m),G+4.113,ivory,1)
  band(sweep35(1.034*m),G+4.113,.34,ivory,1)
  const spots=sweep35(.721*m)
  for(let i=2;i<72;i+=3){
   const [x,z]=spots[i]
   if(Math.hypot(x-gx,z-gz)<3.47)continue
   cyl(x,G+4.102,z,i%2?.084:.065,.025,i%2?coal:white,i%2?0:16,9)
  }
 }
 for(let j=0;j<12;j++){
  const [x,z]=local(gx,gz,j*tau/12,3.12,0)
  cyl(x,G+3.928,z,.075,.03,white,16,10)
 }
 const ribbon=circle(gx,gz,3.116,4.276,7.805,54)
 link(ribbon,(a,b,j)=>{
  const y=G+3.993-j*.049
  quad([a[0],y,a[1]],[b[0],y-.049,b[1]],[b[0],y+.152,b[1]],[a[0],y+.201,a[1]],white,24,.091,1,j*.091)
  rod([a[0],y,a[1]],[b[0],y-.049,b[1]],.024,brass,2,4)
  if(y-G<2.15)fence(a,b)
 })
 // 展示壁を湾曲した縦断面でつなぐ。輸送、宝飾、出版物、農産物、鉱物、織物。
 const exhibit=[[-11.87,.269],[-10.61,-5.69],[-9.39,-11.58],[-8.58,-14.227],[-5.766,-14.318],[-1.927,-10.81],[1.966,-6.19],[2.01,-1.198],[1.737,2.43],[-2.138,2.43],[-5.936,2.43],[-9.16,2.43]]
 // 内覧13と訪問15。折り返した厚地、崩れた房、緩いふくらみのある手提げ。
 function cloth35(x,z,t,h,w,c,len,pattern){
  const curve=[[0,0,0],[.205,.012,.282],[.303,.004,.466],[.36,-.019,.529],[.384,-.066,.607],[.399,-len,1]]
  function point(q,d,dy){
   const [u,v]=local(x,z,t,w*(q-.5),d+.009*Math.sin(24*q))
   return [u,h+dy+.018*Math.sin(14*q+3*d)+.005*Math.cos(q*44),v]
  }
  for(let i=0;i<10;i++){
   const lo=i/10,hi=(i+1)/10
   link(curve,([d,b,y],[e,a,u])=>{
    quad(point(lo,d,b),point(hi,d,b),point(hi,e,a),point(lo,e,a),c,pattern,.1,u-y,lo,y)
   })
   for(let j=0;j<3;j++){
    const a=point(lo+j/30,.398,-len)
    rod(a,[a[0]+.009*Math.sin(j*4),a[1]-.06-.026*Math.sin(i*13+j),a[2]-.012],.005,0xf1dcbc,1,3)
   }
  }
 }
 function satchel35(x,z,t,y,w,c,k){
  function pt(u,v,d){
   const [px,pz]=local(x,z,t,w*(u-.5)*(1.01-.078*v),d+.022*Math.sin(v*pi)*Math.sin(pi*u))
   return [px,y+w*.899*v,pz]
  }
  for(let i=0;i<6;i++){
   const a=i/6,b=(i+1)/6
   for(const d of [-.042,.042]){
    for(const v of [0,.5])quad(pt(a,v,d),pt(b,v,d),pt(b,v+.5,d),pt(a,v+.5,d),c,k,1/6,.5,a,v)
    const h=u=>pt(.5-.186*Math.cos(u*pi),.96+.345*Math.sin(pi*u),d)
    rod(h(a),h(b),.012,c,1,5)
   }
  }
  for(const a of [0,1])quad(pt(a,0,-.042),pt(a,0,.042),pt(a,1,.042),pt(a,1,-.042),c,1)
 }
 link(exhibit,(a,b,j)=>{
  if(j===7)return
  const theta=Math.atan2(b[1]-a[1],b[0]-a[0]),length=dist(a,b)
  const on=(t,r)=>local(...a,theta,length*t,r)
  const color=[0x568eb7,0x2b834d,0x6b8d4a,0x4d942e,0x876835,0x3a83b0,0x428a89,white,0xc53f37,0xa52927,0x334973][j]
  for(let k=0;k<11;k++){
   const t=k/11,u=(k+1)/11,h=G+.97
   const dx=v=>-.119-.399*Math.sin(v*pi)
   const p=on(.025,dx(t)),q=on(.975,dx(t)),r=on(.975,dx(u)),s=on(.025,dx(u))
   quad([p[0],h+t*2.86,p[1]],[q[0],h+t*2.86,q[1]],[r[0],h+u*2.86,r[1]],[s[0],h+u*2.86,s[1]],color,j===1?59:j===9||j===8?60:11,1,1/11,0,t)
  }
  const [u,v]=on(.5,.09)
  const [px,pz]=on(.009,0)
  cyl(px,G+2.18,pz,.159,4.351,brass,2,12)
  plane(...on(-.035,.129),...on(.048,.129),G,4.11,ivory,7)
  box(u,G+.638,v,length-.061,1.225,.57,ivory,56,theta)
  for(let k=0;k<3;k++){
   const [x,z]=on(.5,.449+k*.16)
   box(x,G+.861-k*.144,z,length-.077,.16,.316,0xfdf8eb,56,theta)
   box(x,G+.774-k*.144,z,length-.08,.019,.322,brass,2,theta)
  }
  beam(a,b,G+3.94,.16,.261,0x38c490,16)
  plane(...on(.03,.139),...on(.97,.139),G+3.846,.193,white,24,1)
  beam(a,b,G+4.091,.07,.271,white,16)
  fence(on(.02,.11),on(.98,.11),1.012)
  const textile35=j===8||j===9||j===10
  if(textile35){
   for(let k=0;k<4;k++){
    const [x,z]=on((.58+k)/4.16,.238)
    const c=[0x781a35,0xe2c089,0x264070,0x94271e][(k+j)%4]
    if(k===2||k===0&&j===9)cloth35(x,z,theta,G+1.277,length*.223,c,.228,28)
    else satchel35(x,z,theta,G+1.251,.367,c,54)
    const [a,b]=on((.56+k)/4.1,.452)
    cloth35(a,b,theta,G+.984,length*.239,[0x82132a,0xdbc791,0x4e283b,0xa94644][(k+3*j)%4],.237+j%2*.061,k===1?29:28)
    if(k%2===0){
     const [u,v]=on((.56+k)/4.1,.519)
     satchel35(u,v,theta+.11,G+1.014,.243,k===2?0x812231:0x142348,28)
    }
   }
  }
  for(let k=0;k<8&&!textile35;k++){
   const [x,z]=on((k+.68)/8.33,.705),y=G+.799
   if(j===0){
    if(k%2)continue
    box(x,y+.071,z,.994,.133,.14,k?red:blue,1,theta)
    box(x,y+.19,z,.887,.132,.145,white,1,theta)
    for(let l=-4;l<=4;l++){
     const [a,b]=local(x,z,theta,l*.089,.077)
     box(a,y+.214,b,.071,.061,.012,0x132f3b,17,theta)
    }
   }else if(j===1){
    // 会場30・31・38。開いた緑の箱と、その隣の銀細工、彫刻、後段の首飾り。
    const silver=0xd6d1bf
    const at=(i,j)=>local(x,z,theta,i,j)
    const [wx,wz]=at(0,-.466)
    if(k<4){
     const [a,b]=at(-.146,-.515),[u,v]=at(.146,-.515)
     necklace35(a,b,G+1.251,theta,.866,k%2===0)
     necklace35(u,v,G+1.251,theta,.935,k===3)
     box(x,y+.024,z,.373,.061,.227,0xd4bd97,1,theta)
     if(k%2===0)horse(x,y+.056,z,.971,k?brass:0x714923,theta)
     else crock35(x,z,y+.056,.185,k===1?ivory:0x98834c)
     const [px,pz]=at(.106,-.224)
     placard(px,G+1.112,pz,.218,.332,theta,k%2?13:12)
    }else{
     box(wx,G+1.264,wz,.311,.026,.238,0x135034,1,theta)
     box(wx,G+1.445,wz,.311,.336,.031,0x14341d,1,theta)
     necklace35(wx,wz,G+1.282,theta,.772,k%2===1)
     const [bx,bz]=at(0,-.204)
     box(bx,G+.967,bz,.311,.064,.208,0x10402e,1,theta)
     const [px,pz]=at(0,-.309)
     box(px,G+1.132,pz,.309,.341,.048,0x14372d,1,theta)
     const [p,q]=at(0,-.256)
     plane(...local(p,q,theta,-.117,0),...local(p,q,theta,.117,0),G+1.002,.251,k%2?silver:coal,52)
     for(let m=0;m<13;m++){
      const [a,b]=at(Math.cos(m*tau/13)*.073,-.18+Math.sin(m*tau/13)*.071)
      cyl(a,G+1.009,b,.018,.021,m%3===0?red:silver,2,6)
     }
     const [x1,z1]=at(-.121,-.018),[x2,z2]=at(.121,-.018)
     plane(x1,z1,x2,z2,y,.134,ivory,58)
    }
   }else if(j===2||j===3){
    const c=[red,green,blue,ivory][k%4]
    for(let j=0;j<=k%3;j++)box(x,y+.021+j*.043,z,.241,.042,.167,c,1,theta+.078*j)
    const [r,s]=on((k+.68)/8.33,.528)
    box(r,G+1.083,s,.231,.282,.039,ivory,1,theta)
    const [px,pz]=local(r,s,theta,0,.024)
    placard(px,G+1.083,pz,.225,.279,theta,k%2?12:13)
   }else if(j===4||j===6){
    const c=[0xc6431d,0xce972a,0xd8cc84,0x296137,0x91623f,0x214479][(k+j)%6]
    for(let v=0;v<3;v++){
     const [u,w]=on((k+.68)/8.33,.705-.228*v)
     const base=v===0?G+.797:v===1?G+.941:G+1.251
     if(k%3===2){
      box(u,base+.141,w,.216,.281,.12,c,1,theta)
      plane(...local(u,w,theta,-.091,.062),...local(u,w,theta,.091,.062),base+.053,.173,0xefd4a6,58)
     }else{
      cyl(u,base+.107,w,.079,.214,c,2,9,.076)
      cyl(u,base+.116,w,.081,.128,0xe2cb8e,3,9)
      cyl(u,base+.249,w,.078,.072,c,2,9,.031)
      cyl(u,base+.298,w,.034,.026,k%2?ivory:red,2,8)
     }
    }
   }else if(j===5){
    box(x,y+.035,z,.257,.065,.147,white,1,theta)
    oval(x,y+.113,z,.077+rnd()*.067,.05+rnd()*.08,.08,[0x544443,0xba9058,0x8d7359,0x315b45][k%4],2,6,3)
    const [a,b]=local(x,z,theta,0,.081)
    plane(...local(a,b,theta,-.084,0),...local(a,b,theta,.084,0),y-.027,.095,ivory,58)
   }
  }
  const [x,z]=on(.55,1.14)
  box(x,G+.509,z,.205,1.018,.184,ivory,1,theta)
  box(x,G+1.089,z,.572,.095,.392,white,0,theta)
  box(x,G+1.139,z,.504,.023,.322,0x213441,17,theta)
  solid(x,z,.294)
 })
 // 日記23・会場40。布地の展示台の手前の2体。
 dress35(.246,1.218,G,3.53,0x215d3f,0xb77445,0xcb9472)
 dress35(.889,1.29,G,2.49,0x35419b,0xb8302b,0xcb9472)
 const public2=batch('展示ホール・地球と花壇・展示台')


 levelIndex=2
 const window3=[[-11.886,-5.268],[-9.175,-7.201],[-6.995,-8.229],[-3.376,-8.683]]
 const dining=[...window3,[-.11,-7.08],[2.48,-4.13],[4.24,.04],[9.01,.04],[9.01,4.988],[2.1,5.056],[-9.69,5.116],[-9.69,7.066],[-11.55,7.066],[-11.55,5.85],[-13.89,4.05],[-14.95,2.38],[-15.23,.11],[-14.86,-1.974],[-13.75,-3.997]]
 slab(dining,H,ivory,4)
 slab(dining,14.142,ivory)
 wall(dining.slice(11,14),H,3.214,0xe9d4ad)
 for(const x of [-13.59,-12.231,-10.834,-9.401])for(const z of [-4.2,-1.61,.982,2.82]){
  if(!inside(x,z,dining))continue
  cyl(x,14.104,z,.085,.043,white,16,10)
 }
 door(window3,2,true,H,3.18)
 box(-8.973,H+.602,-6.526,.032,1.161,.032,brass,2)
 box(-8.973,H+1.168,-6.526,.563,.406,.059,ivory,2,-.43)
 placard(-8.961,H+1.169,-6.491,.513,.354,-.43,9)
 solid(-8.973,-6.526,.155)
 // 回廊、八角の展示縁と赤い刺繍の長衣
 wall([[-9.7,5.14],[8.65,5.14],[8.65,.1],[4.21,.1]],H,3.24,0xe9d4ad)
 wall([[-7.04,2.418],[5.56,2.418],[5.56,.08]],H,3.23,0xf0d8b4)
 lift(8.421,2.62,pi/2,H)
 for(let i=0;i<6;i++)for(const side of [1,-1]){
  if(side===-1&&i===5)continue
  const x=-5.84+2.377*i,z=side>0?5.012:2.552
  fence([x-1.108,z],[x+1.108,z],.322)
  const path=[[-1.087,.282],[-1.087,2.182],[-.83,2.377],[-.67,2.404],[-.51,2.61],[0,2.75],[.51,2.61],[.67,2.404],[.83,2.377],[1.087,2.182],[1.087,.282],[-1.087,.282]]
  for(let j=1;j<path.length;j++){
   const pt=([u,v])=>[x+u,H+v,z]
   const outer=v=>[v[0],v[1],v[2]-.098*side]
   const e=pt(path[j-1]),f=pt(path[j])
   quad(e,f,outer(f),outer(e),0xf2efd5,1)
   rod(outer(e),outer(f),.042,white,1,5)
   rod(e,f,.032,0xc1ecff,16,5)
   const a=pt(path[j-1]),b=pt(path[j])
   quad(a,b,[x,H+1.45,z],[x,H+1.45,z],ivory,8)
  }
  const p=z-.07*side
  if(i%2){
   for(let j=0;j<2;j++){
    const a=x+(j-.5)*.823,c=[0x902430,0x6a2049,0x9d3131,0x24496a][(j+i)%4]
    // ローブは肩から裾まで複数の折り目があり、袖と中央の刺しゅうは別材。
    const rich=i===3||i===5
    const dye=rich?(j?0xc18a36:0xd7b987):c
    const garment=(u,v)=>{
     const ww=.397-.215*v+.081*smoothDress35(v)
     return [a+u*ww,H+.441+v*1.754,p-side*(.033+.021*Math.cos(12.*u)+.033*(1-u*u))]
    }
    function smoothDress35(v){return clamp((v-.819)*7)}
    for(let k=0;k<12;k++){
     const u=k/6-1,t=u+1/6
     for(const [v,b]of [[0,.68],[.68,.91],[.91,1]]){
      quad(garment(u,v),garment(t,v),garment(t,b),garment(u,b),dye,rich?30:48,1/12,b-v,k/12,v)
     }
     for(let m=0;m<3;m++){
      const tip=garment(u+m/18,.0)
      rod(tip,[tip[0]+.006,H+.328,tip[2]-.013*side],.009,k%2?coal:0x692034,1,4)
     }
    }
    for(const dir of [-1,1]){
     rod([a+.176*dir,H+2.094,p-.033*side],[a+.32*dir,H+1.395,p-.042*side],.093,dye,rich?30:48,8,.064)
     rod([a+.018*dir,H+1.744,p-.112*side],[a+.149*dir,H+2.195,p-.093*side],.026,brass,2,5)
     rod([a+.018*dir,H+1.744,p-.112*side],[a+.038*dir,H+.465,p-.099*side],.023,rich?0x792430:brass,2,4)
    }
    cyl(a,H+2.17,p,.078,.045,coal,1,8)
   }
  }else{
   for(const [y,h,w] of [[.418,.405,1.241],[.96,.744,1.54],[1.898,.399,1.357]]){
    for(let k=0;k<9;k++){
     const u=k/9,d=(k+1)/9
     const pt=(f,v)=>[x+w*(f-.5),H+y+v-.043*Math.sin(f*pi),p-.026*side*Math.sin(f*21.64)]
     quad(pt(u,0),pt(d,0),pt(d,h),pt(u,h),0x7b2530,28,1/9,1,u,0)
    }
    for(let j=0;j<30;j++){
     const t=x+w*(j/29-.5)
     cyl(t,H+y-.062,p,.009,.142+j%2*.048,j%3?coal:red,1,4)
    }
   }
  }
 }
 // 衣装廊下の木目の透かし、両縁の厚い見切り、レールと小形の照明。
 for(const z of [2.759,4.821]){
  box(-.64,H+2.99,z,16.315,.141,.097,0x775233,1)
  box(-.64,H+2.946,z,16.315,.011,.053,0xf4bc47,2)
  for(let k=0;k<18;k++){
   const x=-8.123+k*.912
   cyl(x,H+2.904,z,.026,.086,coal,2,6)
   cyl(x,H+2.879,z,.039,.043,white,16,7)
  }
 }
 const arch35=circle(-8.541,0,3.35,1.42,4.84,26)
 strip(arch35,H+3.026,.138,oak,1)
 strip(arch35,H+3.105,.071,brass,2)
 slab(arch35,H+3.118,0xae754c,31)
 for(let i=0;i<19;i++){
  const x=-10.96+i*.986
  box(x,H+3.126,3.78,.976,.085,2.37,0xbb8055,31)
  box(x+.483,H+3.06,3.78,.038,.09,2.402,wood)
  cyl(x,H+3.04,3.78,.087,.054,white,16,8)
 }
 // レストラン側の格子。曲面に沿う間仕切りとレジ背面の縦格子。
 const booths=dining.slice(13).concat([dining[0]])
 wall(booths,H,3.197,0xb07e53,1)
 link(booths,(a,b,j)=>{
  const th=Math.atan2(b[1]-a[1],b[0]-a[0]),L=dist(a,b)
  for(const dir of [-1,1])for(let s=-3.2;s<L+3.1;s+=.308){
   const l=Math.max(0,dir===1?-s:s-L),r=Math.min(3.19,dir===1?L-s:s)
   if(l>=r)continue
   const pt=y=>{
    const [x,z]=local(...a,th,s+dir*y,.072+dir*.019)
    return [x,H+y,z]
   }
   rod(pt(l),pt(r),.024,0xe8bd83,1,5)
  }
  cyl(...[a[0],H+1.577,a[1]],.093,3.17,brass,6,8)
  if(j>1){
   beam(local(...a,th,0,.369),local(...a,th,L,.369),H+.309,.33,.556,red,3)
   beam(local(...a,th,0,.161),local(...a,th,L,.161),H+.673,.427,.121,red,20)
   fence(a,b,.854)
  }
 })
 const textile=[[-13.79,3.967],[-12.122,5.191],[-10.84,3.025],[-13.32,1.746]]
 slab(textile,H+.413,0x8a2521,3)
 band(textile.concat([textile[0]]),H,.412,0xb84b3c,3)
 link(textile.concat([textile[0]]),(a,b)=>fence(a,b))
 // 訪問19・茶席12。正面の長い深紅の敷物、左右の寄せ布と房、両翼の二段の袋。
 const textilePalette=[0x710f22,0x2a1726,0x0e4c57,0xc5652b,0x762040,0x87202a]
 function hanging35(a,b,sill,w,h,cloth,k,count,fringe=.137){
  const P=(u,y,q=0)=>{
   const [x,z]=local(...a,b,(u-.5)*w,q+.012*Math.sin(u*31.416))
   return [x,y,z]
  }
  for(let j=0;j<14;j++){
   const u=j/14,t=(j+1)/14
   const drop=u=>-.031*Math.sin(u*pi)
   quad(P(u,sill+drop(u)),P(t,sill+drop(t)),P(t,sill+h+drop(t)),P(u,sill+h+drop(u)),cloth,k,1/14,1,u,0)
  }
  for(let j=0;j<count;j++){
   const u=(j+.5)/count,d=fringe*(.79+.182*Math.sin(j*2.41)+.122*Math.cos(j*5.1))
   const tint=k===28?0xe6c9a1:textilePalette[(j*5+2)%6]
   const y=sill-.029*Math.sin(pi*u)
   rod(P(u,y),P(u+.009*Math.sin(j),y-d,.022),Math.min(.016,w*.245/count),tint,1,4,Math.min(.028,w*.471/count))
  }
 }
 const niche35=(u,v)=>local(-12.72,4.95,.656,u,-v)
 hanging35(niche35(0,.167),.656,H+1.11,.988,1.68,0x81192a,28,49)
 for(const side of [-1,1]){
  hanging35(niche35(side*1.061,.16),.656,H+1.797,.864,.916,0x7a192c,29,27,.16)
  hanging35(niche35(side*.867,.17),.656,H+1.228,.326,.211,0x7a192c,28,15,.09)
  const [x,z]=niche35(side*.792,.32)
  cyl(x,H+.746,z,.049,.497,0xd3a25d,1,11,.081)
  oval(x,H+.874,z,.149,.19,.149,0xd59d4b,2,14,7)
  cyl(x,H+1.014,z,.084,.146,0xe2b870,2,14,.058)
  cyl(x,H+1.096,z,.066,.026,brass,2,14)
  const [u,v]=niche35(side*.555,.49)
  box(u,H+.609,v,.353,.326,.257,0x622431,3,.656)
  for(let k=0;k<3;k++){
   const [a,b]=niche35(.941*side,.699+.404*k)
   box(a,H+.504,b,.463,.166,.412,[0x932834,0x481d22,0x6f232d][k],3,.656)
   const [t,l]=niche35(1.113*side,.722+.402*k)
   box(t,H+.752,l,.209,.361,.387,side>0?0x4a1626:0x621b27,3,.656)
   for(let j=0;j<9;j++){
    const p=niche35(.706*side,.54+.404*k+j*.043)
    cyl(p[0],H+.494,p[1],.008,.117,0xf2e6cd,1,4)
   }
  }
 }
 {
  const a=booths[1],b=booths[2],t=Math.atan2(b[1]-a[1],b[0]-a[0])
  for(const h of [1.581,2.439])hanging35(local(...a,t,dist(a,b)*.5,.171),t,H+h,1.34,.324,0x72182b,28,40,.323)
 }
 // 脇の房を持つ低い敷物、背後の木格子の透かしと卓。
 for(const [u,v,w,d,y] of [[0,.96,1.938,1.563,.423],[0,1.308,1.604,1.436,.437]]){
  const point=(a,b)=>{const [x,z]=niche35(u+w*a,v+d*b);return [x,H+y,z]}
  quad(point(-.5,-.5),point(.5,-.5),point(.5,.5),point(-.5,.5),0xb31830,28)
  for(let k=0;k<53;k++){
   const x=k/52-.5
   rod(point(x,.5),point(x,.555+.004*Math.sin(k)),.006,0xf5dabb,1,4)
  }
 }
 for(const side of [-1,1]){
  const [x,z]=niche35(.192*side,.987)
  box(x,H+.562,z,.041,.239,.322,oak,1,.656)
 }
 const [lowX,lowZ]=niche35(0,.987)
 box(lowX,H+.696,lowZ,.513,.038,.342,0xe6b46c,1,.656)
 wall([[-7.112,2.412],[-7.112,-2.69],[-4.119,-5.71],[-3.43,-8.55]],H,3.23,0xc48755,1)
 for(let i=0;i<62;i++)box(-7.215,H+1.587,2.368-i*.081,.079,3.117,.041,0xb98451,1)
 box(-8.347,H+.509,-.12,.721,1.018,4.193,0xf2d199,21)
 box(-8.347,H+1.053,-.12,.78,.069,4.262,ivory,64)
 // レジ02。持ち出した天板、浮き出た織り紋、上の角粒。奥の木目は配膳棚で折り返す。
 for(const y of [.228,.787,.967])box(-8.725,H+y,-.12,.063,.035,4.19,0xffdf9e,1)
 for(let k=0;k<53;k++)box(-8.722,H+.903,-2.161+k*.078,.031,.072,.056,0xd7b168,2)
 for(let j=0;j<9;j++){
  const z=-1.927+j*.45
  for(const side of [-1,1])for(const dir of [-1,1]){
   const p=(u,v)=>[-8.724,H+.505+dir*(u-v)*.033,z+side*(u+v)*.033]
   rod(p(-.16,.31),p(2.46,.31),.021,0xd2ac61,2,4)
   rod(p(2.46,.31),p(2.46,1.67),.021,0xd2ac61,2,4)
   rod(p(2.46,1.67),p(1.27,1.67),.021,0xd2ac61,2,4)
  }
  const q=z+.221
  quad([-8.726,H+.446,q],[-8.726,H+.505,q+.059],[-8.726,H+.564,q],[-8.726,H+.505,q-.059],0xe2bc66,2)
 }
 fence([-8.34,-2.196],[-8.34,2.012],.584)
 fence([-8.34,-2.196],[-7.102,-2.685],.197)
 fence([-8.34,2.012],[-7.102,2.416],.197)
 box(-7.438,H+.497,-.12,.536,.986,4.26,wood,1)
 box(-7.438,H+1.016,-.12,.57,.061,4.261,ivory,64)
 box(-7.84,H+.496,1.754,.29,.985,.491,wood,1)
 box(-7.84,H+1.016,1.754,.29,.061,.491,ivory,64)
 for(let i=0;i<9;i++){
  const z=-2.179+i*.473
  box(-7.71,H+.511,z,.024,.922,.464,0xac6e45,1)
  box(-7.736,H+.771,z+.196,.026,.138,.013,brass,2)
 }
 const black=0x16151b
 for(const z of [-.789,-.591,.37,.566]){
  cyl(-7.514,H+1.177,z,.079,.26,black,65,13,.072)
  cyl(-7.514,H+1.322,z,.076,.032,black,65,13,.05)
  const pts=[[-7.483,H+1.28,z],[-7.369,H+1.28,z],[-7.356,H+1.157,z],[-7.47,H+1.129,z]]
  link(pts,(a,b)=>rod(a,b,.012,black,65,5))
  rod([-7.569,H+1.28,z],[-7.615,H+1.299,z],.031,black,65,6,.022)
 }
 for(const [z,n] of [[-1.873,9],[-1.694,9],[-1.53,8],[-1.362,5],[-.995,7],[.177,8]]){
  for(let k=0;k<n;k++)cyl(-7.409,H+1.101+k*.021,z,.036,.106,k%2?0xbc8758:0xd5ab7b,1,8,.06)
 }
 for(const h of [1.663,2.214]){
  box(-7.338,H+h,-.061,.332,.04,4.19,0x72a327,1)
  box(-7.694,H+h,1.891,.391,.04,.283,0x72a327,1)
  for(let j=0;j<5;j++)rod([-7.228,H+h-.162,-1.593+j*.776],[-7.453,H+h-.021,-1.593+j*.776],.011,0xdbcead,2,4)
  for(const z of h<2?[-1.936,-1.056,.489]:[.11,1.079]){
   for(let i=0;i<4;i++)cyl(-7.371,H+h+.032+i*.017,z,.095,.022,ivory,1,11,.116)
  }
  if(h<2){
   crock35(-7.383,-.591,H+h+.022,.207,0x9a232e)
   crock35(-7.368,-1.504,H+h+.022,.113,0x723b2b)
   for(let k=0;k<6;k++){
    const [x,z]=local(-7.368,-1.504,k*2.4,.075,0)
    const y=H+h+.319+k*.018
    rod([-7.368,H+h+.174,-1.504],[x,y,z],.004,green,1,4)
    oval(x,y,z,.032,.037,.034,k%2?white:0xe6b7ad,0,6,3)
   }
  }
 }
 box(-7.491,H+1.244,1.209,.39,.396,.611,black,65)
 box(-7.503,H+1.398,1.209,.494,.17,.624,0x302d2d,65)
 box(-7.625,H+1.079,1.209,.296,.061,.611,black,65)
 for(const z of [1.054,1.346]){
  box(-7.705,H+1.332,z,.082,.176,.135,0x999c9e,2)
  cyl(-7.714,H+1.223,z,.017,.053,black,2,7)
  cyl(-7.669,H+1.16,z,.041,.096,ivory,1,9,.052)
 }
 box(-7.576,H+1.097,-.245,.268,.085,.344,white,1)
 for(const z of [-1.82,-1.665]){
  box(-8.347,H+1.148,z,.197,.124,.142,0x202634,1)
  for(let j=0;j<9;j++)rod([-8.344,H+1.172,z],[-8.35+.061*Math.cos(j*2.4),H+1.327+.033*Math.sin(j*3.19),z+.051*Math.sin(j*2.4)],.01,0xcacfca,2,5)
 }
 cyl(-8.456,H+1.129,-1.28,.12,.082,0xa96f35,3,14,.172)
 oval(-8.456,H+1.168,-1.28,.132,.034,.128,white,0,10,4)
 for(const z of [-1.64,.01,1.66]){
  cyl(-8.266,H+2.851,z,.008,.616,coal,2)
  oval(-8.266,H+2.527,z,.086,.093,.086,white,16)
 }
 box(-8.42,H+1.295,.87,.043,.411,.552,0x21202b)
 placard(-8.447,H+1.296,.87,.535,.389,pi/2,4)
 box(-8.331,H+1.109,1.44,.334,.046,.473,black,65)
 box(-8.265,H+1.193,1.44,.044,.187,.23,black,65)
 quad([-8.365,H+1.205,1.214],[-8.365,H+1.205,1.666],[-8.211,H+1.397,1.666],[-8.211,H+1.397,1.214],black,17)
 box(-8.514,H+1.141,1.426,.191,.096,.286,black,65)
 box(-8.514,H+1.19,1.426,.159,.007,.25,0x132036,17)
 const public3=batch('民族衣装とレストラン')
 // 金色枠のテラス。パラペット内側と国旗側の小上がり。
 const patio=[window3[0],[-12.802,-6.202],[-12.961,-12.535],[-12.36,-14.56],[-10.77,-16.304],[-8.841,-17.067],[-6.898,-17.046],[-5.18,-16.451],[-3.641,-15.224],[-1.433,-12.945],[-3.32,-9.313],window3[3],window3[2],window3[1]]
 slab(patio,H,0xf3f1ee,5)
 const parapet=patio.slice(0,11)
 wall(parapet,H,1.142,0xe7b685,1,.136)
 strip(parapet,H+1.139,.155,wood,2)
 band(parapet.map(([x,z])=>[x+.07*Math.sign(-7-x),z+.092]),H+.341,.177,red,3)
 wall(patio.slice(10,12),H,1.12,oak,1)
 const terraceX=-7.814,terraceZ=-14.248
 box(terraceX,H+.157,terraceZ,3.207,.314,2.702,wood,1)
 box(terraceX,H+.326,terraceZ,3.139,.031,2.635,0x922331,3)
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  const x=terraceX+i*.422,z=terraceZ+j*.377
  quad([x-.211,H+.344,z-.188],[x+.211,H+.344,z-.188],[x+.211,H+.344,z+.188],[x-.211,H+.344,z+.188],0x96212e,3,.235,.219)
 }
 for(const i of [-1,1]){
  box(terraceX+1.542*i,H+.637,terraceZ,.117,.623,2.691,brass,8)
  for(const j of [-1,1])box(terraceX+1.19*i,H+.423,terraceZ+j*.589,.481,.155,.896,0xb9b352,63)
 }
 box(terraceX,H+.631,terraceZ-1.281,3.108,.618,.093,brass,8)
 box(terraceX,H+.605,terraceZ,.78,.059,1.137,oak,1)
 for(const i of [-1,1])for(const j of [-1,1])cyl(terraceX+i*.31,H+.45,terraceZ+.43*j,.036,.261,wood)
 fence([terraceX-.32,terraceZ],[terraceX+.32,terraceZ],1.841)
 // 食堂13・茶席16・夕食33〜34。屋上の角に黄のパラソル。台の位置は卓と小上がりから推定。
 for(const [x,z] of [[-5.997,-13.276],[-4.574,-10.957]]){
  box(x,H+.041,z,.468,.082,.477,0x413f3c,2)
  cyl(x,H+1.257,z,.019,2.509,0xbfac8e,2,10)
  cyl(x,H+2.497,z,.036,.078,coal,2,9)
  solid(x,z,.263)
  const canopy=(t,r,h)=>{
   const [a,b]=local(x,z,t,r,0)
   return [a,H+h,b]
  }
  const n=8
  for(let j=0;j<n;j++){
   const t=tau*j/n,u=t+tau/n,m=(t+u)/2
   const ochre=j%2?0xffb41f:0xf29b08
   for(const a of [t,m]){
    const b=a+pi/n
    function open(t,r){
     const seam=Math.cos(t*n)
     return canopy(t,r*(1.044+.054*seam),2.49-.441*Math.pow(r,.784)+.019*seam*r)
    }
    for(const [r,R] of [[.011,.34],[.34,.736],[.736,1]])quad(open(a,r),open(b,r),open(b,R),open(a,R),ochre,61,.5,R-r,a===t?0:.5,r)
    const close=(t,r)=>{
     const fold=Math.cos(t*n)
     return canopy(t,(.018+.196*Math.sqrt(r))*(1.+.278*fold),2.48-r*(1.087+.061*fold+.057*Math.sin(t*3.)))
    }
    for(const [r,R] of [[0,.24],[.24,.64],[.64,1]])quad(close(a,r),close(b,r),close(b,R),close(a,R),ochre,62,.5,R-r,a===t?0:.5,r)
   }
   rod([x,H+2.465,z],canopy(t,1.077,2.047),.009,0x4d4035,61,4)
   rod([x,H+1.941,z],canopy(t,.588,2.217),.008,0x52483a,61,4)
  }
 }
 // 日記26。黒い鉢、細い複数の幹、手前のベルト。樹種は未確定。
 const px=-2.96,pz=-13.33
 shadow35.shape(px,H,pz,.23,.23,0,.262,188)
 cyl(px,H+.18,pz,.132,.36,0x3d3a35,1,12,.178)
 cyl(px,H+.37,pz,.171,.028,0x372817,13)
 cyl(px,H+.354,pz,.188,.021,0x242425,1,18)
 cyl(px,H+.014,pz,.158,.028,0x272423,1,18)
 solid(px,pz,.433)
 for(let j=0;j<4;j++){
  const t=j*2.41,h=1.393+.138*j
  const [u,v]=local(px,pz,t,.196,0)
  rod([px,H+.37,pz],[u,H+h,v],.017,0x736434,1,5,.01)
  for(let m=0;m<31;m++){
   const a=m*2.4,r=.22+.161*rnd(),end=.318*rnd()-.165
   blade(u,H+h,v,a,r,.025+.006*(m%2),.083+.024*Math.cos(m),end,[0x8aaf34,0x479037,0x395e29][m%3])
  }
 }
 for(const [x,z] of [[-3.741,-13.28],[-2.514,-12.783]]){
  cyl(x,H+.033,z,.153,.055,coal,2)
  cyl(x,H+.49,z,.026,.962,coal,1,9)
 }
 beam([-3.741,-13.28],[-2.514,-12.783],H+.93,.056,.017,coal)
 fence([-3.741,-13.28],[-2.514,-12.783])
 // 座敷の小段、格子、枕と床の排水線。
 slab([[-8.55,-12.892],[-7.88,-12.22],[-7.21,-12.892]],H+.171,oak,1)
 for(const dir of [-1,1]){
  for(const j of [-1,1]){
   const x=terraceX+dir*1.16,z=terraceZ+j*.61
   rod([x,H+.609,z-.204],[x,H+.609,z+.204],.113,0xb4b560,63,16)
   rod([x,H+.609,z-.069],[x,H+.609,z+.069],.114,0x967b26,3,16)
  }
  for(let i=0;i<22;i++)for(const v of [-1,1]){
   const x=terraceX+dir*1.451,z=terraceZ-1.23+.112*i
   rod([x,H+.446,z],[x,H+.85,z+v*.132],.011,brass,2,4)
  }
 }
 for(let j=0;j<4;j++)beam([-12.748,-10.83+j*.046],[-7.874,-12.23+j*.046],H+.006,.009,.035,0x606162,2)
 // 国旗はポール側を起点に表裏で同じ布を使う。
 const post=[-7.877,-16.923]
 cyl(post[0],H+2.093,post[1],.033,4.189,brass,2)
 solid(...post,.061)
 const flag=[]
 for(let j=0;j<=19;j++){
  const f=j/19
  flag.push([post[0]-2.238*f,post[1]+.199*Math.sin(5*f)+.021])
 }
 link(flag,(p,q,i)=>{
  const y=H+3.01-.152*i/19
  plane(...p,...q,y,1.34,white,47,1/19,1,i/19)
 })
 const chair=(x,z,t,out)=>{
  shadow35.shape(x,H,z,.456,.399,t,.391,94)
  const pos=(u,v)=>local(x,z,t,u,v)
  for(const i of [-1,1])for(const j of [-1,1]){
   const [ax,az]=pos(.212*i,.19*j),[bx,bz]=pos(.156*i,(out?-.148:.14)*j)
   rod([ax,H,az],[bx,H+.444,bz],out?.013:.024,out?coal:oak,1,6)
   if(j===1)rod([bx,H+.4,bz],[ax,H+.804,az],.018,out?coal:wood,1,5)
  }
  if(out){
   for(let j=-2;j<=2;j++){
    const [u,v]=pos(0,.079*j)
    box(u,H+.452,v,.44,.041,.065,oak,1,t)
   }
  }else box(x,H+.456,z,.439,.081,.434,red,20,t)
  const [p,q]=pos(0,.185)
  if(out)box(p,H+.754,q,.462,.12,.028,oak,1,t)
  else{
   const arc=circle(x,z,.255,t+.321,t+pi-.321,8)
   band(arc,H+.631,.223,red,20)
   strip(arc,H+.874,.029,0xc46345,3)
   strip(arc,H+.636,.021,oak,2)
  }
  solid(x,z,.288)
 }
 function table(x,z,out,angles,meal=false){
  shadow35.shape(x,H,z,.55,.56,0,.515,out?91:131)
  if(out){
   box(x,H+.749,z,.701,.047,.735,oak,1)
   for(let j=-2;j<=2;j++)box(x+j*.12,H+.775,z,.004,.006,.724,wood)
   for(const a of [-1,1])for(const i of [-1,1])rod([x+.26*a,H,z+i*.29],[x-.26*a,H+.746,z+.29*i],.018,coal,1)
  }else{
   cyl(x,H+.396,z,.068,.687,oak,1)
   for(let j=0;j<3;j++){
    const [u,v]=local(x,z,j*tau/3,.329,0)
    rod([x,H+.185,z],[u,H+.024,v],.039,wood,1,5,.024)
   }
   cyl(x,H+.754,z,.424,.063,0xe2b47b,1,24)
   const flowerX=meal?x-.34:x
   cyl(flowerX,H+.869,z,.044,.163,0xe5deb6,17,10,.021)
   cyl(flowerX,H+.996,z,.006,.184,green)
   for(let j=0;j<7;j++)oval(flowerX+.038*Math.sin(j),H+1.079,z+.035*Math.cos(j),.035,.027,.035,white,0,5,3)
   if(meal){
    // 同じ卓に並ぶピシメ、青白の茶器と小鉢。もう一卓は炊き込みご飯とサラダ。
    box(x,H+.795,z,.476,.018,.511,0xe6b976,1)
    cyl(x+.145,H+.819,z-.106,.108,.025,white,1,24,.132)
    if(z< -1.5){
     oval(x+.145,H+.854,z-.106,.099,.032,.105,0xffdfa7)
     for(let j=0;j<21;j++)oval(x+.145+.117*(rnd()-.5),H+.892,z-.106+.135*(rnd()-.5),.023,.018,.019,[0xad6533,0xe48221,0x537632][j%3],1,5,3)
     cyl(x-.12,H+.843,z-.076,.047,.078,white,1,17,.092)
     for(let j=0;j<7;j++)oval(x-.121+.11*(rnd()-.5),H+.886,z-.078+.084*(rnd()-.5),.025,.019,.021,j%2?0xc33119:0x397239,0,6,3)
    }else{
     for(let j=0;j<5;j++){
      const [u,v]=local(x+.145,z-.106,j*2.4,.06,0)
      rod([u-.022,H+.85,v],[u+.024,H+.881,v],.056,0xffc65d,0,3,.017)
     }
     const cx=x-.132,cz=z-.066
     oval(cx,H+.889,cz,.087,.084,.084,0x222156,0,16,8)
     for(let j=0;j<6;j++){
      const a=j*tau/6,[u,v]=local(cx,cz,a,.083,0)
      oval(u,H+.889,v,.013,.029,.015,white,1,6,4)
     }
     cyl(cx,H+.954,cz,.058,.013,white,1,14)
     cyl(cx,H+.965,cz,.056,.019,0x1d2551,1,14,.035)
     cyl(cx,H+.987,cz,.017,.021,brass,2,9)
     rod([cx,H+.874,cz-.072],[cx,H+.927,cz-.143],.036,white,1,9,.015)
     rod([cx,H+.927,cz-.143],[cx,H+.957,cz-.149],.015,white,1,9,.018)
     for(let j=0;j<8;j++){
      const pt=t=>[cx,H+.90-.046*Math.cos(t*pi/8),cz+.061+.068*Math.sin(t*pi/8)]
      rod(pt(j),pt(j+1),.009,white,1,5)
     }
    }
    for(const i of [-1,1]){
     const u=x+.124*i
     cyl(u,H+.836,z+.149,.035,.063,white,1,12,.068)
     cyl(u,H+.851,z+.149,.059,.014,blue,2,12)
     cyl(u,H+.87,z+.149,.054,.004,i>0?0xd29c35:0xfcd689,1,12)
    }
   }
  }
  solid(x,z,.467)
  for(const a of angles)chair(...local(x,z,a,.713,0),a-pi/2,out)
 }
 for(const [x,z] of [[-11.345,-10.293],[-11.303,-12.208],[-4.574,-10.957],[-4.621,-13.116]])table(x,z,true,[0,pi])
 for(const [x,z,t] of [[-13.516,-.991,.11],[-12.577,-2.762,.76],[-11.792,1.842,-1.3]]){
  table(x,z,false,[t],true)
  const p=circle(x,z,.441,t-1.887,t+2.34,21)
  band(p,H+2.129,.212,0xffedcb,16)
  band(p,H+2.163,.141,0xf9ddb5,49)
  for(const off of [0,.182]){
   const crown=circle(x,z,.385,t+.34,t+2.74,13)
   band(crown,H+2.164+off,.112,0xffddcb,49)
   strip(crown,H+2.293+off,.016,brass,2)
  }
  for(const y of [2.123,2.337])strip(p,H+y,.021,brass,2)
  for(const j of [0,6,12])cyl(p[j][0],H+2.752,p[j][1],.008,.838,brass,2,5)
 }
 table(-11.121,-1.09,false,[pi/2,-pi/2])
 table(-9.992,-4.988,false,[pi,0])
 // 非公開側の下屋。017_Turkmenistanの白い機器列と航空写真の間隔。
 // 走行可能なテラスとは軒を隔てており、旧モデルの床面は +10.865 m。
 for(const [x,z,a] of [[11.23,4.76,1],[11.23,3.413,1],[10.096,4.76,1],[10.096,3.413,1],[10.096,2.169,1],[8.661,6.08,0],[7.441,6.08,0],[6.215,6.08,0],[5.02,6.08,0]]){
  const th=a*pi/2
  box(x,10.926,z,1.078,.122,.731,0x756e65,1,th)
  box(x,11.304,z,1.05,.641,.661,0xe0e1dc,1,th)
  for(let j=0;j<6;j++){
   const [p,q]=local(x,z,th,0,.337)
   box(p,11.105+j*.077,q,.889,.023,.021,0x777771,1,th)
  }
 }
 batch('客席・屋上テラス')
 scene.add(root)
 root.updateMatrixWorld()


 const loop1=[[-13.08,-9.47],[-12.93,-11.33],[-12.42,-13.87],[-10.28,-15.91],[-7.45,-16.219],[-5.95,-14.75],[-3.92,-14.46],[6.796,-4.39],[5.239,-2.837],[4.167,-1.84],[4.167,3.39],[1.33,3.456],[-4.784,2.45],[-8.43,.431],[-9.23,-1.2],[-12.69,-.647],[-14.68,-1.21],[-14.276,-2.727],[-13.142,-7.336]]
 const open=(x,z)=>inside(x,z,loop1)&&!blocked(x,z,0)
 const runway=runs.map(([p,q,y,h,n])=>{
  const d=dist(p,q)
  return {a:p[0],b:p[1],cos:(q[0]-p[0])/d,sin:(q[1]-p[1])/d,d,y,h,n}
 })
 function level(x,z,prev){
  // バーレーン3階とこの館の2階の床は16 cm差。上階の判定はP35の輪郭内に限定。
  if(prev>.5&&!inside(x,z,lower))return
  // 一度に進める高低差は一段だけ。踊り場との継ぎ目には0.21 mの歩幅未満の余裕を持たせる。
  for(const {a,b,cos,sin,d,y,h,n} of runway){
   if(prev<y-.24||prev>h+.24)continue
   const t=(x-a)*cos+(z-b)*sin
   if(t<-.082||t>d+.082||Math.abs((z-b)*cos-(x-a)*sin)>.657)continue
   const step=clamp((Math.floor((t+.00001)*n/d)+1)/n)
   const result=span(y,h,step)
   if(Math.abs(result-prev)<.236)return result
  }
  if(Math.abs(prev-lowMid)<.24&&inside(x,z,roll)&&x<13.36&&z<6.947)return lowMid
  if(Math.abs(prev-(G+H)*.5)<.24&&x>=-4.13&&x<=-1.508&&Math.abs(z-6.25)<.657)return (G+H)*.5
  if(Math.abs(prev-G)<.24){
   if(inside(x,z,midLanding)&&z<=6.946)return G
   if(!inside(x,z,gallery)||blocked(x,z,1))return false
   return G
  }
  if(Math.abs(prev-H)<.24){
   if(!(inside(x,z,dining)||inside(x,z,patio))||blocked(x,z,2)||z>6.93||x< -11.327&&z>5.47)return false
   if(x> -9.654&&z>4.958)return false
   if(x> -13.832&&z>2.1&&inside(x,z,textile))return false
   return H
  }
  if(prev>.5)return false
  for(const [a,b] of rails)if(segment(x,z,...a,...b)<.031)return false
  if((x+21.049)**2+(z+7.78)**2<.114)return false
  const depth=(x+13.687)*.971+(z+5.122)*.239,side=(z+5.122)*.971-(x+13.687)*.239
  if(depth> -1.19&&depth<.71&&Math.abs(side)<.933)return F+.117*Math.min(0,depth/1.088)
  if(inside(x,z,lower))return open(x,z)?F:false
  if(z> -9.6&&z<-.84&&Math.abs(depth)<.37)return false
 }
 return {level,update(pos,seconds){
  clock35.value=seconds
  public1.visible=pos.y<9.1
  public2.visible=pos.y>3.65&&pos.y<14.4
  public3.visible=pos.y>8.9
 },release(){
  root.removeFromParent()
  root.traverse(m=>m.geometry?.dispose())
  mat.dispose();glass.dispose();texts.dispose();baseShadows.value.dispose()
 }}
}
