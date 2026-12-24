import * as T from './lib/three.module.min.js'

// 館の座標。d は水盤と砂壁を結ぶ長手（正が正面の池側）、u は短手（正が北東の入口側）、h は館内の床からの高さ。
export const HX=253.43788,HZ=62.68449,HC=.9324023,HS=.3614221,FL=.06
export const toWorld=(d,u)=>[HX+HC*d+HS*u,HZ+HS*d-HC*u]
export const toHall=(x,z)=>{const a=x-HX,b=z-HZ;return [HC*a+HS*b,HS*a-HC*b]}

const vert=`
attribute vec4 ink;
varying vec3 P,Q,M,A;
varying vec2 U;
flat out int F;
void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 P=w.xyz;
 vec3 a=P-vec3(253.43788,.06,62.68449);
 Q=vec3(.9324023*a.x+.3614221*a.z,.3614221*a.x-.9324023*a.z,a.y);
 M=vec3(.9324023*normal.x+.3614221*normal.z,.3614221*normal.x-.9324023*normal.z,normal.y);
 A=ink.rgb;U=uv;F=int(ink.a*255.+.5);
 gl_Position=projectionMatrix*viewMatrix*w;
}`

const common=`
varying vec3 P,Q,M,A;
varying vec2 U;
uniform float night,after,captureFloor;
uniform sampler2D grain;
float sat(float x){return clamp(x,0.,1.);}
vec3 localEye(){
 vec3 a=cameraPosition-vec3(253.43788,.06,62.68449);
 return vec3(.9324023*a.x+.3614221*a.z,.3614221*a.x-.9324023*a.z,a.y);
}`

