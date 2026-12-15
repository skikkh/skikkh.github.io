import {asset} from './assets.js'

// 参照する版はリトライしても同じ。永続エラー・中止・ファイル形式の違いを握り潰さない。
const transient=new Set([408,500,502,503,504])
export async function readModel(path,type='json'){
  const url=asset(path)
  for(let attempt=0;;attempt++){
    const retry=attempt<2
    let r
    try{
      r=await fetch(url,attempt?{cache:'reload'}:undefined)
      if(r.ok){
        if(type==='gzip')return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
        if(type==='arrayBuffer')return await r.arrayBuffer()
        if(type==='blob')return await r.blob()
        return await r.json()
      }
    }catch(error){
      if(!retry||!(error instanceof TypeError))throw error
    }
    if(r&&!r.ok){
      if(!retry||!transient.has(r.status))throw Error(path+' '+r.status)
      await r.body?.cancel().catch(()=>{})
    }
    await new Promise(done=>setTimeout(done,attempt===0?320:1050))
  }
}
