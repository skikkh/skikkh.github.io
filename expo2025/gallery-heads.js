// 風の広場 24-12。座標はwind-forms。杉板の上に露出する支持脚4箇所と片持ちの端部。
export function galleryHeads({bar,round,wall,lid}){
 const steel=0xbcb7b4,under=0x8f8986
 function bearing(lo,hi,d,level,slope,height,posts){
   const y=x=>level+slope*(x-8)
   const beam=(b,t,w,c)=>bar([lo,d],[hi,d],y(lo)+b,y(lo)+t,w,c,0,(hi-lo)*slope)
   // 上下縁の間だけを内側に控える。左右の小口は実写に合わせて閉じる。
   beam(-height+.026,-.031,.115,0x958f8d)
   beam(-height,-height+.026,.215,under)
   beam(-.031,0,.218,steel)
   for(const a of [lo,hi])bar([a-.009,d],[a+.009,d],y(a)-height+.026,y(a)-.031,.217,steel)
   for(const [a,bottom]of posts){
     const h=y(a)-height
     round([a,d],bottom,h+.009,.179,.179,steel,16)
   }
 }
 bearing(-1.20,20.36,115.793,6.675,-.043,.435,[[5.988,4.976],[20.282,3.703]])
 bearing(3.55,20.36,130.284,6.676,-.044,.415,[[5.969,4.977],[20.27,3.694]])
 // 266-3 低い側の折下げ。105付近の別の棟木と同じ部材にはしない。
 const r=20.35,l=3.55
 for(const a of [l,r]){
   const h=6.790-.044*(a-8)
   bar([a,130.446],[a,133.37],h-.158,h-.095,.065,0xa8a4a0,0,-2.0)
 }
}
