// 大阪のれんめぐりの館内の光と材質。色は会期中の写真の見え方に合わせ、模様は計算で作る。画像は字と図の版面だけに使う。
// 頂点の uv.x が材質の種別、uv.y がその量。面の作り方は既存の西市場の館内と同じ部品を使う。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {world} from './market-west-visit-plan.js'
import {float} from './hall-n03-plan.js'
export const Q={matte:0,floor:1,wave:2,wood:3,glow:4,metal:6,cloth:7,panel:10,deck:11,gloss:14,pack:19,washi:30,foil:31,stripe:32,food:33,mesh:34}
const O=world(0,0,0),E=world(1,0,0),W=world(0,0,1),v=a=>a.map(x=>x.toFixed(7))
const frame=`
uniform float captureFloor,within;
const vec2 ORG=vec2(${v([O[0],O[2]])}),ES=vec2(${v([E[0]-O[0],E[2]-O[2]])}),ET=vec2(${v([W[0]-O[0],W[2]-O[2]])});
float grain(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.,1.)),f.x),f.y);}
float seam(float x,float w){float a=abs(fract(x)-.5),e=max(.0005,fwidth(x));return smoothstep(.5-w-e,.5-w+e*.2,a)*min(1.,w*3./e+.12);}
float hollow(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
// 南の窓からの距離。東の棟は t=-21.43、中央は t=-27.01、折返しの窓は s=-18.65。
float windows(vec2 q){return q.x>-18.65?max(0.,q.y+21.43):min(max(0.,q.y+27.01),q.y<-21.4?max(0.,-18.65-q.x):99.);}
// 会場は落とした電球色、店の中は白く明るい。昼は窓際だけ空の光が入り、数mで消える。
vec3 indoor(vec2 q,float h,vec3 n){
  float ns=dot(n.xz,ES),nt=dot(n.xz,ET),deep=windows(q);
  float evening=max(night,after),day=(1.-evening)*(1.-.62*dusk);
  float stall=max(max((1.-smoothstep(-56.3,-55.2,q.x)),smoothstep(-14.8,-13.7,q.x)*step(-16.2,q.y)*step(q.y,.6)),max(smoothstep(3.9,5.,q.y),(1.-smoothstep(-27.1,-26.1,q.y))*step(q.x,-36.9)));
  // 台の上と手前の床は、店先のスポットライトで明るい。
  float front=max(max(exp(-abs(q.x+55.)*.62),exp(-abs(q.x+15.)*.62)*step(-17.,q.y)),max(exp(-abs(q.y-3.6)*.62),exp(-abs(q.y+26.)*.62)*step(q.x,-36.)));
  float lamp=.54+.07*evening+.24*front+.10*hollow(q,vec2(-17.,-.4),vec2(3.6,4.))+.12*hollow(q,vec2(-49.4,-17.2),vec2(4.6,3.6));
  lamp=mix(lamp,.92,stall);
  vec3 tint=mix(vec3(1.,.925,.80),vec3(1.,.985,.95),stall);
  vec3 lit=tint*lamp*(.80+.26*max(0.,n.y)+.05*abs(ns)+.06*abs(nt)-.10*max(0.,-n.y));
  // 天井の裏は照らされない。
  lit*=1.-.46*smoothstep(3.7,4.4,h)*(1.-stall*.4);
  // ねぶたの赤みを帯びた光。
  lit+=vec3(.30,.145,.05)*hollow(q,vec2(${v(float.c)}),vec2(6.2,5.4))*(1.-.5*smoothstep(3.6,4.6,h));
  vec3 sky=mix(vec3(.93,.985,1.05),vec3(1.12,.86,.64),dusk);
  lit+=sky*day*exp(-deep*.34)*(.20+.34*max(0.,n.y)+.34*max(0.,-nt)+.10*abs(ns))*(1.-.55*smoothstep(2.6,3.4,h));
  // 外から見る時。昼は外の明るさに目が慣れて暗く沈み、夜は灯りが勝つ。
  return lit*mix(mix(.74,1.10,evening),1.,max(within,1.-smoothstep(.1,.7,deep)));
}
`
const start=`
  if(P.y<captureFloor)discard;
  vec2 d0=P.xz-ORG;vec2 q=vec2(dot(d0,ES),dot(d0,ET));
  float h=P.y,far=distance(P,cameraPosition);
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
`
const surface=start+`
  float kind=floor(U.x+.5),amt=U.y;
  vec2 nq=vec2(dot(n.xz,ES),dot(n.xz,ET));
  float run=q.x*-nq.y+q.y*nq.x;
  vec3 base=col,add=vec3(0.);
  float shine=0.;
  if(kind==1.){
    // 磨いた土間。ゆるい斑、細かな骨材、伸縮目地。
    float f=soft(q*1.3)*.5+soft(q*5.3+3.)*.3+soft(q*27.)*.2;
    base*=.80+.33*f;base*=1.-.10*smoothstep(.60,.82,soft(q*.43+4.));
    base*=1.-.20*max(seam(q.x/4.5+.21,.0013),seam(q.y/5.4+.30,.0011));shine=.13;
  }else if(kind==2.){
    float w=run/max(.02,amt)*6.28318,a=1.-smoothstep(.25,.9,fwidth(w)*.32);
    base*=.90+.13*sin(w)*a;shine=.12;
  }else if(kind==3.){
    vec2 b=abs(n.y)>.5?(amt>.5?q.yx:q):(amt>.5?vec2(h,run):vec2(run,h));
    float r=soft(vec2(b.x*2.1,b.y*34.))*.55+soft(vec2(b.x*7.,b.y*130.))*.45;
    base*=.82+.30*r;base*=1.-.08*soft(vec2(b.x*.8,b.y*9.));shine=.05;
  }else if(kind==4.){
    add=base*amt;base=vec3(0.);
  }else if(kind==6.){
    vec3 ray=reflect(-eye,n);float u=ray.y;
    base*=.62+.42*smoothstep(-.3,.9,u)+.30*pow(sat(1.-abs(u-.35)*2.6),3.);shine=.12;
  }else if(kind==7.){
    base*=.86+.22*soft(vec2(run,h)*61.+q*17.);
  }else if(kind==10.){
    base*=1.-.18*seam(run/max(.1,amt)+.5,.006);base*=.97+.05*soft(vec2(run*3.,h*1.4));shine=.05;
  }else if(kind==11.){
    // 上階の床のデッキプレート。山と谷に、下の灯りが筋になって映る。
    float w=q.x/.30,a=1.-smoothstep(.2,.8,fwidth(w)),u=abs(fract(w)-.5);
    base*=mix(.86,.62+.60*smoothstep(.16,.24,u)-.30*smoothstep(.40,.47,u),a);base*=.88+.18*soft(q*vec2(3.,.35));
  }else if(kind==14.){
    vec3 ray=reflect(-eye,n);shine=.20;add=vec3(1.,.98,.93)*.08*smoothstep(.55,.95,ray.y);
  }else if(kind==19.){
    // 棚の品物・箱。amt は下端0・上端1。文字は入れない。
    float id=grain(floor(col.rg*173.+col.b*61.)),w=fwidth(amt)*1.2+.004,lo=.22+.22*id;
    base=mix(base,mix(vec3(.95,.93,.88),col,.25),smoothstep(lo-w,lo+w,amt)*(1.-smoothstep(lo+.34-w,lo+.34+w,amt))*.7);
    base*=.95+.07*grain(floor(q*23.));shine=.10;
  }else if(kind==30.){
    // 和紙の灯籠。内側の電球で明るく、針金の骨と張り継ぎが細い線になる。amt は明るさ。
    vec2 b=abs(n.y)>.72?q/.27:vec2(run,h)/.27;
    float wire=max(seam(b.x+.5+.12*sin(b.y*1.9),.022),seam(b.y+.5+.12*sin(b.x*1.7),.022))*(1.-smoothstep(9.,20.,far));
    float blot=soft(vec2(run,h)*3.1+q*1.3)*.6+soft(vec2(run,h)*9.)*.4;
    add=base*(.70+.36*blot)*amt*(.80+.24*abs(dot(n,eye)));add*=1.-.52*wire;add*=mix(.90,1.06,max(night,after));base=vec3(0.);
  }else if(kind==31.){
    // 銀色の断熱材を巻いた風道。
    vec2 b=vec2(q.x*7.3+h*5.1,q.y*7.3-h*4.3);float c=soft(b)*.6+soft(b*2.7)*.4;
    base*=.55+.95*c*c+.25*smoothstep(.74,.92,c);shine=.2;
  }else if(kind==32.){
    // 縦縞。amt は縞の間隔。白と頂点の色を交互に置く。
    float w=run/max(.05,amt),e=fwidth(w);base=mix(vec3(.90,.86,.79),col,smoothstep(.25-e,.25+e,abs(fract(w)-.5)));
  }else if(kind==33.){
    // 料理の焼き色。amt は斑の細かさ。
    float f=soft(vec2(run,h)*amt+q*amt*.6)*.6+soft(vec2(run,h)*amt*2.9)*.4;
    add=mix(base*.52,mix(base*1.12,vec3(1.,.80,.44),.25),smoothstep(.24,.74,f))*(.82+.2*max(night,after));base=vec3(0.);
  }else if(kind==34.){
    // 黒い金網。
    vec2 b=vec2(run,h)/max(.02,amt);float e=max(fwidth(b.x),fwidth(b.y)),w=max(seam(b.x+.5,.06),seam(b.y+.5,.06));if(w<.18&&e<.6)discard;
  }
  vec3 light=indoor(q,h,n);
  light*=1.-.20*exp(-max(0.,h-.02)*6.)*(1.-abs(n.y));
  vec3 result=base*light+add*(kind==4.?mix(.88,1.,max(within,max(night,after))):1.);
  result+=light*shine*pow(1.-sat(dot(n,eye)),4.);
`
export function materials(light){
  const cue={within:{value:0}}
  const make=(body,extra={},options={})=>new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms,...cue,...extra},fragmentShader:varying+air+frame+(extra.sheet?'uniform sampler2D sheet;\n':'')+'void main(){\n'+body+'\n}',...options})
  return {cue,
    solid:()=>make(surface+'  gl_FragColor=vec4(haze(max(result,vec3(0.)),P),1.);',{},{vertexColors:true}),
    // 南の窓と戸のガラス。昼に外から見ると空を薄く映し、館内からと夜は透ける。
    glass:()=>{const m=make(start+`
  float f=pow(1.-abs(dot(n,eye)),4.),day=(1.-max(night,after))*(1.-.5*dusk);
  vec3 ray=reflect(-eye,n);ray.y=abs(ray.y);
  vec3 sky=atmosphere(normalize(ray+vec3(0.,.02,0.)));
  float mirror=mix(mix(.04,.12,day),mix(.05,.028,day),within)+f*mix(.55,.38,within);
  vec3 tint=mix(vec3(.60,.70,.72)*mix(.25,1.,day),sky,.72)*mix(1.,.55,within*day);
  gl_FragColor=vec4(haze(tint*col,P),clamp(mirror+U.y,0.,.92));`,{},{vertexColors:true,transparent:true,depthWrite:false});m.forceSinglePass=true;return m},
    // 字と図。col.r は自発光の割合、col.g は明るさ、col.b は片面だけの印。
    print:tex=>make(start+`
  vec4 s=texture2D(sheet,U);
  if(s.a<.03||col.b>.5&&dot(toolNormal,cameraPosition-P)<0.)discard;
  vec3 c=s.rgb/max(s.a,.001)*mix(indoor(q,h,n)*1.04,vec3(mix(.88,1.,max(within,max(night,after)))),col.r)*(col.g*2.);
  gl_FragColor=vec4(haze(c,P),s.a);`,{sheet:{value:tex}},{vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    shade:()=>make(`
  if(P.y<captureFloor)discard;
  vec2 b=abs(U*2.-1.);float a=(1.-smoothstep(.40,1.,b.x))*(1.-smoothstep(.40,1.,b.y));
  gl_FragColor=vec4(vec3(.03,.028,.025),a*col.r);`,{},{vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  }
}
