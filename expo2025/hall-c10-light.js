// C10 モナコ館の館内の材質。会場共通の太陽・夜間・霞の値を受け、館内の灯りは場所ごとの式で加える。
// 上映は実写を使わず、確認できた場面の色と配置から描き起こした静かな動きだけを付ける。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {core,cove,lab,sea} from './hall-c10-kit.js'
import {uv} from './hall-c10-art.js'

const v2=([x,z])=>`vec2(${x.toFixed(4)},${z.toFixed(4)})`
// 海の展示館の灯りの一巡。9月公開映像 3:50〜5:00 の白→緑→赤→紫→青の順。白の始まりと青の終わりは未確認。
export const cycle=[[0,[1,1,1]],[14,[1,1,1]],[17,[.05,1,.12]],[27,[.05,1,.12]],[35,[1,.05,.07]],[66,[1,.05,.07]],[70,[.12,.1,1]],[82,[.12,.1,1]],[86,[1,1,1]]]
export function seaColor(seconds,out){
 const t=((seconds%86)+86)%86
 let i=1
 while(cycle[i][0]<t)i++
 const [a,p]=cycle[i-1],[b,q]=cycle[i],k=(t-a)/(b-a),s=k*k*(3-2*k)
 return out.set(p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s,p[2]+(q[2]-p[2])*s)
}

