import * as T from './lib/three.module.min.js'
import {fireLights} from './fire-lights.js'
import {discardBuffer} from './static-memory.js'

// 直前と現在の観測値を、それぞれのカメラから投影する。
// 幅は光点の半値半径を基準に、画素より小さな光もサブピクセルで連続に描く。
const vertexShader=`
  attribute vec4 here,colour,earlier,axis;
  attribute vec2 profile;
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
    float focal=.5*pixelHeight*projectionMatrix[1][1];
    float px=focal/(-p.z);
    // 斜め客席で一点ごとに測った光の角径。高解像度でも芯の面積を保つ。
    float relative=length(here.xyz-vec3(-1.2823,.935,213.003))*px/392.;
    // 保持された角幅を今のカメラへ投影。スケールの小さい時にも画素被覆を保つ。
    float angular=max(.11,(profile.x*profile.x-1.43)/6.5);
    // 観覧席での横断値から、太い光跡の減衰と細い火の粉の被覆を分けて補正。
    float bias=clamp((profile.x-1.63)*.443,0.,1.);
    float corrected=relative*(1.+0.1485*bias+(axis.w< -1.5?0.0441:0.));
    float crossWidth=sqrt(.08+angular*corrected*corrected);
    if(axis.w< -1.5){
      float spread=profile.y>.5?crossWidth*1.042:sqrt(.109+.241*relative*relative);
      vec3 extent=mat3(viewMatrix)*axis.xyz;
      vec2 projected=(extent.xy+p.xy*extent.z/(-p.z))*px;
      float len=length(projected);
      vec2 tangent=len>.01?projected/len:vec2(1.,0.);
      float segment=min(len*.92,54.*spread);
      vec2 cell=position.xy*vec2(6.*spread+segment,6.*spread);
      p.xy+=(cell.x*tangent+cell.y*vec2(-tangent.y,tangent.x))/px;
      tube=vec3(cell,segment*.5)/spread;
      gl_Position=projectionMatrix*p;
      tint=vec4(colour.rgb,colour.a*mix(1.83,.79,smoothstep(0.,4.,len))*smoothstep(.02,.68,relative));
      scatter=vec2(-1.,0.);return;
    }
    if(axis.w<0.){
      p.xy+=position.xy*5.6*here.w;
      gl_Position=projectionMatrix*p;
      tube=vec3(position.xy*5.6,0.);
      tint=vec4(colour.rgb,colour.a);scatter=vec2(-1.,0.);return;
    }
    vec2 motion=(q.xy/max(.12,-q.z)-p.xy/(-p.z))*focal;
    vec3 span=mat3(viewMatrix)*axis.xyz;
    vec2 track=(span.xy+p.xy*span.z/(-p.z))*px;
    if(dot(track,motion)<0.)track=-track;
    // 瞬間の線の長さを優先し、点状の光だけ露光中の移動を抑えて加える。
    float observed=length(track);
    vec2 shortPath=motion*min(.11,px*.90/max(length(motion),.001));
    vec2 movement=mix(shortPath,track,smoothstep(.0,1.2,observed));
    float r=clamp(here.w*px,.01,24.);
    float spot=sqrt(.169+pow(r*mix(.49,0.2774,smoothstep(.8,4.,observed)),2.));
    float sigma=mix(spot,clamp(crossWidth*.937,.27,24.),profile.y);
    float lengthPx=length(movement);
    vec2 along=lengthPx>.001?movement/lengthPx:vec2(1.,0.);
    float tail=min(lengthPx*mix(.48,.916,smoothstep(2.,8.,observed)),23.*sigma);
    float radius=clamp(5.35*relative,1.30,42.);
    float pad=max(5.*sigma,(axis.w>.007?2.7:1.5)*radius);
    vec2 cell=vec2(mix(-pad,tail+pad,uv.x),position.y*2.*pad);
    p.xy+=((cell.x-tail*.41)*along+cell.y*vec2(-along.y,along.x))/px;
    gl_Position=projectionMatrix*p;
    tube=vec3(cell,tail)/sigma;
    scatter=vec2(axis.w,sigma/radius);
    float coverage=mix(.94*mix(.38,1.,smoothstep(0.,.9,r)),.688,profile.y)*min(1.,px*25.);
    vec3 hue=colour.rgb/max(.001,max(colour.r,max(colour.g,colour.b)));
    hue=mix(hue,vec3(1.),.022);
    tint=vec4(hue,colour.a*coverage);
  }
`
const fragmentShader=`
  varying vec4 tint;
  varying vec3 tube;
  varying vec2 scatter;
  void main(){
    if(scatter.x<0.){
      vec2 local=vec2(max(0.,abs(tube.x)-tube.z),tube.y);
      float power=max(0.,exp(-.5*dot(local,local))-.02);
      gl_FragColor=vec4(tint.rgb,tint.a*power);return;
    }
    float s=clamp(tube.x,0.,tube.z);
    vec2 d=tube.xy-vec2(s,0.);
    float r2=dot(d,d);
    float trail=1.-.443*s/(tube.z+1.);
    float core=exp(-.5*r2),rim=exp(-.113*r2);
    // 光跡は芯だけに残す。散乱は観測された重心から丸く減衰させる。
    vec2 center=vec2(tube.x-.41*tube.z,tube.y)*scatter.y;
    float radius2=dot(center,center);
    float halo=scatter.x*(exp(-.5*radius2)-.026);
    float direct=trail*(1.51*core+rim*.20);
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
  geo.setAttribute('profile',new T.InterleavedBufferAttribute(stream,2,12))
  const arcs=new T.InstancedBufferAttribute(new Float32Array(score.capacity*4),4)
  arcs.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('axis',arcs)
  geo.instanceCount=0
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    vertexShader,fragmentShader,uniforms:{pixelHeight:pixel},
    depthWrite:false,transparent:true,blending:T.AdditiveBlending
  }))
  mesh.visible=false
  mesh.frustumCulled=false;mesh.renderOrder=14;group.add(mesh)
  const lightSum=new T.Vector3()
  // 転送後に Three.js が範囲リストを空にする。先頭からの1区間ずつを繰り返し使う。
  const lightRange={start:0,count:0},axisRange={start:0,count:0}
  function dirty(attribute,range,count){
    attribute.clearUpdateRanges()
    range.count=count
    attribute.updateRanges.push(range)
    attribute.needsUpdate=true
  }
  let last,retired=false
  // performance.js は再訪猶予の後、親から外し、形状、材質の順で破棄する。
  // 非表示や形状のGPU側だけの解放では、再生用の配列を手放さない。
  function retire(){
    if(group.parent)return
    mesh.material.removeEventListener('dispose',retire)
    retired=true
    mesh.visible=false
    geo.instanceCount=0
    score.dispose()
    discardBuffer(data.buffer)
    discardBuffer(arcs.array.buffer)
  }
  mesh.material.addEventListener('dispose',retire)
  function update(time){
    if(retired)return
    // sample と同じマイクロ秒単位。停止中は反射色だけを戻す。
    const tick=Math.round(time*1e6)
    if(last!==tick){
      last=tick
      const count=score.sample(time,data,arcs.array)
      geo.instanceCount=count
      mesh.visible=count>0
      if(count){
        dirty(arcs,axisRange,count*4)
        dirty(stream,lightRange,count*score.stride)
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
