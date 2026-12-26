import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {discardBuffer} from './static-memory.js'
import {angle,originX,originZ,waterY} from './basin-layout.js'

// 観客側から見た黄緑の筋と青緑の弧。門前、左右の扇、上の飛沫の順。
// [列,行,配置列,配置行,中心u,基準v,幅,下端高,上端高,縁での奥行き,厚み]
const blocks=[
  [232,200,0,0,0,-1.82,24,0,21,0,.59],
  [248,126,0,200,-37.5,-4,48,0,23,1.7,1.29],
  [248,126,248,200,37.5,-4,48,0,23,1.7,1.29],
  [164,56,232,0,0,0,52,7,26,0,1.8]
]
const width=496,height=326
const start=1013.25,end=1035.625,fps=24,count=Math.round((end-start)*fps)+1
const cells=blocks.reduce((n,[w,h])=>n+w*h,0)

// 可変長の点灯区間を読み、前後2時刻だけを展開する。逆送りと直接移動も同じ経路。
function samples(buffer){
  const file=new DataView(buffer),bytes=new Uint8Array(buffer)
  const base=20+4*(count+1)
  if(buffer.byteLength<base||file.getUint32(0)!==0x41524331||
    file.getFloat32(4,true)!==start||file.getFloat32(8,true)!==fps||
    file.getUint32(12,true)!==count||file.getUint32(16,true)!==cells)
    throw Error('水幕の光跡の版が異なります')
  const offsets=new Uint32Array(buffer,20,count+1)
  if(offsets[0]!==0||base+offsets[count]!==bytes.length)throw Error('水幕の光跡の長さが不正です')
  const at=new Uint32Array(cells),palette=new Uint32Array(256)
  let j=0
  for(const [w,h,x,y] of blocks){
    for(let r=0;r<h;r++)for(let c=0;c<w;c++)at[j++]=width*(r+y)+x+c
  }
  for(let c=1;c<256;c++){
    const hue=c>>4,e=Math.min(255,(1+(c&15))**2)
    // 同時刻の正面・公式近景の各帯の色比。低照度の青を黒につぶさない。
    const red=hue>13?(hue===15?.97:.82):.19+.67*Math.max(0,(hue-4)/9)
    const blue=hue>13?(hue===15?.94:.73):.105+.84*Math.min(1,Math.max(0,(11-hue)/8))
    palette[c]=Math.round(e*red)|(e<<8)|(Math.round(e*blue)<<16)|(255<<24)
  }
  const pair=[0,1].map(()=>{
    const out=new Uint32Array(width*height)
    const tex=new T.DataTexture(new Uint8Array(out.buffer),width,height)
    tex.minFilter=tex.magFilter=T.LinearFilter
    return {out,tex,last:-1}
  })
  function read(i){
    const b=pair[i&1]
    if(b.last===i)return b.tex
    const limit=base+offsets[i+1]
    let pos=base+offsets[i],done=0
    if(pos>limit||limit>bytes.length)throw Error('水幕の時刻範囲が不正です')
    b.out.fill(0)
    while(pos<limit){
      const from=file.getUint32(pos,true),n=file.getUint16(pos+4,true)
      pos+=6
      if(from<done||from+n>cells||pos+n>limit)throw Error('水幕の測点範囲が不正です')
      done=from+n
      for(let k=from;k<done;k++)b.out[at[k]]=palette[bytes[pos++]]
    }
    b.last=i
    b.tex.needsUpdate=true
    return b.tex
  }
  function dispose(){
    for(const {tex} of pair)tex.dispose()
    discardBuffer(buffer)
  }
  return {read,dispose}
}

