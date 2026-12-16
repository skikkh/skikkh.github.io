import {unpack} from './data.js'

// 直噴の上端・初速・補正した高さでの5段の断面を一度だけ読み込む。
let pending
function records(){
  return pending??=unpack('jet-crest').then(buf=>{
    const words=new Uint32Array(buf,0,Math.floor(buf.byteLength/4))
    const n=words[1],m=words[n+2],end=3+n+m
    const extra=4*end+10*m
    if(words[0]!==0x3230434a||!n||!m||buf.byteLength<extra)
      throw Error('水柱の補正記録')
    const blocks=[words.subarray(2,2+n),words.subarray(3+n,end),new Uint16Array(buf,4*end,5*m)]
    if(buf.byteLength>extra){
      const ext=new DataView(buf,extra)
      const launch=ext.getUint32(4,true),height=ext.getUint32(8,true)
      if(ext.getUint32(0)!==0x4a433033||12+4*(launch+height)!==ext.byteLength)throw Error('噴水の二方向記録')
      blocks.push(new DataView(buf,extra+12,4*launch),new DataView(buf,extra+12+4*launch,4*height))
    }
    return blocks
  }).catch(error=>{pending=null;throw error})
}
// 変換/対向二方向の噴水.py。従来の全補正を適用した後の増分。無噴射の区間はそのまま。
export async function applyLift(data,velocity){
  const block=(await records())[velocity?3:4]
  if(!block)return
  let index=0
  for(let p=0;p<block.byteLength;p+=4){
    const word=block.getUint32(p,true),delta=word&0xffffff,gain=word>>>24
    index+=delta
    const k=velocity?index:index*4+3
    if(!delta||!gain||!data[k]||data[k]+gain>255)throw Error('噴水の上端の照合値')
    data[k]+=gain
  }
}
export async function applyCrests(data,velocity,bands){
  const blocks=await records(),block=blocks[velocity?0:1]
  const rate=velocity?10:5,step=velocity?1:4,offset=velocity?0:3
  const start=665*rate*280
  const measured=velocity?null:new Uint8Array(100*rate*280)
  let last=-1,row=0
  for(const word of block){
    const index=word&0xffffff,k=index*step+offset,value=word>>>24
    if(index<=last||index<start||index>=765*rate*280||k>=data.length||
       !data[k]||value<=data[k])throw Error('水柱の補正元と記録が不一致')
    data[k]=value
    last=index
    if(velocity)continue
    const jet=index%280,at=(index-jet)*5+jet
    for(let h=0;h<5;h++){
      const observation=blocks[2][row++]
      if(observation){
        bands[at+h*280]=observation
        measured[index-start]|=1<<h
      }
    }
  }
  if(!velocity)return function measuredAt(frame,channel){
    const p=channel%280
    return ((measured[frame*280+p-start]||0)>>(channel/280))&1
  }
}
