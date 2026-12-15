import * as T from './lib/three.module.min.js'

// 録画の画角や縦横比を引き継がない。左右の光源から測った方位と距離を
// ボリューム内の xyz から引き、同じ照明を反射カメラでも積分する。
export function waterSweep(data,group,bank,mobile){
  const [first,rate,n,w,h,sides]=new Uint32Array(data,0,6)
  const rgb=new Uint8Array(data,24)
  const pixels=w*h*sides, stride=pixels*3
  if(w!==181||h!==18||sides!==2||rate!==20||n<2||rgb.length!==stride*n)throw Error('水際の投射記録')
  const dst=new Uint8Array(pixels*4)
  const tex=new T.DataTexture(dst,w,h*sides,T.RGBAFormat)
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  const banks=[1,-1].map((sign,i)=>{
    const m=bank(sign,tex,mobile,true)
    m.material.uniforms.row.value=i*.5
    m.name=sign>0?'水際の扇・客席左':'水際の扇・客席右'
    group.add(m)
    return m
  })
  return t=>{
    const idx=t*rate-first
    const active=idx>=0&&idx<=n-1
    for(const m of banks)m.visible=active
    if(!active)return
    for(const m of banks)m.material.uniforms.thickness.value=.054
    const frame=Math.min(n-2,Math.floor(idx)),u=idx-frame
    const a=(1-u)*(255/31),b=u*(255/31)
    for(let p=0,k=frame*stride;p<dst.length;p+=4,k+=3){
      dst[p]=a*rgb[k]+b*rgb[k+stride]+.5
      dst[p+1]=a*rgb[k+1]+b*rgb[k+stride+1]+.5
      dst[p+2]=a*rgb[k+2]+b*rgb[k+stride+2]+.5
      dst[p+3]=255
    }
    tex.needsUpdate=true
  }
}
