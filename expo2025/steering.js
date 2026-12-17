import {sideFlow} from './side-flow.js'
import {sideJetCode,sideJetLight} from './side-jet-light.js'
import {spraySections,sprayCode} from './jet-spray.js'
import {bankV} from './short-fans.js'
import {rearRays} from './rear-rays.js'
import * as T from './lib/three.module.min.js'
import {frame} from './arch-layout.js'
import {unpack} from './data.js'
import {angle,waterY,floorPlan} from './basin-layout.js'

// 公式秒での疎な観測。再生の履歴に依存せず、欠測区間を跨いで点灯させない。
function parse(buffer){
  const v=new DataView(buffer)
  let p=0
  function byte(){return v.getUint8(p++)}
  function short(){p+=2;return v.getUint16(p-2,true)}
  function coord(){p+=2;return v.getInt16(p-2,true)*.01}
  function time(){p+=4;return v.getUint32(p-4,true)*.001}
  if(String.fromCharCode(byte(),byte(),byte(),byte())!=='JET2')throw Error('操向噴水の形式')
  const jets=short(),rays=short(),size=short()
  const lanes=Array.from({length:32},()=>[])
  function read(row,i,water){
    row[i]=coord();row[i+1]=coord();row[i+2]=coord()
    if(water)row[i+3]=byte()*.01
    row[i+4]=byte()/255;row[i+5]=byte()/255;row[i+6]=byte()/255
  }
  if(size!==20)throw Error('操向噴水の断面数')
  for(let i=0;i<jets+rays;i++){
    const water=i<jets,id=byte()+(water?0:8),n=short()
    if(id>31||(water&&id>7)||n<2)throw Error('噴流・光線の区間')
    const start=water?null:[coord(),coord(),coord()]
    const times=new Float64Array(n),stride=water?size*8:8,values=new Float32Array(n*stride)
    for(let k=0;k<n;k++){
      times[k]=time()
      if(k&&(times[k]<=times[k-1]||times[k]-times[k-1]>.291))throw Error('観測時刻の間隔')
      for(let j=0;j<stride;j+=8)read(values,k*stride+j,water)
    }
    if(water){
      // 門上の立ち上がりから得た代表速度で移流。変動する長さで絶対再生時刻を割らない。
      let distance=0,previous=0
      for(let k=0;k<n;k++){
        const base=k*stride
        let length=0
        for(let a=base+8;a<base+stride;a+=8)length+=Math.hypot(values[a]-values[a-8],values[a+1]-values[a-7],values[a+2]-values[a-6])
        if(k)distance+=36*(times[k]-times[k-1])/Math.max(1,length+previous)
        previous=length
        values[base+7]=length
        values[base+15]=distance+id*.618033989
      }
    }
    lanes[id].push({start,times,values,stride,end:times[n-1]})
  }
  if(p!==buffer.byteLength)throw Error('操向噴水の長さ')
  for(const lane of lanes)lane.sort((a,b)=>a.times[0]-b.times[0])
  return {size,lanes}
}
function find(a,t,get){
  let l=0,r=a.length
  while(l<r){
    const i=(l+r)>>1
    if(get(a[i])<=t)l=i+1
    else r=i
  }
  return l-1
}
const first=s=>s.times[0],identity=x=>x

// 各実測断面に沿って芯と散った水粒を流す。重力・旋回による曲がり自体は測った中心線に含まれる。
const droplets=`
uniform sampler2D track;
${sprayCode}
${sideJetCode}
uniform float pixelHeight;
varying vec3 flux;
void main(){
  int jet=gl_VertexID/COUNT;
  float lengthM=texelFetch(track,ivec2(1,jet),0).w;
  vec3 root=texelFetch(track,ivec2(0,jet),0).xyz;
  bool side=root.y<1.;
  vec3 grain=side?sideGrain(root.x):position;
  float phase=fract(grain.x+texelFetch(track,ivec2(3,jet),0).w);
  float t=phase*(1.28-.28*phase);
  float h=t*19.;
  int k=min(18,int(h))*2;
  float f=h-float(k/2);
  vec4 section=mix(texelFetch(track,ivec2(k,jet),0),texelFetch(track,ivec2(k+2,jet),0),f);
  vec3 rgb=mix(texelFetch(track,ivec2(k+1,jet),0).rgb,texelFetch(track,ivec2(k+3,jet),0).rgb,f);
  // 測った中心線は動かさず、各節の両側を使って飛沫の断面方向を連続にする。
  vec3 left=texelFetch(track,ivec2(k,jet),0).xyz;
  vec3 right=texelFetch(track,ivec2(k+2,jet),0).xyz;
  vec3 before=texelFetch(track,ivec2(max(0,k-2),jet),0).xyz;
  vec3 after=texelFetch(track,ivec2(min(38,k+4),jet),0).xyz;
  vec3 d=mix(right-before,after-left,f);
  d=length(d)>.001?normalize(d):vec3(0.,1.,0.);
  vec3 a=normalize(cross(d,abs(d.z)<.9999?vec3(0.,0.,1.):vec3(1.,0.,0.)));
  vec3 b=cross(d,a);
  float radius=section.w;
  float seed=fract(grain.y*31.771+grain.z*13.804);
  float spread=seed<.27?(side?.68:.23):1.;
  vec3 q=section.xyz+spread*disperse(jet,k/2,f,section,d,grain.y*a+grain.z*b);
  // 水面下および梁の内部だけを除く。門の外に落ちる水は落下を続ける。
  const float angle=${frame.skew};
  vec2 local=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*q.xz;
  bool roof=q.y>${frame.soffit}&&q.y<${frame.top}&&abs(local.x)<${frame.width/2}&&abs(local.y)<${frame.depth/2};
  if(q.y<0.||roof){
    gl_Position=vec4(3.,3.,0.,1.);gl_PointSize=1.;flux=vec3(0.);return;
  }
  vec4 eye=modelViewMatrix*vec4(q,1.);
  float scale=.5*(side?sprayHeight:pixelHeight)*projectionMatrix[1][1]/max(1.,-eye.z);
  // 粒の数を倍にし、同じ断面を小さい粒で被覆する。エネルギーの積分には変更前の径を使う。
  float original=clamp(scale*(.17+.52*radius)*(.71+.74*seed),1.12,30.);
  float width=max(1.12,original*(side?.50:inversesqrt(2.)));
  gl_PointSize=width;
  gl_Position=projectionMatrix*eye;
  float pixels=lengthM*scale*(side?radius*scale:max(.34,radius*scale));
  float energy=min(1.55,23.*pixels/(float(COUNT)*original*original))*.5*original*original/(width*width);
  float edge=side?sideWaterEdge(q.y,radius,t):(1.-smoothstep(.78,1.,t))*smoothstep(0.,.035,t);
  flux=rgb*energy*(.71+.56*seed)*edge;
}`

