import {unpack} from './data.js'

// 直噴の上端・初速・補正した高さでの5段の断面を一度だけ読み込む。
let pending
function records(){
  return pending??=unpack('jet-crest').then(buf=>{
    const words=new Uint32Array(buf,0,Math.floor(buf.byteLength/4))
    const n=words[1],m=words[n+2],end=3+n+m
    if(words[0]!==0x3230434a||!n||!m||buf.byteLength!==4*end+10*m)
      throw Error('水柱の補正記録')
    return [words.subarray(2,2+n),words.subarray(3+n,end),new Uint16Array(buf,4*end)]
  }).catch(error=>{pending=null;throw error})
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
