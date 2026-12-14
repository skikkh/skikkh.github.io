import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {encore} from './encore.js'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const total=3000
// 輝点を1/4秒ごとに復元。2D観測で得られない奥行きは隊形に応じて近似
function load(raw){
  const data=new DataView(raw),offsets=[]
  let o=0
  while(o<data.byteLength){
    const n=data.getUint16(o,true)
    offsets.push([o+2,n]);o+=2+n*5
  }
  function sample(frame){
    let p=[]
    const t=frame*.25
    if(frame<offsets.length){
      const [start,n]=offsets[frame]
      for(let i=0;i<n;i++){
        const v=data.getUint32(start+4*i,true),u=data.getUint8(start+4*n+i)
        let x=v&2047,y=(v>>11)&1023
        const r=(v>>21)&31,g=(v>>26)&31,b=u&31
        if(t<85&&(y<566||x<457||x>732))continue
        const value=Math.max(1,r,g,b),amp=clamp((u>>5)*.125+.23,.32,1)
        p.push([x,y,(r/value)**2.65*amp,(g/value)**2.65*amp,(b/value)**2.65*amp])
      }
    }
    return p
  }
  return sample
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
export async function droneSwarm(){
  const [first,end]=await Promise.all([unpack('flight').then(load),unpack('encore').then(encore)])
  function sample(frame){return frame>=2376?end.sample(frame):first(frame)}
  const geometry=new T.BufferGeometry()
  const xyz=new T.BufferAttribute(new Float32Array(total*3),3)
  const rgb=new T.BufferAttribute(new Float32Array(total*3),3)
  geometry.setAttribute('position',xyz);geometry.setAttribute('led',rgb)
  const pixel={value:1}
  const material=new T.ShaderMaterial({uniforms:{pixel},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute vec3 led;varying vec3 tint;uniform float pixel;
    void main(){
      tint=led;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize=clamp(pixel*projectionMatrix[1][1]*3.62/gl_Position.w,7.,55.);
    }`,
   fragmentShader:`varying vec3 tint;
    void main(){
      float d=length(gl_PointCoord-.5);
      vec3 c=tint*(2.14*exp(-d*d*400.)+.238*exp(-d*d*38.)+.045*exp(-d*d*12.));
      gl_FragColor=vec4(c,1.);
    }`})
  const swarm=new T.Group()
  const leds=new T.Points(geometry,material)
  leds.frustumCulled=false;leds.renderOrder=40
  swarm.add(leds,...end.objects)
  swarm.frustumCulled=false
  let index=-1,pairs=[]
  function update(t,size){
    pixel.value=size
    end.animate(t,size)
    const i=Math.floor(t*4),u=t*4-i
    if(i!==index){
      const a=sample(i),b=sample(i+1)
      if(i>=2376&&a.length===end.stable&&b.length===end.stable)pairs=a.map((p,k)=>[p,b[k]])
      else if(i===2375)pairs=track(a,a)
      else pairs=track(a,b,i>=2376?.324:1)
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
      const x=(a[0]+u*(b[0]-a[0])-586)*.302
      const y=47+(870-a[1]-u*(b[1]-a[1]))*.302
      let d=0
      if(t>=88&&t<206)d=22*Math.sin(x*.073+t*.18+y*.012)
      if(t>=206&&t<270)d=38*Math.sin((y+x)*.04+t*.1)
      if(t>=270&&t<336)d=7*Math.sin(y*.09)
      if(t>=336&&t<475)d=12*Math.sin(x*.044+y*.032)
      // 観客席から見た投影寸法を保って奥行きを付ける
      const k=1+d/386,lateral=x*k
      xyz.setXYZ(j,-146-.96*lateral-.28*d,4+(y-4)*k,528-.28*lateral+.96*d)
      rgb.setXYZ(j,...[2,3,4].map(k=>a[k]+u*(b[k]-a[k])))
    }
    xyz.needsUpdate=rgb.needsUpdate=true
  }
  return {swarm,update}
}
