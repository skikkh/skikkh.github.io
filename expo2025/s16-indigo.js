// 8月10〜12日の来場写真「来場5」「来場6」。藍染めの小布、籠のわた、奥の上衣を、卓と同じ座標系で配置。
// 染め柄や針数を読める精度はない。白抜きは点の大きさと周期まで。
import {F3} from './s16-miska-plan.js'
const ink=0x18345b,light=0x2e4c74,dark=0x102542,thread=0xd5d6ca
export function cotton(q){
 const {K,mobile}=q
 const y=F3+.73
 for(const [x,z] of [[-.235,.30],[.168,-.38]]){
  q.at(x,z,x<0?-.13:.06,()=>{
   const p=(i,j)=>[-.065+i*.033,y+.0018+(i===0?.004:i===3?.002:0)+.0021*Math.sin(j*1.6+i*1.1),j*.051-.051]
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)q.face(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),i===3?light:ink,K.woven)
  })
 }
 for(const [a,b,r]of [[.05,.31,.078],[.224,.31,.082],[-.15,-.53,.117]]){
  const v=y+.052
  q.lathe(a,b,[[v-.016,r*.8],[v+.005,r*.86],[v+.018,r*.61],[v+.022,.006]],0xe2d8c3,mobile?6:9,K.woven)
  for(let i=0;i<(mobile?2:4);i++){
   const x=a+r*.52*Math.sin(i*2.4),z=b+r*.52*Math.cos(i*2.4)
   q.lathe(x,z,[[v,.023],[v+.018,.023],[v+.027,.003]],i===3?0xd7c9b4:0xede4d5,5,K.woven)
  }
 }
}
// 奥窓に掛かる上衣。遠くからは紙の看板に見えないよう、肩から裾にかけてひだを持たせる。
export function hungCloth(q){
 const {K,mobile}=q,n=mobile?8:16
 const h=F3+2.03
 q.path([[-.24,h-.08,0],[0,h+.014,0],[.24,h-.08,0]],.006,0x755341,K.oak,4)
 q.path([[0,h,0],[0,h+.032,0],[-.022,h+.078,0],[0,h+.092,.017],[.023,h+.083,.037],[.023,h+.06,.039]],.0028,0x767376,K.steel,4)
 function p(t,k,size=.004){
  const d=t*2-1
  return [d*[.091,.245,.25,.246,.274][k], h-[.014,.09,.245,.505,.77][k]-.017*Math.cos(6*d)-Math.abs(d)*.006,
   -.036+.019*Math.sin(6*Math.PI*t+.11*k)+.007*Math.cos(15*Math.PI*t)+.01*d*d-size]
 }
 for(let i=0;i<n;i++)for(let k=0;k<4;k++){
  const a=i/n,b=(i+1)/n
  q.face(p(a,k),p(b,k),p(b,k+1),p(a,k+1),i%5===3?dark:ink,K.woven)
  if(k&&i%2===0&&!mobile){
   for(const t of [.28,.72]){
    const r=i/n+t/n
    const h0=p(r,k,.009)
    h0[1]-=.04
    const v=(x,y)=>[h0[0]+x,h0[1]+y,h0[2]]
    q.face(v(0,.008),v(.005,0),v(0,-.008),v(-.005,0),thread,K.woven)
   }
  }
 }
 for(const s of [-1,1]){
  q.limb([.19*s,h-.105,-.028],[.29*s,h-.27,-.03],.079,.068,ink,K.woven,7)
  q.limb([.29*s,h-.27,-.03],[.284*s,h-.67,-.068],.068,.061,ink,K.woven,7)
  q.limb([.284*s,h-.67,-.068],[.279*s,h-.713,-.075],.061,.056,light,K.woven,7)
 }
}
