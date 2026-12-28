import {overWestPool} from './yume-coast.js'
import {southRailBlocked} from './south-quay.js'
import {taxiNorth} from './taxi-stand-access.js'
import {eastApron,approachHeight} from './bus-east-access.js'
import {releaseChildren,visitStart,recordVisit,watchVisit} from './detail-assets.js'
import {iceBlock} from './cool-spot-interior.js'
import {discardBuffer} from './static-memory.js'
import {volumeTexture} from './volume-layers.js'
import {readModel,modelTexture,modelSignal,calm,hurry} from './resources.js'
import {heightBlocks} from './height-blocks.js'
import {relief} from './relief.js'
import * as T from './lib/three.module.min.js'
const path = 'model/'
export async function unpack(name,signal){
  return readModel(path+name+'.dat','gzip',signal)
}
let device='desktop',bitmaps=false
// parallel は、画像を別スレッドで復号して渡せる描画器（PC の WebGL）のときだけ真にする。
export function resolution(mode,parallel=false){
  device=mode
  bitmaps=parallel&&mode==='desktop'&&typeof createImageBitmap==='function'
}
export async function voxel(name,w,h,d){
  const rgba=['cloud','bounce'].includes(name)
  const length=w*h*d*(rgba?4:1)
  let data
  // 複数の照明を並行取得する。応答を待つ間は展開用の領域を予約しない。
  const fill=(file,start=0,end=length)=>readModel(path+file+'.dat','gzip',undefined,()=>{
    data??=new Uint8Array(length)
    return data.subarray(start,end)
  })
  if(name==='bounce'){
    // 間接光16層と夜光8層。別々の範囲へ直接展開し、結合用の複製を作らない。
    const split=length/3*2
    await Promise.all([fill(name,0,split),fill('lamplight',split)])
  }else await fill(name)
  if(data?.length!==length)throw Error(name)
  const t=volumeTexture(data,w,h,d)
  t.format=rgba?T.RGBAFormat:T.RedFormat
  t.minFilter=t.magFilter=T.LinearFilter
  t.unpackAlignment=1
  if(name==='beam'||name==='cloud')t.wrapS=T.RepeatWrapping
  t.needsUpdate=true
  return t
}
// 画像は区画ごとに取得。携帯では長辺1024の外壁を選び、展開を直列化する。
const fixedSurfaces=new Set(['stoneNormal','woodNormal','hinoki_planks','concrete_pavement_02','grass_ground','wear','brocade'])
// 原寸で届いても WebGL への転送後は同じ Texture を読むだけの画像。PC の復号方式は変えない。
const fixedImages=new Set(['island','sky1','japan-letter','japan-plant-letter','gate-gloss'])
let decodeQueue=Promise.resolve()
function check(signal){
  if(signal?.aborted)throw new DOMException('表示範囲の外です','AbortError')
}
async function decode(blob,name,signal,t){
  check(signal)
  // PC では原寸のまま使う固定画像を別スレッドで復号し、転送が済んだら手放す。値は画像要素からの転送と同じ。
  if(bitmaps&&(/^[23]-/.test(name)||fixedSurfaces.has(name))){
    const image=await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'})
    if(signal?.aborted||Math.max(image.width,image.height)>3072){
      image.close()
      check(signal)
    }else{
      t.image=image
      t.needsUpdate=true
      t.onUpdate=()=>{
        t.onUpdate=null
        image.close()
      }
      return t
    }
  }
  const url=URL.createObjectURL(blob)
  try{
    t.image=await new T.ImageLoader().loadAsync(url)
    t.needsUpdate=true
    check(signal)
    const limit=device==='mobile'?(/^(2-|3-)/.test(name)?1024:2048):device==='desktop'?3072:8192
    const ratio=limit/Math.max(t.image.width,t.image.height)
    if(ratio<1){
      const c=document.createElement('canvas')
      c.width=Math.round(t.image.width*ratio);c.height=Math.round(t.image.height*ratio)
      const ctx=c.getContext('2d',{alpha:false})
      if(!ctx)throw Error('画像の展開用メモリが不足しています')
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(t.image,0,0,c.width,c.height)
      if(device!=='film'){
        t.image.removeAttribute('src')
        // GPUへの初回転送後、この固定WebP専用の縮小キャンバスを解放。
        // 再読み込み時はURLから再生成。地図・動画・可変データには使用しない。
        t.onUpdate=()=>{
          t.onUpdate=null
          c.width=c.height=1
        }
      }
      t.image=c
    }
    if(device!=='film'&&fixedImages.has(name)&&!t.onUpdate){
      const image=t.image,source=t.source
      t.onUpdate=()=>{
        // 領域確保だけの通知では待つ。複製で Source の更新回数が増えた場合や差し替え時は残す。
        if(source.dataReady===false)return
        t.onUpdate=null
        if(t.source===source&&t.image===image&&source.version===t.version&&image.src===url)image.removeAttribute('src')
      }
    }
    if(device==='mobile'&&(/^[23]-/.test(name)||fixedSurfaces.has(name))&&!t.onUpdate){
      // 固定の外壁・舗装・木目などはGPU転送が完了した時点でデコーダーの画像を解放する。
      t.onUpdate=()=>{
        t.onUpdate=null
        t.image.removeAttribute('src')
      }
    }
    return t
  }finally{URL.revokeObjectURL(url)}
}
function releaseImage(t){
  if(t.image instanceof HTMLCanvasElement)t.image.width=t.image.height=1
  else if(t.image?.close)t.image.close()
  else t.image?.removeAttribute?.('src')
  t.onUpdate=null
  t.dispose()
}
async function loadTexture(name,repeat,signal=modelSignal,upload,t=new T.Texture()){
  const file=modelTexture(name+'.webp',device==='mobile')
  const blob=await readModel(file,'blob',signal)
  check(signal)
  const prepare=async()=>{
    check(signal)
    try{
      await decode(blob,name,signal,t)
      managed.add(t)
      t.flipY=false
      t.anisotropy=repeat?8:4
      if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
      // 取得は並列。携帯の近景は1枚を原寸のまま転送し、展開元を手放してから次へ。
      if(upload)await upload(t,signal)
      check(signal)
      return t
    }catch(error){releaseImage(t);throw error}
  }
  if(device!=='mobile')return prepare()
  const run=decodeQueue.then(prepare)
  decodeQueue=run.then(()=>{},()=>{})
  return run
}
// 名前で管理し releaseTexture が返す画像。区画の後始末ではこの表の画像に触れない。
const managed=new WeakSet()
const cache=new Map()
export function texture(name,repeat=false,signal,upload){
  if(signal?.aborted||modelSignal.aborted)return Promise.reject(new DOMException('画像の取得を中断しました','AbortError'))
  if(held.has(name))hurry()
  if(!cache.has(name)){
    let request=loadTexture(name,repeat,signal,upload)
    // S12の前庭もこの外壁と同時に組み立てる。退避先も元の要求に含め、離脱時にまとめて返す。
    if(name==='3-77-0'&&device!=='film'&&signal&&signal!==modelSignal)
      request=request.catch(async error=>{
        if(!error?.repeated503||signal.aborted||modelSignal.aborted)throw error
        const alternate='m-'+name
        if(device==='desktop'&&modelTexture(name+'.webp',true)===path+alternate+'.webp'){
          try{return await loadTexture(alternate,repeat,signal,upload)}
          catch(cause){
            if(signal.aborted||modelSignal.aborted||cause?.name==='AbortError')throw cause
            error.cause=cause
          }
        }
        throw Object.assign(error,{forecourtUnavailable:true})
      })
    cache.set(name,request)
    // 中止直後の再訪が、失敗通知を待っている前回の要求に合流しないようにする。
    const cancel=()=>releaseTexture(name,request)
    const done=()=>signal?.removeEventListener('abort',cancel)
    signal?.addEventListener('abort',cancel,{once:true})
    request.then(done,()=>{done();if(cache.get(name)===request)cache.delete(name)})
  }
  return cache.get(name)
}
// 起動時の組み立ては外壁や木組みの画像の中身を参照しない。入れ物だけを先に渡し、届いた画像は後から入れる。
const held=new Map()
function hold(name){
  if(!held.has(name)){
    if(cache.has(name))return null
    const t=new T.Texture(),request=calm().then(()=>loadTexture(name,false,undefined,undefined,t))
    request.catch(()=>{if(cache.get(name)===request)cache.delete(name)})
    cache.set(name,request);held.set(name,{t,request})
  }
  return held.get(name).t
}
// 先に渡した入れ物が全て埋まるまで待つ。取得の失敗はここで確定する。
export async function settleTextures(){
  hurry()
  await Promise.all([...held.values()].map(item=>item.request))
  held.clear()
}
const text=new TextDecoder()
let facadeTable
// 復帰は別ページ。通常の先読み終了では画像や歩行中の外壁を解放しない。
modelSignal.addEventListener('abort',()=>{
  held.clear()
  facadeTable=null
  for(const name of cache.keys())releaseTexture(name)
},{once:true})
async function facades(){
  const data=await unpack('facades'),n=new DataView(data).getUint32(0,true)
  return {data,start:n+4,parts:JSON.parse(text.decode(new Uint8Array(data,4,n)))}
}
export async function loadMeshes(name,material,signal,upload){
  const [raw,info]=await Promise.all([
    name==='timber'?readModel(path+'timber.dat','timber',signal):unpack(name,signal),
    name==='timber'?null:(facadeTable??=facades().catch(error=>{facadeTable=null;throw error}))
  ]),data=Array.isArray(raw)?null:new DataView(raw)
  let i=0
  const uint=()=>{i+=4;return data.getUint32(i-4,true)}
  const float=()=>{i+=4;return data.getFloat32(i-4,true)}
  check(signal)
  const parts=[],start=visitStart()
  if(!data){
    for(const {group,label,pos,uv,indices} of raw)addPart(group,label,pos,uv,indices)
  }else while(i<raw.byteLength){
    const group=uint(),n=uint(),count=uint(),len=uint()
    const min=Array.from({length:5},float),range=Array.from({length:5},float)
    const label=text.decode(new Uint8Array(raw,i,len)); i+=len
    const pos=new Float32Array(n*3),uv=new Float32Array(n*2)
    for(let a=0;a<5;a++){
      const out=a<3?pos:uv,stride=a<3?3:2,offset=a<3?a:a-3
      let value=0
      for(let j=0;j<n;j++){
        value=(value+data.getUint16(i,true))&65535;i+=2
        out[j*stride+offset]=min[a]+range[a]*value/65534
      }
    }
    const indices=n>65535?new Uint32Array(count):new Uint16Array(count)
    let idx=0;const dif=new Uint8Array(raw,i,count);i+=count
    for(let t=0;t<count;t++){
      const v=dif[t]===255?uint():dif[t]
      idx+=(v>>>1)^-(v&1)
      indices[t]=idx
    }
    addPart(group,label,pos,uv,indices)
  }
  function addPart(group,label,pos,uv,indices){
    const n=pos.length/3
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(pos,3))
    geo.setAttribute('uv',new T.BufferAttribute(uv,2))
    if(info){
      const [offset,count]=info.parts[name][parts.length]
      if(count!==n)throw Error('照明データと建物の頂点数が一致しません '+name)
      geo.setAttribute('venue',new T.BufferAttribute(new Uint8Array(info.data,info.start+offset,n),1))
    }
    geo.setIndex(new T.BufferAttribute(indices,1))
    geo.computeBoundingSphere()
    parts.push({geo,group,label})
  }
  // 全頂点・面は独立配列に展開済み。外壁区分は意匠の別バッファを参照する。
  if(data)discardBuffer(raw)
  // 1枚の失敗で同じ区画の他の画像や作成済みジオメトリを残さない。
  const owned=new Map(),built=[]
  try{
    const jobs=parts.map(({label})=>{
      if(!label)return null
      // 近景の区画は中断と解放があるので、従来どおり画像が揃ってから組み立てる。
      const early=signal?null:hold(label)
      if(early)return early
      const shared=cache.has(label)
      const job=texture(label,false,signal,upload)
      if(!shared)owned.set(label,job)
      return job
    })
    const textures=await Promise.all(jobs)
    check(signal)
    for(const [i,{geo,group,label}] of parts.entries()){
      const m=new T.Mesh(geo,material(group,textures[i]))
      m.userData={group,label}
      built.push(m)
    }
    recordVisit(built,start)
    return built
  }catch(error){
    for(const m of built)m.material.dispose()
    for(const p of parts)p.geo.dispose()
    for(const [label,job] of owned)releaseTexture(label,job)
    throw error
  }
}
export function releaseTexture(label,job=cache.get(label)){
  if(!job||cache.get(label)!==job)return
  cache.delete(label)
  job.then(releaseImage,()=>{})
}
// common は全体の照明が共有する uniform の集まり。
export function freeMeshes(meshes,renderer,common){
  const release=watchVisit(meshes,renderer,common,managed)
  for(const m of meshes){
    releaseChildren(m,renderer)
    m.removeFromParent()
    m.geometry.dispose()
    if(Array.isArray(m.material))m.material[0].dispose()
    else m.material.dispose()
    if(m.userData.label&&m.userData.label!=='3-31-1')releaseTexture(m.userData.label)
  }
  release()
}
export async function terrain(){
  const [data,ext,park]=await Promise.all([unpack('nav-blocks'),unpack('west'),relief(unpack)])
  const originalFloor=park.ground
  park.ground=(x,z)=>approachHeight(x,z)||originalFloor(x,z)
  const westWalls=new Uint8Array(ext,0,393216),westMap=new Uint8Array(ext,393216)
  const blocks=heightBlocks(data)
  const ambient=new Uint8Array(data,0,4194304)
  const map=new Uint8Array(data,4194304,1048576)
  const ao=new T.DataTexture(ambient,2048,2048,T.RedFormat)
  ao.magFilter=ao.minFilter=T.LinearFilter
  ao.needsUpdate=true
  const index=(x,z)=>Math.round(x*2.5+2048)+4096*Math.round(z*2.5+2048)
  const apronPastGrid=(x,z,coarse=false)=>x>817.3&&eastApron(x,z)&&
    (coarse?Math.round(x/1.6+512)>=1024:Math.round(x*2.5+2048)>=4096)
  const blocked=(x,z)=>{
    if(taxiNorth(x,z))return z< -819.2?false:blocks.blocked(index(x,z))
    if(x< -951||(x>790&&!eastApron(x,z))||z< -804||x< -957-(z+337)*.673||z>385||z>202+.292*x-1)return true
    if(x< -477&&overWestPool(x,z))return true
    if(z>260&&southRailBlocked(x,z))return true
    if(x< -815){
      const i=Math.round(x*2.5+2752)+768*Math.round(z*2.5+2048)
      return Boolean(westWalls[i>>3]&(128>>(i&7)))
    }
    if(x> -260&&x< -248&&z>50&&z<62){
      const ice=iceBlock(x,z)
      if(ice!==undefined)return ice
    }
    // 514-2、リング東停留所の案内面。柱2270の側面から235mmは残す。
    // 40cm格子を膨張した際に路面の矢印を塞いだ外側だけ、柱の向きで区切る。
    if(x>=205.4&&x<206.6&&z>=242.6&&z<243.8&&
       (x-205.833)*.770548-(z-243.628)*.637382>.446)return false
    if(apronPastGrid(x,z))return false
    const i=index(x,z)
    return blocks.blocked(i)
  }
  const height=(x,z)=>apronPastGrid(x,z)||z< -819.2&&taxiNorth(x,z)?0:blocks.height(index(x,z))*.1
  const elevation=(x,z)=>apronPastGrid(x,z,true)||z< -819.2&&taxiNorth(x,z)?0:x< -815?westMap[Math.round(x/1.6+688)+192*Math.round(z/1.6+512)]:map[Math.round(x/1.6+512)+1024*Math.round(z/1.6+512)]
  return {ao,blocked,height,map,elevation,westMap,park,ground:park.ground}
}
