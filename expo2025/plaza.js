import * as T from './lib/three.module.min.js'
import {air,wrap} from './light.js'
import {batch} from './scenery.js'
const V=(...a)=>new T.Vector3(...a)
const tau=Math.PI*2,ca=Math.cos(.284),sa=Math.sin(.284)
const point=(u,h,v)=>V(-78+ca*u-sa*v,h,229.48+sa*u+ca*v)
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
  // 幅200mの水上舞台に300基を配置。各噴出口の圧力は放出時刻で評価
  const source=[],params=[],layout=[],locations=[],fields=[]
  for(let row=0;row<6;row++)for(let i=0;i<50;i++){
    const u=i*(198/49)-99
    const v=(row-2.5)*(11.8-Math.abs(u)*.072)
    const start=point(u,-1.062,v)
    if(row===0||row===5||i%8===0)posts(start.x,-1.124,start.z,.55,.23,.55,grey)
    locations.push(...start.toArray())
    fields.push((49-i)/49,row/5)
    for(let t=0;t<(mobile?96:264);t++){
      source.push(...start.toArray())
      params.push(rand(),rand()*2-1,rand()*2-1,rand())
      layout.push((49-i)/49,row/5)
    }
  }
  steel.add();posts.add();seats.add()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(source,3))
  geo.setAttribute('params',new T.Float32BufferAttribute(params,4))
  geo.setAttribute('field',new T.Float32BufferAttribute(layout,2))
  const uniforms={...light.uniforms,pixelHeight:wrap(850),mode:wrap(0),score:wrap(null),duration:wrap(1)}
  // 噴流は放出時刻の水圧から自由落下させ、上昇する芯と風に流れる飛沫に分ける
  const flow=`
    attribute vec2 field;
    uniform float time,pixelHeight,mode,duration,night;
    uniform sampler2D score;
    varying float alpha;varying vec3 P,led;
    varying vec3 details;
    void jet(vec3 origin,float age,vec3 offset,float side){
      float x=field.x;
      float row=field.y;
      float t=time-age;
      float phase=x*13.6+row*2.15;
      float wave=.5+.5*sin(phase+t*1.75);
      float h=(.39+.61*wave)*(4.+7.*pow(max(0.,sin(x*3.14159)),2.));
      float steer=.92*sin(t*.83+phase*.44);
      float forward=(.5-row)*2.5;
      led=vec3(.94,.99,1.);
      if(night>.5&&mode==0.){
        h*=.19+.219*wave;
        led=mix(vec3(.086,.316,.729),vec3(.54,.123,.526),.5+.5*cos(x*8.+.42*t));
      }
      if(mode>0.){
        vec4 val=texture2D(score,vec2(x,(t+.82)/duration));
        if(mode<1.5){
          h=max(0.,val.r-.047)*19.*(.60+.47*wave);
          h*=smoothstep(-.7,.6,t)*(1.-smoothstep(297.,303.,t));
          steer=sin(t*.79+.32*row)*(.65+smoothstep(.4,.86,cos(.12*t))*2.88);
          forward+=sin(x*12.+t*.46)*1.1;
        }else{
          vec4 live=texture2D(score,vec2(x,time/duration));
          float weight=.34+.66*wave;
          float profile=sin(x*3.14159);
          h=val.a*weight*(7.+profile*8.5)+val.a*1.5;
          if(t>109.&&t<443.||t>773.&&t<943.||t>1120.&&t<1189.)h*=.17;
          h*=smoothstep(.0,2.,t)*(1.-smoothstep(1364.,1372.,t));
          vec3 rgb=live.rgb/max(.12,max(live.r,max(live.g,live.b)));
          led=pow(rgb,vec3(1.39))*(.72+.38*live.a)+vec3(.027);
          if(t>716.&&t<776.){led=mix(led,vec3(1.,.39,.045),.87);h*=.74;}
          if(mode>2.5)h=0.;
          steer*=1.32;
        }
      }
      float speed=sqrt(max(0.,19.62*h))*(.94+.105*offset.z);
      float y=age*(speed-4.905*age);
      float f=age*4.905/max(.1,speed);
      float spread=.04+age*(.19+.31*f);
      vec3 p=origin;
      p.y+=y;
      p.xz+=vec2(steer,forward)*age+offset.xy*spread;
      p.x-=.29*age*age;
      float width=(.086+spread*.73)*max(.5,1.-f*.33);
      p.xz+=vec2(viewMatrix[0][0],viewMatrix[2][0])*width*side;
      details=vec3(side,f,h);
      P=p;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      alpha=smoothstep(.04,.385,h)*smoothstep(-.12,.19,y+.11);
      #ifdef STREAM
        alpha*=(.89-.76*smoothstep(.0,.53,f))*(1.-smoothstep(.28,.74,f));
      #else
        gl_PointSize=clamp(pixelHeight*projectionMatrix[1][1]*(.119+.226*spread)/gl_Position.w,1.32,51.);
        alpha*=(.73-.57*f);
        if(alpha<.001)gl_Position=vec4(-3.,-3.,-3.,1.);
      #endif
    }`
  const spray=air+`
    varying float alpha;varying vec3 P,led,details;
    float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){
      float noise=grain(gl_FragCoord.xy+P.xz*6.);
      float f=details.y;
      vec3 color=mix(led,vec3(1.,.87,.706),dusk*(1.-night));
      color*=.91+noise*.21;
      if(night>.5)color+=vec3(.21,.23,.29)*exp(-max(P.y+1.1,0.)*.66);
      #ifdef STREAM
        float a=alpha*(1.-smoothstep(.13,1.,abs(details.x)))*(.86+.28*noise);
        color+=night*.24*led*exp(-abs(details.x)*4.);
      #else
        float l=length(gl_PointCoord-.5);
        float a=alpha*(1.-smoothstep(.02,.5,l))*(.61+.73*noise);
      #endif
      gl_FragColor=vec4(haze(color,P),a);
    }`
  const jets=new T.Points(geo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:flow+`attribute vec4 params;void main(){jet(position,fract(time/4.85+params.x)*4.85,params.yzw,0.);}`,fragmentShader:spray}))
  const shell=new T.InstancedBufferGeometry()
  shell.copy(new T.PlaneGeometry(2,1,1,mobile?28:48))
  shell.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(locations),3))
  shell.setAttribute('field',new T.InstancedBufferAttribute(new Float32Array(fields),2))
  shell.instanceCount=300
  const streams=new T.Mesh(shell,new T.ShaderMaterial({uniforms,defines:{STREAM:1},transparent:true,
    side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
    vertexShader:flow+`attribute vec3 origin;void main(){
      float age=3.18*uv.y;jet(origin,age,vec3(.0,.0,.62),position.x);
    }`,fragmentShader:spray}))
  streams.frustumCulled=jets.frustumCulled=false
  jets.renderOrder=5
  streams.renderOrder=4
  jets.add(streams)
  scene.add(jets)
  // 噴流と同じ放出時刻・水圧・風で飛翔を評価し、水面を横切る飛沫だけを波動方程式の外力に使う。
  jets.impactSource=(width)=>{
    const scale=width/512
    const p=[],f=[],ages=[]
    for(let k=0;k<300;k++)for(let j=1;j<=38;j++){
      p.push(...locations.slice(3*k,3*k+3))
      f.push(fields[2*k],fields[2*k+1])
      ages.push((j+((k*731)%137)/137)*.104)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('field',new T.Float32BufferAttribute(f,2))
    g.setAttribute('past',new T.Float32BufferAttribute(ages,1))
    const impulse=new T.Points(g,new T.ShaderMaterial({
      uniforms,transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,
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
