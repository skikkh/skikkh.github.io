import {partners,waterPairs} from './lamp-pairs.js'

function energy(a,k){
  return .31*a[k]+.48*a[k+1]+.21*a[k+2]
}
// 公式の1分18秒付近のカメラを毎回解き直した80標本。白成分は面積、水色はRGBから取る。
// 同じ位置の2灯と中央の単独灯を区別し、時間はカメラの実際の標本間隔で補間する。
export function nozzlePulse(data,nozzles,n,trace,beats){
  const stride=4*nozzles.length
  const mirror=partners(nozzles),pair=waterPairs(nozzles,mirror)
  const offsets=new Uint16Array(nozzles.length)
  let width=0
  for(let i=0;i<mirror.length;i++){
    if(i>mirror[i])continue
    offsets[i]=offsets[mirror[i]]=width
    width+=4
  }
  const times=new Uint16Array(80)
  for(let i=0;i<80;i++){
    times[i]=trace[i*2]+256*trace[i*2+1]
    if(times[i]<800||times[i]>8800||(i&&times[i]<=times[i-1]))throw Error('水色の波の時刻')
  }
  if(trace.length!==160+width*80)throw Error('水色の波の点数')
  return function(t,i,u,dst,emit){
    const ms=(t-77)*1000
    const before=stride*Math.max(0,i-3),after=stride*Math.min(n-2,i+3)
    const weight=Math.max(0,Math.min(1,(ms-times[0]+150)/150,(times[79]+150-ms)/150))
    let f=0,h=0
    if(weight>0){
      while(f<78&&times[f+1]<ms)f++
      h=Math.max(0,Math.min(1,(ms-times[f])/(times[f+1]-times[f])))
    }
    const fast=t>=682.314&&t<695.583||t>=701.697&&t<709.798||
      t>=623.56&&t<641||t>=734&&t<744.45||t<45
    const step=nozzles.length/2
    for(let p=0,k=0;p<stride;p+=4,k++){
      // 専用の高速点列では 5 Hz の噴射データから別の脈動を重ねない。
      const base=.5*((1-u)*(energy(data,before+p)+energy(data,after+p))
                      +u*(energy(data,before+stride+p)+energy(data,after+stride+p)))
      const now=energy(data,i*stride+p)*(1-u)+energy(data,(i+1)*stride+p)*u
      const raw=fast?0:Math.max(-.41,Math.min(.41,(now-base)/103))
      const idx=i*step+(k>>1),shift=(k&1)*4
      const a=(beats[idx]>>shift)&15,b=(beats[idx+step]>>shift)&15
      const left=a?(a-8)*.053:raw,right=b?(b-8)*.053:raw
      dst[p+3]=Math.round(127.5+255*(left+(right-left)*u))
      if(weight>0){
        const j=160+f*width+offsets[k]
        for(let c=0;c<4;c++){
          const aim=trace[j+c]*(1-h)+trace[j+c+width]*h
          dst[p+c]=Math.round(dst[p+c]+weight*(aim-dst[p+c]))
        }
      }
    }
    pair(t,dst,emit)
  }
}