const frag=common+`
flat in int F;
uniform sampler2D cloth,prints,views;
float line(float x,float w){
 float a=abs(fract(x+.5)-.5),p=fwidth(x);
 return (1.-smoothstep(w,w+max(p,1e-5),a))*min(1.,w*2./max(p,1e-5)+.12);
}
float speck(vec2 p){return texture2D(grain,p).r-.5;}
vec3 room(vec3 q,vec3 n){
 float up=max(0.,n.z);
 if(q.x>2.2&&q.z<7.6){
  // 展示室。幕に当たる青い灯が床と造形へ返る。
  vec3 l=vec3(.355,.38,.50)+vec3(.05,.05,.07)*up;
  l*=1.-.30*smoothstep(3.6,7.3,q.z);
  l*=1.-.34*smoothstep(3.2,5.3,abs(q.y))*smoothstep(10.,6.5,q.x)*smoothstep(2.,.5,q.z);
  float front=exp(-abs(q.x-5.)*.8)*exp(-max(0.,abs(q.y)-3.)*1.5)*exp(-q.z*.8);
  l+=vec3(.20,.18,.13)*front;
  // 両側の幕を洗う灯が床へ落ちる淡い溜まり。
  vec2 g=vec2(fract((q.x-3.2)/1.62)-.5,abs(q.y)-4.55)*vec2(1.62,1.);
  l+=vec3(.13,.17,.21)*up*exp(-dot(g,g)*2.2)*smoothstep(7.,11.,q.x);
  // 両側の通路の開口から白い光がこぼれる。
  float spill=exp(-(q.x-2.2)*.42)*exp(-abs(abs(q.y)-4.5)*1.1)*exp(-q.z*.55);
  return l+vec3(.44,.39,.28)*spill;
 }
 if(q.z>4.3)return vec3(.93,.86,.76);
 if(abs(q.y)>3.33){
  float foot=exp(-max(0.,q.z-.06)*2.6)*exp(-max(0.,5.64-abs(q.y))*.72);
  float fade=smoothstep(2.6,-1.4,q.x);
  vec3 l=vec3(.90,.84,.735)*(.68+.10*up);
  l+=vec3(.46,.41,.29)*foot*smoothstep(-.4,-1.8,q.x);
  return l*mix(.72,1.,fade);
 }
 if(q.x>-1.8){
  vec3 l=vec3(.80,.835,.86)+vec3(.13,.125,.12)*up*exp(-q.y*q.y*.22);
  float pool=exp(-dot(vec2(q.x+.4,q.z-1.75),vec2(q.x+.4,q.z-1.75))*.62)*smoothstep(1.7,2.9,abs(q.y));
  return l*(1.-.16*smoothstep(1.7,3.3,abs(q.y)))+vec3(.17,.165,.15)*pool;
 }
 return vec3(.955,.95,.93)+vec3(.035)*up-vec3(.10)*smoothstep(1.1,.05,q.z)*(1.-up);
}
vec3 spectra(float d,float h){
 // 細管の奥の映像光。上段は青、下段は中央ほど明るい水色で、三画面の隙間が細く残る。
 float mid=exp(-d*d*.23);
 if(h>1.63){
  float t=sat((h-1.7)/1.);
  return mix(vec3(.40,.67,.94),vec3(.165,.36,.78),smoothstep(0.,.8,t))+vec3(.02,.14,.12)*exp(-abs(t-1.)*18.);
 }
 vec3 c=mix(vec3(.42,.58,.87),vec3(.52,.90,.95),mid);
 c*=.86+.20*smoothstep(.85,1.55,h);
 c*=1.-.19*mid*(1.-smoothstep(.012,.05,abs(h-1.30)));
 return c;
}
void main(){
 if(P.y<captureFloor)discard;
 int f=F;
 vec3 E=localEye(),V=normalize(E-Q),n=normalize(M);
 if(dot(n,V)<0.)n=-n;
 float nv=sat(dot(n,V)),dark=max(night,smoothstep(.08,.96,after)),dist=distance(E,Q);
 vec3 c=A,L=room(Q,n),ray=reflect(-V,n);
 float g=speck(Q.xy*.91+Q.z*vec2(.37,.71)),fine=speck(U*7.3+Q.zx*.13);
 if(f==0){c*=L*(.80+.20*nv);c*=1.+.05*g;}
 else if(f==1||f==2||f==3){
  // 床。展示室は0.9mの灰色大判、売店は石灰岩色、導入通路は砂色。
  vec2 p=f==1?vec2(Q.x-3.85,Q.y-.45)/.9:vec2(Q.x+1.79,Q.y-(f==2?.0:3.34))/(f==2?vec2(.9):vec2(.9,1.15));
  float j=max(line(p.x,.0022),line(p.y,.0022));
  vec2 cell=floor(p+.5);
  float tone=fract(sin(dot(cell,vec2(12.98,78.23)))*4375.85)-.5;
  c*=1.+.045*tone+.13*speck(Q.xy*.43)+.06*speck(Q.xy*3.1);
  vec3 l=L;
  c*=l*(1.-.36*j);
  // 床へ直接置いた説明文と触れない印。
  if(f==1&&U.x>0.){vec4 t=texture2D(prints,U);c=mix(c,vec3(.20,.21,.215),t.a*.86);}
  float fres=pow(1.-nv,4.);
  if(f==1){
   // 幕の裾の青が床へ映る。
   float edge=exp(-max(0.,min(5.5-abs(Q.y),22.9-Q.x))*.85)*step(2.2,Q.x);
   c+=vec3(.035,.055,.15)*edge+vec3(.10,.13,.20)*fres*step(2.2,Q.x);
   if(Q.x<2.2)c+=vec3(.07)*fres;
  }else c+=vec3(.10,.095,.08)*fres;
 }
 else if(f==4){
  // 刺繍の幕。U は幕に沿う長さと高さ（m）。
  float row=step(25.76,U.x);
  vec2 t=vec2((U.x-row*25.76)/25.76,(row+clamp(1.-U.y/7.2,.0012,.9988))*.5);
  vec3 ink=texture2D(cloth,t).rgb;
  // 天井のレールから斜めに当たる灯。襞の片側だけが明るく、谷は沈む。
  vec3 inward=Q.x>21.9?vec3(-1.,.25*sin(Q.y*1.9),0.):vec3(.34*sin(Q.x*1.27),-sign(Q.y),0.);
  float lam=sat(dot(n,normalize(inward+vec3(0.,0.,.42))));
  float ridge=pow(lam,2.6),pool=exp(-pow((U.y-2.05)/1.7,2.));
  float beat=.58+.42*sin(U.x*3.88+.9*sin(U.x*.43));
  float lit=.30+.34*ridge+pool*(.18+.52*beat*ridge);
  lit*=1.-.42*smoothstep(4.3,7.2,U.y);
  c=ink*min(lit,1.02);
  c+=vec3(.15,.175,.225)*pool*beat*ridge;
  c*=.93+.14*speck(U*vec2(3.7,2.9));
 }
 else if(f==5||f==6){
  float free=step(6.9,Q.x)*step(Q.x,7.6),back=free*step(7.24,Q.x);
  // 管一本ごとの丸み。遠くで縞が潰れる距離では平均の明るさへ寄せる。
  float tube=fract(U.x),e=abs(tube-.5)*2.,wide=smoothstep(.30,.95,fwidth(U.x)),run=floor(U.x)*.034;
  float rim=mix(sqrt(max(0.,1.-e*e*.985)),.80,wide),gap=smoothstep(.80,1.,e)*(1.-wide);
  if(f==5){
   // 管に詰めた本物の砂。稜線から下の深さで地層の色が変わる。
   float t=U.y+.045*sin(run*1.63)+.028*sin(run*4.3+1.1)+.012*sin(run*9.1);
   float b=t/.118,k=floor(b),e=smoothstep(.80,1.,fract(b));
   float a=fract(sin(k*37.7)*91.3),z=fract(sin((k+1.)*37.7)*91.3);
   vec3 sand=mix(vec3(.52,.445,.34),vec3(.70,.61,.465),mix(a,z,e));
   sand*=1.+.16*speck(vec2(run*5.+tube*.1,Q.z*5.))+.10*fine;
   if(free>.5)sand=mix(sand,vec3(dot(sand,vec3(.3,.6,.1))),back>.5?.12:.58);
   vec3 l=L*1.36;
   if(free<.5&&abs(Q.y)<3.31&&Q.x<-1.8){sand=mix(sand,vec3(dot(sand,vec3(.3,.6,.1))),.40);l*=.86;}
   if(free>.5){
    float low=exp(-max(0.,Q.z-.53)*2.4);
    l=mix(vec3(.86,.90,.98),vec3(1.30,1.14,.92),low);
    if(back>.5)l=vec3(1.10,1.03,.90)*(.76+.24*smoothstep(.5,2.5,Q.z));
   }
   c=sand*l*(.42+.62*rim)*(1.-.62*gap);
  }else{
   vec3 sheen=vec3(.88,.845,.83);
   if(free>.5)sheen=back>.5?vec3(.52,.50,.57):spectra(Q.y,Q.z);
   else sheen*=mix(vec3(.72,.68,.66),vec3(1.05,1.03,1.01),sat(.55+.36*sin(Q.z*5.71+.6*sin(Q.x*.7))+.09*sin(run*37.)*sin(Q.z*2.3+run*3.1)));
   float glint=exp(-pow((tube-.31)*11.,2.))+.5*exp(-pow((tube-.79)*15.,2.));
   c=sheen*(.62+.40*rim)*(1.-.22*gap)+vec3(.13)*glint*(free>.5?.7:1.)*(1.-wide);
  }
 }
 else if(f==7){
  // 布張りの発光壁。下端と上端から回り込む光、海の生き物の細線。
  float y=Q.z;
  vec3 paper=vec3(.86,.78,.605);
  float glow=.68+.62*exp(-max(0.,y-.06)*2.5)+.22*exp(-max(0.,2.84-y)*3.6);
  c=paper*glow*(1.+.035*speck(Q.xz*vec2(6.,2.3))+.02*sin(Q.z*420.)*exp(-dist*.9));
  vec2 m=vec2(fract(Q.x/3.),sat((2.84-y)/2.84));
  float motif=texture2D(prints,(vec2(1312.,1530.)+m*vec2(728.,470.))/vec2(2048.,3072.)).a;
  c=mix(c,vec3(.66,.57,.42),motif*.42);
  if(U.x>0.){float w=texture2D(prints,U).a;c=mix(c,vec3(.355,.255,.235),w);}
  c*=mix(.86,1.,smoothstep(2.4,-3.,Q.x));
 }
 else if(f==8){
  vec4 t=texture2D(prints,U);
  c=mix(A,t.rgb/max(t.a,.004),t.a);
  // 地図の台は手前の縁が灯で明るい。
  float table=step(5.,Q.x)*step(Q.x,7.2)*step(Q.z,.7);
  vec3 l=mix(L,vec3(.80,.785,.805)*(.92+.20*g+.12*speck(U*vec2(61.,17.))+.10*exp(-(Q.x-5.19)*2.)),table);
  // 案内図は面そのものが明るい板。
  if(Q.x>11.3&&Q.x<12.4&&Q.z>.8)l=vec3(.90,.905,.91);
  c*=l;
 }
 else if(f==9){c=A*(1.02+.04*nv);}
 else if(f==10){
  // 映像席の外側。青い灯を受けるアルミの細かな梨地。
  float h=sat(Q.z/3.2);
  c=mix(vec3(.225,.275,.535),vec3(.262,.278,.42),smoothstep(0.,.95,h));
  float bright=exp(-pow((Q.z-.75)/.9,2.));
  c+=vec3(.02,.035,.07)*bright;
  if(abs(Q.y)>2.45&&Q.x<17.8)c=mix(c,vec3(.44,.415,.37)*(.75+.2*bright),.75*smoothstep(14.4,9.4,Q.x));
  float hair=speck(vec2(Q.x*2.+Q.y*2.,Q.z*.35))*.55+speck(Q.xz*9.)*.45;
  c*=1.+.17*hair;
  c+=vec3(.10,.11,.20)*pow(1.-nv,3.);
  float seam=max(line((Q.z-.87)/6.,.0004)*step(Q.x,11.35),line((Q.x-9.64)/2.05,.0011)*step(abs(Q.x-13.),7.));
  c*=1.-.26*seam;
 }
 else if(f==11){
  // 席の内側。画面の色が奥から手前へ薄まる。
  float glow=exp(-(17.39-Q.x)*.30);
  c=A*(vec3(.54,.50,.51)+vec3(.05,.16,.34)*glow*(Q.x>17.3?.25:1.));
  float j=line((Q.x-9.64)/1.29,.0016)*step(2.2,abs(Q.y));
  if(Q.x>17.3)j=max(line(Q.y/1.17,.0017),0.);
  c*=(1.-.38*j)*(1.+.10*g+.07*fine);
 }
 else if(f==12){
  c=texture2D(views,U).rgb*1.04;
  c*=.965+.035*nv;
 }
 else if(f==13){
  c=texture2D(views,U).rgb;
  c=mix(c,mix(c*vec3(1.05,1.02,.86),vec3(.90,.875,.70),.40)+vec3(.05,.045,.0),smoothstep(.5,1.,A.r))*A.g;
 }
 else if(f==14){
  // 展示窓の床。銀灰の地図面へ、上の灯と背景の色が薄く返る。
  vec4 t=texture2D(prints,U);
  vec3 plate=A*(.74+.10*speck(Q.xy*4.)+.24*speck(Q.xy*.8));
  c=mix(plate,t.rgb/max(t.a,.004),t.a);
  c+=vec3(.075,.105,.12)*pow(1.-nv,2.);
 }
 else if(f==15){
  float rimlight=pow(1.-nv,1.7);
  float spot=pow(sat(dot(ray,normalize(vec3(.2,.3,.93)))),46.);
  c=A*(.40+.62*rimlight+.42*sat(-n.z))+vec3(.92)*spot;
 }
 else if(f==16){c=A*(vec3(.95,.97,1.05)+.5*g);if(Q.x>2.2)c+=A*vec3(.05,1.7,2.1)*exp(-pow((Q.x-11.4)/2.4,2.)-Q.y*Q.y*.17);}
 else if(f==17){
  float nap=speck(Q.xy*8.7+Q.z*3.)+speck(Q.yz*7.1)*(1.-abs(n.z));
  vec3 l=Q.x>9.&&Q.x<17.5&&abs(Q.y)<2.4?vec3(.70,.68,.80)+vec3(.05,.20,.36)*exp(-(17.39-Q.x)*.42):L;
  c*=l*(1.+.16*nap)*mix(.22+.95*pow(nv,2.2),.74+.26*nv,smoothstep(.13,.24,max(A.r,A.b)));
 }
 else if(f==18){
  // トラバーチン。水平の縞と細孔。
  float v=Q.z*31.+1.7*speck(vec2(Q.x+Q.y,Q.z)*vec2(.9,3.))*4.;
  float band=.5+.5*sin(v+1.4*sin(v*.31));
  c=mix(vec3(.855,.805,.72),vec3(.90,.86,.785),band);
  c*=1.-.22*smoothstep(.20,.34,speck(vec2(Q.x+Q.y,Q.z*3.4)*3.3));
  c*=L*(.82+.18*nv);
 }
 else if(f==19){
  // 上階の天井。約20cmの薄い羽板を互い違いに吊り、縁の影だけが細かく並ぶ。
  vec2 p=vec2(Q.y/.205,Q.x/.165);p.x+=.5*mod(floor(p.y),2.);
  vec2 q=fract(p);float far=smoothstep(.25,.9,max(fwidth(p.x),fwidth(p.y)));
  float leaf=.80+.20*q.y-.40*smoothstep(.20,.04,q.y)*smoothstep(.02,.12,q.x)*smoothstep(.98,.86,q.x);
  c=A*mix(leaf,.86,far)*(.80+.20*sin(Q.y*.7+Q.x*.5+.6));
 }
 else if(f==20){c*=L*(.30+.86*nv*nv)*(1.+.22*speck(vec2(U.x*3.,Q.z*2.))+.06*fine);}
 else if(f==21){
  float w=speck(vec2((Q.x+Q.y)*4.7,Q.z*.33))+.5*speck(vec2((Q.x+Q.y)*17.,Q.z*.9));
  c*=L*(.86+.45*w);
 }
 else if(f==22){
  float spot=pow(sat(dot(ray,normalize(vec3(-.3,.2,.93)))),18.);
  c=A*L*(.62+.38*nv)+vec3(.30,.29,.27)*spot;
 }
 else if(f==24){c=A;}
 else if(f==25){
  // 壁に直接載る文字。U.x<0 の部分は無地。
  c*=L*(.86+.14*nv)*(1.+.045*g);
  if(U.x>0.){vec4 t=texture2D(prints,U);c=mix(c,t.rgb/max(t.a,.004),t.a);}
 }
 // 閉じた室内なので昼夜の露出差だけを抑える。
 c*=mix(1.,.86,dark);
 gl_FragColor=vec4(max(c,vec3(0.)),1.);
}`

const glassFrag=common+`
flat in int F;
void main(){
 if(P.y<captureFloor)discard;
 vec3 V=normalize(localEye()-Q),n=normalize(M);
 float edge=pow(1.-abs(dot(n,V)),3.);
 vec3 c=mix(vec3(.60,.70,.72),vec3(.86,.92,.93),edge);
 gl_FragColor=vec4(c*mix(1.,.72,max(night,after)),A.r+edge*.34);
}`

export function skins(light,textures){
  const uniforms={...light.uniforms}
  for(const [k,v] of Object.entries(textures))uniforms[k]={value:v}
  return {
    solid:new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide}),
    glass:new T.ShaderMaterial({uniforms:{...light.uniforms},vertexShader:vert,fragmentShader:glassFrag,side:T.DoubleSide,transparent:true,depthWrite:false})
  }
}
export const shaderSource={vert,frag,glassFrag}
