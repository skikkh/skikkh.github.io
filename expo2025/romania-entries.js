// 大窓とは別の二つの出入口と、館名左手のガラス戸。高さは既存の接地前の値。
import {edgeFrames} from './edge-frames.js'
export function romaniaEntries(meshes,light){
 const frame=[.044,.048,.055],glass=[.078,.098,.130]
 const faces=[
  [[-187.927063,66.504463,-.92249303,.38601374],[[142,147],[199,200]],0,.779,2.771,3.519,.653,2.883,4.47,6.832],
  [[-204.084671,73.146706,-.93054730,.36617172],[[0,5],[233,234]],.190,.740,2.732,3.291,.652,2.882,4.46,6.815],
  [[-181.158005,63.123863,-.38767816,-.92179479],[[136,137],[245,246]],0,0,2.10,2.10,.654,3.021,4.57,6.847]
 ].map(([pose,runs,l,a,b,r,y,h,v,t])=>({
  pose,runs,range:[l,r,y,t],glass,depth:.063,
  ribs(strip){
   const uprights=[[l,l+.116],...(a===l?[]:[[a-.073,a+.073],[b-.073,b+.073]]),[r-.116,r]]
   for(const [x,k]of uprights)strip(x,k,y,t,frame,.036)
   for(let j=1;j<uprights.length;j++){
    const x=uprights[j-1][1],k=uprights[j][0]
    strip(x,k,t-.158,t,frame)
    strip(x,k,v-.049,v+.049,frame)
    strip(x,k,h-.065,h+.065,frame)
    strip(x,k,y,y+.068,frame)
   }
   const center=(a+b)/2
   strip(center-.05,center+.05,y+.068,h-.065,frame,.015)
  }
 }))
 edgeFrames(meshes,light,'3-70-0','S21 三か所の出入口',70,faces)
}
