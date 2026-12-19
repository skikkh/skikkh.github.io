import {asset} from './assets.js'

// 参照する版はリトライしても同じ。永続エラー・中止・ファイル形式の違いを握り潰さない。
const transient=new Set([408,500,502,503,504])
// 起動時に実際に参照するファイルを、生成順の少し先まで圧縮状態で保持する。
// 画像展開・JSON 解析・gzip 展開は元の呼び出し位置のまま。
export function modelTexture(file,mobile){
  const reduced='model/m-'+file
  return mobile&&asset(reduced)!==reduced?reduced:'model/'+file
}
const early=[
  'timber.dat','low.dat','facades.dat','hanging.dat',
  '2-0-0.webp','2-1-0.webp','2-2-0.webp','2-3-0.webp','ring.webp','signs.webp',
  'osaka.dat','ntt.dat','steed.dat','b81.dat','3-81-0.webp','mercury.dat','cour-marble.dat',
  'score.json','letters.json','east-plaza.dat','grove.json','bases.json',
  'seedbed.dat','rootbed.dat','greenwall.dat','america.dat',
  'swiss.dat','commons-front.dat','sills.json','jasmine.json','orbs.json',
  'detail.json','welcome.dat','joy.dat','korea.dat','tides.json',
  'b31.dat','3-31-1.webp','terrace.json','escalier.json','iris.json',
  'silver.dat','fixtures.json','radiosity.dat','basins.json','venue-sculptures.dat'
]
// 復帰は別ページで行う。同一ページでの通常の先読み終了と、致命的な停止を区別する。
// 携帯幅で再入場したとき、ブラウザに残らず再転送された大きな3本だけを短時間保持。
// 確認した版の圧縮済みの Blob に限る。展開した配列や書き換え後の座標は共有しない。
const repeats=new Map(),large=new Set(['model/paths.dat','model/fire-lights.dat','model/tide.dat'])
let timeout
function expire(){
  clearTimeout(timeout)
  repeats.clear()
}
const startGL=typeof document==='undefined'?null:document.getElementById('tourLinks')
const session=new AbortController()
export const modelSignal=session.signal
export function stopModels(){
  endModels()
  expire()
  session.abort()
}
let queue
export function beginModels(mobile=false){
  if(modelSignal.aborted||queue)return
  const unclaimed=new Map()
  const pending=new Set(early.map(f=>modelTexture(f,mobile))),ready=new Map()
  // 複数回参照する letters だけは従来どおり生のバイト列を共有する。
  if(startGL?.packedGL)for(const k of pending){
    if(k!=='model/letters.json'&&startGL.packedGL(asset(k)))pending.delete(k)
  }
  let running=0,demanded=false
  const pump=(consume=false)=>{
    if(consume)demanded=true
    // 最も大きな木組みと遠景を優先。照明転送中の回線を後続の画像で塞がない。
    while(pending.size&&running<(demanded?6:2)&&ready.size<(demanded?16:2)){
      const path=pending.values().next().value
      pending.delete(path)
      running++
      const controller=new AbortController(),cancel=()=>controller.abort()
      unclaimed.set(path,cancel)
      modelSignal.addEventListener('abort',cancel,{once:true})
      const request=download(path,'prepared',null,controller.signal).finally(()=>{
        modelSignal.removeEventListener('abort',cancel)
        unclaimed.delete(path)
        running--;pump()
      })
      // 呼び出し側でのみ失敗を確定する。未消費の先読み失敗を未処理にしない。
      request.catch(()=>{})
      ready.set(path,request)
    }
  }
  queue={pending,ready,pump,unclaimed}
  pump()
}
export function endModels(){
  startGL?.finishGL?.()
  if(!queue)return
  queue.pending.clear()
  // 正常終了では既に読取側へ渡した要求を残し、未使用の先読みだけを止める。
  for(const cancel of queue.unclaimed.values())cancel()
  queue.ready.clear()
  queue=null
}
export async function readModel(path,type='json',signal=modelSignal){
  if(signal.aborted||modelSignal.aborted)throw new DOMException('取得を中断しました','AbortError')
  if(signal!==modelSignal&&AbortSignal.any)signal=AbortSignal.any([signal,modelSignal])
  let job=queue?.ready.get(path)
  if(!job&&queue&&path==='model/letters.json'){
    queue.pending.delete(path)
    job=download(path,'prepared')
    queue.ready.set(path,job)
  }
  if(!job){
    queue?.pending.delete(path)
    return download(path,type,null,signal)
  }
  // 文字形状を各館が個別に扱えるよう、元のバイト列だけを共有。
  queue.unclaimed.delete(path)
  if(path!=='model/letters.json')queue.ready.delete(path)
  queue.pump(true)
  let saved
  try{saved=await job}
  catch(e){
    if(queue?.ready.get(path)===job)queue.ready.delete(path)
    throw e
  }
  if(signal.aborted||modelSignal.aborted)throw new DOMException('取得を中断しました','AbortError')
  return type==='blob'?saved.blob:download(path,type,saved,signal)
}

