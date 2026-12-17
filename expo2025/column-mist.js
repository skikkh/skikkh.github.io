import {sideMist} from './side-mist.js'
import * as T from './lib/three.module.min.js'
import {registerVapor} from './gate-vapor.js'
import {registerReturn} from './gate-return.js'
import {registerGate} from './gate-air.js'
import {unpack} from './data.js'
import {floorPlan,angle,waterY} from './basin-layout.js'

// 見ている方向で変わる水煙の放射。直噴・横切る噴流・門の上の水は別々に動く。
const width=22,height=9,depth=5,n=6941,cells=2*width*height*depth
const source=`
  varying vec3 start,eye;
  void main(){
    start=position;
    eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const absorption=`
  varying vec3 start,eye;
  uniform highp sampler3D energy,vapor;
  uniform float time;
  uniform sampler2D transfer;
  const vec3 bounds=vec3(66.,8.46,19.485);
  void main(){
    vec3 d=normalize(start-eye);
    vec3 farEdge=max((bounds-start)/(d+1e-7),(-bounds-start)/(d+1e-7));
    float len=clamp(min(farEdge.x,min(farEdge.y,farEdge.z)),.0,74.);
    if(len<.01)discard;
    float back=smoothstep(-.5,.6,-d.z);
    float phase=fract(dot(gl_FragCoord.xy,vec2(.754877,.5698403)));
    float delta=len/float(TAPS);
    vec3 sum=vec3(0.);
    float through=1.;
    vec3 lamp=vec3(0.);
    for(int i=0;i<8;i++){
      lamp+=texelFetch(transfer,ivec2(8+i,0),0).rgb;
    }
    lamp*=.125;
    for(int i=0;i<TAPS;i++){
      vec3 p=start+d*(float(i)+.5+.59*(phase-.5))*delta;
      vec3 uv=.5+.5*p/bounds;
      uv.z=clamp(uv.z*.5,.05,.45);
      vec3 light=mix(textureLod(energy,uv,0.).rgb,textureLod(energy,uv+vec3(0.,0.,.5),0.).rgb,back);
      float power=max(light.r,max(light.g,light.b));
      if(power<.014)continue;
      float h=p.y+bounds.y;
      // 時刻を巻き戻しても同じ位置に復元できる移流。大きな塊と飛沫の渦を分ける。
      vec3 t=p*vec3(.082,.062,.091)-time*vec3(.058,.082,-.019);
      float rough=textureLod(vapor,t,0.).r;
      float eddy=textureLod(vapor,t*2.66+rough*.084-vec3(0.,time*.042,0.),0.).r;
      float plume=smoothstep(.335,.746,.62*rough+.38*eddy);
      float water=smoothstep(.0,1.15,h)*(1.-smoothstep(.88,1.,abs(p.x)/bounds.x));
      // 低い観測値には灯具自身のかぶりがある。水柱の間を一様な光の膜で塞がない。
      float cloud=(.034+1.64*plume*plume)*water*smoothstep(.023,.22,power);
      float absorb=1.-exp(-delta*cloud*power*.053);
      // 奥の灯列と観客を結ぶ光路。散乱する水がなければ光の柱を作らない。
      vec3 from=normalize(vec3(.27, .54-8.46,59.2+1.316)-p);
      float axial=dot(from,d);
      float scatter=pow(max(0.,axial),46.);
      vec3 radiance=light*(.79+.37*plume);
      radiance+=lamp*(1.-back)*scatter*water*clamp(power*2.,0.,1.)*.69;
      sum+=through*absorb*radiance;
      through*=1.-absorb;
      if(through<.025)break;
    }
    gl_FragColor=vec4(sum,1.-through);
  }`

export async function columnMist(stage,light,mobile){
  const [bytes,gate,vaporProfile,received]=await Promise.all([unpack('haze-jets'),unpack('gate-air'),unpack('gate-vapor'),unpack('gate-return')])
  registerReturn(light,received)
  registerGate(light,gate)
  registerVapor(light,vaporProfile)
  if(bytes.byteLength<24+4*(n+1)||bytes.byteLength%4)throw Error('水煙の長さ')
  const meta=new Uint32Array(bytes,0,6)
  if(new DataView(bytes).getUint32(0)!==0x464f4732||meta[1]!==n||meta[2]!==width||meta[3]!==height||
     meta[4]!==depth||meta[5]!==2)throw Error('水煙の測定格子')
  const offset=new Uint32Array(bytes,24,n+1)
  const values=new Uint16Array(bytes,24+4*(n+1))
  if(offset[0]!==0||offset[n]*2!==values.length||offset.some((x,i)=>i&&x<offset[i-1]))throw Error('水煙の測定時刻')
  const frames=[new Uint8Array(cells*4),new Uint8Array(cells*4)]
  const loaded=[-1,-1]
  function row(i){
    const k=i&1
    if(loaded[k]!==i){
      const out=frames[k]
      out.fill(0)
      for(let j=offset[i]*2;j<offset[i+1]*2;j+=2){
        const x=values[j]*4,b=values[j+1]
        if(x>=out.length||b>=32768)throw Error('水煙の記録範囲')
        out[x]=b&31;out[x+1]=(b>>5)&31;out[x+2]=b>>10
      }
      sideMist(out,i)
      loaded[k]=i
    }
    return frames[k]
  }
  const rgb=new Uint8Array(cells*4)
  const tex=new T.Data3DTexture(rgb,width,height,depth*2)
  tex.format=T.RGBAFormat
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  const {vapor,time}=light.uniforms
  const uniforms={time,vapor,energy:{value:tex},transfer:{value:null}}
  const cloud=new T.Mesh(new T.BoxGeometry(132,16.92,38.97),new T.ShaderMaterial({
    uniforms,defines:{TAPS:mobile?18:34},vertexShader:source,fragmentShader:absorption,
    depthWrite:false,premultipliedAlpha:true,transparent:true}))
  const [x,z]=floorPlan(-.27,-1.316)
  cloud.position.set(x,waterY+8.46,z)
  cloud.rotation.y=-angle
  cloud.renderOrder=6;cloud.visible=false
  stage.add(cloud)
  let last=-1
  const update=(time,lamps)=>{
    uniforms.transfer.value=lamps
    const u=Math.max(0,Math.min(n-1,time*5))
    if(last===u)return
    last=u
    const i=Math.min(n-2,Math.floor(u)),a=row(i),b=row(i+1)
    let high=0
    const t=u-i,ga=255*(1-t)/31,gb=255*t/31
    for(let j=0;j<rgb.length;j++){
      rgb[j]=a[j]*ga+b[j]*gb+.5
      if(rgb[j]>high)high=rgb[j]
    }
    cloud.visible=high>5
    tex.needsUpdate=true
  }
  return {update}
}
