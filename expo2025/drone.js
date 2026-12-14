import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
const tau=2*Math.PI
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const total=3000
function dotCloud(text,x,y,font,k,spacing){
  const c=document.createElement('canvas')
  c.width=960;c.height=220
  const g=c.getContext('2d')
  g.font=font+'px "Helvetica Neue",Arial,sans-serif'
  g.textAlign='center';g.textBaseline='middle'
  g.fillText(text,480,110)
  const data=g.getImageData(0,0,c.width,c.height).data
  let points=[]
  for(let j=0;j<220;j+=spacing)for(let i=0;i<960;i+=spacing){
    if(data[(j*960+i)*4+3]>90)points.push([x+i-480,y+j-110,...k])
  }
  return points
}
// 輝点を1/4秒ごとに復元。2D観測で得られない奥行きは隊形に応じて近似
function load(raw){
  const data=new DataView(raw),offsets=[]
  let o=0
  while(o<data.byteLength){
    const n=data.getUint16(o,true)
    offsets.push([o+2,n]);o+=2+n*5
  }
  const blue=[.13,.58,1.],red=[1.,.18,.15],gold=[1.,.73,.23]
  const finale=[...dotCloud('THANK',293,282,66,blue,5),...dotCloud('YOU!',293,347,66,blue,5),...dotCloud('EXPO',904,282,66,red,5),...dotCloud('2025',904,347,66,red,5)]
  const last=dotCloud('EXIT',588,590,78,gold,6)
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
    }else if(t<687){
      if(t>607&&t<651)p=finale.slice(0,Math.floor(clamp((t-607)/4,0,1)*finale.length))
      const scale=clamp((t-596)/11,.025,1)*clamp((687-t)/23,0,1)
      const arc=t*.088
      for(let i=0;i<1440;i++){
        const a=i*.035+arc
        const r=(150+(i%3)*12+19*Math.sin(a*7+t*.6))*scale
        const ratio=clamp((t-651)/25,0,1)
        const x=586+r*Math.cos(a)*(1+ratio*i/1250)
        const y=504+r*Math.sin(a)*.86+64*Math.sin(i*.0009*t)*ratio
        const col=(i%5<2?red:i%5===3?gold:blue).map(v=>v*scale*.77)
        p.push([x,y,...col])
      }
    }else if(t>690&&t<711){
      p=last.slice()
      for(const sign of [-1,1])for(let j=0;j<42;j++){
        p.push([588+sign*(342-Math.abs(j-21)*4),718+(j-21)*4,...(sign<0?red:blue)])
      }
      p.push(...exitText)
    }
    return p
  }
  const exitText=[...dotCloud('東',394,716,61,red,6),...dotCloud('西',778,716,61,blue,6)]
  return sample
}
function track(a,b){
  const buckets=new Map()
  const key=p=>(p[1]>>4)*128+(p[0]>>4)
  for(let i=0;i<b.length;i++){
    const k=key(b[i])
    if(!buckets.has(k))buckets.set(k,[])
    buckets.get(k).push(i)
  }
  const used=new Uint8Array(b.length),pairs=[]
  for(const v of a){
    const center=key(v)
    let best=-1,d=260
    for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++){
      let bucket=buckets.get(center+128*k+j)
      if(bucket)for(let i of bucket){
        const q=b[i],r=(q[0]-v[0])**2+(q[1]-v[1])**2
        if(!used[i]&&r<d){d=r;best=i}
      }
    }
    if(best>=0){pairs.push([v,b[best]]);used[best]=1}
    else pairs.push([v,[v[0],v[1],0,0,0]])
  }
  for(let i=0;i<b.length;i++)if(!used[i])pairs.push([[b[i][0],b[i][1],0,0,0],b[i]])
  return pairs
}
export async function droneSwarm(){
  const sample=load(await unpack('flight'))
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
  const swarm=new T.Points(geometry,material)
  swarm.frustumCulled=false
  let index=-1,pairs=[]
  function update(t,size){
    pixel.value=size
    const i=Math.floor(t*4),u=t*4-i
    if(i!==index){
      pairs=track(sample(i),sample(i+1));index=i
    }
    const n=Math.min(pairs.length,total)
    geometry.setDrawRange(0,n)
    for(let j=0;j<n;j++){
      const [a,b]=pairs[j]
      const x=(a[0]+u*(b[0]-a[0])-586)*.302
      const y=47+(870-a[1]-u*(b[1]-a[1]))*.302
      let d=0
      if(t>=88&&t<206)d=22*Math.sin(x*.073+t*.18+y*.012)
      if(t>=206&&t<270)d=38*Math.sin((y+x)*.04+t*.1)
      if(t>=270&&t<336)d=7*Math.sin(y*.09)
      if(t>=336&&t<475)d=12*Math.sin(x*.044+y*.032)
      if(t>=594)d=12*Math.sin(x*.031+t*.3)
      // 観客席から見た投影寸法を保って奥行きを付ける
      const k=1+d/386,lateral=x*k
      xyz.setXYZ(j,-146-.96*lateral-.28*d,4+(y-4)*k,528-.28*lateral+.96*d)
      rgb.setXYZ(j,...[2,3,4].map(k=>a[k]+u*(b[k]-a[k])))
    }
    xyz.needsUpdate=rgb.needsUpdate=true
  }
  return {swarm,update}
}
