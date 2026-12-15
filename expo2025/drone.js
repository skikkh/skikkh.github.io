import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {rays} from './night-rays.js'
import {pulse,pulseGLSL} from './night-pulse.js'
import {golden} from './golden.js'
import {encore} from './encore.js'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const total=4000
// 位置と機体の対応は別々に読む。対応のない光は元の位置で消灯する。
function paths(raw){
  const v=new DataView(raw),offsets=[]
  for(let p=0;p<v.byteLength;){
    const n=v.getUint16(p,true)
    if(n>2000||p+2+n*11>v.byteLength)throw Error('飛行データの長さ')
    offsets.push([p+2,n]);p+=2+n*11
  }
  if(offsets.length!==2376)throw Error('飛行データの時間')
  function sample(i){
    const [o,n]=offsets[Math.min(i,offsets.length-1)]
    const out=[]
    for(let j=0;j<n;j++){
      const f=o+j*2
      const p=o+n*8+j
      out.push([v.getInt16(f+n*2,true)/32-150,v.getInt16(f+n*4,true)/32+150,v.getInt16(f+n*6,true)/32+500,
        (v.getUint8(p)/255)**2,(v.getUint8(p+n)/255)**2,(v.getUint8(p+n*2)/255)**2,v.getUint16(f,true)])
    }
    return out
  }
  return i=>{
    const a=sample(i),b=sample(i+1)
    if(i===2375)return a.map(p=>[p,p])
    const pairs=[],seen=new Uint8Array(a.length)
    const dark=p=>[p[0],p[1],p[2],0,0,0]
    for(const p of b){
      const j=p[6]
      if(j===65535)pairs.push([dark(p),p])
      else if(j<a.length){pairs.push([a[j],p]);seen[j]=1}
    }
    for(let j=0;j<a.length;j++)if(!seen[j])pairs.push([a[j],dark(a[j])])
    return pairs
  }
}
function track(a,b,r=1){
  const buckets=new Map()
  const key=p=>(Math.floor(p[1]/r)>>4)*128+(Math.floor(p[0]/r)>>4)
  for(let i=0;i<b.length;i++){
    const k=key(b[i])
    if(!buckets.has(k))buckets.set(k,[])
    buckets.get(k).push(i)
  }
  const used=new Uint8Array(b.length),pairs=[]
  for(const v of a){
    const center=key(v)
    let best=-1,d=260*r*r
    for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++){
      let bucket=buckets.get(center+128*k+j)
      if(bucket)for(let i of bucket){
        const q=b[i],r=(q[0]-v[0])**2+(q[1]-v[1])**2
        if(!used[i]&&r<d){d=r;best=i}
      }
    }
    if(best>=0){pairs.push([v,b[best]]);used[best]=1}
    else pairs.push([v,[v[0],v[1],0,0,0,v[5]]])
  }
  for(let i=0;i<b.length;i++)if(!used[i])pairs.push([[b[i][0],b[i][1],0,0,0,b[i][5]],b[i]])
  return pairs
}
export async function droneSwarm(light,mobile){
  const [search,first,end,columns,apply]=await Promise.all([unpack('night-rays').then(rays),unpack('paths').then(paths),unpack('applause').then(encore),
    Promise.all([unpack('stageflight'),unpack('sky-flux')]).then(([a,b])=>golden(a,light,mobile,new Uint8Array(b))),
    unpack('night-pulse').then(pulse)])
  const geometry=new T.BufferGeometry()
  const xyz=new T.BufferAttribute(new Float32Array(total*3),3)
  const rgb=new T.BufferAttribute(new Float32Array(total*3),3)
  geometry.setAttribute('position',xyz);geometry.setAttribute('led',rgb)
  const pixel={value:1},screening={value:0}
  const material=new T.ShaderMaterial({uniforms:{pixel,screening,band:apply.band},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute vec3 led;varying vec3 tint;uniform float pixel;
    void main(){
      tint=led;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=clamp(pixel*projectionMatrix[1][1]*3.62/gl_Position.w,7.,55.);
    }`,
   fragmentShader:`varying vec3 tint;uniform float screening; uniform vec2 band;
    void main(){
      float d=length(gl_PointCoord-.5);
      // 高輝度の白は狭い発光部とその外の光芒に分ける。色付きの文字には白を混ぜない。
      float white=smoothstep(.33,.57,min(tint.r,min(tint.g,tint.b)));
      vec3 c=tint*((2.01-1.816*white-.315*screening)*exp(-d*d*358.)
                    +(.26+.228*screening)*exp(-d*d*38.)+(.043+.085*screening)*exp(-d*d*12.)
                    +white*(.32*exp(-d*d*105.)+.242*exp(-d*d*15.)));
      // 終幕は淡い点の高周波成分と、同色の光点が空間で重なる光芒を分離。
      float lum=max(tint.r,max(tint.g,tint.b));
      vec3 ratio=tint/max(.0001,lum);
      c+=screening*(.39*(lum-tint)*exp(-d*d*332.)+
              .142*lum*ratio*ratio*ratio*exp(-d*d*11.)*
              (1.-smoothstep(.32,.5,d))*(1.-smoothstep(.32,.88,min(ratio.x,min(ratio.y,ratio.z)))));
      ${pulseGLSL}
      gl_FragColor=vec4(c,1.);
    }`})
  const swarm=new T.Group()
  const leds=new T.Points(geometry,material)
  leds.frustumCulled=false;leds.renderOrder=40
  swarm.add(leds,search.shafts,...end.objects,...columns.objects)
  swarm.frustumCulled=false
  let index=-1,pairs=[]
  function update(t,size){
    pixel.value=size
    screening.value=clamp(Math.min(t-610.,656.-t),0,1)
    end.animate(t,size)
    columns.update(t,size)
    search.update(t)
    const frame=t<594?t*4:2376+end.clock(t)
    const i=Math.floor(frame),u=frame-i
    if(i!==index){
      if(i<2376)pairs=first(i)
      else{
        const a=end.sample(i-2376),b=end.sample(i-2375)
        apply.tone(i-2376,a)
        apply.tone(i-2375,b)
        if(a.length===end.stable&&b.length===end.stable)pairs=a.map((p,k)=>[p,b[k]])
        else pairs=track(a,b,.324)
      }
      index=i
    }
    const n=Math.min(pairs.length,total)
    geometry.setDrawRange(0,n)
    for(let j=0;j<n;j++){
      const [a,b]=pairs[j]
      if(i>=2376){
        const x=a[0]+u*(b[0]-a[0]),y=a[1]+u*(b[1]-a[1]),d=a[5]+u*(b[5]-a[5])
        xyz.setXYZ(j,-146-.96*x-.28*d,y,528-.28*x+.96*d)
        rgb.setXYZ(j,a[2]+u*(b[2]-a[2]),a[3]+u*(b[3]-a[3]),a[4]+u*(b[4]-a[4]))
        continue
      }
      xyz.setXYZ(j,a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),a[2]+u*(b[2]-a[2]))
      rgb.setXYZ(j,a[3]+u*(b[3]-a[3]),a[4]+u*(b[4]-a[4]),a[5]+u*(b[5]-a[5]))
    }
    apply(t,n,rgb.array)
    if(n){
      // drawRange に含まれない予約領域は転送しない。シークで増えた分も毎回含む。
      xyz.clearUpdateRanges()
      rgb.clearUpdateRanges()
      xyz.addUpdateRange(0,n*3)
      rgb.addUpdateRange(0,n*3)
      xyz.needsUpdate=rgb.needsUpdate=true
    }
  }
  return {swarm,update}
}
