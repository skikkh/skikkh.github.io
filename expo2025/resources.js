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
const session=new AbortController()
export const modelSignal=session.signal
export function stopModels(){
  endModels()
  session.abort()
}
let queue
export function beginModels(mobile=false){
  if(modelSignal.aborted)return
  const pending=new Set(early.map(f=>modelTexture(f,mobile))),ready=new Map()
  let running=0,demanded=false
  const pump=(consume=false)=>{
    if(consume)demanded=true
    // 最も大きな木組みと遠景を優先。照明転送中の回線を後続の画像で塞がない。
    while(pending.size&&running<(demanded?6:2)&&ready.size<(demanded?16:2)){
      const path=pending.values().next().value
      pending.delete(path)
      running++
      const request=download(path,'prepared').finally(()=>{running--;pump()})
      // 呼び出し側でのみ失敗を確定する。未消費の先読み失敗を未処理にしない。
      request.catch(()=>{})
      ready.set(path,request)
    }
  }
  queue={pending,ready,pump}
  pump()
}
export function endModels(){
  queue?.pending.clear()
  queue?.ready.clear()
  queue=null
}
export async function readModel(path,type='json',signal=modelSignal){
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
  if(path!=='model/letters.json')queue.ready.delete(path)
  queue.pump(true)
  const saved=await job
  if(signal.aborted)throw new DOMException('取得を中断しました','AbortError')
  return type==='blob'?saved.blob:download(path,type,saved,signal)
}

async function download(path,type='json',saved,signal=modelSignal){
  const url=asset(path)
  for(let attempt=saved?.attempt??0;;attempt++){
    if(signal.aborted)throw new DOMException('取得を中断しました','AbortError')
    const retry=attempt<2
    let r
    try{
      r=attempt===saved?.attempt?new Response(saved.blob):await fetch(url,{signal,cache:attempt?'reload':url!==path?'force-cache':'default'})
      if(r.ok){
        if(type==='prepared')return {blob:await r.blob(),attempt}
        if(type==='gzip')return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
        if(type==='arrayBuffer')return await r.arrayBuffer()
        if(type==='blob')return await r.blob()
        return await r.json()
      }
    }catch(error){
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
