import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
import * as T from './lib/three.module.min.js'

// 参照映像 LXO5Bsqhz1E の 4.68–27.87 秒。二枚を上下に配置し、
// キューブ・木部への間接光も同じフレームの縮小段階を参照する。
export const first=4.68,last=27.87
export function sampleTime(seconds){
  const span=last-first
  const t=(seconds%span+span)%span
  return first+(span-t<1e-9?0:t)
}

// 紋章の二十一本の光線と三稜。小さいサインと画面で共用。
export const insignia=`
float stripeLine(float d,float width,float aa){
  return clamp((width-abs(d))/aa+.5,0.,1.)*min(1.,2.*width/aa);
}
vec3 emblem(vec2 p,float purple){
  float rad=length(p),aa=clamp(fwidth(rad),.001,.16);
  float phi=atan(p.x,p.y+.00001);
  float angle=mod(phi,1.04719755)-.52359878;
  float edge=rad*cos(angle);
  float w=mod(phi,2.0943951)-1.04719755;
  float arm=rad*sin(w);
  float outer=stripeLine(edge-.828,.039,aa);
  float y=stripeLine(arm,.039,aa)*(1.-smoothstep(.82,.82+aa,edge));
  float tick=floor(w/.26179939+.5);
  float d=rad*sin(w-.26179939*tick);
  float rays=stripeLine(d,.011+.011*(1.-step(.1,abs(abs(tick)-4.))),aa)
     *smoothstep(.151,.263,rad)*(1.-smoothstep(.644,.729,edge));
  vec3 colored=mix(vec3(1.),vec3(1.,.09,.142),1.-step(.1,abs(abs(tick)-2.)));
  colored=mix(colored,mix(vec3(.57,.131,1.),vec3(1.),sat(rad+.182)),purple);
  return max(vec3(max(y,outer)),rays*colored);
}
float star(vec2 q,float aa){
  float a=abs(mod(atan(q.x,q.y+.00001)+.62831853,1.25663706)-.62831853);
  float edge=length(q)*(cos(a)+3.07768354*sin(a));
  return 1.-smoothstep(1.-aa,1.+aa,edge);
}
// f は旗の左上を原点とした幅と高さの比率。小旗も同じ6・5交互の9列。
vec3 banner(vec2 f){
  float stripe=f.y*13.;
  float aa=clamp(fwidth(stripe),.008,.88);
  float red=smoothstep(-aa,aa,.5-abs(mod(stripe+.5,2.)-1.));
  vec3 c=mix(vec3(.955,.968,1.),vec3(.863,.022,.097),red);
  vec2 a=vec2(f.x*30.,stripe*1.428571);
  float row=floor(a.y+.5);
  vec2 q=vec2(mod(a.x+1.-mod(row,2.),2.)-1.,row-a.y);
  float dotAA=clamp(length(fwidth(a))*2.55,.005,1.);
  float dots=star(q*vec2(2.054,2.162),dotAA);
  dots*=step(.5,row)*step(row,9.)*step(.49,a.x)*step(a.x,11.51);
  if(a.x<12.&&a.y<10.)c=mix(vec3(.019,.154,.484),vec3(1.),dots);
  return c;
}`

