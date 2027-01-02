// 東ゲート店（MARUZEN JUNKUDO）の材質と室内の明るさ。形の部品と印刷面の割付は、右の店の部品をそのまま借りる。
import * as T from './lib/three.module.min.js'
import {varying,air} from './light.js'
import {A,O,L,R,front,back,leave,side,glazed,lightY,stands} from './b46-maruzen-plan.js'
import {kit,geometry,sheet,paint,K as stock,lightVert,surface,oval,limb,melt} from './daimaru-gate-kit.js'
export {kit,geometry,sheet,paint,surface,oval,limb,melt}
// 壁の画面（10）。正面からは黒く、斜めからは店内が映る。
export const K={...stock,screen:10,wallWhite:11,tillBase:12,deskBase:13,tillTop:14,deskTop:15}
const n=v=>v.toFixed(4)
// 床に映る什器。[u0,u1,v0,v1] と、映って見える高さ。
const tall=s=>/塔/.test(s)?1.1:/^白い棚/.test(s)?1.6:/正面左/.test(s)?1.95:/島/.test(s)?.95:0
const mirrored=stands.filter(s=>tall(s[0])).map(s=>`c=pick(c,slab(q,r,vec4(${s.slice(1).map(n)}),${n(tall(s[0]))}));`).join('')
// 奥側の白い棚だけ。既存の反射用矩形から床の接地影を求め、重なる影は濃い方だけを使う。
const shelfFeet=stands.filter(([name,x0,x1,z0,z1])=>/^白い棚/.test(name)&&z0+z1<front+back)
const shelfShade=shelfFeet.length?`
    if(dist<7. && q.z<${n(Math.max(...shelfFeet.map(s=>s[4]))+.10)}){
      float gap2=.01;vec2 delta;
      ${shelfFeet.map(([,a,b,c,d])=>` delta=q.xz-clamp(q.xz,vec2(${n(a)},${n(c)}),vec2(${n(b)},${n(d)}));gap2=min(gap2,dot(delta,delta));`).join('\n      ')}
      base*=1.-.13*(1.-smoothstep(0.,.095,sqrt(gap2)))*(1.-smoothstep(4.,7.,dist));
    }`:''
