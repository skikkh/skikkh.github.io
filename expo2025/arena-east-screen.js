// アリーナの東、Kaze-49〜52の前に立つ仮囲い。協会の360度実写 295-3、296-3/4 と、大阪市の2025年の空中写真。
// 印刷の幕5枚、白い狭い幕、短い印刷の幕が1列に並ぶ。両端は奥行き約1.5mの白い幕。柄は西側の幕（arena-west-print.js）と共通。
// 継ぎ目の間隔は二方向の写真から、位置と向きと重りの列は空中写真から。裏の骨組みの細部は未確認で、見えた縦管だけを置く。
import {skirt,skirtTop} from './ext-arena-cover.js'
export const eastLine=[[-691.35,-367.1],[-690,-366.4],[-677.9,-389.7],[-679.35,-390.45]]
const pitch=4.25,low=skirtTop+.02,top=3.22,pipe=0x9ea5ad,tie=0x17191c,weight=0x9c2f2b
export function arenaEastScreen(kit,near,span,fabric,area){
  const {at,w}=span(eastLine[1],eastLine[2])
  // +d は通路側、-d はアリーナ側。
  const joints=[0,1,2,3,4,5,5.32].map(n=>n*pitch).concat(w),deep=-1.5
  skirt(kit,at,w,-deep,near)
  for(let i=1;i<joints.length;i++){
    const l=joints[i-1]+.045,r=joints[i]-.045
    fabric(kit,at,l,r,low,top,.008,i===6?null:area)
    fabric(kit,at,r,l,low,top,-.008)
    for(const h of [low,top])kit.pipe('paint',at(l,h),at(r,h),.02,pipe,near?8:5)
    if(near)for(const h of [low,top])for(let j=0,n=Math.round((r-l)/.24);j<n;j++){
      const x=l+(r-l)*(j+.5)/n
      kit.quad('paint',at(x-.007,h-.03,.03),at(x+.007,h-.03,.03),at(x+.007,h+.03,.03),at(x-.007,h+.03,.03),tie)
    }
  }
  for(const [a,b]of [[eastLine[0],eastLine[1]],[eastLine[2],eastLine[3]]]){
    const end=span(a,b)
    fabric(kit,end.at,.03,end.w-.03,low,top,.008);fabric(kit,end.at,end.w-.03,.03,low,top,-.008)
  }
  joints.forEach((x,i)=>{
    for(const s of i&&i<joints.length-1?[-.03,.03]:[0])kit.pipe('paint',at(x+s,0),at(x+s,top+.03),.024,pipe,near?8:5)
    kit.pipe('paint',at(x,0,deep),at(x,top,deep),.024,pipe,near?8:5)
    kit.pipe('paint',at(x,top-.1),at(x,top-.1,deep),.02,pipe,5)
  })
  kit.pipe('paint',at(0,top-.1,deep),at(w,top-.1,deep),.02,pipe,5)
  // 空中写真に写る赤い重り。表と裏の二列。
  if(near)for(const d of [-.3,deep+.2])for(let j=0,n=17;j<n;j++){
    const x=.75+(w-1.5)*j/(n-1),a=x-.42,b=x+.42,p=d-.14,q=d+.14,h=.3
    kit.quad('paint',at(a,h,q),at(b,h,q),at(b,h,p),at(a,h,p),weight)
    kit.quad('paint',at(b,0,p),at(a,0,p),at(a,h,p),at(b,h,p),weight)
    kit.quad('paint',at(a,0,q),at(b,0,q),at(b,h,q),at(a,h,q),weight)
    kit.quad('paint',at(a,0,p),at(a,0,q),at(a,h,q),at(a,h,p),weight)
    kit.quad('paint',at(b,0,q),at(b,0,p),at(b,h,p),at(b,h,q),weight)
  }
}
// 囲いの内側へも表側へも、人の半径を残して入れない。
export function eastScreenBlocked(x,z){
  if(x< -693||x> -676||z< -392||z> -365)return false
  const [[X,Z],[U,V]]=[eastLine[1],eastLine[2]],l=Math.hypot(U-X,V-Z),a=(U-X)/l,b=(V-Z)/l
  const s=(x-X)*a+(z-Z)*b,d=(z-Z)*a-(x-X)*b
  return s> -.25&&s<l+.25&&d<.25&&d> -1.8
}