// 左右の扇は噴出口からの距離、中央は梁からの落下時間で粒の流れを変える。
// 膜の厚さと微細な乱れは近似。光跡の座標・色・時刻は補間以外で移動させない。
function media(layers){
  const rows=25,columns=blocks.map(b=>Math.ceil(b[6]*1.2))
  const strips=columns.reduce((sum,n)=>sum+n,0)*layers
  const vertices=(strips+blocks.length*layers)*(rows+1)
  const p=new Float32Array(vertices*3),uv=new Float32Array(vertices*2),phase=new Float32Array(vertices*3)
  const idx=new Uint16Array(strips*rows*6)
  let n=0,i=0,block=0
  for(const [w,h,x,y,u,v,size,low,high,curve,depth] of blocks){
    const cols=columns[block++]
    for(let k=0;k<layers;k++){
      const offset=2*k/(layers-1)-1
      for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
        const f=c/cols,g=r/rows,a=(f-.5)*size,b=low+(high-low)*g
        p[3*n]=u+a;p[3*n+1]=b;p[3*n+2]=v+curve*(2*f-1)**2+offset*depth*(.2+.8*g)
        uv[2*n]=(x+.5+f*(w-1))/width;uv[2*n+1]=(y+.5+g*(h-1))/height
        const flight=curve?Math.hypot(a,b)/18:Math.sqrt(Math.max(0,(high-b)/4.905))
        phase[3*n]=offset;phase[3*n+1]=flight;phase[3*n+2]=curve?1:0
        if(c&&r){
          idx[i++]=n-cols-2;idx[i++]=n-cols-1;idx[i++]=n
          idx[i++]=n;idx[i++]=n-1;idx[i++]=n-cols-2
        }
        n++
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setAttribute('phase',new T.BufferAttribute(phase,3))
  geo.setIndex(new T.BufferAttribute(idx,1))
  return geo
}
const vertex=`
attribute vec3 phase;
uniform float clock;
varying vec2 address,flow;
varying float density,fan;
void main(){
  vec3 p=position;
  float wave=sin(p.x*1.72+phase.x*2.26+2.5*(phase.y-clock));
  p.z+=.14*wave+.051*sin(p.y*2.46+phase.x-clock*3.2);
  address=uv;
  float flight=phase.y-clock;
  flow=vec2(mix(p.x,p.x-sign(p.x)*37.5,phase.z)*5.1+.16*wave+phase.x*9.,flight*24.);
  // リング上では透過した光が弱い。左右の水幕と同じ減衰で連続的に切り替える。
  vec3 dir=normalize(cameraPosition-vec3(${originX},12.,${originZ}));
  float rear=smoothstep(-.24,.79,dot(dir,vec3(${-Math.sin(angle)},0.,${Math.cos(angle)})));
  density=(.96+.115*wave)*mix(1.,.24,rear);
  fan=phase.z;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fragment=`
uniform sampler2D first,second;
uniform float fraction,gain;
varying vec2 address,flow;
varying float density,fan;
float grain(vec2 p){
  vec3 r=fract(p.xyx*vec3(.1031,.1030,.0973));
  r+=dot(r,r.yzx+33.33);
  return fract((r.x+r.y)*r.z);
}
void main(){
  vec3 e=mix(texture2D(first,address).rgb,texture2D(second,address).rgb,fraction);
  if(e.g<.003)discard;
  vec2 ds=fwidth(flow);
  float fine=1.-smoothstep(.35,2.4,max(ds.x,ds.y));
  float sparkle=(grain(floor(flow))-.5)*fine;
  float weight=gain*density*(1.+.69*sparkle);
  vec3 radiance=e*mix(1.94+.41*e.g,.39+.79*e.g,fan);
  gl_FragColor=vec4(radiance*weight,1.);
}`

export function waterTraces(basin,surface,mobile){
  const layers=mobile?2:3,weight=surface.traceWeight
  const u={clock:{value:0},gain:{value:0},first:{value:null},second:{value:null},fraction:{value:0}}
  let frame,mesh,pending,controller,cooldown=0
  // 公演の保持期限・別演目への移動は performance.js に従う。固定の水幕だけ次回も使う。
  surface.releaseTraces=()=>{
    controller?.abort()
    controller=pending=null
    if(mesh)mesh.visible=false
    weight.value=0
    u.first.value=u.second.value=null
    frame?.dispose()
    frame=null
  }
  // 収録は開始位置未指定で全素材を待ち、通常再生はこの場面の36秒前から準備。
  function prepare(t=start){
    if(frame||t<start-36||t>end||performance.now()<cooldown)return
    if(pending)return pending
    controller=new AbortController()
    const {signal}=controller
    return pending=unpack('traces',signal).then(data=>{
      if(signal.aborted)return
      frame=samples(data)
      if(mesh)return
      const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
        forceSinglePass:true,blending:T.AdditiveBlending,uniforms:u,vertexShader:vertex,fragmentShader:fragment})
      mesh=new T.Mesh(media(layers),material)
      mesh.name='夜の水幕を渡る光の筋'
      mesh.position.set(originX,waterY,originZ)
      mesh.rotation.y=-angle
      mesh.renderOrder=7
      mesh.visible=false
      basin.add(mesh)
    }).catch(error=>{
      if(signal.aborted)return
      // 追加測光を取得できない場合にも旧来の散乱光と他の演出を残す。
      frame?.dispose()
      frame=null
      cooldown=performance.now()+8000
      console.warn('水幕の光跡は再読込待ちです',error)
    }).finally(()=>{
      if(!signal.aborted)controller=pending=null
    })
  }
  function update(t){
    weight.value=0
    if(!frame){prepare(t);return}
    mesh.visible=t>start&&t<end
    if(!mesh.visible)return
    const s=(t-start)*fps,i=Math.floor(s)
    u.first.value=frame.read(i)
    u.second.value=frame.read(Math.min(count-1,i+1))
    u.fraction.value=s-i
    u.clock.value=t-start
    weight.value=T.MathUtils.smoothstep(t,start,start+.37)*(1-T.MathUtils.smoothstep(t,end-.26,end))
    u.gain.value=weight.value/layers
  }
  return {prepare,update}
}
