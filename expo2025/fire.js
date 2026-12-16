import * as T from './lib/three.module.min.js'
import {fireLights} from './fire-lights.js'

// 直前と現在の観測値を、それぞれのカメラから投影する。
// 幅は光点の半値半径を基準に、画素より小さな光もサブピクセルで連続に描く。
const vertexShader=`
  attribute vec4 here,colour,earlier,axis;
  uniform float pixelHeight;
  varying vec4 tint;
  varying vec3 tube;
  varying vec2 scatter;
  void main(){
    vec4 p=viewMatrix*vec4(here.xyz,1.);
    vec4 q=viewMatrix*vec4(earlier.xyz,1.);
    if(p.z>-.12||colour.a<=.0001){
      gl_Position=vec4(2.,2.,2.,1.);
      scatter=vec2(0.);tint=vec4(0.);tube=vec3(0.);return;
    }
    if(axis.w<0.){
      p.xy+=position.xy*5.6*here.w;
      gl_Position=projectionMatrix*p;
      tube=vec3(position.xy*5.6,0.);
      tint=colour;scatter=vec2(-1.,0.);return;
    }
    float focal=.5*pixelHeight*projectionMatrix[1][1];
    float px=focal/(-p.z);
    vec2 motion=(q.xy/max(.12,-q.z)-p.xy/(-p.z))*focal;
    vec3 span=mat3(viewMatrix)*axis.xyz;
    vec2 track=(span.xy+p.xy*span.z/(-p.z))*px;
    if(dot(track,motion)<0.)track=-track;
    // 瞬間の線の長さを優先し、点状の光だけ露光中の移動を抑えて加える。
    float observed=length(track);
    vec2 shortPath=motion*min(.11,px*.90/max(length(motion),.001));
    vec2 movement=mix(shortPath,track,smoothstep(.0,1.2,observed));
    float r=clamp(here.w*px,.01,24.);
    float sigma=sqrt(.166+pow(r*mix(.50,.26,smoothstep(.8,4.,observed)),2.));
    float lengthPx=length(movement);
    vec2 along=lengthPx>.001?movement/lengthPx:vec2(1.,0.);
    float tail=min(lengthPx*.86,32.*sigma);
    float radius=clamp(.0136*length(here.xyz-vec3(-1.2823,.935,213.003))*px,1.28,44.);
    float pad=max(5.*sigma,(axis.w>.007?2.7:1.5)*radius);
    vec2 cell=vec2(mix(-pad,tail+pad,uv.x),position.y*2.*pad);
    p.xy+=((cell.x-tail*.41)*along+cell.y*vec2(-along.y,along.x))/px;
    gl_Position=projectionMatrix*p;
    tube=vec3(cell,tail)/sigma;
    scatter=vec2(axis.w,sigma/radius);
    float coverage=mix(.38,1.,smoothstep(0.,.9,r))*min(1.,px*25.);
    vec3 hue=colour.rgb/max(.001,max(colour.r,max(colour.g,colour.b)));
    hue*=mix(vec3(1.),hue,.62);
    tint=vec4(hue,colour.a*coverage);
  }
`
const fragmentShader=`
  varying vec4 tint;
  varying vec3 tube;
  varying vec2 scatter;
  void main(){
    if(scatter.x<0.){
      float power=max(0.,exp(-.5*dot(tube.xy,tube.xy))-.02);
      gl_FragColor=vec4(tint.rgb,tint.a*power);return;
    }
    float s=clamp(tube.x,0.,tube.z);
    vec2 d=tube.xy-vec2(s,0.);
    float r2=dot(d,d);
    float trail=1.-.52*s/(tube.z+1.);
    float core=exp(-.5*r2),rim=exp(-.113*r2);
    float radius2=r2*scatter.y*scatter.y;
    float halo=scatter.x*(exp(-.5*radius2)-.026)*.83;
    float direct=trail*(1.68*core+rim*.20);
    gl_FragColor=vec4(tint.rgb,tint.a*direct+max(0.,halo));
  }
`

export async function fireworks(light,pixel){
  const score=await fireLights()
  const group=new T.Group()
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const data=new Float32Array(score.capacity*score.stride)
  const stream=new T.InstancedInterleavedBuffer(data,score.stride)
  stream.setUsage(T.DynamicDrawUsage)
  for(const [i,key] of ['here','colour','earlier'].entries()){
    geo.setAttribute(key,new T.InterleavedBufferAttribute(stream,4,i*4))
  }
  const arcs=new T.InstancedBufferAttribute(new Float32Array(score.capacity*4),4)
  arcs.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('axis',arcs)
  geo.instanceCount=0
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    vertexShader,fragmentShader,uniforms:{pixelHeight:pixel},
    depthWrite:false,transparent:true,blending:T.AdditiveBlending
  }))
  mesh.frustumCulled=false;mesh.renderOrder=14;group.add(mesh)
  const lightSum=new T.Vector3()
  let last=-1
  function update(time){
    if(last!==time){
      last=time
      const count=score.sample(time,data,arcs.array)
      geo.instanceCount=count
      stream.clearUpdateRanges()
      if(count){
        arcs.clearUpdateRanges()
        arcs.addUpdateRange(0,count*4)
        arcs.needsUpdate=true
        stream.addUpdateRange(0,count*score.stride)
        stream.needsUpdate=true
      }
      // 波間や会場への反射色は同時刻に見えている光で集計。停止・逆送りも同じ値。
      let r=0,green=0,b=0
      for(let k=0;k<count*score.stride;k+=score.stride){
        const p=data[k+7]
        r+=p*data[k+4];green+=p*data[k+5];b+=p*data[k+6]
      }
      lightSum.set(r,green,b).multiplyScalar(.66/(550+Math.max(r,green,b)))
    }
    light.uniforms.spill.value.copy(lightSum)
  }
  return {group,score,update}
}
