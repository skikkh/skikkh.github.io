import {asset} from './assets.js'
import {decodeTimber} from './timber.js'
import {discardBuffer} from './static-memory.js'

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
  'osaka.dat','ntt.dat','steed.dat','b81.dat','mercury.dat','cour-marble.dat',
  'score.json','letters.json','east-plaza.dat','grove.json','bases.json',
  'seedbed.dat','rootbed.dat','venue-soils.dat','greenwall.dat','america.dat',
  'swiss.dat','commons-front.dat','sills.json','jasmine.json','orbs.json',
  'detail.json','welcome.dat','joy.dat','korea.dat','tides.json',
  'b31.dat','terrace.json','escalier.json','iris.json',
  'silver.dat','fixtures.json','radiosity.dat','basins.json','venue-sculptures.dat'
]
// 復帰は別ページで行う。同一ページでの通常の先読み終了と、致命的な停止を区別する。
// 携帯幅で再入場したとき、ブラウザに残らず再転送された大きな3本だけを短時間保持。
// 確認した版の圧縮済みの Blob に限る。展開した配列や書き換え後の座標は共有しない。
const repeats=new Map(),fetching=new Map(),large=new Set(['model/paths.dat','model/fire-lights.dat','model/tide.dat'])
let timeout
function expire(){
  clearTimeout(timeout)
  repeats.clear()
}
// 組み立てが中身を待たない光のデータと画像は、優先度に対応する配信では形状の後に届く。
const later=new Set(['bounce','lamplight','skyLight','vapor','beam'].map(f=>'model/'+f+'.dat'))
const startGL=typeof document==='undefined'?null:document.getElementById('tourLinks')
const session=new AbortController()
export const modelSignal=session.signal
export function stopModels(){
  endModels()
  expire()
  fetching.clear()
  session.abort()
}
// 外壁の画像と光のデータは、最初の描画までに揃えばよい。組み立てが順に待つ形状を全て要求し終えるまで取得を控え、回線を譲る。
// 完了までは待たない。完了の通知は組み立ての長い処理に塞がれ、その間は回線が空いてしまう。
let relax
const calmed=new Promise(done=>{relax=done})
export function calm(){return calmed}
export function hurry(){relax()}
let queue
export function beginModels(mobile=false){
  if(modelSignal.aborted||queue)return
  const unclaimed=new Map()
  const pending=new Set(early.map(f=>modelTexture(f,mobile))),ready=new Map()
  // 共通文字の先読みも起動時のキューで管理する。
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
    if(!pending.size)relax()
  }
  queue={pending,ready,pump,unclaimed}
  pump()
}
export function endModels(){
  relax()
  startGL?.finishGL?.()
  if(!queue)return
  queue.pending.clear()
  // 正常終了では既に読取側へ渡した要求を残し、未使用の先読みだけを止める。
  for(const cancel of queue.unclaimed.values())cancel()
  delete queue.letters
  queue.ready.clear()
  queue=null
}
export async function readModel(path,type='json',signal=modelSignal,target){
  if(signal.aborted||modelSignal.aborted)throw new DOMException('取得を中断しました','AbortError')
  if(signal!==modelSignal&&AbortSignal.any)signal=AbortSignal.any([signal,modelSignal])
  // 読み取り専用の文字輪郭だけ、組立中の標準要求で解析結果を共有する。
  if(queue&&path==='model/letters.json'&&type==='json'&&signal===modelSignal){
    const current=queue
    if(!current.letters){
      const request=consume(path,type,signal).then(value=>{
        if(signal.aborted)throw new DOMException('取得を中断しました','AbortError')
        return value
      })
      current.letters=request
      request.catch(()=>{if(current.letters===request)delete current.letters})
    }
    return current.letters
  }
  return consume(path,type,signal,target)
}
async function consume(path,type,signal,target){
  const job=queue?.ready.get(path)
  if(!job){
    if(queue?.pending.delete(path))queue.pump()
    // 公演を準備し直す場合も、同じ版・同じ中止条件の転送だけを共有する。
    // 座標を書き換えるので展開先は呼び出しごとに独立させる。
    if(type==='gzip'&&signal===modelSignal&&large.has(path)){
      const url=asset(path)
      if(!repeats.has(url)){
        const request=fetching.get(url)??download(path,'prepared',null,signal)
        fetching.set(url,request)
        try{return await download(path,type,await request,signal,target)}
        finally{if(fetching.get(url)===request)fetching.delete(url)}
      }
    }
    return download(path,type,null,signal,target)
  }
  const cancel=queue.unclaimed.get(path)
  queue.unclaimed.delete(path)
  queue.ready.delete(path)
  queue.pump(true)
  // 通常の先読み終了から外した後も、要求元が離脱したら転送を止める。
  if(cancel)signal.addEventListener('abort',cancel,{once:true})
  let saved
  try{saved=await job}
  finally{if(cancel)signal.removeEventListener('abort',cancel)}
  if(signal.aborted||modelSignal.aborted)throw new DOMException('取得を中断しました','AbortError')
  return type==='blob'?saved.blob:download(path,type,saved,signal,target)
}

