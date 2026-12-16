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
  'osaka.dat','ntt.dat','steed.dat','b81.dat','3-81-0.webp','mercury.dat',
  'score.json','letters.json','east-plaza.dat','grove.json','bases.json',
  'seedbed.dat','rootbed.dat','greenwall.dat','america.dat',
  'swiss.dat','commons-front.dat','sills.json','jasmine.json','orbs.json',
  'detail.json','brocade.webp','welcome.dat','joy.dat','korea.dat','tides.json',
  'b31.dat','3-31-1.webp','terrace.json','escalier.json','iris.json',
  'silver.dat','fixtures.json','radiosity.dat','basins.json'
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

async function download(path,type='json',saved,signal=modelSignal){
  const url=asset(path)
  const reusable=type==='gzip'&&large.has(path)
  if(reusable&&!saved&&repeats.has(url))saved={blob:repeats.get(url),attempt:0}
  for(let attempt=saved?.attempt??0;;attempt++){
    if(signal.aborted)throw new DOMException('取得を中断しました','AbortError')
    const retry=attempt<2
    let r
    try{
      r=attempt===saved?.attempt?new Response(saved.blob):await fetch(url,{signal,cache:attempt?'reload':url!==path?'force-cache':'default'})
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
          return data
        }
        if(type==='arrayBuffer')return await r.arrayBuffer()
        if(type==='blob')return await r.blob()
        return await r.json()
      }
    }catch(error){
      if(reusable&&repeats.get(url)===saved?.blob)repeats.delete(url)
      if(signal.aborted||!retry||!(error instanceof TypeError))throw error
    }
    if(r&&!r.ok){
      if(!retry||!transient.has(r.status))throw Error(path+' '+r.status)
      await r.body?.cancel().catch(()=>{})
    }
    await new Promise(done=>{
      const end=()=>{signal.removeEventListener('abort',end);clearTimeout(id);done()}
      const id=setTimeout(end,attempt===0?320:1050)
      signal.addEventListener('abort',end,{once:true})
      if(signal.aborted)end()
    })
  }
}
