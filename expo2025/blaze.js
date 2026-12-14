import * as T from './lib/three.module.min.js'
import {floorPlan,waterY,nozzles} from './basin-layout.js'
import {marks,ignitions} from './blaze-score.js'

// 炎の芯が見える高さの上端、下端。対岸と斜めから同じ群を重ねた中央値（変換/火の高さ.py）。
const top=[0,.9,3.4,5.2,5.4,5.8,5.6,5.6,5.8,6.2,6.2]
const bottom=[0,0,0,0,0,1.6,2.7,2.6,3.8,5,4.8]
function lookup(p,x){
  const i=Math.min(p.length-2,Math.floor(x))
  return p[i]+(p[i+1]-p[i])*Math.min(1,x-i)
}
const positions=marks.map(([u,v])=>floorPlan(u,v))
const remap=(a,b,v)=>Math.max(0,Math.min(1,(v-a)/(b-a)))
function hazeNoise(){
  const w=32,buf=new Uint8Array(w*w*w)
  // 固定した乱流場を通過させる。動画のシーク・静止で密度が変わらない。
  let seed=568
  for(let i=0;i<buf.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)|0
    buf[i]=seed>>>24
  }
  const tex=new T.Data3DTexture(buf,w,w,w)
  tex.format=T.RedFormat
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.wrapR=tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}
const core=`
  uniform highp sampler3D eddy;
  varying vec3 local,eye,bounds;
  float field(vec3 p){
    return texture(eddy,p/32.).r;
  }
  float flame(vec3 p,float age,float id){
    float u=clamp((p.y-pulse.x)/(pulse.y-pulse.x),0.,1.);
    vec3 q=p*vec3(1.54,.92,1.54);
    q.y-=age*5.8;
    q+=vec3(.26*id,id*.832,13.42*id);
    float broad=field(q);
    float fold=field(q*2.18+broad*.74);
    float fine=field(q*5.34-fold*.62);
    vec2 shear=vec2(field(q*.54)-.5,field(q.zxy*.61+.61)-.5)*.83;
    vec2 radial=p.xz-shear*(.16+.114*p.y);
    float edge=(broad-.5)*.94+(fold-.5)*.64+(fine-.5)*.32;
    float radius=(.15+.105*min(5.,p.y))*(1.-smoothstep(.48,1.16,u)*.84);
    float crossSection=length(radial)/radius;
    float plume=1.-smoothstep(.07,1.3,crossSection-.96*edge);
    float cut=smoothstep(pulse.x-.21,pulse.x+.38,p.y+edge*.45)
             *(1.-smoothstep(pulse.y-.78,pulse.y+.19,p.y-edge));
    return plume*cut;
  }
  void main(){
    vec3 dir=normalize(local-eye);
    vec3 inv=1./(sign(dir)*max(abs(dir),vec3(.000001))+vec3(.00000002));
    float y=.5*(pulse.x+pulse.y);
    vec3 point=local-vec3(0.,y,0.);
    vec3 farT=max((bounds-point)*inv,(-bounds-point)*inv);
    float len=min(min(farT.x,farT.y),farT.z);
    if(len<=0.)discard;
    float ds=len/float(STEPS);
    vec3 color=vec3(0.);
    float transmittance=1.;
    float phase=pulse.z;
    for(int i=0;i<STEPS;i++){
      vec3 p=local+dir*((.5+float(i))*ds);
      float a=flame(p,phase,pulse.w);
      float emitted=1.-exp(-a*ds*5.);
      vec3 c=mix(vec3(2.5,.69,.072),vec3(4.6,3.1,1.48),smoothstep(.13,.75,a));
      color+=c*emitted*transmittance;
      transmittance*=1.-emitted;
      if(transmittance<.006)break;
    }
    gl_FragColor=vec4(color*power,1.);
  }`
const common=`
  varying float power;
  varying vec4 pulse;
`
const shape=common+`
  attribute vec4 timing,emitter;
  varying vec3 local,eye,bounds;
  void main(){
    pulse=timing;
    power=emitter.w;
    if(power<=.004){gl_Position=vec4(3.,3.,3.,1.);return;}
    vec3 base=emitter.xyz;
    eye=cameraPosition-base;
    bounds=vec3(1.16,(timing.y-timing.x)*.5+.86,1.16);
    local=position*bounds+vec3(0.,.5*(timing.x+timing.y),0.);
    gl_Position=projectionMatrix*viewMatrix*vec4(base+local,1.);
  }`
