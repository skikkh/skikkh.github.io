import {rapidWings} from './rapid-beams.js'
import {bankV,shortFans,rangeWeight} from './short-fans.js'
import * as T from './lib/three.module.min.js'

// 水面・水幕と独立した光束。両端を閉じた立体の出口側だけを描画する。
// 視線が中心軸と平行でも、側面の内側に入っても二重に加算しない。
const vertexShader=`
uniform float pixelHeight;
attribute vec3 source,tip,tint;
varying vec3 eyePoint,origin,axis,power;
varying float extent,pixelSlope,fine,grazing,originColumn;
void main(){
  vec3 d=tip-source;
  extent=length(d);
  d/=extent;
  vec3 x=normalize(cross(d,abs(d.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.)));
  vec3 y=cross(d,x);
  origin=(modelViewMatrix*vec4(source,1.)).xyz;
  axis=mat3(modelViewMatrix)*d;
  pixelSlope=2./(pixelHeight*projectionMatrix[1][1]);
  originColumn=source.x;
  fine=step(1.,source.y);
  grazing=(1.-step(.10,abs(d.y)))*(1.-step(10.,abs(source.x)));
  float u=position.z*extent;
  float width=mix(mix(.087+.010*u,.052+.0025*u,fine),.052+.0008*u,grazing);
  float radius=3.4*(width+pixelSlope*max(0.,-origin.z-u*axis.z)*.53);
  vec3 p=source+d*u+radius*(x*position.x+y*position.y);
  eyePoint=(modelViewMatrix*vec4(p,1.)).xyz;
  power=tint*mix(abs(source.x)>60.?.83:.405,.5,fine);
  gl_Position=projectionMatrix*vec4(eyePoint,1.);
}`
const fragmentShader=`
varying vec3 eyePoint,origin,axis,power;
varying float extent,pixelSlope,fine,grazing,originColumn;
void main(){
  vec3 ray=normalize(eyePoint);
  float c=clamp(dot(ray,axis),-1.,1.);
  vec3 lateral=axis-ray*c;
  float s2=dot(lateral,lateral);
  // 視線から有限長の軸への最近点。ほぼ平行なときは中央断面で安定化。
  // 視点が筒内にある場合、目より先の線分を対象にする。
  float ahead=clamp(-dot(origin,axis),0.,extent);
  float midpoint=.5*(ahead+(c>0.?extent:0.));
  float u=mix(midpoint,clamp(-dot(origin,lateral)/max(s2,1.e-7),0.,extent),
              smoothstep(.000001,.00012,s2));
  vec3 center=origin+u*axis;
  float depth=dot(center,ray);
  if(depth<=0.)discard;
  float physical=mix(mix(.087+.010*u,.052+.0025*u,fine),.052+.0008*u,grazing);
  float footprint=pixelSlope*max(0.,-center.z)*.53;
  float width=sqrt(physical*physical+footprint*footprint);
  vec3 miss=center-ray*depth;
  float r2=dot(miss,miss)/(width*width);
  float along=u/extent;
  float axial=smoothstep(-width,.35,u)*(1.-smoothstep(mix(.79,.96,grazing),1.0,along));
  float scatter=(.83+.17*pow(max(-c,0.),3.))*min(3.4,inversesqrt(max(s2,.001)));
  // リング上からの二方向で観測した中央の扇。後方散乱を弱める。
  // 側方の投影筋、低い交差光、客席側からの見え方は維持。
  if(fine<.5 && grazing<.5 && abs(originColumn)<10.)scatter*=mix(1.,0.105,smoothstep(.12,.71,c));
  float flux=(.92*exp(-.58*r2)+.08*exp(-.24*r2))*physical/width;
  float attenuation=mix(1./(1.+mix(.039,.016,grazing)*u),.63+.37*along,fine);
  gl_FragColor=vec4(power*flux*axial*scatter*attenuation,1.);
}`

const capacity=60
export function decodeRays(buffer){
  const frames=new Map()
  for(const [tick,lines] of JSON.parse(new TextDecoder().decode(buffer))){
    if(!Number.isInteger(tick)||tick<0||tick>6940||frames.has(tick))throw Error('後方光束の時刻')
    const rows=new Map()
    for(const row of lines){
      const id=row[0]
      if(row.length!==10||!row.every(Number.isFinite)||!Number.isInteger(id)||id<0||id>=capacity||rows.has(id)
        ||row[5]<=row[2]||row[6]>=row[3]||row.slice(7).some(x=>x<0||x>1))throw Error('後方光束の測定値')
      rows.set(id,row)
    }
    frames.set(tick,rows)
  }
  return frames
}

export function rearRays(group,common,pixelHeight,buffer){
  const frames=decodeRays(buffer)
  const geo=new T.InstancedBufferGeometry(),vertices=[]
  const point=(i,z)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6),z]
  for(let i=0;i<12;i++){
    const a=point(i,0),b=point(i+1,0),c=point(i,1),d=point(i+1,1)
    vertices.push(...a,...b,...c,...b,...d,...c,0,0,0,...b,...a,0,0,1,...c,...d)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  for(const name of ['source','tip','tint']){
    geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage))
  }
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({...common,side:T.BackSide,uniforms:{pixelHeight},vertexShader,fragmentShader}))
  mesh.name='対岸からの光束'
  mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=5
  group.add(mesh)
  const {source,tip,tint}=geo.attributes
  // JET2 の同一灯は重ねず、再測定のない灯を残す。毎回絶対時刻から復元。
  const used=new Uint8Array(capacity)
  function sample(t){
    used.fill(0)
    const q=t*5,i=Math.floor(q),f=q-i,a=frames.get(i),b=frames.get(i+1)
    let n=shortFans(t,source,tip,tint,used)
    if(n)rapidWings(t,used,tint)
    if(!a&&!b)return n
    const w=rangeWeight(t)
    for(let id=0;id<capacity;id++){
      const left=a?.get(id),right=b?.get(id)
      if(!left&&(!right||!f))continue
      const p=left||right,r=right||left
      const scale=id<8||(id>=16&&id<24)?1-w:1
      if(!scale)continue
      const u=left?(1-f)*scale:0,v=right?f*scale:0
      if(used[id]){
        // 新旧の測定区間の境界でも同じ灯を二度描かない。
        const slot=used[id]-1
        tip.setXYZ(slot,tip.getX(slot)*w+p[4]*u+r[4]*v,tip.getY(slot)*w+p[5]*u+r[5]*v,tip.getZ(slot)*w+p[6]*u+r[6]*v)
        tint.setXYZ(slot,tint.getX(slot)+p[7]*u+r[7]*v,tint.getY(slot)+p[8]*u+r[8]*v,tint.getZ(slot)+p[9]*u+r[9]*v)
        continue
      }
      source.setXYZ(n,p[1],p[2],id<24?bankV(p[1],p[3]):p[3])
      tip.setXYZ(n,p[4]+(r[4]-p[4])*f,p[5]+(r[5]-p[5])*f,p[6]+(r[6]-p[6])*f)
      tint.setXYZ(n,p[7]*u+r[7]*v,p[8]*u+r[8]*v,p[9]*u+r[9]*v)
      used[id]=1
      n++
    }
    return n
  }
  return {mesh,sample,used}
}
