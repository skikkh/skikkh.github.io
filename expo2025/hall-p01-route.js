// P01 アイルランド館の歩行。壁と同じ楕円の式から床を求め、展示台・舞台・植栽の台は避けて通す。
import {FLOOR,LINING,HALF,one,two,three,entry,exit} from './hall-p01-kit.js'
import {habitatBlocks} from './hall-p01-habitat.js'
import {craftBlocks,backstage} from './hall-p01-craft.js'
import {theatreBlocks} from './hall-p01-theatre.js'

// 体の幅の半分。壁の面からこの距離までを通れる範囲とする。
const BODY=.24
// 戸口と開口の帯。[中心x,z, 進む向きx,z, 半分の幅, 手前, 奥]
const way=(a,b,normal,before,after)=>{
 const l=Math.hypot(b[0]-a[0],b[1]-a[1])
 return {x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,n:normal,w:l/2-BODY-.05,before,after}
}
export const doors={
 entry:way(entry.a,entry.b,[.693,-.721],1.5,1.75),
 exit:way(exit.a,exit.b,[-.973,-.23],1.5,1.75),
 first:way([260.98,-125.72],[261.40,-127.42],[-.970,.243],.95,.95),
 second:way([253.62,-128.37],[256.45,-128.05],[0,1],.95,.95),
 third:way([254.93,-120.78],[256.40,-120.95],[0,1],.95,.95)
}
function within(d,x,z){
 const p=x-d.x,q=z-d.z,run=p*d.n[0]+q*d.n[1],side=-p*d.n[1]+q*d.n[0]
 return Math.abs(side)<d.w&&run>-d.before&&run<d.after?run:undefined
}
const blocks=[...habitatBlocks,...craftBlocks,...theatreBlocks]
function hit(x,z){
 for(const b of blocks){
  const p=x-b.x,q=z-b.z,c=Math.cos(b.yaw||0),s=Math.sin(b.yaw||0),u=c*p-s*q,v=s*p+c*q
  const m=b.margin??.18
  if(b.r?(u/(b.r[0]+m))**2+(v/(b.r[1]+m))**2<1:Math.abs(u)<b.w/2+m&&Math.abs(v)<b.d/2+m)return true
 }
 return false
}
// 階段の腰壁より手前だけを歩ける。上階は招待制の催し室で、会期中も一般の順路ではない。
function besideStairs(x,z){
 if(x>253.96)return true
 return x>251.65&&three.gap(x,z)< -1.62-.13-BODY
}
export function access(x,z,eye){
 if(x<243.6||x>269.6||z< -142||z> -107.8)return
 // 屋上や大屋根リングの高さから来た視点には、地上階の床を渡さない。
 if(Number.isFinite(eye)&&(eye>3.5||eye<.9))return
 const enter=within(doors.entry,x,z),leave=within(doors.exit,x,z)
 for(const run of [enter,leave])if(run!==undefined&&run>-.02){
  // 敷居から1.15mで屋外の地面へすり付く。
  return run<0?FLOOR:Math.max(0,FLOOR*(1-run/1.15))
 }
 const a=one.gap(x,z),b=two.gap(x,z),c=three.gap(x,z)
 const lining=LINING+BODY,part=HALF+BODY
 let open=enter!==undefined||leave!==undefined
 open||=a< -lining&&b>part&&c>part
 open||=b< -lining&&c>part&&x>250.45+BODY&&z> -138.2+BODY&&(x>backstage.x+BODY||z>backstage.z+BODY)
 open||=b< -part&&c< -part&&x<256.45-BODY&&besideStairs(x,z)
 open||=c< -lining&&b>part
 open||=['first','second','third'].some(k=>within(doors[k],x,z)!==undefined)
 if(open)return hit(x,z)?false:FLOOR
 // 壁の厚みと裏方。外壁の外は既存の通行判定に任せる。
 const outside=.10
 if(a<outside||b<outside||c<outside)return false
 if(x>246.75-(z+126.3)*.0855&&x<256&&z< -126.2&&z> -140.95+(x-248.1)*.085)return false
}