// 水滴と燃焼残滓の間接光。散乱半径は上昇中に変化し、火球から離れた煙は遅れて消える。
const volume=common+`
  attribute vec4 timing,emitter;
  varying vec2 p;
  varying float late;
  void main(){
    pulse=timing;
    power=emitter.w;
    vec3 center=emitter.xyz+vec3(0.,.5*(pulse.x+pulse.y),0.);
    vec4 eye=viewMatrix*vec4(center,1.);
    p=position.xy*vec2(13.,11.);
    eye.xy+=p;
    late=timing.z;
    gl_Position=projectionMatrix*eye;
  }`
const halo=common+`
  uniform highp sampler3D eddy;
  varying vec2 p;
  varying float late;
  void main(){
    float d=length(p);
    float k=dot(p*vec2(1.,.55),p);
    float line=exp(-k*.56)*.47+exp(-k*.095)*.176;
    float ext=exp(-d*d*.038);
    vec3 m=vec3(p*.57,pulse.w);
    m.y-=late*2.9;
    float fog=texture(eddy,m/32.).r;
    float detail=texture(eddy,(m*3.8-fog)/32.).r;
    float h=clamp(.74*fog+.33*detail,0.,1.);
    float after=exp(-max(0.,late-.47)*3.65)*smoothstep(.0,.34,late);
    vec2 delta=(p-vec2(0.,1.+late*1.7))*vec2(.24,.39);
    float smoke=exp(-dot(delta,delta))*after;
    vec3 color=vec3(1.,.498,.157)*power*(line+(.233+.155*h)*ext);
    color+=vec3(.184,.11,.079)*smoke*smoothstep(.19,.83,h);
    gl_FragColor=vec4(color,1.);
  }`
export function flames(group,mobile){
  const batch=new T.Group()
  group.add(batch)
  batch.visible=false
  const n=marks.length*2
  const emitters=new T.InstancedBufferAttribute(new Float32Array(4*n),4).setUsage(T.DynamicDrawUsage)
  const motion=new T.InstancedBufferAttribute(new Float32Array(4*n),4).setUsage(T.DynamicDrawUsage)
  const uniforms={eddy:{value:hazeNoise()}}
  function mesh(source,vertexShader,fragmentShader){
    const g=new T.InstancedBufferGeometry()
    g.copy(source)
    g.setAttribute('emitter',emitters)
    g.setAttribute('timing',motion)
    const obj=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
      defines:{STEPS:mobile?12:22},transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
    obj.frustumCulled=false;obj.renderOrder=9
    batch.add(obj)
    return g
  }
  const fire=mesh(new T.BoxGeometry(2,2,2),shape,common+core)
  const mist=mesh(new T.PlaneGeometry(2,2),volume,halo)
  const near=marks.map(([x,z])=>nozzles.flatMap(({u,v},i)=>{
    const sq=(x-u)**2+(z-v)**2
    return sq>425?[]:[[4*i,8.2/(12+sq)]]
  }))
  const flux=new Float32Array(nozzles.length*4)
  function update(t,surface){
    let count=0
    const image=surface.image.data
    flux.fill(0)
    if(t>=ignitions[0][0]&&t<764.2){
      for(const line of ignitions){
        const age=t-line[0],length=line[1],free=age-length
        if(age<0)break
        if(free>1.43)continue
        const lo=lookup(bottom,Math.max(0,free)*10+4.)
        const hi=Math.max(lo+.06,lookup(top,Math.min(age,.4)*10+Math.max(0,free)*10))
        const power=remap(0,.112,age)*(1.-remap(.18,.63,free))
        for(let a=2;a<line.length;a++){
          const i=line[a],[x,z]=positions[i]
          if(count>=n)break
          emitters.setXYZW(count,x,waterY+.08,z,power)
          motion.setXYZW(count,lo,hi,age,i)
          for(const [id,k] of near[i])flux[id]+=k*power
          count++
        }
      }
    }
    batch.visible=count>0
    if(!count)return
    for(let k=0;k<flux.length;k+=4){
      const f=1.-Math.exp(-flux[k])
      if(f<.002)continue
      image[k]+=Math.round((255-image[k])*f)
      image[k+1]+=Math.round((215-image[k+1])*f)
      image[k+2]+=Math.round((112-image[k+2])*f)
    }
    surface.needsUpdate=true
    fire.instanceCount=mist.instanceCount=count
    motion.needsUpdate=emitters.needsUpdate=true
  }
  return {update}
}
