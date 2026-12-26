import {wingWash} from './wing-wash.js'
import {sprayCrests} from './spray-crests.js'
import {reflectedFans} from './reflected-fans.js'
import {nozzlePulse} from './jet-pulse.js'
import {quayFlux} from './quay-flux.js'
import {fixedGlints} from './fixed-glints.js'
import {ledCore} from './led-core.js'
import {lampClock} from './lamp-clock.js'
import {jetLightLink} from './jet-light-link.js'
import {sectionRows} from './sparse-water.js'
import {surfaceProfile} from './jet-profile.js'
import {applyWave} from './wave-points.js'
import {applyCrests,applyLift} from './jet-crest.js'
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {discardBuffer} from './static-memory.js'
import {redTide} from './red-tide.js'
import {nozzles} from './basin-layout.js'

// 前後の収録の時計は変換時に合わせる。実行時の再生、逆方向のシーク、静止で同じ灯体を使う。
function image(w,h){
  const tex=new T.DataTexture(new Uint8Array(4*w*h),w,h,T.RGBAFormat)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
export async function waterScore(){
  // 補間用の二面と移流用の二面も含め、今回作るテクスチャだけを終了時に戻す。
  const owned=[]
  const raster=(w,h)=>{const t=image(w,h);owned.push(t);return t}
  function dispose(surface){
    surface.releaseTraces?.()
    for(const key of ['a','b'])if(owned.includes(surface[key].value))surface[key].value=null
    for(const t of owned)t.dispose()
    // この公演だけが展開した測光記録。噴射と共有する補正表や取得元の圧縮データには触れない。
    for(const raw of [buf,pulses,wash,sections,spots,redData,clockData,ledData,glintData])discardBuffer(raw)
  }
  const [buf,pulses,wash,sections,spots,redData,clockData,ledData,glintData]=await Promise.all([unpack('tide'),unpack('pulse-water'),unpack('screen-light'),unpack('section-runs'),unpack('fan-points'),unpack('red-tide'),unpack('lamp-clock'),unpack('led-core'),unpack('fixed-glints')])
  const separate=reflectedFans()
  const glints=fixedGlints(glintData,nozzles.length)
  const wave=redTide(redData,nozzles.length)
  const projection=new Uint8Array(wash)
  const [first,rate,count,channels]=new Uint32Array(pulses,0,4)
  const low=new Uint8Array(pulses,16)
  if(channels!==nozzles.length||rate!==30||count<2||low.length!==count*channels*3)throw Error('低い赤色灯の記録')
  const view=new DataView(buf),u16=o=>view.getUint16(o,true)
  const [n,jets,w,h]=new Uint32Array(buf,0,4)
  if(projection.length!==n*96||n!==6941||jets!==nozzles.length||w!==132||h!==76)throw Error('水上舞台の測定点数')
  const bands=Object.create(null),rows=5*jets
  const profile=raster(jets,6),rgba=new Uint32Array(profile.image.data.buffer)
  const offsets=new Uint32Array(buf,16,n+1),stride=4*jets
  const emit=raster(jets,1),points=new Uint8Array(spots)
  if(points.length!==581*stride)throw Error('光の扇の点灯位置')
  let hadPoints=false
  const data=new Uint8Array(buf,16+4*(n+1),n*stride)
  const measuredAt=await applyCrests(data,false,bands)
  const lightAt=lampClock(clockData,n,jets),linked=jetLightLink(raster)
  const direct=ledCore(ledData,data,n,jets,raster)
  const pulse=nozzlePulse(data,nozzles,n,direct.trace,direct.beats)
  const foreground=await applyWave(data,bands)
  const refine=surfaceProfile(data)
  await applyLift(data,false)
  const section=sectionRows(sections,n,rows,bands)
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
  let stamp=-1,previous=NaN,previousSurface,previousCurves,previousLamps,previousUniforms
  function update(t,uniforms,surface,ignition,curves){
    const f=Math.max(0,Math.min(n-1,t*5)),i=Math.min(n-2,Math.floor(f)),u=f-i
    const power=uniforms.eventColor.value
    if(stamp!==f){
      const out=illuminated.image.data
      lightAt(data,out,i,u)
      // 空撮で灯具の位置が同定できた時刻だけ、直射の色と観測範囲を10Hzで補間する。
      const at=(t-456)*10,active=at>=0&&at<=580
      const waveLit=foreground.light(t,emit.image.data)
      if(active||hadPoints||waveLit){
        const a=emit.image.data
        if(active){
          const m=Math.min(579,Math.floor(at)),v=at-m
          for(let p=0,j=m*stride;p<stride;p++,j++)a[p]=points[j]+(points[j+stride]-points[j])*v+.5
        }else if(!waveLit)a.fill(0)
        emit.needsUpdate=true
        hadPoints=active||waveLit
      }
      // 水面直上の点灯は通常の測光より短い。噴出量の時系列は変えず、灯体だけを30 Hzで補間。
      const frame=t*rate-first
      if(frame>=0&&frame<=count-1){
        const n=Math.min(count-2,Math.floor(frame)),w=frame-n
        const a=Math.min(1,frame/3,(count-1-frame)/6),weight=a*a*(3-2*a)
        for(let j=0,p=n*channels*3;j<stride;j+=4){
          for(let c=0;c<3;c++,p++){
            const v=low[p]+(low[p+3*channels]-low[p])*w
            out[j+c]+=weight*(v-out[j+c])+.5
          }
        }
      }
      wave(t,out)
      // 各噴口を5つの高さで計測。幅と光量差は信頼度で重み付けしてから時間・空間補間する。
      const dst=profile.image.data,left=section(i),right=section(i+1)
      const sectionAt=t>=665&&t<765?measuredAt:
        t>=50&&t<105||t>=940&&t<1010?foreground.measuredAt:null
      for(let p=0,channel=0;p<rows*4;p+=4,channel++){
        const v=left[channel],z=right[channel]
        // 両端で重みのない断面は全成分がゼロ。前の時刻の補正もここで消す。
        if(!((v|z)>>>12)){rgba[channel]=0;continue}
        const a=(v>>>12)*(1-u),b=(z>>>12)*u
        dst[p]=((v&63)*a+(z&63)*b)*(17/63)+.5
        dst[p+1]=(((v>>>6)&63)*a+((z>>>6)&63)*b)*(17/63)+.5
        dst[p+2]=(a+b)*17+.5
        // 再測定した断面だけを透過率の補正に使う。
        dst[p+3]=sectionAt?(a*sectionAt(i,channel)+b*sectionAt(i+1,channel))*17+.5:0
      }
      refine(dst,i,u)
      profile.needsUpdate=true
      illuminated.needsUpdate=true
      direct.update(t,i,u,out)
      glints(t,direct.texture.image.data)
      pulse(t,i,u,direct.texture.image.data,active||waveLit?emit.image.data:null)
      separate(i,u,direct.texture.image.data,out)
      ignition.update(t,illuminated)
      sprayCrests(t,out,dst)
      stamp=f
    }
    let r=0,g=0,b=0
    const a=illuminated.image.data
    for(let k=0;k<stride;k+=4){r+=a[k];g+=a[k+1];b+=a[k+2]}
    power.set(r,g,b).multiplyScalar(1/(255*jets))
    // eventColor は他の演目も使う。水幕専用の補間と再転送だけ同じ時刻・同じ出力先で省く。
    if(t===previous&&surface===previousSurface&&curves===previousCurves&&
      surface.lamps===previousLamps&&uniforms===previousUniforms)return
    // 各柱を高さ方向に6区画、上梁を水平方向に5区画に分けて露出を戻す。
    const channel=k=>Math.pow((lights[165*i+k]*(1-u)+lights[165*i+k+165]*u)/255,.89)*1.108
    for(let j=0;j<17;j++){
      const k=j*3
      uniforms.archLight.value[j].set(channel(k),channel(k+1),channel(k+2))
    }
    quayFlux(t,uniforms.quayCrest?.value)
    for(let j=0;j<8;j++){
      const k=51+j*3
      uniforms.quay.value[j].set(channel(k),channel(k+1),channel(k+2))
    }
    // 中央の落水と左右の噴霧は独立した照射域。位置は輝度を重みにして補間する。
    surface.projectionAt?.(t)
    if(surface.wash){
      for(let screen=0;screen<3;screen++){
        const dst=surface.wash[screen].value
        for(let p=0;p<32;p+=8){
          const k=i*96+screen*32+p
          const w=(1-u)*Math.max(projection[k+4],projection[k+5],projection[k+6])
          const v=u*Math.max(projection[k+100],projection[k+101],projection[k+102])
          const inv=1/(255*Math.max(.001,w+v))
          for(let c=0;c<4;c++)dst[p+c]=(w*projection[k+c]+v*projection[k+96+c])*inv
          for(let c=4;c<7;c++)dst[p+c]=((1-u)*projection[k+c]+u*projection[k+96+c])*(2/255)
          const ca=projection[k+7],cb=projection[k+103]
          dst[p+7]=((ca?2*ca-255:0)*w+(cb?2*cb-255:0)*v)*inv
        }
      }
      wingWash(t,surface.wash)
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
    linked.update(curves,i,u,surface)
    previous=t;previousSurface=surface;previousCurves=curves
    previousLamps=surface.lamps;previousUniforms=uniforms
  }
  return {illuminated,profile,emit,update,ledCore:direct.texture,dispose}
}
