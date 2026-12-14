import * as T from './lib/three.module.min.js'
// 円環・斜めの軸での火薬の点火。機体の発光と、そこから落ちる火花は別に描く。
// 座標は会場のメートル系のまま保ち、自由視点でも列の奥行きと下向きの重力軸を変えない。
const mix=(x,y,u)=>x+(y-x)*u
const clamp=x=>Math.min(1,Math.max(x,0))
function trailCloud(n){
  const g=new T.InstancedBufferGeometry()
  const panel=new T.PlaneGeometry(1,1)
  g.setIndex(panel.index)
  g.setAttribute('position',panel.attributes.position)
  const root=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
  const emission=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
  g.setAttribute('root',root)
  g.setAttribute('emission',emission)
  g.instanceCount=n
  const haze=new T.Mesh(g,new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 root,emission;
    varying vec2 coord;
    varying vec3 value;
    void main(){
      coord=position.xy*2.;
      value=emission;
      vec4 p=modelViewMatrix*vec4(root-vec3(0.,.42*value.y,0.),1.);
      p.xy+=position.xy*vec2(46.,38.);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`varying vec2 coord;
    varying vec3 value;
    void main(){
      float r2=dot(coord,coord);
      float f=(.022*exp(-r2*3.22)+.122*exp(-r2*53.))*(1.-smoothstep(.63,.98,r2));
      gl_FragColor=vec4(vec3(1.,.823,.466)*value.x*f,1.);
    }`}))
  haze.frustumCulled=false;haze.renderOrder=39
  // 角度に依存しない実長と、解像限界で消えない露光幅。
  const core=new T.Mesh(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{px:{value:1}},
    vertexShader:`attribute vec3 root,emission;
    uniform float px;
    varying vec2 uv0;
    varying vec2 flux;
    void main(){
      float age=.5-position.y;
      uv0=vec2(position.x*2.,age);
      vec3 loc=root-vec3(0.,(1.21*age-.095)*emission.y,0.);
      vec4 p=modelViewMatrix*vec4(loc,1.);
      vec2 y=(modelViewMatrix*vec4(0.,1.,0.,0.)).xy;
      vec2 side=normalize(vec2(y.y,-y.x)+vec2(.00001,0.));
      float size=px*projectionMatrix[1][1]*.5/max(.01,-p.z);
      float w=emission.z;
      float stretch=max(1.,2.24/(size*w));
      p.xy+=side*position.x*w*stretch;
      flux=vec2(emission.x/sqrt(stretch),stretch);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`varying vec2 uv0,flux;
    void main(){
      float d=uv0.x*uv0.x;
      float a=uv0.y;
      float f=flux.x*smoothstep(.0,.086,a)*(1.-smoothstep(.48,1.,a));
      vec3 c=mix(vec3(1.,.941,.704),vec3(1.,.657,.243),a*a);
      gl_FragColor=vec4(c*f*(2.96*exp(-d*17.)+.61*exp(-d*3.5))*(1.-d),1.);
    }`}))
  core.frustumCulled=false;core.renderOrder=41
  return {root,emission,haze,core}
}
function sparks(n,mobile){
  const g=new T.BufferGeometry()
  const count=mobile?49:108
  let state=9711
  const random=()=>(state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296
  const pts=new T.BufferAttribute(new Float32Array(n*count*3),3)
  const flux=new T.BufferAttribute(new Float32Array(n*count*3),3)
  const seed=new Float32Array(n*count*4)
  for(let i=0;i<seed.length;i++)seed[i]=random()
  g.setAttribute('position',pts);g.setAttribute('emission',flux)
  g.setAttribute('seed',new T.BufferAttribute(seed,4))
  const obj=new T.Points(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{px:{value:1},clock:{value:0}},
    vertexShader:`attribute vec3 emission;
    attribute vec4 seed;
    varying vec3 tint;
    uniform float px,clock;
    void main(){
      float age=fract(seed.x+(1.01+seed.z*.4)*clock);
      float theta=6.2831853*seed.y;
      float r=age*(.147+1.14*seed.w*seed.w);
      float drop=(.24*age+.76*age*age)*(.69+seed.z*.74)*emission.y;
      vec3 p=position+vec3(cos(theta)*r,-drop,sin(theta)*r);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      float width=px*projectionMatrix[1][1]*.5/max(1.,gl_Position.w);
      gl_PointSize=clamp((.39+.34*seed.w)*width,2.12,11.4);
      float level=pow(max(.0,1.-age*.92),.88)*(.53+seed.z);
      tint=mix(vec3(1.,.946,.755),vec3(1.,.55,.13),age)*level*emission.x*min(1.,width*.43);
    }`,
    fragmentShader:`varying vec3 tint;
    void main(){
      vec2 d=gl_PointCoord-.5;
      gl_FragColor=vec4(tint*(2.7*exp(-dot(d,d)*24.)+.17*exp(-dot(d,d)*9.)),1.);
    }`}))
  obj.frustumCulled=false;obj.renderOrder=42
  function put(i,power,length,x,y,z){
    for(let j=count*i;j<count*(i+1);j++){
      pts.setXYZ(j,x,y,z)
      flux.setXYZ(j,power,length,0)
    }
  }
  return {pts,flux,put,obj}
}
export function golden(raw,light,mobile,sky){
  const dv=new DataView(raw)
  const field=dv.getUint32(0,true),steps=dv.getUint32(4,true),n=dv.getUint32(8,true),wheel=dv.getUint32(12,true)
  if(n!==95||steps<180||field<4450||16+79*field+steps*(4+10*n)!==raw.byteLength)throw Error('光の環のデータ形式')
  const off=16+79*field
  const times=Float32Array.from({length:steps},(_,i)=>dv.getFloat32(off+i*4,true))
  const rows=new Int16Array(raw.slice(off+4*steps))
  const flux=new Uint8Array(raw,16,79*field)
  const {root,emission,core,haze}=trailCloud(n)
  const rain=sparks(n,mobile)
  const objects=[haze,core,rain.obj]
  const u=light.uniforms
  function update(t,px){
    const pos=Math.min(field-1.00001,Math.max(0,t/.16))
    const ix=Math.floor(pos),r=pos-ix
    const at=j=>mix(flux[ix*79+j],flux[(ix+1)*79+j],r)
    const channel=j=>mix(sky[ix*6+j],sky[ix*6+j+6],r)
    const lift=j=>Math.max(0,(channel(j)/255+.029)*.961)
    u.upperSky.value.set(lift(0),lift(1),Math.max(.003,lift(2)-.034))
    u.middleSky.value.set(lift(3),lift(4),Math.max(.003,lift(5)-.034))
    const power=j=>Math.pow(at(j)/255.,.908)
    for(let j=0;j<5;j++){
      u.letterGate.value[j].set(.859*power(3*j),.87*power(3*j+1),.834*power(3*j+2))
    }
    u.eventColor.value.copy(u.letterGate.value[2])
    const wash=u.innerWash.value
    for(let i=0;i<64;i++)wash[i]=clamp(at(i+15)/121)
    const lit=t>=times[0]&&t<=times[steps-1]
    for(const o of objects)o.visible=lit
    if(!lit){u.spill.value.set(0,0,0);return}
    let k=0
    while(k+2<steps&&times[k+1]<t)k++
    const q=clamp((t-times[k])/(times[k+1]-times[k]))
    let total=0
    for(let i=0;i<n;i++){
      const offset=5*(k*n+i)
      const v=j=>mix(rows[offset+j],rows[offset+j+5*n],q)
      const x=-150+v(0)/64,y=150+v(1)/64,z=500+v(2)/64
      const p=v(3)/4096,d=v(4)/512
      root.setXYZ(i,x,y,z)
      emission.setXYZ(i,p,d,i<wheel?2.6:3.9)
      rain.put(i,p,d,x,y,z)
      total+=p
    }
    const h=total/95
    u.spill.value.set(h*.61,h*.586,h*.428)
    root.needsUpdate=emission.needsUpdate=rain.pts.needsUpdate=rain.flux.needsUpdate=true
    core.material.uniforms.px.value=rain.obj.material.uniforms.px.value=px
    rain.obj.material.uniforms.clock.value=t-times[0]
  }
  return {objects,update}
}
