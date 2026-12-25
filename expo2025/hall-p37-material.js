// P37 館内の材質と灯。屋外の昼夜は共通の太陽・影、館内は会期映像の灯具位置から局所に当てる。
import * as T from './lib/three.module.min.js'
import {air,shade} from './light.js'
const vertexShader=`
attribute vec4 finish;
varying vec3 P37,Q37,N37;
varying vec4 F37;
varying vec2 U37;
void main(){
 Q37=position;N37=normal;U37=uv;F37=finish;
 vec4 w=modelMatrix*vec4(position,1.);
 P37=w.xyz;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const head=`
varying vec3 P37,Q37,N37;
varying vec4 F37;
varying vec2 U37;
uniform float captureFloor;
uniform sampler2D grain,wood,print37;
const vec2 hub37=vec2(.98,-11.385);
float line37(float x,float w){float d=max(fwidth(x),.00001);return (1.-smoothstep(w-d*.5,w+d*.5,abs(fract(x+.5)-.5)))*min(1.,w*2./d);}
// 円錐の配光。xが拡散、yが鏡面。
vec2 spot37(vec3 n,vec3 v,vec3 o,vec3 a,float c,float s){
 vec3 d=o-Q37;float l=length(d);d/=l;
 float f=smoothstep(c,c+.055,dot(-d,normalize(a-o)))/(1.+.045*l*l);
 return vec2(max(0.,dot(n,d)),pow(max(0.,dot(n,normalize(d+v))),s))*f;
}
vec3 bump37(vec3 n,float h,float k){
 vec3 dx=dFdx(Q37),dy=dFdy(Q37),a=cross(dy,n),b=cross(n,dx);
 float d=dot(dx,a);
 return normalize(abs(d)*n-k*sign(d)*(dFdx(h)*a+dFdy(h)*b)+n*1e-9);
}
float swell37(vec2 p,float t){
 return .44*sin(p.x*1.7+p.y*2.3+t*.6)+.31*sin(p.x*3.9-p.y*4.7+t*.9)+.25*sin(p.x*7.3+p.y*8.9-t*1.3);
}
// 待機文字と、独自に描いた地中海の日の出。実際の上映コマは使わない。
vec3 screen37(vec2 s){
 float turn=fract(time/96.),sea=smoothstep(.40,.46,turn)*(1.-smoothstep(.94,.995,turn));
 vec3 words=vec3(.105,.090,.112)*(.72+.42*s.y)*(.90+.10*cos(s.x*50.27));
 words*=1.-.22*line37(s.x*16.,.01);
 float top=(1.-s.y)*2.74;
 if(top>.10&&top<1.085)words+=texture2D(print37,vec2(s.x*.74707,(3730.+(top-.10)*371.6)/4096.)).rgb*.98;
 float x=(s.x-.5)*8.23,h=s.y-.47;
 vec2 sun37=vec2(1.05,.085);
 vec3 dawn=mix(vec3(.98,.55,.28),vec3(.40,.33,.52),smoothstep(0.,.21,h));
 dawn=mix(dawn,vec3(.13,.17,.34),smoothstep(.16,.53,h));
 float d=length(vec2(x-sun37.x,(h-sun37.y)*2.74));
 dawn+=vec3(1.,.71,.36)*(.62*exp(-d*1.5)+.9*smoothstep(.155,.135,d));
 float cloud=texture2D(grain,vec2(x*.045+time*.0004,h*.61)).r-.46;
 dawn+=cloud*vec3(.56,.31,.26)*smoothstep(.03,.12,h)*(1.-smoothstep(.3,.5,h));
 float depth=1./max(.02,.018-h);
 vec2 q=vec2(x*depth*.23,depth*.52);
 float w=swell37(q,time*.7),fine=texture2D(grain,q*.17+vec2(time*.006,0.)).r-.46;
 vec3 water=mix(vec3(.55,.31,.27),vec3(.035,.095,.17),smoothstep(0.,.36,-h));
 water*=1.+.32*w+.9*fine;
 float path=exp(-abs(x-sun37.x+.12*w)*(1.1+depth*.05))*smoothstep(-.1,.72,w+1.4*fine);
 water+=vec3(1.,.62,.31)*path*.82;
 vec3 picture=mix(water,dawn,smoothstep(-.0025,.0025,h))*.88;
 return mix(words,picture,sea);
}
`
const body=`
void main(){
 if(P37.y<captureFloor)discard;
 float k=floor(F37.w+.5),e=max(night,smoothstep(.12,.89,after)),day=1.-e;
 vec3 base=F37.rgb/255.,W=cameraPosition-P37;
 vec3 v=normalize(vec3(.958*W.x+.2867*W.z,W.y,.958*W.z-.2867*W.x));
 vec3 n=normalize(N37);if(dot(n,v)<0.)n=-n;
 float y=Q37.y;
 vec2 face=abs(n.x)>.68?Q37.zy:abs(n.z)>.68?Q37.xy:Q37.xz;
 vec3 colour;float opacity=1.;
 if(k==16.||k==17.||k==25.){
  // デッキの上は会場の太陽と空。六張りの日傘の影は交点から求める。
  if(k==25.)base=texture2D(print37,U37).rgb;
  vec3 world=normalize(vec3(.958*n.x-.2867*n.z,n.y,.2867*n.x+.958*n.z));
  vec3 s=vec3(.958*sun.x+.2867*sun.z,max(.02,sun.y),.958*sun.z-.2867*sun.x);
  float lit=lightAt(P37,world);
  if(y<2.45){
   vec2 hit=Q37.xz+s.xz*((2.6-y)/s.y);
   float row=min(abs(hit.y+6.1),min(abs(hit.y+9.6),abs(hit.y+13.)));
   lit*=1.-(1.-smoothstep(1.44,1.5,min(abs(hit.x-7.92),abs(hit.x-9.72))))*(1.-smoothstep(1.44,1.5,row));
  }
  float cover=(1.-smoothstep(1.2,2.3,min(abs(Q37.x-7.92),abs(Q37.x-9.72))))*(1.-smoothstep(1.3,2.5,min(abs(Q37.z+6.1),min(abs(Q37.z+9.6),abs(Q37.z+13.)))))*step(y,2.45);
  if(k==16.){
   vec3 fibre=vec3(dot(texture2D(wood,vec2(Q37.x*.21,Q37.z*1.9)).rgb,vec3(.35,.45,.2)));
   float joint=line37(Q37.z/.098,.021)*step(.7,n.y),butt=line37(Q37.x/1.98+floor(Q37.z/.098)*.37,.0009)*step(.7,n.y);
   float board=texture2D(grain,vec2(floor(Q37.z/.098)*.173,floor(Q37.x/1.98+floor(Q37.z/.098)*.37)*.31)).r-.46;
   base*=(.71+.55*fibre)*(1.+.22*board);
   base*=1.-.6*max(joint,butt);
  }
  float amb=(.43+.15*n.y+.05*n.x)*(1.-.38*cover);
  colour=base*(vec3(.95,1.,1.06)*amb*day+vec3(.86,.79,.70)*lit*day*mix(1.,.7,dusk));
  // 夜は隣接する売店窓口と側面の戸から届く灯だけ。
  float kiosk=.52*exp(-abs(Q37.z+15.8)*.42)+.34*exp(-length(Q37.xz-vec2(6.,-2.1))*.55);
  colour+=base*(vec3(.115,.115,.145)+vec3(1.,.72,.45)*kiosk)*e;
  if(k==17.)colour+=pow(1.-max(0.,dot(n,v)),4.)*vec3(.10,.11,.12)*(day+.15);
 }else{
  float r=length(Q37.xz-hub37);
  float front=smoothstep(-5.6,-4.9,Q37.z);
  float theatre=max((1.-smoothstep(2.68,2.92,r))*(1.-smoothstep(-11.39,-11.36,Q37.z))+step(-11.385,Q37.z)*(1.-step(2.98,r)),0.);
  theatre=clamp(max(theatre,(1.-smoothstep(-12.6,-11.5,Q37.z))*(1.-smoothstep(2.9,4.3,r))),0.,1.);
  float left=1.-smoothstep(-2.6,-1.,Q37.x);
  float right=smoothstep(2.9,4.6,Q37.x);
  // 塗り壁と床の細部
  float relief=0.,joint=0.;vec2 at=face;
  if(k==18.||k==20.)at=vec2(atan(Q37.x-hub37.x,Q37.z-hub37.y)*3.,y);
  if(k==1.||k==18.||k==20.){
   float course=floor((y-.07)/.457);
   vec2 lay=vec2(at.x*.8+at.y*.6,at.y*.8-at.x*.6);
   float trowel=texture2D(grain,at*.173).r*.55+texture2D(grain,lay*vec2(.29,.46)+.31).g*.45;
   float chip=smoothstep(.47,.66,texture2D(grain,lay.yx*vec2(.37,.71)+.17).b);
   float gap=max(line37((y-.07)/.457,.011),line37(at.x/.92+.5*mod(course,2.),.0055));
   gap*=.55+.45*smoothstep(.33,.58,texture2D(grain,at*.57).g);
   relief=trowel*.012+chip*.0015-gap*.0034;joint=gap;
   n=bump37(n,relief,1.15);
   base*=.95+.13*(trowel-.46)+.02*chip-.065*gap;
  }else if(k==0.||k==4.){
   base*=.985+.05*(texture2D(grain,face*.71).r-.46);
  }else if(k==26.){
   float sweep=texture2D(grain,face*vec2(.38,.29)).r*.7+texture2D(grain,face*vec2(1.7,.6)).g*.3;
   base*=.93+.23*(sweep-.46);n=bump37(n,sweep*.006,.9);
  }else if(k==2.||k==24.){
   float row=floor(Q37.z/.152),off=fract(row*.618);
   vec3 fibre=vec3(dot(texture2D(wood,vec2(Q37.x*.29+off*3.,Q37.z*1.41)).rgb,vec3(.35,.45,.2)));
   float tone=texture2D(grain,vec2(row*.137,floor(Q37.x/1.24+off)*.219)).r-.46;
   float seam=max(line37(Q37.z/.152,.0065),line37(Q37.x/1.24+off,.0011));
   base*=(.67+.63*fibre)*(1.+.36*tone)*(1.-.30*seam);
     }else if(k==3.){
   vec2 t=Q37.xz/.95+vec2(.03,.48);
   float tone=mod(floor(t.x)+floor(t.y),2.);
   float pile=texture2D(grain,Q37.xz*3.7).r-.46;
   base*=(.965+.07*tone)*(1.+.34*pile)*(1.-.12*max(line37(t.x,.006),line37(t.y,.006)));
  }else if(k==28.){
   // 点字タイル。300mm角、千鳥にしない5列の突起。
   vec2 t=U37/.3,m=fract(t*5.)-.5;float d=length(m);
   float dome=1.-smoothstep(.22,.31,d);
   n=normalize(n+vec3(m.x,0.,m.y)*dome*(1.-smoothstep(.02,.4,fwidth(t.x*5.)))*1.4);
   base*=1.+.10*dome-.28*max(line37(t.x,.008),line37(t.y,.008));
  }else if(k==5.){
   vec3 fibre=vec3(dot(texture2D(wood,(abs(n.y)>.7?Q37.xz:abs(n.x)>.7?Q37.zy:Q37.xy)*vec2(.57,2.7)).rgb,vec3(.35,.45,.2)));
   base*=.70+.58*fibre;
  }else if(k==12.){
   float a=texture2D(grain,face*3.1).r,b=texture2D(grain,face*11.7).g;
   base*=.93+.25*(a-.46)+.13*(b-.46);n=bump37(n,(a*.6+b*.4)*.0032,1.);
  }else if(k==15.||k==22.){
   float ink=texture2D(print37,U37).r;
   if(k==15.){base*=.96-.27*ink;n=bump37(n,-ink*.0028,1.);}
   else{
    float worn=texture2D(grain,Q37.xy*2.9).r-.46,fleck=texture2D(grain,Q37.xy*9.7).g-.46;
    base=mix(base*vec3(.67,.58,.47),base,smoothstep(.2,.72,ink))*(1.+.5*worn+.22*fleck);n=bump37(n,ink*.0062,1.2);
   }
  }else if(k==10.){
   float fold=texture2D(grain,face*1.3).r*.7+texture2D(grain,face*3.1+.4).g*.3;
   base*=.95+.12*(texture2D(grain,face*8.3).r-.46);n=bump37(n,fold*.013,theatre);
  }else if(k==6.||k==19.||k==27.)base=texture2D(print37,U37).rgb;
  // 灯具
  float gloss=k==8.||k==21.?46.:k==9.?30.:k==14.?70.:k==23.?90.:k==27.?80.:k==5.?26.:12.;
  vec3 warm=vec3(1.,.86,.60),pale=vec3(1.,.93,.80);
  vec3 diffuse=vec3(0.),spec=vec3(0.);
  vec2 q;
  if(Q37.z>-5.32){
   q=spot37(n,v,vec3(.15,3.12,-2.6),vec3(.33,1.35,-4.72),.955,gloss);diffuse+=q.x*pale;spec+=q.y*pale;
   q=spot37(n,v,vec3(1.75,3.12,-2.6),vec3(1.34,1.2,-4.76),.955,gloss);diffuse+=q.x*pale;spec+=q.y*pale;
   q=spot37(n,v,vec3(-1.74,3.14,-1.35),vec3(-1.74,1.75,-2.92),.86,gloss);diffuse+=.36*q.x*pale;spec+=q.y*pale;
   q=spot37(n,v,vec3(2.55,3.12,-2.9),vec3(2.45,1.35,-5.15),.93,gloss);diffuse+=.55*q.x*warm;spec+=q.y*warm;
  }else if(theatre<.98){
   q=spot37(n,v,vec3(2.95,3.2,-7.55),vec3(2.37,1.25,-5.6),.94,gloss);diffuse+=q.x*vec3(1.05,1.,.62)*1.25;spec+=q.y*warm;
   q=spot37(n,v,vec3(.6,3.2,-7.5),vec3(.85,1.0,-5.7),.945,gloss);diffuse+=1.3*q.x*vec3(.95,1.,.86);spec+=q.y*warm;
   q=spot37(n,v,vec3(-.85,3.2,-7.4),vec3(-.49,.95,-5.6),.94,gloss);diffuse+=1.15*q.x*warm;spec+=q.y*warm;
   // MARÌの網目を壁へ写す光源。影の面だけ、この灯を受けない。
   if(k!=18.&&k!=24.){q=spot37(n,v,vec3(2.763,3.02,-6.449),vec3(2.71,1.2,-8.505),.75,gloss);diffuse+=.88*q.x*vec3(1.,.93,.74);spec+=q.y*pale;}
   q=spot37(n,v,vec3(-1.35,3.2,-6.9),vec3(-.95,1.75,-9.1),.91,gloss);diffuse+=.92*q.x*warm;spec+=q.y*warm;
   q=spot37(n,v,vec3(3.7,3.2,-8.2),vec3(5.6,2.05,-8.35),.77,gloss);diffuse+=.74*q.x*vec3(1.,.88,.56);spec+=q.y*warm;
   diffuse*=1.-theatre;spec*=1.-theatre;
  }
  // 戸口からの昼光
  vec3 a=vec3(-1.64,1.7,-.7)-Q37,b=vec3(6.1,1.45,-2.09)-Q37;float la=length(a),lb=length(b);
  float open=step(-5.3,Q37.z)+step(Q37.z,-5.3)*max(left,right);
  float doorA=(.30+.70*max(0.,dot(n,a/la)))/(1.+.19*la*la)*open*(1.-theatre);
  float doorB=(.30+.70*max(0.,dot(n,b/lb)))/(1.+.13*lb*lb)*open*(1.-theatre);
  vec3 daylight=(vec3(.86,.96,1.04)*.40*doorA+vec3(.92,1.02,1.12)*.78*doorB)*mix(1.,.62,dusk)*day;
  // 甲冑の壁の上を横切る橙色の間接照明
  float cove=exp(-abs(y-2.95)*2.6)*exp(-abs(Q37.z+5.02)*1.1)*(1.-theatre);
  vec3 ambient=mix(vec3(.70,.645,.58),vec3(.70,.675,.625),front);
  ambient=mix(ambient,vec3(.56,.455,.34),right*(1.-front)*(1.-theatre));
  ambient=mix(ambient,vec3(.685,.672,.62),left*(1.-front)*(1.-theatre));
  ambient=mix(ambient,vec3(.75,.685,.70),theatre*step(r,2.95));
  float shape=.86+.13*n.y+.05*n.x*sign(.98-Q37.x+.001);
  ambient*=shape*mix(vec3(1.),vec3(.95,.89,.80),e);
  // 足元と入隅の接触陰
  float low=k==2.||k==24.||k==3.||k==28.?1.:1.-.17*exp(-max(0.,y-.07)*5.);
  if(k==2.||k==24.){
   float edge=min(min(abs(Q37.x+(Q37.z>-5.3?4.09:3.91)),abs(Q37.x-(Q37.z>-5.6?5.87:5.6))),abs(Q37.z+.95));
   if(Q37.x>-1.45&&Q37.x<3.55)edge=min(edge,min(abs(Q37.z+5.15),abs(Q37.z+5.3)));
   if(Q37.z>-11.4)edge=min(edge,abs(r-3.));
   low-=.23*exp(-edge*7.);
   vec2 c0=abs(Q37.xz-vec2(.845,-4.71))-vec2(1.01,.38);low-=.24*exp(-8.*max(0.,max(c0.x,c0.y)));
   vec2 c1=abs(Q37.xz-vec2(-3.68,-6.9))-vec2(.23,.77);low-=.24*exp(-8.*max(0.,max(c1.x,c1.y)));
   vec2 c2=abs(Q37.xz-vec2(-1.74,-3.01))-vec2(.59,.09);low-=.2*exp(-8.*max(0.,max(c2.x,c2.y)));
  }
  // 陳列棚の内灯と、棚上から壁へ扇形に広がる光
  vec2 cab=abs(Q37.xz-vec2(-3.68,-6.9))-vec2(.24,.78);
  if(max(cab.x,cab.y)<0.&&y<1.6)ambient+=vec3(.29,.265,.17)*(.62+.38*smoothstep(1.5,.7,abs(y-.85)*2.));
  if(Q37.x<-3.885&&y>1.6&&Q37.z<-5.9&&Q37.z>-8.){
   float h=y-1.62,g=0.;
   g+=1.-smoothstep(.40,.56,abs(Q37.z+6.297)/(h+.05));g+=1.-smoothstep(.40,.56,abs(Q37.z+6.47)/(h+.05));
   g+=1.-smoothstep(.40,.56,abs(Q37.z+6.837)/(h+.05));g+=1.-smoothstep(.40,.56,abs(Q37.z+7.205)/(h+.05));g+=1.-smoothstep(.40,.56,abs(Q37.z+7.475)/(h+.05));
   ambient+=vec3(.95,.93,.82)*min(g,1.5)*exp(-h*3.1)*.62;
  }
  // 映像面が床とクッションへ返す淡い光
  float screen=theatre*step(r,2.95)*max(0.,.25+.75*dot(n,normalize(vec3(hub37.x-Q37.x,1.9,-9.3-Q37.z))));
  float sea=smoothstep(.40,.46,fract(time/96.))*(1.-smoothstep(.94,.995,fract(time/96.)));
  ambient+=screen*mix(vec3(.17,.145,.19),vec3(.33,.25,.24),sea);
  vec3 light=ambient*low+diffuse+daylight+vec3(.62,.27,.15)*cove;
  if(k==6.||k==19.)light=max(light,vec3(.80,.775,.785));
  vec3 over=max(light-.86,vec3(0.));light=light-over+.19*(vec3(1.)-exp(-over*2.1));
  colour=base*light;
  if(k==8.||k==9.||k==21.||k==14.||k==23.||k==27.){
   // 室内の床・壁・天井だけを使う近似反射
   vec3 R=reflect(-v,n);
   vec3 room=mix(vec3(.33,.23,.16),mix(vec3(.72,.62,.47),vec3(.80,.74,.65),smoothstep(.2,.8,R.y)),smoothstep(-.25,.18,R.y))*(ambient+.35*daylight);
   float f=pow(1.-max(0.,dot(n,v)),5.);
   if(k==8.||k==21.)colour=base*(.36*light+1.45*room)+spec*(base*.8+.25);
   else if(k==9.)colour=base*(.62*light+.78*room)+room*(.035+.35*f)+spec*(base*1.6+.13);
   else colour+=room*(.028+.5*f)+spec*(k==14.?.35:.62);
  }else if(k==5.||k==2.)colour+=spec*.055+daylight*pow(1.-max(0.,dot(n,v)),3.)*.33;
  if(k==6.){
   // 上端の木製灯から紙面へ落ちる光
   float h=1.-F37.g/255.,x=abs(F37.r/255.-.5)*2.;
   colour*=.92;colour+=base*vec3(1.,.74,.43)*(.50*exp(-h*4.2)*(1.-.35*x*x)+.05*(1.-h));
  }
  if(k==7.)colour=base*mix(1.12,1.22,e);
  if(k==11.)colour=screen37(U37);
  if(k==13.){
   float f=pow(1.-max(0.,dot(n,v)),4.);
   vec3 R=reflect(-v,n);
   colour=mix(vec3(.55,.64,.58)*(.35+light*.4),vec3(.78,.77,.72)*(.45+.5*smoothstep(-.1,.7,R.y)),f)+spec*.8;
   opacity=.075+.42*f+min(.35,spec.x*.5);
  }
 }
 gl_FragColor=vec4(haze(colour,P37),opacity);
}`
export function finish(light,print37,glass=false){
 return new T.ShaderMaterial({
  side:T.DoubleSide,transparent:glass,depthWrite:!glass,
  uniforms:{...light.uniforms,print37},
  vertexShader,fragmentShader:air+shade+head+body
 })
}