// 英字は文字組みだけを生成。外部画像・映像・フォントのダウンロードはしない。
function type(){
  const c=document.createElement('canvas')
  c.width=1024;c.height=512
  const ctx=pen(c.getContext('2d'),inkLetters)
  ctx.fillStyle='white'
  function line(text,font,y,h){
    ctx.font=font
    const pitch=1006/text.length
    for(let i=0;i<text.length;i++){
      const a=ctx.measureText(text[i])
      if(!a.width||text[i]===' ')continue
      ctx.save()
      const factor=text[i]==='I'?.334:.86
      ctx.translate(9+pitch*(i+.5-.5*factor),y)
      ctx.scale(pitch*factor/(a.actualBoundingBoxRight+a.actualBoundingBoxLeft),h/(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent))
      ctx.fillText(text[i],a.actualBoundingBoxLeft,0)
      ctx.restore()
    }
  }
  line('USA','900 280px Arial Black, Arial, sans-serif',258,240)
  line('PAVILION','bold 152px Arial, sans-serif',398,96)
  line('EXPO 2025 OSAKA','bold 98px Arial, sans-serif',504,64)
  const result=new T.CanvasTexture(c)
  result.anisotropy=4
  return result
}
const paint=`
varying vec2 st;
uniform sampler2D letters,seeds;
uniform float moment,mode;
float sat(float x){return clamp(x,0.,1.);}
`+insignia+`
vec4 randoms(vec2 id){return textureLod(seeds,(mod(id,256.)+.5)/256.,0.);}
float noise2(vec2 p){
  vec2 t=fract(p);
  return textureLod(seeds,(floor(p)+t*t*(3.-2.*t)+.5)/256.,0.).r;
}
float clouds(vec2 p){
  float n=0.,w=.509;
  for(int i=0;i<6;i++){
    n+=noise2(p)*w;
    p=mat2(1.638,1.247,-1.247,1.638)*p+vec2(7.62,51.7);
    w*=.502;
  }
  return n;
}
vec3 azure(vec2 uv,float side){
  vec3 c=mix(vec3(.014,.176,.397),vec3(.016,.384,.719),uv.y);
  c+=vec3(.003,.009,.012)*sin(21.*uv.y-2.*uv.x);
  vec2 p=vec2((uv.x-.164)*3.892*(-side),uv.y-.593);
  if(abs(p.x)<.217&&abs(p.y)<.217)c+=emblem(p/.202,0.)*1.65;
  vec2 a=vec2(p.x/.374+.5,(uv.y-.127)/.242);
  if(all(lessThan(abs(a-.5),vec2(.5)))){
    float text=textureLod(letters,a,2.).a*smoothstep(.002,.015,min(a.y,1.-a.y));
    c=mix(c,a.y>.18&&a.y<.436?vec3(1.44,.167,.138):vec3(1.76),text);
  }
  if(uv.x>.284){
    float line=0.;
    for(int i=0;i<39;i++){
      float k=float(i)/38.;
      float u=.329+.492*k+.041*sin(7.*k)+.027*sin(15.*k)+.008*sin(87.*k);
      float x=u+.254*(1.-exp(-uv.y*3.5))-.029*k*sin(uv.y*6.1);
      line+=stripeLine(x-uv.x,.00062+.00042*k,max(.0005,fwidth(x-uv.x)))*(.43+.49*k);
    }
    c+=vec3(.438,.724,.86)*min(1.,line);
  }
  return c;
}
vec3 stars(vec2 p,float scale,float reach){
  vec2 t=p*scale;
  vec4 v=randoms(floor(t));
  vec2 r=fract(t)-.5+(v.xy-.5)*.65;
  float rr=dot(r,r);
  float b=pow(v.z,8.)*reach;
  vec3 col=mix(vec3(.13,.62,1.),vec3(1.,.253,.063),smoothstep(.38,.68,v.w));
  return b*(exp(-rr*91.)*col*.65+exp(-rr*1148.)*(col+.96)*1.74);
}
vec3 nebula(vec2 p){
  float t=moment-18.62;
  float rust=smoothstep(25.43,27.87,moment);
  p=p*(1.-.013*t)+vec2(.032,-.014)*t;
  vec2 q=p*2.1+vec2(73.8,43.71);
  float haze=clouds(q);
  float a=clouds(q*1.872+2.01*haze);
  float dust=clouds(q*4.54+3.*a);
  float fire=smoothstep(.17,.93,.44+.68*p.y+(haze-.5)*1.57+(a-.5)*.811);
  vec3 c=mix(vec3(.013,.128,.331),vec3(.951,.402,.08),fire)*(.263+.95*dust);
  c+=vec3(.148,.262,.26)*a;
  float glow=smoothstep(.47,.954,.24*a+.76*haze+.27*abs(dust-.5));
  vec3 cloud=mix(vec3(.123,.026,.076),vec3(.94,.223,.061),glow*1.32);
  cloud+=vec3(.94,1.,.871)*glow*glow*(.69+.97*dust);
  c=mix(c,cloud,rust);
  c+=stars(p,133.,2.19)+stars(p,76.,2.41)+stars(p,31.,2.95)+stars(p,13.,3.);
  return c;
}
vec3 planet(vec2 p,float side){
  bool left=side<0.;
  float zoom=smoothstep(7.02,13.84,moment);
  float bands=smoothstep(7.02,9.22,moment);
  float opening=smoothstep(13.84,16.28,moment);
  float r=mix(2.27,1.197,zoom);
  p.x-=mix(.121,-.193,zoom);
  if(left){
    r=mix(2.64,1.36,smoothstep(7.02,16.28,moment));
    p.y-=mix(-1.89,.794,smoothstep(7.02,16.28,moment));
    p.x+=.073;
    p=mat2(.983,.184,-.184,.983)*p;
  }else{
    p=mat2(.993,-.117,.117,.993)*p;
    p.y-=.044;
  }
  vec3 c=vec3(.008,.011,.022)+stars(p,6.7,.84);
  vec2 n=p/r;
  float f=dot(n,n);
  float edge=sqrt(max(0.,1.-f));
  float phase=.014*moment;
  float rings=length(vec2(n.x,n.y*2.51));
  if(f<1.){
    vec2 q=vec2(atan(n.x,edge)+phase,n.y+edge*.024);
    float zone=clouds(q*vec2(4.,29.));
    float gas=clouds(q*vec2(.68,11.)+.026*zone);
    float storm=clouds(q*vec2(1.51,17.)+vec2(zone*.04,zone*.62));
    float shadow=smoothstep(-.34,.52,n.x+.404*edge);
    c=mix(vec3(.718,.212,.102),vec3(.916,.77,.841),gas*.92+.283*storm);
    c=mix(vec3(.684,.356,.135)+.35*zone,c,bands);
    c+=.132*sin(q.y*22.+1.8*storm)+.099*(zone-.5);
    c*=.023+.977*shadow;
    if(left){
      c=mix(vec3(.849,.222,.123)*(.57+.54*edge+.164*zone),mix(vec3(.865,.578,.656),vec3(.24,.426,.533),smoothstep(-.66,.37,n.y+zone*.25)),zoom);
      c*=.261+.739*sat(edge+max(n.x,0.)*.35);
    }
  }
  if(left&&rings>1.165&&rings<2.29&&(f>=1.||n.y<0.)){
    float bands=.68+.21*noise2(vec2(rings*138.,0.))+.09*cos(rings*44.);
    float gap=smoothstep(.012,.035,abs(rings-1.864));
    c=mix(c,vec3(.827,.601,.687)*bands,gap*opening*smoothstep(1.165,1.49,rings)*(1.-smoothstep(1.908,2.08,rings)));
  }
  return c;
}
void main(){
  float side=st.y<.5?-1.:1.;
  vec2 uv=vec2(st.x,fract(st.y*2.));
  vec2 p=(uv-.5)*vec2(-3.892*side,1.);
  vec3 c;
  if(mode>1.5){
    float bend=uv.x*18.-uv.y*2.;
    vec2 f=vec2(.047+uv.x*.96+.012*sin(bend),.232+(1.-uv.y)*.446+.019*sin(bend)+.016*sin(7.*uv.x));
    c=banner(f)*(.828+.151*cos(bend)+.051*sin(2.*bend));
  }else if(mode>.5)c=azure(uv,side);
  else if(moment<17.45)c=planet(p,side);
  else c=nebula(p+vec2(3.73*side,0.));
  gl_FragColor=vec4(c,1.);
}`
export function screens(renderer,mobile){
  const scene=new T.Scene(),cam=new T.Camera()
  const data=new Uint8Array(256*256*4)
  let seed=47
  for(let i=0;i<data.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    data[i]=seed>>>24
  }
  const seeds=new T.DataTexture(data,256,256)
  seeds.minFilter=seeds.magFilter=T.LinearFilter
  seeds.wrapS=seeds.wrapT=T.RepeatWrapping
  seeds.needsUpdate=true
  const rt=new T.WebGLRenderTarget(mobile?896:1536,mobile?460:790,{
    depthBuffer:false,minFilter:T.LinearMipMapLinearFilter,generateMipmaps:true,anisotropy:4
  })
  const uniforms={moment:{value:0},mode:{value:-1},seeds:{value:seeds},letters:{value:type()}}
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 st; void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader:paint
  }))
  plane.frustumCulled=false
  scene.add(plane)
  let lastTime=-Infinity
  function draw(seconds,mode,dist){
    if(mode===uniforms.mode.value&&(mode!==0||dist>160||Math.abs(lastTime-seconds)<(dist>60?.12:mobile?.061:.04)))return
    uniforms.moment.value=sampleTime(seconds)
    uniforms.mode.value=mode
    lastTime=seconds
    const previous=renderer.getRenderTarget()
    try{renderer.setRenderTarget(rt);renderer.render(scene,cam)}
    finally{renderer.setRenderTarget(previous)}
  }
  return {draw,texture:rt.texture}
}
