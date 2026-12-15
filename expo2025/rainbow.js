// 終幕の虹。正面・斜めの光帯と、上から落ちる中央カーテン、両側の扇の青を分離する。
import * as T from './lib/three.module.min.js'
import {wrap} from './light.js'
import {floorPlan,angle,waterY} from './basin-layout.js'
import {unpack} from './data.js'
import {sponsors,intensity,pressureBlue,typeface} from './closing.js'

const cols=46,rows=21,count=216,plane=rows*cols*3
export const spectrum=`
uniform sampler2D prism,aperture;
uniform float lettering;
vec3 radiant(vec2 q,float zone){
  if(any(lessThan(q,vec2(.0)))||any(greaterThan(q,vec2(1.))))return vec3(0.);
  vec2 p=(.5+q*vec2(45.,20.)+vec2(0.,zone*21.))/vec2(46.,63.);
  vec2 d=min(q,1.-q)*vec2(44.,19.);
  return texture2D(prism,p).rgb*smoothstep(0.,1.,min(d.x,d.y));
}
vec3 curtainRays(vec2 q){
  // 終幕は角度が同じでも、落下する細い筋と霧とで光路長が変わる。
  vec2 mask=vec2(.5+q.x/10.94,(q.y-3.72)/8.55);
  vec3 logo=vec3(0.);
  if(all(greaterThan(mask,vec2(0.)))&&all(lessThan(mask,vec2(1.)))){
    vec2 lanes=texture2D(aperture,mask).rg;
    logo=lanes.r*vec3(.943,.974,1.)+lanes.g*vec3(.246,.794,.929);
  }
  vec3 arch=radiant(vec2(q.x/12.24+.5,(q.y-13.91+.012*q.x*q.x)/2.1156+.5),2.);
  // 虹の上端は暖色、下端は紫。上端の赤い細線は水滴中の青と分離して扱う。
  float f=(q.y-13.91+.012*q.x*q.x);
  float red=smoothstep(.24,.70,f),blue=1.-smoothstep(-.49,-.12,f);
  arch*=vec3(.9+red*.79,1.04-.87*red-.44*blue,.91-.71*red+.245*blue);
  arch+=vec3(.083,.018,.054)*blue*arch.b;
  return arch+.895*lettering*logo;
}
`
// 竣工写真の日本語2行・欧文・社名の光学マスク。幕が無い場所には出力しない。
// ロゴタイプの曲線と組版を光路側で描き、幕の裏からは左右の文字が逆に見える。
function stencil(){
  const sheet=document.createElement('canvas')
  sheet.width=1536;sheet.height=1200
  const ink=sheet.getContext('2d')
  ink.scale(1536/425,1200/332)
  ink.translate(425,-112);ink.scale(-1,1)
  ink.fillStyle='#f00'
  ink.save()
  ink.translate(25.3,147.9)
  ink.scale(.523,.512)
  ink.fill(new Path2D(typeface),'evenodd')
  ink.restore()
  ink.fillStyle='#0f0'
  for(const [i,x,w] of [[0,31,183],[1,231,181]]){
    ink.save();ink.translate(x,364);ink.scale(w/361.,.47)
    ink.fill(new Path2D(sponsors[i]),'evenodd')
    ink.restore()
  }
  const result=new T.CanvasTexture(sheet)
  result.anisotropy=4
  result.premultiplyAlpha=true
  result.needsUpdate=true
  return result
}
export function optics(){
  return {prism:wrap(null),aperture:wrap(null),lettering:wrap(0)}
}
const turbulence=`
float hash(vec2 v){
 vec3 h=fract(v.xyx*.1031);h+=dot(h,h.zxy+33.33);
 return fract((h.x+h.y)*h.z);
}
float noise(vec2 v){
 vec2 ip=floor(v),a=fract(v);a=a*a*(3.-2.*a);
 return mix(mix(hash(ip),hash(ip+vec2(1.,0.)),a.x),
    mix(hash(ip+vec2(0.,1.)),hash(ip+1.),a.x),a.y);
}
`
// 各層は同じ噴射口から速度の違う束を放つ。重力で落ちて虹の光を横切る。
// 前面から同じ形に見えても横からは数束に分かれ、遅い粒ほど手前で落ちる。
const vertex=turbulence+`
attribute vec2 launch;
uniform float time;
varying vec3 stream;
varying vec4 cell;
void main(){
 float side=launch.x;
 float layer=launch.y;
 float signX=side<.5?1.:-1.;
 float r=uv.x, phi=uv.y;
 float origin=mix(37.56,38.49,side)+.387*layer;
 float source=mix(-4.06,-3.30,side)-.245*layer;
 float end=mix(19.22,20.22,side);
 float summit=mix(15.17,15.56,side);
 float lo=uv.y;
 float range=origin-end;
 float speed=sqrt(19.62*summit);
 float progress=mix(.333,1.004,lo);
 float span=range*mix(.79,1.079,smoothstep(.0,1.,lo));
 float extent=span*(1.49+.22*(1.-lo));
 float dx=r*extent;
 float vy=speed*progress;
 float vx=span*9.81/speed;
 float age=dx/vx;
 float born=time-age;
 float y=.061+age*(vy-4.905*age);
 float distanceAlong=origin-dx;
 float dz=(noise(vec2(layer*4.+3.,phi*3.1))-.5)*.22;
 // 斜め・正面で重なった光帯の奥行き。水平方向に近い層ほど手前へ回り込む。
 float x=abs(distanceAlong);
 float plane=-3.54+.49*smoothstep(14.34,16.2,x)+.24*smoothstep(16.2,17.84,x)
     +.15*smoothstep(17.84,19.42,x)+.70*smoothstep(19.42,21.69,x);
 float path=mix(source,plane,smoothstep(.0,1.22,age))+age*(.54*(layer-.5)+dz);
 vec2 phase=vec2(born*2.1+layer*7.,phi*8.2);
 y+=age*age*(noise(phase)-.5)*(.28+.38*lo);
 stream=vec3(signX*distanceAlong,y,path);
 cell=vec4(r,phi,side,layer);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(stream,1.);
}`
const fragment=spectrum+turbulence+`
uniform vec2 blue;
uniform float time,exposureScale;
varying vec3 stream;
varying vec4 cell;
void main(){
 if(stream.y<=0.)discard;
 float x=abs(stream.x);
 float r=cell.x,phi=cell.y,side=cell.z;
 float height=mix(13.46-.015*x*x,13.29-.0129*x*x,side);
 float diameter=mix(mix(1.63,1.45,clamp(.2*(x-14.),0.,1.)),1.47,clamp(.25*(x-19.),0.,1.))+.38*clamp(.25*(x-23.),0.,1.);
 float age=r*sqrt(2.*mix(15.17,15.56,side)/9.81)*(1.49+.22*(1.-phi));
 float frame=time-age;
 float z=cell.w;
 vec2 phase=vec2(frame,phi+.013*age)*vec2(4.1,33.)+z*16.;
 float coarse=noise(phase);
 float small=noise(3.4*phase);
 float grain=hash(floor(gl_FragCoord.xy)+floor(6.*stream.yx));
 float amount=.24+.79*coarse+.39*small+.22*grain;
 float edge=smoothstep(0.,.087,phi)*(1.-smoothstep(.796,1.,r));
 float wobble=(coarse-.5)*.047+(small-.5)*.038;
 float band=(stream.y-height+wobble)/diameter;
 vec3 spectrumGlow=radiant(vec2((x-10.5)/18.25,.5+band/1.64),side);
 float purity=max(max(spectrumGlow.r,spectrumGlow.b),spectrumGlow.g);
 spectrumGlow=max(vec3(0.),spectrumGlow*1.22-.22*purity);
 float blueFlux=side<.5?blue.x:blue.y;
 float cap=pow(clamp(phi,0.,1.),36.);
 float core=exp(-pow(abs(phi-.982)*112.,2.));
 vec3 scattered=vec3(.26,.36,1.)*blueFlux*(.22+.74*phi+1.09*cap+1.31*core);
 vec3 color=scattered+spectrumGlow*1.03;
 if(!(max(max(color.r,color.g),color.b)>.0003&&edge>.0002))discard;
 gl_FragColor=vec4(color*edge*amount*exposureScale,1.);
}`
function fans(group,opt,clock,mobile,blue){
  const n=mobile?4:7
  const q=new T.PlaneGeometry(1,1,mobile?74:123,mobile?47:69)
  const geometry=new T.InstancedBufferGeometry()
  geometry.index=q.index
  geometry.setAttribute('uv',q.attributes.uv)
  geometry.setAttribute('position',q.attributes.position)
  const entries=[]
  for(let k=0;k<n;k++)for(let side=0;side<2;side++)entries.push(side,-1+2*k/(n-1))
  geometry.setAttribute('launch',new T.InstancedBufferAttribute(new Float32Array(entries),2))
  geometry.instanceCount=n*2
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms:{...opt,time:clock,blue,exposureScale:wrap(1/n)},
    side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,blending:T.AdditiveBlending,
    vertexShader:vertex,fragmentShader:fragment}))
  const [x,z]=floorPlan(0,0)
  mesh.name='終幕の投光と両翼の噴水'
  mesh.position.set(x,waterY,z);mesh.rotation.y=-angle
  mesh.renderOrder=6;mesh.frustumCulled=false;mesh.visible=false
  group.add(mesh)
  return mesh
}
export async function rainbow(group,opt,clock,mobile){
  const measurements=new Uint8Array(await unpack('prism'))
  if(measurements.length!==plane*3*count||intensity.length!==count+5||pressureBlue.length!==count+5)throw Error('虹の照度の標本数')
  const band=new Uint8Array(plane*4)
  const texture=new T.DataTexture(band,cols,rows*3,T.RGBAFormat)
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.unpackAlignment=1
  opt.prism.value=texture
  opt.aperture.value=stencil()
  const blue=wrap(new T.Vector2())
  const mesh=fans(group,opt,clock,mobile,blue)
  let last=-1
  function update(t){
    mesh.visible=t>=1347.2
    if(t<1344){last=-1;opt.lettering.value=0;return}
    if(last===t)return
    last=t
    const f=Math.min(220,(t-1344)*5),j=Math.min(219,Math.floor(f)),a=f-j
    opt.lettering.value=(intensity[j]*(1-a)+intensity[j+1]*a)/255
    const A=pressureBlue[j],B=pressureBlue[j+1]
    blue.value.set(A[0]+(B[0]-A[0])*a,A[1]+(B[1]-A[1])*a).multiplyScalar(.0061)
    const stride=plane*3,b=Math.max(0,j-5)*stride
    for(let k=0,p=0;k<stride;p+=4){
      for(let c=0;c<3;c++,k++)band[p+c]=measurements[b+k]*(1-a)+measurements[b+stride+k]*a+.5
      band[p+3]=255
    }
    texture.needsUpdate=true
  }
  return {update}
}
