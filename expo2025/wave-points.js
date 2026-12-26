import {unpack} from './data.js'

// 5段の断面を1点1ビットで記録。灯心は10 Hz。
const jets=280,stride=jets*3,rows=jets*5
const bit=(f,c)=>(f-(f<525?250:4425))*rows+c
let pending
export function releaseWave(){pending=null}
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
  const flags=bands&&new Uint8Array(625*rows/8)
  let last=-1,row=0
  for(const word of block){
    const index=word&0xffffff,k=bands?index*4+3:index,value=word>>>24
    const frame=Math.floor(index/jets),t=frame/rate
    if(index<=last||!(t>50&&t<105||t>940&&t<1010)||k>=data.length||
       !data[k]||value<=data[k])throw Error('前景の噴流の補正先が不一致')
    last=index
    data[k]=value
    if(!bands)continue
    for(let c=index%jets;c<rows;c+=jets){
      const v=layers[row++]
      if(!v)continue
      bands[frame*rows+c]=v
      const p=bit(frame,c)
      flags[p>>3]|=1<<(p&7)
    }
  }
  if(!bands)return
  function measuredAt(frame,channel){
    if(!(frame>250&&frame<525||frame>4700&&frame<5050))return 0
    const p=bit(frame,channel)
    return flags[p>>3]>>(p&7)&1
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
