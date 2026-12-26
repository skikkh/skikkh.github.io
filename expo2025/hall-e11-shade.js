// E11 館内の陰影。客席の全体照明、回廊の床の光だまり、階段、風除室の外光を位置から求める。
// 線形で計算し、最後に表示値へ直す。写真や掲示の画像は使わない。
import {vert,varying,air} from './light.js'
import {O,stage,first,second,inner} from './hall-e11-plan.js'
import {turn} from './hall-e11-parts.js'
export {vert}
const f=v=>{const t=String(+v.toFixed(5));return /[.e]/.test(t)?t:t+'.'}
const common=varying+air+`
uniform sampler2D grain;
uniform float far11;
vec3 plan11(vec3 p){vec2 q=p.xz-vec2(${f(O[0])},${f(O[1])});return vec3(${f(Math.cos(turn))}*q.x+${f(Math.sin(turn))}*q.y,p.y,${f(Math.cos(turn))}*q.y-${f(Math.sin(turn))}*q.x);}
vec3 dir11(vec3 v){return vec3(${f(Math.cos(turn))}*v.x+${f(Math.sin(turn))}*v.z,v.y,${f(Math.cos(turn))}*v.z-${f(Math.sin(turn))}*v.x);}
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float s1(float x){float i=floor(x),k=x-i;k=k*k*(3.-2.*k);return mix(h1(i),h1(i+1.),k);}
float s2(vec2 p){vec2 i=floor(p),k=p-i;k=k*k*(3.-2.*k);return mix(mix(h2(i),h2(i+vec2(1.,0.)),k.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),k.x),k.y);}
float cloud11(vec2 p){return .55*s2(p)+.3*s2(p*2.13+7.1)+.15*s2(p*4.7+3.3);}
`
export const fragment=common+`
// 上部の幕。細い襞を重ねた高さ。
float pleat(float s,float y){
 float d=s+.09*sin(y*.42+s*.31)+.05*sin(y*.9+s*.77);
 return .30*s1(d*4.3)+.42*s1(d*8.9+9.)+.28*s1(d*17.+31.);
}
void main(){
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
 float dist=length(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 vec3 L=plan11(P),N=dir11(n);
 float kind=floor(U.x+.5),t=U.y;
 float r=length(L.xz),y=L.y,ang=atan(L.z,-L.x),w=abs(ang)*57.29578;
 vec2 e=vec2(${f(stage.u)}-L.x,L.z);
 float q=length(e),row11=atan(e.y,e.x),up=max(N.y,0.),down=max(-N.y,0.),side=1.-abs(N.y);
 float corr=smoothstep(26.85,27.03,r)*(1.-smoothstep(84.,99.,w))*(1.-smoothstep(5.3,8.6,y));
 float well=step(24.84,r)*step(r,27.04)*step(11.9,w)*step(w,44.6)*step(y,5.4);
 float gate=smoothstep(29.9,31.5,r);
 // 客席。金色の天井の灯りが上から、白い壁の照り返しが横から当たる。
 vec3 E=vec3(1.,.958,.885)*(.41+.56*up+.28*side)*(1.-.12*side*smoothstep(88.,120.,w)*(1.-smoothstep(1.,9.,y)));
 // 回廊。壁の腕付き灯が3度おきに床へ細長い光を落とし、襞は床からの照り返しだけで見える。
 vec3 C=vec3(1.,.975,.91)*(.12+.44*exp(-y*.34)+.20*down*exp(-y*.2)+.05*side);
 float lane=(fract(w/3.)-.5)*3.*.0174533*r;
 float pool=exp(-lane*lane/.105)*exp(-pow(abs(r-29.05)/1.02,2.6))*(1.-smoothstep(86.,89.,w));
 E=mix(E,C,corr);
 E=mix(E,vec3(1.,.96,.88)*(.30+.22*up+.12*exp(-pow((w-13.8)/2.5,2.))),well);
 // 内側の壁の上端から客席の後ろの幕へ漏れる回廊の光。
 E+=vec3(1.,.95,.88)*.42*exp(-abs(y-5.7)/.62)*step(5.3,y)*step(26.,r)*(1.-smoothstep(84.,93.,w));
 // 風除室。ガラスから入る外光と、奥の回廊の漏れ光。
 float open11=(1.-max(night,after))*(1.-.62*dusk);
 E=mix(E,vec3(.95,.97,1.)*(.09+(.10+.62*open11)*smoothstep(31.,36.5,r)*(.45+.55*up))+vec3(.12,.112,.10),gate);
 vec3 base=col,rgb;float spec=0.,gloss=20.;
 if(kind==1.){gl_FragColor=vec4(pow(base*t,vec3(.4545)),1.);return;}
 if(kind==2.||kind==16.){
  float m=cloud11(L.xz*.55),g=cloud11(L.xz*3.7+4.);
  base*=vec3(.485,.477,.445)*(.86+.2*m+.09*g);
  base*=1.-.05*smoothstep(.66,.8,s2(L.xz*vec2(.8,6.)+2.));
  float ao=1.;
  if(kind==2.){
   ao*=1.-.5*exp(-max(0.,q-${f(stage.r)})/.17)*step(${f(stage.r-.05)},q);
   ao*=1.-.55*exp(-max(0.,30.36-r)/.26)*step(r,30.6);
   ao*=1.-.35*exp(-abs(r-${f(inner)})/.16)*step(${f(inner-.02)},r)*step(w,90.);
   ao*=1.-.35*exp(-max(0.,${f(first)}-q)/.13)*step(q,${f(first+.02)})*step(abs(row11),1.4486);
   E+=vec3(1.38,1.34,1.22)*pool*corr;
  }else{
   // 段床。蹴上げの足元と、座席の下の影。
   float hi=step(${f(second)},q),c=hi>.5?mod(q-${f(second)},.9):mod(q-${f(first)},.9);
   if(q<22.64||hi>.5&&q<29.65){
    ao*=1.-.38*exp(-(.9-c)/.12);
    float near11=1e3;
    for(int i=0;i<3;i++){float a11=i==0?.18151:i==1?.53407:.89710;near11=min(near11,abs(abs(row11)-a11)*q);}
    float seat11=hi>.5?smoothstep(.38,.52,c)*(1.-smoothstep(.86,.95,c)):1.-smoothstep(.34,.52,c);
    ao*=1.-.36*seat11*smoothstep(.58,.74,near11)*(1.-smoothstep(1.27,1.33,abs(row11)));
   }else ao*=1.-.3*exp(-max(0.,${f(second)}-q)/.12)*step(q,${f(second)});
  }
  E*=ao;spec=.10;gloss=14.;
 }else if(kind==3.){
  // 打放しの蹴上げと側壁。型枠の継ぎ目と、とめ穴の跡。
  float s=row11*q,k=fwidth(s)+.002,j=abs(fract(s/1.8)-.5)*1.8;
  base*=.9+.2*cloud11(vec2(s*.9,y*2.6));
  base*=1.-.35*(smoothstep(.9-.007-k,.9-.002,j))*(1.-smoothstep(.02,.12,k));
  vec2 p=vec2((fract(s/.6)-.5)*.6,mod(y,.304)-.15);
  base*=1.-.4*(1.-smoothstep(.011,.016+k,length(p)))*(1.-smoothstep(.01,.05,k))*step(abs(N.y),.3);
  spec=.03;
 }else if(kind==4.){
  float s=ang*25.,k=fwidth(s),a=pleat(s,y),b=pleat(s+.035+k,y),fine=1.-smoothstep(.05,.45,k);
  float slope=(b-a)/(.035+k);
  float shade11=1.+fine*(.058*clamp(slope,-3.,3.)-.24*(1.-smoothstep(.18,.42,a)))+.05*(s1(s*.7)-.5);
  E*=clamp(shade11,.5,1.16)*1.06;
  E*=1.-.35*smoothstep(16.2,17.3,y);
 }else if(kind==5.){
  // 吊った布。奥は暗く、切り口の縁が明るい。薄いので裏からも光が回る。
  base=vec3(.835,.812,.745);
  float ao=mix(mix(.72,.27,corr),1.,pow(t,.8));
  float lit=corr>.5?1.16+.50*down+.12*up:.98+.24*up+.14*down;
  float edge11=smoothstep(.93-fwidth(t),.985,t);
  E*=ao*lit*(1.+.20*edge11);
  E+=vec3(1.,.96,.88)*.055*t;
  E+=vec3(1.,.97,.9)*.55*pool*corr*exp(-y*3.)*t;
 }else if(kind==6.){
  // 襞の奥。ほとんどは重なった布で、まれな隙間にだけ斑点のある吸音板が見える（03_004）。
  float s=ang*29.,k=fwidth(s),slit=step(.88,h1(floor(s/.41)));
  base=mix(vec3(.82,.797,.73)*(.80+.30*s1(s*8.+.7*sin(y*2.1))),base,slit);
  float dots=slit*smoothstep(.62,.74,s2(vec2(s,y)*118.))*(1.-smoothstep(.003,.016,k));
  base*=1.-.46*dots;E*=mix(.86,mix(.80,.62,slit),corr);
 }else if(kind==7.){
  // 天井。板割り、溝、下向きの灯り、四角い口。
  vec2 p=L.xz,c=vec2(p.x/1.82,p.y/.91),id=floor(c),d=min(fract(c),1.-fract(c))*vec2(1.82,.91);
  float k=fwidth(p.x)+fwidth(p.y),seam=1.-smoothstep(.004,.010+k,min(d.x,d.y));
  base*=.955+.075*h2(id)+.06*(s2(p*vec2(1.3,7.))-.5);
  base*=1.-.10*seam*(1.-smoothstep(.02,.16,k));
  vec3 lamp11=vec3(0.);float black11=0.;
  vec2 g=vec2(p.x/2.62+.5,p.y/3.4+.5),cell=floor(g),o=(fract(g)-.5)*vec2(2.62,3.4);
  float pick=h2(cell+17.),inside11=step(length(cell*vec2(2.62,3.4)),23.2);
  if(pick>.13){float m=length(o);lamp11=inside11*(vec3(1.,.93,.78)*7.*(1.-smoothstep(.055,.075+k*.6,m))+vec3(1.,.80,.42)*.16*exp(-m*3.2));base*=1.-.6*inside11*(1.-smoothstep(.09,.10+k,m));}
  else black11=inside11*(1.-smoothstep(.20,.21+k,max(abs(o.x),abs(o.y))));
  float slot11=min(min(abs(abs(p.y)-1.7),abs(abs(p.y)-5.1)),abs(abs(p.y)-8.5));
  black11=max(black11,(1.-smoothstep(.155,.165+k,slot11))*step(-6.5,p.x)*step(p.x,16.));
  black11=max(black11,(1.-smoothstep(0.,.02+k,max(abs(p.x+13.4)-1.9,abs(p.y-16.4+.42*(p.x+13.4))-.62))));
  float g11=pow(1.-abs(dot(n,eye)),2.);
  rgb=base*vec3(1.,.97,.92)*(.80+.34*g11+.16*smoothstep(8.,24.,r));
  rgb=mix(rgb,vec3(.006,.006,.008),black11)+lamp11*(1.-black11);
  gl_FragColor=vec4(pow(max(rgb,vec3(0.)),vec3(.4545)),1.);return;
 }else if(kind==8.){spec=.10;gloss=26.;}
 else if(kind==9.){
  float b=floor(L.z/.12),k=fwidth(L.z);
  base*=.84+.26*h1(b)+.16*(s2(vec2(L.x*1.7+b*7.,L.z*46.))-.5);
  base*=1.-.45*(1.-smoothstep(.004,.008+k,min(fract(L.z/.12),1.-fract(L.z/.12))*.12))*(1.-smoothstep(.02,.08,k));
  spec=.10;gloss=24.;
 }else if(kind==10.){
  float s=row11*q,j=abs(fract(s/1.83)-.5)*1.83;
  base*=1.-.22*smoothstep(.905,.913,j);
  E*=.93+.14*s1(s*2.4)-.10*smoothstep(.16,.0,y)+.06*smoothstep(.78,.86,y);
 }else if(kind==12.){spec=.16;gloss=30.;E*=.86+.16*up;}
 else if(kind==13.){float s=L.z;base*=.55+.9*s1(s*5.+.25*sin(y*.6));}
 else if(kind==14.){spec=.14;gloss=30.;}
 else if(kind==15.){float glow11=.55+.45*t;gl_FragColor=vec4(pow(vec3(.60,.86,1.)*glow11,vec3(.4545)),1.);return;}
 rgb=base*E;
 vec3 half11=normalize(eye+normalize(vec3(.12,1.,.08)));
 float fres=pow(1.-clamp(dot(n,eye),0.,1.),4.);
 rgb+=E*(spec*pow(max(0.,dot(n,half11)),gloss)+spec*1.7*fres);
 rgb=pow(max(rgb,vec3(0.)),vec3(.4545));
 rgb+=(texture2D(grain,P.xz*.9+P.y*.37).r-.5)*.012;
 gl_FragColor=vec4(mix(rgb,haze(rgb,P),step(38.,length(plan11(cameraPosition).xz))),1.);
}`
// 戸のガラス。離れて館内を隠した時は、既設と同じ暗い面に戻す。
export const clearFragment=common+`
void main(){
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 float fres=pow(1.-clamp(dot(n,eye),0.,1.),4.);
 vec3 sky11=atmosphere(reflect(-eye,n));
 float out11=step(length(plan11(P).xz),length(plan11(cameraPosition).xz));
 vec3 rgb=mix(vec3(.055,.06,.068),sky11*.8,out11*(.16+.7*fres));
 float a=mix(.16,.27,out11)+.6*fres*out11;
 rgb=mix(rgb,mix(vec3(.06,.063,.078),sky11*.7,.22+.6*fres),far11);
 gl_FragColor=vec4(haze(rgb,P),mix(a,1.,far11));
}`