// 天井の直管は2.36mごとにu方向へ並ぶ。白い床からの照り返しと、硝子から入る昼の空を足す。
export const roomLight=`
uniform float captureFloor;
float lampOn(){return max(night,smoothstep(.022,.792,after));}
vec3 inShop(vec3 p){vec2 d=p.xz-vec2(${O});return vec3(dot(d,vec2(${A})),p.y,dot(d,vec2(${-A[1]},${A[0]})));}
vec3 turnIn(vec3 n){return vec3(dot(n.xz,vec2(${A})),n.y,dot(n.xz,vec2(${-A[1]},${A[0]})));}
float grain2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float soft2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain2(i),grain2(i+vec2(1.,0.)),f.x),mix(grain2(i+vec2(0.,1.)),grain2(i+1.),f.x),f.y);}
float tubeRow(float v){return (fract((v+13.7)/2.36+.5)-.5)*2.36;}
vec3 shopLight(vec3 q,vec3 m){
  float day=1.-lampOn();
  float face=exp(-max(0.,${n(front)}-q.z)*.42)*smoothstep(-8.6,-6.4,q.x),flank=exp(-max(0.,${n(R)}-q.x)*.46)*smoothstep(-14.6,-13.4,q.z);
  float low=1.-.70*smoothstep(1.2,5.,q.y);
  vec3 sky=vec3(.86,.94,1.04)*day*low*(.34*face*(.42+.58*max(0.,m.z))+.22*flank*(.42+.58*max(0.,m.x)));
  float s=tubeRow(q.z),pool=exp(-s*s*1.2),under=1.-.38*smoothstep(3.1,5.2,q.y),high=smoothstep(3.3,4.6,q.y);
  // 棚の間や台の下は、直管の光が届きにくい。
  // 壁ぎわは直管の列の端より外で、光が少し弱い。
  float ends=1.-.08*(exp(-max(0.,q.z-(${n(back)}))*.8)+exp(-max(0.,q.x-(${n(L)}))*.8));
  vec3 lamp=vec3(1.,.985,.945)*under*ends*((.55+.13*pool)*(.20+.80*max(0.,m.y))+.50*(1.-abs(m.y)));
  // 直管の光は天井へも回る。会期写真4枚で、梁と屋根は白い壁の半分ほどの明るさ。
  float up=max(0.,-m.y)*(.34+.14*high)*exp(-max(0.,q.y-.4)*.13)+.15+.10*smoothstep(0.,1.2,q.y)*(1.-smoothstep(3.4,5.8,q.y))+.20*high;
  // 仕切り壁の上を回る直管は、壁の上のほうを明るくする。奥がいちばん強い。
  float wash=.19*exp(-max(0.,q.z-(${n(back)}))*2.)+.08*exp(-max(0.,q.x-(${n(L)}))*2.)*step(q.y,3.4)+.05*exp(-max(0.,${n(front)}-q.z)*2.)*step(q.x,-6.9);
  wash*=exp(-abs(q.y-3.35)*2.)*(1.-.6*abs(m.y));
  return sky+lamp+vec3(1.,.985,.955)*(up+wash);
}
// 昼の広場から硝子ごしに見る店内は、外の明るさに比べて暗く、奥ほど沈む。内覧02 と大日本印刷01 の外装と店内の比から。
// 入ると元の明るさになる。屋根下の通路からは、東客02 のとおり店内と同じ明るさ。
// 側面の硝子からも、店の間の通路の光が入る。硝子に近いほど明るく、正面から奥の枠ほど弱い。角の手前2.5mは窓の絵と筋交いの陰。
// 値は、2枚の写真で側面から0.7m以内と店の中ほどを比べて決めた（奥行き3〜8m で 0.7〜0.9 と 0.4〜0.6）。
float besideGlass(vec3 q){
  float deep=max(0.,${n(front)}-q.z);
  return .9*exp(-max(0.,${n(R)}-q.x)*.46-deep*.045)*smoothstep(0.,2.5,deep)*smoothstep(-14.6,-13.4,q.z)*(1.-.70*smoothstep(1.2,5.,q.y));
}
float fromPlaza(vec3 q){
  float away=smoothstep(-1.,2.5,inShop(cameraPosition).z-${n(front)})*(1.-lampOn());
  return 1.-away*(.36+.31*smoothstep(0.,20.,${n(front)}-q.z))*(1.-besideGlass(q));
}
// 店の外を向く看板、板壁、窓の絵。昼は空と日、夜は看板下の投光器。
vec3 outLight(vec3 q,vec3 n){
  vec3 d=vec3(.80,.84,.90)*(.74+.14*n.y)+vec3(1.12,1.,.84)*.62*sat(dot(sun,n));
  if(q.x>${n(R-.02)}&&q.y<3.6)d*=.74;
  float board=step(4.2,q.y)*exp(-(q.y-4.2)*.24),guide=step(q.x,-6.7)*step(q.y,3.4)*exp(-(3.3-q.y)*.26);
  return mix(d,vec3(1.,.93,.82)*(.17+.86*max(board,guide)),lampOn());
}
bool outer(vec3 q){return q.z>${n(front-.005)}||q.x>${n(R+.005)};}
float rim(float d,float blur){return smoothstep(-blur*1.6-.02,blur*1.6+.02,d);}
// 床や硝子に映る、直管の列と窓の明るさ。
vec3 shopMirror(vec3 q,vec3 r,float blur){
  vec3 seen=vec3(.30,.29,.27);
  float day=1.-lampOn();
  if(r.y>.02){
    vec3 h=q+r*(${n(lightY)}-q.y)/r.y;
    float d=tubeRow(h.z),k=exp(mix(6.8,1.2,blur)),w=mix(3.6,.62,blur);
    seen+=vec3(1.,.99,.95)*exp(-d*d*k)*w*rim(h.x+19.8,blur)*rim(-2.2-h.x,blur)*rim(h.z+14.8,blur)*rim(6.9-h.z,blur);
  }
  if(r.z>.02){vec3 h=q+r*(${n(front)}-q.z)/r.z;seen+=vec3(.78,.88,1.)*day*.8*rim(3.1-h.y,blur)*rim(h.x-(${n(glazed[0])}),blur)*rim(${n(glazed[1])}-h.x,blur);}
  if(r.x>.02){vec3 h=q+r*(${n(R)}-q.x)/r.x;seen+=vec3(.76,.85,.95)*day*.55*rim(3.1-h.y,blur)*rim(h.z-(${n(side[0])}),blur)*rim(${n(side[1])}-h.z,blur);}
  if(r.x<-.02||r.z<-.02){float a=r.x<-.02?(${n(L)}-q.x)/r.x:1e4,b=r.z<-.02?(${n(back)}-q.z)/r.z:1e4;vec3 h=q+r*min(a,b);seen+=vec3(.52,.53,.55)*rim(3.2-h.y,blur)*rim(h.y-.9,blur);}
  return seen;
}
`
// 床に近い棚、塔、菓子の台の映り。x は濃さ、y は映った所の高さ。会期写真3枚で、映る床は映らない床より4〜9%暗く、わずかに色が付く。
const goodsSeen=`
vec2 pick(vec2 a,vec2 b){return b.x>a.x?b:a;}
vec2 slab(vec3 q,vec3 r,vec4 b,float h){
  vec2 d=vec2(abs(r.x)<.0001?.0001:r.x,abs(r.z)<.0001?.0001:r.z),a=(b.xz-q.xz)/d,c=(b.yw-q.xz)/d,lo=min(a,c),hi=max(a,c);
  float s=max(lo.x,lo.y),e=min(hi.x,hi.y);
  if(s<0.||e<s)return vec2(0.);
  float y=q.y+r.y*s,k=.15+.08*s;
  return vec2(smoothstep(0.,.3+.08*s,e-s)*(1.-smoothstep(h-k,h+k,y)),y);
}
vec4 goodsSeen(vec3 q,vec3 r){
  vec2 c=vec2(0.);${mirrored}
  return vec4(mix(vec3(.74,.75,.76),vec3(.52,.43,.42),smoothstep(.08,.20,c.y)),c.x);
}`
const bodyFrag=varying+air+roomLight+goodsSeen+`
varying vec4 mark;
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
  float kind=floor(mark.x+.5),dist=length(cameraPosition-P),fine=1.-smoothstep(7.,30.,dist);
  vec3 q=inShop(P),m=turnIn(n),ray=turnIn(reflect(-view,n)),base=col,extra=vec3(0.);
  float gloss=mark.z,edge=pow(1.-sat(dot(n,view)),5.);
  if(kind==1.){
    // 白い樹脂の床。淡い斑と、磨いた面のにじんだ映り込み。
    float big=soft2(q.xz*.55),mid=soft2(q.xz*3.1+3.),small=soft2(q.xz*17.);
    base*=.955+.045*big+.030*(mid-.5)+.022*(small-.5)*fine;
    ${shelfShade}
    vec4 low=goodsSeen(q,ray);
    extra=(mix(shopMirror(q,ray,.62),low.rgb*.62,low.a)-.30)*(.085+.55*edge);
  }else if(kind==3.){
    float len=U.x*.9+floor(U.y/.21)*7.3,vein=soft2(vec2(len*1.4,U.y*46.)),wide=soft2(vec2(len*.5,U.y*9.));
    base*=1.+((vein-.5)*.20+(wide-.5)*.16)*fine;
    vec2 k=vec2(len*1.7,U.y*7.),i=floor(k);float s=grain2(i);vec2 d=fract(k)-.5-(vec2(grain2(i+3.),grain2(i+9.))-.5)*.5;
    base*=1.-.34*step(.90,s)*(1.-smoothstep(.04,.11,length(d*vec2(.6,1.))))*fine;
    extra=shopMirror(q,ray,1.)*.03*gloss;
  }else if(kind==4.){
    float h=abs(m.x)>.5?q.z:q.x,a=h/.063*6.2832,w=fwidth(a),k=1.-smoothstep(1.2,3.4,w);
    base*=1.+k*(.17*sin(a)+.10*sin(a*2.+.7));
  }else if(kind==5.){
    float a=fract(q.z/.30),w=fwidth(q.z/.30),k=1.-smoothstep(.35,.9,w);
    base*=mix(.92,.66+.40*smoothstep(.0,.06,a)*(1.-smoothstep(.70,.78,a)),k);
  }else if(kind==6.){
    extra=outer(q)?vec3(.5,.55,.6)*(1.-lampOn())*(.03+.24*edge):shopMirror(q,ray,.8)*(.03+.22*edge);
  }else if(kind==7.){
    vec2 t=vec2(q.x+q.z,q.y)*260.;float w=max(fwidth(t.x),fwidth(t.y));
    base*=1.+.07*(sin(t.x)*sin(t.y))*(1.-smoothstep(.7,2.4,w))+.05*(soft2(vec2(q.x+q.z,q.y)*7.)-.5);
  }else if(kind==8.){
    extra=shopMirror(q,ray,.22+.5*gloss)*base*.95+base*edge*.4;base*=.42;
  }else if(kind==9.){
    // 棚の奥や山の内側。上ほど光が入る。
    base*=.76+.20*soft2(q.xz*9.+q.y*7.);
  }else if(kind==10.){
    // 消えた画面。斜めほど強く映る（反射率 .012 から1へ。画面の値に合わせて 1/2.2 乗）。
    extra=shopMirror(q,ray,.3)*pow(.012+.988*edge,.4545);
  }else if(kind==11.){
    // 白い無地面。印刷面には掛けず、足元と入隅で照り返しを弱める。
    float corner=max(q.x-(${n(L)}),q.z-(${n(back)}));
    base*=1.-.09*(1.-smoothstep(.09,.36,q.y))-.06*(1.-smoothstep(.01,.24,corner));
    base*=1.+.018*fine*(soft2(vec2(q.x+q.z,q.y)*12.)-.5);
  }else if(kind>=12. && kind<=15. && abs(m.y)<.5){
    // DNP 会期レポート09。既存の白い天板の小口と、その直下の影。
    float nearView=1.-smoothstep(3.,7.,dist);
    if(kind<14.){
      float drop=(kind==12. ? .92 : .66)-q.y;
      base*=1.-nearView*(.21*(1.-smoothstep(0.,.065,drop))+.09*(1.-smoothstep(0.,.10,q.y)));
    }else{
      float drop=(kind==14. ? .95 : .69)-q.y;
      base*=1.+nearView*(.075*(1.-smoothstep(0.,.005,drop))-.12*smoothstep(.022,.030,drop));
    }
  }
  vec3 result;
  if(kind==2.)result=base*mix(mark.y*2.2,mark.y*2.4,lampOn());
  else{
    result=base*(outer(q)?outLight(q,n):shopLight(q,m))*mark.w+extra+base*mark.y*1.6;
    if(kind!=1.&&gloss>.01&&!outer(q))result+=shopMirror(q,ray,1.-gloss*.7)*gloss*(.05+.30*edge);
    if(!outer(q))result*=fromPlaza(q);
  }
  if(any(isnan(result)))result=vec3(0.);
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);
}`
// 印刷面。mark.y は自発光、mark.w は明るさ。
const printFrag=varying+air+roomLight+`
varying vec4 mark;uniform sampler2D ink;uniform float cut;
void main(){
  if(P.y<captureFloor)discard;
  vec4 t=texture2D(ink,U);
  if(t.a<cut)discard;
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
  vec3 q=inShop(P),m=turnIn(n),base=t.rgb/max(t.a,.004)*col;
  vec3 light=(outer(q)?outLight(q,n):shopLight(q,m))*mark.w;
  vec3 result=base*light+base*mark.y*mix(1.75,2.05,lampOn());
  if(!outer(q))result+=shopMirror(q,turnIn(reflect(-view,n)),.5)*mark.z*(.05+.5*pow(1.-sat(dot(n,view)),4.));
  if(!outer(q))result*=fromPlaza(q);
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.)*t.a,t.a);
}`
// 硝子の外側に映る物。位置は棟46の元の形から: 右の店の壁 u=7.2、左の棟の壁 u=-9.1、高さ4.2m の日除けの膜（sails に真上から見た覆い）。
// 色は、日中の内覧02 と大日本印刷01 で同じ面を読んだ値。日なたの当たり方は sun で変える。
const outside=`
uniform sampler2D sails;
float sailAt(vec2 p){vec2 k=(p-vec2(-10.,-18.))/vec2(18.,44.);return texture2D(sails,k).r*step(abs(k.x-.5),.5)*step(abs(k.y-.5),.5);}
// 店を背にして見る広場。協会の360°写真 East-063 の背面と、会場データの向きを合わせた。
// 正面の中央は高い物が無く、低い植栽と白い日よけの上はすぐ空。右の店の側の先（u 7〜29、v 84）に高さ5.5m の低い棟があり、さらに斜めの遠くは街並みが少し高い。
// 斜めの格子棟（三菱未来館）は、店の硝子からは右の店の壁に全部隠れるので、映さない。
vec3 plaza(vec3 q,vec3 r,vec3 sky,float day){
  float e=r.y/max(length(r.xz),.001),a=r.x/max(r.z,.02),far=smoothstep(.55,.9,a);
  vec3 c=mix(vec3(.46,.49,.48),sky,smoothstep(.035+.045*far,.085+.035*far,e));
  float mid=smoothstep(-.60,-.35,a)*(1.-smoothstep(.10,.22,a));
  c=mix(c,vec3(.71,.66,.69),.65*mid*smoothstep(.002,.010,e)*(1.-smoothstep(.030,.042,e)));
  c=mix(c,vec3(.31,.31,.29),.75*mid*(1.-smoothstep(.001,.010,e)));
  if(r.z>.05){vec3 h=q+r*(84.-q.z)/r.z;c=mix(c,vec3(.47,.43,.36),smoothstep(6.4,7.6,h.x)*(1.-smoothstep(28.4,29.6,h.x))*(1.-smoothstep(5.2,5.8,h.y)));}
  return mix(mix(vec3(.045,.045,.055),sky,smoothstep(.035,.085,r.y)),c,day);
}
vec3 outsideSeen(vec3 q,vec3 r,vec3 sky){
  float day=1.-lampOn(),t=1e4;
  vec3 seen=plaza(q,r,sky,day);
  if(r.x>.01){
    float s=(7.2-q.x)/r.x;vec3 h=q+r*s;
    if(h.z>-17.8&&h.z<14.7&&h.y<7.1&&h.y>0.){t=s;seen=mix(mix(vec3(.30,.24,.17),vec3(.10,.08,.06),smoothstep(3.1,3.5,h.y)),mix(vec3(.49,.38,.32),vec3(.55,.50,.50),smoothstep(3.1,3.5,h.y)),day);}
  }else if(r.x<-.01&&q.z>${n(front)}){
    float s=(-9.1-q.x)/r.x;vec3 h=q+r*s;
    if(h.z<25.6&&h.y<7.1&&h.y>0.){t=s;seen=mix(vec3(.12,.09,.06),vec3(.78,.62,.41)*(.62+.45*sat(turnIn(sun).x)),day);}
  }
  if(r.y>.01){
    float s=(4.2-q.y)/r.y;vec3 h=q+r*s;
    if(s<t)seen=mix(seen,mix(vec3(.15,.12,.09),mix(vec3(.66,.60,.51),vec3(.82,.74,.62),smoothstep(5.,9.,h.z)),day),sailAt(h.xz));
  }else if(r.y<-.01){
    float s=-q.y/r.y;vec3 h=q+r*s;
    if(s<t){float open=smoothstep(6.6,9.6,h.z);vec3 pave=mix(vec3(.62,.59,.58),vec3(.80,.78,.77)*(1.-.12*sailAt(h.xz)),open);seen=mix(mix(vec3(.10,.09,.08),vec3(.035,.035,.04),open),mix(pave,seen,smoothstep(46.,70.,h.z)),day);}
  }
  return seen;
}`
const paneFrag=varying+air+roomLight+outside+`
varying vec4 mark;
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
  vec3 ray=reflect(-view,n),q=inShop(P);float on=lampOn(),edge=pow(1.-sat(dot(n,view)),4.);
  vec3 cam=inShop(cameraPosition);bool within=cam.x<${n(R)}&&cam.z<${n(front)};
  vec3 env=within||mark.x>.5?shopMirror(q,turnIn(ray),.6)*.5:outsideSeen(q,turnIn(ray),atmosphere(ray)*mix(.74,.42,on));
  float r=(mix(within?.05:.16,.07,on)+.52*edge)*mark.y,a=r+(1.-r)*mark.z;
  vec3 result=mix(col*mix(.55,.5,on),env,sat(r/max(a,.001)));
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),a);
}`
export const materials=(light,ink,sails)=>{
 const uniforms={...light.uniforms},base={vertexShader:lightVert,vertexColors:true,side:T.DoubleSide}
 const solid=new T.ShaderMaterial({...base,uniforms,fragmentShader:bodyFrag})
 const print=new T.ShaderMaterial({...base,uniforms:{...light.uniforms,ink,cut:{value:.5}},fragmentShader:printFrag})
 const decal=new T.ShaderMaterial({...base,uniforms:{...light.uniforms,ink,cut:{value:.01}},fragmentShader:printFrag,transparent:true,depthWrite:false,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 const pane=new T.ShaderMaterial({...base,uniforms:{...light.uniforms,sails:{value:sails}},fragmentShader:paneFrag,transparent:true,depthWrite:false})
 for(const m of [decal,pane]){m.allowOverride=false;m.forceSinglePass=true}
 return {solid,print,decal,pane}
}
export const shaders={roomLight,bodyFrag,printFrag,paneFrag}
