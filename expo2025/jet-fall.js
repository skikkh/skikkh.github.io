import {redMist} from './red-mist.js'
import * as T from './lib/three.module.min.js'
import {frame} from './arch-layout.js'

// 噴流が向きを変えたあとに同じ空間に残る微粒子。別の方向へ首を振っても
// 放出済みの滴は動かさない。前・後の実写で明部が続く間だけを扱う。
const fallout=`
uniform sampler2D fall;
uniform float instant,pixelHeight;
varying vec3 flux;
void main(){
  int row=gl_VertexID/GRAINS;
  vec4 seed=texelFetch(fall,ivec2(0,row),0);
  vec4 nextSeed=texelFetch(fall,ivec2(1,row),0);
  vec4 light=texelFetch(fall,ivec2(2,row),0);
  vec4 interval=texelFetch(fall,ivec2(3,row),0);
  // 20断面の間に散らす。各断面の中心に粒を重ねると、横から見て縞状になる。
  float along=fract(position.z*13.31+dot(position.xy,vec2(1.73,6.76)));
  seed=mix(seed,texelFetch(fall,ivec2(4,row),0),along);
  nextSeed=mix(nextSeed,texelFetch(fall,ivec2(5,row),0),along);
  float phase=position.z;
  float age=instant-(light.w+interval.y*phase);
  float duration=interval.x-interval.y*phase;
  if(age<=0.||age>=duration){
    flux=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
  }
  vec4 plume=mix(seed,nextSeed,phase);
  vec3 q=plume.xyz;
  q.y-=4.905*age*age;
  q.xz+=plume.w*position.xy;
  q.y+=plume.w*(fract(dot(position.xy,vec2(7.39,17.13)))-.5);
  if(q.y<=interval.w){
    flux=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
  }
  vec4 pos=modelViewMatrix*vec4(q,1.);
  gl_Position=projectionMatrix*pos;
  float scale=.5*pixelHeight*projectionMatrix[1][1]/max(1.,-pos.z);
  float width=clamp((.17+.52*plume.w)*scale,1.12,30.);
  gl_PointSize=width;
  float gain=smoothstep(0.,.2,age)*(1.-smoothstep(0.,duration,age));
  float coverage=scale*scale*plume.w*plume.w/(width*width);
  flux=light.rgb*gain*min(.54,2.4*coverage/float(GRAINS));
}`

export function fallingSpray(group,common,pixelHeight,mobile,view,start,gate,water){
  // 既存の門上・水面側7秒間とは重ならない。最後の正常な断面を離れた微粒子。
  // +0.2秒、+0.4秒の両方向で光と色を確認。位置は自由落下換算、横速度は未測定。
  // 噴口、最後に見えた断面の時刻ms、断面番号、消える時刻までの0.1秒数。
  // 最後に確認したコマで消さず、その次の0.2秒標本までに減衰させる。
  const residual=[[2,768930,10,6],[2,768930,11,6],[2,771769,16,6],[3,826561,17,6],[3,826642,11,6],[3,826642,12,8],[1,882929,15,6],[2,889863,14,6],[2,941078,18,6],[2,942100,13,6],[2,942100,14,6],[1,1222802,11,6]]
  const stored=(view.byteLength-start)/8,n=stored+residual.length
  if(!Number.isInteger(n)||n<1||n>2048)throw Error('残留する水粒の記録')
  const table=new Float32Array(n*24)
  let first=Infinity,last=0
  for(let i=0;i<stored;i++){
    const record=view.getUint32(start+i*8,true),duration=.2*view.getUint32(start+i*8+4,true)
    const k=record%20,j=Math.floor(record/20)%8,t=Math.floor(record/160)*.001
    const {times,stride,values}=gate[j][0]
    const index=times.indexOf(t)
    if(index<0||duration<.4||duration>2.8||k<10)throw Error('水粒の時間と出発点')
    first=Math.min(first,t);last=Math.max(last,t+duration)
    const p=index*stride+8*k,hasNext=index+1<times.length,to=p+(hasNext?stride:0)
    for(let c=0;c<4;c++){
      table[24*i+c]=(values[p+c-8]+values[p+c])*.5
      table[24*i+4+c]=(values[to+c-8]+values[to+c])*.5
      table[24*i+16+c]=(values[p+c]+values[p+c+(k<19?8:0)])*.5
      table[24*i+20+c]=(values[to+c]+values[to+c+(k<19?8:0)])*.5
    }
    table.set(values.subarray(p+4,p+7),i*24+8)
    table.set([t,duration,hasNext?times[index+1]-t:0,1,j<4?0:frame.top],i*24+11)
  }
  for(let i=0;i<residual.length;i++){
    const [j,ms,k,ticks]=residual[i],p=24*(i+stored)
    const curve=water[j].find(s=>ms>=Math.round(s.times[0]*1000)&&ms<=Math.round(s.end*1000))
    const frame=curve?.times.findIndex(t=>Math.round(t*1000)===ms)
    if(!curve||frame<0||ms<Math.round(table[p-13]*1000))throw Error('側方の残留粒の時刻')
    const q=curve.values,b=frame*curve.stride+8*k
    for(let c=0;c<4;c++){
      const m=b+c
      table[p+c]=table[p+4+c]=.5*(q[m-8]+q[m])
      table[p+16+c]=table[p+20+c]=.5*(q[m+8]+q[m])
    }
    table.set(q.subarray(b+4,b+7),p+8)
    table.set([ms*.001,ticks*.1,0,1,0],p+11)
    last=Math.max(last,ms*.001+ticks*.1)
  }
  const data=new T.DataTexture(table,6,n,T.RGBAFormat,T.FloatType)
  data.needsUpdate=true
  const count=mobile?48:96,points=new Float32Array(n*count*3)
  for(let i=0;i<n*count;i++){
    const a=i*2.3999632297,r=Math.sqrt(-2*Math.log(Math.max(.004,1.-(i*.7548776662467)%1)))
    points[3*i]=r*Math.cos(a);points[3*i+1]=r*Math.sin(a);points[3*i+2]=(i*.569840291)%1
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.BufferAttribute(points,3))
  const instant={value:0}
  const cloud=new T.Points(geom,new T.ShaderMaterial({...common,defines:{GRAINS:count},
    uniforms:{instant,pixelHeight,fall:{value:data}},vertexShader:fallout,fragmentShader:`
      varying vec3 flux;
      void main(){
        vec2 d=gl_PointCoord-.5;
        gl_FragColor=vec4(flux*max(0.,exp(-18.*dot(d,d))-.011),1.);
      }`}))
  cloud.name='操向噴水・落ちる飛沫'
  cloud.frustumCulled=false;cloud.renderOrder=7;cloud.visible=false
  group.add(cloud)
  // 時刻順の範囲を検索。シーク時も水滴の生成履歴を保持しない。
  function upper(t){
    let i=0,j=n
    while(i<j){
      const k=(i+j)>>1
      if(table[24*k+11]<=t)i=k+1
      else j=k
    }
    return i
  }
  const red=redMist(cloud,data,instant,count)
  return t=>{
    if(red(t))return
    cloud.visible=t>first&&t<last
    if(!cloud.visible)return
    instant.value=t
    const lower=upper(t-2.8),end=upper(t)
    cloud.visible=false
    for(let k=end-1;k>=lower;k--){
      if(t<table[24*k+11]+table[24*k+12]){cloud.visible=true;break}
    }
    if(cloud.visible)geom.setDrawRange(lower*count,(end-lower)*count)
  }
}
