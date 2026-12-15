import {unpack} from './data.js'

// 直噴の初速と水柱は元の標本時刻に合わせ、灯心の測光だけは10 Hzで独立に補間する。
const jets=280, stride=jets*3
let pending
function records(){
  return pending??=unpack('wave-points').then(buf=>{
    const words=new Uint32Array(buf,0,Math.floor(buf.byteLength/4))
    const n=words[1],m=words[2],end=3+n+m,start=end*4+10*m
    if(words[0]!==0x31305057||!n||!m||buf.byteLength!==start+(141+121)*stride)
      throw Error('前景の灯心と噴流の記録')
    return {launch:words.subarray(3,3+n),top:words.subarray(3+n,end),
      layers:new Uint16Array(buf,end*4,m*5),points:new Uint8Array(buf,start)}
  }).catch(error=>{pending=null;throw error})
}
export async function applyWave(data,bands){
  const {launch,top,layers,points}=await records()
  const block=bands?top:launch,rate=bands?5:10
  const flags=bands?new Uint8Array(125*5*jets):null
  let last=-1,row=0
  for(const word of block){
    const index=word&0xffffff,k=bands?index*4+3:index,value=word>>>24
    const t=Math.floor(index/jets)/rate
    if(index<=last||!(t>50&&t<105||t>940&&t<1010)||k>=data.length||
       !data[k]||value<=data[k])throw Error('前景の噴流の補正先が不一致')
    last=index
    data[k]=value
    if(!bands)continue
    const jet=index%jets,offset=(index-jet)*5+jet,mask=index-(t<105?50:885)*rate*jets
    for(let h=0;h<5;h++){
      const v=layers[row++]
      if(v){
        bands[offset+h*jets]=v
        flags[mask]|=1<<h
      }
    }
  }
  if(!bands)return
  function measuredAt(frame,channel){
    if(!(frame>250&&frame<525||frame>4700&&frame<5050))return 0
    const key=(frame-(frame<525?250:4425))*jets+channel%jets
    return (flags[key]>>(channel/jets))&1
  }
  function light(t,dst){
    const early=t<100,at=t*10-(early?650:9590)
    if(at<0||at>=(early?140:120))return false
    const i=Math.floor(at),u=at-i
    for(let j=0,p=(i+(early?0:141))*stride;j<4*jets;j+=4){
      for(let c=0;c<3;c++,p++)dst[j+c]=points[p]+u*(points[p+stride]-points[p])+.5
      dst[j+3]=0
    }
    return true
  }
  return {measuredAt,light}
}
