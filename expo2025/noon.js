import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {nozzles} from './basin-layout.js'

// 基準映像のミリ秒順。値は噴口からの上端・下端を25cm刻みで記録する。
// 不等間隔の実測点をその時刻で切り替え、前後の高さや隣の噴口は混ぜない。
export async function dayScore(){
  const buf=await unpack('noon')
  const view=new DataView(buf)
  if(buf.byteLength<12||view.getUint32(0)!==0x53554e31)throw Error('昼の噴水の形式')
  const count=view.getUint32(4,true),channels=view.getUint32(8,true)
  const stride=channels*2,start=12+4*count
  if(!count||channels!==nozzles.length||start+stride*count!==buf.byteLength)throw Error('昼の噴水の測定点数')
  const stamps=new Uint32Array(buf,12,count)
  if(stamps[0]!==0||stamps.some((t,i)=>i>0&&t<=stamps[i-1]))throw Error('昼の噴水の時刻順')
  const values=new Uint8Array(buf,start),line=new Uint8Array(stride)
  const texture=new T.DataTexture(line,channels,1,T.RGFormat)
  texture.minFilter=texture.magFilter=T.NearestFilter
  texture.unpackAlignment=1
  let last=-1
  function update(seconds){
    const ms=Number.isFinite(seconds)?Math.floor(seconds*1000+1e-6):0
    if(last>=0&&ms>=stamps[last]&&(last===count-1||ms<stamps[last+1]))return
    let a=0,b=count
    while(a+1<b){
      const m=(a+b)>>>1
      if(stamps[m]>ms)b=m
      else a=m
    }
    if(last===a)return
    last=a
    line.set(values.subarray(stride*a,stride*(a+1)))
    texture.needsUpdate=true
  }
  update(0)
  return {texture,update}
}

// plaza.js の jet 内、mode=1 専用。水位は現在時刻の観測値で、放出時刻の圧力ではない。
export const noonFlow=`
        vec2 extent=texture2D(score,vec2(field.x,.5)).rg*63.75;
        h=extent.x;
        offset.z=min(offset.z,4./7.);
        float exitSpeed=sqrt(19.62*h)*(.94+.105*offset.z);
        #ifdef STREAM
          age*=exitSpeed/(4.905*3.18);
        #endif
        if(extent.y>0.){
          #if defined(STREAM) || defined(IMPACT)
            h=0.;
          #else
            if(age*(exitSpeed-4.905*age)<extent.y)h=0.;
          #endif
        }`