const common=varying+air+`
uniform sampler2D prints,boards,fresco;
uniform vec4 titles;
uniform float captureFloor,hallTime;
uniform vec3 seaTone;
float grainH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 grain2(vec2 p){return vec2(grainH(p),grainH(p+17.3));}
float noiseH(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grainH(i),grainH(i+vec2(1.,0.)),f.x),mix(grainH(i+vec2(0.,1.)),grainH(i+vec2(1.,1.)),f.x),f.y);
}
// 二番目に近い核との差。水面の網目と、塔の穴の縁に使う。
vec2 cells(vec2 p){
 vec2 i=floor(p),f=fract(p);float a=8.,b=8.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  vec2 g=vec2(float(x),float(y)),d=g+.18+.64*grain2(i+g)-f;
  float r=dot(d,d);
  if(r<a){b=a;a=r;}else if(r<b)b=r;
 }
 return vec2(sqrt(a),sqrt(b));
}
float turnOf(vec2 d){return atan(d.y,d.x);}
`
const scene=`
// 窓7面を一続きの水中として描く。左右は円の角度、上下は高さ。
vec3 seaWindow(float a,float y){
 float t=hallTime*.05;
 vec3 c=mix(vec3(.085,.055,.27),vec3(.13,.44,.72),smoothstep(2.1,4.5,y+.18*sin(a*2.1)));
 float ray=noiseH(vec2(a*5.5+y*.55+t*.6,1.7))*noiseH(vec2(a*13.+y*.9-t,8.2));
 c+=vec3(.23,.46,.53)*ray*smoothstep(2.7,4.6,y);
 float surface=4.22+.06*sin(a*6.+t*3.)+.09*noiseH(vec2(a*9.+t*2.,3.));
 c=mix(c,vec3(.62,.86,.91),.72*smoothstep(surface-.03,surface+.16,y));
 c+=vec3(.17,.27,.29)*smoothstep(.07,.0,abs(y-surface));
 // 左寄りの二面を立ち上る泡。
 for(int k=0;k<2;k++){
  float s=k==0?17.:31.;
  vec2 q=vec2(a*s,(y-hallTime*(k==0?.052:.083))*s*.34);
  vec2 g=fract(q)-.5,r=grain2(floor(q)+float(k)*7.);
  float near=exp(-pow((a-(k==0?1.62:2.05)-.09*sin(y*2.3))*4.1,2.));
  float b=smoothstep(.24*r.x,.1*r.x,length(g-(r-.5)*.5))*step(1.-.72*near,r.y);
  c=mix(c,vec3(.93,.74,.84),b*.86);
 }
 return c;
}
`
const main=`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 delta=cameraPosition-P;
 float dist=length(delta);
 vec3 eye=delta/max(dist,.0001);
 if(dot(n,eye)<0.)n=-n;
 float dark=max(after,night);
 float day=1.-dark;
 vec2 a=P.xz-${v2(core)},b=P.xz-${v2(cove)},l=P.xz-${v2(lab)},s=P.xz-${v2(sea)};
 float ra=length(a),rb=length(b),rl=length(l),rs=length(s);
 float inSea=step(rs,6.2),inLab=step(rl,4.4)*(1.-inSea);
 int kind=U.x<0.?int(floor(.5-U.x)):0;
 vec3 c=col;
 float shine=0.;
 // 天井からの拡散光。面の向きで弱い差を付ける。
 float form=.86+.12*n.y+.05*n.x-.04*n.z;
 vec3 lamp=vec3(1.);
 if(inSea>.5){
  // 海の展示館。色を変える投光だけの暗い室と、暖色の点灯りの前室。
  float room=smoothstep(3.75,3.4,rs);
  float hall=1.-room;
  float spot=.32+.5*smoothstep(2.5,.6,abs(P.y-1.55));
  lamp=mix(vec3(.93,.95,.86)*spot,seaTone*(.36+.13*smoothstep(3.2,0.,P.y)),room);
 }else if(inLab>.5){
  lamp=mix(vec3(1.,.9,.79)*(.67+.17*smoothstep(3.7,1.2,P.y)),vec3(1.02,1.02,1.)*(.77+.33*smoothstep(.7,3.1,rl)*smoothstep(3.75,.6,P.y)),day);
 }else{
  // 主棟。青い区画は角度113〜213度、その外は外光の入る白いロビー。
  float ang=degrees(turnOf(a));if(ang<0.)ang+=360.;
  float blue=step(113.,ang)*step(ang,213.2);
  float mezz=step(2.9,P.y);
  float window=smoothstep(1.2,4.4,ra)*(1.-blue);
  vec3 white=mix(vec3(1.,.93,.82)*.78,vec3(1.03,1.03,1.01)*(.72+.33*window),day);
  // 映像室。上の窓の光、天井の細長い灯り、奥ほど暗い下段。
  vec3 deep=vec3(.93,.98,1.06)*(.61+.17*smoothstep(1.2,4.2,P.y)+.09*n.y);
  deep+=vec3(.1,.17,.25)*smoothstep(3.6,1.4,rb)*(1.-mezz);
  lamp=mix(white,deep,blue*(1.-.55*mezz*step(ra,4.6)));
 }
 if(kind==0){
  // 横位置が2以上なら大きな館名板の画布を読む。
  vec4 ink=U.x>1.5?texture2D(boards,U-vec2(2.,0.)):texture2D(prints,U);
  c*=ink.rgb;
 }else if(kind==${2}){
  gl_FragColor=vec4(haze(c*(1.+U.y),P),1.);return;
 }else if(kind==${3}){
  // 突板と曲げ合板。目は立て方向、幅方向へ細かく揺らす。
  float w=dot(P.xz,vec2(.83,.56));
  float g=noiseH(vec2(w*41.+3.*noiseH(vec2(w*5.,P.y*.7)),P.y*1.9));
  float f=noiseH(vec2(w*190.,P.y*7.));
  c*=.86+.22*g+.08*f;shine=.11;
 }else if(kind==${4}){
  float f=noiseH(vec2(P.y*230.,turnOf(a)*3.));
  float r=pow(1.-abs(dot(n,eye)),2.);
  c=c*(.72+.12*f+.42*abs(dot(n,normalize(vec3(.3,.62,.5)))))+.21*r;shine=.4;
 }else if(kind==${5}){
  // 光沢のある膜天井。窓の像が細かな波で縦に伸びる。
  float q=turnOf(b);if(q<0.)q+=6.28318;
  float wave=noiseH(P.xz*23.)*.09+noiseH(P.xz*61.)*.035;
  float slot=fract((q-1.118+wave)/.466);
  float pane=smoothstep(.1,.16,slot)*(1.-smoothstep(.84,.9,slot));
  vec3 image=seaWindow(q+wave*.8,2.9+.6*rb+3.*wave);
  c=mix(vec3(.02,.17,.52),image*(.66+.6*noiseH(vec2(q*60.,rb*16.))),pane)*(.45+.55*smoothstep(.2,3.,rb));
  gl_FragColor=vec4(haze(c,P),1.);return;
 }else if(kind==${6}){
  // 水面の網目を淡く刷った青い壁。
  float q=turnOf(b)*3.16;
  vec2 p=vec2(q,P.y)*2.35;p+=.35*vec2(noiseH(p*1.3),noiseH(p*1.3+9.));
  vec2 f=cells(p);float edge=f.y-f.x;
  float line=smoothstep(.13,.015,edge)*(.35+.65*noiseH(p*.8+4.));
  c=mix(c,vec3(.1,.48,.62),line*.62);
  // 窓の間にある青い上向きの灯り。
  float slot=fract((turnOf(b)<0.?turnOf(b)+6.28318-1.118:turnOf(b)-1.118)/.466);
  float beam=exp(-pow(min(slot,1.-slot)*15.,2.))*smoothstep(3.1,4.55,P.y);
  c+=vec3(.07,.32,.86)*beam*1.35;
 }else if(kind==${7}){
  float f=noiseH(P.xz*3.1)*.5+noiseH(P.xz*11.)*.3+noiseH(P.xz*57.)*.2;
  c*=.9+.2*f;
  float grow=pow(1.-max(0.,dot(n,eye)),3.);
  shine=.05;c+=vec3(.05,.06,.07)*grow*day;
 }else if(kind==${8}){
  float q=turnOf(b);if(q<0.)q+=6.28318;
  c=seaWindow(q,P.y);
  // 中央三面に縦組みの題字。窓の中心は130.8度から26.7度おき。
  float at=(q-2.2829)/.46600;
  float pane=clamp(floor(at+.5),0.,2.);
  vec2 write=vec2((pane+.5+(at-pane)*1.36)/3.,(P.y-2.17)/2.37);
  if(abs(at-pane)<.36&&at>-.4&&at<2.4&&write.y>0.&&write.y<1.)c=mix(c,vec3(.96,.99,1.),.94*smoothstep(.28,.72,texture2D(prints,mix(titles.xy,titles.zw,write)).r));
  // 発光素子の細かな格子は近くだけ見せる。
  float px=max(fwidth(q*3.1),fwidth(P.y))/.0039;
  vec2 g=abs(fract(vec2(q*3.1,P.y)/.0039)-.5);
  c*=1.-.27*smoothstep(.32,.5,max(g.x,g.y))*(1.-smoothstep(.22,.7,px));
  gl_FragColor=vec4(haze(c*1.12,P),1.);return;
 }else if(kind==${9}){
  // 手を差し入れる溝。奥に小さな青緑の灯り。
  float q=turnOf(b)*3.3;
  float glow=smoothstep(.35,1.,noiseH(vec2(q*1.35,2.)))*smoothstep(1.02,.84,P.y);
  c=c*lamp*.6+vec3(.01,.27,.33)*glow*(.6+.4*noiseH(vec2(q*37.,P.y*41.)));
  c+=vec3(.05,.08,.13)*pow(1.-abs(dot(n,eye)),3.);
  gl_FragColor=vec4(haze(c,P),1.);return;
 }else if(kind==${10}){
  // 樹脂の筒。細い積層の筋と、下端の光源から上へ弱まる光。
  float ring=abs(fract(P.y*46.)-.5);
  float fade=1.-smoothstep(.14,.0,fwidth(P.y*46.)-.35);
  float line=mix(smoothstep(.36,.47,ring),.24,clamp(fwidth(P.y*46.)*1.3,0.,1.));
  float rim=pow(1.-abs(dot(n,eye)),1.6);
  float base=exp(-max(0.,P.y-.34)*1.05);
  c=(c*.13+seaTone*.94)*(.17+.72*line+.35*rim+.92*base)*(.5+U.y);
  gl_FragColor=vec4(haze(c,P),1.);return;
 }else if(kind==${11}){
  // 三色を重ねた壁画。投光の色ごとに別の生き物の層が浮かぶ。
  float q=turnOf(s)/6.28318;
  vec3 ink=texture2D(fresco,vec2(q*3.,P.y/7.35)).rgb;
  float pool=.62+.27*noiseH(vec2(q*17.,P.y*.7))+.2*smoothstep(4.6,1.1,P.y);
  c=ink*seaTone*pool+vec3(.006,.007,.013);
  gl_FragColor=vec4(haze(c,P),1.);return;
 }else if(kind==${12}){
  // 葉形の穴が開いた中央の塔。
  vec2 p=vec2(turnOf(s)*.72,P.y);
  p=vec2(p.x*7.4+.9*sin(P.y*1.7),p.y*3.6);
  vec2 f=cells(p);
  if(f.x<.36&&f.y-f.x>.2)discard;
  c=vec3(.017,.018,.022)+seaTone*.045*(.5+n.y);
  c+=seaTone*.11*smoothstep(.47,.37,f.x);
  gl_FragColor=vec4(haze(c,P),1.);return;
 }else if(kind==${13}){
  // しわのある鏡の円板。周囲の灯りと壁画が歪んで映る。
  vec2 p=s*1.5;
  float x=noiseH(p*2.)+.5*noiseH(p*4.3+3.),z=noiseH(p*2.+21.)+.5*noiseH(p*4.3+31.);
  vec2 d=vec2(x,z)-.75;
  float fold=abs(sin(9.*x+5.*z));
  vec3 ink=texture2D(fresco,fract(s*.21+d*1.4)).rgb;
  c=ink*seaTone*.55+vec3(.72,.77,.8)*pow(fold,7.)*(.25+.6*seaTone);
  gl_FragColor=vec4(haze(c,P),1.);return;
 }else if(kind==${14}){
  float f=.5+.5*sin(U.y+dot(P.xz,vec2(61.,47.)));
  c*=.72+.36*f;
 }else if(kind==${15}){
  // グリーンラボの光る樹脂棒。
  float q=.5+.5*sin(P.y*3.4+dot(P.xz,vec2(19.,27.))-hallTime*.6);
  c=mix(c,vec3(.2,.73,.86),.35*q)*(.76+.24*dark)+.2*pow(1.-abs(dot(n,eye)),2.);
  gl_FragColor=vec4(haze(c,P),1.);return;
 }else if(kind==${16}){
  shine=.22;
 }
 vec3 result=c*lamp*form;
 vec3 ray=reflect(-eye,n);
 result+=shine*vec3(.9,.94,1.)*lamp*pow(max(0.,dot(ray,normalize(vec3(.2,1.,.1)))),14.)*.5;
 // 入口と出口の床に落ちる日差し。硝子の外から入る向きだけ。
 if(inSea<.5&&n.y>.9&&P.y<.2&&day>.01){
  float edge=inLab>.5?smoothstep(1.5,2.9,rl):smoothstep(3.1,4.4,ra)*step(-1.2,a.x);
  float side=smoothstep(.0,.5,dot(normalize(inLab>.5?l:a),normalize(sun.xz+vec2(.0001))));
  result+=c*vec3(.45,.41,.33)*edge*side*day*(1.-dusk*.6)*(1.-rain*.8);
 }
 gl_FragColor=vec4(haze(result,P),1.);
}`

