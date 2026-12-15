import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {floorPlan,waterY,angle} from './basin-layout.js'

// 門の上を旋回する水。1コマ内の各点は違う時刻に放出されている。
// 観測した首振りを放出時の初速に変換し、抵抗と重力を積分してから光を受ける。
const flow=`
uniform vec4 fit[16];
uniform sampler2D radiance;
uniform float pixelHeight,time;
uniform vec3 observer;
varying vec3 flux;
varying float thickness;
#ifdef TWIST
uniform sampler2D bands;
float ray(float x,float y,float k){
  vec3 a=texture2D(bands,vec2(x,(k+.5)*.25)).rgb;
  float r=(y-a.y*17.)/max(.65,a.z*(255./42.));
  return a.x*exp(-.5*r*r);
}
vec3 wavelength(vec3 q){
  vec3 sampleFrom=vec3(-33.25003,2.670953,-50.021967);
  vec2 at=sampleFrom.xy+(q.xy-sampleFrom.xy)*(sampleFrom.z/(sampleFrom.z-q.z));
  float x=at.x*.025+.5,y=at.y-17.9165;
  vec3 c=vec3(ray(x,y,1.),ray(x,y,2.),ray(x,y,3.));
  return (ray(x,y,0.)*.848+c*1.45)*(1.-smoothstep(17.,20.5,abs(at.x)));
}
#endif
vec3 measure(float age,float j,vec3 q,float haze){
  float s=(age*(83./2.54)+.5)/84.;
  vec3 f=texture2D(radiance,vec2(s,(j+.5)/float(ROWS))).rgb;
  vec3 b=texture2D(radiance,vec2(s,(j+.5+float(JETS))/float(ROWS))).rgb;
  vec3 view=normalize(observer-vec3(0.,23.,0.));
  float rear=smoothstep(-.05,.79,view.z);
  #ifdef TWIST
    vec3 l=texture2D(radiance,vec2(s,(j+4.5)/6.)).rgb;
    float seen=smoothstep(1143.74,1144.86,time)*(1.-smoothstep(1203.42,1204.13,time));
    float lateral=seen*smoothstep(.034,.54,-view.x)*(1.-smoothstep(-.71,.15,view.z));
    vec3 spectrum=wavelength(q);
    vec3 scatter=mix(l*.618,spectrum*.478,.68+.301*haze);
    f=mix(f*(1.54+.78*haze),scatter,lateral);
  #endif
  return mix(f,b*.911,rear);
}
void main(){
  int j=gl_VertexID/COUNT;
  vec4 a=fit[4*j],b=fit[4*j+1],c=fit[4*j+2],d=fit[4*j+3];
  float age=2.54*fract(time/2.54+position.z);
  float emitted=time-age;
  float scatter=fract(abs(position.x*17.877-position.y*51.37));
  float tail=smoothstep(.063,.194,scatter);
  float fine=smoothstep(.225,.48,scatter);
  float mist=smoothstep(.48,.738,scatter);
  float pressure;
  float p,dir,drag,speed,vz,z0;
  #ifdef TWIST
    p=((emitted-1152.)*.35-a.z)*6.2831853;
    dir=b.x*sin(p)+b.y*sin(3.*p);
    speed=a.w+c.w*cos(2.*p);
    drag=b.z;
    vz=b.w+c.x*cos(p)+c.z*sin(p);
    z0=c.y;
    pressure=smoothstep(1133.8,1134.23,emitted)*(1.-smoothstep(1203.51,1204.03,emitted));
  #else
    p=((emitted-1211.)*.535-a.z)*6.2831853;
    dir=sign(a.x)*(b.x*cos(p)+b.y+c.w*sin(2.*p)+d.y*cos(2.*p));
    speed=a.w+d.x*cos(p);
    drag=b.z;
    vz=b.w+c.y*sin(p)+c.z*cos(p);
    z0=c.x;
    pressure=smoothstep(1203.52,1203.98,emitted)*(1.-smoothstep(1218.46,1219.21,emitted));
  #endif
  pressure*=1.-smoothstep(1.18,2.5,age);
  if(pressure<.001){gl_Position=vec4(3.,3.,3.,1.);return;}
  float wave=sin(emitted*26.+float(j)*.71)*sin(emitted*37.83);
  float r=.076+age*(.097+.446*age);
  float breakup,falloff;
  #ifdef TWIST
    breakup=smoothstep(.19,.74,age);
    falloff=1.-smoothstep(.53,1.31,age);
  #else
    breakup=smoothstep(.18,.81,age);
    falloff=1.-smoothstep(.63,1.16,age);
  #endif
  float drape=fine*breakup;
  float D=(1.-exp(-drag*age))/drag;
  // 砕けた小粒の減速は、高さだけを縮めず飛行方向と重力へ別々に適用する。
  float release=age*(.73-.49*scatter);
  float flight=age-release;
  float drop=drag+drape*(.15+(.42+2.63*position.z)*mist);
  float jetTime=(1.-exp(-drag*release))/drag;
  float airTime=(1.-exp(-drop*flight))/drop;
  float v=speed*(1.+tail*.028*position.y-.056*mist);
  D=jetTime+airTime*exp(-drag*release);
  vec3 q=vec3(a.x,a.y+17.9165,z0)+D*vec3(v*sin(dir),v*cos(dir),vz);
  q.y+=9.81*((jetTime-release)/drag-jetTime*airTime+(airTime-flight)/drop);
  vec3 across=vec3(cos(dir),-sin(dir),0.);
  float drift=airTime*drape;
  q+=across*(r*(position.x*(.071+tail)+wave*.088));
  q.y+=drift*(2.24*position.y+1.24*wave)+drape*age*position.x*.74;
  q.x+=drift*(1.92*position.x+.98*wave)+drape*age*position.y;
  q.z+=drift*(2.27*position.x+.55*position.y);
  q.z+=r*position.y*(.238+tail*1.27);
  float burst=mist*breakup;
  q+=burst*vec3(2.86*position.y,-1.49+2.02*position.x,1.83*position.y)*min(1.,age*.88);
  #ifdef TWIST
    q.x+=burst*min(1.,age)*2.28*position.x;
    q.y-=burst*min(1.45,age)*1.18;
  #endif
  float wet=pressure*mix(smoothstep(17.975,18.51,q.y),smoothstep(10.4,16.4,q.y),burst*smoothstep(6.,12.,abs(q.x)));
  vec4 eye=modelViewMatrix*vec4(q,1.);
  gl_Position=projectionMatrix*eye;
  float scale=.5*pixelHeight*projectionMatrix[1][1]/max(.01,-eye.z);
  float radius=(.103+age*.147+.86*r*tail+drape*(.57+3.57*mist))*(.75+.53*scatter);
  float size=clamp(radius*scale,1.23,87.);
  gl_PointSize=size;
  vec3 rgb=measure(age,float(j),q,drape);
  float h=max(rgb.r,max(rgb.g,rgb.b));
  rgb=max(vec3(0.),rgb*1.09-.09*h);
  float portion=(.029+.48*r+.49*drift+burst*(.198+.283*age))*scale*scale/(size*size);
  float energy=min(3.8,portion*6100./float(COUNT));
  float outer=mix(falloff,1.,drape);
  #ifndef TWIST
    outer*=1.-.44*smoothstep(1.2,1.64,age);
  #endif
  // 水滴の数が多い交差部ほど吸収も増える。同じ場所を単純に足して白くしない。
  float loading=(.44+.275*drape)*(1.+.23*wave);
  thickness=energy*wet*outer*loading*smoothstep(.001,.043,h);
  #ifdef TWIST
    thickness*=(1.-.73*(1.-smoothstep(1144.93,1146.4,time)))*(1.+4.22*burst);
  #else
    thickness*=1.+1.09*burst;
  #endif
  flux=rgb*(1.77+.16*h)*(.94+.12*scatter)*(.94+.17*wave);
  flux*=(1.-.37*mist)*mix(.59,1.,smoothstep(.0,.19,h));
}`
const fragment=`
varying vec3 flux;
varying float thickness;
void main(){
  vec2 v=gl_PointCoord-.5;
  float a=max(0.,exp(-16.*dot(v,v))-.0184);
  float opacity=1.-exp(-a*thickness*.47);
  gl_FragColor=vec4(flux*opacity,.49*opacity);
}`
const width=84
function bank(group,clock,pixelHeight,raw,twist,mobile){
 const jets=twist?2:4,rows=twist?6:8,n=twist?367:93
 const stride=rows*width*3
 const base=4*84+(twist?0:367*6*width*3)
 const light=new Uint8Array(raw,base,stride*n)
 const stats=new Float32Array(raw,twist?0:14*2*4,jets*14)
 const fit=new Float32Array(64)
 for(let i=0;i<jets;i++)fit.set(stats.subarray(14*i,14*i+14),16*i)
 const rad=new T.DataTexture(new Uint8Array(width*rows*4),width,rows,T.RGBAFormat)
 rad.magFilter=rad.minFilter=T.LinearFilter
 const count=mobile?2670:6940
 const q=new Float32Array(3*count*jets)
 for(let i=0;i<count*jets;i++){
  const theta=i*2.399963229728653
  const r=Math.sqrt(-2.*Math.log(Math.max(.002,1.-(i*.7548776662467)%1)))
  q.set([r*Math.cos(theta),r*Math.sin(theta),(i*.569840290998)%1],3*i)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(q,3))
 const observer=new T.Vector3()
 const defs={JETS:jets,COUNT:count,ROWS:rows}
 if(twist)defs.TWIST=1
 const opt={time:clock,pixelHeight,fit:{value:fit},radiance:{value:rad},observer:{value:observer}}
 const spectra=twist?new Uint8Array(raw,742728):null
 if(twist){
   const bands=new T.DataTexture(new Uint8Array(16*4*4),16,4,T.RGBAFormat)
   bands.magFilter=bands.minFilter=T.LinearFilter
   opt.bands={value:bands}
 }
 const mat=new T.ShaderMaterial({defines:defs,vertexShader:flow,fragmentShader:fragment,uniforms:opt,
  transparent:true,premultipliedAlpha:true,depthWrite:false})
 const pts=new T.Points(geo,mat)
 pts.renderOrder=7;pts.frustumCulled=false
 pts.name=twist?'夜の虹　上梁の旋回':'パレード　内側と外側の水の扇'
 pts.onBeforeRender=(_renderer,_scene,cam)=>{pts.worldToLocal(observer.setFromMatrixPosition(cam.matrixWorld))}
 group.add(pts)
 let last=-1
 const data=rad.image.data
 const t0=twist?1133.6:1203.
 return t=>{
  if(last===t)return
  last=t
  const u=(t-t0)*5
  pts.visible=u>=0&&u<n-1
  if(!pts.visible)return
  const i=Math.floor(u),v=u-i
  for(let m=0,k=i*stride;m<data.length;m+=4,k+=3){
   data[m]=light[k]+(light[k+stride]-light[k])*v+.5
   data[m+1]=light[k+1]+(light[k+1+stride]-light[k+1])*v+.5
   data[m+2]=light[k+2]+(light[k+2+stride]-light[k+2])*v+.5
   data[m+3]=255
  }
  rad.needsUpdate=true
  if(twist){
   const spec=opt.bands.value,arr=spec.image.data
   const span=16*4*3
   for(let m=0,k=i*span;m<arr.length;m+=4,k+=3){
    for(let j=0;j<3;j++)arr[m+j]=spectra[k+j]*(1-v)+spectra[k+span+j]*v+.5
    arr[m+3]=255
   }
   spec.needsUpdate=true
  }
 }
}
export async function petals(group,clock,pixelHeight,mobile){
 const raw=await unpack('petals')
 if(raw.byteLength!==813192||!new Float32Array(raw,0,84).every(Number.isFinite))throw Error('上梁の噴流の数値')
 const local=new T.Group(),[x,z]=floorPlan(0,0)
 local.position.set(x,waterY,z)
 local.rotation.y=-angle
 const pulse=bank(local,clock,pixelHeight,raw,true,mobile)
 const fan=bank(local,clock,pixelHeight,raw,false,mobile)
 group.add(local)
 local.visible=false
 return {update(t){
   local.visible=t>=1133.6&&t<1221.4
   if(!local.visible)return
   pulse(t);fan(t)
 }}
}
