import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {batch} from './scenery.js'
import {incandescent,channel} from './fixtures.js'
const V=(...a)=>new T.Vector3(...a)
const width=27.0511,height=10.0835
// 映像の再配布はしない。現場の色・切替と、宮殿、日月五峰図、波などのモチーフを使った独自の発光プログラム。
const cinema=`
uniform float sequence;
uniform vec3 koreaFlux[3];
uniform sampler2D glyphs;
uniform float captureFloor;
float rnd(vec2 p){
  vec3 r=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);
}
float lattice(vec2 p){
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(rnd(a),rnd(a+vec2(1,0)),b.x),mix(rnd(a+vec2(0,1)),rnd(a+1.),b.x),b.y);
}
float bandK(float r,float s){float x=r/max(.0001,s);return 1./(1.+x*x);}
float cutK(float x,float w){return 1.-smoothstep(-w,w,x);}
vec3 shineK(float r,vec3 tint,float w){return tint*(bandK(r,w)+.16*bandK(r,w*6.));}
vec3 starsK(vec2 p,float t){
  vec2 uv=p*vec2(132.,96.);
  float n=rnd(floor(uv)),d=length(fract(uv)-.5);
  return vec3(.62,.78,1.2)*step(.912,n)*bandK(d,.081)*(.45+.38*sin(n*657.+t*.88));
}
// 曲線の瓦屋根、垂木の先端、梁下の細かな斗栱と、柱間の格子を別の高さで描く
vec3 eaveK(vec2 p,float scale,vec3 c,float t){
  p/=scale;
  float x=abs(p.x),r=pow(min(x*1.84,1.),3.),b=.067*r;
  if(x<.414&&p.y<.006&&p.y>-.142){
    vec2 pane=p*vec2(8.471,19.);
    float post=abs(fract(pane.x+.5)-.5);
    float grid=step(.147,fract(pane.x*8.))*step(.085,fract(pane.y*2.));
    vec3 glass=vec3(1.,.419,.139)*(.79+.188*sin(floor(pane.x)*17.4+t*.56));
    c=mix(vec3(.38,.043,.015),glass*(.644+.57*grid),smoothstep(.052,.076,post));
    c*=.426+.613*smoothstep(-.11,-.07,p.y);
    c*=.073+.947*(1.-smoothstep(.058,.136,abs(fract(.5+pane.x)-.5))*.326);
    c+=vec3(.966,.609,.285)*pow(sat(grid*(.24+.791*bandK(p.y+.095,.016))),4.)*bandK(x,.253);
    if(abs(p.y+.084)<.004||abs(p.y+.052)<.004)c*=.392;
    if(abs(p.y+.133)<.007)c*=.212;
    c+=shineK(post-.072,vec3(.78,.235,.041),.009);
    c+=shineK(p.y+.127,vec3(.821,.447,.063),.0037);
  }
  if(x<.479&&p.y>b-.05&&p.y<b-.014){
    vec2 tooth=fract(vec2(p.x*57.,(p.y-b)*81.));
    c=vec3(.215,.029,.018)+vec3(.82,.438,.128)*step(.362,tooth.x)*step(.29,tooth.y);
    c+=vec3(.04,.191,.107)*step(.41,fract(p.x*91.));
  }
  float roof=p.y-b;
  float pitch=.129+.021*smoothstep(.05,.41,x)-.026*r;
  float edge=.557-.157*smoothstep(.0,pitch,roof);
  if(roof>-.014&&roof<pitch&&x<edge){
    float tile=abs(fract((p.x/(1.-roof*2.))*127.)-.5);
    c=vec3(.004,.039,.216)*(.718+sat(roof*9.))*(.32+1.046*bandK(tile,.107));
    c+=shineK(roof-.004,vec3(.086,.441,.983),.006);
    c+=shineK(roof-pitch,vec3(.57,.718,1.),.0035);
  }
  if(x<.563)c+=shineK(roof+.014,vec3(1.,.346,.085),.0038);
  return c;
}
vec3 palaceK(vec2 p,float t){
  p*=1.-.018*sin(t*.563);
  vec3 c=vec3(.003,.007,.068)*(.68+.7*lattice(p*4.+t*.01))+starsK(p,t);
  c+=vec3(.022,.046,.22)*bandK(p.y-.178-.086*sin(p.x*3.+t*.056),.115)*lattice(p*vec2(5.,14.)+t*.012);
  for(int i=-2;i<3;i++){
    float index=float(i),x=p.x-.351*index;
    float d=length(vec2(x*.97,(p.y+.456)*.436));
    float k=.378-.04*abs(index)-d+.007*sin(x*32.+index+t*.41);
    if(k>-.031){
      c=mix(c,vec3(.007,.036,.237)*(.431+1.6*smoothstep(-.02,.09,k)),smoothstep(-.031,-.009,k));
      c+=shineK(k+.004,vec3(.13,.738,1.8),.013)+shineK(k-.048,vec3(1.7,1.392,1.54),.014);
      c+=shineK(k-.087,vec3(.412,.054,.197),.0038);
    }
  }
  vec2 d=p-vec2(sign(p.x)*.87,.281);
  float a=length(d);
  vec3 glow=p.x>0.?vec3(1.7,.072,.293):vec3(.018,.648,1.57);
  c+=glow*bandK(a-.091,.028)+vec3(1.412,1.338,1.214)*cutK(a-.105,.007)*(.31+.77*lattice(35.*d)+.29*lattice(81.*d));
  for(int j=0;j<3;j++){
    float x=abs(p.x)+.056*float(j)-.017*sin(.421*t);
    float z=1.-.21*float(j);
    vec2 h=vec2(x,p.y)/z;
    float grain=lattice(h*157.)*.62+lattice(h*39.)*.346+.072*lattice(h*341.);
    float hills=grain*.126+lattice(h*17.)*.129;
    float slope=1.0-1.37*abs(x-1.271);
    float upper=p.y-.974*slope+.874-hills+float(j)*.261;
    if(upper<.04&&x>.703){
      vec3 pine=vec3(.009,.179,.107)*(.224+2.4*grain)*mix(1.,.22,float(j)*.32);
      pine+=vec3(.186,.393,.341)*smoothstep(.448,.781,grain);
      pine+=shineK(upper,vec3(.163,.457,.662),.0049);
      if(upper<-.03&&x>1.09&&abs(fract(h.x*13.+.38*sin(4.*p.y))-.5)<.044)pine*=.071;
      c=mix(c,pine,cutK(upper,.006));
    }
  }
  if(p.y<-.312)c=vec3(.212,.036,.009)+vec3(.714,.152,.026)*step(.242,fract(p.x*13.))*step(.092,fract(p.y*18.));
  if(p.y<-.267)c+=shineK(p.y+.31,vec3(.037,.213,1.15),.02);
  if(abs(p.x)<.574&&p.y<-.21)c*=.157;
  vec2 palace=p+vec2(-.017,.114);
  c=eaveK(palace+vec2(0.,.141),1.31,c,t);
  c=eaveK(palace-vec2(0.,.128),1.107,c,t);
  if(p.y<-.395&&abs(p.x)<.651){
    vec2 rail=vec2(p.x*49.,p.y*22.);
    float bars=max(step(.791,fract(rail.x)),step(.787,fract(rail.y)));
    c=mix(c,vec3(.318,.044,.012),bars);
    c+=.318*vec3(.72,.148,.01)*step(.958,fract(rail.y));
  }
  if(p.y<-.45)c=mix(c,vec3(.118,.122,.181),.82);
  return c;
}
vec3 oceanK(vec2 p,float t){
  p.y+=.081*sin(p.x*1.89+t*.31);
  float g=abs(p.y)+.045;
  vec2 ray=vec2(p.x/g,1./g);
  vec2 q=ray*vec2(.479,.863)-vec2(t*.824,t*.38);
  float v=lattice(q)+.381*lattice(q*4.+t*.431)+.191*lattice(q*9.);
  vec3 c=mix(vec3(.012,.072,.212),vec3(.007,.71,.876),smoothstep(.118,.973,v));
  c+=vec3(.779,1.,1.208)*smoothstep(.94,1.237,v)*1.267;
  if(p.y>.003)c=mix(vec3(1.26,1.442,1.38),vec3(.061,.438,1.2),sat(p.y*2.664))+.231*pow(v,3.);
  return c+shineK(p.y,vec3(.841,.915,.636),.019);
}
vec3 cityK(vec2 p,float t){
  vec3 c=mix(vec3(.63,1.243,1.888),vec3(.023,.123,.259),sat(p.y*1.72));
  for(int j=0;j<4;j++){
    float i=float(j),u=p.x*(13.-i*2.5)+t*.063*i;
    float a=rnd(vec2(floor(u),i));
    float h=-.21-.072*i+.345*a+.362*bandK(p.x,.246);
    if(p.y<h&&fract(u)>.087){
      float lit=step(.349,rnd(vec2(floor(u*7.),floor(p.y*73.))));
      float line=step(.193,fract(p.y*73.))*step(.25,fract(u*7.));
      c=mix(vec3(.071,.156,.289),vec3(.12,.681,.923),a*.78)*(.6+.41*line)+line*lit*vec3(.533,.412,.269);
      c+=shineK(p.y-h,vec3(.18,.77,1.26),.0021);
    }
  }
  return c;
}
vec3 streamK(vec2 p,float t,bool pink){
  float r=length(p),phi=atan(p.y,p.x);
  vec3 c=starsK(p,t)*.37+vec3(.002,.006,.029);
  for(int i=0;i<5;i++){
    float a=float(i)*.362;
    float pulse=sin(t*.413+r*4.+2.*phi+a+.148*sin(17.*phi-t*.97));
    float blade=.5+.5*sin(6.*phi-r*(5.6+a)*2.+pulse*.75+t*.81);
    float band=bandK(pulse*.321+r-.664-a*.131,.043);
    vec3 hue=mix(vec3(.014,.592,1.35),vec3(.446,.009,.75),a*.51);
    if(pink)hue=mix(vec3(1.732,.484,.782),vec3(.415,.03,.636),blade);
    c+=hue*(.136+.747*blade*blade)*band+.293*pow(blade,18.)*band;
  }
  return c+vec3(.744,.961,1.24)*bandK(r,.073);
}
vec3 tideK(vec2 p,float t){
  vec3 c=starsK(p,t)+vec3(.034,.031,.123);
  vec2 q=p*vec2(1.,1.97);
  float m=length(q);
  float r=abs(q.x)-.82+q.y*.15;
  float a=lattice(q*vec2(1.3,2.6)+t*.16);
  c+=shineK(m-.652-.041*a,vec3(.963,.372,.11),.023);
  c+=vec3(1.14,.371,.113)*cutK(m-.604,.032)*(.72+.28*a);
  for(int j=0;j<4;j++){
    float k=float(j),x=p.x*2.14+k*.87;
    float ridge=lattice(vec2(x,.31*k))+.41*lattice(vec2(3.*x,.131*k));
    float f=p.y+.21+.128*k-.255*ridge;
    c=mix(vec3(.008,.014,.048)*(.77+.28*k),c,smoothstep(-.009,.013,f));
    c+=shineK(f,vec3(.981,.124,.021),.0032);
  }
  return c;
}
vec3 ledgerK(vec2 p,float t){
  float rate=t*.035;
  vec2 f=p*vec2(3.1,4.3)+vec2(rate*.274,.125*cos(rate));
  vec2 uv=fract(f);
  float lum=rnd(floor(f)),x=lum*.221*sin(rate+14.*lum);
  float sheet=smoothstep(.02,.04,min(uv.x,uv.y))*step(max(uv.x,uv.y),.969);
  vec3 shadow=vec3(.11,.13,.16)*(.51+.49*lattice(p*9.));
  vec3 panel=mix(vec3(.209,.083,.028),vec3(1.,.975,.934),sat(lum+.35+x));
  return mix(shadow,panel*(.478+.483*uv.x+.148*sin(uv.y*18.)),sheet);
}
vec3 imageK(vec2 p,float t){
  vec3 c=vec3(0.);
  if(t>663.4||t>132.&&t<151.||t>393.&&t<419.||t>533.&&t<553.){
    float type=texture2D(glyphs,vec2(U.x,U.y/3.+.666666)).r;
    c=mix(vec3(1.292,1.274,1.191),vec3(.066,.087,.136),type);
  }else if(t>571.6&&t<584.||t>238.&&t<257.){
    c=palaceK(p,t);
  }else if(t>606.5&&t<623.||t>57.&&t<84.||t>650.&&t<657.){
    c=oceanK(p,t);
  }else if(t>553.&&t<564.5||t>586.&&t<593.){
    c=tideK(p,t);
  }else if(t>347.&&t<393.||t>84.&&t<124.||t>598.&&t<606.5||t>657.&&t<663.4){
    c=cityK(p,t);
  }else if(t>151.&&t<173.||t>419.&&t<533.){
    c=ledgerK(p,t);
  }else if(t>173.&&t<189.||t>257.&&t<275.){
    float offset=t>251.?0.:.333333;
    vec2 pos=vec2(U.x,U.y/3.+offset);
    float type=texture2D(glyphs,pos).r,relief=texture2D(glyphs,pos+vec2(.008,.004)).r;
    c=vec3(.025,.063,.091)+starsK(p,t);
    c=eaveK(p-vec2(.0,.369),2.59,c,t);
    c=mix(c,vec3(.908,.128,.015),relief);
    c=mix(c,vec3(1.571,1.057,.458),type);
  }else{
    c=streamK(p,t,t>189.&&t<238.);
  }
  vec3 ramp=mix(mix(koreaFlux[0],koreaFlux[1],smoothstep(.106,.49,U.x)),koreaFlux[2],smoothstep(.49,.893,U.x));
  // 各区画で記録された三刺激値に従って露光量と色相の時間変化を合わせる。
  float mean=dot(ramp,vec3(.253,.647,.1));
  c*=clamp((ramp+.196)/(mean+.196),.236,1.94)*(.465+.87*sqrt(mean));
  return mix(c,ramp,.111);
}
void main(){
  if(P.y<captureFloor)discard;
  vec2 pixel=U*vec2(2700.,1000.),fw=fwidth(pixel);
  vec2 p=(U-.5)*vec2(2.7,1.);
  float t=sequence;
  vec3 value=imageK(p,t);
  vec2 grid=fract(pixel)-.5;
  float cell=1.246-1.009*smoothstep(.368,.524,length(grid));
  float mask=mix(cell,1.,smoothstep(.107,.673,max(fw.x,fw.y)));
  vec2 board=pixel*.02;
  vec2 line=min(fract(board),1.-fract(board));
  vec2 len=abs(fwidth(board));
  vec2 joint=(1.-smoothstep(vec2(.0),len+.0026,line))*.0028/(len+.003);
  float grazing=abs(dot(normalize(cameraPosition-P),vec3(.49722,0.,-.86762)));
  value*=mask*(1.-max(joint.x,joint.y))*(.22+.78*sqrt(grazing));
  value*=mix(1.23,.916,max(night,after));
  value+=mix(vec3(.093,.108,.126),vec3(.005,.007,.013),max(night,after));
  gl_FragColor=vec4(haze(value,P),1.);
}`
function typeSheet(){
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=2280
  const c=canvas.getContext('2d')
  c.fillStyle='#000';c.fillRect(0,0,2048,2280)
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
  function line(label,y,font){c.font='bold '+font+'px sans-serif';c.fillText(label,1024,y)}
  line('KOREA',344,122);line('EXPO 2025',453,63)
  line('안녕하세요',1149,298);line('대한민국',1900,303)
  const t=new T.CanvasTexture(canvas)
  t.anisotropy=4
  return t
}
export async function seasons(scene,light,letters){
  const rows=await fetch('model/seasons.json').then(r=>r.json())
  const group=new T.Group()
  group.name='韓国館・四季'
  group.position.set(160.42825,0,-244.49483)
  group.rotation.y=Math.atan2(.4972223,-.8676232)
  scene.add(group)
  group.visible=false
  const led=light.uniforms.koreaFlux.value,sequence=wrap(575.)
  const screen=new T.ShaderMaterial({vertexShader:vert,fragmentShader:varying+air+cinema,
    uniforms:{...light.uniforms,glyphs:wrap(typeSheet()),sequence},side:T.FrontSide})
  const wall=new T.Mesh(new T.PlaneGeometry(width,height),screen)
  wall.position.set(width*.5,1.40801+height*.5,0)
  wall.name='正面の発光盤'
  group.add(wall)
  const ink=light.material(5,null,[.026,.03,.034])
  const finish=light.material(10,null,[1,1,1])
  const edge=batch(group,finish),strips=batch(group,incandescent(light,[1,.908,.772],1.93))
  const type=channel(group,letters,light)
  // PLATEAU の短辺外側の二面を置換。背後にあるトラスと内装はそのまま残す。
  function split(meshes){
    let cut=0
    for(const m of meshes){
      if(m.userData.label!=='3-4-0')continue
      const g=m.geometry,a=g.attributes.position,idx=g.index.array,out=[]
      for(let n=0;n<idx.length;n+=3){
        let part=true
        for(let i=n;i<n+3;i++){
          const j=idx[i],x=a.getX(j)-160.42825,z=a.getZ(j)+244.49483
          if(Math.abs(x*.4972223-z*.8676232)>.007||a.getY(j)<1.398||-.8676232*x-.4972223*z<-.01||-.8676232*x-.4972223*z>width+.01){part=false;break}
        }
        if(part)cut++
        else out.push(idx[n],idx[n+1],idx[n+2])
      }
      g.setIndex(out)
    }
    if(cut!==2)throw new Error('韓国館の発光盤の境界が一致しません '+cut)
    group.visible=true
  }
  const silver=0xcccbc4,body=0x3b4045
  for(const y of [1.395,11.503])edge(width*.5,y,-.112,width+.038,.026,.237,body)
  for(const sign of [-1,1]){
    const x=sign>0?width:0
    edge(x+sign*.011,6.452,-.115,.021,10.089,.245,body)
    const u=x+sign*.074
    const bar=sign>0?-7.89:-6.939
    type('KOREA',V(u,sign>0?9.225:9.118,bar),V(sign,0,0),6.526,sign>0?1.49:1.422,.065,ink)
    edge(u,11.466,-41.495,.094,.097,81.04,silver)
    strips(u+sign*.031,11.41,-41.495,.067,.036,81.028,0xfffbe9)
    for(let j=0;j<41;j++)edge(u,11.399,-1.055-j*2.02,.079,.046,.028,body)
  }
  type('KOREA',V(20.178,9.093,-82.063),V(0,0,-1),6.577,1.48,.065,ink)
  for(let j=0;j<27;j++){
    const x=width*(j+.5)/27
    strips(x,1.374,-.113,.988,.021,.043,0xffdfa3)
    edge(x+.496,1.374,-.113,.013,.021,.077,body)
  }
  edge.add();strips.add()
  group.updateMatrixWorld(true)
  for(let i=0;i<3;i++){
    const start=group.localToWorld(V(i*width/3,1.33,-.083))
    const end=group.localToWorld(V((i+1)*width/3,1.33,-.083))
    light.rig.line(start.toArray(),end.toArray(),[1.322,1.035,.66],4.63,1.05,.922,[.133,-1,-.231])
  }
  function update(seconds,hi){
    group.visible=hi
    if(!hi)return
    const t=40.96+((seconds+526.54)%645.08)
    sequence.value=t
    let j=1
    while(j<rows.length-1&&rows[j][0]<t)j++
    const a=rows[j-1],b=rows[j]
    let k=T.MathUtils.clamp((t-a[0])/(b[0]-a[0]),0,1)
    k=k*k*(3-2*k)
    for(let i=0;i<3;i++){
      const p=1+i*3
      const mix=n=>(a[n]+k*(b[n]-a[n]))/255
      led[i].set(mix(p),mix(p+1),mix(p+2))
    }
  }
  return {split,update}
}