const lossless={"model/bounce.dat?v=237cff6ae0":["model/bounce-4e1592d67ca25d.dat",8404992,4,1],"model/lamplight.dat?v=b6714d5239":["model/lamplight-3dfe7a5243b02e.dat",4202496,4,1],"model/skyLight.dat?v=2c0f7a4a9d":["model/skyLight-976a72f5d77119.dat",11821056,1,1],"model/nav-blocks.dat?v=6df3b0c5cf":["model/nav-blocks-fdf4ff1353b1e8.dat",6201160,1,1],"model/woods.dat?v=2022350d96":["model/woods-18d55a68bd9866.dat",8289186,4,2],"model/seedbed.dat?v=3091f8efc5":["model/seedbed-8186e357b6e747.dat",11463164,0,4],"model/vapor.dat?v=e770b357ec":["model/vapor-7c57fdce06f5f9.dat",884736,1,1],"model/timber.dat?v=68ead418f9":["model/timber-d50f2129d80fc3.dat",18613634,0,0],"model/commons-front.dat?v=6b13c588ff":["model/commons-front-2eaaa3e49a3084.dat",1657684,0,0,[2660,128808,8,0,0,131468,54891,1,1,1,186360,30656,8,0,1,217016,17244,1,3,1,234260,1536,8,8,1,235796,288,1,0,0,236084,117072,8,0,0,353156,50421,1,1,1,403578,33984,8,0,1,437562,19116,1,1,1,456678,1344,8,8,1,458022,252,1,1,1,458274,59096,8,0,0,517370,23982,1,1,1,541352,24656,8,0,1,566008,13242,3,1,1,579250,832,8,0,0,580082,156,1,1,1,580238,87712,8,0,0,667950,36942,1,1,1,704892,20664,8,8,1,725556,11043,3,1,1,736600,768,8,0,1,737368,144,1,1,1,737512,17728,8,0,0,755240,6876,3,3,1,762116,8176,8,8,1,770292,4020,3,1,1,774312,33872,8,8,1,808184,14037,3,1,1,822222,4640,8,8,1,826862,1980,3,1,1]],"model/steed.dat?v=857da7ce87":["model/steed-f525c679202be7.dat",2706192,0,0,[0,1353096,18,18,1]],"model/swiss.dat?v=b842ad4f89":["model/swiss-14a875d06d1a2e.dat",959076,0,0,[6,209573,0,7,0,209579,135324,1,1,0,344907,16107,7,7,1,361014,13128,3,3,1,374146,65576,7,0,1,439722,39816,1,1,1]],"model/welcome.dat?v=b24da01ebc":["model/welcome-47fe13ae937743.dat",998991,0,0,[6,143241,3,3,1,143247,284628,3,1,1]],"model/joy.dat?v=172dde41e7":["model/joy-c84ebb833943ed.dat",999009,0,0,[6,143247,3,3,1,143253,284628,3,1,1]],"model/venue-sculptures.dat?v=9cb31bfed8":["model/venue-sculptures-5c212bfb09eb56.dat",1448554,0,0,[4,48603,3,3,1,48607,91365,3,1,1,164278,24819,3,3,1,189097,46746,3,1,1,248257,24507,3,3,1,272764,46011,3,1,1,331033,6819,3,3,1,337852,12420,3,1,1,353686,27954,3,3,1,381640,54702,3,1,1,450323,32034,3,3,1,482357,23904,3,3,1,522282,29130,3,3,1,551412,22056,3,3,1,588037,33612,3,3,1,621649,24882,3,3,1,663341,26832,3,3,1,690173,20688,3,3,1]],"model/cour-marble.dat?v=a8b2d8a13a":["model/cour-marble-658f1798173e2d.dat",324540,0,0,[6,54072,3,1,1,54078,108192,3,1,1]]}
function restoreBytes(bytes,[,size,lag,width,segments]){
  if(bytes.byteLength!==size)throw new Error('起動データの寸法を確認してください')
  const {buffer,byteOffset}=bytes
  if(segments){
    // 同じ頂点番号の座標と面を列単位で転送。量子化とデータ長には触れない。
    // 16ビットのまま元の並びに戻し、16ビットを越えた桁は各成分で独立に捨てる。
    let scratch
    for(let i=0;i<segments.length;i+=5){
      const offset=segments[i]*2,n=segments[i+1],lag=segments[i+2],columns=segments[i+3]
      const span=n*2,stride=columns*2
      if(!n||offset+span>size||stride&&span%stride!==0)throw Error('立体の列の長さ')
      if(stride){
        if(!scratch||scratch.length<span)scratch=new Uint8Array(span)
        scratch.set(bytes.subarray(offset,offset+span))
        for(let k=0,j=0;k<stride;k++)
          for(let at=offset+k;at<offset+span;at+=stride)bytes[at]=scratch[j++]
      }
      if(lag){
        const a=new Uint16Array(buffer,byteOffset+offset,n)
        if(segments[i+4])for(let j=0;j<n;j++)a[j]=(a[j]>>>1)^-(a[j]&1)
        for(let j=lag;j<n;j++)a[j]+=a[j-lag]
      }
    }
    return
  }
  if(!width){
    // 木組みで1バイトに収まらない索引だけ列ごとに送る。1部品分の一時領域を使う。
    const view=new DataView(buffer,byteOffset,size)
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
    return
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
    const data=new Uint32Array(buffer,byteOffset,size/4)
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
}
// 版指定URLに戻ったときは、利用できる環境で元gzipの内容もassets.jsの版と照合する。
async function originalStream(blob,url){
  const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
  const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
  if(!hex.startsWith(url.split('?v=')[1]))throw Error('起動データの版が一致しません '+url)
  return blob.stream()
}
// 移動先で展開する1 MiB超の近景・屋上・植栽。確認した版だけを最終配列に直接受け取る。
// 版の異なるファイルや小さい区画は従来のまま。展開先を別の訪問と共有しない。
const travelBytes={
  'model/b49.dat?v=467757f4d6':10410924,
  'model/b69.dat?v=fda53b2bef':3134834,
  'model/b14.dat?v=a80fde8513':2344190,
  'model/b76.dat?v=041473dfbc':1373282,
  'model/skymeadow.dat?v=177dfce958':6769032,
  'model/irises.dat?v=c3a8ee685c':2874968,
  'model/cour-walk.dat?v=b024f3c3f0':537294,
  'model/cour-close.dat?v=3574585e9a':2658998,
  'model/psyche-158.dat?v=4295f0ddd9':1641042,
  'model/grove-0_m2.dat?v=0f73f0a674':1214508,
  'model/grove-m1_m2.dat?v=36aaab1f5d':1058631
}
// 展開後の長さが分かる版では、最終配列に直接受け取る。
// 中途切れ、長さ超過、CRC不一致は従来と同じ未加工ファイルへの切替対象。
async function fillModel(stream,length,signal,target){
  const reader=stream.getReader()
  let offset=0,bytes=target
  try{
    if(bytes&&bytes.byteLength!==length)throw Error('展開先の寸法を確認してください')
    while(true){
      const {value,done}=await reader.read()
      if(signal.aborted||modelSignal.aborted)throw new DOMException('展開を中断しました','AbortError')
      if(done)break
      if(offset+value.byteLength>length)throw Error('起動データが指定寸法を超えました')
      // 応答待ちの間に行き先が変わった場合は全長を予約しない。
      bytes??=new Uint8Array(length)
      bytes.set(value,offset)
      offset+=value.byteLength
    }
    if(offset!==length)throw Error('起動データの寸法を確認してください')
    return bytes??new Uint8Array(0)
  }catch(e){
    // 途中まで書いた専用領域だけを返す。呼出元の照明の共有領域は残す。
    if(!target&&bytes)discardBuffer(bytes.buffer)
    await reader.cancel().catch(()=>{})
    throw e
  }
  // この展開用ストリームは読み切るか中止して終わり。再読しないので WebKit で停止し得る明示解放を避ける。
}
async function download(path,type='json',saved,signal=modelSignal,target){
  const url=asset(path)
  const timber=type==='timber'&&url==='model/timber.dat?v=68ead418f9'
  if(type==='timber')type='gzip'
  const format=type==='prepared'||type==='gzip'?lossless[url]:null
  let wire=saved?saved.wire:format
  const reusable=type==='gzip'&&large.has(path)&&!format
  if(reusable&&!saved&&repeats.has(url))saved={blob:repeats.get(url),attempt:0}
  let count503=0
  for(let attempt=saved?.attempt??0;;attempt++){
    if(signal.aborted||modelSignal.aborted)throw new DOMException('取得を中断しました','AbortError')
    const retry=attempt<2
    let r,again=false
    try{
      if(attempt===saved?.attempt)r=new Response(saved.blob)
      else if(!attempt&&startGL?.takeGL){
        const fromGroup=startGL.takeGL(url)
        if(fromGroup){
          r=await fromGroup
          if(signal.aborted||modelSignal.aborted)throw new DOMException('取得を中断しました','AbortError')
          // HTMLが同じ圧縮版を先読みして失敗済み。次はキャッシュを更新する。
          if(!r&&wire)continue
        }
      }
      if(!r)r=await fetch(wire?wire[0]:url,{signal,cache:attempt?'reload':url!==path?'force-cache':'default',priority:later.has(path)||path.endsWith('.webp')?'low':'auto'})
      if(r.ok){
        if(type==='prepared')return {blob:await r.blob(),attempt,wire}
        if(type==='gzip'){
          // 先読みした Blob の Response は fetch の中断に連動しない。
          const blob=reusable?(attempt===saved?.attempt?saved.blob:await r.blob()):null
          const stream=format&&!wire&&globalThis.crypto?.subtle
            ?await originalStream(attempt===saved?.attempt?saved.blob:await r.blob(),url)
            :blob&&attempt!==saved?.attempt?blob.stream():r.body
          const output=target?.()
          let length=format?.[1]??output?.byteLength??travelBytes[url]
          // 既にBlobで持つ公演3本はgzip末尾の寸法を目安にする。巨大な予約を避け、
          // 実際の出力長とCRCは必ず展開の終端まで確認する。
          if(blob&&blob.size>=18){
            const size=new DataView(await blob.slice(-4).arrayBuffer()).getUint32(0,true)
            if(size&&size<=32*1024*1024)length=size
          }
          const unpack=stream.pipeThrough(new DecompressionStream('gzip'),{signal})
          if(timber&&wire&&wire[0]==='model/timber-d50f2129d80fc3.dat'){
            const parts=await decodeTimber(unpack,true,signal)
            if(signal.aborted||modelSignal.aborted)throw new DOMException('展開を中断しました','AbortError')
            return parts
          }
          const data=length!=null?await fillModel(unpack,length,signal,output):new Uint8Array(await new Response(unpack).arrayBuffer())
          if(signal.aborted||modelSignal.aborted)throw new DOMException('展開を中断しました','AbortError')
          if(wire)restoreBytes(data,wire)
          if(blob&&blob.size<=10*1024*1024){
            repeats.set(url,blob)
            clearTimeout(timeout)
            timeout=setTimeout(expire,180000)
            timeout.unref?.()
          }
          return data.buffer
        }
        if(type==='arrayBuffer')return await r.arrayBuffer()
        if(type==='blob')return await r.blob()
        return await r.json()
      }
    }catch(error){
      if(signal.aborted||modelSignal.aborted||error.name==='AbortError')throw error
      if(reusable&&repeats.get(url)===saved?.blob)repeats.delete(url)
      if(!retry||(!wire&&!(error instanceof TypeError)))throw error
      again=!r&&error instanceof TypeError
    }
    if(r&&!r.ok){
      await r.body?.cancel().catch(()=>{})
      // 最後の応答だけが503だった場合や、中断・通信エラーの混在を区別する。
      if(type==='blob'&&r.status===503&&++count503===3)
        throw Object.assign(Error(path+' 503'),{repeated503:true})
      again=transient.has(r.status)
      if(!retry||(!wire&&!again))throw Error(path+' '+r.status)
    }
    // 一過性の失敗だけ同じ圧縮URLを一度更新する。破損・欠落は直ちに
    // 版指定の元データへ切替。先読みと展開を通して最大3試行。
    if(wire&&(attempt!==0||!again)){wire=null;continue}
    await new Promise(done=>{
      const end=()=>{signal.removeEventListener('abort',end);clearTimeout(id);done()}
      const id=setTimeout(end,attempt===0?320:1050)
      signal.addEventListener('abort',end,{once:true})
      if(signal.aborted)end()
    })
  }
}
