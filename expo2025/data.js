import {volumeTexture} from './volume-layers.js'
import {readModel} from './resources.js'
import {relief} from './relief.js'
import * as T from './lib/three.module.min.js'
const path = 'model/'
export async function unpack(name){
  return readModel(path+name+'.dat','gzip')
}
let device='desktop'
export function resolution(mode){device=mode}
export async function voxel(name,w,h,d){
  let data
  if(name==='bounce'){
    const [day,night]=await Promise.all([unpack(name),unpack('lamplight')])
    data=new Uint8Array(day.byteLength+night.byteLength)
    data.set(new Uint8Array(day));data.set(new Uint8Array(night),day.byteLength)
  }else data=new Uint8Array(await unpack(name))
  const rgba=['cloud','bounce'].includes(name)
  if(data.length!==w*h*d*(rgba?4:1))throw Error(name)
  const t=volumeTexture(data,w,h,d)
  t.format=rgba?T.RGBAFormat:T.RedFormat
  t.minFilter=t.magFilter=T.LinearFilter
  t.unpackAlignment=1
  if(name==='beam'||name==='cloud')t.wrapS=T.RepeatWrapping
  t.needsUpdate=true
  return t
}
// 近景の外壁は原寸で最大3072×6144。取得は並行し、携帯では展開と縮小だけを直列化する。
let decodeQueue=Promise.resolve()
async function decode(blob,name){
  const url=URL.createObjectURL(blob)
  try{
    const t=await new T.TextureLoader().loadAsync(url)
    const limit=device==='mobile'?(/^(2-|3-)/.test(name)?1024:2048):device==='desktop'?3072:8192
    const ratio=limit/Math.max(t.image.width,t.image.height)
    if(ratio<1){
      const c=document.createElement('canvas')
      c.width=Math.round(t.image.width*ratio);c.height=Math.round(t.image.height*ratio)
      const ctx=c.getContext('2d',{alpha:false})
      if(!ctx)throw Error('画像の展開用メモリが不足しています')
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(t.image,0,0,c.width,c.height)
      if(device==='mobile'){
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
    return t
  }finally{URL.revokeObjectURL(url)}
}
async function loadTexture(name){
  const blob=await readModel(path+name+'.webp','blob')
  if(device!=='mobile')return decode(blob,name)
  const run=decodeQueue.then(()=>decode(blob,name))
  decodeQueue=run.then(()=>{},()=>{})
  return run
}
const cache=new Map()
export function texture(name,repeat=false){
  if(!cache.has(name)){
    const request=loadTexture(name).then(t=>{
      t.flipY=false
      t.anisotropy=repeat?8:4
      if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
      return t
    })
    request.catch(()=>cache.delete(name))
    cache.set(name,request)
  }
  return cache.get(name)
}
const text=new TextDecoder()
let facadeTable
async function facades(){
  const data=await unpack('facades'),n=new DataView(data).getUint32(0,true)
  return {data,start:n+4,parts:JSON.parse(text.decode(new Uint8Array(data,4,n)))}
}
export async function loadMeshes(name,material,small=false){
  const [raw,info]=await Promise.all([unpack(name),name==='timber'?null:(facadeTable??=facades())]),data=new DataView(raw)
  let i=0
  const uint=()=>{i+=4;return data.getUint32(i-4,true)}
  const float=()=>{i+=4;return data.getFloat32(i-4,true)}
  const parts=[]
  while(i<raw.byteLength){
    const group=uint(),n=uint(),count=uint(),len=uint()
    const min=Array.from({length:5},float),range=Array.from({length:5},float)
    const label=text.decode(new Uint8Array(raw,i,len)); i+=len
    const tex=label?texture(label):null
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
    parts.push(Promise.resolve(tex).then(t=>{
      const m=new T.Mesh(geo,material(group,t))
      m.userData={group,label}
      return m
    }))
  }
  return Promise.all(parts)
}
export function freeMeshes(meshes){
  for(const m of meshes){
    m.removeFromParent()
    m.geometry.dispose()
    if(Array.isArray(m.material))m.material[0].dispose()
    else m.material.dispose()
    if(m.userData.label){
      cache.get(m.userData.label)?.then(t=>t.dispose())
      cache.delete(m.userData.label)
    }
  }
}
export async function terrain(){
  const [data,ext,park]=await Promise.all([unpack('nav'),unpack('west'),relief(unpack)])
  const westWalls=new Uint8Array(ext,0,393216),westMap=new Uint8Array(ext,393216)
  const walls=new Uint8Array(data,0,2097152)
  const roof=new Uint8Array(data,walls.byteLength,16777216)
  const ambient=new Uint8Array(data,18874368,4194304)
  const map=new Uint8Array(data,23068672,1048576)
  const ao=new T.DataTexture(ambient,2048,2048,T.RedFormat)
  ao.magFilter=ao.minFilter=T.LinearFilter
  ao.needsUpdate=true
  const index=(x,z)=>Math.round(x*2.5+2048)+4096*Math.round(z*2.5+2048)
  const blocked=(x,z)=>{
    if(x< -951||x>790||z< -804||x< -957-(z+337)*.673||z>385||z>202+.292*x-1)return true
    if(x< -815){
      const i=Math.round(x*2.5+2752)+768*Math.round(z*2.5+2048)
      return Boolean(westWalls[i>>3]&(128>>(i&7)))
    }
    const i=index(x,z)
    return Boolean(walls[i>>3]&(128>>(i&7)))
  }
  const height=(x,z)=>roof[index(x,z)]*.1
  const elevation=(x,z)=>x< -815?westMap[Math.round(x/1.6+688)+192*Math.round(z/1.6+512)]:map[Math.round(x/1.6+512)+1024*Math.round(z/1.6+512)]
  return {ao,blocked,height,map,elevation,westMap,park,ground:park.ground}
}