export async function steering(stage,light,pixelHeight,mobile){
  const [water,optics,profiles]=await Promise.all([unpack('steering'),unpack('rear-rays'),unpack('jet-spray')])
  const {size,lanes}=parse(water)
  const flow=sideFlow()
  const air=spraySections(profiles,parse,lanes)
  const group=new T.Group(),[x,z]=floorPlan(0,0)
  group.position.set(x,waterY,z);group.rotation.y=-angle
  group.name='水上舞台・操向噴水と上向きの光束'
  const common={transparent:true,depthWrite:false,blending:T.AdditiveBlending}
  const {mesh:spots,sample,used}=rearRays(group,common,pixelHeight,optics)
  const table=new Float32Array(size*8*8)
  const track=new T.DataTexture(table,size*2,8,T.RGBAFormat,T.FloatType)
  const count=mobile?2200:5120,pts=new Float32Array(count*8*3)
  for(let i=0;i<count*8;i++){
    const r=Math.sqrt(-2*Math.log(Math.max(.004,1.-(i*.7548776662467)%1)))
    const a=i*2.3999632297
    pts.set([(i*.569840291)%1,r*Math.cos(a),r*Math.sin(a)],3*i)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.BufferAttribute(pts,3))
  const spray=new T.Points(geom,new T.ShaderMaterial({...common,defines:{COUNT:count},
    uniforms:{track:{value:track},scatterWidth:{value:air.texture},pixelHeight},vertexShader:droplets,fragmentShader:`
    varying vec3 flux;
    void main(){
      vec2 d=gl_PointCoord-.5;
      gl_FragColor=vec4(flux*max(0.,exp(-18.*dot(d,d))-.011),1.);
    }`}))
  spray.renderOrder=7;spray.frustumCulled=false;spray.visible=false
  group.add(spray);stage.add(group)
  const falling=air.falling(group,common,pixelHeight,mobile)
  let last=NaN
  const ray=new Float32Array(8)
  function update(t){
    if(t===last)return
    last=t
    falling(t)
    let drops=0,rays=sample(t)
    for(let j=0;j<lanes.length;j++){
      if(j>=4&&j<8&&t>=1125.&&t<1221.2)continue
      const lane=air.water[j],s=lane[find(lane,t,first)]
      if(!s||t>s.end||(s.start&&used[j-8]))continue
      const {times,stride,values,start}=s
      const i=Math.min(times.length-2,find(times,t,identity))
      const u=(t-times[i])/(times[i+1]-times[i])
      const fade=Math.min(1,(t-times[0])/.084,(s.end-t)/.084)
      const dest=start?ray:table,base=start?0:drops*stride
      for(let k=0;k<stride;k++){
        const cell=i*stride+k
        dest[base+k]=(values[cell]+u*(values[cell+stride]-values[cell]))*((k&7)>=4&&(k&7)<7?fade:1)
      }
      if(start){
        const {source,tip,tint}=spots.geometry.attributes
        source.setXYZ(rays,start[0],start[1],bankV(start[0],start[2]));tip.setXYZ(rays,ray[0],ray[1],ray[2]);tint.setXYZ(rays,ray[4],ray[5],ray[6])
        rays++
      }else{
        if(j<4)flow(t,j,table,base,s)
        air.sample(j,drops,s,i,u)
        drops++
      }
    }
    spray.visible=drops>0
    if(drops){geom.setDrawRange(0,drops*count);track.needsUpdate=true;air.texture.needsUpdate=true}
    spots.visible=rays>0
    if(rays){
      spots.geometry.instanceCount=rays
      for(const k of ['source','tip','tint'])spots.geometry.attributes[k].needsUpdate=true
    }
  }
  return {update,curves:sideJetLight(spray,air.water,lanes)}
}
