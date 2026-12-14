import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {nozzles} from './basin-layout.js'

// 前後の収録の時計は変換時に合わせる。実行時の再生、逆方向のシーク、静止で同じ灯体を使う。
function raster(w,h){
  const tex=new T.DataTexture(new Uint8Array(4*w*h),w,h,T.RGBAFormat)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
export async function waterScore(){
  const buf=await unpack('tide')
  const view=new DataView(buf),u16=o=>view.getUint16(o,true)
  const [n,jets,w,h]=new Uint32Array(buf,0,4)
  if(n!==6941||jets!==nozzles.length||w!==132||h!==76)throw Error('水上舞台の測定点数')
  const offsets=new Uint32Array(buf,16,n+1),stride=4*jets
  const data=new Uint8Array(buf,16+4*(n+1),n*stride)
  const lights=new Uint8Array(buf,data.byteOffset+data.length,n*165)
  const start=lights.byteOffset+lights.length
  if(start+offsets[n]!==buf.byteLength)throw Error('投射の時間データ')
  const illuminated=raster(jets,1),frames=[raster(w,h),raster(w,h)]
  const last=[-1,-1]
  function read(i){
    const k=i&1
    if(last[k]===i)return frames[k]
    const a=frames[k].image.data
    a.fill(0)
    let p=start+offsets[i]
    const count=u16(p)
    let source=p+2+4*count
    for(let r=0;r<count;r++){
      const pos=4*u16(p+2),len=u16(p+4)
      p+=4
      if(pos+4*len>a.length)throw Error('水幕の照度データ')
      for(let z=pos;z<pos+len*4;z+=4){
        a[z]=view.getUint8(source++);a[z+1]=view.getUint8(source++);a[z+2]=view.getUint8(source++)
        a[z+3]=255
      }
    }
    if(source!==start+offsets[i+1])throw Error('水幕の測光区間')
    last[k]=i;frames[k].needsUpdate=true
    return frames[k]
  }
  let stamp=-1
  function update(t,uniforms,surface,ignition){
    const f=Math.max(0,Math.min(n-1,t*5)),i=Math.min(n-2,Math.floor(f)),u=f-i
    const power=uniforms.eventColor.value
    if(stamp!==f){
      const out=illuminated.image.data
      for(let k=0;k<stride;k++){
        const j=stride*i+k
        out[k]=data[j]+u*(data[j+stride]-data[j])+.5
      }
      illuminated.needsUpdate=true
      ignition.update(t,illuminated)
      stamp=f
    }
    let r=0,g=0,b=0
    const a=illuminated.image.data
    for(let k=0;k<stride;k+=4){r+=a[k];g+=a[k+1];b+=a[k+2]}
    power.set(r,g,b).multiplyScalar(1/(255*jets))
    // 各柱を高さ方向に6区画、上梁を水平方向に5区画に分けて露出を戻す。
    const channel=k=>Math.pow((lights[165*i+k]*(1-u)+lights[165*i+k+165]*u)/255,.89)*1.108
    for(let j=0;j<17;j++){
      const k=j*3
      uniforms.archLight.value[j].set(channel(k),channel(k+1),channel(k+2))
    }
    for(let j=0;j<8;j++){
      const k=51+j*3
      uniforms.quay.value[j].set(channel(k),channel(k+1),channel(k+2))
    }
    if(surface.lamps){
      const table=surface.lamps.image.data
      for(let j=0;j<30;j++){
        const k=165*i+75+3*j
        for(let c=0;c<3;c++)table[4*j+c]=lights[k+c]+u*(lights[k+c+165]-lights[k+c])+.5
      }
      surface.lamps.needsUpdate=true
    }
    surface.a.value=read(i);surface.b.value=read(i+1);surface.u.value=u
  }
  return {illuminated,update}
}
