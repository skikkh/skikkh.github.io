import {waterTerraces} from './water-terraces.js'
import {partners} from './lamp-pairs.js'
import {redCore} from './fixed-glints.js'
import {noonFlow} from './noon.js'
import {velocity} from './flight.js'
import * as T from './lib/three.module.min.js'
import {air,wrap} from './light.js'
import {angle,waterY,floorPlan,nozzles,frontBoxes} from './basin-layout.js'
import {batch} from './scenery.js'
const V=(...a)=>new T.Vector3(...a)
let seed=723
function rand(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}
// 測光された水色を光源と水柱で共有する。特に序盤の青は緑成分の二重減衰を避ける。
const lampColor=`
    vec3 waterLight(vec3 c,float t){
      float blue=smoothstep(.08,.45,c.b-c.g)*(1.-smoothstep(.27,.55,c.r/max(.012,c.b)));
      float opening=smoothstep(92.,100.,t)*(1.-smoothstep(120.,127.,t));
      c.g+=blue*(.094+.378*opening)*(c.b-c.g);
      c.r+=.052*blue*(c.b-c.r);
      return pow(clamp(c,0.,1.),vec3(1.32));
    }
`
export function plaza(scene,light,mobile){
  const steel=batch(scene,light.material(5,null,[1,1,1]))
  const posts=batch(scene,light.material(5,null,[1,1,1]),new T.CylinderGeometry(.5,.5,1,16))
  waterTerraces(scene,light)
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
    // 上面を保ち、波の谷でも架台下端が水面より下に収まる長さにする。
    posts(x,waterY-.10225,z,.341,.3755,.341,0x2e333b)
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
  steel.add();posts.add()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(source,3))
  geo.setAttribute('params',new T.Float32BufferAttribute(params,4))
  geo.setAttribute('field',new T.Float32BufferAttribute(layout,3))
  // 噴水だけの秒。散策中の光や海、館内の時計を昼噴水の先頭に戻さない。
  const uniforms={...light.uniforms,time:wrap(0),pixelHeight:wrap(850),allOn:wrap(0),mode:wrap(0),sections:wrap(null),emit:wrap(null),ledCore:wrap(null),score:wrap(null),impulse:wrap(null),duration:wrap(1)}
  // 噴流は放出時刻の水圧から自由落下させ、上昇する芯と風に流れる飛沫に分ける
  const flow=`
    attribute vec3 field;
    uniform float time,pixelHeight,mode,duration,night;
    uniform sampler2D score,sections,ledCore;
    ${velocity}
    ${lampColor}
    varying float alpha;varying vec3 P,led;
    varying vec3 details;
    void jet(vec3 origin,float age,vec3 offset,float side){
      float t=time-age;
      float h=0.,low=0.,blink=0.,blueWake=0.;
      led=vec3(.94,.99,1.);
      if(mode>.5&&mode<1.5){
        ${noonFlow}
      }else if(mode>1.5&&mode<2.5){
        vec4 live=texture2D(score,vec2(field.x,.5));
        h=live.a*18.;
        vec4 source=texture2D(ledCore,vec2(field.x,.5));
        if(time>701.697&&time<709.798)live.rgb=source.rgb;
        blink=source.a-.5;
        blueWake=smoothstep(.12,.58,live.b-live.r)*smoothstep(.08,.44,live.g-live.r*.68);
        led=waterLight(live.rgb,time);
        led*=.47+.35*smoothstep(.1,4.2,h);
        float cold=smoothstep(65.,67.,time)*(1.-smoothstep(77.28,77.82,time));
        led*=mix(vec3(1.),vec3(.315,.435,.53),cold);
      }
      float finish=step(1344.,time)*step(1.5,mode);
      led*=mix(vec3(1.),vec3(.74,.85,1.28),finish);
      // 同じ滴は一度だけ放出する。照明の変化や次の噴射で既存の軌道を動かさない。
      float v0=mode>.5&&mode<2.5?released(t):0.;
      // 逆算した初速を上昇流の芯で保つ。噴圧のむらは外縁の水滴に限る。
      float speed=v0*(mode<1.5?.956+.044*offset.z:1.-.034*(1.-offset.z)*length(offset.xy));
      float y=age*(speed-4.905*age);
      float sourceHeight=h;
      float f=min(1.5,age*4.905/max(.1,speed));
      float spread=.027+age*(.105+.335*f);
      float collision=0.;
      #if !defined(STREAM) && !defined(IMPACT)
        // 落下中の水滴と、後続の上昇流が同じ高さを通るとき。再噴出側の通過時刻を
        // 逆算し、実際に放出された初速でその位置まで到達したものに限り飛沫を散らす。
        if(mode>1.5&&mode<2.5&&f>.51&&f<.99&&y>.18&&h>y*.70){
          float v=released(time);
          float after=2.*y/max(.1,v+sqrt(max(0.,v*v-19.62*y)));
          // 水柱の最大高には先に噴いた水も含まれる。後続側の実際の初速で到達時刻を解き直す。
          float first=released(time-min(after,age));
          after=2.*y/max(.1,first+sqrt(max(0.,first*first-19.62*y)));
          float next=released(time-min(age,after));
          float dist=abs(after*(next-4.905*after)-y);
          float meet=smoothstep(.0,.9,next-9.81*after)*smoothstep(.51,.66,f);
          // 一定圧の噴射を再噴出と取り違えない。間で圧力が落ちてから戻った組だけ。
          float gap=age-after;
          float rest=released(t+.5*gap);
          float burst=smoothstep(.33,.81,gap)*smoothstep(.64,2.9,speed-rest)
                      *smoothstep(.45,1.07,next/max(.05,rest));
          collision=meet*burst*(1.-smoothstep(.04,.43+.072*y,dist));
        }
      #endif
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
      // 空中で出会う滴のみに横速度を与える。水面の発光や着水の波には足さない。
      float crown=smoothstep(.32,.53,f)*(1.-smoothstep(.60,.85,f))*smoothstep(1.4,8.4,y);
      if(mode>1.5){
        spread=spread*mix(.52,.84,smoothstep(.28,.64,f))+.36*collision;
        // 水滴が柱を離れ、鉛直速度が小さい頂点だけ幅が開く。
        spread+=crown*min(.182,.012*v0);
      }
      vec3 p=origin;
      p.y+=y+.13*collision*(offset.z-.35);
      p.xz+=offset.xy*spread;
      // 液柱、破砕後の飛沫、着水部を同じカメラ座標で評価する
      if(mode>1.5)led*=.78*exp(-.132*max(y,0.))+.57*exp(-1.7*max(y,0.))+.118;
      float width=(.052+spread*.72)*max(.5,1.-f*.33)*(1.+.17*finish);
      if(mode>1.5&&mode<2.5){
        vec3 hue=led/max(.032,max(led.r,max(led.g,led.b)));
        float heightWeight=smoothstep(0.,.24,y/max(.1,sourceHeight));
        float delta=pow(band.g,1.16);
        vec3 core=hue*(.094+delta*1.96);
        led=mix(led*(.84+.36*heightWeight),core,band.b*.92);
        width=mix(width,visibleWidth*.904,band.b);
        width=mix(width,tipWidth*.904,tipWeight);
        // 噴口の短い明滅を水に反映する。水柱がないときに発光形状を加えない。
        float lowJet=1.-smoothstep(4.6,8.5,sourceHeight);
        float leg=blueWake*(.19+.81*lowJet);
        led*=max(.53,1.+blink*.83)*(1.+.43*leg);
        float power=max(led.r,max(led.g,led.b));
        led=mix(led,vec3(power),leg*(.119+.123*blink));
        width*=1.+.26*leg;
        float wave=smoothstep(77.667,77.817,time)*(1.-smoothstep(85.718,85.868,time));
        led*=mix(vec3(1.),vec3(1.04,.52,.58),wave);
        width*=1.+.42*wave;
      }
      if(mode>1.5)width*=.79;
      #ifdef STREAM
      // 幅が画素の間に落ちる直噴は、横に広げた分だけ透明度を下げて線の光量を保つ。
      float coverage=1.;
      if(mode>1.5&&mode<2.5){
        float depth=-(viewMatrix*vec4(p,1.)).z;
        float screenWidth=pixelHeight*projectionMatrix[1][1]*width/max(1.,depth);
        float rasterWidth=max(screenWidth,1.90);
        coverage=screenWidth/rasterWidth;
        width*=rasterWidth/max(.0001,screenWidth);
      }
      #endif
      p.xz+=vec2(viewMatrix[0][0],viewMatrix[2][0])*width*side;
      details=vec3(side,f,h);
      P=p;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      alpha=smoothstep(.04,.385,h)*smoothstep(.48,1.84,v0)*smoothstep(-.12,.19,y+.11);
      if(low>0.)alpha*=smoothstep(low-.05,low+.11,y);
      // 照明が上端にしか届かない時でも水面に達するまでは飛行を続ける。
      #ifndef IMPACT
        float shell=1.-smoothstep(h+.16,h+.85+.34*spread,y);
        #ifdef STREAM
          alpha*=shell;
        #else
          // 給水を絞った後も放出済みの飛沫を頂点から水面まで追う。
          float falling=smoothstep(.43,.65,f)*(1.-smoothstep(.92,1.,f));
          if(mode>1.5){
            float keep=falling*smoothstep(.7,2.,v0)*smoothstep(.12,.55,y);
            alpha=max(alpha*shell,.20*keep)+.23*collision;
          }else alpha*=shell;
        #endif
      #endif
      #ifdef STREAM
        if(mode>1.5){
          // 上段にも計測断面があるときは、上昇流の芯を頂点まで残す。
          float stream=1.-smoothstep(.438,.67,f);
          // 噴圧を落とすと、隣接する放出時刻の水が離れる。空白を一枚の帯で描きつながない。
          float stepAge=.05;
          float prev=age+stepAge;
          float stretch=abs(prev*(released(t-stepAge)-4.905*prev)-y)/stepAge;
          float density=1.-smoothstep(1.12,2.08,stretch/max(1.,v0));
          alpha*=density*coverage;
          led*=mix(1.,.58,smoothstep(.14,.59,age)*(1.-density));
          // 直射光が入る液柱の芯とそのすぐ上の飛沫。噴口を離れるほど細く暗くなる。
          float base=exp(-max(y,0.)*.81)*smoothstep(0.,.15,y)*smoothstep(.1,.6,h);
          led+=led*vec3(1.06,.82,.61)*base;
          alpha*=(1.05-.16*smoothstep(.16,.53,f))*mix(stream,1.-smoothstep(.5,1.,f),crest);
        }else alpha*=(.89-.76*smoothstep(.0,.53,f))*(1.-smoothstep(.28,.74,f));
      #else
        float radius=mode<1.5?.119+.226*spread:(.074+.155*spread)*(1.+.17*finish);
        // 円形の粒子は半径の半分で半値になる。上方の実測幅に合わせて投影する。
        // 頂点付近で飛沫が重なるので、鉛直速度の比で見かけの密度を補正する。
        if(crest>0.){
          alpha*=mix(1.,max(.48,abs(1.-2.*min(f,1.))),crest);
        }
        radius=mix(radius,max(radius,visibleWidth),crest*smoothstep(0.,.5,f));
        radius=mix(radius,tipWidth,tipWeight);
        if(mode>1.5){
          radius=min(radius*(.77+.086*offset.z),.159+.086*smoothstep(.18,.49,f));
          radius+=(.037+.058*offset.z)*crown+.041*collision;
          led+=crown*led*vec3(.32,.29,.31);
        }
        #ifdef IMPACT
        gl_PointSize=clamp(pixelHeight*projectionMatrix[1][1]*radius/gl_Position.w,1.32,51.);
        #else
        float diameter=pixelHeight*projectionMatrix[1][1]*radius/max(.001,gl_Position.w);
      gl_PointSize=clamp(diameter,1.32,51.);
        #endif
        alpha*=mix(.73-.57*f,.73*(1.-smoothstep(.5,1.,f)),crest)*(mode>1.5?clamp(3.93/sqrt(max(.5,v0)),1.,1.84):1.075);
        if(mode>1.5){
          float spray=smoothstep(.32,.48,f)*(1.-smoothstep(.49,.63,f));
          alpha=alpha*(.89+.54*spray)+.145*collision;
          // 最高点を過ぎて粒が拡散し、同じ面積の光量が下がる。
          alpha*=1.-.44*smoothstep(.50,.64,f);
          led*=1.+.82*collision;
          #ifndef IMPACT
          // 遠くの水滴を最小描画径まで広げても、発光を投影面積以上に増やさない。
          if(mode<2.5){
            float fill=min(1.,diameter/1.32);
            alpha*=fill*fill;
          }
          #endif
        }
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
        color+=night*.69*led*exp(-abs(details.x)*4.);
      #else
        float l=length(gl_PointCoord-.5);
        float a=alpha*(1.-smoothstep(.0,.5,l))*(.61+.73*noise);
      #endif
      // 夜の噴流は濃い霧でも後方の光を遮りきらない。発光と消散の係数を分ける。
      float attenuation=mix(1.,.485,night);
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
  corona.copy(new T.PlaneGeometry(2,2,1,4))
  corona.setAttribute('origin',shell.attributes.origin)
  corona.setAttribute('field',shell.attributes.field)
  const paired=Float32Array.from(partners(nozzles),i=>(i+.5)/N)
  corona.setAttribute('paired',new T.InstancedBufferAttribute(paired,1))
  corona.instanceCount=N
  const glow=new T.Mesh(corona,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,
    vertexShader:`
      ${lampColor}
      attribute vec3 origin,field;
      uniform sampler2D score,emit,ledCore;
      uniform float mode,pixelHeight,time,allOn;
      attribute float paired;
      varying vec4 sampled;
      varying float passage,under;
      varying vec2 offset;
      varying vec3 energy,ambient;
      varying float height,up,unit,elevation;
      varying vec4 lamp;
      void main(){
        vec4 datum=texture2D(score,vec2(field.x,.5));
        lamp=texture2D(emit,vec2(field.x,.5));
        vec4 measuredPin=texture2D(ledCore,vec2(field.x,.5));
        sampled=measuredPin;
        under=step(cameraPosition.y,origin.y-.145);
        passage=smoothstep(77.667,77.817,time)*(1.-smoothstep(85.718,85.868,time));
        if(allOn>.5){
          vec4 opposite=texture2D(score,vec2(paired,.5));
          datum.rgb=.5*(datum.rgb+opposite.rgb);
          datum.a=max(datum.a,opposite.a);
        }
        vec3 pinRGB=measuredPin.rgb;
        if(mode<1.5||(dot(datum.rgb,datum.rgb)<.0009&&dot(pinRGB,pinRGB)<.0009&&dot(lamp.rgb,lamp.rgb)<.0004)){gl_Position=vec4(2.,2.,1.,1.);return;}
        energy=waterLight(pinRGB,time);
        float glimmer=measuredPin.a-.5;
        float activeFlow=smoothstep(.04,1.32,18.*datum.a);
        float peak=max(energy.r,max(energy.g,energy.b));
        float cool=smoothstep(.06,.57,pinRGB.b-pinRGB.r)*(1.-smoothstep(.19,.47,pinRGB.r-pinRGB.g));
        // 直射光は水柱に重なっても消灯させない。芯の短い明滅と飛沫の色を別々に評価する。
        float white=activeFlow*cool*(.36+.326*glimmer);
        energy=mix(energy,vec3(peak),white)*(1.+1.08*glimmer)*(1.+.366*activeFlow*cool);
        if(time>1344.)energy+=vec3(.29,.34,.82)*energy+.11*vec3(min(energy.b,energy.g));
        // 火の照り返しや水柱の色は従来の散乱成分だけに残す。
        ambient=time>1344.?energy:waterLight(datum.rgb,time);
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
        // 空中に見える灯心の裾が水面で半分に切れないように、光源からカメラ側へだけ深度を補正。
        // 投影位置と大きさ、機材や柱による遮蔽は維持する。
        if(under<.5){
          float dy=max(.55,cameraPosition.y-origin.y);
          float shift=min(.0,dot(viewMatrix[1].xy,offset)-.045);
          float visibleDepth=max(.68,dy/(dy-shift));
          gl_Position.z=projectionMatrix[2].z*p.z+projectionMatrix[3].z/visibleDepth;
        }
      }`,fragmentShader:`
      varying vec2 offset;
      varying vec3 energy,ambient;
      varying float height,up,unit,elevation;
      varying vec4 lamp;
      uniform float time;
      varying vec4 sampled;
      varying float passage,under;
      void main(){
        vec2 p=offset;
        // 10 Hzの灯心は直射のみ。散乱光や水柱の色へ流用しない。
        bool front=(time>=65.&&time<79.)||(time>=959.&&time<971.);
        float source=max(.093,unit*1.78);
        float light=exp(-dot(p,p)/(source*source))*.0169/(source*source);
        float d=length(p);
        float chain=exp(-d*4.8);
        float h=min(1.96,.56+height*.16);
        float radius=.44+max(0.,p.y)*.21;
        vec2 fog=vec2(p.x/radius,(p.y-.4*up*h)/h);
        float scatter=exp(-dot(fog,fog))*smoothstep(-.48,.13,p.y);
        float spread=exp(-dot(p,p)*2.96)*smoothstep(-.085,.18,p.y);
        float lit=step(1344.,time);
        float pin=exp(-dot(p,p)/(.031+.39*unit*unit));
        // 噴流がない場面でも発光口は水面から見える。遠景では画素の角度幅まで積分する。
        float pulse=smoothstep(623.56,623.72,time)*(1.-smoothstep(640.78,641.,time));
        float sig=max(.103,unit*1.92);
        vec2 r=p/vec2(sig,max(.138,sig));
        float direct=exp(-dot(r,r))*min(1.84,.43/max(sig,.01));
        float veil=exp(-dot(p,p)/(.36+unit*unit*2.4));
        float lightPath=exp(-abs(p.x)*3.76-abs(p.y-.2)*1.74);
        float opening=1.-.065*smoothstep(.2,2.,height)*(1.-pulse);
        vec3 low=opening*(energy*(light*1.68+.14*chain+lit*.74*pin+pulse*direct)
           +ambient*(.019*spread+.051*scatter+lit*(.29*lightPath+.12*scatter)+pulse*(.225*veil+.19*scatter)));
        // 発光面の芯と飛沫の散乱を独立に積分し、遠景でも灯体ごとの分離を保つ。
        float w2=.016+2.75*unit*unit;
        float core=exp(-dot(p,p)/w2);
        float rim=exp(-dot(p,p)/(.097+2.72*unit*unit));
        vec3 above=energy*(core*(3.04+1.15*pulse+.75*lit)+.145*rim)+ambient*(.014*spread+.032*scatter);
        // 空撮で捉えた色は可視率を乗算済み。水柱高で光源自体を暗くしない。
        vec3 measured=lamp.rgb*lamp.rgb*(1.04*core+.146*rim+.091*spread);
        measured+=lamp.rgb*vec3(.044,.036,.247)*(rim+.65*scatter);
        if(front){
          vec3 pointEnergy=pow(lamp.rgb,vec3(1.56));
          float peak=max(lamp.r,max(lamp.g,lamp.b));
          float focus=smoothstep(.11,.72,peak);
          // 個々の灯心と、噴霧まで広がる光を区別する。
          above=max(above*(1.-focus*.45*(1.-rim)),pointEnergy*(2.45*core+.16*rim));
          low=max(low*(1.-focus*.45*(1.-rim)),pointEnergy*(direct+.14*rim));
        }else above=above*(1.-lamp.a)+measured;
        ${redCore}
        // 水面の円で光を足さず、見ている方向に対する光学的な芯と裾を別々に積分する。
        float signal=clamp(sampled.a,0.,1.);
        float lampPeak=max(sampled.r,max(sampled.g,sampled.b));
        float wet=smoothstep(.0,.9,height);
        float glass=mix(.52,1.,elevation);
        float disc=.027+2.6*unit*unit;
        float lens=exp(-dot(p,p)/disc);
        vec2 upRay=vec2(p.x,p.y*.87);
        float edge=exp(-dot(upRay,upRay)/(.235+3.*unit*unit));
        float flare=exp(-length(vec2(p.x,p.y*.885))*1.86);
        float veilGain=.64+signal*.72;
        vec3 enamel=pow(sampled.rgb,vec3(1.27));
        float pupil=smoothstep(.11,.67,lampPeak);
        vec3 casing=energy*(.77*lens+.27*edge+.084*flare);
        vec3 plume=enamel*pupil*(.067*scatter*wet+.08*edge+.117*flare)*veilGain;
        float plain=1.-glint*.63;
        vec3 additional=(casing+plume)*plain;
        vec3 result=mix(low,above,elevation)+additional*glass;
        // 低い視線では奥の灯まで重なる。発光面の下半分を水際に残し、飛沫の散乱と
        // レンズの裾は視線の角度に応じて減衰する。光源信号と各灯の位置は保つ。
        float incline=smoothstep(.02,.88,elevation);
        float blueStage=smoothstep(54.22,55.,time)*(1.-smoothstep(116.,122.,time));
        float dryScore=smoothstep(40.,42.,time)*(1.-smoothstep(51.,54.4,time));
        vec3 glare=energy*(light*1.22+.024*chain)+ambient*(.006*spread+.022*scatter);
        float deep=smoothstep(89.,100.,time);
        float entry=1.-smoothstep(69.05,70.16,time);
        vec3 skim=glare*mix(vec3(.328,.645,1.04),vec3(.52,.8,1.29),deep)+.047*additional;
        skim+=enamel*(.016*edge+.047*flare)*vec3(.11,.83,1.36)*(1.+1.72*entry+.55*deep);
        skim+=vec3(.005,.092,.148)*lampPeak*(.22*edge+.33*scatter)*entry;
        float azure=blueStage*(1.-incline);
        result=mix(result,skim,azure);
        result*=1.-dryScore*.56;
        if(passage>0.){
          // 10Hz の波。灯心の白と周りの水色の面積を、同じ画角の測定値で独立に動かす。
          float cyan=clamp((sampled.g-.37*sampled.r)/max(.16,sampled.b),.24,.88);
          vec3 shell=vec3(.076+.119*signal,cyan*(.642-.079*signal),.641);
          float aperture=.020+.023*signal+2.84*unit*unit;
          float axis=exp(-dot(p,p)/aperture);
          float hot=(.51+.35*signal)*axis;
          float peal=exp(-length(p*vec2(1.,.94))*1.78);
          float fin=exp(-dot(p,p)/(.178+3.3*unit*unit));
          float linear=.667+.196*signal;
          vec3 hue=vec3(.635+.308*signal,.567+.225*signal,.647);
          vec3 dotRGB=hue*(hot+.155*linear*fin);
          vec3 glimmer=shell*(.623*peal+.259*fin+.104*scatter*wet)*linear;
          vec3 timed=(dotRGB+glimmer)*mix(.84,1.257,elevation);
          float sky=mix(1.,.818,smoothstep(.18,.74,signal));
          timed.gb*=vec2(sky,sky*.92);
          float overlap=.51+.49*smoothstep(.0,.64,elevation);
          result=mix(result,timed*overlap,passage);
        }
        if(under>.5){
          // 鏡像にはレンズ由来の裾をもう一度描き込まない。水柱側の光が波で崩れる。
          float reflected=exp(-abs(p.x)*3.65-abs(p.y+.18)*1.27);
          result=((energy*.33+enamel*.39)*lens+enamel*(.19*edge+.37*reflected))*(1.-.84*azure);
        }
        gl_FragColor=vec4(result,1.);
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
