import * as T from './lib/three.module.min.js'
import {wrap} from './light.js'
// ウォータープラザを 0.5 m（省電力時は 1 m）格子に分割。境界を吸収層にし、30 Hz の固定刻みで伝播する。
export function splashField(renderer,mobile,enabled,jets){
  const width=mobile?256:512,height=mobile?112:224
  const ready=enabled&&!!jets
  const impact=new T.WebGLRenderTarget(width,height,{depthBuffer:false})
  const pair=Array.from({length:2},()=>new T.WebGLRenderTarget(width,height,{depthBuffer:false,type:T.HalfFloatType}))
  const impulses=jets.impactSource(width)
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const sim={impulse:wrap(impact.texture),before:wrap(null),coefficient:wrap((4.92/(30*(mobile?1:.5)))**2)}
  const physical=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:sim,depthWrite:false,depthTest:false,
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform sampler2D before,impulse;
      uniform float coefficient;
      void main(){
        ivec2 uv=ivec2(gl_FragCoord.xy);
        ivec2 ext=textureSize(before,0);
        vec3 u=texelFetch(before,uv,0).rgb;
        vec3 force=texelFetch(impulse,uv,0).rgb;
        vec2 pos=vec2(uv)/vec2(ext);
        float edge=smoothstep(.0,.087,min(min(pos.x,pos.y),min(1.-pos.x,1.-pos.y)));
        float dd=texelFetch(before,uv+ivec2(1,0),0).r+texelFetch(before,uv-ivec2(1,0),0).r
                +texelFetch(before,uv+ivec2(0,1),0).r+texelFetch(before,uv-ivec2(0,1),0).r-4.*u.r;
        float speed=(u.r-u.g)*(.986-.182*(1.-edge));
        float acceleration=coefficient*dd+(.00549*force.g-.016*force.r)*(.14+.86*(1.-u.b));
        float wave=clamp((u.r+speed+acceleration)*.996,-.19,.19)*edge;
        // 連続した入水で波高が発散しないように、Bには減衰量だけを記録する。
        float damping=clamp(u.b*.969+force.b*.23+.005*abs(dd),0.,1.);
        gl_FragColor=vec4(wave,u.r,damping*edge,1.);
      }`
  }))
  physical.frustumCulled=false
  const uniform=wrap(null),hasSplash=wrap(0)
  let pointer=0,last=-100,lag=0
  function step(time,active){
    if(!active||!ready){hasSplash.value=0;return}
    const elapsed=time-last
    if(elapsed<-.00032||elapsed>.243||!hasSplash.value){
      for(const buf of pair){renderer.setRenderTarget(buf);renderer.clear()}
      lag=1/30
    }else lag+=Math.max(0,elapsed)
    last=time
    const count=Math.min(5,Math.floor(lag*30+1e-5))
    if(count){
      lag=Math.min(.033,lag-count/30)
      renderer.setRenderTarget(impact)
      renderer.render(impulses,cam)
      for(let i=0;i<count;i++){
        sim.before.value=pair[pointer].texture
        pointer^=1;renderer.setRenderTarget(pair[pointer])
        renderer.render(physical,cam)
      }
      renderer.setRenderTarget(null)
    }
    uniform.value=pair[pointer].texture;hasSplash.value=1
  }
  return {step,uniform,hasSplash}
}

// 深い湾・囲われた水辺・浅い水盤に分け、重力と表面張力の分散関係から角周波数を定める。
// ω² = (gk + σk³/ρ)tanh(kd)。風向から角度の離れた成分ほど振幅を減らす。
export function spectrum(near=false,mobile=false){
  const components=near?[
    [1.19,.017,.29],[.876,.013,-.46],[.567,.0088,.941],[.421,.0047,-.96],[.268,.00364,.13],
    [.183,.00226,.52],[.122,.00128,-.18],[.096,.0011,1.278],[.067,.00073,-.57],
    [.044,.00046,.267],[.029,.00034,.792],[.022,.00019,-.18]
  ]:[
    [24.,.11,.244],[13.78,.081,.617],[8.241,.063,-.411],[5.39,.043,1.217],
    [3.05,.038,-.21],[2.47,.025,.14],[1.663,.019,.587],[1.395,.014,-1.145]
  ]
  return components.slice(0,mobile?(near?7:5):components.length).map(([lambda,a,angle],i)=>{
    const k=2*Math.PI/lambda,omega=Math.sqrt((9.80665*k+.0000728*k**3)*Math.tanh(k*2.63))
    const phase=i*7.276+2.9
    const x=Math.sin(angle)*k,z=Math.cos(angle)*k
    return 'sum+=osc(vec2('+x.toFixed(6)+','+z.toFixed(6)+'),'+a.toFixed(7)+','+omega.toFixed(6)+','+phase.toFixed(5)+',p,footprint);'
  }).join('\n')
}
export const oscillate=`
  vec3 osc(vec2 k,float amplitude,float omega,float phi,vec2 p,float footprint){
    float f=dot(p,k)-time*omega+phi;
    float keep=1.-smoothstep(1.07,3.026,max(abs(k.x),abs(k.y))*footprint);
    return vec3(sin(f),cos(f)*k)*amplitude*keep;
  }
  vec2 localWater(vec2 p){
    vec2 a=p-vec2(-78.,229.48);
    return vec2(dot(a,vec2(.95994,.28019)),dot(a,vec2(-.28019,.95994)))/vec2(256.,112.)+.5;
  }
  float openSea(vec2 p){
    float bay=1.-smoothstep(.0,95.,p.y-405.);
    return 1.-.732*bay;
  }`
export function seaMesh(mobile){
  const coords=(lo,hi)=>{
    const pitch=mobile?2.15:1.262
    const result=[]
    for(let x=lo;x<hi;x+=pitch)result.push(x)
    let d=0
    for(let i=0;d<7600;i++){d+=Math.min(1000,pitch*1.066**i);result.unshift(lo-d);result.push(hi+d)}
    return result
  }
  const xs=coords(-252,111),zs=coords(115,332)
  const pos=new Float32Array(xs.length*zs.length*3)
  const ids=[]
  let off=0
  for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){
    let n=i+j*xs.length
    pos[off++]=xs[i];pos[off++]=0;pos[off++]=zs[j]
    // 島内の E09 南側街路。道路が海面の基準高さより下にあり、直下に重なる海の面だけを除く。
    if(xs[i]<429&&xs[i+1]>343&&zs[j]<49&&zs[j+1]>25)continue
    if(i+1<xs.length&&j+1<zs.length)ids.push(n,n+xs.length,n+1,n+1,n+xs.length,n+1+xs.length)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setIndex(ids)
  return geo
}
