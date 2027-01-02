// スイス館の前庭の、通路に面した植え込み。細い葉の草が腰の高さで密に続き、間に低木が混じる。
// 根拠: 公式VR 30（立ち位置 146,157.1、VRの方位+42.8度）の高精細。葉の数、草と低木の割合は近似。色は会場の共通のまま。
// 館の軸: u=館の幅の向き、v=通路の向き（swiss.js の blocked と同じ式）。奥の縁は前庭の木床の縁（swiss.js の mm）。
import {plantBeds} from './ext-common-s-bed.js'
const O=[173.813,127.539],c=.667,s=.745,k=c*c+s*s
export const swissAt=(u,v)=>[O[0]+(u*c-v*s)/k,O[1]+(u*s+v*c)/k]
export const front=19.55,ends=[-1.85,9]
const deck=[[-3,18.85],[1.25,17.84],[4.73,15.67],[5.4,12.69]]
export const back=u=>{
  if(u>5.2)return 17.4
  let i=1;while(i<deck.length-2&&u>deck[i][0])i++
  const [a,b]=deck[i-1],[d,e]=deck[i];return Math.max(17.0,b+(e-b)*(u-a)/(d-a))+.14
}
export function swissRows(ground){
  let q=88117;const r=()=>((q=(Math.imul(1664525,q)+1013904223)>>>0)/4294967296)
  const grass=[],shrub=[]
  for(let u=ends[0]+.12;u<ends[1]-.08;u+=.23)for(let v=back(u)+.12;v<front-.08;v+=.23){
    const U=u+(r()-.5)*.17,V=v+(r()-.5)*.13,[x,z]=swissAt(U,V),y=ground(x,z)-.02,deep=(front-V)/(front-back(u)),swell=.90+.13*Math.sin(U*1.3)+.06*Math.sin(U*3.1+1)
    // 左寄りの奥は、濃い低木が一段高い。
    const high=U>.4&&U<3.2&&deep>.45
    if(high?r()<.55:r()<.17)shrub.push([x,y,z,.34+.14*r(),(high?1.02+.28*r():.62+.26*r())*Math.min(1.05,swell),r()*6.283,.84+.24*r(),.97+.06*r()])
    if(!high||r()<.4)grass.push([x,y,z,.20+.10*r(),(.70+.26*r()+.08*deep)*swell,r()*6.283,.84+.28*r(),.96+.08*r()])
  }
  return {grass,shrub}
}
export function swissGarden(scene,material,skyView,ground,mobile){
  let beds=null
  return p=>{
    if(!beds){if(Math.hypot(p.x-161.6,p.z-143.3)>120)return;const {grass,shrub}=swissRows(ground);beds=plantBeds(scene,material,skyView,[{name:'スイス館の前庭の低木',kind:'shrub',rows:shrub},{name:'スイス館の前庭の草',kind:'grass',rows:grass}],mobile)}
    beds(p)
  }
}
