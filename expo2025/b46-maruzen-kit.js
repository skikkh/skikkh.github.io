// 東ゲート店（MARUZEN JUNKUDO）の材質と室内の明るさ。形の部品と印刷面の割付は、右の店の部品をそのまま借りる。
import * as T from './lib/three.module.min.js'
import {varying,air} from './light.js'
import {A,O,L,R,front,back,leave,side,glazed,lightY} from './b46-maruzen-plan.js'
import {kit,geometry,sheet,paint,K,lightVert,surface,oval,limb,melt} from './daimaru-gate-kit.js'
export {kit,geometry,sheet,paint,K,surface,oval,limb,melt}
const n=v=>v.toFixed(4)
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
  float low=.30+.70*smoothstep(5.0,1.2,q.y);
  vec3 sky=vec3(.86,.94,1.04)*day*low*(.34*face*(.42+.58*max(0.,m.z))+.22*flank*(.42+.58*max(0.,m.x)));
  float s=tubeRow(q.z),pool=exp(-s*s*1.2),under=.20+.80*smoothstep(5.2,3.1,q.y);
  // 棚の間や台の下は、直管の光が届きにくい。
  vec3 lamp=vec3(1.,.985,.945)*under*((.55+.13*pool)*(.20+.80*max(0.,m.y))+.50*(1.-abs(m.y)));
  float up=max(0.,-m.y)*.34*exp(-max(0.,q.y-.4)*.13)+.15+.10*smoothstep(0.,1.2,q.y)*smoothstep(5.8,3.4,q.y);
  return sky+lamp+vec3(1.,.985,.955)*up;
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
const bodyFrag=varying+air+roomLight+`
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
    extra=(shopMirror(q,ray,.62)-.30)*(.085+.55*edge);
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
    base*=.60+.30*soft2(q.xz*9.+q.y*7.);
  }
  vec3 result;
  if(kind==2.)result=base*mix(mark.y*2.2,mark.y*2.4,lampOn());
  else{
    result=base*(outer(q)?outLight(q,n):shopLight(q,m))*mark.w+extra+base*mark.y*1.6;
    if(kind!=1.&&gloss>.01&&!outer(q))result+=shopMirror(q,ray,1.-gloss*.7)*gloss*(.05+.30*edge);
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
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.)*t.a,t.a);
}`
const paneFrag=varying+air+roomLight+`
varying vec4 mark;
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
  vec3 ray=reflect(-view,n),q=inShop(P);float on=lampOn(),edge=pow(1.-sat(dot(n,view)),4.);
  vec3 cam=inShop(cameraPosition);bool within=cam.x<${n(R)}&&cam.z<${n(front)};
  vec3 ground=mix(vec3(.30,.29,.28),vec3(.03,.03,.04),on);
  vec3 env=within||mark.x>.5?shopMirror(q,turnIn(ray),.6)*.5:mix(ground,atmosphere(ray)*mix(.74,.42,on),smoothstep(-.07,.13,ray.y));
  float r=(mix(within?.05:.16,.07,on)+.52*edge)*mark.y,a=r+(1.-r)*mark.z;
  vec3 result=mix(col*mix(.55,.5,on),env,sat(r/max(a,.001)));
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),a);
}`
export const materials=(light,ink)=>{
 const uniforms={...light.uniforms},base={vertexShader:lightVert,vertexColors:true,side:T.DoubleSide}
 const solid=new T.ShaderMaterial({...base,uniforms,fragmentShader:bodyFrag})
 const print=new T.ShaderMaterial({...base,uniforms:{...light.uniforms,ink,cut:{value:.5}},fragmentShader:printFrag})
 const decal=new T.ShaderMaterial({...base,uniforms:{...light.uniforms,ink,cut:{value:.01}},fragmentShader:printFrag,transparent:true,depthWrite:false,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 const pane=new T.ShaderMaterial({...base,uniforms,fragmentShader:paneFrag,transparent:true,depthWrite:false})
 for(const m of [decal,pane]){m.allowOverride=false;m.forceSinglePass=true}
 return {solid,print,decal,pane}
}
export const shaders={roomLight,bodyFrag,printFrag,paneFrag}
