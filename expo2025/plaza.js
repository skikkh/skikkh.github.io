import {redCore} from './fixed-glints.js'
import {noonFlow} from './noon.js'
import {velocity} from './flight.js'
import * as T from './lib/three.module.min.js'
import {air,wrap} from './light.js'
import {angle,waterY,floorPlan,nozzles,frontBoxes} from './basin-layout.js'
import {batch} from './scenery.js'
const V=(...a)=>new T.Vector3(...a)
const deck=(x,h,off)=>V(x,h,202+.292*x-off)
let seed=723
function rand(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}
export function plaza(scene,light,mobile){
  const steel=batch(scene,light.material(5,null,[1,1,1]))
  const seats=batch(scene,light.material(3,null,[1.35,1.31,1.26]))
  const posts=batch(scene,light.material(5,null,[1,1,1]),new T.CylinderGeometry(.5,.5,1,16))
  const silver=0xb6bbbd,grey=0x576269
  for(const x of [-183,-166,-149,-132,-115,-98,-81,-64,-47,-30,-13,4,21,38,55,72]){
    for(let i=0;i<7;i++){
      let p=deck(x,.13+i*.198,3.2+i*1.14)
      seats(p.x,p.y,p.z,16.9,.27,1.19,0xf1ede5,-.284)
      steel(p.x,p.y*.5-.12,p.z,16.92,p.y,1.1,0x706355,-.284)
    }
    for(const side of [-1,1]){
      let p=deck(x+side*7.52,0,11)
      posts(p.x,1.3,p.z,.115,2.6,.115,silver)
      let q=deck(x+side*7.52,0,3)
      steel.bar(q.clone().add(V(0,1,0)),p.clone().add(V(0,2.54,0)),.071,silver)
      posts(q.x,.5,q.z,.105,1,.105,silver)
    }
  }
  // 航空写真の噴射盤と前列の黒い筐体。140m弱の格子を門の位置で二分する。
  const source=[],params=[],layout=[],locations=[],fields=[],N=nozzles.length
  for(const [u,v] of frontBoxes){
    const [x,z]=floorPlan(u,v)
    steel(x,waterY+.62,z,2.46,1.36,1.52,0x17191c,-angle)
  }
  for(const side of [-1,1]){
    const [x,z]=floorPlan(side*7.37,0)
    steel(x,waterY+.052,z,2.36,.298,3.62,0x5a5d62,-angle)
  }
  for(let i=0;i<N;i++){
    const {x,z,u,row}=nozzles[i]
    posts(x,waterY+.017,z,.341,.137,.341,0x2e333b)
    posts(x,waterY+.093,z,.097,.081,.097,0x6a7379)
    const code=[(i+.5)/N,1.-(u+64.77)/129.,(row-1)/13]
    locations.push(x,waterY+.131,z)
    fields.push(...code)
    const samples=mobile?178:354
    for(let t=0;t<samples;t++){
      source.push(x,waterY+.131,z)
      const a=rand()*Math.PI*2,r=Math.sqrt(rand())
      params.push((t+rand())/samples,Math.cos(a)*r,Math.sin(a)*r,rand())
      layout.push(...code)
    }
  }
  steel.add();posts.add();seats.add()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(source,3))
  geo.setAttribute('params',new T.Float32BufferAttribute(params,4))
  geo.setAttribute('field',new T.Float32BufferAttribute(layout,3))
  const uniforms={...light.uniforms,pixelHeight:wrap(850),mode:wrap(0),sections:wrap(null),emit:wrap(null),ledCore:wrap(null),score:wrap(null),impulse:wrap(null),duration:wrap(1)}
  // 噴流は放出時刻の水圧から自由落下させ、上昇する芯と風に流れる飛沫に分ける
  const flow=`
    attribute vec3 field;
    uniform float time,pixelHeight,mode,duration,night;
    uniform sampler2D score,sections,ledCore;
    ${velocity}
    varying float alpha;varying vec3 P,led;
    varying vec3 details;
    void jet(vec3 origin,float age,vec3 offset,float side){
      float t=time-age;
      float h=0.,low=0.;
      led=vec3(.94,.99,1.);
      if(mode>.5&&mode<1.5){
        ${noonFlow}
      }else if(mode>1.5&&mode<2.5){
        vec4 live=texture2D(score,vec2(field.x,.5));
        h=live.a*18.;
        if(time>701.697&&time<709.798)live.rgb=texture2D(ledCore,vec2(field.x,.5)).rgb;
        led=pow(live.rgb,vec3(1.54));
        led*=.47+.35*smoothstep(.1,4.2,h);
      }
      float finish=step(1344.,time)*step(1.5,mode);
      led*=mix(vec3(1.),vec3(.74,.85,1.28),finish);
      // 同じ滴は一度だけ放出する。照明の変化や次の噴射で既存の軌道を動かさない。
      float v0=mode>.5&&mode<2.5?released(t):0.;
      float speed=v0*(.956+.044*offset.z);
      float y=age*(speed-4.905*age);
      float sourceHeight=h;
      float f=min(1.5,age*4.905/max(.1,speed));
      float spread=.027+age*(.105+.335*f);
      vec3 band=vec3(0.);
      float visibleWidth=0.,crest=0.,tipWidth=0.,tipWeight=0.;
      #ifndef IMPACT
      if(mode>1.5&&mode<2.5){
        float v=clamp((y/max(.1,h)-.1)/.79,0.,1.);
        vec4 sampleBand=texture2D(sections,vec2(field.x,(.5+4.*v)/6.));
        // 直噴の見かけの上端だけを引き上げる。元の5断面の標高は固定する。
        vec3 tip=texture2D(sections,vec2(field.x,5.5/6.)).rgb;
        h+=18.*tip.r;
        tipWidth=2.55*tip.g;
        tipWeight=tip.b*smoothstep(.72,.89,y/max(.1,h));
        crest=sampleBand.a;
        band=sampleBand.rgb;
        band.rg/=max(.001,band.b);
        visibleWidth=band.r*.63;
        spread=mix(spread,visibleWidth*(.61+.73*f),band.b*.71);
        spread=mix(spread,tipWidth*(.61+.73*f),tipWeight*.71);
      }
      #endif
      vec3 p=origin;
      p.y+=y;
      p.xz+=offset.xy*spread;
      // 液柱、破砕後の飛沫、着水部を同じカメラ座標で評価する
      if(mode>1.5)led*=.78*exp(-.132*max(y,0.))+.57*exp(-1.7*max(y,0.))+.118;
      float width=(.052+spread*.72)*max(.5,1.-f*.33)*(1.+.17*finish);
      if(mode>1.5&&mode<2.5){
        vec3 hue=led/max(.032,max(led.r,max(led.g,led.b)));
        float heightWeight=smoothstep(0.,.24,y/max(.1,sourceHeight));
        float delta=pow(band.g,1.16);
        vec3 core=hue*(.072+delta*1.84);
        led=mix(led*(.84+.36*heightWeight),core,band.b*.92);
        width=mix(width,visibleWidth*.904,band.b);
        width=mix(width,tipWidth*.904,tipWeight);
      }
      p.xz+=vec2(viewMatrix[0][0],viewMatrix[2][0])*width*side;
      details=vec3(side,f,h);
      P=p;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      alpha=smoothstep(.04,.385,h)*smoothstep(.48,1.84,v0)*smoothstep(-.12,.19,y+.11);
      if(low>0.)alpha*=smoothstep(low-.05,low+.11,y);
      // 照明が上端にしか届かない時でも水面に達するまでは飛行を続ける。
      #ifndef IMPACT
        alpha*=1.-smoothstep(h+.16,h+.85+.34*spread,y);
      #endif
      #ifdef STREAM
        if(mode>1.5){
          // 上段にも計測断面があるときは、上昇流の芯を頂点まで残す。
          float stream=1.-smoothstep(.45,.76,f);
          alpha*=(.915-.255*smoothstep(.16,.53,f))*mix(stream,1.-smoothstep(.5,1.,f),crest);
        }else alpha*=(.89-.76*smoothstep(.0,.53,f))*(1.-smoothstep(.28,.74,f));
      #else
        float radius=mode<1.5?.119+.226*spread:(.074+.155*spread)*(1.+.17*finish);
        // 円形の粒子は半径の半分で半値になる。上方の実測幅に合わせて投影する。
        // 頂点付近で飛沫が重なるので、鉛直速度の比で見かけの密度を補正する。
        if(crest>0.&&((time>=50.&&time<105.)||(time>=940.&&time<1010.))){
          alpha*=mix(1.,abs(1.-2.*min(f,1.)),crest);
        }
        radius=mix(radius,max(radius,visibleWidth),crest*smoothstep(0.,.5,f));
        radius=mix(radius,tipWidth,tipWeight);
        gl_PointSize=clamp(pixelHeight*projectionMatrix[1][1]*radius/gl_Position.w,1.32,51.);
        alpha*=mix(.73-.57*f,.73*(1.-smoothstep(.5,1.,f)),crest)*(mode>1.5?clamp(3.93/sqrt(max(.5,v0)),1.,1.84):1.075);
        if(alpha<.001)gl_Position=vec4(-3.,-3.,-3.,1.);
      #endif
    }`
  const spray=air+`
    varying float alpha;varying vec3 P,led,details;
    uniform float mode;
    float grain(vec2 p){
      if(mode<1.5)return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
      vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    void main(){
      float noise=grain(gl_FragCoord.xy+P.xz*6.);
      float f=details.y;
      vec3 color=mix(led,vec3(1.,.87,.706),dusk*(1.-night));
      color*=.91+noise*.21;
      if(night>.5){
        color+=vec3(.005,.006,.009);
        color*=.86+.42*noise;
      }
      #ifdef STREAM
        float a=alpha*(1.-smoothstep(.13,1.,abs(details.x)))*(.86+.28*noise);
        color+=night*.24*led*exp(-abs(details.x)*4.);
      #else
        float l=length(gl_PointCoord-.5);
        float a=alpha*(1.-smoothstep(.0,.5,l))*(.61+.73*noise);
      #endif
      // 夜の噴流は濃い霧でも後方の光を遮りきらない。発光と消散の係数を分ける。
      float attenuation=mix(1.,.29,night);
      vec3 emission=mix(haze(color,P),color,night*.963);
      gl_FragColor=vec4(emission*a*mix(1.,.53,night),a*attenuation);
    }`
  const jets=new T.Points(geo,new T.ShaderMaterial({uniforms,transparent:true,premultipliedAlpha:true,depthWrite:false,
    vertexShader:flow+`attribute vec4 params;void main(){
      float age=mod(time+params.x*4.18,4.18);
      jet(position,age,params.yzw,0.);
    }`,fragmentShader:spray}))
  const shell=new T.InstancedBufferGeometry()
  shell.copy(new T.PlaneGeometry(2,1,1,mobile?28:48))
  shell.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(locations),3))
  shell.setAttribute('field',new T.InstancedBufferAttribute(new Float32Array(fields),3))
  shell.instanceCount=N
  const streams=new T.Mesh(shell,new T.ShaderMaterial({uniforms,defines:{STREAM:1},premultipliedAlpha:true,transparent:true,
    side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
    vertexShader:flow+`attribute vec3 origin;void main(){
      float age=2.68*uv.y;jet(origin,age,vec3(.0,.0,.62),position.x);
    }`,fragmentShader:spray}))
  streams.frustumCulled=jets.frustumCulled=false
  jets.renderOrder=5
  streams.renderOrder=4
  // 灯具自体が水に隠れる瞬間にも散乱は続く。光の芯、周辺の飛沫、細かな水煙を
  // 光源からの距離で積分。俯瞰時には蒸気の高さを視線側に射影する。
  const corona=new T.InstancedBufferGeometry()
  corona.copy(new T.PlaneGeometry(2,2))
  corona.setAttribute('origin',shell.attributes.origin)
  corona.setAttribute('field',shell.attributes.field)
  corona.instanceCount=N
  const glow=new T.Mesh(corona,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 origin,field;
      uniform sampler2D score,emit,ledCore;
      uniform float mode,pixelHeight,time;
      varying vec2 offset;
      varying vec3 energy,ambient;
      varying float height,up,unit,elevation;
      varying vec4 lamp;
      void main(){
        vec4 datum=texture2D(score,vec2(field.x,.5));
        lamp=texture2D(emit,vec2(field.x,.5));
        vec3 pinRGB=texture2D(ledCore,vec2(field.x,.5)).rgb;
        if(mode<1.5||(dot(datum.rgb,datum.rgb)<.0009&&dot(pinRGB,pinRGB)<.0009&&dot(lamp.rgb,lamp.rgb)<.0004)){gl_Position=vec4(2.,2.,1.,1.);return;}
        energy=pow(pinRGB,vec3(1.56));
        if(time>1344.)energy+=vec3(.29,.34,.82)*energy+.11*vec3(min(energy.b,energy.g));
        // 火の照り返しや水柱の色は従来の散乱成分だけに残す。
        ambient=time>1344.?energy:pow(datum.rgb,vec3(1.56));
        height=18.*datum.a;
        // 発光面を金属キャップ上に置く。視線方向の補正はキャップの半幅以内。
        vec4 p=viewMatrix*vec4(origin+vec3(0.,.014,0.),1.);
        elevation=smoothstep(.065,.315,(cameraPosition.y-origin.y)/max(.02,length(p.xyz)));
        p.xyz-=normalize(p.xyz)*.043;
        up=length(viewMatrix[1].xy);
        unit=max(.004,-p.z/(pixelHeight*projectionMatrix[1][1]));
        offset=position.xy*vec2(2.22,2.32+min(6.,height)*.17*up);
        p.xy+=offset;
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`
      varying vec2 offset;
      varying vec3 energy,ambient;
      varying float height,up,unit,elevation;
      varying vec4 lamp;
      uniform float time;
      void main(){
        vec2 p=offset;
        // 10 Hzの灯心は直射のみ。散乱光や水柱の色へ流用しない。
        bool front=(time>=65.&&time<79.)||(time>=959.&&time<971.);
        float source=max(.093,unit*1.63);
        float light=exp(-dot(p,p)/(source*source))*.0116/(source*source);
        float d=length(p);
        float chain=exp(-d*4.8);
        float h=min(1.96,.56+height*.16);
        float radius=.44+max(0.,p.y)*.21;
        vec2 fog=vec2(p.x/radius,(p.y-.4*up*h)/h);
        float scatter=exp(-dot(fog,fog))*smoothstep(-.48,.13,p.y);
        float spread=exp(-dot(p,p)*1.14);
        float lit=step(1344.,time);
        float pin=exp(-dot(p,p)/(.031+.39*unit*unit));
        // 噴流がない場面でも発光口は水面から見える。遠景では画素の角度幅まで積分する。
        float pulse=smoothstep(623.56,623.72,time)*(1.-smoothstep(640.78,641.,time));
        float sig=max(.103,unit*1.92);
        vec2 r=p/vec2(sig,max(.138,sig));
        float direct=exp(-dot(r,r))*min(1.84,.43/max(sig,.01));
        float veil=exp(-dot(p,p)/(.36+unit*unit*2.4));
        float lightPath=exp(-abs(p.x)*3.76-abs(p.y-.2)*1.74);
        float opening=1.-.53*smoothstep(.2,2.,height)*(1.-pulse);
        vec3 low=opening*(energy*(light*1.48+.43*chain+lit*.74*pin+pulse*direct)
           +ambient*(.068*spread+.085*scatter+lit*(.29*lightPath+.12*scatter)+pulse*(.225*veil+.19*scatter)));
        // 発光面の芯と飛沫の散乱を独立に積分し、遠景でも灯体ごとの分離を保つ。
        float w2=.024+2.56*unit*unit;
        float core=exp(-dot(p,p)/w2);
        float rim=exp(-dot(p,p)/(.128+3.2*unit*unit));
        vec3 above=energy*(core*(2.12+1.15*pulse+.75*lit)+.32*rim)+ambient*(.027*spread+.043*scatter);
        // 空撮で捉えた色は可視率を乗算済み。水柱高で光源自体を暗くしない。
        vec3 measured=lamp.rgb*lamp.rgb*(.81*core+.20*rim+.167*spread);
        measured+=lamp.rgb*vec3(.044,.036,.247)*(rim+.65*scatter);
        if(front){
          vec3 pointEnergy=pow(lamp.rgb,vec3(1.56));
          float peak=max(lamp.r,max(lamp.g,lamp.b));
          float focus=smoothstep(.11,.72,peak);
          // 個々の灯心と、噴霧まで広がる光を区別する。
          above=max(above*(1.-focus*.45*(1.-rim)),pointEnergy*(2.12*core+.32*rim));
          low=max(low*(1.-focus*.45*(1.-rim)),pointEnergy*(direct+.22*rim));
        }else above=above*(1.-lamp.a)+measured;
        ${redCore}
        gl_FragColor=vec4(mix(low,above,elevation),1.);
      }`
  }))
  glow.renderOrder=7
  glow.frustumCulled=false
  jets.add(streams,glow)
  scene.add(jets)
  // 噴流と同じ放出時刻・水圧・風で飛翔を評価し、水面を横切る飛沫だけを波動方程式の外力に使う。
  jets.impactSource=(width)=>{
    const scale=width/512
    const p=[],f=[],ages=[]
    for(let k=0;k<N;k++)for(let j=1;j<=38;j++){
      p.push(...locations.slice(3*k,3*k+3))
      f.push(fields[3*k],fields[3*k+1],fields[3*k+2])
      ages.push((j+((k*731)%137)/137)*.104)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('field',new T.Float32BufferAttribute(f,3))
    g.setAttribute('past',new T.Float32BufferAttribute(ages,1))
    const impulse=new T.Points(g,new T.ShaderMaterial({
      uniforms,defines:{IMPACT:1},transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,
      vertexShader:flow+`attribute float past; varying float impact;
      void main(){
        jet(position,past,vec3(.0,.0,.55),0.);
        float dh=P.y+1.15;
        float energy=smoothstep(.2,7.,details.z);
        float thick=.45+.80*energy;
        impact=smoothstep(.84,.986,details.y)*(1.-smoothstep(.0,thick,abs(dh)))*smoothstep(.16,1.,details.z)*(.265+.735*energy);
        if(details.y>1.45)impact=0.;
        vec2 d=P.xz-vec2(-78.,229.48);
        vec2 uv=vec2(dot(vec2(.95994,.28019),d),dot(vec2(-.28019,.95994),d));
        gl_Position=vec4(uv/vec2(128.,56.),.0,1.);
        gl_PointSize=(4.6+energy*5.)*${scale.toFixed(3)};
        if(impact<.003)gl_Position=vec4(3.,3.,0.,1.);
      }`,
      fragmentShader:`varying float impact;
      void main(){
        vec2 a=gl_PointCoord-.5;
        float r=length(a);
        float e=impact*(1.-smoothstep(.18,.496,r));
        gl_FragColor=vec4(e*exp(-r*r*34.),e*exp(-pow(abs(r-.283)*9.,2.)),e,1.);
      }`
    }))
    impulse.frustumCulled=false
    return impulse
  }
  return jets
}
