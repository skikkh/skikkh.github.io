import * as T from './lib/three.module.min.js'
import {LAMP,SLAB} from './hall-x04-plan.js'
import {COLOR} from './hall-x04-idle.js'

// 床・天井・モノリス・回廊のLED面。会期中の記録映像の順に、模様の種類だけを描き直す。
// 元の映像そのものは使わない。絵柄の細部・動きの速さ・音との同期は推定。
const NOISE=`
varying vec2 st;
uniform float t;
uniform int act,next;
uniform float mixing;
float hash(vec2 p){
  vec3 q=fract(vec3(p.x,p.y,p.x)*.1031);
  q+=dot(q,vec3(q.y,q.z,q.x)+33.33);
  return fract((q.x+q.y)*q.z);
}
vec2 hash2(vec2 p){
  vec3 q=fract(vec3(p.x,p.y,p.x)*vec3(.1031,.1030,.0973));
  q+=dot(q,vec3(q.y,q.z,q.x)+33.33);
  return fract(vec2(q.x+q.y,q.x+q.z)*vec2(q.z,q.y));
}
float n1(float x){
  float i=floor(x),f=x-i;
  return mix(hash(vec2(i,7.3)),hash(vec2(i+1.,7.3)),f*f*(3.-2.*f));
}
float n2(vec2 p){
  vec2 i=floor(p),f=p-i;
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
float fbm(vec2 p){
  return .53*n2(p)+.27*n2(p*2.03+vec2(7.1,3.7))+.13*n2(p*4.11+vec2(1.9,9.2))+.07*n2(p*8.3+vec2(4.4,6.1));
}
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,c*p.y-s*p.x);}
// 最も近い核までの距離、境界までの距離、核の番号。
vec4 cells(vec2 p,float jitter){
  vec2 i=floor(p),f=p-i,near=vec2(0.),id=vec2(0.);
  float d=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 g=vec2(float(x),float(y)),r=g+.5+jitter*(hash2(i+g)-.5)-f;
    float a=dot(r,r);
    if(a<d){d=a;near=r;id=i+g;}
  }
  float e=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 g=vec2(float(x),float(y)),r=g+.5+jitter*(hash2(i+g)-.5)-f;
    vec2 k=r-near;
    float l=dot(k,k);
    if(l>.0001)e=min(e,dot(.5*(near+r),k)/sqrt(l));
  }
  return vec4(sqrt(d),e,id.x,id.y);
}
// 光る粒。size は粒の間隔（m）、fill は点く割合。
float grain(vec2 p,float size,float fill,float beat){
  vec2 q=p/size,i=floor(q),f=q-i;
  vec2 r=hash2(i+beat*17.);
  float a=hash(i*1.7+beat*31.);
  float k=.22+.26*hash(i+5.1);
  vec2 c=mix(vec2(k),vec2(1.-k),r);
  return step(a,fill)*(1.-smoothstep(k*.62,k,length(f-c)))*(.55+.45*hash(i+9.7));
}
// 波長のそろった波の重ね合わせ。しきい値で切ると迷路状の縞になる。
float maze(vec2 p,float k,float drift){
  float s=0.;
  vec2 w=p+vec2(n2(p*k*.085+vec2(drift*.3,3.)),n2(p*k*.085+vec2(8.,drift*.3)))*7./k;
  for(int i=0;i<7;i++){
    float a=float(i)*.8976+.31*sin(float(i)*4.1);
    s+=cos(k*(w.x*cos(a)+w.y*sin(a))+float(i*i)*1.7+drift*(.6+.2*float(i))+5.*n2(p*k*.05+float(i)*3.1));
  }
  return s*.3780;
}
vec3 ink(float h){
  // 竣工写真のLED面から拾った色の並び。
  if(h<.17)return vec3(1.,.86,.70);
  if(h<.30)return vec3(.98,.66,.52);
  if(h<.40)return vec3(.93,.25,.13);
  if(h<.58)return vec3(.33,.79,.82);
  if(h<.74)return vec3(.42,.74,.96);
  if(h<.83)return vec3(.56,.40,.80);
  if(h<.91)return vec3(.10,.24,.72);
  return vec3(.95,.96,1.);
}
// 等高線のように縮れて重なる細い線。途切れ方にむらがある。
float curl(vec2 p,float k){
  float f=fbm(p)*k+.6*n2(p*7.3),w=abs(fract(f)-.5);
  return smoothstep(.40,.47,w)*step(.34,n2(p*4.1+17.));
}
// 一方向に引き伸ばされた縞。明暗だけを返す。
float threads(float x){
  return .40*n1(x*9.)+.30*n1(x*27.+3.)+.20*n1(x*83.+11.)+.10*n1(x*190.+5.);
}
`
// 白黒の演出。どの面も同じ関数で、面ごとの向きと密度だけを変える。
const SHOW=`
float tooth(vec2 p,float k){vec2 g=abs(fract(p*k)-.5);return g.x+g.y;}
float scene(int m,vec2 p){
  float beat=floor(t*7.);
  if(m==1)return 1.;
  if(m==2){
    // 全面の細かい粒。濃淡の雲がゆっくり流れる。
    float f=smoothstep(.22,.72,fbm(p*.85+vec2(t*.05,-t*.03)));
    return max(max(grain(p,.030,.75*f+.08,mod(beat,64.)),grain(p+5.3,.019,.55*f+.05,mod(beat+9.,64.))),.9*grain(p*.5+2.,.030,.30*f,mod(floor(t*3.),64.)));
  }
  if(m==3){
    // 大きめの光の粒が群れになる。
    float f=smoothstep(.38,.66,fbm(p*.62+vec2(-t*.04,t*.06)));
    return max(max(grain(p+vec2(t*.04,0.),.075,.80*f,0.),grain(p-vec2(t*.03,0.),.042,.65*f+.04,1.)),grain(p,.024,.25,mod(beat,64.))*.6);
  }
  if(m==4){
    float f=smoothstep(.56,.76,fbm(p*.9+t*.02));
    return max(grain(p,.05,.05+.35*f,0.),grain(p+1.3,.028,.03,mod(beat,64.)));
  }
  if(m==5){
    // 粒の間に、白く抜けた楕円が浮かぶ。
    vec2 q=p*.86+vec2(t*.012,0.),i=floor(q);
    float r=.13+.15*hash(i+3.7);
    vec2 f=q-i-mix(vec2(r+.02),vec2(.98-r),hash2(i+1.9));
    float blob=step(hash(i),.60)*(1.-smoothstep(r-.02,r,length(f*vec2(1.,1.+.35*hash(i+6.)))));
    return max(blob,max(grain(p,.034,.42,mod(beat,64.)),grain(p+4.,.020,.30,mod(beat+5.,64.))));
  }
  if(m==6){
    // 白い細胞形に、黒い輪とかぎ形。
    vec4 f=cells(p*2.1+.4*vec2(fbm(p+t*.05)-.5,fbm(p+9.)-.5),.9);
    float id=hash(vec2(f.z,f.w)),body=smoothstep(.05,.075,f.y);
    float ring=smoothstep(.03,.05,abs(f.x-.24-.05*id))+step(.7,id);
    float hook=smoothstep(.02,.04,abs(length(f.x+vec2(id*.2-.1,.12))-.1));
    return body*min(1.,ring)*mix(1.,hook,step(id,.2));
  }
  if(m==7)return .30+.70*smoothstep(-.16,.12,maze(p,58.,t*.32));
  if(m==8){
    // 升目を白く抜き、ちぎれた黒い線を散らす。
    vec4 f=cells(p*vec2(1.1,4.6)+2.*vec2(fbm(p*1.7)-.5,fbm(p*1.3+3.)-.5),1.);
    float tear=smoothstep(.02,.06,f.y+.10*(n2(p*17.)-.35));
    vec2 g=abs(fract(p*17.)-.5);
    float dot_=1.-smoothstep(.30,.36,length(g)*(1.4-.8*n2(p*1.1+t*.1)));
    return mix(dot_*.85,tear,smoothstep(.44,.46,fbm(p*.62+floor(t*.5)*3.)));
  }
  if(m==9){
    // 床の中央の暗い穴を、同心の迷路が囲む。
    float r=length(p);
    float s=maze(p,46.,t*.25),c=cos(r*46.-t*1.6);
    float v=mix(c,s,smoothstep(.95,1.75,r+.3*(fbm(p*1.7)-.5)));
    return smoothstep(-.12,.14,v)*smoothstep(.40,.47,r);
  }
  if(m==10){
    float v=maze(p,40.,-t*.2);
    vec2 g=fract(turn(p,.785)*26.)-.5;
    float d=1.-smoothstep(.30+.12*v,.36+.12*v,length(g));
    return .28+.50*max(d,smoothstep(.1,.35,v));
  }
  if(m==11){
    // 光る細胞の輪郭。割れ目の中に小さな白い片。
    vec4 f=cells(p*1.35+vec2(t*.02,0.),.95),g=cells(p*6.2,.95);
    float big=1.-smoothstep(.008,.022,f.y),small=1.-smoothstep(.03,.07,g.y);
    float on=step(hash(vec2(f.z,f.w)),.62);
    float chip=step(hash(vec2(g.z,g.w)),.20)*smoothstep(.10,.13,g.y);
    float veil=.24*(1.-on)*step(.5,fract((p.x+p.y)*62.));
    return max(big,max(on*max(small*.62,chip),veil));
  }
  if(m==12){
    float a=p.y*24.+1.9*sin(p.x*1.5+t*.6)+2.2*(fbm(p*1.1+t*.05)-.5);
    float b=p.x*3.1+.4*(n2(p*.7)-.5);
    return max(1.-smoothstep(.07,.15,abs(fract(a)-.5)),.9*(1.-smoothstep(.012,.03,abs(fract(b)-.5))));
  }
  if(m==13){
    float f=smoothstep(.1,.75,sin(p.y*2.4+1.2*sin(p.x*.7+t*.3)-t*.5)+.6*(fbm(p*1.6)-.5));
    return max(grain(p,.032,.85*f,mod(beat,64.)),grain(p+2.,.020,.55*f+.02,mod(beat+3.,64.)));
  }
  if(m==14){
    float d=smoothstep(.02,.05,abs(tooth(p+vec2(0.,t*.03),1.25)-.5));
    float z=smoothstep(.05,.10,abs(fract(p.y*2.7+.42*abs(fract(p.x*1.9)-.5)*2.)-.5));
    float l=smoothstep(.035,.07,abs(fract(p.x*7.)-.5));
    return 1.-min(d,mix(z,l,step(.5,n2(floor(p*.8)+floor(t*.4)))));
  }
  if(m==15){
    float cut=step(.5,tooth(p+vec2(t*.03,0.),.82));
    return max(grain(p,.031,.80,mod(beat,64.)),grain(p+7.,.019,.6,mod(beat+3.,64.)))*cut;
  }
  if(m==16){
    float a=atan(p.y,p.x),r=length(p);
    float ray=smoothstep(.56,.66,threads(a*2.2+4.));
    float v=abs(fract(p.y*3.1+.35*sin(p.x*5.2+t*.7)+.2*sin(p.x*11.))-.5);
    return max(ray*smoothstep(.3,1.,r),1.-smoothstep(.03,.07,v));
  }
  if(m==17){
    vec4 f=cells(p*.95+vec2(0.,t*.015),.9);
    float cut=smoothstep(.10,.13,f.y);
    return max(grain(p,.031,.82,mod(beat,64.)),grain(p+7.,.019,.6,mod(beat+3.,64.)))*cut;
  }
  if(m==19){
    // 竣工写真の静かな状態。天井は淡い面の重なり、床はほぼ消灯、モノリスだけが白い。
#if defined(CEIL)
    vec4 f=cells(p*.62+.3*vec2(fbm(p*.7),fbm(p*.8+4.)),.95);
    return .60+.04*(hash(vec2(f.z,f.w))-.5)+.04*(fbm(p*1.3+t*.02)-.5);
#elif defined(SLAB)
    return 1.;
#elif defined(SIDE)
    return .30+.06*smoothstep(1.8,.2,p.y)+.03*(n2(p*.8)-.5);
#else
    return .37+.03*(fbm(p*1.1)-.5);
#endif
  }
#ifdef SLAB
  return 1.;
#else
  return 0.;
#endif
}
vec3 paint(int m,vec2 p){
  if(m==0){vec3 c=clamp(idle(p),0.,1.);return c*c*(.72+.28*c);}
#ifdef CEIL
  if(m!=9&&m!=16&&m!=19)p=vec2(3.7-p.y,p.x-2.9);
#endif
  float v=scene(m,p);
  vec3 c=v*v*mix(vec3(.93,.96,1.),vec3(1.),v)+vec3(.0012,.0016,.0022);
  // 面ごとの白の色味。天井と回廊はモノリスより青緑に寄る。
#if defined(CEIL)
  return c*vec3(.86,1.,1.03);
#elif defined(SIDE)
  return c*vec3(.80,.95,1.08);
#elif defined(FLOOR)
  return c*vec3(.93,1.,1.);
#else
  return c;
#endif
}
void main(){
  vec2 p=AREA;
  vec3 c=paint(act,p);
  if(mixing>.001){
    // 次の模様は、細かな升ごとに時間差で入れ替わる。
    float k=smoothstep(0.,1.,clamp(mixing*1.6-.6*hash(floor(p*3.4)),0.,1.));
    c=mix(c,paint(next,p),k);
  }
  gl_FragColor=vec4(c,1.);
}`