export function interior(light,art,state){
 return new T.ShaderMaterial({vertexShader:vert,fragmentShader:common+scene+main,vertexColors:true,side:T.DoubleSide,
  uniforms:{...light.uniforms,prints:{value:art.signs},boards:{value:art.boards},fresco:{value:art.fresco},titles:{value:new T.Vector4(...uv('captions'))},hallTime:state.time,seaTone:state.sea}})
}

// 硝子。空の映り込みと縁の濃さだけを重ね、奥の館内を隠さない。
// U.x>=0 は印刷フィルム、U.x=-2 は上下の白い菱形の網点。
export function glazing(light,film){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:{...light.uniforms,prints:{value:film}},
  fragmentShader:varying+air+`
uniform sampler2D prints;
uniform float captureFloor;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 float dark=max(after,night);
 float edge=pow(1.-clamp(dot(n,eye),0.,1.),4.);
 vec3 ray=reflect(-eye,n);
 ray.y=abs(ray.y)+.02;
 vec3 c=atmosphere(normalize(ray))*(1.-.86*dark);
 float alpha=.045+.44*edge*(1.-.6*dark);
 if(U.x>=0.){
  vec4 ink=texture2D(prints,U);
  float k=ink.a*.94;
  vec3 film=ink.rgb/max(.004,ink.a)*mix(.94,.5,dark);
  c=mix(c,film,k/max(.001,k+alpha*(1.-k)));
  alpha=k+alpha*(1.-k);
 }else if(U.x< -1.5){
  float a=atan(P.z+256.6505,P.x-32.4641)*3.036;
  vec2 g=vec2(a,P.y)/.042;
  float w=max(fwidth(g.x),fwidth(g.y));
  g.x+=.5*mod(floor(g.y),2.);
  float high=smoothstep(2.55,3.7,P.y),low=1.-smoothstep(.1,1.02,P.y);
  float size=.52*max(high,low);
  vec2 d=abs(fract(g)-.5);
  float dotted=1.-smoothstep(size-w*.6-.01,size+w*.6+.01,d.x+d.y);
  float k=mix(dotted,2.*size*size,smoothstep(.4,1.1,w))*.8*step(.03,size);
  c=mix(c,vec3(.86,.88,.88)*mix(1.,.45,dark),k);
  alpha=max(alpha,k);
 }
 gl_FragColor=vec4(haze(c,P),alpha);
}`})
}
