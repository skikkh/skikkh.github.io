import {launchCrests} from './spray-crests.js'
import {refineLaunch} from './jet-profile.js'
import {applyWave,releaseWave} from './wave-points.js'
import {applyCrests,applyLift} from './jet-crest.js'
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {discardBuffer} from './static-memory.js'
import {nozzles} from './basin-layout.js'

// 初速は1行7標本、縦横2048未満。
export async function flight(day){
  const buf=await unpack(day?'flight-sun':'flight-dark')
  const count=day?3071:13881,size=nozzles.length*7,levels=Math.ceil(count/7)
  const v=new DataView(buf)
  if(buf.byteLength!==16+size*levels||v.getUint32(0)!==0x4a455432||
      v.getUint32(4,true)!==nozzles.length||v.getUint32(8,true)!==count||
      v.getUint32(12,true)!==10)throw Error('噴口ごとの初速記録')
  const data=new Uint8Array(buf,16)
  if(!day){
    await applyCrests(data,true)
    await applyWave(data)
    refineLaunch(data)
    await applyLift(data,true)
    launchCrests(data)
  }
  const texture=new T.DataTexture(data,size,levels,T.RedFormat)
  texture.minFilter=texture.magFilter=T.NearestFilter
  texture.unpackAlignment=1
  texture.needsUpdate=true
  texture.addEventListener('dispose',function end(){
    this.removeEventListener('dispose',end)
    if(!day)releaseWave()
    this.image.data=null
    discardBuffer(buf)
  })
  return texture
}

export const velocity=`
    uniform sampler2D impulse;
    float commandAt(int index){
      int count=textureSize(impulse,0).x/7;
      int col=int(field.x*float(count));
      return texelFetch(impulse,ivec2(col+(index%7)*count,index/7),0).r;
    }
    float released(float t){
      float s=clamp(t*10.,0.,mode>1.5?13880.:3070.);
      int i=min(int(s),mode>1.5?13879:3069);
      return 19.2*mix(commandAt(i),commandAt(i+1),s-float(i));
    }
`