// 秒は記録映像の経過に合わせる。待機画面から始まり、白い光で終わる約9分40秒の一巡。
export const CYCLE=581
const LIST=[[0,0],[103,1],[118,2],[178,3],[222,4],[252,2],[313,5],[328,6],[356,7],[372,8],[386,9],[402,10],[416,11],[432,2],[447,12],[462,13],[477,14],[492,15],[507,16],[522,17],[537,18],[549,1],[566,19]]
const FADE=3.2
export function moment(seconds){
  const t=((seconds%CYCLE)+CYCLE)%CYCLE
  let i=LIST.length-1
  while(LIST[i][0]>t)i--
  const end=(LIST[i+1]||[CYCLE])[0],next=(LIST[i+1]||LIST[0])[1]
  const mix=Math.max(0,1-(end-t)/FADE),act=LIST[i][1]
  // 腕は模様のある間だけゆっくり動き、白い光の前に元の姿勢へ戻る。
  const ease=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)}
  return {t,act,next,mix,move:ease(4,26,t)*(1-ease(522,546,t))}
}

export function screens(renderer,mobile){
  const type=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')?T.HalfFloatType:T.UnsignedByteType
  const k=mobile?.5:1
  const spec={
    floor:[1408*k,1408*k,`(st-.5)*${(LAMP.floor*2).toFixed(4)}`],
    ceil:[1408*k,1408*k,`(st-.5)*${(LAMP.ceil*2).toFixed(4)}`],
    slab:[mobile?448:896,mobile?512:1024,`vec2((st.x-.5)*${SLAB.wide.toFixed(4)},st.y*${(SLAB.high-SLAB.low).toFixed(4)})`],
    side:[mobile?1536:3072,mobile?144:288,`vec2(st.x*25.09,st.y*2.25)`]
  }
  const scene=new T.Scene(),camera=new T.Camera(),plane=new T.Mesh(new T.PlaneGeometry(2,2))
  plane.frustumCulled=false;scene.add(plane)
  const common={t:{value:0},act:{value:0},next:{value:0},mixing:{value:0}},parts={}
  for(const [name,[w,h,area]] of Object.entries(spec)){
    const target=new T.WebGLRenderTarget(w,h,{type,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:mobile?4:8})
    target.texture.name='null²　'+name
    parts[name]={target,last:-9,key:'',material:new T.ShaderMaterial({
      defines:{AREA:area,[name.toUpperCase()]:1},uniforms:common,depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:NOISE+COLOR[name]+SHOW
    })}
  }
  const order=['floor','ceil','slab','side']
  let turn=0
  // 一度に描き直す面は最大二つ。白い光など動きのない場面では描き直さない。
  function draw(seconds,budget,rate){
    const m=moment(seconds),still=m.act===1&&m.mix===0
    // 待機画面と静かな状態は動きが遅い。描き直しは毎秒約8回で足りる。
    if((m.act===0||m.act===19)&&m.mix===0)rate=Math.max(rate,.12)
    common.act.value=m.act;common.next.value=m.next;common.mixing.value=m.mix;common.t.value=m.t
    const key=still?'白':'動'
    const due=[]
    for(let i=0;i<4;i++){
      const q=parts[order[(turn+i)%4]]
      if(q.key!==key||(!still&&Math.abs(seconds-q.last)>=rate))due.push(q)
    }
    if(!due.length)return m
    const before=renderer.getRenderTarget()
    try{
      for(const q of due.slice(0,due.some(q=>q.last<-1)?4:budget)){
        plane.material=q.material
        renderer.setRenderTarget(q.target);renderer.render(scene,camera)
        q.last=seconds;q.key=key;turn++
      }
    }finally{renderer.setRenderTarget(before)}
    return m
  }
  const first=plane.material
  return {
    draw,textures:Object.fromEntries(order.map(n=>[n,parts[n].target.texture])),
    dispose(){
      first.dispose();plane.geometry.dispose()
      for(const n of order){parts[n].target.dispose();parts[n].material.dispose()}
    }
  }
}