const lossless={"model/bounce.dat?v=237cff6ae0":["model/bounce-4e1592d67ca25d.dat",8404992,4,1],"model/lamplight.dat?v=b6714d5239":["model/lamplight-3dfe7a5243b02e.dat",4202496,4,1],"model/skyLight.dat?v=2c0f7a4a9d":["model/skyLight-976a72f5d77119.dat",11821056,1,1],"model/nav-blocks.dat?v=6df3b0c5cf":["model/nav-blocks-fdf4ff1353b1e8.dat",6201160,1,1],"model/woods.dat?v=2022350d96":["model/woods-18d55a68bd9866.dat",8289186,4,2],"model/seedbed.dat?v=3091f8efc5":["model/seedbed-8186e357b6e747.dat",11463164,0,4],"model/vapor.dat?v=e770b357ec":["model/vapor-7c57fdce06f5f9.dat",884736,1,1],"model/timber.dat?v=68ead418f9":["model/timber-d50f2129d80fc3.dat",18613634,0,0]}
function restoreBytes(buffer,[,size,lag,width]){
  if(buffer.byteLength!==size)throw new Error('起動データの寸法を確認してください')
  const bytes=new Uint8Array(buffer)
  if(!width){
    // 木組みで1バイトに収まらない索引だけ列ごとに送る。1部品分の一時領域を使う。
    const view=new DataView(buffer)
    let offset=0
    while(offset<size){
      const part=view.getUint32(offset,true),n=view.getUint32(offset+4,true)
      const count=view.getUint32(offset+8,true),label=view.getUint32(offset+12,true)
      offset+=56+label+10*n
      if(offset+count>size)throw new Error('木組みの頂点または面の長さ')
      let total=0
      for(let i=offset,end=offset+count;i<end;i++)if(bytes[i]===255)total++
      offset+=count
      if(offset+4*total>size)throw new Error('木組みの索引数')
      const axis=bytes.slice(offset,offset+4*total)
      const step=part===200?3:1
      for(let i=0;i<total;i++){
        const code=axis[i]|axis[i+total]<<8|axis[i+2*total]<<16|axis[i+3*total]<<24
        const prev=i<step?0:view.getUint32(offset-4*step,true)
        view.setUint32(offset,prev+((code>>>1)^-(code&1)),true)
        offset+=4
      }
    }
    return buffer
  }
  if(width>1){
    const span=128*1024,temp=new Uint8Array(span)
    for(let i=0;i<size;i+=span){
      const stop=Math.min(i+span,size),length=(stop-i)/width
      temp.set(bytes.subarray(i,stop))
      if(width===4){
        for(let j=0,d=i;j<length;j++,d+=4){
          bytes[d]=temp[j];bytes[d+1]=temp[length+j]
          bytes[d+2]=temp[length*2+j];bytes[d+3]=temp[length*3+j]
        }
      }else if(width===2){
        for(let j=0,d=i;j<length;j++,d+=2){bytes[d]=temp[j];bytes[d+1]=temp[length+j]}
      }else{
        for(let j=0;j<width;j++){
          let d=i+j
          for(let k=j*length,end=k+length;k<end;k++,d+=width)bytes[d]=temp[k]
        }
      }
    }
  }
  // 4成分の差分は独立に復元し、各8ビットを越える桁上がりを隣に漏らさない。
  if(lag===4&&!(size%4)){
    const data=new Uint32Array(buffer)
    let lo=0,hi=0
    for(let i=0;i<data.length;i++){
      const x=data[i]
      lo=(lo+(x&0xff00ff))&0xff00ff
      hi=(hi+((x>>>8)&0xff00ff))&0xff00ff
      data[i]=lo|(hi<<8)
    }
  }else if(lag===1){
    let sum=0
    for(let i=0;i<size;i++)bytes[i]=sum=(sum+bytes[i])&255
  }else if(lag)for(let i=lag;i<size;i++)bytes[i]+=bytes[i-lag]
  return buffer
}
// 従来の版と一致する起動データだけが対象。取得・展開の失敗時は残りの試行で元ファイルを使う。
async function download(path,type='json',saved,signal=modelSignal){
  const url=asset(path)
  const reusable=type==='gzip'&&large.has(path)
  if(reusable&&!saved&&repeats.has(url))saved={blob:repeats.get(url),attempt:0}
  for(let attempt=saved?.attempt??0;;attempt++){
    if(signal.aborted)throw new DOMException('取得を中断しました','AbortError')
    const wire=attempt===0&&(type==="prepared"||type==="gzip")?lossless[url]:null
    const retry=attempt<2
    let r
    try{
      if(attempt===saved?.attempt)r=new Response(saved.blob)
      else if(!attempt&&startGL?.takeGL){
        const fromGroup=startGL.takeGL(url)
        if(fromGroup){
          r=await fromGroup
          if(signal.aborted||modelSignal.aborted)throw new DOMException('取得を中断しました','AbortError')
        }
      }
      if(!r)r=await fetch(wire?wire[0]:url,{signal,cache:attempt?'reload':url!==path?'force-cache':'default'})
      if(r.ok){
        if(type==='prepared')return {blob:await r.blob(),attempt}
        if(type==='gzip'){
          // 先読みした Blob の Response は fetch の中断に連動しない。
          const blob=reusable?(attempt===saved?.attempt?saved.blob:await r.blob()):null
          const stream=blob?blob.stream():r.body
          const data=await new Response(stream.pipeThrough(new DecompressionStream('gzip'),{signal})).arrayBuffer()
          if(signal.aborted||modelSignal.aborted)throw new DOMException('展開を中断しました','AbortError')
          if(blob&&blob.size<=10*1024*1024){
            repeats.set(url,blob)
            clearTimeout(timeout)
            timeout=setTimeout(expire,180000)
            timeout.unref?.()
          }
          return wire?restoreBytes(data,wire):data
        }
        if(type==='arrayBuffer')return await r.arrayBuffer()
        if(type==='blob')return await r.blob()
        return await r.json()
      }
    }catch(error){
      if(reusable&&repeats.get(url)===saved?.blob)repeats.delete(url)
      if(signal.aborted||modelSignal.aborted||!retry||(!wire&&!(error instanceof TypeError)))throw error
    }
    if(r&&!r.ok){
      if(!retry||(!wire&&!transient.has(r.status)))throw Error(path+' '+r.status)
      await r.body?.cancel().catch(()=>{})
    }
    if(wire)continue
    await new Promise(done=>{
      const end=()=>{signal.removeEventListener('abort',end);clearTimeout(id);done()}
      const id=setTimeout(end,attempt===0?320:1050)
      signal.addEventListener('abort',end,{once:true})
      if(signal.aborted)end()
    })
  }
}
